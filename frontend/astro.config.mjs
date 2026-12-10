import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// Sitio estático (HTML por página) con React solo en las "islas" interactivas
export default defineConfig({
  site: 'https://arquitecturaserviciosgenerales.com',
  integrations: [react()],
  // Cada página sale como archivo .html (servicios/area-legal.html): Cloudflare la sirve en /servicios/area-legal
  build: { format: 'file' },
  trailingSlash: 'never',
});
