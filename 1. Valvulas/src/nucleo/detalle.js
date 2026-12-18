// Modelo detallado «estilo CAD» de una sola referencia, con despiece completo:
//
//   546697  VSVA-B-B52-H-A2-1C1  (biestable 5/2, 18 mm, dos válvulas servopilotadas
//           ISO 15218 con conector forma C, 24 V DC) — la válvula de la pág. 3 [8][9]
//
// montada como en la batería de la pág. 3: sobre su placa base individual
// NAS-1/8-02-VDMA (161115, pág. 71), con racores QS-G1/8-8, silenciadores U-1/8-B,
// tapones B-M5 (pág. 83) y cajas tomacorriente con LED KMEB-1-24-2.5-LED (pág. 84).
//
// Mismo sistema de ejes que geometria.js (mm): X a lo largo de la corredera (0 en el
// puerto 1, lado 14 en −X), Y hacia arriba (0 en la cara de montaje), Z transversal
// (+Z: cara de las salidas 2 y 4 de la placa base).
//
// Origen de cada cota en userData.origen:
//   'catalogo p.N'  cota leída en la tabla o en el plano de la página N
//   'aproximado'    forma o medida que el catálogo no da (interior, accesorios sin plano)

import * as THREE from 'three';
import { NIVELES, limpia, une, cilX, cilY, toroX, muelleX, marca, ejeCorredera } from './geometria.js';

export const DETALLES = {
  546697: {
    modelo: 'detalle-546697',
    titulo: 'VSVA-B-B52-H-A2-1C1 sobre placa base NAS-1/8-02-VDMA',
    paginas: [3, 21, 25, 28, 71, 83, 84],
  },
};

// ── Cotas del catálogo ──
const V = { L1: 107.8, L2: 53.9, L3: 21.3, L4: 53.1, B1: 18, B2: 12.5, B3: 15.2, H1: 80.6, H2: 62.2, H3: 53.6, H5: 30.3, H6: 5.4 }; // pág. 25
const NAS = { B1: 28.5, B2: 18, D3: 5.5, H1: 31, H2: 10, H4: 7, H5: 20, H6: 14.5, L1: 79, L2: 66.5, L3: 17, L4: 40, L5: 32 }; // pág. 71

/** Lista de piezas del despiece (n.º de posición → descripción). */
export const DESPIECE = [
  { n: 1, nombre: 'Cuerpo de la válvula', material: 'aluminio', cant: 1, origen: 'catálogo p. 21 y 25' },
  { n: 2, nombre: 'Tapas finales con escape del pilotaje', material: 'pa', cant: 2, origen: 'p. 25 (forma aproximada)' },
  { n: 3, nombre: 'Tornillos de las tapas', material: 'acero', cant: 8, origen: 'p. 25' },
  { n: 4, nombre: 'Juntas de las tapas', material: 'nbr', cant: 2, origen: 'aproximado' },
  { n: 5, nombre: 'Corredera', material: 'corredera', cant: 1, origen: 'diseñada desde el símbolo' },
  { n: 6, nombre: 'Juntas blandas de la corredera', material: 'nbr', cant: 3, origen: 'diseñada desde el símbolo' },
  { n: 7, nombre: 'Émbolos de pilotaje 14 y 12 con junta labial', material: 'pa', cant: 2, origen: 'aproximado' },
  { n: 8, nombre: 'Tornillos de fijación imperdibles M3', material: 'acero', cant: 2, origen: 'p. 25 [4]' },
  { n: 9, nombre: 'Pasador de centrado', material: 'acero', cant: 1, origen: 'p. 25' },
  { n: 10, nombre: 'Junta de la interfaz ISO 15407-1', material: 'nbr', cant: 1, origen: 'p. 8' },
  { n: 11, nombre: 'Placa de identificación', material: 'placa', cant: 1, origen: 'p. 24 [2]' },
  { n: 12, nombre: 'Juntas de la interfaz ISO 15218', material: 'nbr', cant: 2, origen: 'aproximado' },
  { n: 13, nombre: 'Cuerpo de la válvula servopilotada', material: 'pa', cant: 2, origen: 'p. 25' },
  { n: 14, nombre: 'Accionamiento manual auxiliar sin enclavamiento', material: 'azul', cant: 2, origen: 'p. 25 [3]' },
  { n: 15, nombre: 'Bobina encapsulada con conector forma C (EN 175301-803)', material: 'pa', cant: 2, origen: 'p. 25 [1]' },
  { n: 16, nombre: 'Bobinado de cobre', material: 'cobre', cant: 2, origen: 'aproximado' },
  { n: 17, nombre: 'Tubo guía y núcleo fijo', material: 'acero', cant: 2, origen: 'aproximado' },
  { n: 18, nombre: 'Inducido con muelle de retorno', material: 'acero', cant: 2, origen: 'aproximado' },
  { n: 19, nombre: 'Culata magnética', material: 'acero', cant: 2, origen: 'aproximado' },
  { n: 20, nombre: 'Contactos del conector forma C', material: 'laton', cant: 6, origen: 'p. 25 (H2)' },
  { n: 21, nombre: 'Tornillos de la válvula servopilotada', material: 'acero', cant: 4, origen: 'p. 25' },
  { n: 22, nombre: 'Caja tomacorriente con LED KMEB-1-24-2.5-LED (151688)', material: 'carcasa', cant: 2, origen: 'p. 84; altura H1 p. 25' },
  { n: 23, nombre: 'Junta de la caja tomacorriente', material: 'nbr', cant: 2, origen: 'aproximado' },
  { n: 24, nombre: 'Tornillo central de la caja tomacorriente', material: 'acero', cant: 2, origen: 'aproximado' },
  { n: 25, nombre: 'Cable de conexión de 2,5 m (se muestra cortado)', material: 'pvc', cant: 2, origen: 'p. 84' },
  { n: 26, nombre: 'Placa base individual NAS-1/8-02-VDMA (161115)', material: 'aluminio', cant: 1, origen: 'p. 71' },
  { n: 27, nombre: 'Racores rápidos QS-G1/8-8 (186098) en 1, 2 y 4', material: 'niquel', cant: 3, origen: 'p. 83 (forma aproximada)' },
  { n: 28, nombre: 'Silenciadores U-1/8-B (6841) en 3 y 5', material: 'sinterizado', cant: 2, origen: 'p. 83 (forma aproximada)' },
  { n: 29, nombre: 'Tapones B-M5 (3843) en 12 y 14', material: 'niquel', cant: 2, origen: 'p. 83 (forma aproximada)' },
];

// ───────────────────────── utilidades ─────────────────────────
const EJE_Y = new THREE.Vector3(0, 1, 0);

/** Pieza de revolución: perfil [[r, y], …] alrededor de Y (sin radio 0: evita caras nulas). */
function torno(perfil, seg) {
  return new THREE.LatheGeometry(
    perfil.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.02), y)),
    seg,
  );
}
/** Lleva una geometría construida sobre +Y a la dirección `n` y la sitúa en `p`. */
function orientar(g, n, p) {
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(EJE_Y, new THREE.Vector3(...n).normalize()));
  g.translate(...p);
  return g;
}
/** Rectángulo redondeado como Shape. */
function rr(a0, a1, b0, b1, r) {
  const s = new THREE.Shape();
  if (r <= 0.3) {
    // aristas vivas: un arco tan pequeño se aplasta al cuantizar (caras nulas)
    s.moveTo(a0, b0);
    s.lineTo(a1, b0);
    s.lineTo(a1, b1);
    s.lineTo(a0, b1);
    s.lineTo(a0, b0);
    return s;
  }
  r = Math.min(r, (a1 - a0) / 2.01, (b1 - b0) / 2.01);
  s.moveTo(a0 + r, b0);
  s.lineTo(a1 - r, b0);
  s.absarc(a1 - r, b0 + r, r, -Math.PI / 2, 0, false);
  s.lineTo(a1, b1 - r);
  s.absarc(a1 - r, b1 - r, r, 0, Math.PI / 2, false);
  s.lineTo(a0 + r, b1);
  s.absarc(a0 + r, b1 - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(a0, b0 + r);
  s.absarc(a0 + r, b0 + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
function agujero(cx, cy, r) {
  const h = new THREE.Path();
  h.absarc(cx, cy, r, 0, Math.PI * 2, true);
  return h;
}
function ranura(cx, cy, ancho, alto) {
  const h = new THREE.Path();
  const r = Math.min(ancho, alto) / 2;
  if (ancho >= alto) {
    const d = ancho / 2 - r;
    h.absarc(cx + d, cy, r, -Math.PI / 2, Math.PI / 2, false);
    h.absarc(cx - d, cy, r, Math.PI / 2, Math.PI * 1.5, false);
  } else {
    const d = alto / 2 - r;
    h.absarc(cx, cy + d, r, 0, Math.PI, false);
    h.absarc(cx, cy - d, r, Math.PI, Math.PI * 2, false);
  }
  return h;
}
/** Placa horizontal: contorno (x, z) con agujeros, de y0 a y1, con bisel b. */
function placaY(forma, y0, y1, b, N) {
  const g = new THREE.ExtrudeGeometry(forma, {
    depth: Math.max(y1 - y0 - 2 * b, 0.01),
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: b > 0 ? N.bisel + 1 : 1,
    curveSegments: N.curva * 2,
  });
  g.rotateX(Math.PI / 2); // (sx, sy, d) → (sx, −d, sy)
  g.translate(0, y1 - b, 0);
  return g;
}
/** Placa vertical: contorno (x, y) extruido en Z de z0 a z1. */
function placaZ(forma, z0, z1, b, N) {
  const g = new THREE.ExtrudeGeometry(forma, {
    depth: Math.max(z1 - z0 - 2 * b, 0.01),
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: b > 0 ? N.bisel + 1 : 1,
    curveSegments: N.curva * 2,
  });
  g.translate(0, 0, z0 + b);
  return g;
}
/** Sección (−z, y) extruida a lo largo de X entre x0 y x1. */
function perfilX(forma, x0, x1, b, N) {
  const g = new THREE.ExtrudeGeometry(forma, {
    depth: Math.max(x1 - x0 - 2 * b, 0.01),
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: b > 0 ? N.bisel + 1 : 1,
    curveSegments: N.curva * 2,
  });
  g.rotateY(Math.PI / 2); // (a, b, d) → (d, b, −a)
  g.translate(x0 + b, 0, 0);
  return g;
}
/** Sección poligonal con chaflanes en las esquinas superiores. */
function seccionTejado(z, y0, y1, ch) {
  const s = new THREE.Shape();
  s.moveTo(-z, y0);
  s.lineTo(z, y0);
  s.lineTo(z, y1 - ch);
  s.lineTo(z - ch, y1);
  s.lineTo(-z + ch, y1);
  s.lineTo(-z, y1 - ch);
  s.lineTo(-z, y0);
  return s;
}
/** Rosca: hélice de sección redonda alrededor de Y (solo LOD0). */
function rosca(r, paso, y0, y1, N) {
  const vueltas = (y1 - y0) / paso;
  class H extends THREE.Curve {
    getPoint(t, v = new THREE.Vector3()) {
      const a = t * vueltas * Math.PI * 2;
      return v.set(r * Math.cos(a), y0 + (y1 - y0) * t, r * Math.sin(a));
    }
  }
  return new THREE.TubeGeometry(new H(), Math.ceil(vueltas * N.radial * 0.75), paso * 0.28, 5, false);
}
/** Tornillo de cabeza cilíndrica con hexágono interior, eje +Y, cara de apoyo en y=0. */
function tornilloAllen(dNom, largo, dCab, hCab, N, { conRosca = true } = {}) {
  const r = dNom / 2;
  const rc = dCab / 2;
  const s = 0.43 * dNom; // entrecaras del hexágono interior
  const partes = [
    torno(
      [
        [r * 0.75, -largo],
        [r, -largo + r * 0.3],
        [r, -0.05],
        [rc * 0.98, 0],
        [rc, 0.12],
        [rc, hCab - 0.25],
        [rc - 0.25, hCab],
        [s * 0.62, hCab],
        [s * 0.62, hCab - s * 0.9],
        [s * 0.2, hCab - s * 1.1],
      ],
      N.radial,
    ),
  ];
  // Hexágono interior: tapa oscura de 6 lados en el fondo del alojamiento
  const hex = new THREE.CylinderGeometry(s * 0.58, s * 0.58, 0.05, 6);
  hex.translate(0, hCab - s * 0.88, 0);
  partes.push(hex);
  if (conRosca && N.detalle >= 2) partes.push(rosca(r * 0.97, dNom * 0.18 + 0.32, -largo + r * 0.5, -Math.min(largo * 0.35, 1.5), N));
  return une(partes);
}
/** Tornillo de cabeza alomada (tapas). */
function tornilloAlomado(dNom, largo, dCab, hCab, N) {
  const r = dNom / 2;
  const rc = dCab / 2;
  const perfil = [
    [r * 0.75, -largo],
    [r, -largo + 0.3],
    [r, 0],
    [rc, 0],
  ];
  for (let i = 1; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2);
    perfil.push([rc * Math.cos(a) + 0.02, hCab * Math.sin(a)]);
  }
  const g = torno(perfil, N.radial);
  // Huella cruzada (dos ranuras finas, sobresalen 0,02 mm para leerse en el render)
  const c1 = new THREE.BoxGeometry(dCab * 0.62, 0.06, dCab * 0.12);
  c1.translate(0, hCab + 0.005, 0);
  const c2 = c1.clone().rotateY(Math.PI / 2);
  return une([g, c1, c2]);
}
/** Prisma hexagonal sobre Y por entrecaras. */
function hexagono(sw, y0, y1, ch = 0.3) {
  const R = sw / Math.sqrt(3);
  const g = new THREE.CylinderGeometry(R - ch, R, y1 - y0, 6);
  g.rotateY(Math.PI / 6);
  g.translate(0, (y0 + y1) / 2, 0);
  return g;
}

// ───────────────────────── constructor ─────────────────────────
/**
 * @param {object} datos  valvulas.json (patrón ISO y diseño de la corredera)
 * @param {0|1|2} nivel
 */
export function construirDetalle(datos, nivel = 0) {
  const N = NIVELES[nivel];
  const raiz = new THREE.Group();
  raiz.name = 'valvula';
  raiz.userData = { modelo: DETALLES[546697].modelo, nivel, unidades: 'mm', detalle: true };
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
      esquematica: false,
      accesorio: !!extra.accesorio,
      explotar: extra.explotar ?? [0, 0, 0],
      movil: extra.movil ?? null,
      movilSenal: extra.movilSenal ?? null,
      funciones: extra.funciones ?? null,
      numero: extra.numero ?? null,
      descripcion: extra.descripcion ?? '',
    };
    grupo(grupoNombre).add(m);
    return m;
  };

  const iso = datos.patronISO15407['18'];
  const dis = datos.correderas.disenos['18|B52'].spool;
  const { yEje, rAloj } = ejeCorredera(18);
  const zV = V.B1 / 2;
  const xFin = V.L1 - V.L2; // extremo del lado 12 (53,9)
  const xIni = -V.L2; // extremo del lado 14 (−53,9)
  const xC = 32.4; // cuerpo de aluminio: ±32,4 (medido en el plano de la pág. 25, ±0,5 mm)
  const xRef = V.L4 - V.L2; // línea de referencia de L3 (−0,8)

  // ═════════════ 1 · Cuerpo ═════════════
  {
    // Placa inferior con las bocas ISO 15407-1, los pasos de los tornillos y del pasador
    const inf = rr(-xC + 0.5, xC - 0.5, -zV + 0.5, zV - 0.5, 1);
    for (const [k, p] of Object.entries(iso.puertos)) {
      if (p.ranura) inf.holes.push(ranura(p.x, p.z, p.ancho, p.alto));
      else inf.holes.push(ranura(p.x, p.z, p.ancho, p.alto));
      void k;
    }
    for (const t of iso.tornillos) inf.holes.push(agujero(t.x, t.z, 1.75));
    inf.holes.push(agujero(-17.8, -5.2, 1.3));
    const partes = [placaY(inf, 0, 6.3, 0.5, N)];
    // Núcleo con aristas redondeadas
    // Núcleo con las caras laterales rehundidas 0,4 mm (zona de la placa de identificación)
    partes.push(placaY(rr(-xC + 0.5, xC - 0.5, -zV + 0.9, zV - 0.9, 1), 6.3, 25.6, 0.5, N));
    // Placa superior con los alojamientos de las cabezas de los tornillos imperdibles
    const sup = rr(-xC + 0.4, xC - 0.4, -zV + 0.4, zV - 0.4, 1);
    for (const t of iso.tornillos) sup.holes.push(agujero(t.x, t.z, 2.95));
    partes.push(placaY(sup, 25.6, V.H5, 0.4, N));
    // Ranura para la placa de identificación (pág. 24 [2]): marco en la cara delantera
    for (const [a, b] of [
      [-12.2, -11.4],
      [11.4, 12.2],
    ])
      partes.push(placaZ(rr(a, b, 10.5, 21.5, 0.2), zV - 0.6, zV, 0, N));
    partes.push(placaZ(rr(-12.2, 12.2, 21.5, 22.3, 0.2), zV - 0.6, zV, 0, N));
    partes.push(placaZ(rr(-12.2, 12.2, 9.7, 10.5, 0.2), zV - 0.6, zV, 0, N));
    pieza('cuerpo', 'envolvente', une(partes), 'aluminio', {
      envolvente: true,
      numero: 1,
      origen: 'catálogo p. 25 (B1, H5); largo del cuerpo medido en el plano',
      descripcion: 'Cuerpo de fundición inyectada de aluminio con la interfaz ISO 15407-1 (18 mm)',
    });
    // Placa de identificación (9 × 20 mm) en su ranura
    const g = new THREE.PlaneGeometry(22.8, 11);
    g.translate(0, 16, zV - 0.35);
    pieza('placa_identificacion', 'envolvente', g, 'placa', { numero: 11, explotar: [0, 0, 30], descripcion: 'Placa de identificación con el código de pedido' });
  }

  // ═════════════ 2–4 · Tapas finales, tornillos y juntas ═════════════
  for (const s of [-1, 1]) {
    const lado = s < 0 ? '14' : '12';
    const x0 = s < 0 ? xIni : xC;
    const x1 = s < 0 ? -xC : xFin;
    // Cuerpo de la tapa + placa frontal (1,6 mm) con los alojamientos de los 4 tornillos
    const xCara = s < 0 ? x0 : x1;
    const xIntCara = xCara - s * 1.6;
    const [ta, tb] = s < 0 ? [xIntCara, x1] : [x0, xIntCara];
    const frente = rr(-zV + 0.8, zV - 0.8, 0, V.H5, 1.6);
    for (const y of [3.6, 22]) for (const z of [-6.1, 6.1]) frente.holes.push(agujero(-z, y, 2.45));
    const [fa, fb] = s < 0 ? [x0, xIntCara] : [xIntCara, x1];
    const partes = [placaY(rr(ta + 0.5 * (s > 0), tb - 0.5 * (s < 0), -zV + 0.8, zV - 0.8, 1.6), 0, V.H5, 0.5, N), perfilX(frente, fa, fb, 0, N)];
    // Rejillas de escape del pilotaje en las caras laterales (5 nervios, pág. 25)
    const xa = s < 0 ? x0 + 3 : x0 + 4;
    const xb = s < 0 ? x1 - 4 : x1 - 3;
    for (let i = 0; i < 5; i++) {
      const y = 7.5 + i * 2.6;
      for (const z of [zV, -zV]) partes.push(placaZ(rr(xa, xb, y, y + 1.2, 0.5), z > 0 ? z - 0.5 : z, z > 0 ? z : z + 0.5, 0, N));
    }
    pieza(`tapa_${lado}`, `conjunto_tapa_${lado}`, une(partes), 'pa', {
      envolvente: true,
      numero: 2,
      explotar: [s * 34, 0, 0],
      origen: 'catálogo p. 25 (L1, H5; forma de la tapa aproximada)',
      descripcion: `Tapa final del lado ${lado}: cámara del émbolo de pilotaje ${lado} y escape del aire de pilotaje`,
    });
    // Tornillos de la tapa: 4 en la cara frontal (vista lateral de la pág. 25)
    const tornillos = [];
    for (const y of [3.6, 22])
      for (const z of [-6.1, 6.1]) tornillos.push(orientar(tornilloAlomado(2.5, 10, 4.4, 1.3, N), [s, 0, 0], [xIntCara, y, z]));
    pieza(`tornillos_tapa_${lado}`, `conjunto_tapa_${lado}`, une(tornillos), 'acero', {
      numero: 3,
      explotar: [s * 56, 0, 0],
      origen: 'catálogo p. 25 (posición); métrica aproximada',
      descripcion: 'Tornillos de la tapa final',
    });
    // Junta plana entre cuerpo y tapa
    const marco = rr(-zV + 1.2, zV - 1.2, 1.2, V.H5 - 1.2, 1.2);
    marco.holes.push(agujero(0, yEje, rAloj * 1.45));
    const gj = new THREE.ExtrudeGeometry(marco, { depth: 0.8, bevelEnabled: false, curveSegments: N.curva * 2 });
    gj.rotateY(Math.PI / 2);
    gj.translate(s < 0 ? -xC - 0.4 : xC - 0.4, 0, 0);
    pieza(`junta_tapa_${lado}`, `conjunto_tapa_${lado}`, gj, 'nbr', { numero: 4, explotar: [s * 22, 0, 0], descripcion: 'Junta entre el cuerpo y la tapa final' });
  }

  // ═════════════ 5–7 · Corredera, juntas y émbolos (diseño de la corredera B52) ═════════════
  {
    const w = dis.semiancho;
    const xA = -28.2 + 2 + dis.carrera; // extremos de la corredera como en geometria.js
    const xB = 28.2 - 2 - dis.carrera;
    const rEje = rAloj * 0.45;
    const rLand = rAloj * 0.93;
    // Perfil de la corredera (de −X a +X): cuello, resaltes con garganta para la junta
    const perfil = [[rEje * 0.8, xA - 1.5]];
    perfil.push([rEje, xA - 1]);
    const lands = [...dis.juntas].sort((a, b) => a - b);
    for (const c of lands) {
      perfil.push([rEje, c - w - 0.9], [rLand, c - w - 0.4], [rLand, c - w], [rLand * 0.8, c - w + 0.1], [rLand * 0.8, c + w - 0.1], [rLand, c + w], [rLand, c + w + 0.4], [rEje, c + w + 0.9]);
    }
    perfil.push([rEje, xB + 1], [rEje * 0.8, xB + 1.5]);
    const gC = torno(perfil, N.radial);
    gC.rotateZ(-Math.PI / 2); // eje Y → eje X (y → x)
    gC.translate(0, yEje, 0);
    pieza('spool', 'corredera_B52_D52', gC, 'corredera', {
      interno: true,
      movil: 'spool',
      funciones: ['B52', 'D52'],
      numero: 5,
      explotar: [0, 0, 46],
      origen: 'diseñada para reproducir el símbolo B52 (págs. 5 y 28)',
      descripcion: 'Corredera: sus tres juntas abren y cierran los pasos 1-2, 1-4, 2-3 y 4-5',
    });
    pieza('juntas_spool', 'corredera_B52_D52', une(lands.map((c) => toroX(c, rLand * 0.86, w * 0.62, yEje, 0, N))), 'nbr', {
      interno: true,
      movil: 'spool',
      funciones: ['B52', 'D52'],
      numero: 6,
      explotar: [0, 0, 46],
      descripcion: 'Juntas blandas de la corredera',
    });
    // Émbolos de pilotaje con junta labial
    const embolos = [];
    const juntas = [];
    for (const s of [-1, 1]) {
      const xe = s < 0 ? -xC - 4.5 : xC + 4.5;
      const re = 6.2;
      const pe = [
        [rEje * 0.9, -4.5],
        [re - 0.8, -4.5],
        [re, -3.8],
        [re, -1.6],
        [re - 0.9, -1.3],
        [re - 0.9, 0.6],
        [re, 0.9],
        [re, 3.2],
        [re - 0.6, 3.8],
        [rEje, 3.8],
        [rEje, 9.5],
        [rEje * 0.8, 10],
      ];
      const g = torno(pe, N.radial);
      g.rotateZ(s < 0 ? -Math.PI / 2 : Math.PI / 2);
      g.translate(xe, yEje, 0);
      embolos.push(g);
      juntas.push(toroX(xe - s * 0.35, re - 0.55, 0.75, yEje, 0, N));
    }
    pieza('embolos_spool', 'corredera_B52_D52', une(embolos), 'pa', {
      interno: true,
      movil: 'spool',
      funciones: ['B52', 'D52'],
      numero: 7,
      explotar: [0, 0, 30],
      descripcion: 'Émbolos de pilotaje: el aire de cada válvula servopilotada empuja la corredera',
    });
    pieza('juntas_embolos', 'corredera_B52_D52', une(juntas), 'nbr', {
      interno: true,
      movil: 'spool',
      funciones: ['B52', 'D52'],
      numero: 7,
      explotar: [0, 0, 30],
      descripcion: 'Juntas labiales de los émbolos',
    });
    // Galerías interiores: alojamiento de la corredera, cámaras de los émbolos y pasos a los puertos
    const canales = [cilX(-xC + 1, xC - 1, rAloj, yEje, 0, N, true)];
    for (const s of [-1, 1]) canales.push(cilX(s < 0 ? -xC - 9.5 : xC, s < 0 ? -xC : xC + 9.5, 6.4, yEje, 0, N, true));
    for (const [k, p] of Object.entries(iso.puertos)) {
      if (k === '12' || k === '14') continue;
      canales.push(cilY(0, yEje, 1.6, p.x, p.z * 0.5, N));
    }
    pieza('galerias', 'interior', une(canales), 'canal', { interno: true, descripcion: 'Alojamiento de la corredera y galerías de aire (forma interior aproximada)' });
  }

  // ═════════════ 8–10 · Tornillos imperdibles, pasador y junta de interfaz ═════════════
  {
    const t = iso.tornillos.map((p) => {
      const g = tornilloAllen(3, V.H6 + 25.6, 5.4, 3, N);
      g.translate(p.x, 25.6, p.z);
      return g;
    });
    // Arandela imperdible bajo la cara de montaje
    for (const p of iso.tornillos) {
      const a = torno(
        [
          [1.55, -1.6],
          [2.3, -1.6],
          [2.3, -1.0],
          [1.55, -1.0],
        ],
        N.radial,
      );
      a.translate(p.x, 0, p.z);
      t.push(a);
    }
    pieza('tornillos_fijacion', 'fijacion', une(t), 'acero', {
      numero: 8,
      explotar: [0, 120, 0],
      origen: 'catálogo p. 25 (D1 M3, B2 12,5, H6 5,4) y p. 8',
      descripcion: 'Tornillos de fijación imperdibles M3 (par de apriete 0,9 … 1,1 N·m)',
    });
    const pas = torno(
      [
        [1.1, -2.6],
        [1.25, -2.4],
        [1.25, 2],
        [1.05, 2.2],
      ],
      N.radial,
    );
    pas.translate(-17.2, 0, -3.5);
    pieza('pasador_centrado', 'fijacion', pas, 'acero', { numero: 9, explotar: [0, -16, 0], origen: 'catálogo p. 25 (posición medida)', descripcion: 'Pasador de centrado sobre la placa base' });
    // Junta de la interfaz con las aberturas de los puertos
    const contorno = rr(-iso.largoPlaca / 2, iso.largoPlaca / 2, -V.B2 / 2 - 0.6, V.B2 / 2 + 0.6, 2);
    for (const [, p] of Object.entries(iso.puertos)) contorno.holes.push(ranura(p.x, p.z, p.ancho + 0.3, p.alto + 0.3));
    for (const p of iso.tornillos) contorno.holes.push(agujero(p.x, p.z, 1.8));
    contorno.holes.push(agujero(-17.8, -5.2, 1.4));
    pieza('junta_interfaz', 'interfaz', placaY(contorno, -0.45, 0.35, 0, N), 'nbr', {
      numero: 10,
      explotar: [0, -26, 0],
      origen: 'catálogo p. 8 (patrón ISO 15407-1, 18 mm)',
      descripcion: 'Junta de la interfaz ISO 15407-1 con las aberturas de 1, 2, 3, 4, 5, 12 y 14',
    });
    // Numeración de los puertos en la cara inferior del cuerpo
    const marcas = [];
    for (const [k, p] of Object.entries(iso.puertos)) {
      const dz = p.z >= 0 ? -(p.alto / 2 + 1.7) : p.alto / 2 + 1.7;
      marcas.push(marca(k, [p.x, -0.47, p.z + dz], 2.2, [0, -1, 0], [0, 0, 1]));
    }
    pieza('marcaje_puertos', 'interfaz', une(marcas), 'marca', { numero: 10, explotar: [0, -26, 0], origen: 'catálogo p. 8', descripcion: 'Numeración ISO de los puertos' });
  }

  // ═════════════ 12–25 · Válvulas servopilotadas y cajas tomacorriente ═════════════
  for (const s of [-1, 1]) {
    const lado = s < 0 ? '14' : '12';
    const g = `mando_${lado}`;
    const xPin = xRef + s * V.L3; // eje del conector (L3 desde la línea de referencia, pág. 25)
    const xExt = s < 0 ? xIni + 0.8 : xFin - 0.8; // extremo exterior de la servopilotada
    const xBob0 = xPin - s * 10.4; // bobina: 28 mm de largo alrededor del conector
    const xBob1 = xPin + s * 17.7;
    const zP = V.B3 / 2;
    const y0 = V.H5;
    const eX = s * 10; // desplazamiento lateral común del grupo en el despiece
    const xa = (a, b) => [Math.min(a, b), Math.max(a, b)];

    // 12 · Junta ISO 15218
    {
      const [a, b] = xa(xBob0 + s * 2, xExt - s * 2);
      const f = rr(a, b, -zP + 1.5, zP - 1.5, 2);
      f.holes.push(agujero(xExt - s * 8, 0, 1.4), agujero(xExt - s * 13, 0, 1.4), agujero(xExt - s * 4.5, -3.6, 1.1), agujero(xExt - s * 4.5, 3.6, 1.1));
      pieza(`junta_iso15218_${lado}`, g, placaY(f, y0 - 0.3, y0 + 0.4, 0, N), 'nbr', {
        numero: 12,
        explotar: [eX, 22, 0],
        descripcion: 'Junta de la interfaz ISO 15218 con los pasos de alimentación, salida y escape del pilotaje',
      });
    }
    // 13 · Cuerpo de la servopilotada (extremo exterior, con el accionamiento manual)
    {
      const [a, b] = xa(xBob1, xExt);
      const xm = xExt - s * 8;
      const xt = xExt - s * 2.8;
      const tapaSup = rr(a + 0.4, b - 0.4, -zP + 0.4, zP - 0.4, 1.6);
      tapaSup.holes.push(agujero(xm, 0, 2.5), agujero(xt, -3.9, 2.15), agujero(xt, 3.9, 2.15));
      const partes = [placaY(rr(a + 0.4, b - 0.4, -zP + 0.4, zP - 0.4, 1.6), y0 + 0.4, 47.6, 0.4, N), placaY(tapaSup, 47.6, 50.6, 0.4, N)];
      // marco del accionamiento manual en la cara superior
      const marco = rr(xm - 3.6, xm + 3.6, -3.6, 3.6, 0.8);
      marco.holes.push(agujero(xm, 0, 2.5));
      partes.push(placaY(marco, 50.6, 51.2, 0, N));
      pieza(`piloto_${lado}`, g, une(partes), 'pa', {
        envolvente: true,
        numero: 13,
        explotar: [eX, 40, 0],
        origen: 'catálogo p. 25 (B3 15,2); reparto de largos medido en el plano',
        descripcion: `Cuerpo de la válvula servopilotada ${lado} (3/2 vías, ISO 15218): asiento y escape del pilotaje`,
      });
      // 14 · Accionamiento manual auxiliar (pulsador sin enclavamiento)
      const pm = torno(
        [
          [2.2, 47.8],
          [2.2, 51.6],
          [1.9, 51.9],
          [0.9, 51.95],
        ],
        N.radial,
      );
      pm.translate(xm, 0, 0);
      const ranuraPm = new THREE.BoxGeometry(2.6, 0.12, 0.5);
      ranuraPm.translate(xm, 51.97, 0);
      pieza(`manual_${lado}`, g, une([pm, ranuraPm]), 'azul', {
        numero: 14,
        explotar: [eX, 58, 0],
        origen: 'catálogo p. 25 [3]',
        descripcion: 'Accionamiento manual auxiliar sin enclavamiento: pulsar para conmutar sin tensión',
      });
      // 21 · Tornillos de la servopilotada (M2,5 hasta la tapa)
      const tor = [];
      for (const z of [-3.9, 3.9]) {
        const t = tornilloAllen(2.5, 26, 4, 2.2, N, { conRosca: false });
        t.translate(xt, 47.6, z);
        tor.push(t);
      }
      pieza(`tornillos_piloto_${lado}`, g, une(tor), 'acero', { numero: 21, explotar: [eX, 96, 0], descripcion: 'Tornillos de la válvula servopilotada' });
    }
    // 15 · Bobina encapsulada (sección con tejado) + zócalo del conector forma C
    {
      const [a, b] = xa(xBob0, xBob1);
      const partes = [perfilX(seccionTejado(zP - 0.4, y0 + 0.4, V.H3 - 0.4, 1.9), a, b, 0.4, N)];
      // zócalo del conector: escalón 12,5 × 12,5 con el tetón central
      partes.push(placaY(rr(xPin - 6.4, xPin + 6.4, -6.4, 6.4, 1.2), V.H3 - 0.6, V.H3 + 0.9, 0.2, N));
      partes.push(cilY(V.H3 + 0.9, V.H3 + 2.6, 1.9, xPin, 0, N));
      pieza(`carcasa_bobina_${lado}`, g, une(partes), 'pa', {
        envolvente: true,
        numero: 15,
        explotar: [eX, 62, 0],
        origen: 'catálogo p. 25 (H3 53,6, L3 21,3, B3 15,2)',
        descripcion: `Bobina ${lado} encapsulada (24 V DC) con conector del equipo forma C según EN 175301-803`,
      });
      // 20 · Contactos: dos planos y el de tierra
      const pins = [];
      for (const z of [-4, 4]) pins.push(placaY(rr(xPin - 0.4, xPin + 0.4, z - 1.6, z + 1.6, 0.2), V.H3 + 0.9, V.H2, 0.1, N));
      pins.push(placaY(rr(xPin - s * 4.6 - 1.6, xPin - s * 4.6 + 1.6, -0.4, 0.4, 0.2), V.H3 + 0.9, V.H2 - 1, 0.1, N));
      pieza(`conector_${lado}`, g, une(pins), 'laton', {
        numero: 20,
        explotar: [eX, 62, 0],
        origen: 'catálogo p. 25 (H2 62,2)',
        descripcion: 'Contactos del conector forma C: 1, 2 y tierra',
      });
      // 16–19 · Interior del electroimán (eje vertical bajo el conector)
      const yb0 = y0 + 2.2;
      const yb1 = V.H3 - 2.6;
      pieza(
        `bobina_${lado}`,
        g,
        torno(
          [
            [3.1, yb0],
            [5.6, yb0],
            [5.6, yb1],
            [3.1, yb1],
          ],
          N.radial,
        ).translate(xPin, 0, 0),
        'cobre',
        { numero: 16, explotar: [eX, 62, 28], descripcion: `Bobinado de cobre esmaltado de la bobina ${lado}` },
      );
      const culata = [];
      culata.push(placaY(rr(xPin - 6.6, xPin + 6.6, -6.4, 6.4, 0.6), yb1, yb1 + 0.9, 0, N));
      culata.push(placaY(rr(xPin - 6.6, xPin + 6.6, -6.4, 6.4, 0.6), yb0 - 0.9, yb0, 0, N));
      for (const z of [-6.4, 5.6]) culata.push(placaY(rr(xPin - 6.6, xPin + 6.6, z, z + 0.8, 0.2), yb0, yb1, 0, N));
      pieza(`culata_${lado}`, g, une(culata), 'acero', { numero: 19, explotar: [eX, 62, 28], descripcion: 'Culata magnética que cierra el circuito del electroimán' });
      const tubo = torno(
        [
          [2.4, y0 + 0.8],
          [2.85, y0 + 0.8],
          [2.85, yb1 + 1.2],
          [1.5, yb1 + 1.2],
          [1.5, yb1 - 6],
          [2.4, yb1 - 6.2],
        ],
        N.radial,
      ).translate(xPin, 0, 0);
      pieza(`tubo_guia_${lado}`, g, tubo, 'acero', { interno: true, numero: 17, explotar: [eX, 62, 40], descripcion: 'Tubo guía del inducido y núcleo fijo' });
      // 18 · Inducido (se levanta al recibir tensión) con muelle
      const ind = [
        torno(
          [
            [0.9, y0 + 1.2],
            [2.1, y0 + 1.4],
            [2.1, yb1 - 6.6],
            [1.2, yb1 - 6.4],
          ],
          N.radial,
        ).translate(xPin, 0, 0),
      ];
      class Hel extends THREE.Curve {
        getPoint(t, v = new THREE.Vector3()) {
          const a = t * 7 * Math.PI * 2;
          return v.set(xPin + 1.15 * Math.cos(a), yb1 - 6.5 + t * 5.2, 1.15 * Math.sin(a));
        }
      }
      ind.push(new THREE.TubeGeometry(new Hel(), 7 * Math.max(10, N.radial / 2), 0.22, 5, false));
      pieza(`inducido_${lado}`, g, une(ind), 'acero', {
        interno: true,
        numero: 18,
        movilSenal: { senal: lado, eje: [0, 1, 0], mm: 0.8 },
        explotar: [eX, 62, 52],
        descripcion: 'Inducido: al recibir tensión sube y abre el asiento del aire de pilotaje; el muelle lo devuelve',
      });
    }
    // 22–25 · Caja tomacorriente KMEB con LED (accesorio, pág. 84; altura total H1, pág. 25)
    {
      const xk0 = xPin - s * 8.8;
      const xk1 = xPin + s * 8.8;
      const [a, b] = xa(xk0, xk1);
      const yk0 = V.H3 + 0.9;
      // Junta plana (23)
      const jf = rr(xPin - 7.6, xPin + 7.6, -7.6, 7.6, 1.4);
      const hueco = new THREE.Path();
      hueco.absarc(xPin, 0, 6.6, 0, Math.PI * 2, true);
      jf.holes.push(hueco);
      pieza(`junta_caja_${lado}`, g, placaY(jf, V.H3 - 0.1, yk0, 0, N), 'nbr', { accesorio: true, numero: 23, explotar: [eX, 84, 0], descripcion: 'Junta plana de la caja tomacorriente' });
      // Carcasa (22): cuerpo, techo achaflanado, prensaestopas
      const techo = rr(a + 0.8, b - 0.8, -7.6 + 0.8, 7.6 - 0.8, 1.6);
      techo.holes.push(agujero(xPin, 0, 3.05));
      const partes = [placaY(rr(a + 0.6, b - 0.6, -7.6 + 0.6, 7.6 - 0.6, 2), yk0, V.H1 - 3.5, 0.6, N), placaY(techo, V.H1 - 3.5, V.H1, 0.8, N)];
      const xg = s < 0 ? a : b; // cara del prensaestopas (hacia el exterior)
      const yG = yk0 + 13;
      partes.push(orientar(hexagono(13, 0, 5.5, 0.5), [s, 0, 0], [xg - s * 0.2, yG, 0]));
      partes.push(
        orientar(
          torno(
            [
              [5.2, 0],
              [5.2, 1],
              [4.2, 3.5],
              [3.4, 7.5],
              [3.2, 8.5],
            ],
            N.radial,
          ),
          [s, 0, 0],
          [xg + s * 5.2, yG, 0],
        ),
      );
      pieza(`caja_${lado}`, g, une(partes), 'carcasa', {
        accesorio: true,
        numero: 22,
        explotar: [eX, 100, 0],
        origen: 'catálogo p. 84 (KMEB-1-24-2.5-LED); altura total H1 80,6 de la p. 25; resto aproximado',
        descripcion: 'Caja tomacorriente forma C con LED de estado (accesorio KMEB-1-24-2.5-LED, art. 151688)',
      });
      // LED de estado (en el techo, hacia el exterior)
      const led = torno(
        [
          [1.6, 0],
          [1.6, 0.5],
          [1.2, 1.1],
          [0.5, 1.35],
        ],
        N.radial,
      );
      led.translate(xPin + s * 5.6, V.H1 - 0.3, 0);
      pieza(`led_${lado}`, g, led, 'led', { accesorio: true, numero: 22, explotar: [eX, 100, 0], descripcion: `LED amarillo de la caja: luce cuando la bobina ${lado} tiene tensión` });
      // Tornillo central (24)
      const tc = tornilloAllen(3, V.H1 - 3.5 - V.H3 - 0.9, 5.6, 2.6, N, { conRosca: N.detalle >= 2 });
      tc.translate(xPin, V.H1 - 3.5, 0);
      pieza(`tornillo_caja_${lado}`, g, tc, 'acero', { accesorio: true, numero: 24, explotar: [eX, 130, 0], descripcion: 'Tornillo central que fija la caja a la bobina' });
      // Cable (25): sale por el prensaestopas, se curva hacia arriba y se corta
      const p0 = new THREE.Vector3(xg + s * 13.4, yG, 0);
      const curva = new THREE.CatmullRomCurve3([
        p0,
        p0.clone().add(new THREE.Vector3(s * 8, 0, 0)),
        p0.clone().add(new THREE.Vector3(s * 16, 4, 0)),
        p0.clone().add(new THREE.Vector3(s * 20, 14, 0)),
        p0.clone().add(new THREE.Vector3(s * 21.5, 26, 0)),
      ]);
      const cable = [new THREE.TubeGeometry(curva, Math.max(16, N.radial), 2.6, Math.max(8, N.radial / 2), false)];
      // corte del cable: cara con los dos conductores
      const fin = curva.getPoint(1);
      const tan = curva.getTangent(1);
      const tapa = new THREE.CircleGeometry(2.6, Math.max(8, N.radial / 2));
      tapa.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan));
      tapa.translate(fin.x, fin.y, fin.z);
      cable.push(tapa);
      pieza(`cable_${lado}`, g, une(cable), 'pvc', { accesorio: true, numero: 25, explotar: [eX + s * 10, 100, 0], origen: 'catálogo p. 84 (2,5 m; se representa cortado)', descripcion: 'Cable de conexión con revestimiento de PVC' });
    }
  }

  // ═════════════ 26 · Placa base individual NAS-1/8-02-VDMA (pág. 71) ═════════════
  const P = puertosPlacaBase(iso);
  {
    const xm = 29; // cuerpo central (los apoyos llegan a ±L1/2)
    const zN = NAS.B2 / 2;
    const yB = -NAS.H1;
    const partes = [];
    // Placa superior con el patrón ISO 15407-1 (puertos, roscas M3, pasador)
    const sup = rr(-xm + 0.4, xm - 0.4, -zN + 0.4, zN - 0.4, 1);
    for (const [, p] of Object.entries(iso.puertos)) sup.holes.push(ranura(p.x, p.z, p.ancho, p.alto));
    for (const t of iso.tornillos) sup.holes.push(agujero(t.x, t.z, 1.32));
    sup.holes.push(agujero(-17.8, -5.2, 1.3));
    partes.push(placaY(sup, -3.2, 0, 0.4, N));
    partes.push(placaY(rr(-xm + 0.4, xm - 0.4, -zN + 0.4, zN - 0.4, 1), yB, -3.2, 0.4, N));
    // Apoyos con los taladros pasantes D3 5,5 a L2 66,5
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-NAS.L1 / 2, -xm + 1] : [xm - 1, NAS.L1 / 2];
      const f = rr(a + 0.4, b - 0.4, -zN + 0.4, zN - 0.4, 1.4);
      f.holes.push(agujero((s * NAS.L2) / 2, 0, NAS.D3 / 2));
      partes.push(placaY(f, yB, yB + NAS.H2, 0.4, N));
    }
    // Resaltes laterales con las roscas: +Z (2, 4, 12, 14) y −Z (1, 3, 5)
    const zB = NAS.B1 / 2;
    const rG = 4.4; // G1/8
    const rM5 = 2.5;
    const delante = rr(-24.5, 24.5, yB + 0.6, -0.8, 2);
    for (const k of ['2', '4']) delante.holes.push(agujero(P[k].x, P[k].y, rG));
    for (const k of ['12', '14']) delante.holes.push(agujero(P[k].x, P[k].y, rM5));
    partes.push(placaZ(delante, zN - 0.4, zB, 0.5, N));
    const detras = rr(-26.5, 26.5, yB + 0.6, -0.8, 2);
    for (const k of ['1', '3', '5']) detras.holes.push(agujero(P[k].x, P[k].y, rG));
    partes.push(placaZ(detras, -zB, -zN + 0.4, 0.5, N));
    // Fondo de las roscas (se ve a través de los agujeros)
    for (const k of ['2', '4', '12', '14', '1', '3', '5']) {
      const p = P[k];
      const r = k.length === 2 ? rM5 : rG;
      partes.push(orientar(torno([[r * 0.5, 0], [r + 0.05, 0.6]], N.radial), [0, 0, -p.n[2]], [p.x, p.y, p.n[2] * zN]));
    }
    pieza('placa_base', 'conjunto_placa_base', une(partes), 'aluminio', {
      accesorio: true,
      numero: 26,
      explotar: [0, -52, 0],
      origen: 'catálogo p. 71 (B1, B2, D1–D3, H1–H6, L1–L5)',
      descripcion: 'Placa base individual NAS-1/8-02-VDMA (art. 161115): 1, 2, 3, 4, 5 en G1/8 y 12, 14 en M5',
    });
    // Numeración junto a cada rosca
    const marcas = [];
    for (const [k, p] of Object.entries(P)) {
      const off = k.length === 2 ? 4.4 : 7.3;
      const dx = k === '14' || k === '12' ? 0 : 0;
      marcas.push(marca(k, [p.x + dx, p.y + (k === '1' || k === '3' || k === '5' ? -off : off) * (k === '12' || k === '14' ? -1 : 1), p.n[2] * (zB + 0.03)], 2.6, [0, 0, p.n[2]], [0, 1, 0]));
    }
    pieza('marcaje_placa_base', 'conjunto_placa_base', une(marcas), 'marca', { accesorio: true, numero: 26, explotar: [0, -52, 0], origen: 'catálogo p. 71', descripcion: 'Numeración de las conexiones de la placa base' });
    // Galerías de la placa base (de cada boca ISO a su rosca lateral)
    const canales = [];
    for (const [k, p] of Object.entries(P)) {
      const q = iso.puertos[k];
      canales.push(cilY(p.y, -0.1, k.length === 2 ? 1.1 : 1.8, q.x, q.z, N));
      const zz0 = Math.min(q.z, p.n[2] * zB);
      const zz1 = Math.max(q.z, p.n[2] * zB);
      const c = new THREE.CylinderGeometry(k.length === 2 ? 1.1 : 2.2, k.length === 2 ? 1.1 : 2.2, zz1 - zz0, N.radial);
      c.rotateX(Math.PI / 2);
      c.translate(p.x, p.y, (zz0 + zz1) / 2);
      canales.push(c);
      if (Math.abs(q.x - p.x) > 0.5) canales.push(cilX(Math.min(q.x, p.x), Math.max(q.x, p.x), k.length === 2 ? 1.1 : 1.8, p.y, q.z, N));
    }
    pieza('galerias_placa_base', 'conjunto_placa_base', une(canales), 'canal', { interno: true, accesorio: true, explotar: [0, -52, 0], descripcion: 'Conductos de la placa base (forma interior aproximada)' });
  }

  // ═════════════ 27–29 · Racores, silenciadores y tapones (pág. 83) ═════════════
  {
    const zB = NAS.B1 / 2;
    const racor = (p) => {
      // QS-G1/8-8: rosca, hexágono de 13, cuerpo y anillo de desbloqueo
      const metal = [orientar(hexagono(13, 0, 5, 0.5), [0, 0, p.n[2]], [p.x, p.y, p.n[2] * zB])];
      if (N.detalle >= 2) metal.push(orientar(rosca(4.6, 0.907, -5, -0.4, N), [0, 0, p.n[2]], [p.x, p.y, p.n[2] * zB]));
      metal.push(
        orientar(
          torno(
            [
              [5.6, 5],
              [6.2, 5.6],
              [6.2, 13],
              [5.8, 13.6],
            ],
            N.radial,
          ),
          [0, 0, p.n[2]],
          [p.x, p.y, p.n[2] * zB],
        ),
      );
      const anillo = orientar(
        torno(
          [
            [4.1, 13.4],
            [5.4, 13.4],
            [5.4, 16.6],
            [4.9, 17.2],
            [4.05, 17.2],
            [4.05, 13.8],
          ],
          N.radial,
        ),
        [0, 0, p.n[2]],
        [p.x, p.y, p.n[2] * zB],
      );
      // Alojamiento del tubo de 8 mm: pared interior y tope (se ve al mirar dentro del racor)
      metal.push(
        orientar(
          torno(
            [
              [4.05, 17.15],
              [4.05, 7.2],
              [2.6, 6.8],
            ],
            N.radial,
          ),
          [0, 0, p.n[2]],
          [p.x, p.y, p.n[2] * zB],
        ),
      );
      return { metal, anillo };
    };
    const del = [racor(P['2']), racor(P['4'])];
    const det = [racor(P['1'])];
    pieza('racores_2_4', 'racores_delante', une(del.flatMap((r) => r.metal)), 'niquel', {
      accesorio: true,
      numero: 27,
      explotar: [0, -52, 46],
      origen: 'catálogo p. 83 (QS-G1/8-8, art. 186098); forma aproximada',
      descripcion: 'Racores rápidos roscados QS-G1/8-8 en las salidas 2 y 4 (tubo de 8 mm)',
    });
    pieza('anillos_racores_2_4', 'racores_delante', une(del.map((r) => r.anillo)), 'azul', { accesorio: true, numero: 27, explotar: [0, -52, 46], descripcion: 'Anillos de desbloqueo de los racores' });
    pieza('racor_1', 'racores_detras', une(det.flatMap((r) => r.metal)), 'niquel', {
      accesorio: true,
      numero: 27,
      explotar: [0, -52, -46],
      origen: 'catálogo p. 83; forma aproximada',
      descripcion: 'Racor rápido QS-G1/8-8 en la alimentación 1',
    });
    pieza('anillo_racor_1', 'racores_detras', une(det.map((r) => r.anillo)), 'azul', { accesorio: true, numero: 27, explotar: [0, -52, -46], descripcion: 'Anillo de desbloqueo del racor' });
    // Silenciadores U-1/8-B en 3 y 5
    const sil = [];
    const silM = [];
    for (const k of ['3', '5']) {
      const p = P[k];
      silM.push(orientar(hexagono(12, 0, 4, 0.4), [0, 0, p.n[2]], [p.x, p.y, p.n[2] * zB]));
      if (N.detalle >= 2) silM.push(orientar(rosca(4.6, 0.907, -5, -0.4, N), [0, 0, p.n[2]], [p.x, p.y, p.n[2] * zB]));
      const perfil = [
        [5.6, 4],
        [6.6, 4.6],
        [6.6, 28.6],
      ];
      for (let i = 1; i <= 5; i++) {
        const a = (i / 5) * (Math.PI / 2);
        perfil.push([6.6 * Math.cos(a) + 0.02, 28.6 + 2.4 * Math.sin(a)]);
      }
      sil.push(orientar(torno(perfil, N.radial), [0, 0, p.n[2]], [p.x, p.y, p.n[2] * zB]));
    }
    pieza('silenciadores', 'conjunto_silenciadores', une(sil), 'sinterizado', {
      accesorio: true,
      numero: 28,
      explotar: [0, -52, -66],
      origen: 'catálogo p. 83 (U-1/8-B, art. 6841) y hoja U-1/8; forma aproximada',
      descripcion: 'Silenciadores de los escapes 3 y 5',
    });
    pieza('roscas_silenciadores', 'conjunto_silenciadores', une(silM), 'pa', { accesorio: true, numero: 28, explotar: [0, -52, -66], descripcion: 'Hexágono y rosca G1/8 de los silenciadores' });
    // Tapones B-M5 en 12 y 14 (pilotaje interno: no se usan)
    const tap = [];
    for (const k of ['12', '14']) {
      const p = P[k];
      tap.push(
        orientar(
          torno(
            [
              [2.0, -4],
              [2.45, -3.6],
              [2.45, 0],
              [3.6, 0],
              [3.6, 1.2],
              [3.2, 1.6],
              [1.3, 1.6],
              [1.3, 0.8],
            ],
            N.radial,
          ),
          [0, 0, p.n[2]],
          [p.x, p.y, p.n[2] * zB],
        ),
      );
    }
    pieza('tapones_12_14', 'conjunto_tapones', une(tap), 'niquel', {
      accesorio: true,
      numero: 29,
      explotar: [0, -52, 32],
      origen: 'catálogo p. 83 (B-M5, art. 3843); forma aproximada',
      descripcion: 'Tapones de las conexiones 12 y 14: con pilotaje interno no se usan',
    });
  }

  // Despiece apoyado en la mesa: la placa base y sus accesorios no suben (solo salen de
  // lado); la válvula se eleva sobre ella y cada grupo se separa a lo largo de su eje de montaje.
  const ENBASE = new Set(['conjunto_placa_base', 'racores_delante', 'racores_detras', 'conjunto_silenciadores', 'conjunto_tapones']);
  raiz.traverse((o) => {
    if (!o.isMesh) return;
    const e = o.userData.explotar;
    if (ENBASE.has(o.userData.grupo)) e[1] = 0;
    else e[1] += 48;
    o.userData.explotar = e.map((v) => +(v * 0.62).toFixed(2));
  });
  return raiz;
}

/** Bocas laterales de la placa base NAS-1/8-02-VDMA (pág. 71): x, y y sentido de salida (±Z). */
export function puertosPlacaBase() {
  const P = {
    4: { x: -NAS.L3 / 2, y: -NAS.H5, n: [0, 0, 1] },
    2: { x: NAS.L3 / 2, y: -NAS.H5, n: [0, 0, 1] },
    14: { x: -NAS.L4 / 2, y: -NAS.H4, n: [0, 0, 1] },
    12: { x: NAS.L4 / 2, y: -NAS.H4, n: [0, 0, 1] },
    5: { x: -NAS.L5 / 2, y: -NAS.H6, n: [0, 0, -1] },
    1: { x: 0, y: -NAS.H6, n: [0, 0, -1] },
    3: { x: NAS.L5 / 2, y: -NAS.H6, n: [0, 0, -1] },
  };
  return P;
}

/** Puertos para el flujo y el quiz (mismo formato que puertosValvula de geometria.js). */
export function puertosDetalle(datos) {
  const iso = datos.patronISO15407['18'];
  const { yEje } = ejeCorredera(18);
  const P = puertosPlacaBase();
  const largo = { 1: 14, 2: 18, 4: 18, 3: 32, 5: 32, 12: 2, 14: 2 }; // hasta la punta del accesorio
  const res = { yEje, puertos: {} };
  for (const [k, p] of Object.entries(iso.puertos)) {
    const b = P[k];
    const zS = b.n[2] * (NAS.B1 / 2 + largo[k]);
    res.puertos[k] = { interfaz: [p.x, 0, p.z], eje: [p.x, yEje, 0], salida: [b.x, b.y, zS], boca: [b.x, b.y, b.n[2] * (NAS.B1 / 2)], normal: b.n };
  }
  return res;
}

/** Cotas que el gauntlet comprueba en el modelo detallado (±1 %). */
export const COTAS_DETALLE = { valvula: V, placaBase: NAS };
