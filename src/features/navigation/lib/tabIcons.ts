import type { TabName } from '@/shared/config/tabs';
import { BookOpen, Calculator, CalendarCheck, CalendarDays, CalendarRange, ChartColumn, ClipboardList, Clock, DoorOpen, FolderOpen, GraduationCap, Info, MessageSquareText, QrCode, Settings, User, UsersRound, type LucideIcon } from '@/shared/ui/icons';

export const TAB_ICONS: Record<TabName, LucideIcon> = {
  'attendance': CalendarCheck,
  'timetable': CalendarDays,
  'submit-code': QrCode,
  'hourly': Clock,
  'marks': ClipboardList,
  'compare': UsersRound,
  'vacant': DoorOpen,
  'faculty': GraduationCap,
  'cgpa': Calculator,
  'subjects': BookOpen,
  'files': FolderOpen,
  'feedback': MessageSquareText,
  'calendar': CalendarRange,
  'profile': User,
  'settings': Settings,
  'about': Info,
  'insights': ChartColumn
};