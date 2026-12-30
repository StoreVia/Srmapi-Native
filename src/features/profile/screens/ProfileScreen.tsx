import { RefreshControl, ScrollView, View } from 'react-native';
import type { Profile } from '@/portal/types';
import { reload, useRecord } from '@/records/records';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { RecordNote } from '@/shared/ui/RecordNote';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { Text } from '@/shared/ui/Text';
import { ZoomableAvatar } from '@/shared/ui/ZoomableAvatar';
import { User } from '@/shared/ui/icons';

const FIELDS: { key: keyof Profile; label: string }[] = [
  { key: 'registerNo', label: 'Register No' },
  { key: 'semester', label: 'Semester' },
  { key: 'program', label: 'Program' },
  { key: 'specialization', label: 'Specialization' },
  { key: 'department', label: 'Department' },
  { key: 'section', label: 'Section' },
  { key: 'dob', label: 'Date of birth' },
  { key: 'gender', label: 'Gender' },
  { key: 'institution', label: 'Institution' }
];

export function ProfileScreen() {
  const styles = useStyles(sheet);
  const colors = useColors();
  const { value: profile, savedAt, loading, error } = useRecord('profile');
  const { value: photo } = useRecord('photo');
  const refresh = () => void reload('profile', 'photo');

  return (
    <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={loading && !!profile} onRefresh={refresh} />}>
      <ScreenHeader title="Student Profile" savedAt={savedAt} loading={loading} onReload={refresh} />
      <RecordNote empty={!profile} loading={loading} error={error} emptyText="Your profile is not available." onRetry={refresh} />
      {profile ? (
        <View style={styles.card}>
          <View style={styles.head}>
            {photo ? <ZoomableAvatar source={{ uri: photo }} style={styles.photo} caption={profile.studentName} /> : <View style={[styles.photo, styles.placeholder]}><User size={36} color={colors.muted} /></View>}
            <Text style={styles.name}>{profile.studentName}</Text>
          </View>
          {FIELDS.filter(({ key }) => profile[key]).map(({ key, label }) => (
            <View key={key} style={styles.field}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.value}>{profile[key]}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const sheet = createThemedStyles(colors => ({
  content: { paddingHorizontal: 10, paddingVertical: 14, gap: 12 },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: colors.border, gap: 14 },
  head: { alignItems: 'center', gap: 10 },
  photo: { width: 80, height: 80, borderRadius: 40 },
  placeholder: { backgroundColor: colors.soft, justifyContent: 'center', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: '800', color: colors.text, textAlign: 'center' },
  field: { gap: 2 },
  label: { fontSize: 11, color: colors.faint, fontWeight: '700' },
  value: { fontSize: 14, color: colors.text, fontWeight: '600' }
}));