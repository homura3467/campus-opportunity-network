import React, { useState } from 'react';
// [PEMBETULAN] `Alert` tiada dalam versi lama, jadi menekan Teruskan dengan
// borang kosong akan menyebabkan ralat "Alert is not defined".
import { Alert } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { Screen, H1, H2, Muted, Input, PrimaryButton, GhostButton } from '../components/UI';
import LanguagePicker from '../components/LanguagePicker';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';

// Deliberately thin — just enough identity so a posted opportunity can say
// "from [Company]" instead of pretending to be a student post.
export default function CompanyProfileScreen() {
  const { saveProfile, logout } = useAuth();
  const { t } = useLang();
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [website, setWebsite] = useState('');
  const [country, setCountry] = useState('Malaysia');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!name.trim() || !country.trim()) {
      Alert.alert(t('onb.fill.title'), t('onb.company.fill.body'));
      return;
    }
    setSaving(true);
    try {
      await saveProfile({
        name: name.trim(),
        companyName: name.trim(),
        industry: industry.trim(),
        website: website.trim(),
        country: country.trim(),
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
        <LanguagePicker style={{ marginBottom: 16 }} />

        <H1>{t('onb.company.title')}</H1>
        <Muted style={{ marginBottom: 24 }}>{t('onb.company.subtitle')}</Muted>

        <H2>{t('onb.company.name')}</H2>
        <Input placeholder={t('onb.company.name.ph')} value={name} onChangeText={setName} />
        <H2>{t('onb.industry')}</H2>
        <Input placeholder={t('onb.industry.ph')} value={industry} onChangeText={setIndustry} />
        <H2>{t('onb.website')}</H2>
        <Input
          placeholder={t('onb.website.ph')}
          autoCapitalize="none"
          value={website}
          onChangeText={setWebsite}
        />
        <H2>{t('onb.country')}</H2>
        <Input placeholder={t('onb.country.ph')} value={country} onChangeText={setCountry} />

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