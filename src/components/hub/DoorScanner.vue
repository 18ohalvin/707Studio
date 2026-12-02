<template>
  <!--
    One screen, no scrolling, for a 10" tablet held landscape at the door.
    SCAN: camera left; right, the counts, the lookup (last 4 of the Access ID or the
    WhatsApp number), matches and a big on-screen keypad. A complete code opens a
    full-screen confirmation with the guest's details; nobody is admitted until the
    door confirms it is the right person.
    LOG: everyone checked in, newest first, each with a way to cancel a wrong admit.
  -->
  <div
    ref="rootRef"
    class="relative h-full w-full min-h-0 font-sans tracking-normal touch-manipulation select-none"
  >
    <!-- ============ SCAN ============ -->
    <div
      v-show="view === 'scan'"
      class="h-full w-full min-h-0 grid gap-3 landscape:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] portrait:grid-rows-[minmax(0,0.75fr)_minmax(0,1.25fr)]"
    >
      <!-- Camera panel -->
      <section class="min-h-0 rounded-[16px] bg-editor-bg text-white border border-editor-border overflow-hidden flex flex-col">
        <div class="flex items-center justify-between gap-2 px-3.5 h-[48px] shrink-0 border-b border-white/10 bg-[#0c0d0e]">
          <!-- Station Role Badge (Read-only, based on staff assignment) -->
          <div class="flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-white/[0.08] text-[11px] font-medium text-white/90">
            <component :is="mode === 'out' ? LogOut : LogIn" class="w-3.5 h-3.5" :class="mode === 'out' ? 'text-amber-400' : 'text-moss-400'" />
            <span>{{ stationModeLabel }}</span>
          </div>

          <div class="flex items-center gap-1">
            <button type="button" @click="soundOn = !soundOn" class="size-[36px] rounded-[8px] hover:bg-white/10 active:bg-white/15 flex items-center justify-center cursor-pointer text-white/70 hover:text-white transition-colors" :title="soundOn ? pick('Mute scan sounds', 'Matikan suara scan') : pick('Enable scan sounds', 'Nyalakan suara scan')">
              <Volume2 v-if="soundOn" class="w-4 h-4" />
              <VolumeX v-else class="w-4 h-4" />
            </button>
            <button type="button" @click="toggleFullscreen" class="size-[36px] rounded-[8px] hover:bg-white/10 active:bg-white/15 flex items-center justify-center cursor-pointer text-white/70 hover:text-white transition-colors" :title="isFullscreen ? pick('Exit fullscreen', 'Keluar layar penuh') : pick('Fullscreen mode', 'Layar penuh')">
              <Minimize2 v-if="isFullscreen" class="w-4 h-4" />
              <Maximize2 v-else class="w-4 h-4" />
            </button>
          </div>
        </div>

        <div class="relative flex-1 min-h-0 bg-[#0c0d0e] overflow-hidden flex flex-col justify-center items-center">
          <video v-show="cameraOn" ref="videoRef" class="absolute inset-0 size-full object-cover" playsinline muted />
          <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,0.5)_100%)] pointer-events-none" />

          <!-- Minimal reticle frame -->
          <div class="absolute inset-[16%] pointer-events-none transition-opacity duration-300" :class="cameraOn ? 'opacity-100' : 'opacity-35'">
            <span class="hud-corner top-0 left-0 border-t-2 border-l-2 rounded-tl-[10px]" :class="frameColor" />
            <span class="hud-corner top-0 right-0 border-t-2 border-r-2 rounded-tr-[10px]" :class="frameColor" />
            <span class="hud-corner bottom-0 left-0 border-b-2 border-l-2 rounded-bl-[10px]" :class="frameColor" />
            <span class="hud-corner bottom-0 right-0 border-b-2 border-r-2 rounded-br-[10px]" :class="frameColor" />
            <div v-if="cameraOn && !result && !isChecking" class="hud-scanline" />
          </div>

          <!-- Empty / Camera Off Placeholder: Simple & focused -->
          <div v-if="!cameraOn" class="relative z-10 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
            <div class="size-12 rounded-[14px] bg-white/[0.04] border border-white/10 flex items-center justify-center text-white/40 mb-3">
              <ScanLine class="w-6 h-6" />
            </div>
            <p class="text-[15px] text-white/90 font-medium font-sans">{{ pick('Ready to Scan', 'Siap Scan') }}</p>
            <p class="text-[12px] text-white/40 mt-1 max-w-[260px] font-sans">{{ pick('Point QR pass at camera, use a handheld scanner, or type the Access ID.', 'Arahkan tiket QR ke kamera, pakai scanner genggam, atau ketik Access ID.') }}</p>
          </div>

          <!-- Checking spinner -->
          <div v-if="isChecking" class="absolute inset-0 z-20 flex items-center justify-center bg-black/50">
            <div class="size-10 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          </div>

          <!-- Live camera badge (only when cameraOn is true) -->
          <div v-if="cameraOn" class="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xs border border-white/15 text-[11px] text-white/80 pointer-events-none animate-apple-pop">
            <span class="size-1.5 rounded-full bg-moss-400 animate-pulse" />
            <span>{{ pick('Camera Live', 'Kamera Aktif') }}</span>
          </div>
        </div>

        <div class="flex items-center justify-between gap-3 px-3.5 h-[52px] shrink-0 border-t border-white/10 bg-[#0c0d0e]">
          <button
            type="button"
            @click="cameraOn ? stopCamera() : startCamera()"
            class="h-[36px] px-3.5 rounded-[8px] border border-white/15 hover:bg-white/10 text-[12.5px] font-medium flex items-center gap-2 cursor-pointer active:bg-white/15 transition-colors"
          >
            <Camera class="w-4 h-4" />
            <span>{{ cameraOn ? pick('Stop Camera', 'Matikan Kamera') : pick('Scan QR Pass', 'Scan Tiket QR') }}</span>
          </button>
          <span class="text-[11.5px] text-white/40 text-right">{{ pick('USB & Bluetooth scanners ready', 'Scanner USB & Bluetooth siap pakai') }}</span>
        </div>
      </section>

      <!-- Counts, lookup, matches, keypad -->
      <section class="min-h-0 flex flex-col gap-2">
        <!-- 707 UI Horizontal Progress Bar & Live Capacity (shown when queueEnabled) -->
        <div v-if="queueEnabled" class="shrink-0 flex flex-col gap-1.5 px-1 pt-0.5">
          <div class="flex items-center justify-between text-[11px] uppercase tracking-normal font-medium" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">
            <span class="flex items-center gap-1.5">
              <span class="size-2 rounded-full transition-colors duration-300" :style="{ backgroundColor: barColor }" />
              {{ pick('Live Capacity', 'Kapasitas Ruangan') }}
            </span>
            <span class="tabular-nums font-mono text-[13px] font-medium" :class="isDark ? 'text-white' : 'text-black'">
              <span class="apple-counter-ticker">{{ insideCount }}</span> <span :class="isDark ? 'text-neutral-400' : 'text-neutral-400'" class="font-normal">/ {{ maxCapacity }}</span>
              <span class="ml-1.5 text-[11px] font-normal" :style="{ color: barColor }">({{ capacityPercent }}%)</span>
            </span>
          </div>
          <!-- 3px Left-to-Right Progress Bar with 707 direction colors -->
          <div class="w-full h-[4px] rounded-full overflow-hidden" :class="isDark ? 'bg-white/10' : 'bg-black/[0.08]'">
            <div
              class="h-full rounded-full transition-all duration-500 ease-out"
              :style="{ width: `${capacityPercent}%`, backgroundColor: barColor }"
            />
          </div>
        </div>

        <!-- Counts: small, one line, nothing else -->
        <div class="shrink-0 flex items-baseline justify-between gap-4 px-1 h-[26px]">
          <p v-for="stat in stats" :key="stat.label" class="flex items-baseline gap-1.5 min-w-0">
            <span class="text-[10.5px] uppercase tracking-normal whitespace-nowrap" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ stat.label }}</span>
            <span class="text-[16px] leading-none font-medium tabular-nums" :class="stat.muted ? 'text-neutral-400' : (isDark ? 'text-white' : 'text-black')">{{ stat.value }}</span>
          </p>
        </div>

        <div
          class="flex-1 min-h-0 rounded-[16px] border p-3 flex flex-col gap-2.5"
          :class="isDark ? 'border-white/10 bg-[#141414] text-white' : 'border-black/10 bg-white text-black'"
        >
          <form class="flex items-stretch gap-2 shrink-0" @submit.prevent="onEnter">
            <div class="relative flex-1">
              <KeyRound class="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
              <input
                id="scanner-access-input"
                ref="inputRef"
                v-model="codeInput"
                type="text"
                :inputmode="systemKeyboard ? 'text' : 'none'"
                autocomplete="off"
                autocapitalize="characters"
                spellcheck="false"
                :placeholder="pick('Access ID or WhatsApp (e.g. 9M4 or phone)', 'Access ID atau WhatsApp (mis. 9M4 atau no. HP)')"
                class="w-full h-[52px] pl-11 pr-11 rounded-[12px] border text-[24px] font-medium font-mono tracking-normal uppercase placeholder:text-[14px] placeholder:tracking-normal placeholder:font-normal placeholder:normal-case outline-none transition-colors"
                :class="isDark ? 'bg-white/[0.06] border-white/15 text-white placeholder:text-neutral-500 focus:border-white focus:bg-white/[0.1]' : 'bg-black/[0.04] border-black/15 text-black placeholder:text-neutral-400 focus:border-black focus:bg-white'"
              />
              <button
                v-if="codeInput"
                type="button"
                @pointerdown.prevent="clearInput"
                class="absolute right-2 top-1/2 -translate-y-1/2 size-[36px] rounded-[9px] flex items-center justify-center cursor-pointer transition-colors"
                :class="isDark ? 'active:bg-white/15 text-neutral-400 hover:text-white' : 'active:bg-black/10 text-neutral-500'"
                :title="pick('Clear', 'Hapus')"
              >
                <X class="w-5 h-5" />
              </button>
            </div>
            <button
              type="button"
              @click="view = 'log'"
              class="h-[52px] px-4 rounded-[12px] border text-[15px] font-medium flex items-center gap-2.5 cursor-pointer transition-colors shrink-0"
              :class="isDark ? 'border-white/15 bg-white/5 text-white hover:bg-white/10 active:bg-white/15' : 'border-black/15 bg-white text-black active:bg-black/10'"
              :title="pick('View who is inside or undo a check-in', 'Lihat tamu di dalam atau batalkan check-in')"
            >
              <ListChecks class="w-5 h-5" />
              {{ pick('Log', 'Riwayat') }}
              <span class="tabular-nums text-[12px] px-1.5 py-0.5 rounded-full" :class="isDark ? 'bg-white/15 text-white' : 'bg-black/10 text-black'">{{ insideCount }}</span>
            </button>
          </form>

          <!-- Matches -->
          <div class="flex-1 min-h-0 overflow-hidden flex flex-col gap-1.5">
            <template v-if="query.length >= 3">
              <button
                v-for="m in candidates"
                :key="m.guest.id"
                type="button"
                @click="openConfirm(m.guest)"
                class="shrink-0 w-full flex items-center gap-3 px-3 h-[clamp(46px,7.4vh,60px)] rounded-[12px] border text-left cursor-pointer transition-colors"
                :class="isDark ? 'border-white/10 bg-white/[0.04] hover:bg-white/[0.08] active:bg-white/15' : 'border-black/10 bg-white active:bg-black/10'"
              >
                <div class="size-9 rounded-full flex items-center justify-center text-[12px] font-medium shrink-0" :class="isDark ? 'bg-white/10 border border-white/10 text-white' : 'bg-neutral-100 border border-black/5 text-black'">{{ initials(guestName(m.guest)) }}</div>
                <div class="min-w-0 flex-1">
                  <p class="text-[16px] font-medium leading-tight truncate flex items-center gap-2" :class="isDark ? 'text-white' : 'text-black'">
                    {{ guestName(m.guest) }}
                    <span v-if="isVip(m.guest)" class="shrink-0 px-1.5 py-0.5 rounded-[5px] text-[10px] font-medium tracking-normal" :class="isDark ? 'bg-white text-black' : 'bg-black text-white'">VIP</span>
                  </p>
                  <p class="text-[12.5px] leading-tight truncate" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">
                    <span :class="m.via === 'code' ? (isDark ? 'text-white font-medium' : 'text-black font-medium') : ''">ID ···<span class="font-mono">{{ codeTail(m.guest) }}</span></span>
                    <template v-if="phoneTail(m.guest)"> · <span :class="m.via === 'phone' ? (isDark ? 'text-white font-medium' : 'text-black font-medium') : ''">WA ···{{ phoneTail(m.guest) }}</span></template>
                  </p>
                </div>
                <span class="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-medium border" :class="matchChipClass(m.guest)">{{ matchChipLabel(m.guest) }}</span>
              </button>
              <p v-if="!candidates.length" class="text-[14px] text-neutral-500 px-1 pt-1">{{ pick('No guest ends with “{query}”. Check the characters or try their WhatsApp number.', 'Tidak ada tamu berakhiran “{query}”. Cek lagi kodenya atau coba nomor WhatsApp.', { query }) }}</p>
              <p v-else-if="candidates.length > 1" class="text-[12.5px] text-neutral-500 px-1">{{ pick('{count} guests share this ending. Tap the right one, or keep typing.', '{count} tamu punya akhiran sama. Pilih yang sesuai atau ketik lagi.', { count: candidates.length }) }}</p>
            </template>
            <div v-else-if="queueEnabled" class="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
              <!-- Multi-person Auto-Batch & Serving Dispatch Header -->
              <div
                class="p-2 sm:p-2.5 rounded-[12px] border flex flex-col gap-2 shrink-0"
                :class="isDark ? 'bg-white/[0.04] border-white/10' : 'bg-black/[0.03] border-black/5'"
              >
                <div class="flex items-center justify-between gap-2">
                  <!-- Left: Serving #XX with quick -1 / +1 step -->
                  <div class="flex items-center gap-2">
                    <Volume2 class="w-3.5 h-3.5 shrink-0" :class="isDark ? 'text-neutral-400' : 'text-neutral-600'" />
                    <span class="text-[11px] font-mono uppercase tracking-normal" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Serving', 'Dipanggil') }}</span>
                    <span class="px-2 py-0.5 rounded-[6px] font-mono text-[13px] font-medium" :class="isDark ? 'bg-white text-black' : 'bg-black text-white'">#{{ currentCalledNumber }}</span>
                    <div class="flex items-center gap-1 ml-0.5">
                      <button
                        type="button"
                        @click="stepQueueCaller(-1)"
                        :disabled="currentCalledNumber <= 1"
                        class="size-6 rounded-[5px] border text-[11px] font-mono font-medium disabled:opacity-30 cursor-pointer flex items-center justify-center transition-colors"
                        :class="isDark ? 'border-white/15 bg-white/10 text-white hover:bg-white/20' : 'border-black/15 bg-white text-black hover:bg-black/5'"
                        :title="pick('Previous number', 'Nomor sebelumnya')"
                      >
                        -
                      </button>
                      <button
                        type="button"
                        @click="stepQueueCaller(1)"
                        class="size-6 rounded-[5px] border text-[11px] font-mono font-medium cursor-pointer flex items-center justify-center transition-colors"
                        :class="isDark ? 'border-white/15 bg-white/10 text-white hover:bg-white/20' : 'border-black/15 bg-white text-black hover:bg-black/5'"
                        :title="pick('Next number', 'Nomor berikutnya')"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <!-- Right: Auto-Call Toggle & Batch Dispatch Button -->
                  <div class="flex items-center gap-2 shrink-0">
                    <!-- Auto Call Toggle Switch -->
                    <button
                      type="button"
                      @click="autoCallQueue = !autoCallQueue"
                      class="h-[28px] px-2.5 rounded-[7px] text-[11px] font-medium border flex items-center gap-1.5 cursor-pointer transition-colors"
                      :class="autoCallQueue ? (isDark ? 'bg-moss-950/50 text-moss-300 border-moss-500/40' : 'bg-moss-50 text-moss-800 border-moss-300') : (isDark ? 'bg-white/5 text-neutral-300 border-white/15 hover:bg-white/10' : 'bg-white text-neutral-500 border-black/15 hover:bg-black/5')"
                      :title="pick('Automatically call waiting guests when spots open up', 'Otomatis panggil tamu berikutnya saat ada slot kosong')"
                    >
                      <span class="size-1.5 rounded-full" :class="autoCallQueue ? 'bg-moss-500' : 'bg-neutral-400'" />
                      <span>{{ pick('Auto-Call:', 'Auto-Panggil:') }} <strong>{{ autoCallQueue ? pick('ON', 'ON') : pick('OFF', 'OFF') }}</strong></span>
                    </button>

                    <!-- Batch Call Button -->
                    <button
                      type="button"
                      @click="triggerBatchCall(availableSpots > 0 ? availableSpots : 1)"
                      :disabled="isBatchCalling || !waitingQueueGuests.length"
                      class="h-[28px] px-3 rounded-[7px] text-[11.5px] font-medium cursor-pointer flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs transition-colors"
                      :class="isDark ? 'bg-white text-black hover:bg-neutral-200 active:bg-neutral-300' : 'bg-black text-white hover:bg-neutral-800 active:bg-neutral-700'"
                      :title="pick('Send WhatsApp alert to the next waiting guest(s)', 'Kirim notifikasi WhatsApp ke tamu berikutnya di antrean')"
                    >
                      <RefreshCw v-if="isBatchCalling" class="w-3.5 h-3.5 animate-spin" />
                      <BellRing v-else class="w-3.5 h-3.5" :class="isDark ? 'text-moss-600' : 'text-moss-500'" />
                      <span>{{ availableSpots > 0 ? pick('Call Next Number ({count})', 'Panggil Nomor Berikutnya ({count})', { count: availableSpots }) : pick('Call Next Number (1)', 'Panggil Nomor Berikutnya (1)') }}</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Currently Called Guests Shelf -->
              <div v-if="currentlyCalledGuests.length" class="flex flex-col gap-1 shrink-0">
                <div class="flex items-center justify-between px-1 text-[10.5px] uppercase tracking-normal font-medium" :class="isDark ? 'text-moss-300' : 'text-moss-800'">
                  <span class="flex items-center gap-1.5">
                    <span class="size-2 rounded-full bg-moss-600" />
                    {{ pick('Currently Calling ({count})', 'Sedang Dipanggil ({count})', { count: currentlyCalledGuests.length }) }}
                  </span>
                  <span class="text-[10px] text-neutral-400 font-normal">{{ pick('Ready to enter', 'Siap masuk') }}</span>
                </div>
                <div class="flex flex-col gap-1 max-h-[130px] overflow-y-auto pr-0.5">
                  <div
                    v-for="guest in currentlyCalledGuests"
                    :key="guest.id"
                    class="w-full flex items-center justify-between p-2 rounded-[10px] border transition-colors"
                    :class="isDark ? 'border-moss-500/30 bg-moss-950/40' : 'border-moss-200 bg-moss-50/70'"
                  >
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span class="size-7 rounded-[7px] bg-moss-600 text-white font-mono font-medium text-[12px] flex items-center justify-center shrink-0 shadow-2xs">
                        #{{ getGuestQueueNumber(guest) }}
                      </span>
                      <div class="min-w-0">
                        <p class="text-[13px] font-medium truncate flex items-center gap-1.5" :class="isDark ? 'text-white' : 'text-black'">
                          {{ guestName(guest) }}
                          <span v-if="isVip(guest)" class="px-1 py-0.2 rounded text-[9px] font-medium tracking-normal" :class="isDark ? 'bg-white text-black' : 'bg-black text-white'">VIP</span>
                          <span v-if="getPartySize(guest) > 1" class="px-1.5 py-0.2 rounded text-[10px] font-mono font-medium" :class="isDark ? 'bg-white/10 text-neutral-300' : 'bg-black/10 text-neutral-700'">
                            {{ pick('{count} pax', '{count} org', { count: getPartySize(guest) }) }}
                          </span>
                        </p>
                        <p class="text-[11px] font-mono" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">
                          ID ···{{ codeTail(guest) }} <template v-if="phoneTail(guest)"> · WA ···{{ phoneTail(guest) }}</template>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      @click="openConfirm(guest)"
                      class="h-[28px] px-3 rounded-[6px] bg-moss-600 hover:bg-moss-700 text-white text-[11.5px] font-medium flex items-center gap-1 cursor-pointer shadow-2xs transition-colors shrink-0"
                    >
                      <span>{{ pick('Check In', 'Check-In') }}</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Upcoming Queue Stream List -->
              <div class="flex-1 min-h-0 flex flex-col gap-1 overflow-hidden">
                <div class="flex items-center justify-between px-1 text-[10.5px] uppercase tracking-[0.1em] text-neutral-400 font-medium shrink-0">
                  <span>{{ pick('Waiting Line', 'Daftar Antrean') }}</span>
                  <span>{{ pick('{count} in line', '{count} antri', { count: waitingQueueGuests.length }) }}</span>
                </div>
                <div class="flex-1 min-h-0 overflow-y-auto flex flex-col gap-1 pr-0.5">
                  <button
                    v-for="guest in upcomingQueueGuests"
                    :key="guest.id"
                    type="button"
                    @click="openConfirm(guest)"
                    class="w-full flex items-center justify-between p-2 rounded-[10px] border text-left transition-colors cursor-pointer"
                    :class="getGuestQueueNumber(guest) === currentCalledNumber
                      ? (isDark ? 'border-moss-500/40 bg-moss-950/40 shadow-2xs' : 'border-moss-400 bg-moss-50/50 shadow-2xs')
                      : (isGuestInside(guest) ? (isDark ? 'border-white/5 bg-white/[0.02] opacity-60' : 'border-black/5 bg-neutral-100 opacity-60') : (isDark ? 'border-white/10 bg-white/[0.04] hover:bg-white/[0.08] active:bg-white/15' : 'border-black/10 bg-white hover:bg-black/5 active:bg-black/10'))"
                  >
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span
                        class="size-7 rounded-[7px] flex items-center justify-center font-mono font-medium text-[12px] shrink-0"
                        :class="getGuestQueueNumber(guest) === currentCalledNumber
                          ? 'bg-moss-600 text-white shadow-2xs'
                          : (isGuestInside(guest) ? (isDark ? 'bg-neutral-700 text-neutral-300' : 'bg-neutral-300 text-neutral-600') : (isDark ? 'bg-white/15 text-white' : 'bg-black/10 text-neutral-800'))"
                      >
                        #{{ getGuestQueueNumber(guest) }}
                      </span>
                      <div class="min-w-0">
                        <p class="text-[13px] font-medium truncate flex items-center gap-1.5" :class="isDark ? 'text-white' : 'text-black'">
                          {{ guestName(guest) }}
                          <span v-if="isVip(guest)" class="px-1 py-0.2 rounded text-[9px] font-medium tracking-wider" :class="isDark ? 'bg-white text-black' : 'bg-black text-white'">VIP</span>
                          <span v-if="getPartySize(guest) > 1" class="px-1.5 py-0.2 rounded text-[10px] font-mono font-medium" :class="isDark ? 'bg-white/10 text-neutral-300' : 'bg-black/10 text-neutral-700'">
                            {{ pick('{count} pax', '{count} org', { count: getPartySize(guest) }) }}
                          </span>
                        </p>
                        <p class="text-[11px] font-mono" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">
                          ID ···{{ codeTail(guest) }} <template v-if="phoneTail(guest)"> · WA ···{{ phoneTail(guest) }}</template>
                        </p>
                      </div>
                    </div>

                    <div class="flex items-center gap-2 shrink-0">
                      <span
                        v-if="isGuestInside(guest)"
                        class="text-[10.5px] font-medium px-2 py-0.5 rounded-full border"
                        :class="isDark ? 'bg-neutral-800 text-neutral-300 border-neutral-700' : 'bg-neutral-200 text-neutral-700 border-neutral-300'"
                      >
                        {{ pick('Inside', 'Di Dalam') }}
                      </span>
                      <span
                        v-else-if="getGuestQueueNumber(guest) === currentCalledNumber"
                        class="text-[10.5px] font-medium px-2 py-0.5 rounded-full border"
                        :class="isDark ? 'bg-moss-950/60 text-moss-300 border-moss-500/40' : 'bg-moss-100 text-moss-800 border-moss-300'"
                      >
                        {{ pick('Now Serving', 'Dipanggil') }}
                      </span>
                      <span
                        v-else
                        class="text-[10.5px] font-medium px-2 py-0.5 rounded-full border"
                        :class="isDark ? 'bg-white/10 text-neutral-300 border-white/10' : 'bg-black/5 text-neutral-600 border-black/5'"
                      >
                        {{ pick('In Line', 'Menunggu') }}
                      </span>
                      <span
                        class="text-[11px] font-medium px-2 py-1 rounded-[6px] border shadow-2xs"
                        :class="isDark ? 'text-white bg-white/10 border-white/15' : 'text-black bg-white border-black/15'"
                      >
                        {{ isGuestInside(guest) ? pick('View', 'Lihat') : pick('Check In', 'Check-In') }}
                      </span>
                    </div>
                  </button>
                  <p v-if="!upcomingQueueGuests.length" class="text-[12.5px] text-neutral-400 p-2 text-center">
                    {{ pick('No guests waiting in line.', 'Belum ada tamu di antrean.') }}
                  </p>
                </div>
              </div>
            </div>
            <p v-else class="text-[14px] text-neutral-400 px-1 pt-1 leading-snug">{{ pick('Type the last 4 characters of the Access ID or the last 4 digits of their WhatsApp number. Matching guest opens automatically.', 'Ketik 4 karakter terakhir Access ID atau 4 digit terakhir nomor WhatsApp. Data tamu akan langsung terbuka otomatis.') }}</p>
          </div>

          <!-- Keypad: big flat tiles, tight gaps -->
          <div v-if="!systemKeyboard" class="shrink-0 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1">
            <template v-for="(row, ri) in KEY_ROWS" :key="ri">
              <button
                v-for="(k, ki) in row"
                :key="k"
                type="button"
                @pointerdown.prevent="press(k)"
                class="col-span-2 h-[clamp(48px,9vh,72px)] rounded-[8px] text-[clamp(20px,3.6vh,28px)] font-medium font-mono cursor-pointer transition-colors"
                :class="[
                  ki === 0 ? KEY_ROW_START[ri] : '',
                  isDark ? 'bg-white/[0.08] hover:bg-white/15 text-white active:bg-white active:text-black border border-white/5' : 'bg-black/[0.05] hover:bg-black/[0.08] text-black active:bg-black active:text-white'
                ]"
              >{{ k }}</button>
              <button
                v-if="ri === KEY_ROWS.length - 1"
                type="button"
                @pointerdown.prevent="backspace"
                class="col-span-3 h-[clamp(48px,9vh,72px)] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors"
                :class="isDark ? 'bg-white/[0.12] hover:bg-white/20 text-white active:bg-white active:text-black border border-white/5' : 'bg-black/[0.09] hover:bg-black/[0.13] text-black active:bg-black active:text-white'"
                :title="pick('Delete', 'Hapus')"
              ><Delete class="w-6 h-6" /></button>
            </template>
          </div>
          <button
            type="button"
            @click="toggleKeyboard"
            class="shrink-0 self-end text-[12px] underline underline-offset-2 cursor-pointer -mt-1"
            :class="isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-500 hover:text-black'"
          >
            {{ systemKeyboard ? pick('Use on-screen keypad', 'Pakai keypad layar') : pick('Use device keyboard', 'Pakai keyboard perangkat') }}
          </button>
        </div>
      </section>
    </div>

    <!-- ============ LOG ============ -->
    <section
      v-if="view === 'log'"
      class="h-full w-full min-h-0 rounded-[16px] border flex flex-col overflow-hidden"
      :class="isDark ? 'border-white/10 bg-[#141414] text-white' : 'border-black/10 bg-white text-black'"
    >
      <div
        class="flex items-center gap-3 px-4 h-[64px] shrink-0 border-b"
        :class="isDark ? 'border-white/10' : 'border-black/10'"
      >
        <button
          type="button"
          @click="view = 'scan'"
          class="h-[44px] px-4 rounded-[10px] text-[15px] font-medium flex items-center gap-2 cursor-pointer transition-colors shrink-0"
          :class="isDark ? 'bg-white text-black hover:bg-neutral-200' : 'bg-black text-white hover:bg-neutral-800'"
        >
          <ArrowLeft class="w-5 h-5" /> {{ pick('Scan', 'Scan') }}
        </button>
        <div class="min-w-0">
          <p class="text-[10.5px] uppercase tracking-normal leading-none" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Check-in Log', 'Riwayat Check-In') }}</p>
          <p class="text-[20px] font-medium leading-tight tabular-nums" :class="isDark ? 'text-white' : 'text-black'">{{ loggedIn.length }} <span class="text-[13px] font-normal" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('guests inside', 'tamu di dalam') }}</span></p>
        </div>
        <div
          class="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-mono shrink-0"
          :class="isDark ? 'bg-moss-950/40 border-moss-500/30 text-moss-300' : 'bg-moss-50 border-moss-200 text-moss-800'"
        >
          <span class="size-1.5 rounded-full bg-moss-600" />
          <span>{{ pick('Live Synced', 'Sinkron Live') }}</span>
        </div>
        <button
          type="button"
          @click="syncLog"
          :disabled="isSyncingLog"
          class="h-[40px] px-3 rounded-[10px] border text-[13px] font-medium flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
          :class="isDark ? 'border-white/15 bg-white/5 text-white hover:bg-white/10' : 'border-black/15 bg-white text-black hover:bg-black/5'"
          :title="pick('Refresh check-in list across all scanners', 'Perbarui data check-in dari semua scanner')"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="[{ 'animate-spin': isSyncingLog }, isDark ? 'text-neutral-300' : 'text-neutral-700']" />
          <span class="hidden md:inline">{{ pick('Sync Now', 'Sinkronkan') }}</span>
        </button>
        <div class="relative flex-1 max-w-[420px] ml-auto">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            v-model="logQuery"
            type="text"
            autocomplete="off"
            :placeholder="pick('Search name, Access ID, or WhatsApp', 'Cari nama, Access ID, atau WhatsApp')"
            class="w-full h-[42px] pl-9 pr-9 rounded-[10px] border text-[14px] outline-none transition-colors"
            :class="isDark ? 'bg-white/[0.06] border-white/15 text-white placeholder:text-neutral-500 focus:border-white focus:bg-white/[0.1]' : 'bg-black/[0.04] border-black/15 text-black placeholder:text-neutral-400 focus:border-black focus:bg-white'"
          />
          <button v-if="logQuery" type="button" @click="logQuery = ''" class="absolute right-1.5 top-1/2 -translate-y-1/2 size-[30px] rounded-[8px] flex items-center justify-center cursor-pointer" :class="isDark ? 'active:bg-white/15 text-neutral-400 hover:text-white' : 'active:bg-black/10 text-neutral-500'"><X class="w-4 h-4" /></button>
        </div>
      </div>

      <div
        class="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y"
        :class="isDark ? 'divide-white/10' : 'divide-black/5'"
      >
        <div v-for="g in visibleLog" :key="g.id" class="flex items-center gap-4 px-4 h-[68px]">
          <div
            class="size-10 rounded-full border flex items-center justify-center text-[13px] font-medium shrink-0"
            :class="isDark ? 'bg-white/10 border-white/10 text-white' : 'bg-neutral-100 border-black/5 text-black'"
          >{{ initials(guestName(g)) }}</div>
          <div class="min-w-0 flex-1">
            <p class="text-[17px] font-medium leading-tight truncate flex items-center gap-2" :class="isDark ? 'text-white' : 'text-black'">
              {{ guestName(g) }}
              <span v-if="isVip(g)" class="shrink-0 px-1.5 py-0.5 rounded-[5px] text-[10px] font-medium tracking-normal" :class="isDark ? 'bg-white text-black' : 'bg-black text-white'">VIP</span>
            </p>
            <p class="text-[13px] leading-tight truncate" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">
              ID ···<span class="font-mono">{{ codeTail(g) }}</span>
              <template v-if="phoneTail(g)"> · WA ···{{ phoneTail(g) }}</template>
              · {{ pick('in at {time}', 'masuk {time}', { time: formatTime(g.checked_in_at) }) }}<template v-if="g.checked_in_by"> · {{ pick('by', 'oleh') }} <span class="font-medium" :class="isDark ? 'text-white' : 'text-neutral-800'">{{ g.checked_in_by }}</span></template>
            </p>
          </div>
          <template v-if="cancelArmed === g.id">
            <button type="button" @click="cancelArmed = null" class="h-[44px] px-4 rounded-[10px] border text-[14px] font-medium cursor-pointer" :class="isDark ? 'border-white/15 hover:bg-white/10 text-neutral-300' : 'border-black/15 hover:bg-black/5 text-neutral-700'">{{ pick('Keep Checked In', 'Tetap Masuk') }}</button>
            <button type="button" @click="cancelEntry(g)" class="h-[44px] px-4 rounded-[10px] bg-oxblood-700 text-white text-[14px] font-medium active:bg-oxblood-800 cursor-pointer">{{ pick('Yes, Undo', 'Ya, Batalkan') }}</button>
          </template>
          <button v-else type="button" @click="armCancel(g.id)" class="h-[44px] px-4 rounded-[10px] border text-[14px] font-medium cursor-pointer flex items-center gap-2" :class="isDark ? 'border-white/15 hover:bg-white/10 text-neutral-300' : 'border-black/15 hover:bg-black/5 text-neutral-700'">
            <Undo2 class="w-4 h-4" /> {{ pick('Undo Check-In', 'Batal Check-In') }}
          </button>
        </div>
        <p v-if="!visibleLog.length" class="px-4 py-10 text-[14px] text-neutral-400 text-center">{{ logQuery ? pick('No matching guest in the log.', 'Tidak ada tamu yang cocok di riwayat.') : pick('No guests checked in yet.', 'Belum ada tamu yang check-in.') }}</p>
      </div>
    </section>

    <!-- ============ Confirm the guest (nobody is admitted before this) ============ -->
    <Transition name="hud-result">
      <div
        v-if="pending"
        class="absolute inset-0 z-20 rounded-[16px] border flex flex-col overflow-hidden"
        :class="isDark ? 'bg-[#141414] border-white/15 text-white' : 'bg-white border-black/10 text-black'"
      >
        <div class="flex-1 min-h-0 flex flex-col items-center justify-center text-center px-8 py-6 gap-2 overflow-y-auto">
          <div class="flex items-center gap-2">
            <span class="text-[12px] uppercase tracking-normal" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ mode === 'in' ? pick('Confirm this guest?', 'Konfirmasi tamu ini?') : pick('Check this guest out?', 'Check-out tamu ini?') }}</span>
            <span
              v-if="pending.queue_number"
              class="px-2 py-0.5 rounded-[6px] border font-mono text-[12px] font-medium tabular-nums"
              :class="isDark ? 'bg-white/10 border-white/15 text-white' : 'bg-black/5 border-black/10 text-black'"
            >
              {{ pick('Queue #{num}', 'Antrean #{num}', { num: pending.queue_number }) }}
            </span>
          </div>
          <p class="text-[clamp(28px,6vh,54px)] font-medium leading-tight max-w-full truncate" :class="isDark ? 'text-white' : 'text-black'">{{ guestName(pending) }}</p>
          <p v-if="isVip(pending)" class="px-3 py-1 rounded-[8px] text-[13px] font-medium tracking-normal" :class="isDark ? 'bg-white text-black' : 'bg-black text-white'">VIP</p>

          <dl class="mt-2 grid grid-cols-2 gap-x-10 gap-y-2.5 text-left max-w-[640px] w-full">
            <div>
              <dt class="text-[10.5px] uppercase tracking-normal" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Access ID', 'Access ID') }}</dt>
              <dd class="text-[19px] font-medium font-mono tracking-normal" :class="isDark ? 'text-white' : 'text-black'">···{{ codeTail(pending) }}</dd>
            </div>
            <div v-if="phoneTail(pending)">
              <dt class="text-[10.5px] uppercase tracking-normal" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">WhatsApp</dt>
              <dd class="text-[19px] font-medium font-mono tracking-normal" :class="isDark ? 'text-white' : 'text-black'">···{{ phoneTail(pending) }}</dd>
            </div>
            <div v-if="guestEmail(pending)">
              <dt class="text-[10.5px] uppercase tracking-normal" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">Email</dt>
              <dd class="text-[15px] truncate" :class="isDark ? 'text-neutral-200' : 'text-black'">{{ maskEmail(guestEmail(pending)) }}</dd>
            </div>
            <div v-if="guestType(pending)">
              <dt class="text-[10.5px] uppercase tracking-normal" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Pass', 'Tiket') }}</dt>
              <dd class="text-[15px]" :class="isDark ? 'text-neutral-200' : 'text-black'">{{ guestType(pending) }}</dd>
            </div>
            <div v-if="pendingSessions" class="col-span-2">
              <dt class="text-[10.5px] uppercase tracking-normal" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Valid for', 'Berlaku untuk') }}</dt>
              <dd class="text-[15px]" :class="isDark ? 'text-neutral-200' : 'text-black'">{{ pendingSessions }}</dd>
            </div>
            <div v-for="extra in pendingExtraDetails" :key="extra.label">
              <dt class="text-[10.5px] uppercase tracking-normal" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ extra.label }}</dt>
              <dd class="text-[15px] truncate" :class="isDark ? 'text-neutral-200' : 'text-black'">{{ extra.value }}</dd>
            </div>
          </dl>

          <!-- Party Size Stepper (Entrance Gate only) -->
          <div
            v-if="mode === 'in'"
            class="mt-2 flex items-center justify-between p-3.5 rounded-[12px] border max-w-[640px] w-full"
            :class="isDark ? 'bg-white/[0.04] border-white/10' : 'bg-black/[0.03] border-black/10'"
          >
            <div class="text-left">
              <p class="text-[11px] uppercase tracking-normal font-medium" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Party Size', 'Jumlah Tamu') }}</p>
              <p class="text-[12.5px]" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Primary guest plus companions', 'Tamu utama beserta pendamping') }}</p>
            </div>
            <div class="flex items-center gap-3">
              <button
                type="button"
                @click="pendingPartySize = Math.max(1, pendingPartySize - 1)"
                class="size-10 rounded-[8px] border text-[20px] font-medium flex items-center justify-center cursor-pointer transition-colors shadow-sm select-none"
                :class="isDark ? 'bg-white/10 border-white/15 text-white hover:bg-white/20 active:bg-white/25' : 'bg-white border-black/15 text-black hover:bg-black/5 active:bg-black/10'"
              >-</button>
              <span class="text-[22px] font-medium tabular-nums min-w-[32px] text-center font-mono" :class="isDark ? 'text-white' : 'text-black'">{{ pendingPartySize }}</span>
              <button
                type="button"
                @click="pendingPartySize = Math.min(10, pendingPartySize + 1)"
                class="size-10 rounded-[8px] border text-[20px] font-medium flex items-center justify-center cursor-pointer transition-colors shadow-sm select-none"
                :class="isDark ? 'bg-white/10 border-white/15 text-white hover:bg-white/20 active:bg-white/25' : 'bg-white border-black/15 text-black hover:bg-black/5 active:bg-black/10'"
              >+</button>
            </div>
          </div>

          <p v-if="pendingProblem" class="mt-3 px-4 py-3 rounded-[12px] text-[14px] font-medium max-w-[640px] w-full" :class="pendingProblem.class">{{ pendingProblem.text }}</p>
        </div>

        <div
          class="shrink-0 flex items-stretch gap-3 p-4 border-t"
          :class="isDark ? 'border-white/10 bg-white/[0.02]' : 'border-black/10 bg-neutral-50'"
        >
          <button
            type="button"
            @click="cancelConfirm"
            class="flex-1 h-[64px] rounded-[14px] border text-[17px] font-medium cursor-pointer transition-colors"
            :class="isDark ? 'border-white/20 text-neutral-300 hover:bg-white/10' : 'border-black/20 text-neutral-700 hover:bg-black/5'"
          >{{ pick('Not this guest', 'Bukan tamu ini') }}</button>
          <button
            type="button"
            :disabled="Boolean(pendingProblem) || isChecking"
            @click="confirmPending"
            class="flex-[1.6] h-[64px] rounded-[14px] text-[19px] font-medium cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 transition-colors"
            :class="isDark ? 'bg-white text-black hover:bg-neutral-200' : 'bg-black text-white hover:bg-neutral-800'"
          >
            <component :is="mode === 'in' ? LogIn : LogOut" class="w-6 h-6" />
            {{ mode === 'in'
              ? (insideCount + pendingPartySize > maxCapacity
                ? pick('Room Full (Blocked)', 'Ruangan Penuh (Ditolak)')
                : (pendingPartySize > 1
                  ? pick('Check In ({count} Guests)', 'Check-In ({count} Orang)', { count: pendingPartySize })
                  : pick('Check In', 'Check-In')))
              : pick('Check Out', 'Check-Out')
            }}
          </button>
        </div>
      </div>
    </Transition>

    <!-- ============ Result: big, unmistakable, tap to dismiss ============ -->
    <Transition name="hud-result">
      <div
        v-if="result"
        class="absolute inset-0 z-30 rounded-[16px] flex flex-col items-center justify-center text-center px-8 cursor-pointer select-none overflow-hidden"
        :class="[
          resultTheme.bg,
          isSuccessResult ? '' : 'animate-apple-shake'
        ]"
        @click="dismissResult"
      >
        <!-- Apple Pay / Face ID Success Burst concentric ripples -->
        <div v-if="isSuccessResult" class="absolute size-44 rounded-full border border-white/20 apple-shockwave pointer-events-none" />
        <div v-if="isSuccessResult" class="absolute size-64 rounded-full border border-white/10 apple-shockwave pointer-events-none" style="animation-delay: 180ms;" />

        <div class="relative size-24 rounded-full flex items-center justify-center mb-4 apple-faceid-burst" :class="resultTheme.iconWrap">
          <component :is="resultTheme.icon" class="w-12 h-12" />
        </div>
        <p class="text-[14px] uppercase tracking-normal opacity-80">{{ resultTheme.kicker }}</p>
        <p class="text-[clamp(30px,6vh,56px)] font-medium leading-tight mt-2 max-w-full truncate">{{ result.name || resultTheme.title }}</p>
        <p v-if="result.vip" class="mt-2 px-3 py-1 rounded-[8px] bg-white text-black text-[14px] font-medium tracking-normal animate-apple-scale">VIP</p>
        <p class="text-[17px] opacity-90 mt-3">{{ result.detail }}</p>
        <p v-if="result.tail" class="text-[14px] opacity-70 mt-1 font-mono tracking-normal">ID ···{{ result.tail }}</p>
        <div class="absolute bottom-0 left-0 h-[4px] bg-white/70 hud-countdown" :style="{ animationDuration: `${result.hold}ms` }" />
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue';
import {
  LogIn, LogOut, Volume2, VolumeX, Maximize2, Minimize2, ScanLine, KeyRound, Camera,
  CircleCheck, TriangleAlert, OctagonX, DoorOpen, Undo2, X, Delete, Hourglass, Search, ListChecks, ArrowLeft,
  ChevronRight, RefreshCw, BellRing
} from 'lucide-vue-next';
import type { EventConfig } from '../../types/editor.ts';
import { useAuthStore } from '../../stores/authStore.ts';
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
  /** On its own page (/hub/scanner): fullscreen covers the whole page. */
  standalone?: boolean;
  assignedMode?: 'in' | 'out' | 'both';
  dark?: boolean;
}>();

const emit = defineEmits<{
  (e: 'updated', rows: Submission[]): void;
  (e: 'toast', msg: string): void;
  (e: 'refresh'): void;
}>();

const authStore = useAuthStore();
const { pick, isId } = useI18n();
const isDark = computed(() => props.dark ?? authStore.isSuperAdmin);

/** How long a result stays up: a clean admit clears fast so the queue keeps moving; problems stay long enough to read. */
const HOLD_OK_MS = 1400;
const HOLD_PROBLEM_MS = 3200;

/** Letters and digits only: Access IDs use A–Z (no I/O) and 2–9; WhatsApp numbers use 0–9. */
const KEY_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M']
];
/** Row offsets on the 20-column key grid: the home row sits half a key in, the bottom row one and a half. */
const KEY_ROW_START = ['', '', 'col-start-2', 'col-start-4'];

const rootRef = ref<HTMLElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);
const videoRef = ref<HTMLVideoElement | null>(null);

/** 'scan' is the door; 'log' lists who is inside, with a way to cancel a wrong admit. */
const view = ref<'scan' | 'log'>('scan');
const mode = ref<'in' | 'out'>('in');
const codeInput = ref('');
const isChecking = ref(false);
const soundOn = ref(true);
const isFullscreen = ref(false);
const systemKeyboard = ref(false);

/* ---------- Station Mode (Entrance vs Exit - locked to staff assignment) ---------- */
const isSyncingLog = ref(false);

const stationModeLabel = computed(() => {
  if (props.assignedMode === 'out' || mode.value === 'out') return pick('Exit Gate', 'Pintu Keluar');
  if (props.assignedMode === 'both') return pick('Entry & Exit', 'Masuk & Keluar');
  return pick('Entrance Gate', 'Pintu Masuk');
});

watch(() => props.assignedMode, (newVal) => {
  if (newVal === 'out') {
    mode.value = 'out';
  } else if (newVal === 'in') {
    mode.value = 'in';
  }
});

function setMode(newMode: 'in' | 'out') {
  mode.value = newMode;
  try {
    localStorage.setItem('707_scanner_station', newMode);
  } catch {}
  emit('toast', newMode === 'in'
    ? pick('Switched to Entrance Gate (Check-In)', 'Beralih ke Pintu Masuk (Check-In)')
    : pick('Switched to Exit Gate (Check-Out)', 'Beralih ke Pintu Keluar (Check-Out)'));
  nextTick(() => inputRef.value?.focus());
}

const effectiveOperator = computed(() => {
  return props.operator || pick('Door Staff', 'Staf Pintu');
});

async function syncLog() {
  if (isSyncingLog.value) return;
  isSyncingLog.value = true;
  emit('refresh');
  await loadCapacitySettings();
  setTimeout(() => {
    isSyncingLog.value = false;
  }, 450);
}

/* ---------- Capacity & Party Size & Batch Queue Caller ---------- */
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

async function loadCapacitySettings() {
  const pageId = props.pageIds?.[0];
  if (!pageId) return;
  try {
    const s = await fetchQueueSettings(pageId);
    if (s?.maxCapacity) maxCapacity.value = Number(s.maxCapacity) || 50;
    if (s?.currentCalledNumber && Number(s.currentCalledNumber) > 0) {
      currentCalledNumber.value = Number(s.currentCalledNumber);
    }
    queueEnabled.value = Boolean(s?.enabled);
  } catch { /* keep 50 default */ }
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

/** Data strictly scoped to 'today' for single daily rolling & multi-day events */
const activeRows = computed(() => {
  if (!props.rows) return [];
  if (isDailyOrMultiday.value) {
    return props.rows.filter(r => isSubmissionForToday(r));
  }
  return props.rows;
});

/** Guests who are actively called and ready to enter right now */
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

/** Guests waiting in line after the currently called number */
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
      return q >= Math.max(1, currentCalledNumber.value - 1) && q <= currentCalledNumber.value + 6;
    });
});

type ScanKind = CheckInResult | 'waitlisted' | 'declined' | 'pending' | 'error';
interface ScanResult { kind: ScanKind; name: string; detail: string; vip: boolean; tail: string; hold: number }
const result = ref<ScanResult | null>(null);
const isSuccessResult = computed(() => result.value?.kind === 'admitted' || result.value?.kind === 'checked_out');

/** The guest the door is looking at, before anyone is admitted. */
const pending = ref<Submission | null>(null);

/* ---------- Stats & 707 Direction Progress Bar ---------- */
const expectedCount = computed(() => activeRows.value.filter(r => !['declined', 'waitlisted', 'pending'].includes(normalizeStatus(r.status))).length);
const insideCount = computed(() => totalInsideGuests(activeRows.value));
const capacityPercent = computed(() => Math.min(100, Math.round((insideCount.value / Math.max(1, maxCapacity.value)) * 100)));
const barColor = computed(() => capacityPercent.value >= 100 ? '#7e2c32' : capacityPercent.value >= 80 ? '#8f7c50' : '#0d72cb');

const recentArrivals = computed(() => {
  const cutoff = Date.now() - 15 * 60 * 1000;
  return activeRows.value.filter(r => isGuestInside(r) && r.checked_in_at && new Date(r.checked_in_at).getTime() >= cutoff).length;
});
const stats = computed(() => {
  if (queueEnabled.value) {
    return [
      { label: pick('Inside', 'Di Dalam'), value: `${insideCount.value}/${maxCapacity.value}`, muted: false },
      { label: pick('Available', 'Tersedia'), value: Math.max(0, maxCapacity.value - insideCount.value), muted: false },
      { label: pick('Expected', 'Terdaftar'), value: expectedCount.value, muted: true },
      { label: pick('Last 15 min', '15 mnt terakhir'), value: `+${recentArrivals.value}`, muted: false }
    ];
  }
  return [
    { label: pick('Checked In', 'Check-In'), value: insideCount.value, muted: false },
    { label: pick('Expected', 'Terdaftar'), value: expectedCount.value, muted: true },
    { label: pick('Last 15 min', '15 mnt terakhir'), value: `+${recentArrivals.value}`, muted: false }
  ];
});

const isVip = (g: Submission) => guestType(g).toLowerCase() === 'vip';

/* ---------- Lookup by short code ---------- */
const query = computed(() => codeInput.value.trim());
const candidates = computed(() => findGuestsByShortCode(activeRows.value, query.value, 12));

function matchChipLabel(g: Submission): string {
  const status = normalizeStatus(g.status);
  if (status === 'pending') return pick('Pending Review', 'Menunggu Review');
  if (status === 'waitlisted') return pick('Waitlisted', 'Daftar Tunggu');
  if (status === 'declined') return pick('Declined', 'Ditolak');
  if (isGuestInside(g)) return pick('In {time}', 'Masuk {time}', { time: formatTime(g.checked_in_at) });
  return pick('Not In', 'Belum Masuk');
}
function matchChipClass(g: Submission): string {
  const status = normalizeStatus(g.status);
  if (status === 'pending' || status === 'waitlisted' || status === 'declined') return 'bg-oxblood-50 text-oxblood-700 border-oxblood-200';
  if (isGuestInside(g)) return 'bg-bronze-50 text-bronze-800 border-bronze-300';
  return 'bg-moss-50 text-moss-800 border-moss-200';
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
function toggleKeyboard() {
  systemKeyboard.value = !systemKeyboard.value;
  nextTick(() => {
    inputRef.value?.blur();
    inputRef.value?.focus();
  });
}

/**
 * A complete code opens the guest by itself: as soon as what is typed (4 characters or more of
 * the Access ID, or 4 or more digits of the WhatsApp number) belongs to exactly one guest.
 * If several share the ending the list stays so the door picks one.
 */
watch(view, (v) => {
  if (v === 'scan') nextTick(() => inputRef.value?.focus());
  if (v === 'log') void syncLog();
});

watch(candidates, (list) => {
  if (view.value !== 'scan' || pending.value || result.value || isChecking.value) return;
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

/** Nothing the door can do for this guest right now: why. */
const pendingProblem = computed<{ text: string; class: string } | null>(() => {
  const g = pending.value;
  if (!g) return null;
  if (isDailyOrMultiday.value && !isSubmissionForToday(g)) {
    const passDate = extractSubmissionDate(g) || pick('another date', 'tanggal lain');
    return {
      text: pick('Wrong day: Pass is valid for {passDate}, not today ({today}). Entry blocked.', 'Salah hari: Tiket berlaku untuk {passDate}, bukan hari ini ({today}). Tidak bisa masuk.', { passDate, today: todayDisplay.value }),
      class: 'bg-oxblood-50 text-oxblood-700 border border-oxblood-200'
    };
  }
  const status = normalizeStatus(g.status);
  if (status === 'pending') return { text: pick('Pending review: this registration has not been approved yet.', 'Menunggu review: pendaftaran ini belum disetujui.'), class: 'bg-oxblood-50 text-oxblood-700' };
  if (status === 'waitlisted') return { text: pick('On the waitlist: no spot yet. Please direct guest to the event team.', 'Masuk daftar tunggu: belum dapat slot. Arahkan tamu ke tim event.'), class: 'bg-oxblood-50 text-oxblood-700' };
  if (status === 'declined') return { text: pick('This registration was declined.', 'Pendaftaran ini ditolak.'), class: 'bg-oxblood-50 text-oxblood-700' };
  const inside = isGuestInside(g);
  if (mode.value === 'in') {
    if (inside) {
      return {
        text: g.checked_in_by
          ? pick('Already checked in at {time} (by {by}).', 'Sudah check-in pukul {time} (oleh {by}).', { time: formatTime(g.checked_in_at), by: g.checked_in_by })
          : pick('Already checked in at {time}.', 'Sudah check-in pukul {time}.', { time: formatTime(g.checked_in_at) }),
        class: 'bg-bronze-50 text-bronze-800'
      };
    }
    if (insideCount.value + pendingPartySize.value > maxCapacity.value) {
      const over = insideCount.value + pendingPartySize.value - maxCapacity.value;
      return {
        text: pick(
          'Room full ({inside}/{max} inside). Checking in {party} exceeds capacity by {over}. Wait for guests to check out.',
          'Ruangan penuh ({inside}/{max} di dalam). Menambah {party} orang melebihi kapasitas sebanyak {over}. Tunggu tamu check-out dulu.',
          { inside: insideCount.value, max: maxCapacity.value, party: pendingPartySize.value, over }
        ),
        class: 'bg-oxblood-50 text-oxblood-700 border border-oxblood-200'
      };
    }
  }
  if (mode.value === 'out' && !inside) return { text: pick('This guest has not checked in yet.', 'Tamu ini belum check-in.'), class: 'bg-bronze-50 text-bronze-800' };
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
  'passcode', 'access_passcode'
]);

/** Extra database/profile fields attached from Invited List (e.g. ID, Job Position, Organization, Branch). */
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

/** The door confirmed it is the right person: only now is the full Access ID sent. */
function confirmPending() {
  const g = pending.value;
  if (!g || pendingProblem.value || isChecking.value) return;
  const pSize = pendingPartySize.value;
  pending.value = null;
  void submitCode(accessId(g), pSize);
}

/**
 * Enter: confirms the open guest; otherwise opens the one matching guest. Several matches
 * need a tap, unless a whole Access ID was typed. No match: ask the server anyway, in case
 * this tablet's list has not caught up (a handheld scanner types a whole ID and Enter).
 */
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

/* ---------- Result theming: pale moss, deep oxblood, muted bronze ---------- */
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
    case 'admitted': return 'border-moss-300';
    case 'already': return 'border-bronze-300';
    case 'capacity_exceeded':
    case 'wrong_date':
    case 'invalid':
    case 'pending':
    case 'waitlisted':
    case 'declined':
    case 'error': return 'border-oxblood-300';
    default: return 'border-white/80';
  }
});

/* ---------- Core scan flow ---------- */
let resultTimer: ReturnType<typeof setTimeout> | null = null;
let lastScannedCode = '';
let lastScannedAt = 0;

async function submitCode(raw: string, partySize: number = 1) {
  const code = raw.trim();
  if (!code || isChecking.value) return;
  // Cameras re-detect the same code many times per second — ignore repeats briefly.
  if (code === lastScannedCode && Date.now() - lastScannedAt < 3500) return;
  lastScannedCode = code;
  lastScannedAt = Date.now();

  // Safeguard: Check if this pass belongs to a different date in a daily rolling or multi-day event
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

      // Auto-sync serving number to latest admitted guest
      const serverCalled = Number(res.currentCalledNumber);
      const qNum = guest ? getGuestQueueNumber(guest) : 0;
      const nextCalled = serverCalled > 0 ? serverCalled : (qNum > 0 ? Math.max(currentCalledNumber.value, qNum) : currentCalledNumber.value);
      if (nextCalled > currentCalledNumber.value) {
        currentCalledNumber.value = nextCalled;
      }
    }
    else if (kind === 'capacity_exceeded') detail = res.error || pick('Room is full. Entry is currently blocked.', 'Ruangan penuh. Akses masuk sementara ditahan.');
    else if (kind === 'wrong_date') detail = res.error || pick('Pass is not valid for today ({today}).', 'Tiket tidak berlaku untuk hari ini ({today}).', { today: todayDisplay.value });
    else if (kind === 'already') {
      detail = guest?.checked_in_by
        ? pick('First check-in at {time} · by {by}', 'Check-in pertama pukul {time} · oleh {by}', { time: formatTime(guest?.checked_in_at), by: guest.checked_in_by })
        : pick('First check-in at {time}', 'Check-in pertama pukul {time}', { time: formatTime(guest?.checked_in_at) });
    }
    else if (kind === 'checked_out') {
      detail = pick('Guest has checked out', 'Tamu sudah check-out');
      if (autoCallQueue.value && queueEnabled.value) {
        void triggerBatchCall();
      }
    }
    else if (kind === 'pending') detail = pick('Pending review: this registration has not been approved yet.', 'Menunggu review: pendaftaran ini belum disetujui.');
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
    nextTick(() => inputRef.value?.focus());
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
  nextTick(() => inputRef.value?.focus());
}

/* ---------- Log: who is inside, and cancelling a wrong admit ---------- */
const logQuery = ref('');
const cancelArmed = ref<string | null>(null);
let armTimer: ReturnType<typeof setTimeout> | null = null;

const loggedIn = computed(() =>
  activeRows.value
    .filter(r => isGuestInside(r) && !r.duplicate_of)
    .sort((a, b) => new Date(b.checked_in_at!).getTime() - new Date(a.checked_in_at!).getTime())
);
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

/** Two taps on purpose: the first asks, the second cancels; it falls back to the first state after a few seconds. */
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

/* ---------- Haptics & sound ---------- */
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

/* ---------- Camera / QR ---------- */
const cameraOn = ref(false);
const hasBarcodeDetector = typeof window !== 'undefined' && 'BarcodeDetector' in window;
const cameraNote = computed(() => (cameraOn.value ? pick('Point the camera at the QR pass', 'Arahkan kamera ke tiket QR') : pick('USB & Bluetooth scanners ready', 'Scanner USB & Bluetooth siap pakai')));

let stream: MediaStream | null = null;
let scanRaf = 0;
let lastDetectAt = 0;

/**
 * Reads one QR from the current video frame. Chromium's built-in
 * BarcodeDetector is used where it exists; every browser on iOS (Safari and
 * Chrome alike — Apple requires WebKit) and Firefox lack it, so those decode
 * in JavaScript with jsQR, loaded only when needed.
 */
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
    // Downscale: a pass QR is large in frame, and full camera resolution makes
    // each decode slow on a phone.
    const scale = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return jsQR(frame.data, frame.width, frame.height, { inversionAttempts: 'dontInvert' })?.data || null;
  };
}

async function startCamera() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    cameraOn.value = true;
    await nextTick();
    if (videoRef.value) {
      videoRef.value.srcObject = stream;
      await videoRef.value.play().catch(() => {});
    }
    decodeFrame = await createDecoder();
    scanLoop();
  } catch {
    emit('toast', pick('Camera permission denied or unavailable on this device.', 'Izin kamera ditolak atau kamera tidak tersedia di perangkat ini.'));
    stopCamera();
  }
}

function scanLoop() {
  scanRaf = requestAnimationFrame(async () => {
    if (!cameraOn.value) return;
    const now = performance.now();
    if (decodeFrame && videoRef.value && videoRef.value.readyState >= 2 && !isChecking.value && !result.value && now - lastDetectAt > 220) {
      lastDetectAt = now;
      try {
        const value = await decodeFrame(videoRef.value);
        if (value) submitCode(extractCode(value));
      } catch { /* frame not ready */ }
    }
    scanLoop();
  });
}

/** QR payloads may be a URL like https://…/pass?id=XXXX — pull the ID out. */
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
  cancelAnimationFrame(scanRaf);
  stream?.getTracks().forEach(t => t.stop());
  stream = null;
}

/* ---------- Fullscreen door mode ---------- */
async function toggleFullscreen() {
  try {
    const target = props.standalone ? document.documentElement : rootRef.value;
    if (!document.fullscreenElement) await target?.requestFullscreen();
    else await document.exitFullscreen();
  } catch {
    // iPhone browsers have no fullscreen API; "Add to Home Screen" opens the page without browser bars.
    emit('toast', props.standalone
      ? pick('Fullscreen is not available here — on iPad/iPhone, use Share → Add to Home Screen.', 'Layar penuh tidak tersedia di sini — di iPad/iPhone, pilih Bagikan → Tambah ke Layar Utama.')
      : pick('Fullscreen is not available in this browser.', 'Layar penuh tidak tersedia di browser ini.'));
  }
}
function onFullscreenChange() {
  isFullscreen.value = !!document.fullscreenElement;
  nextTick(() => inputRef.value?.focus());
}

/* ---------- Keyboard: Enter confirms, Escape backs out ---------- */
function onKeydown(e: KeyboardEvent) {
  if (view.value !== 'scan') return;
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
      if (saved === 'in' || saved === 'out') {
        mode.value = saved;
      }
    } catch {}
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
  width: 38px;
  height: 38px;
  transition: border-color 0.2s ease;
}

.hud-scanline {
  position: absolute;
  left: 4%;
  right: 4%;
  height: 2.5px;
  border-radius: 2px;
  background: linear-gradient(90deg, transparent 0%, rgba(52, 211, 153, 0.25) 20%, rgba(255, 255, 255, 0.95) 50%, rgba(52, 211, 153, 0.25) 80%, transparent 100%);
  box-shadow: 0 0 20px 4px rgba(52, 211, 153, 0.55), 0 0 4px 1px rgba(255, 255, 255, 0.9);
  animation: hud-sweep 2.2s cubic-bezier(0.45, 0, 0.55, 1) infinite;
}
@keyframes hud-sweep {
  0% { top: 4%; opacity: 0; }
  10% { opacity: 1; }
  50% { top: 94%; }
  90% { opacity: 1; }
  100% { top: 4%; opacity: 0; }
}

.hud-pop { animation: hud-pop 0.36s cubic-bezier(0.2, 1.4, 0.4, 1); }
@keyframes hud-pop {
  0% { transform: scale(0.4); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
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

.hud-result-enter-active { transition: opacity 0.12s ease, transform 0.22s cubic-bezier(0.2, 0.9, 0.3, 1.2); }
.hud-result-leave-active { transition: opacity 0.16s ease; }
.hud-result-enter-from { opacity: 0; transform: scale(1.03); }
.hud-result-leave-to { opacity: 0; }
</style>
