import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { ambient, chime, hush, softTap } from '../sound';
import { set, useStore } from '../store';
import { Body, Btn, C, Quran, Title, s } from '../ui';

const WORDS = ['اللّٰهُ', 'سُبۡحَانَ اللّٰهِ', 'الۡحَمۡدُ لِلّٰهِ', 'لَا اِلَهَ اِلَّا اللّٰهُ', 'اَسۡتَغۡفِرُ اللّٰهَ'];
const IN = 4000, OUT = 6000;
const SOUNDS = [['rain', 'Rain'], ['river', 'River'], ['sea', 'Sea'], ['wind', 'Wind'], ['off', 'Silence']] as const;

const Glow = ({ v }: { v: Animated.Value }) => (
  <Animated.View style={{ position: 'absolute', opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.62, 1] }) }] }}>
    <Svg width={330} height={330} viewBox="-165 -165 330 330">
      <Defs><RadialGradient id="g"><Stop offset="0" stopColor="#ffe9b8" stopOpacity={0.5} /><Stop offset="0.55" stopColor="#ffd58a" stopOpacity={0.2} /><Stop offset="1" stopColor="#ffd58a" stopOpacity={0} /></RadialGradient></Defs>
      <Circle r={165} fill="url(#g)" /><Circle r={112} fill="none" stroke="#ffe9b8" strokeOpacity={0.55} strokeWidth={1.2} /><Circle r={134} fill="none" stroke="#ffe9b8" strokeOpacity={0.22} strokeWidth={1} />
    </Svg>
  </Animated.View>
);

function Sitting({ onDone }: { onDone: (finished: boolean) => void }) {
  const { minutes, sound } = useStore(), inset = useSafeAreaInsets();
  const v = useRef(new Animated.Value(0)).current, [word, setWord] = useState(0), [inhale, setInhale] = useState(true);
  const fade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const lock = activateKeepAwakeAsync('sitting').catch(() => {});
    return () => { lock.then(() => deactivateKeepAwake('sitting')).catch(() => {}); };
  }, []);
  useEffect(() => {
    ambient(sound);
    let live = true, breaths = 0; const start = Date.now();
    const go = () => {
      if (!live) return;
      if (minutes && Date.now() - start >= minutes * 60000) { chime(); return onDone(true); }
      setInhale(true); softTap();
      Animated.timing(v, { toValue: 1, duration: IN, easing: Easing.inOut(Easing.sin), useNativeDriver: true }).start(() => {
        if (!live) return;
        setInhale(false);
        Animated.timing(v, { toValue: 0, duration: OUT, easing: Easing.inOut(Easing.sin), useNativeDriver: true }).start(() => {
          if (++breaths % 6 === 0 && live) Animated.timing(fade, { toValue: 0, duration: 500, useNativeDriver: true }).start(() => { setWord((w) => (w + 1) % WORDS.length); Animated.timing(fade, { toValue: 1, duration: 900, useNativeDriver: true }).start(); });
          go();
        });
      });
    };
    go();
    return () => { live = false; v.stopAnimation(); hush(); };
    // The sitting keeps the length and sound it began with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View style={{ flex: 1, alignItems: 'center', paddingTop: inset.top + 20, paddingBottom: inset.bottom + 24 }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 330, height: 330, alignItems: 'center', justifyContent: 'center' }}>
          <Glow v={v} />
          <Animated.View style={{ opacity: fade, width: 230 }}><Quran size={WORDS[word].length > 14 ? 34 : 42} style={{ textAlign: 'center' }}>{WORDS[word]}</Quran></Animated.View>
        </View>
        <Body size={17} color={C.ink}>{inhale ? 'Breathe in' : 'Breathe out slowly'}</Body>
      </View>
      <Pressable accessibilityRole="button" onPress={() => onDone(false)} style={{ minHeight: 48, paddingHorizontal: 28, justifyContent: 'center' }}><Text style={{ color: C.ink, fontSize: 16 }}>Finish</Text></Pressable>
    </View>
  );
}
export function Sakoon({ sitting, setSitting }: { sitting: boolean; setSitting: (v: boolean) => void }) {
  const st = useStore(), inset = useSafeAreaInsets(), [ended, setEnded] = useState(false);
  if (sitting) return <Sitting onDone={(f) => { setEnded(f); setSitting(false); }} />;
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', gap: 24, paddingTop: inset.top + 30, paddingBottom: 120, paddingHorizontal: 26, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
      <View>
        <Quran size={30} style={{ textAlign: 'center' }}>اَلَا بِذِكۡرِ اللّٰهِ تَطۡمَئِنُّ الۡقُلُوۡبُ</Quran>
        <Body style={{ textAlign: 'center' }} color={C.ink}>Unquestionably, by the remembrance of Allah hearts are assured. Qur’an 13:28</Body>
      </View>
      {ended && <Title size={28} color={C.lamp} style={{ textAlign: 'center' }}>Alhamdulillah. Stay a moment and make dua.</Title>}
      <View style={{ gap: 12 }}><Title size={24}>How long</Title><View style={s.wrap}>{[3, 5, 10, 20, 0].map((m) => <Btn key={m} on={st.minutes === m} label={m ? `${m} min` : 'No limit'} onPress={() => set({ minutes: m })} />)}</View></View>
      <View style={{ gap: 12 }}><Title size={24}>What you hear</Title><View style={s.wrap}>{SOUNDS.map(([k, l]) => <Btn key={k} on={st.sound === k} label={l} onPress={() => set({ sound: k })} />)}</View></View>
      <Btn solid label="Begin" onPress={() => { setEnded(false); setSitting(true); }} style={{ minHeight: 54, borderRadius: 27 }} />
      <Body size={14}>Close your eyes and let the words settle in your heart. The breathing pace only calms the body; it is not a sunnah act. The sounds are nature only, with no music.</Body>
    </ScrollView>
  );
}
