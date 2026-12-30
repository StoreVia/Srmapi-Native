import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { downloadJson } from '@/shared/lib/download';
import { readJson, writeJson } from '@/storage/files';
import bundled from '../data/academicCalendar.json';
import { isCalendar, readCalendar, type RawCalendar } from '../lib/calendar';

interface Copy {
  savedAt: number;
  calendar: RawCalendar;
}

const SOURCE = 'https://raw.githubusercontent.com/StoreVia/Srmap-Api/main/src/static/academic_calendar.json';
const FILE = 'calendar';

function savedCopy(): Copy {
  const saved = readJson<Copy>('document', [], FILE);
  return saved && isCalendar(saved.calendar) ? saved : { savedAt: 0, calendar: bundled };
}

export function useCalendar() {
  const [copy, setCopy] = useState(savedCopy);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const calendar = await downloadJson(SOURCE);
      if (!isCalendar(calendar)) throw new Error('Unknown calendar');
      const next = { savedAt: Date.now(), calendar };
      setCopy(next);
      setFailed(false);
      void writeJson('document', [], FILE, next);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  return { calendar: useMemo(() => readCalendar(copy.calendar), [copy]), savedAt: copy.savedAt, loading, failed, refresh };
}