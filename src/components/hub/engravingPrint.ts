import { parseEngravingOrder, resolveEngravingFont } from '../../utils/engravingDefaults.ts';
import { type Submission, guestName, accessId } from './hubUtils.ts';

function escapePrintHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface PrintEngravingOptions {
  campaignTitle?: (pageId: string) => string;
  fallbackCampaignName?: string;
}

/**
 * Compact 80mm × 50mm thermal label printer layout.
 * Prints 1 crisp, high-contrast sticker per engraving item so engravers can stick
 * each label directly onto its matching tumbler with zero overflow or wasted paper.
 */
export function printEngravingOrderSlips(
  candidates: Submission[],
  options: PrintEngravingOptions = {}
): { printed: number; emptyCandidates: boolean } {
  if (!Array.isArray(candidates) || candidates.length === 0) {
    return { printed: 0, emptyCandidates: true };
  }

  const orders = candidates
    .map(guest => ({
      guest,
      items: parseEngravingOrder((guest.form_data as any)?.['Engraving Order'])
    }))
    .filter(entry => entry.items.length > 0);

  if (!orders.length) {
    return { printed: 0, emptyCandidates: false };
  }

  const campaignName =
    (options.campaignTitle ? options.campaignTitle(orders[0].guest.page_id) : '') ||
    options.fallbackCampaignName ||
    '707 Activation';

  const origin = typeof window !== 'undefined' && window.location?.origin ? window.location.origin : '';
  const blackJackFontUrl = `${origin}/fonts/blackjack.otf`;

  const labels: string[] = [];

  for (const { guest, items } of orders) {
    const queueLabel = guest.queue_number ? `#${String(guest.queue_number).padStart(3, '0')}` : '';
    const fullCode = accessId(guest);
    const shortCode = fullCode.length > 7 ? fullCode.slice(-7) : fullCode;
    const totalItems = items.length;

    items.forEach((item, idx) => {
      const fontSpec = resolveEngravingFont(item.fontId);
      const len = item.text.length;
      // Auto-scale preview size so short & long engraving texts fill 80×50mm cleanly without clipping
      const basePt = len <= 5 ? 24 : len <= 9 ? 20 : len <= 14 ? 16 : 13;
      const scaledPt = Math.round(basePt * (fontSpec.summaryScale ?? 1));
      const previewStyle = [
        `font-family:${fontSpec.fontFamily}`,
        `font-weight:${fontSpec.fontWeight ?? 400}`,
        `font-style:${fontSpec.fontStyle ?? 'normal'}`,
        `letter-spacing:${fontSpec.letterSpacing ?? '0.01em'}`,
        `font-size:${scaledPt}pt`
      ].join(';');

      labels.push(`
        <section class="label">
          <header class="label-top">
            <div class="label-who">
              ${queueLabel ? `<span class="q-badge">${escapePrintHtml(queueLabel)}</span>` : ''}
              <span class="guest-name">${escapePrintHtml(guestName(guest))}</span>
            </div>
            <div class="label-meta-right">
              ${totalItems > 1 ? `<span class="item-idx">${idx + 1}/${totalItems}</span>` : ''}
              <span class="code-tag">${escapePrintHtml(shortCode)}</span>
            </div>
          </header>

          <main class="label-center">
            <div class="engraving-preview" style="${escapePrintHtml(previewStyle)}">${escapePrintHtml(item.text)}</div>
          </main>

          <footer class="label-foot">
            <div class="foot-row">
              <span class="foot-font">${escapePrintHtml(item.fontName)}</span>
              <span class="foot-exact">TXT: <strong>${escapePrintHtml(item.text)}</strong> (${len})</span>
            </div>
            ${item.note ? `<div class="foot-note">NOTE: <strong>${escapePrintHtml(item.note)}</strong></div>` : ''}
          </footer>
        </section>
      `);
    });
  }

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapePrintHtml(campaignName)} — Thermal Labels (${labels.length})</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Inter:wght@500;600;700;800&family=Lato:wght@900&family=Lobster&family=Pinyon+Script&family=Yellowtail&display=swap" rel="stylesheet" />
  <style>
    @font-face {
      font-family: 'BlackJack';
      src: url('${escapePrintHtml(blackJackFontUrl)}') format('opentype');
      font-weight: 400;
      font-style: normal;
      font-display: swap;
    }
    @page {
      size: 80mm 50mm;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #fff;
      color: #000;
      font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif;
    }
    .label {
      width: 80mm;
      height: 50mm;
      padding: 2.8mm 3.2mm 2.6mm 3.2mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      background: #fff;
      color: #000;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .label:last-child {
      page-break-after: auto;
      break-after: auto;
    }
    .label-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2mm;
      padding-bottom: 1.6mm;
      border-bottom: 0.4mm solid #000;
      flex-shrink: 0;
    }
    .label-who {
      display: flex;
      align-items: center;
      gap: 1.6mm;
      min-width: 0;
      flex: 1;
    }
    .q-badge {
      display: inline-block;
      background: #000;
      color: #fff;
      font-size: 9pt;
      font-weight: 800;
      line-height: 1;
      padding: 1mm 1.6mm;
      border-radius: 1mm;
      font-variant-numeric: tabular-nums;
      flex-shrink: 0;
    }
    .guest-name {
      font-size: 8.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.01em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      color: #000;
    }
    .label-meta-right {
      display: flex;
      align-items: center;
      gap: 1.4mm;
      flex-shrink: 0;
    }
    .item-idx {
      font-size: 7.5pt;
      font-weight: 800;
      border: 0.35mm solid #000;
      padding: 0.4mm 1.1mm;
      border-radius: 0.8mm;
      line-height: 1;
      font-variant-numeric: tabular-nums;
    }
    .code-tag {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 7.5pt;
      font-weight: 700;
      letter-spacing: 0.02em;
      color: #000;
    }
    .label-center {
      flex: 1;
      min-height: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 1mm 1.5mm;
      overflow: visible;
    }
    .engraving-preview {
      line-height: 1.25;
      color: #000;
      max-width: 100%;
      padding: 0.8mm 2mm;
      white-space: nowrap;
      overflow: visible;
    }
    .label-foot {
      border-top: 0.35mm solid #000;
      padding-top: 1.5mm;
      display: flex;
      flex-direction: column;
      gap: 0.8mm;
      flex-shrink: 0;
    }
    .foot-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 2mm;
      font-size: 7.5pt;
      line-height: 1.2;
    }
    .foot-font {
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      white-space: nowrap;
    }
    .foot-exact {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 7pt;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .foot-note {
      font-size: 7.5pt;
      line-height: 1.2;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      color: #000;
    }
    @media screen {
      body {
        background: #e5e5e5;
        padding: 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
      }
      .label {
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.14);
        border-radius: 3px;
      }
    }
  </style>
</head>
<body>
  ${labels.join('')}
</body>
</html>`;

  const printWin = window.open('', '_blank', 'width=420,height=340');
  if (printWin) {
    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
    const triggerPrint = () => {
      try {
        printWin.focus();
        printWin.print();
      } catch { /* ignore */ }
    };
    const fontsReady = (printWin.document as any).fonts?.ready;
    if (fontsReady && typeof fontsReady.then === 'function') {
      fontsReady.then(() => setTimeout(triggerPrint, 140)).catch(() => setTimeout(triggerPrint, 280));
    } else {
      setTimeout(triggerPrint, 380);
    }
    return { printed: labels.length, emptyCandidates: false };
  }

  // Fallback hidden iframe if browser blocks popups
  const frame = document.createElement('iframe');
  frame.style.position = 'fixed';
  frame.style.right = '0';
  frame.style.bottom = '0';
  frame.style.width = '0';
  frame.style.height = '0';
  frame.style.border = '0';
  document.body.appendChild(frame);
  const fDoc = frame.contentDocument || frame.contentWindow?.document;
  if (fDoc) {
    fDoc.open();
    fDoc.write(html);
    fDoc.close();
    setTimeout(() => {
      try {
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
      } finally {
        setTimeout(() => frame.remove(), 1500);
      }
    }, 380);
  } else {
    frame.remove();
  }

  return { printed: labels.length, emptyCandidates: false };
}
