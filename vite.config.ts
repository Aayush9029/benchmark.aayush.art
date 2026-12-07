import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        library: resolve(__dirname, "index.html"),
        culture: resolve(__dirname, "culture/index.html"),
      },
    },
  },
});
