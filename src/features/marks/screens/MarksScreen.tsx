import { SemesterResultsList } from '@/features/results';
import { useStore } from '@/shared/lib/store';
import { InternalsList } from '../components/InternalsList';
import { MarksTabs } from '../components/MarksTabs';
import { PastInternalsList } from '../components/PastInternalsList';
import { marksSection } from '../lib/section';

const LISTS = { internals: InternalsList, results: SemesterResultsList, past: PastInternalsList };

export function MarksScreen() {
  const List = LISTS[useStore(marksSection)];
  return (
    <>
      <MarksTabs />
      <List />
    </>
  );
}