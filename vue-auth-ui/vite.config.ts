import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import path from "node:path";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = (env.VITE_API_PROXY_TARGET || "https://api.ogoouedigital.tech").replace(
    /\/+$/,
    ""
  );

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      port: 5174,
      proxy: {
        "/backend": {
          target: apiTarget,
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/backend/, "/api"),
        },
      },
    },
  };
});
