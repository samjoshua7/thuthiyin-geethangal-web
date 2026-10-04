/**
 * TypeScript Data Contracts for Thuthiyin Geethangal Catalog
 */

// Inbound Raw Network Types from Firebase RTDB
export interface RawFirebaseSongRecord {
  T?: string; // Title
  L?: string; // Lyrics (may contain literal escaped '\n' sequences)
  S?: string; // Classification category string
}

export interface RawFirebaseSheetRecord {
  T?: string; // Sheet Title
  D?: string; // Published Date string (expected dd-MM-yyyy)
  I?: string; // Remote Image URL
  N?: string; // Encoded song track pairs: e.g. "(1,5),(2,25)"
}

export interface RawFirebaseRootCatalog {
  songs?: Record<string, RawFirebaseSongRecord>;
  sheets?: Record<string, RawFirebaseSheetRecord>;
  lastUpdateTimestamp?: number;
  alertmsg?: string;
  maxTamNumber?: number;
  maxMalNumber?: number;
}

// Clean Domain Model Types (Stored & Rendered)
export interface Song {
  id: string; // Canonical 3-digit normalized ID, e.g. "001", "042", "299"
  title: string; // Trimmed title
  lyrics: string; // Unescaped multiline lyrics
  categoryRaw: string; // Raw classification string preserved exactly (e.g. "....", "mal", "அ")
  categories: string[]; // Parsed category tokens
  isUnavailable?: boolean; // Set to true if referenced in favorites but missing from catalog
}

export interface SheetEntry {
  order: number; // 1-based display order
  songId: string; // Normalized song ID reference
}

export interface SongSheet {
  id: string; // Sheet ID (e.g. "sheet_1")
  title: string; // Sheet Title
  dateRaw: string; // Original date string (e.g. "30-10-2024")
  dateIso: string | null; // ISO-8601 date string for chronological sorting ("2024-10-30")
  imageUrl: string | null; // Sanitized HTTPS URL
  entries: SheetEntry[]; // Parsed ordered track references
}

export interface CatalogMetadata {
  version: number; // Monotonically increasing version (from lastUpdateTimestamp)
  alertMessage: string; // Unescaped notification message
  maxTamilNumber: number; // Highest advertised Tamil song number
  maxMalayalamNumber: number; // Highest advertised Malayalam song number
  installedAt: number; // Local epoch timestamp when activated into IndexedDB
  songCount: number; // Total number of active songs in this version
  sheetCount: number; // Total number of active sheets in this version
}

export interface ActiveCatalogPointer {
  key: 'active';
  version: number;
  installedAt: number;
  songCount: number;
  sheetCount: number;
}

export interface FavoriteRecord {
  songId: string; // Normalized song ID
  addedAt: number; // Local epoch millisecond timestamp
}

export interface UserPreferences {
  darkMode: boolean;
  themePalette: 'blue' | 'maroon' | 'emerald' | 'purple';
  textSizeSp: number; // Stored in SP units (12 to 38)
  hasCompletedFirstVisit: boolean;
}
