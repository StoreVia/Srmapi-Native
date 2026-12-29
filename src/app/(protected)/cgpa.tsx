import { useMemo, useState } from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import { Text, TextInput } from '@/components/ui/Text';
import { createStyles } from '@/lib/scale';
import { Plus, Minus, Trash2, RotateCcw, ChevronDown } from '@/components/ui/icons';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { GRADE_POINTS as gradePoints, gpaFromTotals, parseSemesterNumber, resultTotals, subjectTotals } from '@/lib/cgpa';
import type { Subject as PortalSubject } from '@/portal/types';
import { reload, useRecord } from '@/store/records';

type Subject = { id: string; name: string; credits: number; grade: string };

const gradeColor = (grade: string) => {
    if (['O', 'A+', 'A'].includes(grade)) return { bg: '#F0FDF4', border: '#BBF7D0', text: '#16A34A' };
    if (['B+', 'B', 'C'].includes(grade)) return { bg: '#FEFCE8', border: '#FDE68A', text: '#CA8A04' };
    return { bg: '#FEF2F2', border: '#FECACA', text: '#DC2626' };
};

const GRADE_ORDER = ['F', 'P', 'C', 'B', 'B+', 'A', 'A+', 'O'];

const toSubjects = (list: PortalSubject[]): Subject[] => list.map(s => ({ id: s.code, name: s.name, credits: Number(s.credit) || 0, grade: '' }));

export default function CGPAScreen() {
    const { value: profile } = useRecord('profile');
    const results = useRecord('results');
    const schedule = useRecord('schedule');
    const registered = useMemo(() => toSubjects(schedule.value?.subjects ?? []), [schedule.value]);
    const [grades, setGrades] = useState<Record<string, string>>({});
    const [manualSubjects, setManualSubjects] = useState<Subject[]>([]);
    const [manualMode, setManualMode] = useState(false);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const subjects = useMemo(() => manualMode ? manualSubjects : registered.map(s => ({ ...s, grade: grades[s.id] ?? '' })), [manualMode, manualSubjects, registered, grades]);

    const semesterNumber = parseSemesterNumber(profile?.semester || '') || 1;
    const semesterLabel = (profile?.semester || '').trim().split(/\s+/)[0];
    const resultRows = useMemo(() => results.value?.rows ?? [], [results.value]);
    const previousTotals = useMemo(() => resultTotals(resultRows, semesterNumber), [resultRows, semesterNumber]);
    const currentCGPA = gpaFromTotals(resultTotals(resultRows)) || results.value?.cgpa || '0.00';

    const currentTotals = useMemo(() => subjectTotals(subjects), [subjects]);
    const sgpa = gpaFromTotals(currentTotals);
    const historyMissing = semesterNumber > 1 && previousTotals.credits === 0;
    const projectedCGPA = sgpa && !historyMissing
        ? gpaFromTotals({
            credits: previousTotals.credits + currentTotals.credits,
            gradePoints: previousTotals.gradePoints + currentTotals.gradePoints,
        }) || currentCGPA
        : currentCGPA;

    const totalCredits = subjects.reduce((sum, s) => sum + (Number(s.credits) || 0), 0);
    const gradedCount = subjects.filter(s => s.grade).length;
    const diff = sgpa && !historyMissing ? parseFloat(projectedCGPA) - parseFloat(currentCGPA) : 0;
    const selectedSubject = subjects.find(s => s.id === selectedId);

    const setGrade = (id: string, grade: string) => {
        if (manualMode) setManualSubjects(prev => prev.map(s => s.id === id ? { ...s, grade } : s));
        else setGrades(prev => ({ ...prev, [id]: grade }));
    };

    const renameSubject = (id: string, name: string) => setManualSubjects(prev => prev.map(s => s.id === id ? { ...s, name } : s));

    const changeCredits = (id: string, delta: number) => setManualSubjects(prev => prev.map(s => s.id === id ? { ...s, credits: Math.min(10, Math.max(0, s.credits + delta)) } : s));

    const stepGrade = (item: Subject, delta: number) => {
        const index = GRADE_ORDER.indexOf(item.grade);
        setGrade(item.id, index === -1 ? 'A' : GRADE_ORDER[Math.min(GRADE_ORDER.length - 1, Math.max(0, index + delta))]);
    };

    const addSubject = () => setManualSubjects(prev => [...prev, { id: `m-${Date.now()}`, name: '', credits: 3, grade: '' }]);

    const removeSubject = (id: string) => setManualSubjects(prev => prev.filter(s => s.id !== id));

    const selectGrade = (grade: string) => {
        if (selectedId) setGrade(selectedId, grade);
        setSelectedId(null);
    };

    const resetGrades = () => {
        if (manualMode) setManualSubjects(prev => prev.map(s => ({ ...s, grade: '' })));
        else setGrades({});
    };

    return (
        <>
            <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                <View style={styles.header}>
                    <ScreenHeader title="CGPA Calculator" subtitle={semesterLabel ? `Semester ${semesterLabel}` : undefined} savedAt={results.savedAt} loading={results.loading || schedule.loading} onReload={() => void reload('profile', 'results', 'schedule')} />
                </View>

                <View style={styles.hero}>
                    <View style={styles.heroTop}>
                        <View>
                            <Text style={styles.heroLabel}>PROJECTED CGPA</Text>
                            <Text style={styles.heroValue}>{projectedCGPA}</Text>
                        </View>
                        {diff !== 0 && (
                            <View style={[styles.diffPill, { backgroundColor: diff > 0 ? '#16A34A' : '#DC2626' }]}>
                                <Text style={styles.diffText}>{diff > 0 ? '+' : ''}{diff.toFixed(2)}</Text>
                            </View>
                        )}
                    </View>
                    <View style={styles.heroStats}>
                        <View style={styles.heroStat}>
                            <Text style={styles.heroStatValue}>{currentCGPA}</Text>
                            <Text style={styles.heroStatLabel}>Current CGPA</Text>
                        </View>
                        <View style={styles.heroDivider} />
                        <View style={styles.heroStat}>
                            <Text style={styles.heroStatValue}>{sgpa || '—'}</Text>
                            <Text style={styles.heroStatLabel}>Sem SGPA</Text>
                        </View>
                        <View style={styles.heroDivider} />
                        <View style={styles.heroStat}>
                            <Text style={styles.heroStatValue}>{totalCredits}</Text>
                            <Text style={styles.heroStatLabel}>Credits</Text>
                        </View>
                    </View>
                </View>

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
                    {subjects.map(item => {
                        const colors = item.grade ? gradeColor(item.grade) : null;
                        return (
                            <View key={item.id} style={styles.subjectCard}>
                                <View style={styles.subjectMain}>
                                    {manualMode ? (
                                        <TextInput
                                            style={styles.subjectInput}
                                            placeholder="Subject name"
                                            placeholderTextColor="#CBD5E1"
                                            value={item.name}
                                            onChangeText={t => renameSubject(item.id, t)}
                                        />
                                    ) : (
                                        <Text style={styles.subjectName} numberOfLines={2}>{item.name}</Text>
                                    )}
                                    <View style={styles.subjectMeta}>
                                        {manualMode ? (
                                            <View style={styles.creditStepper}>
                                                <TouchableOpacity style={styles.stepBtn} onPress={() => changeCredits(item.id, -1)}>
                                                    <Minus size={11} color="#475569" strokeWidth={3} />
                                                </TouchableOpacity>
                                                <Text style={styles.creditValue}>{item.credits} cr</Text>
                                                <TouchableOpacity style={styles.stepBtn} onPress={() => changeCredits(item.id, 1)}>
                                                    <Plus size={11} color="#475569" strokeWidth={3} />
                                                </TouchableOpacity>
                                            </View>
                                        ) : (
                                            <View style={styles.creditBadge}>
                                                <Text style={styles.creditBadgeText}>{item.credits} credits</Text>
                                            </View>
                                        )}
                                        {manualMode && (
                                            <TouchableOpacity style={styles.removeBtn} onPress={() => removeSubject(item.id)}>
                                                <Trash2 size={13} color="#94A3B8" />
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </View>
                                <View style={styles.gradeControl}>
                                    <TouchableOpacity
                                        style={[styles.roundBtn, item.grade === 'F' && styles.roundBtnDisabled]}
                                        disabled={item.grade === 'F'}
                                        onPress={() => stepGrade(item, -1)}
                                    >
                                        <Minus size={12} color="#475569" strokeWidth={3} />
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[
                                            styles.gradeChip,
                                            colors && { backgroundColor: colors.bg, borderColor: colors.border },
                                        ]}
                                        onPress={() => setSelectedId(item.id)}
                                    >
                                        {item.grade ? (
                                            <>
                                                <Text style={[styles.gradeChipText, { color: colors!.text }]}>{item.grade}</Text>
                                                <Text style={[styles.gradeChipPts, { color: colors!.text }]}>{gradePoints[item.grade]} pts</Text>
                                            </>
                                        ) : (
                                            <View style={styles.selectRow}>
                                                <Text style={styles.selectText}>Select</Text>
                                                <ChevronDown size={12} color="#94A3B8" />
                                            </View>
                                        )}
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.roundBtn, item.grade === 'O' && styles.roundBtnDisabled]}
                                        disabled={item.grade === 'O'}
                                        onPress={() => stepGrade(item, 1)}
                                    >
                                        <Plus size={12} color="#475569" strokeWidth={3} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        );
                    })}
                </View>
            </ScrollView>

            <BottomSheet visible={!!selectedId} onClose={() => setSelectedId(null)} style={styles.sheet}>
                <Text style={styles.modalTitle}>Select Grade</Text>
                <Text style={styles.modalSub} numberOfLines={1}>{selectedSubject?.name || ''}</Text>
                <View style={styles.gradeGrid}>
                    {Object.entries(gradePoints).map(([g, pts]) => {
                        const active = selectedSubject?.grade === g;
                        const colors = gradeColor(g);
                        return (
                            <TouchableOpacity
                                key={g}
                                style={[styles.gradeOption, active && { backgroundColor: colors.text, borderColor: colors.text }]}
                                onPress={() => selectGrade(g)}
                            >
                                <Text style={[styles.gradeOptionText, { color: active ? '#FFF' : colors.text }]}>{g}</Text>
                                <Text style={[styles.gradeOptionPts, active && { color: '#FFF' }]}>{pts}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
                {selectedSubject?.grade ? (
                    <TouchableOpacity style={styles.cancelBtn} onPress={() => selectGrade('')}>
                        <Text style={styles.cancelText}>Clear Grade</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity style={styles.cancelBtn} onPress={() => setSelectedId(null)}>
                        <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                )}
            </BottomSheet>
        </>
    );
}

const styles = createStyles({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { paddingHorizontal: 10, paddingVertical: 14 },
  hero: { backgroundColor: '#0F172A', marginHorizontal: 10, borderRadius: 20, padding: 20, gap: 18 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  heroLabel: { fontSize: 10, fontWeight: '800', color: '#94A3B8', letterSpacing: 1 },
  heroValue: { fontSize: 44, fontWeight: '900', color: '#FFF', marginTop: 2 },
  diffPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  diffText: { color: '#FFF', fontSize: 12, fontWeight: '800' },
  heroStats: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14, paddingVertical: 12 },
  heroStat: { flex: 1, alignItems: 'center' },
  heroStatValue: { fontSize: 17, fontWeight: '800', color: '#FFF' },
  heroStatLabel: { fontSize: 10, fontWeight: '700', color: '#94A3B8', marginTop: 2 },
  heroDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.12)' },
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
  emptyText: { fontSize: 12, fontWeight: '600', color: '#94A3B8' },
  subjectCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: '#F1F5F9' },
  subjectMain: { flex: 1, gap: 8 },
  subjectName: { fontSize: 13, fontWeight: '700', color: '#1E293B', lineHeight: 18 },
  subjectInput: { fontSize: 13, fontWeight: '700', color: '#1E293B', borderBottomWidth: 1, borderBottomColor: '#E2E8F0', paddingVertical: 2 },
  subjectMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  creditStepper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', borderRadius: 8 },
  stepBtn: { paddingHorizontal: 8, paddingVertical: 5 },
  creditValue: { fontSize: 11, fontWeight: '800', color: '#334155', minWidth: 30, textAlign: 'center' },
  creditBadge: { backgroundColor: '#F1F5F9', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  creditBadgeText: { fontSize: 11, fontWeight: '800', color: '#334155' },
  gradeControl: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  roundBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center' },
  roundBtnDisabled: { opacity: 0.35 },
  removeBtn: { padding: 4 },
  gradeChip: { width: 58, paddingVertical: 8, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', backgroundColor: '#F8FAFC' },
  gradeChipText: { fontSize: 16, fontWeight: '900' },
  gradeChipPts: { fontSize: 9, fontWeight: '700', marginTop: 1 },
  selectRow: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 6 },
  selectText: { fontSize: 11, fontWeight: '700', color: '#94A3B8' },
  sheet: { padding: 24 },
  modalTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A', marginBottom: 4 },
  modalSub: { fontSize: 12, color: '#94A3B8', fontWeight: '600', marginBottom: 20 },
  gradeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  gradeOption: { width: '22%', flexGrow: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', gap: 2 },
  gradeOptionText: { fontSize: 16, fontWeight: '900' },
  gradeOptionPts: { fontSize: 10, fontWeight: '600', color: '#94A3B8' },
  cancelBtn: { backgroundColor: '#F1F5F9', paddingVertical: 13, borderRadius: 12, alignItems: 'center' },
  cancelText: { color: '#475569', fontWeight: '700', fontSize: 13 },
});