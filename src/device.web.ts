import { CITIES } from './places';
import { set } from './store';

// Safari shows the motion prompt only in answer to a tap, and its compass reads magnetic north.
export const compassNeedsTap = true, compassNote = 'This compass reads magnetic north, so allow a few degrees.';
export function locate(): Promise<string> {
  return new Promise((done) => {
    if (!navigator.geolocation) return done('Location is not available here. Choose a city below.');
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => { set({ place: { name: near(c.latitude, c.longitude), lat: c.latitude, lng: c.longitude } }); done(''); },
      (e) => done(e.code === 1 ? 'Location was not allowed. Choose a city below, or allow location for this page in iPhone Settings.' : 'Your location could not be found. Choose a city below.'),
      { timeout: 15000, maximumAge: 600000 });
  });
}
function near(lat: number, lng: number) {
  const km = (c: { lat: number; lng: number }) => 111 * Math.hypot(c.lat - lat, (c.lng - lng) * Math.cos((lat * Math.PI) / 180));
  const c = [...CITIES].sort((a, b) => km(a) - km(b))[0];
  return km(c) < 40 ? c.name : 'My location';
}
export async function watchHeading(on: (deg: number) => void, fail: (msg: string) => void): Promise<() => void> {
  const D = (window as any).DeviceOrientationEvent;
  try {
    if (D?.requestPermission && (await D.requestPermission()) !== 'granted') { fail('Motion was not allowed. Close Sakinah fully, open it again and choose Allow.'); return () => {}; }
  } catch { fail('The compass could not start. Tap the button again.'); return () => {}; }
  let heard = false;
  const h = (e: any) => { if (typeof e.webkitCompassHeading === 'number' && e.webkitCompassHeading >= 0) { heard = true; on(e.webkitCompassHeading); } };
  window.addEventListener('deviceorientation', h);
  const t = setTimeout(() => { if (!heard) fail('No live compass here. Use the direction shown with a compass app.'); }, 3000);
  return () => { clearTimeout(t); window.removeEventListener('deviceorientation', h); };
}
