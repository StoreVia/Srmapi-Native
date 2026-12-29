import { FlatList, RefreshControl, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { createStyles } from '@/lib/scale';
import { useRouter } from 'expo-router';
import { RecordNote } from '@/components/ui/RecordNote';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useRecord } from '@/store/records';

export default function MarksScreen() {
  const router = useRouter();
  const { value, savedAt, loading, error, refresh } = useRecord('marks');
  const marks = value ?? [];

  return (
    <FlatList
      data={marks}
      keyExtractor={(item, index) => `${item.subject_code}-${index}`}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading && !!value} onRefresh={refresh} />}
      ListHeaderComponent={(
        <View style={styles.top}>
          <ScreenHeader title="Internal Marks" savedAt={savedAt} loading={loading} onReload={refresh} />
          <View style={styles.links}>
            <TouchableOpacity style={styles.link} onPress={() => router.navigate('/past-internals')} accessibilityRole="button"><Text style={styles.linkText}>Past Internals</Text></TouchableOpacity>
            <TouchableOpacity style={styles.link} onPress={() => router.navigate('/semester-results')} accessibilityRole="button"><Text style={styles.linkText}>Sem Results</Text></TouchableOpacity>
          </View>
          <RecordNote empty={!marks.length} loading={loading} error={error} emptyText="No internal marks have been published yet." onRetry={refresh} />
        </View>
      )}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={styles.cardTop}>
            <Text style={styles.code}>{item.subject_code}</Text>
            <Text style={styles.total}>{item.marks_obtained} / {item.max_marks}</Text>
          </View>
          <Text style={styles.name}>{item.subject_name}</Text>
          {item.exams.length ? (
            <View style={styles.exams}>
              <View style={styles.exam}>
                <Text style={[styles.examName, styles.heading]}>Exam</Text>
                <View style={styles.examMarks}>
                  <Text style={[styles.examMark, styles.heading]}>Conducted</Text>
                  <Text style={[styles.examMark, styles.heading]}>Converted</Text>
                </View>
              </View>
              {item.exams.map((exam, index) => (
                <View key={index} style={styles.exam}>
                  <Text style={styles.examName}>{exam.name}</Text>
                  <View style={styles.examMarks}>
                    <Text style={styles.examMark}>{exam.conducted || '-'}</Text>
                    <Text style={styles.examMark}>{exam.converted || '-'}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      )}
    />
  );
}

const styles = createStyles({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  top: { gap: 12 },
  links: { flexDirection: 'row', gap: 10 },
  link: { flex: 1, backgroundColor: '#000', paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  linkText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  card: { backgroundColor: '#FFF', padding: 16, borderRadius: 15, borderWidth: 1, borderColor: '#F1F5F9' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  code: { fontSize: 11, fontWeight: '800', color: '#64748B' },
  total: { fontSize: 16, fontWeight: '900', color: '#0F172A' },
  name: { fontSize: 13, fontWeight: '700', color: '#1E293B', marginTop: 2 },
  exams: { marginTop: 10, backgroundColor: '#F8FAFC', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  exam: { flexDirection: 'row', flexWrap: 'wrap', paddingVertical: 5, gap: 8 },
  heading: { fontSize: 10, color: '#94A3B8' },
  examName: { flexGrow: 1, flexShrink: 1, flexBasis: 100, fontSize: 11, color: '#64748B', fontWeight: '600' },
  examMarks: { flexDirection: 'row', gap: 8, marginLeft: 'auto' },
  examMark: { minWidth: 70, fontSize: 11, color: '#0F172A', fontWeight: '700', textAlign: 'right' }
});