import { parseEngravingOrder, resolveEngravingFont } from '../../utils/engravingDefaults.ts';
import { type Submission, guestName, guestType, accessId } from './hubUtils.ts';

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

  const generatedAt = new Date().toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const origin = typeof window !== 'undefined' && window.location?.origin ? window.location.origin : '';
  const blackJackFontUrl = `${origin}/fonts/blackjack.otf`;

  const slipsHtml = orders.map(({ guest, items }) => {
    const tier = guestType(guest);
    const queueLabel = guest.queue_number ? `#${String(guest.queue_number).padStart(3, '0')}` : '';
    const rowsHtml = items.map((item, idx) => {
      const fontSpec = resolveEngravingFont(item.fontId);
      const previewStyle = [
        `font-family:${fontSpec.fontFamily}`,
        `font-weight:${fontSpec.fontWeight ?? 400}`,
        `font-style:${fontSpec.fontStyle ?? 'normal'}`,
        `letter-spacing:${fontSpec.letterSpacing ?? '0.02em'}`
      ].join(';');
      return `
        <tr>
          <td class="col-num">${idx + 1}.</td>
          <td class="col-text">
            <div class="engraving-preview" style="${escapePrintHtml(previewStyle)}">${escapePrintHtml(item.text)}</div>
            <div class="engraving-raw">EXACT TEXT: <strong>${escapePrintHtml(item.text)}</strong> · ${item.text.length} chars</div>
            ${item.note ? `<div class="engraving-raw" style="margin-top:3px;color:#111;">PRODUCT / NOTE: <strong>${escapePrintHtml(item.note)}</strong></div>` : ''}
          </td>
          <td class="col-font">${escapePrintHtml(item.fontName)}</td>
        </tr>`;
    }).join('');

    return `
      <section class="slip">
        <header class="slip-head">
          <div>
            <div class="slip-eyebrow">${escapePrintHtml(campaignName)} · ENGRAVING WORK ORDER</div>
            <h2 class="slip-guest">${escapePrintHtml(guestName(guest))}</h2>
          </div>
          <div class="slip-badges">
            ${queueLabel ? `<span class="badge badge-queue">${escapePrintHtml(queueLabel)}</span>` : ''}
            ${tier ? `<span class="badge">${escapePrintHtml(tier.toUpperCase())}</span>` : ''}
            <span class="badge badge-code">${escapePrintHtml(accessId(guest))}</span>
          </div>
        </header>
        <table class="slip-table">
          <thead>
            <tr>
              <th class="col-num">#</th>
              <th>ENGRAVING TEXT</th>
              <th class="col-font">FONT</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </section>`;
  }).join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapePrintHtml(campaignName)} — Engraving Orders (${orders.length})</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Inter:wght@400;500;600;700&family=Lato:wght@900&family=Lobster&family=Pinyon+Script&family=Yellowtail&display=swap" rel="stylesheet" />
  <style>
    @font-face {
      font-family: 'BlackJack';
      src: url('${escapePrintHtml(blackJackFontUrl)}') format('opentype');
      font-weight: 400;
      font-style: normal;
      font-display: swap;
    }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 28px; font-family: 'Helvetica Neue', Helvetica, Inter, Arial, sans-serif; color: #111; background: #fff; }
    .sheet-meta { display: flex; justify-content: space-between; align-items: baseline; padding-bottom: 14px; margin-bottom: 20px; border-bottom: 1px solid #111; font-size: 11px; color: #555; text-transform: uppercase; letter-spacing: 0.04em; }
    .slip { border: 1px solid #d4d4d8; padding: 18px 20px; margin-bottom: 18px; page-break-inside: avoid; break-inside: avoid; }
    .slip-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 14px; padding-bottom: 12px; border-bottom: 0.5px solid #e4e4e7; }
    .slip-eyebrow { font-size: 10px; color: #737373; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 4px; }
    .slip-guest { margin: 0; font-size: 18px; font-weight: 600; text-transform: uppercase; color: #111; }
    .slip-badges { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
    .badge { display: inline-block; padding: 4px 8px; font-size: 11px; font-weight: 600; border: 1px solid #111; text-transform: uppercase; font-variant-numeric: tabular-nums; }
    .badge-queue { background: #111; color: #fff; }
    .badge-code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .slip-table { width: 100%; border-collapse: collapse; }
    .slip-table th { text-align: left; font-size: 10px; font-weight: 600; color: #737373; text-transform: uppercase; letter-spacing: 0.05em; padding: 0 0 8px 0; border-bottom: 1px solid #e4e4e7; }
    .slip-table td { padding: 12px 0; border-bottom: 0.5px solid #f0f0f2; vertical-align: middle; }
    .slip-table tr:last-child td { border-bottom: none; padding-bottom: 2px; }
    .col-num { width: 32px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #737373; }
    .col-font { width: 180px; text-align: right; font-size: 12px; font-weight: 600; text-transform: uppercase; color: #111; }
    .engraving-preview { font-size: 24px; line-height: 1.45; padding: 4px 8px; margin: 0 -8px 4px -8px; color: #000; overflow: visible; }
    .engraving-raw { font-size: 10.5px; color: #666; }
    @media print {
      body { padding: 12px; }
      @page { margin: 12mm; }
    }
  </style>
</head>
<body>
  <div class="sheet-meta">
    <span><strong>${escapePrintHtml(campaignName)}</strong> · ${orders.length} ${orders.length === 1 ? 'Order' : 'Orders'}</span>
    <span>Printed ${escapePrintHtml(generatedAt)}</span>
  </div>
  ${slipsHtml}
</body>
</html>`;

  const printWin = window.open('', '_blank', 'width=900,height=740');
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
    return { printed: orders.length, emptyCandidates: false };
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

  return { printed: orders.length, emptyCandidates: false };
}
