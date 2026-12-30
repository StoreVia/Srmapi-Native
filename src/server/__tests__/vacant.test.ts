import { ServerError } from '../errors';
import { loadVacantRooms } from '../vacant';

jest.mock('@/portal/client', () => ({ session: {} }));
jest.mock('../call', () => ({ callServer: jest.fn() }));

const ANSWER = { success: true, rooms: { C: { Monday: { '09:00-09:50': { '2th': ['201'] } } } }, types: { 201: 'large' } };

describe('vacant rooms', () => {
  it('sends only the college session', async () => {
    const call = jest.fn(async (): Promise<unknown> => ANSWER);
    await expect(loadVacantRooms(call, { sessionId: async () => 'good' })).resolves.toEqual({ rooms: ANSWER.rooms, types: ANSWER.types });
    expect(call).toHaveBeenCalledWith('app/vacant', expect.objectContaining({ method: 'POST', body: { sessionId: 'good' } }));
  });

  it('signs in to the college again once when its session has ended', async () => {
    const call = jest.fn(async (): Promise<unknown> => ANSWER).mockRejectedValueOnce(new ServerError('session'));
    const sessionId = jest.fn(async (stale?: string) => stale ? 'fresh' : 'ended');
    await loadVacantRooms(call, { sessionId });
    expect(sessionId).toHaveBeenLastCalledWith('ended');
    call.mockRejectedValue(new ServerError('session'));
    await expect(loadVacantRooms(call, { sessionId })).rejects.toMatchObject({ kind: 'session' });
    expect(call).toHaveBeenCalledTimes(4);
  });

  it('passes on a changed password and a broken answer', async () => {
    const call = jest.fn(async (): Promise<unknown> => ({ success: true }));
    await expect(loadVacantRooms(call, { sessionId: async () => Promise.reject(Object.assign(new Error('rejected'), { kind: 'credentials' })) })).rejects.toMatchObject({ kind: 'credentials' });
    expect(call).not.toHaveBeenCalled();
    await expect(loadVacantRooms(call, { sessionId: async () => 'good' })).rejects.toMatchObject({ kind: 'down' });
  });
});