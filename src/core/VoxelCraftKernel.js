/**
 * @file src/core/VoxelCraftKernel.js
 * Shared Zero-Dependency Micro-Voxel Sculpting & Baked-AO Greedy Meshing Kernel.
 *
 * Designed as the single authoritative Track A kernel consumed read-only by all
 * Track C asset packs (`src/content/packs/**`), solving the systemic visual craft
 * flaws identified in `docs/ASSET_VISUAL_CRAFT_AUDIT.md`:
 *  1. 26-neighbor 4-corner Baked Vertex AO + diagonal flip (zero extra triangles, +40% depth).
 *  2. Directional sun/sky/underside + subtle height-grounding color shading (zero random wall noise).
 *  3. AO-aware 2D Greedy Meshing per material channel (slashes building verts 35-55%).
 *  4. Organic & architectural sculpting primitives (tapered tubes, curved spines, 1-voxel thin
 *     fins/wing membranes/leaves, airy multi-tier canopies, true pitched roofs, recessed mullion
 *     windows, tapered fullered blades) eliminating 12-box brick stacking.
 *  5. Largest-component connectivity pruning so swimming fish/flying creatures never grow fake
 *     standing legs at y=0.
 *
 * Strict hygiene: zero Unicode Emoji, zero spaced middle-dot, zero smooth Three.js primitives.
 */

import {
  sweepProfile as runSpineProfileSweep,
  loftY as runSpineLoftY,
  loftYM as runSpineLoftYM,
  sweepCapsule as runSpineSweepCapsule,
  validateExplicitThreeAxisRadii,
} from './SpineProfileSweep.js';

const AO_CURVE = Object.freeze([0.44, 0.65, 0.84, 1.0]);

// Directional hemisphere tint multipliers for 6 axis-aligned face normals
const FACE_SHADE = Object.freeze({
  px: [1.02, 1.00, 0.97], // +X sunlit side
  nx: [0.86, 0.88, 0.93], // -X cool fill side
  py: [1.08, 1.06, 1.02], // +Y warm sky/sun top
  ny: [0.68, 0.70, 0.76], // -Y deep underside bounce
  pz: [0.98, 0.97, 0.95], // +Z front
  nz: [0.82, 0.85, 0.91], // -Z cool back
});

function computeDirFlipWinding(uAxis, vAxis, normal) {
  const eu = [0, 0, 0];
  const ev = [0, 0, 0];
  eu[uAxis] = 1;
  ev[vAxis] = 1;
  const gx = eu[1] * ev[2] - eu[2] * ev[1];
  const gy = eu[2] * ev[0] - eu[0] * ev[2];
  const gz = eu[0] * ev[1] - eu[1] * ev[0];
  return (gx * normal[0] + gy * normal[1] + gz * normal[2]) < 0;
}

const DIR_SPECS = Object.freeze([
  { id: 'px', axis: 0, sign: 1, u: 2, v: 1, n: [1, 0, 0], shade: FACE_SHADE.px },
  { id: 'nx', axis: 0, sign: -1, u: 2, v: 1, n: [-1, 0, 0], shade: FACE_SHADE.nx },
  { id: 'py', axis: 1, sign: 1, u: 0, v: 2, n: [0, 1, 0], shade: FACE_SHADE.py },
  { id: 'ny', axis: 1, sign: -1, u: 0, v: 2, n: [0, -1, 0], shade: FACE_SHADE.ny },
  { id: 'pz', axis: 2, sign: 1, u: 0, v: 1, n: [0, 0, 1], shade: FACE_SHADE.pz },
  { id: 'nz', axis: 2, sign: -1, u: 0, v: 1, n: [0, 0, -1], shade: FACE_SHADE.nz },
].map((spec) => Object.freeze({
  ...spec,
  n: Object.freeze(spec.n),
  flipWinding: computeDirFlipWinding(spec.u, spec.v, spec.n),
})));

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function clampInt(v, lo, hi) {
  const n = Math.floor(Number(v) || 0);
  return n < lo ? lo : n > hi ? hi : n;
}

const SAMPLED_HEX_COLOR_RE = /^(?:#|0x)?([0-9a-f]{6})$/i;

function packRgbTriplet(rRaw, gRaw, bRaw) {
  const scale = rRaw <= 1 && gRaw <= 1 && bRaw <= 1 ? 255 : 1;
  const r = clampInt(Math.round(rRaw * scale), 0, 255);
  const g = clampInt(Math.round(gRaw * scale), 0, 255);
  const b = clampInt(Math.round(bRaw * scale), 0, 255);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function packSampledColor(value) {
  if (typeof value === 'number') {
    if (Number.isFinite(value)) return (value >>> 0) & 0x00ffffff;
    throw new TypeError('VoxelCraftGrid.set color callback must return a finite number');
  }
  if (typeof value === 'string') {
    const match = SAMPLED_HEX_COLOR_RE.exec(value.trim());
    if (match) return parseInt(match[1], 16);
    throw new TypeError('VoxelCraftGrid.set color callback must return a valid 6-digit hex color string');
  }
  if (typeof value === 'function') {
    throw new TypeError('VoxelCraftGrid.set color callback must return a color value, not a function');
  }
  if (value !== null && typeof value === 'object') {
    if (typeof value.then === 'function') {
      if (value instanceof Promise) {
        try {
          Promise.prototype.then.call(value, undefined, () => {});
        } catch {
          // Ignore incompatible Promise.prototype receivers; synchronous rejection follows.
        }
      }
      throw new TypeError('VoxelCraftGrid.set color callback must return synchronously, not a Promise or thenable');
    }
    if (Array.isArray(value) && value.length === 3) {
      const r = value[0];
      const g = value[1];
      const b = value[2];
      if (
        typeof r === 'number' && Number.isFinite(r) &&
        typeof g === 'number' && Number.isFinite(g) &&
        typeof b === 'number' && Number.isFinite(b)
      ) {
        return packRgbTriplet(r, g, b);
      }
    }
  }
  throw new TypeError('VoxelCraftGrid.set color callback must return a finite number, 6-digit hex string, or 3-element finite RGB array');
}

export function packColorHex(hexOrRgb) {
  if (typeof hexOrRgb === 'number' && Number.isFinite(hexOrRgb)) {
    return (hexOrRgb >>> 0) & 0x00ffffff;
  }
  if (typeof hexOrRgb === 'string') {
    const clean = hexOrRgb.trim().replace(/^#|^0x/i, '');
    const parsed = parseInt(clean, 16);
    if (Number.isFinite(parsed)) return (parsed >>> 0) & 0x00ffffff;
  }
  if (Array.isArray(hexOrRgb) && hexOrRgb.length >= 3) {
    return packRgbTriplet(hexOrRgb[0], hexOrRgb[1], hexOrRgb[2]);
  }
  return 0xb8afa0;
}

export function lerpColorHex(hexA, hexB, t) {
  const a = packColorHex(hexA);
  const b = packColorHex(hexB);
  const k = clamp01(t);
  const ar = (a >>> 16) & 0xff;
  const ag = (a >>> 8) & 0xff;
  const ab = a & 0xff;
  const br = (b >>> 16) & 0xff;
  const bg = (b >>> 8) & 0xff;
  const bb = b & 0xff;
  const r = clampInt(Math.round(ar + (br - ar) * k), 0, 255);
  const g = clampInt(Math.round(ag + (bg - ag) * k), 0, 255);
  const bl = clampInt(Math.round(ab + (bb - ab) * k), 0, 255);
  return ((r << 16) | (g << 8) | bl) >>> 0;
}

export function shadeColorHex(hex, factor, warmShift = 0) {
  const c = packColorHex(hex);
  const r = clampInt(Math.round(((c >>> 16) & 0xff) * factor + warmShift * 14), 0, 255);
  const g = clampInt(Math.round(((c >>> 8) & 0xff) * factor + warmShift * 5), 0, 255);
  const b = clampInt(Math.round((c & 0xff) * factor - warmShift * 10), 0, 255);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

/**
 * Compute 4-level ambient occlusion index (0 = deepest crevice, 3 = fully open)
 * from 2 edge neighbors + 1 diagonal corner neighbor in the face's outward plane.
 */
export function computeCornerAOIndex(side1, side2, corner) {
  if (side1 && side2) return 0;
  return 3 - (side1 + side2 + corner);
}

function deterministicHash(x, y, z, seed = 1) {
  let h = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// IDs occupy the high byte. Match channel names, not arbitrary words inside a
// legacy mixed finish such as brass_glass_glaze_gloss. Air remains index zero.
export function translucentMask(keys) {
  const mask = new Uint8Array(keys.length + 1);
  const translucent = /^(?:translucent(?:_.+)?|(?:slime_|ooze_)?gel|(?:ice_)?crystal|(?:emissive_|stained_)?glass|glass_window|water(?:_surface(?:_jet)?)?|amber_gem|frost_web)$/i;
  keys.forEach((key, i) => { mask[i + 1] = Number(translucent.test(key)); });
  return mask;
}

/**
 * High-craft 3D micro-voxel sculpting canvas with packed material+RGB cells,
 * organic/architectural sculpting primitives, and 26-neighbor AO greedy meshing.
 */
export class VoxelCraftGrid {
  /**
   * @param {number} dimX
   * @param {number} dimY
   * @param {number} dimZ
   * @param {object} [options]
   * @param {number} [options.voxelSizeMeters=0.04]
   * @param {string[]} [options.materialKeys=['matte_voxel']]
   */
  constructor(dimX, dimY, dimZ, options = {}) {
    this.dimX = clampInt(dimX, 2, 256);
    this.dimY = clampInt(dimY, 2, 256);
    this.dimZ = clampInt(dimZ, 2, 256);
    this.voxelSizeMeters = Math.max(0.005, Math.min(0.25, Number(options.voxelSizeMeters) || 0.04));
    this.materialKeys = Array.isArray(options.materialKeys) && options.materialKeys.length > 0
      ? [...options.materialKeys]
      : ['matte_voxel'];
    this._matIndexByKey = new Map(this.materialKeys.map((k, idx) => [k, idx + 1]));
    // 0 = empty; non-zero = ((matId & 0xFF) << 24) | (rgb & 0xFFFFFF)
    this.cells = new Uint32Array(this.dimX * this.dimY * this.dimZ);
    this._strideY = this.dimX * this.dimZ;
    this._strideZ = this.dimX;
  }

  _resolveMatId(matKeyOrIdx) {
    if (typeof matKeyOrIdx === 'number' && Number.isInteger(matKeyOrIdx)) {
      return clampInt(matKeyOrIdx, 1, Math.min(254, Math.max(1, this.materialKeys.length)));
    }
    const key = String(matKeyOrIdx || this.materialKeys[0]);
    if (this._matIndexByKey.has(key)) return this._matIndexByKey.get(key);
    if (this.materialKeys.length < 254) {
      this.materialKeys.push(key);
      const id = this.materialKeys.length;
      this._matIndexByKey.set(key, id);
      return id;
    }
    return 1;
  }

  inBounds(x, y, z) {
    return x >= 0 && x < this.dimX && y >= 0 && y < this.dimY && z >= 0 && z < this.dimZ;
  }

  _idx(x, y, z) {
    return y * this._strideY + z * this._strideZ + x;
  }

  get(x, y, z) {
    if (!this.inBounds(x, y, z)) return 0;
    return this.cells[this._idx(x, y, z)];
  }

  isSolid(x, y, z) {
    if (!this.inBounds(x, y, z)) return 0;
    return this.cells[this._idx(x, y, z)] !== 0 ? 1 : 0;
  }

  set(x, y, z, colorHex, matKey = 1) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (!this.inBounds(ix, iy, iz)) return;
    const rgb = typeof colorHex === 'function'
      ? packSampledColor(colorHex(ix === 0 ? 0 : ix, iy === 0 ? 0 : iy, iz === 0 ? 0 : iz))
      : packColorHex(colorHex);
    const matId = this._resolveMatId(matKey);
    this.cells[this._idx(ix, iy, iz)] = (((matId & 0xff) << 24) | rgb) >>> 0;
  }

  clear(x, y, z) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (!this.inBounds(ix, iy, iz)) return;
    this.cells[this._idx(ix, iy, iz)] = 0;
  }

  box(x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) {
    const ax = clampInt(Math.min(x0, x1), 0, this.dimX - 1);
    const bx = clampInt(Math.max(x0, x1), 0, this.dimX - 1);
    const ay = clampInt(Math.min(y0, y1), 0, this.dimY - 1);
    const by = clampInt(Math.max(y0, y1), 0, this.dimY - 1);
    const az = clampInt(Math.min(z0, z1), 0, this.dimZ - 1);
    const bz = clampInt(Math.max(z0, z1), 0, this.dimZ - 1);
    const matId = this._resolveMatId(matKey);
    const isFn = typeof colorHex === 'function';
    const fixedPacked = isFn ? 0 : ((((matId & 0xff) << 24) | packColorHex(colorHex)) >>> 0);
    for (let y = ay; y <= by; y += 1) {
      for (let z = az; z <= bz; z += 1) {
        const rowBase = y * this._strideY + z * this._strideZ;
        for (let x = ax; x <= bx; x += 1) {
          this.cells[rowBase + x] = isFn
            ? ((((matId & 0xff) << 24) | packColorHex(colorHex(x, y, z))) >>> 0)
            : fixedPacked;
        }
      }
    }
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    const ax = clampInt(Math.min(x0, x1), 0, this.dimX - 1);
    const bx = clampInt(Math.max(x0, x1), 0, this.dimX - 1);
    const ay = clampInt(Math.min(y0, y1), 0, this.dimY - 1);
    const by = clampInt(Math.max(y0, y1), 0, this.dimY - 1);
    const az = clampInt(Math.min(z0, z1), 0, this.dimZ - 1);
    const bz = clampInt(Math.max(z0, z1), 0, this.dimZ - 1);
    for (let y = ay; y <= by; y += 1) {
      for (let z = az; z <= bz; z += 1) {
        const rowBase = y * this._strideY + z * this._strideZ;
        for (let x = ax; x <= bx; x += 1) {
          this.cells[rowBase + x] = 0;
        }
      }
    }
  }

  ellipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) {
    const arx = Math.max(0.5, rx);
    const ary = Math.max(0.5, ry);
    const arz = Math.max(0.5, rz);
    const x0 = clampInt(Math.floor(cx - arx), 0, this.dimX - 1);
    const x1 = clampInt(Math.ceil(cx + arx), 0, this.dimX - 1);
    const y0 = clampInt(Math.floor(cy - ary), 0, this.dimY - 1);
    const y1 = clampInt(Math.ceil(cy + ary), 0, this.dimY - 1);
    const z0 = clampInt(Math.floor(cz - arz), 0, this.dimZ - 1);
    const z1 = clampInt(Math.ceil(cz + arz), 0, this.dimZ - 1);
    const isFn = typeof colorHex === 'function';
    for (let y = y0; y <= y1; y += 1) {
      const dy = (y - cy) / ary;
      for (let z = z0; z <= z1; z += 1) {
        const dz = (z - cz) / arz;
        for (let x = x0; x <= x1; x += 1) {
          const dx = (x - cx) / arx;
          if (dx * dx + dy * dy + dz * dz <= 1.0) {
            this.set(x, y, z, isFn ? packColorHex(colorHex(x, y, z, dx, dy, dz)) : colorHex, matKey);
          }
        }
      }
    }
  }

  /**
   * Sculpt a smooth curved, tapered organic body/neck/tail/trunk along a polyline of
   * control points `[{ x, y, z, rx, ry?, rz?, color? }]`.
   *
   * Legacy default behavior preserves implicit `r` / `rx` fallback for existing assets.
   * Opt-in `options.frame`, `options.section`, `options.mode === 'profile_sweep'`, or
   * `options.requireExplicitRadii === true` enforces explicit cross-section/3-axis radii.
   */
  sculptTaperedSpine(points, options = {}) {
    if (options && (options.mode === 'profile_sweep' || options.frame !== undefined || options.section !== undefined)) {
      return runSpineProfileSweep(this, points, {
        ...options,
        requireExplicitRadii: options.requireExplicitRadii ?? true,
      });
    }
    if (options && options.requireExplicitRadii === true) {
      validateExplicitThreeAxisRadii(points);
    }
    if (!Array.isArray(points) || points.length < 2) return;
    const matKey = options.matKey ?? 1;
    const stepsPerSeg = Math.max(4, clampInt(options.stepsPerSeg ?? 14, 4, 48));
    const colorFn = typeof options.colorFn === 'function' ? options.colorFn : null;
    const defaultColor = options.color ?? 0x9aa4b0;

    for (let seg = 0; seg < points.length - 1; seg += 1) {
      const a = points[seg];
      const b = points[seg + 1];
      for (let s = 0; s <= stepsPerSeg; s += 1) {
        const t = s / stepsPerSeg;
        const globalT = (seg + t) / (points.length - 1);
        const cx = a.x + (b.x - a.x) * t;
        const cy = a.y + (b.y - a.y) * t;
        const cz = a.z + (b.z - a.z) * t;
        const rx = Math.max(0.55, (a.rx ?? a.r ?? 1.5) + ((b.rx ?? b.r ?? 1.5) - (a.rx ?? a.r ?? 1.5)) * t);
        const ry = Math.max(0.55, (a.ry ?? a.rx ?? a.r ?? 1.5) + ((b.ry ?? b.rx ?? b.r ?? 1.5) - (a.ry ?? a.rx ?? a.r ?? 1.5)) * t);
        const rz = Math.max(0.55, (a.rz ?? a.rx ?? a.r ?? 1.5) + ((b.rz ?? b.rx ?? b.r ?? 1.5) - (a.rz ?? a.rx ?? a.r ?? 1.5)) * t);
        const segCol = a.color !== undefined && b.color !== undefined
          ? lerpColorHex(a.color, b.color, t)
          : (a.color ?? b.color ?? defaultColor);
        this.ellipsoid(
          cx,
          cy,
          cz,
          rx,
          ry,
          rz,
          colorFn ? (x, y, z, dx, dy, dz) => colorFn(x, y, z, globalT, dx, dy, dz) : segCol,
          matKey
        );
      }
    }
  }

  /**
   * Sweep explicit cross-sections along a 3D centerline using a rotation-minimizing
   * (parallel_transport), Frenet, or horizontal world_y frame. Enforces explicit radii
   * by default so wide torsos never vertically swallow slender necks.
   */
  sweepProfile(path, options = {}) {
    return runSpineProfileSweep(this, path, options);
  }

  /**
   * Strict 1-voxel-thick horizontal cross-section loft along Y (zero vertical ry bloat).
   */
  loftY(y0, y1, profileFn, options = {}) {
    return runSpineLoftY(this, y0, y1, profileFn, options);
  }

  /**
   * Meter-space strict 1-voxel-thick horizontal cross-section loft along Y.
   */
  loftYM(y0M, y1M, profileFn, options = {}) {
    return runSpineLoftYM(this, y0M, y1M, profileFn, options);
  }

  /**
   * True 3D perpendicular-disk swept tapered capsule along p0 -> p1.
   */
  sculptCapsule(p0, p1, r0, r1, options = {}) {
    return runSpineSweepCapsule(this, p0, p1, r0, r1, options);
  }

  /**
   * Sculpt a true 1-voxel-thin curved fin, forked tail, dragon wing membrane, leaf, or cape ribbon.
   * Eliminates 70cm-thick solid tofu wings and clumsy stubby fins!
   */
  sculptThinMembrane(pA, pB, pC, options = {}) {
    const color = options.color ?? 0x8ec5e6;
    const edgeColor = options.edgeColor ?? shadeColorHex(color, 1.14, 0.3);
    const matKey = options.matKey ?? 1;
    const thickness = clampInt(options.thickness ?? 1, 1, 2);
    const steps = Math.max(12, clampInt(options.steps ?? 28, 8, 96));

    for (let i = 0; i <= steps; i += 1) {
      const u = i / steps;
      for (let j = 0; j <= steps - i; j += 1) {
        const v = j / steps;
        const w = 1 - u - v;
        if (w < 0) continue;
        const x = pA.x * w + pB.x * u + pC.x * v;
        const y = pA.y * w + pB.y * u + pC.y * v;
        const z = pA.z * w + pB.z * u + pC.z * v;
        const isEdge = u < 0.09 || v < 0.09 || w < 0.09;
        const col = typeof options.colorFn === 'function'
          ? packColorHex(options.colorFn(u, v, w, isEdge))
          : (isEdge ? edgeColor : lerpColorHex(color, edgeColor, u * 0.35));
        this.set(x, y, z, col, matKey);
        if (thickness === 2) {
          this.set(x, y + 1, z, col, matKey);
        }
      }
    }
  }

  /**
   * Sculpt an airy, overhanging multi-tier foliage crown with sunlit crown tips,
   * deep shaded underside, and real internal gaps (destroying cube/lollipop trees!).
   */
  sculptLayeredCanopy(cx, cy, cz, rx, ry, rz, options = {}) {
    const seed = options.seed ?? 17;
    const matKey = options.matKey ?? 'foliage';
    const baseHex = options.baseColor ?? 0x4b7d3b;
    const highlightHex = options.highlightColor ?? shadeColorHex(baseHex, 1.24, 0.5);
    const shadowHex = options.shadowColor ?? shadeColorHex(baseHex, 0.68, -0.4);
    const accentHex = options.accentColor ?? null;
    const clusters = Math.max(4, clampInt(options.clusters ?? 7, 3, 14));

    for (let c = 0; c < clusters; c += 1) {
      const ang = (c / clusters) * Math.PI * 2 + deterministicHash(c, 1, 2, seed) * 0.7;
      const dist = c === 0 ? 0 : (0.38 + deterministicHash(c, 3, 4, seed) * 0.34);
      const subX = cx + Math.cos(ang) * rx * dist;
      const subY = cy + (c === 0 ? ry * 0.28 : (deterministicHash(c, 5, 6, seed) - 0.55) * ry * 0.7);
      const subZ = cz + Math.sin(ang) * rz * dist;
      const srx = rx * (c === 0 ? 0.62 : 0.46 + deterministicHash(c, 7, 8, seed) * 0.22);
      const sry = ry * (c === 0 ? 0.56 : 0.40 + deterministicHash(c, 9, 10, seed) * 0.20);
      const srz = rz * (c === 0 ? 0.62 : 0.46 + deterministicHash(c, 11, 12, seed) * 0.22);

      const x0 = clampInt(Math.floor(subX - srx), 0, this.dimX - 1);
      const x1 = clampInt(Math.ceil(subX + srx), 0, this.dimX - 1);
      const y0 = clampInt(Math.floor(subY - sry), 0, this.dimY - 1);
      const y1 = clampInt(Math.ceil(subY + sry), 0, this.dimY - 1);
      const z0 = clampInt(Math.floor(subZ - srz), 0, this.dimZ - 1);
      const z1 = clampInt(Math.ceil(subZ + srz), 0, this.dimZ - 1);

      for (let y = y0; y <= y1; y += 1) {
        const dy = (y - subY) / Math.max(0.5, sry);
        for (let z = z0; z <= z1; z += 1) {
          const dz = (z - subZ) / Math.max(0.5, srz);
          for (let x = x0; x <= x1; x += 1) {
            const dx = (x - subX) / Math.max(0.5, srx);
            const r2 = dx * dx + dy * dy + dz * dz;
            if (r2 > 1.0) continue;
            // Airy scalloped boundary: carve small organic notches near outer shell
            const h = deterministicHash(x, y, z, seed + c * 13);
            if (r2 > 0.72 && h < 0.34) continue;
            const heightRatio = clamp01((y - (cy - ry)) / Math.max(1, ry * 2));
            let col = heightRatio > 0.64
              ? lerpColorHex(baseHex, highlightHex, (heightRatio - 0.64) / 0.36)
              : lerpColorHex(shadowHex, baseHex, heightRatio / 0.64);
            if (accentHex && r2 > 0.58 && heightRatio > 0.45 && h > 0.89) {
              col = accentHex;
            }
            this.set(x, y, z, col, matKey);
          }
        }
      }
    }
  }

  /**
   * Sculpt a true full-height pitched gable roof scaling mathematically with span
   * (NEVER caps at a hardcoded 6 steps!), with overhanging eaves, stepped shingle
   * banding, gable end fill, bargeboards, and ridge beam.
   */
  sculptPitchedGableRoof({
    x0,
    x1,
    yBase,
    z0,
    z1,
    overhang = 2,
    pitchSlope = 0.65,
    ridgeAlongZ = true,
    shinglePrimary = 0x7c4a32,
    shingleSecondary = 0x673c28,
    trimColor = 0x4c3423,
    gableFillColor = 0xd6cab4,
    roofMat = 'roof',
    wallMat = 'wall',
    trimMat = 'timber',
  }) {
    const minX = Math.min(x0, x1);
    const maxX = Math.max(x0, x1);
    const minZ = Math.min(z0, z1);
    const maxZ = Math.max(z0, z1);
    const span = ridgeAlongZ ? (maxX - minX) : (maxZ - minZ);
    const halfSpan = Math.ceil(span / 2);
    const totalRise = Math.max(4, Math.round((halfSpan + overhang) * pitchSlope));

    for (let step = 0; step <= totalRise; step += 1) {
      const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhang));
      const y = yBase + step;
      if (y >= this.dimY) break;
      const shingleCol = step % 2 === 0 ? shinglePrimary : shingleSecondary;

      if (ridgeAlongZ) {
        const lx = minX - overhang + inset;
        const rx = maxX + overhang - inset;
        if (lx > rx) break;
        // Fill interior gable end triangles cleanly
        if (lx + 1 <= rx - 1 && inset >= overhang) {
          this.box(Math.max(minX, lx + 1), y, minZ, Math.min(maxX, rx - 1), y, minZ, gableFillColor, wallMat);
          this.box(Math.max(minX, lx + 1), y, maxZ, Math.min(maxX, rx - 1), y, maxZ, gableFillColor, wallMat);
        }
        // Outer pitched roof shell (2 voxels thick for crisp eave underside)
        const ez0 = minZ - overhang;
        const ez1 = maxZ + overhang;
        for (let z = ez0; z <= ez1; z += 1) {
          const isBarge = z === ez0 || z === ez1;
          const col = isBarge ? trimColor : shingleCol;
          const mat = isBarge ? trimMat : roofMat;
          this.set(lx, y, z, col, mat);
          this.set(rx, y, z, col, mat);
          if (lx + 1 <= rx) this.set(lx + 1, y, z, shingleCol, roofMat);
          if (rx - 1 >= lx) this.set(rx - 1, y, z, shingleCol, roofMat);
        }
        if (rx - lx <= 2) {
          this.box(lx, y, ez0, rx, y, ez1, trimColor, trimMat);
          break;
        }
      } else {
        const lz = minZ - overhang + inset;
        const rz = maxZ + overhang - inset;
        if (lz > rz) break;
        if (lz + 1 <= rz - 1 && inset >= overhang) {
          this.box(minX, y, Math.max(minZ, lz + 1), minX, y, Math.min(maxZ, rz - 1), gableFillColor, wallMat);
          this.box(maxX, y, Math.max(minZ, lz + 1), maxX, y, Math.min(maxZ, rz - 1), gableFillColor, wallMat);
        }
        const ex0 = minX - overhang;
        const ex1 = maxX + overhang;
        for (let x = ex0; x <= ex1; x += 1) {
          const isBarge = x === ex0 || x === ex1;
          const col = isBarge ? trimColor : shingleCol;
          const mat = isBarge ? trimMat : roofMat;
          this.set(x, y, lz, col, mat);
          this.set(x, y, rz, col, mat);
          if (lz + 1 <= rz) this.set(x, y, lz + 1, shingleCol, roofMat);
          if (rz - 1 >= lz) this.set(x, y, rz - 1, shingleCol, roofMat);
        }
        if (rz - lz <= 2) {
          this.box(ex0, y, lz, ex1, y, rz, trimColor, trimMat);
          break;
        }
      }
    }
  }

  /**
   * Sculpt a recessed window with dark/warm glowing glass pocket, timber cross-mullions,
   * projecting sill, and optional side shutters (zero flat painted stickers!).
   */
  sculptRecessedWindow({
    axis = 'z',
    sign = 1,
    wallCoord,
    uCenter,
    yBottom,
    width = 4,
    height = 5,
    frameColor = 0x4b3322,
    glassColor = 0xe8b566,
    shutterColor = 0x3b5946,
    frameMat = 'timber',
    glassMat = 'emissive_glass',
  }) {
    const halfW = Math.floor(width / 2);
    const u0 = uCenter - halfW;
    const u1 = u0 + width - 1;
    const y0 = yBottom;
    const y1 = yBottom + height - 1;

    const place = (u, y, depthOffset, col, mat) => {
      const wCoord = wallCoord + depthOffset * sign;
      if (axis === 'z') this.set(u, y, wCoord, col, mat);
      else this.set(wCoord, y, u, col, mat);
    };
    const carve = (u, y, depthOffset) => {
      const wCoord = wallCoord + depthOffset * sign;
      if (axis === 'z') this.clear(u, y, wCoord);
      else this.clear(wCoord, y, u);
    };

    // Carve recess on outer wall face & place inner recessed glass pane
    for (let y = y0; y <= y1; y += 1) {
      for (let u = u0; u <= u1; u += 1) {
        carve(u, y, 0);
        const isMullion = u === uCenter || y === Math.floor((y0 + y1) / 2);
        place(u, y, -1, isMullion ? frameColor : glassColor, isMullion ? frameMat : glassMat);
      }
    }
    // Outer lintel & projecting sill
    for (let u = u0 - 1; u <= u1 + 1; u += 1) {
      place(u, y1 + 1, 1, frameColor, frameMat);
      place(u, y0 - 1, 1, frameColor, frameMat);
    }
    // Side shutters
    if (shutterColor !== null) {
      for (let y = y0; y <= y1; y += 1) {
        place(u0 - 1, y, 1, shutterColor, frameMat);
        place(u1 + 1, y, 1, shutterColor, frameMat);
      }
    }
  }

  /**
   * Sculpt a real tapered blade with fuller groove, beveled cutting edges, and sharp tip
   * along +Y (eliminating 4-parallel-stick swords!).
   */
  sculptTaperedBlade({
    cx,
    cz,
    yStart,
    yTip,
    baseHalfW = 3,
    edgeColor = 0xdce4ee,
    coreColor = 0x9aa8ba,
    fullerColor = 0x627082,
    matKey = 'metal',
  }) {
    const len = Math.max(4, yTip - yStart);
    for (let y = yStart; y <= yTip; y += 1) {
      const t = (y - yStart) / len;
      const taper = t < 0.72 ? (1.0 - t * 0.22) : Math.max(0.0, (1.0 - t) / 0.28 * 0.84);
      const halfW = Math.round(baseHalfW * taper);
      if (halfW <= 0) {
        this.set(cx, y, cz, edgeColor, matKey);
        continue;
      }
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const absDx = Math.abs(dx);
        const isEdge = absDx === halfW;
        const isFuller = absDx === 0 && t > 0.08 && t < 0.65;
        const col = isEdge ? edgeColor : isFuller ? fullerColor : coreColor;
        this.set(cx + dx, y, cz, col, matKey);
        // Thicker diamond spine at center only (chamfered edge stays 1 voxel thin!)
        if (!isEdge && !isFuller && absDx <= Math.max(0, halfW - 1)) {
          this.set(cx + dx, y, cz + 1, coreColor, matKey);
          this.set(cx + dx, y, cz - 1, coreColor, matKey);
        }
      }
    }
  }

  /**
   * 6-neighbor connectivity pruning.
   * - `policy: 'ground'` keeps components touching the lowest occupied Y layer (buildings/furniture).
   * - `policy: 'largest_component'` keeps the main body component without forcing swimming fish
   *   or flying creatures to grow fake standing legs at y=0!
   */
  pruneFloatingVoxels(options = {}) {
    const policy = options.policy || 'largest_component';
    const total = this.cells.length;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let minY = this.dimY;
    let solidCount = 0;

    for (let y = 0; y < this.dimY; y += 1) {
      for (let z = 0; z < this.dimZ; z += 1) {
        const base = y * this._strideY + z * this._strideZ;
        for (let x = 0; x < this.dimX; x += 1) {
          if (this.cells[base + x] !== 0) {
            solidCount += 1;
            if (y < minY) minY = y;
          }
        }
      }
    }
    if (solidCount === 0) return { kept: 0, pruned: 0 };

    const components = [];
    for (let y = 0; y < this.dimY; y += 1) {
      for (let z = 0; z < this.dimZ; z += 1) {
        for (let x = 0; x < this.dimX; x += 1) {
          const startIdx = this._idx(x, y, z);
          if (this.cells[startIdx] === 0 || visited[startIdx]) continue;
          let head = 0;
          let tail = 0;
          let touchesBase = false;
          const indices = [];
          visited[startIdx] = 1;
          queue[tail++] = startIdx;

          while (head < tail) {
            const cur = queue[head++];
            indices.push(cur);
            const cy = Math.floor(cur / this._strideY);
            const rem = cur - cy * this._strideY;
            const cz = Math.floor(rem / this._strideZ);
            const cx = rem - cz * this._strideZ;
            if (cy <= minY + 1) touchesBase = true;

            const neighbors = [
              cx > 0 ? cur - 1 : -1,
              cx + 1 < this.dimX ? cur + 1 : -1,
              cz > 0 ? cur - this._strideZ : -1,
              cz + 1 < this.dimZ ? cur + this._strideZ : -1,
              cy > 0 ? cur - this._strideY : -1,
              cy + 1 < this.dimY ? cur + this._strideY : -1,
            ];
            for (let n = 0; n < 6; n += 1) {
              const ni = neighbors[n];
              if (ni >= 0 && !visited[ni] && this.cells[ni] !== 0) {
                visited[ni] = 1;
                queue[tail++] = ni;
              }
            }
          }
          components.push({ indices, touchesBase });
        }
      }
    }

    let keptSet = new Set();
    if (policy === 'ground') {
      for (const comp of components) {
        if (comp.touchesBase) {
          for (const idx of comp.indices) keptSet.add(idx);
        }
      }
      if (keptSet.size === 0 && components.length > 0) {
        components.sort((a, b) => b.indices.length - a.indices.length);
        for (const idx of components[0].indices) keptSet.add(idx);
      }
    } else {
      components.sort((a, b) => b.indices.length - a.indices.length);
      if (components.length > 0) {
        for (const idx of components[0].indices) keptSet.add(idx);
      }
    }

    let pruned = 0;
    for (let i = 0; i < total; i += 1) {
      if (this.cells[i] !== 0 && !keptSet.has(i)) {
        this.cells[i] = 0;
        pruned += 1;
      }
    }
    return { kept: keptSet.size, pruned };
  }

  /**
   * Downsample this grid for LOD1 (step=2) or LOD2 (step=4) using modal color voting.
   */
  downsample(step = 2) {
    const s = Math.max(1, clampInt(step, 1, 8));
    if (s === 1) return this;
    const nx = Math.max(2, Math.ceil(this.dimX / s));
    const ny = Math.max(2, Math.ceil(this.dimY / s));
    const nz = Math.max(2, Math.ceil(this.dimZ / s));
    const out = new VoxelCraftGrid(nx, ny, nz, {
      voxelSizeMeters: this.voxelSizeMeters * s,
      materialKeys: this.materialKeys,
    });

    for (let y = 0; y < ny; y += 1) {
      for (let z = 0; z < nz; z += 1) {
        for (let x = 0; x < nx; x += 1) {
          let bestVal = 0;
          let count = 0;
          for (let dy = 0; dy < s; dy += 1) {
            for (let dz = 0; dz < s; dz += 1) {
              for (let dx = 0; dx < s; dx += 1) {
                const v = this.get(x * s + dx, y * s + dy, z * s + dz);
                if (v !== 0) {
                  count += 1;
                  if (bestVal === 0 || (dy === 0 && dz === 0)) bestVal = v;
                }
              }
            }
          }
          if (count >= Math.max(1, Math.floor((s * s * s) * 0.28))) {
            out.cells[out._idx(x, y, z)] = bestVal;
          }
        }
      }
    }
    return out;
  }

  /**
   * Build AO-aware greedy-meshed geometry buffers grouped by material channel.
   * Zero extra vertices for 26-neighbor 4-corner Baked Vertex AO + diagonal flip
   * + directional & height-grounding color shading!
   */
  meshWithBakedAO(options = {}) {
    const lodStep = Math.max(1, clampInt(options.lodStep ?? 1, 1, 8));
    const grid = lodStep > 1 ? this.downsample(lodStep) : this;
    const vs = grid.voxelSizeMeters;
    const aoStrength = clamp01(options.aoStrength ?? 1.0);
    const heightGroundShade = clamp01(options.heightGroundShade ?? 0.10);
    const pivotOrigin = options.pivotOrigin || 'feet_bottom_center';

    // Find tight occupied voxel bounds for exact bottom-center pivot placement
    let minVX = grid.dimX;
    let minVY = grid.dimY;
    let minVZ = grid.dimZ;
    let maxVX = -1;
    let maxVY = -1;
    let maxVZ = -1;
    const distinctColors = new Set();
    let solidVoxels = 0;

    for (let y = 0; y < grid.dimY; y += 1) {
      for (let z = 0; z < grid.dimZ; z += 1) {
        const base = y * grid._strideY + z * grid._strideZ;
        for (let x = 0; x < grid.dimX; x += 1) {
          const val = grid.cells[base + x];
          if (val !== 0) {
            solidVoxels += 1;
            distinctColors.add(val & 0x00ffffff);
            if (x < minVX) minVX = x;
            if (y < minVY) minVY = y;
            if (z < minVZ) minVZ = z;
            if (x > maxVX) maxVX = x;
            if (y > maxVY) maxVY = y;
            if (z > maxVZ) maxVZ = z;
          }
        }
      }
    }

    if (solidVoxels === 0) {
      return {
        buffers: [],
        children: [],
        bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } },
        stats: {
          vertexCount: 0,
          triangleCount: 0,
          quadCount: 0,
          rawExposedFaceCount: 0,
          drawCalls: 0,
          solidVoxels: 0,
          distinctColorCount: 0,
          hasBakedAO: true,
          aoModulatedVertexRatio: 0,
          greedyCompressionRatio: 1,
          voxelSizeMeters: vs,
        },
      };
    }

    const offX = -((minVX + maxVX + 1) * 0.5) * vs;
    const offY = pivotOrigin === 'feet_bottom_center' ? -(minVY * vs) : -((minVY + maxVY + 1) * 0.5) * vs;
    const offZ = -((minVZ + maxVZ + 1) * 0.5) * vs;
    const spanY = Math.max(1, maxVY - minVY + 1);

    // Per-material output buckets
    const buckets = new Map();
    const getBucket = (matId) => {
      if (!buckets.has(matId)) {
        const key = grid.materialKeys[matId - 1] || 'matte_voxel';
        buckets.set(matId, {
          materialKey: key,
          positions: [],
          normals: [],
          colors: [],
          indices: [],
          quadCount: 0,
        });
      }
      return buckets.get(matId);
    };

    const dims = [grid.dimX, grid.dimY, grid.dimZ];
    let rawExposedFaceCount = 0;
    let totalAoVertices = 0;
    let modulatedAoVertices = 0;

    const transparent = translucentMask(grid.materialKeys);
    const sampleAt = (coord) => {
      const neighbor = grid.get(coord[0], coord[1], coord[2]);
      return neighbor !== 0 && !transparent[neighbor >>> 24];
    };

    for (const dir of DIR_SPECS) {
      const dAxis = dir.axis;
      const uAxis = dir.u;
      const vAxis = dir.v;
      const dimD = dims[dAxis];
      const dimU = dims[uAxis];
      const dimV = dims[vAxis];
      const maskKey = new Uint32Array(dimU * dimV);
      const maskAO = new Uint8Array(dimU * dimV);
      const maskRaw = new Uint32Array(dimU * dimV);
      const planeOffset = dir.sign > 0 ? 1 : 0;

      const c = [0, 0, 0];
      const nPos = [0, 0, 0];
      const probe = [0, 0, 0];

      for (let d = 0; d < dimD; d += 1) {
        maskKey.fill(0);
        let anyFace = false;

        for (let v = 0; v < dimV; v += 1) {
          for (let u = 0; u < dimU; u += 1) {
            c[dAxis] = d;
            c[uAxis] = u;
            c[vAxis] = v;
            const vox = grid.get(c[0], c[1], c[2]);
            if (vox === 0) continue;

            nPos[0] = c[0];
            nPos[1] = c[1];
            nPos[2] = c[2];
            nPos[dAxis] = d + dir.sign;
            const neighbor = grid.get(nPos[0], nPos[1], nPos[2]);
            // Only the opaque side owns a mixed interface. A gel shell cannot hide its core.
            if (neighbor && (transparent[vox >>> 24] || !transparent[neighbor >>> 24])) continue;

            rawExposedFaceCount += 1;
            anyFace = true;

            // Sample 8 coplanar neighbors in the outward slice for 26-neighbor 4-corner AO
            const sampleOffset = (du, dv) => {
              probe[0] = nPos[0];
              probe[1] = nPos[1];
              probe[2] = nPos[2];
              probe[uAxis] += du;
              probe[vAxis] += dv;
              return sampleAt(probe);
            };
            const nMU = sampleOffset(-1, 0);
            const nPU = sampleOffset(1, 0);
            const nMV = sampleOffset(0, -1);
            const nPV = sampleOffset(0, 1);
            const c00 = sampleOffset(-1, -1);
            const c10 = sampleOffset(1, -1);
            const c11 = sampleOffset(1, 1);
            const c01 = sampleOffset(-1, 1);

            const ao00 = computeCornerAOIndex(nMU, nMV, c00);
            const ao10 = computeCornerAOIndex(nPU, nMV, c10);
            const ao11 = computeCornerAOIndex(nPU, nPV, c11);
            const ao01 = computeCornerAOIndex(nMU, nPV, c01);

            const cell = v * dimU + u;
            maskKey[cell] = vox;
            maskAO[cell] = ao00 | (ao10 << 2) | (ao11 << 4) | (ao01 << 6);
            maskRaw[cell] = vox;
          }
        }

        if (!anyFace) continue;

        const planeCoord = d + planeOffset;
        for (let v = 0; v < dimV; v += 1) {
          for (let u = 0; u < dimU; ) {
            const cell = v * dimU + u;
            const key = maskKey[cell];
            if (key === 0) {
              u += 1;
              continue;
            }
            const aoPacked = maskAO[cell];
            const rawVox = maskRaw[cell];

            // Only merge along U/V when BOTH color+material AND all 4 AO corners match identically
            let w = 1;
            while (u + w < dimU && maskKey[cell + w] === key && maskAO[cell + w] === aoPacked) {
              w += 1;
            }
            let h = 1;
            outerH: while (v + h < dimV) {
              const row = (v + h) * dimU + u;
              for (let ku = 0; ku < w; ku += 1) {
                if (maskKey[row + ku] !== key || maskAO[row + ku] !== aoPacked) {
                  break outerH;
                }
              }
              h += 1;
            }

            for (let dh = 0; dh < h; dh += 1) {
              const row = (v + dh) * dimU + u;
              for (let dw = 0; dw < w; dw += 1) {
                maskKey[row + dw] = 0;
              }
            }

            const p0 = [0, 0, 0];
            const p1 = [0, 0, 0];
            const p2 = [0, 0, 0];
            const p3 = [0, 0, 0];
            p0[dAxis] = planeCoord; p0[uAxis] = u;     p0[vAxis] = v;
            p1[dAxis] = planeCoord; p1[uAxis] = u + w; p1[vAxis] = v;
            p2[dAxis] = planeCoord; p2[uAxis] = u + w; p2[vAxis] = v + h;
            p3[dAxis] = planeCoord; p3[uAxis] = u;     p3[vAxis] = v + h;

            const corners = [p0, p1, p2, p3];
            for (const pt of corners) {
              pt[0] = pt[0] * vs + offX;
              pt[1] = pt[1] * vs + offY;
              pt[2] = pt[2] * vs + offZ;
            }

            const matId = (rawVox >>> 24) & 0xff;
            const bucket = getBucket(matId);
            const isEmissive = bucket.materialKey.toLowerCase().includes('emissive') ||
              bucket.materialKey.toLowerCase().includes('glow') ||
              bucket.materialKey.toLowerCase().includes('lantern');

            const rBase = ((rawVox >>> 16) & 0xff) / 255;
            const gBase = ((rawVox >>> 8) & 0xff) / 255;
            const bBase = (rawVox & 0xff) / 255;

            const aoVals = [
              1 - (1 - AO_CURVE[aoPacked & 0x03]) * aoStrength,
              1 - (1 - AO_CURVE[(aoPacked >>> 2) & 0x03]) * aoStrength,
              1 - (1 - AO_CURVE[(aoPacked >>> 4) & 0x03]) * aoStrength,
              1 - (1 - AO_CURVE[(aoPacked >>> 6) & 0x03]) * aoStrength,
            ];

            const baseVert = bucket.positions.length / 3;
            for (let ci = 0; ci < 4; ci += 1) {
              const pt = corners[ci];
              bucket.positions.push(pt[0], pt[1], pt[2]);
              bucket.normals.push(dir.n[0], dir.n[1], dir.n[2]);

              const ao = isEmissive ? 1.0 : aoVals[ci];
              totalAoVertices += 1;
              if (ao < 0.995) modulatedAoVertices += 1;

              // Subtle height grounding: base slightly richer, crown slightly brighter
              const yNorm = clamp01((pt[1] - (minVY * vs + offY)) / Math.max(0.01, spanY * vs));
              const hFactor = isEmissive ? 1.0 : (1.0 - heightGroundShade + heightGroundShade * yNorm);
              const sr = isEmissive ? 1.0 : dir.shade[0];
              const sg = isEmissive ? 1.0 : dir.shade[1];
              const sb = isEmissive ? 1.0 : dir.shade[2];

              bucket.colors.push(
                clamp01(rBase * sr * ao * hFactor),
                clamp01(gBase * sg * ao * hFactor),
                clamp01(bBase * sb * ao * hFactor)
              );
            }

            // Precomputed outward-facing CCW winding (dot(cross(e_u, e_v), n) < 0) + AO diagonal flip
            const flipWinding = dir.flipWinding;
            const flipDiag = aoVals[0] + aoVals[2] > aoVals[1] + aoVals[3];

            if (!flipWinding) {
              if (flipDiag) {
                bucket.indices.push(baseVert, baseVert + 1, baseVert + 2, baseVert, baseVert + 2, baseVert + 3);
              } else {
                bucket.indices.push(baseVert + 1, baseVert + 2, baseVert + 3, baseVert + 1, baseVert + 3, baseVert);
              }
            } else {
              if (flipDiag) {
                bucket.indices.push(baseVert, baseVert + 2, baseVert + 1, baseVert, baseVert + 3, baseVert + 2);
              } else {
                bucket.indices.push(baseVert + 1, baseVert + 3, baseVert + 2, baseVert + 1, baseVert, baseVert + 3);
              }
            }
            bucket.quadCount += 1;
            u += w;
          }
        }
      }
    }

    const buffers = [];
    const children = [];
    let totalVertices = 0;
    let totalTriangles = 0;
    let totalQuads = 0;

    for (const bucket of buckets.values()) {
      if (bucket.positions.length === 0) continue;
      const positions = new Float32Array(bucket.positions);
      const normals = new Float32Array(bucket.normals);
      const colors = new Float32Array(bucket.colors);
      const vCount = positions.length / 3;
      const indices = vCount > 65535 ? new Uint32Array(bucket.indices) : new Uint16Array(bucket.indices);
      const triCount = indices.length / 3;

      totalVertices += vCount;
      totalTriangles += triCount;
      totalQuads += bucket.quadCount;

      buffers.push({
        materialKey: bucket.materialKey,
        positions,
        normals,
        colors,
        indices,
        vertexCount: vCount,
        quadCount: bucket.quadCount,
        triangleCount: triCount,
      });

      children.push({
        isObject3D: true,
        isMesh: true,
        type: 'Mesh',
        name: `voxel_craft_${bucket.materialKey}`,
        materialKey: bucket.materialKey,
        sharedMaterialKey: bucket.materialKey,
        geometry: {
          attributes: {
            position: { array: positions, itemSize: 3, count: vCount },
            normal: { array: normals, itemSize: 3, count: vCount },
            color: { array: colors, itemSize: 3, count: vCount },
          },
          index: { array: indices, count: indices.length },
          vertexCount: vCount,
          quadCount: bucket.quadCount,
          dispose() {},
        },
        castShadow: true,
        receiveShadow: true,
      });
    }

    const bounds = {
      min: {
        x: +(minVX * vs + offX).toFixed(4),
        y: +(minVY * vs + offY).toFixed(4),
        z: +(minVZ * vs + offZ).toFixed(4),
      },
      max: {
        x: +((maxVX + 1) * vs + offX).toFixed(4),
        y: +((maxVY + 1) * vs + offY).toFixed(4),
        z: +((maxVZ + 1) * vs + offZ).toFixed(4),
      },
    };

    const greedyCompressionRatio = rawExposedFaceCount > 0 ? +(totalQuads / rawExposedFaceCount).toFixed(4) : 1;
    const aoModulatedVertexRatio = totalAoVertices > 0 ? +(modulatedAoVertices / totalAoVertices).toFixed(4) : 0;

    return {
      buffers,
      children,
      bounds,
      stats: Object.freeze({
        vertexCount: totalVertices,
        triangleCount: totalTriangles,
        quadCount: totalQuads,
        rawExposedFaceCount,
        drawCalls: buffers.length,
        solidVoxels,
        distinctColorCount: distinctColors.size,
        hasBakedAO: true,
        aoModulatedVertexRatio,
        greedyCompressionRatio,
        voxelSizeMeters: vs,
      }),
    };
  }
}

// Observe only the handle actually returned by a synchronous offline builder.
// Wrappers may spread the handle, but retain its object3D. Never retain grids
// in the live gallery or conflate a nested accessory with the exported root.
let exportGrids;
export function inspectBuiltGrid(build, inspect) {
  const previous = exportGrids;
  exportGrids = new WeakMap();
  try {
    const handle = build();
    const grid = exportGrids.get(handle?.object3D);
    if (grid) inspect(grid);
    return handle;
  } finally {
    exportGrids = previous;
  }
}

/**
 * Convenience helper turning a VoxelCraftGrid directly into a contract-compliant
 * BuiltAssetHandle (supporting lodLevel 0/1/2 + idempotent dispose).
 */
export function buildCraftAssetHandle(assetId, grid, options = {}) {
  let disposed = false;
  const lodLevel = clampInt(options.lodLevel ?? 0, 0, 2);
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = grid.meshWithBakedAO({
    lodStep,
    aoStrength: options.aoStrength ?? 1.0,
    heightGroundShade: options.heightGroundShade ?? 0.10,
    pivotOrigin: options.pivotOrigin || 'feet_bottom_center',
  });

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${assetId}_craft_v2`,
    assetId,
    craftTier: 'v2_sculpted',
    pivotOrigin: options.pivotOrigin || 'feet_bottom_center',
    bounds: meshed.bounds,
    buffers: meshed.buffers,
    children: meshed.children,
    stats: meshed.stats,
    userData: {
      assetId,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats: meshed.stats,
    },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.buffers.length = 0;
      this.children.length = 0;
    },
  };

  exportGrids?.set(object3D, grid);
  return {
    assetId,
    craftTier: 'v2_sculpted',
    object3D,
    bounds: meshed.bounds,
    stats: meshed.stats,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export default VoxelCraftGrid;
