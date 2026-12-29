import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Serves Vercel-compatible /api/chat locally inside `vite dev` without exposing
 * non-VITE_* server secrets to browser JS bundles.
 * Syncs non-VITE_* variables from `.env*` on boot and on `/api/chat` requests so
 * editing `.env.local` applies immediately without stale startup cache.
 */
function koraServerApiPlugin() {
  return {
    name: 'kora-local-api-middleware',
    configureServer(server) {
      const envDir = server.config.envDir || server.config.root || process.cwd();
      const shellLockedKeys = new Set(
        Object.keys(process.env).filter(
          (key) => !key.startsWith('VITE_') && Boolean(process.env[key]?.trim()),
        ),
      );

      const syncServerEnv = () => {
        const envVars = loadEnv(server.config.mode, envDir, '');
        for (const [key, val] of Object.entries(envVars)) {
          if (!key.startsWith('VITE_') && !shellLockedKeys.has(key)) {
            process.env[key] = val;
          }
        }
      };

      syncServerEnv();

      server.middlewares.use('/api/chat', async (req, res, next) => {
        try {
          syncServerEnv();
          const mod = await server.ssrLoadModule('/api/chat.js');
          await mod.default(req, res);
        } catch (err) {
          next(err);
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), koraServerApiPlugin()],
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
    testTimeout: 15000,
    setupFiles: ['./src/test/setup.js'],
  },
});
