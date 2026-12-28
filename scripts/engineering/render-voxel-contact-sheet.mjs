#!/usr/bin/env node
/**
 * @file scripts/engineering/render-voxel-contact-sheet.mjs
 * 100% offline, headless CPU multi-angle voxel PNG contact-sheet renderer.
 *
 * Zero Playwright, zero browser, zero GPU, zero external binary dependencies.
 * Pure Node.js rasterizer supporting:
 *   - Built VoxelCraftGrid / buildCraftAssetHandle / VoxelV3RigKernel handles
 *   - Pure-data descriptor meshes (buffers, glassPanes, clothParts, kinetic sub-nodes)
 *   - Three.js Group / Mesh / InstancedMesh / BufferGeometry (vertex colors or material color)
 *   - Automatic zero-node_modules Three.js shim fallback via node:module register()
 *   - LOD0 / LOD1 / LOD2 selection, eyeSockets world-space close-up & optional reticle overlay
 *   - 6-panel 3x2 contact sheet mode AND side-by-side blind A/B comparison sheet mode
 *
 * CLI usage:
 *   node scripts/engineering/render-voxel-contact-sheet.mjs --file <path> --out <out.png> [--label "<title>"] [--closeup auto|head|eyes|front] [--size 384] [--lod 0]
 *   node scripts/engineering/render-voxel-contact-sheet.mjs --compare-a <fileA> --compare-b <fileB> --out <ab.png> [--label-a "A"] [--label-b "B"] [--closeup auto|head|eyes|front] [--size 384]
 */

import fs from 'node:fs';
import path from 'node:path';
import { register } from 'node:module';
import { performance } from 'node:perf_hooks';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { deflateSync } from 'node:zlib';
import {
  isArchitecturalCategory,
  sanitizeBuildingClothParts,
} from '../../src/core/asset_runtime/clothPlacementSanitizer.js';
import {
  buildLightweightThreeGroupFromHandle,
  evaluateAssetQaParity,
} from './lib/qa-parity-gates.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============================================================================
// 1. Zero-Dependency Three.js Fallback Shim Loader
// ============================================================================

let threeRuntimeReady = false;

function buildFallbackThreeShimDataUrl() {
  const mathShimAbs = path.resolve(__dirname, '../export/lib/math-shim.mjs');
  const hasMathShim = fs.existsSync(mathShimAbs);
  const mathImport = hasMathShim
    ? `import * as M from ${JSON.stringify(pathToFileURL(mathShimAbs).href)};\n`
    : '';
  const mathExports = hasMathShim
    ? `export const { Vector3, Quaternion, Euler, Matrix4, Box3, Color, MathUtils } = M;\n`
    : `
export const MathUtils = {
  DEG2RAD: Math.PI / 180, RAD2DEG: 180 / Math.PI,
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  lerp: (a, b, t) => a + (b - a) * t,
  degToRad: (d) => d * Math.PI / 180, radToDeg: (r) => r * 180 / Math.PI,
};
export class Vector3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; this.isVector3 = true; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  clone() { return new Vector3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  dot(v) { return this.x * v.x + this.y * v.y + this.z * v.z; }
  length() { return Math.hypot(this.x, this.y, this.z); }
  normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }
  fromArray(a, o = 0) { this.x = a[o]; this.y = a[o + 1]; this.z = a[o + 2]; return this; }
  toArray(a = [], o = 0) { a[o] = this.x; a[o + 1] = this.y; a[o + 2] = this.z; return a; }
}
export class Euler {
  constructor(x = 0, y = 0, z = 0, order = 'XYZ') { this.x = x; this.y = y; this.z = z; this.order = order; }
  set(x, y, z, order = this.order) { this.x = x; this.y = y; this.z = z; this.order = order; return this; }
  clone() { return new Euler(this.x, this.y, this.z, this.order); }
}
export class Quaternion {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
  clone() { return new Quaternion(this.x, this.y, this.z, this.w); }
}
export class Matrix4 {
  constructor() { this.elements = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; }
  identity() { this.elements = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; return this; }
}
export class Box3 {
  constructor(min = new Vector3(Infinity, Infinity, Infinity), max = new Vector3(-Infinity, -Infinity, -Infinity)) { this.min = min; this.max = max; }
}
export class Color {
  constructor(c = 0xffffff) { this.r = 1; this.g = 1; this.b = 1; if (typeof c === 'number') this.setHex(c); }
  setHex(h) { this.r = ((h >> 16) & 255) / 255; this.g = ((h >> 8) & 255) / 255; this.b = (h & 255) / 255; return this; }
  getHex() { return ((Math.round(this.r * 255) << 16) | (Math.round(this.g * 255) << 8) | Math.round(this.b * 255)) >>> 0; }
}
`;

  const body = `${mathImport}${mathExports}
export const FrontSide = 0;
export const BackSide = 1;
export const DoubleSide = 2;
export const DynamicDrawUsage = 35048;
export const RGBADepthPacking = 3201;
export const ACESFilmicToneMapping = 4;

export class Vector4 {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
  clone() { return new Vector4(this.x, this.y, this.z, this.w); }
}
export class Matrix3 {
  constructor() { this.elements = [1,0,0, 0,1,0, 0,0,1]; }
  identity() { this.elements = [1,0,0, 0,1,0, 0,0,1]; return this; }
  getNormalMatrix(m4) {
    const e = m4?.elements;
    if (!e) return this.identity();
    this.elements = [e[0],e[1],e[2], e[4],e[5],e[6], e[8],e[9],e[10]];
    return this;
  }
}
export class Triangle {
  constructor(a = new Vector3(), b = new Vector3(), c = new Vector3()) { this.a = a; this.b = b; this.c = c; }
}
export class Sphere {
  constructor(center = new Vector3(), radius = -1) { this.center = center; this.radius = radius; }
}

export class BufferAttribute {
  constructor(array, itemSize, normalized = false) {
    this.array = array;
    this.itemSize = itemSize;
    this.normalized = Boolean(normalized);
    this.count = array ? Math.floor(array.length / itemSize) : 0;
  }
}
export class Float32BufferAttribute extends BufferAttribute {
  constructor(array, itemSize, normalized = false) {
    super(array instanceof Float32Array ? array : new Float32Array(array), itemSize, normalized);
  }
}
export class Uint16BufferAttribute extends BufferAttribute {
  constructor(array, itemSize, normalized = false) {
    super(array instanceof Uint16Array ? array : new Uint16Array(array), itemSize, normalized);
  }
}
export class Uint32BufferAttribute extends BufferAttribute {
  constructor(array, itemSize, normalized = false) {
    super(array instanceof Uint32Array ? array : new Uint32Array(array), itemSize, normalized);
  }
}
export class InstancedBufferAttribute extends BufferAttribute {}

export class BufferGeometry {
  constructor() {
    this.isBufferGeometry = true;
    this.attributes = Object.create(null);
    this.index = null;
    this.groups = [];
    this.drawRange = { start: 0, count: Infinity };
    this.boundingBox = null;
    this.boundingSphere = null;
    this.userData = {};
  }
  setAttribute(name, attr) { this.attributes[name] = attr; return this; }
  getAttribute(name) { return this.attributes[name]; }
  deleteAttribute(name) { delete this.attributes[name]; return this; }
  setIndex(idx) {
    if (idx == null) { this.index = null; return this; }
    this.index = idx instanceof BufferAttribute ? idx : new BufferAttribute(ArrayBuffer.isView(idx) ? idx : new Uint32Array(idx), 1);
    return this;
  }
  addGroup(start, count, materialIndex = 0) { this.groups.push({ start, count, materialIndex }); return this; }
  setDrawRange(start, count) { this.drawRange = { start, count }; return this; }
  translate(x, y, z) {
    const p = this.attributes.position?.array;
    if (p) for (let i = 0; i < p.length; i += 3) { p[i] += x; p[i + 1] += y; p[i + 2] += z; }
    return this;
  }
  scale(x, y, z) {
    const p = this.attributes.position?.array;
    if (p) for (let i = 0; i < p.length; i += 3) { p[i] *= x; p[i + 1] *= y; p[i + 2] *= z; }
    return this;
  }
  computeBoundingBox() {
    const b = new Box3();
    const p = this.attributes.position?.array;
    if (p) {
      for (let i = 0; i < p.length; i += 3) {
        if (p[i] < b.min.x) b.min.x = p[i]; if (p[i] > b.max.x) b.max.x = p[i];
        if (p[i + 1] < b.min.y) b.min.y = p[i + 1]; if (p[i + 1] > b.max.y) b.max.y = p[i + 1];
        if (p[i + 2] < b.min.z) b.min.z = p[i + 2]; if (p[i + 2] > b.max.z) b.max.z = p[i + 2];
      }
    }
    this.boundingBox = b;
    return b;
  }
  computeBoundingSphere() {
    const b = this.boundingBox || this.computeBoundingBox();
    const cx = (b.min.x + b.max.x) * 0.5, cy = (b.min.y + b.max.y) * 0.5, cz = (b.min.z + b.max.z) * 0.5;
    const r = Math.hypot(b.max.x - cx, b.max.y - cy, b.max.z - cz);
    this.boundingSphere = new Sphere(new Vector3(cx, cy, cz), Number.isFinite(r) ? r : 0);
    return this.boundingSphere;
  }
  dispose() {}
}

export class BoxGeometry extends BufferGeometry {
  constructor(w = 1, h = 1, d = 1) {
    super();
    const hx = w * 0.5, hy = h * 0.5, hz = d * 0.5;
    const pos = [
      hx,-hy, hz,  hx,-hy,-hz,  hx, hy,-hz,  hx, hy, hz,
     -hx,-hy,-hz, -hx,-hy, hz, -hx, hy, hz, -hx, hy,-hz,
     -hx, hy, hz,  hx, hy, hz,  hx, hy,-hz, -hx, hy,-hz,
     -hx,-hy,-hz,  hx,-hy,-hz,  hx,-hy, hz, -hx,-hy, hz,
     -hx,-hy, hz,  hx,-hy, hz,  hx, hy, hz, -hx, hy, hz,
      hx,-hy,-hz, -hx,-hy,-hz, -hx, hy,-hz,  hx, hy,-hz,
    ];
    const nrm = [
      1,0,0, 1,0,0, 1,0,0, 1,0,0,
     -1,0,0,-1,0,0,-1,0,0,-1,0,0,
      0,1,0, 0,1,0, 0,1,0, 0,1,0,
      0,-1,0,0,-1,0,0,-1,0,0,-1,0,
      0,0,1, 0,0,1, 0,0,1, 0,0,1,
      0,0,-1,0,0,-1,0,0,-1,0,0,-1,
    ];
    const idx = [];
    for (let f = 0; f < 6; f += 1) {
      const o = f * 4;
      idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    this.setAttribute('position', new Float32BufferAttribute(pos, 3));
    this.setAttribute('normal', new Float32BufferAttribute(nrm, 3));
    this.setIndex(new Uint16BufferAttribute(idx, 1));
  }
}

export class PlaneGeometry extends BufferGeometry {
  constructor(w = 1, h = 1) {
    super();
    const hx = w * 0.5, hy = h * 0.5;
    this.setAttribute('position', new Float32BufferAttribute([-hx,-hy,0, hx,-hy,0, hx,hy,0, -hx,hy,0], 3));
    this.setAttribute('normal', new Float32BufferAttribute([0,0,1, 0,0,1, 0,0,1, 0,0,1], 3));
    this.setIndex(new Uint16BufferAttribute([0, 1, 2, 0, 2, 3], 1));
  }
}

export class Material {
  constructor(params = {}) {
    this.color = new Color(params.color ?? 0xffffff);
    this.opacity = params.opacity ?? 1.0;
    this.transparent = Boolean(params.transparent);
    this.side = params.side ?? FrontSide;
    this.vertexColors = Boolean(params.vertexColors);
    this.metalness = params.metalness ?? 0;
    this.roughness = params.roughness ?? 0.8;
    this.emissive = new Color(params.emissive ?? 0x000000);
    this.emissiveIntensity = params.emissiveIntensity ?? 0;
    this.name = params.name || '';
    this.userData = {};
  }
  dispose() {}
}
export class MeshStandardMaterial extends Material {}
export class MeshBasicMaterial extends Material {}
export class MeshLambertMaterial extends Material {}
export class MeshPhongMaterial extends Material {}
export class MeshDepthMaterial extends Material {}
export class MeshDistanceMaterial extends Material {}
export class ShaderMaterial extends Material {
  constructor(params = {}) {
    super(params);
    this.uniforms = params.uniforms || {};
    this.vertexShader = params.vertexShader || '';
    this.fragmentShader = params.fragmentShader || '';
  }
}
export class Texture { constructor() { this.needsUpdate = false; } dispose() {} }
export class CanvasTexture extends Texture {}
export class DataTexture extends Texture {}

export class Object3D {
  constructor() {
    this.isObject3D = true;
    this.name = '';
    this.position = new Vector3(0, 0, 0);
    this.rotation = new Euler(0, 0, 0, 'XYZ');
    this.quaternion = new Quaternion(0, 0, 0, 1);
    this.scale = new Vector3(1, 1, 1);
    this.matrix = new Matrix4();
    this.matrixAutoUpdate = true;
    this.children = [];
    this.parent = null;
    this.visible = true;
    this.userData = {};
  }
  add(...objs) {
    for (const o of objs) {
      if (!o || o === this) continue;
      o.parent = this;
      this.children.push(o);
    }
    return this;
  }
  getObjectByName(name) {
    if (this.name === name) return this;
    for (const c of this.children) {
      const hit = c?.getObjectByName?.(name);
      if (hit) return hit;
    }
    return null;
  }
  traverse(fn) {
    fn(this);
    for (const c of this.children) c?.traverse?.(fn);
  }
  updateMatrix() {}
  updateMatrixWorld() {}
}
export class Group extends Object3D {
  constructor() { super(); this.isGroup = true; this.type = 'Group'; }
}
export class Mesh extends Object3D {
  constructor(geometry = null, material = null) {
    super();
    this.isMesh = true;
    this.type = 'Mesh';
    this.geometry = geometry;
    this.material = material || new MeshStandardMaterial();
  }
}
export class InstancedMesh extends Mesh {
  constructor(geometry, material, count) {
    super(geometry, material);
    this.isInstancedMesh = true;
    this.count = count;
    this.instanceMatrix = new BufferAttribute(new Float32Array(count * 16), 16);
    this.instanceColor = null;
  }
  setMatrixAt(i, m) {
    const e = m.elements || m;
    for (let k = 0; k < 16; k += 1) this.instanceMatrix.array[i * 16 + k] = e[k];
  }
  setColorAt(i, c) {
    if (!this.instanceColor) this.instanceColor = new BufferAttribute(new Float32Array(this.count * 3), 3);
    this.instanceColor.array[i * 3] = c.r;
    this.instanceColor.array[i * 3 + 1] = c.g;
    this.instanceColor.array[i * 3 + 2] = c.b;
  }
}

export class Bone extends Object3D {
  constructor() { super(); this.isBone = true; this.type = 'Bone'; }
}
export class Skeleton {
  constructor(bones = []) { this.bones = bones; }
  dispose() {}
}
export class SkinnedMesh extends Mesh {
  constructor(geometry = null, material = null) { super(geometry, material); this.isSkinnedMesh = true; this.skeleton = null; }
  bind(skeleton) { this.skeleton = skeleton; }
}
export class PerspectiveCamera extends Object3D {
  constructor(fov = 50, aspect = 1, near = 0.1, far = 2000) {
    super(); this.fov = fov; this.aspect = aspect; this.near = near; this.far = far;
  }
  updateProjectionMatrix() {}
}
export class WebGLRenderer {
  constructor() { this.domElement = null; }
  setSize() {}
  setPixelRatio() {}
  render() {}
  dispose() {}
}

export default {
  Vector3, Vector4, Quaternion, Euler, Matrix3, Matrix4, Box3, Sphere, Triangle, Color, MathUtils,
  FrontSide, BackSide, DoubleSide, DynamicDrawUsage, RGBADepthPacking, ACESFilmicToneMapping,
  BufferAttribute, Float32BufferAttribute, Uint16BufferAttribute, Uint32BufferAttribute, InstancedBufferAttribute,
  BufferGeometry, BoxGeometry, PlaneGeometry,
  Material, MeshStandardMaterial, MeshBasicMaterial, MeshLambertMaterial, MeshPhongMaterial,
  MeshDepthMaterial, MeshDistanceMaterial, ShaderMaterial, Texture, CanvasTexture, DataTexture,
  Object3D, Group, Bone, Skeleton, Mesh, SkinnedMesh, InstancedMesh, PerspectiveCamera, WebGLRenderer,
};
`;
  return `data:text/javascript;base64,${Buffer.from(body, 'utf8').toString('base64')}`;
}

export async function ensureThreeRuntime() {
  if (threeRuntimeReady) return;
  try {
    await import('three');
    threeRuntimeReady = true;
    return;
  } catch {
    // Fallback to zero-dependency pure-JS Three.js shim when node_modules/three is absent.
  }
  const shimUrl = buildFallbackThreeShimDataUrl();
  const hookSrc = `export async function resolve(specifier, context, nextResolve) {
    if (specifier === 'three') return { url: ${JSON.stringify(shimUrl)}, shortCircuit: true };
    return nextResolve(specifier, context);
  }`;
  register(`data:text/javascript;base64,${Buffer.from(hookSrc, 'utf8').toString('base64')}`);
  threeRuntimeReady = true;
}

// ============================================================================
// 2. Self-Contained PNG Encoder (Node zlib + IEEE 802.3 CRC32 + Sub filter)
// ============================================================================

const PNG_SIG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

const CRC32_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = data.byteLength >>> 0;
  const out = new Uint8Array(12 + len);
  const view = new DataView(out.buffer);
  view.setUint32(0, len, false);
  out[4] = type.charCodeAt(0);
  out[5] = type.charCodeAt(1);
  out[6] = type.charCodeAt(2);
  out[7] = type.charCodeAt(3);
  if (len > 0) out.set(data, 8);
  view.setUint32(8 + len, crc32(out.subarray(4, 8 + len)), false);
  return out;
}

export function encodePngRgba(width, height, rgba) {
  const w = width >>> 0;
  const h = height >>> 0;
  const ihdr = new Uint8Array(13);
  const ihdrView = new DataView(ihdr.buffer);
  ihdrView.setUint32(0, w, false);
  ihdrView.setUint32(4, h, false);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const rowBytes = w * 4;
  const raw = new Uint8Array(h * (1 + rowBytes));
  // Filter type 1 (Sub): faster deflate + smaller PNG on studio backdrops and voxel plateaus.
  for (let y = 0; y < h; y += 1) {
    const srcOff = y * rowBytes;
    const dstOff = y * (1 + rowBytes);
    raw[dstOff] = 1;
    raw[dstOff + 1] = rgba[srcOff];
    raw[dstOff + 2] = rgba[srcOff + 1];
    raw[dstOff + 3] = rgba[srcOff + 2];
    raw[dstOff + 4] = rgba[srcOff + 3];
    for (let x = 4; x < rowBytes; x += 1) {
      raw[dstOff + 1 + x] = (rgba[srcOff + x] - rgba[srcOff + x - 4]) & 0xff;
    }
  }

  const compressed = deflateSync(raw, { level: 5 });
  const c1 = pngChunk('IHDR', ihdr);
  const c2 = pngChunk('IDAT', new Uint8Array(compressed.buffer, compressed.byteOffset, compressed.byteLength));
  const c3 = pngChunk('IEND', new Uint8Array(0));
  const out = new Uint8Array(PNG_SIG.length + c1.length + c2.length + c3.length);
  let p = 0;
  out.set(PNG_SIG, p); p += PNG_SIG.length;
  out.set(c1, p); p += c1.length;
  out.set(c2, p); p += c2.length;
  out.set(c3, p);
  return out;
}

// ============================================================================
// 3. Built-in 5x7 Crisp ASCII Bitmap Font & 2D HUD Primitives
// ============================================================================

const FONT_5X7 = Object.freeze({
  ' ': [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
  '!': [0x04, 0x04, 0x04, 0x04, 0x04, 0x00, 0x04],
  '"': [0x0a, 0x0a, 0x0a, 0x00, 0x00, 0x00, 0x00],
  '#': [0x0a, 0x0a, 0x1f, 0x0a, 0x1f, 0x0a, 0x0a],
  '$': [0x04, 0x0f, 0x14, 0x0e, 0x05, 0x1e, 0x04],
  '%': [0x18, 0x19, 0x02, 0x04, 0x08, 0x13, 0x03],
  '&': [0x0c, 0x12, 0x14, 0x08, 0x15, 0x12, 0x0d],
  "'": [0x04, 0x04, 0x08, 0x00, 0x00, 0x00, 0x00],
  '(': [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02],
  ')': [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
  '*': [0x00, 0x0a, 0x04, 0x1f, 0x04, 0x0a, 0x00],
  '+': [0x00, 0x04, 0x04, 0x1f, 0x04, 0x04, 0x00],
  ',': [0x00, 0x00, 0x00, 0x00, 0x04, 0x04, 0x08],
  '-': [0x00, 0x00, 0x00, 0x1f, 0x00, 0x00, 0x00],
  '.': [0x00, 0x00, 0x00, 0x00, 0x00, 0x0c, 0x0c],
  '/': [0x01, 0x02, 0x02, 0x04, 0x08, 0x08, 0x10],
  '0': [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  '1': [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  '2': [0x0e, 0x11, 0x01, 0x06, 0x08, 0x10, 0x1f],
  '3': [0x1e, 0x01, 0x01, 0x0e, 0x01, 0x01, 0x1e],
  '4': [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  '5': [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  '6': [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  '7': [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  '8': [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  '9': [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  ':': [0x00, 0x0c, 0x0c, 0x00, 0x0c, 0x0c, 0x00],
  ';': [0x00, 0x04, 0x04, 0x00, 0x04, 0x04, 0x08],
  '<': [0x02, 0x04, 0x08, 0x10, 0x08, 0x04, 0x02],
  '=': [0x00, 0x00, 0x1f, 0x00, 0x1f, 0x00, 0x00],
  '>': [0x08, 0x04, 0x02, 0x01, 0x02, 0x04, 0x08],
  '?': [0x0e, 0x11, 0x01, 0x02, 0x04, 0x00, 0x04],
  '@': [0x0e, 0x11, 0x17, 0x15, 0x17, 0x10, 0x0e],
  'A': [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  'B': [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  'C': [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  'D': [0x1c, 0x12, 0x11, 0x11, 0x11, 0x12, 0x1c],
  'E': [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  'F': [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  'G': [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  'H': [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  'I': [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  'J': [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0c],
  'K': [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  'L': [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  'M': [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  'N': [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  'O': [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  'P': [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  'Q': [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d],
  'R': [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  'S': [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  'T': [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  'U': [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  'V': [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  'W': [0x11, 0x11, 0x11, 0x15, 0x15, 0x1b, 0x11],
  'X': [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  'Y': [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04],
  'Z': [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  '[': [0x0e, 0x08, 0x08, 0x08, 0x08, 0x08, 0x0e],
  '\\': [0x10, 0x08, 0x08, 0x04, 0x02, 0x02, 0x01],
  ']': [0x0e, 0x02, 0x02, 0x02, 0x02, 0x02, 0x0e],
  '^': [0x04, 0x0a, 0x11, 0x00, 0x00, 0x00, 0x00],
  '_': [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x1f],
  '`': [0x08, 0x04, 0x02, 0x00, 0x00, 0x00, 0x00],
  'a': [0x00, 0x00, 0x0e, 0x01, 0x0f, 0x11, 0x0f],
  'b': [0x10, 0x10, 0x1e, 0x11, 0x11, 0x11, 0x1e],
  'c': [0x00, 0x00, 0x0e, 0x10, 0x10, 0x10, 0x0e],
  'd': [0x01, 0x01, 0x0f, 0x11, 0x11, 0x11, 0x0f],
  'e': [0x00, 0x00, 0x0e, 0x11, 0x1f, 0x10, 0x0e],
  'f': [0x06, 0x08, 0x1e, 0x08, 0x08, 0x08, 0x08],
  'g': [0x00, 0x0f, 0x11, 0x11, 0x0f, 0x01, 0x0e],
  'h': [0x10, 0x10, 0x1e, 0x11, 0x11, 0x11, 0x11],
  'i': [0x04, 0x00, 0x0c, 0x04, 0x04, 0x04, 0x0e],
  'j': [0x02, 0x00, 0x06, 0x02, 0x02, 0x12, 0x0c],
  'k': [0x10, 0x10, 0x12, 0x14, 0x18, 0x14, 0x12],
  'l': [0x0c, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  'm': [0x00, 0x00, 0x1a, 0x15, 0x15, 0x15, 0x15],
  'n': [0x00, 0x00, 0x1e, 0x11, 0x11, 0x11, 0x11],
  'o': [0x00, 0x00, 0x0e, 0x11, 0x11, 0x11, 0x0e],
  'p': [0x00, 0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10],
  'q': [0x00, 0x0f, 0x11, 0x11, 0x0f, 0x01, 0x01],
  'r': [0x00, 0x00, 0x16, 0x19, 0x10, 0x10, 0x10],
  's': [0x00, 0x00, 0x0f, 0x10, 0x0e, 0x01, 0x1e],
  't': [0x08, 0x08, 0x1e, 0x08, 0x08, 0x09, 0x06],
  'u': [0x00, 0x00, 0x11, 0x11, 0x11, 0x11, 0x0f],
  'v': [0x00, 0x00, 0x11, 0x11, 0x11, 0x0a, 0x04],
  'w': [0x00, 0x00, 0x11, 0x11, 0x15, 0x15, 0x0a],
  'x': [0x00, 0x00, 0x11, 0x0a, 0x04, 0x0a, 0x11],
  'y': [0x00, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  'z': [0x00, 0x00, 0x1f, 0x02, 0x04, 0x08, 0x1f],
  '{': [0x02, 0x04, 0x04, 0x08, 0x04, 0x04, 0x02],
  '|': [0x04, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  '}': [0x08, 0x04, 0x04, 0x02, 0x04, 0x04, 0x08],
  '~': [0x00, 0x00, 0x08, 0x15, 0x02, 0x00, 0x00],
});

function sanitizeAscii(text, maxLen = 80) {
  const cleaned = String(text ?? '')
    .replace(/\u00b7/g, '|')
    .replace(/[^\x20-\x7e]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, Math.max(1, maxLen - 3))}...`;
}

function measureTextWidth(str, scale = 1) {
  if (!str) return 0;
  return (str.length * 6 - 1) * scale;
}

function blendPixel(fb, W, H, x, y, r, g, b, a) {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const idx = (y * W + x) * 4;
  if (a >= 255) {
    fb[idx] = r;
    fb[idx + 1] = g;
    fb[idx + 2] = b;
    fb[idx + 3] = 255;
  } else if (a > 0) {
    const inv = 255 - a;
    fb[idx] = (r * a + fb[idx] * inv + 127) >> 8;
    fb[idx + 1] = (g * a + fb[idx + 1] * inv + 127) >> 8;
    fb[idx + 2] = (b * a + fb[idx + 2] * inv + 127) >> 8;
    fb[idx + 3] = 255;
  }
}

function fillRect(fb, W, H, x0, y0, w, h, r, g, b, a = 255) {
  const xa = Math.max(0, Math.floor(x0));
  const ya = Math.max(0, Math.floor(y0));
  const xb = Math.min(W, Math.floor(x0 + w));
  const yb = Math.min(H, Math.floor(y0 + h));
  if (xa >= xb || ya >= yb) return;
  if (a >= 255) {
    for (let y = ya; y < yb; y += 1) {
      let idx = (y * W + xa) * 4;
      for (let x = xa; x < xb; x += 1) {
        fb[idx] = r;
        fb[idx + 1] = g;
        fb[idx + 2] = b;
        fb[idx + 3] = 255;
        idx += 4;
      }
    }
  } else {
    const inv = 255 - a;
    for (let y = ya; y < yb; y += 1) {
      let idx = (y * W + xa) * 4;
      for (let x = xa; x < xb; x += 1) {
        fb[idx] = (r * a + fb[idx] * inv + 127) >> 8;
        fb[idx + 1] = (g * a + fb[idx + 1] * inv + 127) >> 8;
        fb[idx + 2] = (b * a + fb[idx + 2] * inv + 127) >> 8;
        fb[idx + 3] = 255;
        idx += 4;
      }
    }
  }
}

function drawLine(fb, W, H, x0, y0, x1, y1, r, g, b, a = 255) {
  let ix0 = Math.round(x0);
  let iy0 = Math.round(y0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const dx = Math.abs(ix1 - ix0);
  const dy = -Math.abs(iy1 - iy0);
  const sx = ix0 < ix1 ? 1 : -1;
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx + dy;
  while (true) {
    blendPixel(fb, W, H, ix0, iy0, r, g, b, a);
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = err * 2;
    if (e2 >= dy) { err += dy; ix0 += sx; }
    if (e2 <= dx) { err += dx; iy0 += sy; }
  }
}

function drawText(fb, W, H, x, y, rawStr, scale = 1, r = 240, g = 244, b = 248, a = 255) {
  const str = sanitizeAscii(rawStr, 200);
  let cx = Math.round(x);
  const cy = Math.round(y);
  for (let i = 0; i < str.length; i += 1) {
    const glyph = FONT_5X7[str[i]] || FONT_5X7['?'];
    for (let row = 0; row < 7; row += 1) {
      const bits = glyph[row];
      if (bits === 0) continue;
      for (let col = 0; col < 5; col += 1) {
        if (bits & (1 << (4 - col))) {
          if (scale === 1) {
            blendPixel(fb, W, H, cx + col, cy + row, r, g, b, a);
          } else {
            fillRect(fb, W, H, cx + col * scale, cy + row * scale, scale, scale, r, g, b, a);
          }
        }
      }
    }
    cx += 6 * scale;
  }
}

function drawBadge(fb, W, H, x, y, rawText, scale = 1, opts = {}) {
  const text = sanitizeAscii(rawText, 64);
  if (!text) return 0;
  const padX = opts.padX ?? (scale === 1 ? 6 : 8);
  const padY = opts.padY ?? (scale === 1 ? 4 : 5);
  const tw = measureTextWidth(text, scale);
  const th = 7 * scale;
  const bw = tw + padX * 2;
  const bh = th + padY * 2;
  const bx = opts.alignRight ? Math.round(x - bw) : Math.round(x);
  const by = Math.round(y);
  const bg = opts.bg ?? [24, 29, 38, 212];
  const fg = opts.fg ?? [242, 246, 250, 255];
  const border = opts.border ?? [255, 255, 255, 42];
  fillRect(fb, W, H, bx, by, bw, bh, bg[0], bg[1], bg[2], bg[3]);
  // Crisp 1px top/bottom/left/right hairline
  fillRect(fb, W, H, bx, by, bw, 1, border[0], border[1], border[2], border[3]);
  fillRect(fb, W, H, bx, by + bh - 1, bw, 1, border[0], border[1], border[2], border[3]);
  fillRect(fb, W, H, bx, by + 1, 1, bh - 2, border[0], border[1], border[2], border[3]);
  fillRect(fb, W, H, bx + bw - 1, by + 1, 1, bh - 2, border[0], border[1], border[2], border[3]);
  drawText(fb, W, H, bx + padX, by + padY, text, scale, fg[0], fg[1], fg[2], fg[3]);
  return bw;
}

// ============================================================================
// 4. Pure-JS 3D Math Helpers
// ============================================================================

function mat4Identity() {
  return new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}

function mat4Multiply(a, b) {
  const out = new Float64Array(16);
  for (let col = 0; col < 4; col += 1) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function eulerToQuat(rx, ry, rz, order = 'XYZ') {
  const c1 = Math.cos(rx * 0.5), s1 = Math.sin(rx * 0.5);
  const c2 = Math.cos(ry * 0.5), s2 = Math.sin(ry * 0.5);
  const c3 = Math.cos(rz * 0.5), s3 = Math.sin(rz * 0.5);
  switch (String(order || 'XYZ').toUpperCase()) {
    case 'YXZ': return [s1*c2*c3 + c1*s2*s3, c1*s2*c3 - s1*c2*s3, c1*c2*s3 - s1*s2*c3, c1*c2*c3 + s1*s2*s3];
    case 'ZXY': return [s1*c2*c3 - c1*s2*s3, c1*s2*c3 + s1*c2*s3, c1*c2*s3 + s1*s2*c3, c1*c2*c3 - s1*s2*s3];
    case 'ZYX': return [s1*c2*c3 - c1*s2*s3, c1*s2*c3 + s1*c2*s3, c1*c2*s3 - s1*s2*c3, c1*c2*c3 + s1*s2*s3];
    case 'YZX': return [s1*c2*c3 + c1*s2*s3, c1*s2*c3 + s1*c2*s3, c1*c2*s3 - s1*s2*c3, c1*c2*c3 - s1*s2*s3];
    case 'XZY': return [s1*c2*c3 - c1*s2*s3, c1*s2*c3 - s1*c2*s3, c1*c2*s3 + s1*s2*c3, c1*c2*c3 + s1*s2*s3];
    default:    return [s1*c2*c3 + c1*s2*s3, c1*s2*c3 - s1*c2*s3, c1*c2*s3 + s1*s2*c3, c1*c2*c3 - s1*s2*s3];
  }
}

function composeTRS(pos, quat, scl) {
  const [px, py, pz] = pos;
  const [qx, qy, qz, qw] = quat;
  const [sx, sy, sz] = scl;
  const x2 = qx + qx, y2 = qy + qy, z2 = qz + qz;
  const xx = qx * x2, xy = qx * y2, xz = qx * z2;
  const yy = qy * y2, yz = qy * z2, zz = qz * z2;
  const wx = qw * x2, wy = qw * y2, wz = qw * z2;
  return new Float64Array([
    (1 - (yy + zz)) * sx, (xy + wz) * sx, (xz - wy) * sx, 0,
    (xy - wz) * sy, (1 - (xx + zz)) * sy, (yz + wx) * sy, 0,
    (xz + wy) * sz, (yz - wx) * sz, (1 - (xx + yy)) * sz, 0,
    px, py, pz, 1,
  ]);
}

function readVec3(v, fallback) {
  if (!v) return fallback;
  if (Array.isArray(v) || ArrayBuffer.isView(v)) {
    return [
      Number.isFinite(v[0]) ? Number(v[0]) : fallback[0],
      Number.isFinite(v[1]) ? Number(v[1]) : fallback[1],
      Number.isFinite(v[2]) ? Number(v[2]) : fallback[2],
    ];
  }
  if (typeof v === 'object') {
    return [
      Number.isFinite(v.x) ? Number(v.x) : fallback[0],
      Number.isFinite(v.y) ? Number(v.y) : fallback[1],
      Number.isFinite(v.z) ? Number(v.z) : fallback[2],
    ];
  }
  return fallback;
}

function readQuat(node) {
  const r = node?.rotation;
  const hasEuler = r && (
    (Number.isFinite(r.x) && r.x !== 0) ||
    (Number.isFinite(r.y) && r.y !== 0) ||
    (Number.isFinite(r.z) && r.z !== 0) ||
    (Array.isArray(r) && (r[0] || r[1] || r[2]))
  );
  const q = node?.quaternion;
  const hasNonIdentityQuat = q && (
    (Array.isArray(q) || ArrayBuffer.isView(q))
      ? (q.length >= 4 && (q[0] !== 0 || q[1] !== 0 || q[2] !== 0 || q[3] !== 1))
      : (typeof q === 'object' && Number.isFinite(q.w) && (q.x !== 0 || q.y !== 0 || q.z !== 0 || q.w !== 1))
  );
  // Three.js updates quaternion on updateMatrix(), while pure-data nodes often mutate rotation directly.
  if (hasNonIdentityQuat) {
    if (Array.isArray(q) || ArrayBuffer.isView(q)) {
      return [Number(q[0]), Number(q[1]), Number(q[2]), Number(q[3])];
    }
    return [Number(q.x), Number(q.y), Number(q.z), Number(q.w)];
  }
  if (hasEuler) {
    const rx = Number.isFinite(r.x) ? Number(r.x) : Array.isArray(r) ? Number(r[0] || 0) : 0;
    const ry = Number.isFinite(r.y) ? Number(r.y) : Array.isArray(r) ? Number(r[1] || 0) : 0;
    const rz = Number.isFinite(r.z) ? Number(r.z) : Array.isArray(r) ? Number(r[2] || 0) : 0;
    return eulerToQuat(rx, ry, rz, r.order || 'XYZ');
  }
  return [0, 0, 0, 1];
}

function extractLocalMatrix(node) {
  if (!node || typeof node !== 'object') return mat4Identity();
  if (node.matrix && (Array.isArray(node.matrix) || ArrayBuffer.isView(node.matrix)) && node.matrix.length === 16) {
    return Float64Array.from(node.matrix, Number);
  }
  if (node.matrix?.elements && node.matrix.elements.length === 16 && node.matrixAutoUpdate === false) {
    return Float64Array.from(node.matrix.elements, Number);
  }
  if (node.transform) {
    if ((Array.isArray(node.transform) || ArrayBuffer.isView(node.transform)) && node.transform.length === 16) {
      return Float64Array.from(node.transform, Number);
    }
    if (typeof node.transform === 'object') {
      return composeTRS(
        readVec3(node.transform.position, [0, 0, 0]),
        readQuat(node.transform),
        readVec3(node.transform.scale, [1, 1, 1])
      );
    }
  }
  return composeTRS(
    readVec3(node.position, [0, 0, 0]),
    readQuat(node),
    readVec3(node.scale, [1, 1, 1])
  );
}

function mat3NormalFromMat4(m) {
  // Inverse transpose of upper-left 3x3 for accurate normal transformation under non-uniform scale.
  const a00 = m[0], a01 = m[4], a02 = m[8];
  const a10 = m[1], a11 = m[5], a12 = m[9];
  const a20 = m[2], a21 = m[6], a22 = m[10];
  const c00 = a11 * a22 - a12 * a21;
  const c01 = a12 * a20 - a10 * a22;
  const c02 = a10 * a21 - a11 * a20;
  const det = a00 * c00 + a01 * c01 + a02 * c02;
  if (Math.abs(det) < 1e-12) {
    return { n: new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1]), det: 1 };
  }
  const invDet = 1 / det;
  // Column-major 3x3 of (M^-1)^T
  return {
    n: new Float64Array([
      c00 * invDet, c01 * invDet, c02 * invDet,
      (a02 * a21 - a01 * a22) * invDet, (a00 * a22 - a02 * a20) * invDet, (a01 * a20 - a00 * a21) * invDet,
      (a01 * a12 - a02 * a11) * invDet, (a02 * a10 - a00 * a12) * invDet, (a00 * a11 - a01 * a10) * invDet,
    ]),
    det,
  };
}

function transformPoint(m, x, y, z) {
  return [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
  ];
}

function transformDir(m, x, y, z) {
  const dx = m[0] * x + m[4] * y + m[8] * z;
  const dy = m[1] * x + m[5] * y + m[9] * z;
  const dz = m[2] * x + m[6] * y + m[10] * z;
  const len = Math.hypot(dx, dy, dz) || 1;
  return [dx / len, dy / len, dz / len];
}

function createEmptyBounds() {
  return {
    minX: Infinity, minY: Infinity, minZ: Infinity,
    maxX: -Infinity, maxY: -Infinity, maxZ: -Infinity,
  };
}

function expandBounds(b, x, y, z) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return;
  if (x < b.minX) b.minX = x;
  if (x > b.maxX) b.maxX = x;
  if (y < b.minY) b.minY = y;
  if (y > b.maxY) b.maxY = y;
  if (z < b.minZ) b.minZ = z;
  if (z > b.maxZ) b.maxZ = z;
}

function isBoundsValid(b) {
  return b && Number.isFinite(b.minX) && b.maxX >= b.minX;
}

// ============================================================================
// 5. Asset Loader & Geometry Extractor (VoxelCraftGrid + Three.js + Pure-Data)
// ============================================================================

const MAT_MATTE = 0;
const MAT_METAL = 1;
const MAT_GLAZE = 2;
const MAT_EMISSIVE = 3;
const MAT_EYE_CORNEA = 4;
const MAT_TRANSLUCENT = 5;
const MAT_EYE_LUMINOUS = 6;

const TRANSLUCENT_KEY_RE = /^(?:translucent(?:_.+)?|(?:slime_|ooze_)?gel|(?:ice_)?crystal|(?:emissive_|stained_)?glass|glass_window|water(?:_surface(?:_jet)?)?|amber_gem|frost_web)$/i;
const EMISSIVE_KEY_RE = /(?:emissive|glow|lantern|rune|lava|flame|fire|beacon|plasma)/i;
const METAL_KEY_RE = /(?:metal|iron|steel|brass|copper|bronze|gold|silver|chrome|forged)/i;
const GLAZE_KEY_RE = /(?:glaze|ceramic|porcelain|lacquer|enamel|ivory|chitin|horn)/i;

function classifyMaterial(materialKey, materialObj) {
  const key = String(materialKey || materialObj?.name || '').toLowerCase();
  const isEyeLuminous =
    key === 'eye_luminous' ||
    key === 'luminous_eye' ||
    key === 'glowing_eye' ||
    key === 'arcane_eye' ||
    key === 'eye_visor' ||
    key === 'eye_glow';
  if (isEyeLuminous) {
    return { cls: MAT_EYE_LUMINOUS, translucent: false, opacity: 1.0, doubleSided: false };
  }
  const isEyeCornea = key === 'eye_cornea' || key.includes('cornea');
  if (isEyeCornea) {
    return { cls: MAT_EYE_CORNEA, translucent: false, opacity: 1.0, doubleSided: false };
  }
  const isEmissive = EMISSIVE_KEY_RE.test(key) ||
    (materialObj?.emissiveIntensity > 0.25 && materialObj?.emissive &&
      ((materialObj.emissive.r || 0) + (materialObj.emissive.g || 0) + (materialObj.emissive.b || 0) > 0.15));
  if (isEmissive && !key.includes('glass')) {
    return { cls: MAT_EMISSIVE, translucent: false, opacity: 1.0, doubleSided: materialObj?.side === 2 };
  }
  const isTranslucent = Boolean(materialObj?.transparent) ||
    (Number.isFinite(materialObj?.opacity) && materialObj.opacity < 0.96) ||
    TRANSLUCENT_KEY_RE.test(key);
  if (isTranslucent) {
    const op = Number.isFinite(materialObj?.opacity) ? Math.max(0.15, Math.min(0.95, materialObj.opacity)) : 0.48;
    const dbl = materialObj ? materialObj.side === 2 : true;
    return { cls: MAT_TRANSLUCENT, translucent: true, opacity: op, doubleSided: dbl };
  }
  const isMetal = METAL_KEY_RE.test(key) || (Number.isFinite(materialObj?.metalness) && materialObj.metalness >= 0.45);
  if (isMetal) {
    return { cls: MAT_METAL, translucent: false, opacity: 1.0, doubleSided: materialObj?.side === 2 };
  }
  const isGlaze = GLAZE_KEY_RE.test(key) || (Number.isFinite(materialObj?.roughness) && materialObj.roughness <= 0.35);
  if (isGlaze) {
    return { cls: MAT_GLAZE, translucent: false, opacity: 1.0, doubleSided: materialObj?.side === 2 };
  }
  return { cls: MAT_MATTE, translucent: false, opacity: 1.0, doubleSided: materialObj?.side === 2 };
}

function parseColorRgb01(val, fallback = [0.78, 0.78, 0.80]) {
  if (val == null) return fallback;
  if (typeof val === 'number' && Number.isFinite(val)) {
    const h = val >>> 0;
    return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
  }
  if (typeof val === 'string') {
    const clean = val.trim().replace(/^#|^0x/i, '');
    if (/^[0-9a-f]{6}$/i.test(clean)) {
      const h = parseInt(clean, 16);
      return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
    }
  }
  if (Array.isArray(val) || ArrayBuffer.isView(val)) {
    if (val.length >= 3) {
      const s = (val[0] > 1.01 || val[1] > 1.01 || val[2] > 1.01) ? (1 / 255) : 1;
      return [val[0] * s, val[1] * s, val[2] * s];
    }
  }
  if (typeof val === 'object' && Number.isFinite(val.r) && Number.isFinite(val.g) && Number.isFinite(val.b)) {
    const s = (val.r > 1.01 || val.g > 1.01 || val.b > 1.01) ? (1 / 255) : 1;
    return [val.r * s, val.g * s, val.b * s];
  }
  return fallback;
}

function unwrapAttr(attrOrArr, defaultItemSize = 3) {
  if (!attrOrArr) return null;
  if (ArrayBuffer.isView(attrOrArr) || Array.isArray(attrOrArr)) {
    return {
      array: attrOrArr,
      itemSize: defaultItemSize,
      stride: defaultItemSize,
      offset: 0,
      count: Math.floor(attrOrArr.length / defaultItemSize),
      normalized: false,
    };
  }
  const arr = attrOrArr.array || attrOrArr.data?.array;
  if (!arr || typeof arr.length !== 'number') return null;
  const itemSize = Number(attrOrArr.itemSize || defaultItemSize);
  const isInterleaved = Boolean(attrOrArr.isInterleavedBufferAttribute || attrOrArr.data?.stride);
  const stride = isInterleaved
    ? Number(attrOrArr.data?.stride || attrOrArr.stride || itemSize)
    : Number(attrOrArr.stride || itemSize);
  const offset = Number(attrOrArr.offset || 0);
  const count = Number.isFinite(attrOrArr.count)
    ? attrOrArr.count
    : Math.floor((arr.length - offset) / stride);
  return {
    array: arr,
    itemSize,
    stride,
    offset,
    count,
    normalized: Boolean(attrOrArr.normalized),
  };
}

class PackedMeshBuilder {
  constructor() {
    this.pos = [];
    this.nrm = [];
    this.col = [];
    this.vtxFlags = []; // bit 0..3 = matClass, bit 5 = hasBakedShade
    this.opaqueIdx = [];
    this.transIdx = [];
    this.transAlpha = [];
    this.vertexCount = 0;
    this.bounds = createEmptyBounds();
    this.eyeCorneaBounds = createEmptyBounds();
    this.hasEyeCorneaVoxels = false;
    this.hasEyeLuminousVoxels = false;
  }

  addGeometry({
    posAttr,
    nrmAttr,
    colAttr,
    idxAttr,
    worldMat,
    materialKey,
    materialObj,
    instanceColor,
    drawRange,
    groups,
    hasBakedShade,
    nodeBoundsAcc,
  }) {
    const pos = unwrapAttr(posAttr, 3);
    if (!pos || pos.count <= 0) return;
    const nrm = unwrapAttr(nrmAttr, 3);
    const col = unwrapAttr(colAttr, 3);
    const idx = unwrapAttr(idxAttr, 1);

    const { n: nMat, det } = mat3NormalFromMat4(worldMat);
    const mirrorFlip = det < 0;

    // Detect if vertex colors are 0..255 instead of 0..1
    let colScale = 1.0;
    if (col && col.count > 0) {
      let maxC = 0;
      const sampleN = Math.min(col.count, 64);
      for (let i = 0; i < sampleN; i += 1) {
        const b = col.offset + i * col.stride;
        if (col.array[b] > maxC) maxC = col.array[b];
        if (col.array[b + 1] > maxC) maxC = col.array[b + 1];
        if (col.array[b + 2] > maxC) maxC = col.array[b + 2];
      }
      if (maxC > 1.01) colScale = 1 / 255;
    }

    const totalElems = idx ? idx.count : pos.count;
    const rangeStart = Math.max(0, Number(drawRange?.start || 0));
    const rawCount = (drawRange && Number.isFinite(drawRange.count) && drawRange.count >= 0)
      ? drawRange.count
      : totalElems - rangeStart;
    const effectiveEnd = Math.min(totalElems, rangeStart + rawCount);
    if (effectiveEnd <= rangeStart) return;

    const groupList = Array.isArray(groups) && groups.length > 0
      ? groups
      : [{ start: rangeStart, count: effectiveEnd - rangeStart, materialIndex: 0 }];

    for (const grp of groupList) {
      const gStart = Math.max(rangeStart, grp.start || 0);
      const gEnd = Math.min(effectiveEnd, (grp.start || 0) + (grp.count ?? (effectiveEnd - rangeStart)));
      if (gEnd - gStart < 3) continue;

      const matObj = Array.isArray(materialObj)
        ? (materialObj[grp.materialIndex || 0] || materialObj[0])
        : materialObj;
      const matInfo = classifyMaterial(materialKey, matObj);
      const fallbackRgb = instanceColor
        ? parseColorRgb01(instanceColor)
        : parseColorRgb01(matObj?.color, [0.76, 0.77, 0.80]);
      const instTint = (instanceColor && col) ? parseColorRgb01(instanceColor, [1, 1, 1]) : null;
      const flags = (matInfo.cls & 0x0f) | (hasBakedShade ? 32 : 0);
      const alphaByte = Math.max(1, Math.min(255, Math.round(matInfo.opacity * 255)));

      // Map source vertex index -> local packed vertex index for this group
      const remap = new Int32Array(pos.count).fill(-1);
      const emitVertex = (srcVi, fallbackNormal) => {
        if (nrm && remap[srcVi] >= 0) return remap[srcVi];
        const pb = pos.offset + srcVi * pos.stride;
        const lx = pos.array[pb], ly = pos.array[pb + 1], lz = pos.array[pb + 2];
        const wx = worldMat[0] * lx + worldMat[4] * ly + worldMat[8] * lz + worldMat[12];
        const wy = worldMat[1] * lx + worldMat[5] * ly + worldMat[9] * lz + worldMat[13];
        const wz = worldMat[2] * lx + worldMat[6] * ly + worldMat[10] * lz + worldMat[14];

        let nx, ny, nz;
        if (nrm && srcVi < nrm.count) {
          const nb = nrm.offset + srcVi * nrm.stride;
          const rnx = nrm.array[nb], rny = nrm.array[nb + 1], rnz = nrm.array[nb + 2];
          nx = nMat[0] * rnx + nMat[3] * rny + nMat[6] * rnz;
          ny = nMat[1] * rnx + nMat[4] * rny + nMat[7] * rnz;
          nz = nMat[2] * rnx + nMat[5] * rny + nMat[8] * rnz;
          const nlen = Math.hypot(nx, ny, nz);
          if (nlen > 1e-6) { nx /= nlen; ny /= nlen; nz /= nlen; }
          else { [nx, ny, nz] = fallbackNormal; }
        } else {
          [nx, ny, nz] = fallbackNormal;
        }

        let cr, cg, cb;
        if (col && srcVi < col.count) {
          const cbOff = col.offset + srcVi * col.stride;
          cr = col.array[cbOff] * colScale;
          cg = col.array[cbOff + 1] * colScale;
          cb = col.array[cbOff + 2] * colScale;
          if (instTint) { cr *= instTint[0]; cg *= instTint[1]; cb *= instTint[2]; }
        } else {
          cr = fallbackRgb[0]; cg = fallbackRgb[1]; cb = fallbackRgb[2];
        }

        const outIdx = this.vertexCount++;
        this.pos.push(wx, wy, wz);
        this.nrm.push(nx, ny, nz);
        this.col.push(cr, cg, cb);
        this.vtxFlags.push(flags);

        expandBounds(this.bounds, wx, wy, wz);
        if (nodeBoundsAcc) expandBounds(nodeBoundsAcc, wx, wy, wz);
        if (matInfo.cls === MAT_EYE_CORNEA || matInfo.cls === MAT_EYE_LUMINOUS) {
          this.hasEyeCorneaVoxels = true;
          if (matInfo.cls === MAT_EYE_LUMINOUS) this.hasEyeLuminousVoxels = true;
          expandBounds(this.eyeCorneaBounds, wx, wy, wz);
        }
        if (nrm) remap[srcVi] = outIdx;
        return outIdx;
      };

      const emitFlippedVertex = (vIdx) => {
        const outIdx = this.vertexCount++;
        const o3 = vIdx * 3;
        this.pos.push(this.pos[o3], this.pos[o3 + 1], this.pos[o3 + 2]);
        this.nrm.push(-this.nrm[o3], -this.nrm[o3 + 1], -this.nrm[o3 + 2]);
        this.col.push(this.col[o3], this.col[o3 + 1], this.col[o3 + 2]);
        this.vtxFlags.push(this.vtxFlags[vIdx]);
        return outIdx;
      };

      for (let i = gStart; i + 2 < gEnd; i += 3) {
        let i0 = idx ? Number(idx.array[idx.offset + i]) : i;
        let i1 = idx ? Number(idx.array[idx.offset + i + 1]) : i + 1;
        let i2 = idx ? Number(idx.array[idx.offset + i + 2]) : i + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= pos.count || i1 >= pos.count || i2 >= pos.count) continue;
        if (mirrorFlip) { const tmp = i1; i1 = i2; i2 = tmp; }

        let faceNorm = [0, 1, 0];
        if (!nrm) {
          const p0b = pos.offset + i0 * pos.stride;
          const p1b = pos.offset + i1 * pos.stride;
          const p2b = pos.offset + i2 * pos.stride;
          const [w0x, w0y, w0z] = transformPoint(worldMat, pos.array[p0b], pos.array[p0b + 1], pos.array[p0b + 2]);
          const [w1x, w1y, w1z] = transformPoint(worldMat, pos.array[p1b], pos.array[p1b + 1], pos.array[p1b + 2]);
          const [w2x, w2y, w2z] = transformPoint(worldMat, pos.array[p2b], pos.array[p2b + 1], pos.array[p2b + 2]);
          const gx = (w1y - w0y) * (w2z - w0z) - (w1z - w0z) * (w2y - w0y);
          const gy = (w1z - w0z) * (w2x - w0x) - (w1x - w0x) * (w2z - w0z);
          const gz = (w1x - w0x) * (w2y - w0y) - (w1y - w0y) * (w2x - w0x);
          const gl = Math.hypot(gx, gy, gz);
          if (gl < 1e-12) continue;
          faceNorm = [gx / gl, gy / gl, gz / gl];
        }

        let v0 = emitVertex(i0, faceNorm);
        let v1 = emitVertex(i1, faceNorm);
        let v2 = emitVertex(i2, faceNorm);

        // Align geometric triangle winding to outward vertex normal (fixes VoxelCraftKernel +/-Y winding).
        const a = v0 * 3, b = v1 * 3, c = v2 * 3;
        const e1x = this.pos[b] - this.pos[a], e1y = this.pos[b + 1] - this.pos[a + 1], e1z = this.pos[b + 2] - this.pos[a + 2];
        const e2x = this.pos[c] - this.pos[a], e2y = this.pos[c + 1] - this.pos[a + 1], e2z = this.pos[c + 2] - this.pos[a + 2];
        const gx = e1y * e2z - e1z * e2y;
        const gy = e1z * e2x - e1x * e2z;
        const gz = e1x * e2y - e1y * e2x;
        if (gx * gx + gy * gy + gz * gz < 1e-18) continue;

        if (nrm) {
          const avgNx = this.nrm[a] + this.nrm[b] + this.nrm[c];
          const avgNy = this.nrm[a + 1] + this.nrm[b + 1] + this.nrm[c + 1];
          const avgNz = this.nrm[a + 2] + this.nrm[b + 2] + this.nrm[c + 2];
          if (gx * avgNx + gy * avgNy + gz * avgNz < 0) {
            const tmp = v1; v1 = v2; v2 = tmp;
          }
        }

        if (matInfo.translucent) {
          this.transIdx.push(v0, v1, v2);
          this.transAlpha.push(alphaByte);
          if (matInfo.doubleSided) {
            const fv0 = emitFlippedVertex(v0);
            const fv1 = emitFlippedVertex(v1);
            const fv2 = emitFlippedVertex(v2);
            this.transIdx.push(fv0, fv2, fv1);
            this.transAlpha.push(alphaByte);
          }
        } else {
          this.opaqueIdx.push(v0, v1, v2);
          if (matInfo.doubleSided) {
            const fv0 = emitFlippedVertex(v0);
            const fv1 = emitFlippedVertex(v1);
            const fv2 = emitFlippedVertex(v2);
            this.opaqueIdx.push(fv0, fv2, fv1);
          }
        }
      }
    }
  }

  addSurfaceSheet(sheet, isCloth) {
    if (!sheet || !Array.isArray(sheet.position) || !Array.isArray(sheet.size)) return;
    const [w, h] = sheet.size;
    if (!(w > 0 && h > 0)) return;
    const rot = Array.isArray(sheet.rotation)
      ? sheet.rotation
      : [0, Number(sheet.rotationY ?? sheet.rotY ?? (sheet.axis === 'x' ? Math.PI * 0.5 : 0)), 0];
    const m = composeTRS(sheet.position, eulerToQuat(rot[0] || 0, rot[1] || 0, rot[2] || 0, 'XYZ'), [w, h, 1]);
    const rgb = parseColorRgb01(sheet.tint ?? sheet.color ?? (isCloth ? 0x962626 : 0xc8dce8));

    // Subdivide cloth slightly for subtle vertical drape shading, single quad for glass panes.
    const pos = new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]);
    const nrm = new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]);
    const topShade = isCloth ? 1.04 : 1.06;
    const botShade = isCloth ? 0.86 : 0.90;
    const col = new Float32Array([
      rgb[0] * botShade, rgb[1] * botShade, rgb[2] * botShade,
      rgb[0] * botShade, rgb[1] * botShade, rgb[2] * botShade,
      rgb[0] * topShade, rgb[1] * topShade, rgb[2] * topShade,
      rgb[0] * topShade, rgb[1] * topShade, rgb[2] * topShade,
    ]);
    const idx = new Uint16Array([0, 1, 2, 0, 2, 3]);
    this.addGeometry({
      posAttr: pos,
      nrmAttr: nrm,
      colAttr: col,
      idxAttr: idx,
      worldMat: m,
      materialKey: isCloth ? 'cloth_banner' : 'glass_window',
      materialObj: {
        side: 2,
        transparent: !isCloth,
        opacity: isCloth ? 1.0 : Number(sheet.opacity ?? 0.44),
      },
      hasBakedShade: false,
    });
  }

  build() {
    return {
      vertexCount: this.vertexCount,
      pos: new Float32Array(this.pos),
      nrm: new Float32Array(this.nrm),
      col: new Float32Array(this.col),
      vtxFlags: new Uint8Array(this.vtxFlags),
      opaqueIdx: new Uint32Array(this.opaqueIdx),
      transIdx: new Uint32Array(this.transIdx),
      transAlpha: new Uint8Array(this.transAlpha),
      opaqueTriCount: this.opaqueIdx.length / 3,
      transTriCount: this.transIdx.length / 3,
      totalTriCount: (this.opaqueIdx.length + this.transIdx.length) / 3,
      bounds: isBoundsValid(this.bounds) ? this.bounds : { minX: -0.5, minY: 0, minZ: -0.5, maxX: 0.5, maxY: 1, maxZ: 0.5 },
      eyeCorneaBounds: isBoundsValid(this.eyeCorneaBounds) ? this.eyeCorneaBounds : null,
      hasEyeCorneaVoxels: this.hasEyeCorneaVoxels,
    };
  }
}

function prefersIdFirstArg(fn, mod) {
  const src = Function.prototype.toString.call(fn).slice(0, 260);
  const m = src.match(/^(?:async\s+)?(?:function\s*[^(]*)?\(([^)]*)\)/);
  if (m) {
    const params = m[1].split(',').map((s) => s.trim()).filter(Boolean);
    if (params.length >= 2) {
      const p0 = params[0].split('=')[0].trim();
      if (/^(?:id|entryId|assetId|_id)$/i.test(p0)) return true;
    }
    if (params.length === 1) {
      const p0 = params[0].split('=')[0].trim();
      if (/^\.\.\./.test(p0) && (typeof mod.entryId === 'string' || typeof mod.spec?.id === 'string')) {
        return true;
      }
      if (/^(?:ctx|opts|options|\{)/i.test(p0)) return false;
    }
  }
  return false;
}

function hasRenderableGeometry(obj, depth = 0) {
  if (!obj || typeof obj !== 'object' || depth > 12) return false;
  if (typeof obj.meshWithBakedAO === 'function') return true;
  if (Array.isArray(obj.buffers) && obj.buffers.some((b) => b?.positions?.length > 0)) return true;
  if (obj.geometry?.attributes?.position?.array?.length > 0) return true;
  if (obj.object3D && hasRenderableGeometry(obj.object3D, depth + 1)) return true;
  if (obj.root && hasRenderableGeometry(obj.root, depth + 1)) return true;
  if (obj.group && hasRenderableGeometry(obj.group, depth + 1)) return true;
  if (Array.isArray(obj.children)) {
    for (const c of obj.children) {
      if (hasRenderableGeometry(c, depth + 1)) return true;
    }
  }
  return false;
}

async function invokeBuilderCandidate(fn, buildId, ctx, mod) {
  const tryOrder = prefersIdFirstArg(fn, mod)
    ? [() => fn(buildId, ctx), () => fn(ctx)]
    : [() => fn(ctx), () => fn(buildId, ctx)];

  let lastErr = null;
  for (const call of tryOrder) {
    try {
      let res = await call();
      if (res && typeof res === 'object' && !hasRenderableGeometry(res)) {
        if (typeof res.buildVisual === 'function') res = await res.buildVisual(ctx);
        else if (typeof res.build === 'function') res = await res.build(ctx);
      }
      if (res && hasRenderableGeometry(res)) return res;
    } catch (err) {
      lastErr = err;
    }
  }
  if (lastErr) throw lastErr;
  return null;
}

function collectEyeSocketSpecs(mod, entry, handle) {
  const sources = [
    handle?.eyeSockets,
    handle?.object3D?.userData?.eyeSockets,
    handle?.creatureMeta?.eyeSockets,
    entry?.eyeSockets,
    entry?.creatureMeta?.eyeSockets,
    mod?.eyeSockets,
    mod?.EYE_SOCKETS,
    mod?.ASSET_ENTRY?.eyeSockets,
    mod?.ASSET_ENTRY?.creatureMeta?.eyeSockets,
    mod?.default?.eyeSockets,
    mod?.default?.creatureMeta?.eyeSockets,
  ];
  for (const src of sources) {
    if (Array.isArray(src) && src.length > 0) return src;
  }
  return [];
}

function extractGeometryFromHandle(handle, mod, entry, lodLevel, options = {}) {
  let rootHandle = handle;
  if (typeof handle?.meshWithBakedAO === 'function') {
    const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
    const meshed = handle.meshWithBakedAO({ lodStep });
    rootHandle = { object3D: { buffers: meshed.buffers, children: [], userData: { hasBakedAO: true } }, stats: meshed.stats };
  }

  const rootNode = rootHandle?.object3D || rootHandle?.root || rootHandle?.group || rootHandle;
  const builder = new PackedMeshBuilder();
  const backingIds = new WeakMap();
  let nextBackingId = 1;
  const getBackingId = (arr) => {
    const keyObj = ArrayBuffer.isView(arr) ? arr.buffer : arr;
    let id = backingIds.get(keyObj);
    if (!id) { id = nextBackingId++; backingIds.set(keyObj, id); }
    return id;
  };
  const seenDraws = new Set();
  const seenNodes = new Set();
  const nodeWorldMatrices = new Map();
  const nodeBoundsMap = new Map();

  const matrixKey = (m) => {
    let s = '';
    for (let i = 0; i < 16; i += 1) s += `${Math.round(m[i] * 1e4)},`;
    return s;
  };

  const hasRootBakedAO = Boolean(
    rootHandle?.stats?.hasBakedAO ||
    rootNode?.stats?.hasBakedAO ||
    rootNode?.userData?.hasBakedAO ||
    rootHandle?.craftTier
  );

  const visit = (node, parentMat, depth) => {
    if (!node || typeof node !== 'object' || seenNodes.has(node) || depth > 64) return;
    if (node.visible === false) return;
    seenNodes.add(node);

    const worldMat = mat4Multiply(parentMat, extractLocalMatrix(node));
    const mKey = matrixKey(worldMat);
    const name = typeof node.name === 'string' && node.name ? node.name : null;
    if (name && !nodeWorldMatrices.has(name)) {
      nodeWorldMatrices.set(name, worldMat);
    }

    let thisNodeBounds = null;
    if (name) {
      thisNodeBounds = nodeBoundsMap.get(name);
      if (!thisNodeBounds) {
        thisNodeBounds = createEmptyBounds();
        nodeBoundsMap.set(name, thisNodeBounds);
      }
    }

    // 1. Pure-data voxel buffers (VoxelCraftKernel / VoxelV3RigKernel)
    if (Array.isArray(node.buffers)) {
      for (const buf of node.buffers) {
        if (!buf?.positions || buf.positions.length === 0) continue;
        const posArr = buf.positions;
        const bKey = `b:${getBackingId(posArr)}:${posArr.byteOffset || 0}:${posArr.length}:${mKey}`;
        if (seenDraws.has(bKey)) continue;
        seenDraws.add(bKey);
        builder.addGeometry({
          posAttr: buf.positions,
          nrmAttr: buf.normals || null,
          colAttr: buf.colors || null,
          idxAttr: buf.indices || null,
          worldMat,
          materialKey: buf.materialKey || buf.name || node.materialKey || '',
          materialObj: buf.material || node.material || null,
          drawRange: buf.drawRange || null,
          groups: buf.groups || null,
          hasBakedShade: hasRootBakedAO || Boolean(buf.colors),
          nodeBoundsAcc: thisNodeBounds,
        });
      }
    }

    // 2. Three.js Mesh / InstancedMesh / BufferGeometry
    const geom = node.geometry;
    if (geom && typeof geom === 'object' && geom.attributes?.position) {
      const posRaw = geom.attributes.position.array || geom.attributes.position.data?.array;
      if (posRaw && posRaw.length > 0) {
        const baseId = `${getBackingId(posRaw)}:${posRaw.byteOffset || 0}:${posRaw.length}`;
        const matKey = node.materialKey || node.sharedMaterialKey || node.material?.name || '';
        const hasBaked = hasRootBakedAO && Boolean(geom.attributes.color);

        if (node.isInstancedMesh && Number.isFinite(node.count) && node.count > 0 && node.instanceMatrix?.array) {
          const im = node.instanceMatrix.array;
          const ic = node.instanceColor?.array || null;
          const cnt = Math.min(node.count, Math.floor(im.length / 16));
          for (let i = 0; i < cnt; i += 1) {
            const instLocal = Float64Array.from(im.subarray(i * 16, i * 16 + 16));
            const instWorld = mat4Multiply(worldMat, instLocal);
            const iKey = `i:${baseId}:${matrixKey(instWorld)}`;
            if (seenDraws.has(iKey)) continue;
            seenDraws.add(iKey);
            builder.addGeometry({
              posAttr: geom.attributes.position,
              nrmAttr: geom.attributes.normal || null,
              colAttr: geom.attributes.color || null,
              idxAttr: geom.index || null,
              worldMat: instWorld,
              materialKey: matKey,
              materialObj: node.material || null,
              instanceColor: ic ? [ic[i * 3], ic[i * 3 + 1], ic[i * 3 + 2]] : null,
              drawRange: geom.drawRange || null,
              groups: geom.groups || null,
              hasBakedShade: hasBaked,
              nodeBoundsAcc: thisNodeBounds,
            });
          }
        } else if (Array.isArray(node.instances) && node.instances.length > 0) {
          for (const inst of node.instances) {
            const instWorld = mat4Multiply(worldMat, extractLocalMatrix(inst));
            const iKey = `ni:${baseId}:${matrixKey(instWorld)}`;
            if (seenDraws.has(iKey)) continue;
            seenDraws.add(iKey);
            builder.addGeometry({
              posAttr: geom.attributes.position,
              nrmAttr: geom.attributes.normal || null,
              colAttr: geom.attributes.color || null,
              idxAttr: geom.index || null,
              worldMat: instWorld,
              materialKey: matKey,
              materialObj: node.material || null,
              instanceColor: inst?.color || null,
              drawRange: geom.drawRange || null,
              groups: geom.groups || null,
              hasBakedShade: hasBaked,
              nodeBoundsAcc: thisNodeBounds,
            });
          }
        } else {
          const gKey = `b:${baseId}:${mKey}`;
          if (!seenDraws.has(gKey)) {
            seenDraws.add(gKey);
            builder.addGeometry({
              posAttr: geom.attributes.position,
              nrmAttr: geom.attributes.normal || null,
              colAttr: geom.attributes.color || null,
              idxAttr: geom.index || null,
              worldMat,
              materialKey: matKey,
              materialObj: node.material || null,
              drawRange: geom.drawRange || null,
              groups: geom.groups || null,
              hasBakedShade: hasBaked,
              nodeBoundsAcc: thisNodeBounds,
            });
          }
        }
      }
    }

    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        visit(child, worldMat, depth + 1);
      }
    }
  };

  visit(rootNode, mat4Identity(), 0);

  // 3. Optional architectural pure-data surface sheets (clothParts + glassPanes)
  const rawClothParts = rootHandle?.clothParts || rootHandle?.surfaces?.clothParts || entry?.clothParts || mod?.clothParts;
  const glassPanes = rootHandle?.glassPanes || rootHandle?.surfaces?.glassPanes || entry?.glassPanes || mod?.glassPanes;
  if (Array.isArray(rawClothParts) && rawClothParts.length > 0) {
    const inferredCategory =
      entry?.category ??
      rootHandle?.spec?.category ??
      mod?.spec?.category ??
      rootHandle?.category ??
      null;
    const isArch =
      isArchitecturalCategory(inferredCategory) ||
      Boolean(
        rootHandle?.facadePlan ||
        rootHandle?.buildingMeta ||
        rootHandle?.interiorMeta ||
        entry?.buildingMeta ||
        mod?.facadePlan
      );
    const clothParts =
      isArch && !options.rawCloth
        ? sanitizeBuildingClothParts(rawClothParts, rootHandle, {
            category: inferredCategory || 'building',
            force: true,
            glassPanes: Array.isArray(glassPanes) ? glassPanes : [],
            buildingMeta: entry?.buildingMeta ?? rootHandle?.buildingMeta,
            interactionSockets: entry?.interactionSockets ?? rootHandle?.interactionSockets ?? mod?.interactionSockets,
            furnishingMeta: entry?.furnishingMeta ?? rootHandle?.furnishingMeta ?? mod?.furnishingMeta,
          })
        : rawClothParts;
    for (const part of clothParts) builder.addSurfaceSheet(part, true);
  }
  if (Array.isArray(glassPanes)) {
    for (const pane of glassPanes) builder.addSurfaceSheet(pane, false);
  }

  const mesh = builder.build();

  // 4. Resolve world-space eyeSockets
  const rawEyeSockets = collectEyeSocketSpecs(mod, entry, rootHandle);
  const eyeSocketsWorld = [];
  for (const sock of rawEyeSockets) {
    if (!sock || typeof sock !== 'object') continue;
    const boneMat = (sock.bone && nodeWorldMatrices.get(sock.bone)) || nodeWorldMatrices.get('head') || mat4Identity();
    const lc = readVec3(sock.center, [0, 0, 0]);
    const wc = transformPoint(boneMat, lc[0], lc[1], lc[2]);
    const lf = readVec3(sock.facing, [0, 0, 1]);
    const wf = transformDir(boneMat, lf[0], lf[1], lf[2]);

    const sb = createEmptyBounds();
    if (sock.bounds?.min && sock.bounds?.max) {
      const bMin = readVec3(sock.bounds.min, lc);
      const bMax = readVec3(sock.bounds.max, lc);
      for (let ix = 0; ix < 2; ix += 1) {
        for (let iy = 0; iy < 2; iy += 1) {
          for (let iz = 0; iz < 2; iz += 1) {
            const pt = transformPoint(boneMat, ix ? bMax[0] : bMin[0], iy ? bMax[1] : bMin[1], iz ? bMax[2] : bMin[2]);
            expandBounds(sb, pt[0], pt[1], pt[2]);
          }
        }
      }
    } else {
      const r = Number(sock.voxelSize || 0.015) * 1.8;
      expandBounds(sb, wc[0] - r, wc[1] - r, wc[2] - r);
      expandBounds(sb, wc[0] + r, wc[1] + r, wc[2] + r);
    }

    eyeSocketsWorld.push({
      side: sock.side || 'R',
      bone: sock.bone || 'head',
      center: wc,
      facing: wf,
      bounds: sb,
      eyelidHex: sock.eyelidHex || null,
      irisHex: sock.irisHex || null,
    });
  }

  // Find head bone bounds if present
  let headBounds = null;
  for (const candidateName of ['head', 'skull', 'cranium', 'bust', 'face']) {
    const nb = nodeBoundsMap.get(candidateName);
    if (isBoundsValid(nb)) {
      headBounds = nb;
      break;
    }
  }
  // Include jaw in head bounds if present so beak/snout is never cropped
  if (headBounds) {
    const jawBounds = nodeBoundsMap.get('jaw');
    if (isBoundsValid(jawBounds)) {
      headBounds = {
        minX: Math.min(headBounds.minX, jawBounds.minX),
        minY: Math.min(headBounds.minY, jawBounds.minY),
        minZ: Math.min(headBounds.minZ, jawBounds.minZ),
        maxX: Math.max(headBounds.maxX, jawBounds.maxX),
        maxY: Math.max(headBounds.maxY, jawBounds.maxY),
        maxZ: Math.max(headBounds.maxZ, jawBounds.maxZ),
      };
    }
  }

  return {
    mesh,
    eyeSocketsWorld,
    headBounds,
    voxelSizeMeters:
      rootHandle?.stats?.voxelSizeMeters ??
      rootNode?.stats?.voxelSizeMeters ??
      entry?.voxelSizeMeters ??
      mod?.VOXEL_SIZE_M ??
      mod?.VOXEL_SIZE ??
      mod?.spec?.voxelSizeMeters ??
      null,
  };
}

let cachedCatalogEntryMap = null;

async function resolveCatalogEntryById(entryId) {
  if (!entryId) return null;
  if (!cachedCatalogEntryMap) {
    const { loadAssetCatalog } = await import('./lib/asset-catalog.mjs');
    const { descriptors } = await loadAssetCatalog();
    const map = new Map();
    for (const pack of descriptors) {
      for (const entry of pack.entries || []) {
        if (entry?.id && !map.has(entry.id)) {
          map.set(entry.id, { packId: pack.packId, pack, entry });
        }
      }
    }
    cachedCatalogEntryMap = map;
  }
  return cachedCatalogEntryMap.get(entryId) || null;
}

export async function loadAndExtractAsset(filePath, options = {}) {
  await ensureThreeRuntime();
  const absPath = filePath ? path.resolve(filePath) : null;
  const lodLevel = Math.max(0, Math.min(2, Number(options.lodLevel ?? 0) | 0));
  const t0 = performance.now();

  let mod = {};
  if (absPath) {
    const modUrl = `${pathToFileURL(absPath).href}?render=${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    mod = await import(modUrl);
  }

  const entryLists = [
    mod.pack?.entries,
    mod.default?.pack?.entries,
    mod.default?.entries,
    mod.ENTRIES,
    mod.entries,
    Array.isArray(mod.default) ? mod.default : null,
  ].filter(Array.isArray);
  for (const [k, v] of Object.entries(mod)) {
    if (Array.isArray(v) && !entryLists.includes(v) && /(?:ENTRIES|SPECS|ASSETS|ITEMS|CATALOG)$/i.test(k)) {
      entryLists.push(v);
    }
  }

  let targetEntry = null;
  if (options.entryId) {
    for (const list of entryLists) {
      const hit = list.find((e) => e && (e.id === options.entryId || e.entryId === options.entryId || e.assetId === options.entryId));
      if (hit) { targetEntry = hit; break; }
    }
  } else if (mod.ASSET_ENTRY && typeof mod.ASSET_ENTRY === 'object') {
    targetEntry = mod.ASSET_ENTRY;
  } else if (entryLists.length > 0 && entryLists[0].length > 0) {
    targetEntry = entryLists[0][0];
  }

  const assetId =
    options.entryId ||
    targetEntry?.id ||
    targetEntry?.entryId ||
    mod.ASSET_ID ||
    mod.entryId ||
    mod.spec?.id ||
    mod.default?.id ||
    mod.default?.entryId ||
    (absPath ? path.basename(absPath, path.extname(absPath)) : 'asset');

  const inspectedGrids = [];
  const ctx = {
    id: assetId,
    lodLevel,
    lod: lodLevel,
    inspectGrid(g, tag, offset) {
      if (g) inspectedGrids.push({ grid: g, tag, offset });
    },
  };

  // Ordered candidate builders / descriptors
  const candidates = [];
  const pushFn = (fn) => { if (typeof fn === 'function' && !candidates.includes(fn)) candidates.push(fn); };
  if (targetEntry) {
    pushFn(targetEntry.buildVisual);
    pushFn(targetEntry.build);
    pushFn(targetEntry.createInstance);
  }
  if (typeof mod.buildVisual === 'function' && mod.buildVisual !== mod.build) pushFn(mod.buildVisual);
  pushFn(mod.build);
  pushFn(mod.buildVisual);
  if (mod.default && typeof mod.default === 'function') pushFn(mod.default);
  if (mod.default && typeof mod.default === 'object') {
    pushFn(mod.default.buildVisual);
    pushFn(mod.default.build);
    pushFn(mod.default.createInstance);
  }
  for (const [k, v] of Object.entries(mod)) {
    if (typeof v === 'function' && /^build[A-Z]/.test(k) && !/EyeSockets|LazyVoxelHandle/i.test(k)) pushFn(v);
  }
  for (const [k, v] of Object.entries(mod)) {
    if (typeof v === 'function' && /^create[A-Z]/.test(k)) pushFn(v);
  }

  let handle = null;
  let lastError = null;
  for (const fn of candidates) {
    try {
      const built = await invokeBuilderCandidate(fn, assetId, ctx, mod);
      if (built) { handle = built; break; }
    } catch (err) {
      lastError = err;
    }
  }

  // Fallback: module exports a ready-made geometry/descriptor object directly
  if (!handle && absPath) {
    const directCandidates = [mod.default, targetEntry, ...Object.values(mod)];
    for (const obj of directCandidates) {
      if (obj && typeof obj === 'object' && hasRenderableGeometry(obj)) {
        handle = obj;
        break;
      }
    }
  }

  // Fallback: resolve multi-entry catalog / metadata barrel files via loadAssetCatalog() by entry.id
  if (!handle && options.entryId) {
    try {
      const catalogHit = await resolveCatalogEntryById(options.entryId);
      if (catalogHit?.entry) {
        targetEntry = catalogHit.entry;
        const catalogCandidates = [];
        if (typeof targetEntry.buildVisual === 'function') catalogCandidates.push(targetEntry.buildVisual.bind(targetEntry));
        if (typeof targetEntry.build === 'function') catalogCandidates.push(targetEntry.build.bind(targetEntry));
        if (typeof targetEntry.createInstance === 'function') catalogCandidates.push(targetEntry.createInstance.bind(targetEntry));
        for (const fn of catalogCandidates) {
          try {
            const built = await invokeBuilderCandidate(fn, assetId, ctx, mod);
            if (built) {
              handle = built;
              lastError = null;
              break;
            }
          } catch (err) {
            lastError = err;
          }
        }
      }
    } catch (err) {
      lastError = err;
    }
  }

  if (!handle) {
    throw new Error(
      `Unable to build or extract renderable geometry from ${absPath || options.entryId}${lastError ? `: ${lastError.message}` : ''}`
    );
  }

  const effectiveDeclaredVs =
    (Number.isFinite(options.declaredVs) && options.declaredVs > 0 ? options.declaredVs : null) ??
    (Number.isFinite(targetEntry?.budget?.voxelSizeMeters) && targetEntry.budget.voxelSizeMeters > 0
      ? targetEntry.budget.voxelSizeMeters
      : null);

  const qaParity = await evaluateAssetQaParity({
    handle,
    mod,
    entry: targetEntry,
    filePath: absPath,
    assetId,
    options: {
      declaredVs: effectiveDeclaredVs,
      mountLiveController: options.mountLiveController !== false,
    },
  });

  // When --qa-parity or --live-eyes is enabled on a creature with eyes, mount the live
  // LivingEyeController so the rasterized contact sheet matches asset-viewer.html 1:1
  // (reconciled Option 2 eyes + hidden baked cornea + optional 0.0 / 0.5 / 1.0 blink frames).
  let extracted = null;
  let blinkFrameAssets = null;
  const wantLiveEyes = Boolean(options.qaParity || options.liveEyes);
  if (wantLiveEyes && qaParity.eyeParity?.applicable) {
    try {
      const THREE = await import('three');
      const { attachLivingEyeController } = await import('../../src/dev/showcase/Turn24ShowcaseExtensions.js');
      const threeRoot = buildLightweightThreeGroupFromHandle(handle, THREE);
      if (threeRoot) {
        const ctrl = attachLivingEyeController(threeRoot, {
          entry: targetEntry || { id: assetId, eyeSockets: handle?.eyeSockets || mod?.EYE_SOCKETS || [] },
          handle,
        });
        if (ctrl.mounted && ctrl.optionB) {
          const liveHandle = { ...handle, object3D: threeRoot };
          const setBlink = (val) => {
            const st = { ...ctrl.getState(), blinkClosed: val, catchlightGain: val > 0.7 ? 0 : 1 };
            for (const a of ctrl.eyeAssemblies) {
              ctrl._updateOptionBAssembly(a, st, { distanceM: 1.4 });
            }
          };
          setBlink(0.0);
          extracted = extractGeometryFromHandle(liveHandle, mod, targetEntry, lodLevel, {
            rawCloth: Boolean(options.rawCloth),
          });
          if (options.qaParity) {
            blinkFrameAssets = [];
            for (const [bLabel, bVal] of [
              ['BLINK OPEN (0.0)', 0.0],
              ['BLINK HALF (0.5)', 0.5],
              ['BLINK CLOSED (1.0)', 1.0],
            ]) {
              setBlink(bVal);
              const frameExt = extractGeometryFromHandle(liveHandle, mod, targetEntry, lodLevel, {
                rawCloth: Boolean(options.rawCloth),
              });
              blinkFrameAssets.push({ label: bLabel, blinkClosed: bVal, ...frameExt });
            }
          }
        }
        ctrl.dispose();
        threeRoot.userData?._qaCleanup?.();
      }
    } catch {
      // Fall back to static extraction cleanly if Three.js / controller is unavailable.
    }
  }

  if (!extracted) {
    extracted = extractGeometryFromHandle(handle, mod, targetEntry, lodLevel, {
      rawCloth: Boolean(options.rawCloth),
    });
  }
  const voxelSizeMeters = extracted.voxelSizeMeters ?? inspectedGrids[0]?.grid?.voxelSizeMeters ?? null;
  const buildMs = performance.now() - t0;

  try {
    handle?.dispose?.();
  } catch {
    // Ignore disposal errors
  }

  return {
    filePath: absPath,
    assetId,
    lodLevel,
    voxelSizeMeters,
    buildMs,
    qaParity,
    blinkFrameAssets,
    ...extracted,
  };
}

// ============================================================================
// 6. Fast Soft Top-Down Contact Shadow Map (64x64)
// ============================================================================

function buildGroundShadowMap(mesh, bounds, res = 64) {
  const sizeX = Math.max(1e-3, bounds.maxX - bounds.minX);
  const sizeY = Math.max(1e-3, bounds.maxY - bounds.minY);
  const sizeZ = Math.max(1e-3, bounds.maxZ - bounds.minZ);
  const pad = Math.max(sizeX, sizeZ) * 0.28 + 0.02;
  const minX = bounds.minX - pad;
  const maxX = bounds.maxX + pad;
  const minZ = bounds.minZ - pad;
  const maxZ = bounds.maxZ + pad;
  const spanX = maxX - minX;
  const spanZ = maxZ - minZ;
  const invSpanX = (res - 1) / spanX;
  const invSpanZ = (res - 1) / spanZ;
  const groundY = bounds.minY;

  const grid = new Float32Array(res * res);
  const { pos, opaqueIdx } = mesh;
  const heightScale = 1 / (sizeY * 0.72 + 1e-4);

  for (let t = 0; t < opaqueIdx.length; t += 3) {
    const a = opaqueIdx[t] * 3;
    const b = opaqueIdx[t + 1] * 3;
    const c = opaqueIdx[t + 2] * 3;
    const x0 = pos[a], y0 = pos[a + 1], z0 = pos[a + 2];
    const x1 = pos[b], y1 = pos[b + 1], z1 = pos[b + 2];
    const x2 = pos[c], y2 = pos[c + 1], z2 = pos[c + 2];
    const avgY = (y0 + y1 + y2) * (1 / 3);
    const weight = 0.30 + 0.70 / (1 + Math.max(0, avgY - groundY) * heightScale);

    const gx0 = Math.max(0, Math.min(res - 1, Math.floor((Math.min(x0, x1, x2) - minX) * invSpanX)));
    const gx1 = Math.max(0, Math.min(res - 1, Math.ceil((Math.max(x0, x1, x2) - minX) * invSpanX)));
    const gz0 = Math.max(0, Math.min(res - 1, Math.floor((Math.min(z0, z1, z2) - minZ) * invSpanZ)));
    const gz1 = Math.max(0, Math.min(res - 1, Math.ceil((Math.max(z0, z1, z2) - minZ) * invSpanZ)));
    for (let gz = gz0; gz <= gz1; gz += 1) {
      const row = gz * res;
      for (let gx = gx0; gx <= gx1; gx += 1) {
        if (weight > grid[row + gx]) grid[row + gx] = weight;
      }
    }
  }

  // Two separable box-blur passes produce a soft studio contact shadow in < 0.3ms.
  const tmp = new Float32Array(res * res);
  for (let pass = 0; pass < 2; pass += 1) {
    const r = pass === 0 ? 2 : 3;
    const inv = 1 / (r * 2 + 1);
    for (let z = 0; z < res; z += 1) {
      const row = z * res;
      for (let x = 0; x < res; x += 1) {
        let sum = 0;
        for (let k = -r; k <= r; k += 1) {
          const sx = x + k < 0 ? 0 : x + k >= res ? res - 1 : x + k;
          sum += grid[row + sx];
        }
        tmp[row + x] = sum * inv;
      }
    }
    for (let x = 0; x < res; x += 1) {
      for (let z = 0; z < res; z += 1) {
        let sum = 0;
        for (let k = -r; k <= r; k += 1) {
          const sz = z + k < 0 ? 0 : z + k >= res ? res - 1 : z + k;
          sum += tmp[sz * res + x];
        }
        grid[z * res + x] = sum * inv;
      }
    }
  }

  return { res, minX, maxX, minZ, maxZ, invSpanX, invSpanZ, grid, groundY };
}

// ============================================================================
// 7. Camera Framing & Smart Close-Up Target Resolution
// ============================================================================

function buildCameraBasis(azimuthDeg, elevationDeg) {
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  const cosEl = Math.cos(el);
  // Vector from target toward camera
  const toCamX = Math.sin(az) * cosEl;
  const toCamY = Math.sin(el);
  const toCamZ = Math.cos(az) * cosEl;
  // Camera forward points from camera toward target
  const fwdX = -toCamX, fwdY = -toCamY, fwdZ = -toCamZ;
  // Right = normalize(cross(fwd, [0, 1, 0])) = normalize([-fwdZ, 0, fwdX])
  let rx = -fwdZ, ry = 0, rz = fwdX;
  const rLen = Math.hypot(rx, rz);
  if (rLen < 1e-6) { rx = 1; rz = 0; } else { rx /= rLen; rz /= rLen; }
  // Up = cross(right, fwd)
  const ux = ry * fwdZ - rz * fwdY;
  const uy = rz * fwdX - rx * fwdZ;
  const uz = rx * fwdY - ry * fwdX;
  return {
    toCam: [toCamX, toCamY, toCamZ],
    fwd: [fwdX, fwdY, fwdZ],
    right: [rx, ry, rz],
    up: [ux, uy, uz],
  };
}

function fitCameraToBounds(bounds, azimuthDeg, elevationDeg, options = {}) {
  const fovDeg = options.fovDeg ?? 34;
  const fill = options.fill ?? 0.80;
  const topHeadroomBias = options.topHeadroomBias ?? 0.025;
  const tanHalf = Math.tan((fovDeg * Math.PI) / 360);
  const basis = buildCameraBasis(azimuthDeg, elevationDeg);

  const cx = (bounds.minX + bounds.maxX) * 0.5;
  const cy = (bounds.minY + bounds.maxY) * 0.5 + (bounds.maxY - bounds.minY) * topHeadroomBias;
  const cz = (bounds.minZ + bounds.maxZ) * 0.5;

  const [rx, ry, rz] = basis.right;
  const [ux, uy, uz] = basis.up;
  const [tcx, tcy, tcz] = basis.toCam;
  const invFillTan = 1 / (fill * tanHalf);

  let dist = 0.05;
  const meshes = Array.isArray(options.meshes) && options.meshes.length > 0 ? options.meshes : null;
  if (meshes) {
    // Exact vertex-silhouette fit: tight framing on 3/4 and top-down views with zero clipping.
    for (const m of meshes) {
      const pos = m?.pos;
      if (!pos || pos.length === 0) continue;
      for (let i = 0; i < pos.length; i += 3) {
        const dx = pos[i] - cx;
        const dy = pos[i + 1] - cy;
        const dz = pos[i + 2] - cz;
        const projR = Math.abs(dx * rx + dy * ry + dz * rz);
        const projU = Math.abs(dx * ux + dy * uy + dz * uz);
        const alongCam = dx * tcx + dy * tcy + dz * tcz;
        const need = alongCam + (projR > projU ? projR : projU) * invFillTan;
        if (need > dist) dist = need;
      }
    }
  } else {
    const xs = [bounds.minX, bounds.maxX];
    const ys = [bounds.minY, bounds.maxY];
    const zs = [bounds.minZ, bounds.maxZ];
    for (let ix = 0; ix < 2; ix += 1) {
      for (let iy = 0; iy < 2; iy += 1) {
        for (let iz = 0; iz < 2; iz += 1) {
          const dx = xs[ix] - cx;
          const dy = ys[iy] - cy;
          const dz = zs[iz] - cz;
          const projR = Math.abs(dx * rx + dy * ry + dz * rz);
          const projU = Math.abs(dx * ux + dy * uy + dz * uz);
          const alongCam = dx * tcx + dy * tcy + dz * tcz;
          const need = alongCam + (projR > projU ? projR : projU) * invFillTan;
          if (need > dist) dist = need;
        }
      }
    }
  }

  const maxSpan = Math.max(
    bounds.maxX - bounds.minX,
    bounds.maxY - bounds.minY,
    bounds.maxZ - bounds.minZ,
    1e-3
  );
  const near = Math.max(1e-4, Math.min(dist * 0.04, maxSpan * 0.02));
  return {
    pos: [cx + tcx * dist, cy + tcy * dist, cz + tcz * dist],
    target: [cx, cy, cz],
    fwd: basis.fwd,
    right: basis.right,
    up: basis.up,
    tanHalfFov: tanHalf,
    near,
    dist,
    azimuthDeg,
    elevationDeg,
  };
}

function expandBoundsByMargin(b, factor = 0.15) {
  const sx = Math.max(1e-4, b.maxX - b.minX);
  const sy = Math.max(1e-4, b.maxY - b.minY);
  const sz = Math.max(1e-4, b.maxZ - b.minZ);
  const pad = Math.max(sx, sy, sz) * factor;
  return {
    minX: b.minX - pad, minY: b.minY - pad, minZ: b.minZ - pad,
    maxX: b.maxX + pad, maxY: b.maxY + pad, maxZ: b.maxZ + pad,
  };
}

function chooseCloseupCamera(asset, closeupMode = 'auto') {
  const { mesh, eyeSocketsWorld, headBounds } = asset;
  const b = mesh.bounds;
  const w = Math.max(1e-3, b.maxX - b.minX);
  const h = Math.max(1e-3, b.maxY - b.minY);
  const d = Math.max(1e-3, b.maxZ - b.minZ);
  const maxDim = Math.max(w, h, d);

  const hasEyes = eyeSocketsWorld.length > 0 || Boolean(mesh.eyeCorneaBounds);
  const resolvedMode = closeupMode === 'auto'
    ? (hasEyes ? 'eyes' : (headBounds ? 'head' : 'front'))
    : closeupMode;

  if ((resolvedMode === 'eyes' || resolvedMode === 'head') && (hasEyes || headBounds)) {
    // Pick optimal eye-reading angle from eyeSocket facing (lateral avian eyes vs forward predator eyes)
    let az = 32;
    let el = 12;
    let targetBounds = headBounds;

    if (eyeSocketsWorld.length > 0) {
      // Prefer positive-X (right-side) eye socket so side-3/4 view faces it directly
      const focusEye = eyeSocketsWorld.find((e) => e.facing[0] > 0.25 || e.side === 'R') || eyeSocketsWorld[0];
      const fx = focusEye.facing[0];
      const fz = focusEye.facing[2];
      const isForwardEyes = Math.abs(fz) > 0.65 && Math.abs(fx) < 0.6;
      if (isForwardEyes) {
        az = 22;
        el = 10;
      } else {
        // Lateral eyes (e.g. crow): angle ~58 deg from +Z toward eye facing side so eye + beak are both crisp
        const sign = fx < 0 ? -1 : 1;
        az = sign * 58;
        el = 11;
      }

      if (resolvedMode === 'eyes') {
        if (isForwardEyes) {
          const allEyes = createEmptyBounds();
          for (const e of eyeSocketsWorld) {
            expandBounds(allEyes, e.bounds.minX, e.bounds.minY, e.bounds.minZ);
            expandBounds(allEyes, e.bounds.maxX, e.bounds.maxY, e.bounds.maxZ);
          }
          const eyeSpan = Math.max(allEyes.maxX - allEyes.minX, allEyes.maxY - allEyes.minY, allEyes.maxZ - allEyes.minZ, 0.04);
          const pad = eyeSpan * 1.1;
          targetBounds = {
            minX: allEyes.minX - pad, minY: allEyes.minY - pad, minZ: allEyes.minZ - pad,
            maxX: allEyes.maxX + pad, maxY: allEyes.maxY + pad, maxZ: allEyes.maxZ + pad,
          };
        } else if (headBounds) {
          // Frame head + beak tightly around the eye side so eye socket & beak context are crystal clear
          const ec = focusEye.center;
          const hSpan = Math.max(headBounds.maxX - headBounds.minX, headBounds.maxY - headBounds.minY, headBounds.maxZ - headBounds.minZ);
          const half = Math.max(hSpan * 0.44, 0.04);
          const midX = ec[0] * 0.35 + (headBounds.minX + headBounds.maxX) * 0.5 * 0.65;
          const midY = ec[1] * 0.45 + (headBounds.minY + headBounds.maxY) * 0.5 * 0.55;
          const midZ = ec[2] * 0.35 + (headBounds.minZ + headBounds.maxZ) * 0.5 * 0.65;
          targetBounds = {
            minX: midX - half, minY: midY - half, minZ: midZ - half,
            maxX: midX + half, maxY: midY + half, maxZ: midZ + half,
          };
        } else {
          targetBounds = expandBoundsByMargin(focusEye.bounds, 1.8);
        }
      } else if (headBounds) {
        targetBounds = expandBoundsByMargin(headBounds, 0.12);
      }
    } else if (mesh.eyeCorneaBounds) {
      targetBounds = expandBoundsByMargin(mesh.eyeCorneaBounds, 1.4);
      az = 40;
      el = 12;
    } else if (headBounds) {
      targetBounds = expandBoundsByMargin(headBounds, 0.14);
      az = 34;
      el = 12;
    }

    const label = resolvedMode === 'eyes'
      ? `CLOSE-UP: EYES${eyeSocketsWorld.length ? ` (${eyeSocketsWorld.length})` : ''}`
      : 'CLOSE-UP: HEAD';
    return {
      label,
      camera: fitCameraToBounds(targetBounds, az, el, { fill: 0.78, topHeadroomBias: 0.015 }),
      isEyeCloseup: resolvedMode === 'eyes' && eyeSocketsWorld.length > 0,
    };
  }

  // Facade / rim detail close-up for buildings and hard-goods props
  if (maxDim >= 1.8) {
    // Architectural facade / entrance focal crop
    const cropHalfW = w * 0.28;
    const cropHalfH = h * 0.28;
    const cropHalfD = d * 0.22;
    const cx = (b.minX + b.maxX) * 0.5;
    const cy = b.minY + h * 0.36;
    const cz = b.maxZ - d * 0.20;
    const crop = {
      minX: cx - cropHalfW, maxX: cx + cropHalfW,
      minY: Math.max(b.minY, cy - cropHalfH), maxY: Math.min(b.maxY, cy + cropHalfH),
      minZ: Math.max(b.minZ, cz - cropHalfD), maxZ: Math.min(b.maxZ, cz + cropHalfD),
    };
    return {
      label: 'CLOSE-UP: FACADE',
      camera: fitCameraToBounds(crop, 20, 12, { fill: 0.84, topHeadroomBias: 0.01 }),
      isEyeCloseup: false,
    };
  }

  // Small prop / hard-goods rim & joinery close-up
  const cx = (b.minX + b.maxX) * 0.5;
  const cy = b.minY + h * 0.66;
  const cz = (b.minZ + b.maxZ) * 0.5 + d * 0.08;
  const r = maxDim * 0.34;
  const crop = {
    minX: cx - r, maxX: cx + r,
    minY: cy - r * 0.85, maxY: cy + r * 0.85,
    minZ: cz - r, maxZ: cz + r,
  };
  return {
    label: 'CLOSE-UP: DETAIL',
    camera: fitCameraToBounds(crop, 30, 26, { fill: 0.82, topHeadroomBias: 0.01 }),
    isEyeCloseup: false,
  };
}

// ============================================================================
// 8. Blazing-Fast CPU Triangle Rasterizer with 2x SSAA & Studio Lighting
// ============================================================================

function pickGridStep(bounds) {
  const footprint = Math.max(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ, 1e-3);
  if (footprint <= 0.45) return 0.05;
  if (footprint <= 1.2) return 0.1;
  if (footprint <= 3.0) return 0.25;
  if (footprint <= 6.5) return 0.5;
  if (footprint <= 16.0) return 1.0;
  return 2.0;
}

function softTone(v) {
  if (v <= 0) return 0;
  if (v <= 0.92) return v;
  return 0.92 + 0.08 * Math.tanh((v - 0.92) / 0.24);
}

class SoftwareRenderer {
  constructor(panelSize, ssaa = 2) {
    this.panelSize = panelSize;
    this.ssaa = ssaa;
    this.rw = panelSize * ssaa;
    this.rh = panelSize * ssaa;
    this.fb = new Uint8Array(this.rw * this.rh * 4);
    this.zBuf = new Float32Array(this.rw * this.rh);
    this.outPanel = new Uint8Array(panelSize * panelSize * 4);
    // Reusable transformed-vertex scratch arrays (grown on demand)
    this.vCap = 0;
    this.camX = new Float32Array(0);
    this.camY = new Float32Array(0);
    this.camD = new Float32Array(0);
    this.scrX = new Float32Array(0);
    this.scrY = new Float32Array(0);
    this.shR = new Float32Array(0);
    this.shG = new Float32Array(0);
    this.shB = new Float32Array(0);
  }

  ensureVertexCapacity(vCount) {
    if (vCount <= this.vCap) return;
    const cap = Math.max(vCount, 4096);
    this.vCap = cap;
    this.camX = new Float32Array(cap);
    this.camY = new Float32Array(cap);
    this.camD = new Float32Array(cap);
    this.scrX = new Float32Array(cap);
    this.scrY = new Float32Array(cap);
    this.shR = new Float32Array(cap);
    this.shG = new Float32Array(cap);
    this.shB = new Float32Array(cap);
  }

  renderBackdropAndFloor(camera, bounds, shadowMap) {
    const { rw, rh, fb } = this;
    const [cx, cy, cz] = camera.pos;
    const [fx, fy, fz] = camera.fwd;
    const [rx, , rz] = camera.right; // right.y is always 0
    const [ux, uy, uz] = camera.up;
    const tanH = camera.tanHalfFov;
    const groundY = shadowMap.groundY;

    const midX = (bounds.minX + bounds.maxX) * 0.5;
    const midZ = (bounds.minZ + bounds.maxZ) * 0.5;
    const footprint = Math.max(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ, 0.1);
    const floorRadius = footprint * 1.45;
    const floorRadiusSq = floorRadius * floorRadius;
    const invFloorR2 = 1 / floorRadiusSq;
    const gridStep = pickGridStep(bounds);
    const invGridStep = 1 / gridStep;
    const majorStep = gridStep * 5;
    const invMajorStep = 1 / majorStep;

    const sRes = shadowMap.res;
    const sGrid = shadowMap.grid;
    const sMinX = shadowMap.minX, sMaxX = shadowMap.maxX;
    const sMinZ = shadowMap.minZ, sMaxZ = shadowMap.maxZ;
    const sInvX = shadowMap.invSpanX, sInvZ = shadowMap.invSpanZ;
    const sResM1 = sRes - 1;

    const invRh = 1 / rh;
    const invRw = 1 / rw;
    const ndcStepX = 2 * invRw * tanH;

    for (let y = 0; y < rh; y += 1) {
      const vFrac = y * invRh;
      // Clean neutral studio cyclorama vertical gradient
      const bgR = 200 + vFrac * 20;
      const bgG = 206 + vFrac * 19;
      const bgB = 215 + vFrac * 16;

      const ndcY = (1 - 2 * (y + 0.5) * invRh) * tanH;
      const rayY = fy + uy * ndcY;
      const rowOff = y * rw * 4;

      // Ground plane hit test: constant t across the entire scanline because right.y === 0!
      const canHitFloor = cy > groundY + 1e-4 && rayY < -1e-4;
      if (!canHitFloor) {
        const r8 = bgR | 0, g8 = bgG | 0, b8 = bgB | 0;
        for (let x = 0, idx = rowOff; x < rw; x += 1, idx += 4) {
          fb[idx] = r8;
          fb[idx + 1] = g8;
          fb[idx + 2] = b8;
          fb[idx + 3] = 255;
        }
        continue;
      }

      const t = (groundY - cy) / rayY;
      if (t <= 0 || t > camera.dist * 12) {
        const r8 = bgR | 0, g8 = bgG | 0, b8 = bgB | 0;
        for (let x = 0, idx = rowOff; x < rw; x += 1, idx += 4) {
          fb[idx] = r8;
          fb[idx + 1] = g8;
          fb[idx + 2] = b8;
          fb[idx + 3] = 255;
        }
        continue;
      }

      const ndcX0 = (-1 + invRw) * tanH;
      let hitX = cx + t * (fx + ux * ndcY + rx * ndcX0);
      let hitZ = cz + t * (fz + uz * ndcY + rz * ndcX0);
      const stepX = t * rx * ndcStepX;
      const stepZ = t * rz * ndcStepX;
      const pixelWorldWidth = Math.hypot(stepX, stepZ);
      const lineHalfMinor = Math.max(gridStep * 0.018, pixelWorldWidth * 0.55);
      const lineHalfMajor = Math.max(gridStep * 0.032, pixelWorldWidth * 0.85);

      for (let x = 0, idx = rowOff; x < rw; x += 1, idx += 4) {
        const dx = hitX - midX;
        const dz = hitZ - midZ;
        const distSq = dx * dx + dz * dz;

        if (distSq >= floorRadiusSq) {
          fb[idx] = bgR | 0;
          fb[idx + 1] = bgG | 0;
          fb[idx + 2] = bgB | 0;
          fb[idx + 3] = 255;
        } else {
          const radial = 1 - distSq * invFloorR2;
          const floorAlpha = radial * radial;

          // Subtle studio floor slightly brighter than backdrop
          let fr = bgR + 10 * floorAlpha;
          let fg = bgG + 10 * floorAlpha;
          let fbC = bgB + 8 * floorAlpha;

          // Metric reference grid
          const gx = Math.abs(hitX - Math.round(hitX * invGridStep) * gridStep);
          const gz = Math.abs(hitZ - Math.round(hitZ * invGridStep) * gridStep);
          const dMinor = gx < gz ? gx : gz;
          if (dMinor < lineHalfMinor) {
            const mx = Math.abs(hitX - Math.round(hitX * invMajorStep) * majorStep);
            const mz = Math.abs(hitZ - Math.round(hitZ * invMajorStep) * majorStep);
            const isMajor = (mx < lineHalfMajor) || (mz < lineHalfMajor);
            const lineStrength = (isMajor ? 0.16 : 0.085) * floorAlpha * (1 - dMinor / lineHalfMinor);
            const k = 1 - lineStrength;
            fr *= k;
            fg *= k;
            fbC *= k;
          }

          // Bilinear contact shadow sample
          if (hitX > sMinX && hitX < sMaxX && hitZ > sMinZ && hitZ < sMaxZ) {
            const fxS = (hitX - sMinX) * sInvX;
            const fzS = (hitZ - sMinZ) * sInvZ;
            const ix0 = fxS | 0;
            const iz0 = fzS | 0;
            const ix1 = ix0 < sResM1 ? ix0 + 1 : sResM1;
            const iz1 = iz0 < sResM1 ? iz0 + 1 : sResM1;
            const tx = fxS - ix0;
            const tz = fzS - iz0;
            const row0 = iz0 * sRes;
            const row1 = iz1 * sRes;
            const s0 = sGrid[row0 + ix0] * (1 - tx) + sGrid[row0 + ix1] * tx;
            const s1 = sGrid[row1 + ix0] * (1 - tx) + sGrid[row1 + ix1] * tx;
            const occ = s0 * (1 - tz) + s1 * tz;
            if (occ > 0.002) {
              const shadowMul = 1 - occ * 0.34;
              fr *= shadowMul;
              fg *= shadowMul;
              fbC *= shadowMul * 1.015; // subtle cool studio shadow
            }
          }

          fb[idx] = fr > 255 ? 255 : fr < 0 ? 0 : fr | 0;
          fb[idx + 1] = fg > 255 ? 255 : fg < 0 ? 0 : fg | 0;
          fb[idx + 2] = fbC > 255 ? 255 : fbC < 0 ? 0 : fbC | 0;
          fb[idx + 3] = 255;
        }

        hitX += stepX;
        hitZ += stepZ;
      }
    }
    return gridStep;
  }

  transformAndShadeVertices(mesh, camera, shadeOpts = {}) {
    const { vertexCount, pos, nrm, col, vtxFlags } = mesh;
    this.ensureVertexCapacity(vertexCount);

    const rawBlink = Number.isFinite(shadeOpts.eyeBlinkClosed) ? Math.max(0, Math.min(1, shadeOpts.eyeBlinkClosed)) : 0;
    const quantizedBlink = rawBlink > 0.001 ? Math.floor(rawBlink * 4 + 0.5) / 4 : 0;
    const lidRgb = Array.isArray(shadeOpts.eyeEyelidColor) ? shadeOpts.eyeEyelidColor : [0.35, 0.28, 0.24];
    const eyeB = mesh.eyeCorneaBounds;
    const hasEyeY = isBoundsValid(eyeB) && (eyeB.maxY - eyeB.minY) > 1e-5;

    const { camX, camY, camD, scrX, scrY, shR, shG, shB, rw, rh } = this;
    const [px, py, pz] = camera.pos;
    const [fx, fy, fz] = camera.fwd;
    const [rx, ry, rz] = camera.right;
    const [ux, uy, uz] = camera.up;
    const near = camera.near;
    const halfW = rw * 0.5;
    const halfH = rh * 0.5;
    const projScale = halfH / camera.tanHalfFov;

    // Camera-coupled 3-point studio light rig so Front, Back, Side, and Close-up are all evenly modeled.
    // Key light: upper-right-front relative to camera
    let kx = rx * 0.52 - fx * 0.46;
    let ky = 0.72 - fy * 0.46;
    let kz = rz * 0.52 - fz * 0.46;
    const kLen = Math.hypot(kx, ky, kz) || 1;
    kx /= kLen; ky /= kLen; kz /= kLen;

    // Cool sky fill: upper-left-front relative to camera
    let lx = -rx * 0.68 - fx * 0.36;
    let ly = 0.46 - fy * 0.36;
    let lz = -rz * 0.68 - fz * 0.36;
    const lLen = Math.hypot(lx, ly, lz) || 1;
    lx /= lLen; ly /= lLen; lz /= lLen;

    // Halfway vector for studio key specular (view direction ~ -fwd)
    let hx = kx - fx, hy = ky - fy, hz = kz - fz;
    const hLen = Math.hypot(hx, hy, hz) || 1;
    hx /= hLen; hy /= hLen; hz /= hLen;

    const vx = -fx, vy = -fy, vz = -fz;

    for (let i = 0; i < vertexCount; i += 1) {
      const i3 = i * 3;
      const dx = pos[i3] - px;
      const dy = pos[i3 + 1] - py;
      const dz = pos[i3 + 2] - pz;
      const cx = dx * rx + dy * ry + dz * rz;
      const cy = dx * ux + dy * uy + dz * uz;
      const cd = dx * fx + dy * fy + dz * fz;
      camX[i] = cx;
      camY[i] = cy;
      camD[i] = cd;
      if (cd >= near) {
        const invD = projScale / cd;
        scrX[i] = halfW + cx * invD;
        scrY[i] = halfH - cy * invD;
      }

      const fl = vtxFlags[i];
      const matCls = fl & 0x0f;
      const hasBaked = (fl & 32) !== 0;
      let cr = col[i3];
      let cg = col[i3 + 1];
      let cb = col[i3 + 2];

      if (matCls === MAT_EMISSIVE) {
        shR[i] = softTone(cr * 1.18 + 0.06) * 255;
        shG[i] = softTone(cg * 1.14 + 0.04) * 255;
        shB[i] = softTone(cb * 1.06 + 0.01) * 255;
        continue;
      }

      let eyeClosedHere = false;
      if ((matCls === MAT_EYE_LUMINOUS || matCls === MAT_EYE_CORNEA) && quantizedBlink > 0.001) {
        if (quantizedBlink >= 0.99) {
          eyeClosedHere = true;
        } else if (hasEyeY) {
          const topFrac = (eyeB.maxY - pos[i3 + 1]) / (eyeB.maxY - eyeB.minY);
          eyeClosedHere = topFrac <= quantizedBlink;
        } else {
          eyeClosedHere = quantizedBlink >= 0.5;
        }
        if (eyeClosedHere) {
          cr = lidRgb[0];
          cg = lidRgb[1];
          cb = lidRgb[2];
        }
      }

      if (matCls === MAT_EYE_LUMINOUS && !eyeClosedHere) {
        shR[i] = softTone(cr * 1.24 + 0.07) * 255;
        shG[i] = softTone(cg * 1.20 + 0.05) * 255;
        shB[i] = softTone(cb * 1.14 + 0.03) * 255;
        continue;
      }

      const nx = nrm[i3], ny = nrm[i3 + 1], nz = nrm[i3 + 2];
      const ndlKey = nx * kx + ny * ky + nz * kz;
      const diffKey = ndlKey > 0 ? ndlKey : 0;
      const ndlFill = nx * lx + ny * ly + nz * lz;
      const diffFill = ndlFill > 0 ? ndlFill : 0;
      const hemi = 0.5 + 0.5 * ny;

      let litR, litG, litB;
      if (hasBaked) {
        // Balanced studio rig layered gently over VoxelCraftKernel's baked AO + hemisphere shade
        const ambR = 0.40 + 0.16 * hemi;
        const ambG = 0.42 + 0.16 * hemi;
        const ambB = 0.47 + 0.15 * hemi;
        litR = ambR + diffKey * 0.58 + diffFill * 0.14;
        litG = ambG + diffKey * 0.55 + diffFill * 0.17;
        litB = ambB + diffKey * 0.49 + diffFill * 0.22;
      } else {
        const ambR = 0.30 + 0.18 * hemi;
        const ambG = 0.32 + 0.18 * hemi;
        const ambB = 0.36 + 0.18 * hemi;
        litR = ambR + diffKey * 0.72 + diffFill * 0.18;
        litG = ambG + diffKey * 0.69 + diffFill * 0.21;
        litB = ambB + diffKey * 0.62 + diffFill * 0.26;
      }

      let outR = cr * litR;
      let outG = cg * litG;
      let outB = cb * litB;

      // Subtle grazing studio rim so dark obsidian creatures stay clearly sculpted
      const ndv = Math.abs(nx * vx + ny * vy + nz * vz);
      const fres = 1 - (ndv > 1 ? 1 : ndv);
      const rim = fres * fres * 0.085;
      outR += rim * (0.45 + cr * 0.55);
      outG += rim * (0.48 + cg * 0.52);
      outB += rim * (0.55 + cb * 0.45);

      if (!eyeClosedHere && (matCls === MAT_METAL || matCls === MAT_GLAZE || matCls === MAT_EYE_CORNEA || matCls === MAT_TRANSLUCENT)) {
        const ndh = nx * hx + ny * hy + nz * hz;
        if (ndh > 0) {
          if (matCls === MAT_EYE_CORNEA) {
            const p2 = ndh * ndh;
            const p4 = p2 * p2;
            const p16 = p4 * p4 * p4 * p4;
            const spec = p16 * p16 * 0.52;
            outR += spec; outG += spec; outB += spec;
          } else if (matCls === MAT_METAL) {
            const p2 = ndh * ndh;
            const p8 = p2 * p2 * p2 * p2;
            const spec = p8 * p8 * 0.26;
            outR += spec * (0.45 + cr * 0.55);
            outG += spec * (0.45 + cg * 0.55);
            outB += spec * (0.45 + cb * 0.55);
          } else if (matCls === MAT_TRANSLUCENT) {
            const p2 = ndh * ndh;
            const p8 = p2 * p2 * p2 * p2;
            const spec = p8 * p8 * 0.35 + fres * fres * 0.16;
            outR += spec * 0.90; outG += spec * 0.95; outB += spec;
          } else {
            const p2 = ndh * ndh;
            const p8 = p2 * p2 * p2 * p2;
            const spec = p8 * p8 * 0.18;
            outR += spec; outG += spec; outB += spec;
          }
        }
      }

      shR[i] = softTone(outR) * 255;
      shG[i] = softTone(outG) * 255;
      shB[i] = softTone(outB) * 255;
    }
  }

  rasterizeTriScreen(x0, y0, iz0, r0, g0, b0, x1, y1, iz1, r1, g1, b1, x2, y2, iz2, r2, g2, b2, alphaByte) {
    const { rw, rh, fb, zBuf } = this;
    // Front-facing CCW triangle in Y-down screen space has posArea = (x1-x0)*(y0-y2) - (y1-y0)*(x0-x2) > 0
    const posArea = (y1 - y0) * (x2 - x0) - (x1 - x0) * (y2 - y0);
    if (posArea <= 1e-6) return;

    const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
    const maxX = Math.min(rw - 1, Math.floor(Math.max(x0, x1, x2)));
    if (minX > maxX) return;
    const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
    const maxY = Math.min(rh - 1, Math.floor(Math.max(y0, y1, y2)));
    if (minY > maxY) return;

    const invArea = 1 / posArea;
    // Edge step deltas for e_pos(a,b,p) = (by - ay)*(px - ax) - (bx - ax)*(py - ay)
    const a01 = y2 - y1, b01 = x1 - x2;
    const a12 = y0 - y2, b12 = x2 - x0;
    const a20 = y1 - y0, b20 = x0 - x1;

    const startPx = minX + 0.5;
    const startPy = minY + 0.5;
    let w0Row = a01 * (startPx - x1) + b01 * (startPy - y1);
    let w1Row = a12 * (startPx - x2) + b12 * (startPy - y2);
    let w2Row = a20 * (startPx - x0) + b20 * (startPy - y0);

    // Tiny negative epsilon prevents 1px T-junction pinhole cracks on greedy voxel faces
    const tol = -posArea * 1.5e-4;

    if (alphaByte >= 255) {
      for (let py = minY; py <= maxY; py += 1) {
        let w0 = w0Row, w1 = w1Row, w2 = w2Row;
        let pix = py * rw + minX;
        for (let px = minX; px <= maxX; px += 1, pix += 1) {
          if (w0 >= tol && w1 >= tol && w2 >= tol) {
            const k0 = w0 * invArea;
            const k1 = w1 * invArea;
            const k2 = w2 * invArea;
            const invZ = k0 * iz0 + k1 * iz1 + k2 * iz2;
            if (invZ > zBuf[pix]) {
              zBuf[pix] = invZ;
              const o4 = pix * 4;
              const cr = k0 * r0 + k1 * r1 + k2 * r2;
              const cg = k0 * g0 + k1 * g1 + k2 * g2;
              const cb = k0 * b0 + k1 * b1 + k2 * b2;
              fb[o4] = cr > 255 ? 255 : cr < 0 ? 0 : cr | 0;
              fb[o4 + 1] = cg > 255 ? 255 : cg < 0 ? 0 : cg | 0;
              fb[o4 + 2] = cb > 255 ? 255 : cb < 0 ? 0 : cb | 0;
              fb[o4 + 3] = 255;
            }
          }
          w0 += a01; w1 += a12; w2 += a20;
        }
        w0Row += b01; w1Row += b12; w2Row += b20;
      }
    } else {
      const invA = 255 - alphaByte;
      for (let py = minY; py <= maxY; py += 1) {
        let w0 = w0Row, w1 = w1Row, w2 = w2Row;
        let pix = py * rw + minX;
        for (let px = minX; px <= maxX; px += 1, pix += 1) {
          if (w0 >= tol && w1 >= tol && w2 >= tol) {
            const k0 = w0 * invArea;
            const k1 = w1 * invArea;
            const k2 = w2 * invArea;
            const invZ = k0 * iz0 + k1 * iz1 + k2 * iz2;
            if (invZ > zBuf[pix]) {
              const o4 = pix * 4;
              const cr = k0 * r0 + k1 * r1 + k2 * r2;
              const cg = k0 * g0 + k1 * g1 + k2 * g2;
              const cb = k0 * b0 + k1 * b1 + k2 * b2;
              const sr = cr > 255 ? 255 : cr < 0 ? 0 : cr;
              const sg = cg > 255 ? 255 : cg < 0 ? 0 : cg;
              const sb = cb > 255 ? 255 : cb < 0 ? 0 : cb;
              fb[o4] = (sr * alphaByte + fb[o4] * invA + 127) >> 8;
              fb[o4 + 1] = (sg * alphaByte + fb[o4 + 1] * invA + 127) >> 8;
              fb[o4 + 2] = (sb * alphaByte + fb[o4 + 2] * invA + 127) >> 8;
              fb[o4 + 3] = 255;
            }
          }
          w0 += a01; w1 += a12; w2 += a20;
        }
        w0Row += b01; w1Row += b12; w2Row += b20;
      }
    }
  }

  clipAndRasterizeNear(v0, v1, v2, camera, alphaByte) {
    const { camX, camY, camD, shR, shG, shB, rw, rh } = this;
    const near = camera.near;
    const poly = [
      [camX[v0], camY[v0], camD[v0], shR[v0], shG[v0], shB[v0]],
      [camX[v1], camY[v1], camD[v1], shR[v1], shG[v1], shB[v1]],
      [camX[v2], camY[v2], camD[v2], shR[v2], shG[v2], shB[v2]],
    ];
    const out = [];
    for (let i = 0; i < 3; i += 1) {
      const curr = poly[i];
      const next = poly[(i + 1) % 3];
      const cIn = curr[2] >= near;
      const nIn = next[2] >= near;
      if (cIn) out.push(curr);
      if (cIn !== nIn) {
        const t = (near - curr[2]) / (next[2] - curr[2]);
        out.push([
          curr[0] + (next[0] - curr[0]) * t,
          curr[1] + (next[1] - curr[1]) * t,
          near,
          curr[3] + (next[3] - curr[3]) * t,
          curr[4] + (next[4] - curr[4]) * t,
          curr[5] + (next[5] - curr[5]) * t,
        ]);
      }
    }
    if (out.length < 3) return;
    const halfW = rw * 0.5;
    const halfH = rh * 0.5;
    const projScale = halfH / camera.tanHalfFov;
    const proj = out.map((p) => {
      const invD = 1 / p[2];
      return [halfW + p[0] * invD * projScale, halfH - p[1] * invD * projScale, invD, p[3], p[4], p[5]];
    });
    for (let i = 1; i + 1 < proj.length; i += 1) {
      const a = proj[0], b = proj[i], c = proj[i + 1];
      this.rasterizeTriScreen(
        a[0], a[1], a[2], a[3], a[4], a[5],
        b[0], b[1], b[2], b[3], b[4], b[5],
        c[0], c[1], c[2], c[3], c[4], c[5],
        alphaByte
      );
    }
  }

  renderMeshPass(indices, alphas, camera) {
    const { camD, scrX, scrY, shR, shG, shB } = this;
    const near = camera.near;
    const isTrans = alphas !== null;

    for (let t = 0, ti = 0; t < indices.length; t += 3, ti += 1) {
      const v0 = indices[t];
      const v1 = indices[t + 1];
      const v2 = indices[t + 2];
      const d0 = camD[v0], d1 = camD[v1], d2 = camD[v2];
      const alpha = isTrans ? alphas[ti] : 255;

      if (d0 >= near && d1 >= near && d2 >= near) {
        this.rasterizeTriScreen(
          scrX[v0], scrY[v0], 1 / d0, shR[v0], shG[v0], shB[v0],
          scrX[v1], scrY[v1], 1 / d1, shR[v1], shG[v1], shB[v1],
          scrX[v2], scrY[v2], 1 / d2, shR[v2], shG[v2], shB[v2],
          alpha
        );
      } else if (d0 >= near || d1 >= near || d2 >= near) {
        this.clipAndRasterizeNear(v0, v1, v2, camera, alpha);
      }
    }
  }

  drawEyeSocketOverlay(eyeSocketsWorld, camera) {
    if (!eyeSocketsWorld || eyeSocketsWorld.length === 0) return;
    const { rw, rh, fb } = this;
    const [px, py, pz] = camera.pos;
    const [fx, fy, fz] = camera.fwd;
    const [rx, ry, rz] = camera.right;
    const [ux, uy, uz] = camera.up;
    const halfW = rw * 0.5;
    const halfH = rh * 0.5;
    const projScale = halfH / camera.tanHalfFov;

    for (const sock of eyeSocketsWorld) {
      // Only annotate sockets facing toward camera
      const dotView = sock.facing[0] * (-fx) + sock.facing[1] * (-fy) + sock.facing[2] * (-fz);
      if (dotView < 0.05) continue;

      const sb = sock.bounds;
      const xs = [sb.minX, sb.maxX], ys = [sb.minY, sb.maxY], zs = [sb.minZ, sb.maxZ];
      let minSx = Infinity, minSy = Infinity, maxSx = -Infinity, maxSy = -Infinity;
      let valid = false;
      for (let ix = 0; ix < 2; ix += 1) {
        for (let iy = 0; iy < 2; iy += 1) {
          for (let iz = 0; iz < 2; iz += 1) {
            const dx = xs[ix] - px, dy = ys[iy] - py, dz = zs[iz] - pz;
            const cd = dx * fx + dy * fy + dz * fz;
            if (cd < camera.near) continue;
            const cx = dx * rx + dy * ry + dz * rz;
            const cy = dx * ux + dy * uy + dz * uz;
            const sx = halfW + (cx / cd) * projScale;
            const sy = halfH - (cy / cd) * projScale;
            if (sx < minSx) minSx = sx; if (sx > maxSx) maxSx = sx;
            if (sy < minSy) minSy = sy; if (sy > maxSy) maxSy = sy;
            valid = true;
          }
        }
      }
      if (!valid) continue;
      const pad = 6 * this.ssaa;
      const x0 = Math.round(minSx - pad);
      const y0 = Math.round(minSy - pad);
      const x1 = Math.round(maxSx + pad);
      const y1 = Math.round(maxSy + pad);
      const tick = Math.max(5 * this.ssaa, Math.round(Math.min(x1 - x0, y1 - y0) * 0.25));
      const r = 64, g = 212, b = 198, a = 225;
      // 4 crisp non-occluding corner brackets outside the eye socket bounds
      for (let t = 0; t < this.ssaa; t += 1) {
        drawLine(fb, rw, rh, x0, y0 + t, x0 + tick, y0 + t, r, g, b, a);
        drawLine(fb, rw, rh, x0 + t, y0, x0 + t, y0 + tick, r, g, b, a);
        drawLine(fb, rw, rh, x1 - tick, y0 + t, x1, y0 + t, r, g, b, a);
        drawLine(fb, rw, rh, x1 - t, y0, x1 - t, y0 + tick, r, g, b, a);
        drawLine(fb, rw, rh, x0, y1 - t, x0 + tick, y1 - t, r, g, b, a);
        drawLine(fb, rw, rh, x0 + t, y1 - tick, x0 + t, y1, r, g, b, a);
        drawLine(fb, rw, rh, x1 - tick, y1 - t, x1, y1 - t, r, g, b, a);
        drawLine(fb, rw, rh, x1 - t, y1 - tick, x1 - t, y1, r, g, b, a);
      }
    }
  }

  downsampleToPanel() {
    const { panelSize, ssaa, rw, fb, outPanel } = this;
    if (ssaa === 1) {
      outPanel.set(fb);
      return outPanel;
    }
    const rowStride = rw * 4;
    for (let y = 0; y < panelSize; y += 1) {
      const sy = y * 2;
      const srcRow0 = sy * rowStride;
      const srcRow1 = srcRow0 + rowStride;
      let dst = y * panelSize * 4;
      for (let x = 0; x < panelSize; x += 1, dst += 4) {
        const sx = x * 8;
        const a0 = srcRow0 + sx;
        const a1 = a0 + 4;
        const b0 = srcRow1 + sx;
        const b1 = b0 + 4;
        outPanel[dst] = (fb[a0] + fb[a1] + fb[b0] + fb[b1] + 2) >> 2;
        outPanel[dst + 1] = (fb[a0 + 1] + fb[a1 + 1] + fb[b0 + 1] + fb[b1 + 1] + 2) >> 2;
        outPanel[dst + 2] = (fb[a0 + 2] + fb[a1 + 2] + fb[b0 + 2] + fb[b1 + 2] + 2) >> 2;
        outPanel[dst + 3] = 255;
      }
    }
    return outPanel;
  }

  renderPanel(asset, shadowMap, camera, opts = {}) {
    this.zBuf.fill(0);
    const gridStep = this.renderBackdropAndFloor(camera, asset.mesh.bounds, shadowMap);
    this.transformAndShadeVertices(asset.mesh, camera, opts);
    this.renderMeshPass(asset.mesh.opaqueIdx, null, camera);
    if (asset.mesh.transIdx.length > 0) {
      this.renderMeshPass(asset.mesh.transIdx, asset.mesh.transAlpha, camera);
    }
    if (opts.drawEyeOverlay) {
      this.drawEyeSocketOverlay(asset.eyeSocketsWorld, camera);
    }
    const panel = this.downsampleToPanel();
    return { panel, gridStep };
  }
}

// ============================================================================
// 9. Contact Sheet & Blind A/B Comparison Sheet Composers
// ============================================================================

function blitPanel(sheet, sheetW, dstX, dstY, panel, panelSize) {
  const rowBytes = panelSize * 4;
  for (let y = 0; y < panelSize; y += 1) {
    const srcOff = y * rowBytes;
    const dstOff = ((dstY + y) * sheetW + dstX) * 4;
    sheet.set(panel.subarray(srcOff, srcOff + rowBytes), dstOff);
  }
}

function formatCompactCount(n) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

function formatMeters(n) {
  if (n >= 10) return n.toFixed(1);
  if (n >= 1) return n.toFixed(2);
  return n.toFixed(3);
}

export async function renderAssetContactSheet(options) {
  const tStart = performance.now();
  const size = Math.max(128, Math.min(1024, Number(options.size || 384) | 0));
  const ssaa = options.ssaa ? Math.max(1, Math.min(2, Number(options.ssaa) | 0)) : (size <= 512 ? 2 : 1);
  const closeupMode = options.closeup || 'auto';

  const asset = await loadAndExtractAsset(options.file, {
    entryId: options.entryId || null,
    lodLevel: options.lodLevel ?? 0,
    rawCloth: Boolean(options.rawCloth),
    qaParity: Boolean(options.qaParity),
    liveEyes: Boolean(options.liveEyes),
    declaredVs: options.declaredVs ?? null,
  });

  const tRenderStart = performance.now();
  const shadowMap = buildGroundShadowMap(asset.mesh, asset.mesh.bounds, 64);
  const renderer = new SoftwareRenderer(size, ssaa);
  const closeupSpec = chooseCloseupCamera(asset, closeupMode);

  const shouldDrawEyeOverlay = options.eyeOverlay === true ||
    (options.eyeOverlay !== false && closeupSpec.isEyeCloseup && !asset.mesh.hasEyeCorneaVoxels && !options.qaParity);

  const fitOpts = { meshes: [asset.mesh], fill: 0.80 };
  const views = [
    { label: 'FRONT 3/4', camera: fitCameraToBounds(asset.mesh.bounds, 35, 22, fitOpts), showGridHint: true },
    { label: 'BACK 3/4', camera: fitCameraToBounds(asset.mesh.bounds, -145, 22, fitOpts) },
    { label: 'FRONT (+Z)', camera: fitCameraToBounds(asset.mesh.bounds, 0, 8, fitOpts) },
    { label: 'SIDE (+X)', camera: fitCameraToBounds(asset.mesh.bounds, 90, 8, fitOpts) },
    { label: 'TOP-DOWN 3/4', camera: fitCameraToBounds(asset.mesh.bounds, 35, 56, fitOpts) },
    { label: closeupSpec.label, camera: closeupSpec.camera, drawEyeOverlay: shouldDrawEyeOverlay },
  ];

  const hasBlinkStrip = Boolean(options.qaParity && Array.isArray(asset.blinkFrameAssets) && asset.blinkFrameAssets.length === 3);
  if (hasBlinkStrip) {
    for (const bf of asset.blinkFrameAssets) {
      views.push({
        label: bf.label,
        camera: closeupSpec.camera,
        drawEyeOverlay: false,
        overrideAsset: bf,
      });
    }
  }

  const cols = 3, rows = hasBlinkStrip ? 3 : 2;
  const gap = 2;
  const pad = 4;
  const headerH = size >= 320 ? 38 : 28;
  const sheetW = pad * 2 + cols * size + (cols - 1) * gap;
  const sheetH = headerH + pad * 2 + rows * size + (rows - 1) * gap;
  const sheet = new Uint8Array(sheetW * sheetH * 4);

  // Dark studio frame background
  fillRect(sheet, sheetW, sheetH, 0, 0, sheetW, sheetH, 24, 29, 37, 255);
  // Header accent divider
  fillRect(sheet, sheetW, sheetH, 0, headerH - 1, sheetW, 1, 68, 78, 94, 255);

  const titleScale = size >= 320 ? 2 : 1;
  const titleText = sanitizeAscii(options.label || asset.assetId, 46);
  const titleY = Math.round((headerH - 7 * titleScale) * 0.5);
  drawText(sheet, sheetW, sheetH, 12, titleY, titleText, titleScale, 244, 247, 252, 255);

  const b = asset.mesh.bounds;
  const sx = b.maxX - b.minX, sy = b.maxY - b.minY, sz = b.maxZ - b.minZ;
  const statsParts = [
    `LOD${asset.lodLevel}`,
    `${formatCompactCount(asset.mesh.vertexCount)}V`,
    `${formatCompactCount(asset.mesh.totalTriCount)}T`,
    `${formatMeters(sx)}x${formatMeters(sy)}x${formatMeters(sz)}M`,
  ];
  if (Number.isFinite(asset.voxelSizeMeters)) {
    statsParts.push(`VS ${asset.voxelSizeMeters}M`);
  }
  if (asset.eyeSocketsWorld.length > 0) {
    statsParts.push(`EYES:${asset.eyeSocketsWorld.length}`);
  }
  const statsStr = statsParts.join(' | ');
  const statsScale = size >= 384 ? 1 : 1;
  const statsW = measureTextWidth(statsStr, statsScale);
  if (12 + measureTextWidth(titleText, titleScale) + 20 + statsW < sheetW - 12) {
    drawText(
      sheet, sheetW, sheetH,
      sheetW - 12 - statsW,
      Math.round((headerH - 7 * statsScale) * 0.5),
      statsStr,
      statsScale,
      180, 192, 208, 255
    );
  }

  const defaultLidHex = asset.eyeSocketsWorld?.[0]?.eyelidHex ?? asset.mod?.EYE_SOCKETS?.[0]?.eyelidHex ?? null;
  const resolvedLidRgb = options.eyelidColor
    ? parseColorRgb01(options.eyelidColor, [0.35, 0.28, 0.24])
    : (defaultLidHex ? parseColorRgb01(defaultLidHex, [0.35, 0.28, 0.24]) : [0.35, 0.28, 0.24]);
  const panelBlink = Number.isFinite(options.blink) ? options.blink : 0;

  const badgeScale = size >= 320 ? 1 : 1;
  for (let i = 0; i < views.length; i += 1) {
    const colIdx = i % cols;
    const rowIdx = Math.floor(i / cols);
    const dstX = pad + colIdx * (size + gap);
    const dstY = headerH + pad + rowIdx * (size + gap);
    const panelAsset = views[i].overrideAsset || asset;
    const { panel, gridStep } = renderer.renderPanel(panelAsset, shadowMap, views[i].camera, {
      drawEyeOverlay: Boolean(views[i].drawEyeOverlay),
      eyeBlinkClosed: views[i].eyeBlinkClosed ?? panelBlink,
      eyeEyelidColor: resolvedLidRgb,
    });
    blitPanel(sheet, sheetW, dstX, dstY, panel, size);
    drawBadge(sheet, sheetW, sheetH, dstX + 8, dstY + 8, views[i].label, badgeScale);
    if (views[i].showGridHint) {
      drawBadge(
        sheet, sheetW, sheetH,
        dstX + size - 8,
        dstY + size - (7 * badgeScale + 16),
        `GRID ${gridStep}M`,
        badgeScale,
        { alignRight: true, bg: [24, 29, 38, 165], fg: [214, 222, 232, 255] }
      );
    }
  }

  const renderMs = performance.now() - tRenderStart;
  const tEncodeStart = performance.now();
  const pngBytes = encodePngRgba(sheetW, sheetH, sheet);
  const encodeMs = performance.now() - tEncodeStart;

  if (options.out) {
    const outAbs = path.resolve(options.out);
    fs.mkdirSync(path.dirname(outAbs), { recursive: true });
    fs.writeFileSync(outAbs, pngBytes);
  }

  return {
    mode: 'contact_sheet',
    out: options.out ? path.resolve(options.out) : null,
    width: sheetW,
    height: sheetH,
    bytes: pngBytes.byteLength,
    assetId: asset.assetId,
    lodLevel: asset.lodLevel,
    vertices: asset.mesh.vertexCount,
    triangles: asset.mesh.totalTriCount,
    eyeSockets: asset.eyeSocketsWorld.length,
    voxelSizeMeters: asset.voxelSizeMeters,
    ssaa,
    blinkStripRendered: hasBlinkStrip,
    qaParity: asset.qaParity,
    buildMs: +asset.buildMs.toFixed(1),
    renderMs: +renderMs.toFixed(1),
    encodeMs: +encodeMs.toFixed(1),
    totalMs: +(performance.now() - tStart).toFixed(1),
  };
}

function unionBounds(a, b) {
  return {
    minX: Math.min(a.minX, b.minX),
    minY: Math.min(a.minY, b.minY),
    minZ: Math.min(a.minZ, b.minZ),
    maxX: Math.max(a.maxX, b.maxX),
    maxY: Math.max(a.maxY, b.maxY),
    maxZ: Math.max(a.maxZ, b.maxZ),
  };
}

export async function renderCompareSheet(options) {
  const tStart = performance.now();
  const size = Math.max(128, Math.min(1024, Number(options.size || 384) | 0));
  const ssaa = options.ssaa ? Math.max(1, Math.min(2, Number(options.ssaa) | 0)) : (size <= 512 ? 2 : 1);
  const closeupMode = options.closeup || 'auto';
  const labelA = sanitizeAscii(options.labelA || 'A', 32) || 'A';
  const labelB = sanitizeAscii(options.labelB || 'B', 32) || 'B';

  const assetA = await loadAndExtractAsset(options.compareA, {
    entryId: options.entryA || options.entryId || null,
    lodLevel: options.lodLevel ?? 0,
    rawCloth: Boolean(options.rawClothA ?? options.rawCloth),
  });
  const assetB = await loadAndExtractAsset(options.compareB, {
    entryId: options.entryB || options.entryId || null,
    lodLevel: options.lodLevel ?? 0,
    rawCloth: Boolean(options.rawClothB ?? options.rawCloth),
  });

  const tRenderStart = performance.now();
  const shadowA = buildGroundShadowMap(assetA.mesh, assetA.mesh.bounds, 64);
  const shadowB = buildGroundShadowMap(assetB.mesh, assetB.mesh.bounds, 64);
  const renderer = new SoftwareRenderer(size, ssaa);

  // Use shared framing when A & B are comparable scale (within 3x) so proportions compare honestly
  const diagA = Math.hypot(
    assetA.mesh.bounds.maxX - assetA.mesh.bounds.minX,
    assetA.mesh.bounds.maxY - assetA.mesh.bounds.minY,
    assetA.mesh.bounds.maxZ - assetA.mesh.bounds.minZ
  );
  const diagB = Math.hypot(
    assetB.mesh.bounds.maxX - assetB.mesh.bounds.minX,
    assetB.mesh.bounds.maxY - assetB.mesh.bounds.minY,
    assetB.mesh.bounds.maxZ - assetB.mesh.bounds.minZ
  );
  const ratio = Math.max(diagA, diagB) / Math.max(1e-4, Math.min(diagA, diagB));
  const sharedBounds = ratio <= 3.0 ? unionBounds(assetA.mesh.bounds, assetB.mesh.bounds) : null;

  const closeA = chooseCloseupCamera(assetA, closeupMode);
  const closeB = chooseCloseupCamera(assetB, closeupMode);
  const eyeOverlayA = options.eyeOverlay === true ||
    (options.eyeOverlay !== false && closeA.isEyeCloseup && !assetA.mesh.hasEyeCorneaVoxels);
  const eyeOverlayB = options.eyeOverlay === true ||
    (options.eyeOverlay !== false && closeB.isEyeCloseup && !assetB.mesh.hasEyeCorneaVoxels);

  const fitShared = sharedBounds
    ? { meshes: [assetA.mesh, assetB.mesh], fill: 0.80 }
    : null;
  const rowSpecs = [
    {
      name: 'FRONT 3/4',
      camA: fitCameraToBounds(sharedBounds || assetA.mesh.bounds, 35, 22, fitShared || { meshes: [assetA.mesh], fill: 0.80 }),
      camB: fitCameraToBounds(sharedBounds || assetB.mesh.bounds, 35, 22, fitShared || { meshes: [assetB.mesh], fill: 0.80 }),
    },
    {
      name: 'BACK 3/4',
      camA: fitCameraToBounds(sharedBounds || assetA.mesh.bounds, -145, 22, fitShared || { meshes: [assetA.mesh], fill: 0.80 }),
      camB: fitCameraToBounds(sharedBounds || assetB.mesh.bounds, -145, 22, fitShared || { meshes: [assetB.mesh], fill: 0.80 }),
    },
    {
      name: closeA.label === closeB.label ? closeA.label : 'CLOSE-UP',
      camA: closeA.camera,
      camB: closeB.camera,
      overlayA: eyeOverlayA,
      overlayB: eyeOverlayB,
    },
  ];

  const cols = 2, rows = 3;
  const gap = 3;
  const pad = 4;
  const topBarH = size >= 320 ? 34 : 26;
  const colBarH = size >= 320 ? 28 : 22;
  const headerH = topBarH + colBarH;
  const sheetW = pad * 2 + cols * size + (cols - 1) * gap;
  const sheetH = headerH + pad * 2 + rows * size + (rows - 1) * gap;
  const sheet = new Uint8Array(sheetW * sheetH * 4);

  fillRect(sheet, sheetW, sheetH, 0, 0, sheetW, sheetH, 24, 29, 37, 255);
  fillRect(sheet, sheetW, sheetH, 0, topBarH - 1, sheetW, 1, 56, 65, 80, 255);
  fillRect(sheet, sheetW, sheetH, 0, headerH - 1, sheetW, 1, 74, 86, 104, 255);

  const titleScale = size >= 320 ? 2 : 1;
  const headerTitle = sanitizeAscii(options.label || `COMPARISON: ${labelA} vs ${labelB}`, 58);
  drawText(
    sheet, sheetW, sheetH,
    12,
    Math.round((topBarH - 7 * titleScale) * 0.5),
    headerTitle,
    titleScale,
    240, 245, 252, 255
  );

  // Column headers (strictly blind-safe unless --show-stats is requested)
  const colScale = size >= 320 ? 2 : 1;
  const colHeaders = [
    {
      x: pad,
      label: options.showStats
        ? `${labelA} (${formatCompactCount(assetA.mesh.vertexCount)}V)`
        : labelA,
      accent: [90, 168, 245],
    },
    {
      x: pad + size + gap,
      label: options.showStats
        ? `${labelB} (${formatCompactCount(assetB.mesh.vertexCount)}V)`
        : labelB,
      accent: [242, 166, 78],
    },
  ];
  for (const ch of colHeaders) {
    fillRect(sheet, sheetW, sheetH, ch.x, topBarH, size, colBarH - 1, 32, 38, 48, 255);
    fillRect(sheet, sheetW, sheetH, ch.x, topBarH, size, 2, ch.accent[0], ch.accent[1], ch.accent[2], 255);
    const tw = measureTextWidth(ch.label, colScale);
    drawText(
      sheet, sheetW, sheetH,
      ch.x + Math.max(8, Math.round((size - tw) * 0.5)),
      topBarH + Math.round((colBarH - 7 * colScale) * 0.5),
      ch.label,
      colScale,
      244, 247, 252, 255
    );
  }

  const defaultLidHexA = assetA.eyeSocketsWorld?.[0]?.eyelidHex ?? assetA.mod?.EYE_SOCKETS?.[0]?.eyelidHex ?? null;
  const defaultLidHexB = assetB.eyeSocketsWorld?.[0]?.eyelidHex ?? assetB.mod?.EYE_SOCKETS?.[0]?.eyelidHex ?? null;
  const lidRgbA = options.eyelidColor
    ? parseColorRgb01(options.eyelidColor, [0.35, 0.28, 0.24])
    : (defaultLidHexA ? parseColorRgb01(defaultLidHexA, [0.35, 0.28, 0.24]) : [0.35, 0.28, 0.24]);
  const lidRgbB = options.eyelidColor
    ? parseColorRgb01(options.eyelidColor, [0.35, 0.28, 0.24])
    : (defaultLidHexB ? parseColorRgb01(defaultLidHexB, [0.35, 0.28, 0.24]) : [0.35, 0.28, 0.24]);
  const effBlinkA = Number.isFinite(options.blinkA) ? options.blinkA : (Number.isFinite(options.blink) ? options.blink : 0);
  const effBlinkB = Number.isFinite(options.blinkB) ? options.blinkB : (Number.isFinite(options.blink) ? options.blink : 0);

  for (let r = 0; r < rows; r += 1) {
    const spec = rowSpecs[r];
    const dstY = headerH + pad + r * (size + gap);

    const resA = renderer.renderPanel(assetA, shadowA, spec.camA, {
      drawEyeOverlay: Boolean(spec.overlayA),
      eyeBlinkClosed: effBlinkA,
      eyeEyelidColor: lidRgbA,
    });
    blitPanel(sheet, sheetW, pad, dstY, resA.panel, size);
    drawBadge(sheet, sheetW, sheetH, pad + 8, dstY + 8, `${labelA} | ${spec.name}`, 1);

    const xB = pad + size + gap;
    const resB = renderer.renderPanel(assetB, shadowB, spec.camB, {
      drawEyeOverlay: Boolean(spec.overlayB),
      eyeBlinkClosed: effBlinkB,
      eyeEyelidColor: lidRgbB,
    });
    blitPanel(sheet, sheetW, xB, dstY, resB.panel, size);
    drawBadge(sheet, sheetW, sheetH, xB + 8, dstY + 8, `${labelB} | ${spec.name}`, 1);
  }

  const renderMs = performance.now() - tRenderStart;
  const tEncodeStart = performance.now();
  const pngBytes = encodePngRgba(sheetW, sheetH, sheet);
  const encodeMs = performance.now() - tEncodeStart;

  if (options.out) {
    const outAbs = path.resolve(options.out);
    fs.mkdirSync(path.dirname(outAbs), { recursive: true });
    fs.writeFileSync(outAbs, pngBytes);
  }

  return {
    mode: 'compare',
    out: options.out ? path.resolve(options.out) : null,
    width: sheetW,
    height: sheetH,
    bytes: pngBytes.byteLength,
    labelA,
    labelB,
    a: { assetId: assetA.assetId, vertices: assetA.mesh.vertexCount, triangles: assetA.mesh.totalTriCount, buildMs: +assetA.buildMs.toFixed(1) },
    b: { assetId: assetB.assetId, vertices: assetB.mesh.vertexCount, triangles: assetB.mesh.totalTriCount, buildMs: +assetB.buildMs.toFixed(1) },
    sharedFraming: Boolean(sharedBounds),
    ssaa,
    renderMs: +renderMs.toFixed(1),
    encodeMs: +encodeMs.toFixed(1),
    totalMs: +(performance.now() - tStart).toFixed(1),
  };
}

// ============================================================================
// 10. CLI Argument Parser & Entrypoint
// ============================================================================

function parseCliArgs(argv) {
  const args = {
    file: null,
    compareA: null,
    compareB: null,
    out: null,
    label: null,
    labelA: 'A',
    labelB: 'B',
    closeup: 'auto',
    size: 384,
    lod: 0,
    ssaa: null,
    entry: null,
    entryA: null,
    entryB: null,
    rawCloth: false,
    rawClothA: null,
    rawClothB: null,
    blink: null,
    blinkA: null,
    blinkB: null,
    eyelidColor: null,
    eyeOverlay: null,
    qaParity: false,
    liveEyes: false,
    declaredVs: null,
    showStats: false,
    json: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--help' || tok === '-h') args.help = true;
    else if (tok === '--json') args.json = true;
    else if (tok === '--show-stats') args.showStats = true;
    else if (tok === '--eye-overlay') args.eyeOverlay = true;
    else if (tok === '--no-eye-overlay') args.eyeOverlay = false;
    else if (tok === '--qa-parity') args.qaParity = true;
    else if (tok === '--live-eyes') args.liveEyes = true;
    else if (tok === '--declared-vs') args.declaredVs = Number(argv[++i]);
    else if (tok === '--raw-cloth') args.rawCloth = true;
    else if (tok === '--raw-cloth-a') args.rawClothA = true;
    else if (tok === '--raw-cloth-b') args.rawClothB = true;
    else if (tok === '--blink') args.blink = Number(argv[++i]);
    else if (tok === '--blink-a') args.blinkA = Number(argv[++i]);
    else if (tok === '--blink-b') args.blinkB = Number(argv[++i]);
    else if (tok === '--eyelid-color') args.eyelidColor = argv[++i] || null;
    else if (tok === '--file') args.file = argv[++i] || null;
    else if (tok === '--compare-a') args.compareA = argv[++i] || null;
    else if (tok === '--compare-b') args.compareB = argv[++i] || null;
    else if (tok === '--out') args.out = argv[++i] || null;
    else if (tok === '--label') args.label = argv[++i] || null;
    else if (tok === '--label-a') args.labelA = argv[++i] || 'A';
    else if (tok === '--label-b') args.labelB = argv[++i] || 'B';
    else if (tok === '--closeup') args.closeup = String(argv[++i] || 'auto').toLowerCase();
    else if (tok === '--size') args.size = Number(argv[++i] || 384);
    else if (tok === '--lod') args.lod = Number(argv[++i] || 0);
    else if (tok === '--ssaa') args.ssaa = Number(argv[++i] || 2);
    else if (tok === '--entry') args.entry = argv[++i] || null;
    else if (tok === '--entry-a') args.entryA = argv[++i] || null;
    else if (tok === '--entry-b') args.entryB = argv[++i] || null;
    else throw new Error(`Unknown CLI argument: ${tok}`);
  }
  return args;
}

function printUsage() {
  console.log([
    'Offline CPU Voxel PNG Contact-Sheet Renderer (zero browser / zero GPU)',
    '',
    'Single 6-panel contact sheet (3x2: Front 3/4, Back 3/4, Front, Side, Top-Down 3/4, Close-up):',
    '  node scripts/engineering/render-voxel-contact-sheet.mjs --file <path> --out <out.png> [options]',
    '',
    'Side-by-side blind A/B comparison sheet (Front 3/4, Back 3/4, Close-up):',
    '  node scripts/engineering/render-voxel-contact-sheet.mjs --compare-a <fileA> --compare-b <fileB> --out <ab.png> [options]',
    '',
    'Options:',
    '  --label "<title>"         Header title (single mode or compare title)',
    '  --label-a "<title>"       Left column label in compare mode (default: A)',
    '  --label-b "<title>"       Right column label in compare mode (default: B)',
    '  --closeup <mode>          auto | head | eyes | front (default: auto)',
    '  --size <px>               Panel width/height in px, 128..1024 (default: 384)',
    '  --lod <0|1|2>             LOD level to build (default: 0)',
    '  --ssaa <1|2>              Supersampling factor (default: 2 for size <= 512)',
    '  --entry <id>              Entry ID for multi-entry pack modules (--entry-a / --entry-b)',
    '  --eye-overlay             Draw non-occluding corner brackets around eyeSockets in close-up',
    '  --no-eye-overlay          Disable automatic eyeSockets corner brackets',
    '  --qa-parity               Mount live LivingEyeController + render 0.0/0.5/1.0 blink strip + 6 QA parity gates',
    '  --live-eyes               Mount live LivingEyeController into the rendered 3x2 contact sheet',
    '  --declared-vs <m>         Declared pack index.js voxelSizeMeters for metadata sync check',
    '  --show-stats              Show vertex counts in compare column headers',
    '  --json                    Print JSON metrics summary',
  ].join('\n'));
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.help || (!args.file && !args.entry && !args.compareA && !args.compareB && !args.entryA && !args.entryB)) {
    printUsage();
    return;
  }
  if (!args.out) {
    throw new Error('Missing required --out <out.png> path');
  }
  if (!['auto', 'head', 'eyes', 'front'].includes(args.closeup)) {
    throw new Error(`Invalid --closeup mode "${args.closeup}" (expected auto|head|eyes|front)`);
  }

  let report;
  if (args.compareA || args.compareB || args.entryA || args.entryB) {
    if ((!args.compareA && !args.entryA) || (!args.compareB && !args.entryB)) {
      throw new Error('Compare mode requires both side A (--compare-a/--entry-a) and side B (--compare-b/--entry-b)');
    }
    report = await renderCompareSheet({
      compareA: args.compareA,
      compareB: args.compareB,
      out: args.out,
      label: args.label,
      labelA: args.labelA,
      labelB: args.labelB,
      closeup: args.closeup,
      size: args.size,
      lodLevel: args.lod,
      ssaa: args.ssaa,
      entryId: args.entry,
      entryA: args.entryA,
      entryB: args.entryB,
      rawCloth: args.rawCloth,
      rawClothA: args.rawClothA,
      rawClothB: args.rawClothB,
      blink: args.blink,
      blinkA: args.blinkA,
      blinkB: args.blinkB,
      eyelidColor: args.eyelidColor,
      eyeOverlay: args.eyeOverlay,
      showStats: args.showStats,
    });
  } else {
    report = await renderAssetContactSheet({
      file: args.file,
      out: args.out,
      label: args.label,
      closeup: args.closeup,
      size: args.size,
      lodLevel: args.lod,
      ssaa: args.ssaa,
      entryId: args.entry,
      rawCloth: args.rawCloth,
      blink: args.blink,
      eyelidColor: args.eyelidColor,
      eyeOverlay: args.eyeOverlay,
      qaParity: args.qaParity,
      liveEyes: args.liveEyes,
      declaredVs: args.declaredVs,
    });
  }

  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
  } else if (report.mode === 'compare') {
    console.log(
      `[render-voxel-contact-sheet] compare ${report.labelA} vs ${report.labelB} -> ${report.out} (${report.width}x${report.height}, ${(report.bytes / 1024).toFixed(1)} KB, render=${report.renderMs}ms, encode=${report.encodeMs}ms, total=${report.totalMs}ms)`
    );
  } else {
    console.log(
      `[render-voxel-contact-sheet] ${report.assetId} (LOD${report.lodLevel}, ${report.vertices}v/${report.triangles}t) -> ${report.out} (${report.width}x${report.height}, ${(report.bytes / 1024).toFixed(1)} KB, build=${report.buildMs}ms, render=${report.renderMs}ms, encode=${report.encodeMs}ms, total=${report.totalMs}ms)`
    );
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error(`[render-voxel-contact-sheet] ERROR: ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  });
}
