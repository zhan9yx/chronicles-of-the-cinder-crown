/**
 * @file src/content/packs/labyrinth_structures/p4s2_aquifer_crystal_survey_shelter.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c1_labyrinth_structures_enclaves`:
 * `c1_lab_aquifer_crystal_survey_shelter` (冰晶蓄水层探险暖炉石舍 / Frozen Crystal Aquifer Expedition Stove-Hearth Shelter).
 *
 * Subterranean Dwarven crystal-aquifer expedition shelter architecture:
 * - Solid grounded damp-proof cut-granite plinth and battered corner buttresses from y = 0
 *   (`groundOffsetY = 0`) with stone approach stairs facing +Z.
 * - Forecourt dry-carved granite aquifer spring-sounding pool fed by a copper hydro-sampling
 *   siphon pipe driven by strict v2 `waterLayout` (1 pool + 1 pour flow, zero static water voxels).
 * - Double-walled ashlar granite lodge (`aquifer_survey_hall`) with riveted iron tie beams,
 *   arched south entrance, twin-flue copper warmth stove (`emissive_glow` 3x3x3 firebox +
 *   stewing cauldron), hydro-mapping drafting table with glowing crystal specimen (`emissive_rune`),
 *   specimen storage locker, and 6 thick iron-framed windows (`glassPanes`).
 * - Dwarven stepped slate-and-copper roof crowned by a central crystal prism survey beacon
 *   (`emissive_rune` 4x4x4), flanked by side buttress prism clusters (`emissive_rune` 3x5x3),
 *   four physically anchored cavern miner lanterns (`emissive_glow` 3x4x3), 4 teal-slate survey
 *   banners (`clothParts`), and 3 separable kinetic sub-meshes (`localMinY === 0`, zero double-offset):
 *   rotating crystal survey vane, oscillating depth-sounding plumb reel, and swaying iron crest sign.
 */

import { archRing, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_lab_aquifer_crystal_survey_shelter';

const VS = 0.08; // 12.5 voxels/m
const W = 136; // 10.88m
const H = 96;  // 7.68m
const D = 104; // 8.32m

const CX = 68;
const CZ = 52;
const FLOOR_Y = 6;
const PLATE_Y = 48;

const VANE_NODE = 'aquifer_prism_survey_vane';
const PLUMB_NODE = 'aquifer_sounding_plumb_bob';
const SIGN_NODE = 'aquifer_expedition_flag_sign';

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
  a: 16,
  b: 120,
  c: 16,
  d: 76,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'aquifer_survey_hall',
      name: '冰晶蓄水层水文测绘与暖炉主厅',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 20, x1: 116, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 20, z1: 72 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_granite_entry_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 50, x1: 86, y0: 0, y1: FLOOR_Y, z0: 76, z1: 88 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_survey_lodge_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(24 * VS),
      clearHeightMeters: r3(30 * VS),
      boundsVoxels: Object.freeze({ x0: 56, x1: 79, y0: FLOOR_Y + 1, y1: 37, z0: 72, z1: 78 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_aquifer_sounding_pool',
      kind: 'aquifer_spring_pool',
      bedYMeters: r4(7 * VS),
      rimYMeters: r4(13 * VS),
      surfaceYMeters: r4(11.8 * VS),
      boundsVoxels: Object.freeze({ x0: 17, y0: 7, z0: 85, x1: 39, y1: 13, z1: 91 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_sounding_reel_control',
    role: 'control',
    label: '摇动深水测绘铅锤绞盘',
    approachLocal: Object.freeze({ position: staticPos(28, 2, 96) }),
    contactLocal: Object.freeze({ position: staticPos(28, 22, 88) }),
    exitLocal: Object.freeze({ position: staticPos(28, 2, 99) }),
  }),
  Object.freeze({
    id: 'sock_survey_specimen_chest',
    role: 'storage',
    label: '开启冰晶标本与勘探装备柜',
    approachLocal: Object.freeze({ position: staticPos(36, FLOOR_Y, 34) }),
    contactLocal: Object.freeze({ position: staticPos(36, FLOOR_Y + 12, 24) }),
    exitLocal: Object.freeze({ position: staticPos(36, FLOOR_Y, 40) }),
  }),
  Object.freeze({
    id: 'sock_hydro_survey_journal',
    role: 'text',
    label: '翻阅第五层冰晶暗湖水文测绘日志',
    approachLocal: Object.freeze({ position: staticPos(68, FLOOR_Y, 52) }),
    contactLocal: Object.freeze({ position: staticPos(68, FLOOR_Y + 11, 44) }),
    exitLocal: Object.freeze({ position: staticPos(68, FLOOR_Y, 58) }),
  }),
  Object.freeze({
    id: 'sock_aquifer_spring_pool',
    role: 'water',
    label: '采集涌泉探测池水样',
    approachLocal: Object.freeze({ position: staticPos(28, 2, 97) }),
    contactLocal: Object.freeze({ position: staticPos(28, 11, 91) }),
    exitLocal: Object.freeze({ position: staticPos(28, 2, 99) }),
  }),
  Object.freeze({
    id: 'sock_miner_lantern_switch',
    role: 'light',
    label: '拨亮洞窟探险提灯与紫铜暖炉',
    approachLocal: Object.freeze({ position: staticPos(104, FLOOR_Y, 42) }),
    contactLocal: Object.freeze({ position: staticPos(104, FLOOR_Y + 12, 34) }),
    exitLocal: Object.freeze({ position: staticPos(104, FLOOR_Y, 48) }),
  }),
  Object.freeze({
    id: 'sock_prism_beacon_clue',
    role: 'clue',
    label: '检视侧壁棱晶测绘信标刻度',
    approachLocal: Object.freeze({ position: staticPos(12, 2, 82) }),
    contactLocal: Object.freeze({ position: staticPos(13, 28, 75) }),
    exitLocal: Object.freeze({ position: staticPos(12, 2, 88) }),
  }),
  Object.freeze({
    id: 'sock_expedition_sign_control',
    role: 'control',
    label: '拨动铜砧勘探队铁徽牌',
    approachLocal: Object.freeze({ position: staticPos(126, 2, 84) }),
    contactLocal: Object.freeze({ position: staticPos(126, 28, 77) }),
    exitLocal: Object.freeze({ position: staticPos(126, 2, 88) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'labyrinth_aquifer_shelter',
  variantId: 'p4s2_aquifer_crystal_survey_shelter',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '屋顶棱晶水文风标仪',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.75,
    phase: 0.0,
    pivot: staticVec3(68, 86, 46),
  }),
  Object.freeze({
    id: PLUMB_NODE,
    node: PLUMB_NODE,
    label: '探测池青铜测深铅锤',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.14,
    speed: 1.2,
    phase: 0.4,
    pivot: staticVec3(28, 17, 88),
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '铜砧勘探队铁徽牌',
    mode: 'wind',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.15,
    speed: 1.5,
    phase: 0.9,
    pivot: staticVec3(126.5, 28, 77),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_sounding_reel_control',
      kind: 'control',
      socket: 'sock_sounding_reel_control',
      node: PLUMB_NODE,
      at: staticVec3(28, 17, 88),
    }),
    Object.freeze({
      id: 'port_survey_specimen_chest',
      kind: 'storage',
      socket: 'sock_survey_specimen_chest',
      at: staticVec3(36, FLOOR_Y + 12, 24),
      slots: 24,
      accepts: Object.freeze(['ice_crystals', 'survey_charts', 'mining_lanterns', 'rations']),
    }),
    Object.freeze({
      id: 'port_hydro_survey_journal',
      kind: 'text',
      socket: 'sock_hydro_survey_journal',
      at: staticVec3(68, FLOOR_Y + 11, 44),
    }),
    Object.freeze({
      id: 'port_aquifer_spring_pool',
      kind: 'water',
      socket: 'sock_aquifer_spring_pool',
      at: staticVec3(28, 11, 88),
    }),
    Object.freeze({
      id: 'port_miner_lantern_switch',
      kind: 'light',
      socket: 'sock_miner_lantern_switch',
      at: staticVec3(104, FLOOR_Y + 12, 34),
    }),
    Object.freeze({
      id: 'port_prism_beacon_clue',
      kind: 'clue',
      socket: 'sock_prism_beacon_clue',
      at: staticVec3(13, 28, 75),
    }),
    Object.freeze({
      id: 'port_expedition_sign_control',
      kind: 'control',
      socket: 'sock_expedition_sign_control',
      node: SIGN_NODE,
      at: staticVec3(126.5, 28, 77),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '冰晶蓄水层探险暖炉石舍',
  nameEn: 'Frozen Crystal Aquifer Expedition Stove-Hearth Shelter',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  familyId: 'labyrinth_aquifer_shelter',
  variantId: 'p4s2_aquifer_crystal_survey_shelter',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(24 * VS),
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
    roughness: 0.72,
    metalness: 0.34,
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

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // VoxelV3SurfaceCraft procedural Subterranean Crystal-Aquifer Dwarven palette (16 distinct surfaces)
  const cavernSlate = paint('ashlar', 0x3f4a56);
  const graniteBase = paint('ashlar', 0x4f5d6b);
  const graniteWall = paint('ashlar', 0x738494);
  const graniteTrim = paint('ashlar', 0x97a8b8);
  const dampMoss = paint('plaster', 0x46706e);
  const parchmentCream = paint('plaster', 0xdcd4c0);
  const oakTimber = paint('timber', 0x6b4b32);
  const oakBeam = paint('timber', 0x8a6444);
  const roofSlate = paint('tile', 0x354658);
  const roofRib = paint('tile', 0x4d6278);
  const copperAnvil = paint('metal', 0xb87644);
  const rivetedIron = paint('metal', 0x323b44);
  const brassGauge = paint('metal', 0xc99c46);
  const iceCrystal = paint('glaze', 0x68c4e0);
  const bannerTeal = paint('silk', 0x4b92a8);
  const bunkNavy = paint('silk', 0x475a70);

  // 1. Grounded Damp-Proof Granite Plinth & Stepped Forecourt (`y = 0..6`, solid to y = 0)
  g.box(4, 0, 4, W - 5, 1, D - 5, cavernSlate);
  g.box(10, 2, 12, W - 11, 3, 80, dampMoss);
  g.box(12, 4, 14, W - 13, FLOOR_Y, 78, graniteBase);
  g.box(12, FLOOR_Y, 14, W - 13, FLOOR_Y, 15, graniteTrim);
  g.box(12, FLOOR_Y, 77, W - 13, FLOOR_Y, 78, graniteTrim);
  g.box(12, FLOOR_Y, 14, 13, FLOOR_Y, 78, graniteTrim);
  g.box(W - 14, FLOOR_Y, 14, W - 13, FLOOR_Y, 78, graniteTrim);

  // Stepped Granite Front Approach Stairs (`x = 50..86, z = 78..88`)
  for (let s = 0; s < 3; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(50 - s * 2, 2, 79 + s * 3, 86 + s * 2, sy, 81 + s * 3, s === 0 ? graniteTrim : graniteWall);
  }

  // 2. Forecourt Dry-Carved Granite Aquifer Spring-Sounding Pool (`x = 14..42, z = 82..94, y = 2..13`)
  g.box(14, 2, 82, 42, 13, 94, graniteBase);
  g.box(13, 12, 81, 43, 13, 95, graniteTrim);
  // Genuine hollow dry-stone cavity (zero static water voxels; waterLayout v2 fills this)
  g.clearBox(17, 7, 85, 39, 13, 91);
  // Copper hydro-sampling siphon pier & overhanging iron sounding gantry frame (`x = 26..30, y = 2..28`)
  g.box(25, 2, 79, 31, 18, 82, graniteBase);
  g.box(27, 14, 82, 29, 16, 86, copperAnvil);
  g.box(27, 18, 80, 29, 28, 82, rivetedIron);
  g.box(27, 26, 82, 29, 28, 89, rivetedIron);

  // 3. Double-Walled Cut-Granite Expedition Lodge (`x = 16..120, z = 16..76, y = 7..48`)
  // North Rear Wall (`z = 16..19`)
  g.box(16, FLOOR_Y + 1, 16, 120, 18, 19, graniteBase);
  g.box(16, 19, 16, 120, PLATE_Y - 2, 19, graniteWall);
  // West Wall (`x = 16..19`)
  g.box(16, FLOOR_Y + 1, 16, 19, 18, 76, graniteBase);
  g.box(16, 19, 16, 19, PLATE_Y - 2, 76, graniteWall);
  // East Wall (`x = 117..120`)
  g.box(117, FLOOR_Y + 1, 16, 120, 18, 76, graniteBase);
  g.box(117, 19, 16, 120, PLATE_Y - 2, 76, graniteWall);
  // South Front Wall (`z = 73..76`)
  g.box(16, FLOOR_Y + 1, 73, 120, 18, 76, graniteBase);
  g.box(16, 19, 73, 120, PLATE_Y - 2, 76, graniteWall);

  // Riveted Iron Tie Columns, Battered Corner Buttresses & Glowing Ice-Crystal Beacons (`emissive_rune`)
  for (const px of [16, 52, 81, 117]) {
    g.box(px, FLOOR_Y + 1, 73, px + 3, PLATE_Y, 76, rivetedIron);
    g.box(px, FLOOR_Y + 1, 16, px + 3, PLATE_Y, 19, rivetedIron);
  }
  g.box(16, PLATE_Y - 2, 16, 120, PLATE_Y, 19, rivetedIron);
  g.box(16, PLATE_Y - 2, 73, 120, PLATE_Y, 76, rivetedIron);
  g.box(16, PLATE_Y - 2, 16, 19, PLATE_Y, 76, rivetedIron);
  g.box(117, PLATE_Y - 2, 16, 120, PLATE_Y, 76, rivetedIron);

  // Flanking Stepped Buttress Piers with Embedded Ice-Crystal Prism Survey Beacons (`emissive_rune` 3x5x3)
  for (const bx of [11, 121]) {
    g.box(bx, 2, 71, bx + 4, 24, 77, graniteBase);
    g.box(bx, 24, 71, bx + 4, 25, 77, copperAnvil);
    g.box(bx + 1, 26, 73, bx + 3, 30, 75, 0x52e0ff, 'emissive_rune');
    g.box(bx + 1, 31, 73, bx + 3, 32, 75, iceCrystal);
  }

  // Carve Dwarven Arched Front Portal (`x = 56..79, y = 7..36`) + projecting stone archRing
  g.clearBox(56, FLOOR_Y + 1, 72, 79, 36, 77);
  const frontStamp = wallFrame(g, 'front', 76);
  archRing(frontStamp, {
    center: 68,
    spring: 25,
    radius: 12,
    thickness: 2,
    depth: 2,
    stone: graniteTrim,
    joint: rivetedIron,
    key: copperAnvil,
  });

  // 4. Six Thick Iron-Framed Warm-Frosted Expedition Windows (`glassPanes`)
  const glassRecords = [];
  // South front windows (`x = 26..40`, `x = 94..108`)
  for (const [wx0, wx1] of [[26, 40], [94, 108]]) {
    g.clearBox(wx0, 21, 72, wx1, 35, 77);
    g.box(wx0 - 1, 19, 73, wx1 + 1, 20, 77, graniteTrim);
    g.box(wx0 - 1, 36, 73, wx1 + 1, 37, 77, rivetedIron);
    g.box(Math.floor((wx0 + wx1) / 2), 21, 74, Math.floor((wx0 + wx1) / 2), 35, 75, copperAnvil);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 28.5, z: 75, w: (wx1 - wx0 + 1) * VS, h: 15 * VS });
  }
  // West & East side windows (`z = 36..52`)
  for (const [sx, gx] of [[16, 17.5], [117, 118.5]]) {
    g.clearBox(sx - 1, 21, 36, sx + 4, 35, 52);
    g.box(sx, 19, 35, sx + 3, 20, 53, graniteTrim);
    g.box(sx, 36, 35, sx + 3, 37, 53, rivetedIron);
    g.box(sx + 1, 21, 44, sx + 2, 35, 44, copperAnvil);
    glassRecords.push({ axis: 'x', x: gx, y: 28.5, z: 44.5, w: 17 * VS, h: 15 * VS });
  }
  // North rear windows (`x = 30..44`, `x = 76..90`)
  for (const [wx0, wx1] of [[30, 44], [76, 90]]) {
    g.clearBox(wx0, 21, 15, wx1, 35, 20);
    g.box(wx0 - 1, 19, 15, wx1 + 1, 20, 19, graniteTrim);
    g.box(wx0 - 1, 36, 15, wx1 + 1, 37, 19, rivetedIron);
    g.box(Math.floor((wx0 + wx1) / 2), 21, 17, Math.floor((wx0 + wx1) / 2), 35, 18, copperAnvil);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 28.5, z: 17.5, w: (wx1 - wx0 + 1) * VS, h: 15 * VS });
  }

  // 5. Interior Furnishings: Twin-Flue Copper Warmth Stove, Hydro-Drafting Table, Specimen Locker & Bunk
  // NE Twin-Flue Copper Warmth Stove & Stewing Pot (`x = 96..112, z = 22..36`)
  g.box(96, FLOOR_Y + 1, 22, 112, FLOOR_Y + 14, 36, copperAnvil);
  g.box(95, FLOOR_Y + 1, 21, 113, FLOOR_Y + 3, 37, rivetedIron);
  g.clearBox(100, FLOOR_Y + 3, 31, 108, FLOOR_Y + 10, 36);
  // Glowing stove firebox embers (`emissive_glow` 3x3x3 resting on iron hearth plate)
  g.box(103, FLOOR_Y + 3, 31, 105, FLOOR_Y + 5, 33, 0xe87435, 'emissive_glow');
  // Stewing copper cauldron atop warmth stove
  g.box(101, FLOOR_Y + 15, 27, 107, FLOOR_Y + 19, 33, brassGauge);
  // Twin riveted copper-iron stove flues rising cleanly through the roof (`y = 21..82`)
  g.box(98, FLOOR_Y + 15, 24, 101, 82, 27, rivetedIron);
  g.box(107, FLOOR_Y + 15, 24, 110, 82, 27, rivetedIron);
  g.box(97, 81, 23, 102, 83, 28, copperAnvil);
  g.box(106, 81, 23, 111, 83, 28, copperAnvil);

  // Central Hydro-Mapping Drafting Table with Survey Journal & Glowing Crystal Specimen (`emissive_rune`)
  g.box(58, FLOOR_Y + 1, 38, 78, FLOOR_Y + 9, 48, oakTimber);
  g.box(57, FLOOR_Y + 10, 37, 79, FLOOR_Y + 11, 49, oakBeam);
  g.box(61, FLOOR_Y + 12, 41, 67, FLOOR_Y + 12, 46, parchmentCream);
  g.box(71, FLOOR_Y + 12, 40, 75, FLOOR_Y + 13, 44, brassGauge);
  g.box(72, FLOOR_Y + 14, 41, 74, FLOOR_Y + 16, 43, 0x52e0ff, 'emissive_rune');

  // NW Specimen & Expedition Gear Locker (`x = 24..48, z = 20..26`) + SW Expedition Bunk (`x = 22..44, z = 54..66`)
  g.box(24, FLOOR_Y + 1, 20, 48, FLOOR_Y + 24, 26, oakTimber);
  for (let sx = 26; sx <= 42; sx += 8) {
    g.clearBox(sx, FLOOR_Y + 6, 22, sx + 5, FLOOR_Y + 15, 26);
    g.box(sx + 1, FLOOR_Y + 6, 23, sx + 4, FLOOR_Y + 10, 25, iceCrystal);
  }
  g.box(22, FLOOR_Y + 1, 54, 44, FLOOR_Y + 7, 66, oakTimber);
  g.box(23, FLOOR_Y + 8, 55, 43, FLOOR_Y + 10, 65, bunkNavy);
  g.box(24, FLOOR_Y + 10, 56, 29, FLOOR_Y + 12, 64, parchmentCream);

  // 6. Dwarven Stepped Slate-and-Copper Roof & Central Crystal Prism Beacon Tower (`y = 48..86`)
  g.box(16, PLATE_Y, 16, 120, PLATE_Y + 1, 76, rivetedIron);
  for (let bx = 18; bx <= 118; bx += 12) {
    g.box(bx, PLATE_Y - 2, 10, bx + 2, PLATE_Y + 1, 82, oakBeam);
  }
  for (let t = 0; t < 14; t += 1) {
    const ry = PLATE_Y + 2 + t * 2;
    const insetZ = Math.min(28, t * 2);
    const insetX = Math.min(16, Math.floor(t * 1.2));
    const x0 = 10 + insetX;
    const x1 = 126 - insetX;
    const z0 = 10 + insetZ;
    const z1 = 82 - insetZ;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry, z0, x1, ry + 1, z1, t % 2 === 0 ? roofSlate : roofRib);
    }
  }
  // Copper-clad dwarven ridge spine
  g.box(26, 76, 44, 110, 78, 48, copperAnvil);
  // Central Crystal Prism Survey Beacon Tower (`x = 62..74, y = 76..86, z = 42..50`)
  g.box(63, 76, 42, 73, 79, 50, rivetedIron);
  g.box(65, 79, 44, 71, 80, 48, copperAnvil);
  g.box(66, 81, 44, 69, 84, 47, 0x52e0ff, 'emissive_rune');
  g.box(66, 85, 44, 69, 86, 47, copperAnvil);

  // 7. Four Physically Anchored Cavern Miner Lanterns (`emissive_glow` 3x4x3, zero detached cells)
  const lanternCoords = [
    [16, 80],
    [120, 80],
    [16, 12],
    [120, 12],
  ];
  for (const [lx, lz] of lanternCoords) {
    // Riveted-iron stem anchored directly into y = 50 roof eave tier
    g.box(lx, 46, lz, lx + 1, 50, lz + 1, rivetedIron);
    g.box(lx - 1, 44, lz - 1, lx + 2, 45, lz + 2, copperAnvil);
    g.box(lx - 1, 40, lz - 1, lx + 1, 43, lz + 1, 0xf5ba62, 'emissive_glow');
    g.box(lx - 1, 38, lz - 1, lx + 2, 39, lz + 2, rivetedIron);
  }

  // 8. Fixed Support Brackets for SE Expedition Sign & Survey Banners (`clothParts`)
  g.box(120, 39, 76, 128, 41, 78, rivetedIron);
  for (const bx of [26, 46, 88, 108]) {
    g.box(bx, 45, 76, bx + 1, 49, 81, rivetedIron);
  }

  // Align all overlays, waterLayout v2, and kinetic pivots to exact occupied bounds midpoint
  const { cx, cz, minY } = measureOccupied(g);
  const toX = (vx) => r4((vx - cx) * VS);
  const toY = (vy) => r4((vy - minY) * VS);
  const toZ = (vz) => r4((vz - cz) * VS);

  const glassPanes = Object.freeze(
    glassRecords.map((rec, idx) =>
      Object.freeze({
        id: `aquifer_lodge_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([r4(rec.w), r4(rec.h)]),
        rotation: Object.freeze([0, rec.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0xf5cf8c,
        opacity: 0.44,
      })
    )
  );

  // 4 Teal-Blue & Slate Expedition Survey Banners (`clothParts`, pin: 'top')
  const clothSpecs = [
    { id: 'aquifer_banner_w1', x: 26.5, y: 45, z: 81.2, w: 0.48, h: 1.0, tint: 0x4b92a8, phase: 0.0 },
    { id: 'aquifer_banner_w2', x: 46.5, y: 45, z: 81.2, w: 0.48, h: 1.0, tint: 0x475a70, phase: 0.7 },
    { id: 'aquifer_banner_e1', x: 88.5, y: 45, z: 81.2, w: 0.48, h: 1.0, tint: 0x475a70, phase: 1.4 },
    { id: 'aquifer_banner_e2', x: 108.5, y: 45, z: 81.2, w: 0.48, h: 1.0, tint: 0x4b92a8, phase: 2.1 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((b) =>
      Object.freeze({
        id: b.id,
        position: Object.freeze([toX(b.x), r4(toY(b.y) - b.h * 0.5), toZ(b.z)]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout inside the dry-carved aquifer spring-sounding pool
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'forecourt_aquifer_sounding_pool',
        outlineXZ: Object.freeze([
          Object.freeze([toX(17.5), toZ(85.5)]),
          Object.freeze([toX(39.5), toZ(85.5)]),
          Object.freeze([toX(39.5), toZ(91.5)]),
          Object.freeze([toX(17.5), toZ(91.5)]),
        ]),
        bottomY: toY(7),
        levelY: toY(11.8),
        rimY: toY(13),
        waveM: 0.025,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'copper_siphon_spring_pour',
        kind: 'pour',
        source: Object.freeze([toX(28.5), toY(15), toZ(86)]),
        receiver: 'forecourt_aquifer_sounding_pool',
        landingXZ: Object.freeze([toX(28.5), toZ(87.5)]),
        widthM: 0.14,
      }),
    ]),
  });

  // 9. Build 3 Real Separable Kinetic Sub-Meshes (`localMinY === 0`, zero double-offset)
  // Sub-mesh A: Rotating Brass-and-Crystal Hydro-Compass Survey Vane atop Beacon Tower
  const vaneGrid = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 8, 2, copperAnvil);
  vaneGrid.box(1, 5, 1, 10, 6, 2, brassGauge);
  vaneGrid.box(0, 4, 1, 2, 7, 2, iceCrystal);
  vaneGrid.box(9, 4, 1, 11, 7, 2, iceCrystal);
  const vanePivot = Object.freeze([toX(68), toY(86), toZ(46)]);

  // Sub-mesh B: Oscillating Brass Depth-Sounding Plumb Reel above Spring-Sounding Pool
  const plumbGrid = new VoxelCraftGrid(6, 10, 6, { voxelSizeMeters: VS });
  plumbGrid.box(2, 4, 2, 3, 9, 3, rivetedIron);
  plumbGrid.box(1, 1, 1, 4, 4, 4, brassGauge);
  plumbGrid.box(2, 0, 2, 3, 1, 3, copperAnvil);
  const plumbPivot = Object.freeze([toX(28), toY(16), toZ(88)]);

  // Sub-mesh C: Riveted Iron Copper-Anvil Expedition Crest Signboard on SE Corner
  const signGrid = new VoxelCraftGrid(10, 11, 4, { voxelSizeMeters: VS });
  signGrid.box(4, 9, 1, 5, 10, 2, rivetedIron);
  signGrid.box(1, 1, 1, 8, 8, 2, rivetedIron);
  signGrid.box(2, 2, 0, 7, 7, 3, bannerTeal);
  signGrid.box(3, 3, 0, 6, 6, 3, copperAnvil);
  const signPivot = Object.freeze([toX(126.5), toY(28), toZ(77)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: vanePivot }),
    Object.freeze({ ...kineticParts[1], pivot: plumbPivot }),
    Object.freeze({ ...kineticParts[2], pivot: signPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.76,
    metalness: 0.28,
    groundOffsetY: 0,
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    waterLayout,
    kineticParts: resolvedKineticParts,
  });

  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);
  const plumbNode = buildKineticSubNode(PLUMB_NODE, plumbGrid, plumbPivot, lodLevel);
  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    vaneNode,
    plumbNode,
    signNode,
  ];
  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const c of (node.children ?? [])) {
          const hit = walk(c);
          if (hit) return hit;
        }
        return null;
      };
      return walk(handle.object3D);
    };
  }

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
