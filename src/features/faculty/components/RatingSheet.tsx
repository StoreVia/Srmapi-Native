import { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import type { Rating } from '@/server/faculty';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { BottomSheet } from '@/shared/ui/BottomSheet';
import { Text } from '@/shared/ui/Text';
import { Star } from '@/shared/ui/icons';
import { CATEGORIES } from '../lib/people';

interface RatingSheetProps {
  name: string;
  initial: Rating | null;
  saving: boolean;
  onClose: () => void;
  onSave: (rating: Rating) => void;
}

const STARS = [1, 2, 3, 4, 5];

export function RatingSheet({ name, initial, saving, onClose, onSave }: RatingSheetProps) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const [rating, setRating] = useState<Partial<Rating>>(initial ?? {});
  const ready = CATEGORIES.every(({ key }) => rating[key]) && !saving;

  return (
    <BottomSheet visible onClose={onClose} style={styles.sheet}>
      <Text style={styles.title}>Rate {name}</Text>
      <Text style={styles.text}>Others see only the averages. The server saves your rating with your registration number, so you can change it later.</Text>
      {CATEGORIES.map(({ key, label, text }) => (
        <View key={key} style={styles.row}>
          <View style={styles.names}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.text}>{text}</Text>
          </View>
          <View style={styles.stars}>
            {STARS.map(star => {
              const on = star <= (rating[key] ?? 0);
              return <TouchableOpacity key={star} style={styles.star} onPress={() => setRating(current => ({ ...current, [key]: star }))} accessibilityRole="button" accessibilityLabel={`${label}, ${star} of 5`} accessibilityState={{ selected: rating[key] === star }}><Star size={21} color={on ? colors.text : colors.disabled} fill={on ? colors.text : 'transparent'} /></TouchableOpacity>;
            })}
          </View>
        </View>
      ))}
      <TouchableOpacity style={[styles.button, !ready && styles.off]} onPress={() => onSave(rating as Rating)} disabled={!ready} accessibilityRole="button"><Text style={styles.buttonText}>{saving ? 'Saving' : initial ? 'Save changes' : 'Submit rating'}</Text></TouchableOpacity>
    </BottomSheet>
  );
}

const sheet = createThemedStyles(colors => ({
  sheet: { paddingTop: 20, paddingHorizontal: 20, gap: 14 },
  title: { fontSize: 16, fontWeight: '800', color: colors.text },
  text: { fontSize: 11, color: colors.muted, lineHeight: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  names: { flex: 1 },
  label: { fontSize: 13, fontWeight: '800', color: colors.text },
  stars: { flexDirection: 'row' },
  star: { paddingHorizontal: 4, paddingVertical: 8 },
  button: { height: 48, borderRadius: 12, backgroundColor: colors.solid, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.4 },
  buttonText: { fontSize: 14, fontWeight: '800', color: colors.onSolid }
}));