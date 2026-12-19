import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import React, { useEffect, useMemo, useState } from 'react';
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
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { useNow } from '../hooks/useNow';
import { timeAgo } from '../utils/time';
import { isCommunityAdmin } from '../utils/channels';
import { Screen, H1, H2, Body, Muted, Card, Tag, Input, PrimaryButton, ErrorNote } from '../components/UI';

export default function PostThreadScreen({ route }) {
  const { communityId, channelId, postId } = route.params;
  const { user, profile } = useAuth();
  const now = useNow();
  const [community, setCommunity] = useState(null);
  const [channel, setChannel] = useState(null);
  const [post, setPost] = useState(null);
  const [replies, setReplies] = useState([]);
  const [repliesError, setRepliesError] = useState(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const postRef = doc(db, 'communities', communityId, 'channels', channelId, 'posts', postId);
  const repliesCol = collection(postRef, 'replies');

  useEffect(() => {
    return onSnapshot(doc(db, 'communities', communityId), (s) => {
      if (s.exists()) setCommunity({ id: s.id, ...s.data() });
    });
  }, [communityId]);

  useEffect(() => {
    return onSnapshot(doc(db, 'communities', communityId, 'channels', channelId), (s) => {
      if (s.exists()) setChannel(s.data());
    });
  }, [communityId, channelId]);

  useEffect(() => {
    return onSnapshot(postRef, (s) => {
      if (s.exists()) setPost({ id: s.id, ...s.data() });
    });
  }, [communityId, channelId, postId]);

  useEffect(() => {
    const q = query(repliesCol, orderBy('createdAt', 'asc'), limit(100));
    return onSnapshot(
      q,
      (s) => {
        setReplies(s.docs.map((d) => ({ id: d.id, ...d.data() })));
        setRepliesError(null);
      },
      (e) => {
        setReplies([]);
        setRepliesError(e.code || e.message);
      }
    );
  }, [communityId, channelId, postId]);

  const admin = isCommunityAdmin(community, user?.uid);
  const isQA = channel?.type === 'qa';
  const solutionId = post?.solutionReplyId;

  // Best answer floats to the top.
  const ordered = useMemo(() => {
    if (!solutionId) return replies;
    return [...replies].sort((a, b) => (b.id === solutionId) - (a.id === solutionId));
  }, [replies, solutionId]);

  if (!post || !channel || !community) {
    return (
      <Screen noInset>
        <Muted>Loading...</Muted>
      </Screen>
    );
  }

  const canMark = isQA && (post.authorId === user.uid || admin);
  const noun = isQA ? 'jawapan' : 'balasan';

  const sendReply = async () => {
    if (!text.trim()) return;
    setBusy(true);
    try {
      await addDoc(repliesCol, {
        authorId: user.uid,
        authorName: profile?.name || 'Seseorang',
        text: text.trim(),
        createdAt: serverTimestamp(),
      });
      setText('');
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    } finally {
      setBusy(false);
    }
  };

  const markSolution = async (reply) => {
    try {
      await updateDoc(postRef, { status: 'answered', solutionReplyId: reply.id });
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    }
  };

  const unmarkSolution = async () => {
    try {
      await updateDoc(postRef, { status: 'open', solutionReplyId: null });
    } catch (e) {
      Alert.alert('Tak berjaya', e.message);
    }
  };

  const deleteReply = (reply) => {
    Alert.alert(`Padam ${noun}?`, '', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Padam',
        style: 'destructive',
        onPress: () => deleteDoc(doc(repliesCol, reply.id)).catch((e) => Alert.alert('Tak berjaya', e.message)),
      },
    ]);
  };

  return (
    <Screen noInset>
      <FlatList
        data={ordered}
        keyExtractor={(r) => r.id}
        keyboardShouldPersistTaps="handled"
        renderScrollComponent={(props) => (
    <KeyboardAwareScrollView {...props} bottomOffset={24} />
  )}
  contentContainerStyle={{ paddingBottom: 32 }}
        contentContainerStyle={{ paddingBottom: 32 }}
        ListHeaderComponent={
          <View style={{ marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {isQA && (
                <Tag
                  label={post.status === 'answered' ? '✅ Dijawab' : 'Belum dijawab'}
                  tone={post.status === 'answered' ? 'mint' : 'amber'}
                />
              )}
              {post.label ? <Tag label={post.label} tone="mint" /> : null}
            </View>
            {post.title ? <H1>{post.title}</H1> : null}
            <Body>{post.text}</Body>
            <Muted style={{ marginTop: 8, marginBottom: 16 }}>
              {post.authorName} · {timeAgo(post.createdAt, now)}
            </Muted>

            <Input
              placeholder={isQA ? 'Tulis jawapan...' : 'Tulis balasan...'}
              value={text}
              onChangeText={setText}
              multiline
              style={{ minHeight: 60, textAlignVertical: 'top' }}
            />
            <PrimaryButton title={busy ? 'Menghantar...' : 'Hantar'} onPress={sendReply} disabled={busy} />
            <H2 style={{ marginTop: 16 }}>
              {replies.length} {noun}
            </H2>
          </View>
        }
        ListEmptyComponent={
          repliesError ? <ErrorNote error={repliesError} /> : <Muted>Belum ada {noun}.</Muted>
        }
        renderItem={({ item }) => {
          const isSolution = item.id === solutionId;
          const canDelete = admin || item.authorId === user.uid;
          return (
            <Card>
              {isSolution && <Tag label="✅ Jawapan terbaik" tone="mint" />}
              <Body style={{ marginTop: isSolution ? 8 : 0 }}>{item.text}</Body>
              <Muted style={{ marginTop: 6 }}>
                {item.authorName} · {timeAgo(item.createdAt, now)}
              </Muted>
              <View style={{ flexDirection: 'row', gap: 16, marginTop: 6 }}>
                {canMark && !isSolution && (
                  <Pressable onPress={() => markSolution(item)}>
                    <Muted>✅ Tanda sebagai penyelesaian</Muted>
                  </Pressable>
                )}
                {canMark && isSolution && (
                  <Pressable onPress={unmarkSolution}>
                    <Muted>↩ Batalkan penanda</Muted>
                  </Pressable>
                )}
                {canDelete && (
                  <Pressable onPress={() => deleteReply(item)}>
                    <Muted>🗑 Padam</Muted>
                  </Pressable>
                )}
              </View>
            </Card>
          );
        }}
      />
    </Screen>
  );
}
