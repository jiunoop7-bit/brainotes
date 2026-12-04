<script lang="ts">
  import { onMount } from 'svelte';
  import PenDiagnostics from './PenDiagnostics.svelte';
  import ScrollIndicator from './ScrollIndicator.svelte';
  import { actions } from '$lib/editor/actions';
  import { mountCanvas } from '$lib/editor/canvas';
  import { penStats } from '$lib/engine/stats';
  import { installClipboard } from '$lib/editor/clipboard';
  import { PAPER_STYLES } from '$lib/editor/commands';
  import { PAPER_COLORS } from '$lib/editor/paper';
  import { toolById } from '$lib/editor/tools';
  import { activeTool, addToast, contextMenu, history, inputType, paperColor, paperStyle, selectionCount, type MenuItem } from '$lib/stores/app';
  import { preferences, type PaperColor } from '$lib/stores/preferences';

  const cursor = $derived(toolById($activeTool).cursor);

  let layers: HTMLDivElement;
  let indicator: ScrollIndicator;
  // why the writing area could not start, shown instead of a black area
  let failed = $state('');

  onMount(() => {
    let unmount = () => {};
    try {
      unmount = mountCanvas(layers, (start, size) => indicator.show(start, size));
    } catch (err) {
      console.error(err);
      layers.replaceChildren();
      failed = err instanceof Error ? err.message : String(err);
      penStats.error = failed;
      addToast(`The writing area could not start: ${failed}`, 'error', 0);
    }
    const removeClipboard = installClipboard();
    return () => {
      removeClipboard();
      unmount();
    };
  });

  function oncontextmenu(e: MouseEvent) {
    e.preventDefault();
    // a long pen press is a right click on windows, no menu in the middle of writing
    if ($inputType !== 'mouse') return;
    const at = { x: e.clientX, y: e.clientY };
    const selected: MenuItem[] =
      $selectionCount > 0
        ? [
            { labelKey: 'menu.copy', shortcut: 'Ctrl+C', action: () => actions.copySelection() },
            { labelKey: 'menu.cut', shortcut: 'Ctrl+X', action: () => actions.cutSelection() },
            { labelKey: 'menu.duplicate', shortcut: 'Ctrl+D', action: () => actions.duplicateSelection() },
            { labelKey: 'menu.delete', shortcut: 'Delete', danger: true, action: () => actions.deleteSelection() },
            { separator: true }
          ]
        : [];
    contextMenu.set({
      x: e.clientX,
      y: e.clientY,
      items: [
        ...selected,
        { labelKey: 'menu.paste', shortcut: 'Ctrl+V', action: () => actions.paste(at) },
        { labelKey: 'menu.select-all', shortcut: 'Ctrl+A', action: () => actions.selectAll() },
        { separator: true },
        { labelKey: 'menu.undo', shortcut: 'Ctrl+Z', disabled: !$history.canUndo, action: () => actions.undo() },
        { labelKey: 'menu.redo', shortcut: 'Ctrl+Shift+Z', disabled: !$history.canRedo, action: () => actions.redo() },
        { separator: true },
        {
          labelKey: 'paper.paper',
          children: [
            ...PAPER_STYLES.map((style) => ({
              labelKey: style.labelKey,
              checked: $paperStyle === style.id,
              action: () => actions.setPaperStyle(style.id)
            })),
            { separator: true },
            ...(Object.keys(PAPER_COLORS) as PaperColor[]).map((color) => ({
              labelKey: PAPER_COLORS[color].labelKey,
              checked: $paperColor === color,
              action: () => actions.setPaperColor(color)
            }))
          ]
        },
        { labelKey: 'zoom.reset', shortcut: 'Ctrl+0', action: () => actions.zoomReset() },
        { separator: true },
        { labelKey: 'menu.new-page', shortcut: 'Ctrl+Enter', action: () => actions.newPage() }
      ]
    });
  }
</script>

<div class="canvas-area" style="cursor: {cursor}" role="presentation" {oncontextmenu}>
  <!-- the engine puts its canvases in here -->
  <div class="layers" bind:this={layers}></div>
  {#if failed}
    <div class="failed">The writing area could not start: {failed}</div>
  {/if}
  <ScrollIndicator bind:this={indicator} />
  {#if $preferences.penDiagnostics}
    <PenDiagnostics />
  {/if}
</div>

<style>
  .canvas-area {
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
    position: relative;
    overflow: hidden;
    background: var(--bg-deep);
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
  }

  .layers {
    position: absolute;
    inset: 0;
  }

  .failed {
    position: absolute;
    left: 16px;
    right: 16px;
    top: 40%;
    color: var(--text-secondary);
    font-size: 12px;
    text-align: center;
  }
</style>
