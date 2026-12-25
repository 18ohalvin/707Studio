<template>
  <div
    class="w-full flex flex-col font-sans font-normal tracking-normal"
    :class="embeddedInModal ? 'flex-1 min-h-0 overflow-hidden' : 'gap-5 pt-1 pb-20'"
    @click="activeInfoKey = null; showPresetsMenu = false"
  >
    <!-- Standalone Header Row (Hidden when embedded in unified 3-tab Project Settings modal) -->
    <div v-if="!embeddedInModal" class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="min-w-0">
        <h2
          v-if="!embeddedInModal"
          class="text-[20px] font-medium tracking-[-0.02em] leading-tight"
          :class="isDark ? 'text-white' : 'text-[#111111]'"
        >
          {{ activePanelTab === 'operations' ? pick('Live Queue & Room', 'Pantau Antrean & Ruangan') : t('pageTitle') }}
        </h2>
        <p class="text-[12px] truncate" :class="[isDark ? 'text-white/50' : 'text-[#6e6e73]', embeddedInModal ? '' : 'mt-1']">
          {{ liveRulesSummary }}
        </p>
      </div>

      <div class="flex items-center gap-2 shrink-0 flex-wrap">
        <!-- Live Monitor Toggle (only shown when Live Queue is active) -->
        <button
          v-if="showLiveMonitorOption"
          type="button"
          @click="activePanelTab = activePanelTab === 'operations' ? 'settings' : 'operations'"
          class="editor-glass-btn h-[32px] px-3 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press"
          :class="isDark ? 'is-dark' : ''"
        >
          <Users v-if="activePanelTab === 'settings'" class="w-3.5 h-3.5 text-[#0D72CB]" />
          <SlidersHorizontal v-else class="w-3.5 h-3.5 text-[#0D72CB]" />
          <span>{{ activePanelTab === 'settings' ? pick('Live Monitor', 'Pantau Langsung') : pick('Edit Rules', 'Edit Aturan') }}</span>
        </button>

        <!-- Compact Presets Dropdown -->
        <div v-if="activePanelTab === 'settings'" class="relative" @click.stop>
          <button
            type="button"
            @click="showPresetsMenu = !showPresetsMenu"
            class="editor-glass-btn h-[32px] px-3 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press"
            :class="isDark ? 'is-dark' : ''"
          >
            <Sparkles class="w-3.5 h-3.5 text-[#0D72CB]" />
            <span>{{ activePresetLabel || t('presets') }}</span>
            <ChevronDown class="w-3 h-3 opacity-55" />
          </button>

          <div
            v-if="showPresetsMenu"
            class="editor-glass-popover absolute right-0 top-full mt-2 w-[264px] p-1.5 rounded-[16px] z-40 animate-apple-pop flex flex-col gap-0.5"
            :class="isDark ? 'is-dark text-white' : 'text-[#111111]'"
          >
            <div class="px-2.5 pt-1.5 pb-1 text-[10px] uppercase tracking-[0.06em] font-medium" :class="isDark ? 'text-white/40' : 'text-[#6e6e73]'">
              {{ t('presets') }}
            </div>
            <button
              v-for="preset in EVENT_PRESETS"
              :key="preset.id"
              type="button"
              @click="applyPreset(preset.id)"
              class="w-full px-2.5 py-2 rounded-[10px] text-left transition-colors cursor-pointer flex flex-col gap-0.5"
              :class="isDark ? 'hover:bg-white/[0.08]' : 'hover:bg-black/[0.045]'"
            >
              <span class="text-[12.5px] font-medium leading-tight">{{ preset.label }}</span>
              <span class="text-[11px] leading-snug" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">{{ preset.summary }}</span>
            </button>
          </div>
        </div>

        <!-- Dirty-Aware Save Changes Button -->
        <button
          type="button"
          @click="saveSettings"
          :disabled="isSaving"
          class="h-[32px] px-4 rounded-full text-[12px] font-medium cursor-pointer disabled:opacity-40 inline-flex items-center gap-1.5 apple-press transition-all"
          :class="[
            hasUnsavedChanges ? 'editor-primary-btn' : 'editor-glass-btn',
            isDark ? 'is-dark' : ''
          ]"
        >
          <span v-if="hasUnsavedChanges && !isSaving" class="size-1.5 rounded-full bg-[#0D72CB]" />
          <Check v-else class="w-3.5 h-3.5 opacity-75" />
          <span>{{ isSaving ? t('saving') : (hasUnsavedChanges ? t('saveChanges') : t('saved')) }}</span>
        </button>
      </div>
    </div>

    <!-- Scrollable Body Container (Matches Campaign Info modal body padding 1:1 when embedded) -->
    <div :class="embeddedInModal ? 'flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 py-5' : ''">
    <!-- ============================================================== -->
    <!-- TAB 1: LIVE QUEUE & VENUE (Real-Time Operations Monitor)       -->
    <!-- ============================================================== -->
    <div v-if="activePanelTab === 'operations'" class="flex flex-col gap-4">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        <!-- Card 1: Venue Headcount & Capacity Meter -->
        <div class="studio-glass-card p-5 sm:p-6 flex flex-col justify-between gap-5" :class="isDark ? 'is-dark text-white' : 'text-[#111111]'">
          <div>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-1.5">
                <span class="text-[11px] uppercase tracking-normal font-medium" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('People Inside', 'Tamu di Dalam') }}</span>
                <!-- Info Tooltip -->
                <div class="relative inline-flex items-center" @click.stop>
                  <button
                    type="button"
                    @click="toggleInfo('headcount')"
                    class="size-4 rounded-full flex items-center justify-center transition-colors cursor-pointer"
                    :class="isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-400 hover:text-black'"
                  >
                    <Info class="w-3 h-3" />
                  </button>
                  <div
                    v-if="activeInfoKey === 'headcount'"
                    class="absolute bottom-full left-0 mb-2 w-60 p-2.5 rounded-[10px] bg-black text-white text-[11px] font-light leading-snug shadow-xl z-30 animate-apple-pop"
                  >
                    {{ pick('Live count of guests currently inside compared to your room limit. Updates each time someone scans in or out.', 'Jumlah tamu di dalam ruangan secara langsung dibanding batas ruangan. Diperbarui setiap ada scan masuk/keluar.') }}
                    <div class="absolute top-full left-4 border-4 border-transparent border-t-black" />
                  </div>
                </div>
              </div>

              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border" :class="isDark ? 'bg-white/10 text-white border-white/15' : 'bg-black/5 text-neutral-700 border-black/10'">
                <span class="size-1.5 rounded-full" :style="{ backgroundColor: barColor }" />
                {{ capacityPercent >= 100 ? pick('Room Full', 'Ruangan Penuh') : pick('Open for Entry', 'Bisa Masuk') }}
              </span>
            </div>

            <div class="flex items-baseline justify-between gap-2 mt-4">
              <div class="flex items-baseline gap-2">
                <span class="text-[34px] sm:text-[38px] leading-none font-medium font-sans tabular-nums" :class="isDark ? 'text-white' : 'text-black'">{{ insideCount }}</span>
                <span class="text-[13px] text-neutral-400 font-light">/ {{ form.maxCapacity }} {{ pick('guests inside', 'tamu di dalam') }}</span>
              </div>

              <div class="text-right">
                <span class="text-[20px] sm:text-[22px] font-medium font-sans tabular-nums" :style="{ color: barColor }">
                  {{ Math.max(0, form.maxCapacity - insideCount) }}
                </span>
                <span class="text-[11px] text-neutral-400 block font-light">{{ pick('spots left', 'sisa slot') }}</span>
              </div>
            </div>

            <!-- Capacity Progress Bar -->
            <div class="w-full mt-3 flex flex-col gap-1.5">
              <div class="w-full h-[7px] rounded-full overflow-hidden" :class="isDark ? 'bg-white/10' : 'bg-black/[0.06]'">
                <div
                  class="h-full rounded-full transition-all duration-500 ease-out"
                  :style="{ width: `${capacityPercent}%`, backgroundColor: barColor }"
                />
              </div>
              <div class="flex items-center justify-between text-[11px] font-light" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">
                <span>{{ pick('{n}% full', '{n}% terisi', { n: capacityPercent }) }}</span>
                <span>{{ pick('Limit: {n} guests', 'Batas: {n} tamu', { n: form.maxCapacity }) }}</span>
              </div>
            </div>
          </div>

          <div class="pt-2.5 border-t flex items-center justify-end text-[11.5px]" :class="isDark ? 'border-white/10' : 'border-black/5'">
            <button 
              type="button" 
              @click="activePanelTab = 'settings'" 
              class="underline underline-offset-2 cursor-pointer font-light"
              :class="isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-500 hover:text-black'"
            >
              {{ pick('Change limit →', 'Ubah batas →') }}
            </button>
          </div>
        </div>

        <!-- Card 2: Gate Queue Operations (Strictly Read-Only Monitor — No calling buttons) -->
        <div class="p-5 sm:p-6 rounded-[16px] border flex flex-col justify-between gap-5 shadow-xs" :class="isDark ? 'border-white/10 bg-[#212121] text-white' : 'border-black/10 bg-white text-black'">
          <div>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-1.5">
                <span class="text-[11px] uppercase tracking-normal font-medium" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Door Queue', 'Antrean Pintu') }}</span>
                <!-- Info Tooltip -->
                <div class="relative inline-flex items-center" @click.stop>
                  <button
                    type="button"
                    @click="toggleInfo('gate_status')"
                    class="size-4 rounded-full flex items-center justify-center transition-colors cursor-pointer"
                    :class="isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-400 hover:text-black'"
                  >
                    <Info class="w-3 h-3" />
                  </button>
                  <div
                    v-if="activeInfoKey === 'gate_status'"
                    class="absolute bottom-full left-0 mb-2 w-64 p-2.5 rounded-[10px] bg-black text-white text-[11px] font-light leading-snug shadow-xl z-30 animate-apple-pop"
                  >
                    {{ pick('Live view of the queue. Your door staff call numbers and scan guests directly in Door Scanner.', 'Pantauan antrean langsung. Tim pintu memanggil nomor dan scan tamu langsung dari Door Scanner.') }}
                    <div class="absolute top-full left-4 border-4 border-transparent border-t-black" />
                  </div>
                </div>
              </div>

              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border" :class="isDark ? 'bg-white/10 text-neutral-300 border-white/15' : 'bg-neutral-100 text-neutral-700 border-black/10'">
                <span class="size-1.5 rounded-full bg-moss-600 animate-pulse" />
                {{ pick('Live View', 'Pantauan Langsung') }}
              </span>
            </div>

            <div class="grid grid-cols-2 gap-3 mt-4">
              <!-- Currently Serving Readout -->
              <div class="p-3.5 rounded-[12px] border flex flex-col" :class="isDark ? 'bg-white/[0.04] border-white/10 text-white' : 'bg-neutral-50 border-black/5 text-black'">
                <span class="text-[10.5px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Now Calling', 'Sedang Dipanggil') }}</span>
                <span class="text-[28px] sm:text-[32px] font-medium font-sans tabular-nums leading-tight mt-0.5" :class="isDark ? 'text-white' : 'text-black'">
                  #{{ form.currentCalledNumber }}
                </span>
              </div>

              <!-- Waiting in Queue Readout -->
              <div class="p-3.5 rounded-[12px] border flex flex-col" :class="isDark ? 'bg-white/[0.04] border-white/10 text-white' : 'bg-neutral-50 border-black/5 text-black'">
                <span class="text-[10.5px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Waiting', 'Menunggu') }}</span>
                <span class="text-[28px] sm:text-[32px] font-medium font-sans tabular-nums leading-tight mt-0.5" :class="isDark ? 'text-white' : 'text-black'">
                  {{ waitingCount }}
                </span>
              </div>
            </div>
          </div>

          <!-- Launch Scanner Shortcut -->
          <div class="pt-2.5 border-t flex items-center justify-between" :class="isDark ? 'border-white/10' : 'border-black/5'">
            <span class="text-[11.5px] text-neutral-400 font-light">{{ pick('Door Scanner', 'Scanner Pintu') }}</span>
            <a
              :href="scannerHref"
              target="_blank"
              rel="noopener"
              class="h-[34px] px-3.5 rounded-[9px] text-[12px] font-medium flex items-center gap-1.5 transition-colors apple-press cursor-pointer shadow-xs"
              :class="isDark ? 'bg-white text-black hover:bg-neutral-200' : 'bg-black text-white hover:bg-neutral-800'"
            >
              <ScanLine class="w-3.5 h-3.5" />
              <span>{{ pick('Open Door Scanner', 'Buka Door Scanner') }}</span>
              <ArrowUpRight class="w-3 h-3" :class="isDark ? 'text-black/60' : 'text-neutral-400'" />
            </a>
          </div>
        </div>
      </div>

      <!-- Card 3: Notification Readiness & Health Status -->
      <div class="p-5 rounded-[16px] border flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs" :class="isDark ? 'border-white/10 bg-[#212121] text-white' : 'border-black/10 bg-white text-black'">
        <div class="flex items-center gap-3">
          <div class="size-9 rounded-[10px] flex items-center justify-center shrink-0" :class="isDark ? 'bg-white/10 text-white' : 'bg-neutral-100 text-neutral-700'">
            <BellRing class="w-4 h-4" />
          </div>
          <div class="flex items-center gap-2.5 text-[12.5px]">
            <span class="font-medium" :class="isDark ? 'text-white' : 'text-black'">{{ pick('Guest Messages:', 'Pesan Tamu:') }}</span>
            <span class="flex items-center gap-1 font-light" :class="isDark ? 'text-neutral-300' : 'text-neutral-600'">
              <span class="size-1.5 rounded-full" :class="form.emailNotificationEnabled !== false ? 'bg-moss-600' : 'bg-neutral-300'" />
              Email {{ form.emailNotificationEnabled !== false ? pick('On', 'Aktif') : pick('Off', 'Nonaktif') }}
            </span>
            <span class="text-neutral-300">•</span>
            <span class="flex items-center gap-1 font-light" :class="isDark ? 'text-neutral-300' : 'text-neutral-600'">
              <span class="size-1.5 rounded-full" :class="form.waEnabled && form.waConnection?.connected ? 'bg-moss-600' : 'bg-neutral-300'" />
              WhatsApp {{ form.waEnabled && form.waConnection?.connected ? pick('On', 'Aktif') : pick('Off', 'Nonaktif') }}
            </span>
          </div>
        </div>

        <button
          type="button"
          @click="activePanelTab = 'settings'"
          class="h-[32px] px-3 rounded-[8px] border text-[12px] font-medium flex items-center gap-1 transition-colors cursor-pointer shrink-0"
          :class="isDark ? 'border-white/15 bg-white/5 text-white hover:bg-white/10' : 'border-black/15 hover:bg-black/5 text-neutral-700'"
        >
          <span>{{ pick('Manage Notifications →', 'Atur Notifikasi →') }}</span>
        </button>
      </div>
    </div>

    <!-- ============================================================== -->
    <!-- TAB 2: MODULAR CAMPAIGN RULES & NOTIFICATIONS ENGINE           -->
    <!-- ============================================================== -->
    <ModularRulesEngine
      v-else
      :form="form"
      :campaign-goal="campaignGoal"
      :pages="pages"
      :dark="isDark"
      :sending-reminders="isSendingReminders"
      :allowlist-stats="allowlistStats"
      :initial-group="initialGroup"
      :hide-nav="embeddedInModal"
      @open-qr-modal="openWhatsAppQrModal"
      @disconnect-wa="disconnectWhatsAppDevice"
      @open-gateway-modal="openLinkModal"
      @open-test-modal="openTestModal"
      @open-logs-modal="openLogsModal"
      @open-wa-templates="openWaTemplatesModal($event)"
      @open-email-studio="openEmailDesignInStudio($event)"
      @send-reminders="handleSendReminders"
      @open-allowlist-import="showAllowlistModal = true"
      @open-invited-list="emit('open-invited-list')"
    />
    </div>

    <!-- Unified Sticky Modal Footer (Pixel-identical to Campaign Info tab) -->
    <footer
      v-if="embeddedInModal"
      class="px-5 sm:px-6 py-3.5 border-t-[0.5px] flex flex-wrap items-center justify-between gap-3 shrink-0 select-none"
      :class="isDark ? 'border-white/[0.09] bg-[#181818]' : 'border-black/[0.08] bg-[#F2F2F2]'"
    >
      <div class="flex items-center gap-2.5 min-w-0 flex-1">
        <span class="text-[11.5px] truncate" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
          {{ liveRulesSummary }}
        </span>

        <!-- Live Monitor Toggle (only shown when Live Queue is active) -->
        <button
          v-if="showLiveMonitorOption"
          type="button"
          @click="activePanelTab = activePanelTab === 'operations' ? 'settings' : 'operations'"
          class="editor-glass-btn h-[28px] px-2.5 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press shrink-0"
          :class="isDark ? 'is-dark' : ''"
        >
          <Users v-if="activePanelTab === 'settings'" class="w-3 h-3 text-[#0D72CB]" />
          <SlidersHorizontal v-else class="w-3 h-3 text-[#0D72CB]" />
          <span>{{ activePanelTab === 'settings' ? pick('Live Monitor', 'Pantau Langsung') : pick('Edit Rules', 'Edit Aturan') }}</span>
        </button>

        <!-- Compact Presets Popover (Opens Upward) -->
        <div v-if="activePanelTab === 'settings'" class="relative shrink-0" @click.stop>
          <button
            type="button"
            @click="showPresetsMenu = !showPresetsMenu"
            class="editor-glass-btn h-[28px] px-2.5 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer apple-press"
            :class="isDark ? 'is-dark' : ''"
          >
            <Sparkles class="w-3 h-3 text-[#0D72CB]" />
            <span>{{ activePresetLabel || t('presets') }}</span>
            <ChevronDown class="w-3 h-3 opacity-55 rotate-180" />
          </button>

          <div
            v-if="showPresetsMenu"
            class="editor-glass-popover absolute left-0 bottom-full mb-2 w-[264px] p-1.5 rounded-[16px] z-40 animate-apple-pop flex flex-col gap-0.5"
            :class="isDark ? 'is-dark text-white' : 'text-[#111111]'"
          >
            <div class="px-2.5 pt-1.5 pb-1 text-[10px] uppercase tracking-[0.06em] font-medium" :class="isDark ? 'text-white/40' : 'text-[#6e6e73]'">
              {{ t('presets') }}
            </div>
            <button
              v-for="preset in EVENT_PRESETS"
              :key="preset.id"
              type="button"
              @click="applyPreset(preset.id)"
              class="w-full px-2.5 py-2 rounded-[10px] text-left transition-colors cursor-pointer flex flex-col gap-0.5"
              :class="isDark ? 'hover:bg-white/[0.08]' : 'hover:bg-black/[0.045]'"
            >
              <span class="text-[12.5px] font-medium leading-tight">{{ preset.label }}</span>
              <span class="text-[11px] leading-snug" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">{{ preset.summary }}</span>
            </button>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <button
          type="button"
          @click="emit('close')"
          class="editor-glass-btn h-[32px] px-3.5 rounded-full text-[12px] font-medium cursor-pointer apple-press"
          :class="isDark ? 'is-dark' : ''"
        >
          {{ pick('Close', 'Tutup') }}
        </button>
        <button
          type="button"
          @click="saveSettings"
          :disabled="isSaving"
          class="h-[32px] px-4 rounded-full text-[12px] font-medium cursor-pointer disabled:opacity-40 inline-flex items-center gap-1.5 apple-press transition-all"
          :class="[
            hasUnsavedChanges ? 'editor-primary-btn' : 'editor-glass-btn',
            isDark ? 'is-dark' : ''
          ]"
        >
          <span v-if="hasUnsavedChanges && !isSaving" class="size-1.5 rounded-full bg-[#0D72CB]" />
          <Check v-else class="w-3.5 h-3.5 opacity-75" />
          <span>{{ isSaving ? t('saving') : (hasUnsavedChanges ? t('saveChanges') : t('saved')) }}</span>
        </button>
      </div>
    </footer>

    <!-- Shared Invited Guest Database Import Modal -->
    <AllowlistImportModal
      :is-open="showAllowlistModal"
      :page-id="pageId"
      :existing-count="allowlistStats.total"
      :dark="isDark"
      @close="showAllowlistModal = false"
      @imported="(res) => { allowlistStats = res.stats; }"
      @toast="(msg) => emit('toast', msg)"
    />

    <!-- WhatsApp Message Editor + Live iOS Chat Preview Modal -->
    <WhatsAppTemplatesModal
      :is-open="showWaTemplatesModal"
      :wa-templates="form.waTemplates"
      :rules="form.rules"
      :campaign-name="campaignTitle"
      :sender-phone="form.waConnection?.formattedNumber || form.waConnection?.phoneNumber || ''"
      :initial-key="waTemplatesInitialKey"
      :dark="isDark"
      @close="showWaTemplatesModal = false"
      @open-test-modal="() => { showWaTemplatesModal = false; openTestModal(); }"
    />

    <!-- ============================================================== -->
    <!-- MODAL 1: WhatsApp Web Linked Device QR Scanner (Baileys)        -->
    <!-- ============================================================== -->
    <div
      v-if="showWhatsAppQrModal"
      class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 animate-apple-fade"
      @click.self="closeWhatsAppQrModal"
    >
      <div
        class="studio-glass-modal w-full max-w-[580px] overflow-hidden flex flex-col font-sans tracking-normal animate-apple-pop"
        :class="isDark ? 'is-dark text-white' : 'text-black'"
      >
        <div
          class="p-6 border-b flex items-center justify-between"
          :class="isDark ? 'border-white/10 bg-white/[0.02]' : 'border-black/10 bg-neutral-50/50'"
        >
          <div class="flex items-center gap-3">
            <div
              class="size-10 rounded-[12px] flex items-center justify-center shadow-xs"
              :class="isDark ? 'bg-white text-black' : 'bg-black text-white'"
            >
              <QrCode class="w-5 h-5" />
            </div>
            <div>
              <h3 class="text-[17px] font-medium tracking-tight" :class="isDark ? 'text-white' : 'text-black'">{{ pick('Connect WhatsApp', 'Hubungkan WhatsApp') }}</h3>
              <p class="text-[12px]" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Scan the QR code from WhatsApp Settings › Linked Devices.', 'Scan kode QR dari Pengaturan WhatsApp › Perangkat Tertaut.') }}</p>
            </div>
          </div>
          <button
            type="button"
            @click="closeWhatsAppQrModal"
            class="size-8 rounded-[8px] flex items-center justify-center cursor-pointer transition-colors"
            :class="isDark ? 'hover:bg-white/10 text-neutral-400 hover:text-white' : 'hover:bg-black/5 text-neutral-400 hover:text-black'"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Error Alert if any -->
        <div v-if="waDeviceStatus.error" class="mx-6 mt-5 p-3.5 rounded-[12px] bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/40 flex items-start justify-between gap-3 text-red-800 dark:text-red-300 text-[12px]">
          <div class="flex items-start gap-2">
            <AlertTriangle class="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{{ waDeviceStatus.error }}</span>
          </div>
          <button type="button" @click="openWhatsAppQrModal" class="px-2.5 py-1 rounded-[6px] bg-red-100 dark:bg-red-900/50 hover:bg-red-200 dark:hover:bg-red-900/80 font-medium text-[11px] shrink-0 cursor-pointer">
            {{ pick('Try again', 'Coba lagi') }}
          </button>
        </div>

        <div class="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <!-- Steps -->
          <div class="flex flex-col gap-3.5 text-[12.5px]" :class="isDark ? 'text-neutral-300' : 'text-neutral-700'">
            <div class="flex items-start gap-2.5">
              <span class="size-5 rounded-full text-[10px] font-medium flex items-center justify-center shrink-0 mt-0.5" :class="isDark ? 'bg-white text-black' : 'bg-black text-white'">1</span>
              <span>{{ pick('Open WhatsApp on your phone', 'Buka WhatsApp di HP kamu') }}</span>
            </div>
            <div class="flex items-start gap-2.5">
              <span class="size-5 rounded-full text-[10px] font-medium flex items-center justify-center shrink-0 mt-0.5" :class="isDark ? 'bg-white text-black' : 'bg-black text-white'">2</span>
              <span>{{ pick('Go to Settings › Linked Devices', 'Buka Pengaturan › Perangkat Tertaut') }}</span>
            </div>
            <div class="flex items-start gap-2.5">
              <span class="size-5 rounded-full text-[10px] font-medium flex items-center justify-center shrink-0 mt-0.5" :class="isDark ? 'bg-white text-black' : 'bg-black text-white'">3</span>
              <span>{{ pick('Tap Link a Device', 'Ketuk Tautkan Perangkat') }}</span>
            </div>
            <div class="flex items-start gap-2.5">
              <span class="size-5 rounded-full text-[10px] font-medium flex items-center justify-center shrink-0 mt-0.5" :class="isDark ? 'bg-white text-black' : 'bg-black text-white'">4</span>
              <span>{{ pick('Point your camera at this QR code', 'Arahkan kamera HP ke kode QR ini') }}</span>
            </div>
          </div>

          <!-- QR Code Frame -->
          <div
            class="flex flex-col items-center justify-center p-4 rounded-[18px] border min-h-[220px]"
            :class="isDark ? 'bg-white/[0.04] border-white/10' : 'bg-neutral-50 border-black/8'"
          >
            <div v-if="waDeviceStatus.qr" class="size-48 bg-white p-2 rounded-[12px] border border-black/10 shadow-xs flex items-center justify-center">
              <img :src="waDeviceStatus.qr" alt="WhatsApp Link QR" class="size-full object-contain" />
            </div>
            <div v-else class="flex flex-col items-center justify-center gap-2 text-neutral-400 py-8">
              <RefreshCw class="w-6 h-6 animate-spin text-neutral-500" />
              <span class="text-[12px]">{{ pick('Creating QR code…', 'Membuat kode QR…') }}</span>
            </div>
          </div>
        </div>

        <div
          class="p-4 border-t flex items-center justify-between text-[11.5px] text-neutral-400"
          :class="isDark ? 'border-white/10 bg-white/[0.02]' : 'border-black/10 bg-neutral-50'"
        >
          <span>{{ pick('Private encrypted connection', 'Koneksi terenkripsi langsung') }}</span>
          <button
            type="button"
            @click="closeWhatsAppQrModal"
            class="font-medium cursor-pointer"
            :class="isDark ? 'text-neutral-300 hover:text-white' : 'text-neutral-600 hover:text-black'"
          >
            {{ pick('Close', 'Tutup') }}
          </button>
        </div>
      </div>
    </div>

    <!-- ============================================================== -->
    <!-- MODAL 2: Advanced Custom Gateway Settings (Fonnte/Wablas/Meta) -->
    <!-- ============================================================== -->
    <div
      v-if="showLinkModal"
      class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 animate-apple-fade"
      @click.self="showLinkModal = false"
    >
      <div
        class="studio-glass-modal w-full max-w-[540px] overflow-hidden flex flex-col font-sans tracking-normal animate-apple-pop"
        :class="isDark ? 'is-dark text-white' : 'text-black'"
      >
        <div
          class="p-6 border-b flex items-center justify-between"
          :class="isDark ? 'border-white/10 bg-white/[0.02]' : 'border-black/10 bg-neutral-50/50'"
        >
          <div>
            <h3 class="text-[17px] font-medium" :class="isDark ? 'text-white' : 'text-black'">{{ pick('Custom WhatsApp Provider', 'Layanan WhatsApp Khusus') }}</h3>
            <p class="text-[12px]" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Connect your own WhatsApp sending service.', 'Hubungkan layanan pengirim WhatsApp milikmu sendiri.') }}</p>
          </div>
          <button
            type="button"
            @click="showLinkModal = false"
            class="size-8 rounded-[8px] flex items-center justify-center cursor-pointer transition-colors"
            :class="isDark ? 'hover:bg-white/10 text-neutral-400 hover:text-white' : 'hover:bg-black/5 text-neutral-400 hover:text-black'"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="p-6 flex flex-col gap-4 overflow-y-auto max-h-[70vh]">
          <div class="flex flex-col gap-1.5">
            <label class="text-[12px] font-medium" :class="isDark ? 'text-neutral-300' : 'text-neutral-600'">{{ pick('Provider', 'Penyedia') }}</label>
            <div class="grid grid-cols-4 gap-2">
              <button
                v-for="p in (['fonnte', 'wablas', 'meta', 'custom'] as const)"
                :key="p"
                type="button"
                @click="onGatewayPresetChange(p)"
                class="h-[34px] rounded-[8px] text-[12px] font-medium capitalize border transition-all cursor-pointer"
                :class="gatewayPreset === p ? (isDark ? 'bg-white text-black border-white shadow-xs' : 'bg-black text-white border-black shadow-xs') : (isDark ? 'bg-white/5 text-neutral-300 border-white/10 hover:bg-white/10' : 'bg-neutral-50 text-neutral-600 border-black/10 hover:bg-neutral-100')"
              >
                {{ p === 'custom' ? pick('Custom', 'Lainnya') : p }}
              </button>
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-[12px] font-medium" :class="isDark ? 'text-neutral-300' : 'text-neutral-600'">{{ pick('Sender Number', 'Nomor Pengirim') }}</label>
            <input
              v-model="linkPhone"
              type="text"
              placeholder="+62 812-3456-7890"
              class="w-full h-[40px] px-3.5 rounded-[10px] border text-[13px] outline-none transition-all font-sans"
              :class="isDark ? 'bg-white/[0.06] border-transparent text-white placeholder:text-neutral-500 focus:border-[#0D72CB]/60 focus:bg-white/[0.1]' : 'bg-neutral-50 border-black/15 text-black placeholder:text-neutral-400 focus:border-black focus:bg-white'"
            />
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-[12px] font-medium inline-flex items-center gap-1.5" :class="isDark ? 'text-neutral-300' : 'text-neutral-600'">
              <span>{{ pick('Service URL', 'Alamat URL Layanan') }}</span>
              <InfoHint
                :text="pick('Find this link in your WhatsApp provider dashboard (filled in automatically for Fonnte and Wablas).', 'Ambil alamat ini dari dasbor layanan WhatsApp kamu (otomatis terisi untuk Fonnte & Wablas).')"
              />
            </label>
            <input
              v-model="linkGatewayUrl"
              type="text"
              class="w-full h-[40px] px-3.5 rounded-[10px] border text-[13px] outline-none transition-all font-sans"
              :class="isDark ? 'bg-white/[0.06] border-transparent text-white placeholder:text-neutral-500 focus:border-[#0D72CB]/60 focus:bg-white/[0.1]' : 'bg-neutral-50 border-black/15 text-black placeholder:text-neutral-400 focus:border-black focus:bg-white'"
            />
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-[12px] font-medium inline-flex items-center gap-1.5" :class="isDark ? 'text-neutral-300' : 'text-neutral-600'">
              <span>{{ pick('Provider Access Key', 'Kunci Akses / Token') }}</span>
              <InfoHint
                :text="pick('Copy the secret key from your Fonnte, Wablas, or Meta account settings.', 'Salin kunci akses dari pengaturan akun Fonnte, Wablas, atau Meta kamu.')"
              />
            </label>
            <input
              v-model="linkApiToken"
              type="password"
              :placeholder="pick('Paste key from provider', 'Tempel kunci akses dari penyedia')"
              class="w-full h-[40px] px-3.5 rounded-[10px] border text-[13px] outline-none transition-all font-sans"
              :class="isDark ? 'bg-white/[0.06] border-transparent text-white placeholder:text-neutral-500 focus:border-[#0D72CB]/60 focus:bg-white/[0.1]' : 'bg-neutral-50 border-black/15 text-black placeholder:text-neutral-400 focus:border-black focus:bg-white'"
            />
          </div>
        </div>

        <div
          class="p-5 border-t flex items-center justify-end gap-2.5"
          :class="isDark ? 'border-white/10 bg-white/[0.02]' : 'border-black/10 bg-neutral-50'"
        >
          <button
            type="button"
            @click="showLinkModal = false"
            class="h-[36px] px-4 rounded-[10px] border text-[12.5px] font-medium cursor-pointer"
            :class="isDark ? 'border-white/15 hover:bg-white/10 text-neutral-300' : 'border-black/15 hover:bg-neutral-100 text-neutral-700'"
          >
            {{ pick('Cancel', 'Batal') }}
          </button>
          <button
            type="button"
            @click="handleConfirmLink"
            :disabled="isLinking"
            class="h-[36px] px-5 rounded-[10px] text-[12.5px] font-medium cursor-pointer shadow-xs disabled:opacity-50"
            :class="isDark ? 'bg-white text-black hover:bg-neutral-200' : 'bg-black text-white hover:bg-neutral-800'"
          >
            {{ isLinking ? pick('Connecting…', 'Menghubungkan…') : pick('Save Connection', 'Simpan Koneksi') }}
          </button>
        </div>
      </div>
    </div>

    <!-- ============================================================== -->
    <!-- MODAL 3: Send Test WhatsApp Message Modal                       -->
    <!-- ============================================================== -->
    <div
      v-if="showTestModal"
      class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 animate-apple-fade"
      @click.self="showTestModal = false"
    >
      <div
        class="studio-glass-modal w-full max-w-[460px] overflow-hidden flex flex-col font-sans tracking-normal animate-apple-pop"
        :class="isDark ? 'is-dark text-white' : 'text-black'"
      >
        <div
          class="p-6 border-b flex items-center justify-between"
          :class="isDark ? 'border-white/10 bg-white/[0.02]' : 'border-black/10 bg-neutral-50/50'"
        >
          <div>
            <h3 class="text-[17px] font-medium" :class="isDark ? 'text-white' : 'text-black'">{{ pick('Send Test Message', 'Kirim Pesan Tes') }}</h3>
            <p class="text-[12px]" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Try sending a sample WhatsApp message to your phone.', 'Coba kirim pesan WhatsApp contoh ke HP kamu.') }}</p>
          </div>
          <button
            type="button"
            @click="showTestModal = false"
            class="size-8 rounded-[8px] flex items-center justify-center cursor-pointer transition-colors"
            :class="isDark ? 'hover:bg-white/10 text-neutral-400 hover:text-white' : 'hover:bg-black/5 text-neutral-400 hover:text-black'"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="p-6 flex flex-col gap-4">
          <div class="flex flex-col gap-1.5">
            <label class="text-[12px] font-medium" :class="isDark ? 'text-neutral-300' : 'text-neutral-600'">{{ pick('Phone Number', 'Nomor WhatsApp') }}</label>
            <input
              v-model="testPhone"
              type="text"
              placeholder="+62 812-3456-7890"
              class="w-full h-[40px] px-3.5 rounded-[10px] border text-[13px] outline-none transition-all font-sans"
              :class="isDark ? 'bg-white/[0.06] border-transparent text-white placeholder:text-neutral-500 focus:border-[#0D72CB]/60 focus:bg-white/[0.1]' : 'bg-neutral-50 border-black/15 text-black placeholder:text-neutral-400 focus:border-black focus:bg-white'"
            />
          </div>

          <div
            class="p-3.5 rounded-[12px] border text-[12px] leading-relaxed"
            :class="isDark ? 'bg-white/[0.04] border-white/10 text-neutral-300' : 'bg-neutral-50 border-black/5 text-neutral-600'"
          >
            {{ pick('Preview:', 'Pratinjau:') }}
            <p class="italic mt-1 font-sans font-light whitespace-pre-wrap" :class="isDark ? 'text-white' : 'text-black'">"{{ testPreviewMessage }}"</p>
          </div>
        </div>

        <div
          class="p-5 border-t flex items-center justify-between"
          :class="isDark ? 'border-white/10 bg-white/[0.02]' : 'border-black/10 bg-neutral-50'"
        >
          <button
            type="button"
            @click="handleDirectWhatsAppOpen"
            class="text-[12px] underline cursor-pointer"
            :class="isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-600 hover:text-black'"
          >
            {{ pick('Open in WhatsApp', 'Buka di WhatsApp') }}
          </button>
          <div class="flex items-center gap-2">
            <button
              type="button"
              @click="showTestModal = false"
              class="h-[36px] px-4 rounded-[10px] border text-[12.5px] font-medium cursor-pointer"
              :class="isDark ? 'border-white/15 hover:bg-white/10 text-neutral-300' : 'border-black/15 hover:bg-neutral-100 text-neutral-700'"
            >
              {{ pick('Cancel', 'Batal') }}
            </button>
            <button
              type="button"
              @click="handleSendTestMessage"
              :disabled="isSendingTest"
              class="h-[36px] px-5 rounded-[10px] text-[12.5px] font-medium cursor-pointer shadow-xs disabled:opacity-50"
              :class="isDark ? 'bg-white text-black hover:bg-neutral-200' : 'bg-black text-white hover:bg-neutral-800'"
            >
              {{ isSendingTest ? pick('Sending…', 'Mengirim…') : pick('Send Test', 'Kirim Tes') }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ============================================================== -->
    <!-- MODAL 4: WhatsApp Notification Delivery Logs Modal              -->
    <!-- ============================================================== -->
    <div
      v-if="showLogsModal"
      class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 animate-apple-fade"
      @click.self="showLogsModal = false"
    >
      <div
        class="studio-glass-modal w-full max-w-[720px] overflow-hidden flex flex-col font-sans tracking-normal max-h-[85vh] animate-apple-pop"
        :class="isDark ? 'is-dark text-white' : 'text-black'"
      >
        <div
          class="p-6 border-b flex items-center justify-between"
          :class="isDark ? 'border-white/10 bg-white/[0.02]' : 'border-black/10 bg-neutral-50/50'"
        >
          <div class="flex items-center gap-3">
            <div
              class="size-10 rounded-[12px] flex items-center justify-center shadow-xs"
              :class="isDark ? 'bg-white text-black' : 'bg-black text-white'"
            >
              <History class="w-5 h-5" />
            </div>
            <div>
              <h3 class="text-[17px] font-medium" :class="isDark ? 'text-white' : 'text-black'">{{ pick('WhatsApp Message History', 'Riwayat Pesan WhatsApp') }}</h3>
              <p class="text-[12px]" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Recent WhatsApp messages sent to guests.', 'Pesan WhatsApp terbaru yang dikirim ke tamu.') }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              @click="refreshLogs"
              class="size-8 rounded-[8px] flex items-center justify-center cursor-pointer transition-colors"
              :class="isDark ? 'hover:bg-white/10 text-neutral-400 hover:text-white' : 'hover:bg-black/5 text-neutral-500'"
              :title="pick('Refresh', 'Muat ulang')"
            >
              <RefreshCw class="w-4 h-4" :class="isLoadingLogs ? 'animate-spin' : ''" />
            </button>
            <button
              type="button"
              @click="showLogsModal = false"
              class="size-8 rounded-[8px] flex items-center justify-center cursor-pointer transition-colors"
              :class="isDark ? 'hover:bg-white/10 text-neutral-400 hover:text-white' : 'hover:bg-black/5 text-neutral-400 hover:text-black'"
            >
              <X class="w-4 h-4" />
            </button>
          </div>
        </div>

        <div class="flex-1 overflow-y-auto p-6">
          <div v-if="isLoadingLogs" class="flex flex-col items-center justify-center py-12 text-neutral-400 gap-2">
            <RefreshCw class="w-6 h-6 animate-spin text-neutral-500" />
            <span class="text-[12.5px]">{{ pick('Loading history…', 'Memuat riwayat…') }}</span>
          </div>
          <div v-else-if="!waLogs || waLogs.length === 0" class="flex flex-col items-center justify-center py-12 text-neutral-400 gap-1">
            <MessageSquare class="w-8 h-8 opacity-40" />
            <p class="text-[13px] font-medium mt-2" :class="isDark ? 'text-neutral-300' : 'text-neutral-600'">{{ pick('No messages sent yet', 'Belum ada pesan terkirim') }}</p>
            <p class="text-[12px] text-neutral-400 font-light">{{ pick('WhatsApp messages sent to guests will show up here.', 'Pesan WhatsApp yang dikirim ke tamu akan muncul di sini.') }}</p>
          </div>
          <div v-else class="flex flex-col gap-2">
            <div
              v-for="log in waLogs"
              :key="log.id"
              class="p-3.5 rounded-[12px] border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12px]"
              :class="isDark ? 'border-white/10 bg-white/[0.04]' : 'border-black/5 bg-neutral-50/60'"
            >
              <div class="flex items-center gap-3">
                <span
                  class="size-2 rounded-full shrink-0"
                  :class="log.status === 'delivered' || log.status === 'sent' ? 'bg-moss-600' : 'bg-oxblood-600'"
                />
                <span class="font-medium" :class="isDark ? 'text-white' : 'text-black'">{{ log.phone }}</span>
                <span
                  class="px-2 py-0.5 rounded-[4px] text-[10px] uppercase font-sans"
                  :class="isDark ? 'bg-white/10 text-neutral-300' : 'bg-black/5 text-neutral-600'"
                >
                  {{ formatLogEvent(log.event) }}
                </span>
              </div>
              <div class="flex items-center gap-3 text-neutral-400 text-[11px] font-sans">
                <span>{{ formatLogTime(log.timestamp) }}</span>
                <span :class="log.status === 'delivered' || log.status === 'sent' ? (isDark ? 'text-moss-400 font-medium' : 'text-moss-700 font-medium') : (isDark ? 'text-red-400 font-medium' : 'text-oxblood-600 font-medium')">
                  {{ formatLogStatus(log.status) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div
          class="p-4 border-t flex items-center justify-end"
          :class="isDark ? 'border-white/10 bg-white/[0.02]' : 'border-black/10 bg-neutral-50'"
        >
          <button
            type="button"
            @click="showLogsModal = false"
            class="h-[34px] px-4 rounded-[8px] text-[12px] font-medium cursor-pointer"
            :class="isDark ? 'bg-white text-black hover:bg-neutral-200' : 'bg-black text-white hover:bg-neutral-800'"
          >
            {{ pick('Close', 'Tutup') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useBrandStore } from '../../stores/brandStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import InfoHint from '../common/InfoHint.vue';
import {
  RefreshCw,
  Check,
  Users,
  BellRing,
  MessageSquare,
  Smartphone,
  QrCode,
  Link2,
  Send,
  History,
  ScanLine,
  X,
  AlertTriangle,
  SlidersHorizontal,
  ArrowUpRight,
  Info,
  Sparkles,
  ChevronDown
} from 'lucide-vue-next';
import { useRouter } from 'vue-router';
import type { ActivationPage, CampaignGoal } from '../../types/editor.ts';
import { glassConfirm } from '../../services/glassDialog.ts';
import ModularRulesEngine from './ModularRulesEngine.vue';
import AllowlistImportModal from './AllowlistImportModal.vue';
import WhatsAppTemplatesModal from './WhatsAppTemplatesModal.vue';
import {
  fetchQueueSettings,
  saveQueueSettingsApi,
  sendEventRemindersApi,
  fetchAllowlistApi,
  createDefaultCampaignRules,
  mergeFrontendCampaignRules,
  totalInsideGuestsToday,
  normalizeStatus,
  normalizeWhatsAppNumber,
  formatWhatsAppDisplay,
  confirmWaLinkApi,
  fetchWaStatusApi,
  connectWaDeviceApi,
  disconnectWaDeviceApi,
  type WaDeviceStatus,
  sendWaTestMessageApi,
  fetchWaLogs,
  type Submission,
  type QueueSettingsData,
  type CampaignRulesConfig,
  type WhatsAppLogEntry
} from './hubUtils.ts';
import { useI18n } from '../../i18n/index.ts';
import { syncCampaignRulesCache } from '../../composables/useCampaignRules.ts';
import { RULES_DICT } from '../../i18n/rules.ts';

const props = withDefaults(defineProps<{
  pageId: string;
  rows?: Submission[];
  hasLiveQueue?: boolean;
  campaignGoal?: CampaignGoal;
  pages?: ActivationPage[];
  dark?: boolean;
  initialGroup?: 'registration' | 'approval' | 'door' | 'notifications';
  embeddedInModal?: boolean;
}>(), {
  hasLiveQueue: true,
  campaignGoal: 'ticketing',
  embeddedInModal: false
});

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'toast', msg: string): void;
  (e: 'rules-updated', rules: CampaignRulesConfig): void;
  (e: 'open-invited-list'): void;
}>();

const router = useRouter();
const editorStore = useEditorStore();
const brandStore = useBrandStore();

const showWaTemplatesModal = ref(false);
const waTemplatesInitialKey = ref<'welcome' | 'approved' | 'approaching' | 'ready' | 'pickupReady' | 'expired' | 'reminder'>('welcome');

const campaignTitle = computed(() => {
  const project = editorStore.userProjects.find(
    p => p.id === props.pageId || (p.pages || []).some(pg => pg.id === props.pageId)
  );
  return project?.title || props.pages?.[0]?.title || '707 Event';
});

function openWaTemplatesModal(initialKey?: 'welcome' | 'approved' | 'approaching' | 'ready' | 'pickupReady' | 'expired' | 'reminder') {
  waTemplatesInitialKey.value = initialKey || 'welcome';
  showWaTemplatesModal.value = true;
}

function openEmailDesignInStudio(variant?: string) {
  const project = editorStore.userProjects.find(
    p => p.id === props.pageId || (p.pages || []).some(pg => pg.id === props.pageId)
  );
  const pid = project?.id || props.pageId;
  const brand = (project?.brand_slug || brandStore.activeBrand?.slug || 'brand').toLowerCase();
  const query: Record<string, string> = { focus: 'email' };
  if (variant) query.variant = variant;
  router.push({
    path: `/editor/${encodeURIComponent(brand)}/${encodeURIComponent(pid)}`,
    query
  });
}
const themeStore = useThemeStore();
const { t, pick } = useI18n(RULES_DICT);
const isDark = computed(() => props.dark ?? themeStore.isDark);
const isLoading = ref(false);
const isSaving = ref(false);
const isSendingReminders = ref(false);
const activePanelTab = ref<'operations' | 'settings'>('settings');
const showPresetsMenu = ref(false);
const activePresetLabel = ref<string | null>(null);
const savedSnapshot = ref<string>('');
const showAllowlistModal = ref(false);
const allowlistStats = ref<{ total: number; claimed: number }>({ total: 0, claimed: 0 });

const EVENT_PRESETS = computed(() => [
  { id: 'open_rsvp', label: pick('Open RSVP', 'RSVP Terbuka'), summary: pick('Instant QR pass, one sign-up per guest, one-time scan.', 'Tiket QR langsung, satu daftar per tamu, sekali scan.') },
  { id: 'vip_invite', label: pick('VIP / Invite-Only', 'Khusus VIP / Undangan'), summary: pick('Check WhatsApp against your uploaded guest list.', 'Cocokkan WhatsApp tamu dengan daftar undanganmu.') },
  { id: 'curated_drop', label: pick('Curated Drop', 'Drop Seleksi Tamu'), summary: pick('Hold QR pass until approved, polite not-selected email.', 'Tahan tiket sampai disetujui, kirim email sopan jika belum terpilih.') },
  { id: 'live_queue', label: pick('Virtual Queue', 'Antrean Virtual'), summary: pick('Daily queue numbers, heads-up alerts, and room limit.', 'Nomor antrean harian, notif hampir giliran, dan batas ruangan.') },
  { id: 'multiday_pass', label: pick('Multi-Day Pass', 'Tiket Multi-Hari'), summary: pick('Once-a-day QR scan and pre-event reminder.', 'Scan QR sekali sehari dan pengingat sebelum acara.') }
]);

const showLiveMonitorOption = computed(() => Boolean(props.hasLiveQueue || form.rules?.queue?.enabled));

const liveRulesSummary = computed(() => {
  const r = form.rules;
  if (!r) return pick('Set up sign-ups, door check-in, and notifications.', 'Atur pendaftaran, check-in pintu, dan notifikasi.');
  const parts: string[] = [];
  if (r.window.paused) parts.push(pick('Sign-ups paused', 'Pendaftaran dijeda'));
  parts.push(r.approval.enabled ? pick('Approval required', 'Perlu persetujuan') : pick('Instant pass', 'Tiket langsung'));
  if (r.capacity.enabled) {
    parts.push(
      r.capacity.limitMode === 'per_option'
        ? pick('Per-option limit', 'Kuota per opsi')
        : `${r.capacity.maxRegistrations} ${r.capacity.countUnit === 'pax' ? t('pax') : t('entries')}${r.capacity.whenFull === 'waitlist' ? ` + ${t('waitlistTitle').toLowerCase()}` : ''}`
    );
  } else {
    parts.push(pick('Unlimited spots', 'Kuota tak terbatas'));
  }
  if (r.door.scanMode === 'single') parts.push(t('scanSingle'));
  else if (r.door.scanMode === 'daily') parts.push(t('scanDaily'));
  else parts.push(t('scanReentry'));
  if (r.queue.enabled) parts.push(t('secQueue'));
  return parts.join(' · ');
});

function currentEditableSnapshot(): string {
  return JSON.stringify({
    waEnabled: form.waEnabled,
    emailNotificationEnabled: form.emailNotificationEnabled,
    rules: form.rules,
    waTemplates: form.waTemplates,
    emailTemplates: form.emailTemplates
  });
}

const hasUnsavedChanges = computed(() => {
  if (!savedSnapshot.value) return false;
  return currentEditableSnapshot() !== savedSnapshot.value;
});

function applyPreset(id: string) {
  if (!form.rules) form.rules = createDefaultCampaignRules();
  const r = form.rules;
  showPresetsMenu.value = false;
  const meta = EVENT_PRESETS.value.find(p => p.id === id);
  activePresetLabel.value = meta?.label || null;

  if (id === 'open_rsvp') {
    r.accessGate.enabled = false;
    r.duplicateGuard.enabled = true;
    r.duplicateGuard.matchBy = 'both';
    r.duplicateGuard.onDuplicate = 'return_existing';
    r.approval.enabled = false;
    r.capacity.enabled = true;
    r.capacity.limitMode = 'overall';
    r.capacity.whenFull = 'waitlist';
    r.door.venueCapEnabled = false;
    r.door.scanMode = 'single';
    r.door.strictStatus = false;
    r.queue.enabled = false;
  } else if (id === 'vip_invite') {
    r.accessGate.enabled = true;
    r.accessGate.mode = 'allowlist';
    r.accessGate.allowlistMatchBy = 'phone';
    r.accessGate.allowlistAutoFill = false;
    r.duplicateGuard.enabled = true;
    r.duplicateGuard.matchBy = 'both';
    r.duplicateGuard.onDuplicate = 'return_existing';
    r.approval.enabled = false;
    r.door.scanMode = 'single';
    r.queue.enabled = false;
  } else if (id === 'curated_drop') {
    r.duplicateGuard.enabled = true;
    r.duplicateGuard.matchBy = 'both';
    r.duplicateGuard.onDuplicate = 'block';
    r.approval.enabled = true;
    r.approval.dispatchMode = 'confirm';
    r.approval.sendDeclinedEmail = true;
    r.door.strictStatus = true;
    r.door.scanMode = 'single';
    r.door.venueCapEnabled = false;
    r.queue.enabled = false;
    r.notifications.triggers.declined.enabled = true;
  } else if (id === 'live_queue') {
    r.duplicateGuard.enabled = true;
    r.approval.enabled = false;
    r.door.venueCapEnabled = true;
    r.door.maxInside = Math.max(10, r.door.maxInside || 50);
    r.door.scanMode = 'reentry';
    r.queue.enabled = true;
    r.queue.numberingMode = 'daily_reset';
    r.queue.allowSelfRequeue = true;
    r.queue.autoAdvanceOnScan = true;
  } else if (id === 'multiday_pass') {
    r.duplicateGuard.enabled = true;
    r.approval.enabled = false;
    r.capacity.enabled = true;
    r.capacity.limitMode = 'per_day';
    r.door.scanMode = 'daily';
    r.door.strictEventDate = true;
    r.notifications.reminder.enabled = true;
    r.notifications.reminder.hoursBefore = 24;
  }
  emit('toast', pick('Applied "{name}" — click Save Changes to turn it on.', '"{name}" diterapkan — klik Simpan Perubahan untuk mengaktifkan.', { name: meta?.label || id }));
}

// Interactive info popovers state
const activeInfoKey = ref<string | null>(null);
function toggleInfo(key: string) {
  activeInfoKey.value = activeInfoKey.value === key ? null : key;
}

// Active Brand logo and name for realistic email preview
const activeBrandLogo = computed(() => {
  return brandStore.activeBrand?.logo_url || null;
});

const activeBrandName = computed(() => {
  return brandStore.activeBrand?.name || editorStore.projectTitle || '707 Design Studio';
});

// Door Scanner external link
const scannerHref = computed(() => {
  const project = editorStore.userProjects.find(p => p.id === props.pageId || (p.pages || []).some(pg => pg.id === props.pageId));
  const pid = project?.id || props.pageId;
  return `/hub/scanner?project=${encodeURIComponent(pid)}`;
});

// WhatsApp Multi-Device Gateway State (Baileys)
const showWhatsAppQrModal = ref(false);
const isConnectingWa = ref(false);
const isDisconnectingWa = ref(false);
const waDeviceStatus = ref<WaDeviceStatus>({
  status: 'disconnected',
  connected: false,
  phone: null,
  qr: null,
  pairingCode: null,
  error: null
});
let waPollTimer: any = null;

function startWaPolling(pageId: string) {
  stopWaPolling();
  waPollTimer = setInterval(async () => {
    try {
      const data = await fetchWaStatusApi(pageId);
      waDeviceStatus.value = data;
      if (data.connected) {
        stopWaPolling();
        form.waConnection = {
          ...(form.waConnection || {}),
          connected: true,
          phoneNumber: data.phone || form.waConnection?.phoneNumber || '',
          formattedNumber: data.phone ? formatWhatsAppDisplay(data.phone) : (form.waConnection?.formattedNumber || ''),
          provider: 'linked_device'
        };
        showWhatsAppQrModal.value = false;
        emit('toast', pick('WhatsApp connected (+{phone}).', 'WhatsApp terhubung (+{phone}).', { phone: data.phone || '' }));
      } else if (data.status === 'rejected_mismatch') {
        stopWaPolling();
      }
    } catch {
      // quiet poll
    }
  }, 2000);
}

function stopWaPolling() {
  if (waPollTimer) {
    clearInterval(waPollTimer);
    waPollTimer = null;
  }
}

async function openWhatsAppQrModal() {
  if (!props.pageId) return;
  showWhatsAppQrModal.value = true;
  isConnectingWa.value = true;
  waDeviceStatus.value.error = null;
  try {
    const data = await connectWaDeviceApi(props.pageId, form.waConnection?.phoneNumber || undefined);
    waDeviceStatus.value = data;
    if (data.connected) {
      form.waConnection = {
        ...(form.waConnection || {}),
        connected: true,
        phoneNumber: data.phone || '',
        formattedNumber: data.phone ? formatWhatsAppDisplay(data.phone) : '',
        provider: 'linked_device'
      };
      showWhatsAppQrModal.value = false;
      emit('toast', pick('WhatsApp is already connected (+{phone}).', 'WhatsApp sudah terhubung (+{phone}).', { phone: data.phone || '' }));
      return;
    }
  } catch (err: any) {
    waDeviceStatus.value.error = err?.message || pick('Could not start WhatsApp connection.', 'Gagal memulai koneksi WhatsApp.');
  } finally {
    isConnectingWa.value = false;
  }
  startWaPolling(props.pageId);
}

function closeWhatsAppQrModal() {
  showWhatsAppQrModal.value = false;
  stopWaPolling();
}

async function disconnectWhatsAppDevice() {
  if (!props.pageId) return;
  const ok = await glassConfirm({
    title: pick('Disconnect WhatsApp?', 'Putuskan WhatsApp?'),
    message: pick('Automatic WhatsApp messages will stop until you connect a phone again.', 'Pesan WhatsApp otomatis akan berhenti sampai kamu menghubungkan HP lagi.'),
    confirmLabel: pick('Disconnect', 'Putuskan'),
    danger: true
  });
  if (!ok) return;

  isDisconnectingWa.value = true;
  try {
    await disconnectWaDeviceApi(props.pageId);
    waDeviceStatus.value = {
      connected: false,
      status: 'disconnected',
      phone: null,
      qr: null
    };
    form.waConnection = {
      connected: false,
      phoneNumber: '',
      formattedNumber: '',
      sessionName: '',
      provider: 'linked_device'
    };
    emit('toast', pick('WhatsApp disconnected.', 'WhatsApp diputuskan.'));
  } catch (err: any) {
    emit('toast', err?.message || pick('Could not disconnect WhatsApp.', 'Gagal memutuskan WhatsApp.'));
  } finally {
    isDisconnectingWa.value = false;
  }
}

// WhatsApp Device Linking & Testing State
const showLinkModal = ref(false);
const linkTab = ref<'direct' | 'gateway'>('gateway');
const gatewayPreset = ref<'fonnte' | 'wablas' | 'meta' | 'custom'>('fonnte');
const linkPhone = ref('');
const linkSessionName = ref('707 Studio Primary WhatsApp');
const linkGatewayUrl = ref('https://api.fonnte.com/send');
const linkApiToken = ref('');
const isLinking = ref(false);

function onGatewayPresetChange(preset: 'fonnte' | 'wablas' | 'meta' | 'custom') {
  gatewayPreset.value = preset;
  if (preset === 'fonnte') {
    linkGatewayUrl.value = 'https://api.fonnte.com/send';
  } else if (preset === 'wablas') {
    linkGatewayUrl.value = 'https://pati.wablas.com/api/send-message';
  } else if (preset === 'meta') {
    linkGatewayUrl.value = 'https://graph.facebook.com/v20.0/YOUR_PHONE_NUMBER_ID/messages';
  } else {
    linkGatewayUrl.value = '';
  }
}

const showTestModal = ref(false);
const testPhone = ref('');
const testStage = ref<string>('welcome');
const testCustomMessage = ref('');
const isSendingTest = ref(false);

const showLogsModal = ref(false);
const waLogs = ref<WhatsAppLogEntry[]>([]);
const isLoadingLogs = ref(false);

const form = reactive<QueueSettingsData>({
  enabled: true,
  requireApproval: false,
  waEnabled: false,
  emailNotificationEnabled: true,
  activeWaStage: 'ready',
  maxCapacity: 50,
  notifyThreshold: 10,
  skippedTolerance: 5,
  currentCalledNumber: 1,
  waConnection: {
    connected: false,
    phoneNumber: '',
    formattedNumber: '',
    sessionName: '707 Studio Primary WhatsApp',
    provider: 'direct_sender'
  },
  waTemplates: {
    welcome: 'Hello {{name}}! You are registered in the queue with Queue Number #{{queue_number}} (Party: {{party_size}} guests). Track your live status here: {{link}}',
    approaching: 'Hello {{name}}! Your turn is approaching. The queue is currently serving near your number (#{{queue_number}}). Please proceed to the entrance area now. Live status: {{link}}',
    ready: 'Hello {{name}}! It is your turn to enter. Please present your Access ID {{access_id}} to the door staff at the entrance. Your pass: {{link}}',
    expired: 'Notice: {{name}}, queue number #{{queue_number}} was skipped past the grace margin and has expired. You can rejoin and regenerate a new queue number on your live pass here: {{link}}',
    approved: 'Hello {{name}}! Great news — your application for {{campaign}} has been approved. Present your Access ID {{access_id}} or open your official QR pass here: {{link}}',
    reminder: 'Hi {{name}}! Friendly reminder — {{campaign}} is coming up soon. Keep your Access ID {{access_id}} ready at the door.'
  },
  emailTemplates: {
    applicationReceived: {
      subject: 'Application received — {{campaign}}',
      heading: 'Application received.',
      body: "Thanks for registering for {{campaign}}.\nOur team will review all submissions and curate the final participant list. If selected, you'll receive an official invitation and event details via email or WhatsApp.\n\nPlease keep an eye on your inbox."
    },
    pass: {
      subject: 'Your 707 ticket for {{campaign}}',
      heading: 'Your ticket',
      body: 'Your e-ticket is attached to this email as a PDF. Track your live queue status and show your pass at the door.',
      includeLiveTrackingButton: true,
      liveTrackingButtonLabel: 'VIEW LIVE QUEUE'
    },
    ready: {
      subject: "It's your turn to enter: {{campaign}}",
      heading: "It's Your Turn to Enter!",
      body: 'Your turn has arrived for {{campaign}}. Please proceed to the entrance area now and present your live pass to the door staff.'
    },
    declined: {
      subject: 'Update on your application — {{campaign}}',
      heading: 'Thank you for applying.',
      body: "Thank you for your interest in {{campaign}}.\nDue to limited capacity, we aren't able to offer you a spot this time. We truly appreciate your support and hope to welcome you at our next activation."
    },
    waitlist: {
      subject: "You're on the waitlist for {{campaign}}",
      heading: 'You are on the waitlist.',
      body: 'Hi {{name}}, {{campaign}} is full right now. You are on the waitlist, and we will email you your ticket the moment a spot opens up.'
    },
    promoted: {
      subject: 'A spot opened up: your 707 ticket for {{campaign}}',
      heading: 'A spot opened up.',
      body: 'Good news {{name}}, you are off the waitlist for {{campaign}}! Your official QR e-ticket is attached to this email as a PDF. Present your pass at the door.'
    },
    reminder: {
      subject: 'Reminder: {{campaign}} is coming up',
      heading: 'See you soon.',
      body: 'Friendly reminder that {{campaign}} is coming up soon. Your official QR e-ticket is attached to this email — simply show it at the door for fast check-in.'
    }
  },
  rules: createDefaultCampaignRules()
});

/* Live Headcount Computations */
const insideCount = computed(() => {
  if (props.rows && props.rows.length) {
    return totalInsideGuestsToday(props.rows);
  }
  return 0;
});

const waitingCount = computed(() => {
  if (!props.rows) return 0;
  return props.rows.filter(r => {
    const st = normalizeStatus(r.status);
    return !r.checked_in_at && !['declined', 'waitlisted'].includes(st) && (r.queue_number || 0) > form.currentCalledNumber;
  }).length;
});

const capacityPercent = computed(() => {
  const max = Math.max(1, form.maxCapacity || 50);
  return Math.min(100, Math.round((insideCount.value / max) * 100));
});

const barColor = computed(() => {
  if (capacityPercent.value >= 100) return '#7e2c32'; // Oxblood
  if (capacityPercent.value >= 80) return '#8f7c50';  // Bronze
  return '#0d72cb';                                    // 707 Studio Blue
});

async function loadSettings() {
  if (!props.pageId) return;
  isLoading.value = true;
  try {
    const data = await fetchQueueSettings(props.pageId);
    if (data) {
      form.enabled = data.enabled !== false;
      form.requireApproval = Boolean(data.requireApproval);
      form.waEnabled = Boolean(data.waEnabled);
      form.emailNotificationEnabled = data.emailNotificationEnabled !== false;
      form.maxCapacity = data.maxCapacity ?? 50;
      form.notifyThreshold = data.notifyThreshold ?? 10;
      form.skippedTolerance = data.skippedTolerance ?? 5;
      form.currentCalledNumber = data.currentCalledNumber ?? 1;

      if (data.waConnection) {
        form.waConnection = {
          connected: Boolean(data.waConnection.connected),
          phoneNumber: data.waConnection.phoneNumber || '',
          formattedNumber: data.waConnection.formattedNumber || (data.waConnection.phoneNumber ? formatWhatsAppDisplay(data.waConnection.phoneNumber) : ''),
          sessionName: data.waConnection.sessionName || '707 Studio Primary WhatsApp',
          gatewayUrl: data.waConnection.gatewayUrl,
          apiToken: data.waConnection.apiToken,
          provider: data.waConnection.provider || 'direct_sender'
        };
      }

      if (data.waTemplates) {
        form.waTemplates = { ...form.waTemplates, ...data.waTemplates };
      }

      if (data.emailTemplates) {
        form.emailTemplates = {
          applicationReceived: {
            enabled: data.emailTemplates.applicationReceived?.enabled ?? true,
            subject: data.emailTemplates.applicationReceived?.subject || form.emailTemplates?.applicationReceived?.subject || '',
            heading: data.emailTemplates.applicationReceived?.heading || form.emailTemplates?.applicationReceived?.heading || '',
            body: data.emailTemplates.applicationReceived?.body || form.emailTemplates?.applicationReceived?.body || '',
            footer: data.emailTemplates.applicationReceived?.footer || '',
            bannerUrl: data.emailTemplates.applicationReceived?.bannerUrl || ''
          },
          pass: {
            enabled: data.emailTemplates.pass?.enabled ?? true,
            subject: data.emailTemplates.pass?.subject || form.emailTemplates?.pass?.subject || '',
            heading: data.emailTemplates.pass?.heading || form.emailTemplates?.pass?.heading || '',
            body: data.emailTemplates.pass?.body || form.emailTemplates?.pass?.body || '',
            footer: data.emailTemplates.pass?.footer || '',
            bannerUrl: data.emailTemplates.pass?.bannerUrl || '',
            includeLiveTrackingButton: data.emailTemplates.pass?.includeLiveTrackingButton ?? true,
            liveTrackingButtonLabel: data.emailTemplates.pass?.liveTrackingButtonLabel || 'VIEW LIVE PASS'
          },
          ready: {
            enabled: data.emailTemplates.ready?.enabled ?? true,
            subject: data.emailTemplates.ready?.subject || form.emailTemplates?.ready?.subject || '',
            heading: data.emailTemplates.ready?.heading || form.emailTemplates?.ready?.heading || '',
            body: data.emailTemplates.ready?.body || form.emailTemplates?.ready?.body || '',
            footer: data.emailTemplates.ready?.footer || '',
            bannerUrl: data.emailTemplates.ready?.bannerUrl || '',
            includeLiveTrackingButton: data.emailTemplates.ready?.includeLiveTrackingButton ?? true,
            liveTrackingButtonLabel: data.emailTemplates.ready?.liveTrackingButtonLabel || 'VIEW LIVE QUEUE'
          },
          declined: {
            enabled: data.emailTemplates.declined?.enabled ?? true,
            subject: data.emailTemplates.declined?.subject || form.emailTemplates?.declined?.subject || 'Update on your application — {{campaign}}',
            heading: data.emailTemplates.declined?.heading || form.emailTemplates?.declined?.heading || 'Thank you for applying.',
            body: data.emailTemplates.declined?.body || form.emailTemplates?.declined?.body || '',
            footer: data.emailTemplates.declined?.footer || '',
            bannerUrl: data.emailTemplates.declined?.bannerUrl || ''
          },
          waitlist: {
            enabled: data.emailTemplates.waitlist?.enabled ?? true,
            subject: data.emailTemplates.waitlist?.subject || form.emailTemplates?.waitlist?.subject || "You're on the waitlist for {{campaign}}",
            heading: data.emailTemplates.waitlist?.heading || form.emailTemplates?.waitlist?.heading || 'You are on the waitlist.',
            body: data.emailTemplates.waitlist?.body || form.emailTemplates?.waitlist?.body || '',
            footer: data.emailTemplates.waitlist?.footer || '',
            bannerUrl: data.emailTemplates.waitlist?.bannerUrl || ''
          },
          promoted: {
            enabled: data.emailTemplates.promoted?.enabled ?? true,
            subject: data.emailTemplates.promoted?.subject || form.emailTemplates?.promoted?.subject || 'A spot opened up: your 707 ticket for {{campaign}}',
            heading: data.emailTemplates.promoted?.heading || form.emailTemplates?.promoted?.heading || 'A spot opened up.',
            body: data.emailTemplates.promoted?.body || form.emailTemplates?.promoted?.body || '',
            footer: data.emailTemplates.promoted?.footer || '',
            bannerUrl: data.emailTemplates.promoted?.bannerUrl || '',
            includeLiveTrackingButton: data.emailTemplates.promoted?.includeLiveTrackingButton ?? true,
            liveTrackingButtonLabel: data.emailTemplates.promoted?.liveTrackingButtonLabel || 'VIEW LIVE PASS'
          },
          reminder: {
            enabled: data.emailTemplates.reminder?.enabled ?? true,
            subject: data.emailTemplates.reminder?.subject || form.emailTemplates?.reminder?.subject || 'Reminder: {{campaign}} is coming up',
            heading: data.emailTemplates.reminder?.heading || form.emailTemplates?.reminder?.heading || 'See you soon.',
            body: data.emailTemplates.reminder?.body || form.emailTemplates?.reminder?.body || '',
            footer: data.emailTemplates.reminder?.footer || '',
            bannerUrl: data.emailTemplates.reminder?.bannerUrl || '',
            includeLiveTrackingButton: data.emailTemplates.reminder?.includeLiveTrackingButton ?? true,
            liveTrackingButtonLabel: data.emailTemplates.reminder?.liveTrackingButtonLabel || 'VIEW LIVE PASS'
          }
        };
      }

      form.rules = mergeFrontendCampaignRules(data.rules, {
        requireApproval: form.requireApproval,
        maxCapacity: form.maxCapacity,
        notifyThreshold: form.notifyThreshold,
        skippedTolerance: form.skippedTolerance,
        hasLiveQueue: props.hasLiveQueue
      });
      savedSnapshot.value = currentEditableSnapshot();
      syncCampaignRulesCache(props.pageId, data);
      emit('rules-updated', form.rules);
    }

    // Check live allowlist count & live status of Baileys WhatsApp Gateway
    if (props.pageId) {
      try {
        const al = await fetchAllowlistApi(props.pageId);
        allowlistStats.value = al.stats;
      } catch {
        allowlistStats.value = { total: 0, claimed: 0 };
      }
      try {
        const liveStatus = await fetchWaStatusApi(props.pageId);
        waDeviceStatus.value = liveStatus;
        if (liveStatus.connected) {
          if (!form.waConnection) form.waConnection = { connected: true };
          form.waConnection.connected = true;
          if (liveStatus.phone) {
            form.waConnection.phoneNumber = liveStatus.phone;
            form.waConnection.formattedNumber = formatWhatsAppDisplay(liveStatus.phone);
          }
        }
      } catch {}
    }
  } catch (err: any) {
    emit('toast', err?.message || pick('Could not load rules.', 'Gagal memuat aturan.'));
  } finally {
    isLoading.value = false;
  }
}

async function saveSettings() {
  if (!props.pageId) return;
  isSaving.value = true;
  try {
    const syncedRules = mergeFrontendCampaignRules(form.rules, {
      requireApproval: form.requireApproval,
      maxCapacity: form.maxCapacity,
      notifyThreshold: form.notifyThreshold,
      skippedTolerance: form.skippedTolerance,
      hasLiveQueue: props.hasLiveQueue
    });
    const payload = {
      ...form,
      requireApproval: syncedRules.approval.enabled,
      maxCapacity: syncedRules.door.maxInside,
      notifyThreshold: syncedRules.queue.notifyThreshold,
      skippedTolerance: syncedRules.queue.skippedTolerance,
      rules: syncedRules,
      waConnection: form.waConnection,
      activeWaStage: form.activeWaStage || 'ready',
      emailNotificationEnabled: form.emailNotificationEnabled !== false,
      emailTemplates: form.emailTemplates
    };
    const res = await saveQueueSettingsApi(props.pageId, payload);
    if (res) {
      Object.assign(form, res);
      if (res.waConnection) form.waConnection = { ...res.waConnection };
      form.rules = mergeFrontendCampaignRules(res.rules, {
        requireApproval: res.requireApproval,
        maxCapacity: res.maxCapacity,
        notifyThreshold: res.notifyThreshold,
        skippedTolerance: res.skippedTolerance,
        hasLiveQueue: props.hasLiveQueue
      });
      savedSnapshot.value = currentEditableSnapshot();
      syncCampaignRulesCache(props.pageId, res);
      emit('rules-updated', form.rules);
      emit('toast', pick('Changes saved.', 'Perubahan tersimpan.'));
    }
  } catch (err: any) {
    emit('toast', err?.message || pick('Could not save changes.', 'Gagal menyimpan perubahan.'));
  } finally {
    isSaving.value = false;
  }
}

async function handleSendReminders() {
  if (!props.pageId || isSendingReminders.value) return;
  const ok = await glassConfirm({
    title: pick('Send Reminder Now?', 'Kirim Pengingat Sekarang?'),
    message: pick('This sends your reminder email to all registered, confirmed, and winning guests.', 'Ini akan mengirim pengingat ke semua tamu yang terdaftar, terkonfirmasi, dan menang.'),
    confirmLabel: pick('Send Now', 'Kirim Sekarang')
  });
  if (!ok) return;

  isSendingReminders.value = true;
  try {
    // Save latest reminder copy/toggles first so backend uses current edits
    await saveSettings();
    const out = await sendEventRemindersApi(props.pageId);
    if (out) {
      if (form.rules) form.rules.notifications.reminder.lastSentAt = out.sentAt;
      emit('toast', pick('Reminder sent to {n} guests.', 'Pengingat terkirim ke {n} tamu.', { n: out.sent }));
    }
  } catch (err: any) {
    emit('toast', err?.message || pick('Could not send reminders.', 'Gagal mengirim pengingat.'));
  } finally {
    isSendingReminders.value = false;
  }
}

watch(() => props.pageId, () => {
  loadSettings();
});

/* WhatsApp Link Station Methods */
const testPreviewMessage = computed({
  get() {
    if (testStage.value === 'custom') {
      return testCustomMessage.value || 'Hello! This is a custom test message from 707 Activation Hub.';
    }
    const raw = form.waTemplates[testStage.value] || form.waTemplates.welcome || '';
    const sampleData: Record<string, string | number> = {
      name: 'Sarah Jenkins',
      queue_number: form.currentCalledNumber,
      current_called: form.currentCalledNumber,
      party_size: 2,
      access_id: '8K2-9M4',
      skipped_tolerance: form.skippedTolerance || 5,
      link: 'https://events.707.co.id/pass/8K2-9M4'
    };
    let rendered = raw;
    for (const [key, val] of Object.entries(sampleData)) {
      const rx = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
      rendered = rendered.replace(rx, String(val));
    }
    return rendered;
  },
  set(val: string) {
    testCustomMessage.value = val;
  }
});

async function openLinkModal() {
  linkPhone.value = form.waConnection?.formattedNumber || form.waConnection?.phoneNumber || '';
  linkSessionName.value = form.waConnection?.sessionName || '707 Studio Primary WhatsApp';
  linkGatewayUrl.value = form.waConnection?.gatewayUrl || 'https://api.fonnte.com/send';
  linkApiToken.value = form.waConnection?.apiToken || '';
  linkTab.value = 'gateway';
  showLinkModal.value = true;
}

async function handleConfirmLink() {
  if (!props.pageId) return;
  const clean = normalizeWhatsAppNumber(linkPhone.value);
  isLinking.value = true;
  try {
    let provider: 'direct_sender' | 'fonnte' | 'wablas' | 'meta_cloud' | 'custom_gateway' = 'direct_sender';
    if (linkTab.value === 'gateway') {
      provider = gatewayPreset.value === 'fonnte' ? 'fonnte' : (gatewayPreset.value === 'wablas' ? 'wablas' : (gatewayPreset.value === 'meta' ? 'meta_cloud' : 'custom_gateway'));
    }

    const res = await confirmWaLinkApi(props.pageId, {
      phoneNumber: clean || linkPhone.value.trim(),
      sessionName: linkSessionName.value.trim() || '707 Studio Primary WhatsApp',
      provider,
      gatewayUrl: linkTab.value === 'gateway' ? (linkGatewayUrl.value.trim() || undefined) : undefined,
      apiToken: linkTab.value === 'gateway' ? (linkApiToken.value.trim() || undefined) : undefined
    });

    if (res) {
      form.waConnection = { ...res };
      showLinkModal.value = false;
      const display = res.formattedNumber || formatWhatsAppDisplay(res.phoneNumber || '') || res.phoneNumber;
      emit('toast', pick('WhatsApp ({phone}) connected.', 'WhatsApp ({phone}) terhubung.', { phone: display || '' }));
    }
  } catch (err: any) {
    emit('toast', err?.message || pick('Could not save WhatsApp connection.', 'Gagal menyimpan koneksi WhatsApp.'));
  } finally {
    isLinking.value = false;
  }
}

function openTestModal() {
  testPhone.value = form.waConnection?.formattedNumber || form.waConnection?.phoneNumber || '';
  testStage.value = 'welcome';
  showTestModal.value = true;
}

function handleDirectWhatsAppOpen() {
  const raw = testPhone.value.trim() || form.waConnection?.phoneNumber || '';
  const clean = normalizeWhatsAppNumber(raw);
  if (!clean || clean.length < 9) {
    emit('toast', pick('Enter a valid phone number first.', 'Masukkan nomor HP yang valid dulu.'));
    return;
  }
  const text = encodeURIComponent(testPreviewMessage.value);
  const waUrl = `https://wa.me/${clean}?text=${text}`;
  window.open(waUrl, '_blank', 'noopener,noreferrer');
  emit('toast', pick('Opening WhatsApp…', 'Membuka WhatsApp…'));
}

async function handleSendTestMessage() {
  if (!props.pageId) return;
  const raw = testPhone.value.trim() || form.waConnection?.phoneNumber || '';
  const clean = normalizeWhatsAppNumber(raw);
  if (!clean || clean.length < 9) {
    emit('toast', pick('Enter a valid phone number first.', 'Masukkan nomor HP yang valid dulu.'));
    return;
  }
  isSendingTest.value = true;
  try {
    const res = await sendWaTestMessageApi(props.pageId, clean, testPreviewMessage.value);
    if (res?.success) {
      if (res.mode === 'direct' && res.waUrl) {
        window.open(res.waUrl, '_blank', 'noopener,noreferrer');
        emit('toast', pick('Opened WhatsApp for {phone}.', 'WhatsApp dibuka untuk {phone}.', { phone: formatWhatsAppDisplay(clean) }));
      } else {
        emit('toast', res.message || pick('Test message sent to {phone}.', 'Pesan tes terkirim ke {phone}.', { phone: formatWhatsAppDisplay(clean) }));
      }
      showTestModal.value = false;
    } else {
      emit('toast', res?.error || pick('Could not send test message.', 'Gagal mengirim pesan tes.'));
    }
  } catch (err: any) {
    emit('toast', err?.message || pick('Could not send test message.', 'Gagal mengirim pesan tes.'));
  } finally {
    isSendingTest.value = false;
  }
}

async function openLogsModal() {
  showLogsModal.value = true;
  await refreshLogs();
}

async function refreshLogs() {
  if (!props.pageId) return;
  isLoadingLogs.value = true;
  try {
    waLogs.value = await fetchWaLogs(props.pageId);
  } catch (err: any) {
    console.error('Failed to load WA logs:', err);
  } finally {
    isLoadingLogs.value = false;
  }
}

function formatLogEvent(event?: string): string {
  switch (String(event || 'alert').toLowerCase()) {
    case 'alert': return pick('Alert', 'Info');
    case 'approaching': return pick('Almost Ready', 'Hampir Giliran');
    case 'ready': return pick('Your Turn', 'Giliran Masuk');
    case 'expired': return pick('Missed Turn', 'Giliran Terlewat');
    case 'pass': return pick('QR Pass', 'Tiket QR');
    case 'reminder': return pick('Reminder', 'Pengingat');
    case 'test': return pick('Test', 'Uji Coba');
    default: return event || pick('Message', 'Pesan');
  }
}

function formatLogStatus(status?: string): string {
  switch (String(status || '').toLowerCase()) {
    case 'delivered':
    case 'sent': return pick('Sent', 'Terkirim');
    case 'failed': return pick('Failed', 'Gagal');
    case 'queued':
    case 'pending': return pick('Sending', 'Mengirim');
    default: return status || '';
  }
}

function formatLogTime(iso?: string): string {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch {
    return '';
  }
}

onMounted(() => {
  loadSettings();
});

onUnmounted(() => {
  stopWaPolling();
});
</script>
