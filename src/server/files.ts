import { callServer } from './call';
import { ServerError } from './errors';

export interface FileCourse {
  code: string;
  name: string;
}

export interface FileSubject {
  id: string;
  code: string;
  name: string;
  course: string;
  year: string;
}

export interface SharedFile {
  id: string;
  title: string;
  size: string;
  type: string;
  url: string;
}

export interface SubjectFiles {
  mid: SharedFile[];
  sem: SharedFile[];
  notes: SharedFile[];
}

type Row = Record<string, unknown>;

const textOf = (value: unknown): string => typeof value === 'string' ? value.trim() : '';
const rowsOf = (value: unknown): Row[] => Array.isArray(value) ? value.filter(item => !!item && typeof item === 'object') : [];

async function ask(path: string, fields: Record<string, string>): Promise<Row> {
  const query = Object.entries(fields).map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&');
  const { data } = await callServer(`resources/${path}?${query}`) as { data?: unknown };
  if (!data || typeof data !== 'object') throw new ServerError('down');
  return data as Row;
}

export function readFiles(value: unknown): SharedFile[] {
  return rowsOf(value).map(row => ({ id: textOf(row.id), title: textOf(row.title), size: textOf(row.size), type: textOf(row.type).toUpperCase(), url: textOf(row.downloadUrl) })).filter(({ title, url }) => title && /^https:\/\//i.test(url));
}

export async function loadCourses(year: string): Promise<FileCourse[]> {
  return rowsOf(Object.values(await ask('courses', { year }))).map(row => ({ code: textOf(row.code), name: textOf(row.name) })).filter(({ code }) => code).sort((a, b) => a.name.localeCompare(b.name));
}

export async function loadSubjects(course: string, year: string): Promise<FileSubject[]> {
  return rowsOf(await ask('subjects', { course, year })).map(row => ({ id: textOf(row.id), code: textOf(row.code), name: textOf(row.name), course, year }));
}

export async function searchSubjects(words: string): Promise<FileSubject[]> {
  return rowsOf(await ask('search', { q: words })).map(row => ({ id: textOf(row.id), code: textOf(row.code), name: textOf(row.name), course: textOf(row.courseCode), year: textOf(row.year) }));
}

export async function loadSubjectFiles({ course, year, code }: FileSubject): Promise<SubjectFiles> {
  const { previousYearPapers, slidesAndNotes } = await ask('resource', { course, year, subjectCode: code });
  const papers = (previousYearPapers ?? {}) as Row;
  return { mid: readFiles(papers.mid), sem: readFiles(papers.sem), notes: readFiles(slidesAndNotes) };
}