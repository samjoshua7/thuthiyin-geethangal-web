import { IRtdbReader, RestRtdbReader } from '@/lib/firebase/rtdb-reader';
import {
  getActivePointer,
  stageCandidateCatalog,
  activateCandidateCatalog,
  purgeStagedVersion,
  pruneOldCatalogVersions,
  getCatalogMetadata,
  getCategoryCounts,
} from './storage';
import { Song, SongSheet, CatalogMetadata, RawFirebaseRootCatalog } from './types';
import { normalizeSongId } from '@/lib/utils/song-number';
import { unescapeLyrics, parseCategories, parseSheetNodes, parseSheetDate } from './parser';
import { RawFirebaseRootCatalogSchema } from './schema';
import { setPreference } from '@/lib/preferences/storage';
import { APP_CONSTANTS } from '@/lib/constants/strings';

export type SyncStatus =
  | 'idle'
  | 'checking_version'
  | 'up_to_date'
  | 'update_available'
  | 'downloading'
  | 'validating'
  | 'staging'
  | 'activating'
  | 'success'
  | 'failed';

export interface CheckUpdateResult {
  hasUpdate: boolean;
  activeVersion: number;
  serverVersion: number;
  alertMessage: string;
}

export interface SyncProgressUpdate {
  status: SyncStatus;
  message?: string;
  error?: string;
  version?: number;
}

/**
 * Normalizes and validates raw Firebase catalog into clean domain models.
 */
export function normalizeCatalogPayload(raw: RawFirebaseRootCatalog): {
  songs: Song[];
  sheets: SongSheet[];
  metadata: CatalogMetadata;
} {
  // Validate root structure
  const validated = RawFirebaseRootCatalogSchema.parse(raw);

  const songs: Song[] = [];
  const rawSongs = validated.songs || {};
  const songEntries = Array.isArray(rawSongs)
    ? rawSongs.map((s, idx) => [String(idx), s] as const).filter(([_, s]) => s != null)
    : Object.entries(rawSongs);

  for (const [key, rawSong] of songEntries) {
    if (!rawSong) continue;
    const id = normalizeSongId(key);
    const title = (rawSong.T || '').trim() || `Song ${id}`;
    const lyrics = unescapeLyrics(rawSong.L);
    const categoryRaw = (rawSong.S || '').trim();
    const categories = parseCategories(categoryRaw);

    songs.push({
      id,
      title,
      lyrics,
      categoryRaw,
      categories,
    });
  }

  // Must have at least 1 valid song
  if (songs.length === 0) {
    throw new Error('Candidate catalog contains 0 songs. Validation rejected.');
  }

  const sheets: SongSheet[] = [];
  const rawSheets = validated.sheets || {};
  const sheetEntries = Array.isArray(rawSheets)
    ? rawSheets.map((sh, idx) => [String(idx), sh] as const).filter(([_, sh]) => sh != null)
    : Object.entries(rawSheets);

  for (const [key, rawSheet] of sheetEntries) {
    if (!rawSheet) continue;
    const id = key.trim();
    const title = (rawSheet.T || '').trim() || `Sheet ${id}`;
    const dateRaw = (rawSheet.D || '').trim();
    const dateIso = parseSheetDate(dateRaw);
    const imageUrl = (rawSheet.I || '').trim() || null;
    const entries = parseSheetNodes(rawSheet.N);

    sheets.push({
      id,
      title,
      dateRaw,
      dateIso,
      imageUrl,
      entries,
    });
  }

  const version = validated.lastUpdateTimestamp || 1;
  const alertMessage = unescapeLyrics(validated.alertmsg);
  const maxTamilNumber = validated.maxTamNumber || 650;
  const maxMalayalamNumber = validated.maxMalNumber || 850;

  const metadata: CatalogMetadata = {
    version,
    alertMessage,
    maxTamilNumber,
    maxMalayalamNumber,
    installedAt: Date.now(),
    songCount: songs.length,
    sheetCount: sheets.length,
  };

  return { songs, sheets, metadata };
}

/**
 * Checks for updates by querying only the remote version (~20 bytes).
 */
export async function checkForCatalogUpdates(
  reader: IRtdbReader = new RestRtdbReader()
): Promise<CheckUpdateResult> {
  const active = await getActivePointer();
  const activeVersion = active ? active.version : 0;

  const serverVersion = await reader.fetchVersion();
  const alertMessage = await reader.fetchAlertMessage();

  return {
    hasUpdate: serverVersion > activeVersion,
    activeVersion,
    serverVersion,
    alertMessage,
  };
}

/**
 * Executes full catalog synchronization:
 * 1. Downloads complete candidate payload.
 * 2. Validates schema and integrity constraints.
 * 3. Stages into IndexedDB under compound key [candidateVersion, id].
 * 4. Atomically activates by updating catalog_meta pointer.
 * 5. On failure, active catalog remains untouched; staged candidate is purged.
 */
export async function executeCatalogSync(
  reader: IRtdbReader = new RestRtdbReader(),
  onProgress?: (progress: SyncProgressUpdate) => void
): Promise<CatalogMetadata> {
  const updateProgress = (update: SyncProgressUpdate) => {
    if (onProgress) onProgress(update);
  };

  let candidateVersion = 0;
  let isActivated = false;

  try {
    // 1. Download
    updateProgress({ status: 'downloading', message: 'Downloading complete catalog datasets…' });
    const rawCatalog = await reader.fetchFullCatalog();

    // 2. Validate
    updateProgress({ status: 'validating', message: 'Validating hymn and sheet records…' });
    const { songs, sheets, metadata } = normalizeCatalogPayload(rawCatalog);
    candidateVersion = metadata.version;

    // 3. Stage candidate
    updateProgress({
      status: 'staging',
      message: `Staging ${songs.length} hymns under candidate v${candidateVersion}…`,
      version: candidateVersion,
    });
    await stageCandidateCatalog(candidateVersion, songs, sheets);

    // 4. Atomic Commit
    updateProgress({ status: 'activating', message: 'Activating new lyrics catalog…', version: candidateVersion });
    await activateCandidateCatalog(metadata);
    isActivated = true;

    // 5. Post-activation Readability Verification
    const verifiedMeta = await getCatalogMetadata(candidateVersion);
    const categoryCounts = await getCategoryCounts();
    if (!verifiedMeta || Object.keys(categoryCounts).length === 0) {
      throw new Error(
        `Catalog integrity check failed after activation for version ${candidateVersion}: metadata or categories missing.`
      );
    }

    // 6. Mark first visit complete in preferences (fail-safe: logged if fails, does not abort catalog)
    try {
      await setPreference(APP_CONSTANTS.KEY_IS_FIRST_VISIT, true);
    } catch (prefErr) {
      console.warn('Failed to update first visit preference after catalog activation:', prefErr);
    }

    // 7. Asynchronously prune older versions in background (preserving immediate predecessor)
    pruneOldCatalogVersions(candidateVersion).catch((err) => {
      console.warn('Background pruning of old versions had warning:', err);
    });

    updateProgress({ status: 'success', message: 'Catalog activated successfully.', version: candidateVersion });
    return metadata;
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);

    // Critical: Only purge staged candidate if activation has NOT occurred
    if (candidateVersion > 0 && !isActivated) {
      try {
        await purgeStagedVersion(candidateVersion);
      } catch (purgeErr) {
        console.warn(`Failed to purge uncommitted staging version ${candidateVersion}:`, purgeErr);
      }
    }

    updateProgress({ status: 'failed', error: errorMsg });
    throw new Error(`Catalog synchronization failed: ${errorMsg}`);
  }
}
