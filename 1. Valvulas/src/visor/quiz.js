// Modo quiz. Las respuestas correctas salen de la misma lógica que mueve la corredera
// (funciones.js), así que nunca contradicen la animación.
import { FUNCIONES, posicionObjetivo, gruposDesdePares, flujosDesdeGrupos, PARES } from '../nucleo/funciones.js';
import { NOMBRES_PUERTO } from './valvula.js';

function flujosDe(funcion, posiciones) {
  const f = FUNCIONES[funcion];
  const abiertos = Object.fromEntries(PARES.map(([a, b]) => [`${a}-${b}`, false]));
  for (const seg of f.segmentos) Object.assign(abiertos, seg.estados[posiciones[seg.id]]);
  return flujosDesdeGrupos(gruposDesdePares(abiertos));
}

export function textoFlujos(flujos) {
  if (!flujos.length) return 'todos los puertos quedan cerrados';
  return flujos.map(([a, b]) => `${a}→${b}`).join(', ');
}

function nombreSenal(ref, s) {
  return ref.serie === 'VSPA' ? `la señal neumática ${s}` : `la bobina ${s}`;
}

/** Qué pasa al quitar la señal s después de haberla dado (desde reposo). */
export function respuestaSoltar(ref, s) {
  const f = FUNCIONES[ref.funcion];
  const reposo = Object.fromEntries(f.segmentos.map((g) => [g.id, 0]));
  const conSenal = posicionObjetivo(ref.funcion, { [s]: true }, reposo);
  const despues = posicionObjetivo(ref.funcion, {}, conSenal);
  const igual = f.segmentos.every((g) => conSenal[g.id] === despues[g.id]);
  let mov;
  if (igual) mov = 'La corredera se queda donde está (memoria biestable)';
  else if (f.posiciones === 3) mov = 'Los muelles centran la corredera';
  else mov = 'El elemento de reposición devuelve la corredera a la posición normal';
  return `${mov}: ${textoFlujos(flujosDe(ref.funcion, despues))}`;
}

const DISTRACTORES = [
  'La corredera se queda donde está (memoria biestable): 1→4, 2→3',
  'El elemento de reposición devuelve la corredera a la posición normal: 1→2, 4→5',
  'Los muelles centran la corredera: todos los puertos quedan cerrados',
  'Los muelles centran la corredera: 1→2, 1→4',
  'El elemento de reposición devuelve la corredera a la posición normal: 2→3, 4→5',
  'La válvula pasa a la otra posición: 1→4, 2→3',
];

function barajar(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export class Quiz {
  constructor() {
    this.activo = false;
    this.pregunta = null;
    this.aciertos = 0;
    this.total = 0;
    this.retro = '';
    this.respondida = false;
  }

  iniciar(ref) {
    this.activo = true;
    this.aciertos = 0;
    this.total = 0;
    this.nueva(ref);
  }

  terminar() {
    this.activo = false;
    this.pregunta = null;
  }

  generadores(ref) {
    const g = [];
    const f = FUNCIONES[ref.funcion];
    g.push(() => {
      const k = barajar(['1', '2', '3', '4', '5'])[0];
      return { tipo: 'puerto', texto: `Señala el puerto ${k} (${NOMBRES_PUERTO[k]}) en la válvula o en la placa base.`, correcta: k };
    });
    if (!f) return g;
    const s = f.senales.includes('14') ? '14' : f.senales[0];
    g.push(() => {
      const correcta = respuestaSoltar(ref, s);
      const ops = barajar([correcta, ...barajar(DISTRACTORES.filter((d) => d !== correcta)).slice(0, 2)]);
      return { tipo: 'opcion', texto: `¿Qué pasa al soltar ${nombreSenal(ref, s)} después de activarla?`, opciones: ops, correcta: ops.indexOf(correcta), demo: s };
    });
    g.push(() => {
      const reposo = Object.fromEntries(f.segmentos.map((x) => [x.id, 0]));
      const pos = posicionObjetivo(ref.funcion, { [s]: true }, reposo);
      const conPresion = flujosDe(ref.funcion, pos).filter(([a]) => a === '1').map(([, b]) => b);
      const correcta = conPresion.length === 0 ? 'Ninguno' : conPresion.length === 2 ? '2 y 4' : `Solo el ${conPresion[0]}`;
      const ops = barajar([...new Set([correcta, 'Solo el 2', 'Solo el 4', '2 y 4', 'Ninguno'])]).slice(0, 4);
      if (!ops.includes(correcta)) ops[0] = correcta;
      return { tipo: 'opcion', texto: `Con solo ${nombreSenal(ref, s)} activada, ¿qué salida de trabajo recibe presión?`, opciones: ops, correcta: ops.indexOf(correcta), demo: s };
    });
    g.push(() => {
      const otras = barajar(Object.keys(FUNCIONES).filter((k) => FUNCIONES[k].nombre !== f.nombre)).slice(0, 2);
      const ops = barajar([f.nombre, ...otras.map((k) => FUNCIONES[k].nombre)]);
      return { tipo: 'opcion', texto: '¿Qué función tiene esta válvula? (mira el símbolo y prueba las bobinas)', opciones: ops, correcta: ops.indexOf(f.nombre) };
    });
    return g;
  }

  nueva(ref) {
    const g = this.generadores(ref);
    const anterior = this.pregunta?.texto;
    let p;
    for (let i = 0; i < 6; i++) {
      p = g[Math.floor(Math.random() * g.length)]();
      if (p.texto !== anterior) break;
    }
    this.pregunta = p;
    this.retro = '';
    this.respondida = false;
  }

  /** @returns {{ok:boolean, demo?:string}|null} */
  responder(valor) {
    if (!this.pregunta || this.respondida) return null;
    const p = this.pregunta;
    const ok = p.tipo === 'puerto' ? valor === p.correcta : valor === p.correcta;
    this.total++;
    if (ok) this.aciertos++;
    this.respondida = true;
    if (p.tipo === 'puerto') this.retro = ok ? `¡Correcto! Es el puerto ${p.correcta}.` : `No: has señalado el ${valor}. El puerto ${p.correcta} está marcado en verde.`;
    else this.retro = ok ? '¡Correcto! Mira la animación.' : 'No. La correcta está en verde.';
    return { ok, demo: p.demo };
  }
}
