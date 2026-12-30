import { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { ServerError } from '@/server/errors';
import { faculty, type Person, type Rating } from '@/server/faculty';
import { createThemedStyles, useStyles } from '@/shared/theme/styles';
import { Text } from '@/shared/ui/Text';
import { toast } from '@/shared/ui/toast';
import { CATEGORIES, countOf } from '../lib/people';
import { RatingSheet } from './RatingSheet';

interface RatingCardProps {
  person: Person;
  rating: Rating | null;
  onRated: (person: Person, rating: Rating) => void;
}

export function RatingCard({ person, rating, onRated }: RatingCardProps) {
  const styles = useStyles(sheet);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const summary = person.ratingSummary;

  const save = async (next: Rating) => {
    setSaving(true);
    try {
      const ratingSummary = await faculty.rate(person._id, next);
      onRated({ ...person, ratingSummary }, next);
      setOpen(false);
      toast.success('Your rating is saved.');
    } catch (error) {
      toast.error((error instanceof ServerError ? error : new ServerError('down')).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View>
          <Text style={styles.overall}>{summary?.totalRatings ? summary.overallAvg.toFixed(1) : '-'}<Text style={styles.outOf}> / 5</Text></Text>
          <Text style={styles.label}>{summary?.totalRatings ? countOf(summary.totalRatings, 'rating', 'ratings') : 'No ratings yet'}</Text>
        </View>
        <TouchableOpacity style={styles.button} onPress={() => setOpen(true)} accessibilityRole="button"><Text style={styles.buttonText}>{rating ? 'Edit your rating' : 'Rate'}</Text></TouchableOpacity>
      </View>
      {summary?.totalRatings ? (
        <View style={styles.figures}>
          {CATEGORIES.map(({ key, label }) => (
            <View key={key}>
              <Text style={styles.value}>{summary[`${key}Avg`].toFixed(1)}</Text>
              <Text style={styles.label}>{label}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {open ? <RatingSheet name={person.name} initial={rating} saving={saving} onClose={() => setOpen(false)} onSave={next => void save(next)} /> : null}
    </View>
  );
}

const sheet = createThemedStyles(colors => ({
  card: { backgroundColor: colors.card, borderRadius: 15, borderWidth: 1, borderColor: colors.line, padding: 16, gap: 14 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  overall: { fontSize: 26, fontWeight: '900', color: colors.text },
  outOf: { fontSize: 13, fontWeight: '700', color: colors.faint },
  label: { fontSize: 11, fontWeight: '600', color: colors.muted },
  button: { height: 40, paddingHorizontal: 16, borderRadius: 12, backgroundColor: colors.solid, justifyContent: 'center' },
  buttonText: { fontSize: 13, fontWeight: '800', color: colors.onSolid },
  figures: { flexDirection: 'row', justifyContent: 'space-between' },
  value: { fontSize: 15, fontWeight: '800', color: colors.text }
}));