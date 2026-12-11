<template>
  <div
    class="w-full px-[24px] py-[12px] font-707 select-none"
    :class="[isShaking ? 'animate-luxury-jitter' : '']"
  >
    <div class="w-full flex flex-col items-start justify-center">
      <!-- 1. Header Stack (Exact 707 RegistrationForm Title + Subtitle Layout, 48px right edge clearance) -->
      <div class="flex flex-col items-start w-full pr-[24px]">
        <h3
          v-if="displayTitle"
          :class="titleTypographyClass"
          class="font-707 font-medium text-black uppercase tracking-tight break-words whitespace-pre-line"
        >
          {{ displayTitle }}
        </h3>

        <p
          v-if="displaySubtitle"
          class="font-707 font-normal text-[12px] leading-[18px] text-[#737373] mt-[8px] whitespace-pre-line"
        >
          {{ displaySubtitle }}
        </p>
      </div>

      <!-- 2A. Oversized Split-Underline WhatsApp Input Row (Phone mode) -->
      <div v-if="isPhoneMode" class="w-full flex flex-col items-start mt-[28px]">
        <div class="w-full flex items-center gap-[14px]">
          <!-- Country Calling Code Block (Bottom Underline Only — Never Triggers Global Button Border) -->
          <div
            role="button"
            class="border-b py-[10px] flex items-center justify-center gap-[4px] shrink-0 bg-transparent transition-colors outline-none"
            :class="[
              errorText ? 'border-[#9b0707]' : 'border-black',
              isInteractive ? 'cursor-pointer hover:opacity-75' : 'cursor-default pointer-events-none'
            ]"
            :tabindex="isInteractive ? 0 : -1"
            @click.stop="openCountrySheet"
            @keydown.enter.prevent="openCountrySheet"
            @keydown.space.prevent="openCountrySheet"
            title="Select country code"
          >
            <span class="font-707 font-normal text-[28px] leading-[1.15] tracking-[-0.02em] text-black whitespace-nowrap">
              {{ selectedCountryCode }}
            </span>
            <ChevronRight class="w-[18px] h-[18px] text-black stroke-[1.6] shrink-0" />
          </div>

          <!-- WhatsApp Number Input Block (Separate Crisp Bottom Underline) -->
          <div
            class="flex-1 min-w-0 border-b py-[10px] flex items-center gap-[8px] transition-colors"
            :class="[
              errorText ? 'border-[#9b0707]' : 'border-black'
            ]"
          >
            <input
              ref="inputRef"
              :value="inputValue"
              type="tel"
              inputmode="numeric"
              autocomplete="tel-national"
              maxlength="16"
              :placeholder="computedPlaceholder"
              :readonly="!isInteractive"
              :disabled="isChecking || verifiedState"
              :tabindex="isInteractive ? 0 : -1"
              :style="!isInteractive ? { pointerEvents: 'none' } : undefined"
              @keydown="onPhoneKeydown"
              @input="onPhoneValueInput"
              @keydown.enter.prevent="verify()"
              class="font-707 font-normal text-[28px] leading-[1.15] tracking-[-0.015em] w-full min-w-0 bg-transparent outline-none border-none p-0 m-0 transition-colors placeholder:text-[#a5a5a5] placeholder:font-normal disabled:opacity-75"
              :class="[
                errorText ? 'text-[#9b0707]' : 'text-black'
              ]"
            />

            <!-- Subtle Monochrome Status Glyph -->
            <Loader2 v-if="isChecking" class="size-[18px] shrink-0 text-black animate-spin" />
            <CheckCircle2 v-else-if="verifiedState" class="size-[18px] shrink-0 text-black stroke-[2]" />
            <AlertCircle v-else-if="errorText" class="size-[18px] shrink-0 text-[#9b0707] stroke-[1.75]" />
          </div>
        </div>

        <!-- Inline Checking / Error / Verified Feedback (Strictly Monochrome, Zero Blue Text) -->
        <div
          class="w-full overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
          :class="[
            (isChecking || errorText || verifiedState)
              ? 'max-h-[48px] opacity-100 pt-[10px] translate-y-0'
              : 'max-h-0 opacity-0 pt-0 -translate-y-1'
          ]"
        >
          <p v-if="isChecking" class="font-707 font-normal text-[12px] leading-[16px] text-[#737373]">
            {{ checkingCopy }}
          </p>
          <p v-else-if="errorText" class="font-707 font-normal text-[12px] leading-[16px] text-[#9b0707]">
            {{ errorText }}
          </p>
          <p v-else-if="verifiedState" class="font-707 font-medium text-[12px] leading-[16px] text-black">
            Verified! Taking you to the next step…
          </p>
        </div>
      </div>

      <!-- 2B. Oversized Single-Underline Dynamic Input Row (Email / Name / Custom Sheet Column like Employee ID) -->
      <div v-else class="w-full flex flex-col items-start mt-[28px]">
        <div
          class="w-full border-b py-[10px] flex items-center gap-[8px] transition-colors"
          :class="[
            errorText ? 'border-[#9b0707]' : 'border-black'
          ]"
        >
          <input
            ref="inputRef"
            :value="inputValue"
            :type="effectiveVerifyField === 'email' ? 'email' : 'text'"
            :inputmode="effectiveVerifyField === 'email' ? 'email' : 'text'"
            :autocomplete="effectiveVerifyField === 'email' ? 'email' : (effectiveVerifyField === 'name' ? 'name' : 'off')"
            autocapitalize="off"
            spellcheck="false"
            maxlength="120"
            :placeholder="computedPlaceholder"
            :readonly="!isInteractive"
            :disabled="isChecking || verifiedState"
            :tabindex="isInteractive ? 0 : -1"
            :style="!isInteractive ? { pointerEvents: 'none' } : undefined"
            @input="onGenericValueInput"
            @keydown.enter.prevent="verify()"
            class="font-707 font-normal text-[24px] leading-[1.2] tracking-[-0.015em] w-full min-w-0 bg-transparent outline-none border-none p-0 m-0 transition-colors placeholder:text-[#a5a5a5] placeholder:font-normal disabled:opacity-75"
            :class="[
              errorText ? 'text-[#9b0707]' : 'text-black'
            ]"
          />

          <Loader2 v-if="isChecking" class="size-[18px] shrink-0 text-black animate-spin" />
          <CheckCircle2 v-else-if="verifiedState" class="size-[18px] shrink-0 text-black stroke-[2]" />
          <AlertCircle v-else-if="errorText" class="size-[18px] shrink-0 text-[#9b0707] stroke-[1.75]" />
        </div>

        <div
          class="w-full overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
          :class="[
            (isChecking || errorText || verifiedState)
              ? 'max-h-[48px] opacity-100 pt-[10px] translate-y-0'
              : 'max-h-0 opacity-0 pt-0 -translate-y-1'
          ]"
        >
          <p v-if="isChecking" class="font-707 font-normal text-[12px] leading-[16px] text-[#737373]">
            {{ checkingCopy }}
          </p>
          <p v-else-if="errorText" class="font-707 font-normal text-[12px] leading-[16px] text-[#9b0707]">
            {{ errorText }}
          </p>
          <p v-else-if="verifiedState" class="font-707 font-medium text-[12px] leading-[16px] text-black">
            Verified! Taking you to the next step…
          </p>
        </div>
      </div>

      <!-- 3. "Why we need this" Trigger + Switch-Back Link when in Fallback Mode -->
      <div v-if="showWhyWeNeedThis || usingFallback" class="pt-[36px] w-full flex flex-wrap items-center justify-between gap-3">
        <button
          v-if="showWhyWeNeedThis"
          type="button"
          class="inline-flex items-center gap-[8px] bg-transparent border-none p-0 group/why transition-opacity"
          :class="isInteractive ? 'cursor-pointer hover:opacity-70' : 'cursor-default pointer-events-none'"
          :tabindex="isInteractive ? 0 : -1"
          @click.stop="openWhySheet"
        >
          <span
            class="size-[20px] rounded-full bg-black text-white flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg viewBox="0 0 20 20" fill="none" class="size-[12px]">
              <circle cx="10" cy="5.5" r="1.35" fill="currentColor" />
              <rect x="8.85" y="8.5" width="2.3" height="6.8" rx="1.15" fill="currentColor" />
            </svg>
          </span>
          <span class="font-707 font-semibold text-[14px] leading-[18px] text-black underline underline-offset-[3px] decoration-black">
            {{ displayWhyLabel }}
          </span>
          <ChevronRight class="w-[15px] h-[15px] text-black stroke-[1.85] -ml-[4px] transition-transform group-hover/why:translate-x-0.5" />
        </button>

        <button
          v-if="usingFallback"
          type="button"
          class="inline-flex items-center gap-[4px] bg-transparent border-none p-0 font-707 font-medium text-[12px] leading-[16px] text-black/55 hover:text-black underline underline-offset-[3px] cursor-pointer transition-colors"
          @click.stop="switchBackToPrimary"
        >
          <span>Use {{ primaryMethodLabel }} instead</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, watch } from 'vue';
import { AlertCircle, CheckCircle2, ChevronRight, Loader2 } from 'lucide-vue-next';
import { verifyPublicAccessApi, type VerificationConfirmationField } from '../../hub/hubUtils.ts';
import {
  caretIndexForDigitCount,
  formatLocalWhatsAppNumber,
  sanitizeLocalWhatsAppDigits
} from '../../../utils/whatsappFormat.ts';

export interface VerifiedPayload {
  verificationToken: string;
  matched?: { fullName: string; email: string; phone: string; note: string; extraFields?: Record<string, string> };
  targetPageId?: string;
  rawValue: string;
  isPreview?: boolean;
}

export interface VerificationConfirmRequestPayload {
  widgetId?: string;
  title: string;
  subtitle: string;
  primaryLabel: string;
  secondaryLabel: string;
  fields: VerificationConfirmationField[];
  pendingPayload: VerifiedPayload;
}

export interface VerificationFallbackRequestPayload {
  widgetId?: string;
  title: string;
  subtitle: string;
  primaryLabel: string;
  secondaryLabel: string;
  fallbackLabel: string;
}

const props = withDefaults(defineProps<{
  widgetId?: string;
  title?: string;
  subtitle?: string;
  titleTypographyStyle?: string;
  countryCode?: string;
  placeholder?: string;
  targetPageId?: string;
  pageId?: string;
  isLive?: boolean;
  isPreview?: boolean;
  showWhyWeNeedThis?: boolean;
  whyWeNeedThisLabel?: string;
  whyWeNeedThisBody?: string;
  verifyField?: 'phone' | 'email' | 'name' | 'any' | 'custom';
  verifyCustomColumn?: string;
  fallbackEnabled?: boolean;
  fallbackField?: 'phone' | 'email' | 'name' | 'custom';
  fallbackCustomColumn?: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
  fallbackPrimaryLabel?: string;
  fallbackSecondaryLabel?: string;
  confirmationEnabled?: boolean;
  confirmationTitle?: string;
  confirmationSubtitle?: string;
  confirmationPrimaryLabel?: string;
  confirmationSecondaryLabel?: string;
  confirmationFields?: Array<{ key: string; label?: string; enabled?: boolean }>;
}>(), {
  widgetId: '',
  title: '',
  subtitle: undefined,
  titleTypographyStyle: 'heading-3',
  countryCode: '+62',
  placeholder: '',
  isLive: false,
  isPreview: false,
  showWhyWeNeedThis: true,
  whyWeNeedThisLabel: '',
  whyWeNeedThisBody: '',
  verifyField: 'phone',
  verifyCustomColumn: '',
  fallbackEnabled: false,
  fallbackField: 'email',
  fallbackCustomColumn: '',
  fallbackTitle: '',
  fallbackSubtitle: '',
  fallbackPrimaryLabel: '',
  fallbackSecondaryLabel: '',
  confirmationEnabled: false,
  confirmationTitle: '',
  confirmationSubtitle: '',
  confirmationPrimaryLabel: '',
  confirmationSecondaryLabel: '',
  confirmationFields: () => []
});

const emit = defineEmits<{
  (e: 'verified', payload: VerifiedPayload): void;
  (e: 'preview-verified', payload: {
    targetPageId?: string;
    rawValue: string;
  }): void;
  (e: 'request-confirm', payload: VerificationConfirmRequestPayload): void;
  (e: 'request-fallback', payload: VerificationFallbackRequestPayload): void;
  (e: 'open-country-code'): void;
  (e: 'state-change', state: 'idle' | 'checking' | 'verified' | 'exiting' | 'error'): void;
  (e: 'open-modal', payload: {
    variant: 'message-alert';
    title: string;
    subtitle: string;
    buttonText: string;
    buttonVariant: 'black';
    buttonAction: 'submit-close';
    dismissOnBackdrop: boolean;
  }): void;
}>();

const inputRef = ref<HTMLInputElement | null>(null);
const inputValue = ref('');
const selectedCountryCode = ref(props.countryCode || '+62');
const isChecking = ref(false);
const isShaking = ref(false);
const errorText = ref('');
const verifiedState = ref(false);
const usingFallback = ref(false);
const primaryFailedCount = ref(0);

watch(() => props.countryCode, (next) => {
  if (next) selectedCountryCode.value = next;
});

watch(() => [props.verifyField, props.verifyCustomColumn], () => {
  usingFallback.value = false;
  primaryFailedCount.value = 0;
});

const resolvedVerifyField = computed<'phone' | 'email' | 'name' | 'any' | 'custom'>(() => {
  const f = props.verifyField || 'phone';
  return ['phone', 'email', 'name', 'any', 'custom'].includes(f) ? f : 'phone';
});

const resolvedFallbackField = computed<'phone' | 'email' | 'name' | 'custom'>(() => {
  const f = props.fallbackField || 'email';
  return ['phone', 'email', 'name', 'custom'].includes(f) ? f : 'email';
});

const effectiveVerifyField = computed<'phone' | 'email' | 'name' | 'any' | 'custom'>(() =>
  usingFallback.value ? resolvedFallbackField.value : resolvedVerifyField.value
);

const effectiveCustomColumn = computed(() =>
  usingFallback.value ? (props.fallbackCustomColumn || '').trim() : (props.verifyCustomColumn || '').trim()
);

const isPhoneMode = computed(() => effectiveVerifyField.value === 'phone');

const primaryMethodLabel = computed(() => {
  if (resolvedVerifyField.value === 'email') return 'Email';
  if (resolvedVerifyField.value === 'name') return 'Full Name';
  if (resolvedVerifyField.value === 'custom') return props.verifyCustomColumn?.trim() || 'ID';
  return 'WhatsApp';
});

const fallbackMethodLabel = computed(() => {
  if (resolvedFallbackField.value === 'email') return 'Email';
  if (resolvedFallbackField.value === 'name') return 'Full Name';
  if (resolvedFallbackField.value === 'phone') return 'WhatsApp';
  return props.fallbackCustomColumn?.trim() || 'Employee ID';
});

const isInteractive = computed(() => props.isLive || props.isPreview);

const titleTypographyClass = computed(() => {
  switch (props.titleTypographyStyle || 'heading-3') {
    case 'display-h1':
    case 'headline-1':
      return 'text-[28px] md:text-[32px] font-medium leading-[34px] text-black tracking-normal';
    case 'heading-1':
      return 'text-[24px] font-medium leading-[30px] text-black tracking-normal';
    case 'heading-2':
      return 'text-[22px] font-medium leading-[28px] text-black tracking-normal';
    case 'heading-4':
      return 'text-[14px] font-medium leading-[20px] text-black tracking-normal';
    case 'heading-3':
    default:
      return 'text-[18px] font-medium leading-[24px] text-black tracking-normal';
  }
});

const displayTitle = computed(() => {
  if (!usingFallback.value && props.title !== undefined && props.title.trim() !== '') return props.title;
  if (effectiveVerifyField.value === 'email') return 'VERIFY YOUR EMAIL';
  if (effectiveVerifyField.value === 'name') return 'VERIFY YOUR NAME';
  if (effectiveVerifyField.value === 'custom') {
    const col = effectiveCustomColumn.value;
    return col ? `ENTER YOUR ${col.toUpperCase()}` : 'VERIFY YOUR INVITATION';
  }
  return 'VERIFY YOUR WHATSAPP';
});

const displaySubtitle = computed(() => {
  if (!usingFallback.value && props.subtitle !== undefined && props.subtitle !== '') return props.subtitle;
  if (effectiveVerifyField.value === 'email') return 'Enter your registered email address to verify your invitation and continue.';
  if (effectiveVerifyField.value === 'name') return 'Enter your full name as registered on the guest list to continue.';
  if (effectiveVerifyField.value === 'custom') {
    const col = effectiveCustomColumn.value || 'ID';
    return `Enter your registered ${col} to verify your details and continue.`;
  }
  return 'Enter your registered WhatsApp number to verify your invitation and continue.';
});

const checkingCopy = computed(() => {
  if (effectiveVerifyField.value === 'email') return 'Checking your email on the guest list…';
  if (effectiveVerifyField.value === 'name') return 'Checking your name on the guest list…';
  if (effectiveVerifyField.value === 'custom') {
    const col = effectiveCustomColumn.value || 'ID';
    return `Checking your ${col} on the guest list…`;
  }
  return 'Checking your WhatsApp number on the guest list…';
});

const displayWhyLabel = computed(() => {
  if (props.whyWeNeedThisLabel?.trim()) return props.whyWeNeedThisLabel;
  return 'Why we need this';
});

const displayWhyBody = computed(() => {
  if (props.whyWeNeedThisBody?.trim()) return props.whyWeNeedThisBody;
  if (!isPhoneMode.value) {
    return 'We only use this detail to verify your invitation on the guest list and prepare your event pass. Your information stays private and will never be shared.';
  }
  return 'We only use your WhatsApp number to confirm your invitation on the guest list and prepare your event pass. Your number stays private and will never be shared.';
});

const computedPlaceholder = computed(() => {
  if (!usingFallback.value && props.placeholder?.trim()) return props.placeholder;
  if (effectiveVerifyField.value === 'email') return 'name@company.com';
  if (effectiveVerifyField.value === 'name') return 'Andika Fadhillah Hidayat';
  if (effectiveVerifyField.value === 'custom') return '707-011-0124';
  return '812 1234 5678';
});

function triggerShake() {
  isShaking.value = false;
  requestAnimationFrame(() => {
    isShaking.value = true;
    setTimeout(() => {
      isShaking.value = false;
    }, 450);
  });
}

function onPhoneKeydown(event: KeyboardEvent) {
  if (!isInteractive.value) return;
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End', 'Enter'];
  if (allowedKeys.includes(event.key)) return;
  if (!/^\d$/.test(event.key)) {
    event.preventDefault();
    return;
  }
  const target = event.target as HTMLInputElement | null;
  const existingDigits = sanitizeLocalWhatsAppDigits(inputValue.value, selectedCountryCode.value);
  const selStart = target?.selectionStart ?? 0;
  const selEnd = target?.selectionEnd ?? 0;
  const replacesAll = selStart === 0 && selEnd >= inputValue.value.length;
  if (event.key === '0' && (existingDigits.length === 0 || replacesAll || selStart === 0)) {
    event.preventDefault();
  }
}

function onPhoneValueInput(event: Event) {
  const target = event.target as HTMLInputElement;
  const raw = target.value || '';
  const cursor = target.selectionStart ?? raw.length;
  const digitsBeforeCursor = sanitizeLocalWhatsAppDigits(raw.slice(0, cursor), selectedCountryCode.value).length;
  const formatted = formatLocalWhatsAppNumber(raw, selectedCountryCode.value);

  inputValue.value = formatted;
  if (target.value !== formatted) {
    target.value = formatted;
  }

  nextTick(() => {
    if (inputRef.value && document.activeElement === inputRef.value) {
      const nextPos = caretIndexForDigitCount(formatted, digitsBeforeCursor);
      inputRef.value.setSelectionRange(nextPos, nextPos);
    }
  });

  clearTransientErrors();
}

function onGenericValueInput(event: Event) {
  const target = event.target as HTMLInputElement;
  inputValue.value = target.value || '';
  clearTransientErrors();
}

function clearTransientErrors() {
  if (errorText.value) {
    errorText.value = '';
    setUiState('idle');
  }
  if (verifiedState.value) {
    verifiedState.value = false;
    setUiState('idle');
  }
}

function openCountrySheet() {
  if (!isInteractive.value) return;
  emit('open-country-code');
}

function openWhySheet() {
  if (!isInteractive.value) return;
  emit('open-modal', {
    variant: 'message-alert',
    title: displayWhyLabel.value,
    subtitle: displayWhyBody.value,
    buttonText: 'GOT IT',
    buttonVariant: 'black',
    buttonAction: 'submit-close',
    dismissOnBackdrop: true
  });
}

const VERIFY_MIN_DURATION_MS = 2500;
const VERIFY_SUCCESS_REDIRECT_MS = 1600;
const VERIFY_EXIT_LEAD_MS = 380;

const pendingTimers: number[] = [];

function scheduleTimer(fn: () => void, ms: number) {
  const id = window.setTimeout(fn, ms);
  pendingTimers.push(id);
}

onUnmounted(() => {
  while (pendingTimers.length) {
    const id = pendingTimers.pop();
    if (id !== undefined) clearTimeout(id);
  }
});

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function setUiState(next: 'idle' | 'checking' | 'verified' | 'exiting' | 'error') {
  emit('state-change', next);
}

function scheduleVerifiedRedirect(onRedirect: () => void) {
  verifiedState.value = true;
  setUiState('verified');
  scheduleTimer(() => {
    setUiState('exiting');
  }, Math.max(0, VERIFY_SUCCESS_REDIRECT_MS - VERIFY_EXIT_LEAD_MS));
  scheduleTimer(() => {
    onRedirect();
  }, VERIFY_SUCCESS_REDIRECT_MS);
}

function buildPreviewConfirmationFields(enteredVal: string): VerificationConfirmationField[] {
  const configured = Array.isArray(props.confirmationFields)
    ? props.confirmationFields.filter(f => f && f.key && f.enabled !== false)
    : [];
  const samples: Record<string, string> = {
    full_name: 'Andika Fadhillah Hidayat',
    phone: isPhoneMode.value ? enteredVal : '+62 812-3456-7890',
    email: resolvedVerifyField.value === 'email' ? enteredVal : 'andika@sosco.id',
    note: 'VIP Guest',
    ID: resolvedVerifyField.value === 'custom' ? enteredVal : '707-011-0124',
    'Job Position': 'Store Manager',
    Organization: 'Fred Perry PIM',
    'Job Level': 'Staff',
    Branch: 'Fred Perry PIM'
  };
  if (configured.length > 0) {
    return configured.map(f => ({
      key: f.key,
      label: f.label?.trim() || f.key,
      value: (resolvedVerifyField.value === 'custom' && props.verifyCustomColumn?.toLowerCase() === f.key.toLowerCase())
        ? enteredVal
        : (samples[f.key] || `Sample ${f.label || f.key}`)
    }));
  }
  return [
    { key: 'full_name', label: 'Full Name', value: 'Andika Fadhillah Hidayat' },
    { key: 'Job Position', label: 'Job Position', value: 'Store Manager' },
    { key: 'Organization', label: 'Organization', value: 'Fred Perry PIM' },
    { key: 'Branch', label: 'Branch', value: 'Fred Perry PIM' }
  ];
}

function buildMatchedConfirmationFields(
  matched: VerifiedPayload['matched'],
  enteredVal: string
): VerificationConfirmationField[] {
  const fields: VerificationConfirmationField[] = [];
  if (matched) {
    const configured = Array.isArray(props.confirmationFields)
      ? props.confirmationFields.filter(f => f && f.key && f.enabled !== false)
      : [];
    const lookup = (key: string): string => {
      const lower = key.toLowerCase();
      if (lower === 'full_name' || lower === 'name') return matched.fullName || '';
      if (lower === 'phone' || lower === 'whatsapp') return matched.phone || '';
      if (lower === 'email') return matched.email || '';
      if (lower === 'note') return matched.note || '';
      if (matched.extraFields) {
        if (matched.extraFields[key]) return matched.extraFields[key];
        const hit = Object.keys(matched.extraFields).find(k => k.toLowerCase() === lower);
        if (hit && matched.extraFields[hit]) return matched.extraFields[hit];
      }
      return '';
    };
    for (const f of configured) {
      const val = lookup(f.key).trim();
      if (val) fields.push({ key: f.key, label: f.label?.trim() || f.key, value: val });
    }
    if (fields.length === 0) {
      if (matched.fullName) fields.push({ key: 'full_name', label: 'Full Name', value: matched.fullName });
      if (matched.phone) fields.push({ key: 'phone', label: 'WhatsApp', value: matched.phone });
      if (matched.email) fields.push({ key: 'email', label: 'Email', value: matched.email });
      if (matched.note) fields.push({ key: 'note', label: 'Note', value: matched.note });
      if (matched.extraFields) {
        for (const [k, v] of Object.entries(matched.extraFields).slice(0, 6)) {
          if (v) fields.push({ key: k, label: k, value: String(v) });
        }
      }
    }
  }
  if (fields.length === 0 && enteredVal) {
    const label = isPhoneMode.value
      ? 'WhatsApp'
      : resolvedVerifyField.value === 'email'
        ? 'Email'
        : resolvedVerifyField.value === 'name'
          ? 'Full Name'
          : (props.verifyCustomColumn?.trim() || 'Verification ID');
    fields.push({ key: resolvedVerifyField.value, label, value: enteredVal });
  }
  return fields;
}

function emitConfirmationRequest(fields: VerificationConfirmationField[], pendingPayload: VerifiedPayload) {
  setUiState('idle');
  emit('request-confirm', {
    widgetId: props.widgetId,
    title: props.confirmationTitle?.trim() || 'CONFIRM YOUR DETAILS',
    subtitle: props.confirmationSubtitle?.trim() || 'Please confirm that the details below belong to you.',
    primaryLabel: props.confirmationPrimaryLabel?.trim() || "YES, THAT'S ME",
    secondaryLabel: props.confirmationSecondaryLabel?.trim() || 'NOT ME, TRY AGAIN',
    fields,
    pendingPayload
  });
}

function confirmVerified(payload: VerifiedPayload) {
  scheduleVerifiedRedirect(() => {
    if (payload.isPreview) {
      emit('preview-verified', {
        targetPageId: payload.targetPageId,
        rawValue: payload.rawValue
      });
    } else {
      emit('verified', payload);
    }
  });
}

function resetAfterDecline() {
  verifiedState.value = false;
  errorText.value = '';
  inputValue.value = '';
  setUiState('idle');
  nextTick(() => {
    inputRef.value?.focus();
  });
}

function maybeTriggerFallbackOffer() {
  if (!props.fallbackEnabled || usingFallback.value) return;
  primaryFailedCount.value += 1;
  // Offer the fallback bottom sheet once a retry fails (2nd failed attempt on primary field)
  if (primaryFailedCount.value >= 2) {
    const fbLabel = fallbackMethodLabel.value;
    const primaryLower = primaryMethodLabel.value.toLowerCase();
    emit('request-fallback', {
      widgetId: props.widgetId,
      title: props.fallbackTitle?.trim() || `CAN'T FIND YOUR ${primaryMethodLabel.value.toUpperCase()}?`,
      subtitle:
        props.fallbackSubtitle?.trim() ||
        `Your ${primaryLower} may be listed differently in our database. Try verifying with your ${fbLabel} instead.`,
      primaryLabel: props.fallbackPrimaryLabel?.trim() || `VERIFY WITH ${fbLabel.toUpperCase()} INSTEAD`,
      secondaryLabel: props.fallbackSecondaryLabel?.trim() || `TRY ${primaryMethodLabel.value.toUpperCase()} AGAIN`,
      fallbackLabel: fbLabel
    });
  }
}

function switchToFallback() {
  usingFallback.value = true;
  verifiedState.value = false;
  errorText.value = '';
  inputValue.value = '';
  setUiState('idle');
  nextTick(() => {
    inputRef.value?.focus();
  });
}

function switchBackToPrimary() {
  usingFallback.value = false;
  primaryFailedCount.value = 0;
  verifiedState.value = false;
  errorText.value = '';
  inputValue.value = '';
  setUiState('idle');
  nextTick(() => {
    inputRef.value?.focus();
  });
}

function focusAfterFallbackDismiss() {
  errorText.value = '';
  setUiState('idle');
  nextTick(() => {
    inputRef.value?.focus();
  });
}

async function verify(overrideTargetPageId?: string): Promise<boolean> {
  if (!isInteractive.value || isChecking.value || verifiedState.value) return false;

  let queryVal = '';
  if (isPhoneMode.value) {
    const digits = sanitizeLocalWhatsAppDigits(inputValue.value, selectedCountryCode.value);
    if (!digits) {
      errorText.value = 'Please enter your WhatsApp number.';
      setUiState('error');
      triggerShake();
      inputRef.value?.focus();
      return false;
    }
    if (digits.length < 7) {
      errorText.value = 'Please enter a valid WhatsApp number.';
      setUiState('error');
      triggerShake();
      inputRef.value?.focus();
      return false;
    }
    queryVal = `${selectedCountryCode.value || '+62'}${digits}`;
  } else {
    const trimmed = inputValue.value.trim();
    if (!trimmed) {
      const col = effectiveVerifyField.value === 'email'
        ? 'email address'
        : effectiveVerifyField.value === 'name'
          ? 'full name'
          : (effectiveCustomColumn.value || 'verification ID');
      errorText.value = `Please enter your ${col}.`;
      setUiState('error');
      triggerShake();
      inputRef.value?.focus();
      return false;
    }
    if (effectiveVerifyField.value === 'email' && !trimmed.includes('@')) {
      errorText.value = 'Please enter a valid email address.';
      setUiState('error');
      triggerShake();
      inputRef.value?.focus();
      return false;
    }
    queryVal = trimmed;
  }

  const resolvedTargetPageId = overrideTargetPageId || props.targetPageId;

  isChecking.value = true;
  errorText.value = '';
  setUiState('checking');

  // Guest Preview mode: simulate verification + optional confirmation & fallback bottom sheets
  if (!props.isLive && props.isPreview) {
    try {
      await sleep(VERIFY_MIN_DURATION_MS);
      isChecking.value = false;
      const failsSim = isPhoneMode.value
        ? sanitizeLocalWhatsAppDigits(inputValue.value, selectedCountryCode.value).startsWith('8000')
        : queryVal.toLowerCase() === 'invalid' || queryVal === '0000';
      if (failsSim) {
        errorText.value = 'Sorry, we couldn’t find your details on the invited guest list.';
        setUiState('error');
        setTimeout(() => {
          triggerShake();
          maybeTriggerFallbackOffer();
          if (!props.fallbackEnabled || primaryFailedCount.value < 2 || usingFallback.value) {
            inputRef.value?.focus();
          }
        }, 220);
        return false;
      }

      if (props.confirmationEnabled) {
        emitConfirmationRequest(buildPreviewConfirmationFields(queryVal), {
          verificationToken: 'preview-token',
          targetPageId: resolvedTargetPageId,
          rawValue: queryVal,
          isPreview: true
        });
        return true;
      }

      scheduleVerifiedRedirect(() => {
        emit('preview-verified', {
          targetPageId: resolvedTargetPageId,
          rawValue: queryVal
        });
      });
      return true;
    } finally {
      isChecking.value = false;
    }
  }

  try {
    if (!props.pageId) {
      await sleep(VERIFY_MIN_DURATION_MS);
      errorText.value = 'Verification isn’t ready yet. Please try again shortly.';
      setUiState('error');
      setTimeout(() => {
        triggerShake();
        inputRef.value?.focus();
      }, 220);
      return false;
    }
    const [apiOutcome] = await Promise.allSettled([
      verifyPublicAccessApi(
        props.pageId,
        queryVal,
        effectiveVerifyField.value,
        effectiveVerifyField.value === 'custom' ? effectiveCustomColumn.value : undefined,
        usingFallback.value
      ),
      sleep(VERIFY_MIN_DURATION_MS)
    ]);
    if (apiOutcome.status === 'rejected') {
      throw apiOutcome.reason;
    }
    const res = apiOutcome.value;
    if (!res.ok || !res.verification_token) {
      const declineMessage = res.error || 'Sorry, we couldn’t find your details on the invited guest list.';
      errorText.value = declineMessage;
      setUiState('error');
      setTimeout(() => {
        triggerShake();
        maybeTriggerFallbackOffer();
        if (!props.fallbackEnabled || primaryFailedCount.value < 2 || usingFallback.value) {
          inputRef.value?.focus();
        }
      }, 220);
      return false;
    }

    const verifiedPayload: VerifiedPayload = {
      verificationToken: res.verification_token,
      matched: res.matched,
      targetPageId: resolvedTargetPageId,
      rawValue: queryVal
    };

    if (props.confirmationEnabled) {
      const modalFields = Array.isArray(res.confirmation_fields) && res.confirmation_fields.length > 0
        ? res.confirmation_fields
        : buildMatchedConfirmationFields(res.matched, queryVal);
      if (modalFields.length > 0) {
        emitConfirmationRequest(modalFields, verifiedPayload);
        return true;
      }
    }

    scheduleVerifiedRedirect(() => {
      emit('verified', verifiedPayload);
    });
    return true;
  } catch {
    errorText.value = 'Couldn’t verify right now. Please check your connection and try again.';
    setUiState('error');
    setTimeout(() => {
      triggerShake();
      inputRef.value?.focus();
    }, 220);
    return false;
  } finally {
    isChecking.value = false;
  }
}

defineExpose({
  verify,
  confirmVerified,
  resetAfterDecline,
  switchToFallback,
  switchBackToPrimary,
  focusAfterFallbackDismiss,
  isChecking,
  verifiedState
});
</script>
