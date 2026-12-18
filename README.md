# Equipos virtualizados para gemelos digitales

Modelos 3D de equipos industriales construidos a partir de sus catálogos, sin CAD del fabricante, para usarlos en gemelos digitales:

- en el navegador del PC;
- en realidad virtual y en realidad mixta (WebXR), con Meta Quest.

Cada equipo cumple tres reglas:

- **Cotas trazables:** cada cota sale de una página concreta del catálogo.
- **Nada inventado:** lo que el catálogo no indica queda como `null` o como *aproximado*, y se documenta.
- **Verificación automática:** una batería de pruebas (*gauntlet*) compara el modelo con el catálogo.

**Sitio publicado:** https://buritica06.github.io/Equipos-Virtualizados-Para-Gemelos-Digitales/

## Equipos

| # | Equipo | Estado | Abrir | Documentación |
|---|---|---|---|---|
| 1 | Electroválvulas ISO 15407-1 (VSVA, VSPA, VSCS) | Disponible | [Gemelo](https://buritica06.github.io/Equipos-Virtualizados-Para-Gemelos-Digitales/valvulas/) · [Despiece 546697](https://buritica06.github.io/Equipos-Virtualizados-Para-Gemelos-Digitales/valvulas/?ref=546697) | [`1. Valvulas/docs`](1.%20Valvulas/docs/README.md) |
| 2 | Cilindros y actuadores neumáticos | Pendiente | — | — |
| 3 | Unidades de aire comprimido | Pendiente | — | — |
| 4 | Motores y bandas | Pendiente | — | — |
| 5 | Sensores | Pendiente | — | — |

### 1 · Electroválvulas

- 338 referencias del catálogo, agrupadas en 57 geometrías. Cada una tiene 3 niveles de detalle (LOD) en GLB, con compresión Meshopt y texturas KTX2.
- Bobinas 14 y 12 que mueven la corredera según la tabla de verdad del símbolo ISO 1219, con el flujo de aire, el corte y la vista explosionada.
- **Despiece estilo CAD** de la **546697 VSVA-B-B52-H-A2-1C1**. Va montada como en la pág. 3 del catálogo:
  - placa base NAS-1/8-02-VDMA;
  - racores, silenciadores y tapones;
  - cajas KMEB con cable.

  Tiene 29 posiciones numeradas.
- Ficha técnica, selector de referencias y quiz de puertos y funciones.
- Mandos y manos en el Quest.

![Despiece de la 546697](1.%20Valvulas/docs/evidencias/detalle_546697_despiece.png)

## Uso en el Meta Quest

1. Abre el sitio publicado en el navegador del visor.
2. Elige el equipo y pulsa **«Entrar en VR»** o **«Entrar en MR»**.

GitHub Pages sirve el sitio por HTTPS, que es lo que exige WebXR, así que no hace falta instalar nada.

## Estructura del repositorio

```
├── GUIA_VIRTUALIZACION_PIEZAS--.md   Guía estándar para virtualizar cualquier equipo
├── sitio/index.html                  Portada del sitio publicado
├── .github/workflows/pages.yml       Compilación y despliegue en GitHub Pages
└── 1. Valvulas/                      Gemelo de las electroválvulas
    ├── data/                         valvulas.json (datos del catálogo) y su esquema
    ├── models/                       GLB generados (LOD0, LOD1, LOD2)
    ├── scripts/                      Extracción del catálogo, generación de modelos, gauntlet
    ├── src/                          Visor (three.js + WebXR)
    ├── tests/                        Pruebas de datos, geometría, lógica y navegador
    └── docs/                         README, pendientes, reporte del gauntlet y evidencias
```

## Trabajo local

Necesitas Node 20 o superior. Ejecuta los comandos desde la carpeta del equipo:

```powershell
cd "1. Valvulas"
npm install
npm run dev        # servidor HTTPS en la red local (para el Quest: https://<IP-del-PC>:5173)
npm run gauntlet   # pruebas; escribe docs/reporte_gauntlet.md
npm run modelos    # regenera los GLB a partir de los datos
```

## Añadir un equipo nuevo

1. Crea la carpeta `N. Nombre` siguiendo [`GUIA_VIRTUALIZACION_PIEZAS--.md`](GUIA_VIRTUALIZACION_PIEZAS--.md):
   - datos con su página de origen;
   - geometría paramétrica en mm;
   - visor y gauntlet.
2. En [`.github/workflows/pages.yml`](.github/workflows/pages.yml), añade un paso que compile el equipo en `_site/<nombre>/` con `--base "/${{ github.event.repository.name }}/<nombre>/"`.
3. Añade su tarjeta en [`sitio/index.html`](sitio/index.html) y su fila en la tabla de arriba.

## Despliegue

Cada `push` a `main` ejecuta el flujo **Publicar en GitHub Pages**. El flujo hace lo siguiente:

1. instala las dependencias;
2. compila cada visor bajo su subruta;
3. copia la portada;
4. publica el resultado.

## Origen de los datos

Las cotas y los datos técnicos se tomaron de los catálogos públicos de cada fabricante, citados página por página en la documentación de cada equipo. Este es un proyecto académico (MEC42 · Diseño de automatismos de PLC) sin relación con los fabricantes. Las marcas y referencias pertenecen a sus titulares.
