import { isNewer, newerReleases } from '../versions';

const release = (version: string) => ({ version, notes: [`Changes in ${version}`] });

describe('app versions', () => {
  it('compares numbers and not text', () => {
    expect(isNewer('1.10.0', '1.9.0')).toBe(true);
    expect(isNewer('1.2', '1.1.9')).toBe(true);
    expect(isNewer('1.1.1', '1.1.1')).toBe(false);
    expect(isNewer('1.1', '1.1.0')).toBe(false);
    expect(isNewer('1.1.0', '1.1.1')).toBe(false);
  });

  it('lists every version after the installed one, newest first', () => {
    expect(newerReleases([release('1.1.1'), release('1.2.0'), release('1.10.0')], '1.1.1').map(({ version }) => version)).toEqual(['1.10.0', '1.2.0']);
  });

  it('ignores answers it does not know', () => {
    expect(newerReleases(null, '1.1.1')).toEqual([]);
    expect(newerReleases([{ version: '9' }, null, { version: '2.0.0', notes: 'x' }], '1.1.1')).toEqual([]);
  });
});