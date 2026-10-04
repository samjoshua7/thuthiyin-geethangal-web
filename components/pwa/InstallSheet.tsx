'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import { BrowserEnvironment, InstallPromptSource } from '@/lib/pwa/types';
import {
  detectBrowserEnvironment,
  hasNativeInstallPrompt,
  triggerNativeInstallPrompt,
  recordInstallDismissal,
  recordInstallNeverAsk,
} from '@/lib/pwa/install-manager';
import { INSTALL_STRINGS } from '@/lib/constants/strings';
import { InstallInstructions } from './InstallInstructions';

interface InstallSheetProps {
  isOpen: boolean;
  source: InstallPromptSource;
  onClose: () => void;
  onDismissReminder?: () => void;
  onNeverAsk?: () => void;
}

export const InstallSheet: React.FC<InstallSheetProps> = ({
  isOpen,
  source,
  onClose,
  onDismissReminder,
  onNeverAsk,
}) => {
  const [environment, setEnvironment] = useState<BrowserEnvironment>('generic');
  const [hasPrompt, setHasPrompt] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setEnvironment(detectBrowserEnvironment());
      setHasPrompt(hasNativeInstallPrompt());
    }
  }, [isOpen]);

  const handleClose = useCallback(async () => {
    if (source === 'automatic') {
      await recordInstallDismissal();
      if (onDismissReminder) onDismissReminder();
    }
    onClose();
  }, [source, onClose, onDismissReminder]);

  const handleNeverAsk = async () => {
    await recordInstallNeverAsk();
    if (onNeverAsk) onNeverAsk();
    onClose();
  };

  const handleNativeInstall = async () => {
    const outcome = await triggerNativeInstallPrompt();
    if (outcome === 'accepted') {
      onClose();
    }
  };

  // Focus trap, ESC key, and body scroll lock
  useEffect(() => {
    if (!isOpen) return;

    previouslyFocusedElementRef.current = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
        return;
      }

      if (e.key === 'Tab' && sheetRef.current) {
        const focusableElements = sheetRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Initial focus on sheet or first interactive element
    requestAnimationFrame(() => {
      const firstBtn = sheetRef.current?.querySelector<HTMLElement>('button');
      if (firstBtn) {
        firstBtn.focus();
      } else {
        sheetRef.current?.focus();
      }
    });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      if (previouslyFocusedElementRef.current) {
        previouslyFocusedElementRef.current.focus();
      }
    };
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  return (
    <div
      className="ios-sheet-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
      role="presentation"
    >
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-sheet-title"
        className="ios-sheet-container"
        tabIndex={-1}
      >
        {/* iOS Drag Handle */}
        <div className="ios-sheet-drag-handle" aria-hidden="true" />

        {/* Sheet Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 12,
              overflow: 'hidden',
              backgroundColor: 'var(--color-primary, #005E9B)',
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Image
              src="/assets/applogo2024.jpg"
              alt="Thuthiyin Geethangal"
              width={52}
              height={52}
              style={{ objectFit: 'cover' }}
              priority
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <h2
              id="install-sheet-title"
              style={{
                fontSize: '1.1rem',
                fontWeight: 700,
                color: 'var(--color-text-primary, #212121)',
                margin: 0,
                lineHeight: 1.3,
              }}
            >
              {INSTALL_STRINGS.sheetTitle}
            </h2>
            <p
              style={{
                fontSize: '0.8rem',
                color: 'var(--color-text-secondary, #757575)',
                margin: '2px 0 0 0',
                lineHeight: 1.4,
              }}
            >
              {INSTALL_STRINGS.sheetSubtitle}
            </p>
          </div>
        </div>

        {/* Offline Ready Notice Card */}
        <div
          style={{
            padding: '10px 14px',
            backgroundColor: 'rgba(0, 94, 155, 0.08)',
            borderRadius: 10,
            marginBottom: 18,
            fontSize: '0.82rem',
            color: 'var(--color-primary, #005E9B)',
            fontWeight: 500,
            lineHeight: 1.4,
          }}
        >
          {INSTALL_STRINGS.offlineReadyNotice}
        </div>

        {/* Platform Adaptive Instructions */}
        <div style={{ marginBottom: 20 }}>
          <InstallInstructions
            environment={environment}
            hasNativePrompt={hasPrompt}
            onNativeInstall={handleNativeInstall}
          />
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
          <button
            onClick={handleClose}
            className="ios-pressable"
            style={{
              width: '100%',
              padding: '13px',
              borderRadius: 12,
              backgroundColor: 'var(--color-primary, #005E9B)',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '0.95rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {INSTALL_STRINGS.buttonDone}
          </button>

          {source === 'automatic' && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              <button
                onClick={handleClose}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-text-secondary, #757575)',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  padding: '6px 8px',
                }}
              >
                {INSTALL_STRINGS.buttonLater}
              </button>

              <button
                onClick={handleNeverAsk}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-text-secondary, #757575)',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  padding: '6px 8px',
                }}
              >
                {INSTALL_STRINGS.buttonNever}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
