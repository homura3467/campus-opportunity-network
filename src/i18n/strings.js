// Kamus terjemahan Campus: Bahasa Melayu (ms) dan English (en).
// Peraturan:
//  - Kunci rata bertitik, cth. 'login.email'.
//  - English ialah bahasa sandaran: kalau kunci tiada dalam ms, English dipaparkan.
//  - {nama} dalam teks diganti oleh t('kunci', { nama: '...' }).
//  - Bila tambah teks baharu, tambah KEDUA-DUA bahasa di sini.

export const DEFAULT_LANG = 'ms';

// Nama bahasa sentiasa dalam bahasa masing-masing (tidak diterjemah).
export const LANGUAGES = [
  { code: 'ms', label: 'Bahasa Melayu' },
  { code: 'en', label: 'English' },
];

const en = {
  // ---- common ----
  'common.cancel': 'Cancel',
  'common.failed': "Didn't work",
  'common.tryAgain': 'Please try again.',
  'common.loading': 'Loading...',

  // ---- tabs ----
  'tab.HomeTab': 'Home',
  'tab.DiscoverTab': 'Discover',
  'tab.CreateTab': 'Create',
  'tab.CommunitiesTab': 'Communities',
  'tab.PasarTab': 'Marketplace',
  'tab.ProfileTab': 'Profile',

  // ---- settings ----
  'settings.language': 'Language',
  'settings.language.hint': 'Choose the app language.',

  // ---- account ----
  'account.logout': 'Log out',
  'account.switch': 'Use another account',
  'account.switch.title': 'Use another account?',
  'account.switch.body': 'You will be logged out and can sign in with a different email.',

  // ---- login ----
  'login.tagline': 'Discover → Connect → Create → Participate → Build reputation → Unlock opportunity.',
  'login.google': 'Continue with Google',
  'login.googleLoading': 'Connecting to Google...',
  'login.orEmail': 'or use email',
  'login.studentRole': "🎓 I'm a student",
  'login.companyRole': "🏢 I'm a company",
  'login.communityRole': "🌐 I'm part of a community",
  'login.creatorRole': "🎨 I'm a creator",
  'login.email': 'Email',
  'login.companyEmail': 'Company email',
  'login.password': 'Password',
  'login.submit.login': 'Log in',
  'login.submit.register': 'Create account',
  'login.wait': 'One moment...',
  'login.toggle.toRegister': 'No account yet? Sign up',
  'login.toggle.toLogin': 'Already have an account? Log in',
  'login.fill.title': 'Complete your details',
  'login.fill.body': 'Please enter your email and password.',
  'login.fail.login': 'Login failed',
  'login.fail.register': 'Sign-up failed',
  'login.fail.google': 'Google Sign-In failed',
  'login.fail.noToken': 'No ID token received. Check the Google OAuth configuration.',

  // ---- onboarding: student ----
  'onb.student.title': 'Who are you?',
  'onb.student.subtitle':
    'This is your identity on Campus — skills and achievements can be added later in Profile.',
  'onb.name': 'Name',
  'onb.name.ph': 'e.g. Azfar Haziq',
  'onb.university': 'University',
  'onb.university.ph': 'e.g. UTM',
  'onb.country': 'Country',
  'onb.country.ph': 'e.g. Malaysia',
  'onb.faculty': 'Faculty (optional)',
  'onb.faculty.ph': 'e.g. Computing',
  'onb.interests': 'Interests (separate with commas)',
  'onb.interests.ph': 'e.g. AI, game dev, startup',
  'onb.continue': 'Continue',
  'onb.saving': 'Saving...',
  'onb.fill.title': 'Complete this first',
  'onb.fill.body': 'Name, university and country are required.',

  // ---- onboarding: role select ----
  'role.title': 'Welcome!',
  'role.subtitle': 'What are you signing up as?',
  'role.student': '🎓 Student',
  'role.student.desc': 'Find opportunities, join communities, build your portfolio.',
  'role.company': '🏢 Company',
  'role.company.desc': 'Offer opportunities to the community.',
  'role.community': '🌐 Public / Community',
  'role.community.desc': 'Connect with people, join activities and build networks.',
  'role.creator': '🎨 Freelancer / Creator',
  'role.creator.desc': 'Showcase skills, services, projects and creative work.',
  'role.preparing': 'Setting up your account...',

  // ---- onboarding: company ----
  'onb.company.title': 'Company profile',
  'onb.company.subtitle': 'This is what students see when you offer an opportunity.',
  'onb.company.name': 'Company name',
  'onb.company.name.ph': 'e.g. Acme Sdn Bhd',
  'onb.industry': 'Industry (optional)',
  'onb.industry.ph': 'e.g. Technology, Finance',
  'onb.website': 'Website (optional)',
  'onb.website.ph': 'e.g. acme.com',
  'onb.company.fill.body': 'Company name and country are required.',
  'onb.community.title': 'Community profile',
  'onb.community.subtitle': 'Introduce yourself and the communities or causes you care about.',
  'onb.community.interests': 'Interests (separate with commas)',
  'onb.community.interests.ph': 'e.g. volunteering, technology, education',
  'onb.creator.title': 'Creator profile',
  'onb.creator.subtitle': 'Show people what you create and the skills you can offer.',
  'onb.creator.category': 'Creator field',
  'onb.creator.category.ph': 'e.g. Design, content, software development',
  'onb.creator.skills': 'Skills (separate with commas)',
  'onb.creator.skills.ph': 'e.g. Figma, video editing, React',
  'onb.creator.portfolio': 'Portfolio link (optional)',
  'onb.creator.portfolio.ph': 'https://your-portfolio.com',
  'onb.community.fill.body': 'Name and country are required.',
  'onb.creator.fill.body': 'Name, creator field and country are required.',

  // ---- relative time ----
  'time.justNow': 'just now',
  'time.minutesAgo': '{n}m ago',
  'time.hoursAgo': '{n}h ago',
  'time.daysAgo': '{n}d ago',

  // ---- deadlines ----
  'deadline.closed': 'Closed',
  'deadline.minutes': 'Closes in {n} min',
  'deadline.hours': 'Closes in {n} h',
  'deadline.days': '{n}d left',

  // ---- sub-group (channel) types ----
  'ch.statement.label': 'Statement',
  'ch.statement.short': 'Announcements',
  'ch.statement.defaultName': 'Announcements',
  'ch.statement.blurb': 'Admins publish, members mark as read.',
  'ch.statement.placeholder': 'Write an announcement...',
  'ch.statement.composeLabel': 'Publish announcement',
  'ch.qa.label': 'Q&A',
  'ch.qa.short': 'Q&A',
  'ch.qa.defaultName': 'Q&A',
  'ch.qa.blurb': 'Questions, answers, and a best answer.',
  'ch.qa.placeholder': 'Write a question...',
  'ch.qa.composeLabel': 'Ask a question',
  'ch.promote.label': 'Promote',
  'ch.promote.short': 'Promotions',
  'ch.promote.defaultName': 'Promotions',
  'ch.promote.blurb': 'Products, services, events or opportunities.',
  'ch.promote.placeholder': 'Description...',
  'ch.promote.composeLabel': 'Post a promotion',
  'ch.discussion.label': 'Discussion',
  'ch.discussion.short': 'Discussion',
  'ch.discussion.defaultName': 'Discussion',
  'ch.discussion.blurb': 'Open discussion.',
  'ch.discussion.placeholder': 'Write something...',
  'ch.discussion.composeLabel': 'Send',

  // ---- promotion labels (stored values stay in Malay, shown translated) ----
  'promo.product': 'Product',
  'promo.service': 'Service',
  'promo.event': 'Event',
  'promo.opportunity': 'Opportunity',

  // ---- common (more) ----
  'common.fillFirst': 'Complete this first',
  'common.delete': 'Delete',

  // ---- opportunity types (stored values stay in English, shown translated) ----
  'type.Academic': 'Academic',
  'type.Career': 'Career',
  'type.Startup': 'Startup',
  'type.Creative': 'Creative',
  'type.Competition': 'Competition',
  'type.Social': 'Social',
  'type.General': 'General',

  // ---- create opportunity ----
  'opp.create.title': 'Create opportunity',
  'opp.create.subtitle.company':
    'This offer will appear as coming from {company} — students will see right away that it is from a company.',
  'opp.create.subtitle.companyFallback': 'your company',
  'opp.create.subtitle.student':
    '"Looking for 1 UI designer" — now you do not just consume, you create opportunities.',
  'opp.create.subtitle.creator': 'Publish a project, collaboration or opportunity using your creator identity.',
  'opp.create.subtitle.community': 'Share an activity, initiative or opportunity with the wider community.',
  'opp.field.type': 'Type',
  'opp.field.title': 'Title',
  'opp.field.title.ph': 'e.g. Looking for 1 UI designer',
  'opp.field.description': 'Description',
  'opp.field.description.ph': 'Describe this opportunity...',
  'opp.field.skills': 'Skills needed (separate with commas)',
  'opp.field.skills.ph': 'e.g. Figma, UI design',
  'opp.field.reward': 'Reward (optional)',
  'opp.field.reward.ph': 'e.g. RM500 / certificate',
  'opp.field.location': 'Location (optional)',
  'opp.field.location.ph': 'e.g. Johor Bahru / Online',
  'opp.field.deadline': 'Deadline (days from now)',
  'opp.field.capacity': 'Participant limit (optional)',
  'opp.field.capacity.hint':
    'If slots are limited (e.g. 5 spots), enter it here — Join locks automatically when full.',
  'opp.field.capacity.ph': 'e.g. 5',
  'opp.submit': 'Publish',
  'opp.submitting': 'Publishing...',
  'opp.fill.body': 'Title and description are required.',
  'opp.success.title': 'Done!',
  'opp.success.body': 'Your opportunity is live.',

  // ---- create ad ----
  'ad.screen.title': 'Place an ad',
  'ad.intro':
    'Your ad shows as a small strip above the tab bar — always visible, never blocking the screen. Free during beta.',
  'ad.rules.title': 'Quick rules',
  'ad.rules.body':
    'Not allowed: scams, get-rich-quick schemes, gambling, adult content, or misleading claims. Every ad is reviewed before it runs and may be rejected without notice.',
  'ad.field.title': 'Title (max 60)',
  'ad.field.title.ph': 'e.g. Poster design service',
  'ad.field.text': 'Short line (max 140)',
  'ad.field.text.ph': 'e.g. From RM10, done in 24 hours',
  'ad.field.link': 'Link (https)',
  'ad.field.duration': 'Run duration',
  'ad.days': '{n} days',
  'ad.submit': 'Submit for review',
  'ad.submitting': 'Submitting...',
  'ad.mine': 'My ads',
  'ad.none': 'No ads yet.',
  'ad.status.pending': 'Awaiting review',
  'ad.status.approved': 'Running',
  'ad.status.rejected': 'Rejected',
  'ad.expired': 'Ended',
  'ad.fill.body': 'Title and link are required.',
  'ad.link.invalid.title': 'Invalid link',
  'ad.link.invalid.body': 'Use a complete https:// link.',
  'ad.tooMany.title': 'Too many',
  'ad.tooMany.body': 'Maximum {n} ads awaiting review at once.',
  'ad.sent.title': 'Submitted',
  'ad.sent.body': 'Your ad will be reviewed before it runs. The run period starts once it is approved.',
  'ad.delete.title': 'Delete ad?',

  // ---- communities list ----
  'comm.title': 'Communities',
  'comm.create': '➕ Create',
  'comm.search.ph': 'Search communities...',
  'comm.scope.all': 'All',
  'comm.scope.mine': 'My university',
  'comm.scope.global': 'Global',
  'comm.empty': 'No communities found. Be the first to create one?',
  'comm.members': '{n} members',
  'comm.university.fallback': 'University',

  // ---- news section (home feed experiment) ----
  'news.title': 'News for you',
  'news.matched': 'Matches your interests',
  'news.read': 'Read →',
};

const ms = {
  // ---- common ----
  'common.cancel': 'Batal',
  'common.failed': 'Tak berjaya',
  'common.tryAgain': 'Sila cuba lagi.',
  'common.loading': 'Memuatkan...',

  // ---- tabs ----
  'tab.HomeTab': 'Utama',
  'tab.DiscoverTab': 'Teroka',
  'tab.CreateTab': 'Cipta',
  'tab.CommunitiesTab': 'Komuniti',
  'tab.PasarTab': 'Pasar',
  'tab.ProfileTab': 'Profil',

  // ---- settings ----
  'settings.language': 'Bahasa',
  'settings.language.hint': 'Pilih bahasa aplikasi.',

  // ---- account ----
  'account.logout': 'Log keluar',
  'account.switch': 'Guna akaun lain',
  'account.switch.title': 'Guna akaun lain?',
  'account.switch.body': 'Kau akan dilog keluar dan boleh masuk dengan email lain.',

  // ---- login ----
  'login.tagline': 'Teroka → Berhubung → Cipta → Sertai → Bina reputasi → Buka peluang.',
  'login.google': 'Teruskan dengan Google',
  'login.googleLoading': 'Menghubungkan ke Google...',
  'login.orEmail': 'atau guna email',
  'login.studentRole': '🎓 Saya pelajar',
  'login.companyRole': '🏢 Saya syarikat',
  'login.communityRole': '🌐 Saya orang awam / komuniti',
  'login.creatorRole': '🎨 Saya freelancer / pencipta',
  'login.email': 'Email',
  'login.companyEmail': 'Email syarikat',
  'login.password': 'Kata laluan',
  'login.submit.login': 'Log masuk',
  'login.submit.register': 'Daftar akaun',
  'login.wait': 'Tunggu sekejap...',
  'login.toggle.toRegister': 'Belum ada akaun? Daftar',
  'login.toggle.toLogin': 'Dah ada akaun? Log masuk',
  'login.fill.title': 'Lengkapkan maklumat',
  'login.fill.body': 'Sila isi email dan kata laluan.',
  'login.fail.login': 'Log masuk gagal',
  'login.fail.register': 'Pendaftaran gagal',
  'login.fail.google': 'Google Sign-In gagal',
  'login.fail.noToken': 'ID token tidak diterima. Semak konfigurasi Google OAuth.',

  // ---- onboarding: student ----
  'onb.student.title': 'Siapa korang?',
  'onb.student.subtitle':
    'Ini identiti korang di Campus — skills dan achievements boleh ditambah kemudian di Profil.',
  'onb.name': 'Nama',
  'onb.name.ph': 'cth. Azfar Haziq',
  'onb.university': 'Universiti',
  'onb.university.ph': 'cth. UTM',
  'onb.country': 'Negara',
  'onb.country.ph': 'cth. Malaysia',
  'onb.faculty': 'Fakulti (opsyenal)',
  'onb.faculty.ph': 'cth. Computing',
  'onb.interests': 'Minat (asingkan dengan koma)',
  'onb.interests.ph': 'cth. AI, game dev, startup',
  'onb.continue': 'Teruskan',
  'onb.saving': 'Menyimpan...',
  'onb.fill.title': 'Lengkapkan dulu',
  'onb.fill.body': 'Nama, universiti dan negara wajib diisi.',

  // ---- onboarding: role select ----
  'role.title': 'Selamat datang!',
  'role.subtitle': 'Korang daftar sebagai apa?',
  'role.student': '🎓 Pelajar',
  'role.student.desc': 'Cari opportunity, join komuniti, bina portfolio.',
  'role.company': '🏢 Syarikat',
  'role.company.desc': 'Tawarkan peluang kepada komuniti.',
  'role.community': '🌐 Orang Awam / Komuniti',
  'role.community.desc': 'Berhubung, sertai aktiviti dan bina jaringan.',
  'role.creator': '🎨 Freelancer / Pencipta',
  'role.creator.desc': 'Paparkan kemahiran, servis, projek dan hasil ciptaan.',
  'role.preparing': 'Menyediakan akaun...',

  // ---- onboarding: company ----
  'onb.company.title': 'Profil syarikat',
  'onb.company.subtitle': 'Ini yang pelajar nampak bila korang tawar peluang.',
  'onb.company.name': 'Nama syarikat',
  'onb.company.name.ph': 'cth. Acme Sdn Bhd',
  'onb.industry': 'Industri (opsyenal)',
  'onb.industry.ph': 'cth. Teknologi, Kewangan',
  'onb.website': 'Website (opsyenal)',
  'onb.website.ph': 'cth. acme.com',
  'onb.company.fill.body': 'Nama syarikat dan negara wajib diisi.',
  'onb.community.title': 'Profil komuniti',
  'onb.community.subtitle': 'Perkenalkan diri dan komuniti atau perkara yang korang minati.',
  'onb.community.interests': 'Minat (asingkan dengan koma)',
  'onb.community.interests.ph': 'cth. sukarelawan, teknologi, pendidikan',
  'onb.creator.title': 'Profil pencipta',
  'onb.creator.subtitle': 'Tunjukkan hasil ciptaan dan kemahiran yang boleh korang tawarkan.',
  'onb.creator.category': 'Bidang penciptaan',
  'onb.creator.category.ph': 'cth. Reka bentuk, kandungan, pembangunan perisian',
  'onb.creator.skills': 'Kemahiran (asingkan dengan koma)',
  'onb.creator.skills.ph': 'cth. Figma, suntingan video, React',
  'onb.creator.portfolio': 'Pautan portfolio (opsyenal)',
  'onb.creator.portfolio.ph': 'https://portfolio-anda.com',
  'onb.community.fill.body': 'Nama dan negara wajib diisi.',
  'onb.creator.fill.body': 'Nama, bidang penciptaan dan negara wajib diisi.',

  // ---- relative time ----
  'time.justNow': 'baru je',
  'time.minutesAgo': '{n} minit lalu',
  'time.hoursAgo': '{n} jam lalu',
  'time.daysAgo': '{n} hari lalu',

  // ---- deadlines ----
  'deadline.closed': 'Ditutup',
  'deadline.minutes': 'Tutup dalam {n} minit',
  'deadline.hours': 'Tutup dalam {n} jam',
  'deadline.days': '{n} hari lagi',

  // ---- sub-group (channel) types ----
  'ch.statement.label': 'Statement',
  'ch.statement.short': 'Pengumuman',
  'ch.statement.defaultName': 'Pengumuman',
  'ch.statement.blurb': 'Admin terbitkan, ahli tandakan dah baca.',
  'ch.statement.placeholder': 'Tulis pengumuman...',
  'ch.statement.composeLabel': 'Terbitkan pengumuman',
  'ch.qa.label': 'Q&A',
  'ch.qa.short': 'Soal jawab',
  'ch.qa.defaultName': 'Soal Jawab',
  'ch.qa.blurb': 'Soalan, jawapan, dan jawapan terbaik.',
  'ch.qa.placeholder': 'Tulis soalan...',
  'ch.qa.composeLabel': 'Tanya soalan',
  'ch.promote.label': 'Promote',
  'ch.promote.short': 'Promosi',
  'ch.promote.defaultName': 'Promosi',
  'ch.promote.blurb': 'Produk, servis, acara atau peluang.',
  'ch.promote.placeholder': 'Penerangan...',
  'ch.promote.composeLabel': 'Hantar promosi',
  'ch.discussion.label': 'Discussion',
  'ch.discussion.short': 'Perbincangan',
  'ch.discussion.defaultName': 'Perbincangan',
  'ch.discussion.blurb': 'Berbincang secara terbuka.',
  'ch.discussion.placeholder': 'Tulis sesuatu...',
  'ch.discussion.composeLabel': 'Hantar',

  // ---- promotion labels (nilai tersimpan kekal Melayu, dipaparkan terjemahan) ----
  'promo.product': 'Produk',
  'promo.service': 'Servis',
  'promo.event': 'Acara',
  'promo.opportunity': 'Peluang',

  // ---- common (more) ----
  'common.fillFirst': 'Lengkapkan dulu',
  'common.delete': 'Padam',

  // ---- opportunity types (nilai tersimpan kekal English, dipaparkan terjemahan) ----
  'type.Academic': 'Akademik',
  'type.Career': 'Kerjaya',
  'type.Startup': 'Startup',
  'type.Creative': 'Kreatif',
  'type.Competition': 'Pertandingan',
  'type.Social': 'Sosial',
  'type.General': 'Umum',

  // ---- create opportunity ----
  'opp.create.title': 'Cipta opportunity',
  'opp.create.subtitle.company':
    'Tawaran ni akan muncul sebagai daripada {company} — pelajar boleh terus nampak ia dari syarikat.',
  'opp.create.subtitle.companyFallback': 'syarikat korang',
  'opp.create.subtitle.student':
    '"Looking for 1 UI designer" — sekarang korang bukan sekadar consume, korang hasilkan peluang.',
  'opp.create.subtitle.creator': 'Terbitkan projek, kolaborasi atau peluang menggunakan identiti pencipta.',
  'opp.create.subtitle.community': 'Kongsi aktiviti, inisiatif atau peluang dengan komuniti yang lebih luas.',
  'opp.field.type': 'Jenis',
  'opp.field.title': 'Tajuk',
  'opp.field.title.ph': 'cth. Looking for 1 UI designer',
  'opp.field.description': 'Penerangan',
  'opp.field.description.ph': 'Terangkan peluang ni...',
  'opp.field.skills': 'Skills diperlukan (asingkan dengan koma)',
  'opp.field.skills.ph': 'cth. Figma, UI design',
  'opp.field.reward': 'Ganjaran (opsyenal)',
  'opp.field.reward.ph': 'cth. RM500 / sijil',
  'opp.field.location': 'Lokasi (opsyenal)',
  'opp.field.location.ph': 'cth. Johor Bahru / Online',
  'opp.field.deadline': 'Deadline (hari dari sekarang)',
  'opp.field.capacity': 'Had penyertaan (opsyenal)',
  'opp.field.capacity.hint':
    'Kalau ada slot terhad (cth. 5 tempat), letak di sini — Join akan lock automatik bila penuh.',
  'opp.field.capacity.ph': 'cth. 5',
  'opp.submit': 'Terbitkan',
  'opp.submitting': 'Menerbitkan...',
  'opp.fill.body': 'Tajuk dan penerangan wajib diisi.',
  'opp.success.title': 'Berjaya!',
  'opp.success.body': 'Opportunity korang dah live.',

  // ---- create ad ----
  'ad.screen.title': 'Pasang iklan',
  'ad.intro':
    'Iklan kau tayang sebagai jalur kecil di atas tab bar — sentiasa nampak, tak halang skrin. Percuma semasa beta.',
  'ad.rules.title': 'Peraturan ringkas',
  'ad.rules.body':
    'Dilarang: penipuan, skim cepat kaya, judi, kandungan dewasa, atau tuntutan yang mengelirukan. Setiap iklan disemak sebelum tayang dan boleh ditolak tanpa notis.',
  'ad.field.title': 'Tajuk (maks 60)',
  'ad.field.title.ph': 'cth. Servis reka bentuk poster',
  'ad.field.text': 'Ayat ringkas (maks 140)',
  'ad.field.text.ph': 'cth. Mula RM10, siap 24 jam',
  'ad.field.link': 'Pautan (https)',
  'ad.field.duration': 'Tempoh tayangan',
  'ad.days': '{n} hari',
  'ad.submit': 'Hantar untuk semakan',
  'ad.submitting': 'Menghantar...',
  'ad.mine': 'Iklan saya',
  'ad.none': 'Belum ada iklan.',
  'ad.status.pending': 'Menunggu semakan',
  'ad.status.approved': 'Tayang',
  'ad.status.rejected': 'Ditolak',
  'ad.expired': 'Tamat',
  'ad.fill.body': 'Tajuk dan pautan wajib diisi.',
  'ad.link.invalid.title': 'Pautan tak sah',
  'ad.link.invalid.body': 'Guna pautan https:// yang lengkap.',
  'ad.tooMany.title': 'Terlalu banyak',
  'ad.tooMany.body': 'Maksimum {n} iklan menunggu semakan serentak.',
  'ad.sent.title': 'Dihantar',
  'ad.sent.body': 'Iklan kau akan disemak dulu sebelum tayang. Tempoh tayangan bermula bila ia diluluskan.',
  'ad.delete.title': 'Padam iklan?',

  // ---- communities list ----
  'comm.title': 'Komuniti',
  'comm.create': '➕ Cipta',
  'comm.search.ph': 'Cari komuniti...',
  'comm.scope.all': 'Semua',
  'comm.scope.mine': 'Universiti saya',
  'comm.scope.global': 'Global',
  'comm.empty': 'Tak jumpa komuniti. Jadi orang pertama cipta satu?',
  'comm.members': '{n} ahli',
  'comm.university.fallback': 'Universiti',

  // ---- news section (home feed experiment) ----
  'news.title': 'Berita untuk kau',
  'news.matched': 'Padan minat kau',
  'news.read': 'Baca →',
};

export const strings = { en, ms };