import { ActivityIndicator, ScrollView, View } from 'react-native';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { GraduationCap } from '@/shared/ui/icons';
import { RecordNote } from '@/shared/ui/RecordNote';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { ServerConsent } from '@/shared/ui/ServerConsent';
import { Text } from '@/shared/ui/Text';
import { PeopleList } from '../components/PeopleList';
import { useFacultyAccess } from '../hooks/useFacultyAccess';

const POINTS = [
  'It checks that you are a student with your current college session, and checks again if you stay longer than 15 minutes. Your password is not sent.',
  'Your comments, replies and votes are saved under a random name, without your registration number. A rating is saved with your registration number, but others see only averages.',
  'Write about teaching, and be respectful. No abuse, private details or false claims. Reported comments can be removed. By continuing you agree to this and to the terms.'
];

export function FacultyScreen() {
  const styles = useStyles(sheet);
  const colors = useColors();
  const { stage, error, start } = useFacultyAccess();
  if (stage === 'open') return <PeopleList />;
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ScreenHeader title="Faculty" />
      {stage === 'ask' ? <ServerConsent icon={GraduationCap} points={POINTS} onContinue={start} terms /> : null}
      {error ? <RecordNote empty loading={false} error={error} emptyText="" onRetry={start} /> : null}
      {stage === 'opening' ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.text} />
          <Text style={styles.text}>Opening the faculty page</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const sheet = createThemedStyles(colors => ({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  loading: { alignItems: 'center', gap: 12, paddingVertical: 48 },
  text: { fontSize: 12, color: colors.muted }
}));