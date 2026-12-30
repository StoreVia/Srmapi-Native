import { requireOptionalNativeModule } from 'expo';

interface FilesModule {
  saveToDownloads: (uri: string, name: string, type: string) => Promise<boolean>;
}

export const nativeFiles = requireOptionalNativeModule<FilesModule>('SrmapiFiles');