/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_runic_pivot_stonewall.js
 * Phase 4 (Wave P4B35 Seat neon01) Building Upgrade:
 * `c9_dws_str_runic_pivot_stonewall` (符文旋转石壁 / Runic Pivot Revolving Masonry Wall).
 *
 * Deepwell Secret-Floor Astral-Runic Pivot Masonry Gatehouse Pavilion (`VS = 0.08m`, grounded
 * at `minY = 0`, Neutral Astral Monastic Order / Sunken-Crown Remnant Wardens):
 * - Grounded stepped dark-basalt & karst-limestone foundation plinth (`minY = 0`) with wide `+Z`
 *   approach stairs, `-Z` secret-passage exit stairs, twin front stone lantern pillars
 *   (`emissive_glow` 3x3x3 + `emissive_rune` caps), and wing gear-housing buttresses spanning
 *   the full occupied footprint (`X=14..137`, `Z=16..119`).
 * - Twin front dry-carved subterranean drainage & runic moat channels (`waterLayout` v2, zero
 *   baked water voxels) fed by twin bronze overflow spouts (`west_moat_spout`, `east_moat_spout`).
 * - Monumental runic stonewall vault with wide passable `+Z` & `-Z` arched portals (zero glass
 *   in passages), three front-west recessed fire-seal trigger plates (`emissive_glow` 3x3x3),
 *   central bronze ball-bearing turntable ring, corbeled crenellated parapet, and a rooftop
 *   bronze-banded pivot-axis mechanism drum housing a glowing astral lock-core (`emissive_rune`).
 * - 10 recessed iron-mullioned runic glass windows (`glassPanes`), 8 Astral Order indigo-and-gold
 *   warning banners (`clothParts`), 6 `atomicSpec` v1 ports, and 4 separable kinetic submeshes
 *   (local pivot centered on rotational axis, zero double offset): `runic_pivot_stonewall_slab`
 *   (`actuator` + `rotate`), `west_transmission_cogwheel` (`gear`), `east_transmission_cogwheel`
 *   (`gear`), and `pivot_turntable_drum_cap` (`rotate`).
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_runic_pivot_stonewall';

const VS = 0.08;
const GRID_W = 152;
const GRID_H = 124;
const GRID_D = 136;

// Grounded occupied footprint envelope: X = 14..137 (9.92m), Z = 16..119 (8.32m)
const ENV_X0 = 14;
const ENV_X1 = 137;
const ENV_Z0 = 16;
const ENV_Z1 = 119;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 76.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 68.0

const CX = 76;
const MID_Z = 68;

const GRADE = 0;
const FLOOR1 = 6;  // 0.48m main passage floor
const PLATE = 60;  // 4.80m parapet cornice height

// Main gatehouse pavilion walls
const WALL_X0 = 26;
const WALL_X1 = 125;
const WALL_Z0 = 30;
const WALL_Z1 = 102;

// Twin front dry-carved subterranean runic moat channels (ZERO water voxels)
const MOAT_W = Object.freeze({
  x0: 26,
  x1: 50,
  z0: 104,
  z1: 115,
  inX0: 28,
  inX1: 48,
  inZ0: 106,
  inZ1: 113,
  bottomVox: 2,
  rimVox: 6,
});
const MOAT_E = Object.freeze({
  x0: 101,
  x1: 125,
  z0: 104,
  z1: 115,
  inX0: 103,
  inX1: 123,
  inZ0: 106,
  inZ1: 113,
  bottomVox: 2,
  rimVox: 6,
});

// Kinetic submesh grid anchors (centered on rotational pivot axes, ZERO double offset)
const SLAB_NODE = 'runic_pivot_stonewall_slab';
const SLAB_GX = CX;
const SLAB_GY = FLOOR1 + 1; // 7
const SLAB_GZ = MID_Z;

const WEST_COG_NODE = 'west_transmission_cogwheel';
const WEST_COG_GX = ENV_X0 + 3; // 17
const WEST_COG_GY = 22;
const WEST_COG_GZ = MID_Z;

const EAST_COG_NODE = 'east_transmission_cogwheel';
const EAST_COG_GX = ENV_X1 - 3; // 134
const EAST_COG_GY = 22;
const EAST_COG_GZ = MID_Z;

const DRUM_CAP_NODE = 'pivot_turntable_drum_cap';
const DRUM_CAP_GX = CX;
const DRUM_CAP_GY = 82;
const DRUM_CAP_GZ = MID_Z;

const toLocalX = (gx) => +((gx - OCC_MID_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - OCC_MID_Z) * VS).toFixed(4);

// Palette grounded in Astral Monastic Karst-Basalt, Burnished Bronze & Runic Cyan/Fire-Seal Amber
const PAL = Object.freeze({
  basaltDeep: 0x262932,
  basaltMid: 0x3a3f4d,
  karstDark: 0x565c6e,
  karstMid: 0x7a8296,
  karstLight: 0xa6aec2,
  slateIndigo: 0x2d3554,
  slateViolet: 0x454b75,
  bronzeDark: 0x594426,
  bronzeMid: 0x8f6e38,
  bronzeBright: 0xc9a052,
  ironDark: 0x22252b,
  runeCyan: 0x66e8ff,
  runeViolet: 0x9b82ff,
  fireSealAmber: 0xff8c38,
  lampGold: 0xffcf70,
  glassAstral: 0x8ac4eb,
  bannerIndigo: 0x2c3c6e,
  bannerGold: 0xd4ab52,
});

// =============================================================================
// TOP-LEVEL STATIC EXPORTS (REQUIRED FOR ATOMIC SPEC V1 & CHANNEL CONTRACTS)
// =============================================================================

export const facadePlan = Object.freeze({
  a: WALL_X0,
  b: WALL_X1,
  c: WALL_Z0,
  d: WALL_Z1,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
  frontFace: '+Z',
  stories: 1,
});

export const interiorMeta = Object.freeze({
  walkable: true,
  entryFace: '+Z',
  floorLevels: Object.freeze([toLocalY(FLOOR1)]),
  clearHeightMeters: +((PLATE - FLOOR1) * VS).toFixed(4),
  rooms: Object.freeze([
    Object.freeze({
      id: 'runic_pivot_passage_hall',
      label: '符文枢轴秘道石室',
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        min: Object.freeze([toLocalX(WALL_X0 + 4), toLocalY(FLOOR1), toLocalZ(WALL_Z0 + 4)]),
        max: Object.freeze([toLocalX(WALL_X1 - 4), toLocalY(PLATE - 2), toLocalZ(WALL_Z1 - 4)]),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});

export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'west_runic_moat',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(MOAT_W.inX0), toLocalZ(MOAT_W.inZ0)]),
        Object.freeze([toLocalX(MOAT_W.inX1 + 1), toLocalZ(MOAT_W.inZ0)]),
        Object.freeze([toLocalX(MOAT_W.inX1 + 1), toLocalZ(MOAT_W.inZ1 + 1)]),
        Object.freeze([toLocalX(MOAT_W.inX0), toLocalZ(MOAT_W.inZ1 + 1)]),
      ]),
      bottomY: toLocalY(MOAT_W.bottomVox),
      levelY: toLocalY(MOAT_W.rimVox - 1.2),
      rimY: toLocalY(MOAT_W.rimVox),
      waveM: 0.012,
    }),
    Object.freeze({
      id: 'east_runic_moat',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(MOAT_E.inX0), toLocalZ(MOAT_E.inZ0)]),
        Object.freeze([toLocalX(MOAT_E.inX1 + 1), toLocalZ(MOAT_E.inZ0)]),
        Object.freeze([toLocalX(MOAT_E.inX1 + 1), toLocalZ(MOAT_E.inZ1 + 1)]),
        Object.freeze([toLocalX(MOAT_E.inX0), toLocalZ(MOAT_E.inZ1 + 1)]),
      ]),
      bottomY: toLocalY(MOAT_E.bottomVox),
      levelY: toLocalY(MOAT_E.rimVox - 1.2),
      rimY: toLocalY(MOAT_E.rimVox),
      waveM: 0.012,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'west_moat_spout',
      kind: 'pour',
      source: Object.freeze([toLocalX(38), toLocalY(14), toLocalZ(105)]),
      receiver: 'west_runic_moat',
      landingXZ: Object.freeze([toLocalX(38), toLocalZ(109)]),
      widthM: 0.14,
    }),
    Object.freeze({
      id: 'east_moat_spout',
      kind: 'pour',
      source: Object.freeze([toLocalX(113), toLocalY(14), toLocalZ(105)]),
      receiver: 'east_runic_moat',
      landingXZ: Object.freeze([toLocalX(113), toLocalZ(109)]),
      widthM: 0.14,
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SLAB_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.57,
    speed: 0.85,
    pivot: Object.freeze([toLocalX(SLAB_GX), toLocalY(SLAB_GY), toLocalZ(SLAB_GZ)]),
  }),
  Object.freeze({
    node: WEST_COG_NODE,
    mode: 'gear',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.55,
    pivot: Object.freeze([toLocalX(WEST_COG_GX), toLocalY(WEST_COG_GY + 7), toLocalZ(WEST_COG_GZ)]),
  }),
  Object.freeze({
    node: EAST_COG_NODE,
    mode: 'gear',
    axis: Object.freeze([1, 0, 0]),
    speed: -0.55,
    pivot: Object.freeze([toLocalX(EAST_COG_GX), toLocalY(EAST_COG_GY + 7), toLocalZ(EAST_COG_GZ)]),
  }),
  Object.freeze({
    node: DRUM_CAP_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.36,
    pivot: Object.freeze([toLocalX(DRUM_CAP_GX), toLocalY(DRUM_CAP_GY), toLocalZ(DRUM_CAP_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_runic_pivot_stonewall',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_pivot_front_portal',
      label: '符文石壁正门拱道',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(114) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(WALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(86) }) }),
    }),
    Object.freeze({
      id: 'sock_fire_seal_trigger',
      label: '三枚火印旋门机关',
      part: SLAB_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: toLocalY(FLOOR1), z: toLocalZ(106) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: toLocalY(24), z: toLocalZ(WALL_Z1 + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: toLocalY(FLOOR1), z: toLocalZ(108) }) }),
    }),
    Object.freeze({
      id: 'sock_turntable_maintenance_bench',
      label: '青铜滚珠校准台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(108), y: toLocalY(FLOOR1), z: toLocalZ(72) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(114), y: toLocalY(FLOOR1 + 9), z: toLocalZ(68) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(106), y: toLocalY(FLOOR1), z: toLocalZ(74) }) }),
    }),
    Object.freeze({
      id: 'sock_west_runic_moat',
      label: '西侧地下护渠石槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(38), y: toLocalY(FLOOR1), z: toLocalZ(117) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(38), y: toLocalY(MOAT_W.rimVox), z: toLocalZ(MOAT_W.z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(38), y: toLocalY(FLOOR1), z: toLocalZ(118) }) }),
    }),
    Object.freeze({
      id: 'sock_warden_lubricant_coffer',
      label: '机关油膏与备件石匣',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: toLocalY(FLOOR1), z: toLocalZ(72) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: toLocalY(FLOOR1 + 7), z: toLocalZ(68) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: toLocalY(FLOOR1), z: toLocalZ(74) }) }),
    }),
    Object.freeze({
      id: 'sock_runic_sequence_stele',
      label: '火印次序铭文石刻',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(106), y: toLocalY(FLOOR1), z: toLocalZ(106) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(106), y: toLocalY(24), z: toLocalZ(WALL_Z1 + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(106), y: toLocalY(FLOOR1), z: toLocalZ(108) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_pivot_front_portal',
      kind: 'door',
      socket: 'sock_pivot_front_portal',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 18), toLocalZ(WALL_Z1)]),
    }),
    Object.freeze({
      id: 'control_runic_pivot_slab',
      kind: 'control',
      socket: 'sock_fire_seal_trigger',
      node: SLAB_NODE,
      at: Object.freeze([toLocalX(46), toLocalY(24), toLocalZ(WALL_Z1 + 2)]),
    }),
    Object.freeze({
      id: 'station_turntable_maintenance',
      kind: 'station',
      domain: 'engineering',
      socket: 'sock_turntable_maintenance_bench',
      at: Object.freeze([toLocalX(114), toLocalY(FLOOR1 + 9), toLocalZ(68)]),
    }),
    Object.freeze({
      id: 'water_west_runic_moat',
      kind: 'water',
      socket: 'sock_west_runic_moat',
      at: Object.freeze([toLocalX(38), toLocalY(MOAT_W.rimVox - 1), toLocalZ(109)]),
    }),
    Object.freeze({
      id: 'storage_warden_lubricant_coffer',
      kind: 'storage',
      slots: 8,
      accepts: Object.freeze(['gear', 'oil', 'relic', 'supply']),
      socket: 'sock_warden_lubricant_coffer',
      at: Object.freeze([toLocalX(36), toLocalY(FLOOR1 + 7), toLocalZ(68)]),
    }),
    Object.freeze({
      id: 'text_runic_sequence_stele',
      kind: 'text',
      socket: 'sock_runic_sequence_stele',
      at: Object.freeze([toLocalX(106), toLocalY(24), toLocalZ(WALL_Z1 + 2)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'runic_pivot_stonewall',
  name: '符文旋转石壁',
  nameEn: 'Runic Pivot Revolving Masonry Wall',
  category: 'building',
  polityId: 'neutral_astral_monastic_order',
  subterraneanFactionId: 'sunken_crown_remnant_wardens',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([WALL_X0, WALL_X1, WALL_Z0, WALL_Z1]),
  minY: 0,
  groundOffsetY: 0,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  waterLayout,
});

// =============================================================================
// MATERIAL & WINDOW HELPERS
// =============================================================================

function makeMats() {
  return {
    basaltDeep: paint('ashlar', PAL.basaltDeep),
    basaltMid: paint('ashlar', PAL.basaltMid),
    karstDark: paint('ashlar', PAL.karstDark),
    karstMid: paint('ashlar', PAL.karstMid),
    karstLight: paint('ashlar', PAL.karstLight),
    slateIndigo: paint('plaster', PAL.slateIndigo),
    slateViolet: paint('plaster', PAL.slateViolet),
    bronzeDark: paint('metal', PAL.bronzeDark),
    bronzeMid: paint('metal', PAL.bronzeMid),
    bronzeBright: paint('metal', PAL.bronzeBright),
    ironDark: paint('metal', PAL.ironDark),
    // Emissive channels use raw integer hex directly with emissive_rune / emissive_glow
    runeCyan: PAL.runeCyan,
    runeViolet: PAL.runeViolet,
    fireSealAmber: PAL.fireSealAmber,
    lampGold: PAL.lampGold,
  };
}

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && (ax + az) <= Math.round(r * 1.42);
}

function addRunicWindow(g, paneRecords, mats, { face, plane, centerU, y0, halfW, height }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const outDir = (face === 'front' || face === 'right') ? 1 : -1;

  if (face === 'front' || face === 'rear') {
    const zMin = Math.min(plane - 3, plane + outDir * 2);
    const zMax = Math.max(plane - 3, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 2, mats.karstLight, 'ashlar');
    g.box(centerU - halfW - 2, y1 + 1, plane - 1, centerU + halfW + 2, y1 + 3, plane + outDir * 2, mats.bronzeDark, 'metal');
    g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW, y1, plane + outDir, mats.karstDark, 'ashlar');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 1, y1, plane + outDir, mats.karstDark, 'ashlar');
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, mats.bronzeMid, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, mats.bronzeMid, 'metal');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(centerU + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(plane + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.glassAstral,
      opacity: 0.46,
    }));
  } else {
    const xMin = Math.min(plane - 3, plane + outDir * 2);
    const xMax = Math.max(plane - 3, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 2, y0 - 1, centerU + halfW + 2, mats.karstLight, 'ashlar');
    g.box(plane - 1, y1 + 1, centerU - halfW - 2, plane + outDir * 2, y1 + 3, centerU + halfW + 2, mats.bronzeDark, 'metal');
    g.box(plane - 1, y0, centerU - halfW - 1, plane + outDir, y1, centerU - halfW, mats.karstDark, 'ashlar');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir, y1, centerU + halfW + 1, mats.karstDark, 'ashlar');
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, mats.bronzeMid, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, mats.bronzeMid, 'metal');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(plane + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(centerU + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.glassAstral,
      opacity: 0.46,
    }));
  }
}

// =============================================================================
// MAIN STATIC VOXEL GRID BUILDER
// =============================================================================

function buildPivotWallGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const mats = makeMats();

  // ---------------------------------------------------------------------------
  // 1. GROUNDED STEPPED RUNES BASALT PLINTH, STAIRS & TWIN MOAT CHANNELS (Y=0..6)
  // ---------------------------------------------------------------------------
  g.box(ENV_X0, 0, WALL_Z0 - 4, ENV_X1, 3, WALL_Z1 + 14, mats.basaltDeep, 'ashlar');
  g.box(WALL_X0 - 4, 4, WALL_Z0 - 2, WALL_X1 + 4, FLOOR1, WALL_Z1 + 13, mats.basaltMid, 'ashlar');
  // Dressed karst stone interior floor & central bronze turntable bearing ring
  g.box(WALL_X0, FLOOR1, WALL_Z0, WALL_X1, FLOOR1, WALL_Z1, mats.karstMid, 'ashlar');
  for (let dz = -15; dz <= 15; dz += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      if (inOctagon(dx, dz, 15) && !inOctagon(dx, dz, 12)) {
        g.box(CX + dx, FLOOR1, MID_Z + dz, CX + dx, FLOOR1, MID_Z + dz, mats.bronzeBright, 'metal');
      }
    }
  }
  // Central floor pivot bearing socket
  g.box(CX - 2, FLOOR1, MID_Z - 2, CX + 2, FLOOR1, MID_Z + 2, mats.bronzeDark, 'metal');

  // Front +Z ceremonial approach stairs touching ENV_Z1 = 119
  g.box(60, 0, 113, 91, 4, 115, mats.karstLight, 'ashlar');
  g.box(62, 0, 116, 89, 2, 117, mats.karstMid, 'ashlar');
  g.box(64, 0, 118, 87, 1, ENV_Z1, mats.basaltMid, 'ashlar');

  // Rear -Z secret-passage exit stairs & buttresses touching ENV_Z0 = 16
  g.box(WALL_X0, 0, ENV_Z0, WALL_X1, FLOOR1, WALL_Z0 - 1, mats.basaltMid, 'ashlar');
  g.box(60, 0, 21, 91, 4, 24, mats.karstLight, 'ashlar');
  g.box(62, 0, ENV_Z0, 89, 2, 20, mats.karstMid, 'ashlar');
  for (const bx of [32, 54, 97, 119]) {
    g.box(bx - 3, 0, ENV_Z0, bx + 3, 28, WALL_Z0 - 1, mats.basaltMid, 'ashlar');
    g.box(bx - 2, 29, ENV_Z0 + 2, bx + 2, 46, WALL_Z0 - 1, mats.karstDark, 'ashlar');
  }

  // Twin front flanking stone lantern pillars (emissive_glow 3x3x3 + emissive_rune cap 2x2x2)
  for (const lx of [56, 95]) {
    g.box(lx - 3, 0, 106, lx + 3, 24, 112, mats.basaltMid, 'ashlar');
    g.box(lx - 2, 25, 107, lx + 2, 27, 111, mats.bronzeDark, 'metal');
    g.box(lx - 1, 28, 108, lx + 1, 30, 110, mats.lampGold, 'emissive_glow');
    g.box(lx - 2, 31, 107, lx + 2, 32, 111, mats.bronzeBright, 'metal');
    g.box(lx - 1, 33, 108, lx, 34, 109, mats.runeCyan, 'emissive_rune');
  }

  // Twin front dry-carved runic moat channels (ZERO water voxels) + bronze spouts
  for (const [moat, sx] of [[MOAT_W, 38], [MOAT_E, 113]]) {
    g.box(moat.x0, 0, moat.z0, moat.x1, moat.rimVox, moat.z1, mats.basaltMid, 'ashlar');
    g.clearBox(moat.inX0, moat.bottomVox + 1, moat.inZ0, moat.inX1, moat.rimVox + 2, moat.inZ1);
    g.box(sx - 2, 13, WALL_Z1 - 1, sx + 2, 16, 106, mats.bronzeMid, 'metal');
    g.box(sx - 1, 12, 104, sx + 1, 15, 106, mats.bronzeBright, 'metal');
  }

  // ---------------------------------------------------------------------------
  // 2. MONUMENTAL RUNIC STONEWALL PAVILION SHELL & WING GEAR HOUSINGS (Y=7..PLATE)
  // ---------------------------------------------------------------------------
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X1, PLATE, WALL_Z0 + 4, mats.karstMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z1 - 4, WALL_X1, PLATE, WALL_Z1, mats.karstMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X0 + 4, PLATE, WALL_Z1, mats.karstMid, 'ashlar');
  g.box(WALL_X1 - 4, FLOOR1 + 1, WALL_Z0, WALL_X1, PLATE, WALL_Z1, mats.karstMid, 'ashlar');

  // Lower dark basalt plinth dado & bronze belt courses around all 4 facades
  for (const [by, bh, col, mat] of [
    [FLOOR1 + 1, 10, mats.basaltMid, 'ashlar'],
    [18, 2, mats.bronzeDark, 'metal'],
    [42, 2, mats.karstLight, 'ashlar'],
    [PLATE - 2, 3, mats.bronzeDark, 'metal'],
  ]) {
    g.box(WALL_X0 - 1, by, WALL_Z0 - 1, WALL_X1 + 1, by + bh - 1, WALL_Z0 + 1, col, mat);
    g.box(WALL_X0 - 1, by, WALL_Z1 - 1, WALL_X1 + 1, by + bh - 1, WALL_Z1 + 1, col, mat);
    g.box(WALL_X0 - 1, by, WALL_Z0 - 1, WALL_X0 + 1, by + bh - 1, WALL_Z1 + 1, col, mat);
    g.box(WALL_X1 - 1, by, WALL_Z0 - 1, WALL_X1 + 1, by + bh - 1, WALL_Z1 + 1, col, mat);
  }

  // West & East Wing Gear-Transmission Buttresses & Horizontal Bronze Drive Axles
  g.box(ENV_X0 + 2, 0, MID_Z - 12, WALL_X0, 40, MID_Z + 12, mats.basaltMid, 'ashlar');
  g.box(WALL_X1, 0, MID_Z - 12, ENV_X1 - 2, 40, MID_Z + 12, mats.basaltMid, 'ashlar');
  // Exposed bronze drive axles supporting WEST_COG_NODE & EAST_COG_NODE
  g.box(WEST_COG_GX, WEST_COG_GY + 5, MID_Z - 2, WALL_X0 + 2, WEST_COG_GY + 9, MID_Z + 2, mats.bronzeDark, 'metal');
  g.box(WALL_X1 - 2, EAST_COG_GY + 5, MID_Z - 2, EAST_COG_GX, EAST_COG_GY + 9, MID_Z + 2, mats.bronzeDark, 'metal');

  // ---------------------------------------------------------------------------
  // 3. GRAND +Z & -Z ARCHED PORTALS + THREE FRONT-WEST FIRE-SEAL TRIGGER PLATES
  // ---------------------------------------------------------------------------
  // Carve wide passable +Z and -Z portals (X = 62..89, Y = 7..42, ZERO glass)
  for (let dx = -14; dx <= 13; dx += 1) {
    const h = 28 + Math.floor(Math.sqrt(Math.max(0, 196 - dx * dx)) * 0.6);
    g.clearBox(CX + dx, FLOOR1 + 1, WALL_Z1 - 5, CX + dx, FLOOR1 + h, WALL_Z1 + 3);
    g.clearBox(CX + dx, FLOOR1 + 1, WALL_Z0 - 3, CX + dx, FLOOR1 + h, WALL_Z0 + 5);
  }
  // Portal arch surrounds & glowing cyan-violet runic seal jambs (emissive_rune >= 2x2x2)
  for (const pz of [WALL_Z1, WALL_Z0]) {
    const outZ = pz === WALL_Z1 ? 1 : -1;
    g.box(59, FLOOR1 + 1, pz - 1, 61, 44, pz + outZ * 2, mats.karstLight, 'ashlar');
    g.box(90, FLOOR1 + 1, pz - 1, 92, 44, pz + outZ * 2, mats.karstLight, 'ashlar');
    g.box(58, 43, pz - 1, 93, 47, pz + outZ * 3, mats.bronzeDark, 'metal');
    g.box(60, 14, pz + outZ * 2, 61, 38, pz + outZ * 2, mats.runeCyan, 'emissive_rune');
    g.box(90, 14, pz + outZ * 2, 91, 38, pz + outZ * 2, mats.runeCyan, 'emissive_rune');
    g.box(68, 44, pz + outZ * 3, 83, 46, pz + outZ * 3, mats.runeViolet, 'emissive_rune');
  }

  // Three Front-West Recessed Fire-Seal Trigger Plates (emissive_glow 3x3x3 amber-orange fire sigils)
  g.box(38, 19, WALL_Z1 - 1, 54, 33, WALL_Z1 + 2, mats.basaltDeep, 'ashlar');
  for (const fx of [41, 46, 51]) {
    g.box(fx - 1, 22, WALL_Z1 + 1, fx + 1, 24, WALL_Z1 + 3, mats.fireSealAmber, 'emissive_glow');
    g.box(fx - 1, 27, WALL_Z1 + 1, fx + 1, 29, WALL_Z1 + 2, mats.bronzeBright, 'metal');
  }
  // Front-East Astral Sequence Inscription Stele Niche (matching lore)
  g.box(98, 19, WALL_Z1 - 1, 114, 33, WALL_Z1 + 2, mats.basaltDeep, 'ashlar');
  g.box(101, 22, WALL_Z1 + 1, 111, 30, WALL_Z1 + 2, mats.karstLight, 'ashlar');
  g.box(104, 24, WALL_Z1 + 2, 108, 28, WALL_Z1 + 2, mats.runeCyan, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 4. RECESSED RUNIC GLASS WINDOWS (6 wall + 4 drum = 10 glassPanes)
  // ---------------------------------------------------------------------------
  for (const wxPos of [46, 106]) {
    addRunicWindow(g, paneRecords, mats, {
      face: 'front',
      plane: WALL_Z1,
      centerU: wxPos,
      y0: 38,
      halfW: 4,
      height: 12,
    });
    addRunicWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: WALL_Z0,
      centerU: wxPos,
      y0: 30,
      halfW: 4,
      height: 14,
    });
  }
  addRunicWindow(g, paneRecords, mats, {
    face: 'left',
    plane: WALL_X0,
    centerU: 44,
    y0: 32,
    halfW: 4,
    height: 14,
  });
  addRunicWindow(g, paneRecords, mats, {
    face: 'right',
    plane: WALL_X1,
    centerU: 44,
    y0: 32,
    halfW: 4,
    height: 14,
  });

  // ---------------------------------------------------------------------------
  // 5. CORBELED PARAPET, ROOF SLAB & BRONZE PIVOT-MECHANISM DRUM (Y = 60..82)
  // ---------------------------------------------------------------------------
  // Solid roof ceiling slab with upper bronze pivot bearing housing descending to Y = 46
  g.box(WALL_X0 - 3, PLATE - 1, WALL_Z0 - 3, WALL_X1 + 3, PLATE + 2, WALL_Z1 + 3, mats.slateIndigo, 'ashlar');
  g.box(CX - 4, 46, MID_Z - 4, CX + 4, PLATE, MID_Z + 4, mats.bronzeDark, 'metal');
  // Crenellated stone parapet around roof perimeter (Y = 63..68)
  for (let x = WALL_X0 - 3; x <= WALL_X1 + 3; x += 8) {
    g.box(x, PLATE + 3, WALL_Z0 - 3, Math.min(WALL_X1 + 3, x + 4), PLATE + 7, WALL_Z0, mats.karstLight, 'ashlar');
    g.box(x, PLATE + 3, WALL_Z1, Math.min(WALL_X1 + 3, x + 4), PLATE + 7, WALL_Z1 + 3, mats.karstLight, 'ashlar');
  }
  for (let z = WALL_Z0 - 3; z <= WALL_Z1 + 3; z += 8) {
    g.box(WALL_X0 - 3, PLATE + 3, z, WALL_X0, PLATE + 7, Math.min(WALL_Z1 + 3, z + 4), mats.karstLight, 'ashlar');
    g.box(WALL_X1, PLATE + 3, z, WALL_X1 + 3, PLATE + 7, Math.min(WALL_Z1 + 3, z + 4), mats.karstLight, 'ashlar');
  }

  // Central Bronze-Banded Octagonal Pivot-Mechanism Drum (Y = 63..82)
  for (let dz = -22; dz <= 22; dz += 1) {
    for (let dx = -22; dx <= 22; dx += 1) {
      if (inOctagon(dx, dz, 22)) {
        g.box(CX + dx, 63, MID_Z + dz, CX + dx, 66, MID_Z + dz, mats.basaltMid, 'ashlar');
      }
      if (inOctagon(dx, dz, 20) && !inOctagon(dx, dz, 15)) {
        g.box(CX + dx, 67, MID_Z + dz, CX + dx, 76, MID_Z + dz, mats.slateViolet, 'plaster');
      }
      if (inOctagon(dx, dz, 21)) {
        g.box(CX + dx, 77, MID_Z + dz, CX + dx, 79, MID_Z + dz, mats.bronzeDark, 'metal');
      }
      if (inOctagon(dx, dz, 14)) {
        g.box(CX + dx, 80, MID_Z + dz, CX + dx, 82, MID_Z + dz, mats.bronzeMid, 'metal');
      }
    }
  }
  // Carve 4 drum observation windows + glowing central astral lock-core crystal (emissive_rune 4x6x4)
  g.clearBox(CX - 5, 69, MID_Z + 14, CX + 5, 75, MID_Z + 22);
  g.clearBox(CX - 5, 69, MID_Z - 22, CX + 5, 75, MID_Z - 14);
  g.clearBox(CX + 14, 69, MID_Z - 5, CX + 22, 75, MID_Z + 5);
  g.clearBox(CX - 22, 69, MID_Z - 5, CX - 14, 75, MID_Z + 5);
  g.box(CX - 2, 67, MID_Z - 2, CX + 2, 76, MID_Z + 2, mats.runeCyan, 'emissive_rune');

  // Record 4 drum glazing panes
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(72), toLocalZ(MID_Z + 18)]),
    size: Object.freeze([+(10 * VS).toFixed(4), +(6 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassAstral,
    opacity: 0.45,
  }));
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(72), toLocalZ(MID_Z - 18)]),
    size: Object.freeze([+(10 * VS).toFixed(4), +(6 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassAstral,
    opacity: 0.45,
  }));
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX + 18), toLocalY(72), toLocalZ(MID_Z)]),
    size: Object.freeze([+(10 * VS).toFixed(4), +(6 * VS).toFixed(4)]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    tint: PAL.glassAstral,
    opacity: 0.45,
  }));
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX - 18), toLocalY(72), toLocalZ(MID_Z)]),
    size: Object.freeze([+(10 * VS).toFixed(4), +(6 * VS).toFixed(4)]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    tint: PAL.glassAstral,
    opacity: 0.45,
  }));

  // ---------------------------------------------------------------------------
  // 6. INTERIOR: CALIBRATION WORKBENCH & LUBRICANT COFFER
  // ---------------------------------------------------------------------------
  g.box(110, FLOOR1 + 1, 62, 120, FLOOR1 + 8, 74, mats.basaltMid, 'ashlar');
  g.box(112, FLOOR1 + 9, 65, 117, FLOOR1 + 11, 71, mats.bronzeBright, 'metal');
  g.box(32, FLOOR1 + 1, 62, 42, FLOOR1 + 7, 74, mats.basaltDeep, 'ashlar');
  g.box(34, FLOOR1 + 8, 64, 40, FLOOR1 + 9, 72, mats.bronzeMid, 'metal');

  // Banner mounting brackets on Front & Rear walls
  for (const bx of [32, 60, 91, 119]) {
    g.box(bx - 2, 54, WALL_Z1, bx + 2, 56, WALL_Z1 + 3, mats.bronzeDark, 'metal');
    g.box(bx - 2, 54, WALL_Z0 - 3, bx + 2, 56, WALL_Z0, mats.bronzeDark, 'metal');
  }

  return g;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildPivotStonewallSlabSubGrid() {
  // Massive central carved runic basalt-and-bronze revolving stonewall slab (24 x 38 x 6)
  // Centered on its vertical bronze pivot axis (X = 12, Z = 3)
  const sg = new VoxelCraftGrid(24, 38, 6, { voxelSizeMeters: VS });
  const basaltMid = paint('ashlar', PAL.basaltMid);
  const karstLight = paint('ashlar', PAL.karstLight);
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeBright = paint('metal', PAL.bronzeBright);

  // Solid stone slab & bronze perimeter frame
  sg.box(1, 1, 1, 22, 36, 4, basaltMid, 'ashlar');
  sg.box(0, 0, 1, 23, 2, 4, bronzeDark, 'metal');
  sg.box(0, 35, 1, 23, 37, 4, bronzeDark, 'metal');
  sg.box(0, 0, 1, 1, 37, 4, bronzeDark, 'metal');
  sg.box(22, 0, 1, 23, 37, 4, bronzeDark, 'metal');
  // Central vertical bronze pivot shaft
  sg.box(11, 0, 0, 12, 37, 5, bronzeBright, 'metal');
  // Carved karst relief & glowing cyan/violet astral rune matrix on BOTH faces (Z=0 and Z=5)
  sg.box(4, 6, 0, 19, 31, 5, karstLight, 'ashlar');
  sg.box(6, 8, 0, 17, 29, 5, basaltMid, 'ashlar');
  sg.box(10, 12, 0, 13, 25, 5, PAL.runeCyan, 'emissive_rune');
  sg.box(7, 17, 0, 16, 20, 5, PAL.runeViolet, 'emissive_rune');
  return sg;
}

function buildTransmissionCogSubGrid() {
  // Exposed bronze transmission cogwheel (4 x 14 x 14, rotates around local X)
  const sg = new VoxelCraftGrid(4, 14, 14, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeBright = paint('metal', PAL.bronzeBright);

  sg.box(0, 5, 5, 3, 8, 8, bronzeDark, 'metal');
  sg.box(1, 0, 6, 2, 13, 7, bronzeBright, 'metal');
  sg.box(1, 6, 0, 2, 7, 13, bronzeBright, 'metal');
  sg.box(1, 2, 2, 2, 11, 3, bronzeDark, 'metal');
  sg.box(1, 2, 10, 2, 11, 11, bronzeDark, 'metal');
  sg.box(1, 2, 2, 2, 3, 11, bronzeDark, 'metal');
  sg.box(1, 10, 2, 2, 11, 11, bronzeDark, 'metal');
  return sg;
}

function buildDrumCapSubGrid() {
  // Rooftop bronze counterweight & astral vane ring (14 x 10 x 14, rotates around local Y)
  const sg = new VoxelCraftGrid(14, 10, 14, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeBright = paint('metal', PAL.bronzeBright);

  sg.box(6, 0, 6, 7, 9, 7, bronzeDark, 'metal');
  sg.box(1, 4, 6, 12, 6, 7, bronzeBright, 'metal');
  sg.box(6, 4, 1, 7, 6, 12, bronzeBright, 'metal');
  sg.box(5, 7, 5, 8, 9, 8, PAL.runeCyan, 'emissive_rune');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(
    `${entryId}__${nodeName}`,
    subGrid,
    { roughness: 0.56, metalness: 0.36, groundOffsetY: 0, lodLevel }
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
  const g = buildPivotWallGrid(paneRecords);

  const slabGrid = buildPivotStonewallSlabSubGrid();
  const westCogGrid = buildTransmissionCogSubGrid();
  const eastCogGrid = buildTransmissionCogSubGrid();
  const drumCapGrid = buildDrumCapSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(slabGrid, SLAB_NODE);
  ctx?.inspectGrid?.(westCogGrid, WEST_COG_NODE);
  ctx?.inspectGrid?.(eastCogGrid, EAST_COG_NODE);
  ctx?.inspectGrid?.(drumCapGrid, DRUM_CAP_NODE);

  // 8 Astral Order indigo-and-gold runic warning banners
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(32), toLocalY(45), toLocalZ(WALL_Z1 + 3.2)]),
      size: Object.freeze([0.52, 1.56]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerIndigo,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(60), toLocalY(45), toLocalZ(WALL_Z1 + 3.2)]),
      size: Object.freeze([0.52, 1.56]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(91), toLocalY(45), toLocalZ(WALL_Z1 + 3.2)]),
      size: Object.freeze([0.52, 1.56]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(119), toLocalY(45), toLocalZ(WALL_Z1 + 3.2)]),
      size: Object.freeze([0.52, 1.56]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerIndigo,
      amplitude: 0.08,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(32), toLocalY(45), toLocalZ(WALL_Z0 - 3.2)]),
      size: Object.freeze([0.52, 1.56]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerIndigo,
      amplitude: 0.08,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(60), toLocalY(45), toLocalZ(WALL_Z0 - 3.2)]),
      size: Object.freeze([0.52, 1.56]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 3.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(91), toLocalY(45), toLocalZ(WALL_Z0 - 3.2)]),
      size: Object.freeze([0.52, 1.56]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 3.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(119), toLocalY(45), toLocalZ(WALL_Z0 - 3.2)]),
      size: Object.freeze([0.52, 1.56]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerIndigo,
      amplitude: 0.08,
      phase: 4.4,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.72,
    metalness: 0.24,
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
    SLAB_NODE,
    slabGrid,
    [toLocalX(SLAB_GX), toLocalY(SLAB_GY), toLocalZ(SLAB_GZ)],
    [toLocalX(SLAB_GX), toLocalY(SLAB_GY), toLocalZ(SLAB_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    WEST_COG_NODE,
    westCogGrid,
    [toLocalX(WEST_COG_GX), toLocalY(WEST_COG_GY), toLocalZ(WEST_COG_GZ)],
    [toLocalX(WEST_COG_GX), toLocalY(WEST_COG_GY + 7), toLocalZ(WEST_COG_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    EAST_COG_NODE,
    eastCogGrid,
    [toLocalX(EAST_COG_GX), toLocalY(EAST_COG_GY), toLocalZ(EAST_COG_GZ)],
    [toLocalX(EAST_COG_GX), toLocalY(EAST_COG_GY + 7), toLocalZ(EAST_COG_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    DRUM_CAP_NODE,
    drumCapGrid,
    [toLocalX(DRUM_CAP_GX), toLocalY(DRUM_CAP_GY), toLocalZ(DRUM_CAP_GZ)],
    [toLocalX(DRUM_CAP_GX), toLocalY(DRUM_CAP_GY), toLocalZ(DRUM_CAP_GZ)],
    lodLevel
  );

  return handle;
}

export default build;
