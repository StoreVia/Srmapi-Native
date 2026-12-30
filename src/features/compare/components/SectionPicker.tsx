import { useState } from 'react';
import { ScrollView, TouchableOpacity } from 'react-native';
import { MAX_SECTIONS, type SectionOption } from '@/server/comparison';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { BottomSheet } from '@/shared/ui/BottomSheet';
import { Text } from '@/shared/ui/Text';
import { Square, SquareCheck } from '@/shared/ui/icons';

interface SectionPickerProps {
  options: SectionOption[];
  initial: string[];
  onClose: () => void;
  onCompare: (sections: string[]) => void;
}

export function SectionPicker({ options, initial, onClose, onCompare }: SectionPickerProps) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const [selected, setSelected] = useState(initial);
  const toggle = (section: string) => setSelected(current => current.includes(section) ? current.filter(item => item !== section) : [...current, section]);

  return (
    <BottomSheet visible onClose={onClose} style={styles.sheet}>
      <Text style={styles.title}>Choose sections</Text>
      <Text style={styles.text}>Pick up to {MAX_SECTIONS} sections of your program. Their results are combined.</Text>
      <ScrollView style={styles.list}>
        {options.map(({ section, studentCount }) => {
          const checked = selected.includes(section);
          const blocked = !checked && selected.length >= MAX_SECTIONS;
          const Icon = checked ? SquareCheck : Square;
          return (
            <TouchableOpacity key={section} style={[styles.option, blocked && styles.blocked]} onPress={() => toggle(section)} disabled={blocked} accessibilityRole="checkbox" accessibilityState={{ checked, disabled: blocked }}>
              <Icon size={20} color={checked ? colors.text : colors.faint} />
              <Text style={styles.name}>Section {section}</Text>
              <Text style={styles.text}>{studentCount} students</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
      <TouchableOpacity style={[styles.button, !selected.length && styles.blocked]} onPress={() => onCompare(selected)} disabled={!selected.length} accessibilityRole="button"><Text style={styles.buttonText}>{selected.length ? `Compare ${selected.length} section${selected.length === 1 ? '' : 's'}` : 'Pick a section'}</Text></TouchableOpacity>
    </BottomSheet>
  );
}

const sheet = createThemedStyles(colors => ({
  sheet: { paddingTop: 20, paddingHorizontal: 20, gap: 10 },
  title: { fontSize: 16, fontWeight: '800', color: colors.text },
  text: { fontSize: 12, color: colors.muted },
  list: { flexShrink: 1 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 },
  blocked: { opacity: 0.4 },
  name: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.text },
  button: { height: 48, borderRadius: 12, backgroundColor: colors.solid, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 14, fontWeight: '800', color: colors.onSolid }
}));