import { ScrollView, TouchableOpacity } from 'react-native';
import { Text } from '@/components/ui/Text';
import { createStyles } from '@/lib/scale';
import { ArrowLeft } from '@/components/ui/icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface LegalPageProps {
  title: string;
  updated: string;
  sections: { title: string; text: string }[];
}

export function LegalPage({ title, updated, sections }: LegalPageProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 }]}>
      <TouchableOpacity style={styles.back} onPress={() => router.canGoBack() ? router.back() : router.replace('/')} hitSlop={10} accessibilityRole="button">
        <ArrowLeft size={20} color="#FFF" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>
      <Text style={styles.title} accessibilityRole="header">{title}</Text>
      <Text style={styles.updated}>Last updated {updated}</Text>
      {sections.map(section => (
        <Text key={section.title} style={styles.text}>
          <Text style={styles.heading}>{section.title}{'\n'}</Text>
          {section.text}
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: '#0A0A0A' },
  content: { paddingHorizontal: 22, gap: 18 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backText: { fontSize: 14, fontWeight: '600', color: '#FFF' },
  title: { fontSize: 28, fontWeight: '900', color: '#FFF' },
  updated: { fontSize: 12, color: '#94A3B8', marginTop: -12 },
  heading: { fontSize: 15, fontWeight: '800', color: '#FFF', lineHeight: 26 },
  text: { fontSize: 14, color: '#D4D4D4', lineHeight: 21 }
});