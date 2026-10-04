'use client';

import React, { useState } from 'react';
import { executeCatalogSync, SyncProgressUpdate } from '@/lib/catalog/sync-machine';

interface FirstVisitDialogProps {
  isOpen: boolean;
  onSuccess: (version: number) => void;
  onDismiss?: () => void;
}

export const FirstVisitDialog: React.FC<FirstVisitDialogProps> = ({
  isOpen,
  onSuccess,
  onDismiss,
}) => {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleConnect = async () => {
    if (!navigator.onLine) {
      setError('No internet connection available. Please check your connection and try again.');
      return;
    }

    setLoading(true);
    setError(null);
    setProgress('Connecting to server…');

    try {
      const result = await executeCatalogSync(undefined, (p: SyncProgressUpdate) => {
        if (p.message) setProgress(p.message);
      });
      setLoading(false);
      if (!result.success || !result.metadata) {
        setError(result.error || 'Setup failed. Please try again.');
        return;
      }
      onSuccess(result.metadata.version);
    } catch (err: unknown) {
      setLoading(false);
      const msg = err instanceof Error ? err.message : String(err);
      setError(`Setup failed: ${msg}. Please try again.`);
    }
  };

  return (
    <div className="ios-backdrop">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="ios-alert-box"
      >
        <div className="ios-alert-content">
          <h2 id="dialog-title" className="ios-alert-title">
            Welcome
          </h2>

          <p className="ios-alert-body">
            This is your first use. Please ensure you have an active internet connection to download the offline songbook.
          </p>

          {loading && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '8px 0' }}>
              <div
                style={{
                  width: 24,
                  height: 24,
                  border: '2.5px solid var(--color-divider)',
                  borderTopColor: 'var(--color-primary)',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                }}
              />
              <span style={{ fontSize: '0.8rem', color: 'var(--color-primary)' }}>
                {progress || 'Downloading catalog…'}
              </span>
            </div>
          )}

          {error && (
            <div
              style={{
                padding: '6px 10px',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                borderRadius: 8,
                fontSize: '0.8rem',
                color: '#DC2626',
              }}
            >
              {error}
            </div>
          )}
        </div>

        <div className="ios-alert-actions">
          {onDismiss && (
            <button
              onClick={onDismiss}
              disabled={loading}
              className="ios-alert-btn dismiss"
            >
              Later
            </button>
          )}

          <button
            onClick={handleConnect}
            disabled={loading}
            className="ios-alert-btn primary"
          >
            {loading ? 'Connecting…' : 'Connect'}
          </button>
        </div>
      </div>
    </div>
  );
};
