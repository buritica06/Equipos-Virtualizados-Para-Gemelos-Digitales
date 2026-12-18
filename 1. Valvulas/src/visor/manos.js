// Manos (seguimiento de manos WebXR): articulaciones dibujadas con una malla instanciada
// por mano (sin modelos externos). Mandos: un cuerpo procedimental sencillo.
import * as THREE from 'three';

const ARTICULACIONES = [
  'wrist',
  'thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip',
  'index-finger-metacarpal', 'index-finger-phalanx-proximal', 'index-finger-phalanx-intermediate', 'index-finger-phalanx-distal', 'index-finger-tip',
  'middle-finger-metacarpal', 'middle-finger-phalanx-proximal', 'middle-finger-phalanx-intermediate', 'middle-finger-phalanx-distal', 'middle-finger-tip',
  'ring-finger-metacarpal', 'ring-finger-phalanx-proximal', 'ring-finger-phalanx-intermediate', 'ring-finger-phalanx-distal', 'ring-finger-tip',
  'pinky-finger-metacarpal', 'pinky-finger-phalanx-proximal', 'pinky-finger-phalanx-intermediate', 'pinky-finger-phalanx-distal', 'pinky-finger-tip',
];

export class ManoVisual {
  constructor(mano) {
    this.mano = mano; // renderer.xr.getHand(i)
    this.malla = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 10, 8),
      new THREE.MeshStandardMaterial({ color: '#d9c2a8', roughness: 0.6, metalness: 0 }),
      ARTICULACIONES.length,
    );
    this.malla.frustumCulled = false;
    this.malla.name = 'mano_articulaciones';
    this.malla.count = 0;
    mano.add(this.malla);
    this._m = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._s = new THREE.Vector3();
  }

  actualizar() {
    const j = this.mano.joints;
    let n = 0;
    for (const nombre of ARTICULACIONES) {
      const a = j?.[nombre];
      if (!a || !a.visible) continue;
      const r = (a.jointRadius ?? 0.008) * 0.95;
      this._s.set(r, r, r);
      this._m.compose(a.position, a.quaternion, this._s);
      this.malla.setMatrixAt(n++, this._m);
    }
    this.malla.count = n;
    this.malla.instanceMatrix.needsUpdate = true;
  }

  /** Punto entre pulgar e índice (para el agarre directo). */
  puntoPinza(out) {
    const j = this.mano.joints;
    const a = j?.['thumb-tip'];
    const b = j?.['index-finger-tip'];
    if (!a || !b) return null;
    return out.copy(a.position).add(b.position).multiplyScalar(0.5).applyMatrix4(this.mano.matrixWorld);
  }
}

export function crearMandoVisual() {
  const g = new THREE.Group();
  g.name = 'mando_visual';
  const cuerpo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.02, 0.11, 16).rotateX(Math.PI / 2 + 0.5).translate(0, -0.01, 0.045),
    new THREE.MeshStandardMaterial({ color: '#2a2f36', roughness: 0.45, metalness: 0.1 }),
  );
  g.add(cuerpo);
  return g;
}
