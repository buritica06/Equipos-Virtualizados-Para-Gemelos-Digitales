// Geometría paramétrica de las válvulas VSVA / VSPA / VSCS (Three.js, en milímetros).
//
// Sistema de referencia (igual para todos los modelos):
//   X: eje de la corredera; 0 en el eje del puerto 1; negativo hacia el lado 14.
//   Y: hacia arriba; 0 en la cara de montaje sobre la placa base.
//   Z: transversal; 0 en el plano medio de la válvula.
//
// Todas las cotas salen de modelo.cotas_mm (valvulas.json). Lo que el catálogo no acota
// (interior, reparto de longitudes entre cuerpo y tapas) se deduce con criterio de
// diseño y se marca en userData.origen = 'aproximado'.
//
// Cada pieza es un THREE.Mesh con nombre y userData:
//   { pieza, grupo, material, origen, envolvente, interno, explotar:[x,y,z], esquematica }

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const NIVELES = {
  0: { radial: 40, curva: 6, bisel: 2, detalle: 2 },
  1: { radial: 20, curva: 3, bisel: 1, detalle: 1 },
  2: { radial: 10, curva: 1, bisel: 1, detalle: 0 },
};

// Celdas del atlas de marcas (textura KTX2 compartida). Orden fijo.
export const MARCAS = ['1', '2', '3', '4', '5', '12', '14', '10'];
export const ATLAS = { columnas: 4, filas: 2 };

// ───────────────────────── utilidades geométricas ─────────────────────────

function limpia(g) {
  const n = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k);
  if (!n.attributes.uv) n.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((n.attributes.position.count) * 2), 2));
  n.clearGroups();
  return n;
}

function une(lista) {
  const ok = lista.filter(Boolean).map(limpia);
  if (!ok.length) return null;
  return ok.length === 1 ? ok[0] : mergeGeometries(ok, false);
}

/** Bloque con aristas verticales redondeadas (radio r) y chaflán b en todo el contorno. */
function bloque(x0, x1, y0, y1, z0, z1, { r = 0.8, b = 0.4 } = {}, N) {
  const bb = Math.min(b, (x1 - x0) / 4, (y1 - y0) / 4, (z1 - z0) / 4);
  const ax0 = x0 + bb, ax1 = x1 - bb, ay0 = y0 + bb, ay1 = y1 - bb;
  const rr = Math.max(Math.min(r - bb, (ax1 - ax0) / 2.01, (ay1 - ay0) / 2.01), 0.01);
  const s = new THREE.Shape();
  s.moveTo(ax0 + rr, ay0);
  s.lineTo(ax1 - rr, ay0);
  s.quadraticCurveTo(ax1, ay0, ax1, ay0 + rr);
  s.lineTo(ax1, ay1 - rr);
  s.quadraticCurveTo(ax1, ay1, ax1 - rr, ay1);
  s.lineTo(ax0 + rr, ay1);
  s.quadraticCurveTo(ax0, ay1, ax0, ay1 - rr);
  s.lineTo(ax0, ay0 + rr);
  s.quadraticCurveTo(ax0, ay0, ax0 + rr, ay0);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(z1 - z0 - 2 * bb, 0.01),
    bevelEnabled: bb > 0.01,
    bevelThickness: bb,
    bevelSize: bb,
    bevelSegments: N.bisel,
    curveSegments: N.curva,
  });
  g.translate(0, 0, z0 + bb);
  return g;
}

/** Cilindro de eje X entre x0 y x1. */
function cilX(x0, x1, r, y, z, N, abierto = false) {
  const g = new THREE.CylinderGeometry(r, r, x1 - x0, N.radial, 1, abierto);
  g.rotateZ(-Math.PI / 2);
  g.translate((x0 + x1) / 2, y, z);
  return g;
}
/** Cilindro de eje Y entre y0 e y1. */
function cilY(y0, y1, r, x, z, N, seg) {
  const g = new THREE.CylinderGeometry(r, r, y1 - y0, seg ?? N.radial);
  g.translate(x, (y0 + y1) / 2, z);
  return g;
}
/** Cono truncado de eje Y. */
function conoY(y0, y1, r0, r1, x, z, N) {
  const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, N.radial);
  g.translate(x, (y0 + y1) / 2, z);
  return g;
}
/** Anillo tórico de eje X. */
function toroX(x, R, r, y, z, N) {
  const g = new THREE.TorusGeometry(R, r, Math.max(6, N.radial / 4), N.radial);
  g.rotateY(Math.PI / 2);
  g.translate(x, y, z);
  return g;
}
/** Muelle helicoidal de eje X. */
function muelleX(x0, x1, R, hilo, vueltas, y, z, N) {
  class Helice extends THREE.Curve {
    getPoint(t, v = new THREE.Vector3()) {
      const a = t * vueltas * Math.PI * 2;
      return v.set(x0 + (x1 - x0) * t, y + R * Math.cos(a), z + R * Math.sin(a));
    }
  }
  return new THREE.TubeGeometry(new Helice(), Math.max(24, vueltas * N.radial), hilo, Math.max(5, N.radial / 4), false);
}
/** Hexágono (tuerca/cabeza) de eje Y por medida entre caras. */
function hexY(sw, y0, y1, x, z) {
  const g = new THREE.CylinderGeometry(sw / Math.sqrt(3), sw / Math.sqrt(3), y1 - y0, 6);
  g.rotateY(Math.PI / 6);
  g.translate(x, (y0 + y1) / 2, z);
  return g;
}
/** Oblongo (puerto ISO) extruido en Y: ancho en X, alto en Z. */
function oblongoY(x, z, ancho, alto, y0, y1, N) {
  const r = Math.min(ancho, alto) / 2;
  const s = new THREE.Shape();
  const hx = ancho / 2 - r;
  const hz = alto / 2 - r;
  s.moveTo(-hx, -alto / 2);
  s.lineTo(hx, -alto / 2);
  s.absarc(hx, -hz, r, -Math.PI / 2, 0, false);
  s.lineTo(ancho / 2, hz);
  s.absarc(hx, hz, r, 0, Math.PI / 2, false);
  s.lineTo(-hx, alto / 2);
  s.absarc(-hx, hz, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-ancho / 2, -hz);
  s.absarc(-hx, -hz, r, Math.PI, Math.PI * 1.5, false);
  const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: N.curva * 2 });
  g.rotateX(Math.PI / 2);
  g.translate(x, y1, z);
  return g;
}

/** Cuadro texturizado con una marca del atlas, mirando en la dirección `normal`. */
function marca(texto, centro, tam, normal, arriba = [0, 1, 0]) {
  const i = MARCAS.indexOf(texto);
  if (i < 0) throw new Error(`Marca sin celda: ${texto}`);
  const c = i % ATLAS.columnas;
  const f = Math.floor(i / ATLAS.columnas);
  const g = new THREE.PlaneGeometry(tam * 2, tam);
  const uv = g.attributes.uv;
  for (let k = 0; k < uv.count; k++) {
    uv.setXY(k, (c + uv.getX(k)) / ATLAS.columnas, 1 - (f + 1 - uv.getY(k)) / ATLAS.filas);
  }
  const n = new THREE.Vector3(...normal).normalize();
  const up = new THREE.Vector3(...arriba).normalize();
  const m = new THREE.Matrix4().lookAt(new THREE.Vector3(0, 0, 0), n.clone().negate(), up);
  g.applyMatrix4(m);
  g.translate(...centro);
  return g;
}

// ───────────────────────── catálogo de materiales ─────────────────────────
// Un material por material del documento. Los colores distinguen materiales en el corte.
export const MATERIALES = {
  aluminio: { nombre: 'Fundición inyectada de aluminio', color: '#c3c8ce', metalness: 0.75, roughness: 0.38 },
  aluminioForjado: { nombre: 'Aleación forjada de aluminio', color: '#d2d6da', metalness: 0.8, roughness: 0.3 },
  pom: { nombre: 'POM (polioximetileno)', color: '#26292e', metalness: 0, roughness: 0.48 },
  pa: { nombre: 'PA (poliamida)', color: '#30343a', metalness: 0, roughness: 0.55 },
  nbr: { nombre: 'Elastómero NBR/HNBR', color: '#14161a', metalness: 0, roughness: 0.85 },
  acero: { nombre: 'Acero galvanizado', color: '#b8bfc6', metalness: 0.9, roughness: 0.28 },
  laton: { nombre: 'Latón (contactos, aproximado)', color: '#cfa548', metalness: 0.9, roughness: 0.3 },
  cobre: { nombre: 'Cobre esmaltado (bobinado)', color: '#b5652e', metalness: 0.8, roughness: 0.35 },
  corredera: { nombre: 'Corredera (material no especificado en el documento)', color: '#9aa3ad', metalness: 0.9, roughness: 0.22 },
  azul: { nombre: 'Plástico del accionamiento manual auxiliar', color: '#1f6fd1', metalness: 0, roughness: 0.45 },
  led: { nombre: 'Diodo emisor de luz', color: '#f4c430', metalness: 0, roughness: 0.3, emisivo: '#000000' },
  placa: { nombre: 'Placa de identificación', color: '#f1eee4', metalness: 0, roughness: 0.6 },
  marca: { nombre: 'Marcaje grabado', color: '#ffffff', metalness: 0, roughness: 0.7, textura: 'marcas' },
  canal: { nombre: 'Galería interior (aire)', color: '#0b2a4a', metalness: 0, roughness: 0.9 },
  base: { nombre: 'Placa base esquemática', color: '#7d8a99', metalness: 0.2, roughness: 0.6, opacidad: 0.28 },
  // Modelo detallado (546697 + accesorios)
  pvc: { nombre: 'Revestimiento de PVC del cable', color: '#3a3d42', metalness: 0, roughness: 0.62 },
  carcasa: { nombre: 'Carcasa de plástico de la caja tomacorriente', color: '#4a4e55', metalness: 0, roughness: 0.5 },
  sinterizado: { nombre: 'Inserto amortiguador del silenciador', color: '#d9d4c7', metalness: 0, roughness: 0.95 },
  niquel: { nombre: 'Latón niquelado (racores y tapones)', color: '#c9ccd0', metalness: 0.95, roughness: 0.22 },
};

// ───────────────────────── constructor de la válvula ─────────────────────────

/**
 * Construye un modelo.
 * @param {object} modelo   entrada de valvulas.json → modelos
 * @param {object} datos    valvulas.json completo (patrón ISO y correderas)
 * @param {0|1|2} nivel     nivel de detalle
 * @returns {THREE.Group}
 */
export function construirValvula(modelo, datos, nivel = 0) {
  const N = NIVELES[nivel];
  const raiz = new THREE.Group();
  raiz.name = 'valvula';
  raiz.userData = { modelo: modelo.id, nivel, unidades: 'mm' };

  const grupos = {};
  const grupo = (nombre) => {
    if (!grupos[nombre]) {
      const g = new THREE.Group();
      g.name = nombre;
      raiz.add(g);
      grupos[nombre] = g;
    }
    return grupos[nombre];
  };
  const pieza = (nombre, grupoNombre, geo, material, extra = {}) => {
    if (!geo) return null;
    const m = new THREE.Mesh(limpia(geo), new THREE.MeshStandardMaterial());
    m.name = nombre;
    m.userData = {
      pieza: nombre,
      grupo: grupoNombre,
      material,
      origen: extra.origen ?? 'aproximado',
      envolvente: !!extra.envolvente,
      interno: !!extra.interno,
      esquematica: !!extra.esquematica,
      explotar: extra.explotar ?? [0, 0, 0],
      movil: extra.movil ?? null,
      funciones: extra.funciones ?? null,
      descripcion: extra.descripcion ?? '',
    };
    grupo(grupoNombre).add(m);
    return m;
  };

  if (modelo.serie === 'VSCS') {
    construirVSCS(modelo, N, pieza);
    return raiz;
  }

  const T = modelo.tamano_mm;
  // La válvula con detección solo acota B1, B2, H1 y L1 sin ambigüedad (pág. 43): el resto
  // se toma de la monoestable de 26 mm con forma C (pág. 34), que comparte cuerpo y piloto.
  const C = modelo.bloque.startsWith('deteccion') ? { ...datos.bloques['servo-26'].cotas.mono, ...modelo.cotas_mm } : modelo.cotas_mm;
  const iso = datos.patronISO15407[String(T)];
  const funcion = modelo.funcionInterna;
  const diseno = datos.correderas.disenos[`${T}|${funcion}`];
  const esCentral = modelo.bloque.startsWith('central');
  const esServo = modelo.bloque.startsWith('servo') || modelo.bloque.startsWith('deteccion');
  const esP1 = modelo.conectorId === 'interfazISO15218';
  const esVSPA = modelo.serie === 'VSPA';
  const esFormaB = modelo.bloque === 'formaB-26';
  const esDeteccion = modelo.bloque.startsWith('deteccion');
  const mono = funcion === 'M52';

  // ── Envolvente: longitudes, alturas y anchura según el tipo ──
  const B1 = C.B1;
  const B2 = C.B2;
  let xMin, xMax, hCuerpo, hPin, hTapa;
  if (esCentral) {
    xMin = -C.L1 / 2;
    xMax = C.L1 / 2;
    hCuerpo = C.H3;
    hTapa = C.H2;
    hPin = C.H4;
  } else if (esVSPA) {
    xMin = -C.L2;
    xMax = C.L1 - C.L2;
    hCuerpo = C.H1;
    hTapa = C.H1;
    hPin = C.H2;
  } else if (esFormaB) {
    // Monoestable: tapa de reposición de ≈5 mm en el lado 12, medida en el plano de la pág. 47 (±1 mm).
    xMax = mono ? largoISOForma(T) / 2 + 1.5 + 5 : C.L1 / 2;
    xMin = mono ? xMax - C.L1 : -C.L1 / 2;
    hCuerpo = C.H1;
    hTapa = C.H1;
    hPin = C.H6;
  } else {
    // servo (forma C / P1 / detección): pág. 24-25 y 43
    const L2 = C.L2 ?? C.L1 / 2;
    xMin = -L2;
    xMax = C.L1 - L2;
    hCuerpo = C.H5 ?? 39.3;
    hTapa = hCuerpo;
    hPin = C.H6 ?? 7;
  }
  const largoISO = iso.largoPlaca;
  const xC0 = -largoISO / 2 - 1.5; // cuerpo de aluminio un poco más largo que la interfaz
  const xC1 = largoISO / 2 + 1.5;
  const zMax = B1 / 2;
  const { yEje, rAloj } = ejeCorredera(T);

  const matCuerpo = esFormaB ? 'aluminioForjado' : 'aluminio';
  // Cuerpo de aluminio con chaflanes
  pieza(
    'cuerpo',
    'envolvente',
    bloque(xC0, xC1, 0, hCuerpo, -zMax, zMax, { r: 1.2, b: 0.6 }, N),
    matCuerpo,
    { envolvente: true, origen: 'documento', explotar: [0, 0, 0], descripcion: 'Cuerpo de la válvula con el alojamiento de la corredera' },
  );

  // Tapas de extremo (POM), del cuerpo a los extremos de la válvula
  const xT14 = esServo && !esP1 ? xMin + 0.8 : xMin;
  const xT12 = esServo && !esP1 && !mono ? xMax - 0.8 : xMax;
  if (!esVSPA) {
    pieza('tapa_14', 'envolvente', bloque(xT14, xC0, 0, hTapa, -zMax, zMax, { r: 1.5, b: 0.6 }, N), 'pom', {
      envolvente: true,
      explotar: [-18, 0, 0],
      descripcion: 'Tapa del lado 14: aloja el émbolo de pilotaje 14',
    });
    // Forma B monoestable: L1 (pág. 45) deja el cuerpo enrasado en el lado 12, sin tapa.
    if (xT12 - xC1 > 1) pieza('tapa_12', 'envolvente', bloque(xC1, xT12, 0, hTapa, -zMax, zMax, { r: 1.5, b: 0.6 }, N), 'pom', {
      envolvente: true,
      explotar: [18, 0, 0],
      descripcion: mono ? 'Tapa del lado 12: aloja el elemento de reposición' : 'Tapa del lado 12: aloja el émbolo de pilotaje 12',
    });
  } else {
    // VSPA: tapas de aluminio con las entradas de señal 12/14 (pág. 59)
    pieza('tapa_14', 'envolvente', bloque(xMin, xC0, 0, hTapa, -zMax, zMax, { r: 1.5, b: 0.6 }, N), 'aluminio', {
      envolvente: true,
      explotar: [-18, 0, 0],
      descripcion: 'Tapa del lado 14 con la cámara de la señal neumática 14',
    });
    pieza('tapa_12', 'envolvente', bloque(xC1, xMax, 0, hTapa, -zMax, zMax, { r: 1.5, b: 0.6 }, N), 'aluminio', {
      envolvente: true,
      explotar: [18, 0, 0],
      descripcion: 'Tapa del lado 12 con la cámara de la señal neumática 12 o el muelle',
    });
  }

  // ── Interfaz ISO 15407-1 (cara inferior) ──
  const juntaInterfaz = [];
  const contorno = new THREE.Shape();
  const lj = largoISO / 2;
  const aj = Math.min(B2, B1) / 2;
  contorno.moveTo(-lj, -aj);
  contorno.lineTo(lj, -aj);
  contorno.lineTo(lj, aj);
  contorno.lineTo(-lj, aj);
  contorno.lineTo(-lj, -aj);
  // aberturas de los puertos en la junta
  for (const [, p] of Object.entries(iso.puertos)) {
    const h = new THREE.Path();
    const r = Math.min(p.ancho, p.alto) / 2;
    h.absellipse(p.x, p.z, p.ancho / 2, p.alto / 2, 0, Math.PI * 2, true);
    void r;
    contorno.holes.push(h);
  }
  for (const t of iso.tornillos) {
    const h = new THREE.Path();
    h.absarc(t.x, t.z, T === 18 ? 1.7 : 2.2, 0, Math.PI * 2, true);
    contorno.holes.push(h);
  }
  const gj = new THREE.ExtrudeGeometry(contorno, { depth: 0.8, bevelEnabled: false, curveSegments: Math.max(8, N.curva * 3) });
  gj.rotateX(Math.PI / 2); // de XY a XZ: y → z (puertos en su z real), extrusión hacia −Y
  juntaInterfaz.push(gj);
  pieza('junta_interfaz', 'interfaz', une(juntaInterfaz), 'nbr', {
    origen: 'documento',
    explotar: [0, -14, 0],
    descripcion: 'Junta de la interfaz ISO 15407-1 con las aberturas de los puertos 1, 2, 3, 4, 5, 12 y 14 (pág. 8)',
  });

  // Marcaje grabado de los puertos en la cara inferior del cuerpo (junto a cada abertura)
  const marcas = [];
  for (const [k, p] of Object.entries(iso.puertos)) {
    const tam = T === 18 ? 2.4 : 3.2;
    const dz = p.z >= 0 ? -(p.alto / 2 + tam * 0.6) : p.alto / 2 + tam * 0.6;
    marcas.push(marca(k, [p.x, -0.85, p.z + dz], tam, [0, -1, 0], [0, 0, 1]));
  }
  pieza('marcaje_puertos', 'interfaz', une(marcas), 'marca', {
    origen: 'documento',
    explotar: [0, -14, 0],
    descripcion: 'Numeración ISO de los puertos grabada junto a cada abertura',
  });

  // Tornillos de fijación imperdibles y pasador de centrado
  if (N.detalle >= 0) {
    const rt = T === 18 ? 1.5 : 2;
    const tornillos = [];
    for (const t of iso.tornillos) {
      tornillos.push(cilY(-hPin, hCuerpo - 2.5, rt, t.x, t.z, N, Math.max(8, N.radial / 2)));
      const rCab = Math.min(rt * 1.7, zMax - Math.abs(t.z) - 0.5);
      tornillos.push(cilY(hCuerpo - 2.5, hCuerpo - 0.2, rCab, t.x, t.z, N, Math.max(8, N.radial / 2)));
      if (N.detalle >= 1) tornillos.push(hexY(rt * 1.2, hCuerpo - 0.25, hCuerpo + 0.05, t.x, t.z));
    }
    pieza('tornillos_fijacion', 'fijacion', une(tornillos), 'acero', {
      origen: 'documento',
      explotar: [0, 26, 0],
      descripcion: `Tornillos de fijación imperdibles ${T === 18 ? 'M3' : 'M4'} (par ${T === 18 ? '0,9 … 1,1' : '1,8 … 2,2'} N·m)`,
    });
    pieza('pasador_centrado', 'fijacion', cilY(-hPin, 0.2, T === 18 ? 1.5 : 1.8, iso.puertos['1'].x, -zMax + 3, N), 'acero', {
      explotar: [0, -22, 0],
      descripcion: 'Pasador de centrado sobre la placa base',
    });
  }

  // Placa de identificación (la textura con la referencia se aplica en el visor)
  const yPlaca = hCuerpo - 6;
  {
    const g = new THREE.PlaneGeometry((xC1 - xC0) * 0.7, Math.min(9, hCuerpo * 0.35));
    g.translate((xC0 + xC1) / 2, yPlaca, zMax + 0.01);
    pieza('placa_identificacion', 'envolvente', g, 'placa', {
      explotar: [0, 0, 10],
      descripcion: 'Placa de identificación con el código de pedido',
    });
  }

  // ── Mando: servopilotaje, conector central, forma B o señales neumáticas ──
  const lados = mono ? ['14'] : ['14', '12'];
  if (esServo && !esP1) {
    for (const lado of lados) construirPiloto(lado, { xMin, xMax, hCuerpo, H3: C.H3, H2: C.H2, B3: 15.2, L3: C.L3, T }, N, pieza);
  }
  if (esP1) {
    // Interfaz ISO 15218 sin válvula servopilotada: placa de asiento con dos taladros M5
    for (const lado of lados) {
      const s = lado === '14' ? -1 : 1;
      const x0 = s < 0 ? xMin + 4 : xMax - 4 - 20;
      pieza(`asiento_piloto_${lado}`, `mando_${lado}`, bloque(x0, x0 + 20, hCuerpo, hCuerpo + 1.2, -6, 6, { r: 1, b: 0.3 }, N), 'pom', {
        explotar: [s * 8, 12, 0],
        descripcion: `Asiento para la válvula servopilotada ${lado} según ISO 15218 (sin servopilotaje en esta referencia)`,
      });
    }
  }
  if (esCentral) construirCentral(modelo, { xMin, xMax, xC0, xC1, hCuerpo, hTapa, zMax, C, T }, N, pieza, lados);
  if (esFormaB) construirFormaB({ xMin, xMax, xC0, xC1, hCuerpo, zMax, C, T, mono }, N, pieza);
  if (esVSPA) {
    for (const lado of ['14', '12']) {
      const s = lado === '14' ? -1 : 1;
      const x = s < 0 ? xMin + 4 : xMax - 4;
      pieza(`entrada_senal_${lado}`, `mando_${lado}`, cilY(hCuerpo - 0.6, hCuerpo - 0.02, 2.2, x, 0, N), 'laton', {
        explotar: [s * 10, 10, 0],
        descripcion: `Entrada de la señal neumática ${lado} (M5 en la placa base, pág. 59)`,
      });
    }
  }
  if (esDeteccion) {
    // Sensor inductivo en el extremo 12 (pág. 41-43). Forma aproximada; cotas de altura no identificables.
    pieza('sensor_posicion', 'mando_12', bloque(xC1 + 2, xMax - 2, hCuerpo, hCuerpo + 12, -8, 8, { r: 2, b: 0.5 }, N), 'pa', {
      explotar: [12, 14, 0],
      descripcion: 'Sensor inductivo que supervisa la posición normal de la corredera (contacto NC, 10…30 V DC)',
    });
    pieza('conector_sensor', 'mando_12', cilY(hCuerpo + 12, hCuerpo + 20, 4, xMax - 10, 0, N), 'laton', {
      explotar: [12, 22, 0],
      descripcion: 'Conector M8x1 del sensor',
    });
  }

  // ── Interior: alojamiento, galerías y corredera(s) ──
  const canales = [cilX(xC0 + 1, xC1 - 1, rAloj, yEje, 0, N, true)];
  for (const [k, p] of Object.entries(iso.puertos)) {
    if (k === '12' || k === '14') continue;
    canales.push(cilY(0, yEje, Math.min(p.ancho, p.alto) / 2.2, p.x, p.z * 0.5, N));
  }
  pieza('galerias', 'interior', une(canales), 'canal', {
    interno: true,
    explotar: [0, 0, 0],
    descripcion: 'Alojamiento de la corredera y galerías de los puertos (forma interior aproximada)',
  });

  // Una corredera por cada diseño distinto entre las funciones del modelo (p. ej. P53C/U/E).
  const variantes = {};
  for (const fn of modelo.funciones) {
    const dis = datos.correderas.disenos[`${T}|${fn}`];
    const clave = JSON.stringify(dis);
    (variantes[clave] ??= { fn, dis, funciones: [] }).funciones.push(fn);
  }
  Object.values(variantes).forEach((v, i) =>
    construirCorredera(v.fn, v.dis, { yEje, rAloj, xC0, xC1, xMin, xMax, T, mono, reposicion: modelo.reposicion, grupo: `corredera_${v.funciones.join('_')}`, funciones: v.funciones, reposicionUnaVez: i === 0 }, N, pieza),
  );
  void diseno;

  // ── Placa base esquemática (no es una referencia de este catálogo) ──
  construirPlacaBase(iso, { B1, T, hPin, yEje }, N, pieza);

  return raiz;
}

function construirPiloto(lado, d, N, pieza) {
  // Válvula servopilotada VSCS sobre la válvula (págs. 24–26): 41,9 × 15,2 mm.
  const s = lado === '14' ? -1 : 1;
  const largo = 41.9;
  const xExt = s < 0 ? d.xMin + 0.8 : d.xMax - 0.8;
  const x0 = s < 0 ? xExt : xExt - largo;
  const x1 = x0 + largo;
  const zA = d.B3 / 2;
  const y0 = d.hCuerpo;
  const y1 = d.H3;
  const xCon = s * d.L3; // eje del conector forma C (cota L3)
  const g = `mando_${lado}`;
  pieza(`piloto_${lado}`, g, bloque(x0, x1, y0, y1, -zA, zA, { r: 2, b: 0.6 }, N), 'pom', {
    origen: 'documento',
    envolvente: true,
    explotar: [s * 14, 22, 0],
    descripcion: `Válvula servopilotada ${lado} (VSCS, ISO 15218) que gobierna el émbolo ${lado}`,
  });
  // Bobina dentro de la carcasa (se ve en el corte)
  pieza(`bobina_${lado}`, g, cilY(y0 + 3, y1 - 4, 5.2, xCon, 0, N), 'cobre', {
    interno: true,
    explotar: [s * 14, 34, 0],
    descripcion: `Bobina ${lado}: al recibir tensión, el inducido abre el paso del aire de pilotaje`,
  });
  // Conector forma C (EN 175301-803): dos contactos planos y toma de tierra
  const pins = [];
  const yP = d.H2;
  for (const dz of [-2.6, 2.6]) pins.push(bloque(xCon - 0.4, xCon + 0.4, y1, yP, dz - 1.6, dz + 1.6, { r: 0.1, b: 0.05 }, N));
  pins.push(bloque(xCon - 2.4, xCon - 0.8, y1, yP - 1.2, -0.4, 0.4, { r: 0.1, b: 0.05 }, N));
  pieza(`conector_${lado}`, g, une(pins), 'laton', {
    origen: 'documento',
    explotar: [s * 14, 40, 0],
    descripcion: 'Conector del equipo forma C según EN 175301-803',
  });
  pieza(`zocalo_conector_${lado}`, g, bloque(xCon - 5, xCon + 5, y1 - 0.3, y1 + 1.2, -6.5, 6.5, { r: 1, b: 0.3 }, N), 'pom', {
    explotar: [s * 14, 36, 0],
    descripcion: 'Zócalo del conector con junta',
  });
  // LED y accionamiento manual auxiliar en el extremo
  pieza(`led_${lado}`, g, cilX(s < 0 ? x0 - 0.3 : x1 - 0.5, s < 0 ? x0 + 0.5 : x1 + 0.3, 1.3, y1 - 5, 4, N), 'led', {
    explotar: [s * 22, 22, 0],
    descripcion: `Indicador del estado de la bobina ${lado}`,
  });
  pieza(`manual_${lado}`, g, une([cilX(s < 0 ? x0 - 0.8 : x1 - 0.2, s < 0 ? x0 + 0.2 : x1 + 0.8, 2.4, y0 + 6, -2, N), bloque(s < 0 ? x0 - 0.8 : x1 + 0.55, s < 0 ? x0 - 0.55 : x1 + 0.8, y0 + 5.6, y0 + 6.4, -3.6, -0.4, { r: 0.05, b: 0.02 }, N)]), 'azul', {
    origen: 'documento',
    explotar: [s * 26, 22, 0],
    descripcion: 'Accionamiento manual auxiliar: conmuta la válvula sin tensión (puesta en marcha)',
  });
  pieza(`tornillos_piloto_${lado}`, g, une([cilY(y1 - 2, y1 + 0.1, 1.3, x0 + 3, -zA + 3, N, 10), cilY(y1 - 2, y1 + 0.1, 1.3, x1 - 3, zA - 3, N, 10)]), 'acero', {
    explotar: [s * 14, 30, 0],
    descripcion: 'Tornillos de la válvula servopilotada',
  });
}

function construirCentral(modelo, d, N, pieza, lados) {
  const { C, hTapa, zMax, xMin, xMax, T } = d;
  const m12 = modelo.conectorId === 'centralM12';
  const rRosca = m12 ? 6 : 4;
  const xCon = xMin + (C.L3 ?? C.L2); // pág. 51 (L2) y 56 (L3)
  const yTope = C.H1;
  const g = 'mando';
  const partes = [cilY(hTapa - 1, yTope - 3.5, rRosca, xCon, 0, N), cilY(yTope - 3.5, yTope, rRosca * 0.82, xCon, 0, N)];
  // Filetes de la rosca (solo visuales; manda la cota nominal M8x1/M12x1)
  if (N.detalle >= 1)
    for (let y = hTapa + 1.2; y < yTope - 4; y += 1) {
      const t = new THREE.TorusGeometry(rRosca, 0.22, 4, N.radial);
      t.rotateX(Math.PI / 2);
      t.translate(xCon, y, 0);
      partes.push(t);
    }
  pieza('conector_central', g, une([...partes, hexY(rRosca * 2.1, hTapa - 1.2, hTapa + 0.6, xCon, 0)]), 'laton', {
    origen: 'documento',
    explotar: [0, 24, 0],
    descripcion: `Conector central ${m12 ? 'M12x1 de 3 pines: 2 = bobina 12, 3 = común, 4 = bobina 14' : 'M8x1 de 4 pines: 2 = bobina 12/10, 3 = común, 4 = bobina 14/10'} (pág. ${T === 18 ? 51 : 56})`,
  });
  pieza('pines_conector', g, une([-1.6, 0, 1.6].map((dz) => cilY(yTope - 3.2, yTope - 0.4, 0.4, xCon + (dz === 0 ? -1.2 : 0.8), dz, N, 8))), 'laton', {
    explotar: [0, 30, 0],
    descripcion: 'Contactos del conector',
  });
  // Carcasas de bobina en los extremos (POM) con bobina, LED y accionamiento manual
  for (const lado of ['14', '12']) {
    const s = lado === '14' ? -1 : 1;
    const activo = lados.includes(lado);
    const xE = s < 0 ? xMin : xMax;
    const xI = s < 0 ? d.xC0 : d.xC1;
    if (activo)
      pieza(`bobina_${lado}`, `mando_${lado}`, cilX(Math.min(xE, xI) + 3, Math.max(xE, xI) - 3, zMax * 0.55, hTapa * 0.62, 0, N), 'cobre', {
        interno: true,
        explotar: [s * 16, 18, 0],
        descripcion: `Bobina ${lado} de la válvula servopilotada integrada`,
      });
    pieza(`led_${lado}`, `mando_${lado}`, bloque(xE - s * 9 - 2, xE - s * 9 + 2, hTapa - 0.4, hTapa + 0.3, -zMax + 2, -zMax + 5, { r: 0.4, b: 0.1 }, N), 'led', {
      explotar: [s * 16, 26, 0],
      descripcion: `Diodo emisor de luz de la bobina ${lado}`,
    });
    if (activo)
      pieza(`manual_${lado}`, `mando_${lado}`, cilY(hTapa - 0.5, hTapa + 1.2, T === 18 ? 2.6 : 3.4, xE - s * 9, zMax * 0.25, N), 'azul', {
        origen: 'documento',
        explotar: [s * 16, 30, 0],
        descripcion: 'Accionamiento manual auxiliar sin enclavamiento',
      });
  }
}
function construirFormaB(d, N, pieza) {
  const { xMin, xMax, xC0, xC1, hCuerpo, zMax, C, mono } = d;
  const lados = mono ? ['14'] : ['14', '12'];
  for (const lado of lados) {
    const s = lado === '14' ? -1 : 1;
    const xE = s < 0 ? xMin : xMax;
    const xI = s < 0 ? xC0 : xC1;
    const a = Math.min(xE, xI);
    const b = Math.max(xE, xI);
    pieza(`bobina_${lado}`, `mando_${lado}`, bloque(a + 4, b - 2, 2, hCuerpo - 2, -zMax + 1.5, zMax - 1.5, { r: 2, b: 0.6 }, N), 'pom', {
      envolvente: true,
      explotar: [s * 20, 0, 0],
      descripcion: `Solenoide ${lado} con conector cuadrado forma B (estándar industrial, 11 mm)`,
    });
    pieza(`conector_${lado}`, `mando_${lado}`, bloque(a + 8, a + 8 + 18, hCuerpo - 2, C.H4, -9, 9, { r: 1.5, b: 0.4 }, N), 'pa', {
      origen: 'documento',
      explotar: [s * 20, 16, 0],
      descripcion: 'Zócalo del conector forma B',
    });
    pieza(`manual_${lado}`, `mando_${lado}`, cilY(hCuerpo - 0.5, hCuerpo + 1, 2.6, (xI + (s < 0 ? -6 : 6)), 0, N), 'azul', {
      explotar: [s * 20, 10, 0],
      descripcion: 'Accionamiento manual auxiliar',
    });
    pieza(`led_${lado}`, `mando_${lado}`, cilY(C.H4 - 0.4, C.H4 + 0.2, 1.3, a + 12, 5, N), 'led', {
      explotar: [s * 20, 20, 0],
      descripcion: 'Indicación del estado (con caja tomacorriente con LED)',
    });
  }
}

function construirCorredera(funcion, diseno, d, N, pieza) {
  const { yEje, rAloj, xC0, xC1 } = d;
  const rEje = rAloj * 0.45;
  const rLand = rAloj * 0.96;
  for (const [segId, dis] of Object.entries(diseno)) {
    const w = dis.semiancho;
    const xs = dis.juntas;
    const esT32 = funcion.startsWith('T32');
    const lado = segId === 'spool_12' ? 1 : segId === 'spool_14' ? -1 : 0;
    // extensión de la corredera hasta los émbolos
    const xA = lado === 1 ? Math.min(...xs) - 3 : xC0 + 2 + dis.carrera;
    const xB = lado === -1 ? Math.max(...xs) + 3 : xC1 - 2 - dis.carrera;
    const partes = [cilX(Math.min(xA, Math.min(...xs) - w), Math.max(xB, Math.max(...xs) + w), rEje, yEje, 0, N)];
    for (const c of xs) partes.push(cilX(c - w, c + w, rLand * 0.9, yEje, 0, N));
    pieza(segId, d.grupo, une(partes), 'corredera', {
      interno: true,
      movil: segId,
      funciones: d.funciones,
      explotar: [0, 0, 30 + (esT32 ? (lado > 0 ? 12 : 0) : 0)],
      descripcion: esT32
        ? `Corredera de la válvula 3/2 del lado ${segId.slice(-2)}: comunica ${segId === 'spool_14' ? '4 con 1 o con 5' : '2 con 1 o con 3'}`
        : 'Corredera del émbolo: sus juntas abren y cierran los pasos entre 1, 2, 3, 4 y 5',
    });
    const juntas = xs.map((c) => toroX(c, rLand * 0.92, Math.min(w * 0.55, 0.9), yEje, 0, N));
    pieza(`juntas_${segId}`, d.grupo, une(juntas), 'nbr', {
      interno: true,
      movil: segId,
      funciones: d.funciones,
      explotar: [0, 0, 30 + (esT32 && lado > 0 ? 12 : 0)],
      descripcion: 'Juntas blandas de la corredera (catálogo: tipo de junta blanda)',
    });
    // émbolos de pilotaje en los extremos
    const embolos = [];
    if (lado <= 0) embolos.push(cilX(xC0 - 4, xC0 + 2 + dis.carrera, rAloj * 1.25, yEje, 0, N));
    if (lado >= 0 && !(funcion === 'M52' && d.reposicion === 'Muelle mecánico'))
      embolos.push(cilX(xC1 - 2 - dis.carrera, Math.min(xC1 + 4, d.xMax - 1), rAloj * (funcion === 'M52' ? 0.95 : 1.25), yEje, 0, N));
    pieza(`embolos_${segId}`, d.grupo, une(embolos), 'pom', {
      interno: true,
      movil: segId,
      funciones: d.funciones,
      explotar: [0, 0, 30 + (esT32 && lado > 0 ? 12 : 0)],
      descripcion: 'Émbolos de pilotaje: el aire de las válvulas servopilotadas empuja la corredera',
    });
  }
  // Reposición (común a todas las variantes del modelo)
  if (!d.reposicionUnaVez) return;
  const funcionDef = funcion;
  if (funcionDef === 'M52' && d.reposicion === 'Muelle mecánico') {
    const fin = Math.min(xC1 + 9, d.xMax - 0.8);
    pieza('muelle', 'interior', muelleX(xC1 - 1, fin, rAloj * 0.75, 0.45, 7, yEje, 0, N), 'acero', {
      interno: true,
      movil: 'muelle',
      explotar: [26, 0, 30],
      descripcion: 'Muelle mecánico de reposición: devuelve la corredera a la posición normal (1→2, 4→5)',
    });
  } else if (funcionDef === 'M52' || funcionDef.startsWith('T32')) {
    pieza('camara_muelle_neumatico', 'interior', cilX(xC1 - 1, Math.min(xC1 + 6, d.xMax - 0.8), rAloj * 1.05, yEje, 0, N), 'canal', {
      interno: true,
      explotar: [26, 0, 30],
      descripcion: 'Muelle neumático: la presión de alimentación sobre un émbolo menor repone la corredera',
    });
  } else if (funcionDef.startsWith('P53')) {
    for (const s of [-1, 1]) {
      const xx = s < 0 ? xC0 : xC1;
      pieza(`muelle_${s < 0 ? '14' : '12'}`, 'interior', muelleX(xx - s * 1, xx + s * 8, rAloj * 0.75, 0.45, 6, yEje, 0, N), 'acero', {
        interno: true,
        movil: `muelle_${s < 0 ? '14' : '12'}`,
        explotar: [s * 26, 0, 30],
        descripcion: 'Muelle de centrado: lleva la corredera a la posición central sin señal',
      });
    }
  }
}

function construirPlacaBase(iso, d, N, pieza) {
  const { B1, T, hPin } = d;
  const { L, H, W } = medidasPlacaBase(iso, B1, T);
  pieza('placa_base', 'placa_base', bloque(-L / 2, L / 2, -H, -0.9, -W / 2, W / 2, { r: 1.5, b: 0.5 }, N), 'base', {
    esquematica: true,
    explotar: [0, -36, 0],
    descripcion: 'Placa base individual esquemática (no es una referencia de este catálogo); muestra las salidas de los puertos',
  });
  void hPin;
  // Salidas: 2 y 4 por delante (+Z), 1, 3 y 5 por detrás (−Z), 12 y 14 en los extremos.
  const marcas = [];
  const tam = T === 18 ? 3.2 : 4.2;
  const ySal = -H * 0.55; // igual que en puertosValvula()
  const salidas = [];
  for (const [k, p] of Object.entries(iso.puertos)) {
    let pos, normal;
    if (k === '2' || k === '4') {
      pos = [p.x, ySal, W / 2];
      normal = [0, 0, 1];
    } else if (k === '1' || k === '3' || k === '5') {
      pos = [p.x, ySal, -W / 2];
      normal = [0, 0, -1];
    } else {
      pos = [k === '14' ? -L / 2 : L / 2, ySal, 0];
      normal = [k === '14' ? -1 : 1, 0, 0];
    }
    const r = T === 18 ? 2.6 : 3.6;
    const g = new THREE.CylinderGeometry(r, r, 0.6, N.radial);
    g.rotateX(Math.PI / 2);
    const n = new THREE.Vector3(...normal);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    g.applyQuaternion(q);
    g.translate(pos[0] + n.x * 0.3, pos[1], pos[2] + n.z * 0.3);
    salidas.push(g);
    const off = n.clone().multiplyScalar(0.7);
    const arriba = k === '12' || k === '14' ? [0, 1, 0] : [0, 1, 0];
    marcas.push(marca(k, [pos[0] + off.x, pos[1] + r + tam * 0.75, pos[2] + off.z], tam, normal, arriba));
  }
  pieza('salidas_placa_base', 'placa_base', une(salidas), 'nbr', {
    esquematica: true,
    explotar: [0, -36, 0],
    descripcion: 'Bocas de conexión de la placa base esquemática',
  });
  pieza('marcaje_placa_base', 'placa_base', une(marcas), 'marca', {
    esquematica: true,
    explotar: [0, -36, 0],
    descripcion: 'Numeración de las bocas de la placa base',
  });
}

function construirVSCS(modelo, N, pieza) {
  // Válvula servopilotada suelta (págs. 26 y 36). X: largo L1; Y: alto; Z: ancho B1.
  const C = modelo.cotas_mm;
  const m12 = modelo.conectorId === 'M12';
  const x0 = -C.L1 / 2;
  const x1 = C.L1 / 2;
  const z = C.B1 / 2;
  const hCuerpo = C.H3;
  pieza('piloto', 'mando', bloque(x0 + 0.8, x1, 0, hCuerpo, -z, z, { r: 2, b: 0.6 }, N), 'pom', {
    origen: 'documento',
    envolvente: true,
    explotar: [0, 0, 0],
    descripcion: 'Cuerpo de la válvula servopilotada de 3/2 vías según ISO 15218',
  });
  pieza('bobina', 'mando', cilY(2, hCuerpo - 2, 5, x0 + C.L2, 0, N), 'cobre', {
    interno: true,
    explotar: [0, 14, 10],
    descripcion: 'Bobina',
  });
  const xc = x0 + C.L2;
  if (m12) {
    pieza('conector', 'mando', une([cilY(hCuerpo, hCuerpo + C.H2 - 2, 6, xc, 0, N), cilY(hCuerpo + C.H2 - 2, hCuerpo + C.H2, 5, xc, 0, N)]), 'laton', {
      origen: 'documento',
      explotar: [0, 14, 0],
      descripcion: 'Conector M12 según IEC 61076-2-101',
    });
  } else {
    const pins = [];
    for (const dz of [-2.6, 2.6]) pins.push(bloque(xc - 0.4, xc + 0.4, hCuerpo, hCuerpo + C.H2, dz - 1.6, dz + 1.6, { r: 0.1, b: 0.05 }, N));
    pieza('conector', 'mando', une(pins), 'laton', {
      origen: 'documento',
      explotar: [0, 14, 0],
      descripcion: 'Conector forma C según EN 175301-803',
    });
  }
  pieza('manual', 'mando', cilX(x0, x0 + 1.2, 2.4, 6, -2, N), 'azul', {
    explotar: [-10, 0, 0],
    descripcion: 'Accionamiento manual auxiliar',
  });
  pieza('junta_iso15218', 'interfaz', bloque(x0 + 6, x1 - 6, -0.8, 0, -z + 2, z - 2, { r: 1, b: 0.1 }, N), 'nbr', {
    explotar: [0, -10, 0],
    descripcion: 'Junta de la interfaz ISO 15218',
  });
}

function largoISOForma(T) {
  return T === 18 ? 53.4 : 77;
}

export function ejeCorredera(T) {
  // Eje del alojamiento de la corredera: el catálogo no lo acota (aproximado).
  return T === 18 ? { yEje: 13.5, rAloj: 4.6 } : { yEje: 18.5, rAloj: 6.6 };
}

export function medidasPlacaBase(iso, B1, T) {
  return { L: iso.largoPlaca + 10, H: T === 18 ? 24 : 32, W: B1 + 6 };
}

/**
 * Posiciones (mm, sistema de la válvula) de cada puerto: en la interfaz, sobre el eje de
 * la corredera y en la boca de la placa base esquemática. Las usan el flujo y el quiz.
 */
export function puertosValvula(modelo, datos) {
  if (!modelo.tamano_mm) return null;
  const T = modelo.tamano_mm;
  const iso = datos.patronISO15407[String(T)];
  const { yEje } = ejeCorredera(T);
  const { L, H, W } = medidasPlacaBase(iso, modelo.cotas_mm.B1, T);
  const ySal = -H * 0.55;
  const res = { yEje, puertos: {} };
  for (const [k, p] of Object.entries(iso.puertos)) {
    let salida;
    let normal;
    if (k === '2' || k === '4') [salida, normal] = [[p.x, ySal, W / 2], [0, 0, 1]];
    else if (k === '1' || k === '3' || k === '5') [salida, normal] = [[p.x, ySal, -W / 2], [0, 0, -1]];
    else [salida, normal] = [[k === '14' ? -L / 2 : L / 2, ySal, 0], [k === '14' ? -1 : 1, 0, 0]];
    res.puertos[k] = { interfaz: [p.x, 0, p.z], eje: [p.x, yEje, 0], salida, normal };
  }
  return res;
}

/** Caja envolvente de las piezas que cuentan para las cotas (excluye lo esquemático). */
export function cajaCatalogo(raiz) {
  const caja = new THREE.Box3();
  raiz.updateMatrixWorld(true);
  raiz.traverse((o) => {
    if (o.isMesh && !o.userData.esquematica) caja.expandByObject(o);
  });
  return caja;
}

// Utilidades compartidas con el modelo detallado (src/nucleo/detalle.js)
export { limpia, une, bloque, cilX, cilY, toroX, muelleX, hexY, oblongoY, marca };
