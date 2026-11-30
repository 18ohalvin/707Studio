/**
 * Formats a local WhatsApp number (entered alongside a separate country calling code like +62):
 * - Digits only (all letters & symbols stripped)
 * - Strips pasted matching country code prefix (e.g. "+62 812..." or "62812..." when countryCode is "+62")
 * - Never allows leading "0" (e.g. "0812..." -> "812...")
 * - Groups with clean spaces: 3 - 4 - remaining (e.g. "812 1234 5678")
 */
export function sanitizeLocalWhatsAppDigits(raw: string, countryCode = '+62'): string {
  let digits = String(raw || '').replace(/\D/g, '');
  const codeDigits = String(countryCode || '').replace(/\D/g, '');

  // If the user pasted a full number that starts with the active country code (e.g. 62812...),
  // strip that country prefix when it looks like a pasted full number.
  if (
    codeDigits &&
    digits.startsWith(codeDigits) &&
    digits.length > codeDigits.length + 5
  ) {
    digits = digits.slice(codeDigits.length);
  }

  // Never allow leading 0 for the first digit after the country code
  digits = digits.replace(/^0+/, '');

  // Cap at 13 local digits (covers all Indonesian 9-12 digit & international mobile numbers)
  return digits.slice(0, 13);
}

export function formatLocalWhatsAppNumber(raw: string, countryCode = '+62'): string {
  const digits = sanitizeLocalWhatsAppDigits(raw, countryCode);
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  return `${digits.slice(0, 3)} ${digits.slice(3, 7)} ${digits.slice(7)}`;
}

/**
 * Given a formatted string and a target count of digits before the caret,
 * returns the exact character index in the formatted string.
 */
export function caretIndexForDigitCount(formatted: string, digitCount: number): number {
  if (digitCount <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i])) {
      seen++;
      if (seen === digitCount) return i + 1;
    }
  }
  return formatted.length;
}
