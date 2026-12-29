import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { createStyles } from '@/lib/scale';
import { Chips } from '@/components/ui/Chips';
import { RecordNote } from '@/components/ui/RecordNote';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { formatShortDate, monthLabel, weekday } from '@/lib/calendar';
import type { HourlySummary } from '@/portal/types';
import { useRecord } from '@/store/records';

const STATUSES: Record<string, { label: string; background: string; color: string }> = {
  P: { label: 'Present', background: '#DCFCE7', color: '#15803D' },
  A: { label: 'Absent', background: '#FEE2E2', color: '#B91C1C' },
  OD: { label: 'On duty', background: '#CFFAFE', color: '#0E7490' },
  ML: { label: 'Medical leave', background: '#EDE9FE', color: '#6D28D9' },
  CL: { label: 'Casual leave', background: '#DBEAFE', color: '#1D4ED8' },
  DA: { label: 'Disciplinary action', background: '#FFEDD5', color: '#C2410C' },
  LA: { label: 'Late', background: '#FEF3C7', color: '#B45309' }
};
const OTHER = { label: '', background: '#F1F5F9', color: '#334155' };

function Summary({ summary }: { summary: HourlySummary }) {
  const [open, setOpen] = useState(false);
  const stats = [
    { label: 'Working days', value: summary.workingDays },
    { label: 'Total hours', value: summary.totalHours },
    { label: 'Present', value: summary.present },
    { label: 'Absent', value: summary.absent }
  ];
  const breakdown = [
    { label: 'Leave', value: summary.leave },
    { label: 'Casual leave', value: summary.CL },
    { label: 'Medical leave', value: summary.ML },
    { label: 'On duty', value: summary.OD },
    { label: 'Disciplinary action', value: summary.DA },
    { label: 'Late', value: summary.LA }
  ].filter(item => item.value !== null);

  return (
    <View style={styles.summary}>
      <Text style={styles.percentage}>{summary.percentage === null ? 'Overall not given' : `${summary.percentage}% overall`}</Text>
      <View style={styles.stats}>
        {stats.map(({ label, value }) => (
          <View key={label} style={styles.stat}>
            <Text style={styles.statValue}>{value ?? '-'}</Text>
            <Text style={styles.statLabel}>{label}</Text>
          </View>
        ))}
      </View>
      {breakdown.length || summary.calculation ? <TouchableOpacity onPress={() => setOpen(!open)} hitSlop={8} accessibilityRole="button"><Text style={styles.toggle}>{open ? 'Hide absences and calculation' : 'Show absences and calculation'}</Text></TouchableOpacity> : null}
      {open ? (
        <View style={styles.breakdown}>
          {breakdown.map(({ label, value }) => <Text key={label} style={styles.breakdownText}>{label}: {value}</Text>)}
          <Text style={styles.breakdownText}>The college site counts leave, on duty hours, late arrivals and disciplinary action as absent here, and gives the overall percentage separately.</Text>
          {summary.calculation ? <Text style={styles.breakdownText}>{summary.calculation}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}

export default function HourlyScreen() {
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
          {report && hasSummary ? <Summary summary={report.summary} /> : null}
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
            return <Text key={index} style={[styles.cell, styles.status, look && { backgroundColor: look.background, color: look.color }]} numberOfLines={1} ellipsizeMode="clip" accessibilityLabel={code ? look?.label || code : 'Not marked'}>{code ?? '-'}</Text>;
          })}
        </View>
      )}
    />
  );
}

const styles = createStyles({
  content: { paddingHorizontal: 10, paddingVertical: 14, paddingBottom: 32 },
  top: { gap: 12, marginBottom: 6 },
  summary: { backgroundColor: '#FFF', borderRadius: 16, borderWidth: 1, borderColor: '#F1F5F9', padding: 16, gap: 12 },
  percentage: { fontSize: 20, fontWeight: '900', color: '#0F172A' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' },
  stat: { alignItems: 'center' },
  statValue: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  statLabel: { fontSize: 10, fontWeight: '700', color: '#94A3B8' },
  toggle: { fontSize: 12, fontWeight: '700', color: '#2563EB' },
  breakdown: { gap: 4 },
  breakdownText: { fontSize: 12, color: '#64748B', lineHeight: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  day: { paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: '#EEF2F7' },
  date: { width: 50 },
  dateText: { fontSize: 12, fontWeight: '700', color: '#0F172A' },
  weekday: { fontSize: 10, color: '#94A3B8' },
  heading: { fontSize: 10, fontWeight: '800', color: '#94A3B8' },
  cell: { flex: 1, textAlign: 'center' },
  status: { fontSize: 10, fontWeight: '800', color: '#CBD5E1', paddingVertical: 6, borderRadius: 7, overflow: 'hidden' }
});