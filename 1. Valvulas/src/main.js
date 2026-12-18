// Gemelo digital WebXR de las electroválvulas ISO 15407-1 (VSVA / VSPA / VSCS).
// Modos: escritorio (ratón), VR inmersiva y MR passthrough (immersive-ar) sobre la mesa.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { iniciarCargador, ValvulaVirtual } from './visor/valvula.js';
import { Entrada } from './visor/entrada.js';
import { Interfaz } from './visor/interfaz.js';
import { Quiz } from './visor/quiz.js';
import { DETALLES } from './nucleo/detalle.js';

const BASE = import.meta.env.BASE_URL;
const T0 = performance.now();
const parametros = new URLSearchParams(location.search);

// Emulador WebXR (Immersive Web Emulation Runtime de Meta) solo si se pide en la URL:
// ?emulador=quest3 — lo usa el gauntlet en Chrome de escritorio.
let dispositivoEmulado = null;
if (parametros.get('emulador')) {
  const { XRDevice, metaQuest3 } = await import('iwer');
  dispositivoEmulado = new XRDevice(metaQuest3, { stereoEnabled: parametros.has('estereo') });
  dispositivoEmulado.installRuntime({ forceInstall: true });
}

const datos = await fetch(`${BASE}data/valvulas.json`).then((r) => r.json());
const refs = Object.values(datos.referencias).sort((a, b) => (b.estacion ? 1 : 0) - (a.estacion ? 1 : 0) || a.codigo.localeCompare(b.codigo));
const porArticulo = new Map(refs.map((r) => [r.articulo, r]));

// ───────── Escena ─────────
const lienzo = document.getElementById('lienzo');
const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.localClippingEnabled = true;
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local-floor');
renderer.xr.setFoveation(1);
iniciarCargador(renderer);

const escena = new THREE.Scene();
const FONDO = new THREE.Color('#1b222b');
escena.background = FONDO;
const pmrem = new THREE.PMREMGenerator(renderer);
escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
escena.add(new THREE.HemisphereLight('#ffffff', '#3a4250', 0.9));
const sol = new THREE.DirectionalLight('#ffffff', 1.6);
sol.position.set(0.8, 2.4, 1.2);
escena.add(sol);

const camara = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.01, 50);
escena.add(camara);

// Entorno virtual (se oculta en MR): suelo y mesa de trabajo.
const entorno = new THREE.Group();
entorno.name = 'entorno';
const suelo = new THREE.Mesh(new THREE.CircleGeometry(4, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2a323d', roughness: 0.95 }));
entorno.add(suelo);
const mesa = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.04, 0.7), new THREE.MeshStandardMaterial({ color: '#59616b', roughness: 0.7, metalness: 0.1 }));
mesa.position.set(0, 0.93, -0.5);
entorno.add(mesa);
escena.add(entorno);

// Plataforma de trabajo: punto de apoyo de la válvula y los paneles a su alrededor.
const rig = new THREE.Group();
rig.name = 'rig';
escena.add(rig);
const HOGAR_VR = new THREE.Vector3(0, 0.95, -0.5);
rig.position.copy(HOGAR_VR);
const ESCALA = { escritorio: 2.5, vr: 2.5, ar: 1.5 };
const DISPOSICION_XR = {
  controles: { p: [-0.58, 0.3, -0.1], ry: 0.55 },
  lateral: { p: [0.62, 0.33, -0.1], ry: -0.55 },
  quiz: { p: [0, 0.52, -0.32], ry: 0 },
};

// ───────── Estado de la aplicación ─────────
const app = {
  renderer,
  escena,
  camara,
  datos,
  refs,
  ref: null,
  valvula: null,
  modo: 'escritorio',
  quiz: new Quiz(),
  colocando: false,
};

const interfaz = new Interfaz(app);
const entrada = new Entrada({
  renderer,
  escena,
  camara,
  paneles: () => interfaz.paneles,
  valvula: () => app.valvula,
  alPuerto: (k) => responderPuerto(k),
  quizEsperaPuerto: () => app.quiz.activo && app.quiz.pregunta?.tipo === 'puerto' && !app.quiz.respondida,
  alSeleccionLibre: () => colocarEnReticula(),
});

function alturaBase(v) {
  // La válvula se apoya por la placa base esquemática.
  return -v.cajaLocal.min.y * v.raiz.scale.x + 0.002;
}

function poseInicial(v) {
  const e = ESCALA[app.modo];
  v.raiz.scale.setScalar(e);
  v.raiz.quaternion.identity();
  v.raiz.position.copy(rig.position);
  v.raiz.position.y += v.cajaLocal.isEmpty() ? 0.06 : alturaBase(v);
  v.raiz.quaternion.copy(rig.quaternion);
}

app.seleccionar = async (articulo) => {
  const ref = porArticulo.get(String(articulo));
  if (!ref) throw new Error(`Referencia desconocida: ${articulo}`);
  // Referencia con modelo detallado (despiece CAD): mismo modelo de catálogo, otra geometría
  const det = DETALLES[ref.articulo];
  const modelo = det ? { ...datos.modelos[ref.modelo], id: det.modelo, detalle: true } : datos.modelos[ref.modelo];
  const anterior = app.valvula;
  const v = new ValvulaVirtual(ref, modelo, datos);
  if (anterior) {
    v.explosion = anterior.explosion;
    v.corte = { ...anterior.corte };
    v.flujoVisible = anterior.flujoVisible;
  }
  app.ref = ref;
  app.valvula = v;
  await v.cargar(() => {
    escena.add(v.raiz);
    if (anterior) {
      v.raiz.position.copy(anterior.raiz.position);
      v.raiz.quaternion.copy(anterior.raiz.quaternion);
      v.raiz.scale.copy(anterior.raiz.scale);
      v.raiz.position.y += alturaBase(v) - alturaBase(anterior);
      anterior.desechar();
    } else poseInicial(v);
    v.aplicarEstado();
    if (app.quiz.activo) app.quiz.nueva(ref);
    interfaz.refrescar();
    if (app.modo === 'escritorio') entrada.orbita.target.copy(centroValvula());
  });
  interfaz.refrescar();
  return ref;
};

function centroValvula() {
  const v = app.valvula;
  v.raiz.updateMatrixWorld(true);
  return v.cajaLocal.getCenter(new THREE.Vector3()).applyMatrix4(v.raiz.matrixWorld);
}

app.alternarSenal = (s) => {
  const v = app.valvula;
  if (!v?.sim.activa) return;
  v.setSenal(s, !v.sim.senales[s]);
  v.aplicarEstado();
  interfaz.refrescar();
};
app.explotar = (t) => {
  app.valvula?.setExplosion(t);
  interfaz.controles.sucio = true;
};
app.cortar = (activo, pos) => {
  app.valvula?.setCorte(activo, pos ?? app.valvula.corte.pos);
  interfaz.construirControles();
};
app.verFlujo = (on) => {
  if (app.valvula) app.valvula.flujoVisible = on;
  interfaz.construirControles();
};
app.reiniciar = () => {
  const v = app.valvula;
  if (!v) return;
  v.sim.reiniciar();
  v.setExplosion(0);
  v.setCorte(false, 0.5);
  v.flujoVisible = true;
  interfaz.refrescar();
};
app.vistaInicial = () => {
  if (!app.valvula) return;
  if (app.modo !== 'ar') rig.position.copy(HOGAR_VR);
  poseInicial(app.valvula);
  if (app.modo === 'escritorio') vistaEscritorio();
};
app.alternarQuiz = () => {
  if (app.quiz.activo) app.quiz.terminar();
  else app.quiz.iniciar(app.ref);
  interfaz.refrescar();
};
app.responderQuiz = (i) => {
  const r = app.quiz.responder(i);
  if (r?.demo) demostrar(r.demo);
  interfaz.refrescar();
};
app.siguientePregunta = () => {
  app.quiz.nueva(app.ref);
  interfaz.refrescar();
};
function responderPuerto(k) {
  const r = app.quiz.responder(k);
  if (!r) return;
  app.valvula.resaltarPuerto(app.quiz.pregunta.correcta, true, 4);
  interfaz.refrescar();
}

/** Tras responder, se enseña lo que pasa: activar la señal y soltarla. */
function demostrar(s) {
  const v = app.valvula;
  v.sim.reiniciar();
  v.setSenal(s, true);
  interfaz.refrescar();
  const espera = () => (v.sim.enMovimiento ? setTimeout(espera, 200) : setTimeout(() => (v.setSenal(s, false), interfaz.refrescar()), 1200));
  setTimeout(espera, 300);
}

// ───────── Disposición de paneles ─────────
function vistaEscritorio() {
  const c = app.valvula ? centroValvula() : rig.position.clone();
  camara.position.set(c.x, c.y + 0.16, c.z + 0.5);
  entrada.orbita.target.copy(c);
  entrada.orbita.update();
}

function disponerPaneles() {
  for (const p of interfaz.paneles) {
    p.malla.material.depthTest = app.modo !== 'escritorio';
    p.malla.renderOrder = app.modo === 'escritorio' ? 50 : 10;
  }
  if (app.modo === 'escritorio') {
    const d = 1;
    const hh = Math.tan(THREE.MathUtils.degToRad(camara.fov / 2)) * d;
    const hw = hh * camara.aspect;
    const s = Math.min(1, (2 * hh - 0.06) / 0.86, (2 * hw - 0.08) / 1.75);
    const poner = (p, x, y) => {
      camara.add(p.malla);
      p.malla.position.set(x, y, -d);
      p.malla.rotation.set(0, 0, 0);
      p.malla.scale.setScalar(s);
    };
    poner(interfaz.controles, -hw + 0.02 + 0.21 * s, hh - 0.02 - 0.32 * s);
    poner(interfaz.lateral, hw - 0.02 - 0.3 * s, hh - 0.02 - 0.43 * s);
    poner(interfaz.quiz, 0, -hh + 0.1 + 0.26 * s);
  } else {
    for (const [id, l] of Object.entries(DISPOSICION_XR)) {
      const p = interfaz[id];
      rig.add(p.malla);
      p.malla.position.set(...l.p);
      p.malla.rotation.set(id === 'quiz' ? -0.12 : 0, l.ry, 0);
      p.malla.scale.setScalar(1);
    }
  }
}

addEventListener('resize', () => {
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  disponerPaneles();
});

// ───────── Sesiones XR ─────────
const btnVR = document.getElementById('btnVR');
const btnAR = document.getElementById('btnAR');
let fuenteHit = null;
const reticula = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.065, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#2fbf71' }));
reticula.matrixAutoUpdate = false;
reticula.visible = false;
escena.add(reticula);

async function soporte() {
  const xr = navigator.xr;
  const vr = xr ? await xr.isSessionSupported('immersive-vr').catch(() => false) : false;
  const ar = xr ? await xr.isSessionSupported('immersive-ar').catch(() => false) : false;
  btnVR.disabled = !vr;
  btnAR.disabled = !ar;
  if (!xr) btnVR.textContent = 'WebXR no disponible (usa HTTPS)';
  return { vr, ar };
}

app.entrarXR = async (modo) => {
  const s = await navigator.xr.requestSession(modo === 'ar' ? 'immersive-ar' : 'immersive-vr', {
    requiredFeatures: ['local-floor'],
    optionalFeatures: ['hand-tracking', 'hit-test', 'bounded-floor'],
  });
  app.modo = modo;
  s.addEventListener('end', salirXR);
  await renderer.xr.setSession(s);
  entorno.visible = modo === 'vr';
  escena.background = modo === 'ar' ? null : FONDO;
  rig.position.copy(HOGAR_VR);
  rig.rotation.set(0, 0, 0);
  disponerPaneles();
  if (app.valvula) poseInicial(app.valvula);
  interfaz.refrescar();
  if (modo === 'ar') {
    app.colocando = true;
    try {
      const espacio = await s.requestReferenceSpace('viewer');
      fuenteHit = await s.requestHitTestSource?.({ space: espacio });
    } catch {
      fuenteHit = null;
    }
    // Sin detección de superficies: se coloca delante del usuario a los 2 s.
    setTimeout(() => app.colocando && !reticula.visible && colocarDelante(), 2000);
  }
  return s;
};

function salirXR() {
  app.modo = 'escritorio';
  fuenteHit = null;
  reticula.visible = false;
  app.colocando = false;
  entorno.visible = true;
  escena.background = FONDO;
  rig.position.copy(HOGAR_VR);
  rig.rotation.set(0, 0, 0);
  disponerPaneles();
  if (app.valvula) poseInicial(app.valvula);
  vistaEscritorio();
  interfaz.refrescar();
}

function orientarHaciaUsuario(pos) {
  const cam = new THREE.Vector3();
  renderer.xr.getCamera().getWorldPosition(cam);
  rig.position.copy(pos);
  rig.rotation.set(0, Math.atan2(cam.x - pos.x, cam.z - pos.z), 0);
}

function colocarEnReticula() {
  if (!app.colocando || !reticula.visible) return false;
  orientarHaciaUsuario(new THREE.Vector3().setFromMatrixPosition(reticula.matrix));
  finColocar();
  return true;
}

function colocarDelante() {
  const xrCam = renderer.xr.getCamera();
  const p = new THREE.Vector3();
  xrCam.getWorldPosition(p);
  const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(xrCam.getWorldQuaternion(new THREE.Quaternion()));
  dir.y = 0;
  dir.normalize();
  orientarHaciaUsuario(p.clone().addScaledVector(dir, 0.5).add(new THREE.Vector3(0, -0.45, 0)));
  finColocar();
}

function finColocar() {
  app.colocando = false;
  reticula.visible = false;
  if (app.valvula) poseInicial(app.valvula);
  interfaz.refrescar();
}

app.recolocar = () => {
  app.colocando = true;
  interfaz.refrescar();
  setTimeout(() => app.colocando && !reticula.visible && colocarDelante(), 2000);
};

btnVR.addEventListener('click', () => app.entrarXR('vr'));
btnAR.addEventListener('click', () => app.entrarXR('ar'));

// ───────── Bucle ─────────
const reloj = new THREE.Clock();
const tiemposCuadro = [];
renderer.setAnimationLoop((t, frame) => {
  const dt = Math.min(reloj.getDelta(), 0.1);
  tiemposCuadro.push(dt);
  if (tiemposCuadro.length > 240) tiemposCuadro.shift();
  if (frame && fuenteHit && app.colocando) {
    const res = frame.getHitTestResults(fuenteHit);
    const pose = res[0]?.getPose(renderer.xr.getReferenceSpace());
    reticula.visible = !!pose;
    if (pose) reticula.matrix.fromArray(pose.transform.matrix);
  }
  entrada.actualizar();
  if (app.valvula) {
    const enMov = app.valvula.sim.enMovimiento;
    const aristas = app.modo === 'escritorio' && app.aristas !== false;
    if (app.valvula.verAristas !== aristas) {
      app.valvula.verAristas = aristas;
      app.valvula.aplicarEstado();
    }
    app.valvula.actualizar(dt);
    if (enMov) interfaz.controles.sucio = true;
    if (enMov !== app.valvula.sim.enMovimiento) interfaz.refrescar();
  }
  for (const p of interfaz.paneles) p.actualizar();
  renderer.render(escena, camara);
});

// ───────── Arranque ─────────
disponerPaneles();
await soporte();
const inicial = parametros.get('ref') ?? refs.find((r) => r.estacion)?.articulo ?? refs[0].articulo;
await app.seleccionar(inicial);
vistaEscritorio();
document.getElementById('carga').classList.add('oculto');

// ───────── API para pruebas (gauntlet) ─────────
window.__gemelo = {
  version: 1,
  tCarga_ms: performance.now(),
  app,
  interfaz,
  entrada,
  dispositivo: dispositivoEmulado,
  THREE,
  seleccionar: async (a) => {
    await app.seleccionar(a);
    // espera a que estén los tres niveles
    for (let i = 0; i < 200 && app.valvula.nivelesCargados.length < 3; i++) await new Promise((r) => setTimeout(r, 50));
    return app.valvula.nivelesCargados;
  },
  estado: () => {
    const v = app.valvula;
    return {
      articulo: app.ref.articulo,
      modelo: app.ref.modelo,
      funcion: app.ref.funcion,
      senales: { ...v.sim.senales },
      objetivo: { ...v.sim.objetivo },
      desplazamiento: { ...v.sim.desplazamiento },
      enMovimiento: v.sim.enMovimiento,
      flujos: v.sim.conexiones().flujos,
      flujoVisible: v.flujo?.malla.visible ?? false,
      particulas: v.flujo?.malla.count ?? 0,
      explosion: v.explosion,
      corte: { ...v.corte },
      nivelLOD: v.nivelActual,
      niveles: v.nivelesCargados,
      ledEncendido: Object.fromEntries(['14', '12'].map((s) => [s, v.partes(`led_${s}`).some((p) => p.material.emissiveIntensity > 0)])),
      posSpool: Object.fromEntries(['spool', 'spool_14', 'spool_12'].map((n) => [n, v.partes(n).filter((p) => p.parent.visible).map((p) => +((p.position.x - p.userData.base.x) * 1000).toFixed(3))])),
      pose: { p: v.raiz.position.toArray(), q: v.raiz.quaternion.toArray(), s: v.raiz.scale.x },
      modo: app.modo,
      quiz: { activo: app.quiz.activo, pregunta: app.quiz.pregunta, aciertos: app.quiz.aciertos, total: app.quiz.total },
    };
  },
  esperarReposo: async (max = 20000) => {
    const t = performance.now();
    while (app.valvula.sim.enMovimiento && performance.now() - t < max) await new Promise((r) => setTimeout(r, 30));
    return !app.valvula.sim.enMovimiento;
  },
  /** Pulsa un widget de un panel como lo haría un puntero (por su centro). */
  pulsar: (panelId, widgetId) => {
    const p = interfaz[panelId];
    const w = p.buscar(widgetId);
    if (!w) throw new Error(`No existe el widget ${panelId}/${widgetId}`);
    const uv = { x: (w.x + w.w * (w.tipo === 'deslizador' ? 0.5 : 0.5)) / p.anchoMm, y: 1 - (w.y + w.h / 2) / p.altoMm };
    p.pulsar(uv);
    p.soltar();
    return true;
  },
  /** Centro de un widget en coordenadas del mundo (para apuntar con un mando emulado). */
  centroWidget: (panelId, widgetId, fraccionX = 0.5) => {
    const p = interfaz[panelId];
    const w = p.buscar(widgetId);
    const x = (w.x + w.w * fraccionX) / p.anchoMm - 0.5;
    const y = 0.5 - (w.y + w.h / 2) / p.altoMm;
    p.malla.updateMatrixWorld(true);
    return new THREE.Vector3(x * p.ancho, y * p.alto, 0).applyMatrix4(p.malla.matrixWorld).toArray();
  },
  centroValvula: () => centroValvula().toArray(),
  posZonaPuerto: (k, donde = 'salida') => {
    const z = app.valvula.zonas.getObjectByName(`zona_puerto_${k}_${donde}`);
    z.updateMatrixWorld(true);
    return new THREE.Vector3().setFromMatrixPosition(z.matrixWorld).toArray();
  },
  rendimiento: () => {
    const media = tiemposCuadro.reduce((a, b) => a + b, 0) / Math.max(1, tiemposCuadro.length);
    const i = renderer.info;
    return { drawCalls: i.render.calls, triangulos: i.render.triangles, geometrias: i.memory.geometries, texturas: i.memory.textures, fps: media ? 1 / media : 0, presentando: renderer.xr.isPresenting };
  },
  /** Tamaño de letra mínimo de cada panel en dmm visto desde los ojos (1,6 m) en la disposición XR. */
  legibilidad: () => {
    const ojo = new THREE.Vector3(0, 1.6, 0);
    return interfaz.paneles.map((p) => {
      p.dibujar();
      const l = DISPOSICION_XR[p.id];
      const centro = new THREE.Vector3(...l.p).add(HOGAR_VR);
      const d = centro.distanceTo(ojo);
      return { panel: p.id, fuenteMinMm: p.fuenteMinUsada, distancia_m: +d.toFixed(3), dmm: +(p.fuenteMinUsada / d).toFixed(1) };
    });
  },
};
window.__gemelo.listo = true;
