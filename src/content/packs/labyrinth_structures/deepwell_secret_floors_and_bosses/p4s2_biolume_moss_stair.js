/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_biolume_moss_stair.js
 * Phase 4 S2 Mastercraft upgrade module (Variant B 0.0625m fine-carved) for `pack_c9_deepwell_secret_floors_and_bosses`:
 * `c9_dws_str_biolume_moss_stair` (荧光苔藓秘阶 / Bioluminescent Moss Spiral-Step Ledge).
 *
 * Deepwell secret-floor ascending bioluminescent moss stair arcade architecture:
 * - Solid grounded mossy-basalt stepped plinth from y = 0 (`groundOffsetY = 0`) with continuous
 *   walkable 14-step stone staircase rising from the +Z front arched portal to the -Z upper
 *   vaulted exit landing, bordered by glowing biolume-moss step edges (`emissive_rune`).
 * - Flanking dry-carved cascading mossy spring troughs along both lower stair aisles
 *   (`west_moss_stair_spring_basin`, `east_moss_stair_spring_basin`) fed by carved mossy stone
 *   wall spouts driven by strict v2 `waterLayout` (2 pools + 2 pour flows, zero static water voxels).
 * - Twin front entrance crystal guide pillars (`emissive_rune`) and 6 balustrade mossy stone
 *   lanterns (`emissive_glow`), all physically anchored into solid masonry.
 * - Four-face buttressed mossy-stone arcade with `steppedPier` pilasters, blind lower relieving
 *   arches, front and rear stepped arch portals (`archRing` via `wallFrame`), 6 arched clerestory
 *   mullioned real glass windows (`glassPanes`), stepped mossy-slate pitched roof with verdigris
 *   ridge crest, 4 wayfinding moss-cloth banners (`clothParts`), and 3 pivot-centered kinetic
 *   sub-meshes (`localMinY === 0`, zero double-offset): hanging mid-stair spore censer,
 *   front-arch wayfinder chime, and ridge spore draft vane.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_biolume_moss_stair';

const VS = 0.0625; // 16 voxels/m (1/16m)
const S = 1.28; // 0.08 / 0.0625 exact metric scale factor
const sc = (n) => Math.round(n * S);

const W = sc(128); // 164 -> 10.25m
const H = sc(108); // 138 -> 8.625m
const D = sc(144); // 184 -> 11.50m

const CX = sc(64); // 82
const CZ = sc(72); // 92
const FLOOR_Y = sc(8); // 10 -> 0.625m
const UPPER_Y = sc(36); // 46 -> 2.875m
const PLATE_Y = sc(66); // 84 -> 5.25m

const CENSER_NODE = 'moss_stair_hanging_spore_censer';
const CHIME_NODE = 'moss_stair_wind_chime_bell';
const VANE_NODE = 'moss_stair_ridge_vane';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

export const facadePlan = Object.freeze({
  a: sc(16), // 20
  b: sc(112), // 143
  c: sc(16), // 20
  d: sc(126), // 161
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'biolume_moss_stair_arcade',
      name: '荧光苔藓秘阶拱廊通道',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({
        x0: sc(24),
        x1: sc(104),
        y0: FLOOR_Y + 1,
        y1: PLATE_Y - 2,
        z0: sc(20),
        z1: sc(122),
      }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'biolume_moss_ascending_stairway',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({
        x0: sc(42),
        x1: sc(86),
        y0: FLOOR_Y,
        y1: UPPER_Y,
        z0: sc(38),
        z1: sc(116),
      }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_moss_stair_entry_arch',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3((sc(81) - sc(46) + 1) * VS),
      clearHeightMeters: r3((sc(43) - FLOOR_Y) * VS),
      boundsVoxels: Object.freeze({
        x0: sc(46),
        x1: sc(81),
        y0: FLOOR_Y + 1,
        y1: sc(43),
        z0: sc(120),
        z1: sc(129),
      }),
    }),
    Object.freeze({
      id: 'north_moss_stair_upper_arch',
      face: 'back',
      floor: 2,
      clearWidthMeters: r3((sc(81) - sc(46) + 1) * VS),
      clearHeightMeters: r3((sc(62) - UPPER_Y) * VS),
      boundsVoxels: Object.freeze({
        x0: sc(46),
        x1: sc(81),
        y0: UPPER_Y + 1,
        y1: sc(62),
        z0: sc(13),
        z1: sc(22),
      }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'west_moss_stair_spring_basin',
      kind: 'cascading_moss_spring_trough',
      bedYMeters: r4(sc(5) * VS),
      rimYMeters: r4(sc(10) * VS),
      surfaceYMeters: r4(9.0 * S * VS),
      boundsVoxels: Object.freeze({
        x0: sc(24),
        y0: sc(5),
        z0: sc(78),
        x1: sc(34),
        y1: sc(10),
        z1: sc(120),
      }),
    }),
    Object.freeze({
      id: 'east_moss_stair_spring_basin',
      kind: 'cascading_moss_spring_trough',
      bedYMeters: r4(sc(5) * VS),
      rimYMeters: r4(sc(10) * VS),
      surfaceYMeters: r4(9.0 * S * VS),
      boundsVoxels: Object.freeze({
        x0: sc(94),
        y0: sc(5),
        z0: sc(78),
        x1: sc(104),
        y1: sc(10),
        z1: sc(120),
      }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_moss_step_clue',
    role: 'clue',
    label: '熄灭火把辨识夜明苔秘阶路径',
    approachLocal: Object.freeze({ position: staticPos(CX, sc(16), sc(98)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(44), sc(18), sc(94)) }),
    exitLocal: Object.freeze({ position: staticPos(CX, sc(14), sc(106)) }),
  }),
  Object.freeze({
    id: 'sock_guide_crystal_pillar',
    role: 'light',
    label: '轻触门阶引路晶柱与苔藓石灯',
    approachLocal: Object.freeze({ position: staticPos(sc(46), FLOOR_Y, sc(132)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(38), sc(18), sc(132)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(50), FLOOR_Y, sc(136)) }),
  }),
  Object.freeze({
    id: 'sock_west_moss_spring_water',
    role: 'water',
    label: '掬取阶侧叠水苔泉清冽渗泉',
    approachLocal: Object.freeze({ position: staticPos(sc(39), FLOOR_Y, sc(98)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(29), sc(10), sc(98)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(44), FLOOR_Y, sc(102)) }),
  }),
  Object.freeze({
    id: 'sock_upper_waystone_text',
    role: 'text',
    label: '研读上层平台菌人公社指路石碑',
    approachLocal: Object.freeze({ position: staticPos(sc(40), UPPER_Y, sc(32)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(32), UPPER_Y + sc(8), sc(28)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(46), UPPER_Y, sc(34)) }),
  }),
  Object.freeze({
    id: 'sock_spore_reliquary_storage',
    role: 'storage',
    label: '开启上层石龛荧光孢子补给匣',
    approachLocal: Object.freeze({ position: staticPos(sc(88), UPPER_Y, sc(32)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(96), UPPER_Y + sc(6), sc(28)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(82), UPPER_Y, sc(34)) }),
  }),
  Object.freeze({
    id: 'sock_front_arch_chime',
    role: 'control',
    label: '轻摇入口石拱青铜引路风铃',
    approachLocal: Object.freeze({ position: staticPos(CX, FLOOR_Y, sc(126)) }),
    contactLocal: Object.freeze({ position: staticPos(CX, sc(38), sc(124)) }),
    exitLocal: Object.freeze({ position: staticPos(CX, FLOOR_Y, sc(132)) }),
  }),
  Object.freeze({
    id: 'sock_mid_spore_censer',
    role: 'control',
    label: '轻推中段拱顶悬吊孢子香炉',
    approachLocal: Object.freeze({ position: staticPos(CX, sc(22), sc(82)) }),
    contactLocal: Object.freeze({ position: staticPos(CX, sc(54), sc(78)) }),
    exitLocal: Object.freeze({ position: staticPos(CX, sc(20), sc(88)) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_biolume_moss_stairs',
  variantId: 'p4s2_biolume_moss_stair',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: CENSER_NODE,
    node: CENSER_NODE,
    label: '拱顶悬吊荧光孢子铜炉',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.06,
    speed: 0.95,
    phase: 0.2,
    pivot: staticVec3(CX, sc(68), sc(78)),
  }),
  Object.freeze({
    id: CHIME_NODE,
    node: CHIME_NODE,
    label: '石阶入口青铜引路风铃',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.11,
    speed: 1.35,
    phase: 1.1,
    pivot: staticVec3(CX, sc(44), sc(124)),
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '屋脊孢子铜绿测风标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.35,
    speed: 1.1,
    phase: 0.5,
    pivot: staticVec3(CX, sc(96), CZ),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_moss_step_clue',
      kind: 'clue',
      socket: 'sock_moss_step_clue',
      at: staticVec3(sc(44), sc(18), sc(94)),
    }),
    Object.freeze({
      id: 'port_guide_crystal_light',
      kind: 'light',
      socket: 'sock_guide_crystal_pillar',
      at: staticVec3(sc(38), sc(18), sc(132)),
    }),
    Object.freeze({
      id: 'port_west_moss_spring_water',
      kind: 'water',
      socket: 'sock_west_moss_spring_water',
      at: staticVec3(sc(29), sc(10), sc(98)),
    }),
    Object.freeze({
      id: 'port_upper_waystone_text',
      kind: 'text',
      socket: 'sock_upper_waystone_text',
      at: staticVec3(sc(32), UPPER_Y + sc(8), sc(28)),
    }),
    Object.freeze({
      id: 'port_spore_reliquary_storage',
      kind: 'storage',
      socket: 'sock_spore_reliquary_storage',
      slots: 8,
      accepts: Object.freeze(['glow_moss', 'spore_vial', 'herbal_salve', 'waystone_token']),
      at: staticVec3(sc(96), UPPER_Y + sc(6), sc(28)),
    }),
    Object.freeze({
      id: 'port_front_arch_chime_control',
      kind: 'control',
      socket: 'sock_front_arch_chime',
      node: CHIME_NODE,
      at: staticVec3(CX, sc(38), sc(124)),
    }),
    Object.freeze({
      id: 'port_mid_spore_censer_control',
      kind: 'control',
      socket: 'sock_mid_spore_censer',
      node: CENSER_NODE,
      at: staticVec3(CX, sc(54), sc(78)),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '荧光苔藓秘阶',
  nameEn: 'Bioluminescent Moss Spiral-Step Ledge',
  category: 'building',
  baseClass: 'SubterraneanSparseEnclaveBase',
  familyId: 'deepwell_biolume_moss_stairs',
  variantId: 'p4s2_biolume_moss_stair',
  voxelSize: VS,
  voxelSizeMeters: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3((sc(81) - sc(46) + 1) * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let z = 0; z < gz; z += 1) {
    for (let y = 0; y < gy; y += 1) {
      for (let x = 0; x < gx; x += 1) {
        if (g.get(x, y, z) !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    minY,
  };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.78,
    metalness: 0.3,
    groundOffsetY: 0,
  });
  const buffers = [];
  for (const buf of (handle.object3D?.buffers ?? handle.buffers ?? [])) {
    if (buf.positions && buf.positions.length > 0) {
      let minY = Infinity;
      for (let i = 1; i < buf.positions.length; i += 3) {
        if (buf.positions[i] < minY) minY = buf.positions[i];
      }
      if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
        const shifted = new Float32Array(buf.positions.length);
        for (let i = 0; i < buf.positions.length; i += 3) {
          shifted[i] = buf.positions[i];
          shifted[i + 1] = buf.positions[i + 1] - minY;
          shifted[i + 2] = buf.positions[i + 2];
        }
        buf.positions = shifted;
      }
    }
    buf.name = buf.materialKey || name;
    buffers.push(buf);
  }
  return {
    name,
    isBone: true,
    position: [...pivot],
    pivot: [...pivot],
    rotation: [0, 0, 0],
    buffers,
    children: [],
  };
}

function addWallStringcourse(stamp, u0, u1, y, stone, trim, moss, dentils = true) {
  stamp(u0, y, 1, u1, y + 1, 2, stone);
  stamp(u0, y + 2, 1, u1, y + 3, 3, trim);
  if (dentils) {
    for (let u = u0 + 3; u <= u1 - 3; u += 6) {
      stamp(u, y - 2, 1, u + 1, y - 1, 3, trim);
      if ((u - u0) % 18 === 3) {
        stamp(u, y + 4, 1, u + 2, y + 4, 2, moss);
      }
    }
  }
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, lightStone, darkStone) {
  for (let y = y0; y <= y1 - 4; y += 6) {
    const longCourse = Math.floor((y - y0) / 6) % 2 === 0;
    const len = longCourse ? 8 : 5;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 4, longCourse ? 3 : 2, longCourse ? lightStone : darkStone);
  }
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "west_moss_stair_spring_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 1192,
    spillRimY: 0.816,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "west_moss_stair_spring_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -2.7844,
          y: 0.816,
          z: 2.0282,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.3475,
      }),
      Object.freeze({
        id: "west_moss_stair_spring_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -2.7844,
          y: 0.966,
          z: 0.4625,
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
  Object.freeze({
    id: "east_moss_stair_spring_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 1192,
    spillRimY: 0.816,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_moss_stair_spring_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.7782,
          y: 0.816,
          z: 2.0282,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.3475,
      }),
      Object.freeze({
        id: "east_moss_stair_spring_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.7782,
          y: 0.966,
          z: 0.4625,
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
    id: "west_moss_stair_spring_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -2.7844,
      y: 1.066,
      z: 2.0282,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const actualId = typeof id === 'string' ? id : entryId;
  const actualCtx = typeof id === 'object' && id !== null ? id : ctx;
  const g = grid(W, H, D, VS);
  const lodLevel = actualCtx.lodLevel ?? actualCtx.lod ?? 0;

  // VoxelV3SurfaceCraft procedural Moss-Spore Bioluminescent Stair palette (18 rich surfaces)
  const C_BASALT_DARK = paint('ashlar', 0x2f383a);
  const C_BASALT_MID = paint('ashlar', 0x4b585c);
  const C_BASALT_LIGHT = paint('ashlar', 0x6f7e82);
  const C_STEP_TRIM = paint('ashlar', 0x8ea09e);
  const C_QUOIN_STONE = paint('ashlar', 0x7d8f8e);
  const C_MOSS_DEEP = paint('plaster', 0x2c5240);
  const C_MOSS_BRIGHT = paint('plaster', 0x45805d);
  const C_MOSS_LICHEN = paint('plaster', 0x5d9468);
  const C_SPORE_TEAL = paint('plaster', 0x3b7a78);
  const C_SLATE_ROOF = paint('tile', 0x2b3b42);
  const C_SLATE_MOSS = paint('tile', 0x3d5c52);
  const C_SLATE_DARK = paint('tile', 0x223036);
  const C_VERDIGRIS = paint('metal', 0x4b8778);
  const C_BRONZE_DARK = paint('metal', 0x57482d);
  const C_BRONZE_GOLD = paint('metal', 0xb5914a);
  const C_IRON = paint('metal', 0x293036);
  const C_WOOD_DARK = paint('timber', 0x423325);
  const C_WOOD_MOSS = paint('timber', 0x5c523c);

  const A = facadePlan.a; // 20
  const B = facadePlan.b; // 143
  const C = facadePlan.c; // 20
  const DW = facadePlan.d; // 161

  // 1. Solid Grounded Mossy-Basalt Plinth (`y = 0..FLOOR_Y`, solid to y = 0) & Upper Landing Foundation
  clampBox(g, sc(10), 0, sc(12), sc(118), 5, sc(134), C_BASALT_DARK);
  clampBox(g, A - 3, 6, C - 3, B + 3, FLOOR_Y, DW + 7, C_BASALT_MID);
  clampBox(g, A, FLOOR_Y, C, B, FLOOR_Y, DW, C_BASALT_LIGHT);

  // Carved plinth water-table bevel & mossy base drip stones
  clampBox(g, A - 4, 5, C - 4, B + 4, 6, DW + 8, C_QUOIN_STONE);
  for (let z = C; z <= DW; z += 14) {
    clampBox(g, A - 4, 6, z, A - 2, 8, Math.min(z + 6, DW), C_MOSS_DEEP);
    clampBox(g, B + 2, 6, z, B + 4, 8, Math.min(z + 6, DW), C_MOSS_DEEP);
  }

  // Front (+Z) stepped stone entrance threshold (`x = sc(46)..sc(82), z = DW+2..sc(136)`)
  for (let s = 0; s < 4; s += 1) {
    const syTop = Math.max(2, FLOOR_Y - s * 2);
    const z0 = DW + 2 + s * 3;
    clampBox(g, sc(46) - s * 2, 0, z0, sc(82) + s * 2, syTop, z0 + 2, s % 2 === 0 ? C_STEP_TRIM : C_BASALT_LIGHT);
    clampBox(g, sc(46) - s * 2, syTop, z0 + 2, sc(82) + s * 2, syTop, z0 + 2, C_QUOIN_STONE);
  }

  // 2. Continuous Walkable 14-Step Ascending Bioluminescent Moss Stairway (`z = sc(116) -> sc(38)`, `y = 10 -> 46`)
  // Solid masonry foundation mass supporting the upper rear landing (`z = C..sc(42), y = 0..UPPER_Y`)
  clampBox(g, A, 0, C, B, UPPER_Y, sc(42), C_BASALT_MID);
  clampBox(g, A + 5, UPPER_Y, C + 5, B - 5, UPPER_Y, sc(42), C_BASALT_LIGHT);
  // Subtle recessed stone border inlay on upper landing
  clampBox(g, A + 8, UPPER_Y, C + 8, B - 8, UPPER_Y, C + 10, C_STEP_TRIM);
  clampBox(g, A + 8, UPPER_Y, sc(40), B - 8, UPPER_Y, sc(42), C_STEP_TRIM);

  // 14 continuous solid stone steps ascending northward
  const stairX0 = sc(42); // 54
  const stairX1 = sc(86); // 110
  const balW0 = sc(37); // 47
  const balW1 = stairX0 - 1; // 53
  const balE0 = stairX1 + 1; // 111
  const balE1 = sc(91); // 116
  for (let i = 0; i < 14; i += 1) {
    const stepTop = Math.round(FLOOR_Y + ((i + 1) / 14) * (UPPER_Y - FLOOR_Y));
    const zEnd = Math.round(sc(116) - i * (5 * S));
    const zStart = Math.max(sc(38), Math.round(zEnd - 6 * S));
    clampBox(g, stairX0, 0, zStart, stairX1, stepTop, zEnd, i % 2 === 0 ? C_BASALT_LIGHT : C_BASALT_MID);
    // Carved stone tread nosing lip & slight riser shadow bevel
    clampBox(g, stairX0, stepTop, zEnd - 1, stairX1, stepTop, zEnd + 1, C_STEP_TRIM);
    // Flanking stepped stone balustrades with molded mossy caps & side relief recesses
    clampBox(g, balW0, 0, zStart, balW1, stepTop + 10, zEnd, C_BASALT_DARK);
    clampBox(g, balE0, 0, zStart, balE1, stepTop + 10, zEnd, C_BASALT_DARK);
    clampBox(g, balW0 - 1, stepTop + 9, zStart, balW1 + 1, stepTop + 10, zEnd, C_QUOIN_STONE);
    clampBox(g, balE0 - 1, stepTop + 9, zStart, balE1 + 1, stepTop + 10, zEnd, C_QUOIN_STONE);
    clampBox(g, balW0, stepTop + 11, zStart, balW1, stepTop + 12, zEnd, i % 3 === 0 ? C_MOSS_LICHEN : C_MOSS_DEEP);
    clampBox(g, balE0, stepTop + 11, zStart, balE1, stepTop + 12, zEnd, i % 3 === 0 ? C_MOSS_LICHEN : C_MOSS_DEEP);
    // Bioluminescent moss glowing step-edge cushions every 2 steps (`emissive_rune` 4x2x3, flush to balustrade & tread)
    if (i % 2 === 0) {
      clampBox(g, stairX0, stepTop, zEnd - 4, stairX0 + 3, stepTop + 1, zEnd - 2, 0x4ef5b8, 'emissive_rune');
      clampBox(g, stairX1 - 3, stepTop, zEnd - 4, stairX1, stepTop + 1, zEnd - 2, 0x4ef5b8, 'emissive_rune');
    }
  }

  // 3. Dry-Carved Flanking Cascading Moss Spring Troughs (`y = sc(5)..sc(10), z = sc(78)..sc(120)`, ZERO static water voxels)
  const basinY0 = sc(5); // 6
  const basinY1 = sc(10); // 13
  const basinZ0 = sc(78); // 100
  const basinZ1 = sc(120); // 154
  clampBox(g, sc(22), basinY0 - 1, basinZ0 - 2, sc(36), basinY1, basinZ1 + 2, C_BASALT_DARK);
  g.clearBox(sc(24), basinY0, basinZ0, sc(34), basinY1 + 1, basinZ1);
  clampBox(g, sc(92), basinY0 - 1, basinZ0 - 2, sc(106), basinY1, basinZ1 + 2, C_BASALT_DARK);
  g.clearBox(sc(94), basinY0, basinZ0, sc(104), basinY1 + 1, basinZ1);
  // Submerged mossy trough floor pebbles (strictly dry stone, y = basinY0)
  for (let pz = basinZ0 + 6; pz <= basinZ1 - 6; pz += 14) {
    clampBox(g, sc(27), basinY0, pz, sc(30), basinY0, pz + 3, C_MOSS_DEEP);
    clampBox(g, sc(98), basinY0, pz, sc(101), basinY0, pz + 3, C_MOSS_DEEP);
  }
  // Mossy stone curbs & carved verdigris spring spouts pouring into each basin
  clampBox(g, sc(22), basinY1, basinZ0 - 2, sc(36), basinY1 + 1, basinZ0, C_MOSS_BRIGHT);
  clampBox(g, sc(92), basinY1, basinZ0 - 2, sc(106), basinY1 + 1, basinZ0, C_MOSS_BRIGHT);
  clampBox(g, sc(27), basinY1, sc(74), sc(31), sc(21), basinZ0, C_BASALT_MID);
  clampBox(g, sc(26), sc(21), sc(74), sc(32), sc(22), basinZ0 + 1, C_STEP_TRIM);
  clampBox(g, sc(28), sc(17), basinZ0, sc(30), sc(19), sc(80), C_VERDIGRIS);
  clampBox(g, sc(97), basinY1, sc(74), sc(101), sc(21), basinZ0, C_BASALT_MID);
  clampBox(g, sc(96), sc(21), sc(74), sc(102), sc(22), basinZ0 + 1, C_STEP_TRIM);
  clampBox(g, sc(98), sc(17), basinZ0, sc(100), sc(19), sc(80), C_VERDIGRIS);

  // 4. Four-Face Buttressed Mossy-Stone Arcade Walls (`y = FLOOR_Y..PLATE_Y`)
  const wallT = 8; // 0.50m thick masonry walls at 6.25cm scale
  clampBox(g, A, FLOOR_Y, C, A + wallT, PLATE_Y, DW, C_BASALT_MID);
  clampBox(g, B - wallT, FLOOR_Y, C, B, PLATE_Y, DW, C_BASALT_MID);
  clampBox(g, A, FLOOR_Y, C, B, PLATE_Y, C + wallT, C_BASALT_MID);
  clampBox(g, A, FLOOR_Y, DW - wallT, B, PLATE_Y, DW, C_BASALT_MID);

  // Four-face architectural relief via wallFrame + steppedPier + archRing
  const frontStamp = wallFrame(g, 'front', DW);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // Continuous plinth dado, mid-wall stringcourse, dentilled eave cornice & corner quoins on all 4 faces
  for (const [stamp, u0, u1] of [
    [frontStamp, A, B],
    [rearStamp, A, B],
    [leftStamp, C, DW],
    [rightStamp, C, DW],
  ]) {
    addWallStringcourse(stamp, u0, u1, FLOOR_Y + 4, C_BASALT_DARK, C_QUOIN_STONE, C_MOSS_DEEP, false);
    addWallStringcourse(stamp, u0, u1, sc(38), C_BASALT_LIGHT, C_STEP_TRIM, C_MOSS_BRIGHT, true);
    addWallStringcourse(stamp, u0, u1, PLATE_Y - 4, C_BASALT_LIGHT, C_STEP_TRIM, C_MOSS_LICHEN, true);
    addCornerQuoins(stamp, u0, 1, FLOOR_Y + 8, PLATE_Y - 6, C_STEP_TRIM, C_BASALT_DARK);
    addCornerQuoins(stamp, u1, -1, FLOOR_Y + 8, PLATE_Y - 6, C_STEP_TRIM, C_BASALT_DARK);
  }

  // Moss growth bands & hanging tendrils along lower exterior walls
  for (let z = C + 4; z <= DW - 4; z += 14) {
    clampBox(g, A - 2, FLOOR_Y, z, A, FLOOR_Y + 8, Math.min(z + 6, DW), C_MOSS_DEEP);
    clampBox(g, A - 1, FLOOR_Y + 8, z + 1, A, FLOOR_Y + 12, Math.min(z + 4, DW), C_MOSS_BRIGHT);
    clampBox(g, B, FLOOR_Y, z, B + 2, FLOOR_Y + 8, Math.min(z + 6, DW), C_MOSS_DEEP);
    clampBox(g, B, FLOOR_Y + 8, z + 1, B + 1, FLOOR_Y + 12, Math.min(z + 4, DW), C_MOSS_BRIGHT);
  }

  // Stepped buttress piers on West & East walls (`steppedPier`) + solid lower footing to y = 0
  for (const pzRaw of [28, 56, 84, 112]) {
    const pz = sc(pzRaw);
    clampBox(g, A - 7, 0, pz - 4, A, FLOOR_Y + 2, pz + 4, C_BASALT_DARK);
    clampBox(g, B, 0, pz - 4, B + 7, FLOOR_Y + 2, pz + 4, C_BASALT_DARK);
    steppedPier(leftStamp, { center: pz, base: FLOOR_Y, spring: sc(42), half: 4, stone: C_BASALT_DARK, trim: C_STEP_TRIM });
    steppedPier(leftStamp, { center: pz, base: sc(43), spring: PLATE_Y - 2, half: 3, stone: C_BASALT_LIGHT, trim: C_MOSS_BRIGHT });
    steppedPier(rightStamp, { center: pz, base: FLOOR_Y, spring: sc(42), half: 4, stone: C_BASALT_DARK, trim: C_STEP_TRIM });
    steppedPier(rightStamp, { center: pz, base: sc(43), spring: PLATE_Y - 2, half: 3, stone: C_BASALT_LIGHT, trim: C_MOSS_BRIGHT });
  }

  // Stepped pilasters flanking Front & Rear portals (`steppedPier`)
  for (const pxRaw of [24, 42, 86, 104]) {
    const px = sc(pxRaw);
    steppedPier(frontStamp, { center: px, base: FLOOR_Y, spring: PLATE_Y - 2, half: 3, stone: C_QUOIN_STONE, trim: C_STEP_TRIM });
    steppedPier(rearStamp, { center: px, base: FLOOR_Y, spring: PLATE_Y - 2, half: 3, stone: C_QUOIN_STONE, trim: C_STEP_TRIM });
  }

  // Lower blind stone relieving arches on West & East bays between buttresses
  for (const bzRaw of [42, 70, 98]) {
    const bz = sc(bzRaw);
    archRing(leftStamp, {
      center: bz,
      spring: sc(24),
      radius: 8,
      thickness: 3,
      depth: 4,
      stone: C_QUOIN_STONE,
      joint: C_BASALT_DARK,
      key: C_MOSS_BRIGHT,
    });
    archRing(rightStamp, {
      center: bz,
      spring: sc(24),
      radius: 8,
      thickness: 3,
      depth: 4,
      stone: C_QUOIN_STONE,
      joint: C_BASALT_DARK,
      key: C_MOSS_BRIGHT,
    });
  }

  // 5. Front (+Z) Lower Entry Arch Portal & Rear (-Z) Upper Landing Exit Arch Portal
  // Front (+Z) portal (`x = sc(46)..sc(81), y = FLOOR_Y+1..sc(43)`)
  const pX0 = sc(46); // 59
  const pX1 = sc(81); // 104
  const frontSpring = sc(30); // 38
  g.clearBox(pX0, FLOOR_Y + 1, DW - 10, pX1, frontSpring, DW + 5);
  for (let y = frontSpring + 1; y <= sc(46); y += 1) {
    const dy = y - frontSpring;
    const hw = Math.round(sc(18) * Math.sqrt(Math.max(0, 1 - (dy / sc(16)) * (dy / sc(16)))));
    if (hw > 0) {
      g.clearBox(CX - hw, y, DW - 10, CX + hw - 1, y, DW + 5);
    }
  }
  archRing(frontStamp, {
    center: CX,
    spring: frontSpring,
    radius: sc(18),
    thickness: 5,
    depth: 8,
    stone: C_STEP_TRIM,
    joint: C_BASALT_DARK,
    key: C_VERDIGRIS,
  });

  // Rear (-Z) upper exit portal (`x = sc(46)..sc(81), y = UPPER_Y+1..sc(62)`)
  const rearSpring = sc(52); // 67
  g.clearBox(pX0, UPPER_Y + 1, C - 5, pX1, rearSpring, C + 10);
  for (let y = rearSpring + 1; y <= sc(63); y += 1) {
    const dy = y - rearSpring;
    const hw = Math.round(sc(18) * Math.sqrt(Math.max(0, 1 - (dy / sc(11)) * (dy / sc(11)))));
    if (hw > 0) {
      g.clearBox(CX - hw, y, C - 5, CX + hw - 1, y, C + 10);
    }
  }
  archRing(rearStamp, {
    center: CX,
    spring: sc(48),
    radius: sc(16),
    thickness: 4,
    depth: 8,
    stone: C_STEP_TRIM,
    joint: C_BASALT_DARK,
    key: C_VERDIGRIS,
  });

  // 6. 6 Arched Clerestory Real-Glass Windows (`glassPanes`: 3 West, 3 East) with stone mullions & archRings
  const glassRecords = [];
  const winY0 = sc(44); // 56
  const winY1 = sc(57); // 73
  for (const [idx, wz0Raw] of [[1, 36], [2, 64], [3, 92]]) {
    const wz0 = sc(wz0Raw);
    const wz1 = sc(wz0Raw + 12);
    const wzc = Math.round((wz0 + wz1) * 0.5);
    const halfW = Math.floor((wz1 - wz0) * 0.5);

    // West window opening, sill with corbels, stone mullions & archRing hood
    g.clearBox(A - 2, winY0, wz0, A + wallT + 1, winY1, wz1);
    clampBox(g, A - 2, winY0 - 2, wz0 - 2, A + wallT, winY0 - 1, wz1 + 2, C_STEP_TRIM);
    clampBox(g, A - 2, winY0 - 4, wz0 - 1, A, winY0 - 3, wz0 + 1, C_QUOIN_STONE);
    clampBox(g, A - 2, winY0 - 4, wz1 - 1, A, winY0 - 3, wz1 + 1, C_QUOIN_STONE);
    clampBox(g, A + 1, winY0, wzc, A + 3, winY1, wzc, C_BASALT_DARK);
    clampBox(g, A + 1, Math.round((winY0 + winY1) * 0.5), wz0, A + 3, Math.round((winY0 + winY1) * 0.5), wz1, C_BASALT_DARK);
    archRing(leftStamp, {
      center: wzc,
      spring: winY1 - 2,
      radius: Math.max(5, halfW - 1),
      thickness: 3,
      depth: 4,
      stone: C_STEP_TRIM,
      joint: C_BASALT_DARK,
      key: C_MOSS_BRIGHT,
    });
    glassRecords.push({
      id: `win_west_${idx}`,
      axis: 'x',
      x: A + 4,
      y: (winY0 + winY1) * 0.5,
      z: (wz0 + wz1 + 1) * 0.5,
      w: (wz1 - wz0 + 1) * VS,
      h: (winY1 - winY0 + 1) * VS,
    });

    // East window opening, sill with corbels, stone mullions & archRing hood
    g.clearBox(B - wallT - 1, winY0, wz0, B + 2, winY1, wz1);
    clampBox(g, B - wallT, winY0 - 2, wz0 - 2, B + 2, winY0 - 1, wz1 + 2, C_STEP_TRIM);
    clampBox(g, B, winY0 - 4, wz0 - 1, B + 2, winY0 - 3, wz0 + 1, C_QUOIN_STONE);
    clampBox(g, B, winY0 - 4, wz1 - 1, B + 2, winY0 - 3, wz1 + 1, C_QUOIN_STONE);
    clampBox(g, B - 3, winY0, wzc, B - 1, winY1, wzc, C_BASALT_DARK);
    clampBox(g, B - 3, Math.round((winY0 + winY1) * 0.5), wz0, B - 1, Math.round((winY0 + winY1) * 0.5), wz1, C_BASALT_DARK);
    archRing(rightStamp, {
      center: wzc,
      spring: winY1 - 2,
      radius: Math.max(5, halfW - 1),
      thickness: 3,
      depth: 4,
      stone: C_STEP_TRIM,
      joint: C_BASALT_DARK,
      key: C_MOSS_BRIGHT,
    });
    glassRecords.push({
      id: `win_east_${idx}`,
      axis: 'x',
      x: B - 4,
      y: (winY0 + winY1) * 0.5,
      z: (wz0 + wz1 + 1) * 0.5,
      w: (wz1 - wz0 + 1) * VS,
      h: (winY1 - winY0 + 1) * VS,
    });
  }

  // 7. Front Entrance Twin Crystal Guide Pillars (`emissive_rune`) & Balustrade Stone Lanterns (`emissive_glow`)
  for (const pxRaw of [38, 90]) {
    const px = sc(pxRaw);
    clampBox(g, px - 4, 0, DW + 4, px + 4, sc(14), DW + 12, C_BASALT_DARK);
    clampBox(g, px - 5, sc(14), DW + 3, px + 5, sc(15) + 1, DW + 13, C_MOSS_BRIGHT);
    // Verdigris-bronze crystal cradle + glowing guide crystal core (`emissive_rune`)
    clampBox(g, px - 3, sc(16), DW + 5, px + 3, sc(17) + 1, DW + 11, C_VERDIGRIS);
    clampBox(g, px - 2, sc(17) + 1, DW + 6, px + 2, sc(22) + 1, DW + 10, 0x52f2c8, 'emissive_rune');
    // Corner bronze ribs framing the crystal
    for (const dx of [-2, 2]) {
      for (const dz of [6, 10]) {
        clampBox(g, px + dx, sc(17) + 1, DW + dz, px + dx, sc(22) + 1, DW + dz, C_VERDIGRIS);
      }
    }
    clampBox(g, px - 3, sc(23), DW + 5, px + 3, sc(24) + 1, DW + 11, C_VERDIGRIS);
    clampBox(g, px - 1, sc(25), DW + 7, px + 1, sc(27) + 1, DW + 9, C_BRONZE_GOLD);
  }

  // 6 Balustrade Mossy Stone Path Lanterns (physically seated on balustrade caps at z = sc(104), sc(74), sc(44))
  const lanternStops = [
    [sc(104), sc(21)],
    [sc(74), sc(33)],
    [sc(44), sc(45)],
  ];
  for (const [lz, lyBase] of lanternStops) {
    for (const lx of [sc(39), sc(89)]) {
      clampBox(g, lx - 2, lyBase - 3, lz - 2, lx + 2, lyBase + 1, lz + 2, C_BASALT_LIGHT);
      clampBox(g, lx - 1, lyBase + 2, lz - 1, lx + 1, lyBase + 5, lz + 1, 0xd4ff9e, 'emissive_glow');
      // Corner stone posts anchoring the lantern cap solidly
      clampBox(g, lx + 1, lyBase + 2, lz + 1, lx + 1, lyBase + 6, lz + 1, C_BASALT_DARK);
      clampBox(g, lx - 1, lyBase + 2, lz - 1, lx - 1, lyBase + 6, lz - 1, C_BASALT_DARK);
      clampBox(g, lx - 3, lyBase + 6, lz - 3, lx + 3, lyBase + 7, lz + 3, C_MOSS_DEEP);
      clampBox(g, lx - 1, lyBase + 8, lz - 1, lx + 1, lyBase + 8, lz + 1, C_MOSS_LICHEN);
    }
  }

  // Upper landing waystone stele (`x = sc(29)..sc(35), z = sc(25)..sc(29)`) & spore supply reliquary chest
  clampBox(g, sc(29), UPPER_Y + 1, sc(25), sc(35), UPPER_Y + sc(11), sc(29), C_BASALT_DARK);
  clampBox(g, sc(28), UPPER_Y + 1, sc(24), sc(36), UPPER_Y + 3, sc(30), C_QUOIN_STONE);
  clampBox(g, sc(31), UPPER_Y + sc(4), sc(29), sc(33), UPPER_Y + sc(9), sc(30), 0x4ef5b8, 'emissive_rune');
  clampBox(g, sc(92), UPPER_Y + 1, sc(25), sc(100), UPPER_Y + sc(6), sc(31), C_WOOD_DARK);
  clampBox(g, sc(92), UPPER_Y + sc(3), sc(25), sc(100), UPPER_Y + sc(4), sc(31), C_VERDIGRIS);
  clampBox(g, sc(95), UPPER_Y + sc(3), sc(31), sc(97), UPPER_Y + sc(5), sc(32), C_BRONZE_GOLD);

  // 8. Stepped Mossy-Slate Pitched Roof (`y = PLATE_Y..sc(96)`) & Interior Vault Ribs
  const roofTiers = 19;
  for (let tier = 0; tier < roofTiers; tier += 1) {
    const ry = PLATE_Y + 2 + tier * 2;
    const insetX = Math.min(sc(44), Math.round(tier * 3 * (15 / roofTiers) * S));
    const x0 = A - 5 + insetX;
    const x1 = B + 5 - insetX;
    const z0 = C - 4;
    const z1 = DW + 4;
    if (x0 <= x1) {
      const roofCol = tier % 4 === 0 ? C_SLATE_MOSS : tier % 2 === 0 ? C_SLATE_ROOF : C_SLATE_DARK;
      clampBox(g, x0, ry, z0, x1, ry + 1, z1, roofCol);
      // Carved stone gable infill walls & timber bargeboard verges
      if (x0 + 5 <= x1 - 5) {
        clampBox(g, x0 + 4, ry, C, x1 - 4, ry + 1, C + 5, C_BASALT_MID);
        clampBox(g, x0 + 4, ry, DW - 5, x1 - 4, ry + 1, DW, C_BASALT_MID);
      }
      clampBox(g, x0, ry, z0, x0 + 2, ry + 1, z0 + 1, C_STEP_TRIM);
      clampBox(g, x1 - 2, ry, z0, x1, ry + 1, z0 + 1, C_STEP_TRIM);
      clampBox(g, x0, ry, z1 - 1, x0 + 2, ry + 1, z1, C_STEP_TRIM);
      clampBox(g, x1 - 2, ry, z1 - 1, x1, ry + 1, z1, C_STEP_TRIM);
    }
  }
  // Decorative glowing gable vent oculi on front & rear gables
  clampBox(g, CX - 4, sc(74), DW - 1, CX + 4, sc(80), DW + 2, C_STEP_TRIM);
  clampBox(g, CX - 2, sc(76), DW, CX + 2, sc(78), DW + 1, 0x4ef5b8, 'emissive_rune');
  clampBox(g, CX - 4, sc(74), C - 2, CX + 4, sc(80), C + 1, C_STEP_TRIM);
  clampBox(g, CX - 2, sc(76), C - 1, CX + 2, sc(78), C, 0x4ef5b8, 'emissive_rune');

  // Verdigris-bronze ridge cap & finials (`y = sc(92)..sc(98)`)
  clampBox(g, CX - 4, sc(92), C - 5, CX + 4, sc(95), DW + 5, C_VERDIGRIS);
  clampBox(g, CX - 1, sc(95), C - 5, CX + 1, sc(98), C - 2, C_BRONZE_GOLD);
  clampBox(g, CX - 1, sc(95), DW + 2, CX + 1, sc(98), DW + 5, C_BRONZE_GOLD);

  // Interior timber/stone cross-beams & transverse vault ribs
  for (const rzRaw of [48, 78, 108]) {
    const rz = sc(rzRaw);
    clampBox(g, A + 5, PLATE_Y, rz - 2, B - 5, PLATE_Y + 3, rz + 2, C_WOOD_DARK);
    clampBox(g, A + 5, PLATE_Y - 4, rz - 1, A + 11, PLATE_Y, rz + 1, C_QUOIN_STONE);
    clampBox(g, B - 11, PLATE_Y - 4, rz - 1, B - 5, PLATE_Y, rz + 1, C_QUOIN_STONE);
  }
  clampBox(g, CX - 3, PLATE_Y - 2, sc(77), CX + 3, PLATE_Y, sc(79), C_VERDIGRIS);
  clampBox(g, CX - 3, sc(44), DW - 4, CX + 3, sc(46), DW - 1, C_VERDIGRIS);

  // Banner mounting bronze crossbars physically anchored to front & upper landing walls
  for (const bxRaw of [32, 96]) {
    const bx = sc(bxRaw);
    clampBox(g, bx - 5, sc(48), DW, bx + 5, sc(49) + 1, DW + 4, C_VERDIGRIS);
    clampBox(g, bx - 6, sc(48), DW + 3, bx - 5, sc(49) + 1, DW + 4, C_BRONZE_GOLD);
    clampBox(g, bx + 5, sc(48), DW + 3, bx + 6, sc(49) + 1, DW + 4, C_BRONZE_GOLD);
  }
  for (const bxRaw of [34, 94]) {
    const bx = sc(bxRaw);
    clampBox(g, bx - 4, sc(60), sc(42), bx + 4, sc(61) + 1, sc(46), C_WOOD_MOSS);
    clampBox(g, bx - 1, UPPER_Y + 1, sc(42), bx + 1, sc(61) + 1, sc(44), C_BASALT_DARK);
  }

  // Required inspection hook before meshing
  actualCtx?.inspectGrid?.(g, 'root');

  // Measure actual occupied bounds for exact overlay & kinetic alignment
  const occ = measureOccupied(g);
  const wx = (vx) => r4((vx - occ.cx) * VS);
  const wy = (vy) => r4((vy - occ.minY) * VS);
  const wz = (vz) => r4((vz - occ.cz) * VS);

  // 6 arched clerestory real glass panes (2-tuple positive size)
  const glassPanes = glassRecords.map((rec) => ({
    id: rec.id,
    position: [wx(rec.x), wy(rec.y), wz(rec.z)],
    size: [r3(rec.w), r3(rec.h)],
    rotation: [0, Math.PI * 0.5, 0],
    tint: 0x8ef5d4,
    opacity: 0.4,
  }));

  // 4 wayfinding moss-cloth banners & curtains (clothParts with tint, pin: 'top', amplitude, phase)
  const clothParts = [
    {
      id: 'moss_banner_front_west',
      position: [wx(sc(32)), wy(sc(38)), wz(DW + 3.5)],
      size: [r3(sc(7) * VS), r3(sc(20) * VS)],
      rotation: [0, 0, 0],
      tint: 0x3b7a78,
      pin: 'top',
      amplitude: 0.045,
      phase: 0.2,
    },
    {
      id: 'moss_banner_front_east',
      position: [wx(sc(96)), wy(sc(38)), wz(DW + 3.5)],
      size: [r3(sc(7) * VS), r3(sc(20) * VS)],
      rotation: [0, 0, 0],
      tint: 0x3b7a78,
      pin: 'top',
      amplitude: 0.045,
      phase: 1.7,
    },
    {
      id: 'moss_curtain_upper_west',
      position: [wx(sc(34)), wy(51.5 * S), wz(45.5 * S)],
      size: [r3(sc(6) * VS), r3(sc(17) * VS)],
      rotation: [0, 0, 0],
      tint: 0x45805d,
      pin: 'top',
      amplitude: 0.035,
      phase: 0.8,
    },
    {
      id: 'moss_curtain_upper_east',
      position: [wx(sc(94)), wy(51.5 * S), wz(45.5 * S)],
      size: [r3(sc(6) * VS), r3(sc(17) * VS)],
      rotation: [0, 0, 0],
      tint: 0x45805d,
      pin: 'top',
      amplitude: 0.035,
      phase: 2.3,
    },
  ];

  // Strict v2 waterLayout for west & east dry-carved cascading moss spring basins
  

  // Resolved kineticParts aligned to occupied bounds
  const resolvedKineticParts = [
    {
      ...kineticParts[0],
      pivot: [wx(CX), wy(sc(50)), wz(sc(78))],
    },
    {
      ...kineticParts[1],
      pivot: [wx(CX), wy(sc(34)), wz(DW - 3)],
    },
    {
      ...kineticParts[2],
      pivot: [wx(CX), wy(sc(95)), wz(CZ)],
    },
  ];

  const handle = finish(
    actualId,
    g,
    { ...actualCtx, lodLevel },
    {
      voxelSizeMeters: VS,
      roughness: 0.84,
      metalness: 0.16,
      groundOffsetY: 0,
      spec,
      facadePlan,
      interiorMeta,
      furnishingMeta,
      atomicSpec,
      glassPanes,
      clothParts,
      kineticParts: resolvedKineticParts,
    }
  );

  // Build 3 pivot-centered separable kinetic sub-meshes (`localMinY === 0`, zero double-offset)
  // 1. Hanging mid-stair biolume spore censer (`14x20x14`)
  const censerGrid = new VoxelCraftGrid(14, 20, 14, { voxelSizeMeters: VS });
  censerGrid.box(6, 10, 6, 7, 19, 7, C_IRON);
  censerGrid.box(3, 3, 3, 10, 8, 10, C_VERDIGRIS);
  censerGrid.box(2, 6, 2, 11, 8, 11, C_BRONZE_GOLD);
  censerGrid.box(4, 5, 4, 9, 9, 9, 0x52f2c8, 'emissive_rune');
  censerGrid.box(5, 0, 5, 8, 2, 8, C_BRONZE_DARK);

  const censerNode = buildKineticSubNode(
    CENSER_NODE,
    censerGrid,
    [wx(CX), wy(sc(50)), wz(sc(78))],
    lodLevel
  );

  // 2. Front-arch bronze wayfinder wind chime (`10x16x10`)
  const chimeGrid = new VoxelCraftGrid(10, 16, 10, { voxelSizeMeters: VS });
  chimeGrid.box(4, 11, 4, 5, 15, 5, C_IRON);
  chimeGrid.box(2, 8, 2, 7, 10, 7, C_VERDIGRIS);
  chimeGrid.box(2, 1, 2, 3, 7, 3, C_BRONZE_GOLD);
  chimeGrid.box(6, 1, 2, 7, 7, 3, C_BRONZE_GOLD);
  chimeGrid.box(2, 1, 6, 3, 7, 7, C_BRONZE_GOLD);
  chimeGrid.box(6, 1, 6, 7, 7, 7, C_BRONZE_GOLD);
  chimeGrid.box(4, 0, 4, 5, 6, 5, C_BRONZE_DARK);

  const chimeNode = buildKineticSubNode(
    CHIME_NODE,
    chimeGrid,
    [wx(CX), wy(sc(34)), wz(DW - 3)],
    lodLevel
  );

  // 3. Ridge spore-cap verdigris wind vane (`16x14x6`)
  const vaneGrid = new VoxelCraftGrid(16, 14, 6, { voxelSizeMeters: VS });
  vaneGrid.box(7, 0, 2, 8, 12, 3, C_IRON);
  vaneGrid.box(1, 8, 2, 14, 9, 3, C_VERDIGRIS);
  vaneGrid.box(10, 6, 2, 15, 11, 3, C_BRONZE_GOLD);
  vaneGrid.box(0, 7, 2, 3, 10, 3, C_BRONZE_DARK);

  const vaneNode = buildKineticSubNode(
    VANE_NODE,
    vaneGrid,
    [wx(CX), wy(sc(95)), wz(CZ)],
    lodLevel
  );

  handle.object3D.children = [
    ...(handle.object3D.children || []),
    censerNode,
    chimeNode,
    vaneNode,
  ];

  return handle;
}

export const buildVisual = build;
export default build;

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.75,7.875,10.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.5,"hz":4.05,"floorY":0,"ceiling":6.6937}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
