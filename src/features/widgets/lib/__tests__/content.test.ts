import { widgetContent } from '../content';

jest.mock('@/shared/ui/icons', () => ({}));

const attendance = (subject_name: string, classes_conducted: string, present: string, attendance_percentage: string) => ({ subject_code: 'CSE 201', subject_name, classes_conducted, present, absent: '0', od_ml_taken: '0', present_percentage: '0', od_ml_percentage: '0', attendance_percentage });

describe('widget content', () => {
  it('is empty until pages are saved', () => {
    expect(widgetContent('dark', { value: undefined, savedAt: 0 }, { value: undefined, savedAt: 0 })).toEqual({ theme: 'dark', schedule: null, attendance: null });
  });

  it('names the classes of each day', () => {
    const subject = { code: 'CSE 201', name: 'Data Structures', ltp: '', credit: '4', semester: '3', faculty: 'Dr. Example', classrooms: '' };
    const { schedule } = widgetContent('light', { value: { timetable: [{ day: 'Monday', subjects: ['', 'CSE 201(CR-1)', '', '', 'MAT 112'] }], subjects: [subject] }, savedAt: 5 }, { value: undefined, savedAt: 0 });
    expect(schedule?.days[0]).toEqual([{ name: 'Data Structures', room: 'CR-1', start: 600, end: 650 }, { name: 'MAT 112', room: '', start: 780, end: 830 }]);
    expect(schedule?.days).toHaveLength(5);
    expect(schedule?.subjects).toEqual([{ code: 'CSE 201', name: 'Data Structures' }]);
  });

  it('weighs attendance by classes and lists every subject with its skips, lowest first', () => {
    const value = [attendance('Data Structures', '30', '27', '90.00'), attendance('Physics', '10', '7', '70.00'), attendance('Chemistry', '0', '0', '0.00'), attendance('Maths', '10', '5', '50.00')];
    expect(widgetContent('system', { value: undefined, savedAt: 0 }, { value, savedAt: 9 }).attendance).toEqual({ savedAt: 9, overall: 78, subjects: [{ name: 'Maths', percentage: 50, skip: 0, attend: 10 }, { name: 'Physics', percentage: 70, skip: 0, attend: 2 }, { name: 'Data Structures', percentage: 90, skip: 6, attend: 0 }] });
  });
});