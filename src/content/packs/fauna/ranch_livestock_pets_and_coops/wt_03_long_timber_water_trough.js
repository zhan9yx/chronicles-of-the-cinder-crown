/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/wt_03_long_timber_water_trough.js
 * Phase 1 Procedural Water Features Mastercraft prop module for WT-03 Seat 3:
 * `c8_rnch_long_timber_water_trough` (长木饮水槽 / Long Timber Water Trough).
 *
 * Hewn-oak ranch livestock watering trough:
 * - Grounded at y = 0 on flat river-stone footing pads and mossy splash gravel.
 * - Notched timber cradle legs with cheek blocks, oak pegs, and longitudinal stretcher beam.
 * - Long dovetailed oak plank trough walls bound by wrought-iron corner straps, rivets,
 *   and under-belly iron tie-bands, enclosing a deep hollow interior timber trough cavity
 *   (zero baked flat water voxels!).
 * - Left-end timber inlet post with forged-iron gooseneck spout, wooden ball-float valve,
 *   and slatted protective float-guard baffle; right-end tapered oak drain bung plug.
 * - Clean recessed dry hollow trough cavity recorded in `fluidContainers` and
 *   gooseneck inlet spout recorded in `fluidSources` (zero baked water voxels).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_rnch_long_timber_water_trough';

const VOXEL_SIZE = 0.008; // 0.008m (<= 0.008m V3 small_props_culinary_relics standard)
const DIM_X = 144; // 1.152m
const DIM_Y = 66;  // 0.528m
const DIM_Z = 62;  // 0.496m

const CX = 72;
const CZ = 31;

const FLOOR_V = 18;
const RIM_V = 44;
const WATER_V = 38.0;

export const facadePlan = Object.freeze({
  a: 14,
  b: 132,
  c: 12,
  d: 50,
  grade: 3,
  plate: 44,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

// Clean recessed hollow main drinking cavity (100% open air inside x=33..126, z=18..44, y=19..44)
const TROUGH_BASIN_CAVITY = Object.freeze({
  id: 'ranch_timber_trough_drinking_basin',
  kind: 'timber_water_trough',
  floorY: r4(FLOOR_V * VOXEL_SIZE),
  bedY: r4(FLOOR_V * VOXEL_SIZE),
  rimY: r4(RIM_V * VOXEL_SIZE),
  lipY: r4(RIM_V * VOXEL_SIZE),
  waterY: r4(WATER_V * VOXEL_SIZE),
  surfaceY: r4(WATER_V * VOXEL_SIZE),
  freeboard: r4((RIM_V - WATER_V) * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 33, y0: FLOOR_V + 1, z0: 18, x1: 126, y1: RIM_V, z1: 44 }),
  min: localNominal(33, FLOOR_V + 1, 18),
  max: localNominal(126, RIM_V, 44),
  liveShaderWater: true,
});

const WATER_BASIN = Object.freeze({
  id: 'long_timber_water_trough_basin',
  kind: 'livestock_water_trough',
  floorY: r4(FLOOR_V * VOXEL_SIZE),
  rimY: r4(RIM_V * VOXEL_SIZE),
  waterY: r4(WATER_V * VOXEL_SIZE),
  freeboard: r4((RIM_V - WATER_V) * VOXEL_SIZE),
  outlet: localNominal(134, 20, CZ),
  cavities: Object.freeze([TROUGH_BASIN_CAVITY]),
  liveShaderWater: true,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'main_basin',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 180,
    rimHeightM: 0.65,
    innerBounds: Object.freeze({
      min: Object.freeze([-0.6, 0.1, -0.25]),
      max: Object.freeze([0.6, 0.6, 0.25]),
    }),
  }),
  Object.freeze({
    id: 'long_timber_water_trough_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 42.1,
    spillRimY: r4(RIM_V * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: r4((73 - CX) * VOXEL_SIZE),
          y: r4(RIM_V * VOXEL_SIZE),
          z: 0,
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r4(29 * VOXEL_SIZE * 0.5),
      }),
      Object.freeze({
        id: 'trough_gooseneck_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: r4((21 - CX) * VOXEL_SIZE),
          y: r4(51 * VOXEL_SIZE),
          z: 0,
        }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: r4(1.5 * VOXEL_SIZE),
      }),
      Object.freeze({
        id: 'trough_drain_bung_outlet',
        kind: 'outlet',
        localPos: Object.freeze({
          x: r4((134 - CX) * VOXEL_SIZE),
          y: r4(20 * VOXEL_SIZE),
          z: 0,
        }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: r4(1.5 * VOXEL_SIZE),
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_trough_water',
    role: 'water_basin',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0, y: 0, z: r4(-0.62) }),
      yaw: 0,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0, y: 0, z: r4(-0.34) }),
      yaw: 0,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0, y: 0, z: r4(-0.68) }),
      yaw: 0,
    }),
  }),
  Object.freeze({
    id: 'sock_trough_drain_plug',
    role: 'drain_plug_control',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: r4(0.86), y: 0, z: 0 }),
      yaw: r4(-Math.PI * 0.5),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: r4(0.62), y: 0, z: 0 }),
      yaw: r4(-Math.PI * 0.5),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: r4(0.92), y: 0, z: 0 }),
      yaw: r4(-Math.PI * 0.5),
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'water_trough_basin',
      kind: 'water',
      socket: 'sock_trough_water',
      at: Object.freeze([0, r4(WATER_V * VOXEL_SIZE), 0]),
    }),
    Object.freeze({
      id: 'control_drain_plug',
      kind: 'control',
      socket: 'sock_trough_drain_plug',
      at: Object.freeze([r4((134 - CX) * VOXEL_SIZE), r4(20 * VOXEL_SIZE), 0]),
    }),
  ]),
});

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'trough_gooseneck_inlet_spout',
    kind: 'water',
    containerId: 'long_timber_water_trough_basin',
    localPos: Object.freeze({
      x: r4((21 - CX) * VOXEL_SIZE),
      y: r4(51 * VOXEL_SIZE),
      z: 0,
    }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: r4(1.5 * VOXEL_SIZE),
    flowRateLs: 0.35,
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([]),
  waterCavities: Object.freeze([TROUGH_BASIN_CAVITY]),
  fluidContainers,
  fluidSources,
});

export const spec = Object.freeze({
  id: entryId,
  name: '长木饮水槽',
  nameZh: '长木饮水槽',
  nameEn: 'Long Timber Water Trough',
  lore: '牧场牲畜饮水用的粗斫橡木长水槽，槽身以燕尾木板拼合、锻铁角箍加固，架设于溪石垫基的缺口木支架上；槽端配有注水铁嘴与木球浮阀，槽底砾石湿润生藓，中空木槽内蓄满清冽泉水。',
  category: 'prop',
  archetype: 'IsekaiRelicAndGuildArtifactBase',
  baseClass: 'IsekaiRelicAndGuildArtifactBase',
  grade: facadePlan.grade,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(140 * VOXEL_SIZE),
  footprintD: r3(58 * VOXEL_SIZE),
  totalHeightM: r3(62 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  fluidContainers,
  fluidSources,
  tags: Object.freeze(['ranch', 'prop', 'water_trough', 'timber', 'livestock', 'water_feature']),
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'timber') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function buildRiverStonePad(g, cx, cz, rx, rz, h, P) {
  for (let y = 0; y <= h; y += 1) {
    const shrink = y === h ? 2 : y === h - 1 ? 1 : 0;
    const ex = Math.max(2, rx - shrink);
    const ez = Math.max(2, rz - shrink);
    for (let z = cz - ez; z <= cz + ez; z += 1) {
      for (let x = cx - ex; x <= cx + ex; x += 1) {
        const nx = (x - cx) / ex;
        const nz = (z - cz) / ez;
        if (nx * nx + nz * nz <= 1.04) {
          const c = y === h ? P.riverStoneLight : (x + z) % 7 === 0 ? P.riverStoneDark : P.riverStoneMid;
          g.set(x, y, z, c, 'stone');
        }
      }
    }
  }
}

function buildCradleAssembly(g, xMid, P) {
  // Flat river-stone pads under front & rear feet (grounded at y = 0)
  buildRiverStonePad(g, xMid, 12, 9, 7, 3, P);
  buildRiverStonePad(g, xMid, 50, 9, 7, 3, P);

  // Heavy timber sill beam spanning Z across both stone pads
  clampBox(g, xMid - 4, 3, 7, xMid + 4, 7, 55, P.oakDark);
  clampBox(g, xMid - 3, 7, 8, xMid + 3, 8, 54, P.oakMid);

  // Notched vertical cradle uprights & angled saddle cheek blocks
  clampBox(g, xMid - 4, 8, 9, xMid + 4, 17, 17, P.oakMid);
  clampBox(g, xMid - 4, 8, 45, xMid + 4, 17, 53, P.oakMid);

  // Inner saddle crossbeam supporting trough underside at y = 11..14
  clampBox(g, xMid - 4, 10, 15, xMid + 4, 14, 47, P.oakDark);

  // Outer angled cheek blocks hugging trough lower walls (y = 14..23)
  clampBox(g, xMid - 4, 14, 8, xMid + 4, 21, 13, P.oakHeart);
  clampBox(g, xMid - 3, 21, 10, xMid + 3, 24, 13, P.oakLight);
  clampBox(g, xMid - 4, 14, 49, xMid + 4, 21, 54, P.oakHeart);
  clampBox(g, xMid - 3, 21, 49, xMid + 3, 24, 52, P.oakLight);

  // Oak dowels & mortise wedges protruding on outer faces
  clampBox(g, xMid - 5, 11, 12, xMid + 5, 13, 14, P.oakPeg);
  clampBox(g, xMid - 5, 11, 48, xMid + 5, 13, 50, P.oakPeg);
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const isOptsObj = idOrOpts !== null && typeof idOrOpts === 'object';
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const opts = isOptsObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: ['timber', 'stone', 'iron', 'foliage'],
  });

  // Rich 24-color palette across weathered hewn oak, wet waterline oak, wrought iron, river stone, gravel, moss
  const P = {
    oakLight: 0xa98258,
    oakMid: 0x8d6741,
    oakWarm: 0x9b7249,
    oakHeart: 0x7a5534,
    oakDark: 0x624327,
    oakEndGrain: 0x543820,
    oakWeathered: 0xb69672,
    oakPeg: 0xc29e70,
    oakWetMid: 0x4f3a26,
    oakWetDark: 0x3e2d1e,
    oakFloat: 0xb9854c,
    oakFloatBand: 0x87582c,
    ironDark: 0x2c2f33,
    ironMid: 0x43484e,
    ironHighlight: 0x616870,
    ironRust: 0x6f432b,
    riverStoneLight: 0x8b8e8b,
    riverStoneMid: 0x6c716e,
    riverStoneDark: 0x505553,
    gravelLight: 0x99958b,
    gravelMid: 0x77736a,
    gravelDark: 0x5b5851,
    mossBright: 0x5a7f3c,
    mossMid: 0x45662d,
    mossDeep: 0x314a20,
    lichenPale: 0x8e9b68,
  };

  // ---------------------------------------------------------------------------
  // 1. Mossy splash gravel apron & river stones grounded at y = 0
  // ---------------------------------------------------------------------------
  const gravelPatches = [
    // [x0, z0, x1, z1, h, color]
    [4, 24, 14, 38, 1, P.gravelMid],
    [16, 4, 48, 22, 0, P.gravelDark],
    [18, 40, 50, 58, 0, P.gravelDark],
    [52, 6, 94, 56, 0, P.gravelMid],
    [96, 4, 134, 22, 0, P.gravelDark],
    [94, 40, 132, 58, 0, P.gravelDark],
    [126, 22, 141, 40, 1, P.gravelMid],
    [10, 14, 24, 48, 0, P.gravelLight],
    [60, 2, 86, 8, 0, P.gravelLight],
    [62, 54, 88, 59, 0, P.gravelLight],
  ];
  for (const [x0, z0, x1, z1, h, c] of gravelPatches) {
    clampBox(g, x0, 0, z0, x1, h, z1, c, 'stone');
  }

  // Scattered splash pebbles & mossy turf tufts around the trough perimeter
  const pebbles = [
    [14, 8, 17, 11, 1, P.riverStoneLight],
    [22, 5, 25, 7, 1, P.gravelLight],
    [50, 9, 55, 13, 1, P.riverStoneMid],
    [64, 5, 69, 9, 1, P.riverStoneLight],
    [79, 52, 84, 56, 1, P.riverStoneMid],
    [92, 6, 96, 10, 1, P.gravelLight],
    [122, 8, 127, 12, 1, P.riverStoneMid],
    [134, 27, 139, 34, 2, P.riverStoneDark],
    [136, 36, 140, 40, 1, P.riverStoneLight],
    [5, 40, 9, 44, 1, P.riverStoneMid],
  ];
  for (const [x0, z0, x1, z1, h, c] of pebbles) {
    clampBox(g, x0, 0, z0, x1, h, z1, c, 'stone');
  }

  // Damp moss cushions near stone footings and drip zones
  const mossSpots = [
    [13, 21, 19, 25, 1, P.mossBright],
    [12, 37, 18, 42, 1, P.mossMid],
    [26, 17, 34, 21, 1, P.mossDeep],
    [41, 46, 48, 51, 1, P.mossBright],
    [66, 10, 74, 14, 1, P.mossMid],
    [82, 47, 90, 52, 1, P.mossDeep],
    [100, 17, 107, 21, 1, P.mossMid],
    [126, 25, 133, 30, 1, P.mossBright],
    [128, 33, 134, 38, 1, P.mossDeep],
    [54, 48, 60, 52, 1, P.lichenPale],
  ];
  for (const [x0, z0, x1, z1, h, c] of mossSpots) {
    clampBox(g, x0, 0, z0, x1, h, z1, c, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 2. Notched timber cradle legs & longitudinal stretcher beam
  // ---------------------------------------------------------------------------
  buildCradleAssembly(g, 34, P);
  buildCradleAssembly(g, 110, P);

  // Longitudinal stretcher beam & tusk tenons linking left & right cradles
  clampBox(g, 30, 8, 28, 114, 12, 34, P.oakDark);
  clampBox(g, 36, 12, 29, 108, 12, 33, P.oakMid);
  // Tusk wedges locking the stretcher outside each cradle
  clampBox(g, 26, 7, 30, 28, 13, 32, P.oakPeg);
  clampBox(g, 116, 7, 30, 118, 13, 32, P.oakPeg);

  // ---------------------------------------------------------------------------
  // 3. Long hewn-oak trough body with dovetailed corners & hollow interior
  // ---------------------------------------------------------------------------
  // Thick plank bottom (y = 14..18); upper interior bed darkened by water soak
  clampBox(g, 14, 14, 13, 132, 16, 49, P.oakDark);
  clampBox(g, 14, 17, 13, 132, 17, 49, P.oakWetDark);
  clampBox(g, 18, 18, 16, 128, 18, 46, P.oakWetMid);
  // Subtle damp plank seams along the interior floor bed
  clampBox(g, 19, 18, 25, 127, 18, 25, P.oakWetDark);
  clampBox(g, 19, 18, 36, 127, 18, 36, P.oakWetDark);

  // Horizontal plank courses for front (z = 12..16) and rear (z = 46..50) side walls
  const plankCourses = [
    [18, 24, P.oakDark, P.oakWetDark],
    [25, 31, P.oakHeart, P.oakWetMid],
    [32, 37, P.oakMid, P.oakWetMid],
    [38, 42, P.oakWarm, P.oakHeart],
    [43, 44, P.oakWeathered, P.oakLight],
  ];
  for (const [y0, y1, extCol, intCol] of plankCourses) {
    // Front wall (z = 12..16)
    clampBox(g, 14, y0, 12, 132, y1, 14, extCol);
    clampBox(g, 17, y0, 15, 129, y1, 16, intCol);
    // Rear wall (z = 46..50)
    clampBox(g, 14, y0, 48, 132, y1, 50, extCol);
    clampBox(g, 17, y0, 46, 129, y1, 47, intCol);
    // Left end wall (x = 14..18)
    clampBox(g, 14, y0, 13, 16, y1, 49, extCol);
    clampBox(g, 17, y0, 16, 18, y1, 46, intCol);
    // Right end wall (x = 128..132)
    clampBox(g, 130, y0, 13, 132, y1, 49, extCol);
    clampBox(g, 128, y0, 16, 129, y1, 46, intCol);
  }

  // Slightly overhanging beveled oak rim coping (y = 43..44)
  clampBox(g, 13, 43, 11, 133, 44, 15, P.oakWeathered);
  clampBox(g, 13, 43, 47, 133, 44, 51, P.oakWeathered);
  clampBox(g, 13, 43, 15, 17, 44, 47, P.oakLight);
  clampBox(g, 129, 43, 15, 133, 44, 47, P.oakLight);
  // Livestock wear / pale rubbed edge along front lip
  clampBox(g, 42, 44, 12, 108, 44, 14, P.oakPeg);

  // Interlocking dovetail corner pins (alternating end-grain teeth at all 4 corners)
  for (let y = 19; y <= 41; y += 5) {
    const isPin = ((y - 19) / 5) % 2 === 0;
    const col = isPin ? P.oakEndGrain : P.oakLight;
    clampBox(g, 13, y, 12, 15, y + 2, 15, col);
    clampBox(g, 13, y, 47, 15, y + 2, 50, col);
    clampBox(g, 131, y, 12, 133, y + 2, 15, col);
    clampBox(g, 131, y, 47, 133, y + 2, 50, col);
  }

  // Subtle damp moss streaks clinging to lower exterior plank seams
  clampBox(g, 48, 18, 11, 56, 22, 12, P.mossMid, 'foliage');
  clampBox(g, 50, 23, 11, 54, 25, 12, P.mossBright, 'foliage');
  clampBox(g, 88, 18, 50, 97, 23, 51, P.mossDeep, 'foliage');
  clampBox(g, 90, 24, 50, 95, 26, 51, P.mossMid, 'foliage');
  clampBox(g, 129, 19, 27, 133, 25, 35, P.oakWetDark);
  clampBox(g, 132, 16, 29, 133, 19, 33, P.mossBright, 'foliage');

  // Tapered oak drain bung plug on right end wall (x = 132..135, y = 19..22, z = 29..33)
  clampBox(g, 132, 19, 29, 134, 22, 33, P.oakEndGrain);
  clampBox(g, 135, 20, 30, 136, 21, 32, P.oakPeg);

  // ---------------------------------------------------------------------------
  // 4. Wrought-iron corner straps, rivets & under-belly tie-bands
  // ---------------------------------------------------------------------------
  const ironBandsY = [22, 38];
  for (const by of ironBandsY) {
    // 4 L-shaped wrought-iron corner straps wrapping corners
    // Front-left
    clampBox(g, 13, by, 11, 24, by + 2, 12, P.ironDark, 'iron');
    clampBox(g, 13, by, 11, 14, by + 2, 22, P.ironDark, 'iron');
    // Rear-left
    clampBox(g, 13, by, 50, 24, by + 2, 51, P.ironDark, 'iron');
    clampBox(g, 13, by, 40, 14, by + 2, 51, P.ironDark, 'iron');
    // Front-right
    clampBox(g, 122, by, 11, 133, by + 2, 12, P.ironDark, 'iron');
    clampBox(g, 132, by, 11, 133, by + 2, 22, P.ironDark, 'iron');
    // Rear-right
    clampBox(g, 122, by, 50, 133, by + 2, 51, P.ironDark, 'iron');
    clampBox(g, 132, by, 40, 133, by + 2, 51, P.ironDark, 'iron');

    // Raised iron rivets & slight rust accents along each strap
    const rivetPts = [
      [17, by + 1, 11], [22, by + 1, 11], [13, by + 1, 17], [13, by + 1, 21],
      [17, by + 1, 51], [22, by + 1, 51], [13, by + 1, 45], [13, by + 1, 41],
      [124, by + 1, 11], [129, by + 1, 11], [133, by + 1, 17], [133, by + 1, 21],
      [124, by + 1, 51], [129, by + 1, 51], [133, by + 1, 45], [133, by + 1, 41],
    ];
    for (const [rx, ry, rz] of rivetPts) {
      g.set(rx, ry, rz, P.ironHighlight, 'iron');
    }
  }

  // Two wrought-iron under-belly tie-bands wrapping trough at x = 58..60 and x = 86..88
  for (const bx of [58, 86]) {
    clampBox(g, bx, 13, 12, bx + 2, 14, 50, P.ironMid, 'iron');
    clampBox(g, bx, 14, 11, bx + 2, 42, 12, P.ironMid, 'iron');
    clampBox(g, bx, 14, 50, bx + 2, 42, 51, P.ironMid, 'iron');
    // Bolt heads on top of tie-bands
    clampBox(g, bx, 40, 11, bx + 2, 41, 11, P.ironRust, 'iron');
    clampBox(g, bx, 40, 51, bx + 2, 41, 51, P.ironRust, 'iron');
  }

  // ---------------------------------------------------------------------------
  // 5. Left-end inlet standpipe, gooseneck spout & wooden ball-float valve
  // ---------------------------------------------------------------------------
  // Flat river-stone footing for inlet post (grounded at y = 0)
  buildRiverStonePad(g, 8, CZ, 6, 7, 2, P);

  // Weathered timber standpipe post backing the iron riser
  clampBox(g, 4, 2, CZ - 3, 9, 55, CZ + 3, P.oakDark);
  clampBox(g, 5, 55, CZ - 2, 8, 56, CZ + 2, P.oakWeathered);

  // Iron clamping collars holding the supply pipe to the post
  clampBox(g, 3, 20, CZ - 4, 11, 22, CZ + 4, P.ironMid, 'iron');
  clampBox(g, 3, 44, CZ - 4, 11, 46, CZ + 4, P.ironMid, 'iron');

  // Forged-iron vertical supply riser & gooseneck spout arching over left rim
  clampBox(g, 9, 1, CZ - 2, 12, 59, CZ + 2, P.ironDark, 'iron');
  clampBox(g, 10, 58, CZ - 2, 22, 61, CZ + 2, P.ironMid, 'iron');
  // Spout downturned nozzle lip over the left valve bay (x = 19..23, y = 51..58)
  clampBox(g, 19, 52, CZ - 2, 23, 59, CZ + 2, P.ironDark, 'iron');
  clampBox(g, 20, 51, CZ - 1, 22, 52, CZ + 1, P.ironHighlight, 'iron');
  // Rust collar at valve pivot
  clampBox(g, 15, 57, CZ - 2, 18, 60, CZ + 2, P.ironRust, 'iron');

  // Wooden ball-float valve inside left valve bay (x = 22..28, y = 35..41, z = 28..34)
  // Forged-iron float arm linking spout valve pivot down to wooden ball-float
  strand(
    g,
    [
      [18, 56, CZ],
      [20, 49, CZ],
      [23, 44, CZ],
      [25, 41, CZ],
    ],
    P.ironHighlight,
    0,
    'iron',
  );

  // Carved wooden ball-float resting right on the waterline (WATER_V = 38)
  const floatCx = 25;
  const floatCy = 38;
  const floatCz = CZ;
  for (let y = floatCy - 3; y <= floatCy + 3; y += 1) {
    for (let z = floatCz - 3; z <= floatCz + 3; z += 1) {
      for (let x = floatCx - 3; x <= floatCx + 3; x += 1) {
        const d2 = (x - floatCx) ** 2 + (y - floatCy) ** 2 + (z - floatCz) ** 2;
        if (d2 <= 10.5) {
          const isBand = Math.abs(y - floatCy) <= 0;
          g.set(x, y, z, isBand ? P.oakFloatBand : P.oakFloat, 'timber');
        }
      }
    }
  }
  // Iron eye-ring atop wooden float ball
  g.set(floatCx, floatCy + 4, floatCz, P.ironMid, 'iron');

  // Protective slatted oak float-guard baffle at x = 30..31 separating valve bay from drinking basin
  // Side cleats + horizontal guard rails with open water-pass slots
  clampBox(g, 30, 19, 17, 31, 43, 19, P.oakHeart);
  clampBox(g, 30, 19, 43, 31, 43, 45, P.oakHeart);
  clampBox(g, 30, 25, 18, 31, 27, 44, P.oakWetMid);
  clampBox(g, 30, 33, 18, 31, 35, 44, P.oakMid);
  clampBox(g, 30, 41, 18, 31, 43, 44, P.oakLight);

  // ---------------------------------------------------------------------------
  // 6. Finalize dry watertight timber trough shell with pure fluidContainers & fluidSources
  // ---------------------------------------------------------------------------
  measureOccupiedBounds(g);
  opts?.inspectGrid?.(g, 'root');
  const handle = finish(resolvedId, g, { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 }, {
    spec,
    facadePlan,
    interiorMeta,
    fluidContainers,
    fluidSources,
    interactionSockets,
    atomicSpec,
    kineticParts: [],
    groundOffsetY: 0,
  });
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const buildVisual = build;

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  fluidContainers,
  fluidSources,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
};
