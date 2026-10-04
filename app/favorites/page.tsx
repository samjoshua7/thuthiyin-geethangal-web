'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { AppHeader } from '@/components/shell/AppHeader';
import { Toast } from '@/components/ui/Toast';
import { getFavoritesWithDetails, addFavorite, removeFavorite, FavoriteSongItem } from '@/lib/favorites/storage';
import { createFavoritesBackup, importFavoritesBackup } from '@/lib/favorites/backup';

export default function FavoritesPage() {
  const router = useRouter();

  const [favorites, setFavorites] = useState<FavoriteSongItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortOption, setSortOption] = useState<'recent' | 'number' | 'alpha'>('recent');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [backupJson, setBackupJson] = useState('');

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const items = await getFavoritesWithDetails(0);
      setFavorites(items);
    } catch (err) {
      console.error('Failed to load favorites:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  // Sorted favorites
  const sortedFavorites = useMemo(() => {
    const list = [...favorites];
    if (sortOption === 'recent') {
      return list.sort((a, b) => b.addedAt - a.addedAt);
    } else if (sortOption === 'number') {
      return list.sort((a, b) => {
        const numA = parseInt(a.song.id, 10) || 0;
        const numB = parseInt(b.song.id, 10) || 0;
        return numA - numB;
      });
    } else {
      return list.sort((a, b) => a.song.title.localeCompare(b.song.title, 'ta'));
    }
  }, [favorites, sortOption]);

  const handleExport = async () => {
    try {
      const backup = await createFavoritesBackup();
      const str = JSON.stringify(backup, null, 2);
      setBackupJson(str);
      setToastMessage(`Exported ${backup.favorites.length} favorites`);
    } catch (err) {
      setToastMessage('Export failed');
    }
  };

  const handleImport = async () => {
    if (!backupJson.trim()) return;
    try {
      const res = await importFavoritesBackup(backupJson);
      setToastMessage(`Imported ${res.importedCount} favorites`);
      setShowBackupModal(false);
      loadFavorites();
    } catch (err) {
      setToastMessage('Import failed: Invalid format');
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: 'var(--color-surface)',
      }}
    >
      <AppHeader
        title="பிடித்த பாடல்கள் ♡"
        rightAction={
          <button
            onClick={() => setShowBackupModal(true)}
            title="Backup & Restore Favorites"
            aria-label="Backup and Restore Favorites"
            className="ios-pressable"
            style={{
              color: '#FFFFFF',
              fontSize: '0.85rem',
              fontWeight: 500,
              padding: '6px 12px',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              borderRadius: 14,
            }}
          >
            Backup
          </button>
        }
      />

      {/* Sort Selector Bar aligned to top-right below app bar matching Android */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          padding: '10px 16px 6px',
          backgroundColor: 'var(--color-surface)',
        }}
      >
        <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value as 'recent' | 'number' | 'alpha')}
            aria-label="Sort Favorites"
            style={{
              appearance: 'none',
              padding: '6px 28px 6px 10px',
              fontSize: '0.95rem',
              color: 'var(--color-on-surface)',
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-divider)',
              borderRadius: 4,
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            <option value="recent">Recently added</option>
            <option value="number">By song number</option>
            <option value="alpha">Alphabetical order</option>
          </select>
          <span
            style={{
              position: 'absolute',
              right: 8,
              pointerEvents: 'none',
              fontSize: '0.75rem',
              color: 'var(--color-on-surface-variant)',
            }}
          >
            ▼
          </span>
        </div>
      </div>

      <main style={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column' }}>
        {loading ? (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '60px 0',
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                border: '3px solid var(--color-divider)',
                borderTopColor: 'var(--color-primary)',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
              }}
            />
          </div>
        ) : sortedFavorites.length === 0 ? (
          /* Empty state matching 06-favorites-empty-sort-menu.png */
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px 20px',
              color: 'var(--color-on-surface-variant)',
              fontSize: '1.1rem',
              textAlign: 'center',
            }}
          >
            பிடித்த பாடல்கள் எதுவும் இல்லை
          </div>
        ) : (
          <ul
            style={{
              listStyle: 'none',
              margin: 0,
              padding: 0,
              width: '100%',
            }}
          >
            {sortedFavorites.map(({ song }) => (
              <li key={song.id}>
                <button
                  onClick={() => router.push(`/songs/${song.id}`)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '14px 16px',
                    borderBottom: '1px solid var(--color-divider)',
                    backgroundColor: 'var(--color-surface)',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(0, 94, 155, 0.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--color-surface)';
                  }}
                >
                  <span
                    style={{
                      width: 50,
                      fontWeight: 'bold',
                      color: 'var(--color-primary)',
                      fontSize: '1.05rem',
                      flexShrink: 0,
                    }}
                  >
                    {song.id}
                  </span>
                  <span
                    style={{
                      flex: 1,
                      color: !song.isUnavailable ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)',
                      fontSize: '1.05rem',
                      fontStyle: !song.isUnavailable ? 'normal' : 'italic',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {song.title}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>

      {/* Unobtrusive Backup Modal */}
      {showBackupModal && (
        <div className="ios-backdrop">
          <div
            style={{
              width: '100%',
              maxWidth: 340,
              backgroundColor: 'var(--color-surface)',
              borderRadius: 16,
              padding: 20,
              boxShadow: '0 16px 40px rgba(0, 0, 0, 0.35)',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600, color: 'var(--color-on-surface)', textAlign: 'center' }}>
              Favorites Backup & Restore
            </h3>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', textAlign: 'center' }}>
              Export or import your saved favorites across devices as JSON.
            </p>

            <textarea
              rows={5}
              placeholder="Paste JSON backup here..."
              value={backupJson}
              onChange={(e) => setBackupJson(e.target.value)}
              style={{
                width: '100%',
                padding: 10,
                fontSize: '0.85rem',
                borderRadius: 10,
                border: '1px solid var(--color-divider)',
                backgroundColor: 'var(--color-background)',
                color: 'var(--color-on-surface)',
                fontFamily: 'monospace',
                resize: 'none',
              }}
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={handleExport}
                  className="ios-pressable"
                  style={{
                    flex: 1,
                    padding: '10px 8px',
                    backgroundColor: 'rgba(0, 94, 155, 0.1)',
                    color: 'var(--color-primary)',
                    borderRadius: 10,
                    fontSize: '0.85rem',
                    fontWeight: 600,
                  }}
                >
                  Generate Backup
                </button>

                <button
                  onClick={handleImport}
                  className="ios-pressable"
                  style={{
                    flex: 1,
                    padding: '10px 8px',
                    backgroundColor: 'var(--color-primary)',
                    color: '#FFFFFF',
                    borderRadius: 10,
                    fontSize: '0.85rem',
                    fontWeight: 600,
                  }}
                >
                  Import Backup
                </button>
              </div>

              <button
                onClick={() => setShowBackupModal(false)}
                className="ios-pressable"
                style={{
                  padding: '8px 12px',
                  color: 'var(--color-on-surface-variant)',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  textAlign: 'center',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
}
