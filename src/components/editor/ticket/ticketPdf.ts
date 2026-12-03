import { createApp, h, nextTick } from 'vue';
import { getActivePinia } from 'pinia';
import type { ActivationPage } from '../../../types/editor.ts';
import { LIVE_PASS_KEY, type LivePassState } from '../livePass.ts';
import { TICKET_CONTEXT_KEY, TICKET_CANVAS, TICKET_PAPER, type TicketContext } from './ticketFields.ts';
import { resolveTicketDesignConfig } from './ticketDesign.ts';
import { blackenLogo, whitenLogo } from './blackLogo.ts';
import { deliverPdf } from './pdfDelivery.ts';
import { sizedUrl } from '../../../services/responsiveImage.ts';

/**
 * Turns the campaign's Ticket page into the guest's PDF.
 *
 * The page is rendered off screen by the same artboard the editor uses — with
 * this guest's data — then captured and placed on a sheet as tall as the
 * design (90 mm wide). What the
 * designer laid out is what the guest gets. The capture is an image, so text
 * in the PDF is not selectable; the QR is captured at 3× and stays scannable.
 */
export interface TicketPdfOptions {
  page: ActivationPage;
  context: TicketContext;
  /** The guest's issued pass on a live page; absent in the editor (sample data). */
  livePass?: LivePassState | null;
  fileName: string;
  isSample?: boolean;
  /** iOS: the tab opened during the guest's tap, to show the PDF in. */
  pendingWindow?: Window | null;
}

/**
 * html2canvas decides where to draw text by measuring a hidden probe: it adds
 * a 1×1 <img> next to a piece of text and reads how far below the text's top
 * the image sits (the font's baseline). Tailwind's preflight makes every <img>
 * display:block, so the probe fell onto the next line and the "baseline"
 * came back as the line height instead — every word on the ticket was drawn
 * 3–4 px too low (more for bigger type), which cut the bottom off text in
 * boxes that clip their content. While the capture runs, the probe is
 * put back to the inline image html2canvas expects.
 */
export async function withProbeFix<T>(work: () => Promise<T>): Promise<T> {
  const style = document.createElement('style');
  style.setAttribute('data-html2canvas-probe-fix', '');
  style.textContent = 'body > div[style*="visibility: hidden"] > img { display: inline !important; vertical-align: baseline !important; max-width: none !important; }';
  document.head.appendChild(style);
  try {
    return await work();
  } finally {
    style.remove();
  }
}

async function waitForImages(root: HTMLElement, timeoutMs: number): Promise<void> {
  const start = Date.now();
  // The QR is produced asynchronously after mount; give it a moment to appear.
  await new Promise(resolve => setTimeout(resolve, 150));
  while (Date.now() - start < timeoutMs) {
    const images = Array.from(root.querySelectorAll('img'));
    if (images.every(img => img.complete)) return;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}

async function drawTicketPdf(opts: TicketPdfOptions) {
  const [{ default: TicketArtboard }, { default: html2canvas }, { jsPDF }] = await Promise.all([
    import('../TicketArtboard.vue'),
    import('html2canvas'),
    import('jspdf')
  ]);

  const baseDesign = resolveTicketDesignConfig(opts.page);
  // Live guest downloads automatically follow the guest's device Light/Dark appearance;
  // Studio sample exports preserve the selected preview mode so editors can test both.
  const prefersDarkDevice =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const resolvedTheme: 'light' | 'dark' = opts.livePass
    ? (prefersDarkDevice ? 'dark' : 'light')
    : baseDesign.theme;
  const design = { ...baseDesign, theme: resolvedTheme };
  const isDarkTicket = design.theme === 'dark';
  const effectivePage: ActivationPage = opts.livePass
    ? {
        ...opts.page,
        page_settings: {
          ...(opts.page.page_settings || { seoTitle: 'Ticket', seoDescription: '', theme: 'the-707-standard' }),
          ticketDesign: design
        }
      }
    : opts.page;

  let context = opts.context;
  const pass = context.passWidget;
  const colorMode = design.logoColorMode || context.logoColorMode || pass?.props?.logoColorMode || 'black';
  const wantMonochrome = colorMode !== 'normal';

  if (!design.showBrandLogo) {
    context = { ...context, logoUrl: '', logoColorMode: colorMode };
  } else if (context.logoUrl && !context.logoIsBlack && wantMonochrome) {
    const converted = isDarkTicket
      ? await whitenLogo(sizedUrl(context.logoUrl, 1080))
      : await blackenLogo(sizedUrl(context.logoUrl, 1080));
    if (converted) context = { ...context, logoUrl: converted, logoIsBlack: true, logoColorMode: colorMode };
    else context = { ...context, logoColorMode: colorMode };
  } else {
    context = { ...context, logoColorMode: colorMode };
  }

  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = `position:fixed;left:-10000px;top:0;width:${TICKET_CANVAS.width}px;pointer-events:none;`;
  document.body.appendChild(host);

  const app = createApp({
    render: () => h(TicketArtboard, {
      page: effectivePage,
      pageIndex: 0,
      isSelected: false,
      isPdfCapture: true
    })
  });
  const pinia = getActivePinia();
  if (pinia) app.use(pinia);
  app.provide(TICKET_CONTEXT_KEY, context);
  if (opts.livePass) app.provide(LIVE_PASS_KEY, opts.livePass);

  try {
    app.mount(host);
    await nextTick();
    await waitForImages(host, 5000);

    const frame = (host.querySelector('[data-artboard-frame]') as HTMLElement) || host;
    const heightPx = Math.max(1, Math.ceil(frame.scrollHeight));
    const canvas = await withProbeFix(() => html2canvas(frame, {
      scale: 3,
      useCORS: true,
      backgroundColor: null,
      logging: false,
      width: TICKET_CANVAS.width,
      height: heightPx,
      windowHeight: heightPx
    }));

    const paperW = TICKET_PAPER.width;
    const paperH = Math.round((paperW * heightPx / TICKET_CANVAS.width) * 10) / 10;
    const doc = new jsPDF({ unit: 'mm', format: [paperW, paperH], orientation: paperH >= paperW ? 'portrait' : 'landscape', compress: true });
    doc.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, paperW, paperH);
    if (opts.isSample) {
      doc.setFont('helvetica', 'bold').setFontSize(36).setTextColor(isDarkTicket ? 68 : 210);
      doc.text('SAMPLE', paperW / 2, paperH / 2, { align: 'center', angle: 35 });
    }
    return doc;
  } finally {
    app.unmount();
    host.remove();
  }
}

/** In-flight and completed live ticket PDF blobs keyed by pass + design state so background email rendering and guest Download clicks share one render. */
const livePdfBlobCache = new Map<string, Promise<Blob>>();

function resolveTicketTheme(opts: TicketPdfOptions): 'light' | 'dark' {
  const baseDesign = resolveTicketDesignConfig(opts.page);
  const prefersDarkDevice =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  return opts.livePass ? (prefersDarkDevice ? 'dark' : 'light') : baseDesign.theme;
}

function pdfCacheKeyFor(opts: TicketPdfOptions): string | null {
  if (opts.isSample || !opts.livePass?.code) return null;
  const lp = opts.livePass;
  return JSON.stringify([
    opts.page.id || '',
    opts.page.updated_at || '',
    resolveTicketTheme(opts),
    lp.code,
    lp.guestName || '',
    lp.email || '',
    lp.phone || '',
    lp.guestType || '',
    lp.queueNumber || 0,
    lp.sessions || [],
    lp.extraDetails || [],
    opts.context?.eventConfig || null,
    opts.context?.logoUrl || ''
  ]);
}

/** Makes the guest's ticket and hands it to the browser as a download. */
export async function renderTicketPdf(opts: TicketPdfOptions): Promise<void> {
  deliverPdf(await renderTicketPdfBlob(opts), opts.fileName, opts.pendingWindow);
}

/** The same ticket as a file in memory, for the copy that is emailed to the guest or cached for instant download. */
export async function renderTicketPdfBlob(opts: TicketPdfOptions): Promise<Blob> {
  const key = pdfCacheKeyFor(opts);
  if (key && livePdfBlobCache.has(key)) {
    return livePdfBlobCache.get(key)!;
  }
  const task = drawTicketPdf(opts).then(doc => doc.output('blob'));
  if (key) {
    if (livePdfBlobCache.size > 8) {
      const oldest = livePdfBlobCache.keys().next().value;
      if (oldest) livePdfBlobCache.delete(oldest);
    }
    livePdfBlobCache.set(key, task);
    task.catch(() => {
      if (livePdfBlobCache.get(key) === task) livePdfBlobCache.delete(key);
    });
  }
  return task;
}
