import { FlatList, RefreshControl, View } from 'react-native';
import { useRecord } from '@/records/records';
import { createThemedStyles, useStyles } from '@/shared/theme/styles';
import { RecordNote } from '@/shared/ui/RecordNote';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { Text } from '@/shared/ui/Text';

export function SubjectsScreen() {
  const styles = useStyles(sheet);
  const { value, savedAt, loading, error, refresh } = useRecord('schedule');
  const subjects = value?.subjects ?? [];

  return (
    <FlatList
      data={subjects}
      keyExtractor={(item, index) => `${item.code}-${index}`}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading && !!value} onRefresh={refresh} />}
      ListHeaderComponent={(
        <View style={styles.top}>
          <ScreenHeader title="Registered Subjects" savedAt={savedAt} loading={loading} onReload={refresh} />
          <RecordNote empty={!subjects.length} loading={loading} error={error} emptyText="No registered subjects were found." onRetry={refresh} />
        </View>
      )}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.code}>{item.code}</Text>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.meta}>{[item.ltp ? `LTP ${item.ltp}` : '', item.credit ? `${item.credit} credits` : '', item.semester ? `Semester ${item.semester}` : ''].filter(Boolean).join(' | ')}</Text>
          {item.faculty ? <Text style={styles.faculty}>{item.faculty}</Text> : null}
          {item.classrooms ? <Text style={styles.room}>{item.classrooms}</Text> : null}
        </View>
      )}
    />
  );
}

const sheet = createThemedStyles(colors => ({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  top: { gap: 12 },
  card: { backgroundColor: colors.card, padding: 16, borderRadius: 15, borderWidth: 1, borderColor: colors.line },
  code: { fontSize: 11, fontWeight: '800', color: colors.muted },
  name: { fontSize: 13, fontWeight: '700', color: colors.text, marginTop: 2 },
  meta: { fontSize: 11, color: colors.faint, marginTop: 4 },
  faculty: { fontSize: 12, fontWeight: '600', color: colors.body, marginTop: 8 },
  room: { alignSelf: 'flex-start', backgroundColor: colors.soft, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginTop: 8, fontSize: 10, fontWeight: '700', color: colors.body, overflow: 'hidden' }
}));