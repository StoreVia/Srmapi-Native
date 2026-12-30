import { startRoute } from '../startRoute';

const mockPreferences = { startPage: 'last', lastPage: 'marks', navigationChosen: false, themeChosen: false };

jest.mock('@/storage/preferences', () => ({ getPreferences: () => mockPreferences }));

describe('first page of the app', () => {
  it('asks for the navigation until it was chosen once', () => {
    mockPreferences.navigationChosen = false;
    expect(startRoute(false, 0)).toBe('/landing');
    expect(startRoute(false, 1)).toBe('/navigation');
    expect(startRoute(true, 1)).toBe('/navigation');
  });

  it('asks for the theme once, also in an installed app', () => {
    Object.assign(mockPreferences, { navigationChosen: true, themeChosen: false });
    expect(startRoute(false, 0)).toBe('/landing');
    expect(startRoute(false, 1)).toBe('/theme');
    expect(startRoute(true, 1)).toBe('/theme');
  });

  it('opens as usual afterwards', () => {
    Object.assign(mockPreferences, { navigationChosen: true, themeChosen: true });
    expect(startRoute(false, 0)).toBe('/landing');
    expect(startRoute(false, 1)).toBe('/login');
    expect(startRoute(true, 1)).toBe('/marks');
  });

  it('finds pages that moved into the marks page', () => {
    mockPreferences.lastPage = 'past-internals';
    expect(startRoute(true, 1)).toBe('/marks');
    mockPreferences.lastPage = 'unknown';
    expect(startRoute(true, 1)).toBe('/attendance');
  });
});