import type { Statistics, SubjectStatistics } from '@/server/comparison';
import { formatMark, sortSubjects } from '../subjects';

const subject = (code: string, name: string): SubjectStatistics => ({ code, name, participantCount: 2, completeStudentCount: 1, complete: true, average: 20, averageMax: 25, highest: 22, lowest: 18, components: [] });
const DATA: Statistics = { semester: 'III', section: 'A', program: 'B.Tech', coursePrefix: 'CSE', mySubjectCodes: ['CSE 201'], myMarks: [{ code: 'CSE201', obtained: 21, max: 25, components: [] }], comparisonSections: [], stats: { studentCount: 2, reportingStudents: 1, subjects: [subject('BIO 101', 'Biology'), subject('CSE 202', 'Networks'), subject('CSE 201', 'Data Structures')] }, sections: [] };

describe('compared subjects', () => {
  it('puts own subjects first and the own department before others', () => {
    const { own, others } = sortSubjects(DATA, '');
    expect(own).toMatchObject([{ code: 'CSE 201', mine: { obtained: 21 } }]);
    expect(others.map(({ code }) => code)).toEqual(['CSE 202', 'BIO 101']);
  });

  it('searches by code or name', () => {
    expect(sortSubjects(DATA, 'cse-201').own).toHaveLength(1);
    expect(sortSubjects(DATA, 'network').others).toHaveLength(1);
    expect(sortSubjects(DATA, 'history')).toEqual({ own: [], others: [] });
  });

  it('writes marks shortly', () => {
    expect([formatMark(20), formatMark(18.456), formatMark(null)]).toEqual(['20', '18.46', '-']);
  });
});