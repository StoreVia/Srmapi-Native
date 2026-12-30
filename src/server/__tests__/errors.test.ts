import { readServerFailure } from '../errors';
import { readFiles } from '../files';

jest.mock('../call', () => ({ callServer: jest.fn() }));

describe('server answers', () => {
  it('names each failure', () => {
    expect(readServerFailure(401, { code: 'session' }).kind).toBe('session');
    expect(readServerFailure(503, { code: 'portal' }).kind).toBe('portal');
    expect(readServerFailure(400, { message: 'Choose a section.' })).toMatchObject({ kind: 'request' });
    expect(readServerFailure(502, null).kind).toBe('down');
    expect(readServerFailure(404, { message: 'x' }).kind).toBe('missing');
    expect(readServerFailure(409, {}).kind).toBe('commented');
  });

  it('keeps only files with a safe link', () => {
    expect(readFiles([{ id: '1', title: 'Paper', size: '1 MB', type: 'pdf', downloadUrl: 'https://example.test/a' }, { id: '2', title: 'Bad', downloadUrl: 'file:///a' }, null])).toEqual([{ id: '1', title: 'Paper', size: '1 MB', type: 'PDF', url: 'https://example.test/a' }]);
    expect(readFiles(undefined)).toEqual([]);
  });
});