import React, { useEffect, useMemo, useState } from 'react';
import { View, Alert, ScrollView } from 'react-native';
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { useNow } from '../hooks/useNow';
import { timeAgo } from '../utils/time';
import { blockDocId, otherMember } from '../utils/chat';
import { Screen, H1, H2, Body, Muted, Card, PrimaryButton, GhostButton, ErrorNote } from '../components/UI';

export default function ChatInboxScreen({ navigation }) {
  const { user } = useAuth();
  const now = useNow();
  const [requests, setRequests] = useState([]);
  const [chats, setChats] = useState([]);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const q = query(
      collection(db, 'chatRequests'),
      where('toUid', '==', user.uid),
      where('status', '==', 'pending')
    );
    return onSnapshot(
      q,
      (s) => {
        setRequests(s.docs.map((d) => ({ id: d.id, ...d.data() })));
        setError(null);
      },
      (e) => {
        setRequests([]);
        setError(e.code || e.message);
      }
    );
  }, [user.uid]);

  useEffect(() => {
    const q = query(collection(db, 'chats'), where('members', 'array-contains', user.uid));
    return onSnapshot(
      q,
      (s) => {
        setChats(s.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) })));
        setError(null);
      },
      (e) => {
        setChats([]);
        setError(e.code || e.message);
      }
    );
  }, [user.uid]);

  // Disusun di client supaya tak perlukan indeks komposit Firestore.
  const sortedChats = useMemo(() => {
    const t = (c) => (c.lastMessageAt || c.createdAt)?.toMillis?.() ?? 0;
    return [...chats].sort((a, b) => t(b) - t(a));
  }, [chats]);

  const accept = async (req) => {
    setBusyId(req.id);
    try {
      // Satu batch: status diterima + chat dicipta serentak (atomik).
      const batch = writeBatch(db);
      batch.update(doc(db, 'chatRequests', req.id), {
        status: 'accepted',
        respondedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'chats', req.id), {
        members: [req.fromUid, req.toUid],
        memberNames: { [req.fromUid]: req.fromName, [req.toUid]: req.toName },
        createdAt: serverTimestamp(),
      });
      await batch.commit();
      navigation.navigate('ChatRoom', { chatId: req.id });
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    } finally {
      setBusyId(null);
    }
  };

  const decline = async (req) => {
    setBusyId(req.id);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'chatRequests', req.id), {
        status: 'declined',
        respondedAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    } finally {
      setBusyId(null);
    }
  };

  const confirmBlock = (req) => {
    Alert.alert(
      `Sekat ${req.fromName}?`,
      'Dia tak akan dapat menghantar permintaan atau mesej kepada kau. Kau boleh nyahsekat kemudian.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Sekat',
          style: 'destructive',
          onPress: async () => {
            setBusyId(req.id);
            try {
              const batch = writeBatch(db);
              batch.set(doc(db, 'blocks', blockDocId(user.uid, req.fromUid)), {
                blockerId: user.uid,
                blockedId: req.fromUid,
                createdAt: serverTimestamp(),
              });
              batch.update(doc(db, 'chatRequests', req.id), {
                status: 'declined',
                respondedAt: serverTimestamp(),
              });
              await batch.commit();
            } catch (e) {
              Alert.alert('Tak berjaya', e.message);
            } finally {
              setBusyId(null);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#0E0E22' }}>
      <Screen noInset>
        <H1>Mesej</H1>
        <ErrorNote error={error} />

        <H2 style={{ marginTop: 12 }}>Permintaan chat</H2>
        {requests.length === 0 ? (
          <Muted style={{ marginBottom: 16 }}>Tiada permintaan baru.</Muted>
        ) : (
          requests.map((r) => (
            <Card key={r.id}>
              <H2 style={{ marginBottom: 2 }}>{r.fromName}</H2>
              <Muted style={{ marginBottom: 8 }}>{timeAgo(r.createdAt, now)}</Muted>
              <Body>{r.message}</Body>
              <PrimaryButton
                title="Terima"
                onPress={() => accept(r)}
                disabled={busyId === r.id}
              />
              <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 16 }}>
                <GhostButton title="Tolak" onPress={() => decline(r)} />
                <GhostButton title="Sekat" onPress={() => confirmBlock(r)} />
              </View>
            </Card>
          ))
        )}

        <H2 style={{ marginTop: 16 }}>Perbualan</H2>
        {sortedChats.length === 0 ? (
          <Muted>
            Belum ada perbualan. Tekan “Hubungi pencipta” pada opportunity atau community untuk hantar
            permintaan.
          </Muted>
        ) : (
          sortedChats.map((c) => {
            const other = otherMember(c.members, user.uid);
            const name = c.memberNames?.[other] || 'Pengguna';
            return (
              <Card key={c.id} onPress={() => navigation.navigate('ChatRoom', { chatId: c.id })}>
                <H2 style={{ marginBottom: 2 }}>{name}</H2>
                <Muted numberOfLines={1}>{c.lastMessage || 'Mulakan perbualan'}</Muted>
              </Card>
            );
          })
        )}
      </Screen>
    </ScrollView>
  );
}