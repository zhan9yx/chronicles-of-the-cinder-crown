/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/wt_02_windlass_street_well.js
 * Skill 15 Mastercraft Phase 1 dry-container module (Blueprint 402B):
 * `c10_urb_windlass_street_well` (辘轳街石井 / Timber-Windlass Cobble Street Well).
 *
 * Urban cobblestone windlass street well architecture:
 * - Grounded mossy cobblestone splash apron at y = 0 with dressed stone curbing and a
 *   carved south drainage groove.
 * - Circular cobbled masonry street wellhead with overhanging bevelled bluestone coping
 *   and a deep recessed watertight hollow stone shaft (zero baked water voxels; declared
 *   as dry-container pure data via `fluidContainers` and `fluidSources`).
 * - Twin mortised oak A-frame roof posts with diagonal braces supporting a steep clay-tile
 *   gable well-roof with exposed rafter tails and terracotta ridge tiles.
 * - Turned wooden windlass crank roller (`kineticMetadata`) with forged-iron hand crank,
 *   coiled hemp rope, and a hanging iron-banded oak water bucket suspended over the shaft.
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_windlass_street_well';

const VOXEL_SIZE = 0.018; // <= 0.02m furnishings_and_interiors standard
const DIM_X = 104; // 1.872m
const DIM_Y = 144; // 2.592m
const DIM_Z = 104; // 1.872m

const CX = 52;
const CZ = 52;
const FLOOR_VY = 10;
const WATER_VY = 26;
const RIM_VY = 44;
const WINDLASS_VY = 76;

export const facadePlan = Object.freeze({
  a: 24,
  b: 80,
  c: 24,
  d: 80,
  grade: 6,
  plate: 100,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 4..99 (cx = 52), z = 4..99 (cz = 52), y = 0..135 (minY = 0)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const localVec = (x, y, z) =>
  Object.freeze({
    x: r4((x - CX) * VOXEL_SIZE),
    y: r4(y * VOXEL_SIZE),
    z: r4((z - CZ) * VOXEL_SIZE),
  });

const WELL_SHAFT_CAVITY = Object.freeze({
  id: 'cobble_street_well_shaft',
  kind: 'masonry_well_shaft',
  bedY: r4(FLOOR_VY * VOXEL_SIZE),
  lipY: r4(RIM_VY * VOXEL_SIZE),
  surfaceY: r4(WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 40, y0: FLOOR_VY, z0: 40, x1: 64, y1: RIM_VY - 1, z1: 64 }),
  min: localPos(40, FLOOR_VY, 40),
  max: localPos(65, RIM_VY, 65),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'cobble_street_well_shaft',
    closedShell: true,
    initialMass: 0,
    capacityL: 197,
    spillRimY: r4(RIM_VY * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'well_mouth_open_top',
        kind: 'open_top',
        localPos: localVec(CX, RIM_VY, CZ),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r3(17.8 * VOXEL_SIZE),
      }),
      Object.freeze({
        id: 'well_aquifer_inlet',
        kind: 'inlet',
        localPos: localVec(CX, FLOOR_VY, CZ),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r3(13 * VOXEL_SIZE),
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'street_well_aquifer_spring',
    kind: 'well_aquifer',
    fluidKind: 'water',
    targetContainerId: 'cobble_street_well_shaft',
    localPos: localVec(CX, FLOOR_VY, CZ),
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    radiusM: r3(13 * VOXEL_SIZE),
    flowRateLs: 0.35,
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((RIM_VY - FLOOR_VY) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  waterCavities: Object.freeze([WELL_SHAFT_CAVITY]),
  fluidContainers,
  fluidSources,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'water_feature',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_well_rim_south',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.12 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: r4(RIM_VY * VOXEL_SIZE), z: 0.52 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.22 }) }),
    }),
    Object.freeze({
      id: 'sock_windlass_crank_east',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.96, y: 0, z: 0.28 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.64, y: r4(WINDLASS_VY * VOXEL_SIZE), z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.08, y: 0, z: 0.34 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'windlass_well_draw',
      kind: 'water',
      socket: 'sock_well_rim_south',
      at: Object.freeze([0, r4(RIM_VY * VOXEL_SIZE), 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'windlass_crank_control',
      kind: 'control',
      socket: 'sock_windlass_crank_east',
      at: Object.freeze([r4((86 - CX) * VOXEL_SIZE), r4(WINDLASS_VY * VOXEL_SIZE), 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'well_coping_bucket_surface',
      kind: 'surface',
      socket: 'sock_well_rim_south',
      at: Object.freeze([0, r4((RIM_VY + 1) * VOXEL_SIZE), r4(22 * VOXEL_SIZE)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['wooden_bucket', 'pitcher', 'cup', 'mug', 'lantern_small']),
      clearanceM: Object.freeze([0.34, 0.38, 0.34]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '辘轳街石井',
  nameZh: '辘轳街石井',
  nameEn: 'Timber-Windlass Cobble Street Well',
  lore: '街角青卵石砌筑的圆形深筒古井，井沿覆琢面青石压顶，双柱人字橡木井架托起红陶瓦坡顶，横架木辘轳卷绕麻绳并悬铁箍橡木水桶，井周铺生苔散水坪与排水石槽。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'kingdom_morningstar',
  grade: facadePlan.grade,
  footprintW: r3(96 * VOXEL_SIZE),
  footprintD: r3(96 * VOXEL_SIZE),
  totalHeightM: r3(136 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  fluidContainers,
  fluidSources,
  tags: Object.freeze(['urban_street', 'furnishing', 'well', 'windlass', 'water_feature']),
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
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

export function build(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    cobbleDark: coarsePaint('ashlar', 0x52565c, 4),
    cobbleMid: coarsePaint('ashlar', 0x747980, 4),
    cobbleWarm: coarsePaint('ashlar', 0x8f897d, 4),
    wellStoneA: coarsePaint('ashlar', 0x7d838a, 4),
    wellStoneB: coarsePaint('ashlar', 0x656c75, 4),
    bluestoneCoping: 0xaab2ba,
    bluestoneBright: 0xc4cbd1,
    shaftDark: 0x3b4047,
    mossA: 0x45633e,
    mossB: 0x5b7d4e,
    oakDark: coarsePaint('timber', 0x4b321e, 4),
    oakDarkFlat: 0x4b321e,
    oakWarm: coarsePaint('timber', 0x785030, 4),
    oakWarmFlat: 0x785030,
    oakTurned: 0x996a41,
    bucketOak: 0x8c5e38,
    hempRopeA: 0xc9ae79,
    hempRopeB: 0xa68b58,
    clayTileA: coarsePaint('tile', 0xb34f34, 4),
    clayTileB: coarsePaint('tile', 0xc96344, 4),
    clayRidge: 0x8a3822,
    ironDark: 0x262b30,
    ironMid: 0x3c434a,
    bronze: 0xc79540,
  };

  // =========================================================================
  // 1. GROUNDED MOSSY COBBLE SPLASH APRON & DRAINAGE GROOVE (y = 0..6)
  // =========================================================================
  // Grounded octagonal/square cobble apron spanning x = 4..99 (96 vx), z = 4..99 (96 vx)
  clampBox(g, 4, 0, 16, 99, 3, 87, P.cobbleDark);
  clampBox(g, 16, 0, 4, 87, 3, 99, P.cobbleDark);
  clampBox(g, 10, 4, 10, 93, 5, 93, P.cobbleMid);
  // Subtle circular dressed cobble ring around the wellhead base
  for (let dz = -38; dz <= 38; dz += 1) {
    for (let dx = -38; dx <= 38; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r <= 38 && r >= 27) {
        const mossy = ((dx * 7 + dz * 11) & 15) === 0 && r < 33;
        clampBox(g, CX + dx, 5, CZ + dz, CX + dx, 5, CZ + dz, mossy ? P.mossA : P.cobbleWarm);
      }
    }
  }
  // Carved south stone drainage groove running out to z = 99
  clampBox(g, CX - 4, 4, 78, CX + 4, 5, 99, P.wellStoneB);
  g.clearBox(CX - 2, 5, 79, CX + 2, 6, 99);

  // =========================================================================
  // 2. CIRCULAR COBBLED STONE WELLHEAD & DEEP HOLLOW MASONRY SHAFT (y = 6..44)
  // =========================================================================
  // Build circular masonry wellhead cylinder (outerR = 26, innerR = 18, y = 6..42)
  for (let dz = -29; dz <= 29; dz += 1) {
    for (let dx = -29; dx <= 29; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r <= 26.2 && r >= 17.8) {
        for (let y = 6; y <= 41; y += 1) {
          const course = Math.floor(y / 5) % 2 === 0;
          const mossHit = y <= 13 && r > 24.5 && ((dx + dz + y) % 7 === 0);
          const col = mossHit ? P.mossB : course ? P.wellStoneA : P.wellStoneB;
          clampBox(g, CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, col);
        }
      } else if (r < 17.8) {
        // Deep hollow shaft bottom stone floor bed at y = 6..9 (ZERO baked water above y = 9!)
        clampBox(g, CX + dx, 6, CZ + dz, CX + dx, FLOOR_VY - 1, CZ + dz, P.shaftDark);
      }
      // Overhanging bevelled bluestone coping rim crowning the wellhead (y = 42..44)
      if (r <= 29 && r >= 17.2) {
        clampBox(g, CX + dx, 42, CZ + dz, CX + dx, 43, CZ + dz, P.bluestoneCoping);
        if (r <= 28 && r >= 18) {
          clampBox(g, CX + dx, RIM_VY, CZ + dz, CX + dx, RIM_VY, CZ + dz, P.bluestoneBright);
        }
      }
    }
  }

  // =========================================================================
  // 3. TWIN OAK A-FRAME ROOF POSTS & CLAY-TILE GABLE WELL-ROOF (y = 42..135)
  // =========================================================================
  // Heavy mortised oak side posts rising from West (x = 26) & East (x = 78) rim sockets
  for (const px of [26, 78]) {
    // Dressed stone socket collar on wellhead rim
    clampBox(g, px - 4, 42, CZ - 4, px + 4, 47, CZ + 4, P.bluestoneCoping);
    // Vertical oak post (y = 48..100)
    clampBox(g, px - 3, 48, CZ - 3, px + 3, 100, CZ + 3, P.oakWarm);
    // Forged-iron collar straps & windlass axle bearing blocks
    clampBox(g, px - 4, 52, CZ - 4, px + 4, 53, CZ + 4, P.ironDark, 'forged_metal');
    clampBox(g, px - 4, WINDLASS_VY - 2, CZ - 4, px + 4, WINDLASS_VY + 2, CZ + 4, P.ironMid, 'forged_metal');
    // Diagonal A-frame stabilizer struts flanking each post fore & aft
    strand(g, [[px, 46, CZ - 14], [px, 68, CZ - 2]], P.oakDarkFlat, 1.5);
    strand(g, [[px, 46, CZ + 14], [px, 68, CZ + 2]], P.oakDarkFlat, 1.5);
    // Upper diagonal knee braces supporting the gable roof tie-beam
    const inward = px < CX ? 1 : -1;
    strand(g, [[px, 84, CZ], [px + inward * 12, 98, CZ]], P.oakDarkFlat, 1.4);
  }
  // Horizontal oak roof plate & tie-beams (y = 97..101)
  clampBox(g, 20, 97, CZ - 3, 84, 101, CZ + 3, P.oakDarkFlat);
  clampBox(g, 20, 98, 26, 84, 100, 29, P.oakDarkFlat);
  clampBox(g, 20, 98, 75, 84, 100, 78, P.oakDarkFlat);
  // Gable end A-frame timber trusses on West (x = 26) and East (x = 78)
  for (const px of [26, 78]) {
    strand(g, [[px, 99, 24], [px, 130, CZ]], P.oakDarkFlat, 1.6);
    strand(g, [[px, 99, 80], [px, 130, CZ]], P.oakDarkFlat, 1.6);
    clampBox(g, px - 1, 101, CZ - 1, px + 1, 129, CZ + 1, P.oakWarmFlat);
  }

  // Steep Pitched Clay-Tile Gable Well-Roof (x = 12..92, z = 14..90, y = 98..134)
  for (let z = 14; z <= 90; z += 1) {
    const dz = Math.abs(z - CZ);
    const t = dz / 38;
    const h = 98 + Math.round(34 * Math.max(0, 1 - t));
    for (let x = 12; x <= 92; x += 1) {
      const rib = Math.floor(x / 5) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(96, h - 2), z, x, h + rib, z, rib ? P.clayTileA : P.clayTileB);
    }
  }
  // Terracotta ridge crest tiles & bronze gable finials reaching y = 135
  clampBox(g, 11, 131, CZ - 2, 93, 133, CZ + 2, P.clayRidge);
  for (const fx of [13, 52, 91]) {
    clampBox(g, fx - 1, 134, CZ - 1, fx + 1, 135, CZ + 1, P.bronze, 'forged_metal');
  }

  // =========================================================================
  // 4. TURNED WOODEN WINDLASS ROLLER, COILED HEMP ROPE & HANGING OAK BUCKET
  // =========================================================================
  // Turned cylindrical oak windlass drum (x = 30..74, y = WINDLASS_VY-3..+3, z = CZ-3..+3)
  clampBox(g, 30, WINDLASS_VY - 3, CZ - 2, 74, WINDLASS_VY + 3, CZ + 2, P.oakTurned);
  clampBox(g, 30, WINDLASS_VY - 2, CZ - 3, 74, WINDLASS_VY + 2, CZ + 3, P.oakTurned);
  // Forged-iron end-ferrules & axle spindle running through both posts
  clampBox(g, 24, WINDLASS_VY - 1, CZ - 1, 80, WINDLASS_VY + 1, CZ + 1, P.ironDark, 'forged_metal');
  clampBox(g, 30, WINDLASS_VY - 3, CZ - 3, 32, WINDLASS_VY + 3, CZ + 3, P.ironMid, 'forged_metal');
  clampBox(g, 72, WINDLASS_VY - 3, CZ - 3, 74, WINDLASS_VY + 3, CZ + 3, P.ironMid, 'forged_metal');
  // S-curved forged-iron & wooden hand crank on East post (x = 80..90)
  clampBox(g, 80, WINDLASS_VY - 1, CZ - 1, 83, WINDLASS_VY + 9, CZ + 1, P.ironDark, 'forged_metal');
  clampBox(g, 83, WINDLASS_VY + 7, CZ - 1, 90, WINDLASS_VY + 9, CZ + 1, P.oakTurned);
  clampBox(g, 90, WINDLASS_VY + 7, CZ - 1, 91, WINDLASS_VY + 9, CZ + 1, P.bronze, 'forged_metal');

  // Coiled hemp rope wrapped around windlass center (x = 44..60) & vertical drop line to bucket
  for (let rx = 44; rx <= 60; rx += 2) {
    const col = ((rx - 44) / 2) % 2 === 0 ? P.hempRopeA : P.hempRopeB;
    clampBox(g, rx, WINDLASS_VY - 4, CZ - 3, rx + 1, WINDLASS_VY + 4, CZ + 3, col);
    clampBox(g, rx, WINDLASS_VY - 3, CZ - 4, rx + 1, WINDLASS_VY + 3, CZ + 4, col);
  }
  // Vertical hemp drop rope descending to the bucket bail at y = 59
  clampBox(g, CX, 59, CZ, CX + 1, WINDLASS_VY - 4, CZ + 1, P.hempRopeA);

  // Hanging iron-banded oak water bucket suspended cleanly above the wellhead (y = 45..58)
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r <= 5.8 && r >= 4.2) {
        clampBox(g, CX + dx, 46, CZ + dz, CX + dx, 55, CZ + dz, P.bucketOak);
      } else if (r < 4.2) {
        clampBox(g, CX + dx, 46, CZ + dz, CX + dx, 47, CZ + dz, P.oakDarkFlat);
      }
      // Two forged-iron barrel hoops encircling the oak bucket
      if (r <= 6.2 && r >= 5.2) {
        clampBox(g, CX + dx, 48, CZ + dz, CX + dx, 49, CZ + dz, P.ironDark, 'forged_metal');
        clampBox(g, CX + dx, 53, CZ + dz, CX + dx, 54, CZ + dz, P.ironDark, 'forged_metal');
      }
    }
  }
  // Curved forged-iron bucket bail handle meeting the drop rope at y = 59
  clampBox(g, CX - 6, 55, CZ, CX - 5, 58, CZ + 1, P.ironMid, 'forged_metal');
  clampBox(g, CX + 5, 55, CZ, CX + 6, 58, CZ + 1, P.ironMid, 'forged_metal');
  clampBox(g, CX - 5, 58, CZ, CX + 5, 59, CZ + 1, P.ironMid, 'forged_metal');

  // Re-assert 100% open recessed hollow masonry well shaft cavity (ZERO baked water!)
  g.clearBox(40, FLOOR_VY, 40, 64, RIM_VY - 1, 64);

  // =========================================================================
  // 5. LOCAL WORLD-SPACE MAPPING FOR `kineticMetadata`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const kineticParts = Object.freeze([]);
  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'windlass_crank_roller',
      kind: 'rotating_windlass',
      pivot: local(CX, WINDLASS_VY, CZ),
      axis: Object.freeze([1, 0, 0]),
      maxAngleRad: r4(Math.PI * 2),
      cycleSeconds: 3.2,
    }),
  ]);

  return finish(entryId, __w25bTagGrid(g, __W25B_RULES), ctx, {
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    fluidContainers,
    fluidSources,
    kineticParts,
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  fluidSources,
  spec,
  build,
});


function __w25bClassifyColor(rgb, rules) {
  const r = (rgb >> 16) & 255;
  const g = (rgb >> 8) & 255;
  const b = rgb & 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  const v = max / 255;
  let h = 0;
  if (d > 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  for (const rule of rules) {
    if (rule(r, g, b, h, s, v)) return rule.key;
  }
  return rules.fallback;
}
function __w25bTagGrid(gridObj, rules) {
  if (!gridObj || !gridObj.cells || !Array.isArray(gridObj.materialKeys)) return gridObj;
  const newKeys = [];
  const keyToId = new Map();
  const getId = (k) => {
    if (keyToId.has(k)) return keyToId.get(k);
    newKeys.push(k);
    const id = newKeys.length;
    keyToId.set(k, id);
    return id;
  };
  const cells = gridObj.cells;
  for (let i = 0; i < cells.length; i++) {
    const val = cells[i];
    if (val === 0) continue;
    const rgb = val & 0xffffff;
    const key = __w25bClassifyColor(rgb, rules);
    const mid = getId(key);
    cells[i] = (((mid & 0xff) << 24) | rgb) >>> 0;
  }
  gridObj.materialKeys = newKeys.length > 0 ? newKeys : [rules.fallback];
  gridObj._matIndexByKey = new Map(gridObj.materialKeys.map((k, idx) => [k, idx + 1]));
  return gridObj;
}
function __w25bRule(key, fn) { fn.key = key; return fn; }

const __W25B_RULES = (() => {
      const rules = [
        __w25bRule('tile', (r,g,b,h,s,v) => h <= 22 && s > 0.34 && v > 0.28),
        __w25bRule('fabric', (r,g,b,h,s,v) => h >= 32 && h <= 55 && s >= 0.22 && v >= 0.56),
        __w25bRule('timber', (r,g,b,h,s,v) => h >= 14 && h <= 44 && s >= 0.20 && v < 0.68),
        __w25bRule('iron', (r,g,b,h,s,v) => v < 0.26 && s < 0.24),
        __w25bRule('stone', (r,g,b,h,s,v) => s < 0.15 && v < 0.50),
      ]; rules.fallback = 'ashlar'; return rules;
    })();
