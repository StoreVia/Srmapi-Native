import { useCallback, useState } from 'react';
import { BackHandler, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { faculty, type Person, type Rating } from '@/server/faculty';
import { useServerData } from '@/server/useServerData';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Chips } from '@/shared/ui/Chips';
import { RecordNote } from '@/shared/ui/RecordNote';
import { Text } from '@/shared/ui/Text';
import { ArrowLeft, MapPin } from '@/shared/ui/icons';
import { AboutPerson } from './AboutPerson';
import { CommentThread } from './CommentThread';
import { PersonTimetable } from './PersonTimetable';
import { Portrait } from './Portrait';
import { RatingCard } from './RatingCard';

type Tab = 'reviews' | 'about' | 'timetable';

const TABS: { value: Tab; label: string }[] = [{ value: 'reviews', label: 'Reviews' }, { value: 'about', label: 'About' }, { value: 'timetable', label: 'Timetable' }];

export function PersonProfile({ person, onBack, onChange }: { person: Person; onBack: () => void; onChange: (person: Person) => void }) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const slug = person.slug ?? person._id;
  const [tab, setTab] = useState<Tab>('reviews');
  const [rated, setRated] = useState<Rating | null>(null);
  const { value, error, loading, reload } = useServerData(`profile/${slug}`, useCallback(() => faculty.profile(slug), [slug]));
  const details = [person.designation, person.departments?.join(', ')].filter(Boolean).join(' | ');

  useFocusEffect(useCallback(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => listener.remove();
  }, [onBack]));

  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.head}>
          <TouchableOpacity onPress={onBack} hitSlop={10} accessibilityRole="button" accessibilityLabel="Back"><ArrowLeft size={22} color={colors.text} /></TouchableOpacity>
          <Portrait url={person.imageUrl} name={person.name} large />
          <View style={styles.names}>
            <Text style={styles.name} accessibilityRole="header">{person.name}</Text>
            <Text style={styles.detail}>{details}</Text>
            {person.officeLocation ? <View style={styles.place}><MapPin size={12} color={colors.muted} /><Text style={styles.detail}>{person.officeLocation}</Text></View> : null}
          </View>
        </View>
        <Chips options={TABS} selected={tab} onSelect={setTab} />
        {tab === 'timetable' ? null : <RecordNote empty={!value} loading={loading} error={error} emptyText="" onRetry={reload} />}
        {value && tab === 'about' ? <AboutPerson person={value.person} /> : null}
        {value && tab === 'reviews' ? (
          <>
            <RatingCard person={person} rating={rated ?? value.rating} onRated={(next, rating) => { setRated(rating); onChange(next); }} />
            <View style={styles.card}>
              <Text style={styles.title}>Comments</Text>
              <CommentThread slug={slug} />
            </View>
          </>
        ) : null}
        {tab === 'timetable' ? <PersonTimetable slug={slug} /> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const sheet = createThemedStyles(colors => ({
  fill: { flex: 1 },
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  names: { flex: 1, gap: 3 },
  name: { fontSize: 16, fontWeight: '800', color: colors.text },
  detail: { flexShrink: 1, fontSize: 11, color: colors.muted, lineHeight: 15 },
  place: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  card: { backgroundColor: colors.card, borderRadius: 15, borderWidth: 1, borderColor: colors.line, padding: 16, gap: 12 },
  title: { fontSize: 14, fontWeight: '800', color: colors.text }
}));