import { get } from 'svelte/store';
import { plugActions } from './actions';
import { commitText, showNotebook, type Session } from './canvas';
import { Doc, newNotebook } from '$lib/engine/doc';
import type { Item, Notebook, NotebookKind } from '$lib/engine/types';
import { tNow } from '$lib/i18n';
import {
  deleteNotebook,
  getNotebook,
  importNotebook,
  listNotebooks,
  putNotebook,
  type AssetRecord
} from '$lib/storage/db';
import { PageLoader } from '$lib/storage/loader';
import { packItems } from '$lib/storage/pack';
import { dropRescue, keepRescue, recover } from '$lib/storage/rescue';
import { Saver } from '$lib/storage/saver';
import { lockNotebook, unlockNotebook } from './locks';
import {
  activeTool,
  addToast,
  library,
  notebookOpen,
  saveState,
  starting,
  type NotebookSummary
} from '$lib/stores/app';
import { preferences } from '$lib/stores/preferences';

// the notebook open last, empty once it was closed
const LAST_KEY = 'brainotes-last';

let session: Session | null = null;
// one step after the other, a double click must not open two notebooks
let queue: Promise<void> = Promise.resolve();

function run(work: () => Promise<void>): Promise<void> {
  queue = queue.then(work).catch((err) => {
    console.error(err);
    addToast('Something went wrong with the browser storage', 'error');
  });
  return queue;
}

function summary(notebook: Notebook): NotebookSummary {
  return {
    id: notebook.id,
    name: notebook.name,
    kind: notebook.kind,
    pageCount: notebook.pages.length,
    modifiedAt: notebook.updatedAt,
    tex: notebook.tex ?? ''
  };
}

function newestFirst(list: NotebookSummary[]): NotebookSummary[] {
  return list.sort((a, b) => b.modifiedAt - a.modifiedAt);
}

function remember(id: string) {
  try {
    localStorage.setItem(LAST_KEY, id);
  } catch {}
}

function lastOpened(): string | null {
  try {
    return localStorage.getItem(LAST_KEY);
  } catch {
    return null;
  }
}

async function refresh() {
  const all = await listNotebooks();
  library.set(newestFirst(all.map(summary)));
}

// the open notebook's row follows memory, it is added when stored some other way
function updateRow() {
  if (!session) return;
  const row = summary(session.doc.notebook);
  library.update((list) => newestFirst([row, ...list.filter((n) => n.id !== row.id)]));
}

export function uniqueName(base: string): string {
  const names = new Set(get(library).map((n) => n.name));
  if (!names.has(base)) return base;
  let i = 2;
  while (names.has(`${base} ${i}`)) i++;
  return `${base} ${i}`;
}

// ready means the pages are in memory already. the caller holds the lock
function start(notebook: Notebook, ready: boolean) {
  const doc = new Doc(notebook, ready ? {} : null);
  const loader = new PageLoader(doc, (index) =>
    addToast(tNow('toast.storage.page-read-failed', { page: index + 1 }), 'error', 8000)
  );
  const saver = new Saver(doc, {
    state: (state) => {
      saveState.set(state);
      if (state === 'saved') dropRescue(notebook.id);
      // the dot alone is easy to miss, it keeps trying in the meantime
      if (state === 'failed') addToast(tNow('toast.storage.full-retrying'), 'error', 8000);
    },
    saved: updateRow
  });
  session = { doc, loader, saver };
  saveState.set('saved');
  updateRow();
  showNotebook(session);
  notebookOpen.set(true);
  remember(notebook.id);
}

async function stop() {
  const current = session;
  if (!current) return;
  commitText();
  session = null;
  current.loader.close();
  await current.saver.flush();
  // ink drawn while that write ran goes as well
  if (current.saver.pending) await current.saver.flush();
  current.saver.close();
  // a write that failed leaves its pages in local storage for the next open
  if (current.saver.pending) {
    const name = current.doc.notebook.name;
    if (keepRescue(current.saver.unsaved())) {
      addToast(tNow('toast.storage.kept-until-fixed', { name }), 'warning', 8000);
    } else {
      addToast(tNow('toast.storage.could-not-store', { name }), 'error', 8000);
    }
  }
  unlockNotebook(current.doc.notebook.id);
}

function hide() {
  showNotebook(null);
  notebookOpen.set(false);
  saveState.set('saved');
  remember('');
}

// the name in quotes for a toast, another tab may have made the notebook
async function nameOf(id: string): Promise<string> {
  const name = get(library).find((n) => n.id === id)?.name ?? (await getNotebook(id).catch(() => undefined))?.name;
  return name ? `"${name}"` : tNow('word.that-notebook');
}

// quiet leaves out the toast for a notebook that is gone. gives back why it
// did not open, empty when it did
async function openStored(id: string, quiet = false): Promise<string> {
  if (session?.doc.notebook.id === id) return '';
  if (!(await lockNotebook(id))) {
    const problem = tNow('toast.storage.open-elsewhere', { name: await nameOf(id) });
    addToast(problem, 'warning', 5000);
    return problem;
  }
  // the stored copy is older than what the last tab kept, it waits for that
  if (!(await recover(id))) {
    unlockNotebook(id);
    const problem = tNow('toast.storage.pending-changes', { name: await nameOf(id) });
    addToast(problem, 'error', 8000);
    return problem;
  }
  const notebook = await getNotebook(id);
  if (!notebook) {
    unlockNotebook(id);
    const problem = tNow('toast.storage.not-there');
    if (!quiet) addToast(problem, 'warning');
    await refresh();
    return problem;
  }
  await stop();
  start(notebook, false);
  return '';
}

// for code that waits until the notebook is open, it throws with the reason when it did not
export async function openNotebookById(id: string): Promise<void> {
  let problem = '';
  await run(async () => {
    problem = await openStored(id);
  });
  if (problem) throw new Error(problem);
  if (session?.doc.notebook.id !== id) throw new Error(tNow('toast.notebook.unreadable', { name: id }));
}

// a page without items is not written, so a 500 page pdf goes in as one record and its file
async function store(notebook: Notebook, items: Record<string, Item[]> = {}, assets: AssetRecord[] = []) {
  const pages = [];
  for (const meta of notebook.pages) {
    const list = items[meta.id];
    if (list && list.length > 0) pages.push({ id: meta.id, notebookId: notebook.id, ...(await packItems(list)) });
  }
  await importNotebook(notebook, pages, assets);
}

// stored first, so a failed write leaves the open notebook as it was
async function create(kind: NotebookKind, name: string): Promise<Notebook> {
  const notebook = newNotebook(kind, name, get(preferences).paper);
  await store(notebook);
  library.update((list) => [summary(notebook), ...list]);
  return notebook;
}

// stored, opened and waited for. the name gets a number when it is taken already
export async function createNotebook(kind: NotebookKind, name: string): Promise<string> {
  let id = '';
  await run(async () => {
    const notebook = await create(kind, uniqueName(name));
    await lockNotebook(notebook.id);
    await stop();
    start(notebook, true);
    id = notebook.id;
  });
  if (!id) throw new Error('The new notebook could not be stored in the browser');
  return id;
}

// a notebook made somewhere else, from a pdf or a file
export function addNotebook(notebook: Notebook, items: Record<string, Item[]> = {}, assets: AssetRecord[] = []) {
  return run(async () => {
    await store(notebook, items, assets);
    await lockNotebook(notebook.id);
    await stop();
    start(notebook, false);
  });
}

// the very first launch gets a notebook to write in right away. first is
// opened instead of the last one, a link with ?notebook= asks for that
export function startLibrary(first: string | null = null): () => void {
  void navigator.storage?.persist?.().catch(() => {});

  // a tab on its way out may not finish the write, local storage gets it too
  const flush = () => {
    if (session) commitText();
    keepRescue(session?.saver.unsaved() ?? null);
    void session?.saver.flush();
  };
  // coming back to the tab shows what other tabs made in the meantime
  const onvisibility = () => {
    if (document.visibilityState === 'hidden') flush();
    else void run(refresh);
  };
  document.addEventListener('visibilitychange', onvisibility);
  window.addEventListener('pagehide', flush);

  void run(async () => {
    try {
      const all = newestFirst((await listNotebooks()).map(summary));
      library.set(all);
      const last = lastOpened();
      if (first) {
        await openStored(first);
      } else if (all.length === 0 && last === null) {
        const notebook = await create('paper', tNow('word.my-notes'));
        await lockNotebook(notebook.id);
        start(notebook, true);
        activeTool.set('pen');
      } else {
        // no note of the last one means its record got lost, the newest will do
        const id = last ?? all[0]?.id;
        if (id) await openStored(id, true);
      }
    } catch (err) {
      // no storage at all (a locked down browser): notes work but do not stay
      console.error(err);
      addToast(tNow('toast.storage.unavailable'), 'warning', 6000);
      start(newNotebook('paper', tNow('word.my-notes'), get(preferences).paper), true);
    } finally {
      starting.set(false);
    }
  });

  return () => {
    document.removeEventListener('visibilitychange', onvisibility);
    window.removeEventListener('pagehide', flush);
  };
}

plugActions({
  newNotebook: (kind) => {
    // a storage error has had its toast already
    void createNotebook(kind, kind === 'board' ? tNow('word.whiteboard') : tNow('word.notebook')).catch(() => {});
  },
  openNotebook: (id) => {
    void run(async () => {
      await openStored(id);
    });
  },
  closeNotebook: () => {
    void run(async () => {
      await stop();
      hide();
    });
  },
  renameNotebook: (name, id) => {
    if (!id || id === session?.doc.notebook.id) {
      // the saver writes it with the next save
      session?.doc.rename(name);
      updateRow();
      return;
    }
    void run(async () => {
      // a tab with it open would write the old name back, so the lock is held meanwhile
      if (!(await lockNotebook(id))) {
        addToast(tNow('toast.notebook.open-elsewhere-rename', { name: await nameOf(id) }), 'warning', 5000);
        return;
      }
      try {
        const notebook = await getNotebook(id);
        if (!notebook) return;
        notebook.name = name;
        await putNotebook(notebook);
      } finally {
        unlockNotebook(id);
      }
      await refresh();
    });
  },
  deleteNotebook: (id) => {
    void run(async () => {
      if (session?.doc.notebook.id === id) {
        const current = session;
        session = null;
        current.loader.close();
        current.saver.close();
        // a write that was already on its way finishes before the delete
        await current.saver.settled();
        hide();
      } else if (!(await lockNotebook(id))) {
        addToast(tNow('toast.notebook.open-elsewhere-close', { name: await nameOf(id) }), 'warning', 5000);
        return;
      }
      try {
        await deleteNotebook(id);
      } finally {
        unlockNotebook(id);
      }
      dropRescue(id);
      await refresh();
    });
  }
});
