import React, { useEffect, useMemo, useState } from 'react';
// [PEMBETULAN] Import react-native tertinggal dalam versi lama: Alert, View dan
// Pressable tidak ditakrifkan, jadi skrin ini akan terhempas.
import { Alert, View, Pressable } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { useNow } from '../hooks/useNow';
import { normalizeUrl } from '../utils/links';
import { Screen, H1, H2, Body, Muted, Card, Tag, Input, PrimaryButton, ErrorNote } from '../components/UI';

const DURATIONS = [7, 14, 30];
const MAX_PENDING = 3;

// Label diterjemah melalui kunci 'ad.status.<status>'; di sini hanya warna.
const STATUS_TONE = { pending: 'amber', approved: 'mint', rejected: 'amber' };

export default function CreateAdScreen() {
  const { user, profile } = useAuth();
  const { t } = useLang();
  const now = useNow(60000);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [link, setLink] = useState('');
  const [days, setDays] = useState(7);
  const [saving, setSaving] = useState(false);
  const [mine, setMine] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'ads'), where('ownerId', '==', user.uid));
    return onSnapshot(
      q,
      (s) => {
        setMine(s.docs.map((d) => ({ id: d.id, ...d.data() })));
        setError(null);
      },
      (e) => setError(e.code || e.message)
    );
  }, [user.uid]);

  const sorted = useMemo(
    () =>
      [...mine].sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Date.now()) - (a.createdAt?.toMillis?.() ?? Date.now())
      ),
    [mine]
  );
  const pendingCount = mine.filter((a) => a.status === 'pending').length;

  const submit = async () => {
    const ti = title.trim();
    const url = normalizeUrl(link);
    if (!ti || !link.trim()) {
      Alert.alert(t('common.fillFirst'), t('ad.fill.body'));
      return;
    }
    if (!/^https:\/\/[^\s]+\.[^\s]+$/.test(url)) {
      Alert.alert(t('ad.link.invalid.title'), t('ad.link.invalid.body'));
      return;
    }
    // Client-side guard only — real rate limiting needs a server.
    if (pendingCount >= MAX_PENDING) {
      Alert.alert(t('ad.tooMany.title'), t('ad.tooMany.body', { n: MAX_PENDING }));
      return;
    }
    setSaving(true);
    try {
      await addDoc(collection(db, 'ads'), {
        ownerId: user.uid,
        ownerName: profile?.companyName || profile?.name || 'Pengguna Campus',
        title: ti,
        text: text.trim(),
        link: url,
        durationDays: days,
        status: 'pending',
        createdAt: serverTimestamp(),
        expiresAt: Timestamp.fromDate(new Date(Date.now() + days * 86400000)),
      });
      setTitle('');
      setText('');
      setLink('');
      Alert.alert(t('ad.sent.title'), t('ad.sent.body'));
    } catch (e) {
      Alert.alert(t('common.failed'), e.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = (ad) => {
    Alert.alert(t('ad.delete.title'), ad.title, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () =>
          deleteDoc(doc(db, 'ads', ad.id)).catch((e) => Alert.alert(t('common.failed'), e.message)),
      },
    ]);
  };

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: '#0E0E22' }}
      contentContainerStyle={{ paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
    >
      <Screen noInset>
        <H1>{t('ad.screen.title')}</H1>
        <Muted style={{ marginBottom: 16 }}>{t('ad.intro')}</Muted>

        <Card>
          <H2>{t('ad.rules.title')}</H2>
          <Muted>{t('ad.rules.body')}</Muted>
        </Card>

        <H2>{t('ad.field.title')}</H2>
        <Input placeholder={t('ad.field.title.ph')} value={title} onChangeText={setTitle} maxLength={60} />
        <H2>{t('ad.field.text')}</H2>
        <Input
          placeholder={t('ad.field.text.ph')}
          value={text}
          onChangeText={setText}
          maxLength={140}
        />
        <H2>{t('ad.field.link')}</H2>
        <Input
          placeholder="https://..."
          autoCapitalize="none"
          keyboardType="url"
          value={link}
          onChangeText={setLink}
        />

        <H2>{t('ad.field.duration')}</H2>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          {DURATIONS.map((d) => (
            <Pressable key={d} onPress={() => setDays(d)}>
              <Tag label={t('ad.days', { n: d })} tone={days === d ? 'mint' : 'violet'} />
            </Pressable>
          ))}
        </View>

        <PrimaryButton
          title={saving ? t('ad.submitting') : t('ad.submit')}
          onPress={submit}
          disabled={saving}
        />

        <H2 style={{ marginTop: 24 }}>{t('ad.mine')}</H2>
        <ErrorNote error={error} />
        {sorted.length === 0 && !error ? <Muted>{t('ad.none')}</Muted> : null}
        {sorted.map((ad) => {
          const expired = ad.expiresAt && ad.expiresAt.toDate().getTime() <= now.getTime();
          const status = STATUS_TONE[ad.status] ? ad.status : 'pending';
          return (
            <Card key={ad.id}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                <Tag label={t(`ad.status.${status}`)} tone={STATUS_TONE[status]} />
                {ad.status === 'approved' && expired ? <Tag label={t('ad.expired')} tone="amber" /> : null}
              </View>
              <H2>{ad.title}</H2>
              {ad.text ? <Body>{ad.text}</Body> : null}
              <Muted style={{ marginTop: 4 }}>{ad.link}</Muted>
              <Pressable onPress={() => remove(ad)} style={{ alignSelf: 'flex-start', marginTop: 8 }}>
                <Muted>🗑 {t('common.delete')}</Muted>
              </Pressable>
            </Card>
          );
        })}
      </Screen>
    </KeyboardAwareScrollView>
  );
}