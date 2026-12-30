import { View } from 'react-native';
import { createStyles } from '@/shared/lib/scale';
import { PALETTES, type Scheme } from '@/shared/theme/colors';
import type { Theme } from '@/storage/preferences';

const HALVES: Record<Theme, Scheme[]> = { dark: ['dark'], light: ['light'], system: ['light', 'dark'] };

function Page({ scheme }: { scheme: Scheme }) {
  const colors = PALETTES[scheme];
  return (
    <View style={[styles.page, { backgroundColor: colors.background }]}>
      <View style={[styles.heading, { backgroundColor: colors.text }]} />
      {[0, 1, 2].map(card => (
        <View key={card} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.line, { backgroundColor: colors.muted }]} />
          <View style={[styles.shortLine, { backgroundColor: colors.disabled }]} />
        </View>
      ))}
    </View>
  );
}

export function ThemePreview({ theme }: { theme: Theme }) {
  return (
    <View style={styles.phone} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <View style={styles.header}><View style={styles.student} /></View>
      <View style={styles.body}>{HALVES[theme].map(scheme => <Page key={scheme} scheme={scheme} />)}</View>
    </View>
  );
}

const styles = createStyles({
  phone: { width: 96, height: 136, borderRadius: 12, borderWidth: 2, borderColor: '#333', overflow: 'hidden' },
  header: { height: 20, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  student: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#FFF' },
  body: { flex: 1, flexDirection: 'row' },
  page: { flex: 1, padding: 6, gap: 5 },
  heading: { width: 22, height: 4, borderRadius: 2 },
  card: { borderRadius: 5, borderWidth: 1, padding: 6, gap: 4 },
  line: { height: 4, borderRadius: 2 },
  shortLine: { width: '55%', height: 4, borderRadius: 2 }
});