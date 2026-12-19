import React, { useState } from 'react';
import { Alert, View, Pressable } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { auth, fetchSignInMethodsForEmail } from '../config/firebase';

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

// Konfigurasi Google Sign-In native.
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

      // Log keluar sesi Google lama dahulu supaya pemilih akaun
      // sentiasa muncul dan pengguna boleh pilih/tukar email lain.
      try {
        await GoogleSignin.signOut();
      } catch (e) {
        // Abaikan: tiada sesi lama untuk dilog keluarkan.
      }

      const response = await GoogleSignin.signIn();

      // Pengguna membatalkan Google Sign-In.
      if (!isSuccessResponse(response)) {
        return;
      }

      const idToken = response.data?.idToken;

      if (!idToken) {
        throw new Error(t('login.fail.noToken'));
      }

      // Serahkan token kepada Firebase Auth melalui AuthContext.
      await loginWithGoogle(idToken);
    } catch (error) {
      Alert.alert(t('login.fail.google'), error?.message || t('common.tryAgain'));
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
      // Kesan jika e-mel sudah didaftarkan semasa cuba Register
      if (mode === 'register' && error?.code === 'auth/email-already-in-use') {
        Alert.alert(
          'Akaun Sudah Digunakan',
          'This account is already in use. Login to this account?',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Yes',
              onPress: async () => {
                try {
                  const auth = auth;
                  const methods = await fetchSignInMethodsForEmail(auth, cleanEmail);

                  if (methods.includes('google.com')) {
                    // Akaun Google: terus panggil Google Sign-In
                    await handleGoogleLogin();
                  } else {
                    // Akaun biasa: tukar ke skrin Login & minta password
                    setMode('login');
                    setPassword('');
                    Alert.alert(
                      'Masukkan Kata Laluan',
                      'Sila masukkan kata laluan untuk log masuk ke akaun ini.'
                    );
                  }
                } catch (fetchErr) {
                  // Fallback jika semakan gagal (contoh: Email enumeration protection aktif)
                  setMode('login');
                  setPassword('');
                  Alert.alert(
                    'Log Masuk',
                    'Sila masukkan kata laluan atau gunakan butang Log Masuk Google.'
                  );
                }
              },
            },
          ]
        );
      } else {
        Alert.alert(
          mode === 'login' ? t('login.fail.login') : t('login.fail.register'),
          error?.message || t('common.tryAgain')
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setMode((current) => (current === 'login' ? 'register' : 'login'));
  };

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: '#0E0E22' }}
      contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
    >
      <Screen style={{ justifyContent: 'center' }}>
        {/* [BARU] Pilihan bahasa di skrin log masuk */}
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
