<script lang="ts">
  import Dialog from '../Dialog.svelte';
  import { tools } from '$lib/editor/tools';
  import { t } from '$lib/i18n';
  import type { Key } from '$lib/i18n/en';

  let { onclose }: { onclose: () => void } = $props();

  interface Shortcut {
    keys: string[];
    // a dictionary key; the keys themselves are drawn as they are
    whatKey: Key;
    // set when the row names a tool, so the tool table stays the only source
    toolId?: string;
  }

  // the map shortcuts.ts binds, a '/' between keys means either one
  const groups: { nameKey: Key; items: Shortcut[] }[] = [
    {
      nameKey: 'shortcuts.group.tools',
      items: [
        ...tools.map((tool) => ({
          keys: [tool.shortcut],
          whatKey: tool.labelKey as Key,
          toolId: tool.id
        })),
        { keys: ['Space'], whatKey: 'shortcuts.hand-held' },
        { keys: ['Shift'], whatKey: 'shortcuts.shift-shape' }
      ]
    },
    {
      nameKey: 'shortcuts.group.pages',
      items: [
        { keys: ['Ctrl', 'Enter'], whatKey: 'shortcuts.new-page' },
        { keys: ['PageDown'], whatKey: 'shortcuts.next-page' },
        { keys: ['PageUp'], whatKey: 'shortcuts.previous-page' },
        { keys: ['←/→'], whatKey: 'shortcuts.board-arrows' },
      ]
    },
    {
      nameKey: 'shortcuts.group.edit',
      items: [
        { keys: ['Ctrl', 'Z'], whatKey: 'shortcuts.undo' },
        { keys: ['Ctrl', 'Shift', 'Z'], whatKey: 'shortcuts.redo' },
        { keys: ['Ctrl', 'A'], whatKey: 'shortcuts.select-all' },
        { keys: ['Shift', 'Click'], whatKey: 'shortcuts.shift-click' },
        { keys: ['Ctrl', 'C'], whatKey: 'shortcuts.copy' },
        { keys: ['Ctrl', 'X'], whatKey: 'shortcuts.cut' },
        { keys: ['Ctrl', 'V'], whatKey: 'shortcuts.paste' },
        { keys: ['Ctrl', 'D'], whatKey: 'shortcuts.duplicate' },
        { keys: ['Delete'], whatKey: 'shortcuts.delete' },
        { keys: ['←↑→↓'], whatKey: 'shortcuts.arrows-move' },
        { keys: ['Escape'], whatKey: 'shortcuts.escape' }
      ]
    },
    {
      nameKey: 'shortcuts.group.view',
      items: [
        { keys: ['Ctrl', '='], whatKey: 'shortcuts.zoom-in' },
        { keys: ['Ctrl', '-'], whatKey: 'shortcuts.zoom-out' },
        { keys: ['Ctrl', '0'], whatKey: 'shortcuts.zoom-fit' },
        { keys: ['Ctrl', 'Wheel'], whatKey: 'shortcuts.zoom-wheel' },
        { keys: ['Ctrl', 'B'], whatKey: 'shortcuts.pages-panel' },
        { keys: ['Ctrl', 'Alt', 'B'], whatKey: 'shortcuts.reference-panel' },
        { keys: ['Ctrl', '1/2/3'], whatKey: 'shortcuts.workspaces' },
        { keys: ['Ctrl', 'Shift', 'F'], whatKey: 'shortcuts.present' }
      ]
    },
    {
      nameKey: 'shortcuts.group.app',
      items: [
        { keys: ['Ctrl', 'K'], whatKey: 'shortcuts.palette' },
        { keys: ['Ctrl', 'O'], whatKey: 'shortcuts.import' },
        { keys: ['Ctrl', ','], whatKey: 'shortcuts.preferences' },
        { keys: ['?'], whatKey: 'shortcuts.this-list' }
      ]
    }
  ];
</script>

<Dialog
  title={$t('dialog.shortcuts.title')}
  description={$t('shortcuts.description')}
  width={720}
  {onclose}>
  <div class="columns">
    {#each groups as group (group.nameKey)}
      <section class="group">
        <h3 class="group-name">{$t(group.nameKey)}</h3>
        {#each group.items as item (item.whatKey)}
          <div class="row">
            <span class="keys">
              {#each item.keys as key, i (i)}
                {#if i > 0}<span class="plus">+</span>{/if}<kbd>{key}</kbd>
              {/each}
            </span>
            <span class="what">{$t(item.whatKey)}</span>
          </div>
        {/each}
      </section>
    {/each}
  </div>
  {#snippet footer()}
    <button class="dialog-btn" onclick={onclose}>{$t('dialog.close')}</button>
  {/snippet}
</Dialog>
<style>
  .columns {
    columns: 2;
    column-gap: 28px;
  }

  .group {
    break-inside: avoid;
    margin-bottom: 14px;
  }

  .group-name {
    font-family: var(--font-editor);
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--text-muted);
    border-bottom: 1px solid var(--border);
    padding-bottom: 4px;
    margin-bottom: 4px;
  }

  .row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 24px;
    padding: 2px 0;
  }

  .keys {
    display: flex;
    align-items: center;
    gap: 2px;
    flex: 0 0 124px;
    flex-wrap: wrap;
  }

  .plus {
    font-size: 10px;
    color: var(--text-muted);
  }

  .what {
    font-size: 11.5px;
    color: var(--text-secondary);
    line-height: 1.4;
  }

  .dialog-btn {
    padding: 6px 14px;
    font-size: 12.5px;
    font-weight: 500;
    color: var(--text-secondary);
    background: var(--bg-elevated);
    border: 1px solid var(--border);
  }

  .dialog-btn:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  @media (max-width: 560px) {
    .columns {
      columns: 1;
    }
  }
</style>
