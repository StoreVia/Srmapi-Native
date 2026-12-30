import type { Subject } from '@/portal/types';
import type { FacultySort, RatingKey, ReportReason } from '@/server/faculty';

export const SORTS: { value: FacultySort; label: string }[] = [
  { value: 'comments', label: 'Most comments' },
  { value: 'ratings', label: 'Most ratings' },
  { value: 'rating_high', label: 'Highest rated' },
  { value: 'rating_low', label: 'Lowest rated' }
];

export const CATEGORIES: { key: RatingKey; label: string; text: string }[] = [
  { key: 'teaching', label: 'Teaching', text: 'Clear classes that cover the syllabus' },
  { key: 'exams', label: 'Exams', text: 'Fair papers from the syllabus' },
  { key: 'correction', label: 'Correction', text: 'Fair checking of papers' },
  { key: 'marks', label: 'Marks', text: 'Generous with internals' }
];

export const REASONS: { value: ReportReason; label: string }[] = [
  { value: 'abuse', label: 'Abuse or hate' },
  { value: 'private', label: 'Private details' },
  { value: 'false', label: 'False claim' },
  { value: 'spam', label: 'Spam' }
];

export const COMMENT_LIMIT = 2000;
export const REPLY_LIMIT = 1000;

export function ownFaculty(subjects: Subject[]): string[] {
  const names = subjects.flatMap(({ faculty }) => faculty.split(',')).filter(name => !/skilling|trainer|tmp\d|ises\d/i.test(name)).map(name => name.replace(/\s*\([^)]*\)/g, '').trim()).filter(name => name && name.toLowerCase() !== 'null');
  return [...new Map(names.map(name => [name.toLowerCase(), name])).values()];
}

export function countOf(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

export function secureUrl(url: string | null | undefined): string {
  return url && /^https:\/\//i.test(url) ? url : '';
}

export function linesOf(value: unknown): string[] {
  return Array.isArray(value) ? value.filter(item => typeof item === 'string' && !!item.trim()) : [];
}