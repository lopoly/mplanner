/**
 * Application settings service
 */

import Store from 'electron-store';
import { AppSettings } from '@shared/types';
import {
  DEFAULT_MAP_STYLE,
  TELEMETRY_UPDATE_RATE_MS,
  DEFAULT_FLIGHT_PATH_LENGTH,
} from '@shared/constants';

const defaultSettings: AppSettings = {
  theme: 'dark',
  units: 'metric',
  mapStyle: DEFAULT_MAP_STYLE,
  defaultConnectionUri: 'udp://127.0.0.1:14550',
  telemetryUpdateRate: TELEMETRY_UPDATE_RATE_MS,
  showFlightPath: true,
  flightPathLength: DEFAULT_FLIGHT_PATH_LENGTH,
  enableSounds: true,
  enableNotifications: true,
};

class SettingsService {
  private store: Store<AppSettings> | null = null;

  async initialize(): Promise<void> {
    this.store = new Store<AppSettings>({
      name: 'settings',
      defaults: defaultSettings,
    });

    console.log('Settings service initialized');
  }

  get(): AppSettings {
    if (!this.store) {
      return defaultSettings;
    }
    return this.store.store;
  }

  set(settings: Partial<AppSettings>): AppSettings {
    if (!this.store) {
      throw new Error('Settings service not initialized');
    }

    // Merge with existing settings
    const current = this.store.store;
    const updated = { ...current, ...settings };

    this.store.set(updated);
    return updated;
  }

  reset(): AppSettings {
    if (!this.store) {
      throw new Error('Settings service not initialized');
    }

    this.store.clear();
    this.store.set(defaultSettings);
    return defaultSettings;
  }

  getValue<K extends keyof AppSettings>(key: K): AppSettings[K] {
    if (!this.store) {
      return defaultSettings[key];
    }
    return this.store.get(key);
  }

  setValue<K extends keyof AppSettings>(key: K, value: AppSettings[K]): void {
    if (!this.store) {
      throw new Error('Settings service not initialized');
    }
    this.store.set(key, value);
  }
}

export const settingsService = new SettingsService();
