<template>
  <div
    class="rules-briefing-widget relative w-full h-full flex-1 flex flex-col justify-between bg-[#f2f2f2] text-black font-707 select-none overflow-hidden"
    @touchstart.passive="onTouchStart"
    @touchend.passive="onTouchEnd"
    data-name="Rules Briefing Widget"
  >
    <!-- Continuous Seamless Full-Width Top Progress Bar (Zero gaps, 8px from screen top via artboard) -->
    <div
      v-if="showProgressBar"
      class="shrink-0 w-full h-[3px] bg-black/[0.08] overflow-hidden relative"
      role="progressbar"
      :aria-valuenow="activeIndex + 1"
      :aria-valuemin="1"
      :aria-valuemax="slides.length"
      data-name="Rules Progress Bar"
    >
      <div
        class="rules-progress-fill h-full relative overflow-hidden transition-all duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]"
        :class="isLastSlide ? 'bg-[#0D72CB]' : 'bg-black'"
        :style="{ width: `${progressPercent}%` }"
      >
        <span class="rules-progress-sheen absolute inset-y-0 right-0 w-[44px] pointer-events-none" />
      </div>
    </div>

    <!-- Main Body: Graphic Area (24px below bar) + Details Copy (48px below graphic) -->
    <div class="relative flex-1 min-h-0 w-full overflow-hidden">
      <Transition name="slide-morph-next">
        <div
          :key="activeSlide.id || activeIndex"
          class="rules-slide-pane absolute inset-0 w-full h-full flex flex-col overflow-y-auto no-scrollbar pt-[24px] pb-[20px]"
        >
          <!-- 1. Containerless Hairline Graphic Animation Area (0.5px - 1.0px Apple UI outline style) -->
          <div v-if="showGraphic" class="shrink-0 w-full px-[16px] flex items-center justify-center">
            <div class="w-full h-[252px] flex flex-col items-center justify-center relative">

              <!-- PRESET 1: iPhone Personal QR E-Pass -> Gate Scanner + 4 Daily Slot Ticks (0.5px - 1.0px Hairline) -->
              <template v-if="activeSlide.visualPreset === 'entry_qr'">
                <svg class="w-full max-w-[345px] h-[244px] overflow-visible" viewBox="0 0 312 196" fill="none" aria-hidden="true">
                  <!-- Left: Outlined iPhone displaying 1-Person QR E-Pass -->
                  <g class="phone-present-group">
                    <!-- Phone outer bezel (0.9px) -->
                    <rect x="28" y="18" width="76" height="122" rx="14" stroke="#111111" stroke-width="0.9" />
                    <!-- Inner screen hairline (0.5px) -->
                    <rect x="33" y="23" width="66" height="112" rx="10" stroke="rgba(17,17,17,0.18)" stroke-width="0.5" />
                    <!-- Dynamic Island hairline -->
                    <rect x="55" y="27.5" width="22" height="4.5" rx="2.25" stroke="#111111" stroke-width="0.65" />
                    <!-- Tiny 1-Person avatar icon + 1 PAX label -->
                    <circle cx="48" cy="43" r="3.2" stroke="#111111" stroke-width="0.75" />
                    <path d="M42.8 50.5C42.8 48.2 45.1 46.8 48 46.8C50.9 46.8 53.2 48.2 53.2 50.5" stroke="#111111" stroke-width="0.75" stroke-linecap="round" />
                    <text x="58" y="47.5" fill="#111111" font-size="6.8" font-weight="500" letter-spacing="0.08em">1 PAX</text>
                    <!-- Hairline divider inside pass -->
                    <line x1="41" y1="56" x2="91" y2="56" stroke="rgba(17,17,17,0.16)" stroke-width="0.5" />
                    <!-- Architectural QR Code Outline (0.75px precision squares) -->
                    <g stroke="#111111" stroke-width="0.8">
                      <!-- Top-left finder -->
                      <rect x="44" y="63" width="14" height="14" rx="1.5" />
                      <rect x="48" y="67" width="6" height="6" rx="0.5" />
                      <!-- Top-right finder -->
                      <rect x="74" y="63" width="14" height="14" rx="1.5" />
                      <rect x="78" y="67" width="6" height="6" rx="0.5" />
                      <!-- Bottom-left finder -->
                      <rect x="44" y="93" width="14" height="14" rx="1.5" />
                      <rect x="48" y="97" width="6" height="6" rx="0.5" />
                      <!-- Data matrix hairlines -->
                      <path d="M63 64H69M63 70H66M68 74H70M45 84H54M60 83H71M77 84H88M63 93H74M79 93H88M63 100H68M73 101H84M63 106H70M78 106H88" stroke-linecap="square" />
                    </g>
                    <!-- Silky 0.9px 707 Blue laser sweep across QR -->
                    <line x1="41" y1="65" x2="91" y2="65" stroke="#0D72CB" stroke-width="0.95" stroke-linecap="round" class="phone-qr-laser" />
                    <!-- Pass caption -->
                    <text x="66" y="123" text-anchor="middle" fill="rgba(17,17,17,0.48)" font-size="6.2" letter-spacing="0.12em">E-PASS</text>
                  </g>

                  <!-- Center: Delicate 0.75px Scan Signal Arcs Phone -> Gate Scanner -->
                  <g class="scan-wave-group">
                    <path d="M122 70C127 75.5 127 84.5 122 90" stroke="#0D72CB" stroke-width="0.85" stroke-linecap="round" opacity="0.45" />
                    <path d="M131 64C139 72.5 139 87.5 131 96" stroke="#0D72CB" stroke-width="0.85" stroke-linecap="round" opacity="0.72" />
                    <path d="M140 58C151 70 151 90 140 102" stroke="#0D72CB" stroke-width="0.85" stroke-linecap="round" />
                  </g>

                  <!-- Right: Minimalist Gate Scanner Pedestal + Lifting Gate Arm -->
                  <g>
                    <!-- Ground baseline (0.5px) -->
                    <line x1="162" y1="140" x2="286" y2="140" stroke="rgba(17,17,17,0.22)" stroke-width="0.5" />
                    <!-- Scanner Pedestal Outline (0.9px) -->
                    <path d="M174 140V52C174 47.5 177.5 44 182 44H212C216.5 44 220 47.5 220 52V140" stroke="#111111" stroke-width="0.9" />
                    <!-- Angled Top Glass Scanner Lens (0.75px) -->
                    <rect x="182" y="54" width="30" height="22" rx="4" stroke="#0D72CB" stroke-width="0.75" />
                    <!-- Corner viewfinder marks inside lens (0.65px) -->
                    <path d="M187 62V59H190M204 59H207V62M187 68V71H190M204 71H207V68" stroke="#0D72CB" stroke-width="0.65" stroke-linecap="round" />
                    <!-- Hairline status LED bar -->
                    <line x1="186" y1="86" x2="208" y2="86" stroke="rgba(17,17,17,0.2)" stroke-width="0.6" />
                    <!-- Gate Barrier Arm pivoting smoothly open -->
                    <g class="gate-barrier-arm">
                      <line x1="220" y1="86" x2="280" y2="86" stroke="#111111" stroke-width="1" stroke-linecap="round" />
                      <circle cx="220" cy="86" r="2.2" fill="#f2f2f2" stroke="#111111" stroke-width="0.85" />
                    </g>
                    <!-- Verified Ring + Checkmark floating cleanly above scanner -->
                    <g class="gate-verified-badge">
                      <circle cx="197" cy="24" r="11" stroke="#0D72CB" stroke-width="0.85" />
                      <path d="M192.2 24.2L195.4 27.4L202 20.8" stroke="#0D72CB" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" />
                    </g>
                  </g>

                  <!-- Bottom Hairline Timeline: Timed Slots (Max N Slots/Day) OR Daily Pass (Max N Days + Re-Entry) -->
                  <g v-if="!isDailyPassMode" transform="translate(0, 158)">
                    <line x1="28" y1="0" x2="284" y2="0" stroke="rgba(17,17,17,0.12)" stroke-width="0.5" />
                    <text x="28" y="21" fill="rgba(17,17,17,0.5)" font-size="7.5" font-weight="500" letter-spacing="0.1em">
                      {{ isId ? `MAKS ${graphicMaxSlots} SLOT / HARI` : `MAX ${graphicMaxSlots} SLOTS / DAY` }}
                    </text>
                    <g v-for="(slotLabel, idx) in demoSlotLabels" :key="slotLabel">
                      <rect
                        :x="136 + idx * 38"
                        y="10"
                        width="33"
                        height="17"
                        rx="4"
                        :stroke="idx + 1 <= activeSlotCount ? '#0D72CB' : 'rgba(17,17,17,0.2)'"
                        :stroke-width="idx + 1 <= activeSlotCount ? '0.9' : '0.6'"
                        class="transition-all duration-500"
                      />
                      <text
                        :x="152.5 + idx * 38"
                        y="21"
                        text-anchor="middle"
                        :fill="idx + 1 <= activeSlotCount ? '#0D72CB' : 'rgba(17,17,17,0.42)'"
                        font-size="7.2"
                        font-weight="500"
                        class="transition-all duration-500"
                      >
                        {{ slotLabel }}
                      </text>
                    </g>
                  </g>
                  <g v-else transform="translate(0, 158)">
                    <line x1="28" y1="0" x2="284" y2="0" stroke="rgba(17,17,17,0.12)" stroke-width="0.5" />
                    <text x="28" y="21" fill="rgba(17,17,17,0.5)" font-size="7.5" font-weight="500" letter-spacing="0.1em">
                      {{ isId ? `MAKS ${graphicMaxDays} HARI / PASS` : `MAX ${graphicMaxDays} ${graphicMaxDays === 1 ? 'DAY' : 'DAYS'} / PASS` }}
                    </text>
                    <g v-for="(pill, idx) in dailyPassPills" :key="pill.label">
                      <rect
                        :x="pill.x"
                        y="10"
                        :width="pill.w"
                        height="17"
                        rx="4"
                        :stroke="idx <= activeDailyPillIndex ? '#0D72CB' : 'rgba(17,17,17,0.2)'"
                        :stroke-width="idx <= activeDailyPillIndex ? '0.9' : '0.6'"
                        class="transition-all duration-500"
                      />
                      <text
                        :x="pill.x + pill.w / 2"
                        y="21"
                        text-anchor="middle"
                        :fill="idx <= activeDailyPillIndex ? '#0D72CB' : 'rgba(17,17,17,0.42)'"
                        font-size="6.8"
                        font-weight="500"
                        letter-spacing="0.04em"
                        class="transition-all duration-500"
                      >
                        {{ pill.label }}
                      </text>
                    </g>
                  </g>
                </svg>
              </template>

              <!-- PRESET 2A: Timed Slots — Apple Precision Hairline Chronograph (0.5px ticks + 1.0px 45m Shopping / 15m Checkout arcs) -->
              <template v-else-if="activeSlide.visualPreset === 'session_timer' && !isDailyPassMode">
                <svg class="w-full max-w-[345px] h-[244px] overflow-visible" viewBox="0 0 300 196" fill="none" aria-hidden="true">
                  <!-- Outer architectural reference ring (0.5px) -->
                  <circle cx="150" cy="94" r="76" stroke="rgba(17,17,17,0.12)" stroke-width="0.5" />
                  <!-- Inner reference ring (0.5px) -->
                  <circle cx="150" cy="94" r="56" stroke="rgba(17,17,17,0.08)" stroke-width="0.5" />

                  <!-- 24 Precision Radial Watch Ticks (0.5px minor, 0.85px cardinal) -->
                  <g v-for="t in clockTicks" :key="t.deg" :transform="`rotate(${t.deg} 150 94)`">
                    <line
                      x1="150"
                      :y1="t.major ? 22 : 24"
                      x2="150"
                      y2="29"
                      :stroke="t.isBlue ? '#0D72CB' : (t.major ? 'rgba(17,17,17,0.55)' : 'rgba(17,17,17,0.2)')"
                      :stroke-width="t.major ? '0.85' : '0.5'"
                      stroke-linecap="round"
                    />
                  </g>

                  <!-- 45-Minute Shopping Arc (0.95px crisp black, 0 -> 270 deg) -->
                  <circle
                    cx="150"
                    cy="94"
                    r="66"
                    stroke="#111111"
                    stroke-width="1"
                    stroke-linecap="round"
                    stroke-dasharray="308 415"
                    transform="rotate(-90 150 94)"
                    class="timer-arc-shop"
                  />

                  <!-- 15-Minute Checkout Arc (1.0px 707 Blue, 270 -> 360 deg) -->
                  <circle
                    cx="150"
                    cy="94"
                    r="66"
                    stroke="#0D72CB"
                    stroke-width="1"
                    stroke-linecap="round"
                    stroke-dasharray="97 415"
                    stroke-dashoffset="-313"
                    transform="rotate(-90 150 94)"
                    class="timer-arc-pay"
                  />

                  <!-- Sweeping Precision Chronograph Hand (0.8px) -->
                  <g class="chrono-hand-sweep">
                    <line x1="150" y1="94" x2="150" y2="32" stroke="#0D72CB" stroke-width="0.8" stroke-linecap="round" />
                    <circle cx="150" cy="30" r="2.2" fill="#f2f2f2" stroke="#0D72CB" stroke-width="0.9" />
                  </g>

                  <!-- Centered Crisp Numeral Readout -->
                  <text x="150" y="99" text-anchor="middle" fill="#111111" font-size="30" font-weight="500" letter-spacing="-0.03em">
                    {{ graphicTotalMinutes }}
                  </text>
                  <text x="150" y="114" text-anchor="middle" fill="rgba(17,17,17,0.45)" font-size="7.5" font-weight="500" letter-spacing="0.16em">
                    {{ isId ? 'MENIT' : 'MINUTES' }}
                  </text>

                  <!-- Left Callout Line -> Checkout (top-left quadrant, zero overlap with arc or text) -->
                  <g>
                    <path d="M96 42L78 24H12" stroke="#0D72CB" stroke-width="0.6" />
                    <circle cx="96" cy="42" r="2" fill="#f2f2f2" stroke="#0D72CB" stroke-width="0.8" />
                    <text x="12" y="18" fill="#0D72CB" font-size="8" font-weight="500" letter-spacing="0.06em">
                      {{ graphicCheckoutMinutes }} MIN
                    </text>
                    <text x="12" y="34" fill="rgba(13,114,203,0.72)" font-size="7" letter-spacing="0.02em">
                      {{ isId ? 'Pembayaran' : 'Checkout' }}
                    </text>
                  </g>

                  <!-- Right Callout Line -> Shopping (right side, zero overlap with arc or text) -->
                  <g>
                    <path d="M214 114L230 130H288" stroke="#111111" stroke-width="0.6" />
                    <circle cx="214" cy="114" r="2" fill="#f2f2f2" stroke="#111111" stroke-width="0.8" />
                    <text x="288" y="124" text-anchor="end" fill="#111111" font-size="8" font-weight="500" letter-spacing="0.06em">
                      {{ graphicShoppingMinutes }} MIN
                    </text>
                    <text x="288" y="140" text-anchor="end" fill="rgba(17,17,17,0.52)" font-size="7" letter-spacing="0.02em">
                      {{ isId ? 'Berbelanja' : 'Shopping' }}
                    </text>
                  </g>

                  <!-- Bottom Hairline Note -->
                  <text x="150" y="188" text-anchor="middle" fill="rgba(17,17,17,0.44)" font-size="7.2" letter-spacing="0.08em">
                    {{ isId ? 'TANPA PERPANJANGAN WAKTU' : 'STRICT 1-HOUR · NO EXTENSIONS' }}
                  </text>
                </svg>
              </template>

              <!-- PRESET 2B: Daily Pass — Architectural Venue Portal (Scan IN -> Flexible Shopping -> Scan OUT + Re-Entry Loop) -->
              <template v-else-if="activeSlide.visualPreset === 'session_timer' && isDailyPassMode">
                <svg class="w-full max-w-[345px] h-[244px] overflow-visible" viewBox="0 0 312 196" fill="none" aria-hidden="true">
                  <!-- Top Hairline Operating Hours Pill -->
                  <g>
                    <rect x="92" y="10" width="128" height="20" rx="10" stroke="rgba(17,17,17,0.2)" stroke-width="0.6" />
                    <circle cx="105" cy="20" r="2.2" fill="#0D72CB" class="reentry-live-dot" />
                    <text x="160" y="22.8" text-anchor="middle" fill="#111111" font-size="7.4" font-weight="500" letter-spacing="0.09em">
                      {{ graphicOperatingHours }} WIB
                    </text>
                  </g>

                  <!-- Center: Architectural Venue Floor Box with Open Left (IN) & Right (OUT) Portals -->
                  <g>
                    <!-- Subtle inner floor blueprint grid (0.5px) -->
                    <rect x="106" y="47" width="100" height="72" rx="7" stroke="rgba(17,17,17,0.1)" stroke-width="0.5" stroke-dasharray="2.5 3" />
                    <!-- Top & bottom structural walls + left/right wall segments leaving doorways open at y=69..97 -->
                    <path d="M100 67V50C100 45.5 103.5 42 108 42H204C208.5 42 212 45.5 212 50V67" stroke="#111111" stroke-width="0.9" stroke-linecap="round" />
                    <path d="M100 99V116C100 120.5 103.5 124 108 124H204C208.5 124 212 120.5 212 116V99" stroke="#111111" stroke-width="0.9" stroke-linecap="round" />
                    <!-- Portal jamb tick marks -->
                    <line x1="97" y1="67" x2="103" y2="67" stroke="#0D72CB" stroke-width="0.8" />
                    <line x1="97" y1="99" x2="103" y2="99" stroke="#0D72CB" stroke-width="0.8" />
                    <line x1="209" y1="67" x2="215" y2="67" stroke="#111111" stroke-width="0.7" />
                    <line x1="209" y1="99" x2="215" y2="99" stroke="#111111" stroke-width="0.7" />

                    <!-- Minimalist Shopping Bag Silhouette inside the Venue (gentle float) -->
                    <g class="reentry-bag-float" transform="translate(156, 78)">
                      <path d="M-15 -10H15L17 15C17 17.2 15.2 19 13 19H-13C-15.2 19 -17 17.2 -17 15L-15 -10Z" stroke="#111111" stroke-width="0.9" stroke-linejoin="round" />
                      <path d="M-7 -10V-14.5C-7 -18.4 -3.9 -21.5 0 -21.5C3.9 -21.5 7 -18.4 7 -14.5V-10" stroke="#111111" stroke-width="0.85" stroke-linecap="round" />
                      <line x1="-8" y1="3" x2="8" y2="3" stroke="rgba(17,17,17,0.22)" stroke-width="0.55" />
                      <text x="0" y="13.5" text-anchor="middle" fill="rgba(17,17,17,0.52)" font-size="6.4" font-weight="500" letter-spacing="0.14em">
                        {{ graphicBrandMark }}
                      </text>
                    </g>

                    <!-- Calm Crowd-Control Flow Dots along Venue Base -->
                    <g>
                      <circle cx="144" cy="112" r="2" stroke="#111111" stroke-width="0.7" :fill="activeVenueTileIndex === 0 ? '#0D72CB' : 'none'" class="transition-all duration-500" />
                      <circle cx="156" cy="112" r="2" stroke="#111111" stroke-width="0.7" :fill="activeVenueTileIndex === 1 ? '#0D72CB' : 'none'" class="transition-all duration-500" />
                      <circle cx="168" cy="112" r="2" stroke="#111111" stroke-width="0.7" :fill="activeVenueTileIndex >= 2 ? '#0D72CB' : 'none'" class="transition-all duration-500" />
                    </g>
                  </g>

                  <!-- Left Gate: SCAN IN Arrow gliding into Venue Portal (707 Blue) -->
                  <g class="reentry-in-arrow">
                    <text x="48" y="67" text-anchor="middle" fill="#0D72CB" font-size="7.4" font-weight="500" letter-spacing="0.08em">
                      {{ isId ? 'SCAN MASUK' : 'SCAN IN' }}
                    </text>
                    <line x1="28" y1="83" x2="88" y2="83" stroke="#0D72CB" stroke-width="1" stroke-linecap="round" />
                    <path d="M81 77.5L88.5 83L81 88.5" stroke="#0D72CB" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" />
                  </g>

                  <!-- Right Gate: SCAN OUT Arrow gliding out of Venue Portal -->
                  <g class="reentry-out-arrow">
                    <text x="264" y="67" text-anchor="middle" fill="#111111" font-size="7.4" font-weight="500" letter-spacing="0.08em">
                      {{ isId ? 'SCAN KELUAR' : 'SCAN OUT' }}
                    </text>
                    <line x1="224" y1="83" x2="284" y2="83" stroke="#111111" stroke-width="0.95" stroke-linecap="round" />
                    <path d="M277 77.5L284.5 83L277 88.5" stroke="#111111" stroke-width="0.95" stroke-linecap="round" stroke-linejoin="round" />
                  </g>

                  <!-- Graceful Curved Re-Entry Return Arc (OUT -> IN) -->
                  <g>
                    <!-- Base hairline track -->
                    <path
                      d="M264 102V138C264 147 256 154 246 154H66C56 154 48 147 48 138V102"
                      stroke="rgba(17,17,17,0.16)"
                      stroke-width="0.65"
                      stroke-linecap="round"
                    />
                    <!-- Animated 707 Blue re-entry flow sweep along return arc -->
                    <path
                      d="M264 102V138C264 147 256 154 246 154H66C56 154 48 147 48 138V102"
                      stroke="#0D72CB"
                      stroke-width="0.95"
                      stroke-linecap="round"
                      stroke-dasharray="78 260"
                      class="reentry-loop-arc"
                    />
                    <!-- Return arrowhead pointing back up into SCAN IN -->
                    <path d="M43.5 107.5L48 101L52.5 107.5" stroke="#0D72CB" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" />
                    <!-- Centered RE-ENTRY Pill resting cleanly on the return arc -->
                    <rect x="114" y="144.5" width="84" height="19" rx="9.5" fill="#f2f2f2" stroke="#0D72CB" stroke-width="0.8" />
                    <text x="156" y="156.5" text-anchor="middle" fill="#0D72CB" font-size="7" font-weight="500" letter-spacing="0.1em">
                      {{ isId ? 'KELUAR-MASUK' : 'RE-ENTRY' }}
                    </text>
                  </g>

                  <!-- Bottom Hairline Note -->
                  <text x="156" y="186" text-anchor="middle" fill="rgba(17,17,17,0.44)" font-size="7" letter-spacing="0.08em">
                    {{ isId ? 'PENGATURAN KAPASITAS · IKUTI ARAHAN PETUGAS' : 'CROWD CONTROL · FOLLOW STAFF GUIDANCE' }}
                  </text>
                </svg>
              </template>

              <!-- PRESET 3: 4 Containerless Architectural 0.85px Hairline Venue Illustrations -->
              <template v-else-if="activeSlide.visualPreset === 'venue_rules'">
                <svg class="w-full max-w-[345px] h-[226px] overflow-visible" viewBox="0 0 316 178" fill="none" aria-hidden="true">
                  <!-- Subtle continuous architectural baseline (0.5px) -->
                  <line x1="12" y1="126" x2="304" y2="126" stroke="rgba(17,17,17,0.14)" stroke-width="0.5" />

                  <!-- Active sliding 1px highlight hairline along baseline -->
                  <line
                    :x1="16 + activeVenueTileIndex * 74"
                    y1="126"
                    :x2="78 + activeVenueTileIndex * 74"
                    y2="126"
                    :stroke="activeVenueTileIndex === 3 ? '#0D72CB' : '#111111'"
                    stroke-width="1"
                    class="transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  />

                  <!-- 1. NO PHOTO / VIDEO (Minimalist Camera + Hairline Slash) -->
                  <g
                    :transform="`translate(47, ${activeVenueTileIndex === 0 ? 60 : 64})`"
                    :opacity="activeVenueTileIndex === 0 ? 1 : 0.34"
                    class="transition-all duration-500"
                  >
                    <path d="M-20 -10H-11L-8 -16H8L11 -10H20C22.2 -10 24 -8.2 24 -6V14C24 16.2 22.2 18 20 18H-20C-22.2 18 -24 16.2 -24 14V-6C-24 -8.2 -22.2 -10 -20 -10Z" stroke="#111111" stroke-width="0.9" stroke-linejoin="round" />
                    <circle cx="0" cy="4" r="8.5" stroke="#111111" stroke-width="0.85" />
                    <circle cx="0" cy="4" r="3.5" stroke="rgba(17,17,17,0.35)" stroke-width="0.55" />
                    <circle cx="15" cy="-4" r="1.2" stroke="#111111" stroke-width="0.6" />
                    <!-- Crisp hairline ban slash -->
                    <line x1="-22" y1="-19" x2="22" y2="23" stroke="#111111" stroke-width="0.95" stroke-linecap="round" />
                  </g>
                  <text
                    x="47"
                    y="148"
                    text-anchor="middle"
                    :fill="activeVenueTileIndex === 0 ? '#111111' : 'rgba(17,17,17,0.42)'"
                    font-size="8.2"
                    font-weight="500"
                    letter-spacing="0.04em"
                  >
                    {{ isId ? 'TANPA FOTO' : 'NO PHOTO' }}
                  </text>
                  <text x="47" y="160" text-anchor="middle" fill="rgba(17,17,17,0.38)" font-size="6.8">
                    {{ isId ? '& Video' : '& Video' }}
                  </text>

                  <!-- 2. NO OUTSIDE F&B (Minimalist Cup + Straw + Hairline Slash) -->
                  <g
                    :transform="`translate(121, ${activeVenueTileIndex === 1 ? 60 : 64})`"
                    :opacity="activeVenueTileIndex === 1 ? 1 : 0.34"
                    class="transition-all duration-500"
                  >
                    <path d="M-12 -8H12L9 20H-9L-12 -8Z" stroke="#111111" stroke-width="0.9" stroke-linejoin="round" />
                    <path d="M-14 -8H14V-12C14 -13.2 13 -14 11.8 -14H-11.8C-13 -14 -14 -13.2 -14 -12V-8Z" stroke="#111111" stroke-width="0.85" />
                    <path d="M2 -14L5 -23H11" stroke="#111111" stroke-width="0.85" stroke-linecap="round" stroke-linejoin="round" />
                    <line x1="-10" y1="3" x2="10" y2="3" stroke="rgba(17,17,17,0.28)" stroke-width="0.55" />
                    <line x1="-20" y1="-19" x2="20" y2="23" stroke="#111111" stroke-width="0.95" stroke-linecap="round" />
                  </g>
                  <text
                    x="121"
                    y="148"
                    text-anchor="middle"
                    :fill="activeVenueTileIndex === 1 ? '#111111' : 'rgba(17,17,17,0.42)'"
                    font-size="8.2"
                    font-weight="500"
                    letter-spacing="0.04em"
                  >
                    {{ isId ? 'TANPA F&B' : 'NO F&B' }}
                  </text>
                  <text x="121" y="160" text-anchor="middle" fill="rgba(17,17,17,0.38)" font-size="6.8">
                    {{ isId ? 'Dari luar' : 'Outside items' }}
                  </text>

                  <!-- 3. NO FITTING ROOM (Minimalist Garment Hanger + Hairline Slash) -->
                  <g
                    :transform="`translate(195, ${activeVenueTileIndex === 2 ? 60 : 64})`"
                    :opacity="activeVenueTileIndex === 2 ? 1 : 0.34"
                    class="transition-all duration-500"
                  >
                    <path d="M-3 -16C-3 -19.5 0 -22 3 -22C6 -22 8 -19.8 8 -17.2C8 -14.5 5 -13.2 2 -11.8V-9" stroke="#111111" stroke-width="0.85" stroke-linecap="round" />
                    <path d="M2 -9L22 7C23.6 8.2 22.8 11 20.6 11H-16.6C-18.8 11 -19.6 8.2 -18 7L2 -9Z" stroke="#111111" stroke-width="0.9" stroke-linejoin="round" />
                    <line x1="-18" y1="-19" x2="22" y2="21" stroke="#111111" stroke-width="0.95" stroke-linecap="round" />
                  </g>
                  <text
                    x="195"
                    y="148"
                    text-anchor="middle"
                    :fill="activeVenueTileIndex === 2 ? '#111111' : 'rgba(17,17,17,0.42)'"
                    font-size="8.2"
                    font-weight="500"
                    letter-spacing="0.04em"
                  >
                    {{ isId ? 'NO FITTING' : 'NO FITTING' }}
                  </text>
                  <text x="195" y="160" text-anchor="middle" fill="rgba(17,17,17,0.38)" font-size="6.8">
                    {{ isId ? 'Tidak tersedia' : 'Not available' }}
                  </text>

                  <!-- 4. FREE BAG DEPOSIT WITH CLAIM CARD (Hairline Bag + 707 Blue Numbered Tag #04) -->
                  <g
                    :transform="`translate(269, ${activeVenueTileIndex === 3 ? 60 : 64})`"
                    :opacity="activeVenueTileIndex === 3 ? 1 : 0.42"
                    class="transition-all duration-500"
                  >
                    <!-- Luggage / Large Bag Outline -->
                    <rect x="-18" y="-8" width="28" height="28" rx="4" stroke="#111111" stroke-width="0.9" />
                    <path d="M-10 -8V-14C-10 -16 -8.5 -17.5 -6.5 -17.5H-1.5C0.5 -17.5 2 -16 2 -14V-8" stroke="#111111" stroke-width="0.85" />
                    <line x1="-10" y1="0" x2="-10" y2="12" stroke="rgba(17,17,17,0.22)" stroke-width="0.55" />
                    <line x1="2" y1="0" x2="2" y2="12" stroke="rgba(17,17,17,0.22)" stroke-width="0.55" />
                    <!-- Claim Card Tag dangling in 707 Blue (0.85px) -->
                    <g class="claim-tag-swing">
                      <line x1="10" y1="-2" x2="15" y2="-2" stroke="#0D72CB" stroke-width="0.7" />
                      <rect x="13" y="-6" width="16" height="22" rx="2.5" fill="#f2f2f2" stroke="#0D72CB" stroke-width="0.9" />
                      <circle cx="21" cy="-2" r="1.2" stroke="#0D72CB" stroke-width="0.6" />
                      <text x="21" y="9" text-anchor="middle" fill="#0D72CB" font-size="6.5" font-weight="500">#04</text>
                    </g>
                  </g>
                  <text
                    x="269"
                    y="148"
                    text-anchor="middle"
                    :fill="activeVenueTileIndex === 3 ? '#0D72CB' : 'rgba(17,17,17,0.42)'"
                    font-size="8.2"
                    font-weight="500"
                    letter-spacing="0.04em"
                  >
                    {{ isId ? 'TITIP TAS' : 'BAG DROP' }}
                  </text>
                  <text x="269" y="160" text-anchor="middle" fill="rgba(13,114,203,0.72)" font-size="6.8">
                    {{ isId ? 'Kartu klaim' : 'Claim card' }}
                  </text>
                </svg>
              </template>

              <!-- PRESET 4: Containerless Hairline Shopping Bag + Paid Receipt + No-Return Final Seal (Zero Overlap) -->
              <template v-else>
                <svg class="w-full max-w-[345px] h-[238px] overflow-visible" viewBox="0 0 296 190" fill="none" aria-hidden="true">
                  <!-- Subtle baseline (0.5px) -->
                  <line x1="36" y1="158" x2="260" y2="158" stroke="rgba(17,17,17,0.14)" stroke-width="0.5" />

                  <!-- Left-Center: Boutique Die-Cut Shopping Bag + Cleanly Emerging Paid Receipt (Zero crossing handle!) -->
                  <g>
                    <!-- Receipt rising smoothly above bag rim (never crossed by a handle arch) -->
                    <g class="receipt-rise-group">
                      <path
                        d="M90 74V22L95 26L100 22L105 26L110 22L115 26L120 22L125 26L130 22L135 26L140 22V74"
                        fill="#f2f2f2"
                        stroke="#111111"
                        stroke-width="0.85"
                        stroke-linejoin="round"
                      />
                      <!-- Crisp itemized receipt hairlines (0.55px) -->
                      <line x1="99" y1="36" x2="120" y2="36" stroke="rgba(17,17,17,0.45)" stroke-width="0.6" />
                      <line x1="126" y1="36" x2="132" y2="36" stroke="rgba(17,17,17,0.45)" stroke-width="0.6" />
                      <line x1="99" y1="43" x2="116" y2="43" stroke="rgba(17,17,17,0.35)" stroke-width="0.6" />
                      <line x1="126" y1="43" x2="132" y2="43" stroke="rgba(17,17,17,0.35)" stroke-width="0.6" />
                      <line x1="99" y1="51" x2="132" y2="51" stroke="rgba(17,17,17,0.18)" stroke-width="0.5" stroke-dasharray="2 2" />
                      <text x="115" y="61" text-anchor="middle" fill="#0D72CB" font-size="6.6" font-weight="500" letter-spacing="0.12em">FINAL</text>
                    </g>

                    <!-- Architectural Boutique Shopping Bag Body (0.95px) -->
                    <path
                      d="M72 72H158L152 158H78L72 72Z"
                      fill="#f2f2f2"
                      stroke="#111111"
                      stroke-width="0.95"
                      stroke-linejoin="round"
                    />
                    <!-- Clean Die-Cut Boutique Handle Slot inside Bag Top (Zero overlap with receipt!) -->
                    <rect x="101" y="81" width="28" height="6.5" rx="3.25" stroke="#111111" stroke-width="0.8" />
                    <!-- Subtle Brand Monogram Hairline Mark on Bag -->
                    <text x="115" y="122" text-anchor="middle" fill="rgba(17,17,17,0.74)" font-size="11" font-weight="500" letter-spacing="0.16em">
                      {{ graphicBrandMark }}
                    </text>
                    <line x1="100" y1="130" x2="130" y2="130" stroke="rgba(17,17,17,0.2)" stroke-width="0.5" />
                  </g>

                  <!-- Right: Hairline No-Exchange / Final Seal Medallion (Lifted cleanly above baseline, zero overlap!) -->
                  <g transform="translate(206, 82)">
                    <!-- Breathing 0.55px outer halo ring -->
                    <circle cx="0" cy="0" r="32" stroke="rgba(13,114,203,0.28)" stroke-width="0.55" class="final-seal-ring" />
                    <!-- Primary 0.9px ring -->
                    <circle cx="0" cy="0" r="22" fill="#f2f2f2" stroke="#0D72CB" stroke-width="0.9" />
                    <!-- Animated Final Check Stroke -->
                    <path
                      d="M-8 0.5L-2.2 6.2L9 -5.2"
                      stroke="#0D72CB"
                      stroke-width="1.05"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      class="seal-check-stroke"
                    />
                    <text x="0" y="46" text-anchor="middle" fill="#111111" font-size="7.6" font-weight="500" letter-spacing="0.1em">
                      {{ isId ? 'TANPA TUKAR' : 'NO EXCHANGE' }}
                    </text>
                    <text x="0" y="58" text-anchor="middle" fill="rgba(17,17,17,0.45)" font-size="6.8" letter-spacing="0.06em">
                      {{ isId ? 'TANPA REFUND' : 'NO REFUND' }}
                    </text>
                  </g>
                </svg>
              </template>
            </div>
          </div>

          <!-- 2. Details Copy Block (EXACTLY 48px under the graphic animation area) -->
          <div :class="showGraphic ? 'mt-[48px]' : 'mt-[24px]'" class="px-[24px] flex flex-col items-start text-left">
            <h2 class="font-707 font-medium text-[24px] leading-[29px] tracking-[-0.02em] uppercase text-black whitespace-pre-line">
              {{ localizedSlide(activeSlide).title }}
            </h2>

            <p
              v-if="localizedSlide(activeSlide).subtitle"
              class="mt-[8px] font-707 text-[13px] leading-[19px] text-[#666666]"
            >
              {{ localizedSlide(activeSlide).subtitle }}
            </p>

            <!-- Crisp Numbered Key Points -->
            <ul class="mt-[18px] w-full flex flex-col gap-[10px]">
              <li
                v-for="(pt, pIdx) in localizedSlide(activeSlide).points"
                :key="pIdx"
                class="flex items-start gap-[10px]"
              >
                <span class="font-707 text-[12px] font-medium tabular-nums text-[#888888] leading-[19px] shrink-0 w-[16px]">
                  {{ pIdx + 1 }}.
                </span>
                <span class="font-707 text-[13px] leading-[19px] text-[#222222] flex-1">
                  {{ pt }}
                </span>
              </li>
            </ul>

            <!-- Quiet Legal Full Policy Trigger on the Final Slide -->
            <button
              v-if="isLastSlide && showFullTermsLink"
              type="button"
              @click.stop="isTermsModalOpen = true"
              class="mt-[18px] inline-flex items-center gap-[4px] bg-transparent border-0 p-0 font-707 text-[12px] font-medium text-[#0D72CB] underline underline-offset-4 hover:opacity-75 cursor-pointer transition-opacity"
            >
              <span>{{ localizedRoot('fullTermsLinkLabel', isId ? 'Baca Syarat & Ketentuan lengkap' : 'Read full Terms & Conditions') }}</span>
              <ChevronRight class="size-[13px] stroke-[2]" />
            </button>
          </div>
        </div>
      </Transition>
    </div>

    <!-- Bottom Sticky Action Area -->
    <div class="shrink-0 w-full bg-[#f2f2f2]">
      <!-- Slides 1..N-1: Edge-to-edge flush-bottom 707 black sticky button (zero bottom gap) -->
      <button
        v-if="!isLastSlide"
        type="button"
        @click.stop="goNext"
        class="w-full h-[56px] rounded-none bg-black hover:bg-[#1a1a1a] active:scale-[0.995] text-white font-707 font-medium text-[13.5px] uppercase tracking-[0.06em] flex items-center justify-center gap-[8px] transition-all cursor-pointer border-0"
      >
        <span>{{ localizedRoot('nextButtonLabel', isId ? 'PAHAM, LANJUT' : 'GOT IT, NEXT') }}</span>
        <ChevronRight class="size-[16px] stroke-[2]" />
      </button>

      <!-- Final Slide: Signature Black → 707 Blue Liquid Bloom Slide-to-Agree Bar -->
      <div v-else class="px-[20px] pt-[8px] pb-[20px]">
        <div
          ref="slideTrackRef"
          class="relative w-full h-[54px] rounded-full overflow-hidden select-none touch-none border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          :class="slideConfirmed
            ? 'bg-[#0D72CB] border-[#0D72CB] shadow-[0_8px_28px_rgba(13,114,203,0.42)]'
            : 'bg-[#e6e6e6] border-black/10'"
        >
          <!-- Black → 707 Blue Liquid Bloom Fill -->
          <div
            class="absolute inset-y-0 left-0 rounded-full pointer-events-none"
            :style="{
              width: slideConfirmed ? '100%' : `${slideKnobSize + slideOffsetPx}px`,
              background: slideConfirmed
                ? '#0D72CB'
                : `linear-gradient(90deg, #000000 0%, ${slideProgress > 0.65 ? '#0D72CB' : '#111111'} 100%)`,
              transition: isDraggingSlide ? 'none' : 'width 420ms cubic-bezier(0.22, 1, 0.36, 1), background 500ms ease'
            }"
          />

          <!-- Centered Label -->
          <div class="absolute inset-0 flex items-center justify-center pointer-events-none px-[58px]">
            <span
              class="font-707 font-medium text-[12px] uppercase tracking-[0.07em] truncate transition-all duration-300"
              :class="slideConfirmed || slideProgress > 0.45 ? 'text-white' : 'text-black/75'"
            >
              {{ slideConfirmed
                ? (isId ? 'DISETUJUI · MELANJUTKAN' : 'AGREED · CONTINUING')
                : localizedRoot('agreeSlideLabel', isId ? 'GESER UNTUK SETUJU & LANJUT' : 'SLIDE TO AGREE & CONTINUE') }}
            </span>
          </div>

          <!-- Draggable Circular Thumb -->
          <div
            @pointerdown.stop="onSlidePointerDown"
            @pointermove.stop="onSlidePointerMove"
            @pointerup.stop="onSlidePointerUp"
            @pointercancel.stop="onSlidePointerUp"
            class="absolute top-[4px] left-[4px] size-[46px] rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing shadow-[0_3px_12px_rgba(0,0,0,0.22)] z-10"
            :class="slideConfirmed ? 'bg-white text-[#0D72CB]' : 'bg-black text-white'"
            :style="{
              transform: `translate3d(${slideOffsetPx}px, 0, 0)`,
              transition: isDraggingSlide ? 'none' : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), background-color 420ms ease, color 420ms ease'
            }"
          >
            <Check v-if="slideConfirmed" class="size-[20px] stroke-[2.5]" />
            <ChevronRight v-else class="size-[20px] stroke-[2.2]" />
          </div>
        </div>
      </div>
    </div>

    <!-- 707 Frosted Bottom Sheet: Full Legal Terms & Conditions (Symmetrical 32px Top & 32px Bottom) -->
    <Transition
      enter-active-class="transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isTermsModalOpen"
        @click.stop="isTermsModalOpen = false"
        class="absolute inset-0 z-[80] bg-black/45 backdrop-blur-[3px] flex flex-col justify-end"
      >
        <div
          @click.stop
          class="apple-bottom-sheet-card relative z-10 w-full apple-frost-strong border-t border-white/60 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] max-h-[85%] flex flex-col overflow-hidden"
        >
          <div class="shrink-0 px-[24px] pt-[32px] pb-[16px] flex flex-col gap-[6px] w-full text-left border-b border-black/[0.08]">
            <h3 class="font-707 font-medium text-heading-h3 text-black uppercase tracking-tight text-left">
              {{ localizedRoot('fullTermsTitle', isId ? 'SYARAT & KETENTUAN' : 'TERMS & CONDITIONS') }}
            </h3>
          </div>
          <div class="flex-1 min-h-0 overflow-y-auto px-[24px] py-[20px] no-scrollbar">
            <div class="flex flex-col divide-y divide-black/[0.08]">
              <section
                v-for="(sec, sIdx) in parsedTermsSections"
                :key="sIdx"
                class="py-[18px] first:pt-0 last:pb-0 flex flex-col gap-[10px]"
              >
                <div v-if="sec.heading" class="flex items-baseline gap-[8px]">
                  <span
                    v-if="sec.number"
                    class="font-707 text-[10.5px] font-medium tabular-nums text-black/35 shrink-0"
                  >
                    {{ sec.number }}
                  </span>
                  <h4 class="font-707 font-medium text-[11.5px] leading-[16px] uppercase tracking-[0.06em] text-black">
                    {{ sec.heading }}
                  </h4>
                </div>
                <ul v-if="sec.items.length > 0" class="flex flex-col gap-[8px]">
                  <li
                    v-for="(item, iIdx) in sec.items"
                    :key="iIdx"
                    class="flex items-start gap-[10px]"
                  >
                    <span class="mt-[8px] size-[3.5px] rounded-full bg-black/35 shrink-0" />
                    <span class="font-707 text-[12.5px] leading-[19.5px] text-[#333333] flex-1">
                      {{ item }}
                    </span>
                  </li>
                </ul>
              </section>
            </div>
          </div>
          <!-- 707 Padded Bottom Close Action -->
          <div class="px-[24px] pt-[12px] pb-[32px] shrink-0 w-full bg-transparent z-20">
            <button
              type="button"
              @click.stop="isTermsModalOpen = false"
              class="apple-cta-btn apple-cta-btn-dark bg-black text-white hover:bg-neutral-900 active:bg-neutral-800 w-full h-[48px] px-[16px] py-[12px] rounded-none flex items-center justify-center font-707 font-medium text-[13.5px] leading-[18px] tracking-normal cursor-pointer border-0 outline-none shadow-none uppercase transition-all"
            >
              <span>{{ isId ? 'TUTUP' : 'CLOSE' }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { ChevronRight, Check } from 'lucide-vue-next';
import type { RulesBriefingSlide } from '../../../types/editor.ts';
import { createDefaultRulesBriefingProps } from '../../../utils/rulesBriefingDefaults.ts';

const props = withDefaults(defineProps<{
  widgetProps: Record<string, any>;
  isLive?: boolean;
  guestLocale?: 'en' | 'id';
}>(), {
  isLive: false,
  guestLocale: 'en'
});

const emit = defineEmits<{
  (e: 'agree'): void;
  (e: 'preview-slide-change', index: number): void;
}>();

const isId = computed(() => props.guestLocale === 'id');
const fallbackDefaults = createDefaultRulesBriefingProps();

const PERMANENT_PRESETS = ['entry_qr', 'session_timer', 'venue_rules', 'sales_final'] as const;

const slides = computed<RulesBriefingSlide[]>(() => {
  const raw = Array.isArray(props.widgetProps?.slides) ? props.widgetProps.slides : [];
  return PERMANENT_PRESETS.map((preset, idx) => {
    const base = fallbackDefaults.slides[idx];
    const custom = raw[idx];
    return {
      ...base,
      ...(custom || {}),
      id: custom?.id || base.id,
      visualPreset: preset
    };
  });
});

const activeIndex = ref<number>(0);

watch(() => props.widgetProps?.editorPreviewSlide, (val) => {
  if (!props.isLive && typeof val === 'number' && val >= 0 && val < slides.value.length && val !== activeIndex.value) {
    activeIndex.value = val;
  }
}, { immediate: true });

watch(slides, (list) => {
  if (activeIndex.value >= list.length) {
    activeIndex.value = Math.max(0, list.length - 1);
  }
});

const activeSlide = computed(() => slides.value[activeIndex.value] || slides.value[0]);
const isLastSlide = computed(() => activeIndex.value >= slides.value.length - 1);
const progressPercent = computed(() => {
  const total = Math.max(1, slides.value.length);
  return Math.min(100, Math.round(((activeIndex.value + 1) / total) * 100));
});

function localizedRoot(key: 'nextButtonLabel' | 'agreeSlideLabel' | 'fullTermsLinkLabel' | 'fullTermsTitle' | 'fullTermsBody', fallback = ''): string {
  if (isId.value) {
    const idVal = props.widgetProps?.i18n?.id?.[key];
    if (typeof idVal === 'string' && idVal.trim()) return idVal;
  }
  const enVal = props.widgetProps?.[key];
  return typeof enVal === 'string' && enVal.trim() ? enVal : fallback;
}

function localizedSlide(s: RulesBriefingSlide) {
  const idCopy = isId.value ? s?.i18n?.id : undefined;
  return {
    eyebrow: (idCopy?.eyebrow && idCopy.eyebrow.trim()) ? idCopy.eyebrow : (s?.eyebrow || ''),
    title: (idCopy?.title && idCopy.title.trim()) ? idCopy.title : (s?.title || ''),
    subtitle: (idCopy?.subtitle && idCopy.subtitle.trim()) ? idCopy.subtitle : (s?.subtitle || ''),
    points: (Array.isArray(idCopy?.points) && idCopy.points.length > 0) ? idCopy.points : (Array.isArray(s?.points) ? s.points : [])
  };
}

const showFullTermsLink = computed(() => props.widgetProps?.showFullTermsLink !== false);
const showProgressBar = computed(() => props.widgetProps?.showProgressBar !== false);
const showGraphic = computed(() => props.widgetProps?.showGraphic !== false);
const isDailyPassMode = computed(() => props.widgetProps?.briefingMode === 'daily_pass');
const graphicBrandMark = computed(() => String(props.widgetProps?.graphicBrandMark || '707').trim().toUpperCase().slice(0, 8) || '707');
const graphicMaxSlots = computed(() => Math.max(1, Math.min(8, Number(props.widgetProps?.graphicMaxSlots) || 4)));
const graphicMaxDays = computed(() => Math.max(1, Math.min(14, Number(props.widgetProps?.graphicMaxDays) || 2)));
const graphicOperatingHours = computed(() => String(props.widgetProps?.graphicOperatingHours || '10:00 – 22:00').trim().slice(0, 18) || '10:00 – 22:00');
const graphicShoppingMinutes = computed(() => Math.max(5, Math.min(180, Number(props.widgetProps?.graphicShoppingMinutes) || 45)));
const graphicCheckoutMinutes = computed(() => Math.max(5, Math.min(60, Number(props.widgetProps?.graphicCheckoutMinutes) || 15)));
const graphicTotalMinutes = computed(() => graphicShoppingMinutes.value + graphicCheckoutMinutes.value);

const dailyPassPills = computed(() => {
  if (graphicMaxDays.value <= 1) {
    return [
      { label: isId.value ? 'HARI 1' : 'DAY 1', x: 174, w: 48 },
      { label: 'RE-ENTRY', x: 228, w: 56 }
    ];
  }
  return [
    { label: isId.value ? 'HARI 1' : 'DAY 1', x: 140, w: 41 },
    { label: isId.value ? 'HARI 2' : 'DAY 2', x: 186, w: 41 },
    { label: 'RE-ENTRY', x: 232, w: 52 }
  ];
});
const activeDailyPillIndex = computed(() => cadenceTick.value % Math.max(1, dailyPassPills.value.length));

// Static precision geometry data
const demoSlotLabels = ['10:00', '11:00', '14:00', '15:00'];
const clockTicks = Array.from({ length: 24 }, (_, idx) => {
  const deg = idx * 15;
  return {
    deg,
    major: idx % 6 === 0,
    isBlue: deg >= 270
  };
});

// Calm rhythmic cadence for Slide 1 (1→4 slots) & Slide 3 (4 venue illustrations)
const cadenceTick = ref(0);
let cadenceTimer: ReturnType<typeof setInterval> | null = null;

const activeSlotCount = computed(() => (cadenceTick.value % 4) + 1);
const activeVenueTileIndex = computed(() => cadenceTick.value % 4);

onMounted(() => {
  cadenceTimer = setInterval(() => {
    cadenceTick.value = (cadenceTick.value + 1) % 16;
  }, 1550);
});

onBeforeUnmount(() => {
  if (cadenceTimer) {
    clearInterval(cadenceTimer);
    cadenceTimer = null;
  }
});

// Strictly one-way forward navigation
function goNext() {
  if (activeIndex.value >= slides.value.length - 1) return;
  activeIndex.value += 1;
  cadenceTick.value = 0;
  if (!props.isLive) {
    emit('preview-slide-change', activeIndex.value);
  }
}

// Horizontal swipe: forward (left swipe) ONLY — strictly one-way, no swipe back
let touchStartX = 0;
let touchStartY = 0;

function onTouchStart(e: TouchEvent) {
  if (isDraggingSlide.value || isTermsModalOpen.value) return;
  const t = e.touches[0];
  if (!t) return;
  touchStartX = t.clientX;
  touchStartY = t.clientY;
}

function onTouchEnd(e: TouchEvent) {
  if (isDraggingSlide.value || isTermsModalOpen.value) return;
  const t = e.changedTouches[0];
  if (!t) return;
  const dx = t.clientX - touchStartX;
  const dy = t.clientY - touchStartY;
  if (dx < -48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
    goNext();
  }
}

// Signature Black → 707 Blue Liquid Bloom Slide-to-Agree (Zoom-Aware)
const slideTrackRef = ref<HTMLElement | null>(null);
const slideKnobSize = 54;
const slideOffsetPx = ref(0);
const isDraggingSlide = ref(false);
const slideConfirmed = ref(false);
let slidePointerId: number | null = null;
let slideStartClientX = 0;
let slideMaxTravel = 240;
let slideZoomScale = 1;

const slideProgress = computed(() => {
  if (slideMaxTravel <= 0) return 0;
  return Math.max(0, Math.min(1, slideOffsetPx.value / slideMaxTravel));
});

function measureSlideTrack() {
  const el = slideTrackRef.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const layoutW = el.offsetWidth || rect.width || 320;
  slideZoomScale = layoutW > 0 && rect.width > 0 ? rect.width / layoutW : 1;
  slideMaxTravel = Math.max(120, layoutW - 54);
}

function onSlidePointerDown(e: PointerEvent) {
  if (slideConfirmed.value) return;
  measureSlideTrack();
  isDraggingSlide.value = true;
  slidePointerId = e.pointerId;
  slideStartClientX = e.clientX;
  try {
    (e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId);
  } catch { /* ignore */ }
}

function onSlidePointerMove(e: PointerEvent) {
  if (!isDraggingSlide.value || slideConfirmed.value) return;
  if (slidePointerId !== null && e.pointerId !== slidePointerId) return;
  const deltaCss = (e.clientX - slideStartClientX) / (slideZoomScale || 1);
  slideOffsetPx.value = Math.max(0, Math.min(slideMaxTravel, deltaCss));
}

function onSlidePointerUp(e: PointerEvent) {
  if (!isDraggingSlide.value) return;
  if (slidePointerId !== null && e.pointerId !== slidePointerId) return;
  isDraggingSlide.value = false;
  slidePointerId = null;

  if (slideProgress.value >= 0.78) {
    slideOffsetPx.value = slideMaxTravel;
    slideConfirmed.value = true;
    setTimeout(() => {
      emit('agree');
      setTimeout(() => {
        slideConfirmed.value = false;
        slideOffsetPx.value = 0;
      }, 450);
    }, 360);
  } else {
    slideOffsetPx.value = 0;
  }
}

watch(activeIndex, () => {
  slideOffsetPx.value = 0;
  slideConfirmed.value = false;
  isDraggingSlide.value = false;
});

// Full Legal Terms Bottom Sheet
const isTermsModalOpen = ref(false);

interface ParsedTermsSection {
  number: string;
  heading: string;
  items: string[];
}

const parsedTermsSections = computed<ParsedTermsSection[]>(() => {
  const raw = localizedRoot('fullTermsBody', '');
  if (!raw.trim()) return [];
  const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const sections: ParsedTermsSection[] = [];
  let current: ParsedTermsSection | null = null;

  for (const line of lines) {
    const headingMatch = /^(\d+)\.\s+(.+)$/.exec(line);
    if (headingMatch && !line.startsWith('•') && !line.startsWith('-')) {
      current = {
        number: headingMatch[1].padStart(2, '0'),
        heading: headingMatch[2].trim(),
        items: []
      };
      sections.push(current);
    } else {
      const cleaned = line.replace(/^[•\-–*]\s*/, '').trim();
      if (!cleaned) continue;
      if (!current) {
        current = { number: '', heading: '', items: [] };
        sections.push(current);
      }
      current.items.push(cleaned);
    }
  }
  return sections;
});
</script>

<style scoped>
/* 2.0 What's New Simultaneous Forward Morph Transition */
.slide-morph-next-enter-active,
.slide-morph-next-leave-active {
  transition:
    opacity 440ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 460ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: opacity, transform;
}

.slide-morph-next-enter-from {
  opacity: 0;
  transform: translate3d(28px, 0, 0) scale(0.985);
}

.slide-morph-next-leave-to {
  opacity: 0;
  transform: translate3d(-24px, 0, 0) scale(0.985);
}

/* Continuous Progress Bar Leading Sheen */
.rules-progress-sheen {
  background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.65) 60%, transparent 100%);
  animation: progress-sheen-pulse 2.2s ease-in-out infinite;
}

@keyframes progress-sheen-pulse {
  0%, 100% { opacity: 0.25; }
  50% { opacity: 0.85; }
}

/* Slide 1: iPhone Present -> Laser Scan -> Gate Lift (3.4s choreography) */
.phone-present-group {
  animation: phone-glide 3.4s cubic-bezier(0.32, 0, 0.2, 1) infinite;
}

@keyframes phone-glide {
  0%, 100% { transform: translateX(0); }
  38%, 74% { transform: translateX(8px); }
}

.phone-qr-laser {
  animation: phone-laser-sweep 3.4s ease-in-out infinite;
}

@keyframes phone-laser-sweep {
  0%, 100% { transform: translateY(0); opacity: 0.35; }
  42% { transform: translateY(42px); opacity: 1; }
  70% { transform: translateY(20px); opacity: 0.7; }
}

.scan-wave-group {
  animation: scan-wave-pulse 3.4s ease-in-out infinite;
}

@keyframes scan-wave-pulse {
  0%, 24% { opacity: 0.14; transform: translateX(-3px); }
  46%, 72% { opacity: 1; transform: translateX(3px); }
  100% { opacity: 0.14; transform: translateX(-3px); }
}

.gate-barrier-arm {
  transform-origin: 220px 86px;
  animation: gate-arm-lift 3.4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

@keyframes gate-arm-lift {
  0%, 44% { transform: rotate(0deg); }
  60%, 86% { transform: rotate(-58deg); }
  100% { transform: rotate(0deg); }
}

.gate-verified-badge {
  transform-origin: 197px 24px;
  animation: gate-badge-bloom 3.4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

@keyframes gate-badge-bloom {
  0%, 46% { opacity: 0.2; transform: scale(0.86); }
  60%, 86% { opacity: 1; transform: scale(1.05); }
  100% { opacity: 0.2; transform: scale(0.86); }
}

/* Slide 2: Chronograph Arc Draw-In + Silky Sweeping Hand */
.timer-arc-shop {
  animation: arc-draw-shop 900ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.timer-arc-pay {
  animation: arc-draw-pay 900ms 180ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes arc-draw-shop {
  from { stroke-dasharray: 0 415; }
  to { stroke-dasharray: 308 415; }
}

@keyframes arc-draw-pay {
  from { stroke-dasharray: 0 415; }
  to { stroke-dasharray: 97 415; }
}

.chrono-hand-sweep {
  transform-origin: 150px 94px;
  animation: chrono-rotate 6.4s linear infinite;
}

@keyframes chrono-rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Slide 3: Gentle Claim Card Tag Sway */
.claim-tag-swing {
  transform-origin: 13px -2px;
  animation: tag-sway 2.8s ease-in-out infinite;
}

@keyframes tag-sway {
  0%, 100% { transform: rotate(-3deg); }
  50% { transform: rotate(5deg); }
}

/* Slide 4: Receipt Emerging + Final Check Draw + Breathing Ring */
.receipt-rise-group {
  animation: receipt-emerge 3.6s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

@keyframes receipt-emerge {
  0%, 100% { transform: translateY(8px); }
  45%, 78% { transform: translateY(-2px); }
}

.seal-check-stroke {
  stroke-dasharray: 28;
  stroke-dashoffset: 28;
  animation: seal-check-draw 800ms 140ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes seal-check-draw {
  to { stroke-dashoffset: 0; }
}

.final-seal-ring {
  transform-origin: 0 0;
  animation: seal-ring-breathe 2.8s ease-in-out infinite;
}

@keyframes seal-ring-breathe {
  0%, 100% { transform: scale(0.94); opacity: 0.25; }
  50% { transform: scale(1.08); opacity: 0.78; }
}

/* Slide 2B (Daily Pass): Open Venue Portal -> Scan IN -> Shop -> Scan OUT -> Re-Entry Loop (3.8s choreography) */
.reentry-live-dot {
  animation: reentry-dot-pulse 2.2s ease-in-out infinite;
}

@keyframes reentry-dot-pulse {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
}

.reentry-bag-float {
  animation: reentry-bag-glide 3.8s cubic-bezier(0.32, 0, 0.2, 1) infinite;
}

@keyframes reentry-bag-glide {
  0%, 100% { transform: translate(156px, 78px); }
  45%, 65% { transform: translate(156px, 74px); }
}

.reentry-in-arrow {
  animation: reentry-in-nudge 3.8s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

@keyframes reentry-in-nudge {
  0%, 100% { transform: translateX(-3px); opacity: 0.5; }
  22%, 44% { transform: translateX(3px); opacity: 1; }
  62% { transform: translateX(-2px); opacity: 0.45; }
}

.reentry-out-arrow {
  animation: reentry-out-nudge 3.8s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

@keyframes reentry-out-nudge {
  0%, 34% { transform: translateX(-3px); opacity: 0.4; }
  54%, 76% { transform: translateX(3px); opacity: 1; }
  100% { transform: translateX(-3px); opacity: 0.4; }
}

.reentry-loop-arc {
  animation: reentry-loop-sweep 3.8s linear infinite;
}

@keyframes reentry-loop-sweep {
  0% { stroke-dashoffset: 260; }
  100% { stroke-dashoffset: -78; }
}

@media (prefers-reduced-motion: reduce) {
  .phone-present-group,
  .phone-qr-laser,
  .scan-wave-group,
  .gate-barrier-arm,
  .gate-verified-badge,
  .timer-arc-shop,
  .timer-arc-pay,
  .chrono-hand-sweep,
  .reentry-live-dot,
  .reentry-bag-float,
  .reentry-in-arrow,
  .reentry-out-arrow,
  .reentry-loop-arc,
  .claim-tag-swing,
  .receipt-rise-group,
  .seal-check-stroke,
  .final-seal-ring,
  .rules-progress-sheen {
    animation: none !important;
    stroke-dashoffset: 0 !important;
  }
}
</style>
