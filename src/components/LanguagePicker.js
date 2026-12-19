import React from 'react';
import { View, Pressable } from 'react-native';
import { Tag } from './UI';
import { useLang } from '../context/LanguageContext';
import { LANGUAGES } from '../i18n/strings';

// Dua pil: Bahasa Melayu | English. Digunakan di skrin log masuk dan Profil.
export default function LanguagePicker({ style }) {
  const { lang, setLang } = useLang();

  return (
    <View style={[{ flexDirection: 'row', gap: 8 }, style]}>
      {LANGUAGES.map((l) => (
        <Pressable
          key={l.code}
          onPress={() => setLang(l.code)}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityState={{ selected: lang === l.code }}
        >
          <Tag label={l.label} tone={lang === l.code ? 'mint' : 'violet'} />
        </Pressable>
      ))}
    </View>
  );
}