<template>
  <!-- Exact Scaled Outer Footprint Wrapper (409 × 868 full chassis incl. lavender rail + OLED bezel) -->
  <div
    class="relative shrink-0 select-none"
    :style="{
      width: `${Math.round(CHASSIS_W * scale)}px`,
      height: `${Math.round(CHASSIS_H * scale)}px`
    }"
  >
    <div
      class="origin-top-left absolute top-0 left-0"
      :style="{
        width: `${CHASSIS_W}px`,
        height: `${CHASSIS_H}px`,
        transform: `scale(${scale})`
      }"
    >
      <!-- Side Hardware Buttons (Matching Anodized Lavender Aluminum) -->
      <!-- Action Button (Left Top) -->
      <span
        class="pointer-events-none absolute -left-[3px] top-[134px] w-[3px] h-[30px] rounded-l-[2px] iphone17-lav-btn"
        aria-hidden="true"
      />
      <!-- Volume Up -->
      <span
        class="pointer-events-none absolute -left-[3px] top-[186px] w-[3px] h-[54px] rounded-l-[2px] iphone17-lav-btn"
        aria-hidden="true"
      />
      <!-- Volume Down -->
      <span
        class="pointer-events-none absolute -left-[3px] top-[252px] w-[3px] h-[54px] rounded-l-[2px] iphone17-lav-btn"
        aria-hidden="true"
      />
      <!-- Side / Power Button (Right) -->
      <span
        class="pointer-events-none absolute -right-[3px] top-[212px] w-[3px] h-[84px] rounded-r-[2px] iphone17-lav-btn-r"
        aria-hidden="true"
      />

      <!-- Outer Anodized Aluminum iPhone 17 Lavender Chassis -->
      <div
        class="iphone17-lavender-chassis relative w-full h-full rounded-[59px] p-[4px] transition-shadow duration-300"
        :class="highlighted
          ? 'shadow-[0_24px_64px_rgba(13,114,203,0.34),0_0_28px_rgba(13,114,203,0.28)]'
          : (dark
            ? 'shadow-[0_30px_90px_rgba(0,0,0,0.62),0_0_0_1px_rgba(218,202,235,0.28)]'
            : 'shadow-[0_24px_64px_rgba(30,20,48,0.18),0_6px_18px_rgba(30,20,48,0.08)]')"
      >
        <!-- Subtle Matte Antenna Bands on Lavender Rail -->
        <span class="pointer-events-none absolute top-[72px] left-0 w-[4px] h-[2px] bg-white/55" aria-hidden="true" />
        <span class="pointer-events-none absolute top-[72px] right-0 w-[4px] h-[2px] bg-white/55" aria-hidden="true" />
        <span class="pointer-events-none absolute bottom-[72px] left-0 w-[4px] h-[2px] bg-white/55" aria-hidden="true" />
        <span class="pointer-events-none absolute bottom-[72px] right-0 w-[4px] h-[2px] bg-white/55" aria-hidden="true" />

        <!-- Full-Edge Deep Black Ceramic Shield OLED Bezel (9px Uniform Matte Black) -->
        <div
          class="relative w-full h-full rounded-[55px] bg-[#08080A] p-[9px] overflow-hidden isolate"
          style="clip-path: inset(0 round 55px);"
        >
          <!-- True 393 × 852 Screen Viewport (Exact Concentric 46px Radius: 55 - 9 = 46, GPU-clipped) -->
          <div
            class="relative w-[393px] h-[852px] rounded-[46px] overflow-hidden flex flex-col isolate"
            :style="{
              backgroundColor: screenBg,
              clipPath: 'inset(0 round 46px)'
            }"
          >
            <!-- Optional Built-In Dynamic Island Overlay -->
            <div
              v-if="showDynamicIsland"
              class="pointer-events-none absolute top-[10px] left-1/2 -translate-x-1/2 w-[114px] h-[28px] bg-black rounded-full flex items-center justify-between px-3 shadow-md z-50"
            >
              <div class="size-2.5 rounded-full bg-[#0a0a14] border border-[#1e1e2d] relative flex items-center justify-center">
                <div class="size-1 rounded-full bg-[#2e3a59]/70" />
              </div>
              <div class="size-2 rounded-full bg-[#080811]" />
            </div>

            <slot />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const CHASSIS_W = 419; // 393 screen + 18px deep black OLED bezel + 8px lavender aluminum rail
const CHASSIS_H = 878; // 852 screen + 18px deep black OLED bezel + 8px lavender aluminum rail

withDefaults(defineProps<{
  scale?: number;
  dark?: boolean;
  screenBg?: string;
  showDynamicIsland?: boolean;
  highlighted?: boolean;
}>(), {
  scale: 1,
  dark: false,
  screenBg: '#F2F2F2',
  showDynamicIsland: false,
  highlighted: false
});
</script>

<style scoped>
/* Apple iPhone 17 Lavender — Satin Anodized Aluminum Finish */
.iphone17-lavender-chassis {
  background: linear-gradient(
    145deg,
    #efe8f7 0%,
    #dfd3ee 18%,
    #cbb8e2 48%,
    #dfd4ee 76%,
    #c4afd9 100%
  );
  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, 0.85),
    inset 0 -1px 1.5px rgba(126, 102, 158, 0.45),
    0 0 0 0.75px rgba(150, 128, 178, 0.55);
}

.iphone17-lav-btn {
  background: linear-gradient(180deg, #ede5f6 0%, #c8b5df 50%, #b59fcf 100%);
  box-shadow: inset 1px 0 0 rgba(255, 255, 255, 0.7), -0.5px 0 1px rgba(90, 72, 118, 0.35);
}

.iphone17-lav-btn-r {
  background: linear-gradient(180deg, #ede5f6 0%, #c8b5df 50%, #b59fcf 100%);
  box-shadow: inset -1px 0 0 rgba(255, 255, 255, 0.7), 0.5px 0 1px rgba(90, 72, 118, 0.35);
}
</style>
