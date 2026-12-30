import { Linking, Platform, Share } from 'react-native';
import { Directory, DownloadTask, File, Paths } from 'expo-file-system';
import type { SharedFile } from '@/server/files';
import { createStore } from '@/shared/lib/store';
import { directLink, fileNameOf } from './links';
import { nativeFiles } from './native';

export type SaveResult = 'saved' | 'shared' | 'browser';

const KEPT_COPIES = 20;
const STALL_TIMEOUT = 30000;
const PDF_START = '%PDF';
const FAILED = 'This file could not be downloaded. Check your internet and try again, or open it in your browser.';
const running = new Map<string, Promise<string>>();

export const progress = createStore<Record<string, number>>({});

export const isPdf = ({ type }: SharedFile): boolean => type === 'PDF';

function setProgress(id: string, value: number | null): void {
  progress.set(current => {
    const { [id]: _, ...others } = current;
    return value === null ? others : { ...others, [id]: value };
  });
}

function looksRight(copy: File, file: SharedFile): boolean {
  if (!copy.size) return false;
  const handle = copy.open();
  try {
    const start = String.fromCharCode(...handle.readBytesSync(Math.min(copy.size, 1024)));
    return isPdf(file) ? start.includes(PDF_START) : !/^\s*<(?:!doctype|html)/i.test(start);
  } finally {
    handle.close();
  }
}

async function download(file: SharedFile, folder: Directory, copy: File): Promise<string> {
  const controller = new AbortController();
  let timer = setTimeout(() => controller.abort(), STALL_TIMEOUT);
  const onProgress = ({ bytesWritten, totalBytes }: { bytesWritten: number; totalBytes: number }) => {
    clearTimeout(timer);
    timer = setTimeout(() => controller.abort(), STALL_TIMEOUT);
    if (totalBytes > 0) setProgress(file.id, Math.min(1, bytesWritten / totalBytes));
  };
  const part = new File(folder, 'part');
  try {
    setProgress(file.id, 0);
    folder.create({ intermediates: true, idempotent: true });
    if (part.exists) part.delete();
    await new DownloadTask(directLink(file.url), part, { onProgress, signal: controller.signal }).downloadAsync();
    if (!looksRight(part, file)) throw new Error('Unexpected content');
    await part.move(copy);
    return copy.uri;
  } catch {
    if (folder.exists) folder.delete();
    throw new Error(FAILED);
  } finally {
    clearTimeout(timer);
    setProgress(file.id, null);
  }
}

export function fetchCopy(file: SharedFile): Promise<string> {
  const active = running.get(file.id);
  if (active) return active;
  const root = new Directory(Paths.cache, 'srmapi', 'files');
  const folder = new Directory(root, file.id.replace(/[^\w-]/g, '_'));
  const copy = new File(folder, isPdf(file) ? 'copy.pdf' : 'copy');
  if (copy.exists) return Promise.resolve(copy.uri);
  if (!running.size && root.exists && root.list().length >= KEPT_COPIES) root.delete();
  const task = download(file, folder, copy).finally(() => running.delete(file.id));
  running.set(file.id, task);
  return task;
}

export async function saveToPhone(file: SharedFile): Promise<SaveResult> {
  const uri = await fetchCopy(file);
  if (Platform.OS === 'ios') {
    const copy = new File(uri);
    const named = new File(copy.parentDirectory, fileNameOf(file));
    if (!named.exists) await copy.copy(named);
    await Share.share({ url: named.uri });
    return 'shared';
  }
  const saved = await nativeFiles?.saveToDownloads(uri, fileNameOf(file), isPdf(file) ? 'application/pdf' : 'application/octet-stream');
  if (saved) return 'saved';
  await Linking.openURL(directLink(file.url));
  return 'browser';
}