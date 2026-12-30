import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { APP_VERSION, REPOSITORY_URL } from '@/shared/config/app';
import { downloadJson } from '@/shared/lib/download';
import { newerReleases, type Release } from '../lib/versions';

const SOURCE = process.env.EXPO_PUBLIC_UPDATES_URL ?? `${REPOSITORY_URL}/releases/latest/download/updates.json`;
const PAUSE = 30 * 60 * 1000;

export function useNewReleases(): { releases: Release[]; dismiss: () => void } {
  const [releases, setReleases] = useState<Release[]>([]);
  const checkedAt = useRef(0);

  useEffect(() => {
    const check = () => {
      if (Date.now() - checkedAt.current < PAUSE) return;
      checkedAt.current = Date.now();
      downloadJson(SOURCE).then(value => setReleases(newerReleases(value, APP_VERSION))).catch(() => { checkedAt.current = 0; });
    };
    check();
    const subscription = AppState.addEventListener('change', state => { if (state === 'active') check(); });
    return () => subscription.remove();
  }, []);

  return { releases, dismiss: useCallback(() => setReleases([]), []) };
}