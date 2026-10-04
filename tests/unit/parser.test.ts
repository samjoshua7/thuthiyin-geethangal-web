import { describe, it, expect } from 'vitest';
import {
  parseCategories,
  matchesCategory,
  parseSheetNodes,
  parseSheetDate,
  unescapeLyrics,
} from '@/lib/catalog/parser';

describe('Catalog Parsers', () => {
  describe('parseCategories', () => {
    it('preserves exact special category .... without alteration', () => {
      const categories = parseCategories('....');
      expect(categories).toEqual(['....']);
    });

    it('preserves legacy Malayalam category mal', () => {
      const categories = parseCategories('mal');
      expect(categories).toEqual(['mal']);
    });

    it('parses standard Tamil vowel or consonant tokens', () => {
      expect(parseCategories('அ')).toEqual(['அ']);
      expect(parseCategories('க')).toEqual(['க']);
    });

    it('handles empty or undefined category strings', () => {
      expect(parseCategories('')).toEqual([]);
      expect(parseCategories(undefined)).toEqual([]);
      expect(parseCategories(null)).toEqual([]);
    });
  });

  describe('matchesCategory', () => {
    it('matches ALL category unconditionally', () => {
      expect(matchesCategory(['அ'], 'அ', 'ALL')).toBe(true);
      expect(matchesCategory(['mal'], 'mal', 'ALL')).toBe(true);
    });

    it('matches exact special dots category', () => {
      expect(matchesCategory(['....'], '....', '....')).toBe(true);
      expect(matchesCategory(['அ'], 'அ', '....')).toBe(false);
    });

    it('matches Malayalam category', () => {
      expect(matchesCategory(['mal'], 'mal', 'mal')).toBe(true);
      expect(matchesCategory(['அ'], 'அ', 'mal')).toBe(false);
    });

    it('matches regular Tamil category', () => {
      expect(matchesCategory(['அ'], 'அ', 'அ')).toBe(true);
      expect(matchesCategory(['ஆ'], 'ஆ', 'அ')).toBe(false);
    });
  });

  describe('parseSheetNodes', () => {
    it('parses well-formed (order,songId) track pairs', () => {
      const input = '(1,5),(2,25),(3,299)';
      const entries = parseSheetNodes(input);
      expect(entries).toEqual([
        { order: 1, songId: '005' },
        { order: 2, songId: '025' },
        { order: 3, songId: '299' },
      ]);
    });

    it('normalizes single-digit and double-digit song IDs', () => {
      const input = '(1,1),(2,42)';
      const entries = parseSheetNodes(input);
      expect(entries[0].songId).toBe('001');
      expect(entries[1].songId).toBe('042');
    });

    it('handles whitespace inside pairs', () => {
      const input = '( 1 , 5 ) , ( 2 , 100 )';
      const entries = parseSheetNodes(input);
      expect(entries).toEqual([
        { order: 1, songId: '005' },
        { order: 2, songId: '100' },
      ]);
    });

    it('gracefully skips malformed pairs without throwing', () => {
      const input = '(1,5),(invalid),(2,25)';
      const entries = parseSheetNodes(input);
      expect(entries).toEqual([
        { order: 1, songId: '005' },
        { order: 2, songId: '025' },
      ]);
    });

    it('returns empty array on empty or invalid input', () => {
      expect(parseSheetNodes('')).toEqual([]);
      expect(parseSheetNodes(null)).toEqual([]);
      expect(parseSheetNodes('invalid format')).toEqual([]);
    });
  });

  describe('parseSheetDate', () => {
    it('converts dd-MM-yyyy to ISO YYYY-MM-DD for reliable sorting', () => {
      expect(parseSheetDate('30-10-2024')).toBe('2024-10-30');
      expect(parseSheetDate('01-01-2023')).toBe('2023-01-01');
    });

    it('handles single-digit day and month with padding', () => {
      expect(parseSheetDate('5-8-2024')).toBe('2024-08-05');
    });

    it('returns null on invalid date strings', () => {
      expect(parseSheetDate('invalid-date')).toBeNull();
      expect(parseSheetDate('')).toBeNull();
      expect(parseSheetDate(null)).toBeNull();
    });
  });

  describe('unescapeLyrics', () => {
    it('converts literal escaped newlines to actual line breaks', () => {
      const raw = 'Line 1\\nLine 2\\n\\nLine 3';
      expect(unescapeLyrics(raw)).toBe('Line 1\nLine 2\n\nLine 3');
    });

    it('handles empty or undefined lyrics', () => {
      expect(unescapeLyrics('')).toBe('');
      expect(unescapeLyrics(null)).toBe('');
      expect(unescapeLyrics(undefined)).toBe('');
    });
  });
});
