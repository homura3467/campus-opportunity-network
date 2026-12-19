import React, { useState } from 'react';
import { Alert, View, Pressable } from 'react-native';
// [BARU] Gantikan ScrollView dengan komponen ini.
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { CHANNEL_TYPES, CHANNEL_KEYS } from '../utils/channels';
import { Screen, H1, H2, Muted, Input, PrimaryButton, Tag } from '../components/UI';

export default function CreateCommunityScreen({ navigation }) {
  const { user, profile } = useAuth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [scope, setScope] = useState('university');
  const [types, setTypes] = useState(['discussion']);
  const [saving, setSaving] = useState(false);

  const toggleType = (t) =>
    setTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const submit = async () => {
    if (!name.trim() || !description.trim()) {
      Alert.alert('Lengkapkan dulu', 'Nama dan description wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      const ref = await addDoc(collection(db, 'communities'), {
        name: name.trim(),
        description: description.trim(),
        scope,
        university: scope === 'university' ? profile?.university || null : null,
        country: scope === 'university' ? profile?.country || null : null,
        createdBy: user.uid,
        creatorName: profile?.name || 'Anonymous',
        members: [user.uid],
        createdAt: serverTimestamp(),
      });

      // Sequential, after the community exists: the rules check admin
      // status by reading the community doc, so these can't share a batch.
      for (const t of types) {
        await addDoc(collection(db, 'communities', ref.id, 'channels'), {
          name: CHANNEL_TYPES[t].defaultName,
          type: t,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
        });
      }

      Alert.alert('Berjaya!', 'Community korang dah live.');
      navigation.replace('CommunityDetail', { id: ref.id });
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    // [UBAH] KeyboardAwareScrollView auto-scroll ke input yang difokus
    // (penting untuk kotak Description di tengah borang).
    <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: '#0E0E22' }}
      contentContainerStyle={{ paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
    >
      <Screen noInset>
        <H1>Cipta community</H1>
        <Muted style={{ marginBottom: 20 }}>
          Bukan sekadar group chat — setiap sub-grup ada tujuan dan peraturan sendiri.
        </Muted>

        <H2>Skop</H2>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
          <Pressable onPress={() => setScope('university')}>
            <Tag
              label={profile?.university ? `Khas ${profile.university}` : 'Khas universiti saya'}
              tone={scope === 'university' ? 'mint' : 'violet'}
            />
          </Pressable>
          <Pressable onPress={() => setScope('global')}>
            <Tag label="Global (semua universiti)" tone={scope === 'global' ? 'mint' : 'violet'} />
          </Pressable>
        </View>

        <H2>Nama community</H2>
        <Input placeholder="cth. Game Developers" value={name} onChangeText={setName} />
        <H2>Description</H2>
        <Input
          placeholder="Community ni pasal apa..."
          value={description}
          onChangeText={setDescription}
          multiline
          style={{ height: 100, textAlignVertical: 'top' }}
        />

        <H2>Sub-grup awal</H2>
        <Muted style={{ marginBottom: 8 }}>
          Jenis tak boleh ditukar lepas dicipta. Boleh tambah lagi kemudian.
        </Muted>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
          {CHANNEL_KEYS.map((t) => (
            <Pressable key={t} onPress={() => toggleType(t)}>
              <Tag
                label={`${CHANNEL_TYPES[t].icon} ${CHANNEL_TYPES[t].label}`}
                tone={types.includes(t) ? 'mint' : 'violet'}
              />
            </Pressable>
          ))}
        </View>

        <PrimaryButton title={saving ? 'Mencipta...' : 'Cipta community'} onPress={submit} disabled={saving} />
      </Screen>
    </KeyboardAwareScrollView>
  );
}