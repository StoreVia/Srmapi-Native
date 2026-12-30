import { useEffect } from 'react';
import { useGlobalSearchParams } from 'expo-router';
import { reload } from '@/records/records';

export function useWidgetRefresh(): void {
  const { refresh } = useGlobalSearchParams<{ refresh?: string }>();

  useEffect(() => {
    if (refresh) void reload('attendance', 'schedule');
  }, [refresh]);
}