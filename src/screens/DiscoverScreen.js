import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { db } from '../config/firebase';
import { useNow, deadlineLabel } from '../hooks/useNow';
import { Screen, H1, H2, Input, Card, Muted, Tag } from '../components/UI';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';

const q = query(collection(db, 'opportunities'), orderBy('createdAt', 'desc'), limit(30));
const FILTERS = ['Semua', 'Academic', 'Career', 'Startup', 'Creative', 'Competition', 'Social'];
const SOURCES = ['Semua sumber', '🏢 Syarikat', '🎓 Pelajar'];

export default function DiscoverScreen({ navigation }) {
  const [all, setAll] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Semua');
  const [source, setSource] = useState('Semua sumber');
  const now = useNow();

  useEffect(() => {
    const q = query(collection(db, 'opportunities'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snap) => setAll(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
  }, []);

  const filtered = useMemo(() => {
    return all.filter((o) => {
      const matchesFilter = filter === 'Semua' || o.type === filter;
      const matchesSource =
        source === 'Semua sumber' ||
        (source === '🏢 Syarikat' && o.postedByRole === 'company') ||
        (source === '🎓 Pelajar' && o.postedByRole !== 'company');
      const matchesSearch = !search || (o.title || '').toLowerCase().includes(search.toLowerCase());
      return matchesFilter && matchesSource && matchesSearch;
    });
  }, [all, search, filter, source]);

  const chips = (data, current, setter) => (
    <FlatList
      horizontal
      style={{ flexGrow: 0, marginBottom: 10 }}
      data={data}
      keyExtractor={(s) => s}
      showsHorizontalScrollIndicator={false}
      renderItem={({ item }) => (
        <Pressable onPress={() => setter(item)} style={{ marginRight: 8 }}>
          <Tag label={item} tone={item === current ? 'mint' : 'violet'} />
        </Pressable>
      )}
    />
  );

  return (
    <Screen>
      <H1>Discover</H1>
      <Input placeholder="Cari opportunity..." value={search} onChangeText={setSearch} />
      {chips(FILTERS, filter, setFilter)}
      {chips(SOURCES, source, setSource)}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 32 }}
        ListEmptyComponent={<Muted style={{ marginTop: 24 }}>Tak jumpa apa-apa. Cuba filter lain.</Muted>}
        renderItem={({ item }) => {
          const dl = deadlineLabel(item.deadline, now);
          const joined = item.participants?.length || 0;
          const isCompany = item.postedByRole === 'company';
          return (
            <Card onPress={() => navigation.navigate('OpportunityDetail', { id: item.id })}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <Tag label={item.type || 'General'} />
                  {isCompany && <Tag label="🏢 Syarikat" tone="mint" />}
                </View>
                {dl && <Tag label={dl.label} tone={dl.tone} />}
              </View>
              <H2 style={{ marginTop: 8 }}>{item.title}</H2>
              <Muted>
                {isCompany
                  ? item.companyName
                  : `${item.university || 'Any university'}${item.country ? `, ${item.country}` : ''}`}
                {' · '}
                {item.location || 'Online'}
              </Muted>
              <Muted>{item.capacity ? `${joined}/${item.capacity} slot terisi` : `${joined} joined`}</Muted>
            </Card>
          );
        }}
      />
    </Screen>
  );
}
