<template>
  <div
    class="login-shell font-sans"
    :class="isDark ? 'is-dark' : 'is-light'"
  >
    <!-- ======================================================================
         PRE-LOGIN 707 DESIGN STUDIO CREATIVE MORPH INTRO
         Plays once per fresh browser session (skipped on ?from=signout, replayable via ?intro=1)
         ====================================================================== -->
    <StudioIntroSplash
      v-if="showIntroOverlay"
      :lang="lang"
      @reveal="handleIntroReveal"
      @done="handleIntroDone"
    />

    <!-- Bottom-edge Architectural Blue Ambience (pulses on transitions & loading) -->
    <div
      class="login-ambient"
      :class="{ 'is-active': ambientActive || isLoading }"
      aria-hidden="true"
    >
      <div class="login-ambient-mist">
        <div class="login-ambient-blob-veil" />
        <div class="login-ambient-blob-a" />
        <div class="login-ambient-blob-b" />
      </div>
    </div>

    <!-- Header: Centered Logo + 1.5 Badge + EN/ID Switcher OR 4-Part Segmented Progress -->
    <header
      class="login-header"
      data-node-id="198:6791"
      data-name="Header"
    >
      <!-- 4-Part Onboarding / IT Request Progress Header -->
      <div
        v-if="showProgressHeader"
        class="login-header-onboarding"
      >
        <button
          type="button"
          class="login-logo-btn"
          :title="t.returnSignIn"
          @click="resetToLogin"
        >
          <img
            :src="FIGMA_ASSETS.logoDesignStudio"
            alt="707 Design Studio"
            class="login-logo-img"
          />
        </button>

        <div class="login-progress-track" aria-hidden="true">
          <div
            v-for="s in totalProgressSteps"
            :key="s"
            class="login-progress-seg"
            :class="{ 'is-filled': currentProgressIndex >= s }"
          />
        </div>

        <span class="login-step-counter">
          {{ currentProgressIndex }} / {{ totalProgressSteps }}
        </span>
      </div>

      <!-- Default Header (Centered Logo + 1.5 Badge + Right EN/ID Switcher) -->
      <div v-else class="login-header-center">
        <button
          type="button"
          class="login-logo-btn"
          title="707 Design Studio"
          @click="handleLogoClick"
        >
          <img
            :src="FIGMA_ASSETS.logoDesignStudio"
            alt="707 Design Studio"
            class="login-logo-img"
          />
        </button>
        <span class="login-beta-badge">2.0</span>

        <div class="login-lang-switch" role="group" aria-label="Language">
          <button
            type="button"
            class="login-lang-btn"
            :class="{ 'is-active': lang === 'en' }"
            :aria-pressed="lang === 'en'"
            @click="setLang('en')"
          >
            EN
          </button>
          <button
            type="button"
            class="login-lang-btn"
            :class="{ 'is-active': lang === 'id' }"
            :aria-pressed="lang === 'id'"
            @click="setLang('id')"
          >
            ID
          </button>
        </div>
      </div>
    </header>

    <!-- Main Center Stage -->
    <main class="login-main">
      <!-- Floating Status Confirmation Pill (Sign Out, OTP Resent, Reset Request Copied) -->
      <Transition name="login-pill-fade">
        <div
          v-if="statusBannerMessage"
          class="login-signout-pill"
          role="status"
          aria-live="polite"
        >
          <span class="login-signout-dot" aria-hidden="true" />
          <span>{{ statusBannerMessage }}</span>
          <button
            type="button"
            class="login-signout-close"
            :aria-label="lang === 'id' ? 'Tutup' : 'Dismiss'"
            @click="clearStatusBanner"
          >
            ×
          </button>
        </div>
      </Transition>

      <!-- ====================================================================
           STEP 1, STEP 2A & GATE SCANNER: EMAIL + PASSWORD / ACCESS CODE CARD
           ==================================================================== -->
      <section
        v-if="currentStep === 'email' || currentStep === 'password' || currentStep === 'gate'"
        class="login-card"
        :class="{
          'is-intro-reveal': introCardReveal,
          'login-step-leaving': stepLeaving,
          'login-step-entering': stepEntering
        }"
        aria-label="Sign in"
      >
        <div class="login-heading-wrap">
          <h1 class="login-title">
            {{
              currentStep === 'gate'
                ? (lang === 'id' ? 'Akses Door Scanner.' : 'Door Scanner Access.')
                : (currentStep === 'password' ? t.passTitle : t.emailTitle)
            }}
          </h1>
          <p class="login-subtitle">
            {{
              currentStep === 'gate'
                ? (lang === 'id' ? 'Masukkan Kode Akses 12 karakter dari Campaign Hub.' : 'Enter the 12-character Access Code from Campaign Hub.')
                : (currentStep === 'password' ? t.passSub : t.emailSub)
            }}
          </p>
        </div>

        <!-- Step 1: Email -->
        <form
          v-if="currentStep === 'email'"
          class="login-form"
          novalidate
          @submit.prevent="handleEmailSubmit"
        >
          <div class="login-field-wrap">
            <input
              id="user-email"
              ref="emailInput"
              v-model="email"
              type="text"
              autocomplete="email"
              autocapitalize="none"
              autocorrect="off"
              spellcheck="false"
              placeholder=" "
              class="login-floating-input"
              :class="{ 'is-error': Boolean(errorMessage) }"
              :disabled="isLoading"
              @input="errorMessage = ''; clearStatusBanner()"
            />
            <label
              for="user-email"
              class="login-floating-label"
              :class="{ 'is-active': email.length > 0 }"
            >
              {{ t.labelEmail }}
            </label>
            <p v-if="errorMessage" class="login-error-text" role="alert">
              {{ errorMessage }}
            </p>
          </div>

          <div class="login-actions-stack items-center">
            <button
              type="submit"
              :disabled="isLoading || !email.trim()"
              class="login-primary-btn"
            >
              <span v-if="isLoading" class="login-spinner" />
              <span v-else>{{ t.btnContinue }}</span>
            </button>

            <button
              type="button"
              class="login-text-btn"
              @click="transitionToStep('gate', 220)"
            >
              {{ lang === 'id' ? 'Staf Door Scanner? Masuk dengan Kode Akses' : 'Door Scanner Staff? Sign in with Access Code' }}
            </button>
          </div>
        </form>

        <!-- Gate Scanner: Single-Field Access Code Sign-In -->
        <form
          v-else-if="currentStep === 'gate'"
          class="login-form"
          novalidate
          @submit.prevent="handleGateCodeSubmit"
        >
          <div class="login-field-wrap">
            <div class="login-input-row">
              <input
                id="gate-access-code"
                ref="gateCodeInput"
                v-model="gateCode"
                :type="showGateCode ? 'text' : 'password'"
                autocomplete="one-time-code"
                autocapitalize="none"
                autocorrect="off"
                spellcheck="false"
                placeholder=" "
                class="login-floating-input has-toggle font-mono tracking-[0.06em]"
                :class="{ 'is-error': Boolean(errorMessage) }"
                :disabled="isLoading"
                @input="errorMessage = ''; clearStatusBanner()"
              />
              <label
                for="gate-access-code"
                class="login-floating-label"
                :class="{ 'is-active': gateCode.length > 0 }"
              >
                {{ lang === 'id' ? 'Kode Akses Scanner' : 'Scanner Access Code' }}
              </label>
              <button
                type="button"
                class="login-eye-btn"
                tabindex="-1"
                :aria-label="showGateCode ? 'Hide access code' : 'Show access code'"
                @click="showGateCode = !showGateCode"
              >
                <EyeOff v-if="showGateCode" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
            </div>

            <p v-if="errorMessage" class="login-error-text" role="alert">
              {{ errorMessage }}
            </p>
          </div>

          <div class="login-actions-stack items-center">
            <button
              type="submit"
              :disabled="isLoading || !gateCode.trim()"
              class="login-primary-btn"
            >
              <span v-if="isLoading" class="login-spinner" />
              <span v-else>{{ lang === 'id' ? 'Buka Door Scanner' : 'Open Door Scanner' }}</span>
            </button>

            <button
              type="button"
              class="login-text-btn"
              @click="transitionToStep('email', 220)"
            >
              {{ lang === 'id' ? 'Masuk dengan Email Studio' : 'Sign in with Studio Email' }}
            </button>
          </div>
        </form>

        <!-- Step 2A: Password (Registered) -->
        <form
          v-else-if="currentStep === 'password'"
          class="login-form"
          novalidate
          @submit.prevent="handlePasswordSubmit"
        >
          <div class="login-field-wrap">
            <div class="login-input-row">
              <input
                id="user-password"
                ref="passwordInput"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder=" "
                class="login-floating-input has-toggle"
                :class="{ 'is-error': Boolean(errorMessage) }"
                :disabled="isLoading"
                @input="errorMessage = ''; clearStatusBanner()"
              />
              <label
                for="user-password"
                class="login-floating-label"
                :class="{ 'is-active': password.length > 0 }"
              >
                {{ t.labelPass }}
              </label>
              <button
                type="button"
                class="login-eye-btn"
                tabindex="-1"
                :aria-label="showPassword ? 'Hide password' : 'Show password'"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
            </div>

            <p v-if="errorMessage" class="login-error-text" role="alert">
              {{ errorMessage }}
            </p>

            <div class="login-forgot-row">
              <button
                type="button"
                class="login-text-btn"
                @click="handleForgotPin"
              >
                {{ t.forgotPass }}
              </button>
            </div>
          </div>

          <div class="login-actions-stack items-center">
            <button
              type="submit"
              :disabled="isLoading || !password.trim()"
              class="login-primary-btn"
            >
              <span v-if="isLoading" class="login-spinner" />
              <span v-else>{{ t.btnSignIn }}</span>
            </button>

            <button
              type="button"
              class="login-text-btn"
              @click="resetToLogin"
            >
              {{ t.diffEmail }}
            </button>
          </div>
        </form>

        <p class="login-terms">{{ t.terms }}</p>
      </section>

      <!-- ====================================================================
           STEP 2B-1: ONBOARDING NAME (1 / 4)
           ==================================================================== -->
      <section
        v-else-if="currentStep === 'onboarding_name'"
        class="login-onboard-stage"
        :class="{ 'login-step-leaving': stepLeaving, 'login-step-entering': stepEntering }"
        aria-label="Onboarding step 1"
      >
        <div aria-hidden="true" class="h-4 shrink-0" />
        <div class="login-onboard-center">
          <label for="onboard-name" class="login-onboard-label">
            {{ t.onboardNameLabel }}
          </label>
          <div class="login-big-input-wrap">
            <input
              id="onboard-name"
              ref="nameInput"
              v-model="onboardingName"
              type="text"
              :placeholder="t.onboardNamePlaceholder"
              autocomplete="name"
              class="login-big-input"
              @keydown.enter.prevent="handleOnboardingNameSubmit"
              @input="onboardingError = ''"
            />
          </div>
          <p class="login-enter-hint">{{ t.enterHint }}</p>
          <p v-if="onboardingError" class="login-error-text text-center" role="alert">
            {{ onboardingError }}
          </p>
        </div>
        <div class="login-onboard-footer">
          <button
            type="button"
            class="login-pill-btn"
            :disabled="!onboardingName.trim()"
            @click="handleOnboardingNameSubmit"
          >
            {{ t.btnContinue }}
          </button>
        </div>
      </section>

      <!-- ====================================================================
           STEP 2B-2: ONBOARDING PASSWORD (2 / 4)
           ==================================================================== -->
      <section
        v-else-if="currentStep === 'onboarding_password'"
        class="login-onboard-stage"
        :class="{ 'login-step-leaving': stepLeaving, 'login-step-entering': stepEntering }"
        aria-label="Onboarding step 2"
      >
        <div aria-hidden="true" class="h-4 shrink-0" />
        <div class="login-onboard-center">
          <label for="onboard-password" class="login-onboard-label">
            {{ t.onboardPassLabel }}
          </label>
          <div class="login-big-input-wrap">
            <input
              id="onboard-password"
              ref="passwordStepInput"
              v-model="onboardingPassword"
              :type="showOnboardingPassword ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="••••••••"
              class="login-big-input"
              @keydown.enter.prevent="handleOnboardingPasswordSubmit"
              @input="onboardingError = ''"
            />
            <button
              type="button"
              class="login-eye-btn"
              tabindex="-1"
              :aria-label="showOnboardingPassword ? 'Hide password' : 'Show password'"
              @click="showOnboardingPassword = !showOnboardingPassword"
            >
              <EyeOff v-if="showOnboardingPassword" class="w-5 h-5" />
              <Eye v-else class="w-5 h-5" />
            </button>
          </div>
          <p class="login-enter-hint">{{ t.enterHint }}</p>
          <p v-if="onboardingError" class="login-error-text text-center" role="alert">
            {{ onboardingError }}
          </p>
        </div>
        <div class="login-onboard-footer">
          <button
            type="button"
            class="login-pill-btn"
            :disabled="!onboardingPassword.trim()"
            @click="handleOnboardingPasswordSubmit"
          >
            {{ t.btnContinue }}
          </button>
        </div>
      </section>

      <!-- ====================================================================
           STEP 2B-3: ONBOARDING BRANDS MULTI-SELECT (3 / 3)
           ==================================================================== -->
      <section
        v-else-if="currentStep === 'onboarding_brand'"
        class="login-onboard-stage"
        :class="{ 'login-step-leaving': stepLeaving, 'login-step-entering': stepEntering }"
        aria-label="Onboarding step 3"
      >
        <div aria-hidden="true" class="h-4 shrink-0" />
        <div class="login-onboard-center">
          <div class="flex flex-col items-center gap-2">
            <h2 class="login-onboard-title">
              <strong>{{ t.brandTitleStrong }}</strong><span>{{ t.brandTitleSpan }}</span>
            </h2>
            <p class="login-subtitle max-w-[390px]">
              {{ t.brandSub }}
            </p>
          </div>

          <div class="login-choice-grid" role="group" aria-label="Select brands">
            <button
              v-for="(brand, idx) in liveBrandNames"
              :key="brand"
              type="button"
              role="checkbox"
              :aria-checked="selectedBrands.includes(brand)"
              class="login-choice-pill is-cascading"
              :class="{ 'is-selected': selectedBrands.includes(brand) }"
              :style="{ '--p-i': idx }"
              @click="toggleBrandSelection(brand)"
            >
              {{ brand }}
            </button>
          </div>

          <p v-if="onboardingError" class="login-error-text text-center" role="alert">
            {{ onboardingError }}
          </p>
        </div>
        <div class="login-onboard-footer">
          <button
            type="button"
            class="login-pill-btn"
            :disabled="isLoading || selectedBrands.length === 0"
            @click="handleOnboardingBrandSubmit"
          >
            <span v-if="isLoading" class="login-spinner" />
            <span v-else>{{ t.btnContinue }}</span>
          </button>
        </div>
      </section>

      <!-- ====================================================================
           STEP 2B-SUCCESS: 6-DIGIT EMAIL CODE OTP VERIFICATION
           ==================================================================== -->
      <section
        v-else-if="currentStep === 'onboarding_success'"
        class="login-card login-otp-card"
        :class="{ 'login-step-leaving': stepLeaving, 'login-step-entering': stepEntering }"
        aria-label="Email code verification"
      >
        <Mail class="login-otp-head-ico" />

        <div class="flex flex-col gap-2">
          <h2 class="login-title login-success-title">{{ t.successTitle }}</h2>
          <p class="login-subtitle px-1.5">
            {{ t.successSubPrefix }}<strong>{{ cleanEmailPreview }}</strong>.
          </p>
        </div>

        <div class="login-otp-row" role="group" aria-label="6-digit verification code">
          <input
            v-for="(_, idx) in 6"
            :key="idx"
            :ref="(el) => setOtpInputRef(el as HTMLInputElement | null, idx)"
            v-model="otpDigits[idx]"
            type="text"
            inputmode="numeric"
            maxlength="1"
            :aria-label="`Digit ${idx + 1}`"
            :autocomplete="idx === 0 ? 'one-time-code' : 'off'"
            class="login-otp-digit"
            :class="{ 'is-filled': Boolean(otpDigits[idx]) }"
            @input="handleOtpInput(idx, $event)"
            @keydown="handleOtpKeydown(idx, $event)"
            @paste="handleOtpPaste($event)"
          />
        </div>

        <p v-if="otpError" class="login-error-text text-center" role="alert">
          {{ otpError }}
        </p>
        <span class="login-otp-hint">{{ t.otpHint }}</span>

        <div class="w-full flex flex-col items-center gap-3 mt-1">
          <button
            type="button"
            class="login-primary-btn"
            :disabled="isLoading || otpCode.length < 6"
            @click="handleVerifyOtp"
          >
            <span v-if="isLoading" class="login-spinner" />
            <span v-else>{{ t.otpVerifyBtn }}</span>
          </button>
          <div class="login-otp-actions">
            <button
              type="button"
              class="login-text-btn"
              :disabled="otpCooldown > 0 || isResendingOtp"
              @click="handleResendOtp"
            >
              {{ isResendingOtp
                ? (lang === 'id' ? 'Mengirim kode…' : 'Sending code…')
                : otpCooldown > 0
                  ? (lang === 'id' ? `Kirim ulang (${otpCooldown}d)` : `Resend code in ${otpCooldown}s`)
                  : (lang === 'id' ? 'Kirim ulang kode' : 'Resend code')
              }}
            </button>
            <button
              type="button"
              class="login-text-btn"
              @click="resetToLogin"
            >
              {{ t.returnSignIn }}
            </button>
          </div>
        </div>

        <p class="login-terms">{{ t.terms }}</p>
      </section>

      <!-- ====================================================================
           IT REQUEST FLOW STEP 1 / 4: FULL NAME & EMAIL PREVIEW
           ==================================================================== -->
      <section
        v-else-if="currentStep === 'it_req_identity'"
        class="login-onboard-stage"
        :class="{ 'login-step-leaving': stepLeaving, 'login-step-entering': stepEntering }"
        aria-label="IT Request step 1"
      >
        <div aria-hidden="true" class="h-4 shrink-0" />
        <div class="login-onboard-center">
          <div class="text-center">
            <h2 class="login-onboard-title">
              <strong>{{ t.itIdStrong }}</strong><span>{{ t.itIdSpan }}</span>
            </h2>
            <p class="login-subtitle max-w-[400px] mx-auto mt-2">
              {{ t.itIdSubPrefix }}<strong>{{ cleanEmailPreview }}</strong>.
            </p>
          </div>
          <div class="login-big-input-wrap mt-2">
            <input
              ref="itNameInput"
              v-model="itReqName"
              type="text"
              autocomplete="name"
              class="login-big-input"
              :placeholder="t.itNamePlaceholder"
              @keydown.enter.prevent="handleItIdentityNext"
            />
          </div>
          <p class="login-enter-hint">{{ t.enterHint }}</p>
        </div>
        <div class="login-onboard-footer">
          <button
            type="button"
            class="login-pill-btn"
            :disabled="!itReqName.trim()"
            @click="handleItIdentityNext"
          >
            {{ t.btnContinue }}
          </button>
        </div>
      </section>

      <!-- ====================================================================
           IT REQUEST FLOW STEP 2 / 4: ACCESS TYPE & REASON (NO PASSWORD)
           ==================================================================== -->
      <section
        v-else-if="currentStep === 'it_req_purpose'"
        class="login-onboard-stage"
        :class="{ 'login-step-leaving': stepLeaving, 'login-step-entering': stepEntering }"
        aria-label="IT Request step 2"
      >
        <div aria-hidden="true" class="h-4 shrink-0" />
        <div class="login-onboard-center">
          <div class="text-center">
            <h2 class="login-onboard-title">
              <strong>{{ t.itPurposeStrong }}</strong><span>{{ t.itPurposeSpan }}</span>
            </h2>
            <p class="login-subtitle max-w-[400px] mx-auto mt-2">
              {{ t.itPurposeSub }}
            </p>
          </div>
          <div class="login-choice-grid mt-1.5" role="radiogroup" aria-label="Access type">
            <button
              v-for="(typeLabel, idx) in IT_ACCESS_TYPES"
              :key="typeLabel"
              type="button"
              role="radio"
              :aria-checked="itReqType === typeLabel"
              class="login-choice-pill is-cascading"
              :class="{ 'is-selected': itReqType === typeLabel }"
              :style="{ '--p-i': idx }"
              @click="itReqType = typeLabel"
            >
              {{ typeLabel }}
            </button>
          </div>
          <div class="login-big-input-wrap max-w-[420px] mt-2.5">
            <input
              v-model="itReqReason"
              type="text"
              class="login-big-input login-reason-input"
              :placeholder="t.itReasonPlaceholder"
              @keydown.enter.prevent="handleItPurposeNext"
            />
          </div>
        </div>
        <div class="login-onboard-footer">
          <button
            type="button"
            class="login-pill-btn"
            :disabled="!itReqType || !itReqReason.trim()"
            @click="handleItPurposeNext"
          >
            {{ t.btnContinue }}
          </button>
        </div>
      </section>

      <!-- ====================================================================
           IT REQUEST FLOW STEP 3 / 4: REQUESTED BRANDS (MULTI-SELECT)
           ==================================================================== -->
      <section
        v-else-if="currentStep === 'it_req_brands'"
        class="login-onboard-stage"
        :class="{ 'login-step-leaving': stepLeaving, 'login-step-entering': stepEntering }"
        aria-label="IT Request step 3"
      >
        <div aria-hidden="true" class="h-4 shrink-0" />
        <div class="login-onboard-center">
          <div class="text-center">
            <h2 class="login-onboard-title">
              <strong>{{ t.itBrandsStrong }}</strong><span>{{ t.itBrandsSpan }}</span>
            </h2>
            <p class="login-subtitle max-w-[400px] mx-auto mt-2">
              {{ t.itBrandsSub }}
            </p>
          </div>
          <div class="login-choice-grid mt-1.5" role="group" aria-label="Requested brands">
            <button
              v-for="(brand, idx) in itBrandChoices"
              :key="brand"
              type="button"
              role="checkbox"
              :aria-checked="itReqBrands.includes(brand)"
              class="login-choice-pill is-cascading"
              :class="{ 'is-selected': itReqBrands.includes(brand) }"
              :style="{ '--p-i': idx }"
              @click="toggleItBrand(brand)"
            >
              {{ brand }}
            </button>
          </div>
          <p v-if="onboardingError" class="login-error-text text-center" role="alert">
            {{ onboardingError }}
          </p>
        </div>
        <div class="login-onboard-footer">
          <button
            type="button"
            class="login-pill-btn"
            :disabled="isLoading || itReqBrands.length === 0"
            @click="handleItSubmit"
          >
            <span v-if="isLoading" class="login-spinner" />
            <span v-else>{{ t.itSubmitBtn }}</span>
          </button>
        </div>
      </section>

      <!-- ====================================================================
           IT REQUEST FLOW STEP 4 / 4: TICKET CONFIRMATION
           ==================================================================== -->
      <section
        v-else-if="currentStep === 'it_req_submitted'"
        class="login-card login-otp-card"
        :class="{ 'login-step-leaving': stepLeaving, 'login-step-entering': stepEntering }"
        aria-label="IT request submitted"
      >
        <ShieldCheck class="login-otp-head-ico" />
        <div class="flex flex-col gap-2">
          <h2 class="login-title login-success-title">{{ t.itDoneTitle }}</h2>
          <p class="login-subtitle px-1.5">
            {{ t.itDoneSubA }}<strong>#IT-REQ-{{ itTicketCode }}</strong>{{ t.itDoneSubB }}<strong>{{ cleanEmailPreview }}</strong>{{ t.itDoneSubC }}
          </p>
        </div>
        <div class="w-full flex flex-col items-center gap-3 mt-2">
          <a
            :href="whatsappUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="login-primary-btn"
          >
            <span>{{ t.contactSuperadmin }}</span>
          </a>
          <button
            type="button"
            class="login-text-btn"
            @click="resetToLogin"
          >
            {{ t.itDoneBtn }}
          </button>
        </div>
      </section>
    </main>

    <!-- Footer -->
    <footer class="login-footer" data-name="Footer">
      <span class="login-footer-brand">&copy; 2026 THE 707 COMPANY</span>
    </footer>

    <!-- ====================================================================
         FIRST-VISIT INTERNAL WORKSPACE NOTICE MODAL (Gemini/Apple Accordion)
         ==================================================================== -->
    <div
      class="gate-modal-overlay"
      :class="{ 'is-open': showInternalNotice }"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notice-title"
      :aria-hidden="!showInternalNotice"
    >
      <div class="gate-modal-card">
        <img
          :src="FIGMA_ASSETS.logoDesignStudio"
          alt="707 Design Studio"
          class="gate-modal-mark"
        />
        <h2 id="notice-title" class="gate-modal-title">{{ t.noticeTitle }}</h2>
        <p class="gate-modal-sub">{{ t.noticeSub }}</p>

        <div class="gate-accordion-list">
          <div class="gate-accordion-item" :class="{ 'is-expanded': noticeAcc1 }">
            <button
              type="button"
              class="gate-accordion-btn"
              :aria-expanded="noticeAcc1"
              @click="noticeAcc1 = !noticeAcc1"
            >
              <ChevronRight class="gate-accordion-chevron" />
              <span>{{ t.noticeAcc1Title }}</span>
            </button>
            <div class="gate-accordion-body">{{ t.noticeAcc1Body }}</div>
          </div>

          <div class="gate-accordion-item" :class="{ 'is-expanded': noticeAcc2 }">
            <button
              type="button"
              class="gate-accordion-btn"
              :aria-expanded="noticeAcc2"
              @click="noticeAcc2 = !noticeAcc2"
            >
              <ChevronRight class="gate-accordion-chevron" />
              <span>{{ t.noticeAcc2Title }}</span>
            </button>
            <div class="gate-accordion-body">{{ t.noticeAcc2Body }}</div>
          </div>
        </div>

        <p class="gate-modal-note">{{ t.noticeNote }}</p>

        <div class="gate-modal-actions w-full">
          <button
            type="button"
            class="login-primary-btn"
            @click="acceptInternalNotice"
          >
            {{ t.noticeAccept }}
          </button>
        </div>
      </div>
    </div>

    <!-- ====================================================================
         NON-@SOSCO.ID WORKSPACE EMAIL REQUIRED MODAL
         ==================================================================== -->
    <div
      class="gate-modal-overlay"
      :class="{ 'is-open': showOrgEmailModal }"
      role="dialog"
      aria-modal="true"
      aria-labelledby="org-modal-title"
      :aria-hidden="!showOrgEmailModal"
      @click.self="closeOrgEmailModal"
    >
      <div class="gate-modal-card">
        <ShieldAlert class="login-otp-head-ico mb-1" />
        <h2 id="org-modal-title" class="gate-modal-title">{{ t.orgModalTitle }}</h2>
        <p class="gate-modal-sub max-w-[340px]">
          <template v-if="lang === 'id'">
            <strong>{{ cleanEmailPreview }}</strong> bukan email kantor <strong>@707.co</strong>. Masuk dengan email kantor kamu, atau minta tim IT membuatkan akun secara manual.
          </template>
          <template v-else>
            <strong>{{ cleanEmailPreview }}</strong> isn't a <strong>@707.co</strong> work email. Sign in with your work email, or request access from IT.
          </template>
        </p>

        <div class="gate-modal-actions flex-col w-full gap-2.5 mt-2">
          <button
            type="button"
            class="login-primary-btn"
            @click="closeOrgEmailModal"
          >
            {{ t.orgTryAgain }}
          </button>
          <button
            type="button"
            class="login-text-btn py-1.5"
            @click="startManualItRequest"
          >
            {{ t.orgGateLink }}
          </button>
        </div>
      </div>
    </div>

    <!-- ====================================================================
         FORGOT PASSWORD / ADMIN RESET MODAL
         ==================================================================== -->
    <div
      class="gate-modal-overlay"
      :class="{ 'is-open': showForgotModal }"
      role="dialog"
      aria-modal="true"
      aria-labelledby="forgot-modal-title"
      :aria-hidden="!showForgotModal"
      @click.self="closeForgotModal"
    >
      <div class="gate-modal-card">
        <KeyRound class="login-otp-head-ico mb-1" />
        <h2 id="forgot-modal-title" class="gate-modal-title">{{ t.forgotTitle }}</h2>
        <p class="gate-modal-sub max-w-[356px]">
          <template v-if="lang === 'id'">
            Kata sandi 707 Design Studio direset oleh Superadmin atau tim IT untuk menjaga keamanan workspace brand. Hubungi Admin dengan email <strong>{{ cleanEmailPreview }}</strong> untuk mendapatkan kata sandi baru.
          </template>
          <template v-else>
            Passwords for 707 Design Studio are reset by Superadmin or IT to keep brand workspaces secure. Contact Admin with <strong>{{ cleanEmailPreview }}</strong> to receive a new password.
          </template>
        </p>

        <div class="gate-modal-actions flex-col w-full gap-2.5 mt-2">
          <a
            :href="forgotWhatsappUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="login-primary-btn"
          >
            <span>{{ t.forgotWhatsAppBtn }}</span>
          </a>
          <button
            type="button"
            class="login-pill-btn w-full justify-center"
            @click="copyForgotRequest"
          >
            <Check v-if="forgotCopied" class="w-3.5 h-3.5 text-[#0D72CB]" />
            <Copy v-else class="w-3.5 h-3.5 opacity-75" />
            <span>{{ forgotCopied ? t.forgotCopiedBtn : t.forgotCopyBtn }}</span>
          </button>
          <button
            type="button"
            class="login-text-btn py-1.5"
            @click="closeForgotModal"
          >
            {{ t.forgotBackBtn }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { Eye, EyeOff, Mail, ShieldCheck, ShieldAlert, ChevronRight, KeyRound, Copy, Check } from 'lucide-vue-next';
import StudioIntroSplash from '../components/common/StudioIntroSplash.vue';
import { useAuthStore } from '../stores/authStore.ts';
import { useBrandStore } from '../stores/brandStore.ts';
import { useEditorStore } from '../stores/editorStore.ts';
import { useLocaleStore } from '../stores/localeStore.ts';
import { FIGMA_ASSETS } from '../constants/figmaAssets.ts';

type Lang = 'en' | 'id';
type FlowStep =
  | 'email'
  | 'password'
  | 'gate'
  | 'onboarding_name'
  | 'onboarding_password'
  | 'onboarding_brand'
  | 'onboarding_success'
  | 'it_req_identity'
  | 'it_req_purpose'
  | 'it_req_brands'
  | 'it_req_submitted';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const brandStore = useBrandStore();
const editorStore = useEditorStore();
const localeStore = useLocaleStore();

// Default Dark Mode on Login (matches 00-login/HANDOFF.md + opening animation), supports ?theme=light
const isDark = ref(true);

// Bilingual EN / ID synced with shared localeStore (the707_lang)
const lang = computed(() => localeStore.lang);

function detectInitialLang(): Lang {
  const q = String(route.query.lang || '').toLowerCase();
  if (q === 'id' || q === 'en') return q;
  return localeStore.lang;
}

function setLang(next: Lang) {
  localeStore.setLang(next);
}

const COPY = {
  en: {
    emailTitle: "Let's get you inside.",
    emailSub: 'Use your @707.co work email.',
    passTitle: 'Welcome back.',
    passSub: 'Enter your password to continue.',
    labelEmail: 'Your email *',
    btnContinue: 'Continue',
    labelPass: 'Password *',
    forgotPass: 'Forgot password?',
    btnSignIn: 'Sign In',
    diffEmail: 'Use a different email',
    terms: 'By continuing, you agree to our Terms of Service and Privacy Policy.',
    onboardNameLabel: 'First, what should we call you?',
    onboardNamePlaceholder: 'Your name',
    enterHint: 'Press Enter ↵',
    onboardPassLabel: 'Create a password',
    brandTitleStrong: 'Which brand ',
    brandTitleSpan: 'do you work for?',
    brandSub: "We'll connect your account to the brands you work with. Pick one or more.",
    successTitle: 'Check your email.',
    successSubPrefix: 'Enter the 6-digit code sent to ',
    otpVerifyBtn: 'Verify & Continue',
    otpHint: 'Check your inbox (or spam folder) for the 6-digit code.',
    otpErrIncomplete: 'Please enter all 6 digits.',
    otpResentToast: 'New 6-digit code sent.',
    orgModalTitle: 'Use your work email.',
    orgTryAgain: 'Use Work Email',
    orgGateLink: 'No @707.co email? Request access →',
    returnSignIn: 'Use a different email',
    errEmptyField: 'Please fill out this field.',
    errInvalidEmail: 'Please enter a valid email address.',
    errWrongPass: 'Incorrect password. Please try again.',
    errEmptyName: 'Please tell us your name.',
    errEmptyPass: 'Please enter a password.',
    errShortPass: 'Password must be at least 4 characters.',
    toastForgot: 'Contact IT or your team lead to reset your password.',
    itIdStrong: 'Who is this ',
    itIdSpan: 'account for?',
    itIdSubPrefix: 'Login details will be sent to ',
    itNamePlaceholder: 'Full name',
    itPurposeStrong: 'What is your ',
    itPurposeSpan: 'role?',
    itPurposeSub: 'Select how you work with 707 and add a short note.',
    itReasonPlaceholder: 'Short note (e.g. Q4 event drop)',
    itBrandsStrong: 'Which brands ',
    itBrandsSpan: 'do you need?',
    itBrandsSub: 'Pick one or more brands for admin review.',
    itSubmitBtn: 'Send Request',
    itDoneTitle: 'Request sent.',
    itDoneSubA: 'Request ',
    itDoneSubB: ' has been sent for ',
    itDoneSubC: '. IT will set up your account and email your login details.',
    itDoneBtn: 'Return to Sign In',
    contactSuperadmin: 'Contact Admin',
    noticeTitle: 'Internal Access Notice',
    noticeSub: '707 Design Studio is for The 707 Company team and authorized brand partners.',
    noticeAcc1Title: 'Internal use only',
    noticeAcc1Body: 'For The 707 Company team and authorized brand partners only. Please do not share internal links, guest lists, or logins outside the team.',
    noticeAcc2Title: 'All event data stays internal',
    noticeAcc2Body: 'Campaign designs, guest lists, and check-in records are kept securely inside The 707 Company systems.',
    noticeNote: 'Always double-check spot limits and public links before publishing a campaign.',
    noticeAccept: 'I understand, continue',
    signedOutPill: 'You’ve been signed out.',
    forgotTitle: 'Reset your password',
    forgotWhatsAppBtn: 'Message Admin on WhatsApp',
    forgotCopyBtn: 'Copy Request Message',
    forgotCopiedBtn: 'Request Copied',
    forgotBackBtn: 'Back to Sign In'
  },
  id: {
    emailTitle: 'Masuk ke Studio.',
    emailSub: 'Gunakan email kantor @707.co kamu.',
    passTitle: 'Selamat datang kembali.',
    passSub: 'Masukkan kata sandi kamu untuk lanjut.',
    labelEmail: 'Email kamu *',
    btnContinue: 'Lanjutkan',
    labelPass: 'Kata sandi *',
    forgotPass: 'Lupa kata sandi?',
    btnSignIn: 'Masuk',
    diffEmail: 'Gunakan email lain',
    terms: 'Dengan melanjutkan, kamu menyetujui Ketentuan Layanan dan Kebijakan Privasi kami.',
    onboardNameLabel: 'Pertama, siapa nama kamu?',
    onboardNamePlaceholder: 'Nama kamu',
    enterHint: 'Tekan Enter ↵',
    onboardPassLabel: 'Buat kata sandi',
    brandTitleStrong: 'Untuk brand mana ',
    brandTitleSpan: 'kamu bekerja?',
    brandSub: 'Akun kamu akan terhubung ke brand yang dipilih. Boleh pilih lebih dari satu.',
    successTitle: 'Cek email kamu.',
    successSubPrefix: 'Masukkan kode 6 digit yang dikirim ke ',
    otpVerifyBtn: 'Verifikasi & Masuk',
    otpHint: 'Cek inbox (atau folder spam) untuk kode 6 digit.',
    otpErrIncomplete: 'Masukkan lengkap 6 digit kode.',
    otpResentToast: 'Kode verifikasi 6 digit baru telah dikirim.',
    orgModalTitle: 'Gunakan email kantor kamu.',
    orgTryAgain: 'Pakai Email Kantor',
    orgGateLink: 'Belum punya email @707.co? Ajukan akses →',
    returnSignIn: 'Gunakan email lain',
    errEmptyField: 'Harap isi kolom ini.',
    errInvalidEmail: 'Masukkan alamat email yang valid.',
    errWrongPass: 'Kata sandi salah. Silakan coba lagi.',
    errEmptyName: 'Harap masukkan nama kamu.',
    errEmptyPass: 'Harap masukkan kata sandi.',
    errShortPass: 'Kata sandi minimal 4 karakter.',
    toastForgot: 'Hubungi admin IT atau pimpinan tim untuk reset kata sandi.',
    itIdStrong: 'Akun ini dibuat ',
    itIdSpan: 'untuk siapa?',
    itIdSubPrefix: 'Detail login akan dikirim ke ',
    itNamePlaceholder: 'Nama lengkap',
    itPurposeStrong: 'Apa ',
    itPurposeSpan: 'peran kamu?',
    itPurposeSub: 'Pilih peran kamu bersama 707 dan tulis alasan singkat.',
    itReasonPlaceholder: 'Catatan singkat (mis. event Q4)',
    itBrandsStrong: 'Brand mana ',
    itBrandsSpan: 'yang kamu butuhkan?',
    itBrandsSub: 'Pilih satu atau lebih brand untuk ditinjau admin.',
    itSubmitBtn: 'Kirim Permintaan',
    itDoneTitle: 'Permintaan terkirim.',
    itDoneSubA: 'Permintaan ',
    itDoneSubB: ' sudah dicatat untuk ',
    itDoneSubC: '. Tim IT akan membuatkan akun dan mengirim detail login lewat email.',
    itDoneBtn: 'Kembali ke Halaman Masuk',
    contactSuperadmin: 'Hubungi Admin',
    noticeTitle: 'Info Akses Internal',
    noticeSub: '707 Design Studio khusus untuk tim The 707 Company dan partner brand resmi.',
    noticeAcc1Title: 'Khusus penggunaan internal',
    noticeAcc1Body: 'Khusus untuk tim The 707 Company dan partner brand resmi. Jangan bagikan link internal, daftar tamu, atau akun ke pihak luar.',
    noticeAcc2Title: 'Semua data acara dijaga secara internal',
    noticeAcc2Body: 'Desain kampanye, daftar tamu, dan data check-in disimpan dengan aman di sistem internal The 707 Company.',
    noticeNote: 'Selalu cek ulang batas kuota dan link publik sebelum menayangkan kampanye.',
    noticeAccept: 'Saya mengerti, lanjutkan',
    signedOutPill: 'Kamu sudah keluar.',
    forgotTitle: 'Reset kata sandi',
    forgotWhatsAppBtn: 'Hubungi Admin via WhatsApp',
    forgotCopyBtn: 'Salin Pesan Permintaan',
    forgotCopiedBtn: 'Pesan Tersalin',
    forgotBackBtn: 'Kembali ke Halaman Masuk'
  }
} as const;

const t = computed(() => COPY[lang.value]);

// 10 Dec 2026: Workspace primary domain is now 707.co; sosco.id stays as an alias of the same mailboxes.
const ORG_WORKSPACE_DOMAINS = new Set(['707.co', 'sosco.id', '707-demo.example']);
const IT_ACCESS_TYPES = [
  'Agency Partner',
  'Freelance Designer',
  'Brand PIC',
  'Event Vendor'
];

// Flow state
const currentStep = ref<FlowStep>('email');
const stepLeaving = ref(false);
const stepEntering = ref(false);

const PROGRESS_STEP_MAP: Partial<Record<FlowStep, { index: number; total: number }>> = {
  onboarding_name: { index: 1, total: 3 },
  onboarding_password: { index: 2, total: 3 },
  onboarding_brand: { index: 3, total: 3 },
  it_req_identity: { index: 1, total: 4 },
  it_req_purpose: { index: 2, total: 4 },
  it_req_brands: { index: 3, total: 4 },
  it_req_submitted: { index: 4, total: 4 }
};

const showProgressHeader = computed(() => Boolean(PROGRESS_STEP_MAP[currentStep.value]));
const currentProgressIndex = computed(() => PROGRESS_STEP_MAP[currentStep.value]?.index || 1);
const totalProgressSteps = computed(() => PROGRESS_STEP_MAP[currentStep.value]?.total || 3);

// Bottom-edge ambient blue pulse
const ambientActive = ref(false);
let ambientFadeTimer: ReturnType<typeof setTimeout> | null = null;
const activeTimers: ReturnType<typeof setTimeout>[] = [];

function scheduleTimer(fn: () => void, ms: number) {
  const id = setTimeout(fn, ms);
  activeTimers.push(id);
  return id;
}

function pulseAmbience(holdMs = 520) {
  if (ambientFadeTimer) clearTimeout(ambientFadeTimer);
  ambientActive.value = true;
  ambientFadeTimer = setTimeout(() => {
    ambientActive.value = false;
    ambientFadeTimer = null;
  }, holdMs);
}

function transitionToStep(nextStep: FlowStep, delayMs = 300) {
  stepLeaving.value = true;
  pulseAmbience(delayMs + 420);
  scheduleTimer(async () => {
    stepLeaving.value = false;
    currentStep.value = nextStep;
    errorMessage.value = '';
    onboardingError.value = '';
    otpError.value = '';
    stepEntering.value = false;
    await nextTick();
    stepEntering.value = true;
    focusStepInput(nextStep);
  }, delayMs);
}

function focusStepInput(step: FlowStep) {
  if (step === 'email') emailInput.value?.focus();
  if (step === 'password') passwordInput.value?.focus();
  if (step === 'gate') gateCodeInput.value?.focus();
  if (step === 'onboarding_name') nameInput.value?.focus();
  if (step === 'onboarding_password') passwordStepInput.value?.focus();
  if (step === 'it_req_identity') itNameInput.value?.focus();
  if (step === 'onboarding_success') otpInputRefs.value[0]?.focus();
}

// Form fields
const email = ref('');
const password = ref('');
const showPassword = ref(false);
const gateCode = ref('');
const showGateCode = ref(true);
const errorMessage = ref('');
const isLoading = ref(false);

const onboardingName = ref('');
const onboardingPassword = ref('');
const showOnboardingPassword = ref(false);
const selectedBrands = ref<string[]>([]);
const onboardingError = ref('');

// OTP fields
const otpDigits = ref<string[]>(['', '', '', '', '', '']);
const otpInputRefs = ref<Array<HTMLInputElement | null>>([null, null, null, null, null, null]);
const otpError = ref('');
const otpCooldown = ref(0);
const isResendingOtp = ref(false);
let otpTimer: ReturnType<typeof setInterval> | null = null;
const otpCode = computed(() => otpDigits.value.join('').trim());

function setOtpInputRef(el: HTMLInputElement | null, idx: number) {
  otpInputRefs.value[idx] = el;
}

// Non-@sosco.id Gate & Manual IT Request fields
const showOrgEmailModal = ref(false);
const itReqName = ref('');
const itReqType = ref('');
const itReqReason = ref('');
const itReqBrands = ref<string[]>([]);
const itTicketCode = ref('104');

// First-visit Internal Notice & Forgot Password modals + floating status pill
const showInternalNotice = ref(false);
const noticeAcc1 = ref(true);
const noticeAcc2 = ref(false);
const showForgotModal = ref(false);
const forgotCopied = ref(false);
const statusBannerMessage = ref('');
let statusBannerTimer: ReturnType<typeof setTimeout> | null = null;

function showStatusBanner(msg: string, durationMs = 5500) {
  if (statusBannerTimer) clearTimeout(statusBannerTimer);
  statusBannerMessage.value = msg;
  statusBannerTimer = setTimeout(() => {
    statusBannerMessage.value = '';
    statusBannerTimer = null;
  }, durationMs);
}

function clearStatusBanner() {
  if (statusBannerTimer) {
    clearTimeout(statusBannerTimer);
    statusBannerTimer = null;
  }
  statusBannerMessage.value = '';
}

// Dynamic brands synced from Superadmin Governance directory (/api/brands)
const liveBrandNames = computed(() => {
  if (brandStore.brands && brandStore.brands.length > 0) {
    return brandStore.brands.map(b => b.name);
  }
  return ['atmos Indonesia', 'Fred Perry', 'Stanley Indonesia', 'ORP / On Tennis'];
});

const itBrandChoices = computed(() => [...liveBrandNames.value, 'All Brands (Group)']);

const cleanEmailPreview = computed(() => (email.value.trim() || 'member@707.co').toLowerCase());

// Refs
const emailInput = ref<HTMLInputElement | null>(null);
const passwordInput = ref<HTMLInputElement | null>(null);
const gateCodeInput = ref<HTMLInputElement | null>(null);
const nameInput = ref<HTMLInputElement | null>(null);
const passwordStepInput = ref<HTMLInputElement | null>(null);
const itNameInput = ref<HTMLInputElement | null>(null);

// =========================================================================
// CINEMATIC OPENING ANIMATION STATE (707 Design Studio Creative Morph)
// =========================================================================
const showIntroOverlay = ref(false);
const introCardReveal = ref(false);

function maybeOpenInternalNotice() {
  let seen = false;
  try { seen = localStorage.getItem('707_studio_internal_notice_seen') === '1'; } catch { /* ignore */ }
  if (!seen || route.query.notice === '1') {
    showInternalNotice.value = true;
  } else {
    nextTick(() => emailInput.value?.focus());
  }
}

function acceptInternalNotice() {
  showInternalNotice.value = false;
  try { localStorage.setItem('707_studio_internal_notice_seen', '1'); } catch { /* ignore */ }
  nextTick(() => emailInput.value?.focus());
}

function runIntroSequence() {
  showIntroOverlay.value = true;
  introCardReveal.value = false;
}

function handleIntroReveal() {
  introCardReveal.value = true;
  pulseAmbience(760);
}

function handleIntroDone() {
  showIntroOverlay.value = false;
  introCardReveal.value = false;
  try {
    localStorage.setItem('707_studio_2_0_launch_seen', '1');
  } catch {
    // ignore
  }
  maybeOpenInternalNotice();
}

// Discreet developer shortcuts to jump to /dev without public UI
let logoClickCount = 0;
let logoClickTimer: ReturnType<typeof setTimeout> | null = null;

function handleLogoClick() {
  logoClickCount++;
  if (logoClickTimer) clearTimeout(logoClickTimer);
  if (logoClickCount >= 3) {
    logoClickCount = 0;
    router.push('/dev');
    return;
  }
  logoClickTimer = setTimeout(() => {
    logoClickCount = 0;
  }, 1000);
  if (currentStep.value !== 'email') resetToLogin();
}

function handleKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
    e.preventDefault();
    router.push('/dev');
  } else if (e.key === 'Escape' && showForgotModal.value) {
    closeForgotModal();
  } else if (e.key === 'Escape' && showOrgEmailModal.value) {
    closeOrgEmailModal();
  }
}

onMounted(() => {
  setLang(detectInitialLang());
  if (route.query.theme === 'light') {
    isDark.value = false;
  }

  window.addEventListener('keydown', handleKeydown);
  brandStore.loadBrands();

  // Optional step jump query for QA & direct Door Scanner mode (?mode=gate)
  const isGateModeQuery = route.query.mode === 'gate' || route.query.gate === '1';
  const qStep = String(route.query.step || '') as FlowStep;
  const allowedSteps = new Set<FlowStep>([
    'email', 'password', 'gate', 'onboarding_name', 'onboarding_password',
    'onboarding_brand', 'onboarding_success'
  ]);
  if (isGateModeQuery) {
    currentStep.value = 'gate';
    nextTick(() => gateCodeInput.value?.focus());
  } else if (allowedSteps.has(qStep)) {
    currentStep.value = qStep;
    if (qStep === 'onboarding_success') resetAndFocusOtp();
    if (qStep === 'gate') nextTick(() => gateCodeInput.value?.focus());
  }

  // Opening Animation: only if the user has never seen the 2.0 intro yet (skipped on ?from=signout, ?mode=gate, or reduced motion; replayable via ?intro=1)
  const prefersReduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const fromSignOut = route.query.from === 'signout';
  if (fromSignOut) {
    showStatusBanner(t.value.signedOutPill);
    const { from: _omit, ...restQuery } = route.query;
    router.replace({ path: '/login', query: restQuery });
  }
  const forceIntro = route.query.intro === '1';
  let introAlreadySeen = false;
  try {
    introAlreadySeen =
      sessionStorage.getItem('707_studio_intro_played') === '1' ||
      localStorage.getItem('707_studio_2_0_launch_seen') === '1';
  } catch { /* ignore */ }

  if (!prefersReduced && !fromSignOut && !isGateModeQuery && currentStep.value !== 'gate' && (forceIntro || !introAlreadySeen)) {
    try {
      sessionStorage.setItem('707_studio_intro_played', '1');
      localStorage.setItem('707_studio_2_0_launch_seen', '1');
    } catch { /* ignore */ }
    runIntroSequence();
  } else {
    pulseAmbience(680);
    if (!isGateModeQuery && currentStep.value !== 'gate') {
      maybeOpenInternalNotice();
    }
  }
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  if (logoClickTimer) clearTimeout(logoClickTimer);
  if (ambientFadeTimer) clearTimeout(ambientFadeTimer);
  if (statusBannerTimer) clearTimeout(statusBannerTimer);
  if (otpTimer) clearInterval(otpTimer);
  activeTimers.forEach(clearTimeout);
});

// =========================================================================
// AUTH & ONBOARDING HANDLERS (Wired to Real Backend authStore)
// =========================================================================
function isOrgWorkspaceEmail(val: string): boolean {
  const parts = val.split('@');
  if (parts.length !== 2) return false;
  return ORG_WORKSPACE_DOMAINS.has(parts[1]);
}

function handleForgotPin() {
  forgotCopied.value = false;
  showForgotModal.value = true;
}

function closeForgotModal() {
  showForgotModal.value = false;
  nextTick(() => {
    passwordInput.value?.focus();
  });
}

const forgotRequestText = computed(() =>
  lang.value === 'id'
    ? `Halo Superadmin, saya lupa kata sandi 707 Design Studio untuk akun ${cleanEmailPreview.value}. Mohon bantuannya untuk reset kata sandi.`
    : `Hi Superadmin, I forgot my 707 Design Studio password for ${cleanEmailPreview.value}. Could you please help reset it?`
);

const forgotWhatsappUrl = computed(() =>
  `https://wa.me/6281277208270?text=${encodeURIComponent(forgotRequestText.value)}`
);

async function copyForgotRequest() {
  try {
    await navigator.clipboard.writeText(forgotRequestText.value);
    forgotCopied.value = true;
    showStatusBanner(t.value.forgotCopiedBtn, 3200);
    scheduleTimer(() => {
      forgotCopied.value = false;
    }, 2400);
  } catch {
    showStatusBanner(t.value.toastForgot, 4500);
  }
}

function resetToLogin() {
  showOrgEmailModal.value = false;
  transitionToStep('email', 220);
}

function closeOrgEmailModal() {
  showOrgEmailModal.value = false;
  nextTick(() => {
    emailInput.value?.focus();
    emailInput.value?.select();
  });
}

function startManualItRequest() {
  showOrgEmailModal.value = false;
  errorMessage.value = '';
  itReqName.value = '';
  itReqType.value = '';
  itReqReason.value = '';
  itReqBrands.value = [];
  transitionToStep('it_req_identity', 240);
}

// Step 1: Verify Email
async function handleEmailSubmit() {
  errorMessage.value = '';
  const rawInput = email.value.trim();
  const cleanEmail = rawInput.toLowerCase();

  if (!cleanEmail) {
    errorMessage.value = t.value.errEmptyField;
    emailInput.value?.focus();
    return;
  }

  const isAdminAlias =
    cleanEmail === 'admin' ||
    cleanEmail === 'superadmin' ||
    cleanEmail === 'admin@707designstudio.internal';

  if (isAdminAlias) {
    transitionToStep('password', 260);
    return;
  }

  // Support Door Scanner staff even if they type their Staff Username OR paste their Access Code here!
  if (!cleanEmail.includes('@')) {
    isLoading.value = true;
    try {
      const checkRes = await authStore.checkEmail(cleanEmail);
      if (checkRes.exists) {
        transitionToStep('password', 260);
        return;
      }
      if (/^[A-Za-z0-9]{8,20}$/.test(rawInput)) {
        const gateRes = await authStore.signInWithGateCode(rawInput);
        if (gateRes.success) {
          editorStore.showToast(`Door Scanner ready · ${authStore.currentUser?.deviceLabel || authStore.currentUser?.name || 'Gate'}`);
          router.replace('/scanner');
          return;
        }
      }
      errorMessage.value = t.value.errInvalidEmail;
      emailInput.value?.focus();
    } catch (err: any) {
      errorMessage.value = err?.message || 'Verification failed. Please try again.';
    } finally {
      isLoading.value = false;
    }
    return;
  }

  isLoading.value = true;
  try {
    const res = await authStore.checkEmail(cleanEmail);
    if (res.exists && res.status === 'pending' && res.emailVerified === false && isOrgWorkspaceEmail(cleanEmail)) {
      // Resume unverified @sosco.id registration directly into real 6-digit OTP verification
      const sendRes = await authStore.resendEmailOtp(cleanEmail);
      if (!sendRes.success && !sendRes.retryAfter) {
        errorMessage.value = sendRes.error || 'We could not send your verification code. Please try again.';
        return;
      }
      onboardingName.value = res.name || onboardingName.value;
      transitionToStep('onboarding_success', 280);
      scheduleTimer(() => resetAndFocusOtp(sendRes.retryAfter || 30), 320);
    } else if (res.exists) {
      transitionToStep('password', 280);
    } else if (isOrgWorkspaceEmail(cleanEmail)) {
      transitionToStep('onboarding_name', 280);
    } else {
      errorMessage.value = '';
      showOrgEmailModal.value = true;
    }
  } catch (err: any) {
    errorMessage.value = err?.message || 'Verification failed. Please try again.';
  } finally {
    isLoading.value = false;
  }
}

// Gate Scanner: Single-Field Access Code Sign-In
async function handleGateCodeSubmit() {
  errorMessage.value = '';
  const cleanCode = gateCode.value.trim();
  if (!cleanCode) {
    errorMessage.value = lang.value === 'id' ? 'Masukkan Kode Akses scanner.' : 'Please enter the scanner Access Code.';
    gateCodeInput.value?.focus();
    return;
  }

  isLoading.value = true;
  try {
    const res = await authStore.signInWithGateCode(cleanCode);
    if (res.success) {
      editorStore.showToast(`Door Scanner ready · ${authStore.currentUser?.deviceLabel || authStore.currentUser?.name || 'Gate'}`);
      router.replace('/scanner');
    } else {
      errorMessage.value = res.error || (lang.value === 'id' ? 'Kode Akses tidak valid.' : 'Invalid scanner Access Code.');
      gateCodeInput.value?.focus();
    }
  } catch (err: any) {
    errorMessage.value = err?.message || 'Sign in failed. Please try again.';
  } finally {
    isLoading.value = false;
  }
}

// Step 2A: Password Sign-In
async function handlePasswordSubmit() {
  errorMessage.value = '';
  if (!password.value) {
    errorMessage.value = t.value.errEmptyField;
    passwordInput.value?.focus();
    return;
  }

  isLoading.value = true;
  try {
    const res = await authStore.signIn(email.value.trim().toLowerCase(), password.value);
    if (res.success) {
      if (authStore.currentUser?.role === 'gate') {
        editorStore.showToast(`Door Scanner ready · ${authStore.currentUser?.deviceLabel || authStore.currentUser?.name || 'Gate'}`);
        router.replace('/scanner');
        return;
      }
      editorStore.showToast(`Welcome back, ${authStore.currentUser?.name || 'Designer'}`);
      const redirect = route.query.redirect as string;
      const isAdminOnlyRedirect = Boolean(
        redirect &&
        (redirect === '/dev' || redirect.startsWith('/dev/') || redirect === '/settings' || redirect === '/admin')
      );
      if (redirect && redirect !== '/' && !redirect.startsWith('/login') && (!isAdminOnlyRedirect || authStore.isSuperAdmin)) {
        router.push(redirect);
      } else if (authStore.isSuperAdmin) {
        router.push('/dev');
      } else {
        let seen20 = false;
        try { seen20 = localStorage.getItem('707_seen_whats_new_2_0') === 'true'; } catch { /* ignore */ }
        try { localStorage.setItem('707_studio_2_0_launch_seen', '1'); } catch { /* ignore */ }
        router.push(seen20 ? '/' : { path: '/', query: { whatsnew: '1' } });
      }
    } else {
      errorMessage.value = res.error || t.value.errWrongPass;
      passwordInput.value?.focus();
    }
  } catch (err: any) {
    errorMessage.value = err?.message || 'Sign in failed. Please try again.';
  } finally {
    isLoading.value = false;
  }
}

// Onboarding 1/4: Name
function handleOnboardingNameSubmit() {
  onboardingError.value = '';
  if (!onboardingName.value.trim()) {
    onboardingError.value = t.value.errEmptyName;
    nameInput.value?.focus();
    return;
  }
  transitionToStep('onboarding_password');
}

// Onboarding 2/3: Password
function handleOnboardingPasswordSubmit() {
  onboardingError.value = '';
  if (!onboardingPassword.value.trim()) {
    onboardingError.value = t.value.errEmptyPass;
    passwordStepInput.value?.focus();
    return;
  }
  if (onboardingPassword.value.length < 4) {
    onboardingError.value = t.value.errShortPass;
    passwordStepInput.value?.focus();
    return;
  }
  transitionToStep('onboarding_brand');
}

// Onboarding 3/3: Brands (Multi-select)
function toggleBrandSelection(brand: string) {
  const idx = selectedBrands.value.indexOf(brand);
  if (idx >= 0) selectedBrands.value.splice(idx, 1);
  else selectedBrands.value.push(brand);
  onboardingError.value = '';
}

async function handleOnboardingBrandSubmit() {
  if (selectedBrands.value.length === 0) return;
  isLoading.value = true;
  onboardingError.value = '';
  try {
    const result = await authStore.registerRequest({
      email: email.value.trim().toLowerCase(),
      name: onboardingName.value.trim(),
      password: onboardingPassword.value.trim(),
      role: 'editor',
      brand: selectedBrands.value.join(', ')
    });
    if (!result.success) {
      onboardingError.value = result.error || 'We could not submit your workspace setup. Please try again.';
      return;
    }
    transitionToStep('onboarding_success', 320);
    scheduleTimer(() => resetAndFocusOtp(), 360);
  } catch (err: any) {
    onboardingError.value = err?.message || 'We could not submit your workspace setup. Please try again.';
  } finally {
    isLoading.value = false;
  }
}

// OTP 6-Digit Verification
function startOtpResendTimer(seconds = 30) {
  if (otpTimer) clearInterval(otpTimer);
  otpCooldown.value = Math.max(1, Math.round(seconds));
  otpTimer = setInterval(() => {
    otpCooldown.value = Math.max(0, otpCooldown.value - 1);
    if (otpCooldown.value <= 0 && otpTimer) {
      clearInterval(otpTimer);
      otpTimer = null;
    }
  }, 1000);
}

function resetAndFocusOtp(cooldownSeconds = 30) {
  otpDigits.value = ['', '', '', '', '', ''];
  otpError.value = '';
  startOtpResendTimer(cooldownSeconds);
  nextTick(() => otpInputRefs.value[0]?.focus());
}

function handleOtpInput(idx: number, e: Event) {
  otpError.value = '';
  const target = e.target as HTMLInputElement;
  const digits = target.value.replace(/\D/g, '');
  if (digits.length > 1) {
    digits.split('').slice(0, 6).forEach((d, offset) => {
      if (idx + offset < 6) otpDigits.value[idx + offset] = d;
    });
    const nextIdx = Math.min(idx + digits.length, 5);
    otpInputRefs.value[nextIdx]?.focus();
  } else {
    otpDigits.value[idx] = digits;
    if (digits && idx < 5) otpInputRefs.value[idx + 1]?.focus();
  }
}

function handleOtpKeydown(idx: number, e: KeyboardEvent) {
  if (e.key === 'Backspace' && !otpDigits.value[idx] && idx > 0) {
    otpDigits.value[idx - 1] = '';
    otpInputRefs.value[idx - 1]?.focus();
  } else if (e.key === 'Enter' && otpCode.value.length === 6) {
    handleVerifyOtp();
  }
}

function handleOtpPaste(e: ClipboardEvent) {
  const pasted = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
  if (!pasted) return;
  e.preventDefault();
  pasted.split('').forEach((d, i) => {
    if (i < 6) otpDigits.value[i] = d;
  });
  otpInputRefs.value[Math.min(pasted.length, 5)]?.focus();
}

async function handleResendOtp() {
  if (otpCooldown.value > 0 || isResendingOtp.value) return;
  isResendingOtp.value = true;
  otpError.value = '';
  try {
    const res = await authStore.resendEmailOtp(email.value.trim().toLowerCase());
    if (!res.success) {
      otpError.value = res.error || (lang.value === 'id' ? 'Gagal mengirim ulang kode. Coba lagi.' : 'Could not resend code. Please try again.');
      if (res.retryAfter) startOtpResendTimer(res.retryAfter);
      return;
    }
    showStatusBanner(t.value.otpResentToast, 4000);
    resetAndFocusOtp(30);
  } finally {
    isResendingOtp.value = false;
  }
}

async function handleVerifyOtp() {
  if (otpCode.value.length < 6) {
    otpError.value = t.value.otpErrIncomplete;
    return;
  }
  isLoading.value = true;
  otpError.value = '';
  pulseAmbience(700);
  try {
    const cleanEmail = email.value.trim().toLowerCase();
    const verifyRes = await authStore.verifyEmailOtp(cleanEmail, otpCode.value);
    if (!verifyRes.success) {
      otpError.value = verifyRes.error || (lang.value === 'id' ? 'Kode verifikasi salah. Coba lagi.' : 'Incorrect verification code. Please try again.');
      otpDigits.value = ['', '', '', '', '', ''];
      nextTick(() => otpInputRefs.value[0]?.focus());
      return;
    }

    // Verified! Attempt immediate sign-in if already active; otherwise confirm email verified & awaiting Superadmin activation
    if (onboardingPassword.value && verifyRes.status === 'active') {
      const signInRes = await authStore.signIn(cleanEmail, onboardingPassword.value);
      if (signInRes.success) {
        editorStore.showToast(`Welcome to 707 Design Studio, ${onboardingName.value.trim() || 'Designer'}`);
        router.push('/');
        return;
      }
    }

    showStatusBanner(
      lang.value === 'id'
        ? 'Email terverifikasi · Akun Anda menunggu aktivasi Superadmin.'
        : 'Email verified · Your account is queued for Superadmin activation.',
      6500
    );
    resetToLogin();
  } finally {
    isLoading.value = false;
  }
}

// Manual IT Request 4-Step Flow
function handleItIdentityNext() {
  if (!itReqName.value.trim()) return;
  transitionToStep('it_req_purpose');
}

function handleItPurposeNext() {
  if (!itReqType.value || !itReqReason.value.trim()) return;
  transitionToStep('it_req_brands');
}

function toggleItBrand(brand: string) {
  const idx = itReqBrands.value.indexOf(brand);
  if (idx >= 0) itReqBrands.value.splice(idx, 1);
  else itReqBrands.value.push(brand);
  onboardingError.value = '';
}

async function handleItSubmit() {
  if (itReqBrands.value.length === 0) return;
  isLoading.value = true;
  onboardingError.value = '';
  try {
    const result = await authStore.registerRequest({
      email: email.value.trim().toLowerCase(),
      name: itReqName.value.trim(),
      role: `${itReqType.value} (${itReqReason.value.trim()})`,
      brand: itReqBrands.value.join(', '),
      skipOtp: true
    });
    if (!result.success) {
      onboardingError.value = result.error || 'Could not log your IT request. Please try again.';
      return;
    }
    itTicketCode.value = String(100 + Math.floor(Math.random() * 899));
    transitionToStep('it_req_submitted', 360);
  } catch (err: any) {
    onboardingError.value = err?.message || 'Could not log your IT request. Please try again.';
  } finally {
    isLoading.value = false;
  }
}

const whatsappUrl = computed(() => {
  const name = itReqName.value || onboardingName.value;
  const applicantInfo = name ? `(${name} - ${email.value})` : `(${email.value})`;
  const brands = itReqBrands.value.length ? itReqBrands.value.join(', ') : selectedBrands.value.join(', ');
  const brandInfo = brands ? ` for ${brands}` : '';
  const text = encodeURIComponent(`Hi Superadmin, I have submitted my 707 Design Studio workspace request #IT-REQ-${itTicketCode.value} ${applicantInfo}${brandInfo}.`);
  return `https://wa.me/6281277208270?text=${text}`;
});
</script>

<style scoped>
/* =========================================================================
   LOGIN & ONBOARDING GATE — UNIFIED 707 STUDIO v2.5 (Dark Default + Light)
   Strictly class-scoped (.is-dark / .is-light) — zero :global() selectors
   ========================================================================= */
.login-shell {
  --login-bg: #f2f2f2;
  --login-fg: #111111;
  --login-muted: #575757;
  --login-subtle: #6b6b6b;
  --login-border: rgba(17, 17, 17, 0.28);
  --login-border-focus: #000000;
  --login-btn-bg: #111111;
  --login-btn-fg: #ffffff;
  --login-btn-hover: #262626;
  --login-pill-bg: rgba(17, 17, 17, 0.05);
  --login-pill-hover: rgba(17, 17, 17, 0.1);
  --login-pill-border: rgba(17, 17, 17, 0.16);
  --login-progress-track: rgba(17, 17, 17, 0.16);
  --login-progress-fill: #111111;
  --login-error: #be123c;
  --login-badge-bg: rgba(17, 17, 17, 0.06);
  --login-badge-border: rgba(17, 17, 17, 0.14);

  height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background-color: var(--login-bg);
  color: var(--login-fg);
  position: relative;
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.login-shell.is-dark {
  --login-bg: #000000;
  --login-fg: #ffffff;
  --login-muted: rgba(255, 255, 255, 0.68);
  --login-subtle: rgba(255, 255, 255, 0.56);
  --login-border: rgba(255, 255, 255, 0.36);
  --login-border-focus: #ffffff;
  --login-btn-bg: #ffffff;
  --login-btn-fg: #000000;
  --login-btn-hover: #e5e5e5;
  --login-pill-bg: rgba(255, 255, 255, 0.10);
  --login-pill-hover: rgba(255, 255, 255, 0.18);
  --login-pill-border: rgba(255, 255, 255, 0.22);
  --login-progress-track: rgba(255, 255, 255, 0.30);
  --login-progress-fill: #ffffff;
  --login-error: #fda4af;
  --login-badge-bg: rgba(255, 255, 255, 0.10);
  --login-badge-border: rgba(255, 255, 255, 0.20);
}

/* =========================================================================
   BOTTOM-EDGE ARCHITECTURAL BLUE AMBIENCE (Exact 707 AI APP styles.css Port)
   ========================================================================= */
.login-ambient {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  opacity: 0;
  transform: translate3d(0, 12px, 0) scale(0.985);
  transition: opacity 1.4s cubic-bezier(0.22, 1, 0.36, 1), transform 1.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.login-ambient.is-active {
  opacity: 1;
  transform: translate3d(0, 0, 0) scale(1);
  transition: opacity 0.32s cubic-bezier(0.16, 1, 0.3, 1), transform 0.32s cubic-bezier(0.16, 1, 0.3, 1);
}

/* Crisp unblurred LED strip core for login loading state */
.login-ambient::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 120px;
  pointer-events: none;
  background: linear-gradient(
    to top,
    rgba(37, 99, 235, 0.58) 0%,
    rgba(37, 99, 235, 0.26) 18%,
    rgba(59, 130, 246, 0.08) 54%,
    transparent 100%
  );
}

.login-shell.is-dark .login-ambient::after {
  height: 140px;
  background: linear-gradient(
    to top,
    rgba(59, 130, 246, 0.78) 0%,
    rgba(37, 99, 235, 0.36) 20%,
    rgba(29, 78, 216, 0.14) 56%,
    transparent 100%
  );
}

.login-ambient-mist {
  position: absolute;
  inset: 0 -24px -16px -24px;
  filter: blur(36px);
  -webkit-filter: blur(36px);
  transform-origin: 50% 100%;
  will-change: transform, opacity;
}

.login-ambient-blob-a,
.login-ambient-blob-b,
.login-ambient-blob-veil {
  position: absolute;
  pointer-events: none;
}

.login-ambient-blob-veil {
  inset: 0;
  background:
    linear-gradient(
      to top,
      rgba(37, 99, 235, 0.36) 0%,
      rgba(29, 78, 216, 0.16) 8%,
      rgba(6, 33, 68, 0.06) 18%,
      transparent 30%
    ),
    radial-gradient(
      ellipse 130% 26% at 50% 100%,
      rgba(6, 33, 68, 0.34) 0%,
      rgba(6, 33, 68, 0.16) 48%,
      transparent 84%
    );
}

.login-ambient-blob-a {
  left: 0;
  bottom: 0;
  width: 78%;
  height: 24%;
  background: radial-gradient(
    ellipse at 50% 100%,
    rgba(37, 99, 235, 0.54) 0%,
    rgba(21, 62, 117, 0.28) 46%,
    transparent 82%
  );
  animation: loginBlobDriftA 2.4s linear infinite;
}

.login-ambient-blob-b {
  left: 0;
  bottom: 0;
  width: 64%;
  height: 20%;
  background: radial-gradient(
    ellipse at 50% 100%,
    rgba(59, 130, 246, 0.46) 0%,
    rgba(6, 33, 68, 0.22) 50%,
    transparent 84%
  );
  animation: loginBlobDriftB 2.4s linear infinite;
  animation-delay: -1.2s;
}

@keyframes loginBlobDriftA {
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

@keyframes loginBlobDriftB {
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

.login-shell.is-dark .login-ambient-blob-veil {
  background: radial-gradient(
    ellipse 115% 26% at 50% 100%,
    rgba(6, 33, 68, 0.78) 0%,
    rgba(6, 33, 68, 0.38) 44%,
    transparent 88%
  );
}

.login-shell.is-dark .login-ambient-blob-a {
  background: radial-gradient(
    ellipse at center,
    rgba(37, 99, 235, 0.80) 0%,
    rgba(29, 78, 216, 0.48) 36%,
    rgba(6, 33, 68, 0.22) 64%,
    transparent 90%
  );
}

.login-shell.is-dark .login-ambient-blob-b {
  background: radial-gradient(
    ellipse at center,
    rgba(96, 165, 250, 0.64) 0%,
    rgba(37, 99, 235, 0.36) 38%,
    rgba(6, 33, 68, 0.16) 66%,
    transparent 92%
  );
}

/* =========================================================================
   HEADER, LANGUAGE SWITCHER & 4-PART PROGRESS TRACK
   ========================================================================= */
.login-header {
  width: 100%;
  height: 48px;
  padding: 8px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  position: relative;
  z-index: 10;
}

.login-header-center {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.login-header-onboarding {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
}

.login-logo-btn {
  display: inline-flex;
  align-items: center;
  height: 18px;
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  transition: opacity 0.16s ease;
}

.login-logo-btn:hover {
  opacity: 0.78;
}

.login-logo-img {
  height: 18px;
  width: auto;
  object-fit: contain;
  pointer-events: none;
}

.login-shell.is-dark .login-logo-img {
  filter: brightness(0) invert(1);
}

.login-beta-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 6px;
  border-radius: 5px;
  background: var(--login-badge-bg);
  border: 0.5px solid var(--login-badge-border);
  color: var(--login-muted);
  font-size: 10px;
  font-weight: 500;
  line-height: 1;
}

.login-lang-switch {
  position: absolute;
  right: 24px;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: 9999px;
  background: var(--login-pill-bg);
  border: 0.5px solid var(--login-pill-border);
  -webkit-backdrop-filter: blur(16px) saturate(160%);
  backdrop-filter: blur(16px) saturate(160%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
}

.login-lang-btn {
  min-width: 34px;
  height: 26px;
  padding: 0 9px;
  border-radius: 9999px;
  border: none;
  background: transparent;
  color: var(--login-muted);
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.login-lang-btn.is-active {
  background: var(--login-btn-bg);
  color: var(--login-btn-fg);
}

.login-lang-btn:hover:not(.is-active) {
  color: var(--login-fg);
}

.login-progress-track {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  gap: 6px;
  width: 180px;
  pointer-events: none;
}

.login-progress-seg {
  position: relative;
  overflow: hidden;
  flex: 1;
  height: 2px;
  border-radius: 9999px;
  background: var(--login-progress-track);
}

.login-progress-seg::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--login-progress-fill);
  transform-origin: left center;
  transform: scaleX(0);
  transition: transform 0.52s cubic-bezier(0.22, 1, 0.36, 1);
}

.login-progress-seg.is-filled::after {
  transform: scaleX(1);
}

.login-step-counter {
  font-family: "SF Mono", SFMono-Regular, ui-monospace, Menlo, monospace;
  font-size: 12px;
  font-weight: 500;
  color: var(--login-muted);
  font-variant-numeric: tabular-nums;
}

/* =========================================================================
   MAIN STAGE & CARDS (Center-Aligned + 0.75px Active Input + Apple Pill CTAs)
   ========================================================================= */
.login-main {
  flex: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  position: relative;
  z-index: 10;
  overflow-y: auto;
}

.login-card {
  width: 100%;
  max-width: 380px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin: auto 0;
}

.login-otp-card {
  max-width: 420px;
  align-items: center;
  text-align: center;
  gap: 18px;
}

.login-card.is-intro-reveal {
  animation: loginCardSettle 0.95s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes loginCardSettle {
  0% { opacity: 0; transform: translate3d(0, 10px, 0) scale(0.99); }
  100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}

.login-step-leaving {
  opacity: 0 !important;
  transform: translate3d(0, -10px, 0) scale(0.985) !important;
  filter: blur(4px);
  pointer-events: none;
  transition: opacity 0.24s cubic-bezier(0.4, 0, 1, 1), transform 0.24s cubic-bezier(0.4, 0, 1, 1), filter 0.24s ease;
}

.login-step-entering {
  animation: loginStepEnter 0.44s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes loginStepEnter {
  0% { opacity: 0; transform: translate3d(0, 14px, 0) scale(0.985); filter: blur(4px); }
  100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); filter: blur(0); }
}

.login-heading-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
  margin-bottom: 6px;
}

.login-title {
  margin: 0;
  font-size: 34px;
  line-height: 40px;
  font-weight: 400;
  letter-spacing: -0.025em;
  color: var(--login-fg);
  text-align: center;
}

.login-success-title {
  font-size: 30px;
  line-height: 36px;
}

.login-subtitle {
  margin: 0;
  font-size: 13px;
  line-height: 1.45;
  font-weight: 400;
  color: var(--login-muted);
  text-align: center;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 22px;
  width: 100%;
}

.login-field-wrap {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  margin-top: 16px;
}

.login-input-row {
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
}

.login-floating-input {
  box-sizing: border-box;
  appearance: none;
  margin: 0;
  width: 100%;
  height: 44px;
  padding: 0 13px;
  border-radius: 0;
  border: 0.5px solid var(--login-border);
  background: transparent;
  color: var(--login-fg);
  font-size: 14px;
  font-weight: 400;
  outline: none;
  transition: border-color 0.15s ease;
}

.login-floating-input.has-toggle {
  padding-right: 44px;
}

.login-floating-input:focus {
  border: 0.75px solid var(--login-border-focus);
  box-shadow: none;
}

.login-floating-input.is-error {
  color: var(--login-error);
  border-color: var(--login-error);
}

.login-floating-input.is-error:focus {
  border: 0.75px solid var(--login-error);
  box-shadow: none;
}

.login-floating-label {
  position: absolute;
  left: 13px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 14px;
  font-weight: 400;
  color: var(--login-muted);
  pointer-events: none;
  line-height: 1;
  transition: all 0.16s cubic-bezier(0.16, 1, 0.3, 1);
}

.login-floating-input:focus ~ .login-floating-label,
.login-floating-input:not(:placeholder-shown) ~ .login-floating-label,
.login-floating-label.is-active {
  top: -21px;
  left: 0;
  transform: translateY(0);
  font-size: 13px;
  color: var(--login-fg);
}

.login-floating-input.is-error ~ .login-floating-label {
  color: var(--login-error);
}

.login-eye-btn {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--login-muted);
  cursor: pointer;
  transition: color 0.15s ease;
}

.login-eye-btn:hover {
  color: var(--login-fg);
}

.login-forgot-row {
  display: flex;
  justify-content: flex-end;
  margin-top: 4px;
}

.login-actions-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 4px;
}

/* Latest 707 AI APP Apple Liquid Glass Pill Primary Button */
.login-primary-btn {
  width: 100%;
  height: 46px;
  padding: 0 22px;
  border-radius: 9999px;
  border: 0.5px solid rgba(255, 255, 255, 0.16);
  background: var(--login-btn-bg);
  color: var(--login-btn-fg);
  font-size: 13.5px;
  font-weight: 500;
  letter-spacing: -0.01em;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  text-decoration: none;
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  backdrop-filter: blur(18px) saturate(160%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.22),
    0 6px 18px rgba(17, 17, 17, 0.14);
  transition:
    background-color 0.16s ease,
    box-shadow 0.16s ease,
    opacity 0.15s ease,
    transform 0.14s cubic-bezier(0.22, 1, 0.36, 1);
}

.login-shell.is-dark .login-primary-btn {
  border-color: rgba(255, 255, 255, 0.28);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.45),
    0 8px 22px rgba(0, 0, 0, 0.45);
}

.login-primary-btn:hover:not(:disabled) {
  background: var(--login-btn-hover);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.28),
    0 8px 22px rgba(17, 17, 17, 0.18);
}

.login-primary-btn:active:not(:disabled) {
  transform: scale(0.975);
}

.login-primary-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.login-text-btn {
  border: none;
  background: transparent;
  color: var(--login-muted);
  font-size: 12px;
  font-weight: 400;
  min-height: 32px;
  padding: 6px 8px;
  cursor: pointer;
  transition: color 0.15s ease;
}

.login-text-btn:hover:not(:disabled) {
  color: var(--login-fg);
}

.login-text-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.login-error-text {
  margin: 6px 0 0;
  font-size: 12px;
  line-height: 16px;
  color: var(--login-error);
  text-align: left;
}

.login-terms {
  margin: 4px 0 0;
  font-size: 11px;
  line-height: 1.5;
  color: var(--login-subtle);
  text-align: center;
}

/* =========================================================================
   4-STEP ONBOARDING & IT REQUEST STAGES
   ========================================================================= */
.login-onboard-stage {
  width: 100%;
  max-width: 560px;
  min-height: 380px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  margin: auto 0;
}

.login-onboard-center {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  text-align: center;
  margin: auto 0;
}

.login-onboard-label {
  font-size: 13.5px;
  line-height: 20px;
  font-weight: 400;
  color: var(--login-muted);
  text-align: center;
}

.login-onboard-title {
  margin: 0;
  font-size: 34px;
  line-height: 40px;
  font-weight: 400;
  letter-spacing: -0.025em;
  color: var(--login-fg);
  text-align: center;
}

.login-onboard-title strong {
  font-weight: 500;
  color: var(--login-fg);
}

.login-onboard-title span {
  color: var(--login-muted);
}

.login-big-input-wrap {
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 0.75px solid var(--login-border);
  transition: border-color 0.15s ease;
}

.login-big-input-wrap:focus-within {
  border-bottom: 0.75px solid var(--login-border-focus);
}

.login-big-input {
  width: 100%;
  padding: 8px 48px;
  border: none;
  background: transparent;
  color: var(--login-fg);
  font-size: 44px;
  line-height: 1.15;
  font-weight: 400;
  letter-spacing: -0.025em;
  text-align: center;
  outline: none;
}

.login-big-input.login-reason-input {
  font-size: 18px;
  padding: 10px 12px;
}

.login-big-input::placeholder {
  color: var(--login-progress-track);
}

.login-enter-hint {
  margin: 0;
  font-family: "SF Mono", SFMono-Regular, ui-monospace, Menlo, monospace;
  font-size: 11.5px;
  color: var(--login-subtle);
}

.login-choice-grid {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  max-width: 440px;
}

.login-choice-pill {
  padding: 10px 20px;
  min-height: 40px;
  border-radius: 9999px;
  border: 0.5px solid var(--login-pill-border);
  background: var(--login-pill-bg);
  color: var(--login-fg);
  font-size: 13px;
  font-weight: 400;
  cursor: pointer;
  -webkit-backdrop-filter: blur(16px) saturate(160%);
  backdrop-filter: blur(16px) saturate(160%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18);
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    box-shadow 0.15s ease,
    transform 0.14s cubic-bezier(0.22, 1, 0.36, 1);
}

.login-choice-pill:hover {
  background: var(--login-pill-hover);
  border-color: var(--login-border-focus);
}

.login-choice-pill:active {
  transform: scale(0.975);
}

.login-choice-pill.is-selected {
  background: var(--login-btn-bg);
  color: var(--login-btn-fg);
  border-color: var(--login-btn-bg);
  font-weight: 500;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.24),
    0 4px 12px rgba(17, 17, 17, 0.16);
}

.login-choice-pill.is-cascading {
  opacity: 0;
  animation: loginPillCascade 0.36s cubic-bezier(0.16, 1, 0.3, 1) calc(var(--p-i, 0) * 35ms) forwards;
}

@keyframes loginPillCascade {
  0% { opacity: 0; transform: translate3d(0, 8px, 0) scale(0.96); }
  100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}

.login-onboard-footer {
  padding-top: 32px;
  padding-bottom: 8px;
}

.login-pill-btn {
  padding: 0 48px;
  height: 46px;
  border-radius: 9999px;
  border: 0.5px solid rgba(255, 255, 255, 0.16);
  background: var(--login-btn-bg);
  color: var(--login-btn-fg);
  font-size: 13.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  backdrop-filter: blur(18px) saturate(160%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.22),
    0 6px 18px rgba(17, 17, 17, 0.14);
  transition:
    background-color 0.16s ease,
    box-shadow 0.16s ease,
    opacity 0.15s ease,
    transform 0.14s cubic-bezier(0.22, 1, 0.36, 1);
}

.login-shell.is-dark .login-pill-btn {
  border-color: rgba(255, 255, 255, 0.28);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.45),
    0 8px 22px rgba(0, 0, 0, 0.45);
}

.login-pill-btn:hover:not(:disabled) {
  background: var(--login-btn-hover);
}

.login-pill-btn:active:not(:disabled) {
  transform: scale(0.975);
}

.login-pill-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* =========================================================================
   6-DIGIT OTP VERIFICATION
   ========================================================================= */
.login-otp-head-ico {
  width: 28px;
  height: 28px;
  color: var(--login-fg);
  stroke-width: 1.55;
}

.login-otp-row {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 8px;
  width: 100%;
  max-width: 336px;
  margin: 4px auto 0;
}

.login-otp-digit {
  height: 50px;
  width: 100%;
  border-radius: 12px;
  border: 0.5px solid rgba(15, 23, 42, 0.18);
  background: rgba(255, 255, 255, 0.85);
  color: #111111;
  font-size: 20px;
  font-weight: 500;
  text-align: center;
  outline: none;
  transition: border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;
}

.login-otp-digit:focus {
  border-color: #0D72CB;
  box-shadow: 0 0 0 3px rgba(13, 114, 203, 0.18);
}

.login-otp-digit.is-filled {
  border-color: rgba(15, 23, 42, 0.38);
}

.login-shell.is-dark .login-otp-digit {
  border-color: rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.06);
  color: #ffffff;
}

.login-shell.is-dark .login-otp-digit:focus {
  border-color: #60a5fa;
  box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.22);
}

.login-shell.is-dark .login-otp-digit.is-filled {
  border-color: rgba(255, 255, 255, 0.40);
}

.login-otp-hint {
  font-size: 11.5px;
  color: var(--login-subtle);
}

.login-otp-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  flex-wrap: wrap;
}

/* =========================================================================
   APPLE LIQUID GLASS GATE MODALS (Internal Notice & Non-@sosco.id Alert)
   ========================================================================= */
.gate-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 120;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.45);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}

.gate-modal-overlay.is-open {
  opacity: 1;
  pointer-events: auto;
}

.gate-modal-card {
  width: 100%;
  max-width: 440px;
  border-radius: 24px;
  background: #ffffff;
  color: #111111;
  border: 0.5px solid rgba(17, 17, 17, 0.12);
  box-shadow: 0 24px 60px -12px rgba(0, 0, 0, 0.22), 0 4px 16px -2px rgba(0, 0, 0, 0.08);
  padding: 28px 26px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 14px;
  transform: translateY(8px) scale(0.98);
  transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
  max-height: calc(100vh - 40px);
  overflow-y: auto;
}

.gate-modal-overlay.is-open .gate-modal-card {
  transform: translateY(0) scale(1);
}

.login-shell.is-dark .gate-modal-card {
  background: #1a1a1c;
  color: #f5f5f5;
  border-color: rgba(255, 255, 255, 0.14);
  box-shadow: 0 28px 64px -12px rgba(0, 0, 0, 0.68);
}

.gate-modal-mark {
  height: 20px;
  width: auto;
  display: block;
  margin-bottom: 2px;
}

.login-shell.is-dark .gate-modal-mark {
  filter: brightness(0) invert(1);
}

.gate-modal-title {
  margin: 0;
  font-size: 21px;
  line-height: 27px;
  font-weight: 500;
  letter-spacing: -0.02em;
  color: inherit;
}

.gate-modal-sub {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: #555555;
  max-width: 380px;
}

.login-shell.is-dark .gate-modal-sub {
  color: #b3b3b8;
}

.gate-accordion-list {
  width: 100%;
  border-radius: 14px;
  background: #f5f5f7;
  border: 0.5px solid rgba(17, 17, 17, 0.08);
  overflow: hidden;
  text-align: left;
  margin-top: 2px;
}

.login-shell.is-dark .gate-accordion-list {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.12);
}

.gate-accordion-item + .gate-accordion-item {
  border-top: 0.5px solid rgba(17, 17, 17, 0.09);
}

.login-shell.is-dark .gate-accordion-item + .gate-accordion-item {
  border-top-color: rgba(255, 255, 255, 0.10);
}

.gate-accordion-btn {
  width: 100%;
  min-height: 44px;
  padding: 12px 14px;
  background: transparent;
  border: none;
  color: inherit;
  font-size: 13px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  text-align: left;
}

.gate-accordion-chevron {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  color: #666666;
  transition: transform 0.18s ease;
}

.login-shell.is-dark .gate-accordion-chevron {
  color: #a1a1aa;
}

.gate-accordion-item.is-expanded .gate-accordion-chevron {
  transform: rotate(90deg);
}

.gate-accordion-body {
  padding: 0 14px 12px 38px;
  font-size: 12.5px;
  line-height: 1.5;
  color: #555555;
  display: none;
}

.login-shell.is-dark .gate-accordion-body {
  color: #b3b3b8;
}

.gate-accordion-item.is-expanded .gate-accordion-body {
  display: block;
}

.gate-modal-note {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--login-subtle);
}

.gate-modal-actions {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* =========================================================================
   SPINNER & FOOTER
   ========================================================================= */
.login-spinner {
  width: 15px;
  height: 15px;
  border-radius: 9999px;
  border: 1.8px solid currentColor;
  border-right-color: transparent;
  display: inline-block;
  animation: loginSpin 0.65s linear infinite;
}

@keyframes loginSpin {
  to { transform: rotate(360deg); }
}

.login-footer {
  width: 100%;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  position: relative;
  z-index: 2;
}

.login-footer-brand {
  font-size: 10.5px;
  font-weight: 400;
  letter-spacing: 0.08em;
  color: var(--login-subtle);
}

/* Signed-out confirmation pill (Apple Liquid Glass + pure 707 Blue dot) */
.login-signout-pill {
  position: fixed;
  top: 72px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 70;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px 7px 14px;
  border-radius: 9999px;
  font-size: 12.5px;
  font-weight: 500;
  letter-spacing: -0.01em;
  color: var(--login-fg);
  background: rgba(255, 255, 255, 0.86);
  border: 0.5px solid rgba(17, 17, 17, 0.10);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.92),
    0 10px 28px -8px rgba(0, 0, 0, 0.12);
  -webkit-backdrop-filter: blur(22px) saturate(1.7);
  backdrop-filter: blur(22px) saturate(1.7);
}

.login-shell.is-dark .login-signout-pill {
  background: rgba(28, 28, 32, 0.86);
  border-color: rgba(255, 255, 255, 0.14);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    0 12px 32px -8px rgba(0, 0, 0, 0.55);
}

.login-signout-dot {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: #0D72CB;
  flex-shrink: 0;
}

.login-signout-close {
  border: 0;
  background: transparent;
  color: var(--login-subtle);
  font-size: 15px;
  line-height: 1;
  padding: 0 2px;
  cursor: pointer;
  transition: color 0.15s ease;
}

.login-signout-close:hover {
  color: var(--login-fg);
}

.login-pill-fade-enter-active,
.login-pill-fade-leave-active {
  transition: opacity 0.22s ease, transform 0.24s cubic-bezier(0.16, 1, 0.3, 1);
}

.login-pill-fade-enter-from,
.login-pill-fade-leave-to {
  opacity: 0;
  transform: translate(-50%, -8px) scale(0.97);
}

/* =========================================================================
   RESPONSIVE & ACCESSIBILITY
   ========================================================================= */
@media (max-width: 600px) {
  .login-lang-switch {
    right: 16px;
  }

  .login-intro-code-stage {
    width: 90vw;
    gap: 10px;
    padding: 14px 0;
  }

  .login-intro-code-stage.is-closing {
    width: 28px;
    gap: 0;
  }

  .login-intro-phrase {
    font-size: clamp(22px, 6.2vw, 32px);
  }

  .login-intro-bracket {
    width: 14px;
    height: 76px;
  }
}

@media (max-width: 440px) {
  .login-otp-row {
    gap: 6px;
  }

  .login-otp-digit {
    height: 46px;
    font-size: 18px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .login-ambient-blob-a,
  .login-ambient-blob-b,
  .login-intro-overlay * {
    animation: none !important;
  }
}
</style>
