import { useState } from 'react';
import { session } from '@/portal/client';
import { toPortalError } from '@/portal/http/errors';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Dialog } from '@/shared/ui/Dialog';
import { Text, TextInput } from '@/shared/ui/Text';
import { toast } from '@/shared/ui/toast';
import { saveAccount } from '@/storage/vault';

export function PasswordDialog({ account, visible, onClose }: { account: string; visible: boolean; onClose: () => void }) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const save = async () => {
    if (busy || !password) return;
    setBusy(true);
    setError('');
    try {
      await session.signIn({ username: account, password });
      saveAccount({ username: account, password });
      setPassword('');
      onClose();
      toast.success('Password updated. You are signed in.');
    } catch (failure) {
      setError(toPortalError(failure).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog visible={visible} title="Enter your new password" message={`The college site no longer accepts the saved password for ${account}.`} onClose={onClose} cancelLabel="Later" confirmLabel={busy ? 'Checking...' : 'Sign in'} onConfirm={save}>
      <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="Password" placeholderTextColor={colors.faint} secureTextEntry autoCapitalize="none" autoCorrect={false} onSubmitEditing={save} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </Dialog>
  );
}

const sheet = createThemedStyles(colors => ({
  input: { marginTop: 16, height: 48, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, fontSize: 15, color: colors.text },
  error: { marginTop: 8, fontSize: 12, fontWeight: '600', color: colors.dangerText }
}));