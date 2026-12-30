import { yearOfSemester } from '../year';

describe('own year', () => {
  it('reads the year from the semester', () => {
    expect(['I SEMESTER', 'II', 'III SEMESTER', 'Semester 4', 'V SEMESTER', 'VI', 'VII SEMESTER', 'VIII'].map(yearOfSemester)).toEqual(['1', '1', '2', '2', '3', '3', '4', '4']);
  });

  it('knows when there is no semester', () => {
    expect([undefined, '', 'Alumni', 'Semester 12'].map(yearOfSemester)).toEqual([null, null, null, null]);
  });
});