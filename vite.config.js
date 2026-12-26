import { defineConfig } from 'vite';

export default defineConfig({
  base: './',                       // alamat relatif, jadi bisa ditaruh di folder mana pun
  server: { host: true },           // supaya HP di WiFi yang sama bisa membuka game
  build: { target: ['es2020', 'safari14', 'chrome87', 'firefox78'], chunkSizeWarningLimit: 900 },
});
