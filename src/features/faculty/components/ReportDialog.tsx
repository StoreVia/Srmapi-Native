import { useState } from 'react';
import { View } from 'react-native';
import type { ReportReason } from '@/server/faculty';
import { createThemedStyles, useStyles } from '@/shared/theme/styles';
import { Chips } from '@/shared/ui/Chips';
import { Dialog } from '@/shared/ui/Dialog';
import { REASONS } from '../lib/people';

export function ReportDialog({ onClose, onReport }: { onClose: () => void; onReport: (reason: ReportReason) => Promise<unknown> }) {
  const styles = useStyles(sheet);
  const [reason, setReason] = useState<ReportReason>('abuse');
  const [sending, setSending] = useState(false);
  const send = async () => {
    if (sending) return;
    setSending(true);
    await onReport(reason);
    onClose();
  };
  return (
    <Dialog visible title="Report this comment" message="The Srmapi team checks it and removes it if it breaks the rules. They do not see who reported it." onClose={onClose} confirmLabel={sending ? 'Sending' : 'Report'} onConfirm={() => void send()} cancelLabel="Cancel">
      <View style={styles.reasons}><Chips options={REASONS} selected={reason} onSelect={setReason} /></View>
    </Dialog>
  );
}

const sheet = createThemedStyles(() => ({ reasons: { marginTop: 14 } }));