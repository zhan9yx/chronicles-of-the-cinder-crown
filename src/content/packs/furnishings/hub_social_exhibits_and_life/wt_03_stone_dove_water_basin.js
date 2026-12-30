/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/wt_03_stone_dove_water_basin.js
 * Skill 15 Mastercraft Phase 1 procedural water feature module (WT-03 Seat 10):
 * `c9_exh_stone_dove_water_basin` (石砌喂鸽盆 / Carved Stone Dove Water Basin).
 *
 * Plaza dove-feeding and bathing basin architecture:
 * - Grounded octagonal stepped limestone plinth at y = 0 with weathered moss seams
 *   and a hand-thrown terracotta grain cup brimming with golden millet seeds.
 * - Fluted classical limestone pedestal column with central torus collar and flared
 *   acanthus-corbel bowl support.
 * - Scalloped octagonal dry-stone water bowl with carved dove perches around the rim,
 *   aged bronze overflow drainage spout, three perched ceramic and limestone dove
 *   ornaments, and a genuine hollow recessed bathing cavity (zero baked water voxels;
 *   declared as a closed-shell dry container via `fluidContainers`).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_stone_dove_water_basin';

const VOXEL_SIZE = 0.02; // <= 0.02m furnishings_and_interiors standard
const DIM_X = 88; // 1.76m
const DIM_Y = 76; // 1.52m
const DIM_Z = 88; // 1.76m
const CX = 44;
const CZ = 44;

const FLOOR_VY = 46; // 0.92m recessed dry-stone basin floor
const WATER_VY = 54; // 1.08m live shader water surface
const RIM_VY = 58; // 1.16m scalloped bowl coping rim

export const facadePlan = Object.freeze({
  a: 4,
  b: 84,
  c: 4,
  d: 84,
  grade: 0,
  plate: 58,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Footprint spans x = 4..83, z = 4..83, y = 0..71 -> center (44, 0, 44)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const BASIN_CAVITY = Object.freeze({
  id: 'dove_basin_hollow_bowl',
  kind: 'carved_stone_basin',
  bedY: r4(FLOOR_VY * VOXEL_SIZE),
  lipY: r4(RIM_VY * VOXEL_SIZE),
  surfaceY: r4(WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: 25,
    y0: FLOOR_VY,
    z0: 25,
    x1: 63,
    y1: RIM_VY - 1,
    z1: 63,
  }),
  min: localPos(25, FLOOR_VY, 25),
  max: localPos(64, RIM_VY, 64),
  liveShaderWater: false,
});

const WATER_CAVITIES = Object.freeze([BASIN_CAVITY]);

const WATER_BASIN = Object.freeze({
  id: 'stone_dove_water_basin_bowl',
  kind: 'plaza_birdbath_basin',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  waterY: r4(WATER_VY * VOXEL_SIZE),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  outlet: localPos(CX, WATER_VY, CZ + 38),
  bedY: r4(FLOOR_VY * VOXEL_SIZE),
  lipY: r4(RIM_VY * VOXEL_SIZE),
  surfaceY: r4(WATER_VY * VOXEL_SIZE),
  boundsVoxels: BASIN_CAVITY.boundsVoxels,
  min: BASIN_CAVITY.min,
  max: BASIN_CAVITY.max,
  liveShaderWater: false,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'stone_dove_water_basin_bowl',
    closedShell: true,
    initialMass: 0,
    capacityL: 128,
    spillRimY: r4(WATER_VY * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: r4(RIM_VY * VOXEL_SIZE), z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r4(27 * VOXEL_SIZE),
      }),
      Object.freeze({
        id: 'south_bronze_overflow_spout',
        kind: 'outlet',
        localPos: Object.freeze({ x: 0, y: r4(WATER_VY * VOXEL_SIZE), z: r4(38 * VOXEL_SIZE) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: r4(2 * VOXEL_SIZE),
      }),
    ]),
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3(RIM_VY * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  waterCavities: WATER_CAVITIES,
  hasHollowBasinBowl: true,
  fluidContainers,
});

export const spec = Object.freeze({
  id: entryId,
  nameZh: '石砌喂鸽盆',
  nameEn: 'Carved Stone Dove Water Basin',
  archetype: 'PlaceableInteriorFurnishingBase',
  category: 'furnishing',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  standard: 'furnishings_and_interiors',
  waterBasin: WATER_BASIN,
  fluidContainers,
  dimensionsMeters: Object.freeze({
    width: r3(80 * VOXEL_SIZE),
    height: r3(72 * VOXEL_SIZE),
    depth: r3(80 * VOXEL_SIZE),
  }),
});

const PAL = Object.freeze({
  stoneShadow: 0x5c5c57,
  stoneDark: 0x76756e,
  stoneMid: 0x949186,
  stoneWarm: 0xadaba0,
  stoneLight: 0xc5c1b4,
  stoneCream: 0xdad5c6,
  stoneWet: 0x62686b,
  mortarDark: 0x4b4c48,
  mossDeep: 0x3b5c30,
  mossMid: 0x527a3d,
  mossBright: 0x6d944e,
  bronzeDark: 0x594628,
  bronzeMid: 0x826739,
  bronzeVerdigris: 0x4e8577,
  terracottaDark: 0x8c442a,
  terracottaMid: 0xb55d3c,
  grainGold: 0xd9a841,
  grainBright: 0xebca6e,
  woodScoop: 0x7a5638,
  doveWhite: 0xece8dd,
  doveGrey: 0xb8b5ac,
  doveWing: 0x8f8e88,
  doveBisque: 0xd9c2a6,
  doveBeak: 0xd48b3b,
  doveEye: 0x262423,
});

function hash2(x, z) {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.7071);
}


const PAINT_PAL = Object.freeze({
  [PAL.stoneShadow]: paint('ashlar', PAL.stoneShadow),
  [PAL.stoneDark]: paint('ashlar', PAL.stoneDark),
  [PAL.stoneMid]: paint('ashlar', PAL.stoneMid),
  [PAL.stoneWarm]: paint('ashlar', PAL.stoneWarm),
  [PAL.stoneLight]: paint('ashlar', PAL.stoneLight),
  [PAL.stoneCream]: paint('ashlar', PAL.stoneCream),
  [PAL.stoneWet]: paint('ashlar', PAL.stoneWet),
  [PAL.bronzeDark]: paint('metal', PAL.bronzeDark),
  [PAL.bronzeMid]: paint('metal', PAL.bronzeMid),
  [PAL.bronzeVerdigris]: paint('metal', PAL.bronzeVerdigris),
  [PAL.terracottaDark]: paint('tile', PAL.terracottaDark),
  [PAL.terracottaMid]: paint('tile', PAL.terracottaMid),
});

function samplePainted(col, x, y, z) {
  const fn = typeof col === 'number' ? PAINT_PAL[col] : null;
  return fn ? fn(x, y, z) : col;
}

function setSafe(g, x, y, z, col, mat = 'ashlar') {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, samplePainted(col, x, y, z), mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'ashlar') {
  const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx = Math.min(DIM_X - 1, Math.floor(Math.max(x0, x1)));
  const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by = Math.min(DIM_Y - 1, Math.floor(Math.max(y0, y1)));
  const az = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz = Math.min(DIM_Z - 1, Math.floor(Math.max(z0, z1)));
  if (ax > bx || ay > by || az > bz) return;
  const painted = typeof col === 'number' && PAINT_PAL[col] ? PAINT_PAL[col] : col;
  g.box(ax, ay, az, bx, by, bz, painted, mat);
}

/**
 * 1. Grounded octagonal stepped limestone plinth (y = 0..14) with moss seams.
 */
function buildSteppedPlinth(g) {
  const tiers = [
    { y0: 0, y1: 5, maxR: 39.5, mainCol: PAL.stoneMid, capCol: PAL.stoneLight },
    { y0: 6, y1: 10, maxR: 30.5, mainCol: PAL.stoneWarm, capCol: PAL.stoneCream },
    { y0: 11, y1: 14, maxR: 20.5, mainCol: PAL.stoneDark, capCol: PAL.stoneLight },
  ];

  for (let x = 4; x <= 83; x++) {
    for (let z = 4; z <= 83; z++) {
      const dx = x - CX;
      const dz = z - CZ;
      const od = octDist(dx, dz);

      for (let ti = 0; ti < tiers.length; ti++) {
        const tier = tiers[ti];
        if (od > tier.maxR) continue;

        const blockH = hash2(Math.floor(x / 8) + ti * 13, Math.floor(z / 8));
        const isJoint = (x % 8 === 0 || z % 8 === 0) && od > tier.maxR - 8;

        for (let y = tier.y0; y <= tier.y1; y++) {
          let col = y === tier.y1 ? tier.capCol : tier.mainCol;
          if (y === tier.y1 && isJoint) {
            col = blockH < 0.45 ? PAL.mossDeep : PAL.mortarDark;
          } else if (y === tier.y1 && blockH > 0.84 && od > tier.maxR - 4) {
            col = PAL.mossMid;
          } else if (y === tier.y0 && ti > 0) {
            col = PAL.stoneShadow;
          }
          // Damp splash darkening directly under the south bronze overflow spout
          if (ti <= 1 && Math.abs(dx) <= 4 && dz >= 30 && dz <= 39 && y === tier.y1) {
            col = PAL.stoneWet;
          }
          const mat = (col === PAL.mossDeep || col === PAL.mossMid) ? 'foliage' : 'ashlar';
          g.set(x, y, z, samplePainted(col, x, y, z), mat);
        }
      }
    }
  }
}

/**
 * 2. Fluted classical limestone pedestal column & flared acanthus capital (y = 15..41).
 */
function buildFlutedPedestal(g) {
  for (let y = 15; y <= 41; y++) {
    let baseR;
    if (y <= 17) {
      baseR = 17.5 - (y - 15) * 1.2; // Base scotia moulding
    } else if (y >= 25 && y <= 27) {
      baseR = 14.5; // Central carved torus band
    } else if (y >= 34) {
      // Flared corbel capital supporting bowl underside
      const t = (y - 33) / 8;
      baseR = 13.0 + t * t * 15.0;
    } else {
      baseR = 13.0;
    }

    const rMax = Math.ceil(baseR + 2);
    for (let x = CX - rMax; x <= CX + rMax; x++) {
      for (let z = CZ - rMax; z <= CZ + rMax; z++) {
        const dx = x - CX;
        const dz = z - CZ;
        const dist = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);

        // 8 concave vertical flutes on shaft (y = 18..33, excluding torus band)
        let rLimit = baseR;
        let isFluteRecess = false;
        if (y >= 18 && y <= 33 && (y < 25 || y > 27)) {
          const fluteWave = Math.cos(angle * 8);
          if (fluteWave > 0.25) {
            rLimit -= 1.3 * (fluteWave - 0.25);
            isFluteRecess = true;
          }
        } else if (y >= 35) {
          // Carved acanthus leaf ribs radiating outward
          const ribWave = Math.cos(angle * 8);
          rLimit += ribWave * 0.9;
        }

        if (dist > rLimit) continue;

        let col = PAL.stoneWarm;
        if (y >= 25 && y <= 27) col = PAL.stoneCream;
        else if (isFluteRecess && dist > rLimit - 1.4) col = PAL.stoneDark;
        else if (y >= 35 && Math.cos(angle * 8) > 0.5 && dist > rLimit - 1.5) col = PAL.stoneCream;
        else if (y <= 16) col = PAL.mossDeep;
        else if (y % 4 === 0) col = PAL.stoneLight;

        setSafe(g, x, y, z, col, col === PAL.mossDeep ? 'foliage' : 'ashlar');
      }
    }
  }
}

/**
 * 3. Scalloped octagonal dry-stone water bowl with hollow bathing cavity (y = 40..58).
 */
function buildScallopedWaterBowl(g) {
  for (let y = 40; y <= RIM_VY; y++) {
    const t = (y - 40) / (RIM_VY - 40);
    // Outer bowl radius flares from 24.5 to 33.5; coping projects to 35.5 at y = 56..58
    const outerR = y >= 56 ? 35.2 : 24.5 + Math.pow(t, 0.72) * 9.2;
    // Inner hollow cavity starts at FLOOR_VY = 46
    const innerR = y < FLOOR_VY ? -1 : 23.0 + ((y - FLOOR_VY) / (RIM_VY - FLOOR_VY)) * 4.2;

    const rBound = Math.ceil(outerR + 3);
    for (let x = CX - rBound; x <= CX + rBound; x++) {
      for (let z = CZ - rBound; z <= CZ + rBound; z++) {
        const dx = x - CX;
        const dz = z - CZ;
        const od = octDist(dx, dz);
        const angle = Math.atan2(dz, dx);

        // Scalloped flutes on exterior bowl wall & dove-perch lobes at the 8 vertices on the rim
        const scallop = y >= 56
          ? Math.max(0, Math.cos((angle + Math.PI / 8) * 8)) * 1.4
          : Math.cos(angle * 16) * 0.85;
        const effOuter = outerR + scallop;

        if (od > effOuter) continue;
        if (innerR > 0 && od < innerR) continue;

        let col;
        if (y === FLOOR_VY - 1 && od < 23.5) {
          // Carved dry-stone inner basin floor (damp pale stone + central medallion)
          col = od < 8 ? PAL.stoneLight : od < 16 ? PAL.stoneMid : PAL.stoneWet;
        } else if (y >= 56) {
          // Dressed carved rim coping with subtle dove-relief banding
          col = y === RIM_VY ? PAL.stoneCream : PAL.stoneLight;
          if (y === RIM_VY && Math.abs(Math.sin(angle * 8)) < 0.08) col = PAL.stoneDark;
        } else if (innerR > 0 && od < innerR + 1.8) {
          // Damp inner dry-stone bowl lining
          col = y <= WATER_VY + 1 ? PAL.stoneWet : PAL.stoneMid;
        } else {
          // Exterior scalloped relief wall
          col = Math.cos(angle * 16) > 0.2 ? PAL.stoneLight : PAL.stoneWarm;
          if (y <= 43) col = PAL.stoneDark;
        }

        setSafe(g, x, y, z, col, 'ashlar');
      }
    }
  }

  // Carved south overflow notch for the bronze drainage spout
  g.clearBox(CX - 2, WATER_VY, CZ + 26, CX + 2, RIM_VY, CZ + 37);

  // Ornamental aged-bronze drainage spout projecting from the south rim (`metal`)
  boxSafe(g, CX - 2, WATER_VY - 1, CZ + 26, CX + 2, WATER_VY, CZ + 38, PAL.bronzeDark, 'metal');
  boxSafe(g, CX - 2, WATER_VY + 1, CZ + 29, CX - 2, WATER_VY + 2, CZ + 37, PAL.bronzeMid, 'metal');
  boxSafe(g, CX + 2, WATER_VY + 1, CZ + 29, CX + 2, WATER_VY + 2, CZ + 37, PAL.bronzeMid, 'metal');
  // Verdigris patina lip & collar flange
  boxSafe(g, CX - 3, WATER_VY - 2, CZ + 32, CX + 3, WATER_VY + 2, CZ + 33, PAL.bronzeVerdigris, 'metal');
  boxSafe(g, CX - 1, WATER_VY - 1, CZ + 38, CX + 1, WATER_VY, CZ + 39, PAL.bronzeMid, 'metal');
}

/**
 * 4. Sculpt a perched stone/ceramic dove ornament resting on the bowl rim.
 */
function buildPerchedDove(g, cx, baseY, cz, dirX, dirZ, bodyCol, wingCol, mat = 'ashlar') {
  // Plump rounded dove body oriented along (dirX, dirZ)
  boxSafe(g, cx - 2, baseY, cz - 2, cx + 2, baseY + 4, cz + 2, bodyCol, mat);
  boxSafe(g, cx - 3, baseY + 1, cz - 1, cx + 3, baseY + 3, cz + 1, wingCol, mat);
  boxSafe(g, cx - 1, baseY + 1, cz - 3, cx + 1, baseY + 3, cz + 3, bodyCol, mat);

  // Raised chest & curved neck toward facing direction
  const hx = cx + dirX * 2;
  const hz = cz + dirZ * 2;
  boxSafe(g, hx - 1, baseY + 4, hz - 1, hx + 1, baseY + 8, hz + 1, bodyCol, mat);
  // Head crown (reaches baseY + 12 = y 71 on primary dove)
  boxSafe(g, hx - 1, baseY + 9, hz - 1, hx + 1, baseY + 11, hz + 1, bodyCol, mat);
  setSafe(g, hx, baseY + 12, hz, bodyCol, mat);

  // Dark bead eyes & warm ochre beak
  if (dirX !== 0) {
    setSafe(g, hx, baseY + 10, hz - 1, PAL.doveEye, mat);
    setSafe(g, hx, baseY + 10, hz + 1, PAL.doveEye, mat);
    boxSafe(g, hx + dirX * 2, baseY + 9, hz, hx + dirX * 3, baseY + 10, hz, PAL.doveBeak, mat);
  } else {
    setSafe(g, hx - 1, baseY + 10, hz, PAL.doveEye, mat);
    setSafe(g, hx + 1, baseY + 10, hz, PAL.doveEye, mat);
    boxSafe(g, hx, baseY + 9, hz + dirZ * 2, hx, baseY + 10, hz + dirZ * 3, PAL.doveBeak, mat);
  }

  // Fanned tail feathers extending opposite the facing direction
  const tx = cx - dirX * 3;
  const tz = cz - dirZ * 3;
  boxSafe(g, tx - 1, baseY + 1, tz - 1, tx + 1, baseY + 3, tz + 1, wingCol, mat);
  boxSafe(g, tx - dirX * 2, baseY, tz - dirZ * 2, tx - dirX, baseY + 2, tz - dirZ, wingCol, mat);
}

/**
 * 5. Terracotta grain cup brimming with golden millet seeds & moss accents on plinth.
 */
function buildGrainCupAndMoss(g) {
  // Hand-thrown terracotta grain cup on the south-west Tier 2 plinth step (y = 11..18)
  const gx = 24;
  const gz = 62;
  boxSafe(g, gx - 3, 11, gz - 3, gx + 3, 12, gz + 3, PAL.terracottaDark, 'tile');
  boxSafe(g, gx - 4, 13, gz - 4, gx + 4, 16, gz + 4, PAL.terracottaMid, 'tile');
  // Hollow cup rim with mounded golden millet seeds inside
  boxSafe(g, gx - 3, 16, gz - 3, gx + 3, 17, gz + 3, PAL.grainGold, 'thatch');
  boxSafe(g, gx - 2, 18, gz - 2, gx + 2, 18, gz + 2, PAL.grainBright, 'thatch');

  // Tiny wooden grain scoop resting next to the terracotta cup
  boxSafe(g, gx + 5, 11, gz + 1, gx + 9, 12, gz + 2, PAL.woodScoop, 'timber');
  boxSafe(g, gx + 9, 11, gz, gx + 11, 12, gz + 3, PAL.woodScoop, 'timber');
  setSafe(g, gx + 10, 13, gz + 1, PAL.grainBright, 'thatch');

  // Scattered millet grain specks on the limestone step
  for (const [sx, sz] of [[28, 67], [31, 65], [22, 68], [26, 70], [33, 62]]) {
    setSafe(g, sx, 11, sz, PAL.grainBright, 'thatch');
  }

  // Lush weathered moss cushions tucked at plinth corners & pedestal joints
  const mossClusters = [
    [13, 6, 36],
    [74, 6, 34],
    [72, 6, 60],
    [32, 11, 24],
    [58, 11, 26],
  ];
  for (const [mx, my, mz] of mossClusters) {
    boxSafe(g, mx - 2, my, mz - 2, mx + 2, my + 1, mz + 2, PAL.mossDeep, 'foliage');
    boxSafe(g, mx - 1, my + 2, mz - 1, mx + 1, my + 2, mz + 1, PAL.mossBright, 'foliage');
  }
}

export function build(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  // 1. Grounded octagonal stepped limestone plinth
  buildSteppedPlinth(g);

  // 2. Fluted classical limestone pedestal & acanthus capital
  buildFlutedPedestal(g);

  // 3. Scalloped octagonal dry-stone water bowl & bronze overflow spout
  buildScallopedWaterBowl(g);

  // 4. Three perched ceramic & carved limestone dove ornaments around the rim
  buildPerchedDove(g, CX - 20, RIM_VY + 1, CZ - 24, 1, 0, PAL.doveWhite, PAL.doveGrey, 'glaze'); // NW white ceramic dove (top y = 71)
  buildPerchedDove(g, CX + 22, RIM_VY + 1, CZ - 22, -1, 0, PAL.doveGrey, PAL.doveWing, 'ashlar'); // NE carved stone dove
  buildPerchedDove(g, CX + 30, RIM_VY + 1, CZ + 8, -1, 0, PAL.doveBisque, PAL.doveGrey, 'tile'); // E warm bisque dove

  // 5. Terracotta grain cup, scattered millet seeds & weathered moss tufts
  buildGrainCupAndMoss(g);

  // 6. Strict zero-baked-water enforcement inside the hollow basin bowl cavity
  g.clearBox(
    BASIN_CAVITY.boundsVoxels.x0,
    BASIN_CAVITY.boundsVoxels.y0,
    BASIN_CAVITY.boundsVoxels.z0,
    BASIN_CAVITY.boundsVoxels.x1,
    BASIN_CAVITY.boundsVoxels.y1,
    BASIN_CAVITY.boundsVoxels.z1
  );

  const kineticParts = Object.freeze([]);

  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    fluidContainers,
    interactionSockets,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });
}


export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'dove_basin_feed_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.16, z: 0.72 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.35 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'dove_basin_station',
      kind: 'station',
      domain: 'water_basin',
      socket: 'dove_basin_feed_station',
      at: Object.freeze([0, 1.16, 0.72]),
    }),
  ]),
});

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  fluidContainers,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  build,
};
