import { FlatList, RefreshControl, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useRecord } from '@/records/records';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { RecordNote } from '@/shared/ui/RecordNote';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { Text } from '@/shared/ui/Text';
import { UsersRound } from '@/shared/ui/icons';

export function InternalsList() {
  const styles = useStyles(sheet);
  const colors = useColors();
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
          <ScreenHeader savedAt={savedAt} loading={loading} onReload={refresh} />
          <TouchableOpacity style={styles.link} onPress={() => router.navigate('/compare')} accessibilityRole="button">
            <UsersRound size={15} color={colors.onSolid} />
            <Text style={styles.linkText}>Compare with others</Text>
          </TouchableOpacity>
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

const sheet = createThemedStyles(colors => ({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  top: { gap: 12 },
  link: { flexDirection: 'row', justifyContent: 'center', gap: 8, backgroundColor: colors.solid, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  linkText: { color: colors.onSolid, fontSize: 12, fontWeight: '700' },
  card: { backgroundColor: colors.card, padding: 16, borderRadius: 15, borderWidth: 1, borderColor: colors.line },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  code: { fontSize: 11, fontWeight: '800', color: colors.muted },
  total: { fontSize: 16, fontWeight: '900', color: colors.text },
  name: { fontSize: 13, fontWeight: '700', color: colors.text, marginTop: 2 },
  exams: { marginTop: 10, backgroundColor: colors.background, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  exam: { flexDirection: 'row', flexWrap: 'wrap', paddingVertical: 5, gap: 8 },
  heading: { fontSize: 10, color: colors.faint },
  examName: { flexGrow: 1, flexShrink: 1, flexBasis: 100, fontSize: 11, color: colors.muted, fontWeight: '600' },
  examMarks: { flexDirection: 'row', gap: 8, marginLeft: 'auto' },
  examMark: { minWidth: 70, fontSize: 11, color: colors.text, fontWeight: '700', textAlign: 'right' }
}));