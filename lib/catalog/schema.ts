import { z } from 'zod';

/**
 * Runtime Zod validation schemas for inbound Firebase RTDB records
 * Ensures remote data is validated and typed before being written to IndexedDB.
 */

export const RawFirebaseSongRecordSchema = z.object({
  T: z.string().optional().default(''),
  L: z.string().optional().default(''),
  S: z.string().optional().default(''),
});

export const RawFirebaseSheetRecordSchema = z.object({
  T: z.string().optional().default(''),
  D: z.string().optional().default(''),
  I: z.string().optional().default(''),
  N: z.string().optional().default(''),
});

export const RawFirebaseRootCatalogSchema = z.object({
  songs: z
    .union([z.record(RawFirebaseSongRecordSchema), z.array(RawFirebaseSongRecordSchema.nullable())])
    .optional()
    .default({}),
  sheets: z
    .union([z.record(RawFirebaseSheetRecordSchema), z.array(RawFirebaseSheetRecordSchema.nullable())])
    .optional()
    .default({}),
  lastUpdateTimestamp: z.number().int().nonnegative().optional().default(0),
  alertmsg: z.string().optional().default(''),
  maxTamNumber: z.number().int().positive().optional().default(650),
  maxMalNumber: z.number().int().positive().optional().default(850),
});

export const SongSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  lyrics: z.string(),
  categoryRaw: z.string(),
  categories: z.array(z.string()),
  isUnavailable: z.boolean().optional(),
});

export const SheetEntrySchema = z.object({
  order: z.number().int().positive(),
  songId: z.string().min(1),
});

export const SongSheetSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  dateRaw: z.string(),
  dateIso: z.string().nullable(),
  imageUrl: z.string().nullable(),
  entries: z.array(SheetEntrySchema),
});

export const CatalogMetadataSchema = z.object({
  version: z.number().int().nonnegative(),
  alertMessage: z.string(),
  maxTamilNumber: z.number().int().positive(),
  maxMalayalamNumber: z.number().int().positive(),
  installedAt: z.number(),
  songCount: z.number().int().nonnegative(),
  sheetCount: z.number().int().nonnegative(),
});

export const FavoriteRecordSchema = z.object({
  songId: z.string().min(1),
  addedAt: z.number(),
});

export const UserPreferencesSchema = z.object({
  darkMode: z.boolean(),
  themePalette: z.enum(['blue', 'maroon', 'emerald', 'purple']),
  textSizeSp: z.number().min(12).max(38),
  hasCompletedFirstVisit: z.boolean(),
});
