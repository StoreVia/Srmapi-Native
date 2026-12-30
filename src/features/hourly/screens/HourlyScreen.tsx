import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { useRecord } from '@/records/records';
import { formatShortDate, monthLabel, weekday } from '@/shared/lib/dates';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Chips } from '@/shared/ui/Chips';
import { RecordNote } from '@/shared/ui/RecordNote';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { Text } from '@/shared/ui/Text';
import { SummaryCard } from '../components/SummaryCard';
import { OTHER, STATUSES } from '../lib/statuses';

export function HourlyScreen() {
  const styles = useStyles(sheet);
  const colors = useColors();
  const { value: report, savedAt, loading, error, refresh } = useRecord('hourly');
  const [month, setMonth] = useState('all');
  const [status, setStatus] = useState('all');

  const { months, codes } = useMemo(() => {
    const present = new Set(report?.days.flatMap(day => day.periods));
    return { months: [...new Set(report?.days.map(day => day.date.slice(0, 7)))], codes: Object.keys(STATUSES).filter(code => present.has(code)) };
  }, [report]);
  const activeMonth = months.includes(month) ? month : 'all';
  const activeStatus = codes.includes(status) ? status : 'all';
  const days = useMemo(() => (report?.days ?? []).filter(day => (activeMonth === 'all' || day.date.startsWith(activeMonth)) && (activeStatus === 'all' || day.periods.includes(activeStatus))), [report, activeMonth, activeStatus]);
  const hasSummary = !!report && Object.values(report.summary).some(value => value !== null);

  return (
    <FlatList
      data={days}
      keyExtractor={(item, index) => `${item.date}-${index}`}
      contentContainerStyle={styles.content}
      initialNumToRender={14}
      refreshControl={<RefreshControl refreshing={loading && !!report} onRefresh={refresh} />}
      ListHeaderComponent={(
        <View style={styles.top}>
          <ScreenHeader title="Hourly Attendance" savedAt={savedAt} loading={loading} onReload={refresh} />
          <RecordNote empty={!report?.days.length} loading={loading} error={error} emptyText="No daily attendance records are available yet." onRetry={refresh} />
          {report && hasSummary ? <SummaryCard summary={report.summary} /> : null}
          {months.length > 1 ? <Chips options={[{ value: 'all', label: 'All months' }, ...months.map(value => ({ value, label: monthLabel(value) }))]} selected={activeMonth} onSelect={setMonth} /> : null}
          {codes.length ? <Chips options={[{ value: 'all', label: 'All' }, ...codes.map(value => ({ value, label: `${value} ${STATUSES[value].label}` }))]} selected={activeStatus} onSelect={setStatus} /> : null}
          {report?.days.length ? (
            <View style={styles.row}>
              <Text style={[styles.date, styles.heading]}>{days.length} {days.length === 1 ? 'day' : 'days'}</Text>
              {report.periods.map((period, index) => <Text key={index} style={[styles.cell, styles.heading]} numberOfLines={1}>{period}</Text>)}
            </View>
          ) : null}
        </View>
      )}
      renderItem={({ item }) => (
        <View style={[styles.row, styles.day]}>
          <View style={styles.date}>
            <Text style={styles.dateText}>{formatShortDate(item.date)}</Text>
            <Text style={styles.weekday}>{weekday(item.date)}</Text>
          </View>
          {item.periods.map((code, index) => {
            const look = code ? STATUSES[code] ?? OTHER : null;
            return <Text key={index} style={[styles.cell, styles.status, look && { backgroundColor: colors[look.background], color: colors[look.color] }]} numberOfLines={1} ellipsizeMode="clip" accessibilityLabel={code ? look?.label || code : 'Not marked'}>{code ?? '-'}</Text>;
          })}
        </View>
      )}
    />
  );
}

const sheet = createThemedStyles(colors => ({
  content: { paddingHorizontal: 10, paddingVertical: 14, paddingBottom: 32 },
  top: { gap: 12, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  day: { paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: colors.line },
  date: { width: 50 },
  dateText: { fontSize: 12, fontWeight: '700', color: colors.text },
  weekday: { fontSize: 10, color: colors.faint },
  heading: { fontSize: 10, fontWeight: '800', color: colors.faint },
  cell: { flex: 1, textAlign: 'center' },
  status: { fontSize: 10, fontWeight: '800', color: colors.disabled, paddingVertical: 6, borderRadius: 7, overflow: 'hidden' }
}));