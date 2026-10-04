import { normalizeSongId } from '@/lib/utils/song-number';
import { SheetEntry } from './types';

/**
 * Unescapes literal double-backslash newlines returned by Firebase into real newlines.
 */
export function unescapeLyrics(rawLyrics?: string | null): string {
  if (!rawLyrics) return '';
  return rawLyrics.replace(/\\n/g, '\n').trim();
}

/**
 * Parses the raw classification category string 'S' from Firebase.
 * Rules:
 * 1. Preserve exact special category "...." without conversion.
 * 2. Preserve legacy category "mal" (Malayalam).
 * 3. Handle standard Tamil letters.
 */
export function parseCategories(rawCategory?: string | null): string[] {
  if (!rawCategory) return [];
  const trimmed = rawCategory.trim();
  if (trimmed === '....') {
    return ['....'];
  }
  if (trimmed === 'mal') {
    return ['mal'];
  }
  if (trimmed.length > 0) {
    return [trimmed];
  }
  return [];
}

/**
 * Determines whether a song matches a requested category filter.
 */
export function matchesCategory(categories: string[], categoryRaw: string, targetCategory: string): boolean {
  if (targetCategory === 'ALL') {
    return true;
  }
  if (targetCategory === '....') {
    return categoryRaw === '....' || categories.includes('....');
  }
  if (targetCategory === 'mal') {
    return categoryRaw === 'mal' || categories.includes('mal');
  }
  return categoryRaw === targetCategory || categories.includes(targetCategory);
}

/**
 * Parses encoded song sheet track references 'N'.
 * Expected format: "(order,songId),(order,songId)" e.g. "(1,5),(2,25)"
 * If malformed pairs occur, logs warning and omits that pair without failing the whole sheet.
 */
export function parseSheetNodes(rawNodes?: string | null): SheetEntry[] {
  if (!rawNodes || !rawNodes.trim()) {
    return [];
  }

  const str = rawNodes.trim();
  const entries: SheetEntry[] = [];

  // Match all patterns of (order, songId) with optional whitespace
  const regex = /\(\s*(\d+)\s*,\s*([^)]+?)\s*\)/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(str)) !== null) {
    const orderNum = parseInt(match[1], 10);
    const rawSongId = match[2].trim();
    if (!isNaN(orderNum) && rawSongId.length > 0) {
      entries.push({
        order: orderNum,
        songId: normalizeSongId(rawSongId),
      });
    }
  }

  // Sort by order ascending
  entries.sort((a, b) => a.order - b.order);
  return entries;
}

/**
 * Parses published date string 'D' in dd-MM-yyyy format to an ISO-8601 string for sorting.
 * e.g. "30-10-2024" -> "2024-10-30"
 */
export function parseSheetDate(rawDate?: string | null): string | null {
  if (!rawDate) return null;
  const match = rawDate.trim().match(/^(\d{1,2})[-./](\d{1,2})[-./](\d{4})$/);
  if (!match) return null;

  const day = match[1].padStart(2, '0');
  const month = match[2].padStart(2, '0');
  const year = match[3];

  return `${year}-${month}-${day}`;
}
