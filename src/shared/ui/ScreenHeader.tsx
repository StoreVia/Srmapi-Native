import type { ReactNode } from 'react';
import { ActivityIndicator, TouchableOpacity, View } from 'react-native';
import { describeAge } from '../lib/dates';
import { createThemedStyles, useColors, useStyles } from '../theme/styles';
import { Text } from './Text';
import { ArrowLeft, RotateCw } from './icons';

interface ScreenHeaderProps {
  title?: string;
  subtitle?: string;
  savedAt?: number;
  loading?: boolean;
  onReload?: () => void;
  onBack?: () => void;
  children?: ReactNode;
}

export function ScreenHeader({ title, subtitle, savedAt, loading = false, onReload, onBack, children }: ScreenHeaderProps) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const detail = subtitle ?? (savedAt ? describeAge(savedAt) : '');
  return (
    <View style={styles.row}>
      {onBack ? <TouchableOpacity onPress={onBack} hitSlop={10} accessibilityRole="button" accessibilityLabel="Back"><ArrowLeft size={22} color={colors.text} /></TouchableOpacity> : null}
      <View style={styles.titles}>
        {title ? <Text style={styles.title} accessibilityRole="header">{title}</Text> : null}
        {detail ? <Text style={[styles.detail, !!title && styles.under]}>{detail}</Text> : null}
      </View>
      {children}
      {onReload ? (
        <TouchableOpacity style={styles.reload} onPress={onReload} disabled={loading} hitSlop={8} accessibilityRole="button" accessibilityLabel="Reload">
          {loading ? <ActivityIndicator size="small" color={colors.text} /> : <RotateCw size={14} color={colors.text} />}
          <Text style={styles.reloadText}>Reload</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const sheet = createThemedStyles(colors => ({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  titles: { flexGrow: 1, flexShrink: 1, flexBasis: 130 },
  title: { fontSize: 18, fontWeight: '800', color: colors.text },
  detail: { fontSize: 11, fontWeight: '600', color: colors.faint },
  under: { marginTop: 2 },
  reload: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 32, paddingHorizontal: 12, backgroundColor: colors.soft, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
  reloadText: { fontSize: 11, fontWeight: '700', color: colors.text }
}));