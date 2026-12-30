import { useCallback, useEffect, useRef, useState } from 'react';
import { ServerError } from '@/server/errors';
import { faculty, type Directory, type FacultySort, type Person } from '@/server/faculty';

interface People {
  items: Person[];
  nextPage: number | null;
  loading: boolean;
  error: Error | null;
}

const START: People = { items: [], nextPage: null, loading: true, error: null };

export function usePeople(type: Directory, search: string, sort: FacultySort) {
  const [people, setPeople] = useState(START);
  const latest = useRef(0);

  const load = useCallback(async (page: number) => {
    const turn = ++latest.current;
    setPeople(current => page === 1 ? START : { ...current, loading: true, error: null });
    try {
      const { items, nextPage } = await faculty.list(type, search, sort, page);
      if (turn !== latest.current) return;
      setPeople(current => {
        const known = page === 1 ? [] : current.items;
        const seen = new Set(known.map(({ _id }) => _id));
        return { items: [...known, ...items.filter(({ _id }) => !seen.has(_id))], nextPage, loading: false, error: null };
      });
    } catch (error) {
      if (turn === latest.current) setPeople(current => ({ ...current, loading: false, error: error instanceof ServerError ? error : new ServerError('down') }));
    }
  }, [type, search, sort]);

  useEffect(() => {
    const turn = latest;
    const timer = setTimeout(() => void load(1), 0);
    return () => {
      clearTimeout(timer);
      turn.current++;
    };
  }, [load]);

  const { nextPage, loading, error, items } = people;
  return {
    ...people,
    reload: () => void load(error && nextPage && items.length ? nextPage : 1),
    more: () => {
      if (nextPage && !loading && !error) void load(nextPage);
    },
    change: (person: Person) => setPeople(current => ({ ...current, items: current.items.map(item => item._id === person._id ? person : item) }))
  };
}