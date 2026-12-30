import { createStore } from '@/shared/lib/store';

export type MarksSection = 'internals' | 'results' | 'past';

export const SECTIONS: { value: MarksSection; label: string; page: string }[] = [
  { value: 'internals', label: 'Internals', page: '/marks' },
  { value: 'results', label: 'Sem Results', page: '/semester-results' },
  { value: 'past', label: 'Past Internals', page: '/past-internals' }
];

export const marksSection = createStore<MarksSection>('internals');