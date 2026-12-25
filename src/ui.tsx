import { type ReactNode } from 'react';
import { Linking, Modal, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import type { Ayah, Hadith } from './content';
import { tap } from './sound';
import { useStore } from './store';

export const C = { ink: '#fbf6ea', soft: 'rgba(251,246,234,.78)', dim: 'rgba(251,246,234,.6)', glass: 'rgba(9,18,38,.66)', line: 'rgba(251,246,234,.16)', lamp: '#ffd58a', sheet: '#101d33', well: 'rgba(251,246,234,.08)' };
export const F = { title: 'Cormorant', quran: 'IndoPak', urdu: 'Nastaliq' };

type T = { children: ReactNode; style?: StyleProp<TextStyle>; size?: number; color?: string };
export const Title = ({ children, style, size = 30, color = C.ink }: T) => <Text accessibilityRole="header" style={[{ fontFamily: F.title, fontSize: size, lineHeight: size * 1.14, color, fontVariant: ['lining-nums'] }, style]}>{children}</Text>;
export const Body = ({ children, style, size = 16, color = C.soft }: T) => <Text style={[{ fontSize: size, lineHeight: size * 1.5, color }, style]}>{children}</Text>;
/** Indo-Pak letters. The font is fine-lined and may not be altered, so the web draws a hair of outline to make it easier on the eyes.
 * It draws a flower for a comma and has no full stop, so a hadith shows a wider gap there. */
const bolder: any = Platform.OS === 'web' ? { WebkitTextStrokeWidth: '0.45px', WebkitTextStrokeColor: 'currentcolor' } : null;
export const Quran = ({ children, style, size = 31, color = C.ink }: T) => <Text style={[bolder, { fontFamily: F.quran, fontSize: size, lineHeight: size * 2, color, writingDirection: 'rtl', textAlign: 'right' }, style]}>{typeof children === 'string' ? children.replace(/\s*[،.]\s*/g, '\u2002 ').trim() : children}</Text>;
export const Urdu = ({ children, style, size = 17, color = C.ink }: T) => <Text style={[{ fontFamily: F.urdu, fontSize: size, lineHeight: size * 2.3, color, writingDirection: 'rtl', textAlign: 'right' }, style]}>{children}</Text>;

export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[s.card, style]}>{children}</View>;

export function Btn({ label, onPress, solid, style, on }: { label: string; onPress: () => void; solid?: boolean; on?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={on === undefined ? undefined : { selected: on }} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [s.btn, (solid || on) && { backgroundColor: C.lamp, borderColor: C.lamp }, pressed && { opacity: 0.7 }, style]}>
      <Text style={{ fontSize: 16, fontWeight: '500', color: solid || on ? '#1c2437' : C.ink }}>{label}</Text>
    </Pressable>
  );
}

const ICONS = {
  home: 'M4 20V11a8 8 0 0 1 16 0v9M2 20h20M12 3V1M9.5 20v-4a2.5 2.5 0 0 1 5 0v4',
  book: 'M12 6c-2-1.6-5-2-9-2v14c4 0 7 .4 9 2 2-1.6 5-2 9-2V4c-4 0-7 .4-9 2zM12 6v14',
  breath: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 5.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z',
  beads: 'M12 3a1.6 1.6 0 1 0 0 3.200 1.600 1.600 0 0 0 0-3.200zM6.500 5.500a1.600 1.600 0 1 0 0 3.200 1.600 1.600 0 0 0 0-3.200zM17.500 5.500a1.600 1.600 0 1 0 0 3.200 1.600 1.600 0 0 0 0-3.200zM4.700 11a1.600 1.600 0 1 0 0 3.200 1.600 1.600 0 0 0 0-3.200zM19.300 11a1.600 1.600 0 1 0 0 3.200 1.600 1.600 0 0 0 0-3.200zM8.500 15.500a1.600 1.600 0 1 0 0 3.200 1.600 1.600 0 0 0 0-3.200zM15.500 15.500a1.600 1.600 0 1 0 0 3.200 1.600 1.600 0 0 0 0-3.200zM12 18v4',
  voice: 'M4 10v4M8 7v10M12 4v16M16 8v8M20 10.500v3',
  hands: 'M11 20.500V7.500a1.500 1.500 0 0 0-3 0v5L5.500 15a3 3 0 0 0-.5 3.200l1 2.300M13 20.500V7.500a1.500 1.500 0 0 1 3 0v5l2.500 2.500a3 3 0 0 1 .5 3.200l-1 2.300M12 2v2',
  mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21M8.500 21h7',
  gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  close: 'M6 6l12 12M18 6L6 18', share: 'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8', play: 'M8 5v14l11-7z', pause: 'M8 5v14M16 5v14', back: 'M15 5l-7 7 7 7', check: 'M5 12.500l4.500 4.500L19 7.500', undo: 'M4 9h10a5 5 0 0 1 0 10H8M4 9l4-4M4 9l4 4',
};
export const Icon = ({ name, size = 24, color = C.ink }: { name: keyof typeof ICONS; size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d={ICONS[name]} stroke={color} strokeWidth={1.500} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
export const IconBtn = ({ name, label, onPress, color, size }: { name: keyof typeof ICONS; label: string; onPress: () => void; color?: string; size?: number }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => { tap(); onPress(); }} style={({ pressed }) => [s.icon, pressed && { opacity: 0.5 }]}><Icon name={name} color={color} size={size} /></Pressable>
);

/** The Indo-Pak font keeps its pause signs in code points that other apps show as unrelated words. */
export const plain = (t: string) => t.replace(/[\ufd30-\ufd3d\ufd40-\ufdc7\ufdf0\ufdf1\ufdf3-\ufdf5]/g, '').replace(/([\u0660-\u0669])\ufdf2/g, '$1').replace(/\u0658/g, '\u0653').replace(/ ([\u0660-\u0669]+)(?=\s|$)/g, ' ﴿$1﴾');

export async function share(message: string) {
  const text = plain(message);
  try {
    const nav = (globalThis as any).navigator;
    if (Platform.OS === 'web') await (nav.share ? nav.share({ text }) : nav.clipboard.writeText(text));
    else await Share.share({ message: text });
  } catch {}
}

/** The three voices of one text: Arabic, Urdu, English, following the reader's settings. */
export function Passage({ a, u, e, center, size }: { a: string; u: string; e: string; center?: boolean; size?: number }) {
  const { urdu, english } = useStore();
  const al = center ? ({ textAlign: 'center' } as const) : undefined;
  return (
    <View style={{ gap: 10 }}>
      <Quran size={size} style={al}>{a}</Quran>
      {urdu && <Urdu style={al}>{u}</Urdu>}
      {english && <Body style={al}>{e}</Body>}
    </View>
  );
}
export const Source = ({ label, note, text }: { label: string; note?: string; text: string }) => (
  <View style={s.source}>
    <View style={{ flex: 1 }}><Text style={{ color: C.lamp, fontSize: 14 }}>{label}</Text>{note ? <Text style={{ color: C.dim, fontSize: 13, marginTop: 3, lineHeight: 18 }}>{note}</Text> : null}</View>
    <IconBtn name="share" label="Share" size={20} color={C.soft} onPress={() => share(text)} />
  </View>
);
export const AyahView = ({ x, center }: { x: Ayah; center?: boolean }) => (
  <View><Passage {...x} center={center} /><Source label={`Qur’an, ${x.name} ${x.ref}`} text={`${x.a}\n\n${x.u}\n\n${x.e}\n\nQur’an ${x.ref}`} /></View>
);
export const HadithView = ({ x }: { x: Hadith }) => (
  <View><Passage a={x.a} u={x.u} e={x.e} size={28} /><Source label={x.ref} note={`Narrated by ${x.by}${x.g ? `. Grading: ${x.g}` : ''}`} text={`${x.a}\n\n${x.u}\n\n${x.e}\n\n${x.ref}`} /></View>
);

export function Sheet({ open, title, onClose, children, scroll = true }: { open: boolean; title: string; onClose: () => void; children: ReactNode; scroll?: boolean }) {
  return (
    <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView edges={Platform.OS === 'web' ? ['top', 'bottom'] : ['bottom']} style={{ flex: 1, backgroundColor: C.sheet }}>
        <View style={s.head}><Title size={28} style={{ flex: 1 }}>{title}</Title><IconBtn name="close" label="Close" onPress={onClose} /></View>
        {scroll ? <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.sheetBody}>{children}</ScrollView> : children}
      </SafeAreaView>
    </Modal>
  );
}
/** A plain link on web, the YouTube app or Safari on iPhone. */
export function LinkRow({ url, children, style }: { url: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const web: any = Platform.OS === 'web' ? { href: url, hrefAttrs: { target: '_blank', rel: 'noopener' } } : { onPress: () => { tap(); Linking.openURL(url).catch(() => {}); } };
  return Platform.OS === 'web' ? <View {...web} style={style}>{children}</View> : <Pressable accessibilityRole="link" {...web} style={({ pressed }: { pressed: boolean }) => [style, pressed && { opacity: 0.6 }]}>{children}</Pressable>;
}
export const s = StyleSheet.create({
  card: { backgroundColor: C.glass, borderRadius: 24, padding: 20 },
  btn: { minHeight: 46, paddingHorizontal: 18, borderRadius: 23, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', backgroundColor: C.well },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  source: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 8 },
  head: { flexDirection: 'row', alignItems: 'center', paddingLeft: 22, paddingRight: 10, paddingTop: 18, paddingBottom: 8 },
  sheetBody: { padding: 22, paddingTop: 8, paddingBottom: 48, gap: 22, width: '100%', maxWidth: 640, alignSelf: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  input: { color: C.ink, fontSize: 16, backgroundColor: C.well, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 13, minHeight: 48 },
});
