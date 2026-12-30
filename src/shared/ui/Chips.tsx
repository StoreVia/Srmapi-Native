import { useRef } from 'react';
import { ScrollView, TouchableOpacity, type ScrollViewInstance } from 'react-native';
import { createThemedStyles, useStyles } from '../theme/styles';
import { Text } from './Text';

interface ChipsProps<T extends string> {
  options: { value: T; label: string }[];
  selected: T | null;
  onSelect: (value: T) => void;
}

export function Chips<T extends string>({ options, selected, onSelect }: ChipsProps<T>) {
  const styles = useStyles(sheet);
  const scroll = useRef<ScrollViewInstance>(null);
  return (
    <ScrollView ref={scroll} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} style={styles.scroll}>
      {options.map(({ value, label }) => {
        const active = value === selected;
        return (
          <TouchableOpacity key={value} style={[styles.chip, active && styles.active]} onPress={() => onSelect(value)} onLayout={active ? ({ nativeEvent }) => scroll.current?.scrollTo({ x: Math.max(0, nativeEvent.layout.x - 40), animated: false }) : undefined} accessibilityRole="button" accessibilityState={{ selected: active }}>
            <Text style={[styles.text, active && styles.activeText]}>{label}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const sheet = createThemedStyles(colors => ({
  scroll: { flexGrow: 0 },
  row: { gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  active: { backgroundColor: colors.solid, borderColor: colors.solid },
  text: { fontSize: 12, fontWeight: '700', color: colors.muted },
  activeText: { color: colors.onSolid }
}));