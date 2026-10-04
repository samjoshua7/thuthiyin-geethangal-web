import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import 'fake-indexeddb/auto';
import {
  closeDb,
  stageCandidateCatalog,
  activateCandidateCatalog,
} from '@/lib/catalog/storage';
import {
  addFavorite,
  removeFavorite,
  isFavorite,
  getFavoritesWithDetails,
  getAllFavoriteRecords,
} from '@/lib/favorites/storage';
import {
  createFavoritesBackup,
  importFavoritesBackup,
} from '@/lib/favorites/backup';
import {
  getAllPreferences,
  setPreference,
  setTextSizePreference,
} from '@/lib/preferences/storage';
import { Song, CatalogMetadata } from '@/lib/catalog/types';
import { APP_CONSTANTS } from '@/lib/constants/strings';

describe('Favorites & Preferences Durability', () => {
  beforeEach(async () => {
    await closeDb();
    const req = indexedDB.deleteDatabase('ThuthiyinGeethangalDB');
    await new Promise((resolve) => {
      req.onsuccess = resolve;
      req.onerror = resolve;
    });
  });

  afterEach(async () => {
    await closeDb();
  });

  const catalogSongsV1: Song[] = [
    {
      id: '001',
      title: 'அன்பின் தெய்வமே',
      lyrics: 'வரிகள் 1',
      categoryRaw: 'அ',
      categories: ['அ'],
    },
    {
      id: '042',
      title: 'காக்கும் தேவன்',
      lyrics: 'வரிகள் 42',
      categoryRaw: 'க',
      categories: ['க'],
    },
    {
      id: '299',
      title: 'விசேஷித்த பாடல்',
      lyrics: 'வரிகள் 299',
      categoryRaw: '....',
      categories: ['....'],
    },
  ];

  const metaV1: CatalogMetadata = {
    version: 1,
    alertMessage: 'v1',
    maxTamilNumber: 650,
    maxMalayalamNumber: 850,
    installedAt: 1000,
    songCount: catalogSongsV1.length,
    sheetCount: 0,
  };

  it('stores favorites with timestamps and allows toggling', async () => {
    await stageCandidateCatalog(1, catalogSongsV1, []);
    await activateCandidateCatalog(metaV1);

    expect(await isFavorite('001')).toBe(false);

    const ts1 = 1728000000000;
    await addFavorite('1', ts1); // Test normalization from '1' -> '001'

    expect(await isFavorite('001')).toBe(true);

    const records = await getAllFavoriteRecords();
    expect(records.length).toBe(1);
    expect(records[0].songId).toBe('001');
    expect(records[0].addedAt).toBe(ts1);

    await removeFavorite('001');
    expect(await isFavorite('001')).toBe(false);
  });

  it('guarantees favorites survive catalog upgrades without deletion', async () => {
    // 1. In v1 catalog, mark 001 and 042 as favorite
    await stageCandidateCatalog(1, catalogSongsV1, []);
    await activateCandidateCatalog(metaV1);

    await addFavorite('001', 100);
    await addFavorite('042', 200);

    // 2. Install v2 catalog
    const catalogSongsV2: Song[] = [
      {
        id: '001',
        title: 'அன்பின் தெய்வமே v2',
        lyrics: 'வரிகள் 1 v2',
        categoryRaw: 'அ',
        categories: ['அ'],
      },
      {
        id: '042',
        title: 'காக்கும் தேவன் v2',
        lyrics: 'வரிகள் 42 v2',
        categoryRaw: 'க',
        categories: ['க'],
      },
    ];
    const metaV2: CatalogMetadata = {
      version: 2,
      alertMessage: 'v2',
      maxTamilNumber: 650,
      maxMalayalamNumber: 850,
      installedAt: 2000,
      songCount: catalogSongsV2.length,
      sheetCount: 0,
    };

    await stageCandidateCatalog(2, catalogSongsV2, []);
    await activateCandidateCatalog(metaV2);

    // 3. Verify favorites remain intact and read from new catalog
    expect(await isFavorite('001')).toBe(true);
    expect(await isFavorite('042')).toBe(true);

    const details = await getFavoritesWithDetails(0); // Recently added sort
    expect(details.length).toBe(2);
    expect(details[0].song.id).toBe('042');
    expect(details[0].song.title).toBe('காக்கும் தேவன் v2');
    expect(details[1].song.id).toBe('001');
  });

  it('preserves missing catalog songs as unavailable placeholders instead of deleting them', async () => {
    // 1. Activate v1 and favorite song 299
    await stageCandidateCatalog(1, catalogSongsV1, []);
    await activateCandidateCatalog(metaV1);
    await addFavorite('299', 500);

    // 2. Install v2 where song 299 is completely removed from catalog
    const catalogSongsV2: Song[] = [
      {
        id: '001',
        title: 'அன்பின் தெய்வமே',
        lyrics: 'வரிகள் 1',
        categoryRaw: 'அ',
        categories: ['அ'],
      },
    ];
    const metaV2: CatalogMetadata = {
      version: 2,
      alertMessage: 'v2 without song 299',
      maxTamilNumber: 650,
      maxMalayalamNumber: 850,
      installedAt: 2000,
      songCount: catalogSongsV2.length,
      sheetCount: 0,
    };

    await stageCandidateCatalog(2, catalogSongsV2, []);
    await activateCandidateCatalog(metaV2);

    // 3. Verify song 299 is still in user favorites
    expect(await isFavorite('299')).toBe(true);

    const details = await getFavoritesWithDetails();
    expect(details.length).toBe(1);
    expect(details[0].song.id).toBe('299');
    expect(details[0].song.isUnavailable).toBe(true);
    expect(details[0].song.title).toBe('Song 299 (Unavailable)');
  });

  it('exports and imports favorites JSON backups correctly', async () => {
    await addFavorite('001', 100);
    await addFavorite('042', 200);

    const backup = await createFavoritesBackup();
    expect(backup.schemaVersion).toBe(1);
    expect(backup.app).toBe('thuthiyin-geethangal');
    expect(backup.favorites.length).toBe(2);

    // Clear favorites
    await removeFavorite('001');
    await removeFavorite('042');
    expect(await getAllFavoriteRecords()).toEqual([]);

    // Import from JSON string
    const jsonStr = JSON.stringify(backup);
    const result = await importFavoritesBackup(jsonStr);
    expect(result.importedCount).toBe(2);

    expect(await isFavorite('001')).toBe(true);
    expect(await isFavorite('042')).toBe(true);
  });

  it('persists and retrieves user preferences independently', async () => {
    let prefs = await getAllPreferences();
    expect(prefs.darkMode).toBe(false);
    expect(prefs.themePalette).toBe('blue');

    await setPreference(APP_CONSTANTS.KEY_DARK_MODE, true);
    await setPreference(APP_CONSTANTS.KEY_THEME_PALETTE, 'emerald');
    await setTextSizePreference(24);

    prefs = await getAllPreferences();
    expect(prefs.darkMode).toBe(true);
    expect(prefs.themePalette).toBe('emerald');
    expect(prefs.textSizeSp).toBe(24);

    // Clamping text size bounds
    const clampedMax = await setTextSizePreference(100);
    expect(clampedMax).toBe(38);

    const clampedMin = await setTextSizePreference(5);
    expect(clampedMin).toBe(12);
  });
});
