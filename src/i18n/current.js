import { strings, DEFAULT_LANG } from './strings';

// Bahasa semasa untuk kod BUKAN-React (utils/time.js, utils/channels.js, dll.).
// LanguageProvider mengemas kini nilai ini setiap kali bahasa bertukar.
let currentLang = DEFAULT_LANG;

export const getLang = () => currentLang;
export const setCurrentLang = (lang) => {
  currentLang = lang;
};

// Cari teks ikut bahasa; sandaran: English, kemudian kunci itu sendiri
// (supaya teks yang belum diterjemah jelas kelihatan semasa pembangunan).
export function translate(lang, key, params) {
  let s = strings[lang]?.[key] ?? strings.en[key] ?? key;
  if (params) {
    s = s.replace(/\{(\w+)\}/g, (_, k) => (params[k] != null ? String(params[k]) : `{${k}}`));
  }
  return s;
}

// Terjemah ikut bahasa semasa, tanpa hook.
export const tr = (key, params) => translate(currentLang, key, params);