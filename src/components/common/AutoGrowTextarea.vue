<template>
  <div class="grid w-full min-w-0 relative">
    <!-- Invisible sizing twin: guarantees instant smooth auto-grow on Enter (even inside closed disclosures) -->
    <div
      class="col-start-1 row-start-1 invisible w-full min-w-0 whitespace-pre-wrap break-words [overflow-wrap:anywhere] pointer-events-none select-none"
      :class="inputClass"
      aria-hidden="true"
    >{{ (modelValue || placeholder || ' ') + '\u200B' }}</div>

    <textarea
      :value="modelValue"
      :placeholder="placeholder"
      rows="1"
      wrap="soft"
      @input="onInput"
      @focus="$emit('focus', $event)"
      @blur="$emit('blur', $event)"
      class="col-start-1 row-start-1 w-full min-w-0 h-full min-h-0 bg-transparent resize-none border-0 outline-none focus:outline-none overflow-hidden whitespace-pre-wrap break-words [overflow-wrap:anywhere] block p-0 m-0"
      :class="inputClass"
    />
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  modelValue?: string;
  placeholder?: string;
  inputClass?: string;
}>(), {
  modelValue: '',
  placeholder: '',
  inputClass: ''
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'focus', event: FocusEvent): void;
  (e: 'blur', event: FocusEvent): void;
}>();

function onInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLTextAreaElement).value);
}
</script>
