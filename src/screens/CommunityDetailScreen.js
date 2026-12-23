import React, { useEffect, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'
import {
  collection,
  doc,
  onSnapshot,
  updateDoc,
  arrayUnion,
  arrayRemove,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { CHANNEL_TYPES, isCommunityAdmin } from '../utils/channels';
import { Screen, H1, H2, Body, Muted, Card, Tag, Input, PrimaryButton, GhostButton, ErrorNote } from '../components/UI';

export default function CommunityDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { user } = useAuth();
  const [item, setItem] = useState(null);
  const [channels, setChannels] = useState([]);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [channelsError, setChannelsError] = useState(null);

  const isMember = !!item?.members?.includes(user?.uid);
  const admin = isCommunityAdmin(item, user?.uid);

  useEffect(() => {
    return onSnapshot(doc(db, 'communities', id), (snap) => {
      if (snap.exists()) setItem({ id: snap.id, ...snap.data() });
    });
  }, [id]);

  // Sub-groups are members-only (rules enforce it too), so don't listen
  // until the user has joined.
  useEffect(() => {
    if (!isMember) {
      setChannels([]);
      return;
    }
    const q = query(collection(db, 'communities', id, 'channels'), orderBy('createdAt', 'asc'));
    return onSnapshot(
      q,
      (snap) => {
        setChannels(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setChannelsError(null);
      },
      (e) => {
        setChannels([]);
        setChannelsError(e.code || e.message);
      }
    );
  }, [id, isMember]);

  if (!item) {
    return (
      <Screen noInset>
        <Muted>Loading...</Muted>
      </Screen>
    );
  }

  const toggleMembership = async () => {
    if (item.createdBy === user.uid) {
      Alert.alert('Tak boleh keluar', 'Pencipta community tak boleh keluar dari community sendiri.');
      return;
    }
    try {
      await updateDoc(doc(db, 'communities', id), {
        members: isMember ? arrayRemove(user.uid) : arrayUnion(user.uid),
      });
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    }
  };

  const startEdit = () => {
    setName(item.name);
    setDescription(item.description);
    setEditing(true);
  };

  const saveEdit = async () => {
    if (!name.trim() || !description.trim()) {
      Alert.alert('Lengkapkan dulu', 'Nama dan description tak boleh kosong.');
      return;
    }
    try {
      await updateDoc(doc(db, 'communities', id), {
        name: name.trim(),
        description: description.trim(),
      });
      setEditing(false);
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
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
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Tag label={item.scope === 'global' ? 'Global' : item.university || 'Universiti'} />
          {admin && !editing && (
            <Pressable onPress={startEdit} hitSlop={10}>
              <Muted>✏️ Edit</Muted>
            </Pressable>
          )}
        </View>

        {editing ? (
          <View style={{ marginTop: 12 }}>
            <Input placeholder="Nama community" value={name} onChangeText={setName} />
            <Input
              placeholder="Description"
              value={description}
              onChangeText={setDescription}
              multiline
              style={{ height: 100, textAlignVertical: 'top' }}
            />
            <PrimaryButton title="Simpan" onPress={saveEdit} />
            <GhostButton title="Batal" onPress={() => setEditing(false)} />
          </View>
        ) : (
          <>
            <H1 style={{ marginTop: 12 }}>{item.name}</H1>
            <Muted style={{ marginBottom: 16 }}>
              Dicipta oleh {item.creatorName}
              {item.country ? ` · ${item.country}` : ''}
            </Muted>
            <Body>{item.description}</Body>
          </>
        )}

        <Muted style={{ marginTop: 16 }}>{item.members?.length || 0} ahli</Muted>

        <PrimaryButton title={isMember ? 'Keluar community' : 'Join community'} onPress={toggleMembership} />

	{item.createdBy !== user?.uid ? (
  <GhostButton
    title="💬 Hubungi pencipta"
    onPress={() => navigation.navigate('ChatRequest', { toUid: item.createdBy, toName: item.creatorName || 'Pencipta' })}
  />
) : null}

        <View style={{ marginTop: 24 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <H2>Sub-grup</H2>
            {admin && (
              <Pressable onPress={() => navigation.navigate('CreateChannel', { communityId: id })} hitSlop={10}>
                <Muted>➕ Cipta</Muted>
              </Pressable>
            )}
          </View>

          <ErrorNote error={channelsError} />

          {!isMember ? (
            <Muted>Join community untuk masuk sub-grup.</Muted>
          ) : channels.length === 0 ? (
            <Muted>Belum ada sub-grup.{admin ? ' Tekan ➕ Cipta untuk mula.' : ''}</Muted>
          ) : (
            channels.map((c) => {
              const meta = CHANNEL_TYPES[c.type] || CHANNEL_TYPES.discussion;
              return (
                <Card
                  key={c.id}
                  onPress={() => navigation.navigate('Channel', { communityId: id, channelId: c.id })}
                >
                  <H2 style={{ marginBottom: 0 }}>
                    {meta.icon} {c.name}
                  </H2>
                  <Muted>
                    {meta.short} · {meta.blurb}
                  </Muted>
                </Card>
              );
            })
          )}
        </View>
      </Screen>
    </KeyboardAwareScrollView>
  );
}
