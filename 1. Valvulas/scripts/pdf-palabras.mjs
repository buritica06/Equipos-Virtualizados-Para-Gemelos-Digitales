// Utilidad: lee las palabras de un PDF con sus coordenadas (pdfjs-dist).
// Coordenadas en puntos PDF con origen arriba a la izquierda (y crece hacia abajo).
import { readFile } from 'node:fs/promises';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

export async function leerPaginas(ruta, paginas = null) {
  const datos = new Uint8Array(await readFile(ruta));
  const doc = await getDocument({ data: datos, useSystemFonts: true, verbosity: 0 }).promise;
  const resultado = [];
  for (let n = 1; n <= doc.numPages; n++) {
    if (paginas && !paginas.includes(n)) continue;
    const pag = await doc.getPage(n);
    const alto = pag.getViewport({ scale: 1 }).height;
    const tc = await pag.getTextContent();
    const palabras = [];
    for (const it of tc.items) {
      if (!it.str || !it.str.trim()) continue;
      const x = it.transform[4];
      const y = alto - it.transform[5];
      // Un item puede contener varias palabras separadas por espacios: se reparten
      // proporcionalmente a la anchura del item.
      const partes = it.str.split(/(\s+)/);
      const total = it.str.length || 1;
      let off = 0;
      for (const p of partes) {
        if (p.trim()) {
          palabras.push({
            t: p,
            x: x + (it.width * off) / total,
            x2: x + (it.width * (off + p.length)) / total,
            y,
          });
        }
        off += p.length;
      }
    }
    resultado.push({ pagina: n, palabras });
  }
  return { numPaginas: doc.numPages, paginas: resultado };
}
