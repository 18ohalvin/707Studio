<template>
  <div
    ref="boardRef"
    class="relative select-none font-sans"
    :style="{
      width: `${layout.width}px`,
      height: `${layout.height}px`
    }"
    @click="clearActiveRoute"
  >
    <!-- ═══════════════════════════════════════════════════════════════════════
         1. SVG BUS / METRO TRANSIT ROUTE LAYER + APPLE FEATHERED BLUE SHEEN
         ═══════════════════════════════════════════════════════════════════════ -->
    <svg
      class="absolute inset-0 overflow-visible pointer-events-none z-10"
      :width="layout.width"
      :height="layout.height"
    >
      <!-- Transit Route Lines -->
      <g
        v-for="edge in renderedEdges"
        :key="edge.id"
        class="pointer-events-auto cursor-pointer"
        @mouseenter="hoveredEdgeId = edge.id"
        @mouseleave="hoveredEdgeId = null"
        @click.stop="selectRouteEdge(edge.id)"
      >
        <!-- Wide transparent hit area for effortless clicking -->
        <path
          :d="edge.path.d"
          fill="none"
          stroke="transparent"
          stroke-width="20"
        />

        <!-- Crisp Razor-Thin Base Transit Rail (Zero hollow pipe tube!) -->
        <path
          :d="edge.path.d"
          fill="none"
          :stroke="edgeStrokeColor(edge.id)"
          :stroke-width="isEdgeInActiveTrace(edge.id) ? 1.85 : (isEdgeHovered(edge.id) ? 1.85 : 1.5)"
          :stroke-dasharray="edge.isDashed ? '4 5' : undefined"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="transition-all duration-200"
          :style="{ opacity: isEdgeDimmed(edge.id) ? 0.22 : 1 }"
        />

        <!-- 707 Signature 16-Layer Center-Aligned Feathered Apple Blue Sheen Sweep -->
        <g
          v-if="isEdgeInActiveTrace(edge.id) && sheenOpacity > 0.002"
          class="transit-sheen-group pointer-events-none"
          :class="isDark ? 'is-dark' : 'is-light'"
          :style="{ opacity: sheenOpacity }"
        >
          <path
            v-for="(layer, lIdx) in focusSheenLayers"
            :key="`${edge.id}-sheen-${lIdx}`"
            :d="edge.path.d"
            pathLength="100"
            fill="none"
            :stroke="layer.color"
            :stroke-width="isDark ? 2.25 : 2.1"
            :stroke-opacity="layer.alpha"
            :stroke-dasharray="layer.dashArray"
            :stroke-dashoffset="layerDashOffset(layer.len)"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </g>
      </g>
    </svg>

    <!-- ═══════════════════════════════════════════════════════════════════════
         2. CLICKABLE ROUTE PILLS (Pure Clean Transit Trace — Zero Clutter!)
         ═══════════════════════════════════════════════════════════════════════ -->
    <div
      v-for="edge in renderedEdges"
      :key="`label-${edge.id}`"
      class="absolute z-20 transition-opacity duration-200"
      :style="{
        left: `${edge.path.midX}px`,
        top: `${edge.path.midY}px`,
        transform: `translate(-50%, -50%) scale(${uiInverseScale})`,
        transformOrigin: 'center center',
        opacity: isEdgeDimmed(edge.id) ? (editorStore.focusedCopyTarget ? 0.14 : 0.28) : 1
      }"
      @mouseenter="hoveredEdgeId = edge.id"
      @mouseleave="hoveredEdgeId = null"
      @click.stop="selectRouteEdge(edge.id)"
      @dblclick.stop="openEdgeSourceInEditor(edge)"
    >
      <button
        type="button"
        class="h-[26px] px-3 rounded-full inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[-0.01em] whitespace-nowrap cursor-pointer border-[0.5px] transition-all duration-200 apple-press"
        :class="isEdgeInActiveTrace(edge.id)
          ? 'bg-[#0D72CB] text-white border-[#38BDF8]/60 shadow-[0_6px_22px_rgba(13,114,203,0.48)] scale-105'
          : isEdgeHovered(edge.id)
            ? (isDark
                ? 'bg-[#262626] text-white border-[#0D72CB]/70 shadow-[0_4px_16px_rgba(13,114,203,0.28)]'
                : 'bg-white text-[#111111] border-[#0D72CB]/70 shadow-[0_4px_16px_rgba(13,114,203,0.16)]')
            : (isDark
                ? 'bg-[#222222]/95 text-white/88 border-white/[0.14] hover:border-white/30 shadow-[0_4px_14px_rgba(0,0,0,0.45)]'
                : 'bg-white/95 text-[#171717] border-black/[0.12] hover:border-black/28 shadow-[0_4px_14px_rgba(0,0,0,0.08)]')"
      >
        <!-- Tiny Transit Station Indicator Dot -->
        <span
          class="size-[6px] rounded-full shrink-0 transition-colors"
          :class="isEdgeInActiveTrace(edge.id)
            ? 'bg-[#DBEAFE]'
            : (edge.port.tone === 'secondary'
                ? (isDark ? 'bg-white/55' : 'bg-black/45')
                : 'bg-[#0D72CB]')"
        />
        <CornerUpLeft v-if="edge.isBackEdge" class="w-3 h-3 shrink-0 opacity-80" />
        <ExternalLink v-else-if="edge.port.destinationKind === 'link'" class="w-3 h-3 shrink-0 opacity-80" />
        <Layers v-else-if="edge.port.destinationKind === 'modal' || edge.port.modalTitle" class="w-3 h-3 shrink-0 opacity-80" />
        <Download v-else-if="edge.port.destinationKind === 'download-pass'" class="w-3 h-3 shrink-0 opacity-80" />
        <Ticket v-else-if="edge.port.sourceKind === 'ticket'" class="w-3 h-3 shrink-0 opacity-80" />
        <span>{{ edge.port.label }}</span>
      </button>
    </div>

    <!-- ═══════════════════════════════════════════════════════════════════════
         3. HORIZONTAL "NOT CONNECTED" LANE DIVIDER (Side-by-Side, Zero Overlap)
         ═══════════════════════════════════════════════════════════════════════ -->
    <div
      v-if="layout.orphanSectionX !== null"
      class="absolute top-[22px] bottom-[48px] flex flex-col items-center pointer-events-none z-10 -translate-x-1/2"
      :style="{ left: `${layout.orphanSectionX}px` }"
    >
      <div
        class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-medium whitespace-nowrap border-[0.5px] mb-2.5"
        :style="{ transform: `scale(${uiInverseScale})`, transformOrigin: 'top center' }"
        :class="isDark
          ? 'bg-[#222224]/92 text-white/60 border-white/[0.12]'
          : 'bg-white/92 text-neutral-600 border-black/[0.10]'"
      >
        <Unlink class="w-2.5 h-2.5 opacity-75" />
        <span>{{ pick('Not connected', 'Belum terhubung') }}</span>
      </div>
      <div
        class="flex-1 w-[0.5px] border-l border-dashed"
        :class="isDark ? 'border-white/[0.14]' : 'border-black/[0.12]'"
      />
    </div>

    <!-- ═══════════════════════════════════════════════════════════════════════
         4. TERMINAL DESTINATION CHIPS (Pop-up Modal · External URL · E-Pass PDF)
         ═══════════════════════════════════════════════════════════════════════ -->
    <div
      v-for="term in layout.terminals"
      :key="term.id"
      class="absolute z-20 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
      :style="{
        left: `${term.x}px`,
        top: `${term.y}px`,
        width: `${term.width}px`,
        height: `${term.height}px`,
        opacity: isTerminalDimmed(term.id) ? 0.35 : 1
      }"
      @mouseenter="hoveredEdgeId = `edge::${term.sourcePortId}`"
      @mouseleave="hoveredEdgeId = null"
      @click.stop="selectRouteEdge(`edge::${term.sourcePortId}`)"
      @dblclick.stop="handleTerminalOpen(term)"
    >
      <!-- Station Arrival Dot on Left Edge -->
      <span
        class="absolute -left-[5px] top-1/2 -translate-y-1/2 size-[9px] rounded-full border-[1.75px] pointer-events-none transition-all duration-200 z-30"
        :class="isTerminalHighlighted(term.id)
          ? 'bg-[#0D72CB] border-[#DBEAFE] scale-125 shadow-[0_0_0_4px_rgba(13,114,203,0.30)]'
          : (isDark ? 'bg-[#1a1a1a] border-white/45' : 'bg-white border-black/35')"
      />

      <div
        class="relative size-full rounded-[14px] cursor-pointer transition-all duration-200"
        :class="[
          isTerminalHighlighted(term.id)
            ? 'ring-[1.5px] ring-[#0D72CB]/75 shadow-[0_10px_28px_rgba(13,114,203,0.28)] scale-[1.02]'
            : (isDark ? 'border-[0.5px] border-white/[0.14] hover:border-white/28' : 'border-[0.5px] border-black/[0.12] hover:border-black/28'),
          isDark
            ? 'bg-[#222224]/95 text-white shadow-[0_8px_24px_rgba(0,0,0,0.45)]'
            : 'bg-white/95 text-[#111111] shadow-[0_6px_20px_rgba(0,0,0,0.07)]'
        ]"
      >
        <div class="relative size-full rounded-[14px] px-3 py-2 flex items-center gap-2.5 overflow-hidden">
          <div
            class="size-7 rounded-full flex items-center justify-center shrink-0 transition-colors"
            :class="isTerminalHighlighted(term.id)
              ? 'bg-[#0D72CB] text-white'
              : (isDark ? 'bg-white/[0.08] text-white/85' : 'bg-black/[0.05] text-[#111111]')"
          >
            <ExternalLink v-if="term.kind === 'link'" class="w-3.5 h-3.5 stroke-[1.75]" />
            <Layers v-else-if="term.kind === 'modal'" class="w-3.5 h-3.5 stroke-[1.75]" />
            <Download v-else class="w-3.5 h-3.5 stroke-[1.75]" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-[11.5px] font-medium truncate leading-tight">
              {{ term.label }}
            </p>
            <p
              class="text-[10px] truncate mt-0.5 leading-tight"
              :class="isDark ? 'text-white/48' : 'text-neutral-500'"
            >
              {{ term.sublabel }}
            </p>
          </div>
        </div>

        <!-- Unclipped Blue Sheen Border on Active Terminal -->
        <FocusBlueSheenBorder
          v-if="isTerminalHighlighted(term.id)"
          :key="`term-sheen-${term.id}-${traceReplayKey}`"
          :active="true"
          tone="blue"
          :radius="14"
          :stroke-width="isDark ? 1.6 : 1.75"
          :delay-ms="520"
        />
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════════════════════
         5. TRANSIT STATION PAGE CARDS (Clean Metro Dots + Blue Sheen Arrival!)
         ═══════════════════════════════════════════════════════════════════════ -->
    <div
      v-for="node in layout.nodes"
      :key="node.pageId"
      :data-flow-page-id="node.pageId"
      class="absolute z-20 flex flex-col transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
      :style="{
        left: `${node.x}px`,
        top: `${node.y}px`,
        width: `${node.width}px`,
        opacity: isCardDimmed(node.pageId) ? (editorStore.focusedCopyTarget ? 0.2 : 0.36) : 1
      }"
    >
      <!-- Clean, Spacious Top Header: Page 1 + Full Readable Title (Constant Physical Size Across Zoom) -->
      <div
        class="absolute bottom-full left-0 mb-[7px] flex items-center justify-between gap-1.5 px-0.5"
        :style="{
          width: `${Math.round((node.width / uiInverseScale) * 10) / 10}px`,
          transform: `scale(${uiInverseScale})`,
          transformOrigin: 'bottom left'
        }"
      >
        <div class="flex items-center gap-1.5 min-w-0 flex-1">
          <span
            class="inline-flex items-center text-[10px] font-medium px-1.5 py-[1px] rounded-[5px] shrink-0 transition-colors"
            :class="isCardHighlighted(node.pageId) || node.isEntry
              ? 'bg-[#0D72CB] text-white'
              : (isDark ? 'bg-white/[0.10] text-white/75' : 'bg-black/[0.07] text-[#3f3f46]')"
          >
            {{
              node.isTicket
                ? pick('Ticket PDF', 'Tiket PDF')
                : node.isEmail
                  ? pick('Email', 'Email')
                  : pick('Page {n}', 'Halaman {n}', { n: node.pageIndex + 1 })
            }}
          </span>

          <input
            v-if="renamingPageIndex === node.pageIndex"
            ref="renameInputRef"
            v-model="renameDraft"
            type="text"
            class="min-w-0 flex-1 text-[11.5px] font-medium px-1.5 py-0.5 rounded-[5px] outline-none border border-[#0D72CB]"
            :class="isDark ? 'bg-[#222224] text-white' : 'bg-white text-[#111111]'"
            @click.stop
            @dblclick.stop
            @blur="commitRename(node.pageIndex)"
            @keydown.enter.prevent="commitRename(node.pageIndex)"
            @keydown.escape.prevent="renamingPageIndex = null"
          />
          <button
            v-else
            type="button"
            @click.stop="startRename(node)"
            class="text-[11.5px] font-medium truncate text-left cursor-text hover:underline decoration-dotted underline-offset-2"
            :class="isDark ? 'text-white/88' : 'text-[#171717]'"
            :title="editorStore.isReadOnlyViewer ? displayPageName(node) : pick('Click to rename page', 'Klik untuk ubah nama halaman')"
          >
            {{ displayPageName(node) }}
          </button>
        </div>

        <span
          v-if="roleLabel(node)"
          class="text-[9.5px] font-medium px-1.5 py-[1px] rounded-full shrink-0"
          :class="roleChipClass(node)"
        >
          {{ roleLabel(node) }}
        </span>
      </div>

      <!-- Mini Phone Artboard Frame Wrapper (Sheen overlay sits OUTSIDE overflow-hidden for pixel-exact blending!) -->
      <div
        :ref="(el) => setCardEl(node.pageId, el as HTMLElement | null)"
        class="relative rounded-[13px] cursor-pointer transition-all duration-200"
        :style="{ width: `${node.width}px`, height: `${node.height}px` }"
        :class="cardFrameClass(node)"
        @click.stop="handleSelectCard(node)"
        @dblclick.stop="handleOpenCard(node)"
      >
        <div class="relative size-full rounded-[13px] bg-[#f5f5f5] overflow-hidden">
          <div
            v-if="node.isEmail"
            class="origin-top-left pointer-events-none absolute inset-0 overflow-hidden"
            :style="{
              transform: `scale(${node.width / 393})`,
              width: '393px',
              height: '852px'
            }"
          >
            <EmailArtboard
              :page="node.page"
              :page-index="node.pageIndex"
              :is-selected="false"
              :is-mini-preview="true"
            />
          </div>
          <div
            v-else-if="node.isTicket"
            class="origin-top-left pointer-events-none absolute inset-0 overflow-hidden"
            :style="{
              transform: `scale(${node.width / 340})`,
              width: '340px',
              height: `${Math.round(node.height / (node.width / 340))}px`
            }"
          >
            <TicketArtboard
              :page="node.page"
              :page-index="node.pageIndex"
              :is-selected="false"
              :is-mini-preview="true"
            />
          </div>
          <div
            v-else
            class="origin-top-left pointer-events-none absolute inset-0 overflow-hidden"
            :style="{
              transform: `scale(${node.width / 393})`,
              width: '393px',
              height: '852px'
            }"
          >
            <MobileArtboard
              :page="node.page"
              :page-index="node.pageIndex"
              :is-selected="false"
              :is-mini-preview="true"
            />
          </div>
        </div>

        <!-- 707 Signature Feathered Sheen (Exact StudioCardCarousel Blend — Unclipped Along Exact 13px Rim) -->
        <FocusBlueSheenBorder
          v-if="editorStore.focusedCopyTarget?.pageId === node.pageId"
          :key="`card-sheen-copy-${node.pageId}-${editorStore.focusedCopyTarget.widgetId}`"
          :active="true"
          tone="blue"
          :loop="true"
          :loop-duration-ms="2200"
          :radius="13"
          :stroke-width="isDark ? 2.4 : 2.35"
          :delay-ms="40"
        />
        <FocusBlueSheenBorder
          v-else-if="activeTrace.destinationPageIds.has(node.pageId)"
          :key="`card-sheen-blue-${node.pageId}-${traceReplayKey}`"
          :active="true"
          tone="blue"
          :radius="13"
          :stroke-width="isDark ? 1.65 : 1.75"
          :delay-ms="520"
        />
        <FocusBlueSheenBorder
          v-else-if="pageAuditSeverity(node.pageId)"
          :active="true"
          :tone="pageAuditSeverity(node.pageId) === 'blocker' ? 'rose' : 'amber'"
          :trigger-key="auditSheenKeys[node.pageId] || 0"
          :radius="13"
          :stroke-width="isDark ? 1.65 : 1.75"
          :delay-ms="140 + node.pageIndex * 110"
        />
      </div>

      <!-- On-Card Compact Corner Alert Badge (Icon + Count, Constant Physical Size Across Zoom) -->
      <button
        v-if="pageAuditIssues(node.pageId).length > 0"
        type="button"
        @mouseenter="onAuditBadgeEnter(node.pageId)"
        @mouseleave="onAuditBadgeLeave"
        @click.stop="onAuditBadgeClick(node.pageId)"
        @dblclick.stop
        class="absolute -top-[9px] -right-[9px] z-30 h-[22px] min-w-[22px] px-[6px] rounded-full inline-flex items-center justify-center gap-[3.5px] border-[1.5px] cursor-pointer transition-transform duration-150"
        :style="{ transform: `scale(${uiInverseScale})`, transformOrigin: 'top right' }"
        :class="auditBadgeClass(node.pageId)"
        :aria-label="pick('{count} notes to check on {page}', '{count} catatan untuk dicek di {page}', { count: pageAuditIssues(node.pageId).length, page: displayPageName(node) })"
      >
        <AlertCircle
          v-if="pageAuditSeverity(node.pageId) === 'blocker'"
          class="w-[11px] h-[11px] stroke-[2.2] shrink-0"
        />
        <AlertTriangle
          v-else
          class="w-[10.5px] h-[10.5px] stroke-[2.2] shrink-0"
        />
        <span class="text-[10px] font-semibold tabular-nums leading-none">
          {{ pageAuditIssues(node.pageId).length }}
        </span>
      </button>

      <!-- Left-Edge Metro Station Arrival Dot (Only when a route arrives here) -->
      <span
        v-if="!node.isEntry && hasIncomingEdge(node.pageId)"
        class="absolute -left-[5px] top-1/2 -translate-y-1/2 size-[9px] rounded-full border-[1.75px] pointer-events-none transition-all duration-200 z-30"
        :class="activeTrace.destinationPageIds.has(node.pageId)
          ? 'bg-[#0D72CB] border-[#DBEAFE] scale-125 shadow-[0_0_0_4px_rgba(13,114,203,0.30)]'
          : (isDark ? 'bg-[#1a1a1a] border-white/45' : 'bg-white border-black/35')"
      />

      <!-- Right-Edge Metro Station Departure Dots (Calm dots — NO technical '+' sockets!) -->
      <span
        v-for="port in outgoingConnectedPorts(node)"
        :key="`dot-${port.id}`"
        class="absolute -right-[5px] -translate-y-1/2 size-[9px] rounded-full border-[1.75px] pointer-events-none transition-all duration-200 z-30"
        :style="{ top: `${Math.round(node.height * port.anchorRatio)}px` }"
        :class="isEdgeInActiveTrace(`edge::${port.id}`)
          ? 'bg-[#0D72CB] border-[#DBEAFE] scale-125 shadow-[0_0_0_4px_rgba(13,114,203,0.30)]'
          : (isDark ? 'bg-[#1a1a1a] border-white/45' : 'bg-white border-black/35')"
      />

      <!-- Floating Action Bar Under Selected Card (Constant Physical Size Across Zoom) -->
      <div
        v-if="editorStore.activePageIndex === node.pageIndex"
        @click.stop
        @dblclick.stop
        class="editor-liquid-dock absolute top-[348px] left-1/2 flex items-center gap-1 h-[34px] px-1.5 rounded-full select-none whitespace-nowrap z-30"
        :style="{
          transform: `translateX(-50%) scale(${uiInverseScale})`,
          transformOrigin: 'top center'
        }"
        :class="isDark ? 'is-dark text-[#f5f5f5]' : 'text-[#111111]'"
      >
        <button
          type="button"
          @click.stop="handleOpenCard(node)"
          class="h-[26px] px-2.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors apple-press"
          :class="isDark ? 'bg-white text-[#09090b]' : 'bg-[#111111] text-white'"
        >
          <span>{{ pick('Edit page', 'Edit halaman') }}</span>
        </button>

        <button
          v-if="!editorStore.isReadOnlyViewer && !node.isTicket && !node.isEmail"
          type="button"
          @click.stop="editorStore.duplicatePage(node.pageIndex)"
          class="size-[26px] rounded-full flex items-center justify-center cursor-pointer transition-colors apple-press"
          :class="isDark ? 'hover:bg-white/15 text-white/85' : 'hover:bg-black/8 text-[#111111]'"
          :title="pick('Duplicate page', 'Duplikat halaman')"
        >
          <Copy class="w-[12.5px] h-[12.5px] stroke-[1.75]" />
        </button>

        <button
          v-if="!editorStore.isReadOnlyViewer"
          type="button"
          @click.stop="editorStore.removePage(node.pageIndex)"
          :disabled="editorStore.pages.length <= 1"
          class="size-[26px] rounded-full flex items-center justify-center cursor-pointer transition-colors disabled:opacity-30 disabled:cursor-not-allowed apple-press"
          :class="isDark ? 'hover:bg-red-500/20 hover:text-red-400 text-white/85' : 'hover:bg-red-50 hover:text-red-600 text-[#111111]'"
          :title="pick('Remove page', 'Hapus halaman')"
        >
          <Trash2 class="w-[12.5px] h-[12.5px] stroke-[1.75]" />
        </button>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════════════════════
         6. TELEPORTED UNSCALED SMART SYSTEM RECOMMENDATION POPOVER
            (Appears on Hover or Click of Any Page's Alert Indicator Badge)
         ═══════════════════════════════════════════════════════════════════════ -->
    <!-- ═══════════════════════════════════════════════════════════════════════
         6. TELEPORTED UNSCALED LIQUID GLASS SMART RECOMMENDATION & INLINE MINI-SETUP POPOVER
            (Stays right in Pre-Flight — zero full sidebar whiplash, live route updates!)
         ═══════════════════════════════════════════════════════════════════════ -->
    <Teleport to="body">
      <Transition name="apple-dock-fade">
        <div
          v-if="showAuditPopover && popoverTargetPageNode && auditPopoverStyle"
          :style="auditPopoverStyle"
          @mouseenter="cancelAuditCloseTimer"
          @mouseleave="onAuditPopoverLeave"
          @click.stop
          class="fixed z-[95] max-w-[calc(100vw-24px)] rounded-[18px] overflow-hidden font-sans select-none animate-apple-pop transition-[width] duration-200 backdrop-blur-2xl border"
          :class="[
            inlineSetup ? 'w-[314px]' : 'w-[296px]',
            isDark
              ? 'bg-[#1C1C1C]/[0.97] border-white/[0.14] text-[#f5f5f5] shadow-[0_24px_64px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,255,255,0.08)]'
              : 'bg-white/[0.98] border-black/[0.12] text-[#111111] shadow-[0_20px_56px_rgba(0,0,0,0.16),0_4px_14px_rgba(0,0,0,0.06)]'
          ]"
          role="dialog"
          :aria-label="inlineSetup ? pick('Quick setup', 'Pengaturan cepat') : pick('Page check notes', 'Catatan cek halaman')"
        >
          <!-- ═══ VIEW A: INLINE QUICK-SETUP MINI-CONFIGURATOR (No full sidebar!) ═══ -->
          <template v-if="inlineSetup">
            <!-- Inline Setup Header -->
            <div
              class="px-3.5 py-2.5 border-b-[0.5px] flex items-center justify-between gap-2"
              :class="isDark ? 'border-white/[0.09]' : 'border-black/[0.08]'"
            >
              <div class="flex items-center gap-1.5 min-w-0">
                <button
                  v-if="popoverTargetPageIssues.length > 0"
                  type="button"
                  @click.stop="backToAuditNotes"
                  class="size-5 -ml-1 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                  :class="isDark ? 'hover:bg-white/10 text-white/65' : 'hover:bg-black/6 text-neutral-500'"
                  :title="pick('Back to page notes', 'Kembali ke catatan halaman')"
                >
                  <ChevronLeft class="w-3.5 h-3.5 stroke-[2]" />
                </button>
                <span class="size-[7px] rounded-full shrink-0 bg-[#0D72CB]" />
                <span class="text-[12.5px] font-medium truncate">
                  {{ inlineSetupTitle }}
                </span>
              </div>
              <button
                type="button"
                @click.stop="closeAuditPopover"
                class="size-5 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                :class="isDark ? 'hover:bg-white/10 text-white/60' : 'hover:bg-black/6 text-neutral-500'"
                :aria-label="pick('Close', 'Tutup')"
              >
                <X class="w-3 h-3" />
              </button>
            </div>

            <!-- 1. INLINE BUTTON SETUP -->
            <div
              v-if="inlineSetup.kind === 'button' && inlineButtonWidget"
              class="p-3 flex flex-col gap-2.5 max-h-[390px] overflow-y-auto no-scrollbar"
            >
              <!-- Layout: Single | Dual (Hidden for Invite Check / Menu Catalog / Custom Engraving built-in CTAs) -->
              <div v-if="!isInlineButtonVerification && !isInlineButtonMenuCatalog && !isInlineButtonEngraving" class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-medium" :class="isDark ? 'text-white/65' : 'text-neutral-600'">
                  {{ pick('Layout', 'Tata letak') }}
                </span>
                <div
                  class="inline-flex p-[2px] rounded-full border-[0.5px]"
                  :class="isDark ? 'bg-white/[0.06] border-white/[0.10]' : 'bg-black/[0.04] border-black/[0.08]'"
                >
                  <button
                    type="button"
                    @click.stop="setInlineButtonLayout('single')"
                    class="px-2.5 h-[22px] rounded-full text-[10.5px] font-medium cursor-pointer transition-all"
                    :class="inlineButtonLayout === 'single'
                      ? (isDark ? 'bg-white text-[#09090b]' : 'bg-[#111111] text-white')
                      : (isDark ? 'text-white/60 hover:text-white' : 'text-neutral-600 hover:text-black')"
                  >
                    {{ pick('Single', 'Satu') }}
                  </button>
                  <button
                    type="button"
                    @click.stop="setInlineButtonLayout('dual')"
                    class="px-2.5 h-[22px] rounded-full text-[10.5px] font-medium cursor-pointer transition-all"
                    :class="inlineButtonLayout === 'dual'
                      ? (isDark ? 'bg-white text-[#09090b]' : 'bg-[#111111] text-white')
                      : (isDark ? 'text-white/60 hover:text-white' : 'text-neutral-600 hover:text-black')"
                  >
                    {{ pick('Dual', 'Dua') }}
                  </button>
                </div>
              </div>

              <!-- Primary Button Card -->
              <div
                class="rounded-[12px] p-2.5 border-[0.5px] flex flex-col gap-2"
                :class="isDark ? 'bg-white/[0.04] border-white/[0.09]' : 'bg-black/[0.025] border-black/[0.07]'"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[10.5px] font-medium" :class="isDark ? 'text-white/55' : 'text-neutral-500'">
                    {{ inlineButtonLayout === 'dual' ? pick('Button 1', 'Tombol 1') : pick('Button', 'Tombol') }}
                  </span>
                  <div class="inline-flex items-center gap-1">
                    <button
                      type="button"
                      @click.stop="setInlineButtonVariant('primary', 'black')"
                      class="h-[20px] px-2 rounded-full text-[10px] font-medium cursor-pointer border-[0.5px] transition-all"
                      :class="inlinePrimaryVariant === 'black'
                        ? 'bg-[#111111] text-white border-white/25'
                        : (isDark ? 'bg-white/[0.05] text-white/55 border-white/10 hover:text-white' : 'bg-white text-neutral-500 border-black/12 hover:text-black')"
                    >
                      {{ pick('Dark', 'Gelap') }}
                    </button>
                    <button
                      type="button"
                      @click.stop="setInlineButtonVariant('primary', 'white')"
                      class="h-[20px] px-2 rounded-full text-[10px] font-medium cursor-pointer border-[0.5px] transition-all"
                      :class="inlinePrimaryVariant === 'white'
                        ? 'bg-white text-[#111111] border-black/20 shadow-xs'
                        : (isDark ? 'bg-white/[0.05] text-white/55 border-white/10 hover:text-white' : 'bg-white/70 text-neutral-500 border-black/12 hover:text-black')"
                    >
                      {{ pick('Light', 'Terang') }}
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  :value="inlinePrimaryLabel"
                  @input="onInlinePrimaryLabelInput"
                  :placeholder="pick('CONTINUE', 'LANJUT')"
                  class="w-full h-[30px] px-2.5 rounded-[8px] text-[11.5px] font-medium uppercase tracking-[0.02em] border-[0.5px] outline-none transition-colors"
                  :class="isDark
                    ? 'bg-white/[0.07] border-white/[0.14] focus:border-[#0D72CB] text-white placeholder:text-white/30'
                    : 'bg-white border-black/[0.14] focus:border-[#0D72CB] text-[#111111] placeholder:text-neutral-400'"
                />

                <div class="flex flex-col gap-1">
                  <label class="text-[10px] font-medium" :class="isDark ? 'text-white/48' : 'text-neutral-500'">
                    {{ pick('On Click', 'Saat Diklik') }}
                  </label>
                  <select
                    :value="inlinePrimaryActionValue"
                    @change="onInlinePrimaryActionChange"
                    class="w-full h-[30px] px-2 rounded-[8px] text-[11.5px] font-medium border-[0.5px] outline-none cursor-pointer transition-colors"
                    :class="isDark
                      ? 'bg-[#262629] border-white/[0.14] focus:border-[#0D72CB] text-white'
                      : 'bg-white border-black/[0.14] focus:border-[#0D72CB] text-[#111111]'"
                  >
                    <option
                      v-for="opt in inlineDestinationOptions"
                      :key="`p-${opt.value}`"
                      :value="opt.value"
                    >
                      {{ opt.label }}
                    </option>
                  </select>
                  <button
                    v-if="isInlineButtonVerification && inlineVerificationNeedsNextPage"
                    type="button"
                    @click.stop="addNextPageForInlineVerification"
                    class="mt-1 w-full h-[28px] rounded-[8px] border-[0.5px] text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer transition-colors"
                    :class="isDark
                      ? 'bg-white/[0.08] border-white/[0.14] text-white hover:bg-white/[0.15]'
                      : 'bg-black/[0.05] border-black/[0.10] text-[#111111] hover:bg-black/[0.10]'"
                  >
                    <span>+ {{ pick('Add Next Page', 'Tambah Halaman Berikutnya') }}</span>
                  </button>
                </div>

                <input
                  v-if="inlinePrimaryActionValue === 'link'"
                  type="url"
                  :value="inlinePrimaryUrl"
                  @input="onInlinePrimaryUrlInput"
                  placeholder="https://example.com"
                  class="w-full h-[30px] px-2.5 rounded-[8px] text-[11.5px] border-[0.5px] outline-none transition-colors"
                  :class="isDark
                    ? 'bg-white/[0.07] border-white/[0.14] focus:border-[#0D72CB] text-white placeholder:text-white/30'
                    : 'bg-white border-black/[0.14] focus:border-[#0D72CB] text-[#111111] placeholder:text-neutral-400'"
                />
              </div>

              <!-- Secondary Button Card (Dual Mode) -->
              <div
                v-if="inlineButtonLayout === 'dual'"
                class="rounded-[12px] p-2.5 border-[0.5px] flex flex-col gap-2"
                :class="isDark ? 'bg-white/[0.04] border-white/[0.09]' : 'bg-black/[0.025] border-black/[0.07]'"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[10.5px] font-medium" :class="isDark ? 'text-white/55' : 'text-neutral-500'">
                    {{ pick('Button 2', 'Tombol 2') }}
                  </span>
                  <div class="inline-flex items-center gap-1">
                    <button
                      type="button"
                      @click.stop="setInlineButtonVariant('secondary', 'black')"
                      class="h-[20px] px-2 rounded-full text-[10px] font-medium cursor-pointer border-[0.5px] transition-all"
                      :class="inlineSecondaryVariant === 'black'
                        ? 'bg-[#111111] text-white border-white/25'
                        : (isDark ? 'bg-white/[0.05] text-white/55 border-white/10 hover:text-white' : 'bg-white text-neutral-500 border-black/12 hover:text-black')"
                    >
                      {{ pick('Dark', 'Gelap') }}
                    </button>
                    <button
                      type="button"
                      @click.stop="setInlineButtonVariant('secondary', 'white')"
                      class="h-[20px] px-2 rounded-full text-[10px] font-medium cursor-pointer border-[0.5px] transition-all"
                      :class="inlineSecondaryVariant === 'white'
                        ? 'bg-white text-[#111111] border-black/20 shadow-xs'
                        : (isDark ? 'bg-white/[0.05] text-white/55 border-white/10 hover:text-white' : 'bg-white/70 text-neutral-500 border-black/12 hover:text-black')"
                    >
                      {{ pick('Light', 'Terang') }}
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  :value="inlineSecondaryLabel"
                  @input="onInlineSecondaryLabelInput"
                  :placeholder="pick('NO', 'TIDAK')"
                  class="w-full h-[30px] px-2.5 rounded-[8px] text-[11.5px] font-medium uppercase tracking-[0.02em] border-[0.5px] outline-none transition-colors"
                  :class="isDark
                    ? 'bg-white/[0.07] border-white/[0.14] focus:border-[#0D72CB] text-white placeholder:text-white/30'
                    : 'bg-white border-black/[0.14] focus:border-[#0D72CB] text-[#111111] placeholder:text-neutral-400'"
                />

                <div class="flex flex-col gap-1">
                  <label class="text-[10px] font-medium" :class="isDark ? 'text-white/48' : 'text-neutral-500'">
                    {{ pick('On Click', 'Saat Diklik') }}
                  </label>
                  <select
                    :value="inlineSecondaryActionValue"
                    @change="onInlineSecondaryActionChange"
                    class="w-full h-[30px] px-2 rounded-[8px] text-[11.5px] font-medium border-[0.5px] outline-none cursor-pointer transition-colors"
                    :class="isDark
                      ? 'bg-[#262629] border-white/[0.14] focus:border-[#0D72CB] text-white'
                      : 'bg-white border-black/[0.14] focus:border-[#0D72CB] text-[#111111]'"
                  >
                    <option
                      v-for="opt in inlineDestinationOptions"
                      :key="`s-${opt.value}`"
                      :value="opt.value"
                    >
                      {{ opt.label }}
                    </option>
                  </select>
                </div>

                <input
                  v-if="inlineSecondaryActionValue === 'link'"
                  type="url"
                  :value="inlineSecondaryUrl"
                  @input="onInlineSecondaryUrlInput"
                  placeholder="https://example.com"
                  class="w-full h-[30px] px-2.5 rounded-[8px] text-[11.5px] border-[0.5px] outline-none transition-colors"
                  :class="isDark
                    ? 'bg-white/[0.07] border-white/[0.14] focus:border-[#0D72CB] text-white placeholder:text-white/30'
                    : 'bg-white border-black/[0.14] focus:border-[#0D72CB] text-[#111111] placeholder:text-neutral-400'"
                />
              </div>

              <!-- Footer: Full Style in Editor + Done -->
              <div class="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  @click.stop="openInlineTargetInFullEditor"
                  class="text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
                  :class="isDark ? 'text-white/50 hover:text-white/85' : 'text-neutral-500 hover:text-[#111111]'"
                >
                  <span>{{ pick('More options', 'Pengaturan lengkap') }}</span>
                  <ArrowRight class="w-3 h-3" />
                </button>

                <button
                  type="button"
                  @click.stop="finishInlineSetup"
                  class="h-[26px] px-3 rounded-full text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-all apple-press"
                  :class="isDark
                    ? 'bg-white text-[#09090b] hover:bg-white/90'
                    : 'bg-[#111111] text-white hover:bg-black/85'"
                >
                  <Check class="w-3 h-3 stroke-[2.3]" />
                  <span>{{ pick('Done', 'Selesai') }}</span>
                </button>
              </div>
            </div>

            <!-- 2. INLINE TEXT COPY SETUP -->
            <div
              v-else-if="inlineSetup.kind === 'text' && inlineTextWidget"
              class="p-3 flex flex-col gap-2.5"
            >
              <label class="text-[11px] font-medium" :class="isDark ? 'text-white/60' : 'text-neutral-600'">
                {{ pick('Update text', 'Ubah teks') }}
              </label>
              <textarea
                rows="3"
                :value="inlineTextContent"
                @input="onInlineTextInput"
                :placeholder="pick('Write your headline or message…', 'Tulis judul atau pesanmu di sini…')"
                class="w-full p-2.5 rounded-[10px] text-[12px] leading-snug border-[0.5px] outline-none resize-none transition-colors"
                :class="isDark
                  ? 'bg-white/[0.07] border-white/[0.14] focus:border-[#0D72CB] text-white placeholder:text-white/30'
                  : 'bg-white border-black/[0.14] focus:border-[#0D72CB] text-[#111111] placeholder:text-neutral-400'"
              />
              <div class="flex items-center justify-between gap-2 pt-0.5">
                <button
                  type="button"
                  @click.stop="openInlineTargetInFullEditor"
                  class="text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
                  :class="isDark ? 'text-white/50 hover:text-white/85' : 'text-neutral-500 hover:text-[#111111]'"
                >
                  <span>{{ pick('More options', 'Pengaturan lengkap') }}</span>
                  <ArrowRight class="w-3 h-3" />
                </button>
                <button
                  type="button"
                  @click.stop="finishInlineSetup"
                  class="h-[26px] px-3 rounded-full text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-all apple-press"
                  :class="isDark
                    ? 'bg-white text-[#09090b] hover:bg-white/90'
                    : 'bg-[#111111] text-white hover:bg-black/85'"
                >
                  <Check class="w-3 h-3 stroke-[2.3]" />
                  <span>{{ pick('Done', 'Selesai') }}</span>
                </button>
              </div>
            </div>

            <!-- 3. INLINE QUICK REGISTRATION FORM PICKER (For E-Pass Missing Form) -->
            <div
              v-else-if="inlineSetup.kind === 'form'"
              class="p-3 flex flex-col gap-2.5"
            >
              <p class="text-[11.5px] leading-[16px]" :class="isDark ? 'text-white/65' : 'text-neutral-600'">
                <template v-if="isId">
                  Pilih kolom yang mau ditambahkan ke <span class="font-medium" :class="isDark ? 'text-white' : 'text-[#111111]'">Halaman {{ inlineFormTargetPageIndex + 1 }}</span> agar e-pass mencantumkan data tamu.
                </template>
                <template v-else>
                  Pick the fields to add to <span class="font-medium" :class="isDark ? 'text-white' : 'text-[#111111]'">Page {{ inlineFormTargetPageIndex + 1 }}</span> so guest passes include attendee details.
                </template>
              </p>

              <div class="flex flex-wrap gap-1.5">
                <button
                  v-for="field in inlineFormFieldOptions"
                  :key="field.key"
                  type="button"
                  @click.stop="toggleInlineFormField(field.key)"
                  class="h-[26px] px-2.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer border-[0.5px] transition-all apple-press"
                  :class="inlineFormFieldKeys.includes(field.key)
                    ? (isDark ? 'bg-[#0D72CB]/22 border-[#0D72CB]/60 text-sky-200' : 'bg-[#0D72CB]/12 border-[#0D72CB]/45 text-[#0D72CB]')
                    : (isDark ? 'bg-white/[0.05] border-white/[0.12] text-white/55 hover:text-white' : 'bg-black/[0.03] border-black/[0.10] text-neutral-600 hover:text-black')"
                >
                  <Check v-if="inlineFormFieldKeys.includes(field.key)" class="w-3 h-3 stroke-[2.3]" />
                  <span>{{ field.label }}</span>
                </button>
              </div>

              <div class="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  @click.stop="confirmInlineFormAdd(true)"
                  class="text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
                  :class="isDark ? 'text-white/50 hover:text-white/85' : 'text-neutral-500 hover:text-[#111111]'"
                >
                  <span>{{ pick('Open editor', 'Buka editor') }}</span>
                  <ArrowRight class="w-3 h-3" />
                </button>
                <button
                  type="button"
                  @click.stop="confirmInlineFormAdd(false)"
                  :disabled="inlineFormFieldKeys.length === 0"
                  class="h-[26px] px-3 rounded-full text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-all apple-press disabled:opacity-40"
                  :class="isDark
                    ? 'bg-white text-[#09090b] hover:bg-white/90'
                    : 'bg-[#111111] text-white hover:bg-black/85'"
                >
                  <Plus class="w-3 h-3 stroke-[2.2]" />
                  <span>{{ pick('Add Form', 'Tambah Form') }}</span>
                </button>
              </div>
            </div>
          </template>

          <!-- ═══ VIEW B: SMART RECOMMENDATIONS LIST ═══ -->
          <template v-else>
            <!-- Popover Header -->
            <div
              class="px-3.5 py-2.5 border-b-[0.5px] flex items-center justify-between gap-2"
              :class="isDark ? 'border-white/[0.09]' : 'border-black/[0.08]'"
            >
              <div class="flex items-center gap-2 min-w-0">
                <span
                  class="size-[7px] rounded-full shrink-0"
                  :class="pageAuditSeverity(popoverTargetPageNode.pageId) === 'blocker' ? 'bg-[#E11D48]' : 'bg-[#D97706]'"
                />
                <span class="text-[12.5px] font-medium truncate">
                  {{ pick('Page {n}', 'Halaman {n}', { n: popoverTargetPageNode.pageIndex + 1 }) }} · {{ displayPageName(popoverTargetPageNode) }}
                </span>
              </div>
              <button
                v-if="editorStore.pinnedAuditPageId === popoverTargetPageNode.pageId"
                type="button"
                @click.stop="closeAuditPopover"
                class="size-5 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                :class="isDark ? 'hover:bg-white/10 text-white/60' : 'hover:bg-black/6 text-neutral-500'"
                :aria-label="pick('Close', 'Tutup')"
              >
                <X class="w-3 h-3" />
              </button>
            </div>

            <!-- Recommended Actions List -->
            <div class="p-2.5 flex flex-col gap-2 max-h-[320px] overflow-y-auto no-scrollbar">
              <div
                v-for="issue in popoverTargetPageIssues"
                :key="issue.id"
                class="rounded-[12px] p-2.5 border flex flex-col gap-1.5"
                :class="isDark
                  ? 'bg-[#28282c] border-white/[0.10]'
                  : 'bg-[#f6f6f7] border-black/[0.08]'"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[12px] font-medium leading-snug">
                    {{ issue.title }}
                  </span>
                  <span
                    class="text-[9.5px] font-medium px-1.5 py-[1.5px] rounded-[5px] border shrink-0 leading-none"
                    :class="issue.severity === 'blocker'
                      ? (isDark ? 'bg-[#3A1921] border-rose-400/35 text-rose-200' : 'bg-[#FFF1F2] border-rose-200 text-[#BE123C]')
                      : (isDark ? 'bg-[#352915] border-amber-400/35 text-amber-200' : 'bg-[#FFFBEB] border-amber-200 text-[#B45309]')"
                  >
                    {{ issue.severity === 'blocker' ? pick('Required', 'Wajib') : pick('Check', 'Cek') }}
                  </span>
                </div>

                <p
                  class="text-[11.5px] leading-[16px]"
                  :class="isDark ? 'text-white/60' : 'text-neutral-600'"
                >
                  {{ issue.detail }}
                </p>

                <div class="flex flex-wrap items-center gap-1.5 pt-1">
                  <template v-if="issue.canQuickAddButton && !editorStore.isReadOnlyViewer">
                    <button
                      type="button"
                      @click.stop="handleQuickAddButtonFromPopover(issue.pageIndex)"
                      class="h-[26px] px-2.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-all apple-press"
                      :class="isDark
                        ? 'bg-white text-[#09090b] hover:bg-white/90'
                        : 'bg-[#111111] text-white hover:bg-black/85'"
                    >
                      <Plus class="w-3 h-3 stroke-[2.2]" />
                      <span>{{ pick('Add & Set Up Button', 'Tambah & Atur Tombol') }}</span>
                    </button>

                    <button
                      v-if="issue.canQuickAddContent"
                      type="button"
                      @click.stop="handleQuickAddContentFromPopover(issue.pageIndex)"
                      class="h-[26px] px-2.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer border-[0.5px] transition-all apple-press"
                      :class="isDark
                        ? 'bg-white/[0.08] border-white/16 text-white/85 hover:bg-white/[0.14]'
                        : 'bg-black/[0.04] border-black/12 text-[#111111] hover:bg-black/[0.08]'"
                    >
                      <Plus class="w-3 h-3 stroke-[2]" />
                      <span>{{ pick('Add Block', 'Tambah Elemen') }}</span>
                    </button>
                  </template>

                  <button
                    v-else-if="issue.canQuickAddForm && !editorStore.isReadOnlyViewer"
                    type="button"
                    @click.stop="handleQuickAddFormFromPopover(issue.pageIndex)"
                    class="h-[26px] px-2.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-all apple-press"
                    :class="isDark
                      ? 'bg-white text-[#09090b] hover:bg-white/90'
                      : 'bg-[#111111] text-white hover:bg-black/85'"
                  >
                    <Plus class="w-3 h-3 stroke-[2.2]" />
                    <span>{{ pick('Add & Set Up Form', 'Tambah & Atur Form') }}</span>
                  </button>

                  <button
                    v-else-if="issue.canQuickAddContent && !editorStore.isReadOnlyViewer"
                    type="button"
                    @click.stop="handleQuickAddContentFromPopover(issue.pageIndex)"
                    class="h-[26px] px-2.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-all apple-press"
                    :class="isDark
                      ? 'bg-white text-[#09090b] hover:bg-white/90'
                      : 'bg-[#111111] text-white hover:bg-black/85'"
                  >
                    <Plus class="w-3 h-3 stroke-[2.2]" />
                    <span>{{ pick('Add Content', 'Tambah Konten') }}</span>
                  </button>

                  <button
                    v-else
                    type="button"
                    @click.stop="handleFixIssue(issue)"
                    class="h-[26px] px-2.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-all apple-press"
                    :class="isDark
                      ? 'bg-white text-[#09090b] hover:bg-white/90'
                      : 'bg-[#111111] text-white hover:bg-black/85'"
                  >
                    <Plus
                      v-if="issue.autoFixKind && ['add_ending_thankyou', 'add_ending_epass', 'add_ending_queue', 'add_contact_fields', 'add_goal_form_step', 'add_ticket_pdf', 'complete_goal_flow'].includes(issue.autoFixKind)"
                      class="w-3 h-3 stroke-[2.2]"
                    />
                    <span>{{ issue.fixLabel }}</span>
                    <ArrowRight
                      v-if="!issue.autoFixKind || !['add_ending_thankyou', 'add_ending_epass', 'add_ending_queue', 'add_contact_fields', 'add_goal_form_step', 'add_ticket_pdf', 'complete_goal_flow'].includes(issue.autoFixKind)"
                      class="w-3 h-3"
                    />
                  </button>

                  <!-- Soft Warning Acknowledgement: only shown on amber Check notes (never Required blockers!) -->
                  <button
                    v-if="issue.severity === 'warning' && !editorStore.isReadOnlyViewer"
                    type="button"
                    @click.stop="handleIgnoreIssue(issue)"
                    class="h-[26px] px-2.5 rounded-full text-[11px] font-medium inline-flex items-center cursor-pointer border-[0.5px] transition-all apple-press"
                    :class="isDark
                      ? 'bg-white/[0.06] border-white/[0.14] text-white/65 hover:text-white hover:bg-white/[0.12]'
                      : 'bg-black/[0.03] border-black/[0.10] text-neutral-600 hover:text-black hover:bg-black/[0.07]'"
                    :title="pick('Ignore this check if this setup is intentional', 'Abaikan catatan ini jika memang disengaja')"
                  >
                    {{ pick('Ignore', 'Abaikan') }}
                  </button>
                </div>
              </div>
            </div>
          </template>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onUnmounted } from 'vue';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronLeft,
  Copy,
  CornerUpLeft,
  Download,
  ExternalLink,
  Layers,
  Plus,
  Ticket,
  Trash2,
  Unlink,
  X
} from 'lucide-vue-next';
import { useEditorStore, inferPageName } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import MobileArtboard from './MobileArtboard.vue';
import EmailArtboard from './EmailArtboard.vue';
import TicketArtboard from './TicketArtboard.vue';
import FocusBlueSheenBorder from '../common/FocusBlueSheenBorder.vue';
import type { AuditIssue } from '../../utils/campaignAudit.ts';
import { normalizeCtaAction } from './ctaActions.ts';
import {
  buildPageFlowLayout,
  buildRopePath,
  traceRouteJourney,
  type FlowEdge,
  type FlowPageNode,
  type FlowPort,
  type FlowTerminalNode
} from '../../utils/pageFlowGraph.ts';

const emit = defineEmits<{
  (e: 'select', index: number): void;
  (e: 'open-edit', index: number): void;
}>();

const editorStore = useEditorStore();
const themeStore = useThemeStore();
const { pick, isId } = useI18n();
const isDark = computed(() => themeStore.isDark);
const uiInverseScale = computed(() => {
  const z = Math.max(editorStore.zoomLevel || 85, 35);
  return Math.min(1.5, Math.max(0.62, 100 / z));
});

const boardRef = ref<HTMLElement | null>(null);
const hoveredEdgeId = ref<string | null>(null);
const activeRouteEdgeId = ref<string | null>(null);
const traceReplayKey = ref(0);

// Inline page rename state
const renamingPageIndex = ref<number | null>(null);
const renameDraft = ref('');
const renameInputRef = ref<HTMLInputElement[] | HTMLInputElement | null>(null);

const layout = computed(() => buildPageFlowLayout(editorStore.pages));

const renderedEdges = computed(() =>
  layout.value.edges.map((edge) => ({
    ...edge,
    path: buildRopePath(edge.sourceX, edge.sourceY, edge.targetX, edge.targetY, edge.isBackEdge)
  }))
);

// Full traced journey whenever user clicks a route pill (e.g., YES or NO)
const activeTrace = computed(() => {
  if (!activeRouteEdgeId.value) {
    return {
      edgeIds: new Set<string>(),
      pageIds: new Set<string>(),
      terminalIds: new Set<string>(),
      destinationPageIds: new Set<string>(),
      destinationTerminalIds: new Set<string>()
    };
  }
  return traceRouteJourney(layout.value, activeRouteEdgeId.value);
});

const hasActiveTrace = computed(() => activeTrace.value.edgeIds.size > 0);

// 16-Layer Center-Aligned Feathered Apple Blue Sheen (Exact StudioCardCarousel / FocusBlueSheenBorder optical math)
const SHEEN_LAYER_COUNT = 16;
const SHEEN_MAX_SPAN = 34;
const SHEEN_MIN_SPAN = 3.5;

const SHEEN_SPECS = Array.from({ length: SHEEN_LAYER_COUNT }, (_, i) => {
  const k = i / (SHEEN_LAYER_COUNT - 1);
  const len = SHEEN_MAX_SPAN - (SHEEN_MAX_SPAN - SHEEN_MIN_SPAN) * Math.pow(k, 0.92);
  const alpha = 0.055 + 0.095 * Math.pow(k, 1.25);
  return {
    len,
    alpha: alpha.toFixed(3),
    dashArray: `${len.toFixed(2)} 145`,
    k
  };
});

function lerpHex(hexA: string, hexB: string, t: number): string {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
  const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * t);
  return `rgb(${r},${g},${bl})`;
}

const focusSheenLayers = computed(() => {
  const edgeColor = isDark.value ? '#1D4ED8' : '#60A5FA';
  const midColor = isDark.value ? '#0D72CB' : '#2563EB';
  const coreColor = isDark.value ? '#DBEAFE' : '#0D72CB';
  return SHEEN_SPECS.map((spec) => ({
    ...spec,
    color:
      spec.k < 0.55
        ? lerpHex(edgeColor, midColor, spec.k / 0.55)
        : lerpHex(midColor, coreColor, (spec.k - 0.55) / 0.45)
  }));
});

const sheenHead = ref(-20);
const sheenOpacity = ref(0);
let sheenRafId = 0;

function cancelSheenSweep() {
  if (sheenRafId) {
    cancelAnimationFrame(sheenRafId);
    sheenRafId = 0;
  }
}

function easeAppleInOut(t: number): number {
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function runAppleSheenSweep() {
  cancelSheenSweep();
  const durationMs = 1150;
  const startTime = performance.now();
  sheenHead.value = -16;
  sheenOpacity.value = 0;

  const tick = (now: number) => {
    const raw = Math.min(1, (now - startTime) / durationMs);
    const eased = easeAppleInOut(raw);
    sheenHead.value = -16 + eased * 132; // -16 → 116 smoothly

    // Smooth optical fade-in at departure and dissolve on arrival
    if (raw < 0.14) {
      sheenOpacity.value = raw / 0.14;
    } else if (raw > 0.78) {
      sheenOpacity.value = Math.max(0, (1 - raw) / 0.22);
    } else {
      sheenOpacity.value = 1;
    }

    if (raw < 1) {
      sheenRafId = requestAnimationFrame(tick);
    } else {
      sheenOpacity.value = 0;
      sheenRafId = 0;
    }
  };

  sheenRafId = requestAnimationFrame(tick);
}

function layerDashOffset(len: number): string {
  return (len / 2 - sheenHead.value).toFixed(2);
}

onUnmounted(() => {
  cancelSheenSweep();
  cancelAuditCloseTimer();
  cancelPopoverTrackRaf();
});

const incomingPageIds = computed(() => {
  const set = new Set<string>();
  for (const e of layout.value.edges) {
    if (e.targetPageId) set.add(e.targetPageId);
  }
  return set;
});

const connectedPortIds = computed(() => {
  const set = new Set<string>();
  for (const e of layout.value.edges) {
    set.add(e.port.id);
  }
  return set;
});

function hasIncomingEdge(pageId: string): boolean {
  return incomingPageIds.value.has(pageId);
}

function outgoingConnectedPorts(node: FlowPageNode): FlowPort[] {
  return node.ports.filter(p => connectedPortIds.value.has(p.id));
}

function isEdgeInActiveTrace(edgeId: string): boolean {
  return activeTrace.value.edgeIds.has(edgeId);
}

function isEdgeHovered(edgeId: string): boolean {
  return hoveredEdgeId.value === edgeId;
}

const cardEls = new Map<string, HTMLElement>();
function setCardEl(pageId: string, el: HTMLElement | null) {
  if (el) cardEls.set(pageId, el);
  else cardEls.delete(pageId);
}

type InlineSetupState =
  | { kind: 'button'; anchorPageId: string; pageIndex: number; widgetId: string }
  | { kind: 'text'; anchorPageId: string; pageIndex: number; widgetId: string }
  | { kind: 'form'; anchorPageId: string; epassPageIndex: number };

const inlineFormFieldOptions = computed(() => [
  { key: 'name', label: pick('Full Name', 'Nama Lengkap') },
  { key: 'email', label: pick('Email', 'Email') },
  { key: 'phone', label: pick('WhatsApp', 'WhatsApp') },
  { key: 'instagram', label: pick('Instagram', 'Instagram') }
]);

const hoveredAuditPageId = ref<string | null>(null);
const inlineSetup = ref<InlineSetupState | null>(null);
const inlineFormFieldKeys = ref<string[]>(['name', 'email', 'phone']);
const auditPopoverStyle = ref<Record<string, string> | null>(null);
const auditSheenKeys = ref<Record<string, number>>({});
let auditCloseTimer: ReturnType<typeof setTimeout> | null = null;
let popoverTrackRafId = 0;

function cancelPopoverTrackRaf() {
  if (popoverTrackRafId) {
    cancelAnimationFrame(popoverTrackRafId);
    popoverTrackRafId = 0;
  }
}

function pulseAuditSheen(pageId: string) {
  auditSheenKeys.value = {
    ...auditSheenKeys.value,
    [pageId]: (auditSheenKeys.value[pageId] || 0) + 1
  };
}

const activeAuditPageId = computed(() =>
  inlineSetup.value?.anchorPageId || editorStore.pinnedAuditPageId || hoveredAuditPageId.value
);

const popoverTargetPageNode = computed(() => {
  if (!activeAuditPageId.value) return null;
  return layout.value.nodes.find(n => n.pageId === activeAuditPageId.value) || null;
});

const popoverTargetPageIssues = computed(() => {
  if (!activeAuditPageId.value) return [];
  return editorStore.campaignAuditReport.issuesByPageId[activeAuditPageId.value] || [];
});

const showAuditPopover = computed(() => {
  if (!popoverTargetPageNode.value || !auditPopoverStyle.value) return false;
  if (inlineSetup.value) return true;
  return popoverTargetPageIssues.value.length > 0;
});

function positionAuditPopover(pageId: string) {
  const el = cardEls.get(pageId);
  if (!el) return;
  const r = el.getBoundingClientRect();
  const popW = inlineSetup.value ? 314 : 296;
  const estH = inlineSetup.value ? 360 : 250;
  const gap = 14;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // Prefer placing neatly to the right of the card; flip left if near right viewport edge
  let left = r.right + gap;
  if (left + popW > vw - 16) {
    left = Math.max(16, r.left - popW - gap);
  }
  const top = Math.min(Math.max(58, r.top - 6), Math.max(58, vh - estH));
  auditPopoverStyle.value = {
    left: `${Math.round(left)}px`,
    top: `${Math.round(top)}px`
  };
}

function trackPopoverDuringPan(pageId: string, durationMs = 340) {
  cancelPopoverTrackRaf();
  const start = performance.now();
  const step = (now: number) => {
    positionAuditPopover(pageId);
    if (now - start < durationMs && activeAuditPageId.value === pageId) {
      popoverTrackRafId = requestAnimationFrame(step);
    } else {
      popoverTrackRafId = 0;
    }
  };
  popoverTrackRafId = requestAnimationFrame(step);
}

watch(activeAuditPageId, (id) => {
  if (id) {
    pulseAuditSheen(id);
    nextTick(() => {
      positionAuditPopover(id);
      trackPopoverDuringPan(id);
    });
  } else {
    cancelPopoverTrackRaf();
    auditPopoverStyle.value = null;
  }
});

watch(
  () => editorStore.pinnedAuditPageId,
  (val) => {
    if (!val && inlineSetup.value) {
      inlineSetup.value = null;
    }
  }
);

watch(
  () => [editorStore.panX, editorStore.panY, editorStore.zoomLevel, inlineSetup.value?.kind],
  () => {
    const id = activeAuditPageId.value;
    if (id) {
      trackPopoverDuringPan(id);
    }
  }
);

function cancelAuditCloseTimer() {
  if (auditCloseTimer) {
    clearTimeout(auditCloseTimer);
    auditCloseTimer = null;
  }
}

function onAuditBadgeEnter(pageId: string) {
  if (inlineSetup.value) return;
  cancelAuditCloseTimer();
  hoveredAuditPageId.value = pageId;
  positionAuditPopover(pageId);
}

function onAuditBadgeLeave() {
  if (editorStore.pinnedAuditPageId || inlineSetup.value) return;
  cancelAuditCloseTimer();
  auditCloseTimer = setTimeout(() => {
    hoveredAuditPageId.value = null;
  }, 190);
}

function onAuditPopoverLeave() {
  if (editorStore.pinnedAuditPageId || inlineSetup.value) return;
  cancelAuditCloseTimer();
  auditCloseTimer = setTimeout(() => {
    hoveredAuditPageId.value = null;
  }, 160);
}

function onAuditBadgeClick(pageId: string) {
  cancelAuditCloseTimer();
  inlineSetup.value = null;
  if (editorStore.pinnedAuditPageId === pageId) {
    editorStore.pinnedAuditPageId = null;
    hoveredAuditPageId.value = null;
    return;
  }
  const node = layout.value.nodes.find(n => n.pageId === pageId);
  if (node) {
    editorStore.selectPage(node.pageIndex);
  }
  editorStore.pinnedAuditPageId = pageId;
  positionAuditPopover(pageId);
  trackPopoverDuringPan(pageId);
}

function closeAuditPopover() {
  cancelAuditCloseTimer();
  cancelPopoverTrackRaf();
  inlineSetup.value = null;
  editorStore.pinnedAuditPageId = null;
  hoveredAuditPageId.value = null;
}

function backToAuditNotes() {
  const anchorId = inlineSetup.value?.anchorPageId || null;
  inlineSetup.value = null;
  if (anchorId) {
    editorStore.pinnedAuditPageId = anchorId;
    nextTick(() => positionAuditPopover(anchorId));
  }
}

function finishInlineSetup() {
  const anchorId = inlineSetup.value?.anchorPageId || null;
  inlineSetup.value = null;
  if (anchorId && pageAuditIssues(anchorId).length > 0) {
    editorStore.pinnedAuditPageId = anchorId;
    nextTick(() => positionAuditPopover(anchorId));
  } else {
    closeAuditPopover();
  }
}

// ─── Inline Quick-Setup Computed Helpers ────────────────────────────────────
const inlineSetupTitle = computed(() => {
  const s = inlineSetup.value;
  if (!s) return '';
  if (s.kind === 'button') return pick('Set Up Button · Page {n}', 'Atur Tombol · Halaman {n}', { n: s.pageIndex + 1 });
  if (s.kind === 'text') return pick('Edit Text · Page {n}', 'Edit Teks · Halaman {n}', { n: s.pageIndex + 1 });
  return pick('Quick Registration Form', 'Form Pendaftaran Cepat');
});

const inlineButtonWidget = computed(() => {
  const s = inlineSetup.value;
  if (!s || s.kind !== 'button') return null;
  const page = editorStore.pages[s.pageIndex];
  return page?.widget_tree.find(w => w.id === s.widgetId) || null;
});

const isInlineButtonHero = computed(() => inlineButtonWidget.value?.type === 'HeroDrop');
const isInlineButtonVerification = computed(() => inlineButtonWidget.value?.type === 'AccessVerification');
const isInlineButtonMenuCatalog = computed(() => inlineButtonWidget.value?.type === 'MenuCatalog');
const isInlineButtonEngraving = computed(() => inlineButtonWidget.value?.type === 'EngravingOrder');

const inlineButtonLayout = computed<'single' | 'dual'>(() =>
  !isInlineButtonVerification.value && !isInlineButtonMenuCatalog.value && !isInlineButtonEngraving.value && inlineButtonWidget.value?.props?.layoutMode === 'dual' ? 'dual' : 'single'
);

const inlinePrimaryVariant = computed<'black' | 'white'>(() => {
  if (isInlineButtonEngraving.value) {
    return inlineButtonWidget.value?.props?.primaryButtonVariant === 'white' ? 'white' : 'black';
  }
  return (inlineButtonWidget.value?.props?.buttonVariant || inlineButtonWidget.value?.props?.variant) === 'white' ? 'white' : 'black';
});

const inlineSecondaryVariant = computed<'black' | 'white'>(() =>
  inlineButtonWidget.value?.props?.secondaryVariant === 'black' ? 'black' : 'white'
);

const inlinePrimaryLabel = computed(() => {
  const w = inlineButtonWidget.value;
  if (!w) return '';
  if (w.type === 'AccessVerification') {
    return String(w.props?.buttonLabel ?? w.props?.label ?? 'VERIFY & CONTINUE');
  }
  if (w.type === 'MenuCatalog') {
    return String(w.props?.buttonLabel ?? w.props?.label ?? w.props?.ctaLabel ?? 'JOIN QUEUE');
  }
  if (w.type === 'EngravingOrder') {
    return String(w.props?.confirmLabel ?? 'CONFIRM');
  }
  if (w.type === 'HeroDrop') {
    return String(w.props?.buttonText ?? w.props?.ctaLabel ?? w.props?.label ?? '');
  }
  return String(w.props?.label ?? w.props?.buttonText ?? '');
});

const inlineSecondaryLabel = computed(() =>
  String(inlineButtonWidget.value?.props?.secondaryLabel ?? 'NO')
);

const inlinePrimaryUrl = computed(() => {
  const w = inlineButtonWidget.value;
  if (!w) return '';
  return String(w.props?.url ?? w.props?.ctaUrl ?? '');
});

const inlineSecondaryUrl = computed(() =>
  String(inlineButtonWidget.value?.props?.secondaryUrl ?? '')
);

const inlineDestinationOptions = computed(() => {
  const s = inlineSetup.value;
  const currentIdx = s && s.kind === 'button' ? s.pageIndex : -1;
  const currentPageId = currentIdx >= 0 ? editorStore.pages[currentIdx]?.id : '';
  const opts: { value: string; label: string }[] = [
    { value: 'next', label: pick('Next page (auto)', 'Halaman berikutnya (otomatis)') }
  ];
  editorStore.pages.forEach((p, idx) => {
    if (p.kind === 'ticket' || p.kind === 'email' || p.id === currentPageId) return;
    const name = p.page_name && p.page_name !== 'Untitled Page' ? p.page_name : inferPageName(p, idx);
    opts.push({ value: `page::${p.id}`, label: pick('Page {n} · {name}', 'Halaman {n} · {name}', { n: idx + 1, name }) });
  });
  if (!isInlineButtonVerification.value && !isInlineButtonMenuCatalog.value && !isInlineButtonEngraving.value) {
    opts.push({ value: 'link', label: pick('External link', 'Tautan eksternal') });
    opts.push({ value: 'modal', label: pick('Pop-up window', 'Jendela pop-up') });
  }
  return opts;
});

const inlinePrimaryActionValue = computed(() => {
  const w = inlineButtonWidget.value;
  if (!w) return 'next';
  if (w.type === 'AccessVerification' || w.type === 'MenuCatalog' || w.type === 'EngravingOrder') {
    const target = String(w.props?.targetPageId || w.props?.ctaTargetPageId || '').trim();
    if (target && target !== 'next') return `page::${target}`;
    return 'next';
  }
  const act = normalizeCtaAction(w.props?.actionType ?? w.props?.ctaActionType) || 'submit';
  if (act === 'link') return 'link';
  if (act === 'modal') return 'modal';
  const target = String(w.props?.targetPageId || w.props?.ctaTargetPageId || '').trim();
  if (target && target !== 'next') return `page::${target}`;
  return 'next';
});

const inlineSecondaryActionValue = computed(() => {
  const w = inlineButtonWidget.value;
  if (!w) return 'modal';
  const act = normalizeCtaAction(w.props?.secondaryActionType) || 'modal';
  if (act === 'link') return 'link';
  if (act === 'modal') return 'modal';
  const target = String(w.props?.secondaryTargetPageId || '').trim();
  if (target && target !== 'next') return `page::${target}`;
  return 'next';
});

const inlineVerificationNeedsNextPage = computed(() => {
  const s = inlineSetup.value;
  const w = inlineButtonWidget.value;
  if (!s || s.kind !== 'button' || !w || w.type !== 'AccessVerification') return false;
  const target = String(w.props?.targetPageId || w.props?.ctaTargetPageId || '').trim();
  if (target && target !== 'next') {
    const exists = editorStore.pages.some(p => p.id === target && p.kind !== 'ticket' && p.kind !== 'email' && p.id !== editorStore.pages[s.pageIndex]?.id);
    if (exists) return false;
  }
  const nextPage = editorStore.pages[s.pageIndex + 1];
  return !(nextPage && nextPage.kind !== 'ticket' && nextPage.kind !== 'email');
});

function addNextPageForInlineVerification() {
  const s = inlineSetup.value;
  if (!s || s.kind !== 'button') return;
  const newPage = editorStore.insertPageAt(s.pageIndex + 1);
  if (newPage?.id) {
    const sourceIdx = editorStore.pages.findIndex(p => p.id === s.anchorPageId);
    editorStore.updateWidgetPropsOnPage(
      sourceIdx >= 0 ? sourceIdx : s.pageIndex,
      s.widgetId,
      {
        targetPageId: newPage.id,
        ctaTargetPageId: newPage.id
      },
      { syncFlowOrder: true }
    );
    finishInlineSetup();
  }
}

function patchInlineButton(patch: Record<string, any>, opts: { syncFlowOrder?: boolean } = {}) {
  const s = inlineSetup.value;
  if (!s || s.kind !== 'button') return;
  const sourceIdx = editorStore.pages.findIndex(p => p.id === s.anchorPageId);
  const resolvedIdx = sourceIdx >= 0 ? sourceIdx : s.pageIndex;
  editorStore.updateWidgetPropsOnPage(resolvedIdx, s.widgetId, patch, opts);
  if (opts.syncFlowOrder) {
    const nextIdx = editorStore.pages.findIndex(p => p.id === s.anchorPageId);
    if (nextIdx >= 0 && inlineSetup.value && inlineSetup.value.kind === 'button') {
      inlineSetup.value = { ...inlineSetup.value, pageIndex: nextIdx };
    }
    nextTick(() => {
      positionAuditPopover(s.anchorPageId);
    });
  }
}

function setInlineButtonLayout(mode: 'single' | 'dual') {
  const w = inlineButtonWidget.value;
  if (!w) return;
  patchInlineButton({
    layoutMode: mode,
    secondaryLabel: w.props?.secondaryLabel || 'NO',
    secondaryVariant: w.props?.secondaryVariant || 'white',
    secondaryActionType: w.props?.secondaryActionType || 'modal',
    secondaryOpenInNewTab: w.props?.secondaryOpenInNewTab ?? true,
    dualOrientation: w.props?.dualOrientation || 'horizontal',
    ...(isInlineButtonHero.value ? { isCtaEnabled: true, showButton: true } : {})
  });
}

function setInlineButtonVariant(slot: 'primary' | 'secondary', variant: 'black' | 'white') {
  if (slot === 'primary') {
    patchInlineButton(
      isInlineButtonVerification.value
        ? { buttonVariant: variant, variant }
        : isInlineButtonEngraving.value
          ? { primaryButtonVariant: variant }
          : { variant }
    );
  } else {
    patchInlineButton({ secondaryVariant: variant });
  }
}

function onInlinePrimaryLabelInput(e: Event) {
  const val = (e.target as HTMLInputElement).value;
  if (isInlineButtonVerification.value || isInlineButtonMenuCatalog.value) {
    patchInlineButton({ buttonLabel: val, label: val });
  } else if (isInlineButtonEngraving.value) {
    patchInlineButton({ confirmLabel: val });
  } else if (isInlineButtonHero.value) {
    patchInlineButton({ buttonText: val, ctaLabel: val, label: val });
  } else {
    patchInlineButton({ label: val });
  }
}

function onInlineSecondaryLabelInput(e: Event) {
  patchInlineButton({ secondaryLabel: (e.target as HTMLInputElement).value });
}

function onInlinePrimaryActionChange(e: Event) {
  const val = (e.target as HTMLSelectElement).value;
  if (isInlineButtonVerification.value || isInlineButtonMenuCatalog.value || isInlineButtonEngraving.value) {
    const pid = val.startsWith('page::') ? val.slice(6) : '';
    patchInlineButton({ targetPageId: pid, ctaTargetPageId: pid }, { syncFlowOrder: true });
    return;
  }
  if (val === 'link') {
    patchInlineButton(
      isInlineButtonHero.value
        ? { actionType: 'link', ctaActionType: 'link' }
        : { actionType: 'link' },
      { syncFlowOrder: true }
    );
  } else if (val === 'modal') {
    patchInlineButton(
      isInlineButtonHero.value
        ? { actionType: 'modal', ctaActionType: 'modal' }
        : { actionType: 'modal' },
      { syncFlowOrder: true }
    );
  } else if (val.startsWith('page::')) {
    const pid = val.slice(6);
    patchInlineButton(
      isInlineButtonHero.value
        ? { actionType: 'submit', ctaActionType: 'submit', targetPageId: pid, ctaTargetPageId: pid }
        : { actionType: 'submit', targetPageId: pid },
      { syncFlowOrder: true }
    );
  } else {
    patchInlineButton(
      isInlineButtonHero.value
        ? { actionType: 'submit', ctaActionType: 'submit', targetPageId: '', ctaTargetPageId: '' }
        : { actionType: 'submit', targetPageId: '' },
      { syncFlowOrder: true }
    );
  }
}

function onInlineSecondaryActionChange(e: Event) {
  const val = (e.target as HTMLSelectElement).value;
  if (val === 'link') {
    patchInlineButton({ secondaryActionType: 'link' }, { syncFlowOrder: true });
  } else if (val === 'modal') {
    patchInlineButton({ secondaryActionType: 'modal' }, { syncFlowOrder: true });
  } else if (val.startsWith('page::')) {
    patchInlineButton({ secondaryActionType: 'submit', secondaryTargetPageId: val.slice(6) }, { syncFlowOrder: true });
  } else {
    patchInlineButton({ secondaryActionType: 'submit', secondaryTargetPageId: '' }, { syncFlowOrder: true });
  }
}

function onInlinePrimaryUrlInput(e: Event) {
  const val = (e.target as HTMLInputElement).value;
  patchInlineButton(isInlineButtonHero.value ? { url: val, ctaUrl: val } : { url: val });
}

function onInlineSecondaryUrlInput(e: Event) {
  patchInlineButton({ secondaryUrl: (e.target as HTMLInputElement).value });
}

// Inline Text Helpers
const inlineTextWidget = computed(() => {
  const s = inlineSetup.value;
  if (!s || s.kind !== 'text') return null;
  return editorStore.pages[s.pageIndex]?.widget_tree.find(w => w.id === s.widgetId) || null;
});

const inlineTextContent = computed(() =>
  String(inlineTextWidget.value?.props?.content ?? inlineTextWidget.value?.props?.text ?? '')
);

function onInlineTextInput(e: Event) {
  const s = inlineSetup.value;
  if (!s || s.kind !== 'text') return;
  const val = (e.target as HTMLTextAreaElement).value;
  editorStore.updateWidgetPropsOnPage(s.pageIndex, s.widgetId, { content: val, text: val });
}

// Inline Form Helpers
const inlineFormTargetPageIndex = computed(() => {
  const s = inlineSetup.value;
  if (!s || s.kind !== 'form') return 0;
  for (let i = s.epassPageIndex - 1; i >= 0; i--) {
    if (editorStore.pages[i] && editorStore.pages[i].kind !== 'ticket') return i;
  }
  return Math.max(0, editorStore.pages.findIndex(p => p.kind !== 'ticket'));
});

function toggleInlineFormField(key: string) {
  if (inlineFormFieldKeys.value.includes(key)) {
    inlineFormFieldKeys.value = inlineFormFieldKeys.value.filter(k => k !== key);
  } else {
    inlineFormFieldKeys.value = [...inlineFormFieldKeys.value, key];
  }
}

function confirmInlineFormAdd(openInEditor: boolean) {
  const s = inlineSetup.value;
  if (!s || s.kind !== 'form') return;
  const res = editorStore.addRegistrationFormWithFields(s.epassPageIndex, inlineFormFieldKeys.value);
  if (!res) return;
  if (openInEditor) {
    if (editorStore.isReviewGateMode) {
      editorStore.returnToReviewPending = true;
    }
    closeAuditPopover();
    editorStore.focusPage(res.pageIndex);
    editorStore.selectWidget(res.widgetId);
    editorStore.openFormSidebar();
  } else {
    editorStore.selectPage(res.pageIndex);
    finishInlineSetup();
  }
}

function openInlineTargetInFullEditor() {
  const s = inlineSetup.value;
  if (!s) return;
  if (editorStore.isReviewGateMode) {
    editorStore.returnToReviewPending = true;
  }
  closeAuditPopover();
  if (s.kind === 'button') {
    const w = editorStore.pages[s.pageIndex]?.widget_tree.find(item => item.id === s.widgetId);
    editorStore.focusPage(s.pageIndex);
    editorStore.selectWidget(s.widgetId);
    if (w?.type === 'HeroDrop') {
      editorStore.openMediaSidebar();
    } else if (w?.type === 'AccessVerification') {
      editorStore.openVerificationSidebar();
    } else if (w?.type === 'MenuCatalog') {
      editorStore.openMenuCatalogSidebar();
    } else if (w?.type === 'EngravingOrder') {
      editorStore.openEngravingSidebar();
    } else {
      editorStore.openButtonSidebar();
    }
  } else if (s.kind === 'text') {
    editorStore.focusPage(s.pageIndex);
    editorStore.selectWidget(s.widgetId);
    editorStore.openTextSidebar();
  }
}

// ─── Smart Popover Action Handlers (Inline first, Editor only for visual work) ──
function handleQuickAddButtonFromPopover(pageIndex: number) {
  cancelAuditCloseTimer();
  const page = editorStore.pages[pageIndex];
  if (!page) return;
  const newBtnId = editorStore.createButtonForInlineSetup(pageIndex);
  if (!newBtnId) return;
  editorStore.selectPage(pageIndex);
  editorStore.pinnedAuditPageId = page.id;
  inlineSetup.value = {
    kind: 'button',
    anchorPageId: page.id,
    pageIndex,
    widgetId: newBtnId
  };
  nextTick(() => {
    positionAuditPopover(page.id);
    trackPopoverDuringPan(page.id);
  });
}

function handleQuickAddFormFromPopover(pageIndex: number) {
  cancelAuditCloseTimer();
  const page = editorStore.pages[pageIndex];
  if (!page) return;
  inlineFormFieldKeys.value = ['name', 'email', 'phone'];
  editorStore.selectPage(pageIndex);
  editorStore.pinnedAuditPageId = page.id;
  inlineSetup.value = {
    kind: 'form',
    anchorPageId: page.id,
    epassPageIndex: pageIndex
  };
  nextTick(() => {
    positionAuditPopover(page.id);
    trackPopoverDuringPan(page.id);
  });
}

function handleQuickAddContentFromPopover(pageIndex: number) {
  closeAuditPopover();
  editorStore.openAddContentOnPage(pageIndex);
}

function handleIgnoreIssue(issue: AuditIssue) {
  editorStore.ignoreAuditIssue(issue.id);
  if (pageAuditIssues(issue.pageId).length === 0) {
    closeAuditPopover();
  }
}

function handleFixIssue(issue: AuditIssue) {
  // 1-Click Goal-Aware Auto-Fixes (stay right inside Pre-Flight Overview & watch routes wire live!)
  if (!editorStore.isReadOnlyViewer && issue.autoFixKind) {
    if (issue.autoFixKind === 'adapt_goal_flow') {
      closeAuditPopover();
      editorStore.adaptCampaignFlowToGoal(editorStore.campaignAuditReport.effectiveGoal);
      return;
    }
    if (issue.autoFixKind === 'swap_to_epass') {
      closeAuditPopover();
      editorStore.swapPassPageToGoal(issue.pageIndex, 'epass');
      return;
    }
    if (issue.autoFixKind === 'swap_to_queue_pass') {
      closeAuditPopover();
      editorStore.swapPassPageToGoal(issue.pageIndex, 'queue');
      return;
    }
    if (issue.autoFixKind === 'complete_goal_flow') {
      closeAuditPopover();
      editorStore.completeGoalFlowFromPage(issue.pageIndex, editorStore.campaignAuditReport.effectiveGoal);
      return;
    }
    if (issue.autoFixKind === 'add_ending_epass') {
      closeAuditPopover();
      editorStore.autoAddGoalEndingPage(issue.pageIndex, 'epass');
      return;
    }
    if (issue.autoFixKind === 'add_ending_queue') {
      closeAuditPopover();
      editorStore.autoAddGoalEndingPage(issue.pageIndex, 'queue');
      return;
    }
    if (issue.autoFixKind === 'add_ending_thankyou') {
      closeAuditPopover();
      editorStore.autoAddGoalEndingPage(issue.pageIndex, 'thankyou');
      return;
    }
    if (issue.autoFixKind === 'add_contact_fields' && issue.widgetId) {
      editorStore.autoAddMissingContactFields(issue.pageIndex, issue.widgetId);
      if (pageAuditIssues(issue.pageId).length === 0) {
        closeAuditPopover();
      }
      return;
    }
    if (issue.autoFixKind === 'add_goal_form_step') {
      closeAuditPopover();
      editorStore.autoAddGoalFormStep(issue.pageIndex);
      return;
    }
    if (issue.autoFixKind === 'add_ticket_pdf') {
      editorStore.ensureTicketPage();
      editorStore.showToast(pick('Added a downloadable PDF Ticket page.', 'Halaman Tiket PDF berhasil ditambahkan.'));
      if (pageAuditIssues(issue.pageId).length === 0) {
        closeAuditPopover();
      }
      return;
    }
  }

  // Fast inline button fixes stay right inside Pre-Flight Overview!
  if (
    !editorStore.isReadOnlyViewer &&
    issue.widgetId &&
    (issue.widgetType === 'ActionButton' || issue.widgetType === 'HeroDrop' || issue.widgetType === 'AccessVerification') &&
    ['dead_end_button', 'empty_url', 'broken_target', 'self_loop', 'duplicate_dual_route'].includes(issue.code)
  ) {
    const page = editorStore.pages[issue.pageIndex];
    if (page) {
      editorStore.selectPage(issue.pageIndex);
      editorStore.pinnedAuditPageId = page.id;
      inlineSetup.value = {
        kind: 'button',
        anchorPageId: page.id,
        pageIndex: issue.pageIndex,
        widgetId: issue.widgetId
      };
      nextTick(() => {
        positionAuditPopover(page.id);
        trackPopoverDuringPan(page.id);
      });
      return;
    }
  }

  // Unreachable page with a preceding page button -> open inline button target picker on that preceding page!
  if (
    !editorStore.isReadOnlyViewer &&
    issue.code === 'unreachable_page' &&
    issue.linkFromPageIndex !== undefined &&
    issue.linkFromWidgetId
  ) {
    const linkPage = editorStore.pages[issue.linkFromPageIndex];
    if (linkPage) {
      editorStore.selectPage(issue.linkFromPageIndex);
      editorStore.pinnedAuditPageId = linkPage.id;
      inlineSetup.value = {
        kind: 'button',
        anchorPageId: linkPage.id,
        pageIndex: issue.linkFromPageIndex,
        widgetId: issue.linkFromWidgetId
      };
      nextTick(() => {
        positionAuditPopover(linkPage.id);
        trackPopoverDuringPan(linkPage.id);
      });
      return;
    }
  }

  // Placeholder text -> fast inline copy editor right in Pre-Flight!
  if (
    !editorStore.isReadOnlyViewer &&
    issue.code === 'default_placeholder_text' &&
    issue.widgetId
  ) {
    const page = editorStore.pages[issue.pageIndex];
    if (page) {
      editorStore.selectPage(issue.pageIndex);
      editorStore.pinnedAuditPageId = page.id;
      inlineSetup.value = {
        kind: 'text',
        anchorPageId: page.id,
        pageIndex: issue.pageIndex,
        widgetId: issue.widgetId
      };
      nextTick(() => {
        positionAuditPopover(page.id);
        trackPopoverDuringPan(page.id);
      });
      return;
    }
  }

  // Visual/canvas-heavy fixes jump smoothly into the Editor (with "← Return to Review" in header!)
  closeAuditPopover();
  editorStore.openIssueForFix(issue);
}

function pageAuditIssues(pageId: string): AuditIssue[] {
  return editorStore.campaignAuditReport.issuesByPageId[pageId] || [];
}

function pageAuditSeverity(pageId: string): 'blocker' | 'warning' | null {
  const list = pageAuditIssues(pageId);
  if (list.length === 0) return null;
  return list.some(i => i.severity === 'blocker') ? 'blocker' : 'warning';
}

function auditBadgeClass(pageId: string): string {
  const sev = pageAuditSeverity(pageId);
  const isOpen = activeAuditPageId.value === pageId;
  if (sev === 'blocker') {
    return isOpen
      ? (isDark.value
          ? 'bg-[#F43F5E] text-white border-[#181818] shadow-[0_2px_10px_rgba(244,63,94,0.45)] scale-110'
          : 'bg-[#E11D48] text-white border-white shadow-[0_2px_10px_rgba(225,29,72,0.35)] scale-110')
      : (isDark.value
          ? 'bg-[#F43F5E] text-white border-[#181818] hover:scale-110 shadow-[0_2px_6px_rgba(0,0,0,0.45)]'
          : 'bg-[#E11D48] text-white border-white hover:scale-110 shadow-[0_2px_6px_rgba(225,29,72,0.28)]');
  }
  return isOpen
    ? (isDark.value
        ? 'bg-[#F59E0B] text-[#111111] border-[#181818] shadow-[0_2px_10px_rgba(245,158,11,0.45)] scale-110'
        : 'bg-[#D97706] text-white border-white shadow-[0_2px_10px_rgba(217,119,6,0.35)] scale-110')
    : (isDark.value
        ? 'bg-[#F59E0B] text-[#111111] border-[#181818] hover:scale-110 shadow-[0_2px_6px_rgba(0,0,0,0.45)]'
        : 'bg-[#D97706] text-white border-white hover:scale-110 shadow-[0_2px_6px_rgba(217,119,6,0.26)]');
}

function isEdgeDimmed(edgeId: string): boolean {
  if (editorStore.focusedCopyTarget) return true;
  if (hasActiveTrace.value) {
    return !isEdgeInActiveTrace(edgeId);
  }
  if (hoveredEdgeId.value) {
    return hoveredEdgeId.value !== edgeId;
  }
  return false;
}

function edgeStrokeColor(edgeId: string): string {
  if (editorStore.focusedCopyTarget) {
    return isDark.value ? 'rgba(255, 255, 255, 0.14)' : 'rgba(17, 17, 17, 0.12)';
  }
  if (isEdgeInActiveTrace(edgeId) || isEdgeHovered(edgeId)) return '#0D72CB';
  if (isDark.value) return 'rgba(255, 255, 255, 0.34)';
  return 'rgba(17, 17, 17, 0.28)';
}

function isCardHighlighted(pageId: string): boolean {
  if (editorStore.focusedCopyTarget) {
    return editorStore.focusedCopyTarget.pageId === pageId;
  }
  return activeTrace.value.pageIds.has(pageId);
}

function isCardDimmed(pageId: string): boolean {
  if (editorStore.focusedCopyTarget) {
    return editorStore.focusedCopyTarget.pageId !== pageId;
  }
  if (!hasActiveTrace.value) return false;
  return !activeTrace.value.pageIds.has(pageId);
}

function isTerminalHighlighted(termId: string): boolean {
  if (editorStore.focusedCopyTarget) return false;
  return activeTrace.value.terminalIds.has(termId);
}

function isTerminalDimmed(termId: string): boolean {
  if (editorStore.focusedCopyTarget) return true;
  if (!hasActiveTrace.value) return false;
  return !activeTrace.value.terminalIds.has(termId);
}

function selectRouteEdge(edgeId: string) {
  editorStore.focusedAuditIssueId = null;
  if (activeRouteEdgeId.value === edgeId) {
    // Re-click replays the smooth Apple blue sheen sweep
    traceReplayKey.value += 1;
    runAppleSheenSweep();
    return;
  }
  activeRouteEdgeId.value = edgeId;
  traceReplayKey.value += 1;
  runAppleSheenSweep();
}

function clearActiveRoute() {
  cancelSheenSweep();
  sheenOpacity.value = 0;
  activeRouteEdgeId.value = null;
  editorStore.focusedAuditIssueId = null;
  closeAuditPopover();
}

function displayPageName(node: FlowPageNode): string {
  const name = node.page.page_name;
  if (name && name !== 'Untitled Page') return name;
  return inferPageName(node.page, node.pageIndex);
}

function roleLabel(node: FlowPageNode): string {
  if (node.isOrphan) return pick('Not linked', 'Belum terhubung');
  switch (node.role) {
    case 'entry': return node.isEntry ? pick('Start', 'Mulai') : '';
    case 'form': return pick('Form', 'Form');
    case 'choice': return pick('Choices', 'Pilihan');
    case 'epass': return pick('E-Pass', 'E-Pass');
    case 'queue': return pick('Queue', 'Antrean');
    case 'ticket': return pick('PDF', 'PDF');
    case 'email': return pick('Email', 'Email');
    default: return '';
  }
}

function roleChipClass(node: FlowPageNode): string {
  if (node.isOrphan) {
    return isDark.value
      ? 'bg-amber-500/20 text-amber-300'
      : 'bg-amber-100 text-amber-800';
  }
  return isDark.value
    ? 'bg-white/[0.08] text-white/65'
    : 'bg-black/[0.055] text-neutral-600';
}

function cardFrameClass(node: FlowPageNode): string {
  if (activeTrace.value.destinationPageIds.has(node.pageId)) {
    return 'ring-[2px] ring-[#0D72CB] shadow-[0_18px_46px_rgba(13,114,203,0.34)] scale-[1.02]';
  }
  if (activeTrace.value.pageIds.has(node.pageId)) {
    return 'ring-[1.5px] ring-[#0D72CB]/75 shadow-[0_14px_38px_rgba(13,114,203,0.22)]';
  }

  const auditSev = pageAuditSeverity(node.pageId);
  const isSelected = editorStore.activePageIndex === node.pageIndex;
  const isAuditFocused = activeAuditPageId.value === node.pageId;

  // Permanent error / warning outline until every issue on this page is resolved
  if (auditSev === 'blocker') {
    if (isSelected || isAuditFocused) {
      return isDark.value
        ? 'ring-[1.5px] ring-[#F43F5E] shadow-[0_22px_54px_rgba(0,0,0,0.68),0_0_0_1px_rgba(244,63,94,0.25)]'
        : 'ring-[1.5px] ring-[#E11D48] shadow-[0_20px_48px_rgba(225,29,72,0.16),0_4px_14px_rgba(225,29,72,0.08)]';
    }
    return isDark.value
      ? 'ring-[1.25px] ring-[#F43F5E]/80 shadow-[0_10px_30px_rgba(0,0,0,0.5)] hover:ring-[#F43F5E]'
      : 'ring-[1.25px] ring-[#E11D48]/80 shadow-[0_8px_24px_rgba(225,29,72,0.10)] hover:ring-[#E11D48]';
  }

  if (auditSev === 'warning') {
    if (isSelected || isAuditFocused) {
      return isDark.value
        ? 'ring-[1.5px] ring-[#F59E0B] shadow-[0_22px_54px_rgba(0,0,0,0.68),0_0_0_1px_rgba(245,158,11,0.25)]'
        : 'ring-[1.5px] ring-[#D97706] shadow-[0_20px_48px_rgba(217,119,6,0.16),0_4px_14px_rgba(217,119,6,0.08)]';
    }
    return isDark.value
      ? 'ring-[1.25px] ring-[#F59E0B]/80 shadow-[0_10px_30px_rgba(0,0,0,0.5)] hover:ring-[#F59E0B]'
      : 'ring-[1.25px] ring-[#D97706]/80 shadow-[0_8px_24px_rgba(217,119,6,0.10)] hover:ring-[#D97706]';
  }

  // Copy-check hovered/selected spotlight → vivid popping 707 Blue halo
  if (editorStore.focusedCopyTarget?.pageId === node.pageId) {
    return isDark.value
      ? 'ring-[2px] ring-[#60A5FA] shadow-[0_24px_62px_rgba(0,0,0,0.7),0_0_34px_rgba(59,155,240,0.52)]'
      : 'ring-[2px] ring-[#0D72CB] shadow-[0_22px_54px_rgba(13,114,203,0.28),0_0_28px_rgba(13,114,203,0.34)]';
  }

  // Healthy page selected → crisp 707 Blue outline
  if (isSelected) {
    return isDark.value
      ? 'ring-[1.75px] ring-[#60A5FA] shadow-[0_24px_58px_rgba(0,0,0,0.68),0_0_26px_rgba(59,155,240,0.40)]'
      : 'ring-[1.75px] ring-[#0D72CB] shadow-[0_22px_54px_rgba(13,114,203,0.22),0_4px_18px_rgba(13,114,203,0.16)]';
  }

  return isDark.value
    ? 'border-[0.5px] border-white/15 shadow-[0_10px_30px_rgba(0,0,0,0.5)] hover:border-white/38'
    : 'border-[0.5px] border-black/15 shadow-[0_6px_22px_rgba(0,0,0,0.07)] hover:border-black/38';
}

function openEdgeSourceInEditor(edge: FlowEdge) {
  activeRouteEdgeId.value = null;
  editorStore.focusPage(edge.port.sourcePageIndex);
  if (edge.port.widgetId) {
    editorStore.selectWidget(edge.port.widgetId);
    if (edge.port.sourceKind === 'choice') {
      editorStore.openChoiceSidebar();
    } else {
      const srcPage = editorStore.pages[edge.port.sourcePageIndex];
      const w = srcPage?.widget_tree.find(item => item.id === edge.port.widgetId);
      if (w?.type === 'HeroDrop') {
        editorStore.openMediaSidebar();
      } else if (w?.type === 'AccessVerification') {
        editorStore.openVerificationSidebar();
      } else if (w?.type === 'MenuCatalog') {
        editorStore.openMenuCatalogSidebar();
      } else if (w?.type === 'EngravingOrder') {
        editorStore.openEngravingSidebar();
      } else {
        editorStore.openButtonSidebar();
      }
    }
  }
}

function handleTerminalOpen(term: FlowTerminalNode) {
  const edge = layout.value.edges.find(e => e.terminalNodeId === term.id);
  if (!edge) return;
  openEdgeSourceInEditor(edge);
}

function handleSelectCard(node: FlowPageNode) {
  emit('select', node.pageIndex);
}

function handleOpenCard(node: FlowPageNode) {
  activeRouteEdgeId.value = null;
  emit('open-edit', node.pageIndex);
  if (node.isEmail && !editorStore.isReadOnlyViewer) {
    editorStore.openEmailSidebar();
  } else if (node.isTicket && !editorStore.isReadOnlyViewer) {
    editorStore.openTicketSidebar();
  }
}

function startRename(node: FlowPageNode) {
  if (editorStore.isReadOnlyViewer || node.isTicket || node.isEmail) return;
  renamingPageIndex.value = node.pageIndex;
  renameDraft.value = displayPageName(node);
  nextTick(() => {
    const el = Array.isArray(renameInputRef.value) ? renameInputRef.value[0] : renameInputRef.value;
    el?.focus();
    el?.select();
  });
}

function commitRename(pageIndex: number) {
  if (renamingPageIndex.value !== pageIndex) return;
  editorStore.renamePage(pageIndex, renameDraft.value);
  renamingPageIndex.value = null;
}

defineExpose({
  layout
});
</script>

<style scoped>
/* Exact StudioCardCarousel / FocusBlueSheenBorder optical bloom (zero thick pipe stroke) */
.transit-sheen-group.is-dark {
  filter: drop-shadow(0 0 6px rgba(56, 189, 248, 0.55));
}

.transit-sheen-group.is-light {
  filter: drop-shadow(0 0 5px rgba(13, 114, 203, 0.45));
}

@media (prefers-reduced-motion: reduce) {
  .transit-sheen-group {
    display: none;
  }
}
</style>
