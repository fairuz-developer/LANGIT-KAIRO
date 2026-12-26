import { defineConfig } from 'vite';

export default defineConfig({
  base: './',                       // alamat relatif, jadi bisa ditaruh di folder mana pun
  server: { host: true },           // supaya HP di WiFi yang sama bisa membuka game
  build: { target: 'es2020', chunkSizeWarningLimit: 900 },
});
