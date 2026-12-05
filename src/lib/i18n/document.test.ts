import { describe, expect, it } from 'vitest';
import { get } from 'svelte/store';
import { preferences } from '$lib/stores/preferences';
import { bindDocumentLanguage } from './index';

describe('document language synchronization', () => {
  it('updates the document language immediately and on every locale change', () => {
    const originalPreferences = get(preferences);
    const documentElement = { lang: '' };

    const unbind = bindDocumentLanguage(documentElement);
    try {
      expect(documentElement.lang).toBe(originalPreferences.language);

      preferences.update((current) => ({ ...current, language: 'en' }));
      expect(documentElement.lang).toBe('en');

      preferences.update((current) => ({ ...current, language: 'zh-CN' }));
      expect(documentElement.lang).toBe('zh-CN');
    } finally {
      unbind();
      preferences.set(originalPreferences);
    }
  });
});
