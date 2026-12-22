/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p3a_portable_whetstone_forge.js
 * Phase 3 Wave P3A05 (HM Hearth Rework - missing_glow fix):
 * `c11_trp_portable_whetstone_forge` (深井便携磨灶 / Deepwell Portable Whetstone Forge).
 *
 * Compact expedition field-smithy unit on folding wrought-iron legs grounded at y = 0:
 * - Four splayed folding wrought-iron X-frame legs with flat foot pads, brass pivot bolts,
 *   and a lower slatted oak tool tray holding a canvas charcoal pouch, smithing tongs,
 *   and a cross-peen blacksmith hammer.
 * - Riveted iron coal pan holding a bright glowing charcoal bed, incandescent embers, and
 *   sculpted roaring forge flame tongues (`emissive_lamp`, >= 2x2x2 even-aligned fire core
 *   preserved in both LOD0 and LOD1 for vivid moonlight visibility), topped by a collapsible
 *   sheet-iron draft hood and square stub chimney enclosing a TRUE hollow unobstructed
 *   vertical draft flue (`interiorMeta.flueChannels` & `facilities.hearths` with `flueTopPos`).
 * - Side-mounted iron bracket carrying a hand-cranked sandstone grinding whetstone with
 *   turned oak crank grip above a recessed dry-stone water-drip trough.
 * - Left-side pleated leather hand-bellows with oak paddles, brass rivets, and brass
 *   tuyere nozzle feeding into the coal pan.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c11_trp_portable_whetstone_forge';
export const entryId = ITEM_ID;
const CANONICAL_MATERIALS = Object.freeze(['stone', 'timber', 'forged_metal', 'brass', 'fabric', 'emissive_lamp']);

const VOXEL_SIZE = 0.008; // 0.008m V3 small_props standard
const DIM_X = 128; // 1.024m
const DIM_Y = 100; // 0.800m
const DIM_Z = 80; // 0.640m

const CX = 64;
const CZ = 40;

// True hollow unobstructed vertical draft flue inside collapsible sheet-iron hood
// (x = 36..54, z = 22..36, y = 43..96)
const FLUE_X0 = 36;
const FLUE_X1 = 54;
const FLUE_Z0 = 22;
const FLUE_Z1 = 36;
const FLUE_BOTTOM_V = 43;
const FLUE_TOP_V = 96;

export const facadePlan = Object.freeze({
  a: 4,
  b: 120,
  c: 10,
  d: 70,
  grade: 0,
  plate: 48,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const FLUE_TOP_POS = localNominal(45, FLUE_TOP_V, 29);

const DRAFT_FLUE_CHANNEL = Object.freeze({
  id: 'portable_forge_sheet_iron_flue',
  kind: 'draft_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
  flueTopPos: FLUE_TOP_POS,
  radius: r4(7 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: FLUE_X0,
    y0: FLUE_BOTTOM_V,
    z0: FLUE_Z0,
    x1: FLUE_X1,
    y1: FLUE_TOP_V,
    z1: FLUE_Z1,
  }),
  min: localNominal(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0),
  max: localNominal(FLUE_X1, FLUE_TOP_V, FLUE_Z1),
  hollow: true,
  openTop: true,
  unobstructed: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([]),
  flueChannels: Object.freeze([DRAFT_FLUE_CHANNEL]),
  hasHollowChimneyFlue: true,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'portable_whetstone_forge_pan',
      kind: 'portable_field_forge',
      fireboxCenter: localNominal(45, 46, 48),
      flueChannelId: DRAFT_FLUE_CHANNEL.id,
      flueTopPos: FLUE_TOP_POS,
      topOutlet: FLUE_TOP_POS,
      supportsSmithing: true,
      liveShaderFire: true,
      liveShaderSmoke: true,
      emissiveFireGlow: true,
    }),
  ]),
  mechanisms: Object.freeze([
    Object.freeze({
      id: 'hand_cranked_sandstone_whetstone',
      kind: 'rotary_grindstone',
      axis: 'z',
      pivot: localNominal(96, 54, 40),
      crankGrip: localNominal(102, 62, 66),
      troughKind: 'dry_stone_drip_trough',
      bakedWaterVoxels: false,
    }),
    Object.freeze({
      id: 'leather_hand_bellows',
      kind: 'air_bellows',
      nozzlePoint: localNominal(18, 49, 46),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'whetstone_wheel_and_crank',
    kind: 'rotary_crank_wheel',
    axis: 'z',
    pivot: localNominal(96, 54, 40),
    crankRadiusM: r4(10 * VOXEL_SIZE),
    state: 'idle_ready',
  }),
  Object.freeze({
    id: 'forge_hand_bellows',
    kind: 'hinged_bellows',
    axis: 'z',
    pivot: localNominal(18, 49, 46),
    state: 'resting_open',
  }),
]);

export const machineSpec = Object.freeze({
  id: ITEM_ID,
  seat: 'P3A05-neon04',
  kind: 'portable_whetstone_forge',
  category: 'prop',
  archetype: 'LabyrinthInhabitedStructureBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  mechanismCount: 2,
  emissiveFireGlow: true,
  bakedWater: false,
  materials: CANONICAL_MATERIALS,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'main_basin',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 18,
    rimHeightM: 0.352,
    innerBounds: Object.freeze({
      min: Object.freeze([0.152, 0.28, -0.112]),
      max: Object.freeze([0.344, 0.352, 0.112]),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'forge_station_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.152, y: 0, z: 0.56 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.152, y: 0.368, z: 0.064 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.152, y: 0, z: 0.68 }) }),
  }),
  Object.freeze({
    id: 'forge_light_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.152, y: 0, z: 0.52 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.152, y: 0.42, z: 0.064 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.152, y: 0, z: 0.64 }) }),
  }),
  Object.freeze({
    id: 'quench_trough_water_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.248, y: 0, z: 0.48 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.248, y: 0.352, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.248, y: 0, z: 0.6 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'forge_station',
      kind: 'station',
      domain: 'blacksmithing',
      socket: 'forge_station_socket',
      at: Object.freeze([-0.152, 0.368, 0.064]),
    }),
    Object.freeze({
      id: 'forge_fire_light',
      kind: 'light',
      socket: 'forge_light_socket',
      at: Object.freeze([-0.152, 0.42, 0.064]),
    }),
    Object.freeze({
      id: 'quench_trough_water',
      kind: 'water',
      socket: 'quench_trough_water_socket',
      at: Object.freeze([0.248, 0.352, 0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '深井便携磨灶',
  nameZh: '深井便携磨灶',
  nameEn: 'Deepwell Portable Whetstone Forge',
  lore: '深井探险队随行便携铁匠磨灶，折叠锻铁支腿上托着铆铁炭盘与可折铁皮聚烟罩，炭盘内炽炭余烬与锻火熊熊燃起，罩内贯通中空直立烟道；侧臂架设手摇砂岩磨刀轮与干石滴水槽，配皮革手风箱、火钳、锻锤与炭袋。',
  category: 'prop',
  archetype: 'LabyrinthInhabitedStructureBase',
  baseClass: 'LabyrinthInhabitedStructureBase',
  grade: 0,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(116 * VOXEL_SIZE),
  footprintD: r3(60 * VOXEL_SIZE),
  totalHeightM: r3(97 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['labyrinth', 'deepwell', 'prop', 'forge', 'whetstone', 'hearth', 'flue']),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'stone') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VOXEL_SIZE, materialKeys: CANONICAL_MATERIALS });

  // Rich 28-color expedition field-smithy palette with warm glowing forge fire
  const P = {
    ironDark: 0x262a2f,
    ironMid: 0x3d434b,
    ironSheet: 0x4c545e,
    ironLight: 0x67707b,
    ironRust: 0x72432c,
    brassDark: 0x8f6b29,
    brassBright: 0xc9a044,
    charcoalBlack: 0x1d1e21,
    charcoalGrey: 0x33363b,
    ashGrey: 0x5d6064,
    emberDeep: 0xff440a,
    flameOrange: 0xff7018,
    flameGold: 0xffb030,
    sandstoneLight: 0xc2b290,
    sandstoneMid: 0xa69472,
    sandstoneBand: 0x8d7b5c,
    troughStoneDark: 0x4d5257,
    troughStoneMid: 0x686e74,
    troughStoneLight: 0x848b91,
    oakDark: 0x4f3520,
    oakMid: 0x704d30,
    oakWarm: 0x8f653e,
    oakGrip: 0xa87d52,
    leatherDark: 0x5c2e22,
    leatherOxblood: 0x7d3b2b,
    leatherTan: 0x9c623d,
    canvasLight: 0xb7a688,
    canvasMid: 0x948367,
  };

  // ---------------------------------------------------------------------------
  // 1. Folding wrought-iron X-frame legs, flat feet (y = 0) & lower oak tool tray
  // ---------------------------------------------------------------------------
  const legPairsX = [20, 108];
  for (const lx of legPairsX) {
    clampBox(g, lx - 3, 0, 12, lx + 3, 2, 18, P.ironDark, 'forged_metal');
    clampBox(g, lx - 3, 0, 62, lx + 3, 2, 68, P.ironDark, 'forged_metal');

    for (let y = 2; y <= 39; y += 1) {
      const t = (y - 2) / 37;
      const zA = Math.round(15 + t * 48);
      const zB = Math.round(65 - t * 48);
      clampBox(g, lx - 1, y, zA - 1, lx + 1, y, zA + 1, P.ironDark, 'forged_metal');
      clampBox(g, lx - 1, y, zB - 1, lx + 1, y, zB + 1, P.ironMid, 'forged_metal');
    }
    clampBox(g, lx - 2, 19, 39, lx + 2, 22, 41, P.brassBright, 'forged_metal');
  }

  clampBox(g, 19, 13, 24, 109, 15, 26, P.ironDark, 'forged_metal');
  clampBox(g, 19, 13, 54, 109, 15, 56, P.ironDark, 'forged_metal');
  for (let z = 25; z <= 55; z += 6) {
    clampBox(g, 24, 15, z, 104, 16, z + 3, z % 12 === 1 ? P.oakMid : P.oakWarm);
  }

  // Canvas charcoal pouch on lower tool tray
  clampBox(g, 29, 17, 30, 45, 25, 48, P.canvasMid);
  clampBox(g, 31, 25, 32, 43, 27, 46, P.canvasLight);
  clampBox(g, 32, 27, 34, 42, 28, 44, P.leatherTan);
  clampBox(g, 34, 28, 36, 40, 30, 42, P.charcoalBlack);
  clampBox(g, 35, 29, 37, 38, 31, 40, P.charcoalGrey);

  // Forged-iron smithing tongs on lower tool tray
  clampBox(g, 54, 17, 30, 74, 18, 31, P.ironMid, 'forged_metal');
  clampBox(g, 54, 17, 34, 74, 18, 35, P.ironMid, 'forged_metal');
  clampBox(g, 74, 17, 31, 78, 19, 34, P.brassDark, 'forged_metal');
  clampBox(g, 78, 17, 30, 90, 18, 32, P.ironLight, 'forged_metal');
  clampBox(g, 78, 17, 33, 90, 18, 35, P.ironLight, 'forged_metal');

  // Cross-peen blacksmith hammer on lower tool tray
  clampBox(g, 58, 17, 47, 84, 19, 49, P.oakGrip);
  clampBox(g, 82, 17, 44, 90, 21, 52, P.ironDark, 'forged_metal');
  clampBox(g, 83, 18, 43, 89, 20, 44, P.ironLight, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 2. Riveted iron coal pan, glowing charcoal bed & roaring forge flames
  // ---------------------------------------------------------------------------
  clampBox(g, 16, 38, 15, 114, 40, 18, P.ironDark, 'forged_metal');
  clampBox(g, 16, 38, 62, 114, 40, 65, P.ironDark, 'forged_metal');
  clampBox(g, 16, 38, 15, 19, 40, 65, P.ironDark, 'forged_metal');
  clampBox(g, 72, 38, 15, 75, 40, 65, P.ironDark, 'forged_metal');
  clampBox(g, 111, 38, 15, 114, 40, 65, P.ironDark, 'forged_metal');

  clampBox(g, 16, 39, 14, 74, 41, 66, P.ironDark, 'forged_metal');
  clampBox(g, 16, 42, 14, 74, 48, 17, P.ironMid, 'forged_metal');
  clampBox(g, 16, 42, 63, 74, 48, 66, P.ironMid, 'forged_metal');
  clampBox(g, 16, 42, 14, 19, 48, 66, P.ironMid, 'forged_metal');
  clampBox(g, 71, 42, 14, 74, 48, 66, P.ironMid, 'forged_metal');
  clampBox(g, 15, 47, 13, 75, 48, 16, P.ironLight, 'forged_metal');
  clampBox(g, 15, 47, 64, 75, 48, 67, P.ironLight, 'forged_metal');
  for (let rx = 20; rx <= 70; rx += 10) {
    clampBox(g, rx, 45, 66, rx + 1, 46, 66, P.brassBright, 'forged_metal');
    clampBox(g, rx, 45, 14, rx + 1, 46, 14, P.brassBright, 'forged_metal');
  }

  // Ash floor & dark charred border coals around outer pan edges
  clampBox(g, 20, 42, 18, 70, 42, 62, P.ashGrey);
  clampBox(g, 20, 43, 56, 27, 45, 61, P.charcoalBlack);
  clampBox(g, 62, 43, 55, 69, 45, 61, P.charcoalGrey);
  clampBox(g, 20, 43, 38, 25, 44, 43, P.charcoalBlack);
  clampBox(g, 64, 43, 40, 69, 45, 47, P.charcoalBlack);

  // INCANDESCENT CHARCOAL, EMBERS & FLAME TONGUES (`emissive_lamp`)
  // Even-aligned >= 2x2x2 thick fire core in the open coal pan (z = 40..61),
  // clear of the rear vertical flue (z = 22..36), brightly glowing in LOD0 & LOD1.
  clampBox(g, 24, 43, 40, 65, 44, 59, P.emberDeep, 'emissive_lamp');
  clampBox(g, 26, 45, 42, 61, 46, 57, P.flameOrange, 'emissive_lamp');
  clampBox(g, 32, 47, 44, 55, 48, 55, P.flameGold, 'emissive_lamp');
  // Central roaring forge flame core licking upward above the pan rim
  clampBox(g, 38, 49, 46, 49, 52, 53, P.flameGold, 'emissive_lamp');
  clampBox(g, 40, 53, 48, 47, 56, 51, P.flameOrange, 'emissive_lamp');
  clampBox(g, 42, 57, 48, 45, 58, 51, P.flameGold, 'emissive_lamp');
  // Flanking flame tongues fanned by the left-side brass tuyere blast
  clampBox(g, 28, 47, 46, 33, 52, 51, P.flameOrange, 'emissive_lamp');
  clampBox(g, 30, 53, 48, 33, 54, 51, P.emberDeep, 'emissive_lamp');
  clampBox(g, 52, 47, 46, 57, 52, 51, P.flameOrange, 'emissive_lamp');
  clampBox(g, 54, 53, 46, 57, 54, 49, P.emberDeep, 'emissive_lamp');
  // Hot embers tucked right at the front lip so glow reads clearly from low front angles
  clampBox(g, 34, 45, 58, 53, 46, 61, P.emberDeep, 'emissive_lamp');
  clampBox(g, 38, 47, 56, 49, 48, 59, P.flameOrange, 'emissive_lamp');

  // ---------------------------------------------------------------------------
  // 3. Collapsible sheet-iron draft hood & stub chimney flue (y = 48..96)
  // ---------------------------------------------------------------------------
  clampBox(g, 17, 48, 15, 73, 66, 17, P.ironSheet, 'forged_metal');
  clampBox(g, 17, 48, 15, 19, 66, 44, P.ironSheet, 'forged_metal');
  clampBox(g, 71, 48, 15, 73, 66, 44, P.ironSheet, 'forged_metal');
  for (const hy of [52, 62]) {
    clampBox(g, 17, hy, 16, 19, hy + 2, 18, P.brassBright, 'forged_metal');
    clampBox(g, 71, hy, 16, 73, hy + 2, 18, P.brassBright, 'forged_metal');
  }

  for (let y = 66; y <= 82; y += 1) {
    const t = (y - 66) / 16;
    const x0 = Math.round(17 + t * 16);
    const x1 = Math.round(73 - t * 16);
    const z0 = Math.round(15 + t * 4);
    const z1 = Math.round(44 - t * 5);
    const col = y % 4 === 0 ? P.ironMid : P.ironSheet;
    clampBox(g, x0, y, z0, x1, y, z1, col, 'forged_metal');
    g.clearBox(x0 + 2, y, z0 + 2, x1 - 2, y, z1 - 2);
  }
  clampBox(g, 17, 65, 43, 73, 67, 45, P.ironRust, 'forged_metal');

  for (let y = 83; y <= FLUE_TOP_V; y += 1) {
    const isLip = y >= FLUE_TOP_V - 1;
    const pad = isLip ? 1 : 0;
    const col = isLip ? P.ironLight : y % 5 === 0 ? P.ironRust : P.ironDark;
    clampBox(g, 33 - pad, y, 19 - pad, 57 + pad, y, 39 + pad, col, 'forged_metal');
  }

  // Final authoritative carve of TRUE hollow unobstructed vertical draft flue
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V + 2, FLUE_Z1);

  // ---------------------------------------------------------------------------
  // 4. Side-mounted hand-cranked sandstone whetstone & dry-stone water-drip trough
  // ---------------------------------------------------------------------------
  clampBox(g, 79, 32, 22, 111, 43, 58, P.troughStoneDark);
  clampBox(g, 78, 43, 21, 112, 44, 59, P.troughStoneLight);
  g.clearBox(83, 36, 26, 107, 45, 54);
  clampBox(g, 83, 35, 26, 107, 35, 54, P.troughStoneMid);

  clampBox(g, 93, 40, 20, 99, 57, 23, P.ironMid, 'forged_metal');
  clampBox(g, 93, 40, 57, 99, 57, 60, P.ironMid, 'forged_metal');
  clampBox(g, 94, 52, 19, 98, 56, 24, P.brassBright, 'forged_metal');
  clampBox(g, 94, 52, 56, 98, 56, 61, P.brassBright, 'forged_metal');
  clampBox(g, 95, 53, 18, 97, 55, 62, P.ironDark, 'forged_metal');

  const wCx = 96;
  const wCy = 54;
  const wRad = 13;
  for (let y = wCy - wRad; y <= wCy + wRad; y += 1) {
    for (let x = wCx - wRad; x <= wCx + wRad; x += 1) {
      const dist = Math.hypot(x - wCx, y - wCy);
      if (dist <= wRad && dist >= 2.2) {
        const isEdge = dist >= wRad - 1.5;
        const isRing = Math.floor(dist) % 4 === 0;
        const col = isEdge ? P.sandstoneLight : isRing ? P.sandstoneBand : P.sandstoneMid;
        clampBox(g, x, y, 34, x, y, 46, col);
      }
    }
  }
  clampBox(g, wCx - 4, wCy - 4, 32, wCx + 4, wCy + 4, 33, P.ironDark, 'forged_metal');
  clampBox(g, wCx - 4, wCy - 4, 47, wCx + 4, wCy + 4, 48, P.ironDark, 'forged_metal');

  strand(g, [[wCx, wCy, 62], [wCx + 6, wCy + 8, 62]], P.ironLight, 1.1, 'forged_metal');
  clampBox(g, wCx + 5, wCy + 7, 62, wCx + 7, wCy + 9, 71, P.oakGrip);
  clampBox(g, wCx + 5, wCy + 7, 71, wCx + 7, wCy + 9, 72, P.brassDark, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 5. Left-side pleated leather hand-bellows & brass tuyere nozzle (x = 4..20)
  // ---------------------------------------------------------------------------
  clampBox(g, 14, 47, 44, 20, 50, 48, P.brassBright, 'forged_metal');
  clampBox(g, 15, 48, 45, 19, 49, 47, P.brassDark, 'forged_metal');

  for (let x = 4; x <= 14; x += 1) {
    const t = (14 - x) / 10;
    const halfW = Math.round(2 + t * 5);
    const yBot = Math.round(47 - t * 4);
    const yTop = Math.round(50 + t * 6);
    clampBox(g, x, yBot, 46 - halfW, x, yBot + 1, 46 + halfW, P.oakDark);
    clampBox(g, x, yTop - 1, 46 - halfW, x, yTop, 46 + halfW, P.oakWarm);
    if (x >= 7 && x <= 13) {
      const pleatCol = x % 2 === 0 ? P.leatherOxblood : P.leatherDark;
      clampBox(g, x, yBot + 2, 46 - halfW + 1, x, yTop - 2, 46 + halfW - 1, pleatCol);
    }
  }
  clampBox(g, 2, 43, 45, 6, 44, 47, P.oakGrip);
  clampBox(g, 2, 55, 45, 6, 56, 47, P.oakGrip);
  for (const rz of [42, 46, 50]) {
    g.set(9, 54, rz, P.brassBright, 'forged_metal');
  }

  ctx.inspectGrid?.(g, 'root');

  return finish(ITEM_ID, g, { ...ctx, lodLevel: lod }, {
    spec,
    machineSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts,
    kineticMetadata,
    fluidContainers,
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  ITEM_ID,
  entryId,
  spec,
  machineSpec,
  facadePlan,
  interiorMeta,
  facilities,
  kineticParts,
  kineticMetadata,
  fluidContainers,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
