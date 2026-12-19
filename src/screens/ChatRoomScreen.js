import React, { useEffect, useRef, useState } from 'react';
import { View, FlatList, Alert, Pressable, Text, StyleSheet } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useHeaderHeight } from '@react-navigation/elements';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  collection,
  doc,
  onSnapshot,
  addDoc,
  updateDoc,
  setDoc,
  deleteDoc,
  query,
  orderBy,
  limitToLast,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { MESSAGE_MAX, blockDocId, otherMember, clock } from '../utils/chat';
import { colors, fonts, radius } from '../theme/theme';
import { Screen, H2, Muted, Card, Input, GhostButton } from '../components/UI';

// Params: { chatId }
export default function ChatRoomScreen({ route }) {
  const { chatId } = route.params;
  const { user } = useAuth();
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const listRef = useRef(null);

  const [chat, setChat] = useState(null);
  const [intro, setIntro] = useState(null);
  const [messages, setMessages] = useState([]);
  const [iBlocked, setIBlocked] = useState(false);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const otherUid = otherMember(chat?.members, user.uid);
  const otherName = chat?.memberNames?.[otherUid] || 'Pengguna';

  useEffect(
    () =>
      onSnapshot(doc(db, 'chats', chatId), (s) => {
        if (s.exists()) setChat({ id: s.id, ...s.data() });
      }),
    [chatId]
  );

  // Mesej pengenalan daripada permintaan asal (dipaparkan di atas senarai).
  useEffect(
    () =>
      onSnapshot(
        doc(db, 'chatRequests', chatId),
        (s) => setIntro(s.exists() ? s.data() : null),
        () => setIntro(null)
      ),
    [chatId]
  );

  useEffect(() => {
    const q = query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('createdAt', 'asc'),
      limitToLast(100)
    );
    return onSnapshot(
      q,
      (s) =>
        setMessages(
          s.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) }))
        ),
      () => setMessages([])
    );
  }, [chatId]);

  useEffect(() => {
    if (!otherUid) return;
    return onSnapshot(
      doc(db, 'blocks', blockDocId(user.uid, otherUid)),
      (s) => setIBlocked(s.exists()),
      () => setIBlocked(false)
    );
  }, [otherUid]);

  const send = async () => {
    const t = text.trim();
    if (!t || sending) return;
    setSending(true);
    try {
      await addDoc(collection(db, 'chats', chatId, 'messages'), {
        senderId: user.uid,
        text: t,
        createdAt: serverTimestamp(),
      });
      setText('');
      // Ringkasan untuk senarai chat; kegagalan di sini tak kritikal.
      updateDoc(doc(db, 'chats', chatId), {
        lastMessage: t.slice(0, 100),
        lastMessageAt: serverTimestamp(),
      }).catch(() => {});
    } catch (e) {
      Alert.alert(
        'Mesej tak dapat dihantar',
        e?.code === 'permission-denied' ? 'Perbualan ini tidak lagi tersedia.' : e.message
      );
    } finally {
      setSending(false);
    }
  };

  const submitReport = async (reason) => {
    try {
      await addDoc(collection(db, 'reports'), {
        reporterId: user.uid,
        targetType: 'user',
        targetId: otherUid,
        chatId,
        reason,
        // Admin tak boleh baca chat, jadi sertakan 5 mesej terakhir sebagai bukti.
        evidence: messages.slice(-5).map((m) => ({ senderId: m.senderId, text: m.text })),
        createdAt: serverTimestamp(),
      });
      Alert.alert('Terima kasih', 'Laporan dihantar kepada admin.');
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    }
  };

  const askReport = () =>
    Alert.alert('Laporkan sebab?', `Laporan tentang ${otherName}`, [
      { text: 'Spam / penipuan', onPress: () => submitReport('Spam / penipuan') },
      { text: 'Gangguan / tidak sesuai', onPress: () => submitReport('Gangguan / tidak sesuai') },
      { text: 'Batal', style: 'cancel' },
    ]);

  const block = async () => {
    try {
      await setDoc(doc(db, 'blocks', blockDocId(user.uid, otherUid)), {
        blockerId: user.uid,
        blockedId: otherUid,
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    }
  };

  const unblock = async () => {
    try {
      await deleteDoc(doc(db, 'blocks', blockDocId(user.uid, otherUid)));
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    }
  };

  const confirmBlock = () =>
    Alert.alert(`Sekat ${otherName}?`, 'Dia tak akan dapat menghantar mesej kepada kau lagi.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Sekat', style: 'destructive', onPress: block },
    ]);

  const openMenu = () =>
    Alert.alert(otherName, undefined, [
      { text: 'Laporkan', onPress: askReport },
      iBlocked
        ? { text: 'Nyahsekat', onPress: unblock }
        : { text: 'Sekat', style: 'destructive', onPress: confirmBlock },
      { text: 'Batal', style: 'cancel' },
    ]);

  if (!chat) {
    return (
      <Screen noInset>
        <Muted>Loading...</Muted>
      </Screen>
    );
  }

  const renderItem = ({ item }) => {
    const mine = item.senderId === user.uid;
    return (
      <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
        <Text style={[styles.text, mine && styles.textMine]}>{item.text}</Text>
        <Text style={[styles.time, mine && styles.timeMine]}>{clock(item.createdAt)}</Text>
      </View>
    );
  };

  return (
    // keyboardVerticalOffset = tinggi header supaya bar input betul-betul
    // berada di atas keyboard. Laras nilai ini jika ia terlalu tinggi/rendah.
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
    >
      <Screen noInset style={{ paddingBottom: 0 }}>
        <View style={styles.headerRow}>
          <H2 style={{ marginBottom: 0, flex: 1 }}>{otherName}</H2>
          <Pressable onPress={openMenu} hitSlop={12}>
            <Text style={styles.menu}>⋯</Text>
          </Pressable>
        </View>

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingVertical: 8 }}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          ListHeaderComponent={
            intro ? (
              <Card style={{ marginBottom: 12 }}>
                <Muted style={{ marginBottom: 4 }}>Mesej pengenalan daripada {intro.fromName}</Muted>
                <Text style={styles.text}>{intro.message}</Text>
              </Card>
            ) : null
          }
          ListEmptyComponent={<Muted style={{ textAlign: 'center' }}>Mulakan perbualan.</Muted>}
          renderItem={renderItem}
        />

        {iBlocked ? (
          <View style={{ paddingBottom: Math.max(insets.bottom, 8) }}>
            <Muted style={{ textAlign: 'center' }}>Kau telah menyekat {otherName}.</Muted>
            <GhostButton title="Nyahsekat" onPress={unblock} />
          </View>
        ) : (
          <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
            <Input
              placeholder="Tulis mesej..."
              value={text}
              onChangeText={setText}
              multiline
              maxLength={MESSAGE_MAX}
              style={{ flex: 1, marginBottom: 0, maxHeight: 120 }}
            />
            <Pressable
              onPress={send}
              disabled={sending || !text.trim()}
              style={[styles.send, (sending || !text.trim()) && { opacity: 0.5 }]}
            >
              <Text style={styles.sendText}>➤</Text>
            </Pressable>
          </View>
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  menu: { fontSize: 24, color: colors.textMuted, paddingHorizontal: 4 },
  bubble: {
    maxWidth: '80%',
    borderRadius: radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 8,
  },
  mine: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primaryStrong,
    borderBottomRightRadius: 6,
  },
  theirs: {
    alignSelf: 'flex-start',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 6,
  },
  text: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.textBody },
  textMine: { color: '#fff' },
  time: { fontFamily: fonts.body, fontSize: 11, color: colors.textMuted, marginTop: 2, alignSelf: 'flex-end' },
  timeMine: { color: 'rgba(255,255,255,0.8)' },
  bar: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingTop: 8 },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendText: { color: '#fff', fontSize: 18 },
});