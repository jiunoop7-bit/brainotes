<script lang="ts">
  import Icon from '../Icon.svelte';
  import Menu from '../Menu.svelte';
  import { actions } from '$lib/editor/actions';
  import { PAPER_STYLES } from '$lib/editor/commands';
  import { PAPER_COLORS, spacingFor } from '$lib/editor/paper';
  import { addToast, paperColor, paperStyle, type MenuItem } from '$lib/stores/app';
  import { preferences, type PaperColor } from '$lib/stores/preferences';
  import { t, tNow } from '$lib/i18n';
  import type { Key } from '$lib/i18n/en';

  function makeDefault() {
    const style = $paperStyle;
    const color = $paperColor;
    preferences.update((p) => ({ ...p, paper: { ...p.paper, style, color, spacing: spacingFor(p.paper, style) } }));
    // the colour and the style are a dictionary entry each, so they are looked
    // up here and dropped into the sentence as data
    addToast(
      tNow('paper.new-start', {
        color: tNow(PAPER_COLORS[color].labelKey as Key),
        style: tNow(PAPER_STYLES.find((s) => s.id === style)?.labelKey ?? 'paper.blank')
      }),
      'success'
    );
  }

  const items = $derived<MenuItem[]>([
    ...(Object.keys(PAPER_COLORS) as PaperColor[]).map((color) => ({
      labelKey: PAPER_COLORS[color].labelKey,
      checked: $paperColor === color,
      action: () => actions.setPaperColor(color)
    })),
    { separator: true },
    {
      labelKey: 'paper.make-default',
      checked: $preferences.paper.style === $paperStyle && $preferences.paper.color === $paperColor,
      action: makeDefault
    }
  ]);
</script>

<div class="paper" role="radiogroup" aria-label={$t('paper.paper')}>
  {#each PAPER_STYLES as style (style.id)}
    <button
      class="icon-btn"
      class:active={$paperStyle === style.id}
      role="radio"
      aria-checked={$paperStyle === style.id}
      title={$t('paper.style-name', { name: $t(style.labelKey) })}
      aria-label={$t('paper.style-name', { name: $t(style.labelKey) })}
      onclick={() => actions.setPaperStyle(style.id)}>
      <Icon name={style.id} size={14} />
    </button>
  {/each}
  <Menu {items}>
    {#snippet trigger({ toggle })}
      <button class="icon-btn narrow" onclick={toggle} title={$t('paper.options')} aria-label={$t('paper.options')}>
        <Icon name="chevronDown" size={12} />
      </button>
    {/snippet}
  </Menu>
</div>
<style>
  .paper {
    display: flex;
    align-items: center;
    gap: 1px;
  }

  .icon-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    color: var(--text-secondary);
  }

  .icon-btn.narrow {
    width: 16px;
    color: var(--text-muted);
  }

  .icon-btn:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  .icon-btn.active {
    background: var(--accent-dim);
    color: var(--accent-ink);
    box-shadow: inset 0 -2px var(--accent-ink);
  }
</style>
