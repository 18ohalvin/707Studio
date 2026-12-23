/**
 * Shared helpers for the Campaign Hub (guest database, door scanner, raffle).
 * Guest answers are stored as free-form JSON keyed by the field label the brand
 * typed in the editor, so everything here works off that loose shape.
 */
import { apiJson, getToken } from '../../services/apiClient.ts';
import { extractBookedTimeSlotDates } from '../../../server/src/timeSlotHelpers.ts';

export interface Submission {
  id: string;
  page_id: string;
  brand_slug: string;
  submission_type: string;
  form_data: Record<string, any>;
  ticket_code?: string | null;
  checked_in_at?: string | null;
  checked_in_by?: string | null;
  checked_out_at?: string | null;
  party_size?: number;
  queue_number?: number;
  queue_status?: 'waiting' | 'called' | 'admitted' | 'engraving' | 'ready_pickup' | 'completed' | 'expired';
  ip_address?: string;
  status: string;
  created_at: string;
  /** Set on an entry that was registered twice before duplicates were prevented: the id of the original. */
  duplicate_of?: string | null;
  /** When the guest's ticket email last went out; absent if they never got one. */
  ticket_emailed_at?: string | null;
}

export type GuestStatus = 'pending' | 'registered' | 'confirmed' | 'waitlisted' | 'winner' | 'declined';

export const STATUS_OPTIONS: { value: GuestStatus; label: string }[] = [
  { value: 'pending', label: 'Pending Review' },
  { value: 'registered', label: 'Registered' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'waitlisted', label: 'Waitlisted' },
  { value: 'winner', label: 'Winner' },
  { value: 'declined', label: 'Declined' }
];

/** Older entries were stored as "submitted" — treat them as registered everywhere. */
export function normalizeStatus(status?: string): GuestStatus {
  if (!status || status === 'submitted') return 'registered';
  return (STATUS_OPTIONS.some(o => o.value === status) ? status : 'registered') as GuestStatus;
}

export function statusLabel(status?: string): string {
  const s = normalizeStatus(status);
  return STATUS_OPTIONS.find(o => o.value === s)?.label || 'Registered';
}

export function statusBadgeClass(status?: string): string {
  switch (normalizeStatus(status)) {
    case 'pending': return 'bg-amber-50 text-amber-800 border-amber-300';
    case 'confirmed': return 'bg-moss-50 text-moss-800 border-moss-300';
    case 'waitlisted': return 'bg-bronze-50 text-bronze-800 border-bronze-300';
    case 'winner': return 'bg-black text-white border-black';
    case 'declined': return 'bg-oxblood-50 text-oxblood-700 border-oxblood-200';
    default: return 'bg-neutral-100 text-neutral-600 border-neutral-300';
  }
}

export function statusDotClass(status?: string): string {
  switch (normalizeStatus(status)) {
    case 'pending': return 'bg-amber-500';
    case 'confirmed': return 'bg-moss-500';
    case 'waitlisted': return 'bg-bronze-500';
    case 'winner': return 'bg-white';
    case 'declined': return 'bg-oxblood-600';
    default: return 'bg-neutral-400';
  }
}

const SYSTEM_KEYS = new Set([
  'fullName', 'email', 'submittedAt', 'name', 'firstName', 'lastName',
  'event_iso_date', 'event_date', 'eventDate', 'Access Valid For', 'Event Date',
  'selected_sessions', 'selectedSessions',
  'queue_number', 'queueNumber', 'queue_status', 'party_size', 'partySize',
  'wa_notified_states', 'answers', 'formType', 'deviceInfo',
  'ip_address', 'user_agent', 'status', 'ticket_code', 'ticketCode',
  'brand_slug', 'page_id', 'id', 'created_at', 'checked_in_at', 'checked_in_by',
  'checked_out_at', 'duplicate_of', 'ticket_emailed_at', 'email_key', 'client_key',
  'terms', 'terms_accepted', 'privacy', 'privacy_accepted', 'csrf', 'token'
]);
const PHONE_RE = /whats\s?app|phone|telp|telepon|\bwa\b|mobile|hp\b/i;
const NAME_RE = /name|nama/i;
const EMAIL_RE = /e-?mail/i;
const INTERNAL_KEY_RE = /^(_|internal|csrf|token|session|event_iso|queue_|party_|wa_notified|multiplechoice_|fieldinput_|documentupload_|registrationform_)/i;

const FIRST_NAME_RE = /first|given|depan/i;
const LAST_NAME_RE = /last|family|sur\s?name|belakang/i;

/**
 * Entries made while only the surname was kept as the name: when the answers hold both a
 * First Name and a Last Name field, the full name is rebuilt from them.
 */
function nameFromParts(fd: Record<string, any>): string {
  let first = '';
  let last = '';
  for (const [key, value] of Object.entries(fd)) {
    const text = typeof value === 'string' ? value.trim() : '';
    if (!text || !NAME_RE.test(key)) continue;
    if (!first && FIRST_NAME_RE.test(key)) first = text;
    else if (!last && LAST_NAME_RE.test(key)) last = text;
  }
  return first && last ? `${first} ${last}` : '';
}

export function guestName(s: Submission): string {
  const fd = s.form_data || {};
  const stored = String(fd.fullName || fd.name || '').trim();
  const rebuilt = nameFromParts(fd);
  if (rebuilt && (!stored || stored.toLowerCase() !== rebuilt.toLowerCase())) return rebuilt;
  return stored || 'Guest Participant';
}

export function guestEmail(s: Submission): string {
  const email = String(s.form_data?.email || '').trim();
  return email === 'guest@activation.internal' ? '' : email;
}

export function guestPhone(s: Submission): string {
  const fd = s.form_data || {};
  const key = Object.keys(fd).find(k => PHONE_RE.test(k) && fd[k]);
  return key ? String(fd[key]) : '';
}

/** Pass type the guest was issued (VIP / custom VIP label / Public), from the campaign's VIP config. */
export function guestType(s: Submission): string {
  return String(s.form_data?.['Guest Type'] || '').trim();
}

/** True when the guest holds any VIP/priority tier (anything non-empty other than 'Public'). */
export function isVipGuest(s: Submission): boolean {
  const tier = guestType(s).toLowerCase();
  return Boolean(tier) && tier !== 'public';
}

/** Displays the guest's formatted tier/line label ('Public' or custom VIP label). */
export function guestLineLabel(s: Submission, vipFallback = 'VIP'): string {
  const raw = guestType(s);
  if (!raw || raw.toLowerCase() === 'public') return 'Public';
  if (raw.toLowerCase() === 'vip') return vipFallback || 'VIP';
  return raw;
}

export function formatValue(value: any): string {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) {
    // Picked sessions are stored as { label, sublabel } so the pass can print them.
    return value.map(v => {
      if (v && typeof v === 'object') {
        if (v.url && v.name) return `${v.name} (${v.url})`;
        return [v.label, v.sublabel].filter(Boolean).join(' · ');
      }
      return String(v);
    }).join(', ');
  }
  if (typeof value === 'object') {
    if (value.url && value.name) return `${value.name} (${value.url})`;
    return JSON.stringify(value);
  }
  return String(value);
}

/** Answer keys that aren't already surfaced as name / email / phone. */
export function customFieldKeys(rows: Submission[]): string[] {
  const keys = new Map<string, number>();
  rows.forEach(s => {
    const fd = s.form_data || {};
    Object.keys(fd).forEach(k => {
      if (SYSTEM_KEYS.has(k) || INTERNAL_KEY_RE.test(k)) return;
      if (PHONE_RE.test(k) || EMAIL_RE.test(k)) return;
      // The labelled "Full Name" field duplicates fullName — hide it.
      if (NAME_RE.test(k) && formatValue(fd[k]).trim() === guestName(s)) return;
      keys.set(k, (keys.get(k) || 0) + 1);
    });
  });
  return [...keys.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
}

export function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase()).join('') || 'G';
}

/** Upper-case letters and digits only, so "061026-1103-487t" and "0610261103487T" are the same code. */
export const alnum = (v: string) => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

/**
 * Formats an Access ID with a mandatory hyphen before its last 3 characters whenever
 * the code is longer than 3 characters (e.g. 5 chars -> XX-XXX, 6 chars -> XXX-XXX).
 */
export function formatAccessCode(raw?: string | null): string {
  const clean = alnum(String(raw || '').trim());
  if (!clean) return '';
  if (clean.length <= 3) return clean;
  return `${clean.slice(0, -3)}-${clean.slice(-3)}`;
}

export function accessId(s: Submission): string {
  return s.ticket_code ? formatAccessCode(s.ticket_code) : s.id;
}

/** The part of an Access ID door staff read out and type: always the last 3 characters. */
export function codeTail(s: Submission): string {
  const code = s.ticket_code || s.id || '';
  if (!code) return '';
  return alnum(code).slice(-3);
}

/** The last four digits of the guest's WhatsApp / phone number, or '' if they gave none. */
export function phoneTail(s: Submission): string {
  return guestPhone(s).replace(/\D/g, '').slice(-4);
}

export interface GuestMatch {
  guest: Submission;
  /** What the typed text matched: the end of the Access ID, the end of the phone number, or the name. */
  via: 'code' | 'phone' | 'name';
}

/**
 * Finds guests from what door staff type quickly: the last 3 characters of the
 * Access ID (3-last-code policy), the last digits of the WhatsApp number, or part
 * of the name. Typing a full 4+ char Access ID (with or without dashes) also matches.
 * A guest registered twice appears once (the original).
 */
export function findGuestsByShortCode(rows: Submission[], query: string, limit = 8): GuestMatch[] {
  const text = String(query || '').trim();
  const key = alnum(text);
  if (key.length < 3) return [];
  const digitsOnly = /^\d+$/.test(key);
  const lower = text.toLowerCase();
  const order = { code: 0, phone: 1, name: 2 } as const;

  const found: GuestMatch[] = [];
  for (const guest of rows) {
    if (guest.duplicate_of) continue;
    let via: GuestMatch['via'] | null = null;
    const guestCode = alnum(guest.ticket_code || '');
    const codeMatch =
      key.length === 3
        ? guestCode.endsWith(key)
        : (guestCode.endsWith(key) || guestCode.startsWith(key) || guestCode === key);
    if (guestCode && codeMatch) via = 'code';
    else if (digitsOnly && guestPhone(guest).replace(/\D/g, '').endsWith(key)) via = 'phone';
    else if (/[a-z]/i.test(text) && guestName(guest).toLowerCase().includes(lower)) via = 'name';
    else if (guest.form_data && typeof guest.form_data === 'object') {
      const idVal = guest.form_data.ID || guest.form_data['Employee ID'] || guest.form_data.employee_id || guest.form_data.NIP || guest.form_data.NIK;
      if (idVal && alnum(String(idVal)).includes(key)) via = 'code';
    }
    if (via) found.push({ guest, via });
  }
  found.sort((a, b) =>
    order[a.via] - order[b.via] ||
    Number(Boolean(a.guest.checked_in_at)) - Number(Boolean(b.guest.checked_in_at)) ||
    guestName(a.guest).localeCompare(guestName(b.guest))
  );
  return found.slice(0, limit);
}

export function maskEmail(email: string): string {
  if (!email.includes('@')) return email;
  const [user, domain] = email.split('@');
  return `${user.slice(0, 2)}${'•'.repeat(Math.max(2, user.length - 2))}@${domain}`;
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function formatTime(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function formatShortDate(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

export function formatStayDuration(inIso?: string | null, outIso?: string | null): string {
  if (!inIso || !outIso) return '';
  const inMs = new Date(inIso).getTime();
  const outMs = new Date(outIso).getTime();
  if (isNaN(inMs) || isNaN(outMs) || outMs < inMs) return '';
  if (outMs - inMs < 5000) return 'Counter';
  const totalMins = Math.floor((outMs - inMs) / 60000);
  if (totalMins < 1) return '< 1m';
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours === 0) return `${mins}m`;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

/* ---------------- CSV export ---------------- */

function csvCell(value: string): string {
  const v = value ?? '';
  return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export interface CsvColumnSpec {
  key: string;
  label: string;
  getValue?: (s: Submission) => string;
}

export function buildCsv(
  rows: Submission[],
  extraColumns: Array<string | CsvColumnSpec>,
  campaignTitle: (pageId: string) => string
): string {
  const normalizedCols: CsvColumnSpec[] = extraColumns.map(c =>
    typeof c === 'string'
      ? { key: c, label: c.replace(/\*+$/g, '').trim() || c }
      : c
  );
  const hasQueue = rows.some(r => Number(r.queue_number) > 0);
  const hasVipCol = rows.some(isVipGuest);
  const header = [
    ...(hasQueue ? ['Queue No'] : []),
    'Access ID',
    'Full Name',
    ...(hasVipCol ? ['Line / Tier'] : []),
    'Email',
    'WhatsApp / Phone',
    'Campaign',
    'Status',
    'Checked In At',
    'Checked Out At',
    'Stay Duration',
    ...normalizedCols.map(c => c.label),
    'Submitted At'
  ];
  const lines = rows.map(s => [
    ...(hasQueue ? [s.queue_number ? `#${s.queue_number}` : ''] : []),
    accessId(s),
    guestName(s),
    ...(hasVipCol ? [guestLineLabel(s)] : []),
    guestEmail(s),
    guestPhone(s),
    campaignTitle(s.page_id),
    statusLabel(s.status),
    s.checked_in_at ? new Date(s.checked_in_at).toISOString() : '',
    s.checked_out_at ? new Date(s.checked_out_at).toISOString() : '',
    formatStayDuration(s.checked_in_at, s.checked_out_at),
    ...normalizedCols.map(col => {
      if (col.getValue) return col.getValue(s);
      const v = s.form_data?.[col.key];
      if (v !== undefined && v !== null && String(v).trim()) {
        const f = formatValue(v);
        if (f && f !== '—' && !f.includes('Single Day Admission')) return f;
      }
      const isLegacyAtmos = s.page_id === 'proj-1792652006255' || String(s.brand_slug || '').toLowerCase() === 'atmos';
      if (isLegacyAtmos && /multiplechoice|book\s*your\s*spot|spot|session/i.test(col.key)) {
        return '5K RUN + RAFFLE ENTRIES';
      }
      return formatValue(v);
    }),
    new Date(s.created_at).toISOString()
  ].map(v => csvCell(String(v))).join(','));
  // BOM so Excel opens UTF-8 names correctly
  return '\uFEFF' + [header.map(csvCell).join(','), ...lines].join('\r\n');
}

export function downloadText(filename: string, content: string, mime = 'text/csv;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------------- API ---------------- */

export async function fetchSubmissions(pageIds: string[] | null): Promise<Submission[]> {
  const qs = pageIds && pageIds.length ? `?page_ids=${encodeURIComponent(pageIds.join(','))}` : '';
  const json = await apiJson<{ success: boolean; data: Submission[] }>(`/api/submissions${qs}`, {
    cache: 'no-store'
  });
  return Array.isArray(json?.data) ? json.data : [];
}

export async function patchSubmission(
  id: string,
  body: { status?: string; queue_status?: string; checked_in?: boolean; checked_out?: boolean; operator?: string; force?: boolean; force_notify?: boolean }
): Promise<Submission | null> {
  const json = await apiJson<{ success: boolean; data: Submission }>(`/api/submissions/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return json?.data || null;
}

export async function bulkSetStatus(ids: string[], status: GuestStatus, force = false): Promise<Submission[]> {
  const json = await apiJson<{ success: boolean; data: Submission[] }>('/api/submissions/bulk-status', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(force ? { ids, status, force: true } : { ids, status })
  });
  return json?.data || [];
}

/** Returns the ids the server actually removed (it skips entries outside this account's campaigns). */
export async function bulkDelete(ids: string[]): Promise<string[]> {
  const json = await apiJson<{ success: boolean; ids?: string[] }>('/api/submissions/bulk-delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids })
  });
  return Array.isArray(json?.ids) ? json.ids : ids;
}

export type CheckInResult =
  | 'admitted'
  | 'redeemed'
  | 'already'
  | 'invalid'
  | 'ambiguous'
  | 'checked_out'
  | 'capacity_exceeded'
  | 'wrong_date'
  | 'wrong_day'
  | 'too_early'
  | 'slot_expired'
  | 'slot_already_used';

/** Formats today's date into ISO, full British English, and short formats for strict date matching. */
export function getTodayDateStrings(refDate: Date = new Date()): {
  iso: string;
  formatted: string;
  formattedShort: string;
} {
  const year = refDate.getFullYear();
  const month = refDate.getMonth();
  const date = refDate.getDate();
  const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const monthsShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return {
    iso,
    formatted: `${date} ${months[month]} ${year}`,
    formattedShort: `${date} ${monthsShort[month]} ${year}`
  };
}

function stringifyDateField(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  if (typeof raw === 'string' || typeof raw === 'number') return String(raw).trim();
  if (Array.isArray(raw)) {
    const parts = raw.map(stringifyDateField).filter(Boolean);
    return parts.join(' · ').trim();
  }
  if (typeof raw === 'object') {
    const o = raw as Record<string, unknown>;
    const pieces = [o.sublabel, o.date, o.label, o.value, o.name]
      .map(v => (typeof v === 'string' || typeof v === 'number' ? String(v).trim() : ''))
      .filter(Boolean);
    return Array.from(new Set(pieces)).join(' · ').trim();
  }
  return '';
}

function looksLikeExplicitCalendarDate(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  if (/\b\d{4}-\d{1,2}-\d{1,2}\b/.test(t)) return true;
  if (/\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/.test(t)) return true;
  if (/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/i.test(t) && /\b\d{1,2}\b/.test(t)) return true;
  const parsed = new Date(t);
  return !isNaN(parsed.getTime()) && /\d/.test(t);
}

/** Extracts the target event date assigned to a guest submission. */
export function extractSubmissionDate(r: Submission): string {
  // Booked time slots are the real validity; event_date only records the day the guest registered.
  const slotDates = extractBookedTimeSlotDates(r);
  if (slotDates.length > 0) {
    return slotDates.map(d => getTodayDateStrings(new Date(`${d}T00:00:00`)).formattedShort).join(', ');
  }

  const fd = r.form_data || {};
  const candidates = [
    fd.event_iso_date,
    fd.event_date,
    fd.eventDate,
    fd['Event Date'],
    fd['Date'],
    fd['Access Valid For']
  ];
  for (const c of candidates) {
    const text = stringifyDateField(c);
    if (text && looksLikeExplicitCalendarDate(text)) return text;
  }

  if (Array.isArray(fd.selected_sessions) && fd.selected_sessions.length > 0) {
    for (const s of fd.selected_sessions) {
      const sub = stringifyDateField(s);
      if (sub && looksLikeExplicitCalendarDate(sub)) return sub;
    }
  }

  if (r.created_at) {
    const created = new Date(r.created_at);
    if (!isNaN(created.getTime())) {
      const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      return `${created.getDate()} ${months[created.getMonth()]} ${created.getFullYear()}`;
    }
  }
  return '';
}

/** Verifies whether a submission is explicitly stamped or registered for 'today'. */
export function isSubmissionForToday(r: Submission, refDate: Date = new Date()): boolean {
  const { iso, formatted, formattedShort } = getTodayDateStrings(refDate);
  const fd = r.form_data || {};

  // 0. Booked time slots decide on their own: any slot today is valid today, whatever day the guest registered.
  const slotDates = extractBookedTimeSlotDates(r);
  if (slotDates.length > 0) return slotDates.includes(iso);

  // 1. Check exact event_iso_date (YYYY-MM-DD)
  const isoDate = stringifyDateField(fd.event_iso_date);
  if (isoDate && looksLikeExplicitCalendarDate(isoDate)) {
    return isoDate === iso;
  }

  // 2. Check explicit event_date or aliases (only when the field actually carries a calendar date;
  //    non-date strings/objects like disclaimer checkboxes fall through to created_at cleanly).
  const dateCandidates = [
    fd.event_date,
    fd.eventDate,
    fd['Event Date'],
    fd['Date'],
    fd['Access Valid For']
  ];
  for (const cand of dateCandidates) {
    const rawDate = stringifyDateField(cand);
    if (!rawDate || !looksLikeExplicitCalendarDate(rawDate)) continue;
    const lower = rawDate.toLowerCase();
    if (lower.includes(formatted.toLowerCase()) || lower.includes(formattedShort.toLowerCase()) || lower.includes(iso.toLowerCase())) {
      return true;
    }
    const d = new Date(rawDate);
    if (!isNaN(d.getTime())) {
      return d.getFullYear() === refDate.getFullYear() &&
        d.getMonth() === refDate.getMonth() &&
        d.getDate() === refDate.getDate();
    }
    return false;
  }

  // 3. Check selected_sessions (only date-bearing sessions)
  if (Array.isArray(fd.selected_sessions) && fd.selected_sessions.length > 0) {
    for (const s of fd.selected_sessions) {
      const sub = stringifyDateField(s);
      if (!sub || !looksLikeExplicitCalendarDate(sub)) continue;
      const lower = sub.toLowerCase();
      if (lower.includes(formatted.toLowerCase()) || lower.includes(formattedShort.toLowerCase()) || lower.includes(iso.toLowerCase())) {
        return true;
      }
      const d = new Date(sub);
      if (!isNaN(d.getTime())) {
        return d.getFullYear() === refDate.getFullYear() &&
          d.getMonth() === refDate.getMonth() &&
          d.getDate() === refDate.getDate();
      }
      return false;
    }
  }

  // 4. Fallback to registration created_at calendar date
  if (r.created_at) {
    const created = new Date(r.created_at);
    if (!isNaN(created.getTime())) {
      return created.getFullYear() === refDate.getFullYear() &&
        created.getMonth() === refDate.getMonth() &&
        created.getDate() === refDate.getDate();
    }
  }

  return true;
}

export function isGuestInside(g: Submission): boolean {
  if (!g.checked_in_at) return false;
  if (!g.checked_out_at) return true;
  return new Date(g.checked_out_at).getTime() < new Date(g.checked_in_at).getTime();
}

export function isGuestCheckedOut(g: Submission): boolean {
  if (!g.checked_out_at) return false;
  if (!g.checked_in_at) return true;
  return new Date(g.checked_out_at).getTime() >= new Date(g.checked_in_at).getTime();
}

export function totalInsideGuests(rows: Submission[]): number {
  return rows.reduce((total, g) => {
    if (isGuestInside(g) && !g.duplicate_of) {
      return total + (Number(g.party_size) || 1);
    }
    return total;
  }, 0);
}

export async function checkInCode(code: string, pageIds: string[] | null, mode: 'in' | 'out', operator: string, partySize?: number): Promise<{ result: CheckInResult; counterRedeem?: boolean; slotMeta?: any; data?: Submission; currentCalledNumber?: number; error?: string }> {
  return apiJson('/api/submissions/check-in', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, page_ids: pageIds || undefined, mode, operator, party_size: partySize })
  });
}

export interface WhatsAppDeviceInfo {
  platform?: string;
  battery?: number;
  pushName?: string;
}

/** Normalizes any international or Indonesian phone format to strict E.164 digits without leading zeros */
export function normalizeWhatsAppNumber(raw: string, defaultCountry = '62'): string {
  if (!raw) return '';
  let digits = String(raw).replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) digits = digits.slice(1);
  digits = digits.replace(/\D/g, '');
  if (!digits) return '';

  // Local Indonesian format e.g. 0812... -> 62812...
  if (digits.startsWith('0')) {
    digits = defaultCountry + digits.slice(1);
  }
  // Missing country code e.g. 8123456789 (9 to 13 digits) -> 628123456789
  else if (digits.startsWith('8') && digits.length >= 9 && digits.length <= 13) {
    digits = defaultCountry + digits;
  }
  return digits;
}

/** Formats clean digits into an international display string e.g. +62 812-3456-7890 */
export function formatWhatsAppDisplay(raw: string): string {
  const norm = normalizeWhatsAppNumber(raw);
  if (!norm) return '';
  if (norm.startsWith('62') && norm.length >= 10) {
    const rest = norm.slice(2);
    const p1 = rest.slice(0, 3);
    const p2 = rest.slice(3, 7);
    const p3 = rest.slice(7);
    return `+62 ${p1}-${p2}${p3 ? `-${p3}` : ''}`;
  }
  return `+${norm}`;
}

export interface WhatsAppConnection {
  connected: boolean;
  phoneNumber?: string;
  formattedNumber?: string;
  sessionName?: string;
  provider?: 'direct_sender' | 'fonnte' | 'wablas' | 'custom_gateway' | 'linked_device' | 'pairing_code';
  gatewayUrl?: string;
  apiToken?: string;
  linkedAt?: string;
  deviceInfo?: WhatsAppDeviceInfo;
}

export interface WhatsAppLogEntry {
  id: string;
  pageId?: string;
  phone: string;
  text: string;
  event: string;
  status: 'sent' | 'delivered' | 'failed';
  error?: string;
  timestamp: string;
}

export interface WaLinkSessionData {
  qrString: string;
  pairingCode: string;
  cleanPhone?: string;
  formattedDisplay?: string;
  directLink?: string;
  expiresInSeconds: number;
  generatedAt: string;
}

export interface EmailTemplateConfig {
  enabled?: boolean;
  subject: string;
  heading: string;
  body: string;
  footer?: string;
  bannerUrl?: string;
  includeLiveTrackingButton?: boolean;
  liveTrackingButtonLabel?: string;
}

export interface NotificationTriggerRule {
  enabled: boolean;
  email: boolean;
  wa: boolean;
  attachPdf?: boolean;
}

export interface CampaignRulesConfig {
  window: {
    enabled: boolean;
    paused?: boolean;
    pausedTitle?: string;
    pausedMessage?: string;
    pausedDisplay?: 'bottom_sheet' | 'centered_modal' | 'inline_alert';
    openAt: string;
    closeAt: string;
    beforeOpenTitle?: string;
    beforeOpenMessage: string;
    afterCloseTitle?: string;
    afterCloseMessage: string;
  };
  duplicateGuard: {
    enabled: boolean;
    matchBy: 'email' | 'phone' | 'both';
    onDuplicate: 'return_existing' | 'block';
  };
  accessGate: {
    enabled: boolean;
    mode: 'passcode' | 'email_domain' | 'allowlist';
    passcode: string;
    allowedDomains: string;
    allowlistMatchBy?: 'phone' | 'email' | 'name' | 'any';
    allowlistAutoFill?: boolean;
    allowlistNotFoundTitle?: string;
    allowlistNotFoundMessage?: string;
  };
  approval: {
    enabled: boolean;
    dispatchMode: 'confirm' | 'auto';
    sendDeclinedEmail: boolean;
  };
  capacity: {
    enabled: boolean;
    limitMode: 'overall' | 'per_day' | 'per_option';
    maxRegistrations: number;
    countUnit: 'entries' | 'pax';
    whenFull: 'stop' | 'waitlist';
    waitlistCap: number;
    waitlistPromotion: 'manual' | 'auto';
  };
  door: {
    venueCapEnabled: boolean;
    maxInside: number;
    countBy: 'passes' | 'pax';
    scanMode: 'single' | 'reentry' | 'daily';
    doorFlowMode?: 'separate' | 'counter_redeem' | 'smart_single' | 'service_dropoff' | 'service_line';
    engravingStations?: number;
    strictEventDate: boolean;
    strictTimeSlot?: boolean;
    slotEarlyGraceMinutes?: number;
    slotAllowLateUntilEnd?: boolean;
    strictStatus: boolean;
    doorHoursEnabled: boolean;
    doorOpenTime: string;
    doorCloseTime: string;
  };
  queue: {
    enabled: boolean;
    numberingMode: 'continuous' | 'daily_reset';
    maxPartySize: number;
    notifyThreshold: number;
    skippedTolerance: number;
    allowSelfRequeue: boolean;
    autoAdvanceOnScan: boolean;
  };
  notifications: {
    triggers: {
      pass: NotificationTriggerRule;
      applicationReceived: NotificationTriggerRule;
      approved: NotificationTriggerRule;
      declined: NotificationTriggerRule;
      waitlist: NotificationTriggerRule;
      promoted: NotificationTriggerRule;
      approaching: NotificationTriggerRule;
      ready: NotificationTriggerRule;
      pickupReady?: NotificationTriggerRule;
      expired: NotificationTriggerRule;
    };
    reminder: {
      enabled: boolean;
      hoursBefore: number;
      eventStartAt: string;
      email: boolean;
      wa: boolean;
      attachPdf: boolean;
      lastSentAt?: string;
    };
  };
}

export function createDefaultCampaignRules(): CampaignRulesConfig {
  return {
    window: {
      enabled: false,
      paused: false,
      pausedTitle: 'Registration Paused',
      pausedMessage: 'Registration is temporarily paused. Existing passes remain active.',
      pausedDisplay: 'bottom_sheet',
      openAt: '',
      closeAt: '',
      beforeOpenTitle: 'Opening Soon',
      beforeOpenMessage: 'Registration has not opened yet. Check back soon.',
      afterCloseTitle: 'Registration Closed',
      afterCloseMessage: 'Registration for this campaign is now closed.'
    },
    duplicateGuard: {
      enabled: true,
      matchBy: 'both',
      onDuplicate: 'return_existing'
    },
    accessGate: {
      enabled: false,
      mode: 'passcode',
      passcode: '',
      allowedDomains: '',
      allowlistMatchBy: 'phone',
      allowlistAutoFill: false,
      allowlistNotFoundTitle: 'Not on Invited List',
      allowlistNotFoundMessage: 'Sorry, your details were not found on our invited guest list.'
    },
    approval: {
      enabled: false,
      dispatchMode: 'confirm',
      sendDeclinedEmail: false
    },
    capacity: {
      enabled: false,
      limitMode: 'overall',
      maxRegistrations: 200,
      countUnit: 'entries',
      whenFull: 'waitlist',
      waitlistCap: 0,
      waitlistPromotion: 'manual'
    },
    door: {
      venueCapEnabled: false,
      maxInside: 50,
      countBy: 'pax',
      scanMode: 'reentry',
      doorFlowMode: 'separate',
      engravingStations: 1,
      strictEventDate: false,
      strictTimeSlot: true,
      slotEarlyGraceMinutes: 30,
      slotAllowLateUntilEnd: true,
      strictStatus: false,
      doorHoursEnabled: false,
      doorOpenTime: '10:00',
      doorCloseTime: '22:00'
    },
    queue: {
      enabled: false,
      numberingMode: 'daily_reset',
      maxPartySize: 4,
      notifyThreshold: 10,
      skippedTolerance: 5,
      allowSelfRequeue: true,
      autoAdvanceOnScan: true
    },
    notifications: {
      triggers: {
        pass: { enabled: true, email: true, wa: false, attachPdf: true },
        applicationReceived: { enabled: true, email: true, wa: false },
        approved: { enabled: true, email: true, wa: true, attachPdf: true },
        declined: { enabled: false, email: true, wa: false },
        waitlist: { enabled: true, email: true, wa: false },
        promoted: { enabled: true, email: true, wa: true, attachPdf: true },
        approaching: { enabled: true, email: false, wa: true },
        ready: { enabled: true, email: true, wa: true },
        pickupReady: { enabled: true, email: true, wa: true },
        expired: { enabled: true, email: false, wa: true }
      },
      reminder: {
        enabled: false,
        hoursBefore: 24,
        eventStartAt: '',
        email: true,
        wa: false,
        attachPdf: true
      }
    }
  };
}

export function mergeFrontendCampaignRules(
  stored?: Partial<CampaignRulesConfig>,
  legacy?: {
    requireApproval?: boolean;
    maxCapacity?: number;
    notifyThreshold?: number;
    skippedTolerance?: number;
    hasLiveQueue?: boolean;
  }
): CampaignRulesConfig {
  const def = createDefaultCampaignRules();
  const src = stored || {};
  const tSrc = src.notifications?.triggers || ({} as Partial<CampaignRulesConfig['notifications']['triggers']>);
  return {
    window: { ...def.window, ...(src.window || {}) },
    duplicateGuard: { ...def.duplicateGuard, ...(src.duplicateGuard || {}) },
    accessGate: { ...def.accessGate, ...(src.accessGate || {}) },
    approval: {
      ...def.approval,
      ...(src.approval || {}),
      enabled: src.approval?.enabled !== undefined ? Boolean(src.approval.enabled) : Boolean(legacy?.requireApproval)
    },
    capacity: { ...def.capacity, ...(src.capacity || {}) },
    door: {
      ...def.door,
      ...(src.door || {}),
      maxInside: src.door?.maxInside !== undefined ? Number(src.door.maxInside) || 50 : (legacy?.maxCapacity ?? def.door.maxInside),
      engravingStations: Math.max(1, Math.min(6, Math.round(Number(src.door?.engravingStations) || 1)))
    },
    queue: {
      ...def.queue,
      ...(src.queue || {}),
      enabled: src.queue?.enabled !== undefined ? Boolean(src.queue.enabled) : Boolean(legacy?.hasLiveQueue),
      notifyThreshold: src.queue?.notifyThreshold !== undefined ? Number(src.queue.notifyThreshold) : (legacy?.notifyThreshold ?? def.queue.notifyThreshold),
      skippedTolerance: src.queue?.skippedTolerance !== undefined ? Number(src.queue.skippedTolerance) : (legacy?.skippedTolerance ?? def.queue.skippedTolerance)
    },
    notifications: {
      triggers: {
        pass: { ...def.notifications.triggers.pass, ...(tSrc.pass || {}) },
        applicationReceived: { ...def.notifications.triggers.applicationReceived, ...(tSrc.applicationReceived || {}) },
        approved: { ...def.notifications.triggers.approved, ...(tSrc.approved || {}) },
        declined: { ...def.notifications.triggers.declined, ...(tSrc.declined || {}) },
        waitlist: { ...def.notifications.triggers.waitlist, ...(tSrc.waitlist || {}) },
        promoted: { ...def.notifications.triggers.promoted, ...(tSrc.promoted || {}) },
        approaching: { ...def.notifications.triggers.approaching, ...(tSrc.approaching || {}) },
        ready: { ...def.notifications.triggers.ready, ...(tSrc.ready || {}) },
        expired: { ...def.notifications.triggers.expired, ...(tSrc.expired || {}) }
      },
      reminder: { ...def.notifications.reminder, ...(src.notifications?.reminder || {}) }
    }
  };
}

export interface ServiceStationStatusInfo {
  id: string;
  label: string;
  paused: boolean;
}

export interface QueueSettingsData {
  enabled: boolean;
  requireApproval?: boolean;
  waEnabled: boolean;
  emailNotificationEnabled?: boolean;
  activeWaStage?: 'ready' | 'welcome' | 'approaching' | 'expired' | 'approved' | 'reminder';
  maxCapacity: number;
  engravingStations?: number;
  pausedStations?: string[];
  serviceStations?: ServiceStationStatusInfo[];
  notifyThreshold: number;
  skippedTolerance: number;
  currentCalledNumber: number;
  waConnection?: WhatsAppConnection;
  waTemplates: Record<string, string>;
  emailTemplates?: {
    applicationReceived?: EmailTemplateConfig;
    pass?: EmailTemplateConfig;
    ready?: EmailTemplateConfig;
    declined?: EmailTemplateConfig;
    waitlist?: EmailTemplateConfig;
    promoted?: EmailTemplateConfig;
    reminder?: EmailTemplateConfig;
  };
  rules?: CampaignRulesConfig;
  stages?: any[];
}

export async function sendEventRemindersApi(pageId: string): Promise<{ sent: number; skipped: number; total: number; sentAt: string } | null> {
  const json = await apiJson<{ success: boolean; sent: number; skipped: number; total: number; sentAt: string }>('/api/submissions/send-reminders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ page_id: pageId })
  });
  return json ? { sent: json.sent, skipped: json.skipped, total: json.total, sentAt: json.sentAt } : null;
}

/* ---------- Invited Guest Allowlist API ---------- */
export interface AllowlistEntry {
  id: string;
  page_id: string;
  full_name: string;
  email: string;
  phone: string;
  phone_key: string;
  email_key: string;
  name_key: string;
  note?: string;
  extra_fields?: Record<string, string>;
  claimed_at?: string | null;
  submission_id?: string | null;
  created_at: string;
}

export interface AllowlistStats {
  total: number;
  claimed: number;
}

export interface VerificationConfirmationField {
  key: string;
  label: string;
  value: string;
}

export interface AllowlistCellChange {
  field: string;
  from: string;
  to: string;
}

export interface AllowlistDiffUpdatedItem {
  id: string;
  displayName: string;
  identifier: string;
  claimed: boolean;
  changes: AllowlistCellChange[];
}

export interface AllowlistDiffSimpleItem {
  id: string;
  displayName: string;
  identifier: string;
  claimed: boolean;
}

export interface AllowlistSyncPreview {
  existingTotal: number;
  incomingTotal: number;
  resultingTotal: number;
  addedCount: number;
  updatedCount: number;
  realUpdatedCount?: number;
  removedCount: number;
  keptClaimedCount: number;
  removedClaimedCount: number;
  unchangedCount: number;
  existingColumns?: string[];
  addedColumns: string[];
  removedColumns: string[];
  addedSamples: AllowlistDiffSimpleItem[];
  updatedSamples: AllowlistDiffUpdatedItem[];
  removedSamples: AllowlistDiffSimpleItem[];
}

export interface AllowlistRevisionSummary {
  addedCount: number;
  updatedCount: number;
  removedCount: number;
  unchangedCount: number;
  addedColumns: string[];
  removedColumns: string[];
  mode?: 'sync' | 'merge' | 'import' | 'rollback';
  rolledBackToVersion?: number;
}

export interface AllowlistRevisionMeta {
  id: string;
  page_id: string;
  version_number: number;
  action: 'import' | 'update' | 'rollback' | 'snapshot';
  file_name: string;
  created_by: string;
  row_count: number;
  summary: AllowlistRevisionSummary;
  created_at: string;
}

export async function fetchAllowlistApi(pageId: string): Promise<{
  entries: AllowlistEntry[];
  columns: string[];
  revisions: AllowlistRevisionMeta[];
  stats: AllowlistStats;
}> {
  const json = await apiJson<{
    success: boolean;
    data: AllowlistEntry[];
    columns?: string[];
    revisions?: AllowlistRevisionMeta[];
    stats: AllowlistStats;
  }>(
    `/api/submissions/allowlist?page_id=${encodeURIComponent(pageId)}`
  );
  return {
    entries: Array.isArray(json?.data) ? json.data : [],
    columns: Array.isArray(json?.columns) ? json.columns : [],
    revisions: Array.isArray(json?.revisions) ? json.revisions : [],
    stats: json?.stats || { total: 0, claimed: 0 }
  };
}

export async function previewAllowlistSyncApi(
  pageId: string,
  entries: Array<{ full_name?: string; email?: string; phone?: string; note?: string; extra_fields?: Record<string, string> }>,
  options: { mode?: 'sync' | 'merge'; keepClaimedOnRemove?: boolean } = {}
): Promise<AllowlistSyncPreview | null> {
  const json = await apiJson<{ success: boolean; preview: AllowlistSyncPreview }>(
    '/api/submissions/allowlist/sync-preview',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        page_id: pageId,
        entries,
        mode: options.mode || 'sync',
        keep_claimed_on_remove: options.keepClaimedOnRemove !== false
      })
    }
  );
  return json?.preview || null;
}

export async function applyAllowlistSyncApi(
  pageId: string,
  entries: Array<{ full_name?: string; email?: string; phone?: string; note?: string; extra_fields?: Record<string, string> }>,
  options: { mode?: 'sync' | 'merge'; keepClaimedOnRemove?: boolean; fileName?: string } = {}
): Promise<{
  preview: AllowlistSyncPreview | null;
  entries: AllowlistEntry[];
  columns: string[];
  revisions: AllowlistRevisionMeta[];
  stats: AllowlistStats;
}> {
  const json = await apiJson<{
    success: boolean;
    preview?: AllowlistSyncPreview;
    data: AllowlistEntry[];
    columns?: string[];
    revisions?: AllowlistRevisionMeta[];
    stats: AllowlistStats;
  }>('/api/submissions/allowlist/sync-apply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      page_id: pageId,
      entries,
      mode: options.mode || 'sync',
      keep_claimed_on_remove: options.keepClaimedOnRemove !== false,
      file_name: options.fileName || 'Uploaded Spreadsheet'
    })
  });
  return {
    preview: json?.preview || null,
    entries: Array.isArray(json?.data) ? json.data : [],
    columns: Array.isArray(json?.columns) ? json.columns : [],
    revisions: Array.isArray(json?.revisions) ? json.revisions : [],
    stats: json?.stats || { total: 0, claimed: 0 }
  };
}

export async function rollbackAllowlistRevisionApi(
  pageId: string,
  revisionId: string
): Promise<{
  restoredVersion: number;
  entries: AllowlistEntry[];
  columns: string[];
  revisions: AllowlistRevisionMeta[];
  stats: AllowlistStats;
}> {
  const json = await apiJson<{
    success: boolean;
    restoredVersion: number;
    data: AllowlistEntry[];
    columns?: string[];
    revisions?: AllowlistRevisionMeta[];
    stats: AllowlistStats;
  }>('/api/submissions/allowlist/rollback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ page_id: pageId, revision_id: revisionId })
  });
  return {
    restoredVersion: json?.restoredVersion || 1,
    entries: Array.isArray(json?.data) ? json.data : [],
    columns: Array.isArray(json?.columns) ? json.columns : [],
    revisions: Array.isArray(json?.revisions) ? json.revisions : [],
    stats: json?.stats || { total: 0, claimed: 0 }
  };
}

export async function importAllowlistApi(
  pageId: string,
  entries: Array<{ full_name?: string; email?: string; phone?: string; note?: string; extra_fields?: Record<string, string> }>,
  mode: 'append' | 'replace' = 'append'
): Promise<{ imported: number; skipped: number; entries: AllowlistEntry[]; columns: string[]; stats: AllowlistStats }> {
  const json = await apiJson<{
    success: boolean;
    imported: number;
    skipped: number;
    data: AllowlistEntry[];
    columns?: string[];
    stats: AllowlistStats;
  }>('/api/submissions/allowlist/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ page_id: pageId, entries, mode })
  });
  return {
    imported: json?.imported || 0,
    skipped: json?.skipped || 0,
    entries: Array.isArray(json?.data) ? json.data : [],
    columns: Array.isArray(json?.columns) ? json.columns : [],
    stats: json?.stats || { total: 0, claimed: 0 }
  };
}

export async function addAllowlistEntryApi(
  pageId: string,
  entry: { full_name?: string; email?: string; phone?: string; note?: string; extra_fields?: Record<string, string> }
): Promise<{ imported: number; entries: AllowlistEntry[]; columns: string[]; stats: AllowlistStats }> {
  const json = await apiJson<{ success: boolean; imported: number; data: AllowlistEntry[]; columns?: string[]; stats: AllowlistStats }>(
    '/api/submissions/allowlist',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page_id: pageId, ...entry })
    }
  );
  return {
    imported: json?.imported || 0,
    entries: Array.isArray(json?.data) ? json.data : [],
    columns: Array.isArray(json?.columns) ? json.columns : [],
    stats: json?.stats || { total: 0, claimed: 0 }
  };
}

export async function deleteAllowlistEntriesApi(
  pageId: string,
  ids: string[]
): Promise<{ deleted: number; entries: AllowlistEntry[]; columns: string[]; stats: AllowlistStats }> {
  const json = await apiJson<{ success: boolean; deleted: number; data: AllowlistEntry[]; columns?: string[]; stats: AllowlistStats }>(
    '/api/submissions/allowlist/delete',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page_id: pageId, ids })
    }
  );
  return {
    deleted: json?.deleted || 0,
    entries: Array.isArray(json?.data) ? json.data : [],
    columns: Array.isArray(json?.columns) ? json.columns : [],
    stats: json?.stats || { total: 0, claimed: 0 }
  };
}

export async function verifyPublicAccessApi(
  pageId: string,
  value: string,
  field?: 'phone' | 'email' | 'name' | 'any' | 'custom',
  customColumn?: string,
  useFallback?: boolean
): Promise<{
  ok: boolean;
  verification_token?: string;
  already_claimed?: boolean;
  confirmation_fields?: VerificationConfirmationField[];
  matched?: { fullName: string; email: string; phone: string; note: string; extraFields?: Record<string, string> };
  title?: string;
  error?: string;
}> {
  const token = getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch('/api/submissions/verify-access', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      page_id: pageId,
      value,
      field,
      ...(customColumn ? { custom_column: customColumn } : {}),
      ...(useFallback ? { use_fallback: true } : {})
    })
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.verified) {
    return {
      ok: false,
      title: json?.title || 'Not on Invited List',
      error: json?.error || 'Sorry, your details were not found on our invited guest list.'
    };
  }
  return {
    ok: true,
    verification_token: json.verification_token,
    already_claimed: Boolean(json.already_claimed),
    confirmation_fields: Array.isArray(json.confirmation_fields) ? json.confirmation_fields : [],
    matched: json.matched
  };
}

export async function fetchQueueSettings(pageId: string): Promise<QueueSettingsData | null> {
  const json = await apiJson<{ success: boolean; data: QueueSettingsData }>(`/api/submissions/queue-settings?page_id=${encodeURIComponent(pageId)}`, {
    cache: 'no-store'
  });
  return json?.data || null;
}

export async function setScannerStationStatusApi(
  pageId: string,
  paused: boolean,
  stationId?: string
): Promise<{ paused: boolean; pausedStations: string[]; serviceStations: ServiceStationStatusInfo[]; activeCount: number; reassigned: number } | null> {
  const json = await apiJson<{
    success: boolean;
    paused: boolean;
    pausedStations: string[];
    serviceStations: ServiceStationStatusInfo[];
    activeCount: number;
    reassigned: number;
  }>('/api/submissions/station-status', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ page_id: pageId, paused, ...(stationId ? { station_id: stationId } : {}) })
  });
  return json || null;
}

export async function reassignOrderStationApi(
  submissionId: string,
  stationId: string | null
): Promise<Submission | null> {
  const json = await apiJson<{ success: boolean; data: Submission }>('/api/submissions/reassign-station', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ submission_id: submissionId, station_id: stationId })
  });
  return json?.data || null;
}

export interface PublicGuestQueueStatus {
  queue_status: 'waiting' | 'called' | 'admitted' | 'engraving' | 'ready_pickup' | 'completed' | 'expired' | string;
  checked_in_at: string | null;
  checked_out_at: string | null;
  queue_number: number;
  party_size: number;
  serviceNowServing?: number;
  serviceAheadCount?: number;
}

/** Public (no sign-in): the number currently being served (and optionally this guest's live drop-off/pickup status). */
export async function fetchPublicQueueNow(
  pageId: string,
  code?: string
): Promise<{
  currentCalledNumber: number;
  skippedTolerance: number;
  doorFlowMode?: string;
  guestStatus?: PublicGuestQueueStatus | null;
} | null> {
  try {
    const qs = code ? `?code=${encodeURIComponent(code)}` : '';
    const res = await fetch(`/api/submissions/queue-now/${encodeURIComponent(pageId)}${qs}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data || null;
  } catch {
    return null;
  }
}

/** Public (no sign-in): Customer self-triggers Now Engraving (on opening Order Modal) or Engraving Complete (on Slide Done) in Engraving Line mode. */
export async function selfEngravingStage(
  code: string,
  action: 'start' | 'complete',
  pageId?: string
): Promise<{
  queue_status: string;
  checked_in_at: string | null;
  checked_out_at: string | null;
  queue_number: number;
} | null> {
  const res = await fetch('/api/submissions/self-engraving-stage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, action, page_id: pageId || undefined })
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new Error(json?.error || 'Could not update engraving status.');
  }
  return json.data || null;
}

export async function saveQueueSettingsApi(pageId: string, settings: Partial<QueueSettingsData>): Promise<QueueSettingsData | null> {
  const json = await apiJson<{ success: boolean; data: QueueSettingsData }>('/api/submissions/queue-settings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ page_id: pageId, settings })
  });
  return json?.data || null;
}

export async function callNextQueue(pageId: string, calledNumber: number): Promise<{ calledNumber: number; approachingCount: number; expiredCount: number } | null> {
  const json = await apiJson<{ success: boolean; data: any }>('/api/submissions/call-next', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ page_id: pageId, called_number: calledNumber })
  });
  return json?.data || null;
}

export async function callBatchQueue(pageId: string, spots: number): Promise<{ calledGuests: any[]; calledCount: number; newCalledNumber: number; approachingCount: number; expiredCount: number } | null> {
  const json = await apiJson<{ success: boolean; data: any }>('/api/submissions/call-batch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ page_id: pageId, spots })
  });
  return json?.data || null;
}

export async function fetchWaLinkSession(pageId: string, phone?: string): Promise<WaLinkSessionData | null> {
  const q = new URLSearchParams({ page_id: pageId });
  if (phone) q.set('phone', phone);
  const json = await apiJson<{ success: boolean; data: WaLinkSessionData }>(`/api/submissions/wa-link-session?${q.toString()}`);
  return json?.data || null;
}

export interface WaDeviceStatus {
  pageId?: string;
  status: 'disconnected' | 'connecting' | 'qr_ready' | 'connected' | 'rejected_mismatch' | 'saved_offline';
  connected: boolean;
  phone?: string | null;
  qr?: string | null;
  pairingCode?: string | null;
  error?: string | null;
  lastUpdated?: string;
}

export async function fetchWaStatusApi(pageId: string): Promise<WaDeviceStatus> {
  const json = await apiJson<{ success: boolean } & WaDeviceStatus>(`/api/whatsapp/${encodeURIComponent(pageId)}/status`);
  return {
    status: json?.status || 'disconnected',
    connected: Boolean(json?.connected),
    phone: json?.phone || null,
    qr: json?.qr || null,
    pairingCode: json?.pairingCode || null,
    error: json?.error || null,
    lastUpdated: json?.lastUpdated
  };
}

export async function connectWaDeviceApi(pageId: string, expectedPhone?: string): Promise<WaDeviceStatus> {
  const json = await apiJson<{ success: boolean } & WaDeviceStatus>(`/api/whatsapp/${encodeURIComponent(pageId)}/connect`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ expectedPhone })
  });
  return {
    status: json?.status || 'connecting',
    connected: Boolean(json?.connected),
    phone: json?.phone || null,
    qr: json?.qr || null,
    pairingCode: json?.pairingCode || null,
    error: json?.error || null,
    lastUpdated: json?.lastUpdated
  };
}

export async function disconnectWaDeviceApi(pageId: string): Promise<boolean> {
  const json = await apiJson<{ success: boolean }>(`/api/whatsapp/${encodeURIComponent(pageId)}/disconnect`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  return Boolean(json?.success);
}

export async function confirmWaLinkApi(
  pageId: string,
  payload: { phoneNumber: string; sessionName?: string; provider?: string; gatewayUrl?: string; apiToken?: string }
): Promise<WhatsAppConnection | null> {
  const json = await apiJson<{ success: boolean; data: WhatsAppConnection }>('/api/submissions/wa-confirm-link', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ page_id: pageId, ...payload })
  });
  return json?.data || null;
}

export async function unlinkWaApi(pageId: string): Promise<boolean> {
  return disconnectWaDeviceApi(pageId);
}

export interface WaTestResult {
  success: boolean;
  mode?: 'gateway' | 'direct';
  waUrl?: string;
  formattedPhone?: string;
  message?: string;
  error?: string;
}

export async function sendWaTestMessageApi(pageId: string, phone: string, text?: string): Promise<WaTestResult> {
  const json = await apiJson<WaTestResult>('/api/submissions/wa-test-message', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ page_id: pageId, phone, text })
  });
  return json;
}

export async function fetchWaLogs(pageId: string): Promise<WhatsAppLogEntry[]> {
  const json = await apiJson<{ success: boolean; data: WhatsAppLogEntry[] }>(`/api/submissions/wa-logs?page_id=${encodeURIComponent(pageId)}`);
  return json?.data || [];
}

/** Unbiased random int in [0, max) using the platform CSPRNG — raffle fairness matters. */
export function secureRandomInt(max: number): number {
  if (max <= 0) return 0;
  const cryptoObj = typeof crypto !== 'undefined' ? crypto : null;
  if (!cryptoObj?.getRandomValues) return Math.floor(Math.random() * max);
  const limit = Math.floor(0xffffffff / max) * max;
  const buf = new Uint32Array(1);
  do {
    cryptoObj.getRandomValues(buf);
  } while (buf[0] >= limit);
  return buf[0] % max;
}

export function secureSample<T>(items: T[], count: number): T[] {
  const arr = [...items];
  const n = Math.min(count, arr.length);
  for (let i = 0; i < n; i++) {
    const j = i + secureRandomInt(arr.length - i);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, n);
}
