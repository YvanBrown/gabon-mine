<template>
  <span :class="badgeClass" class="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium">
    <span class="h-1.5 w-1.5 rounded-full" :class="dotClass" />
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import { computed } from "vue";

interface Props {
  status: "connected" | "disconnected" | "loading";
}

const props = defineProps<Props>();

const label = computed(() => {
  if (props.status === "connected") return "Connecté";
  if (props.status === "loading") return "Vérification";
  return "Non connecté";
});

const badgeClass = computed(() => {
  if (props.status === "connected") return "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30";
  if (props.status === "loading") return "bg-amber-500/15 text-amber-300 border border-amber-500/30";
  return "bg-slate-500/15 text-slate-300 border border-slate-500/30";
});

const dotClass = computed(() => {
  if (props.status === "connected") return "bg-emerald-400";
  if (props.status === "loading") return "bg-amber-400";
  return "bg-slate-400";
});
</script>
