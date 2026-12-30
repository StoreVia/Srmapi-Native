import type { VacantRooms } from '@/server/vacant';
import { currentChoice, freeFloors, isNow, slotLabel } from '../rooms';

const SLOTS = { '09:00-09:50': { '10th': ['1002'], '2th': ['201', '203'], '3th': [] }, '01:00-01:50': { '2th': ['203'] } };
const DATA: VacantRooms = { rooms: { C: { Monday: SLOTS, Friday: SLOTS } }, types: { 201: 'null', 203: 'large' } };
const at = (day: number, hour: number, minute = 0) => new Date(2026, 5, day, hour, minute);

describe('vacant rooms', () => {
  it('starts on today, or Monday, at the closest slot', () => {
    expect(currentChoice(DATA, at(1, 9, 20))).toEqual({ block: 'C', day: 'Monday', slot: '09:00-09:50' });
    expect(currentChoice(DATA, at(1, 10))).toMatchObject({ day: 'Monday', slot: '01:00-01:50' });
    expect(currentChoice(DATA, at(5, 17))).toMatchObject({ day: 'Friday', slot: '01:00-01:50' });
    expect(currentChoice(DATA, at(6, 12))).toMatchObject({ day: 'Monday', slot: '01:00-01:50' });
    expect(currentChoice({ rooms: {}, types: {} }, at(1, 9))).toEqual({ block: '', day: '', slot: '' });
  });

  it('knows when the chosen slot is running', () => {
    const choice = { block: 'C', day: 'Monday', slot: '01:00-01:50' };
    expect(isNow(choice, at(1, 13, 30))).toBe(true);
    expect(isNow(choice, at(1, 13, 50))).toBe(false);
    expect(isNow(choice, at(2, 13, 30))).toBe(false);
  });

  it('groups free rooms by floor in order', () => {
    expect(freeFloors(DATA, { block: 'C', day: 'Monday', slot: '09:00-09:50' })).toEqual([
      { title: '2nd floor', rooms: [{ name: 'C 201', type: '' }, { name: 'C 203', type: 'large' }] },
      { title: '10th floor', rooms: [{ name: 'C 1002', type: '' }] }
    ]);
    expect(freeFloors(DATA, { block: 'C', day: 'Sunday', slot: '' })).toEqual([]);
  });

  it('writes slots shortly', () => {
    expect(slotLabel('09:00-09:50')).toBe('9:00 - 9:50');
  });
});