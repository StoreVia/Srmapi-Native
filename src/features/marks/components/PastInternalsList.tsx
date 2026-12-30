import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, TouchableOpacity, View } from 'react-native';
import type { PastInternalRow } from '@/portal/types';
import { useRecord } from '@/records/records';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Chips } from '@/shared/ui/Chips';
import { RecordNote } from '@/shared/ui/RecordNote';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { Text } from '@/shared/ui/Text';
import { ChevronDown, ChevronUp } from '@/shared/ui/icons';

interface Group {
  id: string;
  code: string;
  description: string;
  obtained: number;
  max: number;
  rows: PastInternalRow[];
}

function groupRows(rows: PastInternalRow[]): Group[] {
  const groups = new Map<string, Group>();
  rows.forEach(row => {
    const id = `${row.semester}-${row.code}-${row.description}`;
    const group = groups.get(id) ?? { id, code: row.code, description: row.description, obtained: 0, max: 0, rows: [] };
    group.obtained += parseFloat(row.mark_obtained) || 0;
    group.max += parseFloat(row.max_mark) || 0;
    group.rows.push(row);
    groups.set(id, group);
  });
  return [...groups.values()];
}

export function PastInternalsList() {
  const styles = useStyles(sheet);
  const colors = useColors();
  const semesters = useRecord('pastSemesters');
  const [chosen, setChosen] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const options = semesters.value ?? [];
  const semester = chosen ?? options[0]?.id ?? '';
  const marks = useRecord('pastInternals', semester, !!semester);
  const groups = useMemo(() => groupRows(marks.value ?? []), [marks.value]);
  const loading = semesters.loading || marks.loading;
  const refresh = () => {
    void semesters.refresh();
    if (semester) void marks.refresh();
  };

  return (
    <FlatList
      data={groups}
      keyExtractor={item => item.id}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading && !!marks.value} onRefresh={refresh} />}
      ListHeaderComponent={(
        <View style={styles.top}>
          <ScreenHeader savedAt={marks.savedAt} loading={loading} onReload={refresh} />
          {options.length ? <Chips options={options.map(({ id, name }) => ({ value: id, label: name }))} selected={semester} onSelect={setChosen} /> : null}
          <RecordNote empty={!groups.length} loading={loading} error={semesters.error ?? marks.error} emptyText="No past internal marks for this semester." onRetry={refresh} />
        </View>
      )}
      renderItem={({ item }) => {
        const expanded = open === item.id;
        const Icon = expanded ? ChevronUp : ChevronDown;
        return (
          <View style={styles.card}>
            <TouchableOpacity style={styles.cardTop} onPress={() => setOpen(expanded ? null : item.id)} accessibilityRole="button" accessibilityState={{ expanded }}>
              <View style={styles.names}>
                <Text style={styles.code}>{item.code}</Text>
                <Text style={styles.name}>{item.description}</Text>
              </View>
              <Text style={styles.total}>{Number(item.obtained.toFixed(2))} / {Number(item.max.toFixed(2))}</Text>
              <Icon size={18} color={colors.muted} />
            </TouchableOpacity>
            {expanded ? <View style={styles.parts}>{item.rows.map((row, index) => <View key={index} style={styles.part}><Text style={styles.partName}>{row.component_type || 'Internal'}</Text><Text style={styles.partMark}>{row.mark_obtained} / {row.max_mark}</Text></View>)}</View> : null}
          </View>
        );
      }}
    />
  );
}

const sheet = createThemedStyles(colors => ({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  top: { gap: 12 },
  card: { backgroundColor: colors.card, borderRadius: 15, borderWidth: 1, borderColor: colors.line, padding: 16 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  names: { flex: 1 },
  code: { fontSize: 11, fontWeight: '800', color: colors.muted },
  name: { fontSize: 13, fontWeight: '700', color: colors.text, marginTop: 2 },
  total: { fontSize: 14, fontWeight: '900', color: colors.text },
  parts: { marginTop: 12, backgroundColor: colors.background, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  part: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  partName: { flex: 1, fontSize: 12, color: colors.muted, fontWeight: '600' },
  partMark: { fontSize: 12, color: colors.text, fontWeight: '700' }
}));