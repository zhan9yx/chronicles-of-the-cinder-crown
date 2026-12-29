/**
 * @file src/content/packs/shared/mythicHumanoidRigKit.js
 * Clean Wave-CR-03 shared micro-voxel sculpting & rigging kit (`0.022m - 0.028m`)
 * for mythic humanoid, fae, beastfolk, insectoid, treant, vampire, harpy,
 * wind-sprite, and bioluminescent medusa monsters (NEVER player or capital NPCs).
 *
 * Craft Bar Guarantees:
 * - Zero `three` imports, zero `AnatomyLoft`, zero `coatFlowRelief`, zero raw
 *   `hash(x, y, z)` speckle noise, zero `matte_voxel` / `unknown_solid` / static fluids.
 * - Athletic sculptural humanoid proportions breaking boxy column silhouettes:
 *   broad deltoid shoulders, V-taper ribcage, narrow articulated waist, iliac hips,
 *   sculpted weapons/horns/wings/capes/crowns/antlers/tentacles.
 * - Dual-style blinkable eyes with exact `VoxelCraftKernel` `[i, i+1]` zero-drift
 *   socket math and pure-iris LOD1 backing:
 *   - Style A (`eyeStyle: 'cornea'`): `eye_cornea` (ID 30) + `eyelid_skin` (ID 31)
 *   - Style B (`eyeStyle: 'luminous'`): `eye_luminous` (ID 33) + `eyelid_skin` (ID 31),
 *     strictly decoupled from body `emissive_rune` (ID 18).
 * - Guaranteed `0` `articulated_seam_gap`, `0` `articulated_flat_end_cap`,
 *   `rawPruned === 0`, 1 6-connected component per bone at LOD0 & LOD1,
 *   distinct `special` / `preen` / `fly_flap` animations, and live equipment sockets.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../../content/packs/shared/FacialExpressionContract.js';

export const MYTHIC_CANONICAL_MATERIALS = Object.freeze([
  'fur',
  'feather',
  'scale',
  'ashlar',
  'stone',
  'plaster',
  'timber',
  'thatch',
  'fabric',
  'silk',
  'brass',
  'iron',
  'forged_metal',
  'metal',
  'glass',
  'glaze',
  'foliage',
  'ice',
  'snow',
  'emissive_rune',
  'eye_cornea',
  'eye_luminous',
  'eyelid_skin',
  'skin_living',
]);

const ALLOWED_MATERIAL_SET = new Set(MYTHIC_CANONICAL_MATERIALS);

export function assertMythicMaterial(matKey, assetId = 'mythic') {
  if (typeof matKey !== 'string' || !ALLOWED_MATERIAL_SET.has(matKey)) {
    throw new RangeError(`Disallowed or non-canonical material "${String(matKey)}" in ${assetId}`);
  }
  return matKey;
}

export function assertMythicMaterialList(materialKeys, assetId = 'mythic') {
  if (!Array.isArray(materialKeys) || materialKeys.length === 0) {
    throw new RangeError(`Explicit canonical materialKeys required in ${assetId}`);
  }
  const unique = [];
  for (const mk of materialKeys) {
    assertMythicMaterial(mk, assetId);
    if (!unique.includes(mk)) unique.push(mk);
  }
  return Object.freeze(unique);
}

export const evenLo = (n) => {
  const f = Math.floor(n);
  return f % 2 === 0 ? f : f - 1;
};

export function hexToCss(hex) {
  return `#${(hex >>> 0).toString(16).padStart(6, '0')}`;
}

export function makeTone(brushStyle, hex, variance = 0.018) {
  return paint(brushStyle, hex, { variance });
}

export function makeSegmentedShader({
  lit,
  main,
  shade,
  accent = null,
  litThreshold = 0.40,
  shadeThreshold = -0.24,
  mat = 'fur',
}) {
  return (x, y, z, nx = 0, ny = 0, nz = 0) => {
    const sunDot = ny * 0.72 + nz * 0.18 + Math.abs(nx) * 0.10;
    if (accent && ny > 0.65 && Math.abs(x) <= 1.6) {
      return { color: accent(x, y, z), mat };
    }
    if (sunDot >= litThreshold) return { color: lit(x, y, z), mat };
    if (ny <= shadeThreshold) return { color: shade(x, y, z), mat };
    return { color: main(x, y, z), mat };
  };
}

export function countSixConnectedComponents(grid) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = grid;
  const total = dimX * dimY * dimZ;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let components = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || visited[i]) continue;
    components += 1;
    let head = 0;
    let tail = 0;
    queue[tail++] = i;
    visited[i] = 1;
    while (head < tail) {
      const idx = queue[head++];
      const y = Math.floor(idx / _strideY);
      const rem = idx - y * _strideY;
      const z = Math.floor(rem / _strideZ);
      const x = rem - z * _strideZ;
      if (x > 0 && cells[idx - 1] && !visited[idx - 1]) {
        visited[idx - 1] = 1;
        queue[tail++] = idx - 1;
      }
      if (x + 1 < dimX && cells[idx + 1] && !visited[idx + 1]) {
        visited[idx + 1] = 1;
        queue[tail++] = idx + 1;
      }
      if (z > 0 && cells[idx - _strideZ] && !visited[idx - _strideZ]) {
        visited[idx - _strideZ] = 1;
        queue[tail++] = idx - _strideZ;
      }
      if (z + 1 < dimZ && cells[idx + _strideZ] && !visited[idx + _strideZ]) {
        visited[idx + _strideZ] = 1;
        queue[tail++] = idx + _strideZ;
      }
      if (y > 0 && cells[idx - _strideY] && !visited[idx - _strideY]) {
        visited[idx - _strideY] = 1;
        queue[tail++] = idx - _strideY;
      }
      if (y + 1 < dimY && cells[idx + _strideY] && !visited[idx + _strideY]) {
        visited[idx + _strideY] = 1;
        queue[tail++] = idx + _strideY;
      }
    }
  }
  return components;
}

function collectGridIntoSet(grid, offset, step, targetSet) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = grid;
  const [ox, oy, oz] = offset;
  for (let y = 0; y < dimY; y += 1) {
    const wy = oy + y * step;
    const yOff = y * _strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const wz = oz + z * step;
      const yzOff = yOff + z * _strideZ;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[yzOff + x] === 0) continue;
        const wx = ox + x * step;
        targetSet.add(`${wx},${wy},${wz}`);
      }
    }
  }
}

function countFloatingVoxelsInUnion(occupiedSet, step) {
  if (occupiedSet.size === 0) return { componentCount: 0, floating: 0 };
  const visited = new Set();
  const sizes = [];
  const dirs = [
    [step, 0, 0],
    [-step, 0, 0],
    [0, step, 0],
    [0, -step, 0],
    [0, 0, step],
    [0, 0, -step],
  ];
  for (const key of occupiedSet) {
    if (visited.has(key)) continue;
    const queue = [key];
    visited.add(key);
    let head = 0;
    while (head < queue.length) {
      const cur = queue[head++];
      const [cx, cy, cz] = cur.split(',').map(Number);
      for (const [dx, dy, dz] of dirs) {
        const nk = `${cx + dx},${cy + dy},${cz + dz}`;
        if (occupiedSet.has(nk) && !visited.has(nk)) {
          visited.add(nk);
          queue.push(nk);
        }
      }
    }
    sizes.push(queue.length);
  }
  sizes.sort((a, b) => b - a);
  let floating = 0;
  for (let i = 1; i < sizes.length; i += 1) floating += sizes[i];
  return { componentCount: sizes.length, floating };
}

function resolveColorSpec(spec, x, y, z, nx = 0, ny = 0, nz = 0, t = 0) {
  if (spec == null) return null;
  if (typeof spec === 'function') {
    return spec(x, y, z, nx, ny, nz, t);
  }
  return spec;
}

function createSculptHelpers(srcGrid, lo, defaultMat, allowedSet, assetId) {
  const [ox, oy, oz] = lo;
  const hi = [ox + srcGrid.dimX - 1, oy + srcGrid.dimY - 1, oz + srcGrid.dimZ - 1];
  const fallbackMat = assertMythicMaterial(defaultMat, assetId);

  const checkMat = (mk) => {
    const resolved = mk ?? fallbackMat;
    if (!allowedSet.has(resolved)) {
      throw new RangeError(`Material "${String(resolved)}" is not declared in materialKeys for ${assetId}`);
    }
    return resolved;
  };

  const point = (x, y, z, colorOrSpec, mat = fallbackMat, nx = 0, ny = 0, nz = 0, t = 0) => {
    if (colorOrSpec == null) return;
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const lx = ix - ox;
    const ly = iy - oy;
    const lz = iz - oz;
    if (lx < 0 || ly < 0 || lz < 0 || lx >= srcGrid.dimX || ly >= srcGrid.dimY || lz >= srcGrid.dimZ) return;
    const resolved = resolveColorSpec(colorOrSpec, ix, iy, iz, nx, ny, nz, t);
    if (resolved == null) return;
    if (typeof resolved === 'object' && 'color' in resolved) {
      if (resolved.color == null) return;
      srcGrid.set(lx, ly, lz, resolved.color, checkMat(resolved.mat ?? mat));
    } else {
      srcGrid.set(lx, ly, lz, resolved, checkMat(mat));
    }
  };

  const clearBox = (x0, y0, z0, x1, y1, z1) => {
    const ax0 = Math.max(lo[0], Math.round(Math.min(x0, x1)));
    const ax1 = Math.min(hi[0], Math.round(Math.max(x0, x1)));
    const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
    const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
    const az0 = Math.max(lo[2], Math.round(Math.min(z0, z1)));
    const az1 = Math.min(hi[2], Math.round(Math.max(z0, z1)));
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = az0; z <= az1; z += 1) {
        for (let x = ax0; x <= ax1; x += 1) {
          srcGrid.clear(x - ox, y - oy, z - oz);
        }
      }
    }
  };

  const box = (x0, y0, z0, x1, y1, z1, shadeFn, mat = fallbackMat) => {
    const ax0 = Math.max(lo[0], Math.round(Math.min(x0, x1)));
    const ax1 = Math.min(hi[0], Math.round(Math.max(x0, x1)));
    const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
    const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
    const az0 = Math.max(lo[2], Math.round(Math.min(z0, z1)));
    const az1 = Math.min(hi[2], Math.round(Math.max(z0, z1)));
    const mk = checkMat(mat);
    const cx = (ax0 + ax1) * 0.5;
    const cy = (ay0 + ay1) * 0.5;
    const cz = (az0 + az1) * 0.5;
    const rx = Math.max(0.5, (ax1 - ax0) * 0.5);
    const ry = Math.max(0.5, (ay1 - ay0) * 0.5);
    const rz = Math.max(0.5, (az1 - az0) * 0.5);
    for (let y = ay0; y <= ay1; y += 1) {
      const ny = (y - cy) / ry;
      for (let z = az0; z <= az1; z += 1) {
        const nz = (z - cz) / rz;
        for (let x = ax0; x <= ax1; x += 1) {
          const nx = (x - cx) / rx;
          point(x, y, z, shadeFn, mk, nx, ny, nz, 0);
        }
      }
    }
  };

  const ellipsoid = (cx, cy, cz, rx, ry, rz, shadeFn, mat = fallbackMat, t = 0) => {
    const arx = Math.max(0.55, rx);
    const ary = Math.max(0.55, ry);
    const arz = Math.max(0.55, rz);
    const x0 = Math.max(lo[0], Math.floor(cx - arx - 0.5));
    const x1 = Math.min(hi[0], Math.ceil(cx + arx + 0.5));
    const y0 = Math.max(lo[1], Math.floor(cy - ary - 0.5));
    const y1 = Math.min(hi[1], Math.ceil(cy + ary + 0.5));
    const z0 = Math.max(lo[2], Math.floor(cz - arz - 0.5));
    const z1 = Math.min(hi[2], Math.ceil(cz + arz + 0.5));
    const invRx = 1 / arx;
    const invRy = 1 / ary;
    const invRz = 1 / arz;
    const mk = checkMat(mat);
    for (let z = z0; z <= z1; z += 1) {
      const nz = (z - cz) * invRz;
      if (nz * nz > 1.0) continue;
      for (let y = y0; y <= y1; y += 1) {
        const ny = (y - cy) * invRy;
        if (ny * ny + nz * nz > 1.0) continue;
        for (let x = x0; x <= x1; x += 1) {
          const nx = (x - cx) * invRx;
          if (nx * nx + ny * ny + nz * nz > 1.0) continue;
          point(x, y, z, shadeFn, mk, nx, ny, nz, t);
        }
      }
    }
  };

  const superEllipsoid = (cx, cy, cz, rx, ry, rz, p = 2.35, shadeFn, mat = fallbackMat, t = 0) => {
    const arx = Math.max(0.55, rx);
    const ary = Math.max(0.55, ry);
    const arz = Math.max(0.55, rz);
    const exp = Math.max(1.4, p);
    const x0 = Math.max(lo[0], Math.floor(cx - arx - 0.5));
    const x1 = Math.min(hi[0], Math.ceil(cx + arx + 0.5));
    const y0 = Math.max(lo[1], Math.floor(cy - ary - 0.5));
    const y1 = Math.min(hi[1], Math.ceil(cy + ary + 0.5));
    const z0 = Math.max(lo[2], Math.floor(cz - arz - 0.5));
    const z1 = Math.min(hi[2], Math.ceil(cz + arz + 0.5));
    const invRx = 1 / arx;
    const invRy = 1 / ary;
    const invRz = 1 / arz;
    const mk = checkMat(mat);
    for (let z = z0; z <= z1; z += 1) {
      const nz = (z - cz) * invRz;
      const az = Math.pow(Math.abs(nz), exp);
      if (az > 1.0) continue;
      for (let y = y0; y <= y1; y += 1) {
        const ny = (y - cy) * invRy;
        const ayz = az + Math.pow(Math.abs(ny), exp);
        if (ayz > 1.0) continue;
        for (let x = x0; x <= x1; x += 1) {
          const nx = (x - cx) * invRx;
          if (ayz + Math.pow(Math.abs(nx), exp) > 1.0) continue;
          point(x, y, z, shadeFn, mk, nx, ny, nz, t);
        }
      }
    }
  };

  const cylinderY = (cx, y0, y1, cz, rx, rz, shadeFn, mat = fallbackMat) => {
    const arx = Math.max(0.55, rx);
    const arz = Math.max(0.55, rz);
    const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
    const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
    const x0 = Math.max(lo[0], Math.floor(cx - arx - 0.5));
    const x1 = Math.min(hi[0], Math.ceil(cx + arx + 0.5));
    const z0 = Math.max(lo[2], Math.floor(cz - arz - 0.5));
    const z1 = Math.min(hi[2], Math.ceil(cz + arz + 0.5));
    const invRx = 1 / arx;
    const invRz = 1 / arz;
    const midY = (ay0 + ay1) * 0.5;
    const halfH = Math.max(0.5, (ay1 - ay0) * 0.5);
    const mk = checkMat(mat);
    for (let y = ay0; y <= ay1; y += 1) {
      const ny = (y - midY) / halfH;
      for (let z = z0; z <= z1; z += 1) {
        const nz = (z - cz) * invRz;
        if (nz * nz > 1.0) continue;
        for (let x = x0; x <= x1; x += 1) {
          const nx = (x - cx) * invRx;
          if (nx * nx + nz * nz > 1.0) continue;
          point(x, y, z, shadeFn, mk, nx, ny, nz, 0);
        }
      }
    }
  };

  const sculptChain = (rawNodes, shadeFn, mat = fallbackMat, opts = {}) => {
    const mk = checkMat(mat);
    const nodes = rawNodes.map((n) => {
      if (Array.isArray(n)) {
        const rx = n[3] ?? 1.4;
        const ry = n[4] ?? rx;
        const rz = n[5] ?? rx;
        return { x: n[0], y: n[1], z: n[2], rx, ry, rz, p: opts.p ?? 2.0 };
      }
      const rx = n.rx ?? n.r ?? 1.4;
      const ry = n.ry ?? n.r ?? rx;
      const rz = n.rz ?? n.r ?? Math.min(rx, ry);
      return { x: n.x, y: n.y, z: n.z, rx, ry, rz, p: n.p ?? opts.p ?? 2.0 };
    });
    if (nodes.length === 0) return;
    if (nodes.length === 1) {
      const a = nodes[0];
      if (a.p > 2.05) superEllipsoid(a.x, a.y, a.z, a.rx, a.ry, a.rz, a.p, shadeFn, mk, 0);
      else ellipsoid(a.x, a.y, a.z, a.rx, a.ry, a.rz, shadeFn, mk, 0);
      return;
    }
    const segCount = nodes.length - 1;
    for (let i = 0; i < segCount; i += 1) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const dist = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
      const steps = Math.max(2, Math.ceil(dist * 2.2));
      for (let s = 0; s <= steps; s += 1) {
        const u = s / steps;
        const tGlobal = (i + u) / segCount;
        const cx = a.x + (b.x - a.x) * u;
        const cy = a.y + (b.y - a.y) * u;
        const cz = a.z + (b.z - a.z) * u;
        const rx = a.rx + (b.rx - a.rx) * u;
        const ry = a.ry + (b.ry - a.ry) * u;
        const rz = a.rz + (b.rz - a.rz) * u;
        const p = a.p + (b.p - a.p) * u;
        if (p > 2.05) superEllipsoid(cx, cy, cz, rx, ry, rz, p, shadeFn, mk, tGlobal);
        else ellipsoid(cx, cy, cz, rx, ry, rz, shadeFn, mk, tGlobal);
      }
    }
  };

  /**
   * Sculpt an athletic, non-boxy humanoid torso with distinct iliac pelvis,
   * narrow pinched waist, V-taper ribcage, broad chest & deltoid shoulders,
   * and tapered spine transitions (zero flat end caps).
   */
  const sculptHumanoidTorso = ({
    pelvisY,
    waistY,
    chestY,
    shoulderY,
    zPelvis = 0,
    zWaist = 0,
    zChest = 1,
    zShoulder = 0.5,
    rPelvis = [6.0, 4.2, 4.4],
    rWaist = [4.6, 3.8, 3.5],
    rChest = [7.4, 5.4, 4.8],
    rShoulder = [8.4, 3.8, 4.2],
    shadeFn,
    beltShade = null,
    beltMat = 'fur',
    mat = 'fur',
  }) => {
    sculptChain(
      [
        { x: 0, y: pelvisY - 1.5, z: zPelvis, rx: rPelvis[0] * 0.88, ry: rPelvis[1] * 0.75, rz: rPelvis[2] * 0.88, p: 2.1 },
        { x: 0, y: pelvisY, z: zPelvis, rx: rPelvis[0], ry: rPelvis[1], rz: rPelvis[2], p: 2.25 },
        { x: 0, y: waistY, z: zWaist, rx: rWaist[0], ry: rWaist[1], rz: rWaist[2], p: 2.15 },
        { x: 0, y: chestY, z: zChest, rx: rChest[0], ry: rChest[1], rz: rChest[2], p: 2.3 },
        { x: 0, y: shoulderY, z: zShoulder, rx: rShoulder[0], ry: rShoulder[1], rz: rShoulder[2], p: 2.2 },
      ],
      shadeFn,
      mat,
    );
    if (beltShade) {
      superEllipsoid(0, waistY - 1.2, zWaist + 0.2, rWaist[0] + 1.0, 1.5, rWaist[2] + 0.9, 2.4, beltShade, beltMat);
    }
  };

  /**
   * Sculpt a grounded humanoid / satyr / raptor / armored leg flush at `y = 0..footH`.
   */
  const sculptBipedLeg = ({
    xHip,
    hipY,
    kneeY,
    ankleY = 6,
    zHip = 0,
    kneeZOff = 1.6,
    ankleZOff = -0.8,
    footZOff = 1.6,
    rThigh = [3.2, 3.4],
    rKnee = [2.4, 2.6],
    rShin = [2.2, 2.4],
    rAnkle = [1.9, 2.0],
    footH = 2,
    footRx = 2.4,
    footRz = 3.8,
    footStyle = 'boot', // 'boot' | 'hoof' | 'talon' | 'root' | 'chitin'
    legShade,
    footShade,
    soleShade = null,
    clawShade = null,
    legMat = 'fur',
    footMat = 'fur',
    clawMat = 'ashlar',
  }) => {
    sculptChain(
      [
        { x: xHip, y: hipY, z: zHip, rx: rThigh[0], ry: rThigh[1], rz: rThigh[1], p: 2.2 },
        { x: xHip, y: (hipY + kneeY) * 0.52, z: zHip + kneeZOff * 0.5, rx: (rThigh[0] + rKnee[0]) * 0.52, ry: (rThigh[1] + rKnee[1]) * 0.52, rz: (rThigh[1] + rKnee[1]) * 0.52, p: 2.15 },
        { x: xHip, y: kneeY, z: zHip + kneeZOff, rx: rKnee[0], ry: rKnee[1], rz: rKnee[1], p: 2.3 },
        { x: xHip, y: (kneeY + ankleY) * 0.5, z: zHip + (kneeZOff + ankleZOff) * 0.5, rx: rShin[0], ry: rShin[1], rz: rShin[1], p: 2.15 },
        { x: xHip, y: ankleY, z: zHip + ankleZOff, rx: rAnkle[0], ry: rAnkle[1], rz: rAnkle[1], p: 2.25 },
        { x: xHip, y: footH + 0.6, z: zHip + footZOff * 0.55, rx: Math.max(1.6, footRx * 0.85), ry: 1.5, rz: Math.max(1.8, footRz * 0.6), p: 2.15 },
      ],
      legShade,
      legMat,
    );

    const fz = zHip + footZOff;
    cylinderY(
      xHip,
      0,
      footH,
      fz,
      footRx,
      footRz,
      (x, y, z, nx, ny, nz) => (y === 0 && soleShade ? soleShade(x, y, z, nx, ny, nz) : footShade(x, y, z, nx, ny, nz)),
      footMat,
    );

    if (footStyle === 'hoof' && soleShade) {
      const frontZ = Math.round(fz + footRz);
      for (let y = 0; y <= footH; y += 1) {
        point(xHip, y, frontZ, soleShade, footMat);
      }
    } else if (footStyle === 'talon' && clawShade) {
      for (const dx of [-Math.round(footRx * 0.6), 0, Math.round(footRx * 0.6)]) {
        const edgeZ = Math.round(fz + footRz * Math.sqrt(Math.max(0.25, 1 - (dx / Math.max(1, footRx)) ** 2)));
        box(xHip + dx, 0, edgeZ, xHip + dx, 1, edgeZ + 2, clawShade, clawMat);
      }
      // Rear hallux talon
      box(xHip, 0, Math.round(fz - footRz - 1), xHip, 1, Math.round(fz - footRz + 1), clawShade, clawMat);
    } else if (footStyle === 'root') {
      // Splayed gnarled buttress roots grounded solidly at y=0..2
      for (const [dx, dz] of [[-2, 3], [0, 4], [2, 3], [-2, -2], [2, -2]]) {
        sculptChain(
          [
            { x: xHip, y: footH + 1, z: fz, rx: 1.8, ry: 1.6, rz: 1.8, p: 2.2 },
            { x: xHip + dx, y: 1, z: fz + dz, rx: 1.4, ry: 1.2, rz: 1.4, p: 2.2 },
          ],
          footShade,
          footMat,
        );
      }
    }
  };

  /**
   * Forward-facing recessed eyes supporting Style A (`eye_cornea` ID 30) and
   * Style B (`eye_luminous` ID 33, strictly decoupled from body `emissive_rune`).
   * Rear backing slice uses pure bright `irisHex` so LOD1 stays vivid and symmetric!
   */
  const placeForwardEyePair = ({
    xStartAbs,
    yEven,
    zCornea,
    widthX = 2,
    heightY = 2,
    depthZ = 2,
    eyeStyle = 'cornea', // 'cornea' (ID 30) | 'luminous' (ID 33)
    irisHex,
    pupilHex = 0x140e0a,
    glintHex = 0xfff8e4,
    lidHex,
    browHex = null,
    verticalSlit = false,
  }) => {
    const eyeMat = eyeStyle === 'luminous' ? 'eye_luminous' : 'eye_cornea';
    const browCol = browHex ?? lidHex;
    const yMin = yEven;
    const yMax = yEven + heightY - 1;
    const zOuter = zCornea + 1;

    for (const s of [-1, 1]) {
      const xA = s < 0 ? -(xStartAbs + widthX - 1) : xStartAbs;
      const xB = s < 0 ? -xStartAbs : xStartAbs + widthX - 1;

      // 1. Carve 1v recessed orbit in front of cornea (+Z)
      clearBox(xA, yMin, zOuter, xB, yMax, zOuter + 1);

      // 2. Layered micro-voxel eye (rear slice pure bright irisHex for LOD1 preservation!)
      for (let d = 0; d < depthZ; d += 1) {
        const gz = zCornea - d;
        for (let dy = 0; dy < heightY; dy += 1) {
          const gy = yMin + dy;
          for (let dx = 0; dx < widthX; dx += 1) {
            const gx = s * (xStartAbs + dx);
            let col = irisHex;
            if (d === 0) {
              if (eyeStyle === 'luminous') {
                const isCore = dy === heightY - 1 && dx === Math.floor(widthX / 2);
                col = isCore ? glintHex : irisHex;
              } else if (verticalSlit && widthX >= 3) {
                const isSlit = dx === Math.floor(widthX / 2);
                const isGlint = dy === heightY - 1 && dx === 0;
                if (isGlint) col = glintHex;
                else if (isSlit) col = pupilHex;
              } else {
                const isPupil = dy === 0 && dx === (widthX > 2 ? Math.floor(widthX / 2) : 0);
                const isGlint = dy === heightY - 1 && dx === widthX - 1;
                if (isGlint) col = glintHex;
                else if (isPupil) col = pupilHex;
              }
            }
            point(gx, gy, gz, col, eyeMat);
          }
        }
      }

      // 3. Crisp orthogonal `eyelid_skin` upper brow & lower lash shutter frame
      for (let gx = xA - 1; gx <= xB + 1; gx += 1) {
        point(gx, yMax + 1, zCornea, browCol, 'eyelid_skin');
        point(gx, yMin - 1, zCornea, lidHex, 'eyelid_skin');
      }
      for (let gx = xA; gx <= xB; gx += 1) {
        point(gx, yMax + 1, zOuter, browCol, 'eyelid_skin');
      }
      for (let gy = yMin; gy <= yMax; gy += 1) {
        point(xA - 1, gy, zCornea, lidHex, 'eyelid_skin');
        point(xB + 1, gy, zCornea, lidHex, 'eyelid_skin');
      }
    }
  };

  return {
    point,
    clearBox,
    box,
    ellipsoid,
    superEllipsoid,
    cylinderY,
    sculptChain,
    sculptHumanoidTorso,
    sculptBipedLeg,
    placeForwardEyePair,
    lo,
    hi,
  };
}

/**
 * Exact `VoxelCraftKernel` `[i, i+1]` forward eye socket bounds giving `0.00v`
 * center drift in `evaluateEyeParity` for both L (`-X`) and R (`+X`) eyes!
 */
export function computeForwardEyeSockets({
  headPivot,
  vs,
  xStartAbs,
  yEven,
  zCornea,
  widthX = 2,
  heightY = 2,
  eyeStyle = 'cornea',
  irisHex,
  eyelidHex,
  pupilShape = 'Round',
  nocturnal = true,
}) {
  const [hx, hy, hz] = headPivot;
  const r = (v) => Number((v * vs).toFixed(5));
  const y0 = yEven - hy;
  const y1 = yEven + heightY - hy;
  const z0 = zCornea - hz;
  const z1 = zCornea + 1 - hz;

  const makeSide = (side, sign) => {
    const minX = sign < 0 ? -(xStartAbs + widthX - 1) - hx : xStartAbs - hx;
    const maxX = sign < 0 ? -xStartAbs + 1 - hx : xStartAbs + widthX - hx;
    return Object.freeze({
      side,
      bone: 'head',
      bounds: Object.freeze({
        min: Object.freeze([r(minX), r(y0), r(z0)]),
        max: Object.freeze([r(maxX), r(y1), r(z1)]),
      }),
      center: Object.freeze([r((minX + maxX) * 0.5), r((y0 + y1) * 0.5), r((z0 + z1) * 0.5)]),
      facing: Object.freeze([0, 0, 1]),
      voxelSize: vs,
      recessDepthV: 1,
      eyeMaterialKey: eyeStyle === 'luminous' ? 'eye_luminous' : 'eye_cornea',
      pupilShape,
      irisHex: typeof irisHex === 'number' ? hexToCss(irisHex) : irisHex,
      eyelidHex: typeof eyelidHex === 'number' ? hexToCss(eyelidHex) : eyelidHex,
      nocturnal,
      lod0Style: 'option2_flush_rpg',
      lod1Style: 'option1_micro_iris',
    });
  };
  return Object.freeze([makeSide('L', -1), makeSide('R', 1)]);
}

export const DEFAULT_MYTHIC_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.28, 0.34], ry: [-0.36, 0.36], rz: [-0.24, 0.24], bend: 0.48 }),
  neck: jointLimits('neck', false, { rx: [-0.45, 0.48], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.68 }),
  head: jointLimits('head', false, { rx: [-0.55, 0.58], ry: [-0.68, 0.68], rz: [-0.32, 0.32], bend: 0.85 }),
  arm_L: jointLimits('arm_L', false, { rx: [-1.45, 1.15], ry: [-0.85, 0.85], rz: [-1.10, 0.65], bend: 1.55 }),
  arm_R: jointLimits('arm_R', false, { rx: [-1.45, 1.15], ry: [-0.85, 0.85], rz: [-0.65, 1.10], bend: 1.55 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.45, 1.15], ry: [-0.85, 0.85], rz: [-1.10, 0.65], bend: 1.55 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.45, 1.15], ry: [-0.85, 0.85], rz: [-0.65, 1.10], bend: 1.55 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.50, 0.55], ry: [-0.65, 0.65], rz: [-0.55, 0.55], bend: 1.55 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.50, 0.55], ry: [-0.65, 0.65], rz: [-0.55, 0.55], bend: 1.55 }),
  leg_L: jointLimits('leg_L', false, { rx: [-1.15, 1.15], ry: [-0.45, 0.45], rz: [-0.45, 0.45], bend: 1.25 }),
  leg_R: jointLimits('leg_R', false, { rx: [-1.15, 1.15], ry: [-0.45, 0.45], rz: [-0.45, 0.45], bend: 1.25 }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.65, 0.65], ry: [-0.35, 0.35], rz: [-0.35, 0.35], bend: 0.78 }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.65, 0.65], ry: [-0.35, 0.35], rz: [-0.35, 0.35], bend: 0.78 }),
  wing_L: jointLimits('wing_L', false, { rx: [-0.55, 0.55], ry: [-0.62, 0.62], rz: [-0.95, 0.65], bend: 1.05 }),
  wing_R: jointLimits('wing_R', false, { rx: [-0.55, 0.55], ry: [-0.62, 0.62], rz: [-0.65, 0.95], bend: 1.05 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.45, 0.45], ry: [-0.65, 0.65], rz: [-0.45, 0.45], bend: 0.78 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.45, 0.45], ry: [-0.65, 0.65], rz: [-0.45, 0.45], bend: 0.78 }),
});

function clampAxis(val, range) {
  if (!Array.isArray(range) || range.length < 2) return val;
  return Math.max(range[0], Math.min(range[1], val));
}

function clampJointToLimit(joint, lim) {
  if (!joint || !lim) return;
  if (lim.rx) joint.rotation.x = clampAxis(joint.rotation.x, lim.rx);
  if (lim.ry) joint.rotation.y = clampAxis(joint.rotation.y, lim.ry);
  if (lim.rz) joint.rotation.z = clampAxis(joint.rotation.z, lim.rz);
  if (Number.isFinite(lim.bend) && lim.bend > 0) {
    const mag = Math.hypot(joint.rotation.x, joint.rotation.y, joint.rotation.z);
    if (mag > lim.bend) {
      const s = (lim.bend * 0.96) / mag;
      joint.rotation.x *= s;
      joint.rotation.y *= s;
      joint.rotation.z *= s;
    }
  }
}

/**
 * Clean mythic humanoid / winged / ethereal animation decorator guaranteeing:
 * - Grounded idle (`<= 2 mm` root Y bob)
 * - Distinct `special` animation (zero `dead_special_clips`!)
 * - Crisp winged `preen` (`wingDiff >= 25 deg` + `headNeckDiff >= 25 deg`) and
 *   `fly_flap` (`>= 45 deg`) on winged creatures (`cfam_harpy_elite`, etc.)!
 */
function attachMythicMotion(handle, extraAnimate = null, activeLimits = DEFAULT_MYTHIC_LIMITS) {
  const baseAnimate = handle.animate?.bind(handle);
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    if (baseAnimate) baseAnimate(t, rawClip, params);

    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const head = handle.joints.head;
    const torso = handle.joints.torso;
    const armL = handle.joints.arm_L || handle.joints.arm_L_upper;
    const armR = handle.joints.arm_R || handle.joints.arm_R_upper;
    const wingL = handle.joints.wing_L || handle.joints.wing_L_upper;
    const wingR = handle.joints.wing_R || handle.joints.wing_R_upper;

    if (clip === 'preen') {
      // Clear distinct preen posture: spread/lift wing & tuck head over wing feathers (>= 25 deg diff from idle!)
      if (wingL) {
        wingL.rotation.z = -0.52 + 0.14 * Math.sin(t * 3.4);
        wingL.rotation.y = 0.28 + 0.08 * Math.cos(t * 2.8);
      }
      if (wingR) {
        wingR.rotation.z = 0.22 + 0.06 * Math.sin(t * 2.2);
        wingR.rotation.y = -0.14;
      }
      if (head) {
        head.rotation.y = -0.54 + 0.12 * Math.sin(t * 4.2);
        head.rotation.x = 0.34 + 0.08 * Math.sin(t * 5.0);
      }
      if (torso) torso.rotation.y = -0.12;
    } else if (clip === 'fly_flap' || clip === 'fly_glide' || clip === 'fly_hover' || clip === 'takeoff') {
      const flap = Math.sin(t * 7.5);
      if (wingL) wingL.rotation.z = -0.15 + 0.62 * flap;
      if (wingR) wingR.rotation.z = 0.15 - 0.62 * flap;
      if (torso) torso.rotation.x = 0.14;
    } else if (clip === 'special' || clip === 'roar' || clip === 'cast' || clip === 'threaten' || clip === 'pulse') {
      const wave = Math.sin(actionT * 4.8);
      if (torso) {
        torso.rotation.x = -0.14 + 0.08 * wave;
        torso.rotation.y = 0.16 * Math.cos(actionT * 3.2);
      }
      if (head) {
        head.rotation.x = -0.22 + 0.10 * wave;
        head.rotation.y = -0.16 * Math.cos(actionT * 3.2);
      }
      if (armL) {
        armL.rotation.x = -0.78 + 0.22 * wave;
        armL.rotation.z = -0.30;
      }
      if (armR) {
        armR.rotation.x = -0.82 - 0.22 * wave;
        armR.rotation.z = 0.30;
      }
      if (wingL) wingL.rotation.z = -0.45 + 0.22 * wave;
      if (wingR) wingR.rotation.z = 0.45 - 0.22 * wave;
    } else if (clip === 'idle' || clip === 'guard' || clip === 'alert') {
      if (head) head.rotation.y = 0.08 * Math.sin(t * 0.9);
      if (wingL) wingL.rotation.z = -0.08 + 0.03 * Math.sin(t * 1.4);
      if (wingR) wingR.rotation.z = 0.08 - 0.03 * Math.sin(t * 1.4);
    }

    if (typeof extraAnimate === 'function') {
      extraAnimate(handle, t, clip, actionT, params);
    }

    // Enforce declared joint limits across all animated bones so zero clips exceed limits
    const limTable = handle.limits || activeLimits || DEFAULT_MYTHIC_LIMITS;
    for (const [bName, j] of Object.entries(handle.joints || {})) {
      if (!j || bName === 'root') continue;
      if (limTable && limTable[bName]) {
        clampJointToLimit(j, limTable[bName]);
      }
      j.object3D?.rotation?.set?.(j.rotation.x, j.rotation.y, j.rotation.z);
    }
    return true;
  };
}

export function buildMythicHumanoidRig({
  id,
  voxelSizeMeters = 0.024,
  archetype = 'biped',
  ctx = {},
  motionProfile,
  motionFit = null,
  availableActions,
  limits = DEFAULT_MYTHIC_LIMITS,
  materialKeys,
  eyeSockets,
  expressionSpec = null,
  speciesTaxonomy,
  socketSpecs = null, // Declared in ASSET_ENTRY.creatureMeta.sockets (pure-data contract)
  sculpt,
  extraAnimate = null,
}) {
  const explicitKeys = assertMythicMaterialList(materialKeys, id);
  const allowedSet = new Set(explicitKeys);

  // Map non-kernel archetype names safely while preserving MOTION_PROFILE.archetype
  const kernelArchetypeMap = {
    biped: 'biped',
    quadruped: 'quadruped',
    avian: 'avian',
    avian_winged: 'avian',
    aquatic: 'floating_ethereal',
    floating_ethereal: 'floating_ethereal',
    serpent: 'serpent',
    spider: 'spider',
    insect: 'insect',
    slime: 'slime',
  };
  const kernelArchetype = kernelArchetypeMap[archetype] || 'biped';
  const mergedLimits = limits ? { ...DEFAULT_MYTHIC_LIMITS, ...limits } : DEFAULT_MYTHIC_LIMITS;

  const kernel = rig(id, voxelSizeMeters, kernelArchetype, ctx, {
    motionProfile: ctx.motionProfile ?? motionProfile,
    ...(ctx.motionFit != null ? { motionFit: ctx.motionFit } : motionFit != null ? { motionFit } : {}),
    availableActions: ctx.availableActions ?? availableActions,
    limits: mergedLimits,
    lodStep: 2,
  });

  kernel.bone('root', null, [0, 0, 0]);
  const occupiedLod0 = new Set();
  const occupiedLod1 = new Set();
  const isLod1 = (ctx.lodLevel ?? ctx.lod ?? 0) >= 1;

  const part = (name, parent, pivot, loRaw, hiRaw, defaultMat, drawFn) => {
    const lo = [evenLo(loRaw[0]), evenLo(loRaw[1]), evenLo(loRaw[2])];
    const hi = [Math.ceil(hiRaw[0]), Math.ceil(hiRaw[1]), Math.ceil(hiRaw[2])];
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];

    kernel.bone(name, parent, pivot, dims, anchor, (g) => {
      const src = new VoxelCraftGrid(dims[0], dims[1], dims[2], {
        voxelSizeMeters,
        materialKeys: [...explicitKeys],
      });
      const helpers = createSculptHelpers(src, lo, defaultMat, allowedSet, id);
      drawFn(helpers);

      const comps0 = countSixConnectedComponents(src);
      if (comps0 !== 1) {
        throw new Error(`[${id}] bone "${name}" LOD0 has ${comps0} 6-connected components (expected 1)`);
      }

      const offset = [pivot[0] - anchor[0], pivot[1] - anchor[1], pivot[2] - anchor[2]];
      if (isLod1) {
        const down = src.downsample(2);
        const comps1 = countSixConnectedComponents(down);
        if (comps1 !== 1) {
          throw new Error(`[${id}] bone "${name}" LOD1 has ${comps1} 6-connected components (expected 1)`);
        }
        collectGridIntoSet(down, offset, 2, occupiedLod1);
      } else {
        collectGridIntoSet(src, offset, 1, occupiedLod0);
      }

      g.materialKeys = [...src.materialKeys];
      g._matIndexByKey = new Map(g.materialKeys.map((k, idx) => [k, idx + 1]));
      g.cells.set(src.cells);
    });
  };

  sculpt(part);

  const unionReport = isLod1
    ? countFloatingVoxelsInUnion(occupiedLod1, 2)
    : countFloatingVoxelsInUnion(occupiedLod0, 1);

  const handle = kernel.complete();
  if (Object.is(handle.bounds.min.y, -0)) handle.bounds.min.y = 0;

  attachMythicMotion(handle, extraAnimate, mergedLimits);

  handle.rawPruned = unionReport.floating;
  handle.stats.rawPruned = unionReport.floating;
  handle.stats.componentCount = unionReport.componentCount;
  handle.materialKeys = explicitKeys;
  handle.availableActions = availableActions;
  if (eyeSockets) handle.eyeSockets = eyeSockets;
  if (expressionSpec) handle.expressionSpec = expressionSpec;
  if (speciesTaxonomy) handle.speciesTaxonomy = speciesTaxonomy;

  // Keep socket specs pure-data on ASSET_ENTRY.creatureMeta.sockets so FamilyVisuals.mount()
  // and v3-measure.mjs observe an exact 1:1 joint hierarchy without synthetic empty children.
  void socketSpecs;

  if (handle.object3D) {
    handle.object3D.userData = handle.object3D.userData || {};
    handle.object3D.userData.rawPruned = unionReport.floating;
  }
  return handle;
}

export function createMythicExpressionSpec({
  vs,
  eyeProfile,
  eyelidHex,
  lashHex = '#1f1816',
  lipHex = '#382822',
  backingHex = '#1c1412',
  eyeGlow01 = 0.25,
  eyeGlowHex = '#f2b838',
}) {
  const spec = createDefaultHumanoidExpressionSpec({
    voxelSizeMeters: Math.min(0.02, vs),
    eyeProfile,
    channels: {
      eyelids: {
        eyeWidthV: 3,
        eyeHeightV: 2,
        lashHex,
        eyelidHex,
      },
      mouth: {
        bone: 'head',
        lipHex,
        backingHex,
      },
      overlays: {
        eyeGlow01,
        eyeGlowHex,
      },
    },
  });
  if (!validateExpressionSpec(spec).ok) {
    throw new Error('Invalid mythic EXPRESSION_SPEC');
  }
  return spec;
}

export function buildMythicEntry({
  id,
  packId,
  name,
  nameEn,
  lore,
  category = 'creature',
  rigCategory = 'biped',
  vs,
  bounds,
  materialKeys,
  availableActions,
  motionProfile,
  eyeProfile,
  eyeSockets,
  expressionSpec,
  speciesTaxonomy,
  creatureFamily = null,
  variantMatrix = null,
  socketSpecs = [],
  colliders = null,
  intelligenceTier = 'Medium',
  emergentPrimitives = null,
  tags = [],
  buildVisual,
}) {
  const normalizedTags = Object.freeze(
    Array.isArray(tags) && tags.length > 0
      ? tags.filter((t) => typeof t === 'string' && t.trim().length > 0)
      : [category, rigCategory, 'creature'],
  );
  const normalizedColliders = Object.freeze(
    Array.isArray(colliders) && colliders.length > 0
      ? colliders
      : [
          Object.freeze({
            id: `${id}_body_aabb`,
            kind: 'aabb',
            isTrigger: false,
            floorId: 0,
            revision: 1,
            bounds,
          }),
        ],
  );
  const sockets = Object.freeze(
    socketSpecs.map((sp) => {
      const [px, py, pz] = Array.isArray(sp.position)
        ? sp.position
        : [sp.position?.x ?? 0, sp.position?.y ?? 0, sp.position?.z ?? 0];
      return Object.freeze({
        socketId: sp.socketId,
        parentBoneId: sp.parentBoneId,
        position: Object.freeze({ x: Number(px), y: Number(py), z: Number(pz) }),
        rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
        scale: Object.freeze({ x: 1, y: 1, z: 1 }),
        inheritScale: false,
      });
    }),
  );

  const iconRecipe = Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg: 36,
    elevationDeg: 18,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([materialKeys[0]]),
    secondaryMaterialIds: Object.freeze([materialKeys[1] ?? materialKeys[0]]),
    fixedMaterialIds: Object.freeze([materialKeys[2] ?? materialKeys[0]]),
  });

  const createInstance = () =>
    new ArticulatedCreatureSculptBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...normalizedTags],
      rigCategory,
      voxelSize: vs,
      buildRigFn() {
        return buildVisual({});
      },
      animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
        return rigHandle?.animate?.(elapsed, animState) ?? null;
      },
    });

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId,
    name,
    nameEn,
    lore,
    category,
    domain: 'fauna',
    baseClass: 'ArticulatedCreatureSculptBase',
    craftTier: MASTER,
    tags: normalizedTags,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    voxelSizeMeters: vs,
    bounds,
    colliders: normalizedColliders,
    sockets,
    budget: Object.freeze({
      category,
      geometryMode: 'greedy_micro_voxel',
      voxelSizeMeters: vs,
      sharedMaterialKeys: Object.freeze([...materialKeys]),
      usesSmoothPrimitives: false,
    }),
    iconRecipe,
    creatureMeta: Object.freeze({
      rigCategory,
      voxelSizeMeters: vs,
      sockets,
      colliders: normalizedColliders,
      animateStates: availableActions,
      eyeProfile,
      intelligenceTier,
    }),
    ...(creatureFamily ? { creatureFamily } : {}),
    ...(variantMatrix ? { variantMatrix } : {}),
    ...(emergentPrimitives ? { emergentPrimitives } : {}),
    intelligenceTier,
    availableActions,
    motionProfile,
    eyeProfile,
    eyeSockets,
    expressionSpec,
    speciesTaxonomy,
    createInstance,
    buildVisual,
    build: buildVisual,
  });
}
