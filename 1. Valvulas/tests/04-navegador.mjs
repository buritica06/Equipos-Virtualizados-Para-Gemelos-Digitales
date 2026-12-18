// Fase 4.4–4.6 — En Chrome con el emulador WebXR de Meta (IWER, perfil Quest 3):
// rendimiento (presupuesto Quest 3S), pruebas de humo de cada función y capturas.
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { TABLA_CATALOGO } from '../src/nucleo/funciones.js';

export const fase = '4–6. Navegador y WebXR';
const PRESUPUESTO = { drawCalls: 150, triangulos: 500000, cargaMs: 5000 };

// Utilidades inyectadas en la página (usan el THREE del propio visor).
const AYUDAS = () => {
  const g = window.__gemelo;
  const T = g.THREE;
  const d = g.dispositivo;
  const frame = () => g.app.renderer.info.render.frame;
  window.__p = {
    frames: async (n = 3, max = 8000) => {
      // En XR se cuentan cuadros de la sesión (los eventos de entrada se procesan por cuadro XR).
      const sesion = g.app.renderer.xr.getSession?.();
      if (sesion) {
        for (let i = 0; i < n; i++)
          await Promise.race([new Promise((r) => sesion.requestAnimationFrame(() => r())), new Promise((r) => setTimeout(r, max / n))]);
        await new Promise((r) => setTimeout(r, 0));
        return n;
      }
      const f0 = frame();
      const t0 = performance.now();
      while (frame() < f0 + n && performance.now() - t0 < max) await new Promise((r) => setTimeout(r, 16));
      return frame() - f0;
    },
    entrada: (lado) => (d.primaryInputMode === 'hand' ? d.hands[lado] : d.controllers[lado]),
    apuntar(lado, origen, objetivo) {
      const m = new T.Matrix4().lookAt(new T.Vector3(...origen), new T.Vector3(...objetivo), new T.Vector3(0, 1, 0));
      const q = new T.Quaternion().setFromRotationMatrix(m);
      const e = this.entrada(lado);
      e.position.set(...origen);
      e.quaternion.set(q.x, q.y, q.z, q.w);
    },
    async pulsar(lado, valor = 1) {
      const e = this.entrada(lado);
      if (d.primaryInputMode === 'hand') {
        // El emulador anima el gesto de pellizco: espera el evento select real (máx. 30 cuadros)
        const fu = g.entrada.fuentes.find((x) => x.fuente?.handedness === lado);
        let llego = false;
        const tipo = valor ? 'selectstart' : 'selectend';
        const fn = () => (llego = true);
        fu?.ctrl.addEventListener(tipo, fn);
        e.updatePinchValue(valor);
        for (let k = 0; k < 30 && !llego; k++) await this.frames(1);
        fu?.ctrl.removeEventListener(tipo, fn);
        await this.frames(2);
        return llego;
      }
      e.updateButtonValue('trigger', valor);
      await this.frames(4);
    },
    async apuntarRayo(lado, origen, objetivo) {
      // El rayo de selección del visor no coincide con la pose del mando (desfase del perfil):
      // se corrige la orientación hasta que el rayo real pase por el objetivo.
      this.apuntar(lado, origen, objetivo);
      await this.frames(3);
      for (let k = 0; k < 4; k++) {
        const f = g.entrada.fuentes.find((x) => x.fuente?.handedness === lado);
        if (!f) return;
        f.ctrl.updateMatrixWorld(true);
        const r = g.entrada.rayoDe(f);
        const quiero = new T.Vector3(...objetivo).sub(r.origin).normalize();
        if (r.direction.angleTo(quiero) < 0.0005) return;
        const dq = new T.Quaternion().setFromUnitVectors(r.direction, quiero);
        const e = this.entrada(lado);
        const q = dq.multiply(new T.Quaternion(e.quaternion.x, e.quaternion.y, e.quaternion.z, e.quaternion.w));
        e.quaternion.set(q.x, q.y, q.z, q.w);
        await this.frames(2);
      }
    },
    async clic(lado, origen, objetivo) {
      await this.apuntarRayo(lado, origen, objetivo);
      await this.pulsar(lado, 1);
      await this.pulsar(lado, 0);
    },
  };
};

function abiertoEn(lista, flujos) {
  const k = (f) => JSON.stringify(f.map((x) => x.join('-')).sort());
  return lista.some((fila) => k(fila.flujos) === k(flujos));
}

export async function ejecutar({ raiz, registro = console.log }) {
  const r = [];
  const anexos = { rendimiento: [], capturas: [], manual: [] };
  const ok = (id, nombre, cond, detalle = '') => {
    r.push({ id, nombre, ok: !!cond, detalle });
    registro(`  ${cond ? 'OK   ' : 'FALLA'} ${id} ${nombre} — ${detalle}`);
  };
  const evid = path.join(raiz, 'docs', 'evidencias');
  await mkdir(path.join(evid, 'modelos'), { recursive: true });
  const datos = JSON.parse(await readFile(path.join(raiz, 'data/valvulas.json'), 'utf8'));
  const refs = Object.values(datos.referencias);

  const servidor = await createServer({ root: raiz, configFile: path.join(raiz, 'vite.config.js'), mode: 'pruebas', logLevel: 'error', server: { host: '127.0.0.1', port: 5175, strictPort: true } });
  await servidor.listen();
  const base = 'http://127.0.0.1:5175/';
  const navegador = await chromium.launch({ channel: 'chrome', headless: true, args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11'] });
  try {
    // ── Carga inicial ──
    const tiempos = [];
    for (let i = 0; i < 3; i++) {
      const ctx = await navegador.newContext({ viewport: { width: 1280, height: 800 } });
      const p = await ctx.newPage();
      await p.goto(base);
      await p.waitForFunction(() => window.__gemelo?.listo, null, { timeout: 60000 });
      tiempos.push(await p.evaluate(() => window.__gemelo.tCarga_ms));
      await ctx.close();
    }
    const carga = Math.min(...tiempos.slice(1));
    ok('R1', 'Carga inicial hasta la primera válvula visible < 5 s', carga < PRESUPUESTO.cargaMs, `${(carga / 1000).toFixed(2)} s con caché vacía (primer arranque del servidor de desarrollo: ${(tiempos[0] / 1000).toFixed(2)} s)`);

    const ctx = await navegador.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    const errores = [];
    page.on('pageerror', (e) => errores.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
    await page.goto(`${base}?emulador=quest3&estereo=1`);
    await page.waitForFunction(() => window.__gemelo?.listo, null, { timeout: 60000 });
    await page.evaluate(AYUDAS);

    // ── Escritorio con ratón ──
    const centroPantalla = (panel, widget, fx = 0.5) =>
      page.evaluate(
        ([panel, widget, fx]) => {
          const g = window.__gemelo;
          const v = new g.THREE.Vector3(...g.centroWidget(panel, widget, fx)).project(g.app.camara);
          const c = g.app.renderer.domElement.getBoundingClientRect();
          return [c.left + ((v.x + 1) / 2) * c.width, c.top + ((1 - v.y) / 2) * c.height];
        },
        [panel, widget, fx],
      );
    let [x, y] = await centroPantalla('controles', 'senal_14');
    await page.mouse.click(x, y);
    const e1 = await page.evaluate(async () => {
      await window.__gemelo.esperarReposo();
      return window.__gemelo.estado();
    });
    ok('H1', 'Escritorio: clic de ratón en «Bobina 14» conmuta la válvula', e1.senales['14'] && e1.objetivo.spool === 1, `posición ${JSON.stringify(e1.objetivo)}, flujos ${JSON.stringify(e1.flujos)}`);
    [x, y] = await centroPantalla('controles', 'explosion', 0.6);
    await page.mouse.click(x, y);
    const e2 = await page.evaluate(() => window.__gemelo.estado());
    ok('H2', 'Escritorio: arrastre del deslizador de explosión', Math.abs(e2.explosion - 0.6) < 0.05, `explosión ${e2.explosion.toFixed(2)}`);
    const c0 = await page.evaluate(() => window.__gemelo.app.camara.position.toArray());
    await page.mouse.move(640, 600);
    await page.mouse.down();
    await page.mouse.move(760, 560, { steps: 8 });
    await page.mouse.up();
    await page.evaluate(() => window.__p.frames(5));
    const c1 = await page.evaluate(() => window.__gemelo.app.camara.position.toArray());
    ok('H3', 'Escritorio: órbita de cámara con el ratón', Math.hypot(c1[0] - c0[0], c1[1] - c0[1], c1[2] - c0[2]) > 0.01, `cámara movida ${(Math.hypot(c1[0] - c0[0], c1[1] - c0[1], c1[2] - c0[2]) * 100).toFixed(1)} cm`);
    await page.evaluate(() => {
      window.__gemelo.app.reiniciar();
      window.__gemelo.app.vistaInicial();
    });

    // ── Capturas de cada modelo (escritorio) ──
    const porModelo = new Map();
    for (const ref of refs.sort((a, b) => (b.estacion ? 1 : 0) - (a.estacion ? 1 : 0))) if (!porModelo.has(ref.modelo)) porModelo.set(ref.modelo, ref);
    const presupuestoEscritorio = [];
    for (const [modelo, ref] of porModelo) {
      await page.evaluate(async (a) => {
        const g = window.__gemelo;
        await g.seleccionar(a);
        g.app.vistaInicial();
        const c = g.centroValvula();
        g.app.camara.position.set(c[0] + 0.24, c[1] + 0.2, c[2] + 0.42);
        g.entrada.orbita.target.set(...c);
        g.entrada.orbita.update();
        await window.__p.frames(4);
      }, ref.articulo);
      const archivo = path.join(evid, 'modelos', `${modelo}.png`);
      await page.screenshot({ path: archivo });
      presupuestoEscritorio.push(await page.evaluate(() => window.__gemelo.rendimiento()));
      anexos.capturas.push({ modelo, articulo: ref.articulo, codigo: ref.codigo, archivo: `evidencias/modelos/${modelo}.png` });
    }
    ok('E1', 'Captura de cada modelo en docs/evidencias/modelos/', anexos.capturas.length === Object.keys(datos.modelos).length, `${anexos.capturas.length} capturas (una por modelo, con su referencia en la placa y la ficha)`);

    // Estación: vistas didácticas
    for (const [a, nombre, accion] of [
      ['546769', 'estacion_546769_corte_bobina14', async () => ['corte', 'senal_14']],
      ['546764', 'estacion_546764_corte_bobina14', async () => ['corte', 'senal_14']],
      ['534552', 'estacion_534552_explosion', async () => []],
    ]) {
      const botones = await accion();
      await page.evaluate(
        async ([a, botones, explotar]) => {
          const g = window.__gemelo;
          await g.seleccionar(a);
          g.app.reiniciar();
          g.app.vistaInicial();
          for (const b of botones) g.pulsar('controles', b);
          if (explotar) g.app.explotar(0.85);
          await g.esperarReposo();
          const c = g.centroValvula();
          g.app.camara.position.set(c[0] + 0.06, c[1] + 0.12, c[2] + 0.4);
          g.entrada.orbita.target.set(...c);
          g.entrada.orbita.update();
          await window.__p.frames(4);
        },
        [a, botones, nombre.includes('explosion')],
      );
      await page.screenshot({ path: path.join(evid, `${nombre}.png`) });
      anexos.capturas.push({ modelo: nombre, articulo: a, archivo: `evidencias/${nombre}.png` });
    }
    // Modelo detallado 546697: montado, despiece numerado y corte con la bobina 14
    for (const [nombre, preparar, cam] of [
      ['detalle_546697_montado', 'montado', [-0.42, 0.3, 0.5]],
      ['detalle_546697_despiece', 'despiece', [-0.5, 0.4, 0.68]],
      ['detalle_546697_corte_bobina14', 'corte', [0.05, 0.06, 0.62]],
    ]) {
      await page.evaluate(
        async ([preparar, cam]) => {
          const g = window.__gemelo;
          if (g.estado().articulo !== '546697') await g.seleccionar('546697');
          g.app.reiniciar();
          g.app.vistaInicial();
          g.app.verFlujo(preparar === 'corte');
          if (preparar === 'despiece') {
            g.app.explotar(0.85);
            g.interfaz.cambiarPestana('despiece');
          }
          if (preparar === 'corte') {
            g.app.cortar(true, 0.5);
            g.app.alternarSenal('14');
            await g.esperarReposo();
          }
          g.interfaz.refrescar();
          const c = g.centroValvula();
          g.app.camara.position.set(c[0] + cam[0], c[1] + cam[1], c[2] + cam[2]);
          g.entrada.orbita.target.set(c[0], c[1] + (preparar === 'despiece' ? 0.06 : 0.02), c[2]);
          g.entrada.orbita.update();
          await window.__p.frames(6);
        },
        [preparar, cam],
      );
      await page.screenshot({ path: path.join(evid, `${nombre}.png`) });
      anexos.capturas.push({ modelo: nombre.replaceAll('_', ' '), articulo: '546697', archivo: `evidencias/${nombre}.png` });
    }
    await page.evaluate(async () => {
      const g = window.__gemelo;
      g.interfaz.cambiarPestana('ficha');
      await g.seleccionar('546769');
      g.app.reiniciar();
    });

    // ── VR inmersiva con mandos ──
    await page.click('#btnVR');
    await page.waitForFunction(() => window.__gemelo.app.renderer.xr.isPresenting, null, { timeout: 15000 });
    await page.evaluate(() => window.__p.frames(5));
    const vr = await page.evaluate(() => ({ modo: window.__gemelo.app.modo, fuentes: window.__gemelo.entrada.fuentes.map((f) => !!f.fuente && !f.esMano) }));
    ok('X1', 'Entra en sesión immersive-vr (local-floor)', vr.modo === 'vr', `modo ${vr.modo}`);
    ok('X2', 'Dos mandos conectados con rayo', vr.fuentes.every(Boolean), JSON.stringify(vr.fuentes));
    const O = [0.12, 1.42, -0.12]; // origen típico del mando derecho
    const OL = [-0.12, 1.42, -0.12];

    const humo = await page.evaluate(
      async ([O, OL]) => {
        const g = window.__gemelo;
        const P = window.__p;
        const res = {};
        // Bobina 14 con el gatillo
        await P.clic('right', O, g.centroWidget('controles', 'senal_14'));
        await g.esperarReposo();
        let e = g.estado();
        res.bobina = { senal: e.senales['14'], pos: e.objetivo, spool: e.posSpool.spool, led: e.ledEncendido['14'], particulas: e.particulas, flujos: e.flujos };
        // soltar bobina 14 (biestable: se queda) y activar 12
        await P.clic('right', O, g.centroWidget('controles', 'senal_14'));
        await P.clic('right', O, g.centroWidget('controles', 'senal_12'));
        await g.esperarReposo();
        e = g.estado();
        res.bobina12 = { pos: e.objetivo, flujos: e.flujos, spool: e.posSpool.spool };
        await P.clic('right', O, g.centroWidget('controles', 'senal_12'));
        // Deslizador de explosión al 75 %: apuntar, pulsar, arrastrar
        P.apuntar('right', O, g.centroWidget('controles', 'explosion', 0.3));
        await P.frames(3);
        await P.pulsar('right', 1);
        P.apuntar('right', O, g.centroWidget('controles', 'explosion', 0.75));
        await P.frames(4);
        await P.pulsar('right', 0);
        res.explosion = g.estado().explosion;
        await P.clic('right', O, g.centroWidget('controles', 'explosion', 0.0));
        res.explosion0 = g.estado().explosion;
        // Corte
        await P.clic('right', O, g.centroWidget('controles', 'corte'));
        await P.clic('right', O, g.centroWidget('controles', 'plano', 0.3));
        res.corte = g.estado().corte;
        await P.clic('right', O, g.centroWidget('controles', 'corte'));
        // Agarrar con un mando y mover 10 cm
        const cv = g.centroValvula();
        P.apuntar('right', O, cv);
        await P.frames(3);
        const p0 = g.estado().pose.p;
        await P.pulsar('right', 1);
        const ctrl = P.entrada('right');
        ctrl.position.set(O[0] + 0.1, O[1], O[2]);
        await P.frames(4);
        const p1 = g.estado().pose.p;
        await P.pulsar('right', 0);
        res.agarre = { dx: p1[0] - p0[0], dy: p1[1] - p0[1] };
        // Dos mandos: escalar ×2 y girar
        const cv2 = g.centroValvula();
        const A = [-0.08, 1.35, -0.2];
        const B = [0.08, 1.35, -0.2];
        P.apuntar('left', A, cv2);
        P.apuntar('right', B, cv2);
        await P.frames(3);
        const s0 = g.estado().pose;
        await P.pulsar('left', 1);
        await P.pulsar('right', 1);
        P.entrada('left').position.set(-0.16, 1.35, -0.2);
        P.entrada('right').position.set(0.16, 1.39, -0.2);
        await P.frames(5);
        const s1 = g.estado().pose;
        await P.pulsar('left', 0);
        await P.pulsar('right', 0);
        res.dosManos = { escala0: s0.s, escala1: s1.s, q0: s0.q, q1: s1.q };
        // Selector de referencias
        await P.clic('right', O, g.centroWidget('lateral', 'tab_refs'));
        await P.clic('right', O, g.centroWidget('lateral', 'ref_546764'));
        for (let i = 0; i < 100 && g.app.valvula.nivelesCargados.length < 3; i++) await new Promise((r) => setTimeout(r, 50));
        res.selector = { articulo: g.estado().articulo, modelo: g.estado().modelo };
        await P.clic('right', O, g.centroWidget('lateral', 'tab_ficha'));
        // Bobina 12 en la 2x3/2 (dos correderas independientes)
        await P.clic('right', O, g.centroWidget('controles', 'senal_12'));
        await g.esperarReposo();
        e = g.estado();
        res.t32 = { pos: e.objetivo, flujos: e.flujos };
        await P.clic('right', O, g.centroWidget('controles', 'senal_12'));
        await g.esperarReposo();
        return res;
      },
      [O, OL],
    );
    const B = humo.bobina;
    const filaB52 = TABLA_CATALOGO.B52;
    ok('X3', 'Mando: gatillo sobre «Bobina 14» → la corredera se desplaza (3 mm), LED encendido y flujo 1→4, 2→3', B.senal && B.pos.spool === 1 && B.spool.every((x) => Math.abs(x - 3) < 0.01) && B.led && B.particulas > 0 && abiertoEn(filaB52, B.flujos), `spool ${B.spool.join('/')} mm (3 LOD), LED ${B.led}, ${B.particulas} partículas, flujos ${JSON.stringify(B.flujos)}`);
    ok('X4', 'Biestable: al soltar 14 se mantiene; con 12 vuelve a 1→2, 4→5', humo.bobina12.pos.spool === 0 && JSON.stringify(humo.bobina12.flujos) === JSON.stringify([['1', '2'], ['4', '5']]), `flujos ${JSON.stringify(humo.bobina12.flujos)}`);
    ok('X5', 'Mando: deslizador de vista explosionada (arrastre progresivo)', Math.abs(humo.explosion - 0.75) < 0.05 && humo.explosion0 < 0.05, `explosión ${humo.explosion.toFixed(2)} → ${humo.explosion0.toFixed(2)}`);
    ok('X6', 'Mando: plano de corte activado y desplazado', humo.corte.activo && Math.abs(humo.corte.pos - 0.3) < 0.05, JSON.stringify(humo.corte));
    ok('X7', 'Agarrar con un mando y mover la válvula', Math.abs(humo.agarre.dx - 0.1) < 0.01, `desplazamiento ${(humo.agarre.dx * 100).toFixed(1)} cm (mando 10 cm)`);
    const giro = humo.dosManos.q0.some((v, i) => Math.abs(v - humo.dosManos.q1[i]) > 0.01);
    ok('X8', 'Dos mandos: escalar (separar) y girar', Math.abs(humo.dosManos.escala1 / humo.dosManos.escala0 - 2) < 0.15 && giro, `escala ${humo.dosManos.escala0} → ${humo.dosManos.escala1.toFixed(2)}, giro ${giro ? 'sí' : 'no'}`);
    ok('X9', 'Selector de referencias en el panel', humo.selector.articulo === '546764' && humo.selector.modelo === 'central18-m12-t32', `${humo.selector.articulo} → ${humo.selector.modelo}`);
    ok('X10', '2x3/2: la señal 12 mueve solo su corredera (1→2)', humo.t32.pos.spool_12 === 1 && humo.t32.pos.spool_14 === 0 && abiertoEn(TABLA_CATALOGO.T32C, humo.t32.flujos), `posiciones ${JSON.stringify(humo.t32.pos)}, flujos ${JSON.stringify(humo.t32.flujos)}`);

    // Animación verificada contra el catálogo en las tres válvulas de la estación
    const estacion = await page.evaluate(async () => {
      const g = window.__gemelo;
      const out = [];
      for (const a of ['546769', '546764', '534552']) {
        await g.seleccionar(a);
        g.app.reiniciar();
        for (const comb of [{}, { 14: true }, { 12: true }, { 14: true, 12: true }, {}]) {
          g.app.valvula.sim.setSenales({ 14: !!comb['14'], 12: !!comb['12'] });
          await g.esperarReposo();
          await window.__p.frames(2);
          const e = g.estado();
          out.push({ a, funcion: e.funcion, comb, flujos: e.flujos, previa: null });
        }
      }
      return out;
    });
    const malos = estacion.filter((x) => !abiertoEn(TABLA_CATALOGO[x.funcion], x.flujos));
    ok('L4', 'Estación: animación en el visor = tabla del catálogo (Y1–Y3, Y4, Y_BARRIDO)', malos.length === 0, `${estacion.length - malos.length}/${estacion.length} estados${malos.length ? ': ' + JSON.stringify(malos[0]) : ''}`);

    // ── Modelo detallado con despiece (546697) ──
    const det = await page.evaluate(async () => {
      const g = window.__gemelo;
      await g.seleccionar('546697');
      for (let i = 0; i < 100 && g.app.valvula.nivelesCargados.length < 3; i++) await new Promise((r) => setTimeout(r, 50));
      g.app.reiniciar();
      g.app.vistaInicial();
      const e0 = g.estado();
      g.app.explotar(0.85);
      await window.__p.frames(4);
      const etiquetas = g.app.valvula.etiquetas?.numeros?.length ?? 0;
      g.app.explotar(0);
      await window.__p.frames(2);
      const etiquetasOcultas = !g.app.valvula.etiquetas.malla.visible;
      g.app.alternarSenal('14');
      await g.esperarReposo();
      const ind = g.app.valvula.partes('inducido_14').map((p) => +((p.position.y - p.userData.base.y) * 1000).toFixed(2));
      const ind12 = g.app.valvula.partes('inducido_12').map((p) => +((p.position.y - p.userData.base.y) * 1000).toFixed(2));
      const e = g.estado();
      g.app.reiniciar();
      return { modelo: g.app.valvula.modelo.id, niveles: [...g.app.valvula.nivelesCargados], etiquetas, etiquetasOcultas, ind, ind12, led: e.ledEncendido['14'], flujos: e.flujos, spool: e.posSpool.spool };
    });
    ok('X18', 'Modelo detallado 546697 (despiece CAD) cargado con sus 3 LOD', det.modelo === 'detalle-546697' && det.niveles.length === 3, `${det.modelo}, LOD ${det.niveles.join('/')}`);
    ok('X19', 'Despiece: 29 posiciones numeradas al explotar; ocultas al montar', det.etiquetas === 29 && det.etiquetasOcultas, `${det.etiquetas} etiquetas`);
    ok('X20', 'Bobina 14 en el modelo detallado: inducido 14 sube, LED de la caja, corredera 3 mm, flujo 1→4 y 2→3', det.ind.every((v) => Math.abs(v - 0.8) < 0.01) && det.ind12.every((v) => v === 0) && det.led && det.spool.every((x) => Math.abs(x - 3) < 0.01) && abiertoEn(TABLA_CATALOGO.B52, det.flujos), `inducido 14 ${det.ind.join('/')} mm, inducido 12 ${det.ind12.join('/')} mm, LED ${det.led}, flujos ${JSON.stringify(det.flujos)}`);

    // ── Rendimiento en XR estéreo ──
    const pesado = [...porModelo.keys()].sort()[0];
    const candidatos = ['546697', '546769', '546764', '534552', ...refs.filter((x) => /p53/.test(x.modelo) && x.bloque?.startsWith('servo')).slice(0, 1).map((x) => x.articulo)];
    for (const a of candidatos) {
      const m = await page.evaluate(async (a) => {
        const g = window.__gemelo;
        await g.seleccionar(a);
        g.app.vistaInicial();
        g.app.cortar(true, 0.5);
        g.app.alternarSenal('14');
        g.app.verFlujo(true);
        await window.__p.frames(30);
        let calls = 0;
        let tris = 0;
        for (let i = 0; i < 20; i++) {
          await window.__p.frames(1);
          const r = g.rendimiento();
          calls = Math.max(calls, r.drawCalls);
          tris = Math.max(tris, r.triangulos);
        }
        g.app.reiniciar();
        return { articulo: a, modelo: g.estado().modelo, drawCalls: calls, triangulos: tris, nivel: g.estado().nivelLOD, fps: g.rendimiento().fps };
      }, a);
      anexos.rendimiento.push(m);
    }
    void pesado;
    const maxCalls = Math.max(...anexos.rendimiento.map((m) => m.drawCalls));
    const maxTris = Math.max(...anexos.rendimiento.map((m) => m.triangulos));
    ok('R2', 'XR estéreo: < 150 llamadas de dibujo por cuadro', maxCalls < PRESUPUESTO.drawCalls, `máximo ${maxCalls} (dos ojos, corte + flujo + paneles + mandos)`);
    ok('R3', 'XR estéreo: < 500 000 triángulos por cuadro', maxTris < PRESUPUESTO.triangulos, `máximo ${maxTris.toLocaleString('es')}`);
    const fpsEmu = Math.min(...anexos.rendimiento.map((m) => m.fps));
    anexos.manual.push({ prueba: '≥ 72 fps en Meta Quest 3S', valor: `Emulador en Chrome de escritorio: ${fpsEmu.toFixed(0)} fps (no representativo del visor)` });

    // ── Quiz ──
    const quiz = await page.evaluate(
      async ([O]) => {
        const g = window.__gemelo;
        const P = window.__p;
        await g.seleccionar('546769');
        g.app.reiniciar();
        await P.clic('right', O, g.centroWidget('controles', 'quiz'));
        const res = { activo: g.estado().quiz.activo, respuestas: [] };
        for (let i = 0; i < 6; i++) {
          const q = g.app.quiz.pregunta;
          if (q.tipo === 'puerto') {
            const obj = g.posZonaPuerto(q.correcta, 'salida');
            const ray = new g.THREE.Ray(new g.THREE.Vector3(...O), new g.THREE.Vector3(...obj).sub(new g.THREE.Vector3(...O)).normalize());
            res.diag = res.diag ?? [];
            res.diag.push({ puerto: q.correcta, panel: g.entrada.golpePanel(ray)?.panel?.id, golpe: g.entrada.golpePuerto(ray), pose: g.estado().pose, obj });
            await P.clic('right', O, obj);
          } else {
            // el panel se redibuja al cambiar de pregunta: espera a que asiente antes de apuntar
            await P.frames(4);
            const obj = g.centroWidget('quiz', `op_${q.correcta}`);
            const dir = new g.THREE.Vector3(...obj).sub(new g.THREE.Vector3(...O)).normalize();
            const gp = g.entrada.golpePanel(new g.THREE.Ray(new g.THREE.Vector3(...O), dir));
            res.diag = res.diag ?? [];
            const dq = { panel: gp?.panel?.id, w: gp && gp.panel.widgetEn(gp.uv)?.id, quiero: `op_${q.correcta}`, ops: q.opciones?.length, alto: [g.interfaz.quiz.altoMm, g.interfaz.quiz.alto, g.interfaz.quiz.malla.scale.y], obj };
            res.diag.push(dq);
            await P.clic('right', O, obj);
            const fr = g.entrada.fuentes.find((x) => x.fuente?.handedness === 'right');
            const gr = g.entrada.golpePanel(g.entrada.rayoDe(fr));
            dq.real = gr && [gr.panel.id, gr.panel.widgetEn(gr.uv)?.id];
            dq.retro = g.app.quiz.retro;
          }
          res.respuestas.push({ tipo: q.tipo, texto: q.texto, ok: g.app.quiz.retro?.startsWith('¡'), retro: g.app.quiz.retro });
          await P.frames(2);
          await P.clic('right', O, g.centroWidget('quiz', 'siguiente'));
        }
        res.aciertos = g.app.quiz.aciertos;
        // Ningún par de widgets del panel del quiz se solapa (con 2, 3 o 4 opciones)
        res.solapes = [];
        for (const n of [2, 3, 4]) {
          const pr0 = g.app.quiz.pregunta;
          g.app.quiz.pregunta = { tipo: 'opcion', texto: 'prueba', correcta: 0, opciones: Array.from({ length: n }, (_, k) => `Opción ${k + 1}`) };
          g.interfaz.construirQuiz();
          const ws = g.interfaz.quiz.widgets;
          for (let a = 0; a < ws.length; a++)
            for (let b = a + 1; b < ws.length; b++) {
              const A = ws[a], B = ws[b];
              if (A.x < B.x + B.w && B.x < A.x + A.w && A.y < B.y + B.h && B.y < A.y + A.h) res.solapes.push(`${n} opciones: ${A.id} × ${B.id}`);
            }
          g.app.quiz.pregunta = pr0;
          g.interfaz.construirQuiz();
        }
        res.total = g.app.quiz.total;
        res.legibilidad = g.legibilidad();
        await g.esperarReposo();
        return res;
      },
      [O],
    );
    const tipos = new Set(quiz.respuestas.map((x) => x.tipo));
    ok('X21', 'Quiz: los botones de las opciones no se solapan con «Siguiente pregunta» (2, 3 y 4 opciones)', quiz.solapes.length === 0, quiz.solapes.length ? quiz.solapes.join('; ') : 'sin solapes');
    ok('X11', 'Quiz: responder con el rayo (señalar puertos y elegir opciones)', quiz.activo && quiz.total === 6 && quiz.aciertos === 6, `${quiz.aciertos}/${quiz.total} respuestas registradas${quiz.total === 6 ? '' : ' ' + JSON.stringify({ diag: quiz.diag, r: quiz.respuestas, activo: quiz.activo })}; tipos: ${[...tipos].join(', ')}; p. ej. «${quiz.respuestas.find((x) => x.tipo === 'opcion')?.texto ?? quiz.respuestas[0].texto}»`);
    const minDmm = Math.min(...quiz.legibilidad.map((x) => x.dmm));
    ok('X12', 'Texto de los paneles ≥ 24 dmm (24 px a 1 m)', minDmm >= 24, quiz.legibilidad.map((x) => `${x.panel}: letra ${x.fuenteMinMm} mm a ${x.distancia_m} m = ${x.dmm} dmm`).join('; '));
    await page.screenshot({ path: path.join(evid, 'xr_vr_mandos_quiz.png') });
    anexos.capturas.push({ modelo: 'VR con mandos (emulador, ojo izquierdo/derecho)', archivo: 'evidencias/xr_vr_mandos_quiz.png' });
    await page.evaluate(async ([O]) => {
      const g = window.__gemelo;
      await window.__p.clic('right', O, g.centroWidget('controles', 'quiz'));
    }, [O]);

    // ── Manos ──
    const manos = await page.evaluate(async () => {
      const g = window.__gemelo;
      const P = window.__p;
      g.dispositivo.primaryInputMode = 'hand';
      await P.frames(10);
      // espera a que las dos manos estén conectadas como fuentes de entrada
      for (let k = 0; k < 60 && g.entrada.fuentes.filter((f) => f.esMano).length < 2; k++) await P.frames(1);
      const res = { fuentes: g.entrada.fuentes.map((f) => f.esMano), articulaciones: g.entrada.fuentes.map((f) => f.manoVisual.malla.count) };
      const O = [0.12, 1.42, -0.12];
      // Primer pellizco al vacío: el emulador tarda unos cuadros en asentar la pose de la mano nueva
      P.apuntar('right', O, [0.12, 3, -0.5]);
      await P.frames(4);
      await P.pulsar('right', 1);
      await P.pulsar('right', 0);
      const objS = g.centroWidget('controles', 'senal_14');
      await P.apuntarRayo('right', O, objS);
      const fr = g.entrada.fuentes.find((x) => x.fuente?.handedness === 'right');
      const gr = fr && g.entrada.golpePanel(g.entrada.rayoDe(fr));
      res.diag = { esMano: g.entrada.fuentes.map((x) => x.esMano), golpe: gr && [gr.panel.id, gr.panel.widgetEn(gr.uv)?.id], pinch: P.entrada('right').pinchValue };
      await P.pulsar('right', 1);
      res.diag.pulsado = fr?.pulsado;
      await P.pulsar('right', 0);
      await g.esperarReposo();
      res.pellizco = g.estado().senales['14'];
      await P.clic('right', O, g.centroWidget('controles', 'senal_14'));
      // agarrar con pellizco
      const cv = g.centroValvula();
      P.apuntar('right', O, cv);
      await P.frames(3);
      const p0 = g.estado().pose.p;
      await P.pulsar('right', 1);
      P.entrada('right').position.set(O[0], O[1] + 0.05, O[2]);
      await P.frames(4);
      const p1 = g.estado().pose.p;
      await P.pulsar('right', 0);
      res.agarre = p1[1] - p0[1];
      // dos manos: escalar
      const cv2 = g.centroValvula();
      P.apuntar('left', [-0.08, 1.35, -0.2], cv2);
      P.apuntar('right', [0.08, 1.35, -0.2], cv2);
      await P.frames(3);
      const s0 = g.estado().pose.s;
      await P.pulsar('left', 1);
      await P.pulsar('right', 1);
      P.entrada('left').position.set(-0.04, 1.35, -0.2);
      P.entrada('right').position.set(0.04, 1.35, -0.2);
      await P.frames(5);
      res.escala = [s0, g.estado().pose.s];
      await P.pulsar('left', 0);
      await P.pulsar('right', 0);
      return res;
    });
    ok('X13', 'Seguimiento de manos: dos manos con articulaciones dibujadas', manos.fuentes.every(Boolean) && manos.articulaciones.every((n) => n >= 20), `manos ${JSON.stringify(manos.fuentes)}, articulaciones ${manos.articulaciones.join('/')}`);
    ok('X14', 'Manos: pellizco sobre «Bobina 14» la activa', manos.pellizco === true, `señal 14 = ${manos.pellizco}${manos.pellizco ? '' : ' ' + JSON.stringify(manos.diag)}`);
    ok('X15', 'Manos: agarrar con pellizco y mover; dos manos escalan', Math.abs(manos.agarre - 0.05) < 0.01 && manos.escala[1] < manos.escala[0] * 0.6, `movimiento ${(manos.agarre * 100).toFixed(1)} cm; escala ${manos.escala[0].toFixed(2)} → ${manos.escala[1].toFixed(2)}`);
    await page.screenshot({ path: path.join(evid, 'xr_vr_manos.png') });
    anexos.capturas.push({ modelo: 'VR con seguimiento de manos (emulador)', archivo: 'evidencias/xr_vr_manos.png' });

    // ── MR (passthrough) ──
    await page.evaluate(async () => {
      window.__gemelo.dispositivo.primaryInputMode = 'controller';
      await window.__gemelo.app.renderer.xr.getSession().end();
    });
    await page.waitForFunction(() => !window.__gemelo.app.renderer.xr.isPresenting);
    await page.click('#btnAR');
    await page.waitForFunction(() => window.__gemelo.app.renderer.xr.isPresenting, null, { timeout: 15000 });
    await page.waitForFunction(() => !window.__gemelo.app.colocando, null, { timeout: 15000 });
    const ar = await page.evaluate(async () => {
      const g = window.__gemelo;
      await window.__p.frames(5);
      const s = g.app.renderer.xr.getSession();
      return { modo: g.app.modo, fondo: g.app.escena.background, entorno: g.app.escena.getObjectByName('entorno').visible, modoEntorno: s.environmentBlendMode, pose: g.estado().pose };
    });
    ok('X16', 'MR: sesión immersive-ar sin fondo ni entorno virtual, válvula colocada a escala de mesa', ar.modo === 'ar' && ar.fondo === null && !ar.entorno && ar.pose.s === 1.5, `blend ${ar.modoEntorno}, escala ${ar.pose.s}, posición ${ar.pose.p.map((v) => v.toFixed(2)).join(', ')}`);
    await page.screenshot({ path: path.join(evid, 'xr_mr_passthrough.png') });
    anexos.capturas.push({ modelo: 'MR passthrough (emulador)', archivo: 'evidencias/xr_mr_passthrough.png' });
    await page.evaluate(() => window.__gemelo.app.renderer.xr.getSession().end());

    ok('X17', 'Sin errores de JavaScript durante todas las pruebas', errores.length === 0, errores.length ? errores.slice(0, 3).join(' | ') : '0 errores en consola');
    anexos.manual.push({ prueba: 'Modo inmersivo en Meta Quest 3S con mandos y manos', valor: 'Verificar en el visor siguiendo docs/README.md' });
    await ctx.close();
  } finally {
    await navegador.close();
    await servidor.close();
  }
  return { resultados: r, anexos };
}
