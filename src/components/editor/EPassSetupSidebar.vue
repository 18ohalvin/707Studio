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
    <div class="flex items-center justify-between gap-2 px-[24px] pt-[18px] pb-[14px] shrink-0 w-full">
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
      <!-- Personalize Group Label -->
      <div class="inspector-group-header mx-[24px] pt-[18px] pb-[10px] mb-[6px] flex items-center justify-between">
        <span class="font-sans text-[13.5px] font-semibold tracking-[-0.01em] text-black">
          {{ pick('Personalize', 'Personalisasi') }}
        </span>
      </div>
      <!-- 0. Live Queue Status Naming & Live Phase Preview (LiveQueuePass Only) -->
      <InspectorSection
        v-if="isLiveQueueMode"
        :title="pick('Status Labels', 'Label Status')"
        :default-open="true"
        :summary="activeQueueStatusPhaseLabel"
      >
        <div class="flex flex-col gap-[32px] p-[20px] w-full">
          <!-- Engraving Queue Flow Selector (Same LiveQueuePass widget, selectable flow mode at top!) -->
          <div v-if="hasEngravingWidgetInProject" class="flex flex-col gap-[6px] w-full">
            <div class="flex items-center gap-1.5">
              <span class="font-sans font-medium text-[11.5px] text-neutral-600">
                {{ pick('Engraving Flow', 'Alur Ukir') }}
              </span>
              <InfoHint :text="pick('Drop-Off & Pickup: multi-tab staff scans drop-off & pickup. Engraving Line: 1 line host scans entry QR, customer shows Order Modal to engraver & slides done.', 'Drop-Off & Ambil: staf multi-tab scan drop-off & ambil. Antrean Ukir: 1 host scan QR masuk, tamu tunjukkan Detail Pesanan ke engraver & geser selesai.')" />
            </div>
            <div class="grid grid-cols-2 gap-[4px] p-[3px] rounded-[9px] bg-black/[0.045] border border-black/[0.05]">
              <button
                type="button"
                @click="engravingFlowMode = 'dropoff_pickup'"
                class="h-[30px] rounded-[7px] font-sans text-[11px] font-medium transition-all cursor-pointer flex items-center justify-center px-1.5 truncate"
                :class="engravingFlowMode === 'dropoff_pickup'
                  ? 'bg-white text-black shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                  : 'text-neutral-500 hover:text-black'"
              >
                {{ pick('Drop-Off & Pickup', 'Drop-Off & Ambil') }}
              </button>
              <button
                type="button"
                @click="engravingFlowMode = 'self_line'"
                class="h-[30px] rounded-[7px] font-sans text-[11px] font-medium transition-all cursor-pointer flex items-center justify-center px-1.5 truncate"
                :class="engravingFlowMode === 'self_line'
                  ? 'bg-white text-black shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                  : 'text-neutral-500 hover:text-black'"
              >
                {{ pick('Engraving Line', 'Antrean Ukir') }}
              </button>
            </div>
            <p class="font-sans text-[10.5px] leading-[14px] text-neutral-400">
              {{ engravingFlowMode === 'self_line'
                ? pick('1 line host scans QR → customer opens Order Modal (triggers Now Engraving) & slides Done when finished.', '1 host scan QR masuk → tamu buka Detail Pesanan (picu Sedang Diukir) & geser Selesai saat ukir selesai.')
                : pick('Staff scans Drop-Off QR → multi-tab engravers mark Ready → Pickup QR scan completes order.', 'Staf scan QR Drop-Off → engraver multi-tab tandai Siap → scan QR Ambil akhiri pesanan.') }}
            </p>
          </div>

          <!-- Queue Style Toggle: Explore Freely vs Stay in Line (Hidden on Engraving Service Pass) -->
          <div v-if="!hasEngravingWidgetInProject" class="flex flex-col gap-[6px] w-full">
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
              v-for="phase in visibleQueueStatusPhases"
              :key="phase.key"
              type="button"
              @click="selectQueueStatusPhase(phase.key)"
              class="h-[30px] rounded-[7px] font-sans text-[10.5px] font-medium transition-all cursor-pointer flex items-center justify-center px-1 truncate"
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
      <div class="content-stretch flex flex-col gap-[32px] items-start p-[24px] shrink-0 w-full">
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

        <!-- Dynamic Info Notice -->
        <div class="bg-neutral-50 border border-neutral-200 p-3 rounded-[8px] w-full flex items-start gap-2">
          <div class="size-1.5 rounded-full bg-neutral-400 mt-1.5 shrink-0" />
          <p class="font-707 text-[11px] leading-[16px] text-neutral-600">
            {{ pick('Guest name, email, and Access ID are filled in automatically when they register.', 'Nama tamu, email, dan Access ID otomatis terisi saat mereka mendaftar.') }}
          </p>
        </div>
      </div>
      </InspectorSection>

      <!-- 2. Banner Image (Toggle-to-Expand · Standard E-Pass Only) -->
      <InspectorSection
        v-if="!isLiveQueueMode"
        :title="pick('Banner Image', 'Banner Gambar')"
        :subtitle="pick('Landscape cover shown above the headline', 'Visual cover lanskap di atas judul')"
        :toggleable="true"
        :enabled="showHeaderBanner"
        @toggle="toggleHeaderBanner"
      >
        <div class="flex flex-col gap-[8px] w-full">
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
      </InspectorSection>

      <!-- 3. Brand Logo (Toggle-to-Expand) -->
      <InspectorSection
        :title="pick('Brand Logo', 'Logo Brand')"
        :toggleable="true"
        :enabled="showBrandLogo"
        @toggle="toggleBrandLogo"
      >
        <div class="flex flex-col gap-[32px] w-full">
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
        </div>
      </InspectorSection>

      <!-- 4. Show QR Code (Clean 1-Row Toggle · Standard E-Pass Only) -->
      <InspectorSection
        v-if="!isLiveQueueMode"
        :title="pick('Show QR Code', 'Tampilkan Kode QR')"
        :subtitle="pick('Compact corner QR — tap to enlarge at the door', 'QR ringkas di sudut — ketuk untuk perbesar di pintu')"
        :toggleable="true"
        :enabled="showQrCode"
        @toggle="toggleQrCode"
      />

      <!-- 5. VIP Access (Toggle-to-Expand) -->
      <InspectorSection
        :title="pick('VIP Access', 'Akses VIP')"
        :subtitle="vipAccessEnabled
          ? pick('Private VIP link active alongside public sign-ups.', 'Tautan VIP privat aktif berdampingan dengan umum.')
          : pick('Public only. Turn on for a private VIP invite link & flow.', 'Khusus publik. Aktifkan untuk tautan & alur khusus VIP.')"
        :toggleable="true"
        :enabled="vipAccessEnabled"
        @toggle="toggleVipAccess"
      >
        <div class="flex flex-col gap-[12px] p-3 rounded-[10px] bg-black/[0.025] border border-black/[0.07] w-full">
          <!-- Custom VIP Tier Label -->
          <div class="flex flex-col gap-1.5 w-full">
            <div class="flex items-center justify-between gap-2">
              <span class="font-sans text-[11px] font-medium text-neutral-600">
                {{ pick('VIP Label', 'Label VIP') }}
              </span>
              <div class="flex items-center gap-1">
                <button
                  v-for="preset in ['VIP', 'VVIP', 'KOL', 'Press']"
                  :key="preset"
                  type="button"
                  @click="vipLabel = preset"
                  class="px-1.5 py-[1px] rounded-[4px] text-[10px] font-medium transition-colors cursor-pointer"
                  :class="vipLabel === preset
                    ? 'bg-black text-white'
                    : 'bg-black/[0.06] text-neutral-600 hover:bg-black/10 hover:text-black'"
                >
                  {{ preset }}
                </button>
              </div>
            </div>
            <div class="relative flex items-center w-full">
              <input
                v-model="vipLabel"
                type="text"
                maxlength="24"
                :placeholder="pick('VIP (or e.g. VVIP, Friends & Family)', 'VIP (atau mis. VVIP, Friends & Family)')"
                class="w-full h-[32px] pl-2.5 pr-[34px] rounded-[7px] bg-white border border-black/[0.1] text-[12px] text-black outline-none focus:border-black transition-colors"
              />
              <AiRefineButton
                :text="vipLabel"
                field-role="VIP tier label"
                :widget-type="passMode === 'queue' ? 'LiveQueuePass' : 'GuestEPass'"
                @apply="vipLabel = $event"
              />
            </div>
          </div>

          <!-- Canvas Preview Badge Selector -->
          <div class="flex items-center justify-between gap-2 pt-2.5 border-t border-black/[0.06] w-full">
            <span class="font-sans text-[11px] font-medium text-neutral-600">
              {{ pick('Preview Badge', 'Pratinjau Label') }}
            </span>
            <div class="grid grid-cols-2 gap-1 p-0.5 rounded-[7px] bg-black/[0.05] w-[144px]">
              <button
                type="button"
                @click="vipPreviewTier = 'Public'"
                class="h-[24px] rounded-[5px] text-[11px] font-medium transition-all cursor-pointer truncate px-1.5"
                :class="vipPreviewTier === 'Public' ? 'bg-white text-black shadow-xs' : 'text-neutral-500 hover:text-black'"
              >
                {{ pick('Public', 'Umum') }}
              </button>
              <button
                type="button"
                @click="vipPreviewTier = 'VIP'"
                class="h-[24px] rounded-[5px] text-[11px] font-medium transition-all cursor-pointer truncate px-1.5"
                :class="vipPreviewTier === 'VIP' ? 'bg-white text-[#0D72CB] shadow-xs' : 'text-neutral-500 hover:text-black'"
              >
                {{ vipLabel }}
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

          <!-- Optional Special VIP E-Pass & PDF Ticket Banner Image -->
          <div class="flex flex-col gap-[8px] pt-2.5 border-t border-black/[0.06] w-full">
            <div class="flex items-center justify-between gap-2">
              <div class="flex flex-col gap-[1px] min-w-0">
                <span class="font-sans font-medium text-[12px] leading-[16px] text-black">
                  {{ pick('VIP E-Pass Banner', 'Banner E-Pass VIP') }}
                </span>
                <span class="font-sans text-[10.5px] leading-[14px] text-neutral-500">
                  {{ pick('Custom banner shown on VIP E-Pass & PDF Ticket.', 'Banner khusus untuk E-Pass & Tiket PDF tamu VIP.') }}
                </span>
              </div>
              <button
                v-if="vipBannerUrl"
                type="button"
                @click="clearVipBanner"
                class="text-[10.5px] font-medium text-neutral-500 hover:text-black cursor-pointer bg-transparent border-0 p-0 shrink-0"
              >
                {{ pick('Remove', 'Hapus') }}
              </button>
            </div>
            <div
              v-if="vipBannerUrl"
              class="relative w-full h-[76px] rounded-[8px] overflow-hidden border border-black/10 bg-neutral-100"
            >
              <img
                :src="vipBannerUrl"
                alt="VIP pass banner preview"
                class="w-full h-full object-cover"
              />
            </div>
            <button
              type="button"
              @click="triggerVipBannerUpload"
              :disabled="isUploadingVipBanner"
              class="apple-glass-btn w-full h-[32px] px-2.5 rounded-[8px] text-[11.5px] font-medium text-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Upload class="w-3.5 h-3.5" />
              <span>{{ isUploadingVipBanner ? pick('Uploading…', 'Mengupload…') : (vipBannerUrl ? pick('Change VIP Banner', 'Ganti Banner VIP') : pick('Upload VIP Banner', 'Upload Banner VIP')) }}</span>
            </button>
            <input
              ref="vipBannerFileInput"
              type="file"
              accept="image/*"
              class="hidden"
              @change="handleVipBannerFileChange"
            />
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
      </InspectorSection>

      <!-- 6. Action Button (Toggle-to-Expand · Hidden in Live Queue Engraving Mode where QR & orders render directly inline) -->
      <InspectorSection
        v-if="!(isLiveQueueMode && hasEngravingWidgetInProject)"
        :title="pick('Action Button', 'Tombol Aksi')"
        :subtitle="pick('Pinned to the bottom of the screen', 'Menempel di bagian bawah layar')"
        :toggleable="true"
        :enabled="isCtaEnabled"
        @toggle="toggleCta"
      >
        <div class="flex flex-col gap-[32px] w-full">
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
                <div v-if="showIcon" class="flex flex-nowrap overflow-x-auto gap-[8px] items-center -mx-[24px] px-[24px] w-[calc(100%+48px)] pt-1 no-scrollbar">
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
      </InspectorSection>

      <!-- 7. Help Note (Toggle-to-Expand) -->
      <InspectorSection
        :title="pick('Help Note', 'Catatan Bantuan')"
        :subtitle="pick('Optional footer note if guests need help finding their pass', 'Catatan opsional di bawah jika tamu butuh bantuan')"
        :toggleable="true"
        :enabled="showFooterNotice"
        @toggle="toggleFooterNotice"
      >
        <div class="flex flex-col gap-[32px] w-full">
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
      </InspectorSection>

      <!-- Distinct RULES & Companion Shortcuts (Always Last Section, Monochrome 707 Tokens) -->
      <div class="w-full px-[24px] mt-[24px] pt-[12px] pb-[12px] flex flex-col gap-3">
        <div class="inspector-group-header pb-[10px] mb-[6px] flex items-center justify-between gap-2">
          <span class="inline-flex items-center gap-1.5 font-sans text-[13.5px] font-semibold tracking-[-0.01em] text-black">
            <SlidersHorizontal class="size-[13px] text-black/75" />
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
import { useCampaignRules } from '../../composables/useCampaignRules.ts';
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
const { rules: campaignRules, load: loadCampaignRulesNow, patch: patchCampaignRules } = useCampaignRules(() => editorStore.currentProjectId);

const currentWidget = computed(() => {
  const selected = editorStore.currentPage.widget_tree.find(w => w.id === editorStore.selectedWidgetId);
  if (selected && (selected.type === 'GuestEPass' || selected.type === 'LiveQueuePass')) return selected;
  return editorStore.currentPage.widget_tree.find(w => w.type === 'GuestEPass' || w.type === 'LiveQueuePass') || null;
});

const isLiveQueueMode = computed(() => {
  return currentWidget.value?.type === 'LiveQueuePass' || currentWidget.value?.props?.passMode === 'queue';
});

type QueueStatusPhaseKey = 'waiting' | 'almost' | 'calling' | 'expired' | 'dropoff' | 'engraving' | 'ready_pickup' | 'completed';

interface QueuePhaseMeta {
  key: QueueStatusPhaseKey;
  previewState: 'dropoff' | 'green' | 'yellow' | 'calling' | 'black' | 'ready_pickup' | 'completed';
  enLabel: string;
  idLabel: string;
  headline: string;
  subtext: string;
  stayHeadline: string;
  staySubtext: string;
}

const hasEngravingWidgetInProject = computed(() =>
  editorStore.pages.some(p => (p.widget_tree || []).some(w => w.type === 'EngravingOrder' && !w.isHidden))
);

const engravingFlowMode = computed<'dropoff_pickup' | 'self_line'>({
  get: () => {
    const widgetMode = currentWidget.value?.props?.engravingFlowMode;
    if (widgetMode === 'self_line' || widgetMode === 'dropoff_pickup') return widgetMode;
    return campaignRules.value?.door?.doorFlowMode === 'service_line' ? 'self_line' : 'dropoff_pickup';
  },
  set: (val: 'dropoff_pickup' | 'self_line') => {
    if (!currentWidget.value) return;
    const curPreview = currentWidget.value.props?.previewState;
    const patch: Record<string, any> = { engravingFlowMode: val };
    if (val === 'self_line' && curPreview === 'ready_pickup') {
      patch.previewState = 'completed';
    } else if (val === 'dropoff_pickup' && curPreview === 'completed') {
      patch.previewState = 'ready_pickup';
    }
    editorStore.updateWidgetProps(currentWidget.value.id, patch);

    // Keep any sibling LiveQueuePass widgets in this project synced
    for (const p of editorStore.pages) {
      for (const w of p.widget_tree || []) {
        if ((w.type === 'LiveQueuePass' || w.props?.passMode === 'queue') && w.id !== currentWidget.value.id) {
          editorStore.updateWidgetProps(w.id, { engravingFlowMode: val });
        }
      }
    }

    // Auto-sync Hub Rules -> Scanner & Exit Flow so Hub Scanner, Gate Scanner & Live Pass all switch in 1 click
    const targetDoorFlow = val === 'self_line' ? 'service_line' : 'service_dropoff';
    if (editorStore.currentProjectId) {
      void loadCampaignRulesNow().then(() => {
        patchCampaignRules((draft) => {
          draft.door.doorFlowMode = targetDoorFlow;
        }, { debounceMs: 0 });
      });
    }
  }
});

const STANDARD_QUEUE_PHASES: QueuePhaseMeta[] = [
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

const ENGRAVING_SERVICE_PHASES: QueuePhaseMeta[] = [
  {
    key: 'dropoff',
    previewState: 'dropoff',
    enLabel: 'Drop-Off QR',
    idLabel: 'QR Drop-Off',
    headline: 'READY FOR\nDROP-OFF',
    subtext: 'Show this QR to the engraver',
    stayHeadline: 'READY FOR\nDROP-OFF',
    staySubtext: 'Show this QR to the engraver'
  },
  {
    key: 'waiting',
    previewState: 'green',
    enLabel: 'In Queue',
    idLabel: 'Antrean',
    headline: 'RELAX & EXPLORE',
    subtext: 'You’re in queue',
    stayHeadline: 'STAY IN LINE',
    staySubtext: 'Your item is queued for engraving'
  },
  {
    key: 'engraving',
    previewState: 'yellow',
    enLabel: 'Engraving',
    idLabel: 'Diukir',
    headline: 'NOW ENGRAVING',
    subtext: 'Your order is being engraved now',
    stayHeadline: 'NOW ENGRAVING',
    staySubtext: 'Your order is being engraved now'
  },
  {
    key: 'ready_pickup',
    previewState: 'ready_pickup',
    enLabel: 'Pickup QR',
    idLabel: 'QR Ambil',
    headline: 'READY FOR\nPICKUP',
    subtext: 'Show your QR at the counter to collect',
    stayHeadline: 'READY FOR\nPICKUP',
    staySubtext: 'Show your QR at the counter to collect'
  }
];

const ENGRAVING_SELF_LINE_PHASES: QueuePhaseMeta[] = [
  {
    key: 'dropoff',
    previewState: 'dropoff',
    enLabel: 'Line QR',
    idLabel: 'QR Masuk',
    headline: 'READY FOR\nENGRAVING LINE',
    subtext: 'Show this QR to the line host',
    stayHeadline: 'READY FOR\nENGRAVING LINE',
    staySubtext: 'Show this QR to the line host'
  },
  {
    key: 'waiting',
    previewState: 'green',
    enLabel: 'In Line',
    idLabel: 'Di Barisan',
    headline: 'YOU’RE IN\nTHE LINE',
    subtext: 'Open your order when you reach the engraver',
    stayHeadline: 'YOU’RE IN\nTHE LINE',
    staySubtext: 'Open your order when you reach the engraver'
  },
  {
    key: 'engraving',
    previewState: 'yellow',
    enLabel: 'Engraving',
    idLabel: 'Diukir',
    headline: 'NOW ENGRAVING',
    subtext: 'Show your order screen to the engraver',
    stayHeadline: 'NOW ENGRAVING',
    staySubtext: 'Show your order screen to the engraver'
  },
  {
    key: 'completed',
    previewState: 'completed',
    enLabel: 'Finished',
    idLabel: 'Selesai',
    headline: 'ENGRAVING\nCOMPLETE',
    subtext: 'Thank you — enjoy your item!',
    stayHeadline: 'ENGRAVING\nCOMPLETE',
    staySubtext: 'Thank you — enjoy your item!'
  }
];

const visibleQueueStatusPhases = computed(() => {
  if (!hasEngravingWidgetInProject.value) return STANDARD_QUEUE_PHASES;
  return engravingFlowMode.value === 'self_line' ? ENGRAVING_SELF_LINE_PHASES : ENGRAVING_SERVICE_PHASES;
});

const ALL_QUEUE_PHASES = [...ENGRAVING_SERVICE_PHASES, ...ENGRAVING_SELF_LINE_PHASES, ...STANDARD_QUEUE_PHASES];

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
  if (hasEngravingWidgetInProject.value) {
    if (!st || st === 'dropoff' || st === 'red' || st === 'black') return 'dropoff';
    if (st === 'green') return 'waiting';
    if (st === 'yellow' || st === 'engraving' || st === 'in_progress') return 'engraving';
    if (engravingFlowMode.value === 'self_line') {
      if (st === 'completed' || st === 'ready_pickup' || st === 'calling') return 'completed';
    } else if (st === 'ready_pickup' || st === 'calling' || st === 'completed') {
      return 'ready_pickup';
    }
    return 'dropoff';
  }
  if (st === 'yellow') return 'almost';
  if (st === 'calling') return 'calling';
  if (st === 'red' || st === 'black') return 'expired';
  return 'waiting';
}

watch(
  [() => currentWidget.value?.props?.previewState, hasEngravingWidgetInProject, engravingFlowMode],
  ([st]) => {
    activeQueueStatusPhase.value = phaseFromPreviewState(st);
  },
  { immediate: true }
);

const activeQueuePhaseDefaults = computed(() => {
  const base = visibleQueueStatusPhases.value.find(p => p.key === activeQueueStatusPhase.value)
    || ALL_QUEUE_PHASES.find(p => p.key === activeQueueStatusPhase.value)
    || visibleQueueStatusPhases.value[0];
  if (!hasEngravingWidgetInProject.value && queueStyle.value === 'stay_in_line') {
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
  const meta = visibleQueueStatusPhases.value.find(p => p.key === phaseKey)
    || ALL_QUEUE_PHASES.find(p => p.key === phaseKey);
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
const vipBannerFileInput = ref<HTMLInputElement | null>(null);
const isUploadingVipBanner = ref(false);
const vipBannerUrl = computed(() => String(currentWidget.value?.props?.vipBannerUrl || '').trim());

function triggerVipBannerUpload() {
  vipBannerFileInput.value?.click();
}

async function handleVipBannerFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input?.files?.[0];
  if (!file || !currentWidget.value) return;
  isUploadingVipBanner.value = true;
  try {
    const uploaded = await uploadMediaDirectly({ file, title: file.name });
    const url = uploaded?.url;
    if (url) {
      editorStore.updateWidgetProps(currentWidget.value.id, {
        showHeaderBanner: true,
        vipBannerUrl: url
      });
    }
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Could not upload VIP banner image.', 'Gagal mengupload gambar banner VIP.'));
  } finally {
    isUploadingVipBanner.value = false;
    if (input) input.value = '';
  }
}

function clearVipBanner() {
  if (!currentWidget.value) return;
  editorStore.updateWidgetProps(currentWidget.value.id, { vipBannerUrl: '' });
}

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

const vipLabel = computed<string>({
  get: () => String(currentWidget.value?.props?.vipLabel || '').trim() || 'VIP',
  set: (val: string) => {
    if (currentWidget.value) {
      const cleaned = val.slice(0, 24);
      editorStore.updateWidgetProps(currentWidget.value.id, { vipLabel: cleaned });
    }
  }
});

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
