import { ScrollView, TouchableOpacity } from 'react-native';
import { Text } from '@/components/ui/Text';
import { createStyles } from '@/lib/scale';

interface ChipsProps<T extends string> {
  options: { value: T; label: string }[];
  selected: T | null;
  onSelect: (value: T) => void;
}

export function Chips<T extends string>({ options, selected, onSelect }: ChipsProps<T>) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} style={styles.scroll}>
      {options.map(({ value, label }) => {
        const active = value === selected;
        return (
          <TouchableOpacity key={value} style={[styles.chip, active && styles.active]} onPress={() => onSelect(value)} accessibilityRole="button" accessibilityState={{ selected: active }}>
            <Text style={[styles.text, active && styles.activeText]}>{label}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = createStyles({
  scroll: { flexGrow: 0 },
  row: { gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E2E8F0' },
  active: { backgroundColor: '#000', borderColor: '#000' },
  text: { fontSize: 12, fontWeight: '700', color: '#64748B' },
  activeText: { color: '#FFF' }
});