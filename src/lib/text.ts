export function formatRegisterNumber(value: string): string {
  return value.replace(/\s+/g, '').toUpperCase();
}

export function formatAttendanceCode(value: string): string {
  const text = value.replace(/\s+/g, '').toUpperCase();
  return /^[A-Z]/.test(text) ? text.charAt(0) + text.slice(1).replace(/[^0-9]/g, '').slice(0, 6) : text.slice(0, 7);
}

export function describeAge(savedAt: number, now: number = Date.now()): string {
  if (!savedAt) return '';
  const minutes = Math.max(0, Math.floor((now - savedAt) / 60000));
  if (minutes < 1) return 'Updated just now';
  if (minutes < 60) return `Updated ${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Updated ${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return `Updated ${days} day${days === 1 ? '' : 's'} ago`;
}