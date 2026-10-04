export type BrowserEnvironment = 'ios-safari' | 'ios-other' | 'chromium' | 'generic';

export type InstallPromptSource = 'automatic' | 'manual';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}
