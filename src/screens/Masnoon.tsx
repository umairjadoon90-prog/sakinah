import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { find, masnoon, SECTIONS, type Masnoon as Topic } from '../masnoon';
import { chime, softTap, tap } from '../sound';
import { Body, Btn, C, Card, Icon, IconBtn, Passage, Source, Title, Urdu, s } from '../ui';
import { canListen, listen } from '../voice';

function TopicCard({ x, open, onPress }: { x: Topic; open: boolean; onPress: () => void }) {
  return (
    <Card style={{ paddingVertical: 14 }}>
      <Pressable accessibilityRole="button" aria-expanded={open} accessibilityLabel={x.t} onPress={() => { tap(); onPress(); }} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Title size={24}>{x.t}</Title>
        <Urdu size={16} color={C.lamp} style={{ textAlign: 'left' }}>{x.u}</Urdu>
        {open && <Body size={15}>{x.w}</Body>}
      </Pressable>
      {open && x.s.map((t, i) => (
        <View key={i} style={{ marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderColor: C.line }}>
          <Passage a={t.a} u={t.u} e={t.e} size={t.a.length > 260 ? 28 : 32} />
          <Source label={t.ref} note={[t.g && `Grading: ${t.g}`, t.n].filter(Boolean).join('. ')} text={`${x.t}\n\n${t.a}\n\n${t.u}\n\n${t.e}\n\n${t.ref}`} />
        </View>
      ))}
    </Card>
  );
}

export function Masnoon() {
  const inset = useSafeAreaInsets(), input = useRef<any>(null), scroll = useRef<any>(null), stop = useRef<(() => void) | undefined>(undefined);
  const [q, setQ] = useState(''), [hearing, setHearing] = useState(false), [msg, setMsg] = useState('');
  const [sec, setSec] = useState<string | null>(null), [picked, setPicked] = useState<string | null>();
  const dq = useDeferredValue(q), found = useMemo(() => find(dq), [dq]), asking = dq.trim().length > 1;
  const list = asking ? found : sec ? masnoon.filter((x) => sec === 'all' || x.cat === sec) : [];
  const here = SECTIONS.find(([id]) => id === sec);
  const go = (id: string | null) => { tap(); setSec(id); setPicked(undefined); scroll.current?.scrollTo({ y: 0, animated: false }); };
  const open = picked === undefined ? (asking ? found[0]?.id : null) : picked; // the best answer opens by itself
  const ask = (t: string) => { setQ(t); setPicked(undefined); };
  useEffect(() => () => stop.current?.(), []);
  const talk = () => {
    if (hearing) { stop.current?.(); return; }
    if (!canListen) { setMsg('Use the mic on your keyboard to speak, or type.'); input.current?.focus(); return; }
    softTap(); setMsg(''); ask(''); setHearing(true); scroll.current?.scrollTo({ y: 0 });
    stop.current = listen(ask, (problem) => { setHearing(false); setMsg(problem); if (!problem) chime(); });
  };
  return (
    <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: inset.top + 14, paddingBottom: 120, paddingHorizontal: 18, gap: 14, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
      <View>
        <Title size={36}>Masnoon duaen</Title>
        <Body size={15}>Say or type what you are about to do, in Urdu, Roman Urdu or English.</Body>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: C.glass, borderRadius: 26, borderWidth: 1, borderColor: hearing ? C.lamp : C.line }}>
          <TextInput ref={input} accessibilityLabel="Search duas" value={q} onChangeText={(t) => { setMsg(''); ask(t); }} placeholder={hearing ? 'Listening…' : 'bus par charhne ki dua'} placeholderTextColor={C.dim} autoCorrect={false} autoCapitalize="none" returnKeyType="search" style={[s.input, { flex: 1, minWidth: 0, minHeight: 52, backgroundColor: 'transparent', outlineWidth: 0, outlineStyle: 'none' } as any]} />
          {q ? <IconBtn name="close" size={18} color={C.soft} label="Clear search" onPress={() => { stop.current?.(); setMsg(''); ask(''); }} /> : null}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={hearing ? 'Stop listening' : 'Speak'} onPress={talk} style={({ pressed }) => ({ width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', backgroundColor: hearing ? '#fff3d6' : C.lamp, borderWidth: hearing ? 4 : 0, borderColor: C.lamp, opacity: pressed ? 0.7 : 1 })}>
          <Icon name="mic" size={28} color="#1c2437" />
        </Pressable>
      </View>
      {hearing || msg ? <View accessibilityLiveRegion="polite"><Text style={{ color: C.lamp, fontSize: 15, lineHeight: 22 }}>{hearing ? 'Boliye… for example “main bus par charhne wala hoon”' : msg}</Text></View> : null}
      {!asking && (
        <>
          {sec ? (
            <View style={{ gap: 6 }}>
              <Btn label="‹  Tamam sections" onPress={() => go(null)} style={{ alignSelf: 'flex-start' }} />
              <Title size={28} style={{ marginTop: 8 }}>{here ? here[1] : 'Sab duaen'}</Title>
            </View>
          ) : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {[...SECTIONS, ['all', 'Sab duaen ek saath', 'سب دعائیں'] as const].map(([id, label, urdu]) => {
                const n = id === 'all' ? masnoon.length : masnoon.filter((x) => x.cat === id).length;
                return (
                  <Pressable key={id} accessibilityRole="button" accessibilityLabel={`${label}, ${n}`} onPress={() => go(id)} style={({ pressed }) => ({ flexGrow: 1, flexBasis: id === 'all' ? '100%' : '46%', minHeight: 92, paddingHorizontal: 15, paddingVertical: 10, borderRadius: 20, justifyContent: 'center', backgroundColor: C.glass, borderWidth: 1, borderColor: id === 'all' ? C.lamp : C.line, opacity: pressed ? 0.7 : 1 })}>
                    <Urdu size={17} color={C.lamp} style={{ textAlign: 'left' }}>{urdu}</Urdu>
                    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'baseline' }}>
                      <Text style={{ flex: 1, color: C.ink, fontSize: 16, lineHeight: 21 }}>{label}</Text>
                      <Text style={{ color: C.soft, fontSize: 15 }}>{n}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </>
      )}
      {(asking || here) && list.map((x) => <TopicCard key={x.id} x={x} open={open === x.id} onPress={() => setPicked(open === x.id ? null : x.id)} />)}
      {!asking && sec === 'all' && SECTIONS.map(([id, label]) => (
        <View key={id} style={{ gap: 14 }}>
          <Title size={24} style={{ marginTop: 10 }}>{label}</Title>
          {list.filter((x) => x.cat === id).map((x) => <TopicCard key={x.id} x={x} open={open === x.id} onPress={() => setPicked(open === x.id ? null : x.id)} />)}
        </View>
      ))}
      {asking && !hearing && !found.length && (
        <Card><Title size={24}>No dua found for that</Title><Body style={{ marginTop: 4 }}>Try one word, such as safar, khana, kapre, barish or neend. If a situation has no authentic dua of its own, Bismillah is always a good beginning.</Body></Card>
      )}
      <Body size={14}>From al-Bukhari, Muslim, Abu Dawud, at-Tirmidhi, Ibn Majah and the Qur’an, each with its reference. Narrations that most graders called weak are left out.{canListen ? ' Your voice is turned into text by your phone’s own speech service, which needs the internet.' : ''}</Body>
    </ScrollView>
  );
}
