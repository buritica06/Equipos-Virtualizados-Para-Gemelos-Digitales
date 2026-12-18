// npm run gauntlet — ejecuta tests/01…04 y escribe docs/reporte_gauntlet.md.
// Sale con código 1 si alguna comprobación automática falla.
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import os from 'node:os';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const etapas = ['01-datos', '02-geometria', '03-logica', '04-navegador'];
const soloRapido = process.argv.includes('--sin-navegador');

const resultado = [];
const anexos = {};
const t0 = Date.now();
for (const e of etapas) {
  if (soloRapido && e === '04-navegador') continue;
  const m = await import(`../tests/${e}.mjs`);
  console.log(`\n▶ ${m.fase}`);
  const ti = Date.now();
  let salida;
  try {
    salida = await m.ejecutar({ raiz });
  } catch (err) {
    salida = [{ id: `${e}-ERROR`, nombre: `La etapa ${e} se interrumpió`, ok: false, detalle: String(err?.stack ?? err).slice(0, 600) }];
  }
  const res = salida.resultados ?? salida;
  Object.assign(anexos, salida.anexos ?? {});
  for (const x of res) {
    x.fase = m.fase;
    if (e !== '04-navegador' || x.id.endsWith('ERROR')) console.log(`  ${x.ok ? 'OK   ' : 'FALLA'} ${x.id} ${x.nombre} — ${x.detalle}`);
  }
  resultado.push(...res);
  console.log(`  (${((Date.now() - ti) / 1000).toFixed(1)} s)`);
}

const nOk = resultado.filter((x) => x.ok).length;
const pct = ((nOk / resultado.length) * 100).toFixed(1);
const fecha = new Date().toLocaleString('es-CO', { dateStyle: 'long', timeStyle: 'short' });
const esc = (s) => String(s).replaceAll('|', '\\|').replaceAll('\n', ' ');

let md = `# Reporte del gauntlet

- **Resultado:** ${nOk}/${resultado.length} comprobaciones automáticas superadas (**${pct} %**)
- **Fecha:** ${fecha}
- **Duración:** ${((Date.now() - t0) / 1000).toFixed(0)} s
- **Equipo:** ${os.cpus()[0]?.model ?? '—'}, Node ${process.version}, Chrome (canal estable) + IWER (Immersive Web Emulation Runtime, perfil Meta Quest 3)
- **Comando:** \`npm run gauntlet\`

| Fase | ID | Comprobación | Resultado | Detalle |
|---|---|---|:---:|---|
`;
for (const x of resultado) md += `| ${esc(x.fase)} | ${x.id} | ${esc(x.nombre)} | ${x.ok ? '✅' : '❌'} | ${esc(x.detalle)} |\n`;

md += `
## Comprobaciones manuales en el visor (Meta Quest 3S)

El presupuesto de rendimiento se mide automáticamente en el emulador (llamadas de dibujo, triángulos, KTX2, tiempo de carga). La tasa real de cuadros solo se puede medir en el visor.

| Comprobación | Estado | Cómo medir | Resultado en el visor |
|---|---|---|---|
| ≥ 72 fps en Meta Quest 3S | Pendiente de medir | Abrir la página en el navegador Meta Horizon, entrar en VR y activar en el visor «Ajustes → Desarrollador → Superposición de rendimiento» (o \`adb shell setprop debug.oculus.showFPS 1\`) | ____ fps |
| Mandos: pulsar, agarrar, escalar a dos manos | Pendiente de verificar | Seguir la lista de docs/README.md | ☐ |
| Manos: pellizcar, agarrar, escalar a dos manos | Pendiente de verificar | Igual, con los mandos dejados | ☐ |
| MR passthrough sobre la mesa | Pendiente de verificar | «Entrar en MR», apuntar a la mesa y pulsar | ☐ |
`;
for (const m of anexos.manual ?? []) md += `\n- ${m.prueba}: ${m.valor}`;

if (anexos.rendimiento?.length) {
  md += `\n\n## Rendimiento medido (XR estéreo, emulador)\n\n| Artículo | Modelo | LOD | Llamadas de dibujo | Triángulos |\n|---|---|---:|---:|---:|\n`;
  for (const m of anexos.rendimiento) md += `| ${m.articulo} | ${m.modelo} | ${m.nivel} | ${m.drawCalls} | ${m.triangulos.toLocaleString('es')} |\n`;
}
if (anexos.tabla) {
  md += `\n## Tabla de verdad: catálogo frente a animación\n\nCada fila lleva la corredera a la posición previa, aplica las señales a la vez, anima el recorrido con los tiempos del catálogo y lee qué pasos dejan libres las juntas.\n\n| Tamaño | Función | Señales | Previa | Catálogo (símbolo) | Animación (geometría) | |\n|---:|---|---|:---:|---|---|:---:|\n`;
  for (const f of anexos.tabla) md += `| ${f.T} | ${f.funcion} | ${f.senales} | ${f.previa} | ${f.catalogo} | ${f.animacion} | ${f.ok ? '✅' : '❌'} |\n`;
  if (anexos.solapes?.length) md += `\n> Informativo: durante el recorrido, en ${anexos.solapes.join(', ')} la alimentación 1 queda unos instantes comunicada con un escape. El catálogo no documenta los solapes internos; las posiciones finales coinciden con el símbolo.\n`;
}
if (anexos.cotas) {
  md += `\n## Cotas: catálogo frente a modelo (LOD0)\n\n<details><summary>${anexos.cotas.length} cotas comprobadas</summary>\n\n| Modelo | Cota | Medida | Catálogo (mm) | Modelo (mm) | Error |\n|---|---|---|---:|---:|---:|\n`;
  for (const c of anexos.cotas) md += `| ${c.modelo} | ${c.cota} | ${c.que} | ${c.catalogo} | ${c.modelo_mm} | ${c.error} % |\n`;
  md += `\n</details>\n`;
}
if (anexos.capturas?.length) {
  md += `\n## Evidencias\n\n| Vista | Archivo |\n|---|---|\n`;
  for (const c of anexos.capturas) md += `| ${esc(c.codigo ? `${c.modelo} (${c.codigo}, art. ${c.articulo})` : c.modelo)} | [${c.archivo}](${c.archivo}) |\n`;
}

await mkdir(path.join(raiz, 'docs'), { recursive: true });
await writeFile(path.join(raiz, 'docs', 'reporte_gauntlet.md'), md);
console.log(`\n${nOk}/${resultado.length} (${pct} %) — docs/reporte_gauntlet.md`);
process.exit(nOk === resultado.length ? 0 : 1);
