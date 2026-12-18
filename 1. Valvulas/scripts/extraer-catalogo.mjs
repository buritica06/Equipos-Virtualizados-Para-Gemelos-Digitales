// Fase 1: extrae del catálogo VSVA (PDF) todas las referencias de pedido y escribe
// data/valvulas.json, la fuente única de verdad del sitio y de los modelos.
//
//   node scripts/extraer-catalogo.mjs [ruta-del-pdf]
//
// - Código de pedido y n.º de artículo: se leen del PDF emparejando las palabras por su
//   coordenada vertical (el texto plano desordena las tablas de varias columnas).
// - Significado de cada segmento del código: tablas «Códigos del producto», págs. 12–14.
// - Datos técnicos: scripts/especificaciones-catalogo.mjs (transcritos con su página).
// Lo que el catálogo no da queda en null y se lista en docs/pendientes.md.

import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { leerPaginas } from './pdf-palabras.mjs';
import { BLOQUES, PATRON_ISO, ESTACION } from './especificaciones-catalogo.mjs';
import { FUNCIONES, disenarFuncion } from '../src/nucleo/funciones.js';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PDF =
  process.argv[2] ?? path.resolve(raiz, '..', '2 Electrovalvulas', 'Catalogo VSVA ISO15407-1.pdf');

const RE_CODIGO = /^(VSVA|VSPA|VSCS)-B[A-Z0-9-]*[A-Z0-9]$/;
const RE_ART = /^\d{6,7}$/;

// ───────── 1. Pares código ↔ artículo desde el PDF ─────────
const { numPaginas, paginas } = await leerPaginas(PDF);
const pares = new Map();
const sinArticulo = [];
for (const { pagina, palabras } of paginas) {
  const arts = palabras.filter((w) => RE_ART.test(w.t));
  for (const w of palabras) {
    if (!RE_CODIGO.test(w.t)) continue;
    const cand = arts.filter((a) => Math.abs(a.y - w.y) < 2.5 && a.x2 <= w.x + 2 && w.x - a.x2 < 40);
    if (!cand.length) {
      sinArticulo.push({ pagina, codigo: w.t });
      continue;
    }
    const a = cand.reduce((m, c) => (c.x2 > m.x2 ? c : m));
    const previo = pares.get(w.t);
    if (previo && previo.articulo !== a.t)
      throw new Error(`El código ${w.t} aparece con dos artículos: ${previo.articulo} y ${a.t}`);
    if (!previo) pares.set(w.t, { codigo: w.t, articulo: a.t, paginas: [pagina] });
    else if (!previo.paginas.includes(pagina)) previo.paginas.push(pagina);
  }
}

// ───────── 2. Decodificación del código de producto ─────────
const TENSION = {
  '1': { texto: '24 V DC', valor: 24, tipo: 'DC' },
  '5': { texto: '12 V DC', valor: 12, tipo: 'DC' },
  '1A': { texto: '24 V AC, 50-60 Hz', valor: 24, tipo: 'AC' },
  '2A': { texto: '110 V AC, 50-60 Hz', valor: 110, tipo: 'AC' },
  '3A': { texto: '230 V AC, 50-60 Hz', valor: 230, tipo: 'AC' },
};
const CONEXION = {
  C1: { id: 'formaC', texto: 'Conector cuadrado forma C, EN 175301-803 (en cada válvula servopilotada)' },
  B2: { id: 'formaB', texto: 'Conector cuadrado forma B, estándar industrial' },
  P1: { id: 'interfazISO15218', texto: 'Interfaz para válvula servopilotada ISO 15218 (sin servopilotaje)' },
  R2: { id: 'centralM8', texto: 'Conector central M8x1, 4 pines' },
  R3: { id: 'M12', texto: 'Conector individual M12, EN 61076-2-101' },
  R5: { id: 'centralM12', texto: 'Conector central M12x1, 3 pines' },
};
const SENSOR = {
  APC: 'Sensor de proximidad PNP, extremo de cable abierto',
  APP: 'Sensor de proximidad PNP, conector M8',
  APX: 'Sensor de proximidad PNP, línea y conector M12',
  ANC: 'Sensor de proximidad NPN, extremo de cable abierto',
  ANP: 'Sensor de proximidad NPN, conector M8',
};
const MANUAL = { H: 'Sin enclavamiento', D: 'Sin enclavamiento / con enclavamiento', '': 'Sin (cubierto)' };

function decodificar(codigo) {
  const t = codigo.split('-');
  const serie = t[0];
  if (serie === 'VSCS') {
    // VSCS-B-M32-MH-WA-1C1 (pág. 82)
    const [, , , opc, , elec] = t;
    const m = /^(\d[A]?)(C1|R3)$/.exec(elec);
    return {
      serie,
      tipo: 'servopilotada',
      funcion: null,
      funcionCatalogo: 'Válvula servopilotada de 3/2 vías según ISO 15218',
      reposicion: 'Muelle mecánico',
      accionamientoManual: MANUAL[opc.slice(1)] ?? null,
      tension: TENSION[m[1]],
      conexion: CONEXION[m[2]],
    };
  }
  const k = t[1] === 'BK';
  const fun = t[2];
  const funcion = fun; // T32C, M52, B52, D52, P53C, P53U, P53E…
  if (!FUNCIONES[funcion]) throw new Error(`Función desconocida en ${codigo}`);
  const iTam = t.findIndex((x) => x === 'A1' || x === 'A2');
  const opciones = t.slice(3, iTam).join('');
  const tamano = t[iTam] === 'A2' ? 18 : 26;
  const resto = t.slice(iTam + 1);
  let reposicion = null;
  if (/^M52/.test(funcion)) reposicion = /^A/.test(opciones) ? 'Muelle neumático' : /^M/.test(opciones) ? 'Muelle mecánico' : null;
  else if (/^T32/.test(funcion)) reposicion = 'Muelle neumático';
  else if (/^P53/.test(funcion)) reposicion = 'Muelle mecánico';
  else reposicion = 'Sin (biestable)';
  if (k && funcion === 'P53E') reposicion = 'Muelle mecánico';
  const pilotajeExterno = /Z/.test(opciones);
  const letraManual = (opciones.match(/[HD]$/) || [''])[0];
  let tension = null;
  let conexion = null;
  let indicacionLED = false;
  let sensor = null;
  let tipo = serie === 'VSPA' ? 'neumatica' : 'electrovalvula';
  if (serie === 'VSVA') {
    const e = resto[0];
    const m = /^(\d[A]?)?(C1|B2|P1|R2|R3|R5)(L?)$/.exec(e);
    if (!m) throw new Error(`Conexión eléctrica no reconocida en ${codigo}`);
    tension = m[1] ? TENSION[m[1]] : null;
    conexion = CONEXION[m[2]];
    indicacionLED = m[3] === 'L';
    if (resto[1]) sensor = { codigo: resto[1], texto: SENSOR[resto[1]] };
    if (m[2] === 'P1') tipo = 'sinServopilotaje';
  }
  return {
    serie,
    tipo,
    tamano,
    funcion,
    reposicion,
    pilotaje: serie === 'VSPA' ? 'Accionamiento neumático (señales 12/14)' : pilotajeExterno ? 'Externo' : 'Interno',
    accionamientoManual: serie === 'VSPA' ? null : conexion?.id === 'interfazISO15218' ? null : MANUAL[letraManual],
    tension,
    conexion,
    indicacionLED,
    sensor,
    formaB: k,
  };
}

// ───────── 3. Bloque técnico, modelo geométrico y datos por referencia ─────────
function claseFuncion(f) {
  if (f.startsWith('T32')) return 'T32';
  if (f.startsWith('P53')) return 'P53';
  return f; // M52, B52, D52
}

function bloqueDe(d) {
  if (d.serie === 'VSCS') return 'vscs';
  if (d.serie === 'VSPA') return `vspa-${d.tamano}`;
  if (d.formaB) return 'formaB-26';
  if (d.sensor) return 'deteccion-26';
  if (d.conexion.id === 'centralM8' || d.conexion.id === 'centralM12') return `central-${d.tamano}`;
  return `servo-${d.tamano}`;
}

/** Id del modelo 3D: misma geometría ⇒ mismo modelo. */
function modeloDe(d) {
  if (d.serie === 'VSCS') return `vscs-${d.conexion.id === 'M12' ? 'm12' : 'formac'}`;
  const c = claseFuncion(d.funcion);
  const interno = c === 'D52' ? 'B52' : c; // D52 y B52: misma geometría
  const mecanismo = interno === 'M52' ? (d.reposicion === 'Muelle mecánico' ? 'm52m' : 'm52a') : interno.toLowerCase();
  if (d.serie === 'VSPA') return `vspa${d.tamano}-${mecanismo}`;
  if (d.formaB) return `formab26-${mecanismo}`;
  if (d.sensor) return `deteccion26-${mecanismo}`;
  if (d.conexion.id === 'centralM8') return `central${d.tamano}-m8-${mecanismo}`;
  if (d.conexion.id === 'centralM12') return `central${d.tamano}-m12-${mecanismo}`;
  if (d.conexion.id === 'interfazISO15218') return `servo${d.tamano}-p1-${mecanismo}`;
  return `servo${d.tamano}-formac-${mecanismo}`;
}

function claveTiempo(d) {
  const c = claseFuncion(d.funcion);
  if (c === 'M52') return d.reposicion === 'Muelle mecánico' ? 'M52M' : 'M52A';
  if (c === 'T32') return 'T32';
  return c;
}

function datosTecnicos(d, bloque) {
  const B = BLOQUES[bloque];
  if (d.serie === 'VSCS') return { caudal_lmin: null, presion_bar: null, tiempos_ms: null, peso_g: null };
  const c = claseFuncion(d.funcion);
  const kq = c === 'M52' || c === 'B52' || c === 'D52' ? '52' : c;
  let caudal = B.caudal[kq] ?? null;
  if (bloque === 'formaB-26') caudal = B.caudal[d.funcion === 'M52' ? claveTiempo(d) : d.funcion] ?? null;
  const kt = claveTiempo(d);
  const tiempos = B.tiempos_ms[kt] ?? null;
  // Presión
  let presion = null;
  const P = B.presion_bar;
  if (bloque.startsWith('servo')) {
    const base = P[kt] ?? null;
    presion = base && { trabajo: d.pilotaje === 'Externo' ? base.externa : base.interna, mando: base.mando };
  } else if (bloque.startsWith('central')) {
    const base = P[kq];
    presion = { trabajo: d.pilotaje === 'Externo' ? base.externa : base.interna, mando: base.mando };
  } else if (bloque === 'formaB-26') presion = { trabajo: P.todas.interna, mando: null };
  else if (bloque === 'deteccion-26') presion = { trabajo: P.M52M.externa, mando: P.M52M.mando };
  else if (bloque.startsWith('vspa')) presion = P[kt] ?? null;
  // Peso
  let peso = null;
  const W = B.peso_g;
  if (W.electrovalvula?.todas) peso = W.electrovalvula.todas;
  else if (W.valvula?.todas) peso = W.valvula.todas;
  else if (bloque.startsWith('servo')) peso = d.tipo === 'sinServopilotaje' ? W.sinPilotos[c === 'T32' ? 'T32' : c] : W.electrovalvula[c === 'T32' ? 'T32' : c];
  else if (bloque === 'formaB-26') peso = W.electrovalvula[c === 'M52' ? claveTiempo(d) : c === 'P53' ? 'P53' : 'B52'];
  else if (bloque === 'deteccion-26') peso = d.sensor.codigo.endsWith('C') ? W.conCable.M52 : W.electrovalvula.M52;
  return { caudal_lmin: caudal, presion_bar: presion, tiempos_ms: tiempos, peso_g: peso ?? null };
}

function cotasDe(d, bloque) {
  const B = BLOQUES[bloque];
  if (d.serie === 'VSCS') return { conjunto: d.conexion.id === 'M12' ? 'R3' : 'C1', ...B.cotas[d.conexion.id === 'M12' ? 'R3' : 'C1'] };
  if (bloque.startsWith('vspa')) return { conjunto: 'cuerpo', ...B.cotas.cuerpo };
  if (bloque.startsWith('central')) return { conjunto: d.conexion.id === 'centralM8' ? 'M8' : 'M12', ...B.cotas[d.conexion.id === 'centralM8' ? 'M8' : 'M12'] };
  if (bloque === 'deteccion-26') return { conjunto: 'mono', ...B.cotas.mono };
  const mono = d.funcion === 'M52';
  return { conjunto: mono ? 'mono' : 'doble', ...B.cotas[mono ? 'mono' : 'doble'] };
}

const referencias = [];
for (const par of [...pares.values()].sort((a, b) => a.codigo.localeCompare(b.codigo))) {
  const d = decodificar(par.codigo);
  const bloque = bloqueDe(d);
  const tec = datosTecnicos(d, bloque);
  const est = ESTACION[par.articulo];
  referencias.push({
    articulo: par.articulo,
    codigo: par.codigo,
    serie: d.serie,
    tipo: d.tipo,
    tamano_mm: d.tamano ?? null,
    funcion: d.funcion,
    funcionTexto: d.funcion ? FUNCIONES[d.funcion].nombre : d.funcionCatalogo,
    vias: d.funcion ? FUNCIONES[d.funcion].vias : '3/2',
    reposicion: d.reposicion,
    pilotaje: d.pilotaje ?? null,
    tension: d.tension?.texto ?? null,
    conector: d.conexion?.texto ?? null,
    conectorId: d.conexion?.id ?? null,
    indicacionLED: d.indicacionLED ?? null,
    accionamientoManual: d.accionamientoManual ?? null,
    sensor: d.sensor?.texto ?? null,
    caudalNominal_lmin: tec.caudal_lmin?.nominal ?? null,
    caudal_lmin: tec.caudal_lmin,
    presionTrabajo_bar: tec.presion_bar?.trabajo ?? null,
    presionMando_bar: tec.presion_bar?.mando ?? null,
    tiempos_ms: tec.tiempos_ms,
    peso_g: tec.peso_g,
    cotas_mm: cotasDe(d, bloque),
    bloque,
    modelo: modeloDe(d),
    paginas: par.paginas,
    estacion: est ?? null,
  });
}

// ───────── 4. Modelos geométricos ─────────
const modelos = {};
for (const r of referencias) {
  const m = (modelos[r.modelo] ??= {
    id: r.modelo,
    serie: r.serie,
    tamano_mm: r.tamano_mm,
    bloque: r.bloque,
    conectorId: r.conectorId,
    funcionInterna: r.funcion === 'D52' ? 'B52' : r.funcion,
    funciones: [],
    reposicion: r.reposicion,
    cotas_mm: r.cotas_mm,
    referencias: 0,
  });
  if (r.funcion && !m.funciones.includes(r.funcion)) m.funciones.push(r.funcion);
  m.referencias++;
}

// Diseño de las correderas (no está en el catálogo: se deriva de los símbolos)
const xPuertos = (t) => Object.fromEntries(Object.entries(PATRON_ISO[t].puertos).map(([k, v]) => [k, v.x]));
const correderas = {};
for (const t of [18, 26])
  for (const f of Object.keys(FUNCIONES)) correderas[`${t}|${f}`] = disenarFuncion(f, xPuertos(t), t === 18 ? 1.2 : 1.7);

// ───────── 5. Pendientes ─────────
const pendientes = [];
for (const s of sinArticulo) {
  if (pares.has(s.codigo)) continue;
  pendientes.push({
    tipo: 'sin-articulo',
    codigo: s.codigo,
    pagina: s.pagina,
    detalle:
      s.pagina === 10 || s.pagina === 25 || s.pagina === 35
        ? 'Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido.'
        : s.pagina === 50
          ? 'Código citado en la tabla de características de seguridad; su artículo figura en la pág. 52 si existe.'
          : 'Código sin n.º de artículo en la página.',
  });
}

const doc = {
  $schema: './valvulas.schema.json',
  meta: {
    titulo: 'Electroválvulas/válvulas neumáticas ISO 15407-1 (VSVA, VSPA, VSCS)',
    fabricante: 'Festo',
    documento: 'Catálogo «Electroválvulas/válvulas neumáticas, ISO 15407-1»',
    edicion: '2024/12',
    archivo: '2 Electrovalvulas/Catalogo VSVA ISO15407-1.pdf',
    paginasPdf: numPaginas,
    generado: new Date().toISOString(),
    nota: 'Material docente independiente del fabricante (MEC42, IUB). Lo que el catálogo no declara está en null y en docs/pendientes.md.',
    unidades: { longitud: 'mm', caudal: 'l/min', presion: 'bar', tiempo: 'ms', masa: 'g' },
  },
  funciones: Object.fromEntries(
    Object.entries(FUNCIONES).map(([k, f]) => [
      k,
      { nombre: f.nombre, vias: f.vias, posiciones: f.posiciones, senales: f.senales, estabilidad: f.estabilidad, prioridad: f.prioridad ?? null },
    ]),
  ),
  bloques: BLOQUES,
  patronISO15407: PATRON_ISO,
  correderas: {
    origen: 'Diseño derivado de los símbolos ISO 1219 del catálogo (el catálogo no trae corte). Posiciones relativas al puerto 1, mm.',
    disenos: correderas,
  },
  modelos,
  referencias,
  pendientes,
};

await mkdir(path.join(raiz, 'data'), { recursive: true });
await writeFile(path.join(raiz, 'data', 'valvulas.json'), JSON.stringify(doc, null, 1) + '\n');
const porSerie = {};
for (const r of referencias) porSerie[r.serie] = (porSerie[r.serie] || 0) + 1;
console.log(`Referencias: ${referencias.length}`, porSerie);
console.log(`Modelos 3D distintos: ${Object.keys(modelos).length}`);
console.log(`Códigos sin artículo (no son referencias de pedido): ${pendientes.length}`);
console.log('Estación:', referencias.filter((r) => r.estacion).map((r) => `${r.articulo} ${r.codigo} → ${r.modelo}`));
