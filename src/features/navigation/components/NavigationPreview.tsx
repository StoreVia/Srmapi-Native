import { View } from 'react-native';
import type { TabName } from '@/shared/config/tabs';
import { createStyles } from '@/shared/lib/scale';
import type { Navigation } from '@/storage/preferences';
import { TAB_ICONS } from '../lib/tabIcons';

const SHOWN: TabName[] = ['attendance', 'timetable', 'submit-code', 'hourly'];

function Page() {
  return (
    <View style={styles.page}>
      <View style={styles.heading} />
      {[0, 1].map(card => (
        <View key={card} style={styles.card}>
          <View style={styles.line} />
          <View style={styles.shortLine} />
        </View>
      ))}
    </View>
  );
}

function Icons({ named }: { named: boolean }) {
  return SHOWN.map((name, index) => {
    const Icon = TAB_ICONS[name];
    return (
      <View key={name} style={[styles.item, index === 0 && styles.active]}>
        <Icon size={10} color={index === 0 ? '#FFF' : '#64748B'} />
        {named ? <View style={[styles.name, index === 0 && styles.activeName]} /> : null}
      </View>
    );
  });
}

export function NavigationPreview({ navigation }: { navigation: Navigation }) {
  return (
    <View style={styles.phone} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <View style={styles.header}><View style={styles.student} /></View>
      {navigation === 'top' ? <View style={styles.top}>{SHOWN.slice(0, 3).map((name, index) => <View key={name} style={[styles.tab, index === 0 && styles.active]}><View style={[styles.name, index === 0 && styles.activeName]} /></View>)}</View> : null}
      <View style={styles.body}>
        {navigation === 'sidebar' ? <View style={styles.side}><Icons named={false} /></View> : null}
        <Page />
      </View>
      {navigation === 'bottom' ? <View style={styles.bottom}><Icons named /></View> : null}
    </View>
  );
}

const styles = createStyles({
  phone: { width: 96, height: 136, borderRadius: 12, borderWidth: 2, borderColor: '#333', backgroundColor: '#F8FAFC', overflow: 'hidden' },
  header: { height: 20, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  student: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#FFF' },
  body: { flex: 1, flexDirection: 'row' },
  page: { flex: 1, padding: 6, gap: 5 },
  heading: { width: 28, height: 4, borderRadius: 2, backgroundColor: '#1E293B' },
  card: { backgroundColor: '#FFF', borderRadius: 5, borderWidth: 1, borderColor: '#E2E8F0', padding: 6, gap: 4 },
  line: { height: 4, borderRadius: 2, backgroundColor: '#CBD5E1' },
  shortLine: { width: '55%', height: 4, borderRadius: 2, backgroundColor: '#E2E8F0' },
  bottom: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4, paddingVertical: 3, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#E2E8F0' },
  side: { width: 22, alignItems: 'center', paddingVertical: 4, gap: 3, backgroundColor: '#FFF', borderRightWidth: 1, borderRightColor: '#E2E8F0' },
  top: { flexDirection: 'row', gap: 3, paddingHorizontal: 4, paddingVertical: 4, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  tab: { flex: 1, height: 12, borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  item: { alignItems: 'center', justifyContent: 'center', gap: 2, padding: 4, borderRadius: 5 },
  name: { width: 13, height: 3, borderRadius: 1.5, backgroundColor: '#94A3B8' },
  activeName: { backgroundColor: '#FFF' },
  active: { backgroundColor: '#000' }
});