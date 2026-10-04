/**
 * Screen Wake Lock controller replicating Android's FLAG_KEEP_SCREEN_ON behavior.
 * Re-acquires wake lock upon visibilitychange (tab switch, device unlock).
 * Fails silently and gracefully on unsupported platforms or low battery mode.
 */

export type WakeLockState = 'active' | 'released' | 'denied' | 'unsupported';

type StateListener = (state: WakeLockState) => void;

class WakeLockController {
  private sentinel: WakeLockSentinel | null = null;
  private isEnabledByUser = true;
  private currentState: WakeLockState = 'released';
  private listeners = new Set<StateListener>();
  private isListeningVisibility = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.initVisibilityListener();
    }
  }

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    listener(this.currentState);
    return () => this.listeners.delete(listener);
  }

  public getState(): WakeLockState {
    return this.currentState;
  }

  public isEnabled(): boolean {
    return this.isEnabledByUser;
  }

  private setState(state: WakeLockState) {
    this.currentState = state;
    this.listeners.forEach((l) => l(state));
  }

  private initVisibilityListener() {
    if (this.isListeningVisibility) return;
    this.isListeningVisibility = true;

    document.addEventListener('visibilitychange', async () => {
      if (document.visibilityState === 'visible' && this.isEnabledByUser) {
        await this.acquire();
      } else if (document.visibilityState === 'hidden' && this.sentinel) {
        // Automatically released by OS; clean up reference
        this.sentinel = null;
        this.setState('released');
      }
    });
  }

  public async acquire(): Promise<boolean> {
    if (typeof window === 'undefined') return false;

    if (!('wakeLock' in navigator)) {
      this.setState('unsupported');
      return false;
    }

    if (this.sentinel && !this.sentinel.released) {
      this.setState('active');
      return true;
    }

    try {
      this.sentinel = await navigator.wakeLock.request('screen');
      this.sentinel.addEventListener('release', () => {
        this.sentinel = null;
        if (this.isEnabledByUser && document.visibilityState === 'visible') {
          // May be released by system, wait or re-acquire on visibility change
          this.setState('released');
        } else {
          this.setState('released');
        }
      });
      this.setState('active');
      return true;
    } catch {
      // Permission denied or power-saver active
      this.sentinel = null;
      this.setState('denied');
      return false;
    }
  }

  public async release(): Promise<void> {
    if (this.sentinel) {
      try {
        await this.sentinel.release();
      } catch {
        // Ignored
      }
      this.sentinel = null;
    }
    this.setState('released');
  }

  public async toggle(): Promise<boolean> {
    this.isEnabledByUser = !this.isEnabledByUser;
    if (this.isEnabledByUser) {
      return this.acquire();
    } else {
      await this.release();
      return false;
    }
  }
}

export const wakeLockController = new WakeLockController();
