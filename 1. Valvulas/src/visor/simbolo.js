// Símbolo ISO 1219-1 de la válvula, generado desde FUNCIONES (las mismas conexiones que
// usa la animación). La casilla de la posición actual se resalta.
import { FUNCIONES } from '../nucleo/funciones.js';
import { COLORES } from './panel.js';

const POS_X5 = { 5: 0.2, 1: 0.5, 3: 0.8, 4: 0.3, 2: 0.7 }; // posición relativa en la casilla
const ARRIBA = new Set(['4', '2']);

/**
 * @param {import('./panel.js').Panel} p
 * @param {object} ref  referencia (funcion, reposicion, pilotaje, tipo)
 * @param {Record<string,number>} posiciones  posición actual por segmento (−1, 0, 1) o null
 * @param {{x:number,y:number,w:number,h:number}} caja  zona del panel en mm
 */
export function dibujarSimbolo(p, ref, posiciones, caja) {
  const f = FUNCIONES[ref.funcion];
  if (!f) {
    p.parrafo('Válvula servopilotada de 3/2 vías (ISO 15218): su símbolo depende de la válvula principal.', caja.x, caja.y + 30, caja.w, 26, { color: COLORES.tenue });
    return;
  }
  if (f.vias === '2x 3/2') {
    const w = caja.w / 2 - 10;
    const [s14, s12] = f.segmentos;
    valvula(p, ref, f, [s14], posiciones, { ...caja, w }, ['5', '4', '1'], '14');
    valvula(p, ref, f, [s12], posiciones, { ...caja, x: caja.x + w + 20, w }, ['1', '2', '3'], '12');
    return;
  }
  valvula(p, ref, f, f.segmentos, posiciones, caja, ['5', '4', '1', '2', '3'], null);
}

function valvula(p, ref, f, segmentos, posiciones, caja, puertos, soloLado) {
  const c = p.ctx;
  const k = p.k;
  const seg = segmentos[0];
  const ordenPos = f.posiciones === 3 ? [1, 0, -1] : [1, 0];
  const nCasillas = ordenPos.length;
  const act = 34; // ancho de cada accionamiento
  const lado = Math.min((caja.w - 2 * act - 10) / nCasillas, caja.h - 64);
  const x0 = caja.x + act + 5 + (caja.w - 2 * act - 10 - lado * nCasillas) / 2;
  const y0 = caja.y + 30;
  const posActual = posiciones?.[seg.id];
  const casillaPuertos = f.posiciones === 3 ? 1 : 1; // los puertos se dibujan en la casilla de reposo
  const xs = puertos.length === 5 ? POS_X5 : soloLado === '14' ? { 5: 0.2, 1: 0.8, 4: 0.5 } : { 1: 0.2, 3: 0.8, 2: 0.5 };
  const arriba = (q) => (puertos.length === 5 ? ARRIBA.has(q) : q === (soloLado === '14' ? '4' : '2'));

  c.lineWidth = 2.2 * k;
  ordenPos.forEach((pos, i) => {
    const x = x0 + i * lado;
    const resaltada = posActual !== undefined && Math.round(posActual) === pos;
    p.rect(x, y0, lado, lado, 0, resaltada ? 'rgba(47,140,255,0.28)' : null, resaltada ? COLORES.acento : '#dfe6ee');
    // conexiones de esta posición
    const est = seg.estados[pos];
    const usados = new Set();
    for (const [par, abierto] of Object.entries(est)) {
      if (!abierto) continue;
      const [a, b] = par.split('-');
      usados.add(a);
      usados.add(b);
      // Sentido: desde 1 hacia trabajo; desde trabajo hacia escape.
      let de = a;
      let a2 = b;
      if (b === '1' || ((a === '3' || a === '5') && (b === '2' || b === '4'))) [de, a2] = [b, a];
      flecha(p, x + lado * xs[de], arriba(de) ? y0 + 4 : y0 + lado - 4, x + lado * xs[a2], arriba(a2) ? y0 + 4 : y0 + lado - 4);
    }
    for (const q of puertos) {
      if (usados.has(q)) continue;
      const qx = x + lado * xs[q];
      const ya = arriba(q) ? y0 : y0 + lado;
      const yb = arriba(q) ? y0 + lado * 0.22 : y0 + lado * 0.78;
      linea(p, qx, ya, qx, yb);
      linea(p, qx - lado * 0.07, yb, qx + lado * 0.07, yb);
    }
    // conexiones exteriores y numeración en la casilla de reposo
    if (pos === 0 && i === casillaPuertos) {
      for (const q of puertos) {
        const qx = x + lado * xs[q];
        const ya = arriba(q) ? y0 : y0 + lado;
        const yb = arriba(q) ? y0 - 14 : y0 + lado + 14;
        linea(p, qx, ya, qx, yb);
        p.texto(q, qx + 4, arriba(q) ? y0 - 6 : y0 + lado + 34, 26, { color: COLORES.tenue });
      }
    }
  });
  // Accionamientos: izquierda = 14 (o el lado 14 de la 3/2), derecha = 12 o reposición.
  const izq = { x: x0 - act, y: y0 + lado * 0.3, w: act - 4, h: lado * 0.4 };
  const der = { x: x0 + lado * nCasillas + 4, y: y0 + lado * 0.3, w: act - 4, h: lado * 0.4 };
  const neumatico = ref.tipo === 'valvula-neumatica' || ref.serie === 'VSPA';
  const senalIzq = soloLado ? soloLado : '14';
  accionamiento(p, izq, neumatico ? 'neumatico' : 'solenoide', 'izq');
  // Número de la señal junto a cada accionamiento (ISO 1219: 14 a la izquierda, 12 a la derecha)
  p.texto(senalIzq, izq.x - 2, izq.y + izq.h + 30, 26, { color: COLORES.tenue, alinear: 'left' });
  if (soloLado || f.senales.length === 1) accionamiento(p, der, ref.reposicion?.toLowerCase().includes('mecán') ? 'muelle' : 'muelleNeumatico', 'der');
  else {
    accionamiento(p, der, neumatico ? 'neumatico' : 'solenoide', 'der');
    if (f.posiciones === 3) accionamiento(p, { ...der, x: der.x + act * 0.0, y: der.y + lado * 0.42, h: lado * 0.2 }, 'muelle', 'der');
    p.texto('12', der.x + der.w + 2, der.y + der.h + 30, 26, { color: COLORES.tenue, alinear: 'right' });
  }
  if (f.posiciones === 3) accionamiento(p, { ...izq, y: izq.y + lado * 0.42, h: lado * 0.2 }, 'muelle', 'izq');
}

function linea(p, x1, y1, x2, y2) {
  const c = p.ctx;
  c.strokeStyle = '#dfe6ee';
  c.beginPath();
  c.moveTo(x1 * p.k, y1 * p.k);
  c.lineTo(x2 * p.k, y2 * p.k);
  c.stroke();
}

function flecha(p, x1, y1, x2, y2) {
  linea(p, x1, y1, x2, y2);
  const c = p.ctx;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const t = 9;
  c.fillStyle = '#dfe6ee';
  c.beginPath();
  c.moveTo(x2 * p.k, y2 * p.k);
  c.lineTo((x2 - t * Math.cos(a - 0.4)) * p.k, (y2 - t * Math.sin(a - 0.4)) * p.k);
  c.lineTo((x2 - t * Math.cos(a + 0.4)) * p.k, (y2 - t * Math.sin(a + 0.4)) * p.k);
  c.closePath();
  c.fill();
}

function accionamiento(p, r, tipo, lado) {
  const c = p.ctx;
  const k = p.k;
  c.strokeStyle = '#dfe6ee';
  const xIn = lado === 'izq' ? r.x + r.w : r.x;
  const xOut = lado === 'izq' ? r.x : r.x + r.w;
  if (tipo === 'solenoide') {
    p.rect(r.x, r.y, r.w, r.h, 0, null, '#dfe6ee');
    linea(p, r.x + r.w * 0.25, r.y + r.h, r.x + r.w * 0.75, r.y);
  } else if (tipo === 'neumatico') {
    // triángulo de pilotaje con línea de señal discontinua
    c.setLineDash([5 * k, 4 * k]);
    linea(p, xOut, r.y + r.h / 2, xIn, r.y + r.h / 2);
    c.setLineDash([]);
    c.fillStyle = '#dfe6ee';
    c.beginPath();
    const d = lado === 'izq' ? 1 : -1;
    c.moveTo(xIn * k, (r.y + r.h / 2) * k);
    c.lineTo((xIn - d * 10) * k, (r.y + r.h / 2 - 6) * k);
    c.lineTo((xIn - d * 10) * k, (r.y + r.h / 2 + 6) * k);
    c.closePath();
    c.fill();
  } else {
    // muelle (zigzag); el neumático lleva además la línea de pilotaje interna
    c.beginPath();
    const n = 5;
    for (let i = 0; i <= n; i++) {
      const x = xIn + ((xOut - xIn) * i) / n;
      const y = r.y + (i % 2 ? 0 : r.h);
      if (i === 0) c.moveTo(x * k, (r.y + r.h / 2) * k);
      c.lineTo(x * k, y * k);
    }
    c.stroke();
    if (tipo === 'muelleNeumatico') {
      c.setLineDash([4 * k, 4 * k]);
      linea(p, xOut, r.y + r.h + 6, xIn, r.y + r.h + 6);
      c.setLineDash([]);
    }
  }
}
