import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { startRoute } from '@/features/navigation';
import { session } from '@/portal/client';
import { useStore } from '@/shared/lib/store';
import { getSavedAccounts } from '@/storage/vault';

export default function Index() {
  const router = useRouter();
  const signedIn = !!useStore(session.state).account;

  useEffect(() => {
    const timer = setTimeout(() => router.replace(startRoute(signedIn, getSavedAccounts().length)), 0);
    return () => clearTimeout(timer);
  }, [router, signedIn]);

  return null;
}