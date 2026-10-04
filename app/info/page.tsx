'use client';

import React, { useEffect, useState } from 'react';
import { AppHeader } from '@/components/shell/AppHeader';
import { Toast } from '@/components/ui/Toast';
import { getActivePointer } from '@/lib/catalog/storage';
import { checkForCatalogUpdates } from '@/lib/catalog/sync-machine';
import { isStandalone } from '@/lib/pwa/install-manager';
import { useModalCoordinator } from '@/components/providers/ModalCoordinator';
import { INSTALL_STRINGS } from '@/lib/constants/strings';

export default function AboutPage() {
  const [lyricsVersion, setLyricsVersion] = useState<number>(0);
  const [checking, setChecking] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [standalone, setStandalone] = useState(false);

  const { requestOverlay } = useModalCoordinator();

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
    setStandalone(isStandalone());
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
        requestOverlay({
          type: 'catalog-update-available',
          serverVersion: res.serverVersion,
          alertMessage: res.alertMessage,
          onSuccess: (version: number) => {
            setLyricsVersion(version);
            setToastMessage(`Data updated successfully. (v.${version})`);
          },
          onDismiss: () => {},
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

  const handleOpenInstallSheet = () => {
    requestOverlay({
      type: 'install-app',
      source: 'manual',
    });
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
          padding: '32px 20px',
          gap: 24,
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

        {/* Permanent Install App Action */}
        <div style={{ width: '100%', maxWidth: 360, marginTop: 12 }}>
          {standalone ? (
            <div
              style={{
                padding: '12px 16px',
                backgroundColor: 'rgba(0, 94, 155, 0.08)',
                border: '1px solid rgba(0, 94, 155, 0.2)',
                borderRadius: 14,
                fontSize: '0.9rem',
                fontWeight: 600,
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <span>{INSTALL_STRINGS.installedStatus}</span>
            </div>
          ) : (
            <button
              onClick={handleOpenInstallSheet}
              className="ios-pressable"
              style={{
                width: '100%',
                padding: '14px 20px',
                backgroundColor: 'rgba(0, 94, 155, 0.08)',
                border: '1.5px solid var(--color-primary)',
                borderRadius: 14,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <span
                style={{
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  color: 'var(--color-primary)',
                }}
              >
                {INSTALL_STRINGS.installManualAction}
              </span>
              <span
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--color-text-secondary, #757575)',
                }}
              >
                {INSTALL_STRINGS.installManualDesc}
              </span>
            </button>
          )}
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
            marginTop: 12,
          }}
        >
          {checking ? 'Checking…' : 'Check for Updates'}
        </button>
      </main>

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
}
