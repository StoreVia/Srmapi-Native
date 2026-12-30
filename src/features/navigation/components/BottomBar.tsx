import { useEffect, useState } from 'react';
import { Keyboard, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Text } from '@/shared/ui/Text';
import { useCenteredTab } from '../hooks/useCenteredTab';
import { TAB_ICONS } from '../lib/tabIcons';
import type { NavigationProps } from '../types';

export function BottomBar({ tabs, active, onSelect }: NavigationProps) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { scroller, onBarLayout, onTabLayout } = useCenteredTab(active);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => setTyping(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setTyping(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);

  if (typing) return null;
  return (
    <ScrollView ref={scroller} horizontal showsHorizontalScrollIndicator={false} style={[styles.bar, { paddingBottom: insets.bottom }]} contentContainerStyle={styles.content} onLayout={onBarLayout}>
      {tabs.map(({ name, label }) => {
        const Icon = TAB_ICONS[name];
        const selected = name === active;
        return (
          <TouchableOpacity key={name} style={[styles.tab, selected && styles.active]} onPress={() => onSelect(name)} onLayout={event => onTabLayout(name, event)} accessibilityRole="tab" accessibilityState={{ selected }}>
            <Icon size={20} color={selected ? colors.onSolid : colors.muted} />
            <Text style={[styles.text, selected && styles.activeText]} numberOfLines={1}>{label}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const sheet = createThemedStyles(colors => ({
  bar: { flexGrow: 0, flexShrink: 0, backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 8, paddingVertical: 6, gap: 4 },
  tab: { minWidth: 68, alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 8, borderRadius: 14 },
  active: { backgroundColor: colors.solid },
  text: { fontSize: 11, fontWeight: '700', color: colors.muted },
  activeText: { color: colors.onSolid }
}));