// Válvula virtual: carga los GLB (LOD progresivo), gestiona explosión, corte, corredera
// animada, LED, placa de identificación, flujo de aire y zonas de puerto para el quiz.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { SimuladorValvula } from '../nucleo/simulador.js';
import { puertosValvula } from '../nucleo/geometria.js';
import { Flujo } from './flujo.js';
import { puertosDetalle } from '../nucleo/detalle.js';
import { Etiquetas } from './etiquetas.js';

const BASE = import.meta.env?.BASE_URL ?? '/';
let cargador = null;
const cache = new Map(); // `${modelo}/${nivel}` → Promise<THREE.Group>

export function iniciarCargador(renderer) {
  const ktx2 = new KTX2Loader().setTranscoderPath(`${BASE}node_modules/three/examples/jsm/libs/basis/`).detectSupport(renderer);
  cargador = new GLTFLoader().setKTX2Loader(ktx2).setMeshoptDecoder(MeshoptDecoder);
  return cargador;
}

export function cargarNivel(modelo, nivel) {
  const clave = `${modelo}/${nivel}`;
  if (!cache.has(clave)) cache.set(clave, cargador.loadAsync(`${BASE}models/${modelo}/LOD${nivel}.glb`).then((g) => g.scene));
  return cache.get(clave);
}

// Distancia de cambio de nivel (m) a escala 1; se multiplica por la escala de la válvula.
const DIST_LOD = { 0: 0, 1: 0.45, 2: 1.1 };

const NOMBRES_PUERTO = {
  1: 'alimentación de aire',
  2: 'salida de trabajo 2',
  4: 'salida de trabajo 4',
  3: 'escape 3',
  5: 'escape 5',
  12: 'aire de pilotaje 12',
  14: 'aire de pilotaje 14',
};
export { NOMBRES_PUERTO };

function texturaPlaca(ref) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#f1eee4';
  x.fillRect(0, 0, 1024, 256);
  x.fillStyle = '#1a1d22';
  x.font = '700 92px system-ui, sans-serif';
  x.textBaseline = 'middle';
  let tam = 92;
  while (x.measureText(ref.codigo).width > 980 && tam > 40) x.font = `700 ${(tam -= 4)}px system-ui, sans-serif`;
  x.fillText(ref.codigo, 22, 88);
  x.font = '500 64px system-ui, sans-serif';
  const extra = [ref.tension, ref.presionTrabajo_bar ? `${ref.presionTrabajo_bar.min}…${ref.presionTrabajo_bar.max} bar` : null].filter(Boolean).join('  ');
  x.fillText(`${ref.articulo}   ${extra}`, 22, 192);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function materialCorte(m) {
  // Caras traseras visibles a través del corte: se pintan con rayado rojo (tapa de sección).
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <dithering_fragment>',
      `#include <dithering_fragment>
      if (!gl_FrontFacing) {
        float r = step(0.5, fract((gl_FragCoord.x + gl_FragCoord.y) / 14.0));
        gl_FragColor = vec4(mix(vec3(0.62, 0.12, 0.10), vec3(0.93, 0.42, 0.30), r), 1.0);
      }`,
    );
  };
  m.customProgramCacheKey = () => 'corte';
  // Caras traseras solo con el corte activo: sin corte, por las holguras no debe verse rayado.
  m.userData.conCorte = true;
  m.side = THREE.FrontSide;
}

export class ValvulaVirtual {
  constructor(ref, modelo, datos) {
    this.ref = ref;
    this.modelo = modelo;
    this.datos = datos;
    this.raiz = new THREE.Group();
    this.raiz.name = `valvula_${ref.articulo}`;
    this.lod = new THREE.LOD();
    this.lod.name = 'lod';
    this.lod.autoUpdate = true;
    this.raiz.add(this.lod);
    this.niveles = {};
    this.planoLocal = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
    this.planoMundo = new THREE.Plane();
    this.explosion = 0;
    this.corte = { activo: false, pos: 0.5 };
    this.flujoVisible = true;
    this.sim = new SimuladorValvula(ref, datos);
    this.puertos = modelo.detalle ? puertosDetalle(datos) : puertosValvula(modelo, datos);
    this.verAristas = true;
    this.materialAristas = new THREE.LineBasicMaterial({ color: '#0b0d10', transparent: true, opacity: 0.85, clippingPlanes: [this.planoMundo] });
    this.etiquetas = modelo.detalle ? new Etiquetas(this.raiz, () => this.niveles[this.nivelActual]?.partes ?? []) : null;
    this.flujo = this.puertos ? new Flujo(this.puertos) : null;
    if (this.flujo) this.raiz.add(this.flujo.malla);
    this.texturaPlaca = texturaPlaca(ref);
    this.zonas = new THREE.Group();
    this.zonas.name = 'zonas_puerto';
    this.raiz.add(this.zonas);
    this.crearZonas();
    this.cajaLocal = new THREE.Box3();
    this.resaltado = null;
  }

  crearZonas() {
    if (!this.puertos) return;
    const mat = new THREE.MeshBasicMaterial({ color: '#2fbf71', transparent: true, opacity: 0.55, depthTest: false });
    for (const [k, p] of Object.entries(this.puertos.puertos)) {
      for (const [donde, pos, r] of [
        ['salida', p.salida, 5],
        ['interfaz', p.interfaz, 2.6],
      ]) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(r * 0.001, 16, 12), mat.clone());
        m.position.set(pos[0] * 0.001, pos[1] * 0.001, pos[2] * 0.001);
        m.name = `zona_puerto_${k}_${donde}`;
        m.userData.puerto = k;
        m.userData.donde = donde;
        m.material.visible = false; // invisible pero detectable por el rayo
        m.renderOrder = 30;
        this.zonas.add(m);
      }
    }
  }

  /** Marca en verde (ok) o rojo un puerto durante unos segundos. */
  resaltarPuerto(k, ok = true, segundos = 2.5) {
    for (const z of this.zonas.children) {
      const es = z.userData.puerto === k;
      z.material.visible = es;
      if (es) z.material.color.set(ok ? '#2fbf71' : '#e5484d');
    }
    this.resaltado = { hasta: performance.now() + segundos * 1000 };
  }

  async cargar(alListo) {
    // Primero el nivel más ligero (primera imagen rápida) y luego los detallados.
    const n2 = await cargarNivel(this.modelo.id, 2);
    this.agregarNivel(n2, 2);
    alListo?.();
    const [n1, n0] = await Promise.all([cargarNivel(this.modelo.id, 1), cargarNivel(this.modelo.id, 0)]);
    if (this.desechada) return;
    this.agregarNivel(n1, 1);
    this.agregarNivel(n0, 0);
  }

  agregarNivel(escenaBase, nivel) {
    const escena = escenaBase.clone(true);
    escena.name = `LOD${nivel}`;
    const partes = [];
    escena.traverse((o) => {
      if (!o.isMesh) return;
      const u = o.userData;
      o.userData.base = o.position.clone();
      o.userData.escalaBase = o.scale.clone();
      const mat = o.material.clone();
      if (u.material === 'placa') {
        mat.map = this.texturaPlaca;
        mat.color.set('#ffffff');
      }
      if (!u.interno && !['placa', 'marca'].includes(u.material)) materialCorte(mat);
      if (!u.interno || u.material === 'canal') mat.clippingPlanes = [this.planoMundo];
      if (u.material === 'base') {
        mat.transparent = true;
        mat.depthWrite = false;
      }
      o.material = mat;
      partes.push(o);
    });
    // Correderas: solo la de la función de esta referencia.
    escena.traverse((o) => {
      if (o.name?.startsWith('corredera_') && !o.isMesh) {
        const fns = o.children[0]?.userData?.funciones ?? [];
        o.visible = !this.ref.funcion || fns.includes(this.ref.funcion);
      }
    });
    // Modelo detallado: aristas vivas en negro (lectura de plano CAD) en LOD0 y LOD1
    if (this.modelo.detalle && nivel <= 1)
      for (const o of partes) {
        if (['marca', 'placa', 'canal', 'led'].includes(o.userData.material)) continue;
        const l = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 32), this.materialAristas);
        l.name = 'aristas';
        l.raycast = () => {};
        o.add(l);
      }
    this.niveles[nivel] = { escena, partes };
    // Reordenar niveles del LOD
    this.lod.levels.length = 0;
    this.lod.clear();
    for (const k of [0, 1, 2]) if (this.niveles[k]) this.lod.addLevel(this.niveles[k].escena, DIST_LOD[k]);
    if (nivel === 2) this.cajaLocal.setFromObject(escena, true);
    this.aplicarEstado();
  }

  get nivelesCargados() {
    return Object.keys(this.niveles).map(Number);
  }

  partes(nombre) {
    const res = [];
    for (const n of Object.values(this.niveles)) for (const p of n.partes) if (p.name === nombre) res.push(p);
    return res;
  }

  setExplosion(t) {
    this.explosion = t;
    this.aplicarEstado();
  }

  setCorte(activo, pos = this.corte.pos) {
    this.corte = { activo, pos };
    this.aplicarEstado();
  }

  setSenal(s, v) {
    this.sim.setSenal(s, v);
  }

  aplicarEstado() {
    const K = 0.0014; // m por mm de dirección de explosión
    const d = this.sim.desplazamiento;
    for (const n of Object.values(this.niveles)) {
      for (const p of n.partes) {
        const u = p.userData;
        const e = u.explotar ?? [0, 0, 0];
        p.position.set(u.base.x + e[0] * K * this.explosion, u.base.y + e[1] * K * this.explosion, u.base.z + e[2] * K * this.explosion);
        if (u.movil && !u.movil.startsWith('muelle')) p.position.x += (d[u.movil] ?? 0) * 0.001;
        if (u.movil?.startsWith('muelle')) this.comprimirMuelle(p, d);
        if (u.movilSenal) {
          const on = this.sim.senales[u.movilSenal.senal] ? 1 : 0;
          const [ex, ey, ez] = u.movilSenal.eje;
          const k = on * u.movilSenal.mm * 0.001;
          p.position.x += ex * k;
          p.position.y += ey * k;
          p.position.z += ez * k;
        }
        for (const h of p.children) if (h.name === 'aristas') h.visible = this.verAristas;
        if (p.material.userData.conCorte) p.material.side = this.corte.activo ? THREE.DoubleSide : THREE.FrontSide;
        if (u.material === 'canal') p.visible = this.corte.activo;
        if (p.name.startsWith('led_')) {
          const on = this.sim.senales[p.name.slice(4)];
          p.material.emissive.set(on ? '#ffb300' : '#000000');
          p.material.emissiveIntensity = on ? 4 : 0;
        }
        if (p.name.startsWith('bobina_')) {
          const on = this.sim.senales[p.name.slice(7)];
          p.material.emissive.set(on ? '#ff5a1f' : '#000000');
          p.material.emissiveIntensity = on ? 0.6 : 0;
        }
      }
    }
  }

  comprimirMuelle(p, d) {
    // El nodo lleva la escala/traslación de la cuantización: el pivote se calcula en el
    // sistema del padre para que el extremo fijo del muelle no se mueva.
    const g = p.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    const bb = g.boundingBox;
    const sx = p.userData.escalaBase.x;
    const L = (bb.max.x - bb.min.x) * sx;
    const despl = (d.spool ?? 0) * 0.001;
    let s = 1;
    let pivLocal = bb.max.x;
    if (p.name === 'muelle_14') {
      pivLocal = bb.min.x;
      if (despl < 0) s = (L + despl) / L;
    } else if (despl > 0) s = (L - despl) / L;
    s = Math.max(0.3, s);
    const pivote = p.position.x + sx * pivLocal;
    p.scale.x = sx * s;
    p.position.x = pivote - p.scale.x * pivLocal;
  }

  /** Por cuadro: animación, plano de corte, flujo, LOD según escala. */
  actualizar(dt) {
    if (this.sim.enMovimiento) {
      this.sim.paso(dt);
      this.aplicarEstado();
    }
    this.raiz.updateMatrixWorld(true);
    const ancho = this.cajaLocal.isEmpty() ? 0.05 : this.cajaLocal.max.z - this.cajaLocal.min.z;
    const z0 = this.cajaLocal.isEmpty() ? 0 : this.cajaLocal.min.z;
    if (this.corte.activo) {
      this.planoLocal.set(new THREE.Vector3(0, 0, -1), z0 + ancho * this.corte.pos);
    } else this.planoLocal.set(new THREE.Vector3(0, 0, -1), 1e6);
    this.planoMundo.copy(this.planoLocal).applyMatrix4(this.raiz.matrixWorld);
    const escala = this.raiz.scale.x;
    this.lod.levels.forEach((l) => {
      const k = this.nivelesCargados.find((n) => this.niveles[n].escena === l.object);
      l.distance = DIST_LOD[k] * escala;
    });
    if (this.flujo) {
      this.flujo.establecer(this.sim.conexiones().flujos);
      this.flujo.actualizar(dt, this.flujoVisible && this.explosion < 0.05);
    }
    this.etiquetas?.setVisible(this.explosion > 0.3);
    if (this.resaltado && performance.now() > this.resaltado.hasta) {
      for (const z of this.zonas.children) z.material.visible = false;
      this.resaltado = null;
    }
  }

  /** Nivel de detalle mostrado ahora. */
  get nivelActual() {
    const i = this.lod.getCurrentLevel();
    const obj = this.lod.levels[i]?.object;
    return Number(Object.keys(this.niveles).find((k) => this.niveles[k].escena === obj));
  }

  /** Intersección del rayo con la caja de la válvula (para agarrar). */
  intersecta(rayo) {
    if (this.cajaLocal.isEmpty()) return null;
    const inv = new THREE.Matrix4().copy(this.raiz.matrixWorld).invert();
    const r = rayo.clone().applyMatrix4(inv);
    const caja = this.cajaLocal.clone().expandByScalar(0.004 + 0.012 * this.explosion);
    const p = r.intersectBox(caja, new THREE.Vector3());
    if (!p) return null;
    return p.applyMatrix4(this.raiz.matrixWorld);
  }

  contiene(puntoMundo, margen = 0.03) {
    if (this.cajaLocal.isEmpty()) return false;
    const inv = new THREE.Matrix4().copy(this.raiz.matrixWorld).invert();
    const p = puntoMundo.clone().applyMatrix4(inv);
    return this.cajaLocal.clone().expandByScalar(margen / this.raiz.scale.x).containsPoint(p);
  }

  desechar() {
    this.desechada = true;
    this.raiz.removeFromParent();
    for (const n of Object.values(this.niveles)) for (const p of n.partes) p.material.dispose();
    this.texturaPlaca.dispose();
    this.etiquetas?.desechar();
    this.materialAristas.dispose();
  }
}
