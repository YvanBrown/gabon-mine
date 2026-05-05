<template>
  <div class="relative min-h-screen overflow-hidden bg-slate-950">
    <div class="pointer-events-none absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-orange-500/20 blur-3xl" />
    <div class="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-orange-300/10 blur-3xl" />

    <main class="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-4 py-10 sm:px-8">
      <section class="hidden lg:block lg:w-1/2 lg:pr-10">
        <div class="rounded-3xl border border-white/10 bg-white/[0.02] p-8">
          <img
            src="/images/PHOTO-2026-03-25-10-23-09.jpg"
            alt="ODG Mining"
            class="h-72 w-full rounded-2xl object-cover"
          />
          <h2 class="mt-6 text-3xl font-semibold text-white">
            Interface sécurisée, claire et orientée utilisateur
          </h2>
          <p class="mt-3 text-slate-300">
            Aucun token affiché, détails techniques cachés par défaut, et actions de connexion simples.
          </p>
        </div>
      </section>

      <section class="w-full lg:w-1/2">
        <LoginCard />
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import LoginCard from "@/components/auth/LoginCard.vue";
</script>
