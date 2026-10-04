'use client';

import React, { useState } from 'react';
import { executeCatalogSync, SyncProgressUpdate } from '@/lib/catalog/sync-machine';

interface UpdateDialogProps {
  isOpen: boolean;
  serverVersion: number;
  alertMessage?: string;
  onSuccess: (version: number) => void;
  onDismiss: () => void;
}

export const UpdateDialog: React.FC<UpdateDialogProps> = ({
  isOpen,
  serverVersion,
  alertMessage,
  onSuccess,
  onDismiss,
}) => {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleUpdate = async () => {
    if (!navigator.onLine) {
      setError('No internet connection. Cannot update lyrics.');
      return;
    }

    setLoading(true);
    setError(null);
    setProgress('Updating lyrics catalog…');

    try {
      const result = await executeCatalogSync(undefined, (p: SyncProgressUpdate) => {
        if (p.message) setProgress(p.message);
      });
      setLoading(false);
      if (!result.success || !result.metadata) {
        setError(result.error || 'Update failed. Previous catalog preserved.');
        return;
      }
      onSuccess(result.metadata.version);
    } catch (err: unknown) {
      setLoading(false);
      const msg = err instanceof Error ? err.message : String(err);
      setError(`Update failed: ${msg}. Previous catalog preserved.`);
    }
  };

  return (
    <div className="ios-backdrop">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="update-dialog-title"
        className="ios-alert-box"
      >
        <div className="ios-alert-content">
          <h2 id="update-dialog-title" className="ios-alert-title">
            Lyrics Update Available
          </h2>

          <p className="ios-alert-body">
            A new version (v{serverVersion}) is available.
            {alertMessage ? `\n\n${alertMessage}` : ''}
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
                {progress || 'Updating…'}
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
          <button
            onClick={onDismiss}
            disabled={loading}
            className="ios-alert-btn dismiss"
          >
            Later
          </button>

          <button
            onClick={handleUpdate}
            disabled={loading}
            className="ios-alert-btn primary"
          >
            {loading ? 'Updating…' : 'Update'}
          </button>
        </div>
      </div>
    </div>
  );
};
