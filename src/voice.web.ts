import { toRoman } from './masnoon';

const W: any = globalThis, SR = W.SpeechRecognition ?? W.webkitSpeechRecognition;
export const canListen = !!SR;
const KEYBOARD = 'Voice did not work here. Tap the search box and use the mic on your keyboard, or type it.';

/** Speech to text through the phone's own service (Apple on iPhone, Google on Android). Calls `on` as words arrive, then `end` once. */
export function listen(on: (text: string) => void, end: (problem: string) => void): () => void {
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // Apple's recogniser has no Urdu, but spoken Hindi is close enough. Its script is never shown: it is written out as Roman Urdu.
  const langs = ios ? ['hi-IN', 'en-US'] : ['ur-PK', 'hi-IN'];
  let over = false, heard = false, quiet: any, rec: any;
  const finish = (problem = '') => { if (over) return; over = true; clearTimeout(quiet); try { rec?.stop(); } catch {} end(problem); };
  const wait = (ms: number, problem = '') => { clearTimeout(quiet); quiet = setTimeout(() => finish(problem), ms); };
  const begin = (i: number) => {
    let next = false;
    rec = new SR(); rec.lang = langs[i]; rec.interimResults = true; rec.continuous = false;
    rec.onresult = (e: any) => {
      const text = Array.from(e.results as ArrayLike<any>, (r) => r[0].transcript).join(' ').trim();
      if (over || !text) return;
      heard = true; on(toRoman(text)); wait(1600); // some iPhones never send the final result
    };
    rec.onerror = (e: any) => {
      if (over) return;
      if (e.error === 'language-not-supported' && i + 1 < langs.length) { next = true; return; }
      finish(heard ? '' : e.error === 'no-speech' ? 'I did not hear anything. Tap the mic and try again.' : e.error === 'network' ? 'Voice needs the internet. You can still type.' : KEYBOARD);
    };
    rec.onend = () => { if (over) return; if (next) begin(i + 1); else finish(heard ? '' : 'I did not hear anything. Tap the mic and try again.'); };
    try { rec.start(); } catch { finish(KEYBOARD); }
  };
  wait(12000, KEYBOARD); begin(0);
  return () => finish();
}
