// Semua nama kunci lama dikekalkan supaya fail lain tak rosak.
// Kunci baharu ditanda [BARU]. `bg` sengaja TIDAK diubah (#0E0E22) kerana
// banyak skrin masih menulis nilai itu terus.
export const colors = {
  // Permukaan: dipisahkan jelas dalam tiga lapisan (bg < surface < card).
  bg: '#0E0E22',
  surface: '#17173F', // [UBAH] latar input
  card: '#26265A', // [UBAH] lebih cerah daripada bg (1.14:1 -> 1.36:1)
  border: '#4A4A8E', // [UBAH] sempadan kad, kini kelihatan (1.29:1 -> ~2.4:1 vs bg)
  borderStrong: '#5A5AA0', // [BARU] sempadan input/komponen interaktif (>= 3:1 vs bg)

  // Warna utama: satu ungu untuk butang, pautan dan keadaan aktif.
  primary: '#7C5CFF',
  primaryStrong: '#6D4AF5', // [BARU] latar butang, teks putih 5.3:1 (sebelum ini 4.35:1)
  primarySoft: '#B6A3FF', // [BARU] ungu cerah untuk TEKS pada latar gelap
  mint: '#4ADE9E',
  amber: '#FFB547',

  // Hierarki teks: tajuk > teks biasa > sekunder > placeholder.
  textPrimary: '#FFFFFF', // tajuk
  textBody: '#E4E4F7', // [BARU] teks biasa (sedikit lembut berbanding tajuk)
  textMuted: '#B4B4DA', // [UBAH] maklumat sekunder, lebih cerah
  textFaint: '#9494C4', // [UBAH] placeholder, kini >= 4.5:1 (sebelum ini 3.5:1)
};

export const fonts = {
  display: 'SpaceGrotesk_700Bold',
  displayMedium: 'SpaceGrotesk_500Medium',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemi: 'Inter_600SemiBold',
};

export const radius = { sm: 10, md: 16, lg: 22, pill: 999 };

// spacing(5) === 20
export const spacing = (n) => n * 4;