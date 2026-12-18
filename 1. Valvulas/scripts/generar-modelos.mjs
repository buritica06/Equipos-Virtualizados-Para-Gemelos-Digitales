// Fase 2: genera models/<modelo>/LOD0.glb, LOD1.glb y LOD2.glb a partir de data/valvulas.json.
//
//   node scripts/generar-modelos.mjs [idModelo …]
//
// Geometría: src/nucleo/geometria.js (paramétrica, en mm). Salida en metros (glTF), con
// nombres jerárquicos, extras por pieza (userData), geometría cuantizada
// (KHR_mesh_quantization), compresión meshopt (EXT_meshopt_compression) y la textura de
// marcas en KTX2/Basis UASTC (KHR_texture_basisu).

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as THREE from 'three';
import { Document, NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization, KHRTextureBasisu, KHRMaterialsEmissiveStrength } from '@gltf-transform/extensions';
import { weld, dedup, quantize, prune } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import { encodeToKTX2 } from 'ktx2-encoder';
import { construirValvula, MATERIALES } from '../src/nucleo/geometria.js';
import { construirDetalle, DETALLES } from '../src/nucleo/detalle.js';
import { generarAtlas } from './atlas-marcas.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const datos = JSON.parse(await readFile(path.join(raiz, 'data', 'valvulas.json'), 'utf8'));
const soloIds = process.argv.slice(2);

await MeshoptEncoder.ready;

// ── Textura de marcas en KTX2 (se codifica una vez y se incrusta en cada GLB) ──
const atlas = generarAtlas();
const ktx2 = await encodeToKTX2(new Uint8Array([0]), {
  isUASTC: true,
  enableRDO: false,
  generateMipmap: true,
  isSetKTX2SRGBTransferFunc: true,
  needSupercompression: true,
  imageDecoder: async () => ({ width: atlas.width, height: atlas.height, data: atlas.data }),
});
await mkdir(path.join(raiz, 'models'), { recursive: true });
await writeFile(path.join(raiz, 'models', 'marcas.ktx2'), ktx2);

const lineal = (hex) => {
  const c = new THREE.Color(hex); // Three.js convierte de sRGB a lineal al leer un hex
  return [c.r, c.g, c.b];
};

function aDocumento(grupo, modelo, nivel) {
  const doc = new Document();
  doc.createExtension(KHRTextureBasisu).setRequired(true);
  doc.createExtension(KHRMaterialsEmissiveStrength);
  const buffer = doc.createBuffer();
  const escena = doc.createScene(modelo.id);
  doc.getRoot().setDefaultScene(escena);
  const textura = doc.createTexture('marcas').setImage(ktx2).setMimeType('image/ktx2').setURI('marcas.ktx2');

  const mats = {};
  const material = (clave) => {
    if (mats[clave]) return mats[clave];
    const d = MATERIALES[clave];
    const m = doc
      .createMaterial(clave)
      .setBaseColorFactor([...lineal(d.color), d.opacidad ?? 1])
      .setMetallicFactor(d.metalness)
      .setRoughnessFactor(d.roughness)
      .setExtras({ nombre: d.nombre });
    if (d.textura) {
      m.setBaseColorTexture(textura).setAlphaMode('MASK').setAlphaCutoff(0.5).setDoubleSided(true);
    }
    if (d.opacidad !== undefined) m.setAlphaMode('BLEND').setDoubleSided(true);
    if (clave === 'placa') m.setDoubleSided(true);
    if (clave === 'canal') m.setDoubleSided(true);
    mats[clave] = m;
    return m;
  };

  const MM = 0.001; // el glTF va en metros
  const convertir = (obj, padre) => {
    const nodo = doc.createNode(obj.name || 'nodo');
    if (obj.isMesh) {
      const g = obj.geometry;
      const pos = g.attributes.position.array.slice();
      for (let i = 0; i < pos.length; i++) pos[i] *= MM;
      const prim = doc
        .createPrimitive()
        .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(pos)).setBuffer(buffer))
        .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(new Float32Array(g.attributes.normal.array)).setBuffer(buffer))
        .setMaterial(material(obj.userData.material));
      if (MATERIALES[obj.userData.material].textura || obj.userData.material === 'placa')
        prim.setAttribute('TEXCOORD_0', doc.createAccessor().setType('VEC2').setArray(new Float32Array(g.attributes.uv.array)).setBuffer(buffer));
      nodo.setMesh(doc.createMesh(obj.name).addPrimitive(prim));
      nodo.setExtras({ ...obj.userData });
    } else if (obj.userData && Object.keys(obj.userData).length) nodo.setExtras({ ...obj.userData });
    padre.addChild(nodo);
    for (const h of obj.children) convertir(h, nodo);
  };
  convertir(grupo, escena);
  return doc;
}

const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization, KHRTextureBasisu, KHRMaterialsEmissiveStrength])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder });

// Modelos de catálogo + modelos detallados (una referencia con despiece completo)
const modelos = [
  ...Object.values(datos.modelos).map((m) => ({ ...m, construir: (n) => construirValvula(m, datos, n) })),
  ...Object.values(DETALLES).map((d) => ({ id: d.modelo, construir: (n) => construirDetalle(datos, n) })),
].filter((m) => !soloIds.length || soloIds.includes(m.id));
const resumen = [];
for (const modelo of modelos) {
  const dir = path.join(raiz, 'models', modelo.id);
  await mkdir(dir, { recursive: true });
  for (const nivel of [0, 1, 2]) {
    const grupo = modelo.construir(nivel);
    const doc = aDocumento(grupo, modelo, nivel);
    await doc.transform(
      weld({ tolerance: 0.0000005 }),
      dedup(),
      prune({ keepLeaves: true, keepAttributes: true, keepExtras: true }),
      quantize({ quantizePosition: 16, quantizeNormal: 10, quantizeTexcoord: 12 }),
    );
    doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
    const glb = await io.writeBinary(doc);
    await writeFile(path.join(dir, `LOD${nivel}.glb`), glb);
    let tri = 0;
    let mallas = 0;
    for (const mesh of doc.getRoot().listMeshes())
      for (const p of mesh.listPrimitives()) {
        mallas++;
        tri += (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3;
      }
    resumen.push({ modelo: modelo.id, nivel, kB: +(glb.byteLength / 1024).toFixed(1), triangulos: tri, mallas });
  }
  process.stdout.write('.');
}
process.stdout.write('\n');
await writeFile(path.join(raiz, 'models', 'resumen.json'), JSON.stringify(resumen, null, 1));
const total = resumen.reduce((s, r) => s + r.kB, 0);
console.log(`Modelos: ${modelos.length} × 3 LOD = ${resumen.length} GLB, ${(total / 1024).toFixed(1)} MB`);
console.log('LOD0 máx. triángulos:', Math.max(...resumen.filter((r) => r.nivel === 0).map((r) => r.triangulos)));
console.log('LOD2 máx. triángulos:', Math.max(...resumen.filter((r) => r.nivel === 2).map((r) => r.triangulos)));
