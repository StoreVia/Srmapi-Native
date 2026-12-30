import { planSubject } from '@/features/attendance';
import { classesOn, DAYS } from '@/features/timetable';
import type { AttendanceSubject, Schedule } from '@/portal/types';
import type { Theme } from '@/storage/preferences';

interface Saved<T> {
  value: T | undefined;
  savedAt: number;
}

interface WidgetClass {
  name: string;
  room: string;
  start: number;
  end: number;
}

export interface WidgetContent {
  theme: Theme;
  schedule: { savedAt: number; days: WidgetClass[][]; subjects: { code: string; name: string }[] } | null;
  attendance: { savedAt: number; overall: number | null; subjects: { name: string; percentage: number; skip: number; attend: number }[] } | null;
}

const NO_PLAN = { bunks: 0, attends: 0 };

function readSchedule({ timetable, subjects }: Schedule, savedAt: number): WidgetContent['schedule'] {
  const names = new Map(subjects.map(({ code, name }) => [code, name]));
  const days = DAYS.map(day => classesOn(timetable, day).map(({ code, venue, start, end }) => ({ name: names.get(code) || code, room: venue, start, end })));
  return { savedAt, days, subjects: subjects.map(({ code, name }) => ({ code, name: name || code })) };
}

function readAttendance(subjects: AttendanceSubject[], savedAt: number): WidgetContent['attendance'] {
  const rows = subjects.map(subject => {
    const { canSkip, needed } = planSubject(subject, NO_PLAN);
    return { name: subject.subject_name || subject.subject_code, percentage: Number(subject.attendance_percentage) || 0, skip: canSkip, attend: needed, classes: Number(subject.classes_conducted) || 0 };
  }).filter(({ classes }) => classes > 0).sort((a, b) => a.percentage - b.percentage);
  const total = rows.reduce((sum, { classes }) => sum + classes, 0);
  const overall = total ? Number((rows.reduce((sum, { percentage, classes }) => sum + percentage * classes, 0) / total).toFixed(1)) : null;
  return { savedAt, overall, subjects: rows.map(({ name, percentage, skip, attend }) => ({ name, percentage, skip, attend })) };
}

export function widgetContent(theme: Theme, schedule: Saved<Schedule>, attendance: Saved<AttendanceSubject[]>): WidgetContent {
  return { theme, schedule: schedule.value ? readSchedule(schedule.value, schedule.savedAt) : null, attendance: attendance.value ? readAttendance(attendance.value, attendance.savedAt) : null };
}