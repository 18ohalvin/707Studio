<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-[80] studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
      @click.self="$emit('close')"
    >
      <div
        class="studio-glass-modal w-full max-w-[640px] max-h-[88vh] flex flex-col overflow-hidden animate-apple-pop"
        :class="isDark ? 'is-dark text-white' : 'text-black'"
      >
        <!-- Header -->
        <div
          class="flex items-start justify-between gap-4 px-6 pt-5 pb-3.5 border-b-[0.5px]"
          :class="isDark ? 'border-white/[0.09]' : 'border-black/[0.07]'"
        >
          <div class="min-w-0">
            <div class="flex items-center gap-1.5 text-[11px] font-medium" :class="isDark ? 'text-neutral-400' : 'text-[#6e6e73]'">
              <ShieldCheck class="w-3.5 h-3.5" :class="isDark ? 'text-[#4FA3EB]' : 'text-[#0D72CB]'" />
              <span>{{ pick('Door Staff', 'Staf Pintu') }}</span>
            </div>
            <p class="text-[18px] font-medium tracking-[-0.015em] leading-tight truncate mt-0.5" :class="isDark ? 'text-white' : 'text-[#111111]'">{{ projectTitle }}</p>
          </div>
          <button
            type="button"
            @click="$emit('close')"
            class="editor-drawer-close apple-press"
            :class="isDark ? 'is-dark' : ''"
            :title="pick('Close', 'Tutup')"
          >
            <X class="w-3.5 h-3.5 stroke-[2]" />
          </button>
        </div>

        <!-- Apple Liquid Glass Pill Tabs: Assigned Devices vs Add Device (Hidden if no devices added yet) -->
        <div
          v-if="accounts.length > 0"
          class="px-6 py-2.5 border-b-[0.5px]"
          :class="isDark ? 'border-white/[0.09]' : 'border-black/[0.07]'"
        >
          <div class="studio-segmented-track" :class="isDark ? 'is-dark' : ''">
            <button
              type="button"
              @click="activeTab = 'stations'"
              class="studio-segmented-tab h-[30px] px-3.5 text-[12px] cursor-pointer flex items-center gap-1.5 select-none"
              :class="[isDark ? 'is-dark' : '', activeTab === 'stations' ? 'is-active' : '']"
            >
              <span>{{ pick('Scanner Devices', 'Perangkat Scanner') }}</span>
              <span
                class="px-1.5 py-[1px] rounded-full text-[10.5px] tabular-nums"
                :class="activeTab === 'stations'
                  ? (isDark ? 'bg-white/[0.14] text-white' : 'bg-[#0D72CB]/10 text-[#0D72CB]')
                  : (isDark ? 'bg-white/10 text-neutral-300' : 'bg-black/[0.06] text-neutral-600')"
              >
                {{ accounts.length }}
              </span>
            </button>

            <button
              type="button"
              @click="activeTab = 'create'"
              class="studio-segmented-tab h-[30px] px-3.5 text-[12px] cursor-pointer flex items-center gap-1.5 select-none"
              :class="[isDark ? 'is-dark' : '', activeTab === 'create' ? 'is-active' : '']"
            >
              <Plus class="w-3.5 h-3.5" />
              <span>{{ pick('Add Staff', 'Tambah Staf') }}</span>
            </button>
          </div>
        </div>

        <!-- Body -->
        <div class="px-6 py-4 overflow-y-auto flex flex-col gap-4" @scroll.passive="closeAllPopovers">
          <!-- Access Code Banner: Shown once upon account create or code reset -->
          <div v-if="credentials" class="rounded-[12px] bg-black text-white p-4 flex flex-col gap-3 shadow-md animate-apple-pop">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-1.5 text-moss-400 text-[11.5px] font-medium">
                <Check class="w-3.5 h-3.5" />
                <span>{{ credentials.reset ? pick('New access code ready', 'Kode akses baru siap') : pick('Scanner login ready', 'Akses scanner siap dipakai') }}</span>
              </div>
              <span class="text-[10px] text-white/50">{{ pick('Shown once only', 'Hanya tampil sekali') }}</span>
            </div>

            <div class="flex items-center justify-between p-3 rounded-[8px] bg-white/[0.08]">
              <div class="min-w-0 flex-1 pr-3">
                <div class="flex items-center gap-1.5">
                  <Tablet class="w-3.5 h-3.5 text-neutral-400" />
                  <span class="text-[13.5px] font-medium text-white truncate">{{ credentials.deviceLabel || credentials.username }}</span>
                </div>
                <p class="text-[12px] text-neutral-300 mt-0.5">
                  {{ pick('Staff:', 'Staf:') }} <strong class="text-white font-medium">{{ credentials.username }}</strong>
                  <span class="mx-1 text-white/40">·</span>
                  <span class="text-moss-300">
                    {{ credentials.stationMode === 'in' ? pick('Entrance Only', 'Pintu Masuk Saja') : credentials.stationMode === 'out' ? pick('Exit Only', 'Pintu Keluar Saja') : pick('Entrance & Exit', 'Masuk & Keluar') }}
                  </span>
                </p>
              </div>
              <div class="text-right shrink-0">
                <span class="text-[10px] uppercase text-white/50 block">{{ pick('Access Code', 'Kode Akses') }}</span>
                <span class="text-[18px] font-mono font-medium tracking-wider text-white select-all">{{ credentials.password }}</span>
              </div>
            </div>

            <div class="flex items-center justify-between gap-3 text-[11.5px] text-white/70">
              <span class="truncate">{{ pick('Open on tablet at', 'Buka di tablet lewat') }} <strong class="text-white">{{ loginUrl }}</strong></span>
              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  @click="copyCredentials"
                  class="h-[28px] px-3 rounded-[6px] bg-white text-black font-medium hover:bg-neutral-200 flex items-center gap-1.5 cursor-pointer text-[11.5px] transition-colors"
                >
                  <Copy class="w-3 h-3" />
                  <span>{{ pick('Copy Access', 'Salin Akses') }}</span>
                </button>
                <button
                  type="button"
                  @click="credentials = null"
                  class="h-[28px] px-2.5 rounded-[6px] border border-white/20 text-white/80 hover:bg-white/10 cursor-pointer text-[11.5px] transition-colors"
                >
                  {{ pick('Done', 'Selesai') }}
                </button>
              </div>
            </div>
          </div>

          <!-- TAB 1: ASSIGNED DEVICES (Active Compact Ledger Cards) -->
          <div v-if="activeTab === 'stations'" class="flex flex-col gap-3">
            <!-- Header bar with Quick Add shortcut -->
            <div class="flex items-center justify-between text-[11.5px] px-0.5" :class="isDark ? 'text-neutral-400' : 'text-neutral-400'">
              <span>{{ pick('Active scanners ({count})', 'Scanner aktif ({count})', { count: accounts.length }) }}</span>
              <div class="flex items-center gap-3">
                <button
                  type="button"
                  @click="load"
                  :disabled="loading || busy"
                  class="flex items-center gap-1 cursor-pointer disabled:opacity-40"
                  :class="isDark ? 'hover:text-white' : 'hover:text-black'"
                >
                  <RefreshCw class="w-3 h-3" :class="loading ? 'animate-spin' : ''" />
                  <span>{{ pick('Refresh', 'Muat Ulang') }}</span>
                </button>
                <button
                  type="button"
                  @click="activeTab = 'create'"
                  class="font-medium hover:underline flex items-center gap-1 cursor-pointer"
                  :class="isDark ? 'text-white' : 'text-black'"
                >
                  <Plus class="w-3 h-3" />
                  <span>{{ pick('Add Staff', 'Tambah Staf') }}</span>
                </button>
              </div>
            </div>

            <p v-if="loading" class="text-[12.5px] text-neutral-400 py-10 text-center">{{ pick('Loading scanner devices…', 'Memuat perangkat scanner…') }}</p>

            <!-- Empty state -->
            <div
              v-else-if="!accounts.length"
              class="py-12 px-4 text-center rounded-[12px] border border-dashed flex flex-col items-center gap-2.5"
              :class="isDark ? 'border-white/15 bg-white/[0.02]' : 'border-black/15 bg-neutral-50/50'"
            >
              <div
                class="size-11 rounded-full flex items-center justify-center"
                :class="isDark ? 'bg-white/10 text-neutral-300' : 'bg-neutral-100 text-neutral-400'"
              >
                <Tablet class="w-5 h-5" />
              </div>
              <p class="text-[13.5px] font-medium" :class="isDark ? 'text-white' : 'text-neutral-800'">{{ pick('No door staff added yet', 'Belum ada tim pintu') }}</p>
              <p class="text-[12px] text-neutral-400 max-w-[280px]">{{ pick('Add tablets and assign staff to scan guests at each gate.', 'Tambahkan tablet dan atur staff yang jaga scan di tiap pintu.') }}</p>
              <button
                type="button"
                @click="activeTab = 'create'"
                class="editor-primary-btn mt-1 h-[34px] px-4 rounded-full text-[12px] font-medium cursor-pointer flex items-center gap-1.5 apple-press"
                :class="isDark ? 'is-dark' : ''"
              >
                <Plus class="w-3.5 h-3.5" />
                <span>{{ pick('Add First Staff', 'Tambah Staf Pertama') }}</span>
              </button>
            </div>

            <!-- Compact Active Device Cards Grid -->
            <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div
                v-for="a in accounts"
                :key="a.id"
                class="rounded-[12px] border p-3.5 transition-all flex flex-col justify-between gap-3 shadow-2xs group relative"
                :class="isDark ? 'border-white/10 bg-white/[0.04] hover:border-white/20' : 'border-black/10 bg-white hover:border-black/25'"
              >
                <!-- Top Row: Device Name & Store Branch + Status & Menu -->
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <h4 class="text-[13.5px] font-medium tracking-tight" :class="isDark ? 'text-white' : 'text-black'">{{ parseDeviceName(a) }}</h4>
                      <span
                        v-if="parseBranch(a)"
                        class="px-1.5 py-0.5 rounded-[4px] text-[10.5px] font-medium truncate max-w-[130px]"
                        :class="isDark ? 'bg-white/10 text-neutral-300' : 'bg-neutral-100 text-neutral-600'"
                      >
                        {{ parseBranch(a) }}
                      </span>
                    </div>

                    <!-- Staf Name (or Inline Edit) -->
                    <div v-if="editingPicId === a.id" class="flex items-center gap-1 mt-1.5" @click.stop>
                      <input
                        v-model="editPicName"
                        type="text"
                        :placeholder="pick('Staff name', 'Nama staf')"
                        class="h-[26px] px-2 rounded-[5px] border text-[11.5px] outline-none w-full"
                        :class="isDark ? 'border-white/20 bg-white/[0.08] text-white focus:border-white' : 'border-black/25 bg-white text-black focus:border-black'"
                        @keydown.enter="savePic(a)"
                      />
                      <button
                        type="button"
                        @click="savePic(a)"
                        class="h-[26px] px-2 rounded-[5px] text-[11px] font-medium cursor-pointer"
                        :class="isDark ? 'bg-white text-black' : 'bg-black text-white'"
                      >{{ pick('Save', 'Simpan') }}</button>
                      <button
                        type="button"
                        @click="editingPicId = null"
                        :title="pick('Cancel', 'Batal')"
                        class="h-[26px] px-2 rounded-[5px] border text-[11px] cursor-pointer"
                        :class="isDark ? 'border-white/20 text-neutral-300 hover:bg-white/10' : 'border-black/15 text-neutral-700 hover:bg-black/5'"
                      >✕</button>
                    </div>
                    <p v-else class="text-[12px] text-neutral-400 mt-1 flex items-center gap-1.5 truncate">
                      <span>{{ pick('Staff:', 'Staf:') }}</span>
                      <strong class="font-medium truncate" :class="isDark ? 'text-white' : 'text-neutral-900'">{{ a.username }}</strong>
                    </p>
                  </div>

                  <!-- Status & 3-Dot Menu -->
                  <div class="flex items-center gap-1 shrink-0">
                    <span class="inline-flex items-center gap-1 text-[11px] font-medium" :class="statusClass(a)">
                      <span class="size-1.5 rounded-full" :class="statusDotClass(a)" />
                      <span>{{ statusLabel(a) }}</span>
                    </span>

                    <!-- 3-Dot Menu -->
                    <div class="relative overflow-menu-container">
                      <button
                        type="button"
                        @click.stop="toggleAccountMenu(a, $event)"
                        class="size-[24px] rounded-[5px] flex items-center justify-center cursor-pointer transition-colors"
                        :class="isDark ? 'hover:bg-white/10 text-neutral-400 hover:text-white' : 'hover:bg-neutral-100 text-neutral-400 hover:text-black'"
                        :title="pick('More options', 'Opsi lainnya')"
                      >
                        <MoreHorizontal class="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Bottom Row: Role Badge + Shift Validity + Access Code Action -->
                <div
                  class="flex items-center justify-between pt-2 border-t text-[11px]"
                  :class="isDark ? 'border-white/10' : 'border-black/5'"
                >
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="px-2 py-0.5 rounded-[5px] text-[10.5px] font-medium" :class="roleBadgeClass(a.stationMode)">
                      {{ roleLabel(a.stationMode) }}
                    </span>
                    <span class="text-neutral-400 truncate text-[11px]" :title="a.expiresAt ? formatWhen(a.expiresAt) : ''">
                      {{ isExpired(a) ? pick('Expired', 'Kedaluwarsa') : pick('Until {time}', 'Sampai {time}', { time: formatWhen(a.expiresAt) }) }}
                    </span>
                  </div>

                  <button
                    type="button"
                    @click="resetPassword(a)"
                    class="h-[25px] px-2 rounded-[5px] border text-[10.5px] font-medium flex items-center gap-1 cursor-pointer transition-colors shadow-2xs shrink-0"
                    :class="isDark ? 'border-white/15 bg-white/5 hover:bg-white/10 text-neutral-200' : 'border-black/15 bg-white hover:bg-neutral-50 text-neutral-700'"
                    :title="pick('Generate a new access code for this device', 'Buat kode akses baru untuk perangkat ini')"
                  >
                    <KeyRound class="w-3 h-3 text-neutral-400" />
                    <span>{{ pick('New Code', 'Kode Baru') }}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- TAB 2: ADD STAFF & SCANNER LOGIN (Compact Sleek Form) -->
          <form v-else-if="activeTab === 'create'" class="flex flex-col gap-3.5 py-1" @submit.prevent="create">
            <div>
              <p class="text-[13.5px] font-medium" :class="isDark ? 'text-white' : 'text-black'">{{ pick('Add Door Staff', 'Tambah Staf Pintu') }}</p>
              <p class="text-[11.5px] mt-0.5" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Set up a scanner login for a tablet and pick which gate it covers.', 'Buat akses scanner untuk tablet dan pilih mode pintu yang dijaga.') }}</p>
            </div>

            <!-- Row 1: Device Selection (Tab / iPad) + Staf Name in a single line -->
            <div class="flex items-end gap-3">
              <!-- Device Selection Pill -->
              <div class="shrink-0 flex flex-col gap-1.5">
                <label class="text-[11px] uppercase tracking-normal font-medium inline-flex items-center gap-1" :class="isDark ? 'text-neutral-400' : 'text-neutral-400'">
                  <span>{{ pick('Device', 'Perangkat') }}</span>
                  <InfoHint :text="pick('Just a label to help your team tell scanner tablets apart.', 'Sekadar label agar tim mudah membedakan tablet scanner.')" />
                </label>
                <div
                  class="inline-flex p-0.5 rounded-[8px] border h-[38px] items-center"
                  :class="isDark ? 'bg-white/[0.04] border-white/10' : 'bg-neutral-100 border-black/5'"
                >
                  <button
                    type="button"
                    @click="selectDeviceType('tab')"
                    class="h-[32px] px-3 rounded-[6px] text-[12px] font-medium transition-all cursor-pointer flex items-center gap-1.5 select-none"
                    :class="selectedDeviceType === 'tab' ? (isDark ? 'bg-white text-black shadow-2xs font-medium' : 'bg-white text-black shadow-2xs font-medium') : (isDark ? 'text-neutral-400 hover:text-white font-light' : 'text-neutral-500 hover:text-black font-light')"
                  >
                    <Tablet class="w-3.5 h-3.5" />
                    <span>Tab {{ nextTabNumber }}</span>
                  </button>
                  <button
                    type="button"
                    @click="selectDeviceType('ipad')"
                    class="h-[32px] px-3 rounded-[6px] text-[12px] font-medium transition-all cursor-pointer flex items-center gap-1.5 select-none"
                    :class="selectedDeviceType === 'ipad' ? (isDark ? 'bg-white text-black shadow-2xs font-medium' : 'bg-white text-black shadow-2xs font-medium') : (isDark ? 'text-neutral-400 hover:text-white font-light' : 'text-neutral-500 hover:text-black font-light')"
                  >
                    <Tablet class="w-3.5 h-3.5" />
                    <span>iPad {{ nextIpadNumber }}</span>
                  </button>
                </div>
              </div>

              <!-- Staf Name Input Box -->
              <div class="flex-1 min-w-0 flex flex-col gap-1.5">
                <label class="text-[11px] uppercase tracking-normal font-medium" :class="isDark ? 'text-neutral-400' : 'text-neutral-400'">{{ pick('Staff Name *', 'Nama Staf *') }}</label>
                <input
                  v-model="username"
                  type="text"
                  required
                  autocomplete="off"
                  :placeholder="pick('e.g. Budi Santoso', 'cth. Budi Santoso')"
                  class="h-[38px] px-3.5 rounded-[8px] border text-[13px] outline-none transition-all w-full"
                  :class="isDark ? 'bg-white/[0.06] border-white/15 text-white placeholder:text-neutral-500 focus:border-white focus:bg-white/[0.1]' : 'bg-neutral-50 hover:bg-white focus:bg-white border-black/15 focus:border-black text-black placeholder:text-neutral-400'"
                />
              </div>
            </div>

            <!-- Row 2: Location / Gate + Gate Mode Selection Bar with Dropdown Popup in a single line -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <!-- Location / Gate -->
              <div class="flex flex-col gap-1.5">
                <label class="text-[11px] uppercase tracking-normal font-medium" :class="isDark ? 'text-neutral-400' : 'text-neutral-400'">{{ pick('Location / Gate', 'Lokasi / Pintu') }}</label>
                <input
                  v-model="storeBranch"
                  type="text"
                  autocomplete="off"
                  :placeholder="pick('e.g. Main Gate, Grand Indonesia', 'cth. Pintu Utama, Grand Indonesia')"
                  class="h-[38px] px-3.5 rounded-[8px] border text-[13px] outline-none transition-all w-full"
                  :class="isDark ? 'bg-white/[0.06] border-white/15 text-white placeholder:text-neutral-500 focus:border-white focus:bg-white/[0.1]' : 'bg-neutral-50 hover:bg-white focus:bg-white border-black/15 focus:border-black text-black placeholder:text-neutral-400'"
                />
              </div>

              <!-- Gate Mode Selection Bar with Dropdown Popup -->
              <div class="flex flex-col gap-1.5 relative role-dropdown-container">
                <label class="text-[11px] uppercase tracking-normal font-medium" :class="isDark ? 'text-neutral-400' : 'text-neutral-400'">{{ pick('Gate Mode', 'Mode Pintu') }}</label>
                <button
                  type="button"
                  @click.stop="toggleRoleDropdown($event)"
                  class="w-full h-[38px] px-3 rounded-[8px] border flex items-center justify-between gap-2 text-[13px] font-medium transition-colors cursor-pointer select-none"
                  :class="[
                    isDark ? 'bg-white/[0.06] border-white/15 text-white hover:bg-white/10' : 'bg-neutral-50 hover:bg-neutral-100/80 border-black/15 text-black',
                    roleDropdownOpen ? (isDark ? 'border-white bg-white/10 ring-1 ring-white/20' : 'border-black bg-white ring-1 ring-black/10') : ''
                  ]"
                >
                  <div class="flex items-center gap-2 min-w-0">
                    <component
                      :is="stationMode === 'in' ? LogIn : stationMode === 'out' ? LogOut : ArrowLeftRight"
                      class="w-3.5 h-3.5 shrink-0"
                      :class="stationMode === 'in' ? 'text-moss-400' : stationMode === 'out' ? 'text-amber-400' : (isDark ? 'text-neutral-300' : 'text-neutral-700')"
                    />
                    <span class="truncate">{{ roleLabel(stationMode) }}</span>
                  </div>
                  <ChevronDown class="w-3.5 h-3.5 text-neutral-400 shrink-0 transition-transform duration-200" :class="roleDropdownOpen ? 'rotate-180' : ''" />
                </button>
              </div>
            </div>

            <!-- Row 3: Shift Validity Selection Bar with Dropdown Popup -->
            <div class="flex flex-col gap-1.5 relative shift-dropdown-container">
              <div class="flex items-center justify-between">
                <label class="text-[11px] uppercase tracking-normal font-medium" :class="isDark ? 'text-neutral-400' : 'text-neutral-400'">{{ pick('Access Valid Until', 'Masa Berlaku Akses') }}</label>
                <span class="text-[11px] text-neutral-400">{{ shiftDurationSummary }}</span>
              </div>

              <button
                type="button"
                @click.stop="toggleShiftDropdown($event)"
                class="w-full h-[38px] px-3 rounded-[8px] border flex items-center justify-between gap-2 text-[13px] font-medium transition-colors cursor-pointer select-none"
                :class="[
                  isDark ? 'bg-white/[0.06] border-white/15 text-white hover:bg-white/10' : 'bg-neutral-50 hover:bg-neutral-100/80 border-black/15 text-black',
                  shiftDropdownOpen ? (isDark ? 'border-white bg-white/10 ring-1 ring-white/20' : 'border-black bg-white ring-1 ring-black/10') : ''
                ]"
              >
                <div class="flex items-center gap-2 min-w-0">
                  <Clock class="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span class="truncate">{{ shiftPresets.find(p => p.id === selectedPreset)?.label || pick('Today (23:59)', 'Hari ini (23:59)') }}</span>
                </div>
                <ChevronDown class="w-3.5 h-3.5 text-neutral-400 shrink-0 transition-transform duration-200" :class="shiftDropdownOpen ? 'rotate-180' : ''" />
              </button>

              <!-- Custom datetime input (if custom chosen) -->
              <div v-if="selectedPreset === 'custom'" class="mt-1">
                <input
                  v-model="customExpires"
                  type="datetime-local"
                  class="h-[36px] w-full px-3 rounded-[8px] border text-[12.5px] outline-none"
                  :class="isDark ? 'border-white/15 bg-white/[0.06] text-white focus:border-white' : 'border-black/15 bg-white text-black focus:border-black'"
                />
              </div>
            </div>

            <p v-if="error" class="text-[12px] font-medium" :class="isDark ? 'text-red-400' : 'text-oxblood-700'">{{ error }}</p>

            <!-- Submit Bar -->
            <div
              class="flex items-center justify-between gap-3 pt-2 border-t"
              :class="isDark ? 'border-white/10' : 'border-black/5'"
            >
              <p class="text-[11.5px] text-neutral-400">{{ pick('An access code will be created automatically.', 'Kode akses akan dibuat otomatis.') }}</p>
              <button
                type="submit"
                :disabled="busy || !username.trim()"
                class="h-[36px] px-4 rounded-[8px] text-[12.5px] font-medium cursor-pointer disabled:opacity-40 disabled:cursor-default transition-all shadow-2xs"
                :class="isDark ? 'bg-white text-black hover:bg-neutral-200' : 'bg-black text-white hover:bg-neutral-800'"
              >
                {{ pick('Create Scanner Login', 'Buat Akses Scanner') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Teleported Floating Popovers (Never clipped by modal overflow!) -->
    <div
      v-if="openMenuAccount"
      class="gate-floating-popover fixed z-[140] w-[196px] rounded-[12px] p-1.5 flex flex-col gap-0.5 text-[11.5px] font-sans animate-apple-pop"
      :class="isDark ? 'bg-[#1e1e1e] border border-white/15 shadow-[0_16px_40px_rgba(0,0,0,0.65)] text-white' : 'bg-white border border-black/10 shadow-[0_16px_40px_rgba(0,0,0,0.16)] text-black'"
      :style="accountMenuStyle"
      @click.stop
    >
      <button
        type="button"
        @click="startEditPic(openMenuAccount); openMenuId = null"
        class="w-full px-2.5 py-1.5 rounded-[7px] text-left flex items-center gap-2 cursor-pointer"
        :class="isDark ? 'hover:bg-white/10 text-neutral-200' : 'hover:bg-neutral-100 text-neutral-700 hover:text-black'"
      >
        <Edit3 class="w-3.5 h-3.5 text-neutral-400" />
        <span>{{ pick('Edit Staff Name', 'Ubah Nama Staf') }}</span>
      </button>

      <div class="h-px my-0.5" :class="isDark ? 'bg-white/10' : 'bg-black/5'" />
      <p class="px-2.5 pt-1 text-[9.5px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Gate Mode', 'Mode Pintu') }}</p>
      <button
        type="button"
        @click="updateStationMode(openMenuAccount, 'in'); openMenuId = null"
        class="w-full px-2.5 py-1 rounded-[6px] text-left flex items-center justify-between text-[11px] cursor-pointer"
        :class="openMenuAccount.stationMode === 'in' ? (isDark ? 'font-medium text-white bg-white/10' : 'font-medium text-black bg-neutral-100') : (isDark ? 'text-neutral-300 hover:bg-white/5' : 'text-neutral-600 hover:bg-neutral-100')"
      >
        <span>{{ pick('Entrance (In)', 'Masuk (In)') }}</span>
        <Check v-if="openMenuAccount.stationMode === 'in'" class="w-3 h-3" :class="isDark ? 'text-white' : 'text-black'" />
      </button>
      <button
        type="button"
        @click="updateStationMode(openMenuAccount, 'out'); openMenuId = null"
        class="w-full px-2.5 py-1 rounded-[6px] text-left flex items-center justify-between text-[11px] cursor-pointer"
        :class="openMenuAccount.stationMode === 'out' ? (isDark ? 'font-medium text-white bg-white/10' : 'font-medium text-black bg-neutral-100') : (isDark ? 'text-neutral-300 hover:bg-white/5' : 'text-neutral-600 hover:bg-neutral-100')"
      >
        <span>{{ pick('Exit (Out)', 'Keluar (Out)') }}</span>
        <Check v-if="openMenuAccount.stationMode === 'out'" class="w-3 h-3" :class="isDark ? 'text-white' : 'text-black'" />
      </button>
      <button
        type="button"
        @click="updateStationMode(openMenuAccount, 'both'); openMenuId = null"
        class="w-full px-2.5 py-1 rounded-[6px] text-left flex items-center justify-between text-[11px] cursor-pointer"
        :class="openMenuAccount.stationMode === 'both' ? (isDark ? 'font-medium text-white bg-white/10' : 'font-medium text-black bg-neutral-100') : (isDark ? 'text-neutral-300 hover:bg-white/5' : 'text-neutral-600 hover:bg-neutral-100')"
      >
        <span>{{ pick('Entrance & Exit', 'Masuk & Keluar') }}</span>
        <Check v-if="openMenuAccount.stationMode === 'both'" class="w-3 h-3" :class="isDark ? 'text-white' : 'text-black'" />
      </button>

      <div class="h-px my-0.5" :class="isDark ? 'bg-white/10' : 'bg-black/5'" />

      <button
        type="button"
        @click="extendHours(openMenuAccount, 8); openMenuId = null"
        class="w-full px-2.5 py-1.5 rounded-[7px] text-left flex items-center gap-2 cursor-pointer"
        :class="isDark ? 'hover:bg-white/10 text-neutral-200' : 'hover:bg-neutral-100 text-neutral-700 hover:text-black'"
      >
        <Clock class="w-3.5 h-3.5 text-neutral-400" />
        <span>{{ pick('Extend +8 Hours', 'Perpanjang +8 Jam') }}</span>
      </button>

      <button
        type="button"
        @click="resetPassword(openMenuAccount); openMenuId = null"
        class="w-full px-2.5 py-1.5 rounded-[7px] text-left flex items-center gap-2 cursor-pointer"
        :class="isDark ? 'hover:bg-white/10 text-neutral-200' : 'hover:bg-neutral-100 text-neutral-700 hover:text-black'"
      >
        <KeyRound class="w-3.5 h-3.5 text-neutral-400" />
        <span>{{ pick('New Access Code', 'Buat Kode Baru') }}</span>
      </button>

      <button
        type="button"
        @click="toggleSuspend(openMenuAccount); openMenuId = null"
        class="w-full px-2.5 py-1.5 rounded-[7px] text-left flex items-center gap-2 cursor-pointer"
        :class="isDark ? 'hover:bg-white/10 text-neutral-200' : 'hover:bg-neutral-100 text-neutral-700 hover:text-black'"
      >
        <Shield class="w-3.5 h-3.5 text-neutral-400" />
        <span>{{ openMenuAccount.status === 'suspended' ? pick('Reactivate Access', 'Aktifkan Lagi') : pick('Pause Access', 'Nonaktifkan Sementara') }}</span>
      </button>

      <div class="h-px my-0.5" :class="isDark ? 'bg-white/10' : 'bg-black/5'" />

      <button
        type="button"
        @click="remove(openMenuAccount); openMenuId = null"
        class="w-full px-2.5 py-1.5 rounded-[7px] text-left flex items-center gap-2 cursor-pointer"
        :class="isDark ? 'hover:bg-red-950/40 text-red-400' : 'hover:bg-oxblood-50 text-oxblood-700'"
      >
        <Trash2 class="w-3.5 h-3.5" :class="isDark ? 'text-red-400' : 'text-oxblood-600'" />
        <span>{{ pick('Remove Access', 'Hapus Akses') }}</span>
      </button>
    </div>

    <div
      v-if="roleDropdownOpen"
      class="gate-floating-popover fixed z-[140] rounded-[12px] p-1 flex flex-col gap-0.5 border font-sans animate-apple-pop"
      :class="isDark ? 'bg-[#1e1e1e] border-white/15 shadow-[0px_14px_34px_rgba(0,0,0,0.65)] text-white' : 'bg-white border-black/10 shadow-[0px_14px_34px_rgba(0,0,0,0.15)] text-black'"
      :style="roleDropdownStyle"
      @click.stop
    >
      <button
        type="button"
        @click="selectRole('in')"
        class="w-full px-2.5 py-2 rounded-[7px] text-left flex items-center justify-between text-[12.5px] cursor-pointer transition-colors"
        :class="stationMode === 'in' ? (isDark ? 'bg-white/10 font-medium text-white' : 'bg-black/5 font-medium text-black') : (isDark ? 'hover:bg-white/5 text-neutral-200' : 'hover:bg-neutral-50 text-neutral-700')"
      >
        <div class="flex items-center gap-2">
          <LogIn class="w-3.5 h-3.5 text-moss-500 shrink-0" />
          <div>
            <p class="leading-none text-[12.5px]">{{ pick('Entrance', 'Pintu Masuk') }}</p>
            <p class="text-[10.5px] text-neutral-400 mt-0.5 leading-none">{{ pick('Scan guests coming in', 'Scan tamu yang masuk') }}</p>
          </div>
        </div>
        <Check v-if="stationMode === 'in'" class="w-3.5 h-3.5 shrink-0" :class="isDark ? 'text-white' : 'text-black'" />
      </button>

      <button
        type="button"
        @click="selectRole('out')"
        class="w-full px-2.5 py-2 rounded-[7px] text-left flex items-center justify-between text-[12.5px] cursor-pointer transition-colors"
        :class="stationMode === 'out' ? (isDark ? 'bg-white/10 font-medium text-white' : 'bg-black/5 font-medium text-black') : (isDark ? 'hover:bg-white/5 text-neutral-200' : 'hover:bg-neutral-50 text-neutral-700')"
      >
        <div class="flex items-center gap-2">
          <LogOut class="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <div>
            <p class="leading-none text-[12.5px]">{{ pick('Exit', 'Pintu Keluar') }}</p>
            <p class="text-[10.5px] text-neutral-400 mt-0.5 leading-none">{{ pick('Scan guests heading out', 'Scan tamu yang keluar') }}</p>
          </div>
        </div>
        <Check v-if="stationMode === 'out'" class="w-3.5 h-3.5 shrink-0" :class="isDark ? 'text-white' : 'text-black'" />
      </button>

      <button
        type="button"
        @click="selectRole('both')"
        class="w-full px-2.5 py-2 rounded-[7px] text-left flex items-center justify-between text-[12.5px] cursor-pointer transition-colors"
        :class="stationMode === 'both' ? (isDark ? 'bg-white/10 font-medium text-white' : 'bg-black/5 font-medium text-black') : (isDark ? 'hover:bg-white/5 text-neutral-200' : 'hover:bg-neutral-50 text-neutral-700')"
      >
        <div class="flex items-center gap-2">
          <ArrowLeftRight class="w-3.5 h-3.5 shrink-0" :class="isDark ? 'text-neutral-300' : 'text-neutral-700'" />
          <div>
            <p class="leading-none text-[12.5px]">{{ pick('Entrance & Exit', 'Masuk & Keluar') }}</p>
            <p class="text-[10.5px] text-neutral-400 mt-0.5 leading-none">{{ pick('Scan both ways on one tablet', 'Scan masuk & keluar di satu tablet') }}</p>
          </div>
        </div>
        <Check v-if="stationMode === 'both'" class="w-3.5 h-3.5 shrink-0" :class="isDark ? 'text-white' : 'text-black'" />
      </button>
    </div>

    <div
      v-if="shiftDropdownOpen"
      class="gate-floating-popover fixed z-[140] rounded-[12px] p-1 flex flex-col gap-0.5 border font-sans animate-apple-pop"
      :class="isDark ? 'bg-[#1e1e1e] border-white/15 shadow-[0px_14px_34px_rgba(0,0,0,0.65)] text-white' : 'bg-white border-black/10 shadow-[0px_14px_34px_rgba(0,0,0,0.15)] text-black'"
      :style="shiftDropdownStyle"
      @click.stop
    >
      <button
        v-for="p in shiftPresets"
        :key="p.id"
        type="button"
        @click="selectShift(p.id)"
        class="w-full px-2.5 py-2 rounded-[7px] text-left flex items-center justify-between text-[12.5px] cursor-pointer transition-colors"
        :class="selectedPreset === p.id ? (isDark ? 'bg-white/10 font-medium text-white' : 'bg-black/5 font-medium text-black') : (isDark ? 'hover:bg-white/5 text-neutral-200' : 'hover:bg-neutral-50 text-neutral-700')"
      >
        <div class="flex items-center gap-2">
          <Clock class="w-3.5 h-3.5 text-neutral-400 shrink-0" />
          <span>{{ p.label }}</span>
        </div>
        <Check v-if="selectedPreset === p.id" class="w-3.5 h-3.5 shrink-0" :class="isDark ? 'text-white' : 'text-black'" />
      </button>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import {
  X,
  Copy,
  Trash2,
  Shield,
  ShieldCheck,
  Clock,
  LogIn,
  LogOut,
  ArrowLeftRight,
  Check,
  Plus,
  RefreshCw,
  MoreHorizontal,
  KeyRound,
  Tablet,
  Edit3,
  ChevronDown
} from 'lucide-vue-next';
import { apiFetch } from '../../services/apiClient.ts';
import { useAuthStore } from '../../stores/authStore.ts';
import { useI18n } from '../../i18n/index.ts';
import InfoHint from '../common/InfoHint.vue';

const { pick, isId } = useI18n();

const props = defineProps<{
  projectId: string;
  projectTitle: string;
  dark?: boolean;
}>();
const emit = defineEmits<{ (e: 'close'): void; (e: 'toast', msg: string): void }>();

const authStore = useAuthStore();
const isDark = computed(() => props.dark ?? authStore.isSuperAdmin);

interface GateAccount {
  id: string;
  username: string;
  status: string;
  expiresAt: string | null;
  createdAt: string;
  project?: string;
  stationMode: 'in' | 'out' | 'both';
  deviceLabel: string;
}

interface CredentialsState {
  username: string;
  password: string;
  stationMode: 'in' | 'out' | 'both';
  deviceLabel: string;
  reset: boolean;
}

const activeTab = ref<'stations' | 'create'>('create');
const hasInitializedTab = ref(false);
const accounts = ref<GateAccount[]>([]);
const loading = ref(true);
const busy = ref(false);
const error = ref('');
const openMenuId = ref<string | null>(null);
const accountMenuStyle = ref<Record<string, string>>({});
const roleDropdownStyle = ref<Record<string, string>>({});
const shiftDropdownStyle = ref<Record<string, string>>({});
const openMenuAccount = computed(() =>
  openMenuId.value ? accounts.value.find(a => a.id === openMenuId.value) || null : null
);
const credentials = ref<CredentialsState | null>(null);

function computeFloatingMenuStyle(
  triggerEl: HTMLElement,
  opts: { width?: number; estimatedHeight: number; alignRight?: boolean }
): Record<string, string> {
  const rect = triggerEl.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = opts.width ?? rect.width;
  const gap = 6;
  const spaceBelow = vh - rect.bottom - 12;
  const openUpward = spaceBelow < opts.estimatedHeight && rect.top > spaceBelow;
  const rawLeft = opts.alignRight ? rect.right - width : rect.left;
  const clampedLeft = Math.max(12, Math.min(rawLeft, vw - width - 12));
  const style: Record<string, string> = {
    left: `${Math.round(clampedLeft)}px`,
    width: `${Math.round(width)}px`
  };
  if (openUpward) {
    style.bottom = `${Math.round(vh - rect.top + gap)}px`;
  } else {
    style.top = `${Math.round(rect.bottom + gap)}px`;
  }
  return style;
}

function toggleAccountMenu(account: GateAccount, event: MouseEvent) {
  roleDropdownOpen.value = false;
  shiftDropdownOpen.value = false;
  if (openMenuId.value === account.id) {
    openMenuId.value = null;
    return;
  }
  const el = event.currentTarget as HTMLElement | null;
  if (el) {
    accountMenuStyle.value = computeFloatingMenuStyle(el, {
      width: 196,
      estimatedHeight: 310,
      alignRight: true
    });
  }
  openMenuId.value = account.id;
}

function toggleRoleDropdown(event: MouseEvent) {
  openMenuId.value = null;
  shiftDropdownOpen.value = false;
  if (roleDropdownOpen.value) {
    roleDropdownOpen.value = false;
    return;
  }
  const el = event.currentTarget as HTMLElement | null;
  if (el) {
    roleDropdownStyle.value = computeFloatingMenuStyle(el, {
      estimatedHeight: 168
    });
  }
  roleDropdownOpen.value = true;
}

function toggleShiftDropdown(event: MouseEvent) {
  openMenuId.value = null;
  roleDropdownOpen.value = false;
  if (shiftDropdownOpen.value) {
    shiftDropdownOpen.value = false;
    return;
  }
  const el = event.currentTarget as HTMLElement | null;
  if (el) {
    shiftDropdownStyle.value = computeFloatingMenuStyle(el, {
      estimatedHeight: 176
    });
  }
  shiftDropdownOpen.value = true;
}

function closeAllPopovers() {
  openMenuId.value = null;
  roleDropdownOpen.value = false;
  shiftDropdownOpen.value = false;
}

// Form state
const selectedDeviceType = ref<'tab' | 'ipad'>('tab');
const deviceNumber = ref<number>(1);
const storeBranch = ref('');
const username = ref('');
const stationMode = ref<'in' | 'out' | 'both'>('in');
const roleDropdownOpen = ref(false);
const shiftDropdownOpen = ref(false);

// Inline edit state
const editingPicId = ref<string | null>(null);
const editPicName = ref('');

type ShiftPreset = 'eod' | '8h' | '12h' | 'custom';
const shiftPresets = computed<{ id: ShiftPreset; label: string }[]>(() => [
  { id: 'eod', label: pick('Today (until 23:59)', 'Hari ini (sampai 23:59)') },
  { id: '8h', label: pick('8 Hours', '8 Jam') },
  { id: '12h', label: pick('12 Hours', '12 Jam') },
  { id: 'custom', label: pick('Custom Time', 'Atur Sendiri') }
]);

const selectedPreset = ref<ShiftPreset>('eod');
const customExpires = ref(getPresetExpiry('eod'));

const loginUrl = computed(() => `${window.location.origin}/login?mode=gate`);

const nextTabNumber = computed(() => getNextDeviceNumber('tab'));
const nextIpadNumber = computed(() => getNextDeviceNumber('ipad'));

function selectRole(mode: 'in' | 'out' | 'both') {
  stationMode.value = mode;
  roleDropdownOpen.value = false;
}

function selectShift(preset: ShiftPreset) {
  applyPreset(preset);
  shiftDropdownOpen.value = false;
}

// Automatic device numbering logic
function getNextDeviceNumber(type: 'tab' | 'ipad'): number {
  const prefix = type === 'tab' ? 'tab' : 'ipad';
  let maxNum = 0;
  for (const a of accounts.value) {
    const raw = (a.deviceLabel || a.username || '').toLowerCase();
    if (raw.includes(prefix)) {
      const match = raw.match(/\d+/);
      if (match) {
        const n = parseInt(match[0], 10);
        if (!isNaN(n) && n > maxNum) maxNum = n;
      } else {
        if (maxNum < 1) maxNum = 1;
      }
    }
  }
  return maxNum + 1;
}

function selectDeviceType(type: 'tab' | 'ipad') {
  selectedDeviceType.value = type;
  deviceNumber.value = getNextDeviceNumber(type);
}

const deviceTag = computed(() => {
  return selectedDeviceType.value === 'tab' ? `Tab ${deviceNumber.value}` : `iPad ${deviceNumber.value}`;
});

const fullDeviceLabel = computed(() => {
  const branch = storeBranch.value.trim();
  return branch ? `${deviceTag.value} · ${branch}` : deviceTag.value;
});

function parseDeviceName(a: GateAccount): string {
  const raw = a.deviceLabel || a.username || pick('Device', 'Perangkat');
  if (raw.includes(' · ')) return raw.split(' · ')[0];
  if (raw.includes(' - ')) return raw.split(' - ')[0];
  return raw;
}

function parseBranch(a: GateAccount): string {
  const raw = a.deviceLabel || '';
  if (raw.includes(' · ')) return raw.split(' · ').slice(1).join(' · ');
  if (raw.includes(' - ')) return raw.split(' - ').slice(1).join(' - ');
  return '';
}

function roleLabel(mode: string): string {
  if (mode === 'in') return pick('Entrance', 'Masuk');
  if (mode === 'out') return pick('Exit', 'Keluar');
  return pick('In & Out', 'Masuk & Keluar');
}

function roleBadgeClass(mode: string): string {
  if (mode === 'in') return 'bg-moss-50 text-moss-800 border border-moss-200/60';
  if (mode === 'out') return 'bg-amber-50 text-amber-800 border border-amber-200/60';
  return 'bg-neutral-100 text-neutral-800 border border-black/5';
}

function getPresetExpiry(preset: ShiftPreset): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const toInput = (d: Date) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

  if (preset === '8h') return toInput(new Date(now.getTime() + 8 * 3600 * 1000));
  if (preset === '12h') return toInput(new Date(now.getTime() + 12 * 3600 * 1000));
  if (preset === 'eod') {
    const end = new Date(now);
    if (end.getHours() >= 23) end.setDate(end.getDate() + 1);
    end.setHours(23, 59, 0, 0);
    return toInput(end);
  }
  return toInput(new Date(now.getTime() + 8 * 3600 * 1000));
}

function applyPreset(preset: ShiftPreset) {
  selectedPreset.value = preset;
  if (preset !== 'custom') {
    customExpires.value = getPresetExpiry(preset);
  }
}

const shiftDurationSummary = computed(() => {
  if (selectedPreset.value === 'eod') {
    return pick('Today until 23:59', 'Hari ini sampai 23:59');
  }
  const d = new Date(customExpires.value);
  if (Number.isNaN(d.getTime())) return pick('Today until 23:59', 'Hari ini sampai 23:59');
  const diff = d.getTime() - Date.now();
  if (diff <= 0) return pick('Expired', 'Kedaluwarsa');
  const hrs = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const endTime = d.toLocaleTimeString(isId.value ? 'id-ID' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
  return hrs > 0
    ? pick('~{hrs}h {mins}m (ends {time})', '~{hrs}j {mins}m (sampai {time})', { hrs, mins, time: endTime })
    : pick('~{mins}m', '~{mins}m', { mins });
});

function formatWhen(value: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? '—'
    : d.toLocaleString(isId.value ? 'id-ID' : 'en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function formatAgo(value: string | null): string {
  if (!value) return '—';
  const target = new Date(value).getTime();
  const diff = Date.now() - target;
  if (diff <= 0) return pick('just now', 'baru saja');
  const hrs = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return hrs > 0
    ? pick('{hrs}h ago', '{hrs} jam lalu', { hrs })
    : pick('{mins}m ago', '{mins} mnt lalu', { mins });
}

const isExpired = (a: GateAccount) => Boolean(a.expiresAt) && new Date(a.expiresAt as string).getTime() <= Date.now();
const statusLabel = (a: GateAccount) =>
  isExpired(a)
    ? pick('Expired', 'Kedaluwarsa')
    : a.status === 'suspended'
    ? pick('Paused', 'Nonaktif')
    : pick('Active', 'Aktif');
const statusClass = (a: GateAccount) =>
  isExpired(a) ? 'text-bronze-700' : a.status === 'suspended' ? 'text-oxblood-700' : 'text-moss-700';
const statusDotClass = (a: GateAccount) =>
  isExpired(a) ? 'bg-bronze-600' : a.status === 'suspended' ? 'bg-oxblood-600' : 'bg-moss-600';

async function call(path: string, init: RequestInit = {}) {
  const res = await apiFetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init.headers || {}) }
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new Error(json?.error || pick('Request failed ({status})', 'Permintaan gagal ({status})', { status: res.status }));
  }
  return json;
}

async function load() {
  loading.value = true;
  try {
    const json = await call(`/api/gate-accounts?project=${encodeURIComponent(props.projectId)}`);
    accounts.value = json.data;
    error.value = '';
    deviceNumber.value = getNextDeviceNumber(selectedDeviceType.value);
    if (!hasInitializedTab.value) {
      activeTab.value = accounts.value.length > 0 ? 'stations' : 'create';
      hasInitializedTab.value = true;
    } else if (accounts.value.length === 0) {
      activeTab.value = 'create';
    }
  } catch (err: any) {
    error.value = err?.message || pick('Could not load scanner devices.', 'Gagal memuat daftar perangkat scanner.');
  } finally {
    loading.value = false;
  }
}

watch(activeTab, (tab) => {
  if (tab === 'create') {
    deviceNumber.value = getNextDeviceNumber(selectedDeviceType.value);
  }
});

async function create() {
  if (busy.value || !username.value.trim()) return;
  busy.value = true;
  error.value = '';
  try {
    const at = new Date(customExpires.value);
    if (Number.isNaN(at.getTime())) throw new Error(pick('Please choose an expiry date and time.', 'Pilih tanggal dan jam kedaluwarsa dulu.'));
    const picName = username.value.trim();
    const devName = fullDeviceLabel.value;
    
    const json = await call('/api/gate-accounts', {
      method: 'POST',
      body: JSON.stringify({
        project: props.projectId,
        username: picName,
        deviceLabel: devName,
        stationMode: stationMode.value,
        expiresAt: at.toISOString()
      })
    });
    credentials.value = {
      username: json.data.username,
      password: json.password,
      stationMode: json.data.stationMode || stationMode.value,
      deviceLabel: json.data.deviceLabel || devName,
      reset: false
    };
    username.value = '';
    storeBranch.value = '';
    applyPreset('eod');
    await load();
    activeTab.value = 'stations';
  } catch (err: any) {
    error.value = err?.message || pick('Could not create scanner login.', 'Gagal membuat akses scanner.');
  } finally {
    busy.value = false;
  }
}

function startEditPic(a: GateAccount) {
  editingPicId.value = a.id;
  editPicName.value = a.username;
}

async function savePic(a: GateAccount) {
  if (!editPicName.value.trim()) return;
  busy.value = true;
  try {
    const trimmed = editPicName.value.trim();
    await patch(a, { username: trimmed }, pick('Staff updated to {name}.', 'Nama staf diubah menjadi {name}.', { name: trimmed }));
    editingPicId.value = null;
  } finally {
    busy.value = false;
  }
}

async function resetPassword(a: GateAccount) {
  busy.value = true;
  try {
    const json = await call(`/api/gate-accounts/${encodeURIComponent(a.id)}/reset-password`, { method: 'POST' });
    credentials.value = {
      username: a.username,
      password: json.password,
      stationMode: a.stationMode,
      deviceLabel: a.deviceLabel,
      reset: true
    };
    activeTab.value = 'stations';
  } catch (err: any) {
    emit('toast', err?.message || pick('Could not generate a new access code.', 'Gagal membuat kode akses baru.'));
  } finally {
    busy.value = false;
  }
}

async function patch(a: GateAccount, body: Record<string, unknown>, done: string) {
  busy.value = true;
  try {
    await call(`/api/gate-accounts/${encodeURIComponent(a.id)}`, { method: 'PATCH', body: JSON.stringify(body) });
    await load();
    emit('toast', done);
  } catch (err: any) {
    emit('toast', err?.message || pick('Could not update this device.', 'Gagal memperbarui perangkat.'));
  } finally {
    busy.value = false;
  }
}

const toggleSuspend = (a: GateAccount) =>
  patch(
    a,
    { status: a.status === 'suspended' ? 'active' : 'suspended' },
    a.status === 'suspended'
      ? pick('{name} is active again.', '{name} aktif kembali.', { name: a.deviceLabel || a.username })
      : pick('{name} paused.', '{name} dinonaktifkan sementara.', { name: a.deviceLabel || a.username })
  );

function extendHours(a: GateAccount, hours: number) {
  const base = Math.max(Date.now(), a.expiresAt ? new Date(a.expiresAt).getTime() : 0);
  const target = new Date(base + hours * 3600 * 1000).toISOString();
  return patch(
    a,
    { expiresAt: target },
    pick('{name} extended by +{hours}h.', 'Akses {name} diperpanjang +{hours} jam.', { name: a.deviceLabel || a.username, hours })
  );
}

async function updateStationMode(a: GateAccount, newMode: 'in' | 'out' | 'both') {
  if (a.stationMode === newMode) return;
  const label = roleLabel(newMode);
  await patch(
    a,
    { stationMode: newMode },
    pick('{name} switched to {role}.', '{name} diubah ke mode {role}.', { name: a.deviceLabel || a.username, role: label })
  );
}

async function remove(a: GateAccount) {
  busy.value = true;
  try {
    await call(`/api/gate-accounts/${encodeURIComponent(a.id)}`, { method: 'DELETE' });
    await load();
    emit('toast', pick('{name} removed.', 'Akses {name} dihapus.', { name: a.deviceLabel || a.username }));
  } catch (err: any) {
    emit('toast', err?.message || pick('Could not remove access.', 'Gagal menghapus akses.'));
  } finally {
    busy.value = false;
  }
}

async function copyCredentials() {
  if (!credentials.value) return;
  const roleText =
    credentials.value.stationMode === 'in'
      ? pick('Entrance Only', 'Pintu Masuk Saja')
      : credentials.value.stationMode === 'out'
      ? pick('Exit Only', 'Pintu Keluar Saja')
      : pick('Entrance & Exit', 'Masuk & Keluar');
  const lines = [
    pick('707 Door Scanner — {title}', '707 Door Scanner — {title}', { title: props.projectTitle }),
    pick('Device: {device}', 'Perangkat: {device}', { device: credentials.value.deviceLabel || credentials.value.username }),
    pick('Staff: {staff}', 'Staf: {staff}', { staff: credentials.value.username }),
    pick('Gate Mode: {role}', 'Mode Pintu: {role}', { role: roleText }),
    pick('Access Code: {code}', 'Kode Akses: {code}', { code: credentials.value.password }),
    pick('Login Link: {url}', 'Link Login: {url}', { url: loginUrl.value })
  ];

  try {
    await navigator.clipboard.writeText(lines.join('\n'));
    emit('toast', pick('Scanner login copied to clipboard.', 'Info akses scanner sudah disalin.'));
  } catch {
    emit('toast', pick('Could not copy — please copy it manually.', 'Gagal menyalin — silakan salin manual.'));
  }
}

function handleDocClick(e: MouseEvent) {
  const target = e.target as HTMLElement;
  if (target.closest('.gate-floating-popover')) return;
  if (openMenuId.value && !target.closest('.overflow-menu-container')) {
    openMenuId.value = null;
  }
  if (roleDropdownOpen.value && !target.closest('.role-dropdown-container')) {
    roleDropdownOpen.value = false;
  }
  if (shiftDropdownOpen.value && !target.closest('.shift-dropdown-container')) {
    shiftDropdownOpen.value = false;
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') closeAllPopovers();
}

onMounted(() => {
  document.addEventListener('click', handleDocClick);
  window.addEventListener('keydown', handleKeydown);
  window.addEventListener('resize', closeAllPopovers);
  load();
});

onUnmounted(() => {
  document.removeEventListener('click', handleDocClick);
  window.removeEventListener('keydown', handleKeydown);
  window.removeEventListener('resize', closeAllPopovers);
});
</script>
