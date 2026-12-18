// Genera docs/pendientes.md a partir de data/valvulas.json (datos nulos, supuestos y códigos sin artículo).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const d = JSON.parse(await readFile(path.join(raiz, 'data', 'valvulas.json'), 'utf8'));
const refs = Object.values(d.referencias);

const CAMPOS = {
  presionTrabajo_bar: 'Presión de funcionamiento',
  presionMando_bar: 'Presión de mando / pilotaje',
  tension: 'Tensión de la bobina',
  accionamientoManual: 'Tipo de accionamiento manual auxiliar',
  conector: 'Conexión eléctrica',
  tamano_mm: 'Tamaño ISO',
  funcion: 'Función de válvula',
  caudal_lmin: 'Caudal nominal',
  tiempos_ms: 'Tiempos de conmutación',
  peso_g: 'Peso',
};
const MOTIVO = {
  presionTrabajo_bar:
    'Para las válvulas servopilotadas de 5/2 biestables (B52/D52) la tabla de la pág. 23 solo da la presión de las monoestables por tipo de muelle; no hay valor propio. En VSCS la presión depende de la válvula principal.',
  presionMando_bar: 'La tabla de la serie no indica presión de pilotaje para esta variante (VSPA: señal neumática externa; VSCS: depende de la válvula principal).',
  tension: 'Variante sin bobina (VSPA, accionamiento neumático) o con interfaz ISO 15218 sin válvula servopilotada (P1).',
  accionamientoManual: 'Variante sin bobina (VSPA) o con interfaz P1 sin servopilotaje: el código no lleva carácter de accionamiento manual.',
  conector: 'VSPA: válvula de accionamiento neumático, sin conexión eléctrica.',
  tamano_mm: 'VSCS es una válvula servopilotada ISO 15218, no tiene tamaño ISO 15407-1.',
  funcion: 'VSCS es una válvula servopilotada de 3/2; no tiene las funciones 5/2, 5/3, 2x3/2 de la serie.',
  caudal_lmin: 'VSCS: el catálogo no da caudal de la válvula servopilotada suelta.',
  tiempos_ms: 'VSCS: sin tabla de tiempos de conmutación propia.',
  peso_g: 'VSCS: sin peso en la pág. 82.',
};

let md = `# Pendientes y supuestos\n\nGenerado por \`npm run extraer\` a partir de \`data/valvulas.json\` (catálogo Festo ${d.meta.titulo ?? 'VSVA ISO 15407-1'}, edición ${d.meta.edicion}).\nRegla: ningún valor inventado. Lo que no aparece en el catálogo queda en \`null\` y se lista aquí con la página consultada.\n\n`;

md += `## 1. Campos nulos en las referencias\n\n| Campo | Referencias con \`null\` | Páginas consultadas | Motivo |\n|---|---:|---|---|\n`;
for (const [campo, nombre] of Object.entries(CAMPOS)) {
  const conNull = refs.filter((r) => r[campo] === null);
  if (!conNull.length) continue;
  const pags = [...new Set(conNull.flatMap((r) => r.paginas ?? []))].sort((a, b) => a - b);
  md += `| ${nombre} (\`${campo}\`) | ${conNull.length} | ${pags.join(', ')} | ${MOTIVO[campo] ?? ''} |\n`;
}

md += `\n### Detalle por referencia\n\n<details><summary>Ver las referencias con algún campo nulo</summary>\n\n| Artículo | Código | Campos nulos | Páginas |\n|---|---|---|---|\n`;
for (const r of refs) {
  const nulos = Object.keys(CAMPOS).filter((c) => r[c] === null);
  if (nulos.length) md += `| ${r.articulo} | ${r.codigo} | ${nulos.join(', ')} | ${(r.paginas ?? []).join(', ')} |\n`;
}
md += `\n</details>\n\n`;

md += `## 2. Códigos del catálogo sin número de artículo\n\nNo son referencias de pedido (códigos genéricos de tablas resumen, cotas o seguridad). No se virtualizan como referencia propia; su geometría queda cubierta por el modelo de la familia.\n\n| Código | Página | Detalle |\n|---|---:|---|\n`;
for (const p of d.pendientes) md += `| ${p.codigo} | ${p.pagina} | ${p.detalle} |\n`;

md += `
## 3. Supuestos de modelado (geometría)

| Tema | Página | Qué falta en el catálogo | Cómo se resolvió |
|---|---|---|---|
| Interior (corredera, juntas, émbolos, muelle) | — | El catálogo no tiene vista en corte | Corredera diseñada por \`disenarCorredera\` a partir de la tabla del símbolo ISO 1219; la conectividad se calcula sobre esa geometría y el gauntlet la compara con la tabla de verdad. Todas las piezas internas llevan \`origen: aproximado\`. |
| Patrón de la interfaz ISO 15407-1 | 8 | Cotas de los orificios no tabuladas | Medido sobre el dibujo a 110 ppp, precisión ±0,5 mm. |
| 2x2/2 (T22C) | 25, 27 | Sin números de artículo | No virtualizada como referencia; el código genérico figura en la tabla 2. |
| Válvula con detección de posición (26 mm) | 43 | Solo B1, B2, H1 y L1 se leen sin ambigüedad | El resto de cotas se toma de la monoestable de 26 mm forma C (pág. 34). La forma del sensor es aproximada. |
| Cotas de la servopilotada biestable (B52/D52) | 24–25 | Comparte cotas con la doble (L1, L5) | Se usa la columna «doble bobina». |
| Interfaz P1 (ISO 15218 sin servopilotaje) | 24–25 | Sin plano propio | Cuerpo igual a la versión servopilotada; se muestra el asiento ISO 15218 vacío. |
| VSCS (servopilotadas sueltas) | 26, 36, 82 | — | Modeladas como modelos independientes (\`vscs-formac\`, \`vscs-m12\`). |
| Reparto de longitudes cuerpo/tapas | 24–25, 51, 56 | Solo la longitud total L1 | Cuerpo = largo de la interfaz + 3 mm; tapas hasta L1. |
| Forma B monoestable: reparto de L1 | 47 | Solo L1 = 127,7 mm | Tapa de reposición de ≈5 mm en el lado 12 medida en el dibujo (±1 mm); el resto, solenoide del lado 14. |
| Tiempo de conmutación sin dato | — | Referencias sin tiempo en su tabla | La animación usa 20 ms solo como velocidad de dibujo; no se muestra como dato del catálogo. |
| Recorrido de la corredera 5/3 (U y E) | — | Solapes internos no documentados | Durante el recorrido la alimentación 1 puede quedar unos instantes comunicada con un escape (el gauntlet lo informa); las posiciones finales sí coinciden con el símbolo. |
| Placa base | — | No pertenece a este catálogo | Se dibuja una placa base esquemática semitransparente (\`esquematica: true\`), excluida del control de cotas. |
| Bobinas, conectores, LED | 24–26, 51, 56 | Posición exacta del LED y del accionamiento manual | Ubicación aproximada en los extremos, siguiendo los dibujos. |

### 3.1 Modelo detallado con despiece: 546697 VSVA-B-B52-H-A2-1C1 sobre NAS-1/8-02-VDMA

| Tema | Página | Qué falta en el catálogo | Cómo se resolvió |
|---|---|---|---|
| Elección de la referencia | 3, 24–25 | — | Biestable 5/2 de 18 mm con dos pilotos ISO 15218 y conector forma C: es la pieza más completa de la pág. 3 (pos. [8] y [9]) y la misma función B52 que Y1–Y3 de la estación. |
| Cotas exteriores de la válvula | 25 | — | L1, L2, L3, L4, L5, B1, B2, B3, H1…H6 y D1 del catálogo; el gauntlet (G6) las mide en el GLB. |
| Reparto cuerpo/tapas (cuerpo ±32,4 mm) | 25 | Solo L1, L3 y L4 | Medido sobre el dibujo de la pág. 25 (±0,5 mm). |
| Placa base NAS-1/8-02-VDMA (161115) | 71 | — | Todas las cotas tabuladas (B1, B2, D1…D3, H1…H6, L1…L5); posición de las bocas 12/14 y canales interiores aproximados. |
| Caja tomacorriente KMEB-1-24-2.5-LED (151688) | 84 | Forma exterior | Altura total H1 = 80,6 mm del catálogo; prensaestopas, LED y cable de forma aproximada. |
| Racores QS-G1/8-8, silenciadores U-1/8-B, tapones B-M5 | 3, 71 | No tienen plano en este catálogo | Forma aproximada a partir de la foto de la pág. 3 y de la rosca G1/8 / M5 de la placa base. |
| Tapones B-M5 en 12 y 14 | 71 | — | Pilotaje interno (alimentación por 1): las bocas 12/14 de la placa base quedan tapadas. |
| Electroimán interior (bobina, culata, tubo guía, inducido) | — | El catálogo no tiene vista en corte | Diseñado; el inducido sube 0,8 mm al energizar solo como indicación visual. |
| Material de las tapas finales y del piloto | — | No indicado | Plástico gris oscuro (carcasa); el cuerpo, aluminio. |

## 4. Comprobaciones que no son automatizables

| Comprobación | Motivo | Cómo se registra |
|---|---|---|
| ≥ 72 fps reales en Meta Quest 3S | El gauntlet corre en Chrome de escritorio con emulador | Medición manual con el visor; resultado anotado en \`docs/reporte_gauntlet.md\`. |
| Seguimiento de manos real | El emulador simula poses, no la cámara | Prueba manual en el Quest 3S. |
`;

await mkdir(path.join(raiz, 'docs'), { recursive: true });
await writeFile(path.join(raiz, 'docs', 'pendientes.md'), md);
console.log('docs/pendientes.md escrito');
