import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { changePassword, checkPassword, requestOtp } from '@/portal/auth/password';
import { toPortalError } from '@/portal/http/errors';
import { createStyles } from '@/shared/lib/scale';
import { Text } from '@/shared/ui/Text';
import { ArrowLeft, Circle, CircleCheck, KeyRound, Lock, User } from '@/shared/ui/icons';
import { toast } from '@/shared/ui/toast';
import { AuthField } from '../components/AuthField';
import { formatRegisterNumber } from '../lib/registerNumber';

export function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const rules = checkPassword(password);
  const leave = () => router.canGoBack() ? router.back() : router.replace('/login');

  const run = async (task: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await task();
    } catch (failure) {
      setError(toPortalError(failure).message);
    } finally {
      setBusy(false);
    }
  };

  const sendOtp = () => {
    if (!username) {
      setError('Enter your registration number.');
      return;
    }
    void run(async () => {
      await requestOtp(username);
      setSent(true);
      toast.success('The college site has sent you an OTP.');
    });
  };

  const update = () => {
    if (!otp || rules.some(rule => !rule.valid)) {
      setError(otp ? 'The new password does not meet the rules below.' : 'Enter the OTP.');
      return;
    }
    void run(async () => {
      await changePassword(username, otp, password);
      toast.success('Password changed. Sign in with the new one.');
      leave();
    });
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.screen}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
        <TouchableOpacity style={styles.back} onPress={leave} hitSlop={10} accessibilityLabel="Back"><ArrowLeft size={24} color="#FFF" /></TouchableOpacity>
        <Text style={styles.title}>Reset Password</Text>
        <Text style={styles.subtitle}>{sent ? 'Enter the OTP you received and a new password.' : 'Enter your registration number and the college site will send you an OTP.'}</Text>
        <AuthField label="Registration number" icon={User} placeholder="AP2411XXXXXXX" value={username} editable={!sent} onChangeText={text => setUsername(formatRegisterNumber(text))} autoCapitalize="characters" />
        {sent ? (
          <>
            <AuthField label="OTP" icon={KeyRound} placeholder="Enter the OTP" value={otp} onChangeText={text => setOtp(text.trim())} keyboardType="number-pad" autoComplete="one-time-code" maxLength={8} />
            <AuthField label="New password" icon={Lock} secret placeholder="Create a new password" value={password} onChangeText={setPassword} autoCapitalize="none" autoComplete="new-password" />
            {rules.map(({ message, valid }) => {
              const Icon = valid ? CircleCheck : Circle;
              return <View key={message} style={styles.rule}><Icon size={14} color={valid ? '#34D399' : '#666'} /><Text style={[styles.ruleText, valid && styles.ruleValid]}>{message}</Text></View>;
            })}
          </>
        ) : null}
        {error ? <Text style={styles.error} accessibilityLiveRegion="polite">{error}</Text> : null}
        <TouchableOpacity style={[styles.button, busy && styles.buttonBusy]} onPress={sent ? update : sendOtp} disabled={busy} accessibilityRole="button">{busy ? <ActivityIndicator color="#000" /> : <Text style={styles.buttonText}>{sent ? 'Update Password' : 'Send OTP'}</Text>}</TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: '#000' },
  content: { flexGrow: 1, paddingHorizontal: 20, gap: 14 },
  back: { width: 40, height: 40, justifyContent: 'center' },
  title: { fontSize: 30, fontWeight: '800', color: '#FFF' },
  subtitle: { fontSize: 14, color: '#BBB', lineHeight: 21, marginBottom: 8 },
  rule: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ruleText: { fontSize: 12, color: '#888' },
  ruleValid: { color: '#34D399' },
  error: { fontSize: 13, fontWeight: '600', color: '#F87171', lineHeight: 19 },
  button: { alignItems: 'center', justifyContent: 'center', height: 56, borderRadius: 16, backgroundColor: '#FFF', marginTop: 8 },
  buttonBusy: { opacity: 0.6 },
  buttonText: { fontSize: 17, fontWeight: '700', color: '#000' }
});