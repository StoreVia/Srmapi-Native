import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import type { TimetableDay } from '@/portal/types';
import { createStyles } from '@/shared/lib/scale';
import { Text } from '@/shared/ui/Text';
import { countdown, currentClasses, type ClassPeriod } from '../lib/timetable';

interface ClassStatusProps {
  timetable: TimetableDay[];
  names: Map<string, string>;
}

export function ClassStatus({ timetable, names }: ClassStatusProps) {
  const [now, setNow] = useState(() => new Date());

  useFocusEffect(useCallback(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []));

  const { ongoing, upcoming } = currentClasses(timetable, now);
  const card = (label: string, fallback: string, period: ClassPeriod | null, target: number, active: boolean) => (
    <View style={[styles.card, active && styles.active]}>
      <View style={styles.head}>
        <Text style={styles.label}>{label}</Text>
        {period ? <Text style={styles.timer}>{countdown(target, now)}</Text> : null}
      </View>
      <Text style={styles.title} numberOfLines={2}>{period ? names.get(period.code) ?? period.code : fallback}</Text>
      {period ? <Text style={styles.meta}>{[period.slot, period.venue].filter(Boolean).join(' | ')}</Text> : null}
    </View>
  );

  return (
    <View style={styles.row}>
      {card(ongoing ? 'Ongoing' : 'No current class', 'Free time', ongoing, ongoing?.end ?? 0, !!ongoing)}
      {card('Upcoming', 'No more classes', upcoming, upcoming?.start ?? 0, false)}
    </View>
  );
}

const styles = createStyles({
  row: { flexDirection: 'row', gap: 10 },
  card: { flex: 1, padding: 12, backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1, borderColor: '#E5E5E5', minHeight: 88 },
  active: { borderColor: '#000', borderWidth: 2 },
  head: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  label: { flexShrink: 1, fontSize: 10, fontWeight: '800', color: '#737373' },
  timer: { fontSize: 10, fontWeight: '800', color: '#000', backgroundColor: '#E5E5E5', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' },
  title: { fontSize: 12, fontWeight: '800', color: '#000', lineHeight: 16 },
  meta: { fontSize: 10, color: '#737373', marginTop: 4, fontWeight: '700' }
});