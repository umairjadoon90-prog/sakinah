import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { get, type State } from './store';

const FILES = {
  rain: require('../assets/sound/rain.wav'), river: require('../assets/sound/river.wav'),
  sea: require('../assets/sound/sea.wav'), wind: require('../assets/sound/wind.wav'),
};
export const initAudio = () => {
  // Safari: recite even when the iPhone's silent switch is on.
  const nav = (globalThis as any).navigator;
  if (Platform.OS === 'web' && nav?.audioSession) try { nav.audioSession.type = 'playback'; } catch {}
  return setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {});
};

let bed: AudioPlayer | undefined, fade: ReturnType<typeof setInterval> | undefined;
function glide(p: AudioPlayer, to: number, ms: number, done?: () => void) {
  clearInterval(fade);
  const from = p.volume, steps = Math.max(1, Math.round(ms / 60)); let i = 0;
  fade = setInterval(() => {
    i++;
    try { p.volume = from + ((to - from) * i) / steps; } catch {}
    if (i >= steps) { clearInterval(fade); done?.(); }
  }, 60);
}
export function ambient(name: State['sound']) {
  clearInterval(fade);
  try { bed?.remove(); } catch {}
  bed = undefined;
  if (name === 'off') return;
  const p = (bed = createAudioPlayer(FILES[name]));
  p.loop = true; p.volume = 0; p.play();
  glide(p, 0.8, 2500);
}
export function hush() {
  const p = bed; if (!p) return;
  bed = undefined;
  glide(p, 0, 2000, () => { try { p.remove(); } catch {} });
}
const native = Platform.OS !== 'web';
// Android browsers can vibrate; iPhone Safari cannot and ignores this.
const buzz = (ms: number | number[]) => { if (!native && get().haptics) try { (globalThis as any).navigator?.vibrate?.(ms); } catch {} };
export const tap = () => { buzz(10); if (native && get().haptics) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); };
export const softTap = () => { buzz(18); if (native && get().haptics) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => {}); };
export const chime = () => { buzz([25, 70, 40]); if (native && get().haptics) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); };
