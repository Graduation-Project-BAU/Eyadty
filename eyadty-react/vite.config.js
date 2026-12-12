import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ command, mode }) => {
  const environment = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
  if (command === 'build' && environment.RENDER === 'true') {
    let api;
    try { api = new URL(environment.VITE_API_BASE_URL); } catch { /* Validated below. */ }
    if (!api || api.protocol !== 'https:' || api.hostname === 'localhost' ||
        !/^\/api\/?$/.test(api.pathname) || api.search || api.hash) {
      throw new Error('Set VITE_API_BASE_URL to the deployed HTTPS backend URL ending in /api before building on Render.');
    }
  }
  return {
    plugins: [react(), tailwindcss()],
    server: { host: '127.0.0.1' },
  };
});
