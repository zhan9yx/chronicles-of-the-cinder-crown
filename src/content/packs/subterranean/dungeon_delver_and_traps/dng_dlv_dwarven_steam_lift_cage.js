/**
 * @file src/content/packs/subterranean/dungeon_delver_and_traps/dng_dlv_dwarven_steam_lift_cage.js
 * Heavy Copperanvil/Deepforge iron-and-brass mine-shaft elevator cage (~3.8m x 3.8m x 5.8m)
 * suspended inside a bolted steel guide-gantry with overhead spoked hoisting pulley,
 * rear steam winch drum, East pressure-pipe manifold & dial gauge, and glowing cage lantern.
 * Zero Three.js imports, zero matte_voxel, strictly canonical semantic_material_table.json keys.
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { UDK_PALETTE } from '../underdark_fungi_and_crystals/underdarkVoxelMesher.js';

export const entryId = 'dng_dlv_dwarven_steam_lift_cage';
export const VOXEL_SIZE = 0.05;

const DIM_X = 88;
const DIM_Y = 128;
const DIM_Z = 88;
const CX = 44;
const CZ = 44;

const MAT_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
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
    id: 'sock_steam_lift_gate',
    kind: 'portal',
    label: 'Enter Deepforge Steam Lift Cage',
    approachLocal: Object.freeze({ position: toLocal(CX, 0, CZ + 38), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX, 18, CZ + 14), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX, 0, CZ + 40), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_steam_lift_lever',
    kind: 'control',
    label: 'Pull Brass Hoist Steam Valve Lever',
    approachLocal: Object.freeze({ position: toLocal(CX + 38, 0, CZ + 14), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: toLocal(CX + 30, 26, CZ + 10), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: toLocal(CX + 40, 0, CZ + 16), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_steam_lift_gauge',
    kind: 'clue',
    label: 'Read Steam Receiver Pressure Dial',
    approachLocal: Object.freeze({ position: toLocal(CX + 34, 0, CZ + 28), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX + 32, 34, CZ + 8), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX + 36, 0, CZ + 30), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lift_cage_entry',
      kind: 'door',
      socket: 'sock_steam_lift_gate',
      at: Object.freeze([0, 0.9, 0.7]),
    }),
    Object.freeze({
      id: 'hoist_steam_valve',
      kind: 'control',
      socket: 'sock_steam_lift_lever',
      at: Object.freeze([1.5, 1.3, 0.5]),
    }),
    Object.freeze({
      id: 'boiler_pressure_gauge',
      kind: 'clue',
      socket: 'sock_steam_lift_gauge',
      at: Object.freeze([1.6, 1.7, 0.4]),
    }),
  ]),
});

function hash2(x, z, seed = 313) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawGaugeFace(g, gx, gy, gz, paints) {
  // Exposed high-contrast round iron-bezeled dial facing +Z (no opaque glass hiding face)
  const rOut = 4.0;
  const rFace = 2.6;
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > rOut) continue;
      if (d > rFace) {
        g.set(gx + dx, gy + dy, gz, paints.iron, 'iron');
        g.set(gx + dx, gy + dy, gz - 1, paints.brass, 'brass');
      } else {
        const isNeedle = (dx === 0 && dy >= 0 && dy <= 2) || (dx === 1 && dy === 1);
        const isRed = dx >= 1 && dy >= 1;
        const col = isNeedle ? 0x161920 : isRed ? UDK_PALETTE.crimsonRuneLamp : 0xefe3c2;
        const mat = isNeedle ? 'forged_metal' : 'emissive_rune';
        g.set(gx + dx, gy + dy, gz, col, mat);
        g.set(gx + dx, gy + dy, gz - 1, paints.brass, 'brass');
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MAT_KEYS],
  });

  const paints = {
    basaltXY: paint('ashlar', UDK_PALETTE.basaltBase, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.10 }),
    basaltXZ: paint('ashlar', UDK_PALETTE.slateWet, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.10 }),
    basaltDark: paint('ashlar', UDK_PALETTE.basaltDeep, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.09 }),
    soil: paint('plaster', 0x3b332c, { plane: 'xz', variance: 0.12 }),
    iron: paint('metal', 0x353b47, { variance: 0.09 }),
    ironDark: paint('metal', 0x242933, { variance: 0.08 }),
    forged: paint('metal', 0x677285, { variance: 0.08 }),
    forgedBright: paint('metal', 0x8793a8, { variance: 0.07 }),
    brass: paint('metal', UDK_PALETTE.agedBronze, { variance: 0.09 }),
    brassBright: paint('metal', 0xd8a650, { variance: 0.07 }),
    verdigris: paint('metal', 0x3d7668, { variance: 0.11 }),
    plankXZ: paint('timber', UDK_PALETTE.fungalPlank, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.10 }),
    timberDark: paint('timber', UDK_PALETTE.fungalTimber, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.10 }),
  };

  // 1. Heavy chamfered mine-shaft foundation plinth (3.8m x 3.8m, y = 0..5)
  for (let y = 0; y <= 5; y += 1) {
    const half = y <= 1 ? 37 : y <= 3 ? 36 : 35;
    for (let z = CZ - half; z <= CZ + half; z += 1) {
      for (let x = CX - half; x <= CX + half; x += 1) {
        const dx = Math.abs(x - CX);
        const dz = Math.abs(z - CZ);
        if (dx + dz > half * 1.72) continue;
        // Recessed central sump shaft depression at y = 3..5 so cage hovers above dark pit!
        const inPit = dx <= 20 && dz <= 20;
        if (y >= 3 && inPit) continue;
        const isSoilSeam = y === 5 && (dx >= 31 || dz >= 31) && hash2(x, z, 401) > 0.62;
        if (inPit) {
          g.set(x, y, z, y === 2 ? 0x161922 : paints.basaltDark, 'stone');
        } else if (isSoilSeam) {
          g.set(x, y, z, paints.soil, 'soil');
        } else {
          g.set(x, y, z, y === 5 ? paints.basaltXZ : paints.basaltXY, y === 5 ? 'ashlar' : 'stone');
        }
      }
    }
  }

  // Iron hazard rim bezel around the shaft opening + brass corner tie plates
  for (let x = CX - 22; x <= CX + 22; x += 1) {
    for (const z of [CZ - 22, CZ - 21, CZ + 21, CZ + 22]) {
      g.set(x, 6, z, (Math.floor(x / 4) & 1) === 0 ? paints.iron : paints.brass, (Math.floor(x / 4) & 1) === 0 ? 'iron' : 'brass');
    }
  }
  for (let z = CZ - 21; z <= CZ + 21; z += 1) {
    for (const x of [CX - 22, CX - 21, CX + 21, CX + 22]) {
      g.set(x, 6, z, (Math.floor(z / 4) & 1) === 0 ? paints.iron : paints.brass, (Math.floor(z / 4) & 1) === 0 ? 'iron' : 'brass');
    }
  }

  // Front (+Z) boarding threshold step slab anchored firmly into pit collar
  g.box(CX - 18, 0, CZ + 23, CX + 18, 6, CZ + 34, paints.basaltXZ, 'ashlar');
  g.box(CX - 17, 7, CZ + 23, CX + 17, 7, CZ + 29, paints.plankXZ, 'timber');
  g.box(CX - 18, 6, CZ + 34, CX + 18, 6, CZ + 35, paints.iron, 'iron');

  // Four bolted corner anchor pedestals supporting the gantry columns
  const cols = [
    [CX - 26, CZ - 26],
    [CX + 26, CZ - 26],
    [CX - 26, CZ + 26],
    [CX + 26, CZ + 26],
  ];
  for (const [cx, cz] of cols) {
    g.box(cx - 5, 5, cz - 5, cx + 5, 10, cz + 5, paints.ironDark, 'iron');
    g.box(cx - 4, 10, cz - 4, cx + 4, 12, cz + 4, paints.brass, 'brass');
    // Main bolted steel gantry tower column (y = 10..92)
    g.box(cx - 3, 10, cz - 3, cx + 3, 92, cz + 3, paints.iron, 'iron');
    // Forged steel vertical corner flange ribs
    g.box(cx - 3, 10, cz - 2, cx - 3, 92, cz + 2, paints.forged, 'forged_metal');
    g.box(cx + 3, 10, cz - 2, cx + 3, 92, cz + 2, paints.forged, 'forged_metal');
    // Horizontal riveted collar bands every 14 voxels
    for (let by = 22; by <= 88; by += 14) {
      g.box(cx - 4, by, cz - 4, cx + 4, by + 1, cz + 4, paints.forgedBright, 'forged_metal');
      g.set(cx - 4, by, cz + 4, paints.brassBright, 'brass');
      g.set(cx + 4, by, cz + 4, paints.brassBright, 'brass');
      g.set(cx - 4, by, cz - 4, paints.brassBright, 'brass');
      g.set(cx + 4, by, cz - 4, paints.brassBright, 'brass');
    }
  }

  // Diagonal X-bracing steel struts on West (-X), East (+X), and Rear (-Z) bays (+Z stays open for entry!)
  for (const tierY of [14, 42, 68]) {
    const topY = tierY + 24;
    // West (-X) bay X-brace
    strand(g, [[CX - 26, tierY, CZ - 24], [CX - 26, topY, CZ + 24]], paints.forged, 1.1, 'forged_metal');
    strand(g, [[CX - 26, tierY, CZ + 24], [CX - 26, topY, CZ - 24]], paints.forged, 1.1, 'forged_metal');
    // Rear (-Z) bay X-brace
    strand(g, [[CX - 24, tierY, CZ - 26], [CX + 24, topY, CZ - 26]], paints.forged, 1.1, 'forged_metal');
    strand(g, [[CX + 24, tierY, CZ - 26], [CX - 24, topY, CZ - 26]], paints.forged, 1.1, 'forged_metal');
    // East (+X) bay upper X-braces (clear lower manifold pipe zone)
    if (tierY >= 42) {
      strand(g, [[CX + 26, tierY, CZ - 24], [CX + 26, topY, CZ + 24]], paints.forged, 1.1, 'forged_metal');
      strand(g, [[CX + 26, tierY, CZ + 24], [CX + 26, topY, CZ - 24]], paints.forged, 1.1, 'forged_metal');
    }
    // Horizontal side tie girders
    g.box(CX - 27, tierY, CZ - 26, CX - 25, tierY + 2, CZ + 26, paints.ironDark, 'iron');
    g.box(CX + 25, tierY, CZ - 26, CX + 27, tierY + 2, CZ + 26, paints.ironDark, 'iron');
    g.box(CX - 26, tierY, CZ - 27, CX + 26, tierY + 2, CZ - 25, paints.ironDark, 'iron');
  }

  // Twin vertical forged-steel elevator guide rails on West & East sides (grounded at y = 2 to crown y = 92)
  for (const gx of [CX - 21, CX + 21]) {
    g.box(gx - 1, 2, CZ - 2, gx + 1, 92, CZ + 2, paints.forgedBright, 'forged_metal');
    // Tie brackets bolting guide rails to outer horizontal bay girders
    for (const ty of [14, 42, 68, 88]) {
      g.box(Math.min(gx, gx < CX ? CX - 26 : CX + 26), ty, CZ - 2, Math.max(gx, gx < CX ? CX - 26 : CX + 26), ty + 2, CZ + 2, paints.iron, 'iron');
    }
  }

  // 2. Crown gantry ring & overhead A-frame pulley headframe (y = 88..106)
  g.box(CX - 30, 88, CZ - 30, CX + 30, 92, CZ - 23, paints.iron, 'iron');
  g.box(CX - 30, 88, CZ + 23, CX + 30, 92, CZ + 30, paints.iron, 'iron');
  g.box(CX - 30, 88, CZ - 23, CX - 23, 92, CZ + 23, paints.iron, 'iron');
  g.box(CX + 23, 88, CZ - 23, CX + 30, 92, CZ + 23, paints.iron, 'iron');
  // Brass rivet coping band on gantry crown
  g.box(CX - 31, 92, CZ - 31, CX + 31, 93, CZ - 23, paints.brass, 'brass');
  g.box(CX - 31, 92, CZ + 23, CX + 31, 93, CZ + 31, paints.brass, 'brass');
  g.box(CX - 31, 92, CZ - 23, CX - 23, 93, CZ + 23, paints.brass, 'brass');
  g.box(CX + 23, 92, CZ - 23, CX + 31, 93, CZ + 23, paints.brass, 'brass');

  // Front/Rear headframe A-frame trusses cradling the pulley axle along Z
  const wheelY = 102;
  for (const tz of [CZ - 10, CZ + 10]) {
    strand(g, [[CX - 25, 92, tz], [CX - 5, wheelY + 1, tz]], paints.iron, 1.8, 'iron');
    strand(g, [[CX + 25, 92, tz], [CX + 5, wheelY + 1, tz]], paints.iron, 1.8, 'iron');
    // Bearing pillow block cradling the pulley shaft
    g.box(CX - 4, wheelY - 3, tz - 2, CX + 4, wheelY + 4, tz + 2, paints.forged, 'forged_metal');
    g.box(CX - 2, wheelY - 2, tz - 3, CX + 2, wheelY + 2, tz + 3, paints.brassBright, 'brass');
  }
  // Longitudinal tie-beams linking the twin A-frame bearing mounts
  g.box(CX - 26, 92, CZ - 12, CX - 23, 95, CZ + 12, paints.ironDark, 'iron');
  g.box(CX + 23, 92, CZ - 12, CX + 26, 95, CZ + 12, paints.ironDark, 'iron');
  // Main horizontal forged-steel hoisting axle spanning Z across both bearings
  g.box(CX - 2, wheelY - 2, CZ - 13, CX + 2, wheelY + 2, CZ + 13, paints.forgedBright, 'forged_metal');

  // 3. Monumental spoked hoisting pulley wheel in XY plane facing +Z (r = 12..13 -> peak y = 115 = 5.80m!)
  const wheelR = 12.2;
  const rimPtsBack = [];
  const rimPtsMid = [];
  const rimPtsFront = [];
  for (let i = 0; i <= 36; i += 1) {
    const a = (i / 36) * Math.PI * 2;
    const wx = CX + Math.cos(a) * wheelR;
    const wy = wheelY + Math.sin(a) * wheelR;
    rimPtsBack.push([wx, wy, CZ - 2]);
    rimPtsMid.push([wx, wy, CZ]);
    rimPtsFront.push([wx, wy, CZ + 2]);
  }
  // Outer flanged double-rim cheeks in forged iron + brass tire ring (6-connected via strand)
  strand(g, rimPtsBack, paints.iron, 1.1, 'iron');
  strand(g, rimPtsFront, paints.iron, 1.1, 'iron');
  strand(g, rimPtsMid, paints.brassBright, 1.0, 'brass');
  // Cross-ties locking double-rim cheeks squarely to brass center groove
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const wx = CX + Math.cos(a) * wheelR;
    const wy = wheelY + Math.sin(a) * wheelR;
    g.box(Math.round(wx) - 1, Math.round(wy) - 1, CZ - 2, Math.round(wx) + 1, Math.round(wy) + 1, CZ + 2, paints.forged, 'forged_metal');
  }
  // 6 heavy radial spokes connecting axle hub solidly into outer pulley rim
  for (let s = 0; s < 6; s += 1) {
    const a = (s / 6) * Math.PI * 2;
    const ex = CX + Math.cos(a) * wheelR;
    const ey = wheelY + Math.sin(a) * wheelR;
    strand(g, [[CX, wheelY, CZ], [ex, ey, CZ]], paints.brass, 1.15, 'brass');
  }
  // Central bolted pulley hub collar
  g.ellipsoid(CX, wheelY, CZ, 3.6, 3.6, 3.2, paints.forgedBright, 'forged_metal');
  g.ellipsoid(CX, wheelY, CZ, 2.2, 2.2, 3.8, paints.brassBright, 'brass');

  // 4. Suspended dwarven iron-and-brass elevator cage (y = 14..58) clamped onto guide rails
  const cageBaseY = 14;
  const cageTopY = 58;
  const cageHalf = 17;
  // Cage floor slab with iron chassis & warm timber planks
  g.box(CX - cageHalf - 1, cageBaseY, CZ - cageHalf - 1, CX + cageHalf + 1, cageBaseY + 2, CZ + cageHalf + 1, paints.ironDark, 'iron');
  g.box(CX - cageHalf + 1, cageBaseY + 3, CZ - cageHalf + 1, CX + cageHalf - 1, cageBaseY + 3, CZ + cageHalf - 1, paints.plankXZ, 'timber');
  g.box(CX - cageHalf, cageBaseY + 2, CZ + cageHalf, CX + cageHalf, cageBaseY + 3, CZ + cageHalf + 1, paints.brass, 'brass');
  // Heavy brass guide-shoe clamps gripping the East/West steel guide rails at cage floor & roof!
  for (const gx of [CX - 21, CX + 21]) {
    for (const sy of [cageBaseY + 1, cageTopY - 1]) {
      g.box(gx - 3, sy - 2, CZ - 4, gx + 3, sy + 2, CZ + 4, paints.brass, 'brass');
      const inner = gx < CX ? CX - cageHalf : CX + cageHalf;
      g.box(Math.min(gx, inner), sy - 1, CZ - 3, Math.max(gx, inner), sy + 1, CZ + 3, paints.forged, 'forged_metal');
    }
  }

  // Four riveted corner stanchions of elevator cage
  for (const sx of [-cageHalf, cageHalf]) {
    for (const sz of [-cageHalf, cageHalf]) {
      g.box(CX + sx - 1, cageBaseY + 3, CZ + sz - 1, CX + sx + 1, cageTopY, CZ + sz + 1, paints.iron, 'iron');
      g.box(CX + sx - 1, cageBaseY + 28, CZ + sz - 1, CX + sx + 1, cageBaseY + 30, CZ + sz + 1, paints.brassBright, 'brass');
    }
  }

  // Waist-high solid riveted kickboards on West, East, and Back walls
  const kickTop = cageBaseY + 16;
  g.box(CX - cageHalf, cageBaseY + 3, CZ - cageHalf, CX + cageHalf, kickTop, CZ - cageHalf + 1, paints.iron, 'iron');
  g.box(CX - cageHalf, cageBaseY + 3, CZ - cageHalf, CX - cageHalf + 1, kickTop, CZ + cageHalf, paints.iron, 'iron');
  g.box(CX + cageHalf - 1, cageBaseY + 3, CZ - cageHalf, CX + cageHalf, kickTop, CZ + cageHalf, paints.iron, 'iron');
  // Brass trim rail capping kickboards
  g.box(CX - cageHalf - 1, kickTop + 1, CZ - cageHalf - 1, CX + cageHalf + 1, kickTop + 1, CZ - cageHalf + 1, paints.brassBright, 'brass');
  g.box(CX - cageHalf - 1, kickTop + 1, CZ - cageHalf, CX - cageHalf + 1, kickTop + 1, CZ + cageHalf, paints.brassBright, 'brass');
  g.box(CX + cageHalf - 1, kickTop + 1, CZ - cageHalf, CX + cageHalf + 1, kickTop + 1, CZ + cageHalf, paints.brassBright, 'brass');

  // Open vertical iron safety grille bars above kickboard (lets lantern glow shine through!)
  for (let x = CX - 13; x <= CX + 13; x += 5) {
    g.box(x, kickTop + 2, CZ - cageHalf, x + 1, cageTopY - 1, CZ - cageHalf, paints.forged, 'forged_metal');
  }
  for (let z = CZ - 13; z <= CZ + 13; z += 5) {
    g.box(CX - cageHalf, kickTop + 2, z, CX - cageHalf, cageTopY - 1, z + 1, paints.forged, 'forged_metal');
    g.box(CX + cageHalf, kickTop + 2, z, CX + cageHalf, cageTopY - 1, z + 1, paints.forged, 'forged_metal');
  }
  // Horizontal mid-height grille ring across West, East, Back
  g.box(CX - cageHalf, kickTop + 14, CZ - cageHalf, CX + cageHalf, kickTop + 14, CZ - cageHalf, paints.ironDark, 'iron');
  g.box(CX - cageHalf, kickTop + 14, CZ - cageHalf, CX - cageHalf, kickTop + 14, CZ + cageHalf, paints.ironDark, 'iron');
  g.box(CX + cageHalf, kickTop + 14, CZ - cageHalf, CX + cageHalf, kickTop + 14, CZ + cageHalf, paints.ironDark, 'iron');

  // Front (+Z) parted brass accordion safety-gate leaves framing open doorway!
  for (const side of [-1, 1]) {
    const gx0 = side < 0 ? CX - cageHalf + 2 : CX + 9;
    const gx1 = side < 0 ? CX - 9 : CX + cageHalf - 2;
    g.box(gx0, cageBaseY + 3, CZ + cageHalf, gx1, cageBaseY + 14, CZ + cageHalf, paints.brass, 'brass');
    for (let x = gx0; x <= gx1; x += 3) {
      g.box(x, cageBaseY + 15, CZ + cageHalf, x, cageTopY - 1, CZ + cageHalf, paints.forgedBright, 'forged_metal');
    }
    g.box(gx0, cageBaseY + 26, CZ + cageHalf, gx1, cageBaseY + 27, CZ + cageHalf, paints.brassBright, 'brass');
  }

  // Domed ribbed dwarven cage canopy roof (y = 58..64)
  g.box(CX - cageHalf - 2, cageTopY, CZ - cageHalf - 2, CX + cageHalf + 2, cageTopY + 1, CZ + cageHalf + 2, paints.ironDark, 'iron');
  g.box(CX - cageHalf, cageTopY + 2, CZ - cageHalf, CX + cageHalf, cageTopY + 3, CZ + cageHalf, paints.iron, 'iron');
  g.box(CX - 13, cageTopY + 4, CZ - 13, CX + 13, cageTopY + 5, CZ + 13, paints.brass, 'brass');
  g.box(CX - 8, cageTopY + 6, CZ - 8, CX + 8, cageTopY + 7, CZ + 8, paints.forged, 'forged_metal');

  // Glowing miners' caged amber lantern hanging from interior ceiling center!
  g.box(CX - 1, cageTopY - 7, CZ - 1, CX + 1, cageTopY, CZ + 1, paints.forged, 'forged_metal');
  g.box(CX - 3, cageTopY - 9, CZ - 3, CX + 3, cageTopY - 7, CZ + 3, paints.iron, 'iron');
  g.box(CX - 2, cageTopY - 16, CZ - 2, CX + 2, cageTopY - 10, CZ + 2, (x, y) =>
    lerpColorHex(UDK_PALETTE.glowLanternAmber, 0xffe488, (y - (cageTopY - 16)) / 6), 'emissive_rune');
  g.box(CX - 3, cageTopY - 18, CZ - 3, CX + 3, cageTopY - 16, CZ + 3, paints.iron, 'iron');
  for (const [ox, oz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
    g.box(CX + ox, cageTopY - 16, CZ + oz, CX + ox, cageTopY - 9, CZ + oz, paints.brassBright, 'brass');
  }

  // Diagonal lifting harness chains connecting cage roof corners to central forged bail yoke -> pulley cable!
  const yokeY = 76;
  g.box(CX - 4, yokeY - 2, CZ - 4, CX + 4, yokeY + 2, CZ + 4, paints.brassBright, 'brass');
  for (const [ox, oz] of [[-13, -13], [13, -13], [-13, 13], [13, 13]]) {
    strand(g, [
      [CX + ox, cageTopY + 4, CZ + oz],
      [CX, yokeY, CZ],
    ], (x, y, z) => ((x + y + z) & 1) === 0 ? 0x8793a8 : 0x3b424f, 1.0, 'forged_metal');
  }
  // Vertical heavy steel hoist cable straight up into pulley groove at wheelY + wheelR
  strand(g, [[CX, yokeY, CZ], [CX, wheelY + 2, CZ]], (x, y) => (y & 1) === 0 ? 0x8c98ad : 0x454d5c, 1.15, 'forged_metal');
  strand(g, [[CX, wheelY + 2, CZ], [CX - 2, wheelY + Math.round(wheelR) - 1, CZ]], paints.forgedBright, 1.05, 'forged_metal');

  // 5. Rear-West steam winch drum + angled backhaul cable connecting pulley wheel cleanly to deck!
  const winchZ = CZ - 28;
  g.box(CX - 18, 5, winchZ - 6, CX - 6, 10, winchZ + 6, paints.ironDark, 'iron');
  g.box(CX - 17, 10, winchZ - 2, CX - 15, 22, winchZ + 2, paints.iron, 'iron');
  g.box(CX - 9, 10, winchZ - 2, CX - 7, 22, winchZ + 2, paints.iron, 'iron');
  // Wound cable drum
  for (let x = CX - 15; x <= CX - 9; x += 1) {
    g.ellipsoid(x, 18, winchZ, 0.7, 4.6, 4.6, (x & 1) === 0 ? paints.forgedBright : paints.ironDark, 'forged_metal');
  }
  g.ellipsoid(CX - 16, 18, winchZ, 0.8, 5.5, 5.5, paints.brass, 'brass');
  g.ellipsoid(CX - 8, 18, winchZ, 0.8, 5.5, 5.5, paints.brass, 'brass');
  // Continuous angled backhaul steel hoist cable from pulley west rim down to rear winch drum!
  strand(g, [
    [CX - 12, wheelY, CZ],
    [CX - 12, 54, CZ - 16],
    [CX - 12, 22, winchZ],
  ], (x, y) => (y & 1) === 0 ? 0x8793a8 : 0x3f4754, 1.05, 'forged_metal');

  // 6. East (+X) Dwarven Steam Receiver Tank, Brass Pressure Pipe Manifold & Exposed Gauge Dial!
  const tankX = CX + 31;
  const tankZ = CZ - 12;
  // Grounded stone & iron saddle base
  g.box(tankX - 6, 5, tankZ - 6, tankX + 6, 8, tankZ + 6, paints.ironDark, 'iron');
  for (let y = 8; y <= 40; y += 1) {
    const isCap = y >= 37;
    const r = isCap ? Math.max(2.0, 5.5 - (y - 36) * 0.9) : 5.5;
    const isHoop = y === 13 || y === 24 || y === 35;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(tankX + dx, y, tankZ + dz, isHoop ? paints.iron : paints.brass, isHoop ? 'iron' : 'brass');
        }
      }
    }
  }
  // Vertical riveted exhaust chimney stack tied into rear-east gantry frame
  strand(g, [[tankX, 39, tankZ], [tankX, 58, tankZ]], paints.iron, 2.0, 'iron');
  g.ellipsoid(tankX, 59, tankZ, 3.2, 1.4, 3.2, paints.brassBright, 'brass');
  g.box(CX + 26, 46, tankZ - 1, tankX, 48, tankZ + 1, paints.forged, 'forged_metal');

  // Twin brass steam pipes running forward from tank to pressure manifold + dial gauge + lever!
  strand(g, [
    [tankX, 28, tankZ + 4],
    [tankX, 28, CZ + 8],
    [tankX - 5, 28, CZ + 8],
  ], paints.brassBright, 1.6, 'brass');
  strand(g, [
    [tankX, 16, tankZ + 4],
    [tankX, 16, CZ + 14],
    [tankX, 6, CZ + 14],
  ], paints.verdigris, 1.4, 'brass');
  g.box(tankX - 3, 5, CZ + 11, tankX + 3, 7, CZ + 17, paints.ironDark, 'iron');
  // Exposed crisp round pressure dial facing +Z above manifold
  strand(g, [[tankX, 28, CZ + 8], [tankX, 34, CZ + 8]], paints.brass, 1.3, 'brass');
  drawGaugeFace(g, tankX, 35, CZ + 10, paints);
  // Vertical valve housing tying steam pipe manifold cleanly to throttle lever!
  strand(g, [[tankX, 16, CZ + 14], [tankX, 24, CZ + 14]], paints.iron, 1.6, 'iron');
  g.box(tankX - 2, 20, CZ + 12, tankX + 2, 24, CZ + 16, paints.brass, 'brass');
  // Brass throttle shutoff lever sticking out forward-east from valve body
  strand(g, [[tankX, 22, CZ + 14], [tankX + 5, 26, CZ + 18]], paints.brassBright, 1.0, 'brass');
  g.ellipsoid(tankX + 5, 27, CZ + 18, 1.5, 1.5, 1.5, UDK_PALETTE.crimsonRuneLamp, 'emissive_rune');

  // Glowing caged amber beacon lamp on front-west gantry pillar top corner
  const lx = CX - 26;
  const lz = CZ + 31;
  g.box(lx - 2, 72, CZ + 26, lx + 2, 74, lz, paints.iron, 'iron');
  g.box(lx - 2, 66, lz - 2, lx + 2, 72, lz + 2, UDK_PALETTE.glowLanternAmber, 'emissive_rune');
  g.box(lx - 3, 64, lz - 3, lx + 3, 66, lz + 3, paints.ironDark, 'iron');
  g.box(lx - 3, 72, lz - 3, lx + 3, 74, lz + 3, paints.ironDark, 'iron');
  for (const [ox, oz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
    g.box(lx + ox, 66, lz + oz, lx + ox, 72, lz + oz, paints.iron, 'iron');
  }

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
