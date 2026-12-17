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
