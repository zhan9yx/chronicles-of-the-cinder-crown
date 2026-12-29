/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_plain_woodcutter_hatchet.js
 * COMMON-03 Slice 3: 樵夫素铁短斧 (Plain Woodcutter Hatchet)
 * VS = 0.008m, height = 88 voxels (0.704m), canonical materialKeys ['forged_metal', 'timber', 'fur'].
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_plain_woodcutter_hatchet';
export const VOXEL_SIZE = 0.008;

const SUB_KIND = 'axe_1h';
const DISPLAY_NAME_ZH = '樵夫素铁短斧';
const DISPLAY_NAME_EN = 'Plain Woodcutter Hatchet';
const MATERIAL_KEYS = Object.freeze(['forged_metal', 'timber', 'fur']);
const SPAN_Y = 88 * VOXEL_SIZE;

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'axe_1h',
  attackClass: 'axe_1h',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.036,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.16, 0]),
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

function buildHatchetGrid() {
  const g = grid(34, 90, 14, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const baseCx = 12;
  const cz = 7;

  const cWoodDark = 0x5c3e24;
  const cWoodMid = 0x825936;
  const cWoodLight = 0xa3744a;
  const cLeatherDark = 0x3b2416;
  const cLeatherMid = 0x593622;
  const cLeatherStitch = 0x7a4e32;
  const cSteelDark = 0x383f47;
  const cSteelMid = 0x59626e;
  const cSteelLight = 0x8893a1;
  const cSteelEdge = 0xc2ccd6;

  // 1. Curved ashwood haft (y = 0..86) with flared butt swell & leather grip wrap (y = 6..27)
  for (let y = 0; y <= 86; y += 1) {
    const t = y / 86;
    const curveX = Math.sin(t * Math.PI * 1.15) * 1.8 - (t < 0.14 ? (0.14 - t) * 14 : 0);
    const cx = baseCx + curveX;
    const rx = y <= 5 ? 2.6 - y * 0.12 : y >= 68 ? 2.3 : 2.15;
    const rz = y <= 5 ? 2.1 - y * 0.08 : 1.75;
    const isGrip = y >= 6 && y <= 27;

    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (norm > 1.05) continue;
        const x = Math.round(cx + dx);
        const z = cz + dz;
        const n = hash3(x, y, z);

        if (isGrip) {
          const wrapBand = ((y + dx + dz + 16) % 4);
          let col = wrapBand === 0 ? cLeatherDark : wrapBand === 2 ? cLeatherStitch : cLeatherMid;
          col = shade(col, (n - 0.5) * 18);
          setSafe(g, x, y, z, col, 'fur');
        } else {
          const grain = Math.sin((x * 1.7 + z * 2.3) + y * 0.18);
          const col = shade(mixRgb(cWoodDark, mixRgb(cWoodMid, cWoodLight, 0.5 + grain * 0.35), 0.55 + t * 0.25), (n - 0.5) * 20);
          setSafe(g, x, y, z, col, 'timber');
        }
      }
    }
  }

  // 2. Forged steel woodcutter head (y = 67..87) extending from -X hammer poll to +X curved cutting bit
  for (let y = 66; y <= 87; y += 1) {
    const cx = baseCx + Math.sin((y / 86) * Math.PI * 1.15) * 1.8;
    const vt = (y - 66) / 21; // 0 = lower beard, 1 = upper poll shoulder
    // Beard curves downward near cutting edge (+X)
    const xMin = y >= 72 && y <= 84 ? Math.round(cx - 5) : Math.round(cx - 3);
    const xMax = Math.round(cx + 8 + Math.pow(1 - Math.abs(vt - 0.45) * 1.55, 1.3) * 7);

    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      // Eye wrap keeps thick steel collar around haft
      const isPoll = dx < -2;
      const isEye = dx >= -2 && dx <= 3;
      const bitProgress = dx > 3 ? (dx - 3) / Math.max(1, xMax - cx - 3) : 0;

      // Trim upper and lower beard corners to form classic curved hatchet silhouette
      if (dx > 4 && (y < 69 - (dx - 4) * 0.35 || y > 84 + Math.min(2, (dx - 4) * 0.18))) {
        if (y < 66 || y > 87) continue;
        if (dx > 10 && y > 85) continue;
      }

      let halfZ = 2;
      if (isPoll) {
        if (y < 72 || y > 84) continue;
        halfZ = 2;
      } else if (isEye) {
        if (y < 72 || y > 84) continue;
        halfZ = 2;
      } else {
        halfZ = bitProgress > 0.78 ? 0 : bitProgress > 0.45 ? 1 : 2;
      }

      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        const z = cz + dz;
        const n = hash3(x, y, z);
        let col;
        if (bitProgress > 0.8) {
          col = cSteelEdge;
        } else if (bitProgress > 0.48) {
          col = mixRgb(cSteelMid, cSteelLight, (bitProgress - 0.48) / 0.32);
        } else if (isPoll && x === xMin) {
          col = cSteelLight;
        } else {
          col = mixRgb(cSteelDark, cSteelMid, 0.45 + (dz === 0 ? 0.25 : 0));
        }
        setSafe(g, x, y, z, shade(col, (n - 0.5) * 18), 'forged_metal');
      }
    }
  }

  // Top steel wedge locking haft eye at y = 87
  const topCx = Math.round(baseCx + Math.sin(Math.PI * 1.15) * 1.8);
  for (let dx = -2; dx <= 2; dx += 1) {
    setSafe(g, topCx + dx, 87, cz, shade(cSteelLight, (hash3(dx, 87, cz) - 0.5) * 14), 'forged_metal');
  }

  if (typeof g.pruneFloatingVoxels === 'function') g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isId = typeof idOrOpts === 'string';
  const entryId = isId ? idOrOpts : (idOrOpts?.id || ITEM_ID);
  const ctx = (isId ? maybeOpts : idOrOpts) || {};
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;

  const g0 = buildHatchetGrid();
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
  weaponClass: 'axe_1h',
  attackClass: 'axe_1h',
  gripMode: 'one_hand',
  delivery: 'physical',
  weaponMeta,
  gripSocket: weaponMeta.gripSocket,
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
