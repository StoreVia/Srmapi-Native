import { TouchableOpacity, View } from 'react-native';
import { trackScreen } from '@/shared/lib/analytics';
import { useStore } from '@/shared/lib/store';
import { createThemedStyles, useStyles } from '@/shared/theme/styles';
import { Text } from '@/shared/ui/Text';
import { marksSection, SECTIONS } from '../lib/section';

export function MarksTabs() {
  const styles = useStyles(sheet);
  const section = useStore(marksSection);
  return (
    <View style={styles.row} accessibilityRole="tablist">
      {SECTIONS.map(({ value, label, page }) => {
        const selected = value === section;
        const select = () => {
          if (selected) return;
          marksSection.set(value);
          trackScreen(page);
        };
        return (
          <TouchableOpacity key={value} style={[styles.tab, selected && styles.active]} onPress={select} accessibilityRole="tab" accessibilityState={{ selected }}>
            <Text style={[styles.text, selected && styles.activeText]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>{label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const sheet = createThemedStyles(colors => ({
  row: { flexDirection: 'row', gap: 4, padding: 4, marginHorizontal: 10, marginTop: 14, borderRadius: 14, backgroundColor: colors.soft },
  tab: { flex: 1, height: 36, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, borderRadius: 11 },
  active: { backgroundColor: colors.solid },
  text: { fontSize: 12, fontWeight: '700', color: colors.muted },
  activeText: { color: colors.onSolid }
}));