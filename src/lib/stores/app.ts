import { derived, get, writable } from 'svelte/store';
import { browser } from '$app/environment';
import { preferences, type PaperColor, type PaperStyle, type PenPreset, type PenType } from './preferences';
import type { ToolId } from '$lib/editor/tools';

export type ToastType = 'info' | 'success' | 'warning' | 'error';

export const toasts = writable<Array<{ id: string; message: string; type: ToastType }>>([]);

let toastId = 0;
export function addToast(message: string, type: ToastType = 'info', duration = 3000) {
  const id = String(++toastId);
  toasts.update((t) => [...t, { id, message, type }]);
  if (duration > 0) {
    setTimeout(() => {
      toasts.update((t) => t.filter((toast) => toast.id !== id));
    }, duration);
  }
  return id;
}

export function updateToast(id: string, message: string) {
  toasts.update((t) => t.map((toast) => (toast.id === id ? { ...toast, message } : toast)));
}

export function dismissToast(id: string) {
  toasts.update((t) => t.filter((toast) => toast.id !== id));
}

export const commandPaletteOpen = writable(false);

export type PreferencesCategory = 'general' | 'tools' | 'pens' | 'paper' | 'input';

export type Dialog =
  | { kind: 'preferences'; category?: PreferencesCategory }
  | { kind: 'shortcuts' }
  // no id means the notebook that is open right now
  | { kind: 'rename'; target: 'notebook'; id?: string; name: string }
  | { kind: 'confirm'; title: string; message: string; confirm: string; danger?: boolean; onconfirm: () => void }
  // read the pdfs on the side or write on them
  | { kind: 'pdf'; files: File[] }
  // the texbrain project of the open notebook
  | { kind: 'link'; tex: string };

export const dialog = writable<Dialog | null>(null);

export interface MenuItem {
  // content comes from the dictionary and is resolved where the menu is drawn,
  // so a menu already on screen follows the interface language too
  labelKey?: string;
  labelVars?: Record<string, string | number>;
  // literal text, only for items whose label is data rather than interface
  // copy; Menu prefers labelKey when both are set
  label?: string;
  shortcut?: string;
  disabled?: boolean;
  danger?: boolean;
  separator?: boolean;
  checked?: boolean;
  action?: () => void;
  children?: MenuItem[];
}

export const contextMenu = writable<{ x: number; y: number; items: MenuItem[] } | null>(null);

export type Workspace = 'notes' | 'study' | 'board';

export const WORKSPACES: { id: Workspace; labelKey: string; shortcut: string }[] = [
  { id: 'notes', labelKey: 'workspace.notes', shortcut: 'Ctrl+1' },
  { id: 'study', labelKey: 'workspace.study', shortcut: 'Ctrl+2' },
  { id: 'board', labelKey: 'workspace.board', shortcut: 'Ctrl+3' }
];

export const workspace = writable<Workspace>(get(preferences).workspace);

export type LeftPanelTab = 'pages' | 'notebooks';
export const leftPanelTab = writable<LeftPanelTab>('pages');

export interface PanelLayout {
  leftOpen: boolean;
  rightOpen: boolean;
  leftWidth: number;
  // a share of the main area, the reference panel grows with the window
  rightShare: number;
}

export const MIN_LEFT = 160;
export const MIN_RIGHT = 300;

const LAYOUT_KEY = 'brainotes-layout';

// a workspace picks which panels are open, only the widths are remembered
function defaultLayout(): Record<Workspace, PanelLayout> {
  return {
    notes: { leftOpen: true, rightOpen: false, leftWidth: 220, rightShare: 0.45 },
    study: { leftOpen: false, rightOpen: true, leftWidth: 220, rightShare: 0.45 },
    board: { leftOpen: false, rightOpen: false, leftWidth: 220, rightShare: 0.45 }
  };
}

function readLayout(): Record<Workspace, PanelLayout> {
  const layout = defaultLayout();
  if (!browser) return layout;
  try {
    const stored = JSON.parse(localStorage.getItem(LAYOUT_KEY) ?? 'null');
    if (!stored || typeof stored !== 'object') return layout;
    for (const ws of Object.keys(layout) as Workspace[]) {
      const saved = stored[ws];
      if (!saved || typeof saved !== 'object') continue;
      const entry = layout[ws];
      if (typeof saved.leftWidth === 'number') entry.leftWidth = Math.max(MIN_LEFT, saved.leftWidth);
      if (typeof saved.rightShare === 'number') entry.rightShare = Math.max(0.1, Math.min(0.8, saved.rightShare));
    }
  } catch {}
  return layout;
}

function createLayout() {
  const { subscribe, update } = writable(readLayout());

  return {
    subscribe,
    update(fn: (layout: Record<Workspace, PanelLayout>) => Record<Workspace, PanelLayout>) {
      update((current) => {
        const next = fn(current);
        if (browser) {
          try {
            localStorage.setItem(LAYOUT_KEY, JSON.stringify(next));
          } catch {}
        }
        return next;
      });
    }
  };
}

export const layout = createLayout();

type PanelSide = 'left' | 'right';

export const compactPanels = writable(false);
const drawer = writable<PanelSide | null>(null);

export const panels = derived(
  [layout, workspace, compactPanels, drawer],
  ([$layout, $workspace, $compact, $drawer]) => {
    const desktop = $layout[$workspace];
    if (!$compact) return desktop;
    return { ...desktop, leftOpen: $drawer === 'left', rightOpen: $drawer === 'right' };
  }
);

export function updatePanels(fn: (panels: PanelLayout) => PanelLayout) {
  const ws = get(workspace);
  layout.update((all) => ({ ...all, [ws]: fn(all[ws]) }));
}

// panels toggled by hand would make two workspaces look the same, so a switch
// always goes back to the panels of that workspace
export function setWorkspace(ws: Workspace) {
  const fresh = defaultLayout()[ws];
  if (get(compactPanels)) drawer.set(fresh.leftOpen ? 'left' : fresh.rightOpen ? 'right' : null);
  layout.update((all) => ({
    ...all,
    [ws]: { ...all[ws], leftOpen: fresh.leftOpen, rightOpen: fresh.rightOpen }
  }));
  workspace.set(ws);
}

function setPanel(side: PanelSide, open: boolean) {
  if (get(compactPanels)) {
    drawer.update((current) => (open ? side : current === side ? null : current));
  } else {
    updatePanels((p) => ({ ...p, [side === 'left' ? 'leftOpen' : 'rightOpen']: open }));
  }
}

export function toggleLeftPanel() {
  setPanel('left', !get(panels).leftOpen);
}

export function toggleRightPanel() {
  setPanel('right', !get(panels).rightOpen);
}

export function showRightPanel() {
  setPanel('right', true);
}

export function showLeftTab(tab: LeftPanelTab) {
  leftPanelTab.set(tab);
  setPanel('left', true);
}

export const activeTool = writable<ToolId>('pen');

// a tool hidden in the preferences is out of reach of its key as well
export function selectTool(id: ToolId) {
  if (!get(preferences).tools[id]) return;
  activeTool.set(id);
}

export type InkType = Exclude<PenType, 'highlighter'>;
export type ShapeKind = 'line' | 'arrow' | 'rectangle' | 'ellipse';
export type EraserMode = 'stroke' | 'area';

// pen and highlighter keep their own color and size, switching loses nothing
export interface ToolOptions {
  penType: InkType;
  penColor: string;
  penSize: number;
  highlighterColor: string;
  highlighterSize: number;
  eraserMode: EraserMode;
  eraserSize: number;
  eraseHighlighterOnly: boolean;
  shapeKind: ShapeKind;
  shapeColor: string;
  shapeSize: number;
  textColor: string;
  textSize: number;
}

function startOptions(): ToolOptions {
  const prefs = get(preferences);
  const chosen = prefs.pens.find((p) => p.id === prefs.defaultPen) ?? prefs.pens[0];
  const ink = chosen.type !== 'highlighter' ? chosen : prefs.pens.find((p) => p.type !== 'highlighter');
  const marker = chosen.type === 'highlighter' ? chosen : prefs.pens.find((p) => p.type === 'highlighter');
  const inkColor = ink?.color ?? '#1f1f22';
  return {
    penType: ink && ink.type !== 'highlighter' ? ink.type : 'ballpoint',
    penColor: inkColor,
    penSize: ink?.size ?? 2,
    highlighterColor: marker?.color ?? '#ffd43b',
    highlighterSize: marker?.size ?? 18,
    eraserMode: 'stroke',
    eraserSize: 16,
    eraseHighlighterOnly: false,
    shapeKind: 'rectangle',
    shapeColor: inkColor,
    shapeSize: 2.5,
    textColor: inkColor,
    textSize: 18
  };
}

export const toolOptions = writable<ToolOptions>(startOptions());

export function setToolOption<K extends keyof ToolOptions>(key: K, value: ToolOptions[K]) {
  toolOptions.update((o) => ({ ...o, [key]: value }));
}

// a favourite pen is a whole setup: the tool, the type, the color and the size
export function usePen(pen: Omit<PenPreset, 'id'>) {
  if (pen.type === 'highlighter') {
    toolOptions.update((o) => ({ ...o, highlighterColor: pen.color, highlighterSize: pen.size }));
    activeTool.set('highlighter');
  } else {
    const type = pen.type;
    toolOptions.update((o) => ({ ...o, penType: type, penColor: pen.color, penSize: pen.size }));
    activeTool.set('pen');
  }
}

export function currentPen(tool: ToolId, o: ToolOptions): Omit<PenPreset, 'id'> {
  if (tool === 'highlighter') return { type: 'highlighter', color: o.highlighterColor, size: o.highlighterSize };
  return { type: o.penType, color: o.penColor, size: o.penSize };
}

// mirrors of the open notebook, only the canvas and the storage write them
export type SaveState = 'saved' | 'saving' | 'failed';
export type InputType = 'pen' | 'mouse' | 'touch';
export type NotebookKind = 'paper' | 'board';

export interface NotebookSummary {
  id: string;
  name: string;
  kind: NotebookKind;
  pageCount: number;
  modifiedAt: number;
  // the linked texbrain project, empty when there is none
  tex: string;
}

export interface PageInfo {
  id: string;
  w: number;
  h: number;
}

// true until the library is read and the last notebook is open again
export const starting = writable(true);
export const notebookOpen = writable(false);
export const notebookId = writable('');
export const notebookName = writable('');
export const notebookKind = writable<NotebookKind>('paper');
export const notebookTex = writable('');
export const pageList = writable<PageInfo[]>([]);
export const paperStyle = writable<PaperStyle>(get(preferences).paper.style);
export const paperColor = writable<PaperColor>(get(preferences).paper.color);
export const zoomPercent = writable(100);
export const pageIndex = writable(0);
export const pageCount = writable(1);
export const itemCount = writable(0);
export const selectionCount = writable(0);
export const saveState = writable<SaveState>('saved');
export const inputType = writable<InputType>('mouse');
export const history = writable({ canUndo: false, canRedo: false });
export const library = writable<NotebookSummary[]>([]);
