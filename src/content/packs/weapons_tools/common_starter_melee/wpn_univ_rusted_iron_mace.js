/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_rusted_iron_mace.js
 * COMMON-03 Slice 3: 斑锈六翼铁锤 (Rusted Iron Flanged Mace)
 * VS = 0.00625m, height = 122 voxels (0.7625m), canonical materialKeys ['iron', 'soil', 'fur'].
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_rusted_iron_mace';
export const VOXEL_SIZE = 0.00625;

const SUB_KIND = 'hammer_1h';
const DISPLAY_NAME_ZH = '斑锈六翼铁锤';
const DISPLAY_NAME_EN = 'Rusted Iron Flanged Mace';
const MATERIAL_KEYS = Object.freeze(['iron', 'soil', 'fur']);
const SPAN_Y = 122 * VOXEL_SIZE;

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'hammer_1h',
  attackClass: 'hammer_1h',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.034,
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

function buildMaceGrid() {
  const g = grid(26, 124, 26, VOXEL_SIZE);
  g.materialKeys = ['iron'];
  g._matIndexByKey = new Map([['iron', 1]]);

  const cx = 13;
  const cz = 13;

  const cIronDark = 0x363a42;
  const cIronMid = 0x565d68;
  const cIronLight = 0x808996;
  const cRustDark = 0x5c331d;
  const cRustMid = 0x854b27;
  const cRustBright = 0xa86432;
  const cLeatherDark = 0x332016;
  const cLeatherMid = 0x543522;
  const cLeatherLight = 0x70482e;

  // 1. Octagonal iron pommel (y = 0..8)
  for (let y = 0; y <= 8; y += 1) {
    const t = y / 8;
    const r = 1.8 + Math.sin(t * Math.PI) * 2.1;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        if (Math.hypot(dx, dz) > r + 0.1 || Math.abs(dx) + Math.abs(dz) > r * 1.4) continue;
        const n = hash3(dx, y, dz);
        const isRust = n > 0.72;
        const col = isRust ? mixRgb(cRustDark, cRustMid, n) : mixRgb(cIronDark, cIronLight, y === 4 ? 0.85 : 0.45);
        setSafe(g, cx + dx, y, cz + dz, shade(col, (n - 0.5) * 18), isRust ? 'soil' : 'iron');
      }
    }
  }

  // 2. Leather-wrapped grip (y = 9..36) + guard collar (y = 37..40) + iron shaft (y = 41..86)
  for (let y = 9; y <= 86; y += 1) {
    const isGrip = y <= 36;
    const isCollar = y >= 37 && y <= 40;
    const r = isCollar ? 3.2 : isGrip ? 2.5 : 2.1;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        if (dx * dx + dz * dz > r * r + 0.15) continue;
        const n = hash3(dx, y, dz);
        if (isGrip) {
          const band = (y + dx + dz + 16) % 4;
          const col = band === 0 ? cLeatherDark : band === 2 ? cLeatherLight : cLeatherMid;
          setSafe(g, cx + dx, y, cz + dz, shade(col, (n - 0.5) * 16), 'fur');
        } else {
          const isRust = n > 0.78 && !isCollar;
          const col = isRust
            ? mixRgb(cRustDark, cRustBright, n - 0.3)
            : isCollar
            ? mixRgb(cIronMid, cIronLight, y === 38 || y === 39 ? 0.8 : 0.3)
            : mixRgb(cIronDark, cIronMid, 0.5);
          setSafe(g, cx + dx, y, cz + dz, shade(col, (n - 0.5) * 18), isRust ? 'soil' : 'iron');
        }
      }
    }
  }

  // 3. Central mace head core (y = 87..116)
  for (let y = 87; y <= 116; y += 1) {
    const t = (y - 87) / 29;
    const r = 2.6 + Math.sin(t * Math.PI) * 1.4;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        if (dx * dx + dz * dz > r * r + 0.15) continue;
        const n = hash3(dx, y, dz);
        const isRust = n > 0.68;
        const col = isRust ? mixRgb(cRustDark, cRustMid, n) : mixRgb(cIronDark, cIronMid, 0.45);
        setSafe(g, cx + dx, y, cz + dz, shade(col, (n - 0.5) * 18), isRust ? 'soil' : 'iron');
      }
    }
  }

  // 4. Six radiating kite-shaped Gothic rusted iron flanges (y = 88..115)
  for (let f = 0; f < 6; f += 1) {
    const ang = (f * Math.PI * 2) / 6;
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);
    for (let y = 88; y <= 115; y += 1) {
      const vt = (y - 88) / 27;
      // Widest flange point sits slightly above center (vt ~ 0.62)
      const reach = vt < 0.62 ? 3.2 + (vt / 0.62) * 5.2 : 8.4 - ((vt - 0.62) / 0.38) * 5.2;
      for (let s = 2; s <= Math.ceil(reach); s += 1) {
        const fx = cx + ux * s;
        const fz = cz + uz * s;
        const n = hash3(Math.round(fx), y, Math.round(fz));
        const isEdge = s >= Math.ceil(reach) - 1;
        const isRust = !isEdge && n > 0.62;
        const col = isRust
          ? mixRgb(cRustMid, cRustBright, n * 0.8)
          : isEdge
          ? cIronLight
          : mixRgb(cIronDark, cIronMid, 0.5);
        setSafe(g, fx, y, fz, shade(col, (n - 0.5) * 18), isRust ? 'soil' : 'iron');
        // Thicken flange base near core for strong 6-connected silhouette
        if (s < 5.5) {
          setSafe(g, fx - uz * 0.8, y, fz + ux * 0.8, shade(cIronDark, (n - 0.5) * 14), 'iron');
        }
      }
    }
  }

  // 5. Tapered iron finial spike at top (y = 117..121)
  for (let y = 117; y <= 121; y += 1) {
    const r = y <= 118 ? 1.5 : y <= 119 ? 1.0 : 0.4;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        if (dx * dx + dz * dz > r * r + 0.15) continue;
        setSafe(g, cx + dx, y, cz + dz, shade(mixRgb(cIronMid, cIronLight, (y - 117) / 4), (hash3(dx, y, dz) - 0.5) * 14), 'iron');
      }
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

  const g0 = buildMaceGrid();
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
  weaponClass: 'hammer_1h',
  attackClass: 'hammer_1h',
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
