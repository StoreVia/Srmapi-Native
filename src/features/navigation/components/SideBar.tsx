import { useCallback, useEffect, useRef, type ComponentRef } from 'react';
import { ScrollView, TouchableOpacity } from 'react-native';
import { TAB_ICONS } from '../lib/tabIcons';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import type { NavigationProps } from '../types';

export function SideBar({ tabs, active, onSelect }: NavigationProps) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const height = useRef(0);
  const position = tabs.findIndex(({ name }) => name === active);

  const center = useCallback((index: number, animated: boolean) => {
    if (index >= 0 && height.current) scroller.current?.scrollTo({ y: Math.max(0, styles.content.paddingVertical + index * (styles.item.height + styles.content.gap) + styles.item.height / 2 - height.current / 2), animated });
  }, [styles]);

  useEffect(() => center(position, true), [center, position]);

  return (
    <ScrollView ref={scroller} showsVerticalScrollIndicator={false} style={styles.bar} contentContainerStyle={styles.content} onLayout={event => { height.current = event.nativeEvent.layout.height; center(position, false); }}>
      {tabs.map(({ name, label }) => {
        const Icon = TAB_ICONS[name];
        return (
          <TouchableOpacity key={name} style={[styles.item, name === active && styles.active]} onPress={() => onSelect(name)} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: name === active }}>
            <Icon size={20} color={name === active ? colors.onSolid : colors.muted} />
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const sheet = createThemedStyles(colors => ({
  bar: { flexGrow: 0, flexShrink: 0, width: 48, backgroundColor: colors.card, borderRightWidth: 1, borderRightColor: colors.border },
  content: { alignItems: 'center', paddingVertical: 8, gap: 4 },
  item: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  active: { backgroundColor: colors.solid }
}));