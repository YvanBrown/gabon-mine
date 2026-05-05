/**
 * Vite plugin - Auth Proxy
 *
 * - Connects to the API on dev server start
 * - Auto-refreshes token every 25 min (before the 30 min expiry)
 * - Token is injected via Vite proxy proxyReq event (native http-proxy)
 */

import type { Plugin } from "vite";

interface AuthProxyPluginOptions {
  loginUrl: string;
  email: string;
  password: string;
}

/** Shared container - reference is captured by the Vite proxy configure closure */
export interface TokenHolder {
  token: string | null;
}

export function createAuthProxyPlugin(options: AuthProxyPluginOptions): {
  plugin: Plugin;
  tokenHolder: TokenHolder;
} {
  const tokenHolder: TokenHolder = { token: null };
  let refreshTimer: ReturnType<typeof setTimeout> | null = null;

  const green = (s: string) => `\x1b[32m${s}\x1b[0m`;
  const red   = (s: string) => `\x1b[31m${s}\x1b[0m`;
  const dim   = (s: string) => `\x1b[2m${s}\x1b[0m`;

  async function fetchToken(): Promise<void> {
    const res = await fetch(options.loginUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email: options.email, password: options.password }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Login failed (${res.status}): ${body}`);
    }
    const data = (await res.json()) as { access_token: string };
    tokenHolder.token = data.access_token;
  }

  function scheduleRefresh() {
    if (refreshTimer) clearTimeout(refreshTimer);
    refreshTimer = setTimeout(async () => {
      try {
        await fetchToken();
        console.log(`\n  ${green("[auth-proxy]")} Token refreshed ${dim("(next refresh in 25 min)")}\n`);
      } catch (err) {
        console.error(`\n  ${red("[auth-proxy]")} Refresh failed:`, err, "\n");
      }
      scheduleRefresh();
    }, 25 * 60 * 1000);
  }

  const plugin: Plugin = {
    name: "vite-auth-proxy",

    async configureServer() {
      try {
        await fetchToken();
        scheduleRefresh();
        console.log(
          `\n  ${green("[auth-proxy]")} Connected to API ${dim("(auto-refresh every 25 min)")}\n`
        );
      } catch (err) {
        console.error(
          `\n  ${red("[auth-proxy]")} Cannot connect to API:`,
          err,
          "\n  -> Check BACKEND_AUTH_EMAIL / BACKEND_AUTH_PASSWORD in .env\n"
        );
      }
    },
  };

  return { plugin, tokenHolder };
}