<script lang="ts">
  import Field from '../../Field.svelte';
  import NumberField from '../../NumberField.svelte';
  import SelectField from '../../SelectField.svelte';
  import ToggleField from '../../ToggleField.svelte';
  import { connectBridge, disconnectBridge, setBridgePort } from '$lib/bridge/connection';
  import { bridge } from '$lib/bridge/state';
  import { PDF_LAYOUTS } from '$lib/pdf/layout';
  import { setPreference, preferences, type Preferences } from '$lib/stores/preferences';
  import { LOCALES, t, toLocale, type Locale } from '$lib/i18n';
  import type { Key } from '$lib/i18n/en';

  const workspaces = $derived([
    { value: 'notes', label: $t('workspace.notes') },
    { value: 'study', label: $t('workspace.study') },
    { value: 'board', label: $t('workspace.board') }
  ]);

  const pdfChoices = $derived([
    { value: 'ask', label: $t('general.pdf-drop-ask') },
    { value: 'reference', label: $t('general.pdf-drop-reference') },
    { value: 'notebook', label: $t('general.pdf-drop-notebook') }
  ]);

  // every language names itself in its own script, so it is readable from
  // whichever language the interface is in right now
  const languages = $derived(
    LOCALES.map((id) => ({ value: id, label: $t(`prefs.language.${id}` as Key) }))
  );

  const themes = $derived([
    { value: 'dark', label: $t('prefs.theme.dark') },
    { value: 'light', label: $t('prefs.theme.light') }
  ]);
</script>

<h3 class="section">{$t('general.start')}</h3>
<Field label={$t('general.workspace')}>
  <SelectField
    value={$preferences.workspace}
    options={workspaces}
    label={$t('general.default-workspace')}
    onchange={(v) => setPreference('workspace', v as Preferences['workspace'])} />
</Field>
<p class="help">{$t('general.workspace-hint')}</p>
<Field label={$t('prefs.language')}>
  <SelectField
    value={$preferences.language}
    options={languages}
    label={$t('prefs.language')}
    onchange={(v) => setPreference('language', toLocale(v) as Locale)} />
</Field>
<p class="help">{$t('prefs.language.hint')}</p>

<h3 class="section">{$t('general.appearance')}</h3>
<Field label={$t('prefs.theme')}>
  <SelectField
    value={$preferences.theme}
    options={themes}
    label={$t('prefs.theme')}
    onchange={(v) => setPreference('theme', v as Preferences['theme'])} />
</Field>
<p class="help">{$t('prefs.theme.hint')}</p>

<h3 class="section">{$t('general.pdfs')}</h3>
<Field label={$t('general.dropped-pdf')}>
  <SelectField
    value={$preferences.pdfDrop}
    options={pdfChoices}
    label={$t('general.pdf-drop-label')}
    onchange={(v) => setPreference('pdfDrop', v as Preferences['pdfDrop'])} />
</Field>
<p class="help">{$t('general.pdf-drop-hint')}</p>
<Field label={$t('general.layout')}>
  <SelectField
    value={$preferences.pdfLayout}
    options={PDF_LAYOUTS.map((l) => ({ value: l.id, label: $t(l.labelKey as Key) }))}
    label={$t('general.pdf-layout-hint')}
    onchange={(v) => setPreference('pdfLayout', v as Preferences['pdfLayout'])} />
</Field>
<p class="help">{$t('general.layout-help')}</p>

<h3 class="section">{$t('general.bridge')}</h3>
<Field label={$t('general.bridge')}>
  <ToggleField
    value={$bridge.on}
    label={$t('general.bridge')}
    onchange={(v) => (v ? connectBridge() : disconnectBridge())} />
</Field>
<p class="help">{$t('general.bridge-help')}</p>
<Field label={$t('general.port')}>
  <NumberField
    value={$bridge.port}
    min={1}
    max={65535}
    step={1}
    precision={0}
    label={$t('general.bridge-port')}
    onchange={(v) => setBridgePort(Math.round(v))} />
</Field>
<p class="help">{$t('general.port-help')}</p>

<h3 class="section">{$t('general.about')}</h3>
<p class="about">{$t('general.about-text', { app: $t('brand.name') })}</p>
<nav class="links" aria-label={$t('general.about')}>
  <a href="https://github.com/swimmingbrain/brainotes" target="_blank" rel="noopener">{$t('general.github')}</a>
  <a href="/privacy" target="_blank" rel="noopener">{$t('general.privacy')}</a>
  <a href="/terms" target="_blank" rel="noopener">{$t('general.terms')}</a>
  <a href="/imprint" target="_blank" rel="noopener">{$t('general.imprint')}</a>
</nav>

<style>
  .section {
    margin: 12px 8px 4px;
    font-family: var(--font-editor);
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--text-muted);
    border-bottom: 1px solid var(--border);
    padding-bottom: 4px;
  }

  .section:first-child {
    margin-top: 0;
  }

  .help {
    padding: 0 8px 6px 124px;
    font-size: 11px;
    line-height: 1.5;
    color: var(--text-muted);
  }

  .about {
    padding: 2px 8px 4px;
    font-size: 11.5px;
    line-height: 1.5;
    color: var(--text-secondary);
  }

  .links {
    display: flex;
    gap: 14px;
    padding: 0 8px 6px;
  }

  .links a {
    font-size: 11px;
    font-family: var(--font-editor);
    color: var(--text-muted);
    text-decoration: none;
  }

  .links a:hover {
    color: var(--accent-ink);
  }
</style>
