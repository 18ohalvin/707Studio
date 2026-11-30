import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useEditorStore } from '../stores/editorStore.ts';
import { buildPageFlowLayout } from '../utils/pageFlowGraph.ts';
import { auditCampaign } from '../utils/campaignAudit.ts';
import {
  getAllStudioEmailVariants,
  getContextualEmailVariants,
  isValidEmailVariant,
  renderEmailPreviewText,
  resolveEmailDesign
} from '../utils/emailDesign.ts';

describe('Email Design inside the Editor', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('adds a structured Guest Email companion page, updates variants, and keeps funnel ordering intact', () => {
    const store = useEditorStore();
    expect(store.emailPageIndex).toBe(-1);

    // Add a Registration page and Ticket PDF page first
    store.addPage();
    store.ensureTicketPage();
    expect(store.pages.map(p => p.kind || 'page')).toEqual(['page', 'page', 'ticket']);

    // Add Email page -> lands after Ticket PDF and opens EmailSetupSidebar
    store.addEmailPage();
    expect(store.emailPageIndex).toBe(3);
    expect(store.isEmailSidebarOpen).toBe(true);
    expect(store.pages.map(p => p.kind || 'page')).toEqual(['page', 'page', 'ticket', 'email']);

    // Adding a new funnel page inserts BEFORE Ticket PDF and Email
    store.addPage();
    expect(store.pages.map(p => p.kind || 'page')).toEqual(['page', 'page', 'page', 'ticket', 'email']);

    // Updating variants persists cleanly on the Email page
    store.updateEmailTemplate('pass', {
      subject: 'Welcome {{name}} to {{campaign}}',
      heading: 'See you there!',
      bannerUrl: 'https://events.707.co.id/uploads/banner.jpg',
      footer: 'Doors open at 19:00.'
    });
    const emailPage = store.pages[store.emailPageIndex];
    const design = resolveEmailDesign(emailPage);
    expect(design.pass.enabled).toBe(true);
    expect(design.applicationReceived.enabled).toBe(false);
    expect(design.ready.enabled).toBe(false);
    expect(design.pass.subject).toBe('Welcome {{name}} to {{campaign}}');
    expect(design.pass.bannerUrl).toBe('https://events.707.co.id/uploads/banner.jpg');
    expect(design.pass.footer).toBe('Doors open at 19:00.');

    // Toggle Turn Ready stage active and Ticket & Pass off
    store.updateEmailTemplate('ready', { enabled: true });
    store.updateEmailTemplate('pass', { enabled: false });
    const toggled = resolveEmailDesign(store.pages[store.emailPageIndex]);
    expect(toggled.ready.enabled).toBe(true);
    expect(toggled.pass.enabled).toBe(false);

    // Freeform widgets cannot be dropped onto the structured Email page
    store.selectPage(store.emailPageIndex);
    expect(store.canAddWidget('RegistrationForm').allowed).toBe(false);

    // Preview token interpolation works accurately
    const preview = renderEmailPreviewText('Hi {{name}} · {{campaign}} · {{queue_number}} ({{access_id}})', {
      guestName: 'Rian',
      campaignTitle: 'Atmos Drop'
    });
    expect(preview).toBe('Hi Rian · Atmos Drop · #042 (707-K92F)');

    // Removing the Email page cleans up cleanly
    store.removeEmailPage();
    expect(store.emailPageIndex).toBe(-1);
    expect(store.isEmailSidebarOpen).toBe(false);
  });

  it('centers Guest Flow and Delivery Assets horizontally on one baseline in Layout 1A', () => {
    const store = useEditorStore();
    store.addPage();
    expect(store.getPageCenterOffsetY(0)).toBe(0);
    expect(store.getPageCenterOffsetY(1)).toBe(0);

    // Add Ticket PDF + Guest Email -> Zone 2 sits to the right of the 128px zone divider on the same horizontal baseline
    store.ensureTicketPage();
    store.ensureEmailPage();

    // Zero vertical shift for every page and delivery asset
    expect(store.getPageCenterOffsetY(0)).toBe(0);
    expect(store.getPageCenterOffsetY(store.ticketPageIndex)).toBe(0);
    expect(store.getPageCenterOffsetY(store.emailPageIndex)).toBe(0);

    // Horizontal offsets move monotonically right-to-left (panX decreases as items sit further right)
    const p1X = store.getPageCenterOffsetX(0);
    const p2X = store.getPageCenterOffsetX(1);
    const ticketX = store.getPageCenterOffsetX(store.ticketPageIndex);
    const emailX = store.getPageCenterOffsetX(store.emailPageIndex);
    expect(p1X).toBeGreaterThan(p2X);
    expect(p2X).toBeGreaterThan(ticketX);
    expect(ticketX).toBeGreaterThan(emailX);

    // Focusing Email centers horizontally on Zone 2 with panY === 0
    store.focusPage(store.emailPageIndex);
    expect(store.panX).toBe(emailX);
    expect(store.panY).toBe(0);

    // Focusing Page 1 slides horizontally back to Zone 1 with panY === 0
    store.focusPage(0);
    expect(store.panX).toBe(p1X);
    expect(store.panY).toBe(0);
  });

  it('branches Guest Email off E-Pass on the Overview flow map and passes Pre-Flight Audit cleanly', () => {
    const store = useEditorStore();
    store.pages[0].widget_tree = [
      { id: 'hero_1', type: 'HeroDrop', props: { headline: 'Atmos Tokyo', ratio: '16:9' } },
      { id: 'btn_1', type: 'ActionButton', props: { label: 'REGISTER', actionType: 'submit' } }
    ];
    const formPage = store.addPage();
    formPage.widget_tree = [
      {
        id: 'form_1',
        type: 'RegistrationForm',
        props: {
          heading: 'Guest Registration',
          fields: [
            { id: 'f_name', label: 'Full Name', type: 'text', required: true },
            { id: 'f_email', label: 'Email', type: 'email', required: true }
          ]
        }
      },
      { id: 'btn_2', type: 'ActionButton', props: { label: 'SUBMIT', actionType: 'submit' } }
    ];
    const passPage = store.addPage();
    passPage.widget_tree = [
      { id: 'epass_1', type: 'GuestEPass', props: { heading: 'Official Pass' } }
    ];
    store.ensureTicketPage();
    store.ensureEmailPage();

    const layout = buildPageFlowLayout(store.pages);
    expect(layout.funnelPageCount).toBe(3);
    expect(layout.orphanCount).toBe(0);

    const emailNode = layout.nodes.find(n => n.isEmail);
    expect(emailNode).toBeTruthy();
    expect(emailNode?.isOrphan).toBe(false);
    expect(emailNode?.role).toBe('email');

    const emailEdge = layout.edges.find(e => e.port.sourceKind === 'email');
    expect(emailEdge).toBeTruthy();
    expect(emailEdge?.isDashed).toBe(true);
    expect(emailEdge?.port.sourcePageId).toBe(passPage.id);
    expect(emailEdge?.targetPageId).toBe(emailNode?.pageId);

    const report = auditCampaign(store.pages, [], { goal: 'ticketing' });
    expect(report.issues.filter(i => i.severity === 'blocker')).toEqual([]);
    expect(report.issues.some(i => i.pageId === emailNode?.pageId)).toBe(false);
  });

  it('adapts visible email stages to campaign type (Queue vs Ticketing vs General Form)', () => {
    const store = useEditorStore();
    store.pages[0].widget_tree = [
      { id: 'form_1', type: 'RegistrationForm', props: { heading: 'Contact' } }
    ];

    // Plain Form / Raffle: hides Turn Ready, labels pass stage as Confirmation with no PDF card
    const formVariants = getContextualEmailVariants(store.pages, 'form');
    expect(formVariants.map(v => v.key)).toEqual(['pass', 'applicationReceived']);
    expect(formVariants[0].shortLabel).toBe('Confirmation');
    expect(formVariants[0].showPdfCard).toBe(false);

    // Ticketing: hides Turn Ready, shows Ticket & Pass with PDF card
    const ticketVariants = getContextualEmailVariants(store.pages, 'ticketing');
    expect(ticketVariants.map(v => v.key)).toEqual(['pass', 'applicationReceived']);
    expect(ticketVariants[0].shortLabel).toBe('Ticket & Pass');
    expect(ticketVariants[0].showPdfCard).toBe(true);

    // Live Queue: shows all 3 stages including Turn Ready
    const queueVariants = getContextualEmailVariants(store.pages, 'queue');
    expect(queueVariants.map(v => v.key)).toEqual(['pass', 'applicationReceived', 'ready']);
  });

  it('exposes all 7 campaign email templates in Email Studio and persists active variant edits', () => {
    const store = useEditorStore();
    store.addEmailPage();

    const allVariants = getAllStudioEmailVariants(store.pages, 'ticketing');
    expect(allVariants.map(v => v.key)).toEqual([
      'pass',
      'applicationReceived',
      'declined',
      'waitlist',
      'promoted',
      'ready',
      'reminder'
    ]);
    expect(isValidEmailVariant('waitlist')).toBe(true);
    expect(isValidEmailVariant('promoted')).toBe(true);
    expect(isValidEmailVariant('declined')).toBe(true);
    expect(isValidEmailVariant('reminder')).toBe(true);
    expect(isValidEmailVariant('unknown')).toBe(false);

    store.setActiveEmailVariant('waitlist');
    store.updateEmailTemplate('waitlist', {
      enabled: true,
      subject: 'Waitlist confirmed for {{campaign}}',
      heading: 'Hold tight!'
    });
    store.updateEmailTemplate('reminder', {
      enabled: true,
      subject: 'Doors open tomorrow — {{campaign}}'
    });

    const design = resolveEmailDesign(store.pages[store.emailPageIndex]);
    expect(design.activeVariant).toBe('reminder');
    expect(design.waitlist.enabled).toBe(true);
    expect(design.waitlist.subject).toBe('Waitlist confirmed for {{campaign}}');
    expect(design.reminder.subject).toBe('Doors open tomorrow — {{campaign}}');
  });
});
