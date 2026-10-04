import { describe, it, expect } from 'vitest';
import 'fake-indexeddb/auto';
import { RestRtdbReader } from '@/lib/firebase/rtdb-reader';
import { executeCatalogSync, checkForCatalogUpdates } from '@/lib/catalog/sync-machine';
import { getActivePointer, getAllSongs, getCategoryCounts } from '@/lib/catalog/storage';

describe('Live Firebase RTDB Integration (Read-Only Verification)', () => {
  it('connects to live Firebase RTDB and queries version without errors', async () => {
    const reader = new RestRtdbReader('https://thuthiyin-geethangal-2-default-rtdb.firebaseio.com');
    const version = await reader.fetchVersion();
    expect(typeof version).toBe('number');
    expect(version).toBeGreaterThan(0);

    const alertMsg = await reader.fetchAlertMessage();
    expect(typeof alertMsg).toBe('string');

    const { maxTam, maxMal } = await reader.fetchMaxSongNumbers();
    expect(maxTam).toBeGreaterThan(0);
    expect(maxMal).toBeGreaterThan(0);

    console.log(`Live Firebase Check: version=${version}, maxTam=${maxTam}, maxMal=${maxMal}, alert="${alertMsg.slice(0, 30)}..."`);
  }, 15000);

  it('performs complete catalog download, validation, staging, and atomic activation from live RTDB', async () => {
    const reader = new RestRtdbReader('https://thuthiyin-geethangal-2-default-rtdb.firebaseio.com');
    
    // Execute live sync into in-memory IndexedDB
    const result = await executeCatalogSync(reader);
    expect(result.success).toBe(true);
    expect(result.metadata).toBeDefined();
    const meta = result.metadata!;
    expect(meta.version).toBeGreaterThan(0);
    expect(meta.songCount).toBeGreaterThan(100); // Production has hundreds of songs

    // Verify pointer in IndexedDB
    const active = await getActivePointer();
    expect(active).not.toBeNull();
    expect(active?.version).toBe(meta.version);
    expect(active?.songCount).toBe(meta.songCount);

    // Verify songs in IndexedDB
    const songs = await getAllSongs();
    expect(songs.length).toBe(meta.songCount);

    // Verify category counts
    const counts = await getCategoryCounts();
    expect(counts['ALL']).toBe(meta.songCount);
    expect(counts['....']).toBeGreaterThanOrEqual(1); // Song 299 should exist

    console.log(`Live Sync Success: Loaded ${meta.songCount} hymns, ${meta.sheetCount} sheets. Song 299 category '....' count: ${counts['....']}`);
  }, 30000);
});
