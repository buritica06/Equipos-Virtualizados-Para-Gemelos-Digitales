// Contenido de los paneles: controles, ficha técnica / referencias y quiz.
import { Panel, COLORES, FUENTE_MIN_MM } from './panel.js';
import { dibujarSimbolo } from './simbolo.js';
import { FUNCIONES } from '../nucleo/funciones.js';
import { textoFlujos } from './quiz.js';
import { DETALLES, DESPIECE } from '../nucleo/detalle.js';

const POR_PAGINA_DESP = 5;

const SERIES = ['Todas', 'VSVA', 'VSPA', 'VSCS'];
const TAMANOS = ['Todos', 18, 26];
const FUNCS = ['Todas', ...Object.keys(FUNCIONES)];
const POR_PAGINA = 7;

const fmt = {
  rango: (r, u) => (r ? `${r.min} … ${r.max} ${u}` : null),
  tiempos: (t) => {
    if (!t) return null;
    const p = [];
    if (t.conexion != null) p.push(`conexión ${t.conexion} ms`);
    if (t.desconexion != null) p.push(`desconexión ${t.desconexion} ms`);
    if (t.conmutacion != null) p.push(`conmutación ${t.conmutacion} ms`);
    if (t.dominante != null && t.dominante !== t.conmutacion) p.push(`señal dominante ${t.dominante} ms`);
    return p.join(', ');
  },
};

export class Interfaz {
  constructor(app) {
    this.app = app;
    this.controles = new Panel({ id: 'controles', ancho: 0.42, alto: 0.64 });
    this.lateral = new Panel({ id: 'lateral', ancho: 0.6, alto: 0.86 });
    this.quiz = new Panel({ id: 'quiz', ancho: 0.62, alto: 0.52 });
    this.quiz.malla.visible = false;
    this.pestana = 'ficha';
    this.filtro = { estacion: true, serie: 0, tamano: 0, funcion: 0 };
    this.pagina = 0;
    this.lateral.contenido = (p) => this.dibujarLateral(p);
    this.controles.contenido = (p) => this.dibujarControles(p);
    this.quiz.contenido = (p) => this.dibujarQuiz(p);
    this.construirControles();
    this.construirLateral();
  }

  get paneles() {
    return [this.controles, this.lateral, this.quiz];
  }

  refrescar() {
    this.construirControles();
    this.construirLateral();
    this.construirQuiz();
    for (const p of this.paneles) p.sucio = true;
  }

  // ───────── Controles ─────────
  construirControles() {
    const a = this.app;
    const p = this.controles;
    const ref = a.ref;
    const v = a.valvula;
    const sim = v?.sim;
    const disp = sim?.senalesDisponibles ?? [];
    const nombre = ref?.serie === 'VSPA' ? 'Señal' : 'Bobina';
    p.limpiarWidgets();
    for (const [s, x] of [
      ['14', 20],
      ['12', 215],
    ]) {
      const hay = disp.includes(s);
      p.widget({
        id: `senal_${s}`,
        x,
        y: 74,
        w: 185,
        h: 84,
        etiqueta: `${nombre} ${s}`,
        etiqueta2: hay ? (sim.senales[s] ? 'activada' : 'sin tensión') : s === '12' && disp.length ? 'muelle' : 'no aplica',
        activo: hay && sim.senales[s],
        deshabilitado: !hay,
        accion: () => a.alternarSenal(s),
      });
    }
    p.widget({ id: 'explosion', tipo: 'deslizador', x: 30, y: 174, w: 360, h: 70, etiqueta: 'Vista explosionada', valor: v?.explosion ?? 0, accion: (val) => a.explotar(val) });
    p.widget({ id: 'corte', x: 20, y: 262, w: 185, h: 64, etiqueta: v?.corte.activo ? 'Corte: sí' : 'Corte: no', activo: v?.corte.activo, accion: () => a.cortar(!v.corte.activo) });
    p.widget({ id: 'flujo', x: 215, y: 262, w: 185, h: 64, etiqueta: v?.flujoVisible ? 'Flujo: sí' : 'Flujo: no', activo: v?.flujoVisible, deshabilitado: !v?.flujo, accion: () => a.verFlujo(!v.flujoVisible) });
    p.widget({ id: 'plano', tipo: 'deslizador', x: 30, y: 338, w: 360, h: 70, etiqueta: 'Plano de corte', valor: v?.corte.pos ?? 0.5, deshabilitado: !v?.corte.activo, accion: (val) => a.cortar(true, val) });
    p.widget({ id: 'quiz', x: 20, y: 426, w: 185, h: 64, etiqueta: a.quiz.activo ? 'Salir del quiz' : 'Quiz', activo: a.quiz.activo, accion: () => a.alternarQuiz() });
    p.widget({ id: 'reiniciar', x: 215, y: 426, w: 185, h: 64, etiqueta: 'Reiniciar', accion: () => a.reiniciar() });
    p.widget({
      id: 'colocar',
      x: 20,
      y: 502,
      w: 380,
      h: 60,
      etiqueta: a.modo === 'ar' ? 'Colocar sobre la mesa' : 'Vista inicial',
      accion: () => (a.modo === 'ar' ? a.recolocar() : a.vistaInicial()),
    });
  }

  dibujarControles(p) {
    p.texto('Controles', 22, 50, 36, { peso: 700 });
    const v = this.app.valvula;
    const sim = v?.sim;
    let estado = 'Sin corredera (válvula servopilotada)';
    if (sim?.activa) {
      const pos = Object.values(sim.objetivo);
      const nombre = pos.map((x) => (x === 1 ? '14' : x === -1 ? '12' : 'normal')).join(' / ');
      estado = `${sim.enMovimiento ? 'Conmutando…' : `Posición ${nombre}`} · ${textoFlujos(sim.conexiones().flujos)}`;
    }
    p.parrafo(estado, 22, 596, 380, FUENTE_MIN_MM, { color: COLORES.tenue, interlinea: 1.15 });
  }

  // ───────── Lateral: ficha técnica / referencias ─────────
  construirLateral() {
    const p = this.lateral;
    const a = this.app;
    p.limpiarWidgets();
    const conDespiece = !!DETALLES[a.ref?.articulo];
    if (!conDespiece && this.pestana === 'despiece') this.pestana = 'ficha';
    const wT = conDespiece ? 184 : 278;
    p.widget({ id: 'tab_ficha', x: 16, y: 14, w: wT, h: 60, etiqueta: conDespiece ? 'Ficha' : 'Ficha técnica', activo: this.pestana === 'ficha', colorActivo: '#2f8cff', accion: () => this.cambiarPestana('ficha') });
    p.widget({ id: 'tab_refs', x: 16 + wT + 8, y: 14, w: wT, h: 60, etiqueta: 'Referencias', activo: this.pestana === 'refs', colorActivo: '#2f8cff', accion: () => this.cambiarPestana('refs') });
    if (conDespiece) p.widget({ id: 'tab_despiece', x: 16 + 2 * (wT + 8), y: 14, w: wT, h: 60, etiqueta: 'Despiece', activo: this.pestana === 'despiece', colorActivo: '#2f8cff', accion: () => this.cambiarPestana('despiece') });
    if (this.pestana === 'despiece') {
      const paginas = Math.ceil(DESPIECE.length / POR_PAGINA_DESP);
      this.paginaDesp = Math.min(this.paginaDesp ?? 0, paginas - 1);
      p.widget({ id: 'desp_ant', x: 16, y: 776, w: 110, h: 64, etiqueta: '◀', deshabilitado: this.paginaDesp === 0, accion: () => ((this.paginaDesp -= 1), this.construirLateral()) });
      p.widget({ id: 'desp_sig', x: 474, y: 776, w: 110, h: 64, etiqueta: '▶', deshabilitado: this.paginaDesp >= paginas - 1, accion: () => ((this.paginaDesp += 1), this.construirLateral()) });
      p.widget({ id: 'desp_explotar', x: 140, y: 776, w: 320, h: 64, etiqueta: (a.valvula?.explosion ?? 0) > 0.3 ? 'Montar' : 'Ver despiece', accion: () => (a.explotar((a.valvula?.explosion ?? 0) > 0.3 ? 0 : 0.85), this.refrescar()) });
      return;
    }
    if (this.pestana !== 'refs') return;
    const f = this.filtro;
    p.widget({ id: 'f_estacion', x: 16, y: 88, w: 278, h: 58, etiqueta: f.estacion ? 'Solo estación: sí' : 'Solo estación: no', activo: f.estacion, accion: () => this.filtrar({ estacion: !f.estacion }) });
    p.widget({ id: 'f_serie', x: 306, y: 88, w: 278, h: 58, etiqueta: `Serie: ${SERIES[f.serie]}`, deshabilitado: f.estacion, accion: () => this.filtrar({ serie: (f.serie + 1) % SERIES.length }) });
    p.widget({ id: 'f_tamano', x: 16, y: 154, w: 278, h: 58, etiqueta: `Tamaño: ${TAMANOS[f.tamano]}${f.tamano ? ' mm' : ''}`, deshabilitado: f.estacion, accion: () => this.filtrar({ tamano: (f.tamano + 1) % TAMANOS.length }) });
    p.widget({ id: 'f_funcion', x: 306, y: 154, w: 278, h: 58, etiqueta: `Función: ${FUNCS[f.funcion]}`, deshabilitado: f.estacion, accion: () => this.filtrar({ funcion: (f.funcion + 1) % FUNCS.length }) });
    const lista = this.filtradas();
    const paginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
    this.pagina = Math.min(this.pagina, paginas - 1);
    lista.slice(this.pagina * POR_PAGINA, (this.pagina + 1) * POR_PAGINA).forEach((r, i) => {
      const est = r.estacion ? ` · ${r.estacion.senales.split(' (')[0]}` : DETALLES[r.articulo] ? ' · despiece CAD' : '';
      p.widget({
        id: `ref_${r.articulo}`,
        x: 16,
        y: 224 + i * 78,
        w: 568,
        h: 72,
        etiqueta: r.codigo,
        etiqueta2: `${r.articulo} · ${r.vias ?? r.serie}${r.tamano_mm ? ` · ${r.tamano_mm} mm` : ''}${est}`,
        fuente: 28,
        activo: a.ref?.articulo === r.articulo,
        colorActivo: '#f0a020',
        accion: () => a.seleccionar(r.articulo),
      });
    });
    p.widget({ id: 'pag_ant', x: 16, y: 776, w: 110, h: 64, etiqueta: '◀', deshabilitado: this.pagina === 0, accion: () => this.paginar(-1) });
    p.widget({ id: 'pag_sig', x: 474, y: 776, w: 110, h: 64, etiqueta: '▶', deshabilitado: this.pagina >= paginas - 1, accion: () => this.paginar(1) });
    this.infoPagina = `Pág. ${this.pagina + 1}/${paginas} · ${lista.length} ref.`;
  }

  filtradas() {
    const f = this.filtro;
    return this.app.refs.filter((r) => {
      if (f.estacion) return !!r.estacion || !!DETALLES[r.articulo];
      if (f.serie && r.serie !== SERIES[f.serie]) return false;
      if (f.tamano && r.tamano_mm !== TAMANOS[f.tamano]) return false;
      if (f.funcion && r.funcion !== FUNCS[f.funcion]) return false;
      return true;
    });
  }

  filtrar(cambio) {
    Object.assign(this.filtro, cambio);
    this.pagina = 0;
    this.construirLateral();
  }

  paginar(d) {
    this.pagina += d;
    this.construirLateral();
  }

  cambiarPestana(t) {
    this.pestana = t;
    this.construirLateral();
  }

  dibujarLateral(p) {
    if (this.pestana === 'despiece') {
      const det = DETALLES[this.app.ref?.articulo];
      p.texto('Despiece', 20, 116, 34, { peso: 750 });
      p.parrafo(det?.titulo ?? '', 20, 152, 560, FUENTE_MIN_MM, { color: '#ffd27a' });
      let y = 232;
      for (const d of DESPIECE.slice(this.paginaDesp * POR_PAGINA_DESP, (this.paginaDesp + 1) * POR_PAGINA_DESP)) {
        p.texto(String(d.n), 20, y, 28, { peso: 800, color: '#7cc0ff' });
        y = p.parrafo(`${d.cant > 1 ? d.cant + ' × ' : ''}${d.nombre}`, 70, y, 510, FUENTE_MIN_MM, { interlinea: 1.12 });
        y = p.parrafo(d.origen, 70, y, 510, FUENTE_MIN_MM - 0, { color: COLORES.tenue, interlinea: 1.1 }) + 10;
      }
      p.texto(`Pág. ${this.paginaDesp + 1}/${Math.ceil(DESPIECE.length / POR_PAGINA_DESP)} · ${DESPIECE.length} posiciones`, 300, 752, FUENTE_MIN_MM, { color: COLORES.tenue, alinear: 'center' });
      return;
    }
    if (this.pestana === 'refs') {
      p.texto(this.infoPagina ?? '', 300, 818, FUENTE_MIN_MM, { color: COLORES.tenue, alinear: 'center' });
      return;
    }
    const r = this.app.ref;
    if (!r) return;
    p.texto(r.codigo, 20, 120, 34, { peso: 750 });
    const est = r.estacion ? ` · Estación: ${r.estacion.senales.split(' (')[0]}` : '';
    p.texto(`Artículo ${r.articulo}${est}`, 20, 158, 28, { color: '#ffd27a' });
    let y = p.parrafo(r.funcionTexto ?? 'Válvula servopilotada ISO 15218', 20, 196, 560, FUENTE_MIN_MM, { color: COLORES.tenue });
    const sim = this.app.valvula?.sim;
    dibujarSimbolo(p, r, sim?.activa ? sim.objetivo : null, { x: 16, y: y - 10, w: 568, h: 170 });
    y += 186;
    const filas = [
      ['Tamaño', r.tamano_mm ? `${r.tamano_mm} mm (ISO 15407-1)` : null],
      ['Caudal', r.caudalNominal_lmin ? `${r.caudalNominal_lmin} l/min (nominal)` : null],
      ['Presión', fmt.rango(r.presionTrabajo_bar, 'bar')],
      ['Pilotaje', [r.pilotaje, fmt.rango(r.presionMando_bar, 'bar')].filter(Boolean).join(', ') || null],
      ['Tensión', r.tension],
      ['Conexión', r.conector ? `${r.conector}${r.indicacionLED ? ', con LED' : ''}` : null],
      ['Manual', r.accionamientoManual],
      ['Reposición', r.reposicion],
      ['Tiempos', fmt.tiempos(r.tiempos_ms)],
      ['Peso', r.peso_g ? `${r.peso_g} g` : null],
      ['Catálogo', `pág. ${(r.paginas ?? []).join(', ')}`],
    ];
    for (const [k, val] of filas) {
      if (y > 836) break;
      p.texto(k, 20, y, FUENTE_MIN_MM, { color: COLORES.tenue });
      y = p.parrafo(val ?? '— no indicado (ver pendientes.md)', 170, y, 410, FUENTE_MIN_MM, { color: val ? COLORES.texto : '#8792a0', interlinea: 1.18 }) + 4;
    }
  }

  // ───────── Quiz ─────────
  construirQuiz() {
    const p = this.quiz;
    const q = this.app.quiz;
    p.malla.visible = q.activo;
    p.limpiarWidgets();
    if (!q.activo || !q.pregunta) return;
    const pr = q.pregunta;
    // Con 4 opciones se compactan para que la última no quede bajo «Siguiente pregunta»
    const paso = pr.opciones?.length > 3 ? 64 : 80;
    const altoOp = paso - 6;
    if (pr.tipo === 'opcion')
      pr.opciones.forEach((o, i) => {
        const marcado = q.respondida && i === pr.correcta;
        p.widget({ id: `op_${i}`, x: 20, y: 172 + i * paso, w: p.anchoMm - 40, h: altoOp, etiqueta: o, multilinea: true, fuente: FUENTE_MIN_MM, activo: marcado, colorActivo: '#2fbf71', deshabilitado: q.respondida && !marcado, accion: () => this.app.responderQuiz(i) });
      });
    p.widget({ id: 'siguiente', x: p.anchoMm - 320, y: 440, w: 300, h: 66, etiqueta: 'Siguiente pregunta', deshabilitado: !q.respondida, accion: () => this.app.siguientePregunta() });
  }

  dibujarQuiz(p) {
    const q = this.app.quiz;
    if (!q.activo || !q.pregunta) return;
    p.texto(`Quiz · aciertos ${q.aciertos}/${q.total}`, 22, 48, 32, { peso: 700 });
    const ancho = p.anchoMm - 44;
    p.parrafo(q.pregunta.texto, 22, 96, ancho, 30, { peso: 600 });
    if (q.pregunta.tipo === 'puerto' && !q.respondida)
      p.parrafo('Apunta con el rayo (o haz clic) sobre la boca del puerto y pulsa.', 22, 200, ancho, FUENTE_MIN_MM, { color: COLORES.tenue });
    if (q.retro) p.parrafo(q.retro, 22, q.pregunta.tipo === 'puerto' ? 280 : 460, q.pregunta.tipo === 'puerto' ? ancho : p.anchoMm - 370, 28, { color: q.retro.startsWith('¡') ? COLORES.ok : COLORES.error, peso: 650 });
  }
}
