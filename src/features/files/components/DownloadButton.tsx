import { TouchableOpacity } from 'react-native';
import type { SharedFile } from '@/server/files';
import { useStore } from '@/shared/lib/store';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Text } from '@/shared/ui/Text';
import { Download } from '@/shared/ui/icons';
import { saveFile } from '../lib/actions';
import { progress } from '../lib/downloads';

export function DownloadButton({ file }: { file: SharedFile }) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const part = useStore(progress)[file.id];
  const busy = part !== undefined;
  return (
    <TouchableOpacity style={styles.button} onPress={() => void saveFile(file)} disabled={busy} hitSlop={6} accessibilityRole="button" accessibilityLabel={`Download ${file.title}`} accessibilityState={{ busy }}>
      {busy ? <Text style={styles.text}>{Math.round(part * 100)}%</Text> : <Download size={17} color={colors.text} />}
    </TouchableOpacity>
  );
}

const sheet = createThemedStyles(colors => ({
  button: { width: 40, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.soft },
  text: { fontSize: 11, fontWeight: '800', color: colors.text }
}));