export type ToolId = 'select' | 'pen' | 'highlighter' | 'eraser' | 'shape' | 'text' | 'image' | 'snip' | 'laser' | 'hand';

export interface Tool {
  id: ToolId;
  // a key into the i18n dictionary; the name itself is resolved where it is
  // shown, so switching language updates it without rebuilding this list
  labelKey: string;
  shortcut: string;
  // css cursor the canvas shows while the tool is active
  cursor: string;
  // key into the icon set of ui/Icon.svelte
  icon: string;
}

// the order of the rail, the tools you write with sit at the top
export const tools: Tool[] = [
  { id: 'select', labelKey: 'tool.select', shortcut: 'V', cursor: 'default', icon: 'lasso' },
  { id: 'pen', labelKey: 'tool.pen', shortcut: 'P', cursor: 'crosshair', icon: 'pen' },
  { id: 'highlighter', labelKey: 'tool.highlighter', shortcut: 'H', cursor: 'crosshair', icon: 'highlighter' },
  { id: 'eraser', labelKey: 'tool.eraser', shortcut: 'E', cursor: 'cell', icon: 'eraser' },
  { id: 'shape', labelKey: 'tool.shape', shortcut: 'S', cursor: 'crosshair', icon: 'shape' },
  { id: 'text', labelKey: 'tool.text', shortcut: 'T', cursor: 'text', icon: 'text' },
  { id: 'image', labelKey: 'tool.image', shortcut: 'I', cursor: 'copy', icon: 'image' },
  { id: 'snip', labelKey: 'tool.snip', shortcut: 'X', cursor: 'crosshair', icon: 'snip' },
  { id: 'laser', labelKey: 'tool.laser', shortcut: 'L', cursor: 'crosshair', icon: 'laser' },
  { id: 'hand', labelKey: 'tool.hand', shortcut: 'G', cursor: 'grab', icon: 'hand' }
];

export function toolById(id: ToolId): Tool {
  const tool = tools.find((t) => t.id === id);
  // unreachable by the id type, so callers never deal with undefined
  return tool ?? tools[0];
}
