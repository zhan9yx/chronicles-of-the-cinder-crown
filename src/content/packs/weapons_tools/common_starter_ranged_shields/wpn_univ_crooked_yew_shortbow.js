/**
 * @file src/content/packs/weapons_tools/common_starter_ranged_shields/wpn_univ_crooked_yew_shortbow.js
 * COMMON-04 standalone starter bow: Crooked Yew Hunting Shortbow.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_crooked_yew_shortbow';
export const VOXEL_SIZE = 0.008;

const GRID_W = 14;
const GRID_H = 158;
const GRID_D = 38;
const HEIGHT_VOX = 156; // 156 * 0.008 = 1.248m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'bow';
const MATERIAL_KEYS = Object.freeze(['timber', 'fabric', 'fur']);

export const weaponMeta = Object.freeze({
  standardId: 'weapon.ranged',
  weaponClass: 'bow',
  attackClass: 'bow',
  gripMode: 'bow',
  delivery: 'physical',
  gripDiameterMeters: 0.033,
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

function buildCrookedYewShortbowGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const yewHeart = 0x8a5130;
  const yewSap = 0xbd9362;
  const yewKnot = 0x57311b;
  const leatherMid = 0x5c3a25;
  const leatherDark = 0x3b2315;
  const stringLight = 0xd8c8a6;
  const stringDark = 0xb5a079;

  const baseCx = 7;
  const midY = (HEIGHT_VOX - 1) * 0.5;
  let lowerNock = null;
  let upperNock = null;

  for (let y = 0; y < HEIGHT_VOX; y += 1) {
    const u = (y - midY) / midY; // -1..+1
    const au = Math.abs(u);

    // Gnarled asymmetric yew crook along X and forward D-arc with subtle recurved tips along +Z
    const crookX = 1.45 * Math.sin(u * Math.PI * 1.45 + 0.35) + 0.45 * Math.cos(u * Math.PI * 3.1);
    const cx = baseCx + crookX;
    const recurveBoost = au > 0.82 ? Math.pow((au - 0.82) / 0.18, 2) * 3.2 : 0;
    const cz = 31.0 - 22.5 * Math.pow(au, 1.85) + recurveBoost;

    const isGrip = y >= 69 && y <= 87;
    const halfX = isGrip ? 2.0 : Math.max(0.85, 2.15 - au * 1.15);
    const halfZ = isGrip ? 2.1 : Math.max(0.85, 1.95 - au * 0.95);

    const xMin = Math.floor(cx - halfX);
    const xMax = Math.ceil(cx + halfX);
    const zMin = Math.floor(cz - halfZ);
    const zMax = Math.ceil(cz + halfZ);

    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = xMin; x <= xMax; x += 1) {
        if (x < 0 || x >= GRID_W || z < 0 || z >= GRID_D) continue;
        const d = Math.hypot((x - cx) / (halfX + 0.15), (z - cz) / (halfZ + 0.15));
        if (d > 1.05) continue;

        const fine = (hash3(x, y, z, 17) - 0.5) * 14;
        if (isGrip) {
          const wrapRib = (y + x) % 3 === 0;
          g.set(x, y, z, jitterHex(wrapRib ? leatherDark : leatherMid, fine, fine * 0.8, fine * 0.6), 'fur');
        } else {
          // Yew sapwood on the front (+Z) belly, darker reddish heartwood on the back (-Z)
          const isBack = z > cz + 0.2;
          const isKnot = (Math.abs(y - 42) <= 2 || Math.abs(y - 118) <= 2) && Math.abs(x - cx) <= 1.2;
          const base = isKnot ? yewKnot : (isBack ? yewSap : yewHeart);
          g.set(x, y, z, jitterHex(base, fine, fine * 0.8, fine * 0.6), 'timber');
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

  // Ensure continuous taut 6-connected hemp bowstring along the vertical rear centerline (-Z)
  if (lowerNock && upperNock) {
    const stringX = baseCx;
    const stringZ = Math.min(lowerNock[2], upperNock[2]);
    const paintStr = (x, y, z, i) => jitterHex(i % 2 === 0 ? stringLight : stringDark, (hash3(x, y, z, 91) - 0.5) * 10, (hash3(x, y, z, 92) - 0.5) * 10, (hash3(x, y, z, 93) - 0.5) * 8);

    // Bridge lower and upper crooked limb nocks to straight vertical string centerline (6-connected)
    for (const nock of [lowerNock, upperNock]) {
      const xStep = nock[0] <= stringX ? 1 : -1;
      for (let x = nock[0]; x !== stringX + xStep; x += xStep) {
        g.set(x, nock[1], nock[2], paintStr(x, nock[1], nock[2], x), 'fabric');
      }
      const zStep = nock[2] <= stringZ ? 1 : -1;
      for (let z = nock[2]; z !== stringZ + zStep; z += zStep) {
        g.set(stringX, nock[1], z, paintStr(stringX, nock[1], z, z), 'fabric');
      }
    }

    // Straight vertical taut bowstring (guaranteed 6-connected)
    drawLine3D(
      g,
      stringX, lowerNock[1], stringZ,
      stringX, upperNock[1], stringZ,
      paintStr,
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

  const fullGrid = buildCrookedYewShortbowGrid();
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
  name: '微弯紫杉猎短弓',
  nameEn: 'Crooked Yew Hunting Shortbow',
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
