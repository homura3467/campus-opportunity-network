import React, { useState } from 'react';
import { Alert } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { Screen, H1, H2, Muted, Input, PrimaryButton, GhostButton } from '../components/UI';
import LanguagePicker from '../components/LanguagePicker';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';

export default function CreatorProfileScreen() {
  const { saveProfile, logout } = useAuth();
  const { t } = useLang();
  const [name, setName] = useState('');
  const [country, setCountry] = useState('Malaysia');
  const [creatorCategory, setCreatorCategory] = useState('');
  const [skills, setSkills] = useState('');
  const [portfolio, setPortfolio] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!name.trim() || !creatorCategory.trim() || !country.trim()) {
      Alert.alert(t('onb.fill.title'), t('onb.creator.fill.body'));
      return;
    }
    setSaving(true);
    try {
      await saveProfile({
        name: name.trim(),
        country: country.trim(),
        creatorCategory: creatorCategory.trim(),
        skills: skills.split(',').map((item) => item.trim()).filter(Boolean),
        portfolio: portfolio.trim(),
      });
    } catch (error) {
      Alert.alert(t('common.failed'), error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAwareScrollView style={{ flex: 1, backgroundColor: '#0E0E22' }} contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled" bottomOffset={24}>
      <Screen>
        <LanguagePicker style={{ marginBottom: 16 }} />
        <H1>{t('onb.creator.title')}</H1>
        <Muted style={{ marginBottom: 24 }}>{t('onb.creator.subtitle')}</Muted>
        <H2>{t('onb.name')}</H2>
        <Input placeholder={t('onb.name.ph')} value={name} onChangeText={setName} />
        <H2>{t('onb.creator.category')}</H2>
        <Input placeholder={t('onb.creator.category.ph')} value={creatorCategory} onChangeText={setCreatorCategory} />
        <H2>{t('onb.creator.skills')}</H2>
        <Input placeholder={t('onb.creator.skills.ph')} value={skills} onChangeText={setSkills} />
        <H2>{t('onb.creator.portfolio')}</H2>
        <Input placeholder={t('onb.creator.portfolio.ph')} autoCapitalize="none" value={portfolio} onChangeText={setPortfolio} />
        <H2>{t('onb.country')}</H2>
        <Input placeholder={t('onb.country.ph')} value={country} onChangeText={setCountry} />
        <PrimaryButton title={saving ? t('onb.saving') : t('onb.continue')} onPress={submit} disabled={saving} />
        <GhostButton title={t('account.switch')} onPress={logout} />
      </Screen>
    </KeyboardAwareScrollView>
  );
}
