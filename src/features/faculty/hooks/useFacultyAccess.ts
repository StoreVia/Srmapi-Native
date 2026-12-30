import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { PortalError } from '@/portal/http/errors';
import { ServerError } from '@/server/errors';
import { faculty } from '@/server/faculty';
import { track } from '@/shared/lib/analytics';

type Stage = 'ask' | 'opening' | 'open' | 'failed';

export function useFacultyAccess() {
  const [stage, setStage] = useState<Stage>('ask');
  const [error, setError] = useState<Error | null>(null);
  const latest = useRef(0);

  useFocusEffect(useCallback(() => () => {
    latest.current++;
    faculty.close();
    setStage('ask');
    setError(null);
  }, []));

  const start = async () => {
    const turn = ++latest.current;
    setStage('opening');
    setError(null);
    try {
      await faculty.open();
      track('faculty_open', { result: 'ok' });
      if (turn === latest.current) setStage('open');
    } catch (failure) {
      const known = failure instanceof ServerError || failure instanceof PortalError ? failure : new ServerError('down');
      track('faculty_open', { result: known.kind });
      if (turn !== latest.current) return;
      setError(known);
      setStage('failed');
    }
  };

  return { stage, error, start };
}