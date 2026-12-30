import type { CallServer } from './call';
import { ServerError } from './errors';
import { withSession, type SessionSource } from './session';

export interface Access {
  open: () => Promise<void>;
  update: () => Promise<void>;
  run: <T>(send: (token: string) => Promise<T>) => Promise<T>;
  close: () => void;
}

const OPEN_TIMEOUT = 60000;

export function createAccess(path: string, call: CallServer, session: SessionSource): Access {
  let token: string | null = null;
  let visit = 0;

  function discard(used: string): void {
    call(path, { method: 'DELETE', token: used }).catch(() => undefined);
  }

  function close(): void {
    visit++;
    if (token) discard(token);
    token = null;
  }

  async function request(sessionId: string, update: boolean): Promise<string> {
    const { accessToken } = await call(path, { method: 'POST', body: { sessionId, ...(update ? { update } : {}) }, timeout: OPEN_TIMEOUT }) as { accessToken?: unknown };
    if (typeof accessToken !== 'string' || !accessToken) throw new ServerError('down');
    return accessToken;
  }

  async function renew(update: boolean): Promise<void> {
    const started = visit;
    const issued = await withSession(session, sessionId => request(sessionId, update), () => started === visit);
    if (started !== visit) {
      discard(issued);
      return;
    }
    if (token) discard(token);
    token = issued;
  }

  function open(): Promise<void> {
    close();
    return renew(false);
  }

  async function run<T>(send: (token: string) => Promise<T>): Promise<T> {
    if (!token) throw new ServerError('token');
    const started = visit;
    const used = token;
    try {
      return await send(used);
    } catch (error) {
      if (!(error instanceof ServerError) || error.kind !== 'token' || started !== visit) throw error;
      if (token === used) await renew(true);
      if (!token || started !== visit) throw error;
      return send(token);
    }
  }

  return { open, update: () => renew(true), run, close };
}