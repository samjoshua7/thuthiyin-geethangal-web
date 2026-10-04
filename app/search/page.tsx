'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppHeader } from '@/components/shell/AppHeader';
import { Toast } from '@/components/ui/Toast';
import { getActivePointer, getCatalogMetadata, getSongById } from '@/lib/catalog/storage';

export default function NumberSearchPage() {
  const router = useRouter();
  const [songInput, setSongInput] = useState('');
  const [maxTam, setMaxTam] = useState<number>(316);
  const [maxMal, setMaxMal] = useState<number>(719);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadRanges() {
      try {
        const pointer = await getActivePointer();
        if (pointer) {
          const meta = await getCatalogMetadata(pointer.version);
          if (meta) {
            setMaxTam(meta.maxTamilNumber || 316);
            setMaxMal(meta.maxMalayalamNumber || 719);
          }
        }
      } catch (err) {
        console.error('Failed to load catalog metadata for ranges:', err);
      }
    }
    loadRanges();
  }, []);

  const handleSearch = async () => {
    const raw = songInput.trim();

    if (raw.length === 0) {
      setToastMessage('Please enter a Song number');
      return;
    }

    if (raw.length === 4) {
      setToastMessage('Enter a Valid Song number');
      return;
    }

    let padded = raw;
    if (raw.length === 1) {
      padded = '00' + raw;
    } else if (raw.length === 2) {
      padded = '0' + raw;
    }

    const songNumber = parseInt(padded, 10);
    if (isNaN(songNumber)) {
      setToastMessage('Please enter a valid number');
      return;
    }

    const inRange = (songNumber >= 1 && songNumber <= maxTam) || (songNumber >= 701 && songNumber <= maxMal);
    if (!inRange) {
      setToastMessage('No song found with this number');
      return;
    }

    // Verify song exists in catalog
    try {
      const song = await getSongById(padded);
      if (song) {
        router.push(`/songs/${padded}`);
      } else {
        setToastMessage('No song found with this number');
      }
    } catch {
      setToastMessage('No song found with this number');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  const padThree = (n: number) => n.toString().padStart(3, '0');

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
        title={
          <div style={{ lineHeight: 1.25, fontSize: '1.15rem' }}>
            <div>பாடல் எண்ணை</div>
            <div>கொண்டு தேட</div>
          </div>
        }
      />

      <main
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '60px 20px 40px',
        }}
      >
        {/* Minimal Underline Input */}
        <div style={{ marginBottom: 24, width: '100%', maxWidth: 240, textAlign: 'center' }}>
          <input
            type="number"
            inputMode="numeric"
            placeholder="Enter Song No."
            value={songInput}
            onChange={(e) => setSongInput(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            aria-label="Enter Song Number"
            style={{
              width: '100%',
              padding: '8px 4px',
              borderBottom: '2px solid var(--color-primary)',
              fontSize: '1.25rem',
              color: 'var(--color-on-surface)',
              textAlign: 'center',
              backgroundColor: 'transparent',
              outline: 'none',
            }}
          />
        </div>

        {/* Centered Pill Search Button */}
        <button
          onClick={handleSearch}
          aria-label="Search Song"
          className="ios-pressable"
          style={{
            backgroundColor: 'var(--color-primary)',
            color: '#FFFFFF',
            padding: '10px 36px',
            borderRadius: 24,
            fontWeight: 'bold',
            fontSize: '1.05rem',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.2)',
            cursor: 'pointer',
            marginBottom: 48,
          }}
        >
          Search
        </button>

        {/* Songs Overview */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            color: 'var(--color-on-surface)',
          }}
        >
          <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>
            Songs Overview:
          </div>

          <div
            style={{
              fontStyle: 'italic',
              fontWeight: 'bold',
              color: 'var(--color-primary)',
              fontSize: '1rem',
              lineHeight: 1.6,
              whiteSpace: 'pre',
            }}
          >
            <div>{`Tamil     ==> 001 to ${padThree(maxTam)}`}</div>
            <div>{`Malayalam ==> 701 to ${padThree(maxMal)}`}</div>
          </div>
        </div>
      </main>

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
}
