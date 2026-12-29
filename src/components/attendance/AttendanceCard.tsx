import { memo, useState } from 'react';
import { TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native';
import { Text, TextInput } from '@/components/ui/Text';
import { createStyles } from '@/lib/scale';
import { Info } from '@/components/ui/icons';
import { Dialog } from '@/components/ui/Dialog';
import { planSubject, type CardPlan } from '@/lib/attendanceSimulation';
import type { AttendanceSubject } from '@/portal/types';

type PlanKey = keyof CardPlan;

const EMPTY_PLAN: CardPlan = { bunks: 0, attends: 0, odMl: 0 };
const PLANS: { key: PlanKey; label: string; short: string; title: string; message: string }[] = [
  { key: 'bunks', label: 'Plan Bunks', short: 'Bunk', title: 'Plan bunks', message: 'How many upcoming classes will you miss?' },
  { key: 'attends', label: 'Future', short: 'Attend', title: 'Future attendance', message: 'How many upcoming classes will you attend?' },
  { key: 'odMl', label: 'OD/ML', short: 'OD/ML', title: 'Adjust OD/ML', message: 'How many missed classes will be covered by OD or ML?' }
];

function percentageColor(percentage: number): string {
  if (percentage < 75) return '#DC2626';
  return percentage <= 80 ? '#CA8A04' : '#16A34A';
}

interface AttendanceCardProps {
  subject: AttendanceSubject;
  changed?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const AttendanceCard = memo(function AttendanceCard({ subject, changed = false, style }: AttendanceCardProps) {
  const [plan, setPlan] = useState(EMPTY_PLAN);
  const [editing, setEditing] = useState<PlanKey | null>(null);
  const [details, setDetails] = useState(false);
  const [input, setInput] = useState('');
  const planned = plan.bunks > 0 || plan.attends > 0 || plan.odMl > 0;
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
    { label: 'Present', value: figures.present, color: '#16A34A' },
    { label: 'Absent', value: figures.absent, color: '#DC2626' },
    { label: 'Total', value: figures.total, color: '#334155' },
    figures.needed ? { label: 'Must attend', value: figures.needed, color: '#CA8A04' } : { label: 'Can skip', value: figures.canSkip, color: '#334155' }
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
          <Text style={[styles.percentage, { color: percentageColor(figures.percentage) }]}>{figures.percentage.toFixed(2)}%</Text>
          <TouchableOpacity onPress={() => setDetails(true)} hitSlop={10} accessibilityLabel={`Details for ${subject.subject_name}`}><Info size={16} color="#64748B" /></TouchableOpacity>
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
          <TextInput style={styles.input} value={input} onChangeText={text => setInput(text.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="Classes" placeholderTextColor="#94A3B8" maxLength={3} autoFocus onSubmitEditing={apply} />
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

const styles = createStyles({
  card: { backgroundColor: '#FFF', padding: 16, borderRadius: 15, borderWidth: 1, borderColor: '#F1F5F9' },
  cardChanged: { borderColor: '#000' },
  top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 12 },
  names: { flexGrow: 1, flexShrink: 1, flexBasis: 120 },
  codeRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  code: { fontSize: 11, fontWeight: '800', color: '#64748B' },
  tag: { fontSize: 8, fontWeight: '900', color: '#FFF', backgroundColor: '#000', paddingHorizontal: 5, paddingVertical: 1, borderRadius: 4, overflow: 'hidden' },
  name: { fontSize: 13, fontWeight: '700', color: '#1E293B', marginTop: 2 },
  result: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  percentage: { fontSize: 18, fontWeight: '900' },
  stats: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  stat: { alignItems: 'center' },
  statLabel: { fontSize: 10, color: '#94A3B8', fontWeight: '700' },
  statValue: { fontSize: 15, fontWeight: '700' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  action: { flexGrow: 1, flexBasis: 68, backgroundColor: '#000', paddingVertical: 9, borderRadius: 8, alignItems: 'center' },
  actionText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  reset: { backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingVertical: 9, borderRadius: 8, justifyContent: 'center' },
  resetText: { fontSize: 11, color: '#475569', fontWeight: '700' },
  input: { marginTop: 16, height: 48, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', paddingHorizontal: 14, fontSize: 16, color: '#0F172A' },
  details: { gap: 8, marginTop: 14 },
  detail: { fontSize: 14, fontWeight: '700', color: '#334155' }
});