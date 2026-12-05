import { get } from 'svelte/store';
import { actions } from './actions';
import { openNotebookFile } from './notebook-file';
import { PAPER_COLORS } from './paper';
import { togglePresent } from './present';
import { tools, type ToolId } from './tools';
import {
  activeTool,
  dialog,
  notebookName,
  pageIndex,
  setWorkspace,
  showLeftTab,
  toggleLeftPanel,
  toggleRightPanel,
  WORKSPACES,
  type MenuItem,
  type NotebookSummary
} from '$lib/stores/app';
import type { PaperColor, PaperStyle } from '$lib/stores/preferences';
import { connectBridge, disconnectBridge } from '$lib/bridge/connection';
import { askForProject, openInTex } from '$lib/bridge/tex';
import type { Key } from '$lib/i18n/en';
import type { Vars } from '$lib/i18n/types';

// the translate function handed in by the caller, so a command list is rebuilt
// whenever the interface language changes instead of freezing the one it was
// built with
export type Translate = (key: Key, vars?: Vars) => string;

export interface Command {
  id: string;
  label: string;
  shortcut?: string;
  category?: string;
  action: () => void;
}

export const PAPER_STYLES: { id: PaperStyle; labelKey: Key }[] = [
  { id: 'blank', labelKey: 'paper.blank' },
  { id: 'lines', labelKey: 'paper.lines' },
  { id: 'grid', labelKey: 'paper.grid' },
  { id: 'dots', labelKey: 'paper.dots' }
];

export function renameNotebook() {
  dialog.set({ kind: 'rename', target: 'notebook', name: get(notebookName) });
}

export function confirmDeleteNotebook(notebook: NotebookSummary, t: Translate) {
  const board = notebook.kind === 'board';
  const what = board ? t('word.board-cap') : t('word.page-cap');
  dialog.set({
    kind: 'confirm',
    title: board ? t('confirm.delete-board') : t('confirm.delete-notebook'),
    message: t('confirm.delete-notebook-message', { name: notebook.name, what }),
    confirm: t('menu.delete'),
    danger: true,
    onconfirm: () => actions.deleteNotebook(notebook.id)
  });
}

export function notebookMenu(notebook: NotebookSummary, t: Translate): MenuItem[] {
  return [
    { labelKey: 'menu.open', action: () => actions.openNotebook(notebook.id) },
    {
      labelKey: 'menu.rename',
      action: () => dialog.set({ kind: 'rename', target: 'notebook', id: notebook.id, name: notebook.name })
    },
    { separator: true },
    { labelKey: 'menu.delete', danger: true, action: () => confirmDeleteNotebook(notebook, t) }
  ];
}

// the shortcut strings are only labels, the keys are bound in shortcuts.ts
export function buildCommands(visible: Record<ToolId, boolean>, t: Translate): Command[] {
  const c = (id: string, label: string, category: string, action: () => unknown, shortcut?: string): Command => ({
    id,
    label,
    category,
    shortcut,
    action: () => void action()
  });

  const catNotebook = t('command.category.notebook');
  const catPages = t('command.category.pages');
  const catEdit = t('command.category.edit');
  const catView = t('command.category.view');

  const commands: Command[] = [
    c('new-notebook', t('command.new-notebook'), catNotebook, () => actions.newNotebook('paper')),
    c('new-whiteboard', t('command.new-whiteboard'), catNotebook, () => actions.newNotebook('board')),
    c('rename-notebook', t('command.rename-notebook'), catNotebook, () =>
      renameNotebook()
    ),
    c('library', t('command.library'), catNotebook, () => showLeftTab('notebooks')),
    c('close-notebook', t('command.close-notebook'), catNotebook, () => actions.closeNotebook()),
    c('import', t('command.import'), catNotebook, () => actions.importFiles(), 'Ctrl+O'),
    c('open-reference', t('command.open-reference'), catNotebook, () => actions.openReference()),
    c('open-file', t('command.open-file'), catNotebook, openNotebookFile),
    c('export-pdf', t('command.export-pdf'), catNotebook, () => actions.exportNotebook('pdf', 'all')),
    c('export-pdf-page', t('command.export-pdf-page'), catNotebook, () =>
      actions.exportNotebook('pdf', 'page')
    ),
    c('export-png', t('command.export-png'), catNotebook, () => actions.exportNotebook('png', 'page')),
    c('export-file', t('command.export-file'), catNotebook, () => actions.exportNotebook('brainotes')),
    c('link-tex', t('command.link-tex'), catNotebook, askForProject),
    c('open-tex', t('command.open-tex'), catNotebook, openInTex),

    c('new-page', t('command.new-page'), catPages, () => actions.newPage(), 'Ctrl+Enter'),
    c('next-page', t('command.next-page'), catPages, () => actions.nextPage(), 'PageDown'),
    c('previous-page', t('command.previous-page'), catPages, () => actions.previousPage(), 'PageUp'),
    c('duplicate-page', t('command.duplicate-page'), catPages, () => actions.duplicatePage(get(pageIndex))),
    c('delete-page', t('command.delete-page'), catPages, () => actions.deletePage(get(pageIndex))),

    c('undo', t('command.undo'), catEdit, () => actions.undo(), 'Ctrl+Z'),
    c('redo', t('command.redo'), catEdit, () => actions.redo(), 'Ctrl+Shift+Z'),
    c('select-all', t('command.select-all'), catEdit, () => actions.selectAll(), 'Ctrl+A'),
    c('copy', t('command.copy'), catEdit, () => actions.copySelection(), 'Ctrl+C'),
    c('cut', t('command.cut'), catEdit, () => actions.cutSelection(), 'Ctrl+X'),
    c('paste', t('command.paste'), catEdit, () => actions.paste(), 'Ctrl+V'),
    c('duplicate', t('command.duplicate'), catEdit, () => actions.duplicateSelection(), 'Ctrl+D'),
    c('delete', t('command.delete'), catEdit, () => actions.deleteSelection(), 'Delete'),
    c('deselect', t('command.deselect'), catEdit, () => actions.clearSelection(), 'Escape'),
    c('insert-image', t('command.insert-image'), catEdit, () => actions.insertImage()),

    c('zoom-in', t('command.zoom-in'), catView, () => actions.zoomIn(), 'Ctrl+='),
    c('zoom-out', t('command.zoom-out'), catView, () => actions.zoomOut(), 'Ctrl+-'),
    c('zoom-reset', t('command.zoom-reset'), catView, () => actions.zoomReset(), 'Ctrl+0'),
    c('zoom-fit-page', t('command.zoom-fit-page'), catView, () => actions.zoomFitPage()),
    c('toggle-left', t('command.toggle-left'), catView, toggleLeftPanel, 'Ctrl+B'),
    c('toggle-right', t('command.toggle-right'), catView, toggleRightPanel, 'Ctrl+Alt+B'),
    c('present', t('command.present'), catView, togglePresent, 'Ctrl+Shift+F'),
    c('shortcuts', t('command.shortcuts'), catView, () => dialog.set({ kind: 'shortcuts' }), 'Shift+/'),
    c('preferences', t('command.preferences'), catView, () => dialog.set({ kind: 'preferences' }), 'Ctrl+,'),
    c('bridge-connect', t('command.bridge-connect'), catView, connectBridge),
    c('bridge-disconnect', t('command.bridge-disconnect'), catView, disconnectBridge)
  ];

  for (const ws of WORKSPACES) {
    commands.push(
      c(
        `workspace-${ws.id}`,
        t('command.workspace', { name: t(ws.labelKey as Key) }),
        catView,
        () => setWorkspace(ws.id),
        ws.shortcut
      )
    );
  }
  for (const style of PAPER_STYLES) {
    commands.push(
      c(`paper-${style.id}`, t('command.paper', { name: t(style.labelKey) }), catPages, () =>
        actions.setPaperStyle(style.id)
      )
    );
  }
  for (const color of Object.keys(PAPER_COLORS) as PaperColor[]) {
    commands.push(
      c(
        `paper-${color}`,
        t('command.paper-color', { name: t(PAPER_COLORS[color].labelKey as Key) }),
        catPages,
        () => actions.setPaperColor(color)
      )
    );
  }
  const catTools = t('command.category.tools');
  for (const tool of tools) {
    if (!visible[tool.id]) continue;
    commands.push(
      c(`tool-${tool.id}`, t('command.tool', { name: t(tool.labelKey as Key) }), catTools, () =>
        activeTool.set(tool.id)
      , tool.shortcut)
    );
  }

  // runs once the palette closed, so a dialog it opens does not fight it for the keyboard
  return commands.map((cmd) => ({ ...cmd, action: () => queueMicrotask(cmd.action) }));
}
