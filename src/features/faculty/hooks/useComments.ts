import { useCallback, useEffect, useRef, useState } from 'react';
import { ServerError } from '@/server/errors';
import { faculty, type Comment, type CommentPage, type ReportReason, type Vote } from '@/server/faculty';
import { toast } from '@/shared/ui/toast';

const known = (error: unknown): Error => error instanceof ServerError ? error : new ServerError('down');

export function useComments(slug: string, parent?: string) {
  const [page, setPage] = useState<CommentPage | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [voting, setVoting] = useState('');
  const mounted = useRef(true);

  const request = useCallback((cursor?: string) => faculty.comments(slug, parent, cursor).then(next => {
    if (mounted.current) setPage(current => cursor && current ? { ...next, items: [...current.items, ...next.items] } : next);
  }).catch((failure: unknown) => {
    if (mounted.current) setError(known(failure));
  }).finally(() => {
    if (mounted.current) setLoading(false);
  }), [slug, parent]);

  useEffect(() => {
    mounted.current = true;
    void request();
    return () => { mounted.current = false; };
  }, [request]);

  const load = (cursor?: string) => {
    setLoading(true);
    setError(null);
    return request(cursor);
  };
  const change = (id: string, update: (comment: Comment) => Comment) => setPage(current => current && { ...current, items: current.items.map(item => item.id === id ? update(item) : item) });

  const send = async (content: string): Promise<boolean> => {
    if (sending) return false;
    setSending(true);
    try {
      const saved = await faculty.comment(slug, content, parent);
      setPage(current => current && { ...current, items: [saved, ...current.items], viewerHasCommented: !parent || current.viewerHasCommented, commentCount: (current.commentCount ?? 0) + 1 });
      return true;
    } catch (failure) {
      const reason = known(failure);
      toast.error(reason.message);
      if (reason instanceof ServerError && reason.kind === 'commented') void load();
      return false;
    } finally {
      setSending(false);
    }
  };

  const vote = async (comment: Comment, selected: Vote) => {
    if (voting) return;
    const next = selected === comment.viewerVote ? null : selected;
    const difference = (kind: Vote) => Number(next === kind) - Number(comment.viewerVote === kind);
    setVoting(comment.id);
    change(comment.id, item => ({ ...item, viewerVote: next, likes: item.likes + difference('like'), dislikes: item.dislikes + difference('dislike') }));
    try {
      await faculty.vote(slug, comment.id, next, parent);
    } catch (failure) {
      change(comment.id, item => ({ ...item, viewerVote: comment.viewerVote, likes: item.likes - difference('like'), dislikes: item.dislikes - difference('dislike') }));
      toast.error(known(failure).message);
    } finally {
      setVoting('');
    }
  };

  const report = async (comment: Comment, reason: ReportReason) => {
    try {
      await faculty.report(slug, comment.id, reason, parent);
      setPage(current => current && { ...current, items: current.items.filter(({ id }) => id !== comment.id) });
      toast.success('Thank you. The Srmapi team will check it.');
      return true;
    } catch (failure) {
      toast.error(known(failure).message);
      return false;
    }
  };

  return { page, error, loading, sending, load, send, vote, report, countReply: (id: string) => change(id, item => ({ ...item, replyCount: (item.replyCount ?? 0) + 1 })) };
}