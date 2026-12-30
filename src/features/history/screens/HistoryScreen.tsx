import { useCallback, useState } from 'react';
import { FlatList, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { session } from '@/portal/client';
import type { AttendanceSubject } from '@/portal/types';
import { listHistory, readHistory } from '@/records/history';
import { formatReadableDate } from '@/shared/lib/dates';
import { useStore } from '@/shared/lib/store';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { Text } from '@/shared/ui/Text';
import { ChevronDown, ChevronUp } from '@/shared/ui/icons';

export function HistoryScreen() {
  const styles = useStyles(sheet);
  const colors = useColors();
  const router = useRouter();
  const { account } = useStore(session.state);
  const [dates, setDates] = useState<string[]>([]);
  const [open, setOpen] = useState<{ date: string; subjects: AttendanceSubject[] } | null>(null);

  useFocusEffect(useCallback(() => {
    setDates(account ? listHistory(account) : []);
  }, [account]));

  const toggle = (date: string) => setOpen(open?.date === date || !account ? null : { date, subjects: readHistory(account, date) ?? [] });

  return (
    <FlatList
      data={dates}
      keyExtractor={date => date}
      contentContainerStyle={styles.content}
      extraData={open}
      ListHeaderComponent={<ScreenHeader title="Attendance History" onBack={() => router.navigate('/attendance')} subtitle="Saved on this phone each day the app loads your attendance" />}
      ListEmptyComponent={<Text style={styles.empty}>Nothing is saved yet. Open Attendance once and today will appear here.</Text>}
      renderItem={({ item: date }) => {
        const expanded = open?.date === date;
        const Icon = expanded ? ChevronUp : ChevronDown;
        return (
          <View style={styles.card}>
            <TouchableOpacity style={styles.head} onPress={() => toggle(date)} accessibilityRole="button" accessibilityState={{ expanded }}>
              <Text style={styles.date}>{formatReadableDate(date)}</Text>
              <Icon size={18} color={colors.muted} />
            </TouchableOpacity>
            {expanded ? open.subjects.map((subject, index) => (
              <View key={index} style={styles.row}>
                <View style={styles.names}>
                  <Text style={styles.code}>{subject.subject_code}</Text>
                  <Text style={styles.name} numberOfLines={1}>{subject.subject_name}</Text>
                </View>
                <Text style={styles.count}>{subject.present}/{subject.classes_conducted}</Text>
                <Text style={styles.percentage}>{subject.attendance_percentage}%</Text>
              </View>
            )) : null}
          </View>
        );
      }}
    />
  );
}

const sheet = createThemedStyles(colors => ({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  empty: { paddingVertical: 40, textAlign: 'center', fontSize: 13, fontWeight: '700', color: colors.muted },
  card: { backgroundColor: colors.card, borderRadius: 15, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 16 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
  date: { fontSize: 14, fontWeight: '800', color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9, borderTopWidth: 1, borderTopColor: colors.line },
  names: { flex: 1 },
  code: { fontSize: 11, fontWeight: '800', color: colors.muted },
  name: { fontSize: 12, fontWeight: '600', color: colors.text },
  count: { fontSize: 12, fontWeight: '700', color: colors.muted },
  percentage: { minWidth: 72, textAlign: 'right', fontSize: 13, fontWeight: '900', color: colors.text }
}));