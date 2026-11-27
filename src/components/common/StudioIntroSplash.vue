<template>
  <div
    class="studio-intro-overlay"
    :class="{
      'is-entered': hasEntered,
      'is-locked': allLocked,
      'is-handoff': showHandoffStage,
      'is-exiting': isExiting
    }"
    role="presentation"
    @click="skipNow"
  >
    <!-- Subtle 707 Blue Atmospheric Backlight (blooms on exact lock impact) -->
    <div class="studio-intro-backlight" aria-hidden="true">
      <div class="studio-intro-orb-a" />
      <div class="studio-intro-orb-b" />
    </div>

    <!-- Exact 707 AI APP Bottom Sweeping LED Blue Glow (ignites during Act 3 "Let's get you inside.") -->
    <div v-if="showHandoffStage" class="studio-handoff-glow" aria-hidden="true">
      <div class="studio-handoff-blob-veil" />
      <div class="studio-handoff-blob-a" />
      <div class="studio-handoff-blob-b" />
    </div>

    <!-- Centerpiece Stage -->
    <div class="studio-intro-stage">
      <!-- ACT 1: 85%-Viewport Space Black MacBook Pro 14-inch — Continuous Unified Artboard -->
      <div
        v-if="showMbpStage"
        class="mbp-stage"
        :class="[
          `is-frame-${mbpFrame}`,
          {
            'is-zoom-full': mbpZoomFull,
            'is-copy-deleted': allCopyDeleted,
            'is-exiting': mbpExiting
          }
        ]"
        aria-label="So we rebuilt how we design a form"
      >
        <!-- Space Black MacBook Pro 14-inch Hardware Frame (~85% screen-to-ratio) -->
        <div class="mbp-device">
          <!-- Display Lid -->
          <div class="mbp-lid">
            <!-- Authentic Top Camera Notch -->
            <div class="mbp-notch" aria-hidden="true">
              <span class="mbp-camera-dot" />
            </div>

            <!-- Live 16:10 Studio Screen -->
            <div class="mbp-screen">
              <!-- Dynamic 707 Studio Blue Screen Backdrops: Pitch Black (F1-5) -> Midnight Cobalt (F6) -> Deep Sapphire (F7) -> Luminous 707 Studio Blue + Sphere (F8) -->
              <div class="mbp-bg-layer mbp-bg-blue-soft" aria-hidden="true" />
              <div class="mbp-bg-layer mbp-bg-blue-deep" aria-hidden="true" />
              <div class="mbp-bg-layer mbp-bg-blue-hero" aria-hidden="true">
                <div class="mbp-blue-sphere" />
              </div>

              <!-- Frame 8: Subtle White Hairlines above our Bottom Editor Dock -->
              <div class="mbp-final-baselines" aria-hidden="true">
                <span class="mbp-fline" style="top: 66%" />
                <span class="mbp-fline" style="top: 86%" />
              </div>

              <!-- ============================================================
                   707 DESIGN STUDIO AUTHENTIC BOTTOM EDITOR DOCK
                   Center Dock: Add (+) | Media | Layers | Pages
                   Bottom-Right Pill: Fit · 100% | Undo | Redo
                   ============================================================ -->
              <div class="mbp-bottom-docks" aria-hidden="true">
                <!-- Center Bottom Floating Pill Dock (FloatingQuickAdd.vue style) -->
                <div class="mbp-dock-pill mbp-dock-center">
                  <!-- 1. Add widgets & blocks (+) -->
                  <span
                    class="mbp-dock-btn"
                    :class="{ 'is-active': mbpFrame === 1 || mbpFrame === 2 || howWeTyping || designTyping }"
                  >
                    <svg viewBox="0 0 18 18" fill="none">
                      <path d="M9 3.75V14.25M3.75 9H14.25" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                    </svg>
                  </span>
                  <!-- 2. Media Gallery -->
                  <span
                    class="mbp-dock-btn"
                    :class="{ 'is-active': mbpFrame === 3 || mbpFrame === 4 || mbpFrame === 5 }"
                  >
                    <svg viewBox="0 0 18 18" fill="none">
                      <rect x="2.75" y="3.5" width="12.5" height="11" rx="2" stroke="currentColor" stroke-width="1.35" />
                      <circle cx="6.5" cy="7" r="1.15" fill="currentColor" />
                      <path d="M3.5 13L7.2 9.4L9.8 11.8L12.1 9.8L14.8 12.6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </span>
                  <!-- 3. Layers -->
                  <span
                    class="mbp-dock-btn"
                    :class="{ 'is-active': mbpFrame === 6 || rebuiltDragging || soWeBorderActive }"
                  >
                    <svg viewBox="0 0 18 18" fill="none">
                      <path d="M9 3.2L15 6.6L9 10L3 6.6L9 3.2Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" />
                      <path d="M3 10L9 13.4L15 10" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />
                      <path d="M3 12.8L9 16.2L15 12.8" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" opacity="0.7" />
                    </svg>
                  </span>
                  <!-- 4. Pages / Artboard Overview -->
                  <span
                    class="mbp-dock-btn"
                    :class="{ 'is-active': mbpFrame === 8 && !soWeBorderActive && !designTyping }"
                  >
                    <svg viewBox="0 0 18 18" fill="none">
                      <rect x="4.75" y="2.5" width="8.5" height="13" rx="2" stroke="currentColor" stroke-width="1.35" />
                      <path d="M7.5 13.2H10.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" />
                    </svg>
                  </span>
                </div>

                <!-- Right Bottom Controls Dock (ViewportControls.vue style: Fit · 100% | Undo | Redo) -->
                <div class="mbp-dock-pill mbp-dock-right">
                  <span class="mbp-dock-zoom">
                    <svg viewBox="0 0 16 16" fill="none">
                      <circle cx="7.2" cy="7.2" r="4.2" stroke="currentColor" stroke-width="1.3" />
                      <path d="M10.5 10.5L13.4 13.4" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" />
                    </svg>
                    <span class="mbp-dock-zoom-txt"><em class="opacity-65 not-italic">Fit · </em>100%</span>
                  </span>
                  <span class="mbp-dock-btn is-sm">
                    <svg viewBox="0 0 16 16" fill="none">
                      <path d="M5.5 6.2L3 8.5L5.5 10.8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
                      <path d="M3.4 8.5H9.6C11.4 8.5 12.8 9.8 12.8 11.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
                    </svg>
                  </span>
                  <span class="mbp-dock-btn is-sm opacity-35">
                    <svg viewBox="0 0 16 16" fill="none">
                      <path d="M10.5 6.2L13 8.5L10.5 10.8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
                      <path d="M12.6 8.5H6.4C4.6 8.5 3.2 9.8 3.2 11.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
                    </svg>
                  </span>
                </div>
              </div>

              <!-- ============================================================
                   UNIFIED CONTINUOUS ARTBOARD CANVAS (Zero DOM Cuts Across F1–F8!)
                   Every word persists & physically glides / drags / types smoothly
                   ============================================================ -->
              <div class="mbp-unified-canvas" :class="{ 'is-all-deleted': allCopyDeleted }">
                <!-- ELEMENT 1: "So" -> "So we"
                     F1-5: Dead-centered vertically & horizontally
                     F6: Smoothly glides left along center line (Light 300, borderless)
                     F7-8: Smoothly glides to Row 1 Top-Left (selects cleanly during multi-select before Delete) -->
                <div class="mbp-el-sowe" :class="{ 'has-bbox is-multi-selected': soWeBorderActive }">
                  <span class="mbp-el-text">{{ frameSingleText }}</span>
                  <!-- Frame 1 tall vertical white alignment guide right beside "So" -->
                  <span v-if="mbpFrame === 1" class="mbp-v-caret-guide" aria-hidden="true" />
                  <template v-if="soWeBorderActive">
                    <span class="mbp-corner is-tl" aria-hidden="true" />
                    <span class="mbp-corner is-tr" aria-hidden="true" />
                    <span class="mbp-corner is-bl" aria-hidden="true" />
                    <span class="mbp-corner is-br" aria-hidden="true" />
                  </template>
                </div>

                <!-- ELEMENT 2: "rebuilt" (Bold 700)
                     F6: Types continuously beside "So we" inside active white border
                     F7a: PHYSICALLY DRAGGED BY ITS BORDER (w/ live pointer cursor!) down to Row 2 Right
                     F7b-8: Releases border cleanly, then re-selects during multi-select before Delete -->
                <div
                  v-if="mbpFrame >= 6"
                  class="mbp-el-rebuilt"
                  :class="{
                    'has-bbox': rebuiltBorderActive,
                    'is-dragging': rebuiltDragging,
                    'is-multi-selected': mbpFrame === 8 && rebuiltBorderActive
                  }"
                >
                  <span class="mbp-el-text is-bold-accent">{{ rebuiltTyped }}</span>
                  <span v-if="rebuiltTyping" class="mbp-inline-caret" aria-hidden="true" />
                  <template v-if="rebuiltBorderActive">
                    <span class="mbp-corner is-tl" aria-hidden="true" />
                    <span class="mbp-corner is-tr" aria-hidden="true" />
                    <span class="mbp-corner is-bl" aria-hidden="true" />
                    <span class="mbp-corner is-br" aria-hidden="true" />
                  </template>
                  <!-- Live macOS Pointer grabbing the text border as user drags "rebuilt" to Line 2 -->
                  <svg
                    v-if="rebuiltDragging"
                    class="mbp-drag-pointer"
                    viewBox="0 0 20 20"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3.5 2.5L15.8 10.6L10.3 11.7L7.5 16.8L3.5 2.5Z"
                      fill="#FFFFFF"
                      stroke="#09090B"
                      stroke-width="1.35"
                      stroke-linejoin="round"
                    />
                  </svg>
                </div>

                <!-- ELEMENT 3: "how we" (Line 3 Left)
                     F7b: Types continuously inside active border; re-selects during multi-select before Delete -->
                <div
                  v-if="howWeVisible"
                  class="mbp-el-howwe"
                  :class="{
                    'has-bbox': howWeBorderActive,
                    'is-multi-selected': mbpFrame === 8 && howWeBorderActive
                  }"
                >
                  <span class="mbp-el-text">{{ howWeTyped }}</span>
                  <span v-if="howWeTyping" class="mbp-inline-caret" aria-hidden="true" />
                  <template v-if="howWeBorderActive">
                    <span class="mbp-corner is-tl" aria-hidden="true" />
                    <span class="mbp-corner is-tr" aria-hidden="true" />
                    <span class="mbp-corner is-bl" aria-hidden="true" />
                    <span class="mbp-corner is-br" aria-hidden="true" />
                  </template>
                </div>

                <!-- ELEMENT 4: "design a form" (Line 4 Bottom)
                     F8: Types continuously inside bottom white bounding box over vibrant purple-magenta -->
                <div
                  v-if="designVisible"
                  class="mbp-el-design has-bbox"
                  :class="{ 'is-multi-selected': howWeBorderActive && mbpFrame === 8 }"
                >
                  <span class="mbp-el-text is-final-line">{{ designTyped }}</span>
                  <span v-if="designTyping" class="mbp-inline-caret is-final-caret" aria-hidden="true" />
                  <span class="mbp-corner is-tl" aria-hidden="true" />
                  <span class="mbp-corner is-tr" aria-hidden="true" />
                  <span class="mbp-corner is-bl" aria-hidden="true" />
                  <span class="mbp-corner is-br" aria-hidden="true" />
                </div>

                <!-- Frame 8: Thin Circular Touch / Cursor Indicator Rings (fade out cleanly as zoom begins) -->
                <div v-if="mbpFrame === 8 && !mbpZoomFull" class="mbp-touch-rings" aria-hidden="true">
                  <span class="mbp-ring-lg" />
                  <span class="mbp-ring-sm" />
                </div>
              </div>
            </div>
          </div>

          <!-- Ultra-Slim Space Black MacBook Pro Unibody Chassis Base Lip -->
          <div class="mbp-base" aria-hidden="true">
            <div class="mbp-base-notch" />
          </div>
          <div class="mbp-floor-glow" aria-hidden="true" />
        </div>
      </div>

      <!-- ACT 2: Apple Creator Studio Creative Morph -> Official 707 DESIGN STUDIO -->
      <div
        v-if="showLogoStage"
        class="studio-intro-lockup"
        :class="{
          'is-visible': logoVisible,
          'is-logo-exiting': logoExiting
        }"
      >
        <!-- Official Crisp White 707 Mark (reveals on exact 707 lock beat) -->
        <img
          src="/assets/707-mark-only.svg"
          alt="707"
          class="studio-official-707"
          :class="{ 'is-locked': mark707Locked }"
        />

        <!-- Master Vector Stage (exact 282.21 x 50.88 coordinate system) -->
        <svg
          class="studio-master-svg"
          viewBox="0 0 282.21 50.88"
          overflow="visible"
          aria-label="707 Design Studio"
        >
          <defs>
            <!-- Iridescent / Vibrant Creative Spectrum Gradients -->
            <linearGradient id="grad-neon-tube" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#22D3EE" />
              <stop offset="50%" stop-color="#E879F9" />
              <stop offset="100%" stop-color="#FACC15" />
            </linearGradient>
            <linearGradient id="grad-rainbow-ring" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#38BDF8" />
              <stop offset="28%" stop-color="#A855F7" />
              <stop offset="56%" stop-color="#FB7185" />
              <stop offset="82%" stop-color="#FACC15" />
              <stop offset="100%" stop-color="#4ADE80" />
            </linearGradient>
            <linearGradient id="grad-gold-clay" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stop-color="#FEF08A" />
              <stop offset="48%" stop-color="#FACC15" />
              <stop offset="100%" stop-color="#F97316" />
            </linearGradient>
            <linearGradient id="grad-coral-hot" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FB7185" />
              <stop offset="55%" stop-color="#FF3B5C" />
              <stop offset="100%" stop-color="#F97316" />
            </linearGradient>
            <linearGradient id="grad-707-electric" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#60A5FA" />
              <stop offset="50%" stop-color="#0D72CB" />
              <stop offset="100%" stop-color="#38BDF8" />
            </linearGradient>
            <linearGradient id="grad-mint-teal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#A3FF12" />
              <stop offset="52%" stop-color="#2DD4BF" />
              <stop offset="100%" stop-color="#06B6D4" />
            </linearGradient>
            <linearGradient id="grad-violet-pink" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#C084FC" />
              <stop offset="55%" stop-color="#EC4899" />
              <stop offset="100%" stop-color="#FB923C" />
            </linearGradient>
            <radialGradient id="grad-glass-core" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stop-color="rgba(255,255,255,0.28)" />
              <stop offset="55%" stop-color="rgba(22,28,48,0.72)" />
              <stop offset="100%" stop-color="rgba(5,7,14,0.94)" />
            </radialGradient>
            <filter id="glow-soft" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="1.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <!-- ===============================================================
               707 CREATIVE CRAFT MORPH OVERLAY (disappears the instant 707 locks)
               =============================================================== -->
          <g v-if="!mark707Locked" class="craft-707-group">
            <!-- LEFT "7" (x: 4..48, y: 3..48) -->
            <g :transform="slotTransform('m7a')">
              <!-- Style 0: Neon Vector Tube + Bézier Handles -->
              <g v-if="slotFrame.m7a === 0" filter="url(#glow-soft)">
                <line x1="2" y1="9" x2="50" y2="9" stroke="#38BDF8" stroke-width="0.7" stroke-dasharray="1.8 1.4" opacity="0.85" />
                <path d="M8,9 H44 L19,45" fill="none" stroke="url(#grad-neon-tube)" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round" />
                <rect x="6" y="7" width="4" height="4" fill="#FFFFFF" stroke="#0D72CB" stroke-width="0.8" />
                <rect x="42" y="7" width="4" height="4" fill="#FFFFFF" stroke="#E879F9" stroke-width="0.8" />
                <rect x="17" y="43" width="4" height="4" fill="#FFFFFF" stroke="#FACC15" stroke-width="0.8" />
                <circle cx="2" cy="9" r="1.5" fill="#38BDF8" />
                <circle cx="50" cy="9" r="1.5" fill="#38BDF8" />
              </g>
              <!-- Style 1: Coral/Red Brutalist Pixel Poster 7 -->
              <g v-else-if="slotFrame.m7a === 1">
                <rect x="7" y="5" width="38" height="7.5" rx="1.2" fill="url(#grad-coral-hot)" />
                <rect x="35" y="13.5" width="9" height="7" rx="1" fill="#FF3B5C" />
                <rect x="28" y="21.5" width="9" height="7" rx="1" fill="#FB7185" />
                <rect x="21" y="29.5" width="9" height="7" rx="1" fill="#F97316" />
                <rect x="14" y="37.5" width="10" height="8" rx="1.2" fill="#FACC15" />
                <rect x="9" y="7" width="14" height="2" rx="1" fill="rgba(255,255,255,0.65)" />
              </g>
              <!-- Style 2: Acid-Lime Wireframe CAD Blueprint 7 -->
              <g v-else filter="url(#glow-soft)">
                <polygon points="7,6 45,6 45,13 24,46 14,46 34,14 7,14" fill="rgba(163,255,18,0.12)" stroke="#A3FF12" stroke-width="1.4" />
                <line x1="7" y1="2" x2="45" y2="2" stroke="#A3FF12" stroke-width="0.6" opacity="0.65" />
                <line x1="7" y1="0.5" x2="7" y2="3.5" stroke="#A3FF12" stroke-width="0.8" />
                <line x1="45" y1="0.5" x2="45" y2="3.5" stroke="#A3FF12" stroke-width="0.8" />
                <circle cx="39" cy="10" r="1.8" fill="#FFFFFF" />
              </g>
            </g>

            <!-- CENTER "0" (x: 54..106, y: 3..48) -->
            <g :transform="slotTransform('m0')">
              <!-- Style 0: Iridescent Liquid Glass Orb (Apple Creator Studio homage) -->
              <g v-if="slotFrame.m0 === 0" filter="url(#glow-soft)">
                <ellipse cx="80" cy="25.5" rx="23.5" ry="20.5" fill="url(#grad-glass-core)" stroke="url(#grad-rainbow-ring)" stroke-width="4.2" />
                <ellipse cx="80" cy="25.5" rx="13.5" ry="11.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9" />
                <path d="M64,15.5 C68,9.8 76,8.2 84,9.5" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" opacity="0.9" />
                <circle cx="93" cy="36" r="2.2" fill="#38BDF8" opacity="0.85" />
              </g>
              <!-- Style 1: 3D Playful Warm Gold Clay Ring -->
              <g v-else-if="slotFrame.m0 === 1">
                <ellipse cx="80" cy="26" rx="23" ry="19.5" fill="url(#grad-gold-clay)" />
                <ellipse cx="80" cy="26" rx="10.5" ry="9" fill="#000000" />
                <path d="M64,17 C67,12.2 74,10.5 81,11" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity="0.88" />
                <circle cx="94" cy="17" r="2" fill="#FEF08A" />
              </g>
              <!-- Style 2: Electric 707 Blue Portal Target -->
              <g v-else filter="url(#glow-soft)">
                <ellipse cx="80" cy="25.5" rx="23" ry="20" fill="rgba(13,114,203,0.16)" stroke="url(#grad-707-electric)" stroke-width="3.6" />
                <ellipse cx="80" cy="25.5" rx="15" ry="12.5" fill="none" stroke="#A855F7" stroke-width="1.6" stroke-dasharray="6 3" />
                <ellipse cx="80" cy="25.5" rx="7" ry="6" fill="none" stroke="#38BDF8" stroke-width="1.4" />
                <line x1="59" y1="39" x2="101" y2="12" stroke="#FFFFFF" stroke-width="1.1" opacity="0.7" />
              </g>
            </g>

            <!-- RIGHT "7" (x: 112..156, y: 3..48) -->
            <g :transform="slotTransform('m7b')">
              <!-- Style 0: Jagged Teal & Yellow Streetwear Sticker Badge -->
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
              <!-- Style 1: Violet-to-Hot-Pink Expressive Brushstroke 7 -->
              <g v-else-if="slotFrame.m7b === 1" filter="url(#glow-soft)">
                <path d="M114,11 C124,7 139,8 151,10 C142,20 133,33 125,46" fill="none" stroke="url(#grad-violet-pink)" stroke-width="7.8" stroke-linecap="round" stroke-linejoin="round" />
                <circle cx="153" cy="18" r="2.6" fill="#EC4899" />
                <circle cx="118" cy="20" r="1.6" fill="#FACC15" />
              </g>
              <!-- Style 2: Chromatic Offset Kinetic Slice 7 -->
              <g v-else>
                <polygon points="116,7 154,7 154,13.5 133,46 123,46 143,14 116,14" fill="#38BDF8" opacity="0.85" transform="translate(-2.5, -1.5)" />
                <polygon points="116,7 154,7 154,13.5 133,46 123,46 143,14 116,14" fill="#FB7185" opacity="0.85" transform="translate(2.5, 1.5)" />
                <polygon points="116,7 154,7 154,13.5 133,46 123,46 143,14 116,14" fill="#FFFFFF" />
              </g>
            </g>
          </g>

          <!-- ===============================================================
               ROW 1: D E S I G N (6 individual morph -> official white slots)
               =============================================================== -->

          <!-- D (DESIGN) -->
          <g v-if="!lockedSlots.d1" :transform="slotTransform('d1')">
            <g v-if="slotFrame.d1 === 0" filter="url(#glow-soft)">
              <path d="M182,3.2 H189.5 C195.2,3.2 197.5,7 197.5,12.3 C197.5,17.6 195.2,21.4 189.5,21.4 H182 Z" fill="none" stroke="url(#grad-violet-pink)" stroke-width="3.2" stroke-linejoin="round" />
              <rect x="195.8" y="10.8" width="3.2" height="3.2" fill="#FFFFFF" stroke="#EC4899" stroke-width="0.7" />
            </g>
            <g v-else-if="slotFrame.d1 === 1">
              <path d="M180.8,2.2 H190 C195.8,2.2 198.2,6.2 198.2,12.3 C198.2,18.4 195.8,22.4 190,22.4 H180.8 Z" fill="url(#grad-707-electric)" />
              <path d="M185.6,6.8 H189.4 C192.2,6.8 193.4,9 193.4,12.3 C193.4,15.6 192.2,17.8 189.4,17.8 H185.6 Z" fill="#000000" />
            </g>
            <g v-else>
              <path d="M181.5,2.5 H190 C195.2,2.5 197.8,6.5 197.8,12.3 C197.8,18.1 195.2,22.1 190,22.1 H181.5 Z" fill="rgba(250,204,21,0.18)" stroke="#FACC15" stroke-width="1.6" />
              <line x1="179" y1="12.3" x2="200" y2="12.3" stroke="#FACC15" stroke-width="0.7" stroke-dasharray="1.5 1.5" />
            </g>
          </g>
          <path
            v-else
            class="studio-official-glyph"
            d="M187.89,1.42c3.35,0,5.93.85,7.74,2.56,1.81,1.71,2.71,4.31,2.71,7.8,0,1.83-.2,3.45-.61,4.86s-1.04,2.6-1.89,3.57c-.85.97-1.94,1.7-3.26,2.21-1.32.51-2.89.76-4.69.76h-7.47V1.42h7.47ZM188.13,20.74c.32,0,.73-.03,1.22-.08s1.01-.17,1.55-.37c.55-.19,1.09-.47,1.63-.84.54-.37,1.02-.86,1.45-1.49.43-.63.78-1.42,1.05-2.36.27-.94.41-2.09.41-3.43s-.13-2.46-.38-3.49c-.25-1.03-.67-1.9-1.25-2.62-.58-.72-1.33-1.27-2.24-1.65-.92-.38-2.04-.56-3.38-.56h-4.88v16.89h4.82Z"
          />

          <!-- E (DESIGN) -->
          <g v-if="!lockedSlots.e1" :transform="slotTransform('e1')">
            <!-- Style 0: Vivid Acid-Lime Equalizer Bars -->
            <g v-if="slotFrame.e1 === 0" filter="url(#glow-soft)">
              <rect x="200.5" y="2.2" width="3.2" height="20.4" rx="1.6" fill="#22C55E" />
              <rect x="200.5" y="2.2" width="14.2" height="4.2" rx="2.1" fill="#A3FF12" />
              <rect x="200.5" y="10.2" width="11.4" height="4.2" rx="2.1" fill="#4ADE80" />
              <rect x="200.5" y="18.4" width="14.2" height="4.2" rx="2.1" fill="#2DD4BF" />
            </g>
            <!-- Style 1: Hot Coral Layered Block E -->
            <g v-else-if="slotFrame.e1 === 1">
              <path d="M214.8,2.2 H200.5 V22.6 H214.8 V17.8 H205.5 V14.5 H213.2 V10.1 H205.5 V7 H214.8 Z" fill="url(#grad-coral-hot)" />
              <circle cx="214" cy="4.6" r="1.4" fill="#FFFFFF" />
            </g>
            <!-- Style 2: Electric Cyan Technical Fader E -->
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
            class="studio-official-glyph"
            d="M215.08,1.42v2.44h-12.13v6.92h11.31v2.44h-11.31v7.53h12.22v2.44h-15.12V1.42h15.03Z"
          />

          <!-- S (DESIGN) -->
          <g v-if="!lockedSlots.s1" :transform="slotTransform('s1')">
            <!-- Style 0: Jagged Teal & Yellow Comic Sticker S -->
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
            <!-- Style 1: Neon Violet-Cyan S Ribbon -->
            <g v-else-if="slotFrame.s1 === 1" filter="url(#glow-soft)">
              <path d="M229.8,5.4 C227.5,2.2 218.8,2.4 218.8,7.2 C218.8,11.8 230.5,11.4 230.5,17 C230.5,22 220.8,22.6 217.8,19" fill="none" stroke="url(#grad-neon-tube)" stroke-width="3.6" stroke-linecap="round" />
            </g>
            <!-- Style 2: Pixel Red-Orange S -->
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
            class="studio-official-glyph"
            d="M227.74,4.39c-.97-.7-2.2-1.05-3.7-1.05-.61,0-1.21.06-1.8.18-.59.12-1.11.32-1.57.61s-.82.67-1.1,1.14c-.27.48-.41,1.07-.41,1.78,0,.67.2,1.21.59,1.63.4.42.92.76,1.58,1.02.66.26,1.41.48,2.24.66.83.17,1.68.36,2.55.56s1.71.44,2.54.72c.83.27,1.58.65,2.24,1.11.66.47,1.19,1.06,1.59,1.77.4.71.59,1.61.59,2.68,0,1.16-.26,2.15-.78,2.97-.52.82-1.18,1.49-2,2.01-.81.52-1.72.89-2.73,1.13-1.01.23-2.01.35-3,.35-1.22,0-2.37-.15-3.46-.46-1.09-.3-2.04-.77-2.87-1.39-.82-.62-1.47-1.41-1.95-2.38-.48-.96-.72-2.11-.72-3.43h2.74c0,.91.18,1.7.53,2.36.36.66.82,1.2,1.4,1.63.58.43,1.25.74,2.03.94.77.2,1.56.3,2.38.3.65,0,1.3-.06,1.97-.18.66-.12,1.25-.33,1.78-.62.53-.29.96-.7,1.28-1.2.32-.51.49-1.16.49-1.95,0-.75-.2-1.36-.59-1.83-.4-.47-.93-.85-1.59-1.14-.66-.29-1.41-.53-2.24-.72-.83-.18-1.68-.37-2.55-.56-.86-.19-1.71-.42-2.54-.67-.83-.25-1.58-.59-2.24-1.01-.66-.42-1.19-.95-1.59-1.62-.4-.66-.59-1.49-.59-2.48,0-1.1.22-2.05.67-2.85.45-.8,1.04-1.46,1.78-1.98.74-.52,1.59-.9,2.53-1.16.94-.25,1.91-.38,2.91-.38,1.12,0,2.15.13,3.11.4.95.26,1.79.68,2.51,1.25.72.57,1.29,1.29,1.71,2.15.42.86.64,1.89.69,3.09h-2.74c-.16-1.56-.73-2.7-1.69-3.4Z"
          />

          <!-- I (DESIGN) -->
          <g v-if="!lockedSlots.i1" :transform="slotTransform('i1')">
            <!-- Style 0: Mini Glowing Mobile Artboard / Phone Pass Frame -->
            <g v-if="slotFrame.i1 === 0">
              <rect x="233.2" y="1.8" width="6.4" height="21.2" rx="2" fill="#0B1220" stroke="#38BDF8" stroke-width="1.2" />
              <rect x="234.6" y="3.8" width="3.6" height="1.2" rx="0.6" fill="#FFFFFF" opacity="0.85" />
              <rect x="234.4" y="7" width="4" height="7" rx="0.8" fill="url(#grad-707-electric)" />
              <rect x="234.8" y="18.6" width="3.2" height="1.4" rx="0.7" fill="#4ADE80" />
            </g>
            <!-- Style 1: Neon Magenta Slider Track w/ Knob -->
            <g v-else-if="slotFrame.i1 === 1" filter="url(#glow-soft)">
              <rect x="235.1" y="2" width="2.5" height="20.5" rx="1.25" fill="#EC4899" />
              <circle cx="236.35" cy="9.5" r="2.7" fill="#FFFFFF" stroke="#EC4899" stroke-width="1" />
            </g>
            <!-- Style 2: Warm Gold Lightbeam -->
            <g v-else filter="url(#glow-soft)">
              <rect x="234.8" y="1.6" width="3.2" height="21.4" rx="1.6" fill="url(#grad-gold-clay)" />
            </g>
          </g>
          <path
            v-else
            class="studio-official-glyph"
            d="M237.79,1.42v21.76h-2.9V1.42h2.9Z"
          />

          <!-- G (DESIGN) -->
          <g v-if="!lockedSlots.g1" :transform="slotTransform('g1')">
            <!-- Style 0: Iridescent Rainbow Neon Arc G -->
            <g v-if="slotFrame.g1 === 0" filter="url(#glow-soft)">
              <path d="M258,7.4 C256,3.6 252.8,2.2 249.6,2.2 C244.4,2.2 241.6,6.4 241.6,12.3 C241.6,18.2 244.6,22.4 250.2,22.4 C255,22.4 258.4,19 258.4,13.6 H251" fill="none" stroke="url(#grad-rainbow-ring)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
              <circle cx="251" cy="13.6" r="1.7" fill="#FFFFFF" />
            </g>
            <!-- Style 1: Acid-Lime Radar Circle G -->
            <g v-else-if="slotFrame.g1 === 1">
              <circle cx="250.3" cy="12.3" r="9.4" fill="rgba(163,255,18,0.14)" stroke="#A3FF12" stroke-width="2.4" />
              <line x1="250.3" y1="12.3" x2="259.5" y2="12.3" stroke="#A3FF12" stroke-width="2.6" stroke-linecap="round" />
              <circle cx="250.3" cy="12.3" r="2.2" fill="#FFFFFF" />
            </g>
            <!-- Style 2: Warm Tangerine Poster Block G -->
            <g v-else>
              <path d="M258.5,8 C257,3.5 253.8,1.8 249.8,1.8 C244.2,1.8 241.2,6.2 241.2,12.3 C241.2,18.4 244.4,22.8 250.4,22.8 C255.6,22.8 259,19.4 259,13.6 V11.4 H250.2 V15.2 H254.6 C254.1,17.8 252.4,19 250.2,19 C247,19 245.5,16.4 245.5,12.3 C245.5,8.2 247.2,5.6 250.2,5.6 C252.2,5.6 253.6,6.6 254.3,8 Z" fill="url(#grad-coral-hot)" />
            </g>
          </g>
          <path
            v-else
            class="studio-official-glyph"
            d="M253.94,22.92c-1.26.5-2.53.75-3.81.75-1.63,0-3.08-.3-4.36-.9-1.28-.6-2.37-1.41-3.26-2.42-.9-1.02-1.58-2.18-2.04-3.51-.47-1.32-.7-2.69-.7-4.11,0-1.59.22-3.09.66-4.53.44-1.43,1.09-2.69,1.95-3.76.86-1.08,1.94-1.94,3.23-2.58,1.29-.64,2.8-.96,4.53-.96,1.18,0,2.29.14,3.34.41,1.05.27,1.98.71,2.8,1.3.82.59,1.51,1.34,2.07,2.24.56.9.94,2,1.14,3.28h-2.9c-.14-.83-.41-1.55-.79-2.15-.39-.6-.86-1.09-1.43-1.48-.57-.39-1.21-.68-1.94-.87s-1.49-.29-2.3-.29c-1.32,0-2.45.26-3.4.79-.95.53-1.72,1.22-2.32,2.09-.6.86-1.04,1.85-1.33,2.96s-.43,2.24-.43,3.4.16,2.23.49,3.28c.32,1.05.8,1.97,1.43,2.77s1.41,1.44,2.33,1.92c.92.48,2,.72,3.22.72,1.14,0,2.14-.18,3.02-.55s1.61-.87,2.21-1.51c.6-.64,1.05-1.39,1.36-2.26.3-.86.44-1.79.4-2.79h-6.95v-2.44h9.54v11.46h-1.83l-.76-2.71c-.85,1.14-1.91,1.96-3.17,2.45Z"
          />

          <!-- N (DESIGN) -->
          <g v-if="!lockedSlots.n1" :transform="slotTransform('n1')">
            <!-- Style 0: Electric 707 Blue Vector Path w/ 4 White Anchor Nodes -->
            <g v-if="slotFrame.n1 === 0" filter="url(#glow-soft)">
              <polyline points="264,22 264,3 277.5,22 277.5,3" fill="none" stroke="url(#grad-707-electric)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
              <rect x="262.4" y="1.4" width="3.2" height="3.2" fill="#FFFFFF" stroke="#0D72CB" stroke-width="0.7" />
              <rect x="262.4" y="20.4" width="3.2" height="3.2" fill="#FFFFFF" stroke="#0D72CB" stroke-width="0.7" />
              <rect x="275.9" y="1.4" width="3.2" height="3.2" fill="#FFFFFF" stroke="#38BDF8" stroke-width="0.7" />
              <rect x="275.9" y="20.4" width="3.2" height="3.2" fill="#FFFFFF" stroke="#38BDF8" stroke-width="0.7" />
            </g>
            <!-- Style 1: Mint-Teal Ribbon Fold N -->
            <g v-else-if="slotFrame.n1 === 1">
              <polyline points="264,22 264,3.2 277.5,21.5 277.5,3.2" fill="none" stroke="url(#grad-mint-teal)" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" />
            </g>
            <!-- Style 2: Rose-Gold Bold Diagonal N -->
            <g v-else>
              <rect x="262.5" y="2.2" width="4" height="20.4" rx="1" fill="#FB7185" />
              <rect x="275" y="2.2" width="4" height="20.4" rx="1" fill="#FACC15" />
              <line x1="264.5" y1="3.8" x2="277" y2="20.8" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round" />
            </g>
          </g>
          <path
            v-else
            class="studio-official-glyph"
            d="M265.19,1.42l11.46,17.65h.06V1.42h2.74v21.76h-3.17l-11.37-17.47h-.06v17.47h-2.74V1.42h3.08Z"
          />

          <!-- ===============================================================
               ROW 2: S T U D I O (6 individual morph -> official white slots)
               =============================================================== -->

          <!-- S (STUDIO) -->
          <g v-if="!lockedSlots.s2" :transform="slotTransform('s2')">
            <!-- Style 0: Magenta-Violet Brush S -->
            <g v-if="slotFrame.s2 === 0" filter="url(#glow-soft)">
              <path d="M175.4,32 C173,28.4 163.8,28.8 163.8,33.6 C163.8,38.4 176.2,37.8 176.2,43.6 C176.2,48.6 165.8,49.4 162.8,45.6" fill="none" stroke="url(#grad-violet-pink)" stroke-width="3.8" stroke-linecap="round" />
            </g>
            <!-- Style 1: Lime-Teal Comic Sticker S -->
            <g v-else-if="slotFrame.s2 === 1">
              <rect x="161.6" y="28.2" width="15.2" height="20.6" rx="7.6" fill="rgba(45,212,191,0.18)" stroke="#A3FF12" stroke-width="1.6" />
              <path d="M173.4,33 C171.6,31 165.2,31.2 165.2,34.8 C165.2,38 173.6,37.8 173.6,41.8 C173.6,45.2 166.8,45.8 164.8,43.4" fill="none" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round" />
            </g>
            <!-- Style 2: Warm Gold Neon Coil S -->
            <g v-else filter="url(#glow-soft)">
              <path d="M175,31.6 C172,28.6 164,29.2 164,33.8 C164,38.4 175.6,38.2 175.6,43.8 C175.6,48.4 166,49 163.2,45.6" fill="none" stroke="url(#grad-gold-clay)" stroke-width="3.4" stroke-linecap="round" />
            </g>
          </g>
          <path
            v-else
            class="studio-official-glyph"
            d="M176.25,33.92c-.04-.93-.24-1.75-.59-2.44-.36-.69-.84-1.27-1.45-1.74-.61-.47-1.34-.82-2.18-1.05-.84-.23-1.76-.35-2.76-.35-.61,0-1.27.07-1.97.21-.7.14-1.35.39-1.95.75-.6.36-1.09.83-1.48,1.43-.39.6-.58,1.35-.58,2.24s.21,1.59.64,2.13c.43.55.98.99,1.68,1.33.69.34,1.48.6,2.38.81.89.2,1.8.4,2.71.58.93.18,1.84.4,2.73.66s1.68.6,2.38,1.04c.7.44,1.26,1.01,1.69,1.71.43.7.64,1.58.64,2.64,0,1.14-.24,2.09-.73,2.87s-1.1,1.4-1.84,1.89-1.57.84-2.47,1.05c-.9.21-1.77.32-2.61.32-1.28,0-2.48-.14-3.6-.41s-2.09-.72-2.93-1.34c-.83-.62-1.49-1.42-1.97-2.39s-.71-2.16-.69-3.57h1.34c-.06,1.2.11,2.21.52,3.03.41.82.97,1.5,1.69,2.03s1.57.91,2.55,1.14c.97.23,2,.35,3.08.35.65,0,1.35-.08,2.09-.24s1.42-.44,2.04-.82c.62-.39,1.14-.89,1.55-1.52s.62-1.42.62-2.38-.21-1.66-.64-2.24c-.43-.58-.99-1.05-1.69-1.4-.7-.36-1.49-.64-2.38-.85-.88-.21-1.79-.41-2.73-.59-.91-.18-1.82-.4-2.71-.64-.89-.24-1.69-.57-2.38-.99-.69-.42-1.25-.95-1.68-1.62-.43-.66-.64-1.51-.64-2.55s.22-1.93.66-2.67c.44-.74,1.01-1.34,1.71-1.8.7-.46,1.49-.79,2.36-1.01.87-.21,1.74-.32,2.59-.32,1.14,0,2.2.13,3.18.38s1.85.65,2.59,1.19c.74.54,1.34,1.23,1.78,2.09.45.85.7,1.88.76,3.08h-1.34Z"
          />

          <!-- T (STUDIO) -->
          <g v-if="!lockedSlots.t2" :transform="slotTransform('t2')">
            <!-- Style 0: Electric Cyan T-Square Ruler -->
            <g v-if="slotFrame.t2 === 0" filter="url(#glow-soft)">
              <rect x="178.4" y="28" width="16.4" height="3.8" rx="1.2" fill="#38BDF8" />
              <rect x="184.7" y="30.5" width="3.8" height="18.6" rx="1.2" fill="url(#grad-707-electric)" />
              <line x1="181" y1="28.6" x2="181" y2="30.8" stroke="#000000" stroke-width="0.7" />
              <line x1="186.6" y1="28.6" x2="186.6" y2="30.8" stroke="#000000" stroke-width="0.7" />
              <line x1="192" y1="28.6" x2="192" y2="30.8" stroke="#000000" stroke-width="0.7" />
            </g>
            <!-- Style 1: Coral Poster T w/ Yellow Shadow -->
            <g v-else-if="slotFrame.t2 === 1">
              <path d="M179.4,29.2 H195.4 V33.2 H189.4 V50 H185.4 V33.2 H179.4 Z" fill="#FACC15" opacity="0.8" />
              <path d="M178.2,28 H194.2 V32 H188.2 V48.8 H184.2 V32 H178.2 Z" fill="url(#grad-coral-hot)" />
            </g>
            <!-- Style 2: Violet-Pink Brush T -->
            <g v-else filter="url(#glow-soft)">
              <path d="M178.5,29.8 C184,28.5 189.5,28.6 194.8,29.8" fill="none" stroke="url(#grad-violet-pink)" stroke-width="3.6" stroke-linecap="round" />
              <path d="M186.6,30 V48.6" fill="none" stroke="url(#grad-neon-tube)" stroke-width="3.4" stroke-linecap="round" />
            </g>
          </g>
          <path
            v-else
            class="studio-official-glyph"
            d="M178.23,28.86v-1.16h16.67v1.16h-7.68v20.61h-1.34v-20.61h-7.65Z"
          />

          <!-- U (STUDIO) -->
          <g v-if="!lockedSlots.u2" :transform="slotTransform('u2')">
            <!-- Style 0: Playful 3D Glossy Yellow-Gold Clay U -->
            <g v-if="slotFrame.u2 === 0">
              <path d="M198.4,29.2 V41.2 C198.4,46 201.4,48.2 204.7,48.2 C208,48.2 211,46 211,41.2 V29.2" fill="none" stroke="url(#grad-gold-clay)" stroke-width="5.2" stroke-linecap="round" />
              <path d="M197.8,31.2 V37.2" fill="none" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round" opacity="0.8" />
            </g>
            <!-- Style 1: Neon Violet-Blue Liquid Tube U -->
            <g v-else-if="slotFrame.u2 === 1" filter="url(#glow-soft)">
              <path d="M198.4,29.2 V41.2 C198.4,46 201.4,48.4 204.7,48.4 C208,48.4 211,46 211,41.2 V29.2" fill="none" stroke="url(#grad-neon-tube)" stroke-width="3.6" stroke-linecap="round" />
              <circle cx="198.4" cy="29.2" r="1.8" fill="#FFFFFF" />
              <circle cx="211" cy="29.2" r="1.8" fill="#FFFFFF" />
            </g>
            <!-- Style 2: Mint-Coral Magnet U -->
            <g v-else>
              <path d="M198.4,32 V41 C198.4,46 201.4,48.4 204.7,48.4 C208,48.4 211,46 211,41 V32" fill="none" stroke="url(#grad-mint-teal)" stroke-width="4.4" stroke-linecap="butt" />
              <rect x="196.2" y="28" width="4.4" height="4.2" rx="0.8" fill="#FF3B5C" />
              <rect x="208.8" y="28" width="4.4" height="4.2" rx="0.8" fill="#FF3B5C" />
            </g>
          </g>
          <path
            v-else
            class="studio-official-glyph"
            d="M197.73,27.7v13.05c0,.43.02.93.06,1.49.04.57.14,1.15.3,1.75s.39,1.19.69,1.77c.29.58.7,1.1,1.2,1.56.51.46,1.13.82,1.87,1.1.74.27,1.64.41,2.7.41,1.34,0,2.46-.19,3.37-.56.9-.38,1.64-.91,2.2-1.62.56-.7.96-1.55,1.2-2.54.24-1,.36-2.11.36-3.35v-13.05h1.34v13.05c0,1.3-.14,2.51-.41,3.63s-.74,2.09-1.39,2.93c-.65.83-1.52,1.49-2.61,1.97-1.09.48-2.44.72-4.07.72-1.28,0-2.38-.16-3.29-.49-.92-.32-1.67-.75-2.27-1.26s-1.07-1.11-1.42-1.78c-.35-.67-.61-1.35-.79-2.03-.18-.68-.3-1.34-.34-1.98-.04-.64-.06-1.2-.06-1.69v-13.05h1.34Z"
          />

          <!-- D (STUDIO) -->
          <g v-if="!lockedSlots.d2" :transform="slotTransform('d2')">
            <!-- Style 0: Bold Cyan-White Editorial Calligraphic D -->
            <g v-if="slotFrame.d2 === 0" filter="url(#glow-soft)">
              <path d="M218.2,28.8 H225.4 C231,28.8 233.6,32.6 233.6,38.6 C233.6,44.6 231,48.4 225.4,48.4 H218.2 Z" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linejoin="round" />
              <path d="M225.4,28.8 C231,28.8 233.6,32.6 233.6,38.6 C233.6,44.6 231,48.4 225.4,48.4" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linecap="round" opacity="0.65" />
            </g>
            <!-- Style 1: Hot Magenta & Gold Layered D -->
            <g v-else-if="slotFrame.d2 === 1">
              <path d="M217.5,28.2 H225.5 C231.2,28.2 234,32.4 234,38.6 C234,44.8 231.2,49 225.5,49 H217.5 Z" fill="url(#grad-violet-pink)" />
              <path d="M221.8,32.6 H225.2 C228,32.6 229.4,35 229.4,38.6 C229.4,42.2 228,44.6 225.2,44.6 H221.8 Z" fill="#000000" />
              <rect x="216.6" y="28.2" width="2.8" height="20.8" rx="1" fill="#FACC15" />
            </g>
            <!-- Style 2: Electric 707 Blue Blueprint Frame D -->
            <g v-else>
              <path d="M218,28.6 H225.4 C230.8,28.6 233.4,32.6 233.4,38.6 C233.4,44.6 230.8,48.6 225.4,48.6 H218 Z" fill="rgba(13,114,203,0.18)" stroke="#60A5FA" stroke-width="1.6" />
              <circle cx="218" cy="28.6" r="1.4" fill="#FFFFFF" />
              <circle cx="218" cy="48.6" r="1.4" fill="#FFFFFF" />
              <circle cx="233.4" cy="38.6" r="1.6" fill="#38BDF8" />
            </g>
          </g>
          <path
            v-else
            class="studio-official-glyph"
            d="M216.88,27.7h7.13c1.95,0,3.57.3,4.86.91,1.29.61,2.32,1.42,3.09,2.44.77,1.02,1.32,2.17,1.63,3.48.31,1.3.47,2.64.47,4.02,0,1.55-.2,2.98-.59,4.31s-1.01,2.48-1.84,3.46-1.88,1.74-3.15,2.3c-1.27.56-2.78.84-4.53.84h-7.07v-21.76ZM224.07,48.3c1.02,0,2.04-.16,3.06-.47s1.95-.84,2.79-1.59,1.51-1.74,2.03-2.99c.52-1.25.78-2.82.78-4.71,0-1.48-.15-2.75-.44-3.81-.29-1.06-.68-1.95-1.16-2.67-.48-.72-1.03-1.29-1.65-1.71-.62-.42-1.26-.74-1.92-.96-.66-.22-1.32-.37-1.98-.44-.66-.07-1.25-.11-1.78-.11h-5.58v19.45h5.85Z"
          />

          <!-- I (STUDIO) -->
          <g v-if="!lockedSlots.i2" :transform="slotTransform('i2')">
            <!-- Style 0: Mini Stylus / Apple Pencil Vertical Icon -->
            <g v-if="slotFrame.i2 === 0">
              <polygon points="237.9,27.2 239.7,31.2 236.1,31.2" fill="#FACC15" />
              <rect x="236.1" y="31.2" width="3.6" height="14.5" fill="#FFFFFF" />
              <rect x="236.1" y="45.7" width="3.6" height="3.6" rx="1.2" fill="#FB7185" />
            </g>
            <!-- Style 1: Acid-Lime Equalizer Pillar -->
            <g v-else-if="slotFrame.i2 === 1" filter="url(#glow-soft)">
              <rect x="236.2" y="28" width="3.4" height="4.2" rx="1" fill="#A3FF12" />
              <rect x="236.2" y="33.4" width="3.4" height="4.2" rx="1" fill="#4ADE80" />
              <rect x="236.2" y="38.8" width="3.4" height="4.2" rx="1" fill="#2DD4BF" />
              <rect x="236.2" y="44.2" width="3.4" height="4.8" rx="1" fill="#38BDF8" />
            </g>
            <!-- Style 2: Iridescent Violet Glass Capsule -->
            <g v-else filter="url(#glow-soft)">
              <rect x="236.3" y="27.8" width="3.2" height="21.4" rx="1.6" fill="url(#grad-violet-pink)" />
            </g>
          </g>
          <path
            v-else
            class="studio-official-glyph"
            d="M237.21,27.7h1.34v21.76h-1.34v-21.76Z"
          />

          <!-- O (STUDIO) -->
          <g v-if="!lockedSlots.o2" :transform="slotTransform('o2')">
            <!-- Style 0: Dark Liquid Glass Orb w/ Rainbow Rim (Direct Apple Creator Studio closing 'o' homage!) -->
            <g v-if="slotFrame.o2 === 0" filter="url(#glow-soft)">
              <circle cx="251.8" cy="38.6" r="10.2" fill="url(#grad-glass-core)" stroke="url(#grad-rainbow-ring)" stroke-width="2.4" />
              <path d="M245.5,33.6 C247.4,31 250.8,30.2 254,31" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity="0.92" />
              <circle cx="256.8" cy="43.5" r="1.4" fill="#38BDF8" />
            </g>
            <!-- Style 1: Glowing Coral-Gold Sun Ring -->
            <g v-else-if="slotFrame.o2 === 1" filter="url(#glow-soft)">
              <circle cx="251.8" cy="38.6" r="9.6" fill="none" stroke="url(#grad-coral-hot)" stroke-width="3.6" />
              <circle cx="251.8" cy="38.6" r="4.2" fill="#FACC15" />
            </g>
            <!-- Style 2: Electric 707 Blue Ripple Circle -->
            <g v-else filter="url(#glow-soft)">
              <circle cx="251.8" cy="38.6" r="10.2" fill="rgba(13,114,203,0.16)" stroke="#38BDF8" stroke-width="2.1" />
              <circle cx="251.8" cy="38.6" r="6" fill="none" stroke="#60A5FA" stroke-width="1.3" />
              <circle cx="251.8" cy="38.6" r="2.1" fill="#FFFFFF" />
            </g>
          </g>
          <path
            v-else
            class="studio-official-glyph"
            d="M262.11,38.58c0,1.58-.23,3.07-.7,4.46-.47,1.39-1.14,2.6-2.03,3.63s-1.97,1.83-3.25,2.42-2.73.88-4.36.88-3.08-.29-4.37-.88c-1.29-.59-2.38-1.4-3.26-2.42-.89-1.03-1.56-2.24-2.03-3.63-.47-1.39-.7-2.88-.7-4.46s.23-3.07.7-4.47c.47-1.39,1.14-2.6,2.03-3.63.88-1.03,1.97-1.83,3.26-2.42,1.29-.59,2.75-.88,4.37-.88s3.08.29,4.36.88c1.28.59,2.36,1.4,3.25,2.42.88,1.03,1.56,2.24,2.03,3.63.47,1.39.7,2.88.7,4.47ZM242.75,38.58c0,1.4.2,2.72.61,3.96.41,1.24,1,2.32,1.77,3.25.77.93,1.72,1.66,2.84,2.21,1.12.55,2.39.82,3.81.82s2.69-.27,3.79-.82c1.11-.55,2.05-1.28,2.82-2.21.77-.92,1.36-2.01,1.77-3.25.41-1.24.61-2.56.61-3.96s-.2-2.72-.61-3.96c-.41-1.24-1-2.32-1.77-3.25s-1.71-1.66-2.82-2.21c-1.11-.55-2.37-.82-3.79-.82s-2.69.27-3.81.82c-1.12.55-2.06,1.28-2.84,2.21-.77.92-1.36,2.01-1.77,3.25-.41,1.24-.61,2.56-.61,3.96Z"
          />
        </svg>

        <!-- Specular Light Sweep strictly alpha-masked to the 707 DESIGN STUDIO silhouette -->
        <div v-if="allLocked" class="studio-specular-mask" aria-hidden="true">
          <span
            class="studio-specular-beam"
            :class="{ 'is-sweeping': sweepActive }"
          />
        </div>
      </div>

      <!-- ACT 3: Exact 707 AI APP "Let's get you inside." Word-by-Word Handoff Scene -->
      <p v-if="showHandoffStage" class="studio-intro-handoff">
        <span
          v-for="(word, wIdx) in handoffWords"
          :key="wIdx"
          class="studio-intro-handoff-word"
          :style="{ '--hw-i': wIdx }"
        >
          {{ word }}
        </span>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue';

const props = withDefaults(defineProps<{
  lang?: 'en' | 'id';
}>(), {
  lang: 'en'
});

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

// Subtle expressive stop-motion micro-tilt & scale per style frame (gives tactile Apple kinetic energy)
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

const emit = defineEmits<{
  (e: 'reveal'): void;
  (e: 'done'): void;
}>();

// Act 1: 85%-Viewport Space Black MacBook Pro 14-inch — Continuous Unified Artboard State
const showMbpStage = ref(true);
const mbpFrame = ref<0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>(0);
const mbpExiting = ref(false);
const frameSingleText = ref('So');
const soWeBorderActive = ref(false);
const rebuiltTyped = ref('');
const rebuiltTyping = ref(false);
const rebuiltBorderActive = ref(false);
const rebuiltDragging = ref(false);
const howWeVisible = ref(false);
const howWeTyped = ref('');
const howWeTyping = ref(false);
const howWeBorderActive = ref(false);
const designVisible = ref(false);
const designTyped = ref('');
const designTyping = ref(false);
const mbpZoomFull = ref(false);
const allCopyDeleted = ref(false);

// Act 2 & Act 3: Creative Logo Morph + "Let's get you inside." Handoff state
const hasEntered = ref(false);
const showLogoStage = ref(false);
const logoVisible = ref(false);
const logoExiting = ref(false);
const mark707Locked = ref(false);
const allLocked = ref(false);
const sweepActive = ref(false);
const showHandoffStage = ref(false);
const isExiting = ref(false);

const handoffWords = computed(() =>
  props.lang === 'id'
    ? ['Masuk', 'ke', 'ruang', 'kerja.']
    : ["Let's", 'get', 'you', 'inside.']
);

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

const timers: ReturnType<typeof setTimeout>[] = [];
let finished = false;

function at(ms: number, fn: () => void) {
  const id = setTimeout(() => {
    if (!finished) fn();
  }, ms);
  timers.push(id);
}

function clearAllTimers() {
  timers.forEach(clearTimeout);
  timers.length = 0;
}

function skipNow() {
  if (isExiting.value || finished) return;
  clearAllTimers();
  showMbpStage.value = false;
  showLogoStage.value = true;
  logoVisible.value = true;
  mark707Locked.value = true;
  (Object.keys(lockedSlots) as Array<keyof typeof lockedSlots>).forEach((k) => {
    lockedSlots[k] = true;
  });
  allLocked.value = true;
  isExiting.value = true;
  emit('reveal');
  const id = setTimeout(() => {
    finished = true;
    emit('done');
  }, 460);
  timers.push(id);
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
    skipNow();
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);

  const waveA: SlotKey[] = ['m7a', 'm7b', 'd1', 's1', 'g1', 's2', 'u2', 'i2'];
  const waveB: SlotKey[] = ['m0', 'e1', 'i1', 'n1', 't2', 'd2', 'o2'];

  // Stage enters immediately
  at(20, () => {
    hasEntered.value = true;
  });

  // =========================================================================
  // ACT 1: Space Black MacBook Pro 14" — Continuous Single-Line Flow -> Poster
  // =========================================================================
  // Frame 1 (Typing Awal): "So" (Extra-Bold) + green baseline + vertical white guide
  at(40, () => {
    mbpFrame.value = 1;
    frameSingleText.value = 'S';
  });
  at(150, () => {
    frameSingleText.value = 'So';
  });

  // Frame 2: Continues typing on the same line -> "So we" (Extra-Bold)
  at(360, () => {
    mbpFrame.value = 2;
    frameSingleText.value = 'So ';
  });
  at(430, () => {
    frameSingleText.value = 'So w';
  });
  at(510, () => {
    frameSingleText.value = 'So we';
  });

  // Frame 3 (Variable Font Toggle): Instant snap Extra-Bold -> Hairline (100)
  at(760, () => {
    mbpFrame.value = 3;
  });

  // Frame 4 (Variable Font Toggle): Instant snap Hairline -> Extra-Bold (900)
  at(980, () => {
    mbpFrame.value = 4;
  });

  // Frame 5 (Variable Font Settle): Snaps cleanly into Light (300) on pitch black right before "rebuilt" appears
  at(1220, () => {
    mbpFrame.value = 5;
  });

  // Frame 6 (Continuous Single-Line Typing into Bold "rebuilt" with active white border):
  at(1460, () => {
    mbpFrame.value = 6;
    rebuiltTyped.value = '';
    rebuiltTyping.value = true;
    rebuiltBorderActive.value = true;
    rebuiltDragging.value = false;
  });

  const rebuiltWord = 'rebuilt';
  Array.from(rebuiltWord).forEach((_, idx) => {
    at(1510 + idx * 58, () => {
      rebuiltTyped.value = rebuiltWord.slice(0, idx + 1);
    });
  });
  at(1510 + rebuiltWord.length * 58 + 90, () => {
    rebuiltTyping.value = false;
  });

  // Frame 7a (LIVE DRAG! Same DOM elements physically glide:
  // "So we" -> Row 1 Top-Left, while user DRAGS "[ rebuilt ]" by its text border -> Row 2 Right!)
  at(2140, () => {
    rebuiltDragging.value = true;
    rebuiltBorderActive.value = true;
  });
  at(2220, () => {
    mbpFrame.value = 7;
  });

  // Frame 7b ("rebuilt" lands cleanly on Row 2 -> border & drag pointer release -> "how we" types live on Row 3!)
  at(2780, () => {
    rebuiltDragging.value = false;
    rebuiltBorderActive.value = false;
    howWeVisible.value = true;
    howWeBorderActive.value = true;
    howWeTyping.value = true;
    howWeTyped.value = '';
  });

  const howWeWord = 'how we';
  Array.from(howWeWord).forEach((_, idx) => {
    at(2830 + idx * 56, () => {
      howWeTyped.value = howWeWord.slice(0, idx + 1);
    });
  });
  at(2830 + howWeWord.length * 56 + 70, () => {
    howWeTyping.value = false;
  });

  // Frame 8 (Vibrant Purple-Magenta Bloom + "design a form" types continuously inside Row 4 active border + touch rings!)
  at(3320, () => {
    mbpFrame.value = 8;
    howWeBorderActive.value = false;
    designVisible.value = true;
    designTyping.value = true;
    designTyped.value = '';
  });

  const designWord = 'design a form';
  Array.from(designWord).forEach((_, idx) => {
    at(3370 + idx * 42, () => {
      designTyped.value = designWord.slice(0, idx + 1);
    });
  });
  at(3370 + designWord.length * 42 + 80, () => {
    designTyping.value = false;
  });

  // =========================================================================
  // CONTINUOUS MULTI-SELECT -> FULL-SCREEN ZOOM -> DELETE -> ZERO-GAP LOGO MORPH!
  // =========================================================================
  // 1) User Shift-selects all 4 lines one by one (design a form already selected -> how we -> rebuilt -> So we)
  at(4220, () => {
    howWeBorderActive.value = true;
  });
  at(4315, () => {
    rebuiltBorderActive.value = true;
  });
  at(4410, () => {
    soWeBorderActive.value = true;
  });

  // 2) MacBook Pro frame smoothly enlarges into full-screen view (no more bezel!)
  at(4520, () => {
    mbpZoomFull.value = true;
  });

  // 3) Mid-enlargement, user presses Delete on keyboard -> ALL 4 selected lines vanish instantaneously!
  at(4760, () => {
    allCopyDeleted.value = true;
  });

  // 4) ZERO FRAME GAP -> 707 DESIGN STUDIO Creative Morph erupts immediately while the 707 Blue canvas fades silkily into pure black!
  const morphStart = 4860;
  at(5980, () => {
    showMbpStage.value = false;
  });

  // =========================================================================
  // ACT 2: Apple Creator Studio Creative Morph -> Official 707 DESIGN STUDIO
  // =========================================================================
  at(morphStart, () => {
    showLogoStage.value = true;
  });
  at(morphStart + 25, () => {
    logoVisible.value = true;
  });

  // Crisp stop-motion creative cuts (~85-95ms cadence)
  at(morphStart + 120, () => {
    waveA.forEach((k) => { slotFrame[k] = 1; });
  });
  at(morphStart + 205, () => {
    waveB.forEach((k) => { slotFrame[k] = 1; });
  });
  at(morphStart + 295, () => {
    waveA.forEach((k) => { slotFrame[k] = 2; });
  });
  at(morphStart + 385, () => {
    waveB.forEach((k) => { slotFrame[k] = 2; });
  });
  at(morphStart + 475, () => {
    waveA.forEach((k) => { slotFrame[k] = 0; });
  });
  at(morphStart + 560, () => {
    waveB.forEach((k) => { slotFrame[k] = 0; });
  });

  // Staggered snap-lock into crisp official white 707 DESIGN STUDIO
  at(morphStart + 635, () => {
    lockedSlots.d1 = true;
    lockedSlots.o2 = true;
    slotFrame.m0 = 1;
    slotFrame.s1 = 1;
  });
  at(morphStart + 710, () => {
    lockedSlots.s2 = true;
    lockedSlots.i1 = true;
    lockedSlots.n1 = true;
    slotFrame.m7a = 1;
    slotFrame.m7b = 2;
  });
  at(morphStart + 790, () => {
    lockedSlots.e1 = true;
    lockedSlots.t2 = true;
    lockedSlots.d2 = true;
    slotFrame.u2 = 1;
    slotFrame.g1 = 1;
  });
  // Hero Anchor Beat: 707 Mark slams cleanly into pure official white!
  at(morphStart + 870, () => {
    mark707Locked.value = true;
    lockedSlots.i2 = true;
  });
  at(morphStart + 950, () => {
    lockedSlots.s1 = true;
    lockedSlots.u2 = true;
  });
  at(morphStart + 1025, () => {
    lockedSlots.g1 = true;
    allLocked.value = true;
  });

  // Alpha-masked Specular Light Sweep strictly inside the 707 DESIGN STUDIO silhouette
  at(morphStart + 1080, () => {
    sweepActive.value = true;
  });

  // =========================================================================
  // ACT 3: Exact 707 AI APP "Let's get you inside." Word-by-Word Handoff Scene
  // =========================================================================
  // Logo dissolves gently upward right before "Let's get you inside." floats in
  at(morphStart + 2060, () => {
    logoExiting.value = true;
  });
  at(morphStart + 2580, () => {
    showLogoStage.value = false;
  });

  // Word-by-word handoff + sweeping breathing 707 Blue LED horizon ambience
  at(morphStart + 2340, () => {
    showHandoffStage.value = true;
  });

  // Cross-fade into Login card cleanly as handoff lifts upward
  at(morphStart + 4480, () => {
    isExiting.value = true;
    emit('reveal');
  });

  at(morphStart + 5280, () => {
    finished = true;
    emit('done');
  });
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  clearAllTimers();
});
</script>

<style scoped>
/* =========================================================================
   707 DESIGN STUDIO — CINEMATIC CREATIVE MORPH INTRO
   Apple Creator Studio stop-motion energy -> crisp 707 Studio precision
   ========================================================================= */
.studio-intro-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: #000000;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: pointer;
  user-select: none;
  opacity: 1;
  transition: opacity 0.68s cubic-bezier(0.22, 1, 0.36, 1);
}

.studio-intro-overlay.is-exiting {
  opacity: 0;
  pointer-events: none;
}

/* Signature 707 Blue Atmospheric Backlight (blooms softly on lock impact) */
.studio-intro-backlight {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1);
}

.studio-intro-overlay.is-locked .studio-intro-backlight {
  opacity: 1;
}

/* Fade center backlight gently back into pure black as Act 3 ("Let's get you inside.") lights up the bottom LED horizon */
.studio-intro-overlay.is-handoff .studio-intro-backlight {
  opacity: 0;
  transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1);
}

.studio-intro-orb-a {
  position: absolute;
  top: 50%;
  left: 44%;
  width: min(56vw, 560px);
  height: min(36vh, 300px);
  transform: translate(-50%, -50%);
  border-radius: 9999px;
  background: radial-gradient(
    ellipse at center,
    rgba(13, 114, 203, 0.28) 0%,
    rgba(37, 99, 235, 0.10) 48%,
    rgba(0, 0, 0, 0) 76%
  );
  filter: blur(42px);
}

.studio-intro-orb-b {
  position: absolute;
  top: 50%;
  left: 58%;
  width: min(44vw, 440px);
  height: min(30vh, 250px);
  transform: translate(-50%, -50%);
  border-radius: 9999px;
  background: radial-gradient(
    ellipse at center,
    rgba(96, 165, 250, 0.16) 0%,
    rgba(56, 189, 248, 0.05) 52%,
    rgba(0, 0, 0, 0) 78%
  );
  filter: blur(48px);
}

/* =========================================================================
   EXACT 707 AI APP BOTTOM SWEEPING LED BLUE AMBIENCE (Act 3 Handoff)
   ========================================================================= */
.studio-handoff-glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  overflow: hidden;
  opacity: 0;
  animation: studioGlowCycle 2.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.studio-handoff-glow::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 140px;
  pointer-events: none;
  background: linear-gradient(
    to top,
    rgba(59, 130, 246, 0.78) 0%,
    rgba(37, 99, 235, 0.36) 20%,
    rgba(29, 78, 216, 0.14) 56%,
    transparent 100%
  );
}

.studio-handoff-blob-veil,
.studio-handoff-blob-a,
.studio-handoff-blob-b {
  position: absolute;
  pointer-events: none;
  -webkit-filter: blur(36px);
  filter: blur(36px);
}

.studio-handoff-blob-veil {
  inset: 0;
  background: radial-gradient(
    ellipse 115% 26% at 50% 100%,
    rgba(6, 33, 68, 0.80) 0%,
    rgba(6, 33, 68, 0.40) 44%,
    transparent 88%
  );
}

.studio-handoff-blob-a {
  left: 0;
  bottom: 0;
  width: 78%;
  height: 24%;
  background: radial-gradient(
    ellipse at center,
    rgba(37, 99, 235, 0.82) 0%,
    rgba(29, 78, 216, 0.50) 36%,
    rgba(6, 33, 68, 0.22) 64%,
    transparent 90%
  );
  animation: studioBlobDriftA 2.4s linear infinite;
}

.studio-handoff-blob-b {
  left: 0;
  bottom: 0;
  width: 64%;
  height: 20%;
  background: radial-gradient(
    ellipse at center,
    rgba(96, 165, 250, 0.66) 0%,
    rgba(37, 99, 235, 0.38) 38%,
    rgba(6, 33, 68, 0.18) 66%,
    transparent 92%
  );
  animation: studioBlobDriftB 2.4s linear infinite;
  animation-delay: -1.2s;
}

@keyframes studioGlowCycle {
  0% { opacity: 0; }
  18% { opacity: 1; }
  72% { opacity: 0.9; }
  100% { opacity: 0; }
}

@keyframes studioBlobDriftA {
  0% {
    transform: translate3d(-75%, 0, 0);
    opacity: 0.35;
  }
  50% {
    transform: translate3d(55%, 0, 0);
    opacity: 0.9;
  }
  100% {
    transform: translate3d(185%, 0, 0);
    opacity: 0.35;
  }
}

@keyframes studioBlobDriftB {
  0% {
    transform: translate3d(-65%, 0, 0);
    opacity: 0.4;
  }
  50% {
    transform: translate3d(70%, 0, 0);
    opacity: 0.85;
  }
  100% {
    transform: translate3d(195%, 0, 0);
    opacity: 0.4;
  }
}

/* Centerpiece Stage (matches 707 AI APP .login-intro-stage width: 100%) */
.studio-intro-stage {
  position: relative;
  z-index: 2;
  width: 100%;
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  opacity: 0;
  transform: scale(0.92);
  transition:
    opacity 0.16s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.68s cubic-bezier(0.22, 1, 0.36, 1);
}

.studio-intro-overlay.is-entered .studio-intro-stage {
  opacity: 1;
  transform: scale(1);
}

.studio-intro-overlay.is-locked .studio-intro-stage {
  transform: scale(1.015);
}

.studio-intro-overlay.is-exiting .studio-intro-stage {
  transform: scale(1.055);
  transition: transform 0.68s cubic-bezier(0.22, 1, 0.36, 1);
}

/* =========================================================================
   ACT 1: SPACE BLACK MACBOOK PRO 14-INCH — 8-FRAME APPLE TYPOGRAPHY STORYBOARD
   ========================================================================= */
.mbp-stage {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transform: scale(0.95) translateY(8px);
  transition:
    opacity 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.48s cubic-bezier(0.22, 1, 0.36, 1);
}

.mbp-stage.is-frame-1,
.mbp-stage.is-frame-2,
.mbp-stage.is-frame-3,
.mbp-stage.is-frame-4,
.mbp-stage.is-frame-5,
.mbp-stage.is-frame-6,
.mbp-stage.is-frame-7,
.mbp-stage.is-frame-8 {
  opacity: 1;
  transform: scale(1) translateY(0);
}

.mbp-stage.is-frame-8 {
  transform: scale(1.015) translateY(0);
}

.mbp-stage.is-exiting {
  opacity: 0;
  transform: scale(0.90) translateY(-4px);
  transition:
    opacity 0.32s cubic-bezier(0.4, 0, 1, 1),
    transform 0.36s cubic-bezier(0.4, 0, 1, 1);
}

.mbp-device {
  position: relative;
  /* ~85% screen-to-ratio Space Black MacBook Pro 14-inch */
  width: min(85vw, calc(82vh * 1.52), 1180px);
  display: flex;
  flex-direction: column;
  align-items: center;
  transform-origin: center center;
  will-change: transform;
}

/* Space Black Anodized Display Lid */
.mbp-lid {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  padding: clamp(7px, 0.95vw, 12px) clamp(7px, 0.95vw, 12px) clamp(9px, 1.15vw, 14px);
  border-radius: clamp(16px, 2vw, 24px) clamp(16px, 2vw, 24px) 7px 7px;
  background: linear-gradient(
    180deg,
    #1c1c20 0%,
    #0e0e11 16%,
    #09090b 100%
  );
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.24),
    inset 0 0 0 1px rgba(0, 0, 0, 0.85),
    0 28px 80px rgba(0, 0, 0, 0.94);
}

/* MacBook Pro 14" Top Camera Notch */
.mbp-notch {
  position: absolute;
  top: clamp(7px, 0.95vw, 12px);
  left: 50%;
  transform: translateX(-50%);
  width: clamp(64px, 9.2vw, 114px);
  height: clamp(11px, 1.35vw, 16px);
  background: #060608;
  border-bottom-left-radius: 7px;
  border-bottom-right-radius: 7px;
  z-index: 14;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mbp-camera-dot {
  width: 4px;
  height: 4px;
  border-radius: 9999px;
  background: radial-gradient(circle, #1e3a5f 0%, #090d16 70%);
  border: 0.5px solid rgba(255, 255, 255, 0.12);
}

/* Space Black Unibody Chassis Base Lip */
.mbp-base {
  position: relative;
  width: 110%;
  height: clamp(11px, 1.35vw, 16px);
  border-radius: 2px 2px 12px 12px;
  background: linear-gradient(
    90deg,
    #141417 0%,
    #2d2d33 10%,
    #232328 50%,
    #2d2d33 90%,
    #141417 100%
  );
  border-top: 0.5px solid rgba(255, 255, 255, 0.24);
  box-shadow:
    inset 0 -2px 4px rgba(0, 0, 0, 0.72),
    0 16px 36px rgba(0, 0, 0, 0.92);
  display: flex;
  justify-content: center;
}

.mbp-base-notch {
  width: 14%;
  height: clamp(4px, 0.55vw, 6px);
  border-bottom-left-radius: 5px;
  border-bottom-right-radius: 5px;
  background: linear-gradient(180deg, #0a0a0d 0%, #16161a 100%);
  box-shadow: inset 0 -0.5px 0 rgba(255, 255, 255, 0.14);
}

/* Floor reflection glow beneath MacBook Pro (707 Studio Blue) */
.mbp-floor-glow {
  position: absolute;
  bottom: -28px;
  width: 82%;
  height: 36px;
  border-radius: 9999px;
  background: radial-gradient(
    ellipse at center,
    rgba(13, 114, 203, 0.52) 0%,
    rgba(56, 189, 248, 0.18) 52%,
    rgba(0, 0, 0, 0) 80%
  );
  filter: blur(22px);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.55s ease;
}

.mbp-stage.is-frame-7 .mbp-floor-glow {
  opacity: 0.45;
}

.mbp-stage.is-frame-8 .mbp-floor-glow {
  opacity: 0.92;
}

/* Inner 16:10 Screen */
.mbp-screen {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 9px;
  overflow: hidden;
  background: #000000;
  container-type: inline-size;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif;
}

/* =========================================================================
   SCREEN BACKDROP LAYERS (Pitch Black -> Midnight Cobalt -> Deep Sapphire -> 707 Studio Blue)
   ========================================================================= */
.mbp-bg-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.48s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Frame 6: Subtle midnight cobalt underglow rising from bottom as "rebuilt" types */
.mbp-bg-blue-soft {
  background: linear-gradient(
    180deg,
    #010409 0%,
    #041022 54%,
    #08244a 100%
  );
}

.mbp-stage.is-frame-6 .mbp-bg-blue-soft {
  opacity: 1;
}

/* Frame 7: Rich deep 707 sapphire gradient across the 14" MacBook Pro screen */
.mbp-bg-blue-deep {
  background: linear-gradient(
    180deg,
    #040e20 0%,
    #08254d 54%,
    #0b3e7a 100%
  );
}

.mbp-stage.is-frame-7 .mbp-bg-blue-deep {
  opacity: 1;
}

/* Frame 8: Luminous 707 Studio Blue (#0D72CB) + Electric Cyan-Blue + Sculpted Blue Sphere */
.mbp-bg-blue-hero {
  background:
    radial-gradient(ellipse at 72% 88%, rgba(56, 189, 248, 0.68) 0%, rgba(13, 114, 203, 0) 64%),
    linear-gradient(
      180deg,
      #061c3d 0%,
      #0a4486 44%,
      #0d72cb 78%,
      #2596f5 100%
    );
}

.mbp-blue-sphere {
  position: absolute;
  left: 50%;
  top: 42%;
  width: 28cqw;
  height: 28cqw;
  transform: translate(-50%, -50%) scale(0.75);
  border-radius: 9999px;
  background: radial-gradient(
    circle at 42% 38%,
    rgba(96, 165, 250, 0.82) 0%,
    rgba(13, 114, 203, 0.48) 55%,
    rgba(8, 36, 74, 0) 76%
  );
  filter: blur(6px);
  opacity: 0;
  transition:
    opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.78s cubic-bezier(0.22, 1, 0.36, 1);
}

.mbp-stage.is-frame-8 .mbp-bg-blue-hero {
  opacity: 1;
}

.mbp-stage.is-frame-8 .mbp-blue-sphere {
  opacity: 0.92;
  transform: translate(-50%, -50%) scale(1);
}

/* =========================================================================
   FRAME 8: CRISP BOTTOM WHITE HAIRLINES
   ========================================================================= */
.mbp-final-baselines {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 3;
  opacity: 0;
  transition: opacity 0.36s ease;
}

.mbp-stage.is-frame-8 .mbp-final-baselines {
  opacity: 1;
}

.mbp-fline {
  position: absolute;
  left: 0;
  right: 0;
  height: 0.75px;
  background: rgba(255, 255, 255, 0.38);
}

/* =========================================================================
   707 DESIGN STUDIO AUTHENTIC BOTTOM EDITOR DOCK (FloatingQuickAdd + ViewportControls)
   ========================================================================= */
.mbp-bottom-docks {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 2.2%;
  z-index: 12;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 2.4%;
  transition: opacity 0.26s ease, transform 0.28s ease;
}

.mbp-dock-pill {
  display: inline-flex;
  align-items: center;
  gap: clamp(2px, 0.35vw, 4px);
  padding: clamp(3px, 0.35vw, 4px);
  border-radius: 9999px;
  -webkit-backdrop-filter: blur(18px) saturate(180%);
  backdrop-filter: blur(18px) saturate(180%);
  background: rgba(245, 245, 247, 0.14);
  border: 0.75px solid rgba(255, 255, 255, 0.22);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.28),
    0 10px 28px rgba(0, 0, 0, 0.34);
  transition: background-color 0.35s ease, border-color 0.35s ease;
}

.mbp-stage.is-frame-8 .mbp-dock-pill {
  background: rgba(255, 255, 255, 0.18);
  border-color: rgba(255, 255, 255, 0.30);
}

.mbp-dock-right {
  position: absolute;
  right: 2.4%;
}

.mbp-dock-btn {
  width: clamp(22px, 2.7vw, 34px);
  height: clamp(22px, 2.7vw, 34px);
  border-radius: 9999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.78);
  background: transparent;
  transition:
    background-color 0.22s ease,
    color 0.22s ease,
    transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.22s ease;
}

.mbp-dock-btn.is-sm {
  width: clamp(20px, 2.4vw, 30px);
  height: clamp(20px, 2.4vw, 30px);
}

.mbp-dock-btn svg {
  width: clamp(11px, 1.35vw, 16px);
  height: clamp(11px, 1.35vw, 16px);
}

.mbp-dock-btn.is-active {
  background: rgba(255, 255, 255, 0.96);
  color: #09090b;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.28);
  transform: scale(1.04);
}

.mbp-dock-zoom {
  height: clamp(20px, 2.4vw, 30px);
  padding: 0 clamp(6px, 0.8vw, 10px);
  border-radius: 9999px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: rgba(255, 255, 255, 0.88);
}

.mbp-dock-zoom svg {
  width: clamp(10px, 1.15vw, 13.5px);
  height: clamp(10px, 1.15vw, 13.5px);
  flex-shrink: 0;
}

.mbp-dock-zoom-txt {
  font-size: clamp(8px, 0.9vw, 10.5px);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;
  white-space: nowrap;
}

/* =========================================================================
   UNIFIED CONTINUOUS ARTBOARD CANVAS (Zero DOM Cuts Across F1–F8!)
   ========================================================================= */
.mbp-unified-canvas {
  position: relative;
  z-index: 6;
  width: 100%;
  height: 100%;
  color: #ffffff;
  transition: opacity 0.09s ease-out, transform 0.12s ease-out;
}

/* Instant tactile keyboard Delete pop — all 4 selected lines disappear cleanly together! */
.mbp-unified-canvas.is-all-deleted {
  opacity: 0;
  transform: scale(0.96);
}

/* Subtle selection tint when all 4 lines are multi-selected prior to pressing Delete */
.is-multi-selected {
  background: rgba(255, 255, 255, 0.11);
}

.mbp-el-text {
  display: inline-block;
  white-space: nowrap;
  line-height: 0.88;
  color: rgba(255, 255, 255, 0.98);
}

/* -------------------------------------------------------------------------
   ELEMENT 1: "So" -> "So we"
   F1-5: Dead-centered vertically & horizontally
   F6: Glides left along exact center line as "rebuilt" types beside it
   F7-8: Glides smoothly up to Row 1 Top-Left!
   ------------------------------------------------------------------------- */
.mbp-el-sowe {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: inline-flex;
  align-items: baseline;
  transition:
    left 0.52s cubic-bezier(0.22, 1, 0.36, 1),
    top 0.54s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.54s cubic-bezier(0.22, 1, 0.36, 1);
}

.mbp-el-sowe .mbp-el-text {
  transition: font-size 0.44s cubic-bezier(0.22, 1, 0.36, 1);
}

/* F1: Massive Extra-Bold "So" */
.mbp-stage.is-frame-1 .mbp-el-sowe .mbp-el-text {
  font-size: 38cqw;
  font-weight: 900;
  font-variation-settings: "wght" 900;
  letter-spacing: -0.055em;
}

/* F2 & F4: Extra-Bold "So we" */
.mbp-stage.is-frame-2 .mbp-el-sowe .mbp-el-text,
.mbp-stage.is-frame-4 .mbp-el-sowe .mbp-el-text {
  font-size: 19.5cqw;
  font-weight: 900;
  font-variation-settings: "wght" 900;
  letter-spacing: -0.05em;
}

/* F3: Hairline (100) toggle */
.mbp-stage.is-frame-3 .mbp-el-sowe .mbp-el-text {
  font-size: 19.5cqw;
  font-weight: 100;
  font-variation-settings: "wght" 100;
  letter-spacing: -0.025em;
}

/* F5: Settles cleanly into Light (300) on pitch black before "rebuilt" appears */
.mbp-stage.is-frame-5 .mbp-el-sowe .mbp-el-text {
  font-size: 19.5cqw;
  font-weight: 300;
  font-variation-settings: "wght" 300;
  letter-spacing: -0.032em;
}

/* F6: Glides left on exact center line in Light (300) as "rebuilt" types beside it */
.mbp-stage.is-frame-6 .mbp-el-sowe {
  left: 8.5%;
  top: 50%;
  transform: translate(0, -50%);
}
.mbp-stage.is-frame-6 .mbp-el-sowe .mbp-el-text {
  font-size: 14.4cqw;
  font-weight: 300;
  font-variation-settings: "wght" 300;
  letter-spacing: -0.034em;
}

/* F7 & F8: Maximized full-screen Row 1 Top-Left (permanent invisible border so multi-select adds zero 1px shift!) */
.mbp-stage.is-frame-7 .mbp-el-sowe,
.mbp-stage.is-frame-8 .mbp-el-sowe {
  left: calc(3% - clamp(6px, 0.9vw, 12px));
  top: 2.5%;
  transform: translate(0, 0);
  border: 1.25px solid transparent;
  padding: clamp(2px, 0.35vw, 5px) clamp(6px, 0.9vw, 12px);
}
.mbp-stage.is-frame-8 .mbp-el-sowe.has-bbox {
  border-color: rgba(255, 255, 255, 0.95);
}
.mbp-stage.is-frame-7 .mbp-el-sowe .mbp-el-text,
.mbp-stage.is-frame-8 .mbp-el-sowe .mbp-el-text {
  font-size: 16.8cqw;
  font-weight: 300;
  font-variation-settings: "wght" 300;
  letter-spacing: -0.045em;
  line-height: 0.84;
}

/* Frame 1 tall vertical white alignment guide right next to "So" */
.mbp-v-caret-guide {
  position: absolute;
  right: -2px;
  top: -12%;
  bottom: -24%;
  width: 1.25px;
  background: rgba(255, 255, 255, 0.94);
  pointer-events: none;
}

/* -------------------------------------------------------------------------
   ELEMENT 2: "rebuilt" (Bold 700)
   F6: Types continuously beside "So we" inside active white text border
   F7a: PHYSICALLY DRAGGED BY ITS TEXT BORDER down to Row 2 Right!
   F7b-8: Settles cleanly borderless on Row 2 Right
   ------------------------------------------------------------------------- */
.mbp-el-rebuilt {
  position: absolute;
  left: 46%;
  top: 50%;
  transform: translate(0, -50%);
  display: inline-flex;
  align-items: baseline;
  min-width: 1.8cqw;
  border: 1.25px solid transparent;
  padding: clamp(4px, 0.65vw, 9px) clamp(8px, 1.1vw, 15px);
  transition:
    left 0.56s cubic-bezier(0.22, 1, 0.36, 1),
    top 0.56s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.56s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.24s ease;
}

.mbp-el-rebuilt.has-bbox {
  border-color: rgba(255, 255, 255, 0.95);
}

.mbp-el-rebuilt.is-dragging {
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.38);
}

.mbp-el-rebuilt .mbp-el-text {
  font-size: 14.4cqw;
  font-weight: 700;
  font-variation-settings: "wght" 700;
  letter-spacing: -0.042em;
  transition: font-size 0.52s cubic-bezier(0.22, 1, 0.36, 1);
}

/* F7 & F8: Dragged smoothly by its text border to maximized Row 2 Right (no right rail to dodge!) */
.mbp-stage.is-frame-7 .mbp-el-rebuilt,
.mbp-stage.is-frame-8 .mbp-el-rebuilt {
  left: 41.5%;
  top: 23.5%;
  transform: translate(0, 0);
}

.mbp-stage.is-frame-7 .mbp-el-rebuilt .mbp-el-text,
.mbp-stage.is-frame-8 .mbp-el-rebuilt .mbp-el-text {
  font-size: 16.8cqw;
  letter-spacing: -0.05em;
  line-height: 0.84;
}

/* Live macOS Pointer Cursor latched onto the text border while dragging "rebuilt" */
.mbp-drag-pointer {
  position: absolute;
  right: 12%;
  bottom: -14px;
  width: clamp(16px, 2vw, 24px);
  height: clamp(16px, 2vw, 24px);
  filter: drop-shadow(0 3px 8px rgba(0, 0, 0, 0.65));
  pointer-events: none;
  z-index: 14;
}

/* -------------------------------------------------------------------------
   ELEMENT 3: "how we" (Row 3 Left) — maximized full-screen continuous typing
   ------------------------------------------------------------------------- */
.mbp-el-howwe {
  position: absolute;
  left: calc(3% - clamp(6px, 0.9vw, 12px));
  top: 44.5%;
  display: inline-flex;
  align-items: baseline;
  min-width: 1.8cqw;
  border: 1.25px solid transparent;
  padding: clamp(2px, 0.35vw, 5px) clamp(6px, 0.9vw, 12px);
}

.mbp-el-howwe.has-bbox {
  border-color: rgba(255, 255, 255, 0.94);
}

.mbp-el-howwe .mbp-el-text {
  font-size: 16.8cqw;
  font-weight: 300;
  font-variation-settings: "wght" 300;
  letter-spacing: -0.045em;
  line-height: 0.84;
}

/* -------------------------------------------------------------------------
   ELEMENT 4: "design a form" (Row 4 Bottom) — full-width cleanly above our Bottom Editor Dock
   ------------------------------------------------------------------------- */
.mbp-el-design {
  position: absolute;
  left: calc(3% - clamp(6px, 0.9vw, 12px));
  top: 66.5%;
  display: inline-flex;
  align-items: baseline;
  min-width: 1.8cqw;
  border: 1.25px solid rgba(255, 255, 255, 0.94);
  padding: clamp(2px, 0.4vw, 6px) clamp(8px, 1.1vw, 14px) clamp(5px, 0.7vw, 10px);
}

.mbp-el-design .mbp-el-text.is-final-line {
  font-size: 12.6cqw;
  font-weight: 300;
  font-variation-settings: "wght" 300;
  letter-spacing: -0.048em;
  line-height: 0.86;
}

/* Live Active Typing Caret */
.mbp-inline-caret {
  display: inline-block;
  width: 2px;
  height: 13.5cqw;
  margin-left: 2px;
  background: #ffffff;
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.78);
  align-self: center;
  animation: inlineCaretBlink 0.55s ease-in-out infinite;
}

.mbp-inline-caret.is-final-caret {
  height: 10.6cqw;
}

@keyframes inlineCaretBlink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.2; }
}

/* 4 Crisp White Square Corner Handles on Selection Bounding Boxes */
.mbp-corner {
  position: absolute;
  width: 6.5px;
  height: 6.5px;
  background: #ffffff;
  border: 0.75px solid rgba(15, 15, 20, 0.45);
  pointer-events: none;
}

.mbp-corner.is-tl { top: -3.5px; left: -3.5px; }
.mbp-corner.is-tr { top: -3.5px; right: -3.5px; }
.mbp-corner.is-bl { bottom: -3.5px; left: -3.5px; }
.mbp-corner.is-br { bottom: -3.5px; right: -3.5px; }

/* Frame 8: Thin Circular Touch / Cursor Indicator Rings (exact Reference 4 aesthetic) */
.mbp-touch-rings {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 10;
}

.mbp-ring-lg {
  position: absolute;
  left: 50%;
  top: 43%;
  width: clamp(92px, 15.5vw, 198px);
  height: clamp(92px, 15.5vw, 198px);
  transform: translate(-50%, -50%);
  border-radius: 9999px;
  border: 1.5px solid rgba(255, 255, 255, 0.72);
  animation: touchRingPulse 0.95s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.mbp-ring-sm {
  position: absolute;
  left: 50%;
  top: 72%;
  width: clamp(64px, 10.5vw, 134px);
  height: clamp(64px, 10.5vw, 134px);
  transform: translate(-50%, -50%);
  border-radius: 9999px;
  border: 1.25px solid rgba(255, 255, 255, 0.62);
  animation: touchRingPulseSm 1.05s cubic-bezier(0.22, 1, 0.36, 1) 0.08s both;
}

@keyframes touchRingPulse {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.76);
  }
  35% {
    opacity: 0.95;
  }
  100% {
    opacity: 0.82;
    transform: translate(-50%, -50%) scale(1.03);
  }
}

@keyframes touchRingPulseSm {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.72);
  }
  40% {
    opacity: 0.85;
  }
  100% {
    opacity: 0.72;
    transform: translate(-50%, -50%) scale(1.04);
  }
}

/* =========================================================================
   FINAL OVERRIDES (MUST SIT AFTER .is-frame-8 SO SPECIFICITY ALWAYS WINS!)
   Full-Screen MacBook Enlargement + Silky 707 Blue -> Pitch-Black Dissolve
   ========================================================================= */
.mbp-stage.is-zoom-full .mbp-device {
  transform: scale(1.62);
  transition: transform 0.78s cubic-bezier(0.22, 1, 0.36, 1);
}

.mbp-stage.is-zoom-full .mbp-lid {
  border-color: transparent;
  background: transparent;
  box-shadow: none;
  transition:
    border-color 0.36s ease,
    background-color 0.36s ease,
    box-shadow 0.36s ease;
}

.mbp-stage.is-zoom-full .mbp-notch,
.mbp-stage.is-zoom-full .mbp-base,
.mbp-stage.is-zoom-full .mbp-floor-glow,
.mbp-stage.is-zoom-full .mbp-bottom-docks,
.mbp-stage.is-frame-8.is-zoom-full .mbp-final-baselines {
  opacity: 0;
  transition: opacity 0.24s ease;
}

.mbp-stage.is-zoom-full .mbp-screen {
  border-radius: 0;
  transition: border-radius 0.38s ease, background-color 0.75s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Silky theater-light fade of 707 Blue -> pure black studio canvas behind the bursting 707 logo */
.mbp-stage.is-copy-deleted .mbp-screen {
  background: transparent;
}

.mbp-stage.is-frame-8.is-copy-deleted .mbp-bg-blue-hero,
.mbp-stage.is-frame-8.is-copy-deleted .mbp-bg-blue-deep,
.mbp-stage.is-frame-8.is-copy-deleted .mbp-bg-blue-soft,
.mbp-stage.is-frame-8.is-copy-deleted .mbp-blue-sphere {
  opacity: 0;
  transition: opacity 1.05s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Lockup Container matching exact 282.21 / 50.88 aspect ratio */
.studio-intro-lockup {
  position: relative;
  width: min(82vw, 430px);
  aspect-ratio: 282.21 / 50.88;
  opacity: 0;
  transform: scale(0.92);
  transition:
    opacity 0.16s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
}

.studio-intro-lockup.is-visible {
  opacity: 1;
  transform: scale(1);
}

.studio-intro-lockup.is-logo-exiting {
  opacity: 0;
  transform: translate3d(0, -14px, 0) scale(0.95);
  filter: blur(5px);
  transition:
    opacity 0.52s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.54s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.52s ease;
}

/* =========================================================================
   ACT 3: EXACT 707 AI APP "Let's get you inside." WORD-BY-WORD HANDOFF
   ========================================================================= */
.studio-intro-handoff {
  position: absolute;
  margin: 0;
  width: 100%;
  padding: 0 24px;
  text-align: center;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif;
  font-size: clamp(32px, 3.6vw, 44px);
  line-height: 1.15;
  font-weight: 400;
  letter-spacing: -0.025em;
  color: rgba(255, 255, 255, 0.98);
  display: inline-flex;
  flex-wrap: nowrap;
  white-space: nowrap;
  justify-content: center;
  gap: 0 0.24em;
  animation: studioHandoffShift 2.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@media (max-width: 480px) {
  .studio-intro-handoff {
    flex-wrap: wrap;
    white-space: normal;
  }
}

.studio-intro-handoff-word {
  display: inline-block;
  opacity: 0;
  animation: studioHandoffWordIn 0.82s cubic-bezier(0.22, 1, 0.36, 1) calc(var(--hw-i, 0) * 280ms) forwards;
}

@keyframes studioHandoffWordIn {
  0% {
    opacity: 0;
    transform: translate3d(0, 14px, 0) scale(0.96);
    filter: blur(4px);
  }
  100% {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
    filter: blur(0);
  }
}

@keyframes studioHandoffShift {
  0%, 72% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  100% {
    transform: translate3d(0, -26px, 0) scale(0.88);
  }
}

.studio-official-707 {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  filter: brightness(0) invert(1);
  opacity: 0;
  transform: scale(1.04);
  transition:
    opacity 0.08s ease-out,
    transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.studio-official-707.is-locked {
  opacity: 1;
  transform: scale(1);
}

.studio-master-svg {
  position: relative;
  z-index: 2;
  display: block;
  width: 100%;
  height: 100%;
}

/* Official Pure-White Typography Snap Animation */
.studio-official-glyph {
  fill: #ffffff;
  animation: glyphSnapIn 0.22s cubic-bezier(0.22, 1, 0.36, 1) both;
  transform-box: fill-box;
  transform-origin: center;
}

@keyframes glyphSnapIn {
  0% {
    opacity: 0.4;
    transform: scale(1.09);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

/* Specular Light Sweep STRICTLY alpha-masked to the 707 DESIGN STUDIO silhouette */
.studio-specular-mask {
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

.studio-specular-beam {
  position: absolute;
  inset: -20% -30%;
  background: linear-gradient(
    110deg,
    rgba(255, 255, 255, 0) 32%,
    rgba(56, 189, 248, 0.72) 44%,
    rgba(255, 255, 255, 0.95) 50%,
    rgba(37, 99, 235, 0.68) 56%,
    rgba(255, 255, 255, 0) 68%
  );
  opacity: 0;
  transform: translateX(-90%);
}

.studio-specular-beam.is-sweeping {
  animation: studioSweep 0.92s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes studioSweep {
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
</style>
