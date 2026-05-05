<template>
  <label class="block space-y-2">
    <span class="text-sm font-medium text-slate-200">{{ label }}</span>
    <input
      :value="modelValue"
      :type="type"
      :autocomplete="autocomplete"
      :placeholder="placeholder"
      :required="required"
      class="w-full rounded-xl border border-white/15 bg-slate-900/70 px-3.5 py-2.5 text-slate-100 placeholder:text-slate-400 transition-all duration-300 focus:border-orange-400/70 focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-400/30"
      @input="onInput"
    />
  </label>
</template>

<script setup lang="ts">
interface Props {
  label: string;
  modelValue: string;
  type?: "text" | "email" | "password";
  placeholder?: string;
  autocomplete?: string;
  required?: boolean;
}

withDefaults(defineProps<Props>(), {
  type: "text",
  placeholder: "",
  autocomplete: "off",
  required: false,
});

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
}>();

const onInput = (event: Event) => {
  const target = event.target as HTMLInputElement;
  emit("update:modelValue", target.value);
};
</script>
