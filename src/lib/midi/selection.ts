import { useSyncExternalStore } from 'react';

let selectedId = '';
const listeners = new Set<() => void>();

export function getMidiSelection(): string { return selectedId; }
export function setMidiSelection(id: string): void {
  if (id === selectedId) return;
  selectedId = id;
  listeners.forEach(listener => listener());
}
function subscribe(listener: () => void): () => void { listeners.add(listener); return () => { listeners.delete(listener); }; }
/** Shared selection of the MIDI clip on the arrangement, so the timeline and inspector agree without a project-schema change. */
export function useMidiSelection(): string { return useSyncExternalStore(subscribe, getMidiSelection, getMidiSelection); }
