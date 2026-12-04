// Time and count wording. Both take the translate function from the caller
// instead of holding their own, so a language switch reaches them the next
// time they are called and nothing is frozen at module load.
import type { Key } from '$lib/i18n/en';
import type { Vars } from '$lib/i18n/types';

export type Translate = (key: Key, vars?: Vars) => string;

export function timeAgo(time: number, t: Translate, now = Date.now()): string {
  const minutes = Math.floor((now - time) / 60000);
  if (minutes < 1) return t('time.just-now');
  if (minutes < 60) return t('time.minutes-ago', { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t('time.hours-ago', { count: hours });
  const days = Math.floor(hours / 24);
  if (days === 1) return t('time.yesterday');
  if (days < 30) return t('time.days-ago', { count: days });
  const months = Math.floor(days / 30);
  return months === 1 ? t('time.month-ago') : t('time.months-ago', { count: months });
}

export function countPages(count: number, kind: 'paper' | 'board', t: Translate): string {
  const word = kind === 'board' ? t('word.board') : t('word.page');
  return count === 1 ? t('count.pages.one', { word }) : t('count.pages.other', { word, count });
}
