import type { AttendanceSubject, TimetableDay, TodayRecord } from '@/portal/types';
import type { AttendanceShape, DayClassSlot, SimulationDayStatus, SimulationSummary, SubjectSimulationResult } from './simulationTypes';

export const ALL_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function toAttendanceShape(raw: AttendanceSubject): AttendanceShape {
  return {
    subject_code: raw.subject_code ?? '',
    subject_name: raw.subject_name ?? '',
    attended: Number(raw.present) || 0,
    conducted: Number(raw.classes_conducted) || 0,
    od_ml_percentage: Number(raw.od_ml_percentage) || 0,
    percentage: Number(raw.attendance_percentage) || 0,
    absent: Number(raw.absent) || 0,
  };
}

export function parseSubjectCode(subj: string): string {
  if (!subj) return '';
  const match = subj.match(/^([A-Z]{2,4} \d{3}[A-Z]?)(?:\((.+)\))?$/);
  return match ? match[1] : subj;
}

export function getIsoDateString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDayNameFromDate(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return '';
  return ALL_DAYS[new Date(parts[0], parts[1] - 1, parts[2]).getDay()] || '';
}

export function formatReadableDate(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return dateStr;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()];
  return `${ALL_DAYS[d.getDay()].slice(0, 3)}, ${month} ${d.getDate()}, ${d.getFullYear()}`;
}

export function getClassesForDay(timetable: TimetableDay[], dayName: string): DayClassSlot[] {
  if (!timetable || !dayName) return [];
  const dayData = timetable.find(t => t.day.trim().toLowerCase() === dayName.trim().toLowerCase());
  if (!dayData?.subjects) return [];
  const slots: DayClassSlot[] = [];
  dayData.subjects.forEach((subj, slotIndex) => {
    const code = parseSubjectCode(subj);
    if (code) slots.push({ slotIndex, code });
  });
  return slots;
}

export function calculateSimulatedSubject(subject: AttendanceShape, additionalAbsents: number, additionalPresents: number = 0): SubjectSimulationResult {
  const simulatedAttended = subject.attended + additionalPresents;
  const simulatedConducted = subject.conducted + additionalAbsents + additionalPresents;
  const odMlRate = subject.od_ml_percentage / 100;
  const totalEffectiveAttended = simulatedAttended + odMlRate * simulatedConducted;
  const rawPct = simulatedConducted === 0 ? 0 : (totalEffectiveAttended / simulatedConducted) * 100;
  const simulatedPercentage = Number(rawPct.toFixed(2));

  const remaining = Math.floor((0.25 * simulatedConducted - (simulatedConducted - totalEffectiveAttended)) / 0.75);

  let classesNeeded = 0;
  if (simulatedPercentage < 75 && simulatedConducted > 0) {
    const needed = Math.ceil((0.75 * simulatedConducted - totalEffectiveAttended) / (0.25 + odMlRate));
    classesNeeded = needed > 0 ? needed : 0;
  }

  return {
    subject_code: subject.subject_code,
    subject_name: subject.subject_name || subject.subject_code,
    originalAttended: subject.attended,
    originalConducted: subject.conducted,
    originalPercentage: subject.percentage,
    simulatedAttended,
    simulatedConducted,
    simulatedPercentage,
    missedClasses: additionalAbsents,
    attendedClasses: additionalPresents,
    percentageDiff: Number((simulatedPercentage - subject.percentage).toFixed(2)),
    classesNeeded,
    remainingBunks: remaining > 0 ? remaining : 0,
    status: simulatedPercentage < 75 ? 'danger' : simulatedPercentage <= 80 ? 'warning' : 'safe',
  };
}

export function calculateAbsenceSimulation(attendance: AttendanceShape[], timetable: TimetableDay[], dateStatusMap: Record<string, SimulationDayStatus>): SimulationSummary {
  const missed = new Map<string, number>();
  const attended = new Map<string, number>();

  Object.entries(dateStatusMap).forEach(([date, status]) => {
    getClassesForDay(timetable, getDayNameFromDate(date)).forEach(({ code }) => {
      const target = status === 'present' ? attended : missed;
      target.set(code, (target.get(code) || 0) + 1);
    });
  });

  let totalMissedClasses = 0;
  let totalAttendedClasses = 0;
  const subjects = attendance.map(sub => {
    const m = missed.get(sub.subject_code) || 0;
    const a = attended.get(sub.subject_code) || 0;
    totalMissedClasses += m;
    totalAttendedClasses += a;
    return calculateSimulatedSubject(sub, m, a);
  });

  return { totalMissedClasses, totalAttendedClasses, subjects };
}

const normalize = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');

export function findMatchingSubject(itemSubject: string, subjects: AttendanceShape[]): AttendanceShape | undefined {
  if (!itemSubject) return undefined;
  const normItem = normalize(itemSubject);

  for (const s of subjects) {
    const normCode = normalize(s.subject_code);
    if (normCode && (normItem.includes(normCode) || normCode.includes(normItem))) return s;
  }

  for (const s of subjects) {
    const normName = normalize(s.subject_name);
    if (normName.length > 3 && (normItem.includes(normName) || normName.includes(normItem))) return s;
  }

  const numbers = itemSubject.match(/\d{3,4}/g);
  if (numbers) {
    for (const s of subjects) {
      if (numbers.some(num => s.subject_code.includes(num))) return s;
    }
  }

  return undefined;
}

export function countTodayAttendance(records: Pick<TodayRecord, 'subject' | 'status'>[], subjects: AttendanceShape[]): Map<string, { p: number; a: number }> {
  const counts = new Map<string, { p: number; a: number }>();
  records.forEach(item => {
    const matched = findMatchingSubject(item.subject, subjects);
    if (!matched) return;
    const curr = counts.get(matched.subject_code) || { p: 0, a: 0 };
    const status = item.status.toUpperCase();
    if (status === 'P') curr.p += 1;
    else if (status === 'A') curr.a += 1;
    counts.set(matched.subject_code, curr);
  });
  return counts;
}


const PERIOD = /^([A-Z]{2,4} \d{3}[A-Z]?)(?:\((.+)\))?$/;

export function parsePeriod(value: string | undefined): { code: string; venue: string } {
  if (!value) return { code: '', venue: '' };
  const match = value.match(PERIOD);
  return match ? { code: match[1], venue: match[2] ?? '' } : { code: value, venue: '' };
}

export function withClasses(subject: AttendanceSubject, present: number, absent: number): AttendanceSubject {
  const attended = (Number(subject.present) || 0) + present;
  const conducted = (Number(subject.classes_conducted) || 0) + present + absent;
  const odMl = (Number(subject.od_ml_percentage) || 0) / 100;
  const share = conducted === 0 ? 0 : attended / conducted;
  return { ...subject, present: String(attended), absent: String((Number(subject.absent) || 0) + absent), classes_conducted: String(conducted), present_percentage: (share * 100).toFixed(2), attendance_percentage: conducted === 0 ? '0.00' : ((share + odMl) * 100).toFixed(2) };
}

export interface CardPlan {
  bunks: number;
  attends: number;
  odMl: number;
}

export interface CardFigures {
  present: number;
  absent: number;
  total: number;
  percentage: number;
  canSkip: number;
  needed: number;
}

export function planSubject(subject: AttendanceSubject, plan: CardPlan): CardFigures {
  const total = (Number(subject.classes_conducted) || 0) + plan.bunks + plan.attends;
  const present = (Number(subject.present) || 0) + plan.attends;
  const rate = (Number(subject.od_ml_percentage) || 0) / 100;
  const counted = Math.min(total, present + rate * total + plan.odMl);
  const percentage = total === 0 ? 0 : (counted / total) * 100;
  const canSkip = Math.max(0, Math.floor((0.25 * total - (total - counted)) / 0.75 + 1e-9));
  const needed = percentage >= 75 || total === 0 ? 0 : Math.max(0, Math.ceil((0.75 * total - counted) / (0.25 + rate) - 1e-9));
  return { present, absent: total - present, total, percentage, canSkip, needed };
}