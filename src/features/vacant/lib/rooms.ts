import type { VacantRooms } from '@/server/vacant';

export interface Room {
  name: string;
  type: string;
}

export interface Floor {
  title: string;
  rooms: Room[];
}

export interface Choice {
  block: string;
  day: string;
  slot: string;
}

const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const ENDINGS: Record<number, string> = { 1: 'st', 2: 'nd', 3: 'rd' };

function minutes(time: string): number {
  const [hour, minute] = time.split(':').map(Number);
  return (hour < 8 ? hour + 12 : hour) * 60 + minute;
}

function floorTitle(key: string): string {
  const level = parseInt(key, 10);
  return Number.isNaN(level) ? key : `${level}${ENDINGS[level] ?? 'th'} floor`;
}

export function slotLabel(slot: string): string {
  return slot.split('-').map(time => time.replace(/^0/, '')).join(' - ');
}

export function currentChoice({ rooms }: VacantRooms, now: Date): Choice {
  const [block = '', days = {}] = Object.entries(rooms)[0] ?? [];
  const today = WEEK[now.getDay()];
  const day = days[today] ? today : Object.keys(days)[0] ?? '';
  const time = now.getHours() * 60 + now.getMinutes();
  const slots = Object.keys(days[day] ?? {});
  return { block, day, slot: slots.find(slot => minutes(slot.split('-')[1]) > time) ?? slots.at(-1) ?? '' };
}

export function isNow({ day, slot }: Choice, now: Date): boolean {
  const time = now.getHours() * 60 + now.getMinutes();
  const [start, end] = slot.split('-').map(minutes);
  return WEEK[now.getDay()] === day && time >= start && time < end;
}

export function freeFloors({ rooms, types }: VacantRooms, { block, day, slot }: Choice): Floor[] {
  return Object.entries(rooms[block]?.[day]?.[slot] ?? {})
    .sort(([a], [b]) => parseInt(a, 10) - parseInt(b, 10))
    .map(([floor, names]) => ({ title: floorTitle(floor), rooms: names.map(name => ({ name: `${block} ${name}`, type: types[name] && types[name] !== 'null' ? types[name] : '' })) }))
    .filter(floor => floor.rooms.length);
}