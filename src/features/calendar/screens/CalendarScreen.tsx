import { useState } from 'react';
import { RefreshControl, ScrollView, TouchableOpacity, View } from 'react-native';
import { describeAge, formatRange } from '@/shared/lib/dates';
import type { ColorName } from '@/shared/theme/colors';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Chips } from '@/shared/ui/Chips';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { Text } from '@/shared/ui/Text';
import { useCalendar } from '../hooks/useCalendar';
import { currentTerm, eventStatus, yearLabel, type CalendarEvent, type EventStatus, type Term } from '../lib/calendar';

const OPTIONS: { value: Term; label: string }[] = [{ value: 'odd', label: 'Odd semester' }, { value: 'even', label: 'Even semester' }, { value: 'summer', label: 'Summer term' }];
const LOOKS: Record<EventStatus, { label: string; border: ColorName; color: ColorName }> = {
  completed: { label: 'Completed', border: 'line', color: 'faint' },
  ongoing: { label: 'Ongoing', border: 'success', color: 'successText' },
  upcoming: { label: 'Upcoming', border: 'warningLine', color: 'onAmberTone' }
};

function EventCard({ event }: { event: CalendarEvent }) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const status = eventStatus(event);
  const look = LOOKS[status];
  return (
    <View style={[styles.card, { borderColor: colors[look.border] }]}>
      <Text style={[styles.title, status === 'completed' && styles.faded]}>{event.title}</Text>
      <Text style={styles.date}>{formatRange(event)} | {event.day}</Text>
      <Text style={[styles.status, { color: colors[look.color] }]}>{look.label}</Text>
    </View>
  );
}

function EventList({ title, events, showPast }: { title: string; events: CalendarEvent[]; showPast: boolean }) {
  const styles = useStyles(sheet);
  const shown = showPast ? events : events.filter(event => eventStatus(event) !== 'completed');
  if (!events.length) return null;
  return (
    <>
      <Text style={styles.section}>{title}</Text>
      {shown.length ? shown.map(event => <EventCard key={`${event.title}-${event.start.getTime()}`} event={event} />) : <Text style={styles.empty}>All of these are over.</Text>}
    </>
  );
}

export function CalendarScreen() {
  const styles = useStyles(sheet);
  const { calendar, savedAt, loading, failed, refresh } = useCalendar();
  const [chosen, setChosen] = useState<Term | null>(null);
  const [showPast, setShowPast] = useState(false);
  const term = chosen ?? currentTerm(calendar);
  const { events, holidays } = calendar.terms[term];

  return (
    <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} />}>
      <ScreenHeader title="Academic Calendar" subtitle={`${yearLabel(calendar)}${savedAt ? `. ${describeAge(savedAt)}` : ''}`} loading={loading} onReload={refresh} />
      {failed ? <Text style={styles.empty}>Could not check for changes. Showing the last saved calendar.</Text> : null}
      <Chips options={OPTIONS} selected={term} onSelect={setChosen} />
      {events.length || holidays.length ? <TouchableOpacity onPress={() => setShowPast(!showPast)} hitSlop={8} accessibilityRole="button"><Text style={styles.toggle}>{showPast ? 'Hide completed dates' : 'Show completed dates'}</Text></TouchableOpacity> : <Text style={styles.empty}>The academic calendar lists no dates for this term.</Text>}
      <EventList title="Schedule" events={events} showPast={showPast} />
      <EventList title="Holidays" events={holidays} showPast={showPast} />
      <Text style={styles.section}>Notes</Text>
      {calendar.notes.map(note => <Text key={note} style={styles.note}>{note}</Text>)}
    </ScrollView>
  );
}

const sheet = createThemedStyles(colors => ({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 10 },
  toggle: { fontSize: 12, fontWeight: '700', color: colors.text },
  section: { fontSize: 13, fontWeight: '800', color: colors.muted, marginTop: 8 },
  card: { backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, padding: 14 },
  title: { fontSize: 13, fontWeight: '700', color: colors.text, lineHeight: 18 },
  faded: { color: colors.faint },
  date: { fontSize: 12, color: colors.muted, marginTop: 4 },
  status: { fontSize: 11, fontWeight: '800', marginTop: 4 },
  empty: { fontSize: 13, color: colors.muted },
  note: { fontSize: 12, color: colors.muted, lineHeight: 18 }
}));