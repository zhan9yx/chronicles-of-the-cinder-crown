#!/usr/bin/env node
/**
 * Permanent Default First-Person POV + Live SeedHud Proof Renderer (WP-V02-D)
 *
 * Renders 1280x720 First-Person POV (eye_height = 1.62m, 72 deg FOV) proofs:
 *  - Real hydrated catalog .glb assets (textured RGBA8 albedo_ao + COLOR_0, single LOD)
 *  - Godot ArrayMesh & MultiMeshInstance3D geometry (stepped terrain, terraces, streets)
 *  - Depth-cleared 3D First-Person Held Viewmodel Rig (Sword, Bucket w/ live water fill,
 *    Water Staff, Fire Staff, Pickaxe, Ration, Lantern, Map)
 *  - Full Live Translucent-Glass Chinese SeedHud Overlay (Top Compass Ribbon, Top-Right
 *    Squircle Minimap + World/FPS Pill, Left Quest Tracker, Bottom-Left Vitals/Buffs/Tag,
 *    Bottom-Center 8-Slot Hotbar + Contextual [E] Prompt, Center 1P Reticle)
 *  - Crisp anti-aliased CJK glyph rendering via system Hiragino Sans GB / STHeiti (Pillow)
 *    with automatic pure-Node ASCII fallback when Python/PIL is absent.
 *
 * Usage:
 *   Dump mode:
 *     node scripts/engineering/render-desktop-fp-proof.mjs \
 *       --dump-json /tmp/scene.json --dump-bin /tmp/meshes.bin \
 *       --hud-json /tmp/hud.json --out-dir /tmp/out
 *   Self-contained real-GLB First-Person demo / self-test mode:
 *     node scripts/engineering/render-desktop-fp-proof.mjs \
 *       --demo --hud-json /tmp/hud.json --out /tmp/fp_proof.png
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { deflateSync, inflateSync } from 'node:zlib';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

const FP_EYE_HEIGHT_M = 1.62;
const FP_FOV_DEG = 72;

// ============================================================================
// 1. Minimal Pure-Node PNG Encoder & Decoder (8-bit RGB/RGBA)
// ============================================================================

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = data.length;
  const out = new Uint8Array(12 + len);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, len, false);
  out[4] = type.charCodeAt(0); out[5] = type.charCodeAt(1);
  out[6] = type.charCodeAt(2); out[7] = type.charCodeAt(3);
  out.set(data, 8);
  dv.setUint32(8 + len, crc32(out.subarray(4, 8 + len)), false);
  return out;
}

function encodePngRgba(width, height, rgba) {
  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, width, false); dv.setUint32(4, height, false);
  ihdr[8] = 8; ihdr[9] = 6;
  const rowBytes = width * 4;
  const raw = new Uint8Array((rowBytes + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const srcOff = y * rowBytes;
    const dstOff = y * (rowBytes + 1);
    raw[dstOff] = 1;
    raw[dstOff + 1] = rgba[srcOff];
    raw[dstOff + 2] = rgba[srcOff + 1];
    raw[dstOff + 3] = rgba[srcOff + 2];
    raw[dstOff + 4] = rgba[srcOff + 3];
    for (let x = 4; x < rowBytes; x += 1) {
      raw[dstOff + 1 + x] = (rgba[srcOff + x] - rgba[srcOff + x - 4]) & 0xff;
    }
  }
  const comp = deflateSync(raw, { level: 5 });
  const c1 = pngChunk('IHDR', ihdr);
  const c2 = pngChunk('IDAT', new Uint8Array(comp.buffer, comp.byteOffset, comp.byteLength));
  const c3 = pngChunk('IEND', new Uint8Array(0));
  const out = new Uint8Array(sig.length + c1.length + c2.length + c3.length);
  let p = 0;
  out.set(sig, p); p += sig.length;
  out.set(c1, p); p += c1.length;
  out.set(c2, p); p += c2.length;
  out.set(c3, p);
  return out;
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  return pb <= pc ? b : c;
}

function decodePngRgba(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let width = 0, height = 0, bitDepth = 8, colorType = 6;
  const idats = [];
  let pos = 8;
  while (pos + 12 <= buf.byteLength) {
    const len = dv.getUint32(pos, false);
    const type = String.fromCharCode(buf[pos + 4], buf[pos + 5], buf[pos + 6], buf[pos + 7]);
    const ds = pos + 8;
    if (type === 'IHDR') {
      width = dv.getUint32(ds, false); height = dv.getUint32(ds + 4, false);
      bitDepth = buf[ds + 8]; colorType = buf[ds + 9];
    } else if (type === 'IDAT') {
      idats.push(buf.subarray(ds, ds + len));
    } else if (type === 'IEND') break;
    pos += 12 + len;
  }
  if (!width || !height || bitDepth !== 8) return null;
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 0 ? 1 : 4;
  let tot = 0; for (const c of idats) tot += c.byteLength;
  const joined = new Uint8Array(tot); let o = 0;
  for (const c of idats) { joined.set(c, o); o += c.byteLength; }
  const inf = inflateSync(joined);
  const stride = width * bpp;
  const raw = new Uint8Array(height * stride);
  for (let y = 0; y < height; y += 1) {
    const f = inf[y * (stride + 1)];
    const sr = y * (stride + 1) + 1, dr = y * stride, pr = (y - 1) * stride;
    for (let x = 0; x < stride; x += 1) {
      const v = inf[sr + x];
      const a = x >= bpp ? raw[dr + x - bpp] : 0;
      const b = y > 0 ? raw[pr + x] : 0;
      const c = (x >= bpp && y > 0) ? raw[pr + x - bpp] : 0;
      let val = v;
      if (f === 1) val = (v + a) & 0xff;
      else if (f === 2) val = (v + b) & 0xff;
      else if (f === 3) val = (v + ((a + b) >> 1)) & 0xff;
      else if (f === 4) val = (v + paethPredictor(a, b, c)) & 0xff;
      raw[dr + x] = val;
    }
  }
  if (bpp === 4) return { width, height, data: raw };
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i += 1) {
    const o4 = i * 4;
    if (bpp === 3) {
      rgba[o4] = raw[i * 3]; rgba[o4 + 1] = raw[i * 3 + 1]; rgba[o4 + 2] = raw[i * 3 + 2]; rgba[o4 + 3] = 255;
    } else {
      const g = raw[i]; rgba[o4] = g; rgba[o4 + 1] = g; rgba[o4 + 2] = g; rgba[o4 + 3] = 255;
    }
  }
  return { width, height, data: rgba };
}

// ============================================================================
// 2. 3D Math & Geometry Builders
// ============================================================================

function mat4Identity() { return new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }

function mat4FromGodot12(arr, off = 0) {
  return new Float64Array([
    arr[off], arr[off + 1], arr[off + 2], 0,
    arr[off + 3], arr[off + 4], arr[off + 5], 0,
    arr[off + 6], arr[off + 7], arr[off + 8], 0,
    arr[off + 9], arr[off + 10], arr[off + 11], 1,
  ]);
}

function mat4Multiply(a, b) {
  const out = new Float64Array(16);
  for (let col = 0; col < 4; col += 1) {
    const b0 = b[col * 4], b1 = b[col * 4 + 1], b2 = b[col * 4 + 2], b3 = b[col * 4 + 3];
    out[col * 4]     = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function mat4Translate(x, y, z) {
  return new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
}

function mat4RotateX(rad) {
  const c = Math.cos(rad), s = Math.sin(rad);
  return new Float64Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
}

function mat4RotateY(rad) {
  const c = Math.cos(rad), s = Math.sin(rad);
  return new Float64Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
}

function mat4RotateZ(rad) {
  const c = Math.cos(rad), s = Math.sin(rad);
  return new Float64Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}

function mat4Scale(sx, sy, sz) {
  return new Float64Array([sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, 0, 0, 0, 1]);
}

function composeTRS(t, q, s) {
  const [px, py, pz] = t, [qx, qy, qz, qw] = q, [sx, sy, sz] = s;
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

function mat3NormalFromMat4(m) {
  const a00 = m[0], a01 = m[4], a02 = m[8];
  const a10 = m[1], a11 = m[5], a12 = m[9];
  const a20 = m[2], a21 = m[6], a22 = m[10];
  const c00 = a11 * a22 - a12 * a21, c01 = a12 * a20 - a10 * a22, c02 = a10 * a21 - a11 * a20;
  const det = a00 * c00 + a01 * c01 + a02 * c02;
  if (Math.abs(det) < 1e-12) return { n: new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1]), det: 1 };
  const inv = 1 / det;
  return {
    n: new Float64Array([
      c00 * inv, c01 * inv, c02 * inv,
      (a02 * a21 - a01 * a22) * inv, (a00 * a22 - a02 * a20) * inv, (a01 * a20 - a00 * a21) * inv,
      (a01 * a12 - a02 * a11) * inv, (a02 * a10 - a00 * a12) * inv, (a00 * a11 - a01 * a10) * inv,
    ]),
    det,
  };
}

function makeLookAtCamera(pos, target, fovDeg = FP_FOV_DEG, near = 0.06, far = 2400) {
  let fx = target[0] - pos[0], fy = target[1] - pos[1], fz = target[2] - pos[2];
  const fl = Math.hypot(fx, fy, fz) || 1;
  fx /= fl; fy /= fl; fz /= fl;
  let rx = -fz, ry = 0, rz = fx;
  const rl = Math.hypot(rx, rz);
  if (rl < 1e-6) { rx = 1; rz = 0; } else { rx /= rl; rz /= rl; }
  const ux = ry * fz - rz * fy, uy = rz * fx - rx * fz, uz = rx * fy - ry * fx;
  const headingDeg = ((Math.atan2(fx, -fz) * 180) / Math.PI + 360) % 360;
  return {
    pos, target, fwd: [fx, fy, fz], right: [rx, ry, rz], up: [ux, uy, uz],
    tanHalfFov: Math.tan((fovDeg * Math.PI) / 360), fovDeg, near, far, headingDeg,
  };
}

function createBoxPart(sx, sy, sz, baseColor, opts = {}) {
  const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
  const faces = [
    { n: [0, 0, 1],  v: [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]] },
    { n: [0, 0, -1], v: [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]] },
    { n: [1, 0, 0],  v: [[hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz]] },
    { n: [-1, 0, 0], v: [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz]] },
    { n: [0, 1, 0],  v: [[-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz]] },
    { n: [0, -1, 0], v: [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz]] },
  ];
  const pos = new Float32Array(24 * 3);
  const nrm = new Float32Array(24 * 3);
  const idx = new Uint32Array(36);
  let vp = 0, ip = 0;
  for (let f = 0; f < 6; f += 1) {
    const baseV = f * 4;
    const { n, v } = faces[f];
    for (let k = 0; k < 4; k += 1) {
      pos[vp] = v[k][0]; pos[vp + 1] = v[k][1]; pos[vp + 2] = v[k][2];
      nrm[vp] = n[0]; nrm[vp + 1] = n[1]; nrm[vp + 2] = n[2];
      vp += 3;
    }
    idx[ip++] = baseV; idx[ip++] = baseV + 1; idx[ip++] = baseV + 2;
    idx[ip++] = baseV; idx[ip++] = baseV + 2; idx[ip++] = baseV + 3;
  }
  return {
    pos, nrm, uv: null, col: null, idx, tex: null,
    baseColor: [baseColor[0], baseColor[1], baseColor[2], baseColor[3] ?? 1.0],
    emission: opts.emission ?? [0, 0, 0],
    isEmissive: Boolean(opts.isEmissive),
    isTranslucent: Boolean(opts.isTranslucent),
    alpha: opts.alpha ?? 1.0,
    hasTexAo: false,
    doubleSided: Boolean(opts.doubleSided),
    godotWinding: false,
  };
}

// ============================================================================
// 3. Binary glTF 2.0 (.glb) Parser & Godot Binary Dump Readers
// ============================================================================

const glbCache = new Map();

function readAccessorArray(gltf, binBuf, accIdx) {
  const acc = gltf.accessors[accIdx];
  const bv = gltf.bufferViews[acc.bufferView];
  const byteOff = (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const compPerElem = acc.type === 'SCALAR' ? 1 : acc.type === 'VEC2' ? 2 : acc.type === 'VEC3' ? 3 : 4;
  const count = acc.count * compPerElem;
  const absOff = binBuf.byteOffset + byteOff;
  if (acc.componentType === 5126) return new Float32Array(binBuf.buffer, absOff, count);
  if (acc.componentType === 5125) return new Uint32Array(binBuf.buffer, absOff, count);
  if (acc.componentType === 5123) return new Uint16Array(binBuf.buffer, absOff, count);
  if (acc.componentType === 5121) return new Uint8Array(binBuf.buffer, absOff, count);
  throw new Error(`Unsupported accessor componentType ${acc.componentType}`);
}

function loadGlbModel(glbPath, preferredLod = 0) {
  const key = `${glbPath}#lod${preferredLod}`;
  if (glbCache.has(key)) return glbCache.get(key);

  const buf = fs.readFileSync(glbPath);
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  const binChunkStart = 20 + jsonLen;
  const binLen = buf.readUInt32LE(binChunkStart);
  const binBuf = buf.subarray(binChunkStart + 8, binChunkStart + 8 + binLen);

  const decodedTexCache = new Map();
  const getDecodedTexture = (texIdx) => {
    if (texIdx == null || !gltf.textures?.[texIdx]) return null;
    if (decodedTexCache.has(texIdx)) return decodedTexCache.get(texIdx);
    const img = gltf.images?.[gltf.textures[texIdx].source];
    if (!img || img.bufferView == null) { decodedTexCache.set(texIdx, null); return null; }
    const bv = gltf.bufferViews[img.bufferView];
    const decoded = decodePngRgba(binBuf.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength));
    decodedTexCache.set(texIdx, decoded);
    return decoded;
  };

  const parts = [];
  const bounds = { minX: Infinity, minY: Infinity, minZ: Infinity, maxX: -Infinity, maxY: -Infinity, maxZ: -Infinity };

  const visitNode = (nodeIdx, parentMat) => {
    const node = gltf.nodes[nodeIdx];
    if (!node) return;
    const localMat = (node.matrix && node.matrix.length === 16)
      ? Float64Array.from(node.matrix)
      : composeTRS(node.translation || [0, 0, 0], node.rotation || [0, 0, 0, 1], node.scale || [1, 1, 1]);
    const worldMat = mat4Multiply(parentMat, localMat);

    if (node.mesh != null && gltf.meshes?.[node.mesh]) {
      for (const prim of (gltf.meshes[node.mesh].primitives || [])) {
        if (prim.attributes?.POSITION == null) continue;
        const pos = readAccessorArray(gltf, binBuf, prim.attributes.POSITION);
        const nrm = prim.attributes.NORMAL != null ? readAccessorArray(gltf, binBuf, prim.attributes.NORMAL) : null;
        const uv = prim.attributes.TEXCOORD_0 != null ? readAccessorArray(gltf, binBuf, prim.attributes.TEXCOORD_0) : null;
        const col = prim.attributes.COLOR_0 != null ? readAccessorArray(gltf, binBuf, prim.attributes.COLOR_0) : null;
        const idx = prim.indices != null ? readAccessorArray(gltf, binBuf, prim.indices) : null;
        const mat = prim.material != null ? gltf.materials?.[prim.material] : null;
        const pbr = mat?.pbrMetallicRoughness || {};
        const baseColor = pbr.baseColorFactor || [1, 1, 1, 1];
        const tex = pbr.baseColorTexture ? getDecodedTexture(pbr.baseColorTexture.index) : null;
        const matName = String(mat?.name || '').toLowerCase();
        const em = Array.isArray(mat?.emissiveFactor) ? mat.emissiveFactor : [0, 0, 0];
        const isEmissive = matName.includes('emissive') || (em[0] + em[1] + em[2] > 0.2);
        const isTranslucent = mat?.alphaMode === 'BLEND' || matName.includes('translucent') || matName.includes('glass');
        const hasTexAo = Boolean(tex && (mat?.extras?.pageTextures?.albedo_ao != null || matName.includes('atlas')));

        for (let i = 0; i < pos.length; i += 3) {
          const lx = pos[i], ly = pos[i + 1], lz = pos[i + 2];
          const wx = worldMat[0] * lx + worldMat[4] * ly + worldMat[8] * lz + worldMat[12];
          const wy = worldMat[1] * lx + worldMat[5] * ly + worldMat[9] * lz + worldMat[13];
          const wz = worldMat[2] * lx + worldMat[6] * ly + worldMat[10] * lz + worldMat[14];
          if (wx < bounds.minX) bounds.minX = wx; if (wx > bounds.maxX) bounds.maxX = wx;
          if (wy < bounds.minY) bounds.minY = wy; if (wy > bounds.maxY) bounds.maxY = wy;
          if (wz < bounds.minZ) bounds.minZ = wz; if (wz > bounds.maxZ) bounds.maxZ = wz;
        }
        parts.push({
          localMat: worldMat, pos, nrm, uv, col, idx, tex, baseColor,
          emission: isEmissive ? [0.4, 0.35, 0.25] : [0, 0, 0],
          isEmissive, isTranslucent, alpha: isTranslucent ? 0.58 : 1.0,
          hasTexAo, doubleSided: Boolean(mat?.doubleSided), godotWinding: false,
        });
      }
    }

    if (Array.isArray(node.children) && node.children.length > 0) {
      const lodChildren = node.children.filter((ci) => /^LOD[012]$/i.test(gltf.nodes[ci]?.name || ''));
      if (lodChildren.length >= 2) {
        const tag = `LOD${preferredLod}`;
        let chosen = lodChildren.find((ci) => (gltf.nodes[ci]?.name || '').toUpperCase() === tag);
        if (chosen == null) chosen = lodChildren.find((ci) => (gltf.nodes[ci]?.name || '').toUpperCase() === 'LOD0') ?? lodChildren[0];
        for (const ci of node.children) {
          if (lodChildren.includes(ci) && ci !== chosen) continue;
          visitNode(ci, worldMat);
        }
      } else {
        for (const ci of node.children) visitNode(ci, worldMat);
      }
    }
  };

  const scene = gltf.scenes?.[gltf.scene || 0] || gltf.scenes?.[0];
  for (const rootIdx of (scene?.nodes || [])) visitNode(rootIdx, mat4Identity());
  const model = { parts, bounds };
  glbCache.set(key, model);
  return model;
}

function sliceF32(binBuf, ref) {
  if (!ref || ref.off < 0 || ref.count <= 0) return null;
  return new Float32Array(binBuf.buffer, binBuf.byteOffset + ref.off, ref.count);
}
function sliceU32(binBuf, ref) {
  if (!ref || ref.off < 0 || ref.count <= 0) return null;
  return new Uint32Array(binBuf.buffer, binBuf.byteOffset + ref.off, ref.count);
}

function hydrateSurfaceFromBin(surf, binBuf, instColor = null) {
  const pos = sliceF32(binBuf, surf.pos);
  if (!pos || pos.length === 0) return null;
  const nrm = sliceF32(binBuf, surf.nrm);
  const col = sliceF32(binBuf, surf.col);
  const idx = sliceU32(binBuf, surf.idx);
  const m = surf.mat || {};
  const bc = m.color || [0.7, 0.7, 0.7, 1.0];
  const baseColor = instColor ? [bc[0] * instColor[0], bc[1] * instColor[1], bc[2] * instColor[2], bc[3] ?? 1] : bc;
  const em = m.emission || [0, 0, 0];
  const hasEm = (em[0] + em[1] + em[2]) > 0.08;
  return {
    pos, nrm, uv: null, col: (m.use_vcol && col) ? col : null, idx, tex: null,
    baseColor, emission: em, isEmissive: hasEm && (em[0] + em[1] + em[2] > 0.8),
    isTranslucent: Boolean(m.translucent), alpha: m.alpha ?? 1.0,
    hasTexAo: false, doubleSided: Boolean(m.double_sided) || !nrm, godotWinding: true,
  };
}

function computeWorldBoundsFromLocal(localB, mat) {
  const xs = [localB.minX, localB.maxX], ys = [localB.minY, localB.maxY], zs = [localB.minZ, localB.maxZ];
  const out = { minX: Infinity, minY: Infinity, minZ: Infinity, maxX: -Infinity, maxY: -Infinity, maxZ: -Infinity };
  for (let ix = 0; ix < 2; ix += 1) for (let iy = 0; iy < 2; iy += 1) for (let iz = 0; iz < 2; iz += 1) {
    const x = xs[ix], y = ys[iy], z = zs[iz];
    const wx = mat[0] * x + mat[4] * y + mat[8] * z + mat[12];
    const wy = mat[1] * x + mat[5] * y + mat[9] * z + mat[13];
    const wz = mat[2] * x + mat[6] * y + mat[10] * z + mat[14];
    if (wx < out.minX) out.minX = wx; if (wx > out.maxX) out.maxX = wx;
    if (wy < out.minY) out.minY = wy; if (wy > out.maxY) out.maxY = wy;
    if (wz < out.minZ) out.minZ = wz; if (wz > out.maxZ) out.maxZ = wz;
  }
  return out;
}

// ============================================================================
// 4. Perspective Software Rasterizer (World + Depth-Cleared 1P Viewmodel Pass)
// ============================================================================

function softTone(v) {
  if (v <= 0) return 0;
  if (v <= 0.88) return v;
  return 0.88 + 0.12 * Math.tanh((v - 0.88) / 0.28);
}

class SceneRasterizer {
  constructor(width, height) {
    this.W = width; this.H = height;
    this.fb = new Uint8Array(width * height * 4);
    this.zBuf = new Float32Array(width * height);
    this.cap = 0;
    this.camX = new Float32Array(0); this.camY = new Float32Array(0); this.camD = new Float32Array(0);
    this.scrX = new Float32Array(0); this.scrY = new Float32Array(0);
    this.litR = new Float32Array(0); this.litG = new Float32Array(0); this.litB = new Float32Array(0);
    this.fogF = new Float32Array(0);
    this.wnX = new Float32Array(0); this.wnY = new Float32Array(0); this.wnZ = new Float32Array(0);
  }

  ensureCap(n) {
    if (n <= this.cap) return;
    const c = Math.max(n, 16384);
    this.cap = c;
    this.camX = new Float32Array(c); this.camY = new Float32Array(c); this.camD = new Float32Array(c);
    this.scrX = new Float32Array(c); this.scrY = new Float32Array(c);
    this.litR = new Float32Array(c); this.litG = new Float32Array(c); this.litB = new Float32Array(c);
    this.fogF = new Float32Array(c);
    this.wnX = new Float32Array(c); this.wnY = new Float32Array(c); this.wnZ = new Float32Array(c);
  }

  clearDepthOnly() {
    this.zBuf.fill(0);
  }

  clearOutdoorSky(camera, sunDir) {
    const { W, H, fb, zBuf } = this;
    zBuf.fill(0);
    const [fx, fy, fz] = camera.fwd;
    const [rx, , rz] = camera.right;
    const [ux, uy, uz] = camera.up;
    const tanH = camera.tanHalfFov;
    const aspect = W / H;
    const [sx, sy, sz] = sunDir;

    for (let y = 0; y < H; y += 1) {
      const ndcY = (1 - 2 * (y + 0.5) / H) * tanH;
      const rowOff = y * W * 4;
      for (let x = 0; x < W; x += 1) {
        const ndcX = (2 * (x + 0.5) / W - 1) * tanH * aspect;
        let dx = fx + rx * ndcX + ux * ndcY;
        let dy = fy + uy * ndcY;
        let dz = fz + rz * ndcX + uz * ndcY;
        const dl = Math.hypot(dx, dy, dz) || 1;
        dx /= dl; dy /= dl; dz /= dl;

        let r, g, b;
        if (dy >= 0) {
          const t = Math.pow(Math.min(1, dy), 0.50);
          r = 0.76 + (0.20 - 0.76) * t;
          g = 0.83 + (0.44 - 0.83) * t;
          b = 0.90 + (0.78 - 0.90) * t;
          const sunDot = Math.max(0, dx * sx + dy * sy + dz * sz);
          const sunHalo = Math.pow(sunDot, 9) * 0.24 + Math.pow(sunDot, 92) * 0.62;
          r += sunHalo; g += sunHalo * 0.92; b += sunHalo * 0.72;
        } else {
          const t = Math.min(1, Math.pow(-dy * 3.0, 0.65));
          r = 0.66 + (0.16 - 0.66) * t;
          g = 0.75 + (0.28 - 0.75) * t;
          b = 0.84 + (0.40 - 0.84) * t;
        }
        const o4 = rowOff + x * 4;
        fb[o4] = Math.min(255, Math.max(0, (softTone(r) * 255) | 0));
        fb[o4 + 1] = Math.min(255, Math.max(0, (softTone(g) * 255) | 0));
        fb[o4 + 2] = Math.min(255, Math.max(0, (softTone(b) * 255) | 0));
        fb[o4 + 3] = 255;
      }
    }
  }

  isBoxInFrustum(b, camera) {
    if (!b || !Number.isFinite(b.minX)) return true;
    const [px, py, pz] = camera.pos, [fx, fy, fz] = camera.fwd;
    const [rx, ry, rz] = camera.right, [ux, uy, uz] = camera.up;
    const tanH = camera.tanHalfFov, tanW = tanH * (this.W / this.H);
    const cx = (b.minX + b.maxX) * 0.5 - px, cy = (b.minY + b.maxY) * 0.5 - py, cz = (b.minZ + b.maxZ) * 0.5 - pz;
    const rad = Math.hypot((b.maxX - b.minX) * 0.5, (b.maxY - b.minY) * 0.5, (b.maxZ - b.minZ) * 0.5);
    const cd = cx * fx + cy * fy + cz * fz;
    if (cd + rad < camera.near || cd - rad > camera.far) return false;
    const cr = Math.abs(cx * rx + cy * ry + cz * rz);
    const cu = Math.abs(cx * ux + cy * uy + cz * uz);
    const maxD = Math.max(camera.near, cd + rad);
    if (cr - rad > maxD * tanW * 1.18) return false;
    if (cu - rad > maxD * tanH * 1.18) return false;
    return true;
  }

  drawPart(part, worldMat, camera, lighting) {
    const { pos, nrm, uv, col, idx, tex, baseColor, emission, isEmissive, isTranslucent, alpha, hasTexAo, doubleSided, godotWinding } = part;
    const vCount = (pos.length / 3) | 0;
    if (vCount === 0) return 0;
    this.ensureCap(vCount);

    const { camX, camY, camD, scrX, scrY, litR, litG, litB, fogF, wnX, wnY, wnZ, W, H } = this;
    const [px, py, pz] = camera.pos, [fx, fy, fz] = camera.fwd;
    const [rx, ry, rz] = camera.right, [ux, uy, uz] = camera.up;
    const near = camera.near, far = camera.far;
    const halfW = W * 0.5, halfH = H * 0.5, projScale = halfH / camera.tanHalfFov;

    const { n: nMat, det } = mat3NormalFromMat4(worldMat);
    const mirrorFlip = (det < 0) !== Boolean(godotWinding);
    const [sx, sy, sz] = lighting.sunDir, [flx, fly, flz] = lighting.fillDir;
    const fogDensity = lighting.fogDensity, fogStart = lighting.fogStart;
    const [fogR, fogG, fogB] = lighting.fogColor;

    const m0 = worldMat[0], m1 = worldMat[1], m2 = worldMat[2];
    const m4 = worldMat[4], m5 = worldMat[5], m6 = worldMat[6];
    const m8 = worldMat[8], m9 = worldMat[9], m10 = worldMat[10];
    const m12 = worldMat[12], m13 = worldMat[13], m14 = worldMat[14];
    const n0 = nMat[0], n1 = nMat[1], n2 = nMat[2];
    const n3 = nMat[3], n4 = nMat[4], n5 = nMat[5];
    const n6 = nMat[6], n7 = nMat[7], n8 = nMat[8];

    const br = baseColor[0], bg = baseColor[1], bb = baseColor[2];
    const emR = emission?.[0] ?? 0, emG = emission?.[1] ?? 0, emB = emission?.[2] ?? 0;
    const useTex = Boolean(tex && uv);
    const hasCol = Boolean(col && !useTex);

    let anyInFront = false;
    for (let i = 0; i < vCount; i += 1) {
      const i3 = i * 3;
      const lx = pos[i3], ly = pos[i3 + 1], lz = pos[i3 + 2];
      const wx = m0 * lx + m4 * ly + m8 * lz + m12;
      const wy = m1 * lx + m5 * ly + m9 * lz + m13;
      const wz = m2 * lx + m6 * ly + m10 * lz + m14;

      const dx = wx - px, dy = wy - py, dz = wz - pz;
      const cx = dx * rx + dy * ry + dz * rz;
      const cy = dx * ux + dy * uy + dz * uz;
      const cd = dx * fx + dy * fy + dz * fz;
      camX[i] = cx; camY[i] = cy; camD[i] = cd;
      if (cd >= near) {
        if (cd <= far) anyInFront = true;
        const invD = projScale / cd;
        scrX[i] = halfW + cx * invD;
        scrY[i] = halfH - cy * invD;
      }

      let nx = 0, ny = 1, nz = 0;
      if (nrm) {
        const rnx = nrm[i3], rny = nrm[i3 + 1], rnz = nrm[i3 + 2];
        nx = n0 * rnx + n3 * rny + n6 * rnz;
        ny = n1 * rnx + n4 * rny + n7 * rnz;
        nz = n2 * rnx + n5 * rny + n8 * rnz;
        const nl = Math.hypot(nx, ny, nz);
        if (nl > 1e-6) { nx /= nl; ny /= nl; nz /= nl; }
      }
      wnX[i] = nx; wnY[i] = ny; wnZ[i] = nz;

      let lr, lg, lb;
      if (isEmissive) {
        lr = 1.18; lg = 1.16; lb = 1.12;
      } else {
        const nds = nx * sx + ny * sy + nz * sz;
        const diffSun = nds > 0 ? nds : 0;
        const ndf = nx * flx + ny * fly + nz * flz;
        const diffFill = ndf > 0 ? ndf : 0;
        const hemi = 0.5 + 0.5 * ny;
        const ambR = 0.30 + 0.16 * hemi;
        const ambG = 0.34 + 0.18 * hemi;
        const ambB = 0.42 + 0.20 * hemi;
        lr = ambR + diffSun * 0.86 + diffFill * 0.14;
        lg = ambG + diffSun * 0.80 + diffFill * 0.15;
        lb = ambB + diffSun * 0.69 + diffFill * 0.18;
      }

      if (useTex) {
        litR[i] = lr * br; litG[i] = lg * bg; litB[i] = lb * bb;
      } else {
        const cr = hasCol ? col[i3] * br : br;
        const cg = hasCol ? col[i3 + 1] * bg : bg;
        const cb = hasCol ? col[i3 + 2] * bb : bb;
        litR[i] = cr * lr + emR * 0.55;
        litG[i] = cg * lg + emG * 0.55;
        litB[i] = cb * lb + emB * 0.55;
      }

      if (fogDensity > 0 && cd > fogStart) {
        const dist = cd - fogStart;
        const hAtten = Math.exp(-Math.max(0, wy - 15) * 0.0040);
        fogF[i] = 1 - Math.exp(-dist * fogDensity * (0.42 + 0.58 * hAtten));
      } else {
        fogF[i] = 0;
      }
    }

    if (!anyInFront) return 0;

    const totalIdx = idx ? idx.length : vCount;
    const alphaByte = isTranslucent ? Math.max(40, Math.min(240, Math.round((alpha ?? 0.65) * 255))) : 255;
    let drawn = 0;

    for (let t = 0; t + 2 < totalIdx; t += 3) {
      const v0 = idx ? idx[t] : t;
      let v1 = idx ? idx[t + 1] : t + 1;
      let v2 = idx ? idx[t + 2] : t + 2;
      if (mirrorFlip) { const tmp = v1; v1 = v2; v2 = tmp; }

      const d0 = camD[v0], d1 = camD[v1], d2 = camD[v2];
      if (d0 < near && d1 < near && d2 < near) continue;
      if (d0 > far && d1 > far && d2 > far) continue;

      let forceDouble = doubleSided;
      if (godotWinding && nrm && !forceDouble) {
        const ax = camX[v1] - camX[v0], ay = camY[v1] - camY[v0], az = camD[v1] - camD[v0];
        const bx = camX[v2] - camX[v0], by = camY[v2] - camY[v0], bz = camD[v2] - camD[v0];
        const avgNx = wnX[v0] + wnX[v1] + wnX[v2];
        const avgNy = wnY[v0] + wnY[v1] + wnY[v2];
        const avgNz = wnZ[v0] + wnZ[v1] + wnZ[v2];
        const cnx = avgNx * rx + avgNy * ry + avgNz * rz;
        const cny = avgNx * ux + avgNy * uy + avgNz * uz;
        const cnz = avgNx * fx + avgNy * fy + avgNz * fz;
        const gx = -(ay * bz - az * by);
        const gy = -(az * bx - ax * bz);
        const gz = (ax * by - ay * bx);
        if (gx * cnx + gy * cny + gz * (-cnz) < 0) {
          const tmp = v1; v1 = v2; v2 = tmp;
        }
      }

      if (d0 >= near && d1 >= near && d2 >= near) {
        const x0 = scrX[v0], y0 = scrY[v0], x1 = scrX[v1], y1 = scrY[v1], x2 = scrX[v2], y2 = scrY[v2];
        if ((x0 < 0 && x1 < 0 && x2 < 0) || (x0 >= W && x1 >= W && x2 >= W)) continue;
        if ((y0 < 0 && y1 < 0 && y2 < 0) || (y0 >= H && y1 >= H && y2 >= H)) continue;
        if (useTex) {
          this.rasterTriTex(
            x0, y0, 1 / d0, uv[v0 * 2], uv[v0 * 2 + 1], litR[v0], litG[v0], litB[v0], fogF[v0],
            x1, y1, 1 / d1, uv[v1 * 2], uv[v1 * 2 + 1], litR[v1], litG[v1], litB[v1], fogF[v1],
            x2, y2, 1 / d2, uv[v2 * 2], uv[v2 * 2 + 1], litR[v2], litG[v2], litB[v2], fogF[v2],
            tex, hasTexAo, alphaByte, forceDouble, fogR, fogG, fogB
          );
        } else {
          this.rasterTriColor(
            x0, y0, 1 / d0, litR[v0], litG[v0], litB[v0], fogF[v0],
            x1, y1, 1 / d1, litR[v1], litG[v1], litB[v1], fogF[v1],
            x2, y2, 1 / d2, litR[v2], litG[v2], litB[v2], fogF[v2],
            alphaByte, forceDouble, fogR, fogG, fogB
          );
        }
        drawn += 1;
      } else {
        this.clipAndRasterNear(v0, v1, v2, camera, uv, tex, hasTexAo, useTex, alphaByte, forceDouble, fogR, fogG, fogB);
        drawn += 1;
      }
    }
    return drawn;
  }

  clipAndRasterNear(v0, v1, v2, camera, uv, tex, hasTexAo, useTex, alphaByte, doubleSided, fogR, fogG, fogB) {
    const { camX, camY, camD, litR, litG, litB, fogF, W, H } = this;
    const near = camera.near;
    const mk = (v) => [camX[v], camY[v], camD[v], litR[v], litG[v], litB[v], fogF[v], useTex ? uv[v * 2] : 0, useTex ? uv[v * 2 + 1] : 0];
    const poly = [mk(v0), mk(v1), mk(v2)];
    const out = [];
    for (let i = 0; i < 3; i += 1) {
      const a = poly[i], b = poly[(i + 1) % 3];
      const aIn = a[2] >= near, bIn = b[2] >= near;
      if (aIn) out.push(a);
      if (aIn !== bIn) {
        const t = (near - a[2]) / (b[2] - a[2]);
        out.push([
          a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, near,
          a[3] + (b[3] - a[3]) * t, a[4] + (b[4] - a[4]) * t, a[5] + (b[5] - a[5]) * t,
          a[6] + (b[6] - a[6]) * t, a[7] + (b[7] - a[7]) * t, a[8] + (b[8] - a[8]) * t,
        ]);
      }
    }
    if (out.length < 3) return;
    const halfW = W * 0.5, halfH = H * 0.5, ps = halfH / camera.tanHalfFov;
    const proj = out.map((p) => { const iz = 1 / p[2]; return [halfW + p[0] * iz * ps, halfH - p[1] * iz * ps, iz, p[3], p[4], p[5], p[6], p[7], p[8]]; });
    for (let i = 1; i + 1 < proj.length; i += 1) {
      const a = proj[0], b = proj[i], c = proj[i + 1];
      if (useTex) {
        this.rasterTriTex(a[0], a[1], a[2], a[7], a[8], a[3], a[4], a[5], a[6], b[0], b[1], b[2], b[7], b[8], b[3], b[4], b[5], b[6], c[0], c[1], c[2], c[7], c[8], c[3], c[4], c[5], c[6], tex, hasTexAo, alphaByte, doubleSided, fogR, fogG, fogB);
      } else {
        this.rasterTriColor(a[0], a[1], a[2], a[3], a[4], a[5], a[6], b[0], b[1], b[2], b[3], b[4], b[5], b[6], c[0], c[1], c[2], c[3], c[4], c[5], c[6], alphaByte, doubleSided, fogR, fogG, fogB);
      }
    }
  }

  rasterTriColor(x0, y0, iz0, r0, g0, b0, f0, x1, y1, iz1, r1, g1, b1, f1, x2, y2, iz2, r2, g2, b2, f2, alphaByte, doubleSided, fogR, fogG, fogB) {
    let posArea = (y1 - y0) * (x2 - x0) - (x1 - x0) * (y2 - y0);
    if (posArea < 0) {
      if (!doubleSided) return;
      let t;
      t = x1; x1 = x2; x2 = t; t = y1; y1 = y2; y2 = t; t = iz1; iz1 = iz2; iz2 = t;
      t = r1; r1 = r2; r2 = t; t = g1; g1 = g2; g2 = t; t = b1; b1 = b2; b2 = t; t = f1; f1 = f2; f2 = t;
      posArea = -posArea;
    }
    if (posArea <= 1e-6) return;
    const { W, H, fb, zBuf } = this;
    const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2))), maxX = Math.min(W - 1, Math.floor(Math.max(x0, x1, x2)));
    if (minX > maxX) return;
    const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2))), maxY = Math.min(H - 1, Math.floor(Math.max(y0, y1, y2)));
    if (minY > maxY) return;
    const invArea = 1 / posArea;
    const a01 = y2 - y1, b01 = x1 - x2, a12 = y0 - y2, b12 = x2 - x0, a20 = y1 - y0, b20 = x0 - x1;
    const startPx = minX + 0.5, startPy = minY + 0.5;
    let w0Row = a01 * (startPx - x1) + b01 * (startPy - y1);
    let w1Row = a12 * (startPx - x2) + b12 * (startPy - y2);
    let w2Row = a20 * (startPx - x0) + b20 * (startPy - y0);
    const tol = -posArea * 1.5e-4;
    for (let py = minY; py <= maxY; py += 1) {
      let w0 = w0Row, w1 = w1Row, w2 = w2Row, pix = py * W + minX;
      for (let px = minX; px <= maxX; px += 1, pix += 1) {
        if (w0 >= tol && w1 >= tol && w2 >= tol) {
          const k0 = w0 * invArea, k1 = w1 * invArea, k2 = w2 * invArea;
          const iz = k0 * iz0 + k1 * iz1 + k2 * iz2;
          if (iz > zBuf[pix]) {
            if (alphaByte >= 255) zBuf[pix] = iz;
            let cr = k0 * r0 + k1 * r1 + k2 * r2, cg = k0 * g0 + k1 * g1 + k2 * g2, cb = k0 * b0 + k1 * b1 + k2 * b2;
            const ff = k0 * f0 + k1 * f1 + k2 * f2;
            if (ff > 0.001) { const invF = 1 - ff; cr = cr * invF + fogR * ff; cg = cg * invF + fogG * ff; cb = cb * invF + fogB * ff; }
            const sr = softTone(cr) * 255, sg = softTone(cg) * 255, sb = softTone(cb) * 255;
            const o4 = pix * 4;
            if (alphaByte >= 255) { fb[o4] = sr | 0; fb[o4 + 1] = sg | 0; fb[o4 + 2] = sb | 0; fb[o4 + 3] = 255; }
            else {
              const invA = 255 - alphaByte;
              fb[o4] = (sr * alphaByte + fb[o4] * invA + 127) >> 8;
              fb[o4 + 1] = (sg * alphaByte + fb[o4 + 1] * invA + 127) >> 8;
              fb[o4 + 2] = (sb * alphaByte + fb[o4 + 2] * invA + 127) >> 8;
              fb[o4 + 3] = 255;
            }
          }
        }
        w0 += a01; w1 += a12; w2 += a20;
      }
      w0Row += b01; w1Row += b12; w2Row += b20;
    }
  }

  rasterTriTex(x0, y0, iz0, u0, v0, lr0, lg0, lb0, f0, x1, y1, iz1, u1, v1, lr1, lg1, lb1, f1, x2, y2, iz2, u2, v2, lr2, lg2, lb2, f2, tex, hasTexAo, alphaByte, doubleSided, fogR, fogG, fogB) {
    let posArea = (y1 - y0) * (x2 - x0) - (x1 - x0) * (y2 - y0);
    if (posArea < 0) {
      if (!doubleSided) return;
      let t;
      t = x1; x1 = x2; x2 = t; t = y1; y1 = y2; y2 = t; t = iz1; iz1 = iz2; iz2 = t;
      t = u1; u1 = u2; u2 = t; t = v1; v1 = v2; v2 = t;
      t = lr1; lr1 = lr2; lr2 = t; t = lg1; lg1 = lg2; lg2 = t; t = lb1; lb1 = lb2; lb2 = t; t = f1; f1 = f2; f2 = t;
      posArea = -posArea;
    }
    if (posArea <= 1e-6) return;
    const { W, H, fb, zBuf } = this;
    const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2))), maxX = Math.min(W - 1, Math.floor(Math.max(x0, x1, x2)));
    if (minX > maxX) return;
    const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2))), maxY = Math.min(H - 1, Math.floor(Math.max(y0, y1, y2)));
    if (minY > maxY) return;
    const invArea = 1 / posArea;
    const a01 = y2 - y1, b01 = x1 - x2, a12 = y0 - y2, b12 = x2 - x0, a20 = y1 - y0, b20 = x0 - x1;
    const startPx = minX + 0.5, startPy = minY + 0.5;
    let w0Row = a01 * (startPx - x1) + b01 * (startPy - y1);
    let w1Row = a12 * (startPx - x2) + b12 * (startPy - y2);
    let w2Row = a20 * (startPx - x0) + b20 * (startPy - y0);
    const tol = -posArea * 1.5e-4;
    const uz0 = u0 * iz0, vz0 = v0 * iz0, uz1 = u1 * iz1, vz1 = v1 * iz1, uz2 = u2 * iz2, vz2 = v2 * iz2;
    const tw = tex.width, th = tex.height, td = tex.data, twM1 = tw - 1, thM1 = th - 1, inv255 = 1 / 255;
    for (let py = minY; py <= maxY; py += 1) {
      let w0 = w0Row, w1 = w1Row, w2 = w2Row, pix = py * W + minX;
      for (let px = minX; px <= maxX; px += 1, pix += 1) {
        if (w0 >= tol && w1 >= tol && w2 >= tol) {
          const k0 = w0 * invArea, k1 = w1 * invArea, k2 = w2 * invArea;
          const iz = k0 * iz0 + k1 * iz1 + k2 * iz2;
          if (iz > zBuf[pix]) {
            const z = 1 / iz;
            let tx = (((k0 * uz0 + k1 * uz1 + k2 * uz2) * z) * tw) | 0;
            let ty = (((k0 * vz0 + k1 * vz1 + k2 * vz2) * z) * th) | 0;
            if (tx < 0) tx = 0; else if (tx > twM1) tx = twM1;
            if (ty < 0) ty = 0; else if (ty > thM1) ty = thM1;
            const ti = (ty * tw + tx) * 4;
            let tr = td[ti] * inv255, tg = td[ti + 1] * inv255, tb = td[ti + 2] * inv255;
            if (hasTexAo) { const ao = 0.28 + 0.72 * (td[ti + 3] * inv255); tr *= ao; tg *= ao; tb *= ao; }
            if (alphaByte >= 255) zBuf[pix] = iz;
            let cr = tr * (k0 * lr0 + k1 * lr1 + k2 * lr2);
            let cg = tg * (k0 * lg0 + k1 * lg1 + k2 * lg2);
            let cb = tb * (k0 * lb0 + k1 * lb1 + k2 * lb2);
            const ff = k0 * f0 + k1 * f1 + k2 * f2;
            if (ff > 0.001) { const invF = 1 - ff; cr = cr * invF + fogR * ff; cg = cg * invF + fogG * ff; cb = cb * invF + fogB * ff; }
            const sr = softTone(cr) * 255, sg = softTone(cg) * 255, sb = softTone(cb) * 255;
            const o4 = pix * 4;
            if (alphaByte >= 255) { fb[o4] = sr | 0; fb[o4 + 1] = sg | 0; fb[o4 + 2] = sb | 0; fb[o4 + 3] = 255; }
            else {
              const invA = 255 - alphaByte;
              fb[o4] = (sr * alphaByte + fb[o4] * invA + 127) >> 8;
              fb[o4 + 1] = (sg * alphaByte + fb[o4 + 1] * invA + 127) >> 8;
              fb[o4 + 2] = (sb * alphaByte + fb[o4 + 2] * invA + 127) >> 8;
              fb[o4 + 3] = 255;
            }
          }
        }
        w0 += a01; w1 += a12; w2 += a20;
      }
      w0Row += b01; w1Row += b12; w2Row += b20;
    }
  }
}

// ============================================================================
// 5. First-Person 3D Held Viewmodel Foreground Pass
// ============================================================================

function cameraToWorldMat4(camera) {
  const [rx, ry, rz] = camera.right;
  const [ux, uy, uz] = camera.up;
  const [fx, fy, fz] = camera.fwd;
  const [px, py, pz] = camera.pos;
  return new Float64Array([
    rx, ry, rz, 0,
    ux, uy, uz, 0,
    -fx, -fy, -fz, 0,
    px, py, pz, 1,
  ]);
}

function drawFirstPersonViewmodel(raster, camera, lighting, hudSnap) {
  const activeSlot = Number(hudSnap?.hotbar?.active_slot ?? 1);
  const bucketLiters = Number(hudSnap?.hotbar?.bucket_liters ?? 0);
  const bucketMax = Math.max(1, Number(hudSnap?.hotbar?.bucket_max_liters ?? 28));
  const fillRatio = Math.max(0, Math.min(1, bucketLiters / bucketMax));

  raster.clearDepthOnly();
  const vmLighting = { ...lighting, fogDensity: 0, fogStart: 9999 };
  const camWorld = cameraToWorldMat4(camera);

  const pieces = [];
  const addBox = (pos, size, color, rotDeg = [0, 0, 0], opts = {}) => {
    let m = mat4Translate(pos[0], pos[1], pos[2]);
    if (rotDeg[1]) m = mat4Multiply(m, mat4RotateY((rotDeg[1] * Math.PI) / 180));
    if (rotDeg[0]) m = mat4Multiply(m, mat4RotateX((rotDeg[0] * Math.PI) / 180));
    if (rotDeg[2]) m = mat4Multiply(m, mat4RotateZ((rotDeg[2] * Math.PI) / 180));
    pieces.push({ part: createBoxPart(size[0], size[1], size[2], color, opts), localMat: m });
  };

  // Lower-right gloved forearm + hand anchoring held item gracefully at edge
  addBox([0.48, -0.44, -0.54], [0.10, 0.22, 0.10], [0.22, 0.31, 0.46], [-24, -18, 12]);
  addBox([0.43, -0.34, -0.60], [0.095, 0.08, 0.095], [0.34, 0.21, 0.13], [-16, -20, 14]);

  let rigBase = mat4Translate(0.42, -0.30, -0.68);

  if (activeSlot === 2) {
    // Oak Bucket with 2 iron hoops, bail handle, and visible azure water surface!
    rigBase = mat4Multiply(mat4Translate(0.37, -0.27, -0.74), mat4RotateX(0.46));
    rigBase = mat4Multiply(rigBase, mat4RotateY(-0.34));
    const oak = [0.50, 0.32, 0.17];
    const oakDark = [0.41, 0.26, 0.14];
    const iron = [0.22, 0.24, 0.28];
    addBox([0, -0.095, 0], [0.18, 0.022, 0.18], oakDark);
    addBox([0, 0, -0.092], [0.20, 0.20, 0.022], oak);
    addBox([0, 0, 0.092], [0.20, 0.20, 0.022], oak);
    addBox([-0.092, 0, 0], [0.022, 0.20, 0.18], oakDark);
    addBox([0.092, 0, 0], [0.022, 0.20, 0.18], oakDark);
    addBox([0, -0.052, 0], [0.214, 0.022, 0.214], iron);
    addBox([0, 0.056, 0], [0.218, 0.022, 0.218], iron);
    addBox([0, 0.132, 0], [0.22, 0.016, 0.016], iron);
    if (fillRatio > 0.02) {
      const wy = -0.065 + fillRatio * 0.138;
      addBox([0, wy, 0], [0.165, 0.028, 0.165], [0.20, 0.72, 0.98], [0, 0, 0], {
        isEmissive: false, isTranslucent: false, emission: [0.16, 0.48, 0.74],
      });
    }
  } else if (activeSlot === 3 || activeSlot === 4) {
    // Water Staff (3) or Fire Staff (4)
    const isWater = activeSlot === 3;
    rigBase = mat4Multiply(mat4Translate(0.41, -0.32, -0.70), mat4RotateX(-0.22));
    rigBase = mat4Multiply(rigBase, mat4RotateZ(0.14));
    const crystalCol = isWater ? [0.24, 0.86, 1.0] : [1.0, 0.46, 0.14];
    addBox([0, 0.12, 0], [0.032, 0.62, 0.032], isWater ? [0.36, 0.25, 0.17] : [0.24, 0.18, 0.16]);
    addBox([0, 0.42, 0], [0.060, 0.050, 0.060], [0.86, 0.68, 0.28]);
    addBox([-0.034, 0.48, 0], [0.014, 0.09, 0.014], [0.86, 0.68, 0.28]);
    addBox([0.034, 0.48, 0], [0.014, 0.09, 0.014], [0.86, 0.68, 0.28]);
    addBox([0, 0.51, 0], [0.068, 0.092, 0.068], crystalCol, [14, 42, 12], { isEmissive: true, emission: crystalCol });
  } else if (activeSlot === 5) {
    // Iron Pickaxe
    rigBase = mat4Multiply(mat4Translate(0.42, -0.32, -0.70), mat4RotateX(-0.24));
    rigBase = mat4Multiply(rigBase, mat4RotateY(-0.36));
    addBox([0, 0.14, 0], [0.030, 0.54, 0.030], [0.46, 0.29, 0.15]);
    addBox([0, 0.40, 0], [0.060, 0.060, 0.054], [0.32, 0.36, 0.42]);
    addBox([0, 0.38, -0.11], [0.032, 0.040, 0.22], [0.64, 0.70, 0.78], [16, 0, 0]);
    addBox([0, 0.39, 0.08], [0.036, 0.044, 0.13], [0.54, 0.60, 0.68], [-12, 0, 0]);
  } else if (activeSlot === 7) {
    // Ember Lantern
    rigBase = mat4Translate(0.39, -0.28, -0.64);
    addBox([0, -0.08, 0], [0.11, 0.024, 0.11], [0.22, 0.24, 0.28]);
    addBox([0, 0.08, 0], [0.12, 0.030, 0.12], [0.22, 0.24, 0.28]);
    addBox([0, 0.0, 0], [0.080, 0.135, 0.080], [1.0, 0.80, 0.34], [0, 22, 0], { isEmissive: true, emission: [1.0, 0.68, 0.22] });
  } else {
    // Default Slot 1: Dawn Giltridge Broadsword angled crisply along lower-right edge
    rigBase = mat4Multiply(mat4Translate(0.43, -0.33, -0.70), mat4RotateY(-0.34));
    rigBase = mat4Multiply(rigBase, mat4RotateX(-0.30));
    rigBase = mat4Multiply(rigBase, mat4RotateZ(0.22));
    addBox([0, -0.07, 0], [0.028, 0.14, 0.028], [0.28, 0.17, 0.10]);
    addBox([0, -0.15, 0], [0.042, 0.036, 0.042], [0.90, 0.72, 0.30]);
    addBox([0, 0.015, 0], [0.17, 0.024, 0.040], [0.92, 0.74, 0.32]);
    addBox([0, 0.28, 0], [0.046, 0.50, 0.014], [0.84, 0.88, 0.94]);
    addBox([0, 0.24, 0], [0.012, 0.36, 0.018], [1.0, 0.68, 0.24], [0, 0, 0], { isEmissive: true, emission: [1.0, 0.58, 0.18] });
    addBox([0, 0.56, 0], [0.028, 0.08, 0.012], [0.90, 0.93, 0.98]);
  }

  let tris = 0;
  // First 2 pieces (forearm + glove) are in direct camera space; rest are under rigBase
  for (let i = 0; i < pieces.length; i += 1) {
    const item = pieces[i];
    const mLocal = i < 2 ? item.localMat : mat4Multiply(rigBase, item.localMat);
    const mWorld = mat4Multiply(camWorld, mLocal);
    tris += raster.drawPart(item.part, mWorld, camera, vmLighting);
  }
  return tris;
}

// ============================================================================
// 6. 2D Translucent-Glass HUD Drawing Primitives + Crisp CJK Text Pass
// ============================================================================

function clampByte(v) { return v < 0 ? 0 : v > 255 ? 255 : (v | 0); }

function blendPixel(fb, W, H, x, y, r, g, b, a) {
  if (x < 0 || x >= W || y < 0 || y >= H || a <= 0) return;
  const o = (y * W + x) * 4;
  if (a >= 255) {
    fb[o] = r; fb[o + 1] = g; fb[o + 2] = b; fb[o + 3] = 255;
    return;
  }
  const inv = 255 - a;
  fb[o] = (r * a + fb[o] * inv + 127) >> 8;
  fb[o + 1] = (g * a + fb[o + 1] * inv + 127) >> 8;
  fb[o + 2] = (b * a + fb[o + 2] * inv + 127) >> 8;
  fb[o + 3] = 255;
}

function sdRoundedRect(px, py, cx, cy, hx, hy, r) {
  const qx = Math.abs(px - cx) - hx + r;
  const qy = Math.abs(py - cy) - hy + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function drawRoundedRect(fb, W, H, x, y, w, h, radius, fillRgba, borderRgba = null, borderWidth = 1) {
  const r = Math.min(radius, w * 0.5, h * 0.5);
  const cx = x + w * 0.5, cy = y + h * 0.5;
  const hx = w * 0.5, hy = h * 0.5;
  const x0 = Math.max(0, Math.floor(x - 1)), y0 = Math.max(0, Math.floor(y - 1));
  const x1 = Math.min(W - 1, Math.ceil(x + w + 1)), y1 = Math.min(H - 1, Math.ceil(y + h + 1));

  for (let py = y0; py <= y1; py += 1) {
    for (let px = x0; px <= x1; px += 1) {
      const d = sdRoundedRect(px + 0.5, py + 0.5, cx, cy, hx, hy, r);
      if (d > 0.75) continue;
      const cov = d < -0.5 ? 1.0 : Math.max(0, Math.min(1, 0.5 - d));
      if (fillRgba && fillRgba[3] > 0) {
        blendPixel(fb, W, H, px, py, fillRgba[0], fillRgba[1], fillRgba[2], Math.round(fillRgba[3] * cov));
      }
      if (borderRgba && borderRgba[3] > 0 && d >= -(borderWidth + 0.5) && d <= 0.6) {
        const bCov = d > -borderWidth ? cov : Math.max(0, Math.min(1, d + borderWidth + 0.5));
        blendPixel(fb, W, H, px, py, borderRgba[0], borderRgba[1], borderRgba[2], Math.round(borderRgba[3] * bCov));
      }
    }
  }
}

function drawFrostedGlassCard(fb, W, H, x, y, w, h, radius, opts = {}) {
  const tint = opts.tint ?? [12, 18, 28, 178];
  const border = opts.border ?? [208, 176, 108, 152];
  const blurRad = opts.blur ?? 3;

  // Soft outer drop shadow
  drawRoundedRect(fb, W, H, x + 2, y + 4, w, h, radius + 1, [0, 0, 0, 74], null);

  // Fast frosted box blur of underlying 3D pixels inside panel bounds
  const x0 = Math.max(0, Math.floor(x)), y0 = Math.max(0, Math.floor(y));
  const x1 = Math.min(W - 1, Math.ceil(x + w)), y1 = Math.min(H - 1, Math.ceil(y + h));
  const bw = Math.max(1, x1 - x0 + 1), bh = Math.max(1, y1 - y0 + 1);
  if (blurRad > 0 && bw > 2 && bh > 2) {
    const tmp = new Uint8Array(bw * bh * 3);
    for (let py = 0; py < bh; py += 1) {
      const sy = y0 + py;
      for (let px = 0; px < bw; px += 1) {
        let sr = 0, sg = 0, sb = 0, cnt = 0;
        for (let k = -blurRad; k <= blurRad; k += 1) {
          const sx = Math.max(0, Math.min(W - 1, x0 + px + k));
          const o = (sy * W + sx) * 4;
          sr += fb[o]; sg += fb[o + 1]; sb += fb[o + 2]; cnt += 1;
        }
        const to = (py * bw + px) * 3;
        tmp[to] = (sr / cnt) | 0; tmp[to + 1] = (sg / cnt) | 0; tmp[to + 2] = (sb / cnt) | 0;
      }
    }
    const r = Math.min(radius, w * 0.5, h * 0.5);
    const cx = x + w * 0.5, cy = y + h * 0.5, hx = w * 0.5, hy = h * 0.5;
    for (let py = 0; py < bh; py += 1) {
      const sy = y0 + py;
      for (let px = 0; px < bw; px += 1) {
        const sx = x0 + px;
        if (sdRoundedRect(sx + 0.5, sy + 0.5, cx, cy, hx, hy, r) > 0) continue;
        let sr = 0, sg = 0, sb = 0, cnt = 0;
        for (let k = -blurRad; k <= blurRad; k += 1) {
          const ly = Math.max(0, Math.min(bh - 1, py + k));
          const to = (ly * bw + px) * 3;
          sr += tmp[to]; sg += tmp[to + 1]; sb += tmp[to + 2]; cnt += 1;
        }
        const o = (sy * W + sx) * 4;
        fb[o] = (sr / cnt) | 0; fb[o + 1] = (sg / cnt) | 0; fb[o + 2] = (sb / cnt) | 0;
      }
    }
  }

  // Translucent obsidian-slate glass tint + top specular rim + crisp hairline border
  drawRoundedRect(fb, W, H, x, y, w, h, radius, tint, border, opts.borderWidth ?? 1);
  // Subtle liquid-glass top specular sheen strip
  const sheenH = Math.min(18, Math.max(6, Math.round(h * 0.24)));
  drawRoundedRect(fb, W, H, x + 2, y + 1, w - 4, sheenH, Math.max(2, radius - 2), [255, 255, 255, 18], null);
}

function drawLineAA(fb, W, H, x0, y0, x1, y1, rgba, thickness = 1.5) {
  const dx = x1 - x0, dy = y1 - y0;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
  const rad = thickness * 0.5;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + dx * t, cy = y0 + dy * t;
    const minX = Math.floor(cx - rad - 1), maxX = Math.ceil(cx + rad + 1);
    const minY = Math.floor(cy - rad - 1), maxY = Math.ceil(cy + rad + 1);
    for (let py = minY; py <= maxY; py += 1) {
      for (let px = minX; px <= maxX; px += 1) {
        const dist = Math.hypot(px + 0.5 - cx, py + 0.5 - cy) - rad;
        if (dist > 0.75) continue;
        const cov = dist < -0.4 ? 1.0 : Math.max(0, Math.min(1, 0.6 - dist));
        blendPixel(fb, W, H, px, py, rgba[0], rgba[1], rgba[2], Math.round(rgba[3] * cov));
      }
    }
  }
}

function drawCircleFilled(fb, W, H, cx, cy, rad, rgba) {
  const minX = Math.max(0, Math.floor(cx - rad - 1)), maxX = Math.min(W - 1, Math.ceil(cx + rad + 1));
  const minY = Math.max(0, Math.floor(cy - rad - 1)), maxY = Math.min(H - 1, Math.ceil(cy + rad + 1));
  for (let py = minY; py <= maxY; py += 1) {
    for (let px = minX; px <= maxX; px += 1) {
      const d = Math.hypot(px + 0.5 - cx, py + 0.5 - cy) - rad;
      if (d > 0.75) continue;
      const cov = d < -0.5 ? 1.0 : Math.max(0, Math.min(1, 0.5 - d));
      blendPixel(fb, W, H, px, py, rgba[0], rgba[1], rgba[2], Math.round(rgba[3] * cov));
    }
  }
}

function drawCircleRing(fb, W, H, cx, cy, rad, rgba, width = 1.4) {
  const half = width * 0.5;
  const minX = Math.max(0, Math.floor(cx - rad - half - 1)), maxX = Math.min(W - 1, Math.ceil(cx + rad + half + 1));
  const minY = Math.max(0, Math.floor(cy - rad - half - 1)), maxY = Math.min(H - 1, Math.ceil(cy + rad + half + 1));
  for (let py = minY; py <= maxY; py += 1) {
    for (let px = minX; px <= maxX; px += 1) {
      const d = Math.abs(Math.hypot(px + 0.5 - cx, py + 0.5 - cy) - rad) - half;
      if (d > 0.75) continue;
      const cov = d < -0.5 ? 1.0 : Math.max(0, Math.min(1, 0.5 - d));
      blendPixel(fb, W, H, px, py, rgba[0], rgba[1], rgba[2], Math.round(rgba[3] * cov));
    }
  }
}

function drawDiamond(fb, W, H, cx, cy, r, rgba) {
  const minX = Math.max(0, Math.floor(cx - r - 1)), maxX = Math.min(W - 1, Math.ceil(cx + r + 1));
  const minY = Math.max(0, Math.floor(cy - r - 1)), maxY = Math.min(H - 1, Math.ceil(cy + r + 1));
  for (let py = minY; py <= maxY; py += 1) {
    for (let px = minX; px <= maxX; px += 1) {
      const d = Math.abs(px + 0.5 - cx) + Math.abs(py + 0.5 - cy) - r;
      if (d > 0.75) continue;
      const cov = d < -0.4 ? 1.0 : Math.max(0, Math.min(1, 0.5 - d));
      blendPixel(fb, W, H, px, py, rgba[0], rgba[1], rgba[2], Math.round(rgba[3] * cov));
    }
  }
}

function drawHotbarVectorIcon(fb, W, H, cx, cy, slotId, bucketRatio = 0) {
  if (slotId === 'sword') {
    drawLineAA(fb, W, H, cx - 10, cy + 10, cx + 10, cy - 10, [224, 234, 246, 250], 3.0);
    drawLineAA(fb, W, H, cx - 6, cy + 2, cx + 2, cy + 10, [238, 192, 82, 250], 2.4);
    drawLineAA(fb, W, H, cx - 11, cy + 11, cx - 6, cy + 6, [130, 82, 46, 250], 3.0);
  } else if (slotId === 'bucket') {
    drawRoundedRect(fb, W, H, cx - 10, cy - 8, 20, 18, 3, [128, 84, 48, 240], [186, 148, 98, 220], 1);
    drawLineAA(fb, W, H, cx - 10, cy - 3, cx + 10, cy - 3, [76, 84, 96, 240], 2.0);
    drawLineAA(fb, W, H, cx - 10, cy + 5, cx + 10, cy + 5, [76, 84, 96, 240], 2.0);
    if (bucketRatio > 0.02) {
      const wh = Math.max(3, Math.round(13 * bucketRatio));
      drawRoundedRect(fb, W, H, cx - 8, cy + 8 - wh, 16, wh, 2, [58, 176, 246, 235], null);
    }
    drawCircleRing(fb, W, H, cx, cy - 8, 8, [160, 172, 186, 220], 1.4);
  } else if (slotId === 'water_staff') {
    drawLineAA(fb, W, H, cx - 8, cy + 11, cx + 5, cy - 5, [136, 98, 62, 245], 2.4);
    drawCircleFilled(fb, W, H, cx + 7, cy - 8, 5.5, [62, 214, 255, 245]);
    drawCircleFilled(fb, W, H, cx + 6, cy - 9, 2.2, [220, 248, 255, 255]);
  } else if (slotId === 'fire_staff') {
    drawLineAA(fb, W, H, cx - 8, cy + 11, cx + 5, cy - 5, [104, 72, 58, 245], 2.4);
    drawCircleFilled(fb, W, H, cx + 7, cy - 8, 6.0, [255, 118, 38, 245]);
    drawCircleFilled(fb, W, H, cx + 7, cy - 8, 2.8, [255, 232, 128, 255]);
  } else if (slotId === 'pickaxe') {
    drawLineAA(fb, W, H, cx - 9, cy + 10, cx + 7, cy - 7, [142, 92, 52, 245], 2.5);
    drawLineAA(fb, W, H, cx - 3, cy - 10, cx + 11, cy - 4, [176, 192, 210, 250], 3.0);
    drawLineAA(fb, W, H, cx + 11, cy - 4, cx + 9, cy + 6, [154, 170, 188, 250], 2.4);
  } else if (slotId === 'ration') {
    drawRoundedRect(fb, W, H, cx - 10, cy - 5, 20, 12, 6, [208, 144, 68, 245], [244, 204, 134, 220], 1);
    drawLineAA(fb, W, H, cx - 5, cy - 2, cx - 1, cy + 2, [146, 92, 38, 220], 1.4);
    drawLineAA(fb, W, H, cx + 2, cy - 2, cx + 6, cy + 2, [146, 92, 38, 220], 1.4);
  } else if (slotId === 'lantern') {
    drawRoundedRect(fb, W, H, cx - 7, cy - 8, 14, 17, 3, [62, 68, 78, 235], [164, 172, 184, 220], 1.2);
    drawRoundedRect(fb, W, H, cx - 4, cy - 5, 8, 11, 2, [255, 198, 76, 250], null);
  } else if (slotId === 'map') {
    drawRoundedRect(fb, W, H, cx - 10, cy - 8, 20, 16, 2, [222, 202, 158, 245], [156, 124, 78, 235], 1.2);
    drawLineAA(fb, W, H, cx - 6, cy + 3, cx + 6, cy - 3, [168, 78, 56, 220], 1.5);
    drawCircleFilled(fb, W, H, cx + 5, cy + 4, 2.5, [196, 48, 42, 245]);
  }
}

function wrapDeg180(d) {
  let r = ((d + 180) % 360 + 360) % 360 - 180;
  return r;
}

function defaultLiveHudSnapshot(camera) {
  return {
    schema: 'seed_hud_snapshot_v1',
    compass: {
      heading_deg: Math.round(camera.headingDeg ?? 18),
      cardinal_zh: '北',
      markers: [
        { id: 'hydro_mill', label_zh: '水磨坊', kind: 'quest', bearing_deg: 356, distance_m: 14 },
        { id: 'market_plaza', label_zh: '下城集市', kind: 'district', bearing_deg: 54, distance_m: 142 },
        { id: 'deepwell', label_zh: '深井入口', kind: 'portal', bearing_deg: 312, distance_m: 88 },
      ],
    },
    minimap: {
      district_id: 'hydro_mill',
      district_name_zh: '水磨坊',
      biome_name: '水磨坊峡谷',
      world_time: '第1日 09:30',
      weather: '晴朗',
      temperature_c: 18.0,
      fps: 60,
      quality_tier: 'High',
      heading_deg: camera.headingDeg ?? 18,
      blips: [
        { id: 'wheel', kind: 'hydro_mill', label_zh: '水车', rel_x: 6, rel_z: -14 },
        { id: 'tomas', kind: 'npc', label_zh: '托马斯', rel_x: 12, rel_z: -10 },
        { id: 'portal', kind: 'portal', label_zh: '深井', rel_x: -32, rel_z: -24 },
        { id: 'wolf', kind: 'hostile', label_zh: '林狼', rel_x: -20, rel_z: 18 },
      ],
    },
    quest_tracker: {
      chapter_title: '第一章 烬冠水脉',
      active_quests: [
        { id: 'q_hydro_mill', title: '重启水磨坊水轮', detail: '用木桶 [2] 接水倒入干石槽', completed: false },
        { id: 'q_capital_tour', title: '巡行烬冠王城六大城区', detail: '按 [M] 开启大地图传送', completed: true },
        { id: 'q_wilds_hunt', title: '查探城外深井遗迹', detail: '装备长剑或水火法术前往荒野', completed: false },
      ],
      fast_travel_hint: '[M] 大地图传送 | [I/C/J/K] 面板',
    },
    vitals_and_buffs: {
      hp: 94, max_hp: 100,
      stamina: 86, max_stamina: 100,
      mana: 78, max_mana: 100,
      race_name_zh: '晨星人类',
      main_class_zh: '剑咏者',
      sub_prof_zh: '锻造工匠',
      sub_prof_level: 2,
      level: 5,
      character_tag: '晨星人类 | 剑咏者 Lv.5 | 锻造 Lv.2',
      buffs: [
        { id: 'well_fed', label: '饱腹 118s', color: [72, 188, 108] },
        { id: 'blade_quenched', label: '淬火 +20%', color: [242, 184, 62] },
        { id: 'wet', label: '水汽 8s', color: [62, 168, 246] },
      ],
    },
    hotbar: {
      active_slot: 1,
      bucket_liters: 14.5,
      bucket_max_liters: 28.0,
      slots: [
        { slot: 1, id: 'sword', short_zh: '长剑', tag: '斩击', active: true },
        { slot: 2, id: 'bucket', short_zh: '木桶', tag: '14.5L', active: false },
        { slot: 3, id: 'water_staff', short_zh: '水术', tag: '涌泉', active: false },
        { slot: 4, id: 'fire_staff', short_zh: '火术', tag: '烬焰', active: false },
        { slot: 5, id: 'pickaxe', short_zh: '矿镐', tag: '采矿', active: false },
        { slot: 6, id: 'ration', short_zh: '干粮', tag: '麦饼', active: false },
        { slot: 7, id: 'lantern', short_zh: '提灯', tag: '照明', active: false },
        { slot: 8, id: 'map', short_zh: '舆图', tag: '地图', active: false },
      ],
      interaction_prompt: {
        visible: true,
        key: 'E',
        text: '[E] 提桶接水 - 水磨坊石槽',
      },
    },
    reticle_and_notifications: {
      reticle_mode: 'interact',
      lock_on: { active: false },
      toast: { visible: false, text: '' },
      recent_popups: [],
    },
  };
}

function compositeLiveSeedHud(fb, W, H, hudSnap) {
  const textOps = [];
  const pushText = (x, y, text, size, color = [244, 246, 250, 255], align = 'left', bold = false) => {
    if (!text) return;
    textOps.push({ x: Math.round(x), y: Math.round(y), text: String(text), size, color, align, bold });
  };

  // ---- 1. Top Center: Live Directional Compass Ribbon ----
  const comp = hudSnap.compass || {};
  const heading = Number(comp.heading_deg ?? 0);
  const compW = 486, compH = 44;
  const compX = Math.round((W - compW) * 0.5), compY = 14;
  drawFrostedGlassCard(fb, W, H, compX, compY, compW, compH, 16, {
    tint: [12, 18, 28, 174], border: [216, 182, 108, 150], blur: 3,
  });

  const midX = compX + compW * 0.5;
  const spanDeg = 132;
  const pxPerDeg = (compW - 44) / spanDeg;
  drawLineAA(fb, W, H, compX + 20, compY + 34, compX + compW - 20, compY + 34, [200, 214, 232, 62], 1.0);

  const cardinals = [
    [0, '北'], [45, '东北'], [90, '东'], [135, '东南'],
    [180, '南'], [225, '西南'], [270, '西'], [315, '西北'],
  ];
  for (let d = 0; d < 360; d += 15) {
    const delta = wrapDeg180(d - heading);
    if (Math.abs(delta) > spanDeg * 0.5) continue;
    const tx = midX + delta * pxPerDeg;
    const isMaj = (d % 45) === 0;
    drawLineAA(fb, W, H, tx, compY + 34 - (isMaj ? 7 : 4), tx, compY + 34, isMaj ? [246, 216, 134, 210] : [188, 204, 224, 118], isMaj ? 1.5 : 1.0);
  }
  for (const [deg, zh] of cardinals) {
    const delta = wrapDeg180(deg - heading);
    if (Math.abs(delta) > spanDeg * 0.46) continue;
    const tx = midX + delta * pxPerDeg;
    const isMain = (deg % 90) === 0;
    pushText(tx, compY + 9, zh, isMain ? 13 : 11, isMain ? [252, 224, 144, 255] : [208, 220, 234, 225], 'center', isMain);
  }
  const placedLabelXs = [];
  for (const mk of (comp.markers || [])) {
    const delta = wrapDeg180(Number(mk.bearing_deg ?? 0) - heading);
    if (Math.abs(delta) > spanDeg * 0.45) continue;
    const mx = midX + delta * pxPerDeg;
    const col = mk.kind === 'portal' ? [72, 224, 255, 245] : mk.kind === 'quest' ? [252, 208, 86, 250] : [196, 222, 248, 230];
    drawDiamond(fb, W, H, mx, compY + 32, 4.5, col);
    const overlaps = placedLabelXs.some((px) => Math.abs(px - mx) < 86);
    if (!overlaps && placedLabelXs.length < 3) {
      placedLabelXs.push(mx);
      pushText(mx, compY + 46, `${mk.label_zh || ''} ${Math.round(Number(mk.distance_m ?? 0))}m`, 10, col, 'center', false);
    }
  }
  // Golden center heading caret
  drawDiamond(fb, W, H, midX, compY + 4, 4.0, [252, 206, 88, 255]);

  // ---- 2. Top Right: Squircle Minimap + Compact World Pill ----
  const mm = hudSnap.minimap || {};
  const mmSize = 166;
  const mmX = W - mmSize - 16, mmY = 14;
  drawFrostedGlassCard(fb, W, H, mmX, mmY, mmSize, mmSize, 26, {
    tint: [10, 17, 26, 196], border: [204, 176, 112, 165], blur: 3,
  });

  const mCx = mmX + mmSize * 0.5, mCy = mmY + mmSize * 0.5 + 4;
  const mRad = 66;
  drawCircleFilled(fb, W, H, mCx, mCy, mRad, [14, 26, 38, 210]);
  drawCircleRing(fb, W, H, mCx, mCy, mRad * 0.66, [132, 168, 198, 52], 1.0);
  drawCircleRing(fb, W, H, mCx, mCy, mRad * 0.34, [132, 168, 198, 42], 1.0);
  // Stylized district roads + azure hydro canal inside radar
  drawLineAA(fb, W, H, mCx - 44, mCy + 14, mCx + 46, mCy - 16, [196, 178, 140, 128], 4.2);
  drawLineAA(fb, W, H, mCx - 12, mCy + 46, mCx + 14, mCy - 44, [196, 178, 140, 114], 3.2);
  drawLineAA(fb, W, H, mCx - 42, mCy - 28, mCx - 8, mCy - 10, [62, 178, 246, 180], 3.4);
  drawLineAA(fb, W, H, mCx - 8, mCy - 10, mCx + 24, mCy + 36, [62, 178, 246, 180], 3.4);

  for (const blip of (mm.blips || [])) {
    let bx = Number(blip.rel_x ?? 0) / 55.0;
    let bz = Number(blip.rel_z ?? 0) / 55.0;
    const len = Math.hypot(bx, bz);
    if (len > 0.84) { bx = (bx / len) * 0.84; bz = (bz / len) * 0.84; }
    const px = mCx + bx * mRad, py = mCy + bz * mRad;
    if (blip.kind === 'portal') drawDiamond(fb, W, H, px, py, 5.0, [68, 232, 255, 250]);
    else if (blip.kind === 'hydro_mill') drawCircleFilled(fb, W, H, px, py, 4.4, [72, 196, 255, 250]);
    else if (blip.kind === 'hostile') drawCircleFilled(fb, W, H, px, py, 3.8, [248, 78, 68, 250]);
    else if (blip.kind === 'creature') drawCircleFilled(fb, W, H, px, py, 3.5, [104, 224, 142, 240]);
    else drawCircleFilled(fb, W, H, px, py, 3.8, [252, 212, 92, 250]);
  }
  // Player facing arrow at center
  const hRad = (Number(mm.heading_deg ?? heading) * Math.PI) / 180;
  const fx2 = Math.sin(hRad), fy2 = -Math.cos(hRad);
  const rx2 = Math.cos(hRad), ry2 = Math.sin(hRad);
  drawLineAA(fb, W, H, mCx - fx2 * 5 + rx2 * 5, mCy - fy2 * 5 + ry2 * 5, mCx + fx2 * 8, mCy + fy2 * 8, [255, 250, 232, 255], 2.2);
  drawLineAA(fb, W, H, mCx - fx2 * 5 - rx2 * 5, mCy - fy2 * 5 - ry2 * 5, mCx + fx2 * 8, mCy + fy2 * 8, [255, 250, 232, 255], 2.2);
  drawCircleFilled(fb, W, H, mCx, mCy, 2.6, [255, 250, 232, 255]);
  drawCircleRing(fb, W, H, mCx, mCy, mRad, [212, 184, 118, 165], 1.5);
  pushText(mCx, mmY + 7, mm.district_name_zh || '水磨坊', 11, [252, 224, 144, 255], 'center', true);
  pushText(mCx, mCy - mRad + 4, '北', 9, [252, 220, 134, 235], 'center', true);

  // Compact World Status + FPS Pill directly beneath minimap
  const pillY = mmY + mmSize + 8;
  drawFrostedGlassCard(fb, W, H, mmX - 18, pillY, mmSize + 18, 44, 12, {
    tint: [12, 18, 28, 174], border: [140, 176, 206, 132], blur: 2,
  });
  pushText(mmX - 18 + (mmSize + 18) * 0.5, pillY + 7, `${mm.world_time || '第1日 09:30'} | ${mm.weather || '晴朗'}`, 11, [238, 244, 252, 245], 'center', false);
  pushText(mmX - 18 + (mmSize + 18) * 0.5, pillY + 24, `${mm.biome_name || '水磨坊峡谷'} | ${mm.fps ?? 60} FPS ${mm.quality_tier || 'High'}`, 10, [176, 214, 242, 235], 'center', false);

  // ---- 3. Left Upper: Persistent Active Quest & Objective Tracker Card ----
  const qt = hudSnap.quest_tracker || {};
  const qList = (qt.active_quests || []).slice(0, 3);
  const qX = 16, qY = 18, qW = 286, qH = 56 + qList.length * 30;
  drawFrostedGlassCard(fb, W, H, qX, qY, qW, qH, 12, {
    tint: [12, 18, 28, 174], border: [212, 174, 98, 148], blur: 3,
  });
  // Left gold accent bar
  drawRoundedRect(fb, W, H, qX + 1, qY + 10, 3, qH - 20, 2, [248, 198, 86, 235], null);
  pushText(qX + 14, qY + 10, qt.chapter_title || '第一章 烬冠水脉', 13, [252, 218, 126, 255], 'left', true);

  let qCursorY = qY + 34;
  for (const q of qList) {
    const done = Boolean(q.completed);
    // Crisp vector checkbox + checkmark
    drawRoundedRect(fb, W, H, qX + 14, qCursorY + 2, 12, 12, 3, done ? [56, 178, 114, 230] : [24, 34, 48, 210], done ? [136, 244, 182, 240] : [180, 196, 216, 165], 1);
    if (done) {
      drawLineAA(fb, W, H, qX + 17, qCursorY + 8, qX + 19.5, qCursorY + 11, [250, 255, 252, 255], 1.6);
      drawLineAA(fb, W, H, qX + 19.5, qCursorY + 11, qX + 23.5, qCursorY + 5, [250, 255, 252, 255], 1.6);
    }
    pushText(qX + 32, qCursorY, q.title || '任务', 12, done ? [168, 224, 186, 235] : [244, 246, 248, 255], 'left', !done);
    if (q.detail) {
      pushText(qX + 32, qCursorY + 15, q.detail, 10, [176, 194, 212, 215], 'left', false);
    }
    qCursorY += 30;
  }
  pushText(qX + 14, qY + qH - 18, qt.fast_travel_hint || '[M] 大地图传送 | [J] 任务日志', 10, [168, 206, 236, 220], 'left', false);

  // ---- 4. Bottom Left: HP / Stamina / Mana + Buff Badges + Character Tag ----
  const vb = hudSnap.vitals_and_buffs || {};
  const vW = 318, vH = 128;
  const vX = 16, vY = H - vH - 16;
  drawFrostedGlassCard(fb, W, H, vX, vY, vW, vH, 14, {
    tint: [12, 18, 28, 186], border: [204, 170, 102, 152], blur: 3,
  });
  const charTag = vb.character_tag || `${vb.race_name_zh || '晨星人类'} | ${vb.main_class_zh || '剑咏者'} Lv.${vb.level ?? 5} | ${vb.sub_prof_zh || '锻造'} Lv.${vb.sub_prof_level ?? 2}`;
  pushText(vX + 12, vY + 9, charTag, 12, [252, 224, 148, 255], 'left', true);

  const bars = [
    { label: '生命', cur: Number(vb.hp ?? 100), max: Math.max(1, Number(vb.max_hp ?? 100)), col: [216, 62, 58, 245], y: vY + 32 },
    { label: '精力', cur: Number(vb.stamina ?? 100), max: Math.max(1, Number(vb.max_stamina ?? 100)), col: [58, 192, 128, 245], y: vY + 54 },
    { label: '魔力', cur: Number(vb.mana ?? 100), max: Math.max(1, Number(vb.max_mana ?? 100)), col: [60, 144, 238, 245], y: vY + 76 },
  ];
  for (const b of bars) {
    const ratio = Math.max(0, Math.min(1, b.cur / b.max));
    const bx = vX + 46, bw = vW - 114, bh = 12;
    pushText(vX + 12, b.y - 1, b.label, 11, [224, 232, 240, 240], 'left', false);
    drawRoundedRect(fb, W, H, bx, b.y + 1, bw, bh, 5, [22, 28, 38, 230], [116, 134, 156, 105], 1);
    if (ratio > 0.01) {
      const fw = Math.max(6, Math.round(bw * ratio));
      drawRoundedRect(fb, W, H, bx, b.y + 1, fw, bh, 5, b.col, null);
      drawRoundedRect(fb, W, H, bx + 2, b.y + 2, Math.max(2, fw - 4), 4, 2, [255, 255, 255, 52], null);
    }
    pushText(vX + vW - 12, b.y - 1, `${Math.round(b.cur)}/${Math.round(b.max)}`, 10, [232, 238, 246, 240], 'right', false);
  }

  // Active Buff Badges row
  const buffs = (vb.buffs || []).slice(0, 3);
  let buffX = vX + 12;
  const buffY = vY + 99;
  for (const bf of buffs) {
    const baseLbl = String(bf.label || bf.id || '增益');
    const remS = Number(bf.remaining_s ?? -1);
    const lbl = (remS > 0 && !baseLbl.endsWith('s')) ? `${baseLbl} ${Math.ceil(remS)}s` : baseLbl;
    const col = Array.isArray(bf.color) ? bf.color : [78, 184, 122];
    const bw = Math.min(104, Math.max(70, lbl.length * 9 + 18));
    drawRoundedRect(fb, W, H, buffX, buffY, bw, 20, 7, [col[0] * 0.30 | 0, col[1] * 0.30 | 0, col[2] * 0.30 | 0, 218], [col[0], col[1], col[2], 225], 1);
    pushText(buffX + bw * 0.5, buffY + 4, lbl, 10, [246, 250, 252, 255], 'center', false);
    buffX += bw + 6;
  }

  // ---- 5. Bottom Center: 8-Slot Interactive Hotbar + Contextual [E] Prompt Pill ----
  const hb = hudSnap.hotbar || {};
  const slots = hb.slots || [];
  const slotW = 64, slotH = 62, gap = 7;
  const totalSlots = Math.max(8, slots.length);
  const barW = totalSlots * slotW + (totalSlots - 1) * gap;
  const barX = Math.round((W - barW) * 0.5);
  const barY = H - slotH - 16;
  const bucketRatio = Math.max(0, Math.min(1, Number(hb.bucket_liters ?? 0) / Math.max(1, Number(hb.bucket_max_liters ?? 28))));

  // Contextual [E] Interaction Prompt Pill floating cleanly above hotbar
  const prompt = hb.interaction_prompt || {};
  if (prompt.visible && prompt.text) {
    const pText = String(prompt.text).replace(/^\[E\]\s*/i, '');
    const pW = Math.min(380, Math.max(198, pText.length * 13 + 68));
    const pH = 34;
    const pX = Math.round((W - pW) * 0.5);
    const pY = barY - pH - 12;
    drawFrostedGlassCard(fb, W, H, pX, pY, pW, pH, 16, {
      tint: [16, 20, 30, 212], border: [248, 202, 92, 220], blur: 3,
    });
    // Golden [E] keycap badge
    drawRoundedRect(fb, W, H, pX + 10, pY + 6, 24, 22, 6, [242, 192, 74, 245], [255, 236, 176, 255], 1);
    pushText(pX + 22, pY + 10, String(prompt.key || 'E'), 12, [18, 20, 26, 255], 'center', true);
    pushText(pX + 44, pY + 9, pText, 13, [252, 244, 218, 255], 'left', true);
  }

  for (let i = 0; i < Math.min(8, slots.length); i += 1) {
    const s = slots[i];
    const sx = barX + i * (slotW + gap);
    const isSel = Boolean(s.active) || Number(s.slot) === Number(hb.active_slot ?? 1);
    drawFrostedGlassCard(fb, W, H, sx, barY, slotW, slotH, 11, {
      tint: isSel ? [44, 34, 18, 216] : [12, 18, 28, 176],
      border: isSel ? [252, 204, 86, 250] : [142, 160, 182, 118],
      borderWidth: isSel ? 2 : 1,
      blur: 2,
    });
    drawHotbarVectorIcon(fb, W, H, sx + slotW * 0.5, barY + 23, String(s.id || 'sword'), bucketRatio);
    // Slot hotkey corner pill
    pushText(sx + 6, barY + 4, String(s.slot ?? (i + 1)), 10, isSel ? [252, 214, 108, 255] : [172, 188, 206, 215], 'left', isSel);
    // Chinese short label + bucket L indicator
    const subTxt = (s.id === 'bucket' && Number(hb.bucket_liters ?? 0) > 0.05)
      ? `${Number(hb.bucket_liters).toFixed(1)}L`
      : String(s.short_zh || '');
    pushText(sx + slotW * 0.5, barY + 45, subTxt, 11, isSel ? [255, 244, 208, 255] : [224, 232, 242, 235], 'center', isSel);
  }

  // ---- 6. Center: Subtle Crisp First-Person Reticle ----
  const rn = hudSnap.reticle_and_notifications || {};
  const rMode = String(rn.reticle_mode || (prompt.visible ? 'interact' : 'default'));
  const cx = W * 0.5, cy = H * 0.5;
  if (rMode === 'combat_lock') {
    const col = [255, 108, 72, 240];
    const r = 14;
    drawLineAA(fb, W, H, cx - r, cy - 6, cx - r, cy - r, col, 2.0);
    drawLineAA(fb, W, H, cx - r, cy - r, cx - 6, cy - r, col, 2.0);
    drawLineAA(fb, W, H, cx + r, cy - 6, cx + r, cy - r, col, 2.0);
    drawLineAA(fb, W, H, cx + r, cy - r, cx + 6, cy - r, col, 2.0);
    drawLineAA(fb, W, H, cx - r, cy + 6, cx - r, cy + r, col, 2.0);
    drawLineAA(fb, W, H, cx - r, cy + r, cx - 6, cy + r, col, 2.0);
    drawLineAA(fb, W, H, cx + r, cy + 6, cx + r, cy + r, col, 2.0);
    drawLineAA(fb, W, H, cx + r, cy + r, cx + 6, cy + r, col, 2.0);
    drawCircleFilled(fb, W, H, cx, cy, 2.4, [255, 224, 112, 255]);
  } else if (rMode === 'interact') {
    const g = [252, 214, 102, 236];
    drawLineAA(fb, W, H, cx, cy - 9, cx + 9, cy, g, 1.6);
    drawLineAA(fb, W, H, cx + 9, cy, cx, cy + 9, g, 1.6);
    drawLineAA(fb, W, H, cx, cy + 9, cx - 9, cy, g, 1.6);
    drawLineAA(fb, W, H, cx - 9, cy, cx, cy - 9, g, 1.6);
    drawCircleFilled(fb, W, H, cx, cy, 2.2, [255, 248, 224, 255]);
  } else {
    const dark = [10, 14, 20, 165];
    const bright = [248, 248, 244, 230];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      drawLineAA(fb, W, H, cx + dx * 5, cy + dy * 5, cx + dx * 10, cy + dy * 10, dark, 2.8);
      drawLineAA(fb, W, H, cx + dx * 5.5, cy + dy * 5.5, cx + dx * 9.5, cy + dy * 9.5, bright, 1.3);
    }
    drawCircleFilled(fb, W, H, cx, cy, 2.2, dark);
    drawCircleFilled(fb, W, H, cx, cy, 1.4, bright);
  }

  // Optional floating toast pill
  if (rn.toast?.visible && rn.toast?.text) {
    const tStr = String(rn.toast.text);
    const tW = Math.min(460, Math.max(220, tStr.length * 13 + 36));
    const tX = Math.round((W - tW) * 0.5), tY = 74;
    drawFrostedGlassCard(fb, W, H, tX, tY, tW, 30, 12, {
      tint: [16, 20, 28, 212], border: [248, 198, 86, 210], blur: 2,
    });
    pushText(W * 0.5, tY + 7, tStr, 12, [255, 244, 206, 255], 'center', true);
  }

  return textOps;
}

function compositeCjkTextViaPillow(pngPath, textOps) {
  if (!textOps || textOps.length === 0) return { ok: true, engine: 'none' };
  const pyScript = `
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

png_path = sys.argv[1]
ops = json.loads(sys.stdin.read())
font_candidates = [
    "/System/Library/Fonts/Hiragino Sans GB.ttc",
    "/System/Library/Fonts/STHeiti Medium.ttc",
    "/System/Library/Fonts/Supplemental/Arial Unicode.ttf",
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
    "/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc",
]
font_path = next((p for p in font_candidates if os.path.exists(p)), None)
if not font_path:
    sys.exit(2)

img = Image.open(png_path).convert("RGBA")
overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
draw = ImageDraw.Draw(overlay)
font_cache = {}
def get_font(sz, bold):
    key = (int(sz), bool(bold))
    if key not in font_cache:
        idx = 1 if (bold and font_path.endswith("Hiragino Sans GB.ttc")) else 0
        try:
            font_cache[key] = ImageFont.truetype(font_path, int(sz), index=idx)
        except Exception:
            font_cache[key] = ImageFont.truetype(font_path, int(sz))
    return font_cache[key]

for op in ops:
    txt = str(op.get("text", ""))
    if not txt:
        continue
    sz = int(op.get("size", 12))
    bold = bool(op.get("bold", False))
    fnt = get_font(sz, bold)
    col = tuple(int(c) for c in op.get("color", [244, 246, 250, 255]))
    x = int(op.get("x", 0))
    y = int(op.get("y", 0))
    align = op.get("align", "left")
    bb = draw.textbbox((0, 0), txt, font=fnt)
    tw = bb[2] - bb[0]
    if align == "center":
        x -= tw // 2
    elif align == "right":
        x -= tw
    draw.text((x + 1, y + 1), txt, font=fnt, fill=(6, 10, 16, min(220, col[3])))
    draw.text((x, y), txt, font=fnt, fill=col)

out = Image.alpha_composite(img, overlay).convert("RGBA")
out.save(png_path, "PNG")
print(json.dumps({"ok": True, "font": os.path.basename(font_path), "ops": len(ops)}))
`;
  try {
    const out = execFileSync('python3', ['-c', pyScript, pngPath], {
      input: JSON.stringify(textOps),
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
      timeout: 15000,
    });
    return { ok: true, engine: 'pillow', detail: out.trim() };
  } catch (err) {
    return { ok: false, engine: 'fallback', error: String(err?.message || err) };
  }
}

// ============================================================================
// 7. World Shot Renderer & Self-Contained First-Person Real-GLB Demo Scene
// ============================================================================

function renderFirstPersonShot(shot, dump, binBuf, preparedArrayMeshes, preparedMultiMeshes, hudSnap, outPath, W = 1280, H = 720) {
  const t0 = performance.now();
  const raster = new SceneRasterizer(W, H);
  const camPos = shot.camPos;
  const camera = makeLookAtCamera(camPos, shot.camTarget, shot.fovDeg ?? FP_FOV_DEG, shot.near ?? 0.06, shot.far ?? 2600);
  let sunDir = shot.sunDir || [0.46, 0.72, 0.52];
  const sl = Math.hypot(sunDir[0], sunDir[1], sunDir[2]) || 1;
  sunDir = [sunDir[0] / sl, sunDir[1] / sl, sunDir[2] / sl];
  const fillDir = [-sunDir[0] * 0.7, 0.45, -sunDir[2] * 0.7];
  const fl = Math.hypot(fillDir[0], fillDir[1], fillDir[2]) || 1;
  const lighting = {
    sunDir,
    fillDir: [fillDir[0] / fl, fillDir[1] / fl, fillDir[2] / fl],
    fogDensity: shot.fogDensity ?? 0.00038,
    fogStart: shot.fogStart ?? 150,
    fogColor: [0.68, 0.78, 0.88],
  };

  raster.clearOutdoorSky(camera, sunDir);
  let tris = 0;
  const transQueue = [];

  for (const am of preparedArrayMeshes) {
    if (!raster.isBoxInFrustum(am.bounds, camera)) continue;
    for (const part of am.parts) {
      if (part.isTranslucent) { transQueue.push({ part, mat: am.xform }); continue; }
      tris += raster.drawPart(part, am.xform, camera, lighting);
    }
  }

  const maxScatterDist = shot.maxScatterDist ?? 380;
  for (const mm of preparedMultiMeshes) {
    if (!raster.isBoxInFrustum(mm.bounds, camera)) continue;
    const xfArr = mm.xforms, colArr = mm.cols;
    for (let i = 0; i < mm.count; i += 1) {
      const o12 = i * 12;
      const ix = xfArr[o12 + 9], iy = xfArr[o12 + 10], iz = xfArr[o12 + 11];
      if (Math.hypot(ix - camera.pos[0], iy - camera.pos[1], iz - camera.pos[2]) > maxScatterDist) continue;
      if (!raster.isBoxInFrustum({ minX: ix - 3, maxX: ix + 3, minY: iy - 3, maxY: iy + 3, minZ: iz - 3, maxZ: iz + 3 }, camera)) continue;
      const m4 = mat4FromGodot12(xfArr, o12);
      for (const basePart of mm.parts) {
        if (colArr) {
          const p = { ...basePart, baseColor: [basePart.baseColor[0] * colArr[i * 3], basePart.baseColor[1] * colArr[i * 3 + 1], basePart.baseColor[2] * colArr[i * 3 + 2], 1] };
          tris += raster.drawPart(p, m4, camera, lighting);
        } else {
          tris += raster.drawPart(basePart, m4, camera, lighting);
        }
      }
    }
  }

  let glbCount = 0;
  for (const asset of (dump.hydrated_assets || [])) {
    if (!asset.glb_abs_path || !fs.existsSync(asset.glb_abs_path)) continue;
    const xf = asset.mat4 ? asset.mat4 : mat4FromGodot12(asset.visual_transform || asset.root_transform);
    const ox = xf[12], oy = xf[13], oz = xf[14];
    const dist = Math.hypot(ox - camera.pos[0], oy - camera.pos[1], oz - camera.pos[2]);
    if (dist > camera.far + 260) continue;
    const lod = dist > 300 ? 2 : dist > 130 ? 1 : 0;
    const model = loadGlbModel(asset.glb_abs_path, lod);
    const wb = computeWorldBoundsFromLocal(model.bounds, xf);
    if (!raster.isBoxInFrustum(wb, camera)) continue;
    glbCount += 1;
    for (const part of model.parts) {
      const m = mat4Multiply(xf, part.localMat);
      if (part.isTranslucent) { transQueue.push({ part, mat: m }); continue; }
      tris += raster.drawPart(part, m, camera, lighting);
    }
  }

  for (const item of transQueue) {
    tris += raster.drawPart(item.part, item.mat, camera, lighting);
  }

  // Depth-cleared First-Person Held Viewmodel pass (never clips into walls!)
  const shotHudSnap = (shot.hudJson && fs.existsSync(shot.hudJson))
    ? JSON.parse(fs.readFileSync(shot.hudJson, 'utf8'))
    : (shot.hudSnap || hudSnap);
  const mergedHud = shotHudSnap ? structuredClone(shotHudSnap) : defaultLiveHudSnapshot(camera);
  if (shot.hudOverrides) {
    if (shot.hudOverrides.district_name_zh && mergedHud.minimap) mergedHud.minimap.district_name_zh = shot.hudOverrides.district_name_zh;
    if (shot.hudOverrides.biome_name && mergedHud.minimap) mergedHud.minimap.biome_name = shot.hudOverrides.biome_name;
    if (shot.hudOverrides.biome_name && mergedHud.vitals_and_buffs) mergedHud.vitals_and_buffs.biome_name = shot.hudOverrides.biome_name;
    if (shot.hudOverrides.weather && mergedHud.minimap) mergedHud.minimap.weather = shot.hudOverrides.weather;
    if (typeof shot.hudOverrides.bucket_liters === 'number' && mergedHud.hotbar) {
      mergedHud.hotbar.bucket_liters = shot.hudOverrides.bucket_liters;
    }
    if (shot.hudOverrides.active_slot && mergedHud.hotbar) {
      mergedHud.hotbar.active_slot = shot.hudOverrides.active_slot;
      for (const s of (mergedHud.hotbar.slots || [])) {
        s.active = (Number(s.slot) === Number(shot.hudOverrides.active_slot));
      }
    }
    if (shot.hudOverrides.prompt_text && mergedHud.hotbar?.interaction_prompt) {
      mergedHud.hotbar.interaction_prompt.visible = true;
      mergedHud.hotbar.interaction_prompt.text = shot.hudOverrides.prompt_text;
    }
    if (shot.hudOverrides.active_quests && mergedHud.quest_tracker) {
      mergedHud.quest_tracker.active_quests = shot.hudOverrides.active_quests;
    }
    if (shot.hudOverrides.minimap_blips && mergedHud.minimap) {
      mergedHud.minimap.blips = shot.hudOverrides.minimap_blips;
    }
    if (shot.hudOverrides.compass_markers && mergedHud.compass) {
      mergedHud.compass.markers = shot.hudOverrides.compass_markers;
    }
  }
  if (mergedHud.compass) mergedHud.compass.heading_deg = Math.round(camera.headingDeg);
  if (mergedHud.minimap) mergedHud.minimap.heading_deg = Math.round(camera.headingDeg);

  tris += drawFirstPersonViewmodel(raster, camera, lighting, mergedHud);

  // Composite Live Translucent-Glass Chinese SeedHud Overlay
  const textOps = compositeLiveSeedHud(raster.fb, W, H, mergedHud);

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, encodePngRgba(W, H, raster.fb));
  const textRes = compositeCjkTextViaPillow(outPath, textOps);
  console.log(`[FP-PROOF] ${path.basename(outPath)} fov=${camera.fovDeg} eye_y=${camPos[1].toFixed(2)}m glbs=${glbCount} tris=${tris} text=${textRes.engine} time=${(performance.now() - t0).toFixed(0)}ms`);
  return { outPath, glbCount, tris, textRes };
}

function buildDemoCourtyardScene() {
  const preparedArrayMeshes = [];
  const addBoxWorld = (name, pos, size, color, opts = {}) => {
    const part = createBoxPart(size[0], size[1], size[2], color, opts);
    const xform = mat4Translate(pos[0], pos[1], pos[2]);
    const hx = size[0] * 0.5, hy = size[1] * 0.5, hz = size[2] * 0.5;
    preparedArrayMeshes.push({
      tag: 'demo', name, xform,
      bounds: { minX: pos[0] - hx, maxX: pos[0] + hx, minY: pos[1] - hy, maxY: pos[1] + hy, minZ: pos[2] - hz, maxZ: pos[2] + hz },
      parts: [part],
    });
  };

  // Dressed cobblestone street + stepped stone terraces + flanking garden ledges
  addBoxWorld('MainCobblePlinth', [0, -0.5, -18], [56, 1.0, 68], [0.46, 0.44, 0.40]);
  for (let z = 6; z >= -36; z -= 2.2) {
    for (let x = -5; x <= 5; x += 2.2) {
      const tone = ((Math.abs(Math.round(x * 3 + z * 5)) % 3) - 1) * 0.035;
      addBoxWorld('CobbleSlab', [x, 0.015, z], [2.05, 0.04, 2.05], [0.54 + tone, 0.52 + tone, 0.47 + tone]);
    }
  }
  // Raised curbs & warm lantern bollards along the main road
  addBoxWorld('CurbLeft', [-6.6, 0.16, -15], [0.6, 0.32, 42], [0.60, 0.58, 0.53]);
  addBoxWorld('CurbRight', [6.6, 0.16, -15], [0.6, 0.32, 42], [0.60, 0.58, 0.53]);
  for (const lz of [-2, -10, -18, -26]) {
    for (const lx of [-6.6, 6.6]) {
      addBoxWorld('LampPost', [lx, 1.45, lz], [0.22, 2.6, 0.22], [0.22, 0.24, 0.28]);
      addBoxWorld('LampLantern', [lx, 2.82, lz], [0.34, 0.42, 0.34], [1.0, 0.80, 0.36], { isEmissive: true, emission: [1.0, 0.72, 0.24] });
    }
  }

  // Stone hydro canal & sparkling dynamic water channel along the left terrace
  addBoxWorld('CanalWallW', [-9.8, 0.48, -14], [0.45, 0.96, 36], [0.44, 0.45, 0.43]);
  addBoxWorld('CanalWallE', [-7.2, 0.48, -14], [0.45, 0.96, 36], [0.44, 0.45, 0.43]);
  addBoxWorld('CanalWater', [-8.5, 0.56, -14], [2.15, 0.12, 35.6], [0.16, 0.56, 0.82], { isTranslucent: true, alpha: 0.76, emission: [0.04, 0.18, 0.28] });

  // Stepped-voxel grassy hillsides & distant alpine peaks framing the horizon
  addBoxWorld('UpperTerraceBack', [0, 3.0, -56], [96, 6.0, 26], [0.36, 0.50, 0.29]);
  addBoxWorld('CitadelRidge', [12, 11.0, -84], [74, 16.0, 34], [0.42, 0.44, 0.42]);
  addBoxWorld('AlpinePeakW', [-44, 24.0, -138], [52, 48.0, 44], [0.48, 0.52, 0.56]);
  addBoxWorld('AlpinePeakC', [10, 32.0, -158], [64, 64.0, 50], [0.54, 0.58, 0.62]);
  addBoxWorld('AlpinePeakSnow', [10, 58.0, -158], [32, 16.0, 28], [0.88, 0.91, 0.95]);
  addBoxWorld('AlpinePeakE', [66, 22.0, -134], [54, 44.0, 42], [0.46, 0.50, 0.54]);

  // Real tracked baked voxel GLBs from godot/assets/m1_samples/
  const sampleDir = path.join(REPO_ROOT, 'godot', 'assets', 'm1_samples');
  const hydrated_assets = [];
  const placeGlb = (file, pos, rotYDeg = 0, scale = 1.0) => {
    const abs = path.join(sampleDir, file);
    if (!fs.existsSync(abs)) return;
    let m = mat4Translate(pos[0], pos[1], pos[2]);
    if (rotYDeg) m = mat4Multiply(m, mat4RotateY((rotYDeg * Math.PI) / 180));
    if (scale !== 1.0) m = mat4Multiply(m, mat4Scale(scale, scale, scale));
    hydrated_assets.push({ glb_abs_path: abs, mat4: m });
  };

  placeGlb('c9_blp_windmill_granary_estate.glb', [-12.5, 0.0, -17.5], 28, 1.0);
  placeGlb('c6_homeland_human_postroad_stable.glb', [13.5, 0.0, -14.5], -32, 1.0);
  placeGlb('c9_blp_fountain_atrium_courtyard.glb', [0.0, 0.0, -24.5], 0, 0.95);
  placeGlb('c4_ca_furn_basalt_quenching_oil_trough.glb', [-3.2, 0.02, -4.6], 18, 1.0);
  placeGlb('c1_furn_oak_abacus_shop_counter.glb', [4.2, 0.02, -6.2], -25, 1.0);
  placeGlb('c10_run_vine_broken_belfry.glb', [24.0, 5.8, -52.0], -18, 1.15);
  placeGlb('cfam_wolf_grey_pack.glb', [-4.6, 0.02, -10.4], 38, 1.0);

  return { preparedArrayMeshes, preparedMultiMeshes: [], dump: { hydrated_assets } };
}

function parseCliArgs(argv) {
  const opts = {
    demo: false,
    dumpJson: '',
    dumpBin: '',
    hudJson: '',
    shotsJson: '',
    outDir: '',
    outFile: '',
    width: 1280,
    height: 720,
    slot: null,
  };
  const pos = [];
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--demo' || a === '--self-test') opts.demo = true;
    else if (a === '--dump-json') opts.dumpJson = argv[++i] || '';
    else if (a === '--dump-bin') opts.dumpBin = argv[++i] || '';
    else if (a === '--hud-json') opts.hudJson = argv[++i] || '';
    else if (a === '--shots-json') opts.shotsJson = argv[++i] || '';
    else if (a === '--out-dir') opts.outDir = argv[++i] || '';
    else if (a === '--out') opts.outFile = argv[++i] || '';
    else if (a === '--width') opts.width = Math.max(640, parseInt(argv[++i], 10) || 1280);
    else if (a === '--height') opts.height = Math.max(360, parseInt(argv[++i], 10) || 720);
    else if (a === '--slot') opts.slot = parseInt(argv[++i], 10);
    else if (!a.startsWith('--')) pos.push(a);
  }
  if (!opts.dumpJson && pos[0]) opts.dumpJson = pos[0];
  if (!opts.dumpBin && pos[1]) opts.dumpBin = pos[1];
  if (!opts.outDir && pos[2]) opts.outDir = pos[2];
  if (!opts.hudJson && pos[3]) opts.hudJson = pos[3];
  if (!opts.dumpJson) opts.demo = true;
  return opts;
}

function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  let hudSnap = null;
  if (opts.hudJson && fs.existsSync(opts.hudJson)) {
    hudSnap = JSON.parse(fs.readFileSync(opts.hudJson, 'utf8'));
  }

  if (opts.demo) {
    const { preparedArrayMeshes, preparedMultiMeshes, dump } = buildDemoCourtyardScene();
    const outPath = opts.outFile
      || path.join(opts.outDir || os.tmpdir(), 'seed_v02_fp_hud_demo.png');
    const shot = {
      camPos: [0.2, FP_EYE_HEIGHT_M, 1.8],
      camTarget: [-0.8, 1.48, -16.0],
      fovDeg: FP_FOV_DEG,
      near: 0.06,
      far: 600,
      fogDensity: 0.0012,
      fogStart: 38,
      hudOverrides: opts.slot ? { active_slot: opts.slot } : null,
    };
    renderFirstPersonShot(shot, dump, null, preparedArrayMeshes, preparedMultiMeshes, hudSnap, outPath, opts.width, opts.height);
    return;
  }

  const dump = JSON.parse(fs.readFileSync(opts.dumpJson, 'utf8'));
  const binBuf = fs.readFileSync(opts.dumpBin);
  const outDir = opts.outDir || path.dirname(opts.dumpJson);
  fs.mkdirSync(outDir, { recursive: true });

  const preparedArrayMeshes = [];
  for (const am of (dump.array_meshes || [])) {
    const parts = [];
    for (const s of (am.surfaces || [])) {
      const p = hydrateSurfaceFromBin(s, binBuf);
      if (p) parts.push(p);
    }
    if (parts.length === 0) continue;
    preparedArrayMeshes.push({
      tag: am.tag, name: am.name, xform: mat4FromGodot12(am.xform),
      bounds: {
        minX: am.bounds_min[0], minY: am.bounds_min[1], minZ: am.bounds_min[2],
        maxX: am.bounds_max[0], maxY: am.bounds_max[1], maxZ: am.bounds_max[2],
      },
      parts,
    });
  }

  const preparedMultiMeshes = [];
  for (const mm of (dump.multimeshes || [])) {
    const parts = [];
    for (const s of (mm.surfaces || [])) {
      const p = hydrateSurfaceFromBin(s, binBuf);
      if (p) parts.push(p);
    }
    const xforms = sliceF32(binBuf, mm.xforms);
    if (parts.length === 0 || !xforms) continue;
    preparedMultiMeshes.push({
      tag: mm.tag, name: mm.name, count: mm.count, xforms, cols: sliceF32(binBuf, mm.cols),
      bounds: {
        minX: mm.bounds_min[0], minY: mm.bounds_min[1], minZ: mm.bounds_min[2],
        maxX: mm.bounds_max[0], maxY: mm.bounds_max[1], maxZ: mm.bounds_max[2],
      },
      parts,
    });
  }

  // Default First-Person POV (eye_height = 1.62m, 72 deg FOV) showcase shots
  const fpShots = [
    {
      filename: 'seed_v02_fp_01_hydromill.png',
      camPos: [-324.0, 34.0 + FP_EYE_HEIGHT_M, -468.0],
      camTarget: [-318.0, 36.2, -486.0],
      fovDeg: FP_FOV_DEG,
      hudOverrides: { district_name_zh: '水磨坊', active_slot: opts.slot ?? 2, prompt_text: '[E] 提桶接水 - 水磨坊干石槽' },
    },
    {
      filename: 'seed_v02_fp_02_market_street.png',
      camPos: [58.0, 12.0 + FP_EYE_HEIGHT_M, -424.0],
      camTarget: [72.0, 14.5, -456.0],
      fovDeg: FP_FOV_DEG,
      hudOverrides: { district_name_zh: '下城集市', active_slot: opts.slot ?? 1, prompt_text: '[E] 与磨坊主管托马斯交谈' },
    },
    {
      filename: 'seed_v02_fp_03_citadel_crown.png',
      camPos: [312.0, 168.0 + FP_EYE_HEIGHT_M, -1088.0],
      camTarget: [358.0, 174.0, -1148.0],
      fovDeg: FP_FOV_DEG,
      hudOverrides: { district_name_zh: '烬冠王城', active_slot: opts.slot ?? 3, prompt_text: '[E] 瞻仰烬冠王座尖塔' },
    },
    {
      filename: 'seed_v02_fp_04_wilds_deepwell.png',
      camPos: [-784.0, 38.0 + FP_EYE_HEIGHT_M, -804.0],
      camTarget: [-808.0, 39.8, -834.0],
      fovDeg: FP_FOV_DEG,
      hudOverrides: { district_name_zh: '城外荒野', active_slot: opts.slot ?? 1, prompt_text: '[E] 进入深井地下城 (第1层)' },
    },
  ];

  const customShots = (opts.shotsJson && fs.existsSync(opts.shotsJson))
    ? JSON.parse(fs.readFileSync(opts.shotsJson, 'utf8'))
    : null;
  const activeShots = Array.isArray(customShots) && customShots.length > 0 ? customShots : fpShots;

  for (const shot of activeShots) {
    renderFirstPersonShot(shot, dump, binBuf, preparedArrayMeshes, preparedMultiMeshes, hudSnap, path.join(outDir, shot.filename), opts.width, opts.height);
  }
}

main();
