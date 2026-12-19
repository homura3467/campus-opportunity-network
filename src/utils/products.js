export const PRODUCT_CATEGORIES = [
  'Buku & Alat Tulis',
  'Elektronik',
  'Fesyen',
  'Rumah & Asrama',
  'Lain-lain',
];

export const AFFILIATE_NOTE =
  'Pautan afiliasi Shopee — Campus mungkin terima komisen kalau kau beli, tanpa kos tambahan untuk kau. Pembayaran dibuat terus di Shopee, bukan dalam Campus.';

export function formatPrice(p) {
  if (p === null || p === undefined || isNaN(Number(p))) return '';
  return `RM${Number(p).toFixed(2)}`;
}
