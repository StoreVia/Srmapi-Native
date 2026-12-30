import { useCallback, useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Redirect, useRouter, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { SharedFile } from '@/server/files';
import { useStore } from '@/shared/lib/store';
import { createThemedStyles, useStyles } from '@/shared/theme/styles';
import { Text } from '@/shared/ui/Text';
import { ArrowLeft, Download, ExternalLink } from '@/shared/ui/icons';
import { FileBody } from '../components/FileBody';
import { openedFile, openInBrowser, saveFile } from '../lib/actions';
import { progress } from '../lib/downloads';

function OpenedFile({ file }: { file: SharedFile }) {
  const styles = useStyles(sheet);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [pages, setPages] = useState('');
  const busy = useStore(progress)[file.id] !== undefined;
  const showPage = useCallback((page: number, total: number) => setPages(`Page ${page + 1} of ${total}`), []);
  const leave = () => router.canGoBack() ? router.back() : router.replace('/files' as Href);

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={styles.top}>
          <TouchableOpacity onPress={leave} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back"><ArrowLeft size={22} color="#FFF" /></TouchableOpacity>
          <View style={styles.names}>
            <Text style={styles.title} numberOfLines={2} accessibilityRole="header">{file.title}</Text>
            <Text style={styles.detail}>{[file.type, file.size, pages].filter(Boolean).join('  |  ')}</Text>
          </View>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity style={styles.action} onPress={() => openInBrowser(file)} accessibilityRole="link"><ExternalLink size={15} color="#FFF" /><Text style={styles.actionText}>Open in browser</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.action, styles.main, busy && styles.busy]} onPress={() => void saveFile(file)} disabled={busy} accessibilityRole="button"><Download size={15} color="#000" /><Text style={[styles.actionText, styles.mainText]}>Download</Text></TouchableOpacity>
        </View>
      </View>
      <FileBody file={file} onPage={showPage} />
    </View>
  );
}

export function FileScreen() {
  const file = useStore(openedFile);
  return file ? <OpenedFile key={file.id} file={file} /> : <Redirect href={'/files' as Href} />;
}

const sheet = createThemedStyles(colors => ({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: '#000', paddingHorizontal: 16, paddingBottom: 14, gap: 14 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  names: { flex: 1 },
  title: { fontSize: 15, fontWeight: '800', color: '#FFF' },
  detail: { fontSize: 11, fontWeight: '600', color: '#A3A3A3', marginTop: 3 },
  actions: { flexDirection: 'row', gap: 10 },
  action: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.14)' },
  main: { backgroundColor: '#FFF' },
  busy: { opacity: 0.5 },
  actionText: { fontSize: 12, fontWeight: '700', color: '#FFF' },
  mainText: { color: '#000' }
}));