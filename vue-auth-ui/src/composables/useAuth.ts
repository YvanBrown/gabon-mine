import { computed, onMounted, ref } from "vue";
import { authApi } from "@/services/authApi";

const ACCESS_TOKEN_KEY = "odg_access_token";
const REFRESH_TOKEN_KEY = "odg_refresh_token";
const USER_EMAIL_KEY = "odg_user_email";

const getSessionValue = (key: string): string | null => {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
};

const setSessionValue = (key: string, value: string | null) => {
  try {
    if (!value) {
      window.sessionStorage.removeItem(key);
      return;
    }
    window.sessionStorage.setItem(key, value);
  } catch {
    // no-op
  }
};

// ── Shared singleton state (module scope) ─────────────────────────
// All composable instances share the same reactive state so that a
// login from LoginCard is immediately visible in App.vue.
const _accessToken  = ref<string | null>(getSessionValue(ACCESS_TOKEN_KEY));
const _refreshToken = ref<string | null>(getSessionValue(REFRESH_TOKEN_KEY));
const _userEmail    = ref<string | null>(getSessionValue(USER_EMAIL_KEY));
const _checking     = ref(false);

const _effectiveAccessToken = computed(() =>
  (import.meta.env.VITE_API_TOKEN as string | undefined) || _accessToken.value
);

const _isConnected = computed(() =>
  Boolean(_userEmail.value && _effectiveAccessToken.value)
);
// ──────────────────────────────────────────────────────────────────

export const useAuth = () => {
  const email = ref<string>("");
  const password = ref<string>("");

  // Expose shared refs with local aliases
  const accessToken  = _accessToken;
  const refreshToken = _refreshToken;
  const userEmail    = _userEmail;
  const checking     = _checking;

  const loading = ref(false);
  const errorMessage = ref("");
  const successMessage = ref("");
  const apiStatus = ref<"ok" | "unknown" | "error">("unknown");

  const tokenSource = computed<"env" | "session" | "none">(() => {
    if (import.meta.env.VITE_API_TOKEN) return "env";
    if (accessToken.value) return "session";
    return "none";
  });

  const effectiveAccessToken = _effectiveAccessToken;
  const isConnected = _isConnected;

  const connectionStatus = computed<"connected" | "disconnected" | "loading">(() => {
    if (loading.value || checking.value) return "loading";
    return isConnected.value ? "connected" : "disconnected";
  });

  const setMessages = (success = "", error = "") => {
    successMessage.value = success;
    errorMessage.value = error;
  };

  const clearSession = () => {
    accessToken.value = null;
    refreshToken.value = null;
    userEmail.value = null;
    setSessionValue(ACCESS_TOKEN_KEY, null);
    setSessionValue(REFRESH_TOKEN_KEY, null);
    setSessionValue(USER_EMAIL_KEY, null);
  };

  const verifySession = async () => {
    if (!effectiveAccessToken.value) {
      apiStatus.value = "unknown";
      return;
    }

    checking.value = true;
    setMessages();

    try {
      const profile = await authApi.me(effectiveAccessToken.value);
      userEmail.value = (profile.email as string) || userEmail.value || null;
      apiStatus.value = "ok";
      setSessionValue(USER_EMAIL_KEY, userEmail.value);
    } catch {
      apiStatus.value = "error";

      if (!import.meta.env.VITE_API_TOKEN && refreshToken.value) {
        try {
          const refreshed = await authApi.refresh(refreshToken.value);
          if (!refreshed.access_token) throw new Error("Missing refreshed access token");
          accessToken.value = refreshed.access_token;
          setSessionValue(ACCESS_TOKEN_KEY, refreshed.access_token);
          if (refreshed.refresh_token) {
            refreshToken.value = refreshed.refresh_token;
            setSessionValue(REFRESH_TOKEN_KEY, refreshed.refresh_token);
          }

          const profile = await authApi.me(refreshed.access_token);
          userEmail.value = (profile.email as string) || userEmail.value || null;
          apiStatus.value = "ok";
          setSessionValue(USER_EMAIL_KEY, userEmail.value);
        } catch {
          clearSession();
        }
      } else if (!import.meta.env.VITE_API_TOKEN) {
        clearSession();
      }
    } finally {
      checking.value = false;
    }
  };

  const login = async () => {
    loading.value = true;
    setMessages();

    try {
      const response = await authApi.login({
        email: email.value.trim(),
        password: password.value,
      });

      accessToken.value = response.access_token;
      refreshToken.value = response.refresh_token;
      userEmail.value = (response.user?.email as string) || email.value.trim();

      setSessionValue(ACCESS_TOKEN_KEY, response.access_token);
      setSessionValue(REFRESH_TOKEN_KEY, response.refresh_token);
      setSessionValue(USER_EMAIL_KEY, userEmail.value);

      apiStatus.value = "ok";
      setMessages("Connexion réussie.");
      password.value = "";
    } catch (error) {
      const message = error instanceof Error ? error.message : "Connexion impossible.";
      setMessages("", message);
      apiStatus.value = "error";
    } finally {
      loading.value = false;
    }
  };

  const logout = () => {
    clearSession();
    setMessages("Déconnexion effectuée.");
    apiStatus.value = "unknown";
  };

  onMounted(() => {
    void verifySession();
  });

  return {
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
    isConnected,
    login,
    logout,
    verifySession,
  };
};
