<template>
  <!-- Authentic Apple Wallet Icon (Stacked Multicolor Cards + Dark Pouch with Thumb Notch) -->
  <svg
    v-if="provider === 'apple'"
    viewBox="0 0 28 22"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="shrink-0"
    aria-hidden="true"
  >
    <!-- Outer Dark Wallet Back -->
    <rect x="0.5" y="0.5" width="27" height="21" rx="4.5" fill="#1C1C1E" />
    <!-- Card 1: Sky Blue -->
    <rect x="2.5" y="2.5" width="23" height="7" rx="2" fill="#32ADE6" />
    <!-- Card 2: Warm Yellow / Gold -->
    <rect x="2.5" y="5" width="23" height="7" rx="2" fill="#FFCC00" />
    <!-- Card 3: Green -->
    <rect x="2.5" y="7.5" width="23" height="7" rx="2" fill="#34C759" />
    <!-- Card 4: Coral Red -->
    <rect x="2.5" y="10" width="23" height="7" rx="2" fill="#FF5E3A" />
    <!-- Front Pocket with Curved Apple Wallet Notch -->
    <path
      d="M0.5 11.8H8.9C9.7 11.8 10.35 12.4 10.75 13.05C11.4 14.1 12.6 14.8 14 14.8C15.4 14.8 16.6 14.1 17.25 13.05C17.65 12.4 18.3 11.8 19.1 11.8H27.5V17C27.5 19.4853 25.4853 21.5 23 21.5H5C2.51472 21.5 0.5 19.4853 0.5 17V11.8Z"
      fill="#1C1C1E"
    />
    <rect x="0.5" y="0.5" width="27" height="21" rx="4.5" stroke="rgba(0,0,0,0.18)" stroke-width="0.6" />
  </svg>

  <!-- Authentic Google Wallet Icon (4-Color Stacked Cards + Curved Front Cutout) -->
  <svg
    v-else
    viewBox="0 0 28 22"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="shrink-0"
    aria-hidden="true"
  >
    <!-- Green Top Card -->
    <rect x="2" y="1" width="24" height="10" rx="3.2" fill="#34A853" />
    <!-- Yellow Middle Card -->
    <rect x="2" y="4.2" width="24" height="10" rx="3.2" fill="#FBBC04" />
    <!-- Red Lower Card -->
    <rect x="2" y="7.4" width="24" height="10" rx="3.2" fill="#EA4335" />
    <!-- Blue Front Pouch with Signature Google Wallet Curved Dip -->
    <path
      d="M2 10.2C2 9.65 2.45 9.2 3 9.2H7.2C8.9 9.2 10.45 10.15 11.4 11.55C12.05 12.5 12.95 13 14 13C15.05 13 15.95 12.5 16.6 11.55C17.55 10.15 19.1 9.2 20.8 9.2H25C25.55 9.2 26 9.65 26 10.2V17.4C26 19.3882 24.3882 21 22.4 21H5.6C3.61177 21 2 19.3882 2 17.4V10.2Z"
      fill="#4285F4"
    />
  </svg>
</template>

<script setup lang="ts">
defineProps<{
  provider: 'apple' | 'google';
}>();
</script>
