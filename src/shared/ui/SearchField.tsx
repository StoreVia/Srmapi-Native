import { TouchableOpacity, View } from 'react-native';
import { createThemedStyles, useColors, useStyles } from '../theme/styles';
import { TextInput } from './Text';
import { Search, X } from './icons';

interface SearchFieldProps {
  value: string;
  onChange: (text: string) => void;
  placeholder: string;
}

export function SearchField({ value, onChange, placeholder }: SearchFieldProps) {
  const styles = useStyles(sheet);
  const colors = useColors();
  return (
    <View style={styles.box}>
      <Search size={16} color={colors.faint} />
      <TextInput style={styles.input} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={colors.faint} autoCorrect={false} autoCapitalize="none" returnKeyType="search" maxLength={100} accessibilityLabel={placeholder} />
      {value ? <TouchableOpacity onPress={() => onChange('')} hitSlop={10} accessibilityLabel="Clear search"><X size={16} color={colors.muted} /></TouchableOpacity> : null}
    </View>
  );
}

const sheet = createThemedStyles(colors => ({
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 44, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  input: { flex: 1, height: '100%', paddingVertical: 0, fontSize: 14, color: colors.text }
}));