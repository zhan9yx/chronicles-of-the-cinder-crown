/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p4s2_mech_hydro_floodgate_arch.js
 * Phase 4 Upgrade: `c8_dwb_mech_hydro_floodgate_arch` (机械水力防洪闸拱门 / Mechanical Hydro-Floodgate Arch)
 *
 * Deepwell Floor 76 subterranean aqueduct lock & boss-arena deluge floodgate arch:
 *  - Grounded megalithic twin sluice piers & stepped cutwater wing walls (y = 0..8, 0.72m flanking
 *    inspection walkways) framing a deeply recessed dry-masonry central spillway flume (ZERO baked
 *    voxel water).
 *  - Strict `waterLayout` v2 combining 2 dry-cavity channel pools (`upstream_reservoir_channel` and
 *    `downstream_sluice_basin`) with 2 active spillway deluge pours (`west_spillway_deluge_pour`,
 *    `east_spillway_deluge_pour`).
 *  - Grand dressed-stone voussoir spillway arch supporting an overhead hydraulic winch control
 *    gallery with 8 arched iron-mullioned glazed windows (glassPanes: 8), verdigris-copper & slate
 *    hipped roof, bronze pressure-relief cupola, and 4 teal-and-gold hydraulic bureau banners &
 *    curtains (clothParts: 4).
 *  - Glowing water-level rune gauge steles (`emissive_rune` 3x12x2 on both piers), twin amber
 *    floodgate warning beacons (`emissive_glow` 3x3x3), and warm control-room signal lamps.
 *  - 3 separable pivot-centered kinetic submeshes (ZERO double offset): cast-iron bronze-studded
 *    lifting sluice gate leaf (`actuator`+`translate`), West-flume paddle hydro-turbine wheel
 *    (`rotate`), and overhead bronze capstan winch drive gear (`gear`).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_hydro_floodgate_arch';

const VS = 0.08;
const GRID_W = 160; // 12.80m
const GRID_H = 136; // 10.88m
const GRID_D = 140; // 11.20m

const EXT_X0 = 6;
const EXT_X1 = 154;
const EXT_Z0 = 10;
const EXT_Z1 = 130;

const BODY_X0 = 20;
const BODY_X1 = 140;
const BODY_Z0 = 26;
const BODY_Z1 = 114;
const MID_X = 80;
const MID_Z = 70;

const GRADE = 0;
const FLUME_FLOOR = 2;
const PLINTH_TOP = 8; // 0.72m walkable flanking inspection walkways
const ARCH_SPRING_Y = 38;
const GALLERY_FLOOR_Y = 66;
const PLATE_Y = 96;
const ROOF_TOP = 116;

const CHANNEL_X0 = 62;
const CHANNEL_X1 = 98;

const TIGHT_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 80.5
const TIGHT_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 70.5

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
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'upstream_reservoir_channel',
      outlineXZ: Object.freeze([
        Object.freeze([staticToX(CHANNEL_X0 + 2), staticToZ(14)]),
        Object.freeze([staticToX(CHANNEL_X1 - 2), staticToZ(14)]),
        Object.freeze([staticToX(CHANNEL_X1 - 2), staticToZ(64)]),
        Object.freeze([staticToX(CHANNEL_X0 + 2), staticToZ(64)]),
      ]),
      bottomY: staticToY(FLUME_FLOOR + 1),
      levelY: staticToY(12),
      rimY: staticToY(14),
      waveM: 0.03,
    }),
    Object.freeze({
      id: 'downstream_sluice_basin',
      outlineXZ: Object.freeze([
        Object.freeze([staticToX(CHANNEL_X0 + 2), staticToZ(76)]),
        Object.freeze([staticToX(CHANNEL_X1 - 2), staticToZ(76)]),
        Object.freeze([staticToX(CHANNEL_X1 - 2), staticToZ(126)]),
        Object.freeze([staticToX(CHANNEL_X0 + 2), staticToZ(126)]),
      ]),
      bottomY: staticToY(FLUME_FLOOR + 1),
      levelY: staticToY(6.5),
      rimY: staticToY(9),
      waveM: 0.035,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'west_spillway_deluge_pour',
      kind: 'pour',
      source: Object.freeze([staticToX(71), staticToY(17), staticToZ(76)]),
      receiver: 'downstream_sluice_basin',
      landingXZ: Object.freeze([staticToX(71), staticToZ(90)]),
      widthM: 1.0,
    }),
    Object.freeze({
      id: 'east_spillway_deluge_pour',
      kind: 'pour',
      source: Object.freeze([staticToX(89), staticToY(17), staticToZ(76)]),
      receiver: 'downstream_sluice_basin',
      landingXZ: Object.freeze([staticToX(89), staticToZ(90)]),
      widthM: 1.0,
    }),
  ]),
});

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
    pivot: Object.freeze([staticToX(MID_X), staticToY(24), staticToZ(MID_Z)]),
  }),
  Object.freeze({
    id: 'hydro_west_turbine_wheel',
    node: 'hydro_west_turbine_wheel',
    label: '西侧水力涡轮桨轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.25,
    pivot: Object.freeze([staticToX(64), staticToY(18), staticToZ(92)]),
  }),
  Object.freeze({
    id: 'hydro_winch_drive_gear',
    node: 'hydro_winch_drive_gear',
    label: '闸门启闭青铜主齿轮',
    mode: 'gear',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.9,
    teeth: 12,
    pivot: Object.freeze([staticToX(MID_X), staticToY(82), staticToZ(109)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'floodgate_sluice_socket',
      part: 'hydro_sluice_gate_leaf',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(44), y: staticToY(PLINTH_TOP + 1), z: staticToZ(116) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(24), z: staticToZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(44), y: staticToY(PLINTH_TOP + 1), z: staticToZ(122) }) }),
    }),
    Object.freeze({
      id: 'winch_gear_socket',
      part: 'hydro_winch_drive_gear',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(GALLERY_FLOOR_Y + 1), z: staticToZ(100) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(82), z: staticToZ(109) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(GALLERY_FLOOR_Y + 1), z: staticToZ(96) }) }),
    }),
    Object.freeze({
      id: 'turbine_wheel_socket',
      part: 'hydro_west_turbine_wheel',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(48), y: staticToY(PLINTH_TOP + 1), z: staticToZ(92) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(64), y: staticToY(18), z: staticToZ(92) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(44), y: staticToY(PLINTH_TOP + 1), z: staticToZ(98) }) }),
    }),
    Object.freeze({
      id: 'water_gauge_inspection_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(114), y: staticToY(PLINTH_TOP + 1), z: staticToZ(116) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(101), y: staticToY(22), z: staticToZ(112) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(118), y: staticToY(PLINTH_TOP + 1), z: staticToZ(122) }) }),
    }),
    Object.freeze({
      id: 'warning_beacon_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(54), y: staticToY(PLINTH_TOP + 1), z: staticToZ(118) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(54), y: staticToY(52), z: staticToZ(116) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(54), y: staticToY(PLINTH_TOP + 1), z: staticToZ(124) }) }),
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
      at: Object.freeze([staticToX(MID_X), staticToY(24), staticToZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'capstan_winch_station',
      kind: 'station',
      domain: 'hydraulic_winch',
      node: 'hydro_winch_drive_gear',
      socket: 'winch_gear_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(82), staticToZ(109)]),
    }),
    Object.freeze({
      id: 'hydro_turbine_drive',
      kind: 'station',
      domain: 'hydro_power',
      node: 'hydro_west_turbine_wheel',
      socket: 'turbine_wheel_socket',
      at: Object.freeze([staticToX(64), staticToY(18), staticToZ(92)]),
    }),
    Object.freeze({
      id: 'rune_water_gauge_station',
      kind: 'station',
      domain: 'water_level_telemetry',
      socket: 'water_gauge_inspection_socket',
      at: Object.freeze([staticToX(101), staticToY(22), staticToZ(112)]),
    }),
    Object.freeze({
      id: 'floodgate_warning_light',
      kind: 'light',
      socket: 'warning_beacon_socket',
      at: Object.freeze([staticToX(54), staticToY(52), staticToZ(116)]),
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
  totalHeightM: r3(130 * VS),
  roofStyle: 'verdigris_copper_and_slate_hipped_winch_house_roof',
  massingTopology: 'twin_pier_hydraulic_floodgate_arch_with_overhead_winch_gallery',
  signatureFeature: 'lifting_iron_sluice_gate_hydro_turbine_wheel_bronze_gear_and_spillway_flows',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  waterLayout,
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
      heightMeters: r3(52 * VS),
      center: Object.freeze([staticToX(MID_X), staticToY(32), staticToZ(BODY_Z1)]),
    }),
  ]),
  levels: Object.freeze([
    Object.freeze({
      id: 'pier_inspection_walkways',
      floorY: staticToY(PLINTH_TOP + 1),
      bounds: Object.freeze({
        min: Object.freeze([staticToX(10), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0)]),
        max: Object.freeze([staticToX(150), staticToY(GALLERY_FLOOR_Y - 2), staticToZ(BODY_Z1)]),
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

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = MAT_SOLID) {
  const xa = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  const fn = getPainter(surface, hex);
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const c = (mat === MAT_GLOW || mat === MAT_RUNE) ? hex : fn(x & ~1, y & ~1, z & ~1);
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
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, FLUME_FLOOR, EXT_Z1, 'ashlar', PAL.stoneDark);

  // Flanking stone embankment piers & inspection walkways on West (x = 8..61) and East (x = 99..152)
  fillBox(g, EXT_X0 + 2, FLUME_FLOOR + 1, EXT_Z0 + 2, CHANNEL_X0 - 1, PLINTH_TOP, EXT_Z1 - 2, 'ashlar', PAL.stoneMid);
  fillBox(g, CHANNEL_X1 + 1, FLUME_FLOOR + 1, EXT_Z0 + 2, EXT_X1 - 2, PLINTH_TOP, EXT_Z1 - 2, 'ashlar', PAL.stoneMid);

  // Upstream & downstream dry-masonry spillway curb walls (x = 60..100, z = 12..128, ZERO baked water)
  fillBox(g, CHANNEL_X0 - 2, FLUME_FLOOR + 1, 12, CHANNEL_X0 + 1, 14, 65, 'ashlar', PAL.stoneLight);
  fillBox(g, CHANNEL_X1 - 1, FLUME_FLOOR + 1, 12, CHANNEL_X1 + 2, 14, 65, 'ashlar', PAL.stoneLight);
  fillBox(g, CHANNEL_X0 - 2, FLUME_FLOOR + 1, 75, CHANNEL_X0 + 1, 10, 128, 'ashlar', PAL.stoneLight);
  fillBox(g, CHANNEL_X1 - 1, FLUME_FLOOR + 1, 75, CHANNEL_X1 + 2, 10, 128, 'ashlar', PAL.stoneLight);
  // End retain sills closing upstream (z = 12) and downstream (z = 128) channel beds
  fillBox(g, CHANNEL_X0, FLUME_FLOOR + 1, 12, CHANNEL_X1, 13, 14, 'ashlar', PAL.stoneDark);
  fillBox(g, CHANNEL_X0, FLUME_FLOOR + 1, 126, CHANNEL_X1, 9, 128, 'ashlar', PAL.stoneDark);
  // Central low masonry weir sill underneath the floodgate leaf (z = 66..74, y = 3..9)
  fillBox(g, CHANNEL_X0, FLUME_FLOOR + 1, 66, CHANNEL_X1, 9, 74, 'ashlar', PAL.stoneDark);

  // Smooth stepped +Z inspection access stairs on both West & East embankments
  for (let s = 0; s < 5; s += 1) {
    const z0 = 118 + s * 2;
    const yTop = PLINTH_TOP - s;
    fillBox(g, 32, FLUME_FLOOR + 1, z0, 48, yTop, z0 + 1, 'ashlar', PAL.stoneTrim);
    fillBox(g, 112, FLUME_FLOOR + 1, z0, 128, yTop, z0 + 1, 'ashlar', PAL.stoneTrim);
  }

  // Horizontal forged-iron turbine axle protruding solidly from West pier into downstream flume (x = 56..66, y = 18, z = 92)
  fillBox(g, 56, 17, 91, 66, 19, 93, 'metal', PAL.ironDark, MAT_METAL);
  if (!isFar) {
    // Copper high-pressure hydraulic siphon pipes along both inner flume walls
    fillBox(g, CHANNEL_X0 - 1, 14, 30, CHANNEL_X0, 16, 110, 'metal', PAL.copperPipe, MAT_METAL);
    fillBox(g, CHANNEL_X1, 14, 30, CHANNEL_X1 + 1, 16, 110, 'metal', PAL.copperPipe, MAT_METAL);
  }
}

function buildTwinPiersAndSpillwayArch(g, isFar) {
  const y0 = PLINTH_TOP + 1;

  // 1. Megalithic West Pier (x = 20..60, z = 26..114) & East Pier (x = 100..140, z = 26..114)
  fillBox(g, BODY_X0, y0, BODY_Z0, CHANNEL_X0 - 2, GALLERY_FLOOR_Y, BODY_Z1, 'ashlar', PAL.stoneMid);
  fillBox(g, CHANNEL_X1 + 2, y0, BODY_Z0, BODY_X1, GALLERY_FLOOR_Y, BODY_Z1, 'ashlar', PAL.stoneMid);

  // Stepped cutwater buttresses on North (-Z) & South (+Z) pier faces
  for (const px of [30, 52, 108, 130]) {
    fillBox(g, px - 4, y0, BODY_Z0 - 6, px + 4, 42, BODY_Z0, 'ashlar', PAL.stoneDark);
    fillBox(g, px - 3, 43, BODY_Z0 - 3, px + 3, GALLERY_FLOOR_Y, BODY_Z0, 'ashlar', PAL.stoneLight);
    fillBox(g, px - 4, y0, BODY_Z1, px + 4, 42, BODY_Z1 + 6, 'ashlar', PAL.stoneDark);
    fillBox(g, px - 3, 43, BODY_Z1, px + 3, GALLERY_FLOOR_Y, BODY_Z1 + 3, 'ashlar', PAL.stoneLight);
  }

  // Hollow inspection chambers inside West & East piers with arched viewing windows (glassPanes #1-#4)
  clearBox(g, 26, y0 + 2, 48, 52, 52, 92);
  clearBox(g, 108, y0 + 2, 48, 134, 52, 92);
  // Carve West & East outer pier windows
  clearBox(g, BODY_X0 - 1, 28, 60, BODY_X0 + 7, 46, 80);
  clearBox(g, BODY_X1 - 7, 28, 60, BODY_X1 + 1, 46, 80);
  fillBox(g, BODY_X0 - 1, 27, 59, BODY_X0 + 5, 28, 81, 'ashlar', PAL.stoneTrim);
  fillBox(g, BODY_X0 - 1, 46, 59, BODY_X0 + 5, 48, 81, 'ashlar', PAL.stoneTrim);
  fillBox(g, BODY_X1 - 5, 27, 59, BODY_X1 + 1, 28, 81, 'ashlar', PAL.stoneTrim);
  fillBox(g, BODY_X1 - 5, 46, 59, BODY_X1 + 1, 48, 81, 'ashlar', PAL.stoneTrim);
  if (!isFar) {
    fillBox(g, BODY_X0 + 1, 28, 70, BODY_X0 + 1, 46, 70, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, BODY_X1 - 1, 28, 70, BODY_X1 - 1, 46, 70, 'metal', PAL.ironDark, MAT_METAL);
  }

  // 2. Grand Dressed-Stone Spillway Arch Bridge spanning x = 60..100, z = 26..114, y = 38..66
  fillBox(g, CHANNEL_X0 - 2, ARCH_SPRING_Y, BODY_Z0, CHANNEL_X1 + 2, GALLERY_FLOOR_Y, BODY_Z1, 'ashlar', PAL.stoneMid);
  // Carve semicircular arched spillway vault cleanly through North-to-South (clearBox!)
  const archR = (CHANNEL_X1 - CHANNEL_X0) * 0.5; // 18
  for (let x = CHANNEL_X0; x <= CHANNEL_X1; x += 1) {
    const dx = (x - MID_X) / archR;
    const archRise = Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 18);
    clearBox(g, x, FLUME_FLOOR + 1, BODY_Z0 - 2, x, ARCH_SPRING_Y + archRise, BODY_Z1 + 2);
    // Dressed stone voussoir arch ring on both South (+Z) and North (-Z) arch faces
    fillBox(g, x, ARCH_SPRING_Y + archRise + 1, BODY_Z1 - 2, x, ARCH_SPRING_Y + archRise + 4, BODY_Z1 + 2, 'ashlar', PAL.stoneTrim);
    fillBox(g, x, ARCH_SPRING_Y + archRise + 1, BODY_Z0 - 2, x, ARCH_SPRING_Y + archRise + 4, BODY_Z0 + 2, 'ashlar', PAL.stoneTrim);
  }
  // Bronze keystone emblems on South & North arch crowns
  fillBox(g, MID_X - 3, 56, BODY_Z1 - 1, MID_X + 3, 63, BODY_Z1 + 3, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, MID_X - 3, 56, BODY_Z0 - 3, MID_X + 3, 63, BODY_Z0 + 1, 'metal', PAL.bronzeBright, MAT_METAL);

  // Heavy forged-iron vertical floodgate rack guides inside the arch (x = 59..61 & 99..101, z = 68..72)
  fillBox(g, CHANNEL_X0 - 3, FLUME_FLOOR + 1, MID_Z - 2, CHANNEL_X0 - 1, GALLERY_FLOOR_Y, MID_Z + 2, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, CHANNEL_X1 + 1, FLUME_FLOOR + 1, MID_Z - 2, CHANNEL_X1 + 3, GALLERY_FLOOR_Y, MID_Z + 2, 'metal', PAL.ironDark, MAT_METAL);

  // 3. Glowing Water-Level Rune Gauge Steles inlaid on both South inner pier cheeks (emissive_rune 3x12x2)
  for (const rx of [CHANNEL_X0 - 4, CHANNEL_X1 + 2]) {
    fillBox(g, rx - 1, 14, BODY_Z1 - 1, rx + 3, 30, BODY_Z1 + 2, 'metal', PAL.bronzeDark, MAT_METAL);
    fillBox(g, rx, 16, BODY_Z1 + 1, rx + 2, 28, BODY_Z1 + 2, 'metal', PAL.runeAqua, MAT_RUNE);
  }

  // 4. Twin Amber Floodgate Warning Signal Lamps flanking South arch crown (emissive_glow 3x3x3)
  for (const lx of [54, 106]) {
    fillBox(g, lx - 1, 55, BODY_Z1, lx + 1, 57, BODY_Z1 + 5, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, lx - 2, 53, BODY_Z1 + 3, lx + 2, 54, BODY_Z1 + 7, 'metal', PAL.bronzeBright, MAT_METAL);
    fillBox(g, lx - 1, 50, BODY_Z1 + 4, lx + 1, 52, BODY_Z1 + 6, 'metal', PAL.lampWarn, MAT_GLOW);
    fillBox(g, lx - 2, 49, BODY_Z1 + 3, lx + 2, 49, BODY_Z1 + 7, 'metal', PAL.ironDark, MAT_METAL);
  }
}

function buildOverheadWinchGalleryAndRoof(g, isFar) {
  const gx0 = 24;
  const gx1 = 136;
  const gz0 = 34;
  const gz1 = 106;

  // Heavy cantilevered cornice floor slab of overhead winch control gallery (y = 65..67)
  fillBox(g, gx0 - 4, GALLERY_FLOOR_Y - 1, gz0 - 4, gx1 + 4, GALLERY_FLOOR_Y + 1, gz1 + 4, 'ashlar', PAL.stoneTrim);

  // Control gallery perimeter walls (y = 68..PLATE_Y)
  fillBox(g, gx0, GALLERY_FLOOR_Y + 2, gz0, gx1, PLATE_Y, gz0 + 3, 'ashlar', PAL.stoneLight);
  fillBox(g, gx0, GALLERY_FLOOR_Y + 2, gz1 - 3, gx1, PLATE_Y, gz1, 'ashlar', PAL.stoneLight);
  fillBox(g, gx0, GALLERY_FLOOR_Y + 2, gz0, gx0 + 3, PLATE_Y, gz1, 'ashlar', PAL.stoneLight);
  fillBox(g, gx1 - 3, GALLERY_FLOOR_Y + 2, gz0, gx1, PLATE_Y, gz1, 'ashlar', PAL.stoneLight);

  // Iron & bronze structural corner pilasters on gallery
  for (const [cx, cz] of [[gx0 - 1, gz0 - 1], [gx1 - 2, gz0 - 1], [gx0 - 1, gz1 - 2], [gx1 - 2, gz1 - 2]]) {
    fillBox(g, cx, GALLERY_FLOOR_Y + 2, cz, cx + 3, PLATE_Y + 1, cz + 3, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, cx - 1, 80, cz - 1, cx + 4, 81, cz + 4, 'metal', PAL.bronzeBright, MAT_METAL);
  }

  // Central bronze winch-axle bearing boss on South gallery facade (supporting hydro_winch_drive_gear at z = 109)
  fillBox(g, MID_X - 4, 78, gz1, MID_X + 4, 86, gz1 + 4, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, MID_X - 2, 80, gz1 + 4, MID_X + 2, 84, gz1 + 6, 'metal', PAL.bronzeBright, MAT_METAL);

  // Carve 6 arched control-gallery observation windows (South x2, North x2, West x1, East x1 -> glassPanes #3-#8)
  const carveGalWinZ = (cx, wallZ, outDir) => {
    const zMin = outDir > 0 ? wallZ - 4 : wallZ - 1;
    const zMax = outDir > 0 ? wallZ + 2 : wallZ + 4;
    clearBox(g, cx - 8, 74, zMin, cx + 8, 88, zMax);
    fillBox(g, cx - 9, 73, zMin, cx + 9, 74, zMax, 'metal', PAL.bronzeDark, MAT_METAL);
    fillBox(g, cx - 9, 88, zMin, cx + 9, 89, zMax, 'metal', PAL.bronzeBright, MAT_METAL);
    if (!isFar) {
      fillBox(g, cx, 74, wallZ, cx, 88, wallZ, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, cx - 8, 81, wallZ, cx + 8, 81, wallZ, 'metal', PAL.ironDark, MAT_METAL);
    }
  };
  carveGalWinZ(46, gz1, 1);
  carveGalWinZ(114, gz1, 1);
  carveGalWinZ(46, gz0, -1);
  carveGalWinZ(114, gz0, -1);

  // West & East gallery windows
  clearBox(g, gx0 - 1, 74, 58, gx0 + 4, 88, 82);
  clearBox(g, gx1 - 4, 74, 58, gx1 + 1, 88, 82);
  if (!isFar) {
    fillBox(g, gx0 + 1, 74, 70, gx0 + 1, 88, 70, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, gx1 - 1, 74, 70, gx1 - 1, 88, 70, 'metal', PAL.ironDark, MAT_METAL);
  }

  // Interior control-room glowing lanterns on grounded iron pedestals (emissive_glow 3x3x3)
  fillBox(g, 45, GALLERY_FLOOR_Y + 1, 96, 47, 77, 98, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 45, 78, 96, 47, 81, 98, 'metal', PAL.lampWarn, MAT_GLOW);
  fillBox(g, 113, GALLERY_FLOOR_Y + 1, 96, 115, 77, 98, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 113, 78, 96, 115, 81, 98, 'metal', PAL.lampWarn, MAT_GLOW);

  // Exterior banner support brackets on South piers & North face (supporting clothParts)
  for (const bx of [36, 124]) {
    fillBox(g, bx - 6, 56, BODY_Z1, bx + 6, 57, BODY_Z1 + 4, 'metal', PAL.bronzeBright, MAT_METAL);
    fillBox(g, bx - 6, 56, BODY_Z0 - 4, bx + 6, 57, BODY_Z0, 'metal', PAL.bronzeBright, MAT_METAL);
  }

  // Hipped Slate & Verdigris-Copper Winch-House Roof (y = 96..116)
  for (let step = 0; step <= 10; step += 1) {
    const y0 = PLATE_Y + step * 2;
    const insetX = step * 3;
    const insetZ = step * 2;
    const x0 = gx0 - 4 + insetX;
    const x1 = gx1 + 4 - insetX;
    const z0 = gz0 - 4 + insetZ;
    const z1 = gz1 + 4 - insetZ;
    const hex = step % 3 === 0 ? PAL.copperPatina : (step % 2 === 0 ? PAL.slateDark : PAL.slateMid);
    fillBox(g, x0, y0, z0, x1, y0 + 1, z1, 'metal', hex, MAT_METAL);
  }

  // Central Bronze & Verdigris Pressure-Release Cupola atop Roof (y = 116..130)
  fillBox(g, MID_X - 16, ROOF_TOP, MID_Z - 10, MID_X + 16, ROOF_TOP + 6, MID_Z + 10, 'metal', PAL.copperPatina, MAT_METAL);
  fillBox(g, MID_X - 12, ROOF_TOP + 6, MID_Z - 8, MID_X + 12, ROOF_TOP + 10, MID_Z + 8, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, MID_X - 4, ROOF_TOP + 10, MID_Z - 4, MID_X + 4, ROOF_TOP + 13, MID_Z + 4, 'metal', PAL.copperPipe, MAT_METAL);
}

// =========================================================================
// Kinetic Submesh Builders (Strictly Pivot-Centered, Zero Double Offset)
// =========================================================================

function buildSluiceGateLeafGrid() {
  // Massive bronze-studded cast-iron floodgate leaf (36 wide x 28 tall x 4 deep), centered on (18, 14, 2)
  const g = new VoxelCraftGrid(36, 28, 4, { voxelSizeMeters: VS });
  fillBox(g, 0, 0, 1, 35, 27, 2, 'metal', PAL.ironDark, MAT_METAL);
  // Horizontal & vertical forged-iron structural stiffening ribs
  for (const ry of [0, 9, 18, 26]) {
    fillBox(g, 0, ry, 0, 35, ry + 1, 3, 'metal', PAL.ironMid, MAT_METAL);
  }
  for (const rx of [0, 11, 23, 34]) {
    fillBox(g, rx, 0, 0, rx + 1, 27, 3, 'metal', PAL.bronzeBright, MAT_METAL);
  }
  // Central hydraulic crest plate
  fillBox(g, 14, 11, 0, 21, 16, 3, 'metal', PAL.copperPipe, MAT_METAL);
  return g;
}

function buildHydroTurbineWheelGrid() {
  // Symmetric 8-paddle hydro-turbine wheel rotating around X axis (5 wide x 21 tall x 21 deep)
  const g = new VoxelCraftGrid(5, 21, 21, { voxelSizeMeters: VS });
  const cy = 10;
  const cz = 10;
  for (let y = 0; y <= 20; y += 1) {
    for (let z = 0; z <= 20; z += 1) {
      const dy = y - cy;
      const dz = z - cz;
      const dist = Math.hypot(dy, dz);
      const isRim = dist >= 6.8 && dist <= 8.4;
      const isHub = dist <= 2.4;
      const isSpoke = dist > 2.2 && dist <= 10.2 && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(dy - dz) <= 1 || Math.abs(dy + dz) <= 1);
      if (isRim || isHub || isSpoke) {
        const isPaddle = dist > 8.2;
        const hex = isHub ? PAL.bronzeBright : (isPaddle ? PAL.copperPipe : PAL.ironDark);
        const x0 = isPaddle ? 0 : 1;
        const x1 = isPaddle ? 4 : 3;
        fillBox(g, x0, y, z, x1, y, z, 'metal', hex, MAT_METAL);
      }
    }
  }
  return g;
}

function buildWinchDriveGearGrid() {
  // Symmetric 12-tooth spoked bronze capstan drive gear (21x21x5), centered at (10, 10, 2)
  const g = new VoxelCraftGrid(21, 21, 5, { voxelSizeMeters: VS });
  const cx = 10;
  const cy = 10;
  for (let y = 0; y <= 20; y += 1) {
    for (let x = 0; x <= 20; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const isTooth = dist >= 7.8 && dist <= 10.2 && Math.cos(ang * 12) > 0.15;
      const isRim = dist >= 5.8 && dist <= 8.0;
      const isHub = dist <= 2.4;
      const isSpoke = dist > 2.2 && dist < 6.0 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1);
      if (isTooth || isRim || isHub || isSpoke) {
        const hex = isHub ? PAL.ironDark : (isTooth ? PAL.bronzeBright : PAL.bronzeDark);
        const z0 = isHub ? 0 : 1;
        const z1 = isHub ? 4 : 3;
        fillBox(g, x, y, z0, x, y, z1, 'metal', hex, MAT_METAL);
      }
    }
  }
  return g;
}

// =========================================================================
// Main Lazy Builder
// =========================================================================

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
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
      position: [map.toX(BODY_X0 + 1.5), map.toY(37), map.toZ(70)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(20 * VS), r3(18 * VS)],
      tint: 0xcdeaf0,
      opacity: 0.4,
    },
    {
      id: 'east_pier_window',
      position: [map.toX(BODY_X1 - 1.5), map.toY(37), map.toZ(70)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(20 * VS), r3(18 * VS)],
      tint: 0xcdeaf0,
      opacity: 0.4,
    },
    {
      id: 'gallery_south_west',
      position: [map.toX(46), map.toY(81), map.toZ(105)],
      rotation: [0, 0, 0],
      size: [r3(16 * VS), r3(14 * VS)],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
    {
      id: 'gallery_south_east',
      position: [map.toX(114), map.toY(81), map.toZ(105)],
      rotation: [0, 0, 0],
      size: [r3(16 * VS), r3(14 * VS)],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
    {
      id: 'gallery_north_west',
      position: [map.toX(46), map.toY(81), map.toZ(35)],
      rotation: [0, Math.PI, 0],
      size: [r3(16 * VS), r3(14 * VS)],
      tint: 0xd4eaf0,
      opacity: 0.4,
    },
    {
      id: 'gallery_north_east',
      position: [map.toX(114), map.toY(81), map.toZ(35)],
      rotation: [0, Math.PI, 0],
      size: [r3(16 * VS), r3(14 * VS)],
      tint: 0xd4eaf0,
      opacity: 0.4,
    },
    {
      id: 'gallery_west_window',
      position: [map.toX(25.5), map.toY(81), map.toZ(70)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(24 * VS), r3(14 * VS)],
      tint: 0xd4eaf0,
      opacity: 0.4,
    },
    {
      id: 'gallery_east_window',
      position: [map.toX(134.5), map.toY(81), map.toZ(70)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(24 * VS), r3(14 * VS)],
      tint: 0xd4eaf0,
      opacity: 0.4,
    },
  ];

  // 4 Hydraulic Bureau Banners & Moisture-Proof Drapes (2-element positive size, valid pin: 'top')
  const clothParts = [
    {
      id: 'south_bureau_banner_west',
      position: [map.toX(36), map.toY(56), map.toZ(BODY_Z1 + 3)],
      rotation: [0, 0, 0],
      size: [r3(12 * VS), r3(22 * VS)],
      tint: PAL.bannerTeal,
      pin: 'top',
    },
    {
      id: 'south_bureau_banner_east',
      position: [map.toX(124), map.toY(56), map.toZ(BODY_Z1 + 3)],
      rotation: [0, 0, 0],
      size: [r3(12 * VS), r3(22 * VS)],
      tint: PAL.bannerTeal,
      pin: 'top',
    },
    {
      id: 'north_bureau_drape_west',
      position: [map.toX(36), map.toY(56), map.toZ(BODY_Z0 - 3)],
      rotation: [0, Math.PI, 0],
      size: [r3(12 * VS), r3(22 * VS)],
      tint: PAL.curtainSlate,
      pin: 'top',
    },
    {
      id: 'north_bureau_drape_east',
      position: [map.toX(124), map.toY(56), map.toZ(BODY_Z0 - 3)],
      rotation: [0, Math.PI, 0],
      size: [r3(12 * VS), r3(22 * VS)],
      tint: PAL.curtainSlate,
      pin: 'top',
    },
  ];

  const gateWorldPos = [map.toX(MID_X), map.toY(24), map.toZ(MID_Z)];
  const wheelWorldPos = [map.toX(64), map.toY(18), map.toZ(92)];
  const gearWorldPos = [map.toX(MID_X), map.toY(82), map.toZ(109)];

  const runtimeKineticParts = [
    { ...kineticParts[0], pivot: gateWorldPos },
    { ...kineticParts[1], pivot: wheelWorldPos },
    { ...kineticParts[2], pivot: gearWorldPos },
  ];

  // Mandatory inspectGrid hook prior to finish / meshWithBakedAO
  ctx?.inspectGrid?.(g, 'root');

  const effectiveCtx = {
    ...ctx,
    lodLevel,
  };

  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    atomicSpec,
    furnishingMeta,
    waterLayout,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Attach 3 pivot-centered separable kinetic submeshes (ZERO double offset)
  const gGate = buildSluiceGateLeafGrid();
  const gWheel = buildHydroTurbineWheelGrid();
  const gGear = buildWinchDriveGearGrid();

  // Sluice gate spans y = 0..27 (height 28 -> center at +14)
  const gateNode = buildKineticChild('hydro_sluice_gate_leaf', gGate, 0, 14, 0, gateWorldPos, lodLevel);
  // Turbine wheel spans y = 0..20 (height 21 -> center at +10.5)
  const wheelNode = buildKineticChild('hydro_west_turbine_wheel', gWheel, 0, 10.5, 0, wheelWorldPos, lodLevel);
  // Winch drive gear spans y = 0..20 (height 21 -> center at +10.5)
  const gearNode = buildKineticChild('hydro_winch_drive_gear', gGear, 0, 10.5, 0, gearWorldPos, lodLevel);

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
  waterLayout,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
};
