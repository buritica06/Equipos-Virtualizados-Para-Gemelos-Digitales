// Etiquetas de posición del despiece (estilo catálogo): un círculo numerado por pieza con
// su línea de referencia. Todas las etiquetas son UNA malla y UNA línea (2 llamadas de
// dibujo), orientadas hacia la cámara en onBeforeRender, para no gastar presupuesto en XR.
import * as THREE from 'three';

const COLS = 8;
const FILAS = 4;
const TAM_MM = 7.5; // diámetro de la etiqueta en el sistema de la válvula (≥ 24 dmm a la escala del visor)

function atlasNumeros() {
  const c = document.createElement('canvas');
  c.width = COLS * 96;
  c.height = FILAS * 96;
  const x = c.getContext('2d');
  for (let n = 1; n <= COLS * FILAS; n++) {
    const i = n - 1;
    const cx = (i % COLS) * 96 + 48;
    const cy = Math.floor(i / COLS) * 96 + 48;
    x.beginPath();
    x.arc(cx, cy, 44, 0, Math.PI * 2);
    x.fillStyle = '#fffdf6';
    x.fill();
    x.lineWidth = 6;
    x.strokeStyle = '#1b2430';
    x.stroke();
    x.fillStyle = '#1b2430';
    x.font = `800 ${n > 9 ? 46 : 54}px system-ui, sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(String(n), cx, cy + 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export class Etiquetas {
  /**
   * @param {THREE.Object3D} raiz  raíz de la válvula (las etiquetas son hijas suyas)
   * @param {() => THREE.Mesh[]} partes  piezas del nivel visible
   */
  constructor(raiz, partes) {
    this.raiz = raiz;
    this.partes = partes;
    this.textura = atlasNumeros();
    this.max = COLS * FILAS;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.max * 4 * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.max * 4 * 2), 2).setUsage(THREE.DynamicDrawUsage));
    const idx = [];
    for (let i = 0; i < this.max; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    g.setIndex(idx);
    this.malla = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: this.textura, transparent: true, depthTest: false, depthWrite: false, alphaTest: 0.2, side: THREE.DoubleSide }));
    this.malla.name = 'etiquetas_despiece';
    this.malla.renderOrder = 41;
    this.malla.frustumCulled = false;
    const gl = new THREE.BufferGeometry();
    gl.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.max * 2 * 3), 3).setUsage(THREE.DynamicDrawUsage));
    this.lineas = new THREE.LineSegments(gl, new THREE.LineBasicMaterial({ color: '#1b2430', depthTest: false, transparent: true, opacity: 0.85 }));
    this.lineas.name = 'lineas_despiece';
    this.lineas.renderOrder = 40;
    this.lineas.frustumCulled = false;
    raiz.add(this.malla, this.lineas);
    this.visible = false;
    this.malla.onBeforeRender = (r, e, camara) => this.orientar(camara);
    this.anclas = [];
  }

  /** Una pieza representativa por número (la del lado 14 si hay dos). */
  elegirPiezas() {
    const porNumero = new Map();
    for (const p of this.partes()) {
      const n = p.userData.numero;
      if (!n || !p.visible || !p.parent?.visible) continue;
      const actual = porNumero.get(n);
      const prefer = (m) => (m.name.endsWith('_12') ? 0 : 1) + (m.userData.material === 'marca' ? -2 : 0);
      if (!actual || prefer(p) > prefer(actual)) porNumero.set(n, p);
    }
    return [...porNumero.entries()].sort((a, b) => a[0] - b[0]);
  }

  setVisible(v) {
    this.visible = v;
    this.malla.visible = v;
    this.lineas.visible = v;
  }

  orientar(camara) {
    if (!this.visible) return;
    const raiz = this.raiz;
    raiz.updateMatrixWorld();
    const inv = new THREE.Matrix4().copy(raiz.matrixWorld).invert();
    // Ejes de la cámara en el sistema de la válvula
    const qc = new THREE.Quaternion();
    camara.getWorldQuaternion(qc);
    const qr = new THREE.Quaternion();
    raiz.getWorldQuaternion(qr);
    const qLocal = qr.invert().multiply(qc);
    const der = new THREE.Vector3(1, 0, 0).applyQuaternion(qLocal);
    const arr = new THREE.Vector3(0, 1, 0).applyQuaternion(qLocal);
    const piezas = this.elegirPiezas();
    // Centro del conjunto (para empujar las etiquetas hacia fuera)
    const centros = piezas.map(([, p]) => {
      if (!p.geometry.boundingBox) p.geometry.computeBoundingBox();
      return p.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(p.matrixWorld).applyMatrix4(inv);
    });
    const medio = centros.reduce((a, c) => a.add(c), new THREE.Vector3()).multiplyScalar(1 / Math.max(1, centros.length));
    const pos = this.malla.geometry.attributes.position;
    const uv = this.malla.geometry.attributes.uv;
    const lp = this.lineas.geometry.attributes.position;
    const h = (TAM_MM / 2) * 0.001;
    const UV = [
      [0, 1],
      [1, 1],
      [1, 0],
      [0, 0],
    ];
    piezas.forEach(([n, p], i) => {
      const c = centros[i];
      const dir = c.clone().sub(medio);
      dir.y *= 0.6;
      if (dir.lengthSq() < 1e-10) dir.set(0, 1, 0);
      dir.normalize();
      const e = c.clone().addScaledVector(dir, 0.016);
      const esquinas = [
        e.clone().addScaledVector(der, -h).addScaledVector(arr, h),
        e.clone().addScaledVector(der, h).addScaledVector(arr, h),
        e.clone().addScaledVector(der, h).addScaledVector(arr, -h),
        e.clone().addScaledVector(der, -h).addScaledVector(arr, -h),
      ];
      const k = n - 1;
      const u0 = (k % COLS) / COLS;
      const v0 = 1 - (Math.floor(k / COLS) + 1) / FILAS;
      esquinas.forEach((q, j) => {
        pos.setXYZ(i * 4 + j, q.x, q.y, q.z);
        uv.setXY(i * 4 + j, u0 + UV[j][0] / COLS, v0 + UV[j][1] / FILAS);
      });
      const fin = e.clone().addScaledVector(dir, -h);
      lp.setXYZ(i * 2, c.x, c.y, c.z);
      lp.setXYZ(i * 2 + 1, fin.x, fin.y, fin.z);
    });
    this.malla.geometry.setDrawRange(0, piezas.length * 6);
    this.lineas.geometry.setDrawRange(0, piezas.length * 2);
    pos.needsUpdate = true;
    uv.needsUpdate = true;
    lp.needsUpdate = true;
    this.numeros = piezas.map(([n]) => n);
  }

  desechar() {
    this.textura.dispose();
    this.malla.geometry.dispose();
    this.lineas.geometry.dispose();
  }
}
