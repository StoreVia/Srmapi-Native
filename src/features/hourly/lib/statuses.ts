import type { ColorName } from '@/shared/theme/colors';

export const STATUSES: Record<string, { label: string; background: ColorName; color: ColorName }> = {
  P: { label: 'Present', background: 'greenTone', color: 'onGreenTone' },
  A: { label: 'Absent', background: 'redTone', color: 'onRedTone' },
  OD: { label: 'On duty', background: 'cyanTone', color: 'onCyanTone' },
  ML: { label: 'Medical leave', background: 'violetTone', color: 'onVioletTone' },
  CL: { label: 'Casual leave', background: 'pinkTone', color: 'onPinkTone' },
  DA: { label: 'Disciplinary action', background: 'orangeTone', color: 'onOrangeTone' },
  LA: { label: 'Late', background: 'amberTone', color: 'onAmberTone' }
};
export const OTHER = { label: '', background: 'soft', color: 'body' } satisfies { label: string; background: ColorName; color: ColorName };