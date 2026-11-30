import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useEditorStore } from '../stores/editorStore.ts';
import { resolveTicketDesignConfig } from '../components/editor/ticket/ticketDesign.ts';

function addPassPrerequisites(store: ReturnType<typeof useEditorStore>) {
  store.addWidget('FieldInput', undefined, { label: 'Full Name', placeholder: 'Your Name*' });
  store.addWidget('MultipleChoice', undefined, { variant: 'detailed-card', options: [{ id: 'd1', label: 'Day 1', sublabel: '2 Sept 2026' }] });
}

describe('Ticket page (PDF ticket design)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('is created, last, when a Ticket Summary is added — once', () => {
    const store = useEditorStore();
    addPassPrerequisites(store);
    store.addWidget('GuestEPass');

    expect(store.ticketPageIndex).toBe(store.pages.length - 1);
    const ticket = store.pages[store.ticketPageIndex];
    expect(ticket.kind).toBe('ticket');
    expect(ticket.widget_tree.some(w => w.type === 'TicketField' && w.props.fields[0] === 'qr')).toBe(true);

    store.selectPage(0);
    store.addWidget('GuestEPass');
    expect(store.pages.filter(p => p.kind === 'ticket').length).toBe(1);
  });

  it('keeps the Ticket page last when pages are added or moved', () => {
    const store = useEditorStore();
    addPassPrerequisites(store);
    store.addWidget('GuestEPass');

    store.addPage();
    expect(store.pages[store.pages.length - 1].kind).toBe('ticket');
    expect(store.activePageIndex).toBe(store.pages.length - 2);

    store.movePage(store.ticketPageIndex, 0);
    expect(store.pages[store.pages.length - 1].kind).toBe('ticket');

    store.duplicatePage(store.ticketPageIndex);
    expect(store.pages.filter(p => p.kind === 'ticket').length).toBe(1);
  });

  it('only takes printable blocks, and ticket blocks only go there', () => {
    const store = useEditorStore();
    expect(store.canAddWidget('TicketField').allowed).toBe(false);

    store.ensureTicketPage();
    store.selectPage(store.ticketPageIndex);
    expect(store.canAddWidget('TicketField').allowed).toBe(true);
    expect(store.canAddWidget('TextBanner').allowed).toBe(true);
    expect(store.canAddWidget('HeroDrop').allowed).toBe(true);
    expect(store.canAddWidget('FieldInput').allowed).toBe(false);
    expect(store.canAddWidget('ActionButton').allowed).toBe(false);

    const block = store.addWidget('TicketField', undefined, { fields: ['guestName', 'guestType'] });
    expect(block?.props.fields).toEqual(['guestName', 'guestType']);
    expect(store.isTicketSidebarOpen).toBe(true);
  });

  it('turns a gallery image dropped on the Ticket into a normal, removable 16:9 banner', () => {
    const store = useEditorStore();
    store.ensureTicketPage();
    store.selectPage(store.ticketPageIndex);
    const before = store.currentPage.widget_tree.length;
    // What the Media Gallery adds on click / drag
    const banner = store.addWidget('HeroDrop', undefined, { imageUrl: '/uploads/a.jpeg', isSolidSpace: false, ratio: 'Full screen landing page' })!;
    expect(banner.props.ratio).toBe('16:9');
    expect(store.currentPage.widget_tree.length).toBe(before + 1);
    store.removeWidget(banner.id);
    expect(store.currentPage.widget_tree.some(w => w.id === banner.id)).toBe(false);
  });

  it('supports structured Light & Dark ticket themes, field switches, and removal', () => {
    const store = useEditorStore();
    store.addTicketPage();
    expect(store.ticketPageIndex).toBeGreaterThanOrEqual(0);
    expect(store.isTicketSidebarOpen).toBe(true);

    // Defaults to crisp Light theme with QR & guest details on
    const initial = resolveTicketDesignConfig(store.pages[store.ticketPageIndex]);
    expect(initial.theme).toBe('light');
    expect(initial.showQr).toBe(true);
    expect(initial.showEmail).toBe(false);

    // Switch to Dark mode, customize title, enable header banner & email
    store.updateTicketDesign({
      theme: 'dark',
      title: 'VIP BACKSTAGE',
      badgeLabel: 'VIP ONLY',
      showHeaderBanner: true,
      bannerUrl: '/uploads/vip-cover.jpg',
      showEmail: true
    });
    const updated = resolveTicketDesignConfig(store.pages[store.ticketPageIndex]);
    expect(updated.theme).toBe('dark');
    expect(updated.title).toBe('VIP BACKSTAGE');
    expect(updated.badgeLabel).toBe('VIP ONLY');
    expect(updated.showHeaderBanner).toBe(true);
    expect(updated.bannerUrl).toBe('/uploads/vip-cover.jpg');
    expect(updated.showEmail).toBe(true);

    // Removing the Ticket page closes the inspector cleanly
    store.removeTicketPage();
    expect(store.ticketPageIndex).toBe(-1);
    expect(store.isTicketSidebarOpen).toBe(false);
  });
});

describe('Deleting the open project', () => {
  beforeEach(() => {
    const store: Record<string, string> = {};
    (globalThis as any).localStorage = {
      getItem: (k: string) => store[k] || null,
      setItem: (k: string, v: string) => { store[k] = String(v); },
      removeItem: (k: string) => { delete store[k]; }
    };
    setActivePinia(createPinia());
  });

  it('does not leave an "Untitled Activation Drop" ghost behind', async () => {
    const store = useEditorStore();
    const project = store.createNewProject('DNA Night 2026', 'dna-night-2026');
    expect(store.currentProjectId).toBe(project.id);

    await store.deleteProject(project.id);
    // What the autosave watcher does after the editor is reset
    const saved = await store.saveCurrentProject();

    expect(saved).toBeNull();
    expect(store.projects.some(p => p.title === 'Untitled Activation Drop')).toBe(false);
    expect(store.projects.length).toBe(0);
  });
});
