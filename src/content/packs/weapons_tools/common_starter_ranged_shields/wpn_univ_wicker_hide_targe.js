/**
 * @file src/content/packs/weapons_tools/common_starter_ranged_shields/wpn_univ_wicker_hide_targe.js
 * COMMON-04 standalone starter shield: Wicker-and-Hide Targe.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_wicker_hide_targe';
export const VOXEL_SIZE = 0.008;

const GRID_W = 88;
const GRID_H = 86;
const GRID_D = 14;
const SUB_KIND = 'shield';
const MATERIAL_KEYS = Object.freeze(['thatch', 'fur', 'timber']);
const RADIUS_VOX = 42.25; // 85 * 0.008 = 0.680m diameter
const CENTER_X = 43.5;
const CENTER_Y = 42.0;
const SPAN_Y = +(85 * VOXEL_SIZE).toFixed(4); // 0.680m

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'shield',
  attackClass: 'shield',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.035,
  gripSocket: Object.freeze({
    parentBoneId: 'shield.L',
    position: Object.freeze([0, +(SPAN_Y * 0.5).toFixed(4), -0.02]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, +(SPAN_Y * 0.5).toFixed(4), 0.045]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', SUB_KIND, 'weapon.melee']),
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
              const score = (matKey !== primaryKey ? 3 : 1) + oz;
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

function buildWickerHideTargeGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['thatch'];
  g._matIndexByKey = new Map([['thatch', 1]]);

  const wickerLight = 0xc9a36a;
  const wickerMid = 0xad844d;
  const wickerDark = 0x876234;
  const hideLight = 0xa97d54;
  const hideMid = 0x8a5e3b;
  const hideDark = 0x5c3c24;
  const bossHide = 0x6e472c;
  const woodMid = 0x734a2c;
  const woodDark = 0x52331c;

  // 1. Woven wicker circular shield disc (z = 5..7) + thick braided wicker rim (z = 4..8)
  for (let y = 0; y < GRID_H; y += 1) {
    for (let x = 0; x < GRID_W; x += 1) {
      const dx = x - CENTER_X;
      const dy = y - CENTER_Y;
      const r = Math.hypot(dx, dy);
      if (r > RADIUS_VOX) continue;

      const ang = Math.atan2(dy, dx);
      const radialRib = Math.sin(ang * 20);
      const ringWave = Math.sin(r * 1.45);
      const weave = radialRib * ringWave;

      if (r >= RADIUS_VOX - 3.6) {
        // Thick braided wicker border ring
        const zStart = r >= RADIUS_VOX - 2.3 ? 4 : 5;
        const zEnd = 8;
        const braid = Math.sin(ang * 28 + (r - RADIUS_VOX) * 1.8) > 0;
        for (let z = zStart; z <= zEnd; z += 1) {
          const fine = (hash3(x, y, z, 13) - 0.5) * 14;
          const base = braid ? wickerLight : wickerDark;
          g.set(x, y, z, jitterHex(base, fine, fine * 0.85, fine * 0.65), 'thatch');
        }
        continue;
      }

      // Main woven wicker core (z = 5..7)
      for (let z = 5; z <= 7; z += 1) {
        const fine = (hash3(x, y, z, 19) - 0.5) * 12;
        const base = weave > 0.2 ? wickerLight : (weave < -0.2 ? wickerDark : wickerMid);
        g.set(x, y, z, jitterHex(base, fine, fine * 0.86, fine * 0.66), 'thatch');
      }

      // Stretched rawhide facing over the interior disk (z = 8)
      if (r <= RADIUS_VOX - 6.2) {
        const isLaceRing = r >= RADIUS_VOX - 7.8;
        const mottling = Math.sin(dx * 0.14 + Math.cos(dy * 0.12) * 1.6);
        const fine = (hash3(x, y, 8, 29) - 0.5) * 14;
        if (isLaceRing) {
          const stitch = (Math.round(ang * 18) & 1) === 0;
          g.set(x, y, 8, jitterHex(stitch ? hideDark : hideMid, fine, fine * 0.8, fine * 0.6), 'fur');
        } else {
          const base = mottling > 0.25 ? hideLight : (mottling < -0.3 ? hideDark : hideMid);
          g.set(x, y, 8, jitterHex(base, fine, fine * 0.82, fine * 0.64), 'fur');
        }
      }
    }
  }

  // 2. Central domed stitched rawhide boss (z = 9..10)
  for (let y = Math.round(CENTER_Y - 10); y <= Math.round(CENTER_Y + 10); y += 1) {
    for (let x = Math.round(CENTER_X - 10); x <= Math.round(CENTER_X + 10); x += 1) {
      const r = Math.hypot(x - CENTER_X, y - CENTER_Y);
      if (r > 9.4) continue;
      const fine = (hash3(x, y, 9, 41) - 0.5) * 12;
      g.set(x, y, 9, jitterHex(r > 7.8 ? hideDark : bossHide, fine, fine * 0.8, fine * 0.6), 'fur');
      if (r <= 5.8) {
        g.set(x, y, 10, jitterHex(r <= 2.8 ? hideLight : bossHide, fine + 8, fine + 6, fine + 4), 'fur');
      }
    }
  }

  // 3. Rear wooden X-brace cross-frame (timber, z = 3..4)
  for (let y = Math.round(CENTER_Y - 34); y <= Math.round(CENTER_Y + 34); y += 1) {
    for (let x = Math.round(CENTER_X - 34); x <= Math.round(CENTER_X + 34); x += 1) {
      const dx = x - CENTER_X;
      const dy = y - CENTER_Y;
      if (Math.hypot(dx, dy) > RADIUS_VOX - 4.0) continue;
      const onDiagA = Math.abs(dx - dy) <= 2.6;
      const onDiagB = Math.abs(dx + dy) <= 2.6;
      if (!onDiagA && !onDiagB) continue;
      for (let z = 3; z <= 4; z += 1) {
        const fine = (hash3(x, y, z, 59) - 0.5) * 10;
        g.set(x, y, z, jitterHex(z === 3 ? woodMid : woodDark, fine, fine * 0.8, fine * 0.6), 'timber');
      }
    }
  }

  // 4. Rear arched wooden grip handle (timber, z = 0..4)
  const gx = Math.round(CENTER_X);
  for (let y = Math.round(CENTER_Y - 11); y <= Math.round(CENTER_Y + 11); y += 1) {
    const t = Math.abs(y - CENTER_Y) / 11;
    const zBack = Math.round(0.4 + t * t * 3.2);
    const zEnd = t < 0.7 ? zBack + 1 : 4;
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let z = zBack; z <= zEnd; z += 1) {
        if (z < 0 || z > 4) continue;
        const fine = (hash3(gx + dx, y, z, 71) - 0.5) * 12;
        g.set(gx + dx, y, z, jitterHex(z === zBack ? woodMid : woodDark, fine, fine * 0.8, fine * 0.6), 'timber');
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

  const fullGrid = buildWickerHideTargeGrid();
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
  name: '柳编蒙皮圆靶盾',
  nameEn: 'Wicker-and-Hide Targe',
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
  tipPoint: weaponMeta.tipPoint,
  weaponMeta,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', SUB_KIND, 'weapon.melee']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
