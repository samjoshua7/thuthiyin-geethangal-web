'use client';

import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

interface AppHeaderProps {
  title: string | React.ReactNode;
  onBack?: () => void;
  showBack?: boolean;
  rightAction?: React.ReactNode;
  subtitle?: React.ReactNode;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  onBack,
  showBack = true,
  rightAction,
  subtitle,
}) => {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        width: '100%',
        backgroundColor: 'var(--color-primary)',
        color: '#FFFFFF',
        paddingTop: 'var(--sat)',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.15)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          height: 56,
          padding: '0 8px',
          position: 'relative',
        }}
      >
        {showBack && (
          <button
            onClick={handleBack}
            aria-label="Go back"
            className="ios-pressable"
            style={{
              width: 44,
              height: 44,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              zIndex: 2,
            }}
          >
            <Image
              src="/images/controls/back_btn.png"
              alt="Back"
              width={22}
              height={30}
              priority
            />
          </button>
        )}

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            textAlign: 'center',
            pointerEvents: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <h1
            style={{
              fontSize: '1.25rem',
              fontWeight: 'bold',
              color: '#FFFFFF',
              margin: 0,
              padding: '0 52px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              pointerEvents: 'auto',
            }}
          >
            {title}
          </h1>
        </div>

        {rightAction && (
          <div
            style={{
              marginLeft: 'auto',
              display: 'flex',
              alignItems: 'center',
              zIndex: 2,
            }}
          >
            {rightAction}
          </div>
        )}
      </div>

      {subtitle && (
        <div
          style={{
            paddingBottom: 8,
            paddingLeft: 16,
            paddingRight: 16,
            textAlign: 'center',
          }}
        >
          {subtitle}
        </div>
      )}
    </header>
  );
};
