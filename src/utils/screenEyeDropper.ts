import { normalizeHex } from './colorUtils.ts';

function rgbChannelToHex(n: number): string {
  return Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0').toUpperCase();
}

export function rgbToHex(r: number, g: number, b: number): string {
  return `#${rgbChannelToHex(r)}${rgbChannelToHex(g)}${rgbChannelToHex(b)}`;
}

/** Parses `rgb(...)` / `rgba(...)` strings and ignores fully transparent values. */
export function parseOpaqueCssColor(raw?: string | null): string | null {
  if (!raw) return null;
  const s = raw.trim();
  if (!s || s === 'transparent' || s === 'none') return null;
  const m = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);
  if (m) {
    const alphaRaw = m[4];
    if (alphaRaw !== undefined) {
      const alpha = alphaRaw.endsWith('%') ? parseFloat(alphaRaw) / 100 : parseFloat(alphaRaw);
      if (!Number.isFinite(alpha) || alpha <= 0.02) return null;
    }
    return rgbToHex(Number(m[1]), Number(m[2]), Number(m[3]));
  }
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(s)) {
    return normalizeHex(s);
  }
  return null;
}

/**
 * Fallback CSS color inspector at (clientX, clientY) used when html2canvas is still
 * rendering or when a cross-origin image prevents pixel readback.
 */
export function sampleCssColorAtPoint(clientX: number, clientY: number, overlayEl?: HTMLElement | null): string | null {
  if (typeof document === 'undefined' || typeof window === 'undefined') return null;
  const prevDisplay = overlayEl ? overlayEl.style.display : '';
  if (overlayEl) overlayEl.style.display = 'none';
  let stack: Element[] = [];
  try {
    stack = document.elementsFromPoint(clientX, clientY);
  } finally {
    if (overlayEl) overlayEl.style.display = prevDisplay;
  }

  for (const el of stack) {
    if (overlayEl && (el === overlayEl || overlayEl.contains(el))) continue;
    // Sample direct SVG fill/stroke if hovering an icon or vector shape
    if (el instanceof SVGElement) {
      const style = window.getComputedStyle(el);
      const fillHex = parseOpaqueCssColor(style.fill);
      if (fillHex) return fillHex;
      const strokeHex = parseOpaqueCssColor(style.stroke);
      if (strokeHex) return strokeHex;
    }
    // Sample directly from <canvas> elements if present under cursor
    if (el instanceof HTMLCanvasElement) {
      try {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const cx = Math.floor(((clientX - rect.left) / rect.width) * el.width);
          const cy = Math.floor(((clientY - rect.top) / rect.height) * el.height);
          const ctx = el.getContext('2d');
          if (ctx && cx >= 0 && cy >= 0 && cx < el.width && cy < el.height) {
            const px = ctx.getImageData(cx, cy, 1, 1).data;
            if (px[3] > 10) return rgbToHex(px[0], px[1], px[2]);
          }
        }
      } catch {
        // Ignore tainted canvas and continue down stack
      }
    }
    const style = window.getComputedStyle(el);
    const bgHex = parseOpaqueCssColor(style.backgroundColor);
    if (bgHex) return bgHex;
  }
  return '#FFFFFF';
}

function readSnapshotPixel(snapshot: HTMLCanvasElement | null, clientX: number, clientY: number): string | null {
  if (!snapshot) return null;
  try {
    const x = Math.max(0, Math.min(snapshot.width - 1, Math.round(clientX)));
    const y = Math.max(0, Math.min(snapshot.height - 1, Math.round(clientY)));
    const ctx = snapshot.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    const data = ctx.getImageData(x, y, 1, 1).data;
    if (data[3] < 8) return null;
    return rgbToHex(data[0], data[1], data[2]);
  } catch {
    return null;
  }
}

/**
 * Interactive Studio Viewport Sampler with floating magnifier & live HEX readout.
 * Works across Safari, Firefox, Chrome, Electron, and zoom-scaled canvas frames.
 */
export function runViewportEyeDropper(): Promise<string | null> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    let settled = false;
    let snapshotCanvas: HTMLCanvasElement | null = null;

    const overlay = document.createElement('div');
    overlay.setAttribute('data-eyedropper-overlay', 'true');
    overlay.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:2147483647',
      'cursor:crosshair',
      'background:transparent',
      'user-select:none',
      'touch-action:none'
    ].join(';');

    const hud = document.createElement('div');
    hud.setAttribute('data-eyedropper-overlay', 'true');
    hud.style.cssText = [
      'position:fixed',
      'left:-9999px',
      'top:-9999px',
      'pointer-events:none',
      'z-index:2147483647',
      'display:flex',
      'align-items:center',
      'gap:8px',
      'padding:6px 10px 6px 6px',
      'border-radius:9999px',
      'background:rgba(17,17,17,0.92)',
      'backdrop-filter:blur(12px)',
      '-webkit-backdrop-filter:blur(12px)',
      'color:#ffffff',
      'border:0.5px solid rgba(255,255,255,0.18)',
      'box-shadow:0 10px 30px rgba(0,0,0,0.28)',
      'font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace',
      'font-size:11.5px',
      'line-height:1'
    ].join(';');

    const swatch = document.createElement('span');
    swatch.style.cssText = [
      'width:18px',
      'height:18px',
      'border-radius:9999px',
      'border:1.5px solid rgba(255,255,255,0.85)',
      'background:#111111',
      'flex-shrink:0'
    ].join(';');

    const hexText = document.createElement('span');
    hexText.textContent = '#111111';
    hexText.style.cssText = 'font-weight:600;letter-spacing:0.04em;';

    const hintText = document.createElement('span');
    hintText.textContent = 'ESC';
    hintText.style.cssText = 'font-size:9.5px;opacity:0.5;padding-left:2px;';

    hud.appendChild(swatch);
    hud.appendChild(hexText);
    hud.appendChild(hintText);
    overlay.appendChild(hud);
    document.body.appendChild(overlay);

    const sampleAt = (clientX: number, clientY: number): string => {
      return (
        readSnapshotPixel(snapshotCanvas, clientX, clientY) ||
        sampleCssColorAtPoint(clientX, clientY, overlay) ||
        '#111111'
      );
    };

    const updateHudPosition = (clientX: number, clientY: number) => {
      const picked = sampleAt(clientX, clientY);
      swatch.style.backgroundColor = picked;
      hexText.textContent = picked;
      const offset = 16;
      const maxX = window.innerWidth - 150;
      const maxY = window.innerHeight - 48;
      const left = clientX + offset > maxX ? Math.max(8, clientX - 135) : clientX + offset;
      const top = clientY + offset > maxY ? Math.max(8, clientY - 40) : clientY + offset;
      hud.style.left = `${left}px`;
      hud.style.top = `${top}px`;
    };

    const cleanup = () => {
      window.removeEventListener('keydown', onKeyDown, true);
      overlay.removeEventListener('pointermove', onPointerMove, true);
      overlay.removeEventListener('click', onClick, true);
      overlay.removeEventListener('contextmenu', onContextMenu, true);
      overlay.remove();
    };

    const finish = (val: string | null) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(val);
    };

    const onPointerMove = (e: PointerEvent) => {
      updateHudPosition(e.clientX, e.clientY);
    };

    const onClick = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      finish(sampleAt(e.clientX, e.clientY));
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      finish(null);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        finish(null);
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    overlay.addEventListener('pointermove', onPointerMove, true);
    overlay.addEventListener('click', onClick, true);
    overlay.addEventListener('contextmenu', onContextMenu, true);

    // Render crisp viewport snapshot asynchronously for photo/gradient/image pixel accuracy
    void (async () => {
      try {
        const { default: html2canvas } = await import('html2canvas');
        if (settled) return;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const captured = await html2canvas(document.body, {
          x: window.scrollX,
          y: window.scrollY,
          width: vw,
          height: vh,
          windowWidth: vw,
          windowHeight: vh,
          scale: 1,
          useCORS: true,
          allowTaint: false,
          logging: false,
          ignoreElements: (el) => el.hasAttribute('data-eyedropper-overlay')
        });
        if (!settled) {
          snapshotCanvas = captured;
        }
      } catch {
        // Keep CSS/canvas DOM sampler active seamlessly
      }
    })();
  });
}

/**
 * Picks a color from anywhere on screen or active canvas.
 * Prefers native browser EyeDropper API when supported, and falls back to the
 * interactive viewport pixel sampler when unavailable or blocked by a WebView.
 */
export async function pickScreenColor(): Promise<string | null> {
  if (typeof window !== 'undefined' && 'EyeDropper' in window) {
    try {
      const eyeDropper = new (window as any).EyeDropper();
      const res = await eyeDropper.open();
      if (res?.sRGBHex) {
        return normalizeHex(res.sRGBHex);
      }
      return null;
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        return null;
      }
      // Non-abort error (e.g., restricted iframe/WebView): fall back seamlessly
    }
  }
  return runViewportEyeDropper();
}
