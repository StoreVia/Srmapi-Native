import { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { Text, TextInput } from '@/shared/ui/Text';
import { COMMENT_LIMIT, REPLY_LIMIT } from '../lib/people';

export function CommentForm({ reply, sending, onSend }: { reply: boolean; sending: boolean; onSend: (content: string) => Promise<boolean> }) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const [draft, setDraft] = useState('');
  const kind = reply ? 'reply' : 'comment';
  const ready = !!draft.trim() && !sending;
  const send = async () => {
    if (await onSend(draft.trim())) setDraft('');
  };

  return (
    <View style={styles.form}>
      <TextInput style={styles.input} value={draft} onChangeText={setDraft} editable={!sending} multiline maxLength={reply ? REPLY_LIMIT : COMMENT_LIMIT} placeholder={`Write an anonymous ${kind}`} placeholderTextColor={colors.faint} textAlignVertical="top" accessibilityLabel={`Write a ${kind}`} />
      <View style={styles.row}>
        <Text style={styles.hint}>It is public and cannot be edited or deleted.</Text>
        <TouchableOpacity style={[styles.button, !ready && styles.off]} onPress={() => void send()} disabled={!ready} accessibilityRole="button"><Text style={styles.buttonText}>{sending ? 'Posting' : 'Post'}</Text></TouchableOpacity>
      </View>
    </View>
  );
}

const sheet = createThemedStyles(colors => ({
  form: { gap: 8 },
  input: { minHeight: 72, maxHeight: 160, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  hint: { flex: 1, fontSize: 11, color: colors.faint },
  button: { height: 36, paddingHorizontal: 18, borderRadius: 10, backgroundColor: colors.solid, justifyContent: 'center' },
  off: { opacity: 0.4 },
  buttonText: { fontSize: 12, fontWeight: '800', color: colors.onSolid }
}));