import { session } from '@/portal/client';
import { createAccess } from './access';
import { callServer, type CallServer } from './call';
import { ServerError } from './errors';
import type { SessionSource } from './session';

export interface Component {
  name: string;
  studentCount: number;
  conductedAverage: number | null;
  conductedAverageMax: number | null;
  convertedAverage: number | null;
  convertedAverageMax: number | null;
  highest: number | null;
  lowest: number | null;
}

export interface SubjectStatistics {
  code: string;
  name: string;
  participantCount: number;
  completeStudentCount: number;
  complete: boolean;
  average: number | null;
  averageMax: number | null;
  highest: number | null;
  lowest: number | null;
  components: Component[];
}

export interface OwnMarks {
  code: string;
  obtained: number | null;
  max: number | null;
  components: { name: string; obtained: number | null; max: number | null; conducted: { obtained: number | null; max: number | null } }[];
}

export interface SectionOption {
  section: string;
  program: string;
  studentCount: number;
}

export interface Statistics {
  semester: string;
  section: string | null;
  program: string | null;
  coursePrefix: string | null;
  mySubjectCodes: string[];
  myMarks: OwnMarks[];
  comparisonSections: string[];
  stats: { studentCount: number; reportingStudents: number; subjects: SubjectStatistics[] };
  sections: SectionOption[];
}

export type Scope = { scope: 'campus' } | { scope: 'section'; section: string } | { scope: 'sections'; sections: string[] };

export interface Comparison {
  open: () => Promise<void>;
  update: () => Promise<void>;
  load: (scope: Scope) => Promise<Statistics>;
  close: () => void;
}

interface ComparisonDependencies {
  call: CallServer;
  session: SessionSource;
}

export const MAX_SECTIONS = 5;

function isStatistics(value: unknown): value is Statistics {
  const { stats, sections, myMarks, mySubjectCodes, comparisonSections } = (value ?? {}) as Partial<Statistics>;
  return Array.isArray(stats?.subjects) && Array.isArray(sections) && Array.isArray(myMarks) && Array.isArray(mySubjectCodes) && Array.isArray(comparisonSections);
}

export function createComparison({ call, session }: ComparisonDependencies): Comparison {
  const { open, update, run, close } = createAccess('app/internals/session', call, session);

  const load = (scope: Scope) => run(async token => {
    const { statistics } = await call('app/internals/statistics', { method: 'POST', token, body: { ...scope, refresh: true } }) as { statistics?: unknown };
    if (!isStatistics(statistics)) throw new ServerError('down');
    return statistics;
  });

  return { open, update, load, close };
}

export const comparison = createComparison({ call: callServer, session });