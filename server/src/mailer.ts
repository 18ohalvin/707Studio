import nodemailer, { Transporter } from 'nodemailer';

import { LOGO_707_PNG_BASE64, LOGO_707_STUDIO_PNG_BASE64 } from './brandLogo.js';

interface Attachment { filename: string; content: Buffer; contentType: string; cid?: string; contentDisposition?: 'inline' | 'attachment' }

/** Inline image shown at the top of guest campaign emails (referenced as cid:logo707). */
const LOGO_ATTACHMENT: Attachment = {
  filename: '707-logo.png',
  content: Buffer.from(LOGO_707_PNG_BASE64, 'base64'),
  contentType: 'image/png',
  cid: 'logo707',
  contentDisposition: 'inline'
};

/** Official 707 Design Studio Retina lockup for Studio auth & OTP emails (referenced as cid:logo707studio). */
const STUDIO_LOGO_ATTACHMENT: Attachment = {
  filename: '707-design-studio-logo.png',
  content: Buffer.from(LOGO_707_STUDIO_PNG_BASE64, 'base64'),
  contentType: 'image/png',
  cid: 'logo707studio',
  contentDisposition: 'inline'
};

/**
 * Guest email.
 *
 * Uses the same SMTP settings as the FNF event app — the credentials already in
 * use for the707.co@707.co (Workspace primary since 10 Dec 2026; the @sosco.id alias is refused as an SMTP login) — so nothing new has to be set up or paid for.
 *
 * Sending is off unless ENABLE_EMAIL_DISPATCH is "true", which keeps a
 * misconfigured environment from quietly mailing real guests.
 */

function readMailerEnv() {
  return {
    fromEmail: process.env.SMTP_FROM_EMAIL || process.env.FROM_EMAIL || 'the707.co@707.co',
    fromName: process.env.SMTP_FROM_NAME || '707 Events',
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    enabled: process.env.ENABLE_EMAIL_DISPATCH === 'true'
  };
}

let transporter: Transporter | null = null;
let transporterKey = '';

function getTransporter(): Transporter | null {
  const cfg = readMailerEnv();
  if (!cfg.host || !cfg.user) return null;
  const key = `${cfg.host}:${cfg.port}:${cfg.secure}:${cfg.user}`;
  if (!transporter || transporterKey !== key) {
    transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      auth: { user: cfg.user, pass: cfg.pass }
    });
    transporterKey = key;
  }
  return transporter;
}

export function mailerStatus() {
  const cfg = readMailerEnv();
  return {
    enabled: cfg.enabled,
    configured: Boolean(cfg.host && cfg.user),
    from: cfg.fromEmail,
    host: cfg.host
  };
}

function escape(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeMultiline(value: unknown): string {
  return escape(value).replace(/\r?\n/g, '<br />');
}

function shell(
  title: string,
  lead: string,
  rows: Array<[string, string]>,
  footer: string,
  cta?: { label: string; url: string; hint?: string },
  bannerUrl?: string
): string {
  const cells = rows
    .filter(([, v]) => v)
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:6px 0;color:#8a8a8a;font-size:12px;letter-spacing:.08em;text-transform:uppercase;">${escape(label)}</td>
          <td style="padding:6px 0;color:#111;font-size:15px;font-weight:600;text-align:right;">${escape(value)}</td>
        </tr>`
    )
    .join('');

  const rawBanner = bannerUrl && /^https?:\/\//i.test(bannerUrl.trim()) ? bannerUrl.trim() : '';
  // Email clients (Apple Mail / Outlook) render JPEG reliably even when stored upload is WebP
  const safeBanner =
    rawBanner && /^https?:\/\/[^/]+\/uploads\/[^?]+\.(jpe?g|png|webp|avif|tiff?|heic|heif)$/i.test(rawBanner)
      ? `${rawBanner}?w=1080&f=jpeg`
      : rawBanner;

  return `<!doctype html><html><body style="margin:0;background:#f5f5f5;font-family:Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 16px;">
    <tr><td align="center">
      <table width="100%" style="max-width:520px;background:#fff;border-radius:16px;overflow:hidden;" cellpadding="0" cellspacing="0">
        ${safeBanner ? `<tr><td style="padding:0;"><img src="${escape(safeBanner)}" alt="" width="520" style="display:block;width:100%;max-height:220px;object-fit:cover;border:0;" /></td></tr>` : ''}
        <tr><td style="padding:32px;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr><td style="padding-bottom:24px;"><img src="cid:logo707" alt="707" width="84" height="26" style="display:block;border:0;width:84px;height:auto;" /></td></tr>
            <tr><td style="font-size:22px;font-weight:700;color:#111;padding-bottom:8px;">${escape(title)}</td></tr>
            <tr><td style="font-size:15px;color:#555;line-height:1.6;padding-bottom:${cells ? '24px' : '8px'};">${escapeMultiline(lead)}</td></tr>
            ${cells ? `<tr><td><table width="100%" cellpadding="0" cellspacing="0">${cells}</table></td></tr>` : ''}
            ${cta ? `<tr><td style="padding-top:24px;"><a href="${escape(cta.url)}" style="display:block;background:#111;color:#fff;text-decoration:none;text-align:center;font-size:14px;font-weight:700;letter-spacing:.04em;padding:14px 20px;border-radius:10px;">${escape(cta.label)}</a>${cta.hint ? `<p style="margin:8px 0 0 0;text-align:center;font-size:12px;color:#888;">${escape(cta.hint)}</p>` : ''}</td></tr>` : ''}
            <tr><td style="padding-top:28px;border-top:1px solid #eee;margin-top:24px;font-size:13px;color:#8a8a8a;line-height:1.6;">${escape(footer)}</td></tr>
          </table>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

/**
 * One at a time, with a gap.
 *
 * Promoting a waitlist can touch hundreds of guests in a single click — this
 * campaign has 1,282 waiting — and firing that many sends at once would be
 * throttled by the mail provider and could get the sending address flagged.
 * Queueing keeps a bulk promotion to a steady trickle instead.
 */
const SEND_GAP_MS = 700;
let chain: Promise<unknown> = Promise.resolve();

function queued<T>(task: () => Promise<T>): Promise<T> {
  const result = chain.then(task);
  chain = result.then(
    () => new Promise(resolve => setTimeout(resolve, SEND_GAP_MS)),
    () => new Promise(resolve => setTimeout(resolve, SEND_GAP_MS))
  );
  return result;
}

async function send(to: string, subject: string, html: string, label: string, attachments: Attachment[] = []) {
  const cfg = readMailerEnv();
  if (!cfg.enabled) {
    console.log(`[Mailer] Disabled (ENABLE_EMAIL_DISPATCH is not "true") — would have sent "${label}" to ${to}`);
    return { success: false, skipped: true };
  }

  const tx = getTransporter();
  if (!tx) {
    console.warn('[Mailer] SMTP is not configured; no mail sent.');
    return { success: false, skipped: true };
  }

  try {
    await queued(() => tx.sendMail({ from: `"${cfg.fromName}" <${cfg.fromEmail}>`, to, subject, html, attachments: [LOGO_ATTACHMENT, ...attachments] }));
    console.log(`[Mailer] Sent "${label}" to ${to}`);
    return { success: true };
  } catch (err: any) {
    // Never let a mail failure break the guest's registration — the entry is
    // already recorded, and they can still download the pass on screen.
    console.error(`[Mailer] Could not send "${label}" to ${to}:`, err.message);
    return { success: false, error: err.message };
  }
}

interface GuestMail {
  email: string;
  fullName?: string;
  ticketCode?: string;
  campaign?: string;
  liveUrl?: string;
  /** Wording of the live-tracking button, set by the brand editor. */
  liveLabel?: string;
  /** The guest's e-ticket, the same PDF they can download. */
  ticketPdf?: Buffer | null;
  /** Queue number if live queue mode is enabled. */
  queueNumber?: number;
  /** Explicitly separates Live Queue emails from standard Guest E-Pass emails in multi-branch campaigns. */
  isQueuePass?: boolean;
  /** The guest already had a ticket email (or a download that did not work); this is a second copy. */
  resend?: boolean;
}

const eventLabel = (guest: GuestMail) => guest.campaign || '707 event';

/** File name of the ticket, matching the one the guest's own download gets. */
function ticketFileName(guest: GuestMail): string {
  const title = (guest.campaign || 'ticket').replace(/[^a-z0-9]+/gi, '-').replace(/(^-|-$)/g, '').toLowerCase() || 'ticket';
  return `${title}-${guest.ticketCode || 'ticket'}.pdf`;
}

function ticketAttachment(guest: GuestMail): Attachment[] {
  return guest.ticketPdf
    ? [{ filename: ticketFileName(guest), content: guest.ticketPdf, contentType: 'application/pdf' }]
    : [];
}

function renderEmailText(template: string, vars: Record<string, any>): string {
  if (!template) return '';
  return template.replace(/\{\{\s*([a-zA-Z0-9_-]+)\s*\}\}/g, (_, key) => {
    return vars[key] !== undefined && vars[key] !== null ? String(vars[key]) : '';
  });
}

export interface EmailTemplateConfig {
  enabled?: boolean;
  subject?: string;
  heading?: string;
  body?: string;
  footer?: string;
  bannerUrl?: string;
  includeLiveTrackingButton?: boolean;
  liveTrackingButtonLabel?: string;
}

/**
 * The ticket email. With the PDF attached it only says "this is your ticket";
 * without it (the PDF never reached us) the access code is in the email itself,
 * so the guest still holds something that gets them in.
 */
function ticketMail(guest: GuestMail, title: string, intro: string, template?: EmailTemplateConfig) {
  const withPdf = Boolean(guest.ticketPdf);
  const trimmedIntro = intro.trim();
  const hasCustomBody = Boolean(template?.body?.trim());
  const alreadyAddressed = /^(hi|hello|hey|dear|halo|selamat|congrat|welcome)\b/i.test(trimmedIntro)
    || (hasCustomBody && Boolean(guest.fullName) && trimmedIntro.toLowerCase().includes(String(guest.fullName).toLowerCase()));
  const formattedIntro = alreadyAddressed
    ? intro
    : `Hi ${guest.fullName || 'there'}, ${intro}`;
  const showLiveButton = template?.includeLiveTrackingButton !== false && Boolean(guest.liveUrl);
  const isQueuePass = guest.isQueuePass !== undefined
    ? Boolean(guest.isQueuePass)
    : Boolean(guest.queueNumber && Number(guest.queueNumber) > 0);
  const infoRows: Array<[string, string]> = [];
  if (isQueuePass && guest.queueNumber && Number(guest.queueNumber) > 0) {
    infoRows.push(['Queue Number', `#${String(guest.queueNumber).padStart(3, '0')}`]);
  }
  if (guest.ticketCode && (!withPdf || isQueuePass)) {
    infoRows.push(['Access Code', guest.ticketCode]);
  }
  const footerText = template?.footer?.trim()
    || (isQueuePass
      ? 'Keep this email — you can reopen your live queue pass and menu wishlist anytime using the button above.'
      : (withPdf
        ? 'Keep this email. Your ticket is the attached PDF.'
        : 'Keep this email. Your access code is your entry.'));
  return shell(
    title,
    formattedIntro,
    infoRows,
    footerText,
    showLiveButton ? {
      label: template?.liveTrackingButtonLabel?.trim() || guest.liveLabel || (isQueuePass ? 'OPEN LIVE QUEUE' : 'OPEN MY PASS'),
      url: guest.liveUrl!,
      hint: isQueuePass
        ? 'Tap anytime to check your live queue position, QR code, and menu wishlist — even if you close your browser.'
        : 'Tap anytime to reopen your digital pass and QR code.'
    } : undefined,
    template?.bannerUrl
  );
}

const TICKET_INTRO = (guest: GuestMail) => guest.resend
  ? 'here is your ticket again, in case the download did not work. Your e-ticket is attached to this email as a PDF, with the same details and QR code. Show it at the door.'
  : guest.ticketPdf
    ? 'this is your ticket. Your e-ticket is attached to this email as a PDF. Show it at the door.'
    : 'this is your ticket. Show the access code below at the door.';

/** Sent when a guest registers and has a place. */
export function sendPassEmail(guest: GuestMail, template?: EmailTemplateConfig) {
  if (!guest.email || template?.enabled === false) return Promise.resolve({ success: false, skipped: true });
  const vars = {
    name: guest.fullName || 'there',
    fullName: guest.fullName || 'there',
    campaign: eventLabel(guest),
    queue_number: (guest as any).queueNumber || guest.ticketCode || '',
    access_id: guest.ticketCode || '',
    link: guest.liveUrl || ''
  };
  const subject = template?.subject?.trim()
    ? renderEmailText(template.subject, vars)
    : `Your 707 ticket for ${eventLabel(guest)}`;
  const heading = template?.heading?.trim()
    ? renderEmailText(template.heading, vars)
    : 'Your ticket';
  const intro = template?.body?.trim()
    ? renderEmailText(template.body, vars)
    : TICKET_INTRO(guest);

  return send(
    guest.email,
    subject,
    ticketMail(guest, heading, intro, template),
    'ticket',
    ticketAttachment(guest)
  );
}

/** Sent when a guest registers but every place is taken. */
export function sendWaitlistEmail(guest: GuestMail, template?: EmailTemplateConfig) {
  if (!guest.email || template?.enabled === false) return Promise.resolve({ success: false, skipped: true });
  const vars = {
    name: guest.fullName || 'there',
    fullName: guest.fullName || 'there',
    campaign: eventLabel(guest),
    access_id: guest.ticketCode || ''
  };
  const subject = template?.subject?.trim()
    ? renderEmailText(template.subject, vars)
    : `You're on the waitlist for ${eventLabel(guest)}`;
  const heading = template?.heading?.trim()
    ? renderEmailText(template.heading, vars)
    : 'You are on the waitlist.';
  const body = template?.body?.trim()
    ? renderEmailText(template.body, vars)
    : `Hi ${guest.fullName || 'there'}, ${eventLabel(guest)} is full right now. You are on the waitlist, and we will email you your ticket the moment a place opens.`;
  const footer = template?.footer?.trim()
    ? renderEmailText(template.footer, vars)
    : 'No action needed. This is not a ticket yet. Wait for the confirmation email.';

  const html = shell(
    heading,
    body,
    [],
    footer,
    undefined,
    template?.bannerUrl
  );

  return send(guest.email, subject, html, 'waitlist notice');
}

/** Sent when a waitlisted guest is moved up and now has a place. */
export function sendPromotedEmail(guest: GuestMail, template?: EmailTemplateConfig) {
  if (!guest.email || template?.enabled === false) return Promise.resolve({ success: false, skipped: true });
  const vars = {
    name: guest.fullName || 'there',
    fullName: guest.fullName || 'there',
    campaign: eventLabel(guest),
    queue_number: (guest as any).queueNumber || guest.ticketCode || '',
    access_id: guest.ticketCode || '',
    link: guest.liveUrl || ''
  };
  const subject = template?.subject?.trim()
    ? renderEmailText(template.subject, vars)
    : `A place opened up: your 707 ticket for ${eventLabel(guest)}`;
  const heading = template?.heading?.trim()
    ? renderEmailText(template.heading, vars)
    : 'A place opened up.';
  const intro = template?.body?.trim()
    ? renderEmailText(template.body, vars)
    : `good news, you are off the waitlist. ${TICKET_INTRO(guest).replace(/^this is your ticket\. /, 'This is your ticket. ')}`;

  return send(
    guest.email,
    subject,
    ticketMail(guest, heading, intro, template),
    'waitlist promotion',
    ticketAttachment(guest)
  );
}

function sendQueueStatusAlertEmail(
  guest: GuestMail,
  template: EmailTemplateConfig | undefined,
  defaults: {
    subject: string;
    heading: string;
    body: string;
    footer: string;
    buttonLabel: string;
    hint: string;
    kindLabel: string;
  }
) {
  if (!guest.email || template?.enabled === false) return Promise.resolve({ success: false, skipped: true });
  const vars = {
    name: guest.fullName || 'there',
    fullName: guest.fullName || 'there',
    campaign: eventLabel(guest),
    queue_number: (guest as any).queueNumber || guest.ticketCode || '',
    access_id: guest.ticketCode || '',
    link: guest.liveUrl || ''
  };
  const subject = template?.subject?.trim() ? renderEmailText(template.subject, vars) : defaults.subject;
  const heading = template?.heading?.trim() ? renderEmailText(template.heading, vars) : defaults.heading;
  const bodyText = template?.body?.trim() ? renderEmailText(template.body, vars) : defaults.body;
  const showReadyButton = template?.includeLiveTrackingButton !== false && Boolean(guest.liveUrl);
  const html = shell(
    heading,
    bodyText,
    [],
    template?.footer?.trim() ? renderEmailText(template.footer, vars) : defaults.footer,
    showReadyButton ? {
      label: template?.liveTrackingButtonLabel?.trim() || defaults.buttonLabel,
      url: guest.liveUrl!,
      hint: defaults.hint
    } : undefined,
    template?.bannerUrl
  );
  return send(guest.email, subject, html, defaults.kindLabel);
}

/** Sent when a queued guest's number is called to enter the venue at the door. */
export function sendTurnReadyEmail(guest: GuestMail, template?: EmailTemplateConfig) {
  return sendQueueStatusAlertEmail(guest, template, {
    subject: `It's your turn to enter: ${eventLabel(guest)}`,
    heading: "It's Your Turn to Enter!",
    body: `Hi ${guest.fullName || 'there'}, your turn has arrived for ${eventLabel(guest)}. Please proceed to the entrance area now and present your live pass to the door staff.`,
    footer: 'Please proceed to the entrance promptly. Present your pass on screen at the door.',
    buttonLabel: 'VIEW LIVE QUEUE',
    hint: 'Your live pass is active and ready for door scanning.',
    kindLabel: 'turn ready notification'
  });
}

/** Sent when a service/engraving item is finished and ready for customer pickup. */
export function sendPickupReadyEmail(guest: GuestMail, template?: EmailTemplateConfig) {
  return sendQueueStatusAlertEmail(guest, template, {
    subject: `Ready for pickup: ${eventLabel(guest)}`,
    heading: 'Your Item Is Ready for Pickup.',
    body: `Hi ${guest.fullName || 'there'}, your item for ${eventLabel(guest)} is finished and ready at the counter. Please return and present your QR pass to collect it.`,
    footer: 'Present your QR pass at the counter to complete pickup.',
    buttonLabel: 'OPEN PICKUP QR PASS',
    hint: 'Scan this QR at the counter when picking up your item.',
    kindLabel: 'pickup ready notification'
  });
}

/** Sent when a curated/approval-required campaign receives a new application (no QR or ticket yet). */
export function sendApplicationReceivedEmail(guest: GuestMail, template?: EmailTemplateConfig) {
  if (!guest.email || template?.enabled === false) return Promise.resolve({ success: false, skipped: true });
  const vars = {
    name: guest.fullName || 'there',
    fullName: guest.fullName || 'there',
    campaign: eventLabel(guest)
  };
  const subject = template?.subject?.trim()
    ? renderEmailText(template.subject, vars)
    : `Application received — ${eventLabel(guest)}`;
  const heading = template?.heading?.trim()
    ? renderEmailText(template.heading, vars)
    : 'Application received.';
  const body = template?.body?.trim()
    ? renderEmailText(template.body, vars)
    : `Thanks for registering for ${eventLabel(guest)}.\nOur team will review all submissions and curate the final participant list. If selected, you'll receive an official invitation and event details via email or WhatsApp.\n\nPlease keep an eye on your inbox.`;

  const html = shell(
    heading,
    body,
    [],
    template?.footer?.trim()
      ? renderEmailText(template.footer, vars)
      : 'No ticket or QR code has been issued yet. If selected, you will receive your official pass separately.',
    undefined,
    template?.bannerUrl
  );
  return send(guest.email, subject, html, 'application received');
}

/** Sent when a curated/approval campaign declines an applicant (optional, toggle-activated). */
export function sendDeclinedEmail(guest: GuestMail, template?: EmailTemplateConfig) {
  if (!guest.email || template?.enabled === false) return Promise.resolve({ success: false, skipped: true });
  const vars = {
    name: guest.fullName || 'there',
    fullName: guest.fullName || 'there',
    campaign: eventLabel(guest)
  };
  const subject = template?.subject?.trim()
    ? renderEmailText(template.subject, vars)
    : `Update on your application — ${eventLabel(guest)}`;
  const heading = template?.heading?.trim()
    ? renderEmailText(template.heading, vars)
    : 'Thank you for applying.';
  const body = template?.body?.trim()
    ? renderEmailText(template.body, vars)
    : `Thank you for your interest in ${eventLabel(guest)}.\nDue to limited capacity, we aren't able to offer you a spot this time. We truly appreciate your support and hope to welcome you at our next activation.`;

  const html = shell(
    heading,
    body,
    [],
    template?.footer?.trim()
      ? renderEmailText(template.footer, vars)
      : 'Thank you for being part of the 707 community.',
    undefined,
    template?.bannerUrl
  );
  return send(guest.email, subject, html, 'application declined');
}

/** Pre-event reminder email (with optional attached QR e-ticket PDF). */
export function sendReminderEmail(guest: GuestMail, template?: EmailTemplateConfig) {
  if (!guest.email || template?.enabled === false) return Promise.resolve({ success: false, skipped: true });
  const vars = {
    name: guest.fullName || 'there',
    fullName: guest.fullName || 'there',
    campaign: eventLabel(guest),
    queue_number: (guest as any).queueNumber || guest.ticketCode || '',
    access_id: guest.ticketCode || '',
    link: guest.liveUrl || ''
  };
  const subject = template?.subject?.trim()
    ? renderEmailText(template.subject, vars)
    : `Reminder: ${eventLabel(guest)} is coming up`;
  const heading = template?.heading?.trim()
    ? renderEmailText(template.heading, vars)
    : 'See you soon.';
  const body = template?.body?.trim()
    ? renderEmailText(template.body, vars)
    : `Friendly reminder that ${eventLabel(guest)} is coming up soon. Keep your official QR pass ready for fast check-in at the door.`;

  return send(
    guest.email,
    subject,
    ticketMail(guest, heading, body, template),
    'event reminder',
    ticketAttachment(guest)
  );
}

/** Real-time 6-digit OTP verification email for 707 Design Studio onboarding (bypasses bulk waitlist queue). */
export async function sendOtpEmail(
  email: string,
  name: string,
  code: string,
  expiresMinutes = 10,
  options?: { expiresAt?: number; baseUrl?: string }
): Promise<{ success: boolean; skipped?: boolean; error?: string }> {
  const to = String(email || '').trim().toLowerCase();
  if (!to || !code) return { success: false, error: 'Recipient email and OTP code are required.' };

  const cfg = readMailerEnv();
  if (!cfg.enabled) {
    console.log(`[Mailer] Disabled (ENABLE_EMAIL_DISPATCH is not "true") — OTP for ${to} is ${code}`);
    return { success: false, skipped: true, error: 'Email sending is not enabled on this server (ENABLE_EMAIL_DISPATCH).' };
  }

  const tx = getTransporter();
  if (!tx) {
    console.warn(`[Mailer] SMTP is not configured; could not send OTP to ${to}`);
    return { success: false, skipped: true, error: 'SMTP is not configured on this server.' };
  }

  const rawFirstName = String(name || '').trim().split(/\s+/)[0] || 'there';
  const safeFirstName = escape(rawFirstName);
  const safeEmail = escape(to);
  const safeCode = escape(String(code).trim());
  const animatedDigitsHtml = String(code)
    .trim()
    .split('')
    .map(
      (ch, idx) =>
        `<span class="otp-digit otp-d${idx + 1}" style="display:inline-block;padding:0 6px;font-family:ui-monospace,'SF Mono',SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:42px;font-weight:700;line-height:1.15;color:#1d1d1f;font-variant-numeric:tabular-nums;">${escape(ch)}</span>`
    )
    .join('');
  const expiresAt = options?.expiresAt || (Date.now() + expiresMinutes * 60 * 1000);
  const rawBase = String(options?.baseUrl || process.env.APP_URL || process.env.PUBLIC_APP_URL || '').trim().replace(/\/+$/, '');
  const isLocalBase = !rawBase || /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:|\/|$)/i.test(rawBase);
  const publicTimerBase = isLocalBase ? 'https://events.707.co.id' : rawBase;
  const timerGifUrl = `${publicTimerBase}/api/auth/otp-timer.gif?exp=${expiresAt}`;
  const preheaderText = `Your verification code is ${safeCode}. Expires in ${expiresMinutes} minutes.`;
  const preheaderPad = '&zwnj;&nbsp;'.repeat(42);
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>707 Design Studio Verification Code</title>
  <style>
    @keyframes otpDigitReveal {
      0% { opacity: 0; transform: translateY(10px) scale(0.92); filter: blur(4px); }
      100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
    }
    .otp-digit {
      animation: otpDigitReveal 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .otp-d1 { animation-delay: 0.08s; }
    .otp-d2 { animation-delay: 0.16s; }
    .otp-d3 { animation-delay: 0.24s; }
    .otp-d4 { animation-delay: 0.32s; }
    .otp-d5 { animation-delay: 0.40s; }
    .otp-d6 { animation-delay: 0.48s; }
    @media (prefers-reduced-motion: reduce) {
      .otp-digit { animation: none !important; opacity: 1 !important; transform: none !important; filter: none !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#f2f2f7;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','SF Pro Text','Helvetica Neue',Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">${preheaderText}${preheaderPad}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f2f2f7;background-image:linear-gradient(180deg,#f5f5f7 0%,#ebecf0 100%);padding:40px 16px 36px 16px;">
    <tr>
      <td align="center">
        <!-- Apple Liquid Glass Elevated Card -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:500px;background-color:#ffffff;background-image:linear-gradient(180deg,#ffffff 0%,#fbfbfd 100%);border:1px solid #e5e5ea;border-radius:24px;box-shadow:0 24px 60px -18px rgba(0,0,0,0.12),0 4px 16px -4px rgba(0,0,0,0.05),inset 0 1px 0 rgba(255,255,255,0.95);overflow:hidden;">
          <!-- Header Row: Official 707 Design Studio Lockup + Frosted Status Pill -->
          <tr>
            <td style="padding:26px 32px 20px 32px;border-bottom:1px solid #f0f0f3;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <img src="cid:logo707studio" alt="707 Design Studio" width="156" height="30" style="display:block;border:0;width:156px;height:auto;outline:none;text-decoration:none;" />
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;background-color:#f5f5f7;border:1px solid #e5e5ea;border-radius:999px;padding:5px 11px;font-size:10px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#6e6e73;line-height:1;">Security Code</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:28px 32px 30px 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="font-size:23px;font-weight:600;letter-spacing:-0.024em;line-height:1.25;color:#1d1d1f;padding-bottom:10px;">
                    Verify your work email
                  </td>
                </tr>
                <tr>
                  <td style="font-size:15px;font-weight:400;line-height:1.58;color:#515154;padding-bottom:28px;">
                    Hi ${safeFirstName}, enter this 6-digit verification code in 707 Design Studio to confirm your account and continue.
                  </td>
                </tr>

                <!-- Open Containerless OTP Display (Staggered Apple spring reveal in Apple Mail; clean static fallback in Gmail) -->
                <tr>
                  <td align="center" style="padding:8px 0 12px 0;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td align="center" style="font-size:10px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:#86868b;padding-bottom:12px;">
                          Verification Code
                        </td>
                      </tr>
                      <tr>
                        <td align="center" style="padding-bottom:16px;"><span style="display:inline-block;user-select:all;-webkit-user-select:all;-moz-user-select:all;cursor:pointer;" title="Click to select verification code">${animatedDigitsHtml}</span></td>
                      </tr>
                      <tr>
                        <td align="center">
                          <img src="${escape(timerGifUrl)}" alt="Expires in ${expiresMinutes} minutes" width="158" height="29" style="display:block;border:0;width:158px;height:29px;margin:0 auto;font-size:12px;color:#6e6e73;outline:none;text-decoration:none;" />
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Clean Spacer Row (Gmail-safe breathing room) -->
                <tr>
                  <td height="22" style="height:22px;line-height:22px;font-size:1px;">&nbsp;</td>
                </tr>

                <!-- Account Metadata + Security Footer -->
                <tr>
                  <td style="border-top:1px solid #ececef;padding-top:20px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td style="font-size:12px;color:#86868b;padding-bottom:12px;">
                          Requested for <span style="color:#1d1d1f;font-weight:500;">${safeEmail}</span>
                        </td>
                      </tr>
                      <tr>
                        <td style="font-size:12.5px;line-height:1.58;color:#86868b;">
                          Never share this code with anyone — 707 Design Studio staff will never ask for it. If you didn’t request access, you can safely ignore this email.
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>

        <!-- Quiet External Colophon -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:500px;">
          <tr>
            <td align="center" style="padding:18px 16px 0 16px;font-size:11.5px;color:#8e8e93;line-height:1.5;">
              707 Design Studio &middot; The 707 Company
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  try {
    // Send directly without waiting behind bulk waitlist/reminder queues so login OTP arrives immediately
    await tx.sendMail({
      from: `"707 Design Studio" <${cfg.fromEmail}>`,
      to,
      subject: 'Verify your work email',
      text: `Hi ${rawFirstName},\n\nYour 707 Design Studio verification code is: ${code}\n\nThis code expires in ${expiresMinutes} minutes.\nNever share this code with anyone — 707 Design Studio staff will never ask for it.\nIf you didn't request access, you can safely ignore this email.`,
      html,
      attachments: [STUDIO_LOGO_ATTACHMENT]
    });
    console.log(`[Mailer] Sent "studio otp" to ${to}`);
    return { success: true };
  } catch (err: any) {
    console.error(`[Mailer] Could not send OTP to ${to}:`, err?.message || err);
    return { success: false, error: err?.message || 'Failed to deliver verification email.' };
  }
}

export default {
  sendPassEmail,
  sendWaitlistEmail,
  sendPromotedEmail,
  sendTurnReadyEmail,
  sendPickupReadyEmail,
  sendApplicationReceivedEmail,
  sendOtpEmail,
  mailerStatus
};

