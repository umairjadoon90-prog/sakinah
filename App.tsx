import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, AppState, Platform, Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { moment } from './src/prayer';
import { Bayan } from './src/screens/Bayan';
import { Dhikr } from './src/screens/Dhikr';
import { Home } from './src/screens/Home';
import { Masnoon } from './src/screens/Masnoon';
import { QuranTab } from './src/screens/QuranTab';
import { Sakoon } from './src/screens/Sakoon';
import { Sky } from './src/Sky';
import { initAudio, tap } from './src/sound';
import { loadStore, useStore } from './src/store';
import { Body, C, Icon, Quran } from './src/ui';

const TABS = [['home', 'Home', 'home'], ['quran', 'Qur’an', 'book'], ['duas', 'Duaen', 'hands'], ['sakoon', 'Sakoon', 'breath'], ['dhikr', 'Dhikr', 'beads'], ['bayan', 'Bayan', 'voice']] as const;
type Tab = (typeof TABS)[number][0];

/** The first breath of the app: Bismillah, then the sky opens. */
function Door({ onOpen }: { onOpen: () => void }) {
  const text = useRef(new Animated.Value(0)).current, veil = useRef(new Animated.Value(1)).current;
  const leave = useRef(() => { Animated.timing(veil, { toValue: 0, duration: 1100, useNativeDriver: true }).start(onOpen); }).current;
  useEffect(() => { Animated.sequence([Animated.timing(text, { toValue: 1, duration: 1300, useNativeDriver: true }), Animated.delay(1100)]).start(({ finished }) => finished && leave()); }, [text, leave]);
  return (
    <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: veil }}>
      <Pressable accessibilityLabel="Enter" onPress={leave} style={{ flex: 1, backgroundColor: '#060d1f', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Animated.View style={{ opacity: text }}><Quran size={33} style={{ textAlign: 'center' }}>بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</Quran><Body style={{ textAlign: 'center' }}>Assalamu alaikum</Body></Animated.View>
      </Pressable>
    </Animated.View>
  );
}
function Main() {
  const st = useStore(), inset = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('home'), [now, setNow] = useState(() => new Date()), [sitting, setSitting] = useState(false), [door, setDoor] = useState(true);
  useEffect(() => {
    const tick = () => setNow(new Date()), t = setInterval(tick, 15000), a = AppState.addEventListener('change', (x) => x === 'active' && tick());
    return () => { clearInterval(t); a.remove(); };
  }, []);
  const m = useMemo(() => moment(st, now), [st.place, st.method, st.hanafi, now]); // eslint-disable-line react-hooks/exhaustive-deps
  const dim = tab === 'home' ? 0 : tab === 'quran' || tab === 'duas' ? 0.76 : sitting ? 0.3 : 0.6;
  return (
    <View style={{ flex: 1, backgroundColor: '#060d1f' }}>
      <StatusBar style="light" />
      <Sky phase={m.phase} sun={m.sun} moon={m.moon} now={Math.floor(+now / 600000) * 600000} mode={tab === 'home' ? 'home' : sitting ? 'sitting' : 'plain'} dim={dim} />
      {tab === 'home' && <Home m={m} now={now} onSit={() => { setTab('sakoon'); setSitting(true); }} />}
      {tab === 'quran' && <QuranTab />}
      {tab === 'duas' && <Masnoon />}
      {tab === 'sakoon' && <Sakoon sitting={sitting} setSitting={setSitting} />}
      {tab === 'dhikr' && <Dhikr />}
      {tab === 'bayan' && <Bayan />}
      {!sitting && (
        <View accessibilityRole="tablist" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingBottom: Math.max(inset.bottom, 8), paddingTop: 8, backgroundColor: 'rgba(7,14,31,.97)', flexDirection: 'row', justifyContent: 'center' }}>
          {TABS.map(([id, label, icon]) => (
            <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: tab === id }} onPress={() => { tap(); setTab(id); }} style={{ flex: 1, maxWidth: 120, minHeight: 50, alignItems: 'center', justifyContent: 'center', gap: 3 }}>
              <Icon name={icon} color={tab === id ? C.lamp : C.soft} /><Text style={{ fontSize: 13, color: tab === id ? C.lamp : C.soft }}>{label}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {door && <Door onOpen={() => setDoor(false)} />}
    </View>
  );
}
export default function App() {
  const [fonts, fontError] = useFonts({ AmiriQuran: require('./assets/fonts/AmiriQuran.ttf'), Nastaliq: require('./assets/fonts/Nastaliq.ttf'), Cormorant: require('./assets/fonts/Cormorant.ttf') });
  const [ready, setReady] = useState(false);
  useEffect(() => { initAudio(); loadStore().finally(() => setReady(true)); if (Platform.OS === 'web') document.body.style.backgroundColor = '#060d1f'; }, []);
  return <SafeAreaProvider style={{ backgroundColor: '#060d1f' }}>{ready && (fonts || fontError) ? <Main /> : null}</SafeAreaProvider>;
}
