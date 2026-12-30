import bundled from '../../data/academicCalendar.json';
import { currentTerm, eventStatus, isCalendar, readCalendar, yearLabel } from '../calendar';

describe('academic calendar', () => {
  it('accepts the calendar in the app', () => {
    expect(isCalendar(bundled)).toBe(true);
    expect(yearLabel(readCalendar(bundled))).toBe('AY 2026-27');
  });

  it('refuses anything else', () => {
    expect(isCalendar(null)).toBe(false);
    expect(isCalendar({ ...bundled, oddSemesterData: [], evenSemesterData: [] })).toBe(false);
    expect(isCalendar({ ...bundled, summerTermData: undefined })).toBe(false);
    expect(isCalendar({ ...bundled, evenSemesterData: [{ details: 'Exams', date: 'soon', day: 'Monday' }] })).toBe(false);
  });

  it('knows which dates are over', () => {
    const calendar = readCalendar({ ...bundled, oddSemesterData: [{ details: 'Exams', date: '01.12.2026 - 05.12.2026', day: 'Tuesday - Saturday' }], evenSemesterData: [{ details: 'Classes', date: '04.01.2027', day: 'Monday' }] });
    const [exams] = calendar.terms.odd.events;
    expect(eventStatus(exams, new Date(2026, 10, 30))).toBe('upcoming');
    expect(eventStatus(exams, new Date(2026, 11, 5, 20))).toBe('ongoing');
    expect(eventStatus(exams, new Date(2026, 11, 6))).toBe('completed');
    expect(currentTerm(calendar, new Date(2026, 11, 6))).toBe('even');
  });
});