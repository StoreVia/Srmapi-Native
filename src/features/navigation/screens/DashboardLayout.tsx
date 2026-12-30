import { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import { usePathname, useRouter, type Href } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isOwner } from '@/features/insights';
import { useWidgetRefresh } from '@/features/widgets';
import { session } from '@/portal/client';
import { isTab, TABS, type TabName } from '@/shared/config/tabs';
import { useStore } from '@/shared/lib/store';
import { createThemedStyles, useStyles } from '@/shared/theme/styles';
import { setPreferences, usePreferences } from '@/storage/preferences';
import { BottomBar } from '../components/BottomBar';
import { DashboardHeader } from '../components/DashboardHeader';
import { SideBar } from '../components/SideBar';
import { TopBar } from '../components/TopBar';

const PARENTS: Record<string, TabName> = { history: 'attendance' };

export function DashboardLayout() {
  const styles = useStyles(sheet);
  useWidgetRefresh();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { account } = useStore(session.state);
  const { navigation } = usePreferences();
  const tabs = useMemo(() => isOwner(account) ? TABS : TABS.filter(({ name }) => name !== 'insights'), [account]);
  const page = usePathname().split('/').pop() ?? '';
  const active = isTab(page) ? page : PARENTS[page] ?? null;

  useEffect(() => {
    if (active) setPreferences({ lastPage: active });
  }, [active]);

  const select = (name: TabName) => router.navigate(`/${name}` as Href);

  return (
    <View style={styles.screen}>
      <DashboardHeader />
      {navigation === 'top' ? <TopBar tabs={tabs} active={active} onSelect={select} /> : null}
      <View style={[styles.body, { paddingBottom: navigation === 'bottom' ? 0 : insets.bottom }]}>
        {navigation === 'sidebar' ? <SideBar tabs={tabs} active={active} onSelect={select} /> : null}
        <View key={account} style={styles.content}>
          <Tabs backBehavior="history" tabBar={() => null} screenOptions={{ headerShown: false, lazy: true, freezeOnBlur: true, sceneStyle: styles.scene }}>
            {TABS.map(({ name, label }) => <Tabs.Screen key={name} name={name} options={{ title: label }} />)}
            <Tabs.Screen name="history" options={{ title: 'Attendance History' }} />
          </Tabs>
        </View>
      </View>
      {navigation === 'bottom' ? <BottomBar tabs={tabs} active={active} onSelect={select} /> : null}
    </View>
  );
}

const sheet = createThemedStyles(colors => ({
  screen: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1, flexDirection: 'row' },
  content: { flex: 1 },
  scene: { backgroundColor: colors.background }
}));