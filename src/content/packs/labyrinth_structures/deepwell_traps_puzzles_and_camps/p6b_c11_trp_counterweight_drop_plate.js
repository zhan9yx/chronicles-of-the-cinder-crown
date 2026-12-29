/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p6b_c11_trp_counterweight_drop_plate.js
 * Pack: pack_c11_deepwell_traps_puzzles_and_camps
 * Standalone hard-surface micro-voxel trap prop:
 * `c11_trp_counterweight_drop_plate` (配重陷落踏板 / Counterweight Drop Pressure Plate).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: grounded dark basalt pit foundation, chamfered bluestone collar, beveled suspended drop plate
 *  - plaster: tell-tale chalk & crushed limestone dust along the half-finger settlement gap
 *  - brass: four under-plate leaf-spring reeds, corner latch pawls, overhead pulley wheel, weight gauge bands
 *  - forged_metal: iron pit guide rails, rocker lever beam, side counterweight gantry, heavy iron drop weight
 *  - timber: oak maintenance wedge block and winch crank grip
 *  - emissive_glow: recessed central amber hazard rune and gantry warning indicator lamp
 */

import { grid, paint, lathe, strand, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_counterweight_drop_plate';

const VS = 0.012; // 1.2cm micro-voxel -> ~1.15m W x 0.68m H x 1.08m D
const GRID_W = 104;
const GRID_H = 60;
const GRID_D = 98;
const PLATE_CX = 40;
const PLATE_CZ = 49;

export const spec = Object.freeze({
  id: entryId,
  name: '配重陷落踏板',
  nameEn: 'Counterweight Drop Pressure Plate',
  lore: '青石踏板四周留出半指沉降暗缝，底部黄铜簧片直连生铁配重块，踩踏超重即刻扯脱卡榫令石板下坠。',
  category: 'prop',
  subCategory: 'deepwell_physical_trap',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'plaster',
    'brass',
    'forged_metal',
    'timber',
    'emissive_rune',
  ]),
  tags: Object.freeze(['deepwell_trap', 'pressure_plate', 'counterweight', 'pitfall_trigger']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'deepwell_physical_trap',
  functionalSlotType: 'deepwell_counterweight_trap',
  socketRole: 'jam_counterweight_pawl',
  actionId: 'disarm_counterweight_drop_plate',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_counterweight_gantry_latch',
      role: 'jam_counterweight_pawl',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0.34, z: 0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0, z: 0.64 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'disarm_counterweight_drop_plate',
      kind: 'control',
      socket: 'sock_counterweight_gantry_latch',
      at: Object.freeze([0.42, 0.34, 0.24]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'counterweight_drop_clue',
      kind: 'clue',
      socket: 'sock_counterweight_gantry_latch',
      at: Object.freeze([-0.14, 0.32, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const isLod1 = (effectiveCtx.lodLevel ?? effectiveCtx.lod ?? 0) >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  // 1-voxel fine paint() surface shaders
  const basaltDeep = paint('ashlar', 0x242831);
  const bluestoneDark = paint('ashlar', 0x3b4352);
  const bluestoneMid = paint('ashlar', 0x586375);
  const bluestonePale = paint('ashlar', 0x7b8799);
  const limestoneDust = paint('plaster', 0xb6afa2);
  const limestoneLight = paint('plaster', 0xcfc8bc);
  const ironDeep = paint('metal', 0x22262e);
  const ironCast = paint('metal', 0x393f4a);
  const bronzeDark = paint('metal', 0x7e5a28);
  const brassMid = paint('metal', 0xbd8d3c);
  const brassBright = paint('metal', 0xe6bc62);
  const oakWood = paint('timber', 0x6f4a2d);

  // =========================================================================
  // 1. GROUNDED BASALT FOUNDATION & BLUESTONE DROP-PIT COLLAR (y = 0..22)
  // =========================================================================
  // Continuous solid foundation plinth spanning both drop-pit and counterweight gantry
  g.box(4, 0, 6, 98, 6, 91, basaltDeep, 'ashlar');
  // Bluestone outer drop-pit masonry collar (West/Main section: x = 6..73, z = 10..87)
  g.box(6, 7, 10, 73, 21, 87, bluestoneMid, 'ashlar');
  g.box(5, 7, 9, 74, 9, 88, bluestoneDark, 'ashlar');

  // Carve deep rectangular drop-pit cavity (x = 14..66, y = 7..22, z = 18..79)
  g.clearBox(14, 7, 18, 66, 22, 79);
  // Carve East linkage tunnel connecting pit rocker bar to counterweight gantry (x = 65..78, y = 8..16, z = 42..56)
  g.clearBox(65, 8, 42, 78, 16, 56);
  // Carve South inspection slot to clearly reveal brass leaf-spring reeds & latch pawls
  g.clearBox(31, 9, 78, 49, 22, 88);

  // Forged-iron pit liner floor and vertical drop guide rails
  g.box(14, 6, 18, 66, 7, 79, ironDeep, 'forged_metal');
  for (const [rx, rz] of [[15, 19], [65, 19], [15, 78], [65, 78]]) {
    g.box(rx - 1, 7, rz - 1, rx + 1, 22, rz + 1, ironCast, 'forged_metal');
    // Brass corner latch pawl (卡榫) protruding inward to support the drop slab
    const dx = rx < PLATE_CX ? 2 : -2;
    const dz = rz < PLATE_CZ ? 2 : -2;
    g.box(Math.min(rx, rx + dx), 16, Math.min(rz, rz + dz), Math.max(rx, rx + dx), 19, Math.max(rz, rz + dz), brassBright, 'brass');
  }

  // =========================================================================
  // 2. UNDER-PLATE BRASS LEAF-SPRING REEDS & IRON ROCKER LEVER BEAM
  // =========================================================================
  // Central fulcrum pedestal & forged-iron rocker lever running East (+X) to counterweight
  g.box(PLATE_CX - 3, 7, PLATE_CZ - 5, PLATE_CX + 3, 13, PLATE_CZ + 5, ironDeep, 'forged_metal');
  g.box(22, 12, PLATE_CZ - 2, 85, 14, PLATE_CZ + 2, ironCast, 'forged_metal');
  // Four arched brass leaf-spring reeds (黄铜簧片) bracing the drop slab
  for (const [bx, bz] of [[24, 28], [56, 28], [24, 70], [56, 70]]) {
    g.box(bx - 2, 7, bz - 2, bx + 2, 12, bz + 2, bronzeDark, 'brass');
    strand(g, [[bx, 11, bz], [Math.round((bx + PLATE_CX) * 0.5), 16, Math.round((bz + PLATE_CZ) * 0.5)], [bx, 18, bz]], brassBright, 1.3, 'brass');
  }
  // South inspection slot brass tension gauge & oak disarm wedge resting on collar
  g.box(PLATE_CX - 6, 9, 80, PLATE_CX + 6, 12, 85, bronzeDark, 'brass');
  g.box(PLATE_CX - 3, 12, 81, PLATE_CX + 3, 14, 86, brassBright, 'brass');
  g.box(21, 22, 81, 28, 25, 86, oakWood, 'timber');

  // =========================================================================
  // 3. SUSPENDED BLUESTONE DROP PLATE WITH HALF-FINGER SETTLEMENT GAP
  // =========================================================================
  // Main suspended slab (x = 17..63, z = 21..76 -> crisp 3-voxel settlement gap around perimeter)
  g.box(17, 18, 21, 63, 24, 76, bluestoneMid, 'ashlar');
  // Upper beveled pale bluestone tread surface (y = 25..27)
  g.box(19, 25, 23, 61, 27, 74, bluestonePale, 'ashlar');
  // Recessed concentric bronze-inlaid warning border
  for (let i = 0; i < 2; i++) {
    strand(g, [[PLATE_CX - 14 + i, 26 + i, PLATE_CZ - 16 + i], [PLATE_CX + 14 - i, 26 + i, PLATE_CZ - 16 + i], [PLATE_CX + 14 - i, 27 - i, PLATE_CZ - 16 + i], [PLATE_CX - 14 + i, 27 - i, PLATE_CZ - 16 + i], [PLATE_CX - 14 + i, 26 + i, PLATE_CZ - 16 + i]], bronzeDark, 0, 'brass');
  }
  // Four countersunk brass corner pins on top tread
  for (const [px, pz] of [[23, 27], [57, 27], [23, 70], [57, 70]]) {
    g.box(px - 1, 27, pz - 1, px + 1, 28, pz + 1, brassBright, 'brass');
  }
  // Central recessed amber hazard rune core (emissive_rune >= 4x3x4)
  g.box(PLATE_CX - 4, 26, PLATE_CZ - 4, PLATE_CX + 4, 28, PLATE_CZ + 4, bronzeDark, 'brass');
  g.box(PLATE_CX - 2, 27, PLATE_CZ - 2, PLATE_CX + 2, 29, PLATE_CZ + 2, 0xf59e0b, 'emissive_rune');
  g.box(PLATE_CX - 1, 28, PLATE_CZ - 1, PLATE_CX + 1, 30, PLATE_CZ + 1, 0xfef08a, 'emissive_rune');

  // =========================================================================
  // 4. EAST (+X) CAST-IRON COUNTERWEIGHT GANTRY, PULLEY & HANGING WEIGHT BLOCK
  // =========================================================================
  // Grounded stone counterweight plinth deck (x = 74..96, y = 7..11, z = 26..72)
  g.box(74, 7, 26, 96, 11, 72, bluestoneDark, 'ashlar');
  // Twin heavy forged-iron A-frame gantry pillars (North z = 31, South z = 67)
  for (const pz of [31, 67]) {
    g.box(77, 11, pz - 3, 93, 15, pz + 3, ironDeep, 'forged_metal');
    g.box(80, 16, pz - 2, 90, 48, pz + 2, ironCast, 'forged_metal');
    // Brass reinforcement collars on gantry pillars
    for (const cy of [24, 38, 46]) {
      g.box(79, cy, pz - 3, 91, cy + 2, pz + 3, brassMid, 'brass');
    }
  }
  // Overhead forged-iron gantry crossbeam & arched bronze pulley yoke (y = 48..54)
  g.box(80, 48, 29, 90, 52, 69, ironDeep, 'forged_metal');
  g.box(81, 52, 34, 89, 54, 64, bronzeDark, 'brass');
  // Turned overhead brass pulley sheave mounted cleanly under the crossbeam
  lathe(g, 85, PLATE_CZ, [[44, 5], [46, 7], [48, 5]], brassBright, 'brass');
  // Forged-iron suspension chain dropping from overhead pulley to cast-iron counterweight block
  g.box(84, 34, PLATE_CZ - 1, 86, 46, PLATE_CZ + 1, ironCast, 'forged_metal');

  // Heavy Cast-Iron Counterweight Block (生铁配重块, x = 79..91, y = 14..34, z = 42..56)
  g.box(79, 14, 42, 91, 34, 56, ironDeep, 'forged_metal');
  g.box(80, 15, 41, 90, 33, 57, ironCast, 'forged_metal');
  // Calibrated brass weight bands & top lifting eye shackle on counterweight
  g.box(78, 18, 41, 92, 20, 57, brassMid, 'brass');
  g.box(78, 28, 41, 92, 30, 57, brassBright, 'brass');
  g.box(83, 34, PLATE_CZ - 2, 87, 37, PLATE_CZ + 2, brassBright, 'brass');
  // Side wooden disarm crank handle on South gantry pillar
  g.box(84, 30, 69, 86, 32, 74, ironCast, 'forged_metal');
  g.box(83, 29, 74, 87, 33, 77, oakWood, 'timber');
  // Gantry top amber hazard indicator lantern (>= 3x3x3 emissive_rune)
  g.box(83, 54, PLATE_CZ - 2, 87, 55, PLATE_CZ + 2, bronzeDark, 'brass');
  g.box(84, 55, PLATE_CZ - 1, 86, 57, PLATE_CZ + 1, 0xfbbf24, 'emissive_rune');
  g.box(83, 58, PLATE_CZ - 2, 87, 58, PLATE_CZ + 2, ironCast, 'forged_metal');

  // =========================================================================
  // 5. TELL-TALE CRUSHED LIMESTONE DUST ALONG SETTLEMENT GAP CORNERS
  // =========================================================================
  for (const [dx0, dz0, dx1, dz1] of [
    [8, 12, 26, 17],
    [54, 80, 71, 85],
    [8, 66, 13, 85],
    [67, 12, 72, 32],
  ]) {
    for (let z = dz0; z <= dz1; z += 1) {
      for (let x = dx0; x <= dx1; x += 1) {
        const h = hash2D(x, z, 31);
        if (h > (isLod1 ? 0.48 : 0.28)) {
          const fn = h > 0.72 ? limestoneLight : limestoneDust;
          g.set(x, 22, z, fn(x, 22, z), 'plaster');
          if (h > 0.85) g.set(x, 23, z, limestoneLight(x, 23, z), 'plaster');
        }
      }
    }
  }

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(targetId, g, effectiveCtx, {
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });
  handle.spec = spec;
  handle.propMeta = propMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;
  return handle;
}

export const buildVisual = build;
export default build;
