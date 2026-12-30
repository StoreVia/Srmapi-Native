import type { ServerRequest } from '../call';
import { createComparison } from '../comparison';
import { ServerError } from '../errors';

jest.mock('@/portal/client', () => ({ session: {} }));
jest.mock('../call', () => ({ callServer: jest.fn() }));

const STATISTICS = { stats: { studentCount: 2, reportingStudents: 1, subjects: [] }, sections: [], myMarks: [], mySubjectCodes: [], comparisonSections: [] };

function setup() {
  let issued = 0;
  const live = new Set<string>();
  const call = jest.fn(async (path: string, { method, token, body }: ServerRequest = {}): Promise<unknown> => {
    if (method === 'DELETE') {
      live.delete(token ?? '');
      return { success: true };
    }
    if (path.endsWith('/session')) {
      if ((body as { sessionId: string }).sessionId === 'ended') throw new ServerError('session');
      const accessToken = `token-${++issued}`;
      live.add(accessToken);
      return { success: true, accessToken };
    }
    if (!live.has(token ?? '')) throw new ServerError('token');
    return { success: true, statistics: STATISTICS };
  });
  const sessionId = jest.fn(async (stale?: string): Promise<string> => stale ? 'fresh' : 'good');
  return { call, live, sessionId, comparison: createComparison({ call, session: { sessionId } }) };
}

describe('comparison access', () => {
  it('sends only the college session and deletes the token on leaving', async () => {
    const { call, live, comparison } = setup();
    await comparison.open();
    expect(call.mock.calls[0][1]?.body).toEqual({ sessionId: 'good' });
    await expect(comparison.load({ scope: 'campus' })).resolves.toEqual(STATISTICS);
    expect(live.size).toBe(1);
    comparison.close();
    expect(live.size).toBe(0);
    await expect(comparison.load({ scope: 'campus' })).rejects.toMatchObject({ kind: 'token' });
  });

  it('signs in to the college again once when its session has ended', async () => {
    const { sessionId, live, comparison } = setup();
    sessionId.mockResolvedValueOnce('ended');
    await comparison.open();
    expect(sessionId).toHaveBeenLastCalledWith('ended');
    expect(live.size).toBe(1);
    sessionId.mockResolvedValue('ended');
    await expect(comparison.open()).rejects.toMatchObject({ kind: 'session' });
    expect(live.size).toBe(0);
  });

  it('asks for a new token once when the old one ran out', async () => {
    const { live, comparison } = setup();
    await comparison.open();
    live.clear();
    await expect(comparison.load({ scope: 'campus' })).resolves.toEqual(STATISTICS);
    expect([...live]).toEqual(['token-2']);
  });

  it('deletes a token that arrives after the page was closed', async () => {
    const { live, comparison } = setup();
    const opening = comparison.open();
    comparison.close();
    await opening;
    expect(live.size).toBe(0);
  });

  it('updates the marks with a new token and keeps the old one when that fails', async () => {
    const { call, live, sessionId, comparison } = setup();
    await comparison.open();
    await comparison.update();
    expect(call.mock.calls[1][1]?.body).toEqual({ sessionId: 'good', update: true });
    expect([...live]).toEqual(['token-2']);
    sessionId.mockResolvedValue('ended');
    await expect(comparison.update()).rejects.toMatchObject({ kind: 'session' });
    await expect(comparison.load({ scope: 'campus' })).resolves.toEqual(STATISTICS);
  });

  it('passes on a changed password', async () => {
    const { call, sessionId, comparison } = setup();
    sessionId.mockRejectedValue(Object.assign(new Error('rejected'), { kind: 'credentials' }));
    await expect(comparison.open()).rejects.toMatchObject({ kind: 'credentials' });
    expect(call).not.toHaveBeenCalled();
  });
});