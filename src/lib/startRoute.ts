import type { Href } from 'expo-router';
import { isTab } from '@/components/layout/tabs';
import { getPreferences } from '@/store/preferences';

export function startRoute(signedIn: boolean, savedAccounts: number): Href {
  const { startPage, lastPage, navigationChosen } = getPreferences();
  if (!signedIn && !savedAccounts) return '/landing';
  if (!navigationChosen) return '/navigation';
  if (!signedIn) return '/login';
  const target = startPage === 'last' ? lastPage : startPage;
  return `/${isTab(target) ? target : 'attendance'}` as Href;
}