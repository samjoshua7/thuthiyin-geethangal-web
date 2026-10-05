'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import { useRouter, useParams } from 'next/navigation';
import { Toast } from '@/components/ui/Toast';
import { SettingsIcon } from '@/components/icons/SettingsIcon';
import { useTheme } from '@/components/providers/ThemeProvider';
import { getSongById } from '@/lib/catalog/storage';
import { isFavorite, addFavorite, removeFavorite } from '@/lib/favorites/storage';
import { wakeLockController, WakeLockState } from '@/lib/pwa/wake-lock';
import { Song } from '@/lib/catalog/types';

interface Props {
  id?: string;
}

export default function LyricsReaderClient({ id }: Props) {
  const router = useRouter();
  const params = useParams();
  const rawParam = id || (params?.id as string) || '';
  const pathId = typeof window !== 'undefined' ? window.location.pathname.split('/').filter(Boolean).pop() : '';
  const songId = (rawParam && rawParam !== '_shell_') ? rawParam : (pathId || '');

  const { preferences, setTextSize } = useTheme();

  const [song, setSong] = useState<Song | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFav, setIsFav] = useState(false);
  const [wakeState, setWakeState] = useState<WakeLockState>('released');
  const [showControls, setShowControls] = useState(false);
  const [currentFontSize, setCurrentFontSize] = useState<number>(18);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Initialize font size from preferences
  useEffect(() => {
    if (preferences.textSizeSp) {
      setCurrentFontSize(preferences.textSizeSp);
    }
  }, [preferences.textSizeSp]);

  // Load song and favorite status
  useEffect(() => {
    let mounted = true;
    async function loadSongData() {
      if (!songId || songId === '_shell_') return;
      setLoading(true);
      try {
        const found = await getSongById(songId);
        if (mounted) {
          setSong(found);
          setLoading(false);
        }
        const fav = await isFavorite(songId);
        if (mounted) setIsFav(fav);
      } catch (err) {
        console.error('Failed to load song:', err);
        if (mounted) setLoading(false);
      }
    }
    loadSongData();
    return () => {
      mounted = false;
    };
  }, [songId]);

  // Screen Wake Lock lifecycle
  useEffect(() => {
    // Acquire wake lock on mount
    wakeLockController.acquire().catch(() => {});
    const unsubscribe = wakeLockController.subscribe((state) => {
      setWakeState(state);
    });

    return () => {
      unsubscribe();
      wakeLockController.release().catch(() => {});
    };
  }, []);

  const handleToggleWakeLock = async () => {
    await wakeLockController.toggle();
    const currentState = wakeLockController.getState();
    setWakeState(currentState);
    if (currentState === 'active') {
      setToastMessage('Screen will stay awake');
    } else if (currentState === 'unsupported') {
      setToastMessage('Wake Lock is not supported on this browser');
    } else {
      setToastMessage('Normal screen sleep restored');
    }
  };

  const handleToggleFavorite = async () => {
    if (!songId) return;
    try {
      if (isFav) {
        await removeFavorite(songId);
        setIsFav(false);
        setToastMessage('Removed from favorites');
      } else {
        await addFavorite(songId);
        setIsFav(true);
        setToastMessage('Added to favorites');
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
    }
  };

  const handleIncreaseFont = () => {
    if (currentFontSize < 38) {
      const next = Math.min(38, currentFontSize + 2);
      setCurrentFontSize(next);
      setTextSize(next);
    }
  };

  const handleDecreaseFont = () => {
    if (currentFontSize > 12) {
      const next = Math.max(12, currentFontSize - 2);
      setCurrentFontSize(next);
      setTextSize(next);
    }
  };

  const handleYouTubeSearch = () => {
    if (!song) return;
    const query = encodeURIComponent(`${song.title} song`);
    window.open(`https://www.youtube.com/results?search_query=${query}`, '_blank');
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
      {/* Android activity_songview action bar: 100dp tall, matching exactly */}
      <header
        style={{
          height: 100,
          backgroundColor: 'var(--color-primary)',
          color: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '8px 12px 12px 12px',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
          userSelect: 'none',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        {/* Top row of action bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 48,
          }}
        >
          {/* Back button and song number */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              onClick={() => router.back()}
              aria-label="Back"
              style={{
                background: 'transparent',
                border: 'none',
                padding: 4,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '50%',
              }}
            >
              <Image
                src="/images/controls/back_btn.png"
                alt="Back"
                width={24}
                height={24}
                style={{ objectFit: 'contain' }}
              />
            </button>

            {/* Song Number display (20dp bold in Android) */}
            <span
              style={{
                fontSize: '1.4rem',
                fontWeight: 'bold',
                letterSpacing: '0.5px',
                color: '#FFFFFF',
              }}
            >
              {song?.id || songId}
            </span>
          </div>

          {/* Action controls row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Screen keep-awake toggle */}
            <button
              onClick={handleToggleWakeLock}
              aria-label="Toggle Screen Awake"
              title={wakeState === 'active' ? 'Screen: ALWAYS ON' : 'Screen: Will OFF'}
              style={{
                background: 'transparent',
                border: 'none',
                padding: 4,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image
                src={
                  wakeState === 'active'
                    ? '/images/controls/on_btn.png'
                    : '/images/controls/off_btn.png'
                }
                alt="Screen Awake"
                width={26}
                height={26}
                style={{ objectFit: 'contain' }}
              />
            </button>

            {/* Favorite toggle */}
            <button
              onClick={handleToggleFavorite}
              aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
              style={{
                background: 'transparent',
                border: 'none',
                padding: 4,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image
                src={
                  isFav
                    ? '/images/controls/star_on.png'
                    : '/images/controls/star_off.png'
                }
                alt={isFav ? 'Favorited' : 'Not favorited'}
                width={26}
                height={26}
                style={{ objectFit: 'contain' }}
              />
            </button>

            {/* YouTube Search Button */}
            <button
              onClick={handleYouTubeSearch}
              aria-label="Search on YouTube"
              style={{
                background: 'transparent',
                border: 'none',
                padding: 4,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image
                src="/images/controls/yt_btn.png"
                alt="YouTube"
                width={26}
                height={26}
                style={{ objectFit: 'contain' }}
              />
            </button>

            {/* Settings Overlay / Font Stepper trigger */}
            <button
              onClick={() => setShowControls(!showControls)}
              aria-label="Text Size Controls"
              style={{
                background: showControls ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                border: 'none',
                padding: 4,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '50%',
                transition: 'background-color 0.15s ease',
              }}
            >
              <SettingsIcon size={24} color="#FFFFFF" />
            </button>
          </div>
        </div>

        {/* Bottom row of action bar: Song Title */}
        <div
          style={{
            fontSize: '1rem',
            fontWeight: 'bold',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            paddingLeft: 4,
          }}
        >
          {song?.title || (loading ? 'ஏற்றுகிறது...' : 'பாடல் கிடைக்கவில்லை')}
        </div>
      </header>

      {/* Font Size Stepper Overlay (Android overlay_btn toggle) */}
      {showControls && (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderBottom: '1px solid var(--color-divider)',
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 24,
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            zIndex: 90,
          }}
        >
          <span style={{ fontSize: '0.9rem', color: 'var(--color-on-surface-variant)' }}>
            எழுத்து அளவு:
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Minus Button */}
            <button
              onClick={handleDecreaseFont}
              disabled={currentFontSize <= 12}
              aria-label="Decrease font size"
              style={{
                background: 'transparent',
                border: '1px solid var(--color-divider)',
                borderRadius: 4,
                padding: 6,
                cursor: currentFontSize <= 12 ? 'not-allowed' : 'pointer',
                opacity: currentFontSize <= 12 ? 0.35 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image
                src="/images/controls/minus_btn.png"
                alt="Decrease"
                width={20}
                height={20}
              />
            </button>

            <span
              style={{
                fontWeight: 'bold',
                minWidth: 36,
                textAlign: 'center',
                fontSize: '1rem',
                color: 'var(--color-on-surface)',
              }}
            >
              {currentFontSize}sp
            </span>

            {/* Plus Button */}
            <button
              onClick={handleIncreaseFont}
              disabled={currentFontSize >= 38}
              aria-label="Increase font size"
              style={{
                background: 'transparent',
                border: '1px solid var(--color-divider)',
                borderRadius: 4,
                padding: 6,
                cursor: currentFontSize >= 38 ? 'not-allowed' : 'pointer',
                opacity: currentFontSize >= 38 ? 0.35 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image
                src="/images/controls/plus_btn.png"
                alt="Increase"
                width={20}
                height={20}
              />
            </button>
          </div>
        </div>
      )}

      {/* Main Lyrics Body */}
      <main
        style={{
          flex: 1,
          padding: '24px 20px 48px 20px',
          maxWidth: 720,
          margin: '0 auto',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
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
        ) : !song ? (
          <div
            style={{
              padding: '40px 16px',
              textAlign: 'center',
              color: 'var(--color-on-surface-variant)',
              fontSize: '1.1rem',
            }}
          >
            This song was not found in the database.
          </div>
        ) : (
          <div
            style={{
              fontSize: `${currentFontSize}px`,
              lineHeight: 1.65,
              color: 'var(--color-on-surface)',
              whiteSpace: 'pre-line',
              wordBreak: 'break-word',
              userSelect: 'text',
            }}
          >
            {song.lyrics}
          </div>
        )}
      </main>

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
}
