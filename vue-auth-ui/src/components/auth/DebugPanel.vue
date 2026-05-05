<template>
  <div class="rounded-xl border border-white/10 bg-white/[0.03] p-3">
    <button
      type="button"
      class="inline-flex items-center text-xs font-medium text-slate-300 transition-colors hover:text-slate-100"
      @click="isOpen = !isOpen"
    >
      {{ isOpen ? "Masquer les détails techniques" : "Afficher les détails techniques" }}
    </button>

    <transition name="fade">
      <div v-if="isOpen" class="mt-3 grid gap-2 text-xs text-slate-300">
        <div class="inline-flex w-fit items-center rounded-full border border-white/15 bg-white/5 px-2.5 py-1">
          Source session: {{ source }}
        </div>
        <div class="inline-flex w-fit items-center rounded-full border border-white/15 bg-white/5 px-2.5 py-1">
          API status: {{ apiStatus }}
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

interface Props {
  source: "env" | "session" | "none";
  apiStatus: "ok" | "unknown" | "error";
}

defineProps<Props>();
const isOpen = ref(false);
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
