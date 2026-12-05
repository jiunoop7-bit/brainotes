<script lang="ts">
  import { onMount } from 'svelte';
  import TopBar from '$lib/ui/TopBar.svelte';
  import OptionsBar from '$lib/ui/OptionsBar.svelte';
  import ToolRail from '$lib/ui/ToolRail.svelte';
  import LeftPanel from '$lib/ui/LeftPanel.svelte';
  import CanvasArea from '$lib/ui/CanvasArea.svelte';
  import RightPanel from '$lib/ui/RightPanel.svelte';
  import Resizer from '$lib/ui/Resizer.svelte';
  import Icon from '$lib/ui/Icon.svelte';
  import StatusBar from '$lib/ui/StatusBar.svelte';
  import Welcome from '$lib/ui/Welcome.svelte';
  import CommandPalette from '$lib/ui/CommandPalette.svelte';
  import ContextMenu from '$lib/ui/ContextMenu.svelte';
  import Dialogs from '$lib/ui/Dialogs.svelte';
  import DropOverlay from '$lib/ui/DropOverlay.svelte';
  import { buildCommands } from '$lib/editor/commands';
  // these plug their actions in, the start screen needs them before any canvas
  import '$lib/editor/images';
  import '$lib/editor/references';
  import '$lib/editor/exports';
  import { installShortcuts } from '$lib/editor/shortcuts';
  import { startLibrary } from '$lib/editor/library';
  import { installBridge } from '$lib/bridge/connection';
  import { watchFullscreen } from '$lib/editor/present';
  import {
    compactPanels, MIN_LEFT, MIN_RIGHT, notebookName, notebookOpen, panels, starting,
    toggleLeftPanel, toggleRightPanel, updatePanels
  } from '$lib/stores/app';
  import { preferences } from '$lib/stores/preferences';
  import { t, tNow } from '$lib/i18n';

  const RAIL = 34;
  const SPLITTER = 3;
  // the canvas is what this is all for, the panels give way before it does
  const MIN_CANVAS = 280;
  const MIN_DOCKED_WIDTH = RAIL + 2 * SPLITTER + MIN_LEFT + MIN_RIGHT + MIN_CANVAS;

  let mainWidth = $state(1200);
  $effect(() => compactPanels.set(mainWidth < MIN_DOCKED_WIDTH));

  // rebuilt on a language switch, the labels are made when the list is made
  const commands = $derived.by(() => {
    void $t;
    return buildCommands($preferences.tools, tNow);
  });

  const free = $derived(
    mainWidth - RAIL - ($panels.leftOpen ? SPLITTER : 0) - ($panels.rightOpen ? SPLITTER : 0)
  );
  const leftWidth = $derived.by(() => {
    if (!$panels.leftOpen) return 0;
    const max = free - MIN_CANVAS - ($panels.rightOpen ? MIN_RIGHT : 0);
    return Math.max(MIN_LEFT, Math.min($panels.leftWidth, max));
  });

  const rightWidth = $derived.by(() => {
    if (!$panels.rightOpen) return 0;
    const max = free - MIN_CANVAS - leftWidth;
    return Math.max(MIN_RIGHT, Math.min(Math.round($panels.rightShare * free), max));
  });

  function resizeLeft(delta: number) {
    const max = free - MIN_CANVAS - rightWidth;
    const next = Math.max(MIN_LEFT, Math.min(leftWidth + delta, max));
    updatePanels((p) => ({ ...p, leftWidth: next }));
  }

  // the splitter sits on the panel's left edge, dragging it left widens the panel
  function resizeRight(delta: number) {
    const max = free - MIN_CANVAS - leftWidth;
    const next = Math.max(MIN_RIGHT, Math.min(rightWidth - delta, max));
    if (free > 0) updatePanels((p) => ({ ...p, rightShare: next / free }));
  }

  function dismissDrawer() {
    const left = $panels.leftOpen;
    if (left) toggleLeftPanel();
    else toggleRightPanel();
    document.getElementById(left ? 'left-panel-toggle' : 'right-panel-toggle')?.focus();
  }

  onMount(() => {
    const removeShortcuts = installShortcuts();
    const removeFullscreen = watchFullscreen();
    // ?notebook=<id> opens that notebook, the link texbrain has for its notes
    const stopLibrary = startLibrary(new URL(location.href).searchParams.get('notebook') || null);
    const removeBridge = installBridge();
    return () => {
      removeBridge();
      stopLibrary();
      removeFullscreen();
      removeShortcuts();
    };
  });
</script>

<svelte:head>
  <title>{$notebookOpen ? `${$t('brand.name')} | ${$notebookName}` : $t('brand.name')}</title>
</svelte:head>

<div class="app">
  <TopBar />

  {#if $notebookOpen}
    <OptionsBar />
    <main class="main-area" class:compact={$compactPanels} bind:clientWidth={mainWidth}>
      <ToolRail />

      {#if $compactPanels && ($panels.leftOpen || $panels.rightOpen)}
        <button class="drawer-backdrop" type="button" tabindex="-1" aria-label={$t('a11y.close')} onclick={dismissDrawer}></button>
      {/if}

      {#if $panels.leftOpen}
        <div class="side left" id="left-panel" style:width={$compactPanels ? null : `${leftWidth}px`}>
          {#if $compactPanels}{@render drawerClose()}{/if}
          <LeftPanel />
        </div>
        {#if !$compactPanels}<Resizer onresize={resizeLeft} />{/if}
      {/if}

      <div class="canvas">
        <CanvasArea />
      </div>

      {#if $panels.rightOpen}
        {#if !$compactPanels}<Resizer onresize={resizeRight} />{/if}
        <div class="side right" id="right-panel" style:width={$compactPanels ? null : `${rightWidth}px`}>
          {#if $compactPanels}{@render drawerClose()}{/if}
          <RightPanel />
        </div>
      {/if}
    </main>
  {:else if $starting}
    <div class="main-area"></div>
  {:else}
    <Welcome />
  {/if}

  <StatusBar />
</div>

<CommandPalette {commands} />
<ContextMenu />
<Dialogs />
<DropOverlay />

{#snippet drawerClose()}
  <button class="drawer-close" type="button" onclick={dismissDrawer}>
    <Icon name="close" size={16} />
    {$t('a11y.close')}
  </button>
{/snippet}

<style>
  .app {
    height: 100vh;
    height: 100dvh;
    display: flex;
    flex-direction: column;
    background: var(--bg-deep);
    overflow: hidden;
    /* the page never pans or zooms on a phone, the panels still scroll */
    touch-action: none;
    /* the notch and the rounded corners of a phone keep their space */
    padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
  }

  .main-area {
    flex: 1;
    min-height: 0;
    display: flex;
    overflow: hidden;
  }

  .side {
    flex-shrink: 0;
    min-width: 0;
    height: 100%;
    overflow: hidden;
  }

  .canvas {
    flex: 1;
    min-width: 0;
    height: 100%;
  }

  .main-area.compact {
    --rail-width: 44px;
    position: relative;
  }

  .compact .canvas {
    isolation: isolate;
  }

  .drawer-backdrop {
    position: absolute;
    inset: 0 0 0 var(--rail-width);
    background: rgb(0 0 0 / 0.28);
    z-index: 2;
  }

  .compact .side {
    position: absolute;
    top: 0;
    bottom: 0;
    width: min(360px, calc(100% - var(--rail-width) - 28px));
    z-index: 3;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    background: var(--bg-surface);
    box-shadow: 0 0 16px rgb(0 0 0 / 0.28);
  }

  .compact .left {
    left: var(--rail-width);
  }

  .compact .right {
    right: 0;
  }

  .drawer-close {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 6px;
    justify-self: end;
    min-height: 44px;
    padding: 0 12px;
    color: var(--text-muted);
  }

  .drawer-close:hover {
    background: var(--bg-hover);
  }
</style>
