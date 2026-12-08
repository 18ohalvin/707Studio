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
      <!-- LEFT PANE: Full-Bleed Camera Viewfinder with Floating Glass HUD  -->
      <!-- ================================================================ -->
      <section class="relative min-h-0 rounded-[20px] bg-[#0b0b0d] text-white border border-white/[0.08] overflow-hidden flex flex-col justify-center items-center shadow-sm">
        <video
          v-show="cameraOn"
          ref="videoRef"
          class="absolute inset-0 size-full object-cover"
          :class="facingMode === 'user' ? 'scale-x-[-1]' : ''"
          playsinline
          muted
        />
        <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(0,0,0,0.52)_100%)] pointer-events-none" />

        <!-- Top Floating HUD: Read-Only Station Role Pill + Audio/Fullscreen -->
        <div class="absolute top-3 inset-x-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
          <!-- Locked Station Role Badge (Read-only — zero mode switch so staff stay focused) -->
          <div class="pointer-events-auto inline-flex items-center gap-2 px-3 h-[34px] rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-[12px] font-medium text-white/95 shadow-sm">
            <span
              class="size-2 rounded-full shrink-0"
              :class="[
                mode === 'out' ? 'bg-amber-400' : 'bg-emerald-400',
                cameraOn ? 'animate-pulse' : ''
              ]"
            />
            <span>{{ stationModeLabel }}</span>
            <span v-if="cameraOn" class="text-[10.5px] font-normal text-white/60">· {{ pick('Live', 'Aktif') }}</span>
          </div>

          <div class="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              @click="soundOn = !soundOn"
              class="size-[34px] rounded-full bg-black/55 backdrop-blur-md border border-white/15 hover:bg-black/75 active:scale-95 flex items-center justify-center cursor-pointer text-white/80 hover:text-white transition-all"
              :title="soundOn ? pick('Mute scan sounds', 'Matikan suara scan') : pick('Enable scan sounds', 'Nyalakan suara scan')"
            >
              <Volume2 v-if="soundOn" class="w-4 h-4" />
              <VolumeX v-else class="w-4 h-4 opacity-60" />
            </button>
            <button
              type="button"
              @click="toggleFullscreen"
              class="size-[34px] rounded-full bg-black/55 backdrop-blur-md border border-white/15 hover:bg-black/75 active:scale-95 flex items-center justify-center cursor-pointer text-white/80 hover:text-white transition-all"
              :title="isFullscreen ? pick('Exit fullscreen', 'Keluar layar penuh') : pick('Fullscreen mode', 'Layar penuh')"
            >
              <Minimize2 v-if="isFullscreen" class="w-4 h-4" />
              <Maximize2 v-else class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- Minimal Corner Reticle -->
        <div
          class="absolute inset-[17%] pointer-events-none transition-opacity duration-300"
          :class="cameraOn ? 'opacity-100' : 'opacity-25'"
        >
          <span class="hud-corner top-0 left-0 border-t-2 border-l-2 rounded-tl-[12px]" :class="frameColor" />
          <span class="hud-corner top-0 right-0 border-t-2 border-r-2 rounded-tr-[12px]" :class="frameColor" />
          <span class="hud-corner bottom-0 left-0 border-b-2 border-l-2 rounded-bl-[12px]" :class="frameColor" />
          <span class="hud-corner bottom-0 right-0 border-b-2 border-r-2 rounded-br-[12px]" :class="frameColor" />
          <div v-if="cameraOn && !result && !pending && !isChecking" class="hud-scanline" />
        </div>

        <!-- Camera Off Empty State: Centered Primary CTA -->
        <div v-if="!cameraOn" class="relative z-10 flex flex-col items-center justify-center text-center px-6">
          <div class="size-12 rounded-[15px] bg-white/[0.06] border border-white/10 flex items-center justify-center text-white/60 mb-3.5">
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

        <!-- Checking Spinner -->
        <div v-if="isChecking" class="absolute inset-0 z-20 flex items-center justify-center bg-black/50 backdrop-blur-[2px]">
          <div class="size-10 border-2 border-white/25 border-t-white rounded-full animate-spin" />
        </div>

        <!-- Bottom Floating Glass Control Dock (Shown when camera is active) -->
        <div
          v-if="cameraOn"
          class="absolute bottom-3.5 inset-x-3 z-20 flex items-center justify-center gap-2 pointer-events-none"
        >
          <div class="pointer-events-auto inline-flex items-center gap-1.5 p-1 rounded-full bg-black/60 backdrop-blur-xl border border-white/15 shadow-lg">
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
          class="absolute bottom-3 inset-x-0 text-center text-[11px] text-white/35 pointer-events-none"
        >
          {{ pick('USB & Bluetooth scanners active automatically', 'Scanner USB & Bluetooth aktif otomatis') }}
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
          <!-- Single Sleek Progress Strip -->
          <div class="flex flex-col gap-1.5">
            <div class="flex items-baseline justify-between gap-2">
              <div class="flex items-baseline gap-2 min-w-0">
                <span class="text-[20px] font-semibold leading-none tabular-nums tracking-[-0.02em]">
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
                <span v-if="venueCapEnabled" class="font-medium" :style="{ color: barColor }">
                  {{ pick('{n} open', '{n} kosong', { n: availableSpots }) }}
                </span>
                <span v-else-if="expectedCount > 0" class="font-medium" :class="isDark ? 'text-white/75' : 'text-[#1d1d1f]'">
                  {{ checkInPercent }}%
                </span>
                <span v-if="recentArrivals > 0" class="opacity-35">·</span>
                <span v-if="recentArrivals > 0" class="text-emerald-600 dark:text-emerald-400 font-medium">
                  +{{ recentArrivals }} <span class="hidden sm:inline font-normal opacity-75">{{ pick('15m', '15m') }}</span>
                </span>
              </div>
            </div>

            <div class="w-full h-[4px] rounded-full overflow-hidden" :class="isDark ? 'bg-white/[0.08]' : 'bg-black/[0.07]'">
              <div
                class="h-full rounded-full transition-all duration-500 ease-out"
                :style="{ width: `${venueCapEnabled ? capacityPercent : checkInPercent}%`, backgroundColor: venueCapEnabled ? barColor : '#0D72CB' }"
              />
            </div>
          </div>

          <!-- Clean Apple Segmented Switcher -->
          <div class="flex items-center justify-between gap-2">
            <div class="studio-segmented-track w-fit" :class="isDark ? 'is-dark' : ''">
              <button
                type="button"
                @click="activeTab = 'lookup'"
                class="studio-segmented-tab h-[28px] px-3 text-[12px] cursor-pointer"
                :class="[isDark ? 'is-dark' : '', activeTab === 'lookup' ? 'is-active' : '']"
              >
                {{ pick('Lookup', 'Cari Tamu') }}
              </button>
              <button
                v-if="queueEnabled"
                type="button"
                @click="activeTab = 'queue'"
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
                type="button"
                @click="activeTab = 'log'"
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
                :placeholder="pick('Search Name, Access ID, or WhatsApp…', 'Cari Nama, Access ID, atau WhatsApp…')"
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
                    >VIP</span>
                  </p>
                  <p class="text-[11.5px] leading-tight truncate mt-0.5" :class="mutedClass">
                    <span class="font-mono">···{{ codeTail(m.guest) }}</span>
                    <template v-if="phoneTail(m.guest)"> · WA ···{{ phoneTail(m.guest) }}</template>
                  </p>
                </div>
                <span class="shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-medium" :class="matchChipClass(m.guest)">
                  {{ matchChipLabel(m.guest) }}
                </span>
              </button>

              <div v-if="!candidates.length" class="flex-1 flex flex-col items-center justify-center text-center px-4 py-6">
                <p class="text-[13.5px] font-medium">{{ pick('No matching guest', 'Tamu tidak ditemukan') }}</p>
                <p class="text-[12px] mt-1 max-w-[280px]" :class="mutedClass">
                  {{ pick('No guest matches “{query}”. Try their full name, Access ID, or WhatsApp digits.', 'Tidak ada tamu yang cocok dengan “{query}”. Coba nama, Access ID, atau nomor WhatsApp.', { query }) }}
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
                    :class="isDark ? 'bg-emerald-500/18 text-emerald-300' : 'bg-emerald-50 text-emerald-700'"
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
                  {{ pick('Type a guest’s name, last 4 characters of their Access ID, or WhatsApp number.', 'Ketik nama tamu, 4 karakter terakhir Access ID, atau nomor WhatsApp.') }}
                </p>
              </div>
            </template>
          </div>

          <!-- Optional On-Screen Kiosk Keypad (Toggled via Keyboard button) -->
          <div v-if="showKeypad" class="shrink-0 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1 pt-1">
            <template v-for="(row, ri) in KEY_ROWS" :key="ri">
              <button
                v-for="(k, ki) in row"
                :key="k"
                type="button"
                @pointerdown.prevent="press(k)"
                class="col-span-2 h-[clamp(42px,6.8vh,56px)] rounded-[9px] text-[clamp(16px,2.8vh,22px)] font-medium font-mono cursor-pointer transition-colors"
                :class="[
                  ki === 0 ? KEY_ROW_START[ri] : '',
                  isDark ? 'bg-white/[0.08] hover:bg-white/15 text-white active:bg-white active:text-black' : 'bg-[#f2f2f7] hover:bg-black/[0.08] text-[#111111] active:bg-[#111111] active:text-white'
                ]"
              >{{ k }}</button>
              <button
                v-if="ri === KEY_ROWS.length - 1"
                type="button"
                @pointerdown.prevent="backspace"
                class="col-span-3 h-[clamp(42px,6.8vh,56px)] rounded-[9px] flex items-center justify-center cursor-pointer transition-colors"
                :class="isDark ? 'bg-white/[0.12] hover:bg-white/20 text-white active:bg-white active:text-black' : 'bg-black/[0.09] hover:bg-black/[0.14] text-[#111111] active:bg-[#111111] active:text-white'"
                :title="pick('Delete', 'Hapus')"
              ><Delete class="w-5 h-5" /></button>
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
                  ? (isDark ? 'bg-emerald-500/18 text-emerald-300 border-emerald-500/35' : 'bg-emerald-50 text-emerald-700 border-emerald-200')
                  : (isDark ? 'bg-white/[0.04] text-white/55 border-white/12' : 'bg-white text-[#6e6e73] border-black/10')"
              >
                <span class="size-1.5 rounded-full" :class="autoCallQueue ? 'bg-emerald-500' : 'bg-neutral-400'" />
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
              <span class="text-[11px] font-medium px-1 text-emerald-600 dark:text-emerald-400">
                {{ pick('Ready to Enter ({count})', 'Siap Masuk ({count})', { count: currentlyCalledGuests.length }) }}
              </span>
              <div
                v-for="guest in currentlyCalledGuests"
                :key="guest.id"
                class="w-full flex items-center justify-between gap-2 p-2.5 rounded-[12px] border-[0.5px]"
                :class="isDark ? 'border-emerald-500/30 bg-emerald-500/[0.08]' : 'border-emerald-200 bg-emerald-50/70'"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="size-7 rounded-[8px] bg-emerald-600 text-white font-mono font-medium text-[11.5px] flex items-center justify-center shrink-0">
                    #{{ getGuestQueueNumber(guest) }}
                  </span>
                  <div class="min-w-0">
                    <p class="text-[13px] font-medium truncate">
                      {{ guestName(guest) }}
                      <span v-if="getPartySize(guest) > 1" class="ml-1 text-[11px] font-mono opacity-65">({{ getPartySize(guest) }} pax)</span>
                    </p>
                    <p class="text-[11px] font-mono" :class="mutedClass">···{{ codeTail(guest) }}</p>
                  </div>
                </div>
                <button
                  type="button"
                  @click="openConfirm(guest)"
                  class="h-[28px] px-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11.5px] font-medium cursor-pointer shrink-0 transition-colors"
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
                :class="isGuestInside(guest)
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
                    <p class="text-[13px] font-medium truncate">
                      {{ guestName(guest) }}
                      <span v-if="getPartySize(guest) > 1" class="ml-1 text-[11px] font-mono opacity-65">({{ getPartySize(guest) }} pax)</span>
                    </p>
                    <p class="text-[11px] font-mono" :class="mutedClass">···{{ codeTail(guest) }}</p>
                  </div>
                </div>
                <span class="text-[11px] font-medium px-2.5 py-0.5 rounded-full shrink-0" :class="isGuestInside(guest) ? (isDark ? 'bg-white/10 text-white/60' : 'bg-black/[0.06] text-[#6e6e73]') : (isDark ? 'bg-white/10 text-white/85' : 'bg-black/[0.05] text-[#111111]')">
                  {{ isGuestInside(guest) ? pick('Inside', 'Masuk') : pick('Check In', 'Check-In') }}
                </span>
              </button>
              <p v-if="!upcomingQueueGuests.length" class="text-[12.5px] text-center py-8" :class="mutedClass">
                {{ pick('No guests waiting in line.', 'Belum ada tamu di antrean.') }}
              </p>
            </div>
          </div>
        </div>

        <!-- ============================================================== -->
        <!-- TAB 3: INLINE CHECKED-IN LOG (Camera stays visible alongside!) -->
        <!-- ============================================================== -->
        <div v-show="activeTab === 'log'" class="flex-1 min-h-0 p-3.5 flex flex-col gap-2.5 overflow-hidden">
          <div class="relative shrink-0">
            <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" :class="mutedClass" />
            <input
              v-model="logQuery"
              type="text"
              autocomplete="off"
              :placeholder="pick('Filter checked-in guests…', 'Cari tamu yang sudah check-in…')"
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
            class="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y-[0.5px] pr-0.5"
            :class="isDark ? 'divide-white/[0.07]' : 'divide-black/[0.06]'"
          >
            <div v-for="g in visibleLog" :key="g.id" class="flex items-center gap-3 py-2.5 px-1">
              <div
                class="size-8 rounded-full flex items-center justify-center text-[11px] font-medium shrink-0"
                :class="isDark ? 'bg-white/[0.09] text-white' : 'bg-[#f2f2f7] text-[#111111]'"
              >
                {{ initials(guestName(g)) }}
              </div>
              <div class="min-w-0 flex-1">
                <p class="text-[13.5px] font-medium leading-tight truncate flex items-center gap-1.5">
                  <span>{{ guestName(g) }}</span>
                  <span
                    v-if="isVip(g)"
                    class="shrink-0 px-1.5 py-[1px] rounded-[4px] text-[9.5px] font-semibold"
                    :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
                  >VIP</span>
                </p>
                <p class="text-[11.5px] leading-tight truncate mt-0.5" :class="mutedClass">
                  <span class="font-mono">···{{ codeTail(g) }}</span>
                  · {{ formatTime(g.checked_in_at) }}
                  <template v-if="g.checked_in_by"> · {{ g.checked_in_by }}</template>
                </p>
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
                v-else
                type="button"
                @click="armCancel(g.id)"
                class="h-[30px] px-2.5 rounded-full border-[0.5px] text-[11.5px] font-medium cursor-pointer inline-flex items-center gap-1 shrink-0 transition-colors"
                :class="isDark ? 'border-white/12 text-white/65 hover:text-white hover:bg-white/[0.08]' : 'border-black/10 text-[#6e6e73] hover:text-[#111111] hover:bg-black/[0.04]'"
              >
                <Undo2 class="w-3 h-3" />
                <span>{{ pick('Undo', 'Batal') }}</span>
              </button>
            </div>
            <p v-if="!visibleLog.length" class="py-10 text-[13px] text-center" :class="mutedClass">
              {{ logQuery ? pick('No matching guest in log.', 'Tidak ada tamu yang cocok.') : pick('No guests checked in yet.', 'Belum ada tamu yang check-in.') }}
            </p>
          </div>
        </div>
      </section>
    </div>

    <!-- ================================================================== -->
    <!-- CONFIRMATION OVERLAY (Clean Apple Sheet — Nobody Admitted Until OK) -->
    <!-- ================================================================== -->
    <Transition name="hud-result">
      <div
        v-if="pending"
        class="absolute inset-0 z-20 rounded-[20px] border-[0.5px] flex flex-col overflow-hidden backdrop-blur-2xl"
        :class="isDark ? 'bg-[#141416]/98 border-white/15 text-white' : 'bg-white/98 border-black/10 text-[#111111]'"
      >
        <div class="flex-1 min-h-0 flex flex-col items-center justify-center text-center px-6 sm:px-10 py-6 gap-2.5 overflow-y-auto">
          <div class="flex items-center gap-2">
            <span
              class="px-3 py-1 rounded-full text-[11px] font-medium uppercase tracking-[0.06em]"
              :class="mode === 'out'
                ? (isDark ? 'bg-amber-500/18 text-amber-300' : 'bg-amber-50 text-amber-700')
                : (isDark ? 'bg-white/[0.08] text-white/75' : 'bg-[#f2f2f7] text-[#6e6e73]')"
            >
              {{ mode === 'in' ? pick('Confirm Check-In', 'Konfirmasi Check-In') : pick('Confirm Check-Out', 'Konfirmasi Check-Out') }}
            </span>
            <span
              v-if="queueEnabled && pending.queue_number"
              class="px-2.5 py-1 rounded-full font-mono text-[11px] font-medium tabular-nums"
              :class="isDark ? 'bg-white/10 text-white' : 'bg-black/[0.06] text-[#111111]'"
            >
              #{{ pending.queue_number }}
            </span>
          </div>

          <p class="text-[clamp(26px,5.2vh,46px)] font-semibold leading-tight tracking-[-0.02em] max-w-full truncate">
            {{ guestName(pending) }}
          </p>

          <span
            v-if="isVip(pending)"
            class="px-3 py-0.5 rounded-full text-[12px] font-semibold"
            :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
          >VIP</span>

          <dl
            class="mt-3 grid grid-cols-2 gap-x-8 gap-y-3 text-left max-w-[560px] w-full p-4 rounded-[16px] border-[0.5px]"
            :class="isDark ? 'bg-white/[0.03] border-white/10' : 'bg-[#f5f5f7]/80 border-black/[0.07]'"
          >
            <div>
              <dt class="text-[10.5px] uppercase tracking-[0.05em]" :class="mutedClass">{{ pick('Access ID', 'Access ID') }}</dt>
              <dd class="text-[17px] font-semibold font-mono mt-0.5">···{{ codeTail(pending) }}</dd>
            </div>
            <div v-if="phoneTail(pending)">
              <dt class="text-[10.5px] uppercase tracking-[0.05em]" :class="mutedClass">WhatsApp</dt>
              <dd class="text-[17px] font-semibold font-mono mt-0.5">···{{ phoneTail(pending) }}</dd>
            </div>
            <div v-if="guestEmail(pending)">
              <dt class="text-[10.5px] uppercase tracking-[0.05em]" :class="mutedClass">Email</dt>
              <dd class="text-[14px] truncate mt-0.5">{{ maskEmail(guestEmail(pending)) }}</dd>
            </div>
            <div v-if="guestType(pending)">
              <dt class="text-[10.5px] uppercase tracking-[0.05em]" :class="mutedClass">{{ pick('Pass', 'Tiket') }}</dt>
              <dd class="text-[14px] mt-0.5">{{ guestType(pending) }}</dd>
            </div>
            <div v-if="pendingSessions" class="col-span-2">
              <dt class="text-[10.5px] uppercase tracking-[0.05em]" :class="mutedClass">{{ pick('Valid for', 'Berlaku untuk') }}</dt>
              <dd class="text-[14px] mt-0.5">{{ pendingSessions }}</dd>
            </div>
            <div v-for="extra in pendingExtraDetails" :key="extra.label">
              <dt class="text-[10.5px] uppercase tracking-[0.05em]" :class="mutedClass">{{ extra.label }}</dt>
              <dd class="text-[14px] truncate mt-0.5">{{ extra.value }}</dd>
            </div>
          </dl>

          <!-- Party Size Stepper (ONLY shown for Live Queue campaigns or multi-pax passes) -->
          <div
            v-if="showPartySizeStepper"
            class="mt-1 flex items-center justify-between px-4 py-3 rounded-[14px] border-[0.5px] max-w-[560px] w-full"
            :class="isDark ? 'bg-white/[0.04] border-white/10' : 'bg-[#f5f5f7] border-black/[0.07]'"
          >
            <div class="text-left">
              <p class="text-[11px] uppercase tracking-[0.05em] font-medium" :class="mutedClass">{{ pick('Party Size', 'Jumlah Tamu') }}</p>
              <p class="text-[12px]" :class="mutedClass">{{ pick('Primary guest plus companions', 'Tamu utama beserta pendamping') }}</p>
            </div>
            <div class="flex items-center gap-3">
              <button
                type="button"
                @click="pendingPartySize = Math.max(1, pendingPartySize - 1)"
                class="size-9 rounded-full border-[0.5px] text-[18px] font-medium flex items-center justify-center cursor-pointer transition-colors"
                :class="isDark ? 'bg-white/10 border-white/15 text-white hover:bg-white/20' : 'bg-white border-black/12 text-[#111111] hover:bg-black/5'"
              >−</button>
              <span class="text-[20px] font-semibold tabular-nums min-w-[28px] text-center font-mono">{{ pendingPartySize }}</span>
              <button
                type="button"
                @click="pendingPartySize = Math.min(10, pendingPartySize + 1)"
                class="size-9 rounded-full border-[0.5px] text-[18px] font-medium flex items-center justify-center cursor-pointer transition-colors"
                :class="isDark ? 'bg-white/10 border-white/15 text-white hover:bg-white/20' : 'bg-white border-black/12 text-[#111111] hover:bg-black/5'"
              >+</button>
            </div>
          </div>

          <p
            v-if="pendingProblem"
            class="mt-2 px-4 py-3 rounded-[12px] text-[13.5px] font-medium max-w-[560px] w-full"
            :class="pendingProblem.class"
          >
            {{ pendingProblem.text }}
          </p>
        </div>

        <div
          class="shrink-0 flex items-stretch gap-3 px-5 py-4 border-t-[0.5px]"
          :class="isDark ? 'border-white/10 bg-white/[0.02]' : 'border-black/[0.07] bg-[#fafafa]'"
        >
          <button
            type="button"
            @click="cancelConfirm"
            class="flex-1 h-[54px] rounded-full border-[0.5px] text-[15px] font-medium cursor-pointer transition-colors apple-press"
            :class="isDark ? 'border-white/18 text-white/80 hover:bg-white/10' : 'border-black/15 bg-white text-[#3f3f46] hover:bg-black/5'"
          >
            {{ pick('Cancel', 'Batal') }}
          </button>
          <button
            type="button"
            :disabled="Boolean(pendingProblem) || isChecking"
            @click="confirmPending"
            class="flex-[1.6] h-[54px] rounded-full text-[16px] font-medium cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors apple-press"
            :class="isDark ? 'bg-white text-[#111111] hover:bg-neutral-200' : 'bg-[#111111] text-white hover:bg-neutral-800'"
          >
            <component :is="mode === 'in' ? LogIn : LogOut" class="w-5 h-5" />
            <span>
              {{
                mode === 'in'
                  ? (venueCapEnabled && insideCount + pendingPartySize > maxCapacity
                    ? pick('Room Full (Blocked)', 'Ruangan Penuh (Ditolak)')
                    : (pendingPartySize > 1
                      ? pick('Check In ({count} Guests)', 'Check-In ({count} Orang)', { count: pendingPartySize })
                      : pick('Confirm Check-In', 'Konfirmasi Check-In')))
                  : pick('Confirm Check-Out', 'Konfirmasi Check-Out')
              }}
            </span>
          </button>
        </div>
      </div>
    </Transition>

    <!-- ================================================================== -->
    <!-- RESULT OVERLAY (Unmistakable Full-Screen Feedback, Tap to Dismiss) -->
    <!-- ================================================================== -->
    <Transition name="hud-result">
      <div
        v-if="result"
        class="absolute inset-0 z-30 rounded-[20px] flex flex-col items-center justify-center text-center px-8 cursor-pointer select-none overflow-hidden"
        :class="[
          resultTheme.bg,
          isSuccessResult ? '' : 'animate-apple-shake'
        ]"
        @click="dismissResult"
      >
        <div v-if="isSuccessResult" class="absolute size-44 rounded-full border border-white/20 apple-shockwave pointer-events-none" />
        <div v-if="isSuccessResult" class="absolute size-64 rounded-full border border-white/10 apple-shockwave pointer-events-none" style="animation-delay: 180ms;" />

        <div class="relative size-22 rounded-full flex items-center justify-center mb-4 apple-faceid-burst" :class="resultTheme.iconWrap">
          <component :is="resultTheme.icon" class="w-11 h-11" />
        </div>
        <p class="text-[13px] uppercase tracking-[0.08em] font-medium opacity-80">{{ resultTheme.kicker }}</p>
        <p class="text-[clamp(28px,5.5vh,52px)] font-semibold leading-tight tracking-[-0.02em] mt-2 max-w-full truncate">
          {{ result.name || resultTheme.title }}
        </p>
        <p v-if="result.vip" class="mt-2 px-3 py-0.5 rounded-full bg-white text-[#111111] text-[13px] font-semibold animate-apple-scale">VIP</p>
        <p class="text-[16px] opacity-90 mt-3">{{ result.detail }}</p>
        <p v-if="result.tail" class="text-[13.5px] opacity-70 mt-1 font-mono">ID ···{{ result.tail }}</p>
        <div class="absolute bottom-0 left-0 h-[4px] bg-white/75 hud-countdown" :style="{ animationDuration: `${result.hold}ms` }" />
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue';
import {
  LogIn, LogOut, Volume2, VolumeX, Maximize2, Minimize2, ScanLine, Camera, VideoOff, SwitchCamera, Flashlight,
  CircleCheck, TriangleAlert, OctagonX, DoorOpen, Undo2, X, Delete, Hourglass, Search, Keyboard,
  RefreshCw, BellRing
} from 'lucide-vue-next';
import type { EventConfig } from '../../types/editor.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import {
  type Submission, type CheckInResult, checkInCode, patchSubmission, guestName, guestType, guestEmail, accessId, initials,
  formatTime, formatValue, normalizeStatus, findGuestsByShortCode, codeTail, phoneTail, maskEmail,
  totalInsideGuests, isGuestInside, fetchQueueSettings, callNextQueue, callBatchQueue,
  getTodayDateStrings, extractSubmissionDate, isSubmissionForToday
} from './hubUtils.ts';

const props = defineProps<{
  rows: Submission[];
  pageIds: string[] | null;
  operator: string;
  eventConfig?: EventConfig;
  standalone?: boolean;
  assignedMode?: 'in' | 'out' | 'both';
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

const HOLD_OK_MS = 1400;
const HOLD_PROBLEM_MS = 3200;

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

const activeTab = ref<'lookup' | 'queue' | 'log'>('lookup');
const mode = ref<'in' | 'out'>('in');
const codeInput = ref('');
const isChecking = ref(false);
const soundOn = ref(true);
const isFullscreen = ref(false);
// Always active by default so tablets at the door never pop up the OS keyboard and crush the viewport.
const showKeypad = ref(true);

/* ---------- Station Mode (Strictly locked to staff assignment) ---------- */
const isSyncingLog = ref(false);

const stationModeLabel = computed(() => {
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

async function loadCapacitySettings() {
  const pageId = props.pageIds?.[0];
  if (!pageId) return;
  try {
    const s = await fetchQueueSettings(pageId);
    // Read the true Rules switches (`rules.queue.enabled` and `rules.door.venueCapEnabled`),
    // never legacy top-level defaults (which always carried enabled:true / maxCapacity:50).
    const rulesQueueOn = s?.rules?.queue?.enabled;
    const rulesVenueCapOn = s?.rules?.door?.venueCapEnabled;
    queueEnabled.value = rulesQueueOn !== undefined ? Boolean(rulesQueueOn) : false;
    venueCapEnabled.value = rulesVenueCapOn !== undefined ? Boolean(rulesVenueCapOn) : false;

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

const currentlyCalledGuests = computed(() => {
  if (!activeRows.value) return [];
  return activeRows.value
    .filter(r => {
      const q = getGuestQueueNumber(r);
      const isInside = isGuestInside(r);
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
      const isInside = isGuestInside(r);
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
interface ScanResult { kind: ScanKind; name: string; detail: string; vip: boolean; tail: string; hold: number }
const result = ref<ScanResult | null>(null);
const isSuccessResult = computed(() => result.value?.kind === 'admitted' || result.value?.kind === 'checked_out');
const pending = ref<Submission | null>(null);

/* ---------- Live Progress Metrics ---------- */
const expectedCount = computed(() => activeRows.value.filter(r => !['declined', 'waitlisted', 'pending'].includes(normalizeStatus(r.status))).length);
const insideCount = computed(() => totalInsideGuests(activeRows.value));
const capacityPercent = computed(() => Math.min(100, Math.round((insideCount.value / Math.max(1, maxCapacity.value)) * 100)));
const checkInPercent = computed(() => expectedCount.value > 0 ? Math.min(100, Math.round((insideCount.value / expectedCount.value) * 100)) : 0);
const barColor = computed(() => capacityPercent.value >= 100 ? '#c92a2a' : capacityPercent.value >= 80 ? '#b45309' : '#0D72CB');

const recentArrivals = computed(() => {
  const cutoff = Date.now() - 15 * 60 * 1000;
  return activeRows.value.filter(r => isGuestInside(r) && r.checked_in_at && new Date(r.checked_in_at).getTime() >= cutoff).length;
});

const isVip = (g: Submission) => guestType(g).toLowerCase() === 'vip';

/* ---------- Universal Lookup ---------- */
const query = computed(() => codeInput.value.trim());
const candidates = computed(() => findGuestsByShortCode(activeRows.value, query.value, 14));

function matchChipLabel(g: Submission): string {
  const status = normalizeStatus(g.status);
  if (status === 'pending') return pick('Pending', 'Menunggu');
  if (status === 'waitlisted') return pick('Waitlisted', 'Antrean');
  if (status === 'declined') return pick('Declined', 'Ditolak');
  if (isGuestInside(g)) return pick('In {time}', 'Masuk {time}', { time: formatTime(g.checked_in_at) });
  return pick('Ready', 'Siap');
}

function matchChipClass(g: Submission): string {
  const status = normalizeStatus(g.status);
  if (status === 'pending' || status === 'waitlisted' || status === 'declined') {
    return isDark.value ? 'bg-rose-500/18 text-rose-300' : 'bg-rose-50 text-rose-700';
  }
  if (isGuestInside(g)) {
    return isDark.value ? 'bg-amber-500/18 text-amber-300' : 'bg-amber-50 text-amber-700';
  }
  return isDark.value ? 'bg-emerald-500/18 text-emerald-300' : 'bg-emerald-50 text-emerald-700';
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
  const typed = query.value.replace(/[^A-Za-z0-9]/g, '');
  if (typed.length >= 4 && list.length === 1 && list[0].via !== 'name') openConfirm(list[0].guest);
});

function openConfirm(guest: Submission) {
  if (isDailyOrMultiday.value && !isSubmissionForToday(guest)) {
    const passDate = extractSubmissionDate(guest) || pick('another date', 'tanggal lain');
    showResult({
      kind: 'wrong_date',
      name: guestName(guest),
      detail: pick('Pass is valid for {passDate}, not today ({today}).', 'Tiket berlaku untuk {passDate}, bukan hari ini ({today}).', { passDate, today: todayDisplay.value }),
      vip: isVip(guest),
      tail: codeTail(guest),
      hold: HOLD_PROBLEM_MS
    });
    return;
  }
  pending.value = guest;
  pendingPartySize.value = Number(guest.party_size) || 1;
}

function cancelConfirm() {
  pending.value = null;
  codeInput.value = '';
  nextTick(() => inputRef.value?.focus());
}

/** Only show Party Size stepper on Live Queue campaigns or when the guest explicitly has >1 pax. */
const showPartySizeStepper = computed(() =>
  Boolean(pending.value) && mode.value === 'in' && (queueEnabled.value || Number(pending.value?.party_size) > 1)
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
  const inside = isGuestInside(g);
  if (mode.value === 'in') {
    if (inside) {
      return {
        text: g.checked_in_by
          ? pick('Already checked in at {time} (by {by}).', 'Sudah check-in pukul {time} (oleh {by}).', { time: formatTime(g.checked_in_at), by: g.checked_in_by })
          : pick('Already checked in at {time}.', 'Sudah check-in pukul {time}.', { time: formatTime(g.checked_in_at) }),
        class: isDark.value ? 'bg-amber-500/15 text-amber-300 border border-amber-500/25' : 'bg-amber-50 text-amber-800 border border-amber-200'
      };
    }
    // Enforce room capacity ONLY when "Max people inside at once" (`venueCapEnabled`) is enabled in Rules!
    if (venueCapEnabled.value && insideCount.value + pendingPartySize.value > maxCapacity.value) {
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
  if (mode.value === 'out' && !inside) {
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

const SCANNER_SYSTEM_KEYS = new Set([
  'fullname', 'name', 'email', 'whatsapp', 'phone', 'mobile', 'hp',
  'access valid for', 'selected_sessions', 'sessions', 'book your spot',
  'spot / session', 'event_date', 'eventdate', 'event_iso_date',
  'guest type', 'queue_number', 'party_size', 'verification_token',
  'passcode', 'access_passcode', 'submittedat'
]);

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

function confirmPending() {
  const g = pending.value;
  if (!g || pendingProblem.value || isChecking.value) return;
  const pSize = showPartySizeStepper.value ? pendingPartySize.value : 1;
  pending.value = null;
  void submitCode(accessId(g), pSize);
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

/* ---------- Result Theming ---------- */
const resultTheme = computed(() => {
  switch (result.value?.kind) {
    case 'admitted':
      return { bg: 'bg-moss-600 text-white', iconWrap: 'bg-white text-moss-600', icon: CircleCheck, kicker: pick('Access Granted', 'Akses Diterima'), title: pick('Welcome In', 'Silakan Masuk') };
    case 'checked_out':
      return { bg: 'bg-neutral-800 text-white', iconWrap: 'bg-white text-black', icon: DoorOpen, kicker: pick('Checked Out', 'Sudah Check-Out'), title: pick('See You Again', 'Sampai Jumpa') };
    case 'already':
      return { bg: 'bg-bronze-700 text-white', iconWrap: 'bg-white text-bronze-700', icon: TriangleAlert, kicker: pick('Already Checked In', 'Sudah Check-In'), title: pick('Pass Already Used', 'Tiket Sudah Dipakai') };
    case 'capacity_exceeded':
      return { bg: 'bg-oxblood-800 text-white', iconWrap: 'bg-white text-oxblood-800', icon: TriangleAlert, kicker: pick('Room Full', 'Ruangan Penuh'), title: pick('Entry Blocked', 'Masuk Ditolak') };
    case 'wrong_date':
      return { bg: 'bg-oxblood-800 text-white', iconWrap: 'bg-white text-oxblood-800', icon: TriangleAlert, kicker: pick('Wrong Day', 'Salah Hari'), title: pick('Not Valid Today', 'Tidak Berlaku Hari Ini') };
    case 'pending':
      return { bg: 'bg-oxblood-700 text-white', iconWrap: 'bg-white text-oxblood-700', icon: Hourglass, kicker: pick('Not Approved', 'Belum Disetujui'), title: pick('Pending Review', 'Menunggu Review') };
    case 'waitlisted':
      return { bg: 'bg-oxblood-700 text-white', iconWrap: 'bg-white text-oxblood-700', icon: Hourglass, kicker: pick('Not Admitted', 'Belum Bisa Masuk'), title: pick('On the Waitlist', 'Daftar Tunggu') };
    case 'declined':
      return { bg: 'bg-oxblood-700 text-white', iconWrap: 'bg-white text-oxblood-700', icon: OctagonX, kicker: pick('Not Admitted', 'Tidak Dapat Masuk'), title: pick('Declined', 'Ditolak') };
    default:
      return { bg: 'bg-oxblood-700 text-white', iconWrap: 'bg-white text-oxblood-700', icon: OctagonX, kicker: pick('Access Denied', 'Akses Ditolak'), title: pick('Invalid Pass', 'Tiket Tidak Valid') };
  }
});

const frameColor = computed(() => {
  switch (result.value?.kind) {
    case 'admitted': return 'border-emerald-300';
    case 'already': return 'border-amber-300';
    case 'capacity_exceeded':
    case 'wrong_date':
    case 'invalid':
    case 'pending':
    case 'waitlisted':
    case 'declined':
    case 'error': return 'border-rose-300';
    default: return 'border-white/75';
  }
});

/* ---------- Core Scan Flow ---------- */
let resultTimer: ReturnType<typeof setTimeout> | null = null;
let lastScannedCode = '';
let lastScannedAt = 0;

async function submitCode(raw: string, partySize: number = 1) {
  const code = raw.trim();
  if (!code || isChecking.value) return;
  if (code === lastScannedCode && Date.now() - lastScannedAt < 3500) return;
  lastScannedCode = code;
  lastScannedAt = Date.now();

  const matchedInAll = (props.rows || []).find(r =>
    (r.ticket_code && r.ticket_code.toLowerCase() === code.toLowerCase()) ||
    (r.id && r.id.toLowerCase() === code.toLowerCase())
  );
  if (matchedInAll && isDailyOrMultiday.value && !isSubmissionForToday(matchedInAll)) {
    const passDate = extractSubmissionDate(matchedInAll) || pick('another date', 'tanggal lain');
    showResult({
      kind: 'wrong_date',
      name: guestName(matchedInAll),
      detail: pick('Pass is valid for {passDate}, not today ({today}).', 'Tiket berlaku untuk {passDate}, bukan hari ini ({today}).', { passDate, today: todayDisplay.value }),
      vip: isVip(matchedInAll),
      tail: codeTail(matchedInAll),
      hold: HOLD_PROBLEM_MS
    });
    return;
  }

  isChecking.value = true;
  codeInput.value = '';
  try {
    const res = await checkInCode(code, props.pageIds, mode.value, effectiveOperator.value, partySize);
    const guest = res.data || null;
    if (guest) emit('updated', [guest]);
    emit('refresh');
    const kind = res.result as ScanKind;
    let detail = '';
    if (kind === 'admitted') {
      const partyCount = guest?.party_size && Number(guest.party_size) > 1 ? Number(guest.party_size) : 0;
      detail = partyCount
        ? pick('Checked in at {time} ({count} guests)', 'Check-in pukul {time} ({count} orang)', { time: formatTime(guest?.checked_in_at), count: partyCount })
        : pick('Checked in at {time}', 'Check-in pukul {time}', { time: formatTime(guest?.checked_in_at) });

      const serverCalled = Number(res.currentCalledNumber);
      const qNum = guest ? getGuestQueueNumber(guest) : 0;
      const nextCalled = serverCalled > 0 ? serverCalled : (qNum > 0 ? Math.max(currentCalledNumber.value, qNum) : currentCalledNumber.value);
      if (nextCalled > currentCalledNumber.value) {
        currentCalledNumber.value = nextCalled;
      }
    } else if (kind === 'capacity_exceeded') detail = res.error || pick('Room is full. Entry is currently blocked.', 'Ruangan penuh. Akses masuk sementara ditahan.');
    else if (kind === 'wrong_date') detail = res.error || pick('Pass is not valid for today ({today}).', 'Tiket tidak berlaku untuk hari ini ({today}).', { today: todayDisplay.value });
    else if (kind === 'already') {
      detail = guest?.checked_in_by
        ? pick('First check-in at {time} · by {by}', 'Check-in pertama pukul {time} · oleh {by}', { time: formatTime(guest?.checked_in_at), by: guest.checked_in_by })
        : pick('First check-in at {time}', 'Check-in pertama pukul {time}', { time: formatTime(guest?.checked_in_at) });
    } else if (kind === 'checked_out') {
      detail = pick('Guest has checked out', 'Tamu sudah check-out');
      if (autoCallQueue.value && queueEnabled.value) {
        void triggerBatchCall();
      }
    } else if (kind === 'pending') detail = pick('Pending review: this registration has not been approved yet.', 'Menunggu review: pendaftaran ini belum disetujui.');
    else if (kind === 'waitlisted') detail = pick('No spot yet. Please direct guest to the event team.', 'Belum dapat slot. Arahkan tamu ke tim event.');
    else if (kind === 'declined') detail = pick('This registration was declined.', 'Pendaftaran ini ditolak.');
    else detail = res.error || pick('No pass matches this Access ID.', 'Tidak ada tiket dengan Access ID ini.');

    showResult({
      kind,
      name: guest ? guestName(guest) : '',
      detail,
      vip: Boolean(guest && isVip(guest)),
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
  result.value = r;
  feedback(r.kind);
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

const loggedIn = computed(() =>
  activeRows.value
    .filter(r => isGuestInside(r) && !r.duplicate_of)
    .sort((a, b) => new Date(b.checked_in_at!).getTime() - new Date(a.checked_in_at!).getTime())
);

const recentCheckedIn = computed(() => loggedIn.value.slice(0, 4));

const visibleLog = computed(() => {
  const q = logQuery.value.trim().toLowerCase();
  if (!q) return loggedIn.value;
  const digits = q.replace(/\D/g, '');
  return loggedIn.value.filter(g =>
    guestName(g).toLowerCase().includes(q) ||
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
    const scale = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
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
    emit('toast', pick('Camera permission denied or unavailable on this device.', 'Izin kamera ditolak atau kamera tidak tersedia di perangkat ini.'));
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

function scanLoop() {
  scanRaf = requestAnimationFrame(async () => {
    if (!cameraOn.value) return;
    const now = performance.now();
    // Pause decoding whenever checking, showing result, OR reviewing confirmation modal (`pending`).
    if (decodeFrame && videoRef.value && videoRef.value.readyState >= 2 && !isChecking.value && !result.value && !pending.value && now - lastDetectAt > 220) {
      lastDetectAt = now;
      try {
        const value = await decodeFrame(videoRef.value);
        if (value) submitCode(extractCode(value));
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
    if (pending.value) cancelConfirm();
    else if (result.value) dismissResult();
  } else if (e.key === 'Enter' && pending.value && document.activeElement !== inputRef.value) {
    confirmPending();
  }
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
    void loadCapacitySettings();
  }, 3000);
  document.addEventListener('fullscreenchange', onFullscreenChange);
  document.addEventListener('keydown', onKeydown);
  nextTick(() => inputRef.value?.focus());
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
  left: 4%;
  right: 4%;
  height: 2px;
  border-radius: 2px;
  background: linear-gradient(90deg, transparent 0%, rgba(52, 211, 153, 0.28) 20%, rgba(255, 255, 255, 0.95) 50%, rgba(52, 211, 153, 0.28) 80%, transparent 100%);
  box-shadow: 0 0 18px 3px rgba(52, 211, 153, 0.5), 0 0 4px 1px rgba(255, 255, 255, 0.85);
  animation: hud-sweep 2.2s cubic-bezier(0.45, 0, 0.55, 1) infinite;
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

.hud-result-enter-active { transition: opacity 0.14s ease, transform 0.22s cubic-bezier(0.2, 0.9, 0.3, 1.2); }
.hud-result-leave-active { transition: opacity 0.16s ease; }
.hud-result-enter-from { opacity: 0; transform: scale(1.02); }
.hud-result-leave-to { opacity: 0; }
</style>
