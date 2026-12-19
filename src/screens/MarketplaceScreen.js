import React, { useEffect, useMemo, useState } from 'react';
import { View, FlatList, Image, Pressable, Text } from 'react-native';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { openExternal } from '../utils/links';
import { PRODUCT_CATEGORIES, AFFILIATE_NOTE, formatPrice } from '../utils/products';
import { colors, fonts, radius } from '../theme/theme';
import { Screen, H1, Muted, Input, Tag, Card, ErrorNote } from '../components/UI';

const ALL = 'Semua';

function ProductCard({ p }) {
  return (
    <Pressable
      onPress={() =>
        openExternal(p.affiliateUrl, {
          title: 'Buka Shopee?',
          note: 'Pautan afiliasi — Campus mungkin terima komisen. Pembayaran dibuat terus di Shopee.',
        })
      }
      style={({ pressed }) => [
        {
          flex: 1,
          maxWidth: '50%',
          margin: 6,
          backgroundColor: colors.card,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          overflow: 'hidden',
        },
        pressed && { opacity: 0.85 },
      ]}
    >
      {p.imageUrl ? (
        <Image source={{ uri: p.imageUrl }} style={{ width: '100%', height: 130 }} resizeMode="cover" />
      ) : (
        <View style={{ height: 130, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }}>
          <Text style={{ fontSize: 36 }}>🛍</Text>
        </View>
      )}
      <View style={{ padding: 10 }}>
        <Text numberOfLines={2} style={{ fontFamily: fonts.bodySemi, fontSize: 13, color: colors.textPrimary }}>
          {p.title}
        </Text>
        {formatPrice(p.price) ? (
          <Text style={{ fontFamily: fonts.displayMedium, fontSize: 16, color: colors.mint, marginTop: 4 }}>
            {formatPrice(p.price)}
          </Text>
        ) : null}
        <Text style={{ fontFamily: fonts.body, fontSize: 12, color: colors.textMuted, marginTop: 4 }}>
          🛒 Lihat di Shopee
        </Text>
      </View>
    </Pressable>
  );
}

export default function MarketplaceScreen({ navigation }) {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(ALL);
  const [error, setError] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'), limit(60));
    return onSnapshot(
      q,
      (s) => {
        setProducts(s.docs.map((d) => ({ id: d.id, ...d.data() })));
        setError(null);
      },
      (e) => setError(e.code || e.message)
    );
  }, []);

  const filtered = useMemo(
    () =>
      products.filter((p) => {
        const okCat = category === ALL || p.category === category;
        const okSearch = !search || (p.title || '').toLowerCase().includes(search.toLowerCase());
        return okCat && okSearch;
      }),
    [products, category, search]
  );

  return (
    <Screen style={{ paddingHorizontal: 0 }}>
      <FlatList
        data={filtered}
        keyExtractor={(p) => p.id}
        numColumns={2}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 24 }}
        ListHeaderComponent={
          <View style={{ paddingHorizontal: 6 }}>
            <H1>Pasar</H1>
            <Card style={{ marginTop: 8 }}>
              <Muted>{AFFILIATE_NOTE}</Muted>
            </Card>
            <Input placeholder="Cari produk..." value={search} onChangeText={setSearch} />
            <FlatList
              horizontal
              data={[ALL, ...PRODUCT_CATEGORIES]}
              keyExtractor={(c) => c}
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 12 }}
              renderItem={({ item }) => (
                <Pressable onPress={() => setCategory(item)} style={{ marginRight: 8 }}>
                  <Tag label={item} tone={item === category ? 'mint' : 'violet'} />
                </Pressable>
              )}
            />
            <ErrorNote error={error} />
            {isAdmin ? (
              <Pressable onPress={() => navigation.navigate('Admin')} style={{ marginBottom: 8 }}>
                <Muted>🛠 Admin: tambah produk / semak iklan →</Muted>
              </Pressable>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          error ? null : (
            <Muted style={{ paddingHorizontal: 6 }}>
              Belum ada produk lagi. Pilihan Shopee akan ditambah tak lama lagi.
            </Muted>
          )
        }
        renderItem={({ item }) => <ProductCard p={item} />}
      />
    </Screen>
  );
}
