/**
 * @file src/content/packs/labyrinth_structures/p4s2_aquifer_crystal_survey_shelter.js
 * Session 5 Unified Variant B (Wave U1F04 / Seat 3) In-Place 6.25cm Refinement Upgrade:
 * `c1_lab_aquifer_crystal_survey_shelter` (冰晶蓄水层探险暖炉石舍 / Frozen Crystal Aquifer Expedition Stove-Hearth Shelter).
 *
 * Upgraded to 0.0625m (1/16m) resolution (`S = 1.28`) with `paint()` surface craft
 * and `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`) while preserving
 * all original exports, silhouette, waterLayout v2, 6 glassPanes, 4 banners, and 3
 * separable kinetic sub-meshes (`localMinY === 0`, zero double-offset).
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_lab_aquifer_crystal_survey_shelter';

const VS = 0.0625; // 16 voxels/m (62.5mm)
const OLD_VS = 0.08;
const SCALE = OLD_VS / VS; // 1.28
const sc = (v) => Math.round(v * SCALE);

const W = 174; // 10.875m
const H = 124; // 7.75m
const D = 134; // 8.375m

const CX = 87;
const CZ = 67;
const OLD_CX = 68;
const OLD_CZ = 52;
const FLOOR_Y = 8;
const PLATE_Y = 61;

const VANE_NODE = 'aquifer_prism_survey_vane';
const PLUMB_NODE = 'aquifer_sounding_plumb_bob';
const SIGN_NODE = 'aquifer_expedition_flag_sign';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Maps original 0.08m coordinates cleanly into world meters so sockets/ports stay locked
const staticPos = (oldVx, oldVy, oldVz) =>
  Object.freeze({
    x: r4((oldVx - OLD_CX) * OLD_VS),
    y: r4(oldVy * OLD_VS),
    z: r4((oldVz - OLD_CZ) * OLD_VS),
  });

const staticVec3 = (oldVx, oldVy, oldVz) =>
  Object.freeze([
    r4((oldVx - OLD_CX) * OLD_VS),
    r4(oldVy * OLD_VS),
    r4((oldVz - OLD_CZ) * OLD_VS),
  ]);

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) & 255;
}

export const facadePlan = Object.freeze({
  a: 20,
  b: 154,
  c: 20,
  d: 97,
  grade: FLOOR_Y,
  plate: PLATE_Y,
  voxelSizeMeters: VS,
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
      boundsVoxels: Object.freeze({ x0: 26, x1: 148, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 26, z1: 92 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_granite_entry_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 64, x1: 110, y0: 0, y1: FLOOR_Y, z0: 97, z1: 113 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_survey_lodge_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(31 * VS),
      clearHeightMeters: r3(39 * VS),
      boundsVoxels: Object.freeze({ x0: 72, x1: 102, y0: FLOOR_Y + 1, y1: 47, z0: 92, z1: 100 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_aquifer_sounding_pool',
      kind: 'aquifer_spring_pool',
      bedYMeters: r4(9 * VS),
      rimYMeters: r4(17 * VS),
      surfaceYMeters: r4(15.1 * VS),
      boundsVoxels: Object.freeze({ x0: 22, y0: 9, z0: 109, x1: 50, y1: 17, z1: 117 }),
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
    approachLocal: Object.freeze({ position: staticPos(36, 6, 34) }),
    contactLocal: Object.freeze({ position: staticPos(36, 18, 24) }),
    exitLocal: Object.freeze({ position: staticPos(36, 6, 40) }),
  }),
  Object.freeze({
    id: 'sock_hydro_survey_journal',
    role: 'text',
    label: '翻阅第五层冰晶暗湖水文测绘日志',
    approachLocal: Object.freeze({ position: staticPos(68, 6, 52) }),
    contactLocal: Object.freeze({ position: staticPos(68, 17, 44) }),
    exitLocal: Object.freeze({ position: staticPos(68, 6, 58) }),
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
    approachLocal: Object.freeze({ position: staticPos(104, 6, 42) }),
    contactLocal: Object.freeze({ position: staticPos(104, 18, 34) }),
    exitLocal: Object.freeze({ position: staticPos(104, 6, 48) }),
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
      at: staticVec3(36, 18, 24),
      slots: 24,
      accepts: Object.freeze(['ice_crystals', 'survey_charts', 'mining_lanterns', 'rations']),
    }),
    Object.freeze({
      id: 'port_hydro_survey_journal',
      kind: 'text',
      socket: 'sock_hydro_survey_journal',
      at: staticVec3(68, 17, 44),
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
      at: staticVec3(104, 18, 34),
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
  voxelSizeMeters: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(31 * VS),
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

function clearArchVoid(g, face, plane, center, spring, radius, dMin, dMax) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  for (let u = -radius + 1; u <= radius - 1; u += 1) {
    const maxV = Math.floor(Math.sqrt(Math.max(0, (radius - 0.5) ** 2 - u * u)));
    for (let v = 0; v <= maxV; v += 1) {
      for (let d = dMin; d <= dMax; d += 1) {
        const x = side ? plane + sign * d : center + u;
        const y = spring + v;
        const z = side ? center + u : plane + sign * d;
        if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) {
          g.clear(x, y, z);
        }
      }
    }
  }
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "forecourt_aquifer_sounding_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 438,
    spillRimY: 1.0625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "forecourt_aquifer_sounding_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.1563,
          y: 1.0625,
          z: 2.9375,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2,
      }),
      Object.freeze({
        id: "forecourt_aquifer_sounding_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -3.1563,
          y: 1.2125,
          z: 2.8375,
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
    id: "forecourt_aquifer_sounding_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -3.1563,
      y: 1.3125,
      z: 2.9375,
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
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const g = grid(W, H, D, VS);
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;

  // VoxelV3SurfaceCraft procedural Subterranean Crystal-Aquifer Dwarven palette
  const cavernSlate = paint('ashlar', 0x3f4a56);
  const cavernDeep = paint('ashlar', 0x2f3842);
  const graniteBase = paint('ashlar', 0x4f5d6b);
  const graniteWall = paint('ashlar', 0x738494);
  const graniteLight = paint('ashlar', 0x8697a8);
  const graniteTrim = paint('ashlar', 0x97a8b8);
  const graniteShadow = paint('ashlar', 0x566472);
  const dampMoss = paint('thatch', 0x46706e);
  const lichenTeal = paint('thatch', 0x3b6362);
  const mortarDark = paint('plaster', 0x3b444f);
  const parchmentCream = paint('plaster', 0xdcd4c0);
  const oakTimber = paint('timber', 0x6b4b32);
  const oakBeam = paint('timber', 0x8a6444);
  const oakEnd = paint('endgrain', 0x9a7350);
  const roofSlate = paint('tile', 0x354658);
  const roofRib = paint('tile', 0x4d6278);
  const roofDark = paint('tile', 0x293746);
  const copperAnvil = paint('metal', 0xb87644);
  const copperBright = paint('metal', 0xd18e58);
  const rivetedIron = paint('metal', 0x323b44);
  const ironRivet = paint('metal', 0x52606e);
  const brassGauge = paint('metal', 0xc99c46);
  const iceCrystal = paint('glaze', 0x68c4e0);
  const bannerTeal = paint('silk', 0x4b92a8);
  const bunkNavy = paint('silk', 0x475a70);

  // Composite subterranean stratified bedrock plinth painter
  const bedrockStrata = (x, y, z) => {
    const h = hash3(Math.floor(x / 6), y, Math.floor(z / 6));
    if (h < 60) return cavernDeep(x, y, z);
    return h < 200 ? cavernSlate(x, y, z) : graniteBase(x, y, z);
  };

  // Composite subterranean ashlar lodge wall painter with damp base + under-eave shadow
  const strataWall = (x, y, z) => {
    const course = Math.floor(y / 5);
    const h = hash3(Math.floor(x / 8), course, Math.floor(z / 8));
    if (y >= PLATE_Y - 6 && y <= PLATE_Y - 2) {
      return h < 110 ? graniteShadow(x, y, z) : graniteBase(x, y, z);
    }
    if (y <= 20) {
      const mh = hash3(Math.floor(x / 4), Math.floor(y / 4), Math.floor(z / 4));
      if (y <= 14 && mh < 55) return mh < 25 ? lichenTeal(x, y, z) : dampMoss(x, y, z);
      return h < 130 ? graniteBase(x, y, z) : graniteShadow(x, y, z);
    }
    if (h < 70) return graniteBase(x, y, z);
    return h < 195 ? graniteWall(x, y, z) : graniteLight(x, y, z);
  };

  // Composite corrugated dwarven slate-and-copper roof painter
  const dwarvenRoof = (t) => (x, y, z) => {
    const isBatten = (x % 6 === 0);
    const h = hash3(Math.floor(x / 7), t, Math.floor(z / 7));
    if (isBatten) return roofRib(x, y, z);
    if (h < 50) return roofDark(x, y, z);
    return t % 2 === 0 ? roofSlate(x, y, z) : roofRib(x, y, z);
  };

  // ---------------------------------------------------------------------------
  // 1. Grounded Damp-Proof Granite Plinth & Stepped Forecourt (`y = 0..8`, solid to y = 0)
  //    Exact footprint: X = 5..168 (164 * 0.0625 = 10.25m), Z = 5..127 (123 * 0.0625 = 7.6875m)
  // ---------------------------------------------------------------------------
  g.box(5, 0, 5, 168, 2, 127, bedrockStrata);
  g.box(13, 3, 15, 160, 4, 102, dampMoss);
  g.box(15, 5, 18, 158, FLOOR_Y, 100, graniteBase);
  // Molded chamfered terrace coping trim
  g.box(15, FLOOR_Y, 18, 158, FLOOR_Y, 19, graniteTrim);
  g.box(15, FLOOR_Y, 99, 158, FLOOR_Y, 100, graniteTrim);
  g.box(15, FLOOR_Y, 18, 16, FLOOR_Y, 100, graniteTrim);
  g.box(157, FLOOR_Y, 18, 158, FLOOR_Y, 100, graniteTrim);

  // Stepped Granite Front Approach Stairs (`x = 64..110, z = 100..113`)
  for (let s = 0; s < 4; s += 1) {
    const sy = FLOOR_Y - s * 2;
    const z0 = 101 + s * 3;
    const z1 = 103 + s * 3;
    g.box(64 - s * 2, 3, z0, 110 + s * 2, sy, z1, s === 0 ? graniteTrim : graniteWall);
    g.box(64 - s * 2, sy, z1, 110 + s * 2, sy, z1, graniteTrim);
  }

  // ---------------------------------------------------------------------------
  // 2. Forecourt Dry-Carved Granite Aquifer Spring-Sounding Pool (`x = 18..54, z = 105..120, y = 3..17`)
  // ---------------------------------------------------------------------------
  g.box(18, 3, 105, 54, 16, 120, (x, y, z) =>
    y <= 10 && hash3(Math.floor(x / 4), y, Math.floor(z / 4)) < 65 ? dampMoss(x, y, z) : graniteBase(x, y, z),
  );
  g.box(17, 15, 104, 55, 17, 121, graniteTrim);
  // Genuine hollow dry-stone cavity (zero static water voxels; waterLayout v2 fills this)
  g.clearBox(22, 9, 109, 50, 17, 117);
  // Copper hydro-sampling siphon pier & overhanging iron sounding gantry frame
  g.box(32, 3, 101, 40, 23, 105, graniteBase);
  g.box(34, 18, 105, 37, 21, 110, copperAnvil);
  g.box(34, 23, 102, 37, 36, 105, rivetedIron);
  g.box(34, 33, 105, 37, 36, 114, rivetedIron);
  g.box(35, 34, 103, 36, 35, 113, ironRivet);

  // ---------------------------------------------------------------------------
  // 3. Double-Walled Cut-Granite Expedition Lodge (`x = 20..154, z = 20..97, y = 9..61`)
  // ---------------------------------------------------------------------------
  g.box(20, FLOOR_Y + 1, 20, 154, PLATE_Y - 2, 24, strataWall);
  g.box(20, FLOOR_Y + 1, 20, 24, PLATE_Y - 2, 97, strataWall);
  g.box(150, FLOOR_Y + 1, 20, 154, PLATE_Y - 2, 97, strataWall);
  g.box(20, FLOOR_Y + 1, 93, 154, PLATE_Y - 2, 97, strataWall);

  // ArchitecturalRelief steppedPier buttresses on all 4 facades
  const frontStamp = wallFrame(g, 'front', 97);
  const rearStamp = wallFrame(g, 'rear', 20);
  const leftStamp = wallFrame(g, 'left', 20);
  const rightStamp = wallFrame(g, 'right', 154);

  steppedPier(frontStamp, { center: 68, base: FLOOR_Y, spring: 46, half: 3, stone: strataWall, trim: graniteTrim });
  steppedPier(frontStamp, { center: 106, base: FLOOR_Y, spring: 46, half: 3, stone: strataWall, trim: graniteTrim });
  steppedPier(rearStamp, { center: 68, base: FLOOR_Y, spring: 54, half: 3, stone: strataWall, trim: graniteTrim });
  steppedPier(rearStamp, { center: 106, base: FLOOR_Y, spring: 54, half: 3, stone: strataWall, trim: graniteTrim });
  steppedPier(leftStamp, { center: 36, base: FLOOR_Y, spring: 54, half: 3, stone: strataWall, trim: graniteTrim });
  steppedPier(leftStamp, { center: 80, base: FLOOR_Y, spring: 54, half: 3, stone: strataWall, trim: graniteTrim });
  steppedPier(rightStamp, { center: 36, base: FLOOR_Y, spring: 54, half: 3, stone: strataWall, trim: graniteTrim });
  steppedPier(rightStamp, { center: 80, base: FLOOR_Y, spring: 54, half: 3, stone: strataWall, trim: graniteTrim });

  // Riveted Iron Tie Columns with exposed bolt rivets & Upper Ring Girder
  for (const px of [20, 66, 104, 150]) {
    g.box(px, FLOOR_Y + 1, 93, px + 4, PLATE_Y, 97, rivetedIron);
    g.box(px, FLOOR_Y + 1, 20, px + 4, PLATE_Y, 24, rivetedIron);
    for (let ry = 14; ry <= PLATE_Y - 4; ry += 8) {
      g.box(px + 1, ry, 97, px + 3, ry + 1, 98, ironRivet);
      g.box(px + 1, ry, 19, px + 3, ry + 1, 20, ironRivet);
    }
  }
  g.box(20, PLATE_Y - 3, 20, 154, PLATE_Y, 24, rivetedIron);
  g.box(20, PLATE_Y - 3, 93, 154, PLATE_Y, 97, rivetedIron);
  g.box(20, PLATE_Y - 3, 20, 24, PLATE_Y, 97, rivetedIron);
  g.box(150, PLATE_Y - 3, 20, 154, PLATE_Y, 97, rivetedIron);

  // Flanking Stepped Buttress Piers with Embedded Ice-Crystal Prism Survey Beacons (`emissive_rune`)
  for (const bx of [14, 155]) {
    g.box(bx, 3, 91, bx + 5, 31, 99, graniteBase);
    g.box(bx, 30, 90, bx + 5, 32, 100, copperAnvil);
    g.box(bx + 1, 33, 93, bx + 4, 39, 97, 0x52e0ff, 'emissive_rune');
    g.box(bx + 1, 40, 93, bx + 4, 42, 97, iceCrystal);
  }

  // Carve Dwarven Arched Front Portal (`x = 72..102, y = 9..47`) + projecting ArchitecturalRelief archRing
  g.clearBox(72, FLOOR_Y + 1, 92, 102, 34, 100);
  archRing(frontStamp, {
    center: 87,
    spring: 33,
    radius: 15,
    thickness: 3,
    depth: 3,
    stone: graniteTrim,
    joint: mortarDark,
    key: copperBright,
  });
  clearArchVoid(g, 'front', 97, 87, 33, 15, -6, 2);

  // ---------------------------------------------------------------------------
  // 4. Six Thick Iron-Framed Warm-Frosted Expedition Windows (`glassPanes`) + Arch Reliefs
  // ---------------------------------------------------------------------------
  const glassRecords = [];
  // South front windows (`x = 33..51`, `x = 120..138`)
  for (const [wx0, wx1] of [[33, 51], [120, 138]]) {
    const midX = Math.floor((wx0 + wx1) / 2);
    g.clearBox(wx0, 27, 92, wx1, 45, 99);
    g.box(wx0 - 2, 24, 93, wx1 + 2, 26, 99, graniteTrim);
    g.box(wx0 - 2, 46, 93, wx1 + 2, 47, 99, rivetedIron);
    g.box(midX, 27, 95, midX + 1, 45, 96, copperAnvil);
    g.box(wx0, 36, 95, wx1, 36, 96, copperAnvil);
    archRing(frontStamp, {
      center: midX,
      spring: 43,
      radius: 8,
      thickness: 2,
      depth: 2,
      stone: graniteTrim,
      joint: rivetedIron,
      key: copperAnvil,
    });
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 36.5, z: 96, w: (wx1 - wx0 + 1) * VS, h: 19 * VS });
  }
  // West & East side windows (`z = 46..67`)
  for (const [sx, gx] of [[20, 22.5], [150, 152.0]]) {
    g.clearBox(sx - 1, 27, 46, sx + 5, 45, 67);
    g.box(sx - 1, 24, 44, sx + 4, 26, 69, graniteTrim);
    g.box(sx - 1, 46, 44, sx + 4, 47, 69, rivetedIron);
    g.box(sx + 1, 27, 56, sx + 3, 45, 57, copperAnvil);
    g.box(sx + 1, 36, 46, sx + 3, 36, 67, copperAnvil);
    glassRecords.push({ axis: 'x', x: gx, y: 36.5, z: 57, w: 22 * VS, h: 19 * VS });
  }
  // North rear windows (`x = 38..56`, `x = 97..115`)
  for (const [wx0, wx1] of [[38, 56], [97, 115]]) {
    const midX = Math.floor((wx0 + wx1) / 2);
    g.clearBox(wx0, 27, 19, wx1, 45, 25);
    g.box(wx0 - 2, 24, 19, wx1 + 2, 26, 24, graniteTrim);
    g.box(wx0 - 2, 46, 19, wx1 + 2, 47, 24, rivetedIron);
    g.box(midX, 27, 21, midX + 1, 45, 23, copperAnvil);
    g.box(wx0, 36, 21, wx1, 36, 23, copperAnvil);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 36.5, z: 22.5, w: (wx1 - wx0 + 1) * VS, h: 19 * VS });
  }

  // ---------------------------------------------------------------------------
  // 5. Interior Furnishings: Twin-Flue Copper Warmth Stove, Drafting Table, Locker & Bunk
  // ---------------------------------------------------------------------------
  // NE Twin-Flue Copper Warmth Stove & Stewing Pot (`x = 123..143, z = 28..46`)
  g.box(123, FLOOR_Y + 1, 28, 143, FLOOR_Y + 18, 46, copperAnvil);
  g.box(122, FLOOR_Y + 1, 27, 144, FLOOR_Y + 4, 47, rivetedIron);
  g.box(122, FLOOR_Y + 17, 27, 144, FLOOR_Y + 18, 47, copperBright);
  g.clearBox(128, FLOOR_Y + 4, 40, 138, FLOOR_Y + 13, 46);
  // Glowing stove firebox embers (`emissive_glow`)
  g.box(131, FLOOR_Y + 4, 40, 135, FLOOR_Y + 7, 43, 0xe87435, 'emissive_glow');
  // Stewing copper cauldron atop warmth stove
  g.box(129, FLOOR_Y + 19, 34, 137, FLOOR_Y + 24, 42, brassGauge);
  // Twin riveted copper-iron stove flues rising cleanly through the roof (`y = 27..105`)
  g.box(125, FLOOR_Y + 19, 31, 129, 105, 35, rivetedIron);
  g.box(137, FLOOR_Y + 19, 31, 141, 105, 35, rivetedIron);
  g.box(124, 103, 30, 130, 106, 36, copperAnvil);
  g.box(136, 103, 30, 142, 106, 36, copperAnvil);

  // Central Hydro-Mapping Drafting Table with Molded Edge, Journal & Glowing Crystal Specimen
  g.box(74, FLOOR_Y + 1, 49, 100, FLOOR_Y + 11, 61, oakTimber);
  g.box(73, FLOOR_Y + 12, 48, 101, FLOOR_Y + 14, 62, oakBeam);
  g.box(78, FLOOR_Y + 15, 52, 86, FLOOR_Y + 15, 59, parchmentCream);
  g.box(91, FLOOR_Y + 15, 51, 96, FLOOR_Y + 17, 56, brassGauge);
  g.box(92, FLOOR_Y + 18, 52, 95, FLOOR_Y + 21, 55, 0x52e0ff, 'emissive_rune');

  // NW Specimen & Expedition Gear Locker + SW Expedition Bunk
  g.box(31, FLOOR_Y + 1, 26, 61, FLOOR_Y + 30, 33, oakTimber);
  for (let sx = 33; sx <= 53; sx += 10) {
    g.clearBox(sx, FLOOR_Y + 8, 28, sx + 7, FLOOR_Y + 19, 33);
    g.box(sx + 1, FLOOR_Y + 8, 29, sx + 5, FLOOR_Y + 13, 32, iceCrystal);
  }
  g.box(28, FLOOR_Y + 1, 69, 56, FLOOR_Y + 9, 84, oakTimber);
  g.box(29, FLOOR_Y + 10, 70, 55, FLOOR_Y + 13, 83, bunkNavy);
  g.box(31, FLOOR_Y + 13, 72, 37, FLOOR_Y + 15, 82, parchmentCream);

  // ---------------------------------------------------------------------------
  // 6. Dwarven Stepped Slate-and-Copper Roof & Central Crystal Prism Beacon Tower (`y = 61..110`)
  // ---------------------------------------------------------------------------
  g.box(20, PLATE_Y, 20, 154, PLATE_Y + 1, 97, rivetedIron);
  // Overhanging oak rafter beams with endgrain tips
  for (let bx = 23; bx <= 151; bx += 14) {
    g.box(bx, PLATE_Y - 2, 14, bx + 2, PLATE_Y + 1, 104, oakBeam);
    g.box(bx, PLATE_Y - 2, 13, bx + 2, PLATE_Y + 1, 13, oakEnd);
    g.box(bx, PLATE_Y - 2, 105, bx + 2, PLATE_Y + 1, 105, oakEnd);
  }
  for (let t = 0; t < 18; t += 1) {
    const ry = PLATE_Y + 2 + t * 2;
    const insetZ = Math.min(36, t * 2);
    const insetX = Math.min(20, Math.floor(t * 1.2));
    const x0 = 13 + insetX;
    const x1 = 161 - insetX;
    const z0 = 13 + insetZ;
    const z1 = 105 - insetZ;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry, z0, x1, ry + 1, z1, dwarvenRoof(t));
    }
  }
  // Copper-clad dwarven ridge spine
  g.box(33, 97, 56, 141, 100, 62, copperAnvil);
  // Central Crystal Prism Survey Beacon Tower (`x = 80..94, y = 97..110, z = 54..64`, top = 111 * 0.0625 = 6.9375m)
  g.box(80, 97, 54, 94, 101, 64, rivetedIron);
  g.box(83, 101, 56, 91, 103, 62, copperAnvil);
  g.box(84, 104, 57, 90, 108, 61, 0x52e0ff, 'emissive_rune');
  g.box(84, 109, 57, 90, 110, 61, copperBright);

  // ---------------------------------------------------------------------------
  // 7. Four Physically Anchored Cavern Miner Lanterns (`emissive_glow`, zero detached cells)
  // ---------------------------------------------------------------------------
  const lanternCoords = [
    [20, 102],
    [153, 102],
    [20, 15],
    [153, 15],
  ];
  for (const [lx, lz] of lanternCoords) {
    g.box(lx, 58, lz, lx + 1, 64, lz + 1, rivetedIron);
    g.box(lx - 1, 56, lz - 1, lx + 2, 57, lz + 2, copperAnvil);
    g.box(lx - 1, 51, lz - 1, lx + 2, 55, lz + 2, 0xf5ba62, 'emissive_glow');
    g.box(lx - 1, 49, lz - 1, lx + 2, 50, lz + 2, rivetedIron);
  }

  // ---------------------------------------------------------------------------
  // 8. Fixed Support Brackets for SE Expedition Sign & Survey Banners (`clothParts`)
  // ---------------------------------------------------------------------------
  g.box(154, 50, 97, 164, 52, 100, rivetedIron);
  for (const bx of [33, 59, 113, 138]) {
    g.box(bx, 58, 97, bx + 2, 62, 104, rivetedIron);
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
    { id: 'aquifer_banner_w1', x: 34, y: 58, z: 104.2, w: 0.48, h: 1.0, tint: 0x4b92a8, phase: 0.0 },
    { id: 'aquifer_banner_w2', x: 60, y: 58, z: 104.2, w: 0.48, h: 1.0, tint: 0x475a70, phase: 0.7 },
    { id: 'aquifer_banner_e1', x: 114, y: 58, z: 104.2, w: 0.48, h: 1.0, tint: 0x475a70, phase: 1.4 },
    { id: 'aquifer_banner_e2', x: 139, y: 58, z: 104.2, w: 0.48, h: 1.0, tint: 0x4b92a8, phase: 2.1 },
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
  

  // ---------------------------------------------------------------------------
  // 9. Build 3 Real Separable 6.25cm Kinetic Sub-Meshes (`localMinY === 0`, zero double-offset)
  // ---------------------------------------------------------------------------
  // Sub-mesh A: Rotating Brass-and-Crystal Hydro-Compass Survey Vane atop Beacon Tower
  const vaneGrid = new VoxelCraftGrid(16, 13, 5, { voxelSizeMeters: VS });
  vaneGrid.box(7, 0, 2, 8, 10, 3, copperAnvil);
  vaneGrid.box(1, 7, 2, 14, 8, 3, brassGauge);
  vaneGrid.box(0, 5, 2, 3, 9, 3, iceCrystal);
  vaneGrid.box(12, 5, 2, 15, 9, 3, iceCrystal);
  const vanePivot = Object.freeze([toX(87), toY(110), toZ(59)]);

  // Sub-mesh B: Oscillating Brass Depth-Sounding Plumb Reel above Spring-Sounding Pool
  const plumbGrid = new VoxelCraftGrid(8, 13, 8, { voxelSizeMeters: VS });
  plumbGrid.box(3, 5, 3, 4, 12, 4, rivetedIron);
  plumbGrid.box(1, 2, 1, 6, 5, 6, brassGauge);
  plumbGrid.box(3, 0, 3, 4, 2, 4, copperAnvil);
  const plumbPivot = Object.freeze([toX(36), toY(20.5), toZ(113)]);

  // Sub-mesh C: Riveted Iron Copper-Anvil Expedition Crest Signboard on SE Corner
  const signGrid = new VoxelCraftGrid(13, 14, 5, { voxelSizeMeters: VS });
  signGrid.box(5, 11, 2, 7, 13, 3, rivetedIron);
  signGrid.box(1, 1, 2, 11, 10, 3, rivetedIron);
  signGrid.box(2, 2, 1, 10, 9, 4, bannerTeal);
  signGrid.box(4, 4, 1, 8, 7, 4, copperAnvil);
  const signPivot = Object.freeze([toX(162), toY(36), toZ(98.5)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: vanePivot }),
    Object.freeze({ ...kineticParts[1], pivot: plumbPivot }),
    Object.freeze({ ...kineticParts[2], pivot: signPivot }),
  ]);

  rawCtx?.inspectGrid?.(g, 'root');
  const handle = finish(effectiveId, g, { ...rawCtx, lodLevel }, {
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
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,7,7.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.15,"hz":3.1,"floorY":0,"ceiling":5.95}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const buildVisual = build;
