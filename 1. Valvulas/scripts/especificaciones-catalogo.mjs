// Tablas técnicas transcritas del catálogo Festo «Electroválvulas/válvulas neumáticas,
// ISO 15407-1» (edición 2024/12, 85 págs.). Cada valor lleva su página. Las tablas se
// comprobaron sobre la página renderizada, no solo sobre el texto extraído, porque el
// texto de las tablas a varias columnas sale desordenado.
//
// Este archivo NO es la fuente de verdad del sitio: solo alimenta a
// extraer-catalogo.mjs, que escribe data/valvulas.json.

// Caudales [l/min]: valvula = caudal de válvula; placaIndividual = en placa base
// individual; concatenacion = con concatenación neumática; nominal = caudal nominal normal.
const q = (valvula, placaIndividual, concatenacion, nominal) => ({
  valvula,
  placaIndividual,
  concatenacion,
  nominal,
});
// Margen de presión [bar].
const p = (min, max) => ({ min, max });

export const BLOQUES = {
  // ───────────── VSVA con interfaz de servopilotaje ISO 15218 (forma C, P1) ─────────────
  'servo-18': {
    titulo: 'VSVA con interfaz de servopilotaje ISO 15218, tamaño 18 mm',
    paginas: { datos: 21, tiempos: 22, presion: 23, electrico: 23, cotas: [24, 25], pedido: [27, 28, 29, 30] },
    anchuraNominal_mm: 5,
    conexionPlacaBase: { trabajo: 'G1/8', pilotaje: 'M5' },
    parApriete_Nm: '0,9 ... 1,1',
    ruido_dBA: 85,
    norma: 'ISO 15407-1, VDMA 24563 y conexión de válvula servopilotada según ISO 15218',
    materiales: { cuerpo: 'Fundición inyectada de aluminio', juntas: 'HNBR, NBR', tornillos: 'Acero galvanizado' },
    temperatura_C: { ambiente: '-5 ... +50', medio: '-5 ... +50' },
    caudal: { T22: q(700, 450, 500, 500), T32: q(600, 450, 400, 400), '52': q(750, 550, 550, 550), P53: q(650, 500, 450, 450) },
    peso_g: {
      sinPilotos: { T22: 98, T32: 98, M52: 89, B52: 98, D52: 98, P53: 98 },
      electrovalvula: { T22: 174, T32: 174, M52: 127, B52: 174, D52: 174, P53: 174 },
    },
    tiempos_ms: {
      T22: { conexion: 13, desconexion: 21 },
      T32: { conexion: 13, desconexion: 21 },
      T32rev: { conexion: 21, desconexion: 13 },
      M52A: { conexion: 21, desconexion: 19 },
      M52M: { conexion: 17, desconexion: 35 },
      B52: { conmutacion: 18, dominante: 25 },
      D52: { conmutacion: 18, dominante: 25 },
      P53: { conexion: 18, desconexion: 30, conmutacion: 20 },
    },
    // interna / externa = presión de funcionamiento con alimentación interna/externa del aire de pilotaje.
    presion_bar: {
      T22: { interna: p(2, 10), externa: p(2, 10), mando: p(3, 10) },
      T32: { interna: p(2, 10), externa: p(2, 10), mando: p(3, 10) },
      T32rev: { interna: p(2, 10), externa: p(-0.9, 10), mando: p(3, 10) },
      M52A: { interna: p(2, 10), externa: p(-0.9, 10), mando: p(3, 10) },
      M52M: { interna: p(3, 10), externa: p(-0.9, 10), mando: p(3, 10) },
      P53: { interna: p(3, 10), externa: p(-0.9, 10), mando: p(3, 10) },
      // La pág. 23 solo distingue la válvula de 5/2 por el tipo de muelle; la biestable no tiene muelle.
      B52: null,
      D52: null,
    },
    electrico: {
      conexion: 'Conector cuadrado EN 175301-803, forma C (110/230 V AC con conductor de protección)',
      tensionDC_V: '12, 24 (+10 %/-15 %)',
      tensionAC_V: '24, 110, 230 (+10 %/-15 %)',
      potenciaDC_W: 1.8,
      potenciaAC_VA: { '24': '3,1 arranque / 2,3 retención', '110': '2,9 arranque / 2,1 retención', '230': '2,9 arranque / 2,1 retención' },
      tiempoUtilizacion_pct: 100,
      proteccion: 'IP65, Nema 4 (con caja tomacorriente)',
    },
    cotas: {
      // pág. 24: monoestable de 5/2 con conector forma C
      mono: { B1: 18, B2: 12.5, D1: 'M3', H1: 80.6, H2: 62.2, H3: 53.6, H5: 30.3, H6: 5.4, L1: 95.4, L2: 53.9, L3: 21.3, L4: 53.1 },
      // pág. 25: 2x 2/2, 2x 3/2, biestable 5/2 y 5/3
      doble: { B1: 18, B2: 12.5, B3: 15.2, D1: 'M3', H1: 80.6, H2: 62.2, H3: 53.6, H4: 67, H5: 30.3, H6: 5.4, L1: 107.8, L2: 53.9, L3: 21.3, L4: 53.1, L5: 102.2 },
    },
  },
  'servo-26': {
    titulo: 'VSVA con interfaz de servopilotaje ISO 15218, tamaño 26 mm',
    paginas: { datos: 31, tiempos: 32, presion: [32, 33], electrico: 33, cotas: [34, 35], pedido: [37, 38, 39, 40] },
    anchuraNominal_mm: 9,
    conexionPlacaBase: { trabajo: 'G1/4', pilotaje: 'M5' },
    parApriete_Nm: '1,8 ... 2,2',
    ruido_dBA: 85,
    norma: 'ISO 15407-1, VDMA 24563 y conexión de válvula servopilotada según ISO 15218',
    materiales: { cuerpo: 'Fundición inyectada de aluminio', juntas: 'HNBR, NBR', tornillos: 'Acero galvanizado' },
    temperatura_C: { ambiente: '-5 ... +50', medio: '-5 ... +50' },
    caudal: { T22: q(1350, 1000, 1000, 1000), T32: q(1250, 1000, 900, 900), '52': q(1400, 1100, 1100, 1100), P53: q(1400, 1100, 1000, 1000) },
    peso_g: {
      sinPilotos: { T22: 229, T32: 229, M52: 142, B52: 229, D52: 229, P53: 229 },
      electrovalvula: { T22: 305, T32: 305, M52: 180, B52: 305, D52: 305, P53: 305 },
    },
    tiempos_ms: {
      T22: { conexion: 20, desconexion: 28 },
      T32: { conexion: 20, desconexion: 28 },
      T32rev: { conexion: 28, desconexion: 20 },
      M52A: { conexion: 35, desconexion: 43 },
      M52M: { conexion: 26, desconexion: 56 },
      B52: { conmutacion: 18, dominante: 18 },
      D52: { conmutacion: 18, dominante: 18 },
      P53: { conexion: 23, desconexion: 58, conmutacion: 35 },
    },
    presion_bar: {
      T22: { interna: p(2, 10), externa: p(2, 10), mando: p(3, 10) },
      T32: { interna: p(2, 10), externa: p(2, 10), mando: p(3, 10) },
      T32rev: { interna: p(2, 10), externa: p(-0.9, 10), mando: p(3, 10) },
      M52A: { interna: p(2, 10), externa: p(-0.9, 16), mando: p(3, 10) },
      M52M: { interna: p(3, 10), externa: p(-0.9, 16), mando: p(3, 10) },
      P53: { interna: p(3, 10), externa: p(-0.9, 16), mando: p(3, 10) },
      B52: null,
      D52: null,
    },
    electrico: {
      conexion: 'Conector cuadrado EN 175301-803, forma C (110/230 V AC con conductor de protección)',
      tensionDC_V: '12, 24 (+10 %/-15 %)',
      tensionAC_V: '24, 110, 230 (+10 %/-15 %)',
      potenciaDC_W: 1.8,
      potenciaAC_VA: { '24': '3,1 arranque / 2,3 retención', '110': '2,9 arranque / 2,1 retención', '230': '2,9 arranque / 2,1 retención' },
      tiempoUtilizacion_pct: 100,
      proteccion: 'IP65, Nema 4 (con caja tomacorriente)',
    },
    cotas: {
      mono: { B1: 26.3, B2: 19, D1: 'M4', H1: 89.2, H2: 71.2, H3: 62.6, H5: 39.3, H6: 7, L1: 113.1, L2: 63.1, L3: 29.8, L4: 61.6 },
      doble: { B1: 26.3, B2: 19, B3: 15.2, D1: 'M4', H1: 89.2, H2: 71.2, H3: 62.6, H4: 76.1, H5: 39.3, H6: 7, L1: 126.2, L2: 63.1, L3: 29.8, L4: 61.6, L5: 123.2 },
    },
  },
  // ───────────── VSVA con detección de posiciones (26 mm) ─────────────
  'deteccion-26': {
    titulo: 'VSVA monoestable 5/2 con detección de posiciones, tamaño 26 mm',
    paginas: { datos: 41, tiempos: 42, presion: 42, electrico: [42, 43], cotas: 43, pedido: 44 },
    anchuraNominal_mm: 9,
    conexionPlacaBase: { trabajo: 'G1/4', pilotaje: 'M5' },
    parApriete_Nm: '1,8 ... 2,2',
    ruido_dBA: 85,
    norma: 'ISO 15407-1, VDMA 24563',
    materiales: { cuerpo: 'Fundición inyectada de aluminio, PA', juntas: 'FPM, NBR', tornillos: 'Acero galvanizado' },
    temperatura_C: { ambiente: '-5 ... +50', medio: '-5 ... +50' },
    caudal: { '52': q(1400, 1100, 1100, 1100) },
    peso_g: { electrovalvula: { M52: 289 }, conCable: { M52: 332 } },
    tiempos_ms: { M52M: { conexion: 21, desconexion: 41 } },
    presion_bar: { M52M: { interna: null, externa: p(-0.9, 16), mando: p(3, 10) } },
    electrico: {
      conexion: 'Conector cuadrado EN 175301-803, forma C, sin conductor de protección',
      tensionDC_V: '24 (+10 %/-15 %)',
      potenciaDC_W: 1.8,
      tiempoUtilizacion_pct: 100,
      proteccion: 'IP65, NEMA 4 (con caja tomacorriente)',
      sensor: 'Inductivo, contacto normalmente cerrado, 10 ... 30 V DC, LED; supervisa la posición normal de la corredera',
    },
    cotas: {
      // pág. 43. Solo se usan las cotas cuya columna se identifica sin ambigüedad.
      mono: { B1: 26.2, B2: 19, H1: 98, L1: 113.1 },
    },
  },
  // ───────────── VSVA-BK con conector cuadrado forma B (26 mm) ─────────────
  'formaB-26': {
    titulo: 'VSVA-BK con conector cuadrado forma B, tamaño 26 mm',
    paginas: { datos: 45, tiempos: 45, presion: 46, electrico: 46, cotas: [47, 48], pedido: 48 },
    anchuraNominal_mm: 6.4,
    conexionPlacaBase: { trabajo: 'Placa base de 26 mm según ISO 15407-1', pilotaje: null },
    parApriete_Nm: '2,4',
    ruido_dBA: null,
    norma: 'ISO 15407-1',
    materiales: { cuerpo: 'Aleación forjada de aluminio', juntas: 'NBR, HNBR', corredera: 'Aleación forjada de aluminio', tornillos: 'Acero galvanizado' },
    temperatura_C: { ambiente: '-5 ... +50', medio: '-5 ... +50' },
    caudal: { M52A: q(915, 915, 880, 900), M52M: q(915, 915, 880, 900), B52: q(915, 915, 880, 900), P53E: q(924, 924, 885, 900) },
    peso_g: { electrovalvula: { M52A: 240, M52M: 242, B52: 319, P53: 320 } },
    tiempos_ms: {
      M52A: { conexion: 14.3, desconexion: 25.2 },
      M52M: { conexion: 16.2, desconexion: 22.8 },
      B52: { conmutacion: 10.8 },
      P53: { conexion: 11.9, desconexion: 36.2, conmutacion: 18.9 },
    },
    presion_bar: { todas: { interna: p(3, 8), externa: null, mando: null } },
    electrico: {
      conexion: 'Conector cuadrado forma B, estándar industrial (11 mm)',
      tensionDC_V: '24 (±10 %)',
      potenciaDC_W: 3.3,
      tiempoUtilizacion_pct: 100,
      proteccion: 'IP65 (con caja tomacorriente), según IEC 60529',
    },
    cotas: {
      mono: { B1: 26.2, B2: 19, H1: 37, H4: 47.7, H6: 6.7, L1: 127.7 },
      doble: { B1: 26.1, B2: 19, H1: 37, H4: 47.7, H6: 6.7, L1: 176.1 },
    },
  },
  // ───────────── VSVA con conector central M8x1 / M12x1 ─────────────
  'central-18': {
    titulo: 'VSVA con conector central M8x1/M12x1, tamaño 18 mm',
    paginas: { datos: 49, tiempos: 49, presion: 50, electrico: 50, cotas: 51, pedido: [52, 53] },
    anchuraNominal_mm: 5,
    conexionPlacaBase: { trabajo: 'G1/8', pilotaje: 'M5' },
    parApriete_Nm: '0,9 ... 1,1',
    ruido_dBA: 85,
    norma: 'ISO 15407-1, VDMA 24563',
    materiales: { cuerpo: 'Fundición inyectada de aluminio, POM', juntas: 'NBR' },
    temperatura_C: { ambiente: '-5 ... +50', medio: '-5 ... +50' },
    caudal: { T32: q(600, 450, 400, 400), '52': q(750, 550, 550, 550), P53: q(650, 500, 450, 450) },
    peso_g: { electrovalvula: { todas: 140 } },
    tiempos_ms: {
      T32: { conexion: 10, desconexion: 22 },
      M52A: { conexion: 20, desconexion: 25 },
      M52M: { conexion: 12, desconexion: 34 },
      B52: { conmutacion: 10, dominante: 10 },
      D52: { conmutacion: 10, dominante: 10 },
      P53: { conexion: 15, desconexion: 36 },
    },
    presion_bar: {
      T32: { interna: p(3, 8), externa: p(3, 10), mando: p(3, 8) },
      '52': { interna: p(3, 8), externa: p(-0.9, 10), mando: p(3, 8) },
      P53: { interna: p(3, 8), externa: p(-0.9, 10), mando: p(3, 8) },
    },
    electrico: {
      conexion: 'Conector central redondo M8x1 (4 pines) o M12x1 (3 pines)',
      tensionDC_V: '24 ±10 % = 21,6 ... 26,4',
      potenciaDC_W: '2,4 (alta intensidad) / 1 (baja intensidad)',
      tiempoUtilizacion_pct: 100,
      proteccion: 'IP65 (con caja tomacorriente)',
      indicacion: 'LED',
      pines: {
        M8: { '1': 'No asignado', '2': 'Señal (+) bobina 12/10', '3': 'Com (–)', '4': 'Señal (+) bobina 14/10' },
        M12: { '2': 'Señal (+) bobina 12', '3': 'Com (–)', '4': 'Señal (+) bobina 14' },
      },
    },
    cotas: {
      M8: { B1: 18, B2: 12.5, D1: 'M8x1', D2: 'M3', D3: 3, H1: 54.4, H2: 49.8, H3: 47.6, H4: 5.4, H5: 3, L1: 107.8, L2: 46.9 },
      M12: { B1: 18, B2: 12.5, D1: 'M12x1', D2: 'M3', D3: 3, H1: 58.2, H2: 49.8, H3: 47.6, H4: 5.4, H5: 3, L1: 107.8, L2: 46.9 },
    },
  },
  'central-26': {
    titulo: 'VSVA con conector central M8x1/M12x1, tamaño 26 mm',
    paginas: { datos: 54, tiempos: 54, presion: 55, electrico: 56, cotas: 56, pedido: [57, 58] },
    anchuraNominal_mm: 9,
    conexionPlacaBase: { trabajo: 'G1/4', pilotaje: 'M5' },
    parApriete_Nm: '1,8 ... 2,2',
    ruido_dBA: null,
    norma: 'ISO 15407-1',
    materiales: { cuerpo: 'Fundición inyectada de aluminio, POM', juntas: 'HNBR, NBR, FPM' },
    temperatura_C: { ambiente: '-5 ... +50', medio: '-5 ... +50' },
    caudal: { T32: q(1250, 1000, 900, 900), '52': q(1400, 1100, 1100, 1100), P53: q(1400, 1100, 1000, 1000) },
    peso_g: { electrovalvula: { todas: 270 } },
    tiempos_ms: {
      T32: { conexion: 20, desconexion: 33 },
      M52A: { conexion: 25, desconexion: 40 },
      M52M: { conexion: 20, desconexion: 52 },
      B52: { conmutacion: 15, dominante: 25 },
      D52: { conmutacion: 15, dominante: 25 },
      P53: { conexion: 20, desconexion: 52 },
    },
    presion_bar: {
      T32: { interna: p(3, 8), externa: p(3, 10), mando: p(3, 8) },
      '52': { interna: p(3, 8), externa: p(-0.9, 16), mando: p(3, 8) },
      P53: { interna: p(3, 8), externa: p(-0.9, 16), mando: p(3, 8) },
    },
    electrico: {
      conexion: 'Conector central redondo M8x1 (4 pines) o M12x1 (3 pines)',
      tensionDC_V: '24 ±10 % = 21,6 ... 26,4',
      potenciaDC_W: '2,4 (alta intensidad) / 1 (baja intensidad)',
      corriente_mA: '110 hasta 20 ms; 30 tras 20 ms',
      tiempoUtilizacion_pct: 100,
      proteccion: 'IP65, Nema 4 (con caja tomacorriente)',
      indicacion: 'LED',
      pines: {
        M8: { '1': 'No asignado', '2': 'Señal (+) bobina 12/10', '3': 'Com (–)', '4': 'Señal (+) bobina 14/10' },
        M12: { '2': 'Señal (+) bobina 12', '3': 'Com (–)', '4': 'Señal (+) bobina 14' },
      },
    },
    cotas: {
      M8: { B1: 26.3, B2: 19, D1: 'M8x1', D2: 'M4', D3: 3, H1: 63.3, H2: 59.2, H3: 56.6, H4: 6, H5: 3, L1: 112.5, L2: 110.7, L3: 46.5 },
      M12: { B1: 26.3, B2: 19, D1: 'M12x1', D2: 'M4', D3: 3, H1: 66.6, H2: 59.2, H3: 56.6, H4: 6, H5: 3, L1: 112.5, L2: 110.7, L3: 46.5 },
    },
  },
  // ───────────── VSPA, accionamiento neumático ─────────────
  'vspa-18': {
    titulo: 'VSPA de accionamiento neumático, tamaño 18 mm',
    paginas: { datos: 59, tiempos: 59, presion: 60, cotas: 60, pedido: 61 },
    anchuraNominal_mm: 5,
    conexionPlacaBase: { trabajo: 'G1/8', pilotaje: 'M5' },
    parApriete_Nm: '0,9 ... 1,1',
    ruido_dBA: null,
    norma: 'ISO 15407-1, VDMA 24563',
    materiales: { cuerpo: 'Fundición inyectada de aluminio', juntas: 'NBR', tornillos: 'Acero galvanizado' },
    temperatura_C: { ambiente: '-10 ... +60', medio: '-10 ... +60' },
    caudal: { T32: q(600, 450, 400, 400), '52': q(750, 550, 550, 550), P53: q(650, 500, 450, 450) },
    peso_g: { valvula: { todas: 80 } },
    tiempos_ms: {
      T32: { conexion: 10, desconexion: 15 },
      M52A: { conexion: 11, desconexion: 20 },
      M52M: { conexion: 8, desconexion: 18 },
      B52: { conmutacion: 6, dominante: 6 },
      D52: { conmutacion: 6, dominante: 6 },
      P53: { conexion: 9, desconexion: 18 },
    },
    // pág. 60: columnas 2x3/2, 5/2 mono, 5/2 bi, 5/3; filas por tipo de muelle.
    presion_bar: {
      T32: { trabajo: p(2, 10), mando: p(2, 10) },
      M52A: { trabajo: p(2, 10), mando: p(2, 10) },
      M52M: { trabajo: p(-0.9, 10), mando: p(3, 10) },
      B52: { trabajo: p(-0.9, 10), mando: p(2, 10) },
      D52: { trabajo: p(-0.9, 10), mando: p(2, 10) },
      P53: { trabajo: p(-0.9, 10), mando: p(3, 10) },
    },
    cotas: { cuerpo: { B1: 18, B2: 12.5, D1: 'M3', H1: 29, H2: 5.4, L1: 83, L2: 41.5 } },
  },
  'vspa-26': {
    titulo: 'VSPA de accionamiento neumático, tamaño 26 mm',
    paginas: { datos: 62, tiempos: 62, presion: 63, cotas: 63, pedido: 64 },
    anchuraNominal_mm: 9,
    conexionPlacaBase: { trabajo: 'G1/4', pilotaje: 'M5' },
    parApriete_Nm: '1,8 ... 2,2',
    ruido_dBA: null,
    norma: 'ISO 15407-1, VDMA 24563',
    materiales: { cuerpo: 'Fundición inyectada de aluminio', juntas: 'NBR', tornillos: 'Acero galvanizado' },
    temperatura_C: { ambiente: '-10 ... +60', medio: '-10 ... +60' },
    caudal: { T32: q(1250, 1000, 900, 900), '52': q(1400, 1100, 1100, 1100), P53: q(1400, 1100, 1000, 1000) },
    peso_g: { valvula: { todas: 180 } },
    tiempos_ms: {
      T32: { conexion: 15, desconexion: 28 },
      M52A: { conexion: 18, desconexion: 30 },
      M52M: { conexion: 10, desconexion: 35 },
      B52: { conmutacion: 10, dominante: 10 },
      D52: { conmutacion: 10, dominante: 10 },
      P53: { conexion: 13, desconexion: 32 },
    },
    presion_bar: {
      T32: { trabajo: p(2, 10), mando: p(2, 10) },
      M52A: { trabajo: p(2, 10), mando: p(2, 10) },
      M52M: { trabajo: p(-0.9, 16), mando: p(3, 10) },
      B52: { trabajo: p(-0.9, 16), mando: p(2, 10) },
      D52: { trabajo: p(-0.9, 16), mando: p(2, 10) },
      P53: { trabajo: p(-0.9, 16), mando: p(3, 10) },
    },
    cotas: { cuerpo: { B1: 26.2, B2: 19, D1: 'M4', H1: 38, H2: 7, L1: 100, L2: 50 } },
  },
  // ───────────── VSCS, válvula servopilotada (accesorio) ─────────────
  vscs: {
    titulo: 'VSCS, válvula servopilotada según ISO 15218 (repuesto)',
    paginas: { cotas: [26, 36], pedido: [30, 40, 82] },
    materiales: {},
    electrico: {
      potenciaDC_W: 1.8,
      potenciaAC_VA: { '24': '3,1 / 2,3', '110': '2,9 / 2,1', '230': '2,9 / 2,1' },
    },
    cotas: {
      C1: { B1: 15.2, B2: 15, H1: 33.7, H2: 10.5, H3: 18.2, L1: 41.9, L2: 14.7 },
      R3: { B1: 15.2, B2: 15, D1: 'M12', H1: 36.7, H2: 10.6, H3: 18.2, L1: 41.9, L2: 27.2 },
    },
  },
};

// Patrón de taladros ISO 15407-1 en la placa base (pág. 8). El catálogo lo dibuja sin
// cotas; las posiciones se midieron sobre la página a 110 ppp, escalando con la anchura
// rotulada (18 y 26 mm). Precisión estimada ±0,5 mm. Coordenada x a lo largo de la
// válvula (0 en el puerto 1, negativa hacia el lado 14); z transversal.
export const PATRON_ISO = {
  18: {
    escala_px_mm: 2.83,
    puertos: {
      '14': { x: -19.8, z: -0.9, ancho: 6.4, alto: 2.4, ranura: true },
      '5': { x: -13.8, z: -1.9, ancho: 4.6, alto: 3.3 },
      '4': { x: -6.7, z: 2.3, ancho: 4.6, alto: 3.3 },
      '1': { x: 0, z: 0, ancho: 4.6, alto: 3.3 },
      '2': { x: 7.1, z: 2.3, ancho: 4.6, alto: 3.3 },
      '3': { x: 13.8, z: -1.9, ancho: 4.6, alto: 3.3 },
      '12': { x: 19.8, z: -0.9, ancho: 6.4, alto: 2.4, ranura: true },
    },
    tornillos: [{ x: 0, z: -6 }, { x: 0, z: 6 }],
    largoPlaca: 53.4,
  },
  26: {
    escala_px_mm: 2.73,
    puertos: {
      '14': { x: -27.5, z: -2.7, ancho: 13.2, alto: 2.9, ranura: true },
      '5': { x: -19.0, z: -4.6, ancho: 6.2, alto: 4.4 },
      '4': { x: -9.2, z: 4.2, ancho: 6.2, alto: 4.4 },
      '1': { x: 0, z: 0, ancho: 6.2, alto: 4.4 },
      '2': { x: 9.9, z: 3.9, ancho: 6.2, alto: 4.4 },
      '3': { x: 19.4, z: -4.6, ancho: 6.2, alto: 4.4 },
      '12': { x: 28.6, z: -2.7, ancho: 13.2, alto: 2.9, ranura: true },
    },
    tornillos: [{ x: 0, z: -9.9 }, { x: 0, z: 9.9 }],
    largoPlaca: 77,
  },
};

// Equipos de la estación de giro temporizado (00 Indice.xlsx, carpeta 2 Electrovalvulas).
export const ESTACION = {
  '546769': { senales: 'Y1±, Y2±, Y3± (%Q0.0–%Q0.5)', uso: 'Válvulas 5/2 biestables de los cilindros A/C, B/D y E', cantidad: 3, hoja: 'Y1-Y3 VSVA 5-2 biest.pdf' },
  '546764': { senales: 'Y4 (%Q0.6)', uso: 'Válvula 3/2 NC del avance de herramientas F a K (se usa una de las dos 3/2)', cantidad: 1, hoja: 'Y4 VSVA 3-2 NC.pdf' },
  '534552': { senales: 'Y_BARRIDO (%Q0.7)', uso: 'Válvula 3/2 NC del soplado de virutas', cantidad: 1, hoja: 'Y_BARR VSVA 3-2 NC.pdf' },
};
