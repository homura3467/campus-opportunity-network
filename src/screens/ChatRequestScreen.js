import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import {
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  deleteField,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { useNow } from '../hooks/useNow';
import { INTRO_MAX, requestId, blockDocId, canResend, daysUntilResend } from '../utils/chat';
import { Screen, H1, Body, Muted, Card, Input, PrimaryButton, GhostButton } from '../components/UI';

// Params: { toUid, toName }
export default function ChatRequestScreen({ route, navigation }) {
  const { toUid, toName } = route.params;
  const { user, profile } = useAuth();
  const now = useNow();

  // undefined = sedang dimuat, null = tiada dokumen
  const [forward, setForward] = useState(undefined);
  const [reverse, setReverse] = useState(undefined);
  const [iBlocked, setIBlocked] = useState(undefined);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const fwdId = requestId(user.uid, toUid);
  const revId = requestId(toUid, user.uid);
  const displayName = toName || 'pengguna ini';

  useEffect(
    () =>
      onSnapshot(
        doc(db, 'chatRequests', fwdId),
        (s) => setForward(s.exists() ? { id: s.id, ...s.data() } : null),
        () => setForward(null)
      ),
    [fwdId]
  );

  useEffect(
    () =>
      onSnapshot(
        doc(db, 'chatRequests', revId),
        (s) => setReverse(s.exists() ? { id: s.id, ...s.data() } : null),
        () => setReverse(null)
      ),
    [revId]
  );

  useEffect(
    () =>
      onSnapshot(
        doc(db, 'blocks', blockDocId(user.uid, toUid)),
        (s) => setIBlocked(s.exists()),
        () => setIBlocked(false)
      ),
    [toUid]
  );

  const send = async () => {
    const text = message.trim();
    if (!text) {
      Alert.alert('Tulis mesej pengenalan', 'Perkenalkan diri dan sebab kau nak berhubung.');
      return;
    }
    setBusy(true);
    try {
      const ref = doc(db, 'chatRequests', fwdId);
      if (forward?.status === 'declined') {
        // Hantar semula selepas jeda: kemas kini dokumen sedia ada.
        await updateDoc(ref, {
          status: 'pending',
          message: text,
          createdAt: serverTimestamp(),
          respondedAt: deleteField(),
        });
      } else {
        await setDoc(ref, {
          fromUid: user.uid,
          toUid,
          fromName: (profile?.name || profile?.companyName || 'Seseorang').slice(0, 60),
          toName: displayName.slice(0, 60),
          message: text,
          status: 'pending',
          createdAt: serverTimestamp(),
        });
      }
      setMessage('');
    } catch (e) {
      Alert.alert(
        'Tak dapat hantar permintaan',
        e?.code === 'permission-denied' ? 'Permintaan ini tak dapat dihantar sekarang.' : e.message
      );
    } finally {
      setBusy(false);
    }
  };

  const cancelRequest = async () => {
    try {
      await deleteDoc(doc(db, 'chatRequests', fwdId));
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    }
  };

  const unblock = async () => {
    try {
      await deleteDoc(doc(db, 'blocks', blockDocId(user.uid, toUid)));
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    }
  };

  const renderBody = () => {
    if (toUid === user.uid) {
      return <Muted>Ini akaun kau sendiri.</Muted>;
    }
    if (forward === undefined || reverse === undefined || iBlocked === undefined) {
      return <Muted>Loading...</Muted>;
    }

    if (iBlocked) {
      return (
        <Card>
          <Body>Kau telah menyekat {displayName}.</Body>
          <GhostButton title="Nyahsekat" onPress={unblock} />
        </Card>
      );
    }

    const accepted = forward?.status === 'accepted' ? forward : reverse?.status === 'accepted' ? reverse : null;
    if (accepted) {
      return (
        <Card>
          <Body>Kau dan {displayName} sudah boleh berchat.</Body>
          <PrimaryButton
            title="Buka chat"
            onPress={() => navigation.replace('ChatRoom', { chatId: accepted.id })}
          />
        </Card>
      );
    }

    if (reverse?.status === 'pending') {
      return (
        <Card>
          <Body>{displayName} sudah hantar permintaan chat kepada kau.</Body>
          <PrimaryButton title="Buka peti masuk" onPress={() => navigation.replace('ChatInbox')} />
        </Card>
      );
    }

    if (forward?.status === 'pending') {
      return (
        <Card>
          <Body>Permintaan dihantar. Tunggu {displayName} menjawab.</Body>
          <Muted style={{ marginTop: 8 }}>“{forward.message}”</Muted>
          <GhostButton title="Batalkan permintaan" onPress={cancelRequest} />
        </Card>
      );
    }

    if (forward?.status === 'declined' && !canResend(forward, now)) {
      return (
        <Card>
          <Body>Permintaan ini belum diterima buat masa ini.</Body>
          <Muted style={{ marginTop: 8 }}>
            Kau boleh cuba lagi dalam {daysUntilResend(forward, now)} hari.
          </Muted>
        </Card>
      );
    }

    // Permintaan baharu, atau hantar semula selepas jeda.
    return (
      <>
        <Muted style={{ marginBottom: 12 }}>
          Perkenalkan diri dan nyatakan sebab kau nak berhubung. {displayName} boleh terima atau tolak
          permintaan ini.
        </Muted>
        <Input
          placeholder="cth. Hai, saya nampak projek kau di Opportunity. Boleh kita berbincang?"
          value={message}
          onChangeText={setMessage}
          multiline
          maxLength={INTRO_MAX}
          style={{ minHeight: 100, textAlignVertical: 'top' }}
        />
        <Muted style={{ textAlign: 'right', marginBottom: 8 }}>
          {message.length}/{INTRO_MAX}
        </Muted>
        <PrimaryButton
          title={busy ? 'Menghantar...' : 'Hantar permintaan'}
          onPress={send}
          disabled={busy}
        />
      </>
    );
  };

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: '#0E0E22' }}
      contentContainerStyle={{ paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
    >
      <Screen noInset>
        <H1>Mesej {displayName}</H1>
        {renderBody()}
      </Screen>
    </KeyboardAwareScrollView>
  );
}