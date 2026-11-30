<template>
  <div class="h-screen w-screen overflow-hidden flex flex-col justify-between bg-[#0a0a0a] text-white font-sans relative select-none hub-root dark-dev-portal" data-name="707 Dev Portal">
    
    <!-- 1. Main Header strictly matching user mode tokens with subroute indicator (Inverted Obsidian Dark) -->
    <header 
      class="w-full h-[48px] px-[24px] py-[8px] flex items-center justify-between shrink-0 z-40 transition-colors"
      :class="currentTab ? 'sticky top-0 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-white/[0.08]' : 'absolute top-0 left-0 right-0 bg-transparent border-b-transparent'"
      data-name="Header"
    >
      <!-- Left: 707 Logo (Inverted White) + Dev Badge only -->
      <div class="flex items-center gap-[10px] h-[20px]" data-name="Logo">
        <router-link to="/dev" class="h-[18px] relative shrink-0 flex items-center cursor-pointer hover:opacity-85 transition-opacity" title="707 Design Studio">
          <img 
            :src="FIGMA_ASSETS.logoDesignStudio" 
            alt="707 Design Studio" 
            class="h-[18px] w-auto object-contain pointer-events-none brightness-0 invert" 
          />
        </router-link>
        <span class="inline-flex items-center px-1.5 py-[2px] rounded-[5px] bg-white/[0.08] border border-white/15 text-[10px] font-medium text-white/90 leading-none whitespace-nowrap select-none">
          Dev
        </span>

        <!-- Return to Dev Home Breadcrumb Button (when inside subroute) -->
        <template v-if="currentTab">
          <span class="text-neutral-600">/</span>
          <router-link 
            to="/dev" 
            class="inline-flex items-center gap-1 text-[11px] text-neutral-400 hover:text-white transition-colors px-1.5 py-0.5 rounded hover:bg-white/10"
            :title="pick('Back to Admin Home (ESC)', 'Kembali ke Beranda Admin (ESC)')"
          >
            <ChevronLeft class="w-3.5 h-3.5 stroke-[2]" />
            <span>{{ pick('Home', 'Beranda') }}</span>
          </router-link>
        </template>
      </div>

      <!-- Right: Notifications & Profile Icon (Inverted) -->
      <div class="flex items-center gap-[24px]" data-name="Icons Container">
        <!-- Bell Notification Icon with Inverted White Bell -->
        <NotificationsMenu v-if="authStore.isAuthenticated" :dark="true" class="[&_button]:text-white [&_svg]:text-white [&_span]:ring-[#0a0a0a]" />

        <!-- Minimal Profile / User Icon -->
        <div class="relative flex items-center">
          <button 
            @click="showUserProfileModal = !showUserProfileModal"
            class="relative size-[24px] flex items-center justify-center apple-press cursor-pointer hover:opacity-80 transition-opacity border-0 border-none outline-none bg-transparent shadow-none p-0 shrink-0 text-white group"
            :title="pick('Admin Profile', 'Profil Admin')"
          >
            <div class="relative size-[22px] rounded-full bg-white text-black flex items-center justify-center font-707 text-[10px] font-semibold tracking-tight shadow-xs select-none transition-transform duration-200 group-hover:scale-105">
              {{ userInitials }}
              <span class="absolute -bottom-0.5 -right-0.5 size-[6px] rounded-full bg-moss-500 border border-[#0a0a0a]" />
            </div>
          </button>

          <!-- Anchored UserProfileModal -->
          <UserProfileModal
            v-if="authStore.isAuthenticated"
            :is-open="showUserProfileModal"
            :dark="true"
            @close="showUserProfileModal = false"
            @open-analytics="handleAnalytics"
            @open-settings="showUserProfileModal = false"
            @open-projects="handleOpenProjects"
            @open-whats-new="handleOpenWhatsNew"
            @sign-out="handleSignOut"
          />
        </div>
      </div>
    </header>

    <!-- 2. Centered Main Content Hub (Shown when on /dev home: Smoked Glass) -->
    <main 
      v-if="!currentTab"
      class="relative flex-1 w-full h-full overflow-hidden flex flex-col items-center select-none"
      data-name="Main Content Container"
    >
      <!-- Grouped Headline + Categories Shortcut Section: Centered at 50vh -->
      <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center w-full max-w-[800px] px-4 pointer-events-auto">
        <section class="flex flex-col items-center gap-[28px] md:gap-[32px] w-full shrink-0" data-name="Intro Container">
          
          <!-- Smart Dynamic Editorial Dev Headline (Crisp White) -->
          <h1 class="font-707 text-[28px] md:text-[30px] font-normal text-white text-center tracking-[-0.56px] leading-[36px] max-w-[780px] [text-wrap:balance] transition-all duration-300">
            {{ adaptiveDevGreeting }}
          </h1>

          <!-- 4 Aligned Icons Container (Exact user mode gap & button tokens, default container hidden) -->
          <div class="flex gap-[32px] md:gap-[40px] items-start justify-center px-[16px] py-[8px] w-full" data-name="Buttons Container">
            
            <!-- 1. Review Gate -->
            <div class="flex flex-col gap-[10px] items-center justify-center w-[96px]" data-name="Button Container">
              <div class="relative size-[88px]">
                <button 
                  @click="router.push('/dev/review')"
                  class="category-menu-btn apple-glass-btn flex items-center justify-center p-[8px] rounded-[12px] size-full apple-press cursor-pointer transition-all duration-200 group bg-transparent hover:bg-white/[0.08] active:bg-white/[0.14]"
                  :title="pick('Review Queue: Pending Submissions', 'Antrean Review: Pengajuan Menunggu')"
                >
                  <div class="size-[32px] relative shrink-0 flex items-center justify-center text-white/80 group-hover:text-white transition-colors">
                    <Layers class="size-full stroke-[1.4] transition-transform duration-200 group-hover:scale-105" />
                  </div>
                </button>

                <!-- Pending count badge -->
                <span 
                  v-if="pendingProjects.length > 0"
                  class="absolute -top-1.5 -right-1.5 bg-white text-black font-707 text-[8.5px] tracking-wider uppercase px-1.5 py-0.5 rounded-[4px] pointer-events-none shadow-xs font-semibold"
                >
                  {{ pick('{n} New', '{n} Baru', { n: pendingProjects.length }) }}
                </span>
              </div>
              <p class="font-707 text-[13px] md:text-[14px] text-white/80 group-hover:text-white text-center leading-[18px] font-normal transition-colors">
                {{ pick('Review Queue', 'Antrean Review') }}
              </p>
            </div>

            <!-- 2. Brand Houses -->
            <div class="flex flex-col gap-[10px] items-center justify-center w-[96px]" data-name="Button Container">
              <button 
                @click="router.push('/dev/brands')"
                class="category-menu-btn apple-glass-btn flex items-center justify-center p-[8px] rounded-[12px] size-[88px] apple-press cursor-pointer transition-all duration-200 group bg-transparent hover:bg-white/[0.08] active:bg-white/[0.14]"
                :title="pick('Brand Directory', 'Daftar Brand')"
              >
                <div class="size-[32px] relative shrink-0 flex items-center justify-center text-white/80 group-hover:text-white transition-colors">
                  <Building2 class="size-full stroke-[1.4] transition-transform duration-200 group-hover:scale-105" />
                </div>
              </button>
              <p class="font-707 text-[13px] md:text-[14px] text-white/80 group-hover:text-white text-center leading-[18px] font-normal transition-colors">
                {{ pick('Brands', 'Daftar Brand') }}
              </p>
            </div>

            <!-- 3. Foundry Blueprints -->
            <div class="flex flex-col gap-[10px] items-center justify-center w-[96px]" data-name="Button Container">
              <button 
                @click="router.push('/dev/foundry')"
                class="category-menu-btn apple-glass-btn flex items-center justify-center p-[8px] rounded-[12px] size-[88px] apple-press cursor-pointer transition-all duration-200 group bg-transparent hover:bg-white/[0.08] active:bg-white/[0.14]"
                :title="pick('Templates & Layouts', 'Template & Layout')"
              >
                <div class="size-[32px] relative shrink-0 flex items-center justify-center text-white/80 group-hover:text-white transition-colors">
                  <Boxes class="size-full stroke-[1.4] transition-transform duration-200 group-hover:scale-105" />
                </div>
              </button>
              <p class="font-707 text-[13px] md:text-[14px] text-white/80 group-hover:text-white text-center leading-[18px] font-normal transition-colors">
                {{ pick('Templates', 'Template') }}
              </p>
            </div>

            <!-- 4. Team Roster -->
            <div class="flex flex-col gap-[10px] items-center justify-center w-[96px]" data-name="Button Container">
              <button 
                @click="router.push('/dev/roster')"
                class="relative category-menu-btn apple-glass-btn flex items-center justify-center p-[8px] rounded-[12px] size-[88px] apple-press cursor-pointer transition-all duration-200 group bg-transparent hover:bg-white/[0.08] active:bg-white/[0.14]"
                :title="pick('Team & Access', 'Tim & Akses')"
              >
                <div class="size-[32px] relative shrink-0 flex items-center justify-center text-white/80 group-hover:text-white transition-colors">
                  <Users class="size-full stroke-[1.4] transition-transform duration-200 group-hover:scale-105" />
                </div>
                <span 
                  v-if="pendingUsers.length > 0"
                  class="absolute -top-1.5 -right-1.5 bg-white text-black font-707 text-[8.5px] tracking-wider uppercase px-1.5 py-0.5 rounded-[4px] pointer-events-none shadow-xs font-semibold"
                >
                  {{ pick('{n} New', '{n} Baru', { n: pendingUsers.length }) }}
                </span>
              </button>
              <p class="font-707 text-[13px] md:text-[14px] text-white/80 group-hover:text-white text-center leading-[18px] font-normal transition-colors">
                {{ pick('Team Roster', 'Tim & Akses') }}
              </p>
            </div>

          </div>
        </section>
      </div>
    </main>

    <!-- 3. Full-Page Sub-Route Workspaces (Option 2: Following Global Padding w-full px-[24px]) -->
    <main 
      v-else
      class="flex-1 w-full overflow-y-auto select-none px-[24px] py-[20px] md:py-[24px]"
      data-name="Subroute Workspace Container"
    >
      <div class="w-full flex flex-col gap-6">
        
        <!-- Header Banner -->
        <div class="flex flex-col gap-1 pb-4 border-b border-white/[0.08]">
          <div class="flex items-center gap-2">
            <h2 class="text-[22px] font-medium text-white font-707 tracking-tight">
              {{ subrouteMeta.title }}
            </h2>
            <span 
              v-if="subrouteMeta.count !== undefined" 
              class="px-2 py-0.5 rounded-[5px] bg-white/[0.08] text-[11px] text-white/90 font-medium border border-white/10"
            >
              {{ subrouteMeta.count }}
            </span>
          </div>
          <p class="text-[13px] text-neutral-400 font-light">
            {{ subrouteMeta.description }}
          </p>
        </div>

        <!-- SUBROUTE 1: REVIEW GATE -->
        <div v-if="currentTab === 'review'" class="flex flex-col gap-6">
          <div v-if="pendingProjects.length === 0" class="py-20 text-center flex flex-col items-center justify-center gap-3 bg-transparent rounded-[16px] border border-white/[0.08]">
            <div class="size-12 rounded-full bg-moss-950/60 text-moss-300 flex items-center justify-center border border-moss-700/50">
              <CheckCircle2 class="size-6 stroke-[1.6]" />
            </div>
            <div class="flex flex-col gap-1 items-center">
              <h3 class="text-[17px] font-medium text-white">{{ pick('All caught up — nothing waiting for review', 'Semua beres — belum ada yang perlu direview') }}</h3>
              <p class="text-[13px] text-neutral-400 max-w-[420px]">
                {{ pick('No campaigns are waiting for approval right now. New submissions from brands will show up here.', 'Belum ada kampanye yang nunggu persetujuan. Pengajuan baru dari tim brand bakal langsung muncul di sini.') }}
              </p>
            </div>
          </div>

          <div v-else class="grid grid-cols-1 gap-4">
            <div 
              v-for="p in pendingProjects" 
              :key="p.id"
              class="p-6 bg-transparent rounded-[16px] border border-white/[0.08] hover:border-white/20 hover:bg-white/[0.02] transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div class="flex flex-col gap-2 min-w-0">
                <div class="flex items-center gap-2">
                  <span class="text-[10px] uppercase px-2 py-0.5 rounded bg-white text-black font-semibold">
                    {{ p.brand_slug || 'atmos' }}
                  </span>
                  <span class="text-[10.5px] text-amber-300 bg-amber-950/60 border border-amber-800/60 px-2 py-0.5 rounded">
                    {{ p.pending_update_at ? pick('Live Update', 'Update Halaman Tayang') : pick('New Launch', 'Peluncuran Baru') }}
                  </span>
                  <span class="text-[11px] text-neutral-400">
                    {{ pick('Submitted {date}', 'Diajukan {date}', { date: formatDate(p.pending_update_at || p.updated_at) }) }}
                  </span>
                </div>

                <h3 class="text-[20px] font-medium text-white truncate">{{ p.title }}</h3>
                
                <span class="text-[12px] text-neutral-400">
                  {{ pick('Public Link:', 'Link Publik:') }} <code class="px-1.5 py-0.5 rounded bg-white/[0.08] text-white/90">/{{ p.brand_slug || 'atmos' }}/{{ p.slug }}</code>
                </span>
              </div>

              <div class="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  @click="handleInspectProject(p)"
                  class="h-[36px] px-4 rounded-[8px] border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[11.5px] uppercase tracking-wider text-white transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <ExternalLink class="w-3.5 h-3.5" />
                  <span>{{ pick('Inspect', 'Periksa') }}</span>
                </button>
                <button
                  type="button"
                  @click="handleApproveProject(p.id)"
                  class="h-[36px] px-5 rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[11.5px] uppercase tracking-wider transition-colors cursor-pointer border-none flex items-center gap-1.5 shadow-xs font-semibold"
                >
                  <CheckCircle2 class="w-3.5 h-3.5" />
                  <span>{{ pick('Approve & Publish', 'Setujui & Tayangkan') }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- SUBROUTE 2: BRAND HOUSES -->
        <div v-if="currentTab === 'brands'" class="flex flex-col gap-6">
          <!-- Search & Action Toolbar -->
          <div class="flex items-center justify-between gap-4">
            <div class="relative w-full max-w-[340px]">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-neutral-400" />
              <input 
                v-model="brandSearchQuery"
                type="text" 
                :placeholder="pick('Search brands...', 'Cari brand...')" 
                class="w-full h-[36px] pl-9 pr-3 rounded-[8px] border border-white/10 bg-[#141414] text-[13px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition-colors"
              />
            </div>

            <button 
              type="button" 
              @click="showAddBrandModal = true" 
              class="h-[36px] px-3.5 rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[11px] uppercase tracking-wider transition-colors cursor-pointer border-none flex items-center gap-1.5 apple-press shadow-xs font-semibold shrink-0"
            >
              <Plus class="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{{ pick('New Brand', 'Brand Baru') }}</span>
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            <div 
              v-for="brand in filteredBrands" 
              :key="brand.id"
              class="bg-[#141414] rounded-[16px] border border-white/10 hover:border-white/20 p-5 flex flex-col justify-between gap-5 shadow-xs hover:shadow-md transition-all"
            >
              <div class="flex flex-col gap-3.5">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <div class="size-10 rounded-[10px] bg-white text-black flex items-center justify-center font-707 text-[14px] font-semibold uppercase tracking-tight">
                      {{ brand.name.slice(0, 2) }}
                    </div>
                    <div class="flex flex-col">
                      <h3 class="text-[17px] font-medium text-white leading-tight">{{ brand.name }}</h3>
                      <span class="text-[11.5px] text-neutral-400">/{{ brand.slug }}</span>
                    </div>
                  </div>
                  
                  <span class="px-2 py-0.5 rounded-[5px] bg-white/[0.08] border border-white/10 text-[11px] text-neutral-300 font-medium">
                    {{ getBrandDropCount(brand) === 1 ? pick('1 Campaign', '1 Kampanye') : pick('{n} Campaigns', '{n} Kampanye', { n: getBrandDropCount(brand) }) }}
                  </span>
                </div>

                <div class="flex items-center flex-wrap gap-1.5 text-[11px]">
                  <span class="text-neutral-500">{{ pick('Team:', 'Tim:') }}</span>
                  <span 
                    v-for="pic in getBrandPics(brand)" 
                    :key="pic.id" 
                    class="px-2 py-0.5 rounded bg-white/[0.06] text-neutral-300 border border-white/5"
                  >
                    {{ pic.name }}
                  </span>
                  <span v-if="getBrandPics(brand).length === 0" class="text-neutral-500 italic">{{ pick('No one assigned', 'Belum ada PIC') }}</span>
                </div>

                <div v-if="getBrandProjects(brand).length > 0" class="flex flex-col divide-y divide-white/[0.05] border-t border-white/[0.08] pt-2">
                  <div 
                    v-for="p in getBrandProjects(brand).slice(0, 3)" 
                    :key="p.id"
                    class="py-1.5 flex items-center justify-between text-[12px]"
                  >
                    <span class="truncate max-w-[180px] text-neutral-300">{{ p.title }}</span>
                    <span 
                      class="text-[9.5px] px-1.5 py-0.2 rounded border uppercase font-medium"
                      :class="isLiveProject(p) ? 'bg-moss-950/60 text-moss-300 border-moss-700/50' : 'bg-white/[0.06] text-neutral-400 border-white/10'"
                    >
                      {{ formatProjectStatus(p) }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="flex items-center justify-between pt-3.5 border-t border-white/[0.08]">
                <button
                  type="button"
                  @click="openBrandDetailsModal(brand)"
                  class="h-[32px] px-3 rounded-[8px] border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-[11.5px] uppercase tracking-wider text-neutral-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                  :title="pick('Edit brand name and link', 'Ubah nama dan link brand')"
                >
                  <Settings class="w-3.5 h-3.5 text-neutral-400" />
                  <span>{{ pick('Settings', 'Pengaturan') }}</span>
                </button>

                <button
                  type="button"
                  @click="handleAddPicForBrand(brand)"
                  class="h-[32px] px-3.5 rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[11.5px] uppercase tracking-wider font-semibold transition-colors cursor-pointer border-none flex items-center gap-1.5 apple-press shadow-xs"
                  :title="pick('Assign a team member as PIC for {name}', 'Tugaskan anggota tim jadi PIC untuk {name}', { name: brand.name })"
                >
                  <UserPlus class="w-3.5 h-3.5 stroke-[2]" />
                  <span>{{ pick('+ Add PIC', '+ Tambah PIC') }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- SUBROUTE 3: FOUNDRY -->
        <div v-else-if="currentTab === 'foundry'" class="flex flex-col gap-6">
          <!-- Filter & Action Toolbar -->
          <div class="flex items-center justify-between gap-4">
            <div class="flex items-center gap-2 overflow-x-auto pb-1">
              <button 
                v-for="cat in ['all', 'raffle', 'rsvp', 'hype_drop', 'lookbook', 'pass']" 
                :key="cat"
                @click="selectedFoundryCategory = cat"
                :class="selectedFoundryCategory === cat ? 'bg-white text-black font-semibold' : 'bg-[#141414] text-neutral-400 hover:text-white border border-white/10'"
                class="px-3 py-1.5 rounded-[8px] text-[11.5px] uppercase tracking-wider transition-all cursor-pointer border-none whitespace-nowrap"
              >
                {{ formatCategoryLabel(cat) }}
              </button>
            </div>

            <button 
              type="button" 
              @click="openBuildTemplateModal" 
              class="h-[36px] px-3.5 rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[11px] uppercase tracking-wider transition-colors cursor-pointer border-none flex items-center gap-1.5 apple-press shadow-xs font-semibold shrink-0"
            >
              <Plus class="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{{ pick('New Template', 'Template Baru') }}</span>
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            <div 
              v-for="tpl in filteredFoundryTemplates" 
              :key="tpl.id"
              class="bg-[#141414] rounded-[16px] border border-white/10 p-5 flex flex-col justify-between gap-5 shadow-[0_4px_20px_rgba(0,0,0,0.4)] hover:border-white/20 transition-all"
            >
              <div class="flex flex-col gap-2.5">
                <div class="flex items-center justify-between">
                  <span class="text-[10px] uppercase px-2 py-0.5 rounded bg-white/[0.06] text-neutral-300 border border-white/10 font-medium">
                    {{ formatCategoryLabel(tpl.category || 'raffle') }}
                  </span>
                  <span 
                    class="text-[9.5px] px-1.5 py-0.5 rounded border uppercase font-medium"
                    :class="tpl.status === 'published' ? 'bg-moss-950/60 text-moss-300 border-moss-700/50' : 'bg-white/[0.06] text-neutral-400 border-white/10'"
                  >
                    {{ tpl.status === 'draft' ? pick('Draft', 'Draf') : pick('Published', 'Tayang') }}
                  </span>
                </div>

                <h3 class="text-[17px] font-medium text-white">{{ tpl.name }}</h3>
                <p class="text-[12.5px] text-neutral-400 font-light line-clamp-2">
                  {{ tpl.description || pick('Ready-to-use layout template.', 'Template layout siap pakai.') }}
                </p>
              </div>

              <div class="flex items-center justify-between pt-3 border-t border-white/[0.08]">
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    @click="openEditTemplateModal(tpl)"
                    class="text-[11.5px] uppercase text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0"
                  >
                    {{ pick('Edit', 'Edit') }}
                  </button>
                  <span class="text-neutral-600">·</span>
                  <button
                    type="button"
                    @click="handleRemoveTemplate(tpl)"
                    class="text-[11.5px] uppercase text-neutral-500 hover:text-red-400 transition-colors cursor-pointer bg-transparent border-none p-0"
                  >
                    {{ pick('Remove', 'Hapus') }}
                  </button>
                </div>

                <button
                  type="button"
                  @click="handleEditInStudio(tpl)"
                  class="h-[30px] px-3 rounded-[6px] bg-white text-black hover:bg-neutral-200 text-[11px] uppercase tracking-wider transition-colors cursor-pointer border-none flex items-center gap-1 font-semibold"
                >
                  <span>{{ pick('Open in Studio', 'Buka di Studio') }}</span>
                  <ExternalLink class="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- SUBROUTE 4: TEAM ROSTER -->
        <div v-else-if="currentTab === 'roster'" class="flex flex-col gap-6">

          <!-- 0. Pending access requests (self sign-ups from the login page) -->
          <div v-if="pendingUsers.length > 0" class="flex flex-col gap-3 p-4 rounded-[12px] border border-white/20 bg-white/[0.04]" data-name="Pending Access Requests">
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-2">
                <UserPlus class="w-4 h-4 text-white" />
                <span class="text-[12px] uppercase tracking-wider text-white font-semibold">{{ pick('Pending access requests ({n})', 'Permintaan akses menunggu ({n})', { n: pendingUsers.length }) }}</span>
              </div>
              <span class="text-[11px] text-neutral-400 hidden sm:block">{{ pick('Approve to give them access to Studio and their brand.', 'Setujui supaya mereka bisa masuk ke Studio dan brand-nya.') }}</span>
            </div>
            <div
              v-for="u in pendingUsers"
              :key="u.id"
              class="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-[8px] bg-[#141414] border border-white/10"
            >
              <div class="flex-1 min-w-0">
                <div class="text-[13px] text-white font-medium truncate">{{ u.name }}</div>
                <div class="text-[11.5px] text-neutral-400 truncate">{{ u.email }}</div>
                <div class="text-[11px] text-neutral-500 mt-0.5">
                  {{ pick('Requested:', 'Diminta:') }} {{ (u.assignedBrands || []).join(', ') || '—' }}<span v-if="u.createdAt"> · {{ formatDate(u.createdAt) }}</span>
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <select
                  :value="pendingBrandChoice[u.id] ?? suggestBrandForRequest(u)"
                  @change="pendingBrandChoice[u.id] = ($event.target as HTMLSelectElement).value"
                  class="h-[32px] px-2.5 rounded-[8px] border border-white/10 bg-black text-[11.5px] text-neutral-200 outline-none focus:border-white/30 cursor-pointer max-w-[180px]"
                  :aria-label="pick('Brand for {name}', 'Brand untuk {name}', { name: u.name })"
                >
                  <option value="all">{{ pick('All Brands', 'Semua Brand') }}</option>
                  <option v-for="b in brandStore.brands" :key="b.id" :value="b.slug">{{ b.name }}</option>
                </select>
                <button
                  type="button"
                  :disabled="pendingActionId === u.id"
                  @click="handleApprovePending(u)"
                  class="h-[32px] px-3 rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[11px] uppercase tracking-wider font-semibold cursor-pointer border-none disabled:opacity-40"
                >
                  {{ pick('Approve', 'Setujui') }}
                </button>
                <button
                  type="button"
                  :disabled="pendingActionId === u.id"
                  @click="handleDeclinePending(u)"
                  class="h-[32px] px-3 rounded-[8px] bg-transparent text-neutral-300 hover:text-white border border-white/15 hover:border-white/30 text-[11px] uppercase tracking-wider cursor-pointer disabled:opacity-40"
                >
                  {{ pick('Decline', 'Tolak') }}
                </button>
              </div>
            </div>
          </div>
          
          <!-- 1. Executive Summary Metric Bar -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button 
              type="button"
              @click="selectedRoleFilter = 'all'"
              class="p-3.5 rounded-[12px] text-left transition-all cursor-pointer border"
              :class="selectedRoleFilter === 'all' ? 'bg-white/[0.08] border-white/30 shadow-xs' : 'bg-[#141414] border-white/10 hover:border-white/20'"
            >
              <div class="text-[11px] uppercase tracking-wider text-neutral-400">{{ pick('Total Team', 'Total Tim') }}</div>
              <div class="text-[22px] font-medium text-white font-707 mt-1">{{ teamUsers.length }}</div>
              <div class="text-[11px] text-neutral-500 mt-0.5">{{ pick('Active Studio accounts', 'Akun Studio aktif') }}</div>
            </button>

            <button 
              type="button"
              @click="selectedRoleFilter = 'superadmin'"
              class="p-3.5 rounded-[12px] text-left transition-all cursor-pointer border"
              :class="selectedRoleFilter === 'superadmin' ? 'bg-white/[0.08] border-white/30 shadow-xs' : 'bg-[#141414] border-white/10 hover:border-white/20'"
            >
              <div class="text-[11px] uppercase tracking-wider text-neutral-400">{{ pick('Superadmins', 'Superadmin') }}</div>
              <div class="text-[22px] font-medium text-white font-707 mt-1">{{ superadminCount }}</div>
              <div class="text-[11px] text-neutral-500 mt-0.5">{{ pick('Full Studio access', 'Akses penuh Studio') }}</div>
            </button>

            <button 
              type="button"
              @click="selectedRoleFilter = 'editor'"
              class="p-3.5 rounded-[12px] text-left transition-all cursor-pointer border"
              :class="selectedRoleFilter === 'editor' ? 'bg-white/[0.08] border-white/30 shadow-xs' : 'bg-[#141414] border-white/10 hover:border-white/20'"
            >
              <div class="text-[11px] uppercase tracking-wider text-neutral-400">{{ pick('Brand PICs', 'PIC Brand') }}</div>
              <div class="text-[22px] font-medium text-white font-707 mt-1">{{ brandPicCount }}</div>
              <div class="text-[11px] text-neutral-500 mt-0.5">{{ pick('Campaign managers', 'Pengelola kampanye') }}</div>
            </button>

            <button 
              type="button"
              @click="selectedRoleFilter = 'gate'"
              class="p-3.5 rounded-[12px] text-left transition-all cursor-pointer border"
              :class="selectedRoleFilter === 'gate' ? 'bg-white/[0.08] border-white/30 shadow-xs' : 'bg-[#141414] border-white/10 hover:border-white/20'"
            >
              <div class="text-[11px] uppercase tracking-wider text-neutral-400">{{ pick('Door PICs', 'PIC Pintu') }}</div>
              <div class="text-[22px] font-medium text-white font-707 mt-1">{{ gatePicCount }}</div>
              <div class="text-[11px] text-neutral-500 mt-0.5">{{ pick('Check-in scanner staff', 'Petugas scanner pintu') }}</div>
            </button>
          </div>

          <!-- 2. Search, Role Filter Tabs & Action Toolbar -->
          <div class="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
            <!-- Search & Filters -->
            <div class="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
              <!-- Search Input -->
              <div class="relative w-full sm:w-[260px]">
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-neutral-500" />
                <input 
                  v-model="userSearchQuery" 
                  type="text" 
                  :placeholder="pick('Search team...', 'Cari anggota tim...')" 
                  class="w-full h-[36px] pl-9 pr-3 rounded-[8px] border border-white/10 bg-[#141414] text-[13px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition-colors"
                />
              </div>

              <!-- Segmented Role Tabs -->
              <div class="flex items-center gap-1 p-0.5 bg-[#141414] border border-white/10 rounded-[8px]">
                <button
                  type="button"
                  @click="selectedRoleFilter = 'all'"
                  class="px-2.5 py-1 rounded-[6px] text-[11px] uppercase tracking-wider transition-colors cursor-pointer border-none"
                  :class="selectedRoleFilter === 'all' ? 'bg-white text-black font-semibold' : 'text-neutral-400 hover:text-white bg-transparent'"
                >
                  {{ pick('All ({n})', 'Semua ({n})', { n: teamUsers.length }) }}
                </button>
                <button
                  type="button"
                  @click="selectedRoleFilter = 'superadmin'"
                  class="px-2.5 py-1 rounded-[6px] text-[11px] uppercase tracking-wider transition-colors cursor-pointer border-none"
                  :class="selectedRoleFilter === 'superadmin' ? 'bg-white text-black font-semibold' : 'text-neutral-400 hover:text-white bg-transparent'"
                >
                  {{ pick('Admins ({n})', 'Admin ({n})', { n: superadminCount }) }}
                </button>
                <button
                  type="button"
                  @click="selectedRoleFilter = 'editor'"
                  class="px-2.5 py-1 rounded-[6px] text-[11px] uppercase tracking-wider transition-colors cursor-pointer border-none"
                  :class="selectedRoleFilter === 'editor' ? 'bg-white text-black font-semibold' : 'text-neutral-400 hover:text-white bg-transparent'"
                >
                  {{ pick('Brand PICs ({n})', 'PIC Brand ({n})', { n: brandPicCount }) }}
                </button>
                <button
                  type="button"
                  @click="selectedRoleFilter = 'gate'"
                  class="px-2.5 py-1 rounded-[6px] text-[11px] uppercase tracking-wider transition-colors cursor-pointer border-none"
                  :class="selectedRoleFilter === 'gate' ? 'bg-white text-black font-semibold' : 'text-neutral-400 hover:text-white bg-transparent'"
                >
                  {{ pick('Door PICs ({n})', 'PIC Pintu ({n})', { n: gatePicCount }) }}
                </button>
              </div>

              <!-- Brand House Scope Dropdown -->
              <select 
                v-model="selectedBrandFilter"
                class="h-[36px] px-3 rounded-[8px] border border-white/10 bg-[#141414] text-[11.5px] text-neutral-300 outline-none focus:border-white/30 cursor-pointer"
              >
                <option value="all">{{ pick('All Brands', 'Semua Brand') }}</option>
                <option v-for="b in brandStore.brands" :key="b.id" :value="b.slug">{{ b.name }}</option>
              </select>
            </div>

            <!-- View Toggle & Invite Member -->
            <div class="flex items-center gap-2.5 shrink-0 self-end lg:self-center">
              <!-- View Mode Toggle -->
              <div class="flex items-center gap-1 p-0.5 bg-[#141414] border border-white/10 rounded-[8px]">
                <button
                  type="button"
                  @click="rosterViewMode = 'grouped'"
                  class="p-1.5 rounded-[6px] transition-colors cursor-pointer border-none"
                  :class="rosterViewMode === 'grouped' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white bg-transparent'"
                  :title="pick('Card View', 'Tampilan Kartu')"
                >
                  <LayoutGrid class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  @click="rosterViewMode = 'table'"
                  class="p-1.5 rounded-[6px] transition-colors cursor-pointer border-none"
                  :class="rosterViewMode === 'table' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white bg-transparent'"
                  :title="pick('Table View', 'Tampilan Tabel')"
                >
                  <ListFilter class="w-3.5 h-3.5" />
                </button>
              </div>

              <!-- Invite Member Button -->
              <button 
                type="button" 
                @click="showAddUserModal = true" 
                class="h-[36px] px-3.5 rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[11px] uppercase tracking-wider transition-colors cursor-pointer border-none flex items-center gap-1.5 apple-press shadow-xs font-semibold shrink-0"
              >
                <Plus class="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{{ pick('Invite Member', 'Undang Anggota') }}</span>
              </button>
            </div>
          </div>

          <!-- Empty State when filtered results are empty -->
          <div v-if="filteredTeamUsers.length === 0" class="py-16 text-center flex flex-col items-center justify-center gap-2 rounded-[16px] border border-white/10 bg-[#141414]">
            <p class="text-[14px] text-white font-medium">{{ pick('No team members found', 'Anggota tim tidak ditemukan') }}</p>
            <p class="text-[12px] text-neutral-400">{{ pick('Try a different search or filter.', 'Coba ubah kata kunci atau filter kamu.') }}</p>
          </div>

          <!-- 3A. Grouped Role Sections View (Cleaner, Better Organized) -->
          <div v-else-if="rosterViewMode === 'grouped'" class="flex flex-col gap-8">
            
            <!-- SECTION 1: SUPERADMINS -->
            <div v-if="superadminUsers.length > 0" class="flex flex-col gap-3">
              <div class="flex items-center justify-between pb-2 border-b border-white/[0.08]">
                <div class="flex items-center gap-2">
                  <ShieldCheck class="w-4 h-4 text-white" />
                  <h3 class="text-[14px] font-medium text-white uppercase tracking-wider">{{ pick('Superadmins', 'Superadmin') }}</h3>
                  <span class="px-2 py-0.2 rounded-full bg-white text-black text-[10px] font-bold">{{ superadminUsers.length }}</span>
                </div>
                <span class="text-[11px] text-neutral-400">{{ pick('Full access & launch approval', 'Akses penuh & persetujuan tayang') }}</span>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                <div 
                  v-for="user in superadminUsers" 
                  :key="user.id"
                  class="p-4 rounded-[14px] bg-[#141414] border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div class="flex items-start justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0">
                      <div class="relative size-10 rounded-full bg-white text-black flex items-center justify-center font-707 text-[12px] font-semibold tracking-tight shrink-0">
                        {{ user.name.slice(0, 2).toUpperCase() }}
                        <span class="absolute -bottom-0.5 -right-0.5 size-[7px] rounded-full bg-moss-500 border border-[#141414]" />
                      </div>
                      <div class="flex flex-col min-w-0">
                        <span class="font-medium text-white truncate text-[14px]">{{ user.name }}</span>
                        <span class="text-[11.5px] text-neutral-400 truncate">{{ user.email }}</span>
                      </div>
                    </div>
                    <span class="px-2 py-0.5 rounded bg-white text-black font-semibold text-[9.5px] uppercase tracking-wider shrink-0">
                      {{ pick('Superadmin', 'Superadmin') }}
                    </span>
                  </div>

                  <div class="flex items-center justify-between pt-2.5 border-t border-white/[0.06] text-[11px]">
                    <span class="px-2 py-0.5 rounded bg-white/[0.06] text-neutral-300 border border-white/5">
                      {{ pick('All Brands', 'Semua Brand') }}
                    </span>

                    <div class="flex items-center gap-2">
                      <button
                        type="button"
                        @click="openPasswordModal(user)"
                        class="text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                        :title="pick('Reset Passkey', 'Reset Passkey')"
                      >
                        Passkey ↺
                      </button>
                      <span class="text-neutral-600">·</span>
                      <button
                        type="button"
                        @click="openEditUserModal(user)"
                        class="text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                      >
                        {{ pick('Edit', 'Edit') }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- SECTION 2: BRAND MANAGERS & PICS -->
            <div v-if="brandPicUsers.length > 0" class="flex flex-col gap-3">
              <div class="flex items-center justify-between pb-2 border-b border-white/[0.08]">
                <div class="flex items-center gap-2">
                  <Building2 class="w-4 h-4 text-moss-300" />
                  <h3 class="text-[14px] font-medium text-white uppercase tracking-wider">{{ pick('Brand Managers & PICs', 'Manajer & PIC Brand') }}</h3>
                  <span class="px-2 py-0.2 rounded-full bg-moss-950/60 text-moss-300 border border-moss-700/50 text-[10px] font-bold">{{ brandPicUsers.length }}</span>
                </div>
                <span class="text-[11px] text-neutral-400">{{ pick('Campaign creation & Hub access', 'Buat kampanye & kelola Hub') }}</span>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                <div 
                  v-for="user in brandPicUsers" 
                  :key="user.id"
                  class="p-4 rounded-[14px] bg-[#141414] border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div class="flex items-start justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0">
                      <div class="relative size-10 rounded-full bg-neutral-800 text-white flex items-center justify-center font-707 text-[12px] font-semibold tracking-tight shrink-0 border border-white/10">
                        {{ user.name.slice(0, 2).toUpperCase() }}
                        <span class="absolute -bottom-0.5 -right-0.5 size-[7px] rounded-full bg-moss-500 border border-[#141414]" />
                      </div>
                      <div class="flex flex-col min-w-0">
                        <span class="font-medium text-white truncate text-[14px]">{{ user.name }}</span>
                        <span class="text-[11.5px] text-neutral-400 truncate">{{ user.email }}</span>
                      </div>
                    </div>
                    <span class="px-2 py-0.5 rounded bg-moss-950/60 text-moss-300 border border-moss-700/50 text-[9.5px] uppercase tracking-wider shrink-0 font-medium">
                      {{ pick('Brand PIC', 'PIC Brand') }}
                    </span>
                  </div>

                  <div class="flex items-center justify-between pt-2.5 border-t border-white/[0.06] text-[11px]">
                    <div class="flex items-center flex-wrap gap-1">
                      <span 
                        v-for="b in user.assignedBrands" 
                        :key="b" 
                        class="px-2 py-0.5 rounded bg-white/[0.06] text-neutral-300 border border-white/5 uppercase"
                      >
                        {{ formatBrandName(b) }}
                      </span>
                    </div>

                    <div class="flex items-center gap-2">
                      <button
                        type="button"
                        @click="openPasswordModal(user)"
                        class="text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                        :title="pick('Reset Passkey', 'Reset Passkey')"
                      >
                        Passkey ↺
                      </button>
                      <span class="text-neutral-600">·</span>
                      <button
                        type="button"
                        @click="openEditUserModal(user)"
                        class="text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                      >
                        {{ pick('Edit', 'Edit') }}
                      </button>
                      <span class="text-neutral-600">·</span>
                      <button
                        type="button"
                        @click="handleRemoveUser(user)"
                        class="text-neutral-500 hover:text-red-400 transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                      >
                        {{ pick('Remove', 'Hapus') }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- SECTION 3: FIELD & DOOR ENTRANCE PICS -->
            <div v-if="gateUsers.length > 0" class="flex flex-col gap-3">
              <div class="flex items-center justify-between pb-2 border-b border-white/[0.08]">
                <div class="flex items-center gap-2">
                  <ScanLine class="w-4 h-4 text-neutral-300" />
                  <h3 class="text-[14px] font-medium text-white uppercase tracking-wider">{{ pick('Field Staff & Door PICs', 'Tim Lapangan & PIC Pintu') }}</h3>
                  <span class="px-2 py-0.2 rounded-full bg-white/[0.08] text-neutral-300 border border-white/10 text-[10px] font-bold">{{ gateUsers.length }}</span>
                </div>
                <span class="text-[11px] text-neutral-400">{{ pick('Check-in devices & event shifts', 'Perangkat scanner & shift acara') }}</span>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                <div 
                  v-for="user in gateUsers" 
                  :key="user.id"
                  class="p-4 rounded-[14px] bg-[#141414] border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div class="flex items-start justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0">
                      <div class="relative size-10 rounded-full bg-neutral-900 text-white flex items-center justify-center font-707 text-[12px] font-semibold tracking-tight shrink-0 border border-white/10">
                        {{ user.name.slice(0, 2).toUpperCase() }}
                        <span class="absolute -bottom-0.5 -right-0.5 size-[7px] rounded-full bg-moss-500 border border-[#141414]" />
                      </div>
                      <div class="flex flex-col min-w-0">
                        <span class="font-medium text-white truncate text-[14px]">{{ user.name }}</span>
                        <div class="flex items-center gap-2 text-[11px] text-neutral-400">
                          <span v-if="user.deviceLabel">{{ user.deviceLabel }}</span>
                          <span v-if="user.deviceLabel && user.stationMode">·</span>
                          <span v-if="user.stationMode" class="capitalize">
                            {{ user.stationMode === 'both'
                              ? pick('In/Out Station', 'Pos Masuk/Keluar')
                              : user.stationMode === 'in'
                                ? pick('Entry Station', 'Pos Masuk')
                                : user.stationMode === 'out'
                                  ? pick('Exit Station', 'Pos Keluar')
                                  : pick('{mode} Station', 'Pos {mode}', { mode: user.stationMode }) }}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span class="px-2 py-0.5 rounded bg-white/[0.08] text-neutral-300 border border-white/10 text-[9.5px] uppercase tracking-wider shrink-0 font-medium">
                      {{ pick('Door PIC', 'PIC Pintu') }}
                    </span>
                  </div>

                  <div class="flex items-center justify-between pt-2.5 border-t border-white/[0.06] text-[11px]">
                    <span class="text-neutral-400 text-[10.5px]">
                      {{ user.expiresAt ? pick('Valid until {date}', 'Aktif s/d {date}', { date: formatDate(user.expiresAt) }) : pick('Active Shift', 'Shift Aktif') }}
                    </span>

                    <div class="flex items-center gap-2">
                      <button
                        type="button"
                        @click="openPasswordModal(user)"
                        class="text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                        :title="pick('Reset Passkey', 'Reset Passkey')"
                      >
                        Passkey ↺
                      </button>
                      <span class="text-neutral-600">·</span>
                      <button
                        type="button"
                        @click="openEditUserModal(user)"
                        class="text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                      >
                        {{ pick('Edit', 'Edit') }}
                      </button>
                      <span class="text-neutral-600">·</span>
                      <button
                        type="button"
                        @click="handleRemoveUser(user)"
                        class="text-neutral-500 hover:text-red-400 transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                      >
                        {{ pick('Remove', 'Hapus') }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <!-- 3B. Compact Table View (Clean and Structured) -->
          <div v-else class="bg-[#141414] rounded-[16px] border border-white/10 overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.4)]">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-white/[0.08] bg-white/[0.02] text-[11px] uppercase text-neutral-400 tracking-wider">
                  <th class="py-3 px-5 font-normal">{{ pick('Member', 'Anggota') }}</th>
                  <th class="py-3 px-4 font-normal">{{ pick('Role', 'Peran') }}</th>
                  <th class="py-3 px-4 font-normal">{{ pick('Brand Access', 'Akses Brand') }}</th>
                  <th class="py-3 px-5 font-normal text-right">{{ pick('Actions', 'Aksi') }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-white/[0.05] text-[13px]">
                <tr 
                  v-for="user in filteredTeamUsers" 
                  :key="user.id"
                  class="hover:bg-white/[0.02] transition-colors"
                >
                  <td class="py-3.5 px-5">
                    <div class="flex items-center gap-3">
                      <div class="relative size-8 rounded-full bg-white text-black flex items-center justify-center font-707 text-[11px] font-semibold tracking-tight shrink-0">
                        {{ user.name.slice(0, 2).toUpperCase() }}
                        <span class="absolute -bottom-0.5 -right-0.5 size-[6px] rounded-full bg-moss-500 border border-[#0a0a0a]" />
                      </div>
                      <div class="flex flex-col min-w-0">
                        <span class="font-medium text-white truncate">{{ user.name }}</span>
                        <span class="text-[11.5px] text-neutral-400 truncate">{{ user.email }}</span>
                      </div>
                    </div>
                  </td>
                  <td class="py-3.5 px-4">
                    <span 
                      class="px-2 py-0.5 rounded text-[10.5px] uppercase font-medium"
                      :class="user.role === 'superadmin' ? 'bg-white text-black font-semibold' : user.role === 'gate' ? 'bg-white/[0.08] text-neutral-300 border border-white/10' : 'bg-moss-950/60 text-moss-300 border border-moss-700/50'"
                    >
                      {{ user.role === 'editor' ? pick('Brand PIC', 'PIC Brand') : user.role === 'gate' ? pick('Door PIC', 'PIC Pintu') : pick('Superadmin', 'Superadmin') }}
                    </span>
                  </td>
                  <td class="py-3.5 px-4 text-[11px]">
                    <div class="flex items-center flex-wrap gap-1">
                      <span 
                        v-for="b in user.assignedBrands" 
                        :key="b" 
                        class="px-1.5 py-0.5 rounded bg-white/[0.06] text-neutral-300 border border-white/5 uppercase"
                      >
                        {{ formatBrandName(b) }}
                      </span>
                    </div>
                  </td>
                  <td class="py-3.5 px-5 text-right text-[11px]">
                    <div class="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        @click="openPasswordModal(user)"
                        class="text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                      >
                        Passkey ↺
                      </button>
                      <span class="text-neutral-600">·</span>
                      <button
                        type="button"
                        @click="openEditUserModal(user)"
                        class="text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                      >
                        {{ pick('Edit', 'Edit') }}
                      </button>
                      <span class="text-neutral-600">·</span>
                      <button
                        v-if="user.role !== 'superadmin'"
                        type="button"
                        @click="handleRemoveUser(user)"
                        class="text-neutral-500 hover:text-red-400 transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                      >
                        {{ pick('Remove', 'Hapus') }}
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Bottom Maintenance Bar -->
          <div class="pt-2 flex items-center justify-between text-[11px] text-neutral-500">
            <span>{{ pick('707 ADMIN SETTINGS', 'PENGATURAN ADMIN 707') }}</span>
            <button 
              @click="handleClearMediaConfirm" 
              class="hover:text-red-400 transition-colors cursor-pointer bg-transparent border-none p-0 text-[11px] text-neutral-500"
            >
              {{ pick('Clear Media Storage', 'Bersihkan Penyimpanan Media') }}
            </button>
          </div>
        </div>

      </div>
    </main>

    <!-- ======================================================== -->
    <!-- ALL MODALS (Standardized 707 Tokens)                     -->
    <!-- ======================================================== -->

    <!-- Modal 1: Add Brand -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div 
          v-if="showAddBrandModal" 
          class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
          @click.self="showAddBrandModal = false"
        >
          <div class="studio-glass-modal is-dark w-full max-w-[440px] overflow-hidden flex flex-col animate-apple-pop text-white">
            <div class="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <h3 class="text-[15px] font-medium text-white">{{ pick('New Brand', 'Brand Baru') }}</h3>
              <button 
                type="button" 
                @click="showAddBrandModal = false" 
                class="size-7 rounded-[6px] hover:bg-white/10 flex items-center justify-center text-neutral-400 hover:text-white cursor-pointer border-none bg-transparent"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <form @submit.prevent="handleAddBrandSubmit" class="p-5 flex flex-col gap-4">
              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Brand Name', 'Nama Brand') }}</label>
                <input 
                  v-model="newBrandName" 
                  type="text" 
                  required 
                  :placeholder="pick('e.g. atmos Indonesia', 'mis. atmos Indonesia')" 
                  class="w-full h-[36px] px-3 rounded-[8px] bg-white/[0.05] border border-white/15 text-[12.5px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all placeholder:text-neutral-500"
                />
              </div>

              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Link Path', 'Path Link') }}</label>
                <div class="flex items-center gap-1.5">
                  <span class="text-[12px] text-neutral-500">events.707.co.id/</span>
                  <input 
                    v-model="newBrandSlug" 
                    type="text" 
                    placeholder="atmos" 
                    class="flex-1 h-[36px] px-3 rounded-[8px] bg-white/[0.05] border border-white/15 text-[12.5px] text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all placeholder:text-neutral-500"
                  />
                </div>
              </div>

              <div class="pt-2 flex justify-end gap-2">
                <button 
                  type="button" 
                  @click="showAddBrandModal = false" 
                  class="px-3.5 h-[32px] rounded-[8px] border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[12px] font-medium text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  {{ pick('Cancel', 'Batal') }}
                </button>
                <button 
                  type="submit" 
                  class="px-4 h-[32px] rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[12px] font-semibold transition-colors cursor-pointer border-none apple-press"
                >
                  {{ pick('Create Brand', 'Buat Brand') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal 2: Edit Brand Details -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div 
          v-if="showBrandDetailsModal && targetBrandForDetails" 
          class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
          @click.self="showBrandDetailsModal = false"
        >
          <div class="studio-glass-modal is-dark w-full max-w-[440px] overflow-hidden flex flex-col animate-apple-pop text-white">
            <div class="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <h3 class="text-[15px] font-medium text-white">{{ pick('Edit Brand', 'Edit Brand') }}</h3>
              <button 
                type="button" 
                @click="showBrandDetailsModal = false" 
                class="size-7 rounded-[6px] hover:bg-white/10 flex items-center justify-center text-neutral-400 hover:text-white cursor-pointer border-none bg-transparent"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <form @submit.prevent="handleSaveBrandDetails" class="p-5 flex flex-col gap-4">
              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Brand Name', 'Nama Brand') }}</label>
                <input 
                  v-model="editBrandName" 
                  type="text" 
                  required 
                  class="w-full h-[36px] px-3 rounded-[8px] bg-white/[0.05] border border-white/15 text-[12.5px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all"
                />
              </div>

              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Link Path', 'Path Link') }}</label>
                <input 
                  v-model="editBrandSlug" 
                  type="text" 
                  required 
                  class="w-full h-[36px] px-3 rounded-[8px] bg-white/[0.05] border border-white/15 text-[12.5px] text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all"
                />
              </div>

              <div class="pt-2 flex items-center justify-between">
                <button 
                  type="button" 
                  @click="handleRemoveBrand(targetBrandForDetails)" 
                  class="text-[12px] text-red-400 hover:text-red-300 transition-colors cursor-pointer bg-transparent border-none p-0"
                >
                  {{ pick('Remove Brand', 'Hapus Brand') }}
                </button>
                <div class="flex items-center gap-2">
                  <button 
                    type="button" 
                    @click="showBrandDetailsModal = false" 
                    class="px-3.5 h-[32px] rounded-[8px] border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[12px] font-medium text-neutral-300 hover:text-white transition-colors cursor-pointer"
                  >
                    {{ pick('Cancel', 'Batal') }}
                  </button>
                  <button 
                    type="submit" 
                    class="px-4 h-[32px] rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[12px] font-semibold transition-colors cursor-pointer border-none apple-press"
                  >
                    {{ pick('Save Changes', 'Simpan Perubahan') }}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal 3: Add User -->
    <!-- Assign Brand PIC from the Team Roster -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div 
          v-if="showAssignPicModal && assignPicBrand" 
          class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
          @click.self="showAssignPicModal = false"
        >
          <div class="studio-glass-modal is-dark w-full max-w-[480px] max-h-[85vh] overflow-hidden flex flex-col animate-apple-pop text-white" data-name="Assign Brand PIC">
            <div class="px-5 py-3.5 border-b border-white/10 flex items-center justify-between shrink-0">
              <div class="flex flex-col">
                <h3 class="text-[15px] font-medium text-white">{{ pick('Assign PIC', 'Tugaskan PIC') }}</h3>
                <span class="text-[11px] text-moss-300">{{ pick('{brand} · from Team Roster', '{brand} · dari Daftar Tim', { brand: assignPicBrand.name }) }}</span>
              </div>
              <button 
                type="button" 
                @click="showAssignPicModal = false" 
                class="size-7 rounded-[6px] hover:bg-white/10 flex items-center justify-center text-neutral-400 hover:text-white cursor-pointer border-none bg-transparent"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <div class="px-5 pt-4 pb-2 shrink-0">
              <div class="relative">
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-neutral-500" />
                <input 
                  v-model="assignPicSearch" 
                  type="text" 
                  :placeholder="pick('Search team members...', 'Cari anggota tim...')" 
                  class="w-full h-[36px] pl-9 pr-3 rounded-[8px] bg-white/[0.05] border border-white/15 text-[12.5px] text-white outline-none focus:border-white/40 placeholder:text-neutral-500"
                />
              </div>
            </div>

            <div class="flex-1 min-h-0 overflow-y-auto px-5 pb-3 flex flex-col gap-1.5">
              <div v-if="assignablePicCandidates.length === 0" class="py-10 text-center text-[12px] text-neutral-400">
                {{ assignPicSearch.trim()
                  ? pick('No team member matches your search.', 'Tidak ada anggota tim yang cocok.')
                  : pick('No active team members yet. Invite someone or approve a pending request in Team Roster.', 'Belum ada anggota tim aktif. Undang anggota baru atau setujui permintaan di Tim & Akses.') }}
              </div>
              <div
                v-for="u in assignablePicCandidates"
                :key="u.id"
                class="flex items-center gap-3 p-2.5 rounded-[8px] border"
                :class="isPicOfBrand(u, assignPicBrand) ? 'border-white/25 bg-white/[0.06]' : 'border-white/10 bg-transparent'"
              >
                <div class="size-8 rounded-full bg-white/10 flex items-center justify-center text-[11px] text-white shrink-0 uppercase">
                  {{ (u.name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('') }}
                </div>
                <div class="flex-1 min-w-0">
                  <div class="text-[13px] text-white truncate">{{ u.name }}</div>
                  <div class="text-[11px] text-neutral-400 truncate">
                    {{ u.email }} · {{ u.role === 'superadmin' ? pick('Superadmin', 'Superadmin') : pick('Brand PIC', 'PIC Brand') }}
                  </div>
                  <div v-if="otherBrandsOf(u, assignPicBrand).length" class="text-[10.5px] text-neutral-500 truncate">
                    {{ pick('Also: {brands}', 'Juga di: {brands}', { brands: otherBrandsOf(u, assignPicBrand).map(formatBrandName).join(', ') }) }}
                  </div>
                </div>
                <span v-if="hasGlobalAccess(u)" class="text-[10.5px] uppercase tracking-wider text-neutral-400 shrink-0" :title="pick('Already has access to every brand. Change this in Team Roster.', 'Sudah punya akses ke semua brand. Ubah di Tim & Akses.')">
                  {{ pick('All Brands', 'Semua Brand') }}
                </span>
                <button
                  v-else
                  type="button"
                  :disabled="assignPicBusyId === u.id"
                  @click="togglePicAssignment(u, assignPicBrand)"
                  class="h-[30px] px-3 rounded-[8px] text-[11px] uppercase tracking-wider cursor-pointer shrink-0 disabled:opacity-40 transition-colors"
                  :class="isPicOfBrand(u, assignPicBrand) ? 'bg-transparent text-neutral-300 border border-white/20 hover:border-white/40 hover:text-white' : 'bg-white text-black border-none hover:bg-neutral-200 font-semibold'"
                >
                  {{ isPicOfBrand(u, assignPicBrand) ? pick('Remove', 'Hapus') : pick('Assign', 'Tugaskan') }}
                </button>
              </div>
            </div>

            <div class="px-5 py-3 border-t border-white/10 flex items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                @click="openInviteForBrand(assignPicBrand)"
                class="text-[11.5px] text-neutral-400 hover:text-white bg-transparent border-none cursor-pointer p-0"
              >
                {{ pick('Not on the list? Invite new member', 'Belum ada di daftar? Undang anggota baru') }}
              </button>
              <button 
                type="button" 
                @click="showAssignPicModal = false" 
                class="px-3.5 h-[32px] rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[12px] font-medium cursor-pointer border-none"
              >
                {{ pick('Done', 'Selesai') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <Teleport to="body">
      <Transition name="hub-fade">
        <div 
          v-if="showAddUserModal" 
          class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
          @click.self="showAddUserModal = false"
        >
          <div class="studio-glass-modal is-dark w-full max-w-[440px] overflow-hidden flex flex-col animate-apple-pop text-white">
            <div class="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <div class="flex flex-col">
                <h3 class="text-[15px] font-medium text-white">{{ pick('Invite Team Member', 'Undang Anggota Tim') }}</h3>
                <span v-if="!newUserBrands.includes('all') && newUserBrands.length > 0" class="text-[11px] text-moss-300">
                  {{ pick('Assigning to {brands}', 'Ditugaskan ke {brands}', { brands: newUserBrands.map(b => formatBrandName(b)).join(', ') }) }}
                </span>
              </div>
              <button 
                type="button" 
                @click="showAddUserModal = false" 
                class="size-7 rounded-[6px] hover:bg-white/10 flex items-center justify-center text-neutral-400 hover:text-white cursor-pointer border-none bg-transparent"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <form @submit.prevent="handleAddUserSubmit" class="p-5 flex flex-col gap-4">
              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Full Name', 'Nama Lengkap') }}</label>
                <input 
                  v-model="newUserName" 
                  type="text" 
                  required 
                  :placeholder="pick('e.g. Sarah Jenkins', 'mis. Sarah Wijaya')" 
                  class="w-full h-[36px] px-3 rounded-[8px] bg-white/[0.05] border border-white/15 text-[12.5px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all placeholder:text-neutral-500"
                />
              </div>

              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Work Email', 'Email Kerja') }}</label>
                <input 
                  v-model="newUserEmail" 
                  type="email" 
                  required 
                  placeholder="sarah@atmos.co.id" 
                  class="w-full h-[36px] px-3 rounded-[8px] bg-white/[0.05] border border-white/15 text-[12.5px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all placeholder:text-neutral-500"
                />
              </div>

              <div class="flex flex-col gap-3">
                <div class="flex flex-col gap-1">
                  <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Role', 'Peran') }}</label>
                  <select 
                    v-model="newUserRole" 
                    class="w-full h-[38px] px-3.5 rounded-[11px] bg-white/[0.06] border-[0.5px] border-white/14 text-[12.5px] font-sans text-white outline-none focus:border-white/38 transition-all"
                  >
                    <option value="editor" class="bg-[#1a1a1a]">{{ pick('Brand PIC (Editor)', 'PIC Brand (Editor)') }}</option>
                    <option value="superadmin" class="bg-[#1a1a1a]">{{ pick('Superadmin', 'Superadmin') }}</option>
                  </select>
                </div>

                <div class="flex flex-col gap-1.5">
                  <div class="flex items-center justify-between">
                    <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Brand Access', 'Akses Brand') }}</label>
                    <span class="text-[10.5px] text-white/45 font-mono">
                      {{ newUserBrands.includes('all') ? pick('All brands', 'Semua brand') : pick('{n} selected', '{n} dipilih', { n: newUserBrands.length }) }}
                    </span>
                  </div>
                  <div class="flex flex-wrap gap-1.5 pt-0.5">
                    <button
                      type="button"
                      @click="toggleBrandSelection(newUserBrands, 'all')"
                      class="h-[28px] px-2.5 rounded-full text-[11.5px] font-medium transition-all cursor-pointer border-[0.5px]"
                      :class="newUserBrands.includes('all')
                        ? 'bg-white text-[#111111] border-white'
                        : 'bg-white/[0.06] text-white/75 border-white/14 hover:bg-white/[0.12] hover:text-white'"
                    >
                      {{ pick('All Brands', 'Semua Brand') }}
                    </button>
                    <button
                      v-for="b in brandStore.brands"
                      :key="b.id"
                      type="button"
                      @click="toggleBrandSelection(newUserBrands, b.slug)"
                      class="h-[28px] px-2.5 rounded-full text-[11.5px] font-medium transition-all cursor-pointer border-[0.5px]"
                      :class="!newUserBrands.includes('all') && newUserBrands.includes(b.slug)
                        ? 'bg-white text-[#111111] border-white'
                        : 'bg-white/[0.06] text-white/75 border-white/14 hover:bg-white/[0.12] hover:text-white'"
                    >
                      {{ b.name }}
                    </button>
                  </div>
                  <p class="text-[10.5px] text-white/42 leading-relaxed">
                    {{ pick('Members can only work on campaigns in their assigned brands. Pick more than one if they handle multiple brands.', 'Anggota hanya bisa buka kampanye di brand yang dipilih. Pilih lebih dari satu kalau mereka pegang beberapa brand.') }}
                  </p>
                </div>
              </div>

              <div class="pt-2 flex justify-end gap-2">
                <button 
                  type="button" 
                  @click="showAddUserModal = false" 
                  class="px-4 h-[34px] rounded-full border-[0.5px] border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-[12px] font-medium text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  {{ pick('Cancel', 'Batal') }}
                </button>
                <button 
                  type="submit" 
                  class="px-4 h-[34px] rounded-full bg-white text-[#111111] hover:bg-neutral-200 text-[12px] font-medium transition-colors cursor-pointer border-none apple-press"
                >
                  {{ pick('Invite Member', 'Undang Anggota') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal 4: Edit User -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div 
          v-if="showEditUserModal && targetUserForEdit" 
          class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
          @click.self="showEditUserModal = false"
        >
          <div class="studio-glass-modal is-dark w-full max-w-[460px] overflow-hidden flex flex-col animate-apple-pop text-white">
            <div class="px-6 py-4 border-b-[0.5px] border-white/10 flex items-center justify-between">
              <h3 class="text-[15px] font-medium text-white">{{ pick('Edit Member', 'Edit Anggota') }}</h3>
              <button 
                type="button" 
                @click="showEditUserModal = false" 
                class="editor-drawer-close is-dark"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>

            <form @submit.prevent="handleEditUserSubmit" class="p-6 flex flex-col gap-4">
              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Full Name', 'Nama Lengkap') }}</label>
                <input 
                  v-model="editUserName" 
                  type="text" 
                  required 
                  class="w-full h-[38px] px-3.5 rounded-[11px] bg-white/[0.06] border-[0.5px] border-white/14 text-[12.5px] font-sans text-white outline-none focus:border-white/38 focus:bg-white/[0.09] transition-all"
                />
              </div>

              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Work Email', 'Email Kerja') }}</label>
                <input 
                  v-model="editUserEmail" 
                  type="email" 
                  required 
                  class="w-full h-[38px] px-3.5 rounded-[11px] bg-white/[0.06] border-[0.5px] border-white/14 text-[12.5px] font-sans text-white outline-none focus:border-white/38 focus:bg-white/[0.09] transition-all"
                />
              </div>

              <div class="flex flex-col gap-3">
                <div class="flex flex-col gap-1">
                  <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Role', 'Peran') }}</label>
                  <select 
                    v-model="editUserRole" 
                    class="w-full h-[38px] px-3.5 rounded-[11px] bg-white/[0.06] border-[0.5px] border-white/14 text-[12.5px] font-sans text-white outline-none focus:border-white/38 transition-all"
                  >
                    <option value="editor" class="bg-[#1a1a1a]">{{ pick('Brand PIC (Editor)', 'PIC Brand (Editor)') }}</option>
                    <option value="superadmin" class="bg-[#1a1a1a]">{{ pick('Superadmin', 'Superadmin') }}</option>
                    <option value="gate" class="bg-[#1a1a1a]">{{ pick('Door PIC (Check-in Staff)', 'PIC Pintu (Petugas Check-in)') }}</option>
                  </select>
                </div>

                <div v-if="editUserRole !== 'gate'" class="flex flex-col gap-1.5">
                  <div class="flex items-center justify-between">
                    <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Brand Access', 'Akses Brand') }}</label>
                    <span class="text-[10.5px] text-white/45 font-mono">
                      {{ editUserBrands.includes('all') ? pick('All brands', 'Semua brand') : pick('{n} selected', '{n} dipilih', { n: editUserBrands.length }) }}
                    </span>
                  </div>
                  <div class="flex flex-wrap gap-1.5 pt-0.5">
                    <button
                      type="button"
                      @click="toggleBrandSelection(editUserBrands, 'all')"
                      class="h-[28px] px-2.5 rounded-full text-[11.5px] font-medium transition-all cursor-pointer border-[0.5px]"
                      :class="editUserBrands.includes('all')
                        ? 'bg-white text-[#111111] border-white'
                        : 'bg-white/[0.06] text-white/75 border-white/14 hover:bg-white/[0.12] hover:text-white'"
                    >
                      {{ pick('All Brands', 'Semua Brand') }}
                    </button>
                    <button
                      v-for="b in brandStore.brands"
                      :key="b.id"
                      type="button"
                      @click="toggleBrandSelection(editUserBrands, b.slug)"
                      class="h-[28px] px-2.5 rounded-full text-[11.5px] font-medium transition-all cursor-pointer border-[0.5px]"
                      :class="!editUserBrands.includes('all') && editUserBrands.includes(b.slug)
                        ? 'bg-white text-[#111111] border-white'
                        : 'bg-white/[0.06] text-white/75 border-white/14 hover:bg-white/[0.12] hover:text-white'"
                    >
                      {{ b.name }}
                    </button>
                  </div>
                  <p class="text-[10.5px] text-white/42 leading-relaxed">
                    {{ pick('Select multiple brands if this member collaborates across more than one brand.', 'Pilih beberapa brand kalau anggota ini ikut bantu di lebih dari satu brand.') }}
                  </p>
                </div>
              </div>

              <div class="pt-2 flex justify-end gap-2">
                <button 
                  type="button" 
                  @click="showEditUserModal = false" 
                  class="px-4 h-[34px] rounded-full border-[0.5px] border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-[12px] font-medium text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  {{ pick('Cancel', 'Batal') }}
                </button>
                <button 
                  type="submit" 
                  class="px-4 h-[34px] rounded-full bg-white text-[#111111] hover:bg-neutral-200 text-[12px] font-medium transition-colors cursor-pointer border-none apple-press"
                >
                  {{ pick('Save Changes', 'Simpan Perubahan') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal 5: Password Reset -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div 
          v-if="showPasswordModal && targetUserForPassword" 
          class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
          @click.self="showPasswordModal = false"
        >
          <div class="studio-glass-modal is-dark w-full max-w-[400px] overflow-hidden flex flex-col animate-apple-pop text-white">
            <div class="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <h3 class="text-[15px] font-medium text-white">{{ pick('Reset Passkey', 'Reset Passkey') }}</h3>
              <button 
                type="button" 
                @click="showPasswordModal = false" 
                class="size-7 rounded-[6px] hover:bg-white/10 flex items-center justify-center text-neutral-400 hover:text-white cursor-pointer border-none bg-transparent"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <div class="p-5 flex flex-col gap-4">
              <p class="text-[12px] text-neutral-400">
                {{ pick('New temporary passkey for', 'Passkey sementara baru untuk') }} <b class="text-white font-medium">{{ targetUserForPassword.name }}</b>:
              </p>

              <div class="flex items-center gap-2">
                <input 
                  v-model="updatedPasswordValue" 
                  type="text" 
                  class="flex-1 h-[36px] px-3 rounded-[8px] bg-white/[0.05] border border-white/15 text-[13px] text-white outline-none focus:border-white/40 focus:bg-white/[0.08]"
                />
                <button 
                  type="button" 
                  @click="copyResetPassword" 
                  class="h-[36px] px-3 rounded-[8px] border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[12px] font-medium text-neutral-200 transition-colors cursor-pointer"
                >
                  {{ pick('Copy', 'Salin') }}
                </button>
              </div>

              <div class="pt-2 flex justify-end gap-2">
                <button 
                  type="button" 
                  @click="showPasswordModal = false" 
                  class="px-3.5 h-[32px] rounded-[8px] border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[12px] font-medium text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  {{ pick('Cancel', 'Batal') }}
                </button>
                <button 
                  type="button" 
                  @click="handlePasswordUpdateSubmit" 
                  class="px-4 h-[32px] rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[12px] font-semibold transition-colors cursor-pointer border-none apple-press"
                >
                  {{ pick('Save Passkey', 'Simpan Passkey') }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal 6: Build Master Template -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div 
          v-if="showBuildTemplateModal" 
          class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
          @click.self="showBuildTemplateModal = false"
        >
          <div class="studio-glass-modal is-dark w-full max-w-[480px] overflow-hidden flex flex-col animate-apple-pop text-white">
            <div class="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <h3 class="text-[15px] font-medium text-white">{{ pick('New Template', 'Template Baru') }}</h3>
              <button 
                type="button" 
                @click="showBuildTemplateModal = false" 
                class="size-7 rounded-[6px] hover:bg-white/10 flex items-center justify-center text-neutral-400 hover:text-white cursor-pointer border-none bg-transparent"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <form @submit.prevent="handleBuildTemplateSubmit(false)" class="p-5 flex flex-col gap-4">
              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Template Name', 'Nama Template') }}</label>
                <input 
                  v-model="newTemplateName" 
                  type="text" 
                  required 
                  :placeholder="pick('e.g. VIP Drop & QR Pass', 'mis. Event VIP & Tiket QR')" 
                  class="w-full h-[36px] px-3 rounded-[8px] bg-white/[0.05] border border-white/15 text-[12.5px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all placeholder:text-neutral-500"
                />
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div class="flex flex-col gap-1">
                  <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Category', 'Kategori') }}</label>
                  <select 
                    v-model="newTemplateCategory" 
                    class="w-full h-[36px] px-3 rounded-[8px] bg-[#1a1a1a] border border-white/15 text-[12.5px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all"
                  >
                    <option value="raffle">{{ pick('Raffle Drop', 'Raffle Drop') }}</option>
                    <option value="rsvp">{{ pick('VIP RSVP Pass', 'RSVP VIP') }}</option>
                    <option value="hype_drop">{{ pick('Hype Drop Event', 'Event Hype Drop') }}</option>
                    <option value="lookbook">{{ pick('Lookbook Showcase', 'Katalog Lookbook') }}</option>
                    <option value="pass">{{ pick('Guest QR Pass', 'Tiket QR Tamu') }}</option>
                    <option value="custom">{{ pick('Custom Layout', 'Layout Kustom') }}</option>
                  </select>
                </div>

                <div class="flex flex-col gap-1">
                  <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Initial Status', 'Status Awal') }}</label>
                  <select 
                    v-model="newTemplateStatus" 
                    class="w-full h-[36px] px-3 rounded-[8px] bg-[#1a1a1a] border border-white/15 text-[12.5px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all"
                  >
                    <option value="published">{{ pick('Published (Available)', 'Tayang (Tersedia)') }}</option>
                    <option value="draft">{{ pick('Draft (Private)', 'Draf (Privat)') }}</option>
                  </select>
                </div>
              </div>

              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Description', 'Deskripsi') }}</label>
                <textarea 
                  v-model="newTemplateDesc" 
                  rows="2"
                  :placeholder="pick('Short description of what this template is for...', 'Deskripsi singkat fungsi template ini...')" 
                  class="w-full p-2.5 rounded-[8px] bg-white/[0.05] border border-white/15 text-[12px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all resize-none placeholder:text-neutral-500"
                />
              </div>

              <div class="pt-2 flex items-center justify-between">
                <button 
                  type="button" 
                  @click="showBuildTemplateModal = false" 
                  class="px-3.5 h-[32px] rounded-[8px] border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[12px] font-medium text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  {{ pick('Cancel', 'Batal') }}
                </button>
                <div class="flex items-center gap-2">
                  <button 
                    type="submit" 
                    class="px-3.5 h-[32px] rounded-[8px] border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[12px] font-medium text-neutral-200 transition-colors cursor-pointer"
                  >
                    {{ pick('Save Template', 'Simpan Template') }}
                  </button>
                  <button 
                    type="button"
                    @click="handleBuildTemplateSubmit(true)"
                    class="px-4 h-[32px] rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[12px] font-semibold transition-colors apple-press cursor-pointer border-none flex items-center gap-1.5"
                  >
                    <span>{{ pick('Save & Open in Studio', 'Simpan & Buka di Studio') }}</span>
                    <ExternalLink class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal 7: Edit Template Details -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div 
          v-if="showEditTemplateModal && targetTemplateForEdit" 
          class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
          @click.self="showEditTemplateModal = false"
        >
          <div class="studio-glass-modal is-dark w-full max-w-[440px] overflow-hidden flex flex-col animate-apple-pop text-white">
            <div class="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <h3 class="text-[15px] font-medium text-white">{{ pick('Edit Template', 'Edit Template') }}</h3>
              <button 
                type="button" 
                @click="showEditTemplateModal = false" 
                class="size-7 rounded-[6px] hover:bg-white/10 flex items-center justify-center text-neutral-400 hover:text-white cursor-pointer border-none bg-transparent"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <form @submit.prevent="handleEditTemplateSubmit" class="p-5 flex flex-col gap-4">
              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Template Name', 'Nama Template') }}</label>
                <input 
                  v-model="editTemplateName" 
                  type="text" 
                  required 
                  class="w-full h-[36px] px-3 rounded-[8px] bg-white/[0.05] border border-white/15 text-[12.5px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all"
                />
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div class="flex flex-col gap-1">
                  <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Category', 'Kategori') }}</label>
                  <select 
                    v-model="editTemplateCategory" 
                    class="w-full h-[36px] px-3 rounded-[8px] bg-[#1a1a1a] border border-white/15 text-[12.5px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all"
                  >
                    <option value="raffle">{{ pick('Raffle Drop', 'Raffle Drop') }}</option>
                    <option value="rsvp">{{ pick('VIP RSVP Pass', 'RSVP VIP') }}</option>
                    <option value="hype_drop">{{ pick('Hype Drop Event', 'Event Hype Drop') }}</option>
                    <option value="lookbook">{{ pick('Lookbook Showcase', 'Katalog Lookbook') }}</option>
                    <option value="pass">{{ pick('Guest QR Pass', 'Tiket QR Tamu') }}</option>
                    <option value="custom">{{ pick('Custom Layout', 'Layout Kustom') }}</option>
                  </select>
                </div>

                <div class="flex flex-col gap-1">
                  <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Status', 'Status') }}</label>
                  <select 
                    v-model="editTemplateStatus" 
                    class="w-full h-[36px] px-3 rounded-[8px] bg-[#1a1a1a] border border-white/15 text-[12.5px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all"
                  >
                    <option value="published">{{ pick('Published', 'Tayang') }}</option>
                    <option value="draft">{{ pick('Draft', 'Draf') }}</option>
                  </select>
                </div>
              </div>

              <div class="pt-2 flex justify-end gap-2">
                <button 
                  type="button" 
                  @click="showEditTemplateModal = false" 
                  class="px-3.5 h-[32px] rounded-[8px] border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[12px] font-medium text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  {{ pick('Cancel', 'Batal') }}
                </button>
                <button 
                  type="submit" 
                  class="px-4 h-[32px] rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[12px] font-semibold transition-colors cursor-pointer border-none apple-press"
                >
                  {{ pick('Save Changes', 'Simpan Perubahan') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal 9: What's New Modal -->
    <WhatsNewModal 
      :is-open="showWhatsNewModal" 
      :dark="true"
      @close="showWhatsNewModal = false" 
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { 
  Plus, X, ExternalLink, ChevronRight, ChevronLeft, Layers, Building2, Boxes, Users, CheckCircle2, Search,
  Settings, ShieldCheck, ScanLine, LayoutGrid, ListFilter, UserPlus
} from 'lucide-vue-next';

import { useAuthStore, type UserAccount, type UserRole } from '../stores/authStore.ts';
import { useBrandStore } from '../stores/brandStore.ts';
import { useEditorStore } from '../stores/editorStore.ts';
import { useI18n } from '../i18n/index.ts';
import { FIGMA_ASSETS } from '../constants/figmaAssets.ts';
import { glassConfirm, glassPrompt } from '../services/glassDialog.ts';
import NotificationsMenu from '../components/common/NotificationsMenu.vue';
import UserProfileModal from '../components/modals/UserProfileModal.vue';
import WhatsNewModal from '../components/modals/WhatsNewModal.vue';
import type { Brand, GlobalTemplate, ProjectItem } from '../types/editor.ts';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const brandStore = useBrandStore();
const editorStore = useEditorStore();
const { pick, isId } = useI18n();

const showUserProfileModal = ref(false);
const showWhatsNewModal = ref(false);

function formatCategoryLabel(cat: string): string {
  switch (cat) {
    case 'all': return pick('All Templates', 'Semua Template');
    case 'raffle': return pick('Raffle', 'Raffle');
    case 'rsvp': return pick('RSVP', 'RSVP');
    case 'hype_drop': return pick('Hype Drop', 'Hype Drop');
    case 'lookbook': return pick('Lookbook', 'Lookbook');
    case 'pass': return pick('QR Pass', 'Tiket QR');
    case 'custom': return pick('Custom', 'Kustom');
    default: return cat.replace('_', ' ');
  }
}

// ----------------------------------------------------
// Sub-Route State & Metadata (Option 2: Dedicated Full Viewports)
// ----------------------------------------------------
type DevSubroute = 'review' | 'brands' | 'foundry' | 'roster';

const currentTab = computed<DevSubroute | null>(() => {
  const tab = (route.params.tab as string) || '';
  return ['review', 'brands', 'foundry', 'roster'].includes(tab) ? (tab as DevSubroute) : null;
});

const subrouteMeta = computed(() => {
  void isId.value;
  switch (currentTab.value) {
    case 'review':
      return {
        title: pick('Review Queue', 'Antrean Review'),
        count: pendingProjects.value.length,
        description: pick(
          'New brand campaigns and live updates waiting for your approval.',
          'Kampanye brand baru dan update halaman tayang yang menunggu persetujuan kamu.'
        )
      };
    case 'brands':
      return {
        title: pick('Brands', 'Daftar Brand'),
        count: brandStore.brands.length,
        description: pick(
          'Manage brand workspaces, assigned PICs, and active campaigns.',
          'Kelola workspace brand, PIC yang ditugaskan, dan kampanye yang sedang berjalan.'
        )
      };
    case 'foundry':
      return {
        title: pick('Templates', 'Template'),
        count: brandStore.templates.length,
        description: pick(
          'Shared starter layouts and presets for brand teams.',
          'Template layout dan preset bersama yang bisa dipakai tim brand.'
        )
      };
    case 'roster':
      return {
        title: pick('Team & Access', 'Tim & Akses'),
        count: teamUsers.value.length,
        description: pick(
          'Manage team accounts, roles, and which brands each person can open.',
          'Kelola akun tim, peran, dan akses brand untuk setiap anggota.'
        )
      };
    default:
      return { title: '', description: '' };
  }
});

// ----------------------------------------------------
// Smart Dynamic Dev Welcome Message (Combined A + B + C Package)
// ----------------------------------------------------
const adaptiveDevGreeting = computed(() => {
  void isId.value;
  const now = new Date();
  const hour = now.getHours();
  const firstName = authStore.currentUser?.name?.trim().split(/\s+/)[0] || '';
  const pendingCount = pendingProjects.value.length;
  const brandCount = brandStore.brands.length;
  const liveDropsCount = editorStore.projects.filter(isLiveProject).length;
  const seed = (hour + now.getDate()) % 3;

  // 1. High Priority: Pending Runway Reviews (Operational Intelligence)
  if (pendingCount > 0) {
    if (firstName && seed === 0) {
      return pendingCount === 1
        ? pick('1 campaign is waiting for review, {name}.', 'Ada 1 kampanye yang nunggu review kamu, {name}.', { name: firstName })
        : pick('{n} campaigns are waiting for review, {name}.', 'Ada {n} kampanye yang nunggu review kamu, {name}.', { n: pendingCount, name: firstName });
    }
    if (seed === 1) {
      return pendingCount === 1
        ? pick('Review queue has 1 campaign ready to check.', 'Ada 1 kampanye di antrean review yang siap dicek.')
        : pick('Review queue has {n} campaigns ready to check.', 'Ada {n} kampanye di antrean review yang siap dicek.', { n: pendingCount });
    }
    return pendingCount === 1
      ? pick('1 campaign is ready for approval.', '1 kampanye siap disetujui.')
      : pick('{n} campaigns are ready for approval.', '{n} kampanye siap disetujui.', { n: pendingCount });
  }

  // 2. High Footfall / Live Drops Running in the Wild
  if (liveDropsCount > 0 && seed === 2) {
    if (firstName) {
      return liveDropsCount === 1
        ? pick('1 campaign is live across {brands} brands, {name}.', '1 kampanye lagi tayang di {brands} brand, {name}.', { brands: brandCount, name: firstName })
        : pick('{n} campaigns are live across {brands} brands, {name}.', '{n} kampanye lagi tayang di {brands} brand, {name}.', { n: liveDropsCount, brands: brandCount, name: firstName });
    }
    return liveDropsCount === 1
      ? pick('1 live campaign running right now.', '1 kampanye lagi tayang sekarang.')
      : pick('{n} live campaigns running right now.', '{n} kampanye lagi tayang sekarang.', { n: liveDropsCount });
  }

  // 3. Time-of-Day + Monogram Persona Atmospheric (Luxury Editorial)
  // Morning: 05:00 - 11:59
  if (hour >= 5 && hour < 12) {
    const morning = firstName ? [
      pick('Good morning, {name}.', 'Selamat pagi, {name}.', { name: firstName }),
      pick('Fresh morning in the Studio, {name}.', 'Pagi yang segar di Studio, {name}.', { name: firstName }),
      pick('All brands are in good shape, {name}.', 'Semua brand aman terkendali, {name}.', { name: firstName })
    ] : [
      pick('Good morning.', 'Selamat pagi.'),
      pick('All brands are in good shape.', 'Semua brand aman terkendali.'),
      pick('Everything’s ready for today.', 'Semuanya sudah siap buat hari ini.')
    ];
    return morning[seed % morning.length];
  }

  // Afternoon: 12:00 - 17:59
  if (hour >= 12 && hour < 18) {
    const afternoon = firstName ? [
      pick('Good afternoon, {name}.', 'Selamat siang, {name}.', { name: firstName }),
      pick('Studio overview is ready, {name}.', 'Ringkasan Studio siap dicek, {name}.', { name: firstName }),
      pick('Everything’s running smoothly across all brands, {name}.', 'Semua brand jalan lancar hari ini, {name}.', { name: firstName })
    ] : [
      pick('Everything’s running smoothly across all brands.', 'Semua brand jalan lancar hari ini.'),
      pick('Good afternoon.', 'Selamat siang.'),
      pick('Studio overview is ready.', 'Ringkasan Studio siap dicek.')
    ];
    return afternoon[seed % afternoon.length];
  }

  // Evening: 18:00 - 22:59
  if (hour >= 18 && hour < 23) {
    const evening = firstName ? [
      pick('Good evening, {name}.', 'Selamat malam, {name}.', { name: firstName }),
      pick('Evening check-in across all brands, {name}.', 'Cek sore-malam buat semua brand, {name}.', { name: firstName }),
      pick('Wrapping up today’s events, {name}.', 'Beresin event hari ini, {name}.', { name: firstName })
    ] : [
      pick('Good evening.', 'Selamat malam.'),
      pick('Evening check-in across all brands.', 'Cek malam buat semua brand.'),
      pick('All brands accounted for.', 'Semua brand aman terkendali.')
    ];
    return evening[seed % evening.length];
  }

  // Late Night: 23:00 - 04:59
  const night = firstName ? [
    pick('Working late tonight, {name}?', 'Masih lembur malam ini, {name}?', { name: firstName }),
    pick('Quiet late-night hours in the Studio, {name}.', 'Suasana tenang tengah malam di Studio, {name}.', { name: firstName }),
    pick('All brands are steady tonight, {name}.', 'Semua brand aman malam ini, {name}.', { name: firstName })
  ] : [
    pick('Late-night check-in.', 'Cek tengah malam.'),
    pick('Quiet hours in the Studio.', 'Suasana tenang di Studio.'),
    pick('All brands are steady tonight.', 'Semua brand aman malam ini.')
  ];
  return night[seed % night.length];
});

// ----------------------------------------------------
// Search & Filter Collections
// ----------------------------------------------------
const brandSearchQuery = ref('');
const filteredBrands = computed(() => {
  const q = brandSearchQuery.value.trim().toLowerCase();
  if (!q) return brandStore.brands;
  return brandStore.brands.filter(b => b.name.toLowerCase().includes(q) || b.slug.toLowerCase().includes(q));
});

const selectedFoundryCategory = ref<string>('all');
const filteredFoundryTemplates = computed(() => {
  if (selectedFoundryCategory.value === 'all') return brandStore.templates;
  return brandStore.templates.filter(t => t.category === selectedFoundryCategory.value);
});

const userSearchQuery = ref('');
const selectedRoleFilter = ref<'all' | 'superadmin' | 'editor' | 'gate'>('all');
const selectedBrandFilter = ref<string>('all');
const rosterViewMode = ref<'grouped' | 'table'>('grouped');

const superadminCount = computed(() => teamUsers.value.filter(u => u.role === 'superadmin').length);
const brandPicCount = computed(() => teamUsers.value.filter(u => u.role === 'editor' || (!u.role && u.role !== 'superadmin' && u.role !== 'gate')).length);
const gatePicCount = computed(() => teamUsers.value.filter(u => u.role === 'gate').length);

const filteredTeamUsers = computed(() => {
  const q = userSearchQuery.value.trim().toLowerCase();
  const role = selectedRoleFilter.value;
  const brand = selectedBrandFilter.value;

  return teamUsers.value.filter(u => {
    // Role filter
    if (role === 'superadmin' && u.role !== 'superadmin') return false;
    if (role === 'editor' && u.role !== 'editor' && u.role) return false;
    if (role === 'gate' && u.role !== 'gate') return false;

    // Brand filter
    if (brand !== 'all') {
      const brands = u.assignedBrands || [];
      if (!brands.includes('all') && !brands.includes(brand)) return false;
    }

    // Search query
    if (q) {
      const matchName = u.name.toLowerCase().includes(q);
      const matchEmail = u.email.toLowerCase().includes(q);
      const matchRole = (u.role || 'editor').toLowerCase().includes(q);
      const matchBrand = (u.assignedBrands || []).some(b => b.toLowerCase().includes(q));
      if (!matchName && !matchEmail && !matchRole && !matchBrand) return false;
    }

    return true;
  });
});

const superadminUsers = computed(() => filteredTeamUsers.value.filter(u => u.role === 'superadmin'));
const brandPicUsers = computed(() => filteredTeamUsers.value.filter(u => u.role === 'editor' || (!u.role && u.role !== 'superadmin' && u.role !== 'gate')));
const gateUsers = computed(() => filteredTeamUsers.value.filter(u => u.role === 'gate'));

function formatBrandName(slugOrId: string): string {
  if (slugOrId === 'all') return pick('All Brands', 'Semua Brand');
  const found = brandStore.brands.find(b => b.slug === slugOrId || b.id === slugOrId);
  return found ? found.name : slugOrId;
}

const userInitials = computed(() => {
  const name = authStore.currentUser?.name || 'Superadmin Lead';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
});

function handleOpenProjects() {
  showUserProfileModal.value = false;
  router.push('/hub');
}

function handleOpenWhatsNew() {
  showUserProfileModal.value = false;
  showWhatsNewModal.value = true;
}

function handleAnalytics() {
  showUserProfileModal.value = false;
  router.push('/hub');
}

function handleSignOut() {
  showUserProfileModal.value = false;
  authStore.signOut();
  brandStore.setActiveBrand(null);
  router.push('/login');
}

// Pending Review projects
const pendingProjects = computed(() => {
  return editorStore.projects.filter(isAwaitingReview);
});

function isAwaitingReview(p: ProjectItem): boolean {
  return p.status === 'pending_review' || Boolean(p.pending_update_at);
}

function isLiveProject(p: ProjectItem): boolean {
  return Number(p.live_version || 0) > 0 || p.status === 'approved' || p.status === 'published';
}

function formatProjectStatus(p: ProjectItem): string {
  if (isLiveProject(p)) return pick('Live', 'Tayang');
  if (isAwaitingReview(p)) return pick('Needs Review', 'Perlu Review');
  return pick('Draft', 'Draf');
}

function getBrandDropCount(brand: Brand): number {
  return editorStore.projects.filter(p => p.brand_id === brand.id || p.brand_slug === brand.slug).length;
}

function getBrandProjects(brand: Brand): ProjectItem[] {
  return editorStore.projects.filter(p => p.brand_id === brand.id || p.brand_slug === brand.slug);
}

function getBrandPics(brand: Brand): UserAccount[] {
  const bId = brand.id;
  const bSlug = brand.slug;
  return teamUsers.value.filter(u => u.assignedBrands?.includes(bId) || u.assignedBrands?.includes(bSlug) || u.assignedBrands?.includes('all'));
}

const teamUsers = computed(() => {
  return authStore.users.filter(u => !u.status || u.status === 'active');
});

/**
 * People who applied from the login page. They are stored as 'pending', which the
 * roster and brand lists leave out, so without this list nobody could ever see or
 * approve them.
 */
const pendingUsers = computed(() => authStore.users.filter(u => u.status === 'pending'));
const pendingBrandChoice = ref<Record<string, string>>({});
const pendingActionId = ref('');

/** Applicants pick a brand by display name ("On Running"); brand access is matched by slug. */
function suggestBrandForRequest(user: UserAccount): string {
  const norm = (v: string) => String(v || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  for (const requested of user.assignedBrands || []) {
    if (requested === 'all') return 'all';
    const found = brandStore.brands.find(b => norm(b.slug) === norm(requested) || norm(b.name) === norm(requested) || b.id === requested);
    if (found) return found.slug;
  }
  return 'all';
}

async function handleApprovePending(user: UserAccount) {
  const brand = pendingBrandChoice.value[user.id] ?? suggestBrandForRequest(user);
  pendingActionId.value = user.id;
  try {
    const ok = await authStore.updateUser(user.id, { status: 'active', role: 'editor', assignedBrands: [brand] });
    if (!ok) {
      await authStore.loadUsers();
      editorStore.showToast(pick('Couldn’t approve {name}. Please try again.', 'Gagal menyetujui {name}. Coba lagi ya.', { name: user.name }));
      return;
    }
    editorStore.showToast(pick('{name} approved for {brand}.', '{name} disetujui untuk {brand}.', { name: user.name, brand: formatBrandName(brand) }));
  } finally {
    pendingActionId.value = '';
  }
}

async function handleDeclinePending(user: UserAccount) {
  if (!(await glassConfirm({
    title: pick('Decline request?', 'Tolak permintaan?'),
    message: pick('{name} ({email}) won’t get Studio access.', '{name} ({email}) tidak akan dapat akses Studio.', { name: user.name, email: user.email }),
    confirmLabel: pick('Decline', 'Tolak'),
    danger: true
  }))) return;
  pendingActionId.value = user.id;
  try {
    const ok = await authStore.removeUser(user.id);
    if (!ok) {
      await authStore.loadUsers();
      editorStore.showToast(pick('Couldn’t decline {name}. Please try again.', 'Gagal menolak {name}. Coba lagi ya.', { name: user.name }));
      return;
    }
    editorStore.showToast(pick('Request declined.', 'Permintaan ditolak.'));
  } finally {
    pendingActionId.value = '';
  }
}

// ESC navigation listener
function handleGlobalKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    if (showAssignPicModal.value) {
      showAssignPicModal.value = false;
      return;
    }
    if (showAddBrandModal.value || showBrandDetailsModal.value || showAddUserModal.value || 
        showEditUserModal.value || showPasswordModal.value || showBuildTemplateModal.value || 
        showEditTemplateModal.value || showUserProfileModal.value || showWhatsNewModal.value) {
      return;
    }
    if (currentTab.value) {
      router.push('/dev');
    }
  }
}

// Initialization & Teardown
onMounted(async () => {
  window.addEventListener('keydown', handleGlobalKeydown);
  await brandStore.loadBrands();
  await brandStore.loadTemplates();
  await authStore.loadUsers();
  await editorStore.loadProjects();
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeydown);
});

// Brand House → "+ Add PIC": pick existing people from the Team Roster.
const showAssignPicModal = ref(false);
const assignPicBrand = ref<Brand | null>(null);
const assignPicSearch = ref('');
const assignPicBusyId = ref('');

function handleAddPicForBrand(brand: Brand) {
  assignPicBrand.value = brand;
  assignPicSearch.value = '';
  showAssignPicModal.value = true;
}

/** Fallback for someone who is not on the roster yet: the invite form, with this brand preselected. */
function openInviteForBrand(brand: Brand) {
  showAssignPicModal.value = false;
  newUserName.value = '';
  newUserEmail.value = '';
  newUserRole.value = 'editor';
  newUserBrands.value = [brand.slug];
  showAddUserModal.value = true;
}

function hasGlobalAccess(u: UserAccount): boolean {
  return u.role === 'superadmin' || (u.assignedBrands || []).includes('all');
}

/** Assigned to this brand specifically (stored by slug, or by id in older accounts). */
function isPicOfBrand(u: UserAccount, brand: Brand): boolean {
  return (u.assignedBrands || []).some(b => b === brand.slug || b === brand.id);
}

function otherBrandsOf(u: UserAccount, brand: Brand): string[] {
  return (u.assignedBrands || []).filter(b => b !== 'all' && b !== brand.slug && b !== brand.id);
}

/** Active roster members who can manage a brand: Brand PICs and Superadmins (door staff are tied to one campaign). */
const assignablePicCandidates = computed(() => {
  const brand = assignPicBrand.value;
  if (!brand) return [];
  const q = assignPicSearch.value.trim().toLowerCase();
  return teamUsers.value
    .filter(u => u.role !== 'gate')
    .filter(u => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    .sort((a, b) => {
      const rank = (u: UserAccount) => (isPicOfBrand(u, brand) ? 0 : hasGlobalAccess(u) ? 2 : 1);
      return rank(a) - rank(b) || a.name.localeCompare(b.name);
    });
});

async function togglePicAssignment(user: UserAccount, brand: Brand) {
  if (hasGlobalAccess(user)) return;
  const assigned = isPicOfBrand(user, brand);
  const current = user.assignedBrands || [];
  const next = assigned
    ? current.filter(b => b !== brand.slug && b !== brand.id)
    : [...current.filter(b => b !== 'all'), brand.slug];
  assignPicBusyId.value = user.id;
  try {
    const ok = await authStore.updateUser(user.id, { assignedBrands: next });
    if (!ok) {
      await authStore.loadUsers();
      editorStore.showToast(pick('Couldn’t update {name}. Please try again.', 'Gagal memperbarui {name}. Coba lagi ya.', { name: user.name }));
      return;
    }
    editorStore.showToast(
      assigned
        ? pick('{name} removed from {brand}.', '{name} dihapus dari {brand}.', { name: user.name, brand: brand.name })
        : pick('{name} assigned to {brand}.', '{name} ditugaskan ke {brand}.', { name: user.name, brand: brand.name })
    );
  } finally {
    assignPicBusyId.value = '';
  }
}

function handleCreateCampaignForBrand(brand: Brand) {
  brandStore.setActiveBrand(brand);
  editorStore.createNewProject(pick('{brand} Campaign', 'Kampanye {brand}', { brand: brand.name }), undefined, []);
  router.push('/editor');
}

function handleInspectProject(project: ProjectItem) {
  const brand = brandStore.brands.find(b => b.id === project.brand_id || b.slug === project.brand_slug);
  if (brand) brandStore.setActiveBrand(brand);
  editorStore.openProjectById(project.id);
  router.push('/editor');
}

async function handleApproveProject(projectId: string) {
  const p = editorStore.projects.find(proj => proj.id === projectId);
  if (!p || !(await glassConfirm({ 
    title: isLiveProject(p) ? pick('Publish update?', 'Tayangkan update?') : pick('Approve & publish?', 'Setujui & tayangkan?'), 
    message: isLiveProject(p)
      ? pick('Visitors on “{title}” will see the update right away.', 'Pengunjung di “{title}” akan langsung melihat perubahannya.', { title: p.title })
      : pick('“{title}” will go live right away.', '“{title}” akan langsung tayang untuk publik.', { title: p.title }), 
    confirmLabel: pick('Publish Now', 'Tayangkan Sekarang') 
  }))) return;
  try {
    const res = await editorStore.transitionProject(projectId, 'publish');
    if (res.ok) {
      editorStore.showToast(pick('“{title}” is now live.', '“{title}” sudah tayang.', { title: p.title }));
    } else {
      editorStore.showToast(res.error || pick('Couldn’t approve this campaign.', 'Gagal menyetujui kampanye ini.'));
    }
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Couldn’t approve this campaign.', 'Gagal menyetujui kampanye ini.'));
  }
}

async function handleDeclineProject(projectId: string) {
  const p = editorStore.projects.find(proj => proj.id === projectId);
  const note = await glassPrompt({
    title: pick('Request changes', 'Minta revisi'),
    message: pick('Let the brand team know what to update in “{title}”.', 'Kasih tahu tim brand apa yang perlu direvisi di “{title}”.', { title: p?.title || pick('this campaign', 'kampanye ini') }),
    placeholder: pick('e.g. Update launch date and upload a sharper poster', 'mis. Ubah tanggal acara dan unggah poster yang lebih tajam'),
    confirmLabel: pick('Send back', 'Kirim balik')
  });
  if (note === null) return;
  try {
    const res = await editorStore.transitionProject(projectId, 'decline', note);
    if (res.ok) {
      editorStore.showToast(pick('Sent “{title}” back to the brand team.', '“{title}” dikirim balik ke tim brand.', { title: p?.title || pick('Campaign', 'Kampanye') }));
    } else {
      editorStore.showToast(res.error || pick('Couldn’t send back this campaign.', 'Gagal mengembalikan kampanye ini.'));
    }
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Couldn’t send back this campaign.', 'Gagal mengembalikan kampanye ini.'));
  }
}

// ----------------------------------------------------
// Modal Handlers & Operations
// ----------------------------------------------------
const showAddBrandModal = ref(false);
const newBrandName = ref('');
const newBrandSlug = ref('');

async function handleAddBrandSubmit() {
  if (!newBrandName.value.trim()) return;
  const slug = newBrandSlug.value.trim() || newBrandName.value.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  try {
    const created = await brandStore.addBrand({ name: newBrandName.value.trim(), slug });
    editorStore.showToast(pick('Brand “{name}” created.', 'Brand “{name}” berhasil dibuat.', { name: created.name }));
    showAddBrandModal.value = false;
    newBrandName.value = '';
    newBrandSlug.value = '';
    router.push('/dev/brands');
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Couldn’t create brand.', 'Gagal membuat brand.'));
  }
}

const showBrandDetailsModal = ref(false);
const targetBrandForDetails = ref<Brand | null>(null);
const editBrandName = ref('');
const editBrandSlug = ref('');

function openBrandDetailsModal(brand: Brand) {
  targetBrandForDetails.value = brand;
  editBrandName.value = brand.name;
  editBrandSlug.value = brand.slug;
  showBrandDetailsModal.value = true;
}

async function handleSaveBrandDetails() {
  if (!targetBrandForDetails.value || !editBrandName.value.trim()) return;
  try {
    await brandStore.updateBrand(targetBrandForDetails.value.id, {
      name: editBrandName.value.trim(),
      slug: editBrandSlug.value.trim()
    });
    editorStore.showToast(pick('Updated “{name}”.', '“{name}” diperbarui.', { name: editBrandName.value }));
    showBrandDetailsModal.value = false;
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Couldn’t update brand.', 'Gagal memperbarui brand.'));
  }
}

async function handleRemoveBrand(brand: Brand) {
  if (await glassConfirm({
    title: pick('Remove brand?', 'Hapus brand?'),
    message: pick('All projects under “{name}” will be unlinked from this brand.', 'Semua proyek di bawah “{name}” akan dilepas dari brand ini.', { name: brand.name }),
    confirmLabel: pick('Remove', 'Hapus'),
    danger: true
  })) {
    try {
      await brandStore.removeBrand(brand.id);
      editorStore.showToast(pick('Brand removed.', 'Brand dihapus.'));
      showBrandDetailsModal.value = false;
    } catch (err: any) {
      editorStore.showToast(err?.message || pick('Couldn’t remove brand.', 'Gagal menghapus brand.'));
    }
  }
}

// User Accounts (Multi-Brand Eligible Access)
const showAddUserModal = ref(false);
const newUserName = ref('');
const newUserEmail = ref('');
const newUserRole = ref<'editor' | 'superadmin'>('editor');
const newUserBrands = ref<string[]>(['atmos']);

function toggleBrandSelection(list: string[], slug: string) {
  if (slug === 'all') {
    list.splice(0, list.length, 'all');
    return;
  }
  const allIdx = list.indexOf('all');
  if (allIdx >= 0) list.splice(allIdx, 1);

  const idx = list.indexOf(slug);
  if (idx >= 0) {
    if (list.length > 1) {
      list.splice(idx, 1);
    }
  } else {
    list.push(slug);
  }
}

async function handleAddUserSubmit() {
  if (!newUserName.value.trim() || !newUserEmail.value.trim()) return;
  const brandsToAssign = newUserBrands.value.length > 0 ? [...newUserBrands.value] : ['atmos'];
  try {
    await authStore.addUser({
      name: newUserName.value.trim(),
      email: newUserEmail.value.trim(),
      role: newUserRole.value,
      assignedBrands: brandsToAssign,
      status: 'active'
    });
    editorStore.showToast(pick('Invited {name}.', '{name} berhasil diundang.', { name: newUserName.value }));
    showAddUserModal.value = false;
    newUserName.value = '';
    newUserEmail.value = '';
    newUserBrands.value = [brandStore.brands[0]?.slug || 'atmos'];
    if (!currentTab.value) {
      router.push('/dev/roster');
    }
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Couldn’t create account.', 'Gagal membuat akun.'));
  }
}

const showEditUserModal = ref(false);
const targetUserForEdit = ref<UserAccount | null>(null);
const editUserName = ref('');
const editUserEmail = ref('');
const editUserRole = ref<UserRole>('editor');
const editUserBrands = ref<string[]>(['all']);

function openEditUserModal(user: UserAccount) {
  targetUserForEdit.value = user;
  editUserName.value = user.name;
  editUserEmail.value = user.email;
  editUserRole.value = user.role || 'editor';
  const existing = Array.isArray(user.assignedBrands) && user.assignedBrands.length > 0
    ? [...user.assignedBrands]
    : ['all'];
  editUserBrands.value = existing;
  showEditUserModal.value = true;
}

async function handleEditUserSubmit() {
  if (!targetUserForEdit.value || !editUserName.value.trim()) return;
  const brandsToSave = editUserRole.value === 'gate'
    ? []
    : (editUserBrands.value.length > 0 ? [...editUserBrands.value] : ['atmos']);
  try {
    await authStore.updateUser(targetUserForEdit.value.id, {
      name: editUserName.value.trim(),
      email: editUserEmail.value.trim(),
      role: editUserRole.value,
      assignedBrands: brandsToSave
    });
    editorStore.showToast(pick('Account updated.', 'Akun diperbarui.'));
    showEditUserModal.value = false;
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Couldn’t update account.', 'Gagal memperbarui akun.'));
  }
}

async function handleRemoveUser(user: UserAccount) {
  if (await glassConfirm({
    title: pick('Remove account?', 'Hapus akun?'),
    message: pick('Remove {name} from Studio access.', 'Hapus {name} dari akses Studio.', { name: user.name }),
    confirmLabel: pick('Remove', 'Hapus'),
    danger: true
  })) {
    try {
      await authStore.removeUser(user.id);
      editorStore.showToast(pick('Account removed.', 'Akun dihapus.'));
    } catch (err: any) {
      editorStore.showToast(err?.message || pick('Couldn’t remove account.', 'Gagal menghapus akun.'));
    }
  }
}

// Password Reset
const showPasswordModal = ref(false);
const targetUserForPassword = ref<UserAccount | null>(null);
const updatedPasswordValue = ref('');

function openPasswordModal(user: UserAccount) {
  targetUserForPassword.value = user;
  updatedPasswordValue.value = Math.random().toString(36).slice(-8);
  showPasswordModal.value = true;
}

async function handlePasswordUpdateSubmit() {
  if (!targetUserForPassword.value || !updatedPasswordValue.value) return;
  try {
    await authStore.updateUserPassword(targetUserForPassword.value.id, updatedPasswordValue.value);
    editorStore.showToast(pick('Passkey updated.', 'Passkey diperbarui.'));
    showPasswordModal.value = false;
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Couldn’t reset passkey.', 'Gagal mereset passkey.'));
  }
}

function copyResetPassword() {
  navigator.clipboard.writeText(updatedPasswordValue.value);
  editorStore.showToast(pick('Passkey copied.', 'Passkey berhasil disalin.'));
}

// Templates
const showBuildTemplateModal = ref(false);
const newTemplateName = ref('');
const newTemplateCategory = ref<'raffle' | 'rsvp' | 'hype_drop' | 'lookbook' | 'pass' | 'custom'>('raffle');
const newTemplateStatus = ref<'published' | 'draft'>('published');
const newTemplateDesc = ref('');

function openBuildTemplateModal() {
  newTemplateName.value = '';
  newTemplateCategory.value = 'raffle';
  newTemplateStatus.value = 'published';
  newTemplateDesc.value = '';
  showBuildTemplateModal.value = true;
}

function handleBuildTemplateSubmit(openInStudio = false) {
  if (!newTemplateName.value.trim()) return;
  const newTpl: GlobalTemplate = {
    id: `tpl-${Date.now()}`,
    name: newTemplateName.value.trim(),
    slug: newTemplateName.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    category: newTemplateCategory.value,
    status: newTemplateStatus.value,
    description: newTemplateDesc.value || pick('Ready-to-use layout template.', 'Template layout siap pakai.'),
    widget_tree: [],
    is_global_preset: true,
    created_by: 'Superadmin',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  brandStore.addTemplate(newTpl);
  showBuildTemplateModal.value = false;
  editorStore.showToast(pick('Template “{name}” created.', 'Template “{name}” berhasil dibuat.', { name: newTpl.name }));
  router.push('/dev/foundry');

  if (openInStudio) {
    handleEditInStudio(newTpl);
  }
}

const showEditTemplateModal = ref(false);
const targetTemplateForEdit = ref<GlobalTemplate | null>(null);
const editTemplateName = ref('');
const editTemplateCategory = ref<'raffle' | 'rsvp' | 'hype_drop' | 'lookbook' | 'pass' | 'custom'>('raffle');
const editTemplateStatus = ref<'published' | 'draft'>('published');

function openEditTemplateModal(tpl: GlobalTemplate) {
  targetTemplateForEdit.value = tpl;
  editTemplateName.value = tpl.name;
  editTemplateCategory.value = tpl.category;
  editTemplateStatus.value = tpl.status || 'published';
  showEditTemplateModal.value = true;
}

function handleEditTemplateSubmit() {
  if (!targetTemplateForEdit.value || !editTemplateName.value.trim()) return;
  brandStore.updateTemplate(targetTemplateForEdit.value.id, {
    name: editTemplateName.value.trim(),
    category: editTemplateCategory.value,
    status: editTemplateStatus.value
  });
  editorStore.showToast(pick('Template updated.', 'Template diperbarui.'));
  showEditTemplateModal.value = false;
}

async function handleRemoveTemplate(tpl: GlobalTemplate) {
  if (await glassConfirm({
    title: pick('Remove template?', 'Hapus template?'),
    message: pick('Remove “{name}” from shared templates.', 'Hapus “{name}” dari daftar template bersama.', { name: tpl.name }),
    confirmLabel: pick('Remove', 'Hapus'),
    danger: true
  })) {
    brandStore.removeTemplate(tpl.id);
    editorStore.showToast(pick('Template removed.', 'Template dihapus.'));
  }
}

function handleEditInStudio(tpl: GlobalTemplate) {
  editorStore.openTemplateInStudio(tpl);
  router.push(`/editor/template/${encodeURIComponent(tpl.id)}`);
}

async function handleClearMediaConfirm() {
  if (await glassConfirm({
    title: pick('Clear all media files?', 'Hapus semua file media?'),
    message: pick('Every uploaded image across all brand libraries will be permanently deleted.', 'Semua gambar yang diunggah di seluruh perpustakaan brand akan dihapus permanen.'),
    confirmLabel: pick('Clear All', 'Hapus Semua'),
    danger: true
  })) {
    try {
      const res = await fetch('/api/media', { method: 'DELETE' });
      if (res.ok) {
        editorStore.showToast(pick('All media files cleared.', 'Semua file media berhasil dibersihkan.'));
      } else {
        editorStore.showToast(pick('Couldn’t clear media files.', 'Gagal membersihkan file media.'));
      }
    } catch {
      editorStore.showToast(pick('Couldn’t clear media files.', 'Gagal membersihkan file media.'));
    }
  }
}

function formatDate(iso?: string): string {
  if (!iso) return pick('Recently', 'Baru saja');
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return pick('Recently', 'Baru saja');
  return d.toLocaleDateString(isId.value ? 'id-ID' : 'en-US', { month: 'short', day: 'numeric' });
}
</script>

<style scoped>
/* Default state: container is completely hidden (no background, no border, no shadow) */
.category-menu-btn {
  background-color: transparent !important;
  border: 0.5px solid transparent !important;
  box-shadow: none !important;
}

/* Hover state: smoked glass container reveals smoothly */
.category-menu-btn:hover:not(.category-menu-btn-disabled) {
  background-color: rgba(255, 255, 255, 0.08) !important;
  border-color: rgba(255, 255, 255, 0.14) !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4) !important;
}

.category-menu-btn:active:not(.category-menu-btn-disabled) {
  background-color: rgba(255, 255, 255, 0.14) !important;
}

@keyframes slideLeft {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}
.animate-slide-left {
  animation: slideLeft 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
