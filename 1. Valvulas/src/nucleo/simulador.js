// Simulador de conmutación de una referencia (sin Three.js ni DOM): lo usan el visor
// para animar la corredera y el gauntlet para verificar la animación contra el catálogo.
import { FUNCIONES, posicionObjetivo, conexionesPorGeometria } from './funciones.js';

/** Tiempo de conmutación [ms] del catálogo para un cambio de posición, o null si no consta. */
export function tiempoCatalogo(tiempos, energizar) {
  if (!tiempos) return null;
  if (energizar) return tiempos.conexion ?? tiempos.conmutacion ?? null;
  return tiempos.desconexion ?? tiempos.conmutacion ?? null;
}

export class SimuladorValvula {
  /**
   * @param {object} ref     referencia de valvulas.json
   * @param {object} datos   valvulas.json
   * @param {{camaraLenta?:number}} op  factor de cámara lenta de la animación
   */
  constructor(ref, datos, op = {}) {
    this.ref = ref;
    this.funcion = ref.funcion;
    this.activa = !!(ref.funcion && FUNCIONES[ref.funcion]);
    this.camaraLenta = op.camaraLenta ?? 60;
    this.senales = { 14: false, 12: false };
    this.objetivo = {};
    this.desplazamiento = {};
    this.velocidad = {};
    if (!this.activa) return;
    const T = ref.tamano_mm;
    this.xPuertos = Object.fromEntries(Object.entries(datos.patronISO15407[String(T)].puertos).map(([k, p]) => [k, p.x]));
    this.diseno = datos.correderas.disenos[`${T}|${ref.funcion}`];
    this.def = FUNCIONES[ref.funcion];
    for (const seg of this.def.segmentos) {
      this.objetivo[seg.id] = 0;
      this.desplazamiento[seg.id] = this.posicionReposo(seg.id) * this.diseno[seg.id].carrera;
      this.objetivo[seg.id] = this.posicionReposo(seg.id);
    }
  }

  /** Posición sin señales: 0 en todas (5/3 centrada, 5/2 y 3/2 en posición normal). */
  posicionReposo() {
    return 0;
  }

  /** Señales que admite: M52 solo la 14. */
  get senalesDisponibles() {
    return this.activa ? this.def.senales : [];
  }

  setSenal(senal, valor) {
    this.setSenales({ [senal]: valor });
  }

  /** Aplica varias señales en el mismo instante (p. ej. 14 y 12 simultáneas). */
  setSenales(cambios) {
    if (!this.activa) return;
    const validas = Object.entries(cambios).filter(([s]) => this.def.senales.includes(s));
    if (!validas.length) return;
    const antes = { ...this.objetivo };
    for (const [s, v] of validas) this.senales[s] = !!v;
    const valor = validas.some(([, v]) => v);
    this.objetivo = posicionObjetivo(this.funcion, this.senales, antes);
    const tiempo = tiempoCatalogo(this.ref.tiempos_ms, !!valor);
    this.tiempoUsado_ms = tiempo;
    // Velocidad de la animación: la carrera en el tiempo del catálogo × cámara lenta.
    const t = ((tiempo ?? 20) * this.camaraLenta) / 1000;
    for (const seg of this.def.segmentos) this.velocidad[seg.id] = this.diseno[seg.id].carrera / Math.max(t, 0.05);
  }

  /** Avanza la animación dt segundos. */
  paso(dt) {
    if (!this.activa) return;
    for (const seg of this.def.segmentos) {
      const meta = this.objetivo[seg.id] * this.diseno[seg.id].carrera;
      const d = this.desplazamiento[seg.id];
      const v = (this.velocidad[seg.id] ?? 10) * dt;
      this.desplazamiento[seg.id] = Math.abs(meta - d) <= v ? meta : d + Math.sign(meta - d) * v;
    }
  }

  get enMovimiento() {
    if (!this.activa) return false;
    return this.def.segmentos.some((s) => Math.abs(this.objetivo[s.id] * this.diseno[s.id].carrera - this.desplazamiento[s.id]) > 1e-6);
  }

  /** Conexiones que resultan de dónde están ahora las juntas de la corredera. */
  conexiones() {
    if (!this.activa) return { abiertos: {}, grupos: [], flujos: [] };
    return conexionesPorGeometria(this.funcion, this.xPuertos, this.diseno, this.desplazamiento);
  }

  reiniciar() {
    if (!this.activa) return;
    this.senales = { 14: false, 12: false };
    for (const seg of this.def.segmentos) {
      this.objetivo[seg.id] = 0;
      this.desplazamiento[seg.id] = 0;
    }
  }
}
