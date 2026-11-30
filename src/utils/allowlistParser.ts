/**
 * Parses CSV, TSV, and Excel (.xlsx / .xls) spreadsheets into normalized Invited Guest rows
 * with smart column auto-detection (Name, WhatsApp/Phone, Email, Note/Tier).
 */

export interface ParsedAllowlistSheet {
  headers: string[];
  rawRows: Record<string, string>[];
  mapping: {
    full_name: string;
    phone: string;
    email: string;
    note: string;
  };
}

export interface MappedAllowlistRow {
  full_name: string;
  phone: string;
  email: string;
  note: string;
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

export function guessColumnMapping(headers: string[]): ParsedAllowlistSheet['mapping'] {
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
    note: find([/tier/, /vip/, /category/, /company/, /brand/, /code/, /member\s*id/, /note/, /group/])
  };
}

export function buildSheetFromGrid(grid: string[][]): ParsedAllowlistSheet {
  if (!grid.length) {
    return { headers: [], rawRows: [], mapping: { full_name: '', phone: '', email: '', note: '' } };
  }
  const headers = grid[0].map((h, i) => String(h || '').trim() || `Column ${i + 1}`);
  const rawRows: Record<string, string>[] = [];
  for (let r = 1; r < grid.length; r++) {
    const line = grid[r];
    if (!line || !line.some(c => String(c || '').trim())) continue;
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = String(line[idx] ?? '').trim();
    });
    rawRows.push(obj);
  }
  return {
    headers,
    rawRows,
    mapping: guessColumnMapping(headers)
  };
}

export async function parseAllowlistFile(file: File): Promise<ParsedAllowlistSheet> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.csv') || name.endsWith('.tsv') || name.endsWith('.txt')) {
    const text = await file.text();
    return buildSheetFromGrid(parseDelimitedText(text));
  }

  // Excel (.xlsx / .xls) parsed lazily via SheetJS
  const XLSX = await import('xlsx');
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const firstSheet = wb.SheetNames[0];
  if (!firstSheet) return { headers: [], rawRows: [], mapping: { full_name: '', phone: '', email: '', note: '' } };
  const sheet = wb.Sheets[firstSheet];
  const grid = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1, defval: '' })
    .map(r => (Array.isArray(r) ? r.map(v => String(v ?? '').trim()) : []));
  return buildSheetFromGrid(grid);
}

export function applyColumnMapping(
  rawRows: Record<string, string>[],
  mapping: ParsedAllowlistSheet['mapping']
): MappedAllowlistRow[] {
  return rawRows
    .map(row => ({
      full_name: mapping.full_name ? (row[mapping.full_name] || '').trim() : '',
      phone: mapping.phone ? (row[mapping.phone] || '').trim() : '',
      email: mapping.email ? (row[mapping.email] || '').trim() : '',
      note: mapping.note ? (row[mapping.note] || '').trim() : ''
    }))
    .filter(r => r.full_name || r.phone || r.email);
}
