import { TouchableOpacity, View } from 'react-native';
import { createStyles } from '@/shared/lib/scale';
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
  return (
    <BottomSheet visible={visible} onClose={onClose} style={styles.sheet}>
      <Text style={styles.modalTitle}>Select Grade</Text>
      <Text style={styles.modalSub} numberOfLines={1}>{subject?.name || ''}</Text>
      <View style={styles.gradeGrid}>
        {Object.entries(GRADE_POINTS).map(([g, pts]) => {
          const active = subject?.grade === g;
          const colors = gradeColor(g);
          return (
            <TouchableOpacity
              key={g}
              style={[styles.gradeOption, active && { backgroundColor: colors.text, borderColor: colors.text }]}
              onPress={() => onSelect(g)}
            >
              <Text style={[styles.gradeOptionText, { color: active ? '#FFF' : colors.text }]}>{g}</Text>
              <Text style={[styles.gradeOptionPts, active && { color: '#FFF' }]}>{pts}</Text>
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

const styles = createStyles({
  sheet: { padding: 24 },
  modalTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A', marginBottom: 4 },
  modalSub: { fontSize: 12, color: '#94A3B8', fontWeight: '600', marginBottom: 20 },
  gradeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  gradeOption: { width: '22%', flexGrow: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', gap: 2 },
  gradeOptionText: { fontSize: 16, fontWeight: '900' },
  gradeOptionPts: { fontSize: 10, fontWeight: '600', color: '#94A3B8' },
  cancelBtn: { backgroundColor: '#F1F5F9', paddingVertical: 13, borderRadius: 12, alignItems: 'center' },
  cancelText: { color: '#475569', fontWeight: '700', fontSize: 13 }
});