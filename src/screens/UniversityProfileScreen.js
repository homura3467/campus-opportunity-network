import React, { useState } from 'react';
import { Alert } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import {
  Screen,
  H1,
  H2,
  Muted,
  Input,
  PrimaryButton,
  GhostButton,
} from '../components/UI';
import LanguagePicker from '../components/LanguagePicker';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';

export default function UniversityProfileScreen() {
  // Semak nama fungsi log keluar dalam AuthContext
  // (kalau bukan `logout`, tukar di sini dan di bawah).
  const { saveProfile, logout } = useAuth();
  const { t } = useLang();
  const [name, setName] = useState('');
  const [university, setUniversity] = useState('');
  const [country, setCountry] = useState('Malaysia');
  const [faculty, setFaculty] = useState('');
  const [interests, setInterests] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!name.trim() || !university.trim() || !country.trim()) {
      Alert.alert(t('onb.fill.title'), t('onb.fill.body'));
      return;
    }
    setSaving(true);
    try {
      await saveProfile({
        name: name.trim(),
        university: university.trim(),
        country: country.trim(),
        faculty: faculty.trim(),
        interests: interests.split(',').map((s) => s.trim()).filter(Boolean),
        skills: [],
        achievements: [],
        projects: [],
      });
    } catch (e) {
      Alert.alert(t('common.failed'), e.message);
    } finally {
      setSaving(false);
    }
  };

  // Jalan keluar: log keluar supaya pengguna boleh guna email lain.
  const useAnotherAccount = () => {
    Alert.alert(t('account.switch.title'), t('account.switch.body'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('account.logout'),
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
          } catch (e) {
            Alert.alert(t('common.failed'), e.message);
          }
        },
      },
    ]);
  };

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: '#0E0E22' }}
      contentContainerStyle={{ paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
    >
      <Screen>
        {/* [BARU] Pengguna boleh tukar bahasa semasa onboarding */}
        <LanguagePicker style={{ marginBottom: 16 }} />

        <H1>{t('onb.student.title')}</H1>
        <Muted style={{ marginBottom: 24 }}>{t('onb.student.subtitle')}</Muted>

        <H2>{t('onb.name')}</H2>
        <Input placeholder={t('onb.name.ph')} value={name} onChangeText={setName} />
        <H2>{t('onb.university')}</H2>
        <Input placeholder={t('onb.university.ph')} value={university} onChangeText={setUniversity} />
        <H2>{t('onb.country')}</H2>
        <Input placeholder={t('onb.country.ph')} value={country} onChangeText={setCountry} />
        <H2>{t('onb.faculty')}</H2>
        <Input placeholder={t('onb.faculty.ph')} value={faculty} onChangeText={setFaculty} />
        <H2>{t('onb.interests')}</H2>
        <Input
          placeholder={t('onb.interests.ph')}
          value={interests}
          onChangeText={setInterests}
        />

        <PrimaryButton
          title={saving ? t('onb.saving') : t('onb.continue')}
          onPress={submit}
          disabled={saving}
        />

        <GhostButton title={t('account.switch')} onPress={useAnotherAccount} />
      </Screen>
    </KeyboardAwareScrollView>
  );
}