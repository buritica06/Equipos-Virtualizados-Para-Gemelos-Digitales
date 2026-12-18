// Atlas de marcas grabadas (numeración ISO de puertos) generado sin dependencias:
// fuente de mapa de bits 5×7 escalada, dígito claro con contorno oscuro y fondo transparente.
import { MARCAS, ATLAS } from '../src/nucleo/geometria.js';

const FUENTE = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
};

export const CELDA = { ancho: 128, alto: 64 };

/** @returns {{width:number,height:number,data:Uint8Array}} RGBA8 */
export function generarAtlas() {
  const W = CELDA.ancho * ATLAS.columnas;
  const H = CELDA.alto * ATLAS.filas;
  const data = new Uint8Array(W * H * 4);
  const escala = 7; // 5×7 → 35×49 px por dígito
  const set = (x, y, r, g, b, a) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 4;
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = a;
  };
  MARCAS.forEach((texto, idx) => {
    const cx = (idx % ATLAS.columnas) * CELDA.ancho;
    const cy = Math.floor(idx / ATLAS.columnas) * CELDA.alto;
    const anchoTexto = texto.length * 5 * escala + (texto.length - 1) * escala;
    const ox = cx + Math.round((CELDA.ancho - anchoTexto) / 2);
    const oy = cy + Math.round((CELDA.alto - 7 * escala) / 2);
    const mascara = new Set();
    [...texto].forEach((ch, k) => {
      const filas = FUENTE[ch];
      for (let fy = 0; fy < 7; fy++)
        for (let fx = 0; fx < 5; fx++)
          if (filas[fy][fx] === '1')
            for (let dy = 0; dy < escala; dy++)
              for (let dx = 0; dx < escala; dx++) mascara.add(`${ox + k * 6 * escala + fx * escala + dx},${oy + fy * escala + dy}`);
    });
    // contorno de 3 px
    for (const p of mascara) {
      const [x, y] = p.split(',').map(Number);
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (!mascara.has(`${x + dx},${y + dy}`)) set(x + dx, y + dy, 10, 12, 16, 255);
    }
    for (const p of mascara) {
      const [x, y] = p.split(',').map(Number);
      set(x, y, 236, 238, 240, 255);
    }
  });
  return { width: W, height: H, data };
}
