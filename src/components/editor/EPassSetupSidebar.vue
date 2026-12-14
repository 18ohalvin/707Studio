<template>
  <!-- Guest E-Pass Setup Sidebar Menu (Figma Node 222:4188) -->
  <aside 
    v-if="isOpen && currentWidget"
    ref="sidebarRef"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-right editor-inspector-rail max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[82vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    data-node-id="222:4188"
    data-name="Guest E-Pass Setup Sidebar"
  >
    <!-- Mobile Sheet Drag Handle Pill -->
    <div class="sm:hidden w-10 h-1 bg-black/20 rounded-full mx-auto mt-2.5 mb-1 shrink-0 self-center" />

    <!-- Compact Pixelmator Single-Row Header -->
    <div class="flex items-center justify-between gap-2 px-[18px] pt-[14px] pb-[11px] shrink-0 w-full border-b-[0.5px] border-[#f0f0f0]">
      <div class="flex items-center gap-2 min-w-0">
        <component :is="isLiveQueueMode ? Users : Ticket" class="size-[14.5px] text-black shrink-0 opacity-75" />
        <p class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] text-black whitespace-nowrap">
          {{ isLiveQueueMode ? pick('Queue Pass', 'Nomor Antrean') : pick('QR Pass', 'Tiket QR') }}
        </p>
      </div>
      <button
        type="button"
        @click="$emit('close')"
        class="editor-drawer-close apple-press"
        :title="pick('Close', 'Tutup')"
        :aria-label="pick('Close', 'Tutup')"
      >
        <X class="w-[13.5px] h-[13.5px] stroke-[2]" />
      </button>
    </div>

    <!-- Single Scrollable Apple Disclosure Body (Zero Tabs) -->
    <div class="flex-1 overflow-y-auto w-full pb-[24px] no-scrollbar flex flex-col">
      <!-- 0. Live Queue Status Naming & Live Phase Preview (LiveQueuePass Only) -->
      <InspectorSection
        v-if="isLiveQueueMode"
        :title="pick('Status Labels', 'Label Status')"
        :default-open="true"
        :summary="activeQueueStatusPhaseLabel"
      >
        <div class="flex flex-col gap-[14px] p-[20px] w-full">
          <!-- Queue Style Toggle: Explore Freely vs Stay in Line -->
          <div class="flex flex-col gap-[6px] w-full">
            <div class="flex items-center gap-1.5">
              <span class="font-sans font-medium text-[11.5px] text-neutral-600">
                {{ pick('Queue Style', 'Gaya Antrean') }}
              </span>
              <InfoHint :text="pick('Choose whether guests can roam around while waiting, or must remain in the physical queue line.', 'Pilih apakah tamu boleh jalan-jalan saat menunggu, atau harus tetap di barisan antrean.')" />
            </div>
            <div class="grid grid-cols-2 gap-[4px] p-[3px] rounded-[9px] bg-black/[0.045] border border-black/[0.05]">
              <button
                type="button"
                @click="queueStyle = 'explore'"
                class="h-[30px] rounded-[7px] font-sans text-[11.5px] font-medium transition-all cursor-pointer flex items-center justify-center"
                :class="queueStyle === 'explore'
                  ? 'bg-white text-black shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                  : 'text-neutral-500 hover:text-black'"
              >
                {{ pick('Explore Freely', 'Bebas Keliling') }}
              </button>
              <button
                type="button"
                @click="queueStyle = 'stay_in_line'"
                class="h-[30px] rounded-[7px] font-sans text-[11.5px] font-medium transition-all cursor-pointer flex items-center justify-center"
                :class="queueStyle === 'stay_in_line'
                  ? 'bg-white text-black shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                  : 'text-neutral-500 hover:text-black'"
              >
                {{ pick('Stay in Line', 'Tetap di Antrean') }}
              </button>
            </div>
          </div>

          <!-- 4-State Segmented Switcher (Instantly Previews Each Phase Live on Canvas) -->
          <div class="grid grid-cols-4 gap-[4px] p-[3px] rounded-[9px] bg-black/[0.045] border border-black/[0.05]">
            <button
              v-for="phase in QUEUE_STATUS_PHASES"
              :key="phase.key"
              type="button"
              @click="selectQueueStatusPhase(phase.key)"
              class="h-[30px] rounded-[7px] font-sans text-[11px] font-medium transition-all cursor-pointer flex items-center justify-center"
              :class="activeQueueStatusPhase === phase.key
                ? 'bg-white text-black shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                : 'text-neutral-500 hover:text-black'"
            >
              {{ pick(phase.enLabel, phase.idLabel) }}
            </button>
          </div>

          <!-- Active Phase Naming Inputs (Headline + Subtext Only — Live Syncs to Preview) -->
          <div class="flex flex-col gap-[12px] w-full">
            <div class="flex flex-col gap-[5px] w-full">
              <div class="flex items-center justify-between">
                <label class="font-sans font-medium text-[11.5px] text-neutral-600">
                  {{ pick('Headline', 'Judul Status') }}
                </label>
                <button
                  v-if="hasCustomCopyForActivePhase"
                  type="button"
                  @click="resetActiveQueueStatusCopy"
                  class="text-[11px] font-medium text-[#0D72CB] hover:opacity-75 cursor-pointer bg-transparent border-0 p-0"
                >
                  {{ pick('Reset', 'Reset') }}
                </button>
              </div>
              <div class="relative min-h-[36px] px-[12px] py-[7px] rounded-[8px] border border-black/15 focus-within:border-black bg-white transition-colors">
                <AutoGrowTextarea
                  :model-value="activeQueuePhaseHeadline"
                  @focus="syncQueuePreviewToPhase(activeQueueStatusPhase)"
                  @update:model-value="updateQueueStatusCopyField('headline', $event)"
                  :placeholder="activeQueuePhaseDefaults.headline"
                  input-class="pr-[30px] text-[12.5px] leading-[19px] font-707 uppercase text-black placeholder:text-neutral-400"
                />
                <AiRefineButton
                  :text="activeQueuePhaseHeadline"
                  field-role="queue status headline"
                  widget-type="LiveQueuePass"
                  :sibling-context="activeQueuePhaseSubtext"
                  :multiline="true"
                  @apply="updateQueueStatusCopyField('headline', $event)"
                />
              </div>
            </div>

            <div class="flex flex-col gap-[5px] w-full">
              <label class="font-sans font-medium text-[11.5px] text-neutral-600">
                {{ pick('Subtext', 'Subteks') }}
              </label>
              <div class="relative min-h-[36px] px-[12px] py-[7px] rounded-[8px] border border-black/15 focus-within:border-black bg-white transition-colors">
                <AutoGrowTextarea
                  :model-value="activeQueuePhaseSubtext"
                  @focus="syncQueuePreviewToPhase(activeQueueStatusPhase)"
                  @update:model-value="updateQueueStatusCopyField('subtext', $event)"
                  :placeholder="activeQueuePhaseDefaults.subtext"
                  input-class="pr-[30px] text-[12.5px] leading-[19px] font-sans text-black placeholder:text-neutral-400"
                />
                <AiRefineButton
                  :text="activeQueuePhaseSubtext"
                  field-role="queue status subtext"
                  widget-type="LiveQueuePass"
                  :sibling-context="activeQueuePhaseHeadline"
                  :multiline="true"
                  @apply="updateQueueStatusCopyField('subtext', $event)"
                />
              </div>
            </div>
          </div>

          <p class="font-sans text-[11px] leading-[15px] text-neutral-400">
            {{ pick('Switch states above to customize each label and preview it live on the canvas.', 'Pilih status di atas untuk ubah label dan lihat preview langsung di kanvas.') }}
          </p>
        </div>
      </InspectorSection>

      <!-- 1. Pass Details (Open by default for standard E-Pass; collapsed for Live Queue Pass so Status Labels lead) -->
      <InspectorSection :title="pick('Pass Details', 'Detail Tiket')" :default-open="!isLiveQueueMode">
      <!-- PDF ticket design (Ticket page) -->
      <div class="content-stretch flex flex-col gap-[12px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <div class="flex items-center gap-1.5">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">{{ pick('PDF Ticket', 'Tiket PDF') }}</p>
          <InfoHint :text="pick('Customize the downloadable PDF ticket linked to this pass.', 'Atur tampilan tiket PDF yang bisa diunduh tamu dari halaman ini.')" />
        </div>
        <button
          type="button"
          @click="openTicketDesign"
          class="apple-glass-btn-dark w-full h-[38px] rounded-[8px] flex items-center justify-between px-3.5 font-707 font-medium text-[12px] cursor-pointer transition-all shadow-sm"
        >
          <span>{{ editorStore.ticketPageIndex >= 0 ? pick('Edit PDF Ticket', 'Edit Tiket PDF') : pick('Create PDF Ticket', 'Buat Tiket PDF') }}</span>
          <ChevronRight class="w-3.5 h-3.5" />
        </button>
      </div>

      <!-- Pass Headline & Event Venue Setup -->
      <div class="content-stretch flex flex-col gap-[16px] items-start p-[24px] shrink-0 w-full">
        <!-- Headline (Standard E-Pass Only — Live Queue Pass uses Status Labels section above) -->
        <div v-if="!isLiveQueueMode" class="flex flex-col gap-[6px] w-full">
          <p class="font-707 font-medium text-[12px] leading-[16px] text-neutral-700">
            {{ pick('Heading', 'Judul') }}
          </p>
          <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex min-h-[68px] p-[10px] rounded-[8px] w-full bg-white transition-colors">
            <textarea 
              v-model="heading"
              rows="3"
              :placeholder="passMode === 'queue' ? pick('SUCCESS.\nYOU ARE IN QUEUE.', 'BERHASIL.\nKAMU MASUK ANTREAN.') : pick('SUCCESS.\nYOUR PASS HAS\nBEEN SENT.', 'BERHASIL.\nTIKET KAMU\nSUDAH DIKIRIM.')"
              class="w-full pr-[30px] text-[12px] font-707 text-black focus:outline-none placeholder:text-neutral-400 uppercase tracking-tight resize-y leading-[18px]"
            />
            <AiRefineButton
              :text="heading"
              field-role="pass heading"
              :widget-type="passMode === 'queue' ? 'LiveQueuePass' : 'GuestEPass'"
              :multiline="true"
              @apply="heading = $event"
            />
          </div>
        </div>

        <!-- Event Venue -->
        <div class="flex flex-col gap-[6px] w-full">
          <p class="font-707 font-medium text-[12px] leading-[16px] text-neutral-700">
            {{ pick('Venue', 'Lokasi Acara') }}
          </p>
          <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
            <input 
              v-model="venue"
              :placeholder="pick('e.g. PLAZA SENAYAN 4th FLOOR', 'mis. PLAZA SENAYAN LANTAI 4')"
              class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 uppercase tracking-tight"
            />
            <AiRefineButton
              :text="venue"
              field-role="event venue"
              :widget-type="passMode === 'queue' ? 'LiveQueuePass' : 'GuestEPass'"
              :sibling-context="eventDate"
              @apply="venue = $event"
            />
          </div>
        </div>

        <!-- Event Date / Access Valid For -->
        <div class="flex flex-col gap-[6px] w-full">
          <p class="font-707 font-medium text-[12px] leading-[16px] text-neutral-700">
            {{ pick('Event Date', 'Tanggal Acara') }}
          </p>
          <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
            <input 
              v-model="eventDate"
              :placeholder="pick('e.g. 24 October 2026', 'mis. 24 Oktober 2026')"
              class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 uppercase tracking-tight"
            />
            <AiRefineButton
              :text="eventDate"
              field-role="event date"
              :widget-type="passMode === 'queue' ? 'LiveQueuePass' : 'GuestEPass'"
              :sibling-context="venue"
              @apply="eventDate = $event"
            />
          </div>
        </div>

        <!-- VIP Access Experience Toggle (Replaces Static Public/VIP Preset) -->
        <div class="flex flex-col gap-[10px] w-full pt-2.5 border-t border-[#f0f0f0]">
          <div class="flex items-start justify-between gap-3 w-full">
            <div class="flex flex-col gap-[2px] min-w-0">
              <div class="flex items-center gap-1.5">
                <p class="font-707 font-medium text-[12.5px] leading-[16px] text-black">
                  {{ pick('VIP Access', 'Akses VIP') }}
                </p>
                <InfoHint :text="pick('Enable a private VIP invite link and VIP pass tier alongside your public flow. Public guests still get a Public pass.', 'Aktifkan tautan khusus VIP dan tier tiket VIP berdampingan dengan alur publik. Tamu publik tetap mendapat tiket Umum.')" />
              </div>
              <p class="font-sans text-[11px] leading-[15px] text-neutral-500">
                {{ vipAccessEnabled
                  ? pick('Private VIP link active alongside public sign-ups.', 'Tautan VIP privat aktif berdampingan dengan pendaftaran umum.')
                  : pick('Public only. Turn on for a private VIP invite link & flow.', 'Khusus publik. Aktifkan untuk tautan & alur khusus VIP.') }}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="vipAccessEnabled"
              @click="toggleVipAccess"
              class="apple-glass-switch h-[22px] w-[40px] shrink-0 mt-0.5 focus:outline-none cursor-pointer"
              :class="{ 'is-on': vipAccessEnabled }"
              :title="pick('Toggle VIP Access', 'Aktifkan/matikan Akses VIP')"
            >
              <span
                aria-hidden="true"
                class="apple-glass-switch-thumb h-[17px] w-[17px]"
                :class="vipAccessEnabled ? 'translate-x-[18px]' : 'translate-x-0'"
              />
            </button>
          </div>

          <Transition
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="transform opacity-0 -translate-y-1.5"
            enter-to-class="transform opacity-100 translate-y-0"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="transform opacity-100 translate-y-0"
            leave-to-class="transform opacity-0 -translate-y-1.5"
          >
            <div v-if="vipAccessEnabled" class="flex flex-col gap-[12px] p-3 rounded-[10px] bg-black/[0.025] border border-black/[0.07] w-full">
              <!-- Canvas Preview Badge Selector -->
              <div class="flex items-center justify-between gap-2 w-full">
                <span class="font-sans text-[11px] font-medium text-neutral-600">
                  {{ pick('Preview Badge', 'Pratinjau Label') }}
                </span>
                <div class="grid grid-cols-2 gap-1 p-0.5 rounded-[7px] bg-black/[0.05] w-[132px]">
                  <button
                    type="button"
                    @click="vipPreviewTier = 'Public'"
                    class="h-[24px] rounded-[5px] text-[11px] font-medium transition-all cursor-pointer"
                    :class="vipPreviewTier === 'Public' ? 'bg-white text-black shadow-xs' : 'text-neutral-500 hover:text-black'"
                  >
                    {{ pick('Public', 'Umum') }}
                  </button>
                  <button
                    type="button"
                    @click="vipPreviewTier = 'VIP'"
                    class="h-[24px] rounded-[5px] text-[11px] font-medium transition-all cursor-pointer"
                    :class="vipPreviewTier === 'VIP' ? 'bg-white text-[#0D72CB] shadow-xs' : 'text-neutral-500 hover:text-black'"
                  >
                    VIP
                  </button>
                </div>
              </div>

              <!-- Optional Custom VIP Cover Page -->
              <div class="flex items-start justify-between gap-2.5 pt-2.5 border-t border-black/[0.06] w-full">
                <div class="flex flex-col gap-[2px] min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="font-sans font-medium text-[12px] leading-[16px] text-black">
                      {{ pick('Custom VIP Cover', 'Halaman Cover VIP') }}
                    </span>
                    <button
                      v-if="hasVipCoverPage"
                      type="button"
                      @click="focusVipPage('cover')"
                      class="text-[10.5px] font-medium text-[#0D72CB] hover:underline cursor-pointer bg-transparent border-0 p-0"
                    >
                      {{ pick('Edit →', 'Edit →') }}
                    </button>
                  </div>
                  <span class="font-sans text-[10.5px] leading-[14px] text-neutral-500">
                    {{ pick('Dedicated welcome screen for VIP invite link.', 'Halaman sambutan khusus untuk tamu tautan VIP.') }}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="hasVipCoverPage"
                  @click="toggleVipCoverPage"
                  class="apple-glass-switch h-[20px] w-[36px] shrink-0 mt-0.5 focus:outline-none cursor-pointer"
                  :class="{ 'is-on': hasVipCoverPage }"
                >
                  <span
                    aria-hidden="true"
                    class="apple-glass-switch-thumb h-[15px] w-[15px]"
                    :class="hasVipCoverPage ? 'translate-x-[16px]' : 'translate-x-0'"
                  />
                </button>
              </div>

              <!-- Optional Custom VIP Registration Form Page -->
              <div class="flex items-start justify-between gap-2.5 pt-2.5 border-t border-black/[0.06] w-full">
                <div class="flex flex-col gap-[2px] min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="font-sans font-medium text-[12px] leading-[16px] text-black">
                      {{ pick('Custom VIP Form', 'Formulir Khusus VIP') }}
                    </span>
                    <button
                      v-if="hasVipFormPage"
                      type="button"
                      @click="focusVipPage('form')"
                      class="text-[10.5px] font-medium text-[#0D72CB] hover:underline cursor-pointer bg-transparent border-0 p-0"
                    >
                      {{ pick('Edit →', 'Edit →') }}
                    </button>
                  </div>
                  <span class="font-sans text-[10.5px] leading-[14px] text-neutral-500">
                    {{ pick('Separate registration form shown only to VIPs.', 'Formulir pendaftaran khusus hanya untuk tamu VIP.') }}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="hasVipFormPage"
                  @click="toggleVipFormPage"
                  class="apple-glass-switch h-[20px] w-[36px] shrink-0 mt-0.5 focus:outline-none cursor-pointer"
                  :class="{ 'is-on': hasVipFormPage }"
                >
                  <span
                    aria-hidden="true"
                    class="apple-glass-switch-thumb h-[15px] w-[15px]"
                    :class="hasVipFormPage ? 'translate-x-[16px]' : 'translate-x-0'"
                  />
                </button>
              </div>

              <!-- Quick Private VIP Link Controls -->
              <div v-if="studioVipUrl" class="flex items-center gap-1.5 pt-2.5 border-t border-black/[0.06] w-full">
                <button
                  type="button"
                  @click="copyStudioVipUrl"
                  class="apple-glass-btn flex-1 h-[32px] px-2.5 rounded-[8px] text-[11.5px] font-medium text-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check v-if="copiedVipLink" class="size-3.5 text-[#0D72CB] stroke-[2.2]" />
                  <Copy v-else class="size-3.5 text-[#0D72CB]" />
                  <span>{{ copiedVipLink ? pick('VIP Link Copied', 'Tautan VIP Disalin') : pick('Copy VIP Link', 'Salin Tautan VIP') }}</span>
                </button>
                <button
                  type="button"
                  @click="regenerateStudioVipToken"
                  class="apple-glass-btn size-[32px] rounded-[8px] flex items-center justify-center text-neutral-600 hover:text-black cursor-pointer shrink-0"
                  :title="pick('Generate new VIP link (invalidates old link)', 'Buat tautan VIP baru (tautan lama nonaktif)')"
                >
                  <RefreshCw class="size-3.5" />
                </button>
              </div>
              <p class="font-sans text-[10.5px] leading-[14.5px] text-neutral-500">
                {{ pick('Also available in Campaign Hub as Copy VIP Link once published. Public guests never see VIP pages.', 'Juga tersedia di Campaign Hub sebagai Salin Tautan VIP setelah tayang. Tamu publik tidak melihat halaman VIP.') }}
              </p>
            </div>
          </Transition>
        </div>

        <!-- Dynamic Info Notice -->
        <div class="bg-neutral-50 border border-neutral-200 p-3 rounded-[8px] w-full flex items-start gap-2">
          <div class="size-1.5 rounded-full bg-neutral-400 mt-1.5 shrink-0" />
          <p class="font-707 text-[11px] leading-[16px] text-neutral-600">
            {{ pick('Guest name, email, and Access ID are filled in automatically when they register.', 'Nama tamu, email, dan Access ID otomatis terisi saat mereka mendaftar.') }}
          </p>
        </div>
      </div>
      </InspectorSection>

      <!-- 2. Display & Brand / Queue -->
      <InspectorSection :title="isLiveQueueMode ? pick('Queue & Logo', 'Antrean & Logo') : pick('Banner, Logo & QR', 'Banner, Logo & QR')" :summary="displaySectionSummary">
      <!-- Section -1: Landscape Banner Cover Toggle + Media Controls (Standard E-Pass Only) -->
      <div v-if="!isLiveQueueMode" class="content-stretch flex flex-col gap-[12px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <div class="flex items-center justify-between w-full gap-3">
          <div class="flex flex-col min-w-0">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Banner Image', 'Banner Gambar') }}
            </p>
            <p class="font-707 text-[10.5px] leading-[14px] text-neutral-500 mt-[2px]">
              {{ pick('Landscape cover visual shown above the headline', 'Visual cover lanskap yang tampil di atas judul') }}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="showHeaderBanner"
            @click="toggleHeaderBanner"
            class="apple-glass-switch h-[22px] w-[40px] shrink-0 focus:outline-none cursor-pointer"
            :class="{ 'is-on': showHeaderBanner }"
            :title="pick('Toggle banner cover', 'Aktifkan/matikan banner cover')"
          >
            <span
              aria-hidden="true"
              class="apple-glass-switch-thumb h-[17px] w-[17px]"
              :class="showHeaderBanner ? 'translate-x-[18px]' : 'translate-x-0'"
            />
          </button>
        </div>

        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="transform opacity-0 -translate-y-1.5"
          enter-to-class="transform opacity-100 translate-y-0"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="transform opacity-100 translate-y-0"
          leave-to-class="transform opacity-0 -translate-y-1.5"
        >
          <div v-if="showHeaderBanner" class="flex flex-col gap-[8px] w-full">
            <div
              v-if="effectiveBannerUrl"
              class="relative w-full h-[92px] rounded-[8px] overflow-hidden border border-black/10 bg-neutral-100"
            >
              <img
                :src="sizedUrl(effectiveBannerUrl, 640)"
                :alt="pick('Summary banner preview', 'Pratinjau banner ringkasan')"
                class="w-full h-full object-cover"
              />
              <button
                v-if="customBannerUrl"
                type="button"
                @click="clearCustomBanner"
                class="absolute top-1.5 right-1.5 size-[22px] rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black cursor-pointer"
                :title="pick('Use campaign cover instead', 'Kembalikan ke gambar cover')"
              >
                <X class="w-3 h-3" />
              </button>
            </div>
            <div class="grid grid-cols-2 gap-1.5 w-full">
              <button
                type="button"
                @click="triggerBannerUpload"
                :disabled="isUploadingBanner"
                class="apple-glass-btn h-[32px] rounded-[8px] text-[11px] font-707 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Upload class="w-3 h-3" />
                <span>{{ isUploadingBanner ? pick('Uploading…', 'Mengupload…') : pick('Upload', 'Upload') }}</span>
              </button>
              <button
                type="button"
                @click="useCampaignCoverBanner"
                :disabled="!campaignCoverUrl"
                class="apple-glass-btn h-[32px] rounded-[8px] text-[11px] font-707 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <ImageIcon class="w-3 h-3" />
                <span>{{ pick('Use Cover', 'Pakai Cover') }}</span>
              </button>
            </div>
            <input
              ref="bannerFileInput"
              type="file"
              accept="image/*"
              class="hidden"
              @change="handleBannerFileChange"
            />
          </div>
        </Transition>
      </div>

      <!-- Section 0: Brand Logo (Switchable Active Toggle & Special Appearance Mode: Normal vs Black) -->
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <div class="flex items-center justify-between w-full">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Brand Logo', 'Logo Brand') }}
          </p>

          <!-- Apple Liquid Glass Toggle Switch -->
          <button
            type="button"
            role="switch"
            :aria-checked="showBrandLogo"
            @click="toggleBrandLogo"
            class="apple-glass-switch h-[22px] w-[40px] focus:outline-none"
            :class="{ 'is-on': showBrandLogo }"
            :title="pick('Toggle brand logo', 'Aktifkan/matikan logo brand')"
          >
            <span
              aria-hidden="true"
              class="apple-glass-switch-thumb h-[17px] w-[17px]"
              :class="showBrandLogo ? 'translate-x-[18px]' : 'translate-x-0'"
            />
          </button>
        </div>

        <!-- Visible when toggle is active -->
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="transform opacity-0 -translate-y-2"
          enter-to-class="transform opacity-100 translate-y-0"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="transform opacity-100 translate-y-0"
          leave-to-class="transform opacity-0 -translate-y-2"
        >
          <div v-if="showBrandLogo" class="flex flex-col gap-[16px] w-full">
            <!-- Logo Preview Card -->
            <div v-if="projectBrandLogoUrl" class="border-[0.5px] border-neutral-200 p-3 rounded-[8px] bg-neutral-50 flex items-center justify-between">
              <div class="flex items-center gap-2.5 min-w-0">
                <img 
                  :src="sizedUrl(projectBrandLogoUrl, 320)" 
                  :alt="pick('Brand Logo', 'Logo Brand')" 
                  class="max-h-[32px] h-[24px] w-auto object-contain transition-all"
                  :class="{ 'brightness-0': logoColorMode === 'black' }"
                  :style="{ filter: logoColorMode === 'black' ? 'brightness(0)' : 'none' }"
                />
                <span class="font-707 text-[11px] font-medium text-neutral-600 truncate">
                  {{ logoColorMode === 'black' ? pick('All Black', 'Hitam Pekat') : pick('Original Colors', 'Warna Asli') }}
                </span>
              </div>
              <span class="font-707 text-[11px] text-moss-600 font-medium shrink-0">{{ pick('● Shown', '● Tampil') }}</span>
            </div>
            <p v-else class="font-707 text-[11px] text-neutral-400 leading-normal">
              {{ pick('Upload a brand logo on your cover banner and it will appear automatically at the top of this pass.', 'Upload logo brand di banner utama supaya otomatis muncul di bagian atas tiket ini.') }}
            </p>

            <!-- Appearance Mode Control: Normal vs Black Mode -->
            <div class="flex flex-col gap-[6px] w-full">
              <div class="flex items-center justify-between">
                <span class="font-707 text-[11px] font-medium text-neutral-700">{{ pick('Logo Color', 'Warna Logo') }}</span>
                <span class="font-707 text-[10px] text-neutral-400 uppercase font-mono">{{ logoColorMode === 'black' ? pick('Black', 'Hitam') : pick('Original', 'Asli') }}</span>
              </div>
              <div class="grid grid-cols-2 gap-1.5 w-full p-1 rounded-[8px] bg-black/[0.04] border border-black/5">
                <button
                  type="button"
                  @click="logoColorMode = 'normal'"
                  :class="logoColorMode === 'normal' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                  class="h-[34px] rounded-[6px] text-[11.5px] font-707 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                >
                  <span>{{ pick('Original', 'Asli') }}</span>
                </button>
                <button
                  type="button"
                  @click="logoColorMode = 'black'"
                  :class="logoColorMode === 'black' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                  class="h-[34px] rounded-[6px] text-[11.5px] font-707 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                >
                  <span>{{ pick('All Black', 'Hitam Pekat') }}</span>
                </button>
              </div>
            </div>
          </div>
        </Transition>
      </div>

      <!-- Section 1: Global QR Function On/Off Toggle (Only for Standard E-Pass) -->
      <div v-if="!isLiveQueueMode" class="content-stretch flex flex-col gap-[10px] items-start p-[24px] shrink-0 w-full">
        <div class="flex items-center justify-between w-full gap-3">
          <div class="flex flex-col min-w-0">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Show QR Code', 'Tampilkan Kode QR') }}
            </p>
            <p class="font-707 text-[10.5px] leading-[14px] text-neutral-500 mt-[2px]">
              {{ pick('Compact corner QR — guests can tap to enlarge at the door', 'QR ringkas di sudut — tamu dapat ketuk untuk memperbesar di pintu') }}
            </p>
          </div>

          <!-- Apple Liquid Glass Toggle Switch -->
          <button
            type="button"
            role="switch"
            :aria-checked="showQrCode"
            @click="toggleQrCode"
            class="apple-glass-switch h-[22px] w-[40px] shrink-0 focus:outline-none cursor-pointer"
            :class="{ 'is-on': showQrCode }"
            :title="pick('Toggle QR code', 'Aktifkan/matikan kode QR')"
          >
            <span
              aria-hidden="true"
              class="apple-glass-switch-thumb h-[17px] w-[17px]"
              :class="showQrCode ? 'translate-x-[18px]' : 'translate-x-0'"
            />
          </button>
        </div>
      </div>

      <!-- Live Queue Automatic Status Note -->
      <div v-if="isLiveQueueMode" class="px-[24px] py-[16px] shrink-0 w-full">
        <p class="font-sans text-[11.5px] leading-[16px] text-neutral-500">
          {{ pick('Queue numbers, wait position, and status colors update live from Hub as guests check in.', 'Nomor antrean, urutan giliran, dan warna status otomatis update real-time dari Hub saat tamu check-in.') }}
        </p>
      </div>
      </InspectorSection>

      <!-- 3. Actions & Notices -->
      <InspectorSection :title="pick('Button & Help Note', 'Tombol & Catatan Bantuan')" :summary="actionButtonSummary">
      <!-- Section 3: Action Button Function (Sticky Bottom Only) -->
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <!-- Title row with Apple Style Toggle Switch -->
        <div class="flex items-center justify-between w-full">
          <div class="flex flex-col">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Show Action Button', 'Tampilkan Tombol Aksi') }}
            </p>
            <p class="font-707 text-[11px] text-neutral-500">
              {{ pick('Pinned to the bottom of the screen', 'Menempel di bagian bawah layar') }}
            </p>
          </div>

          <!-- Apple Liquid Glass Toggle Switch -->
          <button
            type="button"
            role="switch"
            :aria-checked="isCtaEnabled"
            @click="toggleCta"
            class="apple-glass-switch h-[22px] w-[40px] focus:outline-none cursor-pointer"
            :class="showCtaButtonClass"
            :title="pick('Toggle action button', 'Aktifkan/matikan tombol aksi')"
          >
            <span
              aria-hidden="true"
              class="apple-glass-switch-thumb h-[17px] w-[17px]"
              :class="isCtaEnabled ? 'translate-x-[18px]' : 'translate-x-0'"
            />
          </button>
        </div>

        <!-- Action Button Settings (Appears only when toggle is on) -->
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="transform opacity-0 -translate-y-2"
          enter-to-class="transform opacity-100 translate-y-0"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="transform opacity-100 translate-y-0"
          leave-to-class="transform opacity-0 -translate-y-2"
        >
          <div v-if="isCtaEnabled" class="flex flex-col gap-[14px] w-full">
            <!-- Button Text Input -->
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
              <input 
                v-model="buttonText"
                :placeholder="pick('Button label (e.g. SAVE E-PASS)', 'Label tombol (mis. SIMPAN TIKET)')"
                class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 uppercase"
              />
              <AiRefineButton
                :text="buttonText"
                field-role="button"
                :widget-type="passMode === 'queue' ? 'LiveQueuePass' : 'GuestEPass'"
                :sibling-context="heading"
                @apply="buttonText = $event"
              />
            </div>

            <!-- Button Style Preset (Black / White / Outline / Color) -->
            <div class="content-stretch flex flex-col gap-[8px] items-start w-full">
              <p class="font-707 font-medium text-[12.5px] leading-[18px] text-black">
                {{ pick('Button Style', 'Gaya Tombol') }}
              </p>
              <div class="grid grid-cols-4 gap-[6px] items-center w-full">
                <button 
                  type="button"
                  @click="setButtonVariant('black')"
                  :class="buttonVariant === 'black' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                  class="whitespace-nowrap content-stretch flex h-[34px] items-center justify-center px-[6px] py-[4px] rounded-[8px] text-[11px] font-707 cursor-pointer"
                >
                  {{ pick('Black', 'Hitam') }}
                </button>
                <button 
                  type="button"
                  @click="setButtonVariant('white')"
                  :class="buttonVariant === 'white' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                  class="whitespace-nowrap content-stretch flex h-[34px] items-center justify-center px-[6px] py-[4px] rounded-[8px] text-[11px] font-707 cursor-pointer"
                >
                  {{ pick('White', 'Putih') }}
                </button>
                <button 
                  type="button"
                  @click="setButtonVariant('ghost')"
                  :class="buttonVariant === 'ghost' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                  class="whitespace-nowrap content-stretch flex h-[34px] items-center justify-center px-[6px] py-[4px] rounded-[8px] text-[11px] font-707 cursor-pointer"
                >
                  {{ pick('Outline', 'Garis') }}
                </button>
                <button 
                  type="button"
                  @click="setButtonVariant('custom')"
                  :class="buttonVariant === 'custom' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                  class="whitespace-nowrap content-stretch flex h-[34px] items-center justify-center gap-[4px] px-[6px] py-[4px] rounded-[8px] text-[11px] font-707 cursor-pointer"
                >
                  <span
                    class="size-[9px] rounded-full border border-black/20 shrink-0"
                    :style="{ backgroundColor: customButtonColor }"
                  />
                  <span>{{ pick('Color', 'Warna') }}</span>
                </button>
              </div>

              <div v-if="buttonVariant === 'custom'" class="w-full pt-[4px]">
                <StudioColorPicker
                  v-model="customButtonColor"
                  default-color="#0D72CB"
                  :default-open="true"
                />
              </div>
            </div>

            <!-- Link to Dropdown -->
            <div class="content-stretch flex flex-col gap-[7px] items-start w-full relative">
              <p class="font-707 font-medium text-[12.5px] leading-[18px] text-black whitespace-nowrap">
                {{ pick('When Tapped', 'Saat Ditekan') }}
              </p>
              <div class="relative w-full" ref="linkToBtnRef">
                <button
                  type="button"
                  @click="isLinkToDropdownOpen = !isLinkToDropdownOpen"
                  class="apple-glass-btn flex h-[38px] items-center justify-between px-[14px] py-[6px] rounded-[8px] w-full cursor-pointer text-left"
                >
                  <span class="font-707 text-[13px] text-black truncate">{{ selectedActionLabel }}</span>
                  <ChevronDown 
                    class="size-[15px] text-black transition-transform duration-200 shrink-0 ml-1" 
                    :class="isLinkToDropdownOpen ? 'rotate-180' : ''"
                  />
                </button>

                <!-- Dropdown Menu (Teleported to body to eliminate frame bleeding) -->
                <Teleport to="body">
                  <div 
                    v-if="isLinkToDropdownOpen" 
                    ref="linkToMenuRef"
                    :style="linkToPopoverStyle"
                    class="editor-glass-popover rounded-[12px] py-1 z-50 flex flex-col overflow-y-auto animate-in fade-in duration-150 select-none"
                  >
                    <button
                      v-for="opt in linkToOptions"
                      :key="opt.value"
                      type="button"
                      @click="selectLinkTo(opt.value)"
                      class="flex items-center justify-between px-[14px] py-[8px] text-left hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                      :class="ctaActionType === opt.value ? 'font-medium bg-black/5 dark:bg-white/10' : 'opacity-80'"
                    >
                      <span class="font-sans text-[12.5px]">{{ opt.label }}</span>
                      <Check v-if="ctaActionType === opt.value" class="size-[15px] text-black" />
                    </button>
                  </div>
                </Teleport>
              </div>
            </div>

            <!-- Conditional Wallet Action Sheet Option (Standard E-Pass + Download Pass action) -->
            <div
              v-if="!isLiveQueueMode && ctaActionType === 'download-pass'"
              class="flex items-start justify-between gap-3 w-full p-[12px] rounded-[10px] bg-black/[0.025] border border-black/[0.07]"
            >
              <div class="flex flex-col gap-[2px] min-w-0">
                <span class="font-707 font-medium text-[12px] leading-[16px] text-black">
                  {{ pick('Include Apple / Google Wallet', 'Sertakan Apple / Google Wallet') }}
                </span>
                <span class="font-707 text-[10.5px] leading-[14px] text-neutral-500">
                  {{ showWalletOption
                    ? pick('Tapping opens a clean sheet to add to Wallet or download PDF.', 'Menekan tombol akan membuka pilihan simpan ke Wallet atau unduh PDF.')
                    : pick('Tapping downloads the PDF pass directly in one tap.', 'Menekan tombol langsung mengunduh tiket PDF.')
                  }}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="showWalletOption"
                @click="toggleWalletOption"
                class="apple-glass-switch h-[20px] w-[36px] shrink-0 mt-0.5 focus:outline-none cursor-pointer"
                :class="{ 'is-on': showWalletOption }"
                :title="pick('Toggle Wallet option in save sheet', 'Aktifkan/matikan opsi Wallet')"
              >
                <span
                  aria-hidden="true"
                  class="apple-glass-switch-thumb h-[15px] w-[15px]"
                  :class="showWalletOption ? 'translate-x-[16px]' : 'translate-x-0'"
                />
              </button>
            </div>

            <!-- Conditional URL Input if External URL selected -->
            <div v-if="ctaActionType === 'link'" class="w-full pt-1 animate-in fade-in duration-150">
              <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
                <input 
                  v-model="ctaUrl" 
                  placeholder="https://..." 
                  class="w-full text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 font-mono"
                />
              </div>
            </div>

            <!-- Conditional Brand Logo Mode for Download E-Pass -->
            <div v-if="ctaActionType === 'download-pass' && projectBrandLogoUrl" class="w-full flex flex-col gap-[8px] p-3 rounded-[8px] bg-black/[0.03] border border-black/5 animate-in fade-in duration-150">
              <div class="flex items-center justify-between">
                <span class="font-707 text-[11px] font-medium text-neutral-700">{{ pick('PDF Logo Color', 'Warna Logo di PDF') }}</span>
                <span class="font-707 text-[10px] text-neutral-400 uppercase font-mono">{{ logoColorMode === 'black' ? pick('Black', 'Hitam') : pick('Original', 'Asli') }}</span>
              </div>
              <div class="grid grid-cols-2 gap-1.5 w-full">
                <button
                  type="button"
                  @click="logoColorMode = 'normal'"
                  :class="logoColorMode === 'normal' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                  class="h-[32px] rounded-[6px] text-[11.5px] font-707 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                >
                  <span>{{ pick('Original', 'Asli') }}</span>
                </button>
                <button
                  type="button"
                  @click="logoColorMode = 'black'"
                  :class="logoColorMode === 'black' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                  class="h-[32px] rounded-[6px] text-[11.5px] font-707 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                >
                  <span>{{ pick('All Black', 'Hitam Pekat') }}</span>
                </button>
              </div>
            </div>

            <!-- Conditional Modal Setup Button if Popup Modal selected -->
            <div v-if="ctaActionType === 'modal'" class="w-full pt-1 animate-in fade-in duration-150">
              <button 
                type="button"
                @click="openModalSetup"
                class="apple-glass-btn-dark w-full h-[38px] rounded-[8px] flex items-center justify-between px-3.5 font-707 font-medium text-[12px] cursor-pointer transition-all shadow-sm"
              >
                <span class="flex items-center gap-2">
                  <SlidersHorizontal class="size-3.5" />
                  <span>{{ pick('Edit Pop-up', 'Atur Pop-up') }}</span>
                </span>
                <ArrowRight class="size-3.5 opacity-80" />
              </button>
            </div>

            <!-- Button Icon Toggle -->
            <div class="content-stretch flex flex-col gap-[10px] items-start w-full pt-1">
              <div class="flex items-center justify-between w-full">
                <p class="font-707 font-medium text-[12.5px] leading-[18px] text-black">
                  {{ pick('Show Icon', 'Tampilkan Ikon') }}
                </p>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="showIcon"
                  @click="toggleIcon"
                  class="apple-glass-switch h-[20px] w-[36px] focus:outline-none cursor-pointer"
                  :class="{ 'is-on': showIcon }"
                  :title="pick('Toggle button icon', 'Aktifkan/matikan ikon tombol')"
                >
                  <span
                    aria-hidden="true"
                    class="apple-glass-switch-thumb h-[15px] w-[15px]"
                    :class="showIcon ? 'translate-x-[16px]' : 'translate-x-0'"
                  />
                </button>
              </div>

              <Transition
                enter-active-class="transition duration-200 ease-out"
                enter-from-class="transform opacity-0 -translate-y-2"
                enter-to-class="transform opacity-100 translate-y-0"
                leave-active-class="transition duration-150 ease-in"
                leave-from-class="transform opacity-100 translate-y-0"
                leave-to-class="transform opacity-0 -translate-y-2"
              >
                <div v-if="showIcon" class="flex flex-nowrap overflow-x-auto gap-[8px] items-center -mx-[18px] px-[18px] w-[calc(100%+36px)] pt-1 no-scrollbar">
                  <button 
                    type="button"
                    @click="setIconName('download')"
                    :class="iconName === 'download' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                    class="shrink-0 whitespace-nowrap content-stretch flex h-[32px] items-center justify-center gap-1.5 px-[12px] py-[6px] rounded-[8px] text-[11px] font-707 cursor-pointer"
                  >
                    <Download class="size-3.5" /> {{ pick('Download', 'Unduh') }}
                  </button>
                  <button 
                    type="button"
                    @click="setIconName('ticket')"
                    :class="iconName === 'ticket' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                    class="shrink-0 whitespace-nowrap content-stretch flex h-[32px] items-center justify-center gap-1.5 px-[12px] py-[6px] rounded-[8px] text-[11px] font-707 cursor-pointer"
                  >
                    <Ticket class="size-3.5" /> {{ pick('Pass', 'Tiket') }}
                  </button>
                  <button 
                    type="button"
                    @click="setIconName('arrow-right')"
                    :class="iconName === 'arrow-right' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                    class="shrink-0 whitespace-nowrap content-stretch flex h-[32px] items-center justify-center gap-1.5 px-[12px] py-[6px] rounded-[8px] text-[11px] font-707 cursor-pointer"
                  >
                    <ArrowRight class="size-3.5" /> {{ pick('Arrow', 'Panah') }}
                  </button>
                  <button 
                    type="button"
                    @click="setIconName('grid')"
                    :class="iconName === 'grid' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                    class="shrink-0 whitespace-nowrap content-stretch flex h-[32px] items-center justify-center gap-1.5 px-[12px] py-[6px] rounded-[8px] text-[11px] font-707 cursor-pointer"
                  >
                    <LayoutGrid class="size-3.5" /> Grid
                  </button>
                  <button 
                    type="button"
                    @click="setIconName('whatsapp')"
                    :class="iconName === 'whatsapp' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                    class="shrink-0 whitespace-nowrap content-stretch flex h-[32px] items-center justify-center gap-1.5 px-[12px] py-[6px] rounded-[8px] text-[11px] font-707 cursor-pointer"
                  >
                    <Phone class="size-3.5" /> WhatsApp
                  </button>
                  <button 
                    type="button"
                    @click="setIconName('instagram')"
                    :class="iconName === 'instagram' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                    class="shrink-0 whitespace-nowrap content-stretch flex h-[32px] items-center justify-center gap-1.5 px-[12px] py-[6px] rounded-[8px] text-[11px] font-707 cursor-pointer"
                  >
                    <Instagram class="size-3.5" /> Instagram
                  </button>
                </div>
              </Transition>
            </div>
          </div>
        </Transition>
      </div>

      <!-- Section 4: Troubleshoot / Disclaimer Notice Section -->
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] shrink-0 w-full">
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center gap-1.5">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Help Note', 'Catatan Bantuan') }}
            </p>
            <InfoHint :text="pick('Optional note at the bottom for guests who need help finding their email.', 'Catatan opsional di bawah untuk bantu tamu yang belum menerima email tiket.')" />
          </div>

          <!-- Apple Liquid Glass Toggle Switch -->
          <button
            type="button"
            role="switch"
            :aria-checked="showFooterNotice"
            @click="toggleFooterNotice"
            class="apple-glass-switch h-[22px] w-[40px] focus:outline-none"
            :class="{ 'is-on': showFooterNotice }"
            :title="pick('Toggle help note', 'Aktifkan/matikan catatan bantuan')"
          >
            <span
              aria-hidden="true"
              class="apple-glass-switch-thumb h-[17px] w-[17px]"
              :class="showFooterNotice ? 'translate-x-[18px]' : 'translate-x-0'"
            />
          </button>
        </div>

        <!-- Troubleshoot Notice Inputs (Visible only when toggle is on) -->
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="transform opacity-0 -translate-y-2"
          enter-to-class="transform opacity-100 translate-y-0"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="transform opacity-100 translate-y-0"
          leave-to-class="transform opacity-0 -translate-y-2"
        >
          <div v-if="showFooterNotice" class="flex flex-col gap-[12px] w-full pt-1">
            <div class="flex flex-col gap-1 w-full">
              <span class="font-707 text-[11px] font-medium text-neutral-600">{{ pick('Heading', 'Judul') }}</span>
              <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[34px] items-center px-[12px] rounded-[6px] w-full bg-white transition-colors">
                <input 
                  v-model="footerNoticeTitle"
                  :placeholder="pick('DIDN\'T RECEIVE THE EMAIL?', 'BELUM TERIMA EMAIL?')"
                  class="w-full pr-[28px] text-[12px] font-707 text-black focus:outline-none placeholder:text-neutral-400 uppercase"
                />
                <AiRefineButton
                  :text="footerNoticeTitle"
                  field-role="notice heading"
                  :widget-type="passMode === 'queue' ? 'LiveQueuePass' : 'GuestEPass'"
                  :sibling-context="footerNoticeText"
                  @apply="footerNoticeTitle = $event"
                />
              </div>
            </div>
            <div class="flex flex-col gap-1 w-full">
              <span class="font-707 text-[11px] font-medium text-neutral-600">{{ pick('Message', 'Isi Pesan') }}</span>
              <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[34px] items-center px-[12px] rounded-[6px] w-full bg-white transition-colors">
                <input 
                  v-model="footerNoticeText"
                  :placeholder="pick('Check your spam folder or contact support', 'Cek folder spam atau hubungi tim kami')"
                  class="w-full pr-[28px] text-[12px] font-707 text-black focus:outline-none placeholder:text-neutral-400"
                />
                <AiRefineButton
                  :text="footerNoticeText"
                  field-role="notice body"
                  :widget-type="passMode === 'queue' ? 'LiveQueuePass' : 'GuestEPass'"
                  :sibling-context="footerNoticeTitle"
                  @apply="footerNoticeText = $event"
                />
              </div>
            </div>

            <!-- Hyperlink on Selected Word -->
            <div class="flex flex-col gap-[10px] w-full pt-1 border-t border-[#f0f0f0]">
              <div class="flex items-center justify-between">
                <span class="font-707 text-[11px] font-medium text-neutral-600">{{ pick('Link Action', 'Aksi Tautan') }}</span>
              </div>

              <!-- Action Type Segmented Control -->
              <div class="flex gap-[8px] items-center w-full">
                <button 
                  type="button"
                  @click="setFooterNoticeActionType('link')"
                  :class="footerNoticeActionType === 'link' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                  class="flex-1 whitespace-nowrap content-stretch flex h-[32px] items-center justify-center px-[12px] py-[4px] rounded-[6px] text-[11px] font-707 cursor-pointer"
                >
                  {{ pick('Open Link', 'Buka Link') }}
                </button>
                <button 
                  type="button"
                  @click="setFooterNoticeActionType('modal')"
                  :class="footerNoticeActionType === 'modal' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                  class="flex-1 whitespace-nowrap content-stretch flex h-[32px] items-center justify-center px-[12px] py-[4px] rounded-[6px] text-[11px] font-707 cursor-pointer"
                >
                  {{ pick('Open Pop-up', 'Buka Pop-up') }}
                </button>
              </div>

              <!-- Word(s) to Hyperlink -->
              <div class="flex flex-col gap-1 w-full">
                <span class="font-707 text-[10px] text-neutral-500">{{ pick('Clickable Words', 'Kata yang Bisa Diklik') }}</span>
                <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[32px] items-center px-[10px] rounded-[6px] w-full bg-white transition-colors">
                  <input 
                    v-model="footerNoticeLinkWords"
                    :placeholder="pick('contact support', 'hubungi tim kami')"
                    class="w-full text-[11px] font-707 text-black focus:outline-none placeholder:text-neutral-400"
                  />
                </div>
              </div>

              <!-- Conditional URL input if 'link' -->
              <div v-if="footerNoticeActionType === 'link'" class="flex flex-col gap-1 w-full animate-in fade-in duration-150">
                <span class="font-707 text-[10px] text-neutral-500">{{ pick('Link URL', 'Alamat Link') }}</span>
                <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[32px] items-center px-[10px] rounded-[6px] w-full bg-white transition-colors">
                  <input 
                    v-model="footerNoticeLinkUrl"
                    :placeholder="pick('https://... or mailto:...', 'https://... atau mailto:...')"
                    class="w-full text-[11px] font-707 text-black focus:outline-none placeholder:text-neutral-400 font-mono"
                  />
                </div>
              </div>

              <!-- Conditional Configure Modal Button if 'modal' -->
              <div v-if="footerNoticeActionType === 'modal'" class="w-full pt-1 animate-in fade-in duration-150">
                <button 
                  type="button"
                  @click="openNoticeModalSetup"
                  class="apple-glass-btn-dark w-full h-[34px] rounded-[6px] flex items-center justify-between px-3 font-707 font-medium text-[11px] cursor-pointer transition-all shadow-sm"
                >
                  <span class="flex items-center gap-1.5">
                    <SlidersHorizontal class="size-3" />
                    <span>{{ pick('Edit Pop-up', 'Atur Pop-up') }}</span>
                  </span>
                  <ArrowRight class="size-3 opacity-80" />
                </button>
              </div>
            </div>
          </div>
        </Transition>
      </div>
      </InspectorSection>

      <!-- Distinct RULES & Companion Shortcuts (Always Last Section, Monochrome 707 Tokens) -->
      <div class="w-full px-[18px] pt-[12px] pb-[6px] flex flex-col gap-2">
        <div class="pt-[10px] border-t-[0.5px] border-black/[0.08] flex items-center justify-between gap-2">
          <span class="inline-flex items-center gap-1.5 font-sans text-[11px] font-semibold tracking-normal text-[#111111]">
            <SlidersHorizontal class="size-[11.5px] text-black/65" />
            <span>{{ pick('Rules & Delivery', 'Aturan & Kirim') }}</span>
          </span>
        </div>

        <button
          v-if="editorStore.currentProjectId && !editorStore.isTemplateMode"
          type="button"
          @click="editorStore.openCampaignRules('door')"
          class="w-full px-3 py-2.5 rounded-[12px] border border-black/[0.09] bg-black/[0.03] hover:bg-black/[0.06] flex items-center justify-between gap-2 transition-colors cursor-pointer text-left"
        >
          <div class="flex items-center gap-2 min-w-0">
            <SlidersHorizontal class="size-[14px] shrink-0 text-[#111111]" />
            <div class="flex flex-col min-w-0 gap-0.5">
              <span class="font-sans text-[12px] leading-[15px] font-medium text-[#111111]">
                {{ pick('Door Check-In & Queue', 'Check-In Pintu & Antrean') }}
              </span>
              <span class="font-sans text-[10.5px] leading-[14px] text-neutral-600">
                {{ pick('Pass entry mode, room limit & queue numbers', 'Aturan masuk tiket, batas ruangan & nomor antrean') }}
              </span>
            </div>
          </div>
          <ArrowRight class="size-[13.5px] shrink-0 text-neutral-400" />
        </button>

        <button
          type="button"
          @click="editorStore.addEmailPage()"
          class="w-full px-3 py-2.5 rounded-[12px] border border-black/[0.09] bg-black/[0.025] hover:bg-black/[0.05] flex items-center justify-between gap-2 transition-colors cursor-pointer text-left"
        >
          <div class="flex items-center gap-2 min-w-0">
            <Mail class="size-[14px] shrink-0 text-[#111111]" />
            <div class="flex flex-col min-w-0 gap-0.5">
              <span class="font-sans text-[12px] leading-[15px] font-medium text-[#111111]">
                {{ editorStore.emailPageIndex >= 0 ? pick('Edit Email Templates', 'Edit Template Email') : pick('Set Up Email Templates', 'Atur Template Email') }}
              </span>
              <span class="font-sans text-[10.5px] leading-[14px] text-neutral-600">
                {{ pick('Customize confirmation & reminder emails', 'Atur email konfirmasi & pengingat tamu') }}
              </span>
            </div>
          </div>
          <ArrowRight class="size-[13.5px] shrink-0 text-neutral-400" />
        </button>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { sizedUrl } from '../../services/responsiveImage.ts';
import { CTA_ACTION_OPTIONS, normalizeCtaAction } from './ctaActions.ts';
import { ref, computed, watch } from 'vue';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { useModalPopover } from '../common/modalPopover.ts';
import InfoHint from '../common/InfoHint.vue';
import AutoGrowTextarea from '../common/AutoGrowTextarea.vue';
import InspectorSection from './InspectorSection.vue';
import AiRefineButton from './AiRefineButton.vue';
import StudioColorPicker from '../common/StudioColorPicker.vue';
import {
  resolveCampaignEventConfig,
  formatEventConfigDateLabel,
  isStaleEventDatePlaceholder
} from '../../utils/eventDate.ts';
import { buildVipCampaignUrl, generateVipToken } from '../../utils/vipAccess.ts';
import { liveLinkFor } from '../../services/campaignLink.ts';
import { uploadMediaDirectly } from '../../services/mediaService.ts';
import { 
  X,
  Ticket, 
  Mail,
  Users,
  ChevronDown, 
  Check, 
  Copy,
  RefreshCw,
  Upload,
  Download,
  Image as ImageIcon,
  ArrowRight, 
  SlidersHorizontal,
  LayoutGrid, 
  Phone, 
  Instagram,
  ChevronRight
} from 'lucide-vue-next';

defineProps<{
  isOpen: boolean;
}>();

defineEmits<{
  (e: 'close'): void;
}>();

const editorStore = useEditorStore();
const { pick } = useI18n();
const sidebarRef = ref<HTMLElement | null>(null);

const currentWidget = computed(() => {
  const selected = editorStore.currentPage.widget_tree.find(w => w.id === editorStore.selectedWidgetId);
  if (selected && (selected.type === 'GuestEPass' || selected.type === 'LiveQueuePass')) return selected;
  return editorStore.currentPage.widget_tree.find(w => w.type === 'GuestEPass' || w.type === 'LiveQueuePass') || null;
});

const isLiveQueueMode = computed(() => {
  return currentWidget.value?.type === 'LiveQueuePass' || currentWidget.value?.props?.passMode === 'queue';
});

type QueueStatusPhaseKey = 'waiting' | 'almost' | 'calling' | 'expired';

const QUEUE_STATUS_PHASES: Array<{
  key: QueueStatusPhaseKey;
  previewState: 'green' | 'yellow' | 'calling' | 'black';
  enLabel: string;
  idLabel: string;
  headline: string;
  subtext: string;
  stayHeadline: string;
  staySubtext: string;
}> = [
  {
    key: 'waiting',
    previewState: 'green',
    enLabel: 'Waiting',
    idLabel: 'Tunggu',
    headline: 'RELAX & EXPLORE',
    subtext: 'You’re in queue',
    stayHeadline: 'STAY IN LINE',
    staySubtext: 'Please remain in the queue area'
  },
  {
    key: 'almost',
    previewState: 'yellow',
    enLabel: 'Almost',
    idLabel: 'Dekat',
    headline: 'ALMOST YOUR TURN',
    subtext: 'Head back toward the booth',
    stayHeadline: 'GET READY',
    staySubtext: 'Have your QR & wishlist ready'
  },
  {
    key: 'calling',
    previewState: 'calling',
    enLabel: 'Turn',
    idLabel: 'Giliran',
    headline: "IT'S YOUR TURN",
    subtext: 'Show your QR at the counter',
    stayHeadline: "IT'S YOUR TURN",
    staySubtext: 'Step forward & show your QR'
  },
  {
    key: 'expired',
    previewState: 'black',
    enLabel: 'Expired',
    idLabel: 'Lewat',
    headline: 'QUEUE EXPIRED',
    subtext: 'Your turn has passed',
    stayHeadline: 'QUEUE EXPIRED',
    staySubtext: 'Your turn has passed'
  }
];

const queueStyle = computed<'explore' | 'stay_in_line'>({
  get: () => (currentWidget.value?.props?.queueStyle === 'stay_in_line' ? 'stay_in_line' : 'explore'),
  set: (val: 'explore' | 'stay_in_line') => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { queueStyle: val });
    }
  }
});

const activeQueueStatusPhase = ref<QueueStatusPhaseKey>('waiting');

function phaseFromPreviewState(st?: string): QueueStatusPhaseKey {
  if (st === 'yellow') return 'almost';
  if (st === 'calling') return 'calling';
  if (st === 'red' || st === 'black') return 'expired';
  return 'waiting';
}

watch(
  () => currentWidget.value?.props?.previewState,
  (st) => {
    if (st) {
      activeQueueStatusPhase.value = phaseFromPreviewState(st);
    }
  },
  { immediate: true }
);

const activeQueuePhaseDefaults = computed(() => {
  const base = QUEUE_STATUS_PHASES.find(p => p.key === activeQueueStatusPhase.value) || QUEUE_STATUS_PHASES[0];
  if (queueStyle.value === 'stay_in_line') {
    return {
      ...base,
      headline: base.stayHeadline,
      subtext: base.staySubtext
    };
  }
  return base;
});

const activeQueueStatusPhaseLabel = computed(() =>
  pick(activeQueuePhaseDefaults.value.enLabel, activeQueuePhaseDefaults.value.idLabel)
);

const activeQueuePhaseHeadline = computed(() => {
  const custom = currentWidget.value?.props?.queueStatusCopy?.[activeQueueStatusPhase.value]?.headline;
  return custom !== undefined ? custom : activeQueuePhaseDefaults.value.headline;
});

const activeQueuePhaseSubtext = computed(() => {
  const custom = currentWidget.value?.props?.queueStatusCopy?.[activeQueueStatusPhase.value]?.subtext;
  return custom !== undefined ? custom : activeQueuePhaseDefaults.value.subtext;
});

const hasCustomCopyForActivePhase = computed(() => {
  const entry = currentWidget.value?.props?.queueStatusCopy?.[activeQueueStatusPhase.value];
  if (!entry) return false;
  return (
    (entry.headline !== undefined && entry.headline !== activeQueuePhaseDefaults.value.headline) ||
    (entry.subtext !== undefined && entry.subtext !== activeQueuePhaseDefaults.value.subtext)
  );
});

function syncQueuePreviewToPhase(phaseKey: QueueStatusPhaseKey) {
  if (!currentWidget.value) return;
  const meta = QUEUE_STATUS_PHASES.find(p => p.key === phaseKey);
  if (!meta) return;
  if (currentWidget.value.props?.previewState !== meta.previewState) {
    editorStore.updateWidgetProps(currentWidget.value.id, { previewState: meta.previewState });
  }
}

function selectQueueStatusPhase(phaseKey: QueueStatusPhaseKey) {
  activeQueueStatusPhase.value = phaseKey;
  syncQueuePreviewToPhase(phaseKey);
}

function updateQueueStatusCopyField(field: 'headline' | 'subtext', value: string) {
  if (!currentWidget.value) return;
  syncQueuePreviewToPhase(activeQueueStatusPhase.value);
  const prevMap = currentWidget.value.props?.queueStatusCopy || {};
  const prevPhase = prevMap[activeQueueStatusPhase.value] || {};
  editorStore.updateWidgetProps(currentWidget.value.id, {
    queueStatusCopy: {
      ...prevMap,
      [activeQueueStatusPhase.value]: {
        ...prevPhase,
        [field]: value
      }
    }
  });
}

function resetActiveQueueStatusCopy() {
  if (!currentWidget.value) return;
  const prevMap = { ...(currentWidget.value.props?.queueStatusCopy || {}) };
  delete prevMap[activeQueueStatusPhase.value];
  editorStore.updateWidgetProps(currentWidget.value.id, { queueStatusCopy: prevMap });
}

const showCtaButtonClass = computed(() => {
  return isCtaEnabled.value ? 'is-on' : '';
});

// Pass Presentation Mode
const passMode = computed<'ticket' | 'queue'>({
  get: () => currentWidget.value?.props?.passMode ?? 'ticket',
  set: (val: 'ticket' | 'queue') => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { passMode: val });
    }
  }
});

// Landscape Banner Cover (Standard E-Pass Editorial Header)
const bannerFileInput = ref<HTMLInputElement | null>(null);
const isUploadingBanner = ref(false);

const showHeaderBanner = computed({
  get: () => currentWidget.value?.props?.showHeaderBanner === true,
  set: (val: boolean) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { showHeaderBanner: val });
    }
  }
});

function toggleHeaderBanner() {
  showHeaderBanner.value = !showHeaderBanner.value;
}

const customBannerUrl = computed(() => String(currentWidget.value?.props?.bannerUrl || '').trim());

const campaignCoverUrl = computed(() => {
  for (const page of editorStore.pages) {
    if (page.kind === 'ticket' || page.kind === 'email') continue;
    const hero = (page.widget_tree || []).find(w => w.type === 'HeroDrop' && !w.isHidden);
    const url = String(hero?.props?.imageUrl || hero?.props?.mediaUrl || '').trim();
    if (url && !/\.(mp4|webm|mov)(\?|$)/i.test(url)) return url;
  }
  return '';
});

const effectiveBannerUrl = computed(() => customBannerUrl.value || campaignCoverUrl.value);

function triggerBannerUpload() {
  bannerFileInput.value?.click();
}

async function handleBannerFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input?.files?.[0];
  if (!file || !currentWidget.value) return;
  isUploadingBanner.value = true;
  try {
    const uploaded = await uploadMediaDirectly({ file, title: file.name });
    const url = uploaded?.url;
    if (url) {
      editorStore.updateWidgetProps(currentWidget.value.id, {
        showHeaderBanner: true,
        bannerUrl: url
      });
    }
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Could not upload banner image.', 'Gagal mengupload gambar banner.'));
  } finally {
    isUploadingBanner.value = false;
    if (input) input.value = '';
  }
}

function useCampaignCoverBanner() {
  if (!currentWidget.value || !campaignCoverUrl.value) return;
  editorStore.updateWidgetProps(currentWidget.value.id, {
    showHeaderBanner: true,
    bannerUrl: ''
  });
}

function clearCustomBanner() {
  if (!currentWidget.value) return;
  editorStore.updateWidgetProps(currentWidget.value.id, { bannerUrl: '' });
}

// Brand Logo Toggle & Color Mode
const showBrandLogo = computed({
  get: () => currentWidget.value?.props?.showBrandLogo ?? true,
  set: (val: boolean) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { showBrandLogo: val });
    }
  }
});

function toggleBrandLogo() {
  showBrandLogo.value = !showBrandLogo.value;
}

const logoColorMode = computed<'normal' | 'black'>({
  get: () => currentWidget.value?.props?.logoColorMode ?? 'black',
  set: (val: 'normal' | 'black') => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { logoColorMode: val });
    }
    // Also propagate to all TicketField widgets (on the Ticket / PDF page) so the PDF stays in sync!
    for (const page of editorStore.pages) {
      for (const w of page.widget_tree || []) {
        if (w.type === 'TicketField' && (Array.isArray(w.props?.fields) ? w.props.fields.includes('brandLogo') : w.props?.field === 'brandLogo')) {
          editorStore.updateWidgetProps(w.id, { logoColorMode: val });
        }
      }
    }
  }
});

// 1. QR Code Toggle
const showQrCode = computed({
  get: () => currentWidget.value?.props?.showQrCode ?? true,
  set: (val: boolean) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { showQrCode: val });
    }
  }
});

function toggleQrCode() {
  showQrCode.value = !showQrCode.value;
}

function openTicketDesign() {
  editorStore.ensureTicketPage();
  editorStore.closeAllSidebars();
  editorStore.focusPage(editorStore.ticketPageIndex);
}

// VIP Access Experience (Private VIP Link + Optional Custom VIP Cover & VIP Form)
const vipAccessEnabled = computed(() => Boolean(currentWidget.value?.props?.vipAccessEnabled));
const hasVipCoverPage = computed(() => editorStore.vipCoverPageIndex >= 0);
const hasVipFormPage = computed(() => editorStore.vipFormPageIndex >= 0);

const vipPreviewTier = computed<'Public' | 'VIP'>({
  get: () => (String(currentWidget.value?.props?.vipPreviewTier || '').toLowerCase() === 'vip' ? 'VIP' : 'Public'),
  set: (val: 'Public' | 'VIP') => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { vipPreviewTier: val });
    }
  }
});

function toggleVipAccess() {
  if (!currentWidget.value) return;
  const next = !vipAccessEnabled.value;
  const existingToken = String(currentWidget.value.props?.vipToken || '').trim();
  if (next) {
    editorStore.updateWidgetProps(currentWidget.value.id, {
      vipAccessEnabled: true,
      vipToken: existingToken || generateVipToken(),
      guestType: 'Public',
      vipPreviewTier: currentWidget.value.props?.vipPreviewTier || 'VIP'
    });
  } else {
    editorStore.updateWidgetProps(currentWidget.value.id, {
      vipAccessEnabled: false,
      guestType: 'Public',
      vipPreviewTier: 'Public'
    });
  }
}

function toggleVipCoverPage() {
  if (hasVipCoverPage.value) {
    editorStore.removeVipPage('cover');
    editorStore.showToast(pick('Custom VIP Cover removed.', 'Halaman Cover VIP dihapus.'));
  } else {
    const idx = editorStore.ensureVipCoverPage();
    if (idx >= 0) {
      editorStore.focusPage(idx);
      editorStore.showToast(pick('VIP Cover added — customize your exclusive VIP welcome screen.', 'Cover VIP ditambahkan — sesuaikan tampilan khusus tamu VIP.'));
    }
  }
}

function toggleVipFormPage() {
  if (hasVipFormPage.value) {
    editorStore.removeVipPage('form');
    editorStore.showToast(pick('Custom VIP Form removed.', 'Formulir Khusus VIP dihapus.'));
  } else {
    const idx = editorStore.ensureVipFormPage();
    if (idx >= 0) {
      editorStore.focusPage(idx);
      editorStore.showToast(pick('VIP Registration Form added — customize fields for VIP guests.', 'Formulir VIP ditambahkan — sesuaikan kolom untuk tamu VIP.'));
    }
  }
}

function focusVipPage(role: 'cover' | 'form') {
  const idx = role === 'cover' ? editorStore.vipCoverPageIndex : editorStore.vipFormPageIndex;
  if (idx >= 0) {
    editorStore.closeAllSidebars();
    editorStore.focusPage(idx);
  }
}

const studioVipUrl = computed(() => {
  const token = String(currentWidget.value?.props?.vipToken || '').trim();
  if (!vipAccessEnabled.value || !token) return '';
  const project = editorStore.currentProject;
  const publicUrl = project ? liveLinkFor(project) : '';
  return buildVipCampaignUrl(publicUrl, token);
});

const copiedVipLink = ref(false);
let copiedVipTimer: ReturnType<typeof setTimeout> | null = null;

function copyStudioVipUrl() {
  if (!studioVipUrl.value) return;
  try {
    navigator.clipboard?.writeText(studioVipUrl.value).catch(() => {});
  } catch { /* ignore */ }
  copiedVipLink.value = true;
  editorStore.showToast(pick('VIP invite link copied.', 'Tautan undangan VIP disalin.'));
  if (copiedVipTimer) clearTimeout(copiedVipTimer);
  copiedVipTimer = setTimeout(() => { copiedVipLink.value = false; }, 1800);
}

function regenerateStudioVipToken() {
  if (!currentWidget.value) return;
  editorStore.updateWidgetProps(currentWidget.value.id, {
    vipToken: generateVipToken()
  });
  editorStore.showToast(pick('New VIP link generated. Publish update to apply live.', 'Tautan VIP baru dibuat. Terbitkan pembaruan agar aktif.'));
}

// 2. Headline & Venue Metadata
const heading = computed({
  get: () => currentWidget.value?.props?.heading ?? (isLiveQueueMode.value ? 'SUCCESS.\nYOU ARE IN QUEUE.' : 'SUCCESS.\nYOUR PASS HAS\nBEEN SENT.'),
  set: (val: string) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { heading: val });
    }
  }
});

const venue = computed({
  get: () => currentWidget.value?.props?.venue || '',
  set: (val: string) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { venue: val });
    }
  }
});

const eventDate = computed({
  get: () => {
    const cfg = resolveCampaignEventConfig(
      editorStore.pages,
      editorStore.currentPage,
      editorStore.currentProject?.event_config
    );
    const cfgLabel = formatEventConfigDateLabel(cfg);
    const widgetDate = String(currentWidget.value?.props?.eventDate || '').trim();
    if (widgetDate && !isStaleEventDatePlaceholder(widgetDate)) return widgetDate;
    if (cfgLabel && !isStaleEventDatePlaceholder(cfgLabel)) return cfgLabel;
    return widgetDate || cfgLabel || '';
  },
  set: (val: string) => {
    const trimmed = String(val || '').trim();
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { eventDate: val });
    }
    const existingCfg = resolveCampaignEventConfig(
      editorStore.pages,
      editorStore.currentPage,
      editorStore.currentProject?.event_config
    );
    const nextCfg = existingCfg
      ? {
          ...existingCfg,
          eventDate: trimmed,
          ...(existingCfg.eventType === 'daily_rolling' || existingCfg.eventType === 'multiday'
            ? { startDate: trimmed, endDate: '' }
            : {})
        }
      : { eventType: 'single' as const, eventDate: trimmed };

    if (editorStore.currentProject) {
      editorStore.currentProject.event_config = { ...nextCfg };
    }
    editorStore.pages.forEach(p => {
      if (p.page_settings) {
        p.page_settings.eventConfig = { ...nextCfg };
      }
      if (Array.isArray(p.widget_tree)) {
        p.widget_tree.forEach(w => {
          if ((w.type === 'GuestEPass' || w.type === 'LiveQueuePass') && w.id !== currentWidget.value?.id && w.props) {
            w.props.eventDate = val;
          }
        });
      }
    });
  }
});

// 3. Sticky Action Button Configuration
const isCtaEnabled = computed({
  get: () => currentWidget.value?.props?.isCtaEnabled ?? (!!currentWidget.value?.props?.buttonText || !!currentWidget.value?.props?.showButton || !!currentWidget.value?.props?.showStickyButton),
  set: (val: boolean) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, {
        isCtaEnabled: val,
        showButton: val,
        showStickyButton: val,
        positionMode: 'sticky-bottom',
        ctaPositionMode: 'sticky-bottom',
        buttonText: val ? (currentWidget.value.props?.buttonText || 'DOWNLOAD E-PASS') : '',
        ctaLabel: val ? (currentWidget.value.props?.ctaLabel || 'DOWNLOAD E-PASS') : ''
      });
    }
  }
});

function toggleCta() {
  isCtaEnabled.value = !isCtaEnabled.value;
}

const buttonText = computed({
  get: () => {
    const raw = currentWidget.value?.props?.buttonText ?? currentWidget.value?.props?.ctaLabel;
    if (raw !== undefined) return raw;
    return !isLiveQueueMode.value ? 'SAVE E-PASS' : 'DOWNLOAD E-PASS';
  },
  set: (val: string) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, {
        buttonText: val,
        ctaLabel: val
      });
    }
  }
});

type EPassBtnVariant = 'black' | 'white' | 'ghost' | 'custom';

const buttonVariant = computed<EPassBtnVariant>({
  get: () => (currentWidget.value?.props?.variant || currentWidget.value?.props?.buttonVariant || 'black') as EPassBtnVariant,
  set: (val: EPassBtnVariant) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, {
        variant: val,
        buttonVariant: val
      });
    }
  }
});

function setButtonVariant(variant: EPassBtnVariant) {
  buttonVariant.value = variant;
  if (variant === 'custom' && currentWidget.value && !currentWidget.value.props?.customColor) {
    editorStore.updateWidgetProps(currentWidget.value.id, { customColor: '#0D72CB' });
  }
}

const customButtonColor = computed({
  get: () => currentWidget.value?.props?.customColor || '#0D72CB',
  set: (val: string) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, {
        variant: 'custom',
        buttonVariant: 'custom',
        customColor: val
      });
    }
  }
});

// Save Pass Sheet Wallet Option (Standard E-Pass: single sticky CTA opens Wallet + PDF sheet)
const showWalletOption = computed<boolean>({
  get: () => currentWidget.value?.props?.showWalletOption !== false && currentWidget.value?.props?.showWalletButton !== false,
  set: (val: boolean) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, {
        showWalletOption: val,
        showWalletButton: val
      });
    }
  }
});

function toggleWalletOption() {
  showWalletOption.value = !showWalletOption.value;
}

const displaySectionSummary = computed(() => {
  if (isLiveQueueMode.value) {
    return showBrandLogo.value ? pick('Logo on', 'Logo aktif') : '';
  }
  const parts: string[] = [];
  if (showHeaderBanner.value) parts.push(pick('Banner', 'Banner'));
  if (showBrandLogo.value) parts.push(pick('Logo', 'Logo'));
  if (showQrCode.value) parts.push('QR');
  return parts.join(' · ');
});

const actionButtonSummary = computed(() => {
  if (!isCtaEnabled.value) return '';
  if (!isLiveQueueMode.value && ctaActionType.value === 'download-pass') {
    return showWalletOption.value
      ? pick('Wallet + PDF', 'Wallet + PDF')
      : pick('PDF only', 'PDF saja');
  }
  return pick('Button on', 'Tombol aktif');
});

const isLinkToDropdownOpen = ref(false);
const linkToBtnRef = ref<HTMLElement | null>(null);
const { style: linkToPopoverStyle, menuRef: linkToMenuRef } = useModalPopover(linkToBtnRef, isLinkToDropdownOpen, { align: 'right', width: 240 });

function formatCtaActionLabel(val: string): string {
  if (val === 'submit') return pick('Submit & Go to Page', 'Kirim & Lanjut Halaman');
  if (val === 'download-pass') {
    return !isLiveQueueMode.value && showWalletOption.value
      ? pick('Save Pass (Wallet & PDF)', 'Simpan Tiket (Wallet & PDF)')
      : pick('Download PDF Ticket', 'Unduh Tiket PDF');
  }
  if (val === 'link') return pick('Open External Link', 'Buka Link Luar');
  if (val === 'modal') return pick('Open Pop-up', 'Buka Pop-up');
  return val;
}

const linkToOptions = computed(() =>
  CTA_ACTION_OPTIONS.map(o => ({
    value: o.value,
    label: formatCtaActionLabel(o.value)
  }))
);

const ctaActionType = computed({
  get: () => {
    const current = normalizeCtaAction(currentWidget.value?.props?.actionType) || 'download-pass';
    const availableValues = linkToOptions.value.map(o => o.value);
    if (availableValues.includes(current as any)) {
      return current;
    }
    return availableValues[0] || 'download-pass';
  },
  set: (val: string) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { actionType: val });
    }
  }
});

const selectedActionLabel = computed(() => {
  const opt = linkToOptions.value.find(o => o.value === ctaActionType.value);
  return opt ? opt.label : formatCtaActionLabel('download-pass');
});

function selectLinkTo(val: string) {
  ctaActionType.value = val;
  isLinkToDropdownOpen.value = false;
  if (val === 'modal' && currentWidget.value) {
    if (!currentWidget.value.props.modalProps) {
      editorStore.updateWidgetProps(currentWidget.value.id, {
        modalProps: {
          variant: 'message-alert',
          title: 'Your Pass Has Been Sent',
          subtitle: 'Please check your email inbox to view your pass.',
          buttonText: 'Done',
          buttonVariant: 'black'
        }
      });
    }
    editorStore.openModalSidebar();
  }
}

const ctaUrl = computed({
  get: () => currentWidget.value?.props?.url || '',
  set: (val: string) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { url: val });
    }
  }
});

function openModalSetup() {
  if (currentWidget.value) {
    if (!currentWidget.value.props.modalProps) {
      editorStore.updateWidgetProps(currentWidget.value.id, {
        modalProps: {
          variant: 'message-alert',
          title: 'Your Pass Has Been Sent',
          subtitle: 'Please check your email inbox to view your pass.',
          buttonText: 'Done',
          buttonVariant: 'black'
        }
      });
    }
    editorStore.openModalSidebar();
  }
}

const showIcon = computed({
  get: () => Boolean(currentWidget.value?.props?.showIcon),
  set: (val: boolean) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { showIcon: val });
    }
  }
});

function toggleIcon() {
  showIcon.value = !showIcon.value;
}

const iconName = computed({
  get: () => currentWidget.value?.props?.iconName || (!isLiveQueueMode.value && ctaActionType.value === 'download-pass' ? 'download' : 'ticket'),
  set: (val: string) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { iconName: val, showIcon: true });
    }
  }
});

function setIconName(name: string) {
  iconName.value = name;
}

// 4. Troubleshoot & Help Notice Toggle
const showFooterNotice = computed({
  get: () => currentWidget.value?.props?.showFooterNotice ?? true,
  set: (val: boolean) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { showFooterNotice: val });
    }
  }
});

function toggleFooterNotice() {
  showFooterNotice.value = !showFooterNotice.value;
}

const footerNoticeTitle = computed({
  get: () => currentWidget.value?.props?.footerNoticeTitle ?? "DIDN'T RECEIVE THE EMAIL?",
  set: (val: string) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { footerNoticeTitle: val });
    }
  }
});

const footerNoticeText = computed({
  get: () => currentWidget.value?.props?.footerNoticeText ?? "Check your spam folder or contact support",
  set: (val: string) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { footerNoticeText: val });
    }
  }
});

const footerNoticeActionType = computed({
  get: () => currentWidget.value?.props?.footerNoticeActionType || 'link',
  set: (val: 'link' | 'modal') => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { footerNoticeActionType: val });
    }
  }
});

function setFooterNoticeActionType(type: 'link' | 'modal') {
  footerNoticeActionType.value = type;
  if (type === 'modal') {
    openNoticeModalSetup();
  }
}

function openNoticeModalSetup() {
  if (currentWidget.value) {
    if (!currentWidget.value.props.noticeModalProps && !currentWidget.value.props.modalProps) {
      editorStore.updateWidgetProps(currentWidget.value.id, {
        noticeModalProps: {
          variant: 'message-alert',
          title: "Didn't Receive Your Pass?",
          subtitle: 'Please check your spam or junk folder. If you still have not received it, our team is ready to assist you.',
          buttonText: 'Done',
          buttonVariant: 'black'
        }
      });
    }
    editorStore.openModalSidebar();
  }
}

const footerNoticeLinkWords = computed({
  get: () => currentWidget.value?.props?.footerNoticeLinkWords ?? "contact support",
  set: (val: string) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { footerNoticeLinkWords: val });
    }
  }
});

const footerNoticeLinkUrl = computed({
  get: () => currentWidget.value?.props?.footerNoticeLinkUrl ?? "",
  set: (val: string) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { footerNoticeLinkUrl: val });
    }
  }
});

const projectBrandLogoUrl = computed(() => {
  for (const page of editorStore.pages) {
    for (const w of page.widget_tree) {
      if (w.type === 'HeroDrop' && w.props?.brandLogoUrl) {
        return w.props.brandLogoUrl;
      }
    }
  }
  return '';
});
</script>
