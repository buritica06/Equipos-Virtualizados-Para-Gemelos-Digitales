// Paneles flotantes dibujados en un lienzo 2D y mostrados como un plano en la escena.
// Todas las medidas de los widgets van en milímetros del panel: a 1 m de distancia,
// 1 mm de altura de letra = 1 dmm (distance-independent millimeter). Mínimo: 24 mm.
import * as THREE from 'three';

export const COLORES = {
  fondo: 'rgba(17, 22, 29, 0.92)',
  borde: '#3a4654',
  texto: '#eef2f6',
  tenue: '#a9b5c2',
  acento: '#2f8cff',
  activo: '#f0a020',
  ok: '#2fbf71',
  error: '#e5484d',
  boton: '#25303c',
  botonHover: '#33424f',
};
export const FUENTE_MIN_MM = 26;

export class Panel {
  /** @param {{id:string, ancho:number, alto:number, pxPorM?:number}} op  ancho y alto en metros */
  constructor({ id, ancho, alto, pxPorM = 1300 }) {
    this.id = id;
    this.ancho = ancho;
    this.alto = alto;
    this.k = pxPorM / 1000; // px por mm
    this.lienzo = document.createElement('canvas');
    this.lienzo.width = Math.round(ancho * pxPorM);
    this.lienzo.height = Math.round(alto * pxPorM);
    this.ctx = this.lienzo.getContext('2d');
    this.textura = new THREE.CanvasTexture(this.lienzo);
    this.textura.colorSpace = THREE.SRGBColorSpace;
    this.textura.anisotropy = 4;
    this.malla = new THREE.Mesh(
      new THREE.PlaneGeometry(ancho, alto),
      new THREE.MeshBasicMaterial({ map: this.textura, transparent: true, toneMapped: false, depthWrite: true }),
    );
    this.malla.name = `panel_${id}`;
    this.malla.userData.panel = this;
    this.malla.renderOrder = 10;
    this.widgets = [];
    this.hover = null;
    this.arrastre = null;
    this.fuenteMinUsada = Infinity;
    this.sucio = true;
    this.contenido = null; // función (ctx, panel) para dibujo libre
  }

  get anchoMm() {
    return this.ancho * 1000;
  }
  get altoMm() {
    return this.alto * 1000;
  }

  limpiarWidgets() {
    this.widgets = [];
  }

  /** @param {{id:string,tipo:'boton'|'deslizador',x:number,y:number,w:number,h:number,etiqueta?:string,activo?:boolean,deshabilitado?:boolean,valor?:number,accion?:Function}} w */
  widget(w) {
    this.widgets.push({ tipo: 'boton', ...w });
    this.sucio = true;
    return w;
  }

  buscar(id) {
    return this.widgets.find((w) => w.id === id);
  }

  fuente(mm, peso = 500) {
    this.fuenteMinUsada = Math.min(this.fuenteMinUsada, mm);
    this.ctx.font = `${peso} ${mm * this.k}px system-ui, 'Segoe UI', Roboto, sans-serif`;
  }

  texto(t, x, y, mm = 28, { color = COLORES.texto, peso = 500, alinear = 'left', base = 'alphabetic' } = {}) {
    const c = this.ctx;
    this.fuente(mm, peso);
    c.fillStyle = color;
    c.textAlign = alinear;
    c.textBaseline = base;
    c.fillText(String(t), x * this.k, y * this.k);
  }

  /** Texto con ajuste de línea. Devuelve la y siguiente. */
  parrafo(t, x, y, anchoMax, mm = 28, op = {}) {
    const c = this.ctx;
    this.fuente(mm, op.peso ?? 500);
    const palabras = String(t).split(/\s+/);
    let linea = '';
    const alto = mm * (op.interlinea ?? 1.25);
    for (const p of palabras) {
      const prueba = linea ? `${linea} ${p}` : p;
      if (c.measureText(prueba).width / this.k > anchoMax && linea) {
        this.texto(linea, x, y, mm, op);
        y += alto;
        linea = p;
      } else linea = prueba;
    }
    if (linea) {
      this.texto(linea, x, y, mm, op);
      y += alto;
    }
    return y;
  }

  rect(x, y, w, h, r, relleno, borde) {
    const c = this.ctx;
    const k = this.k;
    c.beginPath();
    c.roundRect(x * k, y * k, w * k, h * k, r * k);
    if (relleno) {
      c.fillStyle = relleno;
      c.fill();
    }
    if (borde) {
      c.strokeStyle = borde;
      c.lineWidth = 2 * k;
      c.stroke();
    }
  }

  dibujar() {
    const c = this.ctx;
    this.fuenteMinUsada = Infinity;
    c.clearRect(0, 0, this.lienzo.width, this.lienzo.height);
    this.rect(2, 2, this.anchoMm - 4, this.altoMm - 4, 18, COLORES.fondo, COLORES.borde);
    if (this.contenido) this.contenido(this);
    for (const w of this.widgets) {
      if (w.oculto) continue;
      if (w.tipo === 'boton') this.dibujarBoton(w);
      else if (w.tipo === 'deslizador') this.dibujarDeslizador(w);
    }
    this.textura.needsUpdate = true;
    this.sucio = false;
  }

  dibujarBoton(w) {
    const hover = this.hover === w && !w.deshabilitado;
    const fondo = w.deshabilitado ? '#1b2129' : w.activo ? (w.colorActivo ?? COLORES.activo) : hover ? COLORES.botonHover : (w.color ?? COLORES.boton);
    this.rect(w.x, w.y, w.w, w.h, 10, fondo, hover ? COLORES.acento : COLORES.borde);
    const mm = w.fuente ?? 28;
    const color = w.deshabilitado ? '#5d6a77' : w.activo ? '#111' : COLORES.texto;
    if (w.multilinea) {
      this.parrafo(w.etiqueta, w.x + 14, w.y + mm + 6, w.w - 28, mm, { color, peso: 550, interlinea: 1.2 });
    } else if (w.etiqueta2) {
      this.texto(w.etiqueta, w.x + 14, w.y + w.h * 0.45, mm, { color, peso: 700 });
      this.texto(w.etiqueta2, w.x + 14, w.y + w.h * 0.45 + mm * 1.15, FUENTE_MIN_MM, { color: w.activo ? '#222' : COLORES.tenue });
    } else this.texto(w.etiqueta, w.x + w.w / 2, w.y + w.h / 2, mm, { color, peso: 650, alinear: 'center', base: 'middle' });
  }

  dibujarDeslizador(w) {
    const yC = w.y + w.h * 0.68;
    this.texto(`${w.etiqueta}: ${w.formato ? w.formato(w.valor) : Math.round(w.valor * 100) + ' %'}`, w.x, w.y + 26, 28, { color: w.deshabilitado ? '#5d6a77' : COLORES.texto });
    this.rect(w.x, yC - 5, w.w, 10, 5, '#2a3541');
    this.rect(w.x, yC - 5, w.w * w.valor, 10, 5, w.deshabilitado ? '#3a4654' : COLORES.acento);
    const cx = w.x + w.w * w.valor;
    const c = this.ctx;
    c.beginPath();
    c.arc(cx * this.k, yC * this.k, (this.hover === w ? 17 : 14) * this.k, 0, Math.PI * 2);
    c.fillStyle = w.deshabilitado ? '#5d6a77' : '#ffffff';
    c.fill();
  }

  /** Coordenadas uv del plano → mm del panel. */
  aMm(uv) {
    return { x: uv.x * this.anchoMm, y: (1 - uv.y) * this.altoMm };
  }

  widgetEn(uv) {
    const p = this.aMm(uv);
    for (let i = this.widgets.length - 1; i >= 0; i--) {
      const w = this.widgets[i];
      if (w.oculto) continue;
      const margen = w.tipo === 'deslizador' ? 16 : 0;
      if (p.x >= w.x - margen && p.x <= w.x + w.w + margen && p.y >= w.y && p.y <= w.y + w.h) return w;
    }
    return null;
  }

  /** Puntero encima (uv o null). */
  sobre(uv) {
    const w = uv ? this.widgetEn(uv) : null;
    if (w !== this.hover) {
      this.hover = w;
      this.sucio = true;
    }
    if (this.arrastre && uv) this.mover(uv);
  }

  /** Pulsación. Devuelve true si cayó en un widget. */
  pulsar(uv) {
    const w = this.widgetEn(uv);
    if (!w || w.deshabilitado) return !!w;
    if (w.tipo === 'deslizador') {
      this.arrastre = w;
      this.mover(uv);
    } else w.accion?.(w);
    this.sucio = true;
    return true;
  }

  mover(uv) {
    const w = this.arrastre;
    if (!w) return;
    const p = this.aMm(uv);
    w.valor = Math.min(1, Math.max(0, (p.x - w.x) / w.w));
    w.accion?.(w.valor, w);
    this.sucio = true;
  }

  soltar() {
    this.arrastre = null;
  }

  actualizar() {
    if (this.sucio) this.dibujar();
  }
}
