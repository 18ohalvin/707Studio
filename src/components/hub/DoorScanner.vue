<template>
  <!--
    Global Door Scanner — clean 2-pane Apple layout (landscape tablet/desktop) & responsive portrait phone.
    Left: full-bleed camera viewfinder with floating frosted controls (Start/Stop, Flip, Flashlight, Sound, Fullscreen).
    Right: compact live progress header + segmented tabs (Lookup · Queue [if enabled] · Checked In).
    Station role (Entrance Gate / Exit Gate) is strictly read-only so gate staff stay focused on their assigned post.
  -->
  <div
    ref="rootRef"
    class="relative h-full w-full min-h-0 font-sans tracking-normal touch-manipulation select-none"
  >
    <div
      class="h-full w-full min-h-0 grid gap-2.5 sm:gap-3 landscape:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] portrait:grid-rows-[minmax(0,0.68fr)_minmax(0,1.32fr)]"
    >
      <!-- ================================================================ -->
      <!-- LEFT PANE: Full-Bleed Camera Viewfinder with QR Scan States HUD  -->
      <!-- ================================================================ -->
      <section class="relative min-h-0 rounded-[20px] bg-[#0b0b0d] text-white border-[0.5px] border-white/[0.10] overflow-hidden flex flex-col justify-center items-center shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
        <video
          v-show="cameraOn"
          ref="videoRef"
          class="absolute inset-0 size-full object-cover"
          :class="facingMode === 'user' ? 'scale-x-[-1]' : ''"
          playsinline
          muted
        />
        <div
          v-if="!cameraOn"
          class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.04)_0%,rgba(0,0,0,0.55)_100%)] pointer-events-none"
        />

        <!-- Top Floating HUD: Read-Only Locked Station Role Pill + Audio/Fullscreen -->
        <div class="absolute top-3.5 inset-x-3.5 z-20 flex items-center justify-between gap-2 pointer-events-none">
          <!-- Locked Station Role Badge (Read-only — zero mode switch so staff stay focused) -->
          <div class="pointer-events-auto inline-flex items-center gap-2 px-3 h-[34px] rounded-full bg-black/60 backdrop-blur-xl border border-white/15 text-[12px] font-medium text-white/95 shadow-sm">
            <span
              class="size-2 rounded-full shrink-0"
              :class="[
                mode === 'out' ? 'bg-amber-400' : 'bg-[#38BDF8]',
                cameraOn && !isChecking ? 'animate-pulse' : ''
              ]"
            />
            <span>{{ stationModeLabel }}</span>
            <span v-if="cameraOn" class="text-[10.5px] font-normal text-white/60">· {{ pick('Live', 'Aktif') }}</span>
          </div>

          <div class="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              @click="soundOn = !soundOn"
              class="size-[34px] rounded-full bg-black/60 backdrop-blur-xl border border-white/15 hover:bg-black/80 active:scale-95 flex items-center justify-center cursor-pointer text-white/85 hover:text-white transition-all"
              :title="soundOn ? pick('Mute scan sounds', 'Matikan suara scan') : pick('Enable scan sounds', 'Nyalakan suara scan')"
            >
              <Volume2 v-if="soundOn" class="w-4 h-4" />
              <VolumeX v-else class="w-4 h-4 opacity-55" />
            </button>
            <button
              type="button"
              @click="toggleFullscreen"
              class="size-[34px] rounded-full bg-black/60 backdrop-blur-xl border border-white/15 hover:bg-black/80 active:scale-95 flex items-center justify-center cursor-pointer text-white/85 hover:text-white transition-all"
              :title="isFullscreen ? pick('Exit fullscreen', 'Keluar layar penuh') : pick('Fullscreen mode', 'Layar penuh')"
            >
              <Minimize2 v-if="isFullscreen" class="w-4 h-4" />
              <Maximize2 v-else class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- True Centered Square QR Reticle + Live Scanning Status Pill -->
        <div
          v-if="cameraOn || scanVisualState === 'verifying'"
          class="relative z-10 flex flex-col items-center justify-center pointer-events-none select-none"
        >
          <div
            class="relative w-[clamp(176px,46%,268px)] aspect-square rounded-[22px] shadow-[0_0_0_9999px_rgba(0,0,0,0.44)] transition-transform duration-200 ease-out"
            :class="scanVisualState === 'verifying' ? 'scale-[0.94]' : 'scale-100'"
          >
            <span class="hud-corner top-0 left-0 border-t-[2.5px] border-l-[2.5px] rounded-tl-[18px]" :class="frameColor" />
            <span class="hud-corner top-0 right-0 border-t-[2.5px] border-r-[2.5px] rounded-tr-[18px]" :class="frameColor" />
            <span class="hud-corner bottom-0 left-0 border-b-[2.5px] border-l-[2.5px] rounded-bl-[18px]" :class="frameColor" />
            <span class="hud-corner bottom-0 right-0 border-b-[2.5px] border-r-[2.5px] rounded-br-[18px]" :class="frameColor" />

            <!-- Sweeping Laser Line (Active ONLY in clean scanning state) -->
            <div
              v-if="scanVisualState === 'scanning'"
              class="hud-scanline"
              :class="mode === 'out' ? 'is-exit' : ''"
            />

            <!-- Centered Verifying State inside Square Frame -->
            <div
              v-if="scanVisualState === 'verifying'"
              class="absolute inset-0 rounded-[20px] bg-[#0D72CB]/20 backdrop-blur-[2px] flex items-center justify-center"
            >
              <div class="size-11 rounded-full bg-black/70 border border-[#0D72CB]/60 flex items-center justify-center shadow-lg">
                <div class="size-5 border-2 border-white/25 border-t-[#60A5FA] rounded-full animate-spin" />
              </div>
            </div>
          </div>

          <!-- Dynamic QR Scan Status Pill (Anchored right beneath square frame) -->
          <div
            class="mt-4 inline-flex items-center gap-2 px-3.5 h-[30px] rounded-full backdrop-blur-xl border text-[12px] font-medium shadow-md transition-all duration-200"
            :class="scanStatusPill.pillClass"
          >
            <span
              v-if="scanVisualState === 'verifying'"
              class="size-3 border-[1.5px] border-white/30 border-t-white rounded-full animate-spin shrink-0"
            />
            <span
              v-else
              class="size-1.5 rounded-full shrink-0"
              :class="scanStatusPill.dotClass"
            />
            <span>{{ scanStatusPill.label }}</span>
          </div>
        </div>

        <!-- Camera Error / Permission Denied State -->
        <div v-if="!cameraOn && scanVisualState !== 'verifying' && cameraError" class="relative z-10 flex flex-col items-center justify-center text-center px-6">
          <div class="size-12 rounded-[15px] bg-amber-500/15 border border-amber-400/35 flex items-center justify-center text-amber-300 mb-3.5">
            <TriangleAlert class="w-5 h-5" />
          </div>
          <p class="text-[15.5px] text-white font-medium tracking-[-0.015em]">
            {{ pick('Camera Unavailable', 'Kamera Tidak Tersedia') }}
          </p>
          <p class="text-[12px] text-white/55 mt-1 max-w-[270px] leading-relaxed">
            {{ cameraError }}
          </p>
          <button
            type="button"
            @click="startCamera()"
            class="mt-4 h-[38px] px-4 rounded-full bg-white text-[#111111] hover:bg-neutral-100 active:scale-[0.98] text-[12.5px] font-medium inline-flex items-center gap-2 cursor-pointer shadow-lg transition-all"
          >
            <RefreshCw class="w-3.5 h-3.5" />
            <span>{{ pick('Retry Camera', 'Coba Lagi') }}</span>
          </button>
        </div>

        <!-- Camera Standby Empty State: Subtle Square Ghost Reticle + Centered CTA -->
        <div v-else-if="!cameraOn && scanVisualState !== 'verifying'" class="relative z-10 flex flex-col items-center justify-center text-center px-6">
          <div class="size-12 rounded-[15px] bg-white/[0.06] border border-white/10 flex items-center justify-center text-white/70 mb-3.5">
            <ScanLine class="w-6 h-6" />
          </div>
          <p class="text-[16px] text-white font-medium tracking-[-0.015em]">
            {{ pick('Ready to Scan', 'Siap Scan') }}
          </p>
          <p class="text-[12px] text-white/50 mt-1 max-w-[260px] leading-relaxed">
            {{ pick('Scan a guest QR pass with the camera or a USB/Bluetooth handheld scanner.', 'Scan tiket QR tamu pakai kamera atau scanner genggam USB/Bluetooth.') }}
          </p>
          <button
            type="button"
            @click="startCamera()"
            class="mt-4 h-[40px] px-5 rounded-full bg-white text-[#111111] hover:bg-neutral-100 active:scale-[0.98] text-[13px] font-medium inline-flex items-center gap-2 cursor-pointer shadow-lg transition-all"
          >
            <Camera class="w-4 h-4" />
            <span>{{ pick('Start Camera', 'Nyalakan Kamera') }}</span>
          </button>
        </div>

        <!-- Bottom Floating Glass Control Dock (Shown when camera is active) -->
        <div
          v-if="cameraOn"
          class="absolute bottom-3.5 inset-x-3 z-20 flex flex-col items-center gap-2 pointer-events-none"
        >
          <!-- Quiet Last-Scanned Confirmation Memory Pill -->
          <div
            v-if="lastScanSummary && !isChecking"
            class="pointer-events-none inline-flex items-center gap-1.5 px-3 h-[26px] rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-[11px] text-white/80"
          >
            <span class="size-1.5 rounded-full shrink-0" :class="lastScanSummary.ok ? 'bg-[#38BDF8]' : 'bg-amber-400'" />
            <span class="truncate max-w-[220px]">{{ lastScanSummary.text }}</span>
          </div>

          <div class="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-full bg-black/65 backdrop-blur-xl border border-white/15 shadow-lg">
            <button
              type="button"
              @click="stopCamera"
              class="h-[34px] px-3.5 rounded-full hover:bg-white/12 active:bg-white/20 text-[12px] font-medium text-white/90 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <VideoOff class="w-3.5 h-3.5" />
              <span>{{ pick('Stop', 'Matikan') }}</span>
            </button>
            <button
              type="button"
              @click="flipCamera"
              class="h-[34px] px-3 rounded-full hover:bg-white/12 active:bg-white/20 text-[12px] font-medium text-white/90 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              :title="pick('Switch front / back camera', 'Ganti kamera depan / belakang')"
            >
              <SwitchCamera class="w-3.5 h-3.5" />
              <span class="hidden sm:inline">{{ pick('Flip', 'Balik') }}</span>
            </button>
            <button
              v-if="torchSupported"
              type="button"
              @click="toggleTorch"
              class="h-[34px] px-3 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              :class="torchOn ? 'bg-amber-400 text-[#111111]' : 'hover:bg-white/12 active:bg-white/20 text-white/90'"
              :title="torchOn ? pick('Turn off flashlight', 'Matikan lampu flash') : pick('Turn on flashlight', 'Nyalakan lampu flash')"
            >
              <Flashlight class="w-3.5 h-3.5" />
              <span class="hidden sm:inline">{{ torchOn ? pick('On', 'Nyala') : pick('Light', 'Lampu') }}</span>
            </button>
          </div>
        </div>

        <!-- Subtle Handheld Scanner Footnote when Camera is Off -->
        <div
          v-if="!cameraOn"
          class="absolute bottom-3.5 inset-x-0 flex justify-center pointer-events-none"
        >
          <span class="inline-flex items-center gap-1.5 px-3 h-[26px] rounded-full bg-white/[0.06] border border-white/[0.08] text-[11px] text-white/50">
            <span class="size-1.5 rounded-full bg-[#38BDF8]/85" />
            <span>{{ pick('USB & Bluetooth scanners active automatically', 'Scanner USB & Bluetooth aktif otomatis') }}</span>
          </span>
        </div>
      </section>

      <!-- ================================================================ -->
      <!-- RIGHT PANE: Calm Apple Control Card (Progress + Segmented Tabs)  -->
      <!-- ================================================================ -->
      <section
        class="min-h-0 rounded-[20px] border-[0.5px] flex flex-col overflow-hidden shadow-xs"
        :class="isDark ? 'bg-[#141416] border-white/[0.10] text-white' : 'bg-white border-black/[0.08] text-[#111111]'"
      >
        <!-- Compact Live Progress & Tab Header -->
        <div
          class="px-4 pt-3.5 pb-3 border-b-[0.5px] flex flex-col gap-3 shrink-0"
          :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.06]'"
        >
          <!-- Single Sleek Apple Stat & Progress Strip -->
          <div class="flex flex-col gap-2">
            <div class="flex items-baseline justify-between gap-2">
              <div class="flex items-baseline gap-2 min-w-0">
                <span class="text-[22px] font-semibold leading-none tabular-nums tracking-[-0.025em]">
                  {{ insideCount }}
                </span>
                <span class="text-[12.5px] tabular-nums" :class="mutedClass">
                  <template v-if="venueCapEnabled">
                    / {{ maxCapacity }} {{ pick('inside', 'di dalam') }}
                  </template>
                  <template v-else>
                    / {{ expectedCount }} {{ pick('checked in', 'sudah check-in') }}
                  </template>
                </span>
              </div>

              <div class="flex items-center gap-2 text-[11.5px] tabular-nums shrink-0" :class="mutedClass">
                <span
                  v-if="venueCapEnabled"
                  class="px-2 py-0.5 rounded-full font-medium"
                  :class="isDark ? 'bg-white/[0.07]' : 'bg-black/[0.045]'"
                  :style="{ color: barColor }"
                >
                  {{ pick('{n} open', '{n} kosong', { n: availableSpots }) }}
                </span>
                <span
                  v-else-if="expectedCount > 0"
                  class="px-2 py-0.5 rounded-full font-medium"
                  :class="isDark ? 'bg-white/[0.08] text-white/85' : 'bg-black/[0.045] text-[#111111]'"
                >
                  {{ checkInPercent }}%
                </span>
                <span
                  v-if="recentArrivals > 0"
                  class="font-medium"
                  :class="isDark ? 'text-[#60A5FA]' : 'text-[#0D72CB]'"
                >
                  +{{ recentArrivals }} <span class="hidden sm:inline font-normal opacity-75">15m</span>
                </span>
              </div>
            </div>

            <div class="w-full h-[6px] rounded-full overflow-hidden" :class="isDark ? 'bg-white/[0.08]' : 'bg-black/[0.06]'">
              <div
                class="h-full rounded-full transition-all duration-500 ease-out"
                :style="{ width: `${venueCapEnabled ? capacityPercent : checkInPercent}%`, backgroundColor: venueCapEnabled ? barColor : '#0D72CB' }"
              />
            </div>

            <!-- Live VIP vs Public Inside Breakdown (for Gate Staff situational awareness) -->
            <div v-if="hasVipLine" class="flex flex-wrap items-center justify-between gap-1.5 pt-0.5 text-[11px] tabular-nums">
              <div class="flex flex-wrap items-center gap-1.5">
                <span
                  class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] font-medium"
                  :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
                >
                  <span>{{ customVipLabel }}</span>
                  <span class="font-mono font-semibold">{{ vipInsideCount }}</span>
                  <span v-if="vipExpectedCount > 0" class="opacity-55 font-normal">/ {{ vipExpectedCount }}</span>
                  <span class="opacity-70 font-normal">{{ pick('inside', 'di dalam') }}</span>
                </span>
                <span
                  class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] border-[0.5px] font-medium"
                  :class="isDark ? 'bg-white/[0.06] border-white/12 text-white/85' : 'bg-black/[0.035] border-black/[0.08] text-[#111111]'"
                >
                  <span>{{ pick('Public', 'Reguler') }}</span>
                  <span class="font-mono font-semibold">{{ publicInsideCount }}</span>
                  <span v-if="publicExpectedCount > 0" class="opacity-50 font-normal">/ {{ publicExpectedCount }}</span>
                  <span class="opacity-60 font-normal">{{ pick('inside', 'di dalam') }}</span>
                </span>
              </div>
            </div>
          </div>

          <!-- Clean Apple Segmented Switcher -->
          <div class="flex items-center justify-between gap-2">
            <div class="studio-segmented-track w-fit" :class="isDark ? 'is-dark' : ''">
              <button
                v-if="isAnyServiceFlow"
                type="button"
                @click="selectScannerTab('log')"
                class="studio-segmented-tab h-[28px] px-3 text-[12px] cursor-pointer inline-flex items-center gap-1.5"
                :class="[isDark ? 'is-dark' : '', activeTab === 'log' ? 'is-active' : '']"
              >
                <span>{{ isServiceLineFlow ? pick('In Line', 'Di Barisan') : pick('In Process', 'Diproses') }}</span>
                <span class="text-[10.5px] tabular-nums opacity-70">{{ inProcessList.length }}</span>
              </button>
              <button
                v-if="isAnyServiceFlow"
                type="button"
                @click="selectScannerTab('all')"
                class="studio-segmented-tab h-[28px] px-3 text-[12px] cursor-pointer inline-flex items-center gap-1.5"
                :class="[isDark ? 'is-dark' : '', activeTab === 'all' ? 'is-active' : '']"
              >
                <span>{{ pick('All', 'Semua') }}</span>
                <span class="text-[10.5px] tabular-nums opacity-70">{{ allServiceOrders.length }}</span>
              </button>
              <button
                type="button"
                @click="selectScannerTab('lookup')"
                class="studio-segmented-tab h-[28px] px-3 text-[12px] cursor-pointer"
                :class="[isDark ? 'is-dark' : '', activeTab === 'lookup' ? 'is-active' : '']"
              >
                {{ pick('Lookup', 'Cari Tamu') }}
              </button>
              <button
                v-if="queueEnabled && !isAnyServiceFlow"
                type="button"
                @click="selectScannerTab('queue')"
                class="studio-segmented-tab h-[28px] px-3 text-[12px] cursor-pointer inline-flex items-center gap-1.5"
                :class="[isDark ? 'is-dark' : '', activeTab === 'queue' ? 'is-active' : '']"
              >
                <span>{{ pick('Queue', 'Antrean') }}</span>
                <span
                  v-if="waitingQueueGuests.length > 0"
                  class="text-[10.5px] tabular-nums opacity-70"
                >
                  {{ waitingQueueGuests.length }}
                </span>
              </button>
              <button
                v-if="!isAnyServiceFlow"
                type="button"
                @click="selectScannerTab('log')"
                class="studio-segmented-tab h-[28px] px-3 text-[12px] cursor-pointer inline-flex items-center gap-1.5"
                :class="[isDark ? 'is-dark' : '', activeTab === 'log' ? 'is-active' : '']"
              >
                <span>{{ pick('Checked In', 'Check-In') }}</span>
                <span class="text-[10.5px] tabular-nums opacity-70">{{ loggedIn.length }}</span>
              </button>
            </div>

            <button
              type="button"
              @click="syncLog"
              :disabled="isSyncingLog"
              class="size-[28px] rounded-full flex items-center justify-center cursor-pointer transition-colors"
              :class="isDark ? 'hover:bg-white/10 text-white/55 hover:text-white' : 'hover:bg-black/[0.06] text-[#6e6e73] hover:text-[#111111]'"
              :title="pick('Refresh guest list', 'Perbarui daftar tamu')"
            >
              <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isSyncingLog }" />
            </button>
          </div>
        </div>

        <!-- ============================================================== -->
        <!-- TAB 1: UNIVERSAL LOOKUP (Access ID, Name, WhatsApp, Staff ID)  -->
        <!-- ============================================================== -->
        <div v-show="activeTab === 'lookup'" class="flex-1 min-h-0 p-3.5 flex flex-col gap-3 overflow-hidden">
          <form class="flex items-center gap-2 shrink-0" @submit.prevent="onEnter">
            <div class="relative flex-1">
              <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" :class="mutedClass" />
              <input
                id="scanner-access-input"
                ref="inputRef"
                v-model="codeInput"
                type="text"
                :inputmode="showKeypad ? 'none' : 'search'"
                autocomplete="off"
                spellcheck="false"
                :placeholder="pick('Last 3 code, Name, or WhatsApp…', '3 Kode terakhir, Nama, atau WhatsApp…')"
                class="w-full h-[44px] pl-10 pr-20 rounded-[12px] border-[0.5px] text-[15px] font-medium outline-none transition-colors"
                :class="isDark
                  ? 'bg-white/[0.06] border-white/[0.12] text-white placeholder:text-white/35 placeholder:font-normal focus:border-[#0D72CB] focus:bg-white/[0.09]'
                  : 'bg-[#f5f5f7] border-black/[0.09] text-[#111111] placeholder:text-[#86868b] placeholder:font-normal focus:border-[#0D72CB] focus:bg-white'"
              />
              <div class="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  v-if="codeInput"
                  type="button"
                  @pointerdown.prevent="clearInput"
                  class="size-[30px] rounded-full flex items-center justify-center cursor-pointer transition-colors"
                  :class="isDark ? 'hover:bg-white/12 text-white/55 hover:text-white' : 'hover:bg-black/[0.07] text-[#6e6e73]'"
                  :title="pick('Clear', 'Hapus')"
                >
                  <X class="w-4 h-4" />
                </button>
              <button
                type="button"
                @click="toggleKeypad"
                class="size-[30px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors"
                :class="showKeypad
                  ? (isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white')
                  : (isDark ? 'hover:bg-white/12 text-white/55 hover:text-white' : 'hover:bg-black/[0.07] text-[#6e6e73]')"
                :title="showKeypad ? pick('Switch to device keyboard', 'Ganti ke keyboard perangkat') : pick('Show on-screen keypad', 'Tampilkan keypad layar')"
              >
                <Keyboard class="w-4 h-4" />
              </button>
              </div>
            </div>
          </form>

          <!-- Search Results or Recent Arrivals -->
          <div class="flex-1 min-h-0 overflow-y-auto flex flex-col gap-1.5 pr-0.5">
            <template v-if="query.length >= 3">
              <button
                v-for="m in candidates"
                :key="m.guest.id"
                type="button"
                @click="openConfirm(m.guest)"
                class="shrink-0 w-full flex items-center gap-3 px-3 py-2.5 rounded-[12px] border-[0.5px] text-left cursor-pointer transition-colors"
                :class="isDark
                  ? 'border-white/[0.09] bg-white/[0.03] hover:bg-white/[0.07] active:bg-white/[0.12]'
                  : 'border-black/[0.07] bg-white hover:bg-black/[0.025] active:bg-black/[0.06]'"
              >
                <div
                  class="size-9 rounded-full flex items-center justify-center text-[11.5px] font-medium shrink-0"
                  :class="isDark ? 'bg-white/[0.09] text-white' : 'bg-[#f2f2f7] text-[#111111]'"
                >
                  {{ initials(guestName(m.guest)) }}
                </div>
                <div class="min-w-0 flex-1">
                  <p class="text-[14px] font-medium leading-tight truncate flex items-center gap-1.5">
                    <span>{{ guestName(m.guest) }}</span>
                    <span
                      v-if="isVip(m.guest)"
                      class="shrink-0 px-1.5 py-[1px] rounded-[4px] text-[9.5px] font-semibold"
                      :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
                    >{{ vipBadgeText(m.guest) }}</span>
                  </p>
                  <p class="text-[11.5px] leading-tight truncate mt-0.5" :class="mutedClass">
                    <span class="font-mono">···{{ codeTail(m.guest) }}</span>
                    <template v-if="phoneTail(m.guest)"> · WA ···{{ phoneTail(m.guest) }}</template>
                    <template v-if="guestContextTag(m.guest)"> · {{ guestContextTag(m.guest) }}</template>
                  </p>
                </div>
                <span class="shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-medium" :class="matchChipClass(m.guest)">
                  {{ matchChipLabel(m.guest) }}
                </span>
              </button>

              <div v-if="!candidates.length" class="flex-1 flex flex-col items-center justify-center text-center px-4 py-6">
                <p class="text-[13.5px] font-medium">{{ pick('No matching guest', 'Tamu tidak ditemukan') }}</p>
                <p class="text-[12px] mt-1 max-w-[280px]" :class="mutedClass">
                  {{ pick('No guest matches “{query}”. Try the last 3 characters of their Access ID, name, or WhatsApp.', 'Tidak ada tamu yang cocok dengan “{query}”. Coba 3 karakter terakhir Access ID, nama, atau WhatsApp.', { query }) }}
                </p>
              </div>
            </template>

            <!-- Idle Lookup State: Calm Recent Check-Ins Stream (Compact when keypad is active) -->
            <template v-else>
              <div v-if="recentCheckedIn.length > 0" class="flex flex-col gap-1.5">
                <div class="flex items-center justify-between px-1 pt-0.5">
                  <span class="text-[11px] font-medium" :class="mutedClass">{{ pick('Recent check-ins', 'Check-in terakhir') }}</span>
                  <button
                    type="button"
                    @click="activeTab = 'log'"
                    class="text-[11px] font-medium text-[#0D72CB] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                  >
                    {{ pick('View all', 'Lihat semua') }}
                  </button>
                </div>
                <button
                  v-for="g in (showKeypad ? recentCheckedIn.slice(0, 2) : recentCheckedIn)"
                  :key="g.id"
                  type="button"
                  @click="openConfirm(g)"
                  class="w-full flex items-center gap-3 px-3 py-2 rounded-[12px] border-[0.5px] text-left cursor-pointer transition-colors"
                  :class="isDark
                    ? 'border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.06]'
                    : 'border-black/[0.06] bg-[#fafafa] hover:bg-black/[0.03]'"
                >
                  <div
                    class="size-8 rounded-full flex items-center justify-center text-[11px] font-medium shrink-0"
                    :class="isDark ? 'bg-white/[0.08] text-white/85' : 'bg-white border border-black/[0.07] text-[#111111]'"
                  >
                    {{ initials(guestName(g)) }}
                  </div>
                  <div class="min-w-0 flex-1">
                    <p class="text-[13px] font-medium truncate">{{ guestName(g) }}</p>
                    <p class="text-[11px] font-mono truncate" :class="mutedClass">
                      ···{{ codeTail(g) }} · {{ formatTime(g.checked_in_at) }}
                    </p>
                  </div>
                  <span
                    class="px-2 py-0.5 rounded-full text-[10.5px] font-medium shrink-0"
                    :class="isDark ? 'bg-[#0D72CB]/25 text-[#93C5FD]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
                  >
                    {{ pick('Checked In', 'Masuk') }}
                  </span>
                </button>
              </div>

              <div v-else class="flex-1 flex flex-col items-center justify-center text-center px-6 py-4">
                <p class="text-[13px] font-medium" :class="isDark ? 'text-white/75' : 'text-[#3f3f46]'">
                  {{ pick('Instant guest lookup', 'Cari tamu dengan cepat') }}
                </p>
                <p class="text-[12px] mt-1 max-w-[290px] leading-relaxed" :class="mutedClass">
                  {{ pick('Type a guest’s name, last 3 characters of their Access ID, or WhatsApp number.', 'Ketik nama tamu, 3 karakter terakhir Access ID, atau nomor WhatsApp.') }}
                </p>
              </div>
            </template>
          </div>

          <!-- Sculpted iPadOS Alphanumeric Kiosk Keypad (No Spacebar — Fast ID/Phone/Name Entry) -->
          <div
            v-if="showKeypad"
            class="shrink-0 p-1.5 rounded-[15px] border-[0.5px] grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1.5"
            :class="isDark ? 'bg-[#1c1c1e] border-white/[0.08]' : 'bg-[#ececef] border-black/[0.06]'"
          >
            <template v-for="(row, ri) in KEY_ROWS" :key="ri">
              <button
                v-if="ri === KEY_ROWS.length - 1"
                type="button"
                @pointerdown.prevent="clearInput"
                :disabled="!codeInput"
                class="col-span-3 h-[clamp(42px,6.5vh,54px)] rounded-[10px] text-[11.5px] font-medium flex items-center justify-center cursor-pointer transition-all disabled:opacity-35 disabled:cursor-default active:scale-[0.96]"
                :class="isDark
                  ? 'bg-white/[0.11] hover:bg-white/[0.18] text-white/85 shadow-[0_1px_0_rgba(0,0,0,0.4)]'
                  : 'bg-[#d8d8de] hover:bg-[#ceced5] text-[#111111] shadow-[0_1px_0_rgba(0,0,0,0.16)]'"
                :title="pick('Clear input', 'Hapus semua')"
              >{{ pick('Clear', 'Hapus') }}</button>
              <button
                v-for="(k, ki) in row"
                :key="k"
                type="button"
                @pointerdown.prevent="press(k)"
                class="col-span-2 h-[clamp(42px,6.5vh,54px)] rounded-[10px] text-[clamp(15px,2.6vh,21px)] font-medium font-mono cursor-pointer transition-all active:scale-[0.96]"
                :class="[
                  ki === 0 && ri !== KEY_ROWS.length - 1 ? KEY_ROW_START[ri] : '',
                  isDark
                    ? 'bg-[#2c2c2e] hover:bg-[#3a3a3c] text-white shadow-[0_1px_0_rgba(0,0,0,0.45)] active:bg-white active:text-[#111111]'
                    : 'bg-white hover:bg-[#f9f9fb] text-[#111111] shadow-[0_1px_0_rgba(0,0,0,0.18)] active:bg-[#111111] active:text-white'
                ]"
              >{{ k }}</button>
              <button
                v-if="ri === KEY_ROWS.length - 1"
                type="button"
                @pointerdown.prevent="backspace"
                class="col-span-3 h-[clamp(42px,6.5vh,54px)] rounded-[10px] flex items-center justify-center cursor-pointer transition-all active:scale-[0.96]"
                :class="isDark
                  ? 'bg-white/[0.11] hover:bg-white/[0.18] text-white shadow-[0_1px_0_rgba(0,0,0,0.4)] active:bg-white active:text-[#111111]'
                  : 'bg-[#d8d8de] hover:bg-[#ceced5] text-[#111111] shadow-[0_1px_0_rgba(0,0,0,0.16)] active:bg-[#111111] active:text-white'"
                :title="pick('Delete', 'Hapus')"
              ><Delete class="w-4 h-4" /></button>
            </template>
          </div>
        </div>

        <!-- ============================================================== -->
        <!-- TAB 2: LIVE QUEUE DISPATCH (Only shown when queueEnabled)      -->
        <!-- ============================================================== -->
        <div v-if="queueEnabled" v-show="activeTab === 'queue'" class="flex-1 min-h-0 p-3.5 flex flex-col gap-3 overflow-hidden">
          <!-- Serving Dispatch Bar -->
          <div
            class="p-2.5 rounded-[13px] border-[0.5px] flex items-center justify-between gap-2 flex-wrap shrink-0"
            :class="isDark ? 'bg-white/[0.03] border-white/10' : 'bg-[#f5f5f7] border-black/[0.07]'"
          >
            <div class="flex items-center gap-2">
              <span class="text-[11px] font-medium" :class="mutedClass">{{ pick('Serving', 'Dipanggil') }}</span>
              <span
                class="px-2.5 py-0.5 rounded-full font-mono text-[13px] font-semibold"
                :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
              >#{{ currentCalledNumber }}</span>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  @click="stepQueueCaller(-1)"
                  :disabled="currentCalledNumber <= 1"
                  class="size-6 rounded-full border-[0.5px] text-[12px] font-mono disabled:opacity-30 cursor-pointer flex items-center justify-center transition-colors"
                  :class="isDark ? 'border-white/15 bg-white/10 text-white hover:bg-white/20' : 'border-black/12 bg-white text-[#111111] hover:bg-black/5'"
                  :title="pick('Previous number', 'Nomor sebelumnya')"
                >−</button>
                <button
                  type="button"
                  @click="stepQueueCaller(1)"
                  class="size-6 rounded-full border-[0.5px] text-[12px] font-mono cursor-pointer flex items-center justify-center transition-colors"
                  :class="isDark ? 'border-white/15 bg-white/10 text-white hover:bg-white/20' : 'border-black/12 bg-white text-[#111111] hover:bg-black/5'"
                  :title="pick('Next number', 'Nomor berikutnya')"
                >+</button>
              </div>
            </div>

            <div class="flex items-center gap-1.5">
              <button
                type="button"
                @click="autoCallQueue = !autoCallQueue"
                class="h-[28px] px-2.5 rounded-full text-[11px] font-medium border-[0.5px] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                :class="autoCallQueue
                  ? (isDark ? 'bg-[#0D72CB]/25 text-[#93C5FD] border-[#0D72CB]/40' : 'bg-[#0D72CB]/10 text-[#0D72CB] border-[#0D72CB]/25')
                  : (isDark ? 'bg-white/[0.04] text-white/55 border-white/12' : 'bg-white text-[#6e6e73] border-black/10')"
              >
                <span class="size-1.5 rounded-full" :class="autoCallQueue ? 'bg-[#0D72CB]' : 'bg-neutral-400'" />
                <span>{{ pick('Auto-Call', 'Auto') }}</span>
              </button>

              <button
                type="button"
                @click="triggerBatchCall(availableSpots > 0 ? availableSpots : 1)"
                :disabled="isBatchCalling || !waitingQueueGuests.length"
                class="h-[28px] px-3 rounded-full text-[11.5px] font-medium cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-40 transition-colors"
                :class="isDark ? 'bg-white text-[#111111] hover:bg-neutral-200' : 'bg-[#111111] text-white hover:bg-neutral-800'"
              >
                <RefreshCw v-if="isBatchCalling" class="w-3 h-3 animate-spin" />
                <BellRing v-else class="w-3 h-3" />
                <span>{{ pick('Call Next ({count})', 'Panggil ({count})', { count: availableSpots > 0 ? availableSpots : 1 }) }}</span>
              </button>
            </div>
          </div>

          <!-- Ready to Enter + Waiting Line -->
          <div class="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2 pr-0.5">
            <div v-if="currentlyCalledGuests.length" class="flex flex-col gap-1.5">
              <span class="text-[11px] font-medium px-1" :class="isDark ? 'text-[#60A5FA]' : 'text-[#0D72CB]'">
                {{ pick('Ready to Enter ({count})', 'Siap Masuk ({count})', { count: currentlyCalledGuests.length }) }}
              </span>
              <div
                v-for="guest in currentlyCalledGuests"
                :key="guest.id"
                class="w-full flex items-center justify-between gap-2 p-2.5 rounded-[12px] border-[0.5px]"
                :class="isDark ? 'border-[#0D72CB]/35 bg-[#0D72CB]/[0.12]' : 'border-[#0D72CB]/25 bg-[#0D72CB]/[0.06]'"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="size-7 rounded-[8px] bg-[#0D72CB] text-white font-mono font-medium text-[11.5px] flex items-center justify-center shrink-0">
                    #{{ getGuestQueueNumber(guest) }}
                  </span>
                  <div class="min-w-0">
                    <p class="text-[13px] font-medium truncate flex items-center gap-1.5">
                      <span class="truncate">{{ guestName(guest) }}</span>
                      <span
                        v-if="isVip(guest)"
                        class="shrink-0 px-1.5 py-[1px] rounded-[4px] text-[9.5px] font-semibold"
                        :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
                      >{{ vipBadgeText(guest) }}</span>
                      <span v-if="getPartySize(guest) > 1" class="text-[11px] font-mono opacity-65 shrink-0">({{ getPartySize(guest) }} pax)</span>
                    </p>
                    <p class="text-[11px] font-mono" :class="mutedClass">···{{ codeTail(guest) }}</p>
                  </div>
                </div>
                <button
                  type="button"
                  @click="openConfirm(guest)"
                  class="h-[28px] px-3 rounded-full bg-[#0D72CB] hover:bg-[#0B62B0] text-white text-[11.5px] font-medium cursor-pointer shrink-0 transition-colors"
                >
                  {{ pick('Check In', 'Check-In') }}
                </button>
              </div>
            </div>

            <div class="flex flex-col gap-1.5">
              <span class="text-[11px] font-medium px-1" :class="mutedClass">
                {{ pick('Waiting Line ({count})', 'Daftar Antrean ({count})', { count: waitingQueueGuests.length }) }}
              </span>
              <button
                v-for="guest in upcomingQueueGuests"
                :key="guest.id"
                type="button"
                @click="openConfirm(guest)"
                class="w-full flex items-center justify-between gap-2 p-2.5 rounded-[12px] border-[0.5px] text-left cursor-pointer transition-colors"
                :class="isGuestInsideForActiveDay(guest)
                  ? (isDark ? 'border-white/[0.06] bg-white/[0.015] opacity-55' : 'border-black/[0.05] bg-black/[0.02] opacity-55')
                  : (isDark ? 'border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07]' : 'border-black/[0.07] bg-white hover:bg-black/[0.025]')"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <span
                    class="size-7 rounded-[8px] font-mono font-medium text-[11.5px] flex items-center justify-center shrink-0"
                    :class="isDark ? 'bg-white/10 text-white' : 'bg-[#f2f2f7] text-[#111111]'"
                  >
                    #{{ getGuestQueueNumber(guest) }}
                  </span>
                  <div class="min-w-0">
                    <p class="text-[13px] font-medium truncate flex items-center gap-1.5">
                      <span class="truncate">{{ guestName(guest) }}</span>
                      <span
                        v-if="isVip(guest)"
                        class="shrink-0 px-1.5 py-[1px] rounded-[4px] text-[9.5px] font-semibold"
                        :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
                      >{{ vipBadgeText(guest) }}</span>
                      <span v-if="getPartySize(guest) > 1" class="text-[11px] font-mono opacity-65 shrink-0">({{ getPartySize(guest) }} pax)</span>
                    </p>
                    <p class="text-[11px] font-mono" :class="mutedClass">···{{ codeTail(guest) }}</p>
                  </div>
                </div>
                <span class="text-[11px] font-medium px-2.5 py-0.5 rounded-full shrink-0" :class="isGuestInsideForActiveDay(guest) ? (isDark ? 'bg-white/10 text-white/60' : 'bg-black/[0.06] text-[#6e6e73]') : (isDark ? 'bg-white/10 text-white/85' : 'bg-black/[0.05] text-[#111111]')">
                  {{ isGuestInsideForActiveDay(guest) ? pick('Inside', 'Masuk') : pick('Check In', 'Check-In') }}
                </span>
              </button>
              <p v-if="!upcomingQueueGuests.length" class="text-[12.5px] text-center py-8" :class="mutedClass">
                {{ pick('No guests waiting in line.', 'Belum ada tamu di antrean.') }}
              </p>
            </div>
          </div>
        </div>

        <!-- ============================================================== -->
        <!-- TAB 3 & 4: IN PROCESS (Focused per tablet) + ALL ORDERS [XX]   -->
        <!-- ============================================================== -->
        <div v-show="activeTab === 'log' || activeTab === 'all'" data-testid="scanner-orders-panel" class="flex-1 min-h-0 p-3.5 flex flex-col gap-2.5 overflow-hidden">
          <!-- 1-Host Engraving Line Status Summary (Clean, zero multi-tab clutter) -->
          <div
            v-if="isServiceLineFlow"
            data-testid="service-line-summary"
            class="shrink-0 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[14px] border-[0.5px]"
            :class="activeTab !== 'all' && activeEngravingCount > 0
              ? (isDark ? 'bg-amber-500/[0.10] border-amber-400/25' : 'bg-amber-50/90 border-amber-500/25')
              : (isDark ? 'bg-white/[0.04] border-white/[0.10]' : 'bg-[#f5f5f7] border-black/[0.08]')"
          >
            <div class="flex items-center gap-2 min-w-0 flex-wrap">
              <span class="relative flex size-2.5 shrink-0">
                <span
                  v-if="activeTab !== 'all' && activeEngravingCount > 0"
                  class="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"
                />
                <span
                  class="relative inline-flex rounded-full size-2.5"
                  :class="activeTab === 'all' ? 'bg-emerald-500' : (activeEngravingCount > 0 ? 'bg-amber-500' : 'bg-[#0D72CB]')"
                />
              </span>
              <template v-if="activeTab === 'all'">
                <span class="text-[13px] font-semibold">
                  {{ pick('{done} Done', '{done} Selesai', { done: completedServiceCount }) }}
                </span>
                <span class="text-[12px]" :class="mutedClass">
                  · {{ pick('{active} Engraving', '{active} Sedang Ukir', { active: activeEngravingCount }) }}
                  · {{ pick('{waiting} in line', '{waiting} di barisan', { waiting: waitingEngravingCount }) }}
                </span>
              </template>
              <template v-else>
                <span
                  class="text-[13.5px] font-semibold tracking-[-0.01em]"
                  :class="activeEngravingCount > 0 ? (isDark ? 'text-amber-300' : 'text-amber-900') : ''"
                >
                  {{ pick('{active} Now Engraving', '{active} Sedang Ukir', { active: activeEngravingCount }) }}
                </span>
                <span class="text-[12px]" :class="mutedClass">
                  · {{ pick('{waiting} waiting in line', '{waiting} menunggu di barisan', { waiting: waitingEngravingCount }) }}
                </span>
              </template>
            </div>
            <span class="text-[10.5px] font-medium shrink-0" :class="mutedClass">
              {{ pick('1-Host Mode', 'Mode 1-Host') }}
            </span>
          </div>

          <!-- Engraving Live Booth Stations + Active / On Break Control (Drop-Off & Pickup Multi-Tab Only) -->
          <div
            v-if="isServiceFlow"
            class="shrink-0 flex flex-col gap-2 px-3 py-2.5 rounded-[14px] border-[0.5px]"
            :class="isDark ? 'bg-white/[0.04] border-white/[0.10]' : 'bg-[#f5f5f7] border-black/[0.08]'"
          >
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0 flex-wrap">
                <span class="size-2 rounded-full shrink-0" :class="activeTab === 'all' ? 'bg-emerald-500' : (isThisStationPaused ? 'bg-amber-500' : 'bg-[#0D72CB]')" />
                <template v-if="activeTab === 'all'">
                  <span class="text-[12.5px] font-semibold">
                    {{ pick('{done} Done', '{done} Selesai', { done: completedServiceCount }) }}
                  </span>
                  <span class="text-[11.5px]" :class="mutedClass">
                    · {{ pick('{active}/{total} Engraving', '{active}/{total} Ukir', { active: activeEngravingCount, total: engravingStations }) }}
                    <template v-if="waitingEngravingCount > 0">
                      · {{ pick('{n} queued', '{n} antre', { n: waitingEngravingCount }) }}
                    </template>
                  </span>
                </template>
                <template v-else>
                  <span class="text-[12.5px] font-semibold truncate">
                    {{ pick('{active}/{total} Active Tabs', '{active}/{total} Tab Aktif', { active: activeStationsCount, total: Math.max(serviceStations.length, engravingStations) }) }}
                  </span>
                  <span v-if="waitingEngravingCount > 0" class="text-[11.5px] shrink-0" :class="mutedClass">
                    · {{ pick('{n} in queue', '{n} antre', { n: waitingEngravingCount }) }}
                  </span>
                </template>
              </div>

              <!-- Gate Scanner Self Active / On Break Toggle -->
              <button
                v-if="isScopedToStation"
                type="button"
                :disabled="isTogglingStationStatus"
                @click="toggleMyStationBreak"
                class="shrink-0 h-[34px] px-3 rounded-full text-[12px] font-semibold cursor-pointer inline-flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-50 border-[0.5px]"
                :class="isThisStationPaused
                  ? 'bg-amber-500 text-white border-amber-500 hover:bg-amber-600'
                  : (isDark ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35 hover:bg-emerald-500/30' : 'bg-emerald-500/12 text-emerald-800 border-emerald-600/25 hover:bg-emerald-500/20')"
                :title="isThisStationPaused
                  ? pick('Resume receiving engraving orders on this tab', 'Lanjutkan terima pesanan ukir di tab ini')
                  : pick('Go on break — moves active order to other active tabs', 'Istirahat — pindahkan pesanan aktif ke tab lain yang aktif')"
              >
                <span class="size-2 rounded-full" :class="isThisStationPaused ? 'bg-white' : 'bg-emerald-500'" />
                <span>{{ isThisStationPaused ? pick('On Break · Resume', 'Istirahat · Lanjut') : pick('{st} · Active', '{st} · Aktif', { st: stationLabel || 'Tab' }) }}</span>
              </button>
            </div>

            <!-- Live Per-Station Status Pills (Tab 1 · Tab 2 · Tab 3 · Tab 4) -->
            <div v-if="serviceStations.length > 1" class="flex items-center gap-1.5 flex-wrap">
              <span
                v-for="st in serviceStations"
                :key="st.id"
                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border-[0.5px]"
                :class="st.paused
                  ? (isDark ? 'bg-amber-500/15 border-amber-400/25 text-amber-300' : 'bg-amber-500/10 border-amber-500/25 text-amber-800')
                  : (st.id === stationId
                    ? 'bg-[#0D72CB] border-[#0D72CB] text-white font-semibold'
                    : (isDark ? 'bg-white/[0.06] border-white/12 text-white/85' : 'bg-white border-black/10 text-[#111111]'))"
              >
                <span
                  class="size-1.5 rounded-full shrink-0"
                  :class="st.paused ? 'bg-amber-500' : (st.id === stationId ? 'bg-white' : 'bg-emerald-500')"
                />
                <span>{{ st.label }}</span>
                <span v-if="st.paused" class="text-[9.5px] opacity-80 uppercase">{{ pick('Break', 'Off') }}</span>
              </span>
            </div>
          </div>

          <!-- Calm On-Break Banner when this tablet is paused -->
          <div
            v-if="isServiceFlow && activeTab === 'log' && isScopedToStation && isThisStationPaused"
            class="shrink-0 p-4 rounded-[16px] border-[0.5px] flex items-center justify-between gap-3"
            :class="isDark ? 'bg-amber-500/12 border-amber-400/30 text-amber-100' : 'bg-amber-50 border-amber-300/80 text-amber-950'"
          >
            <div class="min-w-0">
              <p class="text-[13.5px] font-semibold leading-tight">
                {{ pick('{st} is On Break', '{st} Sedang Istirahat', { st: stationLabel || pick('This tablet', 'Tablet ini') }) }}
              </p>
              <p class="text-[12px] mt-1 leading-snug opacity-80">
                {{ pick('Orders are routed automatically to other active tabs. Tap Resume when you return.', 'Pesanan dialihkan otomatis ke tab lain yang aktif. Ketuk Lanjut saat kembali.') }}
              </p>
            </div>
            <button
              type="button"
              :disabled="isTogglingStationStatus"
              @click="toggleMyStationBreak"
              class="shrink-0 h-[44px] px-4 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-[13px] font-semibold cursor-pointer transition-colors disabled:opacity-50"
            >
              {{ pick('Resume', 'Lanjut') }}
            </button>
          </div>

          <!-- SPOTLIGHT ACTIVE ORDER CARD (Your Current Engraving Order — Ultra Clear & Zero Clutter) -->
          <div
            v-if="isServiceFlow && activeTab === 'log' && mySpotlightOrder && !logQuery"
            data-testid="spotlight-active-order"
            class="shrink-0 rounded-[18px] border p-4 flex flex-col gap-3 shadow-[0_6px_24px_rgba(13,114,203,0.10)]"
            :class="isDark ? 'bg-[#0D72CB]/18 border-[#0D72CB]/45 text-white' : 'bg-white border-[#0D72CB]/35 text-[#111111]'"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="h-10 min-w-[44px] px-2.5 rounded-[12px] bg-[#0D72CB] text-white font-mono text-[15px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                  {{ mySpotlightOrder.queue_number ? `#${String(mySpotlightOrder.queue_number).padStart(3, '0')}` : 'NOW' }}
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#0D72CB]">
                      {{ pick('Your Active Order', 'Pesanan Aktifmu') }}
                    </span>
                    <span class="font-mono text-[11px]" :class="mutedClass">· ···{{ codeTail(mySpotlightOrder) }}</span>
                  </div>
                  <p class="text-[17px] font-semibold leading-tight truncate mt-0.5">
                    {{ guestName(mySpotlightOrder) }}
                  </p>
                </div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  v-if="serviceStations.length > 1"
                  type="button"
                  @click="openReassignModal(mySpotlightOrder)"
                  class="h-[36px] px-3 rounded-full border-[0.5px] text-[12px] font-semibold cursor-pointer inline-flex items-center gap-1 transition-colors"
                  :class="isDark ? 'border-white/15 bg-white/[0.06] text-white/85 hover:bg-white/12' : 'border-black/10 bg-[#f5f5f7] text-[#111111] hover:bg-black/[0.08]'"
                  :title="pick('Move order to another tab', 'Pindahkan pesanan ke tab lain')"
                >
                  <span>{{ assignedStationLabelOf(mySpotlightOrder) || pick('Move', 'Pindah') }}</span>
                  <ChevronDown class="w-3.5 h-3.5 opacity-70" />
                </button>
                <button
                  type="button"
                  @click="openOrderModal(mySpotlightOrder)"
                  class="size-[36px] rounded-full border-[0.5px] flex items-center justify-center cursor-pointer shrink-0 transition-colors"
                  :class="isDark ? 'border-white/15 bg-white/[0.06] text-white/80 hover:bg-white/12' : 'border-black/10 bg-[#f5f5f7] text-[#52525b] hover:text-[#111111]'"
                  :title="pick('Expand order details', 'Lihat detail lengkap')"
                >
                  <Eye class="w-[16px] h-[16px]" />
                </button>
              </div>
            </div>

            <!-- Inline Unclipped Engraving Items directly visible on card -->
            <div
              v-if="guestEngravingItems(mySpotlightOrder).length > 0"
              class="rounded-[12px] px-3.5 py-2.5 divide-y-[0.5px] border-[0.5px] max-h-[190px] overflow-y-auto"
              :class="isDark ? 'bg-black/25 border-white/10 divide-white/10' : 'bg-[#f7f7f8] border-black/[0.07] divide-black/[0.07]'"
            >
              <div
                v-for="(item, idx) in guestEngravingItems(mySpotlightOrder)"
                :key="`${item.id}-${idx}`"
                class="py-2 first:pt-0.5 last:pb-0.5 flex items-start justify-between gap-2 overflow-visible"
              >
                <div class="min-w-0 flex-1 flex flex-col items-start gap-0.5 overflow-visible">
                  <span
                    class="leading-[1.4] py-[2px] px-[6px] -mx-[6px] -my-[2px] inline-block break-words max-w-full"
                    :class="isDark ? 'text-white' : 'text-[#111111]'"
                    :style="scannerEngravingStyle(item)"
                  >
                    {{ item.text }}
                  </span>
                  <span class="text-[10.5px] font-semibold uppercase tracking-[0.04em]" :class="mutedClass">
                    {{ item.fontName }} · {{ item.text.length }} chars
                  </span>
                  <span v-if="item.note" class="text-[12px] leading-snug font-medium" :class="isDark ? 'text-white/85' : 'text-[#222222]'">
                    {{ item.note }}
                  </span>
                </div>
                <button
                  type="button"
                  @click="copyOrderText(item.text)"
                  class="size-8 rounded-full border-[0.5px] flex items-center justify-center cursor-pointer shrink-0 mt-0.5"
                  :class="isDark ? 'border-white/15 text-white/70 hover:text-white' : 'border-black/10 bg-white text-[#52525b] hover:text-[#111111]'"
                  :title="pick('Copy text', 'Salin teks')"
                >
                  <Copy class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <!-- Primary 46px Thumb-Friendly Action Row -->
            <div class="flex items-center gap-2">
              <button
                v-if="guestEngravingItems(mySpotlightOrder).length > 0"
                type="button"
                @click="printSingleOrder(mySpotlightOrder)"
                class="h-[46px] px-4 rounded-full border-[0.5px] text-[13.5px] font-semibold cursor-pointer inline-flex items-center justify-center gap-2 transition-colors shrink-0 active:scale-95"
                :class="isDark ? 'border-white/20 bg-white/[0.08] text-white hover:bg-white/[0.14]' : 'border-black/15 bg-white text-[#111111] hover:bg-black/[0.04]'"
              >
                <Printer class="w-[18px] h-[18px]" />
                <span>{{ pick('Print', 'Cetak') }}</span>
              </button>
              <button
                type="button"
                :disabled="pickupBusyId === mySpotlightOrder.id"
                @click="markReadyForPickup(mySpotlightOrder)"
                class="flex-1 h-[46px] px-5 rounded-full bg-[#0D72CB] hover:bg-[#0B62B0] active:scale-[0.98] text-white text-[14px] font-semibold cursor-pointer inline-flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                <BellRing class="w-[18px] h-[18px]" />
                <span>{{ pick('Ready for Pickup', 'Siap Diambil') }}</span>
              </button>
            </div>
          </div>

          <div v-if="activeTab === 'all' || !isServiceFlow || !isScopedToStation || secondaryInProcessRows.length > 2" class="relative shrink-0">
            <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" :class="mutedClass" />
            <input
              v-model="logQuery"
              type="text"
              autocomplete="off"
              :placeholder="activeTab === 'all'
                ? pick('Filter all orders (name, code)…', 'Cari semua pesanan (nama, kode)…')
                : (isServiceLineFlow ? pick('Filter guests in engraving line…', 'Cari tamu di barisan ukir…') : (isServiceFlow ? pick('Filter my active orders…', 'Cari pesanan aktif…') : pick('Filter checked-in guests…', 'Cari tamu yang sudah check-in…')))"
              class="w-full h-[40px] pl-10 pr-9 rounded-[12px] border-[0.5px] text-[13.5px] outline-none transition-colors"
              :class="isDark
                ? 'bg-white/[0.06] border-white/[0.12] text-white placeholder:text-white/35 focus:border-[#0D72CB]'
                : 'bg-[#f5f5f7] border-black/[0.09] text-[#111111] placeholder:text-[#86868b] focus:border-[#0D72CB] focus:bg-white'"
            />
            <button
              v-if="logQuery"
              type="button"
              @click="logQuery = ''"
              class="absolute right-2 top-1/2 -translate-y-1/2 size-[26px] rounded-full flex items-center justify-center cursor-pointer"
              :class="isDark ? 'hover:bg-white/12 text-white/55' : 'hover:bg-black/[0.07] text-[#6e6e73]'"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>

          <div
            v-if="isServiceFlow && activeTab === 'log' && mySpotlightOrder && !logQuery && secondaryInProcessRows.length > 0"
            class="shrink-0 px-1 pt-0.5 flex items-center justify-between"
          >
            <span class="text-[11px] font-semibold uppercase tracking-[0.05em]" :class="mutedClass">
              {{ pick('Waiting Customer Pickup', 'Menunggu Diambil Tamu') }} ({{ secondaryInProcessRows.length }})
            </span>
          </div>

          <div
            class="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-0.5 flex flex-col"
            :class="!(isServiceLineFlow && activeTab === 'log' && serviceLineNowEngravingRows.length > 0) ? (isDark ? 'divide-y-[0.5px] divide-white/[0.07]' : 'divide-y-[0.5px] divide-black/[0.06]') : ''"
          >
            <!-- High-Visibility NOW ENGRAVING Spotlight Cards (1-Host Gate Scanner) -->
            <div
              v-if="isServiceLineFlow && activeTab === 'log' && serviceLineNowEngravingRows.length > 0"
              class="flex flex-col gap-3 pb-3"
            >
              <div
                v-for="g in serviceLineNowEngravingRows"
                :key="`spotlight-${g.id}`"
                class="rounded-[18px] border p-4 flex flex-col gap-3.5 transition-all shadow-xs"
                :class="isDark
                  ? 'bg-amber-500/[0.12] border-amber-400/35'
                  : 'bg-[#FFF9EE] border-amber-500/35'"
              >
                <!-- Status Header Strip -->
                <div class="flex items-center justify-between gap-2">
                  <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-amber-500 text-white text-[11px] font-bold uppercase tracking-[0.08em] shadow-xs">
                    <span class="relative flex size-2 shrink-0">
                      <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                      <span class="relative inline-flex rounded-full size-2 bg-white" />
                    </span>
                    <span>{{ pick('Now Engraving', 'Sedang Ukir') }}</span>
                  </div>
                  <span class="text-[12px] font-medium tabular-nums" :class="isDark ? 'text-amber-200/75' : 'text-amber-900/65'">
                    {{ formatTime(g.checked_in_at) }}
                  </span>
                </div>

                <!-- Hero Queue Number + Guest Name + Order Items + Done CTA -->
                <div class="flex items-center gap-3.5">
                  <button
                    type="button"
                    @click="openOrderModal(g)"
                    class="flex items-center gap-3.5 min-w-0 flex-1 text-left bg-transparent border-0 p-0 cursor-pointer"
                  >
                    <div class="min-w-[60px] h-[60px] px-2 rounded-[14px] bg-amber-500 text-white flex items-center justify-center text-[22px] font-bold tabular-nums tracking-[-0.02em] shrink-0 shadow-sm">
                      {{ g.queue_number ? `#${g.queue_number}` : initials(guestName(g)) }}
                    </div>
                    <div class="min-w-0 flex-1 flex flex-col gap-1">
                      <p class="text-[18px] font-semibold leading-tight tracking-[-0.015em] truncate flex items-center gap-2">
                        <span class="truncate">{{ guestName(g) }}</span>
                        <span
                          v-if="isVip(g)"
                          class="shrink-0 px-1.5 py-[2px] rounded-[5px] text-[10px] font-semibold"
                          :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
                        >{{ vipBadgeText(g) }}</span>
                      </p>
                      <div v-if="guestEngravingItems(g).length > 0" class="flex flex-wrap items-center gap-1.5">
                        <span
                          v-for="(item, idx) in guestEngravingItems(g).slice(0, 4)"
                          :key="idx"
                          class="inline-flex items-center px-2 py-0.5 rounded-[7px] text-[13px] font-medium border-[0.5px]"
                          :class="isDark
                            ? 'bg-black/25 border-amber-300/25 text-white'
                            : 'bg-white border-amber-500/25 text-[#111111]'"
                        >
                          {{ item.text }}
                        </span>
                        <span
                          v-if="guestEngravingItems(g).length > 4"
                          class="text-[12px] font-medium"
                          :class="mutedClass"
                        >
                          +{{ guestEngravingItems(g).length - 4 }}
                        </span>
                      </div>
                      <p v-else class="text-[13.5px] font-medium truncate" :class="isDark ? 'text-white/80' : 'text-[#333333]'">
                        {{ guestEngravingCompact(g) || `···${codeTail(g)}` }}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    :disabled="pickupBusyId === g.id"
                    @click="markLineOrderDone(g)"
                    class="h-[48px] px-5 rounded-full bg-[#111111] hover:bg-neutral-800 active:scale-[0.98] text-white text-[14.5px] font-semibold cursor-pointer inline-flex items-center gap-2 shrink-0 transition-all shadow-sm disabled:opacity-50"
                    :class="isDark ? '!bg-white !text-[#111111] hover:!bg-white/90' : ''"
                    :title="pick('Mark order finished (fallback if customer did not slide Done)', 'Tandai selesai (cadangan jika tamu belum geser Selesai)')"
                  >
                    <CheckCircle2 class="w-[18px] h-[18px]" />
                    <span>{{ pick('Done', 'Selesai') }}</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Section Divider for Waiting in Line (when 1-Host Spotlight is visible) -->
            <div
              v-if="isServiceLineFlow && activeTab === 'log' && serviceLineNowEngravingRows.length > 0 && serviceLineWaitingRows.length > 0"
              class="pt-1 pb-2 px-1 flex items-center justify-between border-t-[0.5px]"
              :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.07]'"
            >
              <span class="text-[11px] font-semibold uppercase tracking-[0.06em]" :class="mutedClass">
                {{ pick('Next in Line', 'Antrean Berikutnya') }} ({{ serviceLineWaitingRows.length }})
              </span>
            </div>

            <div
              v-for="g in displayPanelRows"
              :key="g.id"
              class="flex items-center gap-3 py-3 px-2 rounded-[12px] transition-colors"
              :class="isAnyServiceFlow && isOrderDone(g)
                ? (isDark ? 'opacity-70' : 'opacity-75')
                : (isServiceFlow && isAssignedToThisStation(g) && g.queue_status === 'engraving'
                  ? (isDark ? 'bg-[#0D72CB]/20 ring-1 ring-[#0D72CB]/45' : 'bg-[#0D72CB]/[0.09] ring-1 ring-[#0D72CB]/30')
                  : (isAnyServiceFlow && g.queue_status === 'engraving'
                    ? (isDark ? 'bg-amber-500/[0.08]' : 'bg-amber-500/[0.06]')
                    : ''))"
            >
              <button
                type="button"
                @click="isAnyServiceFlow ? openOrderModal(g) : undefined"
                class="flex items-center gap-2.5 min-w-0 flex-1 text-left bg-transparent border-0 p-0"
                :class="isAnyServiceFlow ? 'cursor-pointer' : 'cursor-default'"
              >
                <div
                  class="rounded-full flex items-center justify-center font-semibold shrink-0 tabular-nums"
                  :class="[
                    isServiceLineFlow ? 'size-10 text-[13px]' : 'size-8 text-[11px]',
                    isAnyServiceFlow && isOrderDone(g)
                      ? 'bg-emerald-600 text-white'
                      : (isAnyServiceFlow && g.queue_status === 'engraving'
                        ? (isServiceFlow && isAssignedToThisStation(g) ? 'bg-[#0D72CB] text-white' : 'bg-amber-500 text-white')
                        : (isDark ? 'bg-white/[0.09] text-white' : 'bg-[#f2f2f7] text-[#111111]'))
                  ]"
                >
                  {{ g.queue_number && isAnyServiceFlow ? `#${g.queue_number}` : initials(guestName(g)) }}
                </div>
                <div class="min-w-0 flex-1">
                  <p class="text-[13.5px] font-medium leading-tight truncate flex items-center gap-1.5 flex-wrap">
                    <span class="truncate">{{ guestName(g) }}</span>
                    <span
                      v-if="isVip(g)"
                      class="shrink-0 px-1.5 py-[1px] rounded-[4px] text-[9.5px] font-semibold"
                      :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
                    >{{ vipBadgeText(g) }}</span>
                    <span
                      v-if="isServiceLineFlow && !isOrderDone(g) && g.queue_status === 'engraving'"
                      class="shrink-0 px-2 py-[2px] rounded-[6px] text-[10.5px] font-semibold bg-amber-500/20 text-amber-800"
                      :class="isDark ? '!text-amber-300' : ''"
                    >
                      {{ pick('Now Engraving', 'Sedang Ukir') }}
                    </span>
                    <button
                      v-else-if="isServiceFlow && !isOrderDone(g) && g.queue_status === 'engraving'"
                      type="button"
                      @click.stop="openReassignModal(g)"
                      class="shrink-0 px-2 py-[2px] rounded-[6px] text-[10.5px] font-semibold inline-flex items-center gap-0.5 cursor-pointer transition-opacity hover:opacity-85 border-0"
                      :class="isAssignedToThisStation(g) ? 'bg-[#0D72CB] text-white' : 'bg-amber-500/20 text-amber-800'"
                      :title="pick('Move order to another tab', 'Pindahkan pesanan ke tab lain')"
                    >
                      <span>{{ assignedStationLabelOf(g) || pick('Engraving', 'Ukir') }}</span>
                      <ChevronDown class="w-3 h-3 opacity-80" />
                    </button>
                  </p>
                  <p
                    v-if="isAnyServiceFlow"
                    class="text-[12px] leading-tight truncate mt-0.5"
                    :class="isDark ? 'text-white/80' : 'text-[#333333]'"
                  >
                    <span v-if="guestEngravingCompact(g)" class="font-medium">{{ guestEngravingCompact(g) }}</span>
                    <span v-else class="font-mono" :class="mutedClass">···{{ codeTail(g) }}</span>
                    <span class="font-normal" :class="mutedClass"> · {{ formatTime(isOrderDone(g) ? (g.checked_out_at || g.checked_in_at) : g.checked_in_at) }}</span>
                  </p>
                  <p v-else class="text-[11.5px] leading-tight truncate mt-0.5" :class="mutedClass">
                    <span class="font-mono">···{{ codeTail(g) }}</span>
                    · {{ formatTime(g.checked_in_at) }}
                    <template v-if="g.checked_in_by"> · {{ g.checked_in_by }}</template>
                  </p>
                </div>
              </button>

              <!-- Engraving Line (1-Host) Row Action: Single 44px Done Fallback Button (or Done pill) -->
              <div v-if="isServiceLineFlow" class="flex items-center gap-2 shrink-0">
                <span
                  v-if="isOrderDone(g)"
                  class="h-[34px] px-3 rounded-full text-[11.5px] font-semibold inline-flex items-center shrink-0 select-none bg-emerald-500/15 text-emerald-700"
                  :class="isDark ? '!text-emerald-300' : ''"
                >
                  {{ pick('Done', 'Selesai') }}
                </span>
                <button
                  v-else
                  type="button"
                  :disabled="pickupBusyId === g.id"
                  @click="markLineOrderDone(g)"
                  class="h-[44px] px-4 rounded-full bg-[#111111] hover:bg-neutral-800 active:scale-[0.98] text-white text-[13.5px] font-semibold cursor-pointer inline-flex items-center gap-1.5 shrink-0 transition-all disabled:opacity-50"
                  :class="isDark ? '!bg-white !text-[#111111] hover:!bg-white/90' : ''"
                  :title="pick('Mark order finished (fallback if customer did not slide Done)', 'Tandai selesai (cadangan jika tamu belum geser Selesai)')"
                >
                  <CheckCircle2 class="w-4 h-4" />
                  <span>{{ pick('Done', 'Selesai') }}</span>
                </button>
              </div>

              <!-- Service Flow Row Actions: Print + Ready / Single Status Pill (tap row to View Order) -->
              <div v-else-if="isServiceFlow" class="flex items-center gap-2 shrink-0">
                <button
                  v-if="guestEngravingItems(g).length > 0"
                  type="button"
                  @click="printSingleOrder(g)"
                  class="size-[44px] rounded-full border-[0.5px] flex items-center justify-center cursor-pointer transition-colors shrink-0 active:scale-95"
                  :class="isDark ? 'border-white/15 bg-white/[0.04] text-white/80 hover:text-white hover:bg-white/[0.12]' : 'border-black/12 bg-white text-[#52525b] hover:text-[#111111] hover:bg-black/[0.05]'"
                  :title="pick('Print engraving slip', 'Cetak slip pesanan ukir')"
                >
                  <Printer class="w-[18px] h-[18px]" />
                </button>
                <span
                  v-if="isOrderDone(g)"
                  class="h-[34px] px-3 rounded-full text-[11.5px] font-semibold inline-flex items-center shrink-0 select-none bg-emerald-500/15 text-emerald-700"
                  :class="isDark ? '!text-emerald-300' : ''"
                >
                  {{ serviceStageBadge(g) }}
                </span>
                <button
                  v-else-if="canMarkReadyHere(g)"
                  type="button"
                  :disabled="pickupBusyId === g.id"
                  @click="markReadyForPickup(g)"
                  class="h-[44px] px-4 rounded-full bg-[#0D72CB] hover:bg-[#0B62B0] active:scale-[0.98] text-white text-[13.5px] font-semibold cursor-pointer inline-flex items-center gap-1.5 shrink-0 transition-all disabled:opacity-50"
                  :title="pick('Mark Ready for Pickup — auto-starts next order in queue', 'Tandai Siap Diambil — otomatis mulai antrean berikutnya')"
                >
                  <BellRing class="w-4 h-4" />
                  <span>{{ pick('Ready', 'Siap') }}</span>
                </button>
                <span
                  v-else-if="g.queue_status === 'ready_pickup'"
                  class="h-[34px] px-3 rounded-full text-[11.5px] font-semibold inline-flex items-center gap-1.5 shrink-0 select-none border-[0.5px]"
                  :class="isDark ? 'bg-[#0D72CB]/15 border-[#0D72CB]/30 text-[#7CC0F7]' : 'bg-[#0D72CB]/[0.08] border-[#0D72CB]/20 text-[#0D72CB]'"
                  :title="pick('Waiting for customer to scan Pickup QR', 'Menunggu tamu scan QR Ambil')"
                >
                  <CheckCircle2 class="w-3.5 h-3.5" />
                  <span>{{ assignedStationLabelOf(g) ? pick('Waiting Pickup · {st}', 'Siap Ambil · {st}', { st: assignedStationLabelOf(g) }) : pick('Waiting Pickup', 'Siap Ambil') }}</span>
                </span>
                <button
                  v-else-if="g.queue_status !== 'engraving'"
                  type="button"
                  @click.stop="openReassignModal(g)"
                  class="h-[36px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors border-[0.5px]"
                  :class="isDark ? 'bg-white/[0.08] border-white/12 text-white/80 hover:bg-white/[0.14]' : 'bg-black/[0.04] border-black/10 text-[#52525b] hover:bg-black/[0.08] hover:text-[#111111]'"
                  :title="pick('Assign to a scanner tab', 'Pindahkan ke tab scanner')"
                >
                  <span>{{ pick('In Queue', 'Antre') }}</span>
                  <ChevronDown class="w-3 h-3 opacity-75" />
                </button>
              </div>

              <template v-if="cancelArmed === g.id">
                <button
                  type="button"
                  @click="cancelArmed = null"
                  class="h-[30px] px-2.5 rounded-full border-[0.5px] text-[11.5px] font-medium cursor-pointer shrink-0"
                  :class="isDark ? 'border-white/15 text-white/75 hover:bg-white/10' : 'border-black/12 text-[#52525b] hover:bg-black/5'"
                >{{ pick('Keep', 'Batal') }}</button>
                <button
                  type="button"
                  @click="cancelEntry(g)"
                  class="h-[30px] px-3 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-[11.5px] font-medium cursor-pointer shrink-0"
                >{{ pick('Undo', 'Ya, Hapus') }}</button>
              </template>
              <button
                v-else-if="!isAnyServiceFlow"
                type="button"
                @click="armCancel(g.id)"
                class="h-[30px] px-2.5 rounded-full border-[0.5px] text-[11.5px] font-medium cursor-pointer inline-flex items-center gap-1 shrink-0 transition-colors"
                :class="isDark ? 'border-white/12 text-white/65 hover:text-white hover:bg-white/[0.08]' : 'border-black/10 text-[#6e6e73] hover:text-[#111111] hover:bg-black/[0.04]'"
              >
                <Undo2 class="w-3 h-3" />
                <span>{{ pick('Undo', 'Batal') }}</span>
              </button>
            </div>
            <p v-if="!displayPanelRows.length && !(isServiceLineFlow && activeTab === 'log' && serviceLineNowEngravingRows.length > 0) && !(isServiceFlow && activeTab === 'log' && mySpotlightOrder && !logQuery)" class="py-10 text-[13px] text-center" :class="mutedClass">
              {{
                logQuery
                  ? pick('No matching order found.', 'Tidak ada pesanan yang cocok.')
                  : (activeTab === 'all'
                    ? (isServiceLineFlow ? pick('No orders yet. Scan a line entry QR to start.', 'Belum ada pesanan. Scan QR masuk barisan untuk mulai.') : pick('No orders yet. Scan a drop-off QR to start.', 'Belum ada pesanan. Scan QR drop-off untuk mulai.'))
                    : (isServiceLineFlow
                      ? pick('No guests in the engraving line yet. Scan a guest QR to check them in.', 'Belum ada tamu di barisan ukir. Scan QR tamu untuk mulai.')
                      : (isServiceFlow && isScopedToStation
                        ? pick('No active order assigned to {st} yet. Scan a drop-off QR or wait for the next queue order.', 'Belum ada pesanan aktif untuk {st}. Scan QR drop-off atau tunggu antrean berikutnya.', { st: stationLabel || pick('this tablet', 'tablet ini') })
                        : (isServiceFlow ? pick('No items in process yet. Scan a drop-off QR to start.', 'Belum ada pesanan diproses. Scan QR drop-off untuk mulai.') : pick('No guests checked in yet.', 'Belum ada tamu yang check-in.')))))
              }}
            </p>
          </div>
        </div>
      </section>
    </div>

    <!-- ================================================================== -->
    <!-- CONFIRMATION OVERLAY (Pure White Editorial Card + Huge Confirm CTA) -->
    <!-- ================================================================== -->
    <Transition name="hud-result">
      <div
        v-if="pending"
        class="absolute inset-0 z-20 rounded-[20px] bg-black/45 flex items-center justify-center p-4 sm:p-6"
        @click.self="cancelConfirm"
      >
        <section
          class="w-full max-h-[92dvh] rounded-[28px] border-[0.5px] flex flex-col overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.28)] animate-apple-pop font-sans"
          :class="[
            isLandscapeOrderModal ? 'max-w-[900px] md:grid md:grid-cols-[minmax(320px,44%)_1fr]' : 'max-w-[440px]',
            isDark ? 'bg-[#18181a] border-white/[0.12] text-[#F5F5F5]' : 'bg-white border-black/[0.07] text-[#111111]'
          ]"
          role="dialog"
          aria-modal="true"
        >
          <!-- LEFT COLUMN: Guest Identity, Details & Primary Confirm Action -->
          <div class="flex flex-col min-h-0 max-h-full overflow-hidden">
            <div class="flex-1 min-h-0 overflow-y-auto px-7 pt-6 pb-3 flex flex-col">
              <!-- Quiet Top Row: Status Bar Accent + Queue # + Close × (mobile or non-landscape) -->
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-2">
                  <span
                    class="w-6 h-[3px] rounded-full"
                    :class="effectiveScanMode === 'out' ? 'bg-amber-500' : (doorFlowMode === 'counter_redeem' ? 'bg-[#0D72CB]' : 'bg-[#111111]')"
                    :style="isDark && effectiveScanMode !== 'out' && doorFlowMode !== 'counter_redeem' ? { backgroundColor: '#ffffff' } : undefined"
                  />
                  <span
                    v-if="queueEnabled && pending.queue_number"
                    class="font-mono text-[12px] font-semibold"
                    :class="isDark ? 'text-white/80' : 'text-[#111111]'"
                  >
                    #{{ pending.queue_number }}
                  </span>
                </div>

                <button
                  type="button"
                  @click="cancelConfirm"
                  class="size-[28px] rounded-full flex items-center justify-center cursor-pointer transition-colors apple-press shrink-0"
                  :class="[
                    isLandscapeOrderModal ? 'md:hidden' : '',
                    isDark ? 'bg-white/[0.10] text-white/70 hover:text-white hover:bg-white/[0.16]' : 'bg-black/[0.16] text-white hover:bg-black/[0.28]'
                  ]"
                  :aria-label="pick('Close', 'Tutup')"
                >
                  <X class="w-3.5 h-3.5 stroke-[2.4]" />
                </button>
              </div>

              <!-- Monospace Micro-Kicker -->
              <div class="mt-5 flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.04em]" :class="isDark ? 'text-white/60' : 'text-[#111111]/65'">
                <span>
                  {{
                    effectiveScanMode === 'out'
                      ? (isServiceFlow ? pick('Confirm Pickup · End Queue', 'Konfirmasi Pengambilan · Akhiri Antrean') : pick('Confirm Check-Out', 'Konfirmasi Check-Out'))
                      : (doorFlowMode === 'counter_redeem'
                        ? pick('Counter Redeem · Check-In & Exit', 'Counter · Masuk & Keluar')
                        : (isServiceFlow ? pick('Confirm Drop-Off · Start Process', 'Konfirmasi Drop-Off · Mulai Proses') : pick('Confirm Check-In', 'Konfirmasi Check-In')))
                  }}
                </span>
                <span class="opacity-40">·</span>
                <span>···{{ codeTail(pending) }}</span>
                <span
                  v-if="isVip(pending)"
                  class="ml-0.5 px-1.5 py-[1px] rounded-[4px] font-sans text-[10px] font-semibold tracking-normal"
                  :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
                >{{ vipBadgeText(pending) }}</span>
              </div>

              <!-- Big Editorial Guest Name -->
              <h3 class="mt-2 text-[25px] sm:text-[27px] font-medium leading-[1.18] tracking-[-0.025em] break-words">
                {{ guestName(pending) }}
              </h3>
              <p
                v-if="pendingIdentitySubtitle"
                class="mt-1.5 text-[13.5px] leading-snug"
                :class="mutedClass"
              >
                {{ pendingIdentitySubtitle }}
              </p>

              <!-- Airy Frameless Guest Details -->
              <div v-if="pendingDetailRows.length" class="mt-6 flex flex-col gap-2.5">
                <span class="font-mono text-[10.5px] uppercase tracking-[0.04em]" :class="isDark ? 'text-white/35' : 'text-black/35'">
                  {{ pick('Guest Details', 'Detail Tamu') }}
                </span>
                <div class="flex flex-col gap-2.5 pt-0.5">
                  <div
                    v-for="row in pendingDetailRows"
                    :key="row.label"
                    class="flex items-baseline justify-between gap-4"
                  >
                    <span class="text-[13px] shrink-0" :class="mutedClass">{{ row.label }}</span>
                    <span
                      class="text-[13.5px] font-medium text-right truncate"
                      :class="row.mono ? 'font-mono tabular-nums' : ''"
                    >
                      {{ row.value }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Party Size Stepper (ONLY shown for Live Queue / multi-pax when not Counter Redeem) -->
              <div
                v-if="showPartySizeStepper"
                class="mt-5 pt-4 border-t-[0.5px] flex items-center justify-between gap-3"
                :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.07]'"
              >
                <div class="min-w-0">
                  <p class="text-[13px] font-medium">{{ pick('Party Size', 'Jumlah Tamu') }}</p>
                  <p class="text-[11.5px]" :class="mutedClass">{{ pick('Primary guest plus companions', 'Tamu utama beserta pendamping') }}</p>
                </div>
                <div
                  class="inline-flex items-center rounded-full border-[0.5px] p-0.5 shrink-0"
                  :class="isDark ? 'border-white/[0.12] bg-white/[0.05]' : 'border-black/[0.09] bg-[#F5F5F7]'"
                >
                  <button
                    type="button"
                    @click="pendingPartySize = Math.max(1, pendingPartySize - 1)"
                    class="size-8 rounded-full flex items-center justify-center text-[16px] cursor-pointer transition-colors"
                    :class="isDark ? 'hover:bg-white/10 text-white' : 'hover:bg-white text-[#111111]'"
                  >−</button>
                  <span class="min-w-[30px] text-center text-[14px] font-semibold tabular-nums font-mono">{{ pendingPartySize }}</span>
                  <button
                    type="button"
                    @click="pendingPartySize = Math.min(10, pendingPartySize + 1)"
                    class="size-8 rounded-full flex items-center justify-center text-[16px] cursor-pointer transition-colors"
                    :class="isDark ? 'hover:bg-white/10 text-white' : 'hover:bg-white text-[#111111]'"
                  >+</button>
                </div>
              </div>

              <!-- Inline Warning / Blocked Banner -->
              <div
                v-if="pendingProblem"
                class="mt-5 px-3.5 py-2.5 rounded-[12px] text-[12.5px] font-medium flex items-center gap-2"
                :class="pendingProblem.class"
              >
                <TriangleAlert class="w-4 h-4 shrink-0" />
                <span>{{ pendingProblem.text }}</span>
              </div>
            </div>

            <!-- Huge Direct-Thumb Confirm CTA at Bottom -->
            <div class="px-7 pt-4 pb-6 flex flex-col gap-2 shrink-0 select-none">
              <button
                type="button"
                :disabled="Boolean(pendingProblem) || isChecking"
                @click="confirmPending"
                class="w-full h-[58px] rounded-[16px] text-[15.5px] font-medium cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 transition-all apple-press"
                :class="isDark ? 'bg-white text-[#111111] hover:bg-neutral-200' : 'bg-[#111111] text-white hover:bg-[#222222]'"
              >
                <component :is="effectiveScanMode === 'out' ? LogOut : LogIn" class="w-[18px] h-[18px]" />
                <span>
                  {{
                    effectiveScanMode === 'in'
                      ? (doorFlowMode === 'counter_redeem'
                        ? pick('Confirm & Complete', 'Konfirmasi & Selesai')
                        : (isServiceFlow
                          ? pick('Confirm Drop-Off', 'Konfirmasi Drop-Off')
                          : (venueCapEnabled && insideCount + pendingPartySize > maxCapacity
                            ? pick('Room Full', 'Ruangan Penuh')
                            : (pendingPartySize > 1
                              ? pick('Confirm Check-In ({count})', 'Konfirmasi Check-In ({count})', { count: pendingPartySize })
                              : pick('Confirm Check-In', 'Konfirmasi Check-In')))))
                      : (isServiceFlow ? pick('Confirm Pickup & End Queue', 'Konfirmasi Ambil & Akhiri Antrean') : pick('Confirm Check-Out', 'Konfirmasi Check-Out'))
                  }}
                </span>
              </button>
            </div>
          </div>

          <!-- RIGHT COLUMN (Landscape Order / Menu Manifest — Full Readability) -->
          <div
            v-if="isLandscapeOrderModal"
            class="flex flex-col min-h-0 max-h-[44dvh] md:max-h-[92dvh] border-t md:border-t-0 md:border-l-[0.5px]"
            :class="isDark ? 'bg-white/[0.03] border-white/[0.09]' : 'bg-[#F7F7F8] border-black/[0.07]'"
          >
            <!-- Right Panel Header -->
            <div
              class="px-7 pt-6 pb-4 flex items-center justify-between gap-3 shrink-0 border-b-[0.5px]"
              :class="isDark ? 'border-white/[0.07]' : 'border-black/[0.06]'"
            >
              <div class="flex items-center gap-2.5 min-w-0">
                <Sparkles v-if="pendingEngravingItems.length > 0 || (isServiceFlow && !isLandscapeMenuModal)" class="w-4 h-4 shrink-0 text-[#0D72CB]" />
                <UtensilsCrossed v-else class="w-4 h-4 shrink-0 text-[#0D72CB]" />
                <span class="font-mono text-[11.5px] font-semibold uppercase tracking-[0.06em]" :class="isDark ? 'text-white/75' : 'text-[#111111]/80'">
                  {{
                    pendingEngravingItems.length > 0 || (isServiceFlow && !isLandscapeMenuModal)
                      ? pick('Engraving Order', 'Pesanan Ukir')
                      : pick('Selected Menu', 'Menu Pilihan')
                  }}
                </span>
                <span
                  v-if="pendingEngravingItems.length > 0"
                  class="px-2 py-0.5 rounded-full font-mono text-[11px] font-semibold tabular-nums"
                  :class="isDark ? 'bg-[#0D72CB]/20 text-[#7CC0F7]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
                >
                  {{ pendingEngravingItems.length }} {{ pendingEngravingItems.length === 1 ? 'ITEM' : 'ITEMS' }}
                </span>
                <span
                  v-else-if="pendingWishlistTotalCount > 0"
                  class="px-2 py-0.5 rounded-full font-mono text-[11px] font-semibold tabular-nums"
                  :class="isDark ? 'bg-[#0D72CB]/20 text-[#7CC0F7]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
                >
                  {{ pendingWishlistTotalCount }} {{ pendingWishlistTotalCount === 1 ? pick('ITEM', 'ITEM') : pick('ITEMS', 'ITEM') }}
                </span>
              </div>

              <div class="flex items-center gap-2.5 shrink-0">
                <span
                  v-if="pendingWishlistHasSoldOut"
                  class="px-2 py-0.5 rounded-[6px] bg-[#9b0707]/12 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] text-[#9b0707]"
                >
                  {{ pick('Item Sold Out', 'Ada Menu Habis') }}
                </span>
                <button
                  type="button"
                  @click="cancelConfirm"
                  class="hidden md:flex size-[28px] rounded-full items-center justify-center cursor-pointer transition-colors apple-press shrink-0"
                  :class="isDark ? 'bg-white/[0.10] text-white/70 hover:text-white hover:bg-white/[0.16]' : 'bg-black/[0.12] text-[#111111] hover:bg-black/[0.20]'"
                  :aria-label="pick('Close', 'Tutup')"
                >
                  <X class="w-3.5 h-3.5 stroke-[2.4]" />
                </button>
              </div>
            </div>

            <!-- Right Panel Detailed Items List -->
            <div class="flex-1 min-h-0 overflow-y-auto px-7 py-4 flex flex-col gap-5">
              <!-- Engraving Order Items (Clean 3-Line Stack: Unclipped Font Preview · Font Selected · Product/Note) -->
              <div
                v-if="pendingEngravingItems.length > 0"
                class="flex flex-col divide-y-[0.5px] overflow-visible"
                :class="isDark ? 'divide-white/[0.07]' : 'divide-black/[0.07]'"
              >
                <div
                  v-for="(eItem, ei) in pendingEngravingItems"
                  :key="`${eItem.id}-${ei}`"
                  class="py-3.5 first:pt-1 last:pb-1 flex items-start gap-3 overflow-visible"
                >
                  <span class="font-mono text-[12px] opacity-45 shrink-0 pt-2 tabular-nums">{{ ei + 1 }}.</span>
                  <div class="flex-1 min-w-0 flex flex-col items-start gap-1 overflow-visible">
                    <span
                      class="leading-[1.45] py-[3px] px-[8px] -mx-[8px] -my-[3px] inline-block break-words max-w-full"
                      :class="isDark ? 'text-white' : 'text-[#111111]'"
                      :style="scannerEngravingStyle(eItem)"
                    >
                      {{ eItem.text }}
                    </span>
                    <span class="font-mono text-[11px] uppercase tracking-[0.05em]" :class="mutedClass">
                      {{ eItem.fontName }} · {{ eItem.text.length }} chars
                    </span>
                    <span
                      v-if="eItem.note"
                      class="text-[12px] leading-snug break-words"
                      :class="isDark ? 'text-neutral-300' : 'text-neutral-700'"
                    >
                      {{ eItem.note }}
                    </span>
                  </div>
                </div>
              </div>

              <div
                v-if="pendingWishlistItems.length > 0"
                class="flex flex-col divide-y-[0.5px]"
                :class="isDark ? 'divide-white/[0.07]' : 'divide-black/[0.07]'"
              >
                <div
                  v-for="wItem in pendingWishlistItems"
                  :key="wItem.key"
                  class="py-3.5 first:pt-1 last:pb-1 flex items-start gap-3.5"
                >
                  <!-- Dish Thumbnail -->
                  <div
                    class="size-[56px] rounded-[12px] shrink-0 overflow-hidden flex items-center justify-center border-[0.5px] p-1"
                    :class="isDark ? 'bg-white/[0.06] border-white/[0.08]' : 'bg-white border-black/[0.07]'"
                  >
                    <img
                      v-if="resolveScannerItemImage(wItem)"
                      :src="resolveScannerItemImage(wItem)"
                      :alt="wItem.itemName"
                      class="w-full h-full object-contain"
                      :class="isScannerWishlistItemSoldOut(wItem) ? 'opacity-35 grayscale' : ''"
                    />
                    <UtensilsCrossed v-else class="w-5 h-5 opacity-25" />
                  </div>

                  <!-- Prominent Quantity Badge -->
                  <span
                    class="font-mono text-[19px] font-semibold tabular-nums shrink-0 min-w-[34px] pt-0.5 leading-tight"
                    :class="isScannerWishlistItemSoldOut(wItem) ? 'text-[#737373] line-through' : 'text-[#0D72CB]'"
                  >
                    {{ wItem.qty }}×
                  </span>

                  <!-- Full Unwrapped Dish Name + Variant Pill -->
                  <div class="flex-1 min-w-0 flex flex-col gap-1">
                    <span
                      class="text-[15px] font-semibold leading-snug break-words"
                      :class="isScannerWishlistItemSoldOut(wItem) ? 'line-through opacity-50' : ''"
                    >
                      {{ wItem.itemName }}
                    </span>
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span
                        v-if="wItem.variantLabel"
                        class="inline-flex items-center px-2 py-0.5 rounded-[6px] font-mono text-[11px] font-medium uppercase tracking-[0.03em]"
                        :class="isDark ? 'bg-white/[0.08] text-white/75' : 'bg-black/[0.06] text-[#262626]'"
                      >
                        {{ wItem.variantLabel }}
                      </span>
                      <span
                        v-if="wItem.qty > 1 && wItem.price && !isScannerWishlistItemSoldOut(wItem)"
                        class="text-[11.5px] tabular-nums"
                        :class="mutedClass"
                      >
                        {{ wItem.price }} {{ pick('ea', '/pcs') }}
                      </span>
                    </div>
                  </div>

                  <!-- Line Subtotal / Sold Out Status -->
                  <div class="shrink-0 text-right pt-0.5">
                    <span
                      v-if="isScannerWishlistItemSoldOut(wItem)"
                      class="inline-flex px-2 py-0.5 rounded-[5px] bg-[#9b0707]/12 font-mono text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#9b0707]"
                    >
                      {{ pick('SOLD OUT', 'HABIS') }}
                    </span>
                    <span
                      v-else-if="wItem.price"
                      class="text-[14.5px] font-semibold tabular-nums whitespace-nowrap"
                    >
                      {{ formatScannerLineSubtotal(wItem.price, wItem.qty) }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Empty Order / Wishlist State -->
              <div
                v-else-if="pendingEngravingItems.length === 0"
                class="h-full min-h-[180px] flex flex-col items-center justify-center text-center px-4 py-8 gap-2"
              >
                <div
                  class="size-11 rounded-full flex items-center justify-center"
                  :class="isDark ? 'bg-white/[0.06] text-white/40' : 'bg-black/[0.05] text-black/35'"
                >
                  <Sparkles v-if="isServiceFlow && !isLandscapeMenuModal" class="w-5 h-5" />
                  <UtensilsCrossed v-else class="w-5 h-5" />
                </div>
                <p class="text-[14px] font-medium mt-1">
                  {{
                    isServiceFlow && !isLandscapeMenuModal
                      ? pick('No engraving items attached', 'Belum ada pesanan ukir')
                      : pick('No pre-selected menu', 'Belum ada menu dipilih')
                  }}
                </p>
                <p class="text-[12.5px] max-w-[260px] leading-snug" :class="mutedClass">
                  {{
                    isServiceFlow && !isLandscapeMenuModal
                      ? pick('Guest did not submit engraving details on this pass.', 'Tamu belum mengisi detail ukiran pada tiket ini.')
                      : pick('Guest has not saved a wishlist — they will order directly at the counter.', 'Tamu belum menyimpan wishlist — akan pesan langsung di kasir.')
                  }}
                </p>
              </div>
            </div>

            <!-- Pinned Order Summary Footer -->
            <div
              v-if="pendingWishlistItems.length > 0"
              class="px-7 py-4 border-t-[0.5px] flex items-center justify-between gap-4 shrink-0"
              :class="isDark ? 'border-white/[0.08] bg-white/[0.02]' : 'border-black/[0.07] bg-white/70'"
            >
              <div class="flex flex-col">
                <span class="font-mono text-[10.5px] uppercase tracking-[0.05em]" :class="mutedClass">
                  {{ pick('Estimated Total', 'Estimasi Total') }}
                </span>
                <span class="text-[12px]" :class="mutedClass">
                  {{ pendingWishlistTotalCount }} {{ pendingWishlistTotalCount === 1 ? pick('item selected', 'item dipilih') : pick('items selected', 'item dipilih') }}
                </span>
              </div>
              <span
                v-if="pendingWishlistEstimatedTotal"
                class="text-[20px] font-semibold tabular-nums tracking-[-0.02em]"
              >
                {{ pendingWishlistEstimatedTotal }}
              </span>
            </div>
          </div>
        </section>
      </div>
    </Transition>

    <!-- ================================================================== -->
    <!-- VIEW ORDER MODAL (Engraver Quick-Inspect + Print + Mark Ready)     -->
    <!-- ================================================================== -->
    <Transition name="hud-result">
      <div
        v-if="inspectingOrderGuest"
        class="absolute inset-0 z-30 rounded-[20px] bg-black/45 flex items-center justify-center p-4 sm:p-6"
        @click.self="closeOrderModal"
      >
        <section
          class="w-full max-w-[540px] max-h-[90dvh] rounded-[28px] border-[0.5px] flex flex-col overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.28)] animate-apple-pop font-sans"
          :class="isDark ? 'bg-[#18181a] border-white/[0.12] text-[#F5F5F5]' : 'bg-white border-black/[0.07] text-[#111111]'"
          role="dialog"
          aria-modal="true"
        >
          <!-- Modal Header -->
          <div
            class="px-7 pt-6 pb-4 flex items-start justify-between gap-3 shrink-0 border-b-[0.5px]"
            :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.07]'"
          >
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 flex-wrap">
                <span
                  v-if="inspectingOrderGuest.queue_number"
                  class="font-mono text-[12px] font-semibold px-2 py-0.5 rounded-full"
                  :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
                >#{{ String(inspectingOrderGuest.queue_number).padStart(3, '0') }}</span>
                <span
                  v-if="inspectingOrderGuest.queue_status === 'ready_pickup'"
                  class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#0D72CB]/15 text-[#0D72CB]"
                >{{ pick('Pickup Ready', 'Siap Ambil') }}</span>
                <span
                  v-else-if="inspectingOrderGuest.queue_status === 'engraving'"
                  class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/20 text-amber-600"
                >{{ pick('Now Engraving', 'Sedang Ukir') }}</span>
                <span
                  v-else
                  class="px-2 py-0.5 rounded-full text-[11px] font-medium"
                  :class="isDark ? 'bg-white/10 text-white/75' : 'bg-black/[0.06] text-[#52525b]'"
                >{{ pick('In Queue', 'Antre') }}</span>
                <span class="font-mono text-[11.5px]" :class="mutedClass">···{{ codeTail(inspectingOrderGuest) }}</span>
              </div>
              <h3 class="text-[20px] font-semibold tracking-[-0.02em] leading-tight mt-2 truncate">
                {{ guestName(inspectingOrderGuest) }}
              </h3>
              <p class="text-[12px] mt-0.5" :class="mutedClass">
                {{ pick('Dropped off', 'Drop-off') }} {{ formatTime(inspectingOrderGuest.checked_in_at) }}
                <template v-if="inspectingOrderItems.length > 0">
                  · {{ inspectingOrderItems.length }} {{ inspectingOrderItems.length === 1 ? pick('item', 'item') : pick('items', 'item') }}
                </template>
              </p>
            </div>
            <button
              type="button"
              @click="closeOrderModal"
              class="size-8 rounded-full flex items-center justify-center cursor-pointer transition-colors shrink-0"
              :class="isDark ? 'bg-white/[0.08] text-white/70 hover:bg-white/[0.14]' : 'bg-black/[0.05] text-black/60 hover:bg-black/[0.1]'"
              :aria-label="pick('Close', 'Tutup')"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Engraving Order Items (3-Line Unclipped Stack + Copy) -->
          <div class="flex-1 min-h-0 overflow-y-auto px-7 py-5 flex flex-col gap-3">
            <div
              v-if="inspectingOrderItems.length > 0"
              class="flex flex-col divide-y-[0.5px] overflow-visible"
              :class="isDark ? 'divide-white/[0.08]' : 'divide-black/[0.08]'"
            >
              <div
                v-for="(item, idx) in inspectingOrderItems"
                :key="`${item.id}-${idx}`"
                class="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3 overflow-visible"
              >
                <span class="font-mono text-[12px] opacity-45 shrink-0 pt-2 tabular-nums">{{ idx + 1 }}.</span>
                <div class="flex-1 min-w-0 flex flex-col items-start gap-1 overflow-visible">
                  <span
                    class="leading-[1.45] py-[3px] px-[8px] -mx-[8px] -my-[3px] inline-block break-words max-w-full"
                    :class="isDark ? 'text-white' : 'text-[#111111]'"
                    :style="scannerEngravingStyle(item)"
                  >
                    {{ item.text }}
                  </span>
                  <span class="text-[11px] font-medium uppercase tracking-[0.04em]" :class="mutedClass">
                    {{ item.fontName }} · {{ item.text.length }} chars
                  </span>
                  <span
                    v-if="item.note"
                    class="text-[12.5px] leading-snug"
                    :class="isDark ? 'text-white/80' : 'text-[#333333]'"
                  >
                    {{ item.note }}
                  </span>
                </div>
                <button
                  type="button"
                  @click="copyOrderText(item.text)"
                  class="size-8 rounded-full border-[0.5px] flex items-center justify-center cursor-pointer transition-colors shrink-0 mt-1"
                  :class="isDark ? 'border-white/12 text-white/65 hover:text-white hover:bg-white/[0.08]' : 'border-black/10 text-[#6e6e73] hover:text-[#111111] hover:bg-black/[0.04]'"
                  :title="pick('Copy exact text', 'Salin teks ukiran')"
                >
                  <Copy class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div v-else class="py-10 text-center text-[13px]" :class="mutedClass">
              {{ pick('No engraving items attached to this pass.', 'Tidak ada detail ukiran pada tiket ini.') }}
            </div>
          </div>

          <!-- Modal Footer: Undo · Print · Mark Ready / Pick Up (or Done in 1-Host Line Mode) -->
          <div
            class="px-7 py-4 border-t-[0.5px] flex items-center justify-between gap-2.5 shrink-0"
            :class="isDark ? 'border-white/[0.08] bg-white/[0.02]' : 'border-black/[0.07] bg-[#fafafa]'"
          >
            <div class="flex items-center gap-2">
              <button
                v-if="!isServiceLineFlow && inspectingOrderItems.length > 0"
                type="button"
                @click="printSingleOrder(inspectingOrderGuest)"
                class="h-[46px] px-5 rounded-full border-[0.5px] text-[14px] font-medium cursor-pointer inline-flex items-center gap-2 transition-colors"
                :class="isDark ? 'border-white/15 text-white hover:bg-white/[0.09]' : 'border-black/12 text-[#111111] bg-white hover:bg-black/[0.04]'"
              >
                <Printer class="w-[18px] h-[18px]" />
                <span>{{ pick('Print', 'Cetak') }}</span>
              </button>
              <button
                v-if="!isOrderDone(inspectingOrderGuest)"
                type="button"
                @click="undoInspectingOrder"
                class="h-[46px] px-4 rounded-full border-[0.5px] text-[13.5px] font-medium cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                :class="isDark ? 'border-white/12 text-white/65 hover:text-rose-400 hover:border-rose-400/40' : 'border-black/10 text-[#6e6e73] hover:text-rose-600 hover:border-rose-300'"
                :title="pick('Undo check-in', 'Batalkan check-in')"
              >
                <Undo2 class="w-4 h-4" />
                <span>{{ pick('Undo', 'Batal') }}</span>
              </button>
            </div>
            <span
              v-if="isOrderDone(inspectingOrderGuest)"
              class="px-3.5 py-2 rounded-full text-[13px] font-semibold bg-emerald-500/15 text-emerald-700"
              :class="isDark ? '!text-emerald-300' : ''"
            >
              {{ isServiceLineFlow ? pick('Done', 'Selesai') : serviceStageBadge(inspectingOrderGuest) }}
            </span>
            <button
              v-else-if="isServiceLineFlow"
              type="button"
              :disabled="pickupBusyId === inspectingOrderGuest.id"
              @click="markLineOrderDoneFromModal"
              class="h-[46px] px-6 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[14px] font-semibold cursor-pointer inline-flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              <CheckCircle2 class="w-[18px] h-[18px]" />
              <span>{{ pick('Mark Done', 'Tandai Selesai') }}</span>
            </button>
            <button
              v-else-if="inspectingOrderGuest.queue_status !== 'ready_pickup' && canMarkReadyHere(inspectingOrderGuest)"
              type="button"
              :disabled="pickupBusyId === inspectingOrderGuest.id"
              @click="markReadyFromModal"
              class="h-[46px] px-6 rounded-full bg-[#0D72CB] hover:bg-[#0B62B0] text-white text-[14px] font-semibold cursor-pointer inline-flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              <BellRing class="w-[18px] h-[18px]" />
              <span>{{ pick('Ready for Pickup', 'Siap Diambil') }}</span>
            </button>
            <button
              v-else-if="inspectingOrderGuest.queue_status === 'ready_pickup'"
              type="button"
              @click="completePickupFromModal"
              class="h-[46px] px-6 rounded-full bg-[#111111] hover:bg-neutral-800 text-white text-[14px] font-semibold cursor-pointer inline-flex items-center gap-2 transition-colors"
              :class="isDark ? '!bg-white !text-[#111111]' : ''"
            >
              <CheckCircle2 class="w-[18px] h-[18px]" />
              <span>{{ pick('Complete Pickup', 'Selesaikan Pengambilan') }}</span>
            </button>
          </div>
        </section>
      </div>
    </Transition>

    <!-- ================================================================== -->
    <!-- MOVE / REASSIGN ORDER TO TAB MODAL (Zero-clipping 46px options)    -->
    <!-- ================================================================== -->
    <Transition name="hud-result">
      <div
        v-if="reassigningOrderGuest"
        class="absolute inset-0 z-35 rounded-[20px] bg-black/45 flex items-center justify-center p-4 sm:p-6"
        @click.self="closeReassignModal"
      >
        <section
          class="w-full max-w-[380px] rounded-[24px] border-[0.5px] flex flex-col overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.28)] animate-apple-pop font-sans"
          :class="isDark ? 'bg-[#18181a] border-white/[0.12] text-[#F5F5F5]' : 'bg-white border-black/[0.08] text-[#111111]'"
          role="dialog"
          aria-modal="true"
        >
          <div class="px-6 pt-5 pb-3.5 flex items-start justify-between gap-3 border-b-[0.5px]" :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.07]'">
            <div class="min-w-0">
              <p class="text-[11px] font-semibold uppercase tracking-[0.05em]" :class="mutedClass">
                {{ pick('Move Order', 'Pindahkan Pesanan') }}
                <template v-if="reassigningOrderGuest.queue_number"> · #{{ reassigningOrderGuest.queue_number }}</template>
              </p>
              <h3 class="text-[17px] font-semibold leading-tight truncate mt-0.5">
                {{ guestName(reassigningOrderGuest) }}
              </h3>
            </div>
            <button
              type="button"
              @click="closeReassignModal"
              class="size-8 rounded-full flex items-center justify-center cursor-pointer transition-colors shrink-0"
              :class="isDark ? 'bg-white/[0.08] text-white/70 hover:bg-white/[0.14]' : 'bg-black/[0.05] text-black/60 hover:bg-black/[0.1]'"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <div class="p-4 flex flex-col gap-2">
            <button
              v-for="st in serviceStations"
              :key="st.id"
              type="button"
              :disabled="isReassigningOrder"
              @click="reassignOrderTo(st.id, st.label)"
              class="w-full h-[48px] px-4 rounded-[14px] border-[0.5px] flex items-center justify-between gap-2 text-left cursor-pointer transition-all active:scale-[0.99] disabled:opacity-50"
              :class="assignedStationIdOf(reassigningOrderGuest) === st.id && reassigningOrderGuest.queue_status === 'engraving'
                ? 'bg-[#0D72CB] border-[#0D72CB] text-white'
                : (isDark ? 'bg-white/[0.05] border-white/[0.10] text-white hover:bg-white/[0.10]' : 'bg-[#f7f7f8] border-black/[0.08] text-[#111111] hover:bg-black/[0.06]')"
            >
              <span class="flex items-center gap-2.5 min-w-0">
                <span
                  class="size-2.5 rounded-full shrink-0"
                  :class="st.paused
                    ? 'bg-amber-400'
                    : (assignedStationIdOf(reassigningOrderGuest) === st.id && reassigningOrderGuest.queue_status === 'engraving' ? 'bg-white' : 'bg-emerald-500')"
                />
                <span class="text-[14px] font-semibold truncate">{{ st.label }}</span>
              </span>
              <span class="text-[11px] font-medium shrink-0 opacity-80">
                {{
                  assignedStationIdOf(reassigningOrderGuest) === st.id && reassigningOrderGuest.queue_status === 'engraving'
                    ? pick('Current', 'Saat ini')
                    : (st.paused ? pick('On Break', 'Istirahat') : pick('Move here', 'Pindah'))
                }}
              </span>
            </button>

            <button
              v-if="reassigningOrderGuest.queue_status === 'engraving'"
              type="button"
              :disabled="isReassigningOrder"
              @click="reassignOrderTo(null, pick('In Queue', 'Antrean'))"
              class="w-full h-[46px] px-4 mt-1 rounded-[14px] border-[0.5px] flex items-center justify-center text-[13.5px] font-semibold cursor-pointer transition-colors disabled:opacity-50"
              :class="isDark ? 'border-white/15 text-white/80 hover:bg-white/[0.08]' : 'border-black/12 text-[#52525b] hover:bg-black/[0.04] hover:text-[#111111]'"
            >
              {{ pick('Return to Queue', 'Kembalikan ke Antrean') }}
            </button>
          </div>
        </section>
      </div>
    </Transition>

    <!-- ================================================================== -->
    <!-- UNIFIED SEAMLESS VERIFICATION -> RESULT STAGE (#f2f2f2 + Ambience) -->
    <!-- Single persistent stage: zero flash, orb evaporates into ambient   -->
    <!-- 707 Blue / semantic glow + bare animated 124px SVG icon!           -->
    <!-- ================================================================== -->
    <Transition name="scanner-stage-fade">
      <div
        v-if="showTechLoader || result"
        class="absolute inset-0 z-[45] rounded-[20px] overflow-hidden select-none flex flex-col items-center justify-center text-center"
        :class="[
          isDark ? 'bg-[#121215] text-white' : 'bg-[#f2f2f2] text-[#111111]',
          result ? 'cursor-pointer' : 'cursor-default'
        ]"
        @click="result ? dismissResult() : undefined"
      >
        <!-- Layered Ambient Radial Glow (Blooms smoothly from center as orb dissolves!) -->
        <div
          class="absolute inset-0 pointer-events-none transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
          :class="result ? 'opacity-100 scale-100' : 'opacity-0 scale-75'"
          :style="result ? resultTheme.ambienceStyle : undefined"
        />
        <!-- Secondary Edge Aura Ring for Depth -->
        <div
          class="absolute inset-0 pointer-events-none transition-opacity duration-700 ease-out"
          :class="result ? 'opacity-100' : 'opacity-0'"
          :style="result ? resultTheme.edgeGlowStyle : undefined"
        />

        <!-- Phase 1: Official 707 Stippled Particle Orb (Softly dissolves out into Result!) -->
        <Transition name="orb-dissolve">
          <div
            v-if="showTechLoader"
            class="absolute inset-0 z-10 pointer-events-none"
          >
            <VerificationOrbOverlay
              status="checking"
              :checking-label="loadingStatusLabel"
              transparent-bg
            />
          </div>
        </Transition>

        <!-- Phase 2: Seamless Result Reveal (Exact same center coordinates as the Orb!) -->
        <Transition name="result-bloom">
          <div
            v-if="result"
            :key="`res-${result.kind}-${result.tail}-${result.name}`"
            class="relative z-20 size-full flex flex-col items-center justify-center px-8"
            :class="isSuccessResult ? '' : 'animate-apple-shake'"
          >
            <!-- Subtle Expanding Ambient Sonar Rings on Success / Check-Out -->
            <div
              v-if="isSuccessResult"
              class="absolute size-56 rounded-full border apple-shockwave pointer-events-none"
              :class="resultTheme.ringClass"
            />
            <div
              v-if="isSuccessResult"
              class="absolute size-80 rounded-full border apple-shockwave pointer-events-none"
              :class="resultTheme.ringSoftClass"
              style="animation-delay: 200ms;"
            />

            <!-- Large Bare Premium Animated SVG Icon (Zero Container Box!) -->
            <div
              class="relative size-[124px] flex items-center justify-center mb-6 scanner-icon-pop"
              :style="{ color: resultTheme.accent }"
            >
              <!-- 1. ADMITTED (Checkmark Ring Path-Draw in 707 Blue) -->
              <svg v-if="result.kind === 'admitted'" class="size-full overflow-visible" viewBox="0 0 120 120" fill="none">
                <circle
                  cx="60" cy="60" r="50"
                  stroke="currentColor" stroke-width="3.75" stroke-linecap="round"
                  class="svg-draw-circle"
                />
                <path
                  d="M36 62 L53 78 L86 43"
                  stroke="currentColor" stroke-width="5.25" stroke-linecap="round" stroke-linejoin="round"
                  class="svg-draw-check"
                />
              </svg>

              <!-- 2. CHECKED OUT (Door Frame + Sliding Exit Arrow) -->
              <svg v-else-if="result.kind === 'checked_out'" class="size-full overflow-visible" viewBox="0 0 120 120" fill="none">
                <path
                  d="M54 24 H34 C28.5 24 24 28.5 24 34 V86 C24 91.5 28.5 96 34 96 H54"
                  stroke="currentColor" stroke-width="4.25" stroke-linecap="round" stroke-linejoin="round"
                  class="svg-draw-stroke"
                />
                <g class="svg-slide-out">
                  <path d="M50 60 H94" stroke="currentColor" stroke-width="4.75" stroke-linecap="round" />
                  <path d="M77 43 L95 60 L77 77" stroke="currentColor" stroke-width="4.75" stroke-linecap="round" stroke-linejoin="round" />
                </g>
              </svg>

              <!-- 3. ALREADY CHECKED IN (Animated Alert Triangle + !) -->
              <svg v-else-if="result.kind === 'already'" class="size-full overflow-visible" viewBox="0 0 120 120" fill="none">
                <path
                  d="M60 18 L106 96 C108 99.5 105.5 104 101.5 104 H18.5 C14.5 104 12 99.5 14 96 L60 18 Z"
                  stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"
                  class="svg-draw-circle"
                />
                <path d="M60 46 V72" stroke="currentColor" stroke-width="5.25" stroke-linecap="round" class="svg-draw-mark" />
                <circle cx="60" cy="87" r="3.5" fill="currentColor" class="svg-pop-dot" />
              </svg>

              <!-- 4. ROOM FULL (Crowd / Barrier) -->
              <svg v-else-if="result.kind === 'capacity_exceeded'" class="size-full overflow-visible" viewBox="0 0 120 120" fill="none">
                <circle cx="48" cy="42" r="14" stroke="currentColor" stroke-width="4" class="svg-draw-stroke" />
                <path d="M22 92 C22 76 33 66 48 66 C63 66 74 76 74 92" stroke="currentColor" stroke-width="4" stroke-linecap="round" class="svg-draw-stroke" />
                <circle cx="80" cy="46" r="10.5" stroke="currentColor" stroke-width="3.6" stroke-opacity="0.7" class="svg-draw-stroke" />
                <path d="M98 92 C98 80 90 71 79 69" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-opacity="0.7" class="svg-draw-stroke" />
                <path d="M22 22 L98 98" stroke="currentColor" stroke-width="4.75" stroke-linecap="round" class="svg-draw-x1" />
              </svg>

              <!-- 5. WRONG EVENT DAY (Calendar + Drawn X) -->
              <svg v-else-if="result.kind === 'wrong_date'" class="size-full overflow-visible" viewBox="0 0 120 120" fill="none">
                <rect x="20" y="28" width="80" height="72" rx="14" stroke="currentColor" stroke-width="4" class="svg-draw-circle" />
                <path d="M40 18 V34 M80 18 V34 M20 48 H100" stroke="currentColor" stroke-width="4" stroke-linecap="round" />
                <path d="M46 62 L74 88" stroke="currentColor" stroke-width="4.75" stroke-linecap="round" class="svg-draw-x1" />
                <path d="M74 62 L46 88" stroke="currentColor" stroke-width="4.75" stroke-linecap="round" class="svg-draw-x2" />
              </svg>

              <!-- 6. PENDING / WAITLIST (Precision Animated Hourglass) -->
              <svg v-else-if="result.kind === 'pending' || result.kind === 'waitlisted'" class="size-full overflow-visible" viewBox="0 0 120 120" fill="none">
                <path d="M32 22 H88 M32 98 H88" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" />
                <path
                  d="M38 22 V36 C38 48 52 56 60 60 C68 56 82 48 82 36 V22"
                  stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"
                  class="svg-draw-stroke"
                />
                <path
                  d="M38 98 V84 C38 72 52 64 60 60 C68 64 82 72 82 84 V98"
                  stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"
                  class="svg-draw-stroke"
                />
                <circle cx="60" cy="76" r="4" fill="currentColor" class="scanner-core-pulse" />
              </svg>

              <!-- 7. INVALID / DECLINED / ERROR (Circle + Sequential Drawn X) -->
              <svg v-else class="size-full overflow-visible" viewBox="0 0 120 120" fill="none">
                <circle
                  cx="60" cy="60" r="50"
                  stroke="currentColor" stroke-width="3.75" stroke-linecap="round"
                  class="svg-draw-circle"
                />
                <path d="M42 42 L78 78" stroke="currentColor" stroke-width="5.25" stroke-linecap="round" class="svg-draw-x1" />
                <path d="M78 42 L42 78" stroke="currentColor" stroke-width="5.25" stroke-linecap="round" class="svg-draw-x2" />
              </svg>
            </div>

            <!-- Editorial Result Typography -->
            <span
              class="font-mono text-[12px] font-medium uppercase tracking-[0.1em]"
              :style="{ color: resultTheme.accent }"
            >
              {{ resultTheme.kicker }}
            </span>
            <p class="text-[clamp(28px,5.2vh,50px)] font-semibold leading-tight tracking-[-0.025em] mt-2.5 max-w-full truncate">
              {{ result.name || resultTheme.title }}
            </p>
            <span
              v-if="result.vip"
              class="mt-2.5 px-3 py-0.5 rounded-full text-[12px] font-semibold animate-apple-scale"
              :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
            >{{ result.vipLabel || customVipLabel }}</span>
            <span
              v-if="result.backToBackBadge"
              class="mt-2.5 px-3 py-1 rounded-full text-[11.5px] font-semibold tracking-[0.02em] bg-[#0D72CB] text-white animate-apple-scale"
            >{{ result.backToBackBadge }}</span>
            <p class="text-[15.5px] mt-3 max-w-[460px] leading-snug" :class="isDark ? 'text-white/75' : 'text-[#52525b]'">
              {{ result.detail }}
            </p>
            <p v-if="result.tail" class="text-[12.5px] mt-1.5 font-mono" :class="isDark ? 'text-white/45' : 'text-[#86868b]'">
              ID ···{{ result.tail }}
            </p>
            <p class="absolute bottom-5 text-[11.5px]" :class="isDark ? 'text-white/40' : 'text-black/40'">
              {{ pick('Tap anywhere to scan next', 'Ketuk di mana saja untuk scan berikutnya') }}
            </p>
            <div
              class="absolute bottom-0 left-0 h-[3.5px] hud-countdown"
              :style="{ animationDuration: `${result.hold}ms`, backgroundColor: resultTheme.accent }"
            />
          </div>
        </Transition>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue';
import {
  LogIn, LogOut, Volume2, VolumeX, Maximize2, Minimize2, ScanLine, Camera, VideoOff, SwitchCamera, Flashlight,
  TriangleAlert, Undo2, X, Delete, Search, Keyboard, RefreshCw, BellRing, UtensilsCrossed, CheckCircle2, Sparkles,
  Eye, Printer, Copy, ChevronDown
} from 'lucide-vue-next';
import type { EventConfig, EngravingOrderItem } from '../../types/editor.ts';
import { parseEngravingOrder, resolveEngravingFont } from '../../utils/engravingDefaults.ts';
import { printEngravingOrderSlips } from './engravingPrint.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import VerificationOrbOverlay from '../editor/widgets/VerificationOrbOverlay.vue';
import {
  type Submission, type CheckInResult, type ServiceStationStatusInfo, checkInCode, patchSubmission, guestName, guestType, isVipGuest, guestLineLabel, guestEmail, accessId, initials,
  formatTime, formatValue, normalizeStatus, findGuestsByShortCode, codeTail, phoneTail, maskEmail, alnum,
  totalInsideGuests, totalInsideGuestsToday, isGuestInside, isGuestInsideToday, isGuestCheckedOut, fetchQueueSettings, setScannerStationStatusApi, reassignOrderStationApi, callNextQueue, callBatchQueue,
  getTodayDateStrings, extractSubmissionDate, isSubmissionForToday
} from './hubUtils.ts';

const props = defineProps<{
  rows: Submission[];
  pageIds: string[] | null;
  operator: string;
  stationId?: string;
  stationLabel?: string;
  eventConfig?: EventConfig;
  standalone?: boolean;
  assignedMode?: 'in' | 'out' | 'both';
  hasEngravingWidget?: boolean;
  hasMenuCatalog?: boolean;
  menuItemImages?: Record<string, string>;
  vipEnabled?: boolean;
  vipLabel?: string;
  dark?: boolean;
}>();

const emit = defineEmits<{
  (e: 'updated', rows: Submission[]): void;
  (e: 'toast', msg: string): void;
  (e: 'refresh'): void;
}>();

const themeStore = useThemeStore();
const { pick } = useI18n();
const isDark = computed(() => props.dark ?? themeStore.isDark);
const mutedClass = computed(() => isDark.value ? 'text-white/50' : 'text-[#6e6e73]');

const HOLD_OK_MS = 900;
const HOLD_PROBLEM_MS = 3200;
const MIN_VERIFY_MS = 180;

const KEY_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M']
];
const KEY_ROW_START = ['', '', 'col-start-2', 'col-start-4'];

const rootRef = ref<HTMLElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);
const videoRef = ref<HTMLVideoElement | null>(null);

const activeTab = ref<'lookup' | 'queue' | 'log' | 'all'>('lookup');
const userSelectedTab = ref(false);
function selectScannerTab(tab: 'lookup' | 'queue' | 'log' | 'all') {
  userSelectedTab.value = true;
  activeTab.value = tab;
}
const mode = ref<'in' | 'out'>('in');
const codeInput = ref('');
const isChecking = ref(false);
const showTechLoader = ref(false);
const loadingGuestName = ref('');
const loadingStatusLabel = computed(() => {
  const base = mode.value === 'out'
    ? pick('Processing check-out…', 'Memproses check-out…')
    : pick('Verifying pass…', 'Memverifikasi tiket…');
  return loadingGuestName.value ? `${base} · ${loadingGuestName.value}` : base;
});
const cameraError = ref<string | null>(null);
const lastScanSummary = ref<{ ok: boolean; text: string } | null>(null);
const soundOn = ref(true);
const isFullscreen = ref(false);
// Always active by default so tablets at the door never pop up the OS keyboard and crush the viewport.
const showKeypad = ref(true);

/* ---------- Station Mode (Strictly locked to staff assignment) ---------- */
const isSyncingLog = ref(false);

const doorFlowMode = ref<'separate' | 'counter_redeem' | 'smart_single' | 'service_dropoff' | 'service_line'>('separate');
const hasEngravingRows = computed(() =>
  activeRows.value.some(r => {
    const raw = (r.form_data as any)?.['Engraving Order'];
    return Boolean(raw) && parseEngravingOrder(raw).length > 0;
  })
);
const isServiceLineFlow = computed(() => doorFlowMode.value === 'service_line');
const isServiceFlow = computed(() =>
  doorFlowMode.value === 'service_dropoff' ||
  ((Boolean(props.hasEngravingWidget) || hasEngravingRows.value) && doorFlowMode.value !== 'counter_redeem' && doorFlowMode.value !== 'service_line')
);
const isAnyServiceFlow = computed(() => isServiceFlow.value || isServiceLineFlow.value);
const pickupBusyId = ref<string | null>(null);
const engravingStations = ref<number>(1);
const pausedStationIds = ref<string[]>([]);
const serviceStations = ref<ServiceStationStatusInfo[]>([]);
const isTogglingStationStatus = ref(false);
const inspectingOrderId = ref<string | null>(null);
const reassigningOrderId = ref<string | null>(null);
const isReassigningOrder = ref(false);

const reassigningOrderGuest = computed<Submission | null>(() => {
  if (!reassigningOrderId.value) return null;
  return activeRows.value.find(r => r.id === reassigningOrderId.value) || null;
});

function openReassignModal(g: Submission) {
  reassigningOrderId.value = g.id;
}

function closeReassignModal() {
  reassigningOrderId.value = null;
}

async function reassignOrderTo(targetStationId: string | null, label: string) {
  const g = reassigningOrderGuest.value;
  if (!g || isReassigningOrder.value) return;
  isReassigningOrder.value = true;
  try {
    const updated = await reassignOrderStationApi(g.id, targetStationId);
    if (updated) emit('updated', [updated]);
    emit('refresh');
    closeReassignModal();
    emit('toast', targetStationId
      ? pick('Moved {name} to {tab}.', '{name} dipindahkan ke {tab}.', { name: guestName(g), tab: label })
      : pick('Returned {name} to Queue.', '{name} dikembalikan ke Antrean.', { name: guestName(g) }));
  } catch (err: any) {
    emit('toast', err?.message || pick('Failed to move order.', 'Gagal memindahkan pesanan.'));
  } finally {
    isReassigningOrder.value = false;
  }
}

const isScopedToStation = computed(() =>
  Boolean(String(props.stationId || '').trim() || String(props.stationLabel || '').trim())
);

const isThisStationPaused = computed(() => {
  const myId = String(props.stationId || '').trim();
  if (!myId) return false;
  return pausedStationIds.value.includes(myId);
});

const activeStationsCount = computed(() => {
  if (serviceStations.value.length > 0) {
    return serviceStations.value.filter(s => !s.paused).length;
  }
  return engravingStations.value;
});

async function toggleMyStationBreak() {
  const pageId = props.pageIds?.[0];
  const myId = String(props.stationId || '').trim();
  if (!pageId || !myId || isTogglingStationStatus.value) return;
  const nextPaused = !isThisStationPaused.value;
  isTogglingStationStatus.value = true;
  try {
    const res = await setScannerStationStatusApi(pageId, nextPaused, myId);
    if (res) {
      pausedStationIds.value = res.pausedStations || [];
      serviceStations.value = res.serviceStations || [];
      engravingStations.value = Math.max(0, Number(res.activeCount ?? 0));
    }
    emit('refresh');
    emit('toast', nextPaused
      ? pick('{st} is now On Break — active order moved to other active tabs.', '{st} sekarang Istirahat — pesanan aktif dialihkan ke tab aktif lain.', { st: props.stationLabel || 'Tab' })
      : pick('{st} is back Active — ready for orders.', '{st} kembali Aktif — siap menerima pesanan.', { st: props.stationLabel || 'Tab' }));
  } catch (err: any) {
    emit('toast', err?.message || pick('Failed to update tab status.', 'Gagal mengubah status tab.'));
  } finally {
    isTogglingStationStatus.value = false;
  }
}

function assignedStationIdOf(g: Submission): string {
  return String((g.form_data as any)?._assigned_station_id || '').trim();
}

function assignedStationLabelOf(g: Submission): string {
  return String((g.form_data as any)?._assigned_station || '').trim();
}

function isOwnedByThisStation(g: Submission): boolean {
  const myId = String(props.stationId || '').trim();
  const myLabel = String(props.stationLabel || '').trim().toLowerCase();
  const gId = assignedStationIdOf(g);
  const gLabel = assignedStationLabelOf(g).toLowerCase();
  if (myId && gId && myId === gId) return true;
  if (myLabel && gLabel && myLabel === gLabel) return true;
  return false;
}

function isAssignedToThisStation(g: Submission): boolean {
  return g.queue_status === 'engraving' && isOwnedByThisStation(g);
}

function isOrderDone(g: Submission): boolean {
  return g.queue_status === 'completed' || isGuestCheckedOut(g);
}

function canMarkReadyHere(g: Submission): boolean {
  // Only active `Now Engraving` orders can be marked Ready (never `In Queue`, `Pickup Ready`, or `Done`).
  if (isOrderDone(g) || g.queue_status !== 'engraving') return false;
  if (!isScopedToStation.value) return true; // Admin Hub scanner can mark any active engraving order ready
  const hasOwner = Boolean(assignedStationIdOf(g) || assignedStationLabelOf(g));
  if (!hasOwner) return true;
  return isOwnedByThisStation(g);
}

function serviceStageBadge(g: Submission): string {
  const stLabel = assignedStationLabelOf(g);
  if (isOrderDone(g)) {
    return stLabel
      ? pick('Done · {st}', 'Selesai · {st}', { st: stLabel })
      : pick('Done', 'Selesai');
  }
  if (g.queue_status === 'ready_pickup') {
    return stLabel
      ? pick('Pickup Ready · {st}', 'Siap Ambil · {st}', { st: stLabel })
      : pick('Pickup Ready', 'Siap Ambil');
  }
  if (g.queue_status === 'engraving') {
    if (isAssignedToThisStation(g)) {
      return stLabel
        ? pick('Your Order · {st}', 'Pesananmu · {st}', { st: stLabel })
        : pick('Your Order', 'Pesananmu');
    }
    return stLabel
      ? pick('Engraving · {st}', 'Ukir · {st}', { st: stLabel })
      : pick('Now Engraving', 'Sedang Ukir');
  }
  return pick('In Queue', 'Antre');
}

const inspectingOrderGuest = computed<Submission | null>(() => {
  if (!inspectingOrderId.value) return null;
  return activeRows.value.find(r => r.id === inspectingOrderId.value) || null;
});
const inspectingOrderItems = computed<EngravingOrderItem[]>(() =>
  inspectingOrderGuest.value ? guestEngravingItems(inspectingOrderGuest.value) : []
);

function guestEngravingItems(g: Submission): EngravingOrderItem[] {
  return parseEngravingOrder((g.form_data as any)?.['Engraving Order']);
}

function guestEngravingCompact(g: Submission): string {
  const items = guestEngravingItems(g);
  if (!items.length) return '';
  return items.map(it => it.note ? `${it.text} (${it.note})` : it.text).join(', ');
}

function openOrderModal(g: Submission) {
  inspectingOrderId.value = g.id;
}

function closeOrderModal() {
  inspectingOrderId.value = null;
}

function printSingleOrder(g: Submission) {
  const res = printEngravingOrderSlips([g], {
    fallbackCampaignName: (typeof document !== 'undefined' && document.title) ? document.title.replace(/\s*[-—|]\s*707.*$/i, '').trim() || '707 Activation' : '707 Activation'
  });
  if (res.printed === 0) {
    emit('toast', pick('No engraving items to print for this guest.', 'Tidak ada detail ukiran untuk dicetak.'));
  }
}

async function copyOrderText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    emit('toast', pick('Copied "{text}"', '"{text}" disalin', { text }));
  } catch {
    emit('toast', pick('Unable to copy text.', 'Gagal menyalin teks.'));
  }
}

async function markReadyFromModal() {
  const g = inspectingOrderGuest.value;
  if (!g) return;
  await markReadyForPickup(g);
  closeOrderModal();
}

function completePickupFromModal() {
  const g = inspectingOrderGuest.value;
  if (!g) return;
  closeOrderModal();
  openConfirm(g);
}

async function undoInspectingOrder() {
  const g = inspectingOrderGuest.value;
  if (!g) return;
  closeOrderModal();
  await cancelEntry(g);
}

async function setServiceStage(g: Submission, stage: 'engraving' | 'ready_pickup') {
  if (pickupBusyId.value === g.id) return;
  pickupBusyId.value = g.id;
  try {
    const updated = await patchSubmission(g.id, { queue_status: stage, operator: effectiveOperator.value });
    if (updated) emit('updated', [updated]);
    emit('refresh');
    emit('toast', stage === 'ready_pickup'
      ? pick('{name} marked Ready for Pickup — pickup QR active.', '{name} Siap Diambil — QR ambil aktif.', { name: guestName(g) })
      : pick('{name} moved to Now Engraving.', '{name} sedang dalam proses ukir.', { name: guestName(g) }));
  } catch (err: any) {
    emit('toast', err?.message || pick('Failed to update service stage.', 'Gagal mengubah tahap layanan.'));
  } finally {
    pickupBusyId.value = null;
  }
}

async function markReadyForPickup(g: Submission) {
  return setServiceStage(g, 'ready_pickup');
}

async function markLineOrderDone(g: Submission) {
  if (pickupBusyId.value === g.id) return;
  pickupBusyId.value = g.id;
  try {
    const updated = await patchSubmission(g.id, { checked_out: true, queue_status: 'completed', operator: effectiveOperator.value });
    if (updated) emit('updated', [updated]);
    emit('refresh');
    emit('toast', pick('{name} marked Done — order complete.', '{name} ditandai Selesai — pesanan rampung.', { name: guestName(g) }));
  } catch (err: any) {
    emit('toast', err?.message || pick('Failed to finish order.', 'Gagal menyelesaikan pesanan.'));
  } finally {
    pickupBusyId.value = null;
  }
}

async function markLineOrderDoneFromModal() {
  const g = inspectingOrderGuest.value;
  if (!g) return;
  await markLineOrderDone(g);
  closeOrderModal();
}

const stationModeLabel = computed(() => {
  if (doorFlowMode.value === 'counter_redeem') return pick('Counter Redeem', 'Counter / 1-Scan');
  if (isServiceLineFlow.value) return pick('Engraving Line', 'Antrean Ukir');
  if (isServiceFlow.value) return pick('Drop-Off & Pickup', 'Drop-Off & Ambil');
  if (doorFlowMode.value === 'smart_single') return pick('Smart Gate (In/Out)', 'Pintu Pintar (In/Out)');
  if (props.assignedMode === 'out' || mode.value === 'out') return pick('Exit Gate', 'Pintu Keluar');
  if (props.assignedMode === 'both') return pick('Entry & Exit', 'Masuk & Keluar');
  return pick('Entrance Gate', 'Pintu Masuk');
});

watch(() => props.assignedMode, (newVal) => {
  if (newVal === 'out') mode.value = 'out';
  else if (newVal === 'in') mode.value = 'in';
});

const effectiveOperator = computed(() => props.operator || pick('Door Staff', 'Staf Pintu'));

async function syncLog() {
  if (isSyncingLog.value) return;
  isSyncingLog.value = true;
  emit('refresh');
  await loadCapacitySettings();
  setTimeout(() => {
    isSyncingLog.value = false;
  }, 420);
}

/* ---------- Capacity, Party Size & Batch Queue Caller ---------- */
const venueCapEnabled = ref(false);
const maxCapacity = ref(50);
const pendingPartySize = ref(1);
const queueEnabled = ref(false);
const currentCalledNumber = ref(1);
const isBatchCalling = ref(false);
let queuePollTimer: ReturnType<typeof setInterval> | null = null;

const autoCallQueue = ref<boolean>((() => {
  try {
    return localStorage.getItem('707_scanner_autocall') !== 'false';
  } catch {
    return true;
  }
})());

watch(autoCallQueue, (val) => {
  try {
    localStorage.setItem('707_scanner_autocall', String(val));
  } catch { /* ignore */ }
});

let lastRuleAutoAdvance: boolean | null = null;

let lastQueueSettingsFetchAt = 0;

async function loadCapacitySettings() {
  const pageId = props.pageIds?.[0];
  if (!pageId) return;
  lastQueueSettingsFetchAt = Date.now();
  try {
    const s = await fetchQueueSettings(pageId, { service: isAnyServiceFlow.value });
    // Read the true Rules switches (`rules.queue.enabled` and `rules.door.venueCapEnabled`),
    // never legacy top-level defaults (which always carried enabled:true / maxCapacity:50).
    const rulesQueueOn = s?.rules?.queue?.enabled;
    const rulesVenueCapOn = s?.rules?.door?.venueCapEnabled;
    queueEnabled.value = rulesQueueOn !== undefined ? Boolean(rulesQueueOn) : false;
    venueCapEnabled.value = rulesVenueCapOn !== undefined ? Boolean(rulesVenueCapOn) : false;
    const flowMode = s?.rules?.door?.doorFlowMode;
    doorFlowMode.value = (flowMode === 'counter_redeem' || flowMode === 'smart_single' || flowMode === 'service_dropoff' || flowMode === 'service_line') ? flowMode : 'separate';
    const configuredStations = Number(s?.rules?.door?.engravingStations ?? s?.engravingStations);
    if (Number.isFinite(configuredStations) && configuredStations >= 0) {
      engravingStations.value = Math.max(0, Math.min(12, Math.round(configuredStations)));
    }
    if (!isTogglingStationStatus.value) {
      if (Array.isArray(s?.pausedStations)) {
        pausedStationIds.value = s.pausedStations;
      }
      if (Array.isArray(s?.serviceStations)) {
        serviceStations.value = s.serviceStations;
      }
    }

    const rulesAutoAdvance = s?.rules?.queue?.autoAdvanceOnScan;
    if (rulesAutoAdvance !== undefined) {
      const nextRuleAuto = Boolean(rulesAutoAdvance);
      if (lastRuleAutoAdvance === null || lastRuleAutoAdvance !== nextRuleAuto) {
        lastRuleAutoAdvance = nextRuleAuto;
        autoCallQueue.value = nextRuleAuto;
      }
    }

    const configuredCap = Number(s?.rules?.door?.maxInside ?? s?.maxCapacity);
    if (Number.isFinite(configuredCap) && configuredCap > 0) {
      maxCapacity.value = configuredCap;
    }
    if (s?.currentCalledNumber && Number(s.currentCalledNumber) > 0) {
      currentCalledNumber.value = Number(s.currentCalledNumber);
    }
    if (!queueEnabled.value && activeTab.value === 'queue') {
      activeTab.value = 'lookup';
    }
  } catch { /* keep defaults */ }
}
watch(() => props.pageIds, () => { void loadCapacitySettings(); }, { deep: true });

const availableSpots = computed(() => Math.max(0, maxCapacity.value - insideCount.value));

async function stepQueueCaller(delta: number) {
  const pageId = props.pageIds?.[0];
  if (!pageId) return;
  const target = Math.max(1, currentCalledNumber.value + delta);
  currentCalledNumber.value = target;
  try {
    const res = await callNextQueue(pageId, target);
    if (res) {
      emit('toast', pick('Now calling Queue #{num}.', 'Memanggil Antrean #{num}.', { num: target }));
    }
  } catch (err: any) {
    emit('toast', pick('Failed to update queue: {err}', 'Gagal memperbarui antrean: {err}', { err: err?.message || pick('error', 'terjadi kendala') }));
  }
}

async function triggerBatchCall(spotsToCall?: number) {
  const pageId = props.pageIds?.[0];
  if (!pageId || isBatchCalling.value) return;
  const spots = spotsToCall ?? availableSpots.value;
  if (spots <= 0) {
    emit('toast', pick('Room is full. Wait for guests to check out.', 'Ruangan penuh. Tunggu tamu check-out dulu.'));
    return;
  }
  isBatchCalling.value = true;
  try {
    const res = await callBatchQueue(pageId, spots);
    if (res && res.calledCount > 0) {
      currentCalledNumber.value = res.newCalledNumber;
      emit('toast', pick('Called {count} guest(s) for {spots} open spot(s).', 'Memanggil {count} tamu untuk {spots} slot kosong.', { count: res.calledCount, spots }));
      if (res.calledGuests) {
        for (const cg of res.calledGuests) {
          const row = props.rows.find(r => r.id === cg.id);
          if (row) (row as any).queue_status = 'called';
        }
      }
    } else {
      emit('toast', pick('No waiting guests in line to call.', 'Tidak ada tamu menunggu di antrean.'));
    }
  } catch (err: any) {
    emit('toast', pick('Could not call next guests: {err}', 'Gagal memanggil antrean: {err}', { err: err?.message || pick('network error', 'gangguan jaringan') }));
  } finally {
    isBatchCalling.value = false;
  }
}

function getGuestQueueNumber(guest: Submission): number {
  return Number(guest.queue_number) || Number((guest as any).answers?.queue_number) || 0;
}

const getPartySize = (guest: Submission): number => {
  return Number(guest.party_size) || Number((guest as any).answers?.party_size) || 1;
};

/* ---------- Daily Rolling & Multi-Day 'Today' Scoping ---------- */
const todayDisplay = computed(() => getTodayDateStrings().formattedShort);

const availableDates = computed(() => {
  const dates = new Set<string>();
  for (const r of props.rows || []) {
    const d = extractSubmissionDate(r);
    if (d) dates.add(d);
  }
  return Array.from(dates);
});

const isDailyOrMultiday = computed(() => {
  const type = props.eventConfig?.eventType;
  if (type === 'daily_rolling' || type === 'multiday' || props.eventConfig?.dailyQueueReset) return true;
  return availableDates.value.length > 1;
});

const activeRows = computed(() => {
  if (!props.rows) return [];
  if (isDailyOrMultiday.value) {
    return props.rows.filter(r => isSubmissionForToday(r));
  }
  return props.rows;
});

const isGuestInsideForActiveDay = (g: Submission): boolean =>
  isDailyOrMultiday.value ? isGuestInsideToday(g) : isGuestInside(g);

const countInsideForActiveDay = (rows: Submission[]): number =>
  isDailyOrMultiday.value ? totalInsideGuestsToday(rows) : totalInsideGuests(rows);

const currentlyCalledGuests = computed(() => {
  if (!activeRows.value) return [];
  return activeRows.value
    .filter(r => {
      const q = getGuestQueueNumber(r);
      const isInside = isGuestInsideForActiveDay(r);
      const st = normalizeStatus(r.status);
      return q > 0 && !isInside && !['declined', 'waitlisted', 'pending'].includes(st) && (r.queue_status === 'called' || q === currentCalledNumber.value);
    })
    .sort((a, b) => getGuestQueueNumber(a) - getGuestQueueNumber(b));
});

const waitingQueueGuests = computed(() => {
  if (!activeRows.value) return [];
  return activeRows.value
    .filter(r => {
      const q = getGuestQueueNumber(r);
      const isInside = isGuestInsideForActiveDay(r);
      const st = normalizeStatus(r.status);
      return q > 0 && !isInside && !['declined', 'waitlisted', 'pending'].includes(st) && r.queue_status !== 'called' && q > currentCalledNumber.value;
    })
    .sort((a, b) => getGuestQueueNumber(a) - getGuestQueueNumber(b));
});

const upcomingQueueGuests = computed(() => {
  if (!activeRows.value) return [];
  return activeRows.value
    .filter(r => {
      const q = getGuestQueueNumber(r);
      const st = normalizeStatus(r.status);
      return q > 0 && !['declined', 'waitlisted', 'pending'].includes(st);
    })
    .sort((a, b) => getGuestQueueNumber(a) - getGuestQueueNumber(b))
    .filter(r => {
      const q = getGuestQueueNumber(r);
      return q >= Math.max(1, currentCalledNumber.value - 1) && q <= currentCalledNumber.value + 8;
    });
});

type ScanKind = CheckInResult | 'waitlisted' | 'declined' | 'pending' | 'error';
interface ScanResult { kind: ScanKind; name: string; detail: string; vip: boolean; vipLabel?: string; backToBackBadge?: string; tail: string; hold: number }
const result = ref<ScanResult | null>(null);
const isSuccessResult = computed(() => result.value?.kind === 'admitted' || result.value?.kind === 'checked_out');
const pending = ref<Submission | null>(null);

/* ---------- Live Progress Metrics ---------- */
const customVipLabel = computed(() => (props.vipLabel || 'VIP').trim() || 'VIP');
const isVip = (g: Submission) => isVipGuest(g);
const vipBadgeText = (g: Submission) => guestLineLabel(g, customVipLabel.value);
const hasVipLine = computed(() => Boolean(props.vipEnabled) || activeRows.value.some(r => isVip(r)));

const approvedActiveRows = computed(() =>
  activeRows.value.filter(r => !r.duplicate_of && !['declined', 'waitlisted', 'pending'].includes(normalizeStatus(r.status)))
);
const expectedCount = computed(() => approvedActiveRows.value.length);
const insideCount = computed(() => countInsideForActiveDay(activeRows.value));
const vipInsideCount = computed(() => countInsideForActiveDay(activeRows.value.filter(r => isVip(r))));
const publicInsideCount = computed(() => countInsideForActiveDay(activeRows.value.filter(r => !isVip(r))));
const vipExpectedCount = computed(() => approvedActiveRows.value.filter(r => isVip(r)).reduce((acc, r) => acc + (Number(r.party_size) || 1), 0));
const publicExpectedCount = computed(() => approvedActiveRows.value.filter(r => !isVip(r)).reduce((acc, r) => acc + (Number(r.party_size) || 1), 0));
const capacityPercent = computed(() => Math.min(100, Math.round((insideCount.value / Math.max(1, maxCapacity.value)) * 100)));
const checkInPercent = computed(() => expectedCount.value > 0 ? Math.min(100, Math.round((insideCount.value / expectedCount.value) * 100)) : 0);
const barColor = computed(() => capacityPercent.value >= 100 ? '#c92a2a' : capacityPercent.value >= 80 ? '#b45309' : '#0D72CB');

const recentArrivals = computed(() => {
  const cutoff = Date.now() - 15 * 60 * 1000;
  return activeRows.value.filter(r => isGuestInsideForActiveDay(r) && r.checked_in_at && new Date(r.checked_in_at).getTime() >= cutoff).length;
});

/* ---------- Universal Lookup ---------- */
const query = computed(() => codeInput.value.trim());
const candidates = computed(() => findGuestsByShortCode(activeRows.value, query.value, 14));

function matchChipLabel(g: Submission): string {
  const status = normalizeStatus(g.status);
  if (status === 'pending') return pick('Pending', 'Menunggu');
  if (status === 'waitlisted') return pick('Waitlisted', 'Antrean');
  if (status === 'declined') return pick('Declined', 'Ditolak');
  if (isGuestInsideForActiveDay(g)) return pick('In {time}', 'Masuk {time}', { time: formatTime(g.checked_in_at) });
  return pick('Ready', 'Siap');
}

function matchChipClass(g: Submission): string {
  const status = normalizeStatus(g.status);
  if (status === 'pending' || status === 'waitlisted' || status === 'declined') {
    return isDark.value ? 'bg-rose-500/18 text-rose-300' : 'bg-rose-50 text-rose-700';
  }
  if (isGuestInsideForActiveDay(g)) {
    return isDark.value ? 'bg-amber-500/18 text-amber-300' : 'bg-amber-50 text-amber-700';
  }
  return isDark.value ? 'bg-[#0D72CB]/25 text-[#93C5FD]' : 'bg-[#0D72CB]/10 text-[#0D72CB]';
}

function press(key: string) {
  codeInput.value += key;
  inputRef.value?.focus();
}
function backspace() {
  codeInput.value = codeInput.value.slice(0, -1);
  inputRef.value?.focus();
}
function clearInput() {
  codeInput.value = '';
  inputRef.value?.focus();
}
function toggleKeypad() {
  showKeypad.value = !showKeypad.value;
  nextTick(() => {
    inputRef.value?.blur();
    inputRef.value?.focus();
  });
}

watch(activeTab, (t) => {
  if (t === 'lookup') nextTick(() => inputRef.value?.focus());
  if (t === 'log') void syncLog();
});

watch(candidates, (list) => {
  if (activeTab.value !== 'lookup' || pending.value || result.value || isChecking.value) return;
  if (list.length !== 1) return;
  const typed = alnum(query.value);
  if (list[0].via === 'code' && typed.length >= 3) {
    openConfirm(list[0].guest);
  } else if (list[0].via === 'phone' && typed.length >= 4) {
    openConfirm(list[0].guest);
  }
});

interface ScannerWishlistEntry {
  key: string;
  itemId: string;
  itemName: string;
  imageUrl?: string;
  variantId?: string | null;
  variantLabel?: string;
  price?: string;
  qty: number;
}

const scannerLiveWishlistOverride = ref<ScannerWishlistEntry[] | null>(null);
const scannerMenuSoldOutItems = ref<Record<string, boolean>>({});
const scannerMenuSoldOutVariants = ref<Record<string, boolean>>({});

function extractWishlistFromGuest(guest: Submission | null): ScannerWishlistEntry[] {
  if (!guest) return [];
  const raw = (guest.form_data as any)?.['Menu Wishlist'];
  if (!Array.isArray(raw)) return [];
  return raw.filter((e: any) => e && typeof e === 'object' && e.itemName && Number(e.qty) > 0);
}

const pendingWishlistItems = computed<ScannerWishlistEntry[]>(() => {
  if (scannerLiveWishlistOverride.value !== null) return scannerLiveWishlistOverride.value;
  return extractWishlistFromGuest(pending.value);
});

const pendingWishlistTotalCount = computed(() =>
  pendingWishlistItems.value.reduce((sum, e) => sum + (Number(e.qty) > 0 ? Number(e.qty) : 0), 0)
);

function isScannerWishlistItemSoldOut(entry: ScannerWishlistEntry): boolean {
  if (entry.itemId && scannerMenuSoldOutItems.value[entry.itemId]) return true;
  if (entry.itemId && entry.variantId && scannerMenuSoldOutVariants.value[`${entry.itemId}::${entry.variantId}`]) return true;
  return false;
}

const pendingWishlistHasSoldOut = computed(() =>
  pendingWishlistItems.value.some(isScannerWishlistItemSoldOut)
);

const isLandscapeMenuModal = computed(() =>
  Boolean(props.hasMenuCatalog) || pendingWishlistItems.value.length > 0
);

const isLandscapeOrderModal = computed(() =>
  isLandscapeMenuModal.value || pendingEngravingItems.value.length > 0
);

function resolveScannerItemImage(entry: ScannerWishlistEntry): string {
  if (entry.imageUrl) return entry.imageUrl;
  if (entry.itemId && props.menuItemImages?.[entry.itemId]) return props.menuItemImages[entry.itemId];
  return '';
}

function parseScannerPrice(raw?: string): number {
  if (!raw) return 0;
  const cleaned = String(raw).replace(/[^0-9]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function formatIdrPrice(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return '';
  return `IDR ${Math.round(amount).toLocaleString('id-ID')}`;
}

function formatScannerLineSubtotal(price?: string, qty: number = 1): string {
  const unit = parseScannerPrice(price);
  if (unit <= 0) return price || '';
  return formatIdrPrice(unit * Math.max(1, qty));
}

const pendingWishlistEstimatedTotal = computed(() => {
  let total = 0;
  for (const entry of pendingWishlistItems.value) {
    if (isScannerWishlistItemSoldOut(entry)) continue;
    const unit = parseScannerPrice(entry.price);
    if (unit > 0) total += unit * Math.max(1, Number(entry.qty) || 1);
  }
  return total > 0 ? formatIdrPrice(total) : '';
});

async function refreshPendingWishlistLive(guest: Submission) {
  const code = String(guest.ticket_code || guest.id || '').trim();
  const pid = String(guest.page_id || props.pageIds?.[0] || '').trim();
  try {
    const tasks: Promise<void>[] = [];
    if (code) {
      tasks.push(
        fetch(`/api/submissions/pass/${encodeURIComponent(code)}`, { cache: 'no-store' })
          .then(r => (r.ok ? r.json() : null))
          .then(json => {
            if (pending.value?.id !== guest.id) return;
            const liveRaw = json?.data?.form_data?.['Menu Wishlist'];
            if (Array.isArray(liveRaw)) {
              scannerLiveWishlistOverride.value = liveRaw.filter(
                (e: any) => e && typeof e === 'object' && e.itemName && Number(e.qty) > 0
              );
            }
          })
          .catch(() => {})
      );
    }
    if (pid) {
      tasks.push(
        fetch(`/api/menu-availability/${encodeURIComponent(pid)}`, { cache: 'no-store' })
          .then(r => (r.ok ? r.json() : null))
          .then(data => {
            if (data) {
              scannerMenuSoldOutItems.value = { ...(data.items || {}) };
              scannerMenuSoldOutVariants.value = { ...(data.variants || {}) };
            }
          })
          .catch(() => {})
      );
    }
    await Promise.all(tasks);
  } catch {
    // Silent fallback to snapshot in guest.form_data
  }
}

/** O(1) lookup table for QR & Access ID scans across large multi-day campaigns. */
const rowsByCode = computed(() => {
  const exact = new Map<string, Submission>();
  const normalized = new Map<string, Submission>();
  for (const r of props.rows || []) {
    if (r.ticket_code) {
      const low = r.ticket_code.toLowerCase();
      if (!exact.has(low)) exact.set(low, r);
      const norm = alnum(r.ticket_code);
      if (norm.length >= 4 && !normalized.has(norm)) normalized.set(norm, r);
    }
    if (r.id) {
      const idLow = r.id.toLowerCase();
      if (!exact.has(idLow)) exact.set(idLow, r);
    }
  }
  return { exact, normalized };
});

function findLocalGuestByCode(rawCode: string): Submission | undefined {
  const low = rawCode.trim().toLowerCase();
  if (!low) return undefined;
  const hit = rowsByCode.value.exact.get(low);
  if (hit) return hit;
  const norm = alnum(rawCode);
  return norm.length >= 4 ? rowsByCode.value.normalized.get(norm) : undefined;
}

function openConfirm(guest: Submission) {
  if (isDailyOrMultiday.value && !isSubmissionForToday(guest)) {
    const passDate = extractSubmissionDate(guest) || pick('another date', 'tanggal lain');
    showResult({
      kind: 'wrong_date',
      name: guestName(guest),
      detail: pick('Pass is valid for {passDate}, not today ({today}).', 'Tiket berlaku untuk {passDate}, bukan hari ini ({today}).', { passDate, today: todayDisplay.value }),
      vip: isVip(guest),
      vipLabel: isVip(guest) ? vipBadgeText(guest) : '',
      tail: codeTail(guest),
      hold: HOLD_PROBLEM_MS
    });
    return;
  }
  scannerLiveWishlistOverride.value = null;
  pending.value = guest;
  pendingPartySize.value = Number(guest.party_size) || 1;
  // Only fetch live menu wishlist & sold-out flags on campaigns that actually use MenuCatalog
  if (props.hasMenuCatalog) {
    void refreshPendingWishlistLive(guest);
  }
}

function cancelConfirm() {
  if (pending.value) {
    lastCameraCode = accessId(pending.value).toLowerCase();
    lastCameraAt = Date.now();
  }
  pending.value = null;
  codeInput.value = '';
  nextTick(() => inputRef.value?.focus());
}

/** Effective scan mode for the current pending confirmation (handles Smart Single Door, Service Drop-Off & Counter Redeem). */
const effectiveScanMode = computed<'in' | 'out'>(() => {
  if (doorFlowMode.value === 'counter_redeem') return 'in';
  if ((doorFlowMode.value === 'smart_single' || isAnyServiceFlow.value) && pending.value) {
    return isGuestInsideForActiveDay(pending.value) ? 'out' : 'in';
  }
  return mode.value;
});

/** Only show Party Size stepper on Live Queue campaigns or when the guest explicitly has >1 pax (hidden in 1-scan Counter Redeem unless >1 pax). */
const showPartySizeStepper = computed(() =>
  Boolean(pending.value) &&
  effectiveScanMode.value === 'in' &&
  (doorFlowMode.value === 'counter_redeem'
    ? Number(pending.value?.party_size) > 1
    : (queueEnabled.value || Number(pending.value?.party_size) > 1))
);

const pendingProblem = computed<{ text: string; class: string } | null>(() => {
  const g = pending.value;
  if (!g) return null;
  if (isDailyOrMultiday.value && !isSubmissionForToday(g)) {
    const passDate = extractSubmissionDate(g) || pick('another date', 'tanggal lain');
    return {
      text: pick('Wrong day: Pass is valid for {passDate}, not today ({today}). Entry blocked.', 'Salah hari: Tiket berlaku untuk {passDate}, bukan hari ini ({today}). Tidak bisa masuk.', { passDate, today: todayDisplay.value }),
      class: isDark.value ? 'bg-rose-500/15 text-rose-300 border border-rose-500/25' : 'bg-rose-50 text-rose-700 border border-rose-200'
    };
  }
  const status = normalizeStatus(g.status);
  if (status === 'pending') return { text: pick('Pending review: this registration has not been approved yet.', 'Menunggu review: pendaftaran ini belum disetujui.'), class: isDark.value ? 'bg-rose-500/15 text-rose-300' : 'bg-rose-50 text-rose-700' };
  if (status === 'waitlisted') return { text: pick('On the waitlist: no spot yet. Please direct guest to the event team.', 'Masuk daftar tunggu: belum dapat slot. Arahkan tamu ke tim event.'), class: isDark.value ? 'bg-rose-500/15 text-rose-300' : 'bg-rose-50 text-rose-700' };
  if (status === 'declined') return { text: pick('This registration was declined.', 'Pendaftaran ini ditolak.'), class: isDark.value ? 'bg-rose-500/15 text-rose-300' : 'bg-rose-50 text-rose-700' };
  const inside = isGuestInsideForActiveDay(g);
  const scanModeForPending = effectiveScanMode.value;
  if (isAnyServiceFlow.value && scanModeForPending === 'in' && (g.queue_status === 'completed' || isGuestCheckedOut(g))) {
    return {
      text: pick('Already picked up & completed at {time}. Undo pickup in In Process / Guest DB if accidental.', 'Pesanan sudah diambil & selesai pukul {time}. Batalkan di tab Diproses / Database Tamu jika tidak sengaja.', { time: formatTime(g.checked_out_at) }),
      class: isDark.value ? 'bg-amber-500/15 text-amber-300 border border-amber-500/25' : 'bg-amber-50 text-amber-800 border border-amber-200'
    };
  }
  if (scanModeForPending === 'in') {
    if (inside) {
      return {
        text: g.checked_in_by
          ? pick('Already checked in at {time} (by {by}).', 'Sudah check-in pukul {time} (oleh {by}).', { time: formatTime(g.checked_in_at), by: g.checked_in_by })
          : pick('Already checked in at {time}.', 'Sudah check-in pukul {time}.', { time: formatTime(g.checked_in_at) }),
        class: isDark.value ? 'bg-amber-500/15 text-amber-300 border border-amber-500/25' : 'bg-amber-50 text-amber-800 border border-amber-200'
      };
    }
    // Enforce room capacity ONLY when "Max people inside at once" (`venueCapEnabled`) is enabled AND not Counter Redeem!
    if (doorFlowMode.value !== 'counter_redeem' && venueCapEnabled.value && insideCount.value + pendingPartySize.value > maxCapacity.value) {
      const over = insideCount.value + pendingPartySize.value - maxCapacity.value;
      return {
        text: pick(
          'Room full ({inside}/{max} inside). Checking in {party} exceeds capacity by {over}. Wait for guests to check out.',
          'Ruangan penuh ({inside}/{max} di dalam). Menambah {party} orang melebihi kapasitas sebanyak {over}. Tunggu tamu check-out dulu.',
          { inside: insideCount.value, max: maxCapacity.value, party: pendingPartySize.value, over }
        ),
        class: isDark.value ? 'bg-rose-500/15 text-rose-300 border border-rose-500/25' : 'bg-rose-50 text-rose-700 border border-rose-200'
      };
    }
  }
  if (scanModeForPending === 'out' && !inside) {
    return {
      text: pick('This guest has not checked in yet.', 'Tamu ini belum check-in.'),
      class: isDark.value ? 'bg-amber-500/15 text-amber-300 border border-amber-500/25' : 'bg-amber-50 text-amber-800 border border-amber-200'
    };
  }
  return null;
});

const pendingSessions = computed(() => {
  const g = pending.value;
  if (!g) return '';
  const d = extractSubmissionDate(g);
  return d || formatValue(g.form_data?.['Access Valid For'] || '');
});

const pendingEngravingItems = computed<EngravingOrderItem[]>(() =>
  parseEngravingOrder((pending.value?.form_data as any)?.['Engraving Order'])
);

function scannerEngravingStyle(item: EngravingOrderItem) {
  const font = resolveEngravingFont(item.fontId);
  return {
    fontFamily: item.fontFamily || font.fontFamily,
    fontWeight: font.fontWeight ?? 400,
    fontStyle: font.fontStyle ?? 'normal',
    letterSpacing: font.letterSpacing ?? '0.02em',
    fontSize: `${Math.round(18 * (font.summaryScale ?? 1))}px`
  };
}

const SCANNER_SYSTEM_KEYS = new Set([
  'fullname', 'full name', 'name', 'email', 'email address', 'e-mail',
  'whatsapp', 'whatsapp number', 'phone', 'phone number', 'mobile', 'hp', 'telp', 'telepon',
  'access valid for', 'selected_sessions', 'sessions', 'book your spot',
  'spot / session', 'event_date', 'eventdate', 'event_iso_date',
  'guest type', 'queue_number', 'party_size', 'verification_token',
  'passcode', 'access_passcode', 'submittedat', 'menu wishlist', 'engraving order'
]);

const IDENTITY_SUBTITLE_KEYS = ['job position', 'job_position', 'role', 'title', 'organization', 'company', 'department'];

const pendingIdentitySubtitle = computed(() => {
  const fd = pending.value?.form_data;
  if (!fd || typeof fd !== 'object') return '';
  const parts: string[] = [];
  const used = new Set<string>();
  for (const want of IDENTITY_SUBTITLE_KEYS) {
    if (parts.length >= 2) break;
    for (const [k, raw] of Object.entries(fd)) {
      const low = k.trim().toLowerCase();
      if (low === want && !used.has(low) && raw !== null && raw !== undefined && typeof raw !== 'object') {
        const val = String(raw).trim();
        if (val && val.length <= 64) {
          parts.push(val);
          used.add(low);
          break;
        }
      }
    }
  }
  return parts.join(' · ');
});

const pendingDetailRows = computed<Array<{ label: string; value: string; mono?: boolean }>>(() => {
  const g = pending.value;
  if (!g) return [];
  const out: Array<{ label: string; value: string; mono?: boolean }> = [];
  if (phoneTail(g)) {
    out.push({ label: 'WhatsApp', value: `···${phoneTail(g)}`, mono: true });
  }
  if (guestEmail(g)) {
    out.push({ label: 'Email', value: maskEmail(guestEmail(g)) });
  }
  const gType = guestType(g);
  if (gType && !isVip(g)) {
    out.push({ label: pick('Pass', 'Tiket'), value: gType });
  }
  if (pendingSessions.value) {
    out.push({ label: pick('Valid Date', 'Tanggal Berlaku'), value: pendingSessions.value });
  }
  const subtitleKeySet = new Set(IDENTITY_SUBTITLE_KEYS);
  for (const extra of pendingExtraDetails.value) {
    if (subtitleKeySet.has(extra.label.toLowerCase())) continue;
    out.push({ label: extra.label, value: extra.value });
  }
  return out;
});

function guestContextTag(g: Submission): string {
  const fd = g?.form_data;
  if (!fd || typeof fd !== 'object') return '';
  const preferredKeys = ['organization', 'company', 'department', 'job position', 'job_position', 'role', 'title', 'employee id', 'employee_id', 'id', 'nik'];
  for (const want of preferredKeys) {
    for (const [k, raw] of Object.entries(fd)) {
      if (k.trim().toLowerCase() === want && raw !== null && raw !== undefined && typeof raw !== 'object') {
        const val = String(raw).trim();
        if (val && val.length <= 48) return val;
      }
    }
  }
  return '';
}

const pendingExtraDetails = computed<Array<{ label: string; value: string }>>(() => {
  const fd = pending.value?.form_data;
  if (!fd || typeof fd !== 'object') return [];
  const items: Array<{ label: string; value: string }> = [];
  for (const [k, raw] of Object.entries(fd)) {
    if (items.length >= 6) break;
    const cleanKey = String(k || '').trim();
    if (!cleanKey || cleanKey.startsWith('_') || SCANNER_SYSTEM_KEYS.has(cleanKey.toLowerCase())) continue;
    if (raw === null || raw === undefined || typeof raw === 'object') continue;
    const val = String(raw).trim();
    if (!val || val.length > 140) continue;
    items.push({ label: cleanKey, value: val });
  }
  return items;
});

async function confirmPending() {
  const g = pending.value;
  if (!g || pendingProblem.value || isChecking.value || showTechLoader.value) return;
  lastCameraCode = accessId(g).toLowerCase();
  lastCameraAt = Date.now();
  const guestDisplayName = guestName(g);
  const pSize = showPartySizeStepper.value ? pendingPartySize.value : 1;
  const actionMode = effectiveScanMode.value;
  pending.value = null;

  // Show official 707 stippled orb loading transition before blooming into full-page result
  loadingGuestName.value = guestDisplayName;
  showTechLoader.value = true;

  const startedAt = Date.now();
  await submitCode(accessId(g), pSize, startedAt, actionMode);
}

function onEnter() {
  if (pending.value) return confirmPending();
  const raw = query.value;
  if (!raw) return;
  const list = candidates.value;
  if (list.length === 1) return openConfirm(list[0].guest);
  if (list.length > 1) {
    const typed = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const whole = list.find(m => accessId(m.guest).toUpperCase().replace(/[^A-Z0-9]/g, '') === typed);
    if (whole) return openConfirm(whole.guest);
    emit('toast', pick('{count} guests match. Tap the right one.', '{count} tamu cocok. Pilih yang sesuai.', { count: list.length }));
    return;
  }
  void submitCode(raw);
}

/* ---------- Live QR Scanning Status States & Result Theming ---------- */
const scanVisualState = computed<'standby' | 'camera_error' | 'scanning' | 'verifying' | 'confirming' | 'result'>(() => {
  if (result.value) return 'result';
  if (isChecking.value) return 'verifying';
  if (pending.value) return 'confirming';
  if (!cameraOn.value) return cameraError.value ? 'camera_error' : 'standby';
  return 'scanning';
});

const scanStatusPill = computed(() => {
  if (scanVisualState.value === 'verifying') {
    return {
      label: pick('Verifying pass…', 'Memverifikasi tiket…'),
      pillClass: 'bg-[#0D72CB]/85 border-[#60A5FA]/50 text-white',
      dotClass: 'bg-white'
    };
  }
  if (scanVisualState.value === 'confirming') {
    return {
      label: pick('Awaiting confirmation', 'Menunggu konfirmasi'),
      pillClass: 'bg-black/70 border-white/15 text-white/85',
      dotClass: 'bg-[#0D72CB]'
    };
  }
  return {
    label: mode.value === 'out'
      ? pick('Align QR pass to check out', 'Arahkan QR untuk check-out')
      : pick('Align QR pass inside frame', 'Arahkan tiket QR di dalam kotak'),
    pillClass: 'bg-black/65 border-white/15 text-white/95',
    dotClass: mode.value === 'out' ? 'bg-amber-400 animate-pulse' : 'bg-[#38BDF8] animate-pulse'
  };
});

const resultTheme = computed(() => {
  const dark = isDark.value;
  switch (result.value?.kind) {
    case 'admitted':
      return {
        accent: dark ? '#60A5FA' : '#0D72CB',
        ambienceStyle: {
          background: dark
            ? 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(13,114,203,0.42) 0%, rgba(56,189,248,0.14) 44%, transparent 78%)'
            : 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(13,114,203,0.22) 0%, rgba(56,189,248,0.10) 45%, transparent 78%)'
        },
        edgeGlowStyle: {
          boxShadow: dark
            ? 'inset 0 0 90px rgba(13,114,203,0.34)'
            : 'inset 0 0 90px rgba(13,114,203,0.16)'
        },
        ringClass: dark ? 'border-[#60A5FA]/35' : 'border-[#0D72CB]/28',
        ringSoftClass: dark ? 'border-[#60A5FA]/18' : 'border-[#0D72CB]/14',
        kicker: pick('Access Granted', 'Akses Diterima'),
        title: pick('Welcome In', 'Silakan Masuk')
      };
    case 'checked_out':
      return {
        accent: dark ? '#E4E4E7' : '#27272A',
        ambienceStyle: {
          background: dark
            ? 'radial-gradient(ellipse 64% 58% at 50% 42%, rgba(255,255,255,0.12) 0%, transparent 72%)'
            : 'radial-gradient(ellipse 64% 58% at 50% 42%, rgba(17,17,17,0.09) 0%, transparent 72%)'
        },
        edgeGlowStyle: {
          boxShadow: dark ? 'inset 0 0 70px rgba(255,255,255,0.08)' : 'inset 0 0 70px rgba(17,17,17,0.08)'
        },
        ringClass: dark ? 'border-white/25' : 'border-black/15',
        ringSoftClass: dark ? 'border-white/12' : 'border-black/[0.08]',
        kicker: pick('Checked Out', 'Sudah Check-Out'),
        title: pick('See You Again', 'Sampai Jumpa')
      };
    case 'already':
      return {
        accent: dark ? '#FBBF24' : '#B45309',
        ambienceStyle: {
          background: dark
            ? 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(245,158,11,0.34) 0%, rgba(217,119,6,0.12) 45%, transparent 78%)'
            : 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(245,158,11,0.22) 0%, rgba(251,191,36,0.09) 45%, transparent 78%)'
        },
        edgeGlowStyle: {
          boxShadow: dark ? 'inset 0 0 90px rgba(245,158,11,0.28)' : 'inset 0 0 90px rgba(217,119,6,0.15)'
        },
        ringClass: 'border-amber-500/30',
        ringSoftClass: 'border-amber-500/15',
        kicker: pick('Already Checked In', 'Sudah Check-In'),
        title: pick('Pass Already Used', 'Tiket Sudah Dipakai')
      };
    case 'ambiguous':
      return {
        accent: dark ? '#FBBF24' : '#B45309',
        ambienceStyle: {
          background: dark
            ? 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(245,158,11,0.32) 0%, transparent 76%)'
            : 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(245,158,11,0.20) 0%, transparent 76%)'
        },
        edgeGlowStyle: {
          boxShadow: dark ? 'inset 0 0 90px rgba(245,158,11,0.26)' : 'inset 0 0 90px rgba(217,119,6,0.14)'
        },
        ringClass: 'border-amber-500/30',
        ringSoftClass: 'border-amber-500/15',
        kicker: pick('Multiple Matches', 'Lebih Dari 1 Tamu'),
        title: pick('Select From List', 'Pilih Dari Daftar')
      };
    case 'capacity_exceeded':
      return {
        accent: dark ? '#FB7185' : '#BE123C',
        ambienceStyle: {
          background: dark
            ? 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(225,29,72,0.36) 0%, rgba(190,18,60,0.14) 45%, transparent 78%)'
            : 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(225,29,72,0.20) 0%, rgba(251,113,133,0.09) 45%, transparent 78%)'
        },
        edgeGlowStyle: {
          boxShadow: dark ? 'inset 0 0 90px rgba(225,29,72,0.32)' : 'inset 0 0 90px rgba(190,18,60,0.16)'
        },
        ringClass: 'border-rose-500/30',
        ringSoftClass: 'border-rose-500/15',
        kicker: pick('Room Full', 'Ruangan Penuh'),
        title: pick('Entry Blocked', 'Masuk Ditolak')
      };
    case 'wrong_date':
    case 'wrong_day':
      return {
        accent: dark ? '#FB7185' : '#BE123C',
        ambienceStyle: {
          background: dark
            ? 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(225,29,72,0.36) 0%, rgba(190,18,60,0.14) 45%, transparent 78%)'
            : 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(225,29,72,0.20) 0%, rgba(251,113,133,0.09) 45%, transparent 78%)'
        },
        edgeGlowStyle: {
          boxShadow: dark ? 'inset 0 0 90px rgba(225,29,72,0.32)' : 'inset 0 0 90px rgba(190,18,60,0.16)'
        },
        ringClass: 'border-rose-500/30',
        ringSoftClass: 'border-rose-500/15',
        kicker: pick('Wrong Day', 'Salah Hari'),
        title: pick('Not Valid Today', 'Tidak Berlaku Hari Ini')
      };
    case 'too_early':
      return {
        accent: dark ? '#FBBF24' : '#B45309',
        ambienceStyle: {
          background: dark
            ? 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(245,158,11,0.32) 0%, transparent 76%)'
            : 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(245,158,11,0.20) 0%, transparent 76%)'
        },
        edgeGlowStyle: {
          boxShadow: dark ? 'inset 0 0 90px rgba(245,158,11,0.26)' : 'inset 0 0 90px rgba(217,119,6,0.14)'
        },
        ringClass: 'border-amber-500/30',
        ringSoftClass: 'border-amber-500/15',
        kicker: pick('Too Early', 'Terlalu Awal'),
        title: pick('Slot Not Open Yet', 'Sesi Belum Dibuka')
      };
    case 'slot_expired':
      return {
        accent: dark ? '#FB7185' : '#BE123C',
        ambienceStyle: {
          background: dark
            ? 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(225,29,72,0.36) 0%, transparent 78%)'
            : 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(225,29,72,0.20) 0%, transparent 78%)'
        },
        edgeGlowStyle: {
          boxShadow: dark ? 'inset 0 0 90px rgba(225,29,72,0.32)' : 'inset 0 0 90px rgba(190,18,60,0.16)'
        },
        ringClass: 'border-rose-500/30',
        ringSoftClass: 'border-rose-500/15',
        kicker: pick('Slot Ended', 'Sesi Berakhir'),
        title: pick('Time Slot Expired', 'Jadwal Sudah Lewat')
      };
    case 'slot_already_used':
      return {
        accent: dark ? '#FBBF24' : '#B45309',
        ambienceStyle: {
          background: dark
            ? 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(245,158,11,0.32) 0%, transparent 76%)'
            : 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(245,158,11,0.20) 0%, transparent 76%)'
        },
        edgeGlowStyle: {
          boxShadow: dark ? 'inset 0 0 90px rgba(245,158,11,0.26)' : 'inset 0 0 90px rgba(217,119,6,0.14)'
        },
        ringClass: 'border-amber-500/30',
        ringSoftClass: 'border-amber-500/15',
        kicker: pick('Already Scanned', 'Sudah Scan Sesi Ini'),
        title: pick('Slot Already Used', 'Slot Sudah Dipakai')
      };
    case 'pending':
      return {
        accent: dark ? '#FBBF24' : '#B45309',
        ambienceStyle: {
          background: dark
            ? 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(245,158,11,0.32) 0%, transparent 76%)'
            : 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(245,158,11,0.20) 0%, transparent 76%)'
        },
        edgeGlowStyle: {
          boxShadow: dark ? 'inset 0 0 90px rgba(245,158,11,0.26)' : 'inset 0 0 90px rgba(217,119,6,0.14)'
        },
        ringClass: 'border-amber-500/30',
        ringSoftClass: 'border-amber-500/15',
        kicker: pick('Not Approved', 'Belum Disetujui'),
        title: pick('Pending Review', 'Menunggu Review')
      };
    case 'waitlisted':
      return {
        accent: dark ? '#FBBF24' : '#B45309',
        ambienceStyle: {
          background: dark
            ? 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(245,158,11,0.32) 0%, transparent 76%)'
            : 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(245,158,11,0.20) 0%, transparent 76%)'
        },
        edgeGlowStyle: {
          boxShadow: dark ? 'inset 0 0 90px rgba(245,158,11,0.26)' : 'inset 0 0 90px rgba(217,119,6,0.14)'
        },
        ringClass: 'border-amber-500/30',
        ringSoftClass: 'border-amber-500/15',
        kicker: pick('On Waitlist', 'Daftar Tunggu'),
        title: pick('On the Waitlist', 'Daftar Tunggu')
      };
    case 'declined':
      return {
        accent: dark ? '#FB7185' : '#BE123C',
        ambienceStyle: {
          background: dark
            ? 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(225,29,72,0.36) 0%, transparent 78%)'
            : 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(225,29,72,0.20) 0%, transparent 78%)'
        },
        edgeGlowStyle: {
          boxShadow: dark ? 'inset 0 0 90px rgba(225,29,72,0.32)' : 'inset 0 0 90px rgba(190,18,60,0.16)'
        },
        ringClass: 'border-rose-500/30',
        ringSoftClass: 'border-rose-500/15',
        kicker: pick('Not Admitted', 'Tidak Dapat Masuk'),
        title: pick('Declined', 'Ditolak')
      };
    default:
      return {
        accent: dark ? '#FB7185' : '#BE123C',
        ambienceStyle: {
          background: dark
            ? 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(225,29,72,0.36) 0%, transparent 78%)'
            : 'radial-gradient(ellipse 68% 62% at 50% 42%, rgba(225,29,72,0.20) 0%, transparent 78%)'
        },
        edgeGlowStyle: {
          boxShadow: dark ? 'inset 0 0 90px rgba(225,29,72,0.32)' : 'inset 0 0 90px rgba(190,18,60,0.16)'
        },
        ringClass: 'border-rose-500/30',
        ringSoftClass: 'border-rose-500/15',
        kicker: pick('Access Denied', 'Akses Ditolak'),
        title: pick('Invalid Pass', 'Tiket Tidak Valid')
      };
  }
});

const frameColor = computed(() => {
  if (scanVisualState.value === 'verifying') return 'border-[#60A5FA]';
  if (scanVisualState.value === 'confirming') return 'border-[#60A5FA]/80';
  switch (result.value?.kind) {
    case 'admitted': return 'border-[#38BDF8]';
    case 'already':
    case 'too_early':
    case 'slot_already_used':
    case 'ambiguous': return 'border-amber-300';
    case 'capacity_exceeded':
      return 'border-rose-300';
    case 'wrong_date':
    case 'wrong_day':
    case 'slot_expired':
    case 'invalid':
    case 'pending':
    case 'waitlisted':
    case 'declined':
    case 'error': return 'border-rose-300';
    default: return mode.value === 'out' ? 'border-amber-300/90' : 'border-white/90';
  }
});

/* ---------- Core Scan Flow ---------- */
let resultTimer: ReturnType<typeof setTimeout> | null = null;
let lastScannedCode = '';
let lastScannedAt = 0;

async function submitCode(raw: string, partySize: number = 1, loaderStartedAt?: number, overrideMode?: 'in' | 'out') {
  const code = raw.trim();
  if (!code || isChecking.value) {
    showTechLoader.value = false;
    return;
  }
  if (code === lastScannedCode && Date.now() - lastScannedAt < 3500) {
    showTechLoader.value = false;
    return;
  }
  lastScannedCode = code;
  lastScannedAt = Date.now();

  const minBeat = async () => {
    if (!loaderStartedAt) return;
    const elapsed = Date.now() - loaderStartedAt;
    if (elapsed < MIN_VERIFY_MS) {
      await new Promise(resolve => setTimeout(resolve, MIN_VERIFY_MS - elapsed));
    }
  };

  const matchedInAll = findLocalGuestByCode(code);
  if (matchedInAll && isDailyOrMultiday.value && !isSubmissionForToday(matchedInAll)) {
    const passDate = extractSubmissionDate(matchedInAll) || pick('another date', 'tanggal lain');
    await minBeat();
    showResult({
      kind: 'wrong_date',
      name: guestName(matchedInAll),
      detail: pick('Pass is valid for {passDate}, not today ({today}).', 'Tiket berlaku untuk {passDate}, bukan hari ini ({today}).', { passDate, today: todayDisplay.value }),
      vip: isVip(matchedInAll),
      vipLabel: isVip(matchedInAll) ? vipBadgeText(matchedInAll) : '',
      tail: codeTail(matchedInAll),
      hold: HOLD_PROBLEM_MS
    });
    return;
  }

  isChecking.value = true;
  if (!loaderStartedAt) {
    loadingGuestName.value = matchedInAll ? guestName(matchedInAll) : '';
    showTechLoader.value = true;
    loaderStartedAt = Date.now();
  }
  codeInput.value = '';
  try {
    const resolvedMode: 'in' | 'out' = overrideMode
      ?? ((doorFlowMode.value === 'smart_single' || isAnyServiceFlow.value) && matchedInAll && isGuestInsideForActiveDay(matchedInAll)
        ? 'out'
        : (doorFlowMode.value === 'counter_redeem' ? 'in' : mode.value));
    const res = await checkInCode(code, props.pageIds, resolvedMode, effectiveOperator.value, partySize);
    await minBeat();
    const guest = res.data || null;
    if (guest) {
      emit('updated', [guest]);
    } else {
      emit('refresh');
    }
    const rawKind = res.result as ScanKind;
    const isRedeemed = rawKind === 'redeemed' || Boolean(res.counterRedeem);
    const kind: ScanKind = isRedeemed ? 'admitted' : rawKind;
    let detail = '';
    let backToBackBadge = '';
    if (kind === 'admitted') {
      const partyCount = guest?.party_size && Number(guest.party_size) > 1 ? Number(guest.party_size) : 0;
      const assignedNum = guest ? getGuestQueueNumber(guest) : 0;
      const assignedTag = assignedNum > 0 ? `#${String(assignedNum).padStart(3, '0')}` : '';
      const slotInfo = res.slotMeta?.matchedSlot;
      if (slotInfo) {
        const remMin = Number(res.slotMeta?.remainingMinutes);
        detail = remMin > 0
          ? pick('Slot {slot} · {mins}m remaining', 'Sesi {slot} · sisa {mins} mnt', { slot: slotInfo.label, mins: remMin })
          : pick('Slot {slot} · Admitted at {time}', 'Sesi {slot} · Masuk pukul {time}', { slot: slotInfo.label, time: formatTime(guest?.checked_in_at) });
        if (res.slotMeta?.nextConsecutiveSlot) {
          backToBackBadge = pick(
            'BACK-TO-BACK · NEXT SLOT {next}',
            'BERUNTUN · SESI BERIKUTNYA {next}',
            { next: res.slotMeta.nextConsecutiveSlot.label }
          );
        }
      } else {
        detail = isRedeemed
          ? pick('Checked in & completed at {time}', 'Masuk & selesai pukul {time}', { time: formatTime(guest?.checked_in_at) })
          : (isServiceLineFlow.value
            ? pick('{num}Added to engraving line at {time}', '{num}Masuk barisan ukir pukul {time}', { num: assignedTag ? `Queue ${assignedTag} · ` : '', time: formatTime(guest?.checked_in_at) })
            : (isServiceFlow.value
              ? (guest?.queue_status === 'engraving'
                ? pick('{num}Now Engraving · Drop-off at {time}', '{num}Sedang Diukir · Drop-off pukul {time}', { num: assignedTag ? `Queue ${assignedTag} · ` : '', time: formatTime(guest?.checked_in_at) })
                : pick('{num}Added to engraving queue at {time}', '{num}Masuk antrean ukir pukul {time}', { num: assignedTag ? `Queue ${assignedTag} · ` : '', time: formatTime(guest?.checked_in_at) }))
              : (partyCount
                ? pick('Checked in at {time} ({count} guests)', 'Check-in pukul {time} ({count} orang)', { time: formatTime(guest?.checked_in_at), count: partyCount })
                : pick('Checked in at {time}', 'Check-in pukul {time}', { time: formatTime(guest?.checked_in_at) }))));
      }

      const serverCalled = Number(res.currentCalledNumber);
      const qNum = guest ? getGuestQueueNumber(guest) : 0;
      const nextCalled = serverCalled > 0 ? serverCalled : (qNum > 0 ? Math.max(currentCalledNumber.value, qNum) : currentCalledNumber.value);
      if (nextCalled > currentCalledNumber.value) {
        currentCalledNumber.value = nextCalled;
      }
    } else if (kind === 'capacity_exceeded') detail = res.error || pick('Room is full. Entry is currently blocked.', 'Ruangan penuh. Akses masuk sementara ditahan.');
    else if (kind === 'wrong_date' || kind === 'wrong_day') detail = res.error || pick('Pass is not valid for today ({today}).', 'Tiket tidak berlaku untuk hari ini ({today}).', { today: todayDisplay.value });
    else if (kind === 'too_early') detail = res.error || pick('Check-in for this slot has not opened yet.', 'Check-in untuk sesi ini belum dibuka.');
    else if (kind === 'slot_expired') detail = res.error || pick('This booked time slot has already ended.', 'Sesi waktu yang dipesan sudah berakhir.');
    else if (kind === 'slot_already_used') detail = res.error || pick('This QR was already scanned for the active time slot.', 'QR ini sudah dipakai untuk sesi aktif ini.');
    else if (kind === 'already') {
      detail = guest?.checked_in_by
        ? pick('First check-in at {time} · by {by}', 'Check-in pertama pukul {time} · oleh {by}', { time: formatTime(guest?.checked_in_at), by: guest.checked_in_by })
        : pick('First check-in at {time}', 'Check-in pertama pukul {time}', { time: formatTime(guest?.checked_in_at) });
    } else if (kind === 'checked_out') {
      detail = isServiceLineFlow.value
        ? pick('Order finished — Engraving complete', 'Pesanan selesai — Proses ukir rampung')
        : (isServiceFlow.value
          ? pick('Picked up — Queue & process ended', 'Pesanan diambil — Antrean & proses selesai')
          : pick('Guest has checked out', 'Tamu sudah check-out'));
      if (autoCallQueue.value && queueEnabled.value) {
        void triggerBatchCall();
      }
    } else if (kind === 'pending') detail = pick('Pending review: this registration has not been approved yet.', 'Menunggu review: pendaftaran ini belum disetujui.');
    else if (kind === 'waitlisted') detail = pick('No spot yet. Please direct guest to the event team.', 'Belum dapat slot. Arahkan tamu ke tim event.');
    else if (kind === 'declined') detail = pick('This registration was declined.', 'Pendaftaran ini ditolak.');
    else if (kind === 'ambiguous') detail = res.error || pick('Multiple guests share those last 3 characters. Pick the guest in Lookup.', 'Lebih dari satu tamu punya 3 kode akhir ini. Pilih tamu di tab Cari.');
    else detail = res.error || pick('No pass matches this Access ID.', 'Tidak ada tiket dengan Access ID ini.');

    showResult({
      kind,
      name: guest ? guestName(guest) : '',
      detail,
      vip: Boolean(guest && isVip(guest)),
      vipLabel: guest && isVip(guest) ? vipBadgeText(guest) : '',
      backToBackBadge: backToBackBadge || undefined,
      tail: guest ? codeTail(guest) : '',
      hold: kind === 'admitted' || kind === 'checked_out' ? HOLD_OK_MS : HOLD_PROBLEM_MS
    });
  } catch (err: any) {
    showResult({ kind: 'error', name: '', detail: err?.message || pick('Could not reach the server.', 'Tidak dapat terhubung ke server.'), vip: false, tail: '', hold: HOLD_PROBLEM_MS });
  } finally {
    isChecking.value = false;
    if (activeTab.value === 'lookup') nextTick(() => inputRef.value?.focus());
  }
}

function showResult(r: ScanResult) {
  showTechLoader.value = false;
  loadingGuestName.value = '';
  result.value = r;
  feedback(r.kind);
  const ok = r.kind === 'admitted' || r.kind === 'checked_out';
  const label = r.name || r.detail || '';
  if (label) {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    lastScanSummary.value = {
      ok,
      text: `${ok ? (r.kind === 'checked_out' ? pick('Out', 'Keluar') : pick('In', 'Masuk')) : pick('Blocked', 'Ditolak')} · ${label} · ${nowTime}`
    };
  }
  if (resultTimer) clearTimeout(resultTimer);
  resultTimer = setTimeout(dismissResult, r.hold);
}

function dismissResult() {
  result.value = null;
  if (resultTimer) clearTimeout(resultTimer);
  if (activeTab.value === 'lookup') nextTick(() => inputRef.value?.focus());
}

/* ---------- Checked-In Log ---------- */
const logQuery = ref('');
const cancelArmed = ref<string | null>(null);
let armTimer: ReturnType<typeof setTimeout> | null = null;

const loggedIn = computed(() => {
  const list = activeRows.value.filter(r => isGuestInsideForActiveDay(r) && !r.duplicate_of);
  if (isAnyServiceFlow.value) {
    // Shared FIFO work order across all engraving scanners, with this tablet's own
    // assigned active order pinned at the very top:
    // 0 = Your Order (engraving on THIS station) / Engraving in 1-host line, 1 = Other Stations Engraving, 2 = In Queue / In Line, 3 = Pickup Ready
    const stageRank = (row: Submission) => {
      if (row.queue_status === 'engraving') return (isServiceLineFlow.value || isAssignedToThisStation(row)) ? 0 : 1;
      if (row.queue_status === 'ready_pickup') return 3;
      return 2;
    };
    return list.sort((a, b) => {
      const rankDiff = stageRank(a) - stageRank(b);
      if (rankDiff !== 0) return rankDiff;
      const tA = new Date(a.checked_in_at || a.created_at || 0).getTime();
      const tB = new Date(b.checked_in_at || b.created_at || 0).getTime();
      if (tA !== tB) return tA - tB;
      return (Number(a.queue_number) || 999999) - (Number(b.queue_number) || 999999);
    });
  }
  return list.sort((a, b) => new Date(b.checked_in_at!).getTime() - new Date(a.checked_in_at!).getTime());
});

const activeEngravingCount = computed(() =>
  loggedIn.value.filter(g => g.queue_status === 'engraving').length
);
const waitingEngravingCount = computed(() =>
  loggedIn.value.filter(g => g.queue_status !== 'engraving' && g.queue_status !== 'ready_pickup').length
);

// Focused In Process list: on a Gate Scanner tablet, shows ONLY orders assigned to THIS tablet
// (its active Now Engraving order + its Pickup Ready orders). On Admin Hub scanner, shows all active booth orders.
const inProcessList = computed(() => {
  if (!isServiceFlow.value || !isScopedToStation.value) return loggedIn.value;
  return loggedIn.value.filter(
    g => isOwnedByThisStation(g) && (g.queue_status === 'engraving' || g.queue_status === 'ready_pickup')
  );
});

// All Orders [XX] tab: every dropped-off & completed order for the booth with station ownership & Done state.
const allServiceOrders = computed(() => {
  const list = activeRows.value.filter(
    r => !r.duplicate_of && Boolean(r.checked_in_at) && normalizeStatus(r.status) !== 'declined'
  );
  const stageRank = (row: Submission) => {
    if (isOrderDone(row)) return 3;
    if (row.queue_status === 'engraving') return 0;
    if (row.queue_status === 'ready_pickup') return 2;
    return 1;
  };
  return list.sort((a, b) => {
    const rankDiff = stageRank(a) - stageRank(b);
    if (rankDiff !== 0) return rankDiff;
    if (stageRank(a) === 3) {
      // Completed orders: most recently completed first
      return new Date(b.checked_out_at || b.checked_in_at || 0).getTime() - new Date(a.checked_out_at || a.checked_in_at || 0).getTime();
    }
    const tA = new Date(a.checked_in_at || a.created_at || 0).getTime();
    const tB = new Date(b.checked_in_at || b.created_at || 0).getTime();
    if (tA !== tB) return tA - tB;
    return (Number(a.queue_number) || 999999) - (Number(b.queue_number) || 999999);
  });
});

const completedServiceCount = computed(() =>
  allServiceOrders.value.filter(isOrderDone).length
);

// Spotlight card for a Gate Scanner tablet's own current active Now Engraving order
const mySpotlightOrder = computed<Submission | null>(() => {
  if (!isServiceFlow.value || !isScopedToStation.value) return null;
  return inProcessList.value.find(g => g.queue_status === 'engraving' && isOwnedByThisStation(g)) || null;
});

const secondaryInProcessRows = computed<Submission[]>(() => {
  if (!mySpotlightOrder.value) return inProcessList.value;
  return inProcessList.value.filter(g => g.id !== mySpotlightOrder.value!.id);
});

const visibleRowsForPanel = computed<Submission[]>(() => {
  if (activeTab.value === 'log' && isServiceFlow.value && mySpotlightOrder.value && !logQuery.value.trim()) {
    return secondaryInProcessRows.value;
  }
  return visibleLog.value;
});

const serviceLineNowEngravingRows = computed<Submission[]>(() => {
  if (!isServiceLineFlow.value || activeTab.value !== 'log') return [];
  return visibleRowsForPanel.value.filter(g => !isOrderDone(g) && g.queue_status === 'engraving');
});

const serviceLineWaitingRows = computed<Submission[]>(() => {
  if (!isServiceLineFlow.value || activeTab.value !== 'log') return [];
  return visibleRowsForPanel.value.filter(g => isOrderDone(g) || g.queue_status !== 'engraving');
});

const displayPanelRows = computed<Submission[]>(() => {
  if (isServiceLineFlow.value && activeTab.value === 'log' && serviceLineNowEngravingRows.value.length > 0) {
    return serviceLineWaitingRows.value;
  }
  return visibleRowsForPanel.value;
});
watch(isAnyServiceFlow, (serviceOn) => {
  if (serviceOn && !userSelectedTab.value) {
    activeTab.value = 'log';
  }
}, { immediate: true });

const recentCheckedIn = computed(() => loggedIn.value.slice(0, 4));

const visibleLog = computed(() => {
  const source = activeTab.value === 'all' ? allServiceOrders.value : inProcessList.value;
  const q = logQuery.value.trim().toLowerCase();
  if (!q) return source;
  const digits = q.replace(/\D/g, '');
  return source.filter(g =>
    guestName(g).toLowerCase().includes(q) ||
    assignedStationLabelOf(g).toLowerCase().includes(q) ||
    accessId(g).toLowerCase().replace(/[^a-z0-9]/g, '').endsWith(q.replace(/[^a-z0-9]/g, '')) ||
    (digits.length >= 3 && phoneTail(g).endsWith(digits.slice(-4)))
  );
});

function armCancel(id: string) {
  cancelArmed.value = id;
  if (armTimer) clearTimeout(armTimer);
  armTimer = setTimeout(() => (cancelArmed.value = null), 5000);
}

async function cancelEntry(g: Submission) {
  cancelArmed.value = null;
  try {
    const updated = await patchSubmission(g.id, { checked_in: false });
    if (updated) emit('updated', [updated]);
    emit('refresh');
    emit('toast', pick('Check-in cancelled for {name}. They can check in again.', 'Check-in {name} dibatalkan. Tamu bisa check-in ulang.', { name: guestName(g) }));
  } catch (err: any) {
    emit('toast', pick('Could not cancel check-in: {err}', 'Gagal membatalkan check-in: {err}', { err: err?.message || pick('network error', 'gangguan jaringan') }));
  }
}

/* ---------- Haptics & Sound ---------- */
let audioCtx: AudioContext | null = null;
function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.12) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, audioCtx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + start + dur);
  osc.connect(g).connect(audioCtx.destination);
  osc.start(audioCtx.currentTime + start);
  osc.stop(audioCtx.currentTime + start + dur + 0.02);
}

function feedback(kind: ScanKind) {
  const vib = (p: number | number[]) => { try { navigator.vibrate?.(p); } catch { /* unsupported */ } };
  if (kind === 'admitted' || kind === 'checked_out') vib(60);
  else vib([90, 60, 90]);
  if (!soundOn.value) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || (window as any).webkitAudioContext)();
    if (kind === 'admitted' || kind === 'checked_out') {
      tone(880, 0, 0.09);
      tone(1320, 0.1, 0.14);
    } else if (kind === 'already') {
      tone(520, 0, 0.12, 'triangle');
      tone(520, 0.16, 0.12, 'triangle');
    } else {
      tone(180, 0, 0.32, 'square', 0.06);
    }
  } catch { /* audio unavailable */ }
}

/* ---------- Camera / QR (Supports Light & Dark Mode QR Tickets + Flip + Torch) ---------- */
const cameraOn = ref(false);
const facingMode = ref<'environment' | 'user'>('environment');
const torchSupported = ref(false);
const torchOn = ref(false);
const hasBarcodeDetector = typeof window !== 'undefined' && 'BarcodeDetector' in window;

let stream: MediaStream | null = null;
let scanRaf = 0;
let lastDetectAt = 0;

type FrameDecoder = (video: HTMLVideoElement) => Promise<string | null>;
let decodeFrame: FrameDecoder | null = null;

async function createDecoder(): Promise<FrameDecoder> {
  if (hasBarcodeDetector) {
    const detector = new (window as any).BarcodeDetector({ formats: ['qr_code', 'code_128', 'code_39', 'ean_13'] });
    return async (video) => (await detector.detect(video))?.[0]?.rawValue || null;
  }
  const { default: jsQR } = await import('jsqr');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  return async (video) => {
    if (!ctx || !video.videoWidth) return null;
    const scale = Math.min(1, 480 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
    // attemptBoth guarantees Dark Mode white-on-black QR passes scan cleanly on iOS Safari/Chrome!
    return jsQR(frame.data, frame.width, frame.height, { inversionAttempts: 'attemptBoth' })?.data || null;
  };
}

async function startCamera(nextFacing?: 'environment' | 'user') {
  if (nextFacing) facingMode.value = nextFacing;
  cameraError.value = null;
  stopCamera();
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: facingMode.value } },
      audio: false
    });
    cameraOn.value = true;
    await nextTick();
    if (videoRef.value) {
      videoRef.value.srcObject = stream;
      await videoRef.value.play().catch(() => {});
    }
    const track = stream.getVideoTracks()[0];
    const caps = typeof track?.getCapabilities === 'function' ? (track.getCapabilities() as any) : null;
    torchSupported.value = Boolean(caps && caps.torch);
    torchOn.value = false;

    decodeFrame = await createDecoder();
    scanLoop();
  } catch {
    const msg = pick('Camera permission was denied or no camera is available on this device. USB & Bluetooth scanners still work.', 'Izin kamera ditolak atau kamera tidak tersedia di perangkat ini. Scanner USB & Bluetooth tetap aktif.');
    cameraError.value = msg;
    emit('toast', pick('Camera unavailable on this device.', 'Kamera tidak tersedia di perangkat ini.'));
    stopCamera();
  }
}

async function flipCamera() {
  const next: 'environment' | 'user' = facingMode.value === 'environment' ? 'user' : 'environment';
  await startCamera(next);
}

async function toggleTorch() {
  const track = stream?.getVideoTracks()[0];
  if (!track || !torchSupported.value) return;
  const next = !torchOn.value;
  try {
    await track.applyConstraints({ advanced: [{ torch: next }] as any });
    torchOn.value = next;
  } catch {
    torchSupported.value = false;
    torchOn.value = false;
  }
}

let lastCameraCode = '';
let lastCameraAt = 0;
let isResolvingCameraCode = false;

async function handleCameraScan(rawCode: string) {
  const code = String(rawCode || '').trim();
  if (!code || isChecking.value || isResolvingCameraCode || pending.value || result.value) return;
  const codeLower = code.toLowerCase();
  if (codeLower === lastCameraCode && Date.now() - lastCameraAt < 1800) return;
  lastCameraCode = codeLower;
  lastCameraAt = Date.now();

  // 1. Instant O(1) local lookup from live campaign guest rows — opens Confirmation Modal immediately
  const matched = findLocalGuestByCode(code);
  if (matched) {
    openConfirm(matched);
    return;
  }

  // 2. Fresh-registration fallback: fetch directly from server in case guest just registered <12s ago
  isResolvingCameraCode = true;
  loadingGuestName.value = '';
  showTechLoader.value = true;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), 10_000) : null;
  try {
    const res = await fetch(`/api/submissions/pass/${encodeURIComponent(code)}`, {
      cache: 'no-store',
      signal: controller?.signal
    });
    const json = res.ok ? await res.json().catch(() => null) : null;
    const fetched = json?.data as Submission | undefined;
    const allowedPageIds = props.pageIds;
    const inCampaign = !allowedPageIds || allowedPageIds.length === 0 || (fetched?.page_id && allowedPageIds.includes(String(fetched.page_id)));
    if (fetched && inCampaign) {
      showTechLoader.value = false;
      emit('updated', [fetched]);
      openConfirm(fetched);
      return;
    }
    showResult({
      kind: 'invalid',
      name: '',
      detail: pick('No pass matches this QR code for this campaign.', 'Tidak ada tiket yang cocok dengan QR ini untuk campaign ini.'),
      vip: false,
      tail: code.slice(-6).toUpperCase(),
      hold: HOLD_PROBLEM_MS
    });
  } catch (err: any) {
    showResult({
      kind: 'error',
      name: '',
      detail: err?.name === 'AbortError'
        ? pick('Pass lookup timed out. Check venue internet and scan again.', 'Verifikasi tiket timeout. Cek koneksi internet lalu scan ulang.')
        : pick('Could not reach the server to verify this pass.', 'Tidak dapat terhubung ke server untuk verifikasi tiket.'),
      vip: false,
      tail: '',
      hold: HOLD_PROBLEM_MS
    });
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
    showTechLoader.value = false;
    isResolvingCameraCode = false;
  }
}

function scanLoop() {
  scanRaf = requestAnimationFrame(async () => {
    if (!cameraOn.value) return;
    const now = performance.now();
    // Pause decoding whenever checking, resolving, showing result, OR reviewing confirmation modal (`pending`).
    if (decodeFrame && videoRef.value && videoRef.value.readyState >= 2 && !isChecking.value && !isResolvingCameraCode && !result.value && !pending.value && now - lastDetectAt > 160) {
      lastDetectAt = now;
      try {
        const value = await decodeFrame(videoRef.value);
        if (value) void handleCameraScan(extractCode(value));
      } catch { /* frame not ready */ }
    }
    scanLoop();
  });
}

function extractCode(raw: string): string {
  try {
    const url = new URL(raw);
    return url.searchParams.get('id') || url.searchParams.get('code') || url.pathname.split('/').filter(Boolean).pop() || raw;
  } catch {
    return raw;
  }
}

function stopCamera() {
  cameraOn.value = false;
  torchOn.value = false;
  torchSupported.value = false;
  cancelAnimationFrame(scanRaf);
  stream?.getTracks().forEach(t => t.stop());
  stream = null;
}

/* ---------- Fullscreen Door Mode ---------- */
async function toggleFullscreen() {
  try {
    const target = props.standalone ? document.documentElement : rootRef.value;
    if (!document.fullscreenElement) await target?.requestFullscreen();
    else await document.exitFullscreen();
  } catch {
    emit('toast', props.standalone
      ? pick('Fullscreen is not available here — on iPad/iPhone, use Share → Add to Home Screen.', 'Layar penuh tidak tersedia di sini — di iPad/iPhone, pilih Bagikan → Tambah ke Layar Utama.')
      : pick('Fullscreen is not available in this browser.', 'Layar penuh tidak tersedia di browser ini.'));
  }
}
function onFullscreenChange() {
  isFullscreen.value = !!document.fullscreenElement;
  if (activeTab.value === 'lookup') nextTick(() => inputRef.value?.focus());
}

/* ---------- Keyboard Shortcuts ---------- */
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    if (reassigningOrderId.value) closeReassignModal();
    else if (inspectingOrderId.value) closeOrderModal();
    else if (pending.value) cancelConfirm();
    else if (result.value) dismissResult();
  } else if (e.key === 'Enter' && pending.value && document.activeElement !== inputRef.value) {
    confirmPending();
  }
}

function onScannerVisibilityChange() {
  if (typeof document !== 'undefined' && document.hidden) return;
  void loadCapacitySettings();
  if (isAnyServiceFlow.value) emit('refresh');
}

onMounted(() => {
  if (props.assignedMode === 'out') {
    mode.value = 'out';
  } else if (props.assignedMode === 'in') {
    mode.value = 'in';
  } else {
    try {
      const saved = localStorage.getItem('707_scanner_station');
      if (saved === 'in' || saved === 'out') mode.value = saved;
    } catch { /* ignore */ }
  }
  void loadCapacitySettings();
  if (queuePollTimer) clearInterval(queuePollTimer);
  queuePollTimer = setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    const fastMode = isAnyServiceFlow.value || queueEnabled.value;
    if (fastMode || Date.now() - lastQueueSettingsFetchAt >= 20_000) {
      void loadCapacitySettings();
    }
    if (isAnyServiceFlow.value && !pending.value && !showTechLoader.value && !result.value) {
      emit('refresh');
    }
  }, 3000);
  document.addEventListener('fullscreenchange', onFullscreenChange);
  document.addEventListener('keydown', onKeydown);
  document.addEventListener('visibilitychange', onScannerVisibilityChange);
  if (activeTab.value === 'lookup') {
    nextTick(() => inputRef.value?.focus());
  }
});

onUnmounted(() => {
  stopCamera();
  if (queuePollTimer) {
    clearInterval(queuePollTimer);
    queuePollTimer = null;
  }
  if (resultTimer) clearTimeout(resultTimer);
  if (armTimer) clearTimeout(armTimer);
  document.removeEventListener('fullscreenchange', onFullscreenChange);
  document.removeEventListener('keydown', onKeydown);
  document.removeEventListener('visibilitychange', onScannerVisibilityChange);
  audioCtx?.close().catch(() => {});
});
</script>

<style scoped>
.hud-corner {
  position: absolute;
  width: 34px;
  height: 34px;
  transition: border-color 0.2s ease;
}

.hud-scanline {
  position: absolute;
  left: 6%;
  right: 6%;
  height: 2px;
  border-radius: 2px;
  background: linear-gradient(90deg, transparent 0%, rgba(56, 189, 248, 0.45) 20%, rgba(255, 255, 255, 0.95) 50%, rgba(56, 189, 248, 0.45) 80%, transparent 100%);
  box-shadow: 0 0 18px 3px rgba(13, 114, 203, 0.55), 0 0 4px 1px rgba(255, 255, 255, 0.85);
  animation: hud-sweep 2.1s cubic-bezier(0.45, 0, 0.55, 1) infinite;
}
.hud-scanline.is-exit {
  background: linear-gradient(90deg, transparent 0%, rgba(251, 191, 36, 0.4) 20%, rgba(255, 255, 255, 0.95) 50%, rgba(251, 191, 36, 0.4) 80%, transparent 100%);
  box-shadow: 0 0 18px 3px rgba(251, 191, 36, 0.5), 0 0 4px 1px rgba(255, 255, 255, 0.85);
}

/* 707 Tech Loading Dual-Orbit Animations */
.scanner-orbit-slow {
  transform-origin: 58px 58px;
  animation: scanner-spin 10s linear infinite;
}
.scanner-orbit-fast {
  transform-origin: 58px 58px;
  animation: scanner-spin 0.9s cubic-bezier(0.45, 0.1, 0.55, 0.9) infinite;
}
.scanner-orbit-reverse {
  transform-origin: 58px 58px;
  animation: scanner-spin-rev 1.35s linear infinite;
}
.scanner-core-pulse {
  transform-origin: 58px 58px;
  animation: scanner-pulse 1.2s ease-in-out infinite;
}
@keyframes scanner-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@keyframes scanner-spin-rev {
  from { transform: rotate(360deg); }
  to { transform: rotate(0deg); }
}
@keyframes scanner-pulse {
  0%, 100% { transform: scale(0.92); opacity: 0.7; }
  50% { transform: scale(1.22); opacity: 1; }
}

/* Premium Bare SVG Result Icon Animations */
.scanner-icon-pop {
  animation: scanner-spring-pop 460ms cubic-bezier(0.18, 0.9, 0.3, 1.18) both;
}
@keyframes scanner-spring-pop {
  0% { opacity: 0; transform: scale(0.76); }
  65% { opacity: 1; transform: scale(1.06); }
  100% { opacity: 1; transform: scale(1); }
}

.svg-draw-circle {
  stroke-dasharray: 340;
  stroke-dashoffset: 340;
  animation: svg-draw 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.svg-draw-check {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: svg-draw 280ms cubic-bezier(0.22, 1, 0.36, 1) 180ms forwards;
}
.svg-draw-stroke {
  stroke-dasharray: 220;
  stroke-dashoffset: 220;
  animation: svg-draw 380ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.svg-draw-mark {
  stroke-dasharray: 40;
  stroke-dashoffset: 40;
  animation: svg-draw 220ms cubic-bezier(0.22, 1, 0.36, 1) 180ms forwards;
}
.svg-pop-dot {
  transform-origin: 60px 87px;
  opacity: 0;
  animation: svg-dot-pop 220ms cubic-bezier(0.22, 1, 0.36, 1) 310ms forwards;
}
.svg-slide-out {
  opacity: 0;
  animation: svg-slide-right 420ms cubic-bezier(0.18, 0.9, 0.3, 1.12) 120ms forwards;
}
.svg-draw-x1 {
  stroke-dasharray: 120;
  stroke-dashoffset: 120;
  animation: svg-draw 220ms cubic-bezier(0.22, 1, 0.36, 1) 140ms forwards;
}
.svg-draw-x2 {
  stroke-dasharray: 120;
  stroke-dashoffset: 120;
  animation: svg-draw 220ms cubic-bezier(0.22, 1, 0.36, 1) 260ms forwards;
}

@keyframes svg-draw {
  to { stroke-dashoffset: 0; }
}
@keyframes svg-dot-pop {
  0% { opacity: 0; transform: scale(0.2); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes svg-slide-right {
  0% { opacity: 0; transform: translateX(-14px); }
  100% { opacity: 1; transform: translateX(0); }
}
@keyframes hud-sweep {
  0% { top: 4%; opacity: 0; }
  10% { opacity: 1; }
  50% { top: 94%; }
  90% { opacity: 1; }
  100% { top: 4%; opacity: 0; }
}

.hud-countdown {
  width: 100%;
  animation-name: hud-countdown;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}
@keyframes hud-countdown {
  from { width: 100%; }
  to { width: 0%; }
}

/* Seamless Stage Cross-Fade + Orb Dissolve -> Result Bloom Choreography */
.scanner-stage-fade-enter-active {
  transition: opacity 280ms cubic-bezier(0.22, 1, 0.36, 1);
}
.scanner-stage-fade-leave-active {
  transition: opacity 320ms cubic-bezier(0.4, 0, 0.2, 1);
}
.scanner-stage-fade-enter-from,
.scanner-stage-fade-leave-to {
  opacity: 0;
}

.orb-dissolve-enter-active {
  transition: opacity 300ms ease-out, transform 360ms cubic-bezier(0.22, 1, 0.36, 1);
}
.orb-dissolve-leave-active {
  transition: opacity 420ms cubic-bezier(0.4, 0, 0.2, 1), transform 460ms cubic-bezier(0.16, 1, 0.3, 1);
}
.orb-dissolve-enter-from {
  opacity: 0;
  transform: scale(0.94);
}
.orb-dissolve-leave-to {
  opacity: 0;
  transform: scale(1.12);
}

.result-bloom-enter-active {
  transition: opacity 420ms cubic-bezier(0.16, 1, 0.3, 1) 80ms, transform 480ms cubic-bezier(0.16, 1, 0.3, 1) 80ms;
}
.result-bloom-leave-active {
  transition: opacity 240ms ease;
}
.result-bloom-enter-from {
  opacity: 0;
  transform: scale(0.94) translateY(6px);
}
.result-bloom-leave-to {
  opacity: 0;
}

.hud-result-enter-active { transition: opacity 0.2s ease, transform 0.26s cubic-bezier(0.16, 1, 0.3, 1); }
.hud-result-leave-active { transition: opacity 0.2s ease; }
.hud-result-enter-from { opacity: 0; transform: scale(0.98); }
.hud-result-leave-to { opacity: 0; }
</style>
