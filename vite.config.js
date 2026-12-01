import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// PHP-бэкенд: php -S 127.0.0.1:8080 -t public
// Прокси убирает CORS: браузер ходит на тот же origin, что и фронтенд.
const backend = 'http://127.0.0.1:8080';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth': backend,
      '/companies': backend,
      '/finances': backend,
    },
  },
});
