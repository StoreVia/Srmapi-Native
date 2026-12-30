import { View } from 'react-native';
import { createThemedStyles, useStyles } from '@/shared/theme/styles';
import { Text } from '@/shared/ui/Text';

interface ProjectionCardProps {
  projected: string;
  current: string;
  sgpa: string | null;
  credits: number;
  diff: number;
}

export function ProjectionCard({ projected, current, sgpa, credits, diff }: ProjectionCardProps) {
  const styles = useStyles(sheet);
  const stats = [{ label: 'Current', value: current }, { label: 'SGPA', value: sgpa ?? '-' }, { label: 'Credits', value: credits }];
  return (
    <View style={styles.card}>
      <View style={styles.main}>
        <Text style={styles.label}>Projected CGPA</Text>
        <View style={styles.result}>
          <Text style={styles.projected}>{projected}</Text>
          {diff ? <Text style={[styles.change, diff < 0 && styles.lower]}>{diff > 0 ? '+' : ''}{diff.toFixed(2)}</Text> : null}
        </View>
      </View>
      {stats.map(({ label, value }) => (
        <View key={label} style={styles.stat}>
          <Text style={styles.value}>{value}</Text>
          <Text style={styles.label}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

const sheet = createThemedStyles(colors => ({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, marginHorizontal: 10, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, backgroundColor: colors.panel },
  main: { flex: 1 },
  result: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  projected: { fontSize: 24, fontWeight: '900', color: colors.onPanel },
  change: { fontSize: 11, fontWeight: '800', color: colors.onFill, backgroundColor: colors.successFill, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 10, overflow: 'hidden' },
  lower: { backgroundColor: colors.dangerFill },
  stat: { alignItems: 'center' },
  value: { fontSize: 14, fontWeight: '800', color: colors.onPanel },
  label: { fontSize: 10, fontWeight: '700', color: colors.panelMuted }
}));