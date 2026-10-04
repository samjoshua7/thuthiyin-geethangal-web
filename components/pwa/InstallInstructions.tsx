'use client';

import React from 'react';
import { BrowserEnvironment } from '@/lib/pwa/types';
import { INSTALL_STRINGS } from '@/lib/constants/strings';
import { IosShareIcon } from './icons/IosShareIcon';
import { AddToHomeIcon } from './icons/AddToHomeIcon';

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
      <div className="install-steps-container" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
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
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text-primary, #212121)' }}>
              1. பகிர் (Share) பொத்தானைத் தட்டவும்
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary, #757575)' }}>
              Safari-ன் கீழ் கருவிப்பட்டையில் (Toolbar) உள்ள பகிர் ஐகானைத் தட்டவும்.
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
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
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text-primary, #212121)' }}>
              2. Add to Home Screen தேர்ந்தெடுக்கவும்
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary, #757575)' }}>
              பட்டியலை கீழ்நோக்கி நகர்த்தி &quot;Add to Home Screen&quot; என்பதைத் தட்டவும்.
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              backgroundColor: 'rgba(0, 94, 155, 0.1)',
              color: 'var(--color-primary, #005E9B)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              fontSize: '0.85rem',
              fontWeight: 700,
            }}
          >
            3
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text-primary, #212121)' }}>
              3. சேர் (Add) என்பதைத் தட்டவும்
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary, #757575)' }}>
              மேல் வலது மூலையில் உள்ள &quot;Add&quot; என்பதைத் தட்டினால் முகப்புத் திரையில் நிறுவப்படும்.
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (environment === 'ios-other') {
    return (
      <div className="install-steps-container" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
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
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text-primary, #212121)' }}>
              1. பகிர் (Share) ஐகானைத் தட்டவும்
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary, #757575)' }}>
              உலாவியின் முகவரிப்பட்டை அல்லது மெனுவில் உள்ள Share ஐகானைத் தட்டவும்.
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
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
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text-primary, #212121)' }}>
              2. Add to Home Screen அல்லது Safari-ல் திறக்கவும்
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary, #757575)' }}>
              பட்டியலில் &quot;Add to Home Screen&quot; இருந்தால் தட்டவும், அல்லது சிறந்த அனுபவத்திற்கு Safari-ல் திறக்கவும்.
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
