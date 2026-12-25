import { CITIES } from './places';
import { set } from './store';

// Safari shows the motion prompt only in answer to a tap. Browser compasses can read magnetic north.
export const compassNeedsTap = true, compassNote = 'A browser compass can be a few degrees off. If it seems wrong, move the phone in a figure of eight.';
export function locate(): Promise<string> {
  return new Promise((done) => {
    if (!navigator.geolocation) return done('Location is not available here. Choose a city below.');
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => { set({ place: { name: near(c.latitude, c.longitude), lat: c.latitude, lng: c.longitude } }); done(''); },
      (e) => done(e.code === 1 ? 'Location was not allowed. Choose a city below, or allow location for this page in your phone’s settings.' : 'Your location could not be found. Choose a city below.'),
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
  const h = (e: any) => {
    // iPhone gives a heading. Android gives alpha, counted anticlockwise from north, on its own absolute event.
    const deg = typeof e.webkitCompassHeading === 'number' ? e.webkitCompassHeading : e.absolute && typeof e.alpha === 'number' ? (360 - e.alpha) % 360 : -1;
    if (deg >= 0) { heard = true; on(deg); }
  };
  const kind = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
  window.addEventListener(kind, h);
  const t = setTimeout(() => { if (!heard) fail('No live compass here. Use the direction shown with a compass app.'); }, 3000);
  return () => { clearTimeout(t); window.removeEventListener(kind, h); };
}
