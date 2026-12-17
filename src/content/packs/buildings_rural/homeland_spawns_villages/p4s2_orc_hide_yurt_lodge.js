/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_orc_hide_yurt_lodge.js
 * Phase 4 (Wave P4B20 Seat neon02) Building Upgrade:
 * `c6_homeland_orc_hide_yurt_lodge` (兽皮毡庐 / Tanned-Hide Timber Felt Lodge).
 *
 * Orc & Steppe Nomad Hunting Circle Yurt Lodge (`VS = 0.08m`, grounded at `minY = 0`):
 * - Grounded rubble-stone & rammed-earth quantized octagonal terrace plinth (`minY = 0`) with
 *   wide `+Z` entry stone steps, West jerky-drying rack apron, East horse-watering stone trough
 *   apron, and twin flanking bone-carved totem lantern pillars (`emissive_rune` 3x3x3).
 * - Octagonal birch-timber & oiled ox-hide felt yurt shell with crimson/ochre tribal band motifs,
 *   stepped conical-octagonal dome with protruding mammoth-rib rafters, central carved wooden
 *   smoke-wheel cupola (`emissive_glow` warm hearth up-glow), and `+Z` mammoth-tusk arch portico.
 * - Walkable single-story interior (`1F 0.40m`) centered on a fieldstone fire-pit hearth
 *   (`emissive_glow` blazing 6x4x6 fire core) with iron tripod, woven steppe fur rugs, perimeter
 *   timber benches, hunting weapon rack, and cured-hide bundles.
 * - Dry-carved exterior horse-watering stone trough fed by a rain-barrel spout (`waterLayout` v2),
 *   8 horn-framed recessed glazed windows (`glassPanes`), 6 tribal banners & hanging hides
 *   (`clothParts`), and 4 separable kinetic submeshes (local pivot centered, zero double offset):
 *   `yurt_rear_door` (`actuator` + `rotate`), `hearth_cauldron_pot` (`oscillate`),
 *   `steppe_wind_vane` (`rotate`), and `clan_totem_sign` (`oscillate`).
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_orc_hide_yurt_lodge';

const VS = 0.08;
const GRID_W = 148;
const GRID_H = 128;
const GRID_D = 148;

// Grounded occupied footprint envelope: X = 14..133 (9.60m), Z = 14..133 (9.60m)
const ENV_X0 = 14;
const ENV_X1 = 133;
const ENV_Z0 = 14;
const ENV_Z1 = 133;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 74.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 74.0

const GRADE = 0;
const FLOOR1 = 5; // 0.40m walkable interior yurt floor
const PLATE = 54; // 4.32m yurt wall crown ring

const CX = 74;
const CZ = 74;
const YURT_R = 50; // Flat cardinal faces at X = 24 / 124, Z = 24 / 124

// Exterior East Apron Horse-Watering Stone Trough (`waterLayout` v2, dry cavity in voxel grid)
const TROUGH = Object.freeze({
  x0: 108,
  x1: 120,
  z0: 106,
  z1: 116,
  bottomVox: 6,
  rimVox: 12,
});

// Kinetic submesh anchor coordinates (voxel space)
const REAR_DOOR_NODE = 'yurt_rear_door';
const REAR_DOOR_GX = 67;
const REAR_DOOR_GY = FLOOR1 + 1; // 6 -> 0.48m
const REAR_DOOR_GZ = 25;

const CAULDRON_NODE = 'hearth_cauldron_pot';
const CAULDRON_GX = CX;
const CAULDRON_GY = 15; // 10v tall -> 15..25, hung from tripod apex at Y=25
const CAULDRON_GZ = CZ;

const VANE_NODE = 'steppe_wind_vane';
const VANE_GX = CX;
const VANE_GY = 114; // 10v tall -> 114..124, atop cupola cap
const VANE_GZ = CZ;

const SIGN_NODE = 'clan_totem_sign';
const SIGN_GX = 58;
const SIGN_GY = 25; // 11v tall -> 25..36, hung from timber bracket at Y=36
const SIGN_GZ = 128;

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
    widthMeters: +(24 * VS).toFixed(4),
    heightMeters: +(31 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_hearth_yurt_hall',
      name: '兽皮毡庐中央火塘起居大厅',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(CX - YURT_R + 6),
        maxX: toLocalX(CX + YURT_R - 6),
        minZ: toLocalZ(CZ - YURT_R + 6),
        maxZ: toLocalZ(CZ + YURT_R - 6),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});

export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'yurt_horse_trough',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(TROUGH.x0), toLocalZ(TROUGH.z0)]),
        Object.freeze([toLocalX(TROUGH.x1 + 1), toLocalZ(TROUGH.z0)]),
        Object.freeze([toLocalX(TROUGH.x1 + 1), toLocalZ(TROUGH.z1 + 1)]),
        Object.freeze([toLocalX(TROUGH.x0), toLocalZ(TROUGH.z1 + 1)]),
      ]),
      bottomY: toLocalY(TROUGH.bottomVox),
      levelY: toLocalY(TROUGH.rimVox - 1.5),
      rimY: toLocalY(TROUGH.rimVox),
      waveM: 0.014,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'yurt_barrel_spout',
      kind: 'pour',
      source: Object.freeze([
        toLocalX(106),
        toLocalY(15),
        toLocalZ(111),
      ]),
      receiver: 'yurt_horse_trough',
      landingXZ: Object.freeze([
        toLocalX(110),
        toLocalZ(111),
      ]),
      widthM: 0.14,
    }),
  ]),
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
    pivot: Object.freeze([toLocalX(CAULDRON_GX), toLocalY(CAULDRON_GY + 10), toLocalZ(CAULDRON_GZ)]),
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
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + 11), toLocalZ(SIGN_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'homeland_orc_hide_yurt_lodge',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_yurt_main_portal',
      label: '巨兽獠牙毡庐主门廊',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(131) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(124) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(114) }) }),
    }),
    Object.freeze({
      id: 'sock_yurt_rear_door',
      label: '后院猎场兽皮木门',
      part: REAR_DOOR_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(32) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(REAR_DOOR_GX + 7), y: toLocalY(FLOOR1 + 12), z: toLocalZ(REAR_DOOR_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(18) }) }),
    }),
    Object.freeze({
      id: 'sock_central_hearth_cauldron',
      label: '中央篝火塘与骨汤铁锅',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(88) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(18), z: toLocalZ(CZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(90) }) }),
    }),
    Object.freeze({
      id: 'sock_horse_water_trough',
      label: '荒原石砌饮马水槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(114), y: toLocalY(FLOOR1), z: toLocalZ(122) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(114), y: toLocalY(TROUGH.rimVox), z: toLocalZ(116) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(114), y: toLocalY(FLOOR1), z: toLocalZ(124) }) }),
    }),
    Object.freeze({
      id: 'sock_jerky_drying_storage',
      label: '风干肉架与箭杆兽皮捆',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(32), y: toLocalY(FLOOR1), z: toLocalZ(120) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(32), y: toLocalY(FLOOR1 + 10), z: toLocalZ(113) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(32), y: toLocalY(FLOOR1), z: toLocalZ(122) }) }),
    }),
    Object.freeze({
      id: 'sock_clan_totem_sign',
      label: '荒原氏族骨雕徽牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(132) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(30), z: toLocalZ(SIGN_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(133) }) }),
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
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 15), toLocalZ(124)]),
    }),
    Object.freeze({
      id: 'control_yurt_rear_door',
      kind: 'control',
      socket: 'sock_yurt_rear_door',
      node: REAR_DOOR_NODE,
      at: Object.freeze([toLocalX(REAR_DOOR_GX + 7), toLocalY(FLOOR1 + 12), toLocalZ(REAR_DOOR_GZ)]),
    }),
    Object.freeze({
      id: 'station_hearth_cooking',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_central_hearth_cauldron',
      at: Object.freeze([toLocalX(CX), toLocalY(18), toLocalZ(CZ)]),
    }),
    Object.freeze({
      id: 'water_horse_trough',
      kind: 'water',
      socket: 'sock_horse_water_trough',
      at: Object.freeze([toLocalX(114), toLocalY(TROUGH.rimVox - 1), toLocalZ(111)]),
    }),
    Object.freeze({
      id: 'storage_jerky_and_arrows',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['food', 'hide', 'ammo', 'supply']),
      socket: 'sock_jerky_drying_storage',
      at: Object.freeze([toLocalX(32), toLocalY(FLOOR1 + 10), toLocalZ(113)]),
    }),
    Object.freeze({
      id: 'text_clan_totem_sign',
      kind: 'text',
      socket: 'sock_clan_totem_sign',
      at: Object.freeze([toLocalX(SIGN_GX), toLocalY(30), toLocalZ(SIGN_GZ)]),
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

function makeMats() {
  return {
    earthDark: paint('ashlar', PAL.earthDark),
    rubbleDark: paint('ashlar', PAL.rubbleDark),
    rubbleMid: paint('ashlar', PAL.rubbleMid),
    rubbleLight: paint('ashlar', PAL.rubbleLight),
    timberDark: paint('timber', PAL.timberDark),
    timberMid: paint('timber', PAL.timberMid),
    timberWarm: paint('timber', PAL.timberWarm),
    hideLight: paint('plaster', PAL.hideLight),
    hideMid: paint('plaster', PAL.hideMid),
    hideDark: paint('plaster', PAL.hideDark),
    hideRusset: paint('plaster', PAL.hideRusset),
    furPale: paint('plaster', PAL.furPale),
    furBrown: paint('timber', PAL.furBrown),
    boneIvory: paint('ashlar', PAL.boneIvory),
    boneShade: paint('ashlar', PAL.boneShade),
    warPaintRed: paint('plaster', PAL.warPaintRed),
    warPaintOchre: paint('plaster', PAL.warPaintOchre),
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
    const zMin = Math.min(plane - 4, plane + outDir * 2);
    const zMax = Math.max(plane - 4, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 2, centerU + halfW + 2, y0 - 1, plane + outDir * 2, mats.timberDark, 'timber');
    g.box(centerU - halfW - 2, y1 + 1, plane - 2, centerU + halfW + 2, y1 + 3, plane + outDir * 2, mats.timberMid, 'timber');
    g.box(centerU - halfW - 2, y1 + 2, plane + outDir * 2, centerU - halfW - 1, y1 + 4, plane + outDir * 3, mats.boneIvory, 'ashlar');
    g.box(centerU + halfW + 1, y1 + 2, plane + outDir * 2, centerU + halfW + 2, y1 + 4, plane + outDir * 3, mats.boneIvory, 'ashlar');
    g.box(centerU - halfW - 1, y0, plane - 2, centerU - halfW, y1, plane + outDir, mats.timberDark, 'timber');
    g.box(centerU + halfW, y0, plane - 2, centerU + halfW + 1, y1, plane + outDir, mats.timberDark, 'timber');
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
    const xMin = Math.min(plane - 4, plane + outDir * 2);
    const xMax = Math.max(plane - 4, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 2, y0 - 2, centerU - halfW - 2, plane + outDir * 2, y0 - 1, centerU + halfW + 2, mats.timberDark, 'timber');
    g.box(plane - 2, y1 + 1, centerU - halfW - 2, plane + outDir * 2, y1 + 3, centerU + halfW + 2, mats.timberMid, 'timber');
    g.box(plane + outDir * 2, y1 + 2, centerU - halfW - 2, plane + outDir * 3, y1 + 4, centerU - halfW - 1, mats.boneIvory, 'ashlar');
    g.box(plane + outDir * 2, y1 + 2, centerU + halfW + 1, plane + outDir * 3, y1 + 4, centerU + halfW + 2, mats.boneIvory, 'ashlar');
    g.box(plane - 2, y0, centerU - halfW - 1, plane + outDir, y1, centerU - halfW, mats.timberDark, 'timber');
    g.box(plane - 2, y0, centerU + halfW, plane + outDir, y1, centerU + halfW + 1, mats.timberDark, 'timber');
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
  g.box(cx - 3, 0, cz - 3, cx + 3, 5, cz + 3, mats.rubbleDark, 'ashlar');
  g.box(cx - 2, 6, cz - 2, cx + 2, 16, cz + 2, mats.timberDark, 'timber');
  g.box(cx - 3, 10, cz - 3, cx + 3, 12, cz + 3, mats.warPaintRed, 'plaster');
  g.box(cx - 3, 15, cz - 3, cx + 3, 16, cz + 3, mats.boneIvory, 'ashlar');
  // 4 bone corner struts framing 3x3x3 emissive_rune tribal lantern core
  g.box(cx - 2, 17, cz - 2, cx - 2, 21, cz - 2, mats.boneShade, 'ashlar');
  g.box(cx + 2, 17, cz - 2, cx + 2, 21, cz - 2, mats.boneShade, 'ashlar');
  g.box(cx - 2, 17, cz + 2, cx - 2, 21, cz + 2, mats.boneShade, 'ashlar');
  g.box(cx + 2, 17, cz + 2, cx + 2, 21, cz + 2, mats.boneShade, 'ashlar');
  g.box(cx - 1, 17, cz - 1, cx + 1, 19, cz + 1, mats.runeAmber, 'emissive_rune');
  // Carved timber & tusk lantern cap
  g.box(cx - 3, 21, cz - 3, cx + 3, 22, cz + 3, mats.timberMid, 'timber');
  g.box(cx - 1, 23, cz - 1, cx + 1, 24, cz + 1, mats.boneIvory, 'ashlar');
}

function buildYurtLodgeGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const mats = makeMats();

  // ---------------------------------------------------------------------------
  // 1. GROUNDED OCTAGONAL STONE TERRACE PLINTH & SIDE APRONS (100% solid to Y=0)
  // ---------------------------------------------------------------------------
  drawOctagonDisc(g, CX, CZ, 0, FLOOR1, 55, mats.rubbleDark, 'ashlar', 2);
  drawOctagonDisc(g, CX, CZ, FLOOR1, FLOOR1, 52, mats.earthDark, 'ashlar', 2);
  drawOctagonRing(g, CX, CZ, FLOOR1, FLOOR1 + 2, 55, 51, mats.rubbleMid, 'ashlar', 2);

  // West & East grounded clan totem guard plinths touching ENV_X0=14 and ENV_X1=133
  g.box(ENV_X0, 0, CZ - 5, 22, FLOOR1, CZ + 5, mats.rubbleMid, 'ashlar');
  g.box(126, 0, CZ - 5, ENV_X1, FLOOR1, CZ + 5, mats.rubbleMid, 'ashlar');
  for (const [tx, barX0, barX1] of [[17, 15, 19], [130, 128, 132]]) {
    g.box(tx - 2, FLOOR1 + 1, CZ - 2, tx + 2, 42, CZ + 2, mats.timberDark, 'timber');
    g.box(tx - 2, 18, CZ - 2, tx + 2, 20, CZ + 2, mats.warPaintRed, 'plaster');
    g.box(tx - 2, 30, CZ - 2, tx + 2, 32, CZ + 2, mats.warPaintOchre, 'plaster');
    // Upward-curving ivory tusk pair on totem crown
    for (let i = 0; i < 5; i += 1) {
      g.box(tx - 1, 41 + i, CZ - 3 - i, tx + 1, 42 + i, CZ - 2 - i, mats.boneIvory, 'ashlar');
      g.box(tx - 1, 41 + i, CZ + 2 + i, tx + 1, 42 + i, CZ + 3 + i, mats.boneIvory, 'ashlar');
    }
    // Banner mounting bar on outer side of totem
    g.box(barX0, 36, CZ - 4, barX1, 37, CZ + 4, mats.timberMid, 'timber');
  }

  // Rear -Z grounded firewood & service apron touching ENV_Z0 = 14
  g.box(58, 0, ENV_Z0, 89, 2, 18, mats.rubbleLight, 'ashlar');
  g.box(62, 0, 19, 85, 4, 23, mats.rubbleMid, 'ashlar');

  // Front +Z wide basalt-and-rubble entry steps touching ENV_Z1 = 133
  g.box(58, 0, 125, 89, 4, 127, mats.rubbleLight, 'ashlar');
  g.box(58, 0, 128, 89, 3, 129, mats.rubbleMid, 'ashlar');
  g.box(58, 0, 130, 89, 2, 131, mats.rubbleLight, 'ashlar');
  g.box(58, 0, 132, 89, 1, ENV_Z1, mats.rubbleMid, 'ashlar');
  // Cheek walls flanking entry steps (connected to totem lantern pillars at X=53 and X=94)
  g.box(56, 0, 124, 57, 6, 131, mats.rubbleDark, 'ashlar');
  g.box(90, 0, 124, 91, 6, 131, mats.rubbleDark, 'ashlar');

  // Grounded East front apron supporting Horse-Watering Stone Trough & Rain Barrel (connected to plinth)
  g.box(96, 0, 102, 124, FLOOR1, 119, mats.rubbleMid, 'ashlar');
  // Grounded West front apron supporting Jerky Drying Rack (connected to plinth)
  g.box(22, 0, 102, 50, FLOOR1, 118, mats.rubbleMid, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. OCTAGONAL STRETCHED-HIDE & BIRCH-TIMBER YURT WALLS (Y = 6..PLATE)
  // ---------------------------------------------------------------------------
  // Lower fieldstone & heavy log wainscot (Y = 6..18)
  drawOctagonRing(g, CX, CZ, FLOOR1 + 1, 16, YURT_R, YURT_R - 4, mats.rubbleMid, 'ashlar', 2);
  drawOctagonRing(g, CX, CZ, 17, 19, YURT_R + 1, YURT_R - 4, mats.timberDark, 'timber', 2);

  // Stretched oiled ox-hide & felt wall panels with tribal band accents (Y = 20..51)
  drawOctagonRing(g, CX, CZ, 20, 29, YURT_R, YURT_R - 4, mats.hideMid, 'plaster', 2);
  drawOctagonRing(g, CX, CZ, 30, 32, YURT_R + 1, YURT_R - 4, mats.warPaintRed, 'plaster', 2);
  drawOctagonRing(g, CX, CZ, 33, 44, YURT_R, YURT_R - 4, mats.hideLight, 'plaster', 2);
  drawOctagonRing(g, CX, CZ, 45, 47, YURT_R + 1, YURT_R - 4, mats.warPaintOchre, 'plaster', 2);
  drawOctagonRing(g, CX, CZ, 48, 51, YURT_R, YURT_R - 4, mats.hideDark, 'plaster', 2);

  // Heavy birch-timber crown eaves ring (Y = 52..54)
  drawOctagonRing(g, CX, CZ, 52, PLATE, YURT_R + 2, YURT_R - 5, mats.timberDark, 'timber', 2);

  // 8 Vertical heavy birch-timber structural ribs around octagon corners & flanks
  for (const [rx, rz] of [
    [CX - 23, CZ + 49], [CX + 23, CZ + 49],
    [CX - 23, CZ - 49], [CX + 23, CZ - 49],
    [CX - 49, CZ - 23], [CX - 49, CZ + 23],
    [CX + 49, CZ - 23], [CX + 49, CZ + 23],
  ]) {
    g.box(rx - 2, FLOOR1 + 1, rz - 2, rx + 2, PLATE + 1, rz + 2, mats.timberDark, 'timber');
    g.box(rx - 2, 30, rz - 2, rx + 2, 33, rz + 2, mats.boneIvory, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 3. +Z MAMMOTH-TUSK ENTRY PORTICO & -Z REAR SERVICE DOORWAY
  // ---------------------------------------------------------------------------
  // Carve wide passable +Z main portal (X = 62..85, Y = FLOOR1+1..FLOOR1+31, zero glass)
  g.clearBox(62, FLOOR1 + 1, 118, 85, FLOOR1 + 31, 128);
  // Heavy birch timber portal jambs & lintel
  g.box(58, FLOOR1 + 1, 122, 61, FLOOR1 + 34, 127, mats.timberDark, 'timber');
  g.box(86, FLOOR1 + 1, 122, 89, FLOOR1 + 34, 127, mats.timberDark, 'timber');
  g.box(56, FLOOR1 + 32, 122, 91, FLOOR1 + 36, 128, mats.timberMid, 'timber');
  // Twin dramatic upward-curving Mammoth Ivory Tusks crowning +Z portico
  for (let i = 0; i < 10; i += 1) {
    const ty = FLOOR1 + 35 + Math.floor(i * 1.1);
    const txL = 62 - Math.floor(i * 0.7);
    const txR = 85 + Math.floor(i * 0.7);
    g.box(txL - 1, ty, 125, txL + 1, ty + 2, 128, mats.boneIvory, 'ashlar');
    g.box(txR - 1, ty, 125, txR + 1, ty + 2, 128, mats.boneIvory, 'ashlar');
  }
  // Central painted tribal war-shield crest above portal
  g.box(CX - 4, FLOOR1 + 35, 126, CX + 4, FLOOR1 + 43, 128, mats.warPaintRed, 'plaster');
  g.box(CX - 2, FLOOR1 + 37, 128, CX + 2, FLOOR1 + 41, 128, mats.boneIvory, 'ashlar');
  g.box(CX - 1, FLOOR1 + 38, 128, CX + 1, FLOOR1 + 40, 128, mats.warPaintOchre, 'plaster');

  // Carve rear -Z hunting-yard service doorway (X = 67..81, Y = FLOOR1+1..FLOOR1+26)
  g.clearBox(67, FLOOR1 + 1, 20, 81, FLOOR1 + 26, 29);
  g.box(65, FLOOR1 + 1, 22, 66, FLOOR1 + 28, 26, mats.timberDark, 'timber');
  g.box(82, FLOOR1 + 1, 22, 83, FLOOR1 + 28, 26, mats.timberDark, 'timber');
  g.box(64, FLOOR1 + 27, 21, 84, FLOOR1 + 30, 26, mats.timberMid, 'timber');
  g.box(CX - 2, FLOOR1 + 28, 20, CX + 2, FLOOR1 + 31, 22, mats.boneIvory, 'ashlar');

  // ---------------------------------------------------------------------------
  // 4. RECESSED HORN-FRAMED GLAZED WINDOWS (8 glassPanes on flat cardinal walls)
  // ---------------------------------------------------------------------------
  // Rear wall (-Z, Z = 24) flanking service door (2)
  for (const wx of [57, 91]) {
    addHornFramedWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: 24,
      centerU: wx,
      y0: 24,
      halfW: 4,
      height: 14,
    });
  }
  // West wall (-X, X = 24): 2 lower + 1 upper center (3)
  for (const wz of [61, 87]) {
    addHornFramedWindow(g, paneRecords, mats, {
      face: 'left',
      plane: 24,
      centerU: wz,
      y0: 21,
      halfW: 4,
      height: 13,
    });
  }
  addHornFramedWindow(g, paneRecords, mats, {
    face: 'left',
    plane: 24,
    centerU: CZ,
    y0: 38,
    halfW: 5,
    height: 10,
  });
  // East wall (+X, X = 124): 2 lower + 1 upper center (3)
  for (const wz of [61, 87]) {
    addHornFramedWindow(g, paneRecords, mats, {
      face: 'right',
      plane: 124,
      centerU: wz,
      y0: 21,
      halfW: 4,
      height: 13,
    });
  }
  addHornFramedWindow(g, paneRecords, mats, {
    face: 'right',
    plane: 124,
    centerU: CZ,
    y0: 38,
    halfW: 5,
    height: 10,
  });

  // ---------------------------------------------------------------------------
  // 5. STEPPED CONICAL-OCTAGONAL FELT YURT DOME & SMOKE-WHEEL CUPOLA (Y = 55..114)
  // ---------------------------------------------------------------------------
  const domeSteps = 16; // 16 steps x 3v = 48v -> Y = 55..102
  for (let s = 0; s < domeSteps; s += 1) {
    const gy0 = PLATE + 1 + s * 3;
    const gy1 = gy0 + 2;
    const rOut = Math.max(14, 53 - Math.round(s * 2.5));
    const rIn = Math.max(10, rOut - 5);
    const col = (s === 0 || s === 15)
      ? mats.timberDark
      : (s % 4 === 1 ? mats.hideRusset : (s % 2 === 0 ? mats.hideLight : mats.hideMid));
    const kind = (s === 0 || s === 15) ? 'timber' : 'plaster';
    drawOctagonRing(g, CX, CZ, gy0, gy1, rOut, rIn, col, kind, 2);

    // 4 Cardinal protruding birch & bone roof rafters
    g.box(CX - 1, gy0, CZ + rOut - 2, CX + 1, gy1, CZ + rOut + 1, mats.timberDark, 'timber');
    g.box(CX - 1, gy0, CZ - rOut - 1, CX + 1, gy1, CZ - rOut + 2, mats.timberDark, 'timber');
    g.box(CX - rOut - 1, gy0, CZ - 1, CX - rOut + 2, gy1, CZ + 1, mats.timberDark, 'timber');
    g.box(CX + rOut - 2, gy0, CZ - 1, CX + rOut + 1, gy1, CZ + 1, mats.timberDark, 'timber');
  }

  // Central Smoke-Wheel (Toonoo) Cupola & Raised Rain-Cap (Y = 100..114)
  drawOctagonRing(g, CX, CZ, 100, 104, 15, 11, mats.timberDark, 'timber', 1);
  // 4 corner cupola support posts
  for (const [px, pz] of [[CX - 10, CZ - 10], [CX + 10, CZ - 10], [CX - 10, CZ + 10], [CX + 10, CZ + 10]]) {
    g.box(px - 1, 103, pz - 1, px + 1, 109, pz + 1, mats.timberMid, 'timber');
  }
  // Warm hearth up-glow visible through the smoke-wheel vent (emissive_glow 10x3x10 ring)
  g.box(CX - 5, 104, CZ - 5, CX + 5, 106, CZ + 5, mats.fireCore, 'emissive_glow');
  // Crossed timber smoke-wheel spokes
  g.box(CX - 12, 103, CZ - 1, CX + 12, 104, CZ + 1, mats.timberDark, 'timber');
  g.box(CX - 1, 103, CZ - 12, CX + 1, 104, CZ + 12, mats.timberDark, 'timber');
  // Raised conical rain-cap & central mast for wind vane (Y = 108..114)
  drawOctagonDisc(g, CX, CZ, 108, 110, 14, mats.hideRusset, 'plaster', 1);
  drawOctagonDisc(g, CX, CZ, 111, 112, 9, mats.warPaintOchre, 'plaster', 1);
  drawOctagonDisc(g, CX, CZ, 113, 114, 4, mats.boneIvory, 'ashlar', 1);

  // ---------------------------------------------------------------------------
  // 6. INTERIOR: CENTRAL BLAZING FIRE-PIT HEARTH, TRIPOD, FUR RUGS & BENCHES
  // ---------------------------------------------------------------------------
  // Fieldstone hearth curb ring (X = 65..82, Z = 65..82)
  g.box(65, FLOOR1 + 1, 65, 82, FLOOR1 + 4, 82, mats.rubbleDark, 'ashlar');
  g.box(66, FLOOR1 + 4, 66, 81, FLOOR1 + 5, 81, mats.rubbleLight, 'ashlar');
  g.clearBox(69, FLOOR1 + 2, 69, 78, FLOOR1 + 6, 78);
  // Blazing central fire-pit ember & flame core (emissive_glow 6x4x6 + 4x3x4 inner flame!)
  g.box(71, FLOOR1 + 2, 71, 76, FLOOR1 + 5, 76, mats.fireCore, 'emissive_glow');
  g.box(72, FLOOR1 + 5, 72, 75, FLOOR1 + 7, 75, mats.fireBright, 'emissive_glow');

  // Heavy 3-legged forged-iron cauldron tripod solidly grounded on hearth curb (apex at Y=25)
  for (let i = 0; i < 20; i += 1) {
    const gy = FLOOR1 + 4 + i;
    const rad = Math.max(0, Math.round(8 * (1 - i / 19)));
    g.box(CX - rad, gy, CZ - rad, CX - rad + 1, gy, CZ - rad + 1, mats.ironDark, 'metal');
    g.box(CX + rad - 1, gy, CZ - rad, CX + rad, gy, CZ - rad + 1, mats.ironDark, 'metal');
    g.box(CX, gy, CZ + rad, CX + 1, gy, CZ + rad + 1, mats.ironDark, 'metal');
  }
  g.box(CX - 2, 24, CZ - 2, CX + 2, 26, CZ + 2, mats.ironMid, 'metal');

  // Woven steppe fur carpets around hearth (flush on FLOOR1)
  g.box(50, FLOOR1, 64, 61, FLOOR1, 84, mats.furPale, 'plaster');
  g.box(86, FLOOR1, 64, 97, FLOOR1, 84, mats.furPale, 'plaster');
  g.box(64, FLOOR1, 90, 84, FLOOR1, 102, mats.warPaintRed, 'plaster');

  // Perimeter timber sleeping benches & stacked fur hides along West & East walls
  g.box(30, FLOOR1 + 1, 56, 38, FLOOR1 + 5, 92, mats.timberMid, 'timber');
  g.box(31, FLOOR1 + 6, 60, 37, FLOOR1 + 7, 88, mats.furBrown, 'timber');
  g.box(109, FLOOR1 + 1, 56, 117, FLOOR1 + 5, 92, mats.timberMid, 'timber');
  g.box(110, FLOOR1 + 6, 60, 116, FLOOR1 + 7, 88, mats.furPale, 'plaster');

  // Rear hunting bow & spear rack + cured hide bundles (flanking rear door)
  g.box(44, FLOOR1 + 1, 30, 56, FLOOR1 + 7, 36, mats.timberDark, 'timber');
  g.box(45, FLOOR1 + 8, 31, 55, FLOOR1 + 10, 35, mats.hideRusset, 'plaster');
  g.box(91, FLOOR1 + 1, 30, 103, FLOOR1 + 7, 36, mats.timberDark, 'timber');
  g.box(92, FLOOR1 + 8, 31, 102, FLOOR1 + 10, 35, mats.boneIvory, 'ashlar');

  // ---------------------------------------------------------------------------
  // 7. EXTERIOR HORSE-WATERING TROUGH (DRY CAVITY), JERKY RACK, TOTEMS & BARS
  // ---------------------------------------------------------------------------
  // East Apron Horse-Watering Stone Trough (DRY cavity for waterLayout v2!)
  g.box(TROUGH.x0 - 2, FLOOR1 + 1, TROUGH.z0 - 2, TROUGH.x1 + 2, TROUGH.rimVox, TROUGH.z1 + 2, mats.rubbleDark, 'ashlar');
  g.box(TROUGH.x0 - 2, TROUGH.rimVox, TROUGH.z0 - 2, TROUGH.x1 + 2, TROUGH.rimVox, TROUGH.z1 + 2, mats.rubbleLight, 'ashlar');
  g.clearBox(TROUGH.x0, TROUGH.bottomVox + 1, TROUGH.z0, TROUGH.x1, TROUGH.rimVox, TROUGH.z1);
  g.box(TROUGH.x0, FLOOR1 + 1, TROUGH.z0, TROUGH.x1, TROUGH.bottomVox, TROUGH.z1, mats.earthDark, 'ashlar');
  // Timber rain-barrel & carved spout beside trough (X = 100..105, Z = 108..114)
  g.box(100, FLOOR1 + 1, 108, 105, 18, 114, mats.timberMid, 'timber');
  g.box(100, 9, 108, 105, 10, 114, mats.ironDark, 'metal');
  g.box(100, 15, 108, 105, 16, 114, mats.ironDark, 'metal');
  g.box(104, 14, 110, 107, 16, 112, mats.boneIvory, 'ashlar'); // carved bone waterspout

  // West Apron Birch-Timber Jerky Drying Rack (X = 25..41, Z = 109..115)
  g.box(25, FLOOR1 + 1, 111, 27, 24, 113, mats.timberDark, 'timber');
  g.box(39, FLOOR1 + 1, 111, 41, 24, 113, mats.timberDark, 'timber');
  g.box(24, 22, 111, 42, 24, 113, mats.timberWarm, 'timber');
  g.box(25, 15, 111, 41, 16, 113, mats.timberMid, 'timber');

  // Flanking Front +Z Bone-Carved Totem Lantern Pillars (touching cheek walls at X=56 and X=91)
  buildBoneTotemLantern(g, 53, 128, mats);
  buildBoneTotemLantern(g, 94, 128, mats);

  // Front +Z banner mounting crossbars flanking portal
  for (const bx of [58, 89]) {
    g.box(bx - 3, 46, 123, bx + 3, 47, 127, mats.timberDark, 'timber');
  }

  // Hanging Clan Sign Bracket on +Z West Portal Post (X = 57..59, Y = 36..38, Z = 123..129)
  g.box(57, 36, 123, 59, 38, SIGN_GZ + 1, mats.timberDark, 'timber');
  g.box(57, 33, 123, 59, 35, 125, mats.boneIvory, 'ashlar');

  return g;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildRearDoorSubGrid() {
  const sg = new VoxelCraftGrid(15, 25, 4, { voxelSizeMeters: VS });
  const timberDark = paint('timber', PAL.timberDark);
  const hideRusset = paint('plaster', PAL.hideRusset);
  const boneIvory = paint('ashlar', PAL.boneIvory);
  const ironDark = paint('metal', PAL.ironDark);

  sg.box(0, 0, 1, 14, 24, 2, hideRusset, 'plaster');
  for (const y of [0, 11, 23]) {
    sg.box(0, y, 0, 14, y + 1, 3, timberDark, 'timber');
  }
  sg.box(0, 0, 0, 1, 24, 3, timberDark, 'timber');
  sg.box(13, 0, 0, 14, 24, 3, timberDark, 'timber');
  sg.box(10, 11, 0, 11, 14, 3, boneIvory, 'ashlar');
  sg.box(2, 11, 0, 3, 12, 3, ironDark, 'metal');
  return sg;
}

function buildCauldronSubGrid() {
  const sg = new VoxelCraftGrid(8, 10, 8, { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const ironMid = paint('metal', PAL.ironMid);
  const boneIvory = paint('ashlar', PAL.boneIvory);

  // Suspension chain (Y = 6..9)
  sg.box(3, 6, 3, 4, 9, 4, ironMid, 'metal');
  // Iron cauldron body (Y = 0..5)
  sg.box(1, 1, 1, 6, 4, 6, ironDark, 'metal');
  sg.box(2, 0, 2, 5, 0, 5, ironDark, 'metal');
  sg.box(0, 4, 0, 7, 5, 7, ironMid, 'metal');
  // Simmering broth top
  sg.box(2, 5, 2, 5, 5, 5, boneIvory, 'ashlar');
  return sg;
}

function buildWindVaneSubGrid() {
  const sg = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  const timberDark = paint('timber', PAL.timberDark);
  const boneIvory = paint('ashlar', PAL.boneIvory);
  const warPaintRed = paint('plaster', PAL.warPaintRed);
  const warPaintOchre = paint('plaster', PAL.warPaintOchre);

  // Central rotating spindle
  sg.box(5, 0, 1, 6, 9, 2, timberDark, 'timber');
  // Horizontal carved bone-and-feather wind bar
  sg.box(0, 5, 1, 11, 6, 2, boneIvory, 'ashlar');
  sg.box(0, 3, 1, 2, 8, 2, warPaintRed, 'plaster');
  sg.box(9, 4, 1, 11, 7, 2, warPaintOchre, 'plaster');
  return sg;
}

function buildClanSignSubGrid() {
  const sg = new VoxelCraftGrid(10, 11, 4, { voxelSizeMeters: VS });
  const timberDark = paint('timber', PAL.timberDark);
  const hideLight = paint('plaster', PAL.hideLight);
  const warPaintRed = paint('plaster', PAL.warPaintRed);
  const boneIvory = paint('ashlar', PAL.boneIvory);

  sg.box(2, 9, 1, 3, 10, 2, timberDark, 'timber');
  sg.box(6, 9, 1, 7, 10, 2, timberDark, 'timber');
  sg.box(1, 0, 1, 8, 8, 2, timberDark, 'timber');
  sg.box(2, 1, 1, 7, 7, 2, hideLight, 'plaster');
  sg.box(3, 2, 1, 6, 6, 2, warPaintRed, 'plaster');
  sg.box(4, 3, 1, 5, 5, 2, boneIvory, 'ashlar');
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

export function build(id = entryId, ctx = {}) {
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
      position: Object.freeze([toLocalX(58), toLocalY(38), toLocalZ(127.2)]),
      size: Object.freeze([0.64, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerRed,
      amplitude: 0.10,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(89), toLocalY(38), toLocalZ(127.2)]),
      size: Object.freeze([0.64, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerRed,
      amplitude: 0.10,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(14.8), toLocalY(28), toLocalZ(CZ)]),
      size: Object.freeze([0.64, 1.44]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.bannerOchre,
      amplitude: 0.10,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(132.2), toLocalY(28), toLocalZ(CZ)]),
      size: Object.freeze([0.64, 1.44]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.bannerOchre,
      amplitude: 0.10,
      phase: 2.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(30), toLocalY(17), toLocalZ(112.2)]),
      size: Object.freeze([0.42, 0.88]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.jerkyHide,
      amplitude: 0.06,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(36), toLocalY(17), toLocalZ(112.2)]),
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
    waterLayout,
  });

  // Attach 4 separable kinetic submeshes (local pivot centered, ZERO double offset)
  attachKineticChild(
    handle,
    REAR_DOOR_NODE,
    rearDoorGrid,
    [toLocalX(REAR_DOOR_GX + 7.5), toLocalY(REAR_DOOR_GY), toLocalZ(REAR_DOOR_GZ)],
    [toLocalX(REAR_DOOR_GX), toLocalY(REAR_DOOR_GY), toLocalZ(REAR_DOOR_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    CAULDRON_NODE,
    cauldronGrid,
    [toLocalX(CAULDRON_GX), toLocalY(CAULDRON_GY), toLocalZ(CAULDRON_GZ)],
    [toLocalX(CAULDRON_GX), toLocalY(CAULDRON_GY + 10), toLocalZ(CAULDRON_GZ)],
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
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY + 11), toLocalZ(SIGN_GZ)],
    lodLevel
  );

  return handle;
}

export default build;
