/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p3a_stepped_stone_well.js
 * Phase 3 Wave P3A02 Mastercraft module:
 * `c8_str_stepped_stone_well` (石阶汲水井 / Three-Step Rope-Worn Bluestone Well).
 *
 * Town-square octagonal three-step bluestone drawing well with Turn 14 3D `waterLayout` v2:
 * - Three-tier octagonal bluestone plinth grounded at y = 0 with beveled ashlar joints,
 *   mossy crevices, and a deep carved drainage gutter spilling across the front-east apron.
 * - Octagonal coursed bluestone curb enclosing a deep hollow wet-masonry well shaft
 *   (zero baked static flat water voxels), topped by overhanging mitered coping stones
 *   with rope-worn grooves carved into the drawing lip.
 * - Twin riveted wrought-iron stanchions and scrolled overhead pulley arch supporting a
 *   grooved bronze sheave wheel, vertical hemp drawing rope, side tie-off cleat, and a
 *   coiled hemp rope on the coping ledge.
 * - Iron-hooped staved oak water bucket resting on the middle step with reinforced forged-iron
 *   ear lugs and a continuous thick-section bail handle that stays fully connected under LOD1
 *   2x2x2 decimation (zero floating or detached voxels).
 * - Turn 14 3D `waterLayout` v2 (`version: 2`, `pools` + `flows`) with high-visibility surface
 *   ripples (`waveM = 0.034` in the well shaft, `waveM = 0.028` in the apron drainage gutter)
 *   and active groundwater/rope-drip/overflow streams for clear multi-frame water motion.
 */

import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c8_str_stepped_stone_well';

const VOXEL_SIZE = 0.008; // <= 0.008m V3 standard
const DIM_X = 120; // occupied x = 2..117 (116 voxels = 0.928m)
const DIM_Y = 112; // occupied y = 0..107 (108 voxels = 0.864m)
const DIM_Z = 120; // occupied z = 2..117 (116 voxels = 0.928m)

const CX = 60;
const CZ = 60;

export const facadePlan = Object.freeze({
  a: 10,
  b: 110,
  c: 10,
  d: 110,
  grade: 0,
  plate: 56,
});

const r4 = (n) => Number(n.toFixed(4));

const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const WELL_FLOOR_VY = 6; // 0.048m
const WELL_RIM_VY = 56; // 0.448m
const WELL_WATER_VY = 32; // 0.256m
const WELL_WAVE_M = 0.034; // 0.256 + 0.034 = 0.290 < 0.448

const GUTTER_FLOOR_VY = 3; // 0.024m
const GUTTER_RIM_VY = 14; // 0.112m
const GUTTER_WATER_VY = 8.5; // 0.068m
const GUTTER_WAVE_M = 0.028; // 0.024 < 0.068 - 0.028 (0.040) && 0.068 + 0.028 (0.096) < 0.112

const NOMINAL_CX = 60.5;
const NOMINAL_CZ = 60.5;

function buildWellOctagonXZ(cx, cz, radiusVoxels) {
  const pts = [];
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const x = r4((CX + Math.cos(a) * radiusVoxels - cx) * VOXEL_SIZE);
    const z = r4((CZ + Math.sin(a) * radiusVoxels - cz) * VOXEL_SIZE);
    pts.push(Object.freeze([x, z]));
  }
  return Object.freeze(pts);
}

function buildWaterLayout(cx = NOMINAL_CX, cz = NOMINAL_CZ, minVY = 0) {
  const lx = (x) => r4((x - cx) * VOXEL_SIZE);
  const ly = (y) => r4((y - minVY) * VOXEL_SIZE);
  const lz = (z) => r4((z - cz) * VOXEL_SIZE);

  // Octagonal well shaft interior has radius 18.8 voxels; inset to 17.6 for zero wall clipping.
  const shaftOutline = buildWellOctagonXZ(cx, cz, 17.6);

  // Carved mossy drainage gutter interior spans x = 73..79, z = 84..106.
  const gx0 = lx(72.75);
  const gx1 = lx(79.25);
  const gz0 = lz(84.5);
  const gz1 = lz(105.5);

  return Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'well_shaft_pool',
        outlineXZ: shaftOutline,
        bottomY: ly(WELL_FLOOR_VY),
        levelY: ly(WELL_WATER_VY),
        rimY: ly(WELL_RIM_VY),
        waveM: WELL_WAVE_M,
      }),
      Object.freeze({
        id: 'apron_drainage_gutter',
        outlineXZ: Object.freeze([
          Object.freeze([gx0, gz0]),
          Object.freeze([gx1, gz0]),
          Object.freeze([gx1, gz1]),
          Object.freeze([gx0, gz1]),
        ]),
        bottomY: ly(GUTTER_FLOOR_VY),
        levelY: ly(GUTTER_WATER_VY),
        rimY: ly(GUTTER_RIM_VY),
        waveM: GUTTER_WAVE_M,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'well_rope_drip_pour',
        kind: 'pour',
        source: Object.freeze([lx(CX - 5), ly(54), lz(CZ + 0.5)]),
        receiver: 'well_shaft_pool',
        landingXZ: Object.freeze([lx(CX - 5), lz(CZ + 0.5)]),
        widthM: 0.026,
      }),
      Object.freeze({
        id: 'well_spring_inflow_pour',
        kind: 'pour',
        source: Object.freeze([lx(CX), ly(39.5), lz(43.5)]),
        receiver: 'well_shaft_pool',
        landingXZ: Object.freeze([lx(CX), lz(49.0)]),
        widthM: 0.028,
      }),
      Object.freeze({
        id: 'gutter_overflow_pour',
        kind: 'pour',
        source: Object.freeze([lx(76), ly(15.5), lz(84.5)]),
        receiver: 'apron_drainage_gutter',
        landingXZ: Object.freeze([lx(76), lz(89.0)]),
        widthM: 0.024,
      }),
    ]),
  });
}



const WELL_SHAFT_BASIN = Object.freeze({
  id: 'stepped_bluestone_well_shaft',
  kind: 'masonry_well_shaft',
  floorY: r4(WELL_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(WELL_RIM_VY * VOXEL_SIZE),
  waterY: r4(WELL_WATER_VY * VOXEL_SIZE),
  freeboard: r4((WELL_RIM_VY - WELL_WATER_VY) * VOXEL_SIZE),
  waveM: WELL_WAVE_M,
  outlet: localPos(76, GUTTER_WATER_VY, 106),
  bedYMeters: r4(WELL_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(WELL_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(WELL_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: 41,
    y0: WELL_FLOOR_VY,
    z0: 41,
    x1: 79,
    y1: WELL_RIM_VY,
    z1: 79,
  }),
  rimBoundsVoxels: Object.freeze({
    x0: 29,
    y0: 24,
    z0: 29,
    x1: 91,
    y1: WELL_RIM_VY,
    z1: 91,
  }),
  min: localPos(41, WELL_FLOOR_VY, 41),
  max: localPos(79, WELL_RIM_VY, 79),
  liveShaderWater: true,
});

const DRAINAGE_GUTTER_CAVITY = Object.freeze({
  id: 'well_apron_drainage_gutter',
  kind: 'stone_drainage_trough',
  floorY: r4(GUTTER_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(GUTTER_RIM_VY * VOXEL_SIZE),
  waterY: r4(GUTTER_WATER_VY * VOXEL_SIZE),
  freeboard: r4((GUTTER_RIM_VY - GUTTER_WATER_VY) * VOXEL_SIZE),
  waveM: GUTTER_WAVE_M,
  outlet: localPos(76, GUTTER_WATER_VY, 106),
  bedYMeters: r4(GUTTER_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(GUTTER_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(GUTTER_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: 73,
    y0: GUTTER_FLOOR_VY,
    z0: 84,
    x1: 79,
    y1: GUTTER_RIM_VY,
    z1: 106,
  }),
  min: localPos(73, GUTTER_FLOOR_VY, 84),
  max: localPos(79, GUTTER_RIM_VY, 106),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([WELL_SHAFT_BASIN, DRAINAGE_GUTTER_CAVITY]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '石阶汲水井',
  nameZh: '石阶汲水井',
  nameEn: 'Three-Step Rope-Worn Bluestone Well',
  lore: '城镇广场中央的三级八角青石汲水古井，井栏石缘被岁月麻绳磨出温润深槽，锻铁卷草滑轮架悬青铜滑轮，中阶置厚耳铁箍橡木水桶，石阶侧畔凿有长满青苔的活水排水石槽。',
  category: 'prop',
  archetype: 'ArchitecturalBuildingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: facadePlan.grade,
  waterBasin: WELL_SHAFT_BASIN,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  dimensionsMeters: Object.freeze([
    r4(116 * VOXEL_SIZE),
    r4(108 * VOXEL_SIZE),
    r4(116 * VOXEL_SIZE),
  ]),
  tags: Object.freeze(['town_square', 'well', 'bluestone', 'water_feature']),
});

const PAL = Object.freeze({
  STONE_DARK: 0x4b535b,
  STONE_MID: 0x626b74,
  STONE_LIGHT: 0x7b858f,
  STONE_COOL: 0x55626f,
  MORTAR_DARK: 0x3b4147,
  WET_STONE: 0x364048,
  WET_SLATE: 0x2a353d,
  COPING_PALE: 0x8d959c,
  COPING_BUFF: 0x999588,
  ROPE_GROOVE: 0xaca08a,
  MOSS_DEEP: 0x3e5834,
  MOSS_BRIGHT: 0x567741,
  LICHEN_SAGE: 0x768b67,
  OAK_DARK: 0x5b3b23,
  OAK_MID: 0x775031,
  OAK_LIGHT: 0x916742,
  ROPE_HEMP: 0xb69c6d,
  ROPE_DARK: 0x8e744b,
  IRON_DARK: 0x2c3035,
  IRON_EDGE: 0x454b52,
  BRONZE_MID: 0x9c7b42,
  BRONZE_BRIGHT: 0xc29f59,
});

const hash3 = (x, y, z) => {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const octDist = (dx, dz) => {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
};

function stoneColor(x, y, z, wet = false, coping = false) {
  const bx = x >> 3;
  const by = Math.floor(y / 6);
  const bz = z >> 3;
  const bn = hash3(bx, by, bz);

  if (wet) {
    if (bn < 0.35) return PAL.WET_SLATE;
    if (bn < 0.78) return PAL.WET_STONE;
    return PAL.STONE_DARK;
  }
  if (coping) {
    const cx = x >> 3;
    const cz = z >> 3;
    const cn = hash3(cx, 13, cz);
    if (cn < 0.45) return PAL.COPING_PALE;
    if (cn < 0.82) return PAL.COPING_BUFF;
    return PAL.STONE_LIGHT;
  }
  const stagger = (by % 2) * 6;
  const isJoint =
    y % 8 === 0 ||
    (x + stagger) % 14 === 0 ||
    (z + stagger) % 14 === 0;
  if (isJoint) return PAL.MORTAR_DARK;
  if (bn < 0.25) return PAL.STONE_DARK;
  if (bn < 0.52) return PAL.STONE_COOL;
  if (bn < 0.80) return PAL.STONE_MID;
  return PAL.STONE_LIGHT;
}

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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'well_shaft',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 260,
    rimHeightM: 0.9,
    innerBounds: Object.freeze({
      min: Object.freeze([-0.45, 0.1, -0.45]),
      max: Object.freeze([0.45, 0.85, 0.45]),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'well_water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.448, z: 0.24 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
  }),
  Object.freeze({
    id: 'well_winch_control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.23, y: 0.528, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 0 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'well_water_draw',
      kind: 'water',
      socket: 'well_water_draw',
      at: Object.freeze([0, 0.448, 0.24]),
    }),
    Object.freeze({
      id: 'well_winch_control',
      kind: 'control',
      socket: 'well_winch_control',
      at: Object.freeze([0.23, 0.528, 0]),
    }),
  ]),
});

const WELL_MATERIAL_KEYS = Object.freeze([
  'stone',
  'forged_metal',
  'timber',
  'fabric',
  'foliage',
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "well_shaft_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -0.004,
      y: 0.698,
      z: -0.004,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: WELL_MATERIAL_KEYS,
  });

  const setMatte = (x, y, z, color, mat = 'stone') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.set(ix, iy, iz, color, mat);
  };

  const setMetal = (x, y, z, color) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.set(ix, iy, iz, color, 'forged_metal');
  };

  const clearVoxel = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.clear(ix, iy, iz);
  };

  // 1. Three-Step Octagonal Bluestone Plinth (y = 0..23) with central hollow shaft (y >= 6)
  const stepTiers = [
    { y0: 0, y1: 7, radius: 57.2 },
    { y0: 8, y1: 15, radius: 47.2 },
    { y0: 16, y1: 23, radius: 37.2 },
  ];

  for (const tier of stepTiers) {
    for (let y = tier.y0; y <= tier.y1; y += 1) {
      const topBevel = y === tier.y1 ? 0.6 : 0;
      const rOuter = tier.radius - topBevel;
      for (let z = 2; z <= 117; z += 1) {
        for (let x = 2; x <= 117; x += 1) {
          const dx = x - CX;
          const dz = z - CZ;
          const od = octDist(dx, dz);
          if (od > rOuter) continue;

          const rShaft = Math.hypot(dx, dz);
          if (y >= WELL_FLOOR_VY && rShaft < 18.8) continue;

          const nearInner = rShaft < 21.5 && y >= WELL_FLOOR_VY;
          const isStepTop = y === tier.y1;
          const pn = hash3(x >> 2, y >> 2, z >> 2);

          let col = stoneColor(x, y, z, nearInner, false);
          if (isStepTop && od > rOuter - 3.0 && pn > 0.78) {
            col = pn > 0.90 ? PAL.MOSS_BRIGHT : PAL.MOSS_DEEP;
          } else if (y <= 3 && od > rOuter - 2.5 && pn > 0.72) {
            col = pn > 0.86 ? PAL.MOSS_DEEP : PAL.LICHEN_SAGE;
          } else if (y === WELL_FLOOR_VY - 1 && rShaft < 19.5) {
            col = PAL.WET_SLATE;
          }
          const isMoss =
            col === PAL.MOSS_DEEP || col === PAL.MOSS_BRIGHT || col === PAL.LICHEN_SAGE;
          setMatte(x, y, z, col, isMoss ? 'foliage' : 'stone');
        }
      }
    }
  }

  // 2. Deep Carved Mossy Drainage Gutter on Front-East Apron (x = 73..79, z = 84..106, y = 3..14)
  //    Plus carved stone overflow gargoyle lip at z = 82..85, y = 15..16
  for (let z = 82; z <= 108; z += 1) {
    for (let x = 70; x <= 82; x += 1) {
      const absDx = Math.abs(x - 76);
      if (absDx <= 3.2 && z >= 84 && z <= 106) {
        for (let y = GUTTER_FLOOR_VY; y <= 15; y += 1) {
          clearVoxel(x, y, z);
        }
        setMatte(
          x,
          GUTTER_FLOOR_VY - 1,
          z,
          hash3(x >> 2, GUTTER_FLOOR_VY, z >> 2) < 0.5 ? PAL.WET_SLATE : PAL.WET_STONE,
          'stone',
        );
      } else if (absDx <= 5.5 && z >= 83 && z <= 107) {
        const pn = hash3(x >> 2, 3, z >> 2);
        const rimCol = pn > 0.52 ? (pn > 0.78 ? PAL.MOSS_BRIGHT : PAL.MOSS_DEEP) : PAL.WET_STONE;
        for (let y = GUTTER_FLOOR_VY; y <= GUTTER_RIM_VY; y += 1) {
          const isRimMoss = y === GUTTER_RIM_VY && rimCol !== PAL.WET_STONE;
          setMatte(x, y, z, y === GUTTER_RIM_VY ? rimCol : PAL.WET_STONE, isRimMoss ? 'foliage' : 'stone');
        }
      }
    }
  }
  // Carved stone overflow spout lip feeding the drainage gutter at (76, 15.5, 84.5)
  for (let x = 74; x <= 78; x += 1) {
    for (let z = 82; z <= 85; z += 1) {
      setMatte(x, 15, z, PAL.WET_STONE, 'stone');
      if (x === 74 || x === 78) setMatte(x, 16, z, PAL.MOSS_DEEP, 'foliage');
    }
  }

  // 3. Octagonal Bluestone Well Curb (y = 24..50) & Hollow Wet-Masonry Shaft
  for (let y = 24; y <= 50; y += 1) {
    for (let z = 28; z <= 92; z += 1) {
      for (let x = 28; x <= 92; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const od = octDist(dx, dz);
        const rd = Math.hypot(dx, dz);
        if (od > 28.8 || rd < 18.8) continue;

        const isInterior = rd < 21.2;
        const pn = hash3(x >> 2, y >> 2, z >> 2);
        const isWaterlineMoss = isInterior && y >= 29 && y <= 36 && pn > 0.52;
        let col;
        if (isWaterlineMoss) {
          col = pn > 0.76 ? PAL.MOSS_BRIGHT : PAL.MOSS_DEEP;
        } else if (isInterior) {
          col = stoneColor(x, y, z, y <= 40, false);
        } else {
          col = stoneColor(x, y, z, y <= 27 && pn > 0.45, false);
          if (y <= 26 && od > 27.5 && pn > 0.72) {
            col = PAL.MOSS_DEEP;
          }
        }
        const isMoss = col === PAL.MOSS_DEEP || col === PAL.MOSS_BRIGHT;
        setMatte(x, y, z, col, isMoss ? 'foliage' : 'stone');
      }
    }
  }
  // Carved mossy groundwater weep-spout on inner north shaft wall (x = 58..62, y = 39..41, z = 41..43)
  for (let x = 58; x <= 62; x += 1) {
    for (let z = 41; z <= 43; z += 1) {
      setMatte(x, 39, z, PAL.WET_SLATE, 'stone');
      if (x === 58 || x === 62) setMatte(x, 40, z, PAL.MOSS_DEEP, 'foliage');
    }
  }

  // 4. Overhanging Carved Coping Rim (y = 51..56) with Rope-Worn Grooves
  for (let y = 51; y <= WELL_RIM_VY; y += 1) {
    const outerR = y === 51 ? 30.0 : y === WELL_RIM_VY ? 30.2 : 31.2;
    const innerR = y === WELL_RIM_VY ? 18.4 : 17.8;
    for (let z = 26; z <= 94; z += 1) {
      for (let x = 26; x <= 94; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const od = octDist(dx, dz);
        const rd = Math.hypot(dx, dz);
        if (od > outerR || rd < innerR) continue;

        const onFrontLip = dz > 14 && rd < 25.5;
        const grooveA = Math.abs(dx) <= 1.6 && onFrontLip;
        const grooveB = Math.abs(dx + 6) <= 1.2 && onFrontLip;
        const grooveC = Math.abs(dx - 5) <= 1.2 && onFrontLip;
        if (y >= 55 && (grooveA || grooveB || grooveC)) {
          continue;
        }
        if (y === 54 && grooveA && Math.abs(dx) <= 0.8) {
          continue;
        }

        const onMiter = Math.abs(Math.abs(dx) - Math.abs(dz)) < 0.7 && y >= 53;
        let col = stoneColor(x, y, z, false, true);
        if (onMiter) {
          col = PAL.MORTAR_DARK;
        } else if (
          y >= 53 &&
          onFrontLip &&
          (Math.abs(dx) <= 2.5 || Math.abs(dx + 6) <= 2.0 || Math.abs(dx - 5) <= 2.0)
        ) {
          col = PAL.ROPE_GROOVE;
        } else if (y === WELL_RIM_VY && hash3(x >> 2, 19, z >> 2) > 0.88) {
          col = PAL.LICHEN_SAGE;
        }
        setMatte(x, y, z, col, col === PAL.LICHEN_SAGE ? 'foliage' : 'stone');
      }
    }
  }

  // 5. Wrought-Iron Pulley Arch Bracket, Side Stanchions, Scrollwork & Bronze Wheel
  for (const side of [-1, 1]) {
    const px = CX + side * 30;
    for (let y = 47; y <= 57; y += 1) {
      for (let z = CZ - 4; z <= CZ + 4; z += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const isRivet = (y === 49 || y === 55) && Math.abs(z - CZ) === 2;
          setMetal(px + dx, y, z, isRivet ? PAL.IRON_EDGE : PAL.IRON_DARK);
        }
      }
    }
    for (let y = 57; y <= 75; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.abs(dz) === 2 && Math.abs(dx) === 1) continue;
          const col = Math.abs(dx) === 1 && y % 6 === 0 ? PAL.IRON_EDGE : PAL.IRON_DARK;
          setMetal(px + dx, y, CZ + dz, col);
        }
      }
    }
    for (let t = 0; t <= 24; t += 1) {
      const ang = (t / 24) * Math.PI * 1.4;
      const sx = px - side * (4 + Math.cos(ang) * 4.5);
      const sy = 67 + Math.sin(ang) * 4.5;
      setMetal(sx, sy, CZ, PAL.IRON_DARK);
      setMetal(sx, sy, CZ + 1, PAL.IRON_EDGE);
      setMetal(sx, sy, CZ - 1, PAL.IRON_DARK);
    }
  }

  // Semicircular forged-iron arch (apex y = 105)
  const archR = 30;
  const archCy = 75;
  for (let i = 0; i <= 180; i += 1) {
    const theta = (i / 180) * Math.PI;
    for (let dr = -1.2; dr <= 1.2; dr += 0.6) {
      const rx = CX - Math.cos(theta) * (archR + dr);
      const ry = archCy + Math.sin(theta) * (archR + dr);
      for (let dz = -1; dz <= 1; dz += 1) {
        const col = Math.abs(dr) > 0.8 ? PAL.IRON_EDGE : PAL.IRON_DARK;
        setMetal(rx, ry, CZ + dz, col);
      }
    }
    if (i % 2 === 0 && theta > 0.15 && theta < Math.PI - 0.15) {
      const ix = CX - Math.cos(theta) * (archR - 4.2);
      const iy = archCy + Math.sin(theta) * (archR - 4.2);
      setMetal(ix, iy, CZ, PAL.IRON_DARK);
    }
  }

  // Finial spike at arch apex (y = 105..107)
  for (let y = 105; y <= 107; y += 1) {
    setMetal(CX, y, CZ, y === 107 ? PAL.BRONZE_BRIGHT : PAL.IRON_EDGE);
    if (y === 105) {
      setMetal(CX - 1, y, CZ, PAL.IRON_DARK);
      setMetal(CX + 1, y, CZ, PAL.IRON_DARK);
      setMetal(CX, y, CZ - 1, PAL.IRON_DARK);
      setMetal(CX, y, CZ + 1, PAL.IRON_DARK);
    }
  }

  // Overhead pulley clevis yoke hanging from arch crown (y = 94..104)
  for (let y = 94; y <= 104; y += 1) {
    setMetal(CX, y, CZ - 3, PAL.IRON_DARK);
    setMetal(CX, y, CZ + 3, PAL.IRON_DARK);
    if (y >= 102) {
      for (let dz = -3; dz <= 3; dz += 1) {
        setMetal(CX, y, CZ + dz, PAL.IRON_EDGE);
      }
    }
  }

  // Grooved Bronze Pulley Sheave Wheel centered at (CX, 94, CZ), radius 6.5
  const wheelCy = 94;
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > 6.8) continue;
      for (let dz = -2; dz <= 2; dz += 1) {
        const isGroove = Math.abs(dz) <= 1 && dist > 5.0;
        if (isGroove) continue;
        const isSpoke = dist < 4.5 && dist > 2.0 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1);
        const isHollow = dist < 4.5 && dist > 2.0 && !isSpoke;
        if (isHollow) continue;
        const col = dist <= 1.8 ? PAL.IRON_EDGE : dist > 5.2 ? PAL.BRONZE_BRIGHT : PAL.BRONZE_MID;
        setMetal(CX + dx, wheelCy + dy, CZ + dz, col);
      }
    }
  }
  for (let dz = -4; dz <= 4; dz += 1) {
    setMetal(CX, wheelCy, CZ + dz, PAL.IRON_EDGE);
  }

  // Iron tie-off cleat on east stanchion (x = 87, y = 66, z = 60)
  for (let dy = -2; dy <= 2; dy += 1) {
    setMetal(87, 66 + dy, CZ, PAL.IRON_EDGE);
    setMetal(88, 66, CZ, PAL.IRON_DARK);
  }

  // 6. Vertical Hemp Drawing Rope, Side Tie-Off Rope & Coiled Rope on Coping Ledge
  for (let y = 36; y <= wheelCy; y += 1) {
    const twist = (y >> 2) % 2 === 0 ? PAL.ROPE_HEMP : PAL.ROPE_DARK;
    setMatte(CX - 5, y, CZ, twist, 'fabric');
    setMatte(CX - 5, y, CZ + 1, PAL.ROPE_HEMP, 'fabric');
    setMatte(CX - 4, y, CZ, PAL.ROPE_DARK, 'fabric');
    if (y === 36 || y === 37) {
      setMetal(CX - 5, y - 1, CZ, PAL.IRON_DARK);
      setMetal(CX - 4, y - 1, CZ, PAL.IRON_EDGE);
    }
  }
  for (let i = 0; i <= 24; i += 1) {
    const a = (i / 24) * Math.PI;
    const rx = CX - Math.cos(a) * 5.6;
    const ry = wheelCy + Math.sin(a) * 5.6;
    setMatte(rx, ry, CZ, (i >> 1) % 2 === 0 ? PAL.ROPE_HEMP : PAL.ROPE_DARK, 'fabric');
  }
  for (let t = 0; t <= 40; t += 1) {
    const f = t / 40;
    const rx = CX + 5.5 + f * (86 - (CX + 5.5));
    const ry = wheelCy - f * (wheelCy - 66) - Math.sin(f * Math.PI) * 2.5;
    const rz = CZ + Math.sin(f * Math.PI) * 1.5;
    setMatte(rx, ry, rz, (t >> 1) % 2 === 0 ? PAL.ROPE_HEMP : PAL.ROPE_DARK, 'fabric');
    setMatte(rx, ry - 1, rz, PAL.ROPE_DARK, 'fabric');
  }
  for (let layer = 0; layer < 3; layer += 1) {
    const y = WELL_RIM_VY + 1 + layer;
    const rCoil = 4.5 - layer * 0.7;
    for (let i = 0; i < 36; i += 1) {
      const a = (i / 36) * Math.PI * 2;
      const rx = 80 + Math.cos(a) * rCoil;
      const rz = 74 + Math.sin(a) * rCoil;
      setMatte(rx, y, rz, ((i >> 1) + layer) % 2 === 0 ? PAL.ROPE_HEMP : PAL.ROPE_DARK, 'fabric');
    }
  }

  // 7. Staved Oak Water Bucket with Forged-Iron Hoops & LOD1-Safe Bail Handle (y = 16..38)
  const bCx = 36;
  const bCz = 88;
  const bBaseY = 16;
  const bTopY = 30;
  for (let y = bBaseY; y <= bTopY; y += 1) {
    const f = (y - bBaseY) / (bTopY - bBaseY);
    const outerR = 6.2 + f * 1.6;
    const innerR = outerR - 1.7;
    const isHoop = y === bBaseY + 3 || y === bBaseY + 4 || y === bTopY - 2 || y === bTopY - 1;
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > outerR) continue;
        if (y > bBaseY + 1 && d < innerR) continue;
        if (isHoop && d >= outerR - 1.2) {
          setMetal(bCx + dx, y, bCz + dz, PAL.IRON_DARK);
        } else {
          const angleIdx = Math.floor((Math.atan2(dz, dx) + Math.PI) / (Math.PI / 6));
          const staveCol =
            angleIdx % 3 === 0 ? PAL.OAK_DARK : angleIdx % 3 === 1 ? PAL.OAK_MID : PAL.OAK_LIGHT;
          setMatte(bCx + dx, y, bCz + dz, y <= bBaseY + 1 ? PAL.OAK_DARK : staveCol, 'timber');
        }
      }
    }
  }

  // Reinforced forged-iron ear lugs bolted solidly into both sides of the bucket rim
  // (3x4x3 voxels each so 2x2x2 LOD1 decimation preserves full structural attachment)
  for (const side of [-1, 1]) {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let ox = 6; ox <= 8; ox += 1) {
          const col = dy >= 1 ? PAL.IRON_EDGE : PAL.IRON_DARK;
          setMetal(bCx + side * ox, bTopY + dy, bCz + dz, col);
        }
      }
    }
  }

  // Continuous forged-iron bail handle (2x2x2 minimum cross-section, thickened at LOD >= 1)
  // Anchors directly into the left/right ear lugs at r = 7.4 so zero voxels can detach in LOD1.
  const bailPad = lod >= 1 ? 1 : 0;
  for (let i = 0; i <= 56; i += 1) {
    const a = (i / 56) * Math.PI;
    const hx = bCx - Math.cos(a) * 7.4;
    const hy = bTopY + 1 + Math.sin(a) * 6.8;
    const hz = bCz + Math.sin(a) * 1.6;
    const col = Math.sin(a) > 0.85 ? PAL.IRON_EDGE : PAL.IRON_DARK;
    for (let dx = -bailPad; dx <= 1; dx += 1) {
      for (let dy = 0; dy <= 1 + bailPad; dy += 1) {
        for (let dz = 0; dz <= 1; dz += 1) {
          setMetal(hx + dx, hy + dy, hz + dz, col);
        }
      }
    }
  }

  // 8. Turn 14 3D `waterLayout` v2
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const runtimeWaterLayout = buildWaterLayout(cx, cz, minVY);

  const kineticParts = Object.freeze([]);
  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'bronze_pulley_sheave',
      kind: 'rotary_wheel',
      axis: Object.freeze([0, 0, 1]),
      pivot: localPos(CX, wheelCy, CZ),
      speedRadPerSec: 0,
    }),
  ]);

  return finish(
    entryId,
    g,
    { ...ctx, lodLevel: lod },
    {
      spec,
      facadePlan,
      interiorMeta,
      kineticParts,
      kineticMetadata,
      interactionSockets,
      atomicSpec,
      fluidContainers,
      fluidSources,
      groundOffsetY: 0,
    },
  );
}

export function build(idOrCtx = {}, maybeCtx) {
  const h = _buildDryRaw(idOrCtx, maybeCtx);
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

export function buildVisual(idOrCtx = {}, maybeCtx) {
  return build(idOrCtx, maybeCtx);
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  fluidContainers,
  fluidSources,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
