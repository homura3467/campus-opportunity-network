import React, { useState } from 'react';
import { Alert, View, Pressable } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

import {
  GoogleSignin,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';

import {
  Screen,
  H1,
  Muted,
  Input,
  PrimaryButton,
  GhostButton,
  Tag,
} from '../components/UI';
import LanguagePicker from '../components/LanguagePicker';

import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';

import {
  GOOGLE_WEB_CLIENT_ID,
  GOOGLE_IOS_CLIENT_ID,
} from '../config/keys';

// GOOGLE_WEB_CLIENT_ID mesti OAuth Client ID jenis Web application.
GoogleSignin.configure({
  webClientId: GOOGLE_WEB_CLIENT_ID,
  ...(GOOGLE_IOS_CLIENT_ID
    ? { iosClientId: GOOGLE_IOS_CLIENT_ID }
    : {}),
});

export default function LoginScreen() {
  const { login, register, loginWithGoogle } = useAuth();
  const { t } = useLang();

  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleLogin = async () => {
    if (loading || googleLoading) return;

    setGoogleLoading(true);

    try {
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });

      // Paparkan pemilih akaun supaya pengguna boleh menukar akaun Google.
      try {
        await GoogleSignin.signOut();
      } catch (e) {
        // Tiada sesi Google terdahulu; teruskan proses.
      }

      const response = await GoogleSignin.signIn();

      if (!isSuccessResponse(response)) {
        return;
      }

      const idToken = response.data?.idToken;

      if (!idToken) {
        throw new Error(t('login.fail.noToken'));
      }

      await loginWithGoogle(idToken);
    } catch (error) {
      // Jangan paparkan butiran dalaman Firebase kepada pengguna.
      Alert.alert(t('login.fail.google'), t('common.tryAgain'));
    } finally {
      setGoogleLoading(false);
    }
  };

  const submit = async () => {
    const cleanEmail = email.trim();

    if (!cleanEmail || !password) {
      Alert.alert(t('login.fill.title'), t('login.fill.body'));
      return;
    }

    if (loading || googleLoading) return;

    setLoading(true);

    try {
      if (mode === 'login') {
        await login(cleanEmail, password);
      } else {
        await register(cleanEmail, password, role);
      }
    } catch (error) {
      // Mesej generik mengelakkan pendedahan kod ralat dan status akaun.
      Alert.alert(
        mode === 'login' ? t('login.fail.login') : t('login.fail.register'),
        t('common.tryAgain')
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setMode((current) => (current === 'login' ? 'register' : 'login'));
    setPassword('');
  };

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: '#0E0E22' }}
      contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
    >
      <Screen style={{ justifyContent: 'center' }}>
        <LanguagePicker style={{ marginBottom: 24 }} />

        <H1>Campus</H1>

        <Muted style={{ marginBottom: 32 }}>{t('login.tagline')}</Muted>

        <PrimaryButton
          title={googleLoading ? t('login.googleLoading') : t('login.google')}
          onPress={handleGoogleLogin}
          disabled={googleLoading || loading}
        />

        <Muted
          style={{
            textAlign: 'center',
            marginVertical: 12,
          }}
        >
          {t('login.orEmail')}
        </Muted>

        {mode === 'register' && (
          <View
            style={{
              flexDirection: 'row',
              gap: 8,
              flexWrap: 'wrap',
              marginBottom: 16,
            }}
          >
            <Pressable
              onPress={() => setRole('student')}
              disabled={loading || googleLoading}
            >
              <Tag
                label={t('login.studentRole')}
                tone={role === 'student' ? 'mint' : 'violet'}
              />
            </Pressable>

            <Pressable
              onPress={() => setRole('company')}
              disabled={loading || googleLoading}
            >
              <Tag
                label={t('login.companyRole')}
                tone={role === 'company' ? 'mint' : 'violet'}
              />
            </Pressable>

            <Pressable
              onPress={() => setRole('community')}
              disabled={loading || googleLoading}
            >
              <Tag
                label={t('login.communityRole')}
                tone={role === 'community' ? 'mint' : 'violet'}
              />
            </Pressable>

            <Pressable
              onPress={() => setRole('creator')}
              disabled={loading || googleLoading}
            >
              <Tag
                label={t('login.creatorRole')}
                tone={role === 'creator' ? 'mint' : 'violet'}
              />
            </Pressable>
          </View>
        )}

        <Input
          placeholder={
            mode === 'register' && role === 'company'
              ? t('login.companyEmail')
              : t('login.email')
          }
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <Input
          placeholder={t('login.password')}
          secureTextEntry
          autoCapitalize="none"
          value={password}
          onChangeText={setPassword}
        />

        <PrimaryButton
          title={
            loading
              ? t('login.wait')
              : mode === 'login'
                ? t('login.submit.login')
                : t('login.submit.register')
          }
          onPress={submit}
          disabled={loading || googleLoading}
        />

        <GhostButton
          title={
            mode === 'login'
              ? t('login.toggle.toRegister')
              : t('login.toggle.toLogin')
          }
          onPress={toggleMode}
        />
      </Screen>
    </KeyboardAwareScrollView>
  );
}
