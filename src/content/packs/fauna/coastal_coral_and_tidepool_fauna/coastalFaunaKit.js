/**
 * @file src/content/packs/fauna/coastal_coral_and_tidepool_fauna/coastalFaunaKit.js
 * Shared pure-JS zero-Three.js voxel sculpting and rig assembly toolkit for
 * `pack_coastal_coral_and_tidepool_fauna`.
 *
 * Guarantees:
 * - Explicit canonical non-fluid `materialKeys` passed directly to every
 *   `new VoxelCraftGrid(...)` allocation and copied onto `VoxelV3RigKernel`
 *   bone grids so zero untagged fallback material IDs ever appear at LOD0/LOD1.
 * - Even-aligned bone origin bounds (`evenLo`) so 2x2x2 LOD1 downsampling
 *   preserves exact `minY === 0` grounding and tight inter-bone seams.
 * - Global 6-connected floating component analysis across the merged union of
 *   all bones at the active LOD (`rawPruned === 0` verified).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';

export const COASTAL_CANONICAL_MATERIAL_KEYS = Object.freeze([
  'feather',
  'fur',
  'scale',
  'brass',
  'timber',
  'endgrain',
  'ashlar',
  'stone',
  'plaster',
  'tile',
  'glaze',
  'foliage',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
  'emissive_rune',
  'sand',
  'fabric',
  'silk',
  'iron',
]);

const CANONICAL_SET = new Set(COASTAL_CANONICAL_MATERIAL_KEYS);

export function assertCanonicalMaterial(matKey, assetId = 'coastal_fauna') {
  if (!CANONICAL_SET.has(matKey)) {
    throw new RangeError(`Non-canonical material "${String(matKey)}" in ${assetId}`);
  }
  return matKey;
}

export const evenLo = (n) => Math.floor(n) & ~1;

export function hash3(x, y, z) {
  let h =
    (Math.imul(x | 0, 374761393) +
      Math.imul(y | 0, 668265263) +
      Math.imul(z | 0, 2147483647)) |
    0;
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

export function jitterHex(hex, x, y, z, amp = 0.06) {
  const n = (hash3(x, y, z) - 0.5) * 2 * amp;
  const r = Math.max(0, Math.min(255, Math.round(((hex >>> 16) & 255) * (1 + n))));
  const g = Math.max(0, Math.min(255, Math.round(((hex >>> 8) & 255) * (1 + n))));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * (1 + n))));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function resolveColorSpec(colorOrFn, x, y, z, fallbackMat) {
  if (colorOrFn == null) return null;
  const out = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
  if (out == null) return null;
  if (typeof out === 'object' && 'color' in out) {
    if (out.color == null) return null;
    return { color: out.color, mat: out.mat ?? fallbackMat };
  }
  return { color: out, mat: fallbackMat };
}

function createSculptHelpers(srcGrid, lo, hi, defaultMat, assetId, allowedSet) {
  const [ox, oy, oz] = lo;
  const safeDefault = assertCanonicalMaterial(defaultMat, assetId);
  if (!allowedSet.has(safeDefault)) {
    throw new RangeError(`Default material "${safeDefault}" missing from materialKeys in ${assetId}`);
  }

  const checkMat = (mk) => {
    const resolved = mk ?? safeDefault;
    if (!allowedSet.has(resolved)) {
      throw new RangeError(`Material "${String(resolved)}" missing from declared materialKeys in ${assetId}`);
    }
    return resolved;
  };

  const inBounds = (x, y, z) =>
    x >= lo[0] && x <= hi[0] && y >= lo[1] && y <= hi[1] && z >= lo[2] && z <= hi[2];

  const point = (x, y, z, colorOrFn, mat = safeDefault) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (!inBounds(ix, iy, iz)) return;
    const spec = resolveColorSpec(colorOrFn, ix, iy, iz, mat);
    if (!spec) return;
    srcGrid.set(ix - ox, iy - oy, iz - oz, spec.color, checkMat(spec.mat));
  };

  const clearPoint = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (!inBounds(ix, iy, iz)) return;
    srcGrid.clear(ix - ox, iy - oy, iz - oz);
  };

  const box = (x0, y0, z0, x1, y1, z1, colorOrFn, mat = safeDefault) => {
    const ax0 = Math.max(lo[0], Math.round(Math.min(x0, x1)));
    const ax1 = Math.min(hi[0], Math.round(Math.max(x0, x1)));
    const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
    const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
    const az0 = Math.max(lo[2], Math.round(Math.min(z0, z1)));
    const az1 = Math.min(hi[2], Math.round(Math.max(z0, z1)));
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = az0; z <= az1; z += 1) {
        for (let x = ax0; x <= ax1; x += 1) {
          const spec = resolveColorSpec(colorOrFn, x, y, z, mat);
          if (spec) srcGrid.set(x - ox, y - oy, z - oz, spec.color, checkMat(spec.mat));
        }
      }
    }
  };

  const ellipsoid = (cx, cy, cz, rx, ry, rz, colorOrFn, mat = safeDefault) => {
    const x0 = Math.max(lo[0], Math.floor(cx - rx - 0.5));
    const x1 = Math.min(hi[0], Math.ceil(cx + rx + 0.5));
    const y0 = Math.max(lo[1], Math.floor(cy - ry - 0.5));
    const y1 = Math.min(hi[1], Math.ceil(cy + ry + 0.5));
    const z0 = Math.max(lo[2], Math.floor(cz - rz - 0.5));
    const z1 = Math.min(hi[2], Math.ceil(cz + rz + 0.5));
    const invRx = 1 / Math.max(0.5, rx);
    const invRy = 1 / Math.max(0.5, ry);
    const invRz = 1 / Math.max(0.5, rz);
    for (let y = y0; y <= y1; y += 1) {
      const dy = (y - cy) * invRy;
      const dy2 = dy * dy;
      if (dy2 > 1.02) continue;
      for (let z = z0; z <= z1; z += 1) {
        const dz = (z - cz) * invRz;
        const dyz2 = dy2 + dz * dz;
        if (dyz2 > 1.02) continue;
        for (let x = x0; x <= x1; x += 1) {
          const dx = (x - cx) * invRx;
          if (dx * dx + dyz2 > 1.0) continue;
          const spec = resolveColorSpec(colorOrFn, x, y, z, mat);
          if (spec) srcGrid.set(x - ox, y - oy, z - oz, spec.color, checkMat(spec.mat));
        }
      }
    }
  };

  const sweep = (nodes, colorOrFn, mat = safeDefault) => {
    for (let i = 0; i < nodes.length - 1; i += 1) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const steps = Math.max(3, Math.ceil(dist * 3.0));
      for (let s = 0; s <= steps; s += 1) {
        const t = s / steps;
        const cx = a[0] + (b[0] - a[0]) * t;
        const cy = a[1] + (b[1] - a[1]) * t;
        const cz = a[2] + (b[2] - a[2]) * t;
        const rx = a[3] + (b[3] - a[3]) * t;
        const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * t;
        const rz = (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * t;
        ellipsoid(cx, cy, cz, rx, ry, rz, colorOrFn, mat);
      }
    }
  };

  const cylinderY = (cx, y0, y1, cz, rBot, rTop, colorOrFn, mat = safeDefault) => {
    const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
    const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
    const span = Math.max(1, ay1 - ay0);
    for (let y = ay0; y <= ay1; y += 1) {
      const t = (y - ay0) / span;
      const r = rBot + (rTop - rBot) * t;
      const r2 = r * r;
      const ir = Math.ceil(r + 0.5);
      for (let z = Math.max(lo[2], Math.floor(cz - ir)); z <= Math.min(hi[2], Math.ceil(cz + ir)); z += 1) {
        const dz = z - cz;
        for (let x = Math.max(lo[0], Math.floor(cx - ir)); x <= Math.min(hi[0], Math.ceil(cx + ir)); x += 1) {
          const dx = x - cx;
          if (dx * dx + dz * dz <= r2 + 0.25) {
            const spec = resolveColorSpec(colorOrFn, x, y, z, mat);
            if (spec) srcGrid.set(x - ox, y - oy, z - oz, spec.color, checkMat(spec.mat));
          }
        }
      }
    }
  };

  const bridge = (x0, y0, z0, x1, y1, z1, colorOrFn, mat = safeDefault, thick = 1) => {
    let px = Math.round(x0);
    let py = Math.round(y0);
    let pz = Math.round(z0);
    const tx = Math.round(x1);
    const ty = Math.round(y1);
    const tz = Math.round(z1);
    const stamp = (cx, cy, cz) => {
      point(cx, cy, cz, colorOrFn, mat);
      if (thick >= 1) {
        point(cx + (cx >= 0 ? -1 : 1), cy, cz, colorOrFn, mat);
        point(cx, cy + 1, cz, colorOrFn, mat);
        point(cx, cy, cz + (cz >= 0 ? -1 : 1), colorOrFn, mat);
      }
      if (thick >= 2) {
        point(cx + 1, cy, cz, colorOrFn, mat);
        point(cx, cy - 1, cz, colorOrFn, mat);
        point(cx, cy, cz + 1, colorOrFn, mat);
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

  const featherBlade = (rootPt, tipPt, width, thickness, colorOrFn, mat = safeDefault) => {
    const [rx, ry, rz] = rootPt;
    const [tx, ty, tz] = tipPt;
    const dist = Math.hypot(tx - rx, ty - ry, tz - rz);
    const steps = Math.max(4, Math.ceil(dist * 2.5));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const cx = rx + (tx - rx) * t;
      const cy = ry + (ty - ry) * t;
      const cz = rz + (tz - rz) * t;
      const taper = t < 0.7 ? 1.0 : Math.max(0.45, 1.0 - (t - 0.7) / 0.55);
      const w = Math.max(1.0, width * taper);
      const th = Math.max(1.0, thickness * (t < 0.8 ? 1.0 : 0.85));
      ellipsoid(cx, cy, cz, Math.max(1.0, th * 0.65), th, w, colorOrFn, mat);
    }
  };

  return { g: srcGrid, point, clearPoint, box, ellipsoid, sweep, cylinderY, bridge, featherBlade };
}

function collectOccupied(gridObj, offset, step, targetSet) {
  const { dimX, dimZ, cells, _strideY } = gridObj;
  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i]) continue;
    const lx = i % dimX;
    const ly = Math.floor(i / _strideY);
    const lz = Math.floor(i / dimX) % dimZ;
    targetSet.add(`${lx * step + offset[0]},${ly * step + offset[1]},${lz * step + offset[2]}`);
  }
}

function countSixConnectedComponents(occupiedSet, step) {
  if (occupiedSet.size === 0) return { componentCount: 0, floating: 0, sizes: [] };
  const dirs = [
    [step, 0, 0],
    [-step, 0, 0],
    [0, step, 0],
    [0, -step, 0],
    [0, 0, step],
    [0, 0, -step],
  ];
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
  return { componentCount: sizes.length, floating, sizes };
}

export function buildCoastalCreatureRig({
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
  postAnimate = null,
}) {
  const explicitKeys = Object.freeze(
    Array.isArray(materialKeys) && materialKeys.length > 0
      ? materialKeys.map((k) => assertCanonicalMaterial(k, id))
      : ['feather', 'scale', 'eye_cornea'],
  );
  const allowedSet = new Set(explicitKeys);

  const safeCtx = ctx?.motionFit === null ? { ...ctx, motionFit: undefined } : ctx;
  const kernel = rig(id, voxelSizeMeters, archetype, safeCtx, {
    motionProfile: ctx.motionProfile ?? motionProfile,
    ...(safeCtx.motionFit != null ? { motionFit: safeCtx.motionFit } : motionFit != null ? { motionFit } : {}),
    availableActions: ctx.availableActions ?? availableActions,
    ...(limits ? { limits } : {}),
    lodStep: 2,
  });

  kernel.bone('root', null, [0, 0, 0]);
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const step = isLod1 ? 2 : 1;
  const unionOccupied = new Set();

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
      const helpers = createSculptHelpers(src, lo, hi, defaultMat, id, allowedSet);
      drawFn(helpers);

      const offset = [pivot[0] - anchor[0], pivot[1] - anchor[1], pivot[2] - anchor[2]];
      const checkGrid = isLod1 ? src.downsample(2) : src;
      collectOccupied(checkGrid, offset, step, unionOccupied);

      g.materialKeys = [...src.materialKeys];
      g._matIndexByKey = new Map(g.materialKeys.map((k, idx) => [k, idx + 1]));
      g.cells.set(src.cells);
    });
  };

  sculpt(part);

  const unionReport = countSixConnectedComponents(unionOccupied, step);
  const handle = kernel.complete();
  if (Object.is(handle.bounds.min.y, -0)) handle.bounds.min.y = 0;

  if (typeof postAnimate === 'function' && typeof handle.animate === 'function') {
    const baseAnimate = handle.animate.bind(handle);
    handle.animate = (t, clip, params) => {
      const out = baseAnimate(t, clip, params);
      postAnimate(handle, t, clip, params);
      return out;
    };
  }

  handle.rawPruned = unionReport.floating;
  handle.stats.rawPruned = unionReport.floating;
  handle.stats.componentCount = unionReport.componentCount;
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
        indices:
          buf.indices instanceof Uint32Array
            ? new Uint32Array(buf.indices)
            : new Uint16Array(buf.indices),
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
