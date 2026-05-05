<template>
  <!-- Vérification de session en cours -->
  <div v-if="checking" class="auth-checking">
    <div class="auth-checking__spinner" />
    <p class="auth-checking__label">Vérification de la session…</p>
  </div>

  <!-- Carte WebGIS si connecté -->
  <MapPage v-else-if="isConnected" />

  <!-- Page de connexion sinon -->
  <AuthPage v-else />
</template>

<script setup lang="ts">
import { useAuth } from "@/composables/useAuth";
import MapPage  from "@/pages/MapPage.vue";
import AuthPage from "@/pages/AuthPage.vue";

const { isConnected, checking } = useAuth();
</script>

<style scoped>
.auth-checking {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100svh;
  background: #050d1a;
  gap: 14px;
}

.auth-checking__spinner {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2.5px solid rgba(201, 168, 76, 0.2);
  border-top-color: #C9A84C;
  animation: spin 0.8s linear infinite;
}

.auth-checking__label {
  font-size: 0.8rem;
  color: #5a7090;
  letter-spacing: 0.04em;
}

@keyframes spin { to { transform: rotate(360deg); } }
</style>
