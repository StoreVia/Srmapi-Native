import { useRouter } from 'expo-router';
import { startRoute } from '@/features/navigation';
import { session } from '@/portal/client';
import { useStore } from '@/shared/lib/store';
import { ChoicePage, type Choice } from '@/shared/ui/ChoicePage';
import { getPreferences, setPreferences, type Theme } from '@/storage/preferences';
import { ThemePreview } from '../components/ThemePreview';

const CHOICES: Choice<Theme>[] = [
  { value: 'dark', title: 'Dark', text: 'Black pages, easier on your eyes at night', recommended: true },
  { value: 'light', title: 'Light', text: 'White pages, easier to read in sunlight' },
  { value: 'system', title: 'System', text: 'Follows the setting of your phone' }
];

export function ThemeScreen() {
  const router = useRouter();
  const signedIn = !!useStore(session.state).account;

  const finish = (theme: Theme) => {
    setPreferences({ theme, themeChosen: true });
    router.replace(startRoute(signedIn, 1));
  };

  return <ChoicePage title="Choose your theme" subtitle="How should the app look?" choices={CHOICES} initial={getPreferences().theme} waitSeconds={2} renderPreview={value => <ThemePreview theme={value} />} onFinish={finish} />;
}