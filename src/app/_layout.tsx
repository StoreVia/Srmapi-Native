import { useEffect } from 'react';
import { Appearance } from 'react-native';
import { Stack, usePathname } from 'expo-router';
import { NavigationBar } from 'expo-navigation-bar';
import { StatusBar } from 'expo-status-bar';
import { UpdatePrompt } from '@/features/updates';
import { WidgetSync } from '@/features/widgets';
import { session } from '@/portal/client';
import { startAnalytics, trackScreen } from '@/shared/lib/analytics';
import { useStore } from '@/shared/lib/store';
import { useColors, useScheme } from '@/shared/theme/styles';
import { ToastHost } from '@/shared/ui/toast';
import { getPreferences, usePreferences, type Theme } from '@/storage/preferences';

const BLACK_PAGES = ['/navigation', '/theme', '/privacy', '/terms'];

function applyTheme(theme: Theme): void {
  Appearance.setColorScheme(theme === 'system' ? 'auto' : theme);
}

applyTheme(getPreferences().theme);

export default function RootLayout() {
  const { account } = useStore(session.state);
  const { theme } = usePreferences();
  const colors = useColors();
  const pathname = usePathname();
  const scheme = useScheme();
  const blackPage = scheme === 'dark' || !account || BLACK_PAGES.includes(pathname);

  useEffect(() => applyTheme(theme), [theme]);
  useEffect(startAnalytics, []);
  useEffect(() => trackScreen(pathname), [pathname]);

  return (
    <>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="index" options={{ animation: 'none' }} />
        <Stack.Protected guard={!account}><Stack.Screen name="(public)" options={{ animation: 'fade' }} /></Stack.Protected>
        <Stack.Protected guard={!!account}>
          <Stack.Screen name="(protected)" options={{ animation: 'fade' }} />
          <Stack.Screen name="file" />
        </Stack.Protected>
        <Stack.Screen name="navigation" options={{ animation: 'fade' }} />
        <Stack.Screen name="theme" options={{ animation: 'fade' }} />
        <Stack.Screen name="privacy" />
        <Stack.Screen name="terms" />
      </Stack>
      <WidgetSync />
      <UpdatePrompt />
      <ToastHost />
      <StatusBar style="light" />
      <NavigationBar style={blackPage ? 'light' : 'dark'} />
    </>
  );
}