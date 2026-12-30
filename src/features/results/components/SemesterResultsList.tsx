import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { useRecord } from '@/records/records';
import { createThemedStyles, useStyles } from '@/shared/theme/styles';
import { Chips } from '@/shared/ui/Chips';
import { RecordNote } from '@/shared/ui/RecordNote';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { Text } from '@/shared/ui/Text';
import { gpaFromTotals, parseSemesterNumber, resultTotals } from '../lib/gpa';

export function SemesterResultsList() {
  const styles = useStyles(sheet);
  const { value, savedAt, loading, error, refresh } = useRecord('results');
  const [chosen, setChosen] = useState('all');
  const rows = useMemo(() => value?.rows ?? [], [value]);
  const semesters = useMemo(() => [...new Set(rows.map(row => row.semester))].sort((a, b) => parseSemesterNumber(a) - parseSemesterNumber(b)), [rows]);
  const semester = semesters.includes(chosen) ? chosen : 'all';
  const shown = useMemo(() => semester === 'all' ? rows : rows.filter(row => row.semester === semester), [rows, semester]);
  const sgpa = gpaFromTotals(resultTotals(shown));
  const cgpa = gpaFromTotals(semester === 'all' ? resultTotals(rows) : resultTotals(rows, parseSemesterNumber(semester) + 1));

  return (
    <FlatList
      data={shown}
      keyExtractor={(item, index) => `${item.code}-${index}`}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading && !!value} onRefresh={refresh} />}
      ListHeaderComponent={(
        <View style={styles.top}>
          <ScreenHeader savedAt={savedAt} loading={loading} onReload={refresh} />
          {rows.length ? (
            <View style={styles.summary}>
              {semester === 'all' ? null : <View style={styles.line}><Text style={styles.label}>Semester {semester} SGPA</Text><Text style={styles.gpa}>{sgpa ?? '-'}</Text></View>}
              <View style={styles.line}><Text style={styles.label}>{semester === 'all' ? 'Calculated CGPA' : `CGPA up to semester ${semester}`}</Text><Text style={styles.gpa}>{cgpa ?? '-'}</Text></View>
              {semester === 'all' && value?.cgpa ? <View style={styles.line}><Text style={styles.label}>CGPA on the college site</Text><Text style={styles.gpa}>{value.cgpa}</Text></View> : null}
            </View>
          ) : null}
          {semesters.length ? <Chips options={[{ value: 'all', label: `All (${rows.length})` }, ...semesters.map(item => ({ value: item, label: `Semester ${item}` }))]} selected={semester} onSelect={setChosen} /> : null}
          <RecordNote empty={!shown.length} loading={loading} error={error} emptyText="No semester results are available yet." onRetry={refresh} />
        </View>
      )}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={styles.names}>
            <Text style={styles.code}>{item.code}</Text>
            <Text style={styles.name}>{item.title}</Text>
            <Text style={styles.meta}>Semester {item.semester} | {item.credit} credits | {item.grade_points || '-'} points</Text>
          </View>
          <Text style={styles.grade}>{item.grade || '-'}</Text>
        </View>
      )}
    />
  );
}

const sheet = createThemedStyles(colors => ({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  top: { gap: 12 },
  summary: { backgroundColor: colors.panel, borderRadius: 16, padding: 16, gap: 8 },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { flexShrink: 1, paddingRight: 8, fontSize: 12, fontWeight: '700', color: colors.panelMuted },
  gpa: { fontSize: 18, fontWeight: '900', color: colors.onPanel },
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.card, borderRadius: 15, borderWidth: 1, borderColor: colors.line, padding: 16 },
  names: { flex: 1 },
  code: { fontSize: 11, fontWeight: '800', color: colors.muted },
  name: { fontSize: 13, fontWeight: '700', color: colors.text, marginTop: 2 },
  meta: { fontSize: 11, color: colors.faint, marginTop: 6 },
  grade: { minWidth: 40, textAlign: 'center', fontSize: 15, fontWeight: '900', color: colors.onSolid, backgroundColor: colors.solid, borderRadius: 10, paddingVertical: 6, paddingHorizontal: 8, overflow: 'hidden' }
}));