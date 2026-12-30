import { ActivityIndicator, TouchableOpacity, View } from 'react-native';
import { createThemedStyles, useColors, useStyles } from '../theme/styles';
import { Text } from './Text';

interface RecordNoteProps {
  empty: boolean;
  loading: boolean;
  error: { message: string } | null;
  emptyText: string;
  onRetry: () => void;
}

export function RecordNote({ empty, loading, error, emptyText, onRetry }: RecordNoteProps) {
  const styles = useStyles(sheet);
  const colors = useColors();
  if (error) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>{error.message}{empty ? '' : ' Showing the last saved copy.'}</Text>
        <TouchableOpacity onPress={onRetry} disabled={loading} hitSlop={8} accessibilityRole="button"><Text style={styles.retry}>Retry</Text></TouchableOpacity>
      </View>
    );
  }
  if (!empty) return null;
  if (loading) return <ActivityIndicator style={styles.loading} size="large" color={colors.text} />;
  return <View style={styles.empty}><Text style={styles.emptyText}>{emptyText}</Text></View>;
}

const sheet = createThemedStyles(colors => ({
  error: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.dangerSoft, borderRadius: 12, padding: 12 },
  errorText: { flex: 1, fontSize: 12, fontWeight: '600', color: colors.dangerText, lineHeight: 17 },
  retry: { fontSize: 12, fontWeight: '800', color: colors.dangerText },
  loading: { paddingVertical: 48 },
  empty: { paddingVertical: 40, alignItems: 'center' },
  emptyText: { fontSize: 13, fontWeight: '700', color: colors.muted, textAlign: 'center' }
}));