import { useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { daily, ahadith, hadith, hearts, type Heart } from '../content';
import { clock, dayAt, dayKey, hijri, until, type moment } from '../prayer';
import { chime, tap } from '../sound';
import { set, useStore } from '../store';
import { AyahView, Body, Btn, C, Card, HadithView, Icon, IconBtn, Sheet, Title, Urdu, s } from '../ui';
import { AhadithSheet, DuaSheet, QiblaSheet, SettingsSheet } from './Sheets';

type M = ReturnType<typeof moment>;
const LINE: Record<M['phase'], string> = {
  tahajjud: 'The last third of the night', fajr: 'The time of Fajr', morning: 'A new morning', day: 'The middle of the day',
  asr: 'The day is leaning to its end', maghrib: 'The sun has set', night: 'The night has settled',
};

export function Home({ m, now, onSit }: { m: M; now: Date; onSit: () => void }) {
  const st = useStore(), inset = useSafeAreaInsets(), { height } = useWindowDimensions();
  const [sheet, setSheet] = useState<'' | 'settings' | 'ahadith' | 'qibla' | 'duas'>('');
  const [heart, setHeart] = useState<Heart>(), [heartOpen, setHeartOpen] = useState(false);
  const key = dayKey(st.place, now), prayed = st.prayed[key] ?? [];
  const n = Math.floor(+dayAt(st.place, now) / 86400000 + 0.5);
  const toggle = (name: string, at: Date) => {
    if (at > now) return;
    const on = prayed.includes(name); if (on) tap(); else chime();
    set({ prayed: { ...st.prayed, [key]: on ? prayed.filter((x) => x !== name) : [...prayed, name] } });
  };
  return (
    <>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: inset.top + 8, paddingBottom: 120, paddingHorizontal: 18, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
        <View style={{ minHeight: height - inset.top - 118, justifyContent: 'space-between' }}>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Pressable accessibilityRole="button" onPress={() => setSheet('settings')} style={{ flex: 1, minHeight: 44, justifyContent: 'center' }}>
                <Text style={{ color: C.ink, fontSize: 15 }}>{[hijri(st.place, now, st.hijriShift), st.place.name].filter(Boolean).join('  ·  ')}</Text>
              </Pressable>
              <IconBtn name="gear" label="Settings" onPress={() => setSheet('settings')} />
            </View>
            <View style={{ marginTop: height * 0.035 }}>
              <Title size={40} style={{ textAlign: 'center' }}>{LINE[m.phase]}</Title>
              <Body size={17} color={C.ink} style={{ textAlign: 'center', marginTop: 4 }}>{m.next.name} in {until(+m.next.at - +now)}</Body>
              {m.phase === 'tahajjud' && <Body size={15} color={C.ink} style={{ textAlign: 'center', marginTop: 8, paddingHorizontal: 14 }}>“Is there anyone to ask Me so that I may grant him his request?” Sahih al-Bukhari 7494</Body>}
            </View>
          </View>
          <View style={{ gap: 14 }}>
            <Btn solid label="Sit in remembrance" onPress={onSit} style={{ alignSelf: 'center', paddingHorizontal: 28, minHeight: 52, borderRadius: 26 }} />
            <Card style={{ flexDirection: 'row', paddingHorizontal: 6, paddingVertical: 12 }}>
              {m.list.map((p) => {
                const on = prayed.includes(p.name), past = p.at <= now, nxt = p.name === m.next.name && !past;
                return (
                  <Pressable key={p.name} accessibilityRole="checkbox" accessibilityState={{ checked: on, disabled: !past }} accessibilityLabel={`${p.name}, ${clock(p.at, st.place)}`} onPress={() => toggle(p.name, p.at)} style={{ flex: 1, alignItems: 'center', gap: 5 }}>
                    <View style={{ width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: on || nxt ? C.lamp : past ? C.soft : C.line, backgroundColor: on ? C.lamp : 'transparent' }}>{on && <Icon name="check" size={16} color="#1c2437" />}</View>
                    <Text style={{ color: nxt ? C.lamp : C.ink, fontSize: 14 }}>{p.name}</Text>
                    <Text style={{ color: nxt ? C.lamp : C.soft, fontSize: 13, fontVariant: ['tabular-nums'] }}>{clock(p.at, st.place)}</Text>
                  </Pressable>
                );
              })}
            </Card>
          </View>
        </View>

        <View style={{ gap: 14, marginTop: 14 }}>
          <Card>
            <Title size={27}>How is your heart?</Title>
            <Body size={15} style={{ marginBottom: 14, marginTop: 2 }}>Choose what you feel. The Qur’an and Sunnah speak to it.</Body>
            <View style={s.wrap}>{hearts.map((h) => <Btn key={h.id} label={h.t} onPress={() => { setHeart(h); setHeartOpen(true); }} />)}</View>
          </Card>
          <Card><Title size={27} style={{ marginBottom: 10 }}>Today’s ayah</Title><AyahView x={daily[n % daily.length]} /></Card>
          <Card><Title size={27} style={{ marginBottom: 10 }}>Today’s hadith</Title><HadithView x={ahadith[(n * 7) % ahadith.length]} /></Card>
          {([['ahadith', 'Ahadith', `${ahadith.length} narrations on the heart, mercy and dhikr`], ['duas', 'My duas', st.duas.length ? `${st.duas.length} kept between you and Allah` : 'Write down what you are asking Allah for'], ['qibla', 'Qibla', 'Turn towards the Ka‘bah']] as const).map(([id, t, d]) => (
            <Pressable key={id} accessibilityRole="button" onPress={() => { tap(); setSheet(id); }}><Card style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}><Title size={24}>{t}</Title><Body size={15}>{d}</Body></View>
              <View style={{ transform: [{ scaleX: -1 }] }}><Icon name="back" color={C.soft} /></View>
            </Card></Pressable>
          ))}
        </View>
      </ScrollView>

      <Sheet open={heartOpen} title={heart?.t ?? ''} onClose={() => setHeartOpen(false)}>
        {heart && <>
          <Urdu size={22} color={C.lamp}>{heart.u}</Urdu>
          {heart.ayat.map((x) => <AyahView key={x.ref} x={x} />)}
          {heart.hadith.map((id) => <HadithView key={id} x={hadith(id)} />)}
          <Card style={{ backgroundColor: C.well }}><Title size={24} color={C.lamp} style={{ marginBottom: 8 }}>A dua from the Qur’an</Title><AyahView x={heart.dua} /></Card>
          <Btn solid label="Sit with this" onPress={() => { setHeartOpen(false); setTimeout(onSit, 450); }} />
        </>}
      </Sheet>
      <SettingsSheet open={sheet === 'settings'} onClose={() => setSheet('')} />
      <AhadithSheet open={sheet === 'ahadith'} onClose={() => setSheet('')} />
      <QiblaSheet open={sheet === 'qibla'} onClose={() => setSheet('')} />
      <DuaSheet open={sheet === 'duas'} onClose={() => setSheet('')} />
    </>
  );
}
