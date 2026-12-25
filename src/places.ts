export type Place = { name: string; lat: number; lng: number; tz?: string }; // no tz = the phone's own time zone
const P = 'Asia/Karachi';
export const CITIES: Place[] = [
  { name: 'Islamabad', lat: 33.6844, lng: 73.0479, tz: P }, { name: 'Karachi', lat: 24.8607, lng: 67.0011, tz: P },
  { name: 'Lahore', lat: 31.5204, lng: 74.3587, tz: P }, { name: 'Peshawar', lat: 34.0151, lng: 71.5249, tz: P },
  { name: 'Quetta', lat: 30.1798, lng: 66.975, tz: P }, { name: 'Multan', lat: 30.1575, lng: 71.5249, tz: P },
  { name: 'Faisalabad', lat: 31.4504, lng: 73.135, tz: P }, { name: 'Jhang', lat: 31.2781, lng: 72.3317, tz: P },
  { name: 'Hyderabad', lat: 25.396, lng: 68.3578, tz: P }, { name: 'Abbottabad', lat: 34.1688, lng: 73.2215, tz: P },
  { name: 'Makkah', lat: 21.4225, lng: 39.8262, tz: 'Asia/Riyadh' }, { name: 'Madinah', lat: 24.4672, lng: 39.6112, tz: 'Asia/Riyadh' },
  { name: 'Riyadh', lat: 24.7136, lng: 46.6753, tz: 'Asia/Riyadh' }, { name: 'Dubai', lat: 25.2048, lng: 55.2708, tz: 'Asia/Dubai' },
  { name: 'Doha', lat: 25.2854, lng: 51.531, tz: 'Asia/Qatar' }, { name: 'Istanbul', lat: 41.0082, lng: 28.9784, tz: 'Europe/Istanbul' },
  { name: 'London', lat: 51.5074, lng: -0.1278, tz: 'Europe/London' }, { name: 'Birmingham', lat: 52.4862, lng: -1.8904, tz: 'Europe/London' },
  { name: 'New York', lat: 40.7128, lng: -74.006, tz: 'America/New_York' }, { name: 'Houston', lat: 29.7604, lng: -95.3698, tz: 'America/Chicago' },
  { name: 'Toronto', lat: 43.6532, lng: -79.3832, tz: 'America/Toronto' }, { name: 'Delhi', lat: 28.6139, lng: 77.209, tz: 'Asia/Kolkata' },
  { name: 'Dhaka', lat: 23.8103, lng: 90.4125, tz: 'Asia/Dhaka' }, { name: 'Kuala Lumpur', lat: 3.139, lng: 101.6869, tz: 'Asia/Kuala_Lumpur' },
  { name: 'Sydney', lat: -33.8688, lng: 151.2093, tz: 'Australia/Sydney' },
];
