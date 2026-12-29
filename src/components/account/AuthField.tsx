import { useState } from 'react';
import { TouchableOpacity, View, type TextInputProps } from 'react-native';
import { Text, TextInput } from '@/components/ui/Text';
import { createStyles } from '@/lib/scale';
import { Eye, EyeOff, type LucideIcon } from '@/components/ui/icons';

interface AuthFieldProps extends TextInputProps {
  label: string;
  icon: LucideIcon;
  secret?: boolean;
}

export function AuthField({ label, icon: Icon, secret = false, ...input }: AuthFieldProps) {
  const [focused, setFocused] = useState(false);
  const [shown, setShown] = useState(false);
  const Toggle = shown ? EyeOff : Eye;
  return (
    <View>
      <Text style={[styles.label, focused && styles.labelFocused]}>{label}</Text>
      <View style={[styles.box, focused && styles.boxFocused]}>
        <Icon size={18} color={focused ? '#FFF' : '#AAA'} />
        <TextInput {...input} style={[styles.input, input.editable === false && styles.locked]} secureTextEntry={secret && !shown} placeholderTextColor="#555" selectionColor="#FFF" autoCorrect={false} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} accessibilityLabel={label} />
        {secret ? <TouchableOpacity onPress={() => setShown(!shown)} hitSlop={10} accessibilityLabel={shown ? 'Hide password' : 'Show password'}><Toggle size={18} color="#888" /></TouchableOpacity> : null}
      </View>
    </View>
  );
}

const styles = createStyles({
  label: { fontSize: 12, fontWeight: '600', color: '#888', marginBottom: 8 },
  labelFocused: { color: '#FFF' },
  box: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#111', borderRadius: 14, borderWidth: 1, borderColor: '#222', paddingHorizontal: 16, height: 54 },
  boxFocused: { borderColor: '#FFF' },
  input: { flex: 1, minWidth: 0, height: '100%', fontSize: 15, color: '#FFF', paddingVertical: 0 },
  locked: { color: '#888' }
});