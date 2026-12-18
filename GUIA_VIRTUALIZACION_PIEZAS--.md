# Guía estándar: virtualizar piezas y conjuntos mecánicos a partir de planos 2D

**Referencia de calidad:** `web_visor_cilindro_dsbc` (MEC42 — Diseño de automatismos de PLC, IUB). Es el ejemplo resuelto de esta guía; los nombres de archivo, funciones y valores citados salen de él.

**Alcance:** cualquier pieza o conjunto del que se tenga un catálogo, una hoja técnica o un plano en PDF o imagen, pero no un modelo CAD. Por ejemplo:

| Familia | Ejemplos |
| --- | --- |
| Actuadores | cilindros neumáticos e hidráulicos, pinzas, mesas lineales, actuadores giratorios |
| Válvulas y fluídica | electroválvulas, válvulas de bola, reguladores, racores, unidades FRL |
| Transmisión | reductores, rodamientos, acoples, poleas, piñones, husillos |
| Máquinas eléctricas | motores, bombas, ventiladores, transformadores pequeños |
| Instrumentación | sensores inductivos, transmisores de presión, termopozos, caudalímetros |
| Estructurales y de sujeción | bridas, soportes, perfiles, tornillería especial |

**Objetivo:** que cada visor nuevo tenga la misma precisión, la misma arquitectura, las mismas funciones docentes y las mismas pruebas que el de referencia, sea cual sea la pieza.

---

## 1. Principios que no se negocian

1. **Una sola fuente de datos.** Todo dato del documento (cotas, materiales, valores técnicos, variantes y textos de las fichas) está en `js/components.js`. Ningún otro archivo escribe a mano un número del catálogo.
2. **Trazabilidad.** Cada componente indica la página de la que sale y su origen:
   - `'documento'`: el componente figura con nombre en el documento;
   - `'seccion'`: se ve dibujado en un corte o una vista, pero el documento no lo nombra;
   - `'norma'`: la forma o la medida sale de una norma citada (ISO, DIN, ANSI), no del catálogo.

   Lo que no esté declarado se rotula como *«No especificado en el documento»*. No se inventa nada.
3. **Geometría paramétrica en milímetros.** Las piezas se generan por código a partir de perfiles y de las cotas de `COTAS`, nunca a partir de mallas importadas ni de escalas arbitrarias.
4. **Sólidos reales.** Agujeros, cavidades, alojamientos y roscas se obtienen con operaciones booleanas (three-bvh-csg). Así el corte muestra material macizo con rayado, como en un plano.
5. **Criterio de ingeniería separado del dato.** «Qué hace», «cómo interactúa», «si falla» y el orden de montaje son criterio propio, y la interfaz lo dice expresamente.
6. **Verificable.** Las cotas principales se comprueban contra el documento en pruebas automáticas. Si una prueba falla, el modelo no se publica.

---

## 2. Clasificar la pieza antes de empezar

La clasificación decide el sistema de ejes, las herramientas de geometría, el tipo de vista explotada y qué se anima.

**2.1 Por el tipo de geometría dominante**

| Tipo | Cómo se reconoce | Primitiva principal | Ejemplos |
| --- | --- | --- | --- |
| **Revolución** | casi todo es concéntrico a un eje | `revolucion(perfil)` | ejes, rodamientos, casquillos, juntas, vástagos, poleas |
| **Prismática** | un contorno constante a lo largo de un espesor | `extruir(contorno)` | tapas cuadradas, perfiles, bridas, carcasas mecanizadas, placas |
| **Mecanizada en bloque** | caja con cavidades, taladros y caras planas | `caja` + `resta` de taladros | cuerpos de válvula, bloques hidráulicos, soportes |
| **Helicoidal** | hélices | `resorte` / barrido sobre una curva | resortes, sinfines, roscas visibles |
| **De dientes** | patrón angular repetido | perfil de diente extruido + `patronPolar` | engranajes, estrías, ventiladores |
| **Chapa** | espesor uniforme y pliegues | extrusión del desarrollo + pliegues | cubiertas, guardas, soportes doblados |
| **Flexible o de recorrido** | sigue un camino | `TubeGeometry` sobre una curva | cables, mangueras, correas |

Un conjunto suele mezclar varios tipos. Se clasifica **cada componente**, no solo el conjunto.

**2.2 Por la disposición del conjunto** (decide el despiece)

| Disposición | Ejemplo | Despiece |
| --- | --- | --- |
| **Axial** | cilindro, motor, reductor coaxial, válvula de bola | las piezas se reparten sobre el eje principal |
| **Radial** | rodamiento, acople de mordazas, plato | las piezas salen hacia fuera del centro |
| **Apilada** | electroválvula con bobina, unidad FRL, sensor con tuerca | las piezas salen en vertical en el orden de la pila |
| **Planar** | placa con componentes, bloque de válvulas | las piezas salen perpendiculares a su cara de montaje |
| **Mixta** | la mayoría de los conjuntos reales | un eje principal más componentes transversales |

**2.3 Por su comportamiento** (decide el modo funcionamiento)

| Comportamiento | Variable de estado | Ejemplo de animación |
| --- | --- | --- |
| Traslación | posición lineal, en mm | carrera de un vástago, apertura de una pinza |
| Rotación | ángulo, en grados | giro de un eje, apertura de una válvula de bola |
| Conmutación | estado discreto | electroválvula energizada o no, sensor activado |
| Flujo | caudal o presión | cámaras con y sin presión, paso abierto o cerrado |
| Estática | ninguna | solo despiece, corte y fichas |

---

## 3. Documentos necesarios

Antes de escribir código se reúne todo lo siguiente y se anota su página:

| Insumo | Para qué se usa | Dónde termina |
| --- | --- | --- |
| Datos técnicos generales | ficha del conjunto | `COTAS`, `VARIANTES`, `DATOS` |
| Valores de comportamiento (fuerzas, pares, caudales, tiempos, consumos) | narración del modo funcionamiento | `DATOS` |
| **Vista en corte o explosionada** con posiciones numeradas y **tabla de materiales** | lista de componentes, materiales y formas interiores | `COMPONENTES` y perfiles de `geometry.js` |
| **Plano acotado** con sus vistas y tabla de dimensiones | cotas exteriores exactas | `COTAS` |
| Hojas de variantes y opciones | configuraciones alternativas | `COTAS.<variante>` y `VARIANTES` |
| Accesorios y montaje | componentes accesorios | `COMPONENTES` con `accesorio: true` |
| Normas citadas | formas que el documento no dibuja (roscas, chavetas, juntas tóricas) | `origen: 'norma'` |

Se elige **un solo tamaño o referencia** del catálogo y se modela solo ese. Si el documento no trae ningún corte, se anota en la auditoría como riesgo alto: el interior será aproximado y la ficha debe decirlo.

---

## 4. Estructura del proyecto

```
web_visor_<pieza>/
├── index.html                 # cabecera, árbol, lienzo, barra de herramientas, modos, ficha
├── package.json               # Vite + Three.js + three-bvh-csg + GSAP + Vitest
├── vite.config.js             # base './', testTimeout 60 s, Three.js en un chunk diferido
├── eslint.config.js · .prettierrc.json
├── css/theme.css              # tokens IUB (claro y oscuro, WCAG AA) + --visor-* y --estado-*
├── css/styles.css
├── js/components.js           # ① DATOS: cotas, componentes, jerarquía, variantes, secuencia
├── js/geometry.js             # ② GEOMETRÍA paramétrica en mm
├── js/explode.js              # ③ DESPIECE: disposición pura y línea de tiempo
├── js/mechanism.js            # ④ MECANISMO: estado y movimiento de cada pieza (si no es estática)
├── js/viewer.js               # ⑤ ESCENA: cámara, materiales, corte, selección
├── js/outline.js              # contorno de la selección en espacio de pantalla
├── js/ui.js · js/main.js      # árbol accesible, ficha, modos guía y funcionamiento
├── scripts/exportar-xr.mjs    # (opcional) GLB cuantizado + JSON para VR
├── tests/geometria.test.js    # cotas contra el documento, mallas cerradas, corte
└── tests/despiece.test.js     # datos completos, árbol, despiece sin solapes
```

En el cilindro de referencia, el mecanismo está dentro de `viewer.js` (`aplicar`, `mover`). En los visores nuevos se separa en `mechanism.js`, para que el visor no tenga que conocer la pieza.

- **Dependencias:** `three`, `three-bvh-csg`, `three-mesh-bvh`, `gsap`, `@fontsource-variable/inter` y `@fontsource/jetbrains-mono`.
- **Dependencias de desarrollo:** `vite`, `vitest`, `eslint`, `prettier` y `meshoptimizer` (este último solo para XR).
- **Versión de Node:** 20.19 o superior.

---

## 5. Flujo de trabajo

### Fase 0 — Auditoría inicial (va en el README)

Lleva estos cinco encabezados: **Componentes reutilizables**, **Componentes a modificar**, **Componentes nuevos**, **Riesgos técnicos** y **Recomendaciones**.

Después se añade una sección **Clasificación** con la tabla del punto 2 rellenada para la pieza. La auditoría cierra con **Procedencia de los datos**: documento, edición y aviso de material docente independiente del fabricante.

Riesgos que siempre se evalúan:
- si el documento trae corte o no;
- si el corte está dibujado a escala;
- qué componentes están dibujados sin nombre;
- cuánto cuestan las booleanas;
- si las variantes cambian la forma de piezas compartidas.

### Fase 1 — Catálogo de datos (`components.js`)

Es un archivo de datos puros, sin Three.js ni DOM. El encabezado indica el documento, la edición y la lista de páginas usadas.

**1.1 `COTAS`.** Todas las letras de la tabla de dimensiones de la referencia elegida, con **el mismo nombre que usa el documento** (A, B, D1, L1, H, SW…). Las cotas propias de cada variante van en subobjetos (`COTAS.<variante>`).

**1.2 `DATOS`.** Valores técnicos y de comportamiento con su unidad: fuerza, par, presión, caudal, velocidad, tensión, corriente, tiempo de respuesta, masa…

**1.3 `VARIANTES`.** Para cada variante: `nombre`, `codigo` de pedido, los datos que cambian y un `resumen` de una frase.

**1.4 `JERARQUIA`.** El árbol de ensamblaje por subconjuntos, en el orden en que se lee el corte o la vista explosionada. Las agrupaciones típicas son: móvil o rotativo, cuerpo o carcasa, tapas, sellado, unidades opcionales, conexiones y accesorios.

**1.5 `COMPONENTES`.** Una entrada por componente con este esquema exacto:

| Campo | Contenido |
| --- | --- |
| `id` | en camelCase; los pares simétricos llevan sufijos (`Del`/`Tras`, `Sup`/`Inf`, `Izq`/`Der`) |
| `pos` | número de posición en el documento, o `null` si no lo tiene |
| `nombre` / `original` | nombre en español / nombre literal del documento (`'—'` si no tiene) |
| `origen`, `pagina` | `'documento'`, `'seccion'` o `'norma'`, y la página |
| `material` | de la tabla de materiales, o `NO_DECLARADO` |
| `materialPorVariante` | opcional, cuando el material cambia según la configuración |
| `cotas` | lista de pares `[etiqueta, valor con unidad]` |
| `funcion` | una frase |
| `ubicacion` | dónde está dentro del conjunto |
| `hace` | el mecanismo, en 2 o 3 frases y con valores del documento cuando apliquen |
| `interactua` | con qué componentes trabaja y cómo |
| `fallo` | consecuencia observable de su falla: el síntoma que se ve en planta |
| `relaciones` | ids de los componentes relacionados |
| `cantidad`, `variantes`, `accesorio` | por defecto 1, todas las variantes y `false` |

- **Componentes repetidos o simétricos.** Se generan con `map`/`flatMap` sobre una tabla de sufijos; no se copian bloques. Si son idénticos y van en patrón (por ejemplo los 4 tornillos), son **un solo componente** con `cantidad`.
- **Redacción.** Frases cortas, en registro técnico de nivel tecnológico, sin adornos y con los valores del documento cuando apliquen.

**1.6 `SECUENCIA`.** El orden de montaje, deducido de la geometría:

1. primero lo interior o lo que va sobre el eje;
2. después el cuerpo;
3. luego las tapas y lo que va en ellas;
4. al final las unidades opcionales, la tornillería exterior y los accesorios.

El desmontaje es la secuencia inversa. Funciones derivadas: `piezasDe(variante, {accesorios})`, `ordenDe(id, variante)` y `materialDe(c, variante)`.

### Fase 2 — Medir lo que el documento no acota

Los catálogos suelen tabular solo cotas exteriores. Lo demás se mide sobre el dibujo:

1. Rasterizar a **500 ppp** la página del corte (o de la vista que muestre la forma).
2. Calcular la escala en px/mm con **al menos tres cotas conocidas** que aparezcan en ese dibujo. Si no coinciden entre sí, el dibujo no está a escala y se trabaja con proporciones relativas a una cota conocida.
3. Medir cada perfil: radios, posiciones, espesores y profundidades de los alojamientos. Anotar la **precisión estimada**; la referencia es ±0,3 mm.
4. Con elementos normalizados (roscas, chaveteros, alojamientos de juntas tóricas, rodamientos), usar la norma en lugar de medir y marcar el origen como `'norma'`.
5. Si solo hay vistas exteriores, deducir el interior con criterio de diseño (espesores de pared, alojamientos típicos) y dejar en la ficha la nota *«forma interior aproximada»*.
6. Documentar todo en el encabezado de `geometry.js`: página, resolución, escala, cotas de validación y precisión.

### Fase 3 — Geometría paramétrica (`geometry.js`)

**3.1 Sistema de referencia (obligatorio)**

- **Unidades:** milímetros, con cada pieza en su posición ensamblada (no en el origen).
- **Eje principal:**
  - en conjuntos axiales es **X**, con el 0 en una cara de referencia del plano (la cara de montaje o la del extremo de salida);
  - en conjuntos apilados o planares es **Y**, perpendicular a la cara de montaje.
- **Y hacia arriba**, del lado de las conexiones o de la cara que se lee primero en el plano; **Z** es el eje lateral.
- Las caras de referencia y las cotas acumuladas (como `FIN = L8 + carrera` en el cilindro) se declaran como constantes al principio del archivo.

**3.2 Herramientas de geometría**

Se copian del visor de referencia; las marcadas con «nueva» se añaden cuando la pieza las pida.

| Herramienta | Uso |
| --- | --- |
| `revolucion(perfil, seg = 72)` | sólido de revolución a partir de un polígono cerrado `[x, r]`. Corrige la orientación y conserva las aristas vivas; no se usa `LatheGeometry` |
| `anillo`, `macizo` | casos rectangulares de la anterior |
| `extruir(contorno, a0, a1, {bisel, agujeros})` | contornos prismáticos con normales que respetan las aristas a 28° |
| `caja(x0, x1, y0, y1, z0, z1)` | bloques y regiones para restar |
| `espejo(perfil, plano)` | simetría respecto a una cara (en el cilindro, `x → FIN − x`) |
| `haciaY`, `haciaZ` | cambian el eje de una geometría modelada sobre X |
| `taladroY`, `taladroZ` | taladros perpendiculares |
| `patronRect(g, posiciones)` (como `enEsquinas`) | taladros y tornillos en patrón rectangular |
| `patronPolar(g, n, radio)` — **nueva** | taladros en círculo, dientes, álabes |
| `rosca(x0, x1, re, ri, paso)` | dientes de rosca solo visuales, dentro de un perfil |
| `hexagono(sw, x0, x1)` | tuercas y cabezas por su medida entre caras |
| `resorte(r, hilo, x0, x1, vueltas)` / `Helice` | resortes y hélices |
| `diente(m, z, …)` — **nueva** | perfil de evolvente aproximado para engranajes, a partir del módulo y el número de dientes |
| `chapa(desarrollo, e, pliegues)` — **nueva** | piezas de chapa |
| `resta`, `une`, `opera(..., INTERSECTION)` | operaciones booleanas; liberan las geometrías de entrada |
| `limpia(g)` | deja solo `position` y `normal`, sin índice ni grupos, antes de cada booleana |

**3.3 Receta general de un componente**

```
sólido base (revolución, extrusión o caja)
  ∪ salientes (centrados, resaltes, bridas)
  − interior (cavidades, cámaras, alojamientos)
  − taladros (patrones, puertos, roscados)
  − planos de llave, ranuras y chaveteros
  ∩ chaflanes (intersección con un sólido de revolución, como en las tuercas)
```

- Los componentes simétricos se modelan una vez y se **reflejan**.
- Los componentes que cambian de forma según la variante se declaran en el conjunto `DEPENDE`, y su fábrica recibe la variante.
- Las juntas, los labios y los elementos elásticos se dibujan con su forma real y orientados hacia el lado que sellan.
- Las roscas son solo visuales: la cota nominal manda.

**3.4 Índice `FABRICA`.** Es un objeto `{ id: (variante) => [{ mat, geo }] }` con **una entrada por cada componente del catálogo**; un componente puede tener varios materiales.

`geometriasDe(id, variante)` calcula una sola vez, guarda en caché por `id` (o por `id|variante` si el componente está en `DEPENDE`) y deja calculadas `boundingBox` y `boundingSphere`.

**3.5 Constantes del mecanismo.** Se exportan las referencias que necesite el modo funcionamiento: el centro de giro, los recorridos, los límites de cámaras o pasos. En el cilindro son `CAMARAS` y `LARGO_TOTAL`.

**3.6 `seccionar(geo, caja)`.** Resta una caja con `useGroups = true` y separa el resultado en `resto` (material 0) y `corte` (material 1, la cara cortada). A la cara cortada le asigna coordenadas UV planas (mm/6) para el rayado. El plano de corte se elige según la clasificación:

| Disposición | Plano de corte recomendado |
| --- | --- |
| Axial | longitudinal, por el eje (se retira medio volumen) |
| Radial | por un plano diametral |
| Apilada o planar | vertical, por el centro de los componentes principales |
| Variantes con unidades laterales | el plano que no las elimine (en el cilindro, Y en lugar de Z) |

### Fase 4 — Acabados

Se define un acabado **por material del documento**, con `MeshStandardMaterial`, o con `MeshPhysicalMaterial` si lleva barniz (clearcoat), y `DoubleSide`. Paleta base:

| Clave | Material | Color | Metalness / Roughness |
| --- | --- | --- | --- |
| `fundido` | aluminio fundido o recubierto | `#b9bec4` | 0.55 / 0.52 |
| `anodizado` | aluminio anodizado | `#d2d6da` | 0.75 / 0.34 |
| `cromado` | acero cromado o rectificado | `#e4e7ea` | 1 / 0.14 |
| `mecanizado` | acero mecanizado | `#a9b0b8` | 0.9 / 0.32 |
| `zincado` | acero galvanizado | `#c3c9cf` | 0.9 / 0.28 |
| `inoxidable` | acero inoxidable | `#c9ced3` | 0.85 / 0.25 |
| `fundicion` | hierro fundido o pintado | `#5d6670` | 0.4 / 0.7 |
| `laton` / `bronce` / `cobre` | aleaciones de cobre | `#cfa548` / `#a9713a` / `#b8693d` | 0.9 / 0.3 |
| `pom` | POM o acetal | `#f1eee4` | 0 / 0.42, clearcoat 0.25 |
| `tpu` | TPE-U o PU | `#1f7a6d` | 0 / 0.5, clearcoat 0.2 |
| `pur` | PUR | `#c2571f` | 0 / 0.5, clearcoat 0.2 |
| `nbr` / `goma` | elastómeros | `#2b2d33` | 0 / 0.75 |
| `plastico` | carcasas plásticas | `#24272d` | 0 / 0.5 |
| `bobinado` | cobre esmaltado | `#b5652e` | 0.8 / 0.35 |
| `led` | indicadores | `#3a3f2a` con emisivo | se enciende según el estado |

Regla: **cada material distinto del documento debe distinguirse por su color**, para que el corte se lea sin leyenda. Los colores se ajustan a lo que se vea en las fotos del documento, sin perder esa diferencia.

### Fase 5 — Visor (`viewer.js`)

Es genérico: no conoce la pieza, solo el catálogo, la geometría y el mecanismo.

- **Escala de escena.** Un factor `ESCALA` en el grupo raíz que lleva la pieza a un tamaño de unas 5–30 unidades: 0.1 para piezas de 50–500 mm, 0.01 para piezas mayores. La geometría siempre se conserva en mm.
- **Render.**
  - `WebGLRenderer` con antialias, `NeutralToneMapping` y sombras `PCFSoftShadowMap` (mapa de 2048, radio 5).
  - `RoomEnvironment` vía PMREM y cámara en perspectiva de **28°**.
  - Luz hemisférica, un sol direccional con sombra y una luz de relleno fría.
  - Suelo con `ShadowMaterial`, cuya sombra se ajusta a la caja del conjunto.
  - `pixelRatio` de 2 como máximo.
- **Dibujo bajo demanda.** Solo se dibuja cuando algo cambia; en reposo la GPU no trabaja.
- **Carga por configuración.** Se calculan todas las piezas cediendo el hilo entre una y otra, con barra de progreso, y se cambia la escena de una sola vez. Una carga que quedó obsoleta se descarta.
- **Corte.**
  - Las piezas se cortan solo la primera vez que se pide el corte.
  - Las caras cortadas llevan **rayado a 45°** sobre el color del material (aclarado si es oscuro), y el sentido del rayado alterna entre piezas vecinas.
  - Por convenio de dibujo, **no se cortan** ejes macizos, tornillos, tuercas, pasadores, chavetas, rodamientos de bolas (las bolas), resortes ni accesorios: es la lista `SIN_CORTE`.
- **Transparencia.** Solo la envolvente (carcasas, tapas, cuerpos) baja a 0.16 de opacidad, para ver el interior sin cortar.
- **Selección.**
  - Se selecciona con un clic sin arrastre (menos de 5 px). El raycaster ignora las piezas translúcidas.
  - El resaltado es emisivo: 0.16 en la pieza seleccionada y 0.12 en la que está bajo el puntero. Además lleva contorno en espacio de pantalla (`outline.js`).
  - Si la pieza elegida es interior (no coincide con `VISIBLE_FUERA`), el resto pasa a 0.13 de opacidad.
- **Cámara.**
  - `OrbitControls` con amortiguación.
  - El encuadre se calcula con las cajas reales de cada pieza, no con la caja global, e itera hasta centrar la silueta.
  - Vistas isométrica, frontal, superior y lateral, que coinciden con las del plano.
  - Reencuadre automático si cambia mucho la proporción del lienzo.
  - Teclado: flechas, + / − y R.
- **Globos numerados.** Botones HTML con el número de posición del documento, que se apartan si coinciden.
- **Tema.** Los colores vienen de los tokens CSS (`--visor-fondo`, `--visor-seleccion`, `--estado-activo`, `--estado-inactivo`).
- **Accesibilidad.** Con `prefers-reduced-motion` no hay inercia ni transiciones.
- **Limpieza.** `destruir()` libera todo.

### Fase 6 — Vista explotada (`explode.js`)

Se configura según la disposición del punto 2.2:

- `ORDEN_<EJE>` es la lista de componentes del eje principal en su orden físico real. Si el conjunto es axial, es el orden a lo largo de X; si es apilado, el orden de abajo arriba.
- `TRANSVERSALES` contiene `{ id: [componente portador, eje, nivel] }` para lo que sale en perpendicular a su portador.
- `RADIALES` — **nueva** — contiene `{ id: [centro, plano] }` para conjuntos radiales: cada componente sale hacia fuera desde su ángulo.
- `disposicion(cajas)` es **pura y probada**:
  - reparte las piezas sin solapes (13 mm de separación por defecto; 9 mm dentro de los paquetes compactos) y centra el resultado sobre el conjunto montado;
  - apila las transversales hacia fuera;
  - resuelve los casos especiales, como los tornillos largos que rodean componentes pequeños;
  - **ninguna pieza gira**.
- `retardos` / `tramos` hacen que salga primero lo transversal y lo exterior y después lo interior, para que ninguna pieza atraviese a otra. Duración base de 1,5 s con `power2.inOut`.
- `crearDespiece` convierte el reparto en una línea de tiempo GSAP pausada, que se puede reproducir, invertir o recorrer con el deslizador de 0 a 100 %.

### Fase 7 — Modo funcionamiento (`mechanism.js`)

Se omite si la pieza es estática. Si no, sigue este contrato:

```js
export const ESTADO = { /* variables según el punto 2.3: v (0–1), angulo, energizada, … */ };
export function aplicarEstado(estado, piezas) { /* posición y rotación de cada componente móvil */ }
export function narracion(estado, sentido, variante) { /* texto según el punto del ciclo */ }
export const MANDOS = [ /* botones y deslizadores que muestra la interfaz */ ];
```

Lo que debe mostrar como mínimo:

- **Movimiento real** de los componentes móviles, con los perfiles de velocidad que dicta el documento. En el cilindro: los últimos `amortiguacion` mm frenados.
- **Estado interno visible en el corte:**
  - cámaras con y sin presión (`--estado-activo` con 0.6 de opacidad e `--estado-inactivo` con 0.25);
  - pasos abiertos o cerrados;
  - campo o bobina energizados.
- **Indicadores:** LED de sensores, bobinas o posiciones finales que se encienden según el estado, solo con el conjunto montado.
- **Elementos de variante** que se mueven por sí mismos: bloqueos, retenes, bulones.
- **Narración** que cambia según la posición y el sentido. Explica qué ocurre, con valores de `DATOS` (fuerza, par, caudal), y qué señal ve el PLC u otro equipo.
- **Mandos:** acciones discretas (Avanzar/Retroceder, Abrir/Cerrar, Energizar), un ciclo continuo y un deslizador de la variable de estado con su unidad.

### Fase 8 — Interfaz y accesibilidad

- **Cabecera** IUB con enlace de retorno a la asignatura, selector de **configuración** y selector de tema. El tema se comparte a través de `localStorage['iub:tema']` y se aplica antes del primer pintado.
- **Árbol** `role="tree"` con los subconjuntos, botón para ocultar o mostrar cada componente, «Mostrar todo» y navegación por teclado.
- **Ficha del componente:**
  - nombre, posición y nombre original;
  - botones Aislar y Cerrar;
  - la tabla con identificador, subconjunto, posición, material, cantidad, cotas, montaje n.º de N, desmontaje n.º de N y origen;
  - «Qué hace», «Cómo interactúa» (con enlaces a los componentes relacionados) y «Si falla»;
  - la nota de criterio de ingeniería.
- **Ficha del conjunto** cuando no hay nada seleccionado: código, norma, los `DATOS` principales, número de componentes y procedencia.
- **Modo guía.** El paso 0 es el conjunto completo; los pasos 1…n son los componentes en orden de montaje, aislados, con su función, ubicación y relaciones.
- **Paneles** redimensionables con separadores accesibles, cuyo ancho se guarda.
- **Accesibilidad:**
  - `aria-pressed` en los conmutadores y `aria-live` en la ficha y la narración;
  - enlace «Saltar al árbol»;
  - el lienzo lleva un `aria-label` que explica el uso con ratón y teclado;
  - contraste WCAG 2.1 AA documentado en `theme.css`.
- **Carga diferida.** Three.js va en un chunk aparte. El árbol y las fichas funcionan aunque falle WebGL, y en ese caso aparece un aviso.

### Fase 9 — Pruebas (Vitest, entorno node)

**`tests/geometria.test.js`**
- Cada componente del catálogo tiene geometría, y cada geometría corresponde a un componente.
- Las **cotas generales** del plano (largo, ancho, alto, diámetros exteriores, cotas de montaje) coinciden con el documento con 1 o 2 decimales. Se prueban **al menos cinco**, y entre ellas el largo total.
- Las cotas propias de cada variante coinciden con sus páginas.
- Todas las mallas de todas las variantes tienen valores finitos y **volumen con signo positivo**, es decir, están cerradas y bien orientadas.
- El corte del componente envolvente principal conserva entre el 48 % y el 52 % del volumen, o la fracción esperada según el plano elegido.

**`tests/despiece.test.js`**
- Cada componente tiene todos los textos que muestra la ficha.
- El árbol contiene cada componente exactamente una vez.
- El orden de montaje y desmontaje es coherente en todas las variantes.
- La vista explotada da desplazamientos finitos, las piezas del eje principal conservan su orden **sin solaparse** y los tramos de animación son positivos.

**`tests/mecanismo.test.js`** (si la pieza no es estática)
- En los extremos del recorrido no hay interferencias entre componentes móviles y fijos (cajas sin intersección, salvo los contactos previstos).
- La narración devuelve un texto para cada estado.

### Fase 10 — Exportación a VR (opcional)

`scripts/exportar-xr.mjs` hace lo siguiente:
1. calcula las piezas una vez;
2. las simplifica con meshoptimizer, con una tolerancia de 0,06 mm, o de hasta 0,16 mm en roscas y dientes;
3. cuantiza las mallas (posiciones Int16 a 1/64 mm, normales Int8, `KHR_mesh_quantization`);
4. escribe un GLB por configuración y un JSON con fichas, despiece y tramos generado desde el mismo catálogo.

---

## 6. Criterios de aceptación

Un visor está terminado cuando cumple **todos** estos puntos:

- [ ] La clasificación (punto 2) está en el README y coincide con lo implementado.
- [ ] `npm test`, `npm run lint` y `npm run build` pasan sin errores ni avisos.
- [ ] Las cotas generales difieren del documento menos de 0,1 mm, y las medidas sobre el dibujo están documentadas con su precisión.
- [ ] Cada componente numerado o dibujado en el documento existe en el modelo, con su página y su origen.
- [ ] Ningún material, cota ni valor técnico aparece sin respaldo; lo no declarado está rotulado como tal.
- [ ] El corte muestra material macizo con rayado, sin caras abiertas, y respeta las piezas que no se cortan.
- [ ] La vista explotada no tiene solapes ni piezas que se atraviesen, y es reversible.
- [ ] Si la pieza tiene comportamiento, el modo funcionamiento muestra el movimiento, el estado interno y los indicadores, y narra con valores del documento.
- [ ] Todas las variantes cargan, y cambiar de variante durante la carga no deja la escena a medias.
- [ ] En reposo no se dibujan cuadros.
- [ ] Funciona con teclado, con los temas claro y oscuro, en una columna (móvil) y con movimiento reducido.

---

## 7. Errores frecuentes

| Error | Consecuencia | Cómo se evita |
| --- | --- | --- |
| Modelar sin clasificar la pieza | ejes y despiece que no siguen la lógica del conjunto | hacer el punto 2 primero |
| Usar `LatheGeometry` | aristas suavizadas y normales incorrectas en los escalones | `revolucion()` propia |
| Modelar en unidades de escena | cotas que no se pueden verificar | todo en mm; `ESCALA` solo en el grupo raíz |
| Modelar cada pieza en el origen y moverla luego | errores de posición acumulados | cada pieza se modela en su posición ensamblada |
| Hacer booleanas sin `limpia()` | fallos o mallas abiertas | limpiar siempre antes de operar |
| Recalcular booleanas o cortes | bloqueos de varios segundos | caché por componente y variante |
| Copiar a mano las piezas simétricas | asimetrías y errores de signo | `espejo()` y patrones |
| Medir una forma normalizada sobre el dibujo | imprecisión innecesaria | usar la norma y marcar `origen: 'norma'` |
| Encuadrar con la caja global | modelo pequeño y descentrado | cajas por pieza y centrado iterativo |
| Bucle de render continuo | consumo de GPU y batería en reposo | dibujo bajo demanda |
| Mezclar dato y opinión en las fichas | se pierde la trazabilidad | campos separados y nota de criterio |
| Escribir cotas en `geometry.js` | dos fuentes de verdad | leer siempre de `COTAS` |
| Meter la lógica de la pieza en `viewer.js` | visor imposible de reutilizar | la lógica va en `mechanism.js` |

---

## 8. Ejemplo resuelto: cilindro DSBC Ø50 × 100

| Decisión | Valor en la referencia |
| --- | --- |
| Clasificación | conjunto axial mixto; mayoría de componentes de revolución, tapas y camisa prismáticas; comportamiento de traslación y flujo |
| Eje principal | X, con 0 en la cara delantera de la tapa delantera y el vástago hacia −X |
| Cotas medidas | corte de la pág. 16 a 500 ppp, 6,32 px/mm, validado con B, G, E y MM; ±0,3 mm |
| Componentes | 39 en total, entre 3 configuraciones (básica, -C y -E1) y 4 accesorios |
| Corte | longitudinal en Z (en -E1, en Y); sin cortar vástago, tuerca, resortes, reguladores, racores ni detectores |
| Despiece | `ORDEN_AXIAL` de la tuerca a los tornillos traseros, más `TRANSVERSALES` (reguladores, racores, detectores, unidades de bloqueo y de enclavamiento) |
| Funcionamiento | carrera de 0 a 100 mm, amortiguación en los últimos 22 mm, cámaras con presión y escape, LED de detectores, bulones de -E1, narración con 1178 N y 990 N |
| Pruebas | cotas E, L2, L8 + carrera + VA, WH + A, MM y ZJ; H1 y D1 de las variantes; volumen positivo; corte al 48–52 % |

Ejemplos de cómo se aplica la guía a otras piezas:

- **Electroválvula 5/2:** conjunto apilado y planar. La corredera es de revolución, el cuerpo es un bloque mecanizado y la bobina es de revolución. Comportamiento de conmutación y flujo: la corredera se desplaza, los pasos P→A y B→R se colorean y se enciende el LED de la bobina.
- **Rodamiento rígido de bolas:** conjunto radial. Aros de revolución, bolas en `patronPolar` y jaula de chapa. Las bolas no se cortan. Comportamiento de rotación: el aro interior gira y las bolas giran a la velocidad de la jaula.
- **Reductor de sinfín:** conjunto mixto con dos ejes perpendiculares. Carcasa de fundición en bloque, sinfín helicoidal, corona con `diente()` y rodamientos de revolución. Comportamiento de rotación según la relación de transmisión del documento.

---

## 9. Plantilla de encargo

Para pedir un visor nuevo, a una persona o a Claude Code, se copia y se completa:

> Crea `web_visor_<pieza>` siguiendo **GUIA_VIRTUALIZACION_PIEZAS.md** y tomando como referencia de calidad `web_visor_cilindro_dsbc`.
> - Pieza o conjunto: `<nombre y código de pedido>`.
> - Documento: `<fabricante, título, edición>` (adjunto).
> - Tamaño o referencia que se modela: `<...>`.
> - Páginas: datos técnicos `<..>`, valores de comportamiento `<..>`, corte o vista explosionada y materiales `<..>`, plano acotado `<..>`, variantes `<..>`.
> - Configuraciones: `<básica, ...>`.
> - Accesorios: `<...>`.
> - Comportamiento que se debe animar: `<traslación / rotación / conmutación / flujo / ninguno>`.
> - Asignatura y enlace de retorno de la cabecera: `<...>`.
>
> Orden de entrega:
> 1. la auditoría inicial con la clasificación y `components.js`, para revisión;
> 2. la geometría, con las pruebas de cotas en verde;
> 3. el visor, el despiece, el mecanismo y la interfaz.
>
> No inventes datos: lo que el documento no declare debe quedar rotulado como no especificado.
