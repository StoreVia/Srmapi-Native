export interface Release {
  version: string;
  notes: string[];
}

const VERSION = /^\d+(\.\d+){1,3}$/;

export function isNewer(version: string, than: string): boolean {
  const [a, b] = [version, than].map(value => value.split('.').map(Number));
  for (let index = 0; index < Math.max(a.length, b.length); index++) {
    const difference = (a[index] ?? 0) - (b[index] ?? 0);
    if (difference) return difference > 0;
  }
  return false;
}

export function newerReleases(value: unknown, installed: string): Release[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Release => typeof item?.version === 'string' && VERSION.test(item.version) && Array.isArray(item.notes) && item.notes.every((note: unknown) => typeof note === 'string'))
    .filter(({ version }) => isNewer(version, installed))
    .sort((a, b) => isNewer(a.version, b.version) ? -1 : 1);
}