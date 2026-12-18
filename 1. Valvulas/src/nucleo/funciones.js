// Lógica de conmutación de las válvulas VSVA/VSPA (sin Three.js ni DOM).
//
// Se usa en tres sitios: el generador de modelos (posición de las juntas de la
// corredera), el sitio (animación y flujo de aire) y el gauntlet (tabla de verdad).
//
// Dos fuentes distintas, a propósito:
//   1. TABLA_CATALOGO: conexiones de cada posición, leídas de los símbolos del catálogo
//      (págs. 27–30, 52, 61). Es la referencia de la prueba.
//   2. conexionesPorGeometria(): conexiones que resultan de dónde quedan las juntas de
//      la corredera en la animación. Es lo que se verifica contra la referencia.

/** Puertos de trabajo en el orden físico a lo largo del eje de la corredera (lado 14 → lado 12). */
export const ORDEN_PUERTOS = ['5', '4', '1', '2', '3'];

/** Pares adyacentes del orden físico. */
export const PARES = [
  ['5', '4'],
  ['4', '1'],
  ['1', '2'],
  ['2', '3'],
];

const ABRE_52_REPOSO = { '5-4': true, '4-1': false, '1-2': true, '2-3': false }; // 1→2, 4→5
const ABRE_52_14 = { '5-4': false, '4-1': true, '1-2': false, '2-3': true }; // 1→4, 2→3

/**
 * Funciones de válvula del catálogo. `segmentos` describe cada corredera: qué puertos
 * recorre y qué pares deben estar abiertos en cada posición (−1, 0, +1).
 *  - Posición +1: desplazada hacia el lado 12 por la señal 14.
 *  - Posición −1: desplazada hacia el lado 14 por la señal 12.
 */
export const FUNCIONES = {
  M52: {
    nombre: 'Válvula monoestable de 5/2 vías',
    vias: '5/2',
    posiciones: 2,
    senales: ['14'],
    estabilidad: 'monoestable',
    segmentos: [{ id: 'spool', puertos: ORDEN_PUERTOS, senal: '14', estados: { 0: ABRE_52_REPOSO, 1: ABRE_52_14 } }],
  },
  B52: {
    nombre: 'Válvula biestable de 5/2 vías (prioridad: señal 1.ª)',
    vias: '5/2',
    posiciones: 2,
    senales: ['14', '12'],
    estabilidad: 'biestable',
    prioridad: 'primera',
    segmentos: [{ id: 'spool', puertos: ORDEN_PUERTOS, estados: { 0: ABRE_52_REPOSO, 1: ABRE_52_14 } }],
  },
  D52: {
    nombre: 'Válvula biestable de 5/2 vías, señal dominante en 14',
    vias: '5/2',
    posiciones: 2,
    senales: ['14', '12'],
    estabilidad: 'biestable',
    prioridad: '14',
    segmentos: [{ id: 'spool', puertos: ORDEN_PUERTOS, estados: { 0: ABRE_52_REPOSO, 1: ABRE_52_14 } }],
  },
  P53C: {
    nombre: 'Válvula de 5/3 vías, centro cerrado',
    vias: '5/3',
    posiciones: 3,
    senales: ['14', '12'],
    estabilidad: 'monoestable',
    segmentos: [
      {
        id: 'spool',
        puertos: ORDEN_PUERTOS,
        estados: { '-1': ABRE_52_REPOSO, 0: { '5-4': false, '4-1': false, '1-2': false, '2-3': false }, 1: ABRE_52_14 },
      },
    ],
  },
  P53U: {
    nombre: 'Válvula de 5/3 vías, centro a presión',
    vias: '5/3',
    posiciones: 3,
    senales: ['14', '12'],
    estabilidad: 'monoestable',
    segmentos: [
      {
        id: 'spool',
        puertos: ORDEN_PUERTOS,
        estados: { '-1': ABRE_52_REPOSO, 0: { '5-4': false, '4-1': true, '1-2': true, '2-3': false }, 1: ABRE_52_14 },
      },
    ],
  },
  P53E: {
    nombre: 'Válvula de 5/3 vías, centro a descarga',
    vias: '5/3',
    posiciones: 3,
    senales: ['14', '12'],
    estabilidad: 'monoestable',
    segmentos: [
      {
        id: 'spool',
        puertos: ORDEN_PUERTOS,
        estados: { '-1': ABRE_52_REPOSO, 0: { '5-4': true, '4-1': false, '1-2': false, '2-3': true }, 1: ABRE_52_14 },
      },
    ],
  },
  T32C: {
    nombre: 'Válvula de 2x 3/2 vías, normalmente cerradas',
    vias: '2x 3/2',
    posiciones: 2,
    senales: ['14', '12'],
    estabilidad: 'monoestable',
    segmentos: [
      { id: 'spool_14', puertos: ['5', '4', '1'], senal: '14', estados: { 0: { '5-4': true, '4-1': false }, 1: { '5-4': false, '4-1': true } } },
      { id: 'spool_12', puertos: ['1', '2', '3'], senal: '12', estados: { 0: { '1-2': false, '2-3': true }, 1: { '1-2': true, '2-3': false } } },
    ],
  },
  T32U: {
    nombre: 'Válvula de 2x 3/2 vías, normalmente abiertas',
    vias: '2x 3/2',
    posiciones: 2,
    senales: ['14', '12'],
    estabilidad: 'monoestable',
    segmentos: [
      { id: 'spool_14', puertos: ['5', '4', '1'], senal: '14', estados: { 0: { '5-4': false, '4-1': true }, 1: { '5-4': true, '4-1': false } } },
      { id: 'spool_12', puertos: ['1', '2', '3'], senal: '12', estados: { 0: { '1-2': true, '2-3': false }, 1: { '1-2': false, '2-3': true } } },
    ],
  },
  T32H: {
    nombre: 'Válvula de 2x 3/2 vías, 1 normalmente cerrada y 1 normalmente abierta',
    vias: '2x 3/2',
    posiciones: 2,
    senales: ['14', '12'],
    estabilidad: 'monoestable',
    segmentos: [
      { id: 'spool_14', puertos: ['5', '4', '1'], senal: '14', estados: { 0: { '5-4': true, '4-1': false }, 1: { '5-4': false, '4-1': true } } },
      { id: 'spool_12', puertos: ['1', '2', '3'], senal: '12', estados: { 0: { '1-2': true, '2-3': false }, 1: { '1-2': false, '2-3': true } } },
    ],
  },
};

/** Tabla de referencia del catálogo: conexiones esperadas por función y combinación de señales. */
export const TABLA_CATALOGO = construirTablaCatalogo();

function clavePar(a, b) {
  return `${a}-${b}`;
}

/**
 * Posición objetivo de cada corredera según las señales y la posición previa.
 * @param {string} funcion  clave de FUNCIONES
 * @param {{'14'?:boolean,'12'?:boolean}} senales
 * @param {Record<string,number>} previa  posición anterior por segmento (biestables)
 * @returns {Record<string, number>}
 */
export function posicionObjetivo(funcion, senales, previa = {}) {
  const f = FUNCIONES[funcion];
  const s14 = !!senales['14'];
  const s12 = !!senales['12'];
  const res = {};
  for (const seg of f.segmentos) {
    if (f.vias === '2x 3/2') {
      res[seg.id] = senales[seg.senal] ? 1 : 0;
    } else if (f.estabilidad === 'biestable') {
      const ant = previa[seg.id] ?? 0;
      if (s14 && !s12) res[seg.id] = 1;
      else if (s12 && !s14) res[seg.id] = 0;
      else if (s14 && s12) res[seg.id] = f.prioridad === '14' ? 1 : ant; // prioridad a la primera señal: se queda
      else res[seg.id] = ant; // sin señal: memoria
    } else if (f.posiciones === 3) {
      res[seg.id] = s14 && !s12 ? 1 : s12 && !s14 ? -1 : 0;
    } else {
      res[seg.id] = s14 ? 1 : 0;
    }
  }
  return res;
}

/** Grupos de puertos comunicados a partir de los pares abiertos. */
export function gruposDesdePares(abiertos) {
  const padre = {};
  const raiz = (p) => (padre[p] === undefined || padre[p] === p ? (padre[p] = p) : (padre[p] = raiz(padre[p])));
  for (const p of ORDEN_PUERTOS) padre[p] = p;
  for (const [k, abierto] of Object.entries(abiertos)) {
    if (!abierto) continue;
    const [a, b] = k.split('-');
    padre[raiz(a)] = raiz(b);
  }
  const grupos = {};
  for (const p of ORDEN_PUERTOS) (grupos[raiz(p)] ??= []).push(p);
  return Object.values(grupos)
    .map((g) => g.sort((a, b) => Number(a) - Number(b)))
    .sort((a, b) => Number(a[0]) - Number(b[0]));
}

/**
 * Conexiones con sentido de flujo: presión desde 1 hacia 2/4; escape desde 2/4 hacia 3/5.
 * @returns {Array<[string,string]>} pares [origen, destino]
 */
export function flujosDesdeGrupos(grupos) {
  const flujos = [];
  for (const g of grupos) {
    if (g.length < 2) continue;
    if (g.includes('1')) for (const p of g) if (p === '2' || p === '4') flujos.push(['1', p]);
    for (const salida of ['2', '4'])
      if (g.includes(salida) && !g.includes('1')) for (const e of g) if (e === '3' || e === '5') flujos.push([salida, e]);
  }
  return flujos.sort();
}

function construirTablaCatalogo() {
  const tabla = {};
  const combinaciones = [
    { '14': false, '12': false },
    { '14': true, '12': false },
    { '14': false, '12': true },
    { '14': true, '12': true },
  ];
  for (const [id, f] of Object.entries(FUNCIONES)) {
    tabla[id] = [];
    const previas = f.estabilidad === 'biestable' ? [0, 1] : [0];
    for (const c of combinaciones) {
      if (f.senales.length === 1 && c['12']) continue;
      for (const prev of previas) {
        const objetivo = posicionObjetivo(
          id,
          c,
          Object.fromEntries(f.segmentos.map((s) => [s.id, prev])),
        );
        const abiertos = {};
        for (const seg of f.segmentos) Object.assign(abiertos, seg.estados[objetivo[seg.id]]);
        // En 2x3/2, el par que no toca ninguna corredera no existe: se considera cerrado.
        for (const [a, b] of PARES) if (abiertos[clavePar(a, b)] === undefined) abiertos[clavePar(a, b)] = false;
        tabla[id].push({
          senales: c,
          previa: f.estabilidad === 'biestable' ? prev : null,
          posicion: objetivo,
          flujos: flujosDesdeGrupos(gruposDesdePares(abiertos)),
        });
      }
    }
  }
  return tabla;
}

// ───────────────────────── Diseño de la corredera ─────────────────────────
// El catálogo no trae corte de la válvula, así que la corredera se DISEÑA: se buscan
// las posiciones de las juntas (lands) y la carrera para que, en cada posición, queden
// abiertos y cerrados exactamente los pares que indica el símbolo del catálogo.
// Una junta bloquea un par si su intervalo toca el tramo entre los dos puertos.

/**
 * @param {Record<string, number>} xPuertos  coordenada x [mm] de cada puerto
 * @param {object} segmento  elemento de FUNCIONES[...].segmentos
 * @param {{semiancho:number, paso?:number}} op
 * @returns {{carrera:number, juntas:number[], semiancho:number}}
 */
export function disenarCorredera(xPuertos, segmento, op) {
  const w = op.semiancho;
  const paso = op.paso ?? 0.05;
  const pos = Object.keys(segmento.estados).map(Number);
  const xs = segmento.puertos.map((p) => xPuertos[p]);
  const pares = [];
  for (let i = 0; i + 1 < segmento.puertos.length; i++)
    pares.push({ k: clavePar(segmento.puertos[i], segmento.puertos[i + 1]), a: xs[i], b: xs[i + 1] });
  const min = Math.min(...xs);
  const max = Math.max(...xs);
  const espaciado = Math.min(...pares.map((p) => p.b - p.a));

  // Holgura m: una junta que bloquea solapa el tramo al menos m; una que libera queda a
  // más de m de él. Así la conmutación no depende de décimas de milímetro.
  const m = op.holgura ?? 0.3;
  const bloquea = (c, o, par) => c + o + w >= par.a + m && c + o - w <= par.b - m;
  const roza = (c, o, par) => c + o + w >= par.a - m && c + o - w <= par.b + m;
  const kMin = Math.ceil((espaciado * 0.4) / 0.05);
  const kMax = Math.floor((espaciado * 2.2) / 0.05);
  for (let k = kMin; k <= kMax; k++) {
    const carrera = Math.round(k * 5) / 100;
    // Centros permitidos: en ninguna posición rozan un par que deba estar abierto, y la
    // junta no sale del alojamiento (±2,5 espaciados alrededor de los puertos extremos).
    const permitidos = [];
    const nC = Math.round((max - min + 4 * carrera + 8 * w) / paso);
    for (let i = 0; i <= nC; i++) {
      const c = Math.round((min - 2 * carrera - 4 * w + i * paso) * 1000) / 1000;
      let ok = true;
      for (const o of pos) {
        for (const par of pares) if (segmento.estados[o][par.k] && roza(c, o * carrera, par)) ok = false;
        if (c + o * carrera < min - 2.5 * espaciado || c + o * carrera > max + 2.5 * espaciado) ok = false;
      }
      if (ok) permitidos.push(c);
    }
    // Requisitos: cada par cerrado en cada posición necesita una junta que lo bloquee.
    const req = [];
    for (const o of pos) for (const par of pares) if (!segmento.estados[o][par.k]) req.push({ o, par });
    const juntas = [];
    let pendientes = req.slice();
    while (pendientes.length) {
      let mejorN = 0;
      let empatados = [];
      for (const c of permitidos) {
        if (juntas.some((j) => Math.abs(j - c) < 2 * w + 1)) continue; // juntas separadas
        const n = pendientes.filter((r) => bloquea(c, r.o * carrera, r.par)).length;
        if (n > mejorN) {
          mejorN = n;
          empatados = [c];
        } else if (n === mejorN && n > 0) empatados.push(c);
      }
      if (!empatados.length) break;
      // Entre los empatados, la mediana: la junta con más margen hacia ambos lados.
      const mejor = empatados[Math.floor(empatados.length / 2)];
      juntas.push(mejor);
      pendientes = pendientes.filter((r) => !bloquea(mejor, r.o * carrera, r.par));
    }
    if (!pendientes.length) return { carrera, juntas: juntas.sort((a, b) => a - b), semiancho: w };
  }
  throw new Error(`No se pudo diseñar la corredera del segmento ${segmento.id}`);
}

/**
 * Pares abiertos según la posición real (continua) de cada corredera. Es lo que se
 * comprueba contra el catálogo: sale de la geometría, no de la tabla.
 * @param {object} diseno  { [segmentoId]: {carrera, juntas, semiancho} }
 * @param {Record<string, number>} desplazamiento  mm por segmento
 */
export function conexionesPorGeometria(funcion, xPuertos, diseno, desplazamiento) {
  const f = FUNCIONES[funcion];
  const abiertos = Object.fromEntries(PARES.map(([a, b]) => [clavePar(a, b), false]));
  for (const seg of f.segmentos) {
    const d = diseno[seg.id];
    const o = desplazamiento[seg.id] ?? 0;
    for (let i = 0; i + 1 < seg.puertos.length; i++) {
      const a = xPuertos[seg.puertos[i]];
      const b = xPuertos[seg.puertos[i + 1]];
      const bloqueado = d.juntas.some((c) => c + o + d.semiancho >= a && c + o - d.semiancho <= b);
      abiertos[clavePar(seg.puertos[i], seg.puertos[i + 1])] = !bloqueado;
    }
  }
  return { abiertos, grupos: gruposDesdePares(abiertos), flujos: flujosDesdeGrupos(gruposDesdePares(abiertos)) };
}

/** Diseña todas las correderas de una función para un tamaño de válvula. */
export function disenarFuncion(funcion, xPuertos, semiancho) {
  const res = {};
  for (const seg of FUNCIONES[funcion].segmentos) res[seg.id] = disenarCorredera(xPuertos, seg, { semiancho });
  return res;
}
