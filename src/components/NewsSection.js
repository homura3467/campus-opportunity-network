import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Pressable } from 'react-native';
import {
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  doc,
  updateDoc,
  arrayUnion,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { openExternal } from '../utils/links';
import { Card, H2, Muted, Tag } from './UI';

// ---------- Ujian ciri: "Berita untuk kau" ----------
// Direka untuk menjimatkan data Firestore:
//  - BACAAN SEKALI (getDocs), bukan pendengar langsung.
//  - Maksimum 10 dokumen setiap kali dimuat.
//  - Cache dalam memori 10 minit: membuka tab Home berulang kali tak mencetuskan bacaan.
//  - Tiada apa dipaparkan jika tiada berita, jadi skrin Home tak berubah sehingga admin tambah berita.
//  - 1 tulisan sahaja bagi setiap pengguna bagi setiap berita yang dibuka (untuk mengukur penggunaan).

const NEWS_LIMIT = 10;
const SHOW_COUNT = 5;
const CACHE_MS = 10 * 60 * 1000;
const MIN_REFRESH_MS = 30 * 1000;

// Cache peringkat modul (hidup selagi app terbuka).
let cache = { at: 0, items: null };

const norm = (s) => String(s || '').trim().toLowerCase();

// Padanan ringkas topik berita dengan minat pengguna (teks bebas). Cukup untuk
// ujian; jika ciri ini terbukti berguna, ganti dengan senarai topik tetap.
export function matchesInterests(topics, interests) {
  const ts = (topics || []).map(norm).filter(Boolean);
  const is = (interests || []).map(norm).filter(Boolean);
  return ts.some((t) =>
    is.some(
      (i) => t === i || (t.length >= 3 && i.includes(t)) || (i.length >= 3 && t.includes(i))
    )
  );
}

export default function NewsSection() {
  const { user, profile } = useAuth();
  const { t } = useLang();
  const [items, setItems] = useState(cache.items || []);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (force = false) => {
    const age = Date.now() - cache.at;
    // Paksa-segar pun dihadkan sekali setiap 30 saat.
    if (cache.items && age < (force ? MIN_REFRESH_MS : CACHE_MS)) {
      setItems(cache.items);
      return;
    }
    setLoading(true);
    try {
      const snap = await getDocs(
        query(collection(db, 'news'), orderBy('createdAt', 'desc'), limit(NEWS_LIMIT))
      );
      cache = { at: Date.now(), items: snap.docs.map((d) => ({ id: d.id, ...d.data() })) };
      setItems(cache.items);
    } catch (e) {
      // Senyap: bahagian ini pilihan dan tak patut mengganggu skrin Home.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  // Berita yang padan dengan minat dipaparkan dahulu; selebihnya ikut kebaharuan.
  const top = useMemo(() => {
    const interests = profile?.interests;
    return items
      .map((n) => ({ ...n, _match: matchesInterests(n.topics, interests) }))
      .sort((a, b) => Number(b._match) - Number(a._match))
      .slice(0, SHOW_COUNT);
  }, [items, profile?.interests]);

  const open = (n) => {
    openExternal(n.url);
    if (user && !(n.clickedBy || []).includes(user.uid)) {
      updateDoc(doc(db, 'news', n.id), { clickedBy: arrayUnion(user.uid) })
        .then(() => {
          cache = {
            ...cache,
            items: (cache.items || []).map((x) =>
              x.id === n.id ? { ...x, clickedBy: [...(x.clickedBy || []), user.uid] } : x
            ),
          };
          setItems(cache.items);
        })
        .catch(() => {});
    }
  };

  if (top.length === 0) return null;

  return (
    <View style={{ marginBottom: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <H2>📰 {t('news.title')}</H2>
        <Pressable onPress={() => load(true)} hitSlop={10}>
          <Muted>{loading ? '…' : '↻'}</Muted>
        </Pressable>
      </View>

      {top.map((n) => (
        <Card key={n.id} onPress={() => open(n)}>
          {n._match ? <Tag label={t('news.matched')} tone="mint" /> : null}
          <H2 style={{ marginTop: n._match ? 8 : 0 }} numberOfLines={3}>
            {n.title}
          </H2>
          <Muted>
            {n.source} · {t('news.read')}
          </Muted>
        </Card>
      ))}
    </View>
  );
}