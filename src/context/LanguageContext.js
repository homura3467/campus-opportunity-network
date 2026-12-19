import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_LANG, LANGUAGES } from '../i18n/strings';
import { translate, setCurrentLang } from '../i18n/current';

const STORAGE_KEY = 'campus.language';
const VALID = LANGUAGES.map((l) => l.code);

const LanguageContext = createContext({
  lang: DEFAULT_LANG,
  setLang: () => {},
  t: (key, params) => translate(DEFAULT_LANG, key, params),
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(DEFAULT_LANG);
  const [ready, setReady] = useState(false);

  // Baca pilihan tersimpan sekali semasa app dibuka.
  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((v) => {
        if (alive && VALID.includes(v)) {
          setCurrentLang(v);
          setLangState(v);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const setLang = useCallback(async (code) => {
    if (!VALID.includes(code)) return;
    // Kemas kini bahasa untuk kod bukan-React (time, channels) dahulu,
    // kemudian cetuskan render semula.
    setCurrentLang(code);
    setLangState(code);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, code);
    } catch (e) {
      // Pilihan tetap berkuat kuasa sesi ini walaupun gagal disimpan.
    }
  }, []);

  const t = useCallback((key, params) => translate(lang, key, params), [lang]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  // Elak kilatan bahasa salah sebelum pilihan tersimpan dibaca.
  if (!ready) return null;

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLang = () => useContext(LanguageContext);