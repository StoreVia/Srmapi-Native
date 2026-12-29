import { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import { createStyles } from '@/lib/scale';
import { usePathname, useRouter, type Href } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomBar } from '@/components/layout/BottomBar';
import { DashboardHeader } from '@/components/layout/DashboardHeader';
import { SideBar } from '@/components/layout/SideBar';
import { TabBar } from '@/components/layout/TabBar';
import { isTab, TABS, type TabName } from '@/components/layout/tabs';
import { isOwner } from '@/insights/owner';
import { session } from '@/portal/client';
import { setPreferences, usePreferences } from '@/store/preferences';
import { useStore } from '@/store/store';

export default function ProtectedLayout() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { account } = useStore(session.state);
  const { navigation } = usePreferences();
  const tabs = useMemo(() => isOwner(account) ? TABS : TABS.filter(({ name }) => name !== 'insights'), [account]);
  const page = usePathname().split('/').pop() ?? '';
  const active = isTab(page) ? page : null;

  useEffect(() => {
    if (active) setPreferences({ lastPage: active });
  }, [active]);

  const select = (name: TabName) => router.navigate(`/${name}` as Href);

  return (
    <View style={styles.screen}>
      <DashboardHeader />
      {navigation === 'top' ? <TabBar tabs={tabs} active={active} onSelect={select} /> : null}
      <View style={[styles.body, { paddingBottom: navigation === 'bottom' ? 0 : insets.bottom }]}>
        {navigation === 'sidebar' ? <SideBar tabs={tabs} active={active} onSelect={select} /> : null}
        <View key={account} style={styles.content}>
          <Tabs backBehavior="history" tabBar={() => null} screenOptions={{ headerShown: false, lazy: true, freezeOnBlur: true, sceneStyle: styles.scene }}>
            {TABS.map(({ name, label }) => <Tabs.Screen key={name} name={name} options={{ title: label }} />)}
          </Tabs>
        </View>
      </View>
      {navigation === 'bottom' ? <BottomBar tabs={tabs} active={active} onSelect={select} /> : null}
    </View>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: '#F8FAFC' },
  body: { flex: 1, flexDirection: 'row' },
  content: { flex: 1 },
  scene: { backgroundColor: '#F8FAFC' }
});