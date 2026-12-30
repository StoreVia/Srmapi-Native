import { TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { createThemedStyles, useColors, useStyles } from '../theme/styles';
import { Text } from './Text';
import type { LucideIcon } from './icons';

interface ServerConsentProps {
  icon: LucideIcon;
  points: string[];
  onContinue: () => void;
  terms?: boolean;
}

export function ServerConsent({ icon: Icon, points, onContinue, terms }: ServerConsentProps) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const router = useRouter();
  return (
    <View style={styles.card}>
      <View style={styles.icon}><Icon size={24} color={colors.onSolid} /></View>
      <Text style={styles.title}>This page contacts the Srmapi server</Text>
      {points.map(point => <Text key={point} style={styles.text}>{point}</Text>)}
      <TouchableOpacity style={styles.button} onPress={onContinue} accessibilityRole="button"><Text style={styles.buttonText}>Continue</Text></TouchableOpacity>
      {terms ? <TouchableOpacity onPress={() => router.push('/terms')} hitSlop={8} accessibilityRole="link"><Text style={styles.link}>Terms</Text></TouchableOpacity> : null}
      <TouchableOpacity onPress={() => router.push('/privacy')} hitSlop={8} accessibilityRole="link"><Text style={styles.link}>Privacy policy</Text></TouchableOpacity>
    </View>
  );
}

const sheet = createThemedStyles(colors => ({
  card: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.line, padding: 20, gap: 12, alignItems: 'center' },
  icon: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.solid, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '800', color: colors.text, textAlign: 'center' },
  text: { alignSelf: 'stretch', fontSize: 13, color: colors.body, lineHeight: 19 },
  button: { alignSelf: 'stretch', height: 48, borderRadius: 12, backgroundColor: colors.solid, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  buttonText: { fontSize: 14, fontWeight: '800', color: colors.onSolid },
  link: { fontSize: 12, fontWeight: '700', color: colors.muted }
}));