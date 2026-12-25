import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SPEAKERS, searchUrl } from '../content';
import { set, useStore } from '../store';
import { Body, Btn, C, Card, Icon, IconBtn, LinkRow, Title, Urdu, s } from '../ui';

export function Bayan() {
  const inset = useSafeAreaInsets(), { bayans } = useStore(), [title, setTitle] = useState(''), [url, setUrl] = useState(''), [err, setErr] = useState('');
  const add = () => {
    const u = url.trim();
    if (!/^https:\/\/((www|m|music)\.)?(youtube\.com|youtu\.be)\/\S+$/i.test(u)) return setErr('Paste a full YouTube link, starting with https://');
    set({ bayans: [{ id: String(Date.now()), title: title.trim() || 'Bayan', url: u }, ...bayans] }); setTitle(''); setUrl(''); setErr('');
  };
  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: inset.top + 16, paddingHorizontal: 18, paddingBottom: 120, gap: 14, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
      <Title size={38}>Bayanat</Title>
      <Body color={C.ink}>Sit in the company of the ulama. Each topic opens a YouTube search for that scholar.</Body>
      {bayans.length > 0 && <Card><Title size={25}>Saved by you</Title>{bayans.map((b) => (
        <View key={b.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
          <LinkRow url={b.url} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }}><Icon name="play" size={18} color={C.lamp} /><Text style={{ color: C.ink, fontSize: 16, flex: 1 }}>{b.title}</Text></LinkRow>
          <IconBtn name="close" size={18} color={C.dim} label={`Remove ${b.title}`} onPress={() => set({ bayans: bayans.filter((x) => x.id !== b.id) })} />
        </View>
      ))}</Card>}
      {SPEAKERS.map((p) => (
        <Card key={p.id}>
          <Title size={26}>{p.name}</Title><Urdu size={18} color={C.lamp}>{p.ur}</Urdu>
          {p.topics.map(([en, ur, q]) => (
            <LinkRow key={en} url={searchUrl(`${p.q} ${q}`)} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 54, borderTopWidth: 1, borderColor: C.line, gap: 12 }}>
              <Icon name="play" size={18} color={C.lamp} /><Text style={{ color: C.ink, fontSize: 16, flex: 1 }}>{en}</Text><Urdu size={15} color={C.soft} style={{ lineHeight: 40 }}>{ur}</Urdu>
            </LinkRow>
          ))}
        </Card>
      ))}
      <Card style={{ gap: 12 }}>
        <Title size={25}>Keep a bayan</Title><Body size={15}>Found one that moved your heart? Save its link here.</Body>
        <TextInput accessibilityLabel="Name of the bayan" value={title} onChangeText={setTitle} placeholder="Name" placeholderTextColor={C.dim} style={s.input} />
        <TextInput accessibilityLabel="YouTube link" value={url} onChangeText={setUrl} placeholder="YouTube link" placeholderTextColor={C.dim} autoCapitalize="none" autoCorrect={false} keyboardType="url" style={s.input} />
        {err ? <Body size={15} color={C.lamp}>{err}</Body> : null}
        <Btn solid label="Save" onPress={add} />
      </Card>
    </ScrollView>
  );
}
