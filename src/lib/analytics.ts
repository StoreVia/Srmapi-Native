import { getAnalytics, logEvent, setAnalyticsCollectionEnabled, setUserId } from '@react-native-firebase/analytics';

function run(task: () => Promise<unknown>): void {
  if (__DEV__) return;
  try {
    task().catch(() => undefined);
  } catch {
    return;
  }
}

export function startAnalytics(): void {
  run(() => setAnalyticsCollectionEnabled(getAnalytics(), true));
  run(() => setUserId(getAnalytics(), null));
}

export function track(name: string, params?: Record<string, string | number>): void {
  run(async () => logEvent(getAnalytics(), name as 'custom', params));
}

const UNTRACKED = new Set(['/', '/insights']);

export function trackScreen(name: string): void {
  if (UNTRACKED.has(name)) return;
  track('screen_view', { screen_name: name, screen_class: name });
}