import { useState } from 'react';
import { Image, View } from 'react-native';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { ZoomableAvatar } from '@/shared/ui/ZoomableAvatar';
import { User } from '@/shared/ui/icons';
import { secureUrl } from '../lib/people';

export function Portrait({ url, name, large }: { url: string | undefined; name: string; large?: boolean }) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const [failed, setFailed] = useState('');
  const uri = secureUrl(url);
  const style = large ? styles.large : styles.small;
  if (!uri || failed === uri) return <View style={[style, styles.empty]}><User size={large ? 28 : 20} color={colors.faint} /></View>;
  if (large) return <ZoomableAvatar source={{ uri }} style={style} caption={name} />;
  return <Image source={{ uri }} style={style} onError={() => setFailed(uri)} accessible={false} />;
}

const sheet = createThemedStyles(colors => ({
  small: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.soft },
  large: { width: 68, height: 68, borderRadius: 34, backgroundColor: colors.soft },
  empty: { alignItems: 'center', justifyContent: 'center' }
}));