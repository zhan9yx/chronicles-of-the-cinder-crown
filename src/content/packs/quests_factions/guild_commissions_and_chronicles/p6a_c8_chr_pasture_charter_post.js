/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/p6a_c8_chr_pasture_charter_post.js
 * Phase 6 (Wave P6A09) Pure-Deterministic Hard-Voxel Prop Module:
 * `c8_chr_pasture_charter_post` (牧场特许界桩 / Pasture Charter Boundary Post).
 * Pack: `pack_c8_guild_commissions_and_chronicles`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_chr_pasture_charter_post';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c8_guild_commissions_and_chronicles',
  name: '牧场特许界桩',
  nameEn: 'Pasture Charter Boundary Post',
  lore: '立于领地草场边界的铁箍橡木特许界桩，苔石基座稳固接地，柱身嵌铜框火漆牧权特许状，侧臂悬牧业行会烙印铁徽与暖光巡夜提灯。',
  category: 'prop',
  functionalSlotType: 'boundary_marker',
  interactionPurpose: 'read_pasture_charter_rights',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['quests_factions', 'chronicle', 'pasture', 'charter_post', 'prop', 'c8', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 54;  // 1.6875m
const GRID_H = 78;  // 2.4375m
const GRID_D = 42;  // 1.3125m
const CX = 24;
const CZ = 21;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"read_pasture_charter","kind":"text","socket":"sock_charter_post_front","at":[0,1.15,0.25]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'outdoor_pasture_edge',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.55, depth: 1.1, height: 2.35 }),
  semanticMaterialCategory: 'timber_and_stone',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_charter_post_front',
      role: 'text',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.9 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.52 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.0 }), yawRad: Math.PI }),
    }),
  ]),
});

export function buildPastureCharterPost(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Per-voxel 1-cell (0.03125m) surface craft shaders (aligned to semantic_material_table.json)
  const fieldStone = paint('ashlar', 0x5c6269); // semantic: stone
  const stoneLight = paint('ashlar', 0x82888f); // semantic: ashlar
  const mossPatch = paint('thatch', 0x4b6940); // semantic: foliage
  const oakDark = paint('timber', 0x4a3422); // semantic: timber
  const oakMid = paint('timber', 0x705136); // semantic: timber
  const cedarCap = paint('tile', 0x633a28); // semantic: tile
  const ironDark = paint('metal', 0x262c34); // semantic: forged_metal
  const brassPlaque = paint('metal', 0xc99c42); // semantic: brass
  const parchment = paint('silk', 0xe0d3b4); // semantic: fabric
  const waxSeal = paint('glaze', 0x8f2220); // semantic: glaze
  const lanternGlow = 0xffcc5e; // semantic: emissive_rune

  // 1. Grounded fieldstone boundary cairn with mossy capstones (Y = 0..12)
  for (let dz = -13; dz <= 13; dz += 1) {
    for (let dx = -14; dx <= 14; dx += 1) {
      const r = Math.hypot(dx / 13, dz / 12);
      if (r <= 1.0) {
        const h = Math.max(2, Math.round((1 - r * r) * 8));
        const col = r > 0.7 ? fieldStone : (dx + dz) % 5 === 0 ? mossPatch : stoneLight;
        const mat = r > 0.7 ? 'stone' : (dx + dz) % 5 === 0 ? 'foliage' : 'ashlar';
        g.box(CX + dx, 0, CZ + dz, CX + dx, h, CZ + dz, col, mat);
      }
    }
  }
  // Dressed square collar curb stone around post base (Y = 6..12)
  g.box(CX - 8, 6, CZ - 8, CX + 8, 12, CZ + 8, stoneLight, 'ashlar');
  g.box(CX - 7, 11, CZ - 7, CX + 7, 12, CZ + 7, fieldStone, 'stone');

  // 2. Heavy chamfered oak charter pillar with forged-iron reinforcement hoops (Y = 12..66)
  for (let y = 12; y <= 65; y += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= 8) {
          g.box(CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, oakMid, 'timber');
        }
      }
    }
  }
  // Iron strap hoops around post
  for (const hy of [16, 28, 52, 62]) {
    g.box(CX - 6, hy, CZ - 6, CX + 6, hy + 1, CZ + 6, ironDark, 'forged_metal');
  }

  // 3. Recessed brass-framed royal pasture charter plaque on front (+Z) face (Y = 30..49)
  g.box(CX - 6, 30, CZ + 5, CX + 6, 49, CZ + 7, brassPlaque, 'forged_metal');
  g.box(CX - 5, 31, CZ + 6, CX + 5, 48, CZ + 7, parchment, 'fabric');
  // Charter inscription bars & crimson royal wax seal
  for (const ry of [45, 42, 39, 36]) {
    g.box(CX - 3, ry, CZ + 7, CX + 3, ry, CZ + 7, oakDark, 'timber');
  }
  g.box(CX + 1, 32, CZ + 7, CX + 3, 34, CZ + 8, waxSeal, 'glaze');

  // 4. Pyramidal shingled cap rooflet & bronze boundary finial (Y = 65..76)
  for (let dy = 0; dy <= 6; dy += 1) {
    const r = Math.max(2, 9 - dy);
    g.box(CX - r, 65 + dy, CZ - r, CX + r, 65 + dy, CZ + r, dy === 0 ? oakDark : cedarCap, dy === 0 ? 'timber' : 'tile');
  }
  g.box(CX - 2, 72, CZ - 2, CX + 2, 73, CZ + 2, brassPlaque, 'forged_metal');
  g.box(CX - 1, 74, CZ - 1, CX + 1, 76, CZ + 1, brassPlaque, 'forged_metal');

  // 5. Projecting wrought-iron side scroll-arm (+X side) hanging guild emblem & patrol lantern
  g.box(CX + 5, 58, CZ - 1, CX + 24, 60, CZ + 1, ironDark, 'forged_metal');
  // Curved diagonal iron scroll brace beneath arm
  for (let i = 0; i <= 10; i += 1) {
    const bx = CX + 6 + i;
    const by = 48 + i;
    g.box(bx, by, CZ, bx + 1, by + 1, CZ, ironDark, 'forged_metal');
  }
  // Hanging rectangular oak & brass pasture guild medallion (X = CX + 8 .. CX + 18, Y = 45..55)
  g.box(CX + 10, 55, CZ, CX + 10, 58, CZ, ironDark, 'forged_metal');
  g.box(CX + 16, 55, CZ, CX + 16, 58, CZ, ironDark, 'forged_metal');
  g.box(CX + 8, 45, CZ - 1, CX + 18, 55, CZ + 1, oakDark, 'timber');
  g.box(CX + 9, 46, CZ - 2, CX + 17, 54, CZ + 2, brassPlaque, 'forged_metal');
  g.box(CX + 11, 48, CZ - 2, CX + 15, 52, CZ + 2, ironDark, 'forged_metal');
  // Hanging warm patrol lantern at outer tip of iron arm (X = CX + 23, Y = 46..58)
  g.box(CX + 23, 54, CZ, CX + 23, 58, CZ, ironDark, 'forged_metal');
  g.box(CX + 21, 52, CZ - 2, CX + 25, 53, CZ + 2, brassPlaque, 'forged_metal');
  g.box(CX + 22, 47, CZ - 1, CX + 24, 51, CZ + 1, lanternGlow, 'emissive_lamp');
  g.box(CX + 21, 46, CZ - 2, CX + 25, 46, CZ + 2, ironDark, 'forged_metal');

  // 6. Short timber pasture fence stub extending to -X side (grounded on Y = 0..24)
  g.box(CX - 18, 0, CZ - 2, CX - 15, 24, CZ + 2, oakDark, 'timber');
  g.box(CX - 16, 10, CZ - 1, CX - 5, 13, CZ + 1, oakMid, 'timber');
  g.box(CX - 16, 19, CZ - 1, CX - 5, 22, CZ + 1, oakMid, 'timber');

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.22,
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

export const build = buildPastureCharterPost;
export default buildPastureCharterPost;
