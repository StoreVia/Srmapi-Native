import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, TouchableOpacity, View } from 'react-native';
import { toPortalError, type PortalError } from '@/portal/http/errors';
import { checkComment, loadFeedbackPage, RATINGS, submitFeedback, type FeedbackPage, type FeedbackResult, type Rating } from '@/portal/submissions/feedback';
import { track } from '@/shared/lib/analytics';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Dialog } from '@/shared/ui/Dialog';
import { RecordNote } from '@/shared/ui/RecordNote';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { Text, TextInput } from '@/shared/ui/Text';
import { CircleCheck, CircleX, Shuffle, Square, SquareCheck } from '@/shared/ui/icons';
import { toast } from '@/shared/ui/toast';
import comments from '../data/comments.json';

function randomComment(): string {
  return comments[Math.floor(Math.random() * comments.length)];
}

export function FeedbackScreen() {
  const styles = useStyles(sheet);
  const colors = useColors();
  const [page, setPage] = useState<FeedbackPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<PortalError | null>(null);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [rating, setRating] = useState<Rating>(RATINGS[4]);
  const [comment, setComment] = useState(randomComment);
  const [confirming, setConfirming] = useState(false);
  const [sending, setSending] = useState(false);
  const [results, setResults] = useState<FeedbackResult[]>([]);

  const request = useCallback(() => loadFeedbackPage().then(setPage).catch((failure: unknown) => setError(toPortalError(failure))).finally(() => setLoading(false)), []);
  const load = () => {
    setLoading(true);
    setError(null);
    return request();
  };

  useEffect(() => { void request(); }, [request]);

  const subjects = page?.subjects ?? [];
  const chosen = subjects.filter(subject => !skipped.includes(subject.id));
  const problem = checkComment(comment);
  const toggle = (id: string) => setSkipped(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);

  const submit = async () => {
    setConfirming(false);
    if (!page || sending) return;
    setSending(true);
    setResults([]);
    try {
      const all = await submitFeedback(page, chosen, rating, comment, result => setResults(current => [...current, result]));
      const done = all.filter(result => result.success).length;
      track('feedback_submit', { submitted: done, failed: all.length - done });
      if (done === all.length) toast.success(`Feedback submitted for ${done} subject${done === 1 ? '' : 's'}.`);
      else toast.error(`${all.length - done} of ${all.length} subjects were not submitted. The reasons are listed below.`);
      await load();
    } catch (failure) {
      toast.error(toPortalError(failure).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={loading && !!page} onRefresh={load} />}>
      <ScreenHeader title="End Term Feedback" subtitle="Submits the same rating and comment for every ticked subject" loading={loading} onReload={sending ? undefined : load} />

      {results.length ? (
        <View style={styles.card}>
          <Text style={styles.section}>Result</Text>
          {results.map(({ subject, success, message }) => {
            const Icon = success ? CircleCheck : CircleX;
            return (
              <View key={subject.id} style={styles.item}>
                <Icon size={18} color={success ? colors.success : colors.danger} />
                <View style={styles.names}>
                  <Text style={styles.name}>{subject.name}</Text>
                  <Text style={success ? styles.good : styles.bad}>{message}</Text>
                </View>
              </View>
            );
          })}
        </View>
      ) : null}

      <RecordNote empty={!subjects.length} loading={loading} error={error} emptyText="No subjects are waiting for feedback. The college site may not have opened it, or yours is already submitted." onRetry={load} />

      {subjects.length ? (
        <>
          <View style={styles.card}>
            <Text style={styles.section}>Subjects ({chosen.length} of {subjects.length})</Text>
            {subjects.map(subject => {
              const active = !skipped.includes(subject.id);
              const Icon = active ? SquareCheck : Square;
              return (
                <TouchableOpacity key={subject.id} style={styles.item} onPress={() => toggle(subject.id)} disabled={sending} accessibilityRole="checkbox" accessibilityState={{ checked: active }}>
                  <Icon size={20} color={active ? colors.text : colors.faint} />
                  <View style={styles.names}>
                    <Text style={styles.name}>{subject.name}</Text>
                    {subject.faculty ? <Text style={styles.faculty}>{subject.faculty}</Text> : null}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.card}>
            <Text style={styles.section}>Rating</Text>
            {RATINGS.map(option => (
              <TouchableOpacity key={option.value} style={styles.item} onPress={() => setRating(option)} disabled={sending} accessibilityRole="radio" accessibilityState={{ checked: option === rating }}>
                <View style={[styles.radio, option === rating && styles.radioActive]} />
                <Text style={styles.name}>{option.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.card}>
            <View style={styles.commentHead}>
              <Text style={styles.section}>Comment</Text>
              <TouchableOpacity style={styles.shuffle} onPress={() => setComment(randomComment())} disabled={sending} hitSlop={8} accessibilityRole="button">
                <Shuffle size={14} color={colors.text} />
                <Text style={styles.shuffleText}>Another</Text>
              </TouchableOpacity>
            </View>
            <TextInput style={styles.input} value={comment} onChangeText={setComment} editable={!sending} multiline maxLength={500} textAlignVertical="top" />
            {problem ? <Text style={styles.bad}>{problem}</Text> : null}
          </View>

          <TouchableOpacity style={[styles.button, (sending || !!problem || !chosen.length) && styles.buttonOff]} onPress={() => setConfirming(true)} disabled={sending || !!problem || !chosen.length} accessibilityRole="button">
            {sending ? <><ActivityIndicator color={colors.onSolid} /><Text style={styles.buttonText}>{results.length} of {chosen.length} done</Text></> : <Text style={styles.buttonText}>Submit feedback</Text>}
          </TouchableOpacity>
        </>
      ) : null}

      <Dialog visible={confirming} title="Submit feedback?" message={`"${rating.label}" with your comment will be sent for ${chosen.length} subject${chosen.length === 1 ? '' : 's'}. The college site does not let you change it afterwards.`} onClose={() => setConfirming(false)} cancelLabel="Cancel" confirmLabel="Submit" onConfirm={submit} />
    </ScrollView>
  );
}

const sheet = createThemedStyles(colors => ({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  card: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.line, padding: 16, gap: 4 },
  section: { fontSize: 13, fontWeight: '800', color: colors.muted },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 },
  names: { flex: 1 },
  name: { fontSize: 13, fontWeight: '700', color: colors.text },
  faculty: { fontSize: 11, color: colors.muted, marginTop: 2 },
  good: { fontSize: 12, fontWeight: '600', color: colors.successText },
  bad: { fontSize: 12, fontWeight: '600', color: colors.dangerText },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: colors.disabled },
  radioActive: { borderWidth: 6, borderColor: colors.solid },
  commentHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  shuffle: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  shuffleText: { fontSize: 12, fontWeight: '700', color: colors.text },
  input: { minHeight: 84, marginTop: 8, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, padding: 12, fontSize: 14, color: colors.text },
  button: { flexDirection: 'row', gap: 10, height: 50, borderRadius: 14, backgroundColor: colors.solid, alignItems: 'center', justifyContent: 'center' },
  buttonOff: { opacity: 0.5 },
  buttonText: { color: colors.onSolid, fontSize: 14, fontWeight: '800' }
}));