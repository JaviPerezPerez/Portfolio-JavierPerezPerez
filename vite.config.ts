import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** Huella de los .glb: al cambiar un modelo cambia su URL y nadie mezcla código nuevo con modelos en caché. */
const models = new URL('./public/models/', import.meta.url);
const hash = createHash('sha256');
for (const file of readdirSync(models).sort()) hash.update(file).update(readFileSync(new URL(file, models)));
const modelsVersion = hash.digest('hex').slice(0, 8);

export default defineConfig({
  define: { __MODELS_VERSION__: JSON.stringify(modelsVersion) },
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
