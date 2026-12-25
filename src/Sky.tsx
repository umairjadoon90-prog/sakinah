import { LinearGradient } from 'expo-linear-gradient';
import { memo, useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient as SG, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { moonAge, type Phase } from './prayer';

type Look = { sky: [string, string, string, string]; far: string; near: string; water: string; stars: number; lamps: boolean };
export const LOOK: Record<Phase, Look> = {
  tahajjud: { sky: ['#040a1c', '#0a1836', '#152c54', '#2a4a72'], far: '#122644', near: '#060f22', water: '#0c1c38', stars: 1, lamps: true },
  fajr: { sky: ['#13244a', '#34497a', '#8b7596', '#efb08f'], far: '#4b4d74', near: '#1b2544', water: '#5a5d84', stars: 0.45, lamps: true },
  morning: { sky: ['#1f5c80', '#3f86a3', '#8fbcc0', '#f3dcb0'], far: '#5d8f9c', near: '#1d4a5c', water: '#6da2ab', stars: 0, lamps: false },
  day: { sky: ['#17587f', '#2f7ea3', '#6eacbf', '#cfe0d2'], far: '#4c8799', near: '#174558', water: '#5b9bad', stars: 0, lamps: false },
  asr: { sky: ['#285674', '#5b7f8b', '#c39a6c', '#f2c078'], far: '#8a7f6c', near: '#33444d', water: '#a58c69', stars: 0, lamps: false },
  maghrib: { sky: ['#1d2450', '#5a3b6b', '#b9566a', '#f59a63'], far: '#6d4364', near: '#251f41', water: '#8a4d66', stars: 0.35, lamps: true },
  night: { sky: ['#060d22', '#0e1e40', '#1c365f', '#35557c'], far: '#182f50', near: '#081329', water: '#12264a', stars: 0.9, lamps: true },
};

let seed = 114;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const STARS = [0, 1, 2].map(() => Array.from({ length: 34 }, () => ({ x: rnd() * 100, y: rnd() * 62, r: 0.5 + rnd() * rnd() * 1.5 })));

function useLoop(ms: number, on = true) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!on) return;
    let a: Animated.CompositeAnimation | undefined, dead = false;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((still) => {
      if (still || dead) return;
      const go = (toValue: number) => Animated.timing(v, { toValue, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
      a = Animated.loop(Animated.sequence([go(1), go(0)])); a.start();
    });
    return () => { dead = true; a?.stop(); };
  }, [ms, on, v]);
  return v;
}
function Twinkle({ i, strength, w, h }: { i: number; strength: number; w: number; h: number }) {
  const v = useLoop(2600 + i * 1700);
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: v.interpolate({ inputRange: [0, 1], outputRange: [strength * 0.35, strength] }) }]}>
      <Svg width={w} height={h}>{STARS[i].map((p, k) => <Circle key={k} cx={(p.x / 100) * w} cy={(p.y / 100) * h} r={p.r} fill="#fffbe9" />)}</Svg>
    </Animated.View>
  );
}
/** Tonight's moon, drawn at its real phase as seen from the northern hemisphere. */
function Moon({ age, r }: { age: number; r: number }) {
  const waxing = age < 0.5, k = Math.cos(2 * Math.PI * age); // 1 new, -1 full
  const lit = `M0 ${-r} A${r} ${r} 0 0 ${waxing ? 1 : 0} 0 ${r} A${Math.abs(k) * r} ${r} 0 0 ${(k > 0) === waxing ? 0 : 1} 0 ${-r}Z`;
  return <G><Circle r={r * 3.4} fill="url(#halo)" /><Circle r={r} fill="#fff6d8" opacity={0.09} /><Path d={lit} fill="#fff4d2" /></G>;
}
const MOSQUE = 'M150 120V84h6V40l3-9 3 9v44h8V72h10c-4-22 8-36 20-44l2-8 2 8c12 8 24 22 20 44h10v12h8V40l3-9 3 9v44h6v36z';
const DOORS = [[170, 96], [184, 92], [198, 88], [212, 92], [226, 96]];

export const Sky = memo(function Sky({ phase, sun, moon, now, mode, dim = 0 }: { phase: Phase; sun: number; moon: number; now: number; mode: 'home' | 'sitting' | 'plain'; dim?: number }) {
  const { width: w, height: h } = useWindowDimensions();
  const scene = mode !== 'plain', L = LOOK[phase], drift = useLoop(9000, scene);
  const dark = phase === 'tahajjud' || phase === 'night' || phase === 'fajr' || phase === 'maghrib';
  const p = dark ? (phase === 'fajr' ? 0.92 : phase === 'maghrib' ? 0.08 : moon) : sun;
  const cx = w * (0.14 + 0.72 * p), cy = h * (0.43 - 0.06 * Math.sin(Math.PI * p));
  const sh = Math.min(w * 0.82, h * (mode === 'home' ? 0.34 : 0.36)), horizon = h * (mode === 'home' ? 0.665 : 0.87);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={L.sky} locations={[0, 0.34, 0.62, 0.88]} style={StyleSheet.absoluteFill} />
      {L.stars > 0 && [0, 1, 2].map((i) => <Twinkle key={i} i={i} strength={L.stars} w={w} h={h} />)}
      <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="halo"><Stop offset="0" stopColor="#fff1c4" stopOpacity={0.34} /><Stop offset="1" stopColor="#fff1c4" stopOpacity={0} /></RadialGradient>
          <SG id="w" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={L.water} /><Stop offset="1" stopColor={L.near} /></SG>
        </Defs>
        {mode === 'home' && <G transform={`translate(${cx} ${cy})`}>{dark ? <Moon age={moonAge(new Date(now))} r={19} /> : <G><Circle r={95} fill="url(#halo)" /><Circle r={19} fill="#fff3cf" /></G>}</G>}
        {scene && (
          <G>
            <Path d={`M0 ${horizon} V${horizon - sh * 0.2} Q${w * 0.16} ${horizon - sh * 0.36} ${w * 0.34} ${horizon - sh * 0.17} T${w * 0.68} ${horizon - sh * 0.23} T${w} ${horizon - sh * 0.15} V${horizon}Z`} fill={L.far} />
            <G transform={`translate(${w / 2 - 200 * (sh / 230)} ${horizon - 119 * (sh / 230)}) scale(${sh / 230})`}>
              <Path d="M-900 122 V112 Q60 96 150 104 L250 104 Q340 96 1300 112 V122Z" fill={L.near} />
              <Path d={MOSQUE} fill={L.near} />
              {DOORS.map(([x, y]) => <Path key={x} d={`M${x - 3.500} 114V${y + 4}q0-4 3.500-6 3.500 2 3.500 6V114z`} fill={L.lamps ? '#ffd58a' : L.water} opacity={L.lamps ? 0.95 : 0.6} />)}
            </G>
            <Rect x={0} y={horizon} width={w} height={h - horizon} fill="url(#w)" />
            <G transform={`translate(${w / 2 - 200 * (sh / 230)} ${horizon + 70 * (sh / 230)}) scale(${sh / 230} ${-0.58 * (sh / 230)})`} opacity={0.34}><Path d={MOSQUE} fill={L.near} /></G>
          </G>
        )}
      </Svg>
      {scene && (
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: drift.interpolate({ inputRange: [0, 1], outputRange: [-9, 9] }) }] }]}>
          <Svg width={w} height={h}>
            {Array.from({ length: 13 }, (_, i) => <Ellipse key={i} cx={w / 2 + ((i * 37) % 90) - 45} cy={horizon + 7 + i * sh * 0.029} rx={14 + ((i * 23) % 44)} ry={0.9} fill={L.lamps ? '#ffd58a' : '#fff6dc'} opacity={0.42 - i * 0.03} />)}
          </Svg>
        </Animated.View>
      )}
      {dim > 0 && <View style={[StyleSheet.absoluteFill, { backgroundColor: '#081226', opacity: dim }]} />}
    </View>
  );
});
