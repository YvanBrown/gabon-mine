<template>
  <div class="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/85 p-6 shadow-2xl shadow-black/30 backdrop-blur">
    <header class="mb-6">
      <p class="text-xs uppercase tracking-[0.15em] text-orange-300/80">Ogooué Digital</p>
      <h1 class="mt-2 text-2xl font-semibold text-white">Connexion Backend</h1>
      <p class="mt-1 text-sm text-slate-300">
        Authentifie ton compte pour synchroniser vitrine et dashboard.
      </p>
    </header>

    <div class="mb-5 flex items-center justify-between gap-3">
      <StatusBadge :status="connectionStatus" />
      <p class="text-xs text-slate-300">
        <span class="text-slate-400">Email:</span>
        <span class="ml-1 font-medium text-slate-100">{{ userEmail || "non renseigné" }}</span>
      </p>
    </div>

    <form class="space-y-4" @submit.prevent="login">
      <InputField
        v-model="email"
        label="Email"
        type="email"
        autocomplete="email"
        placeholder="user@company.com"
        required
      />
      <InputField
        v-model="password"
        label="Mot de passe"
        type="password"
        autocomplete="current-password"
        placeholder="********"
        required
      />
      <Button type="submit" :loading="loading">
        <LogIn class="h-4 w-4" />
        <span>{{ loading ? "Connexion..." : "Se connecter" }}</span>
      </Button>
    </form>

    <div class="mt-3 grid gap-3 sm:grid-cols-2">
      <Button variant="secondary" :loading="checking" @click="verifySession">
        <ShieldCheck class="h-4 w-4" />
        <span>{{ checking ? "Vérification..." : "Vérifier API" }}</span>
      </Button>
      <Button variant="danger" @click="logout">
        <LogOut class="h-4 w-4" />
        <span>Déconnexion</span>
      </Button>
    </div>

    <p v-if="successMessage" class="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
      {{ successMessage }}
    </p>
    <p v-if="errorMessage" class="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
      {{ errorMessage }}
    </p>

    <div class="mt-5">
      <DebugPanel :source="tokenSource" :api-status="apiStatus" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { LogIn, LogOut, ShieldCheck } from "lucide-vue-next";
import Button from "@/components/ui/Button.vue";
import InputField from "@/components/ui/InputField.vue";
import DebugPanel from "@/components/auth/DebugPanel.vue";
import StatusBadge from "@/components/auth/StatusBadge.vue";
import { useAuth } from "@/composables/useAuth";

const {
  email,
  password,
  userEmail,
  loading,
  checking,
  connectionStatus,
  tokenSource,
  apiStatus,
  successMessage,
  errorMessage,
  login,
  logout,
  verifySession,
} = useAuth();
</script>
