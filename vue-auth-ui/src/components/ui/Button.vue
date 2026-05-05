<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="buttonClass"
    class="inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/70 disabled:cursor-not-allowed disabled:opacity-60"
  >
    <svg
      v-if="loading"
      class="h-4 w-4 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" class="opacity-30" />
      <path d="M21 12a9 9 0 0 1-9 9" stroke="currentColor" stroke-width="3" />
    </svg>
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from "vue";

interface Props {
  variant?: "primary" | "secondary" | "danger";
  type?: "button" | "submit";
  disabled?: boolean;
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  variant: "primary",
  type: "button",
  disabled: false,
  loading: false,
});

const buttonClass = computed(() => {
  if (props.variant === "secondary") {
    return "border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10 active:scale-[0.99]";
  }

  if (props.variant === "danger") {
    return "bg-red-600 text-white hover:bg-red-500 active:scale-[0.99] shadow-sm shadow-red-900/30";
  }

  return "bg-orange-500 text-slate-950 hover:bg-orange-400 active:scale-[0.99] shadow-lg shadow-orange-900/30";
});
</script>
