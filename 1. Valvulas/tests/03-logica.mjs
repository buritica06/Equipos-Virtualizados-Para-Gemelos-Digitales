// Fase 4.3 — Lógica: la animación (posición real de las juntas de la corredera) reproduce
// la tabla de verdad que dan los símbolos del catálogo, para cada función y tamaño.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { FUNCIONES, TABLA_CATALOGO } from '../src/nucleo/funciones.js';
import { SimuladorValvula } from '../src/nucleo/simulador.js';

export const fase = '3. Lógica';

const clave = (f) => JSON.stringify([...f].sort());
const txt = (f) => (f.length ? f.map(([a, b]) => `${a}→${b}`).join(' ') : 'todo cerrado');

/** Lleva el simulador a la posición «previa» de la fila y aplica sus señales. */
function simularFila(sim, fila) {
  sim.reiniciar();
  if (fila.previa === 1) {
    sim.setSenal('14', true);
    while (sim.enMovimiento) sim.paso(0.005);
    sim.setSenal('14', false);
    while (sim.enMovimiento) sim.paso(0.005);
  }
  let solape = false;
  // Las señales de la fila llegan a la vez (así se lee la tabla del catálogo).
  sim.setSenales({ 14: !!fila.senales['14'], 12: !!fila.senales['12'] });
  let pasos = 0;
  while (sim.enMovimiento && pasos++ < 100000) {
    sim.paso(0.002);
    // Durante el recorrido: ¿llega a comunicarse la alimentación 1 con un escape?
    for (const g of sim.conexiones().grupos) if (g.includes('1') && (g.includes('3') || g.includes('5'))) solape = true;
  }
  return { flujos: sim.conexiones().flujos, solape };
}

export async function ejecutar({ raiz }) {
  const datos = JSON.parse(await readFile(path.join(raiz, 'data/valvulas.json'), 'utf8'));
  const r = [];
  const filas = [];
  let fallos = 0;
  let total = 0;
  const solapes = new Set();
  for (const T of [18, 26]) {
    for (const funcion of Object.keys(FUNCIONES)) {
      const ref = { funcion, tamano_mm: T, tiempos_ms: { conmutacion: 10 } };
      const sim = new SimuladorValvula(ref, datos);
      for (const fila of TABLA_CATALOGO[funcion]) {
        total++;
        const { flujos, solape } = simularFila(sim, fila);
        const bien = clave(flujos.map((f) => f.join('-'))) === clave(fila.flujos.map((f) => f.join('-')));
        if (!bien) fallos++;
        if (solape) solapes.add(`${funcion} ${T} mm`);
        const sen = ['14', '12'].filter((s) => fila.senales[s]).join('+') || 'ninguna';
        filas.push({ T, funcion, senales: sen, previa: fila.previa ?? '—', catalogo: txt(fila.flujos), animacion: txt(flujos), ok: bien });
      }
    }
  }
  r.push({ id: 'L1', nombre: 'Tabla de verdad por tipo de válvula = posición final de la corredera animada', ok: fallos === 0, detalle: `${total - fallos}/${total} casos (9 funciones × 2 tamaños × combinaciones de señales y estado previo)` });

  // Biestables: memoria y prioridad
  const sim = new SimuladorValvula({ funcion: 'B52', tamano_mm: 18, tiempos_ms: { conmutacion: 10 } }, datos);
  sim.setSenal('14', true);
  while (sim.enMovimiento) sim.paso(0.01);
  sim.setSenal('14', false);
  while (sim.enMovimiento) sim.paso(0.01);
  const memoria = sim.objetivo.spool === 1;
  const d52 = new SimuladorValvula({ funcion: 'D52', tamano_mm: 18, tiempos_ms: { conmutacion: 10 } }, datos);
  d52.setSenal('12', true);
  d52.setSenal('14', true);
  while (d52.enMovimiento) d52.paso(0.01);
  r.push({ id: 'L2', nombre: 'Biestable B52 conserva la posición sin señal; D52 obedece a la señal 14 dominante', ok: memoria && d52.objetivo.spool === 1, detalle: `B52 tras soltar 14: posición ${sim.objetivo.spool}; D52 con 14+12: posición ${d52.objetivo.spool}` });

  // Tiempos: la animación usa el tiempo del catálogo × cámara lenta
  const ref546769 = datos.referencias['546769'] ?? Object.values(datos.referencias).find((x) => x.articulo === '546769');
  const s2 = new SimuladorValvula(ref546769, datos);
  s2.setSenal('14', true);
  let t = 0;
  while (s2.enMovimiento) {
    s2.paso(0.001);
    t += 0.001;
  }
  const esperado = (ref546769.tiempos_ms.conmutacion * s2.camaraLenta) / 1000;
  r.push({ id: 'L3', nombre: 'Duración de la conmutación animada = tiempo del catálogo × cámara lenta', ok: Math.abs(t - esperado) < 0.01, detalle: `546769: ${ref546769.tiempos_ms.conmutacion} ms × ${s2.camaraLenta} = ${esperado.toFixed(2)} s; animación ${t.toFixed(3)} s` });

  return {
    resultados: r,
    anexos: { tabla: filas, solapes: [...solapes] },
  };
}
