import ahadithJson from './data/ahadith.json';
import dailyJson from './data/daily.json';
import heartsJson from './data/hearts.json';
import surahsJson from './data/surahs.json';

export type Hadith = { id: string; ref: string; theme: string; by: string; a: string; u: string; e: string; g?: string };
export type Ayah = { ref: string; name: string; a: string; u: string; e: string };
export type Heart = { id: string; t: string; u: string; ayat: Ayah[]; dua: Ayah; hadith: string[] };
export type SurahInfo = { n: number; name: string; en: string; ar: string; p: string; c: number };
export type Surah = Omit<SurahInfo, 'c'> & { v: [string, string, string][] };

export const ahadith = ahadithJson as Hadith[];
export const daily = dailyJson as Ayah[];
export const hearts = heartsJson as Heart[];
export const surahs = surahsJson as SurahInfo[];
export const hadith = (id: string) => ahadith.find((h) => h.id === id)!;
/** 3.7 MB, so it is only parsed when a surah is first opened. */
export const surah = (n: number): Surah => (require('./data/quran.json') as Surah[])[n - 1];

export type Dhikr = { id: string; ar: string; tr: string; en: string; target: number; ref: string };
export const DHIKR: Dhikr[] = [
  { id: 'subhan', ar: 'سُبۡحَانَ اللّٰهِ', tr: 'SubhanAllah', en: 'Glory be to Allah', target: 33, ref: 'After each salah. Sahih Muslim 596' },
  { id: 'hamd', ar: 'الۡحَمۡدُ لِلّٰهِ', tr: 'Alhamdulillah', en: 'All praise is for Allah', target: 33, ref: 'After each salah. Sahih Muslim 596' },
  { id: 'akbar', ar: 'اللّٰهُ اَكۡبَرُ', tr: 'Allahu Akbar', en: 'Allah is the Greatest', target: 34, ref: 'After each salah. Sahih Muslim 596' },
  { id: 'istighfar', ar: 'اَسۡتَغۡفِرُ اللّٰهَ وَاَتُوبُ اِلَيۡهِ', tr: 'Astaghfirullaha wa atubu ilayh', en: 'I seek Allah’s forgiveness and turn to Him', target: 100, ref: 'The Prophet ﷺ did so more than seventy times a day. Sahih al-Bukhari 6307' },
  { id: 'bihamdihi', ar: 'سُبۡحَانَ اللّٰهِ وَبِحَمۡدِهِ', tr: 'SubhanAllahi wa bihamdih', en: 'Glory and praise be to Allah', target: 100, ref: 'A hundred times a day. Sahih al-Bukhari 6405' },
  { id: 'tahlil', ar: 'لَا اِلَهَ اِلَّا اللّٰهُ وَحۡدَهُ لَا شَرِيكَ لَهُ، لَهُ الۡمُلۡكُ، وَلَهُ الۡحَمۡدُ، وَهُوَ عَلَى كُلِّ شَىۡءٍ قَدِيرٌ', tr: 'La ilaha illallahu wahdahu la sharika lah…', en: 'None is worthy of worship but Allah alone, without partner. His is the dominion and His the praise, and He has power over all things', target: 100, ref: 'A hundred times a day. Sahih al-Bukhari 6403' },
  { id: 'salawat', ar: 'اللّٰهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ', tr: 'Durood sharif', en: 'O Allah, send blessings upon Muhammad and the family of Muhammad', target: 100, ref: 'Allah commands the believers to send salawat. Qur’an 33:56' },
];

/** Topics open a YouTube search, because no channel could be confirmed as official. */
export const SPEAKERS = [
  { id: 'zulfiqar', name: 'Hazrat Maulana Pir Zulfiqar Ahmad Naqshbandi', ur: 'حضرت مولانا پیر ذوالفقار احمد نقشبندیؒ', q: 'Pir Zulfiqar Ahmad Naqshbandi bayan',
    topics: [['Peace of the heart', 'سکونِ قلب', 'sukoon e qalb'], ['Love of Allah', 'محبتِ الٰہی', 'muhabbat e ilahi'], ['Remembrance', 'ذکر اللہ', 'zikrullah'], ['Repentance', 'توبہ', 'tauba'], ['Presence in salah', 'نماز میں خشوع', 'namaz khushu'], ['Purifying the self', 'تزکیۂ نفس', 'tazkiya e nafs']] },
  { id: 'zarwali', name: 'Mufti Muhammad Zarwali Khan', ur: 'مفتی محمد زرولی خانؒ', q: 'Mufti Zarwali Khan bayan',
    topics: [['Tafsir of the Qur’an', 'تفسیرِ قرآن', 'tafseer quran'], ['Tawhid', 'توحید', 'tauheed'], ['Seerah of the Prophet ﷺ', 'سیرت النبی ﷺ', 'seerat un nabi'], ['Death and the Hereafter', 'موت اور آخرت', 'maut aur akhirat'], ['Friday address', 'خطبۂ جمعہ', 'juma bayan'], ['Questions of fiqh', 'مسائل', 'masail']] },
] as const;
export const searchUrl = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
