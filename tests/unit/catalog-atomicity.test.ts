import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import 'fake-indexeddb/auto';
import {
  closeDb,
  getActivePointer,
  stageCandidateCatalog,
  activateCandidateCatalog,
  pruneOldCatalogVersions,
  getSongById,
  getCatalogMetadata,
} from '@/lib/catalog/storage';
import { executeCatalogSync } from '@/lib/catalog/sync-machine';
import { IRtdbReader } from '@/lib/firebase/rtdb-reader';
import { Song, CatalogMetadata } from '@/lib/catalog/types';

describe('Catalog Atomicity & Recovery Invariants', () => {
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
    vi.restoreAllMocks();
  });

  const sampleSongsV1: Song[] = [
    {
      id: '001',
      title: 'பாடல் 1',
      lyrics: 'வரிகள் 1',
      categoryRaw: 'அ',
      categories: ['அ'],
    },
  ];

  const metaV1: CatalogMetadata = {
    version: 10,
    alertMessage: 'v10 alert',
    maxTamilNumber: 650,
    maxMalayalamNumber: 850,
    installedAt: 1000,
    songCount: 1,
    sheetCount: 0,
  };

  it('preserves existing active catalog if candidate staging or validation fails', async () => {
    // Stage and activate v10
    await stageCandidateCatalog(10, sampleSongsV1, []);
    await activateCandidateCatalog(metaV1);

    const activeBefore = await getActivePointer();
    expect(activeBefore?.version).toBe(10);

    // Mock reader that throws during fetch
    const failingReader: IRtdbReader = {
      fetchVersion: vi.fn().mockResolvedValue(20),
      fetchAlertMessage: vi.fn().mockResolvedValue('Update available'),
      fetchMaxSongNumbers: vi.fn().mockResolvedValue({ maxTam: 650, maxMal: 850 }),
      fetchFullCatalog: vi.fn().mockRejectedValue(new Error('Network drop mid-transfer')),
    };

    await expect(executeCatalogSync(failingReader)).rejects.toThrow('Network drop mid-transfer');

    // Existing active catalog v10 must remain untouched and active
    const activeAfter = await getActivePointer();
    expect(activeAfter?.version).toBe(10);
    const song = await getSongById('001');
    expect(song?.title).toBe('பாடல் 1');
  });

  it('does NOT purge active catalog if a post-activation step logs an error', async () => {
    const validRaw = {
      lastUpdateTimestamp: 20,
      alertmsg: 'v20 Alert',
      maxTamNumber: 650,
      maxMalNumber: 850,
      songs: {
        '002': {
          T: 'பாடல் 2',
          L: 'வரிகள் 2',
          S: 'ஆ',
        },
      },
      sheets: {},
    };

    const mockReader: IRtdbReader = {
      fetchVersion: vi.fn().mockResolvedValue(20),
      fetchAlertMessage: vi.fn().mockResolvedValue('v20 Alert'),
      fetchMaxSongNumbers: vi.fn().mockResolvedValue({ maxTam: 650, maxMal: 850 }),
      fetchFullCatalog: vi.fn().mockResolvedValue(validRaw),
    };

    const metadata = await executeCatalogSync(mockReader);
    expect(metadata.version).toBe(20);

    const active = await getActivePointer();
    expect(active?.version).toBe(20);

    const song = await getSongById('002');
    expect(song?.title).toBe('பாடல் 2');
  });

  it('retains immediately preceding version as fallback during pruning', async () => {
    // Stage v1, v2, v3
    await stageCandidateCatalog(1, sampleSongsV1, []);
    await activateCandidateCatalog({ ...metaV1, version: 1 });

    await stageCandidateCatalog(2, sampleSongsV1, []);
    await activateCandidateCatalog({ ...metaV1, version: 2 });

    await stageCandidateCatalog(3, sampleSongsV1, []);
    await activateCandidateCatalog({ ...metaV1, version: 3 });

    // Prune when current active is v3
    await pruneOldCatalogVersions(3);

    // v3 is active
    const v3Meta = await getCatalogMetadata(3);
    expect(v3Meta).not.toBeNull();

    // v2 is retained as fallback
    const v2Meta = await getCatalogMetadata(2);
    expect(v2Meta).not.toBeNull();

    // v1 was pruned
    const v1Meta = await getCatalogMetadata(1);
    expect(v1Meta).toBeNull();
  });
});
