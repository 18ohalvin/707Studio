/**
 * Solid monochrome (black or white) version of a brand logo for PDF tickets.
 *
 * On screen, CSS filters (`brightness(0)` / `invert(1)`) handle monochrome,
 * but `html2canvas` PDF capture ignores CSS filters — so pixels are converted
 * directly via canvas.
 */

const MAX_SIDE = 1200;

/** In place: RGBA → solid monochrome (black or white) with the logo's shape as alpha. */
export function blackenPixels(data: Uint8ClampedArray, width: number, height: number, targetRgb: 0 | 255 = 0): void {
  const pixels = width * height;
  let hasTransparency = false;
  for (let i = 0; i < pixels; i++) {
    if (data[i * 4 + 3] < 250) { hasTransparency = true; break; }
  }

  if (hasTransparency) {
    for (let i = 0; i < pixels; i++) {
      data[i * 4] = targetRgb;
      data[i * 4 + 1] = targetRgb;
      data[i * 4 + 2] = targetRgb;
    }
    return;
  }

  const luminance = (i: number) => 0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2];
  const corners = [0, width - 1, (height - 1) * width, height * width - 1];
  const backgroundIsLight = corners.reduce((sum, c) => sum + luminance(c), 0) / corners.length > 128;

  for (let i = 0; i < pixels; i++) {
    const lum = luminance(i);
    // Distance from the background brightness is how much "mark" the pixel is.
    data[i * 4 + 3] = Math.round(backgroundIsLight ? 255 - lum : lum);
    data[i * 4] = targetRgb;
    data[i * 4 + 1] = targetRgb;
    data[i * 4 + 2] = targetRgb;
  }
}

const cache = new Map<string, Promise<string | null>>();

function monochromeLogo(url: string, targetRgb: 0 | 255): Promise<string | null> {
  if (!url || typeof document === 'undefined') return Promise.resolve(null);
  const key = `${targetRgb}:${url}`;
  let job = cache.get(key);
  if (!job) {
    job = new Promise<string | null>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const naturalW = img.naturalWidth || 600;
          const naturalH = img.naturalHeight || 200;
          const scale = Math.min(1, MAX_SIDE / Math.max(naturalW, naturalH, 1));
          const width = Math.max(1, Math.round(naturalW * scale));
          const height = Math.max(1, Math.round(naturalH * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) return resolve(null);
          ctx.drawImage(img, 0, 0, width, height);
          const frame = ctx.getImageData(0, 0, width, height);
          blackenPixels(frame.data, width, height, targetRgb);
          ctx.putImageData(frame, 0, 0);
          resolve(canvas.toDataURL('image/png'));
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
    cache.set(key, job);
  }
  return job;
}

/** Data URL of the solid-black logo for Light-mode PDF tickets. */
export function blackenLogo(url: string): Promise<string | null> {
  return monochromeLogo(url, 0);
}

/** Data URL of the solid-white logo for Dark-mode PDF tickets. */
export function whitenLogo(url: string): Promise<string | null> {
  return monochromeLogo(url, 255);
}
