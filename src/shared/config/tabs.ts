export const TABS = [
  { name: 'attendance', label: 'Attendance' },
  { name: 'timetable', label: 'Timetable' },
  { name: 'submit-code', label: 'Att Code' },
  { name: 'hourly', label: 'Hourly' },
  { name: 'marks', label: 'Marks' },
  { name: 'compare', label: 'Compare' },
  { name: 'vacant', label: 'Vacant' },
  { name: 'faculty', label: 'Faculty' },
  { name: 'cgpa', label: 'CGPA CAL' },
  { name: 'subjects', label: 'Subjects' },
  { name: 'files', label: 'Files' },
  { name: 'feedback', label: 'Feedback' },
  { name: 'calendar', label: 'Calendar' },
  { name: 'profile', label: 'Profile' },
  { name: 'settings', label: 'Settings' },
  { name: 'about', label: 'About' },
  { name: 'insights', label: 'Analytics' }
] as const;

export type Tab = (typeof TABS)[number];
export type TabName = Tab['name'];

export function isTab(name: string): name is TabName {
  return TABS.some(tab => tab.name === name);
}