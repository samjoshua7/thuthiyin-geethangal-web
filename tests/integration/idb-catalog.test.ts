import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import 'fake-indexeddb/auto';
import {
  getDb,
  closeDb,
  getActivePointer,
  stageCandidateCatalog,
  activateCandidateCatalog,
  purgeStagedVersion,
  pruneOldCatalogVersions,
  getSongById,
  getAllSongs,
  getSongsByCategory,
  getCategoryCounts,
} from '@/lib/catalog/storage';
import { Song, CatalogMetadata } from '@/lib/catalog/types';

describe('IndexedDB Catalog Storage: Atomic Staging & Rollback', () => {
  beforeEach(async () => {
    // Fresh DB for each test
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

  const sampleSongsV1: Song[] = [
    {
      id: '001',
      title: 'அன்பின் தெய்வமே',
      lyrics: 'அன்பின் தெய்வமே உம்மைப் பாடுவேன்\nஅல்லேலூயா',
      categoryRaw: 'அ',
      categories: ['அ'],
    },
    {
      id: '042',
      title: 'காக்கும் தேவன்',
      lyrics: 'காக்கும் தேவன் நம்மை காப்பாரே',
      categoryRaw: 'க',
      categories: ['க'],
    },
    {
      id: '299',
      title: 'விசேஷித்த பாடல்',
      lyrics: 'விசேஷித்த பாடல் வரிகள்',
      categoryRaw: '....',
      categories: ['....'],
    },
    {
      id: '701',
      title: 'ദൈവമേ',
      lyrics: 'ദൈവമേ ഞങ്ങളുടെ രക്ഷിതാവേ',
      categoryRaw: 'mal',
      categories: ['mal'],
    },
  ];

  const metaV1: CatalogMetadata = {
    version: 1,
    alertMessage: 'Welcome to Thuthiyin Geethangal v1',
    maxTamilNumber: 650,
    maxMalayalamNumber: 850,
    installedAt: 1000000,
    songCount: sampleSongsV1.length,
    sheetCount: 0,
  };

  it('stages candidate v1 and activates atomically', async () => {
    // Prior to activation, no active catalog exists
    const initialPointer = await getActivePointer();
    expect(initialPointer).toBeNull();

    // Stage v1
    await stageCandidateCatalog(1, sampleSongsV1, []);

    // Pointer is still null because activation transaction has not run
    expect(await getActivePointer()).toBeNull();

    // Activate v1 atomically
    await activateCandidateCatalog(metaV1);

    const activePointer = await getActivePointer();
    expect(activePointer).not.toBeNull();
    expect(activePointer?.version).toBe(1);
    expect(activePointer?.songCount).toBe(4);

    // Verify reading song by ID
    const song299 = await getSongById('299');
    expect(song299).not.toBeNull();
    expect(song299?.title).toBe('விசேஷித்த பாடல்');
    expect(song299?.categoryRaw).toBe('....');

    // Verify special category lookup
    const dotSongs = await getSongsByCategory('....');
    expect(dotSongs.length).toBe(1);
    expect(dotSongs[0].id).toBe('299');

    // Verify Malayalam lookup
    const malSongs = await getSongsByCategory('mal');
    expect(malSongs.length).toBe(1);
    expect(malSongs[0].id).toBe('701');

    // Verify category counts
    const counts = await getCategoryCounts();
    expect(counts['ALL']).toBe(4);
    expect(counts['....']).toBe(1);
    expect(counts['mal']).toBe(1);
    expect(counts['அ']).toBe(1);
    expect(counts['க']).toBe(1);
  });

  it('preserves active v1 catalog completely when candidate v2 staging fails or is aborted', async () => {
    // 1. Setup active v1
    await stageCandidateCatalog(1, sampleSongsV1, []);
    await activateCandidateCatalog(metaV1);

    expect((await getActivePointer())?.version).toBe(1);

    // 2. Stage candidate v2
    const sampleSongsV2: Song[] = [
      {
        id: '001',
        title: 'அன்பின் தெய்வமே v2 Updated',
        lyrics: 'Updated lyrics',
        categoryRaw: 'அ',
        categories: ['அ'],
      },
      {
        id: '999',
        title: 'New Song v2',
        lyrics: 'New lyrics',
        categoryRaw: 'ந',
        categories: ['ந'],
      },
    ];
    await stageCandidateCatalog(2, sampleSongsV2, []);

    // Active pointer must still point to v1
    expect((await getActivePointer())?.version).toBe(1);

    // Song 001 from active v1 must still have original title
    const song001BeforeRollback = await getSongById('001');
    expect(song001BeforeRollback?.title).toBe('அன்பின் தெய்வமே');

    // 3. Simulate failure: abort/purge candidate v2
    await purgeStagedVersion(2);

    // Active pointer is STILL v1
    const activeAfterFailure = await getActivePointer();
    expect(activeAfterFailure?.version).toBe(1);

    // All v1 songs remain 100% intact and uncorrupted
    const allSongs = await getAllSongs();
    expect(allSongs.length).toBe(4);
    expect(await getSongById('299')).not.toBeNull();
  });

  it('activates v2 and prunes old v1 records cleanly', async () => {
    // 1. Activate v1
    await stageCandidateCatalog(1, sampleSongsV1, []);
    await activateCandidateCatalog(metaV1);

    // 2. Stage and activate v2
    const sampleSongsV2: Song[] = [
      {
        id: '001',
        title: 'அன்பின் தெய்வமே v2',
        lyrics: 'Lyrics v2',
        categoryRaw: 'அ',
        categories: ['அ'],
      },
      {
        id: '002',
        title: 'இரண்டாம் பாடல்',
        lyrics: 'Lyrics 2',
        categoryRaw: 'இ',
        categories: ['இ'],
      },
    ];
    const metaV2: CatalogMetadata = {
      version: 2,
      alertMessage: 'Updated to v2',
      maxTamilNumber: 650,
      maxMalayalamNumber: 850,
      installedAt: 2000000,
      songCount: sampleSongsV2.length,
      sheetCount: 0,
    };

    await stageCandidateCatalog(2, sampleSongsV2, []);
    await activateCandidateCatalog(metaV2);

    expect((await getActivePointer())?.version).toBe(2);

    // Active song 001 is now from v2
    const activeSong1 = await getSongById('001');
    expect(activeSong1?.title).toBe('அன்பின் தெய்வமே v2');

    // 3. Prune old versions
    await pruneOldCatalogVersions(2);

    // Active catalog remains fully functional with 2 songs
    const currentSongs = await getAllSongs();
    expect(currentSongs.length).toBe(2);
  });
});
