import { useState } from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { createStyles } from '@/shared/lib/scale';
import { Plus, RotateCcw } from '@/shared/ui/icons';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { Text } from '@/shared/ui/Text';
import { GradeSheet } from '../components/GradeSheet';
import { ProjectionCard } from '../components/ProjectionCard';
import { SubjectRow } from '../components/SubjectRow';
import { useCgpaCalculator } from '../hooks/useCgpaCalculator';

export function CgpaScreen() {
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
                <RotateCcw size={15} color="#475569" strokeWidth={2.5} />
              </TouchableOpacity>
            )}
            {manualMode && (
              <TouchableOpacity style={styles.addBtn} onPress={addSubject}>
                <Plus size={14} color="#FFF" strokeWidth={3} />
                <Text style={styles.addBtnText}>Add</Text>
              </TouchableOpacity>
            )}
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
                {manualMode ? 'Tap Add to enter your subjects.' : 'No subjects found for this semester.'}
              </Text>
            </View>
          )}
          {subjects.map(item => <SubjectRow key={item.id} subject={item} editable={manualMode} onRename={name => renameSubject(item.id, name)} onChangeCredits={delta => changeCredits(item.id, delta)} onRemove={() => removeSubject(item.id)} onStepGrade={delta => stepGrade(item, delta)} onPickGrade={() => setSelectedId(item.id)} />)}
        </View>
      </ScrollView>

      <GradeSheet visible={!!selectedId} subject={selectedSubject} onSelect={selectGrade} onClose={() => setSelectedId(null)} />
    </>
  );
}

const styles = createStyles({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { paddingHorizontal: 10, paddingVertical: 14 },
  notice: { marginHorizontal: 10, marginTop: 12, backgroundColor: '#FEFCE8', borderWidth: 1, borderColor: '#FDE68A', borderRadius: 12, padding: 12 },
  noticeText: { fontSize: 11, fontWeight: '600', color: '#A16207' },
  toolbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 10, marginTop: 18 },
  segment: { flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: 10, padding: 3 },
  segmentBtn: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 8 },
  segmentBtnActive: { backgroundColor: '#FFF', elevation: 1 },
  segmentText: { fontSize: 12, fontWeight: '700', color: '#64748B' },
  segmentTextActive: { color: '#0F172A' },
  iconBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center' },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#000', paddingHorizontal: 12, height: 34, borderRadius: 10 },
  addBtnText: { fontSize: 12, fontWeight: '700', color: '#FFF' },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 10, marginTop: 18, marginBottom: 10 },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: '#0F172A' },
  sectionMeta: { fontSize: 11, fontWeight: '700', color: '#94A3B8' },
  subjectList: { gap: 10, paddingHorizontal: 10 },
  empty: { backgroundColor: '#FFF', borderRadius: 14, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderStyle: 'dashed' },
  emptyText: { fontSize: 12, fontWeight: '600', color: '#94A3B8' }
});