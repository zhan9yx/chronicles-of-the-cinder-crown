/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/wt_01_roadside_horse_trough.js
 * Skill 15 Mastercraft Phase 1 procedural water feature module (WT-01 Seat 8):
 * `c10_rdw_roadside_horse_trough` (拴马饮水槽 / Stone Horse-Watering Trough & Hitch).
 *
 * Roadside bluestone horse-watering trough and timber hitching station:
 * - Grounded cobblestone splash apron at y = 0 with right-side overflow runoff gutter.
 * - Chiselled rectangular bluestone trough with moulded plinth feet, recessed decorative
 *   side panels, bevelled lip coping, east overflow notch, and deep recessed hollow dry-stone
 *   basin cavity (zero baked water voxels; driven at runtime by `waterFeatures`).
 * - Carved bluestone stele backplate mounting a sculpted bronze lion-head fill spout.
 * - Chamfered oak twin-post hitching rail with iron cap-bands, forged-iron tethering rings,
 *   and coiled hemp rope draped across the west rail.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_roadside_horse_trough';

const VOXEL_SIZE = 0.008; // <= 0.008m small_props_culinary_relics standard
const DIM_X = 136; // 1.088m
const DIM_Y = 92; // 0.736m
const DIM_Z = 80; // 0.640m

export const facadePlan = Object.freeze({
  a: 18,
  b: 118,
  c: 14,
  d: 64,
  grade: 4,
  plate: 68,
});

const FLOOR_VY = 13;
const RIM_VY = 36;
const WATER_VY = 31;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 4..131 (cx = 68), z = 4..75 (cz = 40), y = 0..85 (minY = 0)
const NOMINAL_CX = 68;
const NOMINAL_CZ = 40;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const TROUGH_CAVITY = Object.freeze({
  id: 'bluestone_horse_trough_basin',
  kind: 'horse_watering_trough',
  bedY: r4(FLOOR_VY * VOXEL_SIZE),
  lipY: r4(RIM_VY * VOXEL_SIZE),
  surfaceY: r4(WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 26, y0: FLOOR_VY, z0: 32, x1: 110, y1: RIM_VY - 1, z1: 56 }),
  min: localPos(26, FLOOR_VY, 32),
  max: localPos(111, RIM_VY, 57),
  liveShaderWater: true,
});

const WATER_BASIN = Object.freeze({
  id: 'roadside_horse_trough_water_basin',
  kind: 'horse_watering_trough',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  waterY: r4(WATER_VY * VOXEL_SIZE),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  outlet: localPos(119, 31, 44),
  bedY: r4(FLOOR_VY * VOXEL_SIZE),
  lipY: r4(RIM_VY * VOXEL_SIZE),
  surfaceY: r4(WATER_VY * VOXEL_SIZE),
  boundsVoxels: TROUGH_CAVITY.boundsVoxels,
  min: TROUGH_CAVITY.min,
  max: TROUGH_CAVITY.max,
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((RIM_VY - FLOOR_VY) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  waterCavities: Object.freeze([TROUGH_CAVITY]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '拴马饮水槽',
  nameZh: '拴马饮水槽',
  nameEn: 'Stone Horse-Watering Trough & Hitch',
  lore: '官道旁整块青石凿空的矩形饮马长槽，后立青石碑背与青铜狮首注水口，双柱雕木拴马横杆配锻铁系马环与盘绕麻绳，槽侧留溢水豁口与卵石散水坪。',
  category: 'prop',
  archetype: 'IsekaiRelicAndGuildArtifactBase',
  baseClass: 'IsekaiRelicAndGuildArtifactBase',
  polityId: 'kingdom_central_highway',
  grade: facadePlan.grade,
  footprintW: r3(128 * VOXEL_SIZE),
  footprintD: r3(72 * VOXEL_SIZE),
  totalHeightM: r3(86 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: WATER_BASIN,
  tags: Object.freeze(['road_network', 'prop', 'horse_trough', 'water_feature', 'waystation']),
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


// Dry watertight closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'main_basin',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 210,
    rimHeightM: 0.75,
    innerBounds: Object.freeze({
      min: Object.freeze([-0.65, 0.12, -0.3]),
      max: Object.freeze([0.65, 0.72, 0.3]),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'trough_water_basin',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.52 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.288, z: 0.22 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.58 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'trough_hitch_ring',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.42, y: 0, z: -0.36 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.42, y: 0.448, z: -0.18 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.42, y: 0, z: -0.42 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'trough_water_port',
      kind: 'water',
      socket: 'trough_water_basin',
      at: Object.freeze([0, 0.288, 0.032]),
    }),
    Object.freeze({
      id: 'trough_hitch_control',
      kind: 'control',
      socket: 'trough_hitch_ring',
      at: Object.freeze([-0.424, 0.448, -0.184]),
    }),
  ]),
});

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "bluestone_horse_trough_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 0,
      y: 0.53,
      z: 0,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(idOrOpts = entryId, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const resolvedId = isObj ? entryId : (typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId);
  const ctx = isObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: ['stone', 'timber', 'forged_metal', 'fabric'],
  });

  const P = {
    cobbleDark: coarsePaint('ashlar', 0x52565c, 4),
    cobbleMid: coarsePaint('ashlar', 0x737880, 4),
    cobbleWarm: coarsePaint('ashlar', 0x8f8a7e, 4),
    bluestoneDark: coarsePaint('ashlar', 0x5d6670, 4),
    bluestoneBody: coarsePaint('ashlar', 0x7a8490, 4),
    bluestoneTrim: 0x9ca6b0,
    bluestoneLight: 0xbac2c9,
    mossDamp: 0x4b6344,
    oakDark: coarsePaint('timber', 0x4d331f, 4),
    oakDarkFlat: 0x4d331f,
    oakWarm: coarsePaint('timber', 0x7a5232, 4),
    oakWarmFlat: 0x7a5232,
    oakHighlight: 0x9c6e46,
    hempRopeA: 0xc9ae79,
    hempRopeB: 0xa88d59,
    ironDark: 0x262b30,
    ironMid: 0x3b424a,
    bronzeDark: 0x8f6b2c,
    bronze: 0xc2933f,
    bronzeBright: 0xdfb45a,
  };

  // =========================================================================
  // 1. GROUNDED COBBLE SPLASH APRON & RUNOFF GUTTER (y = 0..4)
  // =========================================================================
  // Broad grounded cobble apron spanning x = 4..131 (128 vx), z = 4..75 (72 vx)
  clampBox(g, 4, 0, 4, 131, 2, 75, P.cobbleDark);
  clampBox(g, 8, 3, 8, 127, 4, 71, P.cobbleMid);
  // Subtle damp stone splash border & carved overflow drainage slot on East apron
  clampBox(g, 16, 4, 22, 120, 4, 66, P.cobbleWarm);
  clampBox(g, 118, 3, 41, 130, 4, 47, P.bluestoneDark);
  g.clearBox(120, 4, 42, 130, 4, 46);

  // =========================================================================
  // 2. CHISELLED BLUESTONE HORSE-WATERING TROUGH & HOLLOW BASIN (y = 5..36)
  // =========================================================================
  // Twin moulded stone plinth cradles supporting the monolith trough (y = 5..9)
  clampBox(g, 22, 5, 26, 42, 9, 62, P.bluestoneDark);
  clampBox(g, 94, 5, 26, 114, 9, 62, P.bluestoneDark);
  clampBox(g, 20, 9, 24, 116, 10, 64, P.bluestoneTrim);

  // Solid chiselled bluestone trough monolith (x = 18..118, z = 24..64, y = 11..35)
  clampBox(g, 18, 11, 24, 118, 34, 64, P.bluestoneBody);
  // Overhanging bevelled coping rim around top perimeter (y = 34..36)
  clampBox(g, 16, 34, 22, 120, 35, 66, P.bluestoneTrim);
  clampBox(g, 17, 36, 23, 119, 36, 65, P.bluestoneLight);

  // Recessed chiselled relief panels on Front, West, and East exterior trough faces
  g.clearBox(28, 15, 63, 62, 29, 64);
  g.clearBox(74, 15, 63, 108, 29, 64);
  clampBox(g, 28, 15, 62, 62, 29, 62, P.bluestoneDark);
  clampBox(g, 74, 15, 62, 108, 29, 62, P.bluestoneDark);
  // Central front decorative stone boss & moss-kissed damp plinth corners
  clampBox(g, 65, 18, 63, 71, 26, 65, P.bluestoneLight);
  clampBox(g, 18, 11, 62, 22, 14, 64, P.mossDamp);
  clampBox(g, 114, 11, 62, 118, 14, 64, P.mossDamp);

  // Carve DEEP RECESSED HOLLOW DRY-STONE BASIN CAVITY (ZERO baked water voxels!)
  // Clear x = 26..110, y = 13..37, z = 32..56
  g.clearBox(26, FLOOR_VY, 32, 110, RIM_VY + 2, 56);
  // Dressed dark bluestone basin interior bed at y = 11..12
  clampBox(g, 26, 11, 32, 110, FLOOR_VY - 1, 56, P.bluestoneDark);

  // East Overflow Notch & Projecting Stone Spill Lip (x = 111..121, y = 31..36, z = 41..47)
  g.clearBox(111, WATER_VY, 42, 122, RIM_VY + 1, 46);
  clampBox(g, 114, WATER_VY - 2, 41, 121, WATER_VY - 1, 47, P.bluestoneTrim);

  // =========================================================================
  // 3. BLUESTONE STELE BACKPLATE & BRONZE LION-HEAD FILL SPOUT (y = 5..68)
  // =========================================================================
  // Dressed bluestone stele rising behind the north trough wall (x = 52..84, z = 16..26)
  clampBox(g, 50, 5, 16, 86, 14, 26, P.bluestoneDark);
  clampBox(g, 53, 15, 17, 83, 60, 25, P.bluestoneBody);
  // Flanking stele pilasters & stepped arched pediment crown (y = 60..68)
  clampBox(g, 52, 15, 16, 56, 60, 26, P.bluestoneTrim);
  clampBox(g, 80, 15, 16, 84, 60, 26, P.bluestoneTrim);
  clampBox(g, 50, 60, 15, 86, 62, 27, P.bluestoneLight);
  clampBox(g, 55, 63, 17, 81, 65, 25, P.bluestoneTrim);
  clampBox(g, 61, 66, 18, 75, 68, 24, P.bluestoneLight);
  clampBox(g, 66, 69, 20, 70, 71, 22, P.bronze, 'forged_metal');

  // Sculpted Bronze Lion-Head Fill Spout on Stele Front (x = 61..75, y = 41..55, z = 25..33)
  // Outer mane rosette medallion
  clampBox(g, 62, 42, 25, 74, 54, 27, P.bronzeDark, 'forged_metal');
  clampBox(g, 64, 44, 27, 72, 52, 29, P.bronze, 'forged_metal');
  // Raised lion brow, eyes & cheeks
  clampBox(g, 65, 50, 29, 71, 52, 30, P.bronzeBright, 'forged_metal');
  clampBox(g, 66, 49, 30, 66, 49, 30, P.ironDark, 'forged_metal');
  clampBox(g, 70, 49, 30, 70, 49, 30, P.ironDark, 'forged_metal');
  // Tubular projecting bronze mouth spout pouring at (x = 68, y = 45, z = 33)
  clampBox(g, 66, 44, 28, 70, 48, 32, P.bronze, 'forged_metal');
  clampBox(g, 67, 45, 32, 69, 47, 33, P.bronzeBright, 'forged_metal');
  g.clearBox(68, 46, 31, 68, 46, 33);

  // =========================================================================
  // 4. CARVED TIMBER HITCHING RAIL, IRON TETHERING RINGS & COILED HEMP ROPE
  // =========================================================================
  // Twin chamfered oak hitching posts (West x = 12..18, East x = 118..124, z = 10..16, y = 5..85)
  for (const px of [15, 121]) {
    // Stone collar footing around post base
    clampBox(g, px - 4, 5, 9, px + 4, 11, 17, P.bluestoneDark);
    clampBox(g, px - 3, 12, 10, px + 3, 78, 16, P.oakWarm, 'timber');
    // Forged iron structural bands
    clampBox(g, px - 4, 24, 9, px + 4, 26, 17, P.ironDark, 'forged_metal');
    clampBox(g, px - 4, 66, 9, px + 4, 67, 17, P.ironDark, 'forged_metal');
    clampBox(g, px - 4, 77, 9, px + 4, 79, 17, P.ironMid, 'forged_metal');
    // Carved oak ball finial reaching y = 85
    clampBox(g, px - 2, 80, 11, px + 2, 83, 15, P.oakHighlight, 'timber');
    clampBox(g, px - 1, 84, 12, px + 1, 85, 14, P.bronze, 'forged_metal');
  }
  // Heavy horizontal mortised timber hitching rail (x = 9..127, y = 69..74, z = 11..15)
  clampBox(g, 9, 69, 11, 127, 74, 15, P.oakDarkFlat, 'timber');
  clampBox(g, 10, 74, 12, 126, 74, 14, P.oakHighlight, 'timber');

  // Forged-iron tethering rings mounted on both posts and rail
  for (const rx of [15, 38, 98, 121]) {
    const ry = rx === 15 || rx === 121 ? 56 : 67;
    const rz = rx === 15 || rx === 121 ? 17 : 16;
    clampBox(g, rx - 1, ry + 1, rz, rx + 1, ry + 2, rz + 1, P.ironDark, 'forged_metal');
    clampBox(g, rx - 3, ry - 4, rz + 1, rx - 2, ry, rz + 2, P.ironMid, 'forged_metal');
    clampBox(g, rx + 2, ry - 4, rz + 1, rx + 3, ry, rz + 2, P.ironMid, 'forged_metal');
    clampBox(g, rx - 2, ry - 5, rz + 1, rx + 2, ry - 4, rz + 2, P.ironMid, 'forged_metal');
  }

  // Coiled hemp tethering rope wrapped around the west hitching rail (x = 24..32) + hanging tail
  for (let i = 0; i < 4; i += 1) {
    const cx = 24 + i * 2;
    const col = i % 2 === 0 ? P.hempRopeA : P.hempRopeB;
    clampBox(g, cx, 68, 10, cx + 1, 75, 10, col, 'fabric');
    clampBox(g, cx, 68, 16, cx + 1, 75, 16, col, 'fabric');
    clampBox(g, cx, 75, 10, cx + 1, 76, 16, col, 'fabric');
    clampBox(g, cx, 67, 10, cx + 1, 68, 16, col, 'fabric');
  }
  strand(g, [[28, 67, 16], [29, 54, 18], [26, 42, 19]], P.hempRopeA, 1, 'fabric');

  // Re-assert 100% open recessed dry-stone trough basin cavity (ZERO baked water!)
  g.clearBox(26, FLOOR_VY, 32, 110, RIM_VY + 2, 56);

  // =========================================================================
  // 5. LOCAL WORLD-SPACE MAPPING FOR RUNTIME `waterFeatures`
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

  

  ctx.inspectGrid?.(g, 'root');
  return finish(resolvedId, g, { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 }, {
    spec,
    facadePlan,
    interiorMeta,
    interactionSockets,
    atomicSpec,
    fluidContainers,
    fluidSources,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const h = _buildDryRaw(idOrOpts, maybeOpts);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    h.interactionSockets = interactionSockets;
    h.atomicSpec = atomicSpec;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  interactionSockets,
  atomicSpec,
  fluidContainers,
  fluidSources,
  spec,
  build,
  buildVisual,
});
