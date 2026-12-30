import { useState } from 'react';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { TextInput } from '@/shared/ui/Text';
import { formatAttendanceCode } from '../lib/format';

interface CodeInputProps {
  value: string;
  onChange: (code: string) => void;
  onSubmit: () => void;
  editable: boolean;
}

export function CodeInput({ value, onChange, onSubmit, editable }: CodeInputProps) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  return <TextInput value={value} onChangeText={text => onChange(formatAttendanceCode(text))} onSubmitEditing={onSubmit} editable={editable} placeholder="AXXXXXX" placeholderTextColor={colors.faint} autoCapitalize="characters" autoCorrect={false} spellCheck={false} autoComplete="off" returnKeyType="send" selectionColor={colors.text} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} accessibilityLabel="Attendance code" style={[styles.input, focused && styles.focused]} />;
}

const sheet = createThemedStyles(colors => ({
  input: { height: 56, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, fontSize: 20, fontWeight: '800', letterSpacing: 4, color: colors.text, textAlign: 'center', paddingVertical: 0 },
  focused: { borderColor: colors.solid }
}));