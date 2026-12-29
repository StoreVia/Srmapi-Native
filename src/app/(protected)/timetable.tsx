import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { createStyles } from '@/lib/scale';
import { AttendanceCard } from '@/components/attendance/AttendanceCard';
import { ClassStatus } from '@/components/timetable/ClassStatus';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { RecordNote } from '@/components/ui/RecordNote';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { findMatchingSubject, parsePeriod, toAttendanceShape } from '@/lib/attendanceSimulation';
import { DAYS, findDay, SLOTS, todayName } from '@/lib/timetable';
import { useRecord } from '@/store/records';

type Selected = { code: string; name: string; venue: string; day: string; slot: string };

export default function TimetableScreen() {
  const schedule = useRecord('schedule');
  const { value: attendance } = useRecord('attendance');
  const [selected, setSelected] = useState<Selected | null>(null);
  const timetable = useMemo(() => schedule.value?.timetable ?? [], [schedule.value]);
  const names = useMemo(() => new Map(schedule.value?.subjects.map(subject => [subject.code, subject.name])), [schedule.value]);
  const today = todayName(new Date());

  const record = useMemo(() => {
    if (!selected || !attendance) return null;
    const shapes = attendance.map(toAttendanceShape);
    const match = findMatchingSubject(selected.code, shapes) ?? findMatchingSubject(selected.name, shapes);
    return attendance.find(subject => subject.subject_code === match?.subject_code) ?? null;
  }, [selected, attendance]);

  return (
    <>
      <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={schedule.loading && !!schedule.value} onRefresh={schedule.refresh} />}>
        <ScreenHeader title="Timetable" savedAt={schedule.savedAt} loading={schedule.loading} onReload={schedule.refresh} />
        <RecordNote empty={!timetable.length} loading={schedule.loading} error={schedule.error} emptyText="No timetable is available yet." onRetry={schedule.refresh} />
        {timetable.length ? (
          <>
            <ClassStatus timetable={timetable} names={names} />
            <View style={styles.grid}>
              <View style={styles.days}>
                <View style={[styles.head, styles.dayHead]}><Text style={styles.headText}>Day</Text></View>
                {DAYS.map(day => <View key={day} style={[styles.day, day === today && styles.today]}><Text style={[styles.dayText, day === today && styles.todayText]}>{day.slice(0, 3)}</Text></View>)}
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View>
                  <View style={styles.row}>{SLOTS.map(slot => <View key={slot} style={styles.head}><Text style={styles.headText}>{slot}</Text></View>)}</View>
                  {DAYS.map(day => {
                    const subjects = findDay(timetable, day)?.subjects ?? [];
                    return (
                      <View key={day} style={styles.row}>
                        {SLOTS.map((slot, index) => {
                          const { code, venue } = parsePeriod(subjects[index]);
                          const name = names.get(code) ?? '';
                          return (
                            <TouchableOpacity key={slot} style={[styles.cell, !code && styles.cellEmpty, day === today && styles.cellToday]} disabled={!code} onPress={() => setSelected({ code, name: name || code, venue, day, slot })}>
                              <Text style={styles.code}>{code || '-'}</Text>
                              {name ? <Text style={styles.name} numberOfLines={2}>{name}</Text> : null}
                              {venue ? <Text style={styles.venue} numberOfLines={1}>{venue}</Text> : null}
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    );
                  })}
                </View>
              </ScrollView>
            </View>
          </>
        ) : null}
      </ScrollView>

      <BottomSheet visible={!!selected} onClose={() => setSelected(null)}>
        <View style={styles.sheet}>
          <Text style={styles.sheetTitle}>{selected?.name}</Text>
          <Text style={styles.sheetMeta}>{[selected?.code, selected?.day, selected?.slot, selected?.venue].filter(Boolean).join(' | ')}</Text>
          {record ? <AttendanceCard key={record.subject_code} subject={record} /> : <Text style={styles.sheetMeta}>No attendance record was found for this subject.</Text>}
        </View>
      </BottomSheet>
    </>
  );
}

const styles = createStyles({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  grid: { flexDirection: 'row', borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#000' },
  days: { width: 48 },
  row: { flexDirection: 'row' },
  head: { height: 30, width: 104, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' },
  dayHead: { width: 48 },
  headText: { color: '#FFF', fontSize: 10, fontWeight: '900' },
  day: { height: 78, justifyContent: 'center', alignItems: 'center', borderBottomWidth: 1, borderColor: '#E5E5E5', backgroundColor: '#FFF' },
  today: { backgroundColor: '#000' },
  dayText: { fontSize: 11, fontWeight: '800', color: '#0F172A' },
  todayText: { color: '#FFF' },
  cell: { width: 104, height: 78, padding: 7, borderRightWidth: 1, borderBottomWidth: 1, borderColor: '#E5E5E5', backgroundColor: '#FFF' },
  cellEmpty: { backgroundColor: '#FAFAFA' },
  cellToday: { backgroundColor: '#F1F5F9' },
  code: { fontSize: 10, fontWeight: '900', color: '#000' },
  name: { fontSize: 9, color: '#404040', marginTop: 2, fontWeight: '700', lineHeight: 12 },
  venue: { fontSize: 9, fontWeight: '800', color: '#FFF', marginTop: 'auto', backgroundColor: '#000', paddingVertical: 2, textAlign: 'center', borderRadius: 4, overflow: 'hidden' },
  sheet: { padding: 20, gap: 10 },
  sheetTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  sheetMeta: { fontSize: 12, fontWeight: '700', color: '#64748B' }
});