'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AppHeader } from '@/components/shell/AppHeader';
import { BrokenImageIcon } from '@/components/icons/BrokenImageIcon';
import { getAllSongSheets } from '@/lib/catalog/storage';
import { SongSheet } from '@/lib/catalog/types';

export default function SongSheetsPage() {
  const router = useRouter();

  const [sheets, setSheets] = useState<SongSheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortOption, setSortOption] = useState<'date' | 'name'>('date');
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let mounted = true;
    async function loadSheets() {
      setLoading(true);
      try {
        const loaded = await getAllSongSheets(0);
        if (mounted) {
          setSheets(loaded);
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to load song sheets:', err);
        if (mounted) setLoading(false);
      }
    }
    loadSheets();
    return () => {
      mounted = false;
    };
  }, []);

  // Sort sheets
  const sortedSheets = useMemo(() => {
    const list = [...sheets];
    if (sortOption === 'date') {
      return list.sort((a, b) => (b.dateIso || '').localeCompare(a.dateIso || ''));
    } else {
      return list.sort((a, b) => a.title.localeCompare(b.title, 'ta'));
    }
  }, [sheets, sortOption]);

  const handleSheetClick = (sheetId: string) => {
    router.push(`/sheets/${encodeURIComponent(sheetId)}`);
  };

  const handleImageError = (sheetId: string) => {
    setImageErrors((prev) => ({ ...prev, [sheetId]: true }));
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
      <AppHeader title="பாடல் தாள்கள்" />

      {/* Sort Selector Bar matching Android */}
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
            onChange={(e) => setSortOption(e.target.value as 'date' | 'name')}
            aria-label="Sort Song Sheets"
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
            <option value="date">Sort by date</option>
            <option value="name">Sort by name</option>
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

      <main style={{ flex: 1, width: '100%' }}>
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
        ) : sortedSheets.length === 0 ? (
          <div
            style={{
              padding: '40px 20px',
              textAlign: 'center',
              color: 'var(--color-on-surface-variant)',
              fontSize: '1.05rem',
            }}
          >
            பாடல் தாள்கள் எதுவும் இல்லை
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
            {sortedSheets.map((sheet) => {
              const hasError = imageErrors[sheet.id] || !sheet.imageUrl;

              return (
                <li key={sheet.id}>
                  <button
                    onClick={() => handleSheetClick(sheet.id)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '12px 16px',
                      borderBottom: '1px solid var(--color-divider)',
                      backgroundColor: 'var(--color-surface)',
                      textAlign: 'left',
                      cursor: 'pointer',
                      gap: 16,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(0, 94, 155, 0.05)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-surface)';
                    }}
                  >
                    {/* Thumbnail / Broken Image Fallback matching Android */}
                    <div
                      style={{
                        width: 72,
                        height: 72,
                        backgroundColor: '#404040',
                        borderRadius: 6,
                        overflow: 'hidden',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                      }}
                    >
                      {!hasError && sheet.imageUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={sheet.imageUrl}
                          alt={sheet.title}
                          onError={() => handleImageError(sheet.id)}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                          }}
                        />
                      ) : (
                        <BrokenImageIcon size={44} color="#E0E0E0" />
                      )}
                    </div>

                    {/* Sheet Details */}
                    <div
                      style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        minWidth: 0,
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 'bold',
                          fontSize: '1.1rem',
                          color: 'var(--color-on-surface)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          marginBottom: 4,
                        }}
                      >
                        {sheet.title}
                      </div>

                      <div
                        style={{
                          fontSize: '0.88rem',
                          color: 'var(--color-on-surface-variant)',
                        }}
                      >
                        Published Date: {sheet.dateRaw || 'N/A'}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
