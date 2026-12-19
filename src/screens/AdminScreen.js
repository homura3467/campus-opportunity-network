import AdminNewsForm from '../components/AdminNewsForm';
import React, { useEffect, useState } from 'react';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { Alert, View, Pressable } from 'react-native';
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  updateDoc,
  deleteDoc,
  addDoc,
  doc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { normalizeUrl, openExternal } from '../utils/links';
import { PRODUCT_CATEGORIES, formatPrice } from '../utils/products';
import { Screen, H1, H2, Body, Muted, Card, Tag, Input, PrimaryButton, ErrorNote } from '../components/UI';

// Owner-only tools. Who counts as admin is decided by Firestore: a doc at
// admins/{your uid} (created by hand in the console) — rules enforce it,
// this screen only hides itself from everyone else.
export default function AdminScreen() {
  const { user, isAdmin } = useAuth();
  const [pending, setPending] = useState([]);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState(null);

  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [affiliateUrl, setAffiliateUrl] = useState('');
  const [category, setCategory] = useState(PRODUCT_CATEGORIES[0]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    const q = query(collection(db, 'ads'), where('status', '==', 'pending'), limit(50));
    return onSnapshot(
      q,
      (s) => {
        setPending(s.docs.map((d) => ({ id: d.id, ...d.data() })));
        setError(null);
      },
      (e) => setError(e.code || e.message)
    );
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'), limit(50));
    return onSnapshot(
      q,
      (s) => setProducts(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (e) => setError(e.code || e.message)
    );
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <Screen noInset>
        <H1>Admin</H1>
        <Muted>Akses admin sahaja.</Muted>
      </Screen>
    );
  }

  const review = async (ad, approve) => {
    try {
      const patch = { status: approve ? 'approved' : 'rejected', reviewedAt: serverTimestamp() };
      // The run starts when it's approved, not when it was submitted.
      if (approve) {
        patch.expiresAt = Timestamp.fromDate(new Date(Date.now() + (ad.durationDays || 7) * 86400000));
      }
      await updateDoc(doc(db, 'ads', ad.id), patch);
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    }
  };

  const addProduct = async () => {
    const t = title.trim();
    const url = normalizeUrl(affiliateUrl);
    if (!t || !affiliateUrl.trim()) {
      Alert.alert('Lengkapkan dulu', 'Tajuk dan pautan afiliasi wajib diisi.');
      return;
    }
    if (!/^https:\/\/[^\s]+$/.test(url)) {
      Alert.alert('Pautan tak sah', 'Guna pautan https:// afiliasi dari dashboard Shopee Affiliate.');
      return;
    }
    const p = parseFloat(price.replace(',', '.'));
    setSaving(true);
    try {
      await addDoc(collection(db, 'products'), {
        title: t,
        price: isNaN(p) ? null : p,
        imageUrl: imageUrl.trim() || null,
        affiliateUrl: url,
        category,
        source: 'shopee',
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });
      setTitle('');
      setPrice('');
      setImageUrl('');
      setAffiliateUrl('');
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    } finally {
      setSaving(false);
    }
  };

  const removeProduct = (p) => {
    Alert.alert('Padam produk?', p.title, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Padam',
        style: 'destructive',
        onPress: () => deleteDoc(doc(db, 'products', p.id)).catch((e) => Alert.alert('Tak berjaya', e.message)),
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

        <H1>🛠 Admin</H1>
        <ErrorNote error={error} />

        <H2 style={{ marginTop: 8 }}>Iklan menunggu semakan ({pending.length})</H2>
        {pending.length === 0 ? <Muted>Tiada iklan menunggu.</Muted> : null}
        {pending.map((ad) => (
          <Card key={ad.id}>
            <H2>{ad.title}</H2>
            {ad.text ? <Body>{ad.text}</Body> : null}
            <Muted style={{ marginTop: 4 }}>
              {ad.ownerName} · {ad.durationDays || 7} hari
            </Muted>
            <Pressable onPress={() => openExternal(ad.link, { title: 'Semak pautan iklan' })}>
              <Muted style={{ marginTop: 4 }}>🔗 {ad.link}</Muted>
            </Pressable>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
              <Pressable onPress={() => review(ad, true)}>
                <Tag label="✅ Terima" tone="mint" />
              </Pressable>
              <Pressable onPress={() => review(ad, false)}>
                <Tag label="❌ Tolak" tone="amber" />
              </Pressable>
            </View>
          </Card>
        ))}
	<AdminNewsForm />
        <H2 style={{ marginTop: 24 }}>Tambah produk Shopee</H2>
        <Muted style={{ marginBottom: 8 }}>
          Ambil pautan afiliasi dari dashboard Shopee Affiliate (affiliate.shopee.com.my), tampal di sini.
        </Muted>
        <Input placeholder="Nama produk" value={title} onChangeText={setTitle} />
        <Input placeholder="Harga (RM, opsyenal)" keyboardType="decimal-pad" value={price} onChangeText={setPrice} />
        <Input
          placeholder="URL gambar (opsyenal)"
          autoCapitalize="none"
          value={imageUrl}
          onChangeText={setImageUrl}
        />
        <Input
          placeholder="Pautan afiliasi Shopee (https://...)"
          autoCapitalize="none"
          value={affiliateUrl}
          onChangeText={setAffiliateUrl}
        />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {PRODUCT_CATEGORIES.map((c) => (
            <Pressable key={c} onPress={() => setCategory(c)}>
              <Tag label={c} tone={category === c ? 'mint' : 'violet'} />
            </Pressable>
          ))}
        </View>
        <PrimaryButton title={saving ? 'Menyimpan...' : 'Tambah produk'} onPress={addProduct} disabled={saving} />

        <H2 style={{ marginTop: 24 }}>Produk ({products.length})</H2>
        {products.map((p) => (
          <Card key={p.id}>
            <Body numberOfLines={2}>{p.title}</Body>
            <Muted>
              {p.category}
              {formatPrice(p.price) ? ` · ${formatPrice(p.price)}` : ''}
            </Muted>
            <Pressable onPress={() => removeProduct(p)} style={{ alignSelf: 'flex-start', marginTop: 6 }}>
              <Muted>🗑 Padam</Muted>
            </Pressable>
          </Card>
        ))}
      </Screen>
    </KeyboardAwareScrollView>
  );
}
