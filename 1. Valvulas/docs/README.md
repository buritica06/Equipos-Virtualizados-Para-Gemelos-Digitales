# Gemelo digital WebXR · Electroválvulas Festo VSVA / VSPA / VSCS (ISO 15407-1)

MEC42 · Estación de giro temporizado. Versión publicada (sin instalar nada): https://buritica06.github.io/Equipos-Virtualizados-Para-Gemelos-Digitales/valvulas/

Abarca 338 referencias del catálogo (57 geometrías × 3 LOD). Funciona en escritorio, en VR y en MR (passthrough) con Meta Quest 3S, usando mandos o manos.

## Puesta en marcha (4 pasos)

1. **Instalar** (solo la primera vez; requiere Node ≥ 20), desde la carpeta `1. Valvulas`:
   ```powershell
   cd "1. Valvulas"
   npm install
   ```
2. **Arrancar el servidor HTTPS** en la red local:
   ```powershell
   npm run dev
   ```
   La consola muestra `Local: https://localhost:5173/` y `Network: https://<IP-del-PC>:5173/`.
3. **Abrir en el Quest 3S** con el navegador Meta Horizon, por una de estas vías:
   - **Wi-Fi:** con el visor en la misma red, abre `https://<IP-del-PC>:5173/`. El certificado es autofirmado: pulsa «Avanzado → Continuar».
   - **Cable USB:** activa el modo desarrollador del visor y ejecuta en el PC:
     ```powershell
     adb reverse tcp:5173 tcp:5173
     ```
     Después abre `https://localhost:5173/` en el visor.

   Pulsa **«Entrar en VR»** o **«Entrar en MR (passthrough)»**.
4. **Verificar** (opcional):
   ```powershell
   npm run gauntlet
   ```
   El informe se escribe en `docs/reporte_gauntlet.md` y las capturas en `docs/evidencias/`.

## Uso

| Acción | Mandos | Manos | Escritorio |
|---|---|---|---|
| Pulsar botones y elegir opciones | Gatillo con el rayo | Pellizco con el rayo | Clic |
| Agarrar y mover la válvula | Gatillo o agarre sobre la válvula | Pellizco sobre la válvula | — |
| Escalar y girar | Agarrar con los dos mandos y separar o girar | Pellizcar con las dos manos | Rueda y arrastre |
| Colocar sobre la mesa (MR) | Apuntar a la mesa y pulsar el gatillo | Igual, con pellizco | — |

- **Panel izquierdo:** bobinas 14 y 12 (mueven la corredera, encienden el LED y muestran el flujo de aire), vista explosionada, plano de corte, flujo, quiz y reinicio.
- **Panel derecho:**
  - ficha técnica con el símbolo ISO 1219 animado;
  - selector de referencias con filtros: estación, serie, tamaño y función.
- **Despiece CAD (546697):** la referencia **546697 VSVA-B-B52-H-A2-1C1** está modelada en detalle, montada como en la pág. 3 del catálogo: placa base NAS-1/8-02-VDMA, racores, silenciadores, tapones y cajas KMEB con cable. Ábrela con `?ref=546697` o desde «Referencias» (filtro «Estación», marcada «· despiece CAD»).
  - La pestaña **Despiece** lista las 29 posiciones. «Ver despiece» separa las piezas y muestra su número.
  - En escritorio se dibujan las aristas, estilo CAD.
- **Quiz:** preguntas como «Señala el puerto 4» (se apunta a la boca del puerto) o «¿Qué pasa al soltar la bobina 14?».

## Estructura

| Carpeta o archivo | Contenido |
|---|---|
| `data/valvulas.json` | Datos extraídos del catálogo, con su página (`npm run extraer`) |
| `docs/pendientes.md` | Datos que el catálogo no da y supuestos de modelado |
| `models/<modelo>/LOD{0,1,2}.glb` | Geometría procedural, meshopt y KTX2 (`npm run modelos`) |
| `src/nucleo/` | Funciones neumáticas, geometría y simulador (sin navegador) |
| `src/visor/` | Visor Three.js y WebXR |
| `tests/`, `scripts/gauntlet.mjs` | Pruebas de datos, geometría, lógica, rendimiento y WebXR (emulador IWER) |

> Sin visor puedes probar el emulador en el PC: `https://localhost:5173/?emulador=quest3`.
