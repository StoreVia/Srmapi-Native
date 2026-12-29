import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { createStyles } from '@/lib/scale';
import { ArrowDownWideNarrow, ArrowUpNarrowWide, Calculator, RotateCcw } from '@/components/ui/icons';
import { AttendanceCard } from '@/components/attendance/AttendanceCard';
import { WhatIfDialog } from '@/components/attendance/WhatIfDialog';
import { RecordNote } from '@/components/ui/RecordNote';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { toast } from '@/components/ui/toast';
import { calculateAbsenceSimulation, countTodayAttendance, toAttendanceShape, withClasses } from '@/lib/attendanceSimulation';
import type { SimulationDayStatus } from '@/lib/simulationTypes';
import { setPreferences, usePreferences, type SortOrder } from '@/store/preferences';
import { peek, reload, useRecord } from '@/store/records';

type DayMap = Record<string, SimulationDayStatus>;
type Counts = Map<string, { p: number; a: number }>;

const NEXT_SORT: Record<SortOrder, SortOrder> = { default: 'asc', asc: 'desc', desc: 'default' };
const SORT_LABEL: Record<SortOrder, string> = { default: 'college order', asc: 'lowest first', desc: 'highest first' };

function without(days: DayMap, date: string): DayMap {
  return Object.fromEntries(Object.entries(days).filter(([key]) => key !== date));
}

export default function AttendanceScreen() {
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
              <TouchableOpacity style={styles.sort} onPress={() => setPreferences({ attendanceSort: NEXT_SORT[attendanceSort] })} hitSlop={6} accessibilityLabel={`Sorted by ${SORT_LABEL[attendanceSort]}. Change order`}><SortIcon size={18} color={attendanceSort === 'default' ? '#94A3B8' : '#000'} /></TouchableOpacity>
            </ScreenHeader>
            <View style={styles.tools}>
              <TouchableOpacity style={[styles.tool, simulating && styles.toolActive]} onPress={() => setWhatIf(true)} accessibilityRole="button">
                <Calculator size={13} color={simulating ? '#FFF' : '#1E293B'} strokeWidth={2.5} />
                <Text style={[styles.toolText, simulating && styles.toolTextActive]}>What If?{selected ? ` (${selected})` : ''}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.tool, styles.toolActive]} onPress={calculateToday} disabled={calculating || !subjects.length} accessibilityRole="button">
                {calculating ? <ActivityIndicator size="small" color="#FFF" /> : <Text style={[styles.toolText, styles.toolTextActive]}>Calculate Today</Text>}
              </TouchableOpacity>
              {selected || today ? <TouchableOpacity style={styles.reset} onPress={reset} accessibilityLabel="Reset projection"><RotateCcw size={14} color="#475569" strokeWidth={2.5} /></TouchableOpacity> : null}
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

const styles = createStyles({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  top: { gap: 12 },
  sort: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center' },
  tools: { flexDirection: 'row', gap: 8 },
  tool: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, height: 38, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0', backgroundColor: '#FFF' },
  toolActive: { backgroundColor: '#000', borderColor: '#000' },
  toolText: { fontSize: 12, fontWeight: '700', color: '#1E293B' },
  toolTextActive: { color: '#FFF' },
  reset: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' }
});