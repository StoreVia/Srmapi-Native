import { TouchableOpacity, View } from 'react-native';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { BottomSheet } from '@/shared/ui/BottomSheet';
import { Text } from '@/shared/ui/Text';
import { GRADE_POINTS } from '../lib/gpa';
import { gradeColor, type CalculatorSubject } from '../lib/grades';

interface GradeSheetProps {
  visible: boolean;
  subject: CalculatorSubject | undefined;
  onSelect: (grade: string) => void;
  onClose: () => void;
}

export function GradeSheet({ visible, subject, onSelect, onClose }: GradeSheetProps) {
  const styles = useStyles(sheet);
  const colors = useColors();
  return (
    <BottomSheet visible={visible} onClose={onClose} style={styles.sheet}>
      <Text style={styles.modalTitle}>Select Grade</Text>
      <Text style={styles.modalSub} numberOfLines={1}>{subject?.name || ''}</Text>
      <View style={styles.gradeGrid}>
        {Object.entries(GRADE_POINTS).map(([g, pts]) => {
          const active = subject?.grade === g;
          const tone = colors[gradeColor(g).text];
          return (
            <TouchableOpacity
              key={g}
              style={[styles.gradeOption, active && { backgroundColor: tone, borderColor: tone }]}
              onPress={() => onSelect(g)}
            >
              <Text style={[styles.gradeOptionText, { color: active ? colors.onSolid : tone }]}>{g}</Text>
              <Text style={[styles.gradeOptionPts, active && { color: colors.onSolid }]}>{pts}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {subject?.grade ? (
        <TouchableOpacity style={styles.cancelBtn} onPress={() => onSelect('')}>
          <Text style={styles.cancelText}>Clear Grade</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      )}
    </BottomSheet>
  );
}

const sheet = createThemedStyles(colors => ({
  sheet: { padding: 24 },
  modalTitle: { fontSize: 16, fontWeight: '800', color: colors.text, marginBottom: 4 },
  modalSub: { fontSize: 12, color: colors.faint, fontWeight: '600', marginBottom: 20 },
  gradeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  gradeOption: { width: '22%', flexGrow: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, gap: 2 },
  gradeOptionText: { fontSize: 16, fontWeight: '900' },
  gradeOptionPts: { fontSize: 10, fontWeight: '600', color: colors.faint },
  cancelBtn: { backgroundColor: colors.soft, paddingVertical: 13, borderRadius: 12, alignItems: 'center' },
  cancelText: { color: colors.body, fontWeight: '700', fontSize: 13 }
}));