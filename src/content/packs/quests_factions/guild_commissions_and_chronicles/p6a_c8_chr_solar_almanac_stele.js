/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/p6a_c8_chr_solar_almanac_stele.js
 * Phase 6 (Wave P6A09) Pure-Deterministic Hard-Voxel Prop Module:
 * `c8_chr_solar_almanac_stele` (节气太阳历石碑 / Solar Almanac Chronicle Stele).
 * Pack: `pack_c8_guild_commissions_and_chronicles`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_chr_solar_almanac_stele';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c8_guild_commissions_and_chronicles',
  name: '节气太阳历石碑',
  nameEn: 'Solar Almanac Chronicle Stele',
  lore: '立于领地广场与农事交汇处的节气太阳历石碑，八角台基承托青灰砂岩碑身，上部镶嵌十二芒青铜日晷历盘与投影晷针，下部铭刻历年丰歉纪事。',
  category: 'prop',
  functionalSlotType: 'chronicle_monument',
  interactionPurpose: 'read_solar_almanac_and_chronicles',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['quests_factions', 'chronicle', 'stele', 'almanac', 'prop', 'c8', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 52;  // 1.625m
const GRID_H = 82;  // 2.5625m
const GRID_D = 44;  // 1.375m
const CX = 26;
const CZ = 22;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"read_solar_almanac","kind":"text","socket":"sock_almanac_stele_front","at":[0,1.25,0.35]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'outdoor_plaza_or_roadside',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.45, depth: 1.15, height: 2.45 }),
  semanticMaterialCategory: 'ashlar_and_brass',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_almanac_stele_front',
      role: 'text',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.95 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.58 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
    }),
  ]),
});

export function buildSolarAlmanacStele(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Per-voxel 1-cell (0.03125m) surface craft shaders (aligned to semantic_material_table.json)
  const plinthDark = paint('ashlar', 0x4a4f57); // semantic: stone
  const stoneWarm = paint('ashlar', 0x8f8778); // semantic: ashlar
  const stoneLight = paint('ashlar', 0xb5ad9c); // semantic: ashlar
  const slateTablet = paint('ashlar', 0x38404a); // semantic: stone
  const bronzeDark = paint('metal', 0x6e5329); // semantic: brass
  const brassGold = paint('metal', 0xd6aa46); // semantic: brass
  const verdigris = paint('metal', 0x487a6d); // semantic: brass
  const ironDark = paint('metal', 0x262c34); // semantic: forged_metal
  const solarCore = 0xffcf59; // semantic: emissive_rune

  // 1. Stepped octagonal dressed-stone plinth (Y = 0..12)
  for (const [y0, y1, rx, rz, col] of [
    [0, 4, 21, 16, plinthDark],
    [5, 9, 18, 13, stoneWarm],
    [10, 12, 15, 11, stoneLight],
  ]) {
    const mat = col === plinthDark ? 'stone' : 'ashlar';
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if (Math.abs(dx) / rx + Math.abs(dz) / rz <= 1.48) {
          g.box(CX + dx, y0, CZ + dz, CX + dx, y1, CZ + dz, col, mat);
        }
      }
    }
  }

  // 2. Main vertical carved limestone stele shaft & flanking relief pilasters (Y = 13..64)
  g.box(CX - 12, 13, CZ - 5, CX + 12, 62, CZ + 5, stoneWarm, 'ashlar');
  // Flanking side pilasters with stepped bases & capitals
  for (const s of [-1, 1]) {
    const px = CX + s * 12;
    g.box(px - 2, 13, CZ - 6, px + 2, 17, CZ + 6, stoneLight, 'ashlar');
    g.box(px - 1, 18, CZ - 6, px + 1, 58, CZ + 6, stoneLight, 'ashlar');
    g.box(px - 2, 59, CZ - 6, px + 2, 62, CZ + 6, stoneLight, 'ashlar');
  }
  // Stepped classical cornice & solar-crest pediment crown (Y = 63..77)
  g.box(CX - 15, 63, CZ - 7, CX + 15, 65, CZ + 7, stoneLight, 'ashlar');
  g.box(CX - 13, 66, CZ - 6, CX + 13, 68, CZ + 6, bronzeDark, 'forged_metal');
  for (let dy = 0; dy <= 7; dy += 1) {
    const hw = Math.max(2, 12 - dy);
    g.box(CX - hw, 69 + dy, CZ - 5, CX + hw, 69 + dy, CZ + 5, dy === 7 ? brassGold : stoneWarm, dy === 7 ? 'brass' : 'ashlar');
  }
  // Top bronze armillary sun-ring finial (Y = 76..80)
  g.box(CX - 3, 76, CZ - 1, CX + 3, 79, CZ + 1, brassGold, 'forged_metal');
  g.box(CX - 1, 77, CZ - 1, CX + 1, 78, CZ + 1, solarCore, 'emissive_lamp');

  // 3. Recessed dark-slate chronicle inscription panel (lower half, Y = 17..37)
  g.box(CX - 9, 17, CZ + 4, CX + 9, 37, CZ + 6, bronzeDark, 'forged_metal');
  g.box(CX - 8, 18, CZ + 5, CX + 8, 36, CZ + 6, slateTablet, 'stone');
  // Engraved gilded almanac chronicle text lines
  for (let row = 0; row < 5; row += 1) {
    const ry = 20 + row * 3;
    const w = row % 2 === 0 ? 6 : 5;
    g.box(CX - w, ry, CZ + 6, CX + w, ry, CZ + 6, brassGold, 'forged_metal');
  }
  // Matching rear slate chronicle panel on -Z face
  g.box(CX - 8, 18, CZ - 6, CX + 8, 56, CZ - 5, slateTablet, 'stone');
  for (let row = 0; row < 8; row += 1) {
    g.box(CX - 5, 22 + row * 4, CZ - 6, CX + 5, 22 + row * 4, CZ - 6, stoneLight, 'ashlar');
  }

  // 4. Upper inlaid 12-ray bronze solar almanac dial & projecting triangular sundial gnomon (Y = 40..59)
  const dialCy = 49;
  const dialR = 9;
  for (let dy = -dialR; dy <= dialR; dy += 1) {
    for (let dx = -dialR; dx <= dialR; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= dialR + 0.25) {
        const isRim = d >= dialR - 1.2;
        const isInner = d <= 2.3;
        const ang = Math.atan2(dy, dx);
        const isRay = Math.abs(Math.sin(ang * 6)) < 0.16 && d > 2.5 && d < dialR - 1.2;
        const col = isInner ? solarCore : isRim || isRay ? brassGold : verdigris;
        const mat = isInner ? 'emissive_lamp' : 'forged_metal';
        g.box(CX + dx, dialCy + dy, CZ + 5, CX + dx, dialCy + dy, CZ + 7, col, mat);
      }
    }
  }
  // Projecting triangular bronze gnomon blade (Z = CZ + 7 .. CZ + 14)
  for (let dz = 1; dz <= 7; dz += 1) {
    const h = Math.max(1, 7 - dz);
    g.box(CX, dialCy, CZ + 6 + dz, CX, dialCy + h, CZ + 6 + dz, brassGold, 'forged_metal');
  }

  // 5. Twin bronze offering/incense braziers flanking front plinth steps
  for (const s of [-1, 1]) {
    const bx = CX + s * 13;
    const bz = CZ + 11;
    g.box(bx - 2, 5, bz - 2, bx + 2, 11, bz + 2, plinthDark, 'stone');
    g.box(bx - 3, 12, bz - 3, bx + 3, 14, bz + 3, bronzeDark, 'forged_metal');
    g.box(bx - 2, 14, bz - 2, bx + 2, 15, bz + 2, ironDark, 'forged_metal');
    g.box(bx - 1, 15, bz - 1, bx + 1, 15, bz + 1, solarCore, 'emissive_lamp');
  }

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.72,
    metalness: 0.28,
    groundOffsetY: 0,
    atomicSpec,
    furnishingMeta,
  });

  handle.voxelSize = VS;
  handle.voxelSizeMeters = VS;
  handle.boundingBox = handle.bounds;
  handle.meta = ASSET_META;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  return handle;
}

export const build = buildSolarAlmanacStele;
export default buildSolarAlmanacStele;
