import React, { useState } from 'react';
// [PEMBETULAN] Import react-native tertinggal dalam versi lama: View, Pressable
// dan Alert tidak ditakrifkan, jadi skrin ini akan terhempas bila dibuka.
import { Alert, View, Pressable } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { collection, addDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { OPPORTUNITY_TYPES, typeLabel } from '../utils/opportunity';
import { Screen, H1, H2, Muted, Input, PrimaryButton, Tag } from '../components/UI';

export default function CreateOpportunityScreen({ navigation }) {
  const { user, profile } = useAuth();
  const { t } = useLang();
  const role = profile?.role;
  const isCompany = role === 'company';
  const companyName = profile?.companyName || profile?.name || null;
  const creatorName = profile?.name || 'Anonymous';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState(
    isCompany ? 'Career' : role === 'creator' ? 'Creative' : role === 'community' ? 'Social' : 'Academic'
  );
  const [skills, setSkills] = useState('');
  const [reward, setReward] = useState('');
  const [location, setLocation] = useState('');
  const [deadlineDays, setDeadlineDays] = useState('7');
  const [capacity, setCapacity] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert(t('common.fillFirst'), t('opp.fill.body'));
      return;
    }
    const days = parseInt(deadlineDays, 10) > 0 ? parseInt(deadlineDays, 10) : 7;
    const deadline = new Date(Date.now() + days * 86400000);
    const cap = parseInt(capacity, 10);

    setSaving(true);
    try {
      await addDoc(collection(db, 'opportunities'), {
        title: title.trim(),
        description: description.trim(),
        type,
        reward: reward.trim(),
        location: location.trim(),
        skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
        university: profile?.university || null,
        country: profile?.country || null,
        creatorId: user.uid,
        creatorName: isCompany ? companyName : creatorName,
        postedByRole: role,
        companyName: isCompany ? companyName : null,
        participants: [],
        capacity: cap > 0 ? cap : null,
        deadline: Timestamp.fromDate(deadline),
        createdAt: serverTimestamp(),
      });
      Alert.alert(t('opp.success.title'), t('opp.success.body'));
      setTitle('');
      setDescription('');
      setSkills('');
      setReward('');
      setLocation('');
      setCapacity('');
      navigation.navigate('HomeTab');
    } catch (e) {
      Alert.alert(t('common.failed'), e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: '#0E0E22' }}
      contentContainerStyle={{ paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
    >
      <Screen>
        <H1>{t('opp.create.title')}</H1>
        <Muted style={{ marginBottom: 20 }}>
          {isCompany
            ? t('opp.create.subtitle.company', {
                company: companyName || t('opp.create.subtitle.companyFallback'),
              })
            : role === 'creator'
            ? t('opp.create.subtitle.creator')
            : role === 'community'
              ? t('opp.create.subtitle.community')
              : t('opp.create.subtitle.student')}
        </Muted>

        <H2>{t('opp.field.type')}</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          {OPPORTUNITY_TYPES.map((ty) => (
            <Pressable key={ty} onPress={() => setType(ty)}>
              <Tag label={typeLabel(ty)} tone={type === ty ? 'mint' : 'violet'} />
            </Pressable>
          ))}
        </View>

        <H2>{t('opp.field.title')}</H2>
        <Input placeholder={t('opp.field.title.ph')} value={title} onChangeText={setTitle} />
        <H2>{t('opp.field.description')}</H2>
        <Input
          placeholder={t('opp.field.description.ph')}
          value={description}
          onChangeText={setDescription}
          multiline
          style={{ height: 110, textAlignVertical: 'top' }}
        />
        <H2>{t('opp.field.skills')}</H2>
        <Input placeholder={t('opp.field.skills.ph')} value={skills} onChangeText={setSkills} />
        <H2>{t('opp.field.reward')}</H2>
        <Input placeholder={t('opp.field.reward.ph')} value={reward} onChangeText={setReward} />
        <H2>{t('opp.field.location')}</H2>
        <Input placeholder={t('opp.field.location.ph')} value={location} onChangeText={setLocation} />
        <H2>{t('opp.field.deadline')}</H2>
        <Input placeholder="7" keyboardType="number-pad" value={deadlineDays} onChangeText={setDeadlineDays} />
        <H2>{t('opp.field.capacity')}</H2>
        <Muted style={{ marginBottom: 8 }}>{t('opp.field.capacity.hint')}</Muted>
        <Input
          placeholder={t('opp.field.capacity.ph')}
          keyboardType="number-pad"
          value={capacity}
          onChangeText={setCapacity}
        />

        <PrimaryButton
          title={saving ? t('opp.submitting') : t('opp.submit')}
          onPress={submit}
          disabled={saving}
        />
      </Screen>
    </KeyboardAwareScrollView>
  );
}