import { addToast } from '$lib/stores/app';
import { preferences, type PenPreset, type PenType } from '$lib/stores/preferences';
import { tNow } from '$lib/i18n';
import type { Key } from '$lib/i18n/en';
import { sameColor } from './colors';

type Pen = Omit<PenPreset, 'id'>;

// labels are dictionary keys, resolved where the list is drawn
export const PEN_TYPE_OPTIONS: { value: PenType; labelKey: Key }[] = [
  { value: 'ballpoint', labelKey: 'pen.ballpoint' },
  { value: 'fountain', labelKey: 'pen.fountain' },
  { value: 'marker', labelKey: 'pen.marker' },
  { value: 'pencil', labelKey: 'pen.pencil' },
  { value: 'highlighter', labelKey: 'pen.highlighter' }
];

export function samePen(a: Pen, b: Pen): boolean {
  return a.type === b.type && sameColor(a.color, b.color) && a.size === b.size;
}

export function newPenId(): string {
  return `pen-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
}

export function addFavourite(pen: Pen) {
  let added = false;
  preferences.update((p) => {
    if (p.pens.some((x) => samePen(x, pen))) return p;
    added = true;
    return { ...p, pens: [...p.pens, { id: newPenId(), ...pen }] };
  });
  addToast(
    added ? tNow('toast.pen.favourite-added') : tNow('toast.pen.favourite-exists'),
    added ? 'success' : 'info'
  );
}

// the default pen has to be a favourite, so it becomes one on the way
export function makeDefaultPen(pen: Pen) {
  preferences.update((p) => {
    const match = p.pens.find((x) => samePen(x, pen));
    if (match) return { ...p, defaultPen: match.id };
    const fresh = { id: newPenId(), ...pen };
    return { ...p, pens: [...p.pens, fresh], defaultPen: fresh.id };
  });
  addToast(tNow('pens.ready'), 'success');
}
