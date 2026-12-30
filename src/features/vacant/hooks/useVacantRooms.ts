import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { PortalError } from '@/portal/http/errors';
import { ServerError } from '@/server/errors';
import { loadVacantRooms, type VacantRooms } from '@/server/vacant';
import { track } from '@/shared/lib/analytics';
import { currentChoice, type Choice } from '../lib/rooms';

interface View {
  agreed: boolean;
  loading: boolean;
  data: VacantRooms | null;
  choice: Choice;
  error: Error | null;
}

const START: View = { agreed: false, loading: false, data: null, choice: { block: '', day: '', slot: '' }, error: null };

export function useVacantRooms() {
  const [view, setView] = useState(START);
  const latest = useRef(0);

  useFocusEffect(useCallback(() => () => {
    latest.current++;
    setView(START);
  }, []));

  const start = async () => {
    const turn = ++latest.current;
    setView({ ...START, agreed: true, loading: true });
    try {
      const data = await loadVacantRooms();
      track('vacant_open', { result: 'ok' });
      if (turn === latest.current) setView({ agreed: true, loading: false, data, choice: currentChoice(data, new Date()), error: null });
    } catch (error) {
      const known = error instanceof ServerError || error instanceof PortalError ? error : new ServerError('down');
      track('vacant_open', { result: known.kind });
      if (turn === latest.current) setView({ ...START, agreed: true, error: known });
    }
  };

  const choose = (change: Partial<Choice>) => setView(current => ({ ...current, choice: { ...current.choice, ...change } }));

  return { ...view, start, choose };
}