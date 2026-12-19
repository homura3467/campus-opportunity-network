import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Alert, Pressable } from 'react-native';
import {
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { normalizeUrl } from '../utils/links';
import { H2, Body, Muted, Card, Input, PrimaryButton } from './UI';

// Alat admin untuk ujian "Berita untuk kau". Teks sengaja dalam Bahasa Melayu
// kerana hanya admin yang melihat bahagian ini.
// Letak <AdminNewsForm /> dalam AdminScreen. Bacaan: maksimum 10 dokumen,
// sekali semasa dibuka dan sekali selepas setiap perubahan.

const norm = (s) => String(s || '').trim().toLowerCase();

export default function AdminNewsForm() {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [source, setSource] = useState('');
  const [url, setUrl] = useState('');
  const [topics, setTopics] = useState('');
  const [items, setItems] = useState([]);
  const [saving, setSaving] = useState(false);

  const loadItems = useCallback(async () => {
    try {
      const s = await getDocs(query(collection(db, 'news'), orderBy('createdAt', 'desc'), limit(10)));
      setItems(s.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (e) {
      Alert.alert('Tak berjaya muat berita', e.message);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  // Bilangan pengguna UNIK yang pernah membuka sekurang-kurangnya satu berita.
  const uniqueReaders = useMemo(() => {
    const set = new Set();
    items.forEach((n) => (n.clickedBy || []).forEach((u) => set.add(u)));
    return set.size;
  }, [items]);

  const add = async () => {
    const t = title.trim();
    const link = normalizeUrl(url);
    if (!t || !source.trim() || !url.trim()) {
      Alert.alert('Lengkapkan dulu', 'Tajuk, sumber dan pautan wajib diisi.');
      return;
    }
    if (!/^https:\/\/[^\s]+$/.test(link)) {
      Alert.alert('Pautan tak sah', 'Guna pautan https:// yang lengkap.');
      return;
    }
    setSaving(true);
    try {
      await addDoc(collection(db, 'news'), {
        title: t.slice(0, 120),
        source: source.trim().slice(0, 40),
        url: link,
        topics: topics.split(',').map(norm).filter(Boolean).slice(0, 3),
        clickedBy: [],
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });
      setTitle('');
      setSource('');
      setUrl('');
      setTopics('');
      await loadItems();
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = (n) => {
    Alert.alert('Padam berita?', n.title, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Padam',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteDoc(doc(db, 'news', n.id));
            await loadItems();
          } catch (e) {
            Alert.alert('Tak berjaya', e.message);
          }
        },
      },
    ]);
  };

  return (
    <View>
      <H2 style={{ marginTop: 24 }}>Tambah berita (ujian)</H2>
      <Muted style={{ marginBottom: 8 }}>
        Tajuk, sumber dan pautan sahaja (bukan teks penuh artikel). Topik: sehingga 3, asingkan dengan koma,
        padankan dengan minat pengguna.
      </Muted>
      <Input placeholder="Tajuk berita" value={title} onChangeText={setTitle} maxLength={120} />
      <Input placeholder="Sumber (cth. Berita Harian)" value={source} onChangeText={setSource} maxLength={40} />
      <Input
        placeholder="Pautan artikel (https://...)"
        autoCapitalize="none"
        keyboardType="url"
        value={url}
        onChangeText={setUrl}
      />
      <Input placeholder="Topik (cth. ai, startup, game dev)" value={topics} onChangeText={setTopics} />
      <PrimaryButton title={saving ? 'Menyimpan...' : 'Tambah berita'} onPress={add} disabled={saving} />

      <H2 style={{ marginTop: 24 }}>Berita terkini ({items.length})</H2>
      <Muted style={{ marginBottom: 8 }}>
        Pembaca unik (sekurang-kurangnya satu berita dibuka): {uniqueReaders}
      </Muted>
      {items.map((n) => (
        <Card key={n.id}>
          <Body numberOfLines={2}>{n.title}</Body>
          <Muted>
            {n.source} · {(n.topics || []).join(', ') || 'tiada topik'} · {(n.clickedBy || []).length} pembaca
          </Muted>
          <Pressable onPress={() => remove(n)} style={{ alignSelf: 'flex-start', marginTop: 6 }}>
            <Muted>🗑 Padam</Muted>
          </Pressable>
        </Card>
      ))}
    </View>
  );
}