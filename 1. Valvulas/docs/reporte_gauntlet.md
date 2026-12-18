# Reporte del gauntlet

- **Resultado:** 42/42 comprobaciones automáticas superadas (**100.0 %**)
- **Fecha:** 17 de diciembre de 2026 a las 10:05 p. m.
- **Duración:** 69 s
- **Equipo:** 12th Gen Intel(R) Core(TM) i7-1255U, Node v24.22.1, Chrome (canal estable) + IWER (Immersive Web Emulation Runtime, perfil Meta Quest 3)
- **Comando:** `npm run gauntlet`

| Fase | ID | Comprobación | Resultado | Detalle |
|---|---|---|:---:|---|
| 1. Datos | D1 | valvulas.json cumple valvulas.schema.json | ✅ | sin errores |
| 1. Datos | D2 | Referencias extraídas del catálogo | ✅ | 338 referencias (VSVA: 306, VSPA: 20, VSCS: 12) |
| 1. Datos | D3 | Artículos y códigos de pedido únicos | ✅ | 338 artículos, 338 códigos |
| 1. Datos | D4 | Cada referencia cita la página del catálogo | ✅ | todas con página |
| 1. Datos | D5 | Cada referencia tiene su GLB (LOD0, LOD1, LOD2) | ✅ | 338 referencias → 57 modelos × 3 LOD |
| 1. Datos | D6 | Sin modelos huérfanos ni modelos sin referencia | ✅ |   |
| 1. Datos | D7 | Válvulas de la estación presentes y enlazadas | ✅ | 546769 VSVA-B-B52-H-A2-1R5L → central18-m12-b52; 534552 VSVA-B-T32C-AH-A1-1R5L → central26-m12-t32; 546764 VSVA-B-T32C-AH-A2-1R5L → central18-m12-t32 |
| 1. Datos | D8 | Todo valor null está justificado en docs/pendientes.md con su página | ✅ | 10 campos con null, todos listados |
| 1. Datos | D9 | Códigos sin artículo documentados | ✅ | 41 códigos en la tabla 2 de pendientes.md |
| 2. Geometría | G1 | Sin caras degeneradas (área < 10⁻⁶ mm²) | ✅ | 0 de 1.428.042 triángulos en 171 GLB |
| 2. Geometría | G2 | Sin normales invertidas (normal de vértice opuesta al sentido de la cara) | ✅ | 0 triángulos invertidos |
| 2. Geometría | G3 | Cotas del catálogo dentro de ±1 % | ✅ | 292 cotas en 57 modelos; error máximo 0.42 % |
| 2. Geometría | G4 | Nombres jerárquicos de nodos (cuerpo, bobina_14, spool…) | ✅ | todas las piezas obligatorias presentes en LOD0 |
| 2. Geometría | G5 | Texturas en KTX2 (KHR_texture_basisu, cabecera «KTX 20») | ✅ | 171/171 GLB solo con texturas KTX2 |
| 3. Lógica | L1 | Tabla de verdad por tipo de válvula = posición final de la corredera animada | ✅ | 84/84 casos (9 funciones × 2 tamaños × combinaciones de señales y estado previo) |
| 3. Lógica | L2 | Biestable B52 conserva la posición sin señal; D52 obedece a la señal 14 dominante | ✅ | B52 tras soltar 14: posición 1; D52 con 14+12: posición 1 |
| 3. Lógica | L3 | Duración de la conmutación animada = tiempo del catálogo × cámara lenta | ✅ | 546769: 10 ms × 60 = 0.60 s; animación 0.600 s |
| 4–6. Navegador y WebXR | R1 | Carga inicial hasta la primera válvula visible < 5 s | ✅ | 1.05 s con caché vacía (primer arranque del servidor de desarrollo: 2.77 s) |
| 4–6. Navegador y WebXR | H1 | Escritorio: clic de ratón en «Bobina 14» conmuta la válvula | ✅ | posición {"spool":1}, flujos [["1","4"],["2","3"]] |
| 4–6. Navegador y WebXR | H2 | Escritorio: arrastre del deslizador de explosión | ✅ | explosión 0.60 |
| 4–6. Navegador y WebXR | H3 | Escritorio: órbita de cámara con el ratón | ✅ | cámara movida 26.4 cm |
| 4–6. Navegador y WebXR | E1 | Captura de cada modelo en docs/evidencias/modelos/ | ✅ | 57 capturas (una por modelo, con su referencia en la placa y la ficha) |
| 4–6. Navegador y WebXR | X1 | Entra en sesión immersive-vr (local-floor) | ✅ | modo vr |
| 4–6. Navegador y WebXR | X2 | Dos mandos conectados con rayo | ✅ | [true,true] |
| 4–6. Navegador y WebXR | X3 | Mando: gatillo sobre «Bobina 14» → la corredera se desplaza (3 mm), LED encendido y flujo 1→4, 2→3 | ✅ | spool 3/3/3 mm (3 LOD), LED true, 26 partículas, flujos [["1","4"],["2","3"]] |
| 4–6. Navegador y WebXR | X4 | Biestable: al soltar 14 se mantiene; con 12 vuelve a 1→2, 4→5 | ✅ | flujos [["1","2"],["4","5"]] |
| 4–6. Navegador y WebXR | X5 | Mando: deslizador de vista explosionada (arrastre progresivo) | ✅ | explosión 0.75 → 0.00 |
| 4–6. Navegador y WebXR | X6 | Mando: plano de corte activado y desplazado | ✅ | {"activo":true,"pos":0.29999999719789594} |
| 4–6. Navegador y WebXR | X7 | Agarrar con un mando y mover la válvula | ✅ | desplazamiento 10.0 cm (mando 10 cm) |
| 4–6. Navegador y WebXR | X8 | Dos mandos: escalar (separar) y girar | ✅ | escala 2.5 → 5.04, giro sí |
| 4–6. Navegador y WebXR | X9 | Selector de referencias en el panel | ✅ | 546764 → central18-m12-t32 |
| 4–6. Navegador y WebXR | X10 | 2x3/2: la señal 12 mueve solo su corredera (1→2) | ✅ | posiciones {"spool_14":0,"spool_12":1}, flujos [["1","2"],["4","5"]] |
| 4–6. Navegador y WebXR | L4 | Estación: animación en el visor = tabla del catálogo (Y1–Y3, Y4, Y_BARRIDO) | ✅ | 15/15 estados |
| 4–6. Navegador y WebXR | R2 | XR estéreo: < 150 llamadas de dibujo por cuadro | ✅ | máximo 70 (dos ojos, corte + flujo + paneles + mandos) |
| 4–6. Navegador y WebXR | R3 | XR estéreo: < 500 000 triángulos por cuadro | ✅ | máximo 43.884 |
| 4–6. Navegador y WebXR | X11 | Quiz: responder con el rayo (señalar puertos y elegir opciones) | ✅ | 6/6 respuestas registradas; tipos: opcion, puerto; p. ej. «Con solo la bobina 14 activada, ¿qué salida de trabajo recibe presión?» |
| 4–6. Navegador y WebXR | X12 | Texto de los paneles ≥ 24 dmm (24 px a 1 m) | ✅ | controles: letra 26 mm a 0.905 m = 28.7 dmm; lateral: letra 26 mm a 0.92 m = 28.3 dmm; quiz: letra 26 mm a 0.83 m = 31.3 dmm |
| 4–6. Navegador y WebXR | X13 | Seguimiento de manos: dos manos con articulaciones dibujadas | ✅ | manos [true,true], articulaciones 25/25 |
| 4–6. Navegador y WebXR | X14 | Manos: pellizco sobre «Bobina 14» la activa | ✅ | señal 14 = true |
| 4–6. Navegador y WebXR | X15 | Manos: agarrar con pellizco y mover; dos manos escalan | ✅ | movimiento 5.0 cm; escala 2.50 → 1.25 |
| 4–6. Navegador y WebXR | X16 | MR: sesión immersive-ar sin fondo ni entorno virtual, válvula colocada a escala de mesa | ✅ | blend alpha-blend, escala 1.5, posición -0.03, 1.19, -0.50 |
| 4–6. Navegador y WebXR | X17 | Sin errores de JavaScript durante todas las pruebas | ✅ | 0 errores en consola |

## Comprobaciones manuales en el visor (Meta Quest 3S)

El presupuesto de rendimiento se mide automáticamente en el emulador (llamadas de dibujo, triángulos, KTX2, tiempo de carga). La tasa real de cuadros solo se puede medir en el visor.

| Comprobación | Estado | Cómo medir | Resultado en el visor |
|---|---|---|---|
| ≥ 72 fps en Meta Quest 3S | Pendiente de medir | Abrir la página en el navegador Meta Horizon, entrar en VR y activar en el visor «Ajustes → Desarrollador → Superposición de rendimiento» (o `adb shell setprop debug.oculus.showFPS 1`) | ____ fps |
| Mandos: pulsar, agarrar, escalar a dos manos | Pendiente de verificar | Seguir la lista de docs/README.md | ☐ |
| Manos: pellizcar, agarrar, escalar a dos manos | Pendiente de verificar | Igual, con los mandos dejados | ☐ |
| MR passthrough sobre la mesa | Pendiente de verificar | «Entrar en MR», apuntar a la mesa y pulsar | ☐ |

- ≥ 72 fps en Meta Quest 3S: Emulador en Chrome de escritorio: 39 fps (no representativo del visor)
- Modo inmersivo en Meta Quest 3S con mandos y manos: Verificar en el visor siguiendo docs/README.md

## Rendimiento medido (XR estéreo, emulador)

| Artículo | Modelo | LOD | Llamadas de dibujo | Triángulos |
|---|---|---:|---:|---:|
| 546769 | central18-m12-b52 | 0 | 60 | 28.196 |
| 546764 | central18-m12-t32 | 0 | 54 | 21.476 |
| 534552 | central26-m12-t32 | 0 | 70 | 29.404 |
| 546747 | servo26-p1-p53 | 0 | 54 | 43.884 |

## Tabla de verdad: catálogo frente a animación

Cada fila lleva la corredera a la posición previa, aplica las señales a la vez, anima el recorrido con los tiempos del catálogo y lee qué pasos dejan libres las juntas.

| Tamaño | Función | Señales | Previa | Catálogo (símbolo) | Animación (geometría) | |
|---:|---|---|:---:|---|---|:---:|
| 18 | M52 | ninguna | — | 1→2 4→5 | 1→2 4→5 | ✅ |
| 18 | M52 | 14 | — | 1→4 2→3 | 1→4 2→3 | ✅ |
| 18 | B52 | ninguna | 0 | 1→2 4→5 | 1→2 4→5 | ✅ |
| 18 | B52 | ninguna | 1 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 18 | B52 | 14 | 0 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 18 | B52 | 14 | 1 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 18 | B52 | 12 | 0 | 1→2 4→5 | 1→2 4→5 | ✅ |
| 18 | B52 | 12 | 1 | 1→2 4→5 | 1→2 4→5 | ✅ |
| 18 | B52 | 14+12 | 0 | 1→2 4→5 | 1→2 4→5 | ✅ |
| 18 | B52 | 14+12 | 1 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 18 | D52 | ninguna | 0 | 1→2 4→5 | 1→2 4→5 | ✅ |
| 18 | D52 | ninguna | 1 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 18 | D52 | 14 | 0 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 18 | D52 | 14 | 1 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 18 | D52 | 12 | 0 | 1→2 4→5 | 1→2 4→5 | ✅ |
| 18 | D52 | 12 | 1 | 1→2 4→5 | 1→2 4→5 | ✅ |
| 18 | D52 | 14+12 | 0 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 18 | D52 | 14+12 | 1 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 18 | P53C | ninguna | — | todo cerrado | todo cerrado | ✅ |
| 18 | P53C | 14 | — | 1→4 2→3 | 1→4 2→3 | ✅ |
| 18 | P53C | 12 | — | 1→2 4→5 | 1→2 4→5 | ✅ |
| 18 | P53C | 14+12 | — | todo cerrado | todo cerrado | ✅ |
| 18 | P53U | ninguna | — | 1→2 1→4 | 1→2 1→4 | ✅ |
| 18 | P53U | 14 | — | 1→4 2→3 | 1→4 2→3 | ✅ |
| 18 | P53U | 12 | — | 1→2 4→5 | 1→2 4→5 | ✅ |
| 18 | P53U | 14+12 | — | 1→2 1→4 | 1→2 1→4 | ✅ |
| 18 | P53E | ninguna | — | 2→3 4→5 | 2→3 4→5 | ✅ |
| 18 | P53E | 14 | — | 1→4 2→3 | 1→4 2→3 | ✅ |
| 18 | P53E | 12 | — | 1→2 4→5 | 1→2 4→5 | ✅ |
| 18 | P53E | 14+12 | — | 2→3 4→5 | 2→3 4→5 | ✅ |
| 18 | T32C | ninguna | — | 2→3 4→5 | 2→3 4→5 | ✅ |
| 18 | T32C | 14 | — | 1→4 2→3 | 1→4 2→3 | ✅ |
| 18 | T32C | 12 | — | 1→2 4→5 | 1→2 4→5 | ✅ |
| 18 | T32C | 14+12 | — | 1→2 1→4 | 1→2 1→4 | ✅ |
| 18 | T32U | ninguna | — | 1→2 1→4 | 1→2 1→4 | ✅ |
| 18 | T32U | 14 | — | 1→2 4→5 | 1→2 4→5 | ✅ |
| 18 | T32U | 12 | — | 1→4 2→3 | 1→4 2→3 | ✅ |
| 18 | T32U | 14+12 | — | 2→3 4→5 | 2→3 4→5 | ✅ |
| 18 | T32H | ninguna | — | 1→2 4→5 | 1→2 4→5 | ✅ |
| 18 | T32H | 14 | — | 1→2 1→4 | 1→2 1→4 | ✅ |
| 18 | T32H | 12 | — | 2→3 4→5 | 2→3 4→5 | ✅ |
| 18 | T32H | 14+12 | — | 1→4 2→3 | 1→4 2→3 | ✅ |
| 26 | M52 | ninguna | — | 1→2 4→5 | 1→2 4→5 | ✅ |
| 26 | M52 | 14 | — | 1→4 2→3 | 1→4 2→3 | ✅ |
| 26 | B52 | ninguna | 0 | 1→2 4→5 | 1→2 4→5 | ✅ |
| 26 | B52 | ninguna | 1 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 26 | B52 | 14 | 0 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 26 | B52 | 14 | 1 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 26 | B52 | 12 | 0 | 1→2 4→5 | 1→2 4→5 | ✅ |
| 26 | B52 | 12 | 1 | 1→2 4→5 | 1→2 4→5 | ✅ |
| 26 | B52 | 14+12 | 0 | 1→2 4→5 | 1→2 4→5 | ✅ |
| 26 | B52 | 14+12 | 1 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 26 | D52 | ninguna | 0 | 1→2 4→5 | 1→2 4→5 | ✅ |
| 26 | D52 | ninguna | 1 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 26 | D52 | 14 | 0 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 26 | D52 | 14 | 1 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 26 | D52 | 12 | 0 | 1→2 4→5 | 1→2 4→5 | ✅ |
| 26 | D52 | 12 | 1 | 1→2 4→5 | 1→2 4→5 | ✅ |
| 26 | D52 | 14+12 | 0 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 26 | D52 | 14+12 | 1 | 1→4 2→3 | 1→4 2→3 | ✅ |
| 26 | P53C | ninguna | — | todo cerrado | todo cerrado | ✅ |
| 26 | P53C | 14 | — | 1→4 2→3 | 1→4 2→3 | ✅ |
| 26 | P53C | 12 | — | 1→2 4→5 | 1→2 4→5 | ✅ |
| 26 | P53C | 14+12 | — | todo cerrado | todo cerrado | ✅ |
| 26 | P53U | ninguna | — | 1→2 1→4 | 1→2 1→4 | ✅ |
| 26 | P53U | 14 | — | 1→4 2→3 | 1→4 2→3 | ✅ |
| 26 | P53U | 12 | — | 1→2 4→5 | 1→2 4→5 | ✅ |
| 26 | P53U | 14+12 | — | 1→2 1→4 | 1→2 1→4 | ✅ |
| 26 | P53E | ninguna | — | 2→3 4→5 | 2→3 4→5 | ✅ |
| 26 | P53E | 14 | — | 1→4 2→3 | 1→4 2→3 | ✅ |
| 26 | P53E | 12 | — | 1→2 4→5 | 1→2 4→5 | ✅ |
| 26 | P53E | 14+12 | — | 2→3 4→5 | 2→3 4→5 | ✅ |
| 26 | T32C | ninguna | — | 2→3 4→5 | 2→3 4→5 | ✅ |
| 26 | T32C | 14 | — | 1→4 2→3 | 1→4 2→3 | ✅ |
| 26 | T32C | 12 | — | 1→2 4→5 | 1→2 4→5 | ✅ |
| 26 | T32C | 14+12 | — | 1→2 1→4 | 1→2 1→4 | ✅ |
| 26 | T32U | ninguna | — | 1→2 1→4 | 1→2 1→4 | ✅ |
| 26 | T32U | 14 | — | 1→2 4→5 | 1→2 4→5 | ✅ |
| 26 | T32U | 12 | — | 1→4 2→3 | 1→4 2→3 | ✅ |
| 26 | T32U | 14+12 | — | 2→3 4→5 | 2→3 4→5 | ✅ |
| 26 | T32H | ninguna | — | 1→2 4→5 | 1→2 4→5 | ✅ |
| 26 | T32H | 14 | — | 1→2 1→4 | 1→2 1→4 | ✅ |
| 26 | T32H | 12 | — | 2→3 4→5 | 2→3 4→5 | ✅ |
| 26 | T32H | 14+12 | — | 1→4 2→3 | 1→4 2→3 | ✅ |

> Informativo: durante el recorrido, en P53U 18 mm, P53E 18 mm, P53U 26 mm, P53E 26 mm la alimentación 1 queda unos instantes comunicada con un escape. El catálogo no documenta los solapes internos; las posiciones finales coinciden con el símbolo.

## Cotas: catálogo frente a modelo (LOD0)

<details><summary>292 cotas comprobadas</summary>

| Modelo | Cota | Medida | Catálogo (mm) | Modelo (mm) | Error |
|---|---|---|---:|---:|---:|
| vscs-formac | L1 | largo total (X) | 41.9 | 41.9 | 0 % |
| vscs-formac | B1 | ancho total (Z) | 15.2 | 15.2 | 0 % |
| vscs-formac | H3 | altura del cuerpo | 18.2 | 18.2 | 0 % |
| vscs-formac | H2 | altura del conector | 10.5 | 10.5 | 0 % |
| vscs-m12 | L1 | largo total (X) | 41.9 | 41.9 | 0 % |
| vscs-m12 | B1 | ancho total (Z) | 15.2 | 15.2 | 0 % |
| vscs-m12 | H3 | altura del cuerpo | 18.2 | 18.2 | 0 % |
| vscs-m12 | H2 | altura del conector | 10.6 | 10.6 | 0 % |
| vspa26-b52 | L1 | largo total (X) | 100 | 100 | 0 % |
| vspa26-b52 | B1 | ancho total (Z) | 26.2 | 26.21 | 0.04 % |
| vspa26-b52 | H1 | altura del cuerpo | 38 | 38 | 0 % |
| vspa26-b52 | H2 | tornillos/pasador bajo la cara de montaje | 7 | 7 | 0 % |
| vspa18-b52 | L1 | largo total (X) | 83 | 83 | 0 % |
| vspa18-b52 | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| vspa18-b52 | H1 | altura del cuerpo | 29 | 29 | 0 % |
| vspa18-b52 | H2 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| vspa26-m52a | L1 | largo total (X) | 100 | 100 | 0 % |
| vspa26-m52a | B1 | ancho total (Z) | 26.2 | 26.21 | 0.04 % |
| vspa26-m52a | H1 | altura del cuerpo | 38 | 38 | 0 % |
| vspa26-m52a | H2 | tornillos/pasador bajo la cara de montaje | 7 | 7 | 0 % |
| vspa18-m52a | L1 | largo total (X) | 83 | 83 | 0 % |
| vspa18-m52a | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| vspa18-m52a | H1 | altura del cuerpo | 29 | 29 | 0 % |
| vspa18-m52a | H2 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| vspa26-m52m | L1 | largo total (X) | 100 | 100 | 0 % |
| vspa26-m52m | B1 | ancho total (Z) | 26.2 | 26.21 | 0.04 % |
| vspa26-m52m | H1 | altura del cuerpo | 38 | 38 | 0 % |
| vspa26-m52m | H2 | tornillos/pasador bajo la cara de montaje | 7 | 7 | 0 % |
| vspa18-m52m | L1 | largo total (X) | 83 | 83 | 0 % |
| vspa18-m52m | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| vspa18-m52m | H1 | altura del cuerpo | 29 | 29 | 0 % |
| vspa18-m52m | H2 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| vspa26-p53 | L1 | largo total (X) | 100 | 100 | 0 % |
| vspa26-p53 | B1 | ancho total (Z) | 26.2 | 26.21 | 0.04 % |
| vspa26-p53 | H1 | altura del cuerpo | 38 | 38 | 0 % |
| vspa26-p53 | H2 | tornillos/pasador bajo la cara de montaje | 7 | 7 | 0 % |
| vspa18-p53 | L1 | largo total (X) | 83 | 83 | 0 % |
| vspa18-p53 | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| vspa18-p53 | H1 | altura del cuerpo | 29 | 29 | 0 % |
| vspa18-p53 | H2 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| vspa26-t32 | L1 | largo total (X) | 100 | 100 | 0 % |
| vspa26-t32 | B1 | ancho total (Z) | 26.2 | 26.21 | 0.04 % |
| vspa26-t32 | H1 | altura del cuerpo | 38 | 38 | 0 % |
| vspa26-t32 | H2 | tornillos/pasador bajo la cara de montaje | 7 | 7 | 0 % |
| vspa18-t32 | L1 | largo total (X) | 83 | 83 | 0 % |
| vspa18-t32 | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| vspa18-t32 | H1 | altura del cuerpo | 29 | 29 | 0 % |
| vspa18-t32 | H2 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| servo26-p1-b52 | L1 | largo total (X) | 126.2 | 126.2 | 0 % |
| servo26-p1-b52 | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| servo26-p1-b52 | H5 | altura del cuerpo | 39.3 | 39.3 | 0 % |
| servo26-p1-b52 | H6 | tornillos/pasador bajo la cara de montaje | 7 | 7 | 0 % |
| servo18-p1-b52 | L1 | largo total (X) | 107.8 | 107.8 | 0 % |
| servo18-p1-b52 | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| servo18-p1-b52 | H5 | altura del cuerpo | 30.3 | 30.3 | 0 % |
| servo18-p1-b52 | H6 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| servo26-formac-b52 | L1 | largo total (X) | 126.2 | 126.2 | 0 % |
| servo26-formac-b52 | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| servo26-formac-b52 | H5 | altura del cuerpo | 39.3 | 39.3 | 0 % |
| servo26-formac-b52 | H2 | altura del conector de la servopilotada | 71.2 | 71.2 | 0 % |
| servo26-formac-b52 | H3 | altura de la servopilotada | 62.6 | 62.6 | 0 % |
| servo26-formac-b52 | H6 | tornillos/pasador bajo la cara de montaje | 7 | 7 | 0 % |
| central26-m8-b52 | L1 | largo total (X) | 112.5 | 112.5 | 0 % |
| central26-m8-b52 | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| central26-m8-b52 | H1 | altura sobre la cara de montaje (conector) | 63.3 | 63.3 | 0 % |
| central26-m8-b52 | H2 | altura de las tapas de bobina | 59.2 | 59.2 | 0 % |
| central26-m8-b52 | H3 | altura del cuerpo | 56.6 | 56.6 | 0 % |
| central26-m8-b52 | H4 | tornillos/pasador bajo la cara de montaje | 6 | 6 | 0 % |
| central26-m12-b52 | L1 | largo total (X) | 112.5 | 112.5 | 0 % |
| central26-m12-b52 | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| central26-m12-b52 | H1 | altura sobre la cara de montaje (conector) | 66.6 | 66.6 | 0 % |
| central26-m12-b52 | H2 | altura de las tapas de bobina | 59.2 | 59.2 | 0 % |
| central26-m12-b52 | H3 | altura del cuerpo | 56.6 | 56.6 | 0 % |
| central26-m12-b52 | H4 | tornillos/pasador bajo la cara de montaje | 6 | 6 | 0 % |
| servo18-formac-b52 | L1 | largo total (X) | 107.8 | 107.8 | 0 % |
| servo18-formac-b52 | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| servo18-formac-b52 | H5 | altura del cuerpo | 30.3 | 30.3 | 0 % |
| servo18-formac-b52 | H2 | altura del conector de la servopilotada | 62.2 | 62.2 | 0 % |
| servo18-formac-b52 | H3 | altura de la servopilotada | 53.6 | 53.6 | 0 % |
| servo18-formac-b52 | H6 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| central18-m8-b52 | L1 | largo total (X) | 107.8 | 107.8 | 0 % |
| central18-m8-b52 | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| central18-m8-b52 | H1 | altura sobre la cara de montaje (conector) | 54.4 | 54.4 | 0 % |
| central18-m8-b52 | H2 | altura de las tapas de bobina | 49.8 | 49.8 | 0 % |
| central18-m8-b52 | H3 | altura del cuerpo | 47.6 | 47.6 | 0 % |
| central18-m8-b52 | H4 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| central18-m12-b52 | L1 | largo total (X) | 107.8 | 107.8 | 0 % |
| central18-m12-b52 | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| central18-m12-b52 | H1 | altura sobre la cara de montaje (conector) | 58.2 | 58.2 | 0 % |
| central18-m12-b52 | H2 | altura de las tapas de bobina | 49.8 | 49.8 | 0 % |
| central18-m12-b52 | H3 | altura del cuerpo | 47.6 | 47.6 | 0 % |
| central18-m12-b52 | H4 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| servo26-p1-m52a | L1 | largo total (X) | 113.1 | 113.1 | 0 % |
| servo26-p1-m52a | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| servo26-p1-m52a | H5 | altura del cuerpo | 39.3 | 39.3 | 0 % |
| servo26-p1-m52a | H6 | tornillos/pasador bajo la cara de montaje | 7 | 7 | 0 % |
| servo18-p1-m52a | L1 | largo total (X) | 95.4 | 95.4 | 0 % |
| servo18-p1-m52a | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| servo18-p1-m52a | H5 | altura del cuerpo | 30.3 | 30.3 | 0 % |
| servo18-p1-m52a | H6 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| servo26-formac-m52a | L1 | largo total (X) | 113.1 | 113.1 | 0 % |
| servo26-formac-m52a | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| servo26-formac-m52a | H5 | altura del cuerpo | 39.3 | 39.3 | 0 % |
| servo26-formac-m52a | H2 | altura del conector de la servopilotada | 71.2 | 71.2 | 0 % |
| servo26-formac-m52a | H3 | altura de la servopilotada | 62.6 | 62.6 | 0 % |
| servo26-formac-m52a | H6 | tornillos/pasador bajo la cara de montaje | 7 | 7 | 0 % |
| central26-m8-m52a | L1 | largo total (X) | 112.5 | 112.5 | 0 % |
| central26-m8-m52a | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| central26-m8-m52a | H1 | altura sobre la cara de montaje (conector) | 63.3 | 63.3 | 0 % |
| central26-m8-m52a | H2 | altura de las tapas de bobina | 59.2 | 59.2 | 0 % |
| central26-m8-m52a | H3 | altura del cuerpo | 56.6 | 56.6 | 0 % |
| central26-m8-m52a | H4 | tornillos/pasador bajo la cara de montaje | 6 | 6 | 0 % |
| central26-m12-m52a | L1 | largo total (X) | 112.5 | 112.5 | 0 % |
| central26-m12-m52a | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| central26-m12-m52a | H1 | altura sobre la cara de montaje (conector) | 66.6 | 66.6 | 0 % |
| central26-m12-m52a | H2 | altura de las tapas de bobina | 59.2 | 59.2 | 0 % |
| central26-m12-m52a | H3 | altura del cuerpo | 56.6 | 56.6 | 0 % |
| central26-m12-m52a | H4 | tornillos/pasador bajo la cara de montaje | 6 | 6 | 0 % |
| servo18-formac-m52a | L1 | largo total (X) | 95.4 | 95.4 | 0 % |
| servo18-formac-m52a | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| servo18-formac-m52a | H5 | altura del cuerpo | 30.3 | 30.3 | 0 % |
| servo18-formac-m52a | H2 | altura del conector de la servopilotada | 62.2 | 62.2 | 0 % |
| servo18-formac-m52a | H3 | altura de la servopilotada | 53.6 | 53.6 | 0 % |
| servo18-formac-m52a | H6 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| central18-m8-m52a | L1 | largo total (X) | 107.8 | 107.8 | 0 % |
| central18-m8-m52a | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| central18-m8-m52a | H1 | altura sobre la cara de montaje (conector) | 54.4 | 54.4 | 0 % |
| central18-m8-m52a | H2 | altura de las tapas de bobina | 49.8 | 49.8 | 0 % |
| central18-m8-m52a | H3 | altura del cuerpo | 47.6 | 47.6 | 0 % |
| central18-m8-m52a | H4 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| central18-m12-m52a | L1 | largo total (X) | 107.8 | 107.8 | 0 % |
| central18-m12-m52a | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| central18-m12-m52a | H1 | altura sobre la cara de montaje (conector) | 58.2 | 58.2 | 0 % |
| central18-m12-m52a | H2 | altura de las tapas de bobina | 49.8 | 49.8 | 0 % |
| central18-m12-m52a | H3 | altura del cuerpo | 47.6 | 47.6 | 0 % |
| central18-m12-m52a | H4 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| servo26-p1-m52m | L1 | largo total (X) | 113.1 | 113.1 | 0 % |
| servo26-p1-m52m | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| servo26-p1-m52m | H5 | altura del cuerpo | 39.3 | 39.3 | 0 % |
| servo26-p1-m52m | H6 | tornillos/pasador bajo la cara de montaje | 7 | 7 | 0 % |
| servo18-p1-m52m | L1 | largo total (X) | 95.4 | 95.4 | 0 % |
| servo18-p1-m52m | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| servo18-p1-m52m | H5 | altura del cuerpo | 30.3 | 30.3 | 0 % |
| servo18-p1-m52m | H6 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| servo26-formac-m52m | L1 | largo total (X) | 113.1 | 113.1 | 0 % |
| servo26-formac-m52m | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| servo26-formac-m52m | H5 | altura del cuerpo | 39.3 | 39.3 | 0 % |
| servo26-formac-m52m | H2 | altura del conector de la servopilotada | 71.2 | 71.2 | 0 % |
| servo26-formac-m52m | H3 | altura de la servopilotada | 62.6 | 62.6 | 0 % |
| servo26-formac-m52m | H6 | tornillos/pasador bajo la cara de montaje | 7 | 7 | 0 % |
| central26-m8-m52m | L1 | largo total (X) | 112.5 | 112.5 | 0 % |
| central26-m8-m52m | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| central26-m8-m52m | H1 | altura sobre la cara de montaje (conector) | 63.3 | 63.3 | 0 % |
| central26-m8-m52m | H2 | altura de las tapas de bobina | 59.2 | 59.2 | 0 % |
| central26-m8-m52m | H3 | altura del cuerpo | 56.6 | 56.6 | 0 % |
| central26-m8-m52m | H4 | tornillos/pasador bajo la cara de montaje | 6 | 6 | 0 % |
| central26-m12-m52m | L1 | largo total (X) | 112.5 | 112.5 | 0 % |
| central26-m12-m52m | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| central26-m12-m52m | H1 | altura sobre la cara de montaje (conector) | 66.6 | 66.6 | 0 % |
| central26-m12-m52m | H2 | altura de las tapas de bobina | 59.2 | 59.2 | 0 % |
| central26-m12-m52m | H3 | altura del cuerpo | 56.6 | 56.6 | 0 % |
| central26-m12-m52m | H4 | tornillos/pasador bajo la cara de montaje | 6 | 6 | 0 % |
| servo18-formac-m52m | L1 | largo total (X) | 95.4 | 95.4 | 0 % |
| servo18-formac-m52m | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| servo18-formac-m52m | H5 | altura del cuerpo | 30.3 | 30.3 | 0 % |
| servo18-formac-m52m | H2 | altura del conector de la servopilotada | 62.2 | 62.2 | 0 % |
| servo18-formac-m52m | H3 | altura de la servopilotada | 53.6 | 53.6 | 0 % |
| servo18-formac-m52m | H6 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| central18-m8-m52m | L1 | largo total (X) | 107.8 | 107.8 | 0 % |
| central18-m8-m52m | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| central18-m8-m52m | H1 | altura sobre la cara de montaje (conector) | 54.4 | 54.4 | 0 % |
| central18-m8-m52m | H2 | altura de las tapas de bobina | 49.8 | 49.8 | 0 % |
| central18-m8-m52m | H3 | altura del cuerpo | 47.6 | 47.6 | 0 % |
| central18-m8-m52m | H4 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| central18-m12-m52m | L1 | largo total (X) | 107.8 | 107.8 | 0 % |
| central18-m12-m52m | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| central18-m12-m52m | H1 | altura sobre la cara de montaje (conector) | 58.2 | 58.2 | 0 % |
| central18-m12-m52m | H2 | altura de las tapas de bobina | 49.8 | 49.8 | 0 % |
| central18-m12-m52m | H3 | altura del cuerpo | 47.6 | 47.6 | 0 % |
| central18-m12-m52m | H4 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| deteccion26-m52m | L1 | largo total (X) | 113.1 | 113.1 | 0 % |
| deteccion26-m52m | B1 | ancho total (Z) | 26.2 | 26.21 | 0.04 % |
| deteccion26-m52m | H5 | altura del cuerpo | 39.3 | 39.3 | 0 % |
| deteccion26-m52m | H6 | tornillos/pasador bajo la cara de montaje | 7 | 7 | 0 % |
| servo26-p1-p53 | L1 | largo total (X) | 126.2 | 126.2 | 0 % |
| servo26-p1-p53 | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| servo26-p1-p53 | H5 | altura del cuerpo | 39.3 | 39.3 | 0 % |
| servo26-p1-p53 | H6 | tornillos/pasador bajo la cara de montaje | 7 | 7 | 0 % |
| servo18-p1-p53 | L1 | largo total (X) | 107.8 | 107.8 | 0 % |
| servo18-p1-p53 | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| servo18-p1-p53 | H5 | altura del cuerpo | 30.3 | 30.3 | 0 % |
| servo18-p1-p53 | H6 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| servo26-formac-p53 | L1 | largo total (X) | 126.2 | 126.2 | 0 % |
| servo26-formac-p53 | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| servo26-formac-p53 | H5 | altura del cuerpo | 39.3 | 39.3 | 0 % |
| servo26-formac-p53 | H2 | altura del conector de la servopilotada | 71.2 | 71.2 | 0 % |
| servo26-formac-p53 | H3 | altura de la servopilotada | 62.6 | 62.6 | 0 % |
| servo26-formac-p53 | H6 | tornillos/pasador bajo la cara de montaje | 7 | 7 | 0 % |
| central26-m8-p53 | L1 | largo total (X) | 112.5 | 112.5 | 0 % |
| central26-m8-p53 | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| central26-m8-p53 | H1 | altura sobre la cara de montaje (conector) | 63.3 | 63.3 | 0 % |
| central26-m8-p53 | H2 | altura de las tapas de bobina | 59.2 | 59.2 | 0 % |
| central26-m8-p53 | H3 | altura del cuerpo | 56.6 | 56.6 | 0 % |
| central26-m8-p53 | H4 | tornillos/pasador bajo la cara de montaje | 6 | 6 | 0 % |
| central26-m12-p53 | L1 | largo total (X) | 112.5 | 112.5 | 0 % |
| central26-m12-p53 | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| central26-m12-p53 | H1 | altura sobre la cara de montaje (conector) | 66.6 | 66.6 | 0 % |
| central26-m12-p53 | H2 | altura de las tapas de bobina | 59.2 | 59.2 | 0 % |
| central26-m12-p53 | H3 | altura del cuerpo | 56.6 | 56.6 | 0 % |
| central26-m12-p53 | H4 | tornillos/pasador bajo la cara de montaje | 6 | 6 | 0 % |
| servo18-formac-p53 | L1 | largo total (X) | 107.8 | 107.8 | 0 % |
| servo18-formac-p53 | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| servo18-formac-p53 | H5 | altura del cuerpo | 30.3 | 30.3 | 0 % |
| servo18-formac-p53 | H2 | altura del conector de la servopilotada | 62.2 | 62.2 | 0 % |
| servo18-formac-p53 | H3 | altura de la servopilotada | 53.6 | 53.6 | 0 % |
| servo18-formac-p53 | H6 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| central18-m8-p53 | L1 | largo total (X) | 107.8 | 107.8 | 0 % |
| central18-m8-p53 | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| central18-m8-p53 | H1 | altura sobre la cara de montaje (conector) | 54.4 | 54.4 | 0 % |
| central18-m8-p53 | H2 | altura de las tapas de bobina | 49.8 | 49.8 | 0 % |
| central18-m8-p53 | H3 | altura del cuerpo | 47.6 | 47.6 | 0 % |
| central18-m8-p53 | H4 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| central18-m12-p53 | L1 | largo total (X) | 107.8 | 107.8 | 0 % |
| central18-m12-p53 | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| central18-m12-p53 | H1 | altura sobre la cara de montaje (conector) | 58.2 | 58.2 | 0 % |
| central18-m12-p53 | H2 | altura de las tapas de bobina | 49.8 | 49.8 | 0 % |
| central18-m12-p53 | H3 | altura del cuerpo | 47.6 | 47.6 | 0 % |
| central18-m12-p53 | H4 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| servo26-p1-t32 | L1 | largo total (X) | 126.2 | 126.2 | 0 % |
| servo26-p1-t32 | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| servo26-p1-t32 | H5 | altura del cuerpo | 39.3 | 39.3 | 0 % |
| servo26-p1-t32 | H6 | tornillos/pasador bajo la cara de montaje | 7 | 7 | 0 % |
| servo18-p1-t32 | L1 | largo total (X) | 107.8 | 107.8 | 0 % |
| servo18-p1-t32 | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| servo18-p1-t32 | H5 | altura del cuerpo | 30.3 | 30.3 | 0 % |
| servo18-p1-t32 | H6 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| servo26-formac-t32 | L1 | largo total (X) | 126.2 | 126.2 | 0 % |
| servo26-formac-t32 | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| servo26-formac-t32 | H5 | altura del cuerpo | 39.3 | 39.3 | 0 % |
| servo26-formac-t32 | H2 | altura del conector de la servopilotada | 71.2 | 71.2 | 0 % |
| servo26-formac-t32 | H3 | altura de la servopilotada | 62.6 | 62.6 | 0 % |
| servo26-formac-t32 | H6 | tornillos/pasador bajo la cara de montaje | 7 | 7 | 0 % |
| central26-m8-t32 | L1 | largo total (X) | 112.5 | 112.5 | 0 % |
| central26-m8-t32 | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| central26-m8-t32 | H1 | altura sobre la cara de montaje (conector) | 63.3 | 63.3 | 0 % |
| central26-m8-t32 | H2 | altura de las tapas de bobina | 59.2 | 59.2 | 0 % |
| central26-m8-t32 | H3 | altura del cuerpo | 56.6 | 56.6 | 0 % |
| central26-m8-t32 | H4 | tornillos/pasador bajo la cara de montaje | 6 | 6 | 0 % |
| central26-m12-t32 | L1 | largo total (X) | 112.5 | 112.5 | 0 % |
| central26-m12-t32 | B1 | ancho total (Z) | 26.3 | 26.31 | 0.04 % |
| central26-m12-t32 | H1 | altura sobre la cara de montaje (conector) | 66.6 | 66.6 | 0 % |
| central26-m12-t32 | H2 | altura de las tapas de bobina | 59.2 | 59.2 | 0 % |
| central26-m12-t32 | H3 | altura del cuerpo | 56.6 | 56.6 | 0 % |
| central26-m12-t32 | H4 | tornillos/pasador bajo la cara de montaje | 6 | 6 | 0 % |
| servo18-formac-t32 | L1 | largo total (X) | 107.8 | 107.8 | 0 % |
| servo18-formac-t32 | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| servo18-formac-t32 | H5 | altura del cuerpo | 30.3 | 30.3 | 0 % |
| servo18-formac-t32 | H2 | altura del conector de la servopilotada | 62.2 | 62.2 | 0 % |
| servo18-formac-t32 | H3 | altura de la servopilotada | 53.6 | 53.6 | 0 % |
| servo18-formac-t32 | H6 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| central18-m8-t32 | L1 | largo total (X) | 107.8 | 107.8 | 0 % |
| central18-m8-t32 | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| central18-m8-t32 | H1 | altura sobre la cara de montaje (conector) | 54.4 | 54.4 | 0 % |
| central18-m8-t32 | H2 | altura de las tapas de bobina | 49.8 | 49.8 | 0 % |
| central18-m8-t32 | H3 | altura del cuerpo | 47.6 | 47.6 | 0 % |
| central18-m8-t32 | H4 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| central18-m12-t32 | L1 | largo total (X) | 107.8 | 107.8 | 0 % |
| central18-m12-t32 | B1 | ancho total (Z) | 18 | 18.01 | 0.06 % |
| central18-m12-t32 | H1 | altura sobre la cara de montaje (conector) | 58.2 | 58.2 | 0 % |
| central18-m12-t32 | H2 | altura de las tapas de bobina | 49.8 | 49.8 | 0 % |
| central18-m12-t32 | H3 | altura del cuerpo | 47.6 | 47.6 | 0 % |
| central18-m12-t32 | H4 | tornillos/pasador bajo la cara de montaje | 5.4 | 5.4 | 0 % |
| formab26-b52 | L1 | largo total (X) | 176.1 | 176.1 | 0 % |
| formab26-b52 | B1 | ancho total (Z) | 26.1 | 26.11 | 0.04 % |
| formab26-b52 | H1 | altura del cuerpo | 37 | 37 | 0 % |
| formab26-b52 | H4 | altura con el zócalo forma B | 47.7 | 47.9 | 0.42 % |
| formab26-b52 | H6 | tornillos/pasador bajo la cara de montaje | 6.7 | 6.7 | 0 % |
| formab26-m52a | L1 | largo total (X) | 127.7 | 127.7 | 0 % |
| formab26-m52a | B1 | ancho total (Z) | 26.2 | 26.21 | 0.04 % |
| formab26-m52a | H1 | altura del cuerpo | 37 | 37 | 0 % |
| formab26-m52a | H4 | altura con el zócalo forma B | 47.7 | 47.9 | 0.42 % |
| formab26-m52a | H6 | tornillos/pasador bajo la cara de montaje | 6.7 | 6.7 | 0 % |
| formab26-m52m | L1 | largo total (X) | 127.7 | 127.7 | 0 % |
| formab26-m52m | B1 | ancho total (Z) | 26.2 | 26.21 | 0.04 % |
| formab26-m52m | H1 | altura del cuerpo | 37 | 37 | 0 % |
| formab26-m52m | H4 | altura con el zócalo forma B | 47.7 | 47.9 | 0.42 % |
| formab26-m52m | H6 | tornillos/pasador bajo la cara de montaje | 6.7 | 6.7 | 0 % |
| formab26-p53 | L1 | largo total (X) | 176.1 | 176.1 | 0 % |
| formab26-p53 | B1 | ancho total (Z) | 26.1 | 26.11 | 0.04 % |
| formab26-p53 | H1 | altura del cuerpo | 37 | 37 | 0 % |
| formab26-p53 | H4 | altura con el zócalo forma B | 47.7 | 47.9 | 0.42 % |
| formab26-p53 | H6 | tornillos/pasador bajo la cara de montaje | 6.7 | 6.7 | 0 % |

</details>

## Evidencias

| Vista | Archivo |
|---|---|
| central18-m12-b52 (VSVA-B-B52-H-A2-1R5L, art. 546769) | [evidencias/modelos/central18-m12-b52.png](evidencias/modelos/central18-m12-b52.png) |
| central26-m12-t32 (VSVA-B-T32C-AH-A1-1R5L, art. 534552) | [evidencias/modelos/central26-m12-t32.png](evidencias/modelos/central26-m12-t32.png) |
| central18-m12-t32 (VSVA-B-T32C-AH-A2-1R5L, art. 546764) | [evidencias/modelos/central18-m12-t32.png](evidencias/modelos/central18-m12-t32.png) |
| vscs-formac (VSCS-B-M32-MD-WA-1AC1, art. 571063) | [evidencias/modelos/vscs-formac.png](evidencias/modelos/vscs-formac.png) |
| vscs-m12 (VSCS-B-M32-MD-WA-1R3, art. 573215) | [evidencias/modelos/vscs-m12.png](evidencias/modelos/vscs-m12.png) |
| vspa26-b52 (VSPA-B-B52-A1, art. 546714) | [evidencias/modelos/vspa26-b52.png](evidencias/modelos/vspa26-b52.png) |
| vspa18-b52 (VSPA-B-B52-A2, art. 546724) | [evidencias/modelos/vspa18-b52.png](evidencias/modelos/vspa18-b52.png) |
| vspa26-m52a (VSPA-B-M52-A-A1, art. 546716) | [evidencias/modelos/vspa26-m52a.png](evidencias/modelos/vspa26-m52a.png) |
| vspa18-m52a (VSPA-B-M52-A-A2, art. 546726) | [evidencias/modelos/vspa18-m52a.png](evidencias/modelos/vspa18-m52a.png) |
| vspa26-m52m (VSPA-B-M52-M-A1, art. 546717) | [evidencias/modelos/vspa26-m52m.png](evidencias/modelos/vspa26-m52m.png) |
| vspa18-m52m (VSPA-B-M52-M-A2, art. 546727) | [evidencias/modelos/vspa18-m52m.png](evidencias/modelos/vspa18-m52m.png) |
| vspa26-p53 (VSPA-B-P53C-A1, art. 546720) | [evidencias/modelos/vspa26-p53.png](evidencias/modelos/vspa26-p53.png) |
| vspa18-p53 (VSPA-B-P53C-A2, art. 546730) | [evidencias/modelos/vspa18-p53.png](evidencias/modelos/vspa18-p53.png) |
| vspa26-t32 (VSPA-B-T32C-A1, art. 546711) | [evidencias/modelos/vspa26-t32.png](evidencias/modelos/vspa26-t32.png) |
| vspa18-t32 (VSPA-B-T32C-A2, art. 546721) | [evidencias/modelos/vspa18-t32.png](evidencias/modelos/vspa18-t32.png) |
| servo26-p1-b52 (VSVA-B-B52-A1-P1, art. 546735) | [evidencias/modelos/servo26-p1-b52.png](evidencias/modelos/servo26-p1-b52.png) |
| servo18-p1-b52 (VSVA-B-B52-A2-P1, art. 546736) | [evidencias/modelos/servo18-p1-b52.png](evidencias/modelos/servo18-p1-b52.png) |
| servo26-formac-b52 (VSVA-B-B52-H-A1-1AC1, art. 547094) | [evidencias/modelos/servo26-formac-b52.png](evidencias/modelos/servo26-formac-b52.png) |
| central26-m8-b52 (VSVA-B-B52-H-A1-1R2L, art. 534537) | [evidencias/modelos/central26-m8-b52.png](evidencias/modelos/central26-m8-b52.png) |
| central26-m12-b52 (VSVA-B-B52-H-A1-1R5L, art. 534557) | [evidencias/modelos/central26-m12-b52.png](evidencias/modelos/central26-m12-b52.png) |
| servo18-formac-b52 (VSVA-B-B52-H-A2-1AC1, art. 547095) | [evidencias/modelos/servo18-formac-b52.png](evidencias/modelos/servo18-formac-b52.png) |
| central18-m8-b52 (VSVA-B-B52-H-A2-1R2L, art. 534776) | [evidencias/modelos/central18-m8-b52.png](evidencias/modelos/central18-m8-b52.png) |
| servo26-p1-m52a (VSVA-B-M52-A-A1-P1, art. 546739) | [evidencias/modelos/servo26-p1-m52a.png](evidencias/modelos/servo26-p1-m52a.png) |
| servo18-p1-m52a (VSVA-B-M52-A-A2-P1, art. 546740) | [evidencias/modelos/servo18-p1-m52a.png](evidencias/modelos/servo18-p1-m52a.png) |
| servo26-formac-m52a (VSVA-B-M52-AH-A1-1AC1, art. 547098) | [evidencias/modelos/servo26-formac-m52a.png](evidencias/modelos/servo26-formac-m52a.png) |
| central26-m8-m52a (VSVA-B-M52-AH-A1-1R2L, art. 534535) | [evidencias/modelos/central26-m8-m52a.png](evidencias/modelos/central26-m8-m52a.png) |
| central26-m12-m52a (VSVA-B-M52-AH-A1-1R5L, art. 534555) | [evidencias/modelos/central26-m12-m52a.png](evidencias/modelos/central26-m12-m52a.png) |
| servo18-formac-m52a (VSVA-B-M52-AH-A2-1AC1, art. 547099) | [evidencias/modelos/servo18-formac-m52a.png](evidencias/modelos/servo18-formac-m52a.png) |
| central18-m8-m52a (VSVA-B-M52-AH-A2-1R2L, art. 534774) | [evidencias/modelos/central18-m8-m52a.png](evidencias/modelos/central18-m8-m52a.png) |
| central18-m12-m52a (VSVA-B-M52-AH-A2-1R5L, art. 546767) | [evidencias/modelos/central18-m12-m52a.png](evidencias/modelos/central18-m12-m52a.png) |
| servo26-p1-m52m (VSVA-B-M52-M-A1-P1, art. 546741) | [evidencias/modelos/servo26-p1-m52m.png](evidencias/modelos/servo26-p1-m52m.png) |
| servo18-p1-m52m (VSVA-B-M52-M-A2-P1, art. 546742) | [evidencias/modelos/servo18-p1-m52m.png](evidencias/modelos/servo18-p1-m52m.png) |
| servo26-formac-m52m (VSVA-B-M52-MH-A1-1AC1, art. 547100) | [evidencias/modelos/servo26-formac-m52m.png](evidencias/modelos/servo26-formac-m52m.png) |
| central26-m8-m52m (VSVA-B-M52-MH-A1-1R2L, art. 534536) | [evidencias/modelos/central26-m8-m52m.png](evidencias/modelos/central26-m8-m52m.png) |
| central26-m12-m52m (VSVA-B-M52-MH-A1-1R5L, art. 534556) | [evidencias/modelos/central26-m12-m52m.png](evidencias/modelos/central26-m12-m52m.png) |
| servo18-formac-m52m (VSVA-B-M52-MH-A2-1AC1, art. 547101) | [evidencias/modelos/servo18-formac-m52m.png](evidencias/modelos/servo18-formac-m52m.png) |
| central18-m8-m52m (VSVA-B-M52-MH-A2-1R2L, art. 534775) | [evidencias/modelos/central18-m8-m52m.png](evidencias/modelos/central18-m8-m52m.png) |
| central18-m12-m52m (VSVA-B-M52-MH-A2-1R5L, art. 546768) | [evidencias/modelos/central18-m12-m52m.png](evidencias/modelos/central18-m12-m52m.png) |
| deteccion26-m52m (VSVA-B-M52-MZ-A1-1C1-ANC, art. 560744) | [evidencias/modelos/deteccion26-m52m.png](evidencias/modelos/deteccion26-m52m.png) |
| servo26-p1-p53 (VSVA-B-P53C-A1-P1, art. 546747) | [evidencias/modelos/servo26-p1-p53.png](evidencias/modelos/servo26-p1-p53.png) |
| servo18-p1-p53 (VSVA-B-P53C-A2-P1, art. 546748) | [evidencias/modelos/servo18-p1-p53.png](evidencias/modelos/servo18-p1-p53.png) |
| servo26-formac-p53 (VSVA-B-P53C-H-A1-1AC1, art. 547106) | [evidencias/modelos/servo26-formac-p53.png](evidencias/modelos/servo26-formac-p53.png) |
| central26-m8-p53 (VSVA-B-P53C-H-A1-1R2L, art. 534539) | [evidencias/modelos/central26-m8-p53.png](evidencias/modelos/central26-m8-p53.png) |
| central26-m12-p53 (VSVA-B-P53C-H-A1-1R5L, art. 534559) | [evidencias/modelos/central26-m12-p53.png](evidencias/modelos/central26-m12-p53.png) |
| servo18-formac-p53 (VSVA-B-P53C-H-A2-1AC1, art. 547107) | [evidencias/modelos/servo18-formac-p53.png](evidencias/modelos/servo18-formac-p53.png) |
| central18-m8-p53 (VSVA-B-P53C-H-A2-1R2L, art. 534778) | [evidencias/modelos/central18-m8-p53.png](evidencias/modelos/central18-m8-p53.png) |
| central18-m12-p53 (VSVA-B-P53C-H-A2-1R5L, art. 546771) | [evidencias/modelos/central18-m12-p53.png](evidencias/modelos/central18-m12-p53.png) |
| servo26-p1-t32 (VSVA-B-T32C-A-A1-P1, art. 546731) | [evidencias/modelos/servo26-p1-t32.png](evidencias/modelos/servo26-p1-t32.png) |
| servo18-p1-t32 (VSVA-B-T32C-A-A2-P1, art. 546732) | [evidencias/modelos/servo18-p1-t32.png](evidencias/modelos/servo18-p1-t32.png) |
| servo26-formac-t32 (VSVA-B-T32C-AH-A1-1AC1, art. 547088) | [evidencias/modelos/servo26-formac-t32.png](evidencias/modelos/servo26-formac-t32.png) |
| central26-m8-t32 (VSVA-B-T32C-AH-A1-1R2L, art. 534532) | [evidencias/modelos/central26-m8-t32.png](evidencias/modelos/central26-m8-t32.png) |
| servo18-formac-t32 (VSVA-B-T32C-AH-A2-1AC1, art. 547089) | [evidencias/modelos/servo18-formac-t32.png](evidencias/modelos/servo18-formac-t32.png) |
| central18-m8-t32 (VSVA-B-T32C-AH-A2-1R2L, art. 534771) | [evidencias/modelos/central18-m8-t32.png](evidencias/modelos/central18-m8-t32.png) |
| formab26-b52 (VSVA-BK-B52-D-A1-1B2, art. 8150871) | [evidencias/modelos/formab26-b52.png](evidencias/modelos/formab26-b52.png) |
| formab26-m52a (VSVA-BK-M52-AD-A1-1B2, art. 8150870) | [evidencias/modelos/formab26-m52a.png](evidencias/modelos/formab26-m52a.png) |
| formab26-m52m (VSVA-BK-M52-MD-A1-1B2, art. 8150869) | [evidencias/modelos/formab26-m52m.png](evidencias/modelos/formab26-m52m.png) |
| formab26-p53 (VSVA-BK-P53E-D-A1-1B2, art. 8150872) | [evidencias/modelos/formab26-p53.png](evidencias/modelos/formab26-p53.png) |
| estacion_546769_corte_bobina14 | [evidencias/estacion_546769_corte_bobina14.png](evidencias/estacion_546769_corte_bobina14.png) |
| estacion_546764_corte_bobina14 | [evidencias/estacion_546764_corte_bobina14.png](evidencias/estacion_546764_corte_bobina14.png) |
| estacion_534552_explosion | [evidencias/estacion_534552_explosion.png](evidencias/estacion_534552_explosion.png) |
| VR con mandos (emulador, ojo izquierdo/derecho) | [evidencias/xr_vr_mandos_quiz.png](evidencias/xr_vr_mandos_quiz.png) |
| VR con seguimiento de manos (emulador) | [evidencias/xr_vr_manos.png](evidencias/xr_vr_manos.png) |
| MR passthrough (emulador) | [evidencias/xr_mr_passthrough.png](evidencias/xr_mr_passthrough.png) |
