/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p6b_c11_trp_alcove_spike_wall.js
 * Pack: pack_c11_deepwell_traps_puzzles_and_camps
 * Standalone hard-surface micro-voxel trap prop:
 * `c11_trp_alcove_spike_wall` (壁龛弹出刺墙 / Alcove Pop-Out Iron Spike Wall).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: grounded bluestone plinth, recessed dark-gray dungeon wall alcove, stepped cornice
 *  - forged_metal / iron: alcove jambs, heavy spike carriage plate, ratchet pawls, tempered steel spikes
 *  - brass: horizontal bronze slide tracks, octagonal spring drum, spike collars, tripwire bollards, copper tripwire
 *  - emissive_glow: subtle amber tension-lock indicator lamp on the ratchet housing
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_alcove_spike_wall';

const VS = 0.012; // 1.2cm micro-voxel -> ~1.18m x 1.25m x 0.98m corridor ambush spike wall
const GRID_W = 104;
const GRID_H = 106;
const GRID_D = 90;

export const spec = Object.freeze({
  id: entryId,
  name: '壁龛弹出刺墙',
  nameEn: 'Alcove Pop-Out Iron Spike Wall',
  category: 'prop',
  subCategory: 'deepwell_physical_trap',
  polityId: 'marches_ironthorn',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'forged_metal',
    'brass',
    'iron',
    'emissive_glow',
  ]),
  tags: Object.freeze(['deepwell_trap', 'spike_wall', 'tripwire_ratchet', 'corridor_ambush']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'deepwell_physical_trap',
  functionalSlotType: 'deepwell_spike_wall',
  socketRole: 'jam_ratchet_drum',
  actionId: 'disarm_alcove_spike_wall',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_ratchet_drum',
      role: 'jam_ratchet_drum',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 0.24 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0.28, z: 0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.80, y: 0, z: 0.28 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'disarm_ratchet_drum',
      kind: 'control',
      socket: 'sock_ratchet_drum',
      at: Object.freeze([0.48, 0.28, 0.14]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tripwire_clue',
      kind: 'clue',
      socket: 'sock_ratchet_drum',
      at: Object.freeze([0, 0.16, 0.40]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function fillOctagonColumn(g, cx, cz, y0, y1, radius, colorFn, mat) {
  const r = Math.ceil(radius);
  const cut = radius * 1.4142;
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) <= radius && Math.abs(dz) <= radius && Math.abs(dx) + Math.abs(dz) <= cut) {
          const x = cx + dx;
          const z = cz + dz;
          g.set(x, y, z, colorFn(x, y, z), mat);
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const isLod1 = (effectiveCtx.lodLevel ?? effectiveCtx.lod ?? 0) >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  // 1-voxel fine paint() surface shaders
  const basaltCurb = paint('ashlar', 0x262a33);
  const bluestoneTile = paint('ashlar', 0x3b4250);
  const bluestoneAshlar = paint('ashlar', 0x525a6b);
  const corniceStone = paint('ashlar', 0x6b7487);
  const alcoveShadow = paint('ashlar', 0x1e2129);
  const darkIron = paint('metal', 0x242830);
  const forgedSteel = paint('metal', 0x5c6678);
  const brightBlade = paint('metal', 0xcfd9e6);
  const agedBrass = paint('metal', 0x997030);
  const brightBrass = paint('metal', 0xd6a64b);
  const forgedCopper = paint('metal', 0xb86434);

  // =========================================================================
  // 1. GROUNDED BLUESTONE PLINTH & RECESSED DUNGEON WALL ALCOVE (y = 0..103)
  // =========================================================================
  // Solid grounded floor plinth flush at y = 0..7
  g.box(4, 0, 4, 99, 2, 85, basaltCurb, 'ashlar');
  g.box(4, 3, 4, 99, 7, 85, bluestoneTile, 'ashlar');
  // Main dungeon wall block (x = 6..97, y = 8..99, z = 6..44)
  g.box(6, 8, 6, 97, 99, 44, bluestoneAshlar, 'ashlar');
  // Overhanging stepped stone cornice crown (y = 96..103)
  g.box(4, 96, 4, 99, 100, 46, bluestoneTile, 'ashlar');
  g.box(6, 101, 6, 97, 103, 45, corniceStone, 'ashlar');
  // Carve deep recessed alcove cavity (x = 16..87, y = 13..90, z = 16..45)
  g.clearBox(16, 13, 16, 87, 90, 45);
  // Dark shadow backwall inside the alcove
  g.box(16, 13, 14, 87, 90, 16, alcoveShadow, 'ashlar');

  // Heavy forged-iron alcove frame jambs & lintel trim
  for (const tx of [14, 89]) {
    g.box(tx - 2, 8, 43, tx + 2, 95, 48, darkIron, 'forged_metal');
    if (!isLod1) {
      for (let ry = 14; ry <= 90; ry += 12) {
        g.box(tx - 1, ry, 48, tx + 1, ry + 1, 49, agedBrass, 'brass');
      }
    }
  }
  g.box(12, 91, 43, 91, 95, 48, darkIron, 'forged_metal');

  // =========================================================================
  // 2. BRONZE SLIDE TRACKS, SIDE RATCHET SPRING DRUM & FLOOR TRIPWIRE
  // =========================================================================
  // Four bronze horizontal slide tracks guiding the spike carriage out of the alcove
  for (const ty of [13, 88]) {
    for (const tx of [22, 81]) {
      g.box(tx - 3, ty, 16, tx + 3, ty + 3, 66, agedBrass, 'brass');
      // Track end-stop bumper cap
      g.box(tx - 3, ty - 1, 65, tx + 3, ty + 4, 67, darkIron, 'forged_metal');
    }
  }

  // Right-side (+X) octagonal coiled-brass ratchet spring drum & pawls
  fillOctagonColumn(g, 92, 55, 8, 28, 7, brightBrass, 'brass');
  fillOctagonColumn(g, 92, 55, 29, 32, 4, agedBrass, 'brass');
  for (const [dx, dz] of [[7, 0], [-7, 0], [0, 7], [0, -7]]) {
    g.box(92 + dx - 1, 15, 55 + dz - 1, 92 + dx + 1, 22, 55 + dz + 1, darkIron, 'forged_metal');
  }
  // Subtle amber tension-lock indicator lamp on front of ratchet housing (emissive_glow)
  g.box(90, 23, 62, 93, 26, 63, 0xf59e0b, 'emissive_glow');

  // Twin brass floor tripwire anchor bollards & taut forged-copper tripwire
  for (const px of [14, 90]) {
    g.box(px - 3, 8, 74, px + 3, 19, 80, agedBrass, 'brass');
    g.box(px - 2, 20, 75, px + 2, 21, 79, brightBrass, 'brass');
  }
  strand(g, [[14, 14, 77], [90, 14, 77]], forgedCopper, 1.0, 'brass');
  strand(g, [[90, 15, 77], [92, 16, 58]], forgedCopper, 1.1, 'brass');

  // =========================================================================
  // 3. HEAVY IRON CARRIAGE PLATE & 3x3 TEMPERED SQUARE-EDGE IRON SPIKES
  // =========================================================================
  // Heavy dark-iron backing plate seated across the bronze tracks
  g.box(19, 16, 35, 84, 87, 41, darkIron, 'forged_metal');
  for (const ry of [21, 51, 82]) {
    g.box(19, ry, 41, 84, ry + 2, 43, agedBrass, 'brass');
  }

  // 3x3 array of 9 tapered square-section forged-steel spikes with bright chisel tips
  for (const sy of [28, 52, 76]) {
    for (const sx of [29, 52, 75]) {
      // Heavy aged-brass mounting collar
      g.box(sx - 4, sy - 4, 41, sx + 4, sy + 4, 46, agedBrass, 'brass');
      // Tapered square forged-steel spike shaft
      g.box(sx - 3, sy - 3, 47, sx + 3, sy + 3, 57, forgedSteel, 'forged_metal');
      g.box(sx - 2, sy - 2, 58, sx + 2, sy + 2, 67, forgedSteel, 'forged_metal');
      // Gleaming honed bright-steel spike tip
      g.box(sx - 1, sy - 1, 68, sx + 1, sy + 1, 75, brightBlade, 'forged_metal');
      g.set(sx, sy, 76, brightBlade(sx, sy, 76), 'forged_metal');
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
