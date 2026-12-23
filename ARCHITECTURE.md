PERINGATAN UNTUK PEMBANGUN & AI (ChatGPT / Claude / Gemini):
Repositori ini menggunakan aliran kerja berbilang AI (multi-AI workflow). WAJIB baca fail ini sebelum mengubah sebarang kod. Jika anda menambah fail baharu, mengubah struktur navigasi, atau menambah medan Firestore, kemas kini fail ini dalam commit yang sama.

# Campus: Seni Bina

## 1. Peranan AI
| AI | Akses |
|---|---|
| ChatGPT | Tersambung ke repo |
| Claude | Tersambung ke repo |
| Gemini | Lihat dan semak sahaja, tidak mengubah apa-apa |

Sebelum mula: `git pull`. Seorang/satu AI sahaja mengubah kod pada satu masa. Tambah pada projek sedia ada, jangan bina semula dari kosong.

## 2. Tumpukan teknologi
Expo SDK 57, React Native 0.86, React 19, React Navigation 7, Firebase (Auth + Firestore), Google Sign-In natif (perlu dev build, bukan Expo Go).

## 3. Titik masuk dan folder
`index.js` → `App.js` (muat fon) → `KeyboardProvider` → `LanguageProvider` → `SafeAreaProvider` → `AuthProvider` → `AppNavigator`

| Lokasi | Isi |
|---|---|
| `src/screens/` | Skrin termasuk `UniversityProfileScreen`, `CompanyProfileScreen`, `CommunityProfileScreen`, `CreatorProfileScreen` |
| `src/components/` | `UI` (komponen asas), `AdBanner`, `NewsSection`, `AdminNewsForm`, `LanguagePicker` |
| `src/context/` | `AuthContext` (user, profile, isAdmin), `LanguageContext` |
| `src/config/` | `firebase.js`; `keys.js` (rahsia, tidak di-commit) |
| `src/hooks/` | `useNow` (+ `deadlineLabel`), `usePendingRequestCount` |
| `src/i18n/` | `strings.js` (teks BM/EN), `current.js` (`tr` untuk kod bukan React) |
| `src/utils/` | `channels`, `chat`, `links`, `opportunity`, `products`, `recommend`, `time` |
| `src/theme/theme.js` | Warna, fon, radius |
| `firestore.rules` | Kawalan akses sebenar |

## 4. Navigasi
1. Belum log masuk → `Login`
2. Profil sedang dimuat → `ProfileLoading`
3. Tiada dokumen profil → `RoleSelect`
4. `onboarded == false` → `Onboarding` mengikut role:
   - `student` → `UniversityProfileScreen`
   - `company` → `CompanyProfileScreen`
   - `community` → `CommunityProfileScreen`
   - `creator` → `CreatorProfileScreen`
5. Selain itu → `Main`

### Identiti pengguna
Nilai role yang disimpan dalam Firestore ialah nilai tetap, bukan label terjemahan:
- `student` — Pelajar
- `company` — Syarikat
- `community` — Orang Awam / Komuniti
- `creator` — Freelancer / Pencipta (termasuk content creator, independent developer dan pencipta produk)

Role ditetapkan semasa pendaftaran atau pemilihan akaun Google baharu. Pengguna tidak boleh menukar role melalui kemas kini profil.

Tab `Main`: `HomeTab`, `DiscoverTab`, `CreateTab`, `CommunitiesTab`, `PasarTab`, `ProfileTab` (badge permintaan chat).

Stack: `OpportunityDetail`, `CreateCommunity`, `CommunityDetail`, `CreateChannel`, `Channel`, `PostThread`, `ChatRequest`, `ChatInbox`, `ChatRoom`, `CreateAd`, `Admin`.

## 5. Firestore
| Laluan | Medan utama | Akses (ringkas) |
|---|---|---|
| `admins/{uid}` | (kosong pun boleh) | Cipta manual di console; baca diri sendiri sahaja |
| `users/{uid}` | email, role, onboarded, createdAt, name, country, saved. Pelajar: university, faculty, interests, skills, achievements, projects. Syarikat: companyName, industry, website. Komuniti: interests. Pencipta: creatorCategory, skills, portfolio | Pemilik sahaja; role/email/createdAt dikunci; onboarding disahkan mengikut role |
| `opportunities/{id}` | title, description, type, reward, location, skills, university, country, creatorId, creatorName, postedByRole, companyName, participants, capacity, deadline, createdAt | Baca: log masuk. Edit/padam: pencipta. Join/leave: diri sendiri |
| `…/activity/{id}` | uid, name, action, at | Tambah sahaja |
| `communities/{id}` | name, description, scope, university, country, createdBy, creatorName, members, admins, createdAt | Baca: log masuk |
| `…/channels/{id}` | name, type, createdBy, createdAt | Ahli baca; admin komuniti urus |
| `…/posts/{id}` | authorId, authorName, text, createdAt. Statement: importance, readBy, expiresAt. Q&A: status, solutionReplyId. Promote: title, link, label, expiresAt | Ahli sahaja; Statement: admin sahaja hantar |
| `…/replies/{id}` | authorId, authorName, text, createdAt | Ahli; tiada balasan dalam Statement |
| `ads/{id}` | ownerId, ownerName, title, text, link, durationDays, status, createdAt, expiresAt, reviewedAt | Admin lulus/tolak |
| `products/{id}` | pautan afiliasi Shopee dan maklumat produk | Admin tulis |
| `news/{id}` | title, source, url, topics, clickedBy, createdBy, createdAt | Admin tulis; pengguna tambah diri dalam clickedBy |
| `chatRequests/{fromUid_toUid}` | fromUid, toUid, fromName, toName, message, status, createdAt, respondedAt | Dua pihak |
| `chats/{requestId}` | members, memberNames, createdAt, lastMessage, lastMessageAt | Ahli chat |
| `…/messages/{id}` | senderId, text, createdAt | Ahli chat; tak boleh edit/padam |
| `blocks/{blocker_blocked}` | blockerId, blockedId, createdAt | Penyekat sahaja |
| `reports/{id}` | reporterId, targetType, targetId, chatId, reason, evidence, createdAt | Hantar: log masuk; baca: admin |

## 6. Peraturan tetap
- Empat role sah sahaja: `student`, `company`, `community`, `creator`. Jangan simpan label paparan sebagai role.
- Role, email dan `createdAt` dikunci selepas dokumen pengguna diwujudkan. Peralihan `onboarded: false → true` mesti memenuhi medan wajib role masing-masing.
- Peluang mesti menyimpan `postedByRole` daripada `profile.role` sebenar; jangan gunakan fallback `student` untuk role bukan syarikat.
- Ubah medan atau had → ubah `firestore.rules` sekali, kemudian deploy.
- Had dalam `utils/chat.js` mesti sepadan dengan rules.
- Nilai disimpan tidak diterjemah: `OPPORTUNITY_TYPES`, `PROMOTE_LABELS`, `importance: 'penting'`, jenis channel. Terjemah pada paparan sahaja.
- Teks baharu: tambah dalam `i18n/strings.js` untuk BM dan EN (banyak skrin lama masih hardcoded).
- Pautan luar mesti melalui `openExternal()`.
- Jimat bacaan Firestore: guna `limit()`; `getDocs` + cache jika tak perlu masa nyata.

## 7. Build
- Dev: `npx expo start --dev-client`
- Tester: `eas build --profile preview --platform android`
- AAB: GitHub Actions `build-aab.yml` (manual); perlukan secrets untuk `keys.js`, `google-services.json` dan kunci tandatangan.
- Versi ditulis di beberapa tempat dan tidak sama: `package.json` 0.3.0, `app.json` 0.3.1 (versionCode 13), `android/app/build.gradle` 0.3.0 (versionCode 1). Semak sebelum release.
- `README.md` belum menyenaraikan chat, news, blocks dan reports.