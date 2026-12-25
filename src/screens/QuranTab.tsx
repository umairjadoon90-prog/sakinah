import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { surah, surahs, type Surah } from '../content';
import { useReciter } from '../reciter';
import { tap } from '../sound';
import { set, useStore } from '../store';
import { Body, Btn, C, IconBtn, Passage, Quran, Title, s } from '../ui';

const pad = (n: number) => String(n).padStart(3, '0');
const audio = (c: number, v: number) => `https://everyayah.com/data/Alafasy_128kbps/${pad(c)}${pad(v)}.mp3`;

const Row = memo(function Row({ v, i, on, saved, play, save }: { v: [string, string, string]; i: number; on: boolean; saved: boolean; play: (i: number) => void; save: (i: number) => void }) {
  return (
    <View style={{ paddingHorizontal: 22, paddingVertical: 18, backgroundColor: on ? 'rgba(255,213,138,.12)' : 'transparent' }}>
      <Passage a={`${v[0]} ﴿${(i + 1).toLocaleString('ar-EG')}﴾`} u={v[1]} e={v[2]} size={28} />
      <View style={{ flexDirection: 'row', marginLeft: -10, marginTop: 4, alignItems: 'center' }}>
        <IconBtn name={on ? 'pause' : 'play'} size={20} color={on ? C.lamp : C.soft} label={on ? 'Pause recitation' : `Listen from ayah ${i + 1}`} onPress={() => play(i)} />
        <Pressable accessibilityRole="button" onPress={() => { tap(); save(i); }} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}><Text style={{ color: saved ? C.lamp : C.soft, fontSize: 14 }}>{saved ? 'You stopped here' : 'Stop here'}</Text></Pressable>
      </View>
    </View>
  );
});

function Reader({ n, from, back }: { n: number; from: number; back: () => void }) {
  const inset = useSafeAreaInsets(), { lastRead, urdu, english } = useStore(), list = useRef<FlatList>(null);
  // A long surah opens at the bookmark itself; the earlier ayat are one tap above.
  const [base, setBase] = useState(from - 1);
  const [x, setX] = useState<Surah>(), [at, setAt] = useState(-1), [err, setErr] = useState('');
  useEffect(() => { const t = setTimeout(() => setX(surah(n)), 30); return () => clearTimeout(t); }, [n]);
  const voice = useReciter(
    () => {
      if (at < 0 || !x) return;
      if (at + 1 >= x.v.length) return setAt(-1);
      setAt(at + 1); voice.play(audio(n, at + 2));
      list.current?.scrollToIndex({ index: at + 1 - base, viewPosition: 0.15, animated: true });
    },
    () => { setErr('The recitation could not load. Check your internet connection.'); setAt(-1); },
  );
  const { play: recite, stop } = voice;
  const play = useCallback((i: number) => {
    setErr('');
    if (i === at) { stop(); setAt(-1); } else { setAt(i); recite(audio(n, i + 1)); }
  }, [at, n, recite, stop]);
  const save = useCallback((i: number) => set({ lastRead: { surah: n, ayah: i + 1 } }), [n]);
  const bism = n !== 1 && n !== 9;
  return (
    <View style={{ flex: 1, paddingTop: inset.top }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 }}>
        <IconBtn name="back" label="All surahs" onPress={back} />
        <Title size={26} style={{ flex: 1 }}>{surahs[n - 1].name}</Title>
        {x && <IconBtn name={at >= 0 ? 'pause' : 'play'} label={at >= 0 ? 'Pause recitation' : 'Listen'} onPress={() => play(at >= 0 ? at : base)} />}
      </View>
      {err ? <Body size={15} color={C.lamp} style={{ paddingHorizontal: 22, paddingBottom: 8 }}>{err}</Body> : null}
      {!x ? <Body style={{ textAlign: 'center', marginTop: 80 }}>Opening the surah…</Body> : (
        <FlatList ref={list} key={base} data={base ? x.v.slice(base) : x.v} keyExtractor={(_, i) => String(i + base)} extraData={[at, lastRead, urdu, english]} initialNumToRender={8} windowSize={9}
          style={{ width: '100%', maxWidth: 680, alignSelf: 'center' }} contentContainerStyle={{ paddingBottom: 120 }}
          onScrollToIndexFailed={(f) => { list.current?.scrollToOffset({ offset: f.averageItemLength * f.index, animated: false }); setTimeout(() => list.current?.scrollToIndex({ index: f.index, animated: false }), 250); }}
          ListHeaderComponent={base ? <Btn label={`Show ayat 1 to ${base}`} onPress={() => setBase(0)} style={{ margin: 16, alignSelf: 'center' }} /> : bism ? <Quran size={29} color={C.lamp} style={{ textAlign: 'center' }}>بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</Quran> : undefined}
          renderItem={({ item, index }) => <Row v={item} i={index + base} on={index + base === at} saved={lastRead?.surah === n && lastRead.ayah === index + base + 1} play={play} save={save} />} />
      )}
    </View>
  );
}
export function QuranTab() {
  const inset = useSafeAreaInsets(), { lastRead } = useStore(), [q, setQ] = useState(''), [open, setOpen] = useState<{ n: number; from: number }>();
  const found = useMemo(() => { const k = q.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]/g, ''); return k ? surahs.filter((x) => `${x.n}${x.name}${x.en}`.toLowerCase().replace(/[^a-z0-9]/g, '').includes(k) || x.ar.replace(/[\u064b-\u065f]/g, '').includes(k)) : surahs; }, [q]);
  if (open) return <Reader n={open.n} from={open.from} back={() => setOpen(undefined)} />;
  return (
    <FlatList data={found} keyExtractor={(x) => String(x.n)} keyboardShouldPersistTaps="handled" initialNumToRender={14}
      style={{ width: '100%', maxWidth: 680, alignSelf: 'center' }} contentContainerStyle={{ paddingTop: inset.top + 16, paddingHorizontal: 20, paddingBottom: 120 }}
      ListHeaderComponent={<View style={{ gap: 14, marginBottom: 10 }}>
        <Title size={38}>Al-Qur’an</Title>
        {lastRead && <Pressable accessibilityRole="button" onPress={() => { tap(); setOpen({ n: lastRead.surah, from: lastRead.ayah }); }} style={[s.btn, { minHeight: 56, borderRadius: 20, backgroundColor: C.lamp }]}><Text style={{ color: '#1c2437', fontSize: 16, fontWeight: '500' }}>Continue {surahs[lastRead.surah - 1].name}, ayah {lastRead.ayah}</Text></Pressable>}
        <TextInput accessibilityLabel="Find a surah" value={q} onChangeText={setQ} placeholder="Find a surah by name or number" placeholderTextColor={C.dim} autoCorrect={false} style={s.input} />
      </View>}
      ListEmptyComponent={<Body style={{ paddingVertical: 24 }}>No surah matches “{q}”.</Body>}
      renderItem={({ item: x }) => (
        <Pressable accessibilityRole="button" onPress={() => { tap(); setOpen({ n: x.n, from: 1 }); }} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 14, borderBottomWidth: 1, borderColor: C.line, opacity: pressed ? 0.6 : 1 })}>
          <Text style={{ color: C.lamp, fontSize: 15, width: 30, fontVariant: ['tabular-nums'] }}>{x.n}</Text>
          <View style={{ flex: 1 }}><Title size={22}>{x.name}</Title><Body size={14}>{x.en}, {x.c} ayat</Body></View>
          <Quran size={21} style={{ lineHeight: 44 }}>{x.ar.replace(/^سُوْرَةُ\s*/, '')}</Quran>
        </Pressable>
      )} />
  );
}
