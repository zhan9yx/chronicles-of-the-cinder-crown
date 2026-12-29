/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/p6a_c9_clu_crystallized_cliff_hive.js
 * Phase 6 (Wave P6A02) Pure-Deterministic Hard-Voxel Prop Module:
 * `c9_clu_crystallized_cliff_hive` (晶化悬崖蜂巢 / Crystallized Amber Cliff Honeycomb).
 * Pack: `pack_c9_rare_encounter_clue_sites`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_crystallized_cliff_hive';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c9_rare_encounter_clue_sites',
  name: '晶化悬崖蜂巢',
  nameEn: 'Crystallized Amber Cliff Honeycomb',
  lore: '灰岩断崖探出的石檐下垂挂着层叠六棱琥珀与紫晶蜂巢，凝固如琉璃的金黄蜜柱滴落在岩台紫花丛旁，石边遗有铁熏烟罐。',
  category: 'prop',
  functionalSlotType: 'clue_site',
  interactionPurpose: 'harvest_amber_crystal_and_inspect_smoker',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['biomes', 'clue_site', 'honeycomb', 'crystal', 'cliff', 'prop', 'c9', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 64;  // 2.00m
const GRID_H = 84;  // 2.625m
const GRID_D = 52;  // 1.625m
const CX = 32;
const CZ = 26;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_crystal_hive","kind":"clue","socket":"sock_cliff_hive_front","at":[0,1.45,0.35]}),
    Object.freeze({"id":"inspect_beekeeper_smoker","kind":"clue","socket":"sock_cliff_hive_front","at":[0.52,0.35,0.32]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.85, depth: 1.45, height: 2.5 }),
  semanticMaterialCategory: 'stone_and_crystal',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_cliff_hive_front',
      role: 'inspect',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.65 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }), yawRad: Math.PI }),
    }),
  ]),
});

function stampHexPrism(g, cx, cz, y0, y1, radius, col, mat) {
  for (let dz = -radius; dz <= radius; dz += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      const hexDist = Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dz) * 0.866);
      if (hexDist <= radius + 0.15) {
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, col, mat);
      }
    }
  }
}

export function buildCrystallizedCliffHive(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Per-voxel 1-cell (0.03125m) surface craft shaders (aligned to semantic_material_table.json)
  const limestoneDark = paint('ashlar', 0x52575e); // semantic: stone
  const limestoneMid = paint('ashlar', 0x737980); // semantic: ashlar
  const limestoneLight = paint('ashlar', 0x949a9e); // semantic: ashlar
  const amberDeep = paint('glaze', 0xb86e18); // semantic: glass
  const amberGold = paint('glaze', 0xe6a129); // semantic: glass
  const amberCore = 0xffcf54; // semantic: emissive_rune
  const amethystDark = paint('glaze', 0x5a2d78); // semantic: glass
  const amethystBright = paint('glaze', 0x8e52b5); // semantic: glass
  const ironDark = paint('metal', 0x2b3038); // semantic: forged_metal
  const brassNozzle = paint('metal', 0xb88b3d); // semantic: brass
  const leatherBellows = paint('timber', 0x6e4328); // semantic: timber
  const mossGreen = paint('ashlar', 0x4b6340); // semantic: stone
  const blossomViolet = paint('silk', 0x9e4cb8); // semantic: fabric

  // 1. Grounded limestone cliff ledge & rear rock face with projecting overhang (Y = 0..80)
  // Broad stepped rock terrace base (Y = 0..10)
  for (let dz = -18; dz <= 18; dz += 1) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const r = Math.hypot(dx / 23, dz / 17);
      if (r <= 1.0) {
        const h = Math.max(2, Math.round((1 - r * r) * 8));
        g.box(CX + dx, 0, CZ + dz, CX + dx, h, CZ + dz, r > 0.72 ? limestoneDark : limestoneMid, r > 0.72 ? 'stone' : 'ashlar');
      }
    }
  }
  // Vertical stratified limestone crag wall at rear (-Z = CZ - 16 .. CZ - 2)
  for (let y = 6; y <= 76; y += 1) {
    const strata = Math.round(Math.sin(y * 0.22) * 2);
    const halfW = Math.max(10, Math.round(21 - Math.max(0, y - 54) * 0.45));
    const zFront = y >= 56
      ? CZ + Math.min(12, Math.round((y - 54) * 0.85)) // projecting limestone overhang cornice
      : CZ - 3 + strata;
    const zBack = CZ - 16 + Math.max(0, Math.round((y - 62) * 0.4));
    const col = y % 12 < 4 ? limestoneDark : y % 12 < 8 ? limestoneMid : limestoneLight;
    const mat = y % 12 < 4 ? 'stone' : 'ashlar';
    g.box(CX - halfW, y, zBack, CX + halfW, y, zFront, col, mat);
  }
  // Crown rock cap over overhang (Y = 76..80)
  g.box(CX - 14, 76, CZ - 10, CX + 14, 79, CZ + 8, limestoneLight, 'ashlar');
  g.box(CX - 9, 79, CZ - 7, CX + 9, 81, CZ + 4, limestoneMid, 'ashlar');

  // 2. Tiered hanging hexagonal amber & amethyst crystallized honeycomb clusters (Y = 30..64)
  // Upper-center main amber comb cluster
  stampHexPrism(g, CX, CZ + 4, 42, 62, 8, amberGold, 'glass');
  stampHexPrism(g, CX, CZ + 5, 34, 54, 6, amberDeep, 'glass');
  stampHexPrism(g, CX, CZ + 6, 28, 42, 4, amberGold, 'glass');
  // Glowing internal honey core accents
  stampHexPrism(g, CX, CZ + 6, 44, 52, 3, amberCore, 'emissive_rune');

  // Flanking amethyst-crystal & amber hexagonal side pods
  stampHexPrism(g, CX - 10, CZ + 3, 40, 60, 6, amethystBright, 'glass');
  stampHexPrism(g, CX - 11, CZ + 4, 33, 46, 4, amethystDark, 'glass');
  stampHexPrism(g, CX + 10, CZ + 2, 44, 61, 6, amberDeep, 'glass');
  stampHexPrism(g, CX + 11, CZ + 4, 36, 48, 4, amethystBright, 'glass');
  // Rear upper crystalline comb bridges connecting into cliff face
  stampHexPrism(g, CX - 6, CZ - 1, 48, 63, 5, amberGold, 'glass');
  stampHexPrism(g, CX + 6, CZ - 1, 46, 62, 5, amethystDark, 'glass');

  // Carved dark hexagonal cell recesses on front face of main amber comb
  for (const [ox, oy] of [[-4, 54], [4, 54], [0, 48], [-4, 42], [4, 42], [0, 36]]) {
    g.box(CX + ox - 1, oy - 1, CZ + 10, CX + ox + 1, oy + 1, CZ + 11, amberDeep, 'glass');
    g.clearBox(CX + ox, oy, CZ + 11, CX + ox, oy, CZ + 12);
  }

  // 3. Solidified golden amber honey stalactite/stalagmite drip pillars down to rock terrace
  // Main continuous honey pillar on left-center (Y = 7..34)
  g.box(CX - 2, 7, CZ + 5, CX + 1, 34, CZ + 8, amberGold, 'glass');
  g.box(CX - 4, 7, CZ + 4, CX + 3, 12, CZ + 9, amberDeep, 'glass');
  g.box(CX - 1, 14, CZ + 6, CX, 26, CZ + 7, amberCore, 'emissive_rune');
  // Secondary honey drip pillar on right-center (Y = 7..36)
  g.box(CX + 9, 7, CZ + 3, CX + 11, 36, CZ + 5, amberDeep, 'glass');
  g.box(CX + 8, 7, CZ + 2, CX + 12, 11, CZ + 6, amberGold, 'glass');
  // Amethyst crystal cluster rising from base rock ledge on left (-X)
  stampHexPrism(g, CX - 13, CZ + 6, 6, 20, 3, amethystBright, 'glass');
  stampHexPrism(g, CX - 16, CZ + 4, 5, 15, 2, amethystDark, 'glass');
  stampHexPrism(g, CX - 10, CZ + 9, 6, 14, 2, amethystBright, 'glass');

  // 4. Cliffside violet blossom tuft & moss patch on rock terrace (-X, +Z)
  g.box(CX - 9, 6, CZ + 10, CX - 3, 8, CZ + 14, mossGreen, 'foliage');
  for (const [fx, fy, fz] of [[-8, 9, 11], [-6, 10, 12], [-4, 9, 11], [-7, 9, 13]]) {
    g.box(CX + fx, fy, CZ + fz, CX + fx + 1, fy + 1, CZ + fz + 1, blossomViolet, 'foliage');
  }

  // 5. Abandoned forged-iron beekeeper smoker canister resting on right rock terrace (+X, +Z)
  const sx = CX + 15;
  const sy = 6;
  const sz = CZ + 9;
  // Cylindrical iron fire-chamber
  for (let dy = 0; dy <= 10; dy += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) <= 3.2) {
          g.box(sx + dx, sy + dy, sz + dz, sx + dx, sy + dy, sz + dz, dy === 5 ? brassNozzle : ironDark, dy === 5 ? 'brass' : 'forged_metal');
        }
      }
    }
  }
  // Conical brass smoke nozzle cap
  g.box(sx - 2, sy + 11, sz - 2, sx + 2, sy + 13, sz + 2, brassNozzle, 'brass');
  g.box(sx - 1, sy + 14, sz - 1, sx + 1, sy + 16, sz + 1, ironDark, 'forged_metal');
  // Side leather squeeze bellows attached to canister
  g.box(sx + 4, sy + 1, sz - 2, sx + 7, sy + 8, sz + 2, leatherBellows, 'fur');
  g.box(sx + 3, sy + 2, sz - 1, sx + 4, sy + 4, sz + 1, brassNozzle, 'brass');

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.62,
    metalness: 0.24,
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

export const build = buildCrystallizedCliffHive;
export default buildCrystallizedCliffHive;
