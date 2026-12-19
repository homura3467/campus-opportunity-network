import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, Keyboard } from 'react-native';
import { collection, query, where, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { colors, fonts, radius } from '../theme/theme';
import { useNow } from '../hooks/useNow';
import { openExternal } from '../utils/links';

// Pinned strip that sits directly above the tab bar: always visible, never
// scrolls away, never covers content (it takes its own row in the layout)
// and never interrupts (no popups/interstitials). Rotates through approved,
// unexpired ads every few seconds. Hidden while the keyboard is open so it
// doesn't squeeze the screen.
export default function AdBanner({ onHousePress }) {
  const [ads, setAds] = useState([]);
  const [index, setIndex] = useState(0);
  const [keyboard, setKeyboard] = useState(false);
  const now = useNow(60000);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboard(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboard(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'ads'), where('status', '==', 'approved'), limit(20));
    return onSnapshot(
      q,
      (snap) => setAds(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => setAds([])
    );
  }, []);

  const live = useMemo(
    () => ads.filter((a) => a.expiresAt && a.expiresAt.toDate().getTime() > now.getTime()),
    [ads, now]
  );

  useEffect(() => {
    if (live.length < 2) return;
    const id = setInterval(() => setIndex((i) => i + 1), 8000);
    return () => clearInterval(id);
  }, [live.length]);

  if (keyboard) return null;

  const ad = live.length ? live[index % live.length] : null;

  const onPress = () => {
    if (ad) {
      openExternal(ad.link, { title: 'Buka iklan?', note: `Iklan oleh ${ad.ownerName || 'pengguna Campus'}.` });
    } else if (onHousePress) {
      onHousePress();
    }
  };

  return (
    <Pressable
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingHorizontal: 14,
        paddingVertical: 10,
        minHeight: 54,
        backgroundColor: colors.card,
        borderTopWidth: 1,
        borderTopColor: colors.border,
      }}
    >
      <View
        style={{
          borderWidth: 1,
          borderColor: ad ? colors.amber : colors.primary,
          borderRadius: radius.pill,
          paddingHorizontal: 8,
          paddingVertical: 2,
        }}
      >
        <Text style={{ fontFamily: fonts.bodySemi, fontSize: 10, color: ad ? colors.amber : '#A892FF' }}>
          {ad ? 'IKLAN' : 'CAMPUS'}
        </Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={{ fontFamily: fonts.bodySemi, fontSize: 13, color: colors.textPrimary }}>
          {ad ? ad.title : 'Ruang iklan kau di sini'}
        </Text>
        <Text numberOfLines={1} style={{ fontFamily: fonts.body, fontSize: 12, color: colors.textMuted }}>
          {ad ? ad.text : 'Tekan untuk pasang iklan — disemak dulu sebelum tayang.'}
        </Text>
      </View>
      <Text style={{ fontSize: 18, color: colors.textFaint }}>›</Text>
    </Pressable>
  );
}
