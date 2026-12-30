import { session } from '@/portal/client';
import { callServer, type CallServer } from './call';
import { ServerError } from './errors';
import { withSession, type SessionSource } from './session';

export interface VacantRooms {
  rooms: Record<string, Record<string, Record<string, Record<string, string[]>>>>;
  types: Record<string, string>;
}

const OPEN_TIMEOUT = 60000;

function isVacantRooms(value: unknown): value is VacantRooms {
  const { rooms, types } = (value ?? {}) as Partial<VacantRooms>;
  return !!rooms && typeof rooms === 'object' && !!types && typeof types === 'object';
}

export async function loadVacantRooms(call: CallServer = callServer, source: SessionSource = session): Promise<VacantRooms> {
  const answer = await withSession(source, sessionId => call('app/vacant', { method: 'POST', body: { sessionId }, timeout: OPEN_TIMEOUT }));
  if (!isVacantRooms(answer)) throw new ServerError('down');
  return { rooms: answer.rooms, types: answer.types };
}