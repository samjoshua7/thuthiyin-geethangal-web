'use client';

import React, { useEffect, useState, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppHeader } from '@/components/shell/AppHeader';
import { getSongsByCategory, getAllSongs } from '@/lib/catalog/storage';
import { Song } from '@/lib/catalog/types';

function SongListContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');
  const isAll = searchParams.get('all') === '1';

  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortOption, setSortOption] = useState<'alpha' | 'id'>('alpha');

  // Compute title matching Android
  const headerTitle = useMemo(() => {
    if (isAll) return 'பாடல்கள்';
    if (!categoryParam) return 'பாடல்கள்';
    if (categoryParam === 'mal') return 'மலையாள பாடல்கள்';
    return `'${categoryParam}'   பாடல்கள்`;
  }, [categoryParam, isAll]);

  useEffect(() => {
    let mounted = true;
    async function loadData() {
      setLoading(true);
      try {
        let loaded: Song[] = [];
        if (isAll) {
          loaded = await getAllSongs(0);
        } else if (categoryParam) {
          loaded = await getSongsByCategory(categoryParam, 0);
        }
        if (mounted) {
          setSongs(loaded);
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to load songs:', err);
        if (mounted) setLoading(false);
      }
    }
    loadData();
    return () => {
      mounted = false;
    };
  }, [categoryParam, isAll]);

  // Sort songs
  const sortedSongs = useMemo(() => {
    const list = [...songs];
    if (sortOption === 'alpha') {
      return list.sort((a, b) => a.title.localeCompare(b.title, 'ta'));
    } else {
      return list.sort((a, b) => {
        const numA = parseInt(a.id, 10) || 0;
        const numB = parseInt(b.id, 10) || 0;
        return numA - numB;
      });
    }
  }, [songs, sortOption]);

  const handleSongClick = (songId: string) => {
    router.push(`/songs/${songId}`);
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
        title={headerTitle}
        rightAction={
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value as 'alpha' | 'id')}
            aria-label="Sort Songs"
            style={{
              color: '#FFFFFF',
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              border: 'none',
              borderRadius: 4,
              padding: '4px 6px',
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}
          >
            <option value="alpha" style={{ color: '#000' }}>Alphabetical</option>
            <option value="id" style={{ color: '#000' }}>Song Number</option>
          </select>
        }
      />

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
        ) : sortedSongs.length === 0 ? (
          <div
            style={{
              padding: '40px 20px',
              textAlign: 'center',
              color: 'var(--color-on-surface-variant)',
              fontSize: '1rem',
            }}
          >
            பாடல்கள் எதுவும் இல்லை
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
            {sortedSongs.map((song) => (
              <li key={song.id}>
                <button
                  onClick={() => handleSongClick(song.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '14px 16px',
                    borderBottom: '1px solid var(--color-divider)',
                    backgroundColor: 'var(--color-surface)',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'background-color 0.12s ease',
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
                      color: 'var(--color-on-surface)',
                      fontSize: '1.05rem',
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
    </div>
  );
}

export default function SongsPage() {
  return (
    <Suspense
      fallback={
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <div
            style={{
              width: 36,
              height: 36,
              border: '3px solid #ccc',
              borderTopColor: '#005E9B',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
            }}
          />
        </div>
      }
    >
      <SongListContent />
    </Suspense>
  );
}
