/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_plain_splitting_maul.js
 * COMMON-03 Slice 3: 素铁劈柴重槌 (Plain Iron Splitting Maul)
 * VS = 0.008m, height = 160 voxels (1.280m), canonical materialKeys ['iron', 'timber'].
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_plain_splitting_maul';
export const VOXEL_SIZE = 0.008;

const SUB_KIND = 'hammer_2h';
const DISPLAY_NAME_ZH = '素铁劈柴重槌';
const DISPLAY_NAME_EN = 'Plain Iron Splitting Maul';
const MATERIAL_KEYS = Object.freeze(['iron', 'timber']);
const SPAN_Y = 160 * VOXEL_SIZE;

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'hammer_2h',
  attackClass: 'hammer_2h',
  gripMode: 'two_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.04,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.24, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  secondaryGripSocket: Object.freeze({
    parentBoneId: 'grip.L',
    position: Object.freeze([0, 0.6, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, SPAN_Y, 0]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['hand_r', 'surface']),
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'weapon.melee', SUB_KIND]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z) {
  let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function mixRgb(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (clampByte(ar + (br - ar) * k) << 16) | (clampByte(ag + (bg - ag) * k) << 8) | clampByte(ab + (bb - ab) * k);
}

function shade(hex, delta) {
  return (clampByte(((hex >> 16) & 255) + delta) << 16) | (clampByte(((hex >> 8) & 255) + delta) << 8) | clampByte((hex & 255) + delta);
}

function setSafe(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

function buildMaulGrid() {
  const g = grid(38, 162, 18, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const cx = 17;
  const cz = 9;

  const cWoodDark = 0x523620;
  const cWoodMid = 0x7a5332;
  const cWoodLight = 0x9c6e44;
  const cIronDark = 0x32373e;
  const cIronMid = 0x545b66;
  const cIronLight = 0x7c8591;
  const cIronEdge = 0xb2bac4;

  // 1. Straight sturdy timber shaft (y = 0..159) + overstrike iron collar (y = 128..137)
  for (let y = 0; y <= 159; y += 1) {
    const isButt = y <= 5;
    const isCollar = y >= 128 && y <= 137;
    const rx = isButt ? 2.9 : isCollar ? 2.85 : 2.4;
    const rz = isButt ? 2.5 : isCollar ? 2.45 : 2.05;

    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (norm > 1.04) continue;
        const x = cx + dx;
        const z = cz + dz;
        const n = hash3(x, y, z);

        if (isCollar) {
          const isBand = y === 128 || y === 132 || y === 137;
          const col = shade(isBand ? cIronLight : cIronMid, (n - 0.5) * 18);
          setSafe(g, x, y, z, col, 'iron');
        } else {
          const grain = Math.sin(x * 1.9 + z * 2.1 + y * 0.14);
          const col = shade(mixRgb(cWoodDark, mixRgb(cWoodMid, cWoodLight, 0.5 + grain * 0.35), 0.55), (n - 0.5) * 20);
          setSafe(g, x, y, z, col, 'timber');
        }
      }
    }
  }

  // 2. Heavy wedge-faced iron splitting maul head (y = 138..158)
  // -X side: flat octagonal sledgehammer face; +X side: stout triangular splitting wedge
  for (let y = 138; y <= 158; y += 1) {
    const vt = (y - 138) / 20;
    const eyeFlare = 1 - Math.abs(vt - 0.5) * 0.35;

    for (let x = cx - 10; x <= cx + 14; x += 1) {
      const dx = x - cx;
      let halfZ;
      if (dx < 0) {
        // Hammer poll side (-X): sturdy octagonal face
        if (y < 141 || y > 155) continue;
        halfZ = dx <= -9 ? 3 : 4;
      } else if (dx <= 3) {
        // Central eye block
        if (y < 140 || y > 156) continue;
        halfZ = 4;
      } else {
        // Splitting wedge side (+X): tapers cleanly to blunt wedge edge
        const wt = (dx - 3) / 11;
        const yMin = 138 + Math.round(wt * 0.5);
        const yMax = 158 - Math.round(wt * 0.5);
        if (y < yMin || y > yMax) continue;
        halfZ = Math.max(0, Math.round((1 - wt * 0.88) * 3.8 * eyeFlare));
      }

      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        // Chamfer top/bottom outer corners on the hammer block
        if (dx <= 3 && (y === 141 || y === 155) && Math.abs(dz) === halfZ) continue;
        const z = cz + dz;
        const n = hash3(x, y, z);
        let col;
        if (dx >= 12) {
          col = cIronEdge;
        } else if (dx === cx - 10 - cx || x === cx - 10) {
          col = cIronLight;
        } else if (dx > 6) {
          col = mixRgb(cIronMid, cIronLight, (dx - 6) / 6);
        } else {
          col = mixRgb(cIronDark, cIronMid, 0.45 + (Math.abs(dz) === halfZ ? 0.2 : 0));
        }
        setSafe(g, x, y, z, shade(col, (n - 0.5) * 18), 'iron');
      }
    }
  }

  // Flat top crown of timber eye protruding slightly at y=159
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      setSafe(g, cx + dx, 159, cz + dz, shade(cWoodLight, (hash3(dx, 159, dz) - 0.5) * 14), 'timber');
    }
  }

  if (typeof g.pruneFloatingVoxels === 'function') g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isId = typeof idOrOpts === 'string';
  const entryId = isId ? idOrOpts : (idOrOpts?.id || ITEM_ID);
  const ctx = (isId ? maybeOpts : idOrOpts) || {};
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;

  const g0 = buildMaulGrid();
  const outGrid = lodLevel >= 1 ? g0.downsample(2) : g0;
  if (lodLevel >= 1 && typeof outGrid.pruneFloatingVoxels === 'function') outGrid.pruneFloatingVoxels();
  if (typeof ctx.inspectGrid === 'function') ctx.inspectGrid(outGrid);

  return finish(entryId, outGrid, { ...ctx, lodLevel }, { atomicSpec, furnishingMeta, weaponMeta });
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
  packId: 'pack_weapons_common_starter_melee',
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: 'weapon_tool',
  subKind: SUB_KIND,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  standardId: 'weapon.melee',
  weaponClass: 'hammer_2h',
  attackClass: 'hammer_2h',
  gripMode: 'two_hand',
  delivery: 'physical',
  weaponMeta,
  gripSocket: weaponMeta.gripSocket,
  secondaryGripSocket: weaponMeta.secondaryGripSocket,
  tipPoint: weaponMeta.tipPoint,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', 'weapon.melee', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
