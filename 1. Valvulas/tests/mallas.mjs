// Lectura de los GLB generados y métricas de malla en milímetros (sistema de la válvula).
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';

let io = null;
export async function abrirGLB(ruta) {
  if (!io) {
    await MeshoptDecoder.ready;
    io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
  }
  return io.read(ruta);
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const largo = (a) => Math.hypot(...a);

function transformar(m, p) {
  return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
}
function transformarDir(m, n) {
  // matriz normal = inversa traspuesta; con escala no uniforme se aproxima dividiendo por la escala²
  const sx = m[0] * m[0] + m[1] * m[1] + m[2] * m[2];
  const sy = m[4] * m[4] + m[5] * m[5] + m[6] * m[6];
  const sz = m[8] * m[8] + m[9] * m[9] + m[10] * m[10];
  const v = [n[0] / sx, n[1] / sy, n[2] / sz];
  const r = [m[0] * v[0] + m[4] * v[1] + m[8] * v[2], m[1] * v[0] + m[5] * v[1] + m[9] * v[2], m[2] * v[0] + m[6] * v[1] + m[10] * v[2]];
  const l = largo(r) || 1;
  return r.map((x) => x / l);
}

/**
 * Recorre las mallas del documento con posiciones en mm.
 * @returns {Array<{nombre, extras, triangulos:Array<[a,b,c]>, normales:Array<[na,nb,nc]>}>}
 */
export function mallasMm(doc) {
  const res = [];
  for (const nodo of doc.getRoot().listNodes()) {
    const malla = nodo.getMesh();
    if (!malla) continue;
    const m = nodo.getWorldMatrix();
    for (const prim of malla.listPrimitives()) {
      const pos = prim.getAttribute('POSITION');
      const nor = prim.getAttribute('NORMAL');
      const idx = prim.getIndices();
      const n = idx ? idx.getCount() : pos.getCount();
      const P = [];
      const Nn = [];
      const e = [];
      for (let i = 0; i < pos.getCount(); i++) {
        P.push(transformar(m, pos.getElement(i, e)).map((x) => x * 1000));
        Nn.push(nor ? transformarDir(m, nor.getElement(i, [])) : null);
      }
      const tris = [];
      const ns = [];
      for (let t = 0; t < n; t += 3) {
        const ia = idx ? idx.getScalar(t) : t;
        const ib = idx ? idx.getScalar(t + 1) : t + 1;
        const ic = idx ? idx.getScalar(t + 2) : t + 2;
        tris.push([P[ia], P[ib], P[ic]]);
        ns.push([Nn[ia], Nn[ib], Nn[ic]]);
      }
      res.push({ nombre: nodo.getName(), extras: nodo.getExtras(), material: prim.getMaterial()?.getName(), triangulos: tris, normales: ns });
    }
  }
  return res;
}

/** Métricas de calidad de una malla. */
export function calidad(m, areaMin = 1e-6) {
  let degeneradas = 0;
  let invertidas = 0;
  let volumen = 0;
  for (let i = 0; i < m.triangulos.length; i++) {
    const [a, b, c] = m.triangulos[i];
    const nf = cruz(sub(b, a), sub(c, a));
    const area = largo(nf) / 2;
    volumen += punto(a, cruz(b, c)) / 6;
    if (area < areaMin) {
      degeneradas++;
      continue;
    }
    const [na, nb, nc] = m.normales[i];
    if (!na) continue;
    const media = [na[0] + nb[0] + nc[0], na[1] + nb[1] + nc[1], na[2] + nb[2] + nc[2]];
    if (punto(nf, media) / (largo(nf) * (largo(media) || 1)) < -0.2) invertidas++;
  }
  return { triangulos: m.triangulos.length, degeneradas, invertidas, volumen };
}

/** Caja envolvente (mm) de un conjunto de mallas. */
export function caja(mallas) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const m of mallas)
    for (const t of m.triangulos)
      for (const p of t)
        for (let k = 0; k < 3; k++) {
          min[k] = Math.min(min[k], p[k]);
          max[k] = Math.max(max[k], p[k]);
        }
  return { min, max, tam: max.map((x, k) => x - min[k]) };
}
