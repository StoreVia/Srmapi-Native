import { parse } from 'node-html-parser';
import { PortalError } from '../http/errors';
import { cellsOf } from '../http/html';
import type { Schedule, Subject } from '../types';

const WEEKDAY = /^(?:mon|tues|wednes|thurs|fri|satur|sun)day$/i;
const DAYS_SHOWN = 5;

type Registered = Pick<Subject, 'code' | 'name' | 'semester' | 'credit'>;

function sameCode(code: string): string {
  return code.replace(/\s+/g, '').toUpperCase();
}

export function parseRegistered(html: string): Registered[] {
  return parse(html).querySelectorAll('table.table-striped tr').flatMap(row => {
    const [semester, code, name, credit] = cellsOf(row).filter(Boolean);
    return credit && /\d/.test(code) ? [{ code: code.toUpperCase(), name, semester, credit }] : [];
  });
}

export function parseSchedule(timetableHtml: string, creditsHtml: string): Schedule {
  const rows = parse(timetableHtml).querySelectorAll('tr').map(cellsOf).filter(cells => cells.length > 1);
  if (!rows.length && !/no (?:time ?table|record|data)/i.test(timetableHtml)) throw new PortalError('format');

  const timetable = rows.filter(cells => WEEKDAY.test(cells[0])).slice(0, DAYS_SHOWN).map(([day, ...subjects]) => ({ day, subjects }));
  const lastDay = rows.reduce((last, cells, index) => WEEKDAY.test(cells[0]) ? index : last, -1);
  const classes = rows.slice(lastDay + 1).filter(cells => cells.length >= 5 && /\d/.test(cells[0])).map(([code, name, ltp, faculty, classrooms]) => ({ code: code.toUpperCase(), name, ltp, faculty, classrooms }));
  const registered = parseRegistered(creditsHtml);
  const known = new Set(registered.map(({ code }) => sameCode(code)));
  const subjects = [
    ...registered.map((subject): Subject => ({ ...subject, ltp: '', faculty: '', classrooms: '', ...classes.find(({ code }) => sameCode(code) === sameCode(subject.code)) })),
    ...classes.filter(({ code }) => !known.has(sameCode(code))).map((subject): Subject => ({ ...subject, credit: '', semester: '' }))
  ];
  return { timetable, subjects };
}