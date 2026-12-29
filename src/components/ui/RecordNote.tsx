import { ActivityIndicator, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { createStyles } from '@/lib/scale';

interface RecordNoteProps {
  empty: boolean;
  loading: boolean;
  error: { message: string } | null;
  emptyText: string;
  onRetry: () => void;
}

export function RecordNote({ empty, loading, error, emptyText, onRetry }: RecordNoteProps) {
  if (error) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>{error.message}{empty ? '' : ' Showing the last saved copy.'}</Text>
        <TouchableOpacity onPress={onRetry} disabled={loading} hitSlop={8} accessibilityRole="button"><Text style={styles.retry}>Retry</Text></TouchableOpacity>
      </View>
    );
  }
  if (!empty) return null;
  if (loading) return <ActivityIndicator style={styles.loading} size="large" color="#000" />;
  return <View style={styles.empty}><Text style={styles.emptyText}>{emptyText}</Text></View>;
}

const styles = createStyles({
  error: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FEF2F2', borderRadius: 12, padding: 12 },
  errorText: { flex: 1, fontSize: 12, fontWeight: '600', color: '#B91C1C', lineHeight: 17 },
  retry: { fontSize: 12, fontWeight: '800', color: '#B91C1C' },
  loading: { paddingVertical: 48 },
  empty: { paddingVertical: 40, alignItems: 'center' },
  emptyText: { fontSize: 13, fontWeight: '700', color: '#64748B', textAlign: 'center' }
});