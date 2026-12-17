import { uploadMediaDirectly } from '../services/mediaService.ts';
import { createDefaultMenuCatalogProps } from '../utils/menuCatalogDefaults.ts';
import { createDefaultEngravingOrderProps } from '../utils/engravingDefaults.ts';
import { createDefaultTimeSlotPickerProps } from '../utils/timeSlotDefaults.ts';
import { createDefaultRulesBriefingProps } from '../utils/rulesBriefingDefaults.ts';
import { apiFetch, apiJson } from '../services/apiClient.ts';
import { defineStore, acceptHMRUpdate } from 'pinia';
import { ref, computed, watch, nextTick } from 'vue';
import type { WidgetItem, WidgetType, ActivationPage, ViewportMode, PageStatus, ProjectItem, ProjectHistoryEntry, GlobalTemplate, EventConfig, CampaignGoal, HeaderLogoMode, EmailTemplateDesign, EmailTemplateVariantKey, TicketDesignConfig, ProjectCollaborator, ProjectAccessMode, CanvasCommentThread } from '../types/editor.ts';
import type { CanvasSyncPayload } from '../types/presence.ts';
import { useAuthStore } from './authStore.ts';
import { defaultTicketWidgets } from '../components/editor/ticket/ticketFields.ts';
import { DEFAULT_TICKET_DESIGN, resolveTicketDesignConfig } from '../components/editor/ticket/ticketDesign.ts';
import { stripTextAnswers } from '../components/editor/guestAnswers.ts';
import { useBrandStore } from './brandStore.ts';
import { useLocaleStore } from './localeStore.ts';
import { auditCampaign, type AuditIssue, type CampaignAuditReport } from '../utils/campaignAudit.ts';
import { buildGoalStarterPages } from '../utils/campaignGoals.ts';
import { buildPageFlowLayout } from '../utils/pageFlowGraph.ts';
import { normalizeCtaAction } from '../components/editor/ctaActions.ts';
import {
  EMAIL_ARTBOARD_WIDTH,
  defaultEmailPage,
  isCompanionPage,
  resolveEmailDesign
} from '../utils/emailDesign.ts';

export type MediaGalleryTarget = 'bannerImage' | 'brandLogo' | 'replaceBannerImage' | 'addNewMedia' | 'choiceOptionImage' | 'slideshowSlide';

export interface EditorActivityItem {
  id: string;
  label: string;
  detail?: string;
  progress?: number | null;
  tone?: 'blue' | 'done' | 'error';
  startedAt: number;
}

export interface DraftCommentAnchor {
  pageId: string;
  pageIndex: number;
  widgetId: string | null;
  widgetLabel: string | null;
  xPct: number;
  yPct: number;
}

const STORAGE_PROJECTS_KEY = '707_cloud_projects';

function getStoredProjects(): ProjectItem[] {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_PROJECTS_KEY);
      if (raw) return JSON.parse(raw);
    }
  } catch { }
  return [];
}

function formatAutoHeading(raw: unknown, maxLen = 26): string {
  const cleaned = String(raw || '').replace(/\s+/g, ' ').trim();
  const lower = cleaned.toLowerCase();
  if (
    !cleaned ||
    cleaned.length > maxLen ||
    lower.includes('untitled') ||
    lower === 'write your text here' ||
    lower === 'tulis teks di sini'
  ) {
    return '';
  }
  // Convert pure ALL-CAPS widget headlines (e.g. "TODAY'S MENU") to clean Title Case ("Today's Menu")
  if (cleaned === cleaned.toUpperCase() && /[A-Z]/.test(cleaned)) {
    return cleaned.toLowerCase().replace(/(^|[\s/&(-])([a-z])/g, (_, sep, ch) => `${sep}${ch.toUpperCase()}`);
  }
  return cleaned;
}

/**
 * Intelligently infers a human-readable, brand-standard page purpose
 * based on the widgets placed on the page and its position in the activation flow.
 */
export function inferPageName(page: ActivationPage, pageIndex: number): string {
  if (page.kind === 'ticket') return 'Ticket (PDF)';
  if (page.kind === 'email') return 'Guest Email';
  if (page.audience === 'vip' && page.vipRole === 'cover') return 'VIP Cover';
  if (page.audience === 'vip' && page.vipRole === 'form') return 'VIP Registration';

  const tree = (page.widget_tree || []).filter(w => !w.isHidden);

  // 1. Pass & E-Ticket
  if (tree.some(w => w.type === 'LiveQueuePass' || (w.type === 'GuestEPass' && w.props?.passMode === 'queue'))) {
    return 'Live Queue Pass';
  }
  if (tree.some(w => w.type === 'GuestEPass' || w.type === 'PassCTA')) return 'Pass & Confirmation';

  // 2. F&B Menu Catalog
  const menuCat = tree.find(w => w.type === 'MenuCatalog');
  if (menuCat) {
    return formatAutoHeading(menuCat.props?.title || menuCat.props?.heading, 26) || 'Menu Catalog';
  }

  // 2b. Custom Engraving Order
  if (tree.some(w => w.type === 'EngravingOrder')) {
    return 'Custom Engraving';
  }

  // 2c. Rules Briefing
  if (tree.some(w => w.type === 'RulesBriefing')) {
    return 'Event Rules';
  }

  // 3. Forms, Verification & Registration
  if (tree.some(w => w.type === 'AccessVerification')) return 'Invite Check';
  if (tree.some(w => w.type === 'RaffleForm')) return 'Raffle Registration';
  if (tree.some(w => w.type === 'RsvpForm')) return 'RSVP Form';
  const regForm = tree.find(w => w.type === 'RegistrationForm');
  if (regForm) {
    return formatAutoHeading(regForm.props?.heading || regForm.props?.title, 24) || 'Guest Registration';
  }

  // 4. Selection & Option Picker
  const choice = tree.find(w => w.type === 'MultipleChoice');
  if (choice) {
    return formatAutoHeading(choice.props?.heading || choice.props?.title || choice.props?.question, 22) || 'Selection & Options';
  }

  // 5. Document Upload & Standalone Form Inputs
  if (tree.some(w => w.type === 'DocumentUpload')) {
    const doc = tree.find(w => w.type === 'DocumentUpload');
    return formatAutoHeading(doc?.props?.title || doc?.props?.heading, 24) || 'Document Upload';
  }
  if (tree.some(w => w.type === 'FieldInput')) {
    const banner = tree.find(w => w.type === 'TextBanner');
    return formatAutoHeading(banner?.props?.title || banner?.props?.headline, 24) || 'Guest Registration';
  }

  // 6. Rules & Terms
  if (tree.some(w => w.type === 'RulesAccordion') && tree.length <= 3) {
    return 'Rules & Terms';
  }

  // 7. Lookbook & Product Showcase
  if (tree.some(w => w.type === 'LookbookCarousel' || w.type === 'ProductGrid')) {
    return 'Product Showcase';
  }

  // 8. Location & Venue
  if (tree.some(w => w.type === 'LocationCard')) {
    return 'Venue & Location';
  }

  // 9. Video Experience
  if (tree.some(w => w.type === 'VideoPlayer') && tree.length <= 2) {
    return 'Media Experience';
  }

  // 10. Hero Drop
  if (tree.some(w => w.type === 'HeroDrop')) {
    return pageIndex === 0 ? 'Landing Page' : 'Cover & Overview';
  }

  // 11. Countdown Timer
  if (tree.some(w => w.type === 'CountdownTimer') && tree.length <= 2) {
    return 'Drop Countdown';
  }

  // 12. Standalone Text / Editorial Information Page
  const textBanner = tree.find(w => w.type === 'TextBanner');
  if (textBanner) {
    const heading = formatAutoHeading(textBanner.props?.title || textBanner.props?.headline, 24);
    if (heading) return heading;
  }

  // 13. Default Funnel Milestone by Page Index (Zero-confusion fallback)
  if (pageIndex === 0) return 'Landing Page';
  if (pageIndex === 1) return 'Guest Registration';
  if (pageIndex === 2) return 'Pass & Confirmation';

  return `Page ${pageIndex + 1}`;
}

/**
 * Synchronizes page_name and title dynamically unless the editor has
 * explicitly entered a custom name.
 */
export function syncPageName(page: ActivationPage, pageIndex: number) {
  if (page.kind === 'ticket') {
    page.page_name = 'Ticket (PDF)';
    page.title = 'Ticket (PDF)';
    return;
  }
  if (page.kind === 'email') {
    page.page_name = 'Guest Email';
    page.title = 'Guest Email';
    return;
  }
  const isGeneric = !page.page_name || page.page_name === 'Untitled Page' || page.page_name === 'Untitled';
  if (!page.is_custom_name || isGeneric) {
    page.page_name = inferPageName(page, pageIndex);
    page.is_custom_name = false;
    page.title = `Page ${pageIndex + 1}: ${page.page_name}`;
  } else {
    page.title = `Page ${pageIndex + 1}: ${page.page_name}`;
  }
}

export const useEditorStore = defineStore('editor', () => {
  // Realtime Projects List (Synced with Cloud API & Local Mirror)
  const projects = ref<ProjectItem[]>(getStoredProjects());

  /** Mirrors getProjectRole on the server, which is the check that actually enforces this. */
  function getEffectiveProjectRole(p: ProjectItem | undefined | null): 'owner' | 'editor' | 'viewer' | 'gate' | null {
    if (!p) return null;
    const authStore = useAuthStore();

    // 1. When not authenticated (signed out), nobody can see any projects
    if (!authStore.isAuthenticated) return null;

    // 2. Superadmin has oversight across all projects
    if (authStore.isSuperAdmin) return 'owner';

    // 3. Authenticated account / Brand editor
    if (!authStore.currentUser) return null;
    // Door security sees the one campaign it was assigned.
    if (authStore.currentUser.role === 'gate') {
      return (Boolean(authStore.currentUser.assignedProject) && p.id === authStore.currentUser.assignedProject) ? 'gate' : null;
    }

    const currentUserId = authStore.currentUser.id;
    const currentUserEmail = (authStore.currentUser.email || '').toLowerCase().trim();
    const userBrands = (authStore.currentUser.assignedBrands || []).map(b => b.toLowerCase().replace(/_/g, '-').trim());

    // Direct owner match: account ID or email matches
    const matchesOwnerId = Boolean(p.owner_id && p.owner_id === currentUserId);
    const matchesOwnerEmail = Boolean(p.owner_email && p.owner_email.toLowerCase().trim() === currentUserEmail);
    if (matchesOwnerId || matchesOwnerEmail) return 'owner';

    // Hard brand boundary: must have eligible access to this campaign's brand_slug (or 'all')
    const slug = (p.brand_slug || '').toLowerCase().replace(/_/g, '-').trim();
    const hasBrandEligibility = userBrands.includes('all') || (Boolean(slug) && userBrands.includes(slug));
    if (!hasBrandEligibility) return null;

    // Explicit owner-assigned collaborator entry
    const collaborators = Array.isArray(p.collaborators) ? p.collaborators : [];
    const match = collaborators.find(c => {
      const cId = String(c?.userId || '');
      const cEmail = String(c?.email || '').toLowerCase().trim();
      return (cId && cId === currentUserId) || (cEmail && currentUserEmail && cEmail === currentUserEmail);
    });
    if (match) {
      return match.role === 'viewer' ? 'viewer' : 'editor';
    }

    // Studio 2.0 invite-only projects restrict uninvited teammates
    if (p.access_mode === 'invite_only') return null;

    // Legacy projects without access_mode keep same-brand sharing
    return 'editor';
  }

  function isVisibleToCurrentUser(p: ProjectItem): boolean {
    return getEffectiveProjectRole(p) !== null;
  }

  const userProjects = computed<ProjectItem[]>(() => projects.value.filter(isVisibleToCurrentUser));

  const currentProjectId = ref<string>('');
  const currentProject = computed<ProjectItem | undefined>(() => projects.value.find(p => p.id === currentProjectId.value));
  const currentProjectRole = computed<'owner' | 'editor' | 'viewer' | 'gate' | null>(() => {
    if (isTemplateMode.value) return 'owner';
    return getEffectiveProjectRole(currentProject.value);
  });
  const isProjectOwner = computed<boolean>(() => currentProjectRole.value === 'owner');
  const isReadOnlyViewer = computed<boolean>(() => !isTemplateMode.value && currentProjectRole.value === 'viewer');
  const isShareModalOpen = ref<boolean>(false);
  const isApplyingRemoteSync = ref<boolean>(false);

  // Figma-Style Live Canvas & Widget Commenting State
  const isCommentMode = ref<boolean>(false);
  const showCommentPins = ref<boolean>(true);
  const isCommentsPanelOpen = ref<boolean>(false);
  const activeCommentThreadId = ref<string | null>(null);
  const draftCommentAnchor = ref<DraftCommentAnchor | null>(null);
  const currentProjectComments = computed<CanvasCommentThread[]>(() => {
    const list = currentProject.value?.comments;
    return Array.isArray(list) ? list : [];
  });
  const openCommentCount = computed<number>(() =>
    currentProjectComments.value.filter(c => c.status !== 'resolved').length
  );

  // Template Studio Mode (Superadmin only: editing master system templates)
  const isTemplateMode = ref<boolean>(false);
  const activeTemplateId = ref<string | null>(null);
  const activeTemplateData = ref<GlobalTemplate | null>(null);

  // Global Project Campaign Title (Applies to entire project, independent of page switching)
  const projectTitle = ref<string>('Untitled Project');

  function getInitialBrandSlug(): string {
    try {
      if (typeof localStorage !== 'undefined') {
        const auth = localStorage.getItem('707_current_user');
        if (auth) {
          const parsed = JSON.parse(auth);
          if (parsed.assignedBrands?.[0] && parsed.assignedBrands[0] !== 'all') {
            return parsed.assignedBrands[0].toLowerCase().replace(/[^a-z0-9_-]/g, '');
          }
        }
        const brand = localStorage.getItem('707_active_brand');
        if (brand) {
          const parsed = JSON.parse(brand);
          if (parsed.slug) return parsed.slug.toLowerCase().replace(/[^a-z0-9_-]/g, '');
        }
      }
    } catch { }
    return 'atmos';
  }

  // Multi-page Activation Pages Array (Default single page for new project)
  const pages = ref<ActivationPage[]>([
    {
      id: 'page_1',
      brand_id: '1',
      brand_slug: getInitialBrandSlug(),
      title: 'Landing Page',
      page_name: 'Landing Page',
      slug: 'landing-page',
      description: 'New 707 Activation Campaign',
      status: 'draft',
      current_version: 1,
      widget_tree: [], // Blank space canvas by default as per Figma design
      page_settings: {
        seoTitle: '707 Activation Page',
        seoDescription: 'Enter the official 707 activation.',
        theme: 'the-707-standard'
      },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ]);

  const activePageIndex = ref<number>(0);

  // Active Selected Page
  const currentPage = computed<ActivationPage>(() => {
    return pages.value[activePageIndex.value] || pages.value[0];
  });

  // Selected Widget State
  const selectedWidgetId = ref<string | null>(null);
  const hoveredWidgetId = ref<string | null>(null);

  // Editor Viewport, Zoom & Canvas Pan State (Adobe Infinite Pan/Zoom Behavior)
  const viewportMode = ref<ViewportMode>('iphone-16-pro');
  const zoomLevel = ref<number>(85);
  const fitZoomLevel = ref<number>(85);
  const isFitMode = ref<boolean>(true);
  const panX = ref<number>(62.05);
  const panY = ref<number>(0);

  function updateFitZoom(containerWidth: number, containerHeight: number) {
    if (!containerHeight || !containerWidth) return;
    const isMobile = containerWidth < 640;
    // Guaranteed non-overlapping safe viewport:
    // Mobile: 48px header + 16px top + 52px floating dock + 20px bottom = ~136px
    // Desktop: 48px header + 24px top margin + 54px floating dock + 20px bottom margin + 34px clearance = 180px
    const availableH = isMobile ? Math.max(260, containerHeight - 140) : Math.max(300, containerHeight - 180);
    const availableW = isMobile ? Math.max(260, containerWidth - 24) : Math.max(300, containerWidth - 96);

    // iPhone 16/17 Pro dimensions: 393 x 852
    const scaleH = availableH / 852;
    const scaleW = availableW / 393;
    const rawFit = Math.min(scaleH, scaleW);
    const calculated = Math.min(100, Math.max(isMobile ? 35 : 45, Math.round(rawFit * 100)));
    fitZoomLevel.value = calculated;

    if (isFitMode.value) {
      zoomLevel.value = calculated;
      centerCanvasOnPage(activePageIndex.value, calculated);
    }
  }

  function toggleFitOr100() {
    if (Math.abs(zoomLevel.value - 100) < 5) {
      isFitMode.value = true;
      zoomLevel.value = fitZoomLevel.value;
    } else {
      isFitMode.value = false;
      zoomLevel.value = 100;
    }
    centerCanvasOnPage(activePageIndex.value, zoomLevel.value);
  }
  const isPreviewMode = ref<boolean>(false);
  const isSaving = ref<boolean>(false);
  const lastSavedAt = ref<Date>(new Date());
  const activeTab = ref<'widgets' | 'layers' | 'settings' | 'templates'>('widgets');

  // Drag and Drop State
  const draggedWidget = ref<{ type: WidgetType; customProps?: Record<string, any>; label?: string } | null>(null);
  const isDraggingOverCanvas = ref<boolean>(false);
  const draggedPageIndex = ref<number | null>(null);
  const dragOverPageIndex = ref<number | null>(null);

  // Sidebar Overlay States
  const isAddMenuOpen = ref<boolean>(false);
  const isWidgetSidebarOpen = ref<boolean>(false);
  const isMediaSidebarOpen = ref<boolean>(false);
  const isMediaGalleryOpen = ref<boolean>(false);
  // 'replaceBannerImage' is read by MediaGallerySidebar to swap the image on an
  // already-selected hero widget. Nothing sets it yet — the Change/Replace
  // trigger still has to be wired up — so it is declared here to keep the
  // consumer side type-correct until that lands.
  const mediaGalleryTarget = ref<MediaGalleryTarget>('bannerImage');
  const choiceOptionTargetId = ref<string | null>(null);
  const isTextSidebarOpen = ref<boolean>(false);
  const isButtonSidebarOpen = ref<boolean>(false);
  const isChoiceSidebarOpen = ref<boolean>(false);
  const isFormSidebarOpen = ref<boolean>(false);
  const isDocumentSidebarOpen = ref<boolean>(false);
  const isVerificationSidebarOpen = ref<boolean>(false);
  const isMenuCatalogSidebarOpen = ref<boolean>(false);
  const isEngravingSidebarOpen = ref<boolean>(false);
  const isTimeSlotSidebarOpen = ref<boolean>(false);
  const isRulesBriefingSidebarOpen = ref<boolean>(false);
  const previewGuestLocale = ref<'en' | 'id'>('en');
  const focusedMenuCatalogItemId = ref<string | null>(null);
  const draftEngravingOrder = ref<Array<{
    id: string;
    text: string;
    fontId: string;
    fontName: string;
    fontFamily: string;
  }>>([]);
  const draftMenuWishlist = ref<Array<{
    key: string;
    itemId: string;
    itemName: string;
    imageUrl?: string;
    variantId: string | null;
    variantLabel: string;
    price: string;
    qty: number;
  }>>([]);
  const verificationConfirmPreview = ref<{
    title: string;
    subtitle: string;
    primaryLabel: string;
    secondaryLabel: string;
    fields: Array<{ key: string; label: string; value: string }>;
  } | null>(null);
  const verificationFallbackPreview = ref<{
    title: string;
    subtitle: string;
    primaryLabel: string;
    secondaryLabel: string;
    fallbackLabel: string;
  } | null>(null);
  const verificationDatabaseSample = ref<Record<string, string>>({});
  const isModalSidebarOpen = ref<boolean>(false);
  const activeModalKey = ref<'modalProps' | 'secondaryModalProps'>('modalProps');
  const activeChoiceModalOptionId = ref<string | null>(null);
  const isEPassSidebarOpen = ref<boolean>(false);
  const isTicketSidebarOpen = ref<boolean>(false);
  const isEmailSidebarOpen = ref<boolean>(false);
  const isLayersOpen = ref<boolean>(false);
  const isPagesOpen = ref<boolean>(false);
  const isCanvasSpotlightActive = ref<boolean>(false);
  const pagesOverviewMode = ref<'flow' | 'grid'>('flow');
  const isReviewGateMode = ref<boolean>(false);
  const returnToReviewPending = ref<boolean>(false);
  const returnToOverviewAfterPreview = ref<boolean>(false);
  const isPreFlightOpen = ref<boolean>(false);
  const focusedAuditIssueId = ref<string | null>(null);
  const pinnedAuditPageId = ref<string | null>(null);
  const focusedCopyTarget = ref<{ pageId: string; widgetId: string; propPath?: string } | null>(null);
  const selectedMediaRatio = ref<string>('Full screen landing page');

  const campaignGoal = computed<CampaignGoal>(
    () => pages.value[0]?.page_settings?.campaignGoal || 'auto'
  );

  const headerLogoMode = computed<HeaderLogoMode>(() => {
    const raw = pages.value[0]?.page_settings?.headerLogoMode as string | undefined;
    return raw === 'cover_confirmation' || raw === 'off' ? 'cover_confirmation' : 'all';
  });

  function setHeaderLogoMode(mode: HeaderLogoMode) {
    if (isReadOnlyViewer.value) return;
    const normalized: HeaderLogoMode = mode === 'cover_confirmation' ? 'cover_confirmation' : 'all';
    const now = new Date().toISOString();
    pages.value.forEach(p => {
      if (!p.page_settings) {
        p.page_settings = { seoTitle: p.page_name || 'Page', seoDescription: '', theme: 'the-707-standard' };
      }
      p.page_settings = {
        ...p.page_settings,
        headerLogoMode: normalized
      };
      p.updated_at = now;
    });
    pushHistory();
    showToast(
      normalized === 'all'
        ? '707 header mark shown on all pages.'
        : '707 header mark shown on Cover & Pass screens only.'
    );
  }

  const ignoredAuditIssueIds = computed<string[]>(
    () => pages.value[0]?.page_settings?.ignoredAuditIssueIds || []
  );

  const campaignAuditReport = computed<CampaignAuditReport>(() => {
    const localeStore = useLocaleStore();
    return auditCampaign(pages.value, currentProjectComments.value, {
      goal: campaignGoal.value,
      projectTitle: currentProjectId.value ? projectTitle.value : undefined,
      publicSlug: currentProjectId.value ? currentProject.value?.slug : undefined,
      eventConfig: currentProjectId.value ? pages.value[0]?.page_settings?.eventConfig : undefined,
      ignoredIssueIds: ignoredAuditIssueIds.value,
      lang: localeStore.lang
    });
  });

  // Project Loading Curtain State (Figma Node 224:9099)
  const isProjectLoading = ref<boolean>(false);

  function triggerProjectLoading(duration = 3000): Promise<void> {
    isProjectLoading.value = true;
    return new Promise((resolve) => {
      setTimeout(() => {
        isProjectLoading.value = false;
        resolve();
      }, duration);
    });
  }

  // Modal Dialogs
  const isReviewModalOpen = ref<boolean>(false);
  const isTestFormModalOpen = ref<boolean>(false);
  const isRequestWidgetModalOpen = ref<boolean>(false);
  const isProjectSettingsOpen = ref<boolean>(false);
  const isCampaignRulesOpen = ref<boolean>(false);
  const campaignRulesSection = ref<'door' | 'notifications'>('door');

  function openCampaignRules(section: 'door' | 'notifications' = 'door') {
    isProjectSettingsOpen.value = false;
    campaignRulesSection.value = section;
    isCampaignRulesOpen.value = true;
  }
  const isCropStudioOpen = ref<boolean>(false);
  const isHeroFreeDragActive = ref<boolean>(false);

  function openCropStudio() {
    isHeroFreeDragActive.value = false;
    isCropStudioOpen.value = true;
  }
  function closeCropStudio() {
    isCropStudioOpen.value = false;
  }
  function toggleHeroFreeDrag(active?: boolean) {
    isHeroFreeDragActive.value = active !== undefined ? active : !isHeroFreeDragActive.value;
  }

  // Floating Toast Notification
  const activeToastMessage = ref<string | null>(null);
  let toastTimer: any = null;

  function showToast(message: string, durationMs = 3200) {
    if (toastTimer) clearTimeout(toastTimer);
    activeToastMessage.value = message;
    toastTimer = setTimeout(() => {
      activeToastMessage.value = null;
    }, durationMs);
  }

  // Non-blocking floating activity tracker (uploads, setup saves, publishing, AI checks)
  const activities = ref<EditorActivityItem[]>([]);
  const activityCleanupTimers = new Map<string, ReturnType<typeof setTimeout>>();

  function removeActivity(id: string) {
    const existingTimer = activityCleanupTimers.get(id);
    if (existingTimer) {
      clearTimeout(existingTimer);
      activityCleanupTimers.delete(id);
    }
    const idx = activities.value.findIndex(a => a.id === id);
    if (idx >= 0) activities.value.splice(idx, 1);
  }

  function startActivity(
    label: string,
    opts?: { id?: string; detail?: string; progress?: number | null }
  ): string {
    const id = opts?.id || `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const existingTimer = activityCleanupTimers.get(id);
    if (existingTimer) {
      clearTimeout(existingTimer);
      activityCleanupTimers.delete(id);
    }
    const nextItem: EditorActivityItem = {
      id,
      label,
      detail: opts?.detail,
      progress: opts?.progress ?? null,
      tone: 'blue',
      startedAt: Date.now()
    };
    const idx = activities.value.findIndex(a => a.id === id);
    if (idx >= 0) {
      activities.value[idx] = nextItem;
    } else {
      activities.value.push(nextItem);
    }
    return id;
  }

  function updateActivity(id: string, patch: Partial<EditorActivityItem>) {
    const idx = activities.value.findIndex(a => a.id === id);
    if (idx < 0) return;
    activities.value[idx] = { ...activities.value[idx], ...patch };
  }

  function finishActivity(id: string, doneLabel?: string, holdMs = 1050) {
    const idx = activities.value.findIndex(a => a.id === id);
    if (idx < 0) return;
    if (!doneLabel) {
      removeActivity(id);
      return;
    }
    activities.value[idx] = {
      ...activities.value[idx],
      label: doneLabel,
      progress: 100,
      tone: 'done'
    };
    const timer = setTimeout(() => removeActivity(id), holdMs);
    activityCleanupTimers.set(id, timer);
  }

  function failActivity(id: string, errorLabel?: string, holdMs = 1800) {
    const idx = activities.value.findIndex(a => a.id === id);
    if (idx < 0) return;
    if (!errorLabel) {
      removeActivity(id);
      return;
    }
    activities.value[idx] = {
      ...activities.value[idx],
      label: errorLabel,
      progress: null,
      tone: 'error'
    };
    const timer = setTimeout(() => removeActivity(id), holdMs);
    activityCleanupTimers.set(id, timer);
  }

  async function withActivity<T>(
    label: string,
    fn: () => Promise<T>,
    opts?: { id?: string; detail?: string; doneLabel?: string }
  ): Promise<T> {
    const id = startActivity(label, { id: opts?.id, detail: opts?.detail });
    try {
      const result = await fn();
      finishActivity(id, opts?.doneLabel);
      return result;
    } catch (err) {
      removeActivity(id);
      throw err;
    }
  }

  const isCurrentPageDynamicFit = computed(() => {
    const tree = currentPage.value?.widget_tree || [];
    const hero = tree.find(w => w.type === 'HeroDrop');
    return hero?.props?.ratio === 'Dynamic Fit';
  });

  const isCurrentPageVerificationOnly = computed(() => {
    const tree = currentPage.value?.widget_tree || [];
    return tree.some(w => w.type === 'AccessVerification');
  });

  function canAddWidget(type: WidgetType, targetPageOverride?: ActivationPage): { allowed: boolean; reason?: string } {
    const page = targetPageOverride || currentPage.value;
    // Email pages use a structured email template inspector rather than freeform widgets.
    if (page?.kind === 'email') {
      return { allowed: false, reason: 'Guest Email uses the structured Email Design inspector on the right.' };
    }
    // The Ticket page holds only what can be printed on a pass.
    if (page?.kind === 'ticket') {
      if (['TicketField', 'TextBanner', 'HeroDrop'].includes(type)) return { allowed: true };
      return { allowed: false, reason: 'The Ticket page takes text, images and ticket data blocks only.' };
    }
    if (type === 'TicketField') {
      return { allowed: false, reason: 'Ticket data blocks go on the Ticket page.' };
    }
    const tree = page?.widget_tree || [];

    // Invite Check (AccessVerification) pages are dedicated: standalone centered block with its own built-in sticky button.
    const hasVerification = tree.some(w => w.type === 'AccessVerification');
    if (hasVerification) {
      return {
        allowed: false,
        reason: 'Invite Check uses its own dedicated page with a built-in bottom button. Add a new page for other blocks.'
      };
    }
    if (type === 'AccessVerification') {
      if (tree.length > 0) {
        return {
          allowed: false,
          reason: 'Invite Check needs its own empty page (it already includes a built-in bottom button). Add a new page or remove existing blocks first.'
        };
      }
      return { allowed: true };
    }

    const hero = tree.find(w => w.type === 'HeroDrop');
    if (hero?.props?.ratio === 'Dynamic Fit') {
      if (type === 'HeroDrop') {
        return { allowed: false, reason: 'Dynamic Fit preset is limited to 1 Hero Banner, 1 Text Block, and 1 Action Button.' };
      }
      if (type === 'TextBanner') {
        const hasText = tree.some(w => w.type === 'TextBanner');
        if (hasText) {
          return { allowed: false, reason: 'Dynamic Fit preset allows only 1 Text Block.' };
        }
        return { allowed: true };
      }
      if (type === 'ActionButton') {
        const hasBtn = tree.some(w => w.type === 'ActionButton');
        if (hasBtn) {
          return { allowed: false, reason: 'Dynamic Fit preset allows only 1 Action Button.' };
        }
        return { allowed: true };
      }
      return {
        allowed: false,
        reason: 'Dynamic Fit preset is optimized for 1 Banner + 1 Text + 1 Action Button. Switch preset to add more widget types.'
      };
    }

    if (type === 'GuestEPass' || type === 'LiveQueuePass') {
      const allWidgets = pages.value.flatMap(p => p.widget_tree);
      const hasFormInput = allWidgets.some(w =>
        w.type === 'FieldInput' ||
        w.type === 'RegistrationForm' ||
        w.type === 'DocumentUpload' ||
        w.type === 'AccessVerification' ||
        (w.props?.modalProps && (w.props.modalProps.variant === 'message-field' || w.props.modalProps.fieldType)) ||
        (w.type === 'ModalOverlay' && (w.props?.variant === 'message-field' || w.props?.fieldType))
      );

      // Date selection data is supported either via an on-page MultipleChoice widget
      // OR manually configured via Project Settings > Event Activation Mode (single, daily rolling, or multi-day).
      // Therefore, a MultipleChoice widget is completely optional and never blocks adding the pass.
      if (!hasFormInput) {
        return {
          allowed: false,
          reason: 'Please add a Form or Invite Check widget on a page before adding the Guest Pass.'
        };
      }
    }

    return { allowed: true };
  }

  // History Stack (Undo / Redo)
  const historyStack = ref<string[]>([]);
  const historyIndex = ref<number>(-1);

  const selectedWidget = computed(() => {
    if (!selectedWidgetId.value) return null;
    return currentPage.value.widget_tree.find(w => w.id === selectedWidgetId.value) || null;
  });

  const canUndo = computed(() => historyIndex.value > 0);
  const canRedo = computed(() => historyIndex.value < historyStack.value.length - 1);

  function pushHistory() {
    const snapshot = JSON.stringify(pages.value);
    if (historyIndex.value < historyStack.value.length - 1) {
      historyStack.value = historyStack.value.slice(0, historyIndex.value + 1);
    }
    historyStack.value.push(snapshot);
    historyIndex.value = historyStack.value.length - 1;
  }

  function undo() {
    if (canUndo.value) {
      historyIndex.value--;
      pages.value = JSON.parse(historyStack.value[historyIndex.value]);
    }
  }

  function redo() {
    if (canRedo.value) {
      historyIndex.value++;
      pages.value = JSON.parse(historyStack.value[historyIndex.value]);
    }
  }

  function selectPage(index: number) {
    if (index >= 0 && index < pages.value.length) {
      isHeroFreeDragActive.value = false;
      activePageIndex.value = index;
      selectedWidgetId.value = null;
      if (!isPagesOpen.value) {
        centerCanvasOnPage(index);
      }
    }
  }

  function getPageCenterOffsetX(index: number, zoom = zoomLevel.value): number {
    const GAP = 64;
    const ADD_PAGE_WIDTH = 64; // Matches the weightless circular "+ Add Page" control at the end of Guest Flow
    const ZONE_DIVIDER_WIDTH = 128; // Horizontal gap + vertical hairline separating Guest Flow & Delivery Assets
    if (!pages.value.length) return 0;

    const clampedIdx = Math.max(0, Math.min(index, pages.value.length - 1));
    const funnelEntries = pages.value
      .map((p, idx) => ({ idx, w: 393, companion: isCompanionPage(p), vip: p.audience === 'vip' }))
      .filter(e => !e.companion && !e.vip);
    const vipEntries = pages.value
      .map((p, idx) => ({ idx, w: 393, companion: isCompanionPage(p), vip: p.audience === 'vip' }))
      .filter(e => !e.companion && e.vip);
    const companionEntries = pages.value
      .map((p, idx) => ({ idx, w: p.kind === 'ticket' ? 340 : EMAIL_ARTBOARD_WIDTH, companion: isCompanionPage(p) }))
      .filter(e => e.companion);

    const hasVip = vipEntries.length > 0;
    const hasCompanions = companionEntries.length > 0;
    const addBlockWidth = isReadOnlyViewer.value ? 0 : (funnelEntries.length > 0 ? GAP + ADD_PAGE_WIDTH : ADD_PAGE_WIDTH);
    const zone1Width =
      funnelEntries.reduce((sum, e) => sum + e.w, 0) +
      Math.max(0, funnelEntries.length - 1) * GAP +
      addBlockWidth;
    const vipZoneWidth = hasVip
      ? vipEntries.reduce((sum, e) => sum + e.w, 0) + Math.max(0, vipEntries.length - 1) * GAP
      : 0;
    const zone2Width = hasCompanions
      ? companionEntries.reduce((sum, e) => sum + e.w, 0) + Math.max(0, companionEntries.length - 1) * GAP
      : 0;

    let totalWidth = zone1Width;
    if (hasVip) totalWidth += ZONE_DIVIDER_WIDTH + vipZoneWidth;
    if (hasCompanions) totalWidth += ZONE_DIVIDER_WIDTH + zone2Width;

    let pageCenterX = 0;
    const funnelPos = funnelEntries.findIndex(e => e.idx === clampedIdx);
    const vipPos = vipEntries.findIndex(e => e.idx === clampedIdx);
    if (funnelPos >= 0) {
      let leftX = 0;
      for (let i = 0; i < funnelPos; i++) {
        leftX += funnelEntries[i].w + GAP;
      }
      pageCenterX = leftX + funnelEntries[funnelPos].w / 2;
    } else if (vipPos >= 0) {
      let leftX = zone1Width + ZONE_DIVIDER_WIDTH;
      for (let i = 0; i < vipPos; i++) {
        leftX += vipEntries[i].w + GAP;
      }
      pageCenterX = leftX + vipEntries[vipPos].w / 2;
    } else {
      const compPos = companionEntries.findIndex(e => e.idx === clampedIdx);
      if (compPos < 0) return 0;
      let leftX = zone1Width + (hasVip ? ZONE_DIVIDER_WIDTH + vipZoneWidth : 0) + ZONE_DIVIDER_WIDTH;
      for (let i = 0; i < compPos; i++) {
        leftX += companionEntries[i].w + GAP;
      }
      pageCenterX = leftX + companionEntries[compPos].w / 2;
    }

    const rowCenterX = totalWidth / 2;
    const offset = (rowCenterX - pageCenterX) * (zoom / 100);
    return Math.abs(offset) < 0.001 ? 0 : Math.round(offset * 100) / 100;
  }

  function getPageCenterOffsetY(_index: number, _zoom = zoomLevel.value): number {
    // Layout 1A: Single horizontal baseline across Guest Flow & Delivery Assets (zero vertical jumping)
    return 0;
  }

  function centerCanvasOnPage(index: number, zoom = zoomLevel.value) {
    panX.value = getPageCenterOffsetX(index, zoom);
    panY.value = getPageCenterOffsetY(index, zoom);
  }

  function activateCanvasSpotlight(index: number) {
    focusPage(index);
    isCanvasSpotlightActive.value = true;
  }

  function exitCanvasSpotlight() {
    isCanvasSpotlightActive.value = false;
  }

  function focusPage(index: number) {
    if (index < 0 || index >= pages.value.length) return;
    let resolvedIndex = index;
    if (isPagesOpen.value && !isReadOnlyViewer.value) {
      const targetId = pages.value[index]?.id;
      if (syncCanvasPageOrderToFlow()) {
        pushHistory();
      }
      if (targetId) {
        const nextIdx = pages.value.findIndex(p => p.id === targetId);
        if (nextIdx >= 0) resolvedIndex = nextIdx;
      }
    }
    isFitMode.value = true;
    zoomLevel.value = fitZoomLevel.value;
    if (activePageIndex.value !== resolvedIndex) {
      isHeroFreeDragActive.value = false;
      activePageIndex.value = resolvedIndex;
      selectedWidgetId.value = null;
    }
    isPagesOpen.value = false;
    isReviewGateMode.value = false;
    isPreFlightOpen.value = false;
    pinnedAuditPageId.value = null;
    focusedAuditIssueId.value = null;
    focusedCopyTarget.value = null;
    centerCanvasOnPage(resolvedIndex, fitZoomLevel.value);
  }

  /** Index of the Ticket page, or -1. */
  const ticketPageIndex = computed(() => pages.value.findIndex(p => p.kind === 'ticket'));

  /** Index of the Guest Email design page, or -1. */
  const emailPageIndex = computed(() => pages.value.findIndex(p => p.kind === 'email'));

  /** Index of the Custom VIP Cover page, or -1. */
  const vipCoverPageIndex = computed(() => pages.value.findIndex(p => p.audience === 'vip' && p.vipRole === 'cover'));

  /** Index of the Custom VIP Registration Form page, or -1. */
  const vipFormPageIndex = computed(() => pages.value.findIndex(p => p.audience === 'vip' && p.vipRole === 'form'));

  function cloneWidgetTreeFresh(tree: WidgetItem[], suffix: string): WidgetItem[] {
    const stamp = Date.now();
    return (tree || []).map((w, i) => ({
      ...JSON.parse(JSON.stringify(w)),
      id: `${String(w.type || 'widget').toLowerCase()}_${suffix}_${stamp}_${i}`
    }));
  }

  /** Creates a dedicated Custom VIP Cover page (cloning existing cover layout when present). Returns its page index. */
  function ensureVipCoverPage(): number {
    if (vipCoverPageIndex.value >= 0) return vipCoverPageIndex.value;
    const now = new Date().toISOString();
    const base = pages.value[0];
    const existingCover = pages.value.find(
      p => !isCompanionPage(p) && p.audience !== 'vip' && (p.widget_tree || []).some(w => w.type === 'HeroDrop')
    );

    let widgetTree: WidgetItem[];
    if (existingCover) {
      widgetTree = cloneWidgetTreeFresh(existingCover.widget_tree || [], 'vipcover');
      const hero = widgetTree.find(w => w.type === 'HeroDrop');
      if (hero?.props) {
        hero.props.badge = 'VIP ACCESS';
        if (!hero.props.headline) hero.props.headline = 'VIP INVITATION';
        if (!hero.props.subheadline) hero.props.subheadline = 'Welcome — you have priority access to this event.';
        if (hero.props.targetPageId) hero.props.targetPageId = '';
      }
      const cta = widgetTree.find(w => w.type === 'ActionButton');
      if (cta?.props) {
        if (cta.props.targetPageId) cta.props.targetPageId = '';
        if (cta.props.secondaryTargetPageId) cta.props.secondaryTargetPageId = '';
      }
    } else {
      const ts = Date.now();
      const brandLogoUrl = pages.value
        .flatMap(p => p.widget_tree || [])
        .find(w => w.type === 'HeroDrop' && w.props?.brandLogoUrl)?.props?.brandLogoUrl || '';
      widgetTree = [
        {
          id: `herodrop_vipcover_${ts}_0`,
          type: 'HeroDrop',
          props: {
            ratio: 'Full Screen',
            headline: 'VIP INVITATION',
            subheadline: 'Welcome — you have priority access to this event.',
            badge: 'VIP ACCESS',
            showBannerText: true,
            showButton: true,
            buttonLabel: 'CLAIM VIP ACCESS',
            buttonVariant: 'black',
            actionType: 'next-page',
            brandLogoUrl
          }
        }
      ];
    }

    const insertAt = vipFormPageIndex.value >= 0 ? vipFormPageIndex.value : firstCompanionPageIndex.value;
    pages.value.splice(insertAt, 0, {
      id: `page_vip_cover_${Date.now()}`,
      audience: 'vip',
      vipRole: 'cover',
      brand_id: base?.brand_id || '1',
      brand_slug: base?.brand_slug || 'atmos',
      title: 'VIP Cover',
      page_name: 'VIP Cover',
      is_custom_name: true,
      slug: 'vip-cover',
      description: 'Private cover page shown only via the VIP invite link',
      status: 'draft',
      current_version: 1,
      widget_tree: widgetTree,
      page_settings: {
        ...(base?.page_settings ? JSON.parse(JSON.stringify(base.page_settings)) : { seoTitle: 'VIP Access', seoDescription: '', theme: 'the-707-standard' }),
        seoTitle: 'VIP Access'
      },
      created_at: now,
      updated_at: now
    });
    pushHistory();
    return insertAt;
  }

  /** Creates a dedicated Custom VIP Registration Form page (cloning existing form fields when present). Returns its page index. */
  function ensureVipFormPage(): number {
    if (vipFormPageIndex.value >= 0) return vipFormPageIndex.value;
    const now = new Date().toISOString();
    const base = pages.value[0];
    const existingForm = pages.value.find(
      p => !isCompanionPage(p) && p.audience !== 'vip' && (p.widget_tree || []).some(w => w.type === 'RegistrationForm' || w.type === 'RaffleForm')
    );

    let widgetTree: WidgetItem[];
    if (existingForm) {
      widgetTree = cloneWidgetTreeFresh(existingForm.widget_tree || [], 'vipform');
      const formW = widgetTree.find(w => w.type === 'RegistrationForm' || w.type === 'RaffleForm');
      if (formW?.props) {
        formW.props.title = 'VIP REGISTRATION';
        formW.props.heading = 'VIP REGISTRATION';
        formW.props.subtitle = 'Confirm your details below to receive your VIP pass.';
      }
      const cta = widgetTree.find(w => w.type === 'ActionButton');
      if (cta?.props) {
        if (cta.props.targetPageId) cta.props.targetPageId = '';
        if (cta.props.secondaryTargetPageId) cta.props.secondaryTargetPageId = '';
      }
    } else {
      const ts = Date.now();
      widgetTree = [
        {
          id: `registrationform_vipform_${ts}_0`,
          type: 'RegistrationForm',
          props: {
            title: 'VIP REGISTRATION',
            subtitle: 'Confirm your details below to receive your VIP pass.',
            fields: [
              { id: `vip_name_${ts}`, name: 'Full Name', type: 'text', required: true, value: '' },
              { id: `vip_wa_${ts}`, name: 'WhatsApp Number', type: 'tel', required: true, value: '' },
              { id: `vip_email_${ts}`, name: 'Email Address', type: 'email', required: false, value: '' }
            ]
          }
        },
        {
          id: `actionbutton_vipform_${ts}_1`,
          type: 'ActionButton',
          props: {
            label: 'GET MY VIP PASS',
            variant: 'black',
            positionMode: 'sticky-bottom',
            actionType: 'submit'
          }
        }
      ];
    }

    const insertAt = vipCoverPageIndex.value >= 0 ? vipCoverPageIndex.value + 1 : firstCompanionPageIndex.value;
    pages.value.splice(insertAt, 0, {
      id: `page_vip_form_${Date.now()}`,
      audience: 'vip',
      vipRole: 'form',
      brand_id: base?.brand_id || '1',
      brand_slug: base?.brand_slug || 'atmos',
      title: 'VIP Registration',
      page_name: 'VIP Registration',
      is_custom_name: true,
      slug: 'vip-registration',
      description: 'Private registration form shown only via the VIP invite link',
      status: 'draft',
      current_version: 1,
      widget_tree: widgetTree,
      page_settings: {
        ...(base?.page_settings ? JSON.parse(JSON.stringify(base.page_settings)) : { seoTitle: 'VIP Registration', seoDescription: '', theme: 'the-707-standard' }),
        seoTitle: 'VIP Registration'
      },
      created_at: now,
      updated_at: now
    });
    pushHistory();
    return insertAt;
  }

  /** Removes a Custom VIP override page ('cover' or 'form'). */
  function removeVipPage(role: 'cover' | 'form'): boolean {
    if (isReadOnlyViewer.value) return false;
    const idx = pages.value.findIndex(p => p.audience === 'vip' && p.vipRole === role);
    if (idx < 0) return false;
    pages.value.splice(idx, 1);
    if (activePageIndex.value >= pages.value.length) {
      activePageIndex.value = Math.max(0, pages.value.length - 1);
    } else if (activePageIndex.value > idx) {
      activePageIndex.value = Math.max(0, activePageIndex.value - 1);
    }
    pushHistory();
    return true;
  }

  /** First companion page index (Ticket PDF or Guest Email) — funnel pages always live before this index. */
  const firstCompanionPageIndex = computed(() => {
    const idx = pages.value.findIndex(p => isCompanionPage(p));
    return idx >= 0 ? idx : pages.value.length;
  });

  /**
   * Adds the Ticket page when the campaign gets a Ticket Summary. It sits after
   * every funnel page (and before Email if present) and is never shown to guests as a step.
   * Returns true when a page was created.
   */
  function ensureTicketPage(): boolean {
    if (ticketPageIndex.value >= 0) return false;
    const now = new Date().toISOString();
    const base = pages.value[0];
    const insertAt = emailPageIndex.value >= 0 ? emailPageIndex.value : pages.value.length;
    pages.value.splice(insertAt, 0, {
      id: `page_ticket_${Date.now()}`,
      kind: 'ticket',
      brand_id: base?.brand_id || '1',
      brand_slug: base?.brand_slug || 'atmos',
      title: 'Ticket',
      page_name: 'Ticket (PDF)',
      slug: 'ticket',
      description: 'Design of the downloadable PDF ticket',
      status: 'draft',
      current_version: 1,
      widget_tree: defaultTicketWidgets().map((w, i) => ({ id: `${w.type.toLowerCase()}_${Date.now()}_${i}`, type: w.type, props: w.props })),
      page_settings: {
        seoTitle: 'Ticket',
        seoDescription: '',
        theme: 'the-707-standard',
        ticketDesign: { ...DEFAULT_TICKET_DESIGN }
      },
      created_at: now,
      updated_at: now
    });
    if (!isPagesOpen.value) {
      centerCanvasOnPage(activePageIndex.value);
    }
    return true;
  }

  function addTicketPage() {
    if (isReadOnlyViewer.value) return;
    const created = ensureTicketPage();
    const idx = ticketPageIndex.value;
    if (idx >= 0) {
      focusPage(idx);
      openTicketSidebar();
      if (created) {
        pushHistory();
        showToast('Ticket (PDF) page added — customize your downloadable boarding pass.');
      }
    }
  }

  function removeTicketPage() {
    if (isReadOnlyViewer.value) return;
    const idx = ticketPageIndex.value;
    if (idx < 0) return;
    pages.value.splice(idx, 1);
    isTicketSidebarOpen.value = false;
    if (activePageIndex.value >= pages.value.length) {
      activePageIndex.value = Math.max(0, pages.value.length - 1);
    }
    if (!isPagesOpen.value) {
      centerCanvasOnPage(activePageIndex.value);
    }
    pushHistory();
    showToast('Removed Ticket (PDF) page.');
  }

  function updateTicketDesign(patch: Partial<TicketDesignConfig>) {
    if (isReadOnlyViewer.value) return;
    const idx = ticketPageIndex.value;
    if (idx < 0) return;
    const page = pages.value[idx];
    const curr = resolveTicketDesignConfig(page);
    if (!page.page_settings) {
      page.page_settings = { seoTitle: 'Ticket', seoDescription: '', theme: 'the-707-standard' };
    }
    page.page_settings = {
      ...page.page_settings,
      ticketDesign: {
        ...curr,
        ...patch
      }
    };
    page.updated_at = new Date().toISOString();
    pushHistory();
  }

  /**
   * Ensures the campaign has a structured Guest Email design page at the end of the strip.
   * Returns true when a new email page was created.
   */
  function ensureEmailPage(): boolean {
    if (emailPageIndex.value >= 0) return false;
    const base = pages.value[0];
    const created = defaultEmailPage({
      brand_id: base?.brand_id || '1',
      brand_slug: base?.brand_slug || 'atmos',
      slug: 'email'
    });
    pages.value.push(created);
    if (!isPagesOpen.value) {
      centerCanvasOnPage(activePageIndex.value);
    }
    return true;
  }

  function addEmailPage() {
    if (isReadOnlyViewer.value) return;
    const created = ensureEmailPage();
    const idx = emailPageIndex.value;
    if (idx >= 0) {
      focusPage(idx);
      openEmailSidebar();
      if (created) {
        pushHistory();
        showToast('Guest Email page added — customize your confirmation email.');
      }
    }
  }

  function removeEmailPage() {
    if (isReadOnlyViewer.value) return;
    const idx = emailPageIndex.value;
    if (idx < 0) return;
    pages.value.splice(idx, 1);
    isEmailSidebarOpen.value = false;
    if (activePageIndex.value >= pages.value.length) {
      activePageIndex.value = Math.max(0, pages.value.length - 1);
    }
    if (!isPagesOpen.value) {
      centerCanvasOnPage(activePageIndex.value);
    }
    pushHistory();
    showToast('Removed Guest Email page.');
  }

  function setActiveEmailVariant(variant: EmailTemplateVariantKey) {
    const idx = emailPageIndex.value;
    if (idx < 0) return;
    const page = pages.value[idx];
    const curr = resolveEmailDesign(page);
    if (curr.activeVariant === variant) return;
    if (!page.page_settings) {
      page.page_settings = { seoTitle: 'Guest Email', seoDescription: '', theme: 'the-707-standard' };
    }
    page.page_settings = {
      ...page.page_settings,
      emailDesign: {
        ...curr,
        activeVariant: variant
      }
    };
  }

  function updateEmailTemplate(variant: EmailTemplateVariantKey, patch: Partial<EmailTemplateDesign>) {
    if (isReadOnlyViewer.value) return;
    const idx = emailPageIndex.value;
    if (idx < 0) return;
    const page = pages.value[idx];
    const curr = resolveEmailDesign(page);
    if (!page.page_settings) {
      page.page_settings = { seoTitle: 'Guest Email', seoDescription: '', theme: 'the-707-standard' };
    }
    page.page_settings = {
      ...page.page_settings,
      emailDesign: {
        ...curr,
        activeVariant: variant,
        [variant]: {
          ...curr[variant],
          ...patch
        }
      }
    };
    page.updated_at = new Date().toISOString();
    pushHistory();
  }

  /**
   * Preserves root campaign metadata (public slug, campaignGoal, eventConfig,
   * backNavigationMode, ignoredAuditIssueIds) on pages[0] whenever Page 1 changes
   * via page reordering, inserting before Page 1, or deleting Page 1.
   */
  function transferRootCampaignMetadata(oldRoot: ActivationPage | undefined, newRoot: ActivationPage | undefined) {
    if (!oldRoot || !newRoot || oldRoot === newRoot) return;
    const rootSlug = oldRoot.slug;
    const oldSettings = oldRoot.page_settings || ({} as any);
    newRoot.page_settings = {
      ...(newRoot.page_settings || { seoTitle: newRoot.page_name || 'Page 1', seoDescription: '', theme: 'the-707-standard' }),
      ...(oldSettings.campaignGoal !== undefined ? { campaignGoal: oldSettings.campaignGoal } : {}),
      ...(oldSettings.eventConfig !== undefined ? { eventConfig: JSON.parse(JSON.stringify(oldSettings.eventConfig)) } : {}),
      ...(oldSettings.backNavigationMode !== undefined ? { backNavigationMode: oldSettings.backNavigationMode } : {}),
      ...(oldSettings.headerLogoMode !== undefined ? { headerLogoMode: oldSettings.headerLogoMode } : {}),
      ...(oldSettings.ignoredAuditIssueIds !== undefined ? { ignoredAuditIssueIds: [...oldSettings.ignoredAuditIssueIds] } : {})
    };
    if (rootSlug) {
      newRoot.slug = rootSlug;
      const oldIdx = pages.value.indexOf(oldRoot);
      if (oldIdx > 0 && oldRoot.slug === rootSlug) {
        oldRoot.slug = `page-${oldIdx + 1}`;
      }
    }
    newRoot.updated_at = new Date().toISOString();
  }

  function insertPageAt(targetIndex: number): ActivationPage {
    const maxInsert = ticketPageIndex.value >= 0 ? ticketPageIndex.value : pages.value.length;
    const insertAt = Math.max(0, Math.min(targetIndex, maxInsert));
    const pageNumber = maxInsert + 1;
    const oldRoot = pages.value[0];
    const newPage: ActivationPage = {
      id: `page_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      brand_id: currentPage.value?.brand_id || '1',
      brand_slug: currentPage.value?.brand_slug || 'atmos',
      title: '',
      page_name: '',
      is_custom_name: false,
      slug: `page-${pageNumber}`,
      description: `Page ${insertAt + 1} of campaign activation`,
      status: 'draft',
      current_version: 1,
      widget_tree: [],
      page_settings: {
        seoTitle: `Page ${insertAt + 1}`,
        seoDescription: '',
        theme: 'the-707-standard',
        ...(oldRoot?.page_settings?.headerLogoMode ? { headerLogoMode: oldRoot.page_settings.headerLogoMode } : {})
      },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    syncPageName(newPage, insertAt);
    pages.value.splice(insertAt, 0, newPage);
    if (insertAt === 0 && oldRoot) {
      transferRootCampaignMetadata(oldRoot, pages.value[0]);
    }
    activePageIndex.value = insertAt;
    selectedWidgetId.value = null;
    if (!isPagesOpen.value) {
      centerCanvasOnPage(activePageIndex.value);
    }
    pushHistory();
    return newPage;
  }

  function addPage() {
    const insertAt = firstCompanionPageIndex.value;
    return insertPageAt(insertAt);
  }

  function movePage(fromIndex: number, toIndex: number) {
    if (isReadOnlyViewer.value) return;
    const maxFunnelIdx = firstCompanionPageIndex.value - 1;
    if (fromIndex < 0 || fromIndex > maxFunnelIdx) return;
    const clampedTo = Math.max(0, Math.min(toIndex, maxFunnelIdx));
    if (fromIndex === clampedTo) return;
    if (isCompanionPage(pages.value[fromIndex])) return;

    const oldRoot = pages.value[0];

    const [moved] = pages.value.splice(fromIndex, 1);
    pages.value.splice(clampedTo, 0, moved);

    if (pages.value[0] !== oldRoot) {
      transferRootCampaignMetadata(oldRoot, pages.value[0]);
    }
    pages.value.forEach((p, idx) => syncPageName(p, idx));

    activePageIndex.value = clampedTo;
    if (!isPagesOpen.value) {
      centerCanvasOnPage(activePageIndex.value);
    }
    pushHistory();
    const label = moved.page_name || inferPageName(moved, clampedTo);
    showToast(`Moved “${label}” to Page ${clampedTo + 1}.`);
  }

  function removePage(index: number) {
    if (isReadOnlyViewer.value) return;
    if (pages.value.length <= 1) return;
    const oldRoot = pages.value[0];
    pages.value.splice(index, 1);
    if (index === 0 && pages.value[0]) {
      transferRootCampaignMetadata(oldRoot, pages.value[0]);
    }
    pages.value.forEach((p, idx) => syncPageName(p, idx));
    if (activePageIndex.value >= pages.value.length) {
      activePageIndex.value = pages.value.length - 1;
    }
    if (!isPagesOpen.value) {
      centerCanvasOnPage(activePageIndex.value);
    }
    pushHistory();
  }

  function duplicatePage(index: number) {
    const source = pages.value[index];
    if (!source) return;
    if (source.kind === 'ticket') {
      showToast('A campaign has one Ticket page.');
      return;
    }
    if (source.kind === 'email') {
      showToast('A campaign has one Email page.');
      return;
    }
    const newPageNumber = pages.value.length + 1;
    const clonedPage: ActivationPage = {
      id: `page_${Date.now()}`,
      brand_id: source.brand_id,
      brand_slug: source.brand_slug,
      title: `Page ${newPageNumber}: ${source.page_name || inferPageName(source, index)} (Copy)`,
      page_name: `${source.page_name || inferPageName(source, index)} (Copy)`,
      is_custom_name: true,
      slug: `page-${newPageNumber}`,
      description: source.description,
      status: 'draft',
      current_version: 1,
      widget_tree: JSON.parse(JSON.stringify(source.widget_tree)),
      page_settings: JSON.parse(JSON.stringify(source.page_settings)),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    pages.value.splice(index + 1, 0, clonedPage);
    activePageIndex.value = index + 1;
    if (!isPagesOpen.value) {
      centerCanvasOnPage(activePageIndex.value);
    }
    pushHistory();
  }

  function cleanupEmptyTextWidgets(_exceptId?: string) {
    // Retain unedited/empty TextBanner widgets when deselecting or leaving them
  }

  function selectWidget(id: string | null) {
    cleanupEmptyTextWidgets(id || undefined);
    if (id !== selectedWidgetId.value) {
      isHeroFreeDragActive.value = false;
    }
    selectedWidgetId.value = id;

    // Auto-focus & smoothly center the canvas onto the page that owns the clicked widget
    if (id) {
      const ownerIndex = pages.value.findIndex((p) =>
        (p.widget_tree || []).some((w) => w.id === id)
      );
      if (ownerIndex >= 0) {
        if (activePageIndex.value !== ownerIndex) {
          activePageIndex.value = ownerIndex;
        }
        if (!isPagesOpen.value && !isPreviewMode.value) {
          centerCanvasOnPage(ownerIndex);
        }
      }
    }
  }

  function setDraggedWidget(type: WidgetType, customProps?: Record<string, any>, label?: string) {
    draggedWidget.value = { type, customProps, label };
  }

  /**
   * Keeps newly-added HeroDrop ratios safe for the target page:
   * - Ticket pages follow content height, so screen-sized ratios collapse to 16:9.
   * - Content pages that already hold non-cover widgets (forms, choices, passes, etc.)
   *   must never receive 'Dynamic Fit', which is a 1-screen cover-only layout and would
   *   otherwise become an invisible phantom banner.
   */
  function ticketSafeProps(type: WidgetType, props: Record<string, any>): Record<string, any> {
    if (type !== 'HeroDrop') return props;
    if (currentPage.value?.kind === 'ticket') {
      const screenRatios = ['Full screen landing page', 'Dynamic Fit', 'Buttons'];
      if (!props.ratio || screenRatios.includes(props.ratio)) {
        return { ...props, ratio: '16:9', isCtaEnabled: false, buttonText: '' };
      }
      return props;
    }
    if (props.ratio === 'Dynamic Fit') {
      const existingTree = (currentPage.value?.widget_tree || []).filter(w => !w.isHidden);
      const hasNonDynamicFitWidgets = existingTree.some(
        w => w.type !== 'TextBanner' && w.type !== 'ActionButton' && w.type !== 'ModalOverlay'
      );
      if (hasNonDynamicFitWidgets) {
        return { ...props, ratio: '16:9' };
      }
    }
    return props;
  }

  function addWidget(type: WidgetType, index?: number, customProps?: Record<string, any>) {
    const newId = `${type.toLowerCase()}_${Date.now()}`;
    let defaultProps: Record<string, any> = {};

    switch (type) {
      case 'HeroDrop':
        defaultProps = {
          title: '',
          headline: '',
          subtitle: '',
          subheadline: '',
          badge: '',
          imageUrl: '',
          isSolidSpace: true,
          ratio: 'Full screen landing page',
          mediaFit: 'Fill the screen',
          showBannerText: false,
          layoutMode: 'single',
          dualOrientation: 'horizontal',
          buttonText: '',
          isCtaEnabled: false,
          secondaryLabel: 'NO',
          secondaryVariant: 'white',
          secondaryActionType: 'modal',
          secondaryUrl: '',
          secondaryOpenInNewTab: true,
          showIcon: false,
          isOverlayEnabled: false,
          overlayOpacity: 50,
          isBrandLogoEnabled: false,
          brandLogoUrl: '',
          brandLogoAlign: 'left',
          brandLogoHeight: 48,
          brandLogoVerticalPosition: 16
        };
        break;
      case 'CountdownTimer':
        defaultProps = {
          label: 'RAFFLE CLOSES IN',
          targetDate: new Date(Date.now() + 86400000 * 3).toISOString(),
          expiredText: 'RAFFLE CLOSED'
        };
        break;
      case 'RaffleForm': {
        const ts = Date.now();
        defaultProps = {
          title: 'ENTER RAFFLE',
          subtitle: 'One entry per verified guest.',
          heading: 'ENTER RAFFLE',
          subheading: 'One entry per verified guest.',
          titleTypographyStyle: 'heading-3',
          typographyStyle: 'heading-3',
          showSizePicker: true,
          sizeLabel: 'Select Size',
          sizeSystem: 'US Mens',
          sizeRequired: true,
          sizes: ['7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '12'],
          fields: [
            { id: `fld_name_${ts}`, name: 'Full Name', placeholder: 'Full Name*', type: 'text', required: true, value: '' },
            { id: `fld_email_${ts + 1}`, name: 'Email Address', placeholder: 'Email Address*', type: 'email', required: true, value: '' },
            { id: `fld_wa_${ts + 2}`, name: 'WhatsApp Number', placeholder: 'WhatsApp Number*', type: 'tel', countryCode: '+62', required: true, value: '' }
          ]
        };
        break;
      }
      case 'RsvpForm':
        defaultProps = {
          heading: 'CONFIRM ATTENDANCE',
          subheading: 'Limited to 150 passes',
          sessions: [
            { label: 'Session A: 18:00 - 20:00', remaining: 24 },
            { label: 'Session B: 20:00 - 22:00', remaining: 18 }
          ],
          includePlusOne: true,
          ctaLabel: 'CLAIM PASS'
        };
        break;
      case 'RulesAccordion':
        defaultProps = {
          title: 'TERMS & CONDITIONS',
          items: [
            { title: 'Eligibility', content: 'Open to Indonesian residents with valid KTP/ID.' },
            { title: 'Winning Notification', content: 'Winners will receive WhatsApp and Email confirmation.' }
          ]
        };
        break;
      case 'LocationCard':
        defaultProps = {
          venueName: '707 Space Jakarta',
          address: 'Jl. Kemang Raya No. 707, Jakarta Selatan',
          googleMapsUrl: 'https://maps.google.com'
        };
        break;
      case 'TextBanner':
        defaultProps = {
          text: '',
          placeholder: 'WRITE YOUR TEXT HERE',
          typographyStyle: 'headline-1',
          fontSize: '32px',
          fontWeight: 'medium',
          textAlign: 'left',
          color: '#000000'
        };
        break;
      case 'ActionButton':
        defaultProps = {
          layoutMode: 'single', // 'single' | 'dual'
          dualOrientation: 'horizontal', // 'horizontal' (left-right) | 'vertical' (top-bottom)
          label: 'YES',
          variant: 'black',
          actionType: 'submit',
          url: '',
          openInNewTab: false,
          secondaryLabel: 'NO',
          secondaryVariant: 'white',
          secondaryActionType: 'modal',
          secondaryUrl: '',
          secondaryOpenInNewTab: true,
          secondaryShowIcon: false,
          secondaryIconName: 'arrow-right',
          modalType: 'center',
          positionMode: 'in-flow',
          stickyScope: 'current',
          stickyPageIds: [currentPage.value.id],
          backdropStyle: 'glass',
          showIcon: false,
          iconName: 'arrow-right',
          iconPosition: 'leading',
          height: 48,
          disabled: false
        };
        break;
      case 'MultipleChoice':
        defaultProps = {
          title: 'SELECT ARRIVALS',
          subtitle: 'Choose your preferred attendance day below.',
          variant: 'detailed-card',
          titleTypographyStyle: 'heading-3',
          typographyStyle: 'heading-3',
          optionTypographyStyle: 'body-text-medium',
          allowMultiple: true,
          required: false,
          limitPlaces: false,
          waitlistEnabled: true,
          globalSlotsCapacity: '',
          selectedValues: [],
          options: [
            {
              id: 'opt_1',
              label: 'Pass Option 1',
              sublabel: '24 Oct 2026',
              description: 'Access to activation area and special event lounge'
            },
            {
              id: 'opt_2',
              label: 'Pass Option 2',
              sublabel: '25 Oct 2026',
              description: 'Access to activation area and special event lounge'
            }
          ]
        };
        break;
      case 'RegistrationForm':
        defaultProps = {
          title: 'REGISTRATION FORM',
          subtitle: 'Fill in your details below to register.',
          titleTypographyStyle: 'heading-3',
          typographyStyle: 'heading-3',
          fields: [
            { id: 'f_fn', name: 'First Name', placeholder: 'First Name*', type: 'text', required: true, value: '' },
            { id: 'f_ln', name: 'Last Name', placeholder: 'Last Name*', type: 'text', required: true, value: '' },
            { id: 'f_em', name: 'Email Address', placeholder: 'Email Address*', type: 'email', required: true, value: '' },
            { id: 'f_wa', name: 'WhatsApp Number', placeholder: 'WhatsApp Number*', type: 'tel', countryCode: '+62', required: true, value: '' },
            { id: 'f_ig', name: 'Instagram Handle', placeholder: 'Instagram Handle*', type: 'text', required: true, value: '' }
          ]
        };
        break;
      case 'DocumentUpload':
        defaultProps = {
          title: 'UPLOAD DOCUMENT',
          subtitle: 'Upload your file (PDF, PNG, JPG up to 10MB)',
          required: false,
          allowedCategories: ['documents', 'images'],
          allowedExtensions: ['.pdf', '.jpg', '.jpeg', '.png', '.webp'],
          maxSizeMb: 10,
          allowMultiple: false,
          maxFiles: 1,
          fieldName: 'document_upload',
          uploadedFiles: []
        };
        break;
      case 'AccessVerification':
        defaultProps = {
          title: 'VIP ACCESS VERIFICATION',
          subtitle: 'Enter your registered WhatsApp number to verify your invitation and continue.',
          titleTypographyStyle: 'heading-3',
          typographyStyle: 'heading-3',
          verifyField: 'phone',
          countryCode: '+62',
          placeholder: '812 1234 5678',
          showWhyWeNeedThis: true,
          whyWeNeedThisLabel: '',
          whyWeNeedThisBody: '',
          buttonLabel: 'VERIFY & CONTINUE',
          buttonVariant: 'black',
          variant: 'black',
          positionMode: 'sticky-bottom',
          targetPageId: ''
        };
        break;
      case 'TicketField':
        defaultProps = { fields: ['guestName'], align: 'left', logoColorMode: 'black' };
        break;
      case 'MenuCatalog':
        defaultProps = createDefaultMenuCatalogProps();
        break;
      case 'EngravingOrder':
        defaultProps = createDefaultEngravingOrderProps();
        break;
      case 'TimeSlotPicker':
        defaultProps = createDefaultTimeSlotPickerProps();
        break;
      case 'RulesBriefing':
        defaultProps = createDefaultRulesBriefingProps();
        break;
      case 'GuestEPass':
        defaultProps = {
          passMode: 'ticket',
          showBrandLogo: true,
          logoColorMode: 'black',
          showQrCode: true,
          heading: 'SUCCESS.\nYOUR PASS HAS\nBEEN SENT.',
          venue: 'PLAZA SENAYAN 4th FLOOR',
          guestType: 'Public',
          showFooterNotice: true,
          footerNoticeTitle: "DIDN'T RECEIVE THE EMAIL?",
          footerNoticeText: 'Check your spam folder or contact support',
          footerNoticeLinkWords: 'contact support',
          footerNoticeLinkUrl: '',
          isCtaEnabled: false,
          showButton: false,
          showStickyButton: false,
          buttonText: 'DOWNLOAD E-PASS',
          ctaLabel: 'DOWNLOAD E-PASS',
          buttonVariant: 'black',
          variant: 'black',
          actionType: 'download-pass',
          positionMode: 'sticky-bottom',
          ctaPositionMode: 'sticky-bottom',
          showIcon: false,
          iconName: 'ticket',
          validForFallback: [
            { id: 'opt_1', label: 'Pass Option 1', sublabel: '2 September 2026', description: 'Access to main floor & VIP lounge' },
            { id: 'opt_2', label: 'Pass Option 2', sublabel: '3 September 2026', description: 'Access to main floor & VIP lounge' }
          ]
        };
        break;
      case 'LiveQueuePass':
        defaultProps = {
          passMode: 'queue',
          showBrandLogo: true,
          logoColorMode: 'black',
          heading: 'SUCCESS.\nYOU ARE IN QUEUE.',
          sampleQueueNumber: 42,
          sampleCalledNumber: 23,
          samplePartySize: 2,
          previewState: 'green',
          venue: 'PLAZA SENAYAN 4th FLOOR',
          guestType: 'Public',
          showFooterNotice: true,
          footerNoticeTitle: "DIDN'T RECEIVE THE EMAIL?",
          footerNoticeText: 'Check your spam folder or contact support',
          footerNoticeLinkWords: 'contact support',
          footerNoticeLinkUrl: '',
          isCtaEnabled: false,
          showButton: false,
          showStickyButton: false,
          buttonText: 'DOWNLOAD E-PASS',
          ctaLabel: 'DOWNLOAD E-PASS',
          buttonVariant: 'black',
          variant: 'black',
          actionType: 'download-pass',
          positionMode: 'sticky-bottom',
          ctaPositionMode: 'sticky-bottom',
          showIcon: false,
          iconName: 'ticket',
          validForFallback: [
            { id: 'opt_1', label: 'Pass Option 1', sublabel: '2 September 2026', description: 'Access to main floor & VIP lounge' },
            { id: 'opt_2', label: 'Pass Option 2', sublabel: '3 September 2026', description: 'Access to main floor & VIP lounge' }
          ]
        };
        break;
      default:
        defaultProps = { text: 'Custom block content' };
    }

    const check = canAddWidget(type);
    if (!check.allowed) {
      if (check.reason) showToast(check.reason);
      return null as any;
    }

    const newWidget: WidgetItem = {
      id: newId,
      type,
      props: ticketSafeProps(type, { ...defaultProps, ...(customProps || {}) })
    };

    if (typeof index === 'number') {
      currentPage.value.widget_tree.splice(index, 0, newWidget);
    } else {
      currentPage.value.widget_tree.push(newWidget);
    }

    selectedWidgetId.value = newId;
    pushHistory();

    // Auto open corresponding sidebar when widget is added
    if (type === 'HeroDrop') {
      openMediaSidebar(newWidget.props.ratio);
    } else if (type === 'TextBanner') {
      openTextSidebar();
    } else if (type === 'ActionButton') {
      openButtonSidebar();
    } else if (type === 'MultipleChoice') {
      openChoiceSidebar();
    } else if (type === 'RegistrationForm' || type === 'RaffleForm') {
      openFormSidebar();
    } else if (type === 'DocumentUpload') {
      openDocumentSidebar();
    } else if (type === 'AccessVerification') {
      openVerificationSidebar();
    } else if (type === 'MenuCatalog') {
      openMenuCatalogSidebar();
    } else if (type === 'EngravingOrder') {
      openEngravingSidebar();
    } else if (type === 'TimeSlotPicker') {
      openTimeSlotSidebar();
    } else if (type === 'RulesBriefing') {
      openRulesBriefingSidebar();
    } else if (type === 'ModalOverlay') {
      openModalSidebar();
    } else if (type === 'GuestEPass' || type === 'LiveQueuePass') {
      openEPassSidebar();
      if (ensureTicketPage()) showToast('A Ticket page was added at the end — design the downloadable PDF ticket there.', 5000);
    } else if (type === 'TicketField') {
      openTicketSidebar();
    } else {
      openWidgetSidebar();
    }

    syncPageName(currentPage.value, activePageIndex.value);
    return newWidget;
  }

  function duplicateWidget(id: string) {
    const index = currentPage.value.widget_tree.findIndex(w => w.id === id);
    if (index === -1) return;
    const source = currentPage.value.widget_tree[index];
    const check = canAddWidget(source.type);
    if (!check.allowed) {
      if (check.reason) showToast(check.reason);
      return;
    }
    const newId = `${source.type.toLowerCase()}_${Date.now()}`;
    const clonedWidget: WidgetItem = {
      id: newId,
      type: source.type,
      props: JSON.parse(JSON.stringify(source.props))
    };
    currentPage.value.widget_tree.splice(index + 1, 0, clonedWidget);
    selectedWidgetId.value = newId;
    pushHistory();
    syncPageName(currentPage.value, activePageIndex.value);
  }

  function removeWidget(id: string) {
    const wasSelected = selectedWidgetId.value === id;
    currentPage.value.widget_tree = currentPage.value.widget_tree.filter(w => w.id !== id);
    if (wasSelected) {
      selectedWidgetId.value = currentPage.value.widget_tree[0]?.id || null;
      // Auto close sidebar modal if user removed the widget from canvas
      isWidgetSidebarOpen.value = false;
      isMediaSidebarOpen.value = false;
      isTextSidebarOpen.value = false;
      isButtonSidebarOpen.value = false;
      isChoiceSidebarOpen.value = false;
      isFormSidebarOpen.value = false;
      isModalSidebarOpen.value = false;
      isEPassSidebarOpen.value = false;
      isMediaGalleryOpen.value = false;
    }
    if (currentPage.value.widget_tree.length === 0) {
      selectedWidgetId.value = null;
      closeAllSidebars();
    }
    pushHistory();
    syncPageName(currentPage.value, activePageIndex.value);
  }

  function moveWidget(fromIndex: number, toIndex: number) {
    if (toIndex < 0 || toIndex >= currentPage.value.widget_tree.length) return;
    const item = currentPage.value.widget_tree.splice(fromIndex, 1)[0];
    currentPage.value.widget_tree.splice(toIndex, 0, item);
    pushHistory();
  }

  function moveWidgetOnPage(pageIndex: number, fromIndex: number, toIndex: number) {
    if (isReadOnlyViewer.value) return;
    const page = pages.value[pageIndex];
    if (!page) return;
    if (fromIndex < 0 || fromIndex >= page.widget_tree.length) return;
    const clampedTo = Math.max(0, Math.min(toIndex, page.widget_tree.length - 1));
    if (fromIndex === clampedTo) return;
    const [item] = page.widget_tree.splice(fromIndex, 1);
    page.widget_tree.splice(clampedTo, 0, item);
    page.updated_at = new Date().toISOString();
    pushHistory();
  }

  function toggleWidgetVisibility(pageIndex: number, widgetId: string) {
    if (isReadOnlyViewer.value) return;
    const page = pages.value[pageIndex];
    if (!page) return;
    const widget = page.widget_tree.find(w => w.id === widgetId);
    if (!widget) return;
    widget.isHidden = !widget.isHidden;
    if (widget.isHidden && selectedWidgetId.value === widgetId) {
      selectedWidgetId.value = null;
    }
    page.updated_at = new Date().toISOString();
    syncPageName(page, pageIndex);
    pushHistory();
  }

  function duplicateWidgetOnPage(pageIndex: number, widgetId: string) {
    if (isReadOnlyViewer.value) return;
    const page = pages.value[pageIndex];
    if (!page) return;
    const idx = page.widget_tree.findIndex(w => w.id === widgetId);
    if (idx < 0) return;
    const source = page.widget_tree[idx];
    const check = canAddWidget(source.type, page);
    if (!check.allowed) {
      if (check.reason) showToast(check.reason);
      return;
    }
    const newId = `${source.type.toLowerCase()}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const cloned: WidgetItem = {
      ...JSON.parse(JSON.stringify(source)),
      id: newId
    };
    page.widget_tree.splice(idx + 1, 0, cloned);
    activePageIndex.value = pageIndex;
    selectedWidgetId.value = newId;
    page.updated_at = new Date().toISOString();
    pushHistory();
  }

  function removeWidgetOnPage(pageIndex: number, widgetId: string) {
    if (isReadOnlyViewer.value) return;
    const page = pages.value[pageIndex];
    if (!page) return;
    const idx = page.widget_tree.findIndex(w => w.id === widgetId);
    if (idx < 0) return;
    page.widget_tree.splice(idx, 1);
    if (selectedWidgetId.value === widgetId) {
      selectedWidgetId.value = null;
    }
    page.updated_at = new Date().toISOString();
    syncPageName(page, pageIndex);
    pushHistory();
  }

  const widgetClipboard = ref<WidgetItem | null>(null);

  function copyWidget(id?: string) {
    const targetId = id || selectedWidgetId.value;
    if (!targetId) return;
    for (const page of pages.value) {
      const found = page.widget_tree.find(w => w.id === targetId);
      if (found) {
        widgetClipboard.value = JSON.parse(JSON.stringify(found));
        showToast(`Copied ${found.type} to clipboard`);
        return;
      }
    }
  }

  function cutWidget(id?: string) {
    const targetId = id || selectedWidgetId.value;
    if (!targetId) return;
    for (const page of pages.value) {
      const idx = page.widget_tree.findIndex(w => w.id === targetId);
      if (idx !== -1) {
        const found = page.widget_tree[idx];
        widgetClipboard.value = JSON.parse(JSON.stringify(found));
        page.widget_tree.splice(idx, 1);
        if (selectedWidgetId.value === targetId) {
          selectedWidgetId.value = page.widget_tree[0]?.id || null;
        }
        pushHistory();
        showToast(`Cut ${found.type}`);
        return;
      }
    }
  }

  function pasteWidget(targetPageIndex?: number) {
    if (!widgetClipboard.value) {
      showToast('Clipboard is empty');
      return;
    }
    const pIdx = targetPageIndex ?? activePageIndex.value;
    const targetPage = pages.value[pIdx];
    if (!targetPage) return;

    const source = widgetClipboard.value;
    const check = canAddWidget(source.type, targetPage);
    if (!check.allowed) {
      if (check.reason) showToast(check.reason);
      return;
    }

    const newId = `${source.type.toLowerCase()}_${Date.now()}`;
    const clonedWidget: WidgetItem = {
      id: newId,
      type: source.type,
      props: JSON.parse(JSON.stringify(source.props))
    };
    targetPage.widget_tree.push(clonedWidget);
    activePageIndex.value = pIdx;
    selectedWidgetId.value = newId;
    syncPageName(targetPage, pIdx);
    pushHistory();
    showToast(`Pasted onto Page ${pIdx + 1}`);
  }

  function moveWidgetToPage(widgetId: string, targetPageIndex: number, targetWidgetIndex?: number) {
    if (isReadOnlyViewer.value) return;
    if (targetPageIndex < 0 || targetPageIndex >= pages.value.length) return;
    let foundWidget: WidgetItem | null = null;
    let sourcePageIdx = -1;
    let sourceWidgetIdx = -1;

    for (let i = 0; i < pages.value.length; i++) {
      const wIdx = pages.value[i].widget_tree.findIndex(w => w.id === widgetId);
      if (wIdx !== -1) {
        foundWidget = pages.value[i].widget_tree.splice(wIdx, 1)[0];
        sourcePageIdx = i;
        sourceWidgetIdx = wIdx;
        break;
      }
    }

    if (!foundWidget) return;
    const targetPage = pages.value[targetPageIndex];
    if (sourcePageIdx === targetPageIndex) {
      const insertAt =
        typeof targetWidgetIndex === 'number'
          ? Math.max(0, Math.min(targetWidgetIndex, targetPage.widget_tree.length))
          : targetPage.widget_tree.length;
      targetPage.widget_tree.splice(insertAt, 0, foundWidget);
      if (insertAt !== sourceWidgetIdx) {
        targetPage.updated_at = new Date().toISOString();
        pushHistory();
      }
      return;
    }

    // Prevent dragging funnel widgets into Guest Email or non-ticket widgets into Ticket PDF page
    if (targetPage.kind === 'email') {
      pages.value[sourcePageIdx].widget_tree.splice(sourceWidgetIdx, 0, foundWidget);
      showToast('Guest Email uses the structured Email Design inspector.');
      return;
    }
    if (targetPage.kind === 'ticket' && foundWidget.type !== 'TicketField' && foundWidget.type !== 'HeroDrop' && foundWidget.type !== 'TextBanner') {
      pages.value[sourcePageIdx].widget_tree.splice(sourceWidgetIdx, 0, foundWidget);
      showToast('That block cannot be placed on the PDF Ticket layout.');
      return;
    }
    const moveCheck = canAddWidget(foundWidget.type, targetPage);
    if (!moveCheck.allowed) {
      pages.value[sourcePageIdx].widget_tree.splice(sourceWidgetIdx, 0, foundWidget);
      if (moveCheck.reason) showToast(moveCheck.reason);
      return;
    }

    const insertAt =
      typeof targetWidgetIndex === 'number'
        ? Math.max(0, Math.min(targetWidgetIndex, targetPage.widget_tree.length))
        : targetPage.widget_tree.length;
    targetPage.widget_tree.splice(insertAt, 0, foundWidget);
    targetPage.updated_at = new Date().toISOString();
    pages.value[sourcePageIdx].updated_at = new Date().toISOString();
    syncPageName(pages.value[sourcePageIdx], sourcePageIdx);
    syncPageName(targetPage, targetPageIndex);
    activePageIndex.value = targetPageIndex;
    selectedWidgetId.value = widgetId;
    pushHistory();
    showToast(`Moved to Page ${targetPageIndex + 1}.`);
  }

  function updateWidgetProps(id: string, newProps: Record<string, any>) {
    const widget = currentPage.value.widget_tree.find(w => w.id === id);
    if (widget) {
      const prevProps = widget.props || {};
      const routePropsChanged =
        ('targetPageId' in newProps && newProps.targetPageId !== prevProps.targetPageId) ||
        ('ctaTargetPageId' in newProps && newProps.ctaTargetPageId !== prevProps.ctaTargetPageId) ||
        ('secondaryTargetPageId' in newProps && newProps.secondaryTargetPageId !== prevProps.secondaryTargetPageId) ||
        (widget.type === 'MultipleChoice' && Array.isArray(newProps.options) &&
          JSON.stringify((newProps.options || []).map((o: any) => [o?.id, o?.routeAction, o?.routeTargetPageId])) !==
          JSON.stringify((prevProps.options || []).map((o: any) => [o?.id, o?.routeAction, o?.routeTargetPageId])));

      widget.props = { ...prevProps, ...newProps };
      syncPageName(currentPage.value, activePageIndex.value);
      if (routePropsChanged) {
        syncCanvasPageOrderToFlow();
      }
      pushHistory();
    }
  }

  function updateWidgetPropsOnPage(
    pageIndex: number,
    widgetId: string,
    newProps: Record<string, any>,
    opts: { syncFlowOrder?: boolean } = {}
  ) {
    if (isReadOnlyViewer.value) return;
    const page = pages.value[pageIndex];
    if (!page) return;
    const widget = page.widget_tree.find(w => w.id === widgetId);
    if (!widget) return;
    widget.props = { ...widget.props, ...newProps };
    page.updated_at = new Date().toISOString();
    syncPageName(page, pageIndex);
    if (opts.syncFlowOrder) {
      syncCanvasPageOrderToFlow();
    }
    pushHistory();
  }

  function renamePage(pageIndex: number, rawName: string) {
    if (isReadOnlyViewer.value) return;
    const page = pages.value[pageIndex];
    if (!page) return;
    const cleaned = String(rawName || '').trim();
    const nextName = cleaned || inferPageName(page, pageIndex);
    const nextIsCustom = Boolean(cleaned);
    if (page.page_name === nextName && page.title === `Page ${pageIndex + 1}: ${nextName}` && page.is_custom_name === nextIsCustom) return;
    page.page_name = nextName;
    page.is_custom_name = nextIsCustom;
    page.title = `Page ${pageIndex + 1}: ${nextName}`;
    page.updated_at = new Date().toISOString();
    pushHistory();
  }

  /**
   * Reorders `pages.value` (the Design Canvas left-to-right artboard order)
   * to match the visual flow-graph order from Review & Submit / Pages Overview
   * (reachable pages in BFS column/row order, then any unlinked funnel pages,
   * with companion Ticket/Email pages always kept at the end).
   */
  function syncCanvasPageOrderToFlow(opts: { pushUndo?: boolean } = {}): boolean {
    if (pages.value.length <= 1) return false;
    const layout = buildPageFlowLayout(pages.value);
    const funnelNodes = layout.nodes.filter(n => !n.isTicket && !n.isEmail);
    if (funnelNodes.length <= 1) return false;

    const reachable = funnelNodes
      .filter(n => !n.isOrphan)
      .sort((a, b) => (a.col - b.col) || (a.row - b.row) || (a.pageIndex - b.pageIndex));
    const orphans = funnelNodes
      .filter(n => n.isOrphan)
      .sort((a, b) => a.pageIndex - b.pageIndex);

    const desiredFunnelIds = [...reachable, ...orphans].map(n => n.pageId);
    const currentFunnel = pages.value.filter(p => !isCompanionPage(p));
    const currentFunnelIds = currentFunnel.map(p => p.id);

    if (
      desiredFunnelIds.length !== currentFunnelIds.length ||
      desiredFunnelIds.every((id, i) => id === currentFunnelIds[i])
    ) {
      return false;
    }

    // Snapshot implicit "Next Page (auto)" neighbors before reordering so sequential links stay intact
    const implicitNextTargetByPageId = new Map<string, string>();
    for (let i = 0; i < pages.value.length; i++) {
      const p = pages.value[i];
      if (isCompanionPage(p)) continue;
      const next = pages.value[i + 1];
      if (next && !isCompanionPage(next)) {
        implicitNextTargetByPageId.set(p.id, next.id);
      }
    }

    const oldRoot = pages.value[0];
    const currentActivePageId = pages.value[activePageIndex.value]?.id;
    const byId = new Map(pages.value.map(p => [p.id, p]));
    const companions = pages.value.filter(p => isCompanionPage(p));
    const reorderedFunnel = desiredFunnelIds
      .map(id => byId.get(id))
      .filter((p): p is ActivationPage => Boolean(p));

    pages.value = [...reorderedFunnel, ...companions];

    if (pages.value[0] !== oldRoot) {
      transferRootCampaignMetadata(oldRoot, pages.value[0]);
    }

    // Preserve any implicit-next CTA whose sequential neighbor changed after reorder
    for (let i = 0; i < reorderedFunnel.length; i++) {
      const p = reorderedFunnel[i];
      const oldImplicitNext = implicitNextTargetByPageId.get(p.id);
      const newNeighbor = reorderedFunnel[i + 1]?.id;
      if (!oldImplicitNext || oldImplicitNext === newNeighbor) continue;
      for (const w of p.widget_tree || []) {
        if (w.isHidden) continue;
        const isCta =
          w.type === 'ActionButton' ||
          w.type === 'AccessVerification' ||
          w.type === 'EngravingOrder' ||
          w.type === 'RulesBriefing' ||
          (w.type === 'MenuCatalog' && w.props?.isCtaEnabled !== false && w.props?.showButton !== false && w.props?.showStickyButton !== false) ||
          (w.type === 'HeroDrop' && (w.props?.isCtaEnabled || w.props?.showButton));
        if (!isCta) continue;
        const action = (w.type === 'AccessVerification' || w.type === 'MenuCatalog' || w.type === 'RulesBriefing')
          ? 'submit'
          : (normalizeCtaAction(w.props?.actionType ?? w.props?.ctaActionType) || 'submit');
        const explicitTarget = String(w.props?.targetPageId || w.props?.ctaTargetPageId || '').trim();
        if (action === 'submit' && (!explicitTarget || explicitTarget === 'next')) {
          if (oldImplicitNext !== p.id && byId.has(oldImplicitNext)) {
            w.props = {
              ...w.props,
              targetPageId: oldImplicitNext,
              ...(w.type === 'HeroDrop' ? { ctaTargetPageId: oldImplicitNext } : {})
            };
          }
        }
        if (w.type === 'ActionButton' && w.props?.layoutMode === 'dual') {
          const secAction = normalizeCtaAction(w.props?.secondaryActionType) || 'modal';
          const explicitSecTarget = String(w.props?.secondaryTargetPageId || '').trim();
          if (secAction === 'submit' && (!explicitSecTarget || explicitSecTarget === 'next')) {
            if (oldImplicitNext !== p.id && byId.has(oldImplicitNext)) {
              w.props = {
                ...w.props,
                secondaryTargetPageId: oldImplicitNext
              };
            }
          }
        }
      }
    }

    if (currentActivePageId) {
      const nextActiveIdx = pages.value.findIndex(p => p.id === currentActivePageId);
      if (nextActiveIdx >= 0) {
        activePageIndex.value = nextActiveIdx;
      }
    }

    // Keep auto-generated "Page N" names fresh after reordering so Page 2 never says "Page 4"
    for (let i = 0; i < reorderedFunnel.length; i++) {
      const p = reorderedFunnel[i];
      const currentName = String(p.page_name || '').trim();
      if (!p.is_custom_name || /^Page \d+$/i.test(currentName)) {
        const nextName = inferPageName(p, i);
        if (nextName && nextName !== currentName) {
          p.page_name = nextName;
          p.title = nextName;
        }
      }
    }

    if (opts.pushUndo) {
      pushHistory();
    }
    return true;
  }

  function wireFlowPortToPage(
    port: {
      sourcePageId: string;
      sourceKind: 'primary' | 'secondary' | 'choice' | 'auto-cta' | 'ticket' | 'email';
      widgetId?: string;
      optionId?: string;
      label?: string;
    },
    targetPageId: string
  ): boolean {
    if (isReadOnlyViewer.value) return false;
    if (!targetPageId || port.sourcePageId === targetPageId || port.sourceKind === 'ticket') {
      return false;
    }
    const sourcePage = pages.value.find(p => p.id === port.sourcePageId);
    const targetIdx = pages.value.findIndex(p => p.id === targetPageId && p.kind !== 'ticket');
    if (!sourcePage || targetIdx < 0) return false;
    const targetPage = pages.value[targetIdx];
    const targetLabel = targetPage.page_name || targetPage.title || `Page ${targetIdx + 1}`;

    if (port.sourceKind === 'auto-cta') {
      const existingBuiltInCta = sourcePage.widget_tree.find(
        w => !w.isHidden && (w.type === 'AccessVerification' || w.type === 'MenuCatalog' || w.type === 'EngravingOrder' || w.type === 'RulesBriefing')
      );
      if (existingBuiltInCta) {
        existingBuiltInCta.props = {
          ...existingBuiltInCta.props,
          targetPageId,
          ...(existingBuiltInCta.type === 'MenuCatalog' ? { ctaTargetPageId: targetPageId } : {})
        };
      } else {
        const existingCta = sourcePage.widget_tree.find(w => w.type === 'ActionButton' && !w.isHidden);
        if (existingCta) {
          existingCta.props = {
            ...existingCta.props,
            actionType: 'submit',
            targetPageId
          };
        } else {
          sourcePage.widget_tree.push({
            id: `widget-cta-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            type: 'ActionButton',
            props: {
              label: 'CONTINUE',
              variant: 'black',
              positionMode: 'sticky-bottom',
              stickyScope: 'current',
              actionType: 'submit',
              targetPageId
            }
          });
        }
      }
      sourcePage.updated_at = new Date().toISOString();
      syncCanvasPageOrderToFlow();
      pushHistory();
      const updatedTargetIdx = pages.value.findIndex(p => p.id === targetPageId);
      showToast(`Linked to Page ${(updatedTargetIdx >= 0 ? updatedTargetIdx : targetIdx) + 1}: ${targetLabel}`);
      return true;
    }

    const widget = port.widgetId
      ? sourcePage.widget_tree.find(w => w.id === port.widgetId)
      : undefined;
    if (!widget) return false;

    if (port.sourceKind === 'primary') {
      const isHero = widget.type === 'HeroDrop';
      widget.props = {
        ...widget.props,
        actionType: 'submit',
        targetPageId,
        ...(isHero ? { ctaActionType: 'submit', ctaTargetPageId: targetPageId } : {})
      };
    } else if (port.sourceKind === 'secondary') {
      widget.props = {
        ...widget.props,
        secondaryActionType: 'submit',
        secondaryTargetPageId: targetPageId
      };
    } else if (port.sourceKind === 'choice' && port.optionId) {
      const options = Array.isArray(widget.props?.options) ? widget.props.options : [];
      widget.props = {
        ...widget.props,
        options: options.map((opt: any) =>
          opt && opt.id === port.optionId
            ? { ...opt, routeAction: 'page', routeTargetPageId: targetPageId }
            : opt
        )
      };
    } else {
      return false;
    }

    sourcePage.updated_at = new Date().toISOString();
    syncCanvasPageOrderToFlow();
    pushHistory();
    const portTitle = port.label ? `"${port.label}"` : 'Route';
    const updatedTargetIdx = pages.value.findIndex(p => p.id === targetPageId);
    showToast(`Linked ${portTitle} → Page ${(updatedTargetIdx >= 0 ? updatedTargetIdx : targetIdx) + 1}: ${targetLabel}`);
    return true;
  }

  function resetFlowPortToDefault(port: {
    sourcePageId: string;
    sourceKind: 'primary' | 'secondary' | 'choice' | 'auto-cta' | 'ticket' | 'email';
    widgetId?: string;
    optionId?: string;
    label?: string;
  }): boolean {
    if (isReadOnlyViewer.value) return false;
    const sourcePage = pages.value.find(p => p.id === port.sourcePageId);
    if (!sourcePage || !port.widgetId) return false;
    const widget = sourcePage.widget_tree.find(w => w.id === port.widgetId);
    if (!widget) return false;

    if (port.sourceKind === 'primary') {
      const isHero = widget.type === 'HeroDrop';
      widget.props = {
        ...widget.props,
        actionType: 'submit',
        targetPageId: '',
        ...(isHero ? { ctaActionType: 'submit', ctaTargetPageId: '' } : {})
      };
    } else if (port.sourceKind === 'secondary') {
      widget.props = {
        ...widget.props,
        secondaryActionType: 'submit',
        secondaryTargetPageId: ''
      };
    } else if (port.sourceKind === 'choice' && port.optionId) {
      const options = Array.isArray(widget.props?.options) ? widget.props.options : [];
      widget.props = {
        ...widget.props,
        options: options.map((opt: any) =>
          opt && opt.id === port.optionId
            ? { ...opt, routeAction: 'default', routeTargetPageId: '' }
            : opt
        )
      };
    } else {
      return false;
    }

    sourcePage.updated_at = new Date().toISOString();
    syncCanvasPageOrderToFlow();
    pushHistory();
    showToast(`Reset ${port.label ? `"${port.label}"` : 'route'} to default flow.`);
    return true;
  }

  function loadTemplate(template: { widget_tree: WidgetItem[]; title?: string }) {
    currentPage.value.widget_tree = JSON.parse(JSON.stringify(template.widget_tree));
    selectedWidgetId.value = currentPage.value.widget_tree[0]?.id || null;
    pushHistory();
    syncPageName(currentPage.value, activePageIndex.value);
  }

  function setPageStatus(status: PageStatus, reviewedBy = 'Head of UI/UX', notes = '') {
    currentPage.value.status = status;
    currentPage.value.reviewed_by = reviewedBy;
    currentPage.value.review_notes = notes;
    currentPage.value.updated_at = new Date().toISOString();
  }

  /**
   * Takes a project as the server returned it (after a save or a status
   * transition). Versioning fields always come from the server; with
   * loadContent the editor also switches to the returned content, e.g. after
   * a discard or a restore from history.
   */
  function applyServerProject(serverProj: ProjectItem, opts: { loadContent?: boolean } = {}) {
    const idx = projects.value.findIndex(p => p.id === serverProj.id);
    if (idx >= 0) {
      projects.value[idx] = { ...projects.value[idx], ...serverProj };
    } else {
      projects.value.unshift(serverProj);
    }
    if (opts.loadContent && currentProjectId.value === serverProj.id) {
      projectTitle.value = serverProj.title;
      if (serverProj.pages && serverProj.pages.length > 0) {
        pages.value = JSON.parse(JSON.stringify(serverProj.pages));
        activePageIndex.value = Math.min(activePageIndex.value, pages.value.length - 1);
      }
    }
    persistProjectsLocally();
    broadcastProjectUpdate();
  }

  type ProjectTransition = 'submit' | 'publish' | 'decline' | 'discard' | 'unpublish';

  /**
   * Moves a project through review: submit (owner), publish / decline
   * (superadmin), discard unpublished edits. The server records each step in
   * the project's history and notifies the other side.
   */
  async function transitionProject(projectId: string, action: ProjectTransition, note = ''): Promise<{ ok: boolean; error?: string }> {
    const authStore = useAuthStore();
    const labelMap: Record<ProjectTransition, string> = {
      publish: 'Publishing campaign…',
      submit: 'Submitting for review…',
      decline: 'Sending feedback…',
      discard: 'Discarding draft edits…',
      unpublish: 'Taking campaign offline…'
    };
    const actId = startActivity(labelMap[action] || 'Updating campaign…', { id: `transition:${projectId}` });
    // Whatever is on screen is what gets submitted or published.
    if (currentProjectId.value === projectId) await flushPendingSave();
    try {
      const json = await apiJson<{ success: boolean; data: ProjectItem }>(`/api/pages/${encodeURIComponent(projectId)}/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note, actor: authStore.currentUser?.name || (authStore.isSuperAdmin ? 'Superadmin' : '') })
      });
      applyServerProject(json.data, { loadContent: action === 'discard' });
      finishActivity(actId, action === 'publish' ? 'Published' : undefined);
      return { ok: true };
    } catch (err: any) {
      removeActivity(actId);
      return { ok: false, error: err?.message || 'Could not reach the server.' };
    }
  }

  async function fetchProjectHistory(projectId: string): Promise<ProjectHistoryEntry[]> {
    const json = await apiJson<{ success: boolean; data: ProjectHistoryEntry[] }>(`/api/pages/${encodeURIComponent(projectId)}/history/entries`);
    return Array.isArray(json?.data) ? json.data : [];
  }

  /** Loads an older build into the editor. Visitors keep seeing the live version until it is published. */
  async function restoreProjectBuild(projectId: string, entryId: string): Promise<{ ok: boolean; error?: string }> {
    const authStore = useAuthStore();
    if (currentProjectId.value === projectId) await flushPendingSave();
    try {
      const json = await apiJson<{ success: boolean; data: ProjectItem }>(
        `/api/pages/${encodeURIComponent(projectId)}/history/${encodeURIComponent(entryId)}/restore`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ actor: authStore.currentUser?.name || '' }) }
      );
      applyServerProject(json.data, { loadContent: true });
      return { ok: true };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Could not reach the server.' };
    }
  }

  /** Older call sites (superadmin review list): status names mapped onto transitions. */
  function updateProjectStatus(projectId: string, status: PageStatus) {
    const action: ProjectTransition = status === 'approved' || status === 'published' ? 'publish' : status === 'pending_review' ? 'submit' : 'decline';
    return transitionProject(projectId, action);
  }

  function openAddMenu() {
    closeAllSidebars();
    isAddMenuOpen.value = true;
  }

  function closeAddMenu() {
    isAddMenuOpen.value = false;
  }

  function toggleAddMenu() {
    if (isAddMenuOpen.value) {
      closeAddMenu();
    } else {
      openAddMenu();
    }
  }

  function closeRightInspectorSidebars() {
    isMediaSidebarOpen.value = false;
    isTextSidebarOpen.value = false;
    isButtonSidebarOpen.value = false;
    isChoiceSidebarOpen.value = false;
    isFormSidebarOpen.value = false;
    isDocumentSidebarOpen.value = false;
    isVerificationSidebarOpen.value = false;
    isMenuCatalogSidebarOpen.value = false;
    isEngravingSidebarOpen.value = false;
    isTimeSlotSidebarOpen.value = false;
    isRulesBriefingSidebarOpen.value = false;
    isModalSidebarOpen.value = false;
    isEPassSidebarOpen.value = false;
    isTicketSidebarOpen.value = false;
    isEmailSidebarOpen.value = false;
    isTicketSidebarOpen.value = false;
    isCommentsPanelOpen.value = false;
  }

  function closeLeftDrawersOnMobileOnly() {
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      isLayersOpen.value = false;
    }
  }

  function openMediaSidebar(ratio?: string) {
    if (ratio) {
      selectedMediaRatio.value = ratio;
    }
    const selectedIsHero = currentPage.value?.widget_tree.some(
      w => w.id === selectedWidgetId.value && w.type === 'HeroDrop'
    );
    if (!selectedIsHero) {
      const existingHero = currentPage.value?.widget_tree.find(w => w.type === 'HeroDrop' && !w.isHidden)
        || currentPage.value?.widget_tree.find(w => w.type === 'HeroDrop');
      if (existingHero) {
        selectWidget(existingHero.id);
      }
    }
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    closeRightInspectorSidebars();
    closeLeftDrawersOnMobileOnly();
    isPagesOpen.value = false;
    isMediaSidebarOpen.value = true;
  }

  function openWidgetSidebar() {
    isAddMenuOpen.value = false;
    isMediaSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    isTextSidebarOpen.value = false;
    isButtonSidebarOpen.value = false;
    isChoiceSidebarOpen.value = false;
    isFormSidebarOpen.value = false;
    isDocumentSidebarOpen.value = false;
    isVerificationSidebarOpen.value = false;
    isMenuCatalogSidebarOpen.value = false;
    isEngravingSidebarOpen.value = false;
    isTimeSlotSidebarOpen.value = false;
    isRulesBriefingSidebarOpen.value = false;
    isModalSidebarOpen.value = false;
    isEPassSidebarOpen.value = false;
    isTicketSidebarOpen.value = false;
    isEmailSidebarOpen.value = false;
    isLayersOpen.value = false;
    isPagesOpen.value = false;
    isReviewGateMode.value = false;
    isCommentMode.value = false;
    isCommentsPanelOpen.value = false;
    draftCommentAnchor.value = null;
    isWidgetSidebarOpen.value = true;
  }

  function closeWidgetSidebar() {
    isWidgetSidebarOpen.value = false;
  }

  function toggleWidgetSidebar() {
    if (isWidgetSidebarOpen.value) {
      closeWidgetSidebar();
    } else {
      openWidgetSidebar();
    }
  }

  function openMediaGallery(target: MediaGalleryTarget = 'bannerImage') {
    mediaGalleryTarget.value = target;
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaSidebarOpen.value = false;
    isTextSidebarOpen.value = false;
    isButtonSidebarOpen.value = false;
    isChoiceSidebarOpen.value = false;
    isModalSidebarOpen.value = false;
    isLayersOpen.value = false;
    isPagesOpen.value = false;
    isCommentMode.value = false;
    isCommentsPanelOpen.value = false;
    draftCommentAnchor.value = null;
    isMediaGalleryOpen.value = true;
  }

  function openMediaGalleryForChoiceOption(optionId: string) {
    choiceOptionTargetId.value = optionId;
    openMediaGallery('choiceOptionImage');
  }

  function closeMediaGallery() {
    isMediaGalleryOpen.value = false;
  }

  function openTextSidebar() {
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    closeRightInspectorSidebars();
    closeLeftDrawersOnMobileOnly();
    isPagesOpen.value = false;
    isTextSidebarOpen.value = true;
  }

  function closeTextSidebar() {
    cleanupEmptyTextWidgets();
    isTextSidebarOpen.value = false;
  }

  function openButtonSidebar() {
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    closeRightInspectorSidebars();
    closeLeftDrawersOnMobileOnly();
    isPagesOpen.value = false;
    isReviewGateMode.value = false;
    isButtonSidebarOpen.value = true;
  }

  function closeButtonSidebar() {
    isButtonSidebarOpen.value = false;
  }

  function toggleButtonSidebar() {
    if (isButtonSidebarOpen.value) {
      closeButtonSidebar();
    } else {
      openButtonSidebar();
    }
  }

  function openChoiceSidebar() {
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    closeRightInspectorSidebars();
    closeLeftDrawersOnMobileOnly();
    isPagesOpen.value = false;
    isChoiceSidebarOpen.value = true;
  }

  function closeChoiceSidebar() {
    isChoiceSidebarOpen.value = false;
  }

  function toggleChoiceSidebar() {
    if (isChoiceSidebarOpen.value) {
      closeChoiceSidebar();
    } else {
      openChoiceSidebar();
    }
  }

  function openFormSidebar() {
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    closeRightInspectorSidebars();
    closeLeftDrawersOnMobileOnly();
    isPagesOpen.value = false;
    isReviewGateMode.value = false;
    isFormSidebarOpen.value = true;
  }

  function closeFormSidebar() {
    isFormSidebarOpen.value = false;
  }

  function toggleFormSidebar() {
    if (isFormSidebarOpen.value) {
      closeFormSidebar();
    } else {
      openFormSidebar();
    }
  }

  function openDocumentSidebar() {
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    closeRightInspectorSidebars();
    closeLeftDrawersOnMobileOnly();
    isPagesOpen.value = false;
    isDocumentSidebarOpen.value = true;
  }

  function closeDocumentSidebar() {
    isDocumentSidebarOpen.value = false;
  }

  function toggleDocumentSidebar() {
    if (isDocumentSidebarOpen.value) {
      closeDocumentSidebar();
    } else {
      openDocumentSidebar();
    }
  }

  function openVerificationSidebar() {
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    closeRightInspectorSidebars();
    closeLeftDrawersOnMobileOnly();
    isPagesOpen.value = false;
    isVerificationSidebarOpen.value = true;
  }

  function closeVerificationSidebar() {
    isVerificationSidebarOpen.value = false;
  }

  function openMenuCatalogSidebar() {
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    closeRightInspectorSidebars();
    closeLeftDrawersOnMobileOnly();
    isPagesOpen.value = false;
    isMenuCatalogSidebarOpen.value = true;
  }

  function closeMenuCatalogSidebar() {
    isMenuCatalogSidebarOpen.value = false;
  }

  function openEngravingSidebar() {
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    closeRightInspectorSidebars();
    closeLeftDrawersOnMobileOnly();
    isPagesOpen.value = false;
    isEngravingSidebarOpen.value = true;
  }

  function closeEngravingSidebar() {
    isEngravingSidebarOpen.value = false;
  }

  function openTimeSlotSidebar() {
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    closeRightInspectorSidebars();
    closeLeftDrawersOnMobileOnly();
    isPagesOpen.value = false;
    isTimeSlotSidebarOpen.value = true;
  }

  function closeTimeSlotSidebar() {
    isTimeSlotSidebarOpen.value = false;
  }

  function openRulesBriefingSidebar() {
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    closeRightInspectorSidebars();
    closeLeftDrawersOnMobileOnly();
    isPagesOpen.value = false;
    isRulesBriefingSidebarOpen.value = true;
  }

  function closeRulesBriefingSidebar() {
    isRulesBriefingSidebarOpen.value = false;
  }

  function openModalSidebar() {
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    closeRightInspectorSidebars();
    closeLeftDrawersOnMobileOnly();
    isPagesOpen.value = false;
    activeChoiceModalOptionId.value = null;
    isModalSidebarOpen.value = true;
  }

  function openChoiceOptionModalSidebar(optionId: string) {
    openModalSidebar();
    activeChoiceModalOptionId.value = optionId;
  }

  function closeModalSidebar() {
    isModalSidebarOpen.value = false;
    activeChoiceModalOptionId.value = null;
  }

  function toggleModalSidebar() {
    if (isModalSidebarOpen.value) {
      closeModalSidebar();
    } else {
      openModalSidebar();
    }
  }

  // Other right-side inspectors give way so two right inspectors never overlap (Left Layers tree stays open!)
  watch(
    () => [isWidgetSidebarOpen.value, isMediaSidebarOpen.value, isTextSidebarOpen.value, isButtonSidebarOpen.value,
    isChoiceSidebarOpen.value, isFormSidebarOpen.value, isDocumentSidebarOpen.value, isVerificationSidebarOpen.value, isMenuCatalogSidebarOpen.value, isEngravingSidebarOpen.value, isTimeSlotSidebarOpen.value, isRulesBriefingSidebarOpen.value, isModalSidebarOpen.value, isEPassSidebarOpen.value, isEmailSidebarOpen.value],
    (open) => {
      if (open.some(Boolean)) isTicketSidebarOpen.value = false;
    }
  );

  function openTicketSidebar() {
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    closeRightInspectorSidebars();
    closeLeftDrawersOnMobileOnly();
    isPagesOpen.value = false;
    isTicketSidebarOpen.value = true;
  }

  function openEmailSidebar() {
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    closeRightInspectorSidebars();
    closeLeftDrawersOnMobileOnly();
    isPagesOpen.value = false;
    isEmailSidebarOpen.value = true;
  }

  function openEPassSidebar() {
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    closeRightInspectorSidebars();
    closeLeftDrawersOnMobileOnly();
    isPagesOpen.value = false;
    isEPassSidebarOpen.value = true;
  }

  function closeEPassSidebar() {
    isEPassSidebarOpen.value = false;
  }

  function toggleEPassSidebar() {
    if (isEPassSidebarOpen.value) {
      closeEPassSidebar();
    } else {
      openEPassSidebar();
    }
  }

  function openLayers() {
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    isPagesOpen.value = false;
    isCommentMode.value = false;
    draftCommentAnchor.value = null;
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      closeRightInspectorSidebars();
    }
    isLayersOpen.value = true;
  }

  function closeLayers() {
    isLayersOpen.value = false;
  }

  function toggleLayers() {
    if (isLayersOpen.value) {
      closeLayers();
    } else {
      openLayers();
    }
  }

  function openPages(_opts: { reviewGate?: boolean } = {}) {
    if (!isReadOnlyViewer.value && syncCanvasPageOrderToFlow()) {
      pushHistory();
    }
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    isTextSidebarOpen.value = false;
    isButtonSidebarOpen.value = false;
    isChoiceSidebarOpen.value = false;
    isFormSidebarOpen.value = false;
    isDocumentSidebarOpen.value = false;
    isVerificationSidebarOpen.value = false;
    isMenuCatalogSidebarOpen.value = false;
    isEngravingSidebarOpen.value = false;
    isTimeSlotSidebarOpen.value = false;
    isRulesBriefingSidebarOpen.value = false;
    isModalSidebarOpen.value = false;
    isLayersOpen.value = false;
    isCommentMode.value = false;
    isCommentsPanelOpen.value = false;
    draftCommentAnchor.value = null;
    // Unified Flow & Pre-Flight Overview: one single smart screen for route mapping & review
    isReviewGateMode.value = true;
    returnToReviewPending.value = false;
    isCanvasSpotlightActive.value = false;
    isPagesOpen.value = true;
    // Reset canvas pan and zoom so overview is always centered in the viewport
    panX.value = 0;
    panY.value = 0;
    zoomLevel.value = 85;
  }

  function closePages() {
    if (!isReadOnlyViewer.value && syncCanvasPageOrderToFlow()) {
      pushHistory();
    }
    isPagesOpen.value = false;
    isReviewGateMode.value = false;
    isPreFlightOpen.value = false;
    focusedAuditIssueId.value = null;
    pinnedAuditPageId.value = null;
    focusedCopyTarget.value = null;
    // Center the selected page in the viewport when exiting pages overview
    zoomLevel.value = fitZoomLevel.value;
    centerCanvasOnPage(activePageIndex.value);
  }

  function openReviewGate() {
    isReviewModalOpen.value = false;
    returnToReviewPending.value = false;
    pagesOverviewMode.value = 'flow';
    openPages({ reviewGate: true });
    isPreFlightOpen.value = false;
    pinnedAuditPageId.value = null;
  }

  function focusNextAuditPage() {
    const issuePageIds = Array.from(new Set(campaignAuditReport.value.issues.map(i => i.pageId)));
    if (issuePageIds.length === 0) {
      pinnedAuditPageId.value = null;
      return;
    }
    const currIdx = pinnedAuditPageId.value ? issuePageIds.indexOf(pinnedAuditPageId.value) : -1;
    const nextPageId = issuePageIds[(currIdx + 1) % issuePageIds.length];
    pinnedAuditPageId.value = nextPageId;
    const pIdx = pages.value.findIndex(p => p.id === nextPageId);
    if (pIdx >= 0) selectPage(pIdx);
  }

  function openOverviewPreFlight() {
    openReviewGate();
  }

  function quickAddContinueButtonToPage(
    pageIndex: number,
    opts: { openSetup?: boolean } = {}
  ): boolean {
    if (isReadOnlyViewer.value) return false;
    const page = pages.value[pageIndex];
    if (!page || page.kind === 'ticket') return false;
    const hasForm = (page.widget_tree || []).some(
      w => w.type === 'RegistrationForm' || w.type === 'RaffleForm' || w.type === 'RsvpForm'
    );
    const newId = `widget-cta-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    page.widget_tree.push({
      id: newId,
      type: 'ActionButton',
      props: {
        label: hasForm ? 'SUBMIT' : 'CONTINUE',
        variant: 'black',
        positionMode: 'sticky-bottom',
        stickyScope: 'current',
        actionType: 'submit',
        targetPageId: ''
      }
    });
    page.updated_at = new Date().toISOString();
    pushHistory();

    if (opts.openSetup) {
      focusPage(pageIndex);
      selectWidget(newId);
      openButtonSidebar();
      nextTick(() => {
        selectWidget(newId);
        openButtonSidebar();
      });
      showToast(`Added button on Page ${pageIndex + 1} — personalize it in the sidebar.`);
    } else {
      showToast(`Added ${hasForm ? 'SUBMIT' : 'CONTINUE'} button to Page ${pageIndex + 1}.`);
    }
    return true;
  }

  function createButtonForInlineSetup(pageIndex: number): string | null {
    if (isReadOnlyViewer.value) return null;
    const page = pages.value[pageIndex];
    if (!page || page.kind === 'ticket') return null;
    const hasForm = (page.widget_tree || []).some(
      w => w.type === 'RegistrationForm' || w.type === 'RaffleForm' || w.type === 'RsvpForm'
    );
    const hasNextFunnelPage = pages.value.some((p, idx) => idx > pageIndex && p.kind !== 'ticket');
    const newId = `widget-cta-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    page.widget_tree.push({
      id: newId,
      type: 'ActionButton',
      props: {
        label: hasForm ? 'SUBMIT' : 'CONTINUE',
        variant: 'black',
        positionMode: 'sticky-bottom',
        stickyScope: 'current',
        actionType: hasNextFunnelPage || hasForm ? 'submit' : 'link',
        targetPageId: '',
        url: ''
      }
    });
    page.updated_at = new Date().toISOString();
    pushHistory();
    return newId;
  }

  function addRegistrationFormWithFields(
    epassPageIndex: number,
    selectedKeys: string[]
  ): { pageIndex: number; widgetId: string } | null {
    if (isReadOnlyViewer.value) return null;
    let targetIdx = -1;
    for (let i = epassPageIndex - 1; i >= 0; i--) {
      if (pages.value[i] && pages.value[i].kind !== 'ticket') {
        targetIdx = i;
        break;
      }
    }
    if (targetIdx < 0) {
      targetIdx = pages.value.findIndex(p => p.kind !== 'ticket');
    }
    if (targetIdx < 0) return null;
    const targetPage = pages.value[targetIdx];
    const now = Date.now();
    const fieldCatalog: Record<string, any> = {
      name: { id: `fld-name-${now}`, name: 'Full Name', placeholder: 'Full Name*', type: 'text', required: true, value: '' },
      email: { id: `fld-email-${now + 1}`, name: 'Email Address', placeholder: 'Email Address*', type: 'email', required: true, value: '' },
      phone: { id: `fld-phone-${now + 2}`, name: 'WhatsApp Number', placeholder: 'WhatsApp Number*', type: 'tel', countryCode: '+62', required: true, value: '' },
      instagram: { id: `fld-ig-${now + 3}`, name: 'Instagram Handle', placeholder: 'Instagram Handle', type: 'text', required: false, value: '' }
    };
    const keys = selectedKeys.length > 0 ? selectedKeys : ['name', 'email'];
    const fields = keys.map(k => fieldCatalog[k]).filter(Boolean);
    const newFormId = `widget-form-${now}-${Math.random().toString(36).slice(2, 6)}`;
    targetPage.widget_tree.push({
      id: newFormId,
      type: 'RegistrationForm',
      props: {
        title: 'GUEST REGISTRATION',
        subtitle: 'Fill in your details below to register.',
        titleTypographyStyle: 'heading-3',
        typographyStyle: 'heading-3',
        fields
      }
    });
    targetPage.updated_at = new Date().toISOString();
    pushHistory();
    showToast(`Added Registration Form to Page ${targetIdx + 1}.`);
    return { pageIndex: targetIdx, widgetId: newFormId };
  }

  function setCampaignGoal(goal: CampaignGoal, opts: { autoAdapt?: boolean } = {}) {
    if (isReadOnlyViewer.value) return;
    if (!pages.value[0]) return;
    pages.value[0].page_settings = {
      ...pages.value[0].page_settings,
      campaignGoal: goal
    };
    pages.value[0].updated_at = new Date().toISOString();

    if (opts.autoAdapt) {
      adaptCampaignFlowToGoal(goal);
      return;
    }
    pushHistory();
  }

  function isPassFunnelPage(p: ActivationPage | undefined | null): boolean {
    if (!p || p.kind === 'ticket') return false;
    return (p.widget_tree || []).some(
      w => !w.isHidden && (w.type === 'GuestEPass' || w.type === 'LiveQueuePass')
    );
  }

  function isFormFunnelPage(p: ActivationPage | undefined | null): boolean {
    if (!p || p.kind === 'ticket') return false;
    return (p.widget_tree || []).some(
      w =>
        !w.isHidden &&
        (w.type === 'RegistrationForm' ||
          w.type === 'RaffleForm' ||
          w.type === 'RsvpForm' ||
          w.type === 'DocumentUpload' ||
          w.type === 'MultipleChoice')
    );
  }

  function isTerminalConfirmationFunnelPage(p: ActivationPage | undefined | null, idx: number): boolean {
    if (!p || p.kind === 'ticket' || idx <= 0) return false;
    if (isPassFunnelPage(p) || isFormFunnelPage(p)) return false;
    const ws = (p.widget_tree || []).filter(w => !w.isHidden);
    const hasHero = ws.some(w => w.type === 'HeroDrop');
    if (hasHero) return false;
    const hasForwardSubmitCta = ws.some(
      w => w.type === 'ActionButton' && (w.props?.actionType || 'submit') === 'submit'
    );
    const nameHint = `${p.page_name || ''} ${p.title || ''} ${p.slug || ''}`.toLowerCase();
    const looksLikeConfirmation = /thank|confirm|success|done|complete|received|entry/.test(nameHint);
    return looksLikeConfirmation || !hasForwardSubmitCta;
  }

  function findFirstEndingFunnelPageIdx(): number {
    const passIdx = pages.value.findIndex(p => isPassFunnelPage(p));
    if (passIdx >= 0) return passIdx;
    for (let i = 1; i < pages.value.length; i++) {
      if (isTerminalConfirmationFunnelPage(pages.value[i], i)) return i;
    }
    return -1;
  }

  function stripStrayForwardCtasFromPassPages(now: string): boolean {
    let cleaned = false;
    for (const p of pages.value) {
      if (!isPassFunnelPage(p)) continue;
      const before = p.widget_tree.length;
      p.widget_tree = p.widget_tree.filter(w => {
        if (w.type !== 'ActionButton') return true;
        const act = String(w.props?.actionType || 'submit').toLowerCase();
        // Keep intentional external link / info modal buttons; strip stray next-page/submit buttons (e.g. CONTINUE)
        return act === 'link' || act === 'modal' || act === 'url' || act === 'external' || act === 'popup';
      });
      if (p.widget_tree.length !== before) {
        p.updated_at = now;
        cleaned = true;
      }
    }
    return cleaned;
  }

  function wirePageForwardCta(
    pageIndex: number,
    targetPageId: string,
    opts: { allowCreate?: boolean; ts?: number; now?: string } = {}
  ): boolean {
    const page = pages.value[pageIndex];
    // Hard guardrail: NEVER add or rewrite forward navigation buttons onto Ticket PDF or terminal Pass pages!
    if (!page || page.kind === 'ticket' || isPassFunnelPage(page) || !targetPageId) return false;
    const now = opts.now || new Date().toISOString();
    const ts = opts.ts || Date.now();
    const visible = (page.widget_tree || []).filter(w => !w.isHidden);
    const existingBuiltInCta = visible.find(w => w.type === 'AccessVerification' || w.type === 'MenuCatalog' || w.type === 'EngravingOrder' || w.type === 'RulesBriefing');
    if (existingBuiltInCta) {
      existingBuiltInCta.props = {
        ...existingBuiltInCta.props,
        targetPageId,
        ...(existingBuiltInCta.type === 'MenuCatalog' ? { ctaTargetPageId: targetPageId } : {})
      };
      page.updated_at = now;
      return true;
    }
    const existingSubmitBtn = visible.find(
      w => w.type === 'ActionButton' && String(w.props?.actionType || 'submit').toLowerCase() === 'submit'
    );
    const existingCta =
      existingSubmitBtn ||
      visible.find(w => w.type === 'ActionButton') ||
      visible.find(w => w.type === 'HeroDrop' && (w.props?.isCtaEnabled || w.props?.showButton));

    if (existingCta) {
      if (existingCta.type === 'ActionButton') {
        existingCta.props = { ...existingCta.props, actionType: 'submit', targetPageId };
      } else {
        existingCta.props = { ...existingCta.props, ctaActionType: 'submit', ctaTargetPageId: targetPageId };
      }
      page.updated_at = now;
      return true;
    }

    if (opts.allowCreate) {
      const hasForm = isFormFunnelPage(page);
      page.widget_tree.push({
        id: `widget-cta-${ts}-${pageIndex}`,
        type: 'ActionButton',
        props: {
          label: hasForm ? 'SUBMIT' : 'CONTINUE',
          variant: 'black',
          positionMode: 'sticky-bottom',
          stickyScope: 'current',
          actionType: 'submit',
          targetPageId
        }
      });
      page.updated_at = now;
      return true;
    }

    return false;
  }

  /**
   * Automatically and non-destructively adapts the campaign's structural steps
   * when the user switches Campaign Goal (preserving cover artwork, custom copy,
   * and existing form fields, wrapped in a single Undo step).
   */
  function adaptCampaignFlowToGoal(goal: CampaignGoal) {
    if (isReadOnlyViewer.value || pages.value.length === 0) return;
    if (goal === 'auto' || goal === 'announcement') {
      pushHistory();
      showToast(
        goal === 'auto'
          ? 'Switched to Blank Canvas (Auto-Detect) — pages kept intact.'
          : 'Switched to Announcement — pages kept intact.'
      );
      return;
    }

    const now = new Date().toISOString();
    const ts = Date.now();
    const actions: string[] = [];

    const findFormPageIdx = () => pages.value.findIndex(p => isFormFunnelPage(p));
    const findPassPageIdx = (type?: 'GuestEPass' | 'LiveQueuePass') =>
      pages.value.findIndex(
        p =>
          p.kind !== 'ticket' &&
          (p.widget_tree || []).some(
            w =>
              !w.isHidden &&
              (type ? w.type === type : w.type === 'GuestEPass' || w.type === 'LiveQueuePass')
          )
      );

    // 0. Always clean any stray forward/CONTINUE button from Pass pages first
    if (stripStrayForwardCtasFromPassPages(now)) {
      actions.push('cleaned pass CTA');
    }

    // 1. Ensure a form step exists in canonical funnel position (ALWAYS BEFORE any Pass / Confirmation ending!)
    let formIdx = findFormPageIdx();
    if (formIdx < 0) {
      const firstEndingIdx = findFirstEndingFunnelPageIdx();
      if (firstEndingIdx >= 0) {
        // Insert missing Registration/Raffle step right BEFORE the existing Pass or Confirmation page
        formIdx = autoAddGoalFormStep(firstEndingIdx - 1, {
          insertBeforeIdx: firstEndingIdx,
          silent: true
        });
      } else {
        const funnelIndices = pages.value
          .map((p, i) => ({ p, i }))
          .filter(({ p }) => p.kind !== 'ticket');
        const attachAfter = funnelIndices.length > 0 ? funnelIndices[funnelIndices.length - 1].i : 0;
        formIdx = autoAddGoalFormStep(attachAfter, { silent: true });
      }
      actions.push(goal === 'raffle' ? 'added Raffle Form' : 'added Registration Form');
    } else {
      // Out-of-order recovery: if a Pass page sits BEFORE the Form page (e.g. [Cover, E-Pass, Registration]),
      // restore canonical step order [Cover -> Registration -> E-Pass] cleanly!
      const existingPassIdx = findPassPageIdx();
      if (existingPassIdx >= 0 && existingPassIdx < formIdx) {
        const oldRoot = pages.value[0];
        const [passPage] = pages.value.splice(existingPassIdx, 1);
        const shiftedFormIdx = findFormPageIdx();
        const targetPassPos = shiftedFormIdx >= 0 ? shiftedFormIdx + 1 : pages.value.length;
        pages.value.splice(targetPassPos, 0, passPage);
        if (pages.value[0] !== oldRoot) {
          transferRootCampaignMetadata(oldRoot, pages.value[0]);
        }
        formIdx = findFormPageIdx();
        actions.push('restored step order');
      }
    }

    // 2. For Ticketing & Live Queue, ensure the form collects Email / WhatsApp contact info
    if ((goal === 'ticketing' || goal === 'queue') && formIdx >= 0) {
      const formPage = pages.value[formIdx];
      const formWidget = formPage?.widget_tree.find(
        w => !w.isHidden && (w.type === 'RegistrationForm' || w.type === 'RaffleForm' || w.type === 'RsvpForm')
      );
      if (formWidget) {
        const fields = Array.isArray(formWidget.props?.fields) ? formWidget.props.fields : [];
        const hasContact = fields.some((f: any) => {
          const t = String(f?.type || '').toLowerCase();
          const n = String(f?.name || '').toLowerCase();
          return t === 'email' || t === 'tel' || /email|phone|whatsapp|wa\b|hp\b/.test(n);
        });
        if (!hasContact) {
          autoAddMissingContactFields(formIdx, formWidget.id, { silent: true });
          actions.push('added contact fields');
        }
      }
    }

    // Locate any existing terminal confirmation page (after the form, non-form, non-pass)
    const findTerminalEndingIdx = (afterIdx: number) => {
      for (let i = pages.value.length - 1; i > afterIdx; i--) {
        const p = pages.value[i];
        if (!p || p.kind === 'ticket') continue;
        if (!isPassFunnelPage(p) && !isFormFunnelPage(p)) return i;
      }
      return -1;
    };

    // 3. Adapt the ending screen cleanly in-place (or append if missing)
    if (goal === 'ticketing') {
      const epassIdx = findPassPageIdx('GuestEPass');
      if (epassIdx < 0) {
        const queueIdx = findPassPageIdx('LiveQueuePass');
        const termIdx = findTerminalEndingIdx(formIdx);
        if (queueIdx >= 0) {
          swapPassPageToGoal(queueIdx, 'epass', { silent: true });
          actions.push('converted Queue Pass → E-Pass');
        } else if (termIdx >= 0) {
          swapPassPageToGoal(termIdx, 'epass', { silent: true });
          actions.push('converted ending → E-Pass');
        } else {
          autoAddGoalEndingPage(Math.max(0, formIdx), 'epass', { silent: true });
          actions.push('added E-Pass');
        }
      }
      if (ensureTicketPage()) {
        actions.push('added PDF Ticket');
      }
    } else if (goal === 'queue') {
      const queueIdx = findPassPageIdx('LiveQueuePass');
      if (queueIdx < 0) {
        const epassIdx = findPassPageIdx('GuestEPass');
        const termIdx = findTerminalEndingIdx(formIdx);
        if (epassIdx >= 0) {
          swapPassPageToGoal(epassIdx, 'queue', { silent: true });
          actions.push('converted E-Pass → Queue Pass');
        } else if (termIdx >= 0) {
          swapPassPageToGoal(termIdx, 'queue', { silent: true });
          actions.push('converted ending → Queue Pass');
        } else {
          autoAddGoalEndingPage(Math.max(0, formIdx), 'queue', { silent: true });
          actions.push('added Queue Pass');
        }
      }
      // Remove leftover PDF Ticket page if no GuestEPass remains so Live Queue stays a crisp 3-step line
      if (findPassPageIdx('GuestEPass') < 0 && ticketPageIndex.value >= 0) {
        pages.value.splice(ticketPageIndex.value, 1);
        if (activePageIndex.value >= pages.value.length) {
          activePageIndex.value = Math.max(0, pages.value.length - 1);
        }
      }
    } else if (goal === 'raffle' || goal === 'form') {
      const anyPassIdx = findPassPageIdx();
      const termIdx = findTerminalEndingIdx(formIdx);
      if (anyPassIdx >= 0) {
        const passPage = pages.value[anyPassIdx];
        const confirmHeading: WidgetItem = {
          id: `textbanner_${ts}_confirm_h`,
          type: 'TextBanner',
          props: {
            text: goal === 'raffle' ? 'ENTRY CONFIRMED' : 'THANK YOU',
            content: goal === 'raffle' ? 'ENTRY CONFIRMED' : 'THANK YOU',
            typographyStyle: 'heading-1',
            fontSize: '24px',
            fontWeight: 'medium',
            textAlign: 'center',
            color: '#000000'
          }
        };
        const confirmSub: WidgetItem = {
          id: `textbanner_${ts}_confirm_sub`,
          type: 'TextBanner',
          props: {
            text:
              goal === 'raffle'
                ? 'Thank you for entering. Selected winners will be contacted directly via Email & WhatsApp.'
                : 'Your submission has been recorded.',
            content:
              goal === 'raffle'
                ? 'Thank you for entering. Selected winners will be contacted directly via Email & WhatsApp.'
                : 'Your submission has been recorded.',
            typographyStyle: 'body-text',
            fontSize: '13px',
            fontWeight: 'normal',
            textAlign: 'center',
            color: '#525252'
          }
        };
        const pIdx = passPage.widget_tree.findIndex(
          w => w.type === 'GuestEPass' || w.type === 'LiveQueuePass'
        );
        if (pIdx >= 0) {
          passPage.widget_tree.splice(pIdx, 1, confirmHeading, confirmSub);
        }
        const defaultPassNames = new Set(['Your E-Pass', 'Live Queue Pass', 'Untitled Page', '']);
        if (defaultPassNames.has(String(passPage.page_name || '').trim())) {
          const nextName = goal === 'raffle' ? 'Entry Confirmed' : 'Thank You';
          passPage.page_name = nextName;
          passPage.title = nextName;
          passPage.slug = goal === 'raffle' ? 'confirmed' : 'thank-you';
        }
        passPage.updated_at = now;
        actions.push(goal === 'raffle' ? 'converted pass → Entry Confirmed' : 'converted pass → Thank You');
        if (findPassPageIdx('GuestEPass') < 0 && ticketPageIndex.value >= 0) {
          pages.value.splice(ticketPageIndex.value, 1);
          if (activePageIndex.value >= pages.value.length) {
            activePageIndex.value = Math.max(0, pages.value.length - 1);
          }
        }
      } else if (termIdx < 0 && formIdx >= 0) {
        autoAddGoalEndingPage(formIdx, 'thankyou', { silent: true });
        actions.push(goal === 'raffle' ? 'added Entry Confirmed' : 'added Thank You');
      }
    }

    // 4. Canonical rewiring pass: enforce crisp Cover -> Form -> Pass/Ending links & zero stray pass buttons
    stripStrayForwardCtasFromPassPages(now);
    const finalFormIdx = findFormPageIdx();
    const finalPassIdx = findPassPageIdx();
    const finalEndingIdx =
      finalPassIdx >= 0 ? finalPassIdx : (finalFormIdx >= 0 ? findTerminalEndingIdx(finalFormIdx) : -1);

    if (finalFormIdx > 0 && pages.value[finalFormIdx]) {
      wirePageForwardCta(finalFormIdx - 1, pages.value[finalFormIdx].id, {
        allowCreate: true,
        ts,
        now
      });
    }
    if (finalFormIdx >= 0 && finalEndingIdx > finalFormIdx && pages.value[finalEndingIdx]) {
      wirePageForwardCta(finalFormIdx, pages.value[finalEndingIdx].id, {
        allowCreate: true,
        ts: ts + 1,
        now
      });
    }

    syncCanvasPageOrderToFlow();

    if (activePageIndex.value >= pages.value.length) {
      activePageIndex.value = Math.max(0, pages.value.length - 1);
    }

    pushHistory();
    const goalNames: Record<CampaignGoal, string> = {
      auto: 'Blank Canvas',
      ticketing: 'Ticketing',
      invite_only: 'VIP / Invite-Only',
      queue: 'Live Queue',
      fnb_popup: 'F&B Pop-Up Queue',
      raffle: 'Raffle',
      form: 'Form',
      announcement: 'Announcement'
    };
    showToast(
      actions.length > 0
        ? `Adapted flow for ${goalNames[goal]} (${actions.join(', ')}). Press ⌘Z to undo.`
        : `Campaign goal updated to ${goalNames[goal]}.`
    );
  }

  function ignoreAuditIssue(issueId: string) {
    if (isReadOnlyViewer.value || !pages.value[0]) return;
    const current = pages.value[0].page_settings?.ignoredAuditIssueIds || [];
    if (current.includes(issueId)) return;
    pages.value[0].page_settings = {
      ...pages.value[0].page_settings,
      ignoredAuditIssueIds: [...current, issueId]
    };
    pages.value[0].updated_at = new Date().toISOString();
    pushHistory();
    showToast('Note marked as intentional.');
  }

  function restoreIgnoredAuditIssues() {
    if (isReadOnlyViewer.value || !pages.value[0]) return;
    pages.value[0].page_settings = {
      ...pages.value[0].page_settings,
      ignoredAuditIssueIds: []
    };
    pages.value[0].updated_at = new Date().toISOString();
    pushHistory();
  }

  function updateLaunchBasics(patch: {
    title?: string;
    slug?: string;
    eventDate?: string;
    startDate?: string;
    endDate?: string;
  }) {
    if (isReadOnlyViewer.value) return;
    if (typeof patch.title === 'string') {
      projectTitle.value = patch.title;
      if (pages.value[0]?.page_settings) {
        pages.value[0].page_settings.seoTitle = patch.title.trim() || pages.value[0].page_settings.seoTitle;
      }
    }
    if (typeof patch.slug === 'string') {
      const cleaned = patch.slug
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '');
      if (cleaned) {
        if (pages.value[0]) pages.value[0].slug = cleaned;
        const proj = projects.value.find(p => p.id === currentProjectId.value);
        if (proj) proj.slug = cleaned;
      }
    }
    if (
      pages.value[0] &&
      (patch.eventDate !== undefined || patch.startDate !== undefined || patch.endDate !== undefined)
    ) {
      const prevEc = pages.value[0].page_settings?.eventConfig || { eventType: 'single' };
      const nextEc: EventConfig = {
        ...prevEc,
        ...(patch.eventDate !== undefined ? { eventDate: patch.eventDate } : {}),
        ...(patch.startDate !== undefined ? { startDate: patch.startDate } : {}),
        ...(patch.endDate !== undefined ? { endDate: patch.endDate } : {})
      };
      pages.value[0].page_settings = {
        ...pages.value[0].page_settings,
        eventConfig: nextEc
      };
    }
    if (pages.value[0]) pages.value[0].updated_at = new Date().toISOString();
    pushHistory();
  }

  function swapPassPageToGoal(
    pageIndex: number,
    target: 'epass' | 'queue',
    opts: { silent?: boolean } = {}
  ): boolean {
    if (isReadOnlyViewer.value) return false;
    const page = pages.value[pageIndex];
    if (!page || page.kind === 'ticket') return false;
    const now = new Date().toISOString();
    const ts = Date.now();

    const newPassWidget: WidgetItem =
      target === 'epass'
        ? {
          id: `guestepass_${ts}`,
          type: 'GuestEPass',
          props: {
            passMode: 'ticket',
            showBrandLogo: true,
            logoColorMode: 'black',
            showQrCode: true,
            heading: 'SUCCESS.\nYOUR PASS HAS\nBEEN SENT.',
            venue: '707 EVENT SPACE',
            guestType: 'Public',
            eventTitle: projectTitle.value || '707 Activation',
            showFooterNotice: true,
            footerNoticeTitle: "DIDN'T RECEIVE THE EMAIL?",
            footerNoticeText: 'Check your spam folder or contact support',
            footerNoticeLinkWords: 'contact support',
            footerNoticeLinkUrl: '',
            isCtaEnabled: false,
            showButton: false,
            showStickyButton: false
          }
        }
        : {
          id: `livequeuepass_${ts}`,
          type: 'LiveQueuePass',
          props: {
            passMode: 'queue',
            showBrandLogo: true,
            logoColorMode: 'black',
            heading: 'SUCCESS.\nYOU ARE IN QUEUE.',
            sampleQueueNumber: 42,
            sampleCalledNumber: 23,
            samplePartySize: 2,
            previewState: 'green',
            venue: '707 EVENT SPACE',
            guestType: 'Public',
            showFooterNotice: true,
            footerNoticeTitle: "DIDN'T RECEIVE THE EMAIL?",
            footerNoticeText: 'Check your spam folder or contact support',
            footerNoticeLinkWords: 'contact support',
            footerNoticeLinkUrl: '',
            isCtaEnabled: false,
            showButton: false,
            showStickyButton: false
          }
        };

    // Replace existing pass widget (or terminal confirmation text) in-place, and strip any stray forward/CONTINUE CTA
    const existingPassIdx = page.widget_tree.findIndex(
      w => w.type === 'GuestEPass' || w.type === 'LiveQueuePass'
    );
    if (existingPassIdx >= 0) {
      page.widget_tree.splice(existingPassIdx, 1, newPassWidget);
      // Remove any other pass widgets or stray next-page/submit buttons on this terminal pass screen
      page.widget_tree = page.widget_tree.filter(
        (w, i) =>
          i === existingPassIdx ||
          (w.type !== 'GuestEPass' &&
            w.type !== 'LiveQueuePass' &&
            !(w.type === 'ActionButton' && String(w.props?.actionType || 'submit').toLowerCase() === 'submit'))
      );
    } else {
      // Converting a terminal Thank You page -> replace confirmation TextBanner blocks with the pass widget
      const firstTextIdx = page.widget_tree.findIndex(w => w.type === 'TextBanner');
      if (firstTextIdx >= 0) {
        page.widget_tree = page.widget_tree.filter(w => w.type !== 'TextBanner');
        page.widget_tree.splice(firstTextIdx, 0, newPassWidget);
      } else {
        page.widget_tree.push(newPassWidget);
      }
      page.widget_tree = page.widget_tree.filter(
        w => !(w.type === 'ActionButton' && String(w.props?.actionType || 'submit').toLowerCase() === 'submit')
      );
    }

    const defaultSwapNames = new Set(['Your E-Pass', 'Live Queue Pass', 'Thank You', 'Entry Confirmed', 'Untitled Page', '']);
    if (defaultSwapNames.has(String(page.page_name || '').trim())) {
      const nextName = target === 'epass' ? 'Your E-Pass' : 'Live Queue Pass';
      page.page_name = nextName;
      page.title = nextName;
      page.slug = target === 'epass' ? 'pass' : 'queue-pass';
    }
    page.updated_at = now;

    if (target === 'epass') {
      ensureTicketPage();
    } else if (target === 'queue') {
      const hasAnyEpass = pages.value.some(
        p => p.kind !== 'ticket' && (p.widget_tree || []).some(w => !w.isHidden && w.type === 'GuestEPass')
      );
      if (!hasAnyEpass && ticketPageIndex.value >= 0) {
        pages.value.splice(ticketPageIndex.value, 1);
      }
    }

    if (!opts.silent) {
      activePageIndex.value = Math.min(pageIndex, Math.max(0, pages.value.length - 1));
      pushHistory();
      showToast(
        target === 'epass'
          ? `Swapped Page ${pageIndex + 1} to Guest E-Pass & PDF Ticket.`
          : `Swapped Page ${pageIndex + 1} to Live Queue Pass.`
      );
    }
    return true;
  }

  function completeGoalFlowFromPage(fromPageIndex: number, goal: CampaignGoal): number {
    if (isReadOnlyViewer.value) return -1;
    // Use the exact same canonical flow adapter as Project Settings so Overview quick-fixes
    // and Project Settings campaign type switches ALWAYS produce identical 1 -> 2 -> 3 steps!
    if (goal === 'ticketing' || goal === 'queue' || goal === 'raffle' || goal === 'form') {
      adaptCampaignFlowToGoal(goal);
      const formIdx = pages.value.findIndex(p => isFormFunnelPage(p));
      if (formIdx >= 0) activePageIndex.value = formIdx;
      return formIdx >= 0 ? formIdx : fromPageIndex;
    }
    const formPageIdx = autoAddGoalFormStep(fromPageIndex, { silent: true });
    if (formPageIdx < 0) return -1;
    const formPageId = pages.value[formPageIdx]?.id;
    const endIdx = autoAddGoalEndingPage(formPageIdx, 'thankyou', { silent: true });
    const endPageId = endIdx >= 0 ? pages.value[endIdx]?.id : undefined;
    syncCanvasPageOrderToFlow();
    const syncedFormIdx = formPageId ? pages.value.findIndex(p => p.id === formPageId) : formPageIdx;
    const syncedEndIdx = endPageId ? pages.value.findIndex(p => p.id === endPageId) : endIdx;
    activePageIndex.value = syncedFormIdx >= 0 ? syncedFormIdx : formPageIdx;
    pushHistory();
    showToast('Completed flow (Form + Confirmation page).');
    return syncedEndIdx >= 0 ? syncedEndIdx : (syncedFormIdx >= 0 ? syncedFormIdx : formPageIdx);
  }

  function autoAddGoalEndingPage(
    fromPageIndex: number,
    kind: 'thankyou' | 'epass' | 'queue',
    opts: { silent?: boolean } = {}
  ): number {
    if (isReadOnlyViewer.value) return -1;
    // Safety guardrail: NEVER push a CONTINUE CTA onto an existing E-Pass or Queue Pass page!
    // If the source page is already a pass page, convert it cleanly in-place instead.
    const existingSrc = pages.value[fromPageIndex];
    if (
      existingSrc &&
      (kind === 'epass' || kind === 'queue') &&
      (existingSrc.widget_tree || []).some(w => !w.isHidden && (w.type === 'GuestEPass' || w.type === 'LiveQueuePass'))
    ) {
      swapPassPageToGoal(fromPageIndex, kind, opts);
      return fromPageIndex;
    }
    const now = new Date().toISOString();
    const ts = Date.now();
    const base = pages.value[0];
    const insertAt = ticketPageIndex.value >= 0 ? ticketPageIndex.value : pages.value.length;
    const newPageId = `page_${ts}_end`;

    const widgets: WidgetItem[] =
      kind === 'epass'
        ? [
          {
            id: `guestepass_${ts}`,
            type: 'GuestEPass',
            props: {
              passMode: 'ticket',
              showBrandLogo: true,
              logoColorMode: 'black',
              showQrCode: true,
              heading: 'SUCCESS.\nYOUR PASS HAS\nBEEN SENT.',
              venue: '707 EVENT SPACE',
              guestType: 'Public',
              eventTitle: projectTitle.value || '707 Activation',
              showFooterNotice: true,
              footerNoticeTitle: "DIDN'T RECEIVE THE EMAIL?",
              footerNoticeText: 'Check your spam folder or contact support',
              footerNoticeLinkWords: 'contact support',
              footerNoticeLinkUrl: '',
              isCtaEnabled: false,
              showButton: false,
              showStickyButton: false
            }
          }
        ]
        : kind === 'queue'
          ? [
            {
              id: `livequeuepass_${ts}`,
              type: 'LiveQueuePass',
              props: {
                passMode: 'queue',
                showBrandLogo: true,
                logoColorMode: 'black',
                heading: 'SUCCESS.\nYOU ARE IN QUEUE.',
                sampleQueueNumber: 42,
                sampleCalledNumber: 23,
                samplePartySize: 2,
                previewState: 'green',
                venue: '707 EVENT SPACE',
                guestType: 'Public',
                showFooterNotice: true,
                footerNoticeTitle: "DIDN'T RECEIVE THE EMAIL?",
                footerNoticeText: 'Check your spam folder or contact support',
                footerNoticeLinkWords: 'contact support',
                footerNoticeLinkUrl: '',
                isCtaEnabled: false,
                showButton: false,
                showStickyButton: false
              }
            }
          ]
          : [
            {
              id: `textbanner_${ts}_h`,
              type: 'TextBanner',
              props: {
                text: 'THANK YOU',
                content: 'THANK YOU',
                typographyStyle: 'heading-1',
                fontSize: '24px',
                fontWeight: 'medium',
                textAlign: 'center',
                color: '#000000'
              }
            },
            {
              id: `textbanner_${ts}_sub`,
              type: 'TextBanner',
              props: {
                text: 'Your submission has been received.',
                content: 'Your submission has been received.',
                typographyStyle: 'body-text',
                fontSize: '13px',
                fontWeight: 'normal',
                textAlign: 'center',
                color: '#525252'
              }
            }
          ];

    const pageName =
      kind === 'epass' ? 'Your E-Pass' : kind === 'queue' ? 'Live Queue Pass' : 'Thank You';
    const newPage: ActivationPage = {
      id: newPageId,
      brand_id: base?.brand_id || '1',
      brand_slug: base?.brand_slug || 'atmos',
      title: pageName,
      page_name: pageName,
      is_custom_name: true,
      slug: kind === 'epass' ? 'pass' : kind === 'queue' ? 'queue-pass' : 'thank-you',
      description: `${pageName} page`,
      status: 'draft',
      current_version: 1,
      widget_tree: widgets,
      page_settings: {
        seoTitle: pageName,
        seoDescription: '',
        theme: 'the-707-standard'
      },
      created_at: now,
      updated_at: now
    };

    pages.value.splice(insertAt, 0, newPage);

    // Wire the source page's CTA (or add a SUBMIT/CONTINUE button if missing) directly to the new ending page
    wirePageForwardCta(fromPageIndex, newPageId, { allowCreate: true, ts, now });

    if (kind === 'epass') {
      ensureTicketPage();
    }

    if (!opts.silent) {
      syncCanvasPageOrderToFlow();
      const syncedIdx = pages.value.findIndex(p => p.id === newPageId);
      const finalIdx = syncedIdx >= 0 ? syncedIdx : insertAt;
      activePageIndex.value = finalIdx;
      pushHistory();
      showToast(
        kind === 'epass'
          ? 'Added E-Pass & PDF Ticket and wired it automatically.'
          : kind === 'queue'
            ? 'Added Live Queue Pass and wired it automatically.'
            : 'Added Thank You page and wired it automatically.'
      );
      return finalIdx;
    }
    return insertAt;
  }

  function autoAddMissingContactFields(
    pageIndex: number,
    widgetId: string,
    opts: { silent?: boolean } = {}
  ): boolean {
    if (isReadOnlyViewer.value) return false;
    const page = pages.value[pageIndex];
    if (!page) return false;
    const form = page.widget_tree.find(w => w.id === widgetId);
    if (!form) return false;
    const fields = Array.isArray(form.props?.fields) ? [...form.props.fields] : [];
    const now = Date.now();
    const hasEmail = fields.some((f: any) => String(f?.type || '').toLowerCase() === 'email' || /email/i.test(String(f?.name || '')));
    const hasPhone = fields.some((f: any) => String(f?.type || '').toLowerCase() === 'tel' || /phone|whatsapp/i.test(String(f?.name || '')));
    if (!hasEmail) {
      fields.push({ id: `fld_email_${now}`, name: 'Email', placeholder: 'Email Address*', type: 'email', required: true, value: '' });
    }
    if (!hasPhone) {
      fields.push({ id: `fld_wa_${now + 1}`, name: 'WhatsApp', placeholder: 'WhatsApp Number*', type: 'tel', countryCode: '+62', required: true, value: '' });
    }
    form.props = { ...form.props, fields };
    page.updated_at = new Date().toISOString();
    if (!opts.silent) {
      pushHistory();
      showToast(`Added Email & WhatsApp contact fields to Page ${pageIndex + 1}.`);
    }
    return true;
  }

  function autoAddGoalFormStep(
    afterPageIndex: number,
    opts: { insertBeforeIdx?: number; silent?: boolean } = {}
  ): number {
    if (isReadOnlyViewer.value) return -1;
    const now = new Date().toISOString();
    const ts = Date.now();
    const base = pages.value[0];
    const maxInsertIdx = ticketPageIndex.value >= 0 ? ticketPageIndex.value : pages.value.length;

    // Canonical funnel guardrail: a Form step ALWAYS sits BEFORE any Pass / Confirmation ending page,
    // never appended after E-Pass / Live Queue Pass!
    const firstPassIdx = pages.value.findIndex(p => isPassFunnelPage(p));
    let insertAt: number;
    if (typeof opts.insertBeforeIdx === 'number' && opts.insertBeforeIdx >= 0) {
      insertAt = Math.min(opts.insertBeforeIdx, maxInsertIdx);
    } else if (firstPassIdx >= 0 && afterPageIndex >= firstPassIdx) {
      insertAt = Math.min(firstPassIdx, maxInsertIdx);
    } else {
      insertAt = Math.min(Math.max(afterPageIndex + 1, 0), maxInsertIdx);
    }

    const isRaffle = campaignGoal.value === 'raffle';
    const newPageId = `page_${ts}_form`;
    const nextFunnelAfter = pages.value[insertAt] && pages.value[insertAt].kind !== 'ticket'
      ? pages.value[insertAt].id
      : '';

    const formWidget: WidgetItem = isRaffle
      ? {
        id: `raffleform_${ts}`,
        type: 'RaffleForm',
        props: {
          title: 'ENTER RAFFLE',
          subtitle: 'One entry per verified guest.',
          heading: 'ENTER RAFFLE',
          subheading: 'One entry per verified guest.',
          titleTypographyStyle: 'heading-3',
          typographyStyle: 'heading-3',
          showSizePicker: true,
          sizeLabel: 'Select Size',
          sizeSystem: 'US Mens',
          sizeRequired: true,
          sizes: ['7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '12'],
          fields: [
            { id: `fld_name_${ts}`, name: 'Full Name', placeholder: 'Full Name*', type: 'text', required: true, value: '' },
            { id: `fld_email_${ts + 1}`, name: 'Email Address', placeholder: 'Email Address*', type: 'email', required: true, value: '' },
            { id: `fld_wa_${ts + 2}`, name: 'WhatsApp Number', placeholder: 'WhatsApp Number*', type: 'tel', countryCode: '+62', required: true, value: '' }
          ]
        }
      }
      : {
        id: `registrationform_${ts}`,
        type: 'RegistrationForm',
        props: {
          title: 'GUEST REGISTRATION',
          subtitle: 'Fill in your details below to register.',
          titleTypographyStyle: 'heading-3',
          typographyStyle: 'heading-3',
          fields: [
            { id: `fld_name_${ts}`, name: 'Full Name', placeholder: 'Full Name*', type: 'text', required: true, value: '' },
            { id: `fld_email_${ts + 1}`, name: 'Email Address', placeholder: 'Email Address*', type: 'email', required: true, value: '' },
            { id: `fld_wa_${ts + 2}`, name: 'WhatsApp Number', placeholder: 'WhatsApp Number*', type: 'tel', countryCode: '+62', required: true, value: '' }
          ]
        }
      };

    const newPage: ActivationPage = {
      id: newPageId,
      brand_id: base?.brand_id || '1',
      brand_slug: base?.brand_slug || 'atmos',
      title: isRaffle ? 'Raffle Entry' : 'Guest Registration',
      page_name: isRaffle ? 'Raffle Entry' : 'Guest Registration',
      is_custom_name: true,
      slug: isRaffle ? 'entry' : 'register',
      description: 'Guest registration step',
      status: 'draft',
      current_version: 1,
      widget_tree: [
        formWidget,
        {
          id: `widget-cta-${ts}`,
          type: 'ActionButton',
          props: {
            label: 'SUBMIT',
            variant: 'black',
            positionMode: 'sticky-bottom',
            stickyScope: 'current',
            actionType: 'submit',
            targetPageId: nextFunnelAfter
          }
        }
      ],
      page_settings: {
        seoTitle: isRaffle ? 'Raffle Entry' : 'Guest Registration',
        seoDescription: '',
        theme: 'the-707-standard'
      },
      created_at: now,
      updated_at: now
    };

    pages.value.splice(insertAt, 0, newPage);

    // Wire the true preceding page (insertAt - 1) to this new form page — never a Pass or Ticket page!
    const prevPageIdx = insertAt - 1;
    if (prevPageIdx >= 0) {
      wirePageForwardCta(prevPageIdx, newPageId, { allowCreate: true, ts, now });
    }

    if (!opts.silent) {
      syncCanvasPageOrderToFlow();
      const syncedIdx = pages.value.findIndex(p => p.id === newPageId);
      const finalIdx = syncedIdx >= 0 ? syncedIdx : insertAt;
      activePageIndex.value = finalIdx;
      pushHistory();
      showToast(`Added ${isRaffle ? 'Raffle Entry' : 'Registration Form'} page and wired it automatically.`);
      return finalIdx;
    }
    return insertAt;
  }

  function openAddContentOnPage(pageIndex: number): boolean {
    if (isReadOnlyViewer.value) return false;
    if (pageIndex < 0 || pageIndex >= pages.value.length) return false;
    if (isReviewGateMode.value) {
      returnToReviewPending.value = true;
    }
    focusPage(pageIndex);
    openWidgetSidebar();
    nextTick(() => {
      openWidgetSidebar();
    });
    return true;
  }

  function quickAddRegistrationFormForEPass(epassPageIndex: number): boolean {
    if (isReadOnlyViewer.value) return false;
    // Target the page right before the E-Pass if one exists; otherwise target the first funnel page
    let targetIdx = -1;
    for (let i = epassPageIndex - 1; i >= 0; i--) {
      if (pages.value[i] && pages.value[i].kind !== 'ticket') {
        targetIdx = i;
        break;
      }
    }
    if (targetIdx < 0) {
      targetIdx = pages.value.findIndex(p => p.kind !== 'ticket');
    }
    if (targetIdx < 0) return false;
    const targetPage = pages.value[targetIdx];
    const newFormId = `widget-form-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    targetPage.widget_tree.push({
      id: newFormId,
      type: 'RegistrationForm',
      props: {
        title: 'GUEST REGISTRATION',
        subtitle: 'Fill in your details below to register.',
        titleTypographyStyle: 'heading-3',
        typographyStyle: 'heading-3',
        fields: [
          { id: `fld-name-${Date.now()}`, name: 'Full Name', placeholder: 'Full Name*', type: 'text', required: true, value: '' },
          { id: `fld-email-${Date.now() + 1}`, name: 'Email Address', placeholder: 'Email Address*', type: 'email', required: true, value: '' },
          { id: `fld-phone-${Date.now() + 2}`, name: 'WhatsApp Number', placeholder: 'WhatsApp Number*', type: 'tel', countryCode: '+62', required: true, value: '' }
        ]
      }
    });
    targetPage.updated_at = new Date().toISOString();
    pushHistory();

    focusPage(targetIdx);
    selectWidget(newFormId);
    openFormSidebar();
    nextTick(() => {
      selectWidget(newFormId);
      openFormSidebar();
    });
    showToast(`Added Registration Form on Page ${targetIdx + 1} — customize fields in the sidebar.`);
    return true;
  }

  function openIssueForFix(issue: AuditIssue) {
    if (isReviewGateMode.value) {
      returnToReviewPending.value = true;
    }
    isPreFlightOpen.value = false;
    focusedAuditIssueId.value = null;
    pinnedAuditPageId.value = null;

    if (issue.code === 'unreachable_page' && issue.linkFromPageIndex !== undefined && issue.linkFromWidgetId) {
      focusPage(issue.linkFromPageIndex);
      selectWidget(issue.linkFromWidgetId);
      if (issue.linkFromWidgetType === 'HeroDrop') {
        openMediaSidebar();
      } else if (issue.linkFromWidgetType === 'AccessVerification') {
        openVerificationSidebar();
      } else {
        openButtonSidebar();
      }
      return;
    }

    focusPage(issue.pageIndex);

    if (issue.code === 'open_comments') {
      toggleCommentsPanel(true);
      return;
    }

    if (issue.widgetId) {
      selectWidget(issue.widgetId);
      switch (issue.widgetType) {
        case 'ActionButton':
          openButtonSidebar();
          break;
        case 'HeroDrop':
          openMediaSidebar();
          break;
        case 'RegistrationForm':
        case 'RaffleForm':
        case 'RsvpForm':
          openFormSidebar();
          break;
        case 'MultipleChoice':
          openChoiceSidebar();
          break;
        case 'TextBanner':
          openTextSidebar();
          break;
        case 'DocumentUpload':
          openDocumentSidebar();
          break;
        case 'AccessVerification':
          openVerificationSidebar();
          break;
        case 'GuestEPass':
        case 'LiveQueuePass':
          openEPassSidebar();
          break;
        default:
          break;
      }
    }
  }

  function togglePages() {
    if (isPagesOpen.value) {
      closePages();
    } else {
      openPages();
    }
  }

  /**
   * Preview is where the funnel is tested like a guest would: typing, picking
   * options, submitting. None of that is design. The pages are snapshotted on
   * the way in and restored on the way out, and autosave waits meanwhile, so
   * a test run never changes the project (designers' pre-selected options
   * included).
   */
  let previewSnapshot: string | null = null;

  function enterPreview() {
    const wasInOverview = isPagesOpen.value;
    closeAllSidebars();
    isPagesOpen.value = false;
    isReviewGateMode.value = false;
    returnToOverviewAfterPreview.value = wasInOverview;
    if (previewSnapshot === null) previewSnapshot = JSON.stringify(pages.value);
    isPreviewMode.value = true;
    isTestFormModalOpen.value = true;
  }

  function exitPreview() {
    isPreviewMode.value = false;
    isTestFormModalOpen.value = false;
    if (previewSnapshot !== null) {
      const snapshot = previewSnapshot;
      previewSnapshot = null;
      pages.value = JSON.parse(snapshot);
    }
    if (returnToOverviewAfterPreview.value) {
      returnToOverviewAfterPreview.value = false;
      openPages();
    }
  }

  function togglePreviewMode() {
    if (isPreviewMode.value) exitPreview();
    else enterPreview();
  }

  function openPreviewMode() {
    enterPreview();
  }

  function closePreviewMode() {
    exitPreview();
  }

  function closeAllSidebars() {
    cleanupEmptyTextWidgets();
    isHeroFreeDragActive.value = false;
    isAddMenuOpen.value = false;
    isWidgetSidebarOpen.value = false;
    isMediaSidebarOpen.value = false;
    isMediaGalleryOpen.value = false;
    isTextSidebarOpen.value = false;
    isButtonSidebarOpen.value = false;
    isChoiceSidebarOpen.value = false;
    isFormSidebarOpen.value = false;
    isDocumentSidebarOpen.value = false;
    isVerificationSidebarOpen.value = false;
    isMenuCatalogSidebarOpen.value = false;
    isEngravingSidebarOpen.value = false;
    isTimeSlotSidebarOpen.value = false;
    isRulesBriefingSidebarOpen.value = false;
    isModalSidebarOpen.value = false;
    isEPassSidebarOpen.value = false;
    isTicketSidebarOpen.value = false;
    isEmailSidebarOpen.value = false;
    isLayersOpen.value = false;
  }

  function addMediaBannerWidget(ratio: string, index?: number) {
    const check = canAddWidget('HeroDrop');
    if (!check.allowed) {
      if (check.reason) showToast(check.reason);
      return;
    }
    const isButtonsRatio = ratio === 'Buttons';
    addWidget('HeroDrop', index, {
      ratio,
      isSolidSpace: true,
      title: '',
      headline: '',
      subtitle: '',
      subheadline: '',
      showBannerText: !isButtonsRatio,
      buttonText: isButtonsRatio ? 'Action' : '',
      badge: '',
      mediaFit: 'Fill the screen',
      isOverlayEnabled: false,
      overlayOpacity: 50,
      isCtaEnabled: isButtonsRatio,
      isBrandLogoEnabled: false
    });
    openMediaSidebar(ratio);
  }

  function resetPan() {
    centerCanvasOnPage(activePageIndex.value);
  }

  function formatRelativeTime(dateString: string): string {
    if (!dateString) return 'Just now';
    const now = Date.now();
    const date = new Date(dateString).getTime();
    const diff = Math.max(0, now - date);

    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} min${minutes === 1 ? '' : 's'} ago`;
    if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
    if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
    if (months < 12) return `${months} month${months === 1 ? '' : 's'} ago`;
    return `${years} year${years === 1 ? '' : 's'} ago`;
  }

  function persistProjectsLocally() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects.value));
      }
    } catch (e) {
      console.warn('[EditorStore] Failed to persist projects locally:', e);
    }
  }

  const syncChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('707_project_sync') : null;

  function broadcastProjectUpdate() {
    try {
      syncChannel?.postMessage({ type: 'PROJECTS_UPDATED', timestamp: Date.now() });
    } catch { }
  }

  async function loadProjects() {
    try {
      const res = await apiFetch('/api/pages');
      if (res.ok) {
        const json = await res.json();
        if (json && json.success && Array.isArray(json.data)) {
          const serverList: ProjectItem[] = json.data;
          // Projects the server says were deleted. A local copy of one of these
          // must be dropped, not treated as an offline draft — re-uploading it
          // is what made deletes undo themselves across devices.
          const deletedIds = new Set<string>(Array.isArray(json.deleted) ? json.deleted : []);
          const localList = getStoredProjects().filter(p => !deletedIds.has(p.id));

          const mergedMap = new Map<string, ProjectItem>();

          // 1. Cloud server data is authoritative across devices
          serverList.forEach(p => mergedMap.set(p.id, p));

          // 2. Preserve any local-only offline projects or local edits with newer timestamp
          const pendingSync: ProjectItem[] = [];
          localList.forEach(localProj => {
            const existing = mergedMap.get(localProj.id);
            if (!existing) {
              // The server only lists this account's projects, so a local copy
              // of someone else's (cached before that was enforced) is stale,
              // not an offline draft — drop it instead of re-uploading it.
              if (!isVisibleToCurrentUser(localProj)) return;
              mergedMap.set(localProj.id, localProj);
              pendingSync.push(localProj);
            } else {
              const localTime = new Date(localProj.updated_at || 0).getTime();
              const serverTime = new Date(existing.updated_at || 0).getTime();
              if (localTime > serverTime) {
                mergedMap.set(localProj.id, localProj);
                pendingSync.push(localProj);
              }
            }
          });

          const combined = Array.from(mergedMap.values()).sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
          projects.value = combined;
          persistProjectsLocally();

          // Push any local offline drafts up to cloud server so other devices see them
          if (pendingSync.length > 0) {
            Promise.allSettled(
              pendingSync.map(p =>
                apiFetch('/api/pages', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(p),
                  keepalive: true
                })
              )
            ).catch(err => console.warn('[EditorStore] Background cloud sync error:', err));
          }

          return;
        }
      }
    } catch (e) {
      console.warn('[EditorStore] API fetch pages error:', e);
    }
  }

  async function deleteProject(projectId: string) {
    // A save queued for the project being deleted must not run after it.
    if (currentProjectId.value === projectId && saveDebounceTimer) {
      clearTimeout(saveDebounceTimer);
      saveDebounceTimer = null;
    }
    projects.value = projects.value.filter(p => p.id !== projectId);
    persistProjectsLocally();
    broadcastProjectUpdate();
    if (currentProjectId.value === projectId) {
      currentProjectId.value = '';
      projectTitle.value = 'Untitled Activation Drop';
      pages.value = [
        {
          id: `page_${Date.now()}`,
          brand_id: '1',
          brand_slug: 'atmos',
          title: 'Landing Page',
          page_name: 'Landing Page',
          slug: 'landing-page',
          description: '',
          status: 'draft',
          current_version: 1,
          widget_tree: [],
          page_settings: {
            seoTitle: 'Landing Page',
            seoDescription: '',
            theme: 'the-707-standard'
          },
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ];
    }
    try {
      await apiFetch(`/api/pages/${projectId}`, {
        method: 'DELETE',
        keepalive: true
      });
    } catch (e) {
      console.error('[EditorStore] Failed to delete project on cloud server:', e);
    }
  }

  async function duplicateProject(projectId: string): Promise<ProjectItem | null> {
    const sourceProj = projects.value.find(p => p.id === projectId);
    if (!sourceProj) return null;

    const authStore = useAuthStore();
    const id = `proj-${Date.now()}`;
    const now = new Date().toISOString();
    const newTitle = `${sourceProj.title} (Copy)`;
    const newSlug = `${sourceProj.slug || 'drop'}-copy`.replace(/-+/g, '-');

    const sourcePages = (sourceProj.pages && sourceProj.pages.length > 0)
      ? sourceProj.pages
      : [
        {
          id: `page_${Date.now()}`,
          brand_id: sourceProj.brand_id || '1',
          brand_slug: sourceProj.brand_slug || 'atmos',
          title: 'Landing Page',
          page_name: 'Landing Page',
          slug: newSlug,
          description: sourceProj.description || '',
          status: 'draft' as const,
          current_version: 1,
          widget_tree: sourceProj.widget_tree || [],
          page_settings: sourceProj.page_settings,
          created_at: now,
          updated_at: now
        }
      ];

    const clonedPages: ActivationPage[] = sourcePages.map((p, idx) => ({
      ...JSON.parse(JSON.stringify(p)),
      id: `page_${Date.now()}_${idx}`,
      slug: idx === 0 ? newSlug : (p.slug || `page-${idx + 1}`),
      status: 'draft' as const,
      current_version: 1,
      created_at: now,
      updated_at: now
    }));

    const newProject: ProjectItem = {
      id,
      title: newTitle,
      brand_slug: sourceProj.brand_slug,
      slug: newSlug,
      status: 'draft',
      current_version: 1,
      widget_tree: JSON.parse(JSON.stringify(clonedPages[0]?.widget_tree || [])),
      pages: clonedPages,
      page_settings: clonedPages[0]?.page_settings,
      owner_id: authStore.currentUser?.id || sourceProj.owner_id || '',
      owner_email: authStore.currentUser?.email || sourceProj.owner_email || '',
      created_by: authStore.currentUser?.name || authStore.currentUser?.email || 'User',
      created_at: now,
      updated_at: now
    };

    projects.value.unshift(newProject);
    persistProjectsLocally();
    broadcastProjectUpdate();

    apiFetch('/api/pages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProject),
      keepalive: true
    }).catch(err => console.warn('Failed to sync duplicated project to API:', err));

    return newProject;
  }

  /**
   * Replaces any embedded base64 image in the live pages with an uploaded URL.
   *
   * An 18 MB image becomes ~24 MB of base64, and the tree is sent twice
   * (widget_tree and pages), so one image pushed the save body to 47 MB and the
   * request died at the proxy with a 502 — the project, and the image with it,
   * was never stored. Uploading first keeps the save payload a few KB no matter
   * how large the picture is.
   */
  async function uploadInlineImages(): Promise<void> {
    const pending: Array<{ holder: any; key: string; dataUrl: string }> = [];

    const scan = (node: any) => {
      if (Array.isArray(node)) return node.forEach(scan);
      if (!node || typeof node !== 'object') return;
      for (const [key, child] of Object.entries(node)) {
        if (typeof child === 'string' && child.startsWith('data:image/')) {
          if (child.length > 12000) pending.push({ holder: node, key, dataUrl: child });
        } else {
          scan(child);
        }
      }
    };
    scan(pages.value);

    if (pending.length === 0) return;

    // Identical images share one upload.
    const uploaded = new Map<string, string>();
    for (const item of pending) {
      try {
        let url = uploaded.get(item.dataUrl);
        if (!url) {
          const saved = await uploadMediaDirectly({ dataUrl: item.dataUrl, category: 'Photos' });
          if (!saved?.url || saved.url.startsWith('data:')) continue;
          url = saved.url;
          uploaded.set(item.dataUrl, url);
        }
        item.holder[item.key] = url;
      } catch (err) {
        // Keep the inline copy: the picture still shows, and the server
        // externalises it on save as a second line of defence.
        console.warn('[EditorStore] Could not upload an embedded image before saving:', err);
      }
    }
  }

  /** True when the most recent save never reached the server. */
  const saveFailed = ref<boolean>(false);

  async function retrySave(projectData: ProjectItem): Promise<boolean> {
    for (const wait of [700, 1800]) {
      await new Promise(resolve => setTimeout(resolve, wait));
      try {
        const res = await apiFetch('/api/pages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(projectData)
        });
        if (res.ok) return true;
        // A refusal from the server is an answer, not a dropped packet.
        if (res.status >= 400 && res.status < 500) return false;
      } catch {
        /* try again */
      }
    }
    return false;
  }

  async function saveCurrentProject(): Promise<ProjectItem | null> {
    // Saving only ever updates the open project; projects are created by
    // New Project / Duplicate / templates, which give them an id. Without
    // this, deleting the open project reset the editor to a blank
    // "Untitled Activation Drop", autosave saw no id and created a new
    // project from it — the ghost that appeared after every delete.
    if (!currentProjectId.value) return null;
    if (isReadOnlyViewer.value) return null;

    if (isTemplateMode.value && activeTemplateId.value) {
      isSaving.value = true;
      try {
        await uploadInlineImages();
        const brandStore = useBrandStore();
        const designPages: ActivationPage[] = stripTextAnswers(JSON.parse(previewSnapshot ?? JSON.stringify(pages.value)));
        const masterWidgets = designPages[0]?.widget_tree || [];
        const cleanTitle = projectTitle.value.trim() || 'Untitled Template';
        await brandStore.updateTemplate(activeTemplateId.value, {
          name: cleanTitle,
          widget_tree: masterWidgets
        });
        saveFailed.value = false;
        lastSavedAt.value = new Date();
      } catch (err) {
        console.warn('[EditorStore] Failed to sync template to API:', err);
        saveFailed.value = true;
      } finally {
        isSaving.value = false;
      }
      return null;
    }

    isSaving.value = true;
    const saveActId = 'editor-project-save';
    const saveDelayTimer = setTimeout(() => {
      if (isSaving.value) {
        startActivity('Saving campaign…', { id: saveActId });
      }
    }, 350);
    await uploadInlineImages();
    const now = new Date().toISOString();
    const existingIndex = projects.value.findIndex(p => p.id === currentProjectId.value);
    const existingProj = existingIndex >= 0 ? projects.value[existingIndex] : null;

    const brandStore = useBrandStore();
    const authStore = useAuthStore();
    const assignedBrands = (authStore.currentUser?.assignedBrands || [])
      .map(b => String(b || '').toLowerCase().replace(/[^a-z0-9_-]/g, ''))
      .filter(Boolean);
    const hasAllBrands = authStore.isSuperAdmin || assignedBrands.includes('all');
    const userBrand = assignedBrands[0];

    const pageBrandSlug = String(pages.value[0]?.brand_slug || currentPage.value?.brand_slug || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
    let resolvedBrandSlug = pageBrandSlug;

    if (!hasAllBrands && userBrand) {
      // Allow keeping an explicitly assigned brand when the user belongs to multiple brands;
      // otherwise lock single-brand users to their assigned brand.
      if (!resolvedBrandSlug || !assignedBrands.includes(resolvedBrandSlug)) {
        resolvedBrandSlug = userBrand;
      }
    } else if (!resolvedBrandSlug) {
      if (brandStore.activeBrand?.slug) {
        resolvedBrandSlug = brandStore.activeBrand.slug.toLowerCase().replace(/[^a-z0-9_-]/g, '');
      } else if (existingProj?.brand_slug) {
        resolvedBrandSlug = existingProj.brand_slug.toLowerCase().replace(/[^a-z0-9_-]/g, '');
      } else {
        resolvedBrandSlug = 'atmos';
      }
    }

    pages.value.forEach(p => {
      p.brand_slug = resolvedBrandSlug;
    });
    if (currentPage.value) {
      currentPage.value.brand_slug = resolvedBrandSlug;
    }

    const cleanProjectTitle = projectTitle.value.trim() || 'Untitled Activation Drop';
    const cleanProjectSlug = cleanProjectTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    // Master campaign slug must ALWAYS represent the landing page (Page 0) or existing project slug,
    // never an ephemeral sub-page slug like 'page-2' or 'page-3'.
    const masterSlug = existingProj?.slug || pages.value[0]?.slug || cleanProjectSlug || 'untitled-drop';
    if (pages.value[0] && (!pages.value[0].slug || pages.value[0].slug.startsWith('page-'))) {
      pages.value[0].slug = masterSlug;
    }
    // What is saved is the design: during preview that is the snapshot taken
    // on entry, and text answers are never part of it.
    const designPages: ActivationPage[] = stripTextAnswers(JSON.parse(previewSnapshot ?? JSON.stringify(pages.value)));
    const masterWidgets = designPages[0]?.widget_tree || [];
    const masterStatus = existingProj?.status || pages.value[0]?.status || currentPage.value?.status || 'draft';

    const projectData: ProjectItem = {
      id: currentProjectId.value || `proj-${Date.now()}`,
      title: cleanProjectTitle,
      brand_slug: resolvedBrandSlug,
      slug: masterSlug,
      status: masterStatus,
      current_version: currentPage.value?.current_version || 1,
      widget_tree: JSON.parse(JSON.stringify(masterWidgets)),
      pages: designPages,
      page_settings: designPages[0]?.page_settings || currentPage.value?.page_settings,
      owner_id: existingProj?.owner_id || authStore.currentUser?.id || (authStore.isSuperAdmin ? 'superadmin_master' : ''),
      owner_email: existingProj?.owner_email || authStore.currentUser?.email || (authStore.isSuperAdmin ? 'admin@707designstudio.internal' : ''),
      created_by: existingProj?.created_by || authStore.currentUser?.name || authStore.currentUser?.email || (authStore.isSuperAdmin ? 'Superadmin' : ''),
      collaborators: existingProj?.collaborators || [],
      access_mode: existingProj?.access_mode,
      created_at: existingProj ? existingProj.created_at : now,
      updated_at: now,
      // Owned by the server; carried along so the header keeps its state between saves.
      live_version: existingProj?.live_version,
      draft_version: existingProj?.draft_version,
      build_version: existingProj?.build_version,
      published_at: existingProj?.published_at,
      published_by: existingProj?.published_by,
      pending_update_at: existingProj?.pending_update_at,
      has_unpublished_changes: existingProj?.has_unpublished_changes
    };

    if (existingIndex >= 0) {
      projects.value[existingIndex] = projectData;
    } else {
      projects.value.unshift(projectData);
      currentProjectId.value = projectData.id;
    }

    // Sort projects so newest is at the top
    projects.value.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
    lastSavedAt.value = new Date();
    persistProjectsLocally();
    broadcastProjectUpdate();

    // Async sync to server with keepalive
    try {
      const res = await apiFetch('/api/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectData),
        keepalive: true
      });
      if (!res.ok) {
        console.warn('[EditorStore] Server returned error saving project:', res.status);
        saveFailed.value = true;
      } else {
        saveFailed.value = false;
        lastSavedAt.value = new Date();
        // The server says whether this save now differs from the live version.
        const saved = await res.json().catch(() => null);
        if (saved?.data?.id === projectData.id) {
          const target = projects.value.find(p => p.id === projectData.id);
          if (target) {
            target.status = saved.data.status;
            target.live_version = saved.data.live_version;
            target.draft_version = saved.data.draft_version;
            target.build_version = saved.data.build_version;
            target.published_at = saved.data.published_at;
            target.pending_update_at = saved.data.pending_update_at;
            target.has_unpublished_changes = saved.data.has_unpublished_changes;
          }
        }

        // Sync Editor Email Design into Queue Settings so Campaign Hub & live SMTP mailer stay 1:1
        const emailPg = pages.value.find(p => p.kind === 'email');
        if (emailPg && projectData.id) {
          const emailDesign = resolveEmailDesign(emailPg);
          apiFetch('/api/submissions/queue-settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              page_id: projectData.id,
              settings: {
                emailTemplates: {
                  pass: emailDesign.pass,
                  applicationReceived: emailDesign.applicationReceived,
                  declined: emailDesign.declined,
                  waitlist: emailDesign.waitlist,
                  promoted: emailDesign.promoted,
                  ready: emailDesign.ready,
                  reminder: emailDesign.reminder
                }
              }
            }),
            keepalive: true
          }).catch(() => { });
        }
      }
      return projectData;
    } catch (err) {
      // The link to this server drops roughly one request in twenty, so a
      // single failure usually means a lost packet rather than a real problem.
      // Retry before giving up — and if it still fails, say so instead of
      // leaving the header claiming the work was saved.
      const retried = await retrySave(projectData);
      if (!retried) {
        console.warn('[EditorStore] Failed to sync page to API:', err);
        saveFailed.value = true;
      } else {
        saveFailed.value = false;
        lastSavedAt.value = new Date();
      }
      return projectData;
    } finally {
      clearTimeout(saveDelayTimer);
      removeActivity(saveActId);
      isSaving.value = false;
    }
  }

  function createNewProject(
    title: string,
    slug?: string,
    widgets?: WidgetItem[],
    brandSlug?: string,
    eventConfig?: EventConfig,
    goalOptions?: { goal?: CampaignGoal; useRecommendedFlow?: boolean }
  ): ProjectItem {
    exitTemplateMode();
    returnToReviewPending.value = false;
    const id = `proj-${Date.now()}`;
    const now = new Date().toISOString();
    const cleanTitle = title.trim() || 'Untitled Activation Drop';
    const cleanSlug = slug || cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const brandStore = useBrandStore();
    const authStore = useAuthStore();
    const userBrand = authStore.currentUser?.assignedBrands?.[0];
    const targetBrandSlug = (brandSlug || (!authStore.isSuperAdmin && userBrand && userBrand !== 'all'
      ? userBrand
      : (brandStore.activeBrand?.slug || userBrand || 'atmos'))).toLowerCase().replace(/[^a-z0-9_-]/g, '');

    const initialWidgets = widgets ? JSON.parse(JSON.stringify(widgets)) : [];
    const chosenGoal: CampaignGoal = goalOptions?.goal || 'auto';

    const initialPages: ActivationPage[] =
      !widgets?.length && goalOptions?.useRecommendedFlow && chosenGoal !== 'auto'
        ? buildGoalStarterPages(chosenGoal, {
          title: cleanTitle,
          slug: cleanSlug,
          brandSlug: targetBrandSlug,
          eventConfig,
          useRecommendedFlow: true
        })
        : [
          {
            id: `page_${Date.now()}`,
            brand_id: '1',
            brand_slug: targetBrandSlug,
            title: 'Landing Page',
            page_name: 'Landing Page',
            slug: cleanSlug,
            description: `RSVP activation for ${cleanTitle}`,
            status: 'draft',
            current_version: 1,
            widget_tree: initialWidgets,
            page_settings: {
              seoTitle: cleanTitle,
              seoDescription: `Enter the official 707 activation for ${cleanTitle}.`,
              theme: 'the-707-standard',
              eventConfig: eventConfig || { eventType: 'single', eventDate: '' },
              campaignGoal: chosenGoal,
              ignoredAuditIssueIds: []
            },
            created_at: now,
            updated_at: now
          }
        ];

    const rootWidgets = initialPages[0]?.widget_tree || [];

    const newProject: ProjectItem = {
      id,
      title: cleanTitle,
      brand_slug: targetBrandSlug,
      slug: cleanSlug,
      status: 'draft',
      current_version: 1,
      widget_tree: JSON.parse(JSON.stringify(rootWidgets)),
      pages: initialPages,
      owner_id: authStore.currentUser?.id || (authStore.isSuperAdmin ? 'superadmin_master' : ''),
      owner_email: authStore.currentUser?.email || (authStore.isSuperAdmin ? 'admin@707designstudio.internal' : ''),
      created_by: authStore.currentUser?.name || authStore.currentUser?.email || (authStore.isSuperAdmin ? 'Superadmin' : ''),
      collaborators: [],
      access_mode: 'invite_only',
      created_at: now,
      updated_at: now,
      event_config: eventConfig || { eventType: 'single', eventDate: '' }
    };

    projects.value.unshift(newProject);
    currentProjectId.value = id;
    projectTitle.value = cleanTitle;
    pages.value = JSON.parse(JSON.stringify(initialPages));
    persistProjectsLocally();
    broadcastProjectUpdate();

    activePageIndex.value = 0;
    centerCanvasOnPage(0);
    selectedWidgetId.value = rootWidgets.length > 0 ? rootWidgets[0].id : null;
    closeAllSidebars();

    // Async sync to server with keepalive
    apiFetch('/api/pages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProject),
      keepalive: true
    }).catch(err => console.warn('Failed to sync new project to API:', err));

    return newProject;
  }

  function openProjectById(projectId: string) {
    exitTemplateMode();
    const authStore = useAuthStore();
    if (!authStore.isAuthenticated) return;

    // Only allow opening if project is owned or accessible by user
    const proj = userProjects.value.find(p => p.id === projectId || p.title === projectId);
    if (!proj) {
      console.warn(`[EditorStore] Project not accessible or not owned by user: ${projectId}`);
      return;
    }

    currentProjectId.value = proj.id;
    projectTitle.value = proj.title;

    if (proj.pages && proj.pages.length > 0) {
      pages.value = JSON.parse(JSON.stringify(proj.pages));
      pages.value.forEach((p, idx) => syncPageName(p, idx));
    } else {
      pages.value = [
        {
          id: `page_${Date.now()}`,
          brand_id: proj.brand_id || '1',
          brand_slug: proj.brand_slug || 'atmos',
          title: 'Landing Page',
          page_name: 'Landing Page',
          slug: proj.slug,
          description: proj.description || '',
          status: proj.status || 'draft',
          current_version: proj.current_version || 1,
          widget_tree: JSON.parse(JSON.stringify(proj.widget_tree || [])),
          page_settings: proj.page_settings || {
            seoTitle: proj.title,
            seoDescription: proj.description || '',
            theme: 'the-707-standard'
          },
          created_at: proj.created_at,
          updated_at: proj.updated_at
        }
      ];
    }
    activePageIndex.value = 0;
    centerCanvasOnPage(0);
    selectedWidgetId.value = pages.value[0]?.widget_tree?.length ? pages.value[0].widget_tree[0].id : null;
    closeAllSidebars();
  }

  function openTemplateInStudio(tpl: GlobalTemplate) {
    isTemplateMode.value = true;
    activeTemplateId.value = tpl.id;
    activeTemplateData.value = JSON.parse(JSON.stringify(tpl));
    currentProjectId.value = `tpl_studio_${tpl.id}`;
    projectTitle.value = tpl.name;

    const initialWidgets = tpl.widget_tree ? JSON.parse(JSON.stringify(tpl.widget_tree)) : [];

    const templatePage: ActivationPage = {
      id: `tpl_page_${tpl.id}`,
      brand_id: 'global',
      brand_slug: 'atmos',
      title: tpl.name,
      page_name: 'Template Layout',
      slug: tpl.slug || tpl.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: tpl.description || '',
      status: tpl.status || 'published',
      current_version: 1,
      widget_tree: initialWidgets,
      page_settings: {
        seoTitle: tpl.name,
        seoDescription: tpl.description || `Template preset for ${tpl.name}`,
        theme: 'the-707-standard'
      },
      created_at: tpl.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    pages.value = [templatePage];
    activePageIndex.value = 0;
    centerCanvasOnPage(0);
    selectedWidgetId.value = initialWidgets.length > 0 ? initialWidgets[0].id : null;
    closeAllSidebars();
  }

  function exitTemplateMode() {
    isTemplateMode.value = false;
    activeTemplateId.value = null;
    activeTemplateData.value = null;
  }

  // Auto-sync project updates when editing
  let saveDebounceTimer: any = null;
  // --- Live Collaboration Sync & Owner-Controlled Sharing (Studio 2.0) ---
  function applyRemoteCanvasSync(payload: CanvasSyncPayload) {
    if (!payload || payload.projectId !== currentProjectId.value) return;
    if (!Array.isArray(payload.pages) || payload.pages.length === 0) return;

    isApplyingRemoteSync.value = true;
    try {
      const incomingPages: ActivationPage[] = JSON.parse(JSON.stringify(payload.pages));
      incomingPages.forEach((p, idx) => syncPageName(p, idx));
      pages.value = incomingPages;

      if (typeof payload.title === 'string' && payload.title.trim()) {
        projectTitle.value = payload.title;
      }

      if (activePageIndex.value >= incomingPages.length) {
        activePageIndex.value = Math.max(0, incomingPages.length - 1);
      }

      // Keep local projects list mirrored without pushing another write back to the server
      const idx = projects.value.findIndex(p => p.id === payload.projectId);
      if (idx >= 0) {
        projects.value[idx] = {
          ...projects.value[idx],
          title: projectTitle.value,
          pages: JSON.parse(JSON.stringify(incomingPages)),
          widget_tree: JSON.parse(JSON.stringify(incomingPages[0]?.widget_tree || [])),
          updated_at: new Date(payload.updatedAt || Date.now()).toISOString()
        };
        persistProjectsLocally();
      }
    } finally {
      nextTick(() => {
        isApplyingRemoteSync.value = false;
      });
    }
  }

  function applyRemoteCollaboratorsUpdate(
    projectId: string,
    collaborators: ProjectCollaborator[],
    accessMode: ProjectAccessMode
  ) {
    const idx = projects.value.findIndex(p => p.id === projectId);
    if (idx >= 0) {
      projects.value[idx] = {
        ...projects.value[idx],
        collaborators: JSON.parse(JSON.stringify(collaborators || [])),
        access_mode: accessMode
      };
      persistProjectsLocally();
    }

    if (currentProjectId.value === projectId) {
      const newRole = getEffectiveProjectRole(projects.value[idx]);
      if (newRole === 'viewer') {
        closeAllSidebars();
        selectedWidgetId.value = null;
        showToast('Your access was changed to View Only.');
      } else if (newRole === null) {
        closeAllSidebars();
        selectedWidgetId.value = null;
        showToast('Your access to this campaign was removed by the owner.');
      }
    }
  }

  async function fetchEligibleCollaborators(projectId: string): Promise<Array<{
    userId: string;
    name: string;
    email: string;
    initials: string;
    avatarUrl?: string;
    role: string;
    assignedBrands: string[];
  }>> {
    try {
      const json = await apiJson<{ success: boolean; data: any[] }>(
        `/api/pages/${encodeURIComponent(projectId)}/eligible-collaborators`
      );
      return Array.isArray(json?.data) ? json.data : [];
    } catch (err) {
      console.warn('[EditorStore] Could not load eligible collaborators:', err);
      return [];
    }
  }

  async function updateProjectCollaborators(
    projectId: string,
    collaborators: ProjectCollaborator[],
    accessMode: ProjectAccessMode = 'invite_only'
  ): Promise<{ ok: boolean; error?: string; data?: ProjectItem }> {
    try {
      const json = await apiJson<{ success: boolean; data: ProjectItem }>(
        `/api/pages/${encodeURIComponent(projectId)}/collaborators`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ collaborators, access_mode: accessMode })
        }
      );
      if (json?.data) {
        applyServerProject(json.data);
      }
      return { ok: true, data: json?.data };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Could not update collaborators.' };
    }
  }

  // --- Figma-Style Live Canvas & Widget Comments Actions ---
  function toggleCommentMode(force?: boolean) {
    const next = typeof force === 'boolean' ? force : !isCommentMode.value;
    if (next) {
      closeAllSidebars();
      selectedWidgetId.value = null;
      isCommentMode.value = true;
      isCommentsPanelOpen.value = true;
      showCommentPins.value = true;
    } else {
      isCommentMode.value = false;
      isCommentsPanelOpen.value = false;
      draftCommentAnchor.value = null;
    }
  }

  function toggleCommentsPanel(force?: boolean) {
    const next = typeof force === 'boolean' ? force : !isCommentsPanelOpen.value;
    isCommentsPanelOpen.value = next;
    if (next) {
      showCommentPins.value = true;
      selectedWidgetId.value = null;
      isWidgetSidebarOpen.value = false;
      isLayersOpen.value = false;
      isMediaGalleryOpen.value = false;
    }
  }

  function startDraftComment(anchor: DraftCommentAnchor) {
    activeCommentThreadId.value = null;
    draftCommentAnchor.value = anchor;
    showCommentPins.value = true;
  }

  function cancelDraftComment() {
    draftCommentAnchor.value = null;
  }

  function openCommentThread(threadId: string | null) {
    draftCommentAnchor.value = null;
    activeCommentThreadId.value = threadId;
    if (!threadId) return;
    showCommentPins.value = true;
    const thread = currentProjectComments.value.find(c => c.id === threadId);
    if (!thread) return;
    const targetIdx = pages.value.findIndex(p => p.id === thread.pageId);
    const resolvedIdx = targetIdx >= 0 ? targetIdx : Math.min(thread.pageIndex, Math.max(0, pages.value.length - 1));
    if (resolvedIdx >= 0 && resolvedIdx !== activePageIndex.value) {
      focusPage(resolvedIdx);
    }
  }

  function applyRemoteCommentsUpdate(projectId: string, comments: CanvasCommentThread[]) {
    const idx = projects.value.findIndex(p => p.id === projectId);
    if (idx >= 0) {
      projects.value[idx] = {
        ...projects.value[idx],
        comments: Array.isArray(comments) ? comments : []
      };
      persistProjectsLocally();
    }
    if (activeCommentThreadId.value && !comments.some(c => c.id === activeCommentThreadId.value)) {
      activeCommentThreadId.value = null;
    }
  }

  async function createCanvasComment(payload: {
    pageId: string;
    pageIndex: number;
    widgetId?: string | null;
    widgetLabel?: string | null;
    xPct: number;
    yPct: number;
    body: string;
    mentions?: string[];
  }): Promise<{ ok: boolean; thread?: CanvasCommentThread; error?: string }> {
    const projId = currentProjectId.value;
    const trimmed = payload.body.trim();
    if (!projId || !trimmed) return { ok: false, error: 'Comment text is required.' };
    try {
      const json = await apiJson<{ success: boolean; data: CanvasCommentThread; comments: CanvasCommentThread[] }>(
        `/api/pages/${encodeURIComponent(projId)}/comments/threads`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pageId: payload.pageId,
            pageIndex: payload.pageIndex,
            widgetId: payload.widgetId || null,
            widgetLabel: payload.widgetLabel || null,
            xPct: payload.xPct,
            yPct: payload.yPct,
            body: trimmed,
            mentions: payload.mentions || []
          })
        }
      );
      if (Array.isArray(json?.comments)) {
        applyRemoteCommentsUpdate(projId, json.comments);
      }
      draftCommentAnchor.value = null;
      if (json?.data?.id) {
        activeCommentThreadId.value = json.data.id;
      }
      return { ok: true, thread: json?.data };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Could not post comment.' };
    }
  }

  async function replyToCanvasComment(threadId: string, body: string, mentions: string[] = []): Promise<{ ok: boolean; error?: string }> {
    const projId = currentProjectId.value;
    const trimmed = body.trim();
    if (!projId || !trimmed) return { ok: false, error: 'Reply text is required.' };
    try {
      const json = await apiJson<{ success: boolean; comments: CanvasCommentThread[] }>(
        `/api/pages/${encodeURIComponent(projId)}/comments/${encodeURIComponent(threadId)}/replies`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ body: trimmed, mentions })
        }
      );
      if (Array.isArray(json?.comments)) {
        applyRemoteCommentsUpdate(projId, json.comments);
      }
      return { ok: true };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Could not post reply.' };
    }
  }

  async function toggleResolveCanvasComment(threadId: string): Promise<{ ok: boolean; error?: string }> {
    const projId = currentProjectId.value;
    const target = currentProjectComments.value.find(c => c.id === threadId);
    if (!projId || !target) return { ok: false, error: 'Comment not found.' };
    const nextStatus = target.status === 'resolved' ? 'open' : 'resolved';
    try {
      const json = await apiJson<{ success: boolean; comments: CanvasCommentThread[] }>(
        `/api/pages/${encodeURIComponent(projId)}/comments/${encodeURIComponent(threadId)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: nextStatus })
        }
      );
      if (Array.isArray(json?.comments)) {
        applyRemoteCommentsUpdate(projId, json.comments);
      }
      if (nextStatus === 'resolved' && activeCommentThreadId.value === threadId) {
        activeCommentThreadId.value = null;
      }
      showToast(nextStatus === 'resolved' ? 'Comment resolved.' : 'Comment reopened.');
      return { ok: true };
    } catch (err: any) {
      showToast(err?.message || 'Could not update comment.');
      return { ok: false, error: err?.message || 'Could not update comment.' };
    }
  }

  async function deleteCanvasComment(threadId: string): Promise<{ ok: boolean; error?: string }> {
    const projId = currentProjectId.value;
    if (!projId) return { ok: false, error: 'No active project.' };
    try {
      const json = await apiJson<{ success: boolean; comments: CanvasCommentThread[] }>(
        `/api/pages/${encodeURIComponent(projId)}/comments/${encodeURIComponent(threadId)}`,
        { method: 'DELETE' }
      );
      if (Array.isArray(json?.comments)) {
        applyRemoteCommentsUpdate(projId, json.comments);
      }
      if (activeCommentThreadId.value === threadId) {
        activeCommentThreadId.value = null;
      }
      showToast('Comment deleted.');
      return { ok: true };
    } catch (err: any) {
      showToast(err?.message || 'Could not delete comment.');
      return { ok: false, error: err?.message || 'Could not delete comment.' };
    }
  }

  watch(
    [projectTitle, pages],
    () => {
      // A preview test run, read-only viewer, or incoming remote sync is not a local edit.
      if (isPreviewMode.value || isReadOnlyViewer.value || isApplyingRemoteSync.value) return;
      clearTimeout(saveDebounceTimer);
      saveDebounceTimer = setTimeout(() => {
        saveCurrentProject();
      }, 500);
    },
    { deep: true }
  );

  async function flushPendingSave(): Promise<void> {
    if (saveDebounceTimer) {
      clearTimeout(saveDebounceTimer);
      saveDebounceTimer = null;
    }
    await saveCurrentProject();
  }

  // Realtime cross-device & cross-tab synchronization listeners
  if (typeof window !== 'undefined') {
    if (syncChannel) {
      syncChannel.onmessage = (event) => {
        if (event.data?.type === 'PROJECTS_UPDATED') {
          loadProjects();
        }
      };
    }

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          loadProjects();
        }
      });
    }

    window.addEventListener('focus', () => {
      loadProjects();
    });

    // Periodic cloud poll every 10 seconds to keep all devices in sync
    setInterval(() => {
      loadProjects();
    }, 10000);
  }

  // Initialize history
  pushHistory();

  return {
    isTemplateMode,
    activeTemplateId,
    activeTemplateData,
    openTemplateInStudio,
    exitTemplateMode,
    projects,
    userProjects,
    currentProjectId,
    currentProject,
    currentProjectRole,
    isProjectOwner,
    isReadOnlyViewer,
    isShareModalOpen,
    isApplyingRemoteSync,
    isCommentMode,
    showCommentPins,
    isCommentsPanelOpen,
    activeCommentThreadId,
    draftCommentAnchor,
    currentProjectComments,
    openCommentCount,
    toggleCommentMode,
    toggleCommentsPanel,
    startDraftComment,
    cancelDraftComment,
    openCommentThread,
    applyRemoteCommentsUpdate,
    createCanvasComment,
    replyToCanvasComment,
    toggleResolveCanvasComment,
    deleteCanvasComment,
    getEffectiveProjectRole,
    applyRemoteCanvasSync,
    applyRemoteCollaboratorsUpdate,
    fetchEligibleCollaborators,
    updateProjectCollaborators,
    projectTitle,
    pages,
    activePageIndex,
    currentPage,
    headerLogoMode,
    setHeaderLogoMode,
    loadProjects,
    saveCurrentProject,
    flushPendingSave,
    deleteProject,
    duplicateProject,
    createNewProject,
    openProjectById,
    formatRelativeTime,
    selectPage,
    focusPage,
    isCanvasSpotlightActive,
    activateCanvasSpotlight,
    exitCanvasSpotlight,
    getPageCenterOffsetX,
    getPageCenterOffsetY,
    inferPageName,
    syncPageName,
    addPage,
    insertPageAt,
    removePage,
    duplicatePage,
    movePage,
    selectedWidgetId,
    selectedWidget,
    hoveredWidgetId,
    viewportMode,
    zoomLevel,
    fitZoomLevel,
    isFitMode,
    updateFitZoom,
    toggleFitOr100,
    panX,
    panY,
    resetPan,
    isPreviewMode,
    isSaving,
    lastSavedAt,
    saveFailed,
    activeTab,
    draggedWidget,
    isDraggingOverCanvas,
    draggedPageIndex,
    dragOverPageIndex,
    isAddMenuOpen,
    isWidgetSidebarOpen,
    isMediaSidebarOpen,
    isMediaGalleryOpen,
    mediaGalleryTarget,
    choiceOptionTargetId,
    openMediaGalleryForChoiceOption,
    isTextSidebarOpen,
    isButtonSidebarOpen,
    isChoiceSidebarOpen,
    isFormSidebarOpen,
    isDocumentSidebarOpen,
    isVerificationSidebarOpen,
    isMenuCatalogSidebarOpen,
    isEngravingSidebarOpen,
    isTimeSlotSidebarOpen,
    isRulesBriefingSidebarOpen,
    previewGuestLocale,
    focusedMenuCatalogItemId,
    draftMenuWishlist,
    draftEngravingOrder,
    verificationConfirmPreview,
    verificationFallbackPreview,
    verificationDatabaseSample,
    isModalSidebarOpen,
    activeModalKey,
    activeChoiceModalOptionId,
    openChoiceOptionModalSidebar,
    isEPassSidebarOpen,
    isLayersOpen,
    isPagesOpen,
    pagesOverviewMode,
    isReviewGateMode,
    returnToReviewPending,
    returnToOverviewAfterPreview,
    isPreFlightOpen,
    focusedAuditIssueId,
    pinnedAuditPageId,
    focusedCopyTarget,
    campaignGoal,
    ignoredAuditIssueIds,
    campaignAuditReport,
    selectedMediaRatio,
    isReviewModalOpen,
    isTestFormModalOpen,
    isRequestWidgetModalOpen,
    isProjectSettingsOpen,
    isCampaignRulesOpen,
    campaignRulesSection,
    openCampaignRules,
    isProjectLoading,
    triggerProjectLoading,
    canUndo,
    canRedo,
    undo,
    redo,
    selectWidget,
    addWidget,
    addMediaBannerWidget,
    openAddMenu,
    closeAddMenu,
    toggleAddMenu,
    openMediaSidebar,
    openWidgetSidebar,
    closeWidgetSidebar,
    toggleWidgetSidebar,
    openMediaGallery,
    closeMediaGallery,
    openTextSidebar,
    closeTextSidebar,
    openButtonSidebar,
    closeButtonSidebar,
    toggleButtonSidebar,
    openChoiceSidebar,
    closeChoiceSidebar,
    toggleChoiceSidebar,
    openFormSidebar,
    closeFormSidebar,
    toggleFormSidebar,
    openDocumentSidebar,
    closeDocumentSidebar,
    toggleDocumentSidebar,
    openVerificationSidebar,
    closeVerificationSidebar,
    openMenuCatalogSidebar,
    closeMenuCatalogSidebar,
    openEngravingSidebar,
    closeEngravingSidebar,
    openTimeSlotSidebar,
    closeTimeSlotSidebar,
    openRulesBriefingSidebar,
    closeRulesBriefingSidebar,
    openModalSidebar,
    closeModalSidebar,
    toggleModalSidebar,
    openEPassSidebar,
    closeEPassSidebar,
    toggleEPassSidebar,
    openLayers,
    closeLayers,
    toggleLayers,
    openPages,
    closePages,
    togglePages,
    openReviewGate,
    openOverviewPreFlight,
    focusNextAuditPage,
    quickAddContinueButtonToPage,
    createButtonForInlineSetup,
    quickAddRegistrationFormForEPass,
    addRegistrationFormWithFields,
    setCampaignGoal,
    adaptCampaignFlowToGoal,
    ignoreAuditIssue,
    restoreIgnoredAuditIssues,
    updateLaunchBasics,
    autoAddGoalEndingPage,
    swapPassPageToGoal,
    completeGoalFlowFromPage,
    autoAddMissingContactFields,
    autoAddGoalFormStep,
    openAddContentOnPage,
    openIssueForFix,
    togglePreviewMode,
    openPreviewMode,
    closePreviewMode,
    closeAllSidebars,
    removeWidget,
    duplicateWidget,
    moveWidget,
    moveWidgetOnPage,
    toggleWidgetVisibility,
    duplicateWidgetOnPage,
    removeWidgetOnPage,
    widgetClipboard,
    copyWidget,
    cutWidget,
    pasteWidget,
    moveWidgetToPage,
    updateWidgetProps,
    updateWidgetPropsOnPage,
    renamePage,
    wireFlowPortToPage,
    resetFlowPortToDefault,
    syncCanvasPageOrderToFlow,
    isCurrentPageDynamicFit,
    isCurrentPageVerificationOnly,
    canAddWidget,
    activeToastMessage,
    showToast,
    activities,
    startActivity,
    updateActivity,
    finishActivity,
    failActivity,
    withActivity,
    loadTemplate,
    setPageStatus,
    updateProjectStatus,
    transitionProject,
    ensureTicketPage,
    addTicketPage,
    removeTicketPage,
    updateTicketDesign,
    ticketPageIndex,
    vipCoverPageIndex,
    vipFormPageIndex,
    ensureVipCoverPage,
    ensureVipFormPage,
    removeVipPage,
    isTicketSidebarOpen,
    openTicketSidebar,
    ensureEmailPage,
    addEmailPage,
    removeEmailPage,
    emailPageIndex,
    isEmailSidebarOpen,
    openEmailSidebar,
    setActiveEmailVariant,
    updateEmailTemplate,
    fetchProjectHistory,
    restoreProjectBuild,
    applyServerProject,
    setDraggedWidget,
    cleanupEmptyTextWidgets,
    isCropStudioOpen,
    isHeroFreeDragActive,
    openCropStudio,
    closeCropStudio,
    toggleHeroFreeDrag
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useEditorStore, import.meta.hot));
}
