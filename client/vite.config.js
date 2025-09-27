import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      usePolling: true, // Helps detect file changes reliably
    },
    port: 5173, // Optional: explicitly set your dev port
    open: true, // Optional: auto-open browser on dev start
  },
});