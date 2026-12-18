/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_expedition_memorial_camp.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c9_deepwell_secret_floors_and_bosses`
 * (Unified Variant B 0.0625m Architectural Relief Upgrade):
 * `c9_dws_enc_expedition_memorial_camp` (古探险队碑营 / First-Expedition Stele Basecamp Lodge).
 *
 * Floor-60 deepwell first-expedition memorial basecamp lodge architecture at 0.0625m voxel craft:
 * - Solid grounded cut-granite memorial plinth from y = 0 (`groundOffsetY = 0`) with front (+Z)
 *   stepped stone approach stairs and twin eternal-vigil bronze braziers (`emissive_glow` 4x4x4).
 * - Forecourt dry-carved granite memorial lustration basin (`forecourt_memorial_lustration_basin`)
 *   fed by a patinated bronze seepage spout driven by strict v2 `waterLayout` (1 pool + 1 pour
 *   flow, zero static water voxels).
 * - Cut-stone dwarf walls with braced heavy-timber colonnade framing, `ArchitecturalRelief`
 *   stepped piers on all four facades, stepped arched front portal & arched window hoods
 *   (`archRing` via `wallFrame`), 6 wood-mullioned real glass windows (`glassPanes`), and pitched
 *   wood-shingle gable roof with bronze ridge crest and 4 physically anchored camp lanterns.
 * - Walkable interior (`expedition_memorial_hall`) featuring the central First-Expedition
 *   Memorial Stele with glowing carved rune inscription tablet, NW stone vigil stove, brass-bound
 *   sealed reserve kerosene crates, and expedition survey map table.
 * - 4 faded expedition war banners and canvas windbreak curtains (`clothParts`), and 3 pivot-
 *   centered kinetic sub-meshes (`localMinY === 0`, zero double-offset): porch watch bell,
 *   ridge compass survey vane, and hanging expedition emblem sign.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_expedition_memorial_camp';

const VS = 0.0625; // Unified 16 voxels/m
const W = 174; // 10.875m
const H = 123; // 7.6875m
const D = 144; // 9.0m

const CX = 87;
const CZ = 72;
const FLOOR_Y = 10;
const PLATE_Y = 64;

const BELL_NODE = 'memorial_camp_beacon_bell';
const VANE_NODE = 'memorial_camp_survey_vane';
const SIGN_NODE = 'memorial_camp_plaque_sign';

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
  a: 20,
  b: 154,
  c: 20,
  d: 108,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'expedition_memorial_hall',
      name: '初代考工探险队碑营主厅',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 27, x1: 147, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 27, z1: 101 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_memorial_camp_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 64, x1: 110, y0: 0, y1: FLOOR_Y, z0: 108, z1: 123 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_memorial_camp_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(33 * VS),
      clearHeightMeters: r3(38 * VS),
      boundsVoxels: Object.freeze({ x0: 70, x1: 103, y0: FLOOR_Y + 1, y1: 50, z0: 101, z1: 110 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_memorial_lustration_basin',
      kind: 'memorial_lustration_basin',
      bedYMeters: r4(6 * VS),
      rimYMeters: r4(13 * VS),
      surfaceYMeters: r4(11.5 * VS),
      boundsVoxels: Object.freeze({ x0: 27, y0: 6, z0: 116, x1: 45, y1: 13, z1: 127 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_memorial_stele_inscription',
    role: 'text',
    label: '研读初代考工探险队生态忌讳石碑',
    approachLocal: Object.freeze({ position: staticPos(87, FLOOR_Y, 51) }),
    contactLocal: Object.freeze({ position: staticPos(87, 33, 38) }),
    exitLocal: Object.freeze({ position: staticPos(87, FLOOR_Y, 59) }),
  }),
  Object.freeze({
    id: 'sock_kerosene_reserve_crates',
    role: 'storage',
    label: '开启密封备用火油箱与补给木箱',
    approachLocal: Object.freeze({ position: staticPos(118, FLOOR_Y, 46) }),
    contactLocal: Object.freeze({ position: staticPos(133, FLOOR_Y + 10, 38) }),
    exitLocal: Object.freeze({ position: staticPos(113, FLOOR_Y, 54) }),
  }),
  Object.freeze({
    id: 'sock_vigil_stove_hearth',
    role: 'light',
    label: '添柴拨旺守夜火炉与营地长明灯',
    approachLocal: Object.freeze({ position: staticPos(51, FLOOR_Y, 44) }),
    contactLocal: Object.freeze({ position: staticPos(37, FLOOR_Y + 9, 37) }),
    exitLocal: Object.freeze({ position: staticPos(56, FLOOR_Y, 51) }),
  }),
  Object.freeze({
    id: 'sock_lustration_basin_water',
    role: 'water',
    label: '掬取前庭纪念净水石盆清泉',
    approachLocal: Object.freeze({ position: staticPos(36, 3, 133) }),
    contactLocal: Object.freeze({ position: staticPos(36, 12, 122) }),
    exitLocal: Object.freeze({ position: staticPos(36, 3, 138) }),
  }),
  Object.freeze({
    id: 'sock_survey_map_clue',
    role: 'clue',
    label: '查看深井六十层勘测羊皮地图台',
    approachLocal: Object.freeze({ position: staticPos(115, FLOOR_Y, 77) }),
    contactLocal: Object.freeze({ position: staticPos(131, FLOOR_Y + 12, 77) }),
    exitLocal: Object.freeze({ position: staticPos(108, FLOOR_Y, 77) }),
  }),
  Object.freeze({
    id: 'sock_porch_watch_bell',
    role: 'control',
    label: '敲响门廊青铜探险队守望钟',
    approachLocal: Object.freeze({ position: staticPos(87, FLOOR_Y, 115) }),
    contactLocal: Object.freeze({ position: staticPos(87, 54, 113) }),
    exitLocal: Object.freeze({ position: staticPos(87, FLOOR_Y, 123) }),
  }),
  Object.freeze({
    id: 'sock_expedition_plaque_control',
    role: 'control',
    label: '拨动门侧初代远征徽记木牌',
    approachLocal: Object.freeze({ position: staticPos(156, 3, 118) }),
    contactLocal: Object.freeze({ position: staticPos(157, 36, 109) }),
    exitLocal: Object.freeze({ position: staticPos(159, 3, 123) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_expedition_memorial_camps',
  variantId: 'p4s2_expedition_memorial_camp',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: BELL_NODE,
    node: BELL_NODE,
    label: '门廊青铜探险队守望钟',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.09,
    speed: 1.15,
    phase: 0.2,
    pivot: staticVec3(87, 59, 113),
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '屋脊青铜罗盘测风标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.36,
    speed: 1.1,
    phase: 0.7,
    pivot: staticVec3(87, 102, 64),
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '远征队徽记铁链挂牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.12,
    speed: 1.3,
    phase: 1.4,
    pivot: staticVec3(157, 41, 109),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_memorial_stele_text',
      kind: 'text',
      socket: 'sock_memorial_stele_inscription',
      at: staticVec3(87, 33, 38),
    }),
    Object.freeze({
      id: 'port_kerosene_crates_storage',
      kind: 'storage',
      socket: 'sock_kerosene_reserve_crates',
      slots: 16,
      accepts: Object.freeze(['kerosene_canister', 'flare_rod', 'ration_pack', 'survey_chalk']),
      at: staticVec3(133, FLOOR_Y + 10, 38),
    }),
    Object.freeze({
      id: 'port_vigil_stove_light',
      kind: 'light',
      socket: 'sock_vigil_stove_hearth',
      at: staticVec3(37, FLOOR_Y + 9, 37),
    }),
    Object.freeze({
      id: 'port_lustration_basin_water',
      kind: 'water',
      socket: 'sock_lustration_basin_water',
      at: staticVec3(36, 12, 122),
    }),
    Object.freeze({
      id: 'port_survey_map_clue',
      kind: 'clue',
      socket: 'sock_survey_map_clue',
      at: staticVec3(131, FLOOR_Y + 12, 77),
    }),
    Object.freeze({
      id: 'port_porch_watch_bell_control',
      kind: 'control',
      socket: 'sock_porch_watch_bell',
      node: BELL_NODE,
      at: staticVec3(87, 54, 113),
    }),
    Object.freeze({
      id: 'port_expedition_plaque_control',
      kind: 'control',
      socket: 'sock_expedition_plaque_control',
      node: SIGN_NODE,
      at: staticVec3(157, 36, 109),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '古探险队碑营',
  nameEn: 'First-Expedition Stele Basecamp Lodge',
  category: 'building',
  baseClass: 'SubterraneanSparseEnclaveBase',
  familyId: 'deepwell_expedition_memorial_camps',
  variantId: 'p4s2_expedition_memorial_camp',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(33 * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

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
    metalness: 0.32,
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "forecourt_memorial_lustration_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 368,
    spillRimY: 0.825,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "forecourt_memorial_lustration_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.1906,
          y: 0.825,
          z: 3.1219,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2975,
      }),
      Object.freeze({
        id: "forecourt_memorial_lustration_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -3.1906,
          y: 0.975,
          z: 2.9,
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
    id: "forecourt_memorial_lustration_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -3.1906,
      y: 1.075,
      z: 3.1219,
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
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // VoxelV3SurfaceCraft procedural Bronze-Aqua Expedition Memorial Camp palette
  const C_GRANITE_DARK = paint('ashlar', 0x3b4248);
  const C_GRANITE_MID = paint('ashlar', 0x5c666e);
  const C_GRANITE_WARM = paint('ashlar', 0x6f7980);
  const C_GRANITE_LIGHT = paint('ashlar', 0x869096);
  const C_STELE_SLATE = paint('ashlar', 0x2f353b);
  const C_DAMP_MOSS = paint('plaster', 0x456352);
  const C_TIMBER_DARK = paint('timber', 0x402d1f);
  const C_TIMBER_MID = paint('timber', 0x694b33);
  const C_TIMBER_WARM = paint('timber', 0x8c6644);
  const C_SHINGLE_DARK = paint('tile', 0x352c26);
  const C_SHINGLE_MID = paint('tile', 0x52443a);
  const C_SHINGLE_WARM = paint('tile', 0x615044);
  const C_VERDIGRIS = paint('metal', 0x457d73);
  const C_BRONZE_DARK = paint('metal', 0x614c2b);
  const C_BRONZE_GOLD = paint('metal', 0xc2984a);
  const C_IRON = paint('metal', 0x2c3138);
  const C_PARCHMENT = paint('silk', 0xc9bc9a);

  const A = facadePlan.a; // 20
  const B = facadePlan.b; // 154
  const C = facadePlan.c; // 20
  const DW = facadePlan.d; // 108

  const frontStamp = wallFrame(g, 'front', DW);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Solid Grounded Cut-Granite Memorial Plinth (`y = 0..FLOOR_Y`, solid to y = 0)
  g.box(10, 0, 10, 164, 3, 133, C_GRANITE_DARK);
  g.box(A - 3, 4, C - 3, B + 3, FLOOR_Y, DW + 5, C_GRANITE_MID);
  g.box(A, FLOOR_Y, C, B, FLOOR_Y, DW, C_GRANITE_LIGHT);
  // Central memorial paving runner & moss skirt accents
  g.box(69, FLOOR_Y, 41, 105, FLOOR_Y, DW, C_GRANITE_MID);
  g.box(74, FLOOR_Y, 44, 100, FLOOR_Y, DW, C_GRANITE_LIGHT);
  for (let z = C; z <= DW; z += 15) {
    g.box(13, 1, z, 17, 4, Math.min(z + 5, DW), C_DAMP_MOSS);
    g.box(157, 1, z, 161, 4, Math.min(z + 5, DW), C_DAMP_MOSS);
  }

  // 2. Front (+Z) Stepped Memorial Approach Stairs (`x = 64..110, z = 109..123`) & Twin Vigil Braziers
  for (let step = 0; step < 5; step += 1) {
    const syTop = FLOOR_Y - step * 2;
    const z0 = DW + 3 + step * 3;
    const z1 = z0 + 2;
    g.box(64 - step, 0, z0, 110 + step, Math.max(2, syTop), z1, step % 2 === 0 ? C_GRANITE_LIGHT : C_GRANITE_MID);
  }
  for (const bx of [56, 118]) {
    g.box(bx - 4, 3, DW + 6, bx + 4, FLOOR_Y + 5, DW + 14, C_GRANITE_DARK);
    g.box(bx - 5, FLOOR_Y + 5, DW + 5, bx + 5, FLOOR_Y + 7, DW + 15, C_GRANITE_LIGHT);
    g.box(bx - 3, FLOOR_Y + 8, DW + 7, bx + 3, FLOOR_Y + 12, DW + 13, C_BRONZE_DARK);
    g.box(bx - 4, FLOOR_Y + 12, DW + 6, bx + 4, FLOOR_Y + 14, DW + 14, C_BRONZE_GOLD);
    g.box(bx - 2, FLOOR_Y + 13, DW + 8, bx + 2, FLOOR_Y + 16, DW + 12, 0xffbd59, 'emissive_glow');
  }

  // 3. Forecourt Dry-Carved Granite Memorial Lustration Basin (`x = 23..49, z = 113..131, y = 3..13`)
  g.box(23, 3, 113, 49, 13, 131, C_GRANITE_MID);
  g.box(22, 12, 112, 50, 13, 132, C_GRANITE_LIGHT);
  // Genuine hollow dry-stone cavity (ZERO static water voxels; waterLayout v2 fills this)
  g.clearBox(27, 6, 116, 45, 13, 127);
  // Patinated bronze seepage spout pier on back rim of basin
  g.box(32, 3, 109, 40, 20, 113, C_GRANITE_DARK);
  g.box(35, 17, 113, 37, 19, 118, C_VERDIGRIS);

  // 4. Cut-Stone Dwarf Walls (`y = 10..31`) & Braced Heavy-Timber Colonnade Walls (`y = 32..64`)
  g.box(A, FLOOR_Y, C, B, 31, C + 5, C_GRANITE_MID);
  g.box(A, FLOOR_Y, DW - 5, B, 31, DW, C_GRANITE_MID);
  g.box(A, FLOOR_Y, C, A + 5, 31, DW, C_GRANITE_WARM);
  g.box(B - 5, FLOOR_Y, C, B, 31, DW, C_GRANITE_WARM);
  // Upper timber-and-plaster infill walls
  g.box(A, 32, C, B, PLATE_Y, C + 5, C_TIMBER_MID);
  g.box(A, 32, DW - 5, B, PLATE_Y, DW, C_TIMBER_MID);
  g.box(A, 32, C, A + 5, PLATE_Y, DW, C_TIMBER_MID);
  g.box(B - 5, 32, C, B, PLATE_Y, DW, C_TIMBER_MID);

  // ArchitecturalRelief stepped piers framing all 4 facades
  for (const pu of [A + 3, 54, 120, B - 3]) {
    steppedPier(frontStamp, { center: pu, base: FLOOR_Y, spring: PLATE_Y - 4, half: 2, stone: C_GRANITE_LIGHT, trim: C_TIMBER_DARK });
    steppedPier(rearStamp, { center: pu, base: FLOOR_Y, spring: PLATE_Y - 4, half: 2, stone: C_GRANITE_LIGHT, trim: C_TIMBER_DARK });
  }
  for (const pu of [C + 3, 44, 64, 84, DW - 3]) {
    steppedPier(leftStamp, { center: pu, base: FLOOR_Y, spring: PLATE_Y - 4, half: 2, stone: C_GRANITE_LIGHT, trim: C_TIMBER_DARK });
    steppedPier(rightStamp, { center: pu, base: FLOOR_Y, spring: PLATE_Y - 4, half: 2, stone: C_GRANITE_LIGHT, trim: C_TIMBER_DARK });
  }

  // Horizontal timber stringcourse & wall-plate cornice
  g.box(A - 2, 31, C - 2, B + 2, 33, DW + 2, C_TIMBER_DARK);
  g.clearBox(A + 6, 31, C + 6, B - 6, 33, DW - 6);

  // Carved timber eave dentil corbels & lower dwarf-wall stone rustication blocks
  for (let dx = A + 6; dx <= B - 8; dx += 6) {
    g.box(dx, PLATE_Y - 3, DW + 1, dx + 2, PLATE_Y - 1, DW + 2, C_TIMBER_DARK);
    g.box(dx, PLATE_Y - 3, C - 2, dx + 2, PLATE_Y - 1, C - 1, C_TIMBER_DARK);
    g.box(dx, FLOOR_Y + 2, C - 1, dx + 3, FLOOR_Y + 5, C - 1, C_GRANITE_LIGHT);
    if (dx < 66 || dx > 106) {
      g.box(dx, FLOOR_Y + 2, DW + 1, dx + 3, FLOOR_Y + 5, DW + 1, C_GRANITE_LIGHT);
    }
  }
  for (let dz = C + 6; dz <= DW - 8; dz += 6) {
    g.box(A - 2, PLATE_Y - 3, dz, A - 1, PLATE_Y - 1, dz + 2, C_TIMBER_DARK);
    g.box(B + 1, PLATE_Y - 3, dz, B + 2, PLATE_Y - 1, dz + 2, C_TIMBER_DARK);
    g.box(A - 1, FLOOR_Y + 2, dz, A - 1, FLOOR_Y + 5, dz + 3, C_GRANITE_LIGHT);
    g.box(B + 1, FLOOR_Y + 2, dz, B + 1, FLOOR_Y + 5, dz + 3, C_GRANITE_LIGHT);
  }
  // Exposed interior ceiling timber tie-beams & wall wainscot braces
  for (const tx of [38, 56, 74, 100, 118, 136]) {
    g.box(tx, PLATE_Y - 3, C + 6, tx + 2, PLATE_Y - 1, DW - 6, C_TIMBER_DARK);
    g.box(tx, FLOOR_Y + 1, C + 6, tx + 2, 31, C + 7, C_TIMBER_WARM);
    if (tx < 68 || tx > 106) {
      g.box(tx, FLOOR_Y + 1, DW - 7, tx + 2, 31, DW - 6, C_TIMBER_WARM);
    }
  }

  // 5. Front (+Z) Monumental Arched Memorial Portal (`x = 70..103, y = 11..50`)
  g.clearBox(70, FLOOR_Y + 1, DW - 7, 103, 36, DW + 4);
  for (let y = 37; y <= 53; y += 1) {
    const dy = y - 36;
    const hw = Math.round(17 * Math.sqrt(Math.max(0, 1 - (dy / 17) * (dy / 17))));
    if (hw > 0) {
      g.clearBox(CX - hw, y, DW - 7, CX + hw - 1, y, DW + 4);
    }
  }
  archRing(frontStamp, {
    center: CX,
    spring: 36,
    radius: 17,
    thickness: 4,
    depth: 6,
    stone: C_GRANITE_LIGHT,
    joint: C_GRANITE_DARK,
    key: C_BRONZE_GOLD,
  });

  // 6. 6 Wood-Mullioned Real-Glass Windows (`glassPanes`) + Relief Arch Hoods
  const glassRecords = [];
  // Front flank twin windows (`x = 31..46` & `x = 128..143`)
  for (const [wid, x0, x1] of [['win_front_west', 31, 46], ['win_front_east', 128, 143]]) {
    g.clearBox(x0, 35, DW - 6, x1, 50, DW + 2);
    g.box(x0 - 1, 32, DW - 5, x1 + 1, 34, DW + 2, C_GRANITE_LIGHT);
    g.box(x0 - 1, 51, DW - 5, x1 + 1, 52, DW + 2, C_TIMBER_DARK);
    g.box(Math.floor((x0 + x1) / 2), 35, DW - 4, Math.floor((x0 + x1) / 2), 50, DW - 3, C_IRON);
    archRing(frontStamp, { center: Math.floor((x0 + x1) / 2), spring: 50, radius: 8, thickness: 2, depth: 2, stone: C_GRANITE_LIGHT, joint: C_GRANITE_DARK, key: C_BRONZE_GOLD });
    glassRecords.push({ id: wid, axis: 'z', x: (x0 + x1 + 1) * 0.5, y: 43, z: DW - 3, w: 16 * VS, h: 16 * VS });
  }
  // West & East side windows (`z = 54..74`)
  for (const [wid, sx, gx, st] of [['win_west_side', A, A + 3, leftStamp], ['win_east_side', B - 5, B - 3, rightStamp]]) {
    g.clearBox(sx - 1, 35, 54, sx + 6, 50, 74);
    g.box(sx, 32, 53, sx + 5, 34, 75, C_GRANITE_LIGHT);
    g.box(sx, 51, 53, sx + 5, 52, 75, C_TIMBER_DARK);
    g.box(sx + 2, 35, 64, sx + 3, 50, 64, C_IRON);
    archRing(st, { center: 64, spring: 50, radius: 10, thickness: 2, depth: 2, stone: C_GRANITE_LIGHT, joint: C_GRANITE_DARK, key: C_BRONZE_GOLD });
    glassRecords.push({ id: wid, axis: 'x', x: gx, y: 43, z: 64.5, w: 21 * VS, h: 16 * VS });
  }
  // Rear flank twin windows (`x = 44..59` & `x = 115..130`)
  for (const [wid, x0, x1] of [['win_rear_west', 44, 59], ['win_rear_east', 115, 130]]) {
    g.clearBox(x0, 35, C - 2, x1, 50, C + 6);
    g.box(x0 - 1, 32, C - 2, x1 + 1, 34, C + 5, C_GRANITE_LIGHT);
    g.box(x0 - 1, 51, C - 2, x1 + 1, 52, C + 5, C_TIMBER_DARK);
    g.box(Math.floor((x0 + x1) / 2), 35, C + 3, Math.floor((x0 + x1) / 2), 50, C + 4, C_IRON);
    archRing(rearStamp, { center: Math.floor((x0 + x1) / 2), spring: 50, radius: 8, thickness: 2, depth: 2, stone: C_GRANITE_LIGHT, joint: C_GRANITE_DARK, key: C_BRONZE_GOLD });
    glassRecords.push({ id: wid, axis: 'z', x: (x0 + x1 + 1) * 0.5, y: 43, z: C + 3, w: 16 * VS, h: 16 * VS });
  }

  // 7. Walkable Interior: Central Expedition Memorial Stele, NW Vigil Stove, Kerosene Crates & Map Table
  // Central First-Expedition Memorial Stele (`x = 77..97, z = 29..40, y = 11..56`)
  g.box(74, FLOOR_Y + 1, 28, 100, FLOOR_Y + 5, 42, C_GRANITE_DARK);
  g.box(78, FLOOR_Y + 6, 31, 96, 51, 38, C_STELE_SLATE);
  g.box(81, 52, 32, 93, 56, 37, C_BRONZE_DARK);
  g.box(84, 57, 33, 90, 60, 36, C_BRONZE_GOLD);
  // Glowing carved rune inscription tablet embedded in stele front face
  g.box(84, 26, 37, 89, 41, 38, 0x5be3d8, 'emissive_rune');
  // Bronze relief side trim strips
  g.box(78, 20, 38, 80, 49, 40, C_BRONZE_GOLD);
  g.box(94, 20, 38, 96, 49, 40, C_BRONZE_GOLD);
  // Inscribed stone offering table in front of stele (`z = 45..52`)
  g.box(79, FLOOR_Y + 1, 45, 95, FLOOR_Y + 8, 51, C_GRANITE_MID);
  g.box(78, FLOOR_Y + 9, 44, 96, FLOOR_Y + 10, 52, C_GRANITE_LIGHT);

  // NW Hollow-Flue Vigil Stove & Chimney Stack (`x = 28..46, z = 28..44`)
  g.box(28, FLOOR_Y + 1, 28, 46, FLOOR_Y + 14, 44, C_GRANITE_DARK);
  g.clearBox(32, FLOOR_Y + 4, 33, 42, FLOOR_Y + 12, 44);
  g.box(35, FLOOR_Y + 4, 35, 39, FLOOR_Y + 7, 39, 0xe86c2a, 'emissive_glow');
  g.box(32, FLOOR_Y + 15, 29, 42, 108, 40, C_GRANITE_MID);
  g.box(31, 105, 28, 43, 108, 41, C_VERDIGRIS);

  // NE Brass-Bound Sealed Reserve Kerosene Crates (`x = 120..146, z = 28..49`)
  for (const [cx0, cz0, ch] of [[122, 29, 12], [134, 29, 14], [125, 41, 10]]) {
    g.box(cx0, FLOOR_Y + 1, cz0, cx0 + 9, FLOOR_Y + ch, cz0 + 8, C_TIMBER_WARM);
    g.box(cx0, FLOOR_Y + 4, cz0, cx0 + 9, FLOOR_Y + 5, cz0 + 8, C_BRONZE_GOLD);
    g.box(cx0, FLOOR_Y + ch - 3, cz0, cx0 + 9, FLOOR_Y + ch - 1, cz0 + 8, C_IRON);
  }

  // East Expedition Survey Map Table (`x = 120..143, z = 69..84`)
  g.box(120, FLOOR_Y + 1, 69, 143, FLOOR_Y + 9, 84, C_TIMBER_DARK);
  g.box(119, FLOOR_Y + 10, 68, 144, FLOOR_Y + 12, 85, C_TIMBER_WARM);
  g.box(124, FLOOR_Y + 13, 72, 138, FLOOR_Y + 13, 82, C_PARCHMENT);

  // 8. Pitched Wood-Shingle Gable Roof (`y = PLATE_Y..102`), Porch Gantry & Anchored Camp Lanterns
  g.box(A, PLATE_Y, C, B, PLATE_Y + 2, DW, C_TIMBER_DARK);
  for (let bx = A + 5; bx <= B - 5; bx += 18) {
    g.box(bx, PLATE_Y - 3, C - 5, bx + 3, PLATE_Y + 2, DW + 6, C_TIMBER_WARM);
  }
  for (let tier = 0; tier < 19; tier += 1) {
    const ry = PLATE_Y + 2 + tier * 2;
    const insetZ = Math.min(44, tier * 2 + Math.floor(tier * 0.42));
    const insetX = Math.min(15, Math.floor(tier * 0.8));
    const x0 = A - 5 + insetX;
    const x1 = B + 5 - insetX;
    const z0 = C - 5 + insetZ;
    const z1 = DW + 6 - insetZ;
    if (x0 <= x1 && z0 <= z1) {
      const shMat = tier % 3 === 0 ? C_SHINGLE_MID : (tier % 3 === 1 ? C_SHINGLE_DARK : C_SHINGLE_WARM);
      g.box(x0, ry, z0, x1, ry + 1, z1, shMat);
      if (tier < 18) {
        for (let bx = x0 + 3; bx <= x1 - 3; bx += 7) {
          g.box(bx, ry + 1, z0, bx + 1, ry + 2, z0 + 2, C_SHINGLE_DARK);
          g.box(bx, ry + 1, z1 - 2, bx + 1, ry + 2, z1, C_SHINGLE_DARK);
        }
      }
    }
  }
  // Ridge beam, verdigris cap & bronze crest finials (`y = 100..107`)
  g.box(31, 100, 61, 143, 102, 67, C_VERDIGRIS);
  g.box(28, 102, 61, 33, 107, 67, C_BRONZE_GOLD);
  g.box(141, 102, 61, 146, 107, 67, C_BRONZE_GOLD);

  // Front porch bell-mount gable beam (`x = 83..91, y = 60..67, z = DW..DW+8`)
  g.box(83, 61, DW - 3, 91, 67, DW + 8, C_TIMBER_DARK);
  g.box(84, 60, DW + 4, 90, 61, DW + 6, C_BRONZE_GOLD);

  // Front-east expedition sign iron bracket (`x = B..B+8, y = 41..45, z = DW..DW+3`)
  g.box(B - 1, 42, DW, B + 8, 45, DW + 3, C_IRON);
  g.box(B, 36, DW, B + 3, 42, DW + 3, C_IRON);

  // 4 Physically Anchored Hanging Camp Copper Lanterns
  const campLanterns = [
    [28, DW + 4],
    [146, DW + 4],
    [28, C - 4],
    [146, C - 4],
  ];
  for (const [lx, lz] of campLanterns) {
    g.box(lx, 55, lz, lx + 1, PLATE_Y + 2, lz + 1, C_IRON);
    g.box(lx - 1, 55, lz - 1, lx + 2, 56, lz + 2, C_BRONZE_GOLD);
    g.box(lx, 51, lz, lx + 1, 54, lz + 1, 0xffd578, 'emissive_glow');
    g.box(lx - 1, 50, lz - 1, lx + 2, 50, lz + 2, C_BRONZE_DARK);
  }

  // Banner mounting bronze crossbars physically anchored to front & side walls
  for (const bx of [51, 123]) {
    g.box(bx - 5, 59, DW, bx + 5, 60, DW + 4, C_BRONZE_GOLD);
  }
  g.box(A - 4, 56, 77, A, 58, 92, C_TIMBER_WARM);
  g.box(B, 56, 77, B + 4, 58, 92, C_TIMBER_WARM);

  // Required inspection hook before meshing
  ctx?.inspectGrid?.(g, 'root');

  // Measure actual occupied bounds for exact overlay & kinetic alignment
  const occ = measureOccupied(g);
  const wx = (vx) => r4((vx - occ.cx) * VS);
  const wy = (vy) => r4((vy - occ.minY) * VS);
  const wz = (vz) => r4((vz - occ.cz) * VS);

  // 6 real glass panes (2-tuple positive size)
  const glassPanes = glassRecords.map((rec) => ({
    id: rec.id,
    position: [wx(rec.x), wy(rec.y), wz(rec.z)],
    size: [r3(rec.w), r3(rec.h)],
    rotation: rec.axis === 'x' ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
    tint: 0xffd992,
    opacity: 0.44,
  }));

  // 4 expedition banners & canvas windbreak curtains
  const clothParts = [
    {
      id: 'expedition_banner_front_west',
      position: [wx(51), wy(47), wz(DW + 3.5)],
      size: [r3(9 * VS), r3(24 * VS)],
      rotation: [0, 0, 0],
      tint: 0x3b6e68,
      pin: 'top',
      amplitude: 0.045,
      phase: 0.3,
    },
    {
      id: 'expedition_banner_front_east',
      position: [wx(123), wy(47), wz(DW + 3.5)],
      size: [r3(9 * VS), r3(24 * VS)],
      rotation: [0, 0, 0],
      tint: 0xc28a38,
      pin: 'top',
      amplitude: 0.045,
      phase: 1.8,
    },
    {
      id: 'camp_windbreak_west',
      position: [wx(A - 3.3), wy(46), wz(84)],
      size: [r3(14 * VS), r3(20 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xa89b7e,
      pin: 'top',
      amplitude: 0.035,
      phase: 0.9,
    },
    {
      id: 'camp_windbreak_east',
      position: [wx(B + 3.3), wy(46), wz(84)],
      size: [r3(14 * VS), r3(20 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xa89b7e,
      pin: 'top',
      amplitude: 0.035,
      phase: 2.2,
    },
  ];

  // Strict v2 waterLayout for forecourt dry-carved memorial lustration basin
  

  // Resolved kineticParts aligned to occupied bounds
  const resolvedKineticParts = [
    {
      ...kineticParts[0],
      pivot: [wx(CX), wy(46), wz(DW + 5)],
    },
    {
      ...kineticParts[1],
      pivot: [wx(CX), wy(102), wz(64)],
    },
    {
      ...kineticParts[2],
      pivot: [wx(B + 4.5), wy(28), wz(DW + 1.5)],
    },
  ];

  const handle = finish(
    id,
    g,
    { ...ctx, lodLevel },
    {
      roughness: 0.84,
      metalness: 0.18,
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
  // 1. Porch bronze expedition watch bell (`10x15x10`)
  const bellGrid = new VoxelCraftGrid(10, 15, 10, { voxelSizeMeters: VS });
  bellGrid.box(4, 10, 4, 5, 14, 5, C_IRON);
  bellGrid.box(2, 6, 2, 7, 9, 7, C_BRONZE_DARK);
  bellGrid.box(1, 2, 1, 8, 5, 8, C_BRONZE_GOLD);
  bellGrid.box(4, 0, 4, 5, 2, 5, C_IRON);

  const bellNode = buildKineticSubNode(
    BELL_NODE,
    bellGrid,
    [wx(CX), wy(46), wz(DW + 5)],
    lodLevel
  );

  // 2. Ridge compass-rose survey wind vane (`15x13x5`)
  const vaneGrid = new VoxelCraftGrid(15, 13, 5, { voxelSizeMeters: VS });
  vaneGrid.box(6, 0, 2, 8, 10, 3, C_IRON);
  vaneGrid.box(1, 8, 2, 13, 9, 3, C_BRONZE_GOLD);
  vaneGrid.box(10, 6, 2, 14, 10, 3, C_VERDIGRIS);
  vaneGrid.box(0, 8, 2, 3, 9, 3, C_BRONZE_DARK);

  const vaneNode = buildKineticSubNode(
    VANE_NODE,
    vaneGrid,
    [wx(CX), wy(102), wz(64)],
    lodLevel
  );

  // 3. Hanging iron-chained expedition emblem plaque sign (`10x15x5`)
  const signGrid = new VoxelCraftGrid(10, 15, 5, { voxelSizeMeters: VS });
  signGrid.box(1, 10, 2, 2, 14, 3, C_IRON);
  signGrid.box(7, 10, 2, 8, 14, 3, C_IRON);
  signGrid.box(0, 1, 1, 9, 10, 3, C_TIMBER_DARK);
  signGrid.box(1, 2, 0, 8, 9, 4, C_TIMBER_WARM);
  signGrid.box(4, 4, 0, 5, 8, 4, C_VERDIGRIS);

  const signNode = buildKineticSubNode(
    SIGN_NODE,
    signGrid,
    [wx(B + 4.5), wy(28), wz(DW + 1.5)],
    lodLevel
  );

  handle.object3D.children = [
    ...(handle.object3D.children || []),
    bellNode,
    vaneNode,
    signNode,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.75,6.875,7.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.9,"hz":3.1,"floorY":0,"ceiling":5.8438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
