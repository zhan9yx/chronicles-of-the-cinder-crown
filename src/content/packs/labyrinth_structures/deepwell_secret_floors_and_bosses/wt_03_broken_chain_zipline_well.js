/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/wt_03_broken_chain_zipline_well.js
 * Phase 1 Procedural Water Features Mastercraft structure module for WT-03 Seat 7:
 * `c9_dws_str_broken_chain_zipline_well` (断链滑索井口 / Broken-Chain Zipline Bypass Shaft).
 *
 * Deepwell secret-floor octagonal stone bypass shaft and zipline gantry:
 * - Grounded at y = 0 on a stepped subterranean basalt plinth and drainage apron.
 * - Coursed octagonal basalt-and-slate shaft walls with chipped beveled coping, iron
 *   safety stanchions, and a deep recessed dry-stone drainage well sump cavity
 *   (zero baked flat water voxels!).
 * - Heavy riveted steel-and-oak A-frame zipline anchor gantry spanning the shaft, backed
 *   by a rear stone tension-anchor block with angled iron cable and frayed forward lead.
 * - Grooved brass pulley drum, spoked flanges, and toothed brass brake ratchet wheel with
 *   forged-iron locking pawl (`kineticMetadata`).
 * - Snapped wrought-iron haul-chain dangling from the pulley drum deep into the dark
 *   hollow vertical shaft, with a coiled broken chain tail on the landing deck.
 * - Expedition warning lantern post with glowing amber caged lantern (`emissive_glass`)
 *   and hazard sign board.
 * - Clean recessed dry-stone shaft sump cavity with pure-data dry closed-shell
 *   `fluidContainers` sidecar (100% dry hollow shell, zero static water voxels).
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_dws_str_broken_chain_zipline_well';

const VOXEL_SIZE = 0.035; // 0.035m (<= 0.04m V3 vehicles_ships_and_mechanisms standard)
const DIM_X = 116; // 4.06m
const DIM_Y = 112; // 3.92m
const DIM_Z = 132; // 4.62m

const CX = 58;
const CZ = 66;
const SHAFT_CX = 58;
const SHAFT_CZ = 54;

const FLOOR_V = 5;
const RIM_V = 36;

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

// Clean recessed hollow dry-stone sump cavity inside the octagonal shaft
// (100% open air inside x=46..70, z=43..65, y=6..36; snapped chain hangs behind at z=38..41)
const SHAFT_SUMP_CAVITY = Object.freeze({
  id: 'deepwell_bypass_shaft_sump',
  kind: 'octagonal_shaft_sump',
  floorY: r4(FLOOR_V * VOXEL_SIZE),
  rimY: r4(RIM_V * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 46, y0: FLOOR_V + 1, z0: 43, x1: 70, y1: RIM_V, z1: 65 }),
  min: localNominal(46, FLOOR_V + 1, 43),
  max: localNominal(70, RIM_V, 65),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([]),
  dryCavities: Object.freeze([SHAFT_SUMP_CAVITY]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_well_pulley_brake',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 0.175, z: -0.9 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 0.175, z: -0.45 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 0.175, z: -1.1 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_well_hazard_sign',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.47, y: 0.175, z: -2.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.47, y: 0.175, z: -1.95 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.47, y: 0.175, z: -2.35 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_well_supply_crate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.26, y: 0.175, z: 0.9 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.26, y: 0.175, z: 1.15 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.26, y: 0.175, z: 0.75 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_well_sump_rim',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.175, z: -1.6 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.175, z: -1.3 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.175, z: -1.8 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_well_pulley_brake',
      kind: 'control',
      socket: 'sock_well_pulley_brake',
      at: Object.freeze([0.595, 3.185, -0.42]),
    }),
    Object.freeze({
      id: 'port_well_hazard_sign',
      kind: 'text',
      socket: 'sock_well_hazard_sign',
      at: Object.freeze([-1.47, 1.575, -1.89]),
    }),
    Object.freeze({
      id: 'port_well_supply_crate',
      kind: 'storage',
      socket: 'sock_well_supply_crate',
      at: Object.freeze([-1.26, 0.35, 1.33]),
      accepts: Object.freeze(['supply', 'rope', 'tool']),
      slots: 4,
    }),
    Object.freeze({
      id: 'port_well_sump_rim',
      kind: 'water',
      socket: 'sock_well_sump_rim',
      at: Object.freeze([0.0, 1.26, -0.42]),
    }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([4.06, 3.92, 4.62]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([1.2, 1.0, 0.25]), options: Object.freeze(['trim_standard']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'shaft_deck', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 1.8, hz: 2.0, floorY: 0, ceiling: 3.6 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0, -0.42]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'shaft_deck' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'ashlar' }),
  ]),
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

export const spec = Object.freeze({
  id: entryId,
  name: '断链滑索井口',
  nameZh: '断链滑索井口',
  nameEn: 'Broken-Chain Zipline Bypass Shaft',
  lore: '深井秘层边缘的八角石砌捷径竖井，粗重铆铁橡木滑索龙门架横跨井口，黄铜绞盘鼓轮与棘轮制动闸已被锁死，一条崩断的锻铁牵引链垂入幽暗中空蓄水井腔，井旁立着微光探险警示灯柱。',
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
  dryHydraulic: true,
  tags: Object.freeze(['labyrinth', 'deepwell', 'building', 'zipline', 'shaft', 'dry_container']),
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
  if (color === 0) g.clearBox(ax, ay, az, bx, by, bz); else g.box(ax, ay, az, bx, by, bz, color, mat);
}

// Octagonal distance metric: max(|dx|, |dz|, (|dx| + |dz|) * 0.7071)
function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "deepwell_bypass_shaft_sump",
    closedShell: true,
    initialMass: 0,
    capacityL: 702,
    spillRimY: 1.26,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "deepwell_bypass_shaft_sump_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 1.26,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.308,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "deepwell_bypass_shaft_sump_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 0,
      y: 1.51,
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

function _buildDryRaw(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Rich 26-color subterranean stone, timber, steel, brass, moss, and amber lantern palette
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
    lanternGlow: 0xffb347,
    lanternCore: 0xffe49c,
    crateWood: 0x7a5937,
  };

  // ---------------------------------------------------------------------------
  // 1. Grounded subterranean basalt plinth & drainage apron (y = 0..4)
  // ---------------------------------------------------------------------------
  // Main stone deck spanning x = 4..111, z = 4..128 grounded solidly at y = 0
  clampBox(g, 6, 0, 6, 110, 3, 126, P.basaltDeep);
  clampBox(g, 8, 4, 8, 108, 4, 124, P.basaltDark);
  // Outer bevelled rock ledges pushing footprint to ~[112, 108, 128]
  clampBox(g, 2, 0, 26, 7, 2, 92, P.basaltDeep);
  clampBox(g, 109, 0, 26, 113, 2, 92, P.basaltDeep);
  clampBox(g, 34, 0, 2, 82, 2, 7, P.basaltDeep);
  clampBox(g, 34, 0, 125, 82, 2, 129, P.basaltDeep);

  // Carved stone drainage channel running from rear shaft wall out to z = 128 culvert
  clampBox(g, SHAFT_CX - 4, 4, 84, SHAFT_CX + 4, 4, 128, P.stoneWet);
  clampBox(g, SHAFT_CX - 2, 3, 86, SHAFT_CX + 2, 4, 128, 0); // shallow recessed drain slot
  clampBox(g, SHAFT_CX - 6, 4, 122, SHAFT_CX - 4, 8, 128, P.basaltMid);
  clampBox(g, SHAFT_CX + 4, 4, 122, SHAFT_CX + 6, 8, 128, P.basaltMid);
  clampBox(g, SHAFT_CX - 6, 8, 122, SHAFT_CX + 6, 9, 128, P.slateTrim);

  // ---------------------------------------------------------------------------
  // 2. Octagonal dry-stone bypass shaft & hollow sump cavity (y = 0..38)
  // ---------------------------------------------------------------------------
  const R_OUT = 33;
  const R_IN = 21;
  // First carve the central shaft air cavity above FLOOR_V = 5 so plinth is open
  for (let y = FLOOR_V + 1; y <= RIM_V + 3; y += 1) {
    for (let z = SHAFT_CZ - R_OUT - 3; z <= SHAFT_CZ + R_OUT + 3; z += 1) {
      for (let x = SHAFT_CX - R_OUT - 3; x <= SHAFT_CX + R_OUT + 3; x += 1) {
        const d = octDist(x - SHAFT_CX, z - SHAFT_CZ);
        if (d < R_IN) {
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
          const c = y === FLOOR_V ? P.stoneWet : P.basaltDeep;
          g.set(x, y, z, c, 1);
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
          // Chipped weather notch on front-right rim
          if (y >= 35 && x >= 70 && x <= 78 && z >= 20 && z <= 27) continue;
          let col;
          if (y >= 35) {
            col = P.slateTrim;
          } else if (d <= R_IN + 2 && y <= 18) {
            col = P.stoneWet;
          } else if ((y - 4) % 4 === 0) {
            col = P.stoneMortar;
          } else {
            const block = Math.floor((x + z + course * 5) / 8) % 3;
            col = block === 0 ? P.basaltDark : block === 1 ? P.basaltMid : P.basaltLight;
          }
          g.set(x, y, z, col, 1);
        }
      }
    }
  }

  // Damp moss patches clinging to shaft base and coping crevices
  clampBox(g, 24, 5, 42, 28, 12, 52, P.mossDeep);
  clampBox(g, 25, 11, 44, 27, 15, 49, P.mossBright);
  clampBox(g, 84, 5, 62, 92, 11, 70, P.mossDeep);
  clampBox(g, 86, 10, 64, 90, 14, 68, P.mossBright);
  clampBox(g, 40, 35, 22, 48, 37, 25, P.mossBright);
  clampBox(g, 66, 35, 84, 74, 37, 87, P.mossDeep);

  // Riveted iron safety stanchions & top guard rail on left/right/front shaft corners
  const stanchions = [
    [34, 29], [46, 22], [70, 22], [82, 29],
    [34, 79], [82, 79],
  ];
  for (const [sx, sz] of stanchions) {
    clampBox(g, sx - 1, 36, sz - 1, sx + 1, 50, sz + 1, P.steelDark, 'forged_metal');
    g.set(sx, 51, sz, P.steelLight, 'forged_metal');
  }
  // Front-left & front-right iron guard rails (leaving center-front zipline drop clear)
  strand(g, [[34, 48, 29], [46, 48, 22]], P.steelMid, 0, 'forged_metal');
  strand(g, [[70, 48, 22], [82, 48, 29]], P.steelMid, 0, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 3. Heavy riveted steel-and-oak A-frame zipline anchor gantry
  // ---------------------------------------------------------------------------
  const gantrySides = [18, 98]; // left & right tower X centers
  for (const gx of gantrySides) {
    // Stone anchor footing piers (y = 0..14)
    clampBox(g, gx - 7, 0, 34, gx + 7, 12, 76, P.basaltDark);
    clampBox(g, gx - 6, 12, 36, gx + 6, 14, 74, P.basaltLight);

    // Steel base shoe plates bolted to stone piers
    clampBox(g, gx - 5, 14, 38, gx + 5, 16, 48, P.steelDark, 'forged_metal');
    clampBox(g, gx - 5, 14, 62, gx + 5, 16, 72, P.steelDark, 'forged_metal');

    // Front & rear angled A-frame oak legs converging toward top saddle at z = 54, y = 88
    for (let y = 16; y <= 88; y += 1) {
      const t = (y - 16) / (88 - 16);
      const zFront = Math.round(42 + t * 9);
      const zRear = Math.round(66 - t * 9);
      clampBox(g, gx - 3, y, zFront - 2, gx + 3, y, zFront + 2, P.oakMid);
      clampBox(g, gx - 3, y, zRear - 2, gx + 3, y, zRear + 2, P.oakDark);
      // Riveted steel edge flange bands every 18 voxels
      if ((y - 16) % 18 < 3) {
        clampBox(g, gx - 4, y, zFront - 3, gx + 4, y, zFront + 3, P.steelMid, 'forged_metal');
        clampBox(g, gx - 4, y, zRear - 3, gx + 4, y, zRear + 3, P.steelMid, 'forged_metal');
      }
    }

    // Mid-height oak & steel cross-tie braces on each A-frame tower
    clampBox(g, gx - 3, 46, 44, gx + 3, 51, 64, P.oakWarm);
    clampBox(g, gx - 4, 47, 45, gx + 4, 50, 47, P.steelDark, 'forged_metal');
    clampBox(g, gx - 4, 47, 61, gx + 4, 50, 63, P.steelDark, 'forged_metal');

    // Heavy riveted steel saddle cap atop each A-frame tower (y = 86..98)
    clampBox(g, gx - 5, 86, 46, gx + 5, 98, 62, P.steelDark, 'forged_metal');
    clampBox(g, gx - 6, 88, 48, gx + 6, 96, 60, P.steelMid, 'forged_metal');
    // Raised rivets on steel saddle plates
    for (const rz of [48, 54, 60]) {
      g.set(gx - 6, 90, rz, P.steelLight, 'forged_metal');
      g.set(gx - 6, 94, rz, P.steelLight, 'forged_metal');
      g.set(gx + 6, 90, rz, P.steelLight, 'forged_metal');
      g.set(gx + 6, 94, rz, P.steelLight, 'forged_metal');
    }
  }

  // Main overhead gantry crossbeam spanning left & right towers (x = 14..102, y = 94..102)
  clampBox(g, 14, 95, 49, 102, 101, 59, P.oakDark);
  clampBox(g, 14, 101, 48, 102, 103, 60, P.steelDark, 'forged_metal');
  clampBox(g, 14, 93, 48, 102, 95, 60, P.steelMid, 'forged_metal');
  // Steel diagonal knee braces under main crossbeam
  for (let i = 0; i <= 14; i += 1) {
    clampBox(g, 21 + i, 78 + i, 52, 24 + i, 81 + i, 56, P.oakWarm);
    clampBox(g, 92 - i, 78 + i, 52, 95 - i, 81 + i, 56, P.oakWarm);
  }
  // Steel gusset plates at gantry beam junctions
  clampBox(g, 22, 86, 51, 30, 94, 57, P.steelRust, 'forged_metal');
  clampBox(g, 86, 86, 51, 94, 94, 57, P.steelRust, 'forged_metal');

  // Top steel zipline fairlead arch rising to y = 107
  clampBox(g, 44, 103, 51, 48, 107, 57, P.steelMid, 'forged_metal');
  clampBox(g, 68, 103, 51, 72, 107, 57, P.steelMid, 'forged_metal');
  clampBox(g, 44, 105, 52, 72, 107, 56, P.steelLight, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 4. Brass pulley drum, brake ratchet wheel & locking pawl (y = 82..98)
  // ---------------------------------------------------------------------------
  // Heavy forged-steel axle shaft running between gantry brackets (x = 34..82)
  clampBox(g, 34, 89, 52, 82, 93, 56, P.steelDark, 'forged_metal');
  // Steel hanging axle bearing brackets
  clampBox(g, 36, 84, 50, 41, 95, 58, P.steelMid, 'forged_metal');
  clampBox(g, 79, 84, 50, 84, 95, 58, P.steelMid, 'forged_metal');

  // Grooved brass pulley drum centered at (SHAFT_CX = 58, y = 91, z = 54), x = 44..70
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

  // Toothed brass brake ratchet wheel at x = 73..76, centered at (y = 91, z = 54)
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
  // Forged-iron brake locking pawl & counterweighted lever engaging top of ratchet
  clampBox(g, 72, 98, 56, 77, 100, 64, P.steelDark, 'forged_metal');
  clampBox(g, 73, 95, 62, 76, 99, 67, P.steelRust, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 5. Rear stone tension-anchor block & angled zipline cable
  // ---------------------------------------------------------------------------
  clampBox(g, 40, 4, 102, 76, 22, 122, P.basaltDark);
  clampBox(g, 42, 22, 104, 74, 28, 120, P.basaltMid);
  clampBox(g, 44, 28, 106, 72, 30, 118, P.slateTrim);
  // Heavy riveted steel anchor plate & tension turnbuckle
  clampBox(g, 52, 28, 108, 64, 34, 116, P.steelDark, 'forged_metal');
  clampBox(g, 55, 34, 110, 61, 38, 114, P.steelLight, 'forged_metal');

  // Taut iron zipline cable from rear anchor -> gantry fairlead -> frayed forward stub
  strand(
    g,
    [
      [SHAFT_CX, 36, 112],
      [SHAFT_CX, 68, 84],
      [SHAFT_CX, 104, 54],
      [SHAFT_CX, 106, 22],
      [SHAFT_CX, 104, 8],
    ],
    P.steelLight,
    1,
    'forged_metal',
  );
  // Frayed broken cable wisps dangling at forward stub (z = 6..10)
  strand(g, [[SHAFT_CX, 104, 8], [SHAFT_CX - 3, 98, 5]], P.steelRust, 0, 'forged_metal');
  strand(g, [[SHAFT_CX, 104, 8], [SHAFT_CX + 3, 96, 6]], P.steelMid, 0, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 6. Snapped iron haul-chain hanging deep into the hollow vertical shaft
  // ---------------------------------------------------------------------------
  // Chain runs off back of brass pulley drum (z = 48 -> z = 40) then drops down inside shaft
  // Positioned at z = 38..41 (cleanly outside SHAFT_SUMP_CAVITY z = 43..65!)
  strand(
    g,
    [
      [SHAFT_CX, 88, 48],
      [SHAFT_CX, 86, 42],
      [SHAFT_CX, 82, 40],
    ],
    P.steelDark,
    1,
    'forged_metal',
  );
  // Articulated alternating oval iron chain links hanging from y = 80 down to snapped end at y = 18
  for (let ly = 80; ly >= 20; ly -= 6) {
    const rotX = ((80 - ly) / 6) % 2 === 0;
    const col = ly < 36 ? P.steelRust : P.steelDark;
    if (rotX) {
      clampBox(g, SHAFT_CX - 2, ly - 3, 39, SHAFT_CX - 1, ly + 2, 40, col, 'forged_metal');
      clampBox(g, SHAFT_CX + 1, ly - 3, 39, SHAFT_CX + 2, ly + 2, 40, col, 'forged_metal');
      clampBox(g, SHAFT_CX - 1, ly + 1, 39, SHAFT_CX + 1, ly + 2, 40, P.steelMid, 'forged_metal');
      clampBox(g, SHAFT_CX - 1, ly - 3, 39, SHAFT_CX + 1, ly - 2, 40, P.steelMid, 'forged_metal');
    } else {
      clampBox(g, SHAFT_CX - 1, ly - 3, 38, SHAFT_CX, ly + 2, 39, col, 'forged_metal');
      clampBox(g, SHAFT_CX - 1, ly - 3, 40, SHAFT_CX, ly + 2, 41, col, 'forged_metal');
      clampBox(g, SHAFT_CX - 1, ly + 1, 38, SHAFT_CX, ly + 2, 41, P.steelLight, 'forged_metal');
      clampBox(g, SHAFT_CX - 1, ly - 3, 38, SHAFT_CX, ly - 2, 41, P.steelLight, 'forged_metal');
    }
  }
  // Jagged snapped open final link at y = 17..19
  clampBox(g, SHAFT_CX - 2, 17, 39, SHAFT_CX - 1, 19, 40, P.steelRust, 'forged_metal');
  clampBox(g, SHAFT_CX + 1, 18, 39, SHAFT_CX + 2, 19, 40, P.steelLight, 'forged_metal');

  // Coiled broken chain tail resting on rear-right landing deck (x = 80..96, z = 88..102, y = 5..7)
  clampBox(g, 82, 5, 90, 94, 6, 100, P.steelDark, 'forged_metal');
  clampBox(g, 85, 6, 92, 91, 7, 98, P.steelRust, 'forged_metal');
  clampBox(g, 87, 5, 94, 89, 7, 96, 0); // hollow coil eye

  // ---------------------------------------------------------------------------
  // 7. Expedition warning lantern post (`emissive_glass`) & supply crate
  // ---------------------------------------------------------------------------
  // Timber lantern post on front-left corner of plinth (x = 14..18, z = 14..18, y = 4..74)
  clampBox(g, 12, 4, 12, 20, 8, 20, P.basaltMid);
  clampBox(g, 14, 8, 14, 18, 72, 18, P.oakDark);
  clampBox(g, 15, 72, 15, 17, 74, 17, P.steelMid, 'forged_metal');
  // Cross-arm bracket extending toward shaft
  clampBox(g, 16, 66, 15, 29, 69, 17, P.oakWarm);
  clampBox(g, 18, 61, 15, 23, 66, 17, P.oakMid); // angled brace

  // Red & ochre expedition hazard warning plaque mounted on lantern post
  clampBox(g, 11, 40, 12, 21, 50, 14, P.warnRed);
  clampBox(g, 13, 42, 11, 19, 48, 12, P.warnOchre);
  clampBox(g, 15, 44, 11, 17, 46, 11, P.warnRed);

  // Hanging caged expedition lantern (`emissive_glass` glowing amber core)
  clampBox(g, 26, 63, 15, 28, 66, 17, P.steelDark, 'forged_metal'); // chain hanger
  clampBox(g, 24, 61, 13, 30, 63, 19, P.steelMid, 'forged_metal');  // lantern hood
  clampBox(g, 24, 51, 13, 30, 53, 19, P.steelMid, 'forged_metal');  // lantern base
  clampBox(g, 25, 53, 14, 29, 61, 18, P.lanternGlow, 'emissive_glass');
  clampBox(g, 26, 55, 15, 28, 59, 17, P.lanternCore, 'emissive_glass');
  // Corner iron cage bars around glowing glass
  for (const [bx, bz] of [[24, 13], [30, 13], [24, 19], [30, 19]]) {
    clampBox(g, bx, 53, bz, bx, 61, bz, P.steelDark, 'forged_metal');
  }

  // Iron-bound expedition supply crate & coiled haul rope on rear-left deck
  clampBox(g, 14, 5, 96, 30, 17, 112, P.crateWood);
  clampBox(g, 14, 5, 96, 30, 6, 112, P.steelDark, 'forged_metal');
  clampBox(g, 14, 16, 96, 30, 17, 112, P.steelDark, 'forged_metal');
  clampBox(g, 16, 18, 98, 28, 19, 110, P.oakPale);
  // Coiled expedition rope beside crate
  clampBox(g, 20, 5, 84, 30, 8, 94, P.ropeTan);
  clampBox(g, 23, 5, 87, 27, 8, 91, 0);

  // ---------------------------------------------------------------------------
  // 8. Architectural relief on rear tension-anchor block (occupied-only, mat=1)
  // ---------------------------------------------------------------------------
  const proxy = {
    dimX: g.dimX,
    dimY: g.dimY,
    dimZ: g.dimZ,
    box(ax, ay, az, bx, by, bz, col) {
      const x0 = Math.max(0, Math.min(ax, bx));
      const x1 = Math.min(g.dimX - 1, Math.max(ax, bx));
      const y0 = Math.max(0, Math.min(ay, by));
      const y1 = Math.min(g.dimY - 1, Math.max(ay, by));
      const z0 = Math.max(0, Math.min(az, bz));
      const z1 = Math.min(g.dimZ - 1, Math.max(az, bz));
      for (let y = y0; y <= y1; y += 1) {
        for (let z = z0; z <= z1; z += 1) {
          for (let x = x0; x <= x1; x += 1) {
            if (g.get(x, y, z) !== 0) g.set(x, y, z, col, 1);
          }
        }
      }
    },
  };
  const anchorStamp = wallFrame(proxy, 'rear', 102);
  steppedPier(anchorStamp, {
    center: SHAFT_CX,
    base: 4,
    spring: 28,
    half: 2,
    stone: P.basaltMid,
    trim: P.slateTrim,
  });

  // Measure occupied bounds for clean framing
  measureOccupiedBounds(g);

  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    interactionSockets,
    atomicSpec,
    roomKit,
    fluidContainers,
    fluidSources,
    kineticParts: [],
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  interactionSockets,
  atomicSpec,
  roomKit,
  fluidContainers,
  fluidSources,
  kineticMetadata,
  build,
};

export function build(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    h.interactionSockets = interactionSockets;
    h.atomicSpec = atomicSpec;
    h.roomKit = roomKit;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}
