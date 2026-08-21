import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const createProxyRule = () => ({
  target: "http://127.0.0.1:8000",
  changeOrigin: true,
  bypass: (req) => {
    // If the browser is requesting an HTML page for SPA navigation, don't proxy to backend
    if (req.headers.accept && req.headers.accept.includes("text/html")) {
      return "/index.html";
    }
  },
});

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/auth": createProxyRule(),
      "/users": createProxyRule(),
      "/projects": createProxyRule(),
      "/prompts": createProxyRule(),
      "/prompt-versions": createProxyRule(),
      "/test-cases": createProxyRule(),
      "/rubrics": createProxyRule(),
      "/eval-runs": createProxyRule(),
      "/eval-results": createProxyRule(),
    },
  },
});
