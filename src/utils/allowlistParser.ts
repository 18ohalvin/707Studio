/**
 * Parses CSV, TSV, and multi-sheet Excel (.xlsx / .xls) spreadsheets into normalized
 * Invited Guest rows with smart sheet selection, header-row detection, and dynamic extra columns.
 */

export interface AllowlistColumnMapping {
  full_name: string;
  phone: string;
  email: string;
  note: string;
}

export interface ParsedAllowlistSheet {
  sheetName: string;
  headerRowIndex: number;
  maxHeaderRowCandidates: number;
  headers: string[];
  rawRows: Record<string, string>[];
  mapping: AllowlistColumnMapping;
}

export interface ParsedAllowlistWorkbookSheet {
  name: string;
  grid: string[][];
  rowCount: number;
}

export interface ParsedAllowlistWorkbook {
  sheets: ParsedAllowlistWorkbookSheet[];
  defaultSheetIndex: number;
}

export interface MappedAllowlistRow {
  full_name: string;
  phone: string;
  email: string;
  note: string;
  extra_fields: Record<string, string>;
}

/** RFC-4180 aware CSV/TSV parser supporting quoted values, commas, semicolons, and tabs. */
export function parseDelimitedText(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const firstLine = clean.split('\n')[0] || '';
  const tabCount = (firstLine.match(/\t/g) || []).length;
  const semiCount = (firstLine.match(/;/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;
  const delimiter = tabCount > commaCount && tabCount >= semiCount
    ? '\t'
    : (semiCount > commaCount ? ';' : ',');

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      if (row.some(v => v.length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if (row.some(v => v.length > 0)) rows.push(row);
  return rows;
}

const KNOWN_HEADER_PATTERNS: RegExp[] = [
  /^(full\s*)?name$/i,
  /^nama(\s*lengkap)?$/i,
  /^id$/i,
  /employee\s*id|member\s*id|nik|nip/i,
  /whatsapp|^wa$|phone|mobile|handphone|telp|^hp$/i,
  /^e-?mail(\s*address)?$/i,
  /job\s*(position|title|level)|position|role|jabatan/i,
  /organization|org|company|brand|branch|store|cabang|divisi|department|dept/i,
  /tier|vip|category|group|status|note|date|tanggal/i
];

/**
 * Scores candidate rows near the top of a sheet to find the true column header row,
 * skipping empty rows, single-cell banner titles (e.g. "YEAR END 2026"), and numeric data rows.
 */
export function detectHeaderRowIndex(grid: string[][]): number {
  if (!grid.length) return 0;
  const limit = Math.min(grid.length, 15);
  let bestIdx = 0;
  let bestScore = -Infinity;

  for (let r = 0; r < limit; r++) {
    const line = grid[r] || [];
    const nonEmpty = line.map(c => String(c || '').trim()).filter(Boolean);
    if (nonEmpty.length === 0) continue;

    // A header row typically has 2+ distinct short text labels, not pure numbers/emails/phones
    const uniqueCount = new Set(nonEmpty.map(v => v.toLowerCase())).size;
    let keywordHits = 0;
    let dataLikePenalties = 0;

    for (const cell of nonEmpty) {
      if (KNOWN_HEADER_PATTERNS.some(rx => rx.test(cell))) {
        keywordHits++;
      }
      if (/@/.test(cell) || /^\+?\d[\d\s\-().]{6,}$/.test(cell) || cell.length > 48) {
        dataLikePenalties++;
      }
    }

    // Check if the row right below has data in similar columns
    const nextRow = grid[r + 1] || [];
    const nextNonEmpty = nextRow.filter(c => String(c || '').trim()).length;

    let score =
      uniqueCount * 2.5 +
      keywordHits * 8 -
      dataLikePenalties * 5 +
      (nextNonEmpty >= Math.max(2, nonEmpty.length - 2) ? 3 : 0) -
      r * 0.25;

    // Single-cell banner rows ("YEAR END 2026 SPONSOR") should lose strongly to real multi-column headers
    if (nonEmpty.length === 1 && grid.length > r + 1) {
      score -= 10;
    }

    if (score > bestScore) {
      bestScore = score;
      bestIdx = r;
    }
  }

  return bestIdx;
}

export function guessColumnMapping(headers: string[]): AllowlistColumnMapping {
  const find = (patterns: RegExp[]): string => {
    for (const rx of patterns) {
      const hit = headers.find(h => rx.test(h.toLowerCase()));
      if (hit) return hit;
    }
    return '';
  };

  return {
    full_name: find([/^full\s*name$/, /^nama(\s*lengkap)?$/, /^name$/, /guest\s*name/, /customer/, /member\s*name/, /nama/]),
    phone: find([/whatsapp/, /^wa$/, /no\.?\s*(hp|wa|telp)/, /phone/, /mobile/, /handphone/, /telp/, /^hp$/]),
    email: find([/^e-?mail$/, /email\s*address/, /mail/]),
    note: find([/tier/, /vip/, /category/, /note/, /group/])
  };
}

export function buildSheetFromGrid(
  grid: string[][],
  options?: { sheetName?: string; headerRowIndex?: number }
): ParsedAllowlistSheet {
  const sheetName = options?.sheetName || 'Sheet 1';
  if (!grid.length) {
    return {
      sheetName,
      headerRowIndex: 0,
      maxHeaderRowCandidates: 1,
      headers: [],
      rawRows: [],
      mapping: { full_name: '', phone: '', email: '', note: '' }
    };
  }

  const maxHeaderRowCandidates = Math.min(grid.length, 12);
  const headerRowIndex = typeof options?.headerRowIndex === 'number'
    ? Math.max(0, Math.min(options.headerRowIndex, grid.length - 1))
    : detectHeaderRowIndex(grid);

  const rawHeaderRow = grid[headerRowIndex] || [];
  const dataGrid = grid.slice(headerRowIndex + 1);

  // Determine widest row across header + data so no trailing columns are missed
  let maxCols = rawHeaderRow.length;
  for (let i = 0; i < Math.min(dataGrid.length, 50); i++) {
    if ((dataGrid[i]?.length || 0) > maxCols) maxCols = dataGrid[i].length;
  }

  // Keep only columns that either have a header name OR contain at least one non-empty data cell
  const activeColIndices: number[] = [];
  const headers: string[] = [];
  const usedHeaderNames = new Set<string>();

  for (let colIdx = 0; colIdx < maxCols; colIdx++) {
    const rawName = String(rawHeaderRow[colIdx] ?? '').trim();
    const hasAnyValue = dataGrid.some(line => String(line?.[colIdx] ?? '').trim().length > 0);
    if (!rawName && !hasAnyValue) continue;

    let label = rawName || `Column ${colIdx + 1}`;
    // Disambiguate duplicate column headers cleanly
    if (usedHeaderNames.has(label.toLowerCase())) {
      let suffix = 2;
      while (usedHeaderNames.has(`${label} (${suffix})`.toLowerCase())) suffix++;
      label = `${label} (${suffix})`;
    }
    usedHeaderNames.add(label.toLowerCase());
    activeColIndices.push(colIdx);
    headers.push(label);
  }

  const rawRows: Record<string, string>[] = [];
  for (let r = 0; r < dataGrid.length; r++) {
    const line = dataGrid[r];
    if (!line || !line.some(c => String(c || '').trim())) continue;
    const obj: Record<string, string> = {};
    let rowHasData = false;
    activeColIndices.forEach((colIdx, hIdx) => {
      const val = String(line[colIdx] ?? '').trim();
      obj[headers[hIdx]] = val;
      if (val) rowHasData = true;
    });
    if (rowHasData) rawRows.push(obj);
  }

  return {
    sheetName,
    headerRowIndex,
    maxHeaderRowCandidates,
    headers,
    rawRows,
    mapping: guessColumnMapping(headers)
  };
}

/** Picks the most likely guest/participant sheet in a multi-sheet workbook. */
export function pickBestSheetIndex(sheets: ParsedAllowlistWorkbookSheet[]): number {
  if (sheets.length <= 1) return 0;
  let bestIdx = 0;
  let bestScore = -Infinity;

  const GUEST_SHEET_NAME_RX = /participant|peserta|guest|tamu|invited|undangan|employee|staff|karyawan|member|vip|roster|update|data/i;
  const NON_GUEST_SHEET_NAME_RX = /budget|uang|sponsor|rundown|checklist|summary|dashboard|rekap|biaya|expense/i;

  sheets.forEach((s, idx) => {
    const parsed = buildSheetFromGrid(s.grid, { sheetName: s.name });
    let score = 0;
    if (GUEST_SHEET_NAME_RX.test(s.name)) score += 20;
    if (NON_GUEST_SHEET_NAME_RX.test(s.name)) score -= 18;

    const headerHits = parsed.headers.filter(h => KNOWN_HEADER_PATTERNS.some(rx => rx.test(h))).length;
    score += headerHits * 7;
    if (parsed.mapping.full_name) score += 10;
    if (parsed.mapping.phone) score += 10;
    if (parsed.mapping.email) score += 6;
    if (parsed.rawRows.length > 0) score += Math.min(15, Math.log10(parsed.rawRows.length + 1) * 5);
    else score -= 30;

    if (score > bestScore) {
      bestScore = score;
      bestIdx = idx;
    }
  });

  return bestIdx;
}

/** Parses an uploaded CSV/TSV/Excel file into a full multi-sheet workbook descriptor. */
export async function parseAllowlistWorkbook(file: File): Promise<ParsedAllowlistWorkbook> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.csv') || name.endsWith('.tsv') || name.endsWith('.txt')) {
    const text = await file.text();
    const grid = parseDelimitedText(text);
    const sheetName = file.name.replace(/\.[^.]+$/, '') || 'CSV';
    return {
      sheets: [{ name: sheetName, grid, rowCount: Math.max(0, grid.length - 1) }],
      defaultSheetIndex: 0
    };
  }

  // Excel (.xlsx / .xls) parsed lazily via SheetJS — reads EVERY sheet in the workbook!
  const XLSX = await import('xlsx');
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const sheets: ParsedAllowlistWorkbookSheet[] = [];

  for (const sheetName of wb.SheetNames) {
    const ws = wb.Sheets[sheetName];
    if (!ws) continue;
    const ref = ws['!ref'];
    let grid: string[][] = [];
    if (ref) {
      const range = XLSX.utils.decode_range(ref);
      const rowCountTotal = range.e.r - range.s.r + 1;
      const colCountTotal = range.e.c - range.s.c + 1;
      grid = new Array(rowCountTotal);
      for (let r = 0; r < rowCountTotal; r++) {
        const rowArr = new Array<string>(colCountTotal);
        for (let c = 0; c < colCountTotal; c++) {
          const addr = XLSX.utils.encode_cell({ r: range.s.r + r, c: range.s.c + c });
          const cell = ws[addr];
          if (!cell) {
            rowArr[c] = '';
            continue;
          }
          // Prefer formatted display text (`cell.w`) so Excel dates become "2025-04-08"
          // instead of raw serial numbers like 45755, while protecting long numeric IDs/phones
          // from Excel's scientific notation (e.g. "8.12E+10").
          const formatted = typeof cell.w === 'string' ? cell.w.trim() : '';
          if (cell.t === 'n' && formatted && /[eE][+-]?\d+/.test(formatted) && Number.isFinite(cell.v)) {
            rowArr[c] = String(Math.round(cell.v));
          } else if (formatted) {
            rowArr[c] = formatted;
          } else {
            rowArr[c] = String(cell.v ?? '').trim();
          }
        }
        grid[r] = rowArr;
      }
    }
    // Count non-empty rows for display
    const nonEmptyCount = grid.filter(line => line.some(c => c.length > 0)).length;
    sheets.push({
      name: sheetName,
      grid,
      rowCount: Math.max(0, nonEmptyCount - 1)
    });
  }

  return {
    sheets,
    defaultSheetIndex: pickBestSheetIndex(sheets)
  };
}

/**
 * When updating an existing guest database, selects ONLY the spreadsheet columns that
 * already exist in the database (matching both mapped core fields like Nama <-> Full Name,
 * Telp <-> WhatsApp and exact extra column names like ID, Job Position, Organization).
 * Prevents unselected extra columns in a multi-column HR sheet from triggering fake updates
 * on every single row. Falls back to all headers if no columns match or on initial upload.
 */
export function selectDefaultColumnsForUpdate(
  headers: string[],
  mapping: AllowlistColumnMapping,
  existingColumns?: string[] | null
): Set<string> {
  if (!existingColumns || existingColumns.length === 0) {
    return new Set(headers);
  }
  const existingSet = new Set(existingColumns.map(c => String(c || '').trim().toLowerCase()).filter(Boolean));
  if (existingSet.size === 0) return new Set(headers);

  const matched = new Set<string>();
  if (mapping.full_name && existingSet.has('full name')) matched.add(mapping.full_name);
  if (mapping.phone && (existingSet.has('whatsapp') || existingSet.has('phone') || existingSet.has('telp'))) {
    matched.add(mapping.phone);
  }
  if (mapping.email && existingSet.has('email')) matched.add(mapping.email);
  if (mapping.note && existingSet.has('note')) matched.add(mapping.note);

  for (const h of headers) {
    if (existingSet.has(h.trim().toLowerCase())) {
      matched.add(h);
    }
  }

  return matched.size > 0 ? matched : new Set(headers);
}

/** Single-sheet convenience wrapper (returns the best auto-detected sheet). */
export async function parseAllowlistFile(file: File): Promise<ParsedAllowlistSheet> {
  const wb = await parseAllowlistWorkbook(file);
  const chosen = wb.sheets[wb.defaultSheetIndex] || wb.sheets[0];
  if (!chosen) {
    return buildSheetFromGrid([], { sheetName: 'Sheet 1' });
  }
  return buildSheetFromGrid(chosen.grid, { sheetName: chosen.name });
}

export function applyColumnMapping(
  rawRows: Record<string, string>[],
  mapping: AllowlistColumnMapping,
  excludedExtraColumns?: Set<string>
): MappedAllowlistRow[] {
  const mappedHeaders = new Set(
    [mapping.full_name, mapping.phone, mapping.email, mapping.note].filter(Boolean)
  );
  return rawRows
    .map(row => {
      const extra_fields: Record<string, string> = {};
      for (const [header, val] of Object.entries(row)) {
        if (!header || mappedHeaders.has(header)) continue;
        if (excludedExtraColumns?.has(header)) continue;
        const clean = String(val ?? '').trim();
        if (clean) extra_fields[header] = clean;
      }
      return {
        full_name: mapping.full_name ? (row[mapping.full_name] || '').trim() : '',
        phone: mapping.phone ? (row[mapping.phone] || '').trim() : '',
        email: mapping.email ? (row[mapping.email] || '').trim() : '',
        note: mapping.note ? (row[mapping.note] || '').trim() : '',
        extra_fields
      };
    })
    .filter(r => r.full_name || r.phone || r.email || Object.keys(r.extra_fields).length > 0);
}
