/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p3a_str_broken_chain_zipline_well.js
 * Phase 3 Wave P3A02 (seat neon04):
 * `c9_dws_str_broken_chain_zipline_well` (断链滑索井口 / Broken-Chain Zipline Bypass Shaft).
 *
 * Reworked deepwell secret-floor octagonal stone bypass shaft and zipline gantry
 * with dry closed-shell `fluidContainers`:
 * - Grounded at y = 0 on a stepped subterranean basalt plinth and drainage apron.
 * - Coursed octagonal basalt-and-slate shaft walls with chipped beveled coping,
 *   stout riveted iron safety stanchions & guard rails, and a deep dry hollow sump cavity.
 * - Heavy riveted steel-and-oak A-frame zipline anchor gantry with grooved brass
 *   pulley drum, toothed brass brake ratchet wheel, and forged-iron locking pawl.
 * - LOD1-solid wrought-iron haul-chain hanging from the pulley drum into the shaft
 *   plus coiled broken chain tail on the landing deck and matte glazed-amber expedition
 *   warning lantern post.
 * - Dry closed-shell sump container (`deepwell_bypass_sump_pool`, `closedShell: true`,
 *   `initialMass: 0`, `spillRimY: 1.260`) with zero baked static water voxels.
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_dws_str_broken_chain_zipline_well';

const VOXEL_SIZE = 0.035;
const DIM_X = 116; // 4.06m
const DIM_Y = 112; // 3.92m
const DIM_Z = 132; // 4.62m

const CX = 58;
const CZ = 66;
const SHAFT_CX = 58;
const SHAFT_CZ = 54;

const FLOOR_V = 5; // 0.175m
const RIM_V = 36; // 1.260m

export const facadePlan = Object.freeze({
  a: 12,
  b: 104,
  c: 10,
  d: 126,
  grade: 0,
  plate: 96,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([]),
});

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'zipline_brass_pulley_drum',
    kind: 'rotary_pulley_drum',
    axis: 'x',
    pivot: localNominal(SHAFT_CX, 91, SHAFT_CZ),
    state: 'braked_locked',
    notes: 'Grooved brass zipline haul drum arrested by toothed ratchet wheel and iron pawl.',
  }),
  Object.freeze({
    id: 'zipline_brake_ratchet_wheel',
    kind: 'ratchet_brake_wheel',
    axis: 'x',
    pivot: localNominal(75, 91, SHAFT_CZ),
    state: 'engaged',
    notes: 'Toothed brass ratchet wheel locked against runaway haul-chain recoil.',
  }),
]);

export const kineticParts = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '断链滑索井口',
  nameZh: '断链滑索井口',
  nameEn: 'Broken-Chain Zipline Bypass Shaft',
  lore: '深井秘层边缘的八角石砌捷径竖井，粗重铆铁橡木滑索龙门架横跨井口，黄铜绞盘鼓轮与棘轮制动闸已被锁死，一条崩断的锻铁牵引链垂入干燥封闭壳八角蓄水井腔，井旁立着琥珀玻璃探险警示灯柱。',
  category: 'building',
  archetype: 'SubterraneanSparseEnclaveBase',
  baseClass: 'SubterraneanSparseEnclaveBase',
  grade: 0,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(112 * VOXEL_SIZE),
  footprintD: r3(128 * VOXEL_SIZE),
  totalHeightM: r3(108 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  hasStaticWaterVoxels: false,
  tags: Object.freeze(['labyrinth', 'deepwell', 'building', 'zipline', 'shaft', 'dry_basin']),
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

function clampClear(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.clearBox(ax, ay, az, bx, by, bz);
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "deepwell_bypass_sump_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 1725,
    spillRimY: 1.26,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "deepwell_bypass_sump_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 1.26,
          z: -0.42,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.5044,
      }),
      Object.freeze({
        id: "deepwell_bypass_sump_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 1.41,
          z: -0.9005,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "deepwell_bypass_sump_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 0,
      y: 1.51,
      z: -0.42,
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
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    basaltDeep: 0x2c3037,
    basaltDark: 0x3b4048,
    basaltMid: 0x4f555f,
    basaltLight: 0x676e79,
    slateTrim: 0x7b838e,
    stoneWet: 0x272d34,
    stoneMortar: 0x333840,
    mossDeep: 0x2d4a2c,
    mossBright: 0x466d3e,
    oakDark: 0x4c3420,
    oakMid: 0x6b4b2e,
    oakWarm: 0x845e3a,
    oakPale: 0x9c7650,
    steelDark: 0x2a2f35,
    steelMid: 0x434a52,
    steelLight: 0x646e78,
    steelRust: 0x73452d,
    brassDark: 0x876728,
    brassMid: 0xb38c39,
    brassBright: 0xd6b152,
    warnRed: 0x9e3428,
    warnOchre: 0xc98a2e,
    ropeTan: 0xa68c64,
    lanternAmber: 0xd99438,
    lanternCream: 0xe8c77b,
    crateWood: 0x7a5937,
  };

  // ---------------------------------------------------------------------------
  // 1. Grounded subterranean basalt plinth & drainage apron (y = 0..4)
  // ---------------------------------------------------------------------------
  clampBox(g, 6, 0, 6, 110, 3, 126, P.basaltDeep, 'stone');
  clampBox(g, 8, 4, 8, 108, 4, 124, P.basaltDark, 'ashlar');
  // Outer bevelled rock ledges (occupied X: 2..113 -> center 58, Z: 2..129 -> center 66)
  clampBox(g, 2, 0, 26, 7, 2, 92, P.basaltDeep);
  clampBox(g, 109, 0, 26, 113, 2, 92, P.basaltDeep);
  clampBox(g, 34, 0, 2, 82, 2, 7, P.basaltDeep);
  clampBox(g, 34, 0, 125, 82, 2, 129, P.basaltDeep);

  // Carved stone drainage channel running from rear shaft wall out to z = 128 culvert
  clampBox(g, SHAFT_CX - 4, 4, 84, SHAFT_CX + 4, 4, 128, P.stoneWet);
  clampClear(g, SHAFT_CX - 2, 3, 86, SHAFT_CX + 2, 4, 128);
  clampBox(g, SHAFT_CX - 6, 4, 122, SHAFT_CX - 4, 8, 128, P.basaltMid, 'ashlar');
  clampBox(g, SHAFT_CX + 4, 4, 122, SHAFT_CX + 6, 8, 128, P.basaltMid, 'ashlar');
  clampBox(g, SHAFT_CX - 6, 8, 122, SHAFT_CX + 6, 9, 128, P.slateTrim, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. Octagonal dry-stone bypass shaft & hollow sump cavity (y = 0..36)
  // ---------------------------------------------------------------------------
  const R_OUT = 33;
  const R_IN = 21;
  for (let y = FLOOR_V + 1; y <= RIM_V + 3; y += 1) {
    for (let z = SHAFT_CZ - R_OUT - 3; z <= SHAFT_CZ + R_OUT + 3; z += 1) {
      for (let x = SHAFT_CX - R_OUT - 3; x <= SHAFT_CX + R_OUT + 3; x += 1) {
        if (octDist(x - SHAFT_CX, z - SHAFT_CZ) < R_IN) {
          g.clear(x, y, z);
        }
      }
    }
  }

  // Solid basalt sump bed at y = 0..5 inside the shaft
  for (let y = 0; y <= FLOOR_V; y += 1) {
    for (let z = SHAFT_CZ - R_IN; z <= SHAFT_CZ + R_IN; z += 1) {
      for (let x = SHAFT_CX - R_IN; x <= SHAFT_CX + R_IN; x += 1) {
        if (octDist(x - SHAFT_CX, z - SHAFT_CZ) <= R_IN + 1) {
          g.set(x, y, z, y === FLOOR_V ? P.stoneWet : P.basaltDeep, 'stone');
        }
      }
    }
  }

  // Stepped octagonal masonry shaft collar & coursed walls (y = 4..36)
  for (let y = 4; y <= RIM_V; y += 1) {
    const course = Math.floor((y - 4) / 4);
    const rOuter = y <= 10 ? R_OUT + 3 : y >= 34 ? R_OUT + 1 : R_OUT;
    for (let z = SHAFT_CZ - rOuter; z <= SHAFT_CZ + rOuter; z += 1) {
      for (let x = SHAFT_CX - rOuter; x <= SHAFT_CX + rOuter; x += 1) {
        const d = octDist(x - SHAFT_CX, z - SHAFT_CZ);
        if (d >= R_IN && d <= rOuter) {
          if (y >= 35 && x >= 70 && x <= 78 && z >= 20 && z <= 27) continue;
          let col;
          if (y >= 35) {
            col = P.slateTrim;
          } else if (d <= R_IN + 2 && y <= 29) {
            col = P.stoneWet;
          } else if ((y - 4) % 4 === 0) {
            col = P.stoneMortar;
          } else {
            const block = Math.floor((x + z + course * 5) / 8) % 3;
            col = block === 0 ? P.basaltDark : block === 1 ? P.basaltMid : P.basaltLight;
          }
          g.set(x, y, z, col, 'ashlar');
        }
      }
    }
  }

  // Carved inner stone seepage spout on -Z/+X inner wall feeding the shaft_wall_seepage pour
  clampBox(g, 63, 32, 33, 67, 35, 39, P.slateTrim, 'ashlar');
  clampClear(g, 64, 34, 34, 66, 35, 39);

  // Damp moss patches clinging to shaft base and coping crevices
  clampBox(g, 24, 5, 42, 28, 12, 52, P.mossDeep, 'foliage');
  clampBox(g, 25, 11, 44, 27, 15, 49, P.mossBright, 'foliage');
  clampBox(g, 84, 5, 62, 92, 11, 70, P.mossDeep, 'foliage');
  clampBox(g, 86, 10, 64, 90, 14, 68, P.mossBright, 'foliage');
  clampBox(g, 40, 35, 22, 48, 37, 25, P.mossBright, 'foliage');
  clampBox(g, 66, 35, 84, 74, 37, 87, P.mossDeep, 'foliage');

  // Stout riveted iron safety stanchions & thick LOD1-solid guard rails
  const stanchions = [
    [34, 29], [46, 22], [70, 22], [82, 29],
    [34, 79], [82, 79],
  ];
  for (const [sx, sz] of stanchions) {
    clampBox(g, sx - 1, 34, sz - 1, sx + 1, 50, sz + 1, P.steelDark, 'forged_metal');
    clampBox(g, sx - 1, 50, sz - 1, sx + 1, 51, sz + 1, P.steelLight, 'forged_metal');
  }
  strand(g, [[34, 48, 29], [46, 48, 22]], P.steelMid, 1.1, 'forged_metal');
  strand(g, [[70, 48, 22], [82, 48, 29]], P.steelMid, 1.1, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 3. Heavy riveted steel-and-oak A-frame zipline anchor gantry
  // ---------------------------------------------------------------------------
  const gantrySides = [18, 98];
  for (const gx of gantrySides) {
    clampBox(g, gx - 7, 0, 34, gx + 7, 12, 76, P.basaltDark);
    clampBox(g, gx - 6, 12, 36, gx + 6, 14, 74, P.basaltLight);

    clampBox(g, gx - 5, 14, 38, gx + 5, 16, 48, P.steelDark, 'forged_metal');
    clampBox(g, gx - 5, 14, 62, gx + 5, 16, 72, P.steelDark, 'forged_metal');

    for (let y = 16; y <= 88; y += 1) {
      const t = (y - 16) / (88 - 16);
      const zFront = Math.round(42 + t * 9);
      const zRear = Math.round(66 - t * 9);
      clampBox(g, gx - 3, y, zFront - 2, gx + 3, y, zFront + 2, P.oakMid, 'timber');
      clampBox(g, gx - 3, y, zRear - 2, gx + 3, y, zRear + 2, P.oakDark, 'timber');
      if ((y - 16) % 18 < 3) {
        clampBox(g, gx - 4, y, zFront - 3, gx + 4, y, zFront + 3, P.steelMid, 'forged_metal');
        clampBox(g, gx - 4, y, zRear - 3, gx + 4, y, zRear + 3, P.steelMid, 'forged_metal');
      }
    }

    clampBox(g, gx - 3, 46, 44, gx + 3, 51, 64, P.oakWarm, 'timber');
    clampBox(g, gx - 4, 47, 45, gx + 4, 50, 47, P.steelDark, 'forged_metal');
    clampBox(g, gx - 4, 47, 61, gx + 4, 50, 63, P.steelDark, 'forged_metal');

    clampBox(g, gx - 5, 86, 46, gx + 5, 98, 62, P.steelDark, 'forged_metal');
    clampBox(g, gx - 6, 88, 48, gx + 6, 96, 60, P.steelMid, 'forged_metal');
    for (const rz of [48, 54, 60]) {
      g.set(gx - 6, 90, rz, P.steelLight, 'forged_metal');
      g.set(gx - 6, 94, rz, P.steelLight, 'forged_metal');
      g.set(gx + 6, 90, rz, P.steelLight, 'forged_metal');
      g.set(gx + 6, 94, rz, P.steelLight, 'forged_metal');
    }
  }

  // Main overhead gantry crossbeam (x = 14..102, y = 93..103)
  clampBox(g, 14, 95, 49, 102, 101, 59, P.oakDark, 'timber');
  clampBox(g, 14, 101, 48, 102, 103, 60, P.steelDark, 'forged_metal');
  clampBox(g, 14, 93, 48, 102, 95, 60, P.steelMid, 'forged_metal');
  for (let i = 0; i <= 14; i += 1) {
    clampBox(g, 21 + i, 78 + i, 52, 24 + i, 81 + i, 56, P.oakWarm, 'timber');
    clampBox(g, 92 - i, 78 + i, 52, 95 - i, 81 + i, 56, P.oakWarm, 'timber');
  }
  clampBox(g, 22, 86, 51, 30, 94, 57, P.steelRust, 'forged_metal');
  clampBox(g, 86, 86, 51, 94, 94, 57, P.steelRust, 'forged_metal');

  // Top steel zipline fairlead arch rising to y = 107
  clampBox(g, 44, 103, 51, 48, 107, 57, P.steelMid, 'forged_metal');
  clampBox(g, 68, 103, 51, 72, 107, 57, P.steelMid, 'forged_metal');
  clampBox(g, 44, 105, 52, 72, 107, 56, P.steelLight, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 4. Brass pulley drum, brake ratchet wheel & locking pawl (y = 82..98)
  // ---------------------------------------------------------------------------
  clampBox(g, 34, 89, 52, 82, 93, 56, P.steelDark, 'forged_metal');
  clampBox(g, 36, 84, 50, 41, 95, 58, P.steelMid, 'forged_metal');
  clampBox(g, 79, 84, 50, 84, 95, 58, P.steelMid, 'forged_metal');

  for (let x = 44; x <= 70; x += 1) {
    const isFlange = x <= 46 || x >= 68;
    const isRib = x === 52 || x === 58 || x === 64;
    const rad = isFlange ? 9 : isRib ? 7 : 6;
    for (let dy = -rad; dy <= rad; dy += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        const d2 = dy * dy + dz * dz;
        if (d2 <= rad * rad + 1 && d2 >= 6) {
          const c = isFlange ? P.brassBright : isRib ? P.brassMid : P.brassDark;
          g.set(x, 91 + dy, SHAFT_CZ + dz, c, 'brass');
        }
      }
    }
  }

  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      const dist = Math.hypot(dy, dz);
      const ang = Math.atan2(dz, dy);
      const tooth = Math.sin(ang * 12) > 0.25 ? 1.4 : 0;
      if (dist <= 7.8 + tooth && dist >= 2.2) {
        const col = dist > 7.2 ? P.brassBright : P.brassMid;
        clampBox(g, 73, 91 + dy, SHAFT_CZ + dz, 76, 91 + dy, SHAFT_CZ + dz, col, 'brass');
      }
    }
  }
  clampBox(g, 72, 98, 56, 77, 100, 64, P.steelDark, 'forged_metal');
  clampBox(g, 73, 95, 62, 76, 99, 67, P.steelRust, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 5. Rear stone tension-anchor block & LOD1-solid angled zipline cable
  // ---------------------------------------------------------------------------
  clampBox(g, 40, 4, 102, 76, 22, 122, P.basaltDark);
  clampBox(g, 42, 22, 104, 74, 28, 120, P.basaltMid);
  clampBox(g, 44, 28, 106, 72, 30, 118, P.slateTrim);
  clampBox(g, 52, 28, 108, 64, 34, 116, P.steelDark, 'forged_metal');
  clampBox(g, 55, 34, 110, 61, 38, 114, P.steelLight, 'forged_metal');

  // Stout iron zipline cable (radius 1.4 -> zero breaks or floating bits at LOD1)
  strand(
    g,
    [
      [SHAFT_CX, 36, 112],
      [SHAFT_CX, 68, 84],
      [SHAFT_CX, 104, 54],
      [SHAFT_CX, 106, 22],
      [SHAFT_CX, 104, 10],
    ],
    P.steelLight,
    1.4,
    'forged_metal',
  );
  // Stout frayed cable stub tips joined solidly to forward cable end
  strand(g, [[SHAFT_CX, 104, 10], [SHAFT_CX - 3, 98, 7]], P.steelRust, 1.0, 'forged_metal');
  strand(g, [[SHAFT_CX, 104, 10], [SHAFT_CX + 3, 97, 8]], P.steelMid, 1.0, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 6. LOD1-solid snapped iron haul-chain hanging into the hollow shaft
  // ---------------------------------------------------------------------------
  // Continuous stout anchor lead off brass pulley drum (z = 48 -> z = 39)
  strand(
    g,
    [
      [SHAFT_CX, 89, 49],
      [SHAFT_CX, 86, 43],
      [SHAFT_CX, 82, 39],
    ],
    P.steelDark,
    1.5,
    'forged_metal',
  );
  // Solid inner chain spine (2x2 core from y = 32..82) ensuring zero LOD1 detachment
  clampBox(g, SHAFT_CX - 1, 32, 39, SHAFT_CX, 82, 40, P.steelDark, 'forged_metal');
  // Articulated alternating oval iron chain link flanges (y = 34..80, safely inside dry shaft)
  for (let ly = 80; ly >= 34; ly -= 6) {
    const rotX = ((80 - ly) / 6) % 2 === 0;
    const col = ly < 46 ? P.steelRust : P.steelMid;
    if (rotX) {
      clampBox(g, SHAFT_CX - 2, ly - 2, 39, SHAFT_CX + 2, ly + 2, 40, col, 'forged_metal');
    } else {
      clampBox(g, SHAFT_CX - 1, ly - 2, 37, SHAFT_CX + 1, ly + 2, 42, P.steelLight, 'forged_metal');
    }
  }
  // Jagged snapped open final link at y = 29..32
  clampBox(g, SHAFT_CX - 2, 29, 39, SHAFT_CX, 32, 40, P.steelRust, 'forged_metal');
  clampBox(g, SHAFT_CX + 1, 30, 39, SHAFT_CX + 2, 32, 40, P.steelLight, 'forged_metal');

  // Coiled broken chain tail resting on rear-right landing deck
  clampBox(g, 82, 5, 90, 94, 6, 100, P.steelDark, 'forged_metal');
  clampBox(g, 85, 6, 92, 91, 7, 98, P.steelRust, 'forged_metal');
  clampClear(g, 87, 5, 94, 89, 7, 96);

  // ---------------------------------------------------------------------------
  // 7. Expedition warning lantern post (amber glazed glass, zero emissive) & supply crate
  // ---------------------------------------------------------------------------
  clampBox(g, 12, 4, 12, 20, 8, 20, P.basaltMid);
  clampBox(g, 14, 8, 14, 18, 72, 18, P.oakDark, 'timber');
  clampBox(g, 15, 72, 15, 17, 74, 17, P.steelMid, 'forged_metal');
  clampBox(g, 16, 66, 15, 29, 69, 17, P.oakWarm, 'timber');
  clampBox(g, 18, 61, 15, 23, 66, 17, P.oakMid, 'timber');

  // Red & ochre expedition hazard warning plaque mounted on lantern post
  clampBox(g, 11, 40, 12, 21, 50, 14, P.warnRed, 'timber');
  clampBox(g, 13, 42, 11, 19, 48, 12, P.warnOchre, 'timber');
  clampBox(g, 15, 44, 11, 17, 46, 11, P.warnRed, 'timber');

  // Hanging caged expedition lantern (stout 2x2 hanger & matte amber-horn glass)
  clampBox(g, 26, 62, 15, 28, 67, 17, P.steelDark, 'forged_metal');
  clampBox(g, 24, 60, 13, 30, 62, 19, P.steelMid, 'forged_metal');
  clampBox(g, 24, 50, 13, 30, 52, 19, P.steelMid, 'forged_metal');
  clampBox(g, 25, 52, 14, 29, 60, 18, P.lanternAmber, 'glaze');
  clampBox(g, 26, 54, 15, 28, 58, 17, P.lanternCream, 'emissive_rune');
  for (const [bx, bz] of [[24, 13], [29, 13], [24, 18], [29, 18]]) {
    clampBox(g, bx, 52, bz, bx + 1, 60, bz + 1, P.steelDark, 'forged_metal');
  }

  // Iron-bound expedition supply crate & coiled haul rope on rear-left deck
  clampBox(g, 14, 5, 96, 30, 17, 112, P.crateWood, 'timber');
  clampBox(g, 14, 5, 96, 30, 6, 112, P.steelDark, 'forged_metal');
  clampBox(g, 14, 16, 96, 30, 17, 112, P.steelDark, 'forged_metal');
  clampBox(g, 16, 18, 98, 28, 19, 110, P.oakPale, 'timber');
  clampBox(g, 20, 5, 84, 30, 8, 94, P.ropeTan, 'fabric');
  clampClear(g, 23, 5, 87, 27, 8, 91);

  // ---------------------------------------------------------------------------
  // 8. Painted ArchitecturalRelief pilasters on rear anchor block (z = 121..125, inside outer ledge z = 129)
  // ---------------------------------------------------------------------------
  const rearAnchorStampRaw = wallFrame(g, 'front', 121);
  const rearAnchorStamp = (u0, v0, d0, u1, v1, d1, col, key = 'ashlar') => rearAnchorStampRaw(u0, v0, d0, u1, v1, d1, col, key);
  const ashlarStone = paint('ashlar', P.basaltMid);
  const ashlarTrim = paint('ashlar', P.slateTrim);
  steppedPier(rearAnchorStamp, { center: 44, base: 4, spring: 20, half: 2, stone: ashlarStone, trim: ashlarTrim });
  steppedPier(rearAnchorStamp, { center: 72, base: 4, spring: 20, half: 2, stone: ashlarStone, trim: ashlarTrim });

  return finish(entryId, g, { ...ctx, lodLevel: lod }, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts,
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_zipline_pulley_control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.175, z: 0.95 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.185, z: -0.42 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.175, z: 1.15 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_sump_well_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.175, z: 0.65 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.26, z: -0.42 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.175, z: 0.85 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_warning_lantern_light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.085, y: 0.175, z: -1.25 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.085, y: 1.96, z: -1.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.085, y: 0.175, z: -1.05 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_expedition_supply_crate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.65, y: 0.175, z: 1.33 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.26, y: 0.35, z: 1.33 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0.175, z: 1.33 }), yaw: Math.PI / 2 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'zipline_pulley_control',
      kind: 'control',
      socket: 'sock_zipline_pulley_control',
      at: Object.freeze([0.0, 3.185, -0.42]),
    }),
    Object.freeze({
      id: 'sump_well_water',
      kind: 'water',
      socket: 'sock_sump_well_water',
      at: Object.freeze([0.0, 1.26, -0.42]),
    }),
    Object.freeze({
      id: 'warning_lantern_light',
      kind: 'light',
      socket: 'sock_warning_lantern_light',
      at: Object.freeze([-1.085, 1.96, -1.75]),
    }),
    Object.freeze({
      id: 'expedition_supply_crate',
      kind: 'storage',
      socket: 'sock_expedition_supply_crate',
      at: Object.freeze([-1.26, 0.35, 1.33]),
      accepts: Object.freeze(['tool', 'rope']),
      slots: 4,
    }),
  ]),
});

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  kineticMetadata,
  kineticParts,
  fluidContainers,
  fluidSources,
  interactionSockets,
  atomicSpec,
  build,
});

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "ruin";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[3.92,3.78,4.48],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.8816,1.9278,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":1.568,"hz":1.792,"floorY":0,"ceiling":3.213}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.fluidContainers = fluidContainers;
    handle.interactionSockets = interactionSockets;
    handle.atomicSpec = atomicSpec;
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
