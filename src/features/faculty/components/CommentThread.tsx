import { useState } from 'react';
import { ActivityIndicator, TouchableOpacity, View } from 'react-native';
import type { Comment } from '@/server/faculty';
import { createThemedStyles, useColors, useStyles } from '@/shared/theme/styles';
import { RecordNote } from '@/shared/ui/RecordNote';
import { Text } from '@/shared/ui/Text';
import { Flag, MessageCircle, ThumbsDown, ThumbsUp } from '@/shared/ui/icons';
import { useComments } from '../hooks/useComments';
import { countOf } from '../lib/people';
import { CommentForm } from './CommentForm';
import { ReportDialog } from './ReportDialog';

const VOTES = [{ kind: 'like', Icon: ThumbsUp }, { kind: 'dislike', Icon: ThumbsDown }] as const;

export function CommentThread({ slug, parent, onSent }: { slug: string; parent?: Comment; onSent?: () => void }) {
  const styles = useStyles(sheet);
  const colors = useColors();
  const { page, error, loading, sending, load, send, vote, report, countReply } = useComments(slug, parent?.id);
  const [opened, setOpened] = useState('');
  const [reporting, setReporting] = useState<Comment | null>(null);
  const post = async (content: string) => {
    const sent = await send(content);
    if (sent) onSent?.();
    return sent;
  };

  if (!page) return <RecordNote empty loading={loading} error={error} emptyText="" onRetry={() => void load()} />;
  return (
    <View style={styles.thread}>
      {parent?.isMine ? <Text style={styles.note}>You cannot reply to your own comment.</Text> : null}
      {!parent && page.viewerHasCommented ? <Text style={styles.note}>You already commented. Each student can post one comment here.</Text> : null}
      {parent?.isMine || (!parent && page.viewerHasCommented) ? null : <CommentForm reply={!!parent} sending={sending} onSend={post} />}
      {page.items.length ? null : <Text style={styles.note}>{parent ? 'No replies yet.' : 'No comments yet.'}</Text>}
      {page.items.map(comment => (
        <View key={comment.id} style={styles.comment}>
          <View style={styles.head}>
            <Text style={styles.name}>{comment.isMine ? 'You' : comment.pseudonym}</Text>
            <Text style={styles.date}>{new Date(comment.createdAt).toLocaleDateString()}</Text>
          </View>
          <Text style={styles.content} selectable>{comment.content}</Text>
          <View style={styles.actions}>
            {VOTES.map(({ kind, Icon }) => {
              const active = comment.viewerVote === kind;
              const count = kind === 'like' ? comment.likes : comment.dislikes;
              return <TouchableOpacity key={kind} style={styles.action} onPress={() => void vote(comment, kind)} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${kind}, ${count}`} accessibilityState={{ selected: active }}><Icon size={15} color={active ? colors.text : colors.faint} fill={active ? colors.text : 'transparent'} /><Text style={[styles.count, active && styles.active]}>{count}</Text></TouchableOpacity>;
            })}
            {parent ? null : <TouchableOpacity style={styles.action} onPress={() => setOpened(opened === comment.id ? '' : comment.id)} hitSlop={6} accessibilityRole="button" accessibilityState={{ expanded: opened === comment.id }}><MessageCircle size={15} color={colors.faint} /><Text style={styles.count}>{countOf(comment.replyCount ?? 0, 'reply', 'replies')}</Text></TouchableOpacity>}
            {comment.isMine ? null : <TouchableOpacity style={[styles.action, styles.report]} onPress={() => setReporting(comment)} hitSlop={6} accessibilityRole="button"><Flag size={14} color={colors.faint} /><Text style={styles.count}>Report</Text></TouchableOpacity>}
          </View>
          {opened === comment.id ? <View style={styles.replies}><CommentThread slug={slug} parent={comment} onSent={() => countReply(comment.id)} /></View> : null}
        </View>
      ))}
      {error ? <RecordNote empty loading={loading} error={error} emptyText="" onRetry={() => void load(page.nextCursor ?? undefined)} /> : null}
      {loading ? <ActivityIndicator color={colors.text} /> : null}
      {page.nextCursor && !loading && !error ? <TouchableOpacity style={styles.more} onPress={() => void load(page.nextCursor ?? undefined)} accessibilityRole="button"><Text style={styles.moreText}>Load more</Text></TouchableOpacity> : null}
      {reporting ? <ReportDialog onClose={() => setReporting(null)} onReport={reason => report(reporting, reason)} /> : null}
    </View>
  );
}

const sheet = createThemedStyles(colors => ({
  thread: { gap: 12 },
  note: { fontSize: 12, color: colors.muted },
  comment: { gap: 6, borderTopWidth: 1, borderColor: colors.line, paddingTop: 12 },
  head: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  name: { fontSize: 12, fontWeight: '800', color: colors.text },
  date: { fontSize: 11, color: colors.faint },
  content: { fontSize: 13, color: colors.body, lineHeight: 19 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 4 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  report: { marginLeft: 'auto' },
  count: { fontSize: 11, fontWeight: '700', color: colors.muted },
  active: { color: colors.text },
  replies: { borderLeftWidth: 2, borderColor: colors.border, paddingLeft: 12, paddingTop: 4 },
  more: { alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16, backgroundColor: colors.soft },
  moreText: { fontSize: 12, fontWeight: '700', color: colors.text }
}));