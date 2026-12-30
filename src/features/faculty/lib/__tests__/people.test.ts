import type { Subject } from '@/portal/types';
import { linesOf, ownFaculty, secureUrl } from '../people';

const taughtBy = (faculty: string): Subject => ({ code: 'CSE 201', name: 'Data Structures', ltp: '', credit: '4', semester: 'III', faculty, classrooms: '' });

describe('people', () => {
  it('lists each own faculty member once', () => {
    expect(ownFaculty([taughtBy('Dr Asha Rao (CSE), Ravi Kumar'), taughtBy('dr asha rao'), taughtBy('null'), taughtBy(''), taughtBy('Skilling Trainer 1')])).toEqual(['dr asha rao', 'Ravi Kumar']);
  });

  it('uses only safe links and written lines', () => {
    expect([secureUrl('https://example.test/a'), secureUrl('http://example.test'), secureUrl(null)]).toEqual(['https://example.test/a', '', '']);
    expect(linesOf(['One', '', 2, null])).toEqual(['One']);
    expect(linesOf('One')).toEqual([]);
  });
});