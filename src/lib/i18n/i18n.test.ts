import { describe, expect, it } from 'vitest';
import { en } from './en';
import { zhCN } from './zh-CN';
import { DEFAULT_LOCALE, LOCALES, isLocale, missingKeys, extraKeys, toLocale, translate } from './types';
import { dictionaries } from './index';

describe('dictionary consistency', () => {
  it('every English key is covered in zh-CN', () => {
    expect(missingKeys(en, zhCN)).toEqual([]);
  });

  it('zh-CN does not invent keys English lacks', () => {
    expect(extraKeys(en, zhCN)).toEqual([]);
  });

  it('no entry is empty or whitespace-only', () => {
    for (const [locale, dict] of Object.entries(dictionaries)) {
      for (const [key, value] of Object.entries(dict)) {
        expect(value.trim(), `${locale} ${key}`).not.toBe('');
      }
    }
  });

  it('a placeholder in English exists in every language', () => {
    const placeholders = (text: string) => (text.match(/\{(\w+)\}/g) ?? []).sort().join(',');
    for (const [key, englishText] of Object.entries(en)) {
      const expected = placeholders(englishText);
      for (const [locale, dict] of Object.entries(dictionaries)) {
        const text = dict[key];
        if (text === undefined) continue;
        expect(placeholders(text), `${locale} ${key}`).toBe(expected);
      }
    }
  });

  it('zh-CN actually differs from English where it should', () => {
    // a handful of keys are language-neutral on purpose (A4, GitHub, braiNOTES)
    const neutral = new Set<string>([
      'brand.name',
      'paper.size.a4',
      'paper.size.letter',
      'topbar.github',
      'topbar.texbrain',
      'dialog.pdf.title',
      'prefs.language.en',
      'prefs.language.zh-CN'
    ]);
    const base: Record<string, string> = en;
    const chinese: Record<string, string> = zhCN;
    const identical = Object.keys(base).filter((key) => !neutral.has(key) && base[key] === chinese[key]);
    expect(identical).toEqual([]);
  });
});

describe('locale validation', () => {
  it('accepts the shipped locales', () => {
    for (const locale of LOCALES) expect(isLocale(locale)).toBe(true);
  });

  it('rejects anything else', () => {
    const bad = [undefined, null, '', 'zh', 'zh-TW', 'en-US', 0, {}, [], 'EN'];
    for (const value of bad) expect(isLocale(value)).toBe(false);
  });

  it('toLocale falls back to the default', () => {
    expect(toLocale('zh-CN')).toBe('zh-CN');
    expect(toLocale('en')).toBe('en');
    for (const value of [undefined, null, 'zh', 'fr', 42, {}]) {
      expect(toLocale(value)).toBe(DEFAULT_LOCALE);
    }
  });
});

describe('translate', () => {
  it('reads the requested locale', () => {
    expect(translate(dictionaries, 'zh-CN', 'tool.pen')).toBe('钢笔');
    expect(translate(dictionaries, 'en', 'tool.pen')).toBe('Pen');
  });

  it('fills placeholders', () => {
    expect(translate(dictionaries, 'zh-CN', 'toast.notebook.opening', { name: '物理' })).toBe(
      '正在打开 物理…'
    );
    expect(translate(dictionaries, 'en', 'toast.notebook.opening', { name: 'physics' })).toBe(
      'Opening physics…'
    );
  });

  it('leaves an unknown placeholder alone instead of printing undefined', () => {
    expect(translate(dictionaries, 'zh-CN', 'panel.page-number', {})).toBe('第 {number} 页');
  });

  it('falls back to English for a key the locale lacks', () => {
    const partial = { en, 'zh-CN': {} };
    expect(translate(partial, 'zh-CN', 'tool.pen')).toBe('Pen');
  });

  it('returns the key itself when nothing has it', () => {
    expect(translate(dictionaries, 'en', 'nope.nothing')).toBe('nope.nothing');
  });
});

describe('runtime language switching', () => {
  it('rebuilding the translator with another locale changes the output', () => {
    // the store is derived from preferences, so each subscription run builds a
    // fresh closure; this checks the closure really closes over the new locale
    const make = (locale: 'en' | 'zh-CN') => (key: keyof typeof en) =>
      translate(dictionaries, locale, key);
    const english = make('en');
    const chinese = make('zh-CN');
    expect(english('workspace.study')).toBe('Study');
    expect(chinese('workspace.study')).toBe('学习');
    expect(english('workspace.study')).toBe('Study');
  });
});
