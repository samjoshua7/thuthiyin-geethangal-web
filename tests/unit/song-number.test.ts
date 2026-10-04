import { describe, it, expect } from 'vitest';
import {
  normalizeSongId,
  parseSongNumber,
  compareSongNumbers,
  compareTitles,
} from '@/lib/utils/song-number';

describe('Song Number Normalization & Sorting', () => {
  describe('normalizeSongId', () => {
    it('pads single-digit numeric IDs to 3 digits', () => {
      expect(normalizeSongId('1')).toBe('001');
      expect(normalizeSongId(1)).toBe('001');
      expect(normalizeSongId('9')).toBe('009');
    });

    it('pads two-digit numeric IDs to 3 digits', () => {
      expect(normalizeSongId('42')).toBe('042');
      expect(normalizeSongId(42)).toBe('042');
    });

    it('leaves three-digit numeric IDs unchanged', () => {
      expect(normalizeSongId('299')).toBe('299');
      expect(normalizeSongId(701)).toBe('701');
    });

    it('leaves 4+ digit numeric IDs unchanged', () => {
      expect(normalizeSongId('1001')).toBe('1001');
    });

    it('handles null, undefined, or empty gracefully', () => {
      expect(normalizeSongId(null)).toBe('000');
      expect(normalizeSongId(undefined)).toBe('000');
      expect(normalizeSongId('')).toBe('');
    });
  });

  describe('parseSongNumber', () => {
    it('extracts integer value from formatted IDs', () => {
      expect(parseSongNumber('001')).toBe(1);
      expect(parseSongNumber('042')).toBe(42);
      expect(parseSongNumber('299')).toBe(299);
      expect(parseSongNumber('mal_005')).toBe(5);
    });
  });

  describe('compareSongNumbers', () => {
    it('sorts numeric IDs numerically rather than lexicographically', () => {
      const ids = ['010', '002', '100', '001', '020'];
      ids.sort(compareSongNumbers);
      expect(ids).toEqual(['001', '002', '010', '020', '100']);
    });
  });

  describe('compareTitles', () => {
    it('sorts Tamil strings correctly according to collation', () => {
      const titles = ['இறைவா', 'அன்பே', 'ஆண்டவரே'];
      titles.sort(compareTitles);
      expect(titles[0]).toBe('அன்பே');
      expect(titles[1]).toBe('ஆண்டவரே');
      expect(titles[2]).toBe('இறைவா');
    });
  });
});
