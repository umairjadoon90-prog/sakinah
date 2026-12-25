import { useCallback, useEffect, useRef } from 'react';
import type { Reciter } from './reciter';

/** iPhone Safari only lets an audio element play on its own once a tap has started it, so one element recites every ayah. */
export function useReciter(onEnd: () => void, onFail: () => void): Reciter {
  const cb = useRef({ onEnd, onFail }), el = useRef<HTMLAudioElement>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { cb.current = { onEnd, onFail }; });
  const stop = useCallback(() => { clearTimeout(timer.current); el.current?.pause(); }, []);
  useEffect(() => () => { stop(); el.current?.removeAttribute('src'); el.current = null; }, [stop]);
  const play = useCallback((url: string) => {
    let a = el.current;
    if (!a) {
      a = el.current = new Audio();
      a.onended = () => cb.current.onEnd();
      a.onplaying = () => clearTimeout(timer.current);
    }
    const fail = () => { if (el.current?.src === url) { stop(); cb.current.onFail(); } };
    a.onerror = fail;
    a.src = url;
    a.play().catch((e) => { if (e?.name !== 'AbortError') fail(); });
    clearTimeout(timer.current); timer.current = setTimeout(fail, 15000);
  }, [stop]);
  return { play, stop };
}
