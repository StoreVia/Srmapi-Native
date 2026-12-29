import { View } from 'react-native';
import { createStyles } from '@/shared/lib/scale';
import { Text } from '@/shared/ui/Text';

interface ProjectionCardProps {
  projected: string;
  current: string;
  sgpa: string | null;
  credits: number;
  diff: number;
}

export function ProjectionCard({ projected, current, sgpa, credits, diff }: ProjectionCardProps) {
  return (
    <View style={styles.hero}>
      <View style={styles.heroTop}>
        <View>
          <Text style={styles.heroLabel}>PROJECTED CGPA</Text>
          <Text style={styles.heroValue}>{projected}</Text>
        </View>
        {diff !== 0 && (
          <View style={[styles.diffPill, { backgroundColor: diff > 0 ? '#16A34A' : '#DC2626' }]}>
            <Text style={styles.diffText}>{diff > 0 ? '+' : ''}{diff.toFixed(2)}</Text>
          </View>
        )}
      </View>
      <View style={styles.heroStats}>
        <View style={styles.heroStat}>
          <Text style={styles.heroStatValue}>{current}</Text>
          <Text style={styles.heroStatLabel}>Current CGPA</Text>
        </View>
        <View style={styles.heroDivider} />
        <View style={styles.heroStat}>
          <Text style={styles.heroStatValue}>{sgpa || '—'}</Text>
          <Text style={styles.heroStatLabel}>Sem SGPA</Text>
        </View>
        <View style={styles.heroDivider} />
        <View style={styles.heroStat}>
          <Text style={styles.heroStatValue}>{credits}</Text>
          <Text style={styles.heroStatLabel}>Credits</Text>
        </View>
      </View>
    </View>
  );
}

const styles = createStyles({
  hero: { backgroundColor: '#0F172A', marginHorizontal: 10, borderRadius: 20, padding: 20, gap: 18 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  heroLabel: { fontSize: 10, fontWeight: '800', color: '#94A3B8', letterSpacing: 1 },
  heroValue: { fontSize: 44, fontWeight: '900', color: '#FFF', marginTop: 2 },
  diffPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  diffText: { color: '#FFF', fontSize: 12, fontWeight: '800' },
  heroStats: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14, paddingVertical: 12 },
  heroStat: { flex: 1, alignItems: 'center' },
  heroStatValue: { fontSize: 17, fontWeight: '800', color: '#FFF' },
  heroStatLabel: { fontSize: 10, fontWeight: '700', color: '#94A3B8', marginTop: 2 },
  heroDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.12)' }
});