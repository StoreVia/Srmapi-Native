import type { ReactNode } from 'react';
import { ActivityIndicator, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { createStyles } from '@/lib/scale';
import { RotateCw } from '@/components/ui/icons';
import { describeAge } from '@/lib/text';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  savedAt?: number;
  loading?: boolean;
  onReload?: () => void;
  children?: ReactNode;
}

export function ScreenHeader({ title, subtitle, savedAt, loading = false, onReload, children }: ScreenHeaderProps) {
  const detail = subtitle ?? (savedAt ? describeAge(savedAt) : '');
  return (
    <View style={styles.row}>
      <View style={styles.titles}>
        <Text style={styles.title} accessibilityRole="header">{title}</Text>
        {detail ? <Text style={styles.detail}>{detail}</Text> : null}
      </View>
      {children}
      {onReload ? (
        <TouchableOpacity style={styles.reload} onPress={onReload} disabled={loading} hitSlop={8} accessibilityRole="button" accessibilityLabel="Reload">
          {loading ? <ActivityIndicator size="small" color="#000" /> : <RotateCw size={14} color="#000" />}
          <Text style={styles.reloadText}>Reload</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = createStyles({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  titles: { flexGrow: 1, flexShrink: 1, flexBasis: 130 },
  title: { fontSize: 18, fontWeight: '800', color: '#1E293B' },
  detail: { fontSize: 11, fontWeight: '600', color: '#94A3B8', marginTop: 2 },
  reload: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 32, paddingHorizontal: 12, backgroundColor: '#F1F5F9', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  reloadText: { fontSize: 11, fontWeight: '700', color: '#1E293B' }
});