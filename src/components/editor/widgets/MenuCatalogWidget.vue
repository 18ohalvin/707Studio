<template>
  <div
    class="menu-catalog-widget relative w-full h-full flex-1 flex flex-col select-none overflow-hidden transition-colors duration-200 font-707"
    :class="rootSurfaceClass"
  >
    <!-- ═══════════════════════════════════════════════════════════════════════
         CONSISTENT 707 WIDGET HEADLINE & SUBTITLE (Pure Editorial Top Anchor)
         ═══════════════════════════════════════════════════════════════════════ -->
    <div
      v-if="displayTitle || displaySubtitle"
      class="w-full px-[24px] pt-[24px] shrink-0 flex flex-col items-start text-left"
    >
      <h3
        v-if="displayTitle"
        :class="titleTypographyClass"
        class="font-707 font-medium text-black uppercase tracking-tight break-words whitespace-pre-line text-left pr-[24px]"
      >
        {{ displayTitle }}
      </h3>
      <p
        v-if="displaySubtitle"
        class="font-707 font-normal text-[12px] leading-[18px] text-[#737373] mt-[6px] pr-[24px] whitespace-pre-line text-left"
      >
        {{ displaySubtitle }}
      </p>
    </div>

    <!-- Optional Switchable Category Strip (OFF by default — Strict 707 Underline Style) -->
    <div
      v-if="showCategories && categoryTabs.length > 1"
      class="w-full px-[24px] pt-[14px] shrink-0"
      @click.stop
      @pointerdown.stop
    >
      <div class="flex items-center gap-[20px] border-b border-black/10 overflow-x-auto no-scrollbar">
        <button
          v-for="cat in categoryTabs"
          :key="cat"
          type="button"
          @click.stop="selectCategory(cat)"
          class="pb-[8px] font-707 font-medium text-[11px] leading-[14px] uppercase tracking-[0.06em] whitespace-nowrap transition-colors relative cursor-pointer shrink-0 bg-transparent border-0 rounded-none"
          :class="activeCategory === cat ? 'text-black' : 'text-[#737373] hover:text-black'"
        >
          {{ cat }}
          <span
            v-if="activeCategory === cat"
            class="absolute inset-x-0 bottom-0 h-[1.5px] bg-black"
          />
        </button>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════════════════════
         LAYOUT 1: FULL-SCREEN ORBITAL PNG TURNTABLE (No Black Footer Bar)
         ═══════════════════════════════════════════════════════════════════════ -->
    <template v-if="layoutMode === 'turntable'">
      <!-- CENTER FLEXIBLE ZONE: Adaptive 1:1 Square Stage (Auto-Scales to Fill Exact Remaining Space) -->
      <div
        v-if="visibleItems.length > 0"
        ref="stageRef"
        class="relative w-full flex-1 min-h-[220px] flex flex-col items-center justify-center overflow-hidden"
        :class="isDragging ? 'cursor-grabbing' : 'cursor-grab'"
        style="touch-action: pan-y;"
        @pointerdown="onStagePointerDown"
        @pointermove="onStagePointerMove"
        @pointerup="onStagePointerUp"
        @pointercancel="onStagePointerUp"
        @click="onStageClick"
      >
        <!-- Sharp 707 Left / Right Stepper Controls (Single Flex Row — Guaranteed Identical Vertical Alignment) -->
        <div
          v-if="visibleItems.length > 1"
          class="pointer-events-none absolute inset-x-[14px] inset-y-0 z-30 flex items-center justify-between"
        >
          <button
            type="button"
            :disabled="activeIndex === 0"
            @pointerdown.stop
            @click.stop="goToIndex(activeIndex - 1)"
            class="size-[32px] rounded-none bg-[#f2f2f2]/90 border border-black/15 flex items-center justify-center text-black transition-colors duration-150"
            :class="activeIndex === 0
              ? 'opacity-0 pointer-events-none'
              : 'opacity-100 pointer-events-auto hover:bg-black hover:text-white cursor-pointer'"
            aria-label="Previous item"
          >
            <ChevronLeft class="size-[15px] stroke-[1.75]" />
          </button>

          <button
            type="button"
            :disabled="activeIndex >= visibleItems.length - 1"
            @pointerdown.stop
            @click.stop="goToIndex(activeIndex + 1)"
            class="size-[32px] rounded-none bg-[#f2f2f2]/90 border border-black/15 flex items-center justify-center text-black transition-colors duration-150"
            :class="activeIndex >= visibleItems.length - 1
              ? 'opacity-0 pointer-events-none'
              : 'opacity-100 pointer-events-auto hover:bg-black hover:text-white cursor-pointer'"
            aria-label="Next item"
          >
            <ChevronRight class="size-[15px] stroke-[1.75]" />
          </button>
        </div>

        <!-- Centered 1:1 Square Orbital Items (Adaptive Size Matching Exact Remaining Stage Height) -->
        <div
          v-for="(item, idx) in visibleItems"
          :key="item.id"
          class="absolute inset-0 m-auto flex items-center justify-center will-change-transform"
          :class="[
            isDragging ? 'transition-none' : 'transition-all duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
            Math.abs(idx - activeIndex) > 2 ? 'pointer-events-none' : ''
          ]"
          :style="getOrbitalItemStyle(idx)"
          @click.stop="handleDishTap(idx)"
        >
          <div
            class="relative aspect-square flex items-center justify-center"
            :style="{ width: `${adaptiveImageSize}px`, height: `${adaptiveImageSize}px` }"
          >
            <img
              :src="item.imageUrl"
              :alt="item.name"
              draggable="false"
              class="w-full h-full object-contain select-none pointer-events-none transition-opacity duration-300"
              :class="isItemUnavailable(item) ? 'grayscale opacity-45' : 'opacity-100'"
            />
          </div>
        </div>

        <!-- Weightless Hairline Swipe Progress Indicators -->
        <div
          v-if="visibleItems.length > 1"
          class="absolute bottom-[6px] inset-x-0 z-20 flex items-center justify-center gap-[6px]"
          @click.stop
          @pointerdown.stop
        >
          <button
            v-for="(item, idx) in visibleItems"
            :key="`dot-${item.id}`"
            type="button"
            @click.stop="goToIndex(idx)"
            class="h-[2px] rounded-none transition-all duration-250 cursor-pointer border-0 p-0"
            :class="idx === activeIndex
              ? 'w-[20px] bg-black'
              : (isItemUnavailable(item) ? 'w-[6px] bg-[#9b0707]/45' : 'w-[6px] bg-black/20 hover:bg-black/45')"
            :aria-label="`Show ${item.name}`"
          />
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="flex-1 flex items-center justify-center px-[24px]">
        <p class="font-707 text-[12px] text-[#737373]">
          Add menu items in setup to preview.
        </p>
      </div>

      <!-- ═════════════════════════════════════════════════════════════════════
           LOWER EDITORIAL INFO BLOCK (Strictly Left-Aligned, 3 Structured Sections)
           Section 1: Title (Max 2 lines, left) — Price (right)
           Section 2: Size (left) — Nutrition Facts: Servings & Calories (right)
           Section 3: Description (left-aligned)
           ═════════════════════════════════════════════════════════════════════ -->
      <div
        v-if="activeItem"
        class="w-full px-[24px] pt-[18px] shrink-0 flex flex-col items-stretch gap-[24px] text-left"
        :class="hasStickyCta ? 'pb-[100px]' : 'pb-[44px]'"
      >
        <!-- SECTION 1: Fixed 2-Line Title Slot (left) — Lighter IDR Price (right) for 0px Layout Shift -->
        <Transition name="dish-copy" mode="out-in">
          <div
            :key="`${activeItem.id}-s1`"
            class="w-full h-[48px] flex items-start justify-between gap-[16px]"
          >
            <div class="flex-1 min-w-0 flex flex-col items-start text-left">
              <h4
                class="font-707 font-medium text-[20px] leading-[24px] uppercase tracking-tight line-clamp-2 text-left"
                :class="isActiveSelectionSoldOut ? 'text-[#737373]' : 'text-black'"
              >
                {{ activeItem.name }}
              </h4>
            </div>

            <div
              class="shrink-0 flex flex-col items-end text-right pt-[2px]"
            >
              <span
                v-if="showPrice && activeDisplayPrice"
                class="font-707 font-normal text-[14.5px] leading-[20px] tracking-normal tabular-nums whitespace-nowrap"
                :class="isActiveSelectionSoldOut ? 'text-[#737373] line-through' : 'text-[#262626]'"
              >
                {{ formatDisplayPrice(activeDisplayPrice) }}
              </span>
              <span
                class="inline-flex items-center gap-[5px] font-707 text-[10.5px] leading-[14px] tracking-normal mt-[4px] whitespace-nowrap"
                :class="isActiveSelectionSoldOut ? 'text-[#9b0707] font-medium' : 'text-[#0D72CB] font-normal'"
              >
                <span
                  class="size-[5px] rounded-full shrink-0"
                  :class="isActiveSelectionSoldOut ? 'bg-[#9b0707]' : 'bg-[#0D72CB]'"
                />
                <span>{{ isActiveSelectionSoldOut ? 'Sold Out' : 'Available' }}</span>
              </span>
            </div>
          </div>
        </Transition>

        <!-- SECTION 2: Size Thumb-Friendly Popover Trigger (left) — Simplified Servings & Calories (right) -->
        <div
          class="w-full flex items-center justify-between gap-[16px]"
          @click.stop
          @pointerdown.stop
        >
          <!-- Left: Size Trigger + In-Place Anchored Popover (Directly Covers Trigger) -->
          <div
            class="relative shrink-0"
            :class="openSizePopoverId === 'turntable' ? 'z-50' : 'z-10'"
          >
            <button
              type="button"
              @click.stop="toggleSizePopover('turntable')"
              class="h-[44px] px-[14px] rounded-none border bg-transparent text-black inline-flex items-center justify-between gap-[10px] min-w-[126px] transition-[opacity,border-color] duration-150 cursor-pointer"
              :class="openSizePopoverId === 'turntable' ? 'opacity-0 pointer-events-none border-transparent' : 'opacity-100 border-black/20 hover:border-black'"
              aria-label="Select size"
              :aria-expanded="openSizePopoverId === 'turntable'"
            >
              <span class="font-707 font-medium text-[12px] leading-none uppercase tracking-[0.04em] whitespace-nowrap">
                {{ activeSizeButtonLabel }}
              </span>
              <ChevronDown
                class="size-[14px] stroke-[1.75] text-black shrink-0"
              />
            </button>

            <!-- Finger-Friendly Size Popover Anchored Flush Over Trigger (Hides Size Container) -->
            <Transition name="popover-pop">
              <div
                v-if="openSizePopoverId === 'turntable' && activeItem"
                class="absolute left-0 bottom-0 z-50 w-[238px] min-w-full rounded-none bg-[#f2f2f2] border border-black shadow-[0_14px_34px_rgba(0,0,0,0.16)] overflow-hidden origin-bottom-left"
                @click.stop
              >
                <div class="flex flex-col divide-y divide-black/10 max-h-[260px] overflow-y-auto no-scrollbar">
                  <template v-if="activeItem.variants && activeItem.variants.length > 0">
                    <button
                      v-for="v in activeItem.variants"
                      :key="`pop-${v.id}`"
                      type="button"
                      @click.stop="selectVariantFromPopover(activeItem.id, v.id)"
                      class="w-full min-h-[52px] px-[14px] py-[10px] flex items-center justify-between gap-[12px] text-left transition-colors cursor-pointer rounded-none border-0"
                      :class="getSelectedVariantFor(activeItem)?.id === v.id ? 'bg-black/[0.06]' : 'bg-[#f2f2f2] hover:bg-black/[0.035] active:bg-black/[0.08]'"
                    >
                      <div class="flex flex-col items-start text-left min-w-0">
                        <span
                          class="font-707 text-[12.5px] leading-[16px] uppercase tracking-[0.03em]"
                          :class="v.soldOut ? 'text-[#737373] line-through' : (getSelectedVariantFor(activeItem)?.id === v.id ? 'text-black font-medium' : 'text-[#262626] font-normal')"
                        >
                          {{ v.label }}<template v-if="v.size"> · {{ v.size }}</template>
                        </span>
                        <span class="font-707 font-normal text-[11px] leading-[14px] text-[#737373] mt-[3px] tabular-nums">
                          {{ formatDisplayPrice(v.price) }}
                        </span>
                      </div>

                      <span
                        v-if="v.soldOut"
                        class="font-707 text-[9.5px] font-medium uppercase tracking-[0.08em] text-[#9b0707] shrink-0"
                      >
                        SOLD OUT
                      </span>
                      <span
                        v-else-if="getVariantWishlistQty(activeItem.id, v.id) > 0 || getSelectedVariantFor(activeItem)?.id === v.id"
                        class="inline-flex items-center gap-[6px] shrink-0"
                      >
                        <span
                          v-if="getVariantWishlistQty(activeItem.id, v.id) > 0"
                          class="font-707 font-medium text-[11px] leading-none text-[#0D72CB] tabular-nums"
                        >
                          {{ getVariantWishlistQty(activeItem.id, v.id) }}×
                        </span>
                        <Check
                          v-if="getSelectedVariantFor(activeItem)?.id === v.id"
                          class="size-[15px] stroke-[2.5] text-[#0D72CB] shrink-0"
                        />
                      </span>
                    </button>
                  </template>

                  <button
                    v-else
                    type="button"
                    @click.stop="openSizePopoverId = null"
                    class="w-full min-h-[52px] px-[14px] py-[10px] flex items-center justify-between gap-[12px] text-left bg-black/[0.06] cursor-pointer rounded-none border-0"
                  >
                    <div class="flex flex-col items-start text-left min-w-0">
                      <span class="font-707 font-medium text-[12.5px] leading-[16px] uppercase tracking-[0.03em] text-black">
                        {{ activeItem.sizeLabel || '10 OZ' }}
                      </span>
                      <span class="font-707 font-normal text-[11px] leading-[14px] text-[#737373] mt-[3px] tabular-nums">
                        {{ formatDisplayPrice(activeItem.price || '') }}
                      </span>
                    </div>
                    <Check class="size-[15px] stroke-[2.5] text-[#0D72CB] shrink-0" />
                  </button>
                </div>
              </div>
            </Transition>
          </div>

          <!-- Right: Simplified Bare Nutrition Pair (No "Nutrition Facts" label, generous gap between label and number) -->
          <div
            v-if="(showNutrition && activeDisplayServings) || (showCalories && activeDisplayCalories)"
            class="inline-flex items-start gap-[24px] shrink-0"
          >
            <div
              v-if="showNutrition && activeDisplayServings"
              class="flex flex-col items-end text-right"
            >
              <span class="font-707 font-normal text-[10px] leading-[12px] uppercase tracking-[0.06em] text-[#737373]">
                SERVINGS
              </span>
              <span class="font-707 font-medium text-[14px] leading-[18px] text-black mt-[6px] whitespace-nowrap">
                {{ formatCompactServing(activeDisplayServings) }}
              </span>
            </div>
            <div
              v-if="showCalories && activeDisplayCalories"
              class="flex flex-col items-end text-right"
            >
              <span class="font-707 font-normal text-[10px] leading-[12px] uppercase tracking-[0.06em] text-[#737373]">
                CALORIES
              </span>
              <span class="font-707 font-medium text-[14px] leading-[18px] text-black mt-[6px] tabular-nums whitespace-nowrap">
                {{ activeDisplayCalories }}
              </span>
            </div>
          </div>
        </div>

        <!-- SECTION 3: Description + Inline Ingredients & Allergens Trigger (Airier Breathing Space, Zero Button Box) -->
        <Transition name="dish-copy" mode="out-in">
          <div
            :key="`${activeItem.id}-desc`"
            class="w-full flex flex-col items-start text-left"
          >
            <div class="w-full flex items-center justify-between gap-[12px] mb-[12px]">
              <span class="font-707 font-medium text-[10px] leading-[14px] uppercase tracking-[0.08em] text-[#737373]">
                DESCRIPTION
              </span>
              <span
                v-if="showIngredients || showAllergens"
                role="button"
                tabindex="0"
                @click.stop="openIngredientsSheet(activeItem)"
                @keydown.enter.prevent="openIngredientsSheet(activeItem)"
                @keydown.space.prevent="openIngredientsSheet(activeItem)"
                @pointerdown.stop
                class="font-707 font-normal text-[11px] leading-[14px] text-black hover:text-[#737373] border-b border-black/35 hover:border-black pb-[2px] cursor-pointer transition-colors whitespace-nowrap select-none"
              >
                {{ ingredientsAllergensLabel }}
              </span>
            </div>
            <p class="font-707 font-normal text-[13px] leading-[20px] h-[60px] text-[#404040] text-left line-clamp-3">
              {{ activeItem.description || '' }}
            </p>
          </div>
        </Transition>
      </div>
    </template>

    <!-- ═══════════════════════════════════════════════════════════════════════
         LAYOUT 2: 707 EDITORIAL TILE GRID (1:1 Square Cards, Left-Aligned)
         ═══════════════════════════════════════════════════════════════════════ -->
    <div
      v-else
      class="flex-1 flex flex-col overflow-hidden"
    >
      <div
        class="flex-1 overflow-y-auto px-[24px] pt-[18px] no-scrollbar"
        :class="hasStickyCta ? 'pb-[88px]' : 'pb-[24px]'"
      >
        <!-- 1-Column Wide Horizontal Cards (Borderless on #F2F2F2, Full Subtext Description, Bare Blue Checkmark / Qty when Wishlist ON) -->
        <div
          v-if="gridColumns === 1"
          class="flex flex-col gap-[14px]"
        >
          <button
            v-for="item in visibleItems"
            :key="`wide-${item.id}`"
            type="button"
            @click.stop="openDetailSheet(item)"
            @pointerdown.stop
            class="group relative w-full flex items-start gap-[14px] p-[10px] text-left rounded-none border-[1.5px] bg-[#f2f2f2] transition-colors duration-150 cursor-pointer overflow-hidden"
            :class="[
              wishlistEnabled && isGridItemSelected(item.id)
                ? 'border-[#0D72CB]'
                : ['border-transparent', isItemUnavailable(item) ? 'opacity-60' : 'hover:bg-black/[0.025]']
            ]"
          >
            <!-- Top-Right Bare 707 Blue Checkmark (1×) or Qty (2×+) — Zero Container (Wishlist Mode Only) -->
            <span
              v-if="wishlistEnabled && getItemTotalQty(item.id) > 0"
              class="pointer-events-none absolute top-[8px] right-[8px] z-20 px-[2px] text-[#0D72CB] flex items-center justify-center"
            >
              <Check v-if="getItemTotalQty(item.id) === 1" class="size-[16px] stroke-[2.5]" />
              <span v-else class="font-707 font-medium text-[12px] leading-none tracking-tight tabular-nums">
                {{ getItemTotalQty(item.id) }}×
              </span>
            </span>

            <!-- Left 1:1 Square Blended Product Photo -->
            <div class="relative size-[92px] aspect-square shrink-0 flex items-center justify-center">
              <img
                :src="item.imageUrl"
                :alt="item.name"
                draggable="false"
                class="w-full h-full aspect-square object-contain transition-transform duration-300"
                :class="isItemUnavailable(item) ? 'grayscale opacity-50' : 'group-hover:scale-105'"
              />
            </div>

            <!-- Right Editorial Details (Left-Aligned, Full Description Subtext, Zero Description Label) -->
            <div class="flex-1 min-w-0 flex flex-col items-start text-left pt-[2px]">
              <p
                class="font-707 font-medium text-[14px] leading-[18px] uppercase tracking-tight text-left pr-[24px]"
                :class="isItemUnavailable(item) ? 'text-[#737373]' : 'text-black'"
              >
                {{ item.name }}
              </p>

              <p
                v-if="item.description"
                class="mt-[5px] font-707 font-normal text-[12px] leading-[17px] text-[#595959] text-left"
              >
                {{ item.description }}
              </p>

              <div class="mt-[8px] flex items-center gap-[10px] flex-wrap">
                <span
                  v-if="showPrice && getGridDisplayPrice(item)"
                  class="font-707 font-normal text-[12.5px] leading-[16px] tabular-nums"
                  :class="isItemUnavailable(item) ? 'text-[#737373] line-through' : 'text-[#262626]'"
                >
                  {{ getGridDisplayPrice(item) }}
                </span>
                <span
                  class="inline-flex items-center gap-[4px] font-707 text-[10px] leading-[13px] whitespace-nowrap"
                  :class="isItemUnavailable(item) ? 'text-[#9b0707] font-medium' : 'text-[#0D72CB] font-normal'"
                >
                  <span
                    class="size-[4.5px] rounded-full shrink-0"
                    :class="isItemUnavailable(item) ? 'bg-[#9b0707]' : 'bg-[#0D72CB]'"
                  />
                  <span>{{ isItemUnavailable(item) ? 'Sold Out' : 'Available' }}</span>
                </span>
              </div>
            </div>
          </button>
        </div>

        <!-- 3-Column or 2-Column 1:1 Square Grid (Borderless Unless Selected, Bare Blue Checkmark) -->
        <div
          v-else
          class="grid gap-[10px]"
          :class="gridColumns === 2 ? 'grid-cols-2' : 'grid-cols-3'"
        >
          <button
            v-for="item in visibleItems"
            :key="`grid-${item.id}`"
            type="button"
            @click.stop="openDetailSheet(item)"
            @pointerdown.stop
            class="group relative flex flex-col items-stretch text-left rounded-none border-[1.5px] bg-[#f2f2f2] transition-colors duration-150 cursor-pointer overflow-hidden"
            :class="[
              wishlistEnabled && isGridItemSelected(item.id)
                ? 'border-[#0D72CB]'
                : ['border-transparent', isItemUnavailable(item) ? 'opacity-60' : 'hover:bg-black/[0.025]']
            ]"
          >
            <!-- Top-Right Bare 707 Blue Checkmark (1×) or Qty (2×+) — Zero Container (Wishlist Mode Only) -->
            <span
              v-if="wishlistEnabled && getItemTotalQty(item.id) > 0"
              class="pointer-events-none absolute top-[6px] right-[6px] z-20 px-[2px] text-[#0D72CB] flex items-center justify-center"
            >
              <Check v-if="getItemTotalQty(item.id) === 1" class="size-[15px] stroke-[2.5]" />
              <span v-else class="font-707 font-medium text-[11.5px] leading-none tracking-tight tabular-nums">
                {{ getItemTotalQty(item.id) }}×
              </span>
            </span>
            <!-- Strict 1:1 Square Image Container (Zero Shadow for Seamless Blending) -->
            <div class="relative w-full aspect-square p-[6px] flex items-center justify-center">
              <img
                :src="item.imageUrl"
                :alt="item.name"
                draggable="false"
                class="w-full h-full aspect-square object-contain transition-transform duration-300"
                :class="isItemUnavailable(item) ? 'grayscale opacity-50' : 'group-hover:scale-105'"
              />
              <span
                v-if="isItemUnavailable(item)"
                class="absolute inset-x-0 bottom-[6px] mx-auto w-fit px-[6px] py-[2px] rounded-none bg-black text-white font-707 font-medium text-[8.5px] uppercase tracking-[0.1em]"
              >
                SOLD OUT
              </span>
            </div>

            <!-- Tile Caption (Left-Aligned) -->
            <div class="px-[8px] pb-[10px] pt-[2px] flex flex-col items-start text-left">
              <p
                class="font-707 font-medium uppercase tracking-tight leading-[1.25] line-clamp-2 text-left"
                :class="[
                  gridColumns === 2 ? 'text-[12px]' : 'text-[10.5px]',
                  isItemUnavailable(item) ? 'text-[#737373]' : 'text-black'
                ]"
              >
                {{ item.name }}
              </p>
              <p
                v-if="showPrice && getGridDisplayPrice(item)"
                class="mt-[3px] font-707 font-normal text-[10.5px] tabular-nums text-left"
                :class="isItemUnavailable(item) ? 'text-[#737373] line-through' : 'text-[#737373]'"
              >
                {{ getGridDisplayPrice(item) }}
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════════════════════
         INLINE 707 DISH DETAIL SHEET (Exact 707 Form Bottom Sheet Tokens)
         ═══════════════════════════════════════════════════════════════════════ -->
    <Transition name="sheet-slide">
      <div
        v-if="detailItem"
        class="absolute inset-0 z-40 flex flex-col justify-end overflow-hidden"
        @click.stop="detailItem = null"
        @pointerdown.stop
      >
        <!-- Frosted Dark Backdrop (Instant GPU Blur — Never Translated) -->
        <div class="sheet-backdrop absolute inset-0 bg-black/45" />

        <div
          class="sheet-card relative z-10 w-full max-h-[88%] rounded-t-[20px] bg-[#f2f2f2] text-black border-t border-black/10 shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] flex flex-col overflow-hidden text-left"
          @click.stop="openSizePopoverId = null"
        >
          <!-- Exact 707 Sheet Header (Solid #F2F2F2, No Divider Line) -->
          <div class="shrink-0 bg-[#f2f2f2] px-[20px] pt-[24px] pb-[10px] flex items-center justify-between">
            <span class="font-707 font-medium text-[14px] leading-tight text-black tracking-normal uppercase">
              {{ detailItem.category || 'MENU DETAILS' }}
            </span>
            <button
              type="button"
              @click.stop="detailItem = null"
              class="font-707 text-[12px] font-medium uppercase tracking-wider text-black hover:text-neutral-500 transition-colors cursor-pointer border-none bg-transparent p-0 m-0"
            >
              CLOSE
            </button>
          </div>

          <!-- Sheet Body (Left-Aligned 3-Section Parity) -->
          <div class="flex-1 overflow-y-auto px-[20px] py-[20px] no-scrollbar text-left">
            <div class="flex justify-center py-[6px]">
              <img
                :src="detailItem.imageUrl"
                :alt="detailItem.name"
                class="aspect-square size-[240px] object-contain"
                :class="isItemUnavailable(detailItem) ? 'grayscale opacity-50' : ''"
              />
            </div>

            <!-- Section 1: Title (left) — Lighter IDR Price + Available/Sold Out Status (right) -->
            <div class="mt-[18px] flex items-start justify-between gap-[16px]">
              <h4 class="font-707 font-medium text-[20px] leading-[24px] uppercase tracking-tight text-black line-clamp-2 text-left">
                {{ detailItem.name }}
              </h4>
              <div class="shrink-0 flex flex-col items-end text-right pt-[2px]">
                <span
                  v-if="showPrice"
                  class="font-707 font-normal text-[14.5px] leading-[20px] tabular-nums whitespace-nowrap"
                  :class="isItemUnavailable(detailItem) ? 'text-[#737373] line-through' : 'text-[#262626]'"
                >
                  {{ formatDisplayPrice(getDetailDisplayPrice(detailItem)) }}
                </span>
                <span
                  class="inline-flex items-center gap-[5px] font-707 text-[10.5px] leading-[14px] mt-[4px] whitespace-nowrap"
                  :class="isItemUnavailable(detailItem) ? 'text-[#9b0707] font-medium' : 'text-[#0D72CB] font-normal'"
                >
                  <span
                    class="size-[5px] rounded-full shrink-0"
                    :class="isItemUnavailable(detailItem) ? 'bg-[#9b0707]' : 'bg-[#0D72CB]'"
                  />
                  <span>{{ isItemUnavailable(detailItem) ? 'Sold Out' : 'Available' }}</span>
                </span>
              </div>
            </div>

            <!-- Section 2: Size Popover Trigger (left) — Simplified Bare Nutrition Pair (right, no divider) -->
            <div class="mt-[18px] flex items-center justify-between gap-[16px]">
              <div
                class="relative shrink-0"
                :class="openSizePopoverId === 'sheet' ? 'z-50' : 'z-10'"
              >
                <button
                  type="button"
                  @click.stop="toggleSizePopover('sheet')"
                  class="h-[44px] px-[14px] rounded-none border bg-transparent text-black inline-flex items-center justify-between gap-[10px] min-w-[126px] transition-[opacity,border-color] duration-150 cursor-pointer"
                  :class="openSizePopoverId === 'sheet' ? 'opacity-0 pointer-events-none border-transparent' : 'opacity-100 border-black/20 hover:border-black'"
                  aria-label="Select size"
                  :aria-expanded="openSizePopoverId === 'sheet'"
                >
                  <span class="font-707 font-medium text-[12px] leading-none uppercase tracking-[0.04em] whitespace-nowrap">
                    {{ getSizeButtonLabel(detailItem) }}
                  </span>
                  <ChevronDown
                    class="size-[14px] stroke-[1.75] text-black shrink-0"
                  />
                </button>

                <!-- Finger-Friendly Size Popover Anchored Flush Over Trigger Inside Detail Sheet -->
                <Transition name="popover-pop">
                  <div
                    v-if="openSizePopoverId === 'sheet'"
                    class="absolute left-0 bottom-0 z-50 w-[238px] min-w-full rounded-none bg-[#f2f2f2] border border-black shadow-[0_14px_34px_rgba(0,0,0,0.18)] overflow-hidden origin-bottom-left"
                    @click.stop
                  >
                    <div class="flex flex-col divide-y divide-black/10 max-h-[240px] overflow-y-auto no-scrollbar">
                      <template v-if="detailItem.variants && detailItem.variants.length > 0">
                        <button
                          v-for="v in detailItem.variants"
                          :key="`sheet-pop-${v.id}`"
                          type="button"
                          @click.stop="selectVariantFromPopover(detailItem.id, v.id)"
                          class="w-full min-h-[52px] px-[14px] py-[10px] flex items-center justify-between gap-[12px] text-left transition-colors cursor-pointer rounded-none border-0"
                          :class="getSelectedVariantFor(detailItem)?.id === v.id ? 'bg-black/[0.06]' : 'bg-[#f2f2f2] hover:bg-black/[0.035] active:bg-black/[0.08]'"
                        >
                          <div class="flex flex-col items-start text-left min-w-0">
                            <span
                              class="font-707 text-[12.5px] leading-[16px] uppercase tracking-[0.03em]"
                              :class="v.soldOut ? 'text-[#737373] line-through' : (getSelectedVariantFor(detailItem)?.id === v.id ? 'text-black font-medium' : 'text-[#262626] font-normal')"
                            >
                              {{ v.label }}<template v-if="v.size"> · {{ v.size }}</template>
                            </span>
                            <span class="font-707 font-normal text-[11px] leading-[14px] text-[#737373] mt-[3px] tabular-nums">
                              {{ formatDisplayPrice(v.price) }}
                            </span>
                          </div>
                          <span
                            v-if="v.soldOut"
                            class="font-707 text-[9.5px] font-medium uppercase tracking-[0.08em] text-[#9b0707] shrink-0"
                          >
                            SOLD OUT
                          </span>
                          <span
                            v-else-if="getVariantWishlistQty(detailItem.id, v.id) > 0 || getSelectedVariantFor(detailItem)?.id === v.id"
                            class="inline-flex items-center gap-[6px] shrink-0"
                          >
                            <span
                              v-if="getVariantWishlistQty(detailItem.id, v.id) > 0"
                              class="font-707 font-medium text-[11px] leading-none text-[#0D72CB] tabular-nums"
                            >
                              {{ getVariantWishlistQty(detailItem.id, v.id) }}×
                            </span>
                            <Check
                              v-if="getSelectedVariantFor(detailItem)?.id === v.id"
                              class="size-[15px] stroke-[2.5] text-[#0D72CB] shrink-0"
                            />
                          </span>
                        </button>
                      </template>
                      <button
                        v-else
                        type="button"
                        @click.stop="openSizePopoverId = null"
                        class="w-full min-h-[52px] px-[14px] py-[10px] flex items-center justify-between gap-[12px] text-left bg-black/[0.06] cursor-pointer rounded-none border-0"
                      >
                        <div class="flex flex-col items-start text-left min-w-0">
                          <span class="font-707 font-medium text-[12.5px] leading-[16px] uppercase tracking-[0.03em] text-black">
                            {{ detailItem.sizeLabel || '10 OZ' }}
                          </span>
                          <span class="font-707 font-normal text-[11px] leading-[14px] text-[#737373] mt-[3px] tabular-nums">
                            {{ formatDisplayPrice(detailItem.price || '') }}
                          </span>
                        </div>
                        <Check class="size-[15px] stroke-[2.5] text-[#0D72CB] shrink-0" />
                      </button>
                    </div>
                  </div>
                </Transition>
              </div>

              <div
                v-if="(showNutrition && getDetailServings(detailItem)) || (showCalories && getDetailCalories(detailItem))"
                class="inline-flex items-start gap-[24px] shrink-0"
              >
                <div v-if="showNutrition && getDetailServings(detailItem)" class="flex flex-col items-end text-right">
                  <span class="font-707 text-[10px] leading-[12px] uppercase tracking-[0.06em] text-[#737373]">SERVINGS</span>
                  <span class="font-707 font-medium text-[14px] leading-[18px] text-black mt-[6px]">
                    {{ formatCompactServing(getDetailServings(detailItem)) }}
                  </span>
                </div>
                <div v-if="showCalories && getDetailCalories(detailItem)" class="flex flex-col items-end text-right">
                  <span class="font-707 text-[10px] leading-[12px] uppercase tracking-[0.06em] text-[#737373]">CALORIES</span>
                  <span class="font-707 font-medium text-[14px] leading-[18px] text-black mt-[6px] tabular-nums">
                    {{ getDetailCalories(detailItem) }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Section 3: Description (Inline, No Overlapping Modal) -->
            <div v-if="detailItem.description" class="mt-[22px] text-left">
              <span class="font-707 font-medium text-[10px] leading-[14px] uppercase tracking-[0.08em] text-[#737373] block mb-[10px]">
                DESCRIPTION
              </span>
              <p class="font-707 font-normal text-[13px] leading-[20px] text-[#404040] text-left">
                {{ detailItem.description }}
              </p>
            </div>

            <!-- Section 4: Allergens (Inline inside Single Detail Sheet) -->
            <div v-if="showAllergens && getDisplayAllergens(detailItem).length > 0" class="mt-[22px] text-left">
              <span class="font-707 font-medium text-[10px] leading-[14px] uppercase tracking-[0.08em] text-[#737373] block mb-[10px]">
                ALLERGENS
              </span>
              <div class="flex flex-wrap gap-[6px]">
                <span
                  v-for="(allergen, aIdx) in getDisplayAllergens(detailItem)"
                  :key="`detail-al-${aIdx}`"
                  class="inline-flex items-center gap-[5px] px-[10px] py-[5px] rounded-none border border-black/20 font-707 font-medium text-[11px] leading-none text-black uppercase tracking-[0.03em]"
                >
                  <span class="size-[4.5px] rounded-full bg-[#9b0707] shrink-0" />
                  <span>{{ allergen }}</span>
                </span>
              </div>
            </div>

            <!-- Section 5: Ingredients (Inline inside Single Detail Sheet) -->
            <div v-if="showIngredients && detailItem.ingredients && detailItem.ingredients.length > 0" class="mt-[22px] text-left">
              <span class="font-707 font-medium text-[10px] leading-[14px] uppercase tracking-[0.08em] text-[#737373] block mb-[10px]">
                INGREDIENTS
              </span>
              <p class="font-707 font-normal text-[13px] leading-[20px] text-[#262626] text-left">
                {{ detailItem.ingredients.join(', ') }}.
              </p>
            </div>

            <!-- Section 6: Serving & Storage Note (Inline inside Single Detail Sheet) -->
            <div v-if="detailItem.careNote" class="mt-[22px] text-left">
              <span class="font-707 font-medium text-[10px] leading-[14px] uppercase tracking-[0.08em] text-[#737373] block mb-[8px]">
                SERVING &amp; STORAGE
              </span>
              <p class="font-707 font-normal text-[12.5px] leading-[19px] text-[#404040] text-left">
                {{ detailItem.careNote }}
              </p>
            </div>
          </div>

          <!-- Split Sticky Bottom Bar Inside Detail Sheet (− 1 + | ADD / UPDATE / REMOVE) — Shown ONLY when Guest Wishlist is enabled -->
          <div v-if="wishlistEnabled" class="shrink-0 w-full border-t border-black/15 bg-[#f2f2f2]">
            <div
              v-if="isDetailSelectionSoldOut"
              class="w-full h-[60px] bg-black/10 text-[#737373] font-707 font-medium text-[13.5px] uppercase tracking-[0.06em] flex items-center justify-center"
            >
              CURRENTLY SOLD OUT
            </div>
            <div
              v-else
              class="w-full h-[60px] flex items-stretch"
            >
              <!-- Left: Generous Thumb-Friendly Quantity Stepper (− qty +) -->
              <div class="w-[164px] shrink-0 bg-[#f2f2f2] border-r border-black/15 flex items-stretch select-none">
                <button
                  type="button"
                  :disabled="detailExistingQty > 0 ? sheetDraftQty <= 0 : sheetDraftQty <= 1"
                  @click.stop="decrementSheetDraftQty()"
                  class="w-[56px] h-full rounded-none bg-transparent hover:bg-black/[0.05] active:bg-black/[0.09] text-black flex items-center justify-center cursor-pointer transition-colors border-0 disabled:opacity-25 disabled:cursor-not-allowed"
                  aria-label="Decrease quantity"
                >
                  <Minus class="size-[18px] stroke-[2]" />
                </button>
                <span
                  class="flex-1 h-full flex items-center justify-center font-707 font-medium text-[17px] leading-none tabular-nums"
                  :class="sheetDraftQty > 0 ? 'text-[#0D72CB]' : 'text-[#737373]'"
                >
                  {{ sheetDraftQty }}
                </span>
                <button
                  type="button"
                  :disabled="sheetDraftQty >= detailMaxAllowedQty"
                  @click.stop="incrementSheetDraftQty()"
                  class="w-[56px] h-full rounded-none bg-transparent hover:bg-black/[0.05] active:bg-black/[0.09] text-black flex items-center justify-center cursor-pointer transition-colors border-0 disabled:opacity-25 disabled:cursor-not-allowed"
                  aria-label="Increase quantity"
                >
                  <Plus class="size-[18px] stroke-[2]" />
                </button>
              </div>

              <!-- Right: Primary Action CTA -->
              <button
                type="button"
                @click.stop="commitDetailSheetQty()"
                class="flex-1 h-full rounded-none font-707 font-medium text-[13.5px] uppercase tracking-[0.06em] flex items-center justify-center cursor-pointer transition-colors border-0"
                :class="detailExistingQty > 0 && sheetDraftQty === 0
                  ? 'bg-[#9b0707] hover:bg-[#7f0606] text-white'
                  : 'bg-black hover:bg-[#1f1f1f] text-white'"
              >
                <template v-if="detailExistingQty > 0 && sheetDraftQty === 0">REMOVE ITEM</template>
                <template v-else-if="detailExistingQty > 0 && sheetDraftQty === detailExistingQty">DONE</template>
                <template v-else-if="detailExistingQty > 0">UPDATE WISHLIST</template>
                <template v-else>ADD TO WISHLIST</template>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Invisible Outside-Tap Dismiss Layer for Turntable Size Popover -->
    <div
      v-if="openSizePopoverId === 'turntable'"
      class="absolute inset-0 z-40"
      @click.stop="openSizePopoverId = null"
      @pointerdown.stop="openSizePopoverId = null"
    />

    <!-- ═══════════════════════════════════════════════════════════════════════
         707 INGREDIENTS & ALLERGENS BOTTOM SHEET (Solid #F2F2F2 Design Token)
         ═══════════════════════════════════════════════════════════════════════ -->
    <Transition name="sheet-slide">
      <div
        v-if="ingredientsItem && (showIngredients || showAllergens)"
        class="absolute inset-0 z-[60] flex flex-col justify-end overflow-hidden"
        @click.stop="ingredientsItem = null"
        @pointerdown.stop
      >
        <!-- Frosted Dark Backdrop (Instant GPU Blur — Never Translated) -->
        <div class="sheet-backdrop absolute inset-0 bg-black/45" />

        <!-- Bottom Sheet Card (Solid #F2F2F2 Only) -->
        <div
          class="sheet-card relative z-10 w-full max-h-[85%] bg-[#f2f2f2] border-t border-black/10 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] flex flex-col overflow-hidden text-left"
          @click.stop
        >
          <!-- Exact 707 Form Modal Header (Solid #F2F2F2, No Divider Line) -->
          <div class="shrink-0 bg-[#f2f2f2] select-none">
            <div class="px-[20px] pt-[24px] pb-[10px] flex items-center justify-between">
              <span class="font-707 font-medium text-[14px] leading-tight text-black tracking-normal uppercase">
                {{ ingredientsAllergensLabel }}
              </span>
              <button
                type="button"
                @click.stop="ingredientsItem = null"
                class="font-707 text-[12px] font-medium uppercase tracking-wider text-black hover:text-neutral-500 transition-colors cursor-pointer border-none bg-transparent p-0 m-0"
              >
                CLOSE
              </button>
            </div>
          </div>

          <!-- Scrollable Content Body (Solid #F2F2F2 Only) -->
          <div class="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar px-[20px] pt-[18px] pb-[32px] bg-[#f2f2f2] flex flex-col gap-[20px] text-left">
            <!-- Dish Name Context -->
            <div class="flex flex-col items-start text-left">
              <h4 class="font-707 font-medium text-[16px] leading-[22px] uppercase tracking-tight text-black">
                {{ ingredientsItem.name }}
              </h4>
            </div>

            <!-- 1. Allergens Callout (High Visibility at Top) -->
            <div v-if="showAllergens" class="flex flex-col items-start text-left">
              <span class="font-707 font-medium text-[10px] leading-[14px] uppercase tracking-[0.08em] text-[#737373] mb-[8px]">
                ALLERGENS
              </span>
              <div
                v-if="getDisplayAllergens(ingredientsItem).length > 0"
                class="flex flex-wrap gap-[6px]"
              >
                <span
                  v-for="(allergen, aIdx) in getDisplayAllergens(ingredientsItem)"
                  :key="`al-${aIdx}`"
                  class="inline-flex items-center gap-[5px] px-[10px] py-[5px] rounded-none border border-black/20 font-707 font-medium text-[11.5px] leading-none text-black uppercase tracking-[0.03em]"
                >
                  <span class="size-[4.5px] rounded-full bg-[#9b0707] shrink-0" />
                  <span>{{ allergen }}</span>
                </span>
              </div>
              <p v-else class="font-707 font-normal text-[12.5px] leading-[18px] text-[#737373]">
                No major allergens listed. Please check with counter staff for dietary needs.
              </p>
            </div>

            <!-- 2. Full Ingredients List -->
            <div v-if="showIngredients" class="flex flex-col items-start text-left">
              <span class="font-707 font-medium text-[10px] leading-[14px] uppercase tracking-[0.08em] text-[#737373] mb-[8px]">
                INGREDIENTS
              </span>
              <p
                v-if="ingredientsItem.ingredients && ingredientsItem.ingredients.length > 0"
                class="font-707 font-normal text-[13px] leading-[20px] text-[#262626] text-left"
              >
                {{ ingredientsItem.ingredients.join(', ') }}.
              </p>
              <p v-else class="font-707 font-normal text-[12.5px] leading-[18px] text-[#737373]">
                Freshly prepared daily. Ask our team at the counter for full ingredient details.
              </p>
            </div>

            <!-- 3. Care / Storage Note -->
            <div v-if="ingredientsItem.careNote" class="flex flex-col items-start text-left">
              <span class="font-707 font-medium text-[10px] leading-[14px] uppercase tracking-[0.08em] text-[#737373] mb-[6px]">
                SERVING &amp; STORAGE
              </span>
              <p class="font-707 font-normal text-[12.5px] leading-[19px] text-[#404040] text-left">
                {{ ingredientsItem.careNote }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- ═══════════════════════════════════════════════════════════════════════
         TURNTABLE QUICK-ADD QUANTITY MODAL (Solid #F2F2F2, Instant Blur, Full CTA)
         ═══════════════════════════════════════════════════════════════════════ -->
    <Transition name="sheet-slide">
      <div
        v-if="wishlistEnabled && turntableQtyModalOpen && activeItem"
        class="absolute inset-0 z-[60] flex flex-col justify-end overflow-hidden"
        @click.stop="turntableQtyModalOpen = false"
        @pointerdown.stop
      >
        <!-- Instant GPU Frosted Dark Backdrop -->
        <div class="sheet-backdrop absolute inset-0 bg-black/45" />

        <!-- Bottom Sheet Card (Solid #F2F2F2 Only, No Header Divider Line) -->
        <div
          class="sheet-card relative z-10 w-full bg-[#f2f2f2] border-t border-black/10 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] flex flex-col overflow-hidden text-left"
          @click.stop
        >
          <!-- Modal Header (No Divider Line) -->
          <div class="shrink-0 bg-[#f2f2f2] px-[20px] pt-[24px] pb-[10px] flex items-center justify-between select-none">
            <span class="font-707 font-medium text-[14px] leading-tight text-black tracking-normal uppercase">
              QUANTITY
            </span>
            <button
              type="button"
              @click.stop="turntableQtyModalOpen = false"
              class="font-707 text-[12px] font-medium uppercase tracking-wider text-black hover:text-neutral-500 transition-colors cursor-pointer border-none bg-transparent p-0 m-0"
            >
              CLOSE
            </button>
          </div>

          <!-- Hero Borderless Quantity Stepper (Top) + Compact Dish Details (Underneath) -->
          <div class="px-[20px] pt-[8px] pb-[24px] flex flex-col gap-[20px] bg-[#f2f2f2]">
            <!-- Hero Borderless Thumb-Friendly Stepper (72px tall, 84px tap targets) -->
            <div class="w-full h-[72px] bg-transparent flex items-stretch select-none">
              <button
                type="button"
                :disabled="activeSelectionQty > 0 ? turntableDraftQty <= 0 : turntableDraftQty <= 1"
                @click.stop="decrementTurntableDraftQty()"
                class="w-[84px] h-full rounded-none bg-transparent hover:bg-black/[0.05] active:bg-black/[0.09] text-black flex items-center justify-center cursor-pointer transition-colors border-0 disabled:opacity-25 disabled:cursor-not-allowed"
                aria-label="Decrease quantity"
              >
                <Minus class="size-[22px] stroke-[2]" />
              </button>
              <span
                class="flex-1 h-full flex items-center justify-center font-707 font-medium text-[32px] leading-none tabular-nums"
                :class="turntableDraftQty > 0 ? 'text-[#0D72CB]' : 'text-[#737373]'"
              >
                {{ turntableDraftQty }}
              </span>
              <button
                type="button"
                :disabled="turntableDraftQty >= activeMaxAllowedQty"
                @click.stop="incrementTurntableDraftQty()"
                class="w-[84px] h-full rounded-none bg-transparent hover:bg-black/[0.05] active:bg-black/[0.09] text-black flex items-center justify-center cursor-pointer transition-colors border-0 disabled:opacity-25 disabled:cursor-not-allowed"
                aria-label="Increase quantity"
              >
                <Plus class="size-[22px] stroke-[2]" />
              </button>
            </div>

            <!-- Quiet Quantity Limit Notice (Only Shown When Cap Applies) -->
            <p
              v-if="effectiveLimitSummary"
              class="font-707 font-normal text-[11px] leading-[14px] text-[#737373] text-center -mt-[10px]"
            >
              {{ effectiveLimitSummary }}
            </p>

            <!-- Quiet Compact Summary Row Underneath Stepper -->
            <div class="flex items-baseline justify-between gap-[16px] pt-[12px] border-t border-black/10">
              <div class="flex flex-col items-start text-left min-w-0">
                <h4 class="font-707 font-medium text-[13px] leading-[18px] uppercase tracking-tight text-black line-clamp-1">
                  {{ activeItem.name }}
                </h4>
                <span class="font-707 font-normal text-[11px] leading-[15px] uppercase tracking-[0.04em] text-[#737373] mt-[2px]">
                  {{ activeSizeButtonLabel }}
                </span>
              </div>
              <span
                v-if="showPrice && activeDisplayPrice"
                class="shrink-0 font-707 font-normal text-[13px] leading-[18px] text-[#262626] tabular-nums whitespace-nowrap"
              >
                {{ formatLineSubtotal(activeDisplayPrice, Math.max(1, turntableDraftQty)) }}
              </span>
            </div>
          </div>

          <!-- Full-Width 707 Primary Action CTA -->
          <button
            type="button"
            @click.stop="commitTurntableQtyModal()"
            class="w-full h-[60px] rounded-none font-707 font-medium text-[14px] uppercase tracking-[0.06em] flex items-center justify-center cursor-pointer transition-colors border-0"
            :class="activeSelectionQty > 0 && turntableDraftQty === 0
              ? 'bg-[#9b0707] hover:bg-[#7f0606] text-white'
              : 'bg-black hover:bg-[#1f1f1f] text-white'"
          >
            <template v-if="activeSelectionQty > 0 && turntableDraftQty === 0">REMOVE ITEM</template>
            <template v-else-if="activeSelectionQty > 0 && turntableDraftQty === activeSelectionQty">DONE</template>
            <template v-else-if="activeSelectionQty > 0">UPDATE WISHLIST</template>
            <template v-else>ADD TO WISHLIST</template>
          </button>
        </div>
      </div>
    </Transition>

    <!-- ═══════════════════════════════════════════════════════════════════════
         MY WISHLIST REVIEW SHEET (Solid #F2F2F2, Inline Qty Tweaks + CONTINUE)
         ═══════════════════════════════════════════════════════════════════════ -->
    <Transition name="sheet-slide">
      <div
        v-if="wishlistSheetOpen"
        class="absolute inset-0 z-[60] flex flex-col justify-end overflow-hidden"
        @click.stop="wishlistSheetOpen = false"
        @pointerdown.stop
      >
        <!-- Instant GPU Frosted Dark Backdrop -->
        <div class="sheet-backdrop absolute inset-0 bg-black/45" />

        <!-- Bottom Sheet Card (Solid #F2F2F2 Only, No Header Divider Line) -->
        <div
          class="sheet-card relative z-10 w-full max-h-[85%] bg-[#f2f2f2] border-t border-black/10 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] flex flex-col overflow-hidden text-left"
          @click.stop
        >
          <!-- Modal Header (No Divider Line) -->
          <div class="shrink-0 bg-[#f2f2f2] px-[20px] pt-[24px] pb-[10px] flex items-center justify-between select-none">
            <span class="font-707 font-medium text-[14px] leading-tight text-black tracking-normal uppercase">
              MY WISHLIST ({{ totalWishlistCount }})
            </span>
            <button
              type="button"
              @click.stop="wishlistSheetOpen = false"
              class="font-707 text-[12px] font-medium uppercase tracking-wider text-black hover:text-neutral-500 transition-colors cursor-pointer border-none bg-transparent p-0 m-0"
            >
              CLOSE
            </button>
          </div>

          <!-- Wishlist Items Manifest -->
          <div class="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar px-[20px] pt-[10px] pb-[20px] bg-[#f2f2f2] flex flex-col divide-y divide-black/10">
            <div
              v-for="entry in wishlistEntries"
              :key="entry.key"
              class="py-[14px] flex items-center gap-[12px]"
            >
              <img
                v-if="entry.imageUrl"
                :src="entry.imageUrl"
                :alt="entry.itemName"
                class="size-[52px] aspect-square object-contain shrink-0"
              />
              <div class="flex-1 min-w-0 flex flex-col items-start text-left">
                <span class="font-707 font-medium text-[13px] leading-[17px] uppercase tracking-tight text-black line-clamp-1">
                  {{ entry.itemName }}
                </span>
                <span class="font-707 font-normal text-[11px] leading-[15px] uppercase text-[#737373] mt-[2px]">
                  {{ entry.variantLabel }}
                </span>
                <span
                  v-if="showPrice && entry.price"
                  class="font-707 font-normal text-[12px] leading-[16px] text-[#262626] tabular-nums mt-[4px]"
                >
                  {{ formatLineSubtotal(entry.price, entry.qty) }}
                </span>
              </div>

              <!-- Compact Borderless Thumb-Friendly Inline Stepper -->
              <div class="shrink-0 h-[40px] w-[112px] bg-transparent flex items-stretch select-none">
                <button
                  type="button"
                  @click.stop="adjustWishlistEntryQty(entry, -1)"
                  class="w-[38px] h-full rounded-none bg-transparent hover:bg-black/[0.05] active:bg-black/[0.09] text-black flex items-center justify-center cursor-pointer transition-colors border-0"
                  aria-label="Decrease quantity"
                >
                  <Minus class="size-[14px] stroke-[2]" />
                </button>
                <span class="flex-1 h-full flex items-center justify-center font-707 font-medium text-[14px] leading-none text-[#0D72CB] tabular-nums">
                  {{ entry.qty }}
                </span>
                <button
                  type="button"
                  :disabled="entry.qty >= getMaxAllowedFor(entry.itemId, entry.variantId)"
                  @click.stop="adjustWishlistEntryQty(entry, 1)"
                  class="w-[38px] h-full rounded-none bg-transparent hover:bg-black/[0.05] active:bg-black/[0.09] text-black flex items-center justify-center cursor-pointer transition-colors border-0 disabled:opacity-25 disabled:cursor-not-allowed"
                  aria-label="Increase quantity"
                >
                  <Plus class="size-[14px] stroke-[2]" />
                </button>
              </div>
            </div>
          </div>

          <!-- Estimated Total + Full-Width Continue CTA -->
          <div class="shrink-0 bg-[#f2f2f2] border-t border-black/10">
            <div
              v-if="showPrice && wishlistEstimatedTotalDisplay"
              class="px-[20px] py-[12px] flex items-center justify-between"
            >
              <span class="font-707 font-medium text-[10.5px] uppercase tracking-[0.08em] text-[#737373]">
                ESTIMATED TOTAL
              </span>
              <span class="font-707 font-medium text-[14.5px] text-black tabular-nums">
                {{ wishlistEstimatedTotalDisplay }}
              </span>
            </div>
            <button
              type="button"
              @click.stop="handleContinueFromWishlist()"
              class="w-full h-[60px] rounded-none bg-black hover:bg-[#1f1f1f] text-white font-707 font-medium text-[14px] uppercase tracking-[0.06em] flex items-center justify-center cursor-pointer transition-colors border-0"
            >
              {{ ctaContinueLabel }} ({{ totalWishlistCount }})
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { Check, ChevronDown, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-vue-next';
import type { MenuCatalogItem, MenuCatalogProps, MenuCatalogVariant } from '../../../types/editor.ts';
import { createDefaultMenuCatalogProps } from '../../../utils/menuCatalogDefaults.ts';

const props = defineProps<{
  widgetProps?: Partial<MenuCatalogProps>;
  isSelected?: boolean;
  projectId?: string;
  isLive?: boolean;
  focusedItemId?: string | null;
  initialWishlist?: MenuCatalogWishlistEntry[];
  overlayActionLabel?: string;
  hideWishlistTrigger?: boolean;
}>();

export interface MenuCatalogWishlistEntry {
  key: string;
  itemId: string;
  itemName: string;
  imageUrl?: string;
  variantId: string | null;
  variantLabel: string;
  price: string;
  qty: number;
}

const emit = defineEmits<{
  (
    e: 'selection-change',
    payload: {
      count: number;
      itemIds: string[];
      activeQty: number;
      activeMaxQty: number;
      activeSoldOut: boolean;
      hasOpenModal: boolean;
      entries: MenuCatalogWishlistEntry[];
    }
  ): void;
  (e: 'continue', payload: { count: number; entries: MenuCatalogWishlistEntry[] }): void;
}>();

// ── Live Server Availability & Quantity Limit Overrides (Real-Time Sync from Campaign Hub) ──
const liveItemsSoldOut = ref<Record<string, boolean>>({});
const liveVariantsSoldOut = ref<Record<string, boolean>>({});
const liveMaxTotalPerGuest = ref<number | null>(null);
const liveMaxPerItem = ref<number | null>(null);
let availabilityPollTimer: ReturnType<typeof setInterval> | null = null;

async function fetchLiveAvailability() {
  if (!props.isLive || !props.projectId) return;
  try {
    const res = await fetch(`/api/menu-availability/${encodeURIComponent(props.projectId)}`, {
      cache: 'no-store'
    });
    if (!res.ok) return;
    const data = await res.json();
    liveItemsSoldOut.value = { ...(data.items || {}) };
    liveVariantsSoldOut.value = { ...(data.variants || {}) };
    liveMaxTotalPerGuest.value =
      typeof data.maxTotalPerGuest === 'number' && data.maxTotalPerGuest > 0 ? data.maxTotalPerGuest : null;
    liveMaxPerItem.value =
      typeof data.maxPerItem === 'number' && data.maxPerItem > 0 ? data.maxPerItem : null;
  } catch {
    // Keep last known state silently on transient network drops
  }
}

function handleVisibilityChange() {
  if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
    fetchLiveAvailability();
  }
}

onMounted(() => {
  if (props.isLive && props.projectId) {
    fetchLiveAvailability();
    availabilityPollTimer = setInterval(fetchLiveAvailability, 8000);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }
  }
});

onUnmounted(() => {
  if (availabilityPollTimer) {
    clearInterval(availabilityPollTimer);
    availabilityPollTimer = null;
  }
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  }
});

watch(
  () => [props.isLive, props.projectId] as const,
  ([live, pid]) => {
    if (availabilityPollTimer) {
      clearInterval(availabilityPollTimer);
      availabilityPollTimer = null;
    }
    if (live && pid) {
      fetchLiveAvailability();
      availabilityPollTimer = setInterval(fetchLiveAvailability, 8000);
    } else {
      liveItemsSoldOut.value = {};
      liveVariantsSoldOut.value = {};
    }
  }
);

const defaults = createDefaultMenuCatalogProps();

const layoutMode = computed<'turntable' | 'grid'>(() =>
  props.widgetProps?.layoutMode === 'grid' ? 'grid' : 'turntable'
);

const motionPreset = computed<'spin' | 'tilt'>(() =>
  props.widgetProps?.motionPreset === 'tilt' ? 'tilt' : 'spin'
);

const gridColumns = computed<1 | 2 | 3>(() => {
  const c = props.widgetProps?.gridColumns;
  if (c === 1 || c === 2) return c;
  return 3;
});

const surfaceTint = computed<'white' | 'stone' | 'fog'>(() => {
  const t = props.widgetProps?.surfaceTint;
  if (t === 'stone' || t === 'fog') return t;
  return 'white';
});

const displayTitle = computed(() =>
  props.widgetProps?.title !== undefined ? props.widgetProps.title : defaults.title
);
const displaySubtitle = computed(() =>
  props.widgetProps?.subtitle !== undefined ? props.widgetProps.subtitle : defaults.subtitle
);
const titleTypographyClass = computed(() => {
  const style = props.widgetProps?.titleTypographyStyle || 'heading-3';
  if (style === 'heading-1') return 'text-[28px] leading-[34px]';
  if (style === 'heading-2') return 'text-[22px] leading-[28px]';
  return 'text-[18px] leading-[24px]';
});

// Strictly OFF by default (switchable via inspector)
const showCategories = computed(() => props.widgetProps?.showCategories === true);
const showPrice = computed(() => props.widgetProps?.showPrice !== false);
const showMeta = computed(() => props.widgetProps?.showMeta !== false);
const showNutrition = computed(() => props.widgetProps?.showNutrition !== false);
const showCalories = computed(() =>
  props.widgetProps?.showCalories !== undefined
    ? props.widgetProps.showCalories !== false
    : showNutrition.value
);
const showIngredients = computed(() => props.widgetProps?.showIngredients === true);
const showAllergens = computed(() => props.widgetProps?.showAllergens === true);
const ingredientsAllergensLabel = computed(() => {
  if (showIngredients.value && showAllergens.value) return 'Ingredients & Allergens';
  if (showIngredients.value) return 'Ingredients';
  if (showAllergens.value) return 'Allergens';
  return '';
});
const wishlistEnabled = computed(() => props.widgetProps?.wishlistEnabled === true);
const hasStickyCta = computed(() =>
  props.widgetProps?.isCtaEnabled !== false &&
  props.widgetProps?.showButton !== false &&
  props.widgetProps?.showStickyButton !== false
);
const soldOutPlacement = computed<'keep' | 'bottom'>(() =>
  props.widgetProps?.soldOutPlacement === 'bottom' ? 'bottom' : 'keep'
);

const allItems = computed<MenuCatalogItem[]>(() => {
  const list = props.widgetProps?.items;
  const base = Array.isArray(list) && list.length > 0 ? list : defaults.items;
  if (!props.isLive) return base;

  const itemOverrides = liveItemsSoldOut.value;
  const variantOverrides = liveVariantsSoldOut.value;
  const hasOverrides = Object.keys(itemOverrides).length > 0 || Object.keys(variantOverrides).length > 0;
  if (!hasOverrides) return base;

  return base.map((item) => {
    const itemSoldOut = item.id in itemOverrides ? Boolean(itemOverrides[item.id]) : Boolean(item.soldOut);
    const nextVariants = Array.isArray(item.variants)
      ? item.variants.map((v) => {
          const vKey = `${item.id}::${v.id}`;
          const vSoldOut = vKey in variantOverrides ? Boolean(variantOverrides[vKey]) : Boolean(v.soldOut);
          return { ...v, soldOut: itemSoldOut || vSoldOut };
        })
      : item.variants;
    return {
      ...item,
      soldOut: itemSoldOut,
      variants: nextVariants
    };
  });
});

const categoryTabs = computed<string[]>(() => {
  const defined = Array.isArray(props.widgetProps?.categories) && props.widgetProps!.categories!.length > 0
    ? props.widgetProps!.categories!
    : Array.from(new Set(allItems.value.map(i => i.category).filter(Boolean)));
  const unique = Array.from(new Set(defined.map(c => c.trim()).filter(Boolean)));
  return unique.length > 1 ? ['All', ...unique] : unique;
});

const activeCategory = ref<string>('All');

watch(categoryTabs, (tabs) => {
  if (!tabs.includes(activeCategory.value)) {
    activeCategory.value = tabs[0] || 'All';
  }
}, { immediate: true });

function isItemUnavailable(item: MenuCatalogItem): boolean {
  if (item.soldOut) return true;
  if (Array.isArray(item.variants) && item.variants.length > 0) {
    return item.variants.every(v => v.soldOut);
  }
  return false;
}

const visibleItems = computed<MenuCatalogItem[]>(() => {
  let filtered = allItems.value;
  if (showCategories.value && activeCategory.value && activeCategory.value !== 'All') {
    filtered = filtered.filter(item => item.category === activeCategory.value);
  }
  if (soldOutPlacement.value === 'bottom') {
    return [
      ...filtered.filter(item => !isItemUnavailable(item)),
      ...filtered.filter(item => isItemUnavailable(item))
    ];
  }
  return filtered;
});

const activeIndex = ref(0);

watch(visibleItems, (list) => {
  if (activeIndex.value >= list.length) {
    activeIndex.value = Math.max(0, list.length - 1);
  }
});

watch(
  () => props.focusedItemId,
  (targetId) => {
    if (!targetId) return;
    const foundIdx = visibleItems.value.findIndex((i) => i.id === targetId);
    if (foundIdx >= 0) {
      activeIndex.value = foundIdx;
    }
  },
  { immediate: true }
);

const activeItem = computed<MenuCatalogItem | null>(() =>
  visibleItems.value[activeIndex.value] || visibleItems.value[0] || null
);

// ── Variant Selection per Item (e.g. S / M / L) ────────────────────────────
const selectedVariantByItem = ref<Record<string, string>>({});

function selectVariant(itemId: string, variantId: string) {
  selectedVariantByItem.value = {
    ...selectedVariantByItem.value,
    [itemId]: variantId
  };
}

function getSelectedVariantFor(item: MenuCatalogItem): MenuCatalogVariant | null {
  if (!Array.isArray(item.variants) || item.variants.length === 0) return null;
  const chosenId = selectedVariantByItem.value[item.id];
  return item.variants.find(v => v.id === chosenId) || item.variants[0];
}

function getVariantShortCode(v: MenuCatalogVariant): string {
  if (v.shortLabel) return v.shortLabel;
  const clean = (v.label || '').trim();
  if (!clean) return 'R';
  if (clean.length <= 3) return clean.toUpperCase();
  return clean[0].toUpperCase();
}

function formatCompactServing(raw: string): string {
  const s = (raw || '').trim();
  if (!s) return '';
  return s.replace(/\s*servings?/i, ' srv');
}

function formatDisplayPrice(raw?: string): string {
  const s = (raw || '').trim();
  if (!s) return '';
  if (/^rp\.?\s*/i.test(s)) {
    return `IDR ${s.replace(/^rp\.?\s*/i, '').trim()}`;
  }
  const kMatch = s.match(/^(\d+(?:[.,]\d+)?)\s*k$/i);
  if (kMatch) {
    const num = Number(kMatch[1].replace(',', '.'));
    if (Number.isFinite(num)) {
      return `IDR ${Math.round(num * 1000).toLocaleString('id-ID')}`;
    }
  }
  if (/^\d[\d.,]*$/.test(s)) {
    return `IDR ${s}`;
  }
  return s;
}

function inferCaloriesFromMeta(meta?: string): string {
  if (!meta) return '';
  const match = meta.match(/(\d+\s*(?:k?cal))/i);
  return match ? match[1].toLowerCase() : '';
}

const activeItemVariants = computed<MenuCatalogVariant[]>(() => {
  const item = activeItem.value;
  return item && Array.isArray(item.variants) ? item.variants : [];
});

const activeVariant = computed<MenuCatalogVariant | null>(() =>
  activeItem.value ? getSelectedVariantFor(activeItem.value) : null
);

const isActiveSelectionSoldOut = computed(() => {
  if (!activeItem.value) return false;
  if (activeItem.value.soldOut) return true;
  if (activeVariant.value?.soldOut) return true;
  return false;
});

const activeDisplayPrice = computed(() => {
  if (activeVariant.value?.price) return activeVariant.value.price;
  return activeItem.value?.price || '';
});

const activeDisplaySize = computed(() => {
  if (activeVariant.value?.size) return activeVariant.value.size;
  if (activeItem.value?.sizeLabel) return activeItem.value.sizeLabel;
  return '10 oz';
});

function getSizeButtonLabel(item: MenuCatalogItem): string {
  const v = getSelectedVariantFor(item);
  if (v) {
    return v.size ? `${v.label} · ${v.size}` : v.label;
  }
  return item.sizeLabel || '10 OZ';
}

const activeSizeButtonLabel = computed(() =>
  activeItem.value ? getSizeButtonLabel(activeItem.value) : '10 OZ'
);

const activeDisplayServings = computed(() => {
  if (activeVariant.value?.servings) return activeVariant.value.servings;
  if (activeItem.value?.servings) return activeItem.value.servings;
  return '1 serving';
});

const activeDisplayCalories = computed(() => {
  if (activeVariant.value?.calories) return activeVariant.value.calories;
  if (activeItem.value?.calories) return activeItem.value.calories;
  return inferCaloriesFromMeta(activeItem.value?.meta);
});

function getGridDisplayPrice(item: MenuCatalogItem): string {
  if (Array.isArray(item.variants) && item.variants.length > 0) {
    return formatDisplayPrice(item.variants[0].price);
  }
  return formatDisplayPrice(item.price || '');
}

function getDetailDisplayPrice(item: MenuCatalogItem): string {
  const v = getSelectedVariantFor(item);
  if (v) return v.price;
  return item.price || '';
}

function getDetailServings(item: MenuCatalogItem): string {
  const v = getSelectedVariantFor(item);
  return v?.servings || item.servings || '1 serving';
}

function getDetailCalories(item: MenuCatalogItem): string {
  const v = getSelectedVariantFor(item);
  return v?.calories || item.calories || inferCaloriesFromMeta(item.meta);
}

function selectCategory(cat: string) {
  activeCategory.value = cat;
  activeIndex.value = 0;
}

function goToIndex(idx: number) {
  const max = visibleItems.value.length - 1;
  if (max < 0) return;
  activeIndex.value = Math.max(0, Math.min(max, idx));
}

// ── Orbital Pointer Swipe Physics & Adaptive Stage Sizing ──────────────────
const stageRef = ref<HTMLElement | null>(null);
const stageBoxWidth = ref(393);
const stageBoxHeight = ref(304);
let stageResizeObserver: ResizeObserver | null = null;

function syncStageDimensions() {
  const el = stageRef.value;
  if (!el) return;
  if (el.clientWidth > 0) stageBoxWidth.value = el.clientWidth;
  if (el.clientHeight > 0) stageBoxHeight.value = el.clientHeight;
}

watch(stageRef, (el) => {
  if (stageResizeObserver) {
    stageResizeObserver.disconnect();
    stageResizeObserver = null;
  }
  if (el) {
    syncStageDimensions();
    if (typeof ResizeObserver !== 'undefined') {
      stageResizeObserver = new ResizeObserver(() => syncStageDimensions());
      stageResizeObserver.observe(el);
    }
  }
});

onUnmounted(() => {
  if (stageResizeObserver) {
    stageResizeObserver.disconnect();
    stageResizeObserver = null;
  }
});

const adaptiveImageSize = computed(() => {
  const availW = stageBoxWidth.value - 24;
  const availH = stageBoxHeight.value - 24;
  return Math.max(204, Math.min(340, Math.floor(Math.min(availW, availH))));
});
const isDragging = ref(false);
const dragOffsetX = ref(0);
let pointerStartX = 0;
let pointerStartY = 0;
let pointerStartTime = 0;
let didDragHorizontally = false;
let activePointerId: number | null = null;

function onStagePointerDown(e: PointerEvent) {
  if (visibleItems.value.length <= 1) return;
  activePointerId = e.pointerId;
  pointerStartX = e.clientX;
  pointerStartY = e.clientY;
  pointerStartTime = performance.now();
  dragOffsetX.value = 0;
  didDragHorizontally = false;
  isDragging.value = true;
  try {
    (e.currentTarget as HTMLElement)?.setPointerCapture(e.pointerId);
  } catch {
    // ignore synthetic events
  }
}

function onStagePointerMove(e: PointerEvent) {
  if (!isDragging.value || activePointerId !== e.pointerId) return;
  const dx = e.clientX - pointerStartX;
  const dy = e.clientY - pointerStartY;

  if (!didDragHorizontally && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
    didDragHorizontally = true;
  }

  if (didDragHorizontally) {
    e.stopPropagation();
    const atStart = activeIndex.value === 0 && dx > 0;
    const atEnd = activeIndex.value === visibleItems.value.length - 1 && dx < 0;
    dragOffsetX.value = (atStart || atEnd) ? dx * 0.34 : dx;
  }
}

function onStagePointerUp(e: PointerEvent) {
  if (!isDragging.value || activePointerId !== e.pointerId) return;
  isDragging.value = false;
  activePointerId = null;

  const dx = dragOffsetX.value;
  const elapsed = Math.max(16, performance.now() - pointerStartTime);
  const velocity = dx / elapsed;

  if (didDragHorizontally) {
    e.stopPropagation();
    const threshold = 42;
    if ((dx < -threshold || velocity < -0.35) && activeIndex.value < visibleItems.value.length - 1) {
      activeIndex.value += 1;
    } else if ((dx > threshold || velocity > 0.35) && activeIndex.value > 0) {
      activeIndex.value -= 1;
    }
  }

  dragOffsetX.value = 0;
  setTimeout(() => {
    didDragHorizontally = false;
  }, 40);
}

function onStageClick(e: MouseEvent) {
  if (didDragHorizontally) {
    e.stopPropagation();
  }
}

function handleDishTap(idx: number) {
  if (didDragHorizontally) return;
  if (idx !== activeIndex.value) {
    goToIndex(idx);
  }
}

function getOrbitalItemStyle(idx: number) {
  const stageWidth = stageBoxWidth.value || 360;
  const dragProgress = dragOffsetX.value / (stageWidth * 0.56);
  const activeFloat = activeIndex.value - dragProgress;
  const offset = idx - activeFloat;
  const absOffset = Math.abs(offset);

  const imgSize = adaptiveImageSize.value;
  const tx = offset * (imgSize + 18);
  const ty = Math.pow(absOffset, 1.55) * 42;
  const rotDeg = offset * (motionPreset.value === 'tilt' ? 14 : 48);
  const scale = Math.max(0.62, 1 - absOffset * 0.28);
  const opacity = absOffset > 1.65 ? 0 : Math.max(0, 1 - absOffset * 0.72);
  const zIndex = Math.max(1, 20 - Math.round(absOffset * 10));

  return {
    width: `${imgSize}px`,
    height: `${imgSize}px`,
    transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0px) rotate(${rotDeg.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
    opacity: opacity.toFixed(3),
    zIndex
  };
}

// ── Grid Detail Sheet, Size Popover, Ingredients, Turntable Qty & Wishlist Sheet ──
const detailItem = ref<MenuCatalogItem | null>(null);
const openSizePopoverId = ref<'turntable' | 'sheet' | null>(null);
const ingredientsItem = ref<MenuCatalogItem | null>(null);
const turntableQtyModalOpen = ref<boolean>(false);
const turntableDraftQty = ref<number>(1);
const wishlistSheetOpen = ref<boolean>(false);
const wishlistQuantities = ref<Record<string, number>>({});
const sheetDraftQty = ref<number>(1);

const ctaContinueLabel = computed(() =>
  String(
    props.overlayActionLabel ||
    props.widgetProps?.buttonLabel ||
    (props.widgetProps as any)?.label ||
    (props.widgetProps as any)?.buttonText ||
    (props.widgetProps as any)?.ctaLabel ||
    'CONTINUE'
  ).toUpperCase()
);

// ── Effective Live Quantity Caps (Campaign Hub live override > Studio default) ──
const effectiveMaxTotalPerGuest = computed<number | null>(() => {
  if (liveMaxTotalPerGuest.value && liveMaxTotalPerGuest.value > 0) return liveMaxTotalPerGuest.value;
  const n = Number(props.widgetProps?.maxTotalPerGuest);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
});

const effectiveMaxPerItem = computed<number | null>(() => {
  if (liveMaxPerItem.value && liveMaxPerItem.value > 0) return liveMaxPerItem.value;
  const n = Number(props.widgetProps?.maxPerItem);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
});

const effectiveLimitSummary = computed<string>(() => {
  const parts: string[] = [];
  if (effectiveMaxTotalPerGuest.value) parts.push(`Max ${effectiveMaxTotalPerGuest.value} per guest`);
  if (effectiveMaxPerItem.value) parts.push(`Max ${effectiveMaxPerItem.value} per item`);
  return parts.join(' · ');
});

function getMaxAllowedFor(itemId: string, variantId?: string | null): number {
  let limit = 99;
  const currentForThisKey = getVariantWishlistQty(itemId, variantId);
  if (effectiveMaxTotalPerGuest.value) {
    const othersTotal = Math.max(0, totalWishlistCount.value - currentForThisKey);
    limit = Math.min(limit, Math.max(currentForThisKey, effectiveMaxTotalPerGuest.value - othersTotal));
  }
  if (effectiveMaxPerItem.value) {
    const othersSameItem = Math.max(0, getItemTotalQty(itemId) - currentForThisKey);
    limit = Math.min(limit, Math.max(currentForThisKey, effectiveMaxPerItem.value - othersSameItem));
  }
  return Math.max(0, limit);
}

const activeMaxAllowedQty = computed<number>(() => {
  if (!activeItem.value) return 99;
  return getMaxAllowedFor(activeItem.value.id, activeVariant.value?.id || null);
});

const detailMaxAllowedQty = computed<number>(() => {
  if (!detailItem.value) return 99;
  const v = getSelectedVariantFor(detailItem.value);
  return getMaxAllowedFor(detailItem.value.id, v?.id || null);
});

function parseIdrNumericPrice(raw?: string): number | null {
  if (!raw) return null;
  const s = raw.trim();
  const kMatch = s.match(/(\d+(?:[.,]\d+)?)\s*k\b/i);
  if (kMatch) {
    const num = Number(kMatch[1].replace(',', '.'));
    return Number.isFinite(num) ? Math.round(num * 1000) : null;
  }
  const cleaned = s.replace(/[^0-9]/g, '');
  if (!cleaned) return null;
  const val = Number(cleaned);
  return Number.isFinite(val) && val > 0 ? val : null;
}

function formatLineSubtotal(rawPrice: string, qty: number): string {
  const unit = parseIdrNumericPrice(rawPrice);
  if (unit !== null && qty >= 1) {
    return `IDR ${(unit * qty).toLocaleString('id-ID')}`;
  }
  return formatDisplayPrice(rawPrice);
}

const hasAnyOpenModal = computed(() =>
  Boolean(detailItem.value || ingredientsItem.value || turntableQtyModalOpen.value || wishlistSheetOpen.value)
);

function getWishlistKey(itemId: string, variantId?: string | null): string {
  return `${itemId}::${variantId || 'default'}`;
}

function getVariantWishlistQty(itemId: string, variantId?: string | null): number {
  return wishlistQuantities.value[getWishlistKey(itemId, variantId)] || 0;
}

function getItemTotalQty(itemId: string): number {
  const prefix = `${itemId}::`;
  let total = 0;
  for (const [k, qty] of Object.entries(wishlistQuantities.value)) {
    if (k.startsWith(prefix) && qty > 0) total += qty;
  }
  return total;
}

const totalWishlistCount = computed(() =>
  Object.values(wishlistQuantities.value).reduce((sum, q) => sum + (q > 0 ? q : 0), 0)
);

const selectedItemIds = computed<string[]>(() => {
  const set = new Set<string>();
  for (const [k, qty] of Object.entries(wishlistQuantities.value)) {
    if (qty > 0) {
      const itemId = k.split('::')[0];
      if (itemId) set.add(itemId);
    }
  }
  return Array.from(set);
});

const wishlistEntries = computed<MenuCatalogWishlistEntry[]>(() => {
  const entries: MenuCatalogWishlistEntry[] = [];
  for (const [key, qty] of Object.entries(wishlistQuantities.value)) {
    if (!qty || qty <= 0) continue;
    const [itemId, rawVarId] = key.split('::');
    const item = allItems.value.find(i => i.id === itemId);
    if (!item) continue;
    const variant = rawVarId && rawVarId !== 'default'
      ? (item.variants || []).find(v => v.id === rawVarId) || null
      : null;
    entries.push({
      key,
      itemId: item.id,
      itemName: item.name,
      imageUrl: item.imageUrl,
      variantId: variant?.id || null,
      variantLabel: variant
        ? (variant.size ? `${variant.label} · ${variant.size}` : variant.label)
        : (item.sizeLabel || '10 OZ'),
      price: formatDisplayPrice(variant?.price || item.price || ''),
      qty
    });
  }
  return entries;
});

const wishlistEstimatedTotalDisplay = computed<string>(() => {
  let total = 0;
  let hasAnyNumeric = false;
  for (const entry of wishlistEntries.value) {
    const unit = parseIdrNumericPrice(entry.price);
    if (unit !== null) {
      total += unit * entry.qty;
      hasAnyNumeric = true;
    }
  }
  return hasAnyNumeric ? `IDR ${total.toLocaleString('id-ID')}` : '';
});

const activeSelectionQty = computed<number>(() => {
  if (!activeItem.value) return 0;
  return getVariantWishlistQty(activeItem.value.id, activeVariant.value?.id || null);
});

const detailExistingQty = computed<number>(() => {
  if (!detailItem.value) return 0;
  const v = getSelectedVariantFor(detailItem.value);
  return getVariantWishlistQty(detailItem.value.id, v?.id || null);
});

function setWishlistQty(item: MenuCatalogItem, variantId: string | null, nextQty: number) {
  const maxAllowed = getMaxAllowedFor(item.id, variantId);
  const clamped = Math.max(0, Math.min(maxAllowed, Math.floor(nextQty)));
  const key = getWishlistKey(item.id, variantId);
  const nextMap = { ...wishlistQuantities.value };
  if (clamped <= 0) {
    delete nextMap[key];
  } else {
    nextMap[key] = clamped;
  }
  wishlistQuantities.value = nextMap;
  if (Object.keys(nextMap).length === 0) {
    wishlistSheetOpen.value = false;
  }
  emitSelectionChange();
}

function adjustWishlistEntryQty(entry: MenuCatalogWishlistEntry, delta: number) {
  const item = allItems.value.find(i => i.id === entry.itemId);
  if (!item) return;
  setWishlistQty(item, entry.variantId, entry.qty + delta);
}

function emitSelectionChange() {
  emit('selection-change', {
    count: totalWishlistCount.value,
    itemIds: selectedItemIds.value,
    activeQty: activeSelectionQty.value,
    activeMaxQty: activeMaxAllowedQty.value,
    activeSoldOut: isActiveSelectionSoldOut.value,
    hasOpenModal: hasAnyOpenModal.value,
    entries: wishlistEntries.value
  });
}

function hydrateFromInitialWishlist(entries?: MenuCatalogWishlistEntry[]) {
  if (!Array.isArray(entries)) return;
  const next: Record<string, number> = {};
  for (const e of entries) {
    if (e && e.itemId && Number(e.qty) > 0) {
      next[getWishlistKey(e.itemId, e.variantId)] = Math.min(99, Math.floor(Number(e.qty)));
    }
  }
  const prev = wishlistQuantities.value;
  const nextKeys = Object.keys(next);
  const prevKeys = Object.keys(prev);
  const same = nextKeys.length === prevKeys.length && nextKeys.every(k => prev[k] === next[k]);
  if (!same) {
    wishlistQuantities.value = next;
  }
}

watch(
  () => props.initialWishlist,
  (list) => {
    if (Array.isArray(list)) {
      hydrateFromInitialWishlist(list);
    }
  },
  { immediate: true }
);

function openTurntableQtyModal() {
  if (!wishlistEnabled.value || !activeItem.value || isActiveSelectionSoldOut.value) return;
  openSizePopoverId.value = null;
  const maxCap = activeMaxAllowedQty.value;
  turntableDraftQty.value = activeSelectionQty.value > 0
    ? activeSelectionQty.value
    : Math.min(1, Math.max(0, maxCap));
  turntableQtyModalOpen.value = true;
}

function incrementTurntableDraftQty() {
  turntableDraftQty.value = Math.min(activeMaxAllowedQty.value, turntableDraftQty.value + 1);
}

function decrementTurntableDraftQty() {
  const minQty = activeSelectionQty.value > 0 ? 0 : 1;
  turntableDraftQty.value = Math.max(minQty, turntableDraftQty.value - 1);
}

function commitTurntableQtyModal() {
  if (!activeItem.value || isActiveSelectionSoldOut.value) return;
  const vid = activeVariant.value?.id || null;
  setWishlistQty(activeItem.value, vid, turntableDraftQty.value);
  turntableQtyModalOpen.value = false;
}

function openWishlistSheet() {
  if (!wishlistEnabled.value || totalWishlistCount.value <= 0) return;
  openSizePopoverId.value = null;
  wishlistSheetOpen.value = true;
}

function handleContinueFromWishlist() {
  wishlistSheetOpen.value = false;
  emit('continue', {
    count: totalWishlistCount.value,
    entries: wishlistEntries.value
  });
}

function incrementActiveQty() {
  if (!activeItem.value || isActiveSelectionSoldOut.value) return;
  const vid = activeVariant.value?.id || null;
  setWishlistQty(activeItem.value, vid, activeSelectionQty.value + 1);
}

function decrementActiveQty() {
  if (!activeItem.value) return;
  const vid = activeVariant.value?.id || null;
  setWishlistQty(activeItem.value, vid, activeSelectionQty.value - 1);
}

defineExpose({
  openTurntableQtyModal,
  openWishlistSheet,
  incrementActiveQty,
  decrementActiveQty
});

watch([activeItem, activeVariant, isActiveSelectionSoldOut, hasAnyOpenModal], () => {
  emitSelectionChange();
});

onMounted(() => {
  emitSelectionChange();
});

watch(activeIndex, () => {
  openSizePopoverId.value = null;
});

watch(detailItem, (val) => {
  if (!val && openSizePopoverId.value === 'sheet') {
    openSizePopoverId.value = null;
  }
});

function isGridItemSelected(itemId: string): boolean {
  return getItemTotalQty(itemId) > 0;
}

function incrementSheetDraftQty() {
  sheetDraftQty.value = Math.min(detailMaxAllowedQty.value, sheetDraftQty.value + 1);
}

function decrementSheetDraftQty() {
  const minQty = detailExistingQty.value > 0 ? 0 : 1;
  sheetDraftQty.value = Math.max(minQty, sheetDraftQty.value - 1);
}

function commitDetailSheetQty() {
  if (!detailItem.value || isDetailSelectionSoldOut.value) return;
  const v = getSelectedVariantFor(detailItem.value);
  setWishlistQty(detailItem.value, v?.id || null, sheetDraftQty.value);
  detailItem.value = null;
}

const isDetailSelectionSoldOut = computed(() => {
  if (!detailItem.value) return false;
  if (detailItem.value.soldOut) return true;
  const v = getSelectedVariantFor(detailItem.value);
  return Boolean(v?.soldOut);
});

watch(allItems, (nextItems) => {
  // Automatically clear any wishlisted item or variant that gets marked Sold Out live by admin
  let changed = false;
  const nextMap: Record<string, number> = {};
  for (const [key, qty] of Object.entries(wishlistQuantities.value)) {
    if (!qty || qty <= 0) continue;
    const [itemId, rawVarId] = key.split('::');
    const found = nextItems.find(i => i.id === itemId);
    if (!found || found.soldOut) {
      changed = true;
      continue;
    }
    if (rawVarId && rawVarId !== 'default') {
      const foundVar = (found.variants || []).find(v => v.id === rawVarId);
      if (!foundVar || foundVar.soldOut) {
        changed = true;
        continue;
      }
    }
    nextMap[key] = qty;
  }
  if (changed) {
    wishlistQuantities.value = nextMap;
    emitSelectionChange();
  }
});

function openDetailSheet(item: MenuCatalogItem) {
  openSizePopoverId.value = null;
  detailItem.value = item;
  const v = getSelectedVariantFor(item);
  const existing = getVariantWishlistQty(item.id, v?.id || null);
  sheetDraftQty.value = existing > 0 ? existing : 1;
}

function toggleSizePopover(slot: 'turntable' | 'sheet') {
  openSizePopoverId.value = openSizePopoverId.value === slot ? null : slot;
}

function openIngredientsSheet(item: MenuCatalogItem) {
  openSizePopoverId.value = null;
  ingredientsItem.value = item;
}

function getDisplayAllergens(item: MenuCatalogItem): string[] {
  if (Array.isArray(item.allergens) && item.allergens.length > 0) {
    return item.allergens.filter(Boolean);
  }
  return [];
}

function selectVariantFromPopover(itemId: string, variantId: string) {
  selectVariant(itemId, variantId);
  openSizePopoverId.value = null;
  if (detailItem.value && detailItem.value.id === itemId) {
    const existing = getVariantWishlistQty(itemId, variantId);
    sheetDraftQty.value = existing > 0 ? existing : 1;
  }
}

// ── Strict 707 Canvas Surface Tokens (Unified Solid #F2F2F2 Canvas Background) ──
const rootSurfaceClass = computed(() => 'bg-[#f2f2f2] text-black');

const tileSurfaceClass = computed(() => 'bg-[#f2f2f2] border-black/10');
</script>

<style scoped>
.dish-copy-enter-active,
.dish-copy-leave-active {
  transition: opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1), transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}
.dish-copy-enter-from {
  opacity: 0;
  transform: translateY(4px);
}
.dish-copy-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.sheet-backdrop {
  transform: translateZ(0);
  will-change: opacity;
}

.sheet-slide-enter-active,
.sheet-slide-leave-active {
  transition: opacity 0.14s ease-out;
}
.sheet-slide-enter-active .sheet-card,
.sheet-slide-leave-active .sheet-card {
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}
.sheet-slide-enter-from,
.sheet-slide-leave-to {
  opacity: 0;
}
.sheet-slide-enter-from .sheet-card,
.sheet-slide-leave-to .sheet-card {
  transform: translateY(28px);
}

.popover-pop-enter-active,
.popover-pop-leave-active {
  transition: opacity 0.14s ease-out, transform 0.16s cubic-bezier(0.22, 1, 0.36, 1);
}
.popover-pop-enter-from,
.popover-pop-leave-to {
  opacity: 0;
  transform: scale(0.97);
}
</style>
