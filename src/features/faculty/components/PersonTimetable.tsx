import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { faculty } from '@/server/faculty';
import { useServerData } from '@/server/useServerData';
import { createThemedStyles, useStyles } from '@/shared/theme/styles';
import { Chips } from '@/shared/ui/Chips';
import { RecordNote } from '@/shared/ui/RecordNote';
import { Text } from '@/shared/ui/Text';

export function PersonTimetable({ slug }: { slug: string }) {
  const styles = useStyles(sheet);
  const { value, error, loading, reload } = useServerData(`lectures/${slug}`, useCallback(() => faculty.lectures(slug), [slug]));
  const [picked, setPicked] = useState('');
  const days = Object.keys(value ?? {}).filter(day => Object.values(value?.[day] ?? {}).some(entries => entries.length));
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const day = days.includes(picked) ? picked : days.includes(today) ? today : days[0] ?? '';

  return (
    <View style={styles.list}>
      <RecordNote empty={!days.length} loading={loading} error={error} emptyText="No teaching timetable was found for this semester." onRetry={reload} />
      {days.length ? <Chips options={days.map(item => ({ value: item, label: item }))} selected={day} onSelect={setPicked} /> : null}
      {Object.entries(value?.[day] ?? {}).flatMap(([time, entries]) => entries.map((entry, index) => (
        <View key={`${time}-${index}`} style={styles.card}>
          <Text style={styles.time}>{time}</Text>
          <View style={styles.names}>
            <Text style={styles.name}>{entry.name || entry.code}</Text>
            <Text style={styles.detail}>{[entry.code, entry.venue, entry.section && `Section ${entry.section}`].filter(Boolean).join(' | ')}</Text>
          </View>
        </View>
      )))}
    </View>
  );
}

const sheet = createThemedStyles(colors => ({
  list: { gap: 10 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderRadius: 15, borderWidth: 1, borderColor: colors.line, padding: 14 },
  time: { width: 84, fontSize: 11, fontWeight: '800', color: colors.muted },
  names: { flex: 1, gap: 2 },
  name: { fontSize: 13, fontWeight: '700', color: colors.text },
  detail: { fontSize: 11, color: colors.muted }
}));