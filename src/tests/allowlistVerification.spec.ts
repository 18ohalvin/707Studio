import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import {
  matchAllowlistEntry,
  collectAllowlistColumns,
  resolveAllowlistFieldValue,
  normalizeInviteEmail,
  normalizeInviteName,
  normalizeWhatsAppNumber,
  type AllowlistEntry
} from '../../server/src/queueHelpers.ts';
import {
  signVerificationToken,
  verifyVerificationToken
} from '../../server/src/allowlistToken.ts';
import { computeAllowlistDiff } from '../../server/src/allowlistDiff.ts';
import {
  parseDelimitedText,
  buildSheetFromGrid,
  applyColumnMapping,
  detectHeaderRowIndex,
  pickBestSheetIndex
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
        note: 'Friends & Family',
        extra_fields: {}
      });
    });

    it('preserves dynamic spreadsheet columns (ID, Job Position, Organization, Job Level, Branch) inside extra_fields', () => {
      const csv = [
        'ID,Nama,Job Position,Organization,Job Level,Branch',
        '707-011-0124,Andika Fadhillah Hidayat,Store Manager,Fred Perry PIM,Staff,Fred Perry PIM',
        '707-011-0187,Irfan Hakim,Sales Assistant,Fred Perry PIM,Staff,Fred Perry PIM'
      ].join('\n');

      const grid = parseDelimitedText(csv);
      const sheet = buildSheetFromGrid(grid);
      expect(sheet.mapping.full_name).toBe('Nama');
      const mapped = applyColumnMapping(sheet.rawRows, sheet.mapping);
      expect(mapped).toHaveLength(2);
      expect(mapped[0].full_name).toBe('Andika Fadhillah Hidayat');
      expect(mapped[0].extra_fields).toEqual({
        ID: '707-011-0124',
        'Job Position': 'Store Manager',
        Organization: 'Fred Perry PIM',
        'Job Level': 'Staff',
        Branch: 'Fred Perry PIM'
      });
    });

    it('auto-detects the real header row below title banners and picks the Participant sheet in multi-sheet workbooks', () => {
      const sponsorGrid = [
        ['YEAR END 2026 SPONSOR'],
        ['', 'DATE', 'SPONSOR', 'AMOUNT'],
        ['', '01 Dec', 'Brand A', '50000000']
      ];
      const participantGrid = [
        ['YEAR END 2026 EMPLOYEE LIST'],
        [''],
        ['ID', 'Nama', 'Job Position', 'Organization', 'Job Level', 'Branch'],
        ['707-011-0124', 'Andika Fadhillah Hidayat', 'Store Manager', 'Fred Perry PIM', 'Staff', 'Fred Perry PIM'],
        ['707-011-0187', 'Irfan Hakim', 'Sales Assistant', 'Fred Perry PIM', 'Staff', 'Fred Perry PIM']
      ];

      expect(detectHeaderRowIndex(participantGrid)).toBe(2);
      const parsed = buildSheetFromGrid(participantGrid, { sheetName: 'Participant' });
      expect(parsed.headers).toEqual(['ID', 'Nama', 'Job Position', 'Organization', 'Job Level', 'Branch']);
      expect(parsed.rawRows).toHaveLength(2);

      const bestIdx = pickBestSheetIndex([
        { name: 'SPONSOR', grid: sponsorGrid, rowCount: 1 },
        { name: 'TOTAL BUDGET', grid: [['TOTAL', '100000']], rowCount: 1 },
        { name: 'Participant', grid: participantGrid, rowCount: 2 }
      ]);
      expect(bestIdx).toBe(2);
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
        extra_fields: {
          ID: '707-011-0124',
          'Job Position': 'Store Manager',
          Organization: 'Fred Perry PIM',
          Branch: 'Fred Perry PIM'
        },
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

    it('supports "any" match across WhatsApp, email, name, or custom extra columns', () => {
      expect(matchAllowlistEntry(seeded, { value: '6281234567890' }, 'any')?.id).toBe('inv-1');
      expect(matchAllowlistEntry(seeded, { value: 'alvin@707.co.id' }, 'any')?.id).toBe('inv-1');
      expect(matchAllowlistEntry(seeded, { value: 'Alvin Pratama' }, 'any')?.id).toBe('inv-1');
      expect(matchAllowlistEntry(seeded, { value: '707-011-0124' }, 'any')?.id).toBe('inv-1');
      expect(matchAllowlistEntry(seeded, { value: 'Not Listed' }, 'any')).toBeNull();
    });

    it('matches by a specific custom spreadsheet column (e.g. Employee ID) and collects dynamic columns', () => {
      expect(matchAllowlistEntry(seeded, { value: '707-011-0124' }, 'custom', 'ID')?.id).toBe('inv-1');
      expect(matchAllowlistEntry(seeded, { value: '  707-011-0124 ' }, 'custom', 'id')?.id).toBe('inv-1');
      expect(matchAllowlistEntry(seeded, { value: '707-999-9999' }, 'custom', 'ID')).toBeNull();
      expect(collectAllowlistColumns(seeded)).toEqual(['ID', 'Job Position', 'Organization', 'Branch']);
      expect(resolveAllowlistFieldValue(seeded[0], 'Job Position')).toBe('Store Manager');
      expect(resolveAllowlistFieldValue(seeded[0], 'full_name')).toBe('Alvin Pratama');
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
    it('builds a direct 3-step starter funnel (Cover -> Invite Check with Confirmation -> VIP Pass) skipping the form step and infers invite_only goal', () => {
      const pages = buildGoalStarterPages('invite_only', {
        title: 'Friends & Family Drop',
        slug: 'fnf-drop',
        brandSlug: 'atmos',
        useRecommendedFlow: true
      });
      const funnelPages = pages.filter(p => p.kind !== 'ticket' && p.kind !== 'email');
      expect(funnelPages).toHaveLength(3);
      const verifyPage = pages.find(p => p.widget_tree.some(w => w.type === 'AccessVerification'));
      const passPage = pages.find(p => p.widget_tree.some(w => w.type === 'GuestEPass'));
      expect(verifyPage).toBeTruthy();
      expect(passPage).toBeTruthy();
      expect(verifyPage!.widget_tree).toHaveLength(1);
      expect(verifyPage!.widget_tree[0].props.positionMode).toBe('sticky-bottom');
      expect(verifyPage!.widget_tree[0].props.buttonLabel).toBe('VERIFY & CONTINUE');
      expect(verifyPage!.widget_tree[0].props.confirmationEnabled).toBe(true);
      expect(verifyPage!.widget_tree[0].props.targetPageId).toBe(passPage!.id);
      expect(inferCampaignGoal(pages)).toBe('invite_only');

      // Direct Invite Check -> Pass flow (zero RegistrationForm) must pass Pre-Flight Audit with zero missing-form warnings
      const directAudit = auditCampaign(pages, [], { goal: 'invite_only', projectTitle: 'Friends & Family Drop', publicSlug: 'fnf-drop' });
      expect(directAudit.issues.some(i => i.code === 'epass_missing_guest_info' || i.code === 'goal_missing_form')).toBe(false);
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

    it('allows adding GuestEPass or LiveQueuePass directly after an AccessVerification page with zero form widgets', () => {
      const store = useEditorStore();
      store.pages[0].widget_tree = [];
      store.activePageIndex = 0;
      expect(store.addWidget('AccessVerification')).toBeTruthy();

      // Add a blank Page 2 -> GuestEPass and LiveQueuePass must be allowed without requiring a RegistrationForm
      store.addPage();
      expect(store.canAddWidget('GuestEPass').allowed).toBe(true);
      expect(store.canAddWidget('LiveQueuePass').allowed).toBe(true);
      expect(store.addWidget('GuestEPass')).toBeTruthy();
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

  describe('Database Sync Diff Engine (HR Excel update + column additions + claimed-pass protection)', () => {
    it('detects newly added Email column, matches by Employee ID when WhatsApp changes, preserves claimed passes, and protects already-registered missing guests', () => {
      const existing: AllowlistEntry[] = [
        {
          id: 'inv-1',
          page_id: 'proj-1',
          full_name: 'Risna Chairunisa',
          email: '',
          phone: '085710252146',
          phone_key: '6285710252146',
          email_key: '',
          name_key: 'risna chairunisa',
          extra_fields: { ID: '707-001-0162', 'Job Position': 'Sales Assistant' },
          claimed_at: '2026-12-02T10:00:00.000Z',
          submission_id: 'sub-risna-1',
          created_at: '2026-12-01T00:00:00.000Z'
        },
        {
          id: 'inv-2',
          page_id: 'proj-1',
          full_name: 'Already Registered Missing Staff',
          email: '',
          phone: '081200001111',
          phone_key: '6281200001111',
          email_key: '',
          name_key: 'already registered missing staff',
          extra_fields: { ID: '707-001-0999' },
          claimed_at: '2026-12-02T11:00:00.000Z',
          submission_id: 'sub-claimed-2',
          created_at: '2026-12-01T00:00:00.000Z'
        },
        {
          id: 'inv-3',
          page_id: 'proj-1',
          full_name: 'Resigned Unclaimed Staff',
          email: '',
          phone: '081200002222',
          phone_key: '6281200002222',
          email_key: '',
          name_key: 'resigned unclaimed staff',
          extra_fields: { ID: '707-001-0888' },
          claimed_at: null,
          submission_id: null,
          created_at: '2026-12-01T00:00:00.000Z'
        }
      ];

      // HR uploads revised Excel: adds Email column, fixes Risna's phone, adds a new hire, removes inv-2 & inv-3
      const incoming: AllowlistEntry[] = [
        {
          id: 'inv-new-temp-1',
          page_id: 'proj-1',
          full_name: 'Risna Chairunisa',
          email: 'risna@707.co.id',
          phone: '085799998888',
          phone_key: '6285799998888',
          email_key: 'risna@707.co.id',
          name_key: 'risna chairunisa',
          extra_fields: { ID: '707-001-0162', 'Job Position': 'Store Manager' },
          created_at: '2026-12-03T00:00:00.000Z'
        },
        {
          id: 'inv-new-temp-2',
          page_id: 'proj-1',
          full_name: 'New Hire Guest',
          email: 'newhire@707.co.id',
          phone: '081355556666',
          phone_key: '6281355556666',
          email_key: 'newhire@707.co.id',
          name_key: 'new hire guest',
          extra_fields: { ID: '707-002-0001', 'Job Position': 'Barista' },
          created_at: '2026-12-03T00:00:00.000Z'
        }
      ];

      const { preview, finalEntries } = computeAllowlistDiff(existing, incoming, {
        mode: 'sync',
        keepClaimedOnRemove: true
      });

      expect(preview.addedColumns).toContain('Email');
      expect(preview.addedCount).toBe(1);
      expect(preview.updatedCount).toBe(1);
      expect(preview.removedCount).toBe(1); // Only unclaimed inv-3 removed
      expect(preview.keptClaimedCount).toBe(1); // Claimed inv-2 protected!
      expect(preview.removedClaimedCount).toBe(1);
      expect(preview.resultingTotal).toBe(3);

      // Risna kept her original id + claimed_at + submission_id while receiving new Email, Phone, and Job Position!
      const updatedRisna = finalEntries.find(e => e.id === 'inv-1');
      expect(updatedRisna).toBeTruthy();
      expect(updatedRisna!.email).toBe('risna@707.co.id');
      expect(updatedRisna!.phone).toBe('085799998888');
      expect(updatedRisna!.claimed_at).toBe('2026-12-02T10:00:00.000Z');
      expect(updatedRisna!.submission_id).toBe('sub-risna-1');
      expect(updatedRisna!.extra_fields?.['Job Position']).toBe('Store Manager');

      // Merge mode never removes anyone (even unclaimed inv-3)
      const mergeRes = computeAllowlistDiff(existing, incoming, { mode: 'merge' });
      expect(mergeRes.preview.removedCount).toBe(0);
      expect(mergeRes.finalEntries).toHaveLength(4);
    });
  });
});
