'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { FirstVisitDialog } from '@/components/home/FirstVisitDialog';
import { UpdateDialog } from '@/components/home/UpdateDialog';
import { InstallSheet } from '@/components/pwa/InstallSheet';
import { InstallPromptSource } from '@/lib/pwa/types';
import { initBeforeInstallPromptListener } from '@/lib/pwa/install-manager';

export type OverlayType =
  | 'none'
  | 'catalog-recovery'
  | 'initial-catalog-install'
  | 'catalog-update-progress'
  | 'catalog-update-available'
  | 'install-app'
  | 'backup-restore';

export type ActiveOverlay =
  | { type: 'none' }
  | { type: 'catalog-recovery'; message?: string; onRetry: () => void }
  | { type: 'initial-catalog-install'; onSuccess: (version: number) => void; onDismiss?: () => void }
  | { type: 'catalog-update-progress'; progressMessage: string }
  | {
      type: 'catalog-update-available';
      serverVersion: number;
      alertMessage?: string;
      onSuccess: (version: number) => void;
      onDismiss: () => void;
    }
  | { type: 'install-app'; source: InstallPromptSource }
  | { type: 'backup-restore'; mode: 'backup' | 'restore'; onComplete?: () => void };

export const OVERLAY_PRIORITY: Record<OverlayType, number> = {
  'catalog-recovery': 1,
  'initial-catalog-install': 2,
  'catalog-update-progress': 3,
  'catalog-update-available': 4,
  'install-app': 5,
  'backup-restore': 6,
  'none': 99,
};

export interface ModalCoordinatorContextValue {
  activeOverlay: ActiveOverlay;
  requestOverlay: (overlay: Exclude<ActiveOverlay, { type: 'none' }>) => boolean;
  dismissOverlay: (type?: OverlayType) => void;
  isOverlayActive: (type: OverlayType) => boolean;
}

const ModalCoordinatorContext = createContext<ModalCoordinatorContextValue>({
  activeOverlay: { type: 'none' },
  requestOverlay: () => false,
  dismissOverlay: () => {},
  isOverlayActive: () => false,
});

export const useModalCoordinator = () => useContext(ModalCoordinatorContext);

export const ModalCoordinatorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeOverlay, setActiveOverlay] = useState<ActiveOverlay>({ type: 'none' });

  // Capture Chromium install prompt event as soon as coordinator is active
  useEffect(() => {
    const cleanup = initBeforeInstallPromptListener();
    return cleanup;
  }, []);

  const requestOverlay = useCallback(
    (overlay: Exclude<ActiveOverlay, { type: 'none' }>): boolean => {
      const newPriority = OVERLAY_PRIORITY[overlay.type];
      const currentPriority = OVERLAY_PRIORITY[activeOverlay.type];

      // Lower numeric value means higher priority (1 is highest)
      if (newPriority <= currentPriority) {
        setActiveOverlay(overlay);
        return true;
      }
      return false;
    },
    [activeOverlay.type]
  );

  const dismissOverlay = useCallback((type?: OverlayType) => {
    setActiveOverlay((current) => {
      if (!type || current.type === type) {
        return { type: 'none' };
      }
      return current;
    });
  }, []);

  const isOverlayActive = useCallback(
    (type: OverlayType): boolean => {
      return activeOverlay.type === type;
    },
    [activeOverlay.type]
  );

  return (
    <ModalCoordinatorContext.Provider
      value={{
        activeOverlay,
        requestOverlay,
        dismissOverlay,
        isOverlayActive,
      }}
    >
      {children}

      {/* Render Active Modals with Strict Priority Arbitration */}
      {activeOverlay.type === 'initial-catalog-install' && (
        <FirstVisitDialog
          isOpen={true}
          onSuccess={(v) => {
            activeOverlay.onSuccess(v);
            dismissOverlay('initial-catalog-install');
          }}
          onDismiss={() => {
            if (activeOverlay.onDismiss) activeOverlay.onDismiss();
            dismissOverlay('initial-catalog-install');
          }}
        />
      )}

      {activeOverlay.type === 'catalog-update-available' && (
        <UpdateDialog
          isOpen={true}
          serverVersion={activeOverlay.serverVersion}
          alertMessage={activeOverlay.alertMessage}
          onSuccess={(v) => {
            activeOverlay.onSuccess(v);
            dismissOverlay('catalog-update-available');
          }}
          onDismiss={() => {
            activeOverlay.onDismiss();
            dismissOverlay('catalog-update-available');
          }}
        />
      )}

      {activeOverlay.type === 'install-app' && (
        <InstallSheet
          isOpen={true}
          source={activeOverlay.source}
          onClose={() => dismissOverlay('install-app')}
        />
      )}

      {activeOverlay.type === 'catalog-recovery' && (
        <div className="ios-backdrop" role="presentation">
          <div role="dialog" aria-modal="true" aria-labelledby="recovery-title" className="ios-alert-box">
            <div className="ios-alert-content">
              <h2 id="recovery-title" className="ios-alert-title">
                Database Recovery Needed
              </h2>
              <p className="ios-alert-body">
                {activeOverlay.message || 'The songbook database encountered an issue and needs to synchronize.'}
              </p>
            </div>
            <div className="ios-alert-actions">
              <button
                onClick={() => {
                  const retry = activeOverlay.onRetry;
                  dismissOverlay('catalog-recovery');
                  retry();
                }}
                className="ios-alert-btn primary"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      )}
    </ModalCoordinatorContext.Provider>
  );
};
