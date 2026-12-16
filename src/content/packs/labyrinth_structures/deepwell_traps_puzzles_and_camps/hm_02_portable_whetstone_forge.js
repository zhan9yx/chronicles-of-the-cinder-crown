/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/hm_02_portable_whetstone_forge.js
 * HM-02 Seat 1 Mastercraft expedition prop module:
 * `c11_trp_portable_whetstone_forge`
 * (深井便携磨灶 / Deepwell Portable Whetstone Forge).
 *
 * Compact expedition field-smithy unit on folding wrought-iron legs:
 * - Grounded at y = 0 on four splayed folding wrought-iron X-frame legs with flat foot
 *   pads, brass pivot bolts, and a lower slatted oak tool tray holding a canvas charcoal
 *   pouch, smithing tongs, and a cross-peen blacksmith hammer.
 * - Riveted iron coal pan holding an unlit ash bed and dark matte charcoal lumps
 *   (ZERO baked fire or smoke voxels!), topped by a collapsible sheet-iron draft hood
 *   and square stub chimney enclosing a TRUE hollow unobstructed vertical draft flue
 *   (`interiorMeta.flueChannels`).
 * - Side-mounted iron bracket carrying a hand-cranked sandstone grinding whetstone with
 *   turned oak crank grip above a recessed dry-stone water-drip trough (ZERO baked
 *   flat liquid water voxels!).
 * - Left-side pleated leather hand-bellows with oak paddles, brass rivets, and brass
 *   tuyere nozzle feeding into the coal pan.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c11_trp_portable_whetstone_forge';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.008; // 0.008m (<= 0.008m V3 small_props_culinary_relics standard)
const DIM_X = 128; // 1.024m
const DIM_Y = 100; // 0.800m
const DIM_Z = 80;  // 0.640m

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

const DRAFT_FLUE_CHANNEL = Object.freeze({
  id: 'portable_forge_sheet_iron_flue',
  kind: 'draft_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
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
  unobstructed: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([]),
  flueChannels: Object.freeze([DRAFT_FLUE_CHANNEL]),
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'portable_whetstone_forge_pan',
      kind: 'portable_field_forge',
      fireboxCenter: localNominal(45, 44, 34),
      flueChannelId: DRAFT_FLUE_CHANNEL.id,
      topOutlet: localNominal(45, FLUE_TOP_V, 29),
      supportsSmithing: true,
      bakedFireVoxels: false,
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

export const atomicSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'portable_whetstone_forge',
  category: 'prop',
  archetype: 'LabyrinthInhabitedStructureBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  mechanismCount: 2,
  bakedFireOrSmoke: false,
  bakedWater: false,
  materials: Object.freeze(['opaque_stone_wood_leather', 'forged_metal', 'brass']),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '深井便携磨灶',
  nameZh: '深井便携磨灶',
  nameEn: 'Deepwell Portable Whetstone Forge',
  lore: '深井探险队随行便携铁匠磨灶，折叠锻铁支腿上托着铆铁炭盘与可折铁皮聚烟罩，罩内贯通中空直立烟道；侧臂架设手摇砂岩磨刀轮与干石滴水槽，配皮革手风箱、火钳、锻锤与炭袋。',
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

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  if (color === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
  } else {
    g.box(ax, ay, az, bx, by, bz, color, mat);
  }
}

export function buildHm02PortableWhetstoneForge(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Rich 25-color expedition field-smithy palette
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
    // Grounded flat wrought-iron foot pads at y = 0..2
    clampBox(g, lx - 3, 0, 12, lx + 3, 2, 18, P.ironDark, 'forged_metal');
    clampBox(g, lx - 3, 0, 62, lx + 3, 2, 68, P.ironDark, 'forged_metal');

    // Crossing X-frame diagonal folding legs from y = 2 up to chassis at y = 39
    for (let y = 2; y <= 39; y += 1) {
      const t = (y - 2) / 37;
      const zA = Math.round(15 + t * 48); // 15 -> 63
      const zB = Math.round(65 - t * 48); // 65 -> 17
      clampBox(g, lx - 1, y, zA - 1, lx + 1, y, zA + 1, P.ironDark, 'forged_metal');
      clampBox(g, lx - 1, y, zB - 1, lx + 1, y, zB + 1, P.ironMid, 'forged_metal');
    }
    // Brass folding hinge pivot bolt at X-frame intersection (y = 20, z = 40)
    clampBox(g, lx - 2, 19, 39, lx + 2, 22, 41, P.brassBright, 'brass');
  }

  // Lower horizontal iron cross-bars & slatted oak tool tray (y = 14..16)
  clampBox(g, 19, 13, 24, 109, 15, 26, P.ironDark, 'forged_metal');
  clampBox(g, 19, 13, 54, 109, 15, 56, P.ironDark, 'forged_metal');
  for (let z = 25; z <= 55; z += 6) {
    clampBox(g, 24, 15, z, 104, 16, z + 3, z % 12 === 1 ? P.oakMid : P.oakWarm);
  }

  // Canvas charcoal pouch sitting on left side of lower tool tray (x = 28..46, y = 17..28, z = 28..50)
  clampBox(g, 29, 17, 30, 45, 25, 48, P.canvasMid);
  clampBox(g, 31, 25, 32, 43, 27, 46, P.canvasLight);
  clampBox(g, 32, 27, 34, 42, 28, 44, P.leatherTan); // leather drawstring tie
  // Matte dark charcoal lumps peeking out of open pouch mouth (NO fire!)
  clampBox(g, 34, 28, 36, 40, 30, 42, P.charcoalBlack);
  clampBox(g, 35, 29, 37, 38, 31, 40, P.charcoalGrey);

  // Forged-iron smithing tongs resting on lower tool tray (x = 54..92, y = 17..19, z = 28..38)
  clampBox(g, 54, 17, 30, 74, 18, 31, P.ironMid, 'forged_metal');
  clampBox(g, 54, 17, 34, 74, 18, 35, P.ironMid, 'forged_metal');
  clampBox(g, 74, 17, 31, 78, 19, 34, P.brassDark, 'brass'); // tongs pivot rivet
  clampBox(g, 78, 17, 30, 90, 18, 32, P.ironLight, 'forged_metal');
  clampBox(g, 78, 17, 33, 90, 18, 35, P.ironLight, 'forged_metal');

  // Cross-peen blacksmith hammer on lower tool tray (x = 58..92, y = 17..21, z = 44..54)
  clampBox(g, 58, 17, 47, 84, 19, 49, P.oakGrip); // oak handle
  clampBox(g, 82, 17, 44, 90, 21, 52, P.ironDark, 'forged_metal'); // hammer head
  clampBox(g, 83, 18, 43, 89, 20, 44, P.ironLight, 'forged_metal'); // striking face

  // ---------------------------------------------------------------------------
  // 2. Riveted iron coal pan, unlit ash bed & charcoal lumps (x = 16..74, y = 38..48)
  // ---------------------------------------------------------------------------
  // Structural wrought-iron chassis rails spanning full width (x = 16..114, y = 38..40)
  clampBox(g, 16, 38, 15, 114, 40, 18, P.ironDark, 'forged_metal');
  clampBox(g, 16, 38, 62, 114, 40, 65, P.ironDark, 'forged_metal');
  clampBox(g, 16, 38, 15, 19, 40, 65, P.ironDark, 'forged_metal');
  clampBox(g, 72, 38, 15, 75, 40, 65, P.ironDark, 'forged_metal');
  clampBox(g, 111, 38, 15, 114, 40, 65, P.ironDark, 'forged_metal');

  // Heavy riveted iron coal pan floor & sloped walls (x = 16..74, z = 14..66, y = 39..48)
  clampBox(g, 16, 39, 14, 74, 41, 66, P.ironDark, 'forged_metal');
  // Four raised iron pan rim walls
  clampBox(g, 16, 42, 14, 74, 48, 17, P.ironMid, 'forged_metal');
  clampBox(g, 16, 42, 63, 74, 48, 66, P.ironMid, 'forged_metal');
  clampBox(g, 16, 42, 14, 19, 48, 66, P.ironMid, 'forged_metal');
  clampBox(g, 71, 42, 14, 74, 48, 66, P.ironMid, 'forged_metal');
  // Rolled top rim edge & brass rivets around coal pan
  clampBox(g, 15, 47, 13, 75, 48, 16, P.ironLight, 'forged_metal');
  clampBox(g, 15, 47, 64, 75, 48, 67, P.ironLight, 'forged_metal');
  for (let rx = 20; rx <= 70; rx += 10) {
    g.set(rx, 45, 66, P.brassBright, 'brass');
    g.set(rx, 45, 14, P.brassBright, 'brass');
  }

  // Clean unlit dark ash bed (y = 42) & matte charcoal chunks at front of pan (z = 44..60, clear of flue z = 22..36!)
  clampBox(g, 20, 42, 18, 70, 42, 62, P.ashGrey);
  const coalChunks = [
    [24, 43, 46, 31, 45, 53, P.charcoalBlack],
    [32, 43, 50, 39, 46, 58, P.charcoalGrey],
    [40, 43, 47, 48, 45, 55, P.charcoalBlack],
    [50, 43, 49, 58, 46, 57, P.charcoalBlack],
    [58, 43, 44, 65, 45, 52, P.charcoalGrey],
    [27, 43, 54, 34, 44, 60, P.charcoalGrey],
  ];
  for (const [x0, y0, z0, x1, y1, z1, col] of coalChunks) {
    clampBox(g, x0, y0, z0, x1, y1, z1, col);
  }

  // ---------------------------------------------------------------------------
  // 3. Collapsible sheet-iron draft hood & stub chimney flue (y = 48..96)
  // ---------------------------------------------------------------------------
  // Rear & side collapsible sheet-iron hood walls (y = 48..66, open on front z > 42 for smithing access)
  clampBox(g, 17, 48, 15, 73, 66, 17, P.ironSheet, 'forged_metal');
  clampBox(g, 17, 48, 15, 19, 66, 44, P.ironSheet, 'forged_metal');
  clampBox(g, 71, 48, 15, 73, 66, 44, P.ironSheet, 'forged_metal');
  // Brass folding hinge knuckles along vertical hood seams
  for (const hy of [52, 62]) {
    clampBox(g, 17, hy, 16, 19, hy + 2, 18, P.brassBright, 'brass');
    clampBox(g, 71, hy, 16, 73, hy + 2, 18, P.brassBright, 'brass');
  }

  // Tapered sheet-iron hood canopy converging from pan walls to stub flue (y = 66..82)
  for (let y = 66; y <= 82; y += 1) {
    const t = (y - 66) / 16;
    const x0 = Math.round(17 + t * 16); // 17 -> 33
    const x1 = Math.round(73 - t * 16); // 73 -> 57
    const z0 = Math.round(15 + t * 4);  // 15 -> 19
    const z1 = Math.round(44 - t * 5);  // 44 -> 39
    const col = y % 4 === 0 ? P.ironMid : P.ironSheet;
    clampBox(g, x0, y, z0, x1, y, z1, col, 'forged_metal');
    // Hollow interior of tapered hood
    g.clearBox(x0 + 2, y, z0 + 2, x1 - 2, y, z1 - 2);
  }
  // Rolled front drip-lip on sheet-iron hood canopy
  clampBox(g, 17, 65, 43, 73, 67, 45, P.ironRust, 'forged_metal');

  // Square sheet-iron stub chimney flue (x = 33..57, z = 19..39, y = 83..96)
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
  // Carved dry-stone water-drip trough cradled under whetstone (x = 79..111, y = 32..44, z = 22..58)
  clampBox(g, 79, 32, 22, 111, 43, 58, P.troughStoneDark);
  clampBox(g, 78, 43, 21, 112, 44, 59, P.troughStoneLight);
  // Carve hollow dry-stone drip basin interior (ZERO baked water voxels!)
  g.clearBox(83, 36, 26, 107, 45, 54);
  clampBox(g, 83, 35, 26, 107, 35, 54, P.troughStoneMid);

  // Vertical forged-iron whetstone yoke brackets rising from chassis rails (x = 93..99, y = 40..57)
  clampBox(g, 93, 40, 20, 99, 57, 23, P.ironMid, 'forged_metal');
  clampBox(g, 93, 40, 57, 99, 57, 60, P.ironMid, 'forged_metal');
  // Brass axle pillow-block bushings at (96, 54, 21) and (96, 54, 58)
  clampBox(g, 94, 52, 19, 98, 56, 24, P.brassBright, 'brass');
  clampBox(g, 94, 52, 56, 98, 56, 61, P.brassBright, 'brass');

  // Forged-iron horizontal whetstone axle along Z (z = 18..62)
  clampBox(g, 95, 53, 18, 97, 55, 62, P.ironDark, 'forged_metal');

  // Thick cylindrical sandstone grinding whetstone (cx = 96, cy = 54, z = 33..47, radius = 13)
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
  // Iron clamping washers gripping sandstone wheel faces
  clampBox(g, wCx - 4, wCy - 4, 32, wCx + 4, wCy + 4, 33, P.ironDark, 'forged_metal');
  clampBox(g, wCx - 4, wCy - 4, 47, wCx + 4, wCy + 4, 48, P.ironDark, 'forged_metal');

  // Forged-iron bent hand-crank arm & turned oak grip protruding on front (+Z) side
  strand(g, [[wCx, wCy, 62], [wCx + 6, wCy + 8, 62]], P.ironLight, 1, 'forged_metal');
  clampBox(g, wCx + 5, wCy + 7, 62, wCx + 7, wCy + 9, 71, P.oakGrip);
  clampBox(g, wCx + 5, wCy + 7, 71, wCx + 7, wCy + 9, 72, P.brassDark, 'brass');

  // ---------------------------------------------------------------------------
  // 5. Left-side pleated leather hand-bellows & brass tuyere nozzle (x = 4..20)
  // ---------------------------------------------------------------------------
  // Brass tuyere nozzle feeding through left coal pan wall (x = 14..20, y = 47..50, z = 44..48)
  clampBox(g, 14, 47, 44, 20, 50, 48, P.brassBright, 'brass');
  clampBox(g, 15, 48, 45, 19, 49, 47, P.brassDark, 'brass');

  // Lower & upper oak bellows boards angled open toward left (-X)
  for (let x = 4; x <= 14; x += 1) {
    const t = (14 - x) / 10; // 0 at nozzle -> 1 at handles
    const halfW = Math.round(2 + t * 5);
    const yBot = Math.round(47 - t * 4);
    const yTop = Math.round(50 + t * 6);
    // Wooden paddles
    clampBox(g, x, yBot, 46 - halfW, x, yBot + 1, 46 + halfW, P.oakDark);
    clampBox(g, x, yTop - 1, 46 - halfW, x, yTop, 46 + halfW, P.oakWarm);
    // Pleated leather accordion gusset between paddles
    if (x >= 7 && x <= 13) {
      const pleatCol = x % 2 === 0 ? P.leatherOxblood : P.leatherDark;
      clampBox(g, x, yBot + 2, 46 - halfW + 1, x, yTop - 2, 46 + halfW - 1, pleatCol);
    }
  }
  // Twin wooden hand-bellows grips extending left (x = 2..6)
  clampBox(g, 2, 43, 45, 6, 44, 47, P.oakGrip);
  clampBox(g, 2, 55, 45, 6, 56, 47, P.oakGrip);
  // Brass upholstery rivets along top bellows paddle
  for (const rz of [42, 46, 50]) {
    g.set(9, 54, rz, P.brassBright, 'brass');
  }

  measureOccupiedBounds(g);

  return finish(ITEM_ID, g, options, {
    spec,
    atomicSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts: [],
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export const build = buildHm02PortableWhetstoneForge;
export default buildHm02PortableWhetstoneForge;
