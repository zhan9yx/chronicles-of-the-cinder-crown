/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/p3a_ironpan_salt_hearth.js
 * Phase 3 Wave P3A04 Mastercraft rework module:
 * `c10_cst_ironpan_salt_hearth` (煮盐铁盘灶 / Stone-Hearth Iron Salt Boiling Pan).
 *
 * Coastal salt-boiler's stone-hearth iron salt boiling pan grounded at y = 0:
 * - Low mortared sea-stone furnace with arched stoking mouth, recessed keystone lintel,
 *   forged iron grate bars, and a rear masonry stub chimney housing a true hollow
 *   unobstructed vertical flue straight from firebox to open chimney crown
 *   (`interiorMeta.flueChannels`, `facilities.hearths`).
 * - Fixes `missing_glow`: dense glowing charcoal bed, charred driftwood embers, and
 *   multi-tongued fire core inside the arched firebox (`emissive_lamp`, warm orange-red
 *   to golden-yellow) with >= 2x2x2 thickness at both LOD0 and LOD1 for vivid night glow.
 * - Wide riveted cast-iron salt-evaporation pan with crystalline white sea-salt crust,
 *   west driftwood fuel stack, east woven salt-drain basket, and leaning wooden salt-rake.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const ITEM_ID = 'c10_cst_ironpan_salt_hearth';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.008;
const DIM_X = 148; // occupied x = 6..141 -> 136 voxels = 1.088m (cx = 74)
const DIM_Y = 128; // occupied y = 0..119 -> 120 voxels = 0.960m (minY = 0)
const DIM_Z = 120; // occupied z = 8..111 -> 104 voxels = 0.832m (cz = 60)

const CX = 74;
const CZ = 60;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

export const facadePlan = Object.freeze({
  a: 24,
  b: 110,
  c: 10,
  d: 94,
  grade: 0,
  plate: 66,
});

const FLUE_CHANNEL = Object.freeze({
  id: 'salt_hearth_rear_chimney_flue',
  hearthBoundsVoxels: Object.freeze({ x0: 40, x1: 94, y0: 10, y1: 44, z0: 34, z1: 88 }),
  boundsVoxels: Object.freeze({ x0: 63, x1: 71, y0: 14, y1: 119, z0: 16, z1: 24 }),
  hollow: true,
  hearthFloors: Object.freeze([0]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(66 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: Object.freeze([FLUE_CHANNEL]),
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'salt_boiling_pan_hearth',
      kind: 'salt_evaporation_hearth',
      flueChannelId: FLUE_CHANNEL.id,
      fireboxBoundsVoxels: FLUE_CHANNEL.hearthBoundsVoxels,
      flueBoundsVoxels: FLUE_CHANNEL.boundsVoxels,
      hearthPos: localNominal(67, 16, 76),
      flueTopPos: localNominal(67, 119, 20),
      panSurfaceY: r4(51 * VOXEL_SIZE),
      fuelType: 'driftwood',
    }),
  ]),
});

const FRONT_STOKING_SOCKET = Object.freeze({
  id: 'front_stoking_hearth',
  actionId: 'craft',
  actorAnchor: 'feet',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: 0.92 }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: 0.62 }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: 0.98 }),
    yaw: Math.PI,
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([FRONT_STOKING_SOCKET]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze(
  hostSpec(
    Object.freeze({
      id: 'salt_boiling_station',
      kind: 'station',
      socket: 'front_stoking_hearth',
      at: Object.freeze([0, r4(51 * VOXEL_SIZE), 0]),
      domain: 'salt_boiling',
    }),
    Object.freeze({
      id: 'driftwood_fuel_input',
      kind: 'fuel',
      socket: 'front_stoking_hearth',
      at: Object.freeze([r4((67 - CX) * VOXEL_SIZE), r4(16 * VOXEL_SIZE), r4((84 - CZ) * VOXEL_SIZE)]),
      slots: 4,
      accepts: Object.freeze(['driftwood', 'firewood', 'fuel']),
    }),
    Object.freeze({
      id: 'crystallized_salt_output',
      kind: 'output',
      socket: 'front_stoking_hearth',
      at: Object.freeze([r4((128 - CX) * VOXEL_SIZE), r4(36 * VOXEL_SIZE), r4((74 - CZ) * VOXEL_SIZE)]),
      slots: 4,
      accepts: Object.freeze(['sea_salt', 'salt_crystal']),
    }),
  ),
);

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '煮盐铁盘灶',
  nameZh: '煮盐铁盘灶',
  nameEn: 'Stone-Hearth Iron Salt Boiling Pan',
  lore: '海石泥灰砌筑的避风矮灶内炉火正旺，炽热木炭与余烬映亮拱形添柴口，灶上架设铆接宽边生铁煎盐盘，盘沿凝结厚实白霜盐晶，灶后立通天砖石烟囱。',
  category: 'prop',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'kingdom_greyharbor_south',
  grade: 0,
  footprintW: r3(136 * VOXEL_SIZE),
  footprintD: r3(104 * VOXEL_SIZE),
  totalHeightM: r3(120 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['maritime', 'coastal_saltmarsh', 'salt_hearth', 'saltpan', 'prop']),
});

function createScaledOps(g, step) {
  const s = (v, max) => Math.max(0, Math.min(max, Math.floor(v / step)));
  return {
    box(x0, y0, z0, x1, y1, z1, color, mat = 'stone') {
      g.box(
        s(Math.min(x0, x1), g.dimX - 1),
        s(Math.min(y0, y1), g.dimY - 1),
        s(Math.min(z0, z1), g.dimZ - 1),
        s(Math.max(x0, x1), g.dimX - 1),
        s(Math.max(y0, y1), g.dimY - 1),
        s(Math.max(z0, z1), g.dimZ - 1),
        color,
        mat,
      );
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      g.clearBox(
        s(Math.min(x0, x1), g.dimX - 1),
        s(Math.min(y0, y1), g.dimY - 1),
        s(Math.min(z0, z1), g.dimZ - 1),
        s(Math.max(x0, x1), g.dimX - 1),
        s(Math.max(y0, y1), g.dimY - 1),
        s(Math.max(z0, z1), g.dimZ - 1),
      );
    },
  };
}

function coarsePaint(kind, base, block = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / block) * block, Math.floor(y / block) * block, Math.floor(z / block) * block);
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const voxelSize = VOXEL_SIZE * step;
  const g = grid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), voxelSize);
  const op = createScaledOps(g, step);

  const bStep = step === 1 ? 4 : 2;
  const P = {
    seaStoneDark: coarsePaint('ashlar', 0x565d61, bStep),
    seaStoneMid: coarsePaint('ashlar', 0x6f777a, bStep),
    seaStoneLight: coarsePaint('ashlar', 0x8b9294, bStep),
    stoneTrim: 0x9aa09f,
    mortarLight: 0xb6b0a2,
    chimneyBrick: coarsePaint('ashlar', 0x8c4b3c, bStep),
    chimneyBrickDark: 0x673429,
    hearthSoot: 0x262425,
    charcoalDark: 0x1c1716,
    ashGrey: 0x63615e,
    castIron: coarsePaint('metal', 0x2f3439, bStep),
    castIronFlat: 0x2e3338,
    ironRivet: 0x5c636b,
    ironRust: 0x764430,
    saltPure: 0xf4f6f7,
    saltCrystal: 0xe3eaed,
    saltFrost: 0xcbd5da,
    driftwoodGrey: coarsePaint('timber', 0x8d8578, bStep),
    driftwoodDark: 0x625a4e,
    driftwoodEnd: 0xa89b86,
    rakeWood: coarsePaint('timber', 0x7a5738, bStep),
    rakeWoodDark: 0x543a24,
    basketLight: 0xb99660,
    basketMid: 0x947343,
    basketDark: 0x6b502c,
    ropeTan: 0xcab282,
    seaMoss: 0x50694c,
    emberDeep: 0xff440a,
    emberBright: 0xff7018,
    flameGold: 0xffaa2a,
  };

  // =========================================================================
  // 1. GROUNDED COASTAL SEA-STONE APRON & ASH HEARTH PAD (y = 0..6)
  // =========================================================================
  op.box(6, 0, 8, 141, 3, 111, P.seaStoneDark, 'stone');
  op.box(8, 4, 10, 139, 5, 109, P.seaStoneMid, 'stone');
  op.box(6, 3, 108, 141, 5, 111, P.stoneTrim, 'ashlar');
  op.box(6, 3, 8, 141, 5, 11, P.stoneTrim, 'ashlar');
  op.box(42, 5, 92, 92, 5, 107, P.ashGrey, 'stone');
  if (lod === 0) {
    for (const [mx, mz] of [[10, 20], [10, 102], [136, 16], [136, 104]]) {
      op.box(mx - 2, 4, mz - 2, mx + 2, 6, mz + 2, P.seaMoss, 'foliage');
    }
  }

  // =========================================================================
  // 2. LOW MORTARED SEA-STONE FURNACE & ARCHED STOKING MOUTH (y = 6..52)
  // =========================================================================
  op.box(26, 6, 28, 108, 18, 92, P.seaStoneDark, 'stone');
  op.box(28, 19, 30, 106, 49, 90, P.seaStoneMid, 'stone');
  op.box(27, 32, 29, 107, 34, 91, P.mortarLight, 'plaster');
  for (const qx of [27, 103]) {
    for (const qz of [29, 87]) {
      for (let qy = 10; qy <= 46; qy += 8) {
        op.box(qx, qy, qz, qx + 4, qy + 3, qz + 4, P.seaStoneLight, 'ashlar');
      }
    }
  }
  op.box(26, 49, 28, 108, 52, 92, P.stoneTrim, 'ashlar');

  // Carve hollow firebox interior chamber (x = 40..94, y = 10..44, z = 34..88)
  op.clearBox(40, 10, 34, 94, 44, 88);
  op.box(40, 6, 34, 94, 9, 88, P.hearthSoot, 'stone');
  op.box(39, 10, 34, 39, 44, 88, P.hearthSoot, 'stone');
  op.box(95, 10, 34, 95, 44, 88, P.hearthSoot, 'stone');

  // Forged iron firebox grate bars resting on low stone ledges (y = 10..12)
  op.box(40, 10, 44, 94, 11, 46, P.castIronFlat, 'forged_metal');
  op.box(40, 10, 78, 94, 11, 80, P.castIronFlat, 'forged_metal');
  for (let gx = 46; gx <= 88; gx += 6) {
    op.box(gx, 11, 44, gx + 1, 12, 80, P.castIronFlat, 'forged_metal');
  }

  // Arched front stoking mouth facing +Z (x = 54..80, y = 10..35, z = 82..94)
  const ARCH_CX = 67;
  const ARCH_SPRING = 22;
  const ARCH_R = 13;
  for (let x = ARCH_CX - ARCH_R; x <= ARCH_CX + ARCH_R; x += step) {
    const dx = x - ARCH_CX;
    const yMax = ARCH_SPRING + Math.floor(Math.sqrt(Math.max(0, ARCH_R * ARCH_R - dx * dx)));
    op.clearBox(x, 10, 82, x + step - 1, yMax, 94);
    const yOut = ARCH_SPRING + Math.ceil(Math.sqrt((ARCH_R + 4) * (ARCH_R + 4) - dx * dx));
    op.box(x, yMax + 1, 89, x + step - 1, yOut, 93, Math.abs(dx) <= 2 ? P.stoneTrim : P.seaStoneLight, 'ashlar');
  }
  op.box(50, 6, 89, 53, 24, 93, P.seaStoneLight, 'ashlar');
  op.box(81, 6, 89, 84, 24, 93, P.seaStoneLight, 'ashlar');
  op.box(49, 6, 91, 85, 9, 95, P.stoneTrim, 'ashlar');
  // Forged iron hinged ash-draft door swung open beside right arch jamb
  op.box(85, 11, 92, 92, 24, 93, P.castIronFlat, 'forged_metal');
  op.box(85, 14, 94, 92, 15, 94, P.ironRust, 'forged_metal');
  op.box(85, 21, 94, 92, 22, 94, P.ironRust, 'forged_metal');

  // =========================================================================
  // 2B. GLOWING CHARCOAL BED, EMBERS & FLAME CORE (`emissive_rune`, >= 2x2x2 at LOD1)
  // =========================================================================
  // Dense glowing ember & charcoal bed across the iron grate, visible from stoking arch
  op.box(48, 13, 52, 86, 16, 86, P.emberDeep, 'emissive_rune');
  op.box(52, 15, 58, 82, 19, 85, P.emberBright, 'emissive_rune');
  op.box(58, 17, 66, 76, 21, 83, P.flameGold, 'emissive_rune');

  // Charred driftwood logs nestled in the glowing coal bed
  op.box(50, 16, 70, 62, 19, 75, P.charcoalDark, 'timber');
  op.box(72, 16, 68, 84, 19, 73, P.charcoalDark, 'timber');

  // Central tall flame tongue (8x14x10 at LOD0 -> 4x7x5 at LOD1)
  op.box(62, 19, 71, 72, 26, 83, P.emberBright, 'emissive_rune');
  op.box(64, 22, 73, 70, 30, 81, P.flameGold, 'emissive_rune');
  op.box(65, 29, 75, 69, 32, 79, P.flameGold, 'emissive_rune');

  // West & East flanking flame tongues (6x10x8 at LOD0 -> 3x5x4 at LOD1)
  op.box(55, 18, 73, 61, 24, 82, P.emberDeep, 'emissive_rune');
  op.box(56, 22, 75, 60, 27, 80, P.emberBright, 'emissive_rune');
  op.box(73, 18, 72, 79, 25, 81, P.emberDeep, 'emissive_rune');
  op.box(74, 22, 74, 78, 28, 79, P.emberBright, 'emissive_rune');

  // Glowing spilled coals & warm ember reflection on front arch sill
  op.box(60, 10, 86, 74, 12, 91, P.emberDeep, 'emissive_rune');
  op.box(63, 11, 87, 71, 13, 90, P.emberBright, 'emissive_rune');

  // =========================================================================
  // 3. REAR MASONRY STUB CHIMNEY WITH TRUE HOLLOW VERTICAL FLUE (y = 0..119)
  // =========================================================================
  op.box(52, 0, 8, 82, 16, 32, P.seaStoneDark, 'stone');
  op.box(54, 17, 10, 80, 56, 30, P.seaStoneMid, 'stone');
  op.box(52, 54, 8, 82, 56, 32, P.stoneTrim, 'ashlar');
  op.box(56, 57, 11, 78, 107, 29, P.chimneyBrick, 'ashlar');
  for (let qy = 60; qy <= 102; qy += 8) {
    op.box(55, qy, 10, 58, qy + 3, 13, P.stoneTrim, 'ashlar');
    op.box(76, qy, 10, 79, qy + 3, 13, P.stoneTrim, 'ashlar');
    op.box(55, qy, 27, 58, qy + 3, 30, P.stoneTrim, 'ashlar');
    op.box(76, qy, 27, 79, qy + 3, 30, P.stoneTrim, 'ashlar');
  }
  op.box(54, 108, 9, 80, 110, 31, P.chimneyBrickDark, 'ashlar');
  op.box(52, 111, 8, 82, 113, 32, P.stoneTrim, 'ashlar');
  op.box(55, 114, 10, 79, 115, 30, P.chimneyBrickDark, 'ashlar');
  op.box(59, 115, 13, 75, 119, 27, P.chimneyBrick, 'ashlar');

  // =========================================================================
  // 4. WIDE RIVETED CAST-IRON SALT-EVAPORATION PAN & SALT CRUST RIM (y = 48..66)
  // =========================================================================
  op.box(28, 48, 32, 106, 50, 90, P.castIron, 'forged_metal');

  for (let s = 0; s < 4; s += 1) {
    const y0 = 51 + s * 3;
    const y1 = Math.min(63, y0 + 2);
    const x0 = 28 - s;
    const x1 = 106 + s;
    const z0 = 32 - s;
    const z1 = 90 + s;
    op.box(x0, y0, z0, x1, y1, z0 + 2, P.castIron, 'forged_metal');
    op.box(x0, y0, z1 - 2, x1, y1, z1, P.castIron, 'forged_metal');
    op.box(x0, y0, z0, x0 + 2, y1, z1, P.castIron, 'forged_metal');
    op.box(x1 - 2, y0, z0, x1, y1, z1, P.castIron, 'forged_metal');
  }
  op.box(23, 63, 27, 111, 65, 30, P.castIronFlat, 'forged_metal');
  op.box(23, 63, 91, 111, 65, 94, P.castIronFlat, 'forged_metal');
  op.box(23, 63, 27, 26, 65, 94, P.castIronFlat, 'forged_metal');
  op.box(108, 63, 27, 111, 65, 94, P.castIronFlat, 'forged_metal');

  if (lod === 0) {
    for (let rx = 30; rx <= 104; rx += 8) {
      op.box(rx, 56, 93, rx + 1, 57, 93, P.ironRivet, 'forged_metal');
      op.box(rx, 61, 94, rx + 1, 62, 94, P.ironRivet, 'forged_metal');
      op.box(rx, 56, 28, rx + 1, 57, 28, P.ironRivet, 'forged_metal');
    }
    for (let rz = 34; rz <= 88; rz += 8) {
      op.box(24, 56, rz, 24, 57, rz + 1, P.ironRivet, 'forged_metal');
      op.box(110, 56, rz, 110, 57, rz + 1, P.ironRivet, 'forged_metal');
    }
    for (const [rx, rz] of [[27, 88], [105, 88], [27, 34], [105, 34]]) {
      op.box(rx, 52, rz, rx + 2, 55, rz + 2, P.ironRust, 'forged_metal');
    }
  }

  for (const lz of [46, 76]) {
    op.box(20, 59, lz - 3, 23, 61, lz + 3, P.castIronFlat, 'forged_metal');
    op.box(111, 59, lz - 3, 114, 61, lz + 3, P.castIronFlat, 'forged_metal');
  }

  // Crystalline white sea-salt crust rim & raked dry salt ridges inside the pan
  for (let x = 26; x <= 108; x += 2 * step) {
    const wave = Math.round(Math.sin(x * 0.25) * 1.5);
    op.box(x, 58 + wave, 31, x + 2 * step - 1, 65, 34, x % 4 === 0 ? P.saltPure : P.saltCrystal, 'stone');
    op.box(x, 58 - wave, 87, x + 2 * step - 1, 65, 90, x % 4 === 0 ? P.saltPure : P.saltCrystal, 'stone');
    if (lod === 0 && x % 6 === 0) {
      op.box(x, 64, 91, x + 1, 66, 93, P.saltPure, 'stone');
      op.box(x, 64, 28, x + 1, 66, 30, P.saltPure, 'stone');
    }
  }
  for (let z = 32; z <= 89; z += 2 * step) {
    const wave = Math.round(Math.cos(z * 0.28) * 1.5);
    op.box(27, 58 + wave, z, 30, 65, z + 2 * step - 1, z % 4 === 0 ? P.saltPure : P.saltCrystal, 'stone');
    op.box(104, 58 - wave, z, 107, 65, z + 2 * step - 1, z % 4 === 0 ? P.saltPure : P.saltCrystal, 'stone');
  }
  for (let z = 35; z <= 86; z += step) {
    for (let x = 31; x <= 103; x += step) {
      const distPile = Math.hypot(x - 86, z - 62);
      const pileH = Math.max(0, Math.round(8.5 - distPile * 0.34));
      const furrow = Math.round(Math.sin((x + z * 0.5) * 0.45) * 1.1 + 1.2);
      const saltTop = 51 + Math.max(pileH, furrow);
      const tone = saltTop >= 56 ? P.saltPure : saltTop >= 53 ? P.saltCrystal : P.saltFrost;
      op.box(x, 51, z, x + step - 1, saltTop, z + step - 1, tone, 'stone');
    }
  }

  // =========================================================================
  // 5. WEST DRIFTWOOD FUEL STACK (x = 8..24, z = 44..86, y = 6..34)
  // =========================================================================
  op.box(10, 6, 44, 12, 34, 46, P.rakeWoodDark, 'timber');
  op.box(10, 6, 84, 12, 34, 86, P.rakeWoodDark, 'timber');
  const logSpecs = [
    [9, 6, 48, 22, 11, 55],
    [10, 6, 57, 23, 12, 64],
    [8, 6, 66, 22, 11, 73],
    [10, 6, 75, 23, 12, 82],
    [10, 12, 51, 22, 17, 58],
    [9, 13, 61, 21, 18, 69],
    [11, 13, 71, 22, 18, 79],
    [11, 18, 55, 22, 23, 63],
    [10, 19, 66, 21, 24, 74],
    [12, 24, 60, 21, 29, 68],
  ];
  for (const [lx0, ly0, lz0, lx1, ly1, lz1] of logSpecs) {
    op.box(lx0, ly0, lz0, lx1, ly1, lz1, P.driftwoodGrey, 'timber');
    if (lod === 0) {
      op.box(lx0, ly0 + 1, lz0 + 1, lx0, ly1 - 1, lz1 - 1, P.driftwoodEnd, 'endgrain');
      op.box(lx1, ly0 + 1, lz0 + 1, lx1, ly1 - 1, lz1 - 1, P.driftwoodEnd, 'endgrain');
      op.box(lx0 + 2, ly0, lz0, lx1 - 2, ly0, lz1, P.driftwoodDark, 'timber');
    }
  }

  // =========================================================================
  // 6. EAST WOVEN SALT-DRAIN BASKET & WOODEN SALT-RAKE (x = 112..140)
  // =========================================================================
  op.box(115, 6, 62, 139, 7, 65, P.rakeWoodDark, 'timber');
  op.box(115, 6, 83, 139, 7, 86, P.rakeWoodDark, 'timber');
  for (let dx = 115; dx <= 139; dx += 4) {
    op.box(dx, 8, 61, dx + 2, 8, 87, P.rakeWood, 'timber');
  }

  const BX = 127;
  const BZ = 74;
  for (let y = 9; y <= 36; y += step) {
    const t = (y - 9) / 27;
    const outerR = 10.5 + t * 3.2;
    const innerR = outerR - 2.4;
    for (let z = BZ - 15; z <= BZ + 15; z += step) {
      for (let x = BX - 15; x <= BX + 15; x += step) {
        const dist = Math.hypot(x - BX, z - BZ);
        if (y <= 11 && dist <= outerR) {
          op.box(x, y, z, x + step - 1, y + step - 1, z + step - 1, P.basketDark, 'timber');
        } else if (dist <= outerR && dist >= innerR) {
          const weave = (Math.floor(y / 2) + Math.floor((x + z) / 3)) % 2 === 0;
          const col = y >= 34 ? P.ropeTan : weave ? P.basketLight : P.basketMid;
          op.box(x, y, z, x + step - 1, y + step - 1, z + step - 1, col, y >= 34 ? 'fabric' : 'timber');
        }
      }
    }
  }
  op.box(BX - 15, 32, BZ - 3, BX - 13, 37, BZ + 3, P.ropeTan, 'fabric');
  op.box(BX + 13, 32, BZ - 3, BX + 15, 37, BZ + 3, P.ropeTan, 'fabric');

  for (let z = BZ - 12; z <= BZ + 12; z += step) {
    for (let x = BX - 12; x <= BX + 12; x += step) {
      const dist = Math.hypot(x - BX, z - BZ);
      if (dist <= 11.2) {
        const topY = Math.round(43 - dist * 0.85);
        op.box(x, 12, z, x + step - 1, topY, z + step - 1, topY >= 38 ? P.saltPure : P.saltCrystal, 'stone');
      }
    }
  }

  // Leaning wooden salt-rake on east side of furnace
  op.box(116, 6, 42, 134, 15, 45, P.rakeWood, 'timber');
  op.box(116, 6, 42, 134, 8, 45, P.saltFrost, 'stone');
  op.box(123, 12, 41, 127, 17, 46, P.rakeWoodDark, 'timber');
  for (let y = 16; y <= 92; y += step) {
    const t = (y - 16) / 48;
    const hx = Math.round(125 - t * 13);
    const hz = Math.round(44 + Math.min(1.5, t) * 2);
    op.box(hx - 1, y, hz - 1, hx + 1, y + step - 1, hz + 1, y % 12 < 2 ? P.rakeWoodDark : P.rakeWood, 'timber');
  }

  // =========================================================================
  // 7. FINAL TRUE HOLLOW CHIMNEY FLUE CARVE (100% UNOBSTRUCTED TO SKY)
  // =========================================================================
  op.clearBox(63, 14, 16, 71, DIM_Y - 1, 24);
  op.clearBox(63, 14, 24, 71, 32, 38);

  return finish(ITEM_ID, g, { ...ctx, lodLevel: 0, lod: 0, lodStep: 1 }, {
    spec,
    facadePlan,
    interiorMeta,
    facilities,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  ITEM_ID,
  entryId,
  facadePlan,
  interiorMeta,
  facilities,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  spec,
  build,
});
