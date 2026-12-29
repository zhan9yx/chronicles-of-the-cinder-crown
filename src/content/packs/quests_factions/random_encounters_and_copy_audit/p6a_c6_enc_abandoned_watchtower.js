/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/p6a_c6_enc_abandoned_watchtower.js
 * Phase 6 (Wave P6A01) Pure-Deterministic Hard-Surface Voxel Prop:
 * `c6_enc_abandoned_watchtower` - 废弃巡哨塔残址 (Abandoned Frontier Watchtower Ruin).
 * Pack: `pack_c6_random_encounters_and_copy_audit`.
 *
 * Pure deterministic hard-voxel landmark prop. Zero `three` imports, zero top-level build calls.
 * Semantic materials aligned with `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_enc_abandoned_watchtower';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '废弃巡哨塔残址',
  nameEn: 'Abandoned Frontier Watchtower Ruin',
  lore: '荒野古道旁的残破石木巡哨塔遗迹，底层苔痕玄武岩基座与方石塔身半坍，顶层焦黑橡木瞭望台斜倾，残存生锈铁烽火盆与青铜警钟支架。',
  category: 'prop',
  pack: 'pack_c6_random_encounters_and_copy_audit',
  functionalSlotType: 'encounter_landmark',
  interactionPurpose: 'inspect_ruined_frontier_watchtower',
  tags: Object.freeze(['quests_factions', 'random_encounter', 'watchtower', 'ruin', 'prop', 'c6', 'phase6']),
});

const VS = 0.04; // 40mm hard-surface landmark prop resolution
const GRID_W = 96; // 3.84m
const GRID_H = 136; // 5.44m
const GRID_D = 96; // 3.84m

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_portal","kind":"clue","socket":"sock_watchtower_entry","at":[0,0.9,1.55]}),
    Object.freeze({"id":"climb_ladder","kind":"control","socket":"sock_watchtower_entry","at":[-0.9,1.2,0.4]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  assetId: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  footprint: Object.freeze({ widthM: 3.4, depthM: 3.4, heightM: 5.2 }),
  semanticMaterialCategory: 'stone_ashlar_weathered',
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_watchtower_entry","role":"inspect","approachLocal":{"position":{"x":0,"y":0,"z":2.1}},"contactLocal":{"position":{"x":0,"y":0,"z":1.85}},"exitLocal":{"position":{"x":0,"y":0,"z":2.2}}}),
  ]),
});

function buildWatchtowerGrid(isHighDetail) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.04m) paint() sampling in LOD0; smooth hex fallback in LOD1
  const basalt = isHighDetail ? paint('ashlar', 0x464d54) : shadeColorHex(0x464d54, 1.0); // stone_basalt_plinth
  const wallStone = isHighDetail ? paint('ashlar', 0x7d7a72) : shadeColorHex(0x7d7a72, 1.0); // stone_ashlar_weathered
  const quoinStone = isHighDetail ? paint('ashlar', 0xa39d90) : shadeColorHex(0xa39d90, 1.0); // stone_limestone_worn
  const mossStone = isHighDetail ? paint('ashlar', 0x566452) : shadeColorHex(0x566452, 1.0); // stone_moss_crumble
  const oakDark = isHighDetail ? paint('timber', 0x4b3727) : shadeColorHex(0x4b3727, 1.0); // timber_oak_charred
  const pineWood = isHighDetail ? paint('timber', 0x75573c) : shadeColorHex(0x75573c, 1.0); // timber_pine_weathered
  const ironRusted = isHighDetail ? paint('metal', 0x3c3b3d) : shadeColorHex(0x3c3b3d, 1.0); // metal_iron_rusted
  const bronzeOld = isHighDetail ? paint('metal', 0x8c6d3b) : shadeColorHex(0x8c6d3b, 1.0); // metal_bronze_tarnished
  const slateRoof = isHighDetail ? paint('tile', 0x364452) : shadeColorHex(0x364452, 1.0); // roof_slate_broken
  const ashEmber = isHighDetail ? paint('plaster', 0x2c2826) : shadeColorHex(0x2c2826, 1.0); // charred_ash_bed

  // 1. Grounded stepped basalt & mossy foundation plinth (flush on y = 0)
  g.box(14, 0, 14, 81, 4, 81, basalt, 'stone');
  g.box(18, 5, 18, 77, 10, 77, basalt, 'stone');
  g.box(14, 0, 14, 24, 5, 24, mossStone, 'stone');
  g.box(71, 0, 68, 81, 5, 81, mossStone, 'stone');

  // Scattered fallen rubble blocks grounded flush on y = 0 around perimeter
  g.box(6, 0, 64, 15, 5, 74, wallStone, 'ashlar');
  g.box(9, 6, 66, 14, 8, 72, mossStone, 'stone');
  g.box(80, 0, 18, 89, 4, 28, wallStone, 'ashlar');
  g.box(82, 5, 20, 87, 7, 25, quoinStone, 'ashlar');
  g.box(58, 0, 82, 70, 4, 90, wallStone, 'ashlar');
  g.box(61, 5, 84, 67, 7, 88, mossStone, 'stone');
  g.box(22, 0, 8, 34, 3, 15, basalt, 'stone');

  // 2. Main square weathered masonry watchtower shaft (x=22..73, z=22..73, y=10..86)
  g.box(22, 10, 22, 73, 86, 73, wallStone, 'ashlar');
  // Hollow interior shaft
  g.clearBox(30, 10, 30, 65, 86, 65);
  // Solid ground floor flagstone inside
  g.box(28, 6, 28, 67, 10, 67, basalt, 'stone');

  // Corner limestone quoins & projecting stepped buttresses on all 4 corners
  const corners = [[20, 20], [69, 20], [20, 69], [69, 69]];
  for (const [cx, cz] of corners) {
    g.box(cx, 10, cz, cx + 6, 36, cz + 6, basalt, 'stone');
    for (let qy = 14; qy < 82; qy += 8) {
      g.box(cx + 1, qy, cz + 1, cx + 5, qy + 3, cz + 5, quoinStone, 'ashlar');
    }
  }

  // Projecting horizontal stringcourse ledges at y=42 and y=78
  g.box(20, 42, 20, 75, 44, 75, quoinStone, 'ashlar');
  g.clearBox(28, 42, 28, 67, 44, 67);
  g.box(20, 78, 20, 75, 80, 75, quoinStone, 'ashlar');
  g.clearBox(28, 78, 28, 67, 80, 67);

  // 3. Arched South entrance doorway (z=65..75, x=41..54, y=11..34)
  g.clearBox(41, 11, 65, 54, 31, 76);
  for (let dx = -6; dx <= 6; dx += 1) {
    const h = Math.round(Math.sqrt(Math.max(0, 36 - dx * dx)));
    g.clearBox(48 + dx, 31, 65, 48 + dx, 31 + h, 76);
  }
  // Stone jambs & keystone arch surround
  g.box(38, 11, 72, 40, 33, 75, quoinStone, 'ashlar');
  g.box(55, 11, 72, 57, 33, 75, quoinStone, 'ashlar');
  g.box(45, 36, 72, 50, 40, 76, quoinStone, 'ashlar');
  // Broken timber door leaf leaning inside doorway
  g.box(37, 11, 66, 40, 29, 71, oakDark, 'timber');
  g.box(37, 15, 66, 41, 16, 71, ironRusted, 'forged_metal');
  g.box(37, 25, 66, 41, 26, 71, ironRusted, 'forged_metal');

  // Arrow-slit embrasures on West, East, and North walls (2 tiers)
  for (const sy of [22, 56]) {
    g.clearBox(20, sy, 46, 31, sy + 12, 49);
    g.clearBox(64, sy, 46, 75, sy + 12, 49);
    g.clearBox(46, sy, 20, 49, sy + 12, 31);
    // Stone sills
    g.box(21, sy - 2, 44, 24, sy - 1, 51, quoinStone, 'ashlar');
    g.box(71, sy - 2, 44, 74, sy - 1, 51, quoinStone, 'ashlar');
    g.box(44, sy - 2, 21, 51, sy - 1, 24, quoinStone, 'ashlar');
  }

  // 4. Jagged ruined collapse on South-West upper wall (asymmetrical ruin silhouette)
  g.clearBox(18, 60, 50, 46, 92, 78);
  g.clearBox(18, 72, 36, 36, 92, 60);
  // Stepped jagged masonry edges along the collapse
  g.box(22, 60, 46, 29, 68, 53, mossStone, 'stone');
  g.box(45, 60, 66, 52, 67, 73, mossStone, 'stone');
  g.box(22, 72, 32, 29, 78, 39, wallStone, 'ashlar');

  // 5. Intermediate timber floor joists (partially collapsed) & wooden ladder
  for (let jz = 32; jz <= 60; jz += 7) {
    const endX = jz > 48 ? 50 : 65;
    g.box(30, 46, jz, endX, 48, jz + 2, oakDark, 'timber');
  }
  g.box(48, 49, 30, 65, 50, 54, pineWood, 'timber');
  // Leaning interior-to-upper timber ladder along North-West interior wall
  g.box(32, 11, 32, 33, 84, 33, pineWood, 'timber');
  g.box(40, 11, 32, 41, 84, 33, pineWood, 'timber');
  for (let ly = 16; ly <= 80; ly += 6) {
    g.box(33, ly, 32, 40, ly + 1, 33, oakDark, 'timber');
  }

  // 6. Upper overhanging cantilevered lookout deck (y=84..94) on intact N/E sides
  for (let bx = 26; bx <= 70; bx += 8) {
    g.box(bx, 82, 16, bx + 2, 85, 72, oakDark, 'timber');
  }
  for (let bz = 24; bz <= 68; bz += 8) {
    g.box(28, 82, bz, 79, 85, bz + 2, oakDark, 'timber');
  }
  // Intact NE deck planking
  g.box(30, 86, 18, 78, 88, 64, pineWood, 'timber');
  // Clear SW collapsed deck corner
  g.clearBox(16, 82, 50, 48, 96, 80);

  // 7. Ruined battlement parapet & corner watch-roof hood on NE quadrant
  g.box(28, 89, 18, 78, 99, 22, wallStone, 'ashlar');
  g.box(74, 89, 18, 78, 99, 64, wallStone, 'ashlar');
  // Merlons with limestone caps
  for (const mx of [28, 42, 56, 70]) {
    g.box(mx, 100, 18, mx + 7, 106, 22, wallStone, 'ashlar');
    g.box(mx - 1, 107, 17, mx + 8, 108, 23, quoinStone, 'ashlar');
  }
  for (const mz of [30, 44, 56]) {
    g.box(74, 100, mz, 78, 106, mz + 7, wallStone, 'ashlar');
    g.box(73, 107, mz - 1, 79, 108, mz + 8, quoinStone, 'ashlar');
  }

  // Corner timber posts & surviving pitched slate watch-hood over NE corner (x=48..76, z=20..46)
  for (const [px, pz] of [[50, 22], [74, 22], [50, 44], [74, 44]]) {
    g.box(px, 89, pz, px + 2, 118, pz + 2, oakDark, 'timber');
  }
  g.box(50, 116, 22, 76, 118, 24, oakDark, 'timber');
  g.box(50, 116, 44, 76, 118, 46, oakDark, 'timber');
  g.box(50, 116, 22, 52, 118, 46, oakDark, 'timber');
  g.box(74, 116, 22, 76, 118, 46, oakDark, 'timber');
  for (let step = 0; step < 12; step += 1) {
    const ry = 119 + step;
    g.box(48 + step, ry, 20 + step, 78 - step, ry, 48 - step, slateRoof, 'tile');
  }
  // Broken ridge finial
  g.box(62, 131, 33, 64, 134, 35, bronzeOld, 'forged_metal');

  // 8. Rusted iron signal brazier basket on NW parapet & hanging bronze alarm bell on SE beam
  g.box(32, 89, 24, 40, 91, 32, ironRusted, 'forged_metal');
  g.box(34, 92, 26, 38, 97, 30, ironRusted, 'forged_metal');
  g.box(31, 98, 23, 41, 104, 33, ironRusted, 'forged_metal');
  g.clearBox(33, 100, 25, 39, 105, 31);
  g.box(33, 99, 25, 39, 101, 31, ashEmber, 'stone');

  // Cantilevered bronze bell bracket projecting from East parapet
  g.box(74, 104, 52, 84, 106, 54, ironRusted, 'forged_metal');
  g.box(80, 98, 51, 84, 103, 55, bronzeOld, 'forged_metal');
  g.box(79, 96, 50, 85, 98, 56, bronzeOld, 'forged_metal');

  return g;
}

export function buildAbandonedWatchtower(id = entryId, ctx = {}) {
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const effectiveCtx = { ...rawCtx, lodLevel };

  const g = buildWatchtowerGrid(isHighDetail);
  effectiveCtx?.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, effectiveCtx, {
    roughness: 0.86,
    metalness: 0.14,
    groundOffsetY: 0,
    furnishingMeta,
    atomicSpec,
  });
}

export const build = buildAbandonedWatchtower;
export const buildVisual = buildAbandonedWatchtower;
export default buildAbandonedWatchtower;
