import { tr } from '../i18n/current';

// Nilai jenis ini DISIMPAN dalam Firestore (English) dan digunakan untuk
// penapis, jadi ia kekal. Paparan sahaja yang diterjemah melalui typeLabel().
export const OPPORTUNITY_TYPES = ['Academic', 'Career', 'Startup', 'Creative', 'Competition', 'Social'];

// Gunakan ini apabila MEMAPARKAN jenis (bukan apabila menyimpan/membandingkan).
export function typeLabel(type) {
  const value = type || 'General';
  const key = `type.${value}`;
  const out = tr(key);
  return out === key ? value : out; // jenis tak dikenali dipaparkan seadanya
}