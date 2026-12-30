import type { SubjectMarks } from '@/portal/types';
import type { OwnMarks } from '@/server/comparison';
import { describePortalMarks, describeServerMarks } from '../changes';

const PORTAL: SubjectMarks[] = [
  { subject_code: 'CSE 201', subject_name: 'Data Structures', marks_obtained: '21', max_marks: '30', exams: [{ name: 'Mid Term', conducted: '20/25', converted: '16.00/20' }, { name: 'Quiz', conducted: 'AB/10', converted: '' }] },
  { subject_code: 'MAT 112', subject_name: 'Linear Algebra', marks_obtained: '', max_marks: '', exams: [] }
];
const SERVER: OwnMarks[] = [
  { code: 'MAT 112', obtained: null, max: null, components: [] },
  { code: 'CSE 201', obtained: 16, max: 20, components: [{ name: 'QUIZ', obtained: null, max: null, conducted: { obtained: null, max: 10 } }, { name: 'Mid  Term', obtained: 16, max: 20, conducted: { obtained: 20, max: 25 } }] }
];
const withExam = (change: object): SubjectMarks[] => [{ ...PORTAL[0], exams: [{ ...PORTAL[0].exams[0], ...change }, PORTAL[0].exams[1]] }, PORTAL[1]];

describe('changed marks', () => {
  it('ignores order, spacing and number format', () => {
    expect(describePortalMarks(PORTAL)).toBe(describeServerMarks(SERVER));
    expect(describePortalMarks([...PORTAL].reverse())).toBe(describeServerMarks(SERVER));
  });

  it('notices every changed score, maximum and exam', () => {
    const saved = describeServerMarks(SERVER);
    [withExam({ converted: '17/20' }), withExam({ converted: '16/25' }), withExam({ conducted: '21/25' }), withExam({ name: 'End Term' }), withExam({ converted: '' }), PORTAL.slice(1)].forEach(marks => expect(describePortalMarks(marks)).not.toBe(saved));
  });
});