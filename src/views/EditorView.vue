<template>
  <div
    class="h-screen w-screen overflow-hidden flex flex-col font-sans relative transition-colors duration-200"
    :class="isDark ? 'bg-[#181818] text-[#f5f5f5]' : 'bg-[#f2f2f2] text-[#111111]'"
  >
    <!-- Top Navigation Header (Figma Node 63:38) -->
    <EditorHeader />

    <!-- Real-time Follow Mode Floating Banner (Google Workspace / Figma style) -->
    <FollowModeBanner />

    <!-- Main Workspace (Editor Canvas) -->
    <div class="h-full w-full flex overflow-hidden relative">
      <EditorCanvas />
    </div>

    <!-- Modals -->
    <ReviewSubmitModal />
    <TestFormModal />
    <RequestWidgetModal />
    <ImageCropModal />
  </div>
</template>

<script setup lang="ts">
import { computed, watch, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useEditorStore } from '../stores/editorStore.ts';
import { useBrandStore } from '../stores/brandStore.ts';
import { useAuthStore } from '../stores/authStore.ts';
import { usePresenceStore } from '../stores/presenceStore.ts';
import { useThemeStore } from '../stores/themeStore.ts';
import { isValidEmailVariant } from '../utils/emailDesign.ts';
import EditorHeader from '../components/editor/EditorHeader.vue';
import FollowModeBanner from '../components/editor/FollowModeBanner.vue';
import EditorCanvas from '../components/editor/EditorCanvas.vue';
import ReviewSubmitModal from '../components/editor/Modals/ReviewSubmitModal.vue';
import TestFormModal from '../components/editor/Modals/TestFormModal.vue';
import RequestWidgetModal from '../components/editor/Modals/RequestWidgetModal.vue';
import ImageCropModal from '../components/editor/Modals/ImageCropModal.vue';
import { useI18n } from '../i18n/index.ts';

const { pick } = useI18n();

const route = useRoute();
const router = useRouter();
const editorStore = useEditorStore();
const brandStore = useBrandStore();
const authStore = useAuthStore();
const presenceStore = usePresenceStore();
const themeStore = useThemeStore();
const isDark = computed(() => themeStore.isDark);

watch(
  () => editorStore.currentProjectId,
  (id) => {
    if (id) {
      presenceStore.connect(id);
    } else {
      presenceStore.disconnect();
    }
  },
  { immediate: true }
);

onUnmounted(() => {
  presenceStore.disconnect();
});

/** /editor/<brand>/<projectId> or /editor/template/<templateId> for the open canvas */
function canonicalPath(): string | null {
  if (editorStore.isTemplateMode && editorStore.activeTemplateId) {
    return `/editor/template/${encodeURIComponent(editorStore.activeTemplateId)}`;
  }
  const project = editorStore.userProjects.find(p => p.id === editorStore.currentProjectId);
  if (!project) return null;
  const brand = (project.brand_slug || 'brand').toLowerCase();
  return `/editor/${encodeURIComponent(brand)}/${encodeURIComponent(project.id)}`;
}

/**
 * The URL is the source of truth for which project or template is open.
 */
async function syncProjectFromRoute() {
  const templateId = typeof route.params.templateId === 'string' ? route.params.templateId : '';
  if (templateId) {
    if (!authStore.isSuperAdmin) {
      editorStore.showToast(pick('Only admins can edit templates.', 'Hanya admin yang bisa mengedit template.'));
      router.replace('/');
      return;
    }
    if (editorStore.isTemplateMode && editorStore.activeTemplateId === templateId) {
      return;
    }
    if (!brandStore.templates.length) {
      await brandStore.loadTemplates();
    }
    const tpl = brandStore.templates.find(t => t.id === templateId);
    if (!tpl) {
      editorStore.showToast(pick('Template not found.', 'Template tidak ditemukan.'));
      router.replace('/dev');
      return;
    }
    if (editorStore.currentProjectId) await editorStore.flushPendingSave();
    editorStore.openTemplateInStudio(tpl);
    return;
  }

  const projectId = typeof route.params.projectId === 'string' ? route.params.projectId : '';

  if (!projectId) {
    if (editorStore.isTemplateMode && editorStore.activeTemplateId) {
      const path = canonicalPath();
      if (path && path !== route.path) router.replace(path);
      return;
    }
    const path = canonicalPath();
    if (path) {
      router.replace(path);
    } else {
      editorStore.showToast(pick('Pick a campaign to start editing.', 'Pilih campaign untuk mulai mengedit.'));
      router.replace('/');
    }
    return;
  }

  if (editorStore.currentProjectId !== projectId) {
    const isVisible = () => editorStore.userProjects.some(p => p.id === projectId);
    if (!isVisible()) await editorStore.loadProjects();
    if (!isVisible()) {
      editorStore.showToast(pick('This campaign does not exist or is not shared with you.', 'Campaign ini tidak ditemukan atau belum dibagikan ke akunmu.'));
      router.replace('/');
      return;
    }
    if (editorStore.currentProjectId) await editorStore.flushPendingSave();
    editorStore.openProjectById(projectId);
  }

  const path = canonicalPath();
  if (path && path !== route.path) router.replace({ path, query: route.query });

  if (route.query.focus === 'email') {
    editorStore.addEmailPage();
    const rawVariant = route.query.variant;
    if (isValidEmailVariant(rawVariant)) {
      editorStore.setActiveEmailVariant(rawVariant);
    }
    const cleanQuery = { ...route.query };
    delete cleanQuery.focus;
    delete cleanQuery.variant;
    router.replace({ path: path || route.path, query: cleanQuery });
  } else if (route.query.review === '1') {
    editorStore.openReviewGate();
    const cleanQuery = { ...route.query };
    delete cleanQuery.review;
    router.replace({ path: path || route.path, query: cleanQuery });
  }
}

watch(() => [route.params.projectId, route.params.templateId], syncProjectFromRoute, { immediate: true });

// Keep the address in step when the project changes from inside the editor
// (new project, duplicate, brand reassigned on save).
watch(
  () => [editorStore.currentProjectId, editorStore.isTemplateMode, editorStore.userProjects.find(p => p.id === editorStore.currentProjectId)?.brand_slug],
  () => {
    if (!String(route.name || '').startsWith('Editor')) return;
    const path = canonicalPath();
    if (path && path !== route.path) router.replace(path);
  }
);
</script>
