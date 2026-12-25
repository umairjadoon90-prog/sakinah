import { useRef } from 'react';
import { Animated, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { DHIKR } from '../content';
import { dayKey } from '../prayer';
import { chime, tap } from '../sound';
import { set, useStore } from '../store';
import { Body, Btn, C, IconBtn, Quran, Title } from '../ui';

export function Dhikr() {
  const st = useStore(), inset = useSafeAreaInsets(), d = DHIKR.find((x) => x.id === st.dhikr.id) ?? DHIKR[0];
  const pulse = useRef(new Animated.Value(1)).current;
  const key = dayKey(st.place, new Date()), today = st.dhikr.day === key ? st.dhikr.today : 0;
  const { count } = st.dhikr, round = Math.floor(count / d.target), at = count % d.target, full = count > 0 && at === 0;
  const hit = () => {
    set((s) => ({ dhikr: { ...s.dhikr, count: s.dhikr.count + 1, day: key, today: (s.dhikr.day === key ? s.dhikr.today : 0) + 1, total: s.dhikr.total + 1 } }));
    if ((count + 1) % d.target === 0) chime(); else tap();
    pulse.setValue(0.965); Animated.spring(pulse, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }).start();
  };
  const pick = (id: string) => set((s) => ({ dhikr: { ...s.dhikr, id, count: 0 } }));
  const R = 128, len = 2 * Math.PI * R, next = DHIKR[DHIKR.indexOf(d) + 1];
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: inset.top + 14, paddingBottom: 116, alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, width: '100%' }} contentContainerStyle={{ gap: 10, paddingHorizontal: 18 }}>
        {DHIKR.map((x) => <Btn key={x.id} label={x.tr.split(' ').slice(0, 2).join(' ').replace('…', '')} on={x.id === d.id} onPress={() => pick(x.id)} />)}
      </ScrollView>
      <View style={{ paddingHorizontal: 24, alignItems: 'center', maxWidth: 560 }}>
        <Quran size={d.ar.length > 60 ? 25 : 38} style={{ textAlign: 'center' }}>{d.ar}</Quran>
        <Body color={C.ink} style={{ textAlign: 'center' }}>{d.en}</Body>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Count ${d.tr}. ${count} so far`} onPress={hit}>
        <Animated.View style={{ width: 290, height: 290, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pulse }] }}>
          <Svg width={290} height={290} viewBox="-145 -145 290 290" style={{ position: 'absolute' }}>
            <Circle r={142} fill={C.glass} /><Circle r={R} fill="none" stroke={C.line} strokeWidth={7} />
            <Circle r={R} fill="none" stroke={C.lamp} strokeWidth={7} strokeLinecap="round" strokeDasharray={`${len} ${len}`} strokeDashoffset={len * (1 - (full ? 1 : at / d.target))} opacity={count ? 1 : 0} transform="rotate(-90)" />
          </Svg>
          <Title size={84}>{full ? d.target : at}</Title>
          <Text style={{ color: C.soft, fontSize: 15 }}>{full ? 'Alhamdulillah' : `of ${d.target}`}{round > (full ? 1 : 0) ? `, round ${full ? round : round + 1}` : ''}</Text>
        </Animated.View>
      </Pressable>
      <View style={{ alignItems: 'center', gap: 6, paddingHorizontal: 24 }}>
        {full && next && next.target < 100 ? <Btn solid label={`Go on to ${next.tr}`} onPress={() => pick(next.id)} /> : (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}><Body size={15} color={C.ink}>{today.toLocaleString()} today, {st.dhikr.total.toLocaleString()} in all</Body><IconBtn name="undo" label="Start this count again" size={20} color={C.soft} onPress={() => pick(d.id)} /></View>
        )}
        <Body size={14} style={{ textAlign: 'center' }}>{d.ref}</Body>
      </View>
    </ScrollView>
  );
}
