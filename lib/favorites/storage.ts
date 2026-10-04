import { getDb } from '@/lib/catalog/storage';
import { getSongById } from '@/lib/catalog/storage';
import { FavoriteRecord, Song } from '@/lib/catalog/types';
import { compareSongNumbers, compareTitles, normalizeSongId } from '@/lib/utils/song-number';
import { STRINGS } from '@/lib/constants/strings';

/**
 * Adds a song to favorites with an explicit epoch millisecond timestamp.
 * If already a favorite, updates the timestamp.
 */
export async function addFavorite(rawSongId: string, timestamp = Date.now()): Promise<void> {
  const db = await getDb();
  const songId = normalizeSongId(rawSongId);
  const record: FavoriteRecord = {
    songId,
    addedAt: timestamp,
  };
  await db.put('favorites', record);
}

/**
 * Removes a song from favorites.
 */
export async function removeFavorite(rawSongId: string): Promise<void> {
  const db = await getDb();
  const songId = normalizeSongId(rawSongId);
  await db.delete('favorites', songId);
}

/**
 * Checks if a song is currently marked as favorite.
 */
export async function isFavorite(rawSongId: string): Promise<boolean> {
  const db = await getDb();
  const songId = normalizeSongId(rawSongId);
  const record = await db.get('favorites', songId);
  return Boolean(record);
}

/**
 * Returns all raw favorite records from IndexedDB.
 */
export async function getAllFavoriteRecords(): Promise<FavoriteRecord[]> {
  const db = await getDb();
  return db.getAll('favorites');
}

export interface FavoriteSongItem {
  song: Song;
  addedAt: number;
}

/**
 * Fetches all user favorites joined with their catalog song details, sorted according to sortOption:
 * 0 = Recently added (timestamp descending)
 * 1 = By song number (numeric ascending)
 * 2 = Alphabetical order (title)
 *
 * Missing songs in current catalog are NEVER deleted; they are returned with `isUnavailable: true`
 * and title formatted as "Song {id} (Unavailable)".
 */
export async function getFavoritesWithDetails(sortOption = 0): Promise<FavoriteSongItem[]> {
  const records = await getAllFavoriteRecords();
  if (records.length === 0) {
    return [];
  }

  const items: FavoriteSongItem[] = [];

  for (const record of records) {
    const song = await getSongById(record.songId);
    if (song) {
      items.push({
        song,
        addedAt: record.addedAt,
      });
    } else {
      // Song exists in user favorites but missing from the active catalog
      const unavailableSong: Song = {
        id: record.songId,
        title: STRINGS.songUnavailableFormat(record.songId),
        lyrics: '',
        categoryRaw: '',
        categories: [],
        isUnavailable: true,
      };
      items.push({
        song: unavailableSong,
        addedAt: record.addedAt,
      });
    }
  }

  // Apply sorting
  if (sortOption === 0) {
    // Recently added: newer timestamps first
    items.sort((a, b) => b.addedAt - a.addedAt);
  } else if (sortOption === 1) {
    // By song number: numeric ascending
    items.sort((a, b) => compareSongNumbers(a.song.id, b.song.id));
  } else if (sortOption === 2) {
    // Alphabetical order: title ascending
    items.sort((a, b) => compareTitles(a.song.title, b.song.title));
  }

  return items;
}
