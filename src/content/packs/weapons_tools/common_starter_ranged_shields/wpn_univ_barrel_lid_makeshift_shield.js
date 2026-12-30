/**
 * @file src/content/packs/weapons_tools/common_starter_ranged_shields/wpn_univ_barrel_lid_makeshift_shield.js
 * COMMON-04 standalone starter shield: Barrel-Lid Makeshift Shield.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_barrel_lid_makeshift_shield';
export const VOXEL_SIZE = 0.008;

const GRID_W = 82;
const GRID_H = 80;
const GRID_D = 14;
const SUB_KIND = 'shield';
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'fabric']);
const RADIUS_VOX = 38.75; // 78 * 0.008 = 0.624m diameter
const CENTER_X = 40.5;
const CENTER_Y = 38.5;
const SPAN_Y = +(78 * VOXEL_SIZE).toFixed(4); // 0.624m

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'shield',
  attackClass: 'shield',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.036,
  gripSocket: Object.freeze({
    parentBoneId: 'shield.L',
    position: Object.freeze([0, +(SPAN_Y * 0.5).toFixed(4), -0.02]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, +(SPAN_Y * 0.5).toFixed(4), 0.04]),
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

function buildBarrelLidShieldGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const oakPalette = [0x8b5d38, 0x7b4f2d, 0x996942, 0x6c4324, 0x825431];
  const oakDark = 0x4f3018;
  const cleatWood = 0x633c20;
  const ironDark = 0x3b3f46;
  const ironMid = 0x525760;
  const ironRust = 0x6c4734;
  const ropeMid = 0xb59b73;
  const ropeDark = 0x8b7250;

  // 1. Main circular oak barrel-lid staves (z = 5..7) + iron hoop rim (z = 4..8)
  for (let y = 0; y < GRID_H; y += 1) {
    for (let x = 0; x < GRID_W; x += 1) {
      const dx = x - CENTER_X;
      const dy = y - CENTER_Y;
      const r = Math.hypot(dx, dy);
      if (r > RADIUS_VOX) continue;

      const plankIdx = Math.floor((x - 1) / 11);
      const localX = (x - 1) % 11;
      const isSeam = localX === 0 && r < RADIUS_VOX - 2.6;
      const plankTone = oakPalette[Math.abs(plankIdx) % oakPalette.length];

      // Curved iron barrel hoop around the rim
      if (r >= RADIUS_VOX - 2.8) {
        const zStart = r >= RADIUS_VOX - 1.9 ? 4 : 5;
        const zEnd = 8;
        for (let z = zStart; z <= zEnd; z += 1) {
          const fine = (hash3(x, y, z, 11) - 0.5) * 14;
          const rusty = hash3(x >> 1, y >> 1, z, 17) > 0.72;
          const base = rusty ? ironRust : ((z === 8 || r >= RADIUS_VOX - 1.1) ? ironMid : ironDark);
          g.set(x, y, z, jitterHex(base, fine, fine, fine), 'iron');
        }
        continue;
      }

      // Vertical oak staves with subtle grain streaks
      const grainWave = Math.sin(y * 0.28 + plankIdx * 1.9 + Math.sin(x * 0.55) * 0.6) * 8;
      for (let z = 5; z <= 7; z += 1) {
        const fine = (hash3(x, y, z, 23) - 0.5) * 12;
        const base = isSeam ? oakDark : plankTone;
        g.set(x, y, z, jitterHex(base, grainWave + fine, (grainWave + fine) * 0.78, (grainWave + fine) * 0.58), 'timber');
      }

      // Small iron rivets around inner edge of barrel hoop
      if (r >= RADIUS_VOX - 5.2 && r <= RADIUS_VOX - 4.0) {
        const ang = Math.atan2(dy, dx);
        const spoke = Math.abs(Math.sin(ang * 4));
        if (spoke < 0.08) {
          g.set(x, y, 8, jitterHex(ironMid, 12, 12, 12), 'iron');
        }
      }
    }
  }

  // 2. Front iron repair cross-strap (horizontal) + central makeshift boss plate (z = 8..9)
  for (let x = Math.round(CENTER_X - 24); x <= Math.round(CENTER_X + 24); x += 1) {
    for (let y = Math.round(CENTER_Y - 2.5); y <= Math.round(CENTER_Y + 2.5); y += 1) {
      if (Math.hypot(x - CENTER_X, y - CENTER_Y) > RADIUS_VOX - 2.2) continue;
      const fine = (hash3(x, y, 8, 37) - 0.5) * 14;
      const isRivet = (Math.abs(x - CENTER_X) === 10 || Math.abs(x - CENTER_X) === 20) && Math.abs(y - CENTER_Y) <= 1;
      const rusty = hash3(x >> 1, y, 8, 43) > 0.75;
      g.set(x, y, 8, jitterHex(rusty ? ironRust : ironMid, fine, fine, fine), 'iron');
      if (isRivet) {
        g.set(x, y, 9, jitterHex(ironDark, 14, 14, 14), 'iron');
      }
    }
  }
  for (let y = Math.round(CENTER_Y - 6); y <= Math.round(CENTER_Y + 6); y += 1) {
    for (let x = Math.round(CENTER_X - 6); x <= Math.round(CENTER_X + 6); x += 1) {
      const r = Math.hypot(x - CENTER_X, y - CENTER_Y);
      if (r > 6.2) continue;
      const fine = (hash3(x, y, 9, 53) - 0.5) * 12;
      g.set(x, y, 8, jitterHex(ironMid, fine, fine, fine), 'iron');
      if (r <= 4.6) {
        g.set(x, y, 9, jitterHex(r <= 2.4 ? ironMid : ironDark, fine + 8, fine + 8, fine + 8), 'iron');
      }
    }
  }

  // 3. Rear horizontal oak barrel cross-battens / cleats (z = 3..4)
  for (const by of [CENTER_Y - 17, CENTER_Y + 17]) {
    for (let y = Math.round(by - 3); y <= Math.round(by + 3); y += 1) {
      for (let x = Math.round(CENTER_X - 28); x <= Math.round(CENTER_X + 28); x += 1) {
        if (Math.hypot(x - CENTER_X, y - CENTER_Y) > RADIUS_VOX - 3.0) continue;
        for (let z = 3; z <= 4; z += 1) {
          const fine = (hash3(x, y, z, 61) - 0.5) * 10;
          g.set(x, y, z, jitterHex(cleatWood, fine, fine * 0.8, fine * 0.6), 'timber');
        }
      }
    }
  }

  // 4. Rear vertical iron strap/mount anchors linking cleats for rope grip
  for (const gy of [CENTER_Y - 11, CENTER_Y + 11]) {
    for (let y = Math.round(gy - 2); y <= Math.round(gy + 2); y += 1) {
      for (let x = Math.round(CENTER_X - 3); x <= Math.round(CENTER_X + 3); x += 1) {
        g.set(x, y, 4, jitterHex(ironDark, 6, 6, 6), 'iron');
      }
    }
  }

  // 5. Rear woven hemp/cloth grip loop + forearm strap (fabric, z = 0..4)
  const gx = Math.round(CENTER_X);
  for (let y = Math.round(CENTER_Y - 11); y <= Math.round(CENTER_Y + 11); y += 1) {
    const t = Math.abs(y - CENTER_Y) / 11;
    const zBack = Math.round(0.4 + t * t * 3.8);
    const zSpan = t < 0.72 ? [zBack, zBack + 1] : [zBack, 4];
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let z = zSpan[0]; z <= zSpan[1]; z += 1) {
        if (z < 0 || z > 4) continue;
        const twist = (y + dx + z) % 2 === 0;
        const fine = (hash3(gx + dx, y, z, 79) - 0.5) * 14;
        g.set(gx + dx, y, z, jitterHex(twist ? ropeMid : ropeDark, fine, fine * 0.85, fine * 0.65), 'fabric');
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

  const fullGrid = buildBarrelLidShieldGrid();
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
  name: '酒桶盖凑合护盾',
  nameEn: 'Barrel-Lid Makeshift Shield',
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
