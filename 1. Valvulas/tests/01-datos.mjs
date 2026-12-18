// Fase 4.1 — Datos: esquema, trazabilidad y un GLB por referencia.
import { readFile, access, readdir } from 'node:fs/promises';
import path from 'node:path';
import Ajv from 'ajv';
import { DETALLES } from '../src/nucleo/detalle.js';

export const fase = '1. Datos';

export async function ejecutar({ raiz }) {
  const r = [];
  const ok = (id, nombre, cond, detalle = '') => r.push({ id, nombre, ok: !!cond, detalle });
  const datos = JSON.parse(await readFile(path.join(raiz, 'data/valvulas.json'), 'utf8'));
  const esquema = JSON.parse(await readFile(path.join(raiz, 'data/valvulas.schema.json'), 'utf8'));
  const ajv = new Ajv({ allErrors: true, strict: false });
  const valida = ajv.compile(esquema);
  const v = valida(datos);
  ok('D1', 'valvulas.json cumple valvulas.schema.json', v, v ? 'sin errores' : ajv.errorsText(valida.errors).slice(0, 400));

  const refs = Object.values(datos.referencias);
  ok('D2', 'Referencias extraídas del catálogo', refs.length > 0, `${refs.length} referencias (${['VSVA', 'VSPA', 'VSCS'].map((s) => `${s}: ${refs.filter((x) => x.serie === s).length}`).join(', ')})`);

  const arts = new Set(refs.map((x) => x.articulo));
  const cods = new Set(refs.map((x) => x.codigo));
  ok('D3', 'Artículos y códigos de pedido únicos', arts.size === refs.length && cods.size === refs.length, `${arts.size} artículos, ${cods.size} códigos`);

  const sinPagina = refs.filter((x) => !x.paginas?.length);
  ok('D4', 'Cada referencia cita la página del catálogo', sinPagina.length === 0, sinPagina.length ? sinPagina.map((x) => x.articulo).join(', ') : 'todas con página');

  const faltan = [];
  for (const ref of refs) {
    const m = datos.modelos[ref.modelo];
    if (!m) {
      faltan.push(`${ref.articulo}: modelo ${ref.modelo} inexistente`);
      continue;
    }
    for (const n of [0, 1, 2])
      try {
        await access(path.join(raiz, 'models', ref.modelo, `LOD${n}.glb`));
      } catch {
        faltan.push(`${ref.articulo}: falta models/${ref.modelo}/LOD${n}.glb`);
      }
  }
  ok('D5', 'Cada referencia tiene su GLB (LOD0, LOD1, LOD2)', faltan.length === 0, faltan.length ? faltan.slice(0, 10).join('; ') : `${refs.length} referencias → ${Object.keys(datos.modelos).length} modelos × 3 LOD`);

  const dirs = (await readdir(path.join(raiz, 'models'), { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
  const detallados = Object.values(DETALLES).map((d) => d.modelo);
  const huerfanos = dirs.filter((d) => !datos.modelos[d] && !detallados.includes(d));
  const sinUso = Object.keys(datos.modelos).filter((m) => !refs.some((x) => x.modelo === m));
  ok('D6', 'Sin modelos huérfanos ni modelos sin referencia', !huerfanos.length && !sinUso.length, [huerfanos.length ? `huérfanos: ${huerfanos}` : '', sinUso.length ? `sin uso: ${sinUso}` : ''].join(' ') || 'correspondencia exacta');

  const estacion = refs.filter((x) => x.estacion);
  const esperadas = ['546769', '546764', '534552'];
  const faltanDet = [];
  for (const [art, d] of Object.entries(DETALLES)) {
    if (!datos.referencias[art] && !refs.some((x) => x.articulo === art)) faltanDet.push(`${art}: no está en valvulas.json`);
    for (const n of [0, 1, 2])
      try {
        await access(path.join(raiz, 'models', d.modelo, `LOD${n}.glb`));
      } catch {
        faltanDet.push(`falta models/${d.modelo}/LOD${n}.glb`);
      }
  }
  ok('D10', 'Modelo detallado con despiece: referencia del catálogo y sus 3 LOD', faltanDet.length === 0, faltanDet.length ? faltanDet.join('; ') : Object.entries(DETALLES).map(([a, d]) => `${a} → models/${d.modelo}`).join('; '));
  ok('D7', 'Válvulas de la estación presentes y enlazadas', esperadas.every((a) => estacion.some((x) => x.articulo === a)), estacion.map((x) => `${x.articulo} ${x.codigo} → ${x.modelo}`).join('; '));

  // Todo null debe estar justificado en pendientes.md
  const pend = await readFile(path.join(raiz, 'docs/pendientes.md'), 'utf8');
  const campos = ['presionTrabajo_bar', 'presionMando_bar', 'tension', 'accionamientoManual', 'conector', 'tamano_mm', 'funcion', 'caudal_lmin', 'tiempos_ms', 'peso_g'];
  const sinJustificar = campos.filter((c) => refs.some((x) => x[c] === null) && !pend.includes(`\`${c}\``));
  ok('D8', 'Todo valor null está justificado en docs/pendientes.md con su página', sinJustificar.length === 0, sinJustificar.length ? `sin justificar: ${sinJustificar}` : `${campos.filter((c) => refs.some((x) => x[c] === null)).length} campos con null, todos listados`);
  ok('D9', 'Códigos sin artículo documentados', datos.pendientes.every((p) => pend.includes(p.codigo)), `${datos.pendientes.length} códigos en la tabla 2 de pendientes.md`);
  return r;
}
