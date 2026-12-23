import React, { useState, useEffect } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import LanguagePicker from '../components/LanguagePicker';
import { Screen, H1, H2, Body, Muted, Card, Tag, GhostButton, Input } from '../components/UI';
import { openExternal } from '../utils/links';
import { usePendingRequestCount } from '../hooks/usePendingRequestCount';

// Student identity layer: university/faculty + skills + achievements +
// projects (portfolio) + saved opportunities. Company accounts get a thin
// read-only view.

function ChipEditor({ items, onAdd, onRemove, editing, placeholder }) {
  const [value, setValue] = useState('');
  const add = () => {
    const v = value.trim();
    if (!v) return;
    onAdd(v);
    setValue('');
  };

  return (
    <View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {items.length === 0 && !editing ? (
          <Muted>Belum ada lagi.</Muted>
        ) : (
          items.map((item, i) =>
            editing ? (
              <Pressable key={`${item}-${i}`} onPress={() => onRemove(i)}>
                <Tag label={`${item}  ✕`} tone="amber" />
              </Pressable>
            ) : (
              <Tag key={`${item}-${i}`} label={item} />
            )
          )
        )}
      </View>
      {editing && (
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, alignItems: 'center' }}>
          <Input
            placeholder={placeholder}
            value={value}
            onChangeText={setValue}
            onSubmitEditing={add}
            style={{ flex: 1, marginBottom: 0 }}
          />
          <Pressable onPress={add} style={{ paddingHorizontal: 4 }}>
            <Body>➕</Body>
          </Pressable>
        </View>
      )}
    </View>
  );
}

function AchievementsEditor({ items, onAdd, onRemove, editing }) {
  const [value, setValue] = useState('');

  const add = () => {
    const v = value.trim();
    if (!v) return;
    onAdd(v);
    setValue('');
  };

  return (
    <View>
      {items.length === 0 ? (
        <Muted>Belum ada achievement. Tekan Edit untuk tambah.</Muted>
      ) : (
        items.map((a, i) => (
          <View
            key={`${a}-${i}`}
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}
          >
            <Body style={{ flex: 1 }}>🏆 {a}</Body>
            {editing && (
              <Pressable onPress={() => onRemove(i)} style={{ paddingLeft: 8 }}>
                <Muted>Buang</Muted>
              </Pressable>
            )}
          </View>
        ))
      )}
      {editing && (
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, alignItems: 'center' }}>
          <Input
            placeholder="cth. Juara Hackathon UTM 2026"
            value={value}
            onChangeText={setValue}
            onSubmitEditing={add}
            style={{ flex: 1, marginBottom: 0 }}
          />
          <Pressable onPress={add} style={{ paddingHorizontal: 4 }}>
            <Body>➕</Body>
          </Pressable>
        </View>
      )}
    </View>
  );
}

function ProjectsEditor({ items, onAdd, onRemove, editing }) {
  const [title, setTitle] = useState('');
  const [link, setLink] = useState('');

  const add = () => {
    const t = title.trim();
    if (!t) return;
    onAdd({ title: t, link: link.trim() });
    setTitle('');
    setLink('');
  };

  const openLink = (url) => {
    if (url) openExternal(url);
  };

  return (
    <View>
      {items.length === 0 ? (
        <Muted>Belum ada project. Tekan Edit untuk tambah portfolio.</Muted>
      ) : (
        items.map((p, i) => (
          <View key={`${p.title}-${i}`} style={{ marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <Body style={{ fontWeight: '600' }}>🚀 {p.title}</Body>
                {p.link ? (
                  <Pressable onPress={() => openLink(p.link)}>
                    <Muted style={{ marginTop: 2 }}>{p.link}</Muted>
                  </Pressable>
                ) : null}
              </View>
              {editing && (
                <Pressable onPress={() => onRemove(i)} style={{ paddingLeft: 8 }}>
                  <Muted>Buang</Muted>
                </Pressable>
              )}
            </View>
          </View>
        ))
      )}
      {editing && (
        <View style={{ marginTop: 8 }}>
          <Input placeholder="Nama project" value={title} onChangeText={setTitle} />
          <Input
            placeholder="Link (opsyenal)"
            autoCapitalize="none"
            value={link}
            onChangeText={setLink}
          />
          <Pressable onPress={add} style={{ alignSelf: 'flex-start' }}>
            <Muted>➕ Tambah project</Muted>
          </Pressable>
        </View>
      )}
    </View>
  );
}

function SavedOpportunities({ ids, navigation }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!ids || ids.length === 0) {
      setItems([]);
      return;
    }
    // Firestore 'in' queries cap at 10 values — fine for a personal saved
    // list now; batch into multiple queries if this ever grows.
    const q = query(collection(db, 'opportunities'), where('__name__', 'in', ids.slice(0, 10)));
    return onSnapshot(
      q,
      (snap) => setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => setItems([])
    );
  }, [JSON.stringify(ids)]);

  if (!ids || ids.length === 0) {
    return <Muted>Tekan 🔖 pada mana-mana opportunity untuk simpan di sini.</Muted>;
  }

  return (
    <View>
      {items.map((o) => (
        <Pressable
          key={o.id}
          onPress={() => navigation.navigate('OpportunityDetail', { id: o.id })}
          style={{ marginBottom: 8 }}
        >
          <Body>{o.title}</Body>
          <Muted>{o.postedByRole === 'company' ? o.companyName : o.university || 'Any university'}</Muted>
        </Pressable>
      ))}
    </View>
  );
}

export default function ProfileScreen({ navigation }) {
  const { profile, user, logout, saveProfile, isAdmin } = useAuth();
  const { t } = useLang();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const pending = usePendingRequestCount();

  const isCompany = profile?.role === 'company';
  const skills = profile?.skills || [];
  const achievements = profile?.achievements || [];
  const projects = profile?.projects || [];

  const persist = async (patch) => {
    setSaving(true);
    try {
      await saveProfile(patch);
    } catch (e) {
      Alert.alert('Tak berjaya simpan', e.message);
    } finally {
      setSaving(false);
    }
  };

  if (isCompany) {
    return (
	<KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: '#0E0E22' }}
      contentContainerStyle={{ paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
    >
        <Screen>
          <H1>{profile?.companyName || profile?.name || 'Company'}</H1>
          <Muted style={{ marginBottom: 8 }}>{user?.email}</Muted>
          <Tag label="🏢 Akaun syarikat" tone="mint" />
	
	 <Card>
     <H2>🌐 {t('settings.language')}</H2>
     <Muted style={{ marginBottom: 10 }}>{t('settings.language.hint')}</Muted>
     <LanguagePicker />
   </Card>

          <Card style={{ marginTop: 16 }}>
            <H2>Industri</H2>
            <Body>{profile?.industry || '—'}</Body>
            <H2 style={{ marginTop: 12 }}>Website</H2>
            <Body>{profile?.website || '—'}</Body>
            <H2 style={{ marginTop: 12 }}>Negara</H2>
            <Body>{profile?.country || '—'}</Body>
          </Card>

<Card onPress={() => navigation.navigate('ChatInbox')}>
  <H2>💬 Mesej{pending > 0 ? ` (${pending} permintaan baru)` : ''}</H2>
  <Muted>Permintaan chat dan perbualan kau.</Muted>
</Card>
          <Card onPress={() => navigation.navigate('CreateAd')}>
            <H2>📣 Pasang iklan</H2>
            <Muted>Tayang iklan syarikat kau kepada pelajar. Disemak dulu sebelum tayang.</Muted>
          </Card>
          {isAdmin ? (
            <Card onPress={() => navigation.navigate('Admin')}>
              <H2>🛠 Admin</H2>
              <Muted>Semak iklan dan urus produk Pasar.</Muted>
            </Card>
          ) : null}

          <GhostButton title="Log keluar" onPress={logout} />
        </Screen>
    </KeyboardAwareScrollView>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#0E0E22' }} keyboardShouldPersistTaps="handled">
      <Screen>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <H1>{profile?.name || 'Profile'}</H1>
            <Muted style={{ marginBottom: 12 }}>{user?.email}</Muted>
          </View>
          <Pressable onPress={() => setEditing((e) => !e)} hitSlop={10}>
            <Muted>{editing ? 'Selesai' : 'Edit'}</Muted>
          </Pressable>
        </View>

        {profile?.role === 'student' ? (
          <Card>
            <H2>🎓 Universiti</H2>
            <Body>{profile?.university || '—'}</Body>
            <Muted>
              {profile?.faculty || 'Fakulti belum diisi'}
              {profile?.country ? ` · ${profile.country}` : ''}
            </Muted>
          </Card>
        ) : (
          <Card>
            <H2>{profile?.role === 'creator' ? '🎨 Creator' : '🌐 Community'}</H2>
            <Body>{profile?.role === 'creator' ? profile?.creatorCategory || 'Creator' : 'Public / Community'}</Body>
            <Muted>{profile?.country || '—'}</Muted>
            {profile?.portfolio ? <Body>{profile.portfolio}</Body> : null}
          </Card>
        )}

        <Card>
          <H2>🔖 Disimpan</H2>
          <SavedOpportunities ids={profile?.saved} navigation={navigation} />
        </Card>

        <Card>
          <H2>🎯 Minat</H2>
          <ChipEditor
            items={profile?.interests || []}
            editing={editing}
            placeholder="Tambah minat"
            onAdd={(v) => persist({ interests: [...(profile?.interests || []), v] })}
            onRemove={(i) => persist({ interests: (profile?.interests || []).filter((_, idx) => idx !== i) })}
          />
        </Card>

        <Card>
          <H2>🧠 Skills</H2>
          <ChipEditor
            items={skills}
            editing={editing}
            placeholder="Tambah skill"
            onAdd={(v) => persist({ skills: [...skills, v] })}
            onRemove={(i) => persist({ skills: skills.filter((_, idx) => idx !== i) })}
          />
        </Card>

        <Card>
          <H2>🏆 Achievements</H2>
          <AchievementsEditor
            items={achievements}
            editing={editing}
            onAdd={(v) => persist({ achievements: [...achievements, v] })}
            onRemove={(i) => persist({ achievements: achievements.filter((_, idx) => idx !== i) })}
          />
        </Card>

        <Card>
          <H2>🚀 Projects / Portfolio</H2>
          <ProjectsEditor
            items={projects}
            editing={editing}
            onAdd={(p) => persist({ projects: [...projects, p] })}
            onRemove={(i) => persist({ projects: projects.filter((_, idx) => idx !== i) })}
          />
        </Card>

<Card onPress={() => navigation.navigate('ChatInbox')}>
  <H2>💬 Mesej{pending > 0 ? ` (${pending} permintaan baru)` : ''}</H2>
  <Muted>Permintaan chat dan perbualan kau.</Muted>
</Card>
        <Card onPress={() => navigation.navigate('CreateAd')}>
          <H2>📣 Pasang iklan</H2>
          <Muted>Promosi servis atau projek kau. Disemak dulu sebelum tayang.</Muted>
        </Card>
        {isAdmin ? (
          <Card onPress={() => navigation.navigate('Admin')}>
            <H2>🛠 Admin</H2>
            <Muted>Semak iklan dan urus produk Pasar.</Muted>
          </Card>
        ) : null}

        {saving && <Muted style={{ marginBottom: 8 }}>Menyimpan...</Muted>}

        <GhostButton title="Log keluar" onPress={logout} />
      </Screen>
    </ScrollView>
  );
}
