// Fase 4.2 — Geometría: caras degeneradas, normales invertidas, cotas ±1 %, nombres y KTX2.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { abrirGLB, mallasMm, calidad, caja } from './mallas.mjs';
import { DETALLES, COTAS_DETALLE } from '../src/nucleo/detalle.js';

export const fase = '2. Geometría';
const TOL = 0.01;

/** Qué cota del catálogo se compara con qué medida del modelo, por familia. */
function controles(m, cotas) {
  const c = [
    { cota: 'L1', valor: cotas.L1, medir: (t) => t.todo.tam[0], que: 'largo total (X)' },
    { cota: 'B1', valor: cotas.B1, medir: (t) => t.todo.tam[2], que: 'ancho total (Z)' },
  ];
  const b = m.bloque;
  const ymax = (nombre) => (t) => t.pieza(nombre).max[1];
  if (b.startsWith('central')) {
    c.push({ cota: 'H1', valor: cotas.H1, medir: (t) => t.todo.max[1], que: 'altura sobre la cara de montaje (conector)' });
    c.push({ cota: 'H2', valor: cotas.H2, medir: ymax('tapa_14'), que: 'altura de las tapas de bobina' });
    c.push({ cota: 'H3', valor: cotas.H3, medir: ymax('cuerpo'), que: 'altura del cuerpo' });
    c.push({ cota: 'H4', valor: cotas.H4, medir: (t) => -t.todo.min[1], que: 'tornillos/pasador bajo la cara de montaje' });
  } else if (b.startsWith('servo') || b.startsWith('deteccion')) {
    c.push({ cota: 'H5', valor: cotas.H5, medir: ymax('cuerpo'), que: 'altura del cuerpo' });
    if (m.conectorId === 'formaC' && !b.startsWith('deteccion')) c.push({ cota: 'H2', valor: cotas.H2, medir: ymax('conector_14'), que: 'altura del conector de la servopilotada' });
    if (m.conectorId === 'formaC' && !b.startsWith('deteccion')) c.push({ cota: 'H3', valor: cotas.H3, medir: ymax('piloto_14'), que: 'altura de la servopilotada' });
    c.push({ cota: 'H6', valor: cotas.H6, medir: (t) => -t.todo.min[1], que: 'tornillos/pasador bajo la cara de montaje' });
  } else if (b === 'formaB-26') {
    c.push({ cota: 'H1', valor: cotas.H1, medir: ymax('cuerpo'), que: 'altura del cuerpo' });
    c.push({ cota: 'H4', valor: cotas.H4, medir: (t) => t.todo.max[1], que: 'altura con el zócalo forma B' });
    c.push({ cota: 'H6', valor: cotas.H6, medir: (t) => -t.todo.min[1], que: 'tornillos/pasador bajo la cara de montaje' });
  } else if (b.startsWith('vspa')) {
    c.push({ cota: 'H1', valor: cotas.H1, medir: ymax('cuerpo'), que: 'altura del cuerpo' });
    c.push({ cota: 'H2', valor: cotas.H2, medir: (t) => -t.todo.min[1], que: 'tornillos/pasador bajo la cara de montaje' });
  } else if (b === 'vscs') {
    c.push({ cota: 'H3', valor: cotas.H3, medir: ymax('piloto'), que: 'altura del cuerpo' });
    c.push({ cota: 'H2', valor: cotas.H2, medir: (t) => t.pieza('conector').max[1] - t.pieza('piloto').max[1], que: 'altura del conector' });
  }
  return c.filter((x) => typeof x.valor === 'number');
}

export async function ejecutar({ raiz }) {
  const r = [];
  const datos = JSON.parse(await readFile(path.join(raiz, 'data/valvulas.json'), 'utf8'));
  const modelos = Object.values(datos.modelos);
  let tri = 0;
  let deg = 0;
  let inv = 0;
  const malos = [];
  const cotasMal = [];
  let nCotas = 0;
  const sinNombre = [];
  const sinKtx = [];
  const filasCotas = [];
  const nombresObligatorios = (m) => {
    if (m.serie === 'VSCS') return ['piloto', 'bobina', 'conector', 'manual'];
    const n = ['cuerpo', 'junta_interfaz', 'marcaje_puertos', 'tornillos_fijacion', 'placa_identificacion', 'galerias'];
    n.push(m.funcionInterna?.startsWith('T32') ? 'spool_14' : 'spool');
    if (m.serie === 'VSVA' && m.conectorId !== 'interfazISO15218') n.push('bobina_14');
    if (m.bloque.startsWith('central') || m.conectorId === 'formaC') n.push('led_14', 'manual_14');
    return n;
  };
  for (const m of modelos) {
    for (const nivel of [0, 1, 2]) {
      const doc = await abrirGLB(path.join(raiz, 'models', m.id, `LOD${nivel}.glb`));
      const mallas = mallasMm(doc);
      for (const ms of mallas) {
        const q = calidad(ms);
        tri += q.triangulos;
        deg += q.degeneradas;
        inv += q.invertidas;
        if (q.degeneradas || q.invertidas) malos.push(`${m.id}/LOD${nivel}/${ms.nombre}: ${q.degeneradas} degeneradas, ${q.invertidas} invertidas`);
      }
      // texturas
      const exts = doc.getRoot().listExtensionsUsed().map((e) => e.extensionName);
      const imgs = doc.getRoot().listTextures();
      const noKtx = imgs.filter((t) => t.getMimeType() !== 'image/ktx2');
      const magic = imgs.every((t) => Buffer.from(t.getImage().slice(0, 12)).toString('latin1').includes('KTX 20'));
      if (!exts.includes('KHR_texture_basisu') || noKtx.length || !magic) sinKtx.push(`${m.id}/LOD${nivel}`);
      if (nivel === 0) {
        const nombres = new Set(mallas.map((x) => x.nombre));
        const faltan = nombresObligatorios(m).filter((n) => !nombres.has(n));
        if (faltan.length) sinNombre.push(`${m.id}: ${faltan.join(', ')}`);
        const util = mallas.filter((x) => !x.extras?.esquematica);
        const t = {
          todo: caja(util),
          pieza: (n) => {
            const ps = util.filter((x) => x.nombre === n);
            if (!ps.length) throw new Error(`sin pieza ${n}`);
            return caja(ps);
          },
        };
        const cotas = m.bloque.startsWith('deteccion') ? { ...datos.bloques['servo-26'].cotas.mono, ...m.cotas_mm } : m.cotas_mm;
        for (const c of controles(m, cotas)) {
          nCotas++;
          let medida;
          try {
            medida = c.medir(t);
          } catch (e) {
            cotasMal.push(`${m.id} ${c.cota}: ${e.message}`);
            continue;
          }
          const err = Math.abs(medida - c.valor) / c.valor;
          filasCotas.push({ modelo: m.id, cota: c.cota, que: c.que, catalogo: c.valor, modelo_mm: +medida.toFixed(2), error: +(err * 100).toFixed(2) });
          if (err > TOL) cotasMal.push(`${m.id} ${c.cota} (${c.que}): catálogo ${c.valor} mm, modelo ${medida.toFixed(2)} mm (${(err * 100).toFixed(2)} %)`);
        }
      }
    }
  }
  // ── Modelo detallado (546697 + placa base NAS): calidad, KTX2 y cotas del catálogo ──
  const filasDet = [];
  const malDet = [];
  for (const d of Object.values(DETALLES)) {
    for (const nivel of [0, 1, 2]) {
      const doc = await abrirGLB(path.join(raiz, 'models', d.modelo, `LOD${nivel}.glb`));
      const mallas = mallasMm(doc);
      for (const ms of mallas) {
        const q = calidad(ms);
        tri += q.triangulos;
        deg += q.degeneradas;
        inv += q.invertidas;
        if (q.degeneradas || q.invertidas) malos.push(`${d.modelo}/LOD${nivel}/${ms.nombre}: ${q.degeneradas} degeneradas, ${q.invertidas} invertidas`);
      }
      const exts = doc.getRoot().listExtensionsUsed().map((e) => e.extensionName);
      if (!exts.includes('KHR_texture_basisu') || doc.getRoot().listTextures().some((t) => t.getMimeType() !== 'image/ktx2')) sinKtx.push(`${d.modelo}/LOD${nivel}`);
      if (nivel !== 0) continue;
      const V = COTAS_DETALLE.valvula;
      const B = COTAS_DETALLE.placaBase;
      const valvula = mallas.filter((m) => !m.extras?.accesorio);
      const de = (n) => caja(mallas.filter((m) => m.nombre === n));
      const tv = caja(valvula);
      // Altura de la bobina (H3): techo de la carcasa fuera del zócalo del conector
      const bob = mallas.filter((m) => m.nombre === 'carcasa_bobina_14');
      // contactos planos del lado 14: el de tierra queda hacia +X, así que su eje es el borde −X + 0,5
      const xCon = caja(mallas.filter((m) => m.nombre === 'conector_14')).min[0] + 0.5;
      let h3 = -Infinity;
      for (const m of bob) for (const t of m.triangulos) for (const p of t) if (Math.abs(p[0] - xCon) > 7.5) h3 = Math.max(h3, p[1]);
      const pb = de('placa_base');
      const controlesDet = [
        ['L1', 'largo de la válvula (X)', V.L1, tv.tam[0]],
        ['B1', 'ancho de la válvula (Z)', V.B1, tv.tam[2]],
        ['H6', 'tornillos bajo la cara de montaje', V.H6, -tv.min[1]],
        ['H5', 'altura del cuerpo', V.H5, de('cuerpo').max[1]],
        ['H3', 'altura de la bobina', V.H3, h3],
        ['H2', 'altura de los contactos forma C', V.H2, de('conector_14').max[1]],
        ['H1', 'altura con la caja tomacorriente', V.H1, de('caja_14').max[1]],
        ['B3', 'ancho de la bobina', V.B3, de('carcasa_bobina_14').tam[2]],
        ['NAS L1', 'largo de la placa base', B.L1, pb.tam[0]],
        ['NAS B1', 'ancho de la placa base', B.B1, pb.tam[2]],
        ['NAS H1', 'alto de la placa base', B.H1, pb.tam[1]],
      ];
      for (const [cota, que, cat, med] of controlesDet) {
        const err = Math.abs(med - cat) / cat;
        filasDet.push({ modelo: d.modelo, cota, que, catalogo: cat, modelo_mm: +med.toFixed(2), error: +(err * 100).toFixed(2) });
        if (!(err <= TOL)) malDet.push(`${cota} (${que}): catálogo ${cat} mm, modelo ${med.toFixed(2)} mm`);
      }
    }
  }
  r.push({ id: 'G1', nombre: 'Sin caras degeneradas (área < 10⁻⁶ mm²)', ok: deg === 0, detalle: `${deg} de ${tri.toLocaleString('es')} triángulos en ${171 + 3 * Object.keys(DETALLES).length} GLB${malos.length ? ': ' + malos.slice(0, 5).join('; ') : ''}` });
  r.push({ id: 'G2', nombre: 'Sin normales invertidas (normal de vértice opuesta al sentido de la cara)', ok: inv === 0, detalle: `${inv} triángulos invertidos` });
  const maxErr = Math.max(...filasCotas.map((f) => f.error));
  r.push({ id: 'G3', nombre: 'Cotas del catálogo dentro de ±1 %', ok: cotasMal.length === 0, detalle: cotasMal.length ? cotasMal.slice(0, 8).join('; ') : `${nCotas} cotas en ${modelos.length} modelos; error máximo ${maxErr.toFixed(2)} %` });
  r.push({ id: 'G4', nombre: 'Nombres jerárquicos de nodos (cuerpo, bobina_14, spool…)', ok: sinNombre.length === 0, detalle: sinNombre.length ? sinNombre.slice(0, 6).join('; ') : 'todas las piezas obligatorias presentes en LOD0' });
  filasCotas.push(...filasDet);
  r.push({ id: 'G6', nombre: 'Modelo detallado 546697: cotas de la válvula (pág. 25) y de la placa base NAS (pág. 71) dentro de ±1 %', ok: malDet.length === 0 && filasDet.length > 0, detalle: malDet.length ? malDet.join('; ') : `${filasDet.length} cotas; error máximo ${Math.max(...filasDet.map((f) => f.error)).toFixed(2)} %` });
  r.push({ id: 'G5', nombre: 'Texturas en KTX2 (KHR_texture_basisu, cabecera «KTX 20»)', ok: sinKtx.length === 0, detalle: sinKtx.length ? sinKtx.slice(0, 6).join(', ') : `${171 + 3 * Object.keys(DETALLES).length} GLB solo con texturas KTX2` });
  return { resultados: r, anexos: { cotas: filasCotas } };
}
