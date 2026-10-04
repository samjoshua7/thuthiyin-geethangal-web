'use client';

import React, { useEffect, useState } from 'react';
import { AppHeader } from '@/components/shell/AppHeader';
import { Toast } from '@/components/ui/Toast';
import { UpdateDialog } from '@/components/home/UpdateDialog';
import { getActivePointer } from '@/lib/catalog/storage';
import { checkForCatalogUpdates } from '@/lib/catalog/sync-machine';

export default function AboutPage() {
  const [lyricsVersion, setLyricsVersion] = useState<number>(0);
  const [checking, setChecking] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [updateInfo, setUpdateInfo] = useState<{
    isOpen: boolean;
    serverVersion: number;
    alertMessage?: string;
  }>({
    isOpen: false,
    serverVersion: 0,
  });

  const loadVersion = async () => {
    try {
      const pointer = await getActivePointer();
      if (pointer) {
        setLyricsVersion(pointer.version);
      }
    } catch (err) {
      console.error('Failed to load active catalog version:', err);
    }
  };

  useEffect(() => {
    loadVersion();
  }, []);

  const handleCheckForUpdates = async () => {
    if (!navigator.onLine) {
      setToastMessage('No internet connection. Cannot check for updates.');
      return;
    }

    setChecking(true);
    setToastMessage('Checking server for updates…');

    try {
      const res = await checkForCatalogUpdates();
      setChecking(false);
      if (res.hasUpdate) {
        setUpdateInfo({
          isOpen: true,
          serverVersion: res.serverVersion,
          alertMessage: res.alertMessage,
        });
      } else {
        setToastMessage(`Lyrics are up to date. (v.${res.activeVersion})`);
      }
    } catch (err: unknown) {
      setChecking(false);
      const msg = err instanceof Error ? err.message : String(err);
      setToastMessage(`Update check failed: ${msg}`);
    }
  };

  const handleUpdateSuccess = (version: number) => {
    setUpdateInfo({ isOpen: false, serverVersion: version });
    setLyricsVersion(version);
    setToastMessage(`Data updated successfully. (v.${version})`);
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
      <AppHeader title="About this App" />

      <main
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 20px',
          gap: 28,
          textAlign: 'center',
        }}
      >
        {/* App Version */}
        <div
          style={{
            fontSize: '1.45rem',
            fontWeight: 'bold',
            color: 'var(--color-primary)',
          }}
        >
          App Version: v3.0
        </div>

        {/* Lyrics Version */}
        <div
          style={{
            fontSize: '1.45rem',
            fontWeight: 'bold',
            color: 'var(--color-primary)',
          }}
        >
          Lyrics Version: v{lyricsVersion || 53}
        </div>

        {/* Release Date text */}
        <div
          style={{
            fontSize: '1.15rem',
            color: 'var(--color-primary)',
            lineHeight: 1.5,
          }}
        >
          <div>Current version release date:</div>
          <div>30.10.2024 (Wednesday)</div>
        </div>

        {/* Check for Updates Pill Button */}
        <button
          onClick={handleCheckForUpdates}
          disabled={checking}
          aria-label="Check for Updates"
          className="ios-pressable"
          style={{
            backgroundColor: 'var(--color-primary)',
            color: '#FFFFFF',
            padding: '12px 32px',
            borderRadius: 24,
            fontWeight: 'bold',
            fontSize: '1.05rem',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.2)',
            cursor: checking ? 'wait' : 'pointer',
            opacity: checking ? 0.7 : 1,
            marginTop: 24,
          }}
        >
          {checking ? 'Checking…' : 'Check for Updates'}
        </button>
      </main>

      <UpdateDialog
        isOpen={updateInfo.isOpen}
        serverVersion={updateInfo.serverVersion}
        alertMessage={updateInfo.alertMessage}
        onSuccess={handleUpdateSuccess}
        onDismiss={() => setUpdateInfo((prev) => ({ ...prev, isOpen: false }))}
      />

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
}
