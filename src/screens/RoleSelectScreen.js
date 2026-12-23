import React, { useState } from 'react';
import { Alert } from 'react-native';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { Screen, H1, H2, Muted, Card, GhostButton } from '../components/UI';
import LanguagePicker from '../components/LanguagePicker';

// Brand-new Google users have a Firebase account but no Firestore doc yet.
// This screen is the one-time gap-filler; AuthContext's profile listener
// picks the doc up as soon as it's written, so no manual navigation here.
export default function RoleSelectScreen() {
  const { user, logout } = useAuth();
  const { t } = useLang();
  const [saving, setSaving] = useState(false);

  const chooseRole = async (role) => {
    if (saving) return;
    setSaving(true);
    try {
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email || '',
        role,
        createdAt: serverTimestamp(),
        onboarded: false,
      });
    } catch (e) {
      Alert.alert(t('common.failed'), e.message);
      setSaving(false);
    }
  };

  return (
    <Screen style={{ justifyContent: 'center' }}>
      {/* [BARU] Tukar bahasa di sini juga */}
      <LanguagePicker style={{ marginBottom: 24 }} />

      <H1>{t('role.title')}</H1>
      <Muted style={{ marginBottom: 24 }}>{t('role.subtitle')}</Muted>

      <Card onPress={() => chooseRole('student')}>
        <H2>{t('role.student')}</H2>
        <Muted>{t('role.student.desc')}</Muted>
      </Card>

      <Card onPress={() => chooseRole('company')}>
        <H2>{t('role.company')}</H2>
        <Muted>{t('role.company.desc')}</Muted>
      </Card>

      <Card onPress={() => chooseRole('community')}>
        <H2>{t('role.community')}</H2>
        <Muted>{t('role.community.desc')}</Muted>
      </Card>

      <Card onPress={() => chooseRole('creator')}>
        <H2>{t('role.creator')}</H2>
        <Muted>{t('role.creator.desc')}</Muted>
      </Card>

      {saving && <Muted style={{ marginTop: 16 }}>{t('role.preparing')}</Muted>}

      {/* [BARU] Jalan keluar jika pengguna Google salah akaun */}
      <GhostButton title={t('account.switch')} onPress={() => logout()} />
    </Screen>
  );
}