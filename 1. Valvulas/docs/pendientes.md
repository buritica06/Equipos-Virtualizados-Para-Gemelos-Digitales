# Pendientes y supuestos

Generado por `npm run extraer` a partir de `data/valvulas.json` (catálogo Festo Electroválvulas/válvulas neumáticas ISO 15407-1 (VSVA, VSPA, VSCS), edición 2024/12).
Regla: ningún valor inventado. Lo que no aparece en el catálogo queda en `null` y se lista aquí con la página consultada.

## 1. Campos nulos en las referencias

| Campo | Referencias con `null` | Páginas consultadas | Motivo |
|---|---:|---|---|
| Presión de funcionamiento (`presionTrabajo_bar`) | 56 | 28, 30, 38, 40, 82 | Para las válvulas servopilotadas de 5/2 biestables (B52/D52) la tabla de la pág. 23 solo da la presión de las monoestables por tipo de muelle; no hay valor propio. En VSCS la presión depende de la válvula principal. |
| Presión de mando / pilotaje (`presionMando_bar`) | 60 | 28, 30, 38, 40, 48, 82 | La tabla de la serie no indica presión de pilotaje para esta variante (VSPA: señal neumática externa; VSCS: depende de la válvula principal). |
| Tensión de la bobina (`tension`) | 38 | 30, 40, 61, 64 | Variante sin bobina (VSPA, accionamiento neumático) o con interfaz ISO 15218 sin válvula servopilotada (P1). |
| Tipo de accionamiento manual auxiliar (`accionamientoManual`) | 38 | 30, 40, 61, 64 | Variante sin bobina (VSPA) o con interfaz P1 sin servopilotaje: el código no lleva carácter de accionamiento manual. |
| Conexión eléctrica (`conector`) | 20 | 61, 64 | VSPA: válvula de accionamiento neumático, sin conexión eléctrica. |
| Tamaño ISO (`tamano_mm`) | 12 | 30, 40, 82 | VSCS es una válvula servopilotada ISO 15218, no tiene tamaño ISO 15407-1. |
| Función de válvula (`funcion`) | 12 | 30, 40, 82 | VSCS es una válvula servopilotada de 3/2; no tiene las funciones 5/2, 5/3, 2x3/2 de la serie. |
| Caudal nominal (`caudal_lmin`) | 12 | 30, 40, 82 | VSCS: el catálogo no da caudal de la válvula servopilotada suelta. |
| Tiempos de conmutación (`tiempos_ms`) | 12 | 30, 40, 82 | VSCS: sin tabla de tiempos de conmutación propia. |
| Peso (`peso_g`) | 12 | 30, 40, 82 | VSCS: sin peso en la pág. 82. |

### Detalle por referencia

<details><summary>Ver las referencias con algún campo nulo</summary>

| Artículo | Código | Campos nulos | Páginas |
|---|---|---|---|
| 571063 | VSCS-B-M32-MD-WA-1AC1 | presionTrabajo_bar, presionMando_bar, tamano_mm, funcion, caudal_lmin, tiempos_ms, peso_g | 30, 40, 82 |
| 571061 | VSCS-B-M32-MD-WA-1C1 | presionTrabajo_bar, presionMando_bar, tamano_mm, funcion, caudal_lmin, tiempos_ms, peso_g | 30, 40, 82 |
| 573215 | VSCS-B-M32-MD-WA-1R3 | presionTrabajo_bar, presionMando_bar, tamano_mm, funcion, caudal_lmin, tiempos_ms, peso_g | 30, 40, 82 |
| 571064 | VSCS-B-M32-MD-WA-2AC1 | presionTrabajo_bar, presionMando_bar, tamano_mm, funcion, caudal_lmin, tiempos_ms, peso_g | 30, 40, 82 |
| 571065 | VSCS-B-M32-MD-WA-3AC1 | presionTrabajo_bar, presionMando_bar, tamano_mm, funcion, caudal_lmin, tiempos_ms, peso_g | 30, 40, 82 |
| 571062 | VSCS-B-M32-MD-WA-5C1 | presionTrabajo_bar, presionMando_bar, tamano_mm, funcion, caudal_lmin, tiempos_ms, peso_g | 30, 40, 82 |
| 546258 | VSCS-B-M32-MH-WA-1AC1 | presionTrabajo_bar, presionMando_bar, tamano_mm, funcion, caudal_lmin, tiempos_ms, peso_g | 30, 40, 82 |
| 546256 | VSCS-B-M32-MH-WA-1C1 | presionTrabajo_bar, presionMando_bar, tamano_mm, funcion, caudal_lmin, tiempos_ms, peso_g | 30, 40, 82 |
| 573214 | VSCS-B-M32-MH-WA-1R3 | presionTrabajo_bar, presionMando_bar, tamano_mm, funcion, caudal_lmin, tiempos_ms, peso_g | 30, 40, 82 |
| 546259 | VSCS-B-M32-MH-WA-2AC1 | presionTrabajo_bar, presionMando_bar, tamano_mm, funcion, caudal_lmin, tiempos_ms, peso_g | 30, 40, 82 |
| 546260 | VSCS-B-M32-MH-WA-3AC1 | presionTrabajo_bar, presionMando_bar, tamano_mm, funcion, caudal_lmin, tiempos_ms, peso_g | 30, 40, 82 |
| 546257 | VSCS-B-M32-MH-WA-5C1 | presionTrabajo_bar, presionMando_bar, tamano_mm, funcion, caudal_lmin, tiempos_ms, peso_g | 30, 40, 82 |
| 546714 | VSPA-B-B52-A1 | tension, accionamientoManual, conector | 64 |
| 546724 | VSPA-B-B52-A2 | tension, accionamientoManual, conector | 61 |
| 546715 | VSPA-B-D52-A1 | tension, accionamientoManual, conector | 64 |
| 546725 | VSPA-B-D52-A2 | tension, accionamientoManual, conector | 61 |
| 546716 | VSPA-B-M52-A-A1 | tension, accionamientoManual, conector | 64 |
| 546726 | VSPA-B-M52-A-A2 | tension, accionamientoManual, conector | 61 |
| 546717 | VSPA-B-M52-M-A1 | tension, accionamientoManual, conector | 64 |
| 546727 | VSPA-B-M52-M-A2 | tension, accionamientoManual, conector | 61 |
| 546720 | VSPA-B-P53C-A1 | tension, accionamientoManual, conector | 64 |
| 546730 | VSPA-B-P53C-A2 | tension, accionamientoManual, conector | 61 |
| 546719 | VSPA-B-P53E-A1 | tension, accionamientoManual, conector | 64 |
| 546729 | VSPA-B-P53E-A2 | tension, accionamientoManual, conector | 61 |
| 546718 | VSPA-B-P53U-A1 | tension, accionamientoManual, conector | 64 |
| 546728 | VSPA-B-P53U-A2 | tension, accionamientoManual, conector | 61 |
| 546711 | VSPA-B-T32C-A1 | tension, accionamientoManual, conector | 64 |
| 546721 | VSPA-B-T32C-A2 | tension, accionamientoManual, conector | 61 |
| 546713 | VSPA-B-T32H-A1 | tension, accionamientoManual, conector | 64 |
| 546723 | VSPA-B-T32H-A2 | tension, accionamientoManual, conector | 61 |
| 546712 | VSPA-B-T32U-A1 | tension, accionamientoManual, conector | 64 |
| 546722 | VSPA-B-T32U-A2 | tension, accionamientoManual, conector | 61 |
| 546735 | VSVA-B-B52-A1-P1 | presionTrabajo_bar, presionMando_bar, tension, accionamientoManual | 40 |
| 546736 | VSVA-B-B52-A2-P1 | presionTrabajo_bar, presionMando_bar, tension, accionamientoManual | 30 |
| 547094 | VSVA-B-B52-H-A1-1AC1 | presionTrabajo_bar, presionMando_bar | 38 |
| 546696 | VSVA-B-B52-H-A1-1C1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547174 | VSVA-B-B52-H-A1-2AC1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547214 | VSVA-B-B52-H-A1-3AC1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547134 | VSVA-B-B52-H-A1-5C1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547095 | VSVA-B-B52-H-A2-1AC1 | presionTrabajo_bar, presionMando_bar | 28 |
| 546697 | VSVA-B-B52-H-A2-1C1 | presionTrabajo_bar, presionMando_bar | 28 |
| 547175 | VSVA-B-B52-H-A2-2AC1 | presionTrabajo_bar, presionMando_bar | 28 |
| 547215 | VSVA-B-B52-H-A2-3AC1 | presionTrabajo_bar, presionMando_bar | 28 |
| 547135 | VSVA-B-B52-H-A2-5C1 | presionTrabajo_bar, presionMando_bar | 28 |
| 547114 | VSVA-B-B52-ZH-A1-1AC1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547074 | VSVA-B-B52-ZH-A1-1C1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547194 | VSVA-B-B52-ZH-A1-2AC1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547234 | VSVA-B-B52-ZH-A1-3AC1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547154 | VSVA-B-B52-ZH-A1-5C1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547115 | VSVA-B-B52-ZH-A2-1AC1 | presionTrabajo_bar, presionMando_bar | 28 |
| 547075 | VSVA-B-B52-ZH-A2-1C1 | presionTrabajo_bar, presionMando_bar | 28 |
| 547195 | VSVA-B-B52-ZH-A2-2AC1 | presionTrabajo_bar, presionMando_bar | 28 |
| 547235 | VSVA-B-B52-ZH-A2-3AC1 | presionTrabajo_bar, presionMando_bar | 28 |
| 547155 | VSVA-B-B52-ZH-A2-5C1 | presionTrabajo_bar, presionMando_bar | 28 |
| 546737 | VSVA-B-D52-A1-P1 | presionTrabajo_bar, presionMando_bar, tension, accionamientoManual | 40 |
| 546738 | VSVA-B-D52-A2-P1 | presionTrabajo_bar, presionMando_bar, tension, accionamientoManual | 30 |
| 547096 | VSVA-B-D52-H-A1-1AC1 | presionTrabajo_bar, presionMando_bar | 38 |
| 546698 | VSVA-B-D52-H-A1-1C1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547176 | VSVA-B-D52-H-A1-2AC1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547216 | VSVA-B-D52-H-A1-3AC1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547136 | VSVA-B-D52-H-A1-5C1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547097 | VSVA-B-D52-H-A2-1AC1 | presionTrabajo_bar, presionMando_bar | 28 |
| 546699 | VSVA-B-D52-H-A2-1C1 | presionTrabajo_bar, presionMando_bar | 28 |
| 547177 | VSVA-B-D52-H-A2-2AC1 | presionTrabajo_bar, presionMando_bar | 28 |
| 547217 | VSVA-B-D52-H-A2-3AC1 | presionTrabajo_bar, presionMando_bar | 28 |
| 547137 | VSVA-B-D52-H-A2-5C1 | presionTrabajo_bar, presionMando_bar | 28 |
| 547116 | VSVA-B-D52-ZH-A1-1AC1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547076 | VSVA-B-D52-ZH-A1-1C1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547196 | VSVA-B-D52-ZH-A1-2AC1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547236 | VSVA-B-D52-ZH-A1-3AC1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547156 | VSVA-B-D52-ZH-A1-5C1 | presionTrabajo_bar, presionMando_bar | 38 |
| 547117 | VSVA-B-D52-ZH-A2-1AC1 | presionTrabajo_bar, presionMando_bar | 28 |
| 547077 | VSVA-B-D52-ZH-A2-1C1 | presionTrabajo_bar, presionMando_bar | 28 |
| 547197 | VSVA-B-D52-ZH-A2-2AC1 | presionTrabajo_bar, presionMando_bar | 28 |
| 547237 | VSVA-B-D52-ZH-A2-3AC1 | presionTrabajo_bar, presionMando_bar | 28 |
| 547157 | VSVA-B-D52-ZH-A2-5C1 | presionTrabajo_bar, presionMando_bar | 28 |
| 546739 | VSVA-B-M52-A-A1-P1 | tension, accionamientoManual | 40 |
| 546740 | VSVA-B-M52-A-A2-P1 | tension, accionamientoManual | 30 |
| 546741 | VSVA-B-M52-M-A1-P1 | tension, accionamientoManual | 40 |
| 546742 | VSVA-B-M52-M-A2-P1 | tension, accionamientoManual | 30 |
| 546747 | VSVA-B-P53C-A1-P1 | tension, accionamientoManual | 40 |
| 546748 | VSVA-B-P53C-A2-P1 | tension, accionamientoManual | 30 |
| 546745 | VSVA-B-P53E-A1-P1 | tension, accionamientoManual | 40 |
| 546746 | VSVA-B-P53E-A2-P1 | tension, accionamientoManual | 30 |
| 546743 | VSVA-B-P53U-A1-P1 | tension, accionamientoManual | 40 |
| 546744 | VSVA-B-P53U-A2-P1 | tension, accionamientoManual | 30 |
| 546731 | VSVA-B-T32C-A-A1-P1 | tension, accionamientoManual | 40 |
| 546732 | VSVA-B-T32C-A-A2-P1 | tension, accionamientoManual | 30 |
| 546733 | VSVA-B-T32U-A-A1-P1 | tension, accionamientoManual | 40 |
| 546734 | VSVA-B-T32U-A-A2-P1 | tension, accionamientoManual | 30 |
| 8150871 | VSVA-BK-B52-D-A1-1B2 | presionMando_bar | 48 |
| 8150870 | VSVA-BK-M52-AD-A1-1B2 | presionMando_bar | 48 |
| 8150869 | VSVA-BK-M52-MD-A1-1B2 | presionMando_bar | 48 |
| 8150872 | VSVA-BK-P53E-D-A1-1B2 | presionMando_bar | 48 |

</details>

## 2. Códigos del catálogo sin número de artículo

No son referencias de pedido (códigos genéricos de tablas resumen, cotas o seguridad). No se virtualizan como referencia propia; su geometría queda cubierta por el modelo de la familia.

| Código | Página | Detalle |
|---|---:|---|
| VSVA-B-T22 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-T32 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-M52 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-B52 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-P53 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-T32 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-M52 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-B52 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-P53 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSPA-B-T32 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSPA-B-M52 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSPA-B-B52 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSPA-B-P53 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-T22 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-T32 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-M52 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-B52 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-P53 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-M52 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-M52 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-B52 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-P53 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-T32 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-M52 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-B52 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-P53 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSPA-B-T32 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSPA-B-M52 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSPA-B-B52 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSPA-B-P53 | 10 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-T22C | 25 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-T32 | 25 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-B52 | 25 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-D52 | 25 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-P53 | 25 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-T22C | 35 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-T32 | 35 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-B52 | 35 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-D52 | 35 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSVA-B-P53 | 35 | Código genérico de familia en tabla resumen o de cotas, no es una referencia de pedido. |
| VSCS-B-M32-MT | 82 | Código sin n.º de artículo en la página. |

## 3. Supuestos de modelado (geometría)

| Tema | Página | Qué falta en el catálogo | Cómo se resolvió |
|---|---|---|---|
| Interior (corredera, juntas, émbolos, muelle) | — | El catálogo no tiene vista en corte | Corredera diseñada por `disenarCorredera` a partir de la tabla del símbolo ISO 1219; la conectividad se calcula sobre esa geometría y el gauntlet la compara con la tabla de verdad. Todas las piezas internas llevan `origen: aproximado`. |
| Patrón de la interfaz ISO 15407-1 | 8 | Cotas de los orificios no tabuladas | Medido sobre el dibujo a 110 ppp, precisión ±0,5 mm. |
| 2x2/2 (T22C) | 25, 27 | Sin números de artículo | No virtualizada como referencia; el código genérico figura en la tabla 2. |
| Válvula con detección de posición (26 mm) | 43 | Solo B1, B2, H1 y L1 se leen sin ambigüedad | El resto de cotas se toma de la monoestable de 26 mm forma C (pág. 34). La forma del sensor es aproximada. |
| Cotas de la servopilotada biestable (B52/D52) | 24–25 | Comparte cotas con la doble (L1, L5) | Se usa la columna «doble bobina». |
| Interfaz P1 (ISO 15218 sin servopilotaje) | 24–25 | Sin plano propio | Cuerpo igual a la versión servopilotada; se muestra el asiento ISO 15218 vacío. |
| VSCS (servopilotadas sueltas) | 26, 36, 82 | — | Modeladas como modelos independientes (`vscs-formac`, `vscs-m12`). |
| Reparto de longitudes cuerpo/tapas | 24–25, 51, 56 | Solo la longitud total L1 | Cuerpo = largo de la interfaz + 3 mm; tapas hasta L1. |
| Forma B monoestable: reparto de L1 | 47 | Solo L1 = 127,7 mm | Tapa de reposición de ≈5 mm en el lado 12 medida en el dibujo (±1 mm); el resto, solenoide del lado 14. |
| Tiempo de conmutación sin dato | — | Referencias sin tiempo en su tabla | La animación usa 20 ms solo como velocidad de dibujo; no se muestra como dato del catálogo. |
| Recorrido de la corredera 5/3 (U y E) | — | Solapes internos no documentados | Durante el recorrido la alimentación 1 puede quedar unos instantes comunicada con un escape (el gauntlet lo informa); las posiciones finales sí coinciden con el símbolo. |
| Placa base | — | No pertenece a este catálogo | Se dibuja una placa base esquemática semitransparente (`esquematica: true`), excluida del control de cotas. |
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
| ≥ 72 fps reales en Meta Quest 3S | El gauntlet corre en Chrome de escritorio con emulador | Medición manual con el visor; resultado anotado en `docs/reporte_gauntlet.md`. |
| Seguimiento de manos real | El emulador simula poses, no la cámara | Prueba manual en el Quest 3S. |
