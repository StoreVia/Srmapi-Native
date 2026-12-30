import { useRouter } from 'expo-router';
import { session } from '@/portal/client';
import { useStore } from '@/shared/lib/store';
import { ChoicePage, type Choice } from '@/shared/ui/ChoicePage';
import { getPreferences, setPreferences, type Navigation } from '@/storage/preferences';
import { NavigationPreview } from '../components/NavigationPreview';
import { startRoute } from '../lib/startRoute';

const CHOICES: Choice<Navigation>[] = [
  { value: 'bottom', title: 'Bottom bar', text: 'Icons with names at the bottom, close to your thumb', recommended: true },
  { value: 'sidebar', title: 'Side bar', text: 'A thin column of icons on the left' },
  { value: 'top', title: 'Top bar', text: 'Page names in one row at the top' }
];

export function NavigationScreen() {
  const router = useRouter();
  const signedIn = !!useStore(session.state).account;

  const finish = (navigation: Navigation) => {
    setPreferences({ navigation, navigationChosen: true });
    router.replace(startRoute(signedIn, 1));
  };

  return <ChoicePage title="Choose your navigation" subtitle="How do you want to move between pages?" choices={CHOICES} initial={getPreferences().navigation} waitSeconds={5} renderPreview={value => <NavigationPreview navigation={value} />} onFinish={finish} />;
}