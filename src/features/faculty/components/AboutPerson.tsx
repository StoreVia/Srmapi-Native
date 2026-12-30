import { useState } from 'react';
import { Linking, TouchableOpacity, View } from 'react-native';
import type { Person } from '@/server/faculty';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Text } from '@/shared/ui/Text';
import { ExternalLink, Mail } from '@/shared/ui/icons';
import { toast } from '@/shared/ui/toast';
import { linesOf, secureUrl } from '../lib/people';
import { sendEmail } from './PersonCard';

const LISTS = [{ title: 'Research interests', key: 'researchInterests' }, { title: 'Experience', key: 'experience' }, { title: 'Publications', key: 'publications' }, { title: 'Projects', key: 'projects' }, { title: 'Patents', key: 'patents' }, { title: 'Doctoral scholars', key: 'doctoralScholars' }];
const SHORT = 5;

interface Education {
  degree?: string;
  year?: string;
  details?: unknown;
}

function Lines({ title, lines }: { title: string; lines: string[] }) {
  const styles = useStyles(sheet);
  const [all, setAll] = useState(false);
  if (!lines.length) return null;
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {(all ? lines : lines.slice(0, SHORT)).map((line, index) => <Text key={index} style={styles.text} numberOfLines={all ? undefined : 4}>{line}</Text>)}
      {lines.length > SHORT ? <TouchableOpacity onPress={() => setAll(!all)} hitSlop={8} accessibilityRole="button"><Text style={styles.more}>{all ? 'Show less' : `Show all ${lines.length}`}</Text></TouchableOpacity> : null}
    </View>
  );
}

export function AboutPerson({ person }: { person: Person }) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const { degree, email, details = {} } = person;
  const page = secureUrl(person.profileUrl);
  const education = (Array.isArray(details.education) ? details.education as Education[] : []).map(item => [item.degree, item.year, ...linesOf(item.details)].filter(Boolean).join(', '));
  return (
    <View style={styles.list}>
      {degree || email || page ? (
        <View style={styles.card}>
          {degree ? <Text style={styles.text}>{degree}</Text> : null}
          {email ? <TouchableOpacity style={styles.link} onPress={() => sendEmail(email)} accessibilityRole="link"><Mail size={16} color={colors.muted} /><Text style={styles.linkText}>{email}</Text></TouchableOpacity> : null}
          {page ? <TouchableOpacity style={styles.link} onPress={() => Linking.openURL(page).catch(() => toast.error('No browser was found on this phone.'))} accessibilityRole="link"><ExternalLink size={16} color={colors.muted} /><Text style={styles.linkText}>Official profile</Text></TouchableOpacity> : null}
        </View>
      ) : null}
      <Lines title="Education" lines={education} />
      {LISTS.map(({ title, key }) => <Lines key={key} title={title} lines={linesOf(details[key])} />)}
    </View>
  );
}

const sheet = createThemedStyles(colors => ({
  list: { gap: 12 },
  card: { backgroundColor: colors.card, borderRadius: 15, borderWidth: 1, borderColor: colors.line, padding: 16, gap: 10 },
  title: { fontSize: 13, fontWeight: '800', color: colors.text },
  text: { fontSize: 12, color: colors.body, lineHeight: 18 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  linkText: { flex: 1, fontSize: 13, fontWeight: '700', color: colors.text },
  more: { fontSize: 12, fontWeight: '800', color: colors.muted }
}));