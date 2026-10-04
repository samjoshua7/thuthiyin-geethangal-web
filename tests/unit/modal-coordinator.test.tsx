import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderHook, act } from '@testing-library/react';
import {
  ModalCoordinatorProvider,
  useModalCoordinator,
  OVERLAY_PRIORITY,
} from '@/components/providers/ModalCoordinator';

describe('Modal Coordinator Priority Arbitration', () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <ModalCoordinatorProvider>{children}</ModalCoordinatorProvider>
  );

  it('defines correct relative priority hierarchy', () => {
    expect(OVERLAY_PRIORITY['catalog-recovery']).toBe(1);
    expect(OVERLAY_PRIORITY['initial-catalog-install']).toBe(2);
    expect(OVERLAY_PRIORITY['catalog-update-progress']).toBe(3);
    expect(OVERLAY_PRIORITY['catalog-update-available']).toBe(4);
    expect(OVERLAY_PRIORITY['install-app']).toBe(5);
    expect(OVERLAY_PRIORITY['backup-restore']).toBe(6);
    expect(OVERLAY_PRIORITY['none']).toBe(99);
  });

  it('starts with no active overlay', () => {
    const { result } = renderHook(() => useModalCoordinator(), { wrapper });
    expect(result.current.activeOverlay.type).toBe('none');
    expect(result.current.isOverlayActive('install-app')).toBe(false);
  });

  it('allows requesting an overlay when none is active', () => {
    const { result } = renderHook(() => useModalCoordinator(), { wrapper });

    act(() => {
      const accepted = result.current.requestOverlay({
        type: 'install-app',
        source: 'automatic',
      });
      expect(accepted).toBe(true);
    });

    expect(result.current.activeOverlay.type).toBe('install-app');
    expect(result.current.isOverlayActive('install-app')).toBe(true);
  });

  it('allows higher-priority overlay to preempt a lower-priority overlay', () => {
    const { result } = renderHook(() => useModalCoordinator(), { wrapper });

    // Open install-app (priority 5)
    act(() => {
      result.current.requestOverlay({
        type: 'install-app',
        source: 'automatic',
      });
    });
    expect(result.current.activeOverlay.type).toBe('install-app');

    // Request initial-catalog-install (priority 2)
    act(() => {
      const accepted = result.current.requestOverlay({
        type: 'initial-catalog-install',
        onSuccess: () => {},
      });
      expect(accepted).toBe(true);
    });

    expect(result.current.activeOverlay.type).toBe('initial-catalog-install');
  });

  it('rejects lower-priority overlay when higher-priority is active', () => {
    const { result } = renderHook(() => useModalCoordinator(), { wrapper });

    // Open initial-catalog-install (priority 2)
    act(() => {
      result.current.requestOverlay({
        type: 'initial-catalog-install',
        onSuccess: () => {},
      });
    });
    expect(result.current.activeOverlay.type).toBe('initial-catalog-install');

    // Attempt to open install-app (priority 5)
    act(() => {
      const accepted = result.current.requestOverlay({
        type: 'install-app',
        source: 'automatic',
      });
      expect(accepted).toBe(false);
    });

    // Still initial-catalog-install
    expect(result.current.activeOverlay.type).toBe('initial-catalog-install');
  });

  it('dismisses overlay correctly', () => {
    const { result } = renderHook(() => useModalCoordinator(), { wrapper });

    act(() => {
      result.current.requestOverlay({
        type: 'install-app',
        source: 'manual',
      });
    });
    expect(result.current.activeOverlay.type).toBe('install-app');

    act(() => {
      result.current.dismissOverlay('install-app');
    });
    expect(result.current.activeOverlay.type).toBe('none');
  });
});
