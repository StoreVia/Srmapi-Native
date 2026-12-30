import { ActivityIndicator, ScrollView, View } from 'react-native';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Chips } from '@/shared/ui/Chips';
import { DoorOpen } from '@/shared/ui/icons';
import { RecordNote } from '@/shared/ui/RecordNote';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { ServerConsent } from '@/shared/ui/ServerConsent';
import { Text } from '@/shared/ui/Text';
import { FloorCard } from '../components/FloorCard';
import { useVacantRooms } from '../hooks/useVacantRooms';
import { freeFloors, isNow, slotLabel } from '../lib/rooms';

const POINTS = [
  'It reads your profile and timetable from the college site with your current session. Your password is not sent.',
  'It saves your timetable without your name or registration number, because free rooms are worked out from the timetables students share. It also saves your registration number and when you used this page.'
];

const options = (values: object | undefined, label: (value: string) => string) => Object.keys(values ?? {}).map(value => ({ value, label: label(value) }));

export function VacantScreen() {
  const styles = useStyles(sheet);
  const colors = useColors();
  const { agreed, loading, data, choice, error, start, choose } = useVacantRooms();
  const blocks = options(data?.rooms, block => `${block} Block`);
  const floors = data ? freeFloors(data, choice) : [];
  const total = floors.reduce((sum, floor) => sum + floor.rooms.length, 0);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ScreenHeader title="Vacant Rooms" loading={loading} onReload={agreed ? start : undefined} />
      {agreed ? null : <ServerConsent icon={DoorOpen} points={POINTS} onContinue={start} />}
      {error ? <RecordNote empty loading={loading} error={error} emptyText="" onRetry={start} /> : null}
      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.text} />
          <Text style={styles.text}>Finding free rooms</Text>
        </View>
      ) : null}
      {data ? (
        <>
          {blocks.length > 1 ? <Chips options={blocks} selected={choice.block} onSelect={block => choose({ block })} /> : null}
          <Chips options={options(data.rooms[choice.block], day => day)} selected={choice.day} onSelect={day => choose({ day })} />
          <Chips options={options(data.rooms[choice.block]?.[choice.day], slotLabel)} selected={choice.slot} onSelect={slot => choose({ slot })} />
          <View style={styles.summary}>
            <Text style={styles.total}>{total} {total === 1 ? 'room' : 'rooms'} free{isNow(choice, new Date()) ? ' now' : ''}</Text>
            <Text style={styles.text}>{choice.block} Block, {choice.day}, {slotLabel(choice.slot)}. This is an estimate from shared timetables, so a room can still be in use.</Text>
          </View>
          {floors.map(floor => <FloorCard key={floor.title} floor={floor} />)}
          {total ? null : <Text style={styles.empty}>No free rooms at this time.</Text>}
        </>
      ) : null}
    </ScrollView>
  );
}

const sheet = createThemedStyles(colors => ({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  loading: { alignItems: 'center', gap: 12, paddingVertical: 48 },
  summary: { gap: 2 },
  total: { fontSize: 16, fontWeight: '800', color: colors.text },
  text: { fontSize: 12, color: colors.muted, lineHeight: 17 },
  empty: { paddingVertical: 32, textAlign: 'center', fontSize: 13, fontWeight: '700', color: colors.muted }
}));