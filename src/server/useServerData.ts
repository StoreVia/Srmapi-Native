import { useEffect, useState } from 'react';
import { ServerError } from './errors';

interface Result<T> {
  key: string;
  attempt: number;
  value?: T;
  error?: ServerError;
}

export function useServerData<T>(key: string, load: () => Promise<T>): { value?: T; error: ServerError | null; loading: boolean; reload: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);

  useEffect(() => {
    if (!key) return;
    let active = true;
    const finish = (part: Pick<Result<T>, 'value' | 'error'>) => {
      if (active) setResult({ key, attempt, ...part });
    };
    load().then(value => finish({ value })).catch((error: unknown) => finish({ error: error instanceof ServerError ? error : new ServerError('down') }));
    return () => { active = false; };
  }, [key, attempt, load]);

  const current = result?.key === key && result.attempt === attempt ? result : null;
  return { value: current?.value, error: current?.error ?? null, loading: !!key && !current, reload: () => setAttempt(value => value + 1) };
}