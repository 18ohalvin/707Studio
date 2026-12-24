import type { TimeSlotPickerProps } from '../types/editor.ts';
import { getTodayIsoInTz } from '../../server/src/timeSlotHelpers.ts';

function addDaysIso(baseIso: string, delta: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(baseIso);
  if (!m) return baseIso;
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  dt.setUTCDate(dt.getUTCDate() + delta);
  const y = dt.getUTCFullYear();
  const mo = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${mo}-${d}`;
}

export function createDefaultTimeSlotPickerProps(): TimeSlotPickerProps {
  const today = getTodayIsoInTz(new Date(), 'Asia/Jakarta');
  return {
    title: 'SELECT ENTRY TIME SLOT',
    subtitle: 'Choose your preferred event date and 1-hour entry session (max 4 slots/day).',
    titleTypographyStyle: 'heading-3',
    startDate: today,
    endDate: addDaysIso(today, 3),
    startHour: 10,
    endHour: 22,
    slotDurationMinutes: 60,
    limitPlaces: true,
    capacityPerSlot: 50,
    vipCapacityPerSlot: null,
    limitSlotsPerDay: false,
    maxSlotsPerDay: 4,
    autoReleaseNoShow: false,
    noShowReleaseMinutes: 10,
    noShowLateBufferPercent: 0,
    minSelections: 1,
    required: true,
    showRemaining: true,
    hidePastSlots: true,
    waitlistEnabled: false,
    closedDates: [],
    closedSlots: [],
    slotCapacityOverrides: {},
    fullSlotHintEnabled: false,
    fullSlotHintLabel: 'Slot full? See how to access',
    fullSlotModalTitle: 'HOW TO ACCESS FULL SLOTS',
    fullSlotModalBody:
      '• Online slots for this hour have reached full capacity.\n• Priority access or walk-in entry may still be available at the venue entrance.\n• Please check with our booth staff on-site or choose another open time slot.',
    fullSlotModalActionLabel: '',
    fullSlotModalActionUrl: '',
    i18n: {
      id: {
        title: 'PILIH JADWAL KUNJUNGAN',
        subtitle: 'Pilih tanggal dan sesi kunjungan 1 jam yang diinginkan (maksimal 4 slot/hari).',
        fullSlotHintLabel: 'Slot penuh? Lihat cara masuk',
        fullSlotModalTitle: 'CARA AKSES SLOT PENUH',
        fullSlotModalBody:
          '• Kuota online untuk sesi jam ini sudah penuh.\n• Akses prioritas atau walk-in mungkin masih tersedia di pintu masuk acara.\n• Silakan hubungi petugas kami di lokasi atau pilih sesi jam lain yang masih tersedia.',
        fullSlotModalActionLabel: ''
      }
    }
  };
}
