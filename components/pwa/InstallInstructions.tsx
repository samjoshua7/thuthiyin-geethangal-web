'use client';

import React from 'react';
import { BrowserEnvironment } from '@/lib/pwa/types';
import { INSTALL_STRINGS } from '@/lib/constants/strings';
import { IosShareIcon } from './icons/IosShareIcon';
import { AddToHomeIcon } from './icons/AddToHomeIcon';
import { IosAddButtonBadge } from './icons/IosAddButtonBadge';

interface InstallInstructionsProps {
  environment: BrowserEnvironment;
  hasNativePrompt: boolean;
  onNativeInstall?: () => void;
}

export const InstallInstructions: React.FC<InstallInstructionsProps> = ({
  environment,
  hasNativePrompt,
  onNativeInstall,
}) => {
  if (environment === 'ios-safari') {
    return (
      <div className="install-steps-container" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Step 1: Tap Share */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 12,
            padding: '10px 12px',
            backgroundColor: 'var(--color-surface-variant, rgba(0, 0, 0, 0.03))',
            borderRadius: 12,
            border: '1px solid rgba(0, 94, 155, 0.1)',
          }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              backgroundColor: 'rgba(0, 94, 155, 0.12)',
              color: 'var(--color-primary, #005E9B)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <IosShareIcon size={20} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  backgroundColor: 'var(--color-primary, #005E9B)',
                  color: '#FFFFFF',
                  padding: '1px 6px',
                  borderRadius: 4,
                  letterSpacing: '0.02em',
                }}
              >
                படி 1 / Step 1
              </span>
            </div>
            <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--color-text-primary, #212121)' }}>
              {INSTALL_STRINGS.safariStep1Title}
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary, #757575)' }}>
              {INSTALL_STRINGS.safariStep1Subtitle}
            </span>
            <span
              style={{
                fontSize: '0.74rem',
                color: 'var(--color-primary, #005E9B)',
                fontWeight: 500,
                marginTop: 2,
              }}
            >
              ↳ {INSTALL_STRINGS.safariStep1Hint}
            </span>
          </div>
        </div>

        {/* Step 2: Add to Home Screen */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 12,
            padding: '10px 12px',
            backgroundColor: 'var(--color-surface-variant, rgba(0, 0, 0, 0.03))',
            borderRadius: 12,
            border: '1px solid rgba(0, 94, 155, 0.1)',
          }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              backgroundColor: 'rgba(0, 94, 155, 0.12)',
              color: 'var(--color-primary, #005E9B)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <AddToHomeIcon size={20} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  backgroundColor: 'var(--color-primary, #005E9B)',
                  color: '#FFFFFF',
                  padding: '1px 6px',
                  borderRadius: 4,
                  letterSpacing: '0.02em',
                }}
              >
                படி 2 / Step 2
              </span>
            </div>
            <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--color-text-primary, #212121)' }}>
              {INSTALL_STRINGS.safariStep2Title}
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary, #757575)' }}>
              {INSTALL_STRINGS.safariStep2Subtitle}
            </span>
            <span
              style={{
                fontSize: '0.74rem',
                color: 'var(--color-text-secondary, #757575)',
                marginTop: 2,
              }}
            >
              ↳ {INSTALL_STRINGS.safariStep2Hint}
            </span>
          </div>
        </div>

        {/* Step 3: Tap Add */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 12,
            padding: '10px 12px',
            backgroundColor: 'var(--color-surface-variant, rgba(0, 0, 0, 0.03))',
            borderRadius: 12,
            border: '1px solid rgba(0, 94, 155, 0.1)',
          }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              backgroundColor: 'rgba(0, 94, 155, 0.12)',
              color: 'var(--color-primary, #005E9B)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <IosAddButtonBadge size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  backgroundColor: 'var(--color-primary, #005E9B)',
                  color: '#FFFFFF',
                  padding: '1px 6px',
                  borderRadius: 4,
                  letterSpacing: '0.02em',
                }}
              >
                படி 3 / Step 3
              </span>
            </div>
            <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--color-text-primary, #212121)' }}>
              {INSTALL_STRINGS.safariStep3Title}
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary, #757575)' }}>
              {INSTALL_STRINGS.safariStep3Subtitle}
            </span>
            <span
              style={{
                fontSize: '0.74rem',
                color: 'var(--color-text-secondary, #757575)',
                marginTop: 2,
              }}
            >
              ↳ {INSTALL_STRINGS.safariStep3Hint}
            </span>
          </div>
        </div>

        {/* Apple Safari Standards & Honesty Notice */}
        <div
          style={{
            fontSize: '0.74rem',
            color: 'var(--color-text-secondary, #757575)',
            textAlign: 'center',
            lineHeight: 1.35,
            marginTop: 4,
            padding: '4px 8px',
          }}
        >
          {INSTALL_STRINGS.iosHonestyNote}
        </div>
      </div>
    );
  }

  if (environment === 'ios-other') {
    return (
      <div className="install-steps-container" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 12,
            padding: '10px 12px',
            backgroundColor: 'var(--color-surface-variant, rgba(0, 0, 0, 0.03))',
            borderRadius: 12,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: 'rgba(0, 94, 155, 0.1)',
              color: 'var(--color-primary, #005E9B)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <IosShareIcon size={18} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--color-text-primary, #212121)' }}>
              1. பகிர் (Share) ஐகானைத் தட்டவும்
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary, #757575)' }}>
              {INSTALL_STRINGS.chromeIosStep1}
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 12,
            padding: '10px 12px',
            backgroundColor: 'var(--color-surface-variant, rgba(0, 0, 0, 0.03))',
            borderRadius: 12,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: 'rgba(0, 94, 155, 0.1)',
              color: 'var(--color-primary, #005E9B)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <AddToHomeIcon size={18} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--color-text-primary, #212121)' }}>
              2. Add to Home Screen அல்லது Safari-ல் திறக்கவும்
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary, #757575)' }}>
              {INSTALL_STRINGS.chromeIosStep2} சிறந்த அனுபவத்திற்கு Safari-ல் திறக்கவும்.
            </span>
          </div>
        </div>
      </div>
    );
  }


  if (environment === 'chromium' && hasNativePrompt && onNativeInstall) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary, #757575)', margin: 0 }}>
          {INSTALL_STRINGS.chromiumStep1}
        </p>
        <button
          onClick={onNativeInstall}
          style={{
            width: '100%',
            padding: '12px 16px',
            backgroundColor: 'var(--color-primary, #005E9B)',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 12,
            fontSize: '0.95rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {INSTALL_STRINGS.buttonInstallNow}
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary, #757575)', margin: 0 }}>
        {INSTALL_STRINGS.genericStep1}
      </p>
    </div>
  );
};
