// The shape of the dictionaries. English is the base: every key it has must
// exist in every other language, and no language may add a key English lacks.
// Keys are flat and dotted by area so a missing one is easy to place.

export type Locale = 'en' | 'zh-CN';

export const LOCALES: Locale[] = ['en', 'zh-CN'];

export const DEFAULT_LOCALE: Locale = 'zh-CN';

// A flat map of key -> text. `satisfies` on each dictionary plus the key union
// below is what keeps them in step at compile time.
export type Dict = Record<string, string>;

/**
 * Interpolation values. Translation strings carry `{name}` placeholders; the
 * formatter fills them from here. Never put user note text, file names or ids
 * into a translation string itself — pass them through this.
 */
export type Vars = Record<string, string | number>;

function format(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => {
    const value = vars[key];
    return value === undefined ? whole : String(value);
  });
}

/** True when `value` is one of the locales this build ships. */
export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as string[]).includes(value);
}

/** Anything else, including a missing value, lands on the default. */
export function toLocale(value: unknown): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/**
 * Looks a key up in one dictionary and falls back to English, then to the key
 * itself so a missing entry shows up as text rather than as nothing.
 */
export function translate(dicts: Record<Locale, Dict>, locale: Locale, key: string, vars?: Vars): string {
  const own = dicts[locale]?.[key];
  if (own !== undefined) return format(own, vars);
  const base = dicts.en?.[key];
  if (base !== undefined) return format(base, vars);
  return key;
}

/** Every key whose English text is missing from `dict`. Used by the tests. */
export function missingKeys(base: Dict, dict: Dict): string[] {
  return Object.keys(base).filter((key) => dict[key] === undefined);
}

/** Every key `dict` has that English does not. Used by the tests. */
export function extraKeys(base: Dict, dict: Dict): string[] {
  return Object.keys(dict).filter((key) => base[key] === undefined);
}
