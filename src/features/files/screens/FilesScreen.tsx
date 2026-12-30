import { useCallback, useState } from 'react';
import { FlatList, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSaved } from '@/records/records';
import { loadCourses, loadSubjects, searchSubjects, type FileCourse, type FileSubject } from '@/server/files';
import { useServerData } from '@/server/useServerData';
import { useDelayed } from '@/shared/lib/useDelayed';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Chips } from '@/shared/ui/Chips';
import { RecordNote } from '@/shared/ui/RecordNote';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { SearchField } from '@/shared/ui/SearchField';
import { Text } from '@/shared/ui/Text';
import { ChevronRight } from '@/shared/ui/icons';
import { SubjectFilesList } from '../components/SubjectFilesList';
import { yearOfSemester } from '../lib/year';

type Row = { id: string; code: string; name: string; meta: string; open: () => void };

const YEARS = ['1', '2', '3', '4'].map(value => ({ value, label: `Year ${value}` }));
const SEARCH_DELAY = 400;

export function FilesScreen() {
  const styles = useStyles(sheet);
  const colors = useColors();
  const { value: profile } = useSaved('profile');
  const [picked, setPicked] = useState('');
  const year = picked || yearOfSemester(profile?.semester) || YEARS[0].value;
  const [course, setCourse] = useState<FileCourse | null>(null);
  const [subject, setSubject] = useState<FileSubject | null>(null);
  const { subject: linked } = useLocalSearchParams<{ subject?: string }>();
  const [opened, setOpened] = useState('');
  const [search, setSearch] = useState('');
  if (linked && linked !== opened) {
    setOpened(linked);
    setSearch(linked);
    setSubject(null);
  }
  const words = useDelayed(search.trim(), SEARCH_DELAY);
  const searching = search.trim().length > 1;
  const settled = searching && words === search.trim();

  const courseCode = course?.code ?? '';
  const courses = useServerData(searching || course ? '' : `courses/${year}`, useCallback(() => loadCourses(year), [year]));
  const subjects = useServerData(searching || !courseCode ? '' : `subjects/${year}/${courseCode}`, useCallback(() => loadSubjects(courseCode, year), [courseCode, year]));
  const found = useServerData(settled ? `search/${words}` : '', useCallback(() => searchSubjects(words), [words]));
  const closeSubject = useCallback(() => setSubject(null), []);

  if (subject) return <SubjectFilesList subject={subject} onBack={closeSubject} />;

  const shown = searching ? found : course ? subjects : courses;
  const rows: Row[] = searching || course
    ? (searching ? found.value : subjects.value)?.map(item => ({ id: item.id, code: item.code, name: item.name, meta: searching ? `${item.course}, year ${item.year}` : '', open: () => setSubject(item) })) ?? []
    : courses.value?.map(item => ({ id: item.code, code: item.code, name: item.name, meta: '', open: () => { setPicked(year); setCourse(item); } })) ?? [];

  return (
    <FlatList
      data={rows}
      keyExtractor={item => item.id}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={(
        <View style={styles.top}>
          <ScreenHeader title={course && !searching ? course.name : 'Files'} subtitle={course && !searching ? `Year ${year}` : 'Question papers, slides and notes'} loading={shown.loading} onReload={shown.reload} onBack={course && !searching ? () => setCourse(null) : undefined} />
          <SearchField value={search} onChange={setSearch} placeholder="Search any subject" />
          {searching ? null : <Chips options={YEARS} selected={year} onSelect={value => { setPicked(value); setCourse(null); }} />}
          <RecordNote empty={!rows.length} loading={shown.loading || (searching && !settled)} error={shown.error} emptyText={searching ? 'No subject matches your search.' : 'Nothing is available here yet.'} onRetry={shown.reload} />
        </View>
      )}
      renderItem={({ item }) => (
        <TouchableOpacity style={styles.card} onPress={item.open} accessibilityRole="button">
          <View style={styles.names}>
            <Text style={styles.code}>{item.code}</Text>
            <Text style={styles.name}>{item.name}</Text>
            {item.meta ? <Text style={styles.meta}>{item.meta}</Text> : null}
          </View>
          <ChevronRight size={18} color={colors.faint} />
        </TouchableOpacity>
      )}
    />
  );
}

const sheet = createThemedStyles(colors => ({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 10 },
  top: { gap: 12, marginBottom: 2 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.card, borderRadius: 15, borderWidth: 1, borderColor: colors.line, padding: 16 },
  names: { flex: 1 },
  code: { fontSize: 11, fontWeight: '800', color: colors.muted },
  name: { fontSize: 13, fontWeight: '700', color: colors.text, marginTop: 2 },
  meta: { fontSize: 11, color: colors.faint, marginTop: 4 }
}));