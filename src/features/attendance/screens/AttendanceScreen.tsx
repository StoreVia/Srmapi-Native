import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { peek, reload, useRecord } from '@/records/records';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { RecordNote } from '@/shared/ui/RecordNote';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { Text } from '@/shared/ui/Text';
import { ArrowDownWideNarrow, ArrowUpNarrowWide, Calculator, History, RotateCcw } from '@/shared/ui/icons';
import { toast } from '@/shared/ui/toast';
import { setPreferences, usePreferences, type SortOrder } from '@/storage/preferences';
import { AttendanceCard } from '../components/AttendanceCard';
import { WhatIfDialog } from '../components/WhatIfDialog';
import { calculateAbsenceSimulation } from '../lib/simulation';
import { countTodayAttendance, toAttendanceShape, withClasses } from '../lib/subjects';
import type { SimulationDayStatus } from '../types';

type DayMap = Record<string, SimulationDayStatus>;
type Counts = Map<string, { p: number; a: number }>;

const NEXT_SORT: Record<SortOrder, SortOrder> = { default: 'asc', asc: 'desc', desc: 'default' };
const SORT_LABEL: Record<SortOrder, string> = { default: 'college order', asc: 'lowest first', desc: 'highest first' };

function without(days: DayMap, date: string): DayMap {
  return Object.fromEntries(Object.entries(days).filter(([key]) => key !== date));
}

export function AttendanceScreen() {
  const styles = useStyles(sheet);
  const colors = useColors();
  const router = useRouter();
  const attendance = useRecord('attendance');
  const schedule = useRecord('schedule');
  const { attendanceSort } = usePreferences();
  const [whatIf, setWhatIf] = useState(false);
  const [days, setDays] = useState<DayMap>({});
  const [prediction, setPrediction] = useState<{ source: unknown; counts: Counts } | null>(null);
  const [calculating, setCalculating] = useState(false);

  const subjects = useMemo(() => attendance.value ?? [], [attendance.value]);
  const shapes = useMemo(() => subjects.map(toAttendanceShape), [subjects]);
  const simulation = useMemo(() => calculateAbsenceSimulation(shapes, schedule.value?.timetable ?? [], days), [shapes, schedule.value, days]);
  const simulating = simulation.totalMissedClasses > 0 || simulation.totalAttendedClasses > 0;
  const today = prediction && prediction.source === attendance.value ? prediction.counts : null;
  const selected = Object.keys(days).length;

  const rows = useMemo(() => {
    const list = subjects.map((subject, index) => {
      const simulated = simulation.subjects[index];
      const counted = today?.get(subject.subject_code);
      const present = simulating ? simulated.attendedClasses : counted?.p ?? 0;
      const absent = simulating ? simulated.missedClasses : counted?.a ?? 0;
      const changed = present > 0 || absent > 0;
      return { subject: changed ? withClasses(subject, present, absent) : subject, changed };
    });
    if (attendanceSort === 'default') return list;
    const direction = attendanceSort === 'asc' ? 1 : -1;
    return list.sort((a, b) => direction * ((parseFloat(a.subject.attendance_percentage) || 0) - (parseFloat(b.subject.attendance_percentage) || 0)));
  }, [subjects, simulation, simulating, today, attendanceSort]);

  const setDay = useCallback((date: string, status: SimulationDayStatus) => setDays(current => ({ ...current, [date]: status })), []);
  const removeDay = useCallback((date: string) => setDays(current => without(current, date)), []);
  const toggleDay = useCallback((date: string) => setDays(current => {
    if (!current[date]) return { ...current, [date]: 'absent' };
    return current[date] === 'absent' ? { ...current, [date]: 'present' } : without(current, date);
  }), []);
  const reset = () => {
    setDays({});
    setPrediction(null);
  };
  const refresh = () => void reload('attendance', 'schedule');

  const calculateToday = async () => {
    setCalculating(true);
    const error = await reload('today');
    setCalculating(false);
    const records = peek('today') ?? [];
    if (error) {
      toast.error(error.message);
      return;
    }
    if (!records.length) {
      toast.info('No attendance has been marked for today yet.');
      return;
    }
    setDays({});
    setPrediction({ source: attendance.value, counts: countTodayAttendance(records, shapes) });
    toast.success(`Added ${records.length} class${records.length === 1 ? '' : 'es'} from today.`);
  };

  const SortIcon = attendanceSort === 'asc' ? ArrowUpNarrowWide : ArrowDownWideNarrow;
  return (
    <>
      <FlatList
        data={rows}
        keyExtractor={(item, index) => `${item.subject.subject_code}-${index}`}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={attendance.loading && !!attendance.value} onRefresh={refresh} />}
        ListHeaderComponent={(
          <View style={styles.top}>
            <ScreenHeader title="Attendance" savedAt={attendance.savedAt} loading={attendance.loading} onReload={refresh}>
              <TouchableOpacity style={styles.sort} onPress={() => router.navigate('/history')} hitSlop={6} accessibilityRole="button" accessibilityLabel="Attendance history"><History size={18} color={colors.muted} /></TouchableOpacity>
              <TouchableOpacity style={styles.sort} onPress={() => setPreferences({ attendanceSort: NEXT_SORT[attendanceSort] })} hitSlop={6} accessibilityLabel={`Sorted by ${SORT_LABEL[attendanceSort]}. Change order`}><SortIcon size={18} color={attendanceSort === 'default' ? colors.faint : colors.text} /></TouchableOpacity>
            </ScreenHeader>
            <View style={styles.tools}>
              <TouchableOpacity style={[styles.tool, simulating && styles.toolActive]} onPress={() => setWhatIf(true)} accessibilityRole="button">
                <Calculator size={13} color={simulating ? colors.onSolid : colors.text} strokeWidth={2.5} />
                <Text style={[styles.toolText, simulating && styles.toolTextActive]}>What If?{selected ? ` (${selected})` : ''}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.tool, styles.toolActive]} onPress={calculateToday} disabled={calculating || !subjects.length} accessibilityRole="button">
                {calculating ? <ActivityIndicator size="small" color={colors.onSolid} /> : <Text style={[styles.toolText, styles.toolTextActive]}>Calculate Today</Text>}
              </TouchableOpacity>
              {selected || today ? <TouchableOpacity style={styles.reset} onPress={reset} accessibilityLabel="Reset projection"><RotateCcw size={14} color={colors.body} strokeWidth={2.5} /></TouchableOpacity> : null}
            </View>
            <RecordNote empty={!subjects.length} loading={attendance.loading} error={attendance.error} emptyText="The college site has no attendance for you yet." onRetry={refresh} />
          </View>
        )}
        renderItem={({ item }) => <AttendanceCard subject={item.subject} changed={item.changed} />}
      />
      <WhatIfDialog visible={whatIf} onClose={() => setWhatIf(false)} dateStatusMap={days} summary={simulation} onToggleDate={toggleDay} onSetDateStatus={setDay} onRemoveDate={removeDay} onClear={reset} />
    </>
  );
}

const sheet = createThemedStyles(colors => ({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  top: { gap: 12 },
  sort: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.soft, borderWidth: 1, borderColor: colors.border, justifyContent: 'center', alignItems: 'center' },
  tools: { flexDirection: 'row', gap: 8 },
  tool: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, height: 38, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  toolActive: { backgroundColor: colors.solid, borderColor: colors.solid },
  toolText: { fontSize: 12, fontWeight: '700', color: colors.text },
  toolTextActive: { color: colors.onSolid },
  reset: { width: 38, height: 38, borderRadius: 10, backgroundColor: colors.soft, justifyContent: 'center', alignItems: 'center' }
}));