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

// Tag peranan penghantar (untuk paparan sahaja). Peranan lain / tiada = tiada tag.
export function posterTag(role) {
  if (role === 'company') return { label: '🏢 Syarikat', tone: 'mint' };
  if (role === 'community') return { label: '🌐 Komuniti', tone: 'mint' };
  if (role === 'creator') return { label: '🎨 Kreator', tone: 'mint' };
  return null;
}

// Baris "siapa penghantar" untuk kad dan skrin butiran.
export function posterName(item) {
  if (item.postedByRole === 'company') return item.companyName;
  if (item.postedByRole === 'community' || item.postedByRole === 'creator') {
    return item.creatorName || '-';
  }
  return item.university || 'Any university';
}