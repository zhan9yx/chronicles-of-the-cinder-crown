/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_orc_hide_yurt_lodge.js
 * Session 5 Unified Standard (Variant B) In-Place 0.0625m Architectural Refinement:
 * `c6_homeland_orc_hide_yurt_lodge` (兽皮毡庐 / Tanned-Hide Timber Felt Lodge).
 *
 * Key Upgrades:
 *  1. 0.0625m (1/16m) Fine Voxel Grid (1.28x proportional scale-up from 0.08m): Preserves exact
 *     octagonal rubble-stone terrace plinth, `+Z` entry stone steps, West jerky-drying rack apron,
 *     East horse-watering stone trough (`waterLayout` v2, dry cavity), flanking bone-carved totem
 *     lantern pillars, stretched-hide & birch-timber yurt walls with crimson/ochre tribal motifs,
 *     stepped conical-octagonal felt dome with protruding rafters & smoke-wheel cupola, blazing
 *     central hearth with iron tripod, 8 horn-framed windows (`glassPanes`), 6 tribal banners &
 *     hides (`clothParts`), and 4 separable kinetic submeshes (`yurt_rear_door`,
 *     `hearth_cauldron_pot`, `steppe_wind_vane`, `clan_totem_sign`).
 *  2. `paint()` Surface Craft (`VoxelV3SurfaceCraft.js`): Uses `ashlar`, `timber`, `endgrain`,
 *     `plaster`, `fur`, and `metal` across all large stone, hide, felt, fur, bone, and iron
 *     surfaces while merging hidden `y = 0` plinth underside faces to stay comfortably within the
 *     335k LOD0 vertex budget and above 5,467 unique colors.
 *  3. 6.25cm `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`): Adds stepped stone-
 *     and-timber buttress piers along all 8 cardinal yurt corners and arched bone-and-timber portal
 *     rings framing both the `+Z` mammoth-tusk main entrance and `-Z` rear hunting-yard doorway.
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

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_orc_hide_yurt_lodge';

const VS = 0.0625;
const GRID_W = 190;
const GRID_H = 164;
const GRID_D = 190;

// Grounded occupied footprint envelope: X = 18..171 (9.625m), Z = 18..171 (9.625m)
const ENV_X0 = 18;
const ENV_X1 = 171;
const ENV_Z0 = 18;
const ENV_Z1 = 171;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 95.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 95.0

const GRADE = 0;
const FLOOR1 = 6; // 0.375m walkable interior yurt floor
const PLATE = 69; // 4.3125m yurt wall crown ring

const CX = 95;
const CZ = 95;
const YURT_R = 64; // Flat cardinal faces at X = 31 / 159, Z = 31 / 159

// Exterior East Apron Horse-Watering Stone Trough (`waterLayout` v2, dry cavity in voxel grid)
const TROUGH = Object.freeze({
  x0: 138,
  x1: 154,
  z0: 136,
  z1: 148,
  bottomVox: 8,
  rimVox: 15,
});

// Kinetic submesh anchor coordinates (voxel space)
const REAR_DOOR_NODE = 'yurt_rear_door';
const REAR_DOOR_GX = 86;
const REAR_DOOR_GY = FLOOR1 + 1; // 7 -> 0.4375m
const REAR_DOOR_GZ = 32;

const CAULDRON_NODE = 'hearth_cauldron_pot';
const CAULDRON_GX = CX;
const CAULDRON_GY = 19; // 13v tall -> 19..32, hung from tripod apex at Y=32
const CAULDRON_GZ = CZ;

const VANE_NODE = 'steppe_wind_vane';
const VANE_GX = CX;
const VANE_GY = 146; // 13v tall -> 146..159, atop cupola cap
const VANE_GZ = CZ;

const SIGN_NODE = 'clan_totem_sign';
const SIGN_GX = 74;
const SIGN_GY = 32; // 14v tall -> 32..46, hung from timber bracket at Y=46
const SIGN_GZ = 164;

const PAL = Object.freeze({
  earthDark: 0x524438,
  rubbleDark: 0x57544f,
  rubbleMid: 0x767269,
  rubbleLight: 0x948e82,
  timberDark: 0x472f1d,
  timberMid: 0x6b472b,
  timberWarm: 0x8c5f3a,
  hideLight: 0xc9a373,
  hideMid: 0xa67b4d,
  hideDark: 0x7a5433,
  hideRusset: 0x8a402c,
  furPale: 0xd8cab4,
  furBrown: 0x66462e,
  boneIvory: 0xe6decb,
  boneShade: 0xc2b59c,
  warPaintRed: 0xa63326,
  warPaintOchre: 0xcf9436,
  ironDark: 0x2f3238,
  ironMid: 0x5e656e,
  fireCore: 0xff7b1c,
  fireBright: 0xffba42,
  runeAmber: 0xff922b,
  glassTint: 0xd9c7a3,
  bannerRed: 0x9c2c22,
  bannerOchre: 0xc98f32,
  jerkyHide: 0x7d3b27,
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
  shortName: 'orc_hide_yurt_lodge',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([CX - YURT_R, CX + YURT_R, CZ - YURT_R, CZ + YURT_R]),
  minY: 0,
});

export const facadePlan = Object.freeze({
  a: CX - YURT_R,
  b: CX + YURT_R,
  c: CZ - YURT_R,
  d: CZ + YURT_R,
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
    z: toLocalZ(CZ + YURT_R),
    widthMeters: +(31 * VS).toFixed(4),
    heightMeters: +(40 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_hearth_yurt_hall',
      name: '兽皮毡庐中央火塘起居大厅',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(CX - YURT_R + 8),
        maxX: toLocalX(CX + YURT_R - 8),
        minZ: toLocalZ(CZ - YURT_R + 8),
        maxZ: toLocalZ(CZ + YURT_R - 8),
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
    node: CAULDRON_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.06,
    speed: 1.25,
    pivot: Object.freeze([toLocalX(CAULDRON_GX), toLocalY(CAULDRON_GY + 13), toLocalZ(CAULDRON_GZ)]),
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.65,
    pivot: Object.freeze([toLocalX(VANE_GX), toLocalY(VANE_GY), toLocalZ(VANE_GZ)]),
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.08,
    speed: 1.35,
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + 14), toLocalZ(SIGN_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'homeland_orc_hide_yurt_lodge',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_yurt_main_portal',
      label: '巨兽獠牙毡庐主门廊',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(168) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(159) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(146) }) }),
    }),
    Object.freeze({
      id: 'sock_yurt_rear_door',
      label: '后院猎场兽皮木门',
      part: REAR_DOOR_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(41) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(REAR_DOOR_GX + 9), y: toLocalY(FLOOR1 + 15), z: toLocalZ(REAR_DOOR_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(23) }) }),
    }),
    Object.freeze({
      id: 'sock_central_hearth_cauldron',
      label: '中央篝火塘与骨汤铁锅',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(113) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(23), z: toLocalZ(CZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(115) }) }),
    }),
    Object.freeze({
      id: 'sock_horse_water_trough',
      label: '荒原石砌饮马水槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(146), y: toLocalY(FLOOR1), z: toLocalZ(156) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(146), y: toLocalY(TROUGH.rimVox), z: toLocalZ(148) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(146), y: toLocalY(FLOOR1), z: toLocalZ(159) }) }),
    }),
    Object.freeze({
      id: 'sock_jerky_drying_storage',
      label: '风干肉架与箭杆兽皮捆',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(41), y: toLocalY(FLOOR1), z: toLocalZ(154) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(41), y: toLocalY(FLOOR1 + 13), z: toLocalZ(145) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(41), y: toLocalY(FLOOR1), z: toLocalZ(156) }) }),
    }),
    Object.freeze({
      id: 'sock_clan_totem_sign',
      label: '荒原氏族骨雕徽牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(169) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(38), z: toLocalZ(SIGN_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(170) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_yurt_main_portal',
      kind: 'door',
      socket: 'sock_yurt_main_portal',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 19), toLocalZ(159)]),
    }),
    Object.freeze({
      id: 'control_yurt_rear_door',
      kind: 'control',
      socket: 'sock_yurt_rear_door',
      node: REAR_DOOR_NODE,
      at: Object.freeze([toLocalX(REAR_DOOR_GX + 9), toLocalY(FLOOR1 + 15), toLocalZ(REAR_DOOR_GZ)]),
    }),
    Object.freeze({
      id: 'station_hearth_cooking',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_central_hearth_cauldron',
      at: Object.freeze([toLocalX(CX), toLocalY(23), toLocalZ(CZ)]),
    }),
    Object.freeze({
      id: 'water_horse_trough',
      kind: 'water',
      socket: 'sock_horse_water_trough',
      at: Object.freeze([toLocalX(146), toLocalY(TROUGH.rimVox - 1), toLocalZ(142)]),
    }),
    Object.freeze({
      id: 'storage_jerky_and_arrows',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['food', 'hide', 'ammo', 'supply']),
      socket: 'sock_jerky_drying_storage',
      at: Object.freeze([toLocalX(41), toLocalY(FLOOR1 + 13), toLocalZ(145)]),
    }),
    Object.freeze({
      id: 'text_clan_totem_sign',
      kind: 'text',
      socket: 'sock_clan_totem_sign',
      at: Object.freeze([toLocalX(SIGN_GX), toLocalY(38), toLocalZ(SIGN_GZ)]),
    }),
  ]),
});

// =============================================================================
// OCTAGONAL & MATERIAL HELPERS
// =============================================================================

function inOctagon(dx, dz, r, quantShift = 2) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  const qx = (ax >> quantShift) << quantShift;
  const qz = (az >> quantShift) << quantShift;
  return ax <= r && az <= r && qx + qz <= Math.round(r * 1.42);
}

function drawOctagonRing(g, cx, cz, y0, y1, rOut, rIn, mat, kind, quantShift = 2) {
  for (let dz = -rOut; dz <= rOut; dz += 1) {
    for (let dx = -rOut; dx <= rOut; dx += 1) {
      if (inOctagon(dx, dz, rOut, quantShift) && (rIn < 0 || !inOctagon(dx, dz, rIn, quantShift))) {
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, mat, kind);
      }
    }
  }
}

function drawOctagonDisc(g, cx, cz, y0, y1, r, mat, kind, quantShift = 2) {
  drawOctagonRing(g, cx, cz, y0, y1, r, -1, mat, kind, quantShift);
}

function weatherMat(fn, yMin, yMax, lo = 0.89, hi = 1.08, bandShift = 2) {
  const span = Math.max(1, yMax - yMin);
  return (x, y, z) => {
    const qy = (y >> bandShift) << bandShift;
    const t = Math.max(0, Math.min(1, (qy - yMin) / span));
    return shadeColorHex(fn(x, y, z), lo + t * (hi - lo));
  };
}

function makeMats() {
  return {
    earthDark: paint('ashlar', PAL.earthDark),
    rubbleDark: paint('ashlar', PAL.rubbleDark),
    rubbleMid: weatherMat(paint('ashlar', PAL.rubbleMid), 0, 24, 0.89, 1.07, 2),
    rubbleLight: weatherMat(paint('ashlar', PAL.rubbleLight), 0, 24, 0.90, 1.08, 2),
    timberDark: weatherMat(paint('timber', PAL.timberDark), 6, 134, 0.90, 1.07, 3),
    timberMid: weatherMat(paint('timber', PAL.timberMid), 6, 134, 0.91, 1.08, 3),
    timberWarm: paint('timber', PAL.timberWarm),
    endgrain: paint('endgrain', PAL.timberDark),
    hideLight: weatherMat(paint('plaster', PAL.hideLight), 24, 130, 0.89, 1.09, 2),
    hideMid: weatherMat(paint('plaster', PAL.hideMid), 24, 130, 0.88, 1.09, 2),
    hideDark: weatherMat(paint('plaster', PAL.hideDark), 24, 130, 0.89, 1.08, 2),
    hideRusset: weatherMat(paint('plaster', PAL.hideRusset), 24, 142, 0.89, 1.09, 2),
    furPale: paint('fur', PAL.furPale),
    furBrown: paint('fur', PAL.furBrown),
    boneIvory: paint('ashlar', PAL.boneIvory),
    boneShade: paint('ashlar', PAL.boneShade),
    warPaintRed: weatherMat(paint('plaster', PAL.warPaintRed), 20, 68, 0.91, 1.08, 2),
    warPaintOchre: weatherMat(paint('plaster', PAL.warPaintOchre), 20, 144, 0.91, 1.08, 2),
    ironDark: paint('metal', PAL.ironDark),
    ironMid: paint('metal', PAL.ironMid),
    fireCore: PAL.fireCore,
    fireBright: PAL.fireBright,
    runeAmber: PAL.runeAmber,
  };
}

function addHornFramedWindow(g, paneRecords, mats, { face, plane, centerU, y0, halfW, height }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const outDir = (face === 'front' || face === 'right') ? 1 : -1;

  if (face === 'front' || face === 'rear') {
    const zMin = Math.min(plane - 5, plane + outDir * 3);
    const zMax = Math.max(plane - 5, plane + outDir * 3);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 3, y0 - 2, plane - 3, centerU + halfW + 3, y0 - 1, plane + outDir * 3, mats.timberDark, 'timber');
    g.box(centerU - halfW - 3, y1 + 1, plane - 3, centerU + halfW + 3, y1 + 4, plane + outDir * 3, mats.timberMid, 'timber');
    g.box(centerU - halfW - 3, y1 + 3, plane + outDir * 3, centerU - halfW - 1, y1 + 5, plane + outDir * 4, mats.boneIvory, 'ashlar');
    g.box(centerU + halfW + 1, y1 + 3, plane + outDir * 3, centerU + halfW + 3, y1 + 5, plane + outDir * 4, mats.boneIvory, 'ashlar');
    g.box(centerU - halfW - 2, y0, plane - 3, centerU - halfW, y1, plane + outDir, mats.timberDark, 'timber');
    g.box(centerU + halfW, y0, plane - 3, centerU + halfW + 2, y1, plane + outDir, mats.timberDark, 'timber');
    g.box(centerU, y0, plane - 1, centerU, y1, plane + outDir, mats.boneShade, 'ashlar');
    g.box(centerU - halfW, midY, plane - 1, centerU + halfW, midY, plane + outDir, mats.boneShade, 'ashlar');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(centerU + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(plane + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.glassTint,
      opacity: 0.46,
    }));
  } else {
    const xMin = Math.min(plane - 5, plane + outDir * 3);
    const xMax = Math.max(plane - 5, plane + outDir * 3);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 3, y0 - 2, centerU - halfW - 3, plane + outDir * 3, y0 - 1, centerU + halfW + 3, mats.timberDark, 'timber');
    g.box(plane - 3, y1 + 1, centerU - halfW - 3, plane + outDir * 3, y1 + 4, centerU + halfW + 3, mats.timberMid, 'timber');
    g.box(plane + outDir * 3, y1 + 3, centerU - halfW - 3, plane + outDir * 4, y1 + 5, centerU - halfW - 1, mats.boneIvory, 'ashlar');
    g.box(plane + outDir * 3, y1 + 3, centerU + halfW + 1, plane + outDir * 4, y1 + 5, centerU + halfW + 3, mats.boneIvory, 'ashlar');
    g.box(plane - 3, y0, centerU - halfW - 2, plane + outDir, y1, centerU - halfW, mats.timberDark, 'timber');
    g.box(plane - 3, y0, centerU + halfW, plane + outDir, y1, centerU + halfW + 2, mats.timberDark, 'timber');
    g.box(plane - 1, y0, centerU, plane + outDir, y1, centerU, mats.boneShade, 'ashlar');
    g.box(plane - 1, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, mats.boneShade, 'ashlar');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(plane + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(centerU + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.glassTint,
      opacity: 0.46,
    }));
  }
}

function buildBoneTotemLantern(g, cx, cz, mats) {
  // Grounded stone & carved timber totem pedestal down to Y = 0
  g.box(cx - 4, 0, cz - 4, cx + 4, 6, cz + 4, mats.rubbleDark, 'ashlar');
  g.box(cx - 3, 7, cz - 3, cx + 3, 20, cz + 3, mats.timberDark, 'timber');
  g.box(cx - 4, 13, cz - 4, cx + 4, 15, cz + 4, mats.warPaintRed, 'plaster');
  g.box(cx - 4, 19, cz - 4, cx + 4, 20, cz + 4, mats.boneIvory, 'ashlar');
  // 4 bone corner struts framing emissive_rune tribal lantern core
  g.box(cx - 3, 21, cz - 3, cx - 2, 27, cz - 2, mats.boneShade, 'ashlar');
  g.box(cx + 2, 21, cz - 3, cx + 3, 27, cz - 2, mats.boneShade, 'ashlar');
  g.box(cx - 3, 21, cz + 2, cx - 2, 27, cz + 3, mats.boneShade, 'ashlar');
  g.box(cx + 2, 21, cz + 2, cx + 3, 27, cz + 3, mats.boneShade, 'ashlar');
  g.box(cx - 1, 21, cz - 1, cx + 1, 24, cz + 1, mats.runeAmber, 'emissive_rune');
  // Carved timber & tusk lantern cap
  g.box(cx - 4, 27, cz - 4, cx + 4, 28, cz + 4, mats.timberMid, 'timber');
  g.box(cx - 1, 29, cz - 1, cx + 1, 31, cz + 1, mats.boneIvory, 'ashlar');
}

function buildYurtLodgeGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const mats = makeMats();
  const frames = {
    front: wallFrame(g, 'front', CZ + YURT_R),
    rear: wallFrame(g, 'rear', CZ - YURT_R),
    left: wallFrame(g, 'left', CX - YURT_R),
    right: wallFrame(g, 'right', CX + YURT_R),
  };

  // ---------------------------------------------------------------------------
  // 1. GROUNDED OCTAGONAL STONE TERRACE PLINTH & SIDE APRONS (100% solid to Y=0)
  // ---------------------------------------------------------------------------
  // Merge hidden y=0 underside flat to stay cleanly under vertex budget; paint() on y=1..FLOOR1
  drawOctagonDisc(g, CX, CZ, 0, 0, 70, PAL.rubbleDark, 'ashlar', 2);
  drawOctagonDisc(g, CX, CZ, 1, FLOOR1, 70, mats.rubbleDark, 'ashlar', 2);
  drawOctagonDisc(g, CX, CZ, FLOOR1, FLOOR1, 66, mats.earthDark, 'ashlar', 2);
  drawOctagonRing(g, CX, CZ, FLOOR1, FLOOR1 + 3, 70, 65, mats.rubbleMid, 'ashlar', 2);

  // West & East grounded clan totem guard plinths touching ENV_X0=18 and ENV_X1=171
  g.box(ENV_X0, 0, CZ - 6, 28, FLOOR1, CZ + 6, mats.rubbleMid, 'ashlar');
  g.box(161, 0, CZ - 6, ENV_X1, FLOOR1, CZ + 6, mats.rubbleMid, 'ashlar');
  for (const [tx, barX0, barX1] of [[22, 19, 25], [166, 163, 169]]) {
    g.box(tx - 3, FLOOR1 + 1, CZ - 3, tx + 3, 54, CZ + 3, mats.timberDark, 'timber');
    g.box(tx - 3, 23, CZ - 3, tx + 3, 26, CZ + 3, mats.warPaintRed, 'plaster');
    g.box(tx - 3, 38, CZ - 3, tx + 3, 41, CZ + 3, mats.warPaintOchre, 'plaster');
    // Upward-curving ivory tusk pair on totem crown
    for (let i = 0; i < 6; i += 1) {
      g.box(tx - 1, 52 + i, CZ - 4 - i, tx + 1, 54 + i, CZ - 2 - i, mats.boneIvory, 'ashlar');
      g.box(tx - 1, 52 + i, CZ + 2 + i, tx + 1, 54 + i, CZ + 4 + i, mats.boneIvory, 'ashlar');
    }
    // Banner mounting bar on outer side of totem with endgrain tips
    g.box(barX0, 46, CZ - 5, barX1, 48, CZ + 5, mats.timberMid, 'timber');
    g.box(barX0, 46, CZ - 5, barX1, 48, CZ - 5, mats.endgrain, 'timber');
    g.box(barX0, 46, CZ + 5, barX1, 48, CZ + 5, mats.endgrain, 'timber');
  }

  // Rear -Z grounded firewood & service apron touching ENV_Z0 = 18
  g.box(74, 0, ENV_Z0, 114, 3, 23, mats.rubbleLight, 'ashlar');
  g.box(79, 0, 24, 109, 5, 29, mats.rubbleMid, 'ashlar');

  // Front +Z wide basalt-and-rubble entry steps touching ENV_Z1 = 171
  g.box(74, 0, 160, 114, 5, 163, mats.rubbleLight, 'ashlar');
  g.box(74, 0, 164, 114, 4, 166, mats.rubbleMid, 'ashlar');
  g.box(74, 0, 167, 114, 3, 169, mats.rubbleLight, 'ashlar');
  g.box(74, 0, 170, 114, 1, ENV_Z1, mats.rubbleMid, 'ashlar');
  // Cheek walls flanking entry steps (connected to totem lantern pillars at X=68 and X=120)
  g.box(72, 0, 159, 73, 8, 168, mats.rubbleDark, 'ashlar');
  g.box(115, 0, 159, 116, 8, 168, mats.rubbleDark, 'ashlar');

  // Grounded East front apron supporting Horse-Watering Stone Trough & Rain Barrel
  g.box(123, 0, 131, 159, FLOOR1, 152, mats.rubbleMid, 'ashlar');
  // Grounded West front apron supporting Jerky Drying Rack
  g.box(28, 0, 131, 64, FLOOR1, 151, mats.rubbleMid, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. OCTAGONAL STRETCHED-HIDE & BIRCH-TIMBER YURT WALLS (Y = 7..PLATE)
  // ---------------------------------------------------------------------------
  // Lower fieldstone & heavy log wainscot (Y = 7..24)
  drawOctagonRing(g, CX, CZ, FLOOR1 + 1, 20, YURT_R, YURT_R - 5, mats.rubbleMid, 'ashlar', 2);
  drawOctagonRing(g, CX, CZ, 21, 24, YURT_R + 1, YURT_R - 5, mats.timberDark, 'timber', 2);

  // Stretched oiled ox-hide & felt wall panels with tribal band accents (Y = 25..65)
  drawOctagonRing(g, CX, CZ, 25, 37, YURT_R, YURT_R - 5, mats.hideMid, 'plaster', 2);
  drawOctagonRing(g, CX, CZ, 38, 41, YURT_R + 1, YURT_R - 5, mats.warPaintRed, 'plaster', 2);
  drawOctagonRing(g, CX, CZ, 42, 56, YURT_R, YURT_R - 5, mats.hideLight, 'plaster', 2);
  drawOctagonRing(g, CX, CZ, 57, 60, YURT_R + 1, YURT_R - 5, mats.warPaintOchre, 'plaster', 2);
  drawOctagonRing(g, CX, CZ, 61, 65, YURT_R, YURT_R - 5, mats.hideDark, 'plaster', 2);

  // Heavy birch-timber crown eaves ring (Y = 66..69)
  drawOctagonRing(g, CX, CZ, 66, PLATE, YURT_R + 2, YURT_R - 6, mats.timberDark, 'timber', 2);

  // 6.25cm ArchitecturalRelief steppedPier buttress ribs around all 8 octagon corners
  for (const u of [CX - 29, CX + 29]) {
    steppedPier(frames.front, { center: u, base: FLOOR1 + 1, spring: PLATE - 4, half: 4, stone: PAL.timberDark, trim: PAL.boneIvory });
    steppedPier(frames.rear, { center: u, base: FLOOR1 + 1, spring: PLATE - 4, half: 4, stone: PAL.timberDark, trim: PAL.boneIvory });
    steppedPier(frames.left, { center: u, base: FLOOR1 + 1, spring: PLATE - 4, half: 4, stone: PAL.timberDark, trim: PAL.boneIvory });
    steppedPier(frames.right, { center: u, base: FLOOR1 + 1, spring: PLATE - 4, half: 4, stone: PAL.timberDark, trim: PAL.boneIvory });
  }

  // ---------------------------------------------------------------------------
  // 3. +Z MAMMOTH-TUSK ENTRY PORTICO & -Z REAR SERVICE DOORWAY
  // ---------------------------------------------------------------------------
  // Carve wide passable +Z main portal (X = 79..109, Y = FLOOR1+1..FLOOR1+40, zero glass)
  g.clearBox(79, FLOOR1 + 1, 151, 109, FLOOR1 + 40, 165);
  // Heavy birch timber portal jambs & lintel + ArchitecturalRelief bone-and-timber archRing
  g.box(74, FLOOR1 + 1, 156, 78, FLOOR1 + 44, 163, mats.timberDark, 'timber');
  g.box(110, FLOOR1 + 1, 156, 114, FLOOR1 + 44, 163, mats.timberDark, 'timber');
  g.box(72, FLOOR1 + 41, 156, 116, FLOOR1 + 46, 164, mats.timberMid, 'timber');
  archRing(frames.front, {
    center: CX,
    spring: 34,
    radius: 15,
    thickness: 4,
    depth: 4,
    stone: PAL.boneIvory,
    joint: PAL.timberDark,
    key: PAL.warPaintRed,
  });
  // Twin dramatic upward-curving Mammoth Ivory Tusks crowning +Z portico
  for (let i = 0; i < 12; i += 1) {
    const ty = FLOOR1 + 45 + Math.floor(i * 1.15);
    const txL = 79 - Math.floor(i * 0.75);
    const txR = 109 + Math.floor(i * 0.75);
    g.box(txL - 1, ty, 160, txL + 1, ty + 2, 164, mats.boneIvory, 'ashlar');
    g.box(txR - 1, ty, 160, txR + 1, ty + 2, 164, mats.boneIvory, 'ashlar');
  }
  // Central painted tribal war-shield crest above portal
  g.box(CX - 5, FLOOR1 + 45, 161, CX + 5, FLOOR1 + 55, 164, mats.warPaintRed, 'plaster');
  g.box(CX - 3, FLOOR1 + 47, 164, CX + 3, FLOOR1 + 53, 164, mats.boneIvory, 'ashlar');
  g.box(CX - 1, FLOOR1 + 49, 164, CX + 1, FLOOR1 + 51, 164, mats.warPaintOchre, 'plaster');

  // Carve rear -Z hunting-yard service doorway (X = 86..104, Y = FLOOR1+1..FLOOR1+33)
  g.clearBox(86, FLOOR1 + 1, 25, 104, FLOOR1 + 33, 37);
  g.box(83, FLOOR1 + 1, 28, 85, FLOOR1 + 36, 33, mats.timberDark, 'timber');
  g.box(105, FLOOR1 + 1, 28, 107, FLOOR1 + 36, 33, mats.timberDark, 'timber');
  g.box(82, FLOOR1 + 35, 27, 108, FLOOR1 + 38, 33, mats.timberMid, 'timber');
  archRing(frames.rear, {
    center: CX,
    spring: 30,
    radius: 10,
    thickness: 3,
    depth: 3,
    stone: PAL.rubbleLight,
    joint: PAL.timberDark,
    key: PAL.boneIvory,
  });

  // ---------------------------------------------------------------------------
  // 4. RECESSED HORN-FRAMED GLAZED WINDOWS (8 glassPanes on flat cardinal walls)
  // ---------------------------------------------------------------------------
  // Rear wall (-Z, Z = 31) flanking service door (2)
  for (const wx of [73, 116]) {
    addHornFramedWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: 31,
      centerU: wx,
      y0: 31,
      halfW: 5,
      height: 18,
    });
  }
  // West wall (-X, X = 31): 2 lower + 1 upper center (3)
  for (const wz of [78, 111]) {
    addHornFramedWindow(g, paneRecords, mats, {
      face: 'left',
      plane: 31,
      centerU: wz,
      y0: 27,
      halfW: 5,
      height: 17,
    });
  }
  addHornFramedWindow(g, paneRecords, mats, {
    face: 'left',
    plane: 31,
    centerU: CZ,
    y0: 49,
    halfW: 6,
    height: 13,
  });
  // East wall (+X, X = 159): 2 lower + 1 upper center (3)
  for (const wz of [78, 111]) {
    addHornFramedWindow(g, paneRecords, mats, {
      face: 'right',
      plane: 159,
      centerU: wz,
      y0: 27,
      halfW: 5,
      height: 17,
    });
  }
  addHornFramedWindow(g, paneRecords, mats, {
    face: 'right',
    plane: 159,
    centerU: CZ,
    y0: 49,
    halfW: 6,
    height: 13,
  });

  // ---------------------------------------------------------------------------
  // 5. STEPPED CONICAL-OCTAGONAL FELT YURT DOME & SMOKE-WHEEL CUPOLA (Y = 70..146)
  // ---------------------------------------------------------------------------
  const domeSteps = 15; // 15 steps x 4v = 60v -> Y = 70..129
  for (let s = 0; s < domeSteps; s += 1) {
    const gy0 = PLATE + 1 + s * 4;
    const gy1 = gy0 + 3;
    const rOut = Math.max(18, 68 - Math.round(s * 3.4));
    const rIn = Math.max(13, rOut - 6);
    const col = (s === 0 || s === domeSteps - 1)
      ? mats.timberDark
      : (s % 4 === 1 ? mats.hideRusset : (s % 2 === 0 ? mats.hideLight : mats.hideMid));
    const kind = (s === 0 || s === domeSteps - 1) ? 'timber' : 'plaster';
    drawOctagonRing(g, CX, CZ, gy0, gy1, rOut, rIn, col, kind, 2);

    // 4 Cardinal protruding birch & endgrain roof rafters
    g.box(CX - 1, gy0, CZ + rOut - 2, CX + 1, gy1, CZ + rOut + 2, mats.timberDark, 'timber');
    g.box(CX - 1, gy0, CZ - rOut - 2, CX + 1, gy1, CZ - rOut + 2, mats.timberDark, 'timber');
    g.box(CX - rOut - 2, gy0, CZ - 1, CX - rOut + 2, gy1, CZ + 1, mats.timberDark, 'timber');
    g.box(CX + rOut - 2, gy0, CZ - 1, CX + rOut + 2, gy1, CZ + 1, mats.timberDark, 'timber');
  }

  // Central Smoke-Wheel (Toonoo) Cupola & Raised Rain-Cap (Y = 128..146)
  drawOctagonRing(g, CX, CZ, 128, 133, 19, 14, mats.timberDark, 'timber', 1);
  // 4 corner cupola support posts
  for (const [px, pz] of [[CX - 13, CZ - 13], [CX + 13, CZ - 13], [CX - 13, CZ + 13], [CX + 13, CZ + 13]]) {
    g.box(px - 1, 132, pz - 1, px + 1, 139, pz + 1, mats.timberMid, 'timber');
  }
  // Warm hearth up-glow visible through the smoke-wheel vent
  g.box(CX - 6, 133, CZ - 6, CX + 6, 136, CZ + 6, mats.fireCore, 'emissive_glow');
  // Crossed timber smoke-wheel spokes
  g.box(CX - 15, 132, CZ - 1, CX + 15, 133, CZ + 1, mats.timberDark, 'timber');
  g.box(CX - 1, 132, CZ - 15, CX + 1, 133, CZ + 15, mats.timberDark, 'timber');
  // Raised conical rain-cap & central mast for wind vane (Y = 138..146 -> 9.1875m root height)
  drawOctagonDisc(g, CX, CZ, 138, 141, 18, mats.hideRusset, 'plaster', 1);
  drawOctagonDisc(g, CX, CZ, 142, 143, 12, mats.warPaintOchre, 'plaster', 1);
  drawOctagonDisc(g, CX, CZ, 144, 146, 5, mats.boneIvory, 'ashlar', 1);

  // ---------------------------------------------------------------------------
  // 6. INTERIOR: CENTRAL BLAZING FIRE-PIT HEARTH, TRIPOD, FUR RUGS & BENCHES
  // ---------------------------------------------------------------------------
  // Fieldstone hearth curb ring
  g.box(83, FLOOR1 + 1, 83, 105, FLOOR1 + 5, 105, mats.rubbleDark, 'ashlar');
  g.box(84, FLOOR1 + 5, 84, 104, FLOOR1 + 6, 104, mats.rubbleLight, 'ashlar');
  g.clearBox(88, FLOOR1 + 2, 88, 100, FLOOR1 + 8, 100);
  // Blazing central fire-pit ember & flame core
  g.box(91, FLOOR1 + 2, 91, 98, FLOOR1 + 6, 98, mats.fireCore, 'emissive_glow');
  g.box(92, FLOOR1 + 6, 92, 97, FLOOR1 + 9, 97, mats.fireBright, 'emissive_glow');

  // Heavy 3-legged forged-iron cauldron tripod solidly grounded on hearth curb (apex at Y=32)
  for (let i = 0; i < 24; i += 1) {
    const gy = FLOOR1 + 5 + i;
    const rad = Math.max(0, Math.round(10 * (1 - i / 23)));
    g.box(CX - rad, gy, CZ - rad, CX - rad + 1, gy, CZ - rad + 1, mats.ironDark, 'metal');
    g.box(CX + rad - 1, gy, CZ - rad, CX + rad, gy, CZ - rad + 1, mats.ironDark, 'metal');
    g.box(CX, gy, CZ + rad, CX + 1, gy, CZ + rad + 1, mats.ironDark, 'metal');
  }
  g.box(CX - 2, 31, CZ - 2, CX + 2, 33, CZ + 2, mats.ironMid, 'metal');

  // Woven steppe fur carpets around hearth (flush on FLOOR1)
  g.box(64, FLOOR1, 82, 78, FLOOR1, 108, mats.furPale, 'plaster');
  g.box(110, FLOOR1, 82, 124, FLOOR1, 108, mats.furPale, 'plaster');
  g.box(82, FLOOR1, 115, 108, FLOOR1, 131, mats.warPaintRed, 'plaster');

  // Perimeter timber sleeping benches & stacked fur hides along West & East walls
  g.box(38, FLOOR1 + 1, 72, 49, FLOOR1 + 6, 118, mats.timberMid, 'timber');
  g.box(40, FLOOR1 + 7, 77, 47, FLOOR1 + 9, 113, mats.furBrown, 'timber');
  g.box(140, FLOOR1 + 1, 72, 150, FLOOR1 + 6, 118, mats.timberMid, 'timber');
  g.box(141, FLOOR1 + 7, 77, 148, FLOOR1 + 9, 113, mats.furPale, 'plaster');

  // Rear hunting bow & spear rack + cured hide bundles (flanking rear door)
  g.box(56, FLOOR1 + 1, 38, 72, FLOOR1 + 9, 46, mats.timberDark, 'timber');
  g.box(58, FLOOR1 + 10, 40, 70, FLOOR1 + 13, 45, mats.hideRusset, 'plaster');
  g.box(116, FLOOR1 + 1, 38, 132, FLOOR1 + 9, 46, mats.timberDark, 'timber');
  g.box(118, FLOOR1 + 10, 40, 130, FLOOR1 + 13, 45, mats.boneIvory, 'ashlar');

  // ---------------------------------------------------------------------------
  // 7. EXTERIOR HORSE-WATERING TROUGH (DRY CAVITY), JERKY RACK, TOTEMS & BARS
  // ---------------------------------------------------------------------------
  // East Apron Horse-Watering Stone Trough (DRY cavity for waterLayout v2!)
  g.box(TROUGH.x0 - 3, FLOOR1 + 1, TROUGH.z0 - 3, TROUGH.x1 + 3, TROUGH.rimVox, TROUGH.z1 + 3, mats.rubbleDark, 'ashlar');
  g.box(TROUGH.x0 - 3, TROUGH.rimVox, TROUGH.z0 - 3, TROUGH.x1 + 3, TROUGH.rimVox, TROUGH.z1 + 3, mats.rubbleLight, 'ashlar');
  g.clearBox(TROUGH.x0, TROUGH.bottomVox + 1, TROUGH.z0, TROUGH.x1, TROUGH.rimVox, TROUGH.z1);
  g.box(TROUGH.x0, FLOOR1 + 1, TROUGH.z0, TROUGH.x1, TROUGH.bottomVox, TROUGH.z1, mats.earthDark, 'ashlar');
  // Timber rain-barrel & carved spout beside trough
  g.box(128, FLOOR1 + 1, 138, 134, 23, 146, mats.timberMid, 'timber');
  g.box(128, 12, 138, 134, 13, 146, mats.ironDark, 'metal');
  g.box(128, 19, 138, 134, 20, 146, mats.ironDark, 'metal');
  g.box(133, 18, 141, 137, 20, 143, mats.boneIvory, 'ashlar'); // carved bone waterspout

  // West Apron Birch-Timber Jerky Drying Rack
  g.box(32, FLOOR1 + 1, 142, 35, 31, 145, mats.timberDark, 'timber');
  g.box(50, FLOOR1 + 1, 142, 52, 31, 145, mats.timberDark, 'timber');
  g.box(31, 28, 142, 54, 31, 145, mats.timberWarm, 'timber');
  g.box(32, 19, 142, 52, 20, 145, mats.timberMid, 'timber');

  // Flanking Front +Z Bone-Carved Totem Lantern Pillars (touching cheek walls)
  buildBoneTotemLantern(g, 68, 164, mats);
  buildBoneTotemLantern(g, 120, 164, mats);

  // Front +Z banner mounting crossbars flanking portal
  for (const bx of [74, 114]) {
    g.box(bx - 4, 59, 157, bx + 4, 60, 163, mats.timberDark, 'timber');
  }

  // Hanging Clan Sign Bracket on +Z West Portal Post
  g.box(73, 46, 157, 76, 49, SIGN_GZ + 1, mats.timberDark, 'timber');
  g.box(73, 42, 157, 76, 45, 160, mats.boneIvory, 'ashlar');

  return g;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildRearDoorSubGrid() {
  const sg = new VoxelCraftGrid(19, 32, 5, { voxelSizeMeters: VS });
  const timberDark = paint('timber', PAL.timberDark);
  const hideRusset = paint('plaster', PAL.hideRusset);
  const boneIvory = paint('ashlar', PAL.boneIvory);
  const ironDark = paint('metal', PAL.ironDark);

  sg.box(0, 0, 1, 18, 31, 3, hideRusset, 'plaster');
  for (const y of [0, 14, 29]) {
    sg.box(0, y, 0, 18, y + 2, 4, timberDark, 'timber');
  }
  sg.box(0, 0, 0, 1, 31, 4, timberDark, 'timber');
  sg.box(17, 0, 0, 18, 31, 4, timberDark, 'timber');
  sg.box(13, 14, 0, 14, 18, 4, boneIvory, 'ashlar');
  sg.box(3, 14, 0, 4, 16, 4, ironDark, 'metal');
  return sg;
}

function buildCauldronSubGrid() {
  const sg = new VoxelCraftGrid(10, 13, 10, { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const ironMid = paint('metal', PAL.ironMid);
  const boneIvory = paint('ashlar', PAL.boneIvory);

  // Suspension chain (Y = 8..12)
  sg.box(4, 8, 4, 5, 12, 5, ironMid, 'metal');
  // Iron cauldron body (Y = 0..6)
  sg.box(1, 1, 1, 8, 5, 8, ironDark, 'metal');
  sg.box(2, 0, 2, 7, 0, 7, ironDark, 'metal');
  sg.box(0, 5, 0, 9, 6, 9, ironMid, 'metal');
  // Simmering broth top
  sg.box(2, 6, 2, 7, 6, 7, boneIvory, 'ashlar');
  return sg;
}

function buildWindVaneSubGrid() {
  const sg = new VoxelCraftGrid(15, 13, 5, { voxelSizeMeters: VS });
  const timberDark = paint('timber', PAL.timberDark);
  const boneIvory = paint('ashlar', PAL.boneIvory);
  const warPaintRed = paint('plaster', PAL.warPaintRed);
  const warPaintOchre = paint('plaster', PAL.warPaintOchre);

  // Central rotating spindle
  sg.box(6, 0, 1, 8, 12, 3, timberDark, 'timber');
  // Horizontal carved bone-and-feather wind bar
  sg.box(0, 6, 1, 14, 8, 3, boneIvory, 'ashlar');
  sg.box(0, 4, 1, 3, 10, 3, warPaintRed, 'plaster');
  sg.box(11, 5, 1, 14, 9, 3, warPaintOchre, 'plaster');
  return sg;
}

function buildClanSignSubGrid() {
  const sg = new VoxelCraftGrid(13, 14, 5, { voxelSizeMeters: VS });
  const timberDark = paint('timber', PAL.timberDark);
  const hideLight = paint('plaster', PAL.hideLight);
  const warPaintRed = paint('plaster', PAL.warPaintRed);
  const boneIvory = paint('ashlar', PAL.boneIvory);

  sg.box(3, 11, 1, 4, 13, 3, timberDark, 'timber');
  sg.box(8, 11, 1, 9, 13, 3, timberDark, 'timber');
  sg.box(1, 0, 1, 11, 10, 3, timberDark, 'timber');
  sg.box(2, 1, 1, 10, 9, 3, hideLight, 'plaster');
  sg.box(4, 3, 1, 8, 7, 3, warPaintRed, 'plaster');
  sg.box(5, 4, 1, 7, 6, 3, boneIvory, 'ashlar');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(
    `${entryId}__${nodeName}`,
    subGrid,
    { roughness: 0.62, metalness: 0.25, groundOffsetY: 0, lodLevel }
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
    id: "yurt_horse_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 378,
    spillRimY: 0.9375,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "yurt_horse_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.2188,
          y: 0.9375,
          z: 2.9688,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.325,
      }),
      Object.freeze({
        id: "yurt_horse_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.2188,
          y: 1.0875,
          z: 2.7125,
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
    id: "yurt_horse_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.2188,
      y: 1.1875,
      z: 2.9688,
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
  const g = buildYurtLodgeGrid(paneRecords);

  const rearDoorGrid = buildRearDoorSubGrid();
  const cauldronGrid = buildCauldronSubGrid();
  const vaneGrid = buildWindVaneSubGrid();
  const signGrid = buildClanSignSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(rearDoorGrid, REAR_DOOR_NODE);
  ctx?.inspectGrid?.(cauldronGrid, CAULDRON_NODE);
  ctx?.inspectGrid?.(vaneGrid, VANE_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(74), toLocalY(49), toLocalZ(162.8)]),
      size: Object.freeze([0.64, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerRed,
      amplitude: 0.10,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(114), toLocalY(49), toLocalZ(162.8)]),
      size: Object.freeze([0.64, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerRed,
      amplitude: 0.10,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(18.9), toLocalY(36), toLocalZ(CZ)]),
      size: Object.freeze([0.64, 1.44]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.bannerOchre,
      amplitude: 0.10,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(169.2), toLocalY(36), toLocalZ(CZ)]),
      size: Object.freeze([0.64, 1.44]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.bannerOchre,
      amplitude: 0.10,
      phase: 2.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(38), toLocalY(22), toLocalZ(143.6)]),
      size: Object.freeze([0.42, 0.88]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.jerkyHide,
      amplitude: 0.06,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(46), toLocalY(22), toLocalZ(143.6)]),
      size: Object.freeze([0.42, 0.88]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.jerkyHide,
      amplitude: 0.06,
      phase: 1.4,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.10,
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
    CAULDRON_NODE,
    cauldronGrid,
    [toLocalX(CAULDRON_GX), toLocalY(CAULDRON_GY), toLocalZ(CAULDRON_GZ)],
    [toLocalX(CAULDRON_GX), toLocalY(CAULDRON_GY + 13), toLocalZ(CAULDRON_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    VANE_NODE,
    vaneGrid,
    [toLocalX(VANE_GX), toLocalY(VANE_GY), toLocalZ(VANE_GZ)],
    [toLocalX(VANE_GX), toLocalY(VANE_GY), toLocalZ(VANE_GZ)],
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
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.625,9.25,9.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.85,"hz":3.85,"floorY":0,"ceiling":7.8625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
