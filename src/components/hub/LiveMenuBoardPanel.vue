<template>
  <div class="w-full flex flex-col gap-5 pb-28 font-sans">
    <!-- Top Summary Strip -->
    <div
      class="rounded-[20px] border p-5 flex flex-wrap items-center justify-between gap-4 transition-colors"
      :class="dark
        ? 'bg-[#141416] border-white/[0.08] text-white'
        : 'bg-white border-black/[0.06] text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.03)]'"
    >
      <div class="flex items-center gap-3.5 min-w-0">
        <div
          class="size-11 rounded-[14px] flex items-center justify-center shrink-0"
          :class="dark ? 'bg-white/[0.08] text-white' : 'bg-[#f2f2f2] text-[#111111]'"
        >
          <UtensilsCrossed class="size-5 stroke-[1.75]" />
        </div>
        <div class="min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <h2 class="text-[16px] font-semibold tracking-[-0.02em] truncate">
              {{ pick('Live Menu Availability', 'Status Menu Live') }}
            </h2>
            <span
              class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium tabular-nums"
              :class="soldOutItemCount > 0
                ? (dark ? 'bg-amber-400/15 text-amber-300' : 'bg-amber-50 text-amber-800 border border-amber-200/70')
                : (dark ? 'bg-[#0D72CB]/20 text-[#66B2F5]' : 'bg-[#E8F3FC] text-[#0D72CB]')"
            >
              <span
                class="size-1.5 rounded-full"
                :class="soldOutItemCount > 0 ? 'bg-amber-500' : 'bg-[#0D72CB]'"
              />
              {{ availableItemCount }}/{{ menuItems.length }} {{ pick('Available', 'Tersedia') }}
            </span>
          </div>
          <p class="text-[12.5px] mt-0.5" :class="dark ? 'text-white/55' : 'text-[#6e6e73]'">
            {{ pick('Toggle any flavor or size Sold Out — live guest menus update instantly.', 'Ubah status rasa atau ukuran jadi Habis — tampilan menu tamu langsung terbarui.') }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <span
          v-if="totalItemsWishlisted > 0"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium tabular-nums"
          :class="dark ? 'bg-[#0D72CB]/20 text-[#66B2F5]' : 'bg-[#E8F3FC] text-[#0D72CB]'"
          :title="pick('Total items wishlisted by waiting queue guests', 'Total item di wishlist tamu antrean')"
        >
          {{ totalItemsWishlisted }} {{ pick('in queue wishlist', 'di wishlist antrean') }}
        </span>

        <span
          v-if="waitingWithPhone > 0"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium tabular-nums"
          :class="dark ? 'bg-white/[0.06] text-white/75' : 'bg-[#f5f5f5] text-[#404040]'"
        >
          <Users class="size-3.5 opacity-70" />
          {{ waitingWithPhone }} {{ pick('waiting in queue', 'menunggu antrean') }}
        </span>

        <button
          v-if="soldOutItemCount > 0 || soldOutVariantCount > 0"
          type="button"
          :disabled="readOnly || saving"
          @click="resetAllAvailable"
          class="h-[34px] px-3.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer disabled:opacity-40"
          :class="dark
            ? 'bg-white/[0.08] hover:bg-white/[0.14] text-white'
            : 'bg-[#f2f2f2] hover:bg-[#e5e5e5] text-[#111111]'"
        >
          {{ pick('Restock All', 'Tersedia Semua') }}
        </button>

        <button
          type="button"
          @click="loadState(true)"
          class="size-[34px] rounded-full flex items-center justify-center transition-colors cursor-pointer"
          :class="dark
            ? 'bg-white/[0.06] hover:bg-white/[0.12] text-white/75'
            : 'bg-[#f2f2f2] hover:bg-[#e5e5e5] text-[#404040]'"
          :title="pick('Refresh status', 'Segarkan status')"
        >
          <RefreshCw class="size-3.5" :class="loading ? 'animate-spin' : ''" />
        </button>
      </div>
    </div>

    <!-- Live Guest Quantity Limit Strip (Only shown when Guest Wishlist mode is enabled) -->
    <div
      v-if="isWishlistEnabled"
      class="rounded-[18px] border px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 transition-colors"
      :class="dark
        ? 'bg-[#141416] border-white/[0.08] text-white'
        : 'bg-white border-black/[0.06] text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.025)]'"
    >
      <div class="flex flex-col min-w-0">
        <span class="text-[13px] font-medium tracking-[-0.01em]">
          {{ pick('Live Wishlist Quantity Cap', 'Batas Jumlah Wishlist Live') }}
        </span>
        <span class="text-[11.5px]" :class="dark ? 'text-white/50' : 'text-[#6e6e73]'">
          {{ pick('Cap items per guest live during rush hour — updates guest menus immediately.', 'Batasi jumlah per tamu saat jam ramai — menu tamu langsung menyesuaikan.') }}
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-3 shrink-0">
        <!-- Quick Total Cap Presets -->
        <div class="flex items-center gap-1.5">
          <span class="text-[11px] font-medium mr-1" :class="dark ? 'text-white/55' : 'text-[#6e6e73]'">
            {{ pick('Max / guest', 'Maks / tamu') }}
          </span>
          <button
            v-for="preset in [null, 2, 4, 6]"
            :key="`cap-${preset ?? 'none'}`"
            type="button"
            :disabled="readOnly || saving"
            @click="updateLiveLimits(preset, serverMaxPerItem)"
            class="h-[30px] px-2.5 rounded-full text-[11.5px] font-medium tabular-nums transition-colors cursor-pointer disabled:opacity-40"
            :class="serverMaxTotalPerGuest === preset
              ? 'bg-[#0D72CB] text-white'
              : (dark ? 'bg-white/[0.07] hover:bg-white/[0.12] text-white/75' : 'bg-[#f2f2f2] hover:bg-[#e5e5e5] text-[#404040]')"
          >
            {{ preset === null ? pick('Unlimited', 'Bebas') : preset }}
          </button>
        </div>

        <!-- Per-Flavor Cap -->
        <div class="flex items-center gap-1.5 pl-2 border-l" :class="dark ? 'border-white/10' : 'border-black/10'">
          <span class="text-[11px] font-medium" :class="dark ? 'text-white/55' : 'text-[#6e6e73]'">
            {{ pick('Max / item', 'Maks / menu') }}
          </span>
          <input
            type="number"
            min="0"
            max="99"
            :disabled="readOnly || saving"
            :value="serverMaxPerItem ?? ''"
            @change="handlePerItemCapChange(($event.target as HTMLInputElement).value)"
            :placeholder="pick('Any', 'Bebas')"
            class="w-[64px] h-[30px] px-2 rounded-full border text-[11.5px] text-center tabular-nums focus:outline-none"
            :class="dark
              ? 'bg-white/[0.06] border-white/15 text-white placeholder:text-white/35 focus:border-[#0D72CB]'
              : 'bg-[#f5f5f5] border-black/10 text-[#111111] placeholder:text-neutral-400 focus:border-[#0D72CB]'"
          />
        </div>
      </div>
    </div>

    <!-- Last Sent Alert Notice -->
    <div
      v-if="lastAlertAt"
      class="px-4 py-2.5 rounded-[14px] text-[12px] flex items-center justify-between gap-3"
      :class="dark
        ? 'bg-white/[0.04] text-white/65 border border-white/[0.06]'
        : 'bg-white/80 text-[#525252] border border-black/[0.05]'"
    >
      <span class="truncate">
        {{ pick('Last WhatsApp queue alert:', 'Notifikasi WhatsApp antrean terakhir:') }}
        <strong :class="dark ? 'text-white' : 'text-[#111111]'">{{ lastAlertSummary || 'Menu update' }}</strong>
        · {{ lastAlertSentCount }} {{ pick('guests notified', 'tamu diberitahu') }}
      </span>
      <span class="shrink-0 tabular-nums opacity-70">{{ formatTime(lastAlertAt) }}</span>
    </div>

    <!-- Menu Items Availability Grid -->
    <div v-if="menuItems.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
      <div
        v-for="item in menuItems"
        :key="item.id"
        class="rounded-[18px] border p-4 flex flex-col gap-3 transition-all"
        :class="[
          isItemSoldOut(item)
            ? (dark ? 'bg-[#111113] border-white/[0.06] opacity-75' : 'bg-[#fafafa] border-black/[0.06]')
            : (dark ? 'bg-[#141416] border-white/[0.08]' : 'bg-white border-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.025)]')
        ]"
      >
        <div class="flex items-center gap-3.5">
          <!-- 1:1 Cutout Preview -->
          <div
            class="size-[56px] rounded-[12px] p-1.5 flex items-center justify-center shrink-0"
            :class="dark ? 'bg-white/[0.05]' : 'bg-[#f5f5f5]'"
          >
            <img
              :src="item.imageUrl"
              :alt="item.name"
              class="w-full h-full aspect-square object-contain transition-all"
              :class="isItemSoldOut(item) ? 'grayscale opacity-45' : ''"
            />
          </div>

          <!-- Item Name + Meta -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2">
              <p
                class="text-[14px] font-semibold tracking-[-0.015em] truncate"
                :class="isItemSoldOut(item)
                  ? (dark ? 'text-white/45 line-through' : 'text-[#8e8e93] line-through')
                  : (dark ? 'text-white' : 'text-[#111111]')"
              >
                {{ item.name }}
              </p>
            </div>
            <p class="text-[12px] truncate mt-0.5" :class="dark ? 'text-white/50' : 'text-[#6e6e73]'">
              {{ item.meta || item.category }}
              <span v-if="item.price && !(item.variants && item.variants.length)"> · {{ item.price }}</span>
            </p>
            <div v-if="getItemDemand(item.id) > 0" class="mt-1.5">
              <span
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium tabular-nums"
                :class="dark ? 'bg-[#0D72CB]/20 text-[#66B2F5]' : 'bg-[#E8F3FC] text-[#0D72CB]'"
              >
                {{ getItemDemand(item.id) }} {{ pick('in queue wishlist', 'di wishlist antrean') }}
              </span>
            </div>
          </div>

          <!-- 1-Tap Available / Sold Out Button -->
          <button
            type="button"
            :disabled="readOnly"
            @click="toggleItem(item)"
            class="h-[34px] px-3.5 rounded-full text-[12px] font-medium transition-all cursor-pointer shrink-0 disabled:opacity-40"
            :class="isItemSoldOut(item)
              ? (dark ? 'bg-white text-black hover:bg-neutral-200' : 'bg-[#111111] text-white hover:bg-neutral-800')
              : (dark ? 'bg-[#0D72CB]/20 text-[#66B2F5] hover:bg-[#0D72CB]/30' : 'bg-[#E8F3FC] text-[#0D72CB] hover:bg-[#d7eafb]')"
          >
            {{ isItemSoldOut(item) ? pick('Sold Out', 'Habis') : pick('Available', 'Tersedia') }}
          </button>
        </div>

        <!-- Size Variants Strip (e.g. Classic Banana Pudding: Small / Medium / Large) -->
        <div
          v-if="item.variants && item.variants.length > 0"
          class="pt-2.5 border-t flex flex-col gap-2"
          :class="dark ? 'border-white/[0.06]' : 'border-black/[0.05]'"
        >
          <span class="text-[11px] font-medium" :class="dark ? 'text-white/45' : 'text-[#737373]'">
            {{ pick('Size availability (tap to toggle)', 'Ketersediaan ukuran (ketuk untuk ubah)') }}
          </span>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="v in item.variants"
              :key="v.id"
              type="button"
              :disabled="readOnly"
              @click="toggleVariant(item, v)"
              class="rounded-[10px] px-2.5 py-2 border text-left transition-all cursor-pointer disabled:opacity-40"
              :class="isVariantSoldOut(item, v)
                ? (dark
                    ? 'bg-white/[0.04] border-white/[0.08] text-white/40'
                    : 'bg-[#f2f2f2] border-black/[0.08] text-[#8e8e93]')
                : (dark
                    ? 'bg-white/[0.08] border-[#0D72CB]/40 text-white hover:border-[#0D72CB]'
                    : 'bg-white border-black/[0.1] text-[#111111] hover:border-black')"
            >
              <div class="flex items-center justify-between gap-1">
                <span
                  class="text-[11.5px] font-medium truncate"
                  :class="isVariantSoldOut(item, v) ? 'line-through' : ''"
                >
                  {{ v.label }}
                </span>
                <span
                  v-if="getVariantDemand(item.id, v.id) > 0 && !isVariantSoldOut(item, v)"
                  class="text-[10.5px] font-semibold text-[#0D72CB] tabular-nums shrink-0"
                >
                  {{ getVariantDemand(item.id, v.id) }}×
                </span>
                <span
                  class="size-1.5 rounded-full shrink-0"
                  :class="isVariantSoldOut(item, v) ? 'bg-neutral-400' : 'bg-[#0D72CB]'"
                />
              </div>
              <p class="text-[10.5px] opacity-70 truncate mt-0.5 tabular-nums">
                {{ v.size ? `${v.size} · ` : '' }}{{ v.price }}
              </p>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else
      class="rounded-[20px] border p-10 text-center flex flex-col items-center gap-2"
      :class="dark ? 'bg-[#141416] border-white/[0.08] text-white/70' : 'bg-white border-black/[0.06] text-[#6e6e73]'"
    >
      <UtensilsCrossed class="size-6 opacity-40" />
      <p class="text-[14px] font-medium" :class="dark ? 'text-white' : 'text-[#111111]'">
        {{ pick('No Menu Catalog items found', 'Belum ada item Katalog Menu') }}
      </p>
      <p class="text-[12.5px] max-w-[340px]">
        {{ pick('Add a Menu Catalog widget to this campaign in Design Studio to manage live item availability here.', 'Tambahkan widget Katalog Menu di Design Studio untuk mengatur ketersediaan menu secara langsung di sini.') }}
      </p>
    </div>

    <!-- ═══════════════════════════════════════════════════════════════════════
         SMART BATCHED WHATSAPP QUEUE ALERT DOCK
         Appears automatically when staff flips 1+ items/sizes to Sold Out
         ═══════════════════════════════════════════════════════════════════════ -->
    <Transition name="alert-dock">
      <div
        v-if="pendingSoldOutLabels.length > 0 && !readOnly"
        class="fixed bottom-[82px] sm:bottom-[24px] left-1/2 -translate-x-1/2 z-[65] w-[calc(100%-24px)] max-w-[640px]"
      >
        <div
          class="rounded-[20px] border shadow-[0_18px_48px_rgba(0,0,0,0.2)] overflow-hidden"
          :class="dark
            ? 'bg-[#16181c] border-white/[0.14] text-white'
            : 'bg-white border-black/[0.1] text-[#111111]'"
        >
          <!-- Main Action Row -->
          <div class="px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0 flex-1">
              <div class="size-9 rounded-full bg-[#0D72CB]/12 text-[#0D72CB] flex items-center justify-center shrink-0">
                <Bell class="size-4 stroke-[2]" />
              </div>
              <div class="min-w-0">
                <p class="text-[13px] font-semibold tracking-[-0.015em] truncate">
                  {{ pendingSoldOutLabels.length }}
                  {{ pendingSoldOutLabels.length === 1 ? pick('item marked Sold Out', 'menu ditandai Habis') : pick('items marked Sold Out', 'menu ditandai Habis') }}
                </p>
                <p class="text-[11.5px] truncate" :class="dark ? 'text-white/60' : 'text-[#6e6e73]'">
                  {{ pendingSoldOutLabels.join(', ') }} ·
                  <span class="font-medium text-[#0D72CB]">
                    {{ waitingWithPhone }} {{ pick('waiting queue guests', 'tamu menunggu') }}
                  </span>
                </p>
              </div>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <button
                type="button"
                @click="showMessagePreview = !showMessagePreview"
                class="h-[34px] px-3 rounded-full text-[12px] font-medium transition-colors cursor-pointer"
                :class="dark
                  ? 'bg-white/[0.08] hover:bg-white/[0.14] text-white/85'
                  : 'bg-[#f2f2f2] hover:bg-[#e6e6e6] text-[#111111]'"
              >
                {{ showMessagePreview ? pick('Hide', 'Tutup') : pick('Edit Message', 'Edit Pesan') }}
              </button>

              <button
                type="button"
                @click="dismissPendingAlert"
                class="h-[34px] px-3 rounded-full text-[12px] font-medium transition-colors cursor-pointer"
                :class="dark ? 'text-white/55 hover:text-white' : 'text-[#737373] hover:text-black'"
              >
                {{ pick('Skip', 'Lewati') }}
              </button>

              <button
                type="button"
                :disabled="sendingAlert || waitingWithPhone === 0"
                @click="sendBatchQueueAlert"
                class="h-[34px] px-4 rounded-full bg-[#0D72CB] hover:bg-[#0a5ca5] text-white text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45"
              >
                <Send class="size-3.5 stroke-[2]" />
                <span>
                  {{ sendingAlert
                    ? pick('Sending…', 'Mengirim…')
                    : pick('Notify Queue ({n})', 'Kabari Antrean ({n})', { n: waitingWithPhone })
                  }}
                </span>
              </button>
            </div>
          </div>

          <!-- Optional Editable WhatsApp Preview -->
          <div
            v-if="showMessagePreview"
            class="px-4 pb-4 pt-3 border-t flex flex-col gap-2"
            :class="dark ? 'border-white/[0.08] bg-black/20' : 'border-black/[0.06] bg-[#fafafa]'"
          >
            <div class="flex items-center justify-between text-[11px]" :class="dark ? 'text-white/55' : 'text-[#6e6e73]'">
              <span>{{ pick('WhatsApp batch message (sent once to all waiting guests)', 'Pesan WhatsApp batch (dikirim 1x ke semua tamu yang menunggu)') }}</span>
              <span class="font-mono text-[10.5px]" v-pre>Use {{name}}</span>
            </div>
            <textarea
              v-model="draftMessage"
              rows="5"
              class="w-full rounded-[12px] border px-3 py-2.5 text-[12.5px] leading-[1.5] resize-none focus:outline-none"
              :class="dark
                ? 'bg-[#111113] border-white/[0.12] text-white focus:border-[#0D72CB]'
                : 'bg-white border-black/[0.12] text-[#111111] focus:border-[#0D72CB]'"
            />
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { Bell, RefreshCw, Send, Users, UtensilsCrossed } from 'lucide-vue-next';
import { apiFetch } from '../../services/apiClient.ts';
import type { MenuCatalogItem, MenuCatalogVariant } from '../../types/editor.ts';
import { createDefaultMenuCatalogItems } from '../../utils/menuCatalogDefaults.ts';
import { useI18n } from '../../i18n/index.ts';

const props = defineProps<{
  projectId: string;
  campaignTitle: string;
  pages: any[];
  dark?: boolean;
  readOnly?: boolean;
}>();

const emit = defineEmits<{
  (e: 'toast', message: string): void;
}>();

const { pick } = useI18n();

const loading = ref(false);
const saving = ref(false);
const sendingAlert = ref(false);

const serverItemsSoldOut = ref<Record<string, boolean>>({});
const serverVariantsSoldOut = ref<Record<string, boolean>>({});
const serverMaxTotalPerGuest = ref<number | null>(null);
const serverMaxPerItem = ref<number | null>(null);
const waitingWithPhone = ref(0);
const wishlistDemandItems = ref<Record<string, number>>({});
const wishlistDemandVariants = ref<Record<string, number>>({});
const totalItemsWishlisted = ref(0);

function getItemDemand(itemId: string): number {
  return wishlistDemandItems.value[itemId] || 0;
}

function getVariantDemand(itemId: string, variantId: string): number {
  return wishlistDemandVariants.value[`${itemId}::${variantId}`] || 0;
}
const lastAlertAt = ref('');
const lastAlertSummary = ref('');
const lastAlertSentCount = ref(0);

// Newly flipped to Sold Out in this session, batched for 1 clean WA blast
const pendingSoldOutMap = ref<Record<string, string>>({});
const showMessagePreview = ref(false);
const draftMessage = ref('');

const isWishlistEnabled = computed(() =>
  (props.pages || []).some(p =>
    (p?.widget_tree || []).some((w: any) => w?.type === 'MenuCatalog' && !w.isHidden && w.props?.wishlistEnabled === true)
  )
);

const menuItems = computed<MenuCatalogItem[]>(() => {
  const collected: MenuCatalogItem[] = [];
  for (const page of props.pages || []) {
    const tree = page?.widget_tree || [];
    for (const w of tree) {
      if (w?.type === 'MenuCatalog' && !w.isHidden) {
        const items = Array.isArray(w.props?.items) && w.props.items.length > 0
          ? w.props.items
          : createDefaultMenuCatalogItems();
        collected.push(...items);
      }
    }
  }
  return collected;
});

function isItemSoldOut(item: MenuCatalogItem): boolean {
  if (item.id in serverItemsSoldOut.value) {
    return Boolean(serverItemsSoldOut.value[item.id]);
  }
  return Boolean(item.soldOut);
}

function isVariantSoldOut(item: MenuCatalogItem, variant: MenuCatalogVariant): boolean {
  if (isItemSoldOut(item)) return true;
  const key = `${item.id}::${variant.id}`;
  if (key in serverVariantsSoldOut.value) {
    return Boolean(serverVariantsSoldOut.value[key]);
  }
  return Boolean(variant.soldOut);
}

const soldOutItemCount = computed(() =>
  menuItems.value.filter(item => isItemSoldOut(item)).length
);

const availableItemCount = computed(() =>
  Math.max(0, menuItems.value.length - soldOutItemCount.value)
);

const soldOutVariantCount = computed(() =>
  Object.values(serverVariantsSoldOut.value).filter(Boolean).length
);

const pendingSoldOutLabels = computed(() => Object.values(pendingSoldOutMap.value));

function buildDefaultDraft(labels: string[]): string {
  const bullets = labels.map(l => `• ${l}`).join('\n');
  return (
    `*${props.campaignTitle || 'Menu Update'} — Availability Update*\n\n` +
    `Hi {{name}}, quick heads-up while you're waiting in queue:\n` +
    `The following menu item(s) have just sold out:\n` +
    `${bullets}\n\n` +
    `Other flavors are still freshly available. Thank you for waiting!`
  );
}

watch(pendingSoldOutLabels, (labels) => {
  if (labels.length > 0) {
    draftMessage.value = buildDefaultDraft(labels);
  }
});

async function loadState(manual = false) {
  if (!props.projectId) return;
  loading.value = true;
  try {
    const [availRes, waitRes] = await Promise.all([
      apiFetch(`/api/menu-availability/${encodeURIComponent(props.projectId)}`),
      apiFetch(`/api/menu-availability/${encodeURIComponent(props.projectId)}/waiting-count`)
    ]);

    if (availRes.ok) {
      const data = await availRes.json();
      serverItemsSoldOut.value = { ...(data.items || {}) };
      serverVariantsSoldOut.value = { ...(data.variants || {}) };
      serverMaxTotalPerGuest.value =
        typeof data.maxTotalPerGuest === 'number' && data.maxTotalPerGuest > 0 ? data.maxTotalPerGuest : null;
      serverMaxPerItem.value =
        typeof data.maxPerItem === 'number' && data.maxPerItem > 0 ? data.maxPerItem : null;
      lastAlertAt.value = data.lastAlertAt || '';
      lastAlertSummary.value = data.lastAlertSummary || '';
      lastAlertSentCount.value = Number(data.lastAlertSentCount || 0);
    }

    if (waitRes.ok) {
      const wData = await waitRes.json();
      waitingWithPhone.value = Number(wData.waitingWithPhone || 0);
      wishlistDemandItems.value = { ...(wData.wishlistDemand?.items || {}) };
      wishlistDemandVariants.value = { ...(wData.wishlistDemand?.variants || {}) };
      totalItemsWishlisted.value = Number(wData.wishlistDemand?.totalItemsWishlisted || 0);
    }

    if (manual) {
      emit('toast', pick('Menu status synced.', 'Status menu diperbarui.'));
    }
  } catch (err) {
    console.warn('[LiveMenuBoard] Failed to load state:', err);
  } finally {
    loading.value = false;
  }
}

async function persistToggle(payload: Record<string, any>) {
  if (!props.projectId) return;
  saving.value = true;
  try {
    const res = await apiFetch(`/api/menu-availability/${encodeURIComponent(props.projectId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      serverItemsSoldOut.value = { ...(data.items || {}) };
      serverVariantsSoldOut.value = { ...(data.variants || {}) };
      if ('maxTotalPerGuest' in data) {
        serverMaxTotalPerGuest.value =
          typeof data.maxTotalPerGuest === 'number' && data.maxTotalPerGuest > 0 ? data.maxTotalPerGuest : null;
      }
      if ('maxPerItem' in data) {
        serverMaxPerItem.value =
          typeof data.maxPerItem === 'number' && data.maxPerItem > 0 ? data.maxPerItem : null;
      }
    }
  } catch (err) {
    console.warn('[LiveMenuBoard] Failed to save toggle:', err);
    emit('toast', pick('Could not update availability.', 'Gagal menyimpan status menu.'));
  } finally {
    saving.value = false;
  }
}

async function updateLiveLimits(nextTotal: number | null, nextPerItem: number | null) {
  if (props.readOnly) return;
  serverMaxTotalPerGuest.value = nextTotal;
  serverMaxPerItem.value = nextPerItem;
  await persistToggle({
    maxTotalPerGuest: nextTotal,
    maxPerItem: nextPerItem
  });
  emit(
    'toast',
    nextTotal
      ? pick('Guest limit set to max {n} items.', 'Batas tamu diatur maks {n} item.', { n: nextTotal })
      : pick('Guest total limit set to unlimited.', 'Batas total tamu diatur tanpa batas.')
  );
}

function handlePerItemCapChange(raw: string) {
  const trimmed = raw.trim();
  const n = Number(trimmed);
  const nextVal = trimmed && Number.isFinite(n) && n > 0 ? Math.min(99, Math.floor(n)) : null;
  updateLiveLimits(serverMaxTotalPerGuest.value, nextVal);
}

async function toggleItem(item: MenuCatalogItem) {
  if (props.readOnly) return;
  const nextSoldOut = !isItemSoldOut(item);
  serverItemsSoldOut.value = { ...serverItemsSoldOut.value, [item.id]: nextSoldOut };

  const nextPending = { ...pendingSoldOutMap.value };
  if (nextSoldOut) {
    nextPending[item.id] = item.name;
  } else {
    delete nextPending[item.id];
  }
  pendingSoldOutMap.value = nextPending;

  await persistToggle({ toggleItem: { id: item.id, soldOut: nextSoldOut } });
}

async function toggleVariant(item: MenuCatalogItem, variant: MenuCatalogVariant) {
  if (props.readOnly) return;
  const key = `${item.id}::${variant.id}`;
  const nextSoldOut = !isVariantSoldOut(item, variant);

  // If the parent item was sold out and staff re-enables a size, un-sold-out the parent
  const payload: Record<string, any> = { toggleVariant: { key, soldOut: nextSoldOut } };
  if (!nextSoldOut && isItemSoldOut(item)) {
    serverItemsSoldOut.value = { ...serverItemsSoldOut.value, [item.id]: false };
    payload.toggleItem = { id: item.id, soldOut: false };
  }

  serverVariantsSoldOut.value = { ...serverVariantsSoldOut.value, [key]: nextSoldOut };

  const nextPending = { ...pendingSoldOutMap.value };
  if (nextSoldOut) {
    nextPending[key] = `${item.name} — ${variant.label}${variant.size ? ` (${variant.size})` : ''}`;
  } else {
    delete nextPending[key];
  }
  pendingSoldOutMap.value = nextPending;

  await persistToggle(payload);
}

async function resetAllAvailable() {
  if (props.readOnly) return;
  const resetItems: Record<string, boolean> = {};
  const resetVariants: Record<string, boolean> = {};
  for (const item of menuItems.value) {
    resetItems[item.id] = false;
    for (const v of item.variants || []) {
      resetVariants[`${item.id}::${v.id}`] = false;
    }
  }
  serverItemsSoldOut.value = {};
  serverVariantsSoldOut.value = {};
  pendingSoldOutMap.value = {};
  showMessagePreview.value = false;
  await persistToggle({ items: resetItems, variants: resetVariants });
  emit('toast', pick('All menu items set to Available.', 'Semua menu ditandai Tersedia.'));
}

function dismissPendingAlert() {
  pendingSoldOutMap.value = {};
  showMessagePreview.value = false;
}

async function sendBatchQueueAlert() {
  if (sendingAlert.value || pendingSoldOutLabels.value.length === 0) return;
  sendingAlert.value = true;
  try {
    const res = await apiFetch(
      `/api/menu-availability/${encodeURIComponent(props.projectId)}/notify-queue`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          soldOutLabels: pendingSoldOutLabels.value,
          customMessage: draftMessage.value,
          campaignTitle: props.campaignTitle
        })
      }
    );
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error || 'Failed to send alert');
    }
    lastAlertAt.value = data.lastAlertAt || new Date().toISOString();
    lastAlertSummary.value = pendingSoldOutLabels.value.join(', ');
    lastAlertSentCount.value = Number(data.sentCount || 0);
    pendingSoldOutMap.value = {};
    showMessagePreview.value = false;
    emit(
      'toast',
      pick('WhatsApp update sent to {n} waiting guests.', 'Update WhatsApp dikirim ke {n} tamu antrean.', {
        n: data.sentCount || 0
      })
    );
  } catch (err: any) {
    emit('toast', err?.message || pick('Failed to send WhatsApp alert.', 'Gagal mengirim notifikasi WhatsApp.'));
  } finally {
    sendingAlert.value = false;
  }
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

onMounted(() => {
  loadState(false);
});

watch(() => props.projectId, () => {
  pendingSoldOutMap.value = {};
  showMessagePreview.value = false;
  loadState(false);
});
</script>

<style scoped>
.alert-dock-enter-active,
.alert-dock-leave-active {
  transition: opacity 0.22s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}
.alert-dock-enter-from,
.alert-dock-leave-to {
  opacity: 0;
  transform: translate(-50%, 16px);
}
</style>
