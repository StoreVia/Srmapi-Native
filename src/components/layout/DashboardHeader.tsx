import { useState } from 'react';
import { ActivityIndicator, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { createStyles } from '@/lib/scale';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccountsDialog } from '@/components/account/AccountsDialog';
import { PasswordDialog } from '@/components/account/PasswordDialog';
import { Dialog } from '@/components/ui/Dialog';
import { toast } from '@/components/ui/toast';
import { session } from '@/portal/client';
import { toPortalError } from '@/portal/errors';
import { useRecord } from '@/store/records';
import { useStore } from '@/store/store';

export function DashboardHeader() {
  const insets = useSafeAreaInsets();
  const { account, rejected } = useStore(session.state);
  const { value: profile } = useRecord('profile');
  const [dialog, setDialog] = useState<'accounts' | 'logout' | 'password' | null>(null);
  const [renewing, setRenewing] = useState(false);
  const close = () => setDialog(null);

  const relogin = async () => {
    setRenewing(true);
    try {
      await session.renew();
      toast.success('You are signed in again.');
    } catch (error) {
      const known = toPortalError(error);
      if (known.kind === 'credentials') setDialog('password');
      else if (known.kind !== 'cancelled') toast.error(known.message);
    } finally {
      setRenewing(false);
    }
  };

  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.action} onPress={relogin} disabled={renewing} hitSlop={8} accessibilityRole="button">{renewing ? <ActivityIndicator size="small" color="#FFF" /> : <Text style={styles.actionText}>Relogin</Text>}</TouchableOpacity>
        <TouchableOpacity style={styles.action} onPress={() => setDialog('accounts')} hitSlop={8} accessibilityRole="button"><Text style={styles.actionText}>Switch</Text></TouchableOpacity>
        <TouchableOpacity style={styles.action} onPress={() => setDialog('logout')} hitSlop={8} accessibilityRole="button"><Text style={styles.actionText}>Logout</Text></TouchableOpacity>
      </View>
      <Text style={styles.name} numberOfLines={1}>{profile?.studentName ?? account}</Text>
      <Text style={styles.register}>{[profile?.studentName ? account : null, profile?.section ? `Section ${profile.section}` : null].filter(Boolean).join('  |  ')}</Text>
      {rejected ? <TouchableOpacity style={styles.warning} onPress={() => setDialog('password')} accessibilityRole="button"><Text style={styles.warningText}>The college site rejected your saved password. Tap to enter the new one.</Text></TouchableOpacity> : null}

      <AccountsDialog visible={dialog === 'accounts'} onClose={close} />
      <PasswordDialog account={account ?? ''} visible={dialog === 'password'} onClose={close} />
      <Dialog visible={dialog === 'logout'} title="Logout" message="Your account stays in the saved accounts list on this phone. You can remove it from Settings." onClose={close} cancelLabel="Stay" confirmLabel="Logout" onConfirm={() => { close(); session.signOut(); }} />
    </View>
  );
}

const styles = createStyles({
  header: { backgroundColor: '#000', paddingBottom: 18, paddingHorizontal: 20, alignItems: 'center' },
  actions: { flexDirection: 'row', width: '100%', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  action: { minWidth: 68, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.12)' },
  actionText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  name: { fontSize: 18, fontWeight: '800', color: '#FFF', textAlign: 'center' },
  register: { fontSize: 12, color: '#CBD5E1', marginTop: 4, textAlign: 'center', letterSpacing: 0.4 },
  warning: { marginTop: 12, backgroundColor: '#FEF3C7', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  warningText: { fontSize: 12, fontWeight: '700', color: '#92400E', textAlign: 'center' }
});