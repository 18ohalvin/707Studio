<template>
  <Teleport to="body">
    <Transition name="apple-modal-fade">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[100] studio-glass-scrim flex items-center justify-center p-4 select-none font-sans tracking-normal"
        @click.self="handleClose"
        role="dialog"
        aria-modal="true"
        aria-labelledby="whats-new-title"
      >
        <!-- Main Modal Window (Smooth Open Enlarge & Height Morph) -->
        <div
          ref="modalCardRef"
          class="whats-new-card studio-glass-modal w-full max-w-[496px] pt-11 px-6 pb-6 sm:pt-12 sm:px-7 sm:pb-7 flex flex-col overflow-hidden relative"
          :class="isDark ? 'is-dark text-[#f5f5f5]' : 'text-[#111111]'"
        >
          <!-- Subtle Top-Right Close Icon -->
          <button
            type="button"
            @click="handleClose"
            class="editor-drawer-close apple-press absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-30"
            :class="isDark ? 'is-dark' : ''"
            :title="pick('Close', 'Tutup')"
            :aria-label="pick('Close', 'Tutup')"
          >
            <X class="w-[13px] h-[13px] stroke-[2]" />
          </button>

          <!-- Rock-Steady Fixed-Height Stage Wrapper (Zero Modal Size Jitter Across All 6 Slides) -->
          <div
            class="relative w-full h-[388px] sm:h-[396px] overflow-visible"
          >
            <Transition
              :name="slideTransitionName"
              @after-enter="onStageAfterEnter"
            >
              <!-- ================================================================ -->
              <!-- STAGE A (SLIDE 0): CARDLESS FULL-BLEED 707 DESIGN STUDIO 2.0     -->
              <!-- ================================================================ -->
              <div
                v-if="currentStep === 0"
                key="stage-intro-full"
                class="absolute inset-0 w-full h-full flex flex-col items-center justify-center text-center"
              >
                <!-- Static Real 707 Design Studio Logo Anchored Top Center -->
                <div class="flex items-center justify-center mb-1 select-none">
                  <img
                    :src="FIGMA_ASSETS.logoDesignStudio"
                    alt="707 Design Studio"
                    class="h-[20px] sm:h-[22px] w-auto object-contain pointer-events-none"
                    :class="isDark ? 'brightness-0 invert' : ''"
                  />
                </div>

                <!-- Cardless Full-Width 60fps Dot-Orb Canvas + Animated 2.0 Only -->
                <div class="relative w-full h-[246px] flex items-center justify-center overflow-visible select-none">
                  <canvas
                    ref="introOrbCanvasRef"
                    class="absolute -inset-x-6 -top-6 -bottom-4 w-[calc(100%+48px)] h-[calc(100%+40px)] pointer-events-none"
                    aria-hidden="true"
                  />

                  <!-- Animated 2.0 Centerpiece Only -->
                  <span
                    id="whats-new-title"
                    class="relative z-10 text-[64px] sm:text-[70px] font-medium tracking-[-0.055em] leading-none tabular-nums pointer-events-none animate-two-oh-pulse"
                    :class="isDark ? 'text-white' : 'text-[#111111]'"
                  >
                    2.0
                  </span>
                </div>

                <!-- Clean Full Introduction Copy -->
                <p
                  class="text-[14px] sm:text-[14.5px] font-light leading-[22px] max-w-[388px] mx-auto mt-2 [text-wrap:balance]"
                  :class="isDark ? 'text-neutral-300' : 'text-neutral-600'"
                >
                  {{ activeStep.description }}
                </p>
              </div>

              <!-- ================================================================ -->
              <!-- STAGE B (SLIDES 1–5): 1:1 LIVING MICRO-DEMO SHOWCASE             -->
              <!-- ================================================================ -->
              <div
                v-else
                :key="`stage-feature-${currentStep}`"
                class="absolute inset-0 w-full h-full flex flex-col justify-start"
              >
                <!-- Hero Visual Stage (Zoomed-In 1:1 Living Micro-Demos) -->
                <div
                  class="w-full h-[226px] rounded-[20px] relative overflow-hidden shadow-2xs select-none border flex items-center justify-center"
                  :class="isDark ? 'border-white/[0.10] bg-[#121212]' : 'border-black/[0.07] bg-[#f4f4f4]'"
                >
                  <!-- ============================================================ -->
                  <!-- SLIDE 2: AI COPY — 1:1 Live Input Morph (Draft -> Refine -> ✓) -->
                  <!-- ============================================================ -->
                  <div
                    v-if="currentStep === 1"
                    class="size-full flex flex-col items-center justify-center px-7 gap-3.5 relative"
                  >
                    <!-- Quiet Top Status Pill (Transitions Amber Found -> Blue Polished) -->
                    <div
                      class="relative h-[26px] px-3 rounded-full border inline-flex items-center gap-1.5 text-[11px] font-medium transition-all duration-500"
                      :class="aiDemoPhase === 0
                        ? (isDark ? 'bg-[#1c1c1c] border-[#FBBF24]/55 text-[#FDE68A]' : 'bg-white border-[#D97706]/45 text-[#92400E]')
                        : aiDemoPhase === 1
                          ? (isDark ? 'bg-[#1c1c1c] border-[#60A5FA]/60 text-[#93C5FD]' : 'bg-white border-[#0D72CB]/45 text-[#0D72CB]')
                          : (isDark ? 'bg-[#0D72CB]/20 border-[#60A5FA]/50 text-[#60A5FA]' : 'bg-[#0D72CB]/[0.09] border-[#0D72CB]/30 text-[#0D72CB]')"
                    >
                      <FocusBlueSheenBorder
                        v-if="aiDemoPhase < 2"
                        :key="`ai-pill-${aiDemoPhase}`"
                        :active="true"
                        :tone="aiDemoPhase === 0 ? 'amber' : 'blue'"
                        :loop="true"
                        :loop-duration-ms="1800"
                        :radius="13"
                        :stroke-width="1.8"
                        :delay-ms="10"
                      />
                      <Sparkles v-if="aiDemoPhase < 2" class="w-3 h-3 stroke-[2]" />
                      <CheckCircle2 v-else class="w-3 h-3 stroke-[2.2]" />
                      <span>
                        {{ aiDemoPhase === 0
                          ? pick('1 refinement found', '1 saran ditemukan')
                          : aiDemoPhase === 1
                            ? pick('Refining copy…', 'Merapikan teks…')
                            : pick('Copy polished', 'Teks sudah rapi') }}
                      </span>
                    </div>

                    <!-- Real 1:1 Scale Input Field Box -->
                    <div
                      class="relative w-full max-w-[348px] h-[50px] rounded-[12px] border px-4 flex items-center justify-between gap-2.5 transition-all duration-500 overflow-hidden"
                      :class="aiDemoPhase === 0
                        ? (isDark ? 'bg-[#1d1d1d] border-[#FBBF24]/55 shadow-[0_0_24px_rgba(251,191,36,0.16)]' : 'bg-white border-[#D97706]/50 shadow-[0_8px_22px_rgba(217,119,6,0.12)]')
                        : (isDark ? 'bg-[#1d1d1d] border-[#60A5FA]/75 shadow-[0_0_28px_rgba(59,155,240,0.24)]' : 'bg-white border-[#0D72CB]/65 shadow-[0_8px_24px_rgba(13,114,203,0.15)]')"
                    >
                      <!-- Sweeping 707 Blue Shimmer During Refine Beat -->
                      <div
                        v-if="aiDemoPhase === 1"
                        class="absolute inset-0 pointer-events-none demo-shimmer-sweep"
                      />

                      <!-- Live Morphing Headline Copy -->
                      <Transition name="demo-text-swap" mode="out-in">
                        <span
                          v-if="aiDemoPhase < 2"
                          key="draft-text"
                          class="text-[13.5px] font-medium tracking-[-0.01em] truncate transition-opacity duration-300"
                          :class="[
                            aiDemoPhase === 1 ? 'opacity-45' : 'opacity-90',
                            isDark ? 'text-white' : 'text-[#111111]'
                          ]"
                        >
                          ENTER YIO
                        </span>
                        <span
                          v-else
                          key="refined-text"
                          class="text-[13.5px] font-medium tracking-[-0.01em] truncate"
                          :class="isDark ? 'text-white' : 'text-[#111111]'"
                        >
                          VERIFY YOUR INVITATION
                        </span>
                      </Transition>

                      <!-- Real 1:1 Hover-Expanding Inline Refine Pill -->
                      <span
                        class="inline-flex items-center justify-center h-[28px] rounded-full border text-[11px] font-medium transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0 overflow-hidden"
                        :class="aiDemoPhase === 1
                          ? (isDark ? 'px-2.5 gap-1.5 bg-[#262626] border-[#60A5FA]/60 text-[#60A5FA] scale-[1.04]' : 'px-2.5 gap-1.5 bg-[#0D72CB]/[0.08] border-[#0D72CB]/45 text-[#0D72CB] scale-[1.04]')
                          : aiDemoPhase === 2
                            ? (isDark ? 'px-2 bg-[#0D72CB] border-[#60A5FA]/50 text-white' : 'px-2 bg-[#0D72CB] border-[#0D72CB] text-white')
                            : (isDark ? 'px-[7px] bg-[#262626] border-white/[0.14] text-white/60' : 'px-[7px] bg-neutral-100 border-black/[0.08] text-neutral-500')"
                      >
                        <Check v-if="aiDemoPhase === 2" class="w-3.5 h-3.5 stroke-[2.4]" />
                        <Sparkles v-else class="w-3.5 h-3.5 stroke-[2]" />
                        <span
                          class="whitespace-nowrap overflow-hidden transition-all duration-400"
                          :class="aiDemoPhase === 1 ? 'max-w-[60px] opacity-100' : 'max-w-0 opacity-0'"
                        >
                          {{ pick('Refine', 'Rapikan') }}
                        </span>
                      </span>
                    </div>
                  </div>

                  <!-- ============================================================ -->
                  <!-- SLIDE 3: FLOW & CHECK — Sculptural 3-Node Live Signal Trace  -->
                  <!-- ============================================================ -->
                  <div
                    v-else-if="currentStep === 2"
                    class="size-full flex flex-col items-center justify-center px-6 gap-4"
                  >
                    <!-- Floating Live Status Header -->
                    <div
                      class="h-[24px] px-3 rounded-full border inline-flex items-center gap-1.5 text-[10.5px] font-medium transition-all duration-400"
                      :class="flowDemoBeat === 2
                        ? (isDark ? 'bg-[#0D72CB]/20 border-[#60A5FA]/50 text-[#60A5FA] scale-105' : 'bg-[#0D72CB]/[0.09] border-[#0D72CB]/35 text-[#0D72CB] scale-105')
                        : (isDark ? 'bg-white/[0.04] border-white/[0.10] text-white/55' : 'bg-white border-black/[0.08] text-neutral-500')"
                    >
                      <CheckCircle2 v-if="flowDemoBeat === 2" class="w-3 h-3 stroke-[2.2]" />
                      <span v-else class="size-1.5 rounded-full bg-[#3B9BF0] animate-pulse" />
                      <span>
                        {{ flowDemoBeat === 2 ? pick('All routes synced', 'Semua rute sinkron') : pick('Tracing flow…', 'Melacak alur…') }}
                      </span>
                    </div>

                    <!-- 3 Minimalist Phone Silhouettes + Signal Wire -->
                    <div class="relative flex items-center justify-center gap-6 w-full max-w-[330px]">
                      <!-- Hairline Wire 1 -->
                      <div class="relative flex items-center">
                        <!-- Node 1: Cover -->
                        <div
                          class="relative w-[68px] h-[112px] rounded-[14px] border p-2 flex flex-col justify-between transition-all duration-500"
                          :class="flowDemoBeat === 0
                            ? (isDark ? 'bg-[#202020] border-[#60A5FA] shadow-[0_0_24px_rgba(59,155,240,0.32)] scale-[1.05]' : 'bg-white border-[#0D72CB] shadow-[0_10px_24px_rgba(13,114,203,0.18)] scale-[1.05]')
                            : (isDark ? 'bg-[#191919] border-white/[0.12] opacity-70' : 'bg-white border-black/[0.09] opacity-75')"
                        >
                          <div class="w-full h-[64px] rounded-[8px]" :class="isDark ? 'bg-white/[0.10]' : 'bg-neutral-900'" />
                          <div class="h-[14px] rounded-[5px] w-full" :class="flowDemoBeat === 0 ? 'bg-[#0D72CB]' : (isDark ? 'bg-white/20' : 'bg-neutral-300')" />
                        </div>
                      </div>

                      <!-- Connector 1 -->
                      <div class="flex-1 h-[2px] rounded-full relative overflow-hidden" :class="isDark ? 'bg-white/[0.12]' : 'bg-black/[0.10]'">
                        <div
                          class="absolute inset-y-0 left-0 rounded-full bg-[#3B9BF0] transition-all duration-700 ease-out"
                          :class="flowDemoBeat >= 1 ? 'w-full opacity-100' : 'w-0 opacity-0'"
                        />
                      </div>

                      <!-- Node 2: Invite Check -->
                      <div
                        class="relative w-[68px] h-[112px] rounded-[14px] border p-2 flex flex-col justify-between transition-all duration-500"
                        :class="flowDemoBeat === 1
                          ? (isDark ? 'bg-[#202020] border-[#60A5FA] shadow-[0_0_24px_rgba(59,155,240,0.32)] scale-[1.05]' : 'bg-white border-[#0D72CB] shadow-[0_10px_24px_rgba(13,114,203,0.18)] scale-[1.05]')
                          : (isDark ? 'bg-[#191919] border-white/[0.12] opacity-70' : 'bg-white border-black/[0.09] opacity-75')"
                      >
                        <div class="flex flex-col gap-2 pt-3 px-0.5">
                          <div class="h-1.5 rounded-full w-4/5" :class="isDark ? 'bg-white/35' : 'bg-neutral-800'" />
                          <div class="h-1.5 rounded-full w-full" :class="isDark ? 'bg-white/15' : 'bg-neutral-300'" />
                          <div class="h-[1px] w-full mt-2" :class="isDark ? 'bg-white/25' : 'bg-neutral-400'" />
                        </div>
                        <div class="h-[14px] rounded-[5px] w-full" :class="flowDemoBeat === 1 ? 'bg-[#0D72CB]' : (isDark ? 'bg-white/20' : 'bg-neutral-300')" />
                      </div>

                      <!-- Connector 2 -->
                      <div class="flex-1 h-[2px] rounded-full relative overflow-hidden" :class="isDark ? 'bg-white/[0.12]' : 'bg-black/[0.10]'">
                        <div
                          class="absolute inset-y-0 left-0 rounded-full bg-[#3B9BF0] transition-all duration-700 ease-out"
                          :class="flowDemoBeat >= 2 ? 'w-full opacity-100' : 'w-0 opacity-0'"
                        />
                      </div>

                      <!-- Node 3: E-Pass -->
                      <div
                        class="relative w-[68px] h-[112px] rounded-[14px] border p-2 flex flex-col items-center justify-between transition-all duration-500"
                        :class="flowDemoBeat === 2
                          ? (isDark ? 'bg-[#202020] border-[#60A5FA] shadow-[0_0_24px_rgba(59,155,240,0.32)] scale-[1.05]' : 'bg-white border-[#0D72CB] shadow-[0_10px_24px_rgba(13,114,203,0.18)] scale-[1.05]')
                          : (isDark ? 'bg-[#191919] border-white/[0.12] opacity-70' : 'bg-white border-black/[0.09] opacity-75')"
                      >
                        <div class="h-1.5 rounded-full w-8 mt-1" :class="isDark ? 'bg-white/25' : 'bg-neutral-300'" />
                        <div class="size-10 rounded-[7px] p-1.5 flex items-center justify-center" :class="isDark ? 'bg-white' : 'bg-neutral-100'">
                          <QrCode class="size-full text-black" />
                        </div>
                        <div class="h-[10px] rounded-[4px] w-full" :class="flowDemoBeat === 2 ? 'bg-[#0D72CB]' : (isDark ? 'bg-white/[0.10]' : 'bg-neutral-200')" />
                      </div>
                    </div>
                  </div>

                  <!-- ============================================================ -->
                  <!-- SLIDE 4: COLLABORATION — Gliding Teammate Cursor & Pin Drop  -->
                  <!-- ============================================================ -->
                  <div
                    v-else-if="currentStep === 3"
                    class="size-full relative flex items-center justify-center overflow-hidden"
                  >
                    <!-- Minimalist Zoomed Canvas Surface -->
                    <div
                      class="relative w-[332px] h-[164px] rounded-[16px] border p-4 flex flex-col justify-between overflow-visible"
                      :class="isDark ? 'bg-[#1a1a1a] border-white/[0.12]' : 'bg-white border-black/[0.09] shadow-xs'"
                    >
                      <!-- Top Presence Bar -->
                      <div class="flex items-center justify-between">
                        <div class="flex items-center gap-2">
                          <div class="flex items-center -space-x-1.5">
                            <span class="size-[22px] rounded-full bg-[#0D72CB] text-white text-[9px] font-semibold flex items-center justify-center ring-2" :class="isDark ? 'ring-[#1a1a1a]' : 'ring-white'">AD</span>
                            <span class="size-[22px] rounded-full text-[9px] font-semibold flex items-center justify-center ring-2" :class="isDark ? 'bg-white text-black ring-[#1a1a1a]' : 'bg-black text-white ring-white'">LG</span>
                          </div>
                          <span class="inline-flex items-center gap-1 text-[10.5px] font-medium" :class="isDark ? 'text-white/70' : 'text-neutral-500'">
                            <span class="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>{{ pick('2 online', '2 aktif') }}</span>
                          </span>
                        </div>
                        <span class="h-2 w-12 rounded-full" :class="isDark ? 'bg-white/[0.08]' : 'bg-neutral-100'" />
                      </div>

                      <!-- Abstract Editorial Block on Canvas -->
                      <div class="flex flex-col gap-2.5 my-auto">
                        <div class="h-3 rounded-full w-3/5" :class="isDark ? 'bg-white/20' : 'bg-neutral-800'" />
                        <div class="h-2 rounded-full w-4/5" :class="isDark ? 'bg-white/[0.09]' : 'bg-neutral-200'" />
                        <div class="h-2 rounded-full w-2/5" :class="isDark ? 'bg-white/[0.06]' : 'bg-neutral-200/70'" />
                      </div>

                      <!-- Dropped 707 Blue Comment Pin (Pops on Beat 1+) -->
                      <div
                        class="absolute left-[118px] top-[76px] z-20 transition-all duration-400 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
                        :class="collabDemoBeat >= 1 ? 'opacity-100 scale-100' : 'opacity-0 scale-50'"
                      >
                        <span v-if="collabDemoBeat === 1" class="absolute inset-0 rounded-full bg-[#0D72CB] animate-ping opacity-45" />
                        <span class="relative size-[28px] rounded-full rounded-bl-[5px] bg-[#0D72CB] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(13,114,203,0.45)]">
                          <MessageCircle class="w-3.5 h-3.5 stroke-[2.2]" />
                        </span>
                      </div>

                      <!-- Floating 1:1 Comment Bubble (Blooms on Beat 2) -->
                      <div
                        class="absolute left-[154px] top-[64px] z-20 rounded-[12px] border px-3 py-2 flex items-center gap-2 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        :class="[
                          collabDemoBeat >= 2 ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-95 pointer-events-none',
                          isDark ? 'bg-[#242424] border-white/[0.16] shadow-[0_12px_28px_rgba(0,0,0,0.6)]' : 'bg-white border-black/[0.10] shadow-[0_10px_24px_rgba(0,0,0,0.12)]'
                        ]"
                      >
                        <span class="text-[11.5px] font-medium whitespace-nowrap" :class="isDark ? 'text-white' : 'text-[#111111]'">
                          {{ pick('Ready to publish', 'Siap tayang') }}
                        </span>
                        <span class="size-4 rounded-full bg-[#0D72CB] text-white flex items-center justify-center shrink-0">
                          <Check class="w-2.5 h-2.5 stroke-[2.6]" />
                        </span>
                      </div>

                      <!-- Animated Multiplayer Cursor (Glides smoothly to pin spot) -->
                      <div
                        class="absolute z-30 pointer-events-none transition-all duration-900 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-start gap-1"
                        :style="{
                          left: collabDemoBeat === 0 ? '252px' : collabDemoBeat === 1 ? '122px' : '142px',
                          top: collabDemoBeat === 0 ? '126px' : collabDemoBeat === 1 ? '82px' : '116px',
                          opacity: collabDemoBeat === 3 ? 0 : 1
                        }"
                      >
                        <MousePointer2 class="w-4 h-4 text-[#0D72CB] fill-[#0D72CB] drop-shadow-sm" />
                        <span class="mt-2.5 px-1.5 py-[1px] rounded-full bg-[#0D72CB] text-white text-[9px] font-semibold shadow-xs">
                          AD
                        </span>
                      </div>
                    </div>
                  </div>

                  <!-- ============================================================ -->
                  <!-- SLIDE 5: CAMPAIGN HUB — 1:1 Apple Switch Flip -> Verified    -->
                  <!-- ============================================================ -->
                  <div
                    v-else-if="currentStep === 4"
                    class="size-full flex flex-col items-center justify-center px-7 gap-3.5"
                  >
                    <!-- Real 1:1 Modular Rule Switch Card -->
                    <div
                      class="w-full max-w-[336px] rounded-[14px] border px-4 py-3.5 flex items-center justify-between gap-3 transition-all duration-400"
                      :class="hubDemoBeat >= 1
                        ? (isDark ? 'bg-[#1e1e1e] border-[#60A5FA]/50 shadow-[0_0_24px_rgba(59,155,240,0.18)]' : 'bg-white border-[#0D72CB]/45 shadow-[0_8px_22px_rgba(13,114,203,0.12)]')
                        : (isDark ? 'bg-[#1a1a1a] border-white/[0.10]' : 'bg-white border-black/[0.08] shadow-xs')"
                    >
                      <div class="flex items-center gap-2.5 min-w-0">
                        <span
                          class="size-8 rounded-[9px] flex items-center justify-center shrink-0 transition-colors duration-400"
                          :class="hubDemoBeat >= 1
                            ? (isDark ? 'bg-[#0D72CB]/25 text-[#60A5FA]' : 'bg-[#0D72CB]/[0.10] text-[#0D72CB]')
                            : (isDark ? 'bg-white/[0.07] text-white/60' : 'bg-neutral-100 text-neutral-500')"
                        >
                          <ShieldCheck class="w-4 h-4 stroke-[2]" />
                        </span>
                        <div class="flex flex-col">
                          <span class="text-[13px] font-medium leading-tight" :class="isDark ? 'text-white' : 'text-[#111111]'">
                            {{ pick('Invited List Gate', 'Akses Daftar Undangan') }}
                          </span>
                          <span class="text-[11px] opacity-55 leading-tight mt-0.5">
                            {{ pick('WhatsApp allowlist · CSV', 'Daftar WhatsApp · CSV') }}
                          </span>
                        </div>
                      </div>

                      <!-- Genuine Real-Scale Apple Liquid Glass Switch -->
                      <span
                        class="apple-glass-switch h-[24px] w-[44px] pointer-events-none"
                        :class="{ 'is-on': hubDemoBeat >= 1 }"
                      >
                        <span
                          class="apple-glass-switch-thumb size-[20px]"
                          :class="hubDemoBeat >= 1 ? 'translate-x-[20px]' : 'translate-x-0'"
                        />
                      </span>
                    </div>

                    <!-- Live Guest Verification Result Pill -->
                    <div
                      class="w-full max-w-[336px] h-[44px] rounded-[12px] border px-4 flex items-center justify-between gap-2 transition-all duration-500"
                      :class="hubDemoBeat >= 2
                        ? (isDark ? 'bg-[#0D72CB]/[0.18] border-[#60A5FA]/50' : 'bg-[#0D72CB]/[0.07] border-[#0D72CB]/35')
                        : (isDark ? 'bg-white/[0.03] border-white/[0.08]' : 'bg-white/75 border-black/[0.07]')"
                    >
                      <span class="text-[12.5px] font-normal tabular-nums tracking-tight" :class="isDark ? 'text-white/80' : 'text-neutral-700'">
                        +62 812 1234 5678
                      </span>

                      <Transition name="demo-text-swap" mode="out-in">
                        <span
                          v-if="hubDemoBeat >= 2"
                          key="hub-verified"
                          class="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide"
                          :class="isDark ? 'text-[#60A5FA]' : 'text-[#0D72CB]'"
                        >
                          <CheckCircle2 class="w-3.5 h-3.5 stroke-[2.3]" />
                          <span>VERIFIED</span>
                        </span>
                        <span
                          v-else-if="hubDemoBeat === 1"
                          key="hub-checking"
                          class="text-[11px] font-medium opacity-55 animate-pulse"
                        >
                          {{ pick('Checking…', 'Mengecek…') }}
                        </span>
                        <span
                          v-else
                          key="hub-open"
                          class="text-[11px] opacity-40"
                        >
                          {{ pick('Open access', 'Akses terbuka') }}
                        </span>
                      </Transition>
                    </div>
                  </div>

                  <!-- ============================================================ -->
                  <!-- SLIDE 6: AND MORE — Silky 1:1 4-Beat Spotlight Loop          -->
                  <!-- ============================================================ -->
                  <div
                    v-else
                    class="size-full flex flex-col items-center justify-between py-4 px-5"
                  >
                    <!-- Centered Single 1:1 Focal Micro-Demo (Overlapping Cross-Dissolve, Zero Blank Flash) -->
                    <div class="relative flex-1 w-full flex items-center justify-center">
                      <Transition name="more-stage-fade">
                        <!-- Beat 0: Email & Ticket (Silky Fanned Email + PDF QR Pass Pair) -->
                        <div
                          v-if="moreBeat === 0"
                          key="more-ticket"
                          class="absolute inset-0 flex items-center justify-center"
                        >
                          <div class="relative w-[252px] h-[126px] flex items-center justify-center">
                            <!-- Left Card: Branded Email Template Preview -->
                            <div
                              class="relative z-10 w-[144px] h-[108px] rounded-[13px] border p-3 flex flex-col justify-between shadow-sm animate-email-card-settle"
                              :class="isDark ? 'bg-[#1b1b1b] border-white/[0.14]' : 'bg-white border-black/[0.10]'"
                            >
                              <div class="flex items-center justify-between">
                                <span
                                  class="size-5 rounded-[6px] flex items-center justify-center"
                                  :class="isDark ? 'bg-white/[0.08] text-white/80' : 'bg-neutral-100 text-neutral-700'"
                                >
                                  <Mail class="w-3 h-3 stroke-[2]" />
                                </span>
                                <span class="h-1.5 w-12 rounded-full" :class="isDark ? 'bg-white/20' : 'bg-neutral-200'" />
                              </div>
                              <div class="flex flex-col gap-1.5">
                                <span class="h-2 w-4/5 rounded-full" :class="isDark ? 'bg-white/30' : 'bg-neutral-800'" />
                                <span class="h-1.5 w-full rounded-full" :class="isDark ? 'bg-white/[0.12]' : 'bg-neutral-200'" />
                                <span class="h-1.5 w-2/3 rounded-full" :class="isDark ? 'bg-white/[0.08]' : 'bg-neutral-200/80'" />
                              </div>
                              <div
                                class="h-[18px] rounded-[5px] w-full flex items-center justify-center text-[8px] font-semibold tracking-wider uppercase"
                                :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
                              >
                                E-PASS
                              </div>
                            </div>

                            <!-- Right Overlapping Card: Unobstructed PDF QR Ticket (Pure GPU Float) -->
                            <div
                              class="relative z-20 -ml-10 w-[108px] h-[116px] rounded-[13px] border p-2.5 flex flex-col items-center justify-between animate-pass-float"
                              :class="isDark
                                ? 'bg-[#222222] border-[#60A5FA]/50 shadow-[0_14px_30px_rgba(0,0,0,0.6)]'
                                : 'bg-white border-[#0D72CB]/35 shadow-[0_12px_26px_rgba(13,114,203,0.14)]'"
                            >
                              <div class="w-full flex items-center justify-between">
                                <span
                                  class="text-[8px] font-semibold tracking-wider px-1.5 py-[1px] rounded"
                                  :class="isDark ? 'bg-white/[0.10] text-white/80' : 'bg-neutral-100 text-neutral-700'"
                                >
                                  PDF
                                </span>
                                <span class="size-3.5 rounded-full bg-[#0D72CB] text-white flex items-center justify-center">
                                  <Check class="w-2 h-2 stroke-[3]" />
                                </span>
                              </div>
                              <div
                                class="size-[52px] rounded-[8px] p-1.5 flex items-center justify-center"
                                :class="isDark ? 'bg-white' : 'bg-neutral-50 border border-black/[0.06]'"
                              >
                                <QrCode class="size-full text-[#111111] stroke-[1.75]" />
                              </div>
                              <span class="h-1.5 w-12 rounded-full" :class="isDark ? 'bg-white/25' : 'bg-neutral-300'" />
                            </div>
                          </div>
                        </div>

                        <!-- Beat 1: Raffle Picker (Physical Gliding Active Highlight Pill) -->
                        <div
                          v-else-if="moreBeat === 1"
                          key="more-raffle"
                          class="absolute inset-0 flex flex-col items-center justify-center gap-3"
                        >
                          <span class="text-[10.5px] font-medium uppercase tracking-[0.12em] opacity-55">
                            SELECT SIZE · US
                          </span>
                          <div class="relative flex items-center gap-[8px]">
                            <!-- Single Continuous Sliding Active Indicator -->
                            <span
                              class="absolute top-0 left-0 w-[46px] h-[44px] rounded-[10px] pointer-events-none transition-transform duration-[640ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                              :class="isDark
                                ? 'bg-white shadow-[0_8px_22px_rgba(255,255,255,0.22)]'
                                : 'bg-[#111111] shadow-[0_8px_22px_rgba(0,0,0,0.18)]'"
                              :style="{ transform: `translate3d(${raffleActiveIdx * 54}px, 0, 0)` }"
                            />
                            <span
                              v-for="(sz, sIdx) in ['8', '8.5', '9', '9.5', '10']"
                              :key="sz"
                              class="relative z-10 w-[46px] h-[44px] rounded-[10px] border text-[13px] font-medium flex items-center justify-center transition-colors duration-300"
                              :class="raffleActiveIdx === sIdx
                                ? (isDark ? 'text-[#111111] border-transparent' : 'text-white border-transparent')
                                : (isDark ? 'bg-[#1c1c1c]/80 text-white/65 border-white/[0.12]' : 'bg-white/80 text-neutral-600 border-black/[0.10]')"
                            >
                              {{ sz }}
                            </span>
                          </div>
                        </div>

                        <!-- Beat 2: Dark Mode (Single Silky Light -> Dark Curtain Reveal) -->
                        <div
                          v-else-if="moreBeat === 2"
                          key="more-theme"
                          class="absolute inset-0 flex items-center justify-center"
                        >
                          <div
                            class="relative w-[248px] h-[120px] rounded-[15px] border overflow-hidden shadow-sm"
                            :class="isDark ? 'border-white/[0.14]' : 'border-black/[0.10]'"
                          >
                            <!-- Base Light Layer -->
                            <div class="absolute inset-0 bg-white p-3.5 flex flex-col justify-between">
                              <div class="flex items-center justify-between">
                                <span class="h-2 w-14 rounded-full bg-neutral-900" />
                                <Sun class="w-3.5 h-3.5 text-neutral-800" />
                              </div>
                              <div class="grid grid-cols-3 gap-2">
                                <div class="h-11 rounded-[8px] bg-neutral-100 border border-black/[0.06]" />
                                <div class="h-11 rounded-[8px] bg-neutral-100 border border-black/[0.06]" />
                                <div class="h-11 rounded-[8px] bg-neutral-900" />
                              </div>
                            </div>

                            <!-- Sweeping Dark Layer Curtain -->
                            <div
                              class="absolute inset-0 bg-[#161616] p-3.5 flex flex-col justify-between transition-[clip-path] duration-[1250ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[clip-path]"
                              :style="{ clipPath: themeDemoIsDark ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)' }"
                            >
                              <div class="flex items-center justify-between">
                                <span class="h-2 w-14 rounded-full bg-white" />
                                <Moon class="w-3.5 h-3.5 text-white" />
                              </div>
                              <div class="grid grid-cols-3 gap-2">
                                <div class="h-11 rounded-[8px] bg-white/[0.08] border border-white/[0.10]" />
                                <div class="h-11 rounded-[8px] bg-white/[0.08] border border-white/[0.10]" />
                                <div class="h-11 rounded-[8px] bg-white" />
                              </div>
                            </div>

                            <!-- Soft Leading Edge Sheen Line -->
                            <div
                              class="absolute inset-y-0 w-[1.5px] pointer-events-none transition-[left,opacity] duration-[1250ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                              :class="themeDemoIsDark ? 'left-full opacity-0' : 'left-0 opacity-0'"
                              style="background: linear-gradient(180deg, transparent, rgba(59, 155, 240, 0.75), transparent);"
                            />
                          </div>
                        </div>

                        <!-- Beat 3: EN | ID Studio Switcher (One Unhurried Silky Glide) -->
                        <div
                          v-else
                          key="more-lang"
                          class="absolute inset-0 flex flex-col items-center justify-center gap-3.5"
                        >
                          <!-- 1:1 Segmented EN | ID Pill -->
                          <div
                            class="relative p-[3px] rounded-full border inline-grid grid-cols-2 w-[116px] h-[34px] items-center"
                            :class="isDark ? 'bg-[#1c1c1c] border-white/[0.14]' : 'bg-white border-black/[0.10] shadow-xs'"
                          >
                            <span
                              class="absolute top-[3px] bottom-[3px] left-[3px] w-[calc(50%-3px)] rounded-full transition-transform duration-[620ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                              :class="[
                                langDemoIsId ? 'translate-x-full' : 'translate-x-0',
                                isDark ? 'bg-white' : 'bg-[#111111]'
                              ]"
                            />
                            <span
                              class="relative z-10 text-center text-[11.5px] font-semibold transition-colors duration-400"
                              :class="!langDemoIsId ? (isDark ? 'text-[#111111]' : 'text-white') : (isDark ? 'text-white/55' : 'text-neutral-500')"
                            >
                              EN
                            </span>
                            <span
                              class="relative z-10 text-center text-[11.5px] font-semibold transition-colors duration-400"
                              :class="langDemoIsId ? (isDark ? 'text-[#111111]' : 'text-white') : (isDark ? 'text-white/55' : 'text-neutral-500')"
                            >
                              ID
                            </span>
                          </div>

                          <!-- Live Translated Button Preview -->
                          <div class="relative h-[34px] min-w-[148px] flex items-center justify-center">
                            <Transition name="demo-text-swap" mode="out-in">
                              <span
                                :key="langDemoIsId ? 'lbl-id' : 'lbl-en'"
                                class="h-[34px] px-5 rounded-full border text-[12.5px] font-medium inline-flex items-center justify-center whitespace-nowrap"
                                :class="isDark ? 'bg-white/[0.06] border-white/[0.14] text-white' : 'bg-white border-black/[0.10] text-[#111111] shadow-xs'"
                              >
                                {{ langDemoIsId ? 'Cek & Kirim' : 'Review & Submit' }}
                              </span>
                            </Transition>
                          </div>
                        </div>
                      </Transition>
                    </div>

                    <!-- Fluid 4-Icon Mini Selector Strip (Smooth Label Width Expand, Zero Layout Jump) -->
                    <div class="flex items-center justify-center gap-1.5 pt-1">
                      <button
                        v-for="(item, mIdx) in moreSpotlightItems"
                        :key="item.id"
                        type="button"
                        @click="selectMoreBeat(mIdx)"
                        class="h-[26px] rounded-full border-[0.5px] inline-flex items-center justify-center text-[10.5px] font-medium cursor-pointer transition-all duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden"
                        :class="moreBeat === mIdx
                          ? (isDark ? 'px-2.5 gap-1.5 bg-white text-[#111111] border-white' : 'px-2.5 gap-1.5 bg-[#111111] text-white border-[#111111]')
                          : (isDark ? 'px-[7px] gap-0 bg-white/[0.05] text-white/55 border-white/[0.10] hover:text-white' : 'px-[7px] gap-0 bg-white/80 text-neutral-500 border-black/[0.08] hover:text-black')"
                      >
                        <component :is="item.icon" class="w-3 h-3 shrink-0" />
                        <span
                          class="whitespace-nowrap overflow-hidden transition-all duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                          :class="moreBeat === mIdx ? 'max-w-[92px] opacity-100' : 'max-w-0 opacity-0'"
                        >
                          {{ item.label }}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Balanced Headline (Zero Single-Word Orphans) & Description -->
                <div class="flex flex-col items-center text-center mt-5 px-2">
                  <h3
                    id="whats-new-title"
                    class="text-[20px] sm:text-[22px] font-medium tracking-[-0.02em] leading-[1.24] whitespace-pre-line [text-wrap:balance]"
                    :class="isDark ? 'text-white' : 'text-[#111111]'"
                  >
                    {{ activeStep.title }}
                  </h3>
                  <p
                    class="text-[13px] sm:text-[13.5px] font-light leading-[21px] max-w-[392px] mx-auto mt-2.5 [text-wrap:balance]"
                    :class="isDark ? 'text-neutral-400' : 'text-neutral-500'"
                  >
                    {{ activeStep.description }}
                  </p>
                </div>
              </div>
            </Transition>
          </div>

          <!-- 4. Minimalist Stepper Dots (Clean, Uncluttered) -->
          <div class="flex items-center justify-center gap-2 mt-6">
            <button
              v-for="(_, idx) in steps"
              :key="idx"
              type="button"
              @click="goToStep(idx)"
              class="h-1.5 rounded-full transition-all duration-300 cursor-pointer border-0 p-0 outline-none"
              :class="currentStep === idx
                ? (isDark ? 'w-5 bg-white' : 'w-5 bg-[#111111]')
                : (isDark ? 'w-1.5 bg-neutral-700 hover:bg-neutral-500' : 'w-1.5 bg-neutral-300 hover:bg-neutral-400')"
              :title="pick('Slide {n}', 'Slide {n}', { n: idx + 1 })"
            />
          </div>

          <!-- 5. Clean Action Footer -->
          <div class="flex items-center justify-between gap-3 mt-6 pt-1">
            <!-- Left Slot: Release Notes on Intro & Final slide; Back on middle slides -->
            <button
              v-if="currentStep === 0 || currentStep === steps.length - 1"
              type="button"
              @click="openFullReleaseNotes"
              class="apple-glass-btn h-[38px] px-4 rounded-full text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span>{{ pick('Release Notes', 'Catatan Rilis') }}</span>
              <ArrowUpRight class="w-3.5 h-3.5 stroke-[2] opacity-75" />
            </button>
            <button
              v-else
              type="button"
              @click="goToStep(currentStep - 1)"
              class="apple-glass-btn h-[38px] px-5 rounded-full text-[12.5px] font-medium transition-all cursor-pointer"
            >
              {{ pick('Back', 'Kembali') }}
            </button>

            <!-- Right Slot: Primary Progression CTA -->
            <button
              v-if="currentStep < steps.length - 1"
              type="button"
              @click="goToStep(currentStep + 1)"
              class="apple-glass-btn-dark h-[38px] px-6 rounded-full text-[12.5px] font-medium transition-all cursor-pointer"
            >
              {{ currentStep === 0 ? pick("See What's New", 'Lihat Pembaruan') : pick('Next', 'Lanjut') }}
            </button>
            <button
              v-else
              type="button"
              @click="handleClose"
              class="apple-glass-btn-dark h-[38px] px-6 rounded-full text-[12.5px] font-medium transition-all cursor-pointer"
            >
              {{ pick('Get Started', 'Mulai Sekarang') }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  X,
  QrCode,
  Check,
  CheckCircle2,
  Sparkles,
  MessageCircle,
  MousePointer2,
  ShieldCheck,
  Mail,
  Ticket,
  Sun,
  Moon,
  Languages,
  ArrowUpRight
} from 'lucide-vue-next';
import FocusBlueSheenBorder from '../common/FocusBlueSheenBorder.vue';
import { FIGMA_ASSETS } from '../../constants/figmaAssets.ts';
import { useAuthStore } from '../../stores/authStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';

const props = withDefaults(defineProps<{
  isOpen: boolean;
  dark?: boolean;
}>(), {
  dark: undefined,
});

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const themeStore = useThemeStore();
const { pick } = useI18n();

const isDark = computed(() => {
  if (typeof props.dark === 'boolean') return props.dark;
  return themeStore.isDark || route.path.startsWith('/dev') || (authStore.isSuperAdmin && route.path !== '/');
});

const currentStep = ref(0);
const slideDirection = ref<'next' | 'prev'>('next');
const introOrbCanvasRef = ref<HTMLCanvasElement | null>(null);
const modalCardRef = ref<HTMLElement | null>(null);

const slideTransitionName = computed(() =>
  slideDirection.value === 'prev' ? 'slide-morph-prev' : 'slide-morph-next'
);

function goToStep(nextIdx: number) {
  const clamped = Math.max(0, Math.min(steps.value.length - 1, nextIdx));
  if (clamped === currentStep.value) return;
  slideDirection.value = clamped > currentStep.value ? 'next' : 'prev';
  currentStep.value = clamped;
}

function onStageAfterEnter() {
  if (props.isOpen && currentStep.value === 0) {
    startIntroOrbLoop();
  }
}

const steps = computed(() => [
  {
    id: 'intro',
    badge: 'STUDIO 2.0',
    title: pick('Introducing 707\nDesign Studio 2.0', 'Memperkenalkan 707\nDesign Studio 2.0'),
    description: pick(
      'Our biggest upgrade yet—bringing AI copy tools, visual flow checks, live collaboration, and Campaign Hub 2.0 into one faster workspace.',
      'Pembaruan terbesar kami—menyatukan asisten teks AI, peta cek alur visual, kolaborasi langsung, dan Campaign Hub 2.0 di satu workspace yang lebih cepat.'
    )
  },
  {
    id: 'ai-copy',
    badge: pick('AI COPY', 'AI TEKS'),
    title: pick('AI Copy Check &\nInline Refine', 'Cek Teks AI &\nRapikan Langsung'),
    description: pick(
      'Review & Submit scans every page and hidden pop-up for typos, tone, and English accuracy—plus every text field includes 3-option Refine.',
      'Cek & Kirim memindai setiap halaman dan pop-up tersembunyi untuk typo, gaya bahasa, dan Bahasa Inggris—ditambah tombol Rapikan 3 opsi di setiap kotak teks.'
    )
  },
  {
    id: 'flow-check',
    badge: pick('FLOW & CHECK', 'ALUR & CEK'),
    title: pick('Visual Flow Map,\nSynced With Canvas', 'Peta Alur Visual,\nSinkron ke Kanvas'),
    description: pick(
      'Inspect every button path, verification gate, and E-Pass step at a glance. Rewire routes inline, auto-sync canvas order, and test with Try Flow.',
      'Pantau seluruh jalur tombol, gerbang verifikasi, dan E-Pass sekaligus. Ubah rute di tempat, sinkronkan urutan kanvas otomatis, dan uji lewat Coba Alur.'
    )
  },
  {
    id: 'collab',
    badge: pick('COLLABORATION', 'KOLABORASI'),
    title: pick('Live Presence &\nCanvas Comments', 'Kolaborasi Langsung &\nKomentar Kanvas'),
    description: pick(
      'Invite teammates as Editors or Viewers, see who is online in real time, follow their viewport, and pin feedback right onto the canvas.',
      'Undang tim sebagai Editor atau Viewer, lihat siapa yang aktif secara langsung, ikuti layar mereka, dan tempelkan komentar langsung di atas kanvas.'
    )
  },
  {
    id: 'hub-rules',
    badge: 'CAMPAIGN HUB',
    title: pick('Modular Rules &\nWhatsApp Invite Check', 'Aturan Modular &\nCek Undangan WhatsApp'),
    description: pick(
      'Control schedules, capacity, waitlists, and Instant Pause with live previews—and gate private events using Excel or CSV allowlists.',
      'Atur jadwal, kuota, waitlist, dan Jeda Instan dengan pratinjau langsung—serta batasi acara privat memakai daftar undangan WhatsApp dari Excel atau CSV.'
    )
  },
  {
    id: 'even-more',
    badge: pick('AND MORE', 'LAINNYA'),
    title: pick('Built for Faster Drops,\nStart to Finish', 'Dirancang Lebih Cepat,\nDari Awal ke Akhir'),
    description: pick(
      'Custom Email & PDF Ticket artboards auto-sent on approval and Raffle wins, built-in Raffle Size Picker, Dark Mode, and EN | ID menus.',
      'Desain Email & Tiket PDF otomatis terkirim saat persetujuan & undian, Pemilih Ukuran Raffle bawaan, Mode Gelap, dan menu EN | ID.'
    )
  }
]);

const activeStep = computed(() => steps.value[currentStep.value]);

/* ============================================================================
   CHOREOGRAPHED 1:1 MICRO-DEMO TIMERS (SLIDES 2–6)
   ============================================================================ */
const aiDemoPhase = ref(0);        // 0: draft, 1: refining, 2: refined
const flowDemoBeat = ref(0);       // 0: node1, 1: node2, 2: node3 + all good
const collabDemoBeat = ref(0);     // 0: glide, 1: pin, 2: comment, 3: reset
const hubDemoBeat = ref(0);        // 0: off, 1: switch on/checking, 2: verified
const moreBeat = ref(0);           // 0: ticket, 1: raffle, 2: dark mode, 3: EN|ID
const raffleActiveIdx = ref(1);    // Glides smoothly 1 -> 2 -> 3
const themeDemoIsDark = ref(false);
const langDemoIsId = ref(false);   // Glides calmly EN -> ID

const moreSpotlightItems = computed(() => [
  { id: 'ticket', label: pick('Email & Ticket', 'Email & Tiket'), icon: Mail },
  { id: 'raffle', label: pick('Raffle Picker', 'Ukuran Raffle'), icon: Ticket },
  { id: 'theme', label: pick('Dark Mode', 'Mode Gelap'), icon: Moon },
  { id: 'lang', label: 'EN | ID', icon: Languages }
]);

let demoTimer: ReturnType<typeof setInterval> | null = null;
let subDemoTimers: Array<ReturnType<typeof setTimeout>> = [];

function clearSubDemoTimers() {
  for (const t of subDemoTimers) clearTimeout(t);
  subDemoTimers = [];
}

function stopDemoTimers() {
  if (demoTimer) {
    clearInterval(demoTimer);
    demoTimer = null;
  }
  clearSubDemoTimers();
}

function startSubDemoForMoreBeat(beat: number) {
  clearSubDemoTimers();
  if (beat === 1) {
    raffleActiveIdx.value = 1;
    subDemoTimers.push(
      setTimeout(() => { raffleActiveIdx.value = 2; }, 750),
      setTimeout(() => { raffleActiveIdx.value = 3; }, 1950)
    );
  } else if (beat === 2) {
    themeDemoIsDark.value = false;
    subDemoTimers.push(
      setTimeout(() => { themeDemoIsDark.value = true; }, 550),
      setTimeout(() => { themeDemoIsDark.value = false; }, 2450)
    );
  } else if (beat === 3) {
    langDemoIsId.value = false;
    subDemoTimers.push(
      setTimeout(() => { langDemoIsId.value = true; }, 950)
    );
  }
}

function selectMoreBeat(idx: number) {
  moreBeat.value = idx;
  startSubDemoForMoreBeat(idx);
  if (demoTimer) {
    clearInterval(demoTimer);
    demoTimer = setInterval(() => {
      moreBeat.value = (moreBeat.value + 1) % 4;
      startSubDemoForMoreBeat(moreBeat.value);
    }, 3600);
  }
}

function startDemoLoopForStep(step: number) {
  stopDemoTimers();
  if (!props.isOpen || step === 0) return;

  if (step === 1) {
    aiDemoPhase.value = 0;
    demoTimer = setInterval(() => {
      aiDemoPhase.value = (aiDemoPhase.value + 1) % 3;
    }, 1550);
  } else if (step === 2) {
    flowDemoBeat.value = 0;
    demoTimer = setInterval(() => {
      flowDemoBeat.value = (flowDemoBeat.value + 1) % 3;
    }, 1400);
  } else if (step === 3) {
    collabDemoBeat.value = 0;
    demoTimer = setInterval(() => {
      collabDemoBeat.value = (collabDemoBeat.value + 1) % 4;
    }, 1250);
  } else if (step === 4) {
    hubDemoBeat.value = 0;
    demoTimer = setInterval(() => {
      hubDemoBeat.value = (hubDemoBeat.value + 1) % 3;
    }, 1500);
  } else if (step === 5) {
    moreBeat.value = 0;
    startSubDemoForMoreBeat(0);
    demoTimer = setInterval(() => {
      moreBeat.value = (moreBeat.value + 1) % 4;
      startSubDemoForMoreBeat(moreBeat.value);
    }, 3600);
  }
}

/* ============================================================================
   SLIDE 1: 60FPS VERIFICATION DOT-ORB INSPIRED STUDIO 2.0 PARTICLE ANIMATION
   ============================================================================ */
interface OrbParticle {
  sx: number;
  sy: number;
  sz: number;
  ringAngle: number;
  ringJitter: number;
  blueShade: number;
  size: number;
  baseAlpha: number;
  phase: number;
}

const ORB_PARTICLE_COUNT = 380;
let orbParticles: OrbParticle[] = [];
let orbRafId: number | null = null;
let orbStartTime = 0;

function seedOrbParticles(): OrbParticle[] {
  const list: OrbParticle[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < ORB_PARTICLE_COUNT; i++) {
    const yNorm = 1 - (i / (ORB_PARTICLE_COUNT - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
    const theta = goldenAngle * i;
    const radialWeight = 0.74 + 0.26 * Math.pow(Math.random(), 0.55);
    list.push({
      sx: Math.cos(theta) * radiusAtY * radialWeight,
      sy: yNorm * radialWeight,
      sz: Math.sin(theta) * radiusAtY * radialWeight,
      ringAngle: (i / ORB_PARTICLE_COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.14,
      ringJitter: (Math.random() - 0.5) * 0.22,
      blueShade: Math.random(),
      size: 0.85 + Math.random() * 0.9,
      baseAlpha: 0.24 + Math.random() * 0.56,
      phase: Math.random() * Math.PI * 2
    });
  }
  return list;
}

function stopIntroOrbLoop() {
  if (orbRafId !== null) {
    cancelAnimationFrame(orbRafId);
    orbRafId = null;
  }
}

function startIntroOrbLoop() {
  stopIntroOrbLoop();
  const canvas = introOrbCanvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const rect = canvas.getBoundingClientRect();
  const cssW = Math.max(360, Math.round(rect.width || 480));
  const cssH = Math.max(240, Math.round(rect.height || 278));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (orbParticles.length === 0) {
    orbParticles = seedOrbParticles();
  }
  orbStartTime = performance.now();

  const cx = cssW / 2;
  const cy = cssH / 2 + 4;
  const outerRadius = Math.min(cssW, cssH) * 0.43;
  const innerRingRadius = Math.min(cssW, cssH) * 0.30;

  const tick = (now: number) => {
    const elapsed = (now - orbStartTime) / 1000;
    ctx.clearRect(0, 0, cssW, cssH);

    const blueCycle = 0.5 - 0.5 * Math.cos(elapsed * 1.05);
    const blueEase = blueCycle * blueCycle * (3 - 2 * blueCycle);
    const expandWave = 0.5 + 0.5 * Math.sin(elapsed * 1.05 - 0.7);

    const haloAlpha = 0.06 + blueEase * 0.16;
    const haloRadius = outerRadius * (1.28 + expandWave * 0.16);
    const grad = ctx.createRadialGradient(cx, cy, innerRingRadius * 0.35, cx, cy, haloRadius);
    grad.addColorStop(0, `rgba(96, 165, 250, ${(haloAlpha * 0.35).toFixed(3)})`);
    grad.addColorStop(0.5, `rgba(13, 114, 203, ${haloAlpha.toFixed(3)})`);
    grad.addColorStop(1, 'rgba(13, 114, 203, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, haloRadius, 0, Math.PI * 2);
    ctx.fill();

    const rotY = elapsed * 0.46;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const dark = isDark.value;

    for (let i = 0; i < orbParticles.length; i++) {
      const p = orbParticles[i];
      const rx = p.sx * cosY - p.sz * sinY;
      const rz = p.sx * sinY + p.sz * cosY;
      const ry = p.sy;

      const rRing = innerRingRadius * (1.26 + p.ringJitter * 0.42);
      const ringX = Math.cos(p.ringAngle + elapsed * 0.34) * rRing * 1.18;
      const ringY = Math.sin(p.ringAngle + elapsed * 0.34) * rRing * 0.92;

      const sphereX = rx * outerRadius * 1.18;
      const sphereY = ry * outerRadius * 0.96;

      const mix = 0.38 + expandWave * 0.46;
      const px = cx + ringX * (1 - mix) + sphereX * mix;
      const py = cy + ringY * (1 - mix) + sphereY * mix;

      const distFromCenter = Math.hypot((px - cx) * 0.88, py - cy);
      const centerClearance = Math.min(1, Math.max(0.08, (distFromCenter - 46) / 36));

      const depthFactor = 0.55 + 0.45 * ((rz + 1) * 0.5);
      const shimmer = 0.8 + 0.2 * Math.sin(elapsed * 2.2 + p.phase);
      const alpha = Math.min(0.92, p.baseAlpha * depthFactor * shimmer * centerClearance);

      const monoR = dark ? 232 : 28;
      const monoG = dark ? 232 : 28;
      const monoB = dark ? 232 : 28;

      const blueR = p.blueShade > 0.55 ? 96 : 13;
      const blueG = p.blueShade > 0.55 ? 165 : 114;
      const blueB = p.blueShade > 0.55 ? 250 : 203;

      const r = Math.round(monoR + (blueR - monoR) * blueEase);
      const g = Math.round(monoG + (blueG - monoG) * blueEase);
      const b = Math.round(monoB + (blueB - monoB) * blueEase);

      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, p.size * (0.85 + 0.25 * depthFactor), 0, Math.PI * 2);
      ctx.fill();
    }

    orbRafId = requestAnimationFrame(tick);
  };

  orbRafId = requestAnimationFrame(tick);
}

watch(
  [() => props.isOpen, currentStep],
  async ([open, step]) => {
    if (!open) {
      stopIntroOrbLoop();
      stopDemoTimers();
      return;
    }
    if (step === 0) {
      stopDemoTimers();
      await nextTick();
      if (props.isOpen && currentStep.value === 0 && introOrbCanvasRef.value) {
        startIntroOrbLoop();
      }
    } else {
      stopIntroOrbLoop();
      startDemoLoopForStep(step);
    }
  }
);

watch(() => props.isOpen, (open) => {
  if (open) {
    slideDirection.value = 'next';
    currentStep.value = 0;
  }
});

function markSeen() {
  try {
    localStorage.setItem('707_seen_whats_new_2_0', 'true');
  } catch {
    // ignore
  }
}

function handleClose() {
  markSeen();
  emit('close');
}

function openFullReleaseNotes() {
  markSeen();
  emit('close');
  router.push('/release-notes');
}

function handleKeydown(e: KeyboardEvent) {
  if (!props.isOpen) return;
  if (e.key === 'Escape') {
    handleClose();
  } else if (e.key === 'ArrowRight' && currentStep.value < steps.value.length - 1) {
    goToStep(currentStep.value + 1);
  } else if (e.key === 'ArrowLeft' && currentStep.value > 0) {
    goToStep(currentStep.value - 1);
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
  if (props.isOpen && currentStep.value === 0) {
    void nextTick().then(() => startIntroOrbLoop());
  }
});

onUnmounted(() => {
  stopIntroOrbLoop();
  stopDemoTimers();
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
/* Smooth Scrim Fade + Modal Enlarge Spring on Open/Close */
.apple-modal-fade-enter-active {
  transition: opacity 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}

.apple-modal-fade-leave-active {
  transition: opacity 0.2s cubic-bezier(0.4, 0, 1, 1);
}

.apple-modal-fade-enter-active .whats-new-card {
  transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease;
}

.apple-modal-fade-leave-active .whats-new-card {
  transition: transform 0.2s cubic-bezier(0.4, 0, 1, 1), opacity 0.18s ease;
}

.apple-modal-fade-enter-from,
.apple-modal-fade-leave-to {
  opacity: 0;
}

.apple-modal-fade-enter-from .whats-new-card {
  opacity: 0;
  transform: scale(0.91) translateY(14px);
}

.apple-modal-fade-leave-to .whats-new-card {
  opacity: 0;
  transform: scale(0.95) translateY(8px);
}

/* Simultaneous 60fps Directional Slide Transitions (Zero Height Jitter) */
.slide-morph-next-enter-active,
.slide-morph-prev-enter-active,
.slide-morph-next-leave-active,
.slide-morph-prev-leave-active {
  transition: opacity 0.36s cubic-bezier(0.22, 1, 0.36, 1), transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform, opacity;
}

.slide-morph-next-enter-from {
  opacity: 0;
  transform: translate3d(28px, 0, 0) scale(0.985);
}

.slide-morph-next-leave-to {
  opacity: 0;
  transform: translate3d(-24px, 0, 0) scale(0.985);
}

.slide-morph-prev-enter-from {
  opacity: 0;
  transform: translate3d(-28px, 0, 0) scale(0.985);
}

.slide-morph-prev-leave-to {
  opacity: 0;
  transform: translate3d(24px, 0, 0) scale(0.985);
}

/* Micro-Demo Text / Widget Cross-Fade */
.demo-text-swap-enter-active,
.demo-text-swap-leave-active {
  transition: opacity 0.24s cubic-bezier(0.22, 1, 0.36, 1), transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.demo-text-swap-enter-from {
  opacity: 0;
  transform: translateY(5px);
}

.demo-text-swap-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}

/* Slide 6 Seamless Overlapping Cross-Dissolve (Zero Blank Gap) */
.more-stage-fade-enter-active,
.more-stage-fade-leave-active {
  transition: opacity 0.44s cubic-bezier(0.22, 1, 0.36, 1), transform 0.48s cubic-bezier(0.22, 1, 0.36, 1);
}

.more-stage-fade-enter-from {
  opacity: 0;
  transform: scale(0.96) translateY(6px);
}

.more-stage-fade-leave-to {
  opacity: 0;
  transform: scale(0.97) translateY(-4px);
}

@keyframes twoOhPulse {
  0%, 100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-4px) scale(1.035);
  }
}

@keyframes demoShimmer {
  0% {
    transform: translateX(-120%);
  }
  100% {
    transform: translateX(220%);
  }
}

@keyframes emailCardSettle {
  0%, 100% {
    transform: translate3d(-18px, 2px, 0) rotate(-2.5deg);
  }
  50% {
    transform: translate3d(-20px, -1px, 0) rotate(-3deg);
  }
}

@keyframes passFloat {
  0%, 100% {
    transform: translate3d(10px, 2px, 0) rotate(3deg);
  }
  50% {
    transform: translate3d(12px, -5px, 0) rotate(4deg);
  }
}

.animate-two-oh-pulse {
  animation: twoOhPulse 3.8s ease-in-out infinite;
}

.demo-shimmer-sweep {
  background: linear-gradient(90deg, transparent 0%, rgba(59, 155, 240, 0.20) 50%, transparent 100%);
  animation: demoShimmer 1.1s ease-in-out infinite;
}

.animate-email-card-settle {
  animation: emailCardSettle 3.6s cubic-bezier(0.37, 0, 0.63, 1) infinite;
  will-change: transform;
}

.animate-pass-float {
  animation: passFloat 3.6s cubic-bezier(0.37, 0, 0.63, 1) infinite;
  will-change: transform;
}
</style>
