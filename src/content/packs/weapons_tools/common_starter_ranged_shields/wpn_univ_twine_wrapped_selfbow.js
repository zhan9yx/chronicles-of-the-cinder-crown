/**
 * @file src/content/packs/weapons_tools/common_starter_ranged_shields/wpn_univ_twine_wrapped_selfbow.js
 * COMMON-04 standalone starter bow: Twine-Wrapped Selfbow.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_twine_wrapped_selfbow';
export const VOXEL_SIZE = 0.008;

const GRID_W = 16;
const GRID_H = 202;
const GRID_D = 44;
const HEIGHT_VOX = 200; // 200 * 0.008 = 1.600m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'bow';
const MATERIAL_KEYS = Object.freeze(['timber', 'fabric', 'fur']);

export const weaponMeta = Object.freeze({
  standardId: 'weapon.ranged',
  weaponClass: 'bow',
  attackClass: 'bow',
  gripMode: 'bow',
  delivery: 'physical',
  gripDiameterMeters: 0.036,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.L',
    position: Object.freeze([0, +(SPAN_Y * 0.5).toFixed(4), 0.05]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  secondaryGripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, +(SPAN_Y * 0.5).toFixed(4), -0.14]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  launchOrigin: Object.freeze([0, +(SPAN_Y * 0.52).toFixed(4), 0.07]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', SUB_KIND, 'weapon.ranged']),
    mounts: Object.freeze(['hand_l', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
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

function drawLine3D(g, x0, y0, z0, x1, y1, z1, hexFn, matKey) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) {
      g.set(x, y, z, hexFn(x, y, z, i), matKey);
    }
  }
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
              const score = (matKey !== primaryKey ? 3 : 1) + oy;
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

function buildTwineWrappedSelfbowGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const woodLight = 0x9f754a;
  const woodMid = 0x825934;
  const woodDark = 0x5c3c22;
  const leatherMid = 0x573623;
  const leatherDark = 0x362013;
  const twineLight = 0xcbb388;
  const twineDark = 0x9f855c;
  const stringLight = 0xd9cbb0;
  const stringDark = 0xb19d79;

  const cx = 7.5;
  const midY = (HEIGHT_VOX - 1) * 0.5;
  let lowerNock = null;
  let upperNock = null;

  for (let y = 0; y < HEIGHT_VOX; y += 1) {
    const u = (y - midY) / midY;
    const au = Math.abs(u);

    // Tall sweeping long selfbow D-arc forward (+Z)
    const cz = 36.0 - 27.5 * Math.pow(au, 1.9);

    const isGrip = y >= 87 && y <= 113;
    const isTwineBand = (y >= 82 && y <= 86) || (y >= 114 && y <= 118)
      || (y >= 46 && y <= 50) || (y >= 149 && y <= 153)
      || (y >= 14 && y <= 17) || (y >= 182 && y <= 185);

    const limbHalfX = Math.max(0.85, 2.2 - au * 1.2);
    const limbHalfZ = Math.max(0.9, 2.15 - au * 1.1);
    const halfX = isGrip ? 2.2 : (isTwineBand ? limbHalfX + 1.1 : limbHalfX);
    const halfZ = isGrip ? 2.3 : (isTwineBand ? limbHalfZ + 1.1 : limbHalfZ);

    const xMin = Math.floor(cx - halfX);
    const xMax = Math.ceil(cx + halfX);
    const zMin = Math.floor(cz - halfZ);
    const zMax = Math.ceil(cz + halfZ);

    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = xMin; x <= xMax; x += 1) {
        if (x < 0 || x >= GRID_W || z < 0 || z >= GRID_D) continue;
        const d = Math.hypot((x - cx) / (halfX + 0.12), (z - cz) / (halfZ + 0.12));
        if (d > 1.06) continue;

        const fine = (hash3(x, y, z, 37) - 0.5) * 14;
        if (isGrip) {
          const stitch = (y + Math.abs(Math.round(x - cx))) % 3 === 0;
          g.set(x, y, z, jitterHex(stitch ? leatherDark : leatherMid, fine, fine * 0.78, fine * 0.6), 'fur');
        } else if (isTwineBand) {
          const coil = (y + z) % 2 === 0;
          g.set(x, y, z, jitterHex(coil ? twineLight : twineDark, fine, fine * 0.86, fine * 0.68), 'fabric');
        } else {
          const base = z > cz + 0.25 ? woodLight : (z < cz - 0.25 ? woodDark : woodMid);
          g.set(x, y, z, jitterHex(base, fine, fine * 0.82, fine * 0.64), 'timber');
        }
      }
    }

    if (y === 4) {
      lowerNock = [Math.round(cx), y, Math.max(1, Math.round(cz - 1))];
    }
    if (y === HEIGHT_VOX - 5) {
      upperNock = [Math.round(cx), y, Math.max(1, Math.round(cz - 1))];
    }
  }

  // Taut 26-connected hemp bowstring
  if (lowerNock && upperNock) {
    drawLine3D(
      g,
      lowerNock[0], lowerNock[1], lowerNock[2],
      upperNock[0], upperNock[1], upperNock[2],
      (x, y, z, i) => jitterHex(i % 2 === 0 ? stringLight : stringDark, (hash3(x, y, z, 97) - 0.5) * 10, (hash3(x, y, z, 98) - 0.5) * 10, (hash3(x, y, z, 99) - 0.5) * 8),
      'fabric'
    );
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = (idOrOpts && typeof idOrOpts === 'object') ? idOrOpts : maybeOpts;
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const fullGrid = buildTwineWrappedSelfbowGrid();
  const targetGrid = isLod1 ? downsampleGrid2x(fullGrid, MATERIAL_KEYS[0]) : fullGrid;
  if (typeof ctx?.inspectGrid === 'function') ctx.inspectGrid(targetGrid);
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  return finish(id, targetGrid, finishCtx, {
    category: 'weapon_tool',
    subKind: SUB_KIND,
    everydayStarterTier: 'common_everyday',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    dryShell: true,
    dryShellOnly: true,
    standardId: weaponMeta.standardId,
    weaponClass: weaponMeta.weaponClass,
    attackClass: weaponMeta.attackClass,
    gripMode: weaponMeta.gripMode,
    delivery: weaponMeta.delivery,
    weaponMeta,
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
  packId: 'pack_weapons_common_starter_ranged_shields',
  name: '麻绳缠把木长弓',
  nameEn: 'Twine-Wrapped Selfbow',
  category: 'weapon_tool',
  subKind: SUB_KIND,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  standardId: weaponMeta.standardId,
  weaponClass: weaponMeta.weaponClass,
  attackClass: weaponMeta.attackClass,
  gripMode: weaponMeta.gripMode,
  delivery: weaponMeta.delivery,
  gripSocket: weaponMeta.gripSocket,
  secondaryGripSocket: weaponMeta.secondaryGripSocket,
  launchOrigin: weaponMeta.launchOrigin,
  weaponMeta,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', SUB_KIND, 'weapon.ranged']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
