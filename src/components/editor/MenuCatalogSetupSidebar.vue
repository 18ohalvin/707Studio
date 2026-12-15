<template>
  <!-- Menu Catalog Setup Sidebar — Apple Settings Two-Level Drill-In Inspector -->
  <aside
    v-if="isOpen && widget"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-right editor-inspector-rail max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[82vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    data-name="Menu Catalog Setup Sidebar"
  >
    <!-- Mobile Sheet Drag Handle -->
    <div class="sm:hidden w-10 h-1 bg-black/20 rounded-full mx-auto mt-2.5 mb-1 shrink-0 self-center" />

    <!-- ═══════════════════════════════════════════════════════════════════════
         LEVEL 2: FOCUSED ITEM EDITOR (Apple Settings Drill-In View)
         ═══════════════════════════════════════════════════════════════════════ -->
    <template v-if="editingItem && editingIndex >= 0">
      <!-- Drill-In Navigation Header -->
      <div class="flex items-center justify-between gap-2 px-[14px] pt-[14px] pb-[11px] shrink-0 w-full border-b-[0.5px] border-[#f0f0f0]">
        <button
          type="button"
          @click="closeItemEditor"
          class="inline-flex items-center gap-1 text-[13px] font-medium text-[#0D72CB] hover:opacity-80 bg-transparent border-0 p-0 cursor-pointer transition-opacity shrink-0"
        >
          <ChevronLeft class="size-[16px] stroke-[2.2]" />
          <span>{{ pick('Menu Items', 'Daftar Menu') }}</span>
        </button>

        <div class="flex items-center gap-1.5 shrink-0">
          <!-- Instant Availability Status Toggle -->
          <button
            type="button"
            @click="toggleItemSoldOut(editingIndex)"
            class="h-[26px] px-2.5 rounded-full text-[10.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            :class="editingItem.soldOut
              ? 'bg-[#9b0707]/10 text-[#9b0707]'
              : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
          >
            <span
              class="size-[5px] rounded-full"
              :class="editingItem.soldOut ? 'bg-[#9b0707]' : 'bg-[#0D72CB]'"
            />
            <span>{{ editingItem.soldOut ? pick('Sold Out', 'Habis') : pick('Available', 'Tersedia') }}</span>
          </button>

          <button
            type="button"
            @click="$emit('close')"
            class="editor-drawer-close apple-press"
            :title="pick('Close', 'Tutup')"
            :aria-label="pick('Close', 'Tutup')"
          >
            <X class="w-[13.5px] h-[13.5px] stroke-[2]" />
          </button>
        </div>
      </div>

      <!-- Focused Item Editor Body -->
      <div class="flex-1 overflow-y-auto w-full px-[18px] pt-[16px] pb-[28px] no-scrollbar flex flex-col gap-[20px]">
        <!-- 1. Photo + Title + Category -->
        <div class="flex items-start gap-[14px]">
          <label
            class="group relative size-[84px] rounded-[14px] bg-[#f2f2f2] border border-black/[0.08] overflow-hidden flex items-center justify-center shrink-0 cursor-pointer transition-colors hover:border-black/25"
            :title="pick('Click to replace photo', 'Klik untuk ganti foto')"
          >
            <img
              :src="editingItem.imageUrl"
              :alt="editingItem.name"
              class="w-full h-full aspect-square object-contain p-1.5"
              :class="editingItem.soldOut ? 'grayscale opacity-50' : ''"
            />
            <div class="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-0.5 text-white">
              <Upload class="size-3.5 stroke-[2]" />
              <span class="text-[9.5px] font-medium">
                {{ uploadingItemId === editingItem.id ? '…' : pick('Replace', 'Ganti') }}
              </span>
            </div>
            <input
              type="file"
              accept="image/png,image/webp,image/jpeg,image/svg+xml"
              class="hidden"
              @change="handleItemImageUpload($event, editingIndex)"
            />
          </label>

          <div class="flex-1 min-w-0 flex flex-col gap-[10px]">
            <div class="flex flex-col gap-[5px]">
              <label class="font-sans font-medium text-[11px] text-neutral-500">
                {{ pick('Item Name', 'Nama Menu') }}
              </label>
              <div class="relative w-full">
                <input
                  type="text"
                  :value="editingItem.name"
                  @input="updateItemField(editingIndex, 'name', ($event.target as HTMLInputElement).value)"
                  :placeholder="pick('e.g. Classic Banana Pudding', 'mis. Classic Banana Pudding')"
                  class="w-full h-[34px] pl-[10px] pr-[30px] rounded-[8px] border border-black/12 bg-white text-[12.5px] text-black focus:outline-none focus:border-black/40"
                />
                <AiRefineButton
                  :text="editingItem.name"
                  field-role="menu item name"
                  widget-type="MenuCatalog"
                  :sibling-context="editingItem.description"
                  @apply="updateItemField(editingIndex, 'name', $event)"
                />
              </div>
            </div>

            <div class="flex flex-col gap-[5px]">
              <label class="font-sans font-medium text-[11px] text-neutral-500">
                {{ pick('Category', 'Kategori') }}
              </label>
              <div class="relative w-full">
                <input
                  type="text"
                  :value="editingItem.category || ''"
                  @input="updateItemField(editingIndex, 'category', ($event.target as HTMLInputElement).value)"
                  :placeholder="pick('e.g. Banana Pudding Bar', 'mis. Banana Pudding Bar')"
                  class="w-full h-[32px] pl-[10px] pr-[30px] rounded-[8px] border border-black/12 bg-white text-[12px] text-black focus:outline-none focus:border-black/40"
                />
                <AiRefineButton
                  :text="editingItem.category"
                  field-role="menu category"
                  widget-type="MenuCatalog"
                  :sibling-context="editingItem.name"
                  @apply="updateItemField(editingIndex, 'category', $event)"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- 2. Description -->
        <div class="flex flex-col gap-[6px]">
          <label class="font-sans font-medium text-[11px] text-neutral-500">
            {{ pick('Description', 'Deskripsi') }}
          </label>
          <div class="relative w-full">
            <textarea
              rows="3"
              :value="editingItem.description || ''"
              @input="updateItemField(editingIndex, 'description', ($event.target as HTMLTextAreaElement).value)"
              :placeholder="pick('Short tasting notes shown below the dish…', 'Catatan rasa singkat di bawah foto…')"
              class="w-full p-[10px] pr-[34px] rounded-[9px] border border-black/12 bg-white text-[12px] leading-[1.5] text-black resize-none focus:outline-none focus:border-black/40"
            />
            <AiRefineButton
              :text="editingItem.description"
              field-role="menu item description"
              widget-type="MenuCatalog"
              :sibling-context="editingItem.name"
              :multiline="true"
              @apply="updateItemField(editingIndex, 'description', $event)"
            />
          </div>
        </div>

        <!-- 3. Pricing, Size & Nutrition (Single vs Multiple Sizes — Zero Duplicate Fields) -->
        <div class="flex flex-col gap-[12px] pt-[16px] border-t border-[#f0f0f0]">
          <div class="flex items-center justify-between gap-2">
            <span class="font-sans font-medium text-[12px] text-black">
              {{ pick('Size & Pricing', 'Ukuran & Harga') }}
            </span>
            <label class="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <span class="font-sans text-[11px] text-neutral-500">{{ pick('Calories', 'Kalori') }}</span>
              <input
                type="checkbox"
                :checked="showCalories"
                @change="updateProp('showCalories', ($event.target as HTMLInputElement).checked)"
                class="sr-only peer"
              />
              <span class="relative w-[30px] h-[17px] rounded-full bg-black/15 peer-checked:bg-[#0D72CB] transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:size-[13px] after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-[13px]" />
            </label>
          </div>

          <div class="grid grid-cols-2 gap-1 p-1 rounded-[10px] bg-black/[0.045]">
            <button
              type="button"
              @click="setPricingMode(editingIndex, 'single')"
              class="h-[30px] rounded-[7px] text-[11.5px] font-medium transition-all cursor-pointer"
              :class="!isMultiSizeItem(editingItem)
                ? 'bg-white text-black shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                : 'text-neutral-500 hover:text-black'"
            >
              {{ pick('Single Size', 'Satu Ukuran') }}
            </button>
            <button
              type="button"
              @click="setPricingMode(editingIndex, 'multi')"
              class="h-[30px] rounded-[7px] text-[11.5px] font-medium transition-all cursor-pointer"
              :class="isMultiSizeItem(editingItem)
                ? 'bg-white text-black shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                : 'text-neutral-500 hover:text-black'"
            >
              {{ pick('Multiple Sizes', 'Beberapa Ukuran') }}
            </button>
          </div>

          <!-- Mode A: Single Size (2x2 Labeled Clean Grid) -->
          <div v-if="!isMultiSizeItem(editingItem)" class="grid grid-cols-2 gap-[10px]">
            <div class="flex flex-col gap-[5px]">
              <label class="font-sans font-medium text-[11px] text-neutral-500">
                {{ pick('Price', 'Harga') }}
              </label>
              <input
                type="text"
                :value="editingItem.price || ''"
                @input="updateItemField(editingIndex, 'price', ($event.target as HTMLInputElement).value)"
                placeholder="IDR 110.000"
                class="h-[34px] px-[10px] rounded-[8px] border border-black/12 bg-white text-[12px] text-black focus:outline-none focus:border-black/40"
              />
            </div>

            <div class="flex flex-col gap-[5px]">
              <label class="font-sans font-medium text-[11px] text-neutral-500">
                {{ pick('Size', 'Ukuran') }}
              </label>
              <input
                type="text"
                :value="editingItem.sizeLabel || ''"
                @input="updateItemField(editingIndex, 'sizeLabel', ($event.target as HTMLInputElement).value)"
                placeholder="10 oz"
                class="h-[34px] px-[10px] rounded-[8px] border border-black/12 bg-white text-[12px] text-black focus:outline-none focus:border-black/40"
              />
            </div>

            <div class="flex flex-col gap-[5px]" :class="showCalories ? '' : 'col-span-2'">
              <label class="font-sans font-medium text-[11px] text-neutral-500">
                {{ pick('Servings', 'Porsi') }}
              </label>
              <input
                type="text"
                :value="editingItem.servings || ''"
                @input="updateItemField(editingIndex, 'servings', ($event.target as HTMLInputElement).value)"
                placeholder="2 servings"
                class="h-[34px] px-[10px] rounded-[8px] border border-black/12 bg-white text-[12px] text-black focus:outline-none focus:border-black/40"
              />
            </div>

            <div v-if="showCalories" class="flex flex-col gap-[5px]">
              <label class="font-sans font-medium text-[11px] text-neutral-500">
                {{ pick('Calories', 'Kalori') }}
              </label>
              <input
                type="text"
                :value="editingItem.calories || ''"
                @input="updateItemField(editingIndex, 'calories', ($event.target as HTMLInputElement).value)"
                placeholder="640 cal"
                class="h-[34px] px-[10px] rounded-[8px] border border-black/12 bg-white text-[12px] text-black focus:outline-none focus:border-black/40"
              />
            </div>
          </div>

          <!-- Mode B: Multiple Sizes (Clean Labeled Cards, Zero Cramped Mini-Rows) -->
          <div v-else class="flex flex-col gap-[10px]">
            <div
              v-for="(v, vIdx) in (editingItem.variants || [])"
              :key="v.id"
              class="rounded-[11px] border border-black/[0.08] bg-[#fafafa] p-[12px] flex flex-col gap-[10px]"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11.5px] font-medium text-black">
                  {{ v.label || pick('Size', 'Ukuran') }}<template v-if="v.size"> · {{ v.size }}</template>
                </span>
                <div class="flex items-center gap-1.5">
                  <button
                    type="button"
                    @click="toggleVariantSoldOut(editingIndex, vIdx)"
                    class="h-[22px] px-2 rounded-full text-[10px] font-medium cursor-pointer transition-colors"
                    :class="v.soldOut
                      ? 'bg-[#9b0707]/10 text-[#9b0707]'
                      : 'bg-black/[0.06] text-neutral-600 hover:bg-black/[0.1]'"
                  >
                    {{ v.soldOut ? pick('Sold Out', 'Habis') : pick('Available', 'Tersedia') }}
                  </button>
                  <button
                    v-if="(editingItem.variants || []).length > 1"
                    type="button"
                    @click="removeVariant(editingIndex, vIdx)"
                    class="size-[22px] rounded-full hover:bg-red-50 text-neutral-400 hover:text-red-600 flex items-center justify-center cursor-pointer"
                    :title="pick('Remove size', 'Hapus ukuran')"
                  >
                    <X class="size-3" />
                  </button>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-[8px]">
                <div class="flex flex-col gap-[4px]">
                  <label class="text-[10.5px] text-neutral-500">{{ pick('Label', 'Label') }}</label>
                  <input
                    type="text"
                    :value="v.label"
                    @input="updateVariantField(editingIndex, vIdx, 'label', ($event.target as HTMLInputElement).value)"
                    placeholder="Small"
                    class="h-[30px] px-2.5 rounded-[7px] border border-black/12 bg-white text-[11.5px] text-black focus:outline-none focus:border-black/40"
                  />
                </div>
                <div class="flex flex-col gap-[4px]">
                  <label class="text-[10.5px] text-neutral-500">{{ pick('Size', 'Ukuran') }}</label>
                  <input
                    type="text"
                    :value="v.size || ''"
                    @input="updateVariantField(editingIndex, vIdx, 'size', ($event.target as HTMLInputElement).value)"
                    placeholder="5 oz"
                    class="h-[30px] px-2.5 rounded-[7px] border border-black/12 bg-white text-[11.5px] text-black focus:outline-none focus:border-black/40"
                  />
                </div>
                <div class="flex flex-col gap-[4px]">
                  <label class="text-[10.5px] text-neutral-500">{{ pick('Price', 'Harga') }}</label>
                  <input
                    type="text"
                    :value="v.price"
                    @input="updateVariantField(editingIndex, vIdx, 'price', ($event.target as HTMLInputElement).value)"
                    placeholder="IDR 55.000"
                    class="h-[30px] px-2.5 rounded-[7px] border border-black/12 bg-white text-[11.5px] text-black focus:outline-none focus:border-black/40"
                  />
                </div>
                <div v-if="showCalories" class="flex flex-col gap-[4px]">
                  <label class="text-[10.5px] text-neutral-500">{{ pick('Calories', 'Kalori') }}</label>
                  <input
                    type="text"
                    :value="v.calories || ''"
                    @input="updateVariantField(editingIndex, vIdx, 'calories', ($event.target as HTMLInputElement).value)"
                    placeholder="320 cal"
                    class="h-[30px] px-2.5 rounded-[7px] border border-black/12 bg-white text-[11.5px] text-black focus:outline-none focus:border-black/40"
                  />
                </div>
                <div v-if="!showCalories" class="flex flex-col gap-[4px]">
                  <label class="text-[10.5px] text-neutral-500">{{ pick('Servings', 'Porsi') }}</label>
                  <input
                    type="text"
                    :value="v.servings || ''"
                    @input="updateVariantField(editingIndex, vIdx, 'servings', ($event.target as HTMLInputElement).value)"
                    placeholder="1 serving"
                    class="h-[30px] px-2.5 rounded-[7px] border border-black/12 bg-white text-[11.5px] text-black focus:outline-none focus:border-black/40"
                  />
                </div>
              </div>

              <div v-if="showCalories" class="flex flex-col gap-[4px]">
                <label class="text-[10.5px] text-neutral-500">{{ pick('Servings', 'Porsi') }}</label>
                <input
                  type="text"
                  :value="v.servings || ''"
                  @input="updateVariantField(editingIndex, vIdx, 'servings', ($event.target as HTMLInputElement).value)"
                  placeholder="1 serving"
                  class="h-[30px] px-2.5 rounded-[7px] border border-black/12 bg-white text-[11.5px] text-black focus:outline-none focus:border-black/40"
                />
              </div>
            </div>

            <button
              type="button"
              @click="addVariant(editingIndex)"
              class="w-full h-[34px] rounded-[8px] border border-dashed border-black/20 hover:border-black/45 hover:bg-black/[0.02] text-[11.5px] font-medium text-black flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <Plus class="size-3.5 stroke-[2]" />
              <span>{{ pick('Add Size Option', 'Tambah Ukuran') }}</span>
            </button>
          </div>
        </div>

        <!-- 4. Ingredients & Allergens -->
        <div class="flex flex-col gap-[12px] pt-[16px] border-t border-[#f0f0f0]">
          <span class="font-sans font-medium text-[12px] text-black">
            {{ pick('Ingredients & Allergens', 'Bahan & Alergen') }}
          </span>

          <!-- Tappable Standard Allergen Chips -->
          <div class="flex flex-col gap-[6px]">
            <div class="flex items-center justify-between gap-2">
              <label class="font-sans font-medium text-[11px] text-neutral-500">
                {{ pick('Allergens', 'Alergen') }}
              </label>
              <label class="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <span class="font-sans text-[10.5px] text-neutral-400">{{ showAllergens ? pick('Shown', 'Tampil') : pick('Hidden', 'Sembunyi') }}</span>
                <input
                  type="checkbox"
                  :checked="showAllergens"
                  @change="updateProp('showAllergens', ($event.target as HTMLInputElement).checked)"
                  class="sr-only peer"
                />
                <span class="relative w-[30px] h-[17px] rounded-full bg-black/15 peer-checked:bg-[#0D72CB] transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:size-[13px] after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-[13px]" />
              </label>
            </div>
            <template v-if="showAllergens">
              <div class="flex flex-wrap gap-[6px]">
                <button
                  v-for="preset in STANDARD_ALLERGENS"
                  :key="preset"
                  type="button"
                  @click="toggleAllergenChip(editingIndex, preset)"
                  class="h-[27px] px-2.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer border"
                  :class="hasAllergen(editingItem, preset)
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-neutral-600 border-black/12 hover:border-black/35 hover:text-black'"
                >
                  {{ preset }}
                </button>
              </div>
              <input
                type="text"
                :value="(editingItem.allergens || []).join(', ')"
                @input="updateItemListField(editingIndex, 'allergens', ($event.target as HTMLInputElement).value)"
                :placeholder="pick('Or type custom allergens (comma separated)', 'Atau ketik alergen lain (pisahkan koma)')"
                class="h-[32px] px-[10px] mt-0.5 rounded-[8px] border border-black/12 bg-white text-[11.5px] text-black focus:outline-none focus:border-black/40"
              />
            </template>
          </div>

          <div class="flex flex-col gap-[5px]">
            <div class="flex items-center justify-between gap-2">
              <label class="font-sans font-medium text-[11px] text-neutral-500">
                {{ pick('Ingredients', 'Komposisi Bahan') }}
              </label>
              <label class="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <span class="font-sans text-[10.5px] text-neutral-400">{{ showIngredients ? pick('Shown', 'Tampil') : pick('Hidden', 'Sembunyi') }}</span>
                <input
                  type="checkbox"
                  :checked="showIngredients"
                  @change="updateProp('showIngredients', ($event.target as HTMLInputElement).checked)"
                  class="sr-only peer"
                />
                <span class="relative w-[30px] h-[17px] rounded-full bg-black/15 peer-checked:bg-[#0D72CB] transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:size-[13px] after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-[13px]" />
              </label>
            </div>
            <div v-if="showIngredients" class="relative w-full">
              <textarea
                rows="2"
                :value="(editingItem.ingredients || []).join(', ')"
                @input="updateItemListField(editingIndex, 'ingredients', ($event.target as HTMLTextAreaElement).value)"
                :placeholder="pick('Vanilla Pudding, Vanilla Wafers, Fresh Bananas', 'Puding Vanila, Wafer Vanila, Pisang Segar')"
                class="w-full p-[10px] pr-[34px] rounded-[8px] border border-black/12 bg-white text-[11.5px] leading-[1.45] text-black resize-none focus:outline-none focus:border-black/40"
              />
              <AiRefineButton
                :text="(editingItem.ingredients || []).join(', ')"
                field-role="ingredients list"
                widget-type="MenuCatalog"
                :sibling-context="editingItem.name"
                :multiline="true"
                @apply="updateItemListField(editingIndex, 'ingredients', $event)"
              />
            </div>
          </div>

          <div class="flex flex-col gap-[5px]">
            <label class="font-sans font-medium text-[11px] text-neutral-500">
              {{ pick('Serving & Storage Note', 'Catatan Penyimpanan') }}
            </label>
            <div class="relative w-full">
              <input
                type="text"
                :value="editingItem.careNote || ''"
                @input="updateItemField(editingIndex, 'careNote', ($event.target as HTMLInputElement).value)"
                :placeholder="pick('Keep refrigerated. Best enjoyed within 24 hours.', 'Simpan di kulkas. Nikmati dalam 24 jam.')"
                class="w-full h-[34px] pl-[10px] pr-[30px] rounded-[8px] border border-black/12 bg-white text-[11.5px] text-black focus:outline-none focus:border-black/40"
              />
              <AiRefineButton
                :text="editingItem.careNote"
                field-role="serving note"
                widget-type="MenuCatalog"
                :sibling-context="editingItem.name"
                @apply="updateItemField(editingIndex, 'careNote', $event)"
              />
            </div>
          </div>
        </div>

        <!-- 5. Destructive Action Tucked at Bottom -->
        <div v-if="items.length > 1" class="pt-[12px] border-t border-[#f0f0f0]">
          <button
            type="button"
            @click="removeItem(editingIndex)"
            class="w-full h-[36px] rounded-[9px] bg-red-50/70 hover:bg-red-50 text-[12px] font-medium text-red-600 flex items-center justify-center gap-1.5 cursor-pointer transition-colors border-0"
          >
            <Trash2 class="size-3.5" />
            <span>{{ pick('Remove Item', 'Hapus Menu') }}</span>
          </button>
        </div>
      </div>
    </template>

    <!-- ═══════════════════════════════════════════════════════════════════════
         LEVEL 1: MAIN INSPECTOR (Scannable Personalize → Rules)
         ═══════════════════════════════════════════════════════════════════════ -->
    <template v-else>
      <!-- Compact Single-Row Header -->
      <div class="flex items-center justify-between gap-2 px-[24px] pt-[18px] pb-[14px] shrink-0 w-full">
        <div class="flex items-center gap-2 min-w-0">
          <p class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] text-black whitespace-nowrap">
            {{ pick('Menu Catalog', 'Katalog Menu') }}
          </p>
          <span class="text-[10.5px] font-medium px-1.5 py-0.5 rounded-full bg-black/5 text-neutral-600 shrink-0 whitespace-nowrap">
            {{ layoutMode === 'turntable' ? pick('Turntable', 'Turntable') : pick('Tile Grid', 'Grid') }}
          </span>
        </div>
        <button
          type="button"
          @click="$emit('close')"
          class="editor-drawer-close apple-press"
          :title="pick('Close', 'Tutup')"
          :aria-label="pick('Close', 'Tutup')"
        >
          <X class="w-[13.5px] h-[13.5px] stroke-[2]" />
        </button>
      </div>

      <!-- Single Scrollable Apple Disclosure Body (Personalize → Rules) -->
      <div class="flex-1 overflow-y-auto w-full pb-[24px] no-scrollbar flex flex-col">
        <!-- Personalize Section Header -->
        <div class="inspector-group-header mx-[24px] pt-[18px] pb-[10px] mb-[6px] flex items-center justify-between">
          <span class="font-sans text-[13.5px] font-semibold tracking-[-0.01em] text-black">
            {{ pick('Personalize', 'Personalisasi') }}
          </span>
        </div>

        <!-- 1. Menu Items (Clean Scannable Drill-In List — Open by Default) -->
        <InspectorSection
          :title="pick('Menu Items', 'Daftar Menu')"
          :default-open="true"
          :summary="`${items.length} items${soldOutCount > 0 ? ` · ${soldOutCount} sold out` : ''}`"
        >
          <div class="flex flex-col gap-[10px] px-[20px] py-[16px] w-full border-b border-[#f0f0f0]">
            <div class="flex flex-col rounded-[12px] border border-black/[0.08] bg-white divide-y divide-black/[0.06] overflow-hidden">
              <div
                v-for="(item, idx) in items"
                :key="item.id"
                @click="openItemEditor(item.id)"
                class="flex items-center gap-2.5 px-3 py-2.5 cursor-pointer hover:bg-black/[0.025] transition-colors"
              >
                <div class="size-10 rounded-[8px] bg-[#F2F2F2] p-1 flex items-center justify-center shrink-0">
                  <img
                    :src="item.imageUrl"
                    :alt="item.name"
                    class="w-full h-full aspect-square object-contain"
                    :class="item.soldOut ? 'grayscale opacity-45' : ''"
                  />
                </div>
                <div class="flex-1 min-w-0">
                  <p
                    class="text-[12.5px] font-medium truncate leading-snug"
                    :class="item.soldOut ? 'text-neutral-400 line-through' : 'text-black'"
                  >
                    {{ item.name || 'Untitled Item' }}
                  </p>
                  <p class="text-[11px] text-neutral-500 truncate mt-0.5 tabular-nums">
                    {{ item.variants && item.variants.length > 0 ? `${item.variants.length} sizes · ${item.variants[0].price}` : (item.price || item.sizeLabel || item.category) }}
                  </p>
                </div>

                <!-- 1-Tap Availability Dot Pill -->
                <button
                  type="button"
                  @click.stop="toggleItemSoldOut(idx)"
                  class="px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap cursor-pointer transition-colors shrink-0"
                  :class="item.soldOut
                    ? 'bg-[#9b0707]/10 text-[#9b0707]'
                    : 'bg-black/[0.05] text-neutral-600 hover:bg-black/[0.1]'"
                  :title="pick('Toggle Sold Out status', 'Ubah status Habis')"
                >
                  {{ item.soldOut ? pick('Sold Out', 'Habis') : pick('Available', 'Tersedia') }}
                </button>

                <ChevronRight class="size-3.5 text-neutral-400 shrink-0" />
              </div>
            </div>

            <button
              type="button"
              @click="addNewItem"
              class="w-full h-[36px] rounded-[9px] border border-dashed border-black/20 hover:border-black/45 hover:bg-black/[0.02] text-[12px] font-medium text-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus class="size-3.5 stroke-[2.2]" />
              <span>{{ pick('Add Menu Item', 'Tambah Menu') }}</span>
            </button>
          </div>
        </InspectorSection>

        <!-- 2. Headline & Subtitle -->
        <InspectorSection
          :title="pick('Headline & Subtitle', 'Judul & Subjudul')"
          :default-open="false"
          :summary="title || pick('Hidden', 'Tersembunyi')"
        >
          <div class="flex flex-col gap-[14px] px-[20px] py-[16px] w-full border-b border-[#f0f0f0]">
            <div class="flex flex-col gap-[6px]">
              <label class="font-sans font-medium text-[11.5px] text-neutral-600">
                {{ pick('Headline', 'Judul Utama') }}
              </label>
              <div class="relative min-h-[34px] px-[10px] py-[7px] rounded-[8px] border border-black/12 focus-within:border-black/40 bg-white transition-colors">
                <AutoGrowTextarea
                  :model-value="title"
                  @update:model-value="updateProp('title', $event)"
                  placeholder="TODAY'S MENU"
                  input-class="pr-[30px] text-[12px] leading-[18px] text-black uppercase"
                />
                <AiRefineButton
                  :text="title"
                  field-role="heading"
                  widget-type="MenuCatalog"
                  :sibling-context="subtitle"
                  :multiline="true"
                  @apply="updateProp('title', $event)"
                />
              </div>
            </div>

            <div class="flex flex-col gap-[6px]">
              <label class="font-sans font-medium text-[11.5px] text-neutral-600">
                {{ pick('Subtitle', 'Subjudul') }}
              </label>
              <div class="relative w-full">
                <textarea
                  rows="2"
                  :value="subtitle"
                  @input="updateProp('subtitle', ($event.target as HTMLTextAreaElement).value)"
                  placeholder="Explore freshly made items available while you wait."
                  class="w-full p-[10px] pr-[34px] rounded-[8px] border border-black/12 bg-white text-[12px] text-black resize-none focus:outline-none focus:border-black/40"
                />
                <AiRefineButton
                  :text="subtitle"
                  field-role="subtitle"
                  widget-type="MenuCatalog"
                  :sibling-context="title"
                  :multiline="true"
                  @apply="updateProp('subtitle', $event)"
                />
              </div>
            </div>

            <div class="flex flex-col gap-[6px]">
              <label class="font-sans font-medium text-[11.5px] text-neutral-600">
                {{ pick('Headline Size', 'Ukuran Judul') }}
              </label>
              <select
                :value="titleTypographyStyle"
                @change="updateProp('titleTypographyStyle', ($event.target as HTMLSelectElement).value)"
                class="apple-glass-btn h-[36px] px-[12px] rounded-[8px] w-full bg-white text-[12px] text-black cursor-pointer focus:outline-none"
              >
                <option value="heading-3">{{ pick('Heading 3 (18px · Default)', 'Heading 3 (18px · Standar)') }}</option>
                <option value="heading-2">{{ pick('Heading 2 (22px)', 'Heading 2 (22px)') }}</option>
                <option value="heading-1">{{ pick('Heading 1 (28px)', 'Heading 1 (28px)') }}</option>
              </select>
            </div>
          </div>
        </InspectorSection>

        <!-- 3. Layout & Motion -->
        <InspectorSection
          :title="pick('Layout & Motion', 'Tata Letak & Gerak')"
          :default-open="false"
          :summary="layoutMode === 'turntable' ? (motionPreset === 'spin' ? 'Turntable · Spin' : 'Turntable · Tilt') : `${gridColumns}-col Grid`"
        >
          <div class="flex flex-col gap-[16px] px-[20px] py-[16px] w-full border-b border-[#f0f0f0]">
            <div class="flex flex-col gap-[7px]">
              <span class="font-sans font-medium text-[11.5px] text-neutral-600">
                {{ pick('Display Style', 'Gaya Tampilan') }}
              </span>
              <div class="grid grid-cols-2 gap-1.5 p-1 rounded-[10px] bg-black/[0.045]">
                <button
                  type="button"
                  @click="updateProp('layoutMode', 'turntable')"
                  class="h-[32px] rounded-[7px] text-[12px] font-medium transition-all cursor-pointer"
                  :class="layoutMode === 'turntable'
                    ? 'bg-white text-black shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                    : 'text-neutral-500 hover:text-black'"
                >
                  {{ pick('Turntable', 'Turntable') }}
                </button>
                <button
                  type="button"
                  @click="updateProp('layoutMode', 'grid')"
                  class="h-[32px] rounded-[7px] text-[12px] font-medium transition-all cursor-pointer"
                  :class="layoutMode === 'grid'
                    ? 'bg-white text-black shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                    : 'text-neutral-500 hover:text-black'"
                >
                  {{ pick('Tile Grid', 'Grid Menu') }}
                </button>
              </div>
            </div>

            <div v-if="layoutMode === 'turntable'" class="flex flex-col gap-[7px]">
              <span class="font-sans font-medium text-[11.5px] text-neutral-600">
                {{ pick('Swipe Motion', 'Gerak Geser') }}
              </span>
              <div class="grid grid-cols-2 gap-1.5 p-1 rounded-[10px] bg-black/[0.045]">
                <button
                  type="button"
                  @click="updateProp('motionPreset', 'spin')"
                  class="h-[32px] rounded-[7px] text-[11.5px] font-medium transition-all cursor-pointer"
                  :class="motionPreset === 'spin'
                    ? 'bg-white text-black shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                    : 'text-neutral-500 hover:text-black'"
                >
                  {{ pick('Spin (±48°)', 'Putar (±48°)') }}
                </button>
                <button
                  type="button"
                  @click="updateProp('motionPreset', 'tilt')"
                  class="h-[32px] rounded-[7px] text-[11.5px] font-medium transition-all cursor-pointer"
                  :class="motionPreset === 'tilt'
                    ? 'bg-white text-black shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                    : 'text-neutral-500 hover:text-black'"
                >
                  {{ pick('Tilt (±14°)', 'Miring (±14°)') }}
                </button>
              </div>
            </div>

            <div v-else class="flex flex-col gap-[7px]">
              <span class="font-sans font-medium text-[11.5px] text-neutral-600">
                {{ pick('Card Layout', 'Tata Letak Kartu') }}
              </span>
              <div class="grid grid-cols-3 gap-1 p-1 rounded-[10px] bg-black/[0.045]">
                <button
                  type="button"
                  @click="updateProp('gridColumns', 1)"
                  class="h-[32px] rounded-[7px] text-[11.5px] font-medium transition-all cursor-pointer"
                  :class="gridColumns === 1
                    ? 'bg-white text-black shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                    : 'text-neutral-500 hover:text-black'"
                >
                  {{ pick('1 Col', '1 Kol') }}
                </button>
                <button
                  type="button"
                  @click="updateProp('gridColumns', 2)"
                  class="h-[32px] rounded-[7px] text-[11.5px] font-medium transition-all cursor-pointer"
                  :class="gridColumns === 2
                    ? 'bg-white text-black shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                    : 'text-neutral-500 hover:text-black'"
                >
                  {{ pick('2 Col', '2 Kol') }}
                </button>
                <button
                  type="button"
                  @click="updateProp('gridColumns', 3)"
                  class="h-[32px] rounded-[7px] text-[11.5px] font-medium transition-all cursor-pointer"
                  :class="gridColumns === 3
                    ? 'bg-white text-black shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                    : 'text-neutral-500 hover:text-black'"
                >
                  {{ pick('3 Col', '3 Kol') }}
                </button>
              </div>
            </div>

            <div class="flex flex-col gap-[12px] pt-1">
              <label class="flex items-center justify-between gap-3 cursor-pointer">
                <span class="text-[12px] text-black">{{ pick('Show category tabs', 'Tampilkan tab kategori') }}</span>
                <input
                  type="checkbox"
                  :checked="showCategories"
                  @change="updateProp('showCategories', ($event.target as HTMLInputElement).checked)"
                  class="sr-only peer"
                />
                <span class="relative w-[34px] h-[20px] rounded-full bg-black/15 peer-checked:bg-[#0D72CB] transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:size-[16px] after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-[14px]" />
              </label>

              <label class="flex items-center justify-between gap-3 cursor-pointer">
                <span class="text-[12px] text-black">{{ pick('Show prices', 'Tampilkan harga') }}</span>
                <input
                  type="checkbox"
                  :checked="showPrice"
                  @change="updateProp('showPrice', ($event.target as HTMLInputElement).checked)"
                  class="sr-only peer"
                />
                <span class="relative w-[34px] h-[20px] rounded-full bg-black/15 peer-checked:bg-[#0D72CB] transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:size-[16px] after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-[14px]" />
              </label>

              <label class="flex items-center justify-between gap-3 cursor-pointer">
                <span class="text-[12px] text-black">{{ pick('Show servings', 'Tampilkan porsi') }}</span>
                <input
                  type="checkbox"
                  :checked="showNutrition"
                  @change="updateProp('showNutrition', ($event.target as HTMLInputElement).checked)"
                  class="sr-only peer"
                />
                <span class="relative w-[34px] h-[20px] rounded-full bg-black/15 peer-checked:bg-[#0D72CB] transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:size-[16px] after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-[14px]" />
              </label>

              <label class="flex items-center justify-between gap-3 cursor-pointer">
                <span class="text-[12px] text-black">{{ pick('Show calories', 'Tampilkan kalori') }}</span>
                <input
                  type="checkbox"
                  :checked="showCalories"
                  @change="updateProp('showCalories', ($event.target as HTMLInputElement).checked)"
                  class="sr-only peer"
                />
                <span class="relative w-[34px] h-[20px] rounded-full bg-black/15 peer-checked:bg-[#0D72CB] transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:size-[16px] after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-[14px]" />
              </label>

              <label class="flex items-center justify-between gap-3 cursor-pointer">
                <span class="text-[12px] text-black">{{ pick('Show ingredients', 'Tampilkan komposisi bahan') }}</span>
                <input
                  type="checkbox"
                  :checked="showIngredients"
                  @change="updateProp('showIngredients', ($event.target as HTMLInputElement).checked)"
                  class="sr-only peer"
                />
                <span class="relative w-[34px] h-[20px] rounded-full bg-black/15 peer-checked:bg-[#0D72CB] transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:size-[16px] after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-[14px]" />
              </label>

              <label class="flex items-center justify-between gap-3 cursor-pointer">
                <span class="text-[12px] text-black">{{ pick('Show allergens', 'Tampilkan alergen') }}</span>
                <input
                  type="checkbox"
                  :checked="showAllergens"
                  @change="updateProp('showAllergens', ($event.target as HTMLInputElement).checked)"
                  class="sr-only peer"
                />
                <span class="relative w-[34px] h-[20px] rounded-full bg-black/15 peer-checked:bg-[#0D72CB] transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:size-[16px] after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-[14px]" />
              </label>

              <div class="pt-2.5 border-t border-black/[0.06]">
                <label class="flex items-start justify-between gap-3 cursor-pointer">
                  <div class="flex flex-col gap-[2px] min-w-0">
                    <span class="text-[12px] font-medium text-black">{{ pick('Guest Wishlist', 'Wishlist Tamu') }}</span>
                    <span class="text-[11px] text-neutral-500 leading-[1.35]">
                      {{ wishlistEnabled
                        ? pick('Guests can pre-select items & quantities before joining the queue.', 'Tamu bisa pilih menu & jumlah sebelum masuk antrean.')
                        : pick('Off (Catalog Only) — guests browse menu details, then join queue.', 'Mati (Katalog Saja) — tamu cek detail menu, lalu masuk antrean.') }}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    :checked="wishlistEnabled"
                    @change="updateProp('wishlistEnabled', ($event.target as HTMLInputElement).checked)"
                    class="sr-only peer"
                  />
                  <span class="relative shrink-0 mt-0.5 w-[34px] h-[20px] rounded-full bg-black/15 peer-checked:bg-[#0D72CB] transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:size-[16px] after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-[14px]" />
                </label>
              </div>
            </div>
          </div>
        </InspectorSection>

        <!-- 4. Sticky Action Button -->
        <InspectorSection
          :title="pick('Sticky Action Button', 'Tombol Aksi Bawah')"
          :default-open="false"
          :summary="isCtaEnabled ? (buttonLabel || 'CONTINUE') : pick('Off', 'Mati')"
        >
          <div class="flex flex-col gap-[14px] px-[20px] py-[16px] w-full border-b border-[#f0f0f0]">
            <label class="flex items-center justify-between gap-3 cursor-pointer">
              <span class="text-[12px] font-medium text-black">{{ pick('Show sticky button', 'Tampilkan tombol bawah') }}</span>
              <input
                type="checkbox"
                :checked="isCtaEnabled"
                @change="toggleStickyCta(($event.target as HTMLInputElement).checked)"
                class="sr-only peer"
              />
              <span class="relative w-[34px] h-[20px] rounded-full bg-black/15 peer-checked:bg-[#0D72CB] transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:size-[16px] after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-[14px]" />
            </label>

            <template v-if="isCtaEnabled">
              <div class="flex flex-col gap-[6px]">
                <label class="font-sans font-medium text-[11.5px] text-neutral-600">
                  {{ pick('Button Label', 'Teks Tombol') }}
                </label>
                <div class="relative w-full">
                  <input
                    type="text"
                    :value="buttonLabel"
                    @input="updateProp('buttonLabel', ($event.target as HTMLInputElement).value)"
                    placeholder="CONTINUE"
                    class="w-full h-[34px] pl-[10px] pr-[30px] rounded-[8px] border border-black/12 bg-white text-[12px] text-black focus:outline-none focus:border-black/40"
                  />
                  <AiRefineButton
                    :text="buttonLabel"
                    field-role="button"
                    widget-type="MenuCatalog"
                    :sibling-context="title"
                    @apply="updateProp('buttonLabel', $event)"
                  />
                </div>
              </div>

              <div class="flex flex-col gap-[6px]">
                <label class="font-sans font-medium text-[11.5px] text-neutral-600">
                  {{ pick('Button Style', 'Gaya Tombol') }}
                </label>
                <div class="grid grid-cols-2 gap-1.5 p-1 rounded-[10px] bg-black/[0.045]">
                  <button
                    type="button"
                    @click="setButtonVariant('black')"
                    class="h-[30px] rounded-[7px] text-[12px] font-medium transition-all cursor-pointer"
                    :class="buttonVariant === 'black'
                      ? 'bg-white text-black shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                      : 'text-neutral-500 hover:text-black'"
                  >
                    {{ pick('Black', 'Hitam') }}
                  </button>
                  <button
                    type="button"
                    @click="setButtonVariant('white')"
                    class="h-[30px] rounded-[7px] text-[12px] font-medium transition-all cursor-pointer"
                    :class="buttonVariant === 'white'
                      ? 'bg-white text-black shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                      : 'text-neutral-500 hover:text-black'"
                  >
                    {{ pick('White', 'Putih') }}
                  </button>
                </div>
              </div>

              <div class="flex flex-col gap-[6px]">
                <label class="font-sans font-medium text-[11.5px] text-neutral-600">
                  {{ pick('Go to Page', 'Arahkan ke Halaman') }}
                </label>
                <select
                  :value="targetPageId"
                  @change="updateProp('targetPageId', ($event.target as HTMLSelectElement).value)"
                  class="apple-glass-btn h-[36px] px-[12px] rounded-[8px] w-full bg-white text-[12px] text-black cursor-pointer focus:outline-none"
                >
                  <option value="">{{ pick('Next page in flow', 'Halaman berikutnya') }}</option>
                  <option
                    v-for="(p, pIdx) in funnelPages"
                    :key="p.id"
                    :value="p.id"
                  >
                    {{ pick('Page {n}', 'Halaman {n}', { n: pIdx + 1 }) }}: {{ p.page_name || p.title || 'Untitled' }}
                  </option>
                </select>
              </div>
            </template>
          </div>
        </InspectorSection>

        <!-- ═════════════════════════════════════════════════════════════════════
             RULES SECTION (Last Section, Monochrome Black, Default Kerning)
             ═════════════════════════════════════════════════════════════════════ -->
        <div class="inspector-group-header mx-[24px] mt-[24px] pt-[12px] pb-[10px] mb-[6px] flex items-center justify-between">
          <span class="font-sans text-[13.5px] font-semibold tracking-[-0.01em] text-black">
            {{ pick('Rules', 'Aturan') }}
          </span>
        </div>

        <InspectorSection
          :title="pick('Availability & Queue Sync', 'Ketersediaan & Antrean')"
          :default-open="true"
          :summary="notifyQueueOnSoldOut ? 'Queue alerts on' : 'Manual only'"
        >
          <div class="flex flex-col gap-[16px] px-[20px] py-[16px] w-full">
            <div class="flex flex-col gap-[7px]">
              <span class="font-sans font-medium text-[11.5px] text-neutral-600">
                {{ pick('When an item is Sold Out', 'Saat menu habis (Sold Out)') }}
              </span>
              <select
                :value="soldOutPlacement"
                @change="updateProp('soldOutPlacement', ($event.target as HTMLSelectElement).value)"
                class="apple-glass-btn h-[36px] px-[12px] rounded-[8px] w-full bg-white text-[12px] text-black cursor-pointer focus:outline-none"
              >
                <option value="keep">{{ pick('Keep in place (dimmed + Sold Out)', 'Tetap di posisi (redup + Sold Out)') }}</option>
                <option value="bottom">{{ pick('Move automatically to end of list', 'Pindahkan otomatis ke akhir daftar') }}</option>
              </select>
            </div>

            <label class="flex items-center justify-between gap-3 cursor-pointer pt-1">
              <div class="flex flex-col">
                <span class="text-[12px] font-medium text-black">{{ pick('Queue sold-out alerts', 'Notifikasi habis ke antrean') }}</span>
                <span class="text-[11px] text-neutral-500 leading-[1.4]">
                  {{ pick('Prompt admin to notify waiting queue guests on WhatsApp when items sell out.', 'Tawarkan notifikasi WhatsApp ke tamu di antrean saat admin menandai menu habis.') }}
                </span>
              </div>
              <input
                type="checkbox"
                :checked="notifyQueueOnSoldOut"
                @change="updateProp('notifyQueueOnSoldOut', ($event.target as HTMLInputElement).checked)"
                class="sr-only peer"
              />
              <span class="relative shrink-0 w-[34px] h-[20px] rounded-full bg-black/15 peer-checked:bg-[#0D72CB] transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:size-[16px] after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-[14px]" />
            </label>

            <!-- Wishlist Quantity Caps (Only shown when Guest Wishlist is enabled) -->
            <div v-if="wishlistEnabled" class="pt-3 border-t border-black/[0.06] flex flex-col gap-[10px]">
              <div class="flex flex-col gap-[2px]">
                <span class="font-sans font-medium text-[12px] text-black">
                  {{ pick('Quantity Limits per Guest', 'Batas Jumlah per Tamu') }}
                </span>
                <span class="text-[11px] text-neutral-500 leading-[1.35]">
                  {{ pick('Leave blank for unlimited. Can also be adjusted live in Campaign Hub.', 'Kosongkan untuk tanpa batas. Bisa diubah langsung di Campaign Hub.') }}
                </span>
              </div>
              <div class="grid grid-cols-2 gap-[8px]">
                <div class="flex flex-col gap-[4px]">
                  <label class="text-[10.5px] text-neutral-500">{{ pick('Max total / guest', 'Maks total / tamu') }}</label>
                  <input
                    type="number"
                    min="0"
                    max="99"
                    :value="maxTotalPerGuest ?? ''"
                    @input="updateOptionalLimit('maxTotalPerGuest', ($event.target as HTMLInputElement).value)"
                    :placeholder="pick('Unlimited', 'Tanpa batas')"
                    class="h-[34px] px-2.5 rounded-[8px] border border-black/12 bg-white text-[12px] text-black tabular-nums focus:outline-none focus:border-black/40"
                  />
                </div>
                <div class="flex flex-col gap-[4px]">
                  <label class="text-[10.5px] text-neutral-500">{{ pick('Max / item', 'Maks / menu') }}</label>
                  <input
                    type="number"
                    min="0"
                    max="99"
                    :value="maxPerItem ?? ''"
                    @input="updateOptionalLimit('maxPerItem', ($event.target as HTMLInputElement).value)"
                    :placeholder="pick('Unlimited', 'Tanpa batas')"
                    class="h-[34px] px-2.5 rounded-[8px] border border-black/12 bg-white text-[12px] text-black tabular-nums focus:outline-none focus:border-black/40"
                  />
                </div>
              </div>
            </div>
          </div>
        </InspectorSection>
      </div>
    </template>
  </aside>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { ChevronLeft, ChevronRight, Plus, Trash2, Upload, X } from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import InspectorSection from './InspectorSection.vue';
import AiRefineButton from './AiRefineButton.vue';
import AutoGrowTextarea from '../common/AutoGrowTextarea.vue';
import type { MenuCatalogItem, MenuCatalogVariant } from '../../types/editor.ts';
import {
  createDefaultMenuCatalogProps,
  DEFAULT_DISH_CLASSIC_BANANA
} from '../../utils/menuCatalogDefaults.ts';
import { uploadMediaDirectly } from '../../services/mediaService.ts';

const props = defineProps<{
  isOpen: boolean;
}>();

defineEmits<{
  (e: 'close'): void;
}>();

const STANDARD_ALLERGENS = ['Milk', 'Eggs', 'Wheat', 'Soy', 'Tree Nuts', 'Peanuts', 'Sesame'] as const;

const editorStore = useEditorStore();
const { pick } = useI18n();
const defaults = createDefaultMenuCatalogProps();

const widget = computed(() => {
  if (editorStore.selectedWidget?.type === 'MenuCatalog') {
    return editorStore.selectedWidget;
  }
  return editorStore.currentPage?.widget_tree?.find(w => w.type === 'MenuCatalog') || null;
});

const title = computed(() => widget.value?.props?.title !== undefined ? widget.value.props.title : (defaults.title || ''));
const subtitle = computed(() => widget.value?.props?.subtitle !== undefined ? widget.value.props.subtitle : (defaults.subtitle || ''));
const titleTypographyStyle = computed(() => widget.value?.props?.titleTypographyStyle || 'heading-3');

const layoutMode = computed<'turntable' | 'grid'>(() =>
  widget.value?.props?.layoutMode === 'grid' ? 'grid' : 'turntable'
);
const motionPreset = computed<'spin' | 'tilt'>(() =>
  widget.value?.props?.motionPreset === 'tilt' ? 'tilt' : 'spin'
);
const gridColumns = computed<1 | 2 | 3>(() => {
  const c = widget.value?.props?.gridColumns;
  if (c === 1 || c === 2) return c;
  return 3;
});
const showCategories = computed(() => widget.value?.props?.showCategories === true);
const showPrice = computed(() => widget.value?.props?.showPrice !== false);
const showNutrition = computed(() => widget.value?.props?.showNutrition !== false);
const showCalories = computed(() =>
  widget.value?.props?.showCalories !== undefined
    ? widget.value.props.showCalories !== false
    : showNutrition.value
);
const showIngredients = computed(() => widget.value?.props?.showIngredients === true);
const showAllergens = computed(() => widget.value?.props?.showAllergens === true);
const wishlistEnabled = computed(() => widget.value?.props?.wishlistEnabled === true);
const soldOutPlacement = computed<'keep' | 'bottom'>(() =>
  widget.value?.props?.soldOutPlacement === 'bottom' ? 'bottom' : 'keep'
);
const maxTotalPerGuest = computed<number | null>(() => {
  const n = Number(widget.value?.props?.maxTotalPerGuest);
  return Number.isFinite(n) && n > 0 ? n : null;
});
const maxPerItem = computed<number | null>(() => {
  const n = Number(widget.value?.props?.maxPerItem);
  return Number.isFinite(n) && n > 0 ? n : null;
});

function updateOptionalLimit(key: 'maxTotalPerGuest' | 'maxPerItem', raw: string) {
  const trimmed = raw.trim();
  if (!trimmed) {
    updateProp(key, null);
    return;
  }
  const n = Number(trimmed);
  updateProp(key, Number.isFinite(n) && n > 0 ? Math.min(99, Math.floor(n)) : null);
}
const notifyQueueOnSoldOut = computed(() => widget.value?.props?.notifyQueueOnSoldOut !== false);
const isCtaEnabled = computed(() =>
  widget.value?.props?.isCtaEnabled !== false &&
  widget.value?.props?.showButton !== false &&
  widget.value?.props?.showStickyButton !== false
);
const buttonLabel = computed(() => widget.value?.props?.buttonLabel ?? 'CONTINUE');
const buttonVariant = computed<'black' | 'white'>(() =>
  (widget.value?.props?.buttonVariant || widget.value?.props?.variant) === 'white' ? 'white' : 'black'
);
const targetPageId = computed(() => widget.value?.props?.targetPageId || '');
const funnelPages = computed(() =>
  editorStore.pages.filter(p => p.kind !== 'ticket' && p.kind !== 'email')
);

const items = computed<MenuCatalogItem[]>(() => {
  const list = widget.value?.props?.items;
  return Array.isArray(list) && list.length > 0 ? list : defaults.items;
});

const soldOutCount = computed(() => items.value.filter(i => i.soldOut).length);

const editingItemId = ref<string | null>(null);
const uploadingItemId = ref<string | null>(null);

const editingIndex = computed(() => {
  if (!editingItemId.value) return -1;
  return items.value.findIndex(i => i.id === editingItemId.value);
});

const editingItem = computed<MenuCatalogItem | null>(() =>
  editingIndex.value >= 0 ? items.value[editingIndex.value] : null
);

watch(() => props.isOpen, (open) => {
  if (!open) {
    editingItemId.value = null;
    editorStore.focusedMenuCatalogItemId = null;
  }
});

watch(() => widget.value?.id, () => {
  editingItemId.value = null;
  editorStore.focusedMenuCatalogItemId = null;
});

function openItemEditor(id: string) {
  editingItemId.value = id;
  editorStore.focusedMenuCatalogItemId = id;
}

function closeItemEditor() {
  editingItemId.value = null;
}

function isMultiSizeItem(item: MenuCatalogItem): boolean {
  return Array.isArray(item.variants) && item.variants.length > 0;
}

function setPricingMode(idx: number, mode: 'single' | 'multi') {
  const item = items.value[idx];
  if (!item) return;
  if (mode === 'single') {
    const first = item.variants?.[0];
    const next = items.value.map((it, i) =>
      i === idx
        ? {
            ...it,
            price: first?.price || it.price || 'IDR 110.000',
            sizeLabel: first?.size || it.sizeLabel || '10 oz',
            servings: first?.servings || it.servings || '2 servings',
            calories: first?.calories || it.calories || '620 cal',
            variants: []
          }
        : it
    );
    commitItems(next);
  } else {
    if (Array.isArray(item.variants) && item.variants.length > 0) return;
    const starter: MenuCatalogVariant[] = [
      {
        id: `v-${Date.now()}-s`,
        label: 'Small',
        shortLabel: 'S',
        size: item.sizeLabel || '5 oz',
        price: item.price || 'IDR 55.000',
        servings: item.servings || '1 serving',
        calories: item.calories || '320 cal',
        soldOut: false
      },
      {
        id: `v-${Date.now()}-m`,
        label: 'Medium',
        shortLabel: 'M',
        size: '12 oz',
        price: 'IDR 95.000',
        servings: '2 servings',
        calories: '680 cal',
        soldOut: false
      }
    ];
    updateItemField(idx, 'variants', starter);
  }
}

function hasAllergen(item: MenuCatalogItem, label: string): boolean {
  const list = Array.isArray(item.allergens) ? item.allergens : [];
  return list.some(a => a.toLowerCase() === label.toLowerCase());
}

function toggleAllergenChip(idx: number, label: string) {
  const item = items.value[idx];
  if (!item) return;
  const list = Array.isArray(item.allergens) ? [...item.allergens] : [];
  const existingIdx = list.findIndex(a => a.toLowerCase() === label.toLowerCase());
  if (existingIdx >= 0) {
    list.splice(existingIdx, 1);
  } else {
    list.push(label);
  }
  updateItemField(idx, 'allergens', list);
}

function toggleStickyCta(enabled: boolean) {
  if (!widget.value) return;
  editorStore.updateWidgetProps(widget.value.id, {
    isCtaEnabled: enabled,
    showButton: enabled,
    showStickyButton: enabled,
    positionMode: 'sticky-bottom'
  });
}

function setButtonVariant(v: 'black' | 'white') {
  if (!widget.value) return;
  editorStore.updateWidgetProps(widget.value.id, {
    buttonVariant: v,
    variant: v
  });
}

function updateProp(key: string, value: any) {
  if (!widget.value) return;
  editorStore.updateWidgetProps(widget.value.id, { [key]: value });
}

function commitItems(nextItems: MenuCatalogItem[]) {
  if (!widget.value) return;
  const derivedCategories = Array.from(
    new Set(nextItems.map(i => (i.category || '').trim()).filter(Boolean))
  );
  editorStore.updateWidgetProps(widget.value.id, {
    items: nextItems,
    categories: derivedCategories
  });
}

function toggleItemSoldOut(idx: number) {
  const next = items.value.map((item, i) =>
    i === idx ? { ...item, soldOut: !item.soldOut } : item
  );
  commitItems(next);
}

function updateItemField<K extends keyof MenuCatalogItem>(idx: number, field: K, value: MenuCatalogItem[K]) {
  const next = items.value.map((item, i) =>
    i === idx ? { ...item, [field]: value } : item
  );
  commitItems(next);
}

function updateItemListField(idx: number, field: 'ingredients' | 'allergens', raw: string) {
  const parsed = raw
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  updateItemField(idx, field, parsed);
}

function addVariant(idx: number) {
  const item = items.value[idx];
  if (!item) return;
  const existing = Array.isArray(item.variants) ? item.variants : [];
  const nextVariant: MenuCatalogVariant = {
    id: `v-${Date.now()}`,
    label: 'Large',
    shortLabel: 'L',
    size: '16 oz',
    price: 'IDR 115.000',
    servings: '3 servings',
    calories: '910 cal',
    soldOut: false
  };
  updateItemField(idx, 'variants', [...existing, nextVariant]);
}

function updateVariantField<K extends keyof MenuCatalogVariant>(
  idx: number,
  vIdx: number,
  field: K,
  value: MenuCatalogVariant[K]
) {
  const item = items.value[idx];
  if (!item || !Array.isArray(item.variants)) return;
  const nextVariants = item.variants.map((v, i) => {
    if (i !== vIdx) return v;
    const updated = { ...v, [field]: value };
    if (field === 'label') {
      const s = String(value || '').trim();
      updated.shortLabel = s ? s[0].toUpperCase() : 'R';
    }
    return updated;
  });
  updateItemField(idx, 'variants', nextVariants);
}

function toggleVariantSoldOut(idx: number, vIdx: number) {
  const item = items.value[idx];
  if (!item || !Array.isArray(item.variants)) return;
  const nextVariants = item.variants.map((v, i) =>
    i === vIdx ? { ...v, soldOut: !v.soldOut } : v
  );
  updateItemField(idx, 'variants', nextVariants);
}

function removeVariant(idx: number, vIdx: number) {
  const item = items.value[idx];
  if (!item || !Array.isArray(item.variants)) return;
  updateItemField(idx, 'variants', item.variants.filter((_, i) => i !== vIdx));
}

function addNewItem() {
  const newItem: MenuCatalogItem = {
    id: `dish-${Date.now()}`,
    name: 'New Flavor',
    category: items.value[0]?.category || 'Specials',
    price: 'IDR 110.000',
    sizeLabel: '10 oz',
    servings: '2 servings',
    calories: '620 cal',
    meta: 'House Special',
    description: 'Freshly prepared to order.',
    ingredients: ['Freshly prepared ingredients'],
    allergens: ['Milk', 'Eggs', 'Wheat'],
    careNote: 'Keep refrigerated. Best enjoyed chilled within 24 hours.',
    imageUrl: DEFAULT_DISH_CLASSIC_BANANA,
    soldOut: false
  };
  commitItems([...items.value, newItem]);
  openItemEditor(newItem.id);
}

function removeItem(idx: number) {
  if (items.value.length <= 1) return;
  const target = items.value[idx];
  const next = items.value.filter((_, i) => i !== idx);
  commitItems(next);
  if (target && editingItemId.value === target.id) {
    editingItemId.value = null;
    editorStore.focusedMenuCatalogItemId = null;
  }
}

async function handleItemImageUpload(event: Event, idx: number) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;

  const targetItem = items.value[idx];
  if (!targetItem) return;

  uploadingItemId.value = targetItem.id;
  try {
    const uploaded = await uploadMediaDirectly({
      file,
      title: targetItem.name || file.name,
      category: 'Photos'
    });
    if (uploaded?.url) {
      updateItemField(idx, 'imageUrl', uploaded.url);
    }
  } catch (err) {
    console.error('[MenuCatalog] Failed to upload dish PNG:', err);
  } finally {
    uploadingItemId.value = null;
  }
}
</script>
