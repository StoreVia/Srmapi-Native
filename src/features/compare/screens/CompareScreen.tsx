import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';
import type { Statistics } from '@/server/comparison';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Chips } from '@/shared/ui/Chips';
import { RecordNote } from '@/shared/ui/RecordNote';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { SearchField } from '@/shared/ui/SearchField';
import { ServerConsent } from '@/shared/ui/ServerConsent';
import { Text } from '@/shared/ui/Text';
import { UsersRound } from '@/shared/ui/icons';
import { ComparisonCard } from '../components/ComparisonCard';
import { SectionPicker } from '../components/SectionPicker';
import { useComparison } from '../hooks/useComparison';
import { sortSubjects } from '../lib/subjects';

const POINTS = [
  'It reads your profile, subjects and internal marks from the college site with your current session, and again if your marks change while this page is open. Your password is not sent.',
  'It saves your registration number, section and marks so your class can be compared. Others see only averages, highest and lowest marks, never names.',
  'Your access is deleted when you leave this page.'
];

type Mode = 'campus' | 'section' | 'sections';

function describe(data: Statistics): string {
  const group = data.comparisonSections.length ? `Section ${data.comparisonSections.join(', ')}` : 'Campus';
  return `${group}, semester ${data.semester}. ${data.stats.reportingStudents} of ${data.stats.studentCount} students have shared marks.`;
}

export function CompareScreen() {
  const styles = useStyles(sheet);
  const colors = useColors();
  const { agreed, loading, data, scope, error, start, choose } = useComparison();
  const [search, setSearch] = useState('');
  const [picking, setPicking] = useState(false);
  const own = data?.sections.find(({ section }) => section === data.section)?.section;
  const { rows, ownCount } = useMemo(() => {
    const sorted = data ? sortSubjects(data, search) : { own: [], others: [] };
    return { rows: [...sorted.own, ...sorted.others], ownCount: sorted.own.length };
  }, [data, search]);

  const modes: { value: Mode; label: string }[] = [{ value: 'campus', label: 'Campus' }, ...(own ? [{ value: 'section' as const, label: 'Your section' }] : []), ...(data?.sections.length ? [{ value: 'sections' as const, label: 'Choose sections' }] : [])];
  const chooseMode = (mode: Mode) => {
    if (mode === 'sections') setPicking(true);
    else if (mode === 'section' && own) void choose({ scope: 'section', section: own });
    else void choose({ scope: 'campus' });
  };

  return (
    <>
      <FlatList
        data={agreed && !loading && !error ? rows : []}
        keyExtractor={item => item.code}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={(
          <View style={styles.top}>
            <ScreenHeader title="Compare Internals" loading={loading} onReload={agreed ? start : undefined} />
            {agreed ? null : <ServerConsent icon={UsersRound} points={POINTS} onContinue={start} />}
            {error ? <RecordNote empty loading={loading} error={error} emptyText="" onRetry={start} /> : null}
            {loading ? (
              <View style={styles.loading}>
                <ActivityIndicator size="large" color={colors.text} />
                <Text style={styles.text}>{data ? 'Loading the comparison' : 'Getting your latest marks'}</Text>
              </View>
            ) : null}
            {data && !loading && !error ? (
              <>
                <Chips options={modes} selected={scope.scope} onSelect={chooseMode} />
                <Text style={styles.text}>{describe(data)}</Text>
                <SearchField value={search} onChange={setSearch} placeholder="Subject code or name" />
                {rows.length ? null : <Text style={styles.empty}>{search ? 'No subject matches your search.' : 'No internal marks are available for this comparison yet.'}</Text>}
              </>
            ) : null}
          </View>
        )}
        renderItem={({ item, index }) => (
          <View style={styles.item}>
            {index === 0 || index === ownCount ? <Text style={styles.section}>{index < ownCount ? 'Your subjects' : 'Other subjects'}</Text> : null}
            <ComparisonCard subject={item} />
          </View>
        )}
      />
      {picking && data ? <SectionPicker options={data.sections} initial={scope.scope === 'sections' ? scope.sections : own ? [own] : []} onClose={() => setPicking(false)} onCompare={sections => { setPicking(false); void choose({ scope: 'sections', sections }); }} /> : null}
    </>
  );
}

const sheet = createThemedStyles(colors => ({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  top: { gap: 12 },
  loading: { alignItems: 'center', gap: 12, paddingVertical: 48 },
  text: { fontSize: 12, color: colors.muted, lineHeight: 17 },
  empty: { paddingVertical: 32, textAlign: 'center', fontSize: 13, fontWeight: '700', color: colors.muted },
  item: { gap: 10 },
  section: { fontSize: 13, fontWeight: '800', color: colors.muted, marginTop: 4 }
}));