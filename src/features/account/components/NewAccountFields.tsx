import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Text, TextInput } from '@/shared/ui/Text';
import type { NewAccount } from '../hooks/useNewAccount';
import { formatRegisterNumber } from '../lib/registerNumber';

export function NewAccountFields({ form }: { form: NewAccount }) {
  const styles = useStyles(sheet);
  const colors = useColors();
  return (
    <>
      <TextInput style={styles.input} value={form.username} onChangeText={text => form.setUsername(formatRegisterNumber(text))} placeholder="Registration number" placeholderTextColor={colors.faint} autoCapitalize="characters" autoCorrect={false} autoComplete="off" editable={!form.busy} returnKeyType="next" accessibilityLabel="Registration number" />
      <TextInput style={styles.input} value={form.password} onChangeText={form.setPassword} placeholder="Password" placeholderTextColor={colors.faint} secureTextEntry autoCapitalize="none" autoCorrect={false} autoComplete="off" editable={!form.busy} returnKeyType="go" onSubmitEditing={form.save} accessibilityLabel="Password" />
      {form.error ? <Text style={styles.error} accessibilityLiveRegion="polite">{form.error}</Text> : null}
    </>
  );
}

const sheet = createThemedStyles(colors => ({
  input: { marginTop: 12, height: 48, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, fontSize: 15, color: colors.text },
  error: { marginTop: 8, fontSize: 12, fontWeight: '600', color: colors.dangerText }
}));