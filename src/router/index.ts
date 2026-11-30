import { createRouter, createWebHistory } from 'vue-router';
import LandingPageView from '../views/LandingPageView.vue';
import EditorView from '../views/EditorView.vue';
import LoginView from '../views/LoginView.vue';
import SuperAdminSettingsView from '../views/SuperAdminSettingsView.vue';
import { useAuthStore } from '../stores/authStore.ts';

const routes = [
  {
    path: '/',
    name: 'LandingPage',
    component: LandingPageView
  },
  {
    path: '/editor',
    name: 'Editor',
    component: EditorView
  },
  {
    path: '/editor/template/:templateId',
    name: 'EditorTemplate',
    component: EditorView
  },
  {
    // Each open project has its own address, scoped to the brand it belongs
    // to, so a refresh or a shared link reopens the same project.
    path: '/editor/:brandSlug/:projectId',
    name: 'EditorProject',
    component: EditorView
  },
  {
    path: '/hub',
    name: 'CampaignHub',
    component: () => import('../views/CampaignHubView.vue')
  },
  {
    // Full-screen door check-in for the entrance device (opened from the hub).
    path: '/hub/scanner',
    name: 'DoorScanner',
    component: () => import('../views/DoorScannerView.vue')
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { public: true }
  },
  {
    path: '/dev/:tab?',
    name: 'SuperAdminPortal',
    component: SuperAdminSettingsView
  },
  {
    path: '/settings',
    redirect: '/dev'
  },
  {
    path: '/superadmin',
    redirect: '/dev'
  },
  {
    path: '/admin',
    redirect: '/dev'
  },
  {
    path: '/about',
    name: 'AboutStudio',
    component: () => import('../views/AboutStudioView.vue'),
    meta: { public: true }
  },
  {
    path: '/release-notes',
    name: 'ReleaseNotes',
    component: () => import('../views/ReleaseNotesView.vue'),
    meta: { public: true }
  },
  {
    path: '/contact',
    redirect: '/about'
  },
  {
    path: '/:brandSlug/:pageSlug',
    name: 'PublicDrop',
    component: () => import('../views/PublicDropView.vue'),
    meta: { public: true }
  }
];

export const router = createRouter({
  history: createWebHistory(),
  routes
});

// Domain is open to all visitors (brands, users, team).
// /settings and /admin require verified Superadmin access.
// /editor requires authenticated Brand or Superadmin session.
router.beforeEach((to) => {
  const authStore = useAuthStore();

  // Door security signs in to the scanner and nothing else: every other page sends them back to it.
  const me = authStore.currentUser;
  if (authStore.isAuthenticated && me?.role === 'gate' && to.path !== '/hub/scanner' && to.path !== '/login') {
    return { path: '/hub/scanner', query: me.assignedProject ? { project: me.assignedProject } : {} };
  }

  // Superadmin workspace home is strictly /dev (Dev Portal). Bypasses consumer landing page.
  if (to.path === '/' && authStore.isSuperAdmin) {
    return { path: '/dev' };
  }
  
  if (to.path === '/dev' || to.path.startsWith('/dev/') || to.path === '/settings' || to.path === '/admin') {
    if (!authStore.isSuperAdmin) {
      return { path: '/login', query: { redirect: to.fullPath } };
    }
  }

  if (to.path === '/editor' || to.path.startsWith('/editor/') || to.path === '/hub' || to.path.startsWith('/hub/')) {
    if (!authStore.isAuthenticated) {
      return { path: '/login', query: { redirect: to.fullPath } };
    }
  }

  return true;
});

export default router;
