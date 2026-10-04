import { DBSchema } from 'idb';
import { Song, SongSheet, CatalogMetadata, ActiveCatalogPointer, FavoriteRecord } from './types';

export const DB_NAME = 'ThuthiyinGeethangalDB';
export const DB_VERSION = 1;

export interface StoredSongRecord extends Song {
  version: number; // Part of compound primary key: [version, id]
}

export interface StoredSheetRecord extends SongSheet {
  version: number; // Part of compound primary key: [version, id]
}

export interface StoredPreferenceRecord {
  key: string;
  value: unknown;
}

export interface ThuthiyinGeethangalDBSchema extends DBSchema {
  catalog_meta: {
    key: string;
    value: ActiveCatalogPointer;
  };
  catalog_versions: {
    key: number;
    value: CatalogMetadata;
  };
  songs: {
    key: [number, string]; // Compound key: [version, id]
    value: StoredSongRecord;
    indexes: {
      version_idx: number;
      version_category_idx: [number, string];
    };
  };
  sheets: {
    key: [number, string]; // Compound key: [version, id]
    value: StoredSheetRecord;
    indexes: {
      version_idx: number;
    };
  };
  favorites: {
    key: string; // Permanent user data: songId
    value: FavoriteRecord;
    indexes: {
      addedAt_idx: number;
    };
  };
  preferences: {
    key: string; // Permanent user data: preference key
    value: StoredPreferenceRecord;
  };
}
