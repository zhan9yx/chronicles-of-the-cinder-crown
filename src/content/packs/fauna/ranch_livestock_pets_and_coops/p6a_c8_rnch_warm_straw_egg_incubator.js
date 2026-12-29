/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p6a_c8_rnch_warm_straw_egg_incubator.js
 * Phase 6 (Wave P6A05) Pure-Deterministic Hard-Voxel Prop Module:
 * `c8_rnch_warm_straw_egg_incubator` (暖草孵蛋箱 / Warm Straw Egg Incubator).
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_rnch_warm_straw_egg_incubator';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c8_ranch_livestock_pets_and_coops',
  name: '暖草孵蛋箱',
  nameEn: 'Warm Straw Egg Incubator',
  lore: '四足橡木榫卯恒温孵蛋箱，侧挂紫铜暖油灯与导热烟管，微掀的透气木盖内铺满金黄编草窝并安放着一窝待孵牧场禽蛋。',
  category: 'prop',
  functionalSlotType: 'workstation',
  interactionPurpose: 'incubate_and_tend_ranch_eggs',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['fauna', 'ranch', 'incubator', 'eggs', 'prop', 'c8', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 56;  // 1.75m
const GRID_H = 52;  // 1.625m
const GRID_D = 44;  // 1.375m
const CX = 26;
const CZ = 22;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"tend_egg_incubator","kind":"station","socket":"sock_incubator_front","at":[0,0.9,0.35],"domain":"craft"}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'indoor_or_barn_floor',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.55, depth: 1.15, height: 1.45 }),
  semanticMaterialCategory: 'timber_and_brass',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_incubator_front',
      role: 'workstation',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.85 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.52 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.95 }), yawRad: Math.PI }),
    }),
  ]),
});

function stampEgg(g, ex, ey, ez, col) {
  for (let dy = -2; dy <= 3; dy += 1) {
    const r = dy === 3 ? 1 : dy === 2 || dy === -2 ? 1.6 : 2.2;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          g.box(ex + dx, ey + dy, ez + dz, ex + dx, ey + dy, ez + dz, col, 'plaster');
        }
      }
    }
  }
}

export function buildWarmStrawEggIncubator(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Per-voxel 1-cell (0.03125m) surface craft shaders (aligned to semantic_material_table.json)
  const oakDark = paint('timber', 0x4f3622); // semantic: timber
  const oakMid = paint('timber', 0x735134); // semantic: timber
  const pineLight = paint('timber', 0x99734d); // semantic: timber
  const strawGold = paint('thatch', 0xd6b054); // semantic: tile
  const strawDeep = paint('thatch', 0xb38a39); // semantic: tile
  const eggCream = paint('plaster', 0xf2ead8); // semantic: plaster
  const eggTan = paint('plaster', 0xd9be98); // semantic: plaster
  const eggBlue = paint('plaster', 0xbcd4d9); // semantic: plaster
  const copperPipe = paint('metal', 0xb86d3b); // semantic: brass
  const brassTrim = paint('metal', 0xd4a846); // semantic: brass
  const ironDark = paint('metal', 0x2b3038); // semantic: forged_metal
  const lampGlow = 0xffc652; // semantic: emissive_rune

  // 1. Four sturdy pegged oak cabinet legs & lower dry-straw storage shelf (Y = 0..16)
  for (const lx of [CX - 16, CX + 12]) {
    for (const lz of [CZ - 12, CZ + 10]) {
      g.box(lx, 0, lz, lx + 3, 32, lz + 3, oakDark, 'timber');
      // Iron floor shoe caps
      g.box(lx, 0, lz, lx + 3, 1, lz + 3, ironDark, 'forged_metal');
    }
  }
  // Lower cross stretchers & slatted hay storage shelf (Y = 7..9)
  g.box(CX - 15, 7, CZ - 11, CX + 14, 9, CZ + 12, oakMid, 'timber');
  // Bundled reserve straw bale resting on lower shelf
  g.box(CX - 11, 10, CZ - 8, CX + 9, 15, CZ + 8, strawDeep, 'thatch');
  g.box(CX - 7, 10, CZ - 9, CX - 6, 15, CZ + 9, oakDark, 'timber');
  g.box(CX + 5, 10, CZ - 9, CX + 6, 15, CZ + 9, oakDark, 'timber');

  // 2. Insulated timber hatching box (Y = 17..32)
  g.box(CX - 16, 17, CZ - 12, CX + 15, 32, CZ + 13, oakMid, 'timber');
  // Hollow interior cavity for nest bed & eggs
  g.clearBox(CX - 13, 20, CZ - 9, CX + 12, 32, CZ + 10);
  // Decorative front recessed frame panels & brass thermometer dial
  g.box(CX - 14, 19, CZ + 13, CX + 13, 30, CZ + 14, pineLight, 'timber');
  g.box(CX - 12, 21, CZ + 14, CX + 11, 28, CZ + 14, oakMid, 'timber');
  g.box(CX - 3, 22, CZ + 14, CX + 2, 27, CZ + 15, brassTrim, 'brass');
  g.box(CX - 2, 23, CZ + 15, CX + 1, 26, CZ + 15, eggCream, 'plaster');
  // Corner iron reinforcement brackets
  for (const bx of [CX - 16, CX + 13]) {
    for (const bz of [CZ - 12, CZ + 11]) {
      g.box(bx, 17, bz, bx + 2, 19, bz + 2, ironDark, 'forged_metal');
      g.box(bx, 30, bz, bx + 2, 32, bz + 2, ironDark, 'forged_metal');
    }
  }

  // 3. Thick golden woven straw nest bed & 9 nestled ranch eggs (Y = 20..28)
  g.box(CX - 13, 20, CZ - 9, CX + 12, 23, CZ + 10, strawGold, 'thatch');
  // Raised nest perimeter rim of braided straw
  g.box(CX - 13, 24, CZ - 9, CX + 12, 26, CZ - 7, strawDeep, 'thatch');
  g.box(CX - 13, 24, CZ + 8, CX + 12, 26, CZ + 10, strawDeep, 'thatch');
  g.box(CX - 13, 24, CZ - 9, CX - 11, 26, CZ + 10, strawDeep, 'thatch');
  g.box(CX + 10, 24, CZ - 9, CX + 12, 26, CZ + 10, strawDeep, 'thatch');
  // 9 eggs nestled in the warm straw bed
  const eggs = [
    [-8, 25, -4, eggCream], [-1, 25, -5, eggTan], [6, 25, -4, eggCream],
    [-7, 25, 2, eggBlue], [0, 25, 1, eggCream], [7, 25, 2, eggTan],
    [-4, 25, 6, eggCream], [3, 25, 6, eggBlue], [-10, 25, 5, eggTan],
  ];
  for (const [ex, ey, ez, col] of eggs) {
    stampEgg(g, CX + ex, ey, CZ + ez, col);
  }

  // 4. Propped-open hinged wooden lid tilted upward toward front (+Z) so eggs are visible (Y = 33..45)
  for (let i = 0; i <= 24; i += 1) {
    const z = CZ - 12 + i;
    const y = 33 + Math.round(i * 0.45);
    g.box(CX - 16, y, z, CX + 15, y + 1, z, i % 4 === 0 ? oakDark : pineLight, 'timber');
  }
  // Twin brass hinge knuckles at rear (-Z) & brass prop stays on left/right sides
  for (const hx of [CX - 10, CX + 8]) {
    g.box(hx, 32, CZ - 13, hx + 2, 34, CZ - 11, brassTrim, 'brass');
  }
  for (const sx of [CX - 15, CX + 14]) {
    g.box(sx, 33, CZ + 8, sx, 42, CZ + 9, brassTrim, 'brass');
  }

  // 5. Side-mounted copper oil-lamp heater box & warming flue pipe (+X side)
  const hx = CX + 16;
  g.box(hx, 14, CZ - 5, hx + 8, 28, CZ + 5, copperPipe, 'brass');
  g.box(hx + 1, 13, CZ - 4, hx + 7, 14, CZ + 4, ironDark, 'forged_metal');
  g.box(hx + 1, 29, CZ - 4, hx + 7, 30, CZ + 4, brassTrim, 'brass');
  // Glowing warm oil-lamp inspection window on front & right of heater box
  g.box(hx + 2, 18, CZ + 5, hx + 6, 24, CZ + 5, lampGlow, 'emissive_rune');
  g.box(hx + 8, 18, CZ - 2, hx + 8, 24, CZ + 2, lampGlow, 'emissive_rune');
  // Vertical copper flue chimney with brass heat-cap rising above heater (Y = 30..47)
  g.box(hx + 3, 30, CZ - 1, hx + 5, 45, CZ + 1, copperPipe, 'brass');
  g.box(hx + 2, 46, CZ - 2, hx + 6, 47, CZ + 2, brassTrim, 'brass');
  // Horizontal copper heat-transfer manifold entering back of hatching box
  g.box(CX - 12, 21, CZ - 14, hx + 3, 23, CZ - 12, copperPipe, 'brass');
  g.box(hx + 2, 21, CZ - 14, hx + 4, 23, CZ - 5, copperPipe, 'brass');

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.72,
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

export const build = buildWarmStrawEggIncubator;
export default buildWarmStrawEggIncubator;
