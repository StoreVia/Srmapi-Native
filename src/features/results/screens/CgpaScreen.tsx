import { useState } from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Plus, RotateCcw } from '@/shared/ui/icons';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { Text } from '@/shared/ui/Text';
import { GradeSheet } from '../components/GradeSheet';
import { ProjectionCard } from '../components/ProjectionCard';
import { SubjectRow } from '../components/SubjectRow';
import { useCgpaCalculator } from '../hooks/useCgpaCalculator';

export function CgpaScreen() {
  const styles = useStyles(sheet);
  const colors = useColors();
  const { subjects, manualMode, setManualMode, semesterLabel, currentCGPA, projectedCGPA, sgpa, diff, totalCredits, gradedCount, historyMissing, savedAt, loading, refresh, setGrade, renameSubject, changeCredits, stepGrade, addSubject, removeSubject, resetGrades } = useCgpaCalculator();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedSubject = subjects.find(s => s.id === selectedId);

  const selectGrade = (grade: string) => {
    if (selectedId) setGrade(selectedId, grade);
    setSelectedId(null);
  };

  return (
    <>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.header}>
          <ScreenHeader title="CGPA Calculator" subtitle={semesterLabel ? `Semester ${semesterLabel}` : undefined} savedAt={savedAt} loading={loading} onReload={refresh} />
        </View>

        <ProjectionCard projected={projectedCGPA} current={currentCGPA} sgpa={sgpa} credits={totalCredits} diff={diff} />

        {historyMissing && (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>Previous semester results are unavailable. Reload to include them in the projected CGPA.</Text>
          </View>
        )}

        <View style={styles.toolbar}>
          <View style={styles.segment}>
            {(['Auto', 'Manual'] as const).map(label => {
              const active = (label === 'Manual') === manualMode;
              return (
                <TouchableOpacity
                  key={label}
                  style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                  onPress={() => setManualMode(label === 'Manual')}
                >
                  <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {gradedCount > 0 && (
              <TouchableOpacity style={styles.iconBtn} onPress={resetGrades}>
                <RotateCcw size={15} color={colors.body} strokeWidth={2.5} />
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.addBtn} onPress={addSubject} accessibilityRole="button" accessibilityLabel="Add a subject">
              <Plus size={14} color={colors.onSolid} strokeWidth={3} />
              <Text style={styles.addBtnText}>Add subject</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Subjects</Text>
          <Text style={styles.sectionMeta}>{gradedCount}/{subjects.length} graded</Text>
        </View>

        <View style={styles.subjectList}>
          {subjects.length === 0 && (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>
                {manualMode ? 'Tap Add subject to enter your subjects.' : 'No subjects found for this semester. Tap Add subject to enter your own.'}
              </Text>
            </View>
          )}
          {subjects.map(item => <SubjectRow key={item.id} subject={item} onRename={name => renameSubject(item.id, name)} onChangeCredits={delta => changeCredits(item.id, delta)} onRemove={() => removeSubject(item.id)} onStepGrade={delta => stepGrade(item, delta)} onPickGrade={() => setSelectedId(item.id)} />)}
        </View>
      </ScrollView>

      <GradeSheet visible={!!selectedId} subject={selectedSubject} onSelect={selectGrade} onClose={() => setSelectedId(null)} />
    </>
  );
}

const sheet = createThemedStyles(colors => ({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 10, paddingVertical: 14 },
  notice: { marginHorizontal: 10, marginTop: 12, backgroundColor: colors.warningSoft, borderWidth: 1, borderColor: colors.warningLine, borderRadius: 12, padding: 12 },
  noticeText: { fontSize: 11, fontWeight: '600', color: colors.warningText },
  toolbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 10, marginTop: 18 },
  segment: { flexDirection: 'row', backgroundColor: colors.border, borderRadius: 10, padding: 3 },
  segmentBtn: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 8 },
  segmentBtnActive: { backgroundColor: colors.solid },
  segmentText: { fontSize: 12, fontWeight: '700', color: colors.muted },
  segmentTextActive: { color: colors.onSolid },
  iconBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, justifyContent: 'center', alignItems: 'center' },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.solid, paddingHorizontal: 12, height: 34, borderRadius: 10 },
  addBtnText: { fontSize: 12, fontWeight: '700', color: colors.onSolid },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 10, marginTop: 18, marginBottom: 10 },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: colors.text },
  sectionMeta: { fontSize: 11, fontWeight: '700', color: colors.faint },
  subjectList: { gap: 10, paddingHorizontal: 10 },
  empty: { backgroundColor: colors.card, borderRadius: 14, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed' },
  emptyText: { fontSize: 12, fontWeight: '600', color: colors.faint }
}));