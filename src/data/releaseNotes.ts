export type ReleaseNoteCategory = 'ai' | 'editor' | 'hub' | 'guest';

export interface BilingualText {
  en: string;
  id: string;
}

export interface ReleaseNoteItem {
  id: string;
  category: ReleaseNoteCategory;
  title: BilingualText;
  what: BilingualText;
  why: BilingualText;
  tags?: BilingualText[];
}

export interface ReleaseGroup {
  version: string;
  badgeLabel: string;
  date: string;
  isLatest?: boolean;
  headline: BilingualText;
  summary: BilingualText;
  items: ReleaseNoteItem[];
}

export const STUDIO_VERSION = '2.0';
export const STUDIO_VERSION_FULL = '2.0.0';

export const RELEASE_CATEGORY_META: Record<ReleaseNoteCategory, BilingualText> = {
  ai: { en: 'AI Copy', id: 'AI Teks' },
  editor: { en: 'Editor', id: 'Editor' },
  hub: { en: 'Campaign Hub', id: 'Campaign Hub' },
  guest: { en: 'Guest Flow', id: 'Alur Tamu' }
};

export const RELEASE_GROUPS: ReleaseGroup[] = [
  {
    version: 'v2.0.0',
    badgeLabel: 'Studio 2.0',
    date: '2026.11.30',
    isLatest: true,
    headline: {
      en: 'AI Copy Assistant, Visual Flow Review, and Campaign Hub 2.0',
      id: 'Asisten Teks AI, Review Alur Visual, dan Campaign Hub 2.0'
    },
    summary: {
      en: 'AI-powered copy checking and inline refinement, auto-synced flow review, live collaboration, modular campaign rules, WhatsApp Invite Check, revamped Raffle Entry, and Dark Mode across Studio 2.0.',
      id: 'Cek teks & perbaikan AI di setiap kolom, review alur tersinkronisasi otomatis, kolaborasi langsung, aturan campaign modular, Cek Undangan WhatsApp, Raffle Entry baru, dan Mode Gelap di seluruh Studio 2.0.'
    },
    items: [
      {
        id: 'ai-copy-assistant',
        category: 'ai',
        title: {
          en: 'Check campaign copy automatically and refine any field with AI',
          id: 'Cek teks campaign otomatis dan rapikan setiap kolom dengan AI'
        },
        what: {
          en: 'Entering Review & Submit now runs a quick Check Copy scan across every page in your campaign—including hidden button pop-ups, secondary modals, choice-option pop-ups, and helper sheets—catching typos, grammar issues, non-English leaks, off-tone headlines, and contradictory prompts. When refinements are found, Check Copy highlights in amber alert; hovering or clicking any suggestion dims the rest of the map and spotlights the exact page and widget in 707 Blue, ready for 1-click Apply or Apply All. Inside the editor, every text input and textarea now features a hover-expanding Refine icon that crafts 3 context-aware options tailored to 707 editorial tone and clean mobile line breaks.',
          id: 'Saat masuk ke Cek & Kirim, sistem otomatis memindai seluruh teks campaign—termasuk pop-up tombol tersembunyi, modal sekunder, pop-up pilihan, dan catatan bantuan—untuk mendeteksi typo, tata bahasa, kebocoran non-Inggris, gaya bahasa, dan teks yang tidak sesuai fungsi widget. Jika ada saran perbaikan, tombol Cek Teks menyala kuning; mengarahkan kursor atau mengklik saran akan menyorot halaman dan kotak widget terkait dengan biru 707 untuk diterapkan dalam 1 klik. Di dalam editor, setiap kotak teks kini memiliki tombol Rapikan yang menawarkan 3 opsi copy sesuai konteks halaman dan pemenggalan baris HP.'
        },
        why: {
          en: 'Brand drops move fast, and small typos, Bahasa leaks, or awkward line wraps on mobile easily slip through—especially inside pop-up modals that stay hidden until a guest taps them. Bringing context-aware copy review directly into both the inspector and the pre-flight gate keeps every public campaign sharp without slowing down your team.',
          id: 'Peluncuran campaign berjalan cepat, sehingga typo kecil, teks non-Inggris yang tertinggal, atau pemenggalan baris yang kurang rapi di layar HP sering terlewat—terutama di pop-up yang baru muncul saat diklik tamu. Menghadirkan asisten teks langsung di inspector dan tahap cek akhir menjaga kualitas bahasa tetap rapi tanpa memperlambat kerja tim.'
        },
        tags: [
          { en: 'Review & Submit · Check Copy', id: 'Cek & Kirim · Cek Teks' },
          { en: 'Inline Refine (3 options)', id: 'Rapikan Langsung (3 opsi)' },
          { en: 'Hidden pop-up coverage', id: 'Cakupan pop-up tersembunyi' }
        ]
      },
      {
        id: 'flow-and-check-sync',
        category: 'editor',
        title: {
          en: 'Visual Flow & Check Review Gate with auto-synced canvas page order',
          id: 'Peta Alur & Cek Visual dengan urutan halaman kanvas tersinkronisasi'
        },
        what: {
          en: 'Clicking Review & Submit opens the interactive Flow & Check map displaying every guest step, button route, verification gate, and E-Pass delivery path side by side. Rewiring a route, applying an inline quick-fix, or switching your campaign goal automatically keeps the editor canvas page order aligned with the live route graph. You can also launch Try Flow directly from the review bar to walk through the complete guest journey with smooth page transitions.',
          id: 'Mengklik Cek & Kirim membuka peta visual Alur & Cek yang menampilkan seluruh halaman tamu, jalur tombol, gerbang verifikasi, dan pengiriman E-Pass secara berdampingan. Mengubah rute, menyelesaikan catatan langsung di tempat, atau mengganti tujuan campaign kini otomatis menyelaraskan urutan halaman di kanvas editor. Kamu juga bisa langsung mencoba perjalanan tamu lewat tombol Coba Alur dengan transisi halaman yang halus.'
        },
        why: {
          en: 'When canvas pages drifted out of sync with the routed flow, editors had to manually reorder pages or second-guess which screen guests would see next. Locking the visual route map, quick-fixes, and canvas sequence together makes pre-flight review fast, predictable, and mistake-proof.',
          id: 'Sebelumnya, urutan halaman kanvas yang berbeda dengan alur tombol membuat editor harus mengurutkan ulang secara manual sebelum tayang. Menyatukan peta rute, perbaikan instan, dan urutan kanvas membuat pengecekan akhir jauh lebih cepat dan bebas salah sambung.'
        },
        tags: [
          { en: 'Live route-to-canvas sync', id: 'Sinkronisasi rute ke kanvas' },
          { en: 'Inline quick-fix setup', id: 'Perbaikan cepat di tempat' },
          { en: 'Try Flow preview', id: 'Pratinjau Coba Alur' }
        ]
      },
      {
        id: 'campaign-hub-modular-rules',
        category: 'hub',
        title: {
          en: 'Campaign Hub 2.0 and the Modular Rules Engine',
          id: 'Campaign Hub 2.0 dan Mesin Aturan Modular'
        },
        what: {
          en: 'Campaign Hub now opens into a clean Studio 2.0 Launchpad for jumping across your brand campaigns, paired with a rebuilt Modular Rules Engine inside the Rules tab. Operations teams can toggle and configure Schedule Windows, Capacity & Waitlist Caps, Invited List Access, Back-Navigation Guard, and Instant Pause—complete with a live preview of the guest-facing pause bottom sheet and guest journey.',
          id: 'Campaign Hub kini dibuka dengan Launchpad Studio 2.0 yang bersih untuk berpindah antar-campaign brand, dilengkapi Mesin Aturan Modular baru di tab Aturan. Tim operasional dapat mengaktifkan dan mengatur Jadwal Tayang, Batas Kuota & Waitlist, Akses Daftar Undangan, Kunci Navigasi Kembali, serta Jeda Instan lengkap dengan pratinjau layar tamu secara langsung.'
        },
        why: {
          en: 'Live activations change on the fly—venues fill up, drop windows shift, or a campaign needs to pause for ten minutes while doors clear. Giving brand teams clear, modular switches with live previews replaces fragile manual workarounds and lets staff react in real time.',
          id: 'Situasi event di lapangan bisa berubah sewaktu-waktu—kapasitas penuh, jam buka bergeser, atau pendaftaran perlu dijeda sementara. Menyediakan modul aturan yang jelas dengan pratinjau langsung membuat tim bisa mengambil tindakan seketika tanpa ragu.'
        },
        tags: [
          { en: 'Hub 2.0 Launchpad', id: 'Launchpad Hub 2.0' },
          { en: 'Modular Rules Engine', id: 'Mesin Aturan Modular' },
          { en: 'Instant Pause sheet preview', id: 'Pratinjau Jeda Instan' }
        ]
      },
      {
        id: 'vip-invite-check',
        category: 'guest',
        title: {
          en: 'VIP Invite Check (WhatsApp allowlist gate) with seamless verified transitions',
          id: 'Cek Undangan VIP (daftar tamu WhatsApp) dengan transisi verifikasi mulus'
        },
        what: {
          en: 'Import an Excel or CSV guest allowlist in Hub → Guest Database → Invited List, enable Invited List gating in Rules, and place the Invite Check widget at the front of your flow. Guests verify using their registered WhatsApp number, see a subtle verification orb confirmation, and transition smoothly into the registration or pass page without flashing the previous screen. Includes an editable "Why we need this" reassurance bottom sheet.',
          id: 'Impor daftar tamu Excel atau CSV di Hub → Database Tamu → Daftar Undangan, aktifkan pembatasan di Aturan, lalu pasang widget Cek Undangan di awal alur. Tamu cukup memasukkan nomor WhatsApp terdaftar, melihat konfirmasi verifikasi yang halus, lalu langsung berpindah ke halaman berikutnya tanpa layar berkedip. Dilengkapi juga dengan catatan bantuan "Why we need this" yang bisa diedit.'
        },
        why: {
          en: 'Private previews, VIP launches, and partner-only events need a reliable access gate that feels effortless and editorial on mobile—without distributing shared passwords that leak across group chats.',
          id: 'Acara private preview, peluncuran VIP, dan undangan khusus membutuhkan gerbang akses yang aman namun tetap terasa elegan di HP—tanpa perlu membagikan kode akses umum yang mudah tersebar.'
        },
        tags: [
          { en: 'Excel / CSV allowlist import', id: 'Impor daftar Excel / CSV' },
          { en: 'WhatsApp number verification', id: 'Verifikasi nomor WhatsApp' },
          { en: 'Smooth verified handoff', id: 'Transisi verifikasi halus' }
        ]
      },
      {
        id: 'raffle-entry-revamp',
        category: 'editor',
        title: {
          en: 'Revamped Raffle Entry with built-in Size & Option Picker',
          id: 'Raffle Entry baru dengan pemilih Ukuran & Opsi bawaan'
        },
        what: {
          en: 'The Raffle Entry widget has been redesigned in the 707 monochrome editorial system with an interactive Size / Option Picker built directly into the form. In the compact Raffle Setup rail, editors can toggle the picker on or off in one tap, switch between US Mens, US Womens, EU, Apparel, or Custom presets, remove chips, or add multiple sizes at once using comma-separated input.',
          id: 'Widget Raffle Entry kini hadir dengan gaya editorial monokrom 707 yang dilengkapi pemilih Ukuran / Opsi interaktif langsung di dalam formulir. Di panel Pengaturan Undian yang ringkas, editor dapat menyalakan atau mematikan pemilih dalam satu klik, memakai preset US Pria, US Wanita, EU, Pakaian, atau Kustom, serta menambah banyak ukuran sekaligus dengan koma.'
        },
        why: {
          en: 'Footwear drops and limited apparel raffles almost always collect a size choice alongside guest details. Integrating a clean, responsive picker directly into Raffle Entry speeds up setup, keeps forms visually consistent, and captures structured size data for the Raffle Draw.',
          id: 'Raffle rilisan sepatu dan apparel terbatas hampir selalu membutuhkan pilihan ukuran di samping data peserta. Menyatukan pemilih ukuran langsung di Raffle Entry mempercepat pembuatan halaman sekaligus menjaga data peserta tetap rapi saat pengundian.'
        },
        tags: [
          { en: '1-tap Size Picker switch', id: 'Sakelar Pemilih Ukuran 1-klik' },
          { en: 'US / EU / Apparel presets', id: 'Preset US / EU / Pakaian' },
          { en: 'Structured draw data', id: 'Data undian terstruktur' }
        ]
      },
      {
        id: 'realtime-collab-comments',
        category: 'editor',
        title: {
          en: 'Real-time team collaboration, Follow Mode, and pinned canvas comments',
          id: 'Kolaborasi tim langsung, Mode Ikuti, dan komentar tertempel di kanvas'
        },
        what: {
          en: 'Share any campaign directly from the editor header with Editor or View-Only permissions. Live presence avatars show who is currently inside the project, clicking a teammate activates Follow Mode to mirror their viewport in real time, and Figma-style comment pins let reviewers drop, reply to, and resolve feedback directly on the mobile artboard—backed by instant bell notifications.',
          id: 'Bagikan campaign langsung dari header editor dengan izin Editor atau Hanya Lihat. Avatar kehadiran menampilkan siapa saja yang sedang membuka proyek secara langsung, mengklik rekan tim mengaktifkan Mode Ikuti untuk menyelaraskan tampilan, dan pin komentar ala Figma memudahkan tim memberi, membalas, serta menyelesaikan catatan langsung di atas kanvas HP lengkap dengan notifikasi lonceng.'
        },
        why: {
          en: 'Reviewing campaign drafts over screenshots and scattered chat messages slows down approvals and creates version confusion. Keeping live presence, viewport following, and contextual pins right on the canvas lets design, brand, and ops teams align in minutes.',
          id: 'Meninjau draf lewat tangkapan layar dan pesan chat yang terpisah memperlambat persetujuan dan rawan salah versi. Menyatukan kehadiran langsung dan pin komentar tepat di atas kanvas membuat tim desain, brand, dan operasional sepakat jauh lebih cepat.'
        },
        tags: [
          { en: 'Editor & View-Only sharing', id: 'Berbagi Editor & Hanya Lihat' },
          { en: 'Live presence & Follow Mode', id: 'Kehadiran langsung & Mode Ikuti' },
          { en: 'Pinned canvas comments', id: 'Pin komentar kanvas' }
        ]
      },
      {
        id: 'custom-pass-delivery',
        category: 'hub',
        title: {
          en: 'Visual Email & PDF Ticket Studio applied automatically on approval and Raffle wins',
          id: 'Desain Visual Email & Tiket PDF otomatis aktif saat persetujuan dan undian'
        },
        what: {
          en: 'Design bespoke confirmation, approval, reminder, and raffle-winner Email Templates alongside downloadable PDF Tickets using companion artboards right next to your guest pages. When guests register, staff approve pending entries, or Campaign Hub dispatches Raffle Draw winners, your exact custom Email and PDF Ticket designs are sent automatically.',
          id: 'Rancang Template Email konfirmasi, persetujuan, pengingat, dan pemenang undian bersama Tiket PDF yang bisa diunduh lewat artboard pendamping tepat di sebelah halaman tamu. Saat tamu mendaftar, staf menyetujui pendaftaran, atau Campaign Hub mengirim tiket pemenang Undian, desain Email dan Tiket PDF kustommu otomatis digunakan.'
        },
        why: {
          en: 'Brand teams craft custom passes and emails for every activation. Designing them visually inside Studio—and carrying them through automatic registration, manual approval, and raffle winner dispatch—ensures every guest receives a cohesive, on-brand experience all the way to door check-in.',
          id: 'Tim brand merancang tiket dan email khusus untuk setiap acara. Mendesainnya secara visual di Studio—lalu menerapkannya otomatis di pendaftaran, persetujuan manual, hingga pemenang undian—menjaga pengalaman tamu tetap konsisten sampai pintu masuk.'
        },
        tags: [
          { en: 'Visual Email & PDF artboards', id: 'Artboard Email & PDF visual' },
          { en: 'Staff approval dispatch', id: 'Pengiriman persetujuan staf' },
          { en: 'Raffle winner email & PDF', id: 'Email & PDF pemenang undian' }
        ]
      },
      {
        id: 'studio-workspace-2',
        category: 'editor',
        title: {
          en: 'Unified Studio 2.0 inspector rails, Dark Mode, and EN / ID workspace',
          id: 'Panel inspector Studio 2.0 seragam, Mode Gelap, dan antarmuka EN / ID'
        },
        what: {
          en: 'All setup sidebars now share unified collapsible sections, Apple Liquid Glass toggles and popovers, full-width 2-row form field cards that never clip long names, and consistent Light & Dark Mode across Editor and Campaign Hub. You can also switch Studio menus between English and Bahasa Indonesia from your profile settings while keeping every public guest canvas widget locked to English.',
          id: 'Seluruh panel pengaturan kini seragam dengan bagian lipat yang rapi, sakelar & popover Apple Liquid Glass, kartu kolom formulir 2-baris agar nama panjang tidak terpotong, serta Mode Terang & Gelap yang konsisten di seluruh Editor dan Campaign Hub. Kamu juga dapat mengubah bahasa antarmuka Studio ke Bahasa Indonesia atau Inggris sementara seluruh konten kanvas tamu tetap terjaga dalam Bahasa Inggris.'
        },
        why: {
          en: 'Consistent controls, comfortable Dark Mode contrast, and familiar local-language guidance cut down editing friction during long build sessions—while locking canvas defaults to English prevents unintended mixed-language copy on public brand pages.',
          id: 'Kontrol yang konsisten, Mode Gelap yang nyaman di mata, dan panduan berbahasa lokal mempercepat kerja tim—sementara menjaga kanvas tetap berbahasa Inggris mencegah teks campuran muncul di halaman publik brand.'
        },
        tags: [
          { en: 'Light & Dark Mode', id: 'Mode Terang & Gelap' },
          { en: '2-row Form Field cards', id: 'Kartu Kolom 2-baris' },
          { en: 'EN | ID Studio switcher', id: 'Pilihan bahasa EN | ID' }
        ]
      }
    ]
  },
  {
    version: 'v1.5.4',
    badgeLabel: 'v1.5.4',
    date: '2026.10.22',
    headline: {
      en: 'Capacity Modes, Back-Navigation Guard, and WhatsApp Deduplication',
      id: 'Mode Kuota, Kunci Navigasi Kembali, dan Deduplikasi WhatsApp'
    },
    summary: {
      en: 'Per-option unlimited toggles, Overall Pool caps, Back-Navigation guard, and server-side WhatsApp deduplication.',
      id: 'Sakelar kuota tak terbatas per opsi, batas Total Kuota, kunci navigasi kembali, dan pencegahan duplikasi WhatsApp di server.'
    },
    items: [
      {
        id: 'capacity-modes-antifraud',
        category: 'hub',
        title: {
          en: 'Flexible capacity limits and stronger duplicate entry protection',
          id: 'Batas kuota fleksibel dan perlindungan pendaftaran ganda lebih kuat'
        },
        what: {
          en: 'Added per-option unlimited toggles alongside Overall Pool capacity caps for multi-session events, a Back-Navigation Guard setting to prevent re-submitting after confirmation, and server-side WhatsApp number normalization and deduplication.',
          id: 'Menambahkan sakelar tanpa batas per pilihan serta batas Kuota Keseluruhan untuk acara multi-sesi, pengaturan Kunci Navigasi Kembali agar tamu tidak mengirim ulang setelah konfirmasi, dan normalisasi serta deduplikasi nomor WhatsApp di sisi server.'
        },
        why: {
          en: 'High-demand drops and limited workshops frequently attract duplicate submissions with reformatted phone numbers. Enforcing normalized checks at the server keeps allocation fair and headcounts accurate.',
          id: 'Event dengan peminat tinggi sering menerima pendaftaran ganda dengan format nomor berbeda. Pengecekan terstandardisasi di server menjaga pembagian slot tetap adil dan jumlah tamu akurat.'
        }
      }
    ]
  },
  {
    version: 'v1.5.3',
    badgeLabel: 'v1.5.3',
    date: '2026.10.08',
    headline: {
      en: 'Brand Workspace Migration',
      id: 'Pemindahan Workspace Brand'
    },
    summary: {
      en: 'Move existing campaigns across brand slugs directly from Project Settings while preserving submissions.',
      id: 'Pindahkan campaign yang sudah ada ke brand lain langsung dari Pengaturan Proyek tanpa kehilangan data peserta.'
    },
    items: [
      {
        id: 'brand-workspace-migration',
        category: 'hub',
        title: {
          en: 'Move campaigns cleanly between brand workspaces',
          id: 'Pindahkan campaign antar workspace brand dengan aman'
        },
        what: {
          en: 'Editors with multi-brand access can now reassign an existing campaign from one brand workspace to another inside Project Settings, updating public URL routing while keeping every existing submission intact.',
          id: 'Editor dengan akses lintas brand kini dapat memindahkan campaign dari satu workspace brand ke brand lain langsung dari Pengaturan Proyek, memperbarui tautan publik tanpa menghapus data pendaftar yang sudah masuk.'
        },
        why: {
          en: 'Campaigns drafted under a general workspace or wrong partner brand previously had to be rebuilt from scratch. One-step workspace migration saves hours of rework and preserves live registration history.',
          id: 'Sebelumnya, campaign yang telanjur dibuat di brand berbeda harus dibangun ulang dari nol. Pemindahan workspace dalam satu langkah menghemat waktu dan menjaga seluruh riwayat pendaftaran.'
        }
      }
    ]
  },
  {
    version: 'v1.5.2',
    badgeLabel: 'v1.5.2',
    date: '2026.09.24',
    headline: {
      en: 'Dual-Button Modals and Choice-Level Conditional Routing',
      id: 'Pop-up Dua Tombol dan Rute Kondisional per Pilihan'
    },
    summary: {
      en: 'Dual CTAs for alert modals plus choice-level popup routing and strict required-field validation.',
      id: 'Dua tombol aksi pada pop-up pesan, rute pop-up khusus per pilihan, dan validasi kolom wajib yang lebih ketat.'
    },
    items: [
      {
        id: 'dual-modals-choice-routing',
        category: 'guest',
        title: {
          en: 'Dual-action alert pop-ups and per-option routing overrides',
          id: 'Pop-up dua tombol aksi dan pengalihan rute per opsi pilihan'
        },
        what: {
          en: 'Alert modals now support single or dual CTA layouts (horizontal or stacked) with independent link, page, or close actions. Multiple Choice options can also trigger their own custom pop-up, link, or target page—backed by strict required-field validation before advancing.',
          id: 'Pop-up pesan kini mendukung tata letak satu atau dua tombol (sejajar atau bertumpuk) dengan aksi tautan, pindah halaman, atau tutup secara terpisah. Setiap opsi Pilihan Ganda juga dapat memicu pop-up, link, atau halaman tujuan sendiri dengan validasi kolom wajib yang ketat.'
        },
        why: {
          en: 'Complex brand journeys often need branching paths—for example, guiding guests who select a special tier to read eligibility notes before continuing—without cluttering the main canvas.',
          id: 'Alur campaign sering membutuhkan percabangan—misalnya menampilkan syarat khusus sebelum tamu melanjutkan opsi tertentu—tanpa memenuhi layar utama.'
        }
      }
    ]
  },
  {
    version: 'v1.5.0',
    badgeLabel: 'v1.5.0',
    date: '2026.09.01',
    headline: {
      en: '707 Studio Unified Design System & Offline-Ready Door Scanner',
      id: 'Sistem Desain Terpadu 707 Studio & Door Scanner Andal'
    },
    summary: {
      en: 'Apple Liquid Glass menus, 707 Studio Blue status indicators, Light / Dark theme support, and venue-ready QR check-in.',
      id: 'Menu Apple Liquid Glass, indikator status 707 Studio Blue, dukungan tema Terang / Gelap, dan check-in QR siap pakai di lokasi.'
    },
    items: [
      {
        id: 'unified-design-system',
        category: 'editor',
        title: {
          en: 'Apple Liquid Glass interface and unified Campaign Studio architecture',
          id: 'Antarmuka Apple Liquid Glass dan arsitektur Campaign Studio terpadu'
        },
        what: {
          en: 'Introduced the unified 707 Design Studio interface with translucent Liquid Glass docks and modals, 707 Studio Blue status signals, Light and Dark theme support, and a dedicated Door Scanner view for venue entrance teams.',
          id: 'Memperkenalkan antarmuka terpadu 707 Design Studio dengan dock dan modal Liquid Glass, indikator status 707 Studio Blue, dukungan tema Terang dan Gelap, serta halaman Door Scanner khusus untuk tim pintu masuk acara.'
        },
        why: {
          en: 'Bringing visual campaign creation, team review, pass generation, and venue door check-in into one cohesive system lets partner brand houses launch and run events faster from end to end.',
          id: 'Menyatukan pembuatan halaman visual, peninjauan tim, pembuatan tiket, dan check-in di pintu acara ke dalam satu sistem membantu brand partner menjalankan event lebih cepat dari awal hingga selesai.'
        }
      }
    ]
  }
];
