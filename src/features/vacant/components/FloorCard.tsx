import { View } from 'react-native';
import { createThemedStyles, useStyles } from '@/shared/theme/styles';
import { Text } from '@/shared/ui/Text';
import type { Floor } from '../lib/rooms';

export function FloorCard({ floor }: { floor: Floor }) {
  const styles = useStyles(sheet);
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text style={styles.title} accessibilityRole="header">{floor.title}</Text>
        <Text style={styles.count}>{floor.rooms.length} free</Text>
      </View>
      <View style={styles.rooms}>
        {floor.rooms.map(({ name, type }) => (
          <View key={name} style={styles.room} accessible>
            <Text style={styles.name}>{name}</Text>
            {type ? <Text style={styles.type}>{type}</Text> : null}
          </View>
        ))}
      </View>
    </View>
  );
}

const sheet = createThemedStyles(colors => ({
  card: { backgroundColor: colors.card, borderRadius: 15, borderWidth: 1, borderColor: colors.line, padding: 14, gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 14, fontWeight: '800', color: colors.text },
  count: { fontSize: 11, fontWeight: '700', color: colors.faint },
  rooms: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  room: { flexGrow: 1, flexBasis: '28%', maxWidth: '32%', minHeight: 48, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.soft, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 4 },
  name: { fontSize: 13, fontWeight: '800', color: colors.text },
  type: { fontSize: 10, fontWeight: '600', color: colors.muted, textTransform: 'capitalize' }
}));