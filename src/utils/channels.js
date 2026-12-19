import { tr } from '../i18n/current';

// Setiap jenis sub-grup menggunakan getter, jadi teks dibaca ikut bahasa semasa
// setiap kali diakses. Kod pemanggil (meta.label, meta.blurb, dll.) tak perlu diubah.
const def = (key, icon) => ({
  icon,
  get label() {
    return tr(`ch.${key}.label`);
  },
  get short() {
    return tr(`ch.${key}.short`);
  },
  // Nama sub-grup lalai disimpan dalam Firestore ketika dicipta,
  // jadi ia mengikut bahasa pencipta pada masa itu.
  get defaultName() {
    return tr(`ch.${key}.defaultName`);
  },
  get blurb() {
    return tr(`ch.${key}.blurb`);
  },
  get placeholder() {
    return tr(`ch.${key}.placeholder`);
  },
  get composeLabel() {
    return tr(`ch.${key}.composeLabel`);
  },
});

export const CHANNEL_TYPES = {
  statement: def('statement', '📢'),
  qa: def('qa', '❓'),
  promote: def('promote', '📣'),
  discussion: def('discussion', '💬'),
};

export const CHANNEL_KEYS = Object.keys(CHANNEL_TYPES);

// Nilai ini DISIMPAN dalam hantaran Firestore, jadi ia kekal dalam Bahasa Melayu
// sebagai pengenal tetap. Paparan diterjemah melalui promoteLabel().
export const PROMOTE_LABELS = ['Produk', 'Servis', 'Acara', 'Peluang'];

const PROMOTE_LABEL_KEYS = {
  Produk: 'promo.product',
  Servis: 'promo.service',
  Acara: 'promo.event',
  Peluang: 'promo.opportunity',
};

// Gunakan ini apabila MEMAPARKAN label promosi (bukan apabila menyimpan/membandingkan).
export function promoteLabel(value) {
  const key = PROMOTE_LABEL_KEYS[value];
  return key ? tr(key) : value;
}

// Admin = creator, or anyone listed in community.admins (reserved for
// when admin promotion gets a UI).
export function isCommunityAdmin(community, uid) {
  return (
    !!community &&
    !!uid &&
    (community.createdBy === uid || (community.admins || []).includes(uid))
  );
}