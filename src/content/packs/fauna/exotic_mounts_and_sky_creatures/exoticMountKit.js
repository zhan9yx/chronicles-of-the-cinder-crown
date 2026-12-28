/**
 * @file src/content/packs/fauna/exotic_mounts_and_sky_creatures/exoticMountKit.js
 * Shared pure-JS zero-Three.js rig & voxel sculpting toolkit for
 * `pack_exotic_mounts_and_sky_creatures`.
 *
 * - Passes explicit canonical `materialKeys` from
 *   `docs/architecture_research/semantic_material_table.json` directly into
 *   every `new VoxelCraftGrid(...)` allocation.
 * - Eliminates untagged fallback materials by copying explicit canonical
 *   material tables straight onto `VoxelV3RigKernel` bone canvases.
 * - Provides 6-connected line/rod/ellipsoid/superellipse-sweep sculpting helpers
 *   tuned for crisp 2-voxel continuity at both LOD0 and LOD1 (`step = 2`).
 * - Measures exact global 6-connected floating voxel count (`rawPruned`) at
 *   LOD0 & LOD1 and exposes `saddleSocket` metadata cleanly.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  loftAnatomical,
  loftSocketPlug,
  sculptQuadrupedLimb,
  sweepTransportTube,
} from '../../../../core/creature_motion/AnatomyLoft.js';

export { ANATOMY_STATIONS, anatomicalProfile };

export const EXOTIC_CANONICAL_MATERIAL_KEYS = Object.freeze([
  'feather',
  'fur',
  'scale',
  'brass',
  'timber',
  'fabric',
  'silk',
  'iron',
  'forged_metal',
  'ashlar',
  'stone',
  'glaze',
  'emissive_rune',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
  'eye_luminous',
  'ice',
  'snow',
  'sand',
]);

const CANONICAL_SET = new Set(EXOTIC_CANONICAL_MATERIAL_KEYS);

export function assertCanonicalMaterial(matKey, assetId = 'exotic_creature') {
  if (!CANONICAL_SET.has(matKey)) {
    throw new RangeError(`Non-canonical material "${String(matKey)}" in ${assetId}`);
  }
  return matKey;
}

export const evenLo = (n) => {
  const f = Math.floor(n);
  return f % 2 === 0 ? f : f - 1;
};

export function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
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
      const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.6));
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
              if (dx * dx + dy * dy + dz * dz <= r * r + 0.2) {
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

  const loft = (profile, zStart, zEnd, shadeFn, opts = {}) => {
    return loftAnatomical(point, profile, zStart, zEnd, shadeFn, opts);
  };

  const plug = (profile, zPivot, dir, bend, shadeFn, lodStep = 2) => {
    const p = loftSocketPlug(profile, zPivot, dir, bend, lodStep);
    return p.draw(loft, shadeFn);
  };

  const sweep = (stations, shadeFn, opts = {}) => {
    return sweepTransportTube(point, stations, shadeFn, opts);
  };

  const limb = (stations, shadeFn, opts = {}) => {
    return sculptQuadrupedLimb(point, stations, shadeFn, opts);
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

  const ring = (sec, z, rAdd, mat, colorFn) => {
    const safeMat = assertCanonicalMaterial(mat ?? fallbackMat, assetId);
    const iz = Math.round(z);
    let prev = null;
    for (let a = -Math.PI; a <= Math.PI + 0.04; a += 0.04) {
      const rx = sec.rx + rAdd;
      const ry = (Math.cos(a) >= 0 ? sec.ryTop : sec.ryBot) + rAdd;
      const x = Math.round(Math.sin(a) * rx);
      const y = Math.round(sec.cy + Math.cos(a) * ry);
      if (prev && (prev[0] !== x || prev[1] !== y)) {
        let cx = prev[0];
        let cy = prev[1];
        while (cx !== x || cy !== y) {
          if (cx !== x) cx += Math.sign(x - cx);
          else cy += Math.sign(y - cy);
          point(cx, cy, iz, resolveColor(colorFn, cx, cy, iz), safeMat);
          point(cx - Math.sign(cx), cy, iz, resolveColor(colorFn, cx, cy, iz), safeMat);
        }
      }
      point(x, y, iz, resolveColor(colorFn, x, y, iz), safeMat);
      point(x - Math.sign(x), y, iz, resolveColor(colorFn, x, y, iz), safeMat);
      prev = [x, y];
    }
  };

  return { point, ellipsoid, bridge, rod, loft, plug, sweep, limb, box, ring, grid: srcGrid };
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

export function buildExoticCreatureRig({
  id,
  voxelSizeMeters,
  archetype,
  ctx = {},
  motionProfile,
  motionFit,
  availableActions,
  limits,
  materialKeys,
  saddleSocket = null,
  eyeSockets = null,
  expressionSpec = null,
  speciesTaxonomy = null,
  sculpt,
  postComplete = null,
}) {
  const explicitKeys = Object.freeze(
    Array.isArray(materialKeys) && materialKeys.length > 0
      ? materialKeys.map((k) => assertCanonicalMaterial(k, id))
      : [...EXOTIC_CANONICAL_MATERIAL_KEYS],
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
        collectGridIntoSet(down, offset, 2, occupiedLod1);
      } else {
        collectGridIntoSet(src, offset, 1, occupiedLod0);
      }

      // Copy explicit canonical material keys straight onto the kernel grid so
      // zero untagged fallback labels exist at LOD0 or downsampled LOD1.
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
  handle.materialKeys = explicitKeys;
  handle.availableActions = availableActions;
  if (eyeSockets) handle.eyeSockets = eyeSockets;
  if (expressionSpec) handle.expressionSpec = expressionSpec;
  if (speciesTaxonomy) handle.speciesTaxonomy = speciesTaxonomy;
  if (saddleSocket) handle.saddleSocket = saddleSocket;
  if (handle.object3D) {
    handle.object3D.userData = handle.object3D.userData || {};
    handle.object3D.userData.rawPruned = unionReport.floating;
    if (saddleSocket) handle.object3D.userData.saddleSocket = saddleSocket;
  }
  return handle;
}

export function createBoneAlignedSaddleSocket(parentBoneId, localPos, seatHeightM, notes) {
  return Object.freeze({
    socketId: 'saddle',
    parentBoneId,
    position: Object.freeze({ x: localPos[0], y: localPos[1], z: localPos[2] }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
    seatHeightM,
    forwardAxis: '+Z',
    ...(notes ? { notes } : {}),
  });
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
