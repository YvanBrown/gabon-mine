import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { createAuthProxyPlugin } from "./vite-auth-proxy-plugin";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = (env.VITE_API_PROXY_TARGET || "https://api.ogoouedigital.tech").replace(/\/+$/, "");
  const marketProxyTarget = (
    env.VITE_MARKET_PROXY_TARGET || "https://gabon-mine-explore-main.vercel.app"
  ).replace(/\/+$/, "");

  const { plugin: authPlugin, tokenHolder } = mode === "development"
    ? createAuthProxyPlugin({
        loginUrl: `${apiTarget}/api/auth/login`,
        email: env.BACKEND_AUTH_EMAIL || "",
        password: env.BACKEND_AUTH_PASSWORD || "",
      })
    : { plugin: null, tokenHolder: { token: null } };

  const injectAuthHeader = (proxy: import("http-proxy")) => {
    proxy.on("proxyReq", (proxyReq, req) => {
      const requestPath = req.url || "";
      const isAuthRoute =
        requestPath.includes("/auth/login") || requestPath.includes("/auth/refresh");
      if (isAuthRoute) return;

      if (tokenHolder.token) {
        // Override to guarantee auth on protected backend routes in local dev.
        proxyReq.setHeader("Authorization", `Bearer ${tokenHolder.token}`);
      }
    });
  };

  return {
    optimizeDeps: {
      include: ["mapbox-gl"],
    },
    server: {
      host: "::",
      port: 8080,
      proxy: {
        "/api/backend": {
          target: apiTarget,
          changeOrigin: true,
          followRedirects: true,
          rewrite: (p) => p.replace(/^\/api\/backend/, "/api"),
          configure: injectAuthHeader,
        },
        "/backend": {
          target: apiTarget,
          changeOrigin: true,
          followRedirects: true,
          rewrite: (p) => p.replace(/^\/backend/, "/api"),
          configure: injectAuthHeader,
        },
        "/api/yahoo": {
          target: "https://query1.finance.yahoo.com",
          changeOrigin: true,
          followRedirects: true,
          rewrite: (p) => p.replace(/^\/api\/yahoo/, ""),
        },
        "/api/market": {
          target: marketProxyTarget,
          changeOrigin: true,
          followRedirects: true,
        },
      },
    },
    build: {
      minify: "esbuild",
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ["react", "react-dom", "react-router-dom"],
            ui: ["framer-motion", "@radix-ui/react-dialog", "@radix-ui/react-dropdown-menu"],
          },
        },
      },
    },
    plugins: [
      react(),
      mode === "development" && componentTagger(),
      authPlugin,
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
