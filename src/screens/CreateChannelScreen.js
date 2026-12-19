import React, { useState } from 'react';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'
import { Alert } from 'react-native';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { CHANNEL_TYPES, CHANNEL_KEYS } from '../utils/channels';
import { Screen, H1, H2, Muted, Input, Card, PrimaryButton } from '../components/UI';

export default function CreateChannelScreen({ route, navigation }) {
  const { communityId } = route.params;
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [type, setType] = useState('discussion');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!name.trim()) {
      Alert.alert('Lengkapkan dulu', 'Nama sub-grup wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      await addDoc(collection(db, 'communities', communityId, 'channels'), {
        name: name.trim(),
        type,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });
      navigation.goBack();
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
      setSaving(false);
    }
  };

  return (
     <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: '#0E0E22' }}
      contentContainerStyle={{ paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
    >
      <Screen noInset>
        <H1>Cipta sub-grup</H1>
        <Muted style={{ marginBottom: 20 }}>
          Jenis tak boleh ditukar selepas dicipta, jadi pilih yang paling sesuai.
        </Muted>

        <H2>Nama</H2>
        <Input placeholder="cth. Pengumuman Fakulti" value={name} onChangeText={setName} />

        <H2>Jenis</H2>
        {CHANNEL_KEYS.map((t) => {
          const meta = CHANNEL_TYPES[t];
          return (
            <Card key={t} onPress={() => setType(t)}>
              <H2 style={{ marginBottom: 0 }}>
                {type === t ? '✅ ' : ''}
                {meta.icon} {meta.label}
              </H2>
              <Muted>{meta.blurb}</Muted>
            </Card>
          );
        })}

        <PrimaryButton title={saving ? 'Mencipta...' : 'Cipta sub-grup'} onPress={submit} disabled={saving} />
      </Screen>
    </KeyboardAwareScrollView>
  );
}
