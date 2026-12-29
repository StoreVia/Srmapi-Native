import { useState } from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { session } from '@/portal/client';
import { createStyles } from '@/shared/lib/scale';
import { useStore } from '@/shared/lib/store';
import { Dialog } from '@/shared/ui/Dialog';
import { Text } from '@/shared/ui/Text';
import { Check, Plus, Trash2, User } from '@/shared/ui/icons';
import { getSavedAccounts, removeAccount, sameAccount, type SavedAccount } from '@/storage/vault';

export function AccountsDialog({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Dialog visible={visible} title="Switch account" message="Pick a saved account." onClose={onClose}>
      {visible ? <AccountList onClose={onClose} /> : null}
    </Dialog>
  );
}

function AccountList({ onClose }: { onClose: () => void }) {
  const { account } = useStore(session.state);
  const [accounts, setAccounts] = useState<SavedAccount[]>(getSavedAccounts);

  const choose = (item: SavedAccount) => {
    onClose();
    if (!account || !sameAccount(item.username, account)) session.switchTo({ username: item.username, password: item.password });
  };

  return (
    <ScrollView style={styles.list} contentContainerStyle={styles.content}>
      {accounts.map(item => {
        const current = !!account && sameAccount(item.username, account);
        return (
          <View key={item.username} style={styles.row}>
            <TouchableOpacity style={styles.choose} onPress={() => choose(item)} accessibilityRole="button">
              <View style={[styles.avatar, current && styles.avatarCurrent]}><User size={14} color={current ? '#FFF' : '#475569'} /></View>
              <View style={styles.names}>
                <Text style={styles.register}>{item.username}</Text>
                {item.studentName ? <Text style={styles.name}>{item.studentName}</Text> : null}
              </View>
              {current ? <Check size={16} color="#16A34A" /> : null}
            </TouchableOpacity>
            {current ? null : <TouchableOpacity onPress={() => setAccounts(removeAccount(item.username))} hitSlop={8} accessibilityLabel={`Remove ${item.username}`}><Trash2 size={16} color="#DC2626" /></TouchableOpacity>}
          </View>
        );
      })}
      <TouchableOpacity style={styles.add} onPress={() => { onClose(); session.signOut(); }} accessibilityRole="button">
        <Plus size={16} color="#000" />
        <Text style={styles.addText}>Add new account</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = createStyles({
  list: { marginTop: 14, flexGrow: 0 },
  content: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  choose: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center' },
  avatarCurrent: { backgroundColor: '#000' },
  names: { flex: 1 },
  register: { fontSize: 13, fontWeight: '800', color: '#0F172A' },
  name: { fontSize: 11, color: '#64748B' },
  add: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#F1F5F9', paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  addText: { fontSize: 13, fontWeight: '800', color: '#0F172A' }
});