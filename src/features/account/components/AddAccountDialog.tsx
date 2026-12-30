import { Dialog } from '@/shared/ui/Dialog';
import { useNewAccount } from '../hooks/useNewAccount';
import { NewAccountFields } from './NewAccountFields';

interface AddAccountDialogProps {
  visible: boolean;
  onClose: () => void;
  onAdded: () => void;
}

export function AddAccountDialog({ visible, onClose, onAdded }: AddAccountDialogProps) {
  const form = useNewAccount(visible, () => { onAdded(); onClose(); });
  return (
    <Dialog visible={visible} title="Add account" message="You stay signed in to your current account." onClose={onClose} cancelLabel="Cancel" confirmLabel={form.busy ? 'Checking...' : 'Add'} onConfirm={form.save}>
      <NewAccountFields form={form} />
    </Dialog>
  );
}