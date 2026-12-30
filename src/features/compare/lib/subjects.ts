import type { OwnMarks, Statistics, SubjectStatistics } from '@/server/comparison';

export interface ComparedSubject extends SubjectStatistics {
  mine: OwnMarks | undefined;
}

const codeKey = (value: string) => value.toUpperCase().replace(/[\s-]/g, '');
const nameKey = (value: string) => value.toUpperCase().replace(/\s+/g, ' ').trim();

export function sortSubjects(data: Statistics, search: string): { own: ComparedSubject[]; others: ComparedSubject[] } {
  const own = new Set(data.mySubjectCodes.map(codeKey));
  const marks = new Map(data.myMarks.map(item => [codeKey(item.code), item]));
  const prefix = data.coursePrefix ?? '';
  const preferred = ({ code }: SubjectStatistics) => prefix && code.toUpperCase().startsWith(prefix) ? 0 : 1;
  const subjects = data.stats.subjects
    .filter(({ code, name }) => !search.trim() || codeKey(code).includes(codeKey(search)) || nameKey(name).includes(nameKey(search)))
    .sort((a, b) => preferred(a) - preferred(b) || a.code.localeCompare(b.code))
    .map(subject => ({ ...subject, mine: marks.get(codeKey(subject.code)) }));
  return { own: subjects.filter(({ code }) => own.has(codeKey(code))), others: subjects.filter(({ code }) => !own.has(codeKey(code))) };
}

export function formatMark(value: number | null | undefined): string {
  return typeof value === 'number' ? String(Number(value.toFixed(2))) : '-';
}

export function sameName(a: string, b: string): boolean {
  return nameKey(a) === nameKey(b);
}