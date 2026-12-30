import { TouchableOpacity, View } from 'react-native';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { ChevronDown, Minus, Plus, Trash2 } from '@/shared/ui/icons';
import { Text, TextInput } from '@/shared/ui/Text';
import { GRADE_POINTS } from '../lib/gpa';
import { gradeColor, type CalculatorSubject } from '../lib/grades';

interface SubjectRowProps {
  subject: CalculatorSubject;
  onRename: (name: string) => void;
  onChangeCredits: (delta: number) => void;
  onRemove: () => void;
  onStepGrade: (delta: number) => void;
  onPickGrade: () => void;
}

export function SubjectRow({ subject, onRename, onChangeCredits, onRemove, onStepGrade, onPickGrade }: SubjectRowProps) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const editable = !!subject.own;
  const look = subject.grade ? gradeColor(subject.grade) : null;
  return (
    <View style={styles.subjectCard}>
      <View style={styles.subjectMain}>
        {editable ? (
          <TextInput
            style={styles.subjectInput}
            placeholder="Subject name"
            placeholderTextColor={colors.disabled}
            value={subject.name}
            onChangeText={onRename}
          />
        ) : (
          <Text style={styles.subjectName} numberOfLines={2}>{subject.name}</Text>
        )}
        <View style={styles.subjectMeta}>
          {editable ? (
            <View style={styles.creditStepper}>
              <TouchableOpacity style={styles.stepBtn} onPress={() => onChangeCredits(-1)}>
                <Minus size={11} color={colors.body} strokeWidth={3} />
              </TouchableOpacity>
              <Text style={styles.creditValue}>{subject.credits} cr</Text>
              <TouchableOpacity style={styles.stepBtn} onPress={() => onChangeCredits(1)}>
                <Plus size={11} color={colors.body} strokeWidth={3} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.creditBadge}>
              <Text style={styles.creditBadgeText}>{subject.credits} credits</Text>
            </View>
          )}
          {editable && (
            <TouchableOpacity style={styles.removeBtn} onPress={onRemove}>
              <Trash2 size={13} color={colors.faint} />
            </TouchableOpacity>
          )}
        </View>
      </View>
      <View style={styles.gradeControl}>
        <TouchableOpacity
          style={[styles.roundBtn, subject.grade === 'F' && styles.roundBtnDisabled]}
          disabled={subject.grade === 'F'}
          onPress={() => onStepGrade(-1)}
        >
          <Minus size={12} color={colors.body} strokeWidth={3} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.gradeChip,
            look && { backgroundColor: colors[look.background], borderColor: colors[look.border] },
          ]}
          onPress={onPickGrade}
        >
          {subject.grade ? (
            <>
              <Text style={[styles.gradeChipText, { color: colors[look!.text] }]}>{subject.grade}</Text>
              <Text style={[styles.gradeChipPts, { color: colors[look!.text] }]}>{GRADE_POINTS[subject.grade]} pts</Text>
            </>
          ) : (
            <View style={styles.selectRow}>
              <Text style={styles.selectText}>Select</Text>
              <ChevronDown size={12} color={colors.faint} />
            </View>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.roundBtn, subject.grade === 'O' && styles.roundBtnDisabled]}
          disabled={subject.grade === 'O'}
          onPress={() => onStepGrade(1)}
        >
          <Plus size={12} color={colors.body} strokeWidth={3} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const sheet = createThemedStyles(colors => ({
  subjectCard: { backgroundColor: colors.card, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: colors.line },
  subjectMain: { flex: 1, gap: 8 },
  subjectName: { fontSize: 13, fontWeight: '700', color: colors.text, lineHeight: 18 },
  subjectInput: { fontSize: 13, fontWeight: '700', color: colors.text, borderBottomWidth: 1, borderBottomColor: colors.border, paddingVertical: 2 },
  subjectMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  creditStepper: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.soft, borderRadius: 8 },
  stepBtn: { paddingHorizontal: 8, paddingVertical: 5 },
  creditValue: { fontSize: 11, fontWeight: '800', color: colors.body, minWidth: 30, textAlign: 'center' },
  creditBadge: { backgroundColor: colors.soft, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  creditBadgeText: { fontSize: 11, fontWeight: '800', color: colors.body },
  gradeControl: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  roundBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.soft, borderWidth: 1, borderColor: colors.border, justifyContent: 'center', alignItems: 'center' },
  roundBtnDisabled: { opacity: 0.35 },
  removeBtn: { padding: 4 },
  gradeChip: { width: 58, paddingVertical: 8, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background },
  gradeChipText: { fontSize: 16, fontWeight: '900' },
  gradeChipPts: { fontSize: 9, fontWeight: '700', marginTop: 1 },
  selectRow: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 6 },
  selectText: { fontSize: 11, fontWeight: '700', color: colors.faint }
}));