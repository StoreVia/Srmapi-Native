import { memo, useState } from 'react';
import { TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native';
import type { AttendanceSubject } from '@/portal/types';
import type { ColorName } from '@/shared/theme/colors';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Dialog } from '@/shared/ui/Dialog';
import { Text, TextInput } from '@/shared/ui/Text';
import { Info } from '@/shared/ui/icons';
import { planSubject, type CardPlan } from '../lib/cardPlan';

type PlanKey = keyof CardPlan;

const EMPTY_PLAN: CardPlan = { bunks: 0, attends: 0 };
const PLANS: { key: PlanKey; label: string; short: string; title: string; message: string }[] = [
  { key: 'bunks', label: 'Plan Bunks', short: 'Bunk', title: 'Plan bunks', message: 'How many upcoming classes will you miss?' },
  { key: 'attends', label: 'Future', short: 'Attend', title: 'Future attendance', message: 'How many upcoming classes will you attend?' }
];

function percentageColor(percentage: number): ColorName {
  if (percentage < 75) return 'danger';
  return percentage <= 80 ? 'warning' : 'success';
}

interface AttendanceCardProps {
  subject: AttendanceSubject;
  changed?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const AttendanceCard = memo(function AttendanceCard({ subject, changed = false, style }: AttendanceCardProps) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const [plan, setPlan] = useState(EMPTY_PLAN);
  const [editing, setEditing] = useState<PlanKey | null>(null);
  const [details, setDetails] = useState(false);
  const [input, setInput] = useState('');
  const planned = plan.bunks > 0 || plan.attends > 0;
  const figures = planSubject(subject, plan);
  const editor = PLANS.find(item => item.key === editing);

  const open = (key: PlanKey) => {
    setInput(plan[key] ? String(plan[key]) : '');
    setEditing(key);
  };
  const apply = () => {
    if (editing) setPlan({ ...plan, [editing]: Math.min(999, Number(input) || 0) });
    setEditing(null);
  };

  const stats = [
    { label: 'Present', value: figures.present, color: colors.success },
    { label: 'Absent', value: figures.absent, color: colors.danger },
    { label: 'Total', value: figures.total, color: colors.body },
    figures.needed ? { label: 'Must attend', value: figures.needed, color: colors.warning } : { label: 'Can skip', value: figures.canSkip, color: colors.body }
  ];

  return (
    <View style={[styles.card, (changed || planned) && styles.cardChanged, style]}>
      <View style={styles.top}>
        <View style={styles.names}>
          <View style={styles.codeRow}>
            <Text style={styles.code}>{subject.subject_code}</Text>
            {changed || planned ? <Text style={styles.tag}>{planned ? 'PLANNED' : 'PREDICTED'}</Text> : null}
          </View>
          <Text style={styles.name}>{subject.subject_name}</Text>
        </View>
        <View style={styles.result}>
          <Text style={[styles.percentage, { color: colors[percentageColor(figures.percentage)] }]}>{figures.percentage.toFixed(2)}%</Text>
          <TouchableOpacity onPress={() => setDetails(true)} hitSlop={10} accessibilityLabel={`Details for ${subject.subject_name}`}><Info size={16} color={colors.muted} /></TouchableOpacity>
        </View>
      </View>

      <View style={styles.stats}>
        {stats.map(({ label, value, color }) => (
          <View key={label} style={styles.stat}>
            <Text style={styles.statLabel}>{label}</Text>
            <Text style={[styles.statValue, { color }]}>{value}</Text>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        {PLANS.map(({ key, label, short }) => <TouchableOpacity key={key} style={styles.action} onPress={() => open(key)} accessibilityRole="button"><Text style={styles.actionText}>{plan[key] ? `${short} ${plan[key]}` : label}</Text></TouchableOpacity>)}
        {planned ? <TouchableOpacity style={styles.reset} onPress={() => setPlan(EMPTY_PLAN)} accessibilityRole="button"><Text style={styles.resetText}>Reset</Text></TouchableOpacity> : null}
      </View>

      {editor ? (
        <Dialog visible title={editor.title} message={editor.message} onClose={() => setEditing(null)} cancelLabel="Cancel" confirmLabel="Apply" onConfirm={apply}>
          <TextInput style={styles.input} value={input} onChangeText={text => setInput(text.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="Classes" placeholderTextColor={colors.faint} maxLength={3} autoFocus returnKeyType="go" inputAccessoryViewButtonLabel="Continue" onSubmitEditing={apply} />
        </Dialog>
      ) : null}
      {details ? (
        <Dialog visible title={subject.subject_name} message={subject.subject_code} onClose={() => setDetails(false)}>
          <View style={styles.details}>
            <Text style={styles.detail}>Present: {subject.present_percentage}%</Text>
            <Text style={styles.detail}>OD/ML: {subject.od_ml_percentage}%{subject.od_ml_taken ? ` (${subject.od_ml_taken} taken)` : ''}</Text>
            <Text style={styles.detail}>Total with OD/ML: {subject.attendance_percentage}%</Text>
          </View>
        </Dialog>
      ) : null}
    </View>
  );
});

const sheet = createThemedStyles(colors => ({
  card: { backgroundColor: colors.card, padding: 16, borderRadius: 15, borderWidth: 1, borderColor: colors.line },
  cardChanged: { borderColor: colors.solid },
  top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 12 },
  names: { flexGrow: 1, flexShrink: 1, flexBasis: 120 },
  codeRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  code: { fontSize: 11, fontWeight: '800', color: colors.muted },
  tag: { fontSize: 8, fontWeight: '900', color: colors.onSolid, backgroundColor: colors.solid, paddingHorizontal: 5, paddingVertical: 1, borderRadius: 4, overflow: 'hidden' },
  name: { fontSize: 13, fontWeight: '700', color: colors.text, marginTop: 2 },
  result: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  percentage: { fontSize: 18, fontWeight: '900' },
  stats: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.line },
  stat: { alignItems: 'center' },
  statLabel: { fontSize: 10, color: colors.faint, fontWeight: '700' },
  statValue: { fontSize: 15, fontWeight: '700' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  action: { flexGrow: 1, flexBasis: 68, backgroundColor: colors.solid, paddingVertical: 9, borderRadius: 8, alignItems: 'center' },
  actionText: { color: colors.onSolid, fontSize: 11, fontWeight: '700' },
  reset: { backgroundColor: colors.soft, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 8, justifyContent: 'center' },
  resetText: { fontSize: 11, color: colors.body, fontWeight: '700' },
  input: { marginTop: 16, height: 48, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, fontSize: 16, color: colors.text },
  details: { gap: 8, marginTop: 14 },
  detail: { fontSize: 14, fontWeight: '700', color: colors.body }
}));