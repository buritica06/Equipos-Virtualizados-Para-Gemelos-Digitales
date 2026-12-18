import { defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { cp } from 'node:fs/promises';
import path from 'node:path';

// En desarrollo Vite sirve /models, /data y el transcodificador Basis desde la carpeta del
// proyecto. En la compilación se copian a dist/ con las mismas rutas.
function copiarRecursos() {
  let salida;
  return {
    name: 'copiar-recursos',
    apply: 'build',
    configResolved(c) {
      salida = c.build.outDir;
    },
    async closeBundle() {
      for (const dir of ['models', 'data', 'node_modules/three/examples/jsm/libs/basis'])
        await cp(path.resolve(dir), path.resolve(salida, dir), { recursive: true });
    },
  };
}

// --mode pruebas: HTTP en localhost (contexto seguro) para pruebas automáticas en este equipo.
// Por defecto: HTTPS en la red local para que el Meta Quest pueda abrir WebXR.
export default defineConfig(({ mode }) => ({
  plugins: [mode === 'pruebas' ? null : basicSsl({ name: 'gemelo-vsva' }), copiarRecursos()],
  server: mode === 'pruebas' ? { host: '127.0.0.1', port: 5174, strictPort: true } : { host: true, port: 5173, strictPort: true },
  preview: mode === 'pruebas' ? { host: '127.0.0.1', port: 5174, strictPort: true } : { host: true, port: 5173, strictPort: true },
  build: { target: 'es2022', chunkSizeWarningLimit: 1500 },
}));
