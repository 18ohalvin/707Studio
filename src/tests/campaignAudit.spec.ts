import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { auditCampaign } from '../utils/campaignAudit.ts';
import { buildGoalStarterPages } from '../utils/campaignGoals.ts';
import { useEditorStore } from '../stores/editorStore.ts';
import type { ActivationPage, CanvasCommentThread } from '../types/editor.ts';

function makePage(id: string, name: string, widget_tree: any[] = [], kind?: 'ticket'): ActivationPage {
  return {
    id,
    kind,
    brand_id: 'brand-1',
    brand_slug: 'atmos',
    title: name,
    page_name: name,
    slug: id,
    status: 'draft',
    current_version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    page_settings: {
      seoTitle: name,
      seoDescription: '',
      theme: 'the-707-standard'
    },
    widget_tree
  };
}

describe('Campaign Pre-Flight Audit Engine', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('reports Ready with zero false positives on a clean 3-page registration + E-Pass funnel', () => {
    const pages: ActivationPage[] = [
      makePage('p1', 'Landing', [
        { id: 'h1', type: 'HeroDrop', props: { imageUrl: 'https://cdn.example.com/hero.jpg', isSolidSpace: false } },
        { id: 'b1', type: 'ActionButton', props: { label: 'JOIN NOW', actionType: 'submit', targetPageId: 'p2' } }
      ]),
      makePage('p2', 'Register', [
        {
          id: 'f1',
          type: 'RegistrationForm',
          props: {
            fields: [
              { id: 'fld-1', name: 'Full Name', type: 'text', required: true },
              { id: 'fld-2', name: 'Email', type: 'email', required: true }
            ]
          }
        },
        { id: 'b2', type: 'ActionButton', props: { label: 'SUBMIT', actionType: 'submit', targetPageId: 'p3' } }
      ]),
      makePage('p3', 'Your Pass', [
        { id: 'ep1', type: 'GuestEPass', props: { heading: 'SUCCESS' } }
      ])
    ];

    const report = auditCampaign(pages, []);
    expect(report.isReady).toBe(true);
    expect(report.blockerCount).toBe(0);
    expect(report.warningCount).toBe(0);
  });

  it('catches Tier 1 blockers: missing button, unreachable page, empty URL, self-loop, empty form', () => {
    const pages: ActivationPage[] = [
      makePage('p1', 'Entry', [
        {
          id: 'b1',
          type: 'ActionButton',
          props: {
            layoutMode: 'dual',
            label: 'YES',
            actionType: 'submit',
            targetPageId: 'p2',
            secondaryLabel: 'SHOP',
            secondaryActionType: 'link',
            secondaryUrl: ''
          }
        }
      ]),
      makePage('p2', 'Broken Form', [
        { id: 'f1', type: 'RegistrationForm', props: { fields: [] } }
        // Intentionally missing CTA button!
      ]),
      makePage('p3', 'Orphan Step', [
        { id: 'b3', type: 'ActionButton', props: { label: 'LOOP', actionType: 'submit', targetPageId: 'p3' } }
      ])
    ];

    const report = auditCampaign(pages, []);
    const codes = report.blockers.map(b => b.code);

    expect(report.isReady).toBe(false);
    expect(codes).toContain('empty_url');
    expect(codes).toContain('empty_form');
    expect(codes).toContain('missing_cta');
    expect(codes).toContain('unreachable_page');
    expect(codes).toContain('self_loop');
  });

  it('catches Tier 2 warnings: duplicate YES/NO target, E-Pass without form, placeholder text, open comments', () => {
    const pages: ActivationPage[] = [
      makePage('p1', 'Landing', [
        { id: 't1', type: 'TextBanner', props: { content: 'WRITE YOUR TEXT HERE' } },
        {
          id: 'b1',
          type: 'ActionButton',
          props: {
            layoutMode: 'dual',
            label: 'YES',
            actionType: 'submit',
            targetPageId: 'p2',
            secondaryLabel: 'NO',
            secondaryActionType: 'submit',
            secondaryTargetPageId: 'p2'
          }
        }
      ]),
      makePage('p2', 'Pass Only', [
        { id: 'ep1', type: 'GuestEPass', props: { heading: 'WELCOME' } }
      ])
    ];

    const comments: CanvasCommentThread[] = [
      {
        id: 'c1',
        pageId: 'p1',
        pageIndex: 0,
        widgetId: 't1',
        xPct: 50,
        yPct: 50,
        status: 'open',
        authorId: 'u-admin',
        authorName: 'Admin',
        authorEmail: 'admin@707.co.id',
        authorInitials: 'AD',
        authorColor: '#0D72CB',
        body: 'Please update headline copy',
        replies: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    const report = auditCampaign(pages, comments);
    const warnCodes = report.warnings.map(w => w.code);

    expect(report.blockerCount).toBe(0);
    expect(warnCodes).toContain('duplicate_dual_route');
    expect(warnCodes).toContain('epass_missing_guest_info');
    expect(warnCodes).toContain('default_placeholder_text');
    expect(warnCodes).toContain('open_comments');
  });

  it('resolves missing_cta in 1 click via editorStore.quickAddContinueButtonToPage and opens Button Setup when requested', () => {
    const store = useEditorStore();
    store.pages = [
      makePage('p1', 'Form Page', [
        {
          id: 'f1',
          type: 'RegistrationForm',
          props: { fields: [{ id: 'fld-1', name: 'Email', type: 'email', required: true }] }
        }
      ]),
      makePage('p2', 'Done', [{ id: 'ep1', type: 'GuestEPass', props: {} }])
    ];
    store.openReviewGate();
    expect(store.isPagesOpen).toBe(true);
    expect(store.isReviewGateMode).toBe(true);
    expect(store.campaignAuditReport.blockers.some(b => b.code === 'missing_cta')).toBe(true);

    const added = store.quickAddContinueButtonToPage(0, { openSetup: true });
    expect(added).toBe(true);
    expect(store.campaignAuditReport.blockers.some(b => b.code === 'missing_cta')).toBe(false);
    expect(store.campaignAuditReport.isReady).toBe(true);
    expect(store.isPagesOpen).toBe(false);
    expect(store.isReviewGateMode).toBe(false);
    expect(store.isButtonSidebarOpen).toBe(true);
    expect(store.selectedWidget?.type).toBe('ActionButton');
  });

  it('flags empty single-page, passive single-page, dead-end button, and double blank pages accurately', () => {
    // 1. Single blank page
    const blankSingle = auditCampaign([makePage('p1', 'Page 1', [])], []);
    expect(blankSingle.isReady).toBe(false);
    expect(blankSingle.blockers.map(b => b.code)).toContain('empty_page');

    // 2. Single page with passive poster only (nothing for guests to do)
    const passiveSingle = auditCampaign([
      makePage('p1', 'Poster Only', [
        { id: 'h1', type: 'HeroDrop', props: { imageUrl: 'https://cdn.example.com/poster.jpg', isSolidSpace: false } }
      ])
    ], []);
    expect(passiveSingle.isReady).toBe(false);
    expect(passiveSingle.blockers.map(b => b.code)).toContain('no_guest_action');

    // 3. Single page with content + dead-end CONTINUE button pointing to nonexistent next page
    const deadEndSingle = auditCampaign([
      makePage('p1', 'Dead End', [
        { id: 'h1', type: 'HeroDrop', props: { imageUrl: 'https://cdn.example.com/poster.jpg', isSolidSpace: false } },
        { id: 'b1', type: 'ActionButton', props: { label: 'CONTINUE', actionType: 'submit', targetPageId: '' } }
      ])
    ], []);
    expect(deadEndSingle.isReady).toBe(false);
    expect(deadEndSingle.blockers.map(b => b.code)).toContain('dead_end_button');

    // 4. Valid single-page announcement with External URL CTA passes cleanly
    const validSingleUrl = auditCampaign([
      makePage('p1', 'Drop Link', [
        { id: 'h1', type: 'HeroDrop', props: { imageUrl: 'https://cdn.example.com/poster.jpg', isSolidSpace: false } },
        { id: 'b1', type: 'ActionButton', props: { label: 'SHOP NOW', actionType: 'link', url: 'https://707.co.id' } }
      ])
    ], []);
    expect(validSingleUrl.isReady).toBe(true);

    // 5. Valid single-page Countdown teaser passes cleanly
    const validCountdown = auditCampaign([
      makePage('p1', 'Coming Soon', [
        { id: 'h1', type: 'HeroDrop', props: { imageUrl: 'https://cdn.example.com/poster.jpg', isSolidSpace: false } },
        { id: 'cd1', type: 'CountdownTimer', props: { label: 'DROPS IN' } }
      ])
    ], []);
    expect(validCountdown.isReady).toBe(true);

    // 6. Double blank pages (even if a button is added to Page 1) still block both pages
    const doubleBlank = auditCampaign([
      makePage('p1', 'Page 1', [
        { id: 'b1', type: 'ActionButton', props: { label: 'CONTINUE', actionType: 'submit', targetPageId: '' } }
      ]),
      makePage('p2', 'Page 2', [])
    ], []);
    expect(doubleBlank.isReady).toBe(false);
    const emptyIds = doubleBlank.blockers.filter(b => b.code === 'empty_page').map(b => b.pageId);
    expect(emptyIds).toEqual(['p1', 'p2']);
  });

  it('supports inline Pre-Flight button & form setup without leaving Overview, and tracks Return to Review on canvas jumps', () => {
    const store = useEditorStore();
    store.pages = [
      makePage('p1', 'Landing', [
        { id: 'h1', type: 'HeroDrop', props: { imageUrl: 'https://cdn.example.com/hero.jpg', isSolidSpace: false } }
      ]),
      makePage('p2', 'Pass', [
        { id: 'ep1', type: 'GuestEPass', props: { heading: 'WELCOME' } }
      ])
    ];
    store.openReviewGate();
    expect(store.isPagesOpen).toBe(true);
    expect(store.isReviewGateMode).toBe(true);

    // 1. Inline button setup stays in Overview and updates live via updateWidgetPropsOnPage
    const btnId = store.createButtonForInlineSetup(0);
    expect(btnId).toBeTruthy();
    expect(store.isPagesOpen).toBe(true);
    expect(store.isReviewGateMode).toBe(true);
    store.updateWidgetPropsOnPage(0, btnId!, { label: 'GET PASS', variant: 'white' });
    const updatedBtn = store.pages[0].widget_tree.find(w => w.id === btnId);
    expect(updatedBtn?.props?.label).toBe('GET PASS');
    expect(updatedBtn?.props?.variant).toBe('white');

    // 2. Inline registration form quick-add stays in Overview and clears E-Pass warning
    expect(store.campaignAuditReport.warnings.some(w => w.code === 'epass_missing_guest_info')).toBe(true);
    const formRes = store.addRegistrationFormWithFields(1, ['name', 'email']);
    expect(formRes?.pageIndex).toBe(0);
    expect(store.isPagesOpen).toBe(true);
    expect(store.campaignAuditReport.warnings.some(w => w.code === 'epass_missing_guest_info')).toBe(false);
    expect(store.campaignAuditReport.isReady).toBe(true);

    // 3. Jumping to Editor for visual work sets returnToReviewPending, and returning clears it
    store.openAddContentOnPage(0);
    expect(store.isPagesOpen).toBe(false);
    expect(store.returnToReviewPending).toBe(true);
    store.openReviewGate();
    expect(store.isPagesOpen).toBe(true);
    expect(store.returnToReviewPending).toBe(false);
  });

  it('enforces goal-aware rules: missing confirmation ending, missing E-Pass/contact, branching exits, ignorable warnings, and starter flows', () => {
    // 1. Missing after-submit confirmation ending (Poster -> RegistrationForm + SUBMIT with no Page 3)
    const missingEnding = auditCampaign([
      makePage('p1', 'Cover', [
        { id: 'h1', type: 'HeroDrop', props: { imageUrl: 'https://cdn.example.com/hero.jpg', isSolidSpace: false } },
        { id: 'b1', type: 'ActionButton', props: { label: 'CONTINUE', actionType: 'submit', targetPageId: 'p2' } }
      ]),
      makePage('p2', 'Register', [
        { id: 'f1', type: 'RegistrationForm', props: { fields: [{ id: 'fld-1', name: 'Email', type: 'email', required: true }] } },
        { id: 'b2', type: 'ActionButton', props: { label: 'SUBMIT', actionType: 'submit', targetPageId: '' } }
      ])
    ], []);
    expect(missingEnding.isReady).toBe(false);
    expect(missingEnding.blockers.map(b => b.code)).toContain('missing_confirmation_ending');

    // 2. Ticketing goal with Instagram-only form (no Email/WhatsApp) + no E-Pass -> catches goal_missing_contact & missing_confirmation_ending
    const ticketingIncomplete = auditCampaign([
      makePage('p1', 'Register', [
        { id: 'f1', type: 'RegistrationForm', props: { fields: [{ id: 'fld-1', name: 'Instagram', type: 'text', required: true }] } },
        { id: 'b1', type: 'ActionButton', props: { label: 'SUBMIT', actionType: 'submit', targetPageId: '' } }
      ])
    ], [], { goal: 'ticketing' });
    expect(ticketingIncomplete.blockers.map(b => b.code)).toContain('goal_missing_contact');
    expect(ticketingIncomplete.blockers.map(b => b.code)).toContain('missing_confirmation_ending');

    // 3. Branching path logic: YES -> Form -> E-Pass (achieves ticketing goal), NO -> "21+ Only" exit page -> All clear!
    const branchedValid = auditCampaign([
      makePage('p1', 'Age Gate', [
        { id: 'h1', type: 'HeroDrop', props: { imageUrl: 'https://cdn.example.com/hero.jpg', isSolidSpace: false } },
        {
          id: 'b1',
          type: 'ActionButton',
          props: {
            layoutMode: 'dual',
            label: 'YES, 21+',
            actionType: 'submit',
            targetPageId: 'p2',
            secondaryLabel: 'NO',
            secondaryActionType: 'submit',
            secondaryTargetPageId: 'p4'
          }
        }
      ]),
      makePage('p2', 'Register', [
        { id: 'f1', type: 'RegistrationForm', props: { fields: [{ id: 'fld-1', name: 'Email', type: 'email', required: true }] } },
        { id: 'b2', type: 'ActionButton', props: { label: 'CLAIM PASS', actionType: 'submit', targetPageId: 'p3' } }
      ]),
      makePage('p3', 'Your E-Pass', [
        { id: 'ep1', type: 'GuestEPass', props: { heading: 'WELCOME' } }
      ]),
      makePage('p4', 'Sorry Exit', [
        { id: 't4', type: 'TextBanner', props: { content: 'Sorry, this event is 21+ only.' } },
        { id: 'b4', type: 'ActionButton', props: { label: 'VISIT 707', actionType: 'link', url: 'https://707.co.id' } }
      ]),
      makePage('p5', 'Ticket (PDF)', [], 'ticket')
    ], [], { goal: 'ticketing' });
    expect(branchedValid.isReady).toBe(true);
    expect(branchedValid.blockerCount).toBe(0);

    // 4. Ignorable warnings unlock Submit, while Required blockers can NEVER be ignored
    const store = useEditorStore();
    store.createNewProject('Air Max Day 2026', 'air-max-day-2026', undefined, 'atmos', { eventType: 'single', eventDate: '28 Nov 2026' }, {
      goal: 'ticketing',
      useRecommendedFlow: true
    });
    expect(store.pages.length).toBe(4); // Cover, Registration, E-Pass, PDF Ticket
    expect(store.campaignGoal).toBe('ticketing');
    expect(store.campaignAuditReport.blockerCount).toBe(0);

    // Test Flow from Overview returns straight back to Overview on Exit Preview
    store.openPages();
    expect(store.isPagesOpen).toBe(true);
    store.openPreviewMode();
    expect(store.isPreviewMode).toBe(true);
    expect(store.isPagesOpen).toBe(false);
    store.closePreviewMode();
    expect(store.isPreviewMode).toBe(false);
    expect(store.isPagesOpen).toBe(true);

    // Auto-fix ending + contact fields inside store
    setActivePinia(createPinia());
    const store2 = useEditorStore();
    store2.pages = [
      makePage('p1', 'Form Only', [
        { id: 'f1', type: 'RegistrationForm', props: { fields: [{ id: 'fld-ig', name: 'Instagram', type: 'text', required: true }] } },
        { id: 'b1', type: 'ActionButton', props: { label: 'SUBMIT', actionType: 'submit', targetPageId: '' } }
      ])
    ];
    store2.setCampaignGoal('ticketing');
    expect(store2.campaignAuditReport.blockers.map(b => b.code)).toContain('goal_missing_contact');
    store2.autoAddMissingContactFields(0, 'f1');
    store2.autoAddGoalEndingPage(0, 'epass');
    expect(store2.campaignAuditReport.blockerCount).toBe(0);
    expect(store2.campaignAuditReport.isReady).toBe(true);

    // Soft warning ignore unlocks Submit
    store2.pages[0].widget_tree.push({ id: 't_warn', type: 'TextBanner', props: { content: 'WRITE YOUR TEXT HERE' } });
    expect(store2.campaignAuditReport.isReady).toBe(false);
    const warnId = store2.campaignAuditReport.warnings.find(w => w.code === 'default_placeholder_text')?.id;
    expect(warnId).toBeTruthy();
    store2.ignoreAuditIssue(warnId!);
    expect(store2.campaignAuditReport.isReady).toBe(true);
    expect(store2.campaignAuditReport.ignoredCount).toBe(1);
  });

  it('handles every campaign goal switch cleanly without chaining pass pages or looping Ticket PDF wires', () => {
    // A. Ticketing -> Live Queue swaps Page 3 in-place (never chains E-Pass -> CONTINUE -> Live Queue!)
    setActivePinia(createPinia());
    const s1 = useEditorStore();
    s1.createNewProject('Drop Night', 'drop-night', undefined, 'atmos', { eventType: 'single', eventDate: '28 Nov 2026' }, {
      goal: 'ticketing',
      useRecommendedFlow: true
    });
    expect(s1.pages.filter(p => p.kind !== 'ticket').length).toBe(3);

    s1.setCampaignGoal('queue');
    const swapToQueueIssue = s1.campaignAuditReport.blockers.find(b => b.code === 'goal_missing_queue_pass');
    expect(swapToQueueIssue?.autoFixKind).toBe('swap_to_queue_pass');
    expect(swapToQueueIssue?.pageIndex).toBe(2);

    s1.swapPassPageToGoal(2, 'queue');
    expect(s1.pages.filter(p => p.kind !== 'ticket').length).toBe(3); // Still 3 funnel pages!
    expect(s1.pages[2].widget_tree.some(w => w.type === 'LiveQueuePass')).toBe(true);
    expect(s1.pages[2].widget_tree.some(w => w.type === 'GuestEPass')).toBe(false);
    expect(s1.campaignAuditReport.blockerCount).toBe(0);

    // B. Live Queue -> Ticketing swaps Page 3 cleanly back to GuestEPass
    s1.setCampaignGoal('ticketing');
    const swapToEPassIssue = s1.campaignAuditReport.blockers.find(b => b.code === 'goal_missing_epass');
    expect(swapToEPassIssue?.autoFixKind).toBe('swap_to_epass');
    expect(swapToEPassIssue?.pageIndex).toBe(2);
    s1.swapPassPageToGoal(2, 'epass');
    expect(s1.pages.filter(p => p.kind !== 'ticket').length).toBe(3);
    expect(s1.pages[2].widget_tree.some(w => w.type === 'GuestEPass')).toBe(true);
    expect(s1.campaignAuditReport.blockerCount).toBe(0);

    // C. Form (Cover -> Form -> Thank You) -> Live Queue converts Thank You Page 3 in-place
    setActivePinia(createPinia());
    const s2 = useEditorStore();
    s2.createNewProject('Survey Drop', 'survey-drop', undefined, 'atmos', { eventType: 'single', eventDate: '28 Nov 2026' }, {
      goal: 'form',
      useRecommendedFlow: true
    });
    s2.setCampaignGoal('queue');
    const convertIssue = s2.campaignAuditReport.blockers.find(b => b.code === 'goal_missing_queue_pass');
    expect(convertIssue?.autoFixKind).toBe('swap_to_queue_pass');
    expect(convertIssue?.pageIndex).toBe(2);
    s2.swapPassPageToGoal(2, 'queue');
    expect(s2.pages.filter(p => p.kind !== 'ticket').length).toBe(3);
    expect(s2.campaignAuditReport.blockerCount).toBe(0);

    // D. Single-page Announcement -> Ticketing offers 1-click Complete Ticketing Flow preserving Page 1
    setActivePinia(createPinia());
    const s3 = useEditorStore();
    s3.createNewProject('Teaser Drop', 'teaser-drop', undefined, 'atmos', { eventType: 'single', eventDate: '28 Nov 2026' }, {
      goal: 'announcement',
      useRecommendedFlow: true
    });
    s3.setCampaignGoal('ticketing');
    const completeIssue = s3.campaignAuditReport.blockers.find(b => b.autoFixKind === 'complete_goal_flow');
    expect(completeIssue).toBeTruthy();
    s3.completeGoalFlowFromPage(0, 'ticketing');
    expect(s3.pages.filter(p => p.kind !== 'ticket').length).toBe(3);
    expect(s3.pages.some(p => p.kind === 'ticket')).toBe(true);
    expect(s3.campaignAuditReport.blockerCount).toBe(0);
  });

  it('automatically adapts flows end-to-end via setCampaignGoal(goal, { autoAdapt: true }) across Ticketing -> Queue -> Form -> Ticketing', () => {
    setActivePinia(createPinia());
    const store = useEditorStore();
    store.createNewProject('Auto Adapt Test', 'auto-adapt-test', undefined, 'atmos', { eventType: 'single', eventDate: '28 Nov 2026' }, {
      goal: 'ticketing',
      useRecommendedFlow: true
    });
    // Customize Page 1 artwork to verify it is 100% preserved across every goal switch
    store.pages[0].widget_tree[0].props.imageUrl = 'https://cdn.example.com/custom-cover.jpg';
    store.pages[0].widget_tree[0].props.isSolidSpace = false;

    // 1. Ticketing -> Live Queue (auto-converts Page 3 to Queue Pass & removes unused Ticket PDF)
    store.setCampaignGoal('queue', { autoAdapt: true });
    expect(store.pages.length).toBe(3);
    expect(store.pages[0].widget_tree[0].props.imageUrl).toBe('https://cdn.example.com/custom-cover.jpg');
    expect(store.pages[2].widget_tree.some(w => w.type === 'LiveQueuePass')).toBe(true);
    expect(store.campaignAuditReport.blockerCount).toBe(0);

    // 2. Live Queue -> Raffle (auto-converts Queue Pass -> Entry Confirmed)
    store.setCampaignGoal('raffle', { autoAdapt: true });
    expect(store.pages.length).toBe(3);
    expect(store.pages[2].widget_tree.some(w => w.type === 'TextBanner')).toBe(true);
    expect(store.pages[0].widget_tree[0].props.imageUrl).toBe('https://cdn.example.com/custom-cover.jpg');
    expect(store.campaignAuditReport.blockerCount).toBe(0);

    // 3. Raffle -> Ticketing (auto-converts Entry Confirmed -> GuestEPass + adds Ticket PDF)
    store.setCampaignGoal('ticketing', { autoAdapt: true });
    expect(store.pages.filter(p => p.kind !== 'ticket').length).toBe(3);
    expect(store.pages.some(p => p.kind === 'ticket')).toBe(true);
    expect(store.pages[2].widget_tree.some(w => w.type === 'GuestEPass')).toBe(true);
    expect(store.pages[0].widget_tree[0].props.imageUrl).toBe('https://cdn.example.com/custom-cover.jpg');
    expect(store.campaignAuditReport.blockerCount).toBe(0);
  });

  it('inserts missing Registration Form at Page 2 (BEFORE E-Pass) when Page 2 was deleted, with zero stray CONTINUE on E-Pass', () => {
    setActivePinia(createPinia());
    const store = useEditorStore();
    store.pages = buildGoalStarterPages('ticketing', {
      title: 'Canonical Test Drop',
      brandSlug: 'atmos',
      slug: 'canonical-test-drop',
      useRecommendedFlow: true
    });

    // Simulate user deleting Page 2 (Guest Registration), leaving [Page 1: Cover, Page 2: Your E-Pass, Ticket PDF]
    store.pages.splice(1, 1);
    expect(store.pages.filter(p => p.kind !== 'ticket').length).toBe(2);
    expect(store.pages[1].widget_tree.some(w => w.type === 'GuestEPass')).toBe(true);

    // Re-selecting / adapting Ticketing must restore canonical order: 1 Cover -> 2 Registration -> 3 E-Pass -> Ticket PDF
    store.setCampaignGoal('ticketing', { autoAdapt: true });
    const funnelAfterTicketing = store.pages.filter(p => p.kind !== 'ticket');
    expect(funnelAfterTicketing.length).toBe(3);
    expect(funnelAfterTicketing[0].widget_tree.some(w => w.type === 'HeroDrop')).toBe(true);
    expect(funnelAfterTicketing[1].widget_tree.some(w => w.type === 'RegistrationForm')).toBe(true);
    expect(funnelAfterTicketing[2].widget_tree.some(w => w.type === 'GuestEPass')).toBe(true);

    // Verify exact wiring: Page 1 CTA -> Page 2 Form, Page 2 SUBMIT -> Page 3 E-Pass, Page 3 E-Pass has ZERO ActionButtons
    const p1Btn = funnelAfterTicketing[0].widget_tree.find(w => w.type === 'ActionButton');
    const p2Btn = funnelAfterTicketing[1].widget_tree.find(w => w.type === 'ActionButton');
    const p3ForwardBtns = funnelAfterTicketing[2].widget_tree.filter(
      w => w.type === 'ActionButton' && (w.props?.actionType || 'submit') === 'submit'
    );
    expect(p1Btn?.props?.targetPageId).toBe(funnelAfterTicketing[1].id);
    expect(p2Btn?.props?.targetPageId).toBe(funnelAfterTicketing[2].id);
    expect(p3ForwardBtns.length).toBe(0);
    expect(store.campaignAuditReport.blockerCount).toBe(0);

    // Delete Page 2 again and switch straight to Live Queue -> must restore 1 Cover -> 2 Registration -> 3 Queue Pass
    store.pages.splice(1, 1);
    store.setCampaignGoal('queue', { autoAdapt: true });
    const funnelAfterQueue = store.pages.filter(p => p.kind !== 'ticket');
    expect(funnelAfterQueue.length).toBe(3);
    expect(funnelAfterQueue[1].widget_tree.some(w => w.type === 'RegistrationForm')).toBe(true);
    expect(funnelAfterQueue[2].widget_tree.some(w => w.type === 'LiveQueuePass')).toBe(true);
    expect(funnelAfterQueue[2].widget_tree.filter(w => w.type === 'ActionButton').length).toBe(0);
    expect(store.campaignAuditReport.blockerCount).toBe(0);
  });

  it('auto-heals an out-of-order [Cover, E-Pass (with stray CONTINUE), Registration] flow back to canonical 1 -> 2 -> 3 order', () => {
    setActivePinia(createPinia());
    const store = useEditorStore();
    const starter = buildGoalStarterPages('ticketing', {
      title: 'Out of Order Recovery',
      brandSlug: 'atmos',
      slug: 'out-of-order',
      useRecommendedFlow: true
    });
    // Swap Registration (index 1) and E-Pass (index 2) and inject a stray CONTINUE button on E-Pass
    const cover = starter[0];
    const form = starter[1];
    const epass = starter[2];
    const ticket = starter[3];
    epass.widget_tree.push({
      id: 'stray-continue',
      type: 'ActionButton',
      props: { label: 'CONTINUE', actionType: 'submit', targetPageId: form.id }
    });
    store.pages = [cover, epass, form, ticket];

    store.setCampaignGoal('ticketing', { autoAdapt: true });

    const funnel = store.pages.filter(p => p.kind !== 'ticket');
    expect(funnel.length).toBe(3);
    expect(funnel[0].id).toBe(cover.id);
    expect(funnel[1].id).toBe(form.id);
    expect(funnel[2].id).toBe(epass.id);
    expect(funnel[2].widget_tree.some(w => w.id === 'stray-continue')).toBe(false);
    expect(funnel[0].widget_tree.find(w => w.type === 'ActionButton')?.props?.targetPageId).toBe(form.id);
    expect(funnel[1].widget_tree.find(w => w.type === 'ActionButton')?.props?.targetPageId).toBe(epass.id);
    expect(store.campaignAuditReport.blockerCount).toBe(0);
  });

  it('aligns System Check recommendations 1:1 with Project Settings across deleted form, out-of-order pass, stray CONTINUE, and pass-to-raffle mismatch', () => {
    setActivePinia(createPinia());
    const store = useEditorStore();
    store.pages = buildGoalStarterPages('ticketing', {
      title: 'Audit Alignment Drop',
      brandSlug: 'atmos',
      slug: 'audit-alignment',
      useRecommendedFlow: true
    });

    // 1. Delete Page 2 (Registration) -> System Check must recommend restoring Registration Step (NOT duplicate E-Pass!)
    store.pages.splice(1, 1);
    const missingFormIssue = store.campaignAuditReport.blockers.find(b => b.code === 'goal_missing_form');
    expect(missingFormIssue).toBeTruthy();
    expect(missingFormIssue?.autoFixKind).toBe('adapt_goal_flow');
    expect(missingFormIssue?.fixLabel).toBe('Restore Registration Step');
    expect(store.campaignAuditReport.blockers.some(b => b.code === 'goal_missing_epass')).toBe(false);
    expect(store.campaignAuditReport.warnings.some(w => w.code === 'epass_missing_guest_info')).toBe(false);

    // Executing the System Check's 1-click recommendation restores exact 1 Cover -> 2 Registration -> 3 E-Pass
    store.adaptCampaignFlowToGoal(store.campaignAuditReport.effectiveGoal);
    expect(store.pages.filter(p => p.kind !== 'ticket').length).toBe(3);
    expect(store.pages[1].widget_tree.some(w => w.type === 'RegistrationForm')).toBe(true);
    expect(store.pages[2].widget_tree.some(w => w.type === 'GuestEPass')).toBe(true);
    expect(store.campaignAuditReport.blockerCount).toBe(0);

    // 2. Out-of-order guest journey [Cover -> E-Pass -> Registration] -> System Check must recommend Fix Step Order (NOT duplicate E-Pass!)
    const [cover, form, epass, ticket] = store.pages;
    const coverBtn = cover.widget_tree.find(w => w.type === 'ActionButton');
    if (coverBtn) coverBtn.props.targetPageId = epass.id;
    epass.widget_tree.push({
      id: 'stray-to-form',
      type: 'ActionButton',
      props: { label: 'CONTINUE', actionType: 'submit', targetPageId: form.id }
    });
    const formBtn = form.widget_tree.find(w => w.type === 'ActionButton');
    if (formBtn) formBtn.props.targetPageId = '';
    store.pages = [cover, epass, form, ticket];
    const orderIssue = store.campaignAuditReport.blockers.find(b => b.code === 'goal_step_order');
    expect(orderIssue).toBeTruthy();
    expect(orderIssue?.autoFixKind).toBe('adapt_goal_flow');
    expect(orderIssue?.fixLabel).toBe('Fix Step Order');
    expect(store.campaignAuditReport.blockers.some(b => b.code === 'missing_confirmation_ending')).toBe(false);
    store.adaptCampaignFlowToGoal(store.campaignAuditReport.effectiveGoal);
    expect(store.campaignAuditReport.blockerCount).toBe(0);

    // 3. Stray CONTINUE button on E-Pass -> System Check must recommend Clean Pass Button
    store.pages[2].widget_tree.push({
      id: 'stray-btn',
      type: 'ActionButton',
      props: { label: 'CONTINUE', actionType: 'submit', targetPageId: '' }
    });
    const strayIssue = store.campaignAuditReport.blockers.find(b => b.code === 'goal_step_order');
    expect(strayIssue?.fixLabel).toBe('Clean Pass Button');
    expect(strayIssue?.autoFixKind).toBe('adapt_goal_flow');
    store.adaptCampaignFlowToGoal(store.campaignAuditReport.effectiveGoal);
    expect(store.campaignAuditReport.blockerCount).toBe(0);

    // 4. Ticketing flow with goal set to Raffle (without autoAdapt) -> System Check recommends Convert to Entry Confirmed
    store.setCampaignGoal('raffle');
    const mismatchIssue = store.campaignAuditReport.blockers.find(b => b.code === 'goal_pass_mismatch');
    expect(mismatchIssue?.autoFixKind).toBe('adapt_goal_flow');
    expect(mismatchIssue?.fixLabel).toBe('Convert to Entry Confirmed');
    store.adaptCampaignFlowToGoal(store.campaignAuditReport.effectiveGoal);
    expect(store.pages.some(p => p.kind === 'ticket')).toBe(false);
    expect(store.pages[2].widget_tree.some(w => w.type === 'TextBanner')).toBe(true);
    expect(store.campaignAuditReport.blockerCount).toBe(0);
  });

  it('supports freestyle non-linear routes, mid-array branch exits, page reordering, and inserting intro pages before Cover without losing root settings', () => {
    // 1. Non-linear array order: Page 1 (Cover) -> Page 3 (Form) -> Page 2 (E-Pass) must pass All Clear (route depth, not array order!)
    const nonLinear = auditCampaign(
      [
        makePage('p1', 'Event Cover', [
          { id: 'h1', type: 'HeroDrop', props: { imageUrl: 'https://cdn.example.com/hero.jpg', isSolidSpace: false } },
          { id: 'b1', type: 'ActionButton', props: { label: 'RSVP', actionType: 'submit', targetPageId: 'p3' } }
        ]),
        makePage('p2', 'Your E-Pass', [
          { id: 'ep1', type: 'GuestEPass', props: { heading: 'WELCOME' } }
        ]),
        makePage('p3', 'Guest Registration', [
          { id: 'f1', type: 'RegistrationForm', props: { fields: [{ id: 'e1', name: 'Email', type: 'email', required: true }] } },
          { id: 'b3', type: 'ActionButton', props: { label: 'SUBMIT', actionType: 'submit', targetPageId: 'p2' } }
        ]),
        makePage('p4', 'Ticket (PDF)', [], 'ticket')
      ],
      [],
      { goal: 'ticketing' }
    );
    expect(nonLinear.blockerCount).toBe(0);
    expect(nonLinear.isReady).toBe(true);

    // 2. Intentional branch-leaf exit sitting at Page 2 (middle of array) passes All Clear without false missing_cta
    const midBranchExit = auditCampaign(
      [
        makePage('p1', 'Age Gate', [
          { id: 'h1', type: 'HeroDrop', props: { imageUrl: 'https://cdn.example.com/hero.jpg', isSolidSpace: false } },
          {
            id: 'b1',
            type: 'ActionButton',
            props: {
              layoutMode: 'dual',
              label: 'YES, 21+',
              actionType: 'submit',
              targetPageId: 'p3',
              secondaryLabel: 'NO',
              secondaryActionType: 'submit',
              secondaryTargetPageId: 'p2'
            }
          }
        ]),
        makePage('p2', 'Sorry Exit', [
          { id: 't2', type: 'TextBanner', props: { content: 'Sorry, this event is strictly 21+.' } }
        ]),
        makePage('p3', 'Register', [
          { id: 'f3', type: 'RegistrationForm', props: { fields: [{ id: 'e3', name: 'Email', type: 'email', required: true }] } },
          { id: 'b3', type: 'ActionButton', props: { label: 'CLAIM PASS', actionType: 'submit', targetPageId: 'p4' } }
        ]),
        makePage('p4', 'Your E-Pass', [
          { id: 'ep4', type: 'GuestEPass', props: { heading: 'WELCOME' } }
        ]),
        makePage('p5', 'Ticket (PDF)', [], 'ticket')
      ],
      [],
      { goal: 'ticketing' }
    );
    expect(midBranchExit.blockerCount).toBe(0);
    expect(midBranchExit.isReady).toBe(true);

    // 3. Inserting an Intro / Philosophy page before Page 1 & reordering pages preserves root slug, goal, and keeps Ticket PDF last
    setActivePinia(createPinia());
    const store = useEditorStore();
    store.pages = buildGoalStarterPages('ticketing', {
      title: 'Air Max Philosophy',
      brandSlug: 'atmos',
      slug: 'air-max-philosophy',
      eventConfig: { eventType: 'single', eventDate: '28 Nov 2026' },
      useRecommendedFlow: true
    });

    // Insert Intro page at index 0 (before Event Cover)
    const intro = store.insertPageAt(0);
    expect(intro).toBeTruthy();
    expect(store.pages[0].id).toBe(intro!.id);
    expect(store.pages[0].slug).toBe('air-max-philosophy');
    expect(store.campaignGoal).toBe('ticketing');
    expect(store.pages[0].page_settings?.eventConfig?.eventDate).toBe('28 Nov 2026');
    expect(store.pages[store.pages.length - 1].kind).toBe('ticket');

    // Move Intro page from index 0 to index 1 (between Cover and Registration)
    store.movePage(0, 1);
    expect(store.pages[1].id).toBe(intro!.id);
    expect(store.pages[0].slug).toBe('air-max-philosophy');
    expect(store.campaignGoal).toBe('ticketing');
    expect(store.pages[store.pages.length - 1].kind).toBe('ticket');

    // Toggle widget visibility & move widget across pages cleanly
    const coverWidgetId = store.pages[0].widget_tree[0].id;
    store.toggleWidgetVisibility(0, coverWidgetId);
    expect(store.pages[0].widget_tree[0].isHidden).toBe(true);
    store.toggleWidgetVisibility(0, coverWidgetId);
    expect(store.pages[0].widget_tree[0].isHidden).toBe(false);
    store.moveWidgetToPage(coverWidgetId, 1, 0);
    expect(store.pages[1].widget_tree[0].id).toBe(coverWidgetId);
  });
});
