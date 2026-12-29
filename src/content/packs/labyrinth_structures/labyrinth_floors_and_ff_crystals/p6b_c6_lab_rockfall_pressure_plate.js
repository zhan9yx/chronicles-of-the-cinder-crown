/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p6b_c6_lab_rockfall_pressure_plate.js
 * Pack: pack_c6_labyrinth_floors_and_ff_crystals
 * Standalone hard-surface micro-voxel trap prop:
 * `c6_lab_rockfall_pressure_plate` (落石压力板 / Rockfall Trigger Pressure Plate).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: grounded basalt collar frame, recessed pit masonry, beveled bluestone trigger slab
 *  - plaster: crushed limestone dust drifts along corner seams and worn top stone face
 *  - brass: four helical coil springs, twin cable pulley sheaves, bronze geometric hazard inlay
 *  - forged_metal / iron: spring guide posts, central trip linkage crossbar, disarm wedge slot
 *  - thatch: damp dungeon moss tufts nestled in outer masonry corners
 *  - emissive_glow: recessed central amber hazard rune seal
 */

import { grid, paint, lathe, strand, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_rockfall_pressure_plate';

const VS = 0.01; // 1.0cm micro-voxel -> ~0.96m x 0.36m x 0.96m floor trap plate
const GRID_W = 104;
const GRID_H = 40;
const GRID_D = 104;
const CX = 52;
const CZ = 52;

export const spec = Object.freeze({
  id: entryId,
  name: '落石压力板',
  nameEn: 'Rockfall Trigger Pressure Plate',
  category: 'prop',
  subCategory: 'labyrinth_trap',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'plaster',
    'brass',
    'forged_metal',
    'thatch',
    'emissive_glow',
  ]),
  tags: Object.freeze(['labyrinth', 'trap', 'pressure_plate', 'rockfall_trigger', 'disarmable']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'labyrinth_trap',
  functionalSlotType: 'labyrinth_pressure_plate',
  socketRole: 'wedge_brass_spring',
  actionId: 'disarm_pressure_plate',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_wedge_brass_spring',
      role: 'wedge_brass_spring',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.16, z: 0.44 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.80 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'disarm_pressure_plate',
      kind: 'control',
      socket: 'sock_wedge_brass_spring',
      at: Object.freeze([0, 0.16, 0.44]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'rockfall_trigger_clue',
      kind: 'clue',
      socket: 'sock_wedge_brass_spring',
      at: Object.freeze([0, 0.30, 0]),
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

  // 1-voxel fine paint() surface shaders (no coarse quantization)
  const basaltDeep = paint('ashlar', 0x262a34);
  const darkStone = paint('ashlar', 0x383d4a);
  const bluestone = paint('ashlar', 0x666f82);
  const paleSlab = paint('ashlar', 0x8991a1);
  const dustStone = paint('plaster', 0xa9a295);
  const dustLight = paint('plaster', 0xc4bdb0);
  const ironDark = paint('metal', 0x242932);
  const ironMid = paint('metal', 0x3e4554);
  const bronze = paint('metal', 0x9c6f32);
  const brass = paint('metal', 0xd6a449);
  const brassBright = paint('metal', 0xf0c869);
  const mossDark = paint('thatch', 0x3b5c39);
  const mossMid = paint('thatch', 0x527a4d);

  // =========================================================================
  // 1. GROUNDED BASALT COLLAR PLINTH & RECESSED MECHANISM PIT (y = 0..17)
  // =========================================================================
  // Solid grounded lower foundation flush at y = 0
  g.box(4, 0, 4, 99, 7, 99, basaltDeep, 'ashlar');
  // Upper cut-stone surround frame (y = 8..17)
  g.box(6, 8, 6, 97, 17, 97, bluestone, 'ashlar');
  // Beveled stone outer curb trim
  g.box(5, 7, 5, 98, 9, 98, darkStone, 'ashlar');
  // Carve central recessed spring pit (x = 18..85, y = 7..18, z = 18..85)
  g.clearBox(18, 7, 18, 85, 18, 85);
  // Carve North & South inspection & trip-cable channels (clearly exposes brass springs)
  g.clearBox(38, 9, 5, 65, 18, 20);
  g.clearBox(38, 9, 83, 65, 18, 98);
  // Iron-lined pit floor & side bumper rails
  g.box(18, 6, 18, 85, 7, 85, ironDark, 'forged_metal');
  g.box(17, 8, 17, 86, 16, 17, ironMid, 'forged_metal');
  g.box(17, 8, 86, 86, 16, 86, ironMid, 'forged_metal');
  g.box(17, 8, 17, 17, 16, 86, ironMid, 'forged_metal');
  g.box(86, 8, 17, 86, 16, 86, ironMid, 'forged_metal');
  // Re-open cable channel mouths through iron liner
  g.clearBox(40, 9, 16, 63, 17, 18);
  g.clearBox(40, 9, 85, 63, 17, 87);

  // =========================================================================
  // 2. FOUR HELICAL BRASS COIL SPRINGS, PULLEY SHEAVES & IRON TRIP LINKAGE
  // =========================================================================
  for (const [sx, sz] of [[25, 25], [78, 25], [25, 78], [78, 78]]) {
    // Forged iron central guide pin anchored to pit floor (y = 7..22)
    g.box(sx - 2, 7, sz - 2, sx + 2, 22, sz + 2, ironDark, 'forged_metal');
    // Helical wound brass compression spring coils around guide pin
    for (let y = 8; y <= 21; y += 1) {
      const th = y * 0.9;
      const hx = Math.round(sx + 4.2 * Math.cos(th));
      const hz = Math.round(sz + 4.2 * Math.sin(th));
      g.ellipsoid(hx, y, hz, 1.7, 1.1, 1.7, y % 2 === 0 ? brass : brassBright, 'brass');
    }
    // Upper bronze spring seat collar
    g.box(sx - 4, 20, sz - 4, sx + 4, 21, sz + 4, bronze, 'brass');
  }

  // Twin brass cable pulley sheaves in North & South inspection channels
  lathe(g, CX, 12, [[8, 9], [12, 10]], brass, 'brass');
  lathe(g, CX, 91, [[8, 9], [12, 10]], brass, 'brass');
  // Central bronze fulcrum rocker bar & iron crossbar trip linkage
  g.box(CX - 3, 9, 12, CX + 3, 13, 91, bronze, 'brass');
  g.box(25, 11, CZ - 2, 78, 14, CZ + 2, ironMid, 'forged_metal');
  // Disarm iron wedge collar on South channel mouth
  g.box(CX - 5, 10, 90, CX + 5, 13, 94, ironDark, 'forged_metal');
  g.box(CX - 2, 12, 93, CX + 2, 14, 96, brassBright, 'brass');

  // =========================================================================
  // 3. RAISED PALE-ASHLAR PRESSURE PLATE, CRACK, RELIEF BORDER & RUNE SEAL
  // =========================================================================
  // Main proud trigger slab sitting half a finger above the surrounding frame (y = 19..28)
  g.box(20, 19, 20, 83, 27, 83, bluestone, 'ashlar');
  // Upper beveled pale-ashlar wear surface (y = 28..31)
  g.box(23, 28, 23, 80, 31, 80, paleSlab, 'ashlar');
  // Subtle recessed inner frame groove & embossed bronze hazard relief
  for (let i = 0; i < 2; i += 1) {
    const rx0 = CX - 16;
    const ry0 = 30;
    const rz0 = CZ - 16;
    const rw = 32;
    const rh = 1;
    strand(
      g,
      [
        [rx0 + i, ry0 + i, rz0 + i],
        [rx0 + rw - i, ry0 + i, rz0 + i],
        [rx0 + rw - i, ry0 + rh - i, rz0 + i],
        [rx0 + i, ry0 + rh - i, rz0 + i],
        [rx0 + i, ry0 + i, rz0 + i],
      ],
      bronze,
      1,
      'brass',
    );
  }
  // Corner brass anchor rivets on top of the pressure plate
  for (const [rx, rz] of [[28, 28], [75, 28], [28, 75], [75, 75]]) {
    g.box(rx - 1, 31, rz - 1, rx + 1, 32, rz + 1, brassBright, 'brass');
  }
  // Diagonal hairline stress crack across the trigger stone
  strand(
    g,
    [
      [27, 31, 30],
      [41, 31, 42],
      [52, 31, 52],
      [66, 31, 61],
      [77, 31, 73],
    ],
    ironDark,
    1.0,
    'ashlar',
  );
  // Central recessed amber hazard warning rune core (emissive_glow >= 4x3x4)
  g.box(CX - 5, 30, CZ - 5, CX + 5, 32, CZ + 5, bronze, 'brass');
  g.box(CX - 3, 31, CZ - 3, CX + 3, 33, CZ + 3, 0xf59e0b, 'emissive_glow');
  g.box(CX - 1, 32, CZ - 1, CX + 1, 34, CZ + 1, 0xfef08a, 'emissive_glow');

  // =========================================================================
  // 4. TELL-TALE CRUSHED STONE DUST DRIFTS & DAMP DUNGEON MOSS TUFTS
  // =========================================================================
  for (const [dx0, dz0, dx1, dz1] of [
    [12, 12, 35, 17],
    [68, 86, 91, 91],
    [12, 68, 17, 91],
    [86, 12, 91, 35],
  ]) {
    for (let z = dz0; z <= dz1; z += 1) {
      for (let x = dx0; x <= dx1; x += 1) {
        const h = hash2D(x, z, 17);
        if (h > (isLod1 ? 0.45 : 0.25)) {
          const fn = h > 0.72 ? dustLight : dustStone;
          g.set(x, 18, z, fn(x, 18, z), 'plaster');
          if (h > 0.84) g.set(x, 19, z, dustLight(x, 19, z), 'plaster');
        }
      }
    }
  }
  // Moss tufts nestled along outer stone bevels
  g.ellipsoid(11, 18, 12, 4.5, 1.6, 3.8, mossDark, 'thatch');
  g.ellipsoid(13, 19, 11, 2.8, 1.2, 2.5, mossMid, 'thatch');
  g.ellipsoid(91, 18, 90, 4.2, 1.5, 3.6, mossDark, 'thatch');
  g.ellipsoid(89, 19, 91, 2.6, 1.1, 2.4, mossMid, 'thatch');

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
