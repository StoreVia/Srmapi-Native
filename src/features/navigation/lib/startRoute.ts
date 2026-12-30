import type { Href } from 'expo-router';
import { isTab, type TabName } from '@/shared/config/tabs';
import { getPreferences } from '@/storage/preferences';

const MOVED: Record<string, TabName> = { 'past-internals': 'marks', 'semester-results': 'marks' };

export function startRoute(signedIn: boolean, savedAccounts: number): Href {
  const { startPage, lastPage, navigationChosen, themeChosen } = getPreferences();
  if (!signedIn && !savedAccounts) return '/landing';
  if (!navigationChosen) return '/navigation';
  if (!themeChosen) return '/theme';
  if (!signedIn) return '/login';
  const target = startPage === 'last' ? MOVED[lastPage] ?? lastPage : startPage;
  return `/${isTab(target) ? target : 'attendance'}` as Href;
}