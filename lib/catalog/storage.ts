import { openDB, IDBPDatabase } from 'idb';
import {
  DB_NAME,
  DB_VERSION,
  ThuthiyinGeethangalDBSchema,
  StoredSongRecord,
  StoredSheetRecord,
} from './idb-schema';
import {
  Song,
  SongSheet,
  CatalogMetadata,
  ActiveCatalogPointer,
} from './types';
import { compareSongNumbers, compareTitles, normalizeSongId } from '@/lib/utils/song-number';

let dbPromise: Promise<IDBPDatabase<ThuthiyinGeethangalDBSchema>> | null = null;

export async function getDb(): Promise<IDBPDatabase<ThuthiyinGeethangalDBSchema>> {
  if (!dbPromise) {
    dbPromise = openDB<ThuthiyinGeethangalDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion, newVersion, transaction) {
        // Store 1: catalog_meta (Single active version pointer)
        if (!db.objectStoreNames.contains('catalog_meta')) {
          db.createObjectStore('catalog_meta', { keyPath: 'key' });
        }

        // Store 2: catalog_versions (Metadata history)
        if (!db.objectStoreNames.contains('catalog_versions')) {
          db.createObjectStore('catalog_versions', { keyPath: 'version' });
        }

        // Store 3: songs (Compound key: [version, id])
        if (!db.objectStoreNames.contains('songs')) {
          const songStore = db.createObjectStore('songs', { keyPath: ['version', 'id'] });
          songStore.createIndex('version_idx', 'version');
          songStore.createIndex('version_category_idx', ['version', 'categoryRaw']);
        }

        // Store 4: sheets (Compound key: [version, id])
        if (!db.objectStoreNames.contains('sheets')) {
          const sheetStore = db.createObjectStore('sheets', { keyPath: ['version', 'id'] });
          sheetStore.createIndex('version_idx', 'version');
        }

        // Store 5: favorites (Permanent user data - key: songId)
        if (!db.objectStoreNames.contains('favorites')) {
          const favStore = db.createObjectStore('favorites', { keyPath: 'songId' });
          favStore.createIndex('addedAt_idx', 'addedAt');
        }

        // Store 6: preferences (Permanent user data - key: string)
        if (!db.objectStoreNames.contains('preferences')) {
          db.createObjectStore('preferences', { keyPath: 'key' });
        }
      },
    });
  }
  return dbPromise;
}

/**
 * Closes the active DB connection (useful in test teardown).
 */
export async function closeDb(): Promise<void> {
  if (dbPromise) {
    const db = await dbPromise;
    db.close();
    dbPromise = null;
  }
}

/**
 * Retrieves the currently active catalog version pointer.
 */
export async function getActivePointer(): Promise<ActiveCatalogPointer | null> {
  const db = await getDb();
  const pointer = await db.get('catalog_meta', 'active');
  return pointer || null;
}

/**
 * Directly sets the active catalog pointer to a known version.
 * Used by the recovery path to restore a previous valid version.
 * Never purges songs, sheets, favorites, or preferences.
 */
export async function setActivePointer(version: number, meta: CatalogMetadata): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(['catalog_meta'], 'readwrite');
  const pointer: ActiveCatalogPointer = {
    key: 'active',
    version,
    installedAt: meta.installedAt,
    songCount: meta.songCount,
    sheetCount: meta.sheetCount,
  };
  await tx.objectStore('catalog_meta').put(pointer);
  await tx.done;
}

/**
 * Returns all known catalog version numbers from catalog_versions.
 */
export async function getAllCatalogVersions(): Promise<number[]> {
  const db = await getDb();
  const keys = await db.getAllKeys('catalog_versions');
  return (keys as number[]).filter((k) => typeof k === 'number').sort((a, b) => b - a);
}

/**
 * Retrieves metadata for a specific catalog version.
 */
export async function getCatalogMetadata(version: number): Promise<CatalogMetadata | null> {
  const db = await getDb();
  const meta = await db.get('catalog_versions', version);
  return meta || null;
}

/** Verifies that a stored catalog version is complete and readable. */
export async function validateCatalogVersion(version: number): Promise<boolean> {
  const db = await getDb();
  const metadata = await db.get('catalog_versions', version);
  if (!metadata || metadata.songCount < 1) return false;

  const tx = db.transaction(['songs', 'sheets'], 'readonly');
  const songCount = await tx.objectStore('songs').index('version_idx').count(version);
  const sheetCount = await tx.objectStore('sheets').index('version_idx').count(version);
  await tx.done;
  return songCount === metadata.songCount && sheetCount === metadata.sheetCount;
}

/** Restores the newest validated predecessor when the active pointer is corrupt. */
export async function ensureActiveCatalogIntegrity(): Promise<ActiveCatalogPointer | null> {
  const active = await getActivePointer();
  if (!active) return null;
  if (await validateCatalogVersion(active.version)) return active;

  const versions = await getAllCatalogVersions();
  for (const version of versions) {
    if (version === active.version || !(await validateCatalogVersion(version))) continue;
    const metadata = await getCatalogMetadata(version);
    if (!metadata) continue;
    await setActivePointer(version, metadata);
    return getActivePointer();
  }
  throw new Error('No validated local song catalog is available for recovery.');
}

/**
 * Stages a candidate catalog under version `candidateVersion` without affecting the active catalog.
 * Both songs and sheets are written with compound keys [candidateVersion, id].
 */
export async function stageCandidateCatalog(
  candidateVersion: number,
  songs: Song[],
  sheets: SongSheet[]
): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(['songs', 'sheets'], 'readwrite');

  const songStore = tx.objectStore('songs');
  for (const song of songs) {
    const record: StoredSongRecord = {
      ...song,
      version: candidateVersion,
    };
    await songStore.put(record);
  }

  const sheetStore = tx.objectStore('sheets');
  for (const sheet of sheets) {
    const record: StoredSheetRecord = {
      ...sheet,
      version: candidateVersion,
    };
    await sheetStore.put(record);
  }

  await tx.done;
}

/**
 * Atomically activates a candidate catalog version.
 * Updates catalog_versions and catalog_meta['active'] in a single transaction.
 */
export async function activateCandidateCatalog(metadata: CatalogMetadata): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(['catalog_meta', 'catalog_versions'], 'readwrite');

  const versionStore = tx.objectStore('catalog_versions');
  await versionStore.put(metadata);

  const metaStore = tx.objectStore('catalog_meta');
  const pointer: ActiveCatalogPointer = {
    key: 'active',
    version: metadata.version,
    installedAt: metadata.installedAt,
    songCount: metadata.songCount,
    sheetCount: metadata.sheetCount,
  };
  await metaStore.put(pointer);

  await tx.done;
}

/**
 * Purges a candidate version that failed validation or was aborted.
 * Active catalog remains completely untouched.
 */
export async function purgeStagedVersion(versionToPurge: number): Promise<void> {
  const db = await getDb();
  const active = await getActivePointer();
  // Safety guard: never purge the active version
  if (active && active.version === versionToPurge) {
    throw new Error(`Cannot purge version ${versionToPurge} because it is currently active.`);
  }

  const tx = db.transaction(['songs', 'sheets', 'catalog_versions'], 'readwrite');

  // Delete songs matching version_idx
  const songIdx = tx.objectStore('songs').index('version_idx');
  let songCursor = await songIdx.openCursor(versionToPurge);
  while (songCursor) {
    await songCursor.delete();
    songCursor = await songCursor.continue();
  }

  // Delete sheets matching version_idx
  const sheetIdx = tx.objectStore('sheets').index('version_idx');
  let sheetCursor = await sheetIdx.openCursor(versionToPurge);
  while (sheetCursor) {
    await sheetCursor.delete();
    sheetCursor = await sheetCursor.continue();
  }

  // Delete from versions
  await tx.objectStore('catalog_versions').delete(versionToPurge);

  await tx.done;
}

/**
 * Prunes older versions after a successful candidate activation to free device storage.
 */
export async function pruneOldCatalogVersions(currentActiveVersion: number): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(['songs', 'sheets', 'catalog_versions'], 'readwrite');

  const versionsStore = tx.objectStore('catalog_versions');
  const allKeys = await versionsStore.getAllKeys();
  const allVersions = (allKeys as number[]).filter((v) => typeof v === 'number');

  // Retain immediately preceding version as a recoverable fallback
  const older = allVersions.filter((v) => v < currentActiveVersion).sort((a, b) => b - a);
  const toDelete = older.slice(1); // keeps older[0] intact

  for (const v of toDelete) {
    // Delete old songs
    const songIdx = tx.objectStore('songs').index('version_idx');
    let songCursor = await songIdx.openCursor(v);
    while (songCursor) {
      await songCursor.delete();
      songCursor = await songCursor.continue();
    }

    // Delete old sheets
    const sheetIdx = tx.objectStore('sheets').index('version_idx');
    let sheetCursor = await sheetIdx.openCursor(v);
    while (sheetCursor) {
      await sheetCursor.delete();
      sheetCursor = await sheetCursor.continue();
    }

    // Delete old version metadata
    await versionsStore.delete(v);
  }

  await tx.done;
}

/**
 * Fetches a single song by normalized ID from the currently active catalog.
 */
export async function getSongById(rawId: string): Promise<Song | null> {
  const active = await getActivePointer();
  if (!active) return null;

  const db = await getDb();
  const id = normalizeSongId(rawId);
  const record = await db.get('songs', [active.version, id]);
  return record || null;
}

/**
 * Fetches all songs in the currently active catalog, sorted according to sortOption:
 * 0 = Alphabetical Order (default)
 * 1 = Firebase Stored Order (numeric by ID)
 */
export async function getAllSongs(sortOption = 0): Promise<Song[]> {
  const active = await getActivePointer();
  if (!active) return [];

  const db = await getDb();
  const songIdx = db.transaction('songs').store.index('version_idx');
  const records = await songIdx.getAll(active.version);

  const songs: Song[] = records.map(({ version, ...song }) => song);

  if (sortOption === 1) {
    songs.sort((a, b) => compareSongNumbers(a.id, b.id));
  } else {
    songs.sort((a, b) => compareTitles(a.title, b.title));
  }

  return songs;
}

/**
 * Fetches songs filtered by category ('ALL', '....', 'mal', or a Tamil letter).
 */
export async function getSongsByCategory(category: string, sortOption = 0): Promise<Song[]> {
  const all = await getAllSongs(sortOption);
  if (category === 'ALL') {
    return all;
  }
  return all.filter((song) => {
    if (category === '....') {
      return song.categoryRaw === '....' || song.categories.includes('....');
    }
    if (category === 'mal') {
      return song.categoryRaw === 'mal' || song.categories.includes('mal');
    }
    return song.categoryRaw === category || song.categories.includes(category);
  });
}

/**
 * Returns category counts across all categories for the active catalog.
 */
export async function getCategoryCounts(): Promise<Record<string, number>> {
  const all = await getAllSongs(1);
  const counts: Record<string, number> = {
    ALL: all.length,
    '....': 0,
    mal: 0,
  };

  for (const song of all) {
    const raw = song.categoryRaw.trim();
    if (raw === '....') {
      counts['....'] = (counts['....'] || 0) + 1;
    } else if (raw === 'mal') {
      counts['mal'] = (counts['mal'] || 0) + 1;
    } else {
      counts[raw] = (counts[raw] || 0) + 1;
    }
  }

  return counts;
}

/**
 * Fetches all song sheets in the active catalog, sorted:
 * 0 = Sort by date (descending)
 * 1 = Sort by name (alphabetical)
 */
export async function getAllSongSheets(sortOption = 0): Promise<SongSheet[]> {
  const active = await getActivePointer();
  if (!active) return [];

  const db = await getDb();
  const sheetIdx = db.transaction('sheets').store.index('version_idx');
  const records = await sheetIdx.getAll(active.version);

  const sheets: SongSheet[] = records.map(({ version, ...sheet }) => sheet);

  if (sortOption === 1) {
    sheets.sort((a, b) => compareTitles(a.title, b.title));
  } else {
    sheets.sort((a, b) => {
      const dateA = a.dateIso || '';
      const dateB = b.dateIso || '';
      return dateB.localeCompare(dateA);
    });
  }

  return sheets;
}

/**
 * Fetches a single song sheet by ID.
 */
export async function getSongSheetById(id: string): Promise<SongSheet | null> {
  const active = await getActivePointer();
  if (!active) return null;

  const db = await getDb();
  const record = await db.get('sheets', [active.version, id]);
  return record || null;
}
