/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/p6a_c4_it_faction_frostspine_beacon_patrol.js
 * Phase 6 (Wave P6A12) Pure-Deterministic Hard-Voxel Prop Module:
 * `c4_it_faction_frostspine_beacon_patrol` (霜脊烽燧巡逻哨架与火盆柱 / Frostspine Beacon Patrol Post).
 * Pack: `pack_c4_culture_ironthorn_frostpass_garrison`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * zero static fake water voxels (solid dry frost-dusted granite & glowing signal brazier),
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations
 * aligned to `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_it_faction_frostspine_beacon_patrol';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c4_culture_ironthorn_frostpass_garrison',
  name: '霜脊烽燧巡逻哨架',
  nameEn: 'Frostspine Beacon Patrol Post',
  lore: '铁棘霜关驻军的雪原巡逻烽燧火盆柱，覆霜玄武石垒座承托铁刺包箍黑松哨柱，柱身悬铁棘鸢盾与巡逻铜号，侧架两柄长戟，柱顶锻铁棘篮燃起炽烈信号炭火。',
  category: 'prop',
  functionalSlotType: 'garrison_beacon_post',
  interactionPurpose: 'kindle_frostspine_patrol_beacon',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['culture', 'ironthorn', 'frostpass', 'beacon', 'patrol', 'brazier', 'prop', 'c4', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 56;  // 1.75m width
const GRID_H = 78;  // 2.4375m height
const GRID_D = 56;  // 1.75m depth
const CX = 28;
const CZ = 28;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"interact_beacon_brazier","kind":"control","socket":"sock_beacon_front","at":[0,1.92,0]}),
    Object.freeze({"id":"inspect_patrol_rack","kind":"clue","socket":"sock_beacon_front","at":[0.48,0.85,0.12]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.56, depth: 1.56, height: 2.38 }),
  semanticMaterialCategory: 'stone_and_forged_metal',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_beacon_front',
      role: 'interact',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
    }),
  ]),
});

function drawLineVoxel(g, x0, y0, z0, x1, y1, z1, r, col, mat) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.8));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    if (r <= 0) {
      g.box(x, y, z, x, y, z, col, mat);
    } else {
      g.box(x - r, y - r, z - r, x + r, y + r, z + r, col, mat);
    }
  }
}

export function buildFrostspineBeaconPatrol(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // 1-voxel fine procedural materials (semantic_material_table.json)
  const graniteDark = paint('ashlar', 0x3b4048); // semantic: stone
  const graniteMid = paint('ashlar', 0x59606b); // semantic: ashlar
  const frostRime = paint('plaster', 0xd6dfe8); // semantic: snow
  const pineCharred = paint('timber', 0x3d2e24); // semantic: timber
  const poleAsh = paint('timber', 0x6e5138); // semantic: timber
  const ironThorn = paint('metal', 0x22262e); // semantic: forged_metal
  const steelBlade = paint('metal', 0x9aa6b5); // semantic: forged_metal
  const brassHorn = paint('metal', 0xc7983e); // semantic: brass
  const bannerSlate = paint('silk', 0x2f4359); // semantic: fabric
  const coalGlow = 0xff7b29; // semantic: emissive_rune
  const flameBright = 0xffcf5e; // semantic: emissive_rune

  // 1. Stepped frost-dusted dark-granite garrison cairn plinth grounded flush at Y = 0..14
  g.box(CX - 18, 0, CZ - 18, CX + 18, 5, CZ + 18, graniteDark, 'stone');
  g.box(CX - 14, 5, CZ - 14, CX + 14, 11, CZ + 14, graniteMid, 'ashlar');
  g.box(CX - 11, 11, CZ - 11, CX + 11, 14, CZ + 11, graniteDark, 'stone');
  // Crisp dry snow-rime cap patches on stepped stone ledges
  g.box(CX - 18, 5, CZ - 18, CX - 14, 6, CZ + 18, frostRime, 'snow');
  g.box(CX + 14, 5, CZ - 18, CX + 18, 6, CZ + 18, frostRime, 'snow');
  g.box(CX - 14, 11, CZ - 14, CX + 14, 12, CZ - 11, frostRime, 'snow');
  g.box(CX - 14, 11, CZ + 11, CX + 14, 12, CZ + 14, frostRime, 'snow');

  // 2. Heavy iron-banded blackened-pine garrison watch pillar (Y = 14..55)
  g.box(CX - 5, 14, CZ - 5, CX + 5, 55, CZ + 5, pineCharred, 'timber');
  // Diagonal timber buttress struts anchored into granite cairn
  drawLineVoxel(g, CX - 11, 12, CZ, CX - 5, 24, CZ, 1, pineCharred, 'timber');
  drawLineVoxel(g, CX + 11, 12, CZ, CX + 5, 24, CZ, 1, pineCharred, 'timber');
  drawLineVoxel(g, CX, 12, CZ - 11, CX, 24, CZ - 5, 1, pineCharred, 'timber');
  drawLineVoxel(g, CX, 12, CZ + 11, CX, 24, CZ + 5, 1, pineCharred, 'timber');

  // Ironthorn spiked iron compression collars at Y = 22, 36, 50
  for (const cy of [22, 36, 50]) {
    g.box(CX - 6, cy, CZ - 6, CX + 6, cy + 2, CZ + 6, ironThorn, 'forged_metal');
    for (const [sx, sz] of [[-8, 0], [8, 0], [0, -8], [0, 8]]) {
      g.box(CX + sx - 1, cy + 1, CZ + sz - 1, CX + sx + 1, cy + 2, CZ + sz + 1, steelBlade, 'forged_metal');
    }
  }

  // 3. Ironthorn garrison kite-shield & brass signal horn mounted on front (+Z) pillar face
  const shZ = CZ + 6;
  for (let y = 26; y <= 46; y += 1) {
    const t = (y - 26) / 20;
    const hw = t < 0.55 ? Math.round(1 + (t / 0.55) * 6) : 7;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const isEdge = Math.abs(dx) >= hw - 1 || y === 26 || y === 46;
      const isCross = Math.abs(dx) <= 1 || (y >= 37 && y <= 39);
      const col = isEdge ? ironThorn : (isCross ? steelBlade : bannerSlate);
      const mat = col === bannerSlate ? 'fabric' : 'forged_metal';
      g.box(CX + dx, y, shZ, CX + dx, y, shZ + 1, col, mat);
    }
  }
  // Curved brass patrol signal horn hanging on -X side peg
  g.box(CX - 8, 37, CZ, CX - 6, 38, CZ + 1, ironThorn, 'forged_metal');
  drawLineVoxel(g, CX - 8, 36, CZ, CX - 11, 29, CZ + 2, 1, brassHorn, 'brass');
  g.box(CX - 13, 27, CZ + 1, CX - 10, 30, CZ + 4, brassHorn, 'brass');

  // 4. Right side (+X) garrison weapon rack with two standing steel halberds grounded in stone base
  g.box(CX + 6, 31, CZ - 6, CX + 13, 33, CZ + 6, ironThorn, 'forged_metal');
  for (const hz of [CZ - 4, CZ + 4]) {
    g.box(CX + 11, 5, hz, CX + 12, 54, hz + 1, poleAsh, 'timber');
    // Steel halberd axe blade & top pike spike
    g.box(CX + 11, 54, hz, CX + 12, 60, hz + 1, steelBlade, 'forged_metal');
    g.box(CX + 13, 47, hz, CX + 17, 53, hz + 1, steelBlade, 'forged_metal');
    g.box(CX + 9, 49, hz, CX + 10, 51, hz + 1, ironThorn, 'forged_metal');
  }

  // 5. Crowned forged-iron basket beacon brazier & roaring amber signal coals (Y = 54..75)
  g.box(CX - 8, 54, CZ - 8, CX + 8, 57, CZ + 8, ironThorn, 'forged_metal');
  // Flared forged-iron brazier cage bars (Y = 57..65)
  for (let y = 57; y <= 65; y += 1) {
    const r = 7 + Math.floor((y - 57) * 0.45);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const onRim = Math.abs(dx) === r || Math.abs(dz) === r;
        const isRing = y === 58 || y === 64;
        const isBar = (Math.abs(dx) % 4 === 0 && Math.abs(dz) === r) || (Math.abs(dz) % 4 === 0 && Math.abs(dx) === r);
        if (onRim && (isRing || isBar)) {
          g.box(CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, ironThorn, 'forged_metal');
        }
      }
    }
  }
  // Glowing signal fire coals & leaping flame core inside brazier basket
  g.box(CX - 6, 58, CZ - 6, CX + 6, 63, CZ + 6, coalGlow, 'emissive_rune');
  g.box(CX - 4, 63, CZ - 4, CX + 4, 67, CZ + 4, flameBright, 'emissive_rune');
  g.box(CX - 2, 67, CZ - 2, CX + 2, 70, CZ + 2, coalGlow, 'emissive_rune');

  // Four corner ironthorn storm-hood posts & peaked iron cap above brazier (Y = 64..76)
  for (const dx of [-9, 9]) {
    for (const dz of [-9, 9]) {
      g.box(CX + dx, 64, CZ + dz, CX + dx, 71, CZ + dz, ironThorn, 'forged_metal');
    }
  }
  g.box(CX - 10, 71, CZ - 10, CX + 10, 72, CZ + 10, ironThorn, 'forged_metal');
  g.box(CX - 7, 73, CZ - 7, CX + 7, 74, CZ + 7, ironThorn, 'forged_metal');
  g.box(CX - 3, 75, CZ - 3, CX + 3, 76, CZ + 3, steelBlade, 'forged_metal');

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.32,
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

export const build = buildFrostspineBeaconPatrol;
export default buildFrostspineBeaconPatrol;
