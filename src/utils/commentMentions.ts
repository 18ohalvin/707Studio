export interface MentionCandidate {
  id: string;
  handle: string;
  name: string;
  initials: string;
  roleLabel: string;
  color: string;
  email?: string;
}

export interface TextSegment {
  text: string;
  isMention: boolean;
}

/**
 * Splits a comment string into plain text and highlighted `@mention` segments.
 * Supports multi-word handles from known project members (e.g. `@Rian Atmos PIC`)
 * as well as `@Superadmin`, `@Admin`, and generic `@handle` tokens.
 */
export function splitMentionSegments(body: string, knownHandles: string[] = []): TextSegment[] {
  if (!body) return [];

  const normalizedHandles = Array.from(
    new Set(['Superadmin', '707 Admin', 'Admin', ...knownHandles.map(h => h.trim()).filter(Boolean)])
  ).sort((a, b) => b.length - a.length);

  const escaped = normalizedHandles.map(h => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = escaped.length > 0
    ? new RegExp(`(@(?:${escaped.join('|')})\\b|@[A-Za-z0-9._-]+)`, 'gi')
    : /(@[A-Za-z0-9._-]+)/g;

  const segments: TextSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(body)) !== null) {
    const start = match.index;
    // Only treat as a mention if preceded by start-of-string or whitespace/punctuation (not inside an email)
    if (start > 0 && /[A-Za-z0-9._-]/.test(body[start - 1])) {
      continue;
    }
    if (start > lastIndex) {
      segments.push({ text: body.slice(lastIndex, start), isMention: false });
    }
    segments.push({ text: match[0], isMention: true });
    lastIndex = start + match[0].length;
  }

  if (lastIndex < body.length) {
    segments.push({ text: body.slice(lastIndex), isMention: false });
  }
  return segments;
}

/**
 * Extracts active `@query` immediately preceding the cursor position in an input/textarea.
 */
export function extractActiveMentionQuery(value: string, caretIndex: number): { start: number; query: string } | null {
  const before = value.slice(0, caretIndex);
  const match = before.match(/(?:^|\s)@([^\s@]*)$/);
  if (!match) return null;
  const query = match[1] || '';
  const atPos = before.lastIndexOf('@');
  if (atPos < 0) return null;
  return { start: atPos, query };
}

/**
 * Resolves explicit mention target IDs (`'superadmin'`, userId, email) referenced in a comment string.
 */
export function resolveMentionIdsFromBody(body: string, candidates: MentionCandidate[]): string[] {
  const ids = new Set<string>();
  const lower = body.toLowerCase();
  if (/(?:^|\s)@(superadmin|707\s*admin|admin)\b/i.test(body)) {
    ids.add('superadmin');
  }
  for (const c of candidates) {
    if (lower.includes(`@${c.handle.toLowerCase()}`) || (c.email && lower.includes(`@${c.email.toLowerCase()}`))) {
      ids.add(c.id);
      if (c.email) ids.add(c.email.toLowerCase());
    }
  }
  return Array.from(ids);
}
