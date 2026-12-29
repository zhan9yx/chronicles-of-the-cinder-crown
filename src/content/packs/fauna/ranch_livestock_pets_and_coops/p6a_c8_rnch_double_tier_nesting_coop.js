/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p6a_c8_rnch_double_tier_nesting_coop.js
 * Phase 6 (Wave P6A05) Pure-Deterministic Hard-Voxel Prop Module:
 * `c8_rnch_double_tier_nesting_coop` (双层产蛋鸡舍 / Double-Tier Nesting Coop).
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_rnch_double_tier_nesting_coop';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c8_ranch_livestock_pets_and_coops',
  name: '双层产蛋鸡舍',
  nameEn: 'Double-Tier Nesting Coop',
  lore: '高脚离地防潮的双层木结构产蛋鸡舍，上下两层共设六格草垫产蛋巢位与栖木横杆，前搭横条爬梯，覆人字木瓦檐顶并悬暖光牧场小灯。',
  category: 'prop',
  functionalSlotType: 'workstation',
  interactionPurpose: 'collect_eggs_from_double_tier_coop',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['fauna', 'ranch', 'coop', 'nesting', 'eggs', 'prop', 'c8', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 64;  // 2.00m
const GRID_H = 68;  // 2.125m
const GRID_D = 52;  // 1.625m
const CX = 32;
const CZ = 24;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"collect_coop_eggs","kind":"station","socket":"sock_coop_front","at":[0,1,0.52],"domain":"craft"}),
    Object.freeze({"id":"refill_grain_trough","kind":"clue","socket":"sock_coop_front","at":[0.85,0.35,0.1]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'outdoor_ranch_yard',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.9, depth: 1.45, height: 2.05 }),
  semanticMaterialCategory: 'timber_and_tile',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_coop_front',
      role: 'workstation',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.95 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.62 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
    }),
  ]),
});

export function buildDoubleTierNestingCoop(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Per-voxel 1-cell (0.03125m) surface craft shaders (aligned to semantic_material_table.json)
  const oakPost = paint('timber', 0x4c3420); // semantic: timber
  const wallBoard = paint('timber', 0x7d5a3b); // semantic: timber
  const trimPine = paint('timber', 0xa17c55); // semantic: timber
  const shingleRed = paint('tile', 0x783d2e); // semantic: tile
  const shingleDark = paint('tile', 0x54291f); // semantic: tile
  const strawGold = paint('thatch', 0xd6b152); // semantic: tile
  const eggCream = paint('plaster', 0xf2ead6); // semantic: plaster
  const eggBrown = paint('plaster', 0xc99c72); // semantic: plaster
  const ironDark = paint('metal', 0x2a3038); // semantic: forged_metal
  const brassLamp = paint('metal', 0xc99c42); // semantic: brass
  const lampGlow = 0xffcf63; // semantic: emissive_rune

  // 1. Four raised oak stilt corner posts & moisture-proof under-frame (Y = 0..48)
  const xL = CX - 22;
  const xR = CX + 22;
  const zB = CZ - 14;
  const zF = CZ + 10;

  for (const px of [xL, xR - 3]) {
    for (const pz of [zB, zF - 3]) {
      g.box(px, 0, pz, px + 3, 47, pz + 3, oakPost, 'timber');
      g.box(px, 0, pz, px + 3, 1, pz + 3, ironDark, 'forged_metal');
    }
  }
  // Under-frame cross rails (Y = 5..7)
  g.box(xL, 5, zB, xR, 6, zB + 2, oakPost, 'timber');
  g.box(xL, 5, zF - 2, xR, 6, zF, oakPost, 'timber');
  g.box(xL, 5, zB, xL + 2, 6, zF, oakPost, 'timber');
  g.box(xR - 2, 5, zB, xR, 6, zF, oakPost, 'timber');

  // 2. Main two-tier timber coop body (Y = 10..47)
  g.box(xL, 10, zB, xR, 47, zF, wallBoard, 'timber');
  // Hollow two stories inside
  g.clearBox(xL + 2, 12, zB + 2, xR - 2, 27, zF);
  g.clearBox(xL + 2, 30, zB + 2, xR - 2, 45, zF);
  // Mid-tier floor deck (Y = 28..29)
  g.box(xL + 1, 28, zB + 1, xR - 1, 29, zF, oakPost, 'timber');

  // 3. Six nesting cubby stalls (3 lower + 3 upper) with interior dividers, straw beds & eggs
  for (const divX of [CX - 8, CX + 7]) {
    g.box(divX, 12, zB + 2, divX + 1, 45, zF - 1, oakPost, 'timber');
  }
  // Front low lip boards retaining straw in each tier + arched top fascia trim
  g.box(xL + 1, 12, zF - 1, xR - 1, 15, zF, trimPine, 'timber');
  g.box(xL + 1, 30, zF - 1, xR - 1, 33, zF, trimPine, 'timber');
  g.box(xL, 26, zF - 1, xR, 28, zF + 1, trimPine, 'timber');
  g.box(xL, 45, zF - 1, xR, 47, zF + 1, trimPine, 'timber');

  // Straw nests & eggs inside all 6 cubbies
  const bayCenters = [CX - 15, CX, CX + 15];
  for (const tierY of [12, 30]) {
    for (let bi = 0; bi < bayCenters.length; bi += 1) {
      const bx = bayCenters[bi];
      g.box(bx - 5, tierY, zB + 3, bx + 5, tierY + 3, zF - 2, strawGold, 'thatch');
      // 2 eggs per cubby
      g.box(bx - 2, tierY + 4, CZ - 3, bx - 1, tierY + 5, CZ - 2, bi % 2 === 0 ? eggCream : eggBrown, 'plaster');
      g.box(bx + 1, tierY + 4, CZ - 1, bx + 2, tierY + 5, CZ, eggCream, 'plaster');
    }
  }

  // Horizontal oak roosting perch bars & support brackets in front of both tiers
  for (const py of [13, 31]) {
    g.box(xL + 2, py, zF + 4, xR - 2, py + 1, zF + 5, trimPine, 'timber');
    for (const sx of [xL + 4, CX, xR - 4]) {
      g.box(sx, py - 1, zF, sx + 1, py, zF + 5, oakPost, 'timber');
    }
  }

  // 4. Front slatted chicken ladder ramp descending from lower perch to ground (+Z side)
  // Anchor ramp top flush to the front coop wall (zF..zF+1) so it never looks detached in side view.
  g.box(CX - 5, 12, zF, CX + 5, 13, zF + 1, oakPost, 'timber');
  for (let i = 0; i <= 14; i += 1) {
    const z = zF + 2 + i;
    const y = Math.max(0, 12 - Math.round((i / 14) * 12));
    g.box(CX - 5, y, z, CX + 5, y + 1, z, i % 3 === 0 ? oakPost : trimPine, 'timber');
    if (i % 3 === 0) {
      g.box(CX - 5, y + 2, z, CX + 5, y + 2, z, oakPost, 'timber');
    }
  }

  // 5. Steep overhanging pitched shingle roof (Y = 47..63) & front gable brass lantern
  const roofH = 15;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const halfD = Math.max(1, Math.round(16 * (1 - dy / roofH)));
    const y = 47 + dy;
    const z0 = CZ - 2 - halfD;
    const z1 = CZ - 2 + halfD;
    // Left & right timber gable end triangles
    if (dy < roofH) {
      g.box(xL, y, z0 + 2, xL + 2, y, z1 - 2, wallBoard, 'timber');
      g.box(xR - 2, y, z0 + 2, xR, y, z1 - 2, wallBoard, 'timber');
    }
    // Overhanging shingled roof slopes
    const col = dy % 3 === 0 ? shingleDark : shingleRed;
    g.box(xL - 3, y, z0 - 1, xR + 3, y + 1, z0 + 1, col, 'tile');
    g.box(xL - 3, y, z1 - 1, xR + 3, y + 1, z1 + 1, col, 'tile');
  }
  // Timber ridge beam cap (Y = 62..64)
  g.box(xL - 4, 62, CZ - 3, xR + 4, 64, CZ - 1, oakPost, 'timber');

  // Hanging warm ranch lantern beneath front roof eave
  g.box(CX, 44, zF + 3, CX, 47, zF + 4, ironDark, 'forged_metal');
  g.box(CX - 2, 43, zF + 2, CX + 2, 44, zF + 5, brassLamp, 'forged_metal');
  g.box(CX - 1, 39, zF + 3, CX + 1, 42, zF + 4, lampGlow, 'emissive_rune');
  g.box(CX - 2, 38, zF + 2, CX + 2, 38, zF + 5, ironDark, 'forged_metal');

  // 6. Side timber-and-iron grain feed trough on +X side (Y = 0..8)
  g.box(xR + 2, 0, CZ - 7, xR + 8, 6, CZ + 5, oakPost, 'timber');
  g.clearBox(xR + 3, 4, CZ - 6, xR + 7, 6, CZ + 4);
  g.box(xR + 3, 3, CZ - 6, xR + 7, 4, CZ + 4, strawGold, 'thatch');
  g.box(xR + 2, 6, CZ - 7, xR + 8, 6, CZ - 6, ironDark, 'forged_metal');
  g.box(xR + 2, 6, CZ + 4, xR + 8, 6, CZ + 5, ironDark, 'forged_metal');

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.16,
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

export const build = buildDoubleTierNestingCoop;
export default buildDoubleTierNestingCoop;
