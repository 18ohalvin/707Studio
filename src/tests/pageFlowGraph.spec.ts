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
});
