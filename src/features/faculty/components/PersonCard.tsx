import { Linking, TouchableOpacity, View } from 'react-native';
import type { Person } from '@/server/faculty';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Text } from '@/shared/ui/Text';
import { ChevronRight, Mail, MessageCircle, Star } from '@/shared/ui/icons';
import { toast } from '@/shared/ui/toast';
import { countOf } from '../lib/people';
import { Portrait } from './Portrait';

export function sendEmail(email: string): void {
  Linking.openURL(`mailto:${email}`).catch(() => toast.error('No email app was found on this phone.'));
}

export function PersonCard({ person, onOpen, narrow }: { person: Person; onOpen?: () => void; narrow?: boolean }) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const { name, designation, departments, ratingSummary, commentCount = 0, email } = person;
  return (
    <TouchableOpacity style={[styles.card, narrow && styles.narrow]} onPress={onOpen} disabled={!onOpen} accessibilityRole={onOpen ? 'button' : undefined}>
      <Portrait url={person.imageUrl} name={name} />
      <View style={styles.names}>
        <Text style={styles.name} numberOfLines={narrow ? 1 : 2}>{name}</Text>
        <Text style={styles.detail} numberOfLines={2}>{[designation, departments?.join(', ')].filter(Boolean).join(' | ')}</Text>
        {onOpen ? (
          <View style={styles.figures}>
            <Star size={13} color={colors.muted} />
            <Text style={styles.figure}>{ratingSummary?.totalRatings ? `${ratingSummary.overallAvg.toFixed(1)} (${ratingSummary.totalRatings})` : 'Not rated'}</Text>
            <MessageCircle size={13} color={colors.muted} />
            <Text style={styles.figure}>{countOf(commentCount, 'comment', 'comments')}</Text>
          </View>
        ) : null}
      </View>
      {onOpen ? <ChevronRight size={18} color={colors.faint} /> : null}
      {!onOpen && email ? <TouchableOpacity style={styles.mail} onPress={() => sendEmail(email)} accessibilityRole="button" accessibilityLabel={`Email ${name}`}><Mail size={17} color={colors.text} /></TouchableOpacity> : null}
    </TouchableOpacity>
  );
}

const sheet = createThemedStyles(colors => ({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderRadius: 15, borderWidth: 1, borderColor: colors.line, padding: 14 },
  narrow: { width: 270 },
  names: { flex: 1, gap: 2 },
  name: { fontSize: 14, fontWeight: '800', color: colors.text },
  detail: { fontSize: 11, color: colors.muted, lineHeight: 15 },
  figures: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  figure: { fontSize: 11, fontWeight: '700', color: colors.body, marginRight: 6 },
  mail: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' }
}));