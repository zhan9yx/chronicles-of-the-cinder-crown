/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/wt_01_frozen_cascade_rock.js
 * Phase 1 Procedural Water Features (WT-01 Seat 3) Mastercraft module:
 * `c10_alp_frozen_cascade_brook_rock` (山涧冰跌石 / Frozen Brook Cascade Ledge Rock).
 *
 * Sculpted alpine granite brook ledge boulder with runtime procedural water features:
 * - Two-tier highland granite crag grounded at y = 0 with fractured strata ledges,
 *   frosted rime-snow crust, alpine crustose lichen and wet-moss patches, and hanging
 *   crystalline icicle fringes along the cascade overhang lip.
 * - Strictly recessed hollow dry-stone upper trickle channel and lower catch basin
 *   (zero baked static flat water voxels), registered in `spec.waterBasin` and
 *   `interiorMeta.waterCavities`.
 * - Live runtime `waterFeatures` descriptors (`surface` + `cascade`) aligned to the
 *   carved dry-stone cavities and spill lip.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_frozen_cascade_brook_rock';

const VOXEL_SIZE = 0.0075; // <= 0.008m (small_props_culinary_relics V3 standard)
const DIM_X = 114; // 0.855m (occupied x = 2..111 -> 110 voxels = 0.825m)
const DIM_Y = 68; // 0.510m (occupied y = 0..63 -> 64 voxels = 0.480m)
const DIM_Z = 100; // 0.750m (occupied z = 2..97 -> 96 voxels = 0.720m)

export const facadePlan = Object.freeze({
  a: 10,
  b: 104,
  c: 10,
  d: 90,
  grade: 6,
  plate: 54,
});

const r4 = (n) => Number(n.toFixed(4));
const r5 = (n) => Number(n.toFixed(5));

// Occupied bounds: x = 2..111 (cx = 57), z = 2..97 (cz = 50), y = 0..63 (minY = 0)
const NOMINAL_CX = 57;
const NOMINAL_CZ = 50;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const FLOOR_VY = 7;
const RIM_VY = 19;
const WATER_VY = 16.5;

const LOWER_CATCH_BASIN = Object.freeze({
  id: 'lower_brook_catch_basin',
  kind: 'brook_catch_basin',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  waterY: r4(WATER_VY * VOXEL_SIZE),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  outlet: localPos(56, WATER_VY, 89),
  bedYMeters: r4(FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 24, y0: FLOOR_VY, z0: 56, x1: 88, y1: RIM_VY, z1: 86 }),
  rimBoundsVoxels: Object.freeze({ x0: 14, y0: 0, z0: 48, x1: 98, y1: 22, z1: 95 }),
  min: localPos(24, FLOOR_VY, 56),
  max: localPos(89, RIM_VY, 87),
  liveShaderWater: true,
});

const UPPER_TRICKLE_CHANNEL = Object.freeze({
  id: 'upper_ledge_trickle_channel',
  kind: 'brook_trickle_channel',
  floorY: r4(38 * VOXEL_SIZE),
  rimY: r4(48 * VOXEL_SIZE),
  waterY: r4(43.5 * VOXEL_SIZE),
  freeboard: r4((48 - 43.5) * VOXEL_SIZE),
  outlet: localPos(56, 43.5, 53),
  bedYMeters: r4(38 * VOXEL_SIZE),
  rimYMeters: r4(48 * VOXEL_SIZE),
  surfaceYMeters: r4(43.5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 40, y0: 38, z0: 14, x1: 72, y1: 48, z1: 52 }),
  rimBoundsVoxels: Object.freeze({ x0: 28, y0: 24, z0: 8, x1: 84, y1: 56, z1: 55 }),
  min: localPos(40, 38, 14),
  max: localPos(73, 48, 53),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([LOWER_CATCH_BASIN, UPPER_TRICKLE_CHANNEL]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '山涧冰跌石',
  nameZh: '山涧冰跌石',
  nameEn: 'Frozen Brook Cascade Ledge Rock',
  lore: '高寒山涧阶状花岗岩跌石，顶岩挂霜雪冰棱与高山地衣，中段雕琢两级干石引水浅槽与蓄水石潭，承接活水冰瀑倾泻而下。',
  category: 'prop',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  familyId: 'fam_c10_highland_geology',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: facadePlan.grade,
  footprintW: r4(110 * VOXEL_SIZE),
  footprintD: r4(96 * VOXEL_SIZE),
  totalHeightM: r4(64 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: LOWER_CATCH_BASIN,
  tags: Object.freeze(['alpine', 'highland', 'cascade_rock', 'water_feature', 'icicle']),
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
    graniteBase: coarsePaint('ashlar', 0x4b5158, 5),
    graniteMid: coarsePaint('ashlar', 0x676f78, 5),
    graniteLight: coarsePaint('ashlar', 0x848c94, 5),
    wetSlate: coarsePaint('ashlar', 0x3b4249, 5),
    basinBed: 0x333a40,
    pebbleDark: 0x525960,
    pebblePale: 0x7c838a,
    snowBright: 0xf0f6fc,
    snowRime: 0xd8e8f5,
    snowShadow: 0xbfd5e8,
    icicleTip: 0xdaf4ff,
    icicleCore: 0xaadcf2,
    icicleDeep: 0x7fc0df,
    mossDark: 0x3f5d3c,
    mossMid: 0x5c7c4e,
    lichenYellow: 0xb0a356,
    lichenSage: 0x89a16b,
  };

  // =========================================================================
  // 1. GROUNDED HIGHLAND GRANITE LEDGE BASE & STRATIFIED CRAG (y = 0..58)
  // =========================================================================
  // Broad angular highland granite foundation grounded at y = 0 (x = 2..111, z = 2..97)
  clampBox(g, 6, 0, 6, 107, 6, 93, P.graniteBase);
  // Protruding natural rock spurs establishing full 110 x 96 footprint
  g.ellipsoid(12, 4, 28, 10, 5, 16, P.graniteBase);
  g.ellipsoid(101, 4, 30, 10, 5, 16, P.graniteBase);
  g.ellipsoid(56, 3, 12, 34, 4, 10, P.graniteBase);
  g.ellipsoid(56, 3, 89, 32, 4, 8, P.graniteBase);
  // Re-ensure clean flat grounding at y = 0
  clampBox(g, 14, 0, 12, 98, 2, 88, P.graniteBase);

  // Lower basin stone collar walls (y = 6..21, z = 48..93, x = 12..100)
  clampBox(g, 14, 6, 48, 98, 19, 92, P.graniteMid);
  // Sculpted angular rim boulders flanking the lower catch basin
  g.ellipsoid(18, 15, 68, 11, 9, 18, P.graniteMid);
  g.ellipsoid(95, 15, 68, 11, 9, 18, P.graniteMid);
  g.ellipsoid(28, 17, 88, 12, 6, 8, P.graniteLight);
  g.ellipsoid(84, 17, 88, 12, 6, 8, P.graniteLight);

  // Upper granite cascade shelf & twin flanking crag shoulders (z = 6..55, y = 7..60)
  clampBox(g, 12, 7, 8, 100, 38, 53, P.graniteBase);
  clampBox(g, 16, 22, 10, 96, 44, 52, P.graniteMid);
  // West & East rising crag shoulders framing the recessed upper trickle channel
  g.ellipsoid(26, 45, 28, 18, 15, 20, P.graniteLight);
  g.ellipsoid(86, 44, 28, 18, 14, 20, P.graniteLight);
  g.ellipsoid(56, 46, 12, 26, 10, 8, P.graniteMid);
  // Overhanging cascade shelf lip at z = 51..56, y = 37..42
  clampBox(g, 24, 37, 50, 88, 41, 55, P.graniteLight);
  clampBox(g, 34, 35, 52, 78, 38, 56, P.wetSlate);

  // =========================================================================
  // 2. CARVE STRICTLY HOLLOW DRY-STONE WATER CAVITIES (ZERO PAINTED WATER!)
  // =========================================================================
  // Carve Lower Dry-Stone Catch Basin (x = 24..88, z = 56..86, y = 7..28)
  g.clearBox(24, FLOOR_VY, 56, 88, 28, 86);
  // Rounded natural basin corners with wet dark slate
  for (const [cx, cz] of [[24, 56], [88, 56], [24, 86], [88, 86]]) {
    clampBox(g, cx - 3, FLOOR_VY, cz - 3, cx + 3, RIM_VY - 1, cz + 3, P.wetSlate);
  }
  // Basin bed floor at y = 6 with submerged-zone dry river pebbles (strictly stone!)
  clampBox(g, 24, FLOOR_VY - 1, 56, 88, FLOOR_VY - 1, 86, P.basinBed);
  for (const [px, pz, pr] of [[34, 68, 3], [48, 76, 4], [64, 64, 3], [76, 74, 4], [56, 80, 3]]) {
    g.ellipsoid(px, FLOOR_VY, pz, pr, 1.4, pr, pr % 2 === 0 ? P.pebbleDark : P.pebblePale);
  }
  // Front-South spill notch outlet cut into the lower basin rim (x = 49..63, y = 16..22, z = 85..94)
  g.clearBox(49, 16, 85, 63, 24, 94);
  clampBox(g, 49, 15, 86, 63, 15, 93, P.wetSlate);

  // Carve Upper Dry-Stone Trickle Channel (x = 40..72, z = 14..56, y = 38..62)
  g.clearBox(40, 38, 14, 72, 62, 56);
  // Wet-slate upper channel floor & lip chute
  clampBox(g, 40, 37, 14, 72, 37, 54, P.wetSlate);
  // Smooth recessed wet-slate backwall behind the cascade drop (z = 52..54, y = 12..37)
  clampBox(g, 42, 10, 52, 70, 37, 54, P.wetSlate);

  // =========================================================================
  // 3. FROSTED RIME-SNOW CRUST, ALPINE LICHEN & HANGING ICICLE FRINGE
  // =========================================================================
  // Layered frosted rime-snow crust crowning the West & East crag shoulders (reaching y = 63)
  g.ellipsoid(26, 58, 28, 16, 5, 17, P.snowBright);
  g.ellipsoid(24, 55, 26, 17, 4, 18, P.snowRime);
  g.ellipsoid(86, 56, 28, 16, 5, 17, P.snowBright);
  g.ellipsoid(88, 53, 26, 17, 4, 18, P.snowRime);
  g.ellipsoid(56, 54, 11, 20, 4, 6, P.snowBright);
  // Frosted snow caps on lower rim boulders
  g.ellipsoid(18, 23, 68, 9, 2.5, 14, P.snowRime);
  g.ellipsoid(95, 23, 68, 9, 2.5, 14, P.snowRime);
  g.ellipsoid(28, 22, 88, 9, 2, 6, P.snowShadow);
  g.ellipsoid(84, 22, 88, 9, 2, 6, P.snowShadow);

  // Alpine lichen & cold-moss patches clinging to sheltered granite flanks
  for (const [mx, my, mz, rx, ry, rz, col] of [
    [13, 30, 36, 4, 5, 7, P.mossDark],
    [15, 34, 42, 3, 4, 5, P.lichenSage],
    [98, 28, 38, 4, 5, 7, P.mossMid],
    [97, 36, 24, 3, 4, 6, P.lichenYellow],
    [34, 32, 53, 4, 4, 2, P.mossDark],
    [78, 30, 53, 4, 4, 2, P.mossMid],
    [22, 14, 90, 5, 3, 3, P.lichenSage],
    [90, 14, 90, 5, 3, 3, P.lichenYellow],
  ]) {
    g.ellipsoid(mx, my, mz, rx, ry, rz, col);
  }

  // Hanging crystalline icicle fringe flanking the cascade lip (x = 24..40 and x = 72..88, z = 54..57)
  const icicleSpecs = [
    [25, 38, 55, 11], [29, 39, 56, 15], [33, 39, 56, 18], [37, 38, 55, 14], [40, 38, 55, 10],
    [72, 38, 55, 10], [75, 39, 56, 16], [79, 39, 56, 19], [83, 38, 55, 13], [87, 38, 55, 9],
    // Secondary icicles hanging along outer rim ledges
    [15, 22, 76, 8], [20, 21, 82, 10], [93, 21, 80, 9], [98, 22, 72, 7],
  ];
  for (const [ix, topY, iz, len] of icicleSpecs) {
    for (let k = 0; k < len; k += 1) {
      const y = topY - k;
      if (y < 8) break;
      const t = k / len;
      const r = t < 0.35 ? 1 : 0;
      const col = t > 0.72 ? P.icicleTip : t > 0.35 ? P.icicleCore : P.icicleDeep;
      clampBox(g, ix - r, y, iz - r, ix + r, y, iz + r, col);
    }
  }

  // Re-assert strictly hollow cavities so no icicle or snow drift blocks water volume
  g.clearBox(42, 38, 16, 70, 58, 54);
  g.clearBox(26, FLOOR_VY + 1, 58, 86, 22, 84);

  // =========================================================================
  // 4. LOCAL WORLD-SPACE MAPPING FOR RUNTIME `waterFeatures`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const toLocal = (x, y, z) =>
    Object.freeze([
      r5((x - cx) * VOXEL_SIZE),
      r5((y - minVY) * VOXEL_SIZE),
      r5((z - cz) * VOXEL_SIZE),
    ]);

  const waterFeatures = Object.freeze([
    // 1. Upper recessed trickle channel surface
    Object.freeze({
      kind: 'surface',
      position: toLocal(56, 43.5, 34),
      size: Object.freeze([r4(30 * VOXEL_SIZE), r4(38 * VOXEL_SIZE)]),
      rotation: Object.freeze([r5(-Math.PI * 0.5), 0, 0]),
      tint: 0x62bfd4,
      amplitude: 0.04,
      phase: 0.0,
    }),
    // 2. Active alpine brook cascade falling from upper lip into lower catch basin
    Object.freeze({
      kind: 'cascade',
      position: toLocal(56, 30.0, 55.2),
      size: Object.freeze([r4(28 * VOXEL_SIZE), r4(28 * VOXEL_SIZE)]),
      rotation: Object.freeze([0.14, 0, 0]),
      tint: 0x8ad8ea,
      amplitude: 0.08,
      phase: 0.65,
    }),
    // 3. Lower recessed dry-stone catch basin pool surface
    Object.freeze({
      kind: 'surface',
      position: toLocal(56, WATER_VY, 71),
      size: Object.freeze([r4(62 * VOXEL_SIZE), r4(29 * VOXEL_SIZE)]),
      rotation: Object.freeze([r5(-Math.PI * 0.5), 0, 0]),
      tint: 0x4ca9bf,
      amplitude: 0.05,
      phase: 1.35,
    }),
    // 4. Spill-notch overflow cascade ribbon exiting front rim
    Object.freeze({
      kind: 'cascade',
      position: toLocal(56, 9.5, 90.5),
      size: Object.freeze([r4(12 * VOXEL_SIZE), r4(15 * VOXEL_SIZE)]),
      rotation: Object.freeze([0.22, 0, 0]),
      tint: 0x82d2e6,
      amplitude: 0.07,
      phase: 2.1,
    }),
  ]);

  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts: Object.freeze([]),
    waterFeatures,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});
