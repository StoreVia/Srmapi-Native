import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { PortalError } from '@/portal/http/errors';
import { useRecord } from '@/records/records';
import { comparison, type Scope, type Statistics } from '@/server/comparison';
import { ServerError } from '@/server/errors';
import { track } from '@/shared/lib/analytics';
import { describePortalMarks, describeServerMarks } from '../lib/changes';

interface View {
  agreed: boolean;
  loading: boolean;
  data: Statistics | null;
  scope: Scope;
  error: Error | null;
}

const START: View = { agreed: false, loading: false, data: null, scope: { scope: 'campus' }, error: null };

export function useComparison() {
  const [view, setView] = useState(START);
  const latest = useRef(0);
  const readAt = useRef(0);
  const updating = useRef<Promise<void> | null>(null);
  const updated = useRef('');
  const { agreed, loading, data, scope, error } = view;
  const { value: marks, savedAt } = useRecord('marks', '', agreed);

  useFocusEffect(useCallback(() => () => {
    latest.current++;
    updated.current = '';
    comparison.close();
    setView(START);
  }, []));

  useEffect(() => {
    if (!data || loading || error || !marks?.length || savedAt < readAt.current || updating.current) return;
    const current = describePortalMarks(marks);
    if (current === updated.current || current === describeServerMarks(data.myMarks)) return;

    const turn = latest.current;
    readAt.current = Date.now();
    const task = comparison.update();
    updating.current = task.catch(() => undefined).finally(() => { updating.current = null; });
    task.then(() => turn === latest.current ? comparison.load(scope) : null).then(fresh => {
      if (!fresh || turn !== latest.current) return;
      updated.current = current;
      setView(view => ({ ...view, data: fresh }));
    }).catch(() => undefined);
  }, [data, loading, error, marks, savedAt, scope]);

  const run = async (next: Scope, fresh: boolean) => {
    const turn = ++latest.current;
    setView(current => ({ ...current, agreed: true, loading: true, scope: next, error: null }));
    try {
      await updating.current;
      if (turn !== latest.current) return;
      if (fresh) {
        readAt.current = Date.now();
        await comparison.open();
      }
      if (turn !== latest.current) return;
      const loaded = await comparison.load(next);
      if (turn === latest.current) setView(current => ({ ...current, data: loaded, loading: false }));
      if (fresh) track('compare_open', { result: 'ok' });
    } catch (failure) {
      if (turn !== latest.current) return;
      const known = failure instanceof ServerError || failure instanceof PortalError ? failure : new ServerError('down');
      track('compare_open', { result: known.kind });
      comparison.close();
      setView(current => ({ ...current, loading: false, error: known }));
    }
  };

  return { ...view, start: () => run(scope, true), choose: (next: Scope) => run(next, !!error) };
}