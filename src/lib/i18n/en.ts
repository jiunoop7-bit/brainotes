// English is the base dictionary. Every other language must cover every key
// here; the tests fail if one goes missing or if a language invents a key.
//
// This round seeds the vocabulary the UI needs. It is deliberately not yet
// wired into any component: the components keep their English literals until
// the translation round, so nothing can regress here.
//
// Conventions
//   - Flat keys, dotted by area: `tool.pen`, `toast.bridge.connected`.
//   - Placeholders are `{name}` and are filled by `translate()`.
//   - Never put a user's note text, file name or id inside a string; pass it
//     as a placeholder instead.
//   - Short labels stay lowercase-with-caps-as-in-English; sentence-case the
//     long ones as the original does.

import type { Dict } from './types';

export const en = {
  // ── brand ────────────────────────────────────────────────────────────────
  'brand.name': 'braiNOTES',

  // ── workspaces ───────────────────────────────────────────────────────────
  'workspace.notes': 'Notes',
  'workspace.study': 'Study',
  'workspace.board': 'Board',

  // ── tools ────────────────────────────────────────────────────────────────
  'tool.select': 'Lasso select',
  'tool.pen': 'Pen',
  'tool.highlighter': 'Highlighter',
  'tool.eraser': 'Eraser',
  'tool.shape': 'Shape',
  'tool.text': 'Text',
  'tool.image': 'Image',
  'tool.snip': 'Snip',
  'tool.laser': 'Laser',
  'tool.hand': 'Hand',

  // ── pen types ────────────────────────────────────────────────────────────
  'pen.ballpoint': 'Ballpoint',
  'pen.fountain': 'Fountain',
  'pen.marker': 'Marker',
  'pen.pencil': 'Pencil',
  'pen.highlighter': 'Highlighter',

  // ── paper ────────────────────────────────────────────────────────────────
  'paper.blank': 'Blank',
  'paper.lines': 'Lines',
  'paper.grid': 'Grid',
  'paper.dots': 'Dots',
  'paper.color.white': 'White',
  'paper.color.cream': 'Cream',
  'paper.color.dark': 'Dark',
  'paper.size.a4': 'A4',
  'paper.size.letter': 'Letter',
  'paper.size.wide': 'Wide',
  'paper.spacing': 'Spacing',

  // ── top bar ──────────────────────────────────────────────────────────────
  'topbar.rename': 'Rename the notebook',
  'topbar.no-notebook': 'No notebook',
  'topbar.library': 'Library',
  'topbar.library-hint': 'Your notebooks in this browser',
  'topbar.import': 'Import',
  'topbar.import-hint': 'Import a PDF or images (Ctrl+O)',
  'topbar.export': 'Export',
  'topbar.export-hint': 'Export the notebook',
  'topbar.undo': 'Undo',
  'topbar.redo': 'Redo',
  'topbar.palette': 'Command palette',
  'topbar.palette-hint': 'Command palette (Ctrl+K)',
  'topbar.preferences': 'Preferences',
  'topbar.preferences-hint': 'Preferences (Ctrl+,)',
  'topbar.present': 'Present',
  'topbar.present-hint': 'Present in fullscreen (Ctrl+Shift+F)',
  'topbar.github': 'GitHub',
  'topbar.texbrain': 'TeXbrain',
  'topbar.texbrain-hint': 'Open {file} in TeXbrain',

  // ── panels ───────────────────────────────────────────────────────────────
  'panel.pages': 'Pages',
  'panel.notebooks': 'Notebooks',
  'panel.reference': 'Reference',
  'panel.new-page': 'New page',
  'panel.duplicate-page': 'Duplicate this page',
  'panel.delete-page': 'Delete this page',
  'panel.page-number': 'Page {number}',
  'panel.search': 'Search',
  'panel.empty-notebooks': 'No notebooks yet',
  'panel.empty-pages': 'No pages yet',

  // ── status bar ───────────────────────────────────────────────────────────
  'status.zoom': 'Zoom',
  'status.page': 'Page',
  'status.pen-pressure': 'Pressure',
  'status.saved': 'Saved',
  'status.saving': 'Saving…',

  // ── zoom ─────────────────────────────────────────────────────────────────
  'zoom.in': 'Zoom in',
  'zoom.out': 'Zoom out',
  'zoom.reset': 'Fit the page width',
  'zoom.fit': 'Fit',

  // ── commands (palette) ───────────────────────────────────────────────────
  'command.category.notebook': 'Notebook',
  'command.category.pages': 'Pages',
  'command.category.edit': 'Edit',
  'command.category.view': 'View',
  'command.new-notebook': 'New notebook',
  'command.new-whiteboard': 'New whiteboard',
  'command.rename-notebook': 'Rename notebook',
  'command.library': 'Show the library',
  'command.close-notebook': 'Close notebook',
  'command.import': 'Import a PDF or images',
  'command.open-reference': 'Open a PDF on the side',
  'command.open-file': 'Open a .brainotes file',
  'command.export-pdf': 'Export as PDF',
  'command.export-pdf-page': 'Export this page as PDF',
  'command.export-png': 'Export this page as PNG',
  'command.export-file': 'Export a .brainotes file',
  'command.link-tex': 'Link TeXbrain project',
  'command.open-tex': 'Open in TeXbrain',
  'command.new-page': 'New page',
  'command.next-page': 'Next page',
  'command.previous-page': 'Previous page',
  'command.duplicate-page': 'Duplicate this page',
  'command.delete-page': 'Delete this page',
  'command.undo': 'Undo',
  'command.redo': 'Redo',
  'command.select-all': 'Select all',
  'command.copy': 'Copy selection',
  'command.cut': 'Cut selection',
  'command.paste': 'Paste',
  'command.duplicate': 'Duplicate selection',
  'command.delete': 'Delete selection',
  'command.deselect': 'Clear the selection',
  'command.insert-image': 'Insert a picture',
  'command.zoom-in': 'Zoom in',
  'command.zoom-out': 'Zoom out',
  'command.zoom-reset': 'Fit the page width',
  'command.toggle-left': 'Toggle the pages panel',
  'command.toggle-right': 'Toggle the reference panel',
  'command.present': 'Present (fullscreen)',
  'command.shortcuts': 'Keyboard shortcuts',
  'command.preferences': 'Preferences',
  'command.bridge-connect': 'Bridge: connect',
  'command.bridge-disconnect': 'Bridge: disconnect',

  // ── menus ────────────────────────────────────────────────────────────────
  'menu.rename': 'Rename',
  'menu.duplicate': 'Duplicate',
  'menu.delete': 'Delete',
  'menu.export': 'Export',
  'menu.close': 'Close',
  'menu.open': 'Open',

  // ── dialogs ──────────────────────────────────────────────────────────────
  'dialog.ok': 'OK',
  'dialog.cancel': 'Cancel',
  'dialog.confirm': 'Confirm',
  'dialog.close': 'Close',
  'dialog.save': 'Save',
  'dialog.done': 'Done',
  'dialog.rename.title': 'Rename',
  'dialog.rename.notebook': 'Notebook name',
  'dialog.rename.page': 'Page name',
  'dialog.confirm.title': 'Are you sure?',
  'dialog.shortcuts.title': 'Keyboard shortcuts',
  'dialog.preferences.title': 'Preferences',
  'dialog.link.title': 'Link',
  'dialog.link.url': 'Address',
  'dialog.link.text': 'Text',
  'dialog.pdf.title': 'PDF',

  // ── preferences ──────────────────────────────────────────────────────────
  'prefs.general': 'General',
  'prefs.input': 'Input',
  'prefs.paper': 'Paper',
  'prefs.pens': 'Pens',
  'prefs.tools': 'Tools',
  'prefs.language': 'Language',
  'prefs.language.hint': 'The language of the interface. Your notes are never translated.',
  'prefs.language.en': 'English',
  'prefs.language.zh-CN': '简体中文',
  'prefs.finger-draws': 'Draw with a finger',
  'prefs.pressure': 'Pen pressure',
  'prefs.smoothing': 'Stroke smoothing',
  'prefs.hold-to-snap': 'Hold to snap',
  'prefs.ink-trail': 'Ink trail',
  'prefs.pen-diagnostics': 'Pen diagnostics',
  'prefs.bridge': 'Bridge',
  'prefs.bridge-port': 'Bridge port',
  'prefs.pdf-drop': 'What a dropped PDF becomes',
  'prefs.pdf-layout': 'How a PDF page is laid out',
  'prefs.default-pen': 'Default pen',

  // ── import / export ──────────────────────────────────────────────────────
  'io.import': 'Import',
  'io.export': 'Export',
  'io.import.pdf': 'Import a PDF',
  'io.import.image': 'Import an image',
  'io.export.pdf': 'Export as PDF',
  'io.export.png': 'Export as PNG',
  'io.export.file': 'Export a .brainotes file',

  // ── toasts ───────────────────────────────────────────────────────────────
  'toast.bridge.connected': 'Bridge connected',
  'toast.bridge.disconnected': 'Bridge disconnected',
  'toast.bridge.permission':
    'If the browser asks whether this site may connect to apps on this device, allow it, the bridge needs that',
  'toast.bridge.taken-over': 'Another tab took over the bridge',
  'toast.open-notebook-first': 'Open a notebook first',
  'toast.export.running': 'An export is already running',
  'toast.export.start': 'Exporting {label}…',
  'toast.export.done': 'Exported {label}',
  'toast.export.stopped': 'The {label} export stopped before it was done',
  'toast.export.failed': 'The {label} could not be exported',
  'toast.image.store-failed': 'That picture could not be stored in the browser',
  'toast.image.read-failed': 'That picture could not be read',
  'toast.import.unsupported': 'Only pdfs, pictures and .brainotes files can be imported',
  'toast.storage.error': 'Something went wrong with the browser storage',
  'toast.storage.page-read-failed': 'Page {page} could not be read from the browser storage',
  'toast.storage.full-retrying': 'Could not save, the browser storage may be full. Trying again…',
  'toast.storage.kept-until-fixed': 'The last changes to "{name}" are kept until the browser storage works again',
  'toast.storage.could-not-store': 'The last changes to "{name}" could not be stored',
  'toast.storage.unavailable': 'This browser does not let brainotes keep your notes',
  'toast.notebook.open-elsewhere-rename': '{name} is open in another tab, rename it there',
  'toast.notebook.open-elsewhere-close': '{name} is open in another tab, close it there first',
  'toast.notebook.opening': 'Opening {name}…',
  'toast.notebook.needs-newer': '{name} needs a newer braiNOTES',
  'toast.notebook.unreadable': '{name} is not a notebook braiNOTES can read',
  'toast.pdf.reading': 'Reading {name}…',
  'toast.pdf.locked': '{name} is locked with a password',
  'toast.pdf.unreadable': '{name} could not be read as a pdf',
  'toast.canvas.draw-failed': 'Drawing the page failed: {reason}',

  // ── errors ───────────────────────────────────────────────────────────────
  'error.file.not-zip': 'not a zip file',
  'error.file.not-brainotes': 'not a brainotes file',
  'error.file.newer-version': 'made by a newer version',
  'error.file.broken-notebook': 'the notebook in it is broken',
  'error.page-not-found': 'Page not found',
  'error.generic': 'Something went wrong',

  // ── accessibility labels ─────────────────────────────────────────────────
  'a11y.close': 'Close',
  'a11y.open': 'Open',
  'a11y.menu': 'Menu',
  'a11y.more': 'More',
  'a11y.search': 'Search',
  'a11y.settings': 'Settings',
  'a11y.next-page': 'Next page',
  'a11y.previous-page': 'Previous page',
  'a11y.zoom-in': 'Zoom in',
  'a11y.zoom-out': 'Zoom out',
  'a11y.toggle-panel': 'Toggle panel'
} satisfies Dict;

export type Key = keyof typeof en;
