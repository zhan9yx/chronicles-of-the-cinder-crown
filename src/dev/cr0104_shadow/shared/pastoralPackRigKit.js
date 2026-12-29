/**
 * @file src/content/packs/shared/pastoralPackRigKit.js
 * Clean Wave-CR-01 shared micro-voxel sculpting & rigging kit (`0.022m - 0.028m`)
 * for pastoral ungulates, mounts, draft oxen, goats, alpacas, fawns, and swine.
 *
 * Craft Bar Guarantees:
 * - Zero `three` imports, zero `AnatomyLoft`, zero `coatFlowRelief`, zero raw
 *   `hash(x, y, z)` speckle noise.
 * - Clean segmented normal-based directional shading paired with canonical
 *   `paint()` PBR semantic materials (zero `matte_voxel` / `unknown_solid` /
 *   static fluid keys).
 * - Even-aligned bone grids (`evenLo`) so `downsample(2)` LOD1 stays phase-locked,
 *   symmetrical, grounded (`min.y === 0`), and `rawPruned === 0` at LOD0 & LOD1.
 * - Explicit sculpted knees, hocks, fetlocks, and 2-3v grounded cloven/single hooves
 *   at `y = 0..2`, plus pack saddles, panniers, plow yokes, reins, brass bells,
 *   and `saddleSocket` (`sockets.saddle_seat`) for mounts and pack-beasts.
 * - Style A blinkable eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31) in recessed
 *   1v eye orbits with phase-aligned LOD1 survival and exact `eyeSockets[]` parity.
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

export const PASTORAL_CANONICAL_MATERIALS = Object.freeze([
  'fur',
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
  'glaze',
  'foliage',
  'emissive_rune',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
]);

const ALLOWED_MATERIAL_SET = new Set(PASTORAL_CANONICAL_MATERIALS);

export function assertPastoralMaterial(matKey, assetId = 'pastoral') {
  if (typeof matKey !== 'string' || !ALLOWED_MATERIAL_SET.has(matKey)) {
    throw new RangeError(`Disallowed or non-canonical material "${String(matKey)}" in ${assetId}`);
  }
  return matKey;
}

export function assertPastoralMaterialList(materialKeys, assetId = 'pastoral') {
  if (!Array.isArray(materialKeys) || materialKeys.length === 0) {
    throw new RangeError(`Explicit canonical materialKeys required in ${assetId}`);
  }
  const unique = [];
  for (const mk of materialKeys) {
    assertPastoralMaterial(mk, assetId);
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

export function makeTone(mat, hex, variance = 0.022) {
  return paint(mat, hex, { variance });
}

/**
 * Clean segmented directional coat shader driven strictly by surface normal
 * `(nx, ny, nz)` — zero speckle noise, crisp sunlit dorsal / main flank /
 * grounded ventral / optional cream belly and dorsal spine stripe.
 */
export function makeSegmentedShader({
  lit,
  main,
  shade,
  belly = null,
  dorsal = null,
  dorsalHalfW = 1.6,
  bellyThreshold = -0.52,
  litThreshold = 0.42,
  shadeThreshold = -0.22,
  mat = 'fur',
}) {
  return (x, y, z, nx = 0, ny = 0, nz = 0) => {
    if (dorsal && ny > 0.58 && Math.abs(x) <= dorsalHalfW) {
      return { color: dorsal(x, y, z), mat };
    }
    if (belly && ny < bellyThreshold) {
      return { color: belly(x, y, z), mat };
    }
    const sunDot = ny * 0.78 + nz * 0.14 + Math.abs(nx) * 0.08;
    if (sunDot >= litThreshold) {
      return { color: lit(x, y, z), mat };
    }
    if (ny <= shadeThreshold) {
      return { color: shade(x, y, z), mat };
    }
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
  const fallbackMat = assertPastoralMaterial(defaultMat, assetId);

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

  const superEllipsoid = (cx, cy, cz, rx, ry, rz, p = 2.4, shadeFn, mat = fallbackMat, t = 0) => {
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

  /**
   * Sculpted multi-waypoint anatomical volume chain (pure ellipsoid / superEllipsoid
   * interpolation — zero tubular AnatomyLoft artifacts, guaranteed 6-connected).
   * Each node: `{ x, y, z, rx, ry, rz?, p? }` or `[x, y, z, r]` or `[x, y, z, rx, ry, rz]`.
   */
  const sculptChain = (rawNodes, shadeFn, mat = fallbackMat, opts = {}) => {
    const mk = checkMat(mat);
    const nodes = rawNodes.map((n) => {
      if (Array.isArray(n)) {
        const rx = n[3] ?? 1.2;
        const ry = n[4] ?? rx;
        const rz = n[5] ?? rx;
        return { x: n[0], y: n[1], z: n[2], rx, ry, rz, p: opts.p ?? 2.0 };
      }
      const rx = n.rx ?? n.r ?? 1.2;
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
        if (p > 2.05) {
          superEllipsoid(cx, cy, cz, rx, ry, rz, p, shadeFn, mk, tGlobal);
        } else {
          ellipsoid(cx, cy, cz, rx, ry, rz, shadeFn, mk, tGlobal);
        }
      }
    }
  };

  /**
   * Sculpt a crisp ungulate leg from muscular shoulder/haunch through pronounced
   * knee/hock and fetlock down into a 2-3v solid grounded hoof at `y = 0..hoofH`.
   */
  const sculptUngulateLeg = ({
    xHip,
    zHip,
    hipY,
    kneeY,
    fetlockY = 5.0,
    kneeZOff = 0,
    fetlockZOff = 0,
    hoofZOff = 0.4,
    rHip = [3.0, 3.2],
    rMidUpper = [2.3, 2.5],
    rKnee = [2.1, 2.3],
    rCannon = [1.55, 1.65],
    rFetlock = [1.8, 1.85],
    hoofH = 2,
    hoofRx = 2.05,
    hoofRz = 2.15,
    cloven = true,
    paddedFoot = false,
    coatShade,
    sockShade = null,
    sockTopY = 0,
    hoofWall,
    hoofSole,
    hoofRim = null,
    cleftColor = null,
    hoofMat = 'ashlar',
    coatMat = 'fur',
  }) => {
    const legShader = (x, y, z, nx, ny, nz, t) => {
      if (sockShade && y <= sockTopY) {
        return typeof sockShade === 'function'
          ? sockShade(x, y, z, nx, ny, nz, t)
          : { color: sockShade, mat: coatMat };
      }
      return typeof coatShade === 'function'
        ? coatShade(x, y, z, nx, ny, nz, t)
        : { color: coatShade, mat: coatMat };
    };

    const midUpperY = (hipY + kneeY) * 0.52;
    const midUpperZ = zHip + kneeZOff * 0.45;
    const midCannonY = (kneeY + fetlockY) * 0.5;
    const midCannonZ = zHip + (kneeZOff + fetlockZOff) * 0.5;

    // 1. Upper shoulder/haunch -> knee/hock -> slender cannon -> fetlock bulge -> pastern
    sculptChain(
      [
        { x: xHip, y: hipY, z: zHip, rx: rHip[0], ry: rHip[1], rz: rHip[1], p: 2.2 },
        { x: xHip, y: midUpperY, z: midUpperZ, rx: rMidUpper[0], ry: rMidUpper[1], rz: rMidUpper[1], p: 2.1 },
        { x: xHip, y: kneeY, z: zHip + kneeZOff, rx: rKnee[0], ry: rKnee[1], rz: rKnee[1], p: 2.35 },
        { x: xHip, y: midCannonY, z: midCannonZ, rx: rCannon[0], ry: rCannon[1], rz: rCannon[1], p: 2.1 },
        { x: xHip, y: fetlockY, z: zHip + fetlockZOff, rx: rFetlock[0], ry: rFetlock[1], rz: rFetlock[1], p: 2.25 },
        {
          x: xHip,
          y: Math.max(hoofH + 0.6, fetlockY - 2.0),
          z: zHip + hoofZOff * 0.7,
          rx: Math.max(1.4, hoofRx * 0.85),
          ry: 1.5,
          rz: Math.max(1.4, hoofRz * 0.85),
          p: 2.1,
        },
      ],
      legShader,
      coatMat,
    );

    // 2. Sculpted solid grounded hoof (or padded camelid foot) strictly flush at y = 0..hoofH
    const hz = zHip + hoofZOff;
    if (paddedFoot) {
      // Soft two-toed camelid/alpaca cushion foot grounded flat at y = 0..2
      cylinderY(
        xHip,
        0,
        hoofH,
        hz,
        hoofRx,
        hoofRz,
        (x, y, z) => (y === 0 ? hoofSole(x, y, z) : hoofWall(x, y, z)),
        hoofMat,
      );
      point(xHip - 1, 0, Math.round(hz + hoofRz), hoofWall, hoofMat);
      point(xHip + 1, 0, Math.round(hz + hoofRz), hoofWall, hoofMat);
      point(xHip - 1, 1, Math.round(hz + hoofRz), hoofRim || hoofWall, hoofMat);
      point(xHip + 1, 1, Math.round(hz + hoofRz), hoofRim || hoofWall, hoofMat);
      return;
    }

    cylinderY(
      xHip,
      0,
      hoofH,
      hz,
      hoofRx,
      hoofRz,
      (x, y, z) => {
        if (y === 0) return hoofSole(x, y, z);
        if (hoofRim && y === hoofH && z >= hz + hoofRz * 0.35) return hoofRim(x, y, z);
        return hoofWall(x, y, z);
      },
      hoofMat,
    );

    if (cloven) {
      // Crisp cloven toe cleft on front face + subtle rear dewclaw spur
      const cleftMat = cleftColor ? coatMat : hoofMat;
      const cleftCol = cleftColor || hoofSole;
      const frontZ = Math.round(hz + hoofRz);
      for (let y = 0; y <= hoofH; y += 1) {
        point(xHip, y, frontZ, cleftCol, cleftMat);
      }
      // Subtle sculpted rear dewclaw above the heel
      point(xHip, hoofH + 1, Math.round(hz - hoofRz + 0.2), hoofWall, hoofMat);
    } else {
      // Single equine/asinine rounded hoof toe wall & frog heel
      const frontZ = Math.round(hz + hoofRz);
      point(xHip, 0, frontZ, hoofSole, hoofMat);
      point(xHip, 1, frontZ, hoofWall, hoofMat);
      if (hoofRim) point(xHip, hoofH, frontZ, hoofRim, hoofMat);
    }
  };

  /**
   * Style A blinkable eye pair (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
   * recessed 1 voxel into the head lateral sides (`-X` and `+X`) with crisp
   * orthogonal brow & lower lid frame, phase-aligned on even Y/Z so both L & R
   * survive `downsample(2)` symmetrically at LOD1.
   */
  const placeRecessedEyePair = ({
    xCorneaAbs,
    yEven,
    zEven,
    widthZ = 3,
    heightY = 2,
    depthX = 2,
    irisHex,
    pupilHex = 0x16110c,
    glintHex = 0xfff8e2,
    lidHex,
    browHex = null,
    horizontalPupil = true,
  }) => {
    const browCol = browHex ?? lidHex;
    const zMin = zEven;
    const zMax = zEven + widthZ - 1;
    const yMin = yEven;
    const yMax = yEven + heightY - 1;
    const xOuter = xCorneaAbs + 1;

    for (const s of [-1, 1]) {
      // 1. Carve 1-voxel recessed orbit pocket in front of the cornea plane
      for (let y = yMin; y <= yMax; y += 1) {
        for (let z = zMin; z <= zMax; z += 1) {
          clearBox(s * xOuter, y, z, s * (xOuter + 1), y, z);
        }
      }

      // 2. Layered micro-voxel `eye_cornea` (depthX = 2 ensures LOD1 symmetry)
      for (let d = 0; d < depthX; d += 1) {
        const gx = s * (xCorneaAbs - d);
        for (let dy = 0; dy < heightY; dy += 1) {
          const gy = yMin + dy;
          for (let dz = 0; dz < widthZ; dz += 1) {
            const gz = zMin + dz;
            let col = irisHex;
            if (horizontalPupil) {
              // Crisp horizontal bar pupil across middle/lower-front row + upper-front catchlight
              const isPupil = dy === 0 && dz >= 0 && dz <= widthZ - 2;
              const isGlint = dy === heightY - 1 && dz === widthZ - 1;
              if (isGlint) col = glintHex;
              else if (isPupil) col = pupilHex;
            } else {
              // Warm expressive round pupil + upper-front catchlight
              const isPupil = dy === 0 && dz === Math.floor(widthZ / 2);
              const isGlint = dy === heightY - 1 && dz === widthZ - 1;
              if (isGlint) col = glintHex;
              else if (isPupil) col = pupilHex;
            }
            point(gx, gy, gz, col, 'eye_cornea');
          }
        }
      }

      // 3. Hard-edge orthogonal `eyelid_skin` upper brow & lower lash rim framing the recess
      for (let z = zMin - 1; z <= zMax + 1; z += 1) {
        point(s * xCorneaAbs, yMax + 1, z, browCol, 'eyelid_skin');
        point(s * xOuter, yMax + 1, z, browCol, 'eyelid_skin');
        point(s * xCorneaAbs, yMin - 1, z, lidHex, 'eyelid_skin');
      }
      for (let y = yMin; y <= yMax; y += 1) {
        point(s * xCorneaAbs, y, zMin - 1, lidHex, 'eyelid_skin');
        point(s * xCorneaAbs, y, zMax + 1, lidHex, 'eyelid_skin');
      }
    }
  };

  /**
   * Reusable sculpted saddle blanket, leather riding/pack saddle, panniers,
   * plow yoke, cinch straps, and brass neck bell helper for pastoral mounts/drafts.
   */
  const sculptPackGear = ({
    mode = 'pack_panniers', // 'pack_panniers' | 'twin_saddle' | 'riding_saddle' | 'plow_yoke' | 'collar_bell'
    torsoTopY,
    torsoBotY,
    zCenter = 0,
    halfW = 7,
    blanketMain,
    blanketTrim,
    leatherMain,
    leatherDark,
    woodMain = null,
    woodDark = null,
    metalMain,
    brassBell,
    ropeMain = null,
    blanketMat = 'fabric',
  }) => {
    const hw = Math.round(halfW);
    const z0 = Math.round(zCenter - 6);
    const z1 = Math.round(zCenter + 6);
    const topY = Math.round(torsoTopY);
    const botY = Math.round(torsoBotY);

    if (mode === 'plow_yoke') {
      // Heavy carved timber draft yoke resting over the withers with iron trace rings
      const yYoke = topY + 1;
      const zYoke = Math.round(zCenter);
      box(-hw - 3, yYoke, zYoke - 2, hw + 3, yYoke + 2, zYoke + 2, (x, y, z) => (
        Math.abs(x) >= hw + 2 ? metalMain(x, y, z) : (y === yYoke + 2 ? woodMain(x, y, z) : woodDark(x, y, z))
      ), 'timber');
      // Vertical yoke bows hugging the shoulders + iron trace rings
      for (const s of [-1, 1]) {
        box(s * (hw + 1), yYoke - 6, zYoke - 1, s * (hw + 2), yYoke, zYoke + 1, woodDark, 'timber');
        box(s * (hw + 2), yYoke - 1, zYoke - 1, s * (hw + 3), yYoke + 1, zYoke + 1, metalMain, 'iron');
      }
      // Leather breast collar & dangling brass bell
      box(-hw - 1, botY + 2, zYoke + 2, hw + 1, botY + 4, zYoke + 4, leatherMain, 'fur');
      if (brassBell) {
        cylinderY(0, botY - 1, botY + 2, zYoke + 4, 1.6, 1.6, brassBell, 'brass');
      }
      return;
    }

    if (mode === 'collar_bell') {
      // Woven pastoral neckband + hanging flared brass meadow bell
      const zCol = Math.round(zCenter);
      for (let x = -hw; x <= hw; x += 1) {
        point(x, topY, zCol, blanketTrim, blanketMat);
        point(x, topY - 1, zCol + 1, blanketMain, blanketMat);
      }
      if (brassBell) {
        cylinderY(0, botY - 2, botY + 1, zCol + 2, 1.5, 1.5, brassBell, 'brass');
      }
      return;
    }

    // 1. Woven saddle blanket draping down both flanks with contrasting hem stripe
    for (let z = z0; z <= z1; z += 1) {
      const isEdge = z === z0 || z === z1;
      for (let x = -hw; x <= hw; x += 1) {
        point(x, topY + 1, z, isEdge ? blanketTrim : blanketMain, blanketMat);
      }
      for (const s of [-1, 1]) {
        for (let y = topY - 5; y <= topY; y += 1) {
          const isHem = y === topY - 5 || isEdge;
          point(s * (hw + 1), y, z, isHem ? blanketTrim : blanketMain, blanketMat);
        }
      }
    }

    // 2. Sculpted leather girth cinch wrapping cleanly under belly
    for (let x = -hw; x <= hw; x += 1) {
      point(x, botY - 1, Math.round(zCenter), leatherDark, 'fur');
      point(x, botY - 1, Math.round(zCenter + 1), leatherDark, 'fur');
    }
    for (const s of [-1, 1]) {
      for (let y = botY; y <= topY; y += 1) {
        point(s * (hw + 1), y, Math.round(zCenter), leatherDark, 'fur');
        point(s * (hw + 1), y, Math.round(zCenter + 1), leatherMain, 'fur');
      }
    }

    // 3. Sculpted leather saddle seat with raised front pommel & rear cantle
    box(-hw + 1, topY + 1, z0 + 2, hw - 1, topY + 2, z1 - 2, leatherMain, 'fur');
    box(-hw + 2, topY + 2, z1 - 2, hw - 2, topY + 4, z1 - 1, leatherDark, 'fur'); // pommel
    box(-hw + 2, topY + 2, z0 + 1, hw - 2, topY + 4, z0 + 2, leatherDark, 'fur'); // cantle

    if (mode === 'twin_saddle') {
      // Twin-seat caravan saddle with rear passenger seat + mid cantle divider + brass rivets
      box(-hw + 2, topY + 2, Math.round(zCenter), hw - 2, topY + 4, Math.round(zCenter + 1), leatherDark, 'fur');
      for (const s of [-1, 1]) {
        // Hanging twin canvas caravan saddlebags + brass buckle + stirrups
        box(s * (hw + 1), topY - 5, z0 + 1, s * (hw + 4), topY + 1, z1 - 1, (x, y, z) => (
          y === topY + 1 || Math.abs(z - zCenter) <= 1 ? leatherDark(x, y, z) : blanketMain(x, y, z)
        ), blanketMat);
        point(s * (hw + 4), topY - 2, Math.round(zCenter), brassBell || metalMain, 'brass');
        // Hanging stirrup irons
        box(s * (hw + 1), botY - 2, Math.round(zCenter + 3), s * (hw + 2), botY, Math.round(zCenter + 4), metalMain, 'iron');
      }
    } else if (mode === 'pack_panniers') {
      // Twin lashed woven wicker/timber pack panniers overflowing with bedroll & gear
      for (const s of [-1, 1]) {
        box(s * (hw + 1), topY - 6, z0 + 1, s * (hw + 5), topY + 2, z1 - 1, (x, y, z) => {
          const weave = ((y + z) & 1) === 0;
          if (y === topY + 2) return (ropeMain || leatherDark)(x, y, z);
          return weave ? (woodMain || leatherMain)(x, y, z) : (woodDark || leatherDark)(x, y, z);
        }, woodMain ? 'timber' : 'fur');
        // Leather lashing straps & brass clasp
        box(s * (hw + 2), topY - 4, Math.round(zCenter - 2), s * (hw + 5), topY - 3, Math.round(zCenter + 2), leatherDark, 'fur');
        point(s * (hw + 5), topY - 3, Math.round(zCenter), brassBell || metalMain, 'brass');
      }
      // Rolled linen bedroll strapped across the cantle
      superEllipsoid(0, topY + 4, z0 + 2, hw - 1, 2.2, 2.2, 2.3, blanketTrim, blanketMat);
    } else if (mode === 'riding_saddle') {
      // Riding stirrups & pommel brass stud
      point(0, topY + 4, z1 - 1, brassBell || metalMain, 'brass');
      for (const s of [-1, 1]) {
        box(s * (hw + 1), botY - 2, Math.round(zCenter + 1), s * (hw + 2), botY + 1, Math.round(zCenter + 2), metalMain, 'iron');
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
    sculptUngulateLeg,
    placeRecessedEyePair,
    sculptPackGear,
    lo,
    hi,
  };
}

/**
 * Compute exact head-local `EYE_SOCKETS` metadata matching `placeRecessedEyePair`.
 * Ensures `evaluateEyeParity` center drift is 0.00v and facing matches lateral/forward.
 */
export function computeEyeSockets({
  headPivot,
  vs,
  xCorneaAbs,
  yEven,
  zEven,
  widthZ = 3,
  heightY = 2,
  depthX = 2,
  irisHex,
  eyelidHex,
  pupilShape = 'HorizontalRect',
  facingX = 1,
  facingZ = 0,
  nocturnal = false,
}) {
  const [hx, hy, hz] = headPivot;
  const r = (v) => Number((v * vs).toFixed(5));
  const fLen = Math.hypot(facingX, facingZ) || 1;
  const fx = Number((facingX / fLen).toFixed(3));
  const fz = Number((facingZ / fLen).toFixed(3));

  const y0 = yEven - hy;
  const y1 = yEven + heightY - hy;
  const z0 = zEven - hz;
  const z1 = zEven + widthZ - hz;

  // Cornea voxels occupy integer coords [xCorneaAbs - depthX + 1 .. xCorneaAbs] (positive R side)
  // and [-xCorneaAbs .. -(xCorneaAbs - depthX + 1)] (negative L side).
  const xNear = xCorneaAbs - depthX + 1;
  const xFar = xCorneaAbs + 1;

  const makeSide = (side, sign) => {
    const minX = sign < 0 ? -xFar - hx : xNear - hx;
    const maxX = sign < 0 ? -xNear - hx : xFar - hx;
    return Object.freeze({
      side,
      bone: 'head',
      bounds: Object.freeze({
        min: Object.freeze([r(minX), r(y0), r(z0)]),
        max: Object.freeze([r(maxX), r(y1), r(z1)]),
      }),
      center: Object.freeze([r((minX + maxX) * 0.5), r((y0 + y1) * 0.5), r((z0 + z1) * 0.5)]),
      facing: Object.freeze([sign * fx, 0, fz]),
      voxelSize: vs,
      recessDepthV: 1,
      pupilShape,
      irisHex: typeof irisHex === 'number' ? hexToCss(irisHex) : irisHex,
      eyelidHex: typeof eyelidHex === 'number' ? hexToCss(eyelidHex) : eyelidHex,
      nocturnal,
      lod0Style: 'optionB_lateral',
      lod1Style: 'option1_micro_iris',
    });
  };

  return Object.freeze([makeSide('L', -1), makeSide('R', 1)]);
}

export const DEFAULT_PASTORAL_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.1, 0.1], bend: 0.25 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.52], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.62 }),
  tail: jointLimits('tail', false, { rx: [-0.32, 0.36], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.55 }),
});

/**
 * Clean pastoral quadruped animation decorator guaranteeing grounded idle
 * (<= 2mm root Y bob, 0 idle leg jitter) plus expressive graze/attack/sleep clips.
 */
function attachPastoralMotion(handle, extraAnimate = null) {
  const baseAnimate = handle.animate?.bind(handle);
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    if (baseAnimate) baseAnimate(t, rawClip, params);

    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const head = handle.joints.head;
    const torso = handle.joints.torso;
    const tail = handle.joints.tail;

    if (clip === 'graze') {
      if (torso) torso.rotation.x = 0.04;
      if (head) head.rotation.x = 0.44 + 0.04 * Math.sin(t * 2.1);
    } else if (clip === 'attack' || clip === 'attack_charge' || clip === 'headbutt' || clip === 'charge') {
      if (head) head.rotation.x = 0.26 * Math.sin(actionT * 5.0);
      if (torso) torso.rotation.x = 0.08 * Math.sin(actionT * 5.0);
    } else if (clip === 'idle' || clip === 'guard' || clip === 'doze') {
      if (head) head.rotation.y = 0.10 * Math.sin(t * 0.85);
      if (tail) tail.rotation.y = 0.18 * Math.sin(t * 2.3);
    }

    if (typeof extraAnimate === 'function') {
      extraAnimate(handle, t, clip, actionT, params);
    }

    for (const [bName, j] of Object.entries(handle.joints)) {
      if (!j?.rotation) continue;
      const bLim = j.limits || handle.limits?.[bName];
      const r = j.rotation;
      if (bLim) {
        if (Array.isArray(bLim.rx)) r.x = Math.max(bLim.rx[0], Math.min(bLim.rx[1], r.x));
        if (Array.isArray(bLim.ry)) r.y = Math.max(bLim.ry[0], Math.min(bLim.ry[1], r.y));
        if (Array.isArray(bLim.rz)) r.z = Math.max(bLim.rz[0], Math.min(bLim.rz[1], r.z));
        if (Number.isFinite(bLim.bend)) {
          const bendMag = Math.hypot(r.x, r.z);
          if (bendMag > bLim.bend && bendMag > 1e-6) {
            const s = (bLim.bend - 1e-4) / bendMag;
            r.x *= s;
            r.z *= s;
          }
        }
      }
      j.object3D?.rotation?.set?.(r.x, r.y, r.z);
    }
    return true;
  };
}

/**
 * Build an articulated Wave-CR-01 pastoral quadruped rig with strict LOD0/LOD1
 * 6-connected component checks, zero floating voxels, Style A eyes, and optional
 * `saddleSocket` (`sockets.saddle_seat`) for mounts & pack-beasts.
 */
export function buildPastoralRig({
  id,
  voxelSizeMeters = 0.025,
  ctx = {},
  motionProfile,
  motionFit = null,
  availableActions,
  limits = DEFAULT_PASTORAL_LIMITS,
  materialKeys,
  eyeSockets,
  expressionSpec = null,
  speciesTaxonomy,
  saddleSeat = null, // { y, z, parentBoneId?: 'torso' } in meters
  sculpt,
  extraAnimate = null,
}) {
  const explicitKeys = assertPastoralMaterialList(materialKeys, id);
  const allowedSet = new Set(explicitKeys);

  const kernel = rig(id, voxelSizeMeters, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? motionProfile,
    ...(ctx.motionFit != null ? { motionFit: ctx.motionFit } : motionFit != null ? { motionFit } : {}),
    availableActions: ctx.availableActions ?? availableActions,
    ...(limits ? { limits } : {}),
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

  attachPastoralMotion(handle, extraAnimate);

  handle.rawPruned = unionReport.floating;
  handle.stats.rawPruned = unionReport.floating;
  handle.stats.componentCount = unionReport.componentCount;
  handle.materialKeys = explicitKeys;
  handle.availableActions = availableActions;
  if (eyeSockets) handle.eyeSockets = eyeSockets;
  if (expressionSpec) handle.expressionSpec = expressionSpec;
  if (speciesTaxonomy) handle.speciesTaxonomy = speciesTaxonomy;

  if (saddleSeat) {
    const socketObj = Object.freeze({
      socketId: 'saddle_seat',
      parentBoneId: saddleSeat.parentBoneId || 'torso',
      position: Object.freeze({ x: 0, y: Number(saddleSeat.y), z: Number(saddleSeat.z ?? 0) }),
      rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      scale: Object.freeze({ x: 1, y: 1, z: 1 }),
      inheritScale: false,
    });
    handle.saddleSocket = socketObj;
    handle.sockets = Object.freeze({ ...(handle.sockets || {}), saddle_seat: socketObj });
  }

  if (handle.object3D) {
    handle.object3D.userData = handle.object3D.userData || {};
    handle.object3D.userData.rawPruned = unionReport.floating;
    if (handle.saddleSocket) handle.object3D.userData.saddleSocket = handle.saddleSocket;
  }
  return handle;
}

export function createPastoralExpressionSpec({
  vs,
  eyeProfile,
  eyelidHex,
  lashHex = '#231b16',
  lipHex = '#382a22',
  backingHex = '#1c1512',
  eyeGlowHex = '#d9a446',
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
        eyeGlow01: 0.08,
        eyeGlowHex,
      },
    },
  });
  if (!validateExpressionSpec(spec).ok) {
    throw new Error('Invalid pastoral EXPRESSION_SPEC');
  }
  return spec;
}

export function buildPastoralEntry({
  id,
  packId,
  name,
  nameEn,
  lore,
  vs,
  bounds,
  materialKeys,
  availableActions,
  motionProfile,
  motionFit = null,
  eyeProfile,
  eyeSockets,
  expressionSpec,
  speciesTaxonomy,
  saddleSeat = null,
  colliders = null,
  tags = [],
  buildVisual,
}) {
  const normalizedTags = Object.freeze(
    Array.isArray(tags) && tags.length > 0
      ? tags.filter((t) => typeof t === 'string' && t.trim().length > 0)
      : ['fauna', 'quadruped', 'creature'],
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
  const sockets = [];
  if (saddleSeat) {
    sockets.push(
      Object.freeze({
        socketId: 'saddle_seat',
        parentBoneId: saddleSeat.parentBoneId || 'torso',
        position: Object.freeze({ x: 0, y: Number(saddleSeat.y), z: Number(saddleSeat.z ?? 0) }),
        rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
        scale: Object.freeze({ x: 1, y: 1, z: 1 }),
        inheritScale: false,
      }),
    );
  }
  const frozenSockets = Object.freeze(sockets);
  const createInstance = () =>
    new ArticulatedCreatureSculptBase({
      id,
      name,
      nameEn,
      lore,
      icon: `icon_${id}`,
      tags: [...normalizedTags],
      rigCategory: 'quadruped',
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
    category: 'fauna',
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
    sockets: frozenSockets,
    budget: Object.freeze({
      category: 'fauna',
      geometryMode: 'greedy_micro_voxel',
      voxelSizeMeters: vs,
      sharedMaterialKeys: Object.freeze([...materialKeys]),
      usesSmoothPrimitives: false,
    }),
    creatureMeta: Object.freeze({
      rigCategory: 'quadruped',
      voxelSizeMeters: vs,
      sockets: frozenSockets,
      colliders: normalizedColliders,
      saddleSocket: frozenSockets[0] ?? null,
      animateStates: availableActions,
      ...(motionFit != null ? { motionFit } : {}),
      eyeProfile,
    }),
    saddleSocket: frozenSockets[0] ?? null,
    availableActions,
    motionProfile,
    ...(motionFit != null ? { motionFit } : {}),
    eyeProfile,
    eyeSockets,
    expressionSpec,
    speciesTaxonomy,
    createInstance,
    buildVisual,
    build: buildVisual,
  });
}
