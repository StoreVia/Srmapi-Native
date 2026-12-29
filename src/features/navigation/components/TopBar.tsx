import { ScrollView, TouchableOpacity } from 'react-native';
import { createStyles } from '@/shared/lib/scale';
import { Text } from '@/shared/ui/Text';
import { useCenteredTab } from '../hooks/useCenteredTab';
import type { NavigationProps } from '../types';

export function TopBar({ tabs, active, onSelect }: NavigationProps) {
  const { scroller, onBarLayout, onTabLayout } = useCenteredTab(active);

  return (
    <ScrollView ref={scroller} horizontal showsHorizontalScrollIndicator={false} style={styles.bar} contentContainerStyle={styles.content} onLayout={onBarLayout}>
      {tabs.map(({ name, label }) => (
        <TouchableOpacity key={name} style={[styles.tab, name === active && styles.active]} onPress={() => onSelect(name)} onLayout={event => onTabLayout(name, event)} accessibilityRole="tab" accessibilityState={{ selected: name === active }}>
          <Text style={[styles.text, name === active && styles.activeText]} numberOfLines={1}>{label}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = createStyles({
  bar: { flexGrow: 0, flexShrink: 0, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  content: { paddingHorizontal: 10, paddingVertical: 8, gap: 4 },
  tab: { alignItems: 'center', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 14 },
  active: { backgroundColor: '#000' },
  text: { fontSize: 12, fontWeight: '800', color: '#64748B' },
  activeText: { color: '#FFF' }
});