import { useEffect } from 'react';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ToastHost } from '@/components/ui/toast';
import { startAnalytics, trackScreen } from '@/lib/analytics';
import { session } from '@/portal/client';
import { useStore } from '@/store/store';

export default function RootLayout() {
  const { account } = useStore(session.state);
  const pathname = usePathname();

  useEffect(startAnalytics, []);
  useEffect(() => trackScreen(pathname), [pathname]);

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ animation: 'none' }} />
        <Stack.Protected guard={!account}><Stack.Screen name="(public)" options={{ animation: 'fade' }} /></Stack.Protected>
        <Stack.Protected guard={!!account}><Stack.Screen name="(protected)" options={{ animation: 'fade' }} /></Stack.Protected>
        <Stack.Screen name="navigation" options={{ animation: 'fade' }} />
        <Stack.Screen name="privacy" />
        <Stack.Screen name="terms" />
      </Stack>
      <ToastHost />
      <StatusBar style="light" />
    </>
  );
}