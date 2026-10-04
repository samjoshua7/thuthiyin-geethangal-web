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

export default function LyricsReaderPage() {
  const router = useRouter();
  const params = useParams();
  const songId = (params?.id as string) || '';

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
      if (!songId) return;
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
      console.error('Favorite toggle error:', err);
    }
  };

  const handleOpenYouTube = () => {
    if (!song) return;
    const query = `${song.title} song`;
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleIncreaseFont = async () => {
    const next = Math.min(38, currentFontSize + 2);
    setCurrentFontSize(next);
    await setTextSize(next);
  };

  const handleDecreaseFont = async () => {
    const next = Math.max(12, currentFontSize - 2);
    setCurrentFontSize(next);
    await setTextSize(next);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: 'var(--color-surface)',
        position: 'relative',
      }}
    >
      {/* Blue Header Area */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          width: '100%',
          backgroundColor: 'var(--color-primary)',
          color: '#FFFFFF',
          paddingTop: 'var(--sat)',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.15)',
        }}
      >
        {/* Top Control Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 52,
            padding: '0 8px',
          }}
        >
          {/* Back Button & Song Number */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              onClick={() => router.back()}
              aria-label="Go back"
              style={{
                width: 40,
                height: 40,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <Image
                src="/images/controls/back_btn.png"
                alt="Back"
                width={20}
                height={28}
                priority
              />
            </button>

            <span
              style={{
                color: '#FFFFFF',
                fontWeight: 'bold',
                fontSize: '1.25rem',
                minWidth: 44,
              }}
            >
              {song?.id || songId}
            </span>
          </div>

          {/* Right Action Icons Row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingRight: 4 }}>
            {/* Favorite Star */}
            <button
              onClick={handleToggleFavorite}
              title={isFav ? 'Remove from favorites' : 'Add to favorites'}
              aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
              className="ios-pressable"
              style={{
                width: 34,
                height: 34,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <Image
                src={isFav ? '/images/controls/star_on.png' : '/images/controls/star_off.png'}
                alt={isFav ? 'Favorite Star Active' : 'Favorite Star Inactive'}
                width={24}
                height={24}
              />
            </button>

            {/* YouTube Search */}
            <button
              onClick={handleOpenYouTube}
              title="Search Song on YouTube"
              aria-label="Search Song on YouTube"
              className="ios-pressable"
              style={{
                width: 34,
                height: 34,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <Image
                src="/images/controls/yt_btn.png"
                alt="YouTube"
                width={26}
                height={26}
              />
            </button>

            {/* Screen Wake Lock */}
            <button
              onClick={handleToggleWakeLock}
              title="Toggle Keep Screen Awake"
              aria-label="Toggle Keep Screen Awake"
              className="ios-pressable"
              style={{
                width: 34,
                height: 34,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <Image
                src={wakeState === 'active' ? '/images/controls/on_btn.png' : '/images/controls/off_btn.png'}
                alt={wakeState === 'active' ? 'Screen Awake On' : 'Screen Awake Off'}
                width={26}
                height={26}
              />
            </button>

            {/* Search Lens Button */}
            <button
              onClick={() => router.push('/search')}
              title="Search by Song Number"
              aria-label="Search by Song Number"
              className="ios-pressable"
              style={{
                width: 34,
                height: 34,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <Image
                src="/images/controls/lens_btn.png"
                alt="Search by number"
                width={26}
                height={26}
              />
            </button>
          </div>
        </div>

        {/* Second Row: Centered Song Title */}
        <div
          style={{
            padding: '2px 16px 10px',
            textAlign: 'center',
            fontSize: '1.05rem',
            fontWeight: 'bold',
            color: '#FFFFFF',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {loading ? '…' : song?.title || 'This song was not found in the database.'}
        </div>
      </header>

      {/* Floating Toggle Button for Font Controls (Under Header Right) */}
      <div
        style={{
          position: 'sticky',
          top: 'calc(80px + var(--sat))',
          display: 'flex',
          justifyContent: 'flex-end',
          paddingRight: 12,
          zIndex: 30,
          height: 0,
        }}
      >
        <button
          onClick={() => setShowControls((prev) => !prev)}
          title="Toggle font size controls"
          aria-label="Toggle font size controls"
          className="ios-pressable"
          style={{
            width: 38,
            height: 32,
            backgroundColor: 'rgba(200, 215, 230, 0.9)',
            backdropFilter: 'blur(10px)',
            borderRadius: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#1A365D',
            fontSize: '0.85rem',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
            transform: 'translateY(6px)',
          }}
        >
          {showControls ? '▲' : '▼'}
        </button>
      </div>

      {/* Floating Zoom & Settings Overlay */}
      {showControls && (
        <div
          style={{
            position: 'fixed',
            top: 'calc(130px + var(--sat))',
            right: 'calc(14px + var(--sar))',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            padding: 6,
            borderRadius: 14,
            backgroundColor: 'rgba(255, 255, 255, 0.85)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
            zIndex: 35,
          }}
        >
          {/* Zoom In */}
          <button
            onClick={handleIncreaseFont}
            title="Increase text size"
            aria-label="Increase text size"
            className="ios-pressable"
            style={{
              width: 42,
              height: 42,
              backgroundColor: 'var(--color-primary)',
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.18)',
            }}
          >
            <Image
              src="/images/controls/plus_btn.png"
              alt="Zoom In"
              width={24}
              height={24}
            />
          </button>

          {/* Zoom Out */}
          <button
            onClick={handleDecreaseFont}
            title="Decrease text size"
            aria-label="Decrease text size"
            className="ios-pressable"
            style={{
              width: 42,
              height: 42,
              backgroundColor: 'var(--color-primary)',
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.18)',
            }}
          >
            <Image
              src="/images/controls/minus_btn.png"
              alt="Zoom Out"
              width={24}
              height={24}
            />
          </button>

          {/* Settings Shortcut */}
          <button
            onClick={() => router.push('/settings')}
            title="Open Settings"
            aria-label="Open Settings"
            className="ios-pressable"
            style={{
              width: 42,
              height: 42,
              backgroundColor: 'rgba(0, 94, 155, 0.9)',
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.18)',
            }}
          >
            <SettingsIcon size={22} color="#FFFFFF" />
          </button>
        </div>
      )}

      {/* Lyrics Body */}
      <main
        style={{
          flex: 1,
          padding: '24px 16px 80px',
          width: '100%',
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
