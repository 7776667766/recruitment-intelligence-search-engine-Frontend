/// <reference types="vitest" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  // Adding the proxy configuration
  server: {
    proxy: {
      // Proxy API requests to the backend
      "/api": "http://209.105.243.7:1011",
    },
  },

  // Vitest configuration (tests setup)
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/__tests__/setup.js",
  },
});
