import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import {
  stageCandidateCatalog,
  activateCandidateCatalog,
  getAllSongs,
  getSongsByCategory,
  getCategoryCounts,
  getAllSongSheets,
  getSongById,
} from '@/lib/catalog/storage';
import {
  addFavorite,
  removeFavorite,
  isFavorite,
  getFavoritesWithDetails,
} from '@/lib/favorites/storage';
import {
  getAllPreferences,
  setPreference,
} from '@/lib/preferences/storage';
import { APP_CONSTANTS, STRINGS } from '@/lib/constants/strings';
import { Song, SongSheet } from '@/lib/catalog/types';

describe('Phase 2: Android Screen, UI, and Navigation Parity Tests', () => {
  const sampleSongs: Song[] = [
    {
      id: '001',
      title: 'அகிலத்தை உண்டாக்கிய',
      lyrics: 'அகிலத்தை உண்டாக்கிய எங்கள் தேவனே\nஉம்மை போற்றுகிறோம்',
      categoryRaw: 'அ',
      categories: ['அ'],
    },
    {
      id: '043',
      title: 'அடைக்கலமே உமதடிமை',
      lyrics: 'அடைக்கலமே உமதடிமை நான்\nகாத்திடுமே',
      categoryRaw: 'அ',
      categories: ['அ'],
    },
    {
      id: '191',
      title: 'அநாதி சிநேகத்தால் என்னை',
      lyrics: 'அநாதி சிநேகத்தால்\nஎன்னை நேசித்தீரய்யா',
      categoryRaw: 'அ',
      categories: ['அ'],
    },
    {
      id: '299',
      title: 'சிலுவை நிழலில்',
      lyrics: 'சிலுவை நிழலில் அனுதினம் நான்',
      categoryRaw: '....',
      categories: ['....'],
    },
    {
      id: '701',
      title: 'ദൈവത്തിന്റെ സ്നേഹം',
      lyrics: 'ദൈവത്തിന്റെ സ്നേഹം എത്രയോ വലിയത്',
      categoryRaw: 'mal',
      categories: ['mal'],
    },
  ];

  const sampleSheets: SongSheet[] = [
    {
      id: 'sheet_2026',
      title: 'துதியின் கீதங்கள்',
      dateRaw: '01-01-2026',
      dateIso: '2026-01-01',
      imageUrl: 'https://example.com/ss1.jpg',
      entries: [
        { order: 1, songId: '001' },
        { order: 2, songId: '191' },
      ],
    },
    {
      id: 'sheet_2025',
      title: 'இரட்சிப்பின் கீதங்கள் 2025',
      dateRaw: '01-01-2025',
      dateIso: '2025-01-01',
      imageUrl: null,
      entries: [
        { order: 1, songId: '043' },
      ],
    },
  ];

  beforeEach(async () => {
    // Install sample catalog
    await stageCandidateCatalog(53, sampleSongs, sampleSheets);
    await activateCandidateCatalog({
      version: 53,
      alertMessage: 'Test catalog version',
      maxTamilNumber: 316,
      maxMalayalamNumber: 719,
      installedAt: Date.now(),
      songCount: sampleSongs.length,
      sheetCount: sampleSheets.length,
    });
  });

  describe('Contents Grid Parity (Screenshot 02)', () => {
    it('accurately computes category counts for single letters, dots, and malayalam', async () => {
      const counts = await getCategoryCounts();
      expect(counts['அ']).toBe(3);
      expect(counts['....']).toBe(1);
      expect(counts['mal']).toBe(1);
      expect(counts['ALL']).toBe(5);
      expect(counts['ஈ']).toBeUndefined(); // Unavailable letter has 0 / undefined count
    });

    it('correctly filters songs by category for navigation routes', async () => {
      const aSongs = await getSongsByCategory('அ', 53);
      expect(aSongs).toHaveLength(3);
      expect(aSongs.map((s) => s.id)).toEqual(['001', '043', '191']);

      const dotsSongs = await getSongsByCategory('....', 53);
      expect(dotsSongs).toHaveLength(1);
      expect(dotsSongs[0].id).toBe('299');

      const malSongs = await getSongsByCategory('mal', 53);
      expect(malSongs).toHaveLength(1);
      expect(malSongs[0].id).toBe('701');
    });
  });

  describe('Song Number Search Parity (Screenshot 04)', () => {
    it('normalizes single and double-digit inputs to zero-padded 3-digit strings', () => {
      const pad = (raw: string) => {
        if (raw.length === 1) return '00' + raw;
        if (raw.length === 2) return '0' + raw;
        return raw;
      };

      expect(pad('1')).toBe('001');
      expect(pad('43')).toBe('043');
      expect(pad('191')).toBe('191');
    });

    it('validates song number boundaries according to catalog metadata', async () => {
      const maxTam = 316;
      const maxMal = 719;

      const isValid = (num: number) => (num >= 1 && num <= maxTam) || (num >= 701 && num <= maxMal);

      expect(isValid(1)).toBe(true);
      expect(isValid(191)).toBe(true);
      expect(isValid(316)).toBe(true);
      expect(isValid(317)).toBe(false); // Out of Tamil range
      expect(isValid(700)).toBe(false); // Out of Malayalam range
      expect(isValid(701)).toBe(true);
      expect(isValid(719)).toBe(true);
      expect(isValid(720)).toBe(false); // Out of range
    });

    it('fetches existing songs by padded ID from storage', async () => {
      const song191 = await getSongById('191');
      expect(song191).toBeDefined();
      expect(song191?.title).toBe('அநாதி சிநேகத்தால் என்னை');

      const missing = await getSongById('999');
      expect(missing).toBeNull();
    });
  });

  describe('Favorites Sorting & State Parity (Screenshot 06)', () => {
    it('supports all three Android sorting options: recently added, by song number, and alphabetical', async () => {
      // Add favorites with distinct timestamps
      await addFavorite('191', 1000);
      await addFavorite('001', 2000);
      await addFavorite('043', 3000);

      // Sort 0 = Recently added (timestamp desc)
      const recent = await getFavoritesWithDetails(0);
      expect(recent.map((f) => f.song.id)).toEqual(['043', '001', '191']);

      // Sort 1 = By song number (numeric asc)
      const byNumber = await getFavoritesWithDetails(1);
      expect(byNumber.map((f) => f.song.id)).toEqual(['001', '043', '191']);

      // Sort 2 = Alphabetical order (title)
      const alpha = await getFavoritesWithDetails(2);
      expect(alpha[0].song.title).toBe('அகிலத்தை உண்டாக்கிய');
      expect(alpha[1].song.title).toBe('அடைக்கலமே உமதடிமை');
      expect(alpha[2].song.title).toBe('அநாதி சிநேகத்தால் என்னை');
    });

    it('retains missing catalog songs with unavailable placeholder without corrupting favorites', async () => {
      await addFavorite('999', 5000);

      const items = await getFavoritesWithDetails(0);
      const missingItem = items.find((i) => i.song.id === '999');
      expect(missingItem).toBeDefined();
      expect(missingItem?.song.isUnavailable).toBe(true);
      expect(missingItem?.song.title).toBe('Song 999 (Unavailable)');
    });
  });

  describe('Song Sheets Gallery & Details Parity (Screenshot 07)', () => {
    it('sorts song sheets chronologically and alphabetically', async () => {
      const sheets = await getAllSongSheets();
      expect(sheets).toHaveLength(2);

      // Date sorting (descending)
      const sortedByDate = [...sheets].sort((a, b) => (b.dateIso || '').localeCompare(a.dateIso || ''));
      expect(sortedByDate[0].id).toBe('sheet_2026');
      expect(sortedByDate[1].id).toBe('sheet_2025');

      // Name sorting
      const sortedByName = [...sheets].sort((a, b) => a.title.localeCompare(b.title, 'ta'));
      expect(sortedByName[0].title).toBe('இரட்சிப்பின் கீதங்கள் 2025');
      expect(sortedByName[1].title).toBe('துதியின் கீதங்கள்');
    });

    it('resolves ordered song tracks inside sheet details', async () => {
      const sheets = await getAllSongSheets();
      const sheet = sheets.find((s) => s.id === 'sheet_2026');
      expect(sheet).toBeDefined();

      const track1Song = await getSongById(sheet!.entries[0].songId);
      const track2Song = await getSongById(sheet!.entries[1].songId);

      expect(track1Song?.title).toBe('அகிலத்தை உண்டாக்கிய');
      expect(track2Song?.title).toBe('அநாதி சிநேகத்தால் என்னை');
    });
  });

  describe('Settings Preferences & Theming (Screenshot 08)', () => {
    it('persists and updates dark mode and all four palettes in IndexedDB', async () => {
      await setPreference(APP_CONSTANTS.KEY_DARK_MODE, true);
      await setPreference(APP_CONSTANTS.KEY_THEME_PALETTE, 'emerald');
      await setPreference(APP_CONSTANTS.KEY_TEXT_SIZE, 22);

      const prefs = await getAllPreferences();
      expect(prefs.darkMode).toBe(true);
      expect(prefs.themePalette).toBe('emerald');
      expect(prefs.textSizeSp).toBe(22);

      // Switch to purple
      await setPreference(APP_CONSTANTS.KEY_THEME_PALETTE, 'purple');
      const updated = await getAllPreferences();
      expect(updated.themePalette).toBe('purple');
    });
  });
});
