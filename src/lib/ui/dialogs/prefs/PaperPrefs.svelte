<script lang="ts">
  import Field from '../../Field.svelte';
  import Icon from '../../Icon.svelte';
  import SelectField from '../../SelectField.svelte';
  import Slider from '../../Slider.svelte';
  import { PAPER_STYLES } from '$lib/editor/commands';
  import { PAGE_SIZES, PAPER_COLORS, paperPattern, spacingFor } from '$lib/editor/paper';
  import { preferences, setPaper, type PageSize, type PaperColor, type PaperStyle } from '$lib/stores/preferences';
  import { t } from '$lib/i18n';
  import type { Key } from '$lib/i18n/en';

  const colors = Object.entries(PAPER_COLORS) as [PaperColor, (typeof PAPER_COLORS)[PaperColor]][];
  const sizes = $derived(
    (Object.entries(PAGE_SIZES) as [PageSize, (typeof PAGE_SIZES)[PageSize]][]).map(([value, size]) => ({
      value,
      label: $t((value === 'wide' ? 'paper.size.wide-slides' : size.labelKey) as Key)
    }))
  );

  const paper = $derived($preferences.paper);
  // the preview shows the paper at half size, like a page seen from a step back
  const preview = $derived(paperPattern(paper.style, paper.color, paper.spacing / 2));

  function setStyle(style: PaperStyle) {
    preferences.update((p) => ({ ...p, paper: { ...p.paper, style, spacing: spacingFor(p.paper, style) } }));
  }
</script>

<h3 class="section">{$t('paper.new-notebooks')}</h3>
<Field label={$t('paper.style')}>
  <div class="segments" role="radiogroup" aria-label={$t('paper.style-label')}>
    {#each PAPER_STYLES as style (style.id)}
      <button
        class="segment"
        class:active={paper.style === style.id}
        role="radio"
        aria-checked={paper.style === style.id}
        onclick={() => setStyle(style.id)}>
        <Icon name={style.id} size={13} />
        {$t(style.labelKey)}
      </button>
    {/each}
  </div>
</Field>
<Field label={$t('paper.spacing')}>
  <Slider
    value={paper.spacing}
    min={12}
    max={48}
    step={2}
    precision={0}
    unit=" px"
    label={$t('paper.line-spacing')}
    onchange={(v) => setPaper('spacing', v)} />
</Field>
<Field label={$t('paper.color-label')}>
  <div class="segments" role="radiogroup" aria-label={$t('paper.color-label')}>
    {#each colors as [id, color] (id)}
      <button
        class="segment"
        class:active={paper.color === id}
        role="radio"
        aria-checked={paper.color === id}
        onclick={() => setPaper('color', id)}>
        <span class="chip" style="background: {color.paper}"></span>
        {$t(color.labelKey as Key)}
      </button>
    {/each}
  </div>
</Field>
<Field label={$t('paper.size')}>
  <SelectField
    value={paper.size}
    options={sizes}
    label={$t('paper.size')}
    onchange={(v) => setPaper('size', v as PageSize)} />
</Field>
<div class="preview" style="background: {preview}" aria-hidden="true"></div>
<p class="help">{$t('paper.help')}</p>

<style>
  .section {
    margin: 0 8px 4px;
    font-family: var(--font-editor);
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--text-muted);
    border-bottom: 1px solid var(--border);
    padding-bottom: 4px;
  }

  .segments {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
  }

  .segment {
    display: flex;
    align-items: center;
    gap: 5px;
    height: 22px;
    padding: 0 8px;
    font-size: 11.5px;
    color: var(--text-secondary);
    border: 1px solid var(--border);
  }

  .segment:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  .segment.active {
    background: var(--accent-dim);
    border-color: var(--accent-ink);
    color: var(--accent-ink);
  }

  .chip {
    width: 10px;
    height: 10px;
    border: 1px solid rgba(255, 255, 255, 0.2);
  }

  .preview {
    height: 64px;
    margin: 8px 8px 4px 124px;
    border: 1px solid var(--border);
  }

  .help {
    padding: 2px 8px 6px 124px;
    font-size: 11px;
    line-height: 1.5;
    color: var(--text-muted);
  }
</style>
