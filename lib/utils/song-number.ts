/**
 * Song ID normalization and comparison utilities.
 * Ensures stable canonical song IDs:
 * - 1 digit: "1" -> "001"
 * - 2 digits: "42" -> "042"
 * - 3 digits: "299" -> "299"
 * - 4+ digits: preserved as string
 */

export function normalizeSongId(rawId: string | number | undefined | null): string {
  if (rawId === undefined || rawId === null) {
    return '000';
  }
  const str = String(rawId).trim();
  if (/^\d+$/.test(str)) {
    if (str.length === 1) return `00${str}`;
    if (str.length === 2) return `0${str}`;
    return str;
  }
  return str;
}

/**
 * Extracts integer value from song ID for numeric sorting.
 */
export function parseSongNumber(id: string): number {
  const numericPart = id.replace(/\D/g, '');
  const parsed = parseInt(numericPart, 10);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Compares two songs by numeric ID ascending.
 */
export function compareSongNumbers(aId: string, bId: string): number {
  const numA = parseSongNumber(aId);
  const numB = parseSongNumber(bId);
  if (numA !== numB) {
    return numA - numB;
  }
  return aId.localeCompare(bId);
}

/**
 * Compares two Tamil/English titles alphabetically using locale-sensitive collation.
 */
export function compareTitles(aTitle: string, bTitle: string): number {
  return aTitle.localeCompare(bTitle, ['ta', 'ml', 'en'], { sensitivity: 'base' });
}
