import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { session } from '@/portal/client';
import { toPortalError } from '@/portal/http/errors';
import { MAX_SAVED_ACCOUNTS } from '@/shared/config/app';
import { track } from '@/shared/lib/analytics';
import { createStyles, MAX_FONT_SCALE } from '@/shared/lib/scale';
import { Text } from '@/shared/ui/Text';
import { ArrowRight, Lock, Trash2, User } from '@/shared/ui/icons';
import { getSavedAccounts, removeAccount, saveAccount, type SavedAccount } from '@/storage/vault';
import { AuthField } from '../components/AuthField';
import { formatRegisterNumber } from '../lib/registerNumber';

export function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [accounts, setAccounts] = useState<SavedAccount[]>(getSavedAccounts);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const signIn = async () => {
    if (busy) return;
    if (!username || !password) {
      setError('Enter your registration number and password.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await session.signIn({ username, password });
      saveAccount({ username, password });
      track('login', { method: 'portal' });
    } catch (failure) {
      const known = toPortalError(failure);
      track('login_failed', { reason: known.kind });
      setError(known.message);
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.screen}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.head}>
          <Text style={styles.title}>Sign In</Text>
          <Text style={styles.subtitle}>Use your student portal details</Text>
        </View>

        {accounts.length ? (
          <View style={styles.saved}>
            <Text style={styles.savedTitle}>Saved accounts ({accounts.length}/{MAX_SAVED_ACCOUNTS})</Text>
            {accounts.map(account => (
              <View key={account.username} style={styles.account}>
                <TouchableOpacity style={styles.accountButton} disabled={busy} onPress={() => session.switchTo({ username: account.username, password: account.password })} accessibilityRole="button">
                  <User size={16} color="#FFF" />
                  <View style={styles.names}>
                    <Text style={styles.register}>{account.username}</Text>
                    {account.studentName ? <Text style={styles.name}>{account.studentName}</Text> : null}
                  </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setAccounts(removeAccount(account.username))} hitSlop={10} accessibilityLabel={`Remove ${account.username}`}><Trash2 size={16} color="#F87171" /></TouchableOpacity>
              </View>
            ))}
          </View>
        ) : null}

        <AuthField label="Registration number" icon={User} placeholder="AP2411XXXXXXX" value={username} onChangeText={text => setUsername(formatRegisterNumber(text))} autoCapitalize="characters" autoComplete="username" returnKeyType="next" />
        <AuthField label="Password" icon={Lock} secret placeholder="Enter your password" value={password} onChangeText={setPassword} autoCapitalize="none" autoComplete="current-password" returnKeyType="go" onSubmitEditing={signIn} />
        {error ? <Text style={styles.error} accessibilityLiveRegion="polite">{error}</Text> : null}
        <TouchableOpacity style={styles.forgot} onPress={() => router.push('/forgot')} hitSlop={8} accessibilityRole="link"><Text style={styles.forgotText}>Forgot password?</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.button, busy && styles.buttonBusy]} onPress={signIn} disabled={busy} accessibilityRole="button">
          {busy ? <ActivityIndicator color="#000" /> : <><Text style={styles.buttonText}>Sign In</Text><ArrowRight size={20} color="#000" /></>}
        </TouchableOpacity>
        <Text style={styles.footer}>By signing in, you agree to our <Link href="/terms" style={styles.link} maxFontSizeMultiplier={MAX_FONT_SCALE}>Terms</Link> and <Link href="/privacy" style={styles.link} maxFontSizeMultiplier={MAX_FONT_SCALE}>Privacy Policy</Link>. Not affiliated with SRM University AP.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: '#000' },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, gap: 14 },
  head: { alignItems: 'center', marginBottom: 10, gap: 6 },
  title: { fontSize: 30, fontWeight: '800', color: '#FFF' },
  subtitle: { fontSize: 14, color: '#BBB' },
  saved: { backgroundColor: '#111', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#222', gap: 8 },
  savedTitle: { fontSize: 12, fontWeight: '700', color: '#888' },
  account: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#1A1A1A', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  accountButton: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  names: { flex: 1 },
  register: { fontSize: 13, fontWeight: '700', color: '#FFF' },
  name: { fontSize: 11, color: '#999' },
  error: { fontSize: 13, fontWeight: '600', color: '#F87171', lineHeight: 19 },
  forgot: { alignSelf: 'flex-end' },
  forgotText: { fontSize: 13, fontWeight: '500', color: '#AAA' },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 56, borderRadius: 16, backgroundColor: '#FFF' },
  buttonBusy: { opacity: 0.6 },
  buttonText: { fontSize: 18, fontWeight: '700', color: '#000' },
  footer: { fontSize: 11, color: '#777', textAlign: 'center', lineHeight: 18 },
  link: { color: '#CCC', fontWeight: '600' }
});