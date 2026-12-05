// The translation surface.
//
// Two entry points, on purpose:
//
//   `t`     a derived store, for components. `$t('tool.pen')` re-renders the
//           moment the language preference changes, because the store's value
//           is rebuilt from the current preference on every change. Nothing is
//           captured at module load.
//
//   `tNow`   a plain function for .ts modules (toasts, commands built inside
//           callbacks). It reads the preference at call time, every call, so a
//           language switch mid-session still takes effect.
//
// Neither caches a locale in a module-level variable.

import { derived, get } from 'svelte/store';
import { preferences } from '$lib/stores/preferences';
import { en, type Key } from './en';
import { zhCN } from './zh-CN';
import { DEFAULT_LOCALE, translate, type Dict, type Locale, type Vars } from './types';

export const dictionaries: Record<Locale, Dict> = {
  en,
  'zh-CN': zhCN
};

/** The dictionary for one locale. */
export function dictFor(locale: Locale): Dict {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

/**
 * Translate with an explicit locale. This is the only function that takes the
 * locale as an argument; everything else reads it from the preference store.
 */
export function translateIn(locale: Locale, key: Key, vars?: Vars): string {
  return translate(dictionaries, locale, key, vars);
}

/** Translate into whatever the current preference is, read fresh on each call. */
export function tNow(key: Key, vars?: Vars): string {
  return translateIn(get(preferences).language, key, vars);
}

/** A store holding a translate function bound to the live locale. */
export const t = derived(preferences, ($prefs) => {
  const locale = $prefs.language;
  return (key: Key, vars?: Vars): string => translate(dictionaries, locale, key, vars);
});

/** A store holding the current locale, for the few places that need it raw. */
export const locale = derived(preferences, ($prefs) => $prefs.language);

export { LOCALES, DEFAULT_LOCALE, isLocale, toLocale } from './types';
export type { Locale, Vars } from './types';
export type { Key } from './en';

/**
 * Keep the browser document's declared language in sync with the live locale.
 * The returned unsubscribe function should be called when the owning component
 * is destroyed.
 */
export function bindDocumentLanguage(documentElement: Pick<HTMLElement, 'lang'>): () => void {
  return locale.subscribe((language) => {
    documentElement.lang = language;
  });
}
