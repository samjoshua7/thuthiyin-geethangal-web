'use client';

import React from 'react';
import { AppHeader } from '@/components/shell/AppHeader';
import { useTheme } from '@/components/providers/ThemeProvider';

export default function SettingsPage() {
  const { preferences, setDarkMode, setPalette } = useTheme();

  const palettes: { id: 'blue' | 'maroon' | 'emerald' | 'purple'; label: string }[] = [
    { id: 'blue', label: 'Celestial Blue' },
    { id: 'maroon', label: 'Royal Maroon' },
    { id: 'emerald', label: 'Deep Emerald' },
    { id: 'purple', label: 'Imperial Purple' },
  ];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: 'var(--color-surface)',
      }}
    >
      <AppHeader title="Settings" />

      <main
        style={{
          flex: 1,
          padding: '24px 20px',
          width: '100%',
        }}
      >
        {/* Dark Mode Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 0',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span
              style={{
                fontSize: '1.15rem',
                fontWeight: 'bold',
                color: 'var(--color-on-surface)',
              }}
            >
              Dark Mode
            </span>
            <span
              style={{
                fontSize: '0.9rem',
                color: 'var(--color-on-surface)',
                opacity: 0.7,
              }}
            >
              Enable dark theme for night reading
            </span>
          </div>

          {/* Toggle Switch */}
          <button
            role="switch"
            aria-checked={preferences.darkMode}
            onClick={() => setDarkMode(!preferences.darkMode)}
            aria-label="Toggle Dark Mode"
            style={{
              width: 51,
              height: 31,
              borderRadius: 16,
              backgroundColor: preferences.darkMode ? 'var(--color-primary)' : 'rgba(120, 120, 128, 0.24)',
              position: 'relative',
              cursor: 'pointer',
              transition: 'background-color 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
              flexShrink: 0,
            }}
          >
            <span
              style={{
                position: 'absolute',
                top: 2,
                left: preferences.darkMode ? 22 : 2,
                width: 27,
                height: 27,
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 3px 8px rgba(0, 0, 0, 0.15), 0 1px 1px rgba(0, 0, 0, 0.16)',
                transition: 'left 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
              }}
            />
          </button>
        </div>

        {/* Divider */}
        <div
          style={{
            height: 1,
            backgroundColor: 'var(--color-divider)',
            margin: '20px 0 24px',
          }}
        />

        {/* Color Theme Section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 16 }}>
          <span
            style={{
              fontSize: '1.15rem',
              fontWeight: 'bold',
              color: 'var(--color-on-surface)',
            }}
          >
            Color Theme
          </span>
          <span
            style={{
              fontSize: '0.9rem',
              color: 'var(--color-on-surface)',
              opacity: 0.7,
            }}
          >
            Select an accent color palette for the app
          </span>
        </div>

        {/* Vertical Radio Options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {palettes.map((p) => {
            const isSelected = preferences.themePalette === p.id;

            return (
              <label
                key={p.id}
                onClick={() => setPalette(p.id)}
                className="ios-pressable"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  minHeight: 48,
                  cursor: 'pointer',
                  padding: '4px 0',
                }}
              >
                {/* Radio Circle */}
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    border: `2px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-divider)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {isSelected && (
                    <div
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        backgroundColor: 'var(--color-primary)',
                      }}
                    />
                  )}
                </div>

                <span
                  style={{
                    fontSize: '1.05rem',
                    color: 'var(--color-on-surface)',
                    fontWeight: isSelected ? 600 : 400,
                  }}
                >
                  {p.label}
                </span>
              </label>
            );
          })}
        </div>
      </main>
    </div>
  );
}
