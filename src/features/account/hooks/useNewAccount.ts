import { useCallback, useEffect, useRef, useState } from 'react';
import { session } from '@/portal/client';
import { toPortalError } from '@/portal/http/errors';
import { MAX_SAVED_ACCOUNTS } from '@/shared/config/app';
import { toast } from '@/shared/ui/toast';
import { getSavedAccounts, sameAccount, saveAccount } from '@/storage/vault';

export interface NewAccount {
  username: string;
  password: string;
  busy: boolean;
  error: string;
  setUsername: (text: string) => void;
  setPassword: (text: string) => void;
  save: () => Promise<void>;
}

function findProblem(username: string, password: string): string {
  const accounts = getSavedAccounts();
  if (!username || !password) return 'Enter the registration number and password.';
  if (accounts.some(item => sameAccount(item.username, username))) return 'That account is already saved.';
  if (accounts.length >= MAX_SAVED_ACCOUNTS) return `You can save ${MAX_SAVED_ACCOUNTS} accounts. Remove one first.`;
  return '';
}

export function useNewAccount(open: boolean, onAdded: () => void): NewAccount {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const attempt = useRef(0);

  const reset = useCallback(() => {
    attempt.current++;
    setUsername('');
    setPassword('');
    setBusy(false);
    setError('');
  }, []);

  useEffect(() => open ? reset : undefined, [open, reset]);

  const save = async () => {
    if (busy) return;
    const problem = findProblem(username, password);
    setError(problem);
    if (problem) return;
    const current = ++attempt.current;
    setBusy(true);
    try {
      await session.verify({ username, password });
      if (current !== attempt.current) return;
      saveAccount({ username, password });
      toast.success(`${username} is saved. You can switch to it any time.`);
      onAdded();
    } catch (failure) {
      if (current !== attempt.current) return;
      setError(toPortalError(failure).message);
      setBusy(false);
    }
  };

  return { username, password, busy, error, setUsername, setPassword, save };
}