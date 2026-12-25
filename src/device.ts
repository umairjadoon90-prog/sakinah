import * as Location from 'expo-location';
import { CITIES } from './places';
import { set } from './store';

export const compassNeedsTap = false, compassNote = '';
export async function locate(): Promise<string> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return 'Location is off for Sakinah. Choose a city below, or allow it in iPhone Settings.';
    const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
    let name = near(coords.latitude, coords.longitude);
    try { const [g] = await Location.reverseGeocodeAsync(coords); name = g?.city ?? g?.region ?? name; } catch {}
    set({ place: { name, lat: coords.latitude, lng: coords.longitude } });
    return '';
  } catch { return 'Your location could not be found. Choose a city below.'; }
}
/** The listed city within about 40 km, if there is one. */
export function near(lat: number, lng: number) {
  const km = (c: { lat: number; lng: number }) => 111 * Math.hypot(c.lat - lat, (c.lng - lng) * Math.cos((lat * Math.PI) / 180));
  const c = [...CITIES].sort((a, b) => km(a) - km(b))[0];
  return km(c) < 40 ? c.name : 'My location';
}
export async function watchHeading(on: (deg: number) => void, fail: (msg: string) => void): Promise<() => void> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') { fail('Allow location for the live compass.'); return () => {}; }
    const s = await Location.watchHeadingAsync((h) => on(h.trueHeading >= 0 ? h.trueHeading : h.magHeading));
    return () => s.remove();
  } catch { fail('The compass is not available on this device.'); return () => {}; }
}
