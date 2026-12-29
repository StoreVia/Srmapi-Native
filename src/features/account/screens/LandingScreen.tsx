import { ScrollView, TouchableOpacity, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { APP_NAME } from '@/shared/config/app';
import { createStyles, MAX_FONT_SCALE } from '@/shared/lib/scale';
import { Text } from '@/shared/ui/Text';
import { ArrowRight, Calculator, Calendar, CalendarCheck, Clock, QrCode } from '@/shared/ui/icons';
import { getPreferences } from '@/storage/preferences';

const FEATURES = [
  { icon: CalendarCheck, title: 'Bunk management', text: 'See your attendance and plan your bunks' },
  { icon: Calculator, title: 'Future attendance', text: 'Work out your percentage after upcoming classes' },
  { icon: Calendar, title: 'Timetable', text: 'Your day and week, also without internet' },
  { icon: QrCode, title: 'Attendance code', text: 'Submit the code from the app' },
  { icon: Clock, title: 'Stay signed in', text: 'Sign in once and the app keeps you in' }
];

export function LandingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.head}>
        <Text style={styles.title}>{APP_NAME}</Text>
        <Text style={styles.subtitle}>Your student portal, made simple</Text>
      </View>
      {FEATURES.map(({ icon: Icon, title, text }) => (
        <View key={title} style={styles.feature}>
          <View style={styles.icon}><Icon size={22} color="#FFF" /></View>
          <View style={styles.names}>
            <Text style={styles.featureTitle}>{title}</Text>
            <Text style={styles.featureText}>{text}</Text>
          </View>
        </View>
      ))}
      <TouchableOpacity style={styles.button} onPress={() => router.push(getPreferences().navigationChosen ? '/login' : '/navigation')} accessibilityRole="button">
        <Text style={styles.buttonText}>Login</Text>
        <ArrowRight size={20} color="#000" />
      </TouchableOpacity>
      <Text style={styles.footer}>By using this app, you agree to our <Link href="/terms" style={styles.link} maxFontSizeMultiplier={MAX_FONT_SCALE}>Terms of Service</Link> and <Link href="/privacy" style={styles.link} maxFontSizeMultiplier={MAX_FONT_SCALE}>Privacy Policy</Link>.</Text>
      <Text style={styles.footer}>Not affiliated with SRM University AP</Text>
    </ScrollView>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: '#000' },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, gap: 12 },
  head: { alignItems: 'center', marginBottom: 14, gap: 6 },
  title: { fontSize: 30, fontWeight: '800', color: '#FFF' },
  subtitle: { fontSize: 14, color: '#BBB' },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#111', padding: 14, borderRadius: 14 },
  icon: { width: 42, height: 42, borderRadius: 10, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  names: { flex: 1 },
  featureTitle: { fontSize: 15, fontWeight: '600', color: '#FFF' },
  featureText: { fontSize: 12, color: '#AAA', marginTop: 2 },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 56, borderRadius: 16, backgroundColor: '#FFF', marginTop: 12 },
  buttonText: { fontSize: 18, fontWeight: '700', color: '#000' },
  footer: { fontSize: 11, color: '#8A8A8A', textAlign: 'center', lineHeight: 17 },
  link: { color: '#CCC', fontWeight: '600' }
});