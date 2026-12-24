import React, { useEffect, useState } from 'react';
import { View, Alert, ScrollView, Pressable } from 'react-native';
import {
  doc,
  onSnapshot,
  updateDoc,
  arrayUnion,
  arrayRemove,
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { useNow, deadlineLabel } from '../hooks/useNow';
import { timeAgo } from '../utils/time';
import { Screen, H1, Body, Muted, Tag, PrimaryButton, GhostButton } from '../components/UI';
import { posterTag } from '../utils/opportunity';

export default function OpportunityDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { user, profile } = useAuth();
  const [item, setItem] = useState(null);
  const [activity, setActivity] = useState([]);
  const now = useNow(15000);

  useEffect(() => {
    return onSnapshot(doc(db, 'opportunities', id), (snap) => {
      if (snap.exists()) setItem({ id: snap.id, ...snap.data() });
    });
  }, [id]);

  useEffect(() => {
    const q = query(collection(db, 'opportunities', id, 'activity'), orderBy('at', 'desc'), limit(8));
    return onSnapshot(q, (snap) => setActivity(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
  }, [id]);

  if (!item) {
    return (
      <Screen noInset>
        <Muted>Loading...</Muted>
      </Screen>
    );
  }

  const joined = item.participants?.length || 0;
  const isJoined = item.participants?.includes(user?.uid);
  const isFull = item.capacity ? joined >= item.capacity && !isJoined : false;
  const dl = deadlineLabel(item.deadline, now);
  const isSaved = profile?.saved?.includes(id);

  const toggleSave = async () => {
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        saved: isSaved ? arrayRemove(id) : arrayUnion(id),
      });
    } catch (e) {
      Alert.alert('Tak berjaya simpan', e.message);
    }
  };

  const toggleJoin = async () => {
    if (isFull) return;
    const action = isJoined ? 'left' : 'joined';
    try {
      await updateDoc(doc(db, 'opportunities', id), {
        participants: isJoined ? arrayRemove(user.uid) : arrayUnion(user.uid),
      });
      await addDoc(collection(db, 'opportunities', id, 'activity'), {
        uid: user.uid,
        name: profile?.name || 'Seseorang',
        action,
        at: serverTimestamp(),
      });
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#0E0E22' }}>
      <Screen noInset>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', flex: 1 }}>
            <Tag label={item.type || 'General'} />
            {posterTag(item.postedByRole) && (
              <Tag label={posterTag(item.postedByRole).label} tone={posterTag(item.postedByRole).tone} />
            )}
            {dl && <Tag label={dl.label} tone={dl.tone} />}
          </View>
          <Pressable onPress={toggleSave} hitSlop={10}>
            <Tag label={isSaved ? '🔖 Disimpan' : '🔖 Simpan'} tone={isSaved ? 'mint' : 'violet'} />
          </Pressable>
        </View>
        <H1 style={{ marginTop: 12 }}>{item.title}</H1>
        <Muted style={{ marginBottom: 16 }}>
          {item.postedByRole === 'company'
            ? `Ditawarkan oleh ${item.companyName}`
            : item.postedByRole === 'community' || item.postedByRole === 'creator'
            ? `Dicipta oleh ${item.creatorName}`
            : `Dicipta oleh ${item.creatorName} · ${item.university || 'Any university'}${item.country ? `, ${item.country}` : ''}`}
        </Muted>

        <Body>{item.description}</Body>

        {item.skills?.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
            {item.skills.map((s) => (
              <Tag key={s} label={s} tone="amber" />
            ))}
          </View>
        )}

        {item.reward ? <Muted style={{ marginTop: 16 }}>🏆 {item.reward}</Muted> : null}

        <Muted style={{ marginTop: 8 }}>
          {item.capacity ? `${joined}/${item.capacity} slot terisi` : `${joined} students joined so far`}
          {isFull ? ' · Penuh buat masa ini' : ''}
        </Muted>

        {activity.length > 0 && (
          <View style={{ marginTop: 16 }}>
            <Muted style={{ marginBottom: 6 }}>Aktiviti terkini</Muted>
            {activity.map((a) => (
              <Muted key={a.id} style={{ marginBottom: 2 }}>
                {a.action === 'joined' ? '🟢' : '⚪️'} {a.name} {a.action === 'joined' ? 'join' : 'keluar'} ·{' '}
                {timeAgo(a.at, now)}
              </Muted>
            ))}
          </View>
        )}

	{item.creatorId && item.creatorId !== user?.uid ? (
  <GhostButton
    title="💬 Hubungi pencipta"
    onPress={() => navigation.navigate('ChatRequest', {
      toUid: item.creatorId,
      toName: (item.postedByRole === 'company' ? item.companyName : item.creatorName) || 'Pencipta',
    })}
  />
) : null}

        <PrimaryButton
          title={isFull ? 'Penuh' : isJoined ? 'Batal join' : 'Join / Apply'}
          onPress={toggleJoin}
          disabled={isFull}
        />
      </Screen>
    </ScrollView>
  );
}
