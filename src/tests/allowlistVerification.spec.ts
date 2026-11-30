import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import {
  matchAllowlistEntry,
  normalizeInviteEmail,
  normalizeInviteName,
  normalizeWhatsAppNumber,
  type AllowlistEntry
} from '../../server/src/queueHelpers.ts';
import {
  signVerificationToken,
  verifyVerificationToken
} from '../../server/src/allowlistStore.ts';
import {
  parseDelimitedText,
  buildSheetFromGrid,
  applyColumnMapping
} from '../utils/allowlistParser.ts';
import {
  buildGoalStarterPages,
  inferCampaignGoal
} from '../utils/campaignGoals.ts';
import { useEditorStore } from '../stores/editorStore.ts';
import { auditCampaign } from '../utils/campaignAudit.ts';
import {
  formatLocalWhatsAppNumber,
  sanitizeLocalWhatsAppDigits
} from '../utils/whatsappFormat.ts';

describe('Invited Guest Allowlist Verification Engine', () => {
  describe('Spreadsheet & CSV parsing + column auto-mapping', () => {
    it('auto-detects Indonesian and English headers and maps valid rows', () => {
      const csv = [
        'Nama Lengkap,No WA,Email Address,VIP Tier',
        '"Alvin Pratama",0812-3456-7890,alvin@707.co.id,Friends & Family',
        'Sarah Jenkins,+62 811 2233 4455,sarah@brand.com,Media',
        ',,,'
      ].join('\n');

      const grid = parseDelimitedText(csv);
      const sheet = buildSheetFromGrid(grid);
      expect(sheet.mapping.full_name).toBe('Nama Lengkap');
      expect(sheet.mapping.phone).toBe('No WA');
      expect(sheet.mapping.email).toBe('Email Address');
      expect(sheet.mapping.note).toBe('VIP Tier');

      const mapped = applyColumnMapping(sheet.rawRows, sheet.mapping);
      expect(mapped).toHaveLength(2);
      expect(mapped[0]).toEqual({
        full_name: 'Alvin Pratama',
        phone: '0812-3456-7890',
        email: 'alvin@707.co.id',
        note: 'Friends & Family'
      });
    });
  });

  describe('matchAllowlistEntry', () => {
    const seeded: AllowlistEntry[] = [
      {
        id: 'inv-1',
        page_id: 'proj-1',
        full_name: 'Alvin Pratama',
        email: 'alvin@707.co.id',
        phone: '0812-3456-7890',
        phone_key: normalizeWhatsAppNumber('0812-3456-7890'),
        email_key: normalizeInviteEmail('alvin@707.co.id'),
        name_key: normalizeInviteName('Alvin Pratama'),
        note: 'VIP',
        created_at: new Date().toISOString()
      }
    ];

    it('matches normalized WhatsApp numbers across 08 / +62 / 62 formats', () => {
      expect(matchAllowlistEntry(seeded, { value: '+62 812 3456 7890' }, 'phone')?.id).toBe('inv-1');
      expect(matchAllowlistEntry(seeded, { value: '6281234567890' }, 'phone')?.id).toBe('inv-1');
      expect(matchAllowlistEntry(seeded, { value: '081234567890' }, 'phone')?.id).toBe('inv-1');
      expect(matchAllowlistEntry(seeded, { value: '089999999999' }, 'phone')).toBeNull();
    });

    it('matches email case-insensitively', () => {
      expect(matchAllowlistEntry(seeded, { value: '  ALVIN@707.CO.ID ' }, 'email')?.id).toBe('inv-1');
      expect(matchAllowlistEntry(seeded, { value: 'stranger@gmail.com' }, 'email')).toBeNull();
    });

    it('matches full name with collapsed whitespace and case-insensitivity', () => {
      expect(matchAllowlistEntry(seeded, { value: '  alvin   pratama ' }, 'name')?.id).toBe('inv-1');
      expect(matchAllowlistEntry(seeded, { value: 'Unknown Person' }, 'name')).toBeNull();
    });

    it('supports "any" match across WhatsApp, email, or name', () => {
      expect(matchAllowlistEntry(seeded, { value: '6281234567890' }, 'any')?.id).toBe('inv-1');
      expect(matchAllowlistEntry(seeded, { value: 'alvin@707.co.id' }, 'any')?.id).toBe('inv-1');
      expect(matchAllowlistEntry(seeded, { value: 'Alvin Pratama' }, 'any')?.id).toBe('inv-1');
      expect(matchAllowlistEntry(seeded, { value: 'Not Listed' }, 'any')).toBeNull();
    });
  });

  describe('HMAC Verification Token security', () => {
    it('validates a genuine token and rejects wrong campaign, tampered signature, or expired token', () => {
      const token = signVerificationToken('proj-vip', 'inv-1');
      expect(verifyVerificationToken(token, 'proj-vip')).toEqual({ ok: true, entryId: 'inv-1' });
      expect(verifyVerificationToken(token, 'proj-other')).toEqual({ ok: false });
      expect(verifyVerificationToken(`${token}tampered`, 'proj-vip')).toEqual({ ok: false });

      const expired = signVerificationToken('proj-vip', 'inv-1', -1000);
      expect(verifyVerificationToken(expired, 'proj-vip')).toEqual({ ok: false });
    });
  });

  describe('VIP / Invite-Only campaign type & starter flow', () => {
    it('builds a 4-step starter funnel with standalone AccessVerification (built-in sticky CTA) and infers invite_only goal', () => {
      const pages = buildGoalStarterPages('invite_only', {
        title: 'Friends & Family Drop',
        slug: 'fnf-drop',
        brandSlug: 'atmos',
        useRecommendedFlow: true
      });
      const verifyPage = pages.find(p => p.widget_tree.some(w => w.type === 'AccessVerification'));
      expect(verifyPage).toBeTruthy();
      expect(verifyPage!.widget_tree).toHaveLength(1);
      expect(verifyPage!.widget_tree[0].props.positionMode).toBe('sticky-bottom');
      expect(verifyPage!.widget_tree[0].props.buttonLabel).toBe('VERIFY & CONTINUE');
      expect(inferCampaignGoal(pages)).toBe('invite_only');
    });
  });

  describe('Dedicated Invite Check page lock rules', () => {
    beforeEach(() => {
      setActivePinia(createPinia());
    });

    it('blocks adding any other widget (including ActionButton) once AccessVerification is on the page', () => {
      const store = useEditorStore();
      store.pages[0].widget_tree = [];
      store.activePageIndex = 0;

      // Adding AccessVerification to an empty page succeeds with built-in sticky CTA
      expect(store.canAddWidget('AccessVerification').allowed).toBe(true);
      const added = store.addWidget('AccessVerification');
      expect(added).toBeTruthy();
      expect(added.props.positionMode).toBe('sticky-bottom');
      expect(store.isCurrentPageVerificationOnly).toBe(true);

      // Every other widget including ActionButton is blocked because the sticky button is built-in
      for (const blockedType of ['ActionButton', 'HeroDrop', 'TextBanner', 'RegistrationForm', 'MultipleChoice', 'FieldInput', 'DocumentUpload', 'ModalOverlay', 'AccessVerification', 'GuestEPass', 'LiveQueuePass'] as const) {
        expect(store.canAddWidget(blockedType).allowed, `expected ${blockedType} to be blocked`).toBe(false);
      }
    });

    it('blocks adding AccessVerification to any non-empty page and blocks moving other widgets onto it', () => {
      const store = useEditorStore();
      store.pages[0].widget_tree = [];
      store.activePageIndex = 0;
      const textWidget = store.addWidget('TextBanner');
      expect(textWidget).toBeTruthy();

      // Page 1 is non-empty -> cannot add AccessVerification here
      expect(store.canAddWidget('AccessVerification').allowed).toBe(false);

      // Page 2 is empty -> add AccessVerification
      store.addPage();
      const verifyPageIdx = store.activePageIndex;
      expect(store.addWidget('AccessVerification')).toBeTruthy();

      // Moving TextBanner from Page 1 onto Page 2 (verification page) must be rejected
      store.moveWidgetToPage(textWidget.id, verifyPageIdx);
      expect(store.pages[verifyPageIdx].widget_tree.some(w => w.type === 'TextBanner')).toBe(false);
      expect(store.pages[0].widget_tree.some(w => w.id === textWidget.id)).toBe(true);
    });
  });

  describe('WhatsApp local number input formatting', () => {
    it('keeps digits only, strips leading 0s, strips pasted +62 prefix, and spaces as 3-4-rest', () => {
      expect(formatLocalWhatsAppNumber('81212345678', '+62')).toBe('812 1234 5678');
      expect(formatLocalWhatsAppNumber('081212345678', '+62')).toBe('812 1234 5678');
      expect(formatLocalWhatsAppNumber('000812-1234-5678', '+62')).toBe('812 1234 5678');
      expect(formatLocalWhatsAppNumber('+62 812-1234-5678', '+62')).toBe('812 1234 5678');
      expect(formatLocalWhatsAppNumber('6281212345678', '+62')).toBe('812 1234 5678');
      expect(formatLocalWhatsAppNumber('abc812!@#1234xyz5678', '+62')).toBe('812 1234 5678');
      expect(formatLocalWhatsAppNumber('0', '+62')).toBe('');
      expect(formatLocalWhatsAppNumber('000', '+62')).toBe('');
      expect(sanitizeLocalWhatsAppDigits('812 1234 5678', '+62')).toBe('81212345678');
    });
  });

  describe('Review & Submit audit + Fix Issue wiring for AccessVerification', () => {
    beforeEach(() => {
      setActivePinia(createPinia());
    });

    it('passes Pre-Flight Audit cleanly on Invite-Only starter flow and opens Verification sidebar when fixing dead-end or unreachable issues', () => {
      const store = useEditorStore();
      const pages = buildGoalStarterPages('invite_only', {
        title: 'VIP Friends & Family',
        slug: 'vip-fnf',
        brandSlug: 'atmos',
        useRecommendedFlow: true
      });

      const starterAudit = auditCampaign(pages, [], { goal: 'invite_only', projectTitle: 'VIP Friends & Family', publicSlug: 'vip-fnf' });
      const navBlockers = starterAudit.blockers.filter(b => ['missing_cta', 'dead_end_button', 'unreachable_page', 'broken_target'].includes(b.code));
      expect(navBlockers).toHaveLength(0);

      // Single-page AccessVerification with no next page -> flags dead_end_button with widgetType AccessVerification
      store.pages = [pages[1]];
      store.pages[0].widget_tree[0].props.targetPageId = '';
      store.activePageIndex = 0;

      const deadEndAudit = auditCampaign(store.pages, [], { projectTitle: 'VIP Drop', publicSlug: 'vip-drop' });
      const deadEnd = deadEndAudit.blockers.find(b => b.code === 'dead_end_button');
      expect(deadEnd).toBeTruthy();
      expect(deadEnd!.widgetType).toBe('AccessVerification');

      // Clicking Fix opens Verification sidebar (not empty Button sidebar)
      store.openIssueForFix(deadEnd!);
      expect(store.isVerificationSidebarOpen).toBe(true);
      expect(store.isButtonSidebarOpen).toBe(false);

      // Wiring to a newly added Page 2 clears the dead_end_button cleanly
      const nextPage = store.insertPageAt(1);
      store.updateWidgetPropsOnPage(0, deadEnd!.widgetId!, { targetPageId: nextPage.id });
      const fixedAudit = auditCampaign(store.pages, [], { projectTitle: 'VIP Drop', publicSlug: 'vip-drop' });
      expect(fixedAudit.blockers.some(b => b.code === 'dead_end_button')).toBe(false);
    });
  });
});
