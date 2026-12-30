import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';
import { useSaved } from '@/records/records';
import { faculty, type Directory, type FacultySort, type Person } from '@/server/faculty';
import { useServerData } from '@/server/useServerData';
import { useDelayed } from '@/shared/lib/useDelayed';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Chips } from '@/shared/ui/Chips';
import { RecordNote } from '@/shared/ui/RecordNote';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { SearchField } from '@/shared/ui/SearchField';
import { Text } from '@/shared/ui/Text';
import { usePeople } from '../hooks/usePeople';
import { ownFaculty, SORTS } from '../lib/people';
import { PersonCard } from './PersonCard';
import { PersonProfile } from './PersonProfile';

const TYPES: { value: Directory; label: string }[] = [{ value: 'faculty', label: 'Faculty' }, { value: 'staff', label: 'Staff' }];
const SEARCH_DELAY = 400;

export function PeopleList() {
  const styles = useStyles(sheet);
  const colors = useColors();
  const [type, setType] = useState<Directory>('faculty');
  const [sort, setSort] = useState<FacultySort>('comments');
  const [search, setSearch] = useState('');
  const [opened, setOpened] = useState<Person | null>(null);
  const [changed, setChanged] = useState<Record<string, Person>>({});
  const words = useDelayed(search.trim(), SEARCH_DELAY);
  const { items, loading, error, reload, more, change } = usePeople(type, words, sort);
  const { value: schedule } = useSaved('schedule');
  const names = ownFaculty(schedule?.subjects ?? []).join('\n');
  const { value: matched } = useServerData(names && `own/${names}`, useCallback(() => faculty.match(names.split('\n')), [names]));
  const own = type === 'faculty' && !search.trim() ? matched ?? [] : [];
  const close = useCallback(() => setOpened(null), []);
  const update = (person: Person) => {
    setOpened(person);
    setChanged(current => ({ ...current, [person._id]: person }));
    change(person);
  };

  return (
    <View style={styles.fill}>
      <FlatList
        style={opened && styles.hidden}
        data={items}
        keyExtractor={item => item._id}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        onEndReached={more}
        onEndReachedThreshold={0.6}
        ListHeaderComponent={(
          <View style={styles.top}>
            <ScreenHeader title="Faculty" loading={loading} onReload={reload} />
            <Chips options={TYPES} selected={type} onSelect={value => { setType(value); setSearch(''); }} />
            <SearchField value={search} onChange={setSearch} placeholder={type === 'faculty' ? 'Name or department' : 'Staff name or department'} />
            {own.length ? (
              <>
                <Text style={styles.title}>Your faculty</Text>
                <FlatList horizontal data={own} keyExtractor={item => item._id} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} renderItem={({ item }) => <PersonCard person={changed[item._id] ?? item} onOpen={() => setOpened(changed[item._id] ?? item)} narrow />} />
              </>
            ) : null}
            {type === 'faculty' ? <Chips options={SORTS} selected={sort} onSelect={setSort} /> : null}
            {items.length ? null : <RecordNote empty loading={loading} error={error} emptyText={words ? 'Nobody matches your search.' : 'Nobody is listed yet.'} onRetry={reload} />}
          </View>
        )}
        ListFooterComponent={items.length ? <>{error ? <RecordNote empty loading={loading} error={error} emptyText="" onRetry={reload} /> : null}{loading ? <ActivityIndicator color={colors.text} /> : null}</> : undefined}
        renderItem={({ item }) => <PersonCard person={item} onOpen={type === 'faculty' ? () => setOpened(item) : undefined} />}
      />
      {opened ? <PersonProfile key={opened._id} person={opened} onBack={close} onChange={update} /> : null}
    </View>
  );
}

const sheet = createThemedStyles(colors => ({
  fill: { flex: 1 },
  hidden: { display: 'none' },
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 10 },
  top: { gap: 12, marginBottom: 2 },
  title: { fontSize: 13, fontWeight: '800', color: colors.muted },
  row: { gap: 10 }
}));