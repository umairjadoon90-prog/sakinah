import json from './data/masnoon.json';

export type Text = { a: string; u: string; e: string; ref: string; g?: string; n?: string; q?: number };
export type Masnoon = { id: string; cat: string; t: string; u: string; w: string; k: string; s: Text[] };
export const masnoon = json as Masnoon[];
export const SECTIONS = [['sleep', 'Subah, shaam, neend'], ['home', 'Ghar'], ['food', 'Khana peena'], ['clothes', 'Libas'], ['clean', 'Taharat'], ['salah', 'Masjid, namaz'], ['travel', 'Safar'], ['work', 'Kaam, rizq'],
  ['people', 'Milna julna'], ['sick', 'Bimari, nazar'], ['hard', 'Pareshani'], ['weather', 'Mausam'], ['family', 'Ghar wale'], ['death', 'Janaza']] as const;

// Hindi script comes from iPhone voice input. Written out in Roman letters it meets the Roman Urdu words.
const HC: Record<string, string> = { क: 'k', ख: 'kh', ग: 'g', घ: 'gh', च: 'ch', छ: 'ch', ज: 'j', झ: 'jh', ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n', त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n', प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', व: 'w', श: 'sh', ष: 'sh', स: 's', ह: 'h' };
const HV: Record<string, string> = { 'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', अ: 'a', आ: 'aa', इ: 'i', ई: 'ee', उ: 'u', ऊ: 'oo', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au', 'ं': 'n', 'ँ': 'n' };
const HN: Record<string, string> = { ज: 'z', फ: 'f', ख: 'kh', ग: 'gh', क: 'q' };
export function fromHindi(t: string) {
  const c = [...t.normalize('NFD')]; let o = '';
  c.forEach((x, i) => {
    if (x === '़' || x === '्') return;
    if (HC[x]) {
      const dot = c[i + 1] === '़', n = c[i + (dot ? 2 : 1)];
      o += (dot && HN[x]) || HC[x];
      if (n && HC[n]) o += 'a';
    } else o += HV[x] ?? x;
  });
  return o;
}

// One name for every form of the common verbs, in Roman and in Urdu letters.
const VERBS: [string, RegExp][] = [
  ['=jana', /^(ja+|ja+n[aeiy]+|ja+t[aeiy]+|jau?n?ga|ja+o+n|going|go)$|^(جا|جانا|جانے|جاتا|جاتے|جاوں|جاوںگا)$/],
  ['=nikal', /^ni+k[ae]?l|^(leave|leaving|exit)$|^نکل/],
  ['=ana', /^(aa|a+n[aeiy]+|a+n[ae]y|a+y[ae]|come|coming)$|^(آ|آنا|آنے|آیا|آتے)$/],
  ['=khana', /^kha+$|^kha+n[aeiy]+$|^kha+(ya|ye|yi|ta|te|unga|on|un)$|^(eat|eating|food|meal)$|^کھا(نا|نے|نی|یا|تے|تا|وں)?$/],
  ['=peena', /^pee+$|^p[ie]+n[aeiy]+$|^piy[ao]$|^(drink|drinking)$|^پی(نا|نے|نی|ا|تے)?$/],
  ['=pehen', /^p[ae]?h[ae]?i?n+([aeiy]|$)|^(wear|wearing)$|^پہن/],
  ['=charh', /^cha+[rd]h?(n[aeiy]+|n[ae]y|ta|te|ti|kar|ke|unga|a|h)?$|^چڑھ/],
  ['=baith', /^b[aei]+y?th|^(sit|sitting)$|^بیٹھ/],
  ['=kapra', /^kap+[rd]+[aeiyo]*n?h?[aeiy]*$|^(clothes|clothing)$|^کپڑ/],
  ['=sona', /^so+n[aeiy]+$|^son[ae]y$|^so(ta|te|ti)?$|^(sleep|sleeping)$|^سو(نا|نے|نی|تے|تا)?$/],
  ['=after', /^(after|baad|bad|liya|chuk[aeiy]|finished|done)$|^(بعد|لیا|چکا|چکی|چکے)$/],
  ['=uthna', /^uth|^ja+g(n|a|t|$)|^(wake|waking|woke)$|^(اٹھ|جاگ)/],
];
const STOP = new Set(('ma mai main mein me men mujhe mujhay mjhe abhi ab hu hun hoon hon ho hai hain he hay tha ki ka ke kay ko k say se sy par pr pa pe pay per wala wali walay wale waala walon dua duas duaa duaen duain duaein dain bata batao batain bataen bataein batayen btao btaen btain batado do den dein konsi kaunsi kaun kya kia karna karne karny karni kar kr karo karun raha rahi rahe rahay rha rhi lagi laga lage laga lagun lag gaya gya gayi gaye hua hui hi bhi aur or to toh i am im the a an of for on in my is it are please plz zara waqt time jab jo what which tell show give apna apni apne mera meri mere koi kuch padhna parhna padhu parhun chahiye liye after dua prayer sunnah sunnat masnoon kisi kisko bohot bohat bahut bht buhat very '
  + 'میں مجھے ابھی اب ہوں ہے ہیں ہو تھا کی کا کے کو سے پر پہ والا والی والے دعا دعائیں دعاء بتا بتائیں بتائیے بتاؤ بتاو بتادیں بتاییں دیں دو کون سی کونسی کیا کرنا کرنے کر کرتے رہا رہی رہے لگا لگی لگے لگ گیا گئی گئے ہوا ہوئی ہی بھی اور یا تو جب جو وقت اپنا اپنی اپنے میرا میری میرے کوئی کچھ پڑھنا پڑھنی چاہیے لیے بہت مسنون سنت').split(' '));
const after = /^(after|baad|bad|بعد)$/; // also filler words, but these change the meaning

/** Folds spelling: Roman Urdu has no fixed one, and Urdu letters come in Arabic and Persian forms. */
function fold(w: string) {
  for (const [id, re] of VERBS) if (re.test(w)) return id;
  if (/[\u0600-\u06ff]/.test(w)) { const x = w.replace(/[ایہوںی]+$/, ''); return x.length > 1 ? x : w; }
  const x = w.replace(/kh/g, 'x').replace(/ph/g, 'f').replace(/([bdtgjr])h/g, '$1').replace(/q/g, 'k').replace(/w/g, 'v').replace(/[ey]/g, 'i').replace(/o/g, 'u').replace(/(.)\1+/g, '$1').replace(/[aiu]+$/, '');
  return x.length > 1 ? x : w;
}
const bones = (f: string) => (/^[a-z]/i.test(f) ? f[0] + f.slice(1).replace(/[aiu]/g, '') : f);
export const words = (t: string) => fromHindi(t.toLowerCase()).normalize('NFC').replace(/[\u064b-\u065f\u0670\u200b-\u200f]/g, '').replace(/ي|ى/g, 'ی').replace(/ك/g, 'ک').replace(/[هةۃ]/g, 'ہ').replace(/ؤ/g, 'و').replace(/ئ/g, 'ی').replace(/[’'‘]/g, '').split(/[^a-z\u0600-\u06ff]+/).filter((w) => w && !/^[۔،؟]+$/.test(w)).map((w) => w.replace(/[۔،؟]/g, ''));

const index = masnoon.map((m) => {
  const keys = new Map<string, number>();
  const add = (t: string, v: number) => words(t).forEach((w) => { if (!STOP.has(w) || after.test(w)) { const f = fold(w); keys.set(f, Math.max(keys.get(f) ?? 0, v)); } });
  add(m.k, 1); add(m.t, 1.35); add(m.u, 1.35);
  return { m, keys, bones: new Set([...keys.keys()].map(bones).filter((b) => b.length > 2)) };
});
const WEIGHT: Record<string, number> = { '=jana': 0.45, '=ana': 0.45, '=uthna': 1.6 }; // coming and going say little about which dua is meant
const near = (a: string, b: string) => { // one letter added, dropped or changed
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  let j = 0; while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  return Math.max(a.length, b.length) - i - j <= 1;
};
export function find(query: string): Masnoon[] {
  const all = words(query), q = [...new Set(all.filter((w) => !STOP.has(w) || after.test(w)).map(fold))];
  const last = all.length ? fold(all[all.length - 1]) : '';
  if (!q.length) return [];
  const score = index.map(() => 0);
  let strong = 0;
  for (const w of q) {
    const typed = (k: string) => all.length < 4 && w === last && w.length > 2 && k.startsWith(w);
    const hit = index.map(({ keys, bones: b }) => {
      if (keys.has(w)) return keys.get(w)!;
      if (w[0] === '=') return 0;
      let v = 0;
      for (const [k, p] of keys) if (k[0] !== '=' && (typed(k) || (w.length > 4 && k.length > 4 && near(w, k)))) v = Math.max(v, 0.7 * p);
      return v || (bones(w).length > 2 && b.has(bones(w)) ? 0.6 : 0);
    });
    const exact = hit.some((v) => v >= 1), n = hit.filter((v) => v > 0).length;
    if (n) hit.forEach((v, i) => { if (!exact || v >= 1) score[i] += v * (WEIGHT[w] ?? 1) * Math.log(1 + masnoon.length / n); });
    strong = Math.max(strong, n);
  }
  const top = Math.max(...score);
  if (!strong || !top) return [];
  return index.map((x, i) => ({ m: x.m, s: score[i] })).filter((x) => x.s >= top * 0.55).sort((a, b) => b.s - a.s).slice(0, 8).map((x) => x.m);
}
