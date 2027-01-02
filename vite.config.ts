import { copyFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function spaRouteHtmlCopies(): Plugin {
  const routes = ['admin', 'gallery', 'order'];
  return {
    name: 'spa-route-html-copies',
    closeBundle() {
      const distDir = resolve(process.cwd(), 'dist');
      const indexHtml = resolve(distDir, 'index.html');
      for (const route of routes) {
        const routeDir = resolve(distDir, route);
        mkdirSync(routeDir, { recursive: true });
        copyFileSync(indexHtml, resolve(routeDir, 'index.html'));
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), spaRouteHtmlCopies()],
});
