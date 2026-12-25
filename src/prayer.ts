import { CalculationMethod, Coordinates, Madhab, PrayerTimes, Qibla } from 'adhan';
import type { State } from './store';
import type { Place } from './places';

export type Phase = 'tahajjud' | 'fajr' | 'morning' | 'day' | 'asr' | 'maghrib' | 'night';
export const SALAH = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;
type Conf = Pick<State, 'place' | 'method' | 'hanafi'>;

/** Calendar day at the place, which can differ from the phone's own day. */
export function dayAt(place: Place, now: Date) {
  if (!place.tz) return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: place.tz, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now).map((x) => [x.type, x.value]));
  return new Date(+p.year, +p.month - 1, +p.day);
}
export const dayKey = (place: Place, now: Date) => {
  const d = dayAt(place, now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
function timesOn(c: Conf, day: Date, plus = 0) {
  const params = CalculationMethod[c.method]();
  params.madhab = c.hanafi ? Madhab.Hanafi : Madhab.Shafi;
  return new PrayerTimes(new Coordinates(c.place.lat, c.place.lng), new Date(day.getFullYear(), day.getMonth(), day.getDate() + plus), params);
}
export function moment(c: Conf, now: Date) {
  const day = dayAt(c.place, now);
  const t = timesOn(c, day), y = timesOn(c, day, -1), n = timesOn(c, day, 1);
  const list = [t.fajr, t.dhuhr, t.asr, t.maghrib, t.isha].map((at, i) => ({ name: SALAH[i] as string, at }));
  const next = list.find((x) => x.at > now) ?? { name: 'Fajr', at: n.fajr };
  const after = now >= t.maghrib;
  const sunset = after ? t.maghrib : y.maghrib, dawn = after ? n.fajr : t.fajr;
  const lastThird = new Date(+dawn - (+dawn - +sunset) / 3);
  const phase: Phase =
    now < t.fajr || now >= t.isha ? (now >= lastThird ? 'tahajjud' : 'night')
    : now < t.sunrise ? 'fajr' : now < t.dhuhr ? 'morning' : now < t.asr ? 'day' : now < t.maghrib ? 'asr' : 'maghrib';
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const sun = clamp((+now - +t.sunrise) / (+t.maghrib - +t.sunrise));
  const moon = clamp((+now - +sunset) / (+dawn - +sunset));
  return { list, sunrise: t.sunrise, next, phase, lastThird, sun, moon };
}
export const clock = (d: Date, place: Place) =>
  new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: place.tz }).format(d);
export const qibla = (p: Place) => Qibla(new Coordinates(p.lat, p.lng));
export function until(ms: number) {
  const m = Math.max(1, Math.ceil(ms / 60000)), h = Math.floor(m / 60);
  return h ? `${h} h ${m % 60} min` : `${m} min`;
}
const MONTHS = ['Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' ath-Thani", 'Jumada al-Ula', 'Jumada ath-Thaniyah', 'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhu al-Qa'dah", 'Dhu al-Hijjah'];
export function hijri(place: Place, now: Date, shift: number) {
  try {
    const d = dayAt(place, now); d.setHours(12); d.setDate(d.getDate() + shift);
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(d).map((x) => [x.type, x.value]));
    const y = parseInt(p.year, 10);
    return y > 1300 && y < 1600 ? `${p.day} ${MONTHS[+p.month - 1]} ${y}` : '';
  } catch { return ''; }
}
/** 0 new, 0.5 full, 1 new again. Mean lunation: good to about half a day. */
export const moonAge = (now: Date) => { const x = (+now / 86400000 + 2440587.5 - 2451550.1) / 29.530588853; return x - Math.floor(x); };
