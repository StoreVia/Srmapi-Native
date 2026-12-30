export type Term = 'odd' | 'even' | 'summer';
export type EventStatus = 'completed' | 'ongoing' | 'upcoming';

export interface RawEvent {
  details?: string;
  occasion?: string;
  date: string;
  day: string;
}

export interface RawCalendar {
  oddSemesterData: RawEvent[];
  evenSemesterData: RawEvent[];
  summerTermData: RawEvent[];
  oddSemesterHolidays: RawEvent[];
  evenSemesterHolidays: RawEvent[];
  importantNotes: string[];
}

export interface CalendarEvent {
  title: string;
  day: string;
  start: Date;
  end: Date;
}

export interface AcademicCalendar {
  notes: string[];
  terms: Record<Term, { events: CalendarEvent[]; holidays: CalendarEvent[] }>;
}

const EVENT_LISTS = ['oddSemesterData', 'evenSemesterData', 'summerTermData', 'oddSemesterHolidays', 'evenSemesterHolidays'] as const;
const DATES = /^\s*\d{1,2}\.\d{1,2}\.\d{4}(?:\s*-\s*\d{1,2}\.\d{1,2}\.\d{4})?\s*$/;
const TERM_ORDER: Term[] = ['odd', 'even', 'summer'];

function isEvent(value: unknown): boolean {
  const { details, occasion, date, day } = (value ?? {}) as Partial<RawEvent>;
  return typeof (details ?? occasion) === 'string' && typeof day === 'string' && typeof date === 'string' && DATES.test(date);
}

export function isCalendar(value: unknown): value is RawCalendar {
  const calendar = (value ?? {}) as Partial<Record<keyof RawCalendar, unknown>>;
  const { importantNotes: notes, oddSemesterData, evenSemesterData } = calendar;
  if (!EVENT_LISTS.every(name => { const list = calendar[name]; return Array.isArray(list) && list.every(isEvent); })) return false;
  return Array.isArray(notes) && notes.every(note => typeof note === 'string') && (oddSemesterData as unknown[]).length + (evenSemesterData as unknown[]).length > 0;
}

function readDate(value: string): Date {
  const [day, month, year] = value.trim().split('.').map(Number);
  return new Date(year, month - 1, day);
}

function toEvents(items: RawEvent[]): CalendarEvent[] {
  return items.map(item => {
    const [start, end = start] = item.date.split('-').map(readDate);
    return { title: item.details ?? item.occasion ?? '', day: item.day, start, end };
  }).sort((a, b) => a.start.getTime() - b.start.getTime());
}

export function readCalendar(raw: RawCalendar): AcademicCalendar {
  return {
    notes: raw.importantNotes,
    terms: {
      odd: { events: toEvents(raw.oddSemesterData), holidays: toEvents(raw.oddSemesterHolidays) },
      even: { events: toEvents(raw.evenSemesterData), holidays: toEvents(raw.evenSemesterHolidays) },
      summer: { events: toEvents(raw.summerTermData), holidays: [] }
    }
  };
}

export function yearLabel({ terms }: AcademicCalendar): string {
  const first = TERM_ORDER.flatMap(term => terms[term].events).reduce((year, event) => Math.min(year, event.start.getFullYear()), Infinity);
  return `AY ${first}-${String(first + 1).slice(2)}`;
}

export function eventStatus(event: CalendarEvent, now: Date = new Date()): EventStatus {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (event.end < today) return 'completed';
  return event.start <= today ? 'ongoing' : 'upcoming';
}

export function currentTerm({ terms }: AcademicCalendar, now: Date = new Date()): Term {
  return TERM_ORDER.find(term => terms[term].events.some(event => eventStatus(event, now) !== 'completed')) ?? 'odd';
}