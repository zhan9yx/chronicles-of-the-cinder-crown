/**
 * @file src/content/packs/subterranean/dungeon_delver_and_traps/dng_dlv_pressure_plate_dart_pillar.js
 * Carved dark-basalt dungeon trap monolith (~2.6m x 2.6m x 3.4m) with recessed bronze
 * dart-aperture grille, sunken stepped stone pressure flagstone in front, pale carved skull
 * warning relief, and exposed interlocking bronze trip-mechanism gears.
 * Zero Three.js imports, zero matte_voxel, strictly canonical semantic_material_table.json keys.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { UDK_PALETTE } from '../underdark_fungi_and_crystals/underdarkVoxelMesher.js';

export const entryId = 'dng_dlv_pressure_plate_dart_pillar';
export const VOXEL_SIZE = 0.05;

const DIM_X = 64;
const DIM_Y = 80;
const DIM_Z = 64;
const CX = 32;
const CZ = 32;

const MAT_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'iron',
  'forged_metal',
  'brass',
  'emissive_rune',
  'soil',
]);

const r4 = (v) => Number(v.toFixed(4));
const toLocal = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VOXEL_SIZE),
    y: r4(vy * VOXEL_SIZE),
    z: r4((vz - CZ) * VOXEL_SIZE),
  });

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_trap_pressure_plate',
    kind: 'trigger',
    label: 'Inspect Sunken Pressure Flagstone',
    approachLocal: Object.freeze({ position: toLocal(CX, 0, CZ + 26), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX, 4, CZ + 14), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX, 0, CZ + 28), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_trap_gearbox',
    kind: 'control',
    label: 'Jam Bronze Trip-Mechanism Gears',
    approachLocal: Object.freeze({ position: toLocal(CX + 26, 0, CZ - 6), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: toLocal(CX + 16, 22, CZ - 6), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: toLocal(CX + 28, 0, CZ - 6), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_trap_dart_grille',
    kind: 'clue',
    label: 'Disarm Recessed Dart-Aperture Grille',
    approachLocal: Object.freeze({ position: toLocal(CX, 0, CZ + 18), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX, 28, CZ + 3), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX, 0, CZ + 22), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'pressure_plate_trigger',
      kind: 'control',
      socket: 'sock_trap_pressure_plate',
      at: Object.freeze([0, 0.2, 0.7]),
    }),
    Object.freeze({
      id: 'trip_gear_control',
      kind: 'control',
      socket: 'sock_trap_gearbox',
      at: Object.freeze([0.8, 1.1, -0.3]),
    }),
    Object.freeze({
      id: 'dart_aperture_clue',
      kind: 'clue',
      socket: 'sock_trap_dart_grille',
      at: Object.freeze([0, 1.4, 0.15]),
    }),
  ]),
});

function hash2(x, z, seed = 733) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawBronzeGearYZ(g, gx, cy, cz, outerR, numTeeth, dirX, paints) {
  // Chunky 2-voxel-thick gear in YZ plane facing +X or -X (survives LOD1 cleanly!)
  const innerR = outerR - 1.8;
  const hubR = 2.0;
  for (let dy = -Math.ceil(outerR + 2); dy <= Math.ceil(outerR + 2); dy += 1) {
    for (let dz = -Math.ceil(outerR + 2); dz <= Math.ceil(outerR + 2); dz += 1) {
      const r = Math.hypot(dy, dz);
      const ang = Math.atan2(dz, dy);
      const toothPhase = Math.cos(ang * numTeeth);
      const isTooth = toothPhase > 0.35 && r >= innerR - 0.5 && r <= outerR + 1.3;
      const isRim = r >= innerR - 1.4 && r <= innerR + 0.5;
      const isHub = r <= hubR;
      const isSpoke = r > hubR && r < innerR && Math.abs(Math.sin(ang * 2)) < 0.25;
      if (isTooth || isRim || isHub || isSpoke) {
        const col = isHub ? paints.iron : isTooth ? paints.brassBright : paints.brass;
        const mat = isHub ? 'iron' : 'brass';
        g.set(gx, cy + dy, cz + dz, col, mat);
        g.set(gx + dirX, cy + dy, cz + dz, col, mat);
      }
    }
  }
  // Solid iron mounting axle penetrating deeply into monolith flank
  g.box(gx - dirX * 4, cy - 1, cz - 1, gx + dirX * 2, cy + 1, cz + 1, paints.forged, 'forged_metal');
}

function drawSkullReliefFront(g, cx, yBase, zFront, paints) {
  // High-relief carved pale bone-stone warning skull (13 x 14 vox) centered on basalt brow!
  const mask = [
    '0000111110000',
    '0011111111100',
    '0111111111110',
    '0111111111110',
    '1111111111111',
    '1100011100011',
    '1100011100011',
    '1100011100011',
    '0111110111110',
    '0011100011100',
    '0001111111000',
    '0001010101000',
    '0001111111000',
    '0000111110000',
  ];
  for (let row = 0; row < mask.length; row += 1) {
    const r = mask[row];
    const wy = yBase + (mask.length - 1 - row);
    for (let col = 0; col < r.length; col += 1) {
      const wx = cx + col - 6;
      if (r[col] === '1') {
        const isBrow = row >= 2 && row <= 4;
        const shade = isBrow ? paints.boneBright : paints.bone;
        g.set(wx, wy, zFront + 1, shade, 'plaster');
        g.set(wx, wy, zFront + 2, row === 4 || row === 8 ? paints.boneBright : shade, 'plaster');
      }
    }
  }
  // Sinister recessed glowing crimson warning eyes inside dark sockets
  g.set(cx - 3, yBase + 7, zFront, paints.iron, 'iron');
  g.set(cx + 3, yBase + 7, zFront, paints.iron, 'iron');
  g.set(cx - 3, yBase + 7, zFront + 1, UDK_PALETTE.crimsonRuneLamp, 'emissive_rune');
  g.set(cx + 3, yBase + 7, zFront + 1, UDK_PALETTE.crimsonRuneLamp, 'emissive_rune');
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MAT_KEYS],
  });

  const paints = {
    basaltXY: paint('ashlar', 0x252b36, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.10 }),
    basaltZY: paint('ashlar', 0x232833, { plane: 'zy', courseH: 4, blockW: 8, variance: 0.10 }),
    basaltXZ: paint('ashlar', 0x333a48, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.10 }),
    basaltDark: paint('ashlar', 0x191d25, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.08 }),
    plateStone: paint('ashlar', 0x4b5362, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.09 }),
    bone: paint('plaster', 0x9c9689, { plane: 'xy', variance: 0.09 }),
    boneBright: paint('plaster', 0xbab3a4, { plane: 'xy', variance: 0.07 }),
    brass: paint('metal', 0x9e6f33, { variance: 0.09 }),
    brassBright: paint('metal', 0xd6a44e, { variance: 0.07 }),
    verdigris: paint('metal', 0x3d7365, { variance: 0.10 }),
    iron: paint('metal', 0x2c323d, { variance: 0.08 }),
    forged: paint('metal', 0x6f7b8e, { variance: 0.08 }),
    forgedBright: paint('metal', 0x9aa6ba, { variance: 0.07 }),
    soil: paint('plaster', 0x3b332d, { plane: 'xz', variance: 0.12 }),
  };

  // 1. Grounded 2.6m x 2.6m stone floor base (y = 0..5, full floor at y = 0..2 for LOD1 grounding)
  for (let y = 0; y <= 5; y += 1) {
    for (let z = CZ - 25; z <= CZ + 25; z += 1) {
      for (let x = CX - 25; x <= CX + 25; x += 1) {
        const dx = Math.abs(x - CX);
        const dz = Math.abs(z - CZ);
        if (dx > 22 && dz > 22) continue;
        // Recessed stepped pressure-plate cavity in front (+Z) at y = 4..5
        const inPlateWell = y >= 4 && dx <= 14 && z >= CZ + 4 && z <= CZ + 22;
        if (inPlateWell) continue;
        // Recessed side linkage channel on East (+X) from plate to pillar gearbox
        const inLinkChannel = y === 5 && x >= CX + 13 && x <= CX + 19 && z >= CZ - 8 && z <= CZ + 14;
        if (inLinkChannel) continue;

        const isSoil = y === 5 && (dx >= 22 || dz >= 22) && hash2(x, z, 709) > 0.56;
        if (isSoil) {
          g.set(x, y, z, paints.soil, 'soil');
        } else {
          g.set(x, y, z, y === 5 ? paints.basaltXZ : paints.basaltDark, y === 5 ? 'ashlar' : 'stone');
        }
      }
    }
  }

  // Sunken stepped pressure flagstone seated cleanly on floor bed (y = 3..4, 1-vox drop below y=5 rim!)
  g.box(CX - 12, 3, CZ + 6, CX + 12, 3, CZ + 20, paints.brass, 'brass'); // exposed bronze trigger collar
  g.box(CX - 11, 3, CZ + 7, CX + 11, 4, CZ + 19, paints.plateStone, 'ashlar');
  // Carved concentric warning diamond & chevron groove on pressure stone pointing toward dart grille!
  for (let i = 0; i <= 4; i += 1) {
    g.set(CX - i, 4, CZ + 11 + i, paints.iron, 'iron');
    g.set(CX + i, 4, CZ + 11 + i, paints.iron, 'iron');
    g.set(CX - i, 4, CZ + 15 - i, paints.iron, 'iron');
    g.set(CX + i, 4, CZ + 15 - i, paints.iron, 'iron');
  }
  // Tiny crimson-amber trap sensor pips at pressure-plate corners
  for (const [px, pz] of [[-12, 6], [12, 6], [-12, 20], [12, 20]]) {
    g.set(CX + px, 4, CZ + pz, UDK_PALETTE.crimsonRuneLamp, 'emissive_rune');
  }

  // Bronze trip-rod linkage connecting sunken East plate corner into pillar gearbox!
  strand(g, [
    [CX + 12, 4, CZ + 12],
    [CX + 17, 4, CZ + 12],
    [CX + 17, 5, CZ - 6],
    [CX + 17, 16, CZ - 6],
  ], paints.brassBright, 1.0, 'brass');
  g.box(CX + 15, 5, CZ - 8, CX + 19, 8, CZ - 4, paints.iron, 'iron');
  g.box(CX + 14, 10, CZ - 8, CX + 19, 12, CZ - 4, paints.iron, 'iron');
  g.box(CX + 15, 11, CZ - 7, CX + 19, 11, CZ - 5, paints.brass, 'brass');

  // 2. Dark-Basalt Dungeon Trap Monolith (centered at x = CX, z = CZ - 8, y = 5..61)
  const monZ0 = CZ - 20;
  const monZ1 = CZ + 2;
  const monMidZ = CZ - 9;
  // Stepped chamfered plinth base (y = 5..12)
  g.box(CX - 17, 5, monZ0 - 2, CX + 17, 8, monZ1 + 1, paints.basaltDark, 'stone');
  g.box(CX - 15, 8, monZ0, CX + 15, 11, monZ1, paints.basaltXY, 'ashlar');
  g.box(CX - 16, 12, monZ0 - 1, CX + 16, 13, monZ1 + 1, paints.iron, 'iron');

  // Main slightly battered carved monolith shaft (y = 14..56)
  for (let y = 14; y <= 56; y += 1) {
    const t = (y - 14) / 42;
    const hw = Math.round(14 - t * 2);
    const z0 = monZ0 + Math.round(t * 1.5);
    const z1 = monZ1 - Math.round(t * 0.5);
    for (let z = z0; z <= z1; z += 1) {
      for (let x = CX - hw; x <= CX + hw; x += 1) {
        const ax = Math.abs(x - CX);
        // Chamfer vertical corners with forged iron strapping rivets!
        const isCorner = ax === hw && (z === z0 || z === z1);
        if (isCorner && y % 2 === 0) continue;
        // Carve recessed dart-firing cavity on +Z front face (y = 19..33)
        if (y >= 19 && y <= 33 && ax <= 8 && z >= z1 - 4) continue;
        // Carve recessed gearbox bays on +X and -X flanks (y = 16..34)
        if (y >= 16 && y <= 34 && z >= monMidZ - 6 && z <= monMidZ + 6 && ax >= hw - 2) continue;
        const mat = z === z0 || z === z1 ? paints.basaltXY : paints.basaltZY;
        g.set(x, y, z, mat, 'ashlar');
      }
    }
  }

  // Iron clamping corner straps with bronze bolts running vertically up front & back corners
  for (const sx of [-12, 12]) {
    g.box(CX + sx - 1, 14, monZ1 - 2, CX + sx + 1, 55, monZ1, paints.iron, 'iron');
    for (let ry = 18; ry <= 52; ry += 8) {
      g.set(CX + sx, ry, monZ1 + 1, paints.brassBright, 'brass');
    }
  }

  // Stepped overhanging crown cornice & bronze finial spike (y = 56..67 -> 3.40m!)
  g.box(CX - 14, 56, monZ0 - 1, CX + 14, 58, monZ1 + 1, paints.iron, 'iron');
  g.box(CX - 15, 59, monZ0 - 2, CX + 15, 61, monZ1 + 2, paints.basaltDark, 'stone');
  g.box(CX - 12, 62, monZ0 + 1, CX + 12, 64, monZ1 - 1, paints.basaltXY, 'ashlar');
  g.box(CX - 8, 65, monMidZ - 6, CX + 8, 65, monMidZ + 6, paints.brass, 'brass');
  g.box(CX - 3, 66, monMidZ - 3, CX + 3, 67, monMidZ + 3, paints.verdigris, 'brass');

  // 3. Recessed Bronze Dart-Aperture Grille (+Z front face, y = 19..33)
  const fz = monZ1;
  g.box(CX - 9, 18, fz - 1, CX + 9, 19, fz + 1, paints.brass, 'brass');
  g.box(CX - 9, 33, fz - 1, CX + 9, 34, fz + 1, paints.brass, 'brass');
  g.box(CX - 10, 18, fz - 1, CX - 9, 34, fz + 1, paints.brass, 'brass');
  g.box(CX + 9, 18, fz - 1, CX + 10, 34, fz + 1, paints.brass, 'brass');
  // Subtle dark iron inner backplate inside cavity
  g.box(CX - 8, 19, fz - 5, CX + 8, 33, fz - 4, paints.iron, 'iron');
  // Crimson arming warning strip beneath dart bay lintel
  g.box(CX - 7, 32, fz - 3, CX + 7, 32, fz - 3, UDK_PALETTE.crimsonRuneLamp, 'emissive_rune');
  // Vertical & horizontal bronze grille bars dividing 3 x 3 dart ports
  for (const bx of [CX - 3, CX + 3]) {
    g.box(bx, 19, fz, bx, 33, fz + 1, paints.brassBright, 'brass');
  }
  for (const by of [23, 28]) {
    g.box(CX - 8, by, fz, CX + 8, by, fz + 1, paints.brassBright, 'brass');
  }
  // Sharp forged-steel dart needle tips peeking menacingly out of all 9 recessed firing apertures!
  for (const dx of [-6, 0, 6]) {
    for (const dy of [21, 26, 30]) {
      g.box(CX + dx, dy, fz - 4, CX + dx, dy, fz - 1, paints.forgedBright, 'forged_metal');
      g.set(CX + dx, dy, fz, 0xcad4e3, 'forged_metal');
    }
  }

  // 4. Pale carved bone-stone Warning Skull Relief above dart grille (y = 38..51)!
  drawSkullReliefFront(g, CX, 38, monZ1, paints);

  // 5. Exposed interlocking bronze trip-mechanism gears on BOTH East (+X) and West (-X) flanks!
  // East (+X): large primary drive gear (connected to vertical tension linkage) + meshing upper pinion gear
  drawBronzeGearYZ(g, CX + 13, 21, monMidZ + 1, 6.2, 8, 1, paints);
  drawBronzeGearYZ(g, CX + 14, 31, monMidZ - 4, 4.4, 6, 1, paints);
  // Verdigris protective bronze shoulder arch above East gearbox
  g.box(CX + 12, 37, monMidZ - 8, CX + 16, 39, monMidZ + 7, paints.verdigris, 'brass');
  // West (-X): mirrored tension gear + counterweight rod
  drawBronzeGearYZ(g, CX - 13, 24, monMidZ, 5.8, 8, -1, paints);
  strand(g, [[CX - 14, 18, monMidZ], [CX - 14, 6, monMidZ]], paints.forged, 1.0, 'forged_metal');
  g.box(CX - 16, 5, monMidZ - 3, CX - 12, 11, monMidZ + 3, paints.iron, 'iron');

  // 6. Rear (-Z) bolted iron maintenance access hatch with brass T-handle!
  g.box(CX - 8, 16, monZ0 - 1, CX + 8, 38, monZ0, paints.iron, 'iron');
  g.box(CX - 7, 17, monZ0 - 1, CX + 7, 37, monZ0 - 1, paints.forged, 'forged_metal');
  g.box(CX - 6, 20, monZ0 - 2, CX + 6, 21, monZ0 - 2, paints.brass, 'brass');
  g.box(CX - 6, 33, monZ0 - 2, CX + 6, 34, monZ0 - 2, paints.brass, 'brass');
  // Brass T-handle latch
  g.box(CX - 1, 26, monZ0 - 3, CX + 1, 28, monZ0 - 1, paints.brassBright, 'brass');
  g.box(CX - 3, 27, monZ0 - 3, CX + 3, 27, monZ0 - 3, paints.brassBright, 'brass');

  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  return { grid: g, pruneStats };
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx) || {};
  const { grid: g, pruneStats } = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    voxelSize: VOXEL_SIZE,
    fluidContainers,
    fluidSources,
    interactionSockets,
    atomicSpec,
    rawPruned: pruneStats.pruned,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
