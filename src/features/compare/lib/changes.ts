import type { SubjectMarks } from '@/portal/types';
import type { OwnMarks } from '@/server/comparison';

interface Score {
  obtained: number | null;
  max: number | null;
}

const nameKey = (value: string) => value.trim().replace(/\s+/g, ' ').toUpperCase();

function toNumber(value = ''): number | null {
  const text = value.replace(/,/g, '').trim();
  const mark = Number(text);
  return text && Number.isFinite(mark) ? mark : null;
}

function readScore(value: string): Score {
  const [obtained, max] = value.split('/');
  return { obtained: toNumber(obtained), max: toNumber(max) };
}

function writeLine(code: string, name: string, conducted: Score, converted: Score): string {
  return JSON.stringify([nameKey(code), nameKey(name), conducted.obtained, conducted.max, converted.obtained, converted.max]);
}

export function describePortalMarks(marks: SubjectMarks[]): string {
  return marks.flatMap(({ subject_code, exams }) => exams.filter(({ name }) => name).map(({ name, conducted, converted }) => writeLine(subject_code, name, readScore(conducted), readScore(converted)))).sort().join('\n');
}

export function describeServerMarks(marks: OwnMarks[]): string {
  return marks.flatMap(({ code, components }) => components.map(({ name, obtained, max, conducted }) => writeLine(code, name, conducted, { obtained, max }))).sort().join('\n');
}