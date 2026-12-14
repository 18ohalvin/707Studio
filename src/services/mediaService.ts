import { apiFetch, apiUploadWithProgress } from './apiClient.ts';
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

async function resolveEditorStore() {
  try {
    const { useEditorStore } = await import('../stores/editorStore.ts');
    return useEditorStore();
  } catch {
    return null;
  }
}

function formatBytesLabel(bytes?: number): string | undefined {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return undefined;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return undefined;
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

const MAX_WEB_IMAGE_DIM = 2400;
const WEBP_HIGH_RES_QUALITY = 0.90;

/**
 * Converts oversized / uncompressed raster photos & PNGs into crisp Hi-Res WebP
 * (capped at 2400px longest side, 0.90 quality, alpha preserved) before upload.
 * Skips SVGs, animated GIFs, videos, and compact already-WebP assets.
 */
async function optimizeImageForWebUpload(file: File): Promise<File> {
  if (typeof document === 'undefined') return file;
  const mime = (file.type || '').toLowerCase();
  const ext = (file.name || '').split('.').pop()?.toLowerCase() || '';
  if (mime.includes('svg') || ext === 'svg' || mime.includes('gif') || ext === 'gif') return file;
  if (isVideoFile(file)) return file;
  if (!mime.startsWith('image/') && !['jpg', 'jpeg', 'png', 'webp', 'bmp', 'tiff', 'tif'].includes(ext)) return file;
  if ((mime === 'image/webp' || ext === 'webp') && file.size <= 140 * 1024) return file;

  try {
    let source: CanvasImageSource;
    let srcW = 0;
    let srcH = 0;
    let cleanupBitmap: (() => void) | null = null;

    if (typeof createImageBitmap === 'function') {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(file));
      source = bitmap;
      srcW = bitmap.width;
      srcH = bitmap.height;
      cleanupBitmap = () => bitmap.close?.();
    } else {
      const url = URL.createObjectURL(file);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = url;
      }).finally(() => URL.revokeObjectURL(url));
      source = img;
      srcW = img.naturalWidth;
      srcH = img.naturalHeight;
    }

    if (!srcW || !srcH) {
      cleanupBitmap?.();
      return file;
    }

    const scale = Math.min(1, MAX_WEB_IMAGE_DIM / Math.max(srcW, srcH));
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));
    const needsResize = scale < 1;

    // Small JPEGs/PNGs under ~90 KB that fit within 2400px rarely benefit from re-encoding
    if (!needsResize && file.size <= 90 * 1024) {
      cleanupBitmap?.();
      return file;
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      cleanupBitmap?.();
      return file;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, targetW, targetH);
    cleanupBitmap?.();

    const webpBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/webp', WEBP_HIGH_RES_QUALITY)
    );
    if (!webpBlob || webpBlob.type !== 'image/webp') return file;
    if (!needsResize && webpBlob.size >= file.size) return file;

    const baseName = (file.name || 'image').replace(/\.[^/.]+$/, '');
    return new File([webpBlob], `${baseName}.webp`, { type: 'image/webp', lastModified: Date.now() });
  } catch {
    return file;
  }
}

export async function uploadMediaDirectly(params: {
  file?: File;
  dataUrl?: string;
  title?: string;
  category?: MediaCategoryType;
  filename?: string;
}): Promise<MediaItem> {
  // Send optimized hi-res WebP for raster images, raw bytes for SVG/GIF/video
  // (avoids multi-MB upload stalls and base64 bloat).
  const brandSlug = await currentBrandSlug();
  const isVideo = params.file
    ? isVideoFile(params.file)
    : Boolean(params.dataUrl && params.dataUrl.startsWith('data:video/'));
  const resolvedCategory: MediaCategoryType = isVideo
    ? 'Videos'
    : (params.category || (params.title?.toLowerCase().includes('logo') ? 'Logo' : 'Photos'));

  const store = await resolveEditorStore();
  const rawBytes = params.file?.size || (params.dataUrl ? Math.round((params.dataUrl.length * 3) / 4) : undefined);
  const actLabel = isVideo ? 'Uploading video…' : 'Uploading image…';
  const actId = store?.startActivity(isVideo ? actLabel : 'Optimizing hi-res image…', {
    detail: formatBytesLabel(rawBytes),
    progress: isVideo ? 0 : null
  });

  let uploadFile: File | undefined = params.file;
  if (uploadFile && !isVideo) {
    uploadFile = await optimizeImageForWebUpload(uploadFile);
  }
  const effectiveBytes = uploadFile?.size || rawBytes;
  if (actId && store) {
    store.updateActivity(actId, {
      label: actLabel,
      detail: formatBytesLabel(effectiveBytes),
      progress: 0
    });
  }

  const onProgress = (pct: number) => {
    if (actId && store) {
      store.updateActivity(actId, { progress: pct });
    }
  };

  const send = async (): Promise<Response | null> => {
    const query = new URLSearchParams();
    if (params.title) query.set('title', params.title);
    if (resolvedCategory) query.set('category', resolvedCategory);
    if (uploadFile?.name || params.filename) query.set('filename', uploadFile?.name || params.filename!);
    if (brandSlug) query.set('brand_slug', brandSlug);

    if (uploadFile) {
      return apiUploadWithProgress(`/api/media/upload?${query.toString()}`, {
        method: 'POST',
        headers: { 'Content-Type': inferBinaryMime(uploadFile) },
        body: uploadFile,
        onProgress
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
      return apiUploadWithProgress(`/api/media/upload?${query.toString()}`, {
        method: 'POST',
        headers: { 'Content-Type': blob.type },
        body: blob,
        onProgress
      }).catch(() => null);
    }
    return apiUploadWithProgress('/api/media/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...params, category: resolvedCategory, brand_slug: brandSlug }),
      onProgress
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
        if (actId && store) store.finishActivity(actId, isVideo ? 'Video uploaded' : 'Image uploaded');
        return json.data;
      }
    }
    if (actId && store) store.failActivity(actId);
  } catch (err) {
    if (actId && store) store.failActivity(actId);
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
