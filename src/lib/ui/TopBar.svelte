<script lang="ts">
  import Logo from './Logo.svelte';
  import Icon from './Icon.svelte';
  import Menu from './Menu.svelte';
  import { actions } from '$lib/editor/actions';
  import { renameNotebook } from '$lib/editor/commands';
  import { presenting, togglePresent } from '$lib/editor/present';
  import { openInTex } from '$lib/bridge/tex';
  import { t } from '$lib/i18n';
  import type { Key } from '$lib/i18n/en';
  import {
    commandPaletteOpen,
    dialog,
    history,
    notebookKind,
    notebookName,
    notebookOpen,
    notebookTex,
    saveState,
    setWorkspace,
    showLeftTab,
    starting,
    workspace,
    WORKSPACES,
    type MenuItem
  } from '$lib/stores/app';

  const saveKeys: Record<string, Key> = {
    saved: 'topbar.saved-in-browser',
    saving: 'status.saving',
    failed: 'topbar.save-failed'
  };

  // a whiteboard calls its pages boards
  const exportItems: MenuItem[] = $derived.by(() => {
    void $t;
    const kind = $notebookKind === 'board' ? $t('word.board') : $t('word.page');
    const vars = { kind };
    return [
      { labelKey: 'export.pdf-all', labelVars: vars, action: () => actions.exportNotebook('pdf', 'all') },
      { labelKey: 'export.pdf-page', labelVars: vars, action: () => actions.exportNotebook('pdf', 'page') },
      { labelKey: 'export.png-page', labelVars: vars, action: () => actions.exportNotebook('png', 'page') },
      { separator: true },
      { labelKey: 'export.file', action: () => actions.exportNotebook('brainotes') }
    ];
  });
</script>

<div class="topbar">
  <div class="topbar-left">
    <div class="logo" title={$t('brand.name')}>
      <span class="logo-icon"><Logo size={20} /></span>
      <span class="logo-text">{$t('brand.name')}</span>
    </div>
    <span class="separator"></span>
    {#if $notebookOpen}
      <div class="file-info">
        <button class="filename" onclick={renameNotebook} title={$t('topbar.rename')}>{$notebookName}</button>
        <span
          class="save-dot"
          class:saving={$saveState === 'saving'}
          class:failed={$saveState === 'failed'}
          title={$t(saveKeys[$saveState] ?? 'status.saved')}></span>
      </div>
    {:else if !$starting}
      <span class="filename muted">{$t('topbar.no-notebook')}</span>
    {/if}
  </div>

  <div class="workspaces">
    {#each WORKSPACES as ws (ws.id)}
      <button
        class="tool-btn"
        class:active={$workspace === ws.id}
        aria-pressed={$workspace === ws.id}
        title={$t('topbar.workspace-hint', { name: $t(ws.labelKey as Key), shortcut: ws.shortcut })}
        onclick={() => setWorkspace(ws.id)}>
        {$t(ws.labelKey as Key)}
      </button>
    {/each}
  </div>

  <div class="topbar-actions">
    <!-- with nothing open the start screen is the library -->
    <button
      class="action-btn"
      onclick={() => showLeftTab('notebooks')}
      disabled={!$notebookOpen}
      title={$t('topbar.library-hint')}>
      <Icon name="library" size={14} />
      <span>{$t('topbar.library')}</span>
    </button>
    <button class="action-btn" onclick={() => actions.importFiles()} title={$t('topbar.import-hint')}>
      <Icon name="import" size={14} />
      <span>{$t('topbar.import')}</span>
    </button>
    {#if $notebookOpen && $notebookTex}
      <button class="action-btn" onclick={openInTex} title={$t('topbar.texbrain-hint', { file: $notebookTex })}>
        <Icon name="tex" size={14} />
        <span>{$t('topbar.texbrain')}</span>
      </button>
    {/if}
    <span class="separator"></span>
    <button
      class="action-btn icon-only"
      onclick={() => actions.undo()}
      disabled={!$history.canUndo}
      title={$t('topbar.undo-hint')}
      aria-label={$t('topbar.undo')}>
      <Icon name="undo" size={14} />
    </button>
    <button
      class="action-btn icon-only"
      onclick={() => actions.redo()}
      disabled={!$history.canRedo}
      title={$t('topbar.redo-hint')}
      aria-label={$t('topbar.redo')}>
      <Icon name="redo" size={14} />
    </button>
    <span class="separator"></span>
    <button
      class="action-btn icon-only"
      onclick={() => commandPaletteOpen.set(true)}
      title={$t('topbar.palette-hint')}
      aria-label={$t('topbar.palette')}>
      <Icon name="command" size={14} />
    </button>
    <button
      class="action-btn icon-only"
      onclick={() => dialog.set({ kind: 'preferences' })}
      title={$t('topbar.preferences-hint')}
      aria-label={$t('topbar.preferences')}>
      <Icon name="gear" size={14} />
    </button>
    <button
      class="action-btn icon-only"
      class:on={$presenting}
      onclick={togglePresent}
      title={$t('topbar.present-hint')}
      aria-label={$t('topbar.present')}>
      <Icon name="fullscreen" size={14} />
    </button>
    <a
      class="action-btn icon-only"
      href="https://github.com/swimmingbrain/brainotes"
      target="_blank"
      rel="noopener"
      title={$t('topbar.github')}
      aria-label={$t('topbar.github')}>
      <Icon name="github" size={14} />
    </a>
    <Menu items={exportItems}>
      {#snippet trigger({ toggle })}
        <button class="action-btn accent" onclick={toggle} disabled={!$notebookOpen} title={$t('topbar.export-hint')}>
          <Icon name="export" size={14} />
          <span>{$t('topbar.export')}</span>
        </button>
      {/snippet}
    </Menu>
  </div>
</div>

<style>
  .topbar {
    height: var(--topbar-h);
    background: var(--bg-surface);
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10px;
    flex-shrink: 0;
    gap: 10px;
  }

  .topbar-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    flex: 1;
  }

  .logo {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
    user-select: none;
  }

  .logo-icon {
    display: flex;
    align-items: center;
    color: var(--accent);
  }

  .logo-text {
    font-family: var(--font-brand);
    font-style: italic;
    font-size: 16px;
    color: var(--text-primary);
  }

  .file-info {
    display: flex;
    align-items: center;
    gap: 5px;
    min-width: 0;
  }

  .filename {
    font-size: 12px;
    color: var(--text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: var(--font-editor);
    padding: 1px 4px;
  }

  .filename:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  .filename.muted,
  .filename.muted:hover {
    background: none;
    color: var(--text-muted);
    cursor: default;
  }

  .save-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
    background: var(--success);
  }

  .save-dot.saving {
    background: var(--accent);
    animation: pulse 1.5s infinite;
  }

  .save-dot.failed {
    background: var(--error);
  }

  .workspaces {
    display: flex;
    align-items: center;
    gap: 1px;
    flex-shrink: 0;
  }

  .tool-btn {
    display: flex;
    align-items: center;
    gap: 3px;
    padding: 4px 10px;
    color: var(--text-secondary);
    font-size: 11.5px;
  }

  .tool-btn:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  .tool-btn.active {
    background: var(--accent-dim);
    color: var(--accent-ink);
    box-shadow: inset 0 -2px var(--accent-ink);
  }

  .topbar-actions {
    display: flex;
    align-items: center;
    gap: 2px;
    flex-shrink: 0;
    flex: 1;
    justify-content: flex-end;
  }

  .action-btn {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 5px 10px;
    font-size: 11.5px;
    font-weight: 500;
    color: var(--text-secondary);
    text-decoration: none;
  }

  .action-btn:hover:not(:disabled) {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  .action-btn:disabled {
    opacity: 0.35;
    cursor: default;
  }

  .action-btn.on {
    background: var(--accent-dim);
    color: var(--accent-ink);
    box-shadow: inset 0 -2px var(--accent-ink);
  }

  .action-btn.accent {
    --focus-ring: #4a3426;
    background: var(--accent);
    color: #111;
  }

  .action-btn.accent:hover:not(:disabled) {
    background: var(--accent-hover);
    color: #111;
  }

  .action-btn.icon-only {
    padding: 5px 7px;
  }

  .separator {
    width: 1px;
    height: 16px;
    background: var(--border);
    margin: 0 3px;
    flex-shrink: 0;
  }

  /* the labels are the first thing to go on a narrow window, the icons carry
     the meaning on their own */
  .action-btn span {
    display: none;
  }

  @media (min-width: 768px) {
    .action-btn span {
      display: inline;
    }
  }

  @media (max-width: 600px) {
    .logo-text {
      display: none;
    }

    .workspaces {
      display: none;
    }
  }
</style>
