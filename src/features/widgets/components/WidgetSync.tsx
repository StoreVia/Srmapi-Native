import { useEffect } from 'react';
import { session } from '@/portal/client';
import { useSaved } from '@/records/records';
import { useStore } from '@/shared/lib/store';
import { usePreferences } from '@/storage/preferences';
import { widgetContent } from '../lib/content';
import { widgets } from '../lib/native';

export function WidgetSync() {
  const { account } = useStore(session.state);
  const { theme } = usePreferences();
  const { value: schedule, savedAt: scheduleAt } = useSaved('schedule');
  const { value: attendance, savedAt: attendanceAt } = useSaved('attendance');

  useEffect(() => {
    if (!account) widgets?.clear();
    else widgets?.save(JSON.stringify(widgetContent(theme, { value: schedule, savedAt: scheduleAt }, { value: attendance, savedAt: attendanceAt })));
  }, [account, theme, schedule, scheduleAt, attendance, attendanceAt]);

  return null;
}