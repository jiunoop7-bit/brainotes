import { describe, expect, it, beforeEach } from 'vitest';
import { get } from 'svelte/store';
import { en } from './en';
import { zhCN } from './zh-CN';
import { DEFAULT_LOCALE, LOCALES, isLocale, missingKeys, extraKeys, toLocale, translate } from './types';
import { dictionaries, translateIn, tNow } from './index';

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
    // a handful of keys are language-neutral on purpose (A4, GitHub, the brand)
    const neutral = new Set<string>([
      'brand.name',
      'paper.size.a4',
      'paper.size.letter',
      'paper.size.wide',
      'topbar.github',
      'topbar.texbrain',
      'general.github',
      'dialog.pdf.title',
      'prefs.language.en',
      'prefs.language.zh-CN',
      // nothing but placeholders, so there is nothing to translate
      'penchips.pen-hint'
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
      'Opening physics...'
    );
  });

  it('leaves an unknown placeholder alone instead of printing undefined', () => {
    expect(translate(dictionaries, 'zh-CN', 'pages.page-aria', {})).toBe('第 {number} {word}');
  });

  it('falls back to English for a key the locale lacks', () => {
    const partial = { en, 'zh-CN': {} };
    expect(translate(partial, 'zh-CN', 'tool.pen')).toBe('Pen');
  });

  it('returns the key itself when nothing has it', () => {
    expect(translate(dictionaries, 'en', 'nope.nothing')).toBe('nope.nothing');
  });
});

// ── 真正的运行时切换测试 ───────────────────────────────────────────────────
//
// 上面那些是字典本身的单测。下面这组才是 GPT 要的：把 preferences 真的改掉，
// 看 t store 和 tNow() 是不是立刻跟着变，再切回去看是不是又变回来。

describe('switching language through the preference store', () => {
  beforeEach(async () => {
    // 每个用例从头开始，避免相互影响
    const { preferences } = await import('$lib/stores/preferences');
    preferences.set({ ...get(preferences), language: 'zh-CN' });
  });

  it('starts on the default locale', async () => {
    const { preferences } = await import('$lib/stores/preferences');
    expect(get(preferences).language).toBe(DEFAULT_LOCALE);
  });

  it('t reflects a switch to en, and back to zh-CN', async () => {
    const { preferences } = await import('$lib/stores/preferences');
    const { t } = await import('./index');

    // 初始：中文
    expect(get(t)('tool.pen')).toBe('钢笔');
    expect(get(t)('workspace.study')).toBe('学习');
    expect(get(t)('command.undo')).toBe('撤销');

    // 切到英文：t 的每次订阅都拿到新的翻译函数
    preferences.update((p) => ({ ...p, language: 'en' }));
    expect(get(t)('tool.pen')).toBe('Pen');
    expect(get(t)('workspace.study')).toBe('Study');
    expect(get(t)('command.undo')).toBe('Undo');

    // 切回中文
    preferences.update((p) => ({ ...p, language: 'zh-CN' }));
    expect(get(t)('tool.pen')).toBe('钢笔');
    expect(get(t)('workspace.study')).toBe('学习');
    expect(get(t)('command.undo')).toBe('撤销');
  });

  it('tNow reflects the switch on the very next call', async () => {
    const { preferences } = await import('$lib/stores/preferences');

    expect(tNow('tool.eraser')).toBe('橡皮');

    preferences.update((p) => ({ ...p, language: 'en' }));
    // 关键：没有任何缓存，下一次调用就是英文
    expect(tNow('tool.eraser')).toBe('Eraser');

    preferences.update((p) => ({ ...p, language: 'zh-CN' }));
    expect(tNow('tool.eraser')).toBe('橡皮');
  });

  it('both entry points agree at every step', async () => {
    const { preferences } = await import('$lib/stores/preferences');
    const { t } = await import('./index');

    for (const locale of ['zh-CN', 'en', 'zh-CN', 'en'] as const) {
      preferences.update((p) => ({ ...p, language: locale }));
      expect(get(t)('toast.export.done', { label: 'PDF' }), `t @ ${locale}`).toBe(
        translateIn(locale, 'toast.export.done', { label: 'PDF' })
      );
      expect(tNow('toast.export.done', { label: 'PDF' }), `tNow @ ${locale}`).toBe(
        translateIn(locale, 'toast.export.done', { label: 'PDF' })
      );
    }
  });

  it('placeholders survive a switch', async () => {
    const { preferences } = await import('$lib/stores/preferences');
    const { t } = await import('./index');

    preferences.update((p) => ({ ...p, language: 'zh-CN' }));
    expect(get(t)('left.pages-and-notebooks') ?? '').not.toContain('{');
    expect(get(t)('pages.page-hint', { number: 3, word: '页' })).toBe('第 3 页');

    preferences.update((p) => ({ ...p, language: 'en' }));
    expect(get(t)('pages.page-hint', { number: 3, word: 'page' })).toBe('page 3');
  });

  it('the locale store follows the preference too', async () => {
    const { preferences } = await import('$lib/stores/preferences');
    const { locale } = await import('./index');

    expect(get(locale)).toBe('zh-CN');
    preferences.update((p) => ({ ...p, language: 'en' }));
    expect(get(locale)).toBe('en');
  });

  it('a language that is not shipped is rejected by the merge, not by the store', async () => {
    const { preferences, mergePreferences } = await import('$lib/stores/preferences');
    const merged = mergePreferences({ language: 'ja' });
    expect(merged.language).toBe(DEFAULT_LOCALE);
    preferences.set(merged);
    expect(get(preferences).language).toBe(DEFAULT_LOCALE);
  });
});

describe('user content is never translated', () => {
  it('a notebook name goes through as a placeholder, in both languages', () => {
    const name = '第三章 · 夜行';
    expect(translateIn('zh-CN', 'toast.notebook.opening', { name })).toContain(name);
    expect(translateIn('en', 'toast.notebook.opening', { name })).toContain(name);
  });

  it('a file name with an extension keeps its extension', () => {
    const name = 'notes-2026.brainotes';
    expect(translateIn('en', 'toast.notebook.needs-newer', { name })).toContain('.brainotes');
    expect(translateIn('zh-CN', 'toast.notebook.unreadable', { name })).toContain('.brainotes');
  });

  it('a pdf name keeps its own name on the dialog title', () => {
    const name = '第四讲-量子力学.pdf';
    expect(translateIn('zh-CN', 'pdfdialog.open', { name })).toContain(name);
    expect(translateIn('en', 'pdfdialog.open', { name })).toContain(name);
  });
});

// ── 这一轮新接入的部分 ─────────────────────────────────────────────────────
//
// 品牌、命令面板的动态标题、选项栏的纸笔名称，都是这一轮接进来的，
// 它们的键必须真的在两种语言里各自成立。

describe('the keys wired in this round', () => {
  it('the brand reads LING Note in both languages', () => {
    expect(translateIn('zh-CN', 'brand.name')).toBe('LING Note');
    expect(translateIn('en', 'brand.name')).toBe('LING Note');
  });

  it('a command built from a workspace, paper or tool name keeps the name as data', () => {
    for (const [locale, name] of [
      ['zh-CN', '白板'],
      ['en', 'Board']
    ] as const) {
      const label = translateIn(locale, 'command.workspace', { name: translateIn(locale, 'workspace.board') });
      expect(label).toContain(name);
      expect(label).not.toContain('{');
    }
  });

  it('the export menu names a board or a page without hardcoding either', () => {
    expect(translateIn('zh-CN', 'export.pdf-all', { kind: '白板' })).toContain('白板');
    expect(translateIn('en', 'export.pdf-all', { kind: 'board' })).toContain('board');
  });

  it('a paper label resolves through the table it lives in', () => {
    expect(translateIn('zh-CN', 'paper.color.cream')).toBe('米色');
    expect(translateIn('en', 'paper.color.cream')).toBe('Cream');
  });

  it('the delete confirmation carries the notebook name as a placeholder', () => {
    const name = '线性代数';
    const text = translateIn('zh-CN', 'confirm.delete-notebook-message', { name, what: '页面' });
    expect(text).toContain(name);
    expect(text).not.toContain('{name}');
  });

  it('time wording changes language without being rebuilt', () => {
    expect(translateIn('zh-CN', 'time.yesterday')).toBe('昨天');
    expect(translateIn('en', 'time.yesterday')).toBe('yesterday');
  });
});
