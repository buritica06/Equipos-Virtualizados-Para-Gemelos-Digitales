// Entrada unificada: ratón (escritorio), mandos y manos (WebXR).
// Las dos clases de entrada XR comparten el mismo flujo: rayo → panel / puerto / válvula;
// «select» (gatillo o pellizco) pulsa o agarra; «squeeze» (agarre) agarra.
// Con dos entradas agarrando: escala por distancia, giro por la dirección entre ellas.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ManoVisual, crearMandoVisual } from './manos.js';

const ESCALA_MIN = 0.4;
const ESCALA_MAX = 10;

export class Entrada {
  /**
   * @param {object} app  { renderer, escena, camara, paneles(): Panel[], valvula(): ValvulaVirtual, alPuerto(k), alSeleccionLibre(rayo) }
   */
  constructor(app) {
    this.app = app;
    const { renderer, camara } = app;
    this.raycaster = new THREE.Raycaster();
    this.fuentes = [0, 1].map((i) => this.crearFuenteXR(i));
    this.agarres = new Map(); // índice → { desfase }
    this.dosManos = null;

    // Escritorio
    this.orbita = new OrbitControls(camara, renderer.domElement);
    this.orbita.enableDamping = true;
    this.orbita.minDistance = 0.12;
    this.orbita.maxDistance = 3;
    this.puntero = new THREE.Vector2();
    this.panelArrastre = null;
    const el = renderer.domElement;
    el.addEventListener('pointermove', (e) => this.ratonMover(e));
    el.addEventListener('pointerdown', (e) => this.ratonPulsar(e));
    window.addEventListener('pointerup', () => this.ratonSoltar());
  }

  // ───────── Escritorio ─────────
  rayoRaton(e) {
    const r = this.app.renderer.domElement.getBoundingClientRect();
    this.puntero.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(this.puntero, this.app.camara);
    return this.raycaster.ray;
  }

  ratonMover(e) {
    if (this.app.renderer.xr.isPresenting) return;
    const rayo = this.rayoRaton(e);
    const golpe = this.golpePanel(rayo);
    for (const p of this.app.paneles()) p.sobre(golpe?.panel === p ? golpe.uv : null);
    if (this.panelArrastre && golpe?.panel === this.panelArrastre) this.panelArrastre.mover(golpe.uv);
    this.app.renderer.domElement.style.cursor = golpe ? 'pointer' : 'grab';
  }

  ratonPulsar(e) {
    if (this.app.renderer.xr.isPresenting || e.button !== 0) return;
    const rayo = this.rayoRaton(e);
    const golpe = this.golpePanel(rayo);
    if (golpe) {
      this.orbita.enabled = false;
      golpe.panel.pulsar(golpe.uv);
      if (golpe.panel.arrastre) this.panelArrastre = golpe.panel;
      return;
    }
    const puerto = this.golpePuerto(rayo);
    if (puerto) this.app.alPuerto(puerto);
  }

  ratonSoltar() {
    this.orbita.enabled = true;
    for (const p of this.app.paneles()) p.soltar();
    this.panelArrastre = null;
  }

  // ───────── Rayos ─────────
  golpePanel(rayo) {
    this.raycaster.ray.copy(rayo);
    const mallas = this.app.paneles().filter((p) => p.malla.visible && p.malla.parent).map((p) => p.malla);
    const h = this.raycaster.intersectObjects(mallas, false)[0];
    if (!h) return null;
    return { panel: h.object.userData.panel, uv: h.uv, punto: h.point, distancia: h.distance };
  }

  golpePuerto(rayo) {
    const v = this.app.valvula();
    if (!v || !this.app.quizEsperaPuerto()) return null;
    this.raycaster.ray.copy(rayo);
    v.raiz.updateMatrixWorld(true);
    // Si el rayo corta varias zonas (p. ej. al apuntar a un puerto trasero), gana la que
    // queda más cerca del eje del rayo: es la que el usuario está señalando.
    const golpes = this.raycaster.intersectObjects(v.zonas.children, false);
    if (!golpes.length) return null;
    const centro = new THREE.Vector3();
    const mejor = golpes
      .map((h) => ({ h, d: rayo.distanceToPoint(h.object.getWorldPosition(centro)) }))
      .sort((a, b) => a.d - b.d)[0];
    return mejor.h.object.userData.puerto;
  }

  // ───────── WebXR ─────────
  crearFuenteXR(i) {
    const { renderer, escena } = this.app;
    const ctrl = renderer.xr.getController(i);
    const grip = renderer.xr.getControllerGrip(i);
    const mano = renderer.xr.getHand(i);
    escena.add(ctrl, grip, mano);
    const visualMando = crearMandoVisual();
    grip.add(visualMando);
    const manoVisual = new ManoVisual(mano);

    const linea = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]),
      new THREE.LineBasicMaterial({ color: '#7fc4ff', transparent: true, opacity: 0.8 }),
    );
    linea.name = 'rayo';
    ctrl.add(linea);
    const cursor = new THREE.Mesh(new THREE.RingGeometry(0.004, 0.007, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true }));
    cursor.renderOrder = 40;
    cursor.visible = false;
    escena.add(cursor);

    const f = { i, ctrl, grip, mano, manoVisual, visualMando, linea, cursor, fuente: null, esMano: false, pulsado: false, panel: null };
    ctrl.addEventListener('connected', (e) => {
      f.fuente = e.data;
      f.esMano = !!e.data.hand;
      visualMando.visible = !f.esMano;
      manoVisual.malla.visible = f.esMano;
    });
    ctrl.addEventListener('disconnected', () => {
      f.fuente = null;
      this.soltarAgarre(i);
      cursor.visible = false;
    });
    ctrl.addEventListener('selectstart', () => this.xrInicio(f, 'select'));
    ctrl.addEventListener('selectend', () => this.xrFin(f, 'select'));
    ctrl.addEventListener('squeezestart', () => this.xrInicio(f, 'squeeze'));
    ctrl.addEventListener('squeezeend', () => this.xrFin(f, 'squeeze'));
    return f;
  }

  rayoDe(f) {
    const m = f.ctrl.matrixWorld;
    const o = new THREE.Vector3().setFromMatrixPosition(m);
    const d = new THREE.Vector3(0, 0, -1).transformDirection(m);
    return new THREE.Ray(o, d);
  }

  vibrar(f, fuerza = 0.4, ms = 25) {
    f.fuente?.gamepad?.hapticActuators?.[0]?.pulse?.(fuerza, ms);
  }

  xrInicio(f, tipo) {
    const rayo = this.rayoDe(f);
    if (tipo === 'select') {
      const golpe = this.golpePanel(rayo);
      if (golpe) {
        golpe.panel.pulsar(golpe.uv);
        f.panel = golpe.panel;
        this.vibrar(f);
        return;
      }
      const puerto = this.golpePuerto(rayo);
      if (puerto) {
        this.app.alPuerto(puerto);
        this.vibrar(f);
        return;
      }
      if (this.app.alSeleccionLibre?.(rayo)) return;
    }
    const v = this.app.valvula();
    if (!v) return;
    const cerca = f.esMano ? f.manoVisual.puntoPinza(new THREE.Vector3()) : new THREE.Vector3().setFromMatrixPosition(f.grip.matrixWorld);
    if (v.intersecta(rayo) || (cerca && v.contiene(cerca))) {
      this.iniciarAgarre(f);
      this.vibrar(f, 0.6, 40);
    }
  }

  xrFin(f) {
    if (f.panel) {
      f.panel.soltar();
      f.panel = null;
    }
    this.soltarAgarre(f.i);
  }

  matrizEntrada(f) {
    return f.ctrl.matrixWorld;
  }

  iniciarAgarre(f) {
    const v = this.app.valvula();
    v.raiz.updateMatrixWorld(true);
    const desfase = new THREE.Matrix4().copy(this.matrizEntrada(f)).invert().multiply(v.raiz.matrixWorld);
    this.agarres.set(f.i, { f, desfase });
    if (this.agarres.size === 2) this.iniciarDosManos();
  }

  soltarAgarre(i) {
    if (!this.agarres.has(i)) return;
    this.agarres.delete(i);
    this.dosManos = null;
    // Si queda una mano agarrando, recalcula su desfase para que no salte.
    for (const g of this.agarres.values()) {
      const v = this.app.valvula();
      g.desfase = new THREE.Matrix4().copy(this.matrizEntrada(g.f)).invert().multiply(v.raiz.matrixWorld);
    }
  }

  posicion(f) {
    return new THREE.Vector3().setFromMatrixPosition(this.matrizEntrada(f));
  }

  iniciarDosManos() {
    const [a, b] = [...this.agarres.values()].map((g) => g.f);
    const v = this.app.valvula();
    const pa = this.posicion(a);
    const pb = this.posicion(b);
    this.dosManos = {
      a,
      b,
      d0: Math.max(pa.distanceTo(pb), 0.01),
      dir0: pb.clone().sub(pa).normalize(),
      medio0: pa.clone().add(pb).multiplyScalar(0.5),
      pos0: v.raiz.position.clone(),
      quat0: v.raiz.quaternion.clone(),
      escala0: v.raiz.scale.x,
    };
  }

  /** Aplica una manipulación a dos manos a partir de dos posiciones (también la usa el gauntlet). */
  aplicarDosManos(pa, pb) {
    const s = this.dosManos;
    const v = this.app.valvula();
    const escala = THREE.MathUtils.clamp((s.escala0 * pa.distanceTo(pb)) / s.d0, ESCALA_MIN, ESCALA_MAX);
    const dir = pb.clone().sub(pa).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(s.dir0, dir);
    const medio = pa.clone().add(pb).multiplyScalar(0.5);
    v.raiz.quaternion.copy(q).multiply(s.quat0);
    v.raiz.scale.setScalar(escala);
    v.raiz.position.copy(s.pos0).sub(s.medio0).multiplyScalar(escala / s.escala0).applyQuaternion(q).add(medio);
  }

  actualizar() {
    const xr = this.app.renderer.xr.isPresenting;
    if (!xr) {
      this.orbita.update();
      for (const f of this.fuentes) f.cursor.visible = false;
      return;
    }
    const v = this.app.valvula();
    // Manipulación
    if (this.dosManos && v) this.aplicarDosManos(this.posicion(this.dosManos.a), this.posicion(this.dosManos.b));
    else if (this.agarres.size === 1 && v) {
      const g = [...this.agarres.values()][0];
      const m = new THREE.Matrix4().copy(this.matrizEntrada(g.f)).multiply(g.desfase);
      const esc = v.raiz.scale.clone();
      m.decompose(v.raiz.position, v.raiz.quaternion, new THREE.Vector3());
      v.raiz.scale.copy(esc);
    }
    // Rayos, cursor y hover de paneles
    const hoverPorPanel = new Map();
    for (const f of this.fuentes) {
      if (f.esMano) f.manoVisual.actualizar();
      if (!f.fuente) {
        f.linea.visible = false;
        f.cursor.visible = false;
        continue;
      }
      const rayo = this.rayoDe(f);
      const golpe = this.golpePanel(rayo);
      let dist = 0.6;
      if (golpe) {
        dist = golpe.distancia;
        hoverPorPanel.set(golpe.panel, golpe.uv);
        f.cursor.position.copy(golpe.punto);
        f.cursor.quaternion.copy(golpe.panel.malla.getWorldQuaternion(new THREE.Quaternion()));
        f.cursor.visible = true;
        if (f.panel === golpe.panel) golpe.panel.mover(golpe.uv);
      } else {
        const p = v?.intersecta(rayo);
        f.cursor.visible = false;
        if (p) dist = p.distanceTo(rayo.origin);
      }
      f.linea.visible = !this.agarres.has(f.i);
      f.linea.scale.z = dist;
    }
    for (const p of this.app.paneles()) p.sobre(hoverPorPanel.get(p) ?? null);
  }
}
