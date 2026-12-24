<template>
  <!-- Time Slot Picker Setup Sidebar (Unified 707 Studio Inspector Rail Tokens) -->
  <aside
    v-if="isOpen && widget"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-right editor-inspector-rail max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[82vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    data-name="Time Slot Picker Setup Sidebar"
  >
    <!-- Mobile Drag Handle -->
    <div class="sm:hidden w-10 h-1 bg-black/20 rounded-full mx-auto mt-2.5 mb-1 shrink-0 self-center" />

    <!-- Header -->
    <div class="flex items-center justify-between gap-2 px-[24px] pt-[18px] pb-[14px] shrink-0 w-full">
      <div class="flex items-center gap-2 min-w-0">
        <p class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] text-black whitespace-nowrap">
          {{ pick('Time Slot Picker', 'Jadwal Kunjungan') }}
        </p>
        <span class="text-[10.5px] font-medium px-1.5 py-0.5 rounded-full bg-black/5 text-neutral-600 shrink-0 whitespace-nowrap">
          {{ pick('Max {n}/day', 'Maks {n}/hari', { n: widget.props.maxSlotsPerDay ?? 4 }) }}
        </span>
      </div>
      <button
        type="button"
        @click="$emit('close')"
        class="editor-drawer-close apple-press shrink-0"
        :title="pick('Close', 'Tutup')"
        :aria-label="pick('Close', 'Tutup')"
      >
        <X class="w-[13.5px] h-[13.5px] stroke-[2]" />
      </button>
    </div>

    <div class="flex-1 overflow-y-auto w-full pb-[28px] no-scrollbar flex flex-col">
      <!-- 1. Headline & Subtitle (with EN/ID switcher when Bilingual enabled) -->
      <InspectorSection :title="pick('Headline & Subtitle', 'Judul & Subjudul')" :default-open="true">
        <div class="flex flex-col gap-[14px] px-[18px] py-[16px] w-full border-b border-[#f0f0f0]">
          <div v-if="isBilingualCampaign" class="flex items-center justify-between gap-2">
            <span class="font-707 text-[11px] font-medium text-neutral-500 uppercase">{{ pick('Copy Language', 'Bahasa Teks') }}</span>
            <div class="inline-flex rounded-[7px] bg-black/[0.05] p-[2px]">
              <button
                type="button"
                @click="copyLang = 'en'; editorStore.previewGuestLocale = 'en'"
                class="px-[10px] py-[3px] text-[11px] font-medium rounded-[5px] cursor-pointer transition-colors"
                :class="copyLang === 'en' ? 'bg-white text-black shadow-xs' : 'text-neutral-500'"
              >EN</button>
              <button
                type="button"
                @click="copyLang = 'id'; editorStore.previewGuestLocale = 'id'"
                class="px-[10px] py-[3px] text-[11px] font-medium rounded-[5px] cursor-pointer transition-colors"
                :class="copyLang === 'id' ? 'bg-white text-black shadow-xs' : 'text-neutral-500'"
              >ID</button>
            </div>
          </div>

          <div class="flex flex-col gap-[5px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
              {{ pick('Heading', 'Judul') }}
            </p>
            <input
              type="text"
              :value="copyLang === 'id' ? (widget.props.i18n?.id?.title || '') : (widget.props.title || '')"
              @input="updateLocalizedField('title', ($event.target as HTMLInputElement).value)"
              placeholder="SELECT ENTRY TIME SLOT"
              class="h-[36px] px-[12px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12.5px] font-707 text-black outline-none w-full"
            />
          </div>

          <div class="flex flex-col gap-[5px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
              {{ pick('Subtitle', 'Subjudul') }}
            </p>
            <textarea
              rows="2"
              :value="copyLang === 'id' ? (widget.props.i18n?.id?.subtitle || '') : (widget.props.subtitle || '')"
              @input="updateLocalizedField('subtitle', ($event.target as HTMLTextAreaElement).value)"
              placeholder="Choose your preferred event date and 1-hour entry session (max 4 slots/day)."
              class="px-[12px] py-[8px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] leading-[17px] font-707 text-black outline-none w-full resize-none"
            />
          </div>
        </div>
      </InspectorSection>

      <!-- 2. Schedule & Operating Hours -->
      <InspectorSection :title="pick('Event Dates & Hours', 'Tanggal & Jam Acara')" :default-open="true" :summary="`${widget.props.startHour ?? 10}:00–${widget.props.endHour ?? 22}:00`">
        <div class="flex flex-col gap-[14px] px-[18px] py-[16px] w-full border-b border-[#f0f0f0]">
          <!-- Synced Campaign Dates from Project Settings -->
          <div class="flex flex-col gap-[6px] p-[11px] rounded-[10px] bg-black/[0.03] border border-black/[0.08]">
            <div class="flex items-center justify-between gap-2">
              <span class="font-707 font-medium text-[10.5px] uppercase tracking-[0.05em] text-black/55">
                {{ pick('Campaign Dates', 'Tanggal Acara') }}
              </span>
              <span class="font-707 text-[10px] font-medium text-[#0D72CB]">
                {{ pick('Synced', 'Tersinkron') }}
              </span>
            </div>
            <p class="font-707 font-medium text-[12.5px] text-black leading-[17px]">
              {{ syncedCampaignDateLabel }}
            </p>
            <button
              type="button"
              @click="openProjectSettingsDates"
              class="self-start inline-flex items-center gap-[3px] font-707 text-[11px] font-medium text-black/65 hover:text-black underline underline-offset-2 bg-transparent border-0 p-0 cursor-pointer transition-colors"
            >
              <span>{{ pick('Edit dates in Project Settings', 'Ubah tanggal di Pengaturan Proyek') }}</span>
            </button>
          </div>

          <div class="grid grid-cols-3 gap-[8px]">
            <div class="flex flex-col gap-[5px]">
              <p class="font-707 font-medium text-[11px] text-black">{{ pick('Open (WIB)', 'Buka') }}</p>
              <div class="relative">
                <select
                  :value="widget.props.startHour ?? 10"
                  @change="updateProp('startHour', Number(($event.target as HTMLSelectElement).value))"
                  class="appearance-none w-full h-[34px] pl-[9px] pr-[24px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none cursor-pointer"
                >
                  <option v-for="h in 24" :key="h - 1" :value="h - 1">{{ String(h - 1).padStart(2, '0') }}:00</option>
                </select>
                <ChevronDown class="pointer-events-none absolute right-[7px] top-1/2 -translate-y-1/2 size-[13px] text-black/55 stroke-[2]" />
              </div>
            </div>
            <div class="flex flex-col gap-[5px]">
              <p class="font-707 font-medium text-[11px] text-black">{{ pick('Close (WIB)', 'Tutup') }}</p>
              <div class="relative">
                <select
                  :value="widget.props.endHour ?? 22"
                  @change="updateProp('endHour', Number(($event.target as HTMLSelectElement).value))"
                  class="appearance-none w-full h-[34px] pl-[9px] pr-[24px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none cursor-pointer"
                >
                  <option v-for="h in 24" :key="h" :value="h">{{ String(h).padStart(2, '0') }}:00</option>
                </select>
                <ChevronDown class="pointer-events-none absolute right-[7px] top-1/2 -translate-y-1/2 size-[13px] text-black/55 stroke-[2]" />
              </div>
            </div>
            <div class="flex flex-col gap-[5px]">
              <p class="font-707 font-medium text-[11px] text-black">{{ pick('Duration', 'Durasi') }}</p>
              <div class="relative">
                <select
                  :value="widget.props.slotDurationMinutes ?? 60"
                  @change="updateProp('slotDurationMinutes', Number(($event.target as HTMLSelectElement).value))"
                  class="appearance-none w-full h-[34px] pl-[9px] pr-[24px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none cursor-pointer"
                >
                  <option :value="30">30 min</option>
                  <option :value="45">45 min</option>
                  <option :value="60">60 min</option>
                  <option :value="90">90 min</option>
                  <option :value="120">120 min</option>
                </select>
                <ChevronDown class="pointer-events-none absolute right-[7px] top-1/2 -translate-y-1/2 size-[13px] text-black/55 stroke-[2]" />
              </div>
            </div>
          </div>
        </div>
      </InspectorSection>

      <!-- 3. Slot Capacity (Clean, slot-first — optional daily guest limit) -->
      <InspectorSection :title="pick('Slot Capacity', 'Kapasitas Slot')" :default-open="true">
        <div class="flex flex-col gap-[14px] px-[18px] py-[16px] w-full border-b border-[#f0f0f0]">
          <div class="flex items-center justify-between gap-2">
            <div class="flex flex-col">
              <span class="font-707 font-medium text-[12px] text-black">{{ pick('Limit Spots per Slot', 'Batasi Kapasitas per Slot') }}</span>
              <span class="font-707 text-[10.5px] text-neutral-500">{{ pick('Enforce atomic per-slot capacity', 'Kunci kapasitas per jam secara otomatis') }}</span>
            </div>
            <input
              type="checkbox"
              :checked="widget.props.limitPlaces !== false"
              @change="updateProp('limitPlaces', ($event.target as HTMLInputElement).checked)"
              class="size-[16px] accent-black cursor-pointer"
            />
          </div>

          <div
            v-if="widget.props.limitPlaces !== false"
            class="grid gap-[10px]"
            :class="isVipAccessEnabled ? 'grid-cols-2' : 'grid-cols-1'"
          >
            <div class="flex flex-col gap-[5px]">
              <p class="font-707 font-medium text-[11.5px] text-black">
                {{ isVipAccessEnabled ? pick('Public / Slot', 'Umum / Slot') : pick('Guests / Slot', 'Tamu / Slot') }}
              </p>
              <input
                type="number"
                min="1"
                max="5000"
                :value="widget.props.capacityPerSlot ?? 50"
                @input="updateProp('capacityPerSlot', Math.max(1, Number(($event.target as HTMLInputElement).value) || 1))"
                class="h-[34px] px-[10px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none w-full tabular-nums"
              />
            </div>

            <div v-if="isVipAccessEnabled" class="flex flex-col gap-[5px]">
              <p class="font-707 font-medium text-[11.5px] text-black truncate" :title="`${vipLineLabel} / Slot`">{{ vipLineLabel }} / Slot</p>
              <input
                type="number"
                min="1"
                max="5000"
                :value="widget.props.vipCapacityPerSlot ?? ''"
                @input="updateProp('vipCapacityPerSlot', ($event.target as HTMLInputElement).value.trim() === '' ? null : Math.max(1, Number(($event.target as HTMLInputElement).value) || 1))"
                :placeholder="pick('Same as Public', 'Sama dgn Umum')"
                class="h-[34px] px-[10px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none w-full tabular-nums"
              />
            </div>
          </div>

          <!-- Optional Per-Guest Daily Limit (Collapsed unless toggled ON) -->
          <div class="flex flex-col gap-[10px] pt-[10px] border-t border-black/[0.06]">
            <label class="flex items-center justify-between gap-2 cursor-pointer">
              <div class="flex flex-col min-w-0">
                <span class="font-707 font-medium text-[12px] text-black">{{ pick('Limit Slots per Guest / Day', 'Batasi Slot per Tamu / Hari') }}</span>
                <span class="font-707 text-[10.5px] text-neutral-500">{{ pick('Optional cap on how many hours 1 person can book per day', 'Opsional — batasi jumlah jam yg bisa dipesan 1 tamu/hari') }}</span>
              </div>
              <input
                type="checkbox"
                :checked="isDailyGuestLimitEnabled"
                @change="updateProp('limitSlotsPerDay', ($event.target as HTMLInputElement).checked)"
                class="size-[15px] accent-black cursor-pointer shrink-0"
              />
            </label>

            <div
              v-if="isDailyGuestLimitEnabled"
              class="grid gap-[10px]"
              :class="isVipAccessEnabled ? 'grid-cols-2' : 'grid-cols-1'"
            >
              <div class="flex flex-col gap-[5px]">
                <p class="font-707 font-medium text-[11.5px] text-black">
                  {{ isVipAccessEnabled ? pick('Public Max / Day', 'Maks Umum / Hari') : pick('Max Slots / Day', 'Maks Slot / Hari') }}
                </p>
                <input
                  type="number"
                  min="1"
                  max="24"
                  :value="widget.props.maxSlotsPerDay ?? 4"
                  @input="updateProp('maxSlotsPerDay', Math.max(1, Math.min(24, Number(($event.target as HTMLInputElement).value) || 1)))"
                  class="h-[34px] px-[10px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none w-full tabular-nums"
                />
              </div>

              <div v-if="isVipAccessEnabled" class="flex flex-col gap-[5px]">
                <p class="font-707 font-medium text-[11.5px] text-black truncate" :title="`${vipLineLabel} Max / Day`">{{ vipLineLabel }} {{ pick('Max / Day', 'Maks / Hari') }}</p>
                <input
                  type="number"
                  min="1"
                  max="24"
                  :value="widget.props.vipMaxSlotsPerDay ?? ''"
                  @input="updateProp('vipMaxSlotsPerDay', ($event.target as HTMLInputElement).value.trim() === '' ? null : Math.max(1, Math.min(24, Number(($event.target as HTMLInputElement).value) || 1)))"
                  :placeholder="String(widget.props.maxSlotsPerDay ?? 4)"
                  class="h-[34px] px-[10px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none w-full tabular-nums"
                />
              </div>
            </div>
          </div>

          <!-- Optional Auto-Release Unclaimed No-Show Spots (Collapsed unless toggled ON) -->
          <div v-if="widget.props.limitPlaces !== false" class="flex flex-col gap-[10px] pt-[10px] border-t border-black/[0.06]">
            <label class="flex items-center justify-between gap-2 cursor-pointer">
              <div class="flex flex-col min-w-0">
                <span class="font-707 font-medium text-[12px] text-black">{{ pick('Auto-Release No-Show Spots', 'Lepas Otomatis Kursi No-Show') }}</span>
                <span class="font-707 text-[10.5px] text-neutral-500">{{ pick('Reopen unclaimed spots after slot starts; late passes stay valid at the door', 'Buka ulang kursi yang belum check-in; pass telat tetap valid di pintu') }}</span>
              </div>
              <input
                type="checkbox"
                :checked="widget.props.autoReleaseNoShow === true"
                @change="updateProp('autoReleaseNoShow', ($event.target as HTMLInputElement).checked)"
                class="size-[15px] accent-black cursor-pointer shrink-0"
              />
            </label>

            <div v-if="widget.props.autoReleaseNoShow === true" class="grid grid-cols-2 gap-[10px]">
              <div class="flex flex-col gap-[5px]">
                <p class="font-707 font-medium text-[11.5px] text-black">{{ pick('Release After (min)', 'Lepas Setelah (mnt)') }}</p>
                <input
                  type="number"
                  min="5"
                  max="45"
                  :value="widget.props.noShowReleaseMinutes ?? 10"
                  @input="updateProp('noShowReleaseMinutes', Math.max(5, Math.min(45, Number(($event.target as HTMLInputElement).value) || 10)))"
                  class="h-[34px] px-[10px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none w-full tabular-nums"
                />
              </div>
              <div class="flex flex-col gap-[5px]">
                <p class="font-707 font-medium text-[11.5px] text-black">{{ pick('Latecomer Hold (%)', 'Buffer Telat (%)') }}</p>
                <input
                  type="number"
                  min="0"
                  max="80"
                  :value="widget.props.noShowLateBufferPercent ?? 0"
                  @input="updateProp('noShowLateBufferPercent', Math.max(0, Math.min(80, Number(($event.target as HTMLInputElement).value) || 0)))"
                  placeholder="0"
                  class="h-[34px] px-[10px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none w-full tabular-nums"
                />
              </div>
            </div>
          </div>

          <label class="flex items-center justify-between gap-2 cursor-pointer">
            <span class="font-707 text-[12px] text-black">{{ pick('Show remaining spots', 'Tampilkan sisa kuota') }}</span>
            <input
              type="checkbox"
              :checked="widget.props.showRemaining !== false"
              @change="updateProp('showRemaining', ($event.target as HTMLInputElement).checked)"
              class="size-[15px] accent-black cursor-pointer"
            />
          </label>

          <label class="flex items-center justify-between gap-2 cursor-pointer">
            <span class="font-707 text-[12px] text-black">{{ pick('Auto-disable past slots (WIB)', 'Nonaktifkan slot lewat (WIB)') }}</span>
            <input
              type="checkbox"
              :checked="widget.props.hidePastSlots !== false"
              @change="updateProp('hidePastSlots', ($event.target as HTMLInputElement).checked)"
              class="size-[15px] accent-black cursor-pointer"
            />
          </label>
        </div>
      </InspectorSection>

      <!-- 3.5. Full Slot Access Hint Modal -->
      <InspectorSection :title="pick('Full Slot Access Hint', 'Petunjuk Akses Slot Penuh')" :default-open="widget.props.fullSlotHintEnabled === true">
        <div class="flex flex-col gap-[12px] px-[18px] py-[16px] w-full border-b border-[#f0f0f0]">
          <label class="flex items-center justify-between gap-2 cursor-pointer">
            <div class="flex flex-col min-w-0">
              <span class="font-707 font-medium text-[12px] text-black">{{ pick('Show Access Hint When Full', 'Tampilkan Petunjuk Saat Penuh') }}</span>
              <span class="font-707 text-[10.5px] text-neutral-500">{{ pick('Adds a hint link & tapping full slots opens instructions', 'Tampilkan tautan petunjuk & ketuk slot penuh untuk info akses') }}</span>
            </div>
            <input
              type="checkbox"
              :checked="widget.props.fullSlotHintEnabled === true"
              @change="updateProp('fullSlotHintEnabled', ($event.target as HTMLInputElement).checked)"
              class="size-[16px] accent-black cursor-pointer shrink-0"
            />
          </label>

          <template v-if="widget.props.fullSlotHintEnabled === true">
            <div class="flex flex-col gap-[5px]">
              <p class="font-707 font-medium text-[11.5px] text-black">
                {{ pick('Hint Button Text', 'Teks Tombol Petunjuk') }}
                <span v-if="isBilingualCampaign" class="text-[10px] font-normal text-neutral-400">({{ copyLang.toUpperCase() }})</span>
              </p>
              <input
                type="text"
                :value="copyLang === 'id' ? (widget.props.i18n?.id?.fullSlotHintLabel || '') : (widget.props.fullSlotHintLabel || '')"
                @input="updateLocalizedField('fullSlotHintLabel', ($event.target as HTMLInputElement).value)"
                :placeholder="copyLang === 'id' ? 'Slot penuh? Lihat cara masuk' : 'Slot full? See how to access'"
                class="h-[34px] px-[10px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none w-full"
              />
            </div>

            <div class="flex flex-col gap-[5px]">
              <p class="font-707 font-medium text-[11.5px] text-black">
                {{ pick('Modal Title', 'Judul Modal') }}
                <span v-if="isBilingualCampaign" class="text-[10px] font-normal text-neutral-400">({{ copyLang.toUpperCase() }})</span>
              </p>
              <input
                type="text"
                :value="copyLang === 'id' ? (widget.props.i18n?.id?.fullSlotModalTitle || '') : (widget.props.fullSlotModalTitle || '')"
                @input="updateLocalizedField('fullSlotModalTitle', ($event.target as HTMLInputElement).value)"
                :placeholder="copyLang === 'id' ? 'CARA AKSES SLOT PENUH' : 'HOW TO ACCESS FULL SLOTS'"
                class="h-[34px] px-[10px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none w-full"
              />
            </div>

            <div class="flex flex-col gap-[5px]">
              <p class="font-707 font-medium text-[11.5px] text-black">
                {{ pick('Access Instructions', 'Instruksi Akses') }}
                <span v-if="isBilingualCampaign" class="text-[10px] font-normal text-neutral-400">({{ copyLang.toUpperCase() }})</span>
              </p>
              <textarea
                rows="4"
                :value="copyLang === 'id' ? (widget.props.i18n?.id?.fullSlotModalBody || '') : (widget.props.fullSlotModalBody || '')"
                @input="updateLocalizedField('fullSlotModalBody', ($event.target as HTMLTextAreaElement).value)"
                :placeholder="copyLang === 'id' ? '• Jelaskan cara masuk untuk slot penuh...' : '• Explain how guests can access full slots...'"
                class="px-[10px] py-[8px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none w-full resize-y leading-[1.45]"
              />
            </div>

            <div class="grid grid-cols-1 gap-[8px] pt-[2px]">
              <div class="flex flex-col gap-[5px]">
                <p class="font-707 font-medium text-[11.5px] text-black">
                  {{ pick('Action Button Label (Optional)', 'Label Tombol Aksi (Opsional)') }}
                  <span v-if="isBilingualCampaign" class="text-[10px] font-normal text-neutral-400">({{ copyLang.toUpperCase() }})</span>
                </p>
                <input
                  type="text"
                  :value="copyLang === 'id' ? (widget.props.i18n?.id?.fullSlotModalActionLabel || '') : (widget.props.fullSlotModalActionLabel || '')"
                  @input="updateLocalizedField('fullSlotModalActionLabel', ($event.target as HTMLInputElement).value)"
                  :placeholder="copyLang === 'id' ? 'Contoh: Info Akses Prioritas' : 'e.g. Priority Access Info'"
                  class="h-[34px] px-[10px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none w-full"
                />
              </div>

              <div class="flex flex-col gap-[5px]">
                <p class="font-707 font-medium text-[11.5px] text-black">{{ pick('External Link URL (Optional)', 'Tautan Eksternal (Opsional)') }}</p>
                <input
                  type="url"
                  :value="widget.props.fullSlotModalActionUrl || ''"
                  @input="updateProp('fullSlotModalActionUrl', ($event.target as HTMLInputElement).value.trim())"
                  placeholder="https://..."
                  class="h-[34px] px-[10px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none w-full"
                />
              </div>
            </div>
          </template>
        </div>
      </InspectorSection>

      <!-- 4. Button Action & Destination -->
      <InspectorSection :title="pick('Button Action', 'Aksi Tombol')" :default-open="true">
        <div class="flex flex-col gap-[12px] px-[18px] py-[16px] w-full border-b border-[#f0f0f0]">
          <div class="flex flex-col gap-[5px]">
            <p class="font-707 font-medium text-[11.5px] text-black">{{ pick('Go To Page After Confirm', 'Halaman Tujuan Setelah Konfirmasi') }}</p>
            <div class="relative">
              <select
                :value="widget.props.targetPageId || ''"
                @change="updateProp('targetPageId', ($event.target as HTMLSelectElement).value)"
                class="appearance-none w-full h-[34px] pl-[10px] pr-[28px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none cursor-pointer"
              >
                <option value="">{{ pick('Next Page in Funnel (Auto)', 'Halaman Berikutnya (Otomatis)') }}</option>
                <option v-for="(p, pIdx) in editorStore.pages" :key="p.id" :value="p.id">
                  Page {{ pIdx + 1 }}: {{ p.page_name || p.title || 'Untitled' }}
                </option>
              </select>
              <ChevronDown class="pointer-events-none absolute right-[9px] top-1/2 -translate-y-1/2 size-[13.5px] text-black/55 stroke-[2]" />
            </div>
          </div>
        </div>
      </InspectorSection>

      <!-- 5. Close Specific Slots Manually -->
      <InspectorSection v-if="previewDates.length > 0" :title="pick('Close Specific Slots', 'Tutup Slot Tertentu')" :default-open="false">
        <div class="flex flex-col gap-[10px] px-[18px] py-[14px] w-full">
          <div class="relative w-full">
            <select
              v-model="overrideDate"
              class="appearance-none w-full h-[34px] pl-[10px] pr-[28px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none cursor-pointer"
            >
              <option v-for="d in previewDates" :key="d" :value="d">{{ formatIsoDateShort(d) }}</option>
            </select>
            <ChevronDown class="pointer-events-none absolute right-[9px] top-1/2 -translate-y-1/2 size-[13.5px] text-black/55 stroke-[2]" />
          </div>

          <div class="grid grid-cols-2 gap-[6px]">
            <button
              v-for="s in slotsForOverrideDate"
              :key="s.optionId"
              type="button"
              @click="toggleClosedSlot(s.optionId)"
              class="px-[8px] py-[6px] rounded-[6px] border text-[11px] font-707 tabular-nums cursor-pointer transition-colors flex items-center justify-between"
              :class="isSlotClosed(s.optionId)
                ? 'bg-red-50 border-red-300 text-red-700 line-through'
                : 'bg-white border-black/15 text-black hover:border-black'"
            >
              <span>{{ s.label }}</span>
              <span class="text-[9.5px] uppercase">{{ isSlotClosed(s.optionId) ? 'OFF' : 'ON' }}</span>
            </button>
          </div>
        </div>
      </InspectorSection>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { X, ChevronDown } from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import InspectorSection from './InspectorSection.vue';
import { generateTimeSlotsForWidget, formatIsoDateShort, resolveCampaignDatesFromEventConfig } from '../../../server/src/timeSlotHelpers.ts';
import { extractCampaignVipConfig } from '../../utils/vipAccess.ts';

defineProps<{ isOpen: boolean }>();
defineEmits<{ (e: 'close'): void }>();

const editorStore = useEditorStore();
const { pick } = useI18n();

const widget = computed(() => {
  const sel = editorStore.selectedWidget;
  return sel?.type === 'TimeSlotPicker' ? sel : null;
});

const isBilingualCampaign = computed(() =>
  Boolean((editorStore.currentPage?.page_settings as any)?.bilingualEnabled || (editorStore.pages[0]?.page_settings as any)?.bilingualEnabled)
);
const vipCfg = computed(() => extractCampaignVipConfig(editorStore.pages));
const isVipAccessEnabled = computed(() => vipCfg.value.enabled);
const vipLineLabel = computed(() => vipCfg.value.vipLabel || 'VIP');
const isDailyGuestLimitEnabled = computed(() => {
  if (!widget.value) return false;
  if (typeof widget.value.props?.limitSlotsPerDay === 'boolean') return widget.value.props.limitSlotsPerDay;
  return Number(widget.value.props?.maxSlotsPerDay) > 0;
});
const copyLang = ref<'en' | 'id'>('en');

const campaignEventConfig = computed(() =>
  editorStore.pages[0]?.page_settings?.eventConfig || editorStore.currentPage?.page_settings?.eventConfig || null
);

const syncedCampaignDates = computed(() =>
  resolveCampaignDatesFromEventConfig(campaignEventConfig.value)
);

const syncedCampaignDateLabel = computed(() => {
  const dates = syncedCampaignDates.value;
  if (!dates) {
    return pick('Not set in Project Settings yet', 'Belum diatur di Pengaturan Proyek');
  }
  const locale = copyLang.value === 'id' ? 'id' : 'en';
  if (dates.startDate === dates.endDate) {
    return formatIsoDateShort(dates.startDate, locale);
  }
  return `${formatIsoDateShort(dates.startDate, locale)} – ${formatIsoDateShort(dates.endDate, locale)}`;
});

function openProjectSettingsDates() {
  editorStore.isProjectSettingsOpen = true;
}

function updateProp(key: string, value: any) {
  if (!widget.value) return;
  editorStore.updateWidgetProps(widget.value.id, { [key]: value });
}

function updateLocalizedField(
  field: 'title' | 'subtitle' | 'fullSlotHintLabel' | 'fullSlotModalTitle' | 'fullSlotModalBody' | 'fullSlotModalActionLabel',
  value: string
) {
  if (!widget.value) return;
  if (copyLang.value === 'id') {
    const prevI18n = widget.value.props.i18n || {};
    editorStore.updateWidgetProps(widget.value.id, {
      i18n: {
        ...prevI18n,
        id: { ...(prevI18n.id || {}), [field]: value }
      }
    });
  } else {
    editorStore.updateWidgetProps(widget.value.id, { [field]: value });
  }
}

const allSlots = computed(() => widget.value ? generateTimeSlotsForWidget(widget.value.props, campaignEventConfig.value) : []);
const previewDates = computed(() => Array.from(new Set(allSlots.value.map(s => s.dateIso))));
const overrideDate = ref('');
watch(previewDates, (dates) => {
  if (dates.length && !dates.includes(overrideDate.value)) overrideDate.value = dates[0];
}, { immediate: true });

const slotsForOverrideDate = computed(() => allSlots.value.filter(s => s.dateIso === overrideDate.value));

function isSlotClosed(optionId: string): boolean {
  return Array.isArray(widget.value?.props?.closedSlots) && widget.value!.props.closedSlots.includes(optionId);
}

function toggleClosedSlot(optionId: string) {
  if (!widget.value) return;
  const current: string[] = Array.isArray(widget.value.props.closedSlots) ? [...widget.value.props.closedSlots] : [];
  const next = current.includes(optionId) ? current.filter(id => id !== optionId) : [...current, optionId];
  updateProp('closedSlots', next);
}
</script>
