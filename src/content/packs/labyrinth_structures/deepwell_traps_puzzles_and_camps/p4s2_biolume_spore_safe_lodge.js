/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p4s2_biolume_spore_safe_lodge.js
 * Phase 4 (Wave P4B26 Seat neon02) Building Upgrade (Unified Variant B 0.0625m Relief Craft):
 * `c11_trp_biolume_spore_safe_lodge` (荧光菌安全营 / Mid Stratum Biolume Spore Safe Lodge).
 *
 * Deepwell Mid-Stratum Bioluminescent Fungal Safe Camp (`VS = 0.0625m`, grounded at `minY = 0`):
 * - Grounded blue-grey slate & mossy stone terrace plinth (`minY = 0`) with wide `+Z` slate entry
 *   steps, four corner stone buttresses sprouting giant symbiotic bioluminescent shelf-mushrooms,
 *   and twin front warm-amber expedition lantern pillars (`emissive_glow` >= 3x3x3).
 * - Damp-proof fungal-timber & mossy-slate lodge walls sculpted with `ArchitecturalRelief`
 *   stepped pilasters, portal/window arch rings, alternating corner quoins, and moulded eave
 *   corbels, crowned by an overhanging stepped indigo-violet giant mushroom-cap dome roof
 *   studded with glowing cyan-teal bioluminescent cap spots and under-eave gill ribs, plus a
 *   corbeled rear-east drying-stove chimney.
 * - Walkable single-story refuge interior (`1F 0.375m`) featuring expedition bunk beds, herbalist
 *   antidote workbench, damp-proof drying stove, and supply chests.
 * - Dry-carved East terrace dew-collector & spore-filter spring basin fed by a fungal-leaf eave
 *   spout (`waterLayout` v2), 8 leaded-amber glazed windows (`glassPanes`), 6 mycelium spore-filter
 *   curtains & Emerald Bough banners (`clothParts`), and 4 separable kinetic submeshes:
 *   `spore_lodge_rear_door`, `spore_filter_fan`, `dew_chime_spinner`, and `expedition_camp_sign`.
 */

// Pure-data math helpers (zero three import)
class Vector3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  clone() { return new Vector3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  length() { return Math.hypot(this.x, this.y, this.z); }
  normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }
  toArray() { return [this.x, this.y, this.z]; }
}
class Euler {
  constructor(x = 0, y = 0, z = 0, order = 'XYZ') { this.x = x; this.y = y; this.z = z; this.order = order; }
  set(x, y, z, order = this.order) { this.x = x; this.y = y; this.z = z; this.order = order; return this; }
}
class Quaternion {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
  setFromAxisAngle(axis, angle) {
    const h = angle * 0.5, s = Math.sin(h);
    this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(h);
    return this;
  }
  setFromEuler(e) {
    const c1 = Math.cos(e.x * 0.5), c2 = Math.cos(e.y * 0.5), c3 = Math.cos(e.z * 0.5);
    const s1 = Math.sin(e.x * 0.5), s2 = Math.sin(e.y * 0.5), s3 = Math.sin(e.z * 0.5);
    this.x = s1 * c2 * c3 + c1 * s2 * s3;
    this.y = c1 * s2 * c3 - s1 * c2 * s3;
    this.z = c1 * c2 * s3 + s1 * s2 * c3;
    this.w = c1 * c2 * c3 - s1 * s2 * s3;
    return this;
  }
  clone() { return new Quaternion(this.x, this.y, this.z, this.w); }
}

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c11_trp_biolume_spore_safe_lodge';

const VS = 0.0625;
const S = 1.28;
const sc = (n) => Math.round(n * S);

const GRID_W = 192;
const GRID_H = 166;
const GRID_D = 172;

// Grounded occupied footprint envelope: X = 16..173 (9.875m), Z = 18..150 (8.3125m)
const ENV_X0 = 16;
const ENV_X1 = 173;
const ENV_Z0 = 18;
const ENV_Z1 = 150;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 95.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 84.5

const GRADE = 0;
const FLOOR1 = 6; // 0.375m walkable refuge floor
const PLATE = 74; // 4.625m fungal-cap eaves height

const CX = 95;
const WALL_X0 = 33;
const WALL_X1 = 155;
const WALL_Z0 = 28;
const WALL_Z1 = 128;
const LODGE_MID_Z = 78;

// East front terrace dew-collector & spore-filter spring basin (`waterLayout` v2, dry cavity)
const BASIN = Object.freeze({
  x0: 133,
  x1: 151,
  z0: 131,
  z1: 138,
  bottomVox: 8,
  rimVox: 14,
});

// Kinetic submesh anchor coordinates (voxel space)
const REAR_DOOR_NODE = 'spore_lodge_rear_door';
const REAR_DOOR_GX = 86;
const REAR_DOOR_GY = FLOOR1 + 1; // 7 -> 0.4375m
const REAR_DOOR_GZ = WALL_Z0 + 1; // 29

const FAN_NODE = 'spore_filter_fan';
const FAN_GX = CX;
const FAN_GY = 52; // 15v tall -> 52..67, centered at 60
const FAN_GZ = WALL_Z1 + 3; // 131

const SPINNER_NODE = 'dew_chime_spinner';
const SPINNER_GX = CX;
const SPINNER_GY = 133; // 13v tall atop mushroom dome crown
const SPINNER_GZ = LODGE_MID_Z;

const SIGN_NODE = 'expedition_camp_sign';
const SIGN_GX = 72;
const SIGN_GY = 32; // 14v tall -> 32..46, hung from timber bracket at Y=46
const SIGN_GZ = 136;

const PAL = Object.freeze({
  slateDeep: 0x383e47,
  slateMid: 0x525a66,
  slateLight: 0x707987,
  mossTeal: 0x35695b,
  mossBright: 0x4b8a76,
  fungalWoodDark: 0x45353d,
  fungalWoodMid: 0x634b57,
  fungalWoodLight: 0x826573,
  capIndigoDeep: 0x2d2957,
  capVioletMid: 0x433b7a,
  capVioletLight: 0x5d52a1,
  gillPale: 0x8bc9c4,
  stalkIvory: 0xc9cfc4,
  bronzeDark: 0x6e532b,
  brassWarm: 0xc29340,
  ironDark: 0x2a2d33,
  bunkCloth: 0x5a7052,
  lampAmber: 0xffb342,
  stoveEmber: 0xff7a21,
  sporeCyan: 0x3ef0d8,
  glassTint: 0xe6be73,
  curtainTeal: 0x5aa396,
  bannerEmerald: 0x3b785c,
});

function toLocalX(gx) {
  return +((gx - OCC_MID_X) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +((gy - GRADE) * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - OCC_MID_Z) * VS).toFixed(4);
}

// =============================================================================
// TOP-LEVEL STATIC METADATA EXPORTS (ZERO build() CALL AT MODULE LOAD)
// =============================================================================

export const spec = Object.freeze({
  id: entryId,
  shortName: 'biolume_spore_safe_lodge',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([WALL_X0, WALL_X1, WALL_Z0, WALL_Z1]),
  minY: 0,
});

export const facadePlan = Object.freeze({
  a: WALL_X0,
  b: WALL_X1,
  c: WALL_Z0,
  d: WALL_Z1,
  grade: GRADE,
  plate: PLATE,
  voxelSizeMeters: VS,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR1) * VS).toFixed(4)]),
  door: Object.freeze({
    x: toLocalX(CX),
    y: toLocalY(FLOOR1),
    z: toLocalZ(WALL_Z1),
    widthMeters: +(31 * VS).toFixed(4),
    heightMeters: +(38 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'spore_safe_lodge_sanctuary',
      name: '荧光菌安全营药草案与防潮避难厅',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(WALL_X0 + 5),
        maxX: toLocalX(WALL_X1 - 5),
        minZ: toLocalZ(WALL_Z0 + 5),
        maxZ: toLocalZ(WALL_Z1 - 5),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});



export const kineticParts = Object.freeze([
  Object.freeze({
    node: REAR_DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.48,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(REAR_DOOR_GX), toLocalY(REAR_DOOR_GY), toLocalZ(REAR_DOOR_GZ)]),
  }),
  Object.freeze({
    node: FAN_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.65,
    pivot: Object.freeze([toLocalX(FAN_GX), toLocalY(FAN_GY + 8), toLocalZ(FAN_GZ)]),
  }),
  Object.freeze({
    node: SPINNER_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.48,
    pivot: Object.freeze([toLocalX(SPINNER_GX), toLocalY(SPINNER_GY), toLocalZ(SPINNER_GZ)]),
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.08,
    speed: 1.3,
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + 14), toLocalZ(SIGN_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_biolume_spore_safe_lodge',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_spore_main_portal',
      label: '荧光菌安全营主门廊',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(142) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(WALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(115) }) }),
    }),
    Object.freeze({
      id: 'sock_spore_rear_door',
      label: '后侧防潮菌木气闸门',
      part: REAR_DOOR_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(38) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(REAR_DOOR_GX + 9), y: toLocalY(FLOOR1 + 15), z: toLocalZ(REAR_DOOR_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(20) }) }),
    }),
    Object.freeze({
      id: 'sock_herbal_antidote_bench',
      label: '孢子解毒药草案台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(90) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1 + 12), z: toLocalZ(74) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(92) }) }),
    }),
    Object.freeze({
      id: 'sock_dew_filter_basin',
      label: '东阶集露净水过滤槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(142), y: toLocalY(FLOOR1), z: toLocalZ(145) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(142), y: toLocalY(BASIN.rimVox), z: toLocalZ(BASIN.z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(142), y: toLocalY(FLOOR1), z: toLocalZ(146) }) }),
    }),
    Object.freeze({
      id: 'sock_expedition_supply_chest',
      label: '远征队防潮补给木箱',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(61), y: toLocalY(FLOOR1), z: toLocalZ(59) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(49), y: toLocalY(FLOOR1 + 9), z: toLocalZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(64), y: toLocalY(FLOOR1), z: toLocalZ(59) }) }),
    }),
    Object.freeze({
      id: 'sock_expedition_camp_sign',
      label: '翠枝远征安全营木牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(143) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(38), z: toLocalZ(SIGN_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(146) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_spore_main_portal',
      kind: 'door',
      socket: 'sock_spore_main_portal',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 19), toLocalZ(WALL_Z1)]),
    }),
    Object.freeze({
      id: 'control_spore_rear_door',
      kind: 'control',
      socket: 'sock_spore_rear_door',
      node: REAR_DOOR_NODE,
      at: Object.freeze([toLocalX(REAR_DOOR_GX + 9), toLocalY(FLOOR1 + 15), toLocalZ(REAR_DOOR_GZ)]),
    }),
    Object.freeze({
      id: 'station_herbal_antidote',
      kind: 'station',
      domain: 'alchemy',
      socket: 'sock_herbal_antidote_bench',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 12), toLocalZ(74)]),
    }),
    Object.freeze({
      id: 'water_dew_filter_basin',
      kind: 'water',
      socket: 'sock_dew_filter_basin',
      at: Object.freeze([toLocalX(142), toLocalY(BASIN.rimVox - 1), toLocalZ(134)]),
    }),
    Object.freeze({
      id: 'storage_expedition_supply',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['herb', 'potion', 'food', 'supply']),
      socket: 'sock_expedition_supply_chest',
      at: Object.freeze([toLocalX(49), toLocalY(FLOOR1 + 9), toLocalZ(54)]),
    }),
    Object.freeze({
      id: 'text_expedition_camp_sign',
      kind: 'text',
      socket: 'sock_expedition_camp_sign',
      at: Object.freeze([toLocalX(SIGN_GX), toLocalY(38), toLocalZ(SIGN_GZ)]),
    }),
  ]),
});

// =============================================================================
// MATERIAL & BIOME HELPERS
// =============================================================================

function makeMats() {
  return {
    slateDeep: paint('ashlar', PAL.slateDeep),
    slateMid: paint('ashlar', PAL.slateMid),
    slateLight: paint('ashlar', PAL.slateLight),
    mossTeal: paint('plaster', PAL.mossTeal),
    mossBright: paint('plaster', PAL.mossBright),
    fungalWoodDark: paint('timber', PAL.fungalWoodDark),
    fungalWoodMid: paint('timber', PAL.fungalWoodMid),
    fungalWoodLight: paint('timber', PAL.fungalWoodLight),
    capIndigoDeep: paint('glaze', PAL.capIndigoDeep),
    capVioletMid: paint('glaze', PAL.capVioletMid),
    capVioletLight: paint('glaze', PAL.capVioletLight),
    gillPale: paint('plaster', PAL.gillPale),
    stalkIvory: paint('ashlar', PAL.stalkIvory),
    bronzeDark: paint('metal', PAL.bronzeDark),
    brassWarm: paint('metal', PAL.brassWarm),
    ironDark: paint('metal', PAL.ironDark),
    bunkCloth: paint('silk', PAL.bunkCloth),
    lampAmber: paint('metal', PAL.lampAmber),
    stoveEmber: paint('metal', PAL.stoveEmber),
    sporeCyan: paint('glaze', PAL.sporeCyan),
  };
}

function addFungalTimberWindow(g, stamp, paneRecords, mats, { face, plane, centerU, y0, halfW, height }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const outDir = (face === 'front' || face === 'right') ? 1 : -1;

  if (face === 'front' || face === 'rear') {
    const zMin = Math.min(plane - 4, plane + outDir * 3);
    const zMax = Math.max(plane - 4, plane + outDir * 3);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    // Deeply recessed stone sill + under-sill corbels
    g.box(centerU - halfW - 3, y0 - 3, plane - 1, centerU + halfW + 3, y0 - 1, plane + outDir * 3, mats.slateLight, 'ashlar');
    g.box(centerU - halfW - 2, y0 - 5, plane, centerU - halfW, y0 - 4, plane + outDir * 2, mats.slateDeep, 'ashlar');
    g.box(centerU + halfW, y0 - 5, plane, centerU + halfW + 2, y0 - 4, plane + outDir * 2, mats.slateDeep, 'ashlar');
    // Timber lintel & jambs
    g.box(centerU - halfW - 3, y1 + 1, plane - 1, centerU + halfW + 3, y1 + 3, plane + outDir * 3, mats.fungalWoodDark, 'timber');
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * 2, mats.fungalWoodMid, 'timber');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * 2, mats.fungalWoodMid, 'timber');
    // Fine brass leaded mullions
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, mats.brassWarm, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, mats.brassWarm, 'metal');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(centerU + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(plane + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.glassTint,
      opacity: 0.46,
    }));
  } else {
    const xMin = Math.min(plane - 4, plane + outDir * 3);
    const xMax = Math.max(plane - 4, plane + outDir * 3);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 3, centerU - halfW - 3, plane + outDir * 3, y0 - 1, centerU + halfW + 3, mats.slateLight, 'ashlar');
    g.box(plane, y0 - 5, centerU - halfW - 2, plane + outDir * 2, y0 - 4, centerU - halfW, mats.slateDeep, 'ashlar');
    g.box(plane, y0 - 5, centerU + halfW, plane + outDir * 2, y0 - 4, centerU + halfW + 2, mats.slateDeep, 'ashlar');
    g.box(plane - 1, y1 + 1, centerU - halfW - 3, plane + outDir * 3, y1 + 3, centerU + halfW + 3, mats.fungalWoodDark, 'timber');
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * 2, y1, centerU - halfW, mats.fungalWoodMid, 'timber');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * 2, y1, centerU + halfW + 2, mats.fungalWoodMid, 'timber');
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, mats.brassWarm, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, mats.brassWarm, 'metal');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(plane + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(centerU + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.glassTint,
      opacity: 0.46,
    }));
  }

  // Moulded stone arch hood ring over every window
  archRing(stamp, {
    center: centerU,
    spring: y1 + 1,
    radius: halfW + 1,
    thickness: 2,
    depth: 2,
    stone: mats.slateLight,
    joint: mats.slateDeep,
    key: mats.brassWarm,
  });
}

function buildSymbioticMushroomCluster(g, cx, cz, topY, mats) {
  // Grounded stone & root buttress base down to Y = 0
  g.box(cx - 5, 0, cz - 5, cx + 5, 18, cz + 5, mats.slateDeep, 'ashlar');
  g.box(cx - 5, 15, cz - 5, cx + 5, 19, cz + 5, mats.mossTeal, 'plaster');
  // Thick pale fungal stalk rising to topY
  g.box(cx - 3, 19, cz - 3, cx + 3, topY - 5, cz + 3, mats.stalkIvory, 'ashlar');
  // Glowing cyan bioluminescent gill underside (`emissive_rune`)
  g.box(cx - 4, topY - 5, cz - 4, cx + 4, topY - 4, cz + 4, mats.sporeCyan, 'emissive_rune');
  // Indigo-violet domed cap with stepped rim
  g.box(cx - 6, topY - 3, cz - 6, cx + 6, topY, cz + 6, mats.capVioletMid, 'plaster');
  g.box(cx - 4, topY + 1, cz - 4, cx + 4, topY + 3, cz + 4, mats.capVioletLight, 'plaster');
}

function buildWarmLanternPost(g, cx, cz, mats) {
  g.box(cx - 4, 0, cz - 4, cx + 4, 6, cz + 4, mats.slateDeep, 'ashlar');
  g.box(cx - 3, 7, cz - 3, cx + 3, 22, cz + 3, mats.fungalWoodDark, 'timber');
  g.box(cx - 4, 21, cz - 4, cx + 4, 23, cz + 4, mats.bronzeDark, 'metal');
  g.box(cx - 3, 24, cz - 3, cx - 2, 29, cz - 2, mats.ironDark, 'metal');
  g.box(cx + 2, 24, cz - 3, cx + 3, 29, cz - 2, mats.ironDark, 'metal');
  g.box(cx - 3, 24, cz + 2, cx - 2, 29, cz + 3, mats.ironDark, 'metal');
  g.box(cx + 2, 24, cz + 2, cx + 3, 29, cz + 3, mats.ironDark, 'metal');
  // Warm amber expedition camp lantern core (emissive_glow)
  g.box(cx - 1, 24, cz - 1, cx + 1, 27, cz + 1, mats.lampAmber, 'emissive_glow');
  g.box(cx - 4, 29, cz - 4, cx + 4, 31, cz + 4, mats.bronzeDark, 'metal');
  g.box(cx - 3, 32, cz - 3, cx + 3, 33, cz + 3, mats.capVioletMid, 'plaster');
}

function inEllipseOct(dx, dz, rx, rz) {
  const nx = Math.abs(dx) / rx;
  const nz = Math.abs(dz) / rz;
  const qx = Math.floor(nx * 4) / 4;
  const qz = Math.floor(nz * 4) / 4;
  return nx <= 1.0 && nz <= 1.0 && qx + qz <= 1.38;
}

function buildSporeLodgeGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const mats = makeMats();

  const frontStamp = wallFrame(g, 'front', WALL_Z1);
  const rearStamp = wallFrame(g, 'rear', WALL_Z0);
  const leftStamp = wallFrame(g, 'left', WALL_X0);
  const rightStamp = wallFrame(g, 'right', WALL_X1);

  // ---------------------------------------------------------------------------
  // 1. GROUNDED MOSSY-SLATE TERRACE PLINTH & ENTRY STEPS (minY = 0)
  // ---------------------------------------------------------------------------
  g.box(WALL_X0 - 8, 0, WALL_Z0 - 5, WALL_X1 + 8, FLOOR1, WALL_Z1 + 13, mats.slateDeep, 'ashlar');
  g.box(WALL_X0 - 8, 4, WALL_Z0 - 5, WALL_X1 + 8, 5, WALL_Z1 + 13, mats.mossTeal, 'plaster');
  g.box(WALL_X0 - 5, FLOOR1, WALL_Z0 - 3, WALL_X1 + 5, FLOOR1, WALL_Z1 + 10, mats.slateLight, 'ashlar');

  // Front +Z wide slate entry steps descending to Y = 0 touching ENV_Z1 = 150
  g.box(74, 0, 138, 114, 5, 141, mats.slateLight, 'ashlar');
  g.box(74, 0, 142, 114, 4, 144, mats.slateMid, 'ashlar');
  g.box(74, 0, 145, 114, 2, 147, mats.slateLight, 'ashlar');
  g.box(74, 0, 148, 114, 1, ENV_Z1, mats.slateMid, 'ashlar');
  // Cheek walls flanking steps
  g.box(71, 0, 131, 73, 8, 146, mats.slateDeep, 'ashlar');
  g.box(115, 0, 131, 117, 8, 146, mats.slateDeep, 'ashlar');
  // Connect lantern pillars & east basin cleanly on plinth
  g.box(63, 0, 131, 73, FLOOR1, 146, mats.slateDeep, 'ashlar');
  g.box(115, 0, 131, 125, FLOOR1, 146, mats.slateDeep, 'ashlar');

  // Rear -Z service steps & mossy stone buttresses touching ENV_Z0 = 18
  g.box(83, 0, 22, 105, 5, 27, mats.slateLight, 'ashlar');
  g.box(83, 0, ENV_Z0, 105, 2, 21, mats.slateMid, 'ashlar');
  for (const bx of [41, 72, 116, 147]) {
    g.box(bx - 4, 0, ENV_Z0, bx + 4, 23, WALL_Z0 - 1, mats.slateDeep, 'ashlar');
    g.box(bx - 4, 23, ENV_Z0, bx + 4, 25, WALL_Z0 - 1, mats.mossBright, 'plaster');
  }

  // Four Corner Symbiotic Bioluminescent Giant Shelf-Mushrooms touching ENV_X0=16 & ENV_X1=173
  g.box(ENV_X0, 0, 28, WALL_X0, FLOOR1 + 2, 44, mats.slateDeep, 'ashlar');
  g.box(ENV_X0, 0, 110, WALL_X0, FLOOR1 + 2, 125, mats.slateDeep, 'ashlar');
  g.box(WALL_X1, 0, 28, ENV_X1, FLOOR1 + 2, 44, mats.slateDeep, 'ashlar');
  g.box(WALL_X1, 0, 110, ENV_X1, FLOOR1 + 2, 125, mats.slateDeep, 'ashlar');

  buildSymbioticMushroomCluster(g, 23, 36, 46, mats);
  buildSymbioticMushroomCluster(g, 23, 118, 41, mats);
  buildSymbioticMushroomCluster(g, 165, 36, 46, mats);
  buildSymbioticMushroomCluster(g, 165, 118, 41, mats);

  // ---------------------------------------------------------------------------
  // 2. DAMP-PROOF FUNGAL-TIMBER & MOSSY-SLATE LODGE SHELL (Y = 7..PLATE)
  // ---------------------------------------------------------------------------
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X1, PLATE, WALL_Z0 + 4, mats.slateMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z1 - 4, WALL_X1, PLATE, WALL_Z1, mats.slateMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X0 + 4, PLATE, WALL_Z1, mats.slateMid, 'ashlar');
  g.box(WALL_X1 - 4, FLOOR1 + 1, WALL_Z0, WALL_X1, PLATE, WALL_Z1, mats.slateMid, 'ashlar');

  // Horizontal moss & fungal-timber stringcourses around all 4 facades
  for (const [by, col, mat] of [
    [20, mats.mossTeal, 'plaster'],
    [23, mats.fungalWoodDark, 'timber'],
    [50, mats.fungalWoodMid, 'timber'],
    [69, mats.fungalWoodDark, 'timber'],
    [PLATE, mats.gillPale, 'plaster'],
  ]) {
    g.box(WALL_X0 - 2, by, WALL_Z0 - 2, WALL_X1 + 2, by + 1, WALL_Z0 + 1, col, mat);
    g.box(WALL_X0 - 2, by, WALL_Z1 - 1, WALL_X1 + 2, by + 1, WALL_Z1 + 2, col, mat);
    g.box(WALL_X0 - 2, by, WALL_Z0 - 2, WALL_X0 + 1, by + 1, WALL_Z1 + 2, col, mat);
    g.box(WALL_X1 - 1, by, WALL_Z0 - 2, WALL_X1 + 2, by + 1, WALL_Z1 + 2, col, mat);
  }

  // ArchitecturalRelief stepped pilasters on all 4 facades
  for (const px of [WALL_X0 + 4, 74, 115, WALL_X1 - 4]) {
    steppedPier(frontStamp, { center: px, base: FLOOR1, spring: PLATE - 4, half: 2, stone: mats.fungalWoodDark, trim: mats.slateLight });
    steppedPier(rearStamp, { center: px, base: FLOOR1, spring: PLATE - 4, half: 2, stone: mats.fungalWoodDark, trim: mats.slateLight });
  }
  for (const pz of [WALL_Z0 + 5, LODGE_MID_Z, WALL_Z1 - 5]) {
    steppedPier(leftStamp, { center: pz, base: FLOOR1, spring: PLATE - 4, half: 2, stone: mats.fungalWoodDark, trim: mats.slateLight });
    steppedPier(rightStamp, { center: pz, base: FLOOR1, spring: PLATE - 4, half: 2, stone: mats.fungalWoodDark, trim: mats.slateLight });
  }

  // Alternating stone corner quoins on all 4 corners
  for (let qy = FLOOR1 + 2; qy < PLATE - 4; qy += 6) {
    const qCol = ((qy >> 1) % 2 === 0) ? mats.slateLight : mats.slateDeep;
    for (const [qx, qz] of [
      [WALL_X0 - 2, WALL_Z0 - 2],
      [WALL_X1 - 1, WALL_Z0 - 2],
      [WALL_X0 - 2, WALL_Z1 - 1],
      [WALL_X1 - 1, WALL_Z1 - 1],
    ]) {
      g.box(qx, qy, qz, qx + 3, qy + 3, qz + 3, qCol, 'ashlar');
    }
  }

  // Moulded timber eave corbel brackets under the mushroom gill ring
  for (let ex = WALL_X0 + 8; ex <= WALL_X1 - 8; ex += 14) {
    g.box(ex - 1, PLATE - 4, WALL_Z1 + 1, ex + 1, PLATE - 1, WALL_Z1 + 3, mats.fungalWoodDark, 'timber');
    g.box(ex - 1, PLATE - 4, WALL_Z0 - 3, ex + 1, PLATE - 1, WALL_Z0 - 1, mats.fungalWoodDark, 'timber');
  }
  for (let ez = WALL_Z0 + 10; ez <= WALL_Z1 - 10; ez += 14) {
    g.box(WALL_X0 - 3, PLATE - 4, ez - 1, WALL_X0 - 1, PLATE - 1, ez + 1, mats.fungalWoodDark, 'timber');
    g.box(WALL_X1 + 1, PLATE - 4, ez - 1, WALL_X1 + 3, PLATE - 1, ez + 1, mats.fungalWoodDark, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 3. +Z TIMBER-ARCHED REFUGE PORTAL & -Z AIRLOCK DOORWAY
  // ---------------------------------------------------------------------------
  // Carve wide passable +Z portal (X = 80..109, Y = FLOOR1+1..FLOOR1+38, ZERO glass)
  for (let dx = -15; dx <= 14; dx += 1) {
    const h = 29 + Math.floor(Math.sqrt(Math.max(0, 225 - dx * dx)) * 0.62);
    g.clearBox(CX + dx, FLOOR1 + 1, WALL_Z1 - 5, CX + dx, FLOOR1 + h, WALL_Z1 + 5);
  }
  g.box(76, FLOOR1 + 1, WALL_Z1 - 1, 79, FLOOR1 + 40, WALL_Z1 + 3, mats.fungalWoodMid, 'timber');
  g.box(110, FLOOR1 + 1, WALL_Z1 - 1, 113, FLOOR1 + 40, WALL_Z1 + 3, mats.fungalWoodMid, 'timber');
  // Grand ArchitecturalRelief stone & brass arch ring crowning the main +Z portal
  archRing(frontStamp, {
    center: CX,
    spring: FLOOR1 + 29,
    radius: 15,
    thickness: 3,
    depth: 3,
    stone: mats.slateLight,
    joint: mats.fungalWoodDark,
    key: mats.brassWarm,
  });
  // Glowing cyan spore-ward bar inlaid above doorway
  g.box(87, FLOOR1 + 41, WALL_Z1 + 2, 102, FLOOR1 + 43, WALL_Z1 + 3, mats.sporeCyan, 'emissive_rune');
  // Central bronze axle mounting for FAN_NODE above portal
  g.box(CX - 2, 58, WALL_Z1, CX + 2, 62, FAN_GZ, mats.bronzeDark, 'metal');

  // Carve rear -Z airlock service doorway (X = 86..104, Y = FLOOR1+1..FLOOR1+32)
  g.clearBox(86, FLOOR1 + 1, WALL_Z0 - 4, 104, FLOOR1 + 32, WALL_Z0 + 6);
  g.box(83, FLOOR1 + 1, WALL_Z0 - 2, 85, FLOOR1 + 34, WALL_Z0 + 2, mats.fungalWoodDark, 'timber');
  g.box(105, FLOOR1 + 1, WALL_Z0 - 2, 107, FLOOR1 + 34, WALL_Z0 + 2, mats.fungalWoodDark, 'timber');
  archRing(rearStamp, {
    center: CX,
    spring: FLOOR1 + 29,
    radius: 9,
    thickness: 2,
    depth: 2,
    stone: mats.slateLight,
    joint: mats.fungalWoodDark,
    key: mats.brassWarm,
  });

  // ---------------------------------------------------------------------------
  // 4. RECESSED GLAZED EXPEDITION WINDOWS (8 glassPanes + archRing hoods)
  // ---------------------------------------------------------------------------
  for (const wx of [54, 134]) {
    addFungalTimberWindow(g, frontStamp, paneRecords, mats, {
      face: 'front',
      plane: WALL_Z1,
      centerU: wx,
      y0: 28,
      halfW: 6,
      height: 18,
    });
    addFungalTimberWindow(g, rearStamp, paneRecords, mats, {
      face: 'rear',
      plane: WALL_Z0,
      centerU: wx,
      y0: 28,
      halfW: 6,
      height: 18,
    });
  }
  for (const wz of [56, 100]) {
    addFungalTimberWindow(g, leftStamp, paneRecords, mats, {
      face: 'left',
      plane: WALL_X0,
      centerU: wz,
      y0: 28,
      halfW: 6,
      height: 18,
    });
    addFungalTimberWindow(g, rightStamp, paneRecords, mats, {
      face: 'right',
      plane: WALL_X1,
      centerU: wz,
      y0: 28,
      halfW: 6,
      height: 18,
    });
  }

  // ---------------------------------------------------------------------------
  // 5. GIANT BIOLUMINESCENT MUSHROOM-CAP DOME ROOF & STOVE CHIMNEY (Y = 75..138)
  // ---------------------------------------------------------------------------
  // Glowing cyan bioluminescent under-eave gill ring (Y = 75..77)
  for (let dz = -56; dz <= 56; dz += 1) {
    for (let dx = -69; dx <= 69; dx += 1) {
      if (inEllipseOct(dx, dz, 69, 56) && !inEllipseOct(dx, dz, 56, 44)) {
        const isGlowRib = ((Math.abs(dx) + Math.abs(dz)) % 14) < 3;
        g.box(
          CX + dx,
          75,
          LODGE_MID_Z + dz,
          CX + dx,
          77,
          LODGE_MID_Z + dz,
          isGlowRib ? mats.sporeCyan : mats.gillPale,
          isGlowRib ? 'emissive_rune' : 'plaster'
        );
      }
    }
  }
  // Stepped indigo-violet mushroom-cap dome (18 steps x 3v = 54v -> Y = 78..131)
  const capSteps = 18;
  const stepRadii = [];
  for (let s = 0; s < capSteps; s += 1) {
    const t = s / (capSteps - 1);
    const curve = Math.sqrt(Math.max(0.06, 1 - t * t * 0.92));
    stepRadii.push([Math.max(10, Math.round(72 * curve)), Math.max(10, Math.round(59 * curve))]);
  }
  for (let s = 0; s < capSteps; s += 1) {
    const gy0 = 78 + s * 3;
    const gy1 = gy0 + 2;
    const [rx, rz] = stepRadii[s];
    const nextR = s + 1 < capSteps ? stepRadii[s + 1] : [0, 0];
    const rxIn = Math.max(0, Math.min(rx - 7, nextR[0] - 5));
    const rzIn = Math.max(0, Math.min(rz - 7, nextR[1] - 5));
    const capCol = s < 4 ? mats.capIndigoDeep : (s % 3 === 0 ? mats.capVioletLight : mats.capVioletMid);
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if (inEllipseOct(dx, dz, rx, rz) && (s >= capSteps - 2 || !inEllipseOct(dx, dz, rxIn, rzIn))) {
          g.box(CX + dx, gy0, LODGE_MID_Z + dz, CX + dx, gy1, LODGE_MID_Z + dz, capCol, 'plaster');
        }
      }
    }
  }
  // Luminous cyan bioluminescent cap-spots flush-inlaid into the outer mushroom dome surface
  for (const [sx, sy, sz] of [
    [CX - 45, 97, LODGE_MID_Z + 37],
    [CX + 45, 97, LODGE_MID_Z + 37],
    [CX - 45, 97, LODGE_MID_Z - 37],
    [CX + 45, 97, LODGE_MID_Z - 37],
    [CX, 113, LODGE_MID_Z + 42],
    [CX, 113, LODGE_MID_Z - 42],
  ]) {
    g.box(sx - 2, sy, sz - 2, sx + 2, sy + 3, sz + 2, mats.sporeCyan, 'emissive_rune');
  }
  // Crown pedestal atop dome supporting SPINNER_NODE (Y = 131..133)
  g.box(CX - 4, 131, LODGE_MID_Z - 4, CX + 4, 133, LODGE_MID_Z + 4, mats.bronzeDark, 'metal');

  // Rear-East Damp-Proof Drying Stove Chimney with Corbeled Crown (X = 146..156, Z = 33..43, Y = 0..138)
  g.box(146, 0, 33, 156, 77, 43, mats.slateDeep, 'ashlar');
  g.box(147, 78, 34, 155, 134, 42, mats.slateMid, 'ashlar');
  g.box(146, 108, 33, 156, 110, 43, mats.ironDark, 'metal');
  g.box(145, 132, 32, 157, 134, 44, mats.slateLight, 'ashlar');
  g.box(144, 135, 31, 158, 138, 45, mats.bronzeDark, 'metal');
  g.clearBox(149, 110, 36, 153, 138, 40);

  // ---------------------------------------------------------------------------
  // 6. INTERIOR: DRYING STOVE, HERBALIST ANTIDOTE TABLE, BUNKS & DEW BASIN
  // ---------------------------------------------------------------------------
  // Rear-East Damp-Proof Drying Stove
  g.box(131, FLOOR1 + 1, 36, 146, FLOOR1 + 20, 49, mats.slateDeep, 'ashlar');
  g.clearBox(134, FLOOR1 + 2, 40, 142, FLOOR1 + 13, 50);
  g.box(136, FLOOR1 + 2, 41, 141, FLOOR1 + 6, 45, mats.stoveEmber, 'emissive_glow');
  g.box(137, FLOOR1 + 6, 42, 140, FLOOR1 + 9, 44, mats.lampAmber, 'emissive_glow');

  // Central Herbalist Antidote Workbench
  g.box(87, FLOOR1 + 1, 69, 102, FLOOR1 + 10, 79, mats.fungalWoodMid, 'timber');
  g.box(90, FLOOR1 + 11, 72, 92, FLOOR1 + 14, 74, mats.sporeCyan, 'emissive_rune');
  g.box(96, FLOOR1 + 11, 72, 100, FLOOR1 + 13, 77, mats.brassWarm, 'metal');

  // West Expedition Bunk Beds & Supply Chests
  g.box(41, FLOOR1 + 1, 46, 56, FLOOR1 + 9, 61, mats.fungalWoodDark, 'timber');
  g.box(42, FLOOR1 + 10, 47, 55, FLOOR1 + 11, 60, mats.brassWarm, 'metal');
  g.box(41, FLOOR1 + 1, 69, 56, FLOOR1 + 8, 92, mats.fungalWoodMid, 'timber');
  g.box(42, FLOOR1 + 9, 72, 55, FLOOR1 + 10, 90, mats.bunkCloth, 'plaster');

  // East Front Terrace Dew-Collector & Spore-Filter Basin (DRY cavity for waterLayout v2!)
  g.box(BASIN.x0 - 3, FLOOR1 + 1, BASIN.z0 - 3, BASIN.x1 + 3, BASIN.rimVox, BASIN.z1 + 3, mats.slateDeep, 'ashlar');
  g.box(BASIN.x0 - 3, BASIN.rimVox, BASIN.z0 - 3, BASIN.x1 + 3, BASIN.rimVox, BASIN.z1 + 3, mats.mossBright, 'plaster');
  g.clearBox(BASIN.x0, BASIN.bottomVox + 1, BASIN.z0, BASIN.x1, BASIN.rimVox, BASIN.z1);
  g.box(BASIN.x0, FLOOR1 + 1, BASIN.z0, BASIN.x1, BASIN.bottomVox, BASIN.z1, mats.slateMid, 'ashlar');
  // Fungal-leaf eave dew conduit spout on East front wall
  g.box(140, 18, WALL_Z1 - 1, 145, 23, WALL_Z1 + 1, mats.mossTeal, 'plaster');
  g.box(141, 19, WALL_Z1 + 1, 144, 22, WALL_Z1 + 3, mats.gillPale, 'plaster');

  // ---------------------------------------------------------------------------
  // 7. FRONT WARM AMBER EXPEDITION LANTERN PILLARS, CURTAIN BARS & SIGN BRACKET
  // ---------------------------------------------------------------------------
  buildWarmLanternPost(g, 68, 142, mats);
  buildWarmLanternPost(g, 120, 142, mats);

  // Curtain & banner mounting crossbars
  for (const bx of [74, 114]) {
    g.box(bx - 4, 56, WALL_Z1 + 1, bx + 4, 58, WALL_Z1 + 5, mats.fungalWoodDark, 'timber');
  }
  for (const bx of [44, 145]) {
    g.box(bx - 4, 59, WALL_Z1 + 1, bx + 4, 60, WALL_Z1 + 4, mats.fungalWoodDark, 'timber');
  }
  for (const bx of [69, 119]) {
    g.box(bx - 4, 56, WALL_Z0 - 4, bx + 4, 58, WALL_Z0 - 1, mats.fungalWoodDark, 'timber');
  }

  // Hanging Expedition Camp Sign Bracket on +Z West Porch Post
  g.box(70, 46, WALL_Z1 + 1, 73, 49, SIGN_GZ + 1, mats.fungalWoodDark, 'timber');
  g.box(70, 42, WALL_Z1 + 1, 73, 45, WALL_Z1 + 4, mats.brassWarm, 'metal');

  return g;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildRearDoorSubGrid() {
  const sg = new VoxelCraftGrid(sc(15), sc(24), sc(4), { voxelSizeMeters: VS });
  const woodDark = paint('timber', PAL.fungalWoodDark);
  const woodMid = paint('timber', PAL.fungalWoodMid);
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const brassWarm = paint('metal', PAL.brassWarm);

  sg.box(0, 0, 1, sg.dimX - 1, sg.dimY - 1, sg.dimZ - 2, woodMid, 'timber');
  for (const y of [3, 14, 26]) {
    sg.box(0, y, 0, sg.dimX - 1, y + 1, sg.dimZ - 1, bronzeDark, 'metal');
  }
  sg.box(0, 0, 0, 1, sg.dimY - 1, sg.dimZ - 1, woodDark, 'timber');
  sg.box(sg.dimX - 2, 0, 0, sg.dimX - 1, sg.dimY - 1, sg.dimZ - 1, woodDark, 'timber');
  sg.box(13, 14, 0, 14, 17, sg.dimZ - 1, brassWarm, 'metal');
  return sg;
}

function buildFilterFanSubGrid() {
  const dim = sc(12); // 15
  const sg = new VoxelCraftGrid(dim, dim, sc(4), { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const brassWarm = paint('metal', PAL.brassWarm);
  const gillPale = paint('plaster', PAL.gillPale);
  const c = (dim - 1) * 0.5;

  for (let x = 0; x < dim; x += 1) {
    for (let y = 0; y < dim; y += 1) {
      const dx = x - c;
      const dy = y - c;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r <= 2.3) {
        sg.box(x, y, 0, x, y, sg.dimZ - 1, bronzeDark, 'metal');
      } else if (r >= 5.3 && r <= 7.2) {
        sg.box(x, y, 1, x, y, sg.dimZ - 2, brassWarm, 'metal');
      } else if (r < 5.3 && (Math.abs(dx) < 1.4 || Math.abs(dy) < 1.4)) {
        sg.box(x, y, 1, x, y, sg.dimZ - 2, gillPale, 'plaster');
      }
    }
  }
  return sg;
}

function buildDewSpinnerSubGrid() {
  const sg = new VoxelCraftGrid(13, 13, 13, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const brassWarm = paint('metal', PAL.brassWarm);
  const gillPale = paint('plaster', PAL.gillPale);

  sg.box(5, 0, 5, 7, 12, 7, bronzeDark, 'metal');
  sg.box(1, 6, 5, 11, 8, 7, brassWarm, 'metal');
  sg.box(5, 6, 1, 7, 8, 11, brassWarm, 'metal');
  sg.box(1, 4, 5, 3, 6, 7, gillPale, 'plaster');
  sg.box(9, 4, 5, 11, 6, 7, gillPale, 'plaster');
  sg.box(5, 4, 1, 7, 6, 3, gillPale, 'plaster');
  sg.box(5, 4, 9, 7, 6, 11, gillPale, 'plaster');
  return sg;
}

function buildCampSignSubGrid() {
  const sg = new VoxelCraftGrid(13, 14, 5, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const woodDark = paint('timber', PAL.fungalWoodDark);
  const bannerEmerald = paint('plaster', PAL.bannerEmerald);
  const brassWarm = paint('metal', PAL.brassWarm);

  sg.box(3, 11, 1, 4, 13, 3, bronzeDark, 'metal');
  sg.box(8, 11, 1, 9, 13, 3, bronzeDark, 'metal');
  sg.box(1, 0, 1, 11, 10, 3, woodDark, 'timber');
  sg.box(2, 1, 1, 10, 9, 3, bannerEmerald, 'plaster');
  sg.box(5, 2, 1, 7, 8, 3, brassWarm, 'metal');
  sg.box(4, 5, 1, 8, 6, 3, brassWarm, 'metal');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(
    `${entryId}__${nodeName}`,
    subGrid,
    { roughness: 0.60, metalness: 0.30, groundOffsetY: 0, lodLevel }
  );
  const buffers = subHandle.object3D?.buffers ?? [];
  for (const buf of buffers) {
    buf.materialKey = nodeName;
    buf.name = nodeName;
  }
  const [px, py, pz] = worldPos;
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    isBone: true,
    type: 'Group',
    name: nodeName,
    position: new Vector3(px, py, pz),
    pivot: Object.freeze([...pivotLocal]),
    rotation: new Euler(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers,
    children: [],
    userData: Object.freeze({
      kineticNode: nodeName,
      localVoxelBounds: Object.freeze([subGrid.dimX, subGrid.dimY, subGrid.dimZ]),
    }),
  };
  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(childGroup);
}

// =============================================================================
// EXPORTED LAZY BUILD ENTRYPOINT
// =============================================================================


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "spore_dew_filter_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 223,
    spillRimY: 0.875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "spore_dew_filter_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.9688,
          y: 0.875,
          z: 3.1563,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2,
      }),
      Object.freeze({
        id: "spore_dew_filter_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.9688,
          y: 1.025,
          z: 3.0563,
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
    id: "spore_dew_filter_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 2.9688,
      y: 1.125,
      z: 3.1563,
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
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const lodLevel = effectiveCtx.lodLevel;
  const paneRecords = [];
  const g = buildSporeLodgeGrid(paneRecords);

  const rearDoorGrid = buildRearDoorSubGrid();
  const fanGrid = buildFilterFanSubGrid();
  const spinnerGrid = buildDewSpinnerSubGrid();
  const signGrid = buildCampSignSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(rearDoorGrid, REAR_DOOR_NODE);
  ctx?.inspectGrid?.(fanGrid, FAN_NODE);
  ctx?.inspectGrid?.(spinnerGrid, SPINNER_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(74), toLocalY(45), toLocalZ(WALL_Z1 + 5.2)]),
      size: Object.freeze([0.64, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.curtainTeal,
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(114), toLocalY(45), toLocalZ(WALL_Z1 + 5.2)]),
      size: Object.freeze([0.64, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.curtainTeal,
      amplitude: 0.09,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(44), toLocalY(47), toLocalZ(WALL_Z1 + 4.2)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.09,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(145), toLocalY(47), toLocalZ(WALL_Z1 + 4.2)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.09,
      phase: 2.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(69), toLocalY(45), toLocalZ(WALL_Z0 - 4.2)]),
      size: Object.freeze([0.60, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.curtainTeal,
      amplitude: 0.09,
      phase: 2.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(119), toLocalY(45), toLocalZ(WALL_Z0 - 4.2)]),
      size: Object.freeze([0.60, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.curtainTeal,
      amplitude: 0.09,
      phase: 3.5,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.16,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes: Object.freeze(paneRecords),
    clothParts,
    kineticParts,
  });

  // Attach 4 separable kinetic submeshes (local pivot centered, ZERO double offset)
  attachKineticChild(
    handle,
    REAR_DOOR_NODE,
    rearDoorGrid,
    [toLocalX(REAR_DOOR_GX + 9.5), toLocalY(REAR_DOOR_GY), toLocalZ(REAR_DOOR_GZ)],
    [toLocalX(REAR_DOOR_GX), toLocalY(REAR_DOOR_GY), toLocalZ(REAR_DOOR_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    FAN_NODE,
    fanGrid,
    [toLocalX(FAN_GX), toLocalY(FAN_GY), toLocalZ(FAN_GZ)],
    [toLocalX(FAN_GX), toLocalY(FAN_GY + 8), toLocalZ(FAN_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SPINNER_NODE,
    spinnerGrid,
    [toLocalX(SPINNER_GX), toLocalY(SPINNER_GY), toLocalZ(SPINNER_GZ)],
    [toLocalX(SPINNER_GX), toLocalY(SPINNER_GY), toLocalZ(SPINNER_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SIGN_NODE,
    signGrid,
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY), toLocalZ(SIGN_GZ)],
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY + 14), toLocalZ(SIGN_GZ)],
    lodLevel
  );

  return handle;
}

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
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.875,8.75,8.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":3.95,"hz":3.35,"floorY":0,"ceiling":7.4375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
