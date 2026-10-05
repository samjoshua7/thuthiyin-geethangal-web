'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SyncIcon } from '@/components/icons/SyncIcon';
import { InstallAppIcon } from '@/components/icons/InstallAppIcon';
import { PlayIcon } from '@/components/icons/PlayIcon';
import { ChatIcon } from '@/components/icons/ChatIcon';
import { InfoIcon } from '@/components/icons/InfoIcon';
import { SettingsIcon } from '@/components/icons/SettingsIcon';
import { Toast } from '@/components/ui/Toast';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useModalCoordinator } from '@/components/providers/ModalCoordinator';
import { ensureActiveCatalogIntegrity, getActivePointer } from '@/lib/catalog/storage';
import { checkForCatalogUpdates } from '@/lib/catalog/sync-machine';
import { ActiveCatalogPointer } from '@/lib/catalog/types';
import { shouldShowAutoPrompt, recordInstallShownSession, IDLE_DELAY_MS, isStandalone } from '@/lib/pwa/install-manager';

export default function HomePage() {
  const router = useRouter();
  const { preferences } = useTheme();
  const { requestOverlay, isOverlayActive } = useModalCoordinator();

  const [activePointer, setActivePointer] = useState<ActiveCatalogPointer | null>(null);
  const [hasCheckedInitialCatalog, setHasCheckedInitialCatalog] = useState(false);

  const [statusColor, setStatusColor] = useState<string>('#8F8F8F');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [standalone, setStandalone] = useState(false);

  // Monitor standalone PWA display mode to hide install action when installed
  useEffect(() => {
    setStandalone(isStandalone());

    const handleAppInstalled = () => {
      setStandalone(true);
    };

    window.addEventListener('appinstalled', handleAppInstalled);

    let mql: MediaQueryList | null = null;
    const handleMqlChange = (e: MediaQueryListEvent) => {
      if (e.matches) setStandalone(true);
    };

    if (typeof window !== 'undefined' && window.matchMedia) {
      mql = window.matchMedia('(display-mode: standalone)');
      if (mql.addEventListener) {
        mql.addEventListener('change', handleMqlChange);
      } else if ('addListener' in mql) {
        (mql as unknown as { addListener: (cb: (e: MediaQueryListEvent) => void) => void }).addListener(handleMqlChange);
      }
    }

    return () => {
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (mql) {
        if (mql.removeEventListener) {
          mql.removeEventListener('change', handleMqlChange);
        } else if ('removeListener' in mql) {
          (mql as unknown as { removeListener: (cb: (e: MediaQueryListEvent) => void) => void }).removeListener(handleMqlChange);
        }
      }
    };
  }, []);

  // Check installed catalog on mount
  useEffect(() => {
    let mounted = true;

    async function initCatalog() {
      try {
        const pointer = await ensureActiveCatalogIntegrity();
        if (!mounted) return;

        setActivePointer(pointer);
        setHasCheckedInitialCatalog(true);

        if (!pointer) {
          // No catalog installed - show first-time welcome dialog
          requestOverlay({
            type: 'initial-catalog-install',
            onSuccess: handleFirstVisitSuccess,
          });
          setStatusColor('#8F8F8F');
        } else {
          // Catalog exists - set synced color and perform background check if online
          setStatusColor('#005E9B');
          if (navigator.onLine) {
            try {
              const res = await checkForCatalogUpdates();
              if (!mounted) return;
              if (res.hasUpdate) {
                setStatusColor('#FFA000');
                requestOverlay({
                  type: 'catalog-update-available',
                  serverVersion: res.serverVersion,
                  alertMessage: res.alertMessage,
                  onSuccess: handleUpdateSuccess,
                  onDismiss: () => {},
                });
              } else {
                setStatusColor('#005E9B');
              }
            } catch (e) {
              // Ignore background update check failures
            }
          }
        }
      } catch (err) {
        console.error('Failed to inspect catalog on home mount:', err);
        setHasCheckedInitialCatalog(true);
        requestOverlay({
          type: 'catalog-recovery',
          message: 'The installed songbook could not be opened. Retry recovery or reconnect to install it again.',
          onRetry: () => window.location.reload(),
        });
      }
    }

    initCatalog();
    return () => {
      mounted = false;
    };
  }, [requestOverlay]);

  // Qualified idle prompt for PWA installation (4s idle on home screen)
  useEffect(() => {
    if (!hasCheckedInitialCatalog || !activePointer) return;
    if (isOverlayActive('initial-catalog-install') || isOverlayActive('catalog-update-available')) return;

    let cancelled = false;

    const timer = setTimeout(async () => {
      if (cancelled) return;
      const shouldPrompt = await shouldShowAutoPrompt();
      if (shouldPrompt && !cancelled) {
        recordInstallShownSession();
        requestOverlay({
          type: 'install-app',
          source: 'automatic',
        });
      }
    }, IDLE_DELAY_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [hasCheckedInitialCatalog, activePointer, isOverlayActive, requestOverlay]);

  // Manual status icon click handler
  const handleStatusClick = async () => {
    if (!activePointer) {
      requestOverlay({
        type: 'initial-catalog-install',
        onSuccess: handleFirstVisitSuccess,
      });
      return;
    }

    if (!navigator.onLine) {
      setStatusColor('#8F8F8F');
      setToastMessage('No internet connection. Cannot check for updates.');
      return;
    }

    setToastMessage('Checking server for updates…');
    try {
      const res = await checkForCatalogUpdates();
      if (res.hasUpdate) {
        setStatusColor('#FFA000');
        requestOverlay({
          type: 'catalog-update-available',
          serverVersion: res.serverVersion,
          alertMessage: res.alertMessage,
          onSuccess: handleUpdateSuccess,
          onDismiss: () => {},
        });
      } else {
        setStatusColor('#005E9B');
        setToastMessage(`Lyrics are up to date. (v.${res.activeVersion})`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setToastMessage(`Update check failed: ${msg}`);
    }
  };

  const handleFirstVisitSuccess = (version: number) => {
    setStatusColor('#005E9B');
    setToastMessage(`Initial synchronization complete. All songs available offline. (v.${version})`);
    getActivePointer().then(setActivePointer);
  };

  const handleUpdateSuccess = (version: number) => {
    setStatusColor('#005E9B');
    setToastMessage(`Data updated successfully. (v.${version})`);
    getActivePointer().then(setActivePointer);
  };

  const handleOpenInstallSheet = () => {
    requestOverlay({
      type: 'install-app',
      source: 'manual',
    });
  };

  const bgImage = preferences.darkMode ? '/images/app_bg_dark.png' : '/images/app_bg.png';
  const titleImage = preferences.darkMode ? '/images/app_title_dark.png' : '/images/app_title.png';

  return (
    <main
      style={{
        position: 'relative',
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        paddingTop: 'max(16px, var(--sat))',
        paddingBottom: 'max(16px, var(--sab))',
        paddingLeft: 'max(16px, var(--sal))',
        paddingRight: 'max(16px, var(--sar))',
        overflow: 'hidden',
      }}
    >
      {/* Background artwork */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 0,
          pointerEvents: 'none',
        }}
      >
        <Image
          src={bgImage}
          alt=""
          fill
          priority
          style={{
            objectFit: 'cover',
            opacity: preferences.darkMode ? 0.35 : 0.45,
          }}
        />
      </div>

      {/* Top Bar: Action buttons (Install App + Status/Sync) */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: 10,
          width: '100%',
        }}
      >
        {/* Install / Download App button (auto-hidden when installed in standalone mode) */}
        {!standalone && (
          <button
            onClick={handleOpenInstallSheet}
            title="Install App on Device"
            aria-label="Install App on Device"
            className="ios-pressable"
            style={{
              width: 44,
              height: 40,
              backgroundColor: 'var(--color-primary, #005E9B)',
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.18)',
              border: 'none',
              cursor: 'pointer',
              transition: 'background-color 0.25s ease, transform 0.15s ease',
            }}
          >
            <InstallAppIcon size={22} color="#FFFFFF" />
          </button>
        )}

        <button
          onClick={handleStatusClick}
          title="Catalog Status & Update Check"
          aria-label="Catalog Status and Update Check"
          className="ios-pressable"
          style={{
            width: 44,
            height: 40,
            backgroundColor: statusColor,
            borderRadius: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.18)',
            border: 'none',
            cursor: 'pointer',
            transition: 'background-color 0.25s ease, transform 0.15s ease',
          }}
        >
          <SyncIcon size={22} color="#FFFFFF" />
        </button>
      </div>

      {/* Main Branding Section */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginTop: -8,
        }}
      >
        <div style={{ width: '100%', maxWidth: 330, position: 'relative' }}>
          <Image
            src={titleImage}
            alt="துதியின் கீதங்கள்"
            width={340}
            height={220}
            priority
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
          {/* Version badge positioned right below title, matching Android */}
          <div
            style={{
              textAlign: 'right',
              paddingRight: 16,
              marginTop: -6,
              color: 'var(--color-primary)',
              fontSize: '1.4rem',
              fontWeight: 500,
            }}
          >
            v1.0
          </div>
        </div>
      </div>

      {/* 2x2 Navigation Grid */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 16,
          width: '100%',
          maxWidth: 300,
          margin: '0 auto',
        }}
      >
        {/* Song Number Search */}
        <Link
          href="/search"
          aria-label="பாடல் எண் தேடல் (Song Number Search)"
          className="ios-pressable"
          style={{
            display: 'block',
            aspectRatio: '1 / 1',
            borderRadius: 14,
            overflow: 'hidden',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.18)',
            backgroundColor: 'var(--color-primary)',
          }}
        >
          <Image
            src="/images/buttons/os_search.png"
            alt="பாடல் எண் தேடல்"
            width={140}
            height={140}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </Link>

        {/* Contents Index */}
        <Link
          href="/contents"
          aria-label="அட்டவணை (Song Index)"
          className="ios-pressable"
          style={{
            display: 'block',
            aspectRatio: '1 / 1',
            borderRadius: 14,
            overflow: 'hidden',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.18)',
            backgroundColor: 'var(--color-primary)',
          }}
        >
          <Image
            src="/images/buttons/os_table.png"
            alt="அட்டவணை"
            width={140}
            height={140}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </Link>

        {/* Favorites */}
        <Link
          href="/favorites"
          aria-label="பிடித்த பாடல்கள் (Favorite Songs)"
          className="ios-pressable"
          style={{
            display: 'block',
            aspectRatio: '1 / 1',
            borderRadius: 14,
            overflow: 'hidden',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.18)',
            backgroundColor: 'var(--color-primary)',
          }}
        >
          <Image
            src="/images/buttons/os_fav.png"
            alt="பிடித்த பாடல்கள்"
            width={140}
            height={140}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </Link>

        {/* Song Sheets */}
        <Link
          href="/sheets"
          aria-label="பாடல் தாள்கள் (Song Sheets)"
          className="ios-pressable"
          style={{
            display: 'block',
            aspectRatio: '1 / 1',
            borderRadius: 14,
            overflow: 'hidden',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.18)',
            backgroundColor: 'var(--color-primary)',
          }}
        >
          <Image
            src="/images/buttons/os_songsheet.png"
            alt="பாடல் தாள்கள்"
            width={140}
            height={140}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </Link>
      </div>

      {/* Footer Area: Copyright and Bottom Actions */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
          marginTop: 12,
        }}
      >
        {/* Copyright notice matching Android */}
        <div
          style={{
            color: 'var(--color-primary)',
            fontSize: '0.95rem',
            textAlign: 'center',
            fontWeight: 500,
          }}
        >
          © இயேசுவே இரட்சகர் ஊழியங்கள்
        </div>

        {/* Bottom 4 action buttons */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
          }}
        >
          {/* YouTube */}
          <a
            href="https://www.youtube.com/@brorselvaraj?sub_confirmation=1"
            target="_blank"
            rel="noopener noreferrer"
            title="YouTube Channel"
            aria-label="YouTube Channel"
            className="ios-pressable"
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              backgroundColor: 'var(--color-primary)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.18)',
            }}
          >
            <PlayIcon width={24} height={24} />
          </a>

          {/* WhatsApp */}
          <a
            href="https://chat.whatsapp.com/KrdO9ckv89zByIBzK7pphd"
            target="_blank"
            rel="noopener noreferrer"
            title="WhatsApp Community"
            aria-label="WhatsApp Community"
            className="ios-pressable"
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              backgroundColor: 'var(--color-primary)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.18)',
            }}
          >
            <ChatIcon width={24} height={24} />
          </a>

          {/* About / Info */}
          <Link
            href="/info"
            title="Information"
            aria-label="Information"
            className="ios-pressable"
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              backgroundColor: 'var(--color-primary)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.18)',
            }}
          >
            <InfoIcon width={24} height={24} />
          </Link>

          {/* Settings */}
          <Link
            href="/settings"
            title="Settings"
            aria-label="Settings"
            className="ios-pressable"
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              backgroundColor: 'var(--color-primary)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.18)',
            }}
          >
            <SettingsIcon size={24} color="#FFFFFF" />
          </Link>
        </div>
      </div>

      {/* Toast Feedback */}
      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </main>
  );
}
