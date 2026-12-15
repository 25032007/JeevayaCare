import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // Proxy /api to the backend so the browser treats both as same-origin for cookies.
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
});
