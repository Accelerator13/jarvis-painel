import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// base "./": o mesmo build funciona no GitHub Pages (/jarvis-painel/) e dentro do Jarvis (/painel/)
export default defineConfig({
  base: "./",
  plugins: [react()],
  server: {
    // npm run dev com o Jarvis aberto: o modo ao vivo usa o servidor do HUD
    proxy: { "/eventos": "http://127.0.0.1:8765", "/comando": "http://127.0.0.1:8765" },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
  },
});
