import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { CITIES, type Place } from './places';

export type Dua = { id: string; text: string; at: number; answered?: number };
export type SavedBayan = { id: string; title: string; url: string };
export type State = {
  place: Place;
  method: 'Karachi' | 'UmmAlQura' | 'MuslimWorldLeague' | 'NorthAmerica' | 'Egyptian';
  hanafi: boolean;
  hijriShift: number;
  urdu: boolean;
  english: boolean;
  haptics: boolean;
  sound: 'rain' | 'river' | 'sea' | 'wind' | 'off';
  minutes: number; // 0 = until I stop
  prayed: Record<string, string[]>;
  dhikr: { id: string; count: number; day: string; today: number; total: number };
  lastRead?: { surah: number; ayah: number };
  duas: Dua[];
  bayans: SavedBayan[];
};

const KEY = 'sakinah-v1';
let state: State = {
  place: CITIES[0], method: 'Karachi', hanafi: true, hijriShift: 0, urdu: true, english: true, haptics: true,
  sound: 'rain', minutes: 5, prayed: {}, dhikr: { id: 'subhan', count: 0, day: '', today: 0, total: 0 }, duas: [], bayans: [],
};
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export async function loadStore() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) state = { ...state, ...JSON.parse(raw) };
  } catch {}
  emit();
}
let timer: ReturnType<typeof setTimeout> | undefined;
export function set(patch: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  emit();
  clearTimeout(timer);
  timer = setTimeout(() => AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {}), 250);
}
export const get = () => state;
export const useStore = () => useSyncExternalStore((f) => (subs.add(f), () => void subs.delete(f)), get, get);
