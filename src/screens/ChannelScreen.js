import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, FlatList, Alert, Pressable } from 'react-native';
import {
  collection,
  doc,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { useNow } from '../hooks/useNow';
import { timeAgo } from '../utils/time';
import { CHANNEL_TYPES, PROMOTE_LABELS, isCommunityAdmin } from '../utils/channels';
import { Screen, H1, H2, Body, Muted, Card, Tag, Input, PrimaryButton, GhostButton, ErrorNote } from '../components/UI';
import { openExternal } from '../utils/links';

const daysFromNow = (d) => Timestamp.fromDate(new Date(Date.now() + d * 86400000));

function PostCard({ post, type, admin, uid, now, onOpen, onDelete, onToggleRead }) {
  const expired = post.expiresAt && post.expiresAt.toDate().getTime() <= now.getTime();
  const canDelete = admin || post.authorId === uid;
  const hasRead = post.readBy?.includes(uid);

  const openLink = () => openExternal(post.link);

  return (
    <Card onPress={type === 'statement' ? undefined : onOpen}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
        {type === 'statement' && (
          <Tag
            label={post.importance === 'penting' ? '🔴 Penting' : 'Biasa'}
            tone={post.importance === 'penting' ? 'amber' : 'violet'}
          />
        )}
        {type === 'qa' && (
          <Tag
            label={post.status === 'answered' ? '✅ Dijawab' : 'Belum dijawab'}
            tone={post.status === 'answered' ? 'mint' : 'amber'}
          />
        )}
        {type === 'promote' && post.label ? <Tag label={post.label} tone="mint" /> : null}
        {expired && <Tag label="Tamat" tone="amber" />}
      </View>

      {post.title ? <H2>{post.title}</H2> : null}
      <Body>{post.text}</Body>

      {type === 'promote' && post.link ? (
        <Pressable onPress={openLink}>
          <Muted style={{ marginTop: 6 }}>🔗 {post.link}</Muted>
        </Pressable>
      ) : null}

      <Muted style={{ marginTop: 8 }}>
        {post.authorName} · {timeAgo(post.createdAt, now)}
      </Muted>

      {type === 'statement' ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
          <Pressable onPress={onToggleRead}>
            <Tag label={hasRead ? '✓ Dah dibaca' : 'Tandakan dibaca'} tone={hasRead ? 'mint' : 'violet'} />
          </Pressable>
          {admin && <Muted>{post.readBy?.length || 0} dah baca</Muted>}
        </View>
      ) : (
        <Muted style={{ marginTop: 4 }}>{type === 'qa' ? 'Lihat jawapan →' : 'Lihat balasan →'}</Muted>
      )}

      {canDelete && (
        <Pressable onPress={onDelete} style={{ alignSelf: 'flex-start', marginTop: 6 }}>
          <Muted>🗑 Padam</Muted>
        </Pressable>
      )}
    </Card>
  );
}

function Composer({ type, admin, onSubmit, busy }) {
  const meta = CHANNEL_TYPES[type];
  const [open, setOpen] = useState(type === 'discussion');
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [link, setLink] = useState('');
  const [label, setLabel] = useState(PROMOTE_LABELS[0]);
  const [importance, setImportance] = useState('biasa');
  const [days, setDays] = useState(type === 'promote' ? '14' : '');

  const send = async () => {
    const ok = await onSubmit({ text, title, link, label, importance, days });
    if (ok) {
      setText('');
      setTitle('');
      setLink('');
      if (type !== 'discussion') setOpen(false);
    }
  };

  if (type === 'statement' && !admin) {
    return <Muted style={{ marginBottom: 12 }}>Hanya admin boleh terbitkan pengumuman di sini.</Muted>;
  }

  if (!open) {
    return (
      <View style={{ marginBottom: 12 }}>
        <PrimaryButton title={`➕ ${meta.composeLabel}`} onPress={() => setOpen(true)} />
      </View>
    );
  }

  return (
    <View style={{ marginBottom: 16 }}>
      {type === 'promote' && (
        <>
          <Input placeholder="Tajuk" value={title} onChangeText={setTitle} />
          <Input placeholder="Pautan (opsyenal)" autoCapitalize="none" value={link} onChangeText={setLink} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            {PROMOTE_LABELS.map((l) => (
              <Pressable key={l} onPress={() => setLabel(l)}>
                <Tag label={l} tone={label === l ? 'mint' : 'violet'} />
              </Pressable>
            ))}
          </View>
        </>
      )}

      {type === 'statement' && (
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          <Pressable onPress={() => setImportance('penting')}>
            <Tag label="🔴 Penting" tone={importance === 'penting' ? 'amber' : 'violet'} />
          </Pressable>
          <Pressable onPress={() => setImportance('biasa')}>
            <Tag label="Biasa" tone={importance === 'biasa' ? 'mint' : 'violet'} />
          </Pressable>
        </View>
      )}

      <Input
        placeholder={meta.placeholder}
        value={text}
        onChangeText={setText}
        multiline
        style={{ minHeight: type === 'discussion' ? 44 : 80, textAlignVertical: 'top' }}
      />

      {(type === 'promote' || type === 'statement') && (
        <Input
          placeholder="Tamat dalam (hari, opsyenal)"
          keyboardType="number-pad"
          value={days}
          onChangeText={setDays}
        />
      )}

      <PrimaryButton title={busy ? 'Menghantar...' : 'Hantar'} onPress={send} disabled={busy} />
      {type !== 'discussion' && <GhostButton title="Batal" onPress={() => setOpen(false)} />}
    </View>
  );
}

export default function ChannelScreen({ route, navigation }) {
  const { communityId, channelId } = route.params;
  const { user, profile } = useAuth();
  const now = useNow();
  const [community, setCommunity] = useState(null);
  const [channel, setChannel] = useState(null);
  const [posts, setPosts] = useState([]);
  const [postsError, setPostsError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState('');
  const lastPromoAt = useRef(0);

  const channelRef = doc(db, 'communities', communityId, 'channels', channelId);
  const postsCol = collection(db, 'communities', communityId, 'channels', channelId, 'posts');

  useEffect(() => {
    return onSnapshot(doc(db, 'communities', communityId), (s) => {
      if (s.exists()) setCommunity({ id: s.id, ...s.data() });
    });
  }, [communityId]);

  useEffect(() => {
    return onSnapshot(channelRef, (s) => {
      if (s.exists()) setChannel({ id: s.id, ...s.data() });
    });
  }, [communityId, channelId]);

  useEffect(() => {
    const q = query(postsCol, orderBy('createdAt', 'desc'), limit(50));
    return onSnapshot(
      q,
      (s) => {
        setPosts(s.docs.map((d) => ({ id: d.id, ...d.data() })));
        setPostsError(null);
      },
      (e) => {
        setPosts([]);
        setPostsError(e.code || e.message);
      }
    );
  }, [communityId, channelId]);

  const admin = isCommunityAdmin(community, user?.uid);
  const isMember = !!community?.members?.includes(user?.uid);
  const type = channel?.type || 'discussion';

  const visible = useMemo(() => {
    const list = posts.filter((p) => {
      if (!p.expiresAt) return true;
      const expired = p.expiresAt.toDate().getTime() <= now.getTime();
      return !expired || admin || p.authorId === user?.uid;
    });
    if (type === 'statement') {
      // Important announcements float to the top.
      return [...list].sort((a, b) => (b.importance === 'penting') - (a.importance === 'penting'));
    }
    return list;
  }, [posts, now, admin, type, user?.uid]);

  if (!channel || !community) {
    return (
      <Screen noInset>
        <Muted>Loading...</Muted>
      </Screen>
    );
  }

  const meta = CHANNEL_TYPES[type] || CHANNEL_TYPES.discussion;

  const submitPost = async ({ text, title, link, label, importance, days }) => {
    if (!text.trim()) {
      Alert.alert('Lengkapkan dulu', 'Tulis sesuatu dulu.');
      return false;
    }
    if (type === 'promote') {
      if (!title.trim()) {
        Alert.alert('Lengkapkan dulu', 'Tajuk promosi wajib diisi.');
        return false;
      }
      // Client-side cooldown only — real rate limiting needs a server.
      if (Date.now() - lastPromoAt.current < 60000) {
        Alert.alert('Perlahan sedikit', 'Tunggu seminit sebelum hantaran promosi seterusnya.');
        return false;
      }
    }

    const payload = {
      authorId: user.uid,
      authorName: profile?.name || 'Seseorang',
      text: text.trim(),
      createdAt: serverTimestamp(),
    };
    const d = parseInt(days, 10);

    if (type === 'statement') {
      payload.importance = importance;
      payload.readBy = [];
      if (d > 0) payload.expiresAt = daysFromNow(d);
    }
    if (type === 'qa') {
      payload.status = 'open';
      payload.solutionReplyId = null;
    }
    if (type === 'promote') {
      payload.title = title.trim();
      payload.link = link.trim();
      payload.label = label;
      if (d > 0) payload.expiresAt = daysFromNow(d);
    }

    setBusy(true);
    try {
      await addDoc(postsCol, payload);
      if (type === 'promote') lastPromoAt.current = Date.now();
      return true;
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const toggleRead = async (post) => {
    try {
      await updateDoc(doc(postsCol, post.id), {
        readBy: post.readBy?.includes(user.uid) ? arrayRemove(user.uid) : arrayUnion(user.uid),
      });
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    }
  };

  const deletePost = (post) => {
    Alert.alert('Padam hantaran?', 'Hantaran ini akan dipadam.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Padam',
        style: 'destructive',
        onPress: () => deleteDoc(doc(postsCol, post.id)).catch((e) => Alert.alert('Tak berjaya', e.message)),
      },
    ]);
  };

  const saveRename = async () => {
    if (!newName.trim()) return;
    try {
      await updateDoc(channelRef, { name: newName.trim() });
      setRenaming(false);
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    }
  };

  const deleteChannel = () => {
    Alert.alert('Padam sub-grup?', 'Sub-grup ini dan kandungannya tidak lagi boleh diakses.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Padam',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteDoc(channelRef);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Tak berjaya', e.message);
          }
        },
      },
    ]);
  };

  return (
    <Screen noInset>
      <View style={{ marginBottom: 8 }}>
        {renaming ? (
          <View>
            <Input value={newName} onChangeText={setNewName} placeholder="Nama sub-grup" />
            <PrimaryButton title="Simpan" onPress={saveRename} />
            <GhostButton title="Batal" onPress={() => setRenaming(false)} />
          </View>
        ) : (
          <>
            <H1>
              {meta.icon} {channel.name}
            </H1>
            <Muted>
              {meta.label} · {meta.blurb}
            </Muted>
            {admin && (
              <View style={{ flexDirection: 'row', gap: 16, marginTop: 8 }}>
                <Pressable
                  onPress={() => {
                    setNewName(channel.name);
                    setRenaming(true);
                  }}
                >
                  <Muted>✏️ Tukar nama</Muted>
                </Pressable>
                <Pressable onPress={deleteChannel}>
                  <Muted>🗑 Padam sub-grup</Muted>
                </Pressable>
              </View>
            )}
          </>
        )}
      </View>

      <FlatList
  data={visible}
  keyExtractor={(p) => p.id}
  keyboardShouldPersistTaps="handled"
  renderScrollComponent={(props) => (
    <KeyboardAwareScrollView {...props} bottomOffset={24} />
  )}
  contentContainerStyle={{ paddingBottom: 32 }}
  ListHeaderComponent={
          isMember ? (
            <Composer type={type} admin={admin} onSubmit={submitPost} busy={busy} />
          ) : (
            <Muted style={{ marginBottom: 12 }}>Join community untuk menghantar.</Muted>
          )
        }
        ListEmptyComponent={
          postsError ? <ErrorNote error={postsError} /> : <Muted>Belum ada hantaran lagi.</Muted>
        }
        renderItem={({ item }) => (
          <PostCard
            post={item}
            type={type}
            admin={admin}
            uid={user.uid}
            now={now}
            onOpen={() => navigation.navigate('PostThread', { communityId, channelId, postId: item.id })}
            onDelete={() => deletePost(item)}
            onToggleRead={() => toggleRead(item)}
          />
        )}
      />
    </Screen>
  );
}
