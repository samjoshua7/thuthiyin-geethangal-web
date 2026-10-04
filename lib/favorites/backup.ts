import { z } from 'zod';
import { getDb } from '@/lib/catalog/storage';
import { getAllFavoriteRecords } from './storage';
import { normalizeSongId } from '@/lib/utils/song-number';
import { FavoriteRecord } from '@/lib/catalog/types';

export const FavoritesBackupSchema = z.object({
  schemaVersion: z.literal(1),
  app: z.literal('thuthiyin-geethangal'),
  exportedAt: z.string(),
  favorites: z.array(
    z.object({
      songId: z.string().min(1),
      addedAt: z.number().int().positive(),
    })
  ),
});

export type FavoritesBackup = z.infer<typeof FavoritesBackupSchema>;

/**
 * Exports all user favorites to a versioned JSON backup object.
 */
export async function createFavoritesBackup(): Promise<FavoritesBackup> {
  const records = await getAllFavoriteRecords();
  return {
    schemaVersion: 1,
    app: 'thuthiyin-geethangal',
    exportedAt: new Date().toISOString(),
    favorites: records.map((r) => ({
      songId: r.songId,
      addedAt: r.addedAt,
    })),
  };
}

/**
 * Validates and imports a JSON backup string into IndexedDB.
 * Merges with existing favorites without deleting any preexisting favorites.
 * Returns the count of imported/merged items.
 */
export async function importFavoritesBackup(jsonString: string): Promise<{ importedCount: number }> {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(jsonString);
  } catch {
    throw new Error('Invalid JSON format in backup file.');
  }

  const result = FavoritesBackupSchema.safeParse(parsedJson);
  if (!result.success) {
    throw new Error(`Backup validation failed: ${result.error.message}`);
  }

  const backupData = result.data;
  const db = await getDb();
  const tx = db.transaction('favorites', 'readwrite');
  const store = tx.objectStore('favorites');

  let importedCount = 0;
  for (const item of backupData.favorites) {
    const songId = normalizeSongId(item.songId);
    const existing = await store.get(songId);

    // If existing has newer timestamp or equal, retain existing, otherwise update
    const record: FavoriteRecord = {
      songId,
      addedAt: existing ? Math.min(existing.addedAt, item.addedAt) : item.addedAt,
    };

    await store.put(record);
    importedCount++;
  }

  await tx.done;
  return { importedCount };
}
