/**
 * @file src/content/packs/shared/megafaunaBeastRigKit.js
 * Clean Wave-CR-02 shared micro-voxel sculpting & rigging kit (`0.024m - 0.032m`)
 * for armored rhinos, mountain/mossback bears, crag/thunder/ember lions,
 * nightshade panther, snow leopards, snow/magma apes, and rimehide wendigo.
 *
 * Craft Bar Guarantees:
 * - Zero `three` imports, zero `AnatomyLoft`, zero `coatFlowRelief`, zero raw
 *   `hash(x, y, z)` speckle noise.
 * - Clean segmented normal shading paired with `paint()` PBR semantic materials
 *   (zero `matte_voxel` / `unknown_solid` / static fluid keys).
 * - Dual-style blinkable eyes:
 *   - Style A (`eyeStyle: 'cornea'`): `eye_cornea` (ID 30) + `eyelid_skin` (ID 31)
 *   - Style B (`eyeStyle: 'luminous'`): `eye_luminous` (ID 33) + `eyelid_skin` (ID 31),
 *     strictly decoupled from body `emissive_rune` (ID 18).
 * - Guaranteed zero `articulated_seam_gap` & zero `articulated_flat_end_cap`,
 *   even-aligned grids (`evenLo`), thick grounded paws/hooves at `y = 0..2`,
 *   and `rawPruned === 0` + 1 6-connected component per bone at LOD0 and LOD1.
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

export const MEGAFAUNA_CANONICAL_MATERIALS = Object.freeze([
  'fur',
  'scale',
  'ashlar',
  'stone',
  'plaster',
  'timber',
  'fabric',
  'silk',
  'brass',
  'iron',
  'forged_metal',
  'metal',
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

const ALLOWED_MATERIAL_SET = new Set(MEGAFAUNA_CANONICAL_MATERIALS);

export function assertMegafaunaMaterial(matKey, assetId = 'megafauna') {
  if (typeof matKey !== 'string' || !ALLOWED_MATERIAL_SET.has(matKey)) {
    throw new RangeError(`Disallowed or non-canonical material "${String(matKey)}" in ${assetId}`);
  }
  return matKey;
}

export function assertMegafaunaMaterialList(materialKeys, assetId = 'megafauna') {
  if (!Array.isArray(materialKeys) || materialKeys.length === 0) {
    throw new RangeError(`Explicit canonical materialKeys required in ${assetId}`);
  }
  const unique = [];
  for (const mk of materialKeys) {
    assertMegafaunaMaterial(mk, assetId);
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

/**
 * Create a clean `paint()` tone function.
 * Note: `brushStyle` must be a `paint()` brush (`'fur'`, `'ashlar'`, `'timber'`,
 * `'metal'`, `'silk'`, `'plaster'`, `'thatch'`), separate from the semantic voxel tag!
 */
export function makeTone(brushStyle, hex, variance = 0.018) {
  return paint(brushStyle, hex, { variance });
}

export function makeSegmentedShader({
  lit,
  main,
  shade,
  belly = null,
  dorsal = null,
  dorsalHalfW = 2.0,
  bellyThreshold = -0.52,
  litThreshold = 0.42,
  shadeThreshold = -0.22,
  mat = 'fur',
}) {
  return (x, y, z, nx = 0, ny = 0, nz = 0) => {
    if (dorsal && ny > 0.56 && Math.abs(x) <= dorsalHalfW) {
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
  const fallbackMat = assertMegafaunaMaterial(defaultMat, assetId);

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
   * Sculpt a grounded megafauna leg with thick footpad / paws / rhino toes
   * strictly flush at `y = 0..padH` + sculpted claws/nails.
   */
  const sculptBeastLeg = ({
    xHip,
    zHip,
    hipY,
    kneeY,
    ankleY = 6,
    kneeZOff = 0,
    ankleZOff = 0,
    pawZOff = 1.6,
    rHip = [4.2, 4.6],
    rKnee = [3.1, 3.3],
    rLower = [2.6, 2.8],
    rAnkle = [2.5, 2.6],
    padH = 3,
    padRx = 3.2,
    padRz = 4.0,
    footStyle = 'paw', // 'paw' | 'bear_paw' | 'rhino_pillar' | 'ape_knuckle'
    coatShade,
    padShade,
    clawShade = null,
    coatMat = 'fur',
    padMat = 'eyelid_skin',
    clawMat = 'ashlar',
  }) => {
    const midUpY = (hipY + kneeY) * 0.52;
    const midUpZ = zHip + kneeZOff * 0.45;
    const midLoY = (kneeY + ankleY) * 0.5;
    const midLoZ = zHip + (kneeZOff + ankleZOff) * 0.5;

    sculptChain(
      [
        { x: xHip, y: hipY, z: zHip, rx: rHip[0], ry: rHip[1], rz: rHip[1], p: 2.25 },
        { x: xHip, y: midUpY, z: midUpZ, rx: (rHip[0] + rKnee[0]) * 0.52, ry: (rHip[1] + rKnee[1]) * 0.52, rz: (rHip[1] + rKnee[1]) * 0.52, p: 2.2 },
        { x: xHip, y: kneeY, z: zHip + kneeZOff, rx: rKnee[0], ry: rKnee[1], rz: rKnee[1], p: 2.35 },
        { x: xHip, y: midLoY, z: midLoZ, rx: rLower[0], ry: rLower[1], rz: rLower[1], p: 2.2 },
        { x: xHip, y: ankleY, z: zHip + ankleZOff, rx: rAnkle[0], ry: rAnkle[1], rz: rAnkle[1], p: 2.3 },
        { x: xHip, y: padH + 0.6, z: zHip + pawZOff * 0.6, rx: padRx * 0.9, ry: 1.8, rz: padRz * 0.85, p: 2.2 },
      ],
      coatShade,
      coatMat,
    );

    const pz = zHip + pawZOff;
    // Thick, solidly grounded paw/footpad at y = 0..padH
    cylinderY(
      xHip,
      0,
      padH,
      pz,
      padRx,
      padRz,
      (x, y, z, nx, ny, nz) => (y === 0 ? padShade(x, y, z, nx, ny, nz) : coatShade(x, y, z, nx, ny, nz)),
      coatMat,
    );
    // Guarantee bottom pad material on y = 0
    cylinderY(xHip, 0, 0, pz, padRx * 0.92, padRz * 0.92, padShade, padMat);

    if (clawShade) {
      if (footStyle === 'rhino_pillar') {
        // 3 wide chunky rhino keratin toenails across front rim
        for (const dx of [-Math.round(padRx * 0.62), 0, Math.round(padRx * 0.62)]) {
          const cz = Math.round(pz + padRz - Math.abs(dx) * 0.28);
          box(xHip + dx - 0.5, 0, cz, xHip + dx + 0.5, 1, cz + 1, clawShade, clawMat);
        }
      } else if (footStyle === 'bear_paw' || footStyle === 'paw') {
        // 3-4 sculpted toe knuckles + curved forward claws grounded at y=0..1
        const toeOffsets = footStyle === 'bear_paw'
          ? [-Math.round(padRx * 0.72), -Math.round(padRx * 0.25), Math.round(padRx * 0.25), Math.round(padRx * 0.72)]
          : [-Math.round(padRx * 0.6), 0, Math.round(padRx * 0.6)];
        for (const dx of toeOffsets) {
          const cz = Math.round(pz + padRz - Math.abs(dx) * 0.2);
          point(xHip + dx, 0, cz + 1, clawShade, clawMat);
          point(xHip + dx, 1, cz + 1, clawShade, clawMat);
          point(xHip + dx, 1, cz, coatShade, coatMat);
        }
      } else if (footStyle === 'ape_knuckle') {
        // Broad curled knuckle ridge on front of forelimb / plantigrade hind sole
        for (const dx of [-Math.round(padRx * 0.55), 0, Math.round(padRx * 0.55)]) {
          const cz = Math.round(pz + padRz);
          box(xHip + dx, 0, cz, xHip + dx, 1, cz + 1, clawShade, clawMat);
        }
      }
    }
  };

  /**
   * Sculpt layered chunky mane / ruff mass around a beast's neck & shoulders
   * (zero noisy speckles — crisp architectural sculpted tufts).
   */
  const sculptChunkyMane = ({
    cx = 0,
    cy,
    cz,
    rx,
    ry,
    rz,
    tuftCount = 10,
    tuftR = 2.6,
    shadeFn,
    mat = 'fur',
  }) => {
    superEllipsoid(cx, cy, cz, rx, ry, rz, 2.3, shadeFn, mat);
    for (let i = 0; i < tuftCount; i += 1) {
      const ang = (i / tuftCount) * Math.PI * 2;
      const tx = cx + Math.cos(ang) * (rx * 0.84);
      const ty = cy + Math.sin(ang) * (ry * 0.84);
      const tz = cz - 0.6 - (Math.sin(ang) < 0 ? 0.5 : 0.0);
      ellipsoid(tx, ty, tz, tuftR, tuftR * 0.92, tuftR * 1.15, shadeFn, mat, i / tuftCount);
    }
  };

  /**
   * Forward-facing recessed predator eyes (for bears, lions, panthers, leopards, apes, wendigo).
   * Supports BOTH Style A (`eyeStyle: 'cornea'` -> `eye_cornea` ID 30) AND
   * Style B (`eyeStyle: 'luminous'` -> `eye_luminous` ID 33, decoupled from body `emissive_rune`).
   * Even-aligned on X and Y so both L & R eyes survive `downsample(2)` cleanly at LOD1!
   */
  const placeForwardEyePair = ({
    xStartAbs, // positive integer inner X of right eye (e.g. 2 or 3)
    yEven,     // even integer bottom Y of eye
    zCornea,   // Z coordinate of cornea surface
    widthX = 3,
    heightY = 2,
    depthZ = 3,
    eyeStyle = 'cornea', // 'cornea' (ID 30) | 'luminous' (ID 33)
    irisHex,
    pupilHex = 0x140e0a,
    glintHex = 0xfff8dc,
    lidHex,
    browHex = null,
    verticalSlit = true,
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

      // 2. Layered micro-voxel eye (depthZ >= 2 ensures LOD1 symmetry)
      for (let d = 0; d < depthZ; d += 1) {
        const gz = zCornea - d;
        for (let dy = 0; dy < heightY; dy += 1) {
          const gy = yMin + dy;
          for (let dx = 0; dx < widthX; dx += 1) {
            const gx = s * (xStartAbs + dx);
            let col = irisHex;
            if (eyeStyle === 'luminous') {
              // Bright self-luminous core + crisp inner hot highlight (ID 33 eye_luminous)
              const isCore = dy === heightY - 1 && dx === Math.floor(widthX / 2);
              col = isCore ? glintHex : irisHex;
            } else if (verticalSlit) {
              const isSlit = dx === Math.floor(widthX / 2);
              const isGlint = dy === heightY - 1 && dx === (s < 0 ? widthX - 1 : 0);
              if (isGlint) col = glintHex;
              else if (isSlit) col = pupilHex;
            } else {
              const isPupil = dy === 0 && dx === Math.floor(widthX / 2);
              const isGlint = dy === heightY - 1 && dx === 0;
              if (isGlint) col = glintHex;
              else if (isPupil) col = pupilHex;
            }
            point(gx, gy, gz, col, eyeMat);
          }
        }
      }

      // 3. Hard-edge orthogonal `eyelid_skin` upper brow ridge & lower lid shutter frame
      for (let gx = xA - 1; gx <= xB + 1; gx += 1) {
        point(gx, yMax + 1, zCornea, browCol, 'eyelid_skin');
        point(gx, yMax + 1, zOuter, browCol, 'eyelid_skin');
        point(gx, yMin - 1, zCornea, lidHex, 'eyelid_skin');
      }
      for (let gy = yMin; gy <= yMax; gy += 1) {
        point(xA - 1, gy, zCornea, lidHex, 'eyelid_skin');
        point(xB + 1, gy, zCornea, lidHex, 'eyelid_skin');
      }
    }
  };

  /**
   * Lateral recessed eyes (for rhinos) supporting both Style A (`eye_cornea` ID 30)
   * and Style B (`eye_luminous` ID 33).
   */
  const placeLateralEyePair = ({
    xCorneaAbs,
    yEven,
    zEven,
    widthZ = 3,
    heightY = 2,
    depthX = 3,
    eyeStyle = 'cornea',
    irisHex,
    pupilHex = 0x16110c,
    glintHex = 0xfff8e2,
    lidHex,
    browHex = null,
  }) => {
    const eyeMat = eyeStyle === 'luminous' ? 'eye_luminous' : 'eye_cornea';
    const browCol = browHex ?? lidHex;
    const zMin = zEven;
    const zMax = zEven + widthZ - 1;
    const yMin = yEven;
    const yMax = yEven + heightY - 1;
    const xOuter = xCorneaAbs + 1;

    for (const s of [-1, 1]) {
      for (let y = yMin; y <= yMax; y += 1) {
        for (let z = zMin; z <= zMax; z += 1) {
          clearBox(s * xOuter, y, z, s * (xOuter + 1), y, z);
        }
      }
      for (let d = 0; d < depthX; d += 1) {
        const gx = s * (xCorneaAbs - d);
        for (let dy = 0; dy < heightY; dy += 1) {
          const gy = yMin + dy;
          for (let dz = 0; dz < widthZ; dz += 1) {
            const gz = zMin + dz;
            let col = irisHex;
            if (eyeStyle === 'luminous') {
              col = dy === heightY - 1 && dz === widthZ - 1 ? glintHex : irisHex;
            } else {
              const isPupil = dy === 0 && dz === Math.floor(widthZ / 2);
              const isGlint = dy === heightY - 1 && dz === widthZ - 1;
              if (isGlint) col = glintHex;
              else if (isPupil) col = pupilHex;
            }
            point(gx, gy, gz, col, eyeMat);
          }
        }
      }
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

  return {
    point,
    clearBox,
    box,
    ellipsoid,
    superEllipsoid,
    cylinderY,
    sculptChain,
    sculptBeastLeg,
    sculptChunkyMane,
    placeForwardEyePair,
    placeLateralEyePair,
    lo,
    hi,
  };
}

export function computeForwardEyeSockets({
  headPivot,
  vs,
  xStartAbs,
  yEven,
  zCornea,
  widthX = 3,
  heightY = 2,
  depthZ = 3,
  eyeStyle = 'cornea',
  irisHex,
  eyelidHex,
  pupilShape = 'VerticalSlit',
  nocturnal = true,
}) {
  const [hx, hy, hz] = headPivot;
  const r = (v) => Number((v * vs).toFixed(5));
  const y0 = yEven - hy;
  const y1 = yEven + heightY - hy;
  const z0 = zCornea - depthZ + 1 - hz;
  const z1 = zCornea + 1 - hz;

  const makeSide = (side, sign) => {
    const minX = sign < 0 ? -(xStartAbs + widthX) - hx : xStartAbs - hx;
    const maxX = sign < 0 ? -xStartAbs - hx : xStartAbs + widthX - hx;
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

export function computeLateralEyeSockets({
  headPivot,
  vs,
  xCorneaAbs,
  yEven,
  zEven,
  widthZ = 3,
  heightY = 2,
  depthX = 3,
  eyeStyle = 'cornea',
  irisHex,
  eyelidHex,
  pupilShape = 'Round',
  nocturnal = false,
}) {
  const [hx, hy, hz] = headPivot;
  const r = (v) => Number((v * vs).toFixed(5));
  const y0 = yEven - hy;
  const y1 = yEven + heightY - hy;
  const z0 = zEven - hz;
  const z1 = zEven + widthZ - hz;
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
      facing: Object.freeze([sign, 0, 0]),
      voxelSize: vs,
      recessDepthV: 1,
      eyeMaterialKey: eyeStyle === 'luminous' ? 'eye_luminous' : 'eye_cornea',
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

export const DEFAULT_MEGAFAUNA_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.1, 0.1], bend: 0.25 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.44], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.60 }),
  tail: jointLimits('tail', false, { rx: [-0.34, 0.42], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.62 }),
});

function attachMegafaunaMotion(handle, extraAnimate = null) {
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

    if (clip === 'roar' || clip === 'stand' || clip === 'threaten' || clip === 'special') {
      if (head) head.rotation.x = -0.22 + 0.06 * Math.sin(actionT * 6.5);
      if (torso) torso.rotation.x = -0.10;
    } else if (clip === 'attack' || clip === 'attack_charge' || clip === 'attack_bite' || clip === 'attack_claw_l' || clip === 'attack_claw_r') {
      if (head) head.rotation.x = 0.22 * Math.sin(actionT * 5.2);
      if (torso) torso.rotation.x = 0.08 * Math.sin(actionT * 5.2);
    } else if (clip === 'idle' || clip === 'guard' || clip === 'prowl') {
      if (head) head.rotation.y = 0.10 * Math.sin(t * 0.85);
      if (tail) tail.rotation.y = 0.22 * Math.sin(t * 2.1);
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

export function buildMegafaunaRig({
  id,
  voxelSizeMeters = 0.026,
  archetype = 'quadruped',
  ctx = {},
  motionProfile,
  motionFit = null,
  availableActions,
  limits = DEFAULT_MEGAFAUNA_LIMITS,
  materialKeys,
  eyeSockets,
  expressionSpec = null,
  speciesTaxonomy,
  saddleSeat = null,
  sculpt,
  extraAnimate = null,
}) {
  const explicitKeys = assertMegafaunaMaterialList(materialKeys, id);
  const allowedSet = new Set(explicitKeys);

  const kernel = rig(id, voxelSizeMeters, archetype, ctx, {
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

  attachMegafaunaMotion(handle, extraAnimate);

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

export function createMegafaunaExpressionSpec({
  vs,
  eyeProfile,
  eyelidHex,
  lashHex = '#1f1814',
  lipHex = '#382820',
  backingHex = '#1c1411',
  eyeGlow01 = 0.2,
  eyeGlowHex = '#f0b238',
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
    throw new Error('Invalid megafauna EXPRESSION_SPEC');
  }
  return spec;
}

export function buildMegafaunaEntry({
  id,
  packId,
  name,
  nameEn,
  lore,
  category = 'creature',
  rigCategory = 'quadruped',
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
  creatureFamily = null,
  variantMatrix = null,
  saddleSeat = null,
  colliders = null,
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
    sockets: frozenSockets,
    budget: Object.freeze({
      category,
      geometryMode: 'greedy_micro_voxel',
      voxelSizeMeters: vs,
      sharedMaterialKeys: Object.freeze([...materialKeys]),
      usesSmoothPrimitives: false,
    }),
    creatureMeta: Object.freeze({
      rigCategory,
      voxelSizeMeters: vs,
      sockets: frozenSockets,
      colliders: normalizedColliders,
      saddleSocket: frozenSockets[0] ?? null,
      animateStates: availableActions,
      ...(motionFit != null ? { motionFit } : {}),
      eyeProfile,
    }),
    saddleSocket: frozenSockets[0] ?? null,
    ...(creatureFamily ? { creatureFamily } : {}),
    ...(variantMatrix ? { variantMatrix } : {}),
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
