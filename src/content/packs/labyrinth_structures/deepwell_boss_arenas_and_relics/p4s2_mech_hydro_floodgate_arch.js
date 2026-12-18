/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p4s2_mech_hydro_floodgate_arch.js
 * Phase 4 Upgrade: `c8_dwb_mech_hydro_floodgate_arch` (机械水力防洪闸拱门 / Mechanical Hydro-Floodgate Arch)
 * Variant B High-Resolution In-Place Craft Upgrade (VS = 0.0625m, S = 1.28)
 *
 * Deepwell Floor 76 subterranean aqueduct lock & boss-arena deluge floodgate arch:
 *  - Grounded megalithic twin sluice piers & stepped cutwater wing walls (y = 0..10, 0.6875m flanking
 *    inspection walkways) framing a deeply recessed dry-masonry central spillway flume (ZERO baked
 *    voxel water).
 *  - Strict `waterLayout` v2 combining 2 dry-cavity channel pools (`upstream_reservoir_channel` and
 *    `downstream_sluice_basin`) with 2 active spillway deluge pours (`west_spillway_deluge_pour`,
 *    `east_spillway_deluge_pour`).
 *  - Grand dressed-stone radial voussoir spillway arch (`archRing`) and stepped cutwater pilasters
 *    (`steppedPier`) supporting an overhead hydraulic winch control gallery with 8 arched
 *    iron-mullioned glazed windows (glassPanes: 8), verdigris-copper & slate hipped roof, bronze
 *    pressure-relief cupola, and 4 teal-and-gold hydraulic bureau banners & curtains (clothParts: 4).
 *  - Glowing water-level rune gauge steles (`emissive_rune` on both piers), twin amber floodgate
 *    warning beacons (`emissive_glow`), and warm control-room signal lamps.
 *  - 3 separable pivot-centered kinetic submeshes (ZERO double offset): cast-iron bronze-studded
 *    lifting sluice gate leaf (`actuator`+`translate`), West-flume paddle hydro-turbine wheel
 *    (`rotate`), and overhead bronze capstan winch drive gear (`gear`).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_dwb_mech_hydro_floodgate_arch';

const VS = 0.0625;
const GRID_W = 204; // 12.75m
const GRID_H = 174; // 10.875m
const GRID_D = 180; // 11.25m

const EXT_X0 = 8;
const EXT_X1 = 197;
const EXT_Z0 = 13;
const EXT_Z1 = 166;

const BODY_X0 = 26;
const BODY_X1 = 179;
const BODY_Z0 = 33;
const BODY_Z1 = 146;
const MID_X = 102;
const MID_Z = 90;

const GRADE = 0;
const FLUME_FLOOR = 3;
const PLINTH_TOP = 10; // 0.6875m walkable flanking inspection walkways
const ARCH_SPRING_Y = 49;
const GALLERY_FLOOR_Y = 84;
const PLATE_Y = 123;
const ROOF_TOP = 149;

const CHANNEL_X0 = 79;
const CHANNEL_X1 = 125;

const TIGHT_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 103
const TIGHT_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 90

const staticToX = (gx) => +((gx - TIGHT_CX) * VS).toFixed(4);
const staticToY = (gy) => +(gy * VS).toFixed(4);
const staticToZ = (gz) => +((gz - TIGHT_CZ) * VS).toFixed(4);

const MAT_SOLID = 'default';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';
const MAT_RUNE = 'emissive_rune';

const r3 = (n) => Number(n.toFixed(3));

export const facadePlan = Object.freeze({
  a: BODY_X0,
  b: BODY_X1,
  c: BODY_Z0,
  d: BODY_Z1,
  grade: PLINTH_TOP,
  plate: PLATE_Y,
});

// Strict waterLayout v2 with upstream/downstream dry-cavity sluice pools + spillway deluge pours


export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'hydro_sluice_gate_leaf',
    node: 'hydro_sluice_gate_leaf',
    label: '重型铜钉铸铁防洪闸板',
    mode: 'actuator',
    travel: 'translate',
    axis: Object.freeze([0, 1, 0]),
    distance: 2.0,
    speed: 0.65,
    pivot: Object.freeze([staticToX(MID_X), staticToY(31), staticToZ(MID_Z)]),
  }),
  Object.freeze({
    id: 'hydro_west_turbine_wheel',
    node: 'hydro_west_turbine_wheel',
    label: '西侧水力涡轮桨轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.25,
    pivot: Object.freeze([staticToX(82), staticToY(23), staticToZ(118)]),
  }),
  Object.freeze({
    id: 'hydro_winch_drive_gear',
    node: 'hydro_winch_drive_gear',
    label: '闸门启闭青铜主齿轮',
    mode: 'gear',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.9,
    teeth: 12,
    pivot: Object.freeze([staticToX(MID_X), staticToY(105), staticToZ(140)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'floodgate_sluice_socket',
      part: 'hydro_sluice_gate_leaf',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(56), y: staticToY(PLINTH_TOP + 1), z: staticToZ(148) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(31), z: staticToZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(56), y: staticToY(PLINTH_TOP + 1), z: staticToZ(156) }) }),
    }),
    Object.freeze({
      id: 'winch_gear_socket',
      part: 'hydro_winch_drive_gear',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(GALLERY_FLOOR_Y + 1), z: staticToZ(128) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(105), z: staticToZ(140) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(GALLERY_FLOOR_Y + 1), z: staticToZ(123) }) }),
    }),
    Object.freeze({
      id: 'turbine_wheel_socket',
      part: 'hydro_west_turbine_wheel',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(61), y: staticToY(PLINTH_TOP + 1), z: staticToZ(118) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(82), y: staticToY(23), z: staticToZ(118) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(56), y: staticToY(PLINTH_TOP + 1), z: staticToZ(125) }) }),
    }),
    Object.freeze({
      id: 'water_gauge_inspection_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(146), y: staticToY(PLINTH_TOP + 1), z: staticToZ(148) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(129), y: staticToY(28), z: staticToZ(143) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(151), y: staticToY(PLINTH_TOP + 1), z: staticToZ(156) }) }),
    }),
    Object.freeze({
      id: 'warning_beacon_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(69), y: staticToY(PLINTH_TOP + 1), z: staticToZ(151) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(69), y: staticToY(67), z: staticToZ(148) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(69), y: staticToY(PLINTH_TOP + 1), z: staticToZ(159) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'floodgate_release_mechanism',
      kind: 'station',
      domain: 'hydraulic_floodgate',
      node: 'hydro_sluice_gate_leaf',
      socket: 'floodgate_sluice_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(31), staticToZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'capstan_winch_station',
      kind: 'station',
      domain: 'hydraulic_winch',
      node: 'hydro_winch_drive_gear',
      socket: 'winch_gear_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(105), staticToZ(140)]),
    }),
    Object.freeze({
      id: 'hydro_turbine_drive',
      kind: 'station',
      domain: 'hydro_power',
      node: 'hydro_west_turbine_wheel',
      socket: 'turbine_wheel_socket',
      at: Object.freeze([staticToX(82), staticToY(23), staticToZ(118)]),
    }),
    Object.freeze({
      id: 'rune_water_gauge_station',
      kind: 'station',
      domain: 'water_level_telemetry',
      socket: 'water_gauge_inspection_socket',
      at: Object.freeze([staticToX(129), staticToY(28), staticToZ(143)]),
    }),
    Object.freeze({
      id: 'floodgate_warning_light',
      kind: 'light',
      socket: 'warning_beacon_socket',
      at: Object.freeze([staticToX(69), staticToY(67), staticToZ(148)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '水力防洪闸拱门',
  nameZh: '水力防洪闸拱门',
  nameEn: 'Mechanical Hydro-Floodgate Arch',
  lore: '深井七十六层暗河水坝双墩石拱重闸，中央干腔泄洪槽悬升降铜钉铸铁闸板，西侧涡轮水车轮与顶楼启闭青铜齿轮联动，双墩嵌水位标尺符文柱与琥珀警示灯。',
  category: 'building',
  archetype: 'LabyrinthInhabitedStructureBase',
  baseClass: 'LabyrinthInhabitedStructureBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 2,
  footprintW: r3((EXT_X1 - EXT_X0 + 1) * VS),
  footprintD: r3((EXT_Z1 - EXT_Z0 + 1) * VS),
  wallHeightM: r3(PLATE_Y * VS),
  totalHeightM: r3(167 * VS),
  roofStyle: 'verdigris_copper_and_slate_hipped_winch_house_roof',
  massingTopology: 'twin_pier_hydraulic_floodgate_arch_with_overhead_winch_gallery',
  signatureFeature: 'lifting_iron_sluice_gate_hydro_turbine_wheel_bronze_gear_and_spillway_flows',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  tags: Object.freeze(['labyrinth_structures', 'deepwell_arena', 'floodgate_arch', 'deluge_flush']),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((GALLERY_FLOOR_Y - PLINTH_TOP) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_spillway_arch_channel',
      name: '中央泄洪石拱水道',
      floor: 1,
      floorYMeters: r3((PLINTH_TOP + 1) * VS),
      bounds: Object.freeze({
        min: Object.freeze([staticToX(CHANNEL_X0), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0)]),
        max: Object.freeze([staticToX(CHANNEL_X1), staticToY(GALLERY_FLOOR_Y - 2), staticToZ(BODY_Z1)]),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'floodgate_spillway_arch',
      facing: '+Z',
      widthMeters: r3((CHANNEL_X1 - CHANNEL_X0) * VS),
      heightMeters: r3(66 * VS),
      center: Object.freeze([staticToX(MID_X), staticToY(41), staticToZ(BODY_Z1)]),
    }),
  ]),
  levels: Object.freeze([
    Object.freeze({
      id: 'pier_inspection_walkways',
      floorY: staticToY(PLINTH_TOP + 1),
      bounds: Object.freeze({
        min: Object.freeze([staticToX(13), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0)]),
        max: Object.freeze([staticToX(192), staticToY(GALLERY_FLOOR_Y - 2), staticToZ(BODY_Z1)]),
      }),
    }),
  ]),
});

// =========================================================================
// Palette (Hydraulic Basalt/Granite, Cast Iron, Copper/Patina, Riveted Bronze,
// Slate Roof, Teal Bureau Banners, Amber Warning Beacons & Aqua Water-Level Runes)
// =========================================================================
const PAL = Object.freeze({
  stoneDark: 0x353c42,
  stoneMid: 0x505a63,
  stoneLight: 0x737f8a,
  stoneTrim: 0x97a2ac,
  ironDark: 0x22272e,
  ironMid: 0x3b434f,
  copperPipe: 0xb86d3b,
  copperPatina: 0x4b7d75,
  bronzeDark: 0x7a5f32,
  bronzeBright: 0xc99c47,
  slateDark: 0x2a353f,
  slateMid: 0x3d4b58,
  bannerTeal: 0x245d6b,
  curtainSlate: 0x4e5a63,
  lampWarn: 0xffc857,
  runeAqua: 0x56e4f5,
});

const painterCache = new Map();
function getPainter(surface, hex) {
  const key = `${surface}_${hex}`;
  let fn = painterCache.get(key);
  if (!fn) {
    fn = paint(surface, hex);
    painterCache.set(key, fn);
  }
  return fn;
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = MAT_SOLID, isFar = false) {
  const xa = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  const fn = isFar ? null : getPainter(surface, hex);
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const c = (isFar || mat === MAT_GLOW || mat === MAT_RUNE) ? hex : fn(x, y, z);
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function computeTightMapper(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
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
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  return {
    toX: (gx) => +((gx - cx) * VS).toFixed(4),
    toY: (gy) => +((gy - minY) * VS).toFixed(4),
    toZ: (gz) => +((gz - cz) * VS).toFixed(4),
  };
}

function buildKineticChild(name, gChild, offCellsX, offCellsY, offCellsZ, worldPos, lodLevel) {
  const childRes = buildCraftAssetHandle(`${entryId}_${name}`, gChild, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = childRes?.object3D?.buffers ?? [];
  const offX = offCellsX * VS;
  const offY = offCellsY * VS;
  const offZ = offCellsZ * VS;

  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] - offX;
      pos[i + 1] = b.positions[i + 1] - offY;
      pos[i + 2] = b.positions[i + 2] - offZ;
    }
    return {
      ...b,
      name: b.materialKey,
      positions: pos,
    };
  });

  return {
    name,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

// =========================================================================
// Architectural Sub-Assemblies
// =========================================================================

function buildAqueductFoundationAndDryFlume(g, isFar) {
  // Grounded stone dam bed defining exact tight bbox [EXT_X0..EXT_X1, EXT_Z0..EXT_Z1]
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, FLUME_FLOOR, EXT_Z1, 'ashlar', PAL.stoneDark, MAT_SOLID, isFar);

  // Flanking stone embankment piers & inspection walkways on West and East
  fillBox(g, EXT_X0 + 3, FLUME_FLOOR + 1, EXT_Z0 + 3, CHANNEL_X0 - 1, PLINTH_TOP, EXT_Z1 - 3, 'ashlar', PAL.stoneMid, MAT_SOLID, isFar);
  fillBox(g, CHANNEL_X1 + 1, FLUME_FLOOR + 1, EXT_Z0 + 3, EXT_X1 - 3, PLINTH_TOP, EXT_Z1 - 3, 'ashlar', PAL.stoneMid, MAT_SOLID, isFar);

  // Upstream & downstream dry-masonry spillway curb walls (ZERO baked water)
  fillBox(g, CHANNEL_X0 - 3, FLUME_FLOOR + 1, 15, CHANNEL_X0 + 1, 18, 83, 'ashlar', PAL.stoneLight, MAT_SOLID, isFar);
  fillBox(g, CHANNEL_X1 - 1, FLUME_FLOOR + 1, 15, CHANNEL_X1 + 3, 18, 83, 'ashlar', PAL.stoneLight, MAT_SOLID, isFar);
  fillBox(g, CHANNEL_X0 - 3, FLUME_FLOOR + 1, 96, CHANNEL_X0 + 1, 13, 164, 'ashlar', PAL.stoneLight, MAT_SOLID, isFar);
  fillBox(g, CHANNEL_X1 - 1, FLUME_FLOOR + 1, 96, CHANNEL_X1 + 3, 13, 164, 'ashlar', PAL.stoneLight, MAT_SOLID, isFar);
  // End retain sills closing upstream (z = 15) and downstream (z = 164) channel beds
  fillBox(g, CHANNEL_X0, FLUME_FLOOR + 1, 15, CHANNEL_X1, 17, 18, 'ashlar', PAL.stoneDark, MAT_SOLID, isFar);
  fillBox(g, CHANNEL_X0, FLUME_FLOOR + 1, 161, CHANNEL_X1, 12, 164, 'ashlar', PAL.stoneDark, MAT_SOLID, isFar);
  // Central low masonry weir sill underneath the floodgate leaf (z = 84..95, y = 4..12)
  fillBox(g, CHANNEL_X0, FLUME_FLOOR + 1, 84, CHANNEL_X1, 12, 95, 'ashlar', PAL.stoneDark, MAT_SOLID, isFar);

  // Smooth stepped +Z inspection access stairs on both West & East embankments
  for (let s = 0; s < 6; s += 1) {
    const z0 = 151 + s * 2;
    const yTop = PLINTH_TOP - s;
    fillBox(g, 41, FLUME_FLOOR + 1, z0, 61, yTop, z0 + 1, 'ashlar', PAL.stoneTrim, MAT_SOLID, isFar);
    fillBox(g, 143, FLUME_FLOOR + 1, z0, 164, yTop, z0 + 1, 'ashlar', PAL.stoneTrim, MAT_SOLID, isFar);
  }

  // Horizontal forged-iron turbine axle protruding solidly from West pier into downstream flume
  fillBox(g, 72, 22, 117, 84, 24, 119, 'metal', PAL.ironDark, MAT_METAL, isFar);
  if (!isFar) {
    // Copper high-pressure hydraulic siphon pipes along both inner flume walls
    fillBox(g, CHANNEL_X0 - 1, 18, 38, CHANNEL_X0, 20, 141, 'metal', PAL.copperPipe, MAT_METAL, isFar);
    fillBox(g, CHANNEL_X1, 18, 38, CHANNEL_X1 + 1, 20, 141, 'metal', PAL.copperPipe, MAT_METAL, isFar);
  }
}

function buildTwinPiersAndSpillwayArch(g, isFar) {
  const y0 = PLINTH_TOP + 1;

  // 1. Megalithic West Pier & East Pier
  fillBox(g, BODY_X0, y0, BODY_Z0, CHANNEL_X0 - 3, GALLERY_FLOOR_Y, BODY_Z1, 'ashlar', PAL.stoneMid, MAT_SOLID, isFar);
  fillBox(g, CHANNEL_X1 + 3, y0, BODY_Z0, BODY_X1, GALLERY_FLOOR_Y, BODY_Z1, 'ashlar', PAL.stoneMid, MAT_SOLID, isFar);

  // Stepped cutwater buttresses on North (-Z) & South (+Z) pier faces
  for (const px of [38, 67, 138, 166]) {
    fillBox(g, px - 5, y0, BODY_Z0 - 8, px + 5, 54, BODY_Z0, 'ashlar', PAL.stoneDark, MAT_SOLID, isFar);
    fillBox(g, px - 4, 55, BODY_Z0 - 4, px + 4, GALLERY_FLOOR_Y, BODY_Z0, 'ashlar', PAL.stoneLight, MAT_SOLID, isFar);
    fillBox(g, px - 5, y0, BODY_Z1, px + 5, 54, BODY_Z1 + 8, 'ashlar', PAL.stoneDark, MAT_SOLID, isFar);
    fillBox(g, px - 4, 55, BODY_Z1, px + 4, GALLERY_FLOOR_Y, BODY_Z1 + 4, 'ashlar', PAL.stoneLight, MAT_SOLID, isFar);
  }

  // Hollow inspection chambers inside West & East piers with arched viewing windows (glassPanes #1-#2)
  clearBox(g, 33, y0 + 3, 61, 67, 67, 118);
  clearBox(g, 138, y0 + 3, 61, 172, 67, 118);

  // 2. Grand Dressed-Stone Spillway Arch Bridge spanning CHANNEL_X0-3..CHANNEL_X1+3, y = ARCH_SPRING_Y..GALLERY_FLOOR_Y
  fillBox(g, CHANNEL_X0 - 3, ARCH_SPRING_Y, BODY_Z0, CHANNEL_X1 + 3, GALLERY_FLOOR_Y, BODY_Z1, 'ashlar', PAL.stoneMid, MAT_SOLID, isFar);

  // 6.25cm Architectural Relief: stepped pilasters & radial stone voussoir arches on pier facades
  {
    const pStoneDark = isFar ? PAL.stoneDark : getPainter('ashlar', PAL.stoneDark);
    const pStoneTrim = isFar ? PAL.stoneTrim : getPainter('ashlar', PAL.stoneTrim);
    const pBronzeBright = isFar ? PAL.bronzeBright : getPainter('metal', PAL.bronzeBright);

    const fSouth = wallFrame(g, 'front', BODY_Z1);
    const fNorth = wallFrame(g, 'rear', BODY_Z0);
    const fWest = wallFrame(g, 'left', BODY_X0);
    const fEast = wallFrame(g, 'right', BODY_X1);

    // Grand spillway radial stone arch rings on South & North facades
    archRing(fSouth, {
      center: MID_X,
      spring: ARCH_SPRING_Y,
      radius: 23,
      thickness: 4,
      depth: 3,
      stone: pStoneTrim,
      joint: PAL.stoneDark,
      key: pBronzeBright,
    });
    archRing(fNorth, {
      center: MID_X,
      spring: ARCH_SPRING_Y,
      radius: 23,
      thickness: 4,
      depth: 3,
      stone: pStoneTrim,
      joint: PAL.stoneDark,
      key: pBronzeBright,
    });

    // Stepped pilasters flanking West & East pier viewing windows
    for (const cz of [44, 68, 112, 136]) {
      steppedPier(fWest, { center: cz, base: y0, spring: GALLERY_FLOOR_Y - 2, half: 2, stone: pStoneDark, trim: pStoneTrim });
      steppedPier(fEast, { center: cz, base: y0, spring: GALLERY_FLOOR_Y - 2, half: 2, stone: pStoneDark, trim: pStoneTrim });
    }
    // Arched voussoir crowns over West & East pier windows
    archRing(fWest, { center: MID_Z, spring: 55, radius: 13, thickness: 3, depth: 3, stone: pStoneTrim, joint: PAL.stoneDark, key: pBronzeBright });
    archRing(fEast, { center: MID_Z, spring: 55, radius: 13, thickness: 3, depth: 3, stone: pStoneTrim, joint: PAL.stoneDark, key: pBronzeBright });
  }

  // Carve West & East outer pier windows cleanly underneath arch rings
  clearBox(g, BODY_X0 - 4, 36, 77, BODY_X0 + 9, 59, 103);
  clearBox(g, BODY_X1 - 9, 36, 77, BODY_X1 + 4, 59, 103);
  fillBox(g, BODY_X0 - 2, 34, 75, BODY_X0 + 6, 36, 105, 'ashlar', PAL.stoneTrim, MAT_SOLID, isFar);
  fillBox(g, BODY_X1 - 6, 34, 75, BODY_X1 + 2, 36, 105, 'ashlar', PAL.stoneTrim, MAT_SOLID, isFar);
  if (!isFar) {
    fillBox(g, BODY_X0 + 1, 36, MID_Z, BODY_X0 + 1, 59, MID_Z, 'metal', PAL.ironDark, MAT_METAL, isFar);
    fillBox(g, BODY_X1 - 1, 36, MID_Z, BODY_X1 - 1, 59, MID_Z, 'metal', PAL.ironDark, MAT_METAL, isFar);
  }

  // Carve semicircular arched spillway vault cleanly through North-to-South (clearBox!)
  const archR = (CHANNEL_X1 - CHANNEL_X0) * 0.5; // 23
  for (let x = CHANNEL_X0; x <= CHANNEL_X1; x += 1) {
    const dx = (x - MID_X) / archR;
    const archRise = Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 23);
    clearBox(g, x, FLUME_FLOOR + 1, BODY_Z0 - 4, x, ARCH_SPRING_Y + archRise, BODY_Z1 + 4);
  }
  // Bronze keystone emblems on South & North arch crowns
  fillBox(g, MID_X - 4, 72, BODY_Z1 - 1, MID_X + 4, 80, BODY_Z1 + 4, 'metal', PAL.bronzeBright, MAT_METAL, isFar);
  fillBox(g, MID_X - 4, 72, BODY_Z0 - 4, MID_X + 4, 80, BODY_Z0 + 1, 'metal', PAL.bronzeBright, MAT_METAL, isFar);

  // Heavy forged-iron vertical floodgate rack guides inside the arch
  fillBox(g, CHANNEL_X0 - 4, FLUME_FLOOR + 1, MID_Z - 3, CHANNEL_X0 - 1, GALLERY_FLOOR_Y, MID_Z + 3, 'metal', PAL.ironDark, MAT_METAL, isFar);
  fillBox(g, CHANNEL_X1 + 1, FLUME_FLOOR + 1, MID_Z - 3, CHANNEL_X1 + 4, GALLERY_FLOOR_Y, MID_Z + 3, 'metal', PAL.ironDark, MAT_METAL, isFar);

  // 3. Glowing Water-Level Rune Gauge Steles inlaid on both South inner pier cheeks (emissive_rune)
  for (const rx of [CHANNEL_X0 - 5, CHANNEL_X1 + 2]) {
    fillBox(g, rx - 1, 18, BODY_Z1 - 1, rx + 4, 38, BODY_Z1 + 3, 'metal', PAL.bronzeDark, MAT_METAL, isFar);
    fillBox(g, rx, 20, BODY_Z1 + 1, rx + 3, 36, BODY_Z1 + 3, 'metal', PAL.runeAqua, MAT_RUNE, isFar);
  }

  // 4. Twin Amber Floodgate Warning Signal Lamps flanking South arch crown (emissive_glow)
  for (const lx of [69, 136]) {
    fillBox(g, lx - 1, 70, BODY_Z1, lx + 1, 73, BODY_Z1 + 6, 'metal', PAL.ironDark, MAT_METAL, isFar);
    fillBox(g, lx - 2, 68, BODY_Z1 + 4, lx + 2, 69, BODY_Z1 + 9, 'metal', PAL.bronzeBright, MAT_METAL, isFar);
    fillBox(g, lx - 1, 64, BODY_Z1 + 5, lx + 1, 67, BODY_Z1 + 8, 'metal', PAL.lampWarn, MAT_GLOW, isFar);
    fillBox(g, lx - 2, 63, BODY_Z1 + 4, lx + 2, 63, BODY_Z1 + 9, 'metal', PAL.ironDark, MAT_METAL, isFar);
  }
}

function buildOverheadWinchGalleryAndRoof(g, isFar) {
  const gx0 = 31;
  const gx1 = 174;
  const gz0 = 44;
  const gz1 = 136;

  // Heavy cantilevered cornice floor slab of overhead winch control gallery (y = 83..86)
  fillBox(g, gx0 - 5, GALLERY_FLOOR_Y - 1, gz0 - 5, gx1 + 5, GALLERY_FLOOR_Y + 2, gz1 + 5, 'ashlar', PAL.stoneTrim, MAT_SOLID, isFar);

  // Control gallery perimeter walls (y = 87..PLATE_Y)
  fillBox(g, gx0, GALLERY_FLOOR_Y + 3, gz0, gx1, PLATE_Y, gz0 + 4, 'ashlar', PAL.stoneLight, MAT_SOLID, isFar);
  fillBox(g, gx0, GALLERY_FLOOR_Y + 3, gz1 - 4, gx1, PLATE_Y, gz1, 'ashlar', PAL.stoneLight, MAT_SOLID, isFar);
  fillBox(g, gx0, GALLERY_FLOOR_Y + 3, gz0, gx0 + 4, PLATE_Y, gz1, 'ashlar', PAL.stoneLight, MAT_SOLID, isFar);
  fillBox(g, gx1 - 4, GALLERY_FLOOR_Y + 3, gz0, gx1, PLATE_Y, gz1, 'ashlar', PAL.stoneLight, MAT_SOLID, isFar);

  // Iron & bronze structural corner pilasters on gallery
  for (const [cx, cz] of [[gx0 - 1, gz0 - 1], [gx1 - 3, gz0 - 1], [gx0 - 1, gz1 - 3], [gx1 - 3, gz1 - 3]]) {
    fillBox(g, cx, GALLERY_FLOOR_Y + 3, cz, cx + 4, PLATE_Y + 1, cz + 4, 'metal', PAL.ironDark, MAT_METAL, isFar);
    fillBox(g, cx - 1, 102, cz - 1, cx + 5, 104, cz + 5, 'metal', PAL.bronzeBright, MAT_METAL, isFar);
  }

  // 6.25cm Architectural Relief on control gallery: stepped piers & arched observation window crowns
  {
    const pStoneMid = isFar ? PAL.stoneMid : getPainter('ashlar', PAL.stoneMid);
    const pStoneTrim = isFar ? PAL.stoneTrim : getPainter('ashlar', PAL.stoneTrim);
    const pBronzeBright = isFar ? PAL.bronzeBright : getPainter('metal', PAL.bronzeBright);

    const gSouth = wallFrame(g, 'front', gz1);
    const gNorth = wallFrame(g, 'rear', gz0);
    const gWest = wallFrame(g, 'left', gx0);
    const gEast = wallFrame(g, 'right', gx1);

    for (const cx of [43, 76, 128, 161]) {
      steppedPier(gSouth, { center: cx, base: GALLERY_FLOOR_Y + 3, spring: PLATE_Y - 2, half: 2, stone: pStoneMid, trim: pStoneTrim });
      steppedPier(gNorth, { center: cx, base: GALLERY_FLOOR_Y + 3, spring: PLATE_Y - 2, half: 2, stone: pStoneMid, trim: pStoneTrim });
    }
    for (const cz of [58, 122]) {
      steppedPier(gWest, { center: cz, base: GALLERY_FLOOR_Y + 3, spring: PLATE_Y - 2, half: 2, stone: pStoneMid, trim: pStoneTrim });
      steppedPier(gEast, { center: cz, base: GALLERY_FLOOR_Y + 3, spring: PLATE_Y - 2, half: 2, stone: pStoneMid, trim: pStoneTrim });
    }

    for (const wx of [59, 146]) {
      archRing(gSouth, { center: wx, spring: 109, radius: 10, thickness: 2, depth: 3, stone: pStoneTrim, joint: PAL.stoneDark, key: pBronzeBright });
      archRing(gNorth, { center: wx, spring: 109, radius: 10, thickness: 2, depth: 3, stone: pStoneTrim, joint: PAL.stoneDark, key: pBronzeBright });
    }
    archRing(gWest, { center: MID_Z, spring: 107, radius: 15, thickness: 2, depth: 3, stone: pStoneTrim, joint: PAL.stoneDark, key: pBronzeBright });
    archRing(gEast, { center: MID_Z, spring: 107, radius: 15, thickness: 2, depth: 3, stone: pStoneTrim, joint: PAL.stoneDark, key: pBronzeBright });
  }

  // Central bronze winch-axle bearing boss on South gallery facade (supporting hydro_winch_drive_gear at z = 140)
  fillBox(g, MID_X - 5, 100, gz1, MID_X + 5, 110, gz1 + 4, 'metal', PAL.ironDark, MAT_METAL, isFar);
  fillBox(g, MID_X - 3, 102, gz1 + 4, MID_X + 3, 108, gz1 + 7, 'metal', PAL.bronzeBright, MAT_METAL, isFar);

  // Carve 6 arched control-gallery observation windows (South x2, North x2, West x1, East x1 -> glassPanes #3-#8)
  const carveGalWinZ = (cx, wallZ, outDir) => {
    const zMin = outDir > 0 ? wallZ - 5 : wallZ - 3;
    const zMax = outDir > 0 ? wallZ + 3 : wallZ + 5;
    clearBox(g, cx - 10, 95, zMin, cx + 10, 113, zMax);
    fillBox(g, cx - 11, 93, zMin, cx + 11, 95, zMax, 'metal', PAL.bronzeDark, MAT_METAL, isFar);
    if (!isFar) {
      fillBox(g, cx, 95, wallZ, cx, 113, wallZ, 'metal', PAL.ironDark, MAT_METAL, isFar);
      fillBox(g, cx - 10, 104, wallZ, cx + 10, 104, wallZ, 'metal', PAL.ironDark, MAT_METAL, isFar);
    }
  };
  carveGalWinZ(59, gz1, 1);
  carveGalWinZ(146, gz1, 1);
  carveGalWinZ(59, gz0, -1);
  carveGalWinZ(146, gz0, -1);

  // West & East gallery windows
  clearBox(g, gx0 - 3, 95, 74, gx0 + 5, 113, 105);
  clearBox(g, gx1 - 5, 95, 74, gx1 + 3, 113, 105);
  if (!isFar) {
    fillBox(g, gx0 + 1, 95, MID_Z, gx0 + 1, 113, MID_Z, 'metal', PAL.ironDark, MAT_METAL, isFar);
    fillBox(g, gx1 - 1, 95, MID_Z, gx1 - 1, 113, MID_Z, 'metal', PAL.ironDark, MAT_METAL, isFar);
  }

  // Interior control-room glowing lanterns on grounded iron pedestals (emissive_glow)
  fillBox(g, 58, GALLERY_FLOOR_Y + 2, 123, 60, 99, 125, 'metal', PAL.ironDark, MAT_METAL, isFar);
  fillBox(g, 58, 100, 123, 60, 104, 125, 'metal', PAL.lampWarn, MAT_GLOW, isFar);
  fillBox(g, 145, GALLERY_FLOOR_Y + 2, 123, 147, 99, 125, 'metal', PAL.ironDark, MAT_METAL, isFar);
  fillBox(g, 145, 100, 123, 147, 104, 125, 'metal', PAL.lampWarn, MAT_GLOW, isFar);

  // Exterior banner support brackets on South piers & North face (supporting clothParts)
  for (const bx of [46, 159]) {
    fillBox(g, bx - 8, 72, BODY_Z1, bx + 8, 73, BODY_Z1 + 5, 'metal', PAL.bronzeBright, MAT_METAL, isFar);
    fillBox(g, bx - 8, 72, BODY_Z0 - 5, bx + 8, 73, BODY_Z0, 'metal', PAL.bronzeBright, MAT_METAL, isFar);
  }

  // Hipped Slate & Verdigris-Copper Winch-House Roof (y = 123..149)
  for (let step = 0; step <= 13; step += 1) {
    const y0 = PLATE_Y + step * 2;
    const insetX = Math.round(step * 3.0);
    const insetZ = Math.round(step * 2.0);
    const x0 = gx0 - 5 + insetX;
    const x1 = gx1 + 5 - insetX;
    const z0 = gz0 - 5 + insetZ;
    const z1 = gz1 + 5 - insetZ;
    const hex = step % 3 === 0 ? PAL.copperPatina : (step % 2 === 0 ? PAL.slateDark : PAL.slateMid);
    fillBox(g, x0, y0, z0, x1, y0 + 1, z1, 'metal', hex, MAT_METAL, isFar);
  }

  // Central Bronze & Verdigris Pressure-Release Cupola atop Roof (y = 149..166)
  fillBox(g, MID_X - 20, ROOF_TOP, MID_Z - 13, MID_X + 20, ROOF_TOP + 8, MID_Z + 13, 'metal', PAL.copperPatina, MAT_METAL, isFar);
  fillBox(g, MID_X - 15, ROOF_TOP + 8, MID_Z - 10, MID_X + 15, ROOF_TOP + 13, MID_Z + 10, 'metal', PAL.bronzeBright, MAT_METAL, isFar);
  fillBox(g, MID_X - 5, ROOF_TOP + 13, MID_Z - 5, MID_X + 5, ROOF_TOP + 17, MID_Z + 5, 'metal', PAL.copperPipe, MAT_METAL, isFar);
}

// =========================================================================
// Kinetic Submesh Builders (Strictly Pivot-Centered, Zero Double Offset)
// =========================================================================

function buildSluiceGateLeafGrid(isFar) {
  // Massive bronze-studded cast-iron floodgate leaf (46 wide x 36 tall x 5 deep), centered on (23, 18, 2.5)
  const g = new VoxelCraftGrid(46, 36, 5, { voxelSizeMeters: VS });
  fillBox(g, 0, 0, 1, 45, 35, 3, 'metal', PAL.ironDark, MAT_METAL, isFar);
  for (const ry of [0, 11, 23, 34]) {
    fillBox(g, 0, ry, 0, 45, ry + 1, 4, 'metal', PAL.ironMid, MAT_METAL, isFar);
  }
  for (const rx of [0, 14, 30, 44]) {
    fillBox(g, rx, 0, 0, rx + 1, 35, 4, 'metal', PAL.bronzeBright, MAT_METAL, isFar);
  }
  fillBox(g, 18, 14, 0, 27, 21, 4, 'metal', PAL.copperPipe, MAT_METAL, isFar);
  return g;
}

function buildHydroTurbineWheelGrid(isFar) {
  // Symmetric 8-paddle hydro-turbine wheel rotating around X axis (6 wide x 27 tall x 27 deep)
  const g = new VoxelCraftGrid(6, 27, 27, { voxelSizeMeters: VS });
  const cy = 13;
  const cz = 13;
  for (let y = 0; y <= 26; y += 1) {
    for (let z = 0; z <= 26; z += 1) {
      const dy = y - cy;
      const dz = z - cz;
      const dist = Math.hypot(dy, dz);
      const isRim = dist >= 8.7 && dist <= 10.8;
      const isHub = dist <= 3.1;
      const isSpoke = dist > 2.8 && dist <= 13.0 && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(dy - dz) <= 1 || Math.abs(dy + dz) <= 1);
      if (isRim || isHub || isSpoke) {
        const isPaddle = dist > 10.5;
        const hex = isHub ? PAL.bronzeBright : (isPaddle ? PAL.copperPipe : PAL.ironDark);
        const x0 = isPaddle ? 0 : 1;
        const x1 = isPaddle ? 5 : 4;
        fillBox(g, x0, y, z, x1, y, z, 'metal', hex, MAT_METAL, isFar);
      }
    }
  }
  return g;
}

function buildWinchDriveGearGrid(isFar) {
  // Symmetric 12-tooth spoked bronze capstan drive gear (27x27x6), centered at (13, 13, 3)
  const g = new VoxelCraftGrid(27, 27, 6, { voxelSizeMeters: VS });
  const cx = 13;
  const cy = 13;
  for (let y = 0; y <= 26; y += 1) {
    for (let x = 0; x <= 26; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const isTooth = dist >= 10.0 && dist <= 13.0 && Math.cos(ang * 12) > 0.15;
      const isRim = dist >= 7.4 && dist <= 10.2;
      const isHub = dist <= 3.1;
      const isSpoke = dist > 2.8 && dist < 7.6 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1);
      if (isTooth || isRim || isHub || isSpoke) {
        const hex = isHub ? PAL.ironDark : (isTooth ? PAL.bronzeBright : PAL.bronzeDark);
        const z0 = isHub ? 0 : 1;
        const z1 = isHub ? 5 : 4;
        fillBox(g, x, y, z0, x, y, z1, 'metal', hex, MAT_METAL, isFar);
      }
    }
  }
  return g;
}

// =========================================================================
// Main Lazy Builder
// =========================================================================


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "upstream_reservoir_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 8750,
    spillRimY: 1.125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "upstream_reservoir_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -0.0625,
          y: 1.125,
          z: -2.5,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1,
      }),
      Object.freeze({
        id: "upstream_reservoir_channel_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -0.0625,
          y: 1.275,
          z: -4.35,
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
    id: "downstream_sluice_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 4688,
    spillRimY: 0.7188,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "downstream_sluice_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -0.0625,
          y: 0.7188,
          z: 2.4375,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1,
      }),
      Object.freeze({
        id: "downstream_sluice_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -0.0625,
          y: 0.8688,
          z: 0.5875,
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
    id: "upstream_reservoir_channel_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -0.0625,
      y: 1.375,
      z: -2.5,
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
  const resolvedId = typeof id === 'string' ? id : entryId;
  const resolvedCtx = id && typeof id === 'object' ? id : ctx;
  const lodLevel = resolvedCtx?.lodLevel ?? resolvedCtx?.lod ?? 0;
  const isFar = lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  buildAqueductFoundationAndDryFlume(g, isFar);
  buildTwinPiersAndSpillwayArch(g, isFar);
  buildOverheadWinchGalleryAndRoof(g, isFar);

  const map = computeTightMapper(g);

  // 8 Glazed Panes aligned directly to the 2 pier windows & 6 overhead control-gallery windows
  const glassPanes = [
    {
      id: 'west_pier_window',
      position: [map.toX(BODY_X0 + 2), map.toY(47), map.toZ(MID_Z)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(26 * VS), r3(23 * VS)],
      tint: 0xcdeaf0,
      opacity: 0.4,
    },
    {
      id: 'east_pier_window',
      position: [map.toX(BODY_X1 - 2), map.toY(47), map.toZ(MID_Z)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(26 * VS), r3(23 * VS)],
      tint: 0xcdeaf0,
      opacity: 0.4,
    },
    {
      id: 'gallery_south_west',
      position: [map.toX(59), map.toY(104), map.toZ(135)],
      rotation: [0, 0, 0],
      size: [r3(20 * VS), r3(18 * VS)],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
    {
      id: 'gallery_south_east',
      position: [map.toX(146), map.toY(104), map.toZ(135)],
      rotation: [0, 0, 0],
      size: [r3(20 * VS), r3(18 * VS)],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
    {
      id: 'gallery_north_west',
      position: [map.toX(59), map.toY(104), map.toZ(45)],
      rotation: [0, Math.PI, 0],
      size: [r3(20 * VS), r3(18 * VS)],
      tint: 0xd4eaf0,
      opacity: 0.4,
    },
    {
      id: 'gallery_north_east',
      position: [map.toX(146), map.toY(104), map.toZ(45)],
      rotation: [0, Math.PI, 0],
      size: [r3(20 * VS), r3(18 * VS)],
      tint: 0xd4eaf0,
      opacity: 0.4,
    },
    {
      id: 'gallery_west_window',
      position: [map.toX(32.5), map.toY(104), map.toZ(MID_Z)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(31 * VS), r3(18 * VS)],
      tint: 0xd4eaf0,
      opacity: 0.4,
    },
    {
      id: 'gallery_east_window',
      position: [map.toX(172.5), map.toY(104), map.toZ(MID_Z)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(31 * VS), r3(18 * VS)],
      tint: 0xd4eaf0,
      opacity: 0.4,
    },
  ];

  // 4 Hydraulic Bureau Banners & Moisture-Proof Drapes (2-element positive size, valid pin: 'top')
  const clothParts = [
    {
      id: 'south_bureau_banner_west',
      position: [map.toX(46), map.toY(72), map.toZ(BODY_Z1 + 4)],
      rotation: [0, 0, 0],
      size: [r3(15 * VS), r3(28 * VS)],
      tint: PAL.bannerTeal,
      pin: 'top',
    },
    {
      id: 'south_bureau_banner_east',
      position: [map.toX(159), map.toY(72), map.toZ(BODY_Z1 + 4)],
      rotation: [0, 0, 0],
      size: [r3(15 * VS), r3(28 * VS)],
      tint: PAL.bannerTeal,
      pin: 'top',
    },
    {
      id: 'north_bureau_drape_west',
      position: [map.toX(46), map.toY(72), map.toZ(BODY_Z0 - 4)],
      rotation: [0, Math.PI, 0],
      size: [r3(15 * VS), r3(28 * VS)],
      tint: PAL.curtainSlate,
      pin: 'top',
    },
    {
      id: 'north_bureau_drape_east',
      position: [map.toX(159), map.toY(72), map.toZ(BODY_Z0 - 4)],
      rotation: [0, Math.PI, 0],
      size: [r3(15 * VS), r3(28 * VS)],
      tint: PAL.curtainSlate,
      pin: 'top',
    },
  ];

  const gateWorldPos = [map.toX(MID_X), map.toY(31), map.toZ(MID_Z)];
  const wheelWorldPos = [map.toX(82), map.toY(23), map.toZ(118)];
  const gearWorldPos = [map.toX(MID_X), map.toY(105), map.toZ(140)];

  const runtimeKineticParts = [
    { ...kineticParts[0], pivot: gateWorldPos },
    { ...kineticParts[1], pivot: wheelWorldPos },
    { ...kineticParts[2], pivot: gearWorldPos },
  ];

  // Mandatory inspectGrid hook prior to finish / meshWithBakedAO
  resolvedCtx?.inspectGrid?.(g, 'root');

  const effectiveCtx = {
    ...resolvedCtx,
    lodLevel,
  };

  const handle = finish(resolvedId, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Attach 3 pivot-centered separable kinetic submeshes (ZERO double offset)
  const gGate = buildSluiceGateLeafGrid(isFar);
  const gWheel = buildHydroTurbineWheelGrid(isFar);
  const gGear = buildWinchDriveGearGrid(isFar);

  const gateNode = buildKineticChild('hydro_sluice_gate_leaf', gGate, 0, 18, 0, gateWorldPos, lodLevel);
  const wheelNode = buildKineticChild('hydro_west_turbine_wheel', gWheel, 0, 13.5, 0, wheelWorldPos, lodLevel);
  const gearNode = buildKineticChild('hydro_winch_drive_gear', gGear, 0, 13.5, 0, gearWorldPos, lodLevel);

  if (handle?.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(gateNode, wheelNode, gearNode);
    if (!handle.object3D.getObjectByName) {
      handle.object3D.getObjectByName = (targetName) =>
        handle.object3D.children.find((ch) => ch.name === targetName) ?? null;
    }
  }

  if (isFar && handle?.object3D?.buffers) {
    handle.groundOffsetY = 0;
  }

  return handle;
}

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
};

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.875,10.5,9.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.75,"hz":3.9,"floorY":0,"ceiling":8.925}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
