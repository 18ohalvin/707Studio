// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { useAuthStore } from '../stores/authStore.ts';
import { useEditorStore } from '../stores/editorStore.ts';
import { usePresenceStore } from '../stores/presenceStore.ts';
import HeaderShareCapsule from '../components/editor/HeaderShareCapsule.vue';
import { splitMentionSegments, extractActiveMentionQuery, resolveMentionIdsFromBody } from '../utils/commentMentions.ts';
import type { ProjectItem } from '../types/editor.ts';

describe('Studio 2.0 Live Collaboration & Invite-Only Access Control', () => {
  beforeEach(() => {
    (globalThis as any).BroadcastChannel = undefined;
    const store: Record<string, string> = {};
    (globalThis as any).localStorage = {
      getItem: (k: string) => store[k] || null,
      setItem: (k: string, v: string) => { store[k] = String(v); },
      removeItem: (k: string) => { delete store[k]; },
      clear: () => { for (const k in store) delete store[k]; }
    };
    setActivePinia(createPinia());

    const authStore = useAuthStore();
    authStore.users = [
      {
        id: 'user_owner_atmos',
        name: 'Sarah Atmos',
        email: 'sarah@atmos.co.id',
        password: 'pass',
        role: 'editor',
        assignedBrands: ['atmos'],
        status: 'active',
        createdAt: new Date().toISOString()
      },
      {
        id: 'user_partner_atmos',
        name: 'Rian Atmos',
        email: 'rian@atmos.co.id',
        password: 'pass',
        role: 'editor',
        assignedBrands: ['atmos'],
        status: 'active',
        createdAt: new Date().toISOString()
      },
      {
        id: 'user_other_brand',
        name: 'Budi FredPerry',
        email: 'budi@fredperry.co.id',
        password: 'pass',
        role: 'editor',
        assignedBrands: ['fred-perry'],
        status: 'active',
        createdAt: new Date().toISOString()
      },
      {
        id: 'user_multi_brand',
        name: 'Alvin CrossBrand',
        email: 'alvin@707.co.id',
        password: 'pass',
        role: 'editor',
        assignedBrands: ['atmos', 'fred-perry'],
        status: 'active',
        createdAt: new Date().toISOString()
      }
    ];
  });

  function makeInviteOnlyProject(overrides: Partial<ProjectItem> = {}): ProjectItem {
    return {
      id: 'proj_collab_1',
      title: 'Atmos Exclusive Drop',
      slug: 'atmos-exclusive-drop',
      brand_slug: 'atmos',
      status: 'draft',
      current_version: 1,
      widget_tree: [],
      pages: [
        {
          id: 'page_1',
          brand_id: '1',
          brand_slug: 'atmos',
          title: 'Page 1: Landing Page',
          page_name: 'Landing Page',
          slug: 'atmos-exclusive-drop',
          status: 'draft',
          current_version: 1,
          widget_tree: [],
          page_settings: { seoTitle: 'Atmos Exclusive Drop', seoDescription: '', theme: 'the-707-standard' },
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ],
      owner_id: 'user_owner_atmos',
      owner_email: 'sarah@atmos.co.id',
      created_by: 'Sarah Atmos',
      access_mode: 'invite_only',
      collaborators: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...overrides
    };
  }

  it('defaults newly created projects to invite_only and hides them from uninvited same-brand teammates', async () => {
    const authStore = useAuthStore();
    const editorStore = useEditorStore();

    await authStore.signIn('sarah@atmos.co.id', 'pass');
    const created = editorStore.createNewProject('Studio 2.0 Launch', 'studio-2-launch', [], 'atmos');
    expect(created.access_mode).toBe('invite_only');
    expect(created.collaborators).toEqual([]);
    expect(editorStore.isProjectOwner).toBe(true);
    expect(editorStore.isReadOnlyViewer).toBe(false);

    // Uninvited same-brand teammate cannot see the invite-only project
    await authStore.signIn('rian@atmos.co.id', 'pass');
    expect(editorStore.userProjects.some(p => p.id === created.id)).toBe(false);
  });

  it('grants Editor and Viewer roles to invited same-brand teammates and blocks Viewer saves', async () => {
    const authStore = useAuthStore();
    const editorStore = useEditorStore();

    const proj = makeInviteOnlyProject({
      collaborators: [
        {
          userId: 'user_partner_atmos',
          email: 'rian@atmos.co.id',
          name: 'Rian Atmos',
          initials: 'RA',
          role: 'viewer',
          invitedAt: new Date().toISOString()
        }
      ]
    });
    editorStore.projects = [proj];

    // Viewer can see & open campaign, but is strictly read-only
    await authStore.signIn('rian@atmos.co.id', 'pass');
    expect(editorStore.userProjects.map(p => p.id)).toEqual(['proj_collab_1']);
    editorStore.openProjectById('proj_collab_1');
    expect(editorStore.currentProjectRole).toBe('viewer');
    expect(editorStore.isReadOnlyViewer).toBe(true);
    expect(editorStore.isProjectOwner).toBe(false);
    expect(await editorStore.saveCurrentProject()).toBeNull();

    // Owner promotes Rian to Editor via live collaborator update
    editorStore.applyRemoteCollaboratorsUpdate(
      'proj_collab_1',
      [{ ...proj.collaborators![0], role: 'editor' }],
      'invite_only'
    );
    expect(editorStore.currentProjectRole).toBe('editor');
    expect(editorStore.isReadOnlyViewer).toBe(false);
  });

  it('enforces same-brand boundary: cross-brand user is denied unless granted multi-brand access', async () => {
    const authStore = useAuthStore();
    const editorStore = useEditorStore();

    const proj = makeInviteOnlyProject({
      collaborators: [
        {
          userId: 'user_other_brand',
          email: 'budi@fredperry.co.id',
          name: 'Budi FredPerry',
          role: 'editor',
          invitedAt: new Date().toISOString()
        },
        {
          userId: 'user_multi_brand',
          email: 'alvin@707.co.id',
          name: 'Alvin CrossBrand',
          role: 'editor',
          invitedAt: new Date().toISOString()
        }
      ]
    });
    editorStore.projects = [proj];

    // Single-brand user from fred-perry is STILL denied on an atmos campaign
    await authStore.signIn('budi@fredperry.co.id', 'pass');
    expect(editorStore.getEffectiveProjectRole(proj)).toBeNull();
    expect(editorStore.userProjects.length).toBe(0);

    // Multi-brand user with ['atmos', 'fred-perry'] IS allowed when invited
    await authStore.signIn('alvin@707.co.id', 'pass');
    expect(editorStore.getEffectiveProjectRole(proj)).toBe('editor');
    expect(editorStore.userProjects.map(p => p.id)).toEqual(['proj_collab_1']);
  });

  it('applies remote live canvas_sync updates without losing the local user state', async () => {
    const authStore = useAuthStore();
    const editorStore = useEditorStore();

    const proj = makeInviteOnlyProject();
    editorStore.projects = [proj];
    await authStore.signIn('sarah@atmos.co.id', 'pass');
    editorStore.openProjectById('proj_collab_1');

    const incomingPages = JSON.parse(JSON.stringify(editorStore.pages));
    incomingPages[0].widget_tree.push({
      id: 'w_remote_1',
      type: 'TextBanner',
      props: { title: 'LIVE FROM PARTNER' }
    });

    editorStore.applyRemoteCanvasSync({
      projectId: 'proj_collab_1',
      rev: 1,
      actorId: 'user_partner_atmos',
      actorName: 'Rian Atmos',
      title: 'Atmos Exclusive Drop (Synced)',
      pages: incomingPages,
      updatedAt: Date.now()
    });

    expect(editorStore.projectTitle).toBe('Atmos Exclusive Drop (Synced)');
    expect(editorStore.pages[0].widget_tree.length).toBe(1);
    expect(editorStore.pages[0].widget_tree[0].props.title).toBe('LIVE FROM PARTNER');
  });

  it('renders 707 AI APP icon-only Invite capsule and triggers Joined Dynamic Island when a peer arrives', async () => {
    vi.useFakeTimers();
    const authStore = useAuthStore();
    const presenceStore = usePresenceStore();
    await authStore.signIn('sarah@atmos.co.id', 'pass');

    presenceStore.currentProjectId = 'proj_collab_1';
    const wrapper = mount(HeaderShareCapsule, {
      props: { dark: false }
    });

    // Advance past room-entry grace window (empty room)
    vi.advanceTimersByTime(1000);
    await nextTick();

    // Default state: icon-only Invite capsule, no presence badge visible
    expect(wrapper.find('.header-share-capsule').classes()).not.toContain('has-presence');
    expect(wrapper.find('.header-dock-tooltip').text()).toBe('Invite');

    // A teammate joins live via WebSocket
    presenceStore.peers = [
      {
        userId: 'user_partner_atmos',
        name: 'Rian Atmos',
        email: 'rian@atmos.co.id',
        initials: 'RA',
        role: 'editor',
        color: '#2e7d32',
        projectId: 'proj_collab_1',
        activePageIndex: 0,
        activePageTitle: 'Landing Page',
        selectedWidgetId: null,
        selectedWidgetType: null,
        lastActiveAt: Date.now()
      }
    ];
    await nextTick();
    await nextTick();

    // Stage 1: Blue Joined Dynamic Island appears with "<Name> joined"
    expect(wrapper.find('.header-share-capsule').classes()).toContain('has-presence');
    expect(wrapper.find('.header-share-capsule').classes()).toContain('is-joining-island');
    expect(wrapper.find('.share-join-text').text()).toBe('Rian Atmos joined');
    expect(wrapper.find('.share-presence-badge').text()).toBe('1');

    // Stage 2: After 2400ms + 150ms cross-dissolve -> switches to overlapping avatar stack
    vi.advanceTimersByTime(2600);
    await nextTick();
    await nextTick();

    expect(wrapper.find('.header-share-capsule').classes()).not.toContain('is-joining-island');
    expect(wrapper.find('.presence-avatar-stack').exists()).toBe(true);
    expect(wrapper.find('.presence-avatar-btn').text()).toBe('RA');

    vi.useRealTimers();
    wrapper.unmount();
  });

  it('syncs Figma-style widget comment pins in real time and tracks open count & Comment Mode state', async () => {
    const authStore = useAuthStore();
    const editorStore = useEditorStore();
    await authStore.signIn('sarah@atmos.co.id', 'pass');

    const proj = makeInviteOnlyProject();
    editorStore.projects = [proj];
    editorStore.openProjectById('proj_collab_1');

    expect(editorStore.openCommentCount).toBe(0);

    // Toggle Comment Mode -> ensures pins become visible and editing sidebars close
    editorStore.isLayersOpen = true;
    editorStore.toggleCommentMode(true);
    expect(editorStore.isCommentMode).toBe(true);
    expect(editorStore.showCommentPins).toBe(true);
    expect(editorStore.isLayersOpen).toBe(false);

    // Incoming WebSocket comments_updated from a partner pinning a specific widget
    editorStore.applyRemoteCommentsUpdate('proj_collab_1', [
      {
        id: 'cmt_1',
        pageId: 'page_1',
        pageIndex: 0,
        widgetId: 'w_banner_1',
        widgetLabel: 'Media & Banner',
        xPct: 42.5,
        yPct: 31.0,
        status: 'open',
        authorId: 'user_partner_atmos',
        authorName: 'Rian Atmos',
        authorEmail: 'rian@atmos.co.id',
        authorInitials: 'RA',
        authorColor: '#0D72CB',
        body: 'Can we move the headline slightly higher?',
        replies: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ]);

    expect(editorStore.openCommentCount).toBe(1);
    expect(editorStore.currentProjectComments[0].widgetId).toBe('w_banner_1');
    editorStore.openCommentThread('cmt_1');
    expect(editorStore.activeCommentThreadId).toBe('cmt_1');
  });

  it('parses and highlights @Superadmin and multi-word @ProjectOwner mentions without breaking email addresses', () => {
    const segs = splitMentionSegments(
      '@Superadmin please check with @Sarah Atmos (sarah@atmos.co.id)',
      ['Sarah Atmos']
    );
    const mentions = segs.filter(s => s.isMention).map(s => s.text);
    expect(mentions).toEqual(['@Superadmin', '@Sarah Atmos']);

    const query = extractActiveMentionQuery('Hey @sup', 8);
    expect(query).toEqual({ start: 4, query: 'sup' });

    const ids = resolveMentionIdsFromBody('@Superadmin and @Sarah Atmos check spacing', [
      { id: 'superadmin', handle: 'Superadmin', name: 'Superadmin', initials: 'SA', roleLabel: '707 Admin', color: '#7e2c32' },
      { id: 'user_owner_atmos', handle: 'Sarah Atmos', name: 'Sarah Atmos', initials: 'SA', roleLabel: 'Owner', color: '#111111', email: 'sarah@atmos.co.id' }
    ]);
    expect(ids).toContain('superadmin');
    expect(ids).toContain('user_owner_atmos');
  });
});
