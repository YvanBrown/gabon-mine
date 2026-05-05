<template>
  <div class="h-screen overflow-hidden bg-slate-950">
    <!-- ── Barre de navigation ──────────────────────────────────────── -->
    <header class="fixed inset-x-0 top-0 z-50 flex h-14 items-center gap-3 border-b border-white/10 bg-black px-4">
      <span class="text-lg font-bold text-orange-400">ODG</span>
      <span class="text-sm text-slate-300">Carte minière du Gabon</span>
    </header>

    <!-- ── Carte (prend tout l'espace restant) ─────────────────────── -->
    <main class="mt-14 h-[calc(100vh-3.5rem)] overflow-hidden">
      <MapboxMiningMap class="h-full w-full" />
    </main>
  </div>
</template>

<script setup lang="ts">
import MapboxMiningMap from "@/components/map/MapboxMiningMap.vue";
</script>
