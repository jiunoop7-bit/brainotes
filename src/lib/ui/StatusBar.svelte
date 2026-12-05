<script lang="ts">
  import { actions } from '$lib/editor/actions';
  import { disconnectBridge } from '$lib/bridge/connection';
  import { bridge } from '$lib/bridge/state';
  import {
    inputType,
    itemCount,
    notebookKind,
    notebookOpen,
    pageCount,
    pageIndex,
    saveState,
    zoomPercent
  } from '$lib/stores/app';
  import { t } from '$lib/i18n';
  import type { Key } from '$lib/i18n/en';

  const statusColors: Record<string, string> = {
    saved: 'var(--subtle-detail)',
    saving: 'var(--accent)',
    failed: 'var(--error)'
  };

  const statusKeys: Record<string, Key> = {
    saved: 'status.ready',
    saving: 'status.saving',
    failed: 'status.not-saved'
  };

  const inputKeys: Record<string, Key> = {
    pen: 'status.device.pen',
    mouse: 'status.device.mouse',
    touch: 'status.device.touch'
  };

  const pageWord = $derived($notebookKind === 'board' ? $t('word.board') : $t('word.page'));

  const bridgeColors: Record<string, string> = {
    off: 'var(--subtle-detail)',
    connecting: 'var(--warning)',
    connected: 'var(--success)'
  };

  // what the bridge segment says: the last command while connected,
  // otherwise where the connection stands. The last command is text the bridge
  // itself sent, so it is shown as it is and never translated.
  const bridgeText = $derived(
    $bridge.state === 'connected'
      ? ($bridge.lastAction ?? $t('status.bridge.connected'))
      : $bridge.state === 'connecting'
        ? $t('status.bridge.waiting', { port: $bridge.port })
        : $t('status.bridge.taken')
  );

  const bridgeTitle = $derived(
    $bridge.state === 'connected'
      ? $t('status.bridge.connected-hint', { port: $bridge.port })
      : $bridge.state === 'connecting'
        ? $t('status.bridge.connecting-hint', { port: $bridge.port })
        : $t('status.bridge.taken-hint')
  );
</script>

<div class="status-bar">
  <div class="left">
    <span class="status-item">
      <span
        class="dot"
        class:pulse={$saveState === 'saving'}
        style="background: {statusColors[$saveState]}"></span>
      {$t(statusKeys[$saveState] ?? 'status.ready')}
    </span>
    {#if $notebookOpen}
      <span class="sep"></span>
      <span class="status-item pages">{$t('status.page-of', { kind: pageWord, number: $pageIndex + 1, total: $pageCount })}</span>
      <span class="sep"></span>
      <span class="status-item" title={$t('status.device-hint')}>{$t(inputKeys[$inputType] ?? 'status.device.pen')}</span>
    {/if}
  </div>

  <div class="right">
    {#if $notebookOpen}
      <span class="status-item">
        {$itemCount}
        {$t($itemCount === 1 ? 'status.items.one' : 'status.items.other')}
      </span>
      <span class="sep"></span>
      <button class="status-item toggle" onclick={() => actions.zoomReset()} title={$t('status.fit-hint')}>
        {$zoomPercent}%
      </button>
      <span class="sep"></span>
    {/if}
    {#if $bridge.on}
      <button class="status-item toggle bridge" onclick={disconnectBridge} title={bridgeTitle}>
        <span
          class="dot"
          class:pulse={$bridge.state === 'connecting'}
          style="background: {bridgeColors[$bridge.state]}"></span>
        {$t('status.bridge.label')}
        <span class="action">{bridgeText}</span>
      </button>
      <span class="sep"></span>
    {/if}
    <span class="status-item credit">
      {$t('status.made-with')}
      <a href="https://swimmingbrain.dev" target="_blank" rel="noopener">Braian Plaku</a>
    </span>
  </div>
</div>

<style>
  .status-bar {
    height: var(--statusbar-h);
    background: var(--bg-surface);
    border-top: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10px;
    font-size: 10.5px;
    color: var(--text-muted);
    flex-shrink: 0;
    user-select: none;
    font-family: var(--font-editor);
  }

  .left,
  .right {
    display: flex;
    align-items: center;
    gap: 3px;
    min-width: 0;
  }

  .status-item {
    display: flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
  }

  .pages {
    color: var(--text-secondary);
  }

  .sep {
    width: 1px;
    height: 10px;
    background: var(--border);
    margin: 0 4px;
  }

  .toggle {
    font-family: inherit;
    font-size: inherit;
    color: var(--text-muted);
    padding: 0 2px;
  }

  .toggle:hover {
    color: var(--text-secondary);
  }

  .dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    display: inline-block;
  }

  .pulse {
    animation: pulse 1.5s infinite;
  }

  .bridge .action {
    max-width: 320px;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--text-secondary);
  }

  .credit a {
    color: var(--accent-ink);
    text-decoration: none;
  }

  .credit a:hover {
    color: var(--accent-ink);
    text-decoration: underline;
  }


  @media (max-width: 900px) {
    .credit {
      display: none;
    }
  }
</style>
