import { useState } from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { session } from '@/portal/client';
import { useStore } from '@/shared/lib/store';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Dialog } from '@/shared/ui/Dialog';
import { Text } from '@/shared/ui/Text';
import { Check, Plus, Trash2, User } from '@/shared/ui/icons';
import { getSavedAccounts, removeAccount, sameAccount, type SavedAccount } from '@/storage/vault';
import { useNewAccount } from '../hooks/useNewAccount';
import { NewAccountFields } from './NewAccountFields';

export function AccountsDialog({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [adding, setAdding] = useState(false);
  const form = useNewAccount(adding, () => setAdding(false));
  const close = () => {
    if (!adding) onClose();
    setAdding(false);
  };

  if (adding) {
    return (
      <Dialog visible={visible} title="Add account" message="You stay signed in to your current account." onClose={close} cancelLabel="Back" confirmLabel={form.busy ? 'Checking...' : 'Add'} onConfirm={form.save}>
        <NewAccountFields form={form} />
      </Dialog>
    );
  }
  return (
    <Dialog visible={visible} title="Switch account" message="Pick a saved account." onClose={close}>
      {visible ? <AccountList onClose={onClose} onAdd={() => setAdding(true)} /> : null}
    </Dialog>
  );
}

function AccountList({ onClose, onAdd }: { onClose: () => void; onAdd: () => void }) {
  const styles = useStyles(sheet);
  const colors = useColors();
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
              <View style={[styles.avatar, current && styles.avatarCurrent]}><User size={14} color={current ? colors.onSolid : colors.body} /></View>
              <View style={styles.names}>
                <Text style={styles.register}>{item.username}</Text>
                {item.studentName ? <Text style={styles.name}>{item.studentName}</Text> : null}
              </View>
              {current ? <Check size={16} color={colors.success} /> : null}
            </TouchableOpacity>
            {current ? null : <TouchableOpacity onPress={() => setAccounts(removeAccount(item.username))} hitSlop={8} accessibilityLabel={`Remove ${item.username}`}><Trash2 size={16} color={colors.danger} /></TouchableOpacity>}
          </View>
        );
      })}
      <TouchableOpacity style={styles.add} onPress={onAdd} accessibilityRole="button">
        <Plus size={16} color={colors.text} />
        <Text style={styles.addText}>Add account</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const sheet = createThemedStyles(colors => ({
  list: { marginTop: 14, flexGrow: 0 },
  content: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.background, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: colors.border },
  choose: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.border, justifyContent: 'center', alignItems: 'center' },
  avatarCurrent: { backgroundColor: colors.solid },
  names: { flex: 1 },
  register: { fontSize: 13, fontWeight: '800', color: colors.text },
  name: { fontSize: 11, color: colors.muted },
  add: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.soft, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.border },
  addText: { fontSize: 13, fontWeight: '800', color: colors.text }
}));