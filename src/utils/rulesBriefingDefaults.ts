import type { RulesBriefingProps } from '../types/editor.ts';

export const FF_FULL_TERMS_EN = `1. REGISTRATION & ENTRY
• Register via the official event link or QR code to receive your personal QR e-pass.
• Each e-pass is valid for 1 person only and cannot be shared or transferred.
• Operating hours: 10:00 AM – 10:00 PM WIB daily. Maximum 4 entry slots per day per customer.
• Arrive at the entrance queue at least 30 minutes before your booked time slot.
• Late arrivals may enter during their booked slot with remaining time only (no extension).

2. SHOPPING SESSION
• Each session is strictly 1 hour total: 45 minutes shopping + 15 minutes checkout.
• All guests must complete checkout and exit before the session ends. No extensions.

3. EVENT REGULATIONS
• No photography or videography inside the venue.
• No outside food or beverages permitted.
• Fitting rooms are not available during the sale.
• Large bags, luggage, and bulky items are not permitted inside. Free baggage deposit with a numbered claim card is available.

4. PURCHASE POLICY
• All purchases are final — no exchanges or refunds.
• Please inspect all items carefully before completing payment.

5. GENERAL TERMS
• Guests must follow all event staff instructions and venue regulations.
• The organizer reserves the right to manage entry, queue flow, refuse invalid e-passes, or amend these terms when necessary.`;

export const FF_FULL_TERMS_ID = `1. REGISTRASI & AKSES MASUK
• Wajib mendaftar melalui tautan atau QR resmi acara untuk menerima e-pass QR pribadi.
• Setiap e-pass berlaku untuk 1 orang dan tidak dapat dipindahtangankan.
• Jam operasional: 10.00 – 22.00 WIB setiap hari. Maksimal 4 slot kunjungan per hari per pengunjung.
• Hadir di antrean masuk minimal 30 menit sebelum jadwal sesi Anda.
• Pengunjung terlambat tetap dapat masuk selama sesi berlangsung tanpa perpanjangan waktu.

2. DURASI KUNJUNGAN & BERBELANJA
• Setiap sesi berlangsung tepat 1 jam: 45 menit berbelanja + 15 menit pembayaran.
• Seluruh pengunjung wajib menyelesaikan transaksi dan keluar sebelum sesi berakhir.

3. PERATURAN ACARA
• Dilarang mengambil foto atau video di dalam area acara.
• Dilarang membawa makanan dan minuman dari luar.
• Fasilitas fitting room tidak tersedia selama acara berlangsung.
• Tas besar, koper, dan barang bawaan besar tidak diperkenankan masuk. Tersedia penitipan tas gratis dengan kartu nomor pengambilan.

4. KETENTUAN PEMBELIAN
• Seluruh pembelian bersifat final — tidak berlaku penukaran maupun pengembalian barang atau dana.
• Periksa kondisi dan pilihan barang dengan teliti sebelum membayar.

5. KETENTUAN UMUM
• Wajib mengikuti seluruh arahan petugas dan peraturan acara.
• Penyelenggara berhak mengatur alur masuk, antrean, menolak e-pass tidak sah, serta mengubah S&K apabila diperlukan.`;

export const FF_DAILY_PASS_TERMS_EN = `1. REGISTRATION & ENTRY
• Register via the official event link or QR code to receive your personal QR e-pass.
• Each e-pass is valid for 1 person only and cannot be shared or transferred.
• Operating hours: 10:00 AM – 10:00 PM WIB daily. Choose up to 2 event dates per registration.
• Present your QR e-pass at the entrance gate on your registered event date.

2. FLEXIBLE SHOPPING & RE-ENTRY
• Entry is flexible during operating hours (10:00 AM – 10:00 PM WIB) with no fixed 1-hour session limit.
• Re-entry is allowed on your registered date — please scan Out at the exit gate when leaving and scan In upon return.
• Entry flow and in-venue capacity are managed live on-site for crowd comfort and safety.

3. EVENT REGULATIONS
• No photography or videography inside the venue.
• No outside food or beverages permitted.
• Fitting rooms are not available during the sale.
• Large bags, luggage, and bulky items are not permitted inside. Free baggage deposit with a numbered claim card is available.

4. PURCHASE POLICY
• All purchases are final — no exchanges or refunds.
• Please inspect all items carefully before completing payment.

5. GENERAL TERMS
• Guests must follow all event staff instructions and venue regulations.
• The organizer reserves the right to manage entry, crowd flow, refuse invalid e-passes, or amend these terms when necessary.`;

export const FF_DAILY_PASS_TERMS_ID = `1. REGISTRASI & AKSES MASUK
• Wajib mendaftar melalui tautan atau QR resmi acara untuk menerima e-pass QR pribadi.
• Setiap e-pass berlaku untuk 1 orang dan tidak dapat dipindahtangankan.
• Jam operasional: 10.00 – 22.00 WIB setiap hari. Pilih hingga 2 tanggal kunjungan per pendaftaran.
• Tunjukkan e-pass QR Anda di pintu masuk pada tanggal acara yang terdaftar.

2. BELANJA FLEKSIBEL & KELUAR-MASUK (RE-ENTRY)
• Akses masuk fleksibel sepanjang jam operasional (10.00 – 22.00 WIB) tanpa batas sesi 1 jam.
• Pengunjung diperbolehkan keluar-masuk di tanggal terdaftar — wajib scan Keluar di pintu keluar dan scan Masuk saat kembali.
• Arus masuk dan kapasitas area diatur langsung di lokasi demi kenyamanan bersama.

3. PERATURAN ACARA
• Dilarang mengambil foto atau video di dalam area acara.
• Dilarang membawa makanan dan minuman dari luar.
• Fasilitas fitting room tidak tersedia selama acara berlangsung.
• Tas besar, koper, dan barang bawaan besar tidak diperkenankan masuk. Tersedia penitipan tas gratis dengan kartu nomor pengambilan.

4. KETENTUAN PEMBELIAN
• Seluruh pembelian bersifat final — tidak berlaku penukaran maupun pengembalian barang atau dana.
• Periksa kondisi dan pilihan barang dengan teliti sebelum membayar.

5. KETENTUAN UMUM
• Wajib mengikuti seluruh arahan petugas dan peraturan acara.
• Penyelenggara berhak mengatur alur masuk, kepadatan area, menolak e-pass tidak sah, serta mengubah S&K apabila diperlukan.`;

export function createDailyPassRulesSlides(maxDays = 2): RulesBriefingProps['slides'] {
  const days = Math.max(1, Math.min(14, Math.floor(Number(maxDays) || 2)));
  const defaults = createDefaultRulesBriefingProps().slides;
  return [
    {
      id: 'slide_entry',
      visualPreset: 'entry_qr',
      eyebrow: '01 · ENTRY & DATES',
      title: `1 QR · 1 PERSON\nMAX ${days} ${days === 1 ? 'DAY' : 'DAYS'} ACCESS`,
      subtitle: `Register once and choose up to ${days} event ${days === 1 ? 'date' : 'dates'}.`,
      points: [
        'Unique QR e-pass for 1 person only — non-transferable.',
        `Valid on your chosen event ${days === 1 ? 'date' : 'dates'} (max ${days} ${days === 1 ? 'day' : 'days'} per pass).`,
        'Re-entry allowed on your valid day — scan In & Out at the gate.'
      ],
      i18n: {
        id: {
          eyebrow: '01 · AKSES & TANGGAL',
          title: `1 QR · 1 ORANG\nMAKS ${days} HARI AKSES`,
          subtitle: `Daftar sekali dan pilih hingga ${days} tanggal kunjungan.`,
          points: [
            'E-pass QR khusus untuk 1 orang — tidak dapat dipindahtangankan.',
            `Berlaku pada tanggal pilihan Anda (maksimal ${days} hari per pass).`,
            'Bisa keluar-masuk di hari yang sama — wajib scan Masuk & Keluar.'
          ]
        }
      }
    },
    {
      id: 'slide_session',
      visualPreset: 'session_timer',
      eyebrow: '02 · OPEN ENTRY & RE-ENTRY',
      title: 'FLEXIBLE ENTRY\n10:00 – 22:00 WIB',
      subtitle: 'Shop at your own pace during operating hours.',
      points: [
        'Open daily 10:00 – 22:00 WIB — no fixed 1-hour time slot.',
        'Re-entry allowed on your registered date (scan Out when leaving).',
        'Entry flow is managed live on-site for comfort and crowd control.'
      ],
      i18n: {
        id: {
          eyebrow: '02 · AKSES FLEKSIBEL & RE-ENTRY',
          title: 'MASUK FLEKSIBEL\n10:00 – 22:00 WIB',
          subtitle: 'Belanja lebih leluasa sepanjang jam operasional.',
          points: [
            'Buka setiap hari 10.00 – 22.00 WIB — tanpa batasan sesi 1 jam.',
            'Bisa keluar-masuk di tanggal terdaftar (wajib scan Keluar saat pergi).',
            'Arus masuk diatur langsung di lokasi untuk kenyamanan bersama.'
          ]
        }
      }
    },
    defaults[2],
    defaults[3]
  ];
}

export function createDefaultRulesBriefingProps(): RulesBriefingProps {
  return {
    slides: [
      {
        id: 'slide_entry',
        visualPreset: 'entry_qr',
        eyebrow: '01 · ENTRY & SLOTS',
        title: '1 QR · 1 PERSON\nMAX 4 SLOTS A DAY',
        subtitle: 'Personal entry strictly follows your booked time slot.',
        points: [
          'Unique QR e-pass for 1 person only — non-transferable.',
          'Arrive at the entrance queue 30 minutes before your slot.',
          'Late arrival still enters inside your hour — no extra time.'
        ],
        i18n: {
          id: {
            eyebrow: '01 · AKSES & JADWAL',
            title: '1 QR · 1 ORANG\nMAKS 4 SLOT PER HARI',
            subtitle: 'Akses masuk berlaku ketat sesuai jadwal yang dipilih.',
            points: [
              'E-pass QR khusus untuk 1 orang — tidak dapat dipindahtangankan.',
              'Hadir di antrean masuk 30 menit sebelum jadwal kunjungan.',
              'Datang terlambat tetap bisa masuk di sisa waktu sesi Anda.'
            ]
          }
        }
      },
      {
        id: 'slide_session',
        visualPreset: 'session_timer',
        eyebrow: '02 · SHOPPING SESSION',
        title: '60-MINUTE\nTIMED SESSION',
        subtitle: 'Every slot runs on a strict 1-hour cycle.',
        points: [
          '45 minutes for shopping + 15 minutes for checkout.',
          'Complete payment and exit before your session ends.',
          'Sessions cannot be extended beyond the booked hour.'
        ],
        i18n: {
          id: {
            eyebrow: '02 · DURASI BERBELANJA',
            title: 'SESI BELANJA\nTEPAT 60 MENIT',
            subtitle: 'Setiap jadwal berjalan ketat selama 1 jam penuh.',
            points: [
              '45 menit waktu berbelanja + 15 menit proses pembayaran.',
              'Selesaikan transaksi dan keluar sebelum sesi berakhir.',
              'Waktu kunjungan tidak dapat diperpanjang.'
            ]
          }
        }
      },
      {
        id: 'slide_venue',
        visualPreset: 'venue_rules',
        eyebrow: '03 · HOUSE RULES',
        title: 'INSIDE THE\nEVENT AREA',
        subtitle: 'Help us keep the floor fast, smooth, and comfortable.',
        points: [
          'No photography or videography inside the venue.',
          'No outside food, beverages, or fitting rooms available.',
          'No large bags or luggage — free baggage deposit with claim card available.'
        ],
        i18n: {
          id: {
            eyebrow: '03 · PERATURAN ACARA',
            title: 'KETENTUAN DI\nDALAM AREA ACARA',
            subtitle: 'Bantu kami menjaga pengalaman belanja tetap nyaman.',
            points: [
              'Dilarang mengambil foto maupun video di dalam area acara.',
              'Tanpa makanan/minuman luar dan fasilitas fitting room.',
              'Tas besar & koper dilarang masuk — tersedia penitipan tas gratis.'
            ]
          }
        }
      },
      {
        id: 'slide_final',
        visualPreset: 'sales_final',
        eyebrow: '04 · PURCHASE POLICY',
        title: 'ALL SALES\nARE FINAL',
        subtitle: 'Please double-check every item before checkout.',
        points: [
          'No exchanges, returns, or refunds after payment.',
          'Follow all staff guidance for queueing and crowd flow.',
          'Organizer may refuse invalid or unauthorized e-passes.'
        ],
        i18n: {
          id: {
            eyebrow: '04 · KETENTUAN PEMBELIAN',
            title: 'SELURUH PEMBELIAN\nBERSIFAT FINAL',
            subtitle: 'Periksa kondisi dan ukuran barang sebelum membayar.',
            points: [
              'Tidak berlaku penukaran barang maupun pengembalian dana.',
              'Ikuti seluruh arahan petugas untuk kelancaran antrean.',
              'Penyelenggara berhak menolak e-pass yang tidak valid.'
            ]
          }
        }
      }
    ],
    nextButtonLabel: 'GOT IT, NEXT',
    agreeSlideLabel: 'SLIDE TO AGREE & CONTINUE',
    fullTermsLinkLabel: 'Read full Terms & Conditions',
    fullTermsTitle: 'TERMS & CONDITIONS',
    fullTermsBody: FF_FULL_TERMS_EN,
    editorPreviewSlide: 0,
    actionType: 'next_page',
    targetPageId: '',
    i18n: {
      id: {
        nextButtonLabel: 'PAHAM, LANJUT',
        agreeSlideLabel: 'GESER UNTUK SETUJU & LANJUT',
        fullTermsLinkLabel: 'Baca Syarat & Ketentuan lengkap',
        fullTermsTitle: 'SYARAT & KETENTUAN',
        fullTermsBody: FF_FULL_TERMS_ID
      }
    }
  };
}
