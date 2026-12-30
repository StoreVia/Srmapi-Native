import { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import PdfRendererView from 'react-native-pdf-renderer';
import type { SharedFile } from '@/server/files';
import { useStore } from '@/shared/lib/store';
import { createThemedStyles, useStyles } from '@/shared/theme/styles';
import { Text } from '@/shared/ui/Text';
import { useCopy } from '../hooks/useCopy';
import { isPdf, progress } from '../lib/downloads';

const CANNOT_SHOW = 'This file cannot be shown in the app. Open it in your browser or download it.';

export function FileBody({ file, onPage }: { file: SharedFile; onPage: (page: number, pages: number) => void }) {
  const styles = useStyles(sheet);
  const [broken, setBroken] = useState(false);
  const { uri, error, retry } = useCopy(file, isPdf(file));
  const part = useStore(progress)[file.id] ?? 0;

  if (broken || !isPdf(file)) return <View style={styles.center}><Text style={styles.message}>{CANNOT_SHOW}</Text></View>;
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>{error.message}</Text>
        <TouchableOpacity style={styles.retry} onPress={retry} accessibilityRole="button"><Text style={styles.retryText}>Try again</Text></TouchableOpacity>
      </View>
    );
  }
  if (!uri) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>Opening, {Math.round(part * 100)}%</Text>
        <View style={styles.track}><View style={[styles.bar, { width: `${part * 100}%` }]} /></View>
      </View>
    );
  }
  return <PdfRendererView style={styles.pdf} source={uri} distanceBetweenPages={8} maxZoom={5} onPageChange={onPage} onError={() => setBroken(true)} />;
}

const sheet = createThemedStyles(colors => ({
  pdf: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 32 },
  message: { fontSize: 14, fontWeight: '600', lineHeight: 21, color: colors.muted, textAlign: 'center' },
  retry: { backgroundColor: colors.solid, borderRadius: 12, paddingHorizontal: 22, paddingVertical: 12 },
  retryText: { fontSize: 13, fontWeight: '700', color: colors.onSolid },
  track: { width: 200, height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: colors.soft },
  bar: { height: 6, borderRadius: 3, backgroundColor: colors.solid }
}));