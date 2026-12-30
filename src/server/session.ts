import type { Session } from '@/portal/auth/session';
import { ServerError } from './errors';

export type SessionSource = Pick<Session, 'sessionId'>;

export async function withSession<T>(session: SessionSource, send: (sessionId: string) => Promise<T>, wanted: () => boolean = () => true): Promise<T> {
  const current = await session.sessionId();
  try {
    return await send(current);
  } catch (error) {
    if (!(error instanceof ServerError) || error.kind !== 'session' || !wanted()) throw error;
    return send(await session.sessionId(current));
  }
}