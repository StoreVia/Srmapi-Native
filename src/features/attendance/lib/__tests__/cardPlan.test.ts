import { planSubject } from '../cardPlan';

const subject = { subject_code: 'CSE 201', subject_name: 'Data Structures', classes_conducted: '40', present: '30', absent: '10', od_ml_taken: '2', present_percentage: '75.00', od_ml_percentage: '5.00', attendance_percentage: '80.00' };

describe('attendance card plan', () => {
  it('counts what the college already gives for OD and ML', () => {
    expect(planSubject(subject, { bunks: 0, attends: 0 })).toMatchObject({ present: 30, absent: 10, total: 40, percentage: 80, needed: 0 });
  });

  it('adds planned classes', () => {
    expect(planSubject(subject, { bunks: 5, attends: 0 })).toMatchObject({ present: 30, absent: 15, total: 45 });
    expect(planSubject(subject, { bunks: 0, attends: 10 })).toMatchObject({ present: 40, absent: 10, total: 50, percentage: 85 });
  });
});