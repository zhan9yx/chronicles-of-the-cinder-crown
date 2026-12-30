import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_rough_wool_blanket_roll';
export const VOXEL_SIZE = 0.008;

const CANONICAL_MATERIAL_KEYS = ['fabric', 'fur'];
const STANDARD_ID = 'prop.small';

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function clampByte(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function mixHex(a, b, t) {
  const k = Math.max(0, Math.min(1, t));
  const ar = (a >>> 16) & 0xff, ag = (a >>> 8) & 0xff, ab = a & 0xff;
  const br = (b >>> 16) & 0xff, bg = (b >>> 8) & 0xff, bb = b & 0xff;
  return (clampByte(ar + (br - ar) * k) << 16)
    | (clampByte(ag + (bg - ag) * k) << 8)
    | clampByte(ab + (bb - ab) * k);
}

function jitterHex(hex, amount, n) {
  const d = Math.round((n - 0.5) * 2 * amount);
  const r = clampByte(((hex >>> 16) & 0xff) + d);
  const g = clampByte(((hex >>> 8) & 0xff) + Math.round(d * 0.94));
  const b = clampByte((hex & 0xff) + Math.round(d * 0.88));
  return (r << 16) | (g << 8) | b;
}

function makeBlanketRollGrid() {
  // ~0.48m x 0.216m x 0.192m (60 x 27 x 24)
  const dimX = 60;
  const dimY = 27;
  const dimZ = 24;
  const cy = 9.5;
  const cz = 11.5;

  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const woolDark = 0x524c44;
  const woolMid = 0x766e62;
  const woolLight = 0x9b9282;
  const woolStripe = 0x624438;
  const woolCrease = 0x3b352e;

  const leatherDark = 0x3e2617;
  const leatherMid = 0x633e25;
  const leatherLight = 0x855838;
  const buckleTone = 0x9c8b6d;

  const xMin = 2;
  const xMax = 57;
  const strapPositions = [15, 44];

  // Tightly rolled wool bedroll cylinder along X axis with flat resting bottom & spiral ends
  for (let x = xMin; x <= xMax; x++) {
    const endDist = Math.min(x - xMin, xMax - x);
    // Gentle cinch waist compression under the two leather harness straps
    const cinch1 = Math.exp(-((x - strapPositions[0]) ** 2) / 14.0) * 1.15;
    const cinch2 = Math.exp(-((x - strapPositions[1]) ** 2) / 14.0) * 1.15;
    const puff = endDist < 4 ? (4 - endDist) * 0.18 : 0;

    for (let z = 0; z < dimZ; z++) {
      for (let y = 0; y <= 20; y++) {
        const dy = y - cy;
        const dz = z - cz;
        const dist = Math.hypot(dy, dz * 0.96);
        const ang = Math.atan2(dy, dz);
        const baseR = 9.45 - cinch1 - cinch2 + puff;
        const wave = Math.sin(ang * 4 + x * 0.28) * 0.16;
        const maxR = baseR + wave;

        if (dist > maxR) continue;
        // Flat slight rest contact on y=0
        if (y === 0 && Math.abs(dz) > 6.5) continue;

        const n = hash3(x, y, z);

        // Visible multi-layer spiral end-swirl relief on both ends!
        if (endDist <= 2) {
          // Hollow center core of the rolled blanket
          if (dist < 1.35) continue;
          const spiral = Math.sin(dist * 2.45 + ang * 1.0) * 0.5 + 0.5;
          // Carve recessed groove rings on the outermost face (endDist === 0)
          if (endDist === 0 && spiral < 0.34 && dist > 1.8 && dist < maxR - 0.6) continue;
          let hex = spiral < 0.38
            ? mixHex(woolCrease, woolDark, spiral / 0.38)
            : spiral < 0.72
              ? mixHex(woolDark, woolMid, (spiral - 0.38) / 0.34)
              : mixHex(woolMid, woolLight, (spiral - 0.72) / 0.28);
          if (Math.abs(dist - 5.8) < 0.55) hex = mixHex(hex, woolStripe, 0.55);
          g.set(x, y, z, jitterHex(hex, 12, n), 'fabric');
          continue;
        }

        // Hollow interior tube so it is a true rolled sheet, not a solid log
        if (dist < maxR - 2.35) continue;

        // Rough coarse wool weave texture & woven blanket stripe bands
        const weave = ((x + y + z) % 2 === 0 ? 0.12 : -0.06) + Math.sin(x * 0.65) * 0.08 + Math.cos(ang * 10) * 0.07;
        const t = Math.max(0, Math.min(1, 0.48 + weave + (n - 0.5) * 0.35));
        let hex = t < 0.45 ? mixHex(woolDark, woolMid, t / 0.45) : mixHex(woolMid, woolLight, (t - 0.45) / 0.55);
        // Subtle woven rust-brown heritage stripes near each end
        if ((x >= 8 && x <= 10) || (x >= 49 && x <= 51) || x === 6 || x === 53) {
          hex = mixHex(hex, woolStripe, 0.72);
        }
        // Subtle rolled seam flap overlapping along the front-upper edge
        if (dist > maxR - 1.1 && ang > 0.35 && ang < 0.55 && endDist > 2) {
          hex = mixHex(hex, woolCrease, 0.55);
        }
        g.set(x, y, z, jitterHex(hex, 11, n), 'fabric');
      }
    }
  }

  // Twin buckled leather harness straps ('fur') wrapped tightly around the cinched waists
  for (const sx of strapPositions) {
    for (let x = sx - 1; x <= sx + 1; x++) {
      for (let z = 0; z < dimZ; z++) {
        for (let y = 0; y <= 21; y++) {
          const dy = y - cy;
          const dz = z - cz;
          const dist = Math.hypot(dy, dz * 0.96);
          const ang = Math.atan2(dy, dz);
          const rStrap = 9.05;
          if (dist >= rStrap - 0.75 && dist <= rStrap + 0.85) {
            const n = hash3(x, y, z);
            const isEdge = x === sx - 1 || x === sx + 1;
            const isBuckle = ang > 0.12 && ang < 0.55 && dist >= rStrap + 0.05;
            let hex = isEdge ? leatherDark : mixHex(leatherMid, leatherLight, n * 0.65);
            if (isBuckle) {
              // Pin buckle frame contrast on the leather strap
              const isPin = x === sx && ang > 0.25 && ang < 0.42;
              hex = isPin ? buckleTone : mixHex(leatherDark, buckleTone, 0.65);
            }
            g.set(x, y, z, jitterHex(hex, 9, n), 'fur');
          }
        }
      }
    }
  }

  // Top leather carry handle arching cleanly between the two straps
  for (let x = strapPositions[0]; x <= strapPositions[1]; x++) {
    const u = (x - strapPositions[0]) / (strapPositions[1] - strapPositions[0]); // 0..1
    const archY = 18.8 + Math.sin(u * Math.PI) * 5.2;
    const yLo = Math.round(archY);
    const yHi = yLo + 1;
    for (let z = 11; z <= 12; z++) {
      for (const y of [yLo, yHi]) {
        if (y >= dimY) continue;
        const n = hash3(x, y, z);
        const hex = y === yHi ? mixHex(leatherMid, leatherLight, 0.45 + n * 0.4) : leatherDark;
        g.set(x, y, z, jitterHex(hex, 9, n), 'fur');
      }
    }
  }

  if (typeof g.pruneFloatingVoxels === "function") g.pruneFloatingVoxels();
  return g;
}

function downsample2x(src) {
  const dimX = Math.max(1, Math.ceil(src.dimX / 2));
  const dimY = Math.max(1, Math.ceil(src.dimY / 2));
  const dimZ = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(dimX, dimY, dimZ, src.voxelSizeMeters * 2);

  for (let y = 0; y < dimY; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        let best = 0;
        let bestSlot = 0;
        for (let dy = 0; dy < 2; dy++) {
          const sy = y * 2 + dy;
          if (sy >= src.dimY) continue;
          for (let dz = 0; dz < 2; dz++) {
            const sz = z * 2 + dz;
            if (sz >= src.dimZ) continue;
            for (let dx = 0; dx < 2; dx++) {
              const sx = x * 2 + dx;
              if (sx >= src.dimX) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              const slot = v >>> 24;
              if (v && slot > 0 && (!best || slot > bestSlot)) {
                best = v;
                bestSlot = slot;
              }
            }
          }
        }
        if (best) {
          dst.set(x, y, z, best & 0xffffff, src.materialKeys[bestSlot - 1]);
        }
      }
    }
  }
  if (typeof dst.pruneFloatingVoxels === "function") dst.pruneFloatingVoxels();
  return dst;
}

function buildBlanketRoll(opts = {}) {
  const lodLevel = opts?.lodLevel ?? 0;
  let g = makeBlanketRollGrid();
  if (lodLevel >= 1) g = downsample2x(g);
  const finishCtx = lodLevel >= 1 ? { ...opts, lodLevel: 0, lod: 0 } : opts;
  return finish(ITEM_ID, g, finishCtx);
}

export const furnishingMeta = {
  id: ITEM_ID,
  standardId: STANDARD_ID,
  category: 'prop',
  subKind: 'camp_gear',
  displayNameZh: '绑带粗毛卷毯',
  displayNameEn: 'Rolled Rough Wool Blanket',
  voxelPitchM: VOXEL_SIZE,
  materialKeys: CANONICAL_MATERIAL_KEYS,
  dimensionsM: [0.48, 0.216, 0.192],
};

export const atomicSpec = {
  item: {
    mounts: ['floor_rest', 'bed_top', 'pack_slot'],
    tags: ['common_everyday', 'camp_gear', 'bedroll', 'blanket', 'travel'],
  },
};

export function build(idOrOpts, maybeOpts) {
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  return buildBlanketRoll(opts);
}

export function buildVisual(opts = {}) {
  return buildBlanketRoll(opts);
}

export function createInstance(opts = {}) {
  return {
    id: ITEM_ID,
    entry,
    visual: buildVisual(opts),
    furnishingMeta,
  };
}

export const entry = {
  id: ITEM_ID,
  category: 'prop',
  standardId: STANDARD_ID,
  subKind: 'camp_gear',
  displayNameZh: '绑带粗毛卷毯',
  displayNameEn: 'Rolled Rough Wool Blanket',
  voxelPitchM: VOXEL_SIZE,
  materialKeys: CANONICAL_MATERIAL_KEYS,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
