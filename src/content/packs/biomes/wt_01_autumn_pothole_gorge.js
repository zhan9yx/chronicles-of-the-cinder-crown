/**
 * @file src/content/packs/biomes/wt_01_autumn_pothole_gorge.js
 * Phase 1 Procedural Water Features Mastercraft biome wonder module for WT-01 Seat 1:
 * `c1_biome_autumn_pothole_cascade_gorge` (秋枫壶穴叠瀑溪谷 / Autumn Maple Pothole Cascade Gorge).
 *
 * Layered autumn basalt-and-sandstone pothole cascade gorge:
 * - Grounded at y = 0 with stratified volcanic basalt cliffs, warm ochre sandstone erosion
 *   bands, mossy boulder ledges, and river-worn cobble shelves.
 * - Three stepped circular eroded dry-stone pothole plunge pools linked by carved dry-stone
 *   spillway notches (zero baked flat water voxels!).
 * - Clean recessed dry-stone cavities recorded in `spec.waterBasin` and `interiorMeta.waterCavities`,
 *   paired with runtime procedural `waterFeatures` (3 pool surfaces + 3 cascade waterfall curtains).
 * - Twin gnarled overhanging autumn maple trees rooted across the upper basalt cliff ledges
 *   with sculpted crimson, scarlet, burnt-orange, and golden-amber foliage canopies.
 */

import { finish, grid, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_biome_autumn_pothole_cascade_gorge';

const VOXEL_SIZE = 0.04; // 0.04m (<= 0.05m V3 flora_and_landforms standard)
const DIM_X = 144; // 5.76m
const DIM_Y = 120; // 4.80m
const DIM_Z = 136; // 5.44m

const NOMINAL_CX = 72;
const NOMINAL_CZ = 68;

export const facadePlan = Object.freeze({
  a: 8,
  b: 135,
  c: 8,
  d: 127,
  grade: 4,
  plate: 84,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

// Three stepped eroded circular dry-stone pothole plunge pool specifications
const POOL_DEFS = Object.freeze([
  Object.freeze({
    id: 'upper_cliff_pothole_pool',
    cx: 68,
    cz: 44,
    radius: 17,
    floorV: 44,
    rimV: 54,
    waterV: 52.0,
  }),
  Object.freeze({
    id: 'middle_cascade_pothole_pool',
    cx: 76,
    cz: 78,
    radius: 20,
    floorV: 26,
    rimV: 36,
    waterV: 34.0,
  }),
  Object.freeze({
    id: 'lower_gorge_outlet_pothole_pool',
    cx: 66,
    cz: 110,
    radius: 19,
    floorV: 8,
    rimV: 18,
    waterV: 16.0,
  }),
]);

const WATER_CAVITIES = Object.freeze(
  POOL_DEFS.map((p) => {
    const innerR = p.radius - 3;
    const x0 = p.cx - innerR;
    const x1 = p.cx + innerR;
    const z0 = p.cz - innerR;
    const z1 = p.cz + innerR;
    return Object.freeze({
      id: p.id,
      kind: 'pothole_plunge_pool',
      floorY: r4(p.floorV * VOXEL_SIZE),
      bedY: r4(p.floorV * VOXEL_SIZE),
      rimY: r4(p.rimV * VOXEL_SIZE),
      lipY: r4(p.rimV * VOXEL_SIZE),
      waterY: r4(p.waterV * VOXEL_SIZE),
      surfaceY: r4(p.waterV * VOXEL_SIZE),
      freeboard: r4((p.rimV - p.waterV) * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0, y0: p.floorV + 1, z0, x1, y1: p.rimV, z1 }),
      min: localNominal(x0, p.floorV + 1, z0),
      max: localNominal(x1 + 1, p.rimV, z1 + 1),
    });
  })
);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([
    Object.freeze({
      id: 'gorge_lower_viewing_shelf',
      name: 'Gorge Lower Moss Viewing Shelf',
      floor: 1,
      floorYMeters: r3(18 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 26, x1: 118, y0: 19, y1: 58, z0: 94, z1: 128 }),
      walkable: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Autumn Maple Pothole Cascade Gorge',
  nameZh: '秋枫壶穴叠瀑溪谷',
  nameEn: 'Autumn Maple Pothole Cascade Gorge',
  lore: 'Layered basalt and warm sandstone carved into three terraced circular dry-stone pothole basins with mossy boulders and overhanging autumn maple canopy.',
  category: 'biome_wonder',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  grade: facadePlan.grade,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(140 * VOXEL_SIZE),
  footprintD: r3(132 * VOXEL_SIZE),
  totalHeightM: r3(116 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  hasStaticWaterVoxels: false,
  tags: Object.freeze(['biome_wonder', 'gorge', 'pothole', 'cascade', 'autumn_maple', 'dry_basin']),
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

// Coarse-quantized painter keeps rich geological stratification while staying lean for greedy meshing
function coarsePaint(kind, base, step = 6) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function hash2D(x, z) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2D(x, z, scale) {
  const sx = x / scale;
  const sz = z / scale;
  const x0 = Math.floor(sx);
  const z0 = Math.floor(sz);
  const fx = sx - x0;
  const fz = sz - z0;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const n00 = hash2D(x0, z0);
  const n10 = hash2D(x0 + 1, z0);
  const n01 = hash2D(x0, z0 + 1);
  const n11 = hash2D(x0 + 1, z0 + 1);
  return (n00 * (1 - ux) + n10 * ux) * (1 - uz) + (n01 * (1 - ux) + n11 * ux) * uz;
}

function fbm2D(x, z) {
  return (
    valueNoise2D(x, z, 18) * 0.54 +
    valueNoise2D(x + 29.3, z - 17.7, 7.5) * 0.30 +
    valueNoise2D(x - 13.1, z + 41.9, 3.2) * 0.16
  );
}

// Organic domain-warped sedimentary cliff stratification (zero rigid periodic zebra banding!)
function strataColor(x, y, z, P) {
  if (y <= 6) return P.basaltDark;
  const warp = (fbm2D(x * 0.85, z * 0.85) - 0.5) * 14 + Math.sin(x * 0.045 - z * 0.035) * 4.5;
  const sy = y + warp;
  const patch = valueNoise2D(x + y * 0.4, z - y * 0.3, 11);
  if (sy < 18) return patch > 0.58 ? P.basaltMid : P.basaltDark;
  if (sy < 30) return patch > 0.46 ? P.sandstoneWarm : P.basaltMid;
  if (sy < 40) return patch > 0.60 ? P.sandstoneOchre : P.sandstoneWarm;
  if (sy < 54) return patch > 0.52 ? P.basaltMid : P.basaltDark;
  if (sy < 66) return patch > 0.44 ? P.sandstoneWarm : P.sandstoneOchre;
  return patch > 0.50 ? P.basaltMid : P.boulderLight;
}

function addBoulder(g, cx, cy, cz, rx, ry, rz, P, mossy = true) {
  for (let dy = -ry; dy <= ry; dy += 1) {
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const d2 = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (d2 > 1.0) continue;
        const x = cx + dx;
        const y = cy + dy;
        const z = cz + dz;
        if (x < 2 || x >= DIM_X - 2 || y < 0 || y >= DIM_Y - 2 || z < 2 || z >= DIM_Z - 2) continue;
        const nPatch = fbm2D(x * 1.4, z * 1.4);
        let col = dy > 0 ? P.boulderLight : P.basaltMid;
        if (mossy && dy >= Math.floor(ry * 0.55)) {
          const leafN = hash2D(x * 5 + 3, z * 7 + 19);
          col = nPatch > 0.68 && leafN > 0.72
            ? P.leafScarlet
            : nPatch > 0.48
              ? P.mossLight
              : P.mossDark;
        }
        g.set(x, y, z, col, 1);
      }
    }
  }
}

function addMapleCanopyCluster(g, cx, cy, cz, rx, ry, rz, P) {
  const palette = [P.leafCrimson, P.leafScarlet, P.leafOrange, P.leafGold];
  const rYInt = Math.ceil(ry + 2);
  const rXInt = Math.ceil(rx + 2);
  const rZInt = Math.ceil(rz + 2);
  for (let dy = -rYInt; dy <= rYInt; dy += 1) {
    for (let dz = -rZInt; dz <= rZInt; dz += 1) {
      for (let dx = -rXInt; dx <= rXInt; dx += 1) {
        const x = Math.round(cx + dx);
        const y = Math.round(cy + dy);
        const z = Math.round(cz + dz);
        if (x < 2 || x >= DIM_X - 2 || y < 0 || y >= DIM_Y - 2 || z < 2 || z >= DIM_Z - 2) continue;

        const nx = dx / rx;
        const nz = dz / rz;
        const hDist = Math.hypot(nx, nz);

        // Drooping outer leaf skirts give natural weeping autumn maple silhouette
        const angle = Math.atan2(dz, dx);
        const lobeWave =
          0.16 * Math.sin(angle * 3 + cx * 0.13) +
          0.11 * Math.cos(angle * 5 - cz * 0.17);
        const droop = hDist > 0.45 ? -0.34 * Math.pow(hDist - 0.45, 1.35) * (0.7 + 0.5 * Math.sin(angle * 4 + cx * 0.2)) : 0;
        const ny = (dy - droop * ry) / ry;

        // Fuller, rounder crown volume (no flat pancake squashing)
        const fbmMod = (fbm2D(x * 1.15 + y * 0.35, z * 1.15 - y * 0.25) - 0.5) * 0.32;
        const dist = nx * nx + ny * ny * 0.92 + nz * nz;
        const threshold = 0.92 + lobeWave + fbmMod;
        if (dist > threshold) continue;

        // Natural 3D foliage cluster shading: deep crimson underside/interior, golden-orange sunlit upper puffs
        const sunBias = (ny * 0.48 + 0.42) + (fbm2D(x * 1.6, z * 1.6) - 0.5) * 0.55 - (dist * 0.10);
        const leafJitter = (hash2D(x * 13 + y * 7, z * 11 + y * 5) - 0.5) * 0.22;
        const tone = sunBias + leafJitter;
        let col;
        if (tone < 0.26) col = palette[0];
        else if (tone < 0.50) col = palette[1];
        else if (tone < 0.74) col = palette[2];
        else col = palette[3];
        g.set(x, y, z, col, 1);
      }
    }
  }
}

export function build(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    basaltDark: coarsePaint('ashlar', 0x3b4046, 4),
    basaltMid: coarsePaint('ashlar', 0x52585f, 4),
    boulderLight: coarsePaint('ashlar', 0x6c7278, 4),
    sandstoneWarm: coarsePaint('ashlar', 0x9c724d, 4),
    sandstoneOchre: coarsePaint('ashlar', 0xb58858, 4),
    wetSlate: paint('ashlar', 0x343a40),
    cobbleBed: paint('ashlar', 0x5f656a),
    mossDark: coarsePaint('fur', 0x3c6338, 4),
    mossLight: coarsePaint('fur', 0x5c8549, 4),
    barkDark: 0x453123,
    barkWarm: 0x614532,
    leafCrimson: 0xb32a22,
    leafScarlet: 0xd44628,
    leafOrange: 0xe3762c,
    leafGold: 0xeba936,
    pebbleWarm: paint('ashlar', 0x877b6a),
    soilDark: 0x4a3b2e,
  };

  // =========================================================================
  // 1. GROUNDED STRATIFIED BASALT & SANDSTONE TERRACED GORGE TERRAIN (y = 0..78)
  // =========================================================================
  // Build organic stepped gorge topography descending from North (z = 2..50) to South (z = 100..133)
  // with elevated east and west canyon walls framing the central 3-pool cascade channel!
  for (let z = 2; z <= 133; z += 1) {
    for (let x = 2; x <= 141; x += 1) {
      // Base canyon slope from north headwall (z = 2 -> y = 74) down to south apron (z = 133 -> y = 18)
      const zT = Math.max(0, Math.min(1, (z - 10) / 118));
      let baseH = 74 - 56 * zT;

      // Stepped natural rock terraces aligning with the 3 pothole levels (54, 36, 18)
      if (z < 60) {
        baseH = Math.max(54, baseH);
      } else if (z < 96) {
        baseH = Math.max(36, Math.min(54, baseH + 4));
      } else {
        baseH = Math.max(18, Math.min(36, baseH + 2));
      }

      // Flanking gorge cliff walls rising on West (x < 40) and East (x > 104)
      const canyonCenterX = 70 + Math.sin(z * 0.05) * 6;
      const distFromChannel = Math.abs(x - canyonCenterX);
      const wallFactor = Math.max(0, (distFromChannel - 24) / 38);
      let cliffBoost = Math.round(wallFactor * wallFactor * 32 * (1 - zT * 0.45));

      // Columnar basalt shelf stepping for crisp 3D geological relief
      const ridgeNoise =
        Math.sin(x * 0.14) * 2.4 +
        Math.cos(z * 0.13) * 2.2 +
        Math.sin((x + z) * 0.09) * 1.8;

      // Taper outer edges naturally down to grounded apron steps (keep y >= 4 at perimeter)
      const edgeX = Math.min(x - 2, 141 - x);
      const edgeZ = Math.min(z - 2, 133 - z);
      const edgeMin = Math.min(edgeX, edgeZ);
      const edgeTaper = edgeMin < 8 ? edgeMin / 8 : 1;

      let h = Math.round((baseH + cliffBoost + ridgeNoise) * (0.28 + 0.72 * edgeTaper));
      // Quantize terrace heights into 3-voxel rock strata steps for crisp geological character & low vertex count
      h = Math.max(4, Math.min(78, Math.round(h / 2) * 2));

      for (let y = 0; y <= h; y += 1) {
        let col;
        if (y === h && h >= 14) {
          // Organic patch-clustered moss & natural wind-drifted autumn leaves (zero modulo confetti!)
          const mossN = fbm2D(x * 1.15, z * 1.15);
          const leafCluster = valueNoise2D(x - 19, z + 37, 8.5);
          const leafSpot = hash2D(x * 7 + 11, z * 13 + 5);
          if (leafCluster > 0.66 && leafSpot > 0.72) col = leafSpot > 0.86 ? P.leafGold : P.leafCrimson;
          else if (mossN > 0.56) col = P.mossLight;
          else if (mossN > 0.36) col = P.mossDark;
          else col = strataColor(x, y, z, P);
        } else {
          col = strataColor(x, y, z, P);
        }
        g.set(x, y, z, col, 1);
      }
    }
  }

  // =========================================================================
  // 2. CARVE THREE STEPPED CIRCULAR ERODED DRY-STONE POTHOLE PLUNGE POOLS
  // =========================================================================
  // Strictly dry-stone eroded cavities — ZERO baked flat water voxels!
  for (const pool of POOL_DEFS) {
    const { cx, cz, radius, floorV, rimV } = pool;
    // Build a protective eroded basalt lip ring around the pool rim so freeboard is watertight
    for (let dz = -radius - 4; dz <= radius + 4; dz += 1) {
      for (let dx = -radius - 4; dx <= radius + 4; dx += 1) {
        const dist = Math.hypot(dx, dz);
        const x = cx + dx;
        const z = cz + dz;
        if (x < 3 || x >= DIM_X - 3 || z < 3 || z >= DIM_Z - 3) continue;
        if (dist >= radius - 1 && dist <= radius + 4) {
          // Raise rim lip up to rimV where terrain was lower
          for (let y = floorV; y <= rimV; y += 1) {
            if (!g.get(x, y, z)) {
              g.set(x, y, z, y >= rimV - 1 ? P.mossDark : P.wetSlate, 1);
            }
          }
        }
      }
    }

    // Carve smooth circular water-eroded pothole bowl from floorV + 1 upward to clear sky
    for (let dz = -radius; dz <= radius; dz += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > radius) continue;
        const x = cx + dx;
        const z = cz + dz;
        // Slightly bowled floor near outer rim, flat pebble bed in center
        const bowlLift = dist > radius - 3 ? Math.round((dist - (radius - 3)) * 1.4) : 0;
        const bedTop = floorV + bowlLift;
        // Clear all rock above the carved pothole bed (open to sky / waterfall above)
        g.clearBox(x, bedTop + 1, z, x, rimV + 26, z);
        // Line pothole floor with organic multi-scale river-worn basalt & pebble cobbles (zero checkerboard!)
        const bedN = fbm2D(x * 1.8, z * 1.8);
        const pebN = hash2D(x * 11 + 7, z * 17 + 23);
        const cobble =
          bedN > 0.65 || (bedN > 0.54 && pebN > 0.78)
            ? P.pebbleWarm
            : bedN < 0.42
              ? P.wetSlate
              : P.cobbleBed;
        clampBox(g, x, Math.max(0, bedTop - 2), z, x, bedTop, z, cobble);
      }
    }
  }

  // =========================================================================
  // 3. CARVE DRY-STONE SPILLWAY NOTCHES & CASCADE CHUTES BETWEEN POOLS
  // =========================================================================
  // Upper cliff feeder notch feeding Pool 1 from the north headwall (z = 16..34, x = 62..74, y = 66..76)
  g.clearBox(62, 66, 16, 74, 82, 34);
  clampBox(g, 62, 64, 16, 74, 65, 32, P.wetSlate);

  // Spillway 1 -> 2: Carved dry-stone notch from south lip of Pool 1 (z = 57..66) down to Pool 2
  g.clearBox(64, 51, 56, 76, 68, 66);
  clampBox(g, 64, 49, 56, 76, 50, 65, P.wetSlate);
  // Carve vertical cascade face pocket below Spillway 1 lip down to Pool 2 surface
  g.clearBox(64, 35, 62, 76, 51, 68);

  // Spillway 2 -> 3: Carved dry-stone notch from south-west lip of Pool 2 (z = 93..102) down to Pool 3
  g.clearBox(63, 33, 93, 75, 50, 102);
  clampBox(g, 63, 31, 93, 75, 32, 101, P.wetSlate);
  g.clearBox(63, 17, 96, 75, 33, 104);

  // Lower outlet spillway channel exiting Pool 3 to the south gorge mouth (z = 124..133, x = 60..72)
  g.clearBox(60, 15, 124, 72, 34, 134);
  clampBox(g, 60, 13, 124, 72, 14, 133, P.wetSlate);

  // =========================================================================
  // 4. MOSSY RIVER BOULDERS & STEPPED CLIFF OUTCROPS
  // =========================================================================
  addBoulder(g, 44, 55, 42, 7, 5, 7, P, true);
  addBoulder(g, 92, 54, 48, 8, 6, 7, P, true);
  addBoulder(g, 48, 37, 76, 8, 5, 8, P, true);
  addBoulder(g, 104, 38, 82, 9, 6, 8, P, true);
  addBoulder(g, 38, 20, 108, 8, 5, 7, P, true);
  addBoulder(g, 94, 21, 114, 8, 6, 8, P, true);
  addBoulder(g, 52, 18, 126, 6, 4, 5, P, true);
  addBoulder(g, 82, 18, 126, 6, 4, 5, P, true);

  // =========================================================================
  // 5. OVERHANGING AUTUMN MAPLE TREES (ROOTS, GNARLED BOUGHS & FOLIAGE CANOPIES)
  // =========================================================================
  // Tree 1: Grand overhanging crimson autumn maple on the upper West cliff ledge (x = 26, z = 34, y = 68)
  // Exposed gnarled roots gripping down onto the mossy basalt cliff rock
  strand(g, [[16, 56, 42], [22, 64, 38], [26, 70, 34]], P.barkDark, 2);
  strand(g, [[28, 58, 46], [27, 65, 40], [26, 70, 34]], P.barkDark, 2);
  strand(g, [[18, 60, 24], [22, 66, 29], [26, 70, 34]], P.barkDark, 2);
  strand(g, [[36, 60, 26], [31, 66, 30], [26, 70, 34]], P.barkWarm, 2);

  // Sweeping gnarled trunk arching eastward out over the upper and middle pothole cascades
  strand(
    g,
    [
      [26, 68, 34],
      [30, 78, 38],
      [38, 88, 44],
      [50, 96, 50],
      [64, 102, 54],
    ],
    P.barkDark,
    3
  );
  // Secondary high bough reaching north-east over the top waterfall
  strand(g, [[38, 88, 44], [46, 98, 34], [58, 105, 28]], P.barkWarm, 2);
  // Secondary lower overhanging limb sweeping south-east toward the middle pool
  strand(g, [[34, 82, 42], [44, 86, 58], [54, 90, 68]], P.barkWarm, 2);
  // Outer west crown limb
  strand(g, [[30, 80, 38], [20, 92, 42], [16, 98, 46]], P.barkWarm, 2);

  // Sculpted fuller volumetric layered autumn maple canopies (Tree 1, peaking <= 117)
  addMapleCanopyCluster(g, 64, 102, 54, 16, 12, 15, P);
  addMapleCanopyCluster(g, 56, 103, 30, 15, 11, 14, P);
  addMapleCanopyCluster(g, 52, 92, 68, 14, 11, 13, P);
  addMapleCanopyCluster(g, 34, 98, 44, 15, 12, 15, P);
  addMapleCanopyCluster(g, 20, 96, 46, 12, 10, 12, P);
  // Secondary upper crown puffs & lower drooping outer foliage lobes
  addMapleCanopyCluster(g, 46, 107, 44, 11, 9, 11, P);
  addMapleCanopyCluster(g, 66, 95, 42, 10, 8, 10, P);
  addMapleCanopyCluster(g, 28, 90, 56, 9, 8, 9, P);

  // Tree 2: Companion golden-amber & scarlet autumn maple on the upper East cliff ledge (x = 116, z = 44, y = 64)
  strand(g, [[126, 52, 52], [121, 60, 48], [116, 66, 44]], P.barkDark, 2);
  strand(g, [[106, 56, 40], [111, 62, 42], [116, 66, 44]], P.barkDark, 2);
  strand(g, [[118, 56, 30], [117, 62, 37], [116, 66, 44]], P.barkWarm, 2);
  strand(
    g,
    [
      [116, 64, 44],
      [112, 74, 48],
      [104, 84, 54],
      [92, 92, 62],
    ],
    P.barkDark,
    3
  );
  strand(g, [[110, 78, 50], [122, 88, 56], [126, 94, 60]], P.barkWarm, 2);
  strand(g, [[104, 84, 54], [98, 94, 40]], P.barkWarm, 2);

  addMapleCanopyCluster(g, 92, 95, 62, 14, 11, 13, P);
  addMapleCanopyCluster(g, 114, 96, 52, 15, 12, 14, P);
  addMapleCanopyCluster(g, 124, 94, 62, 12, 10, 12, P);
  addMapleCanopyCluster(g, 98, 98, 40, 13, 10, 12, P);
  // Secondary upper crown puff & drooping eastern skirt lobe
  addMapleCanopyCluster(g, 108, 104, 48, 10, 9, 10, P);
  addMapleCanopyCluster(g, 88, 88, 68, 9, 7, 9, P);

  // Re-assert clean open air inside all 3 recessed dry-stone pothole cavities
  for (const cav of WATER_CAVITIES) {
    const b = cav.boundsVoxels;
    g.clearBox(b.x0, b.y0, b.z0, b.x1, b.y1, b.z1);
  }

  // =========================================================================
  // 6. LOCAL WORLD-SPACE MAPPING FOR RUNTIME PROCEDURAL `waterFeatures`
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

  // 3 stepped pool water surfaces + 3 animated cascade waterfall curtains
  const waterFeatures = Object.freeze([
    // Pool 1 (Upper) animated water surface
    Object.freeze({
      kind: 'surface',
      position: local(68, 52.0, 44),
      size: Object.freeze([r3(27 * VOXEL_SIZE), r3(27 * VOXEL_SIZE)]),
      rotation: Object.freeze([r4(-Math.PI * 0.5), 0, 0]),
      tint: 0x3b8ea5,
      amplitude: 0.03,
      phase: 0.0,
    }),
    // Pool 2 (Middle) animated water surface
    Object.freeze({
      kind: 'surface',
      position: local(76, 34.0, 78),
      size: Object.freeze([r3(33 * VOXEL_SIZE), r3(33 * VOXEL_SIZE)]),
      rotation: Object.freeze([r4(-Math.PI * 0.5), 0, 0]),
      tint: 0x34849c,
      amplitude: 0.035,
      phase: 1.1,
    }),
    // Pool 3 (Lower) animated water surface
    Object.freeze({
      kind: 'surface',
      position: local(66, 16.0, 110),
      size: Object.freeze([r3(31 * VOXEL_SIZE), r3(31 * VOXEL_SIZE)]),
      rotation: Object.freeze([r4(-Math.PI * 0.5), 0, 0]),
      tint: 0x2d7b94,
      amplitude: 0.04,
      phase: 2.2,
    }),
    // Upper cliff feeder waterfall cascade into Pool 1
    Object.freeze({
      kind: 'cascade',
      position: local(68, 59.0, 31.5),
      size: Object.freeze([r3(10 * VOXEL_SIZE), r3(15 * VOXEL_SIZE)]),
      rotation: Object.freeze([0.16, 0, 0]),
      tint: 0x7bc6db,
      amplitude: 0.05,
      phase: 0.4,
    }),
    // Spillway cascade 1 -> 2 plunging into Pool 2
    Object.freeze({
      kind: 'cascade',
      position: local(70, 43.0, 62.5),
      size: Object.freeze([r3(11 * VOXEL_SIZE), r3(19 * VOXEL_SIZE)]),
      rotation: Object.freeze([0.22, 0, 0]),
      tint: 0x82cde0,
      amplitude: 0.055,
      phase: 1.5,
    }),
    // Spillway cascade 2 -> 3 plunging into Pool 3
    Object.freeze({
      kind: 'cascade',
      position: local(69, 25.0, 97.5),
      size: Object.freeze([r3(11 * VOXEL_SIZE), r3(19 * VOXEL_SIZE)]),
      rotation: Object.freeze([0.22, 0, 0]),
      tint: 0x82cde0,
      amplitude: 0.055,
      phase: 2.6,
    }),
  ]);

    _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (gr > r + 10 && gr > b + 8) return y <= 14 ? 'moss' : 'foliage';
    if (r > gr + 26 && r > 130 && y > 18) return 'foliage';
    if (r > gr + 12 && r < 125 && gr < 90 && y > 10) return 'bark';
    if (r < 75 && gr < 75 && b < 80) return 'basalt';
    if (y <= 6 && r < 105 && gr < 90) return 'soil';
    return 'stone';
  });
  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    fluidContainers,
    fluidSources,
    weatherCurtainSpec,
    interactionSockets,
    atomicSpec,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'autumn_pothole_upper_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 4200,
    spillRimY: 2.16,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([Object.freeze({ id: 'open_top', kind: 'open_top', localPos: Object.freeze({ x: 0.4, y: 2.16, z: -0.9 }) })]),
  }),
  Object.freeze({
    id: 'autumn_pothole_mid_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 5800,
    spillRimY: 1.44,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([Object.freeze({ id: 'open_top', kind: 'open_top', localPos: Object.freeze({ x: -0.2, y: 1.44, z: 0.2 }) })]),
  }),
  Object.freeze({
    id: 'autumn_pothole_lower_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 7400,
    spillRimY: 0.72,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([Object.freeze({ id: 'open_top', kind: 'open_top', localPos: Object.freeze({ x: -0.1, y: 0.72, z: 1.4 }) })]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'autumn_gorge_cascade_curtain',
    kind: 'waterfall_sheet',
    thicknessM: 0.75,
    aeratedCore: true,
    flowVelocityMps: 3.1,
    causticDepthAbsorption: 0.48,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ x: 0.4, y: 2.08, z: -0.9 }),
      Object.freeze({ x: -0.2, y: 1.36, z: 0.2 }),
      Object.freeze({ x: -0.1, y: 0.64, z: 1.4 }),
    ]),
  }),
]);

export const weatherCurtainSpec = Object.freeze({
  everydayProfile: Object.freeze({
    fogDensity: 0.018,
    mistLayerHeightM: 1.8,
    sprayIntensity: 0.55,
    windDriftMps: 1.4,
  }),
  anomalyOverrideSpec: Object.freeze({
    eventGated: true,
    defaultActive: false,
    anomalyKind: 'autumn_gorge_flash_mist',
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_pothole_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0.72, z: 2.1 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0.72, z: 1.4 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0.72, z: 2.3 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_maple_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.4, y: 0.72, z: 1.6 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.8, y: 1.2, z: 1.6 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2, y: 0.72, z: 1.6 }), yaw: Math.PI / 2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'pothole_water', kind: 'water', socket: 'sock_pothole_water', at: Object.freeze([-0.1, 0.72, 1.4]) }),
    Object.freeze({ id: 'maple_clue', kind: 'clue', socket: 'sock_maple_clue', at: Object.freeze([1.8, 1.2, 1.6]) }),
  ]),
});

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  fluidContainers,
  fluidSources,
  weatherCurtainSpec,
  interactionSockets,
  atomicSpec,
  build,
});


function _w22aRetagMatte(g, classify) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}
