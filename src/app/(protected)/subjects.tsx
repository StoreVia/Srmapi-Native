import { FlatList, RefreshControl, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { createStyles } from '@/lib/scale';
import { RecordNote } from '@/components/ui/RecordNote';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useRecord } from '@/store/records';

export default function SubjectsScreen() {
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

const styles = createStyles({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  top: { gap: 12 },
  card: { backgroundColor: '#FFF', padding: 16, borderRadius: 15, borderWidth: 1, borderColor: '#F1F5F9' },
  code: { fontSize: 11, fontWeight: '800', color: '#64748B' },
  name: { fontSize: 13, fontWeight: '700', color: '#1E293B', marginTop: 2 },
  meta: { fontSize: 11, color: '#94A3B8', marginTop: 4 },
  faculty: { fontSize: 12, fontWeight: '600', color: '#475569', marginTop: 8 },
  room: { alignSelf: 'flex-start', backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginTop: 8, fontSize: 10, fontWeight: '700', color: '#475569', overflow: 'hidden' }
});