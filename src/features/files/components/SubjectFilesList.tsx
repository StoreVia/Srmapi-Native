import { useCallback, useEffect } from 'react';
import { BackHandler, ScrollView, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useRouter, type Href } from 'expo-router';
import { loadSubjectFiles, type FileSubject, type SharedFile } from '@/server/files';
import { useServerData } from '@/server/useServerData';
import { track } from '@/shared/lib/analytics';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { RecordNote } from '@/shared/ui/RecordNote';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { Text } from '@/shared/ui/Text';
import { FileText } from '@/shared/ui/icons';
import { openedFile } from '../lib/actions';
import { DownloadButton } from './DownloadButton';

function FileGroup({ title, files }: { title: string; files: SharedFile[] }) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const router = useRouter();
  if (!files.length) return null;
  const open = (file: SharedFile) => {
    openedFile.set(file);
    router.push('/file' as Href);
  };
  return (
    <View style={styles.card}>
      <Text style={styles.section}>{title}</Text>
      {files.map(file => (
        <View key={file.id} style={styles.row}>
          <TouchableOpacity style={styles.file} onPress={() => open(file)} accessibilityRole="button">
            <FileText size={18} color={colors.muted} />
            <View style={styles.names}>
              <Text style={styles.name}>{file.title}</Text>
              <Text style={styles.meta}>{[file.type, file.size].filter(Boolean).join(' | ')}</Text>
            </View>
          </TouchableOpacity>
          <DownloadButton file={file} />
        </View>
      ))}
    </View>
  );
}

export function SubjectFilesList({ subject, onBack }: { subject: FileSubject; onBack: () => void }) {
  const styles = useStyles(sheet);
  const load = useCallback(() => loadSubjectFiles(subject), [subject]);
  const { value, error, loading, reload } = useServerData(`${subject.course}/${subject.year}/${subject.code}`, load);
  const empty = !value || !(value.mid.length + value.sem.length + value.notes.length);

  useEffect(() => track('files_subject'), []);
  useFocusEffect(useCallback(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => listener.remove();
  }, [onBack]));

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ScreenHeader title={subject.name} subtitle={subject.code} loading={loading} onReload={reload} onBack={onBack} />
      <RecordNote empty={empty} loading={loading} error={error} emptyText="No files have been shared for this subject yet." onRetry={reload} />
      {value ? (
        <>
          <FileGroup title="Mid term papers" files={value.mid} />
          <FileGroup title="End term papers" files={value.sem} />
          <FileGroup title="Slides and notes" files={value.notes} />
        </>
      ) : null}
    </ScrollView>
  );
}

const sheet = createThemedStyles(colors => ({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  card: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.line, padding: 16, gap: 4 },
  section: { fontSize: 13, fontWeight: '800', color: colors.muted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  file: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  names: { flex: 1 },
  name: { fontSize: 13, fontWeight: '700', color: colors.text },
  meta: { fontSize: 11, color: colors.faint, marginTop: 2 }
}));