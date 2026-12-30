import type { Subject as PortalSubject } from '@/portal/types';
import type { ColorName } from '@/shared/theme/colors';

export interface CalculatorSubject {
  id: string;
  name: string;
  credits: number;
  grade: string;
  own?: boolean;
}

const GRADE_ORDER = ['F', 'P', 'C', 'B', 'B+', 'A', 'A+', 'O'];

export function gradeColor(grade: string): { background: ColorName; border: ColorName; text: ColorName } {
  if (['O', 'A+', 'A'].includes(grade)) return { background: 'successSoft', border: 'successLine', text: 'success' };
  if (['B+', 'B', 'C'].includes(grade)) return { background: 'warningSoft', border: 'warningLine', text: 'warning' };
  return { background: 'dangerSoft', border: 'dangerLine', text: 'danger' };
}

export function moveGrade(grade: string, delta: number): string {
  const index = GRADE_ORDER.indexOf(grade);
  return index === -1 ? 'A' : GRADE_ORDER[Math.min(GRADE_ORDER.length - 1, Math.max(0, index + delta))];
}

export function newSubject(): CalculatorSubject {
  return { id: `own-${Date.now()}`, name: '', credits: 3, grade: '', own: true };
}

export function toCalculatorSubjects(list: PortalSubject[]): CalculatorSubject[] {
  return list.map(s => ({ id: s.code, name: s.name, credits: Number(s.credit) || 0, grade: '' }));
}