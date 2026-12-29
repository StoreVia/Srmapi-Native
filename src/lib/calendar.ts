import calendar from '@/data/academic_calendar.json';
import { ALL_DAYS } from './attendanceSimulation';

export type Term = 'odd' | 'even' | 'summer';
export type EventStatus = 'completed' | 'ongoing' | 'upcoming';

export interface CalendarEvent {
  title: string;
  day: string;
  start: Date;
  end: Date;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function readDate(value: string): Date {
  const [day, month, year] = value.trim().split('.').map(Number);
  return new Date(year, month - 1, day);
}

function toEvents(items: { details?: string; occasion?: string; date: string; day: string }[]): CalendarEvent[] {
  return items.map(item => {
    const [start, end = start] = item.date.split(' - ').map(readDate);
    return { title: item.details ?? item.occasion ?? '', day: item.day, start, end };
  }).sort((a, b) => a.start.getTime() - b.start.getTime());
}

export const NOTES: string[] = calendar.importantNotes;
export const TERMS: Record<Term, { events: CalendarEvent[]; holidays: CalendarEvent[] }> = {
  odd: { events: toEvents(calendar.oddSemesterData), holidays: toEvents(calendar.oddSemesterHolidays) },
  even: { events: toEvents(calendar.evenSemesterData), holidays: toEvents(calendar.evenSemesterHolidays) },
  summer: { events: toEvents(calendar.summerTermData), holidays: [] }
};

export function eventStatus(event: CalendarEvent, now: Date = new Date()): EventStatus {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (event.end < today) return 'completed';
  return event.start <= today ? 'ongoing' : 'upcoming';
}

export function formatDay(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatRange(event: Pick<CalendarEvent, 'start' | 'end'>): string {
  return event.start.getTime() === event.end.getTime() ? formatDay(event.start) : `${formatDay(event.start)} to ${formatDay(event.end)}`;
}

export function currentTerm(now: Date = new Date()): Term {
  const order: Term[] = ['odd', 'even', 'summer'];
  return order.find(term => TERMS[term].events.some(event => eventStatus(event, now) !== 'completed')) ?? 'odd';
}

export function weekday(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  return ALL_DAYS[new Date(year, month - 1, day).getDay()].slice(0, 3);
}

export function formatShortDate(date: string): string {
  const [, month, day] = date.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]}`;
}

export function monthLabel(month: string): string {
  const [year, index] = month.split('-').map(Number);
  return `${MONTHS[index - 1]} ${year}`;
}