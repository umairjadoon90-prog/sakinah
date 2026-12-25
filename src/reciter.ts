import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useCallback, useEffect, useRef } from 'react';

export type Reciter = { play: (url: string) => void; stop: () => void };
/** Plays one ayah at a time and says when it ends or cannot load. */
export function useReciter(onEnd: () => void, onFail: () => void): Reciter {
  const player = useAudioPlayer(null), st = useAudioPlayerStatus(player);
  const cb = useRef({ onEnd, onFail }), waiting = useRef(false), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { cb.current = { onEnd, onFail }; });
  useEffect(() => {
    if (!st.didJustFinish) { waiting.current = false; return; }
    if (!waiting.current) { waiting.current = true; cb.current.onEnd(); }
  }, [st.didJustFinish]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const play = useCallback((url: string) => {
    waiting.current = true;
    player.replace({ uri: url }); player.play();
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { if (!player.isLoaded) { player.pause(); cb.current.onFail(); } }, 12000);
  }, [player]);
  const stop = useCallback(() => { clearTimeout(timer.current); player.pause(); }, [player]);
  return { play, stop };
}
