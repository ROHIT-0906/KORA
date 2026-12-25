import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('/react-dom/') || id.includes('/react/') || id.includes('/scheduler/')) {
              return 'vendor-react';
            }
            if (id.includes('/gsap/') || id.includes('/@gsap/react/') || id.includes('/lenis/')) {
              return 'vendor-scroll-motion';
            }
            if (id.includes('/motion/') || id.includes('/framer-motion/')) {
              return 'vendor-ui-motion';
            }
            if (id.includes('/lucide-react/')) {
              return 'vendor-icons';
            }
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setup.js'],
  },
});
