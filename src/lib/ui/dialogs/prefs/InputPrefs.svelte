<script lang="ts">
  import Field from '../../Field.svelte';
  import Slider from '../../Slider.svelte';
  import ToggleField from '../../ToggleField.svelte';
  import { preferences, setPreference } from '$lib/stores/preferences';
  import { t } from '$lib/i18n';

  // stored from 0 to 1, shown in percent
  function percent(value: number): number {
    return Math.round(value * 100);
  }
</script>

<h3 class="section">{$t('input.touch')}</h3>
<Field label={$t('input.finger-draws')}>
  <ToggleField
    value={$preferences.fingerDraws}
    label={$t('input.finger-draws')}
    onchange={(v) => setPreference('fingerDraws', v)} />
</Field>
<p class="help">{$t('input.finger-hint')}</p>

<h3 class="section">{$t('input.pen')}</h3>
<Field label={$t('input.pressure')}>
  <Slider
    value={percent($preferences.pressure)}
    min={0}
    max={100}
    step={5}
    precision={0}
    unit="%"
    label={$t('input.pressure-label')}
    onchange={(v) => setPreference('pressure', v / 100)} />
</Field>
<p class="help">{$t('input.pressure-hint')}</p>
<Field label={$t('input.smoothing')}>
  <Slider
    value={percent($preferences.smoothing)}
    min={0}
    max={100}
    step={5}
    precision={0}
    unit="%"
    label={$t('input.smoothing-label')}
    onchange={(v) => setPreference('smoothing', v / 100)} />
</Field>
<p class="help">{$t('input.smoothing-hint')}</p>
<Field label={$t('input.hold-to-snap')}>
  <ToggleField
    value={$preferences.holdToSnap}
    label={$t('input.hold-to-snap-label')}
    onchange={(v) => setPreference('holdToSnap', v)} />
</Field>
<p class="help">{$t('input.snap-hint')}</p>
<Field label={$t('input.ink-trail')}>
  <ToggleField
    value={$preferences.inkTrail}
    label={$t('input.ink-trail-label')}
    onchange={(v) => setPreference('inkTrail', v)} />
</Field>
<p class="help">{$t('input.ink-trail-hint')}</p>
<Field label={$t('input.diagnostics')}>
  <ToggleField
    value={$preferences.penDiagnostics}
    label={$t('input.diagnostics-label')}
    onchange={(v) => setPreference('penDiagnostics', v)} />
</Field>
<p class="help">{$t('input.diagnostics-hint')}</p>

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
</style>
