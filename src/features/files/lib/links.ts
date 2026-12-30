import type { SharedFile } from '@/server/files';

const DRIVE_FILE = /^https:\/\/drive\.google\.com\/(?:file\/d\/|(?:open|uc)\?(?:[^#]*&)?id=)([\w-]+)/i;
const FORBIDDEN = /[\\/:*?"<>|\p{Cc}]+/gu;
const LONGEST_NAME = 120;

export function directLink(url: string): string {
  const id = DRIVE_FILE.exec(url)?.[1];
  return id ? `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t` : url;
}

export function fileNameOf({ title, type }: Pick<SharedFile, 'title' | 'type'>): string {
  const extension = type.toLowerCase().replace(/[^a-z0-9]/g, '');
  const clean = title.replace(FORBIDDEN, ' ').replace(/\s+/g, ' ').trim().replace(/^\.+/, '');
  const name = extension && clean.toLowerCase().endsWith(`.${extension}`) ? clean.slice(0, -extension.length - 1) : clean;
  return `${name.slice(0, LONGEST_NAME).trim() || 'File'}${extension ? `.${extension}` : ''}`;
}