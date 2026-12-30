import { useState } from 'react';
import { ActivityIndicator, FlatList, Keyboard, RefreshControl, TouchableOpacity, View } from 'react-native';
import { toPortalError } from '@/portal/http/errors';
import { submitAttendanceCode, type CodeOutcome } from '@/portal/submissions/attendanceCode';
import { load, useRecord } from '@/records/records';
import { track } from '@/shared/lib/analytics';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { RecordNote } from '@/shared/ui/RecordNote';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { Text } from '@/shared/ui/Text';
import { toast } from '@/shared/ui/toast';
import { CodeInput } from '../components/CodeInput';

type Notice = { good: boolean; text: string };

export function AttendanceCodeScreen() {
  const styles = useStyles(sheet);
  const colors = useColors();
  const today = useRecord('today');
  const [code, setCode] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const records = today.value ?? [];

  const finish = (outcome: CodeOutcome) => {
    const good = outcome.status === 'captured' || outcome.status === 'already';
    setNotice({ good, text: outcome.message });
    if (good) {
      setCode('');
      toast.success(outcome.message);
    }
    if (good || outcome.status === 'unreadable') void today.refresh();
    if (good) void load('attendance', '', true);
  };

  const submit = async () => {
    if (sending) return;
    if (!code) {
      setNotice({ good: false, text: 'Enter the code first.' });
      return;
    }
    Keyboard.dismiss();
    setSending(true);
    setNotice(null);
    try {
      const outcome = await submitAttendanceCode(code);
      track('attendance_code', { result: outcome.status });
      finish(outcome);
    } catch (error) {
      const known = toPortalError(error);
      track('attendance_code', { result: known.kind });
      const uncertain = known.kind === 'timeout' || known.kind === 'offline' || known.kind === 'connection';
      setNotice({ good: false, text: uncertain ? `${known.message} Your code is still here. Check today's list before sending it again.` : known.message });
      if (uncertain) void today.refresh();
    } finally {
      setSending(false);
    }
  };

  return (
    <FlatList
      data={records}
      keyExtractor={(item, index) => `${item.subject}-${item.hour}-${index}`}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={today.loading && !!today.value} onRefresh={today.refresh} />}
      ListHeaderComponent={(
        <View style={styles.top}>
          <ScreenHeader title="Attendance Code" savedAt={today.savedAt} loading={today.loading} onReload={today.refresh} />
          <View style={styles.card}>
            <CodeInput value={code} onChange={setCode} onSubmit={submit} editable={!sending} />
            <TouchableOpacity style={[styles.button, sending && styles.buttonBusy]} onPress={submit} disabled={sending} accessibilityRole="button">
              {sending ? <ActivityIndicator color={colors.onSolid} /> : <Text style={styles.buttonText}>Submit Code</Text>}
            </TouchableOpacity>
            {notice ? <Text style={[styles.notice, notice.good ? styles.good : styles.bad]} accessibilityLiveRegion="polite">{notice.text}</Text> : null}
          </View>
          <Text style={styles.section}>Today</Text>
          <RecordNote empty={!records.length} loading={today.loading} error={today.error} emptyText="No attendance has been marked for today yet." onRetry={today.refresh} />
        </View>
      )}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.subject}>{item.subject}</Text>
            <Text style={styles.meta}>{item.date} | Hour {item.hour}</Text>
          </View>
          <Text style={[styles.badge, item.status === 'P' ? styles.present : styles.absent]}>{item.status === 'P' ? 'PRESENT' : 'ABSENT'}</Text>
        </View>
      )}
    />
  );
}

const sheet = createThemedStyles(colors => ({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  top: { gap: 14 },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.line, gap: 12 },
  button: { backgroundColor: colors.solid, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  buttonBusy: { opacity: 0.7 },
  buttonText: { color: colors.onSolid, fontWeight: '800', fontSize: 14 },
  notice: { fontSize: 13, fontWeight: '700', textAlign: 'center', lineHeight: 19 },
  good: { color: colors.successText },
  bad: { color: colors.dangerText },
  section: { fontSize: 13, fontWeight: '800', color: colors.muted },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: colors.line },
  rowText: { flex: 1, paddingRight: 10 },
  subject: { fontSize: 13, fontWeight: '700', color: colors.text },
  meta: { fontSize: 11, color: colors.muted, marginTop: 2 },
  badge: { fontSize: 10, fontWeight: '800', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, overflow: 'hidden' },
  present: { backgroundColor: colors.greenTone, color: colors.successText },
  absent: { backgroundColor: colors.redTone, color: colors.dangerText }
}));