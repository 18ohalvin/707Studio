import {
  type AllowlistEntry,
  normalizeExtraFieldValue
} from './queueHelpers.js';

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
  /** Rows with actual value edits on columns that already existed (excludes rows only receiving brand-new columns). */
  realUpdatedCount: number;
  removedCount: number;
  keptClaimedCount: number;
  removedClaimedCount: number;
  unchangedCount: number;
  existingColumns: string[];
  addedColumns: string[];
  removedColumns: string[];
  addedSamples: AllowlistDiffSimpleItem[];
  updatedSamples: AllowlistDiffUpdatedItem[];
  removedSamples: AllowlistDiffSimpleItem[];
}

export interface AllowlistSyncOptions {
  mode?: 'sync' | 'merge';
  keepClaimedOnRemove?: boolean;
}

const ID_COLUMN_RE = /^(id|employee[\s_-]*id|nip|nik|member[\s_-]*id|code|badge[\s_-]*id)$/i;

function extractIdKey(entry: AllowlistEntry): string {
  const extras = entry.extra_fields || {};
  const idKey = Object.keys(extras).find(k => ID_COLUMN_RE.test(k.trim()));
  if (!idKey) return '';
  const norm = normalizeExtraFieldValue(extras[idKey]);
  return norm ? `id:${norm}` : '';
}

function collectLogicalColumns(entries: AllowlistEntry[]): string[] {
  const set = new Set<string>();
  for (const e of entries) {
    if (e.full_name?.trim()) set.add('Full Name');
    if (e.phone?.trim()) set.add('WhatsApp');
    if (e.email?.trim()) set.add('Email');
    if (e.note?.trim()) set.add('Note');
    if (e.extra_fields && typeof e.extra_fields === 'object') {
      for (const [k, v] of Object.entries(e.extra_fields)) {
        if (k.trim() && String(v ?? '').trim()) set.add(k.trim());
      }
    }
  }
  return Array.from(set);
}

function entryDisplayName(e: AllowlistEntry): string {
  return e.full_name || e.email || e.phone || Object.values(e.extra_fields || {})[0] || 'Unnamed guest';
}

function entryIdentifier(e: AllowlistEntry): string {
  const extras = e.extra_fields || {};
  const idKey = Object.keys(extras).find(k => ID_COLUMN_RE.test(k.trim()));
  if (idKey && extras[idKey]) return extras[idKey];
  return e.phone || e.email || '';
}

function diffEntryFields(prev: AllowlistEntry, next: AllowlistEntry): AllowlistCellChange[] {
  const changes: AllowlistCellChange[] = [];
  const check = (field: string, a: string, b: string) => {
    const cleanA = String(a || '').trim();
    const cleanB = String(b || '').trim();
    if (cleanA !== cleanB) {
      changes.push({ field, from: cleanA, to: cleanB });
    }
  };
  check('Full Name', prev.full_name, next.full_name);

  // Compare WhatsApp & Email using normalized keys so formatting differences (+62 vs 08, casing)
  // never trigger false-positive updates across hundreds of rows.
  const prevPhoneKey = String(prev.phone_key || '').trim();
  const nextPhoneKey = String(next.phone_key || '').trim();
  if (prevPhoneKey !== nextPhoneKey) {
    changes.push({ field: 'WhatsApp', from: String(prev.phone || '').trim(), to: String(next.phone || '').trim() });
  }
  const prevEmailKey = String(prev.email_key || '').trim();
  const nextEmailKey = String(next.email_key || '').trim();
  if (prevEmailKey !== nextEmailKey) {
    changes.push({ field: 'Email', from: String(prev.email || '').trim(), to: String(next.email || '').trim() });
  }

  check('Note', prev.note || '', next.note || '');

  const prevExtra = prev.extra_fields || {};
  const nextExtra = next.extra_fields || {};
  const allExtraKeys = new Set([...Object.keys(prevExtra), ...Object.keys(nextExtra)]);
  for (const k of allExtraKeys) {
    check(k, prevExtra[k] || '', nextExtra[k] || '');
  }
  return changes;
}

/**
 * Computes a complete, deterministic sync diff between existing allowlist entries
 * and a newly uploaded spreadsheet (already sanitized into AllowlistEntry objects).
 *
 * Matching priority:
 * 1. Explicit Employee/Member ID column (so phone/email edits update the same person!)
 * 2. Normalized WhatsApp/phone key
 * 3. Normalized email key
 * 4. Normalized full name key (only if still unmatched)
 *
 * Every updated row strictly preserves `id`, `claimed_at`, `submission_id`, and `created_at`.
 */
export function computeAllowlistDiff(
  existing: AllowlistEntry[],
  incoming: AllowlistEntry[],
  options: AllowlistSyncOptions = {}
): {
  preview: AllowlistSyncPreview;
  finalEntries: AllowlistEntry[];
} {
  const mode = options.mode === 'merge' ? 'merge' : 'sync';
  const keepClaimedOnRemove = options.keepClaimedOnRemove !== false;

  const byIdCol = new Map<string, AllowlistEntry[]>();
  const byPhone = new Map<string, AllowlistEntry[]>();
  const byEmail = new Map<string, AllowlistEntry[]>();
  const byName = new Map<string, AllowlistEntry[]>();

  const pushMap = (map: Map<string, AllowlistEntry[]>, key: string, entry: AllowlistEntry) => {
    if (!key) return;
    const list = map.get(key) || [];
    list.push(entry);
    map.set(key, list);
  };

  for (const e of existing) {
    pushMap(byIdCol, extractIdKey(e), e);
    pushMap(byPhone, e.phone_key, e);
    pushMap(byEmail, e.email_key, e);
    pushMap(byName, e.name_key, e);
  }

  const matchedExistingIds = new Set<string>();
  const takeFirstUnmatched = (map: Map<string, AllowlistEntry[]>, key: string): AllowlistEntry | null => {
    if (!key) return null;
    const list = map.get(key);
    if (!list) return null;
    for (const candidate of list) {
      if (!matchedExistingIds.has(candidate.id)) {
        matchedExistingIds.add(candidate.id);
        return candidate;
      }
    }
    return null;
  };

  const added: AllowlistEntry[] = [];
  const updated: Array<{ entry: AllowlistEntry; changes: AllowlistCellChange[] }> = [];
  const unchanged: AllowlistEntry[] = [];

  for (const inc of incoming) {
    const match =
      takeFirstUnmatched(byIdCol, extractIdKey(inc)) ||
      takeFirstUnmatched(byPhone, inc.phone_key) ||
      takeFirstUnmatched(byEmail, inc.email_key) ||
      takeFirstUnmatched(byName, inc.name_key);

    if (!match) {
      added.push(inc);
      continue;
    }

    // Merge incoming fields onto the matched row while preserving registration state
    const merged: AllowlistEntry = {
      id: match.id,
      page_id: match.page_id,
      full_name: inc.full_name,
      email: inc.email,
      phone: inc.phone,
      phone_key: inc.phone_key,
      email_key: inc.email_key,
      name_key: inc.name_key,
      note: inc.note || '',
      extra_fields: { ...(inc.extra_fields || {}) },
      claimed_at: match.claimed_at || null,
      submission_id: match.submission_id || null,
      created_at: match.created_at
    };

    const changes = diffEntryFields(match, merged);
    if (changes.length > 0) {
      updated.push({ entry: merged, changes });
    } else {
      unchanged.push(match);
    }
  }

  const missingFromIncoming = existing.filter(e => !matchedExistingIds.has(e.id));
  const removedEntries: AllowlistEntry[] = [];
  const keptMissingEntries: AllowlistEntry[] = [];
  let keptClaimedCount = 0;

  for (const e of missingFromIncoming) {
    const isClaimed = Boolean(e.claimed_at);
    if (mode === 'merge') {
      keptMissingEntries.push(e);
    } else if (isClaimed && keepClaimedOnRemove) {
      keptMissingEntries.push(e);
      keptClaimedCount++;
    } else {
      removedEntries.push(e);
    }
  }

  const finalEntries: AllowlistEntry[] = [
    ...added,
    ...updated.map(u => u.entry),
    ...unchanged,
    ...keptMissingEntries
  ];

  const existingCols = collectLogicalColumns(existing);
  const existingColSet = new Set(existingCols.map(c => c.toLowerCase()));
  const incomingCols = collectLogicalColumns(incoming);
  const incomingColSet = new Set(incomingCols.map(c => c.toLowerCase()));

  const addedColumns = incomingCols.filter(c => !existingColSet.has(c.toLowerCase()));
  const addedColSet = new Set(addedColumns.map(c => c.toLowerCase()));
  const removedColumns = mode === 'sync'
    ? existingCols.filter(c => !incomingColSet.has(c.toLowerCase()))
    : [];

  // Prioritize rows with edits on already-existing fields ahead of rows that only gained brand-new columns
  // so real updates (e.g. phone/position edits) are NEVER buried behind schema additions.
  const hasExistingFieldEdit = (u: { changes: AllowlistCellChange[] }) =>
    u.changes.some(c => !addedColSet.has(c.field.trim().toLowerCase()));

  const sortedUpdated = [...updated].sort((a, b) => {
    const aReal = hasExistingFieldEdit(a) ? 0 : 1;
    const bReal = hasExistingFieldEdit(b) ? 0 : 1;
    return aReal - bReal;
  });
  const realUpdatedCount = updated.filter(hasExistingFieldEdit).length;

  const removedClaimedCount = missingFromIncoming.filter(e => Boolean(e.claimed_at)).length;

  return {
    preview: {
      existingTotal: existing.length,
      incomingTotal: incoming.length,
      resultingTotal: finalEntries.length,
      addedCount: added.length,
      updatedCount: updated.length,
      realUpdatedCount,
      removedCount: removedEntries.length,
      keptClaimedCount,
      removedClaimedCount,
      unchangedCount: unchanged.length,
      existingColumns: existingCols,
      addedColumns,
      removedColumns,
      addedSamples: added.slice(0, 50).map(e => ({
        id: e.id,
        displayName: entryDisplayName(e),
        identifier: entryIdentifier(e),
        claimed: false
      })),
      updatedSamples: sortedUpdated.slice(0, 100).map(u => ({
        id: u.entry.id,
        displayName: entryDisplayName(u.entry),
        identifier: entryIdentifier(u.entry),
        claimed: Boolean(u.entry.claimed_at),
        changes: [...u.changes].sort((a, b) => {
          const aNew = addedColSet.has(a.field.trim().toLowerCase()) ? 1 : 0;
          const bNew = addedColSet.has(b.field.trim().toLowerCase()) ? 1 : 0;
          return aNew - bNew;
        })
      })),
      removedSamples: removedEntries.slice(0, 50).map(e => ({
        id: e.id,
        displayName: entryDisplayName(e),
        identifier: entryIdentifier(e),
        claimed: Boolean(e.claimed_at)
      }))
    },
    finalEntries
  };
}
