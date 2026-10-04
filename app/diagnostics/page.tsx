'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { SyncIcon } from '@/components/icons/SyncIcon';
import { SettingsIcon } from '@/components/icons/SettingsIcon';
import { ThreeDotsIcon } from '@/components/icons/ThreeDotsIcon';
import {
  getActivePointer,
  getCatalogMetadata,
  getAllSongs,
  getCategoryCounts,
  getAllSongSheets,
} from '@/lib/catalog/storage';
import {
  checkForCatalogUpdates,
  executeCatalogSync,
  SyncProgressUpdate,
} from '@/lib/catalog/sync-machine';
import {
  addFavorite,
  removeFavorite,
  isFavorite,
  getFavoritesWithDetails,
} from '@/lib/favorites/storage';
import {
  createFavoritesBackup,
  importFavoritesBackup,
} from '@/lib/favorites/backup';
import {
  getAllPreferences,
  setPreference,
  setTextSizePreference,
} from '@/lib/preferences/storage';
import { wakeLockController, WakeLockState } from '@/lib/pwa/wake-lock';
import {
  ActiveCatalogPointer,
  CatalogMetadata,
  Song,
  UserPreferences,
} from '@/lib/catalog/types';
import { APP_CONSTANTS, STRINGS } from '@/lib/constants/strings';

export default function DiagnosticPage() {
  const [activePointer, setActivePointer] = useState<ActiveCatalogPointer | null>(null);
  const [activeMeta, setActiveMeta] = useState<CatalogMetadata | null>(null);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [sampleSongs, setSampleSongs] = useState<Song[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [wakeLockState, setWakeLockState] = useState<WakeLockState>('released');

  const [syncProgress, setSyncProgress] = useState<SyncProgressUpdate>({ status: 'idle' });
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [statusColor, setStatusColor] = useState<string>('var(--color-status-gray)');

  const [favoritesList, setFavoritesList] = useState<{ id: string; title: string; addedAt: number }[]>([]);
  const [backupJson, setBackupJson] = useState<string>('');

  // Load local state from IndexedDB
  const refreshLocalState = async () => {
    try {
      const pointer = await getActivePointer();
      setActivePointer(pointer);

      if (pointer) {
        const meta = await getCatalogMetadata(pointer.version);
        setActiveMeta(meta);
        setStatusColor('var(--color-status-synced)');

        const counts = await getCategoryCounts();
        setCategoryCounts(counts);

        const songs = await getAllSongs(0);
        setSampleSongs(songs.slice(0, 5));
      } else {
        setStatusColor('var(--color-status-gray)');
      }

      const prefs = await getAllPreferences();
      setPreferences(prefs);
      document.documentElement.setAttribute('data-theme', prefs.darkMode ? 'dark' : 'light');
      document.documentElement.setAttribute('data-palette', prefs.themePalette);

      const favs = await getFavoritesWithDetails(0);
      setFavoritesList(favs.map((f) => ({ id: f.song.id, title: f.song.title, addedAt: f.addedAt })));
    } catch (err) {
      console.error('Error refreshing local state:', err);
    }
  };

  useEffect(() => {
    refreshLocalState();
    if (typeof window !== 'undefined' && window.location.search.includes('autosync=1')) {
      handleExecuteSync().then(async () => {
        await addFavorite('191');
      });
    }
    const unsubscribe = wakeLockController.subscribe((state) => {
      setWakeLockState(state);
    });
    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update check
  const handleCheckForUpdates = async () => {
    setStatusMessage('Checking server for updates…');
    try {
      const result = await checkForCatalogUpdates();
      if (result.hasUpdate) {
        setStatusColor('var(--color-status-update)');
        setStatusMessage(
          `Update Available! Server has v${result.serverVersion} (Local is v${result.activeVersion}). Message: ${result.alertMessage}`
        );
      } else {
        setStatusColor('var(--color-status-synced)');
        setStatusMessage(`Lyrics are up to date. Active version is v${result.activeVersion}.`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setStatusColor('var(--color-status-gray)');
      setStatusMessage(`Update check failed: ${msg}`);
    }
  };

  // Trigger sync
  const handleExecuteSync = async () => {
    setStatusMessage('Starting catalog synchronization…');
    try {
      await executeCatalogSync(undefined, (progress) => {
        setSyncProgress(progress);
        if (progress.message) {
          setStatusMessage(progress.message);
        }
      });
      setStatusMessage('Synchronization complete. All songs and sheets available offline.');
      await refreshLocalState();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setStatusMessage(`Sync error: ${msg}`);
    }
  };

  // Toggle favorite on first sample song
  const handleToggleFavorite = async (songId: string) => {
    const isFav = await isFavorite(songId);
    if (isFav) {
      await removeFavorite(songId);
      setStatusMessage(`Removed song ${songId} from favorites.`);
    } else {
      await addFavorite(songId);
      setStatusMessage(`Added song ${songId} to favorites.`);
    }
    await refreshLocalState();
  };

  // Test Export Backup
  const handleExportBackup = async () => {
    const backup = await createFavoritesBackup();
    const str = JSON.stringify(backup, null, 2);
    setBackupJson(str);
    setStatusMessage(`Exported backup with ${backup.favorites.length} favorites.`);
  };

  // Test Import Backup
  const handleImportBackup = async () => {
    if (!backupJson) return;
    try {
      const res = await importFavoritesBackup(backupJson);
      setStatusMessage(`Successfully imported ${res.importedCount} favorites from JSON.`);
      await refreshLocalState();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setStatusMessage(`Import failed: ${msg}`);
    }
  };

  // Toggle Dark Mode
  const handleToggleDarkMode = async () => {
    if (!preferences) return;
    const nextMode = !preferences.darkMode;
    await setPreference(APP_CONSTANTS.KEY_DARK_MODE, nextMode);
    await refreshLocalState();
  };

  // Cycle Palette
  const handleCyclePalette = async () => {
    if (!preferences) return;
    const palettes: ('blue' | 'maroon' | 'emerald' | 'purple')[] = ['blue', 'maroon', 'emerald', 'purple'];
    const nextIdx = (palettes.indexOf(preferences.themePalette) + 1) % palettes.length;
    const nextPalette = palettes[nextIdx];
    await setPreference(APP_CONSTANTS.KEY_THEME_PALETTE, nextPalette);
    await refreshLocalState();
  };

  // Wake lock toggle
  const handleToggleWakeLock = async () => {
    await wakeLockController.toggle();
  };

  return (
    <main style={{ maxWidth: 800, margin: '0 auto', padding: '16px 16px 60px' }}>
      {/* Header bar */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px',
          backgroundColor: 'var(--color-primary)',
          color: 'var(--color-white)',
          borderRadius: 8,
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Image
            src="/icons/applogo2024.jpg"
            alt="App Logo"
            width={36}
            height={36}
            style={{ borderRadius: 6 }}
          />
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 'bold', margin: 0 }}>
              Thuthiyin Geethangal
            </h1>
            <span style={{ fontSize: '0.8rem', opacity: 0.9 }}>
              Development Diagnostic Harness (/diagnostics)
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={handleCheckForUpdates}
            title="Check for Catalog Updates"
            aria-label="Check for Catalog Updates"
            style={{
              width: 44,
              height: 40,
              backgroundColor: statusColor,
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
            }}
          >
            <SyncIcon size={24} />
          </button>
        </div>
      </header>

      {/* Title Graphic Banner */}
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <Image
          src={preferences?.darkMode ? '/images/app_title_dark.png' : '/images/app_title.png'}
          alt="துதியின் கீதங்கள்"
          width={360}
          height={315}
          style={{ width: '100%', maxWidth: 360, height: 'auto' }}
          priority
        />
      </div>

      {/* Status Notice */}
      {statusMessage && (
        <div
          role="status"
          style={{
            padding: 12,
            backgroundColor: 'var(--color-surface)',
            borderLeft: `4px solid ${statusColor}`,
            borderRadius: 6,
            marginBottom: 20,
            fontSize: '0.95rem',
          }}
        >
          {statusMessage}
        </div>
      )}

      {/* Grid of Diagnostic Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        {/* Card 1: Catalog Status */}
        <section
          style={{
            padding: 16,
            backgroundColor: 'var(--color-surface)',
            borderRadius: 8,
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          }}
        >
          <h2 style={{ fontSize: '1.1rem', marginBottom: 12, color: 'var(--color-primary)' }}>
            1. Lyrics Catalog (IndexedDB)
          </h2>
          {activePointer ? (
            <div style={{ fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div><strong>Active Version:</strong> v{activePointer.version}</div>
              <div><strong>Total Hymns:</strong> {activePointer.songCount}</div>
              <div><strong>Song Sheets:</strong> {activePointer.sheetCount}</div>
              <div><strong>Installed At:</strong> {new Date(activePointer.installedAt).toLocaleString()}</div>
              {activeMeta && (
                <>
                  <div><strong>Max Tamil Song:</strong> {activeMeta.maxTamilNumber}</div>
                  <div><strong>Max Malayalam Song:</strong> {activeMeta.maxMalayalamNumber}</div>
                  {activeMeta.alertMessage && (
                    <div style={{ marginTop: 6, fontStyle: 'italic', color: 'var(--color-primary)' }}>
                      &ldquo;{activeMeta.alertMessage}&rdquo;
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            <div style={{ fontSize: '0.9rem', color: '#c00' }}>
              No active catalog installed. Connect once to perform initial sync.
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
            <button
              onClick={handleExecuteSync}
              style={{
                padding: '8px 14px',
                backgroundColor: 'var(--color-primary)',
                color: '#fff',
                borderRadius: 6,
                fontWeight: 500,
              }}
            >
              {activePointer ? 'Force Sync / Update' : 'Perform Initial Sync'}
            </button>
            <button
              onClick={handleCheckForUpdates}
              style={{
                padding: '8px 14px',
                border: '1px solid var(--color-primary)',
                color: 'var(--color-primary)',
                borderRadius: 6,
              }}
            >
              Check Updates
            </button>
          </div>
        </section>

        {/* Card 2: Favorites & Backup Durability */}
        <section
          style={{
            padding: 16,
            backgroundColor: 'var(--color-surface)',
            borderRadius: 8,
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          }}
        >
          <h2 style={{ fontSize: '1.1rem', marginBottom: 12, color: 'var(--color-primary)' }}>
            2. Favorites & Backup Durability
          </h2>
          <div style={{ fontSize: '0.9rem', marginBottom: 10 }}>
            <strong>Saved Favorites:</strong> {favoritesList.length} hymns
          </div>

          <div style={{ maxHeight: 120, overflowY: 'auto', marginBottom: 12, fontSize: '0.85rem' }}>
            {favoritesList.length > 0 ? (
              favoritesList.map((fav) => (
                <div key={fav.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}>
                  <span>#{fav.id}: {fav.title}</span>
                  <button
                    onClick={() => handleToggleFavorite(fav.id)}
                    style={{ color: '#c00', fontSize: '0.8rem' }}
                  >
                    Remove
                  </button>
                </div>
              ))
            ) : (
              <span style={{ opacity: 0.7 }}>No favorites added yet.</span>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              onClick={handleExportBackup}
              style={{
                padding: '6px 12px',
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-primary)',
                color: 'var(--color-primary)',
                borderRadius: 6,
                fontSize: '0.85rem',
              }}
            >
              Export JSON Backup
            </button>
            {backupJson && (
              <button
                onClick={handleImportBackup}
                style={{
                  padding: '6px 12px',
                  backgroundColor: 'var(--color-primary)',
                  color: '#fff',
                  borderRadius: 6,
                  fontSize: '0.85rem',
                }}
              >
                Import JSON Backup
              </button>
            )}
          </div>
        </section>

        {/* Card 3: Screen Wake Lock & Preferences */}
        <section
          style={{
            padding: 16,
            backgroundColor: 'var(--color-surface)',
            borderRadius: 8,
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          }}
        >
          <h2 style={{ fontSize: '1.1rem', marginBottom: 12, color: 'var(--color-primary)' }}>
            3. Wake Lock & Themes
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.9rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>Screen Sleep Lock:</span>
              <span
                style={{
                  padding: '3px 8px',
                  borderRadius: 12,
                  fontSize: '0.8rem',
                  backgroundColor: wakeLockState === 'active' ? '#10B981' : '#6B7280',
                  color: '#fff',
                }}
              >
                {wakeLockState.toUpperCase()}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>Theme Mode:</span>
              <span>{preferences?.darkMode ? 'Dark' : 'Light'}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>Color Palette:</span>
              <span style={{ textTransform: 'capitalize' }}>{preferences?.themePalette}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>Text Size:</span>
              <span>{preferences?.textSizeSp} sp</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
            <button
              onClick={handleToggleWakeLock}
              style={{
                padding: '6px 12px',
                border: '1px solid var(--color-primary)',
                borderRadius: 6,
                fontSize: '0.85rem',
              }}
            >
              Toggle Wake Lock
            </button>
            <button
              onClick={handleToggleDarkMode}
              style={{
                padding: '6px 12px',
                border: '1px solid var(--color-primary)',
                borderRadius: 6,
                fontSize: '0.85rem',
              }}
            >
              Toggle Dark Mode
            </button>
            <button
              onClick={handleCyclePalette}
              style={{
                padding: '6px 12px',
                border: '1px solid var(--color-primary)',
                borderRadius: 6,
                fontSize: '0.85rem',
              }}
            >
              Cycle Palette
            </button>
          </div>
        </section>

        {/* Card 4: Categories & Sample Songs */}
        <section
          style={{
            padding: 16,
            backgroundColor: 'var(--color-surface)',
            borderRadius: 8,
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          }}
        >
          <h2 style={{ fontSize: '1.1rem', marginBottom: 12, color: 'var(--color-primary)' }}>
            4. Verified Category & Hymn Samples
          </h2>

          <div style={{ fontSize: '0.85rem', marginBottom: 10 }}>
            <div><strong>Special &lsquo;....&rsquo; Category:</strong> {categoryCounts['....'] || 0} songs</div>
            <div><strong>Malayalam &lsquo;mal&rsquo; Category:</strong> {categoryCounts['mal'] || 0} songs</div>
            <div><strong>Total Catalog Size:</strong> {categoryCounts['ALL'] || 0} songs</div>
          </div>

          {sampleSongs.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.85rem' }}>
              <strong>Sample Hymns in Active Catalog:</strong>
              {sampleSongs.map((s) => (
                <div
                  key={s.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '4px 6px',
                    backgroundColor: 'rgba(0,0,0,0.03)',
                    borderRadius: 4,
                  }}
                >
                  <span>
                    <strong style={{ color: 'var(--color-primary)' }}>#{s.id}</strong> {s.title} ({s.categoryRaw})
                  </span>
                  <button
                    onClick={() => handleToggleFavorite(s.id)}
                    style={{ fontSize: '0.75rem', color: 'var(--color-primary)' }}
                  >
                    ★ Toggle Fav
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
