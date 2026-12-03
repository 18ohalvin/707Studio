import { apiFetch } from './apiClient.ts';
import { isVideoFile } from './responsiveImage.ts';

export type MediaCategoryType = 'Photos' | 'Videos' | 'Logo' | 'Product Catalog' | 'Editorial Photos';

export interface MediaItem {
  id: string;
  title: string;
  category: MediaCategoryType;
  mediaType?: 'image' | 'video';
  url: string;
}

/**
 * This account's media library: the assets its brand team uploaded (the
 * superadmin sees every brand's). Empty is a real answer — there are no demo
 * pictures to fall back to.
 */
export async function fetchServerMedia(): Promise<MediaItem[]> {
  try {
    const res = await apiFetch('/api/media');
    if (res.ok) {
      const data = await res.json();
      if (data?.success && Array.isArray(data.data)) return data.data;
    }
  } catch (err) {
    console.warn('[Media Service] Could not load the media library:', err);
  }
  return [];
}

/** The brand an upload belongs to: the brand of the project being edited. */
async function currentBrandSlug(): Promise<string> {
  try {
    const { useEditorStore } = await import('../stores/editorStore.ts');
    const store = useEditorStore();
    const project = store.projects.find(p => p.id === store.currentProjectId);
    return project?.brand_slug || store.currentPage?.brand_slug || '';
  } catch {
    return '';
  }
}

function inferBinaryMime(file: File): string {
  if (file.type && (file.type.startsWith('image/') || file.type.startsWith('video/'))) {
    return file.type;
  }
  const ext = (file.name || '').split('.').pop()?.toLowerCase() || '';
  if (ext === 'mp4') return 'video/mp4';
  if (ext === 'webm') return 'video/webm';
  if (ext === 'mov') return 'video/quicktime';
  if (ext === 'm4v') return 'video/x-m4v';
  if (ext === 'ogv') return 'video/ogg';
  return file.type || 'application/octet-stream';
}

export async function uploadMediaDirectly(params: {
  file?: File;
  dataUrl?: string;
  title?: string;
  category?: MediaCategoryType;
  filename?: string;
}): Promise<MediaItem> {
  // Send the raw file bytes directly (supports both large photos & MP4/WebM/MOV videos
  // without base64 bloat or FileReader memory pressure).
  const brandSlug = await currentBrandSlug();
  const isVideo = params.file
    ? isVideoFile(params.file)
    : Boolean(params.dataUrl && params.dataUrl.startsWith('data:video/'));
  const resolvedCategory: MediaCategoryType = isVideo
    ? 'Videos'
    : (params.category || (params.title?.toLowerCase().includes('logo') ? 'Logo' : 'Photos'));

  const send = async (): Promise<Response | null> => {
    const query = new URLSearchParams();
    if (params.title) query.set('title', params.title);
    if (resolvedCategory) query.set('category', resolvedCategory);
    if (params.filename || params.file?.name) query.set('filename', params.filename || params.file!.name);
    if (brandSlug) query.set('brand_slug', brandSlug);

    if (params.file) {
      return apiFetch(`/api/media/upload?${query.toString()}`, {
        method: 'POST',
        headers: { 'Content-Type': inferBinaryMime(params.file) },
        body: params.file
      }).catch(() => null);
    }

    let blob: Blob | null = null;
    try {
      const du = params.dataUrl || '';
      blob = (du.startsWith('data:image/') || du.startsWith('data:video/'))
        ? await (await fetch(du)).blob()
        : null;
    } catch {
      blob = null;
    }
    if (blob && (blob.type.startsWith('image/') || blob.type.startsWith('video/'))) {
      return apiFetch(`/api/media/upload?${query.toString()}`, {
        method: 'POST',
        headers: { 'Content-Type': blob.type },
        body: blob
      }).catch(() => null);
    }
    return apiFetch('/api/media/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...params, category: resolvedCategory, brand_slug: brandSlug })
    }).catch(() => null);
  };

  try {
    let res = await send();

    if (!res || (!res.ok && res.status >= 500)) {
      await new Promise(resolve => setTimeout(resolve, 1200));
      res = await send();
    }

    if (res && res.ok) {
      const json = await res.json();
      if (json?.success && json.data) {
        return json.data;
      }
    }
  } catch (err) {
    console.warn('[Media Service] Server upload failed, using local fallback:', err);
  }

  // Fallback if offline
  return {
    id: `local_${Date.now()}`,
    title: params.title || params.filename || params.file?.name?.replace(/\.[^/.]+$/, '') || 'Uploaded Asset',
    category: resolvedCategory,
    mediaType: isVideo ? 'video' : 'image',
    url: params.dataUrl || (params.file ? URL.createObjectURL(params.file) : '')
  };
}

export async function deleteServerMedia(id: string): Promise<boolean> {
  try {
    const res = await apiFetch(`/api/media/${id}`, {
      method: 'DELETE'
    });
    return res.ok;
  } catch (err) {
    console.warn('[Media Service] Server delete failed:', err);
    return false;
  }
}

/**
 * Removes several assets. Files a project still uses are kept on the server
 * (only the library entry goes), so campaigns never lose an image this way.
 */
export async function bulkDeleteServerMedia(ids: string[]): Promise<{ removed: string[]; keptInUse: string[] }> {
  const res = await apiFetch('/api/media/bulk-delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids })
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.success) throw new Error(json?.message || `HTTP ${res.status}`);
  return { removed: json.removed || [], keptInUse: json.keptInUse || [] };
}

/** Ids of this account's assets that some project currently shows. */
export async function fetchMediaUsage(): Promise<Set<string>> {
  try {
    const res = await apiFetch('/api/media/usage');
    const json = await res.json();
    return new Set(Array.isArray(json?.data) ? json.data : []);
  } catch {
    return new Set();
  }
}

/** Superadmin: empty the whole media library, files included. */
export async function purgeServerMedia(): Promise<number> {
  const res = await apiFetch('/api/media/purge', { method: 'POST' });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.success) throw new Error(json?.message || `HTTP ${res.status}`);
  return Number(json.removed || 0);
}
