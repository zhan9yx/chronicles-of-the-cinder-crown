/**
 * @file src/content/packs/fauna/pastoral_livestock_and_farm_animals/pastoralFarmKit.js
 * Shared pure-JS zero-Three.js rig and micro-voxel sculpting toolkit for
 * `pack_pastoral_livestock_and_farm_animals`.
 *
 * - Passes explicit canonical `materialKeys` from
 *   `docs/architecture_research/semantic_material_table.json` directly into
 *   every `new VoxelCraftGrid(...)` allocation.
 * - Copies explicit canonical material tables directly onto
 *   `VoxelV3RigKernel` bone grids so no untagged fallback labels appear at
 *   either LOD0 or downsampled LOD1 (`step = 2`).
 * - Measures exact per-bone and global 6-connected floating voxel counts at
 *   both LOD0 and LOD1 so every bone and assembled animal stays cohesive.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  loftAnatomical,
  sculptQuadrupedLimb,
  sweepTransportTube,
} from '../../../../core/creature_motion/AnatomyLoft.js';

export { ANATOMY_STATIONS, anatomicalProfile };

export const PASTORAL_CANONICAL_MATERIAL_KEYS = Object.freeze([
  'fur',
  'feather',
  'fabric',
  'silk',
  'brass',
  'iron',
  'scale',
  'ashlar',
  'timber',
  'skin_living',
  'eye_cornea',
  'eyelid_skin',
]);

const CANONICAL_SET = new Set(PASTORAL_CANONICAL_MATERIAL_KEYS);

export function assertCanonicalMaterial(matKey, assetId = 'pastoral_animal') {
  if (!CANONICAL_SET.has(matKey)) {
    throw new RangeError(`Non-canonical material "${String(matKey)}" in ${assetId}`);
  }
  return matKey;
}

export const evenLo = (n) => {
  const f = Math.floor(n);
  return f % 2 === 0 ? f : f - 1;
};

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >>> 16) & 255;
  const ag = (a >>> 8) & 255;
  const ab = a & 255;
  const br = (b >>> 16) & 255;
  const bg = (b >>> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const bl = Math.round(ab + (bb - ab) * k);
  return ((r << 16) | (g << 8) | bl) >>> 0;
}

export function resolveColor(colorOrFn, x, y, z) {
  if (colorOrFn == null) return null;
  if (typeof colorOrFn === 'function') {
    const out = colorOrFn(x, y, z);
    if (out == null) return null;
    if (typeof out === 'object' && 'color' in out) return out;
    return out;
  }
  return colorOrFn;
}

function createSculptHelpers(srcGrid, lo, defaultMat, assetId) {
  const [ox, oy, oz] = lo;
  const fallbackMat = assertCanonicalMaterial(defaultMat, assetId);

  const point = (x, y, z, colorOrSpec, mat = fallbackMat) => {
    if (colorOrSpec == null) return;
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const lx = ix - ox;
    const ly = iy - oy;
    const lz = iz - oz;
    if (lx < 0 || ly < 0 || lz < 0 || lx >= srcGrid.dimX || ly >= srcGrid.dimY || lz >= srcGrid.dimZ) return;
    const resolved = resolveColor(colorOrSpec, ix, iy, iz);
    if (resolved == null) return;
    if (typeof resolved === 'object' && 'color' in resolved) {
      if (resolved.color == null) return;
      const m = assertCanonicalMaterial(resolved.mat ?? mat, assetId);
      srcGrid.set(lx, ly, lz, resolved.color, m);
    } else {
      const m = assertCanonicalMaterial(mat, assetId);
      srcGrid.set(lx, ly, lz, resolved, m);
    }
  };
  point.clipBounds = { lo, hi: [ox + srcGrid.dimX - 1, oy + srcGrid.dimY - 1, oz + srcGrid.dimZ - 1] };

  const clear = (x, y, z) => {
    const lx = Math.round(x) - ox;
    const ly = Math.round(y) - oy;
    const lz = Math.round(z) - oz;
    if (lx < 0 || ly < 0 || lz < 0 || lx >= srcGrid.dimX || ly >= srcGrid.dimY || lz >= srcGrid.dimZ) return;
    srcGrid.clear(lx, ly, lz);
  };

  const ellipsoid = (cx, cy, cz, rx, ry, rz, shadeFn, mat = fallbackMat) => {
    const x0 = Math.floor(cx - rx);
    const x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry);
    const y1 = Math.ceil(cy + ry);
    const z0 = Math.floor(cz - rz);
    const z1 = Math.ceil(cz + rz);
    const invRx = 1 / Math.max(0.5, rx);
    const invRy = 1 / Math.max(0.5, ry);
    const invRz = 1 / Math.max(0.5, rz);
    for (let z = z0; z <= z1; z += 1) {
      const nz = (z - cz) * invRz;
      for (let y = y0; y <= y1; y += 1) {
        const ny = (y - cy) * invRy;
        for (let x = x0; x <= x1; x += 1) {
          const nx = (x - cx) * invRx;
          if (nx * nx + ny * ny + nz * nz > 1.0) continue;
          const res = typeof shadeFn === 'function' ? shadeFn(x, y, z, nx, ny, nz) : shadeFn;
          if (res == null) continue;
          if (typeof res === 'object' && 'color' in res) {
            point(x, y, z, res.color, res.mat ?? mat);
          } else {
            point(x, y, z, res, mat);
          }
        }
      }
    }
  };

  const superEllipsoid = (cx, cy, cz, rx, ry, rz, power, shadeFn, mat = fallbackMat) => {
    const p = Math.max(1.2, power);
    const x0 = Math.floor(cx - rx);
    const x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry);
    const y1 = Math.ceil(cy + ry);
    const z0 = Math.floor(cz - rz);
    const z1 = Math.ceil(cz + rz);
    const invRx = 1 / Math.max(0.5, rx);
    const invRy = 1 / Math.max(0.5, ry);
    const invRz = 1 / Math.max(0.5, rz);
    for (let z = z0; z <= z1; z += 1) {
      const nz = (z - cz) * invRz;
      const az = Math.pow(Math.abs(nz), p);
      for (let y = y0; y <= y1; y += 1) {
        const ny = (y - cy) * invRy;
        const ay = Math.pow(Math.abs(ny), p);
        if (ay + az > 1.0) continue;
        for (let x = x0; x <= x1; x += 1) {
          const nx = (x - cx) * invRx;
          if (Math.pow(Math.abs(nx), p) + ay + az > 1.0) continue;
          const res = typeof shadeFn === 'function' ? shadeFn(x, y, z, nx, ny, nz) : shadeFn;
          if (res == null) continue;
          if (typeof res === 'object' && 'color' in res) {
            point(x, y, z, res.color, res.mat ?? mat);
          } else {
            point(x, y, z, res, mat);
          }
        }
      }
    }
  };

  const bridge = (x0, y0, z0, x1, y1, z1, mat, colorFn, thick = 0) => {
    const safeMat = assertCanonicalMaterial(mat ?? fallbackMat, assetId);
    let px = Math.round(x0);
    let py = Math.round(y0);
    let pz = Math.round(z0);
    const tx = Math.round(x1);
    const ty = Math.round(y1);
    const tz = Math.round(z1);
    const stamp = (cx, cy, cz) => {
      point(cx, cy, cz, resolveColor(colorFn, cx, cy, cz), safeMat);
      if (thick >= 1) {
        point(cx + (cx >= 0 ? -1 : 1), cy, cz, resolveColor(colorFn, cx, cy, cz), safeMat);
        point(cx, cy + 1, cz, resolveColor(colorFn, cx, cy + 1, cz), safeMat);
        point(cx, cy, cz + (cz >= 0 ? -1 : 1), resolveColor(colorFn, cx, cy, cz), safeMat);
      }
      if (thick >= 2) {
        point(cx + 1, cy, cz, resolveColor(colorFn, cx + 1, cy, cz), safeMat);
        point(cx, cy - 1, cz, resolveColor(colorFn, cx, cy - 1, cz), safeMat);
        point(cx, cy, cz + 1, resolveColor(colorFn, cx, cy, cz + 1), safeMat);
      }
    };
    stamp(px, py, pz);
    let guard = 0;
    while ((px !== tx || py !== ty || pz !== tz) && guard < 360) {
      guard += 1;
      const dx = Math.abs(tx - px);
      const dy = Math.abs(ty - py);
      const dz = Math.abs(tz - pz);
      if (dx >= dy && dx >= dz) px += Math.sign(tx - px);
      else if (dy >= dx && dy >= dz) py += Math.sign(ty - py);
      else pz += Math.sign(tz - pz);
      stamp(px, py, pz);
    }
  };

  const rod = (nodes, shadeFn, mat = fallbackMat) => {
    const safeMat = assertCanonicalMaterial(mat, assetId);
    for (let i = 0; i < nodes.length - 1; i += 1) {
      const [x0, y0, z0, r0] = nodes[i];
      const [x1, y1, z1, r1] = nodes[i + 1];
      const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
      const steps = Math.max(8, Math.ceil(dist * 2.8));
      for (let s = 0; s <= steps; s += 1) {
        const t = s / steps;
        const px = x0 + (x1 - x0) * t;
        const py = y0 + (y1 - y0) * t;
        const pz = z0 + (z1 - z0) * t;
        const r = r0 + (r1 - r0) * t;
        const ir = Math.ceil(r);
        for (let dz = -ir; dz <= ir; dz += 1) {
          for (let dy = -ir; dy <= ir; dy += 1) {
            for (let dx = -ir; dx <= ir; dx += 1) {
              if (dx * dx + dy * dy + dz * dz <= r * r + 0.22) {
                const wx = Math.round(px + dx);
                const wy = Math.round(py + dy);
                const wz = Math.round(pz + dz);
                const res = typeof shadeFn === 'function' ? shadeFn(wx, wy, wz, t, i) : shadeFn;
                if (res == null) continue;
                if (typeof res === 'object' && 'color' in res) {
                  point(wx, wy, wz, res.color, res.mat ?? safeMat);
                } else {
                  point(wx, wy, wz, res, safeMat);
                }
              }
            }
          }
        }
      }
    }
  };

  const box = (x0, y0, z0, x1, y1, z1, shadeFn, mat = fallbackMat) => {
    const ax0 = Math.round(Math.min(x0, x1));
    const ax1 = Math.round(Math.max(x0, x1));
    const ay0 = Math.round(Math.min(y0, y1));
    const ay1 = Math.round(Math.max(y0, y1));
    const az0 = Math.round(Math.min(z0, z1));
    const az1 = Math.round(Math.max(z0, z1));
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = az0; z <= az1; z += 1) {
        for (let x = ax0; x <= ax1; x += 1) {
          point(x, y, z, resolveColor(shadeFn, x, y, z), mat);
        }
      }
    }
  };

  const ring = (sec, z, rAdd, mat, colorFn, thick = 1) => {
    const safeMat = assertCanonicalMaterial(mat ?? fallbackMat, assetId);
    const iz = Math.round(z);
    let prev = null;
    for (let a = -Math.PI; a <= Math.PI + 0.04; a += 0.04) {
      const rx = sec.rx + rAdd;
      const ry = (Math.cos(a) >= 0 ? sec.ryTop : sec.ryBot) + rAdd;
      const x = Math.round(Math.sin(a) * rx);
      const y = Math.round(sec.cy + Math.cos(a) * ry);
      const stamp = (px, py) => {
        point(px, py, iz, resolveColor(colorFn, px, py, iz), safeMat);
        point(px - Math.sign(px), py, iz, resolveColor(colorFn, px, py, iz), safeMat);
        if (thick >= 2) {
          point(px, py, iz + 1, resolveColor(colorFn, px, py, iz + 1), safeMat);
          point(px - Math.sign(px), py, iz + 1, resolveColor(colorFn, px, py, iz + 1), safeMat);
        }
      };
      if (prev && (prev[0] !== x || prev[1] !== y)) {
        let cx = prev[0];
        let cy = prev[1];
        while (cx !== x || cy !== y) {
          if (cx !== x) cx += Math.sign(x - cx);
          else cy += Math.sign(y - cy);
          stamp(cx, cy);
        }
      }
      stamp(x, y);
      prev = [x, y];
    }
  };

  const loft = (profile, zStart, zEnd, shadeFn, opts = {}) =>
    loftAnatomical(point, profile, zStart, zEnd, shadeFn, opts);

  const sweep = (stations, shadeFn, opts = {}) =>
    sweepTransportTube(point, stations, shadeFn, opts);

  const limb = (stations, shadeFn, opts = {}) =>
    sculptQuadrupedLimb(point, stations, shadeFn, opts);

  return { point, clear, ellipsoid, superEllipsoid, bridge, rod, loft, sweep, limb, box, ring, grid: srcGrid };
}

export function countGridComponents(grid) {
  const { dimX, dimZ, cells, _strideY, _strideZ } = grid;
  const visited = new Uint8Array(cells.length);
  const queue = new Int32Array(cells.length);
  let components = 0;
  let largest = 0;
  let total = 0;
  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i] || visited[i]) continue;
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
      if (idx + _strideY < cells.length && cells[idx + _strideY] && !visited[idx + _strideY]) {
        visited[idx + _strideY] = 1;
        queue[tail++] = idx + _strideY;
      }
    }
    total += tail;
    if (tail > largest) largest = tail;
  }
  return { components, floating: Math.max(0, total - largest), largest, total };
}

function countFloatingVoxelsInUnion(occupiedSet, step = 1) {
  if (occupiedSet.size === 0) return { componentCount: 0, floating: 0 };
  const dirs = [[step, 0, 0], [-step, 0, 0], [0, step, 0], [0, -step, 0], [0, 0, step], [0, 0, -step]];
  const visited = new Set();
  const sizes = [];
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

function collectGridIntoSet(g, offset, step, targetSet) {
  const strideY = g._strideY;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const lx = i % g.dimX;
    const ly = Math.floor(i / strideY);
    const lz = Math.floor(i / g.dimX) % g.dimZ;
    targetSet.add(`${lx * step + offset[0]},${ly * step + offset[1]},${lz * step + offset[2]}`);
  }
}

export function buildPastoralCreatureRig({
  id,
  voxelSizeMeters,
  archetype,
  ctx = {},
  motionProfile,
  motionFit,
  availableActions,
  limits,
  materialKeys,
  eyeSockets = null,
  expressionSpec = null,
  speciesTaxonomy = null,
  sculpt,
  postComplete = null,
}) {
  const explicitKeys = Object.freeze(
    Array.isArray(materialKeys) && materialKeys.length > 0
      ? materialKeys.map((k) => assertCanonicalMaterial(k, id))
      : [...PASTORAL_CANONICAL_MATERIAL_KEYS],
  );

  const safeCtx = ctx?.motionFit === null ? { ...ctx, motionFit: undefined } : ctx;
  const kernel = rig(id, voxelSizeMeters, archetype, safeCtx, {
    motionProfile: ctx.motionProfile ?? motionProfile,
    ...(safeCtx.motionFit != null ? { motionFit: safeCtx.motionFit } : motionFit != null ? { motionFit } : {}),
    availableActions: ctx.availableActions ?? availableActions,
    ...(limits ? { limits } : {}),
    lodStep: 2,
  });

  kernel.bone('root', null, [0, 0, 0]);
  const occupiedLod0 = new Set();
  const occupiedLod1 = new Set();
  const perBoneFloating = [];
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;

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
      const helpers = createSculptHelpers(src, lo, defaultMat, id);
      drawFn(helpers);

      const offset = [pivot[0] - anchor[0], pivot[1] - anchor[1], pivot[2] - anchor[2]];
      if (isLod1) {
        const down = src.downsample(2);
        const bc = countGridComponents(down);
        if (bc.components > 1) perBoneFloating.push(`${name}:${bc.components}`);
        collectGridIntoSet(down, offset, 2, occupiedLod1);
      } else {
        const bc = countGridComponents(src);
        if (bc.components > 1) perBoneFloating.push(`${name}:${bc.components}`);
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

  if (typeof postComplete === 'function') {
    postComplete(handle);
  }

  handle.rawPruned = unionReport.floating;
  handle.stats.rawPruned = unionReport.floating;
  handle.stats.componentCount = unionReport.componentCount;
  handle.stats.perBoneFloating = perBoneFloating;
  handle.materialKeys = explicitKeys;
  handle.availableActions = availableActions;
  if (eyeSockets) handle.eyeSockets = eyeSockets;
  if (expressionSpec) handle.expressionSpec = expressionSpec;
  if (speciesTaxonomy) handle.speciesTaxonomy = speciesTaxonomy;
  if (handle.object3D) {
    handle.object3D.userData = handle.object3D.userData || {};
    handle.object3D.userData.rawPruned = unionReport.floating;
  }
  return handle;
}

export function buildAtomicBuffersFromHandle(assetId, handle) {
  const buffers = [];
  const boneNames = [];
  function collect(node, ox = 0, oy = 0, oz = 0) {
    const px = ox + (node.position?.x ?? node.pivotLocal?.x ?? 0);
    const py = oy + (node.position?.y ?? node.pivotLocal?.y ?? 0);
    const pz = oz + (node.position?.z ?? node.pivotLocal?.z ?? 0);
    if (node.name) boneNames.push(node.name);
    for (const buf of node.buffers || []) {
      const positions = new Float32Array(buf.positions.length);
      for (let i = 0; i < buf.positions.length; i += 3) {
        positions[i] = buf.positions[i] + px;
        positions[i + 1] = buf.positions[i + 1] + py;
        positions[i + 2] = buf.positions[i + 2] + pz;
      }
      buffers.push({
        ...buf,
        boneName: node.name,
        positions,
        normals: new Float32Array(buf.normals),
        colors: new Float32Array(buf.colors),
        indices: buf.indices instanceof Uint32Array ? new Uint32Array(buf.indices) : new Uint16Array(buf.indices),
      });
    }
    for (const child of node.children || []) collect(child, px, py, pz);
  }
  collect(handle.object3D);
  return {
    assetId,
    buffers,
    bounds: handle.bounds,
    stats: handle.stats,
    joints: handle.joints,
    boneNames,
  };
}

/**
 * Stamps a sturdy 2-vox-thick cloven ungulate hoof grounded strictly at y = 0..1.
 */
export function drawClovenHoof(point, cx, cz, { hoofDark, hoofRim, mat = 'scale', radiusX = 2.4, radiusF = 2.9, radiusB = 2.2, height = 3, notch = true }) {
  for (let y = 0; y <= height; y += 1) {
    const t = y / Math.max(1, height);
    const rX = radiusX * (y <= 1 ? 1.08 : 1.0 - t * 0.14);
    const rF = radiusF * (y <= 1 ? 1.12 : 1.0 - t * 0.22);
    const rB = radiusB * (y <= 1 ? 1.05 : 1.0 - t * 0.12);
    for (let z = Math.floor(cz - rB - 1); z <= Math.ceil(cz + rF + 1); z += 1) {
      const dz = z - cz;
      const rz = dz >= 0 ? rF : rB;
      for (let x = Math.floor(cx - rX - 1); x <= Math.ceil(cx + rX + 1); x += 1) {
        const dx = x - cx;
        if (Math.hypot(dx / rX, dz / rz) > 1.02) continue;
        if (notch && y <= 1 && dx === 0 && dz >= rF - 1.1) continue;
        point(x, y, z, y === height ? hoofRim : hoofDark, mat);
      }
    }
  }
}

/**
 * Stamps symmetric lateral eyes on both sides of the head aligned to LOD1 bins.
 */
export function drawSymmetricLateralEyes(point, { xInner, xOuter, yEven, zEven, iris, pupil, glint, mat = 'eye_cornea' }) {
  for (const s of [-1, 1]) {
    for (let ax = xInner; ax <= xOuter; ax += 1) {
      for (let dy = 0; dy <= 1; dy += 1) {
        for (let dz = 0; dz <= 1; dz += 1) {
          const isGlint = dy === 1 && dz === 1;
          const isPupil = dy === 0 && dz === 1;
          const col = isGlint ? glint : isPupil ? pupil : iris;
          point(s * ax, yEven + dy, zEven + dz, col, mat);
        }
      }
    }
  }
}
