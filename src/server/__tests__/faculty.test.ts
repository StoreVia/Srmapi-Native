import type { ServerRequest } from '../call';
import { ServerError } from '../errors';
import { createFaculty } from '../faculty';

jest.mock('@/portal/client', () => ({ session: {} }));
jest.mock('@/storage/identity', () => ({ readIdentity: jest.fn() }));
jest.mock('../call', () => ({ callServer: jest.fn() }));

function setup(answer: (path: string, request: ServerRequest) => unknown) {
  const call = jest.fn(async (path: string, request: ServerRequest = {}): Promise<unknown> => ({ success: true, data: answer(path, request) }));
  const access = { open: jest.fn(), update: jest.fn(), close: jest.fn(), run: <T>(send: (token: string) => Promise<T>) => send('token') };
  return { call, faculty: createFaculty({ call, access, identify: async slug => ({ author: `author-${slug}`, voter: `voter-${slug}` }) }) };
}

const SAVED = { id: 'c1', pseudonym: 'Anonymous 1234', content: 'Clear lectures', createdAt: '2026-06-01T09:00:00.000Z' };

describe('faculty', () => {
  it('posts with an identity made for that faculty member only', async () => {
    const { call, faculty } = setup(() => SAVED);
    await expect(faculty.comment('first', 'Clear lectures')).resolves.toMatchObject({ id: 'c1', isMine: true, likes: 0 });
    await expect(faculty.comment('second', 'Agreed', 'c1')).resolves.toMatchObject({ isMine: false });
    expect(call.mock.calls[0]).toEqual(['faculty/first/comments', { method: 'POST', body: { content: 'Clear lectures' }, headers: { 'x-anonymous-author': 'author-first', 'x-anonymous-voter': 'voter-first' }, token: 'token' }]);
    expect(call.mock.calls[1][0]).toBe('faculty/second/comments/c1/replies');
    expect(call.mock.calls[1][1]?.headers).toMatchObject({ 'x-anonymous-author': 'author-second' });
  });

  it('votes on and reports comments and replies', async () => {
    const { call, faculty } = setup(() => undefined);
    await faculty.vote('one', 'c1', 'like');
    await faculty.report('one', 'r1', 'spam', 'c1');
    expect(call.mock.calls[0]).toMatchObject(['faculty/one/comments/c1/votes', { body: { targetType: 'comment', vote: 'like' } }]);
    expect(call.mock.calls[1]).toMatchObject(['faculty/one/comments/c1/reports', { body: { replyId: 'r1', reason: 'spam' } }]);
  });

  it('shows no classes when there is no timetable, and refuses broken answers', async () => {
    const { faculty } = setup(path => {
      if (path.includes('timetables')) throw new ServerError('missing');
      return {};
    });
    await expect(faculty.lectures('one')).resolves.toEqual({});
    await expect(faculty.list('faculty', '', 'comments', 1)).rejects.toMatchObject({ kind: 'down' });
    await expect(faculty.profile('one')).rejects.toMatchObject({ kind: 'down' });
  });
});