import { getRandomBytes } from 'expo-crypto';
import { requireNativeModule } from 'expo';
import type { Schedule } from './scheduler';

export type Mode = 'awake' | 'paused' | 'locked' | 'ringing';
export type SettingsPage = 'app' | 'overlay' | 'exact' | 'notifications' | 'fullscreen';

interface SleepState {
  schedule: Schedule | null;
  token: string | null;
  mode: Mode;
  exactAlarms: boolean;
}

interface SleepDisciplineModule {
  getState(): SleepState;
  resume(): Promise<void>;
  saveSchedule(schedule: Schedule): Promise<void>;
  saveToken(token: string): Promise<void>;
  startChallenge(): Promise<string>;
  startAlarmChallenge(): Promise<string>;
  emergencyUnlock(typed: string): Promise<boolean>;
  dismissAlarm(scanned: string): Promise<boolean>;
  dismissAlarmWithCode(typed: string): Promise<boolean>;
  setSecureScreen(): Promise<void>;
  openSettings(page: SettingsPage): Promise<void>;
  addListener(event: 'onStateChanged', listener: () => void): { remove(): void };
}

export const sleep = requireNativeModule<SleepDisciplineModule>('SleepDiscipline');

export function generateQrToken(): string {
  const bytes = getRandomBytes(24);
  return 'SLEEP_LOCK_' + Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}
