# Campus — Opportunity Network (v0.3.0)

Expo SDK 57 + Firebase (Auth, Firestore). Semua fail dalam zip ni dah sepadan antara satu sama lain —
bina semula dari zip, jangan campur dengan fail projek lama.

## Setup (sekali sahaja)

1. `npm install`
2. Buka **`src/config/keys.js`** — satu-satunya fail yang perlu diisi:
   - `firebaseConfig` (Firebase Console → Project settings → Your apps)
   - 3 Google client ID (Web / Android / iOS) dari Google Cloud Console
3. **`app.json` → `extra.eas.projectId`**: isi dengan ID projek EAS kau yang sedia ada
   (EAS dashboard → project → Project ID). Kalau dibiarkan `REPLACE_...`, `eas build` akan cuba
   cipta projek baru.
4. **Firestore rules**: Firebase Console → Firestore → Rules → ganti semua dengan isi `firestore.rules` → Publish.
   Rules ni belum diuji dalam emulator — selepas publish, test aliran di bawah.
5. **Akaun admin**: Firestore → buat koleksi `admins`, dokumen dengan ID = UID akaun kau (Authentication →
   Users → salin User UID). Medan boleh kosong/apa-apa. Admin buka tab **Pasar** → "Admin" untuk
   semak iklan dan tambah produk.
6. Dev: `npx expo start --dev-client -c` (guna dev build, bukan Expo Go).
   Tester: `eas build --profile preview --platform android`.

## Apa yang ada

- Login (email + Google), pilih Pelajar/Syarikat, onboarding ikut peranan
- Opportunity: cipta, cari/tapis, join/leave (had slot dikuatkuasakan oleh rules), simpan, countdown, activity feed
- Padanan skills/minat di Home (skor ringkas, boleh dijelaskan)
- Komuniti + sub-grup 4 jenis: Statement (admin sahaja, Penting/Biasa, dah dibaca), Q&A (jawapan terbaik),
  Promote (tajuk/pautan/label/tamat), Discussion
- **Iklan**: jalur kecil tetap di atas tab bar (sentiasa nampak, tak halang skrin, hilang bila papan kekunci
  dibuka). Sesiapa boleh hantar iklan → status `pending` → admin terima/tolak → tayang ikut tempoh.
  Percuma semasa beta.
- **Pasar**: produk dengan pautan afiliasi Shopee yang admin tampal sendiri. Setiap pautan luar melalui
  pengesahan "meninggalkan Campus".

## Belum ada (sengaja)

- Shopee Affiliate **Open API** (perlukan kelulusan program + server untuk sign request; rahsia API
  tak boleh dalam app) — sekarang pautan dimasukkan manual.
- Bajet iklan harian/bulanan + bayaran e-wallet (perlukan payment gateway, pendaftaran perniagaan,
  pengesahan webhook di server, dan semakan polisi bayaran Google Play).
- Push notification (Cloud Functions + FCM), lantik admin komuniti, report/moderation penuh (Phase 4).

## Koleksi Firestore

`users`, `admins`, `opportunities` (+`activity`), `communities` (+`channels` → `posts` → `replies`),
`ads`, `products`.
