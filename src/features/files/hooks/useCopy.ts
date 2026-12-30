import { useEffect, useState } from 'react';
import type { SharedFile } from '@/server/files';
import { fetchCopy } from '../lib/downloads';

interface Result {
  attempt: number;
  uri?: string;
  error?: Error;
}

export function useCopy(file: SharedFile, wanted: boolean): { uri: string; error: Error | null; retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!wanted) return;
    let active = true;
    const finish = (part: Pick<Result, 'uri' | 'error'>) => {
      if (active) setResult({ attempt, ...part });
    };
    fetchCopy(file).then(uri => finish({ uri })).catch((error: Error) => finish({ error }));
    return () => { active = false; };
  }, [file, wanted, attempt]);

  const current = result?.attempt === attempt ? result : null;
  return { uri: current?.uri ?? '', error: current?.error ?? null, retry: () => setAttempt(value => value + 1) };
}