import React, { useEffect, useState, useMemo } from 'react';
import { FlatList, View, Pressable } from 'react-native';
// [BARU] `limit` ditambah supaya skrin ini tak membaca SEMUA komuniti.
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { Screen, H1, H2, Input, Card, Muted, Tag } from '../components/UI';

// One flat `communities` collection with a `scope` field ('university' |
// 'global'), so "global" naturally becomes "cross-country" later.
// Nilai penapis ialah kunci tetap; label diterjemah melalui t('comm.scope.<kunci>').
const SCOPES = ['all', 'mine', 'global'];

// Had bacaan: hanya komuniti terbaharu dimuat. Setiap dokumen = 1 bacaan Firestore.
const COMMUNITY_LIMIT = 30;

export default function CommunitiesScreen({ navigation }) {
  const { profile } = useAuth();
  const { t } = useLang();
  const [all, setAll] = useState([]);
  const [search, setSearch] = useState('');
  const [scopeFilter, setScopeFilter] = useState('all');

  useEffect(() => {
    const q = query(
      collection(db, 'communities'),
      orderBy('createdAt', 'desc'),
      limit(COMMUNITY_LIMIT)
    );
    return onSnapshot(q, (snap) => setAll(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
  }, []);

  const filtered = useMemo(() => {
    return all.filter((c) => {
      const matchesSearch = !search || (c.name || '').toLowerCase().includes(search.toLowerCase());
      const matchesScope =
        scopeFilter === 'all' ||
        (scopeFilter === 'global' && c.scope === 'global') ||
        (scopeFilter === 'mine' &&
          c.scope === 'university' &&
          c.university === profile?.university);
      return matchesSearch && matchesScope;
    });
  }, [all, search, scopeFilter, profile?.university]);

  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <H1>{t('comm.title')}</H1>
        <Pressable onPress={() => navigation.navigate('CreateCommunity')} hitSlop={10}>
          <Muted>{t('comm.create')}</Muted>
        </Pressable>
      </View>
      <Input placeholder={t('comm.search.ph')} value={search} onChangeText={setSearch} />
      <FlatList
        horizontal
        style={{ flexGrow: 0, marginBottom: 10 }}
        data={SCOPES}
        keyExtractor={(s) => s}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <Pressable onPress={() => setScopeFilter(item)} style={{ marginRight: 8 }}>
            <Tag label={t(`comm.scope.${item}`)} tone={item === scopeFilter ? 'mint' : 'violet'} />
          </Pressable>
        )}
      />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 32 }}
        ListEmptyComponent={<Muted style={{ marginTop: 24 }}>{t('comm.empty')}</Muted>}
        renderItem={({ item }) => (
          <Card onPress={() => navigation.navigate('CommunityDetail', { id: item.id })}>
            <Tag
              label={
                item.scope === 'global'
                  ? t('comm.scope.global')
                  : item.university || t('comm.university.fallback')
              }
            />
            <H2 style={{ marginTop: 8 }}>{item.name}</H2>
            <Muted numberOfLines={2}>{item.description}</Muted>
            <Muted style={{ marginTop: 4 }}>{t('comm.members', { n: item.members?.length || 0 })}</Muted>
          </Card>
        )}
      />
    </Screen>
  );
}