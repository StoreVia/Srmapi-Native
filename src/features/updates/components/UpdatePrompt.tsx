import { Linking, Platform, ScrollView, View } from 'react-native';
import { APP_VERSION, REPOSITORY_URL } from '@/shared/config/app';
import { createThemedStyles, useStyles } from '@/shared/theme/styles';
import { Dialog } from '@/shared/ui/Dialog';
import { Text } from '@/shared/ui/Text';
import { toast } from '@/shared/ui/toast';
import { useNewReleases } from '../hooks/useNewReleases';

const DOWNLOAD = Platform.OS === 'ios' ? `${REPOSITORY_URL}/releases/latest` : 'https://play.google.com/store/apps/details?id=com.srmapi.app';

export function UpdatePrompt() {
  const styles = useStyles(sheet);
  const { releases, dismiss } = useNewReleases();
  if (!releases.length) return null;

  const update = () => {
    dismiss();
    Linking.openURL(DOWNLOAD).catch(() => toast.error('No app on this phone can open that link.'));
  };

  return (
    <Dialog visible title="Update available" message={`Update to ${releases[0].version} for the latest changes. You have ${APP_VERSION}.`} onClose={dismiss} cancelLabel="Later" confirmLabel="Update" onConfirm={update}>
      <ScrollView style={styles.list} contentContainerStyle={styles.content}>
        {releases.map(({ version, notes }) => (
          <View key={version} style={styles.release}>
            <Text style={styles.version}>{version}</Text>
            {notes.map(note => <Text key={note} style={styles.note}>{`\u2022 ${note}`}</Text>)}
          </View>
        ))}
      </ScrollView>
    </Dialog>
  );
}

const sheet = createThemedStyles(colors => ({
  list: { flexGrow: 0, flexShrink: 1, marginTop: 14, borderRadius: 12, backgroundColor: colors.background },
  content: { padding: 14, gap: 14 },
  release: { gap: 5 },
  version: { fontSize: 13, fontWeight: '800', color: colors.text },
  note: { fontSize: 13, color: colors.body, lineHeight: 19 }
}));