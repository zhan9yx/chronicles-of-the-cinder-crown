/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p6b_c11_trp_arc_sense_copper_floor.js
 * Pack: pack_c11_deepwell_traps_puzzles_and_camps
 * Standalone hard-surface micro-voxel trap prop:
 * `c11_trp_arc_sense_copper_floor` (雷弧感应铜板 / Arc Sensing Copper Floor Grid).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: grounded dark basalt insulated sub-base and corner capacitor plinths
 *  - tile: pale mica insulator floor bricks and stacked ceramic pylon insulator discs
 *  - brass: interleaved hammered red-copper conductive floor rails, spark-gap horns, knife-switch breaker
 *  - forged_metal: iron conduit frame, grounding lugs, corner clamp rings
 *  - emissive_rune: four corner charged cyan-blue capacitor crystals and central arc-sensor ring
 *  - emissive_glow: high-voltage cyan-white discharge cores at pylon crowns and center node
 */

import { grid, paint, lathe, strand, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_arc_sense_copper_floor';

const VS = 0.012; // 1.2cm micro-voxel -> ~1.15m W x 0.65m H x 1.15m D
const GRID_W = 104;
const GRID_H = 58;
const GRID_D = 104;
const CX = 52;
const CZ = 52;

export const spec = Object.freeze({
  id: entryId,
  name: '雷弧感应铜板',
  nameEn: 'Arc Sensing Copper Floor Grid',
  lore: '交错镶嵌紫铜导轨与绝缘云母砖的方格地面，四角立柱嵌蓄电青晶，靴底跨接双轨即激发刺目跳跃电弧。',
  category: 'prop',
  subCategory: 'deepwell_physical_trap',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'tile',
    'brass',
    'forged_metal',
    'emissive_rune',
  ]),
  tags: Object.freeze(['deepwell_trap', 'lightning_arc', 'copper_grid', 'mica_insulator']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'deepwell_physical_trap',
  functionalSlotType: 'deepwell_arc_floor_trap',
  socketRole: 'pull_copper_breaker',
  actionId: 'disarm_arc_sense_copper_floor',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_arc_floor_breaker',
      role: 'pull_copper_breaker',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.22, z: 0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.80 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'disarm_arc_sense_copper_floor',
      kind: 'control',
      socket: 'sock_arc_floor_breaker',
      at: Object.freeze([0, 0.22, 0.56]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'arc_floor_sensor_clue',
      kind: 'clue',
      socket: 'sock_arc_floor_breaker',
      at: Object.freeze([0, 0.24, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  // 1-voxel fine paint() surface shaders
  const basaltDeep = paint('ashlar', 0x222630);
  const basaltMid = paint('ashlar', 0x353b4a);
  const micaPale = paint('tile', 0xc9cfc8);
  const micaWarm = paint('tile', 0xaeb5ae);
  const ceramicDark = paint('tile', 0x5c6873);
  const ironDark = paint('metal', 0x252a33);
  const ironMid = paint('metal', 0x3f4756);
  const copperDeep = paint('metal', 0x8f4726);
  const copperBright = paint('metal', 0xc96b38);
  const brassGold = paint('metal', 0xdca74c);

  // =========================================================================
  // 1. GROUNDED BASALT INSULATED SUB-BASE & SIDE CONDUIT CHANNELS (y = 0..12)
  // =========================================================================
  g.box(4, 0, 4, 99, 6, 99, basaltDeep, 'ashlar');
  g.box(6, 7, 6, 97, 11, 97, basaltMid, 'ashlar');
  // Recessed outer grounding frame & braided copper conduit channels
  g.box(5, 7, 5, 98, 9, 98, ironDark, 'forged_metal');
  for (const [x0, z0, x1, z1] of [
    [34, 4, 69, 9],
    [34, 94, 69, 99],
    [4, 34, 9, 69],
    [94, 34, 99, 69],
  ]) {
    g.clearBox(x0, 7, z0, x1, 12, z1);
    g.box(x0, 6, z0, x1, 7, z1, ironMid, 'forged_metal');
  }
  // Exposed twin red-copper busbars inside the North/South/West/East conduits
  strand(g, [[37, 8, 6], [66, 8, 6]], copperBright, 1.2, 'brass');
  strand(g, [[37, 8, 97], [66, 8, 97]], copperBright, 1.2, 'brass');
  strand(g, [[6, 8, 37], [6, 8, 66]], copperBright, 1.2, 'brass');
  strand(g, [[97, 8, 37], [97, 8, 66]], copperBright, 1.2, 'brass');

  // =========================================================================
  // 2. INTERLEAVED RED-COPPER CONDUCTIVE RAILS & MICA INSULATOR GRID (y = 12..19)
  // =========================================================================
  // Recessed dark iron grid bed
  g.box(10, 11, 10, 93, 14, 93, ironDark, 'forged_metal');

  // 4x4 beveled mica insulator tiles nestled between conductive copper bus-rails
  const tileStarts = [14, 34, 54, 74];
  for (let gx = 0; gx < 4; gx += 1) {
    for (let gz = 0; gz < 4; gz += 1) {
      const tx0 = tileStarts[gx];
      const tz0 = tileStarts[gz];
      const micaFn = ((gx + gz) & 1) === 0 ? micaPale : micaWarm;
      g.box(tx0, 14, tz0, tx0 + 15, 16, tz0 + 15, ceramicDark, 'tile');
      g.box(tx0 + 1, 17, tz0 + 1, tx0 + 14, 18, tz0 + 14, micaFn, 'tile');
    }
  }

  // Raised red-copper conductive rails (5 X-rails + 5 Z-rails) framing every mica tile
  for (const r of [11, 31, 51, 71, 91]) {
    g.box(10, 15, r, 93, 18, r + 2, copperDeep, 'brass');
    g.box(10, 19, r + 1, 93, 19, r + 1, copperBright, 'brass');
    g.box(r, 15, 10, r + 2, 18, 93, copperDeep, 'brass');
    g.box(r + 1, 19, 10, r + 1, 19, 93, copperBright, 'brass');
  }
  // Brass hex terminal bolts at rail intersections
  for (const rx of [32, 52, 72]) {
    for (const rz of [32, 52, 72]) {
      g.box(rx - 1, 19, rz - 1, rx + 1, 20, rz + 1, brassGold, 'brass');
    }
  }

  // Central bronze arc-sensor ring & glowing cyan discharge core
  lathe(g, CX, CZ, [[18, 11], [20, 9], [22, 7]], copperDeep, 'brass');
  g.box(CX - 5, 19, CZ - 5, CX + 5, 22, CZ + 5, ironMid, 'forged_metal');
  g.box(CX - 3, 20, CZ - 3, CX + 3, 23, CZ + 3, 0x22d3ee, 'emissive_rune');
  g.box(CX - 1, 22, CZ - 1, CX + 1, 25, CZ + 1, 0xcffafe, 'emissive_rune');

  // =========================================================================
  // 3. FOUR CORNER CAPACITOR PYLONS WITH CHARGED CYAN CRYSTALS (y = 11..54)
  // =========================================================================
  for (const [px, pz] of [[14, 14], [89, 14], [14, 89], [89, 89]]) {
    // Stepped basalt & forged-iron pedestal base
    g.box(px - 7, 10, pz - 7, px + 7, 17, pz + 7, basaltDeep, 'ashlar');
    g.box(px - 6, 18, pz - 6, px + 6, 21, pz + 6, ironMid, 'forged_metal');
    g.box(px - 5, 22, pz - 5, px + 5, 24, pz + 5, copperDeep, 'brass');
    // Stacked ribbed ceramic/mica insulator discs
    lathe(
      g,
      px,
      pz,
      [[25, 6], [27, 4], [29, 6], [31, 4], [33, 6], [35, 4]],
      micaPale,
      'tile',
    );
    // Copper collector collar & 4 vertical brass containment prongs
    g.box(px - 5, 36, pz - 5, px + 5, 38, pz + 5, copperBright, 'brass');
    for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
      g.box(px + ox - 1, 38, pz + oz - 1, px + ox + 1, 49, pz + oz + 1, brassGold, 'brass');
    }
    // Charged cyan-blue capacitor crystal (>= 4x9x4 emissive_rune core)
    g.box(px - 2, 39, pz - 2, px + 2, 48, pz + 2, 0x06b6d4, 'emissive_rune');
    g.box(px - 1, 41, pz - 1, px + 1, 47, pz + 1, 0xa5f3fc, 'emissive_rune');
    // Upper copper discharge dome & inward-pointing spark-gap horn
    g.box(px - 4, 49, pz - 4, px + 4, 51, pz + 4, copperDeep, 'brass');
    g.box(px - 2, 52, pz - 2, px + 2, 54, pz + 2, brassGold, 'brass');
    const dirX = px < CX ? 1 : -1;
    const dirZ = pz < CZ ? 1 : -1;
    strand(
      g,
      [
        [px + dirX * 3, 50, pz + dirZ * 3],
        [px + dirX * 7, 52, pz + dirZ * 7],
        [px + dirX * 10, 50, pz + dirZ * 10],
      ],
      brassGold,
      1.2,
      'brass',
    );
  }

  // =========================================================================
  // 4. SOUTH (+Z) BRASS KNIFE-SWITCH DISARM BREAKER BOX
  // =========================================================================
  g.box(CX - 8, 6, 94, CX + 8, 17, 100, ironDark, 'forged_metal');
  g.box(CX - 6, 8, 99, CX + 6, 15, 101, copperDeep, 'brass');
  g.box(CX - 2, 11, 100, CX + 2, 18, 102, brassGold, 'brass');
  for (let i = 0; i < 2; i++) {
    strand(g, [[20 + i, 7 + i, 99 + i], [84 - i, 7 + i, 99 + i], [84 - i, 8 - i, 99 + i], [20 + i, 8 - i, 99 + i], [20 + i, 7 + i, 99 + i]], copperBright, 0, 'brass');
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
