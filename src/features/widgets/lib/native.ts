import { requireOptionalNativeModule } from 'expo';

interface WidgetsModule {
  save: (data: string) => void;
  clear: () => void;
}

export const widgets = requireOptionalNativeModule<WidgetsModule>('SrmapiWidgets');