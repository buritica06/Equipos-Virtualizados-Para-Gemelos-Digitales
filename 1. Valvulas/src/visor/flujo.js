// Partículas de aire que recorren los pasos abiertos: azul = presión (1 → 2/4),
// naranja = escape (2/4 → 3/5). Una sola malla instanciada (1 llamada de dibujo).
import * as THREE from 'three';

const MAX = 220;
const COLOR_PRESION = new THREE.Color('#2f9bff');
const COLOR_ESCAPE = new THREE.Color('#ff9a3c');
const VELOCIDAD_MM_S = 22;
const SEPARACION_MM = 6;

export class Flujo {
  constructor(puertos) {
    this.puertos = puertos; // salida de puertosValvula()
    this.malla = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 8, 6),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.95, depthTest: false, toneMapped: false }),
      MAX,
    );
    this.malla.name = 'flujo_aire';
    this.malla.renderOrder = 20;
    this.malla.frustumCulled = false;
    this.malla.count = 0;
    this.malla.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
    this.rutas = [];
    this.t = 0;
    this.clave = '';
    this._m = new THREE.Matrix4();
    this._v = new THREE.Vector3();
  }

  /** @param {Array<[string,string]>} flujos */
  establecer(flujos) {
    const clave = JSON.stringify(flujos);
    if (clave === this.clave) return;
    this.clave = clave;
    this.rutas = flujos.map(([de, a]) => this.ruta(de, a, de === '1' ? COLOR_PRESION : COLOR_ESCAPE));
  }

  ruta(de, a, color) {
    const P = this.puertos;
    const pa = P.puertos[de];
    const pb = P.puertos[a];
    // Tramo de la boca exterior a la interfaz: con placa base real (boca) va por sus conductos.
    const tramo = (p, y) =>
      p.boca
        ? [p.salida, p.boca, [p.boca[0], p.boca[1], p.interfaz[2]], [p.interfaz[0], p.boca[1], p.interfaz[2]], p.interfaz]
        : [p.salida, [p.interfaz[0], y, p.interfaz[2]], p.interfaz];
    const puntos = [...tramo(pa, pa.salida[1]), [pa.eje[0], P.yEje, 0], [pb.eje[0], P.yEje, 0], ...tramo(pb, pa.salida[1]).reverse()].map((p) => new THREE.Vector3(...p));
    // Si la ruta es de entrada (1) se dibuja desde la boca; las de escape salen por la boca.
    const tramos = [];
    let largo = 0;
    for (let i = 0; i + 1 < puntos.length; i++) {
      const l = puntos[i].distanceTo(puntos[i + 1]);
      tramos.push({ a: puntos[i], b: puntos[i + 1], l, ini: largo });
      largo += l;
    }
    return { tramos, largo, color };
  }

  punto(ruta, s, out) {
    for (const t of ruta.tramos) if (s <= t.ini + t.l) return out.lerpVectors(t.a, t.b, t.l ? (s - t.ini) / t.l : 0);
    return out.copy(ruta.tramos.at(-1).b);
  }

  /** @param {number} escala  escala de la válvula (para que las partículas se vean igual) */
  actualizar(dt, visible) {
    this.malla.visible = visible && this.rutas.length > 0;
    if (!this.malla.visible) return;
    this.t += dt;
    let n = 0;
    const r = 1.15; // mm
    for (const ruta of this.rutas) {
      const desfase = (this.t * VELOCIDAD_MM_S) % SEPARACION_MM;
      for (let s = desfase; s < ruta.largo && n < MAX; s += SEPARACION_MM) {
        this.punto(ruta, s, this._v);
        this._m.makeScale(r * 0.001, r * 0.001, r * 0.001).setPosition(this._v.x * 0.001, this._v.y * 0.001, this._v.z * 0.001);
        this.malla.setMatrixAt(n, this._m);
        this.malla.setColorAt(n, ruta.color);
        n++;
      }
    }
    this.malla.count = n;
    this.malla.instanceMatrix.needsUpdate = true;
    this.malla.instanceColor.needsUpdate = true;
  }
}
