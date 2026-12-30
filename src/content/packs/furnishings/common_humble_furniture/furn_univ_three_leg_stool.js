/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_three_leg_stool.js
 * COMMON-09 standalone humble furnishing: Rough Three-Legged Stool (粗制三脚圆木凳).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_three_leg_stool';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 32;
const GRID_H = 31;
const GRID_D = 32;
const HEIGHT_VOX = 29; // 29 * 0.015625 = 0.453125m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'seating';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain']);

export const furnishingMeta = Object.freeze({
  role: 'chair',
  seatY: SPAN_Y,
  supportsClutter: false,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_front',
      approachLocal: Object.freeze([0, 0, 0.72]),
      contactLocal: Object.freeze([0, SPAN_Y, 0.04]),
      exitLocal: Object.freeze([0, 0, 0.78]),
    }),
  ]),
  dryShell: true,
  dryShellOnly: true,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['furnishing', 'common_everyday', SUB_KIND]),
    mounts: Object.freeze(['floor']),
  }),
});

function hash3(x, y, z, seed = 0) {
  let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(baseHex, dr, dg, db) {
  const r = clampByte(((baseHex >>> 16) & 0xff) + dr);
  const g = clampByte(((baseHex >>> 8) & 0xff) + dg);
  const b = clampByte((baseHex & 0xff) + db);
  return (r << 16) | (g << 8) | b;
}

function downsampleGrid2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);

  for (let dy = 0; dy < dh; dy += 1) {
    const sy0 = dy * 2;
    for (let dz = 0; dz < dd; dz += 1) {
      const sz0 = dz * 2;
      for (let dx = 0; dx < dw; dx += 1) {
        const sx0 = dx * 2;
        let chosenHex = 0;
        let chosenMat = primaryKey;
        let bestScore = -1;

        for (let oy = 0; oy < 2; oy += 1) {
          const sy = sy0 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = sz0 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = sx0 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId - 1] || primaryKey;
              const score = dy === 0 ? (2 - oy) : (oy + 1) + (matKey !== primaryKey ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMat = matKey;
              }
            }
          }
        }
        if (chosenHex) dg.set(dx, dy, dz, chosenHex, chosenMat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
}

function buildThreeLegStoolGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const cx = (GRID_W - 1) / 2;
  const cz = (GRID_D - 1) / 2;

  const barkDark = 0x4f3520;
  const woodDark = 0x674629;
  const woodMid = 0x8b6239;
  const woodLight = 0xb28756;
  const ringDark = 0x91673c;
  const ringLight = 0xc9a370;

  // Hand-adzed round slab seat (y: 24..28), chamfered rim + concentric endgrain top rings
  const seatR = 12.6;
  for (let y = 24; y <= 28; y += 1) {
    const bevel = (y === 24 || y === 28) ? 0.9 : 0;
    const effR = seatR - bevel;
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const adze = (hash3(x, y, z, 11) - 0.5) * 0.45;
        if (r > effR + adze) continue;
        const fine = (hash3(x, y, z, 23) - 0.5) * 16;
        if (y === 28) {
          const ring = Math.sin(r * 1.45 + hash3(x, 0, z, 31) * 0.6) > 0;
          g.set(x, y, z, jitterHex(ring ? ringLight : ringDark, fine * 0.7, fine * 0.6, fine * 0.4), 'endgrain');
        } else if (r > effR - 1.3) {
          g.set(x, y, z, jitterHex(y % 2 === 0 ? barkDark : woodDark, fine, fine * 0.7, fine * 0.45), 'timber');
        } else {
          g.set(x, y, z, jitterHex(woodMid, fine, fine * 0.75, fine * 0.5), 'timber');
        }
      }
    }
  }

  // Three splayed tapered timber legs (angles 90, 210, 330 deg) + through-wedged tenons on top
  const angles = [Math.PI * 0.5, Math.PI * 0.5 + (Math.PI * 2) / 3, Math.PI * 0.5 + (Math.PI * 4) / 3];
  const legPtsAtY = (y) => angles.map((a) => {
    const t = y / 24; // 0 = floor, 1 = seat bottom
    const dist = 11.4 * (1 - t) + 7.2 * t;
    return [cx + Math.cos(a) * dist, cz + Math.sin(a) * dist];
  });

  for (let y = 0; y <= 28; y += 1) {
    const t = Math.min(1, y / 24);
    const radius = y >= 25 ? 1.55 : (1.75 + t * 0.35);
    const pts = legPtsAtY(Math.min(24, y));
    for (const [lx, lz] of pts) {
      for (let z = Math.floor(lz - radius - 1); z <= Math.ceil(lz + radius + 1); z += 1) {
        for (let x = Math.floor(lx - radius - 1); x <= Math.ceil(lx + radius + 1); x += 1) {
          if (!g.inBounds(x, y, z)) continue;
          if (Math.hypot(x - lx, z - lz) > radius) continue;
          const fine = (hash3(x, y, z, 47) - 0.5) * 16;
          if (y === 0) {
            g.set(x, y, z, jitterHex(ringDark, fine * 0.6, fine * 0.5, fine * 0.35), 'endgrain');
          } else if (y === 28) {
            // Darker wedged through-tenon visible on seat surface
            g.set(x, y, z, jitterHex(barkDark, fine * 0.5, fine * 0.4, fine * 0.3), 'timber');
          } else {
            const n = hash3(x, y, z, 59);
            const base = n < 0.3 ? woodDark : (n < 0.72 ? woodMid : woodLight);
            g.set(x, y, z, jitterHex(base, fine, fine * 0.75, fine * 0.5), 'timber');
          }
        }
      }
    }
  }

  // T-stretcher rung connecting all 3 legs at y: 8..9 via center hub
  const rungY = 8;
  const rungPts = legPtsAtY(rungY);
  for (const [lx, lz] of rungPts) {
    for (let i = 0; i <= 18; i += 1) {
      const s = i / 18;
      const rx = cx + (lx - cx) * s;
      const rz = cz + (lz - cz) * s;
      for (let y = rungY; y <= rungY + 1; y += 1) {
        for (let z = Math.floor(rz - 1.1); z <= Math.ceil(rz + 1.1); z += 1) {
          for (let x = Math.floor(rx - 1.1); x <= Math.ceil(rx + 1.1); x += 1) {
            if (!g.inBounds(x, y, z)) continue;
            if (Math.hypot(x - rx, z - rz) > 1.05) continue;
            const fine = (hash3(x, y, z, 71) - 0.5) * 14;
            g.set(x, y, z, jitterHex(woodDark, fine, fine * 0.7, fine * 0.45), 'timber');
          }
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = (idOrOpts && typeof idOrOpts === 'object') ? idOrOpts : maybeOpts;
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const fullGrid = buildThreeLegStoolGrid();
  const targetGrid = isLod1 ? downsampleGrid2x(fullGrid, MATERIAL_KEYS[0]) : fullGrid;
  if (typeof ctx?.inspectGrid === 'function') ctx.inspectGrid(targetGrid);
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  return finish(id, targetGrid, finishCtx, {
    category: 'furnishing',
    subKind: SUB_KIND,
    everydayStarterTier: 'common_everyday',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    dryShell: true,
    dryShellOnly: true,
    standardId: 'furnishing.interior',
    atomicSpec,
    furnishingMeta,
    fluidContainers: [],
    fluidSources: [],
  });
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_common_humble_furniture',
  name: '粗制三脚圆木凳',
  nameEn: 'Rough Three-Legged Stool',
  category: 'furnishing',
  subKind: SUB_KIND,
  standardId: 'furnishing.interior',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['furnishing', 'common_everyday', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
