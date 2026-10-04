import { RawFirebaseRootCatalog } from '@/lib/catalog/types';
import { getFirebaseConfig } from './config';

export interface IRtdbReader {
  fetchVersion(): Promise<number>;
  fetchAlertMessage(): Promise<string>;
  fetchMaxSongNumbers(): Promise<{ maxTam: number; maxMal: number }>;
  fetchFullCatalog(): Promise<RawFirebaseRootCatalog>;
}

/**
 * Concrete implementation using single-shot REST reads.
 * Avoids persistent WebSocket battery/bandwidth drain while guaranteeing fresh data.
 */
export class RestRtdbReader implements IRtdbReader {
  private baseUrl: string;

  constructor(databaseUrl?: string) {
    if (databaseUrl) {
      this.baseUrl = databaseUrl.replace(/\/$/, '');
    } else {
      const config = getFirebaseConfig();
      this.baseUrl = config ? config.databaseURL.replace(/\/$/, '') : '';
    }
  }

  private async fetchJson<T>(path: string): Promise<T> {
    if (!this.baseUrl) {
      throw new Error('Firebase Database URL is not configured.');
    }
    const response = await fetch(`${this.baseUrl}/${path}.json`, {
      cache: 'no-store',
    });
    if (!response.ok) {
      throw new Error(`Firebase request failed with status ${response.status} for ${path}`);
    }
    return response.json();
  }

  async fetchVersion(): Promise<number> {
    const raw = await this.fetchJson<number | string>('lastUpdateTimestamp');
    const version = typeof raw === 'number' ? raw : parseInt(String(raw), 10);
    return isNaN(version) ? 0 : version;
  }

  async fetchAlertMessage(): Promise<string> {
    try {
      const msg = await this.fetchJson<string>('alertmsg');
      return msg ? String(msg).replace(/\\n/g, '\n') : '';
    } catch {
      return '';
    }
  }

  async fetchMaxSongNumbers(): Promise<{ maxTam: number; maxMal: number }> {
    let maxTam = 650;
    let maxMal = 850;
    try {
      const rawTam = await this.fetchJson<number>('maxTamNumber');
      if (typeof rawTam === 'number' && !isNaN(rawTam)) maxTam = rawTam;
    } catch {
      // Use default
    }
    try {
      const rawMal = await this.fetchJson<number>('maxMalNumber');
      if (typeof rawMal === 'number' && !isNaN(rawMal)) maxMal = rawMal;
    } catch {
      // Use default
    }
    return { maxTam, maxMal };
  }

  async fetchFullCatalog(): Promise<RawFirebaseRootCatalog> {
    const [version, alertmsg, { maxTam, maxMal }, songs, sheets] = await Promise.all([
      this.fetchVersion(),
      this.fetchAlertMessage(),
      this.fetchMaxSongNumbers(),
      this.fetchJson<RawFirebaseRootCatalog['songs']>('songs'),
      this.fetchJson<RawFirebaseRootCatalog['sheets']>('sheets').catch(() => ({})),
    ]);

    return {
      lastUpdateTimestamp: version,
      alertmsg,
      maxTamNumber: maxTam,
      maxMalNumber: maxMal,
      songs: songs || {},
      sheets: sheets || {},
    };
  }
}

/**
 * Fixture-based mock reader for automated tests and offline testing.
 */
export class MockRtdbReader implements IRtdbReader {
  constructor(private fixture: RawFirebaseRootCatalog) {}

  async fetchVersion(): Promise<number> {
    return this.fixture.lastUpdateTimestamp || 1;
  }

  async fetchAlertMessage(): Promise<string> {
    return this.fixture.alertmsg || '';
  }

  async fetchMaxSongNumbers(): Promise<{ maxTam: number; maxMal: number }> {
    return {
      maxTam: this.fixture.maxTamNumber || 650,
      maxMal: this.fixture.maxMalNumber || 850,
    };
  }

  async fetchFullCatalog(): Promise<RawFirebaseRootCatalog> {
    return this.fixture;
  }
}
