import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { useNow, deadlineLabel } from '../hooks/useNow';
import { scoreOpportunity } from '../utils/recommend';
import { Screen, H1, H2, Muted, Card, Body, Tag, ErrorNote } from '../components/UI';
import NewsSection from '../components/NewsSection';

function OpportunityCard({ item, now, onPress, compact }) {
  const dl = deadlineLabel(item.deadline, now);
  const joined = item.participants?.length || 0;
  const full = item.capacity ? joined >= item.capacity : false;
  const isCompany = item.postedByRole === 'company';

  return (
    <Card style={compact ? { width: 260, marginRight: 12 } : {}} onPress={onPress}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Tag label={item.type || 'General'} tone="violet" />
          {isCompany && <Tag label="🏢 Syarikat" tone="mint" />}
        </View>
        {dl && <Tag label={dl.label} tone={dl.tone} />}
      </View>
      <H2 numberOfLines={compact ? 2 : undefined}>{item.title}</H2>
      {!compact && <Body numberOfLines={2}>{item.description}</Body>}
      <Muted style={{ marginTop: 8 }}>
        {item.capacity ? `${joined}/${item.capacity} slot terisi` : `${joined} joined`}
        {full ? ' · Penuh' : ''} · {isCompany ? item.companyName : item.university || 'Any university'}
      </Muted>
    </Card>
  );
}

export default function HomeFeedScreen({ navigation }) {
  const { profile } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const now = useNow();

  useEffect(() => {
    const q = query(collection(db, 'opportunities'), orderBy('createdAt', 'desc'), limit(30));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (e) => {
        setLoading(false);
        setLoadError(e.code || e.message);
      }
    );
    return unsub;
  }, []);

  // Scored from opportunities we already fetched — no extra Firestore read.
  const recommended = useMemo(() => {
    return items
      .map((o) => ({ ...o, _score: scoreOpportunity(o, profile) }))
      .filter((o) => o._score > 0)
      .sort((a, b) => b._score - a._score)
      .slice(0, 5);
  }, [items, profile]);

  const renderEmpty = useCallback(
    () => (
      <Muted style={{ paddingTop: 40 }}>
        Belum ada apa-apa lagi kat sini. Jadi orang pertama create opportunity untuk kampus korang.
      </Muted>
    ),
    []
  );

  return (
    <Screen>
      <View style={{ marginBottom: 8 }}>
        <H1>Hai, {profile?.name?.split(' ')[0] || 'there'} 👋</H1>
        <Muted>Trending di {profile?.university || 'kampus korang'} sekarang</Muted>
      </View>

      {recommended.length > 0 && (
        <View style={{ marginBottom: 12 }}>
          <Muted style={{ marginBottom: 8 }}>✨ Padan dengan skills/minat kau</Muted>
          <FlatList
            horizontal
            style={{ flexGrow: 0 }}
            data={recommended}
		ListHeaderComponent={<NewsSection />}
            keyExtractor={(item) => `rec-${item.id}`}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => (
              <OpportunityCard
                item={item}
                now={now}
                compact
                onPress={() => navigation.navigate('OpportunityDetail', { id: item.id })}
              />
            )}
          />
        </View>
      )}

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <OpportunityCard
            item={item}
            now={now}
            onPress={() => navigation.navigate('OpportunityDetail', { id: item.id })}
          />
        )}
        ListEmptyComponent={loadError ? <ErrorNote error={loadError} /> : !loading ? renderEmpty : null}
        refreshControl={<RefreshControl refreshing={false} onRefresh={() => {}} tintColor="#7C5CFF" />}
        contentContainerStyle={{ paddingBottom: 32 }}
      />
    </Screen>
  );
}
