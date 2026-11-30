<template>
  <Transition name="loading-curtain-fade">
    <div
      v-if="editorStore.isProjectLoading"
      :key="animationKey"
      class="pload-overlay fixed inset-0 z-[99999] overflow-hidden select-none pointer-events-auto font-sans flex flex-col items-center justify-between"
      :class="[
        isDark ? 'is-dark' : 'is-light',
        { 'is-entered': hasEntered, 'is-locked': allLocked }
      ]"
      data-node-id="224:9099"
      data-name="Project Loading Curtain"
      role="status"
      aria-live="polite"
      aria-label="Opening 707 Design Studio Editor"
    >
      <!-- Subtle 707 Studio Blue Atmospheric Backlight (blooms softly on exact logo lock) -->
      <div class="pload-backlight" aria-hidden="true">
        <div class="pload-orb-a" />
        <div class="pload-orb-b" />
      </div>

      <!-- Anti-Banding Film Grain -->
      <div class="pload-grain" aria-hidden="true" />

      <!-- Top Spacer (keeps Craft Logo dead-centered vertically) -->
      <div class="relative z-10 h-[84px] w-full shrink-0" />

      <!-- Centerpiece: Official 707 DESIGN STUDIO Craft Morph Logo Animation -->
      <div class="pload-center-stage relative z-10 flex flex-col items-center justify-center px-6">
        <div class="pload-lockup" :class="{ 'is-visible': logoVisible }">
          <!-- Official Crisp 707 Mark (reveals on exact 707 lock beat) -->
          <img
            src="/assets/707-mark-only.svg"
            alt="707"
            class="pload-official-707"
            :class="[isDark ? 'is-dark' : 'is-light', { 'is-locked': mark707Locked }]"
          />

          <!-- Master Vector Stage (exact 282.21 x 50.88 coordinate system) -->
          <svg
            class="pload-master-svg"
            viewBox="0 0 282.21 50.88"
            overflow="visible"
            aria-label="707 Design Studio"
          >
            <defs>
              <linearGradient id="pload-grad-neon-tube" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#22D3EE" />
                <stop offset="50%" stop-color="#E879F9" />
                <stop offset="100%" stop-color="#FACC15" />
              </linearGradient>
              <linearGradient id="pload-grad-rainbow-ring" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#38BDF8" />
                <stop offset="28%" stop-color="#A855F7" />
                <stop offset="56%" stop-color="#FB7185" />
                <stop offset="82%" stop-color="#FACC15" />
                <stop offset="100%" stop-color="#4ADE80" />
              </linearGradient>
              <linearGradient id="pload-grad-gold-clay" x1="15%" y1="0%" x2="85%" y2="100%">
                <stop offset="0%" stop-color="#FEF08A" />
                <stop offset="48%" stop-color="#FACC15" />
                <stop offset="100%" stop-color="#F97316" />
              </linearGradient>
              <linearGradient id="pload-grad-coral-hot" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#FB7185" />
                <stop offset="55%" stop-color="#FF3B5C" />
                <stop offset="100%" stop-color="#F97316" />
              </linearGradient>
              <linearGradient id="pload-grad-707-electric" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#60A5FA" />
                <stop offset="50%" stop-color="#0D72CB" />
                <stop offset="100%" stop-color="#38BDF8" />
              </linearGradient>
              <linearGradient id="pload-grad-mint-teal" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#A3FF12" />
                <stop offset="52%" stop-color="#2DD4BF" />
                <stop offset="100%" stop-color="#06B6D4" />
              </linearGradient>
              <linearGradient id="pload-grad-violet-pink" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#C084FC" />
                <stop offset="55%" stop-color="#EC4899" />
                <stop offset="100%" stop-color="#FB923C" />
              </linearGradient>
              <radialGradient id="pload-grad-glass-core" cx="35%" cy="30%" r="70%">
                <stop offset="0%" :stop-color="isDark ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.92)'" />
                <stop offset="55%" :stop-color="isDark ? 'rgba(22,28,48,0.72)' : 'rgba(226,232,240,0.72)'" />
                <stop offset="100%" :stop-color="isDark ? 'rgba(5,7,14,0.94)' : 'rgba(148,163,184,0.34)'" />
              </radialGradient>
              <filter id="pload-glow-soft" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="1.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <!-- 707 CREATIVE CRAFT MORPH OVERLAY -->
            <g v-if="!mark707Locked" class="craft-707-group">
              <!-- LEFT "7" -->
              <g :transform="slotTransform('m7a')">
                <g v-if="slotFrame.m7a === 0" filter="url(#pload-glow-soft)">
                  <line x1="2" y1="9" x2="50" y2="9" stroke="#38BDF8" stroke-width="0.7" stroke-dasharray="1.8 1.4" opacity="0.85" />
                  <path d="M8,9 H44 L19,45" fill="none" stroke="url(#pload-grad-neon-tube)" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round" />
                  <rect x="6" y="7" width="4" height="4" fill="#FFFFFF" stroke="#0D72CB" stroke-width="0.8" />
                  <rect x="42" y="7" width="4" height="4" fill="#FFFFFF" stroke="#E879F9" stroke-width="0.8" />
                  <rect x="17" y="43" width="4" height="4" fill="#FFFFFF" stroke="#FACC15" stroke-width="0.8" />
                  <circle cx="2" cy="9" r="1.5" fill="#38BDF8" />
                  <circle cx="50" cy="9" r="1.5" fill="#38BDF8" />
                </g>
                <g v-else-if="slotFrame.m7a === 1">
                  <rect x="7" y="5" width="38" height="7.5" rx="1.2" fill="url(#pload-grad-coral-hot)" />
                  <rect x="35" y="13.5" width="9" height="7" rx="1" fill="#FF3B5C" />
                  <rect x="28" y="21.5" width="9" height="7" rx="1" fill="#FB7185" />
                  <rect x="21" y="29.5" width="9" height="7" rx="1" fill="#F97316" />
                  <rect x="14" y="37.5" width="10" height="8" rx="1.2" fill="#FACC15" />
                  <rect x="9" y="7" width="14" height="2" rx="1" fill="rgba(255,255,255,0.65)" />
                </g>
                <g v-else filter="url(#pload-glow-soft)">
                  <polygon points="7,6 45,6 45,13 24,46 14,46 34,14 7,14" :fill="isDark ? 'rgba(163,255,18,0.12)' : 'rgba(5,150,105,0.12)'" :stroke="limeAccent" stroke-width="1.4" />
                  <line x1="7" y1="2" x2="45" y2="2" :stroke="limeAccent" stroke-width="0.6" opacity="0.7" />
                  <line x1="7" y1="0.5" x2="7" y2="3.5" :stroke="limeAccent" stroke-width="0.8" />
                  <line x1="45" y1="0.5" x2="45" y2="3.5" :stroke="limeAccent" stroke-width="0.8" />
                  <circle cx="39" cy="10" r="1.8" :fill="craftInk" />
                </g>
              </g>

              <!-- CENTER "0" -->
              <g :transform="slotTransform('m0')">
                <g v-if="slotFrame.m0 === 0" filter="url(#pload-glow-soft)">
                  <ellipse cx="80" cy="25.5" rx="23.5" ry="20.5" fill="url(#pload-grad-glass-core)" stroke="url(#pload-grad-rainbow-ring)" stroke-width="4.2" />
                  <ellipse cx="80" cy="25.5" rx="13.5" ry="11.5" fill="none" :stroke="isDark ? 'rgba(255,255,255,0.22)' : 'rgba(17,17,17,0.12)'" stroke-width="0.9" />
                  <path d="M64,15.5 C68,9.8 76,8.2 84,9.5" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" opacity="0.9" />
                  <circle cx="93" cy="36" r="2.2" fill="#38BDF8" opacity="0.85" />
                </g>
                <g v-else-if="slotFrame.m0 === 1">
                  <ellipse cx="80" cy="26" rx="23" ry="19.5" fill="url(#pload-grad-gold-clay)" />
                  <ellipse cx="80" cy="26" rx="10.5" ry="9" :fill="canvasBg" />
                  <path d="M64,17 C67,12.2 74,10.5 81,11" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity="0.88" />
                  <circle cx="94" cy="17" r="2" fill="#FEF08A" />
                </g>
                <g v-else filter="url(#pload-glow-soft)">
                  <ellipse cx="80" cy="25.5" rx="23" ry="20" fill="rgba(13,114,203,0.16)" stroke="url(#pload-grad-707-electric)" stroke-width="3.6" />
                  <ellipse cx="80" cy="25.5" rx="15" ry="12.5" fill="none" stroke="#A855F7" stroke-width="1.6" stroke-dasharray="6 3" />
                  <ellipse cx="80" cy="25.5" rx="7" ry="6" fill="none" stroke="#38BDF8" stroke-width="1.4" />
                  <line x1="59" y1="39" x2="101" y2="12" :stroke="craftInk" stroke-width="1.1" opacity="0.7" />
                </g>
              </g>

              <!-- RIGHT "7" -->
              <g :transform="slotTransform('m7b')">
                <g v-if="slotFrame.m7b === 0">
                  <polygon
                    points="134,1 141,6 150,4 152,13 159,19 154,27 158,36 149,40 146,49 136,45 128,50 123,42 114,41 116,32 109,25 116,18 113,9 123,8 127,2"
                    fill="#06B6D4"
                    stroke="#FACC15"
                    stroke-width="2.1"
                    stroke-linejoin="round"
                  />
                  <path d="M122,14 H147 L130,39" fill="none" stroke="#FFFFFF" stroke-width="5.8" stroke-linecap="round" stroke-linejoin="round" />
                </g>
                <g v-else-if="slotFrame.m7b === 1" filter="url(#pload-glow-soft)">
                  <path d="M114,11 C124,7 139,8 151,10 C142,20 133,33 125,46" fill="none" stroke="url(#pload-grad-violet-pink)" stroke-width="7.8" stroke-linecap="round" stroke-linejoin="round" />
                  <circle cx="153" cy="18" r="2.6" fill="#EC4899" />
                  <circle cx="118" cy="20" r="1.6" fill="#FACC15" />
                </g>
                <g v-else>
                  <polygon points="116,7 154,7 154,13.5 133,46 123,46 143,14 116,14" fill="#38BDF8" opacity="0.85" transform="translate(-2.5, -1.5)" />
                  <polygon points="116,7 154,7 154,13.5 133,46 123,46 143,14 116,14" fill="#FB7185" opacity="0.85" transform="translate(2.5, 1.5)" />
                  <polygon points="116,7 154,7 154,13.5 133,46 123,46 143,14 116,14" :fill="craftInk" />
                </g>
              </g>
            </g>

            <!-- ROW 1: D E S I G N -->
            <!-- D -->
            <g v-if="!lockedSlots.d1" :transform="slotTransform('d1')">
              <g v-if="slotFrame.d1 === 0" filter="url(#pload-glow-soft)">
                <path d="M182,3.2 H189.5 C195.2,3.2 197.5,7 197.5,12.3 C197.5,17.6 195.2,21.4 189.5,21.4 H182 Z" fill="none" stroke="url(#pload-grad-violet-pink)" stroke-width="3.2" stroke-linejoin="round" />
                <rect x="195.8" y="10.8" width="3.2" height="3.2" fill="#FFFFFF" stroke="#EC4899" stroke-width="0.7" />
              </g>
              <g v-else-if="slotFrame.d1 === 1">
                <path d="M180.8,2.2 H190 C195.8,2.2 198.2,6.2 198.2,12.3 C198.2,18.4 195.8,22.4 190,22.4 H180.8 Z" fill="url(#pload-grad-707-electric)" />
                <path d="M185.6,6.8 H189.4 C192.2,6.8 193.4,9 193.4,12.3 C193.4,15.6 192.2,17.8 189.4,17.8 H185.6 Z" :fill="canvasBg" />
              </g>
              <g v-else>
                <path d="M181.5,2.5 H190 C195.2,2.5 197.8,6.5 197.8,12.3 C197.8,18.1 195.2,22.1 190,22.1 H181.5 Z" fill="rgba(250,204,21,0.18)" stroke="#D97706" stroke-width="1.6" />
                <line x1="179" y1="12.3" x2="200" y2="12.3" stroke="#D97706" stroke-width="0.7" stroke-dasharray="1.5 1.5" />
              </g>
            </g>
            <path
              v-else
              class="pload-official-glyph"
              d="M187.89,1.42c3.35,0,5.93.85,7.74,2.56,1.81,1.71,2.71,4.31,2.71,7.8,0,1.83-.2,3.45-.61,4.86s-1.04,2.6-1.89,3.57c-.85.97-1.94,1.7-3.26,2.21-1.32.51-2.89.76-4.69.76h-7.47V1.42h7.47ZM188.13,20.74c.32,0,.73-.03,1.22-.08s1.01-.17,1.55-.37c.55-.19,1.09-.47,1.63-.84.54-.37,1.02-.86,1.45-1.49.43-.63.78-1.42,1.05-2.36.27-.94.41-2.09.41-3.43s-.13-2.46-.38-3.49c-.25-1.03-.67-1.9-1.25-2.62-.58-.72-1.33-1.27-2.24-1.65-.92-.38-2.04-.56-3.38-.56h-4.88v16.89h4.82Z"
            />

            <!-- E -->
            <g v-if="!lockedSlots.e1" :transform="slotTransform('e1')">
              <g v-if="slotFrame.e1 === 0" filter="url(#pload-glow-soft)">
                <rect x="200.5" y="2.2" width="3.2" height="20.4" rx="1.6" fill="#22C55E" />
                <rect x="200.5" y="2.2" width="14.2" height="4.2" rx="2.1" fill="#A3FF12" />
                <rect x="200.5" y="10.2" width="11.4" height="4.2" rx="2.1" fill="#4ADE80" />
                <rect x="200.5" y="18.4" width="14.2" height="4.2" rx="2.1" fill="#2DD4BF" />
              </g>
              <g v-else-if="slotFrame.e1 === 1">
                <path d="M214.8,2.2 H200.5 V22.6 H214.8 V17.8 H205.5 V14.5 H213.2 V10.1 H205.5 V7 H214.8 Z" fill="url(#pload-grad-coral-hot)" />
                <circle cx="214" cy="4.6" r="1.4" fill="#FFFFFF" />
              </g>
              <g v-else>
                <line x1="202" y1="2.5" x2="202" y2="22.5" stroke="#38BDF8" stroke-width="2" stroke-linecap="round" />
                <line x1="202" y1="4" x2="214.5" y2="4" stroke="#38BDF8" stroke-width="2" stroke-linecap="round" />
                <line x1="202" y1="12.3" x2="212" y2="12.3" stroke="#E879F9" stroke-width="2" stroke-linecap="round" />
                <line x1="202" y1="20.8" x2="214.5" y2="20.8" stroke="#38BDF8" stroke-width="2" stroke-linecap="round" />
                <circle cx="212" cy="12.3" r="2.2" fill="#FFFFFF" />
              </g>
            </g>
            <path
              v-else
              class="pload-official-glyph"
              d="M215.08,1.42v2.44h-12.13v6.92h11.31v2.44h-11.31v7.53h12.22v2.44h-15.12V1.42h15.03Z"
            />

            <!-- S -->
            <g v-if="!lockedSlots.s1" :transform="slotTransform('s1')">
              <g v-if="slotFrame.s1 === 0">
                <polygon
                  points="224,0.2 227.5,2.8 231.5,2 232.2,6.2 235,9.5 232,13 234.2,17.2 230.2,19.8 228.5,24 224,22.2 219.8,24.2 217.8,20 214,17.5 216,13.2 213.2,9.5 216.5,6.2 217,2.2 221,2.8"
                  fill="#06B6D4"
                  stroke="#FACC15"
                  stroke-width="1.4"
                  stroke-linejoin="round"
                />
                <path d="M228,7.4 C226.2,5.5 220.6,5.8 220.6,9 C220.6,12 228.4,11.6 228.4,15.6 C228.4,19 221.8,19.4 219.6,17.2" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" />
              </g>
              <g v-else-if="slotFrame.s1 === 1" filter="url(#pload-glow-soft)">
                <path d="M229.8,5.4 C227.5,2.2 218.8,2.4 218.8,7.2 C218.8,11.8 230.5,11.4 230.5,17 C230.5,22 220.8,22.6 217.8,19" fill="none" stroke="url(#pload-grad-neon-tube)" stroke-width="3.6" stroke-linecap="round" />
              </g>
              <g v-else>
                <rect x="218" y="2" width="12" height="3.8" rx="0.8" fill="#FF3B5C" />
                <rect x="217" y="6.2" width="4.5" height="4.2" rx="0.8" fill="#FB7185" />
                <rect x="218" y="10.6" width="12" height="3.8" rx="0.8" fill="#F97316" />
                <rect x="226.5" y="14.8" width="4.5" height="4.2" rx="0.8" fill="#FACC15" />
                <rect x="217.5" y="19.2" width="12.5" height="3.8" rx="0.8" fill="#FB7185" />
              </g>
            </g>
            <path
              v-else
              class="pload-official-glyph"
              d="M227.74,4.39c-.97-.7-2.2-1.05-3.7-1.05-.61,0-1.21.06-1.8.18-.59.12-1.11.32-1.57.61s-.82.67-1.1,1.14c-.27.48-.41,1.07-.41,1.78,0,.67.2,1.21.59,1.63.4.42.92.76,1.58,1.02.66.26,1.41.48,2.24.66.83.17,1.68.36,2.55.56s1.71.44,2.54.72c.83.27,1.58.65,2.24,1.11.66.47,1.19,1.06,1.59,1.77.4.71.59,1.61.59,2.68,0,1.16-.26,2.15-.78,2.97-.52.82-1.18,1.49-2,2.01-.81.52-1.72.89-2.73,1.13-1.01.23-2.01.35-3,.35-1.22,0-2.37-.15-3.46-.46-1.09-.3-2.04-.77-2.87-1.39-.82-.62-1.47-1.41-1.95-2.38-.48-.96-.72-2.11-.72-3.43h2.74c0,.91.18,1.7.53,2.36.36.66.82,1.2,1.4,1.63.58.43,1.25.74,2.03.94.77.2,1.56.3,2.38.3.65,0,1.3-.06,1.97-.18.66-.12,1.25-.33,1.78-.62.53-.29.96-.7,1.28-1.2.32-.51.49-1.16.49-1.95,0-.75-.2-1.36-.59-1.83-.4-.47-.93-.85-1.59-1.14-.66-.29-1.41-.53-2.24-.72-.83-.18-1.68-.37-2.55-.56-.86-.19-1.71-.42-2.54-.67-.83-.25-1.58-.59-2.24-1.01-.66-.42-1.19-.95-1.59-1.62-.4-.66-.59-1.49-.59-2.48,0-1.1.22-2.05.67-2.85.45-.8,1.04-1.46,1.78-1.98.74-.52,1.59-.9,2.53-1.16.94-.25,1.91-.38,2.91-.38,1.12,0,2.15.13,3.11.4.95.26,1.79.68,2.51,1.25.72.57,1.29,1.29,1.71,2.15.42.86.64,1.89.69,3.09h-2.74c-.16-1.56-.73-2.7-1.69-3.4Z"
            />

            <!-- I -->
            <g v-if="!lockedSlots.i1" :transform="slotTransform('i1')">
              <g v-if="slotFrame.i1 === 0">
                <rect x="233.2" y="1.8" width="6.4" height="21.2" rx="2" fill="#0B1220" stroke="#38BDF8" stroke-width="1.2" />
                <rect x="234.6" y="3.8" width="3.6" height="1.2" rx="0.6" fill="#FFFFFF" opacity="0.85" />
                <rect x="234.4" y="7" width="4" height="7" rx="0.8" fill="url(#pload-grad-707-electric)" />
                <rect x="234.8" y="18.6" width="3.2" height="1.4" rx="0.7" fill="#4ADE80" />
              </g>
              <g v-else-if="slotFrame.i1 === 1" filter="url(#pload-glow-soft)">
                <rect x="235.1" y="2" width="2.5" height="20.5" rx="1.25" fill="#EC4899" />
                <circle cx="236.35" cy="9.5" r="2.7" fill="#FFFFFF" stroke="#EC4899" stroke-width="1" />
              </g>
              <g v-else filter="url(#pload-glow-soft)">
                <rect x="234.8" y="1.6" width="3.2" height="21.4" rx="1.6" fill="url(#pload-grad-gold-clay)" />
              </g>
            </g>
            <path
              v-else
              class="pload-official-glyph"
              d="M237.79,1.42v21.76h-2.9V1.42h2.9Z"
            />

            <!-- G -->
            <g v-if="!lockedSlots.g1" :transform="slotTransform('g1')">
              <g v-if="slotFrame.g1 === 0" filter="url(#pload-glow-soft)">
                <path d="M258,7.4 C256,3.6 252.8,2.2 249.6,2.2 C244.4,2.2 241.6,6.4 241.6,12.3 C241.6,18.2 244.6,22.4 250.2,22.4 C255,22.4 258.4,19 258.4,13.6 H251" fill="none" stroke="url(#pload-grad-rainbow-ring)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
                <circle cx="251" cy="13.6" r="1.7" :fill="craftInk" />
              </g>
              <g v-else-if="slotFrame.g1 === 1">
                <circle cx="250.3" cy="12.3" r="9.4" :fill="isDark ? 'rgba(163,255,18,0.14)' : 'rgba(5,150,105,0.12)'" :stroke="limeAccent" stroke-width="2.4" />
                <line x1="250.3" y1="12.3" x2="259.5" y2="12.3" :stroke="limeAccent" stroke-width="2.6" stroke-linecap="round" />
                <circle cx="250.3" cy="12.3" r="2.2" :fill="craftInk" />
              </g>
              <g v-else>
                <path d="M258.5,8 C257,3.5 253.8,1.8 249.8,1.8 C244.2,1.8 241.2,6.2 241.2,12.3 C241.2,18.4 244.4,22.8 250.4,22.8 C255.6,22.8 259,19.4 259,13.6 V11.4 H250.2 V15.2 H254.6 C254.1,17.8 252.4,19 250.2,19 C247,19 245.5,16.4 245.5,12.3 C245.5,8.2 247.2,5.6 250.2,5.6 C252.2,5.6 253.6,6.6 254.3,8 Z" fill="url(#pload-grad-coral-hot)" />
              </g>
            </g>
            <path
              v-else
              class="pload-official-glyph"
              d="M253.94,22.92c-1.26.5-2.53.75-3.81.75-1.63,0-3.08-.3-4.36-.9-1.28-.6-2.37-1.41-3.26-2.42-.9-1.02-1.58-2.18-2.04-3.51-.47-1.32-.7-2.69-.7-4.11,0-1.59.22-3.09.66-4.53.44-1.43,1.09-2.69,1.95-3.76.86-1.08,1.94-1.94,3.23-2.58,1.29-.64,2.8-.96,4.53-.96,1.18,0,2.29.14,3.34.41,1.05.27,1.98.71,2.8,1.3.82.59,1.51,1.34,2.07,2.24.56.9.94,2,1.14,3.28h-2.9c-.14-.83-.41-1.55-.79-2.15-.39-.6-.86-1.09-1.43-1.48-.57-.39-1.21-.68-1.94-.87s-1.49-.29-2.3-.29c-1.32,0-2.45.26-3.4.79-.95.53-1.72,1.22-2.32,2.09-.6.86-1.04,1.85-1.33,2.96s-.43,2.24-.43,3.4.16,2.23.49,3.28c.32,1.05.8,1.97,1.43,2.77s1.41,1.44,2.33,1.92c.92.48,2,.72,3.22.72,1.14,0,2.14-.18,3.02-.55s1.61-.87,2.21-1.51c.6-.64,1.05-1.39,1.36-2.26.3-.86.44-1.79.4-2.79h-6.95v-2.44h9.54v11.46h-1.83l-.76-2.71c-.85,1.14-1.91,1.96-3.17,2.45Z"
            />

            <!-- N -->
            <g v-if="!lockedSlots.n1" :transform="slotTransform('n1')">
              <g v-if="slotFrame.n1 === 0" filter="url(#pload-glow-soft)">
                <polyline points="264,22 264,3 277.5,22 277.5,3" fill="none" stroke="url(#pload-grad-707-electric)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
                <rect x="262.4" y="1.4" width="3.2" height="3.2" fill="#FFFFFF" stroke="#0D72CB" stroke-width="0.7" />
                <rect x="262.4" y="20.4" width="3.2" height="3.2" fill="#FFFFFF" stroke="#0D72CB" stroke-width="0.7" />
                <rect x="275.9" y="1.4" width="3.2" height="3.2" fill="#FFFFFF" stroke="#38BDF8" stroke-width="0.7" />
                <rect x="275.9" y="20.4" width="3.2" height="3.2" fill="#FFFFFF" stroke="#38BDF8" stroke-width="0.7" />
              </g>
              <g v-else-if="slotFrame.n1 === 1">
                <polyline points="264,22 264,3.2 277.5,21.5 277.5,3.2" fill="none" stroke="url(#pload-grad-mint-teal)" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" />
              </g>
              <g v-else>
                <rect x="262.5" y="2.2" width="4" height="20.4" rx="1" fill="#FB7185" />
                <rect x="275" y="2.2" width="4" height="20.4" rx="1" fill="#FACC15" />
                <line x1="264.5" y1="3.8" x2="277" y2="20.8" :stroke="craftInk" stroke-width="3.4" stroke-linecap="round" />
              </g>
            </g>
            <path
              v-else
              class="pload-official-glyph"
              d="M265.19,1.42l11.46,17.65h.06V1.42h2.74v21.76h-3.17l-11.37-17.47h-.06v17.47h-2.74V1.42h3.08Z"
            />

            <!-- ROW 2: S T U D I O -->
            <!-- S -->
            <g v-if="!lockedSlots.s2" :transform="slotTransform('s2')">
              <g v-if="slotFrame.s2 === 0" filter="url(#pload-glow-soft)">
                <path d="M175.4,32 C173,28.4 163.8,28.8 163.8,33.6 C163.8,38.4 176.2,37.8 176.2,43.6 C176.2,48.6 165.8,49.4 162.8,45.6" fill="none" stroke="url(#pload-grad-violet-pink)" stroke-width="3.8" stroke-linecap="round" />
              </g>
              <g v-else-if="slotFrame.s2 === 1">
                <rect x="161.6" y="28.2" width="15.2" height="20.6" rx="7.6" :fill="isDark ? 'rgba(45,212,191,0.18)' : 'rgba(5,150,105,0.14)'" :stroke="limeAccent" stroke-width="1.6" />
                <path d="M173.4,33 C171.6,31 165.2,31.2 165.2,34.8 C165.2,38 173.6,37.8 173.6,41.8 C173.6,45.2 166.8,45.8 164.8,43.4" fill="none" :stroke="craftInk" stroke-width="2.3" stroke-linecap="round" />
              </g>
              <g v-else filter="url(#pload-glow-soft)">
                <path d="M175,31.6 C172,28.6 164,29.2 164,33.8 C164,38.4 175.6,38.2 175.6,43.8 C175.6,48.4 166,49 163.2,45.6" fill="none" stroke="url(#pload-grad-gold-clay)" stroke-width="3.4" stroke-linecap="round" />
              </g>
            </g>
            <path
              v-else
              class="pload-official-glyph"
              d="M176.25,33.92c-.04-.93-.24-1.75-.59-2.44-.36-.69-.84-1.27-1.45-1.74-.61-.47-1.34-.82-2.18-1.05-.84-.23-1.76-.35-2.76-.35-.61,0-1.27.07-1.97.21-.7.14-1.35.39-1.95.75-.6.36-1.09.83-1.48,1.43-.39.6-.58,1.35-.58,2.24s.21,1.59.64,2.13c.43.55.98.99,1.68,1.33.69.34,1.48.6,2.38.81.89.2,1.8.4,2.71.58.93.18,1.84.4,2.73.66s1.68.6,2.38,1.04c.7.44,1.26,1.01,1.69,1.71.43.7.64,1.58.64,2.64,0,1.14-.24,2.09-.73,2.87s-1.1,1.4-1.84,1.89-1.57.84-2.47,1.05c-.9.21-1.77.32-2.61.32-1.28,0-2.48-.14-3.6-.41s-2.09-.72-2.93-1.34c-.83-.62-1.49-1.42-1.97-2.39s-.71-2.16-.69-3.57h1.34c-.06,1.2.11,2.21.52,3.03.41.82.97,1.5,1.69,2.03s1.57.91,2.55,1.14c.97.23,2,.35,3.08.35.65,0,1.35-.08,2.09-.24s1.42-.44,2.04-.82c.62-.39,1.14-.89,1.55-1.52s.62-1.42.62-2.38-.21-1.66-.64-2.24c-.43-.58-.99-1.05-1.69-1.4-.7-.36-1.49-.64-2.38-.85-.88-.21-1.79-.41-2.73-.59-.91-.18-1.82-.4-2.71-.64-.89-.24-1.69-.57-2.38-.99-.69-.42-1.25-.95-1.68-1.62-.43-.66-.64-1.51-.64-2.55s.22-1.93.66-2.67c.44-.74,1.01-1.34,1.71-1.8.7-.46,1.49-.79,2.36-1.01.87-.21,1.74-.32,2.59-.32,1.14,0,2.2.13,3.18.38s1.85.65,2.59,1.19c.74.54,1.34,1.23,1.78,2.09.45.85.7,1.88.76,3.08h-1.34Z"
            />

            <!-- T -->
            <g v-if="!lockedSlots.t2" :transform="slotTransform('t2')">
              <g v-if="slotFrame.t2 === 0" filter="url(#pload-glow-soft)">
                <rect x="178.4" y="28" width="16.4" height="3.8" rx="1.2" fill="#38BDF8" />
                <rect x="184.7" y="30.5" width="3.8" height="18.6" rx="1.2" fill="url(#pload-grad-707-electric)" />
                <line x1="181" y1="28.6" x2="181" y2="30.8" stroke="#000000" stroke-width="0.7" />
                <line x1="186.6" y1="28.6" x2="186.6" y2="30.8" stroke="#000000" stroke-width="0.7" />
                <line x1="192" y1="28.6" x2="192" y2="30.8" stroke="#000000" stroke-width="0.7" />
              </g>
              <g v-else-if="slotFrame.t2 === 1">
                <path d="M179.4,29.2 H195.4 V33.2 H189.4 V50 H185.4 V33.2 H179.4 Z" fill="#FACC15" opacity="0.8" />
                <path d="M178.2,28 H194.2 V32 H188.2 V48.8 H184.2 V32 H178.2 Z" fill="url(#pload-grad-coral-hot)" />
              </g>
              <g v-else filter="url(#pload-glow-soft)">
                <path d="M178.5,29.8 C184,28.5 189.5,28.6 194.8,29.8" fill="none" stroke="url(#pload-grad-violet-pink)" stroke-width="3.6" stroke-linecap="round" />
                <path d="M186.6,30 V48.6" fill="none" stroke="url(#pload-grad-neon-tube)" stroke-width="3.4" stroke-linecap="round" />
              </g>
            </g>
            <path
              v-else
              class="pload-official-glyph"
              d="M178.23,28.86v-1.16h16.67v1.16h-7.68v20.61h-1.34v-20.61h-7.65Z"
            />

            <!-- U -->
            <g v-if="!lockedSlots.u2" :transform="slotTransform('u2')">
              <g v-if="slotFrame.u2 === 0">
                <path d="M198.4,29.2 V41.2 C198.4,46 201.4,48.2 204.7,48.2 C208,48.2 211,46 211,41.2 V29.2" fill="none" stroke="url(#pload-grad-gold-clay)" stroke-width="5.2" stroke-linecap="round" />
                <path d="M197.8,31.2 V37.2" fill="none" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round" opacity="0.8" />
              </g>
              <g v-else-if="slotFrame.u2 === 1" filter="url(#pload-glow-soft)">
                <path d="M198.4,29.2 V41.2 C198.4,46 201.4,48.4 204.7,48.4 C208,48.4 211,46 211,41.2 V29.2" fill="none" stroke="url(#pload-grad-neon-tube)" stroke-width="3.6" stroke-linecap="round" />
                <circle cx="198.4" cy="29.2" r="1.8" fill="#FFFFFF" />
                <circle cx="211" cy="29.2" r="1.8" fill="#FFFFFF" />
              </g>
              <g v-else>
                <path d="M198.4,32 V41 C198.4,46 201.4,48.4 204.7,48.4 C208,48.4 211,46 211,41 V32" fill="none" stroke="url(#pload-grad-mint-teal)" stroke-width="4.4" stroke-linecap="butt" />
                <rect x="196.2" y="28" width="4.4" height="4.2" rx="0.8" fill="#FF3B5C" />
                <rect x="208.8" y="28" width="4.4" height="4.2" rx="0.8" fill="#FF3B5C" />
              </g>
            </g>
            <path
              v-else
              class="pload-official-glyph"
              d="M197.73,27.7v13.05c0,.43.02.93.06,1.49.04.57.14,1.15.3,1.75s.39,1.19.69,1.77c.29.58.7,1.1,1.2,1.56.51.46,1.13.82,1.87,1.1.74.27,1.64.41,2.7.41,1.34,0,2.46-.19,3.37-.56.9-.38,1.64-.91,2.2-1.62.56-.7.96-1.55,1.2-2.54.24-1,.36-2.11.36-3.35v-13.05h1.34v13.05c0,1.3-.14,2.51-.41,3.63s-.74,2.09-1.39,2.93c-.65.83-1.52,1.49-2.61,1.97-1.09.48-2.44.72-4.07.72-1.28,0-2.38-.16-3.29-.49-.92-.32-1.67-.75-2.27-1.26s-1.07-1.11-1.42-1.78c-.35-.67-.61-1.35-.79-2.03-.18-.68-.3-1.34-.34-1.98-.04-.64-.06-1.2-.06-1.69v-13.05h1.34Z"
            />

            <!-- D -->
            <g v-if="!lockedSlots.d2" :transform="slotTransform('d2')">
              <g v-if="slotFrame.d2 === 0" filter="url(#pload-glow-soft)">
                <path d="M218.2,28.8 H225.4 C231,28.8 233.6,32.6 233.6,38.6 C233.6,44.6 231,48.4 225.4,48.4 H218.2 Z" fill="none" :stroke="craftInk" stroke-width="2.6" stroke-linejoin="round" />
                <path d="M225.4,28.8 C231,28.8 233.6,32.6 233.6,38.6 C233.6,44.6 231,48.4 225.4,48.4" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linecap="round" opacity="0.65" />
              </g>
              <g v-else-if="slotFrame.d2 === 1">
                <path d="M217.5,28.2 H225.5 C231.2,28.2 234,32.4 234,38.6 C234,44.8 231.2,49 225.5,49 H217.5 Z" fill="url(#pload-grad-violet-pink)" />
                <path d="M221.8,32.6 H225.2 C228,32.6 229.4,35 229.4,38.6 C229.4,42.2 228,44.6 225.2,44.6 H221.8 Z" :fill="canvasBg" />
                <rect x="216.6" y="28.2" width="2.8" height="20.8" rx="1" fill="#FACC15" />
              </g>
              <g v-else>
                <path d="M218,28.6 H225.4 C230.8,28.6 233.4,32.6 233.4,38.6 C233.4,44.6 230.8,48.6 225.4,48.6 H218 Z" fill="rgba(13,114,203,0.18)" stroke="#0D72CB" stroke-width="1.6" />
                <circle cx="218" cy="28.6" r="1.4" :fill="craftInk" />
                <circle cx="218" cy="48.6" r="1.4" :fill="craftInk" />
                <circle cx="233.4" cy="38.6" r="1.6" fill="#38BDF8" />
              </g>
            </g>
            <path
              v-else
              class="pload-official-glyph"
              d="M216.88,27.7h7.13c1.95,0,3.57.3,4.86.91,1.29.61,2.32,1.42,3.09,2.44.77,1.02,1.32,2.17,1.63,3.48.31,1.3.47,2.64.47,4.02,0,1.55-.2,2.98-.59,4.31s-1.01,2.48-1.84,3.46-1.88,1.74-3.15,2.3c-1.27.56-2.78.84-4.53.84h-7.07v-21.76ZM224.07,48.3c1.02,0,2.04-.16,3.06-.47s1.95-.84,2.79-1.59,1.51-1.74,2.03-2.99c.52-1.25.78-2.82.78-4.71,0-1.48-.15-2.75-.44-3.81-.29-1.06-.68-1.95-1.16-2.67-.48-.72-1.03-1.29-1.65-1.71-.62-.42-1.26-.74-1.92-.96-.66-.22-1.32-.37-1.98-.44-.66-.07-1.25-.11-1.78-.11h-5.58v19.45h5.85Z"
            />

            <!-- I -->
            <g v-if="!lockedSlots.i2" :transform="slotTransform('i2')">
              <g v-if="slotFrame.i2 === 0">
                <polygon points="237.9,27.2 239.7,31.2 236.1,31.2" fill="#FACC15" />
                <rect x="236.1" y="31.2" width="3.6" height="14.5" :fill="craftInk" />
                <rect x="236.1" y="45.7" width="3.6" height="3.6" rx="1.2" fill="#FB7185" />
              </g>
              <g v-else-if="slotFrame.i2 === 1" filter="url(#pload-glow-soft)">
                <rect x="236.2" y="28" width="3.4" height="4.2" rx="1" :fill="limeAccent" />
                <rect x="236.2" y="33.4" width="3.4" height="4.2" rx="1" fill="#4ADE80" />
                <rect x="236.2" y="38.8" width="3.4" height="4.2" rx="1" fill="#2DD4BF" />
                <rect x="236.2" y="44.2" width="3.4" height="4.8" rx="1" fill="#38BDF8" />
              </g>
              <g v-else filter="url(#pload-glow-soft)">
                <rect x="236.3" y="27.8" width="3.2" height="21.4" rx="1.6" fill="url(#pload-grad-violet-pink)" />
              </g>
            </g>
            <path
              v-else
              class="pload-official-glyph"
              d="M237.21,27.7h1.34v21.76h-1.34v-21.76Z"
            />

            <!-- O -->
            <g v-if="!lockedSlots.o2" :transform="slotTransform('o2')">
              <g v-if="slotFrame.o2 === 0" filter="url(#pload-glow-soft)">
                <circle cx="251.8" cy="38.6" r="10.2" fill="url(#pload-grad-glass-core)" stroke="url(#pload-grad-rainbow-ring)" stroke-width="2.4" />
                <path d="M245.5,33.6 C247.4,31 250.8,30.2 254,31" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity="0.92" />
                <circle cx="256.8" cy="43.5" r="1.4" fill="#38BDF8" />
              </g>
              <g v-else-if="slotFrame.o2 === 1" filter="url(#pload-glow-soft)">
                <circle cx="251.8" cy="38.6" r="9.6" fill="none" stroke="url(#pload-grad-coral-hot)" stroke-width="3.6" />
                <circle cx="251.8" cy="38.6" r="4.2" fill="#FACC15" />
              </g>
              <g v-else filter="url(#pload-glow-soft)">
                <circle cx="251.8" cy="38.6" r="10.2" fill="rgba(13,114,203,0.16)" stroke="#38BDF8" stroke-width="2.1" />
                <circle cx="251.8" cy="38.6" r="6" fill="none" stroke="#0D72CB" stroke-width="1.3" />
                <circle cx="251.8" cy="38.6" r="2.1" :fill="craftInk" />
              </g>
            </g>
            <path
              v-else
              class="pload-official-glyph"
              d="M262.11,38.58c0,1.58-.23,3.07-.7,4.46-.47,1.39-1.14,2.6-2.03,3.63s-1.97,1.83-3.25,2.42-2.73.88-4.36.88-3.08-.29-4.37-.88c-1.29-.59-2.38-1.4-3.26-2.42-.89-1.03-1.56-2.24-2.03-3.63-.47-1.39-.7-2.88-.7-4.46s.23-3.07.7-4.47c.47-1.39,1.14-2.6,2.03-3.63.88-1.03,1.97-1.83,3.26-2.42,1.29-.59,2.75-.88,4.37-.88s3.08.29,4.36.88c1.28.59,2.36,1.4,3.25,2.42.88,1.03,1.56,2.24,2.03,3.63.47,1.39.7,2.88.7,4.47ZM242.75,38.58c0,1.4.2,2.72.61,3.96.41,1.24,1,2.32,1.77,3.25.77.93,1.72,1.66,2.84,2.21,1.12.55,2.39.82,3.81.82s2.69-.27,3.79-.82c1.11-.55,2.05-1.28,2.82-2.21.77-.92,1.36-2.01,1.77-3.25.41-1.24.61-2.56.61-3.96s-.2-2.72-.61-3.96c-.41-1.24-1-2.32-1.77-3.25s-1.71-1.66-2.82-2.21c-1.11-.55-2.37-.82-3.79-.82s-2.69.27-3.81.82c-1.12.55-2.06,1.28-2.84,2.21-.77.92-1.36,2.01-1.77,3.25-.41,1.24-.61,2.56-.61,3.96Z"
            />
          </svg>

          <!-- Alpha-Masked Specular Light Sweep strictly inside the 707 DESIGN STUDIO silhouette -->
          <div v-if="allLocked" class="pload-specular-mask" aria-hidden="true">
            <span class="pload-specular-beam" :class="{ 'is-sweeping': sweepActive }" />
          </div>
        </div>
      </div>

      <!-- Bottom: Signature Terminal Process Telemetry (Preserved & Polished for Light & Dark) -->
      <div class="relative z-10 w-full pb-[56px] px-[32px] flex flex-col items-center justify-center text-center font-707 font-normal">
        <div
          v-if="activeProjectTitle"
          class="mb-2.5 text-[10.5px] tracking-[0.14em] uppercase max-w-[360px] truncate"
          :class="isDark ? 'text-white/40' : 'text-black/45'"
        >
          {{ activeProjectTitle }}
        </div>

        <div
          class="flex items-center justify-center gap-2 text-[12.5px] tracking-[0.03em] uppercase"
          :class="isDark ? 'text-white/95' : 'text-[#111111]/90'"
        >
          <span :class="isDark ? 'text-white/40' : 'text-black/35'" class="font-normal">&gt;</span>
          <span class="min-w-[280px] text-left">{{ currentLogText }}</span>
          <span
            class="w-[6px] h-[14px] inline-block animate-terminal-blink align-middle"
            :class="isDark ? 'bg-white' : 'bg-[#111111]'"
          />
        </div>

        <div
          class="mt-1.5 flex items-center gap-3 text-[11px] tracking-[0.05em] tabular-nums"
          :class="isDark ? 'text-white/45' : 'text-black/45'"
        >
          <span>MEM: {{ memoryStat }}MB</span>
          <span>·</span>
          <span>CHUNKS: {{ chunkCount }}/4</span>
          <span>·</span>
          <span :class="isDark ? 'text-white/90' : 'text-[#111111]'">{{ progressPercent }}%</span>
        </div>

        <!-- Subtle Hairline Progress Beam -->
        <div class="pload-progress-track mt-3.5" :class="isDark ? 'is-dark' : 'is-light'" aria-hidden="true">
          <div class="pload-progress-fill" :class="isDark ? 'is-dark' : 'is-light'" :style="{ width: `${progressPercent}%` }" />
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onUnmounted } from 'vue';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';

const { pick } = useI18n();

type SlotKey =
  | 'm7a' | 'm0' | 'm7b'
  | 'd1' | 'e1' | 's1' | 'i1' | 'g1' | 'n1'
  | 's2' | 't2' | 'u2' | 'd2' | 'i2' | 'o2';

const SLOT_CENTERS: Record<SlotKey, [number, number]> = {
  m7a: [26, 25.5],
  m0: [80, 25.5],
  m7b: [134, 25.5],
  d1: [189.4, 12.3],
  e1: [207.6, 12.3],
  s1: [223.9, 12.3],
  i1: [236.3, 12.3],
  g1: [250.3, 12.3],
  n1: [270.8, 12.3],
  s2: [169.2, 38.6],
  t2: [186.6, 38.6],
  u2: [204.7, 38.6],
  d2: [225.5, 38.6],
  i2: [237.9, 38.6],
  o2: [251.8, 38.6]
};

const FRAME_JITTER: Record<SlotKey, Array<{ rot: number; scale: number }>> = {
  m7a: [{ rot: -3.5, scale: 1.03 }, { rot: 2.8, scale: 0.96 }, { rot: -1.8, scale: 1.02 }],
  m0:  [{ rot: 2.5, scale: 1.04 },  { rot: -3.2, scale: 0.97 }, { rot: 1.6, scale: 1.02 }],
  m7b: [{ rot: 4.0, scale: 1.05 },  { rot: -3.0, scale: 0.98 }, { rot: 2.2, scale: 1.01 }],
  d1:  [{ rot: -4.2, scale: 1.04 }, { rot: 3.0, scale: 0.95 }, { rot: -2.0, scale: 1.02 }],
  e1:  [{ rot: 3.2, scale: 0.98 },  { rot: -3.5, scale: 1.04 }, { rot: 2.0, scale: 0.97 }],
  s1:  [{ rot: -5.0, scale: 1.06 }, { rot: 3.8, scale: 0.96 }, { rot: -2.4, scale: 1.02 }],
  i1:  [{ rot: 2.8, scale: 1.04 },  { rot: -3.2, scale: 0.97 }, { rot: 1.8, scale: 1.03 }],
  g1:  [{ rot: -3.4, scale: 1.02 }, { rot: 4.2, scale: 0.95 }, { rot: -1.6, scale: 1.04 }],
  n1:  [{ rot: 3.6, scale: 0.97 },  { rot: -4.0, scale: 1.03 }, { rot: 2.2, scale: 0.98 }],
  s2:  [{ rot: 4.4, scale: 1.03 },  { rot: -3.6, scale: 0.96 }, { rot: 2.0, scale: 1.02 }],
  t2:  [{ rot: -3.2, scale: 1.04 }, { rot: 3.5, scale: 0.97 }, { rot: -1.8, scale: 1.02 }],
  u2:  [{ rot: 3.8, scale: 1.05 },  { rot: -3.4, scale: 0.96 }, { rot: 2.4, scale: 1.01 }],
  d2:  [{ rot: -4.0, scale: 0.97 }, { rot: 3.2, scale: 1.04 }, { rot: -2.0, scale: 0.99 }],
  i2:  [{ rot: 4.5, scale: 1.04 },  { rot: -3.8, scale: 0.96 }, { rot: 2.0, scale: 1.03 }],
  o2:  [{ rot: -3.0, scale: 1.05 }, { rot: 3.6, scale: 0.95 }, { rot: -1.8, scale: 1.03 }]
};

const WAVE_A: SlotKey[] = ['m7a', 'm7b', 'd1', 's1', 'g1', 's2', 'u2', 'i2'];
const WAVE_B: SlotKey[] = ['m0', 'e1', 'i1', 'n1', 't2', 'd2', 'o2'];

const editorStore = useEditorStore();
const themeStore = useThemeStore();

const isDark = computed(() => themeStore.isDark);
const canvasBg = computed(() => (isDark.value ? '#000000' : '#f2f2f2'));
const craftInk = computed(() => (isDark.value ? '#FFFFFF' : '#111111'));
const limeAccent = computed(() => (isDark.value ? '#A3FF12' : '#059669'));

const animationKey = ref(0);
const hasEntered = ref(false);
const logoVisible = ref(false);
const mark707Locked = ref(false);
const allLocked = ref(false);
const sweepActive = ref(false);

const currentLogText = ref('Opening 707 Design Studio…');
const memoryStat = ref('16.4');
const chunkCount = ref(1);
const progressPercent = ref(0);

const activeProjectTitle = computed(() => {
  const title = (editorStore.currentProject?.title || editorStore.projectTitle || '').trim();
  return title;
});

const slotFrame = reactive<Record<SlotKey, number>>({
  m7a: 0, m0: 0, m7b: 0,
  d1: 0, e1: 0, s1: 0, i1: 0, g1: 0, n1: 0,
  s2: 0, t2: 0, u2: 0, d2: 0, i2: 0, o2: 0
});

const lockedSlots = reactive<Record<Exclude<SlotKey, 'm7a' | 'm0' | 'm7b'>, boolean>>({
  d1: false, e1: false, s1: false, i1: false, g1: false, n1: false,
  s2: false, t2: false, u2: false, d2: false, i2: false, o2: false
});

function slotTransform(key: SlotKey): string {
  const [cx, cy] = SLOT_CENTERS[key];
  const frameIdx = slotFrame[key] % 3;
  const { rot, scale } = FRAME_JITTER[key][frameIdx];
  return `translate(${cx} ${cy}) rotate(${rot}) scale(${scale}) translate(${-cx} ${-cy})`;
}

const logSteps = computed(() => [
  { time: 0, text: pick('Opening 707 Design Studio…', 'Membuka 707 Design Studio…'), mem: '16.4', chunk: 1, pct: 12 },
  { time: 520, text: pick('Loading your pages and images…', 'Memuat halaman dan gambar…'), mem: '28.1', chunk: 2, pct: 38 },
  { time: 1120, text: pick('Preparing your workspace…', 'Menyiapkan ruang kerja…'), mem: '42.7', chunk: 3, pct: 67 },
  { time: 1740, text: pick('Almost ready…', 'Sebentar lagi siap…'), mem: '58.9', chunk: 4, pct: 89 },
  { time: 2320, text: pick('Ready to design', 'Siap digunakan'), mem: '64.0', chunk: 4, pct: 100 }
]);

let timerIds: ReturnType<typeof setTimeout>[] = [];
let progressInterval: ReturnType<typeof setInterval> | null = null;

function at(ms: number, fn: () => void) {
  const id = setTimeout(fn, ms);
  timerIds.push(id);
}

function resetCraftLogo(lockImmediately = false) {
  hasEntered.value = false;
  logoVisible.value = false;
  mark707Locked.value = lockImmediately;
  allLocked.value = lockImmediately;
  sweepActive.value = false;
  (Object.keys(slotFrame) as SlotKey[]).forEach((k) => {
    slotFrame[k] = 0;
  });
  (Object.keys(lockedSlots) as Array<keyof typeof lockedSlots>).forEach((k) => {
    lockedSlots[k] = lockImmediately;
  });
}

function clearTimers() {
  timerIds.forEach(clearTimeout);
  timerIds = [];
  if (progressInterval) {
    clearInterval(progressInterval);
    progressInterval = null;
  }
}

function runSequence() {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  animationKey.value++;
  resetCraftLogo(prefersReduced);

  currentLogText.value = logSteps.value[0].text;
  memoryStat.value = logSteps.value[0].mem;
  chunkCount.value = logSteps.value[0].chunk;
  progressPercent.value = logSteps.value[0].pct;

  at(20, () => {
    hasEntered.value = true;
    logoVisible.value = true;
  });

  if (!prefersReduced) {
    // Crisp stop-motion creative craft cuts (~110ms cadence across 1.1s)
    at(140, () => { WAVE_A.forEach((k) => { slotFrame[k] = 1; }); });
    at(250, () => { WAVE_B.forEach((k) => { slotFrame[k] = 1; }); });
    at(370, () => { WAVE_A.forEach((k) => { slotFrame[k] = 2; }); });
    at(485, () => { WAVE_B.forEach((k) => { slotFrame[k] = 2; }); });
    at(605, () => { WAVE_A.forEach((k) => { slotFrame[k] = 0; }); });
    at(720, () => { WAVE_B.forEach((k) => { slotFrame[k] = 0; }); });
    at(840, () => { WAVE_A.forEach((k) => { slotFrame[k] = 1; }); });
    at(950, () => { WAVE_B.forEach((k) => { slotFrame[k] = 2; }); });

    // Staggered snap-lock into crisp official pure-white 707 DESIGN STUDIO
    at(1080, () => {
      lockedSlots.d1 = true;
      lockedSlots.o2 = true;
      slotFrame.m0 = 1;
      slotFrame.s1 = 1;
    });
    at(1190, () => {
      lockedSlots.s2 = true;
      lockedSlots.i1 = true;
      lockedSlots.n1 = true;
      slotFrame.m7a = 2;
      slotFrame.m7b = 1;
    });
    at(1310, () => {
      lockedSlots.e1 = true;
      lockedSlots.t2 = true;
      lockedSlots.d2 = true;
      slotFrame.u2 = 1;
      slotFrame.g1 = 1;
    });
    // Hero Anchor Beat: 707 Mark slams cleanly into official pure white
    at(1430, () => {
      mark707Locked.value = true;
      lockedSlots.i2 = true;
    });
    at(1545, () => {
      lockedSlots.s1 = true;
      lockedSlots.u2 = true;
    });
    at(1660, () => {
      lockedSlots.g1 = true;
      allLocked.value = true;
    });
    // Alpha-masked 707 Blue-White specular sweep across locked silhouette
    at(1740, () => {
      sweepActive.value = true;
    });
  }

  // Smooth bottom terminal percentage & log steps
  const startTime = Date.now();
  const duration = 2500;
  progressInterval = setInterval(() => {
    const elapsed = Date.now() - startTime;
    progressPercent.value = Math.min(100, Math.max(12, Math.floor((elapsed / duration) * 100)));
  }, 40);

  logSteps.value.forEach((step) => {
    if (step.time > 0) {
      at(step.time, () => {
        currentLogText.value = step.text;
        memoryStat.value = step.mem;
        chunkCount.value = step.chunk;
      });
    }
  });
}

watch(
  () => editorStore.isProjectLoading,
  (loading) => {
    clearTimers();
    if (loading) {
      runSequence();
    }
  },
  { immediate: true }
);

onUnmounted(() => {
  clearTimers();
});
</script>

<style scoped>
.pload-overlay.is-light {
  background: #f2f2f2;
  color: #111111;
}

.pload-overlay.is-dark {
  background: #000000;
  color: #ffffff;
}

/* Signature 707 Studio Blue Atmospheric Backlight (blooms on exact lock beat) */
.pload-backlight {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1);
}

.pload-overlay.is-locked .pload-backlight {
  opacity: 1;
}

.pload-orb-a {
  position: absolute;
  top: 48%;
  left: 44%;
  width: min(56vw, 540px);
  height: min(36vh, 280px);
  transform: translate(-50%, -50%);
  border-radius: 9999px;
  background: radial-gradient(
    ellipse at center,
    rgba(13, 114, 203, 0.14) 0%,
    rgba(115, 115, 121, 0.12) 48%,
    rgba(242, 242, 242, 0) 76%
  );
  filter: blur(46px);
}

.pload-overlay.is-dark .pload-orb-a {
  background: radial-gradient(
    ellipse at center,
    rgba(13, 114, 203, 0.30) 0%,
    rgba(37, 99, 235, 0.11) 48%,
    rgba(0, 0, 0, 0) 76%
  );
  filter: blur(42px);
}

.pload-orb-b {
  position: absolute;
  top: 48%;
  left: 58%;
  width: min(44vw, 420px);
  height: min(30vh, 240px);
  transform: translate(-50%, -50%);
  border-radius: 9999px;
  background: radial-gradient(
    ellipse at center,
    rgba(161, 161, 170, 0.18) 0%,
    rgba(56, 189, 248, 0.06) 52%,
    rgba(242, 242, 242, 0) 78%
  );
  filter: blur(50px);
}

.pload-overlay.is-dark .pload-orb-b {
  background: radial-gradient(
    ellipse at center,
    rgba(96, 165, 250, 0.17) 0%,
    rgba(56, 189, 248, 0.05) 52%,
    rgba(0, 0, 0, 0) 78%
  );
  filter: blur(48px);
}

.pload-grain {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E");
  background-size: 200px 200px;
  mix-blend-mode: soft-light;
  opacity: 0.45;
}

.pload-overlay.is-dark .pload-grain {
  mix-blend-mode: normal;
  opacity: 0.04;
}

.pload-center-stage {
  transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
}

.pload-overlay.is-locked .pload-center-stage {
  transform: scale(1.015);
}

/* Lockup Container matching exact 282.21 / 50.88 aspect ratio */
.pload-lockup {
  position: relative;
  width: min(76vw, 356px);
  aspect-ratio: 282.21 / 50.88;
  opacity: 0;
  transform: scale(0.93);
  transition:
    opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

.pload-lockup.is-visible {
  opacity: 1;
  transform: scale(1);
}

.pload-official-707 {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  filter: brightness(0);
  opacity: 0;
  transform: scale(1.04);
  transition:
    opacity 0.08s ease-out,
    transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.pload-official-707.is-dark {
  filter: brightness(0) invert(1);
}

.pload-official-707.is-locked {
  opacity: 1;
  transform: scale(1);
}

.pload-master-svg {
  position: relative;
  z-index: 2;
  display: block;
  width: 100%;
  height: 100%;
}

.pload-official-glyph {
  fill: #111111;
  animation: ploadGlyphSnap 0.22s cubic-bezier(0.22, 1, 0.36, 1) both;
  transform-box: fill-box;
  transform-origin: center;
}

.pload-overlay.is-dark .pload-official-glyph {
  fill: #ffffff;
}

@keyframes ploadGlyphSnap {
  0% {
    opacity: 0.4;
    transform: scale(1.09);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

/* Specular Light Sweep STRICTLY alpha-masked to 707 DESIGN STUDIO silhouette */
.pload-specular-mask {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
  overflow: hidden;
  -webkit-mask-image: url('/assets/707-figma-logo1.5.svg');
  mask-image: url('/assets/707-figma-logo1.5.svg');
  -webkit-mask-size: contain;
  mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center;
  mask-position: center;
}

.pload-specular-beam {
  position: absolute;
  inset: -20% -30%;
  background: linear-gradient(
    110deg,
    rgba(255, 255, 255, 0) 32%,
    rgba(13, 114, 203, 0.78) 44%,
    rgba(255, 255, 255, 0.92) 50%,
    rgba(56, 189, 248, 0.72) 56%,
    rgba(255, 255, 255, 0) 68%
  );
  opacity: 0;
  transform: translateX(-90%);
}

.pload-overlay.is-dark .pload-specular-beam {
  background: linear-gradient(
    110deg,
    rgba(255, 255, 255, 0) 32%,
    rgba(56, 189, 248, 0.72) 44%,
    rgba(255, 255, 255, 0.96) 50%,
    rgba(37, 99, 235, 0.68) 56%,
    rgba(255, 255, 255, 0) 68%
  );
}

.pload-specular-beam.is-sweeping {
  animation: ploadSweep 0.92s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes ploadSweep {
  0% {
    opacity: 0;
    transform: translateX(-90%);
  }
  16% {
    opacity: 1;
  }
  82% {
    opacity: 0.95;
  }
  100% {
    opacity: 0;
    transform: translateX(95%);
  }
}

/* Subtle Hairline Progress Track beneath Terminal Telemetry */
.pload-progress-track {
  width: min(260px, 72vw);
  height: 1.5px;
  border-radius: 9999px;
  background: rgba(17, 17, 17, 0.11);
  overflow: hidden;
}

.pload-progress-track.is-dark {
  background: rgba(255, 255, 255, 0.14);
}

.pload-progress-fill {
  height: 100%;
  border-radius: 9999px;
  background: linear-gradient(90deg, rgba(17, 17, 17, 0.52) 0%, #111111 72%, #0D72CB 100%);
  transition: width 0.08s linear;
}

.pload-progress-fill.is-dark {
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.65) 0%, #ffffff 70%, #60a5fa 100%);
}

/* Blinking Terminal Cursor */
@keyframes terminalBlink {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0; }
}

.animate-terminal-blink {
  animation: terminalBlink 0.75s infinite;
}

/* Instant Enter (no flash of editor underneath) & Smooth Cinematic Leave Fade */
.loading-curtain-fade-enter-active {
  transition: none;
}

.loading-curtain-fade-leave-active {
  transition: opacity 0.42s cubic-bezier(0.16, 1, 0.3, 1);
}

.loading-curtain-fade-leave-to {
  opacity: 0;
}
</style>
