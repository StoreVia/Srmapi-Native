import { Linking } from 'react-native';
import type { SharedFile } from '@/server/files';
import { track } from '@/shared/lib/analytics';
import { createStore } from '@/shared/lib/store';
import { toast } from '@/shared/ui/toast';
import { saveToPhone } from './downloads';

export const openedFile = createStore<SharedFile | null>(null);

export function openInBrowser(file: SharedFile): void {
  Linking.openURL(file.url).catch(() => toast.error('No browser on this phone can open that file.'));
}

export async function saveFile(file: SharedFile): Promise<void> {
  try {
    const result = await saveToPhone(file);
    track('files_download');
    if (result === 'saved') toast.success('Saved in the Downloads folder of your phone.');
  } catch (error) {
    toast.error(error instanceof Error && error.message ? error.message : 'This file could not be saved.');
  }
}