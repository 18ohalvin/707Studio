import { TIMER_GLYPH_SPRITES, type TimerGlyphSprite } from './otpTimerSprites.js';

/**
 * Pure TypeScript GIF89a animated Apple-style countdown pill renderer.
 * Zero native dependencies (runs identically on macOS, Linux, Docker, Railway).
 *
 * Output is 2x Retina (316x58 px, displayed at 158x29 CSS px in email) with
 * real pre-baked Apple SF Pro Text & SF Mono tabular numerals.
 */

export const OTP_TIMER_WIDTH = 316;
export const OTP_TIMER_HEIGHT = 58;
const MAX_FRAMES = 60;

// 128-color Global Color Table layout (7-bit LZW)
const IDX_BG_WHITE = 0;
const IDX_PILL_ACTIVE = 1;
const IDX_BORDER_ACTIVE = 2;
const IDX_PILL_URGENT = 3;
const IDX_BORDER_URGENT = 4;
const IDX_MUTED_BASE = 5;       // 5..20   (#6e6e73 over #f5f5f7)
const IDX_INK_BASE = 21;        // 21..36  (#1d1d1f over #f5f5f7)
const IDX_CRIMSON_BASE = 37;    // 37..52  (#9b0707 over #fef2f2)
const IDX_BLUE_DOT_BASE = 53;   // 53..68  (#0D72CB over #f5f5f7)
const IDX_RED_DOT_BASE = 69;    // 69..84  (#c92a2a over #fef2f2)
const IDX_EDGE_ACTIVE_BASE = 85;// 85..100 (#e5e5ea over #ffffff)
const IDX_EDGE_URGENT_BASE = 101;// 101..116 (#f2cccc over #ffffff)

type RGB = [number, number, number];

function blend(fg: RGB, bg: RGB, t: number): RGB {
  return [
    Math.round(bg[0] + (fg[0] - bg[0]) * t),
    Math.round(bg[1] + (fg[1] - bg[1]) * t),
    Math.round(bg[2] + (fg[2] - bg[2]) * t)
  ];
}

function buildPalette(): Uint8Array {
  const pal = new Uint8Array(128 * 3);
  const set = (idx: number, rgb: RGB) => {
    pal[idx * 3] = rgb[0];
    pal[idx * 3 + 1] = rgb[1];
    pal[idx * 3 + 2] = rgb[2];
  };

  const WHITE: RGB = [255, 255, 255];
  const PILL_ACTIVE: RGB = [245, 245, 247];
  const BORDER_ACTIVE: RGB = [226, 226, 232];
  const PILL_URGENT: RGB = [254, 242, 242];
  const BORDER_URGENT: RGB = [243, 206, 206];
  const MUTED_TEXT: RGB = [110, 110, 115];
  const INK_TEXT: RGB = [29, 29, 31];
  const CRIMSON_TEXT: RGB = [155, 7, 7];
  const BLUE_DOT: RGB = [13, 114, 203];
  const RED_DOT: RGB = [201, 42, 42];

  set(IDX_BG_WHITE, WHITE);
  set(IDX_PILL_ACTIVE, PILL_ACTIVE);
  set(IDX_BORDER_ACTIVE, BORDER_ACTIVE);
  set(IDX_PILL_URGENT, PILL_URGENT);
  set(IDX_BORDER_URGENT, BORDER_URGENT);

  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    set(IDX_MUTED_BASE + i, blend(MUTED_TEXT, PILL_ACTIVE, t));
    set(IDX_INK_BASE + i, blend(INK_TEXT, PILL_ACTIVE, t));
    set(IDX_CRIMSON_BASE + i, blend(CRIMSON_TEXT, PILL_URGENT, t));
    set(IDX_BLUE_DOT_BASE + i, blend(BLUE_DOT, PILL_ACTIVE, t));
    set(IDX_RED_DOT_BASE + i, blend(RED_DOT, PILL_URGENT, t));
    set(IDX_EDGE_ACTIVE_BASE + i, blend(BORDER_ACTIVE, WHITE, t));
    set(IDX_EDGE_URGENT_BASE + i, blend(BORDER_URGENT, WHITE, t));
  }
  for (let i = 117; i < 128; i++) set(i, WHITE);

  return pal;
}

const GLOBAL_PALETTE = buildPalette();

// Pre-decode 4-bit hex sprites once into Uint8Array masks (0..15)
const DECODED_SPRITES: Record<string, { w: number; h: number; alpha: Uint8Array }> = {};
for (const [k, s] of Object.entries(TIMER_GLYPH_SPRITES)) {
  const arr = new Uint8Array(s.w * s.h);
  for (let i = 0; i < arr.length; i++) {
    arr[i] = parseInt(s.alpha[i] || '0', 16) || 0;
  }
  DECODED_SPRITES[k] = { w: s.w, h: s.h, alpha: arr };
}

function drawRoundedPill(buf: Uint8Array, urgent: boolean): void {
  const w = OTP_TIMER_WIDTH;
  const h = OTP_TIMER_HEIGHT;
  const fillIdx = urgent ? IDX_PILL_URGENT : IDX_PILL_ACTIVE;
  const borderIdx = urgent ? IDX_BORDER_URGENT : IDX_BORDER_ACTIVE;
  const edgeBase = urgent ? IDX_EDGE_URGENT_BASE : IDX_EDGE_ACTIVE_BASE;

  // SDF rounded rectangle centered in canvas
  const pad = 2.0;
  const halfW = w / 2 - pad;
  const halfH = h / 2 - pad;
  const radius = halfH; // Full capsule pill
  const cx = w / 2;
  const cy = h / 2;
  const borderThickness = 1.6;

  for (let y = 0; y < h; y++) {
    const py = y + 0.5 - cy;
    const dy = Math.abs(py) - (halfH - radius);
    const qy = Math.max(dy, 0);
    const rowOff = y * w;

    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - cx;
      const dx = Math.abs(px) - (halfW - radius);
      const qx = Math.max(dx, 0);
      const dist = Math.hypot(qx, qy) + Math.min(Math.max(dx, dy), 0) - radius;

      if (dist <= -borderThickness) {
        buf[rowOff + x] = fillIdx;
      } else if (dist <= 0) {
        buf[rowOff + x] = borderIdx;
      } else if (dist < 1.0) {
        const cov = Math.max(0, Math.min(15, Math.round((1.0 - dist) * 15)));
        buf[rowOff + x] = edgeBase + cov;
      } else {
        buf[rowOff + x] = IDX_BG_WHITE;
      }
    }
  }
}

function drawDot(buf: Uint8Array, cx: number, cy: number, radius: number, baseIdx: number, intensity: number): void {
  const w = OTP_TIMER_WIDTH;
  const h = OTP_TIMER_HEIGHT;
  const x0 = Math.max(0, Math.floor(cx - radius - 2));
  const x1 = Math.min(w - 1, Math.ceil(cx + radius + 2));
  const y0 = Math.max(0, Math.floor(cy - radius - 2));
  const y1 = Math.min(h - 1, Math.ceil(cy + radius + 2));

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) - radius;
      if (d < 1.0) {
        const cov = d <= 0 ? 1.0 : 1.0 - d;
        const level = Math.max(0, Math.min(15, Math.round(cov * intensity * 15)));
        if (level > 0) {
          buf[y * w + x] = baseIdx + level;
        }
      }
    }
  }
}

function blitSprite(buf: Uint8Array, key: string, dstX: number, dstY: number, baseIdx: number): number {
  const sprite = DECODED_SPRITES[key];
  if (!sprite) return 0;
  const w = OTP_TIMER_WIDTH;
  const h = OTP_TIMER_HEIGHT;
  for (let sy = 0; sy < sprite.h; sy++) {
    const ty = dstY + sy;
    if (ty < 0 || ty >= h) continue;
    const sRow = sy * sprite.w;
    const dRow = ty * w;
    for (let sx = 0; sx < sprite.w; sx++) {
      const a = sprite.alpha[sRow + sx];
      if (a > 0) {
        const tx = dstX + sx;
        if (tx >= 0 && tx < w) {
          buf[dRow + tx] = baseIdx + a;
        }
      }
    }
  }
  return sprite.w;
}

function renderCountdownFrame(remainingSec: number): Uint8Array {
  const buf = new Uint8Array(OTP_TIMER_WIDTH * OTP_TIMER_HEIGHT);
  const isExpired = remainingSec <= 0;
  const isUrgent = remainingSec < 60;

  drawRoundedPill(buf, isUrgent);

  const cy = OTP_TIMER_HEIGHT / 2;
  const textTop = Math.round((OTP_TIMER_HEIGHT - 36) / 2) + 1;

  if (isExpired) {
    const expiredSprite = DECODED_SPRITES.expired;
    const dotDiam = 11;
    const gapDot = 12;
    const totalW = dotDiam + gapDot + expiredSprite.w;
    const startX = Math.round((OTP_TIMER_WIDTH - totalW) / 2);
    drawDot(buf, startX + dotDiam / 2, cy, 5.2, IDX_RED_DOT_BASE, 1.0);
    blitSprite(buf, 'expired', startX + dotDiam + gapDot, textTop, IDX_CRIMSON_BASE);
    return buf;
  }

  const clampedSec = Math.min(remainingSec, 5999); // Cap at 99:59
  const mins = Math.floor(clampedSec / 60);
  const secs = clampedSec % 60;
  const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const prefixSprite = DECODED_SPRITES.prefix;
  let timeW = 0;
  for (const ch of timeStr) {
    timeW += DECODED_SPRITES[ch]?.w || 0;
  }

  const dotDiam = 11;
  const gapDot = 12;
  const gapTime = 10;
  const totalW = dotDiam + gapDot + prefixSprite.w + gapTime + timeW;
  const startX = Math.round((OTP_TIMER_WIDTH - totalW) / 2);

  // Subtle alternating live indicator pulse each second (100% -> 42%)
  const dotIntensity = secs % 2 === 0 ? 1.0 : 0.42;
  const dotBase = isUrgent ? IDX_RED_DOT_BASE : IDX_BLUE_DOT_BASE;
  drawDot(buf, startX + dotDiam / 2, cy, 5.2, dotBase, dotIntensity);

  let cursorX = startX + dotDiam + gapDot;
  cursorX += blitSprite(buf, 'prefix', cursorX, textTop, isUrgent ? IDX_CRIMSON_BASE : IDX_MUTED_BASE);
  cursorX += gapTime;

  const numBase = isUrgent ? IDX_CRIMSON_BASE : IDX_INK_BASE;
  for (const ch of timeStr) {
    cursorX += blitSprite(buf, ch, cursorX, textTop, numBase);
  }

  return buf;
}

/** Standard GIF89a variable-length LZW encoder (minCodeSize = 7 for 128-color table). */
function encodeLzw(indices: Uint8Array, minCodeSize = 7): Uint8Array {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  const out: number[] = [];

  let bitBuf = 0;
  let bitCount = 0;
  const subBlock: number[] = [];

  const flushSubBlock = () => {
    if (subBlock.length === 0) return;
    out.push(subBlock.length);
    for (let i = 0; i < subBlock.length; i++) out.push(subBlock[i]);
    subBlock.length = 0;
  };

  const emitCode = (code: number, codeSize: number) => {
    bitBuf |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      subBlock.push(bitBuf & 0xff);
      if (subBlock.length === 255) flushSubBlock();
      bitBuf >>>= 8;
      bitCount -= 8;
    }
  };

  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;
  let dict = new Map<number, number>();

  emitCode(clearCode, codeSize);

  if (indices.length > 0) {
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = (prefix << 8) | k;
      const hit = dict.get(key);
      if (hit !== undefined) {
        prefix = hit;
      } else {
        emitCode(prefix, codeSize);
        if (nextCode < 4096) {
          dict.set(key, nextCode++);
          if (nextCode > (1 << codeSize) && codeSize < 12) {
            codeSize++;
          }
        } else {
          emitCode(clearCode, codeSize);
          dict = new Map<number, number>();
          codeSize = minCodeSize + 1;
          nextCode = eoiCode + 1;
        }
        prefix = k;
      }
    }
    emitCode(prefix, codeSize);
  }

  emitCode(eoiCode, codeSize);
  if (bitCount > 0) {
    subBlock.push(bitBuf & 0xff);
  }
  flushSubBlock();
  out.push(0x00); // Block terminator

  return Uint8Array.from(out);
}

/** Finds minimal dirty rectangle between previous and current frame for ultra-compact GIF size. */
function computeDirtyRect(prev: Uint8Array, curr: Uint8Array): { x: number; y: number; w: number; h: number } | null {
  const width = OTP_TIMER_WIDTH;
  const height = OTP_TIMER_HEIGHT;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    const off = y * width;
    for (let x = 0; x < width; x++) {
      if (prev[off + x] !== curr[off + x]) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return null;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

function cropPixels(buf: Uint8Array, rect: { x: number; y: number; w: number; h: number }): Uint8Array {
  const out = new Uint8Array(rect.w * rect.h);
  for (let row = 0; row < rect.h; row++) {
    const srcStart = (rect.y + row) * OTP_TIMER_WIDTH + rect.x;
    out.set(buf.subarray(srcStart, srcStart + rect.w), row * rect.w);
  }
  return out;
}

function writeU16LE(target: number[], val: number): void {
  target.push(val & 0xff, (val >>> 8) & 0xff);
}

/**
 * Generates an animated GIF89a countdown buffer ticking 1 frame/sec from
 * `(expiresAtMs - nowMs)` down for up to 60 seconds (or static "Code expired").
 * Does NOT loop so the timer never jumps backwards after 60 seconds.
 */
export function generateOtpCountdownGif(expiresAtMs: number, nowMs: number = Date.now()): Buffer {
  const remainingSec = Math.max(0, Math.floor((expiresAtMs - nowMs) / 1000));
  const frameCount = remainingSec === 0 ? 1 : Math.min(remainingSec + 1, MAX_FRAMES);

  const chunks: Uint8Array[] = [];

  // 1. GIF89a Header + Logical Screen Descriptor (128 colors => packed = 0xF6)
  const header: number[] = [
    0x47, 0x49, 0x46, 0x38, 0x39, 0x61 // "GIF89a"
  ];
  writeU16LE(header, OTP_TIMER_WIDTH);
  writeU16LE(header, OTP_TIMER_HEIGHT);
  header.push(0xf6); // Global color table flag=1, color res=7, sort=0, size=6 (2^(6+1) = 128)
  header.push(IDX_BG_WHITE); // Background color index
  header.push(0x00); // Pixel aspect ratio
  chunks.push(Uint8Array.from(header));
  chunks.push(GLOBAL_PALETTE);

  // 2. Render frames with minimal dirty-rect delta updates
  let prevFrame: Uint8Array | null = null;
  for (let i = 0; i < frameCount; i++) {
    const sec = Math.max(0, remainingSec - i);
    const currFrame = renderCountdownFrame(sec);
    const delayCs = frameCount === 1 ? 0 : 100; // 100 centiseconds = 1.00 second

    let rect = { x: 0, y: 0, w: OTP_TIMER_WIDTH, h: OTP_TIMER_HEIGHT };
    let pixels = currFrame;
    if (prevFrame) {
      const dirty = computeDirtyRect(prevFrame, currFrame);
      if (dirty) {
        rect = dirty;
        pixels = cropPixels(currFrame, dirty);
      } else {
        rect = { x: 0, y: 0, w: 1, h: 1 };
        pixels = currFrame.subarray(0, 1);
      }
    }

    // Graphic Control Extension (Disposal = 1: Do not dispose, so sub-rects compose cleanly)
    const gce: number[] = [0x21, 0xf9, 0x04, 0x04];
    writeU16LE(gce, delayCs);
    gce.push(0x00, 0x00);
    chunks.push(Uint8Array.from(gce));

    // Image Descriptor
    const desc: number[] = [0x2c];
    writeU16LE(desc, rect.x);
    writeU16LE(desc, rect.y);
    writeU16LE(desc, rect.w);
    writeU16LE(desc, rect.h);
    desc.push(0x00); // No local color table, not interlaced
    desc.push(0x07); // LZW minimum code size = 7
    chunks.push(Uint8Array.from(desc));

    chunks.push(encodeLzw(pixels, 7));
    prevFrame = currFrame;
  }

  // 3. Trailer
  chunks.push(Uint8Array.from([0x3b]));

  return Buffer.concat(chunks);
}
