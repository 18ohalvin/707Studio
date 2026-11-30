import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { buildPageFlowLayout, buildRopePath, traceRouteJourney } from '../utils/pageFlowGraph.ts';
import { useEditorStore } from '../stores/editorStore.ts';
import type { ActivationPage } from '../types/editor.ts';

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

describe('Smart Pages Flow Overview Graph Engine', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('keeps primary YES route on a straight horizontal transit rail and drops NO cleanly below', () => {
    const pages: ActivationPage[] = [
      makePage('p1', 'Landing', [
        {
          id: 'btn-1',
          type: 'ActionButton',
          props: {
            layoutMode: 'dual',
            label: 'YES',
            actionType: 'submit',
            targetPageId: 'p2',
            secondaryLabel: 'NO',
            secondaryActionType: 'submit',
            secondaryTargetPageId: 'p3'
          }
        }
      ]),
      makePage('p2', 'Yes Path', [
        {
          id: 'btn-2',
          type: 'ActionButton',
          props: { label: 'NEXT', actionType: 'submit', targetPageId: 'p4' }
        }
      ]),
      makePage('p3', 'No Path', []),
      makePage('p4', 'E-Pass', [])
    ];

    const layout = buildPageFlowLayout(pages);
    const n1 = layout.nodes.find(n => n.pageId === 'p1')!;
    const n2 = layout.nodes.find(n => n.pageId === 'p2')!;
    const n3 = layout.nodes.find(n => n.pageId === 'p3')!;

    expect(layout.branchCount).toBe(1);
    expect(layout.orphanCount).toBe(0);
    expect(n1.col).toBe(0);
    expect(n2.col).toBe(1);
    expect(n3.col).toBe(1);
    // Main YES transit line is razor-straight horizontally (same y as Page 1), NO drops cleanly below
    expect(n1.y).toBe(n2.y);
    expect(n2.y).toBeLessThan(n3.y);

    const yesEdge = layout.edges.find(e => e.port.label === 'YES')!;
    const noEdge = layout.edges.find(e => e.port.label === 'NO')!;
    expect(yesEdge.targetPageId).toBe('p2');
    expect(noEdge.targetPageId).toBe('p3');
    expect(yesEdge.sourceY).toBeLessThan(noEdge.sourceY);

    // Tracing YES illuminates the full downstream journey p1 -> p2 -> p4 (excluding p3)
    const yesTrace = traceRouteJourney(layout, yesEdge.id);
    expect(yesTrace.pageIds.has('p1')).toBe(true);
    expect(yesTrace.pageIds.has('p2')).toBe(true);
    expect(yesTrace.pageIds.has('p4')).toBe(true);
    expect(yesTrace.pageIds.has('p3')).toBe(false);

    // Tracing NO illuminates p1 -> p3 only
    const noTrace = traceRouteJourney(layout, noEdge.id);
    expect(noTrace.pageIds.has('p1')).toBe(true);
    expect(noTrace.pageIds.has('p3')).toBe(true);
    expect(noTrace.pageIds.has('p2')).toBe(false);
  });

  it('places non-page secondary actions (Pop-up Modal / External URL) as bottom terminal chips', () => {
    const pages: ActivationPage[] = [
      makePage('p1', 'Qualification', [
        {
          id: 'btn-1',
          type: 'ActionButton',
          props: {
            layoutMode: 'dual',
            label: 'YES',
            actionType: 'submit',
            targetPageId: 'p2',
            secondaryLabel: 'NO',
            secondaryActionType: 'modal',
            secondaryModalProps: { title: 'Shop Collection' }
          }
        }
      ]),
      makePage('p2', 'Registration Form', [])
    ];

    const layout = buildPageFlowLayout(pages);
    const p2 = layout.nodes.find(n => n.pageId === 'p2')!;
    expect(layout.terminals).toHaveLength(1);
    expect(layout.terminals[0].kind).toBe('modal');
    expect(layout.terminals[0].label).toBe('Shop Collection');
    expect(p2.y).toBeLessThan(layout.terminals[0].y);
    expect(layout.branchCount).toBe(1);
  });

  it('detects unreachable orphan pages and handles cyclic back-edges safely', () => {
    const pages: ActivationPage[] = [
      makePage('p1', 'Entry', [
        {
          id: 'btn-1',
          type: 'ActionButton',
          props: { label: 'NEXT', actionType: 'submit', targetPageId: 'p2' }
        }
      ]),
      makePage('p2', 'Loop Back', [
        {
          id: 'btn-2',
          type: 'ActionButton',
          props: { label: 'BACK TO START', actionType: 'submit', targetPageId: 'p1' }
        }
      ]),
      makePage('p3', 'Forgotten Page', [])
    ];

    const layout = buildPageFlowLayout(pages);
    expect(layout.orphanCount).toBe(1);
    expect(layout.orphanNodes.map(n => n.pageId)).toEqual(['p3']);
    expect(layout.orphanSectionX).not.toBeNull();

    const backEdge = layout.edges.find(e => e.port.sourcePageId === 'p2' && e.targetPageId === 'p1');
    expect(backEdge?.isBackEdge).toBe(true);

    const rope = buildRopePath(backEdge!.sourceX, backEdge!.sourceY, backEdge!.targetX, backEdge!.targetY, true);
    expect(rope.d).toContain('M ');
    expect(rope.midY).toBeLessThan(Math.min(backEdge!.sourceY, backEdge!.targetY));
  });

  it('wires a port directly onto an orphan page via editorStore.wireFlowPortToPage', () => {
    const store = useEditorStore();
    store.pages = [
      makePage('p1', 'Gate', [
        {
          id: 'btn-gate',
          type: 'ActionButton',
          props: {
            layoutMode: 'dual',
            label: 'YES',
            actionType: 'submit',
            targetPageId: 'p2',
            secondaryLabel: 'NO',
            secondaryActionType: 'modal'
          }
        }
      ]),
      makePage('p2', 'VIP Form', []),
      makePage('p3', 'Decline Info', [])
    ];

    let layout = buildPageFlowLayout(store.pages);
    expect(layout.orphanCount).toBe(1);

    const noPort = layout.nodes.find(n => n.pageId === 'p1')!.ports.find(p => p.sourceKind === 'secondary')!;
    const ok = store.wireFlowPortToPage(noPort, 'p3');
    expect(ok).toBe(true);

    layout = buildPageFlowLayout(store.pages);
    expect(layout.orphanCount).toBe(0);
    const noEdge = layout.edges.find(e => e.port.sourceKind === 'secondary');
    expect(noEdge?.targetPageId).toBe('p3');
  });

  it('reorders canvas pages (store.pages) to match flow order when rewiring in Review & Submit', () => {
    const store = useEditorStore();
    const ticketPage: ActivationPage = { ...makePage('p_ticket', 'Ticket PDF', []), kind: 'ticket' };
    const emailPage: ActivationPage = { ...makePage('p_email', 'Email Template', []), kind: 'email' };

    store.pages = [
      makePage('p1', 'Cover', [
        { id: 'btn-1', type: 'ActionButton', props: { label: 'START', actionType: 'submit', targetPageId: '' } }
      ]),
      makePage('p2', 'Form', [
        { id: 'form-1', type: 'RegistrationForm', props: { fields: [{ id: 'f1', name: 'Email', type: 'email', required: true }] } },
        { id: 'btn-2', type: 'ActionButton', props: { label: 'SUBMIT', actionType: 'submit', targetPageId: '' } }
      ]),
      makePage('p3', 'E-Pass', [
        { id: 'epass-1', type: 'GuestEPass', props: {} }
      ]),
      makePage('p4', 'Invite Check', [
        { id: 'ver-1', type: 'AccessVerification', props: { targetPageId: 'p2' } }
      ]),
      ticketPage,
      emailPage
    ];
    store.activePageIndex = 3; // Currently focused on Invite Check (p4)

    const layoutBefore = buildPageFlowLayout(store.pages);
    const p1Port = layoutBefore.nodes.find(n => n.pageId === 'p1')!.ports[0];

    // Rewire Cover -> Invite Check (p4), which flows p4 -> p2 -> p3
    const wired = store.wireFlowPortToPage(p1Port, 'p4');
    expect(wired).toBe(true);

    // Canvas array order must now match the visual flow order, with companions at the end
    expect(store.pages.map(p => p.id)).toEqual(['p1', 'p4', 'p2', 'p3', 'p_ticket', 'p_email']);
    // Active selection follows the same page ID (p4 moved from index 3 -> index 1)
    expect(store.pages[store.activePageIndex]?.id).toBe('p4');

    // Resulting flow graph has 0 orphans and follows p1 -> p4 -> p2 -> p3
    const layoutAfter = buildPageFlowLayout(store.pages);
    expect(layoutAfter.orphanCount).toBe(0);
    expect(layoutAfter.edges.some(e => e.port.sourcePageId === 'p1' && e.targetPageId === 'p4')).toBe(true);
    expect(layoutAfter.edges.some(e => e.port.sourcePageId === 'p4' && e.targetPageId === 'p2')).toBe(true);
    expect(layoutAfter.edges.some(e => e.port.sourcePageId === 'p2' && e.targetPageId === 'p3')).toBe(true);
  });

  it('reorders canvas pages when fixing a route inline in Review & Submit with syncFlowOrder', () => {
    const store = useEditorStore();
    store.pages = [
      makePage('p1', 'Cover', [
        { id: 'btn-1', type: 'ActionButton', props: { label: 'START', actionType: 'submit', targetPageId: 'p2' } }
      ]),
      makePage('p2', 'Pass', [
        { id: 'epass-1', type: 'GuestEPass', props: {} }
      ]),
      makePage('p3', 'Invite Check', [
        { id: 'ver-1', type: 'AccessVerification', props: { targetPageId: 'p2' } }
      ])
    ];

    // Inline Review button fix changes Cover -> Invite Check (p3)
    store.updateWidgetPropsOnPage(0, 'btn-1', { actionType: 'submit', targetPageId: 'p3' }, { syncFlowOrder: true });

    expect(store.pages.map(p => p.id)).toEqual(['p1', 'p3', 'p2']);
  });

  it('keeps Design Canvas order synced when adaptCampaignFlowToGoal fixes out-of-order pages', () => {
    const store = useEditorStore();
    store.pages = [
      makePage('p1', 'Cover', [
        { id: 'btn-1', type: 'ActionButton', props: { label: 'START', actionType: 'submit', targetPageId: '' } }
      ]),
      makePage('p2', 'Your E-Pass', [
        { id: 'epass-1', type: 'GuestEPass', props: {} }
      ]),
      makePage('p3', 'Guest Registration', [
        {
          id: 'form-1',
          type: 'RegistrationForm',
          props: {
            fields: [
              { id: 'f1', name: 'Full Name', type: 'text', required: true },
              { id: 'f2', name: 'Email', type: 'email', required: true },
              { id: 'f3', name: 'WhatsApp', type: 'tel', required: true }
            ]
          }
        },
        { id: 'btn-3', type: 'ActionButton', props: { label: 'SUBMIT', actionType: 'submit', targetPageId: '' } }
      ])
    ];

    store.adaptCampaignFlowToGoal('ticketing');

    const funnelIds = store.pages.filter(p => p.kind !== 'ticket' && p.kind !== 'email').map(p => p.id);
    expect(funnelIds).toEqual(['p1', 'p3', 'p2']);
  });

  it('auto-syncs an already-out-of-order project on openPages/updateWidgetProps and refreshes stale Page N labels', () => {
    const store = useEditorStore();
    const ticketPage: ActivationPage = { ...makePage('p_ticket', 'Ticket PDF', []), kind: 'ticket' };

    // Exact saved state where Page 1 -> Page 4 -> Page 2 -> Page 3 -> Ticket PDF
    store.pages = [
      makePage('p1', 'Event Cover', [
        { id: 'btn-1', type: 'ActionButton', props: { label: 'RSVP NOW', actionType: 'submit', targetPageId: 'p4' } }
      ]),
      makePage('p2', 'Guest Registration', [
        { id: 'form-1', type: 'RegistrationForm', props: { fields: [{ id: 'f1', name: 'Email', type: 'email', required: true }] } },
        { id: 'btn-2', type: 'ActionButton', props: { label: 'CLAIM E-PASS', actionType: 'submit', targetPageId: 'p3' } }
      ]),
      makePage('p3', 'Your E-Pass', [
        { id: 'epass-1', type: 'GuestEPass', props: {} }
      ]),
      makePage('p4', 'Page 4', [
        { id: 'ver-1', type: 'AccessVerification', props: { targetPageId: 'p2' } }
      ]),
      ticketPage
    ];

    // Opening Review & Submit immediately aligns canvas pages to match flow order
    store.openPages();
    expect(store.pages.map(p => p.id)).toEqual(['p1', 'p4', 'p2', 'p3', 'p_ticket']);
    // Stale "Page 4" auto-name refreshes to "Invite Check"
    expect(store.pages[1].page_name).toBe('Invite Check');

    // Changing a route directly in the Design Canvas right sidebar (updateWidgetProps) also keeps canvas order synced
    store.closePages();
    store.activePageIndex = 0;
    store.updateWidgetProps('btn-1', { targetPageId: 'p2' });
    // Now flow is p1 -> p2 -> p3, with p4 (Invite Check) moved after reachable steps
    expect(store.pages.map(p => p.id)).toEqual(['p1', 'p2', 'p3', 'p4', 'p_ticket']);
  });
});
