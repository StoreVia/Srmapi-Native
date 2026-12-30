import { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Text } from '@/shared/ui/Text';
import { ChevronDown, ChevronUp } from '@/shared/ui/icons';
import { formatMark, sameName, type ComparedSubject } from '../lib/subjects';

export function ComparisonCard({ subject }: { subject: ComparedSubject }) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const [open, setOpen] = useState(false);
  const { mine, complete } = subject;
  const Icon = open ? ChevronUp : ChevronDown;
  const figures = [
    ...(mine && mine.obtained !== null ? [{ label: 'You', value: `${formatMark(mine.obtained)} / ${formatMark(mine.max)}` }] : []),
    ...(complete ? [{ label: 'Average', value: `${formatMark(subject.average)} / ${formatMark(subject.averageMax)}` }, { label: 'Highest', value: formatMark(subject.highest) }, { label: 'Lowest', value: formatMark(subject.lowest) }] : [])
  ];

  return (
    <View style={styles.card}>
      <TouchableOpacity style={styles.head} onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityState={{ expanded: open }}>
        <View style={styles.names}>
          <Text style={styles.code}>{subject.code}</Text>
          <Text style={styles.name}>{subject.name}</Text>
        </View>
        <Icon size={18} color={colors.muted} />
      </TouchableOpacity>
      {figures.length ? <View style={styles.figures}>{figures.map(({ label, value }) => <View key={label} style={styles.figure}><Text style={styles.value}>{value}</Text><Text style={styles.label}>{label}</Text></View>)}</View> : null}
      {complete ? null : <Text style={styles.note}>The total average appears when every student here has shared all scores.</Text>}
      <Text style={styles.note}>{subject.completeStudentCount} of {subject.participantCount} students have all scores</Text>
      {open ? (
        <View style={styles.parts}>
          {subject.components.length ? subject.components.map(component => {
            const own = mine?.components.find(({ name }) => sameName(name, component.name));
            return (
              <View key={component.name} style={styles.part}>
                <Text style={styles.partName}>{component.name}</Text>
                {own && own.obtained !== null ? <Text style={styles.partMark}>You {formatMark(own.obtained)} / {formatMark(own.max)}</Text> : null}
                <Text style={styles.partMark}>Average {formatMark(component.convertedAverage)} / {formatMark(component.convertedAverageMax)}</Text>
                <Text style={styles.label}>Conducted {formatMark(component.conductedAverage)} / {formatMark(component.conductedAverageMax)} | High {formatMark(component.highest)} | Low {formatMark(component.lowest)} | {component.studentCount} students</Text>
              </View>
            );
          }) : <Text style={styles.label}>No scores have been shared yet.</Text>}
        </View>
      ) : null}
    </View>
  );
}

const sheet = createThemedStyles(colors => ({
  card: { backgroundColor: colors.card, borderRadius: 15, borderWidth: 1, borderColor: colors.line, padding: 16, gap: 8 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  names: { flex: 1 },
  code: { fontSize: 11, fontWeight: '800', color: colors.muted },
  name: { fontSize: 13, fontWeight: '700', color: colors.text, marginTop: 2 },
  figures: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  figure: { alignItems: 'flex-start' },
  value: { fontSize: 14, fontWeight: '900', color: colors.text },
  label: { fontSize: 11, color: colors.faint, fontWeight: '600' },
  note: { fontSize: 11, color: colors.muted },
  parts: { backgroundColor: colors.background, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, gap: 10 },
  part: { gap: 2 },
  partName: { fontSize: 12, fontWeight: '700', color: colors.body },
  partMark: { fontSize: 12, fontWeight: '700', color: colors.text }
}));