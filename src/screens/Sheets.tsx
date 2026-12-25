import { useEffect, useMemo, useRef, useState } from 'react';
import { Switch, Text, TextInput, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { ahadith } from '../content';
import { compassNeedsTap, compassNote, locate, watchHeading } from '../device';
import { CITIES } from '../places';
import { hijri, qibla } from '../prayer';
import { chime } from '../sound';
import { set, useStore } from '../store';
import { Body, Btn, C, HadithView, IconBtn, Sheet, Title, s } from '../ui';

type P = { open: boolean; onClose: () => void };

const Toggle = ({ label, note, value, onChange }: { label: string; note?: string; value: boolean; onChange: (v: boolean) => void }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, gap: 12 }}>
    <View style={{ flex: 1 }}><Body color={C.ink}>{label}</Body>{note && <Body size={14}>{note}</Body>}</View>
    <Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: '#c99a45', false: '#3b4a66' }} thumbColor="#fff" />
  </View>
);
export function SettingsSheet({ open, onClose }: P) {
  const st = useStore(), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  const methods = [['Karachi', 'Karachi'], ['UmmAlQura', 'Umm al-Qura'], ['MuslimWorldLeague', 'Muslim World League'], ['NorthAmerica', 'ISNA'], ['Egyptian', 'Egypt']] as const;
  return (
    <Sheet open={open} title="Settings" onClose={onClose}>
      <View style={{ gap: 12 }}>
        <Title size={23}>Where you are</Title>
        <Btn solid label={busy ? 'Finding you…' : 'Use my location'} onPress={async () => { setBusy(true); setMsg(await locate()); setBusy(false); }} />
        {msg ? <Body size={15} color={C.lamp}>{msg}</Body> : null}
        <View style={s.wrap}>
          {!CITIES.some((c) => c.name === st.place.name) && <Btn on label={st.place.name} onPress={() => {}} />}
          {CITIES.map((c) => <Btn key={c.name} on={c.name === st.place.name} label={c.name} onPress={() => { setMsg(''); set({ place: c }); }} />)}
        </View>
      </View>
      <View style={{ gap: 12 }}>
        <Title size={23}>Salah times</Title>
        <View style={s.wrap}>{methods.map(([k, l]) => <Btn key={k} on={st.method === k} label={l} onPress={() => set({ method: k })} />)}</View>
        <Toggle label="Hanafi Asr" note="Off uses the earlier Asr of the other schools" value={st.hanafi} onChange={(hanafi) => set({ hanafi })} />
        <Body size={14}>Times are calculated. Your local masjid’s timetable comes first, above all in Ramadan.</Body>
      </View>
      <View style={{ gap: 12 }}>
        <Title size={23}>Hijri date</Title>
        <Body size={15}>{hijri(st.place, new Date(), st.hijriShift) || 'Not available on this device'}. Adjust it to match your local moon sighting.</Body>
        <View style={s.wrap}>{[-2, -1, 0, 1].map((v) => <Btn key={v} on={st.hijriShift === v} label={v === 0 ? 'No change' : `${v > 0 ? '+' : '−'}${Math.abs(v)} day${Math.abs(v) > 1 ? 's' : ''}`} onPress={() => set({ hijriShift: v })} />)}</View>
      </View>
      <View>
        <Title size={23}>Reading</Title>
        <Toggle label="Urdu translation" value={st.urdu} onChange={(urdu) => set({ urdu })} />
        <Toggle label="English translation" value={st.english} onChange={(english) => set({ english })} />
        <Toggle label="Gentle vibration" value={st.haptics} onChange={(haptics) => set({ haptics })} />
      </View>
      <View style={{ gap: 6 }}>
        <Title size={23}>Sources</Title>
        <Body size={15}>Qur’an: Hafs text and Indo-Pak lettering of the King Fahd Complex. Urdu by Fateh Muhammad Jalandhry, English by Umm Muhammad (Saheeh International). Ahadith: the published Arabic, Urdu and English texts of the collections named under each one. Recitation: Mishary Rashid Alafasy, streamed from EveryAyah.</Body>
        <Body size={15}>Your duas, salah marks and dhikr counts stay on this device.</Body>
      </View>
    </Sheet>
  );
}
export function AhadithSheet({ open, onClose }: P) {
  const themes = useMemo(() => [...new Set(ahadith.map((h) => h.theme))], []);
  const [theme, setTheme] = useState(themes[0]);
  return (
    <Sheet open={open} title="Ahadith" onClose={onClose}>
      <View style={s.wrap}>{themes.map((t) => <Btn key={t} label={t} on={t === theme} onPress={() => setTheme(t)} />)}</View>
      {ahadith.filter((h) => h.theme === theme).map((h) => <HadithView key={h.id} x={h} />)}
      <Body size={14}>Ahadith from al-Bukhari and Muslim are sahih. Those from at-Tirmidhi and Abu Dawud carry their graders’ verdicts.</Body>
    </Sheet>
  );
}
export function QiblaSheet({ open, onClose }: P) {
  const { place } = useStore(), dir = qibla(place);
  const [head, setHead] = useState<number>(), [msg, setMsg] = useState('');
  const hit = useRef(false), end = useRef<() => void>(undefined), live = useRef(false);
  const start = async () => {
    setMsg('');
    const stop = await watchHeading(setHead, setMsg);
    if (live.current) { end.current?.(); end.current = stop; } else stop();
  };
  useEffect(() => {
    live.current = open;
    if (open && !compassNeedsTap) start();
    return () => { live.current = false; end.current?.(); end.current = undefined; setHead(undefined); };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const off = head === undefined ? undefined : ((dir - head + 540) % 360) - 180;
  const facing = off !== undefined && Math.abs(off) < 4;
  useEffect(() => { if (facing && !hit.current) chime(); hit.current = facing; }, [facing]);
  return (
    <Sheet open={open} title="Qibla" onClose={onClose}>
      <View style={{ alignItems: 'center', gap: 18 }}>
        <Svg width={290} height={290} viewBox="-145 -145 290 290">
          <Circle r={132} stroke={facing ? C.lamp : C.line} strokeWidth={facing ? 3 : 1.5} fill={C.well} />
          <G transform={`rotate(${-(head ?? 0)})`}>
            {Array.from({ length: 72 }, (_, i) => <Path key={i} d={`M0 -126V${i % 18 ? -119 : -108}`} stroke={i % 18 ? C.line : C.ink} strokeWidth={i % 18 ? 1.5 : 2.5} transform={`rotate(${i * 5})`} />)}
            <Path d="M-6 -88V-102L6 -88V-102" stroke={C.ink} strokeWidth={2} fill="none" />
            <G transform={`rotate(${dir})`}>
              <Path d="M0 -20V-66" stroke={C.lamp} strokeWidth={3} strokeLinecap="round" /><Path d="M-9 -58L0 -70L9 -58" stroke={C.lamp} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <Rect x={-14} y={-108} width={28} height={28} rx={2} fill="#0a0a0c" stroke={C.lamp} strokeWidth={1} /><Rect x={-14} y={-101} width={28} height={4} fill="#d9ae55" />
            </G>
          </G>
          <Circle r={5} fill={C.ink} />
        </Svg>
        <Title size={30} style={{ textAlign: 'center' }}>{facing ? 'You are facing the Qibla' : `${Math.round(dir)}° from north`}</Title>
        <Body style={{ textAlign: 'center' }}>{msg || (off === undefined ? `From ${place.name}, measured clockwise from true north.` : facing ? 'Hold still, and begin.' : `Turn ${off > 0 ? 'right' : 'left'} ${Math.round(Math.abs(off))}°. Keep the phone flat and away from metal.`)}</Body>
        {compassNeedsTap && (head === undefined ? <Btn solid label="Start the compass" onPress={start} /> : <Body size={14}>{compassNote}</Body>)}
      </View>
    </Sheet>
  );
}
export function DuaSheet({ open, onClose }: P) {
  const { duas } = useStore(), [text, setText] = useState('');
  const add = () => { const t = text.trim(); if (!t) return; set((st) => ({ duas: [{ id: String(Date.now()), text: t, at: Date.now() }, ...st.duas] })); setText(''); };
  const row = (d: (typeof duas)[number]) => (
    <View key={d.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={{ flex: 1 }}><Body color={C.ink}>{d.text}</Body><Text style={{ color: C.dim, fontSize: 13 }}>{d.answered ? 'Answered ' : 'Since '}{new Date(d.answered ?? d.at).toLocaleDateString()}</Text></View>
      {!d.answered && <Btn label="Answered" onPress={() => { chime(); set({ duas: duas.map((x) => (x.id === d.id ? { ...x, answered: Date.now() } : x)) }); }} />}
      <IconBtn name="close" size={18} color={C.dim} label={`Remove dua: ${d.text}`} onPress={() => set({ duas: duas.filter((x) => x.id !== d.id) })} />
    </View>
  );
  const done = duas.filter((d) => d.answered), wait = duas.filter((d) => !d.answered);
  return (
    <Sheet open={open} title="My duas" onClose={onClose}>
      <Body>Tell Allah what is in your heart. This stays on your device.</Body>
      <View style={{ gap: 12 }}>
        <TextInput accessibilityLabel="Your dua" value={text} onChangeText={setText} multiline placeholder="Ya Allah…" placeholderTextColor={C.dim} style={[s.input, { minHeight: 96, textAlignVertical: 'top' }]} />
        <Btn solid label="Keep this dua" onPress={add} />
      </View>
      {wait.length > 0 && <View style={{ gap: 16 }}><Title size={23}>Asking</Title>{wait.map(row)}</View>}
      {done.length > 0 && <View style={{ gap: 16 }}><Title size={23}>Alhamdulillah, answered</Title>{done.map(row)}</View>}
    </Sheet>
  );
}
