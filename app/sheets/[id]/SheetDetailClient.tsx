'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { AppHeader } from '@/components/shell/AppHeader';
import { getAllSongSheets, getSongById } from '@/lib/catalog/storage';
import { SongSheet, Song } from '@/lib/catalog/types';

interface TrackItem {
  order: number;
  songId: string;
  song: Song | null;
}

interface Props {
  id?: string;
}

export default function SheetDetailClient({ id }: Props) {
  const router = useRouter();
  const params = useParams();
  const rawParam = id || (params?.id as string) || '';
  const pathId = typeof window !== 'undefined' ? window.location.pathname.split('/').filter(Boolean).pop() : '';
  const rawId = (rawParam && rawParam !== '_shell_') ? rawParam : (pathId || '');
  const sheetId = decodeURIComponent(rawId);

  const [sheet, setSheet] = useState<SongSheet | null>(null);
  const [tracks, setTracks] = useState<TrackItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadSheetDetails() {
      if (!sheetId || sheetId === '_shell_') return;
      setLoading(true);
      try {
        const allSheets = await getAllSongSheets(0);
        const found = allSheets.find((s) => s.id === sheetId);
        if (!mounted) return;

        if (found) {
          setSheet(found);
          // Resolve ordered song references
          const resolved: TrackItem[] = [];
          for (const ref of found.entries) {
            const song = await getSongById(ref.songId);
            resolved.push({
              order: ref.order,
              songId: ref.songId,
              song,
            });
          }
          if (mounted) {
            setTracks(resolved);
            setLoading(false);
          }
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to load sheet details:', err);
        if (mounted) setLoading(false);
      }
    }
    loadSheetDetails();
    return () => {
      mounted = false;
    };
  }, [sheetId]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: 'var(--color-surface)',
      }}
    >
      <AppHeader title={sheet?.title || 'பாடல் தாள்'} />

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
        ) : !sheet ? (
          <div
            style={{
              padding: '40px 20px',
              textAlign: 'center',
              color: 'var(--color-on-surface-variant)',
              fontSize: '1rem',
            }}
          >
            Sheet not found.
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
            {tracks.map(({ order, songId, song }, index) => {
              const displayOrder = String(index + 1);
              const displayTitle = song ? song.title : `Song ${songId} (Unavailable)`;

              return (
                <li key={`${songId}-${order}`}>
                  <button
                    onClick={() => router.push(`/songs/${songId}`)}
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
                        width: 44,
                        fontWeight: 'bold',
                        color: 'var(--color-primary)',
                        fontSize: '1.05rem',
                        flexShrink: 0,
                      }}
                    >
                      {displayOrder}
                    </span>

                    <span
                      style={{
                        flex: 1,
                        color: song ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)',
                        fontSize: '1.05rem',
                        fontStyle: song ? 'normal' : 'italic',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {displayTitle}
                    </span>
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
