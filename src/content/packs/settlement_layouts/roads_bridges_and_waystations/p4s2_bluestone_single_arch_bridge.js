/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_bluestone_single_arch_bridge.js
 * Session 2 Unified Variant B In-Place Upgrade (0.0625m / 1/16m):
 * `c10_rdw_bluestone_single_arch_bridge` - 青石单拱桥 (Bluestone Single-Arch Bridge).
 *
 * Civic Roadway & Bridge Architecture Upgrades:
 *  - Grounded river-cobble bed and battered rusticated bluestone abutments (`~13.7m x 5.2m x 6.8m`,
 *    VS = 0.0625m, crossing axis -X/+X, front elevation +Z) with pointed cutwater starling
 *    buttresses (`steppedPier`) and flared embankment wing-walls.
 *  - Semicircular coffered single-arch vault (`4.4m` clear span) framed by double-order
 *    projecting voussoir arch rings (`archRing`) and carved bronze-accented water-warding
 *    beast-head keystones on both front (+Z) and rear (-Z) elevations.
 *  - Smoothly cambered, through-passable bluestone carriageway (`3.4m` clear roadway) with
 *    anti-slip transverse deck ribs, curb stones, rainwater drainage scuppers, and pierced stone parapets.
 *  - Strict v2 `waterLayout` (zero static water voxels): 1 dry-carved `under_arch_stream_channel`
 *    pool flowing beneath the vault + 2 bronze deck-scupper `pour` flows discharging into the stream.
 *  - Four monumental bridgehead stone lantern pylons with warm night lantern cores
 *    (`emissive_glow`), 8 recessed lantern glazing panes (`glassPanes`), 4 heraldic
 *    roadway pennants (`clothParts`), carved milestone tablet, lamp-oil & toll strongbox
 *    (`storageProfile: 16 slots`), and 3 separable kinetic sub-meshes: `bridge_toll_barrier_arm`
 *    (`actuator`+`rotate`), `bridge_river_level_bob` (`oscillate`), and `bridge_pylon_wind_vane` (`wind`).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_rdw_bluestone_single_arch_bridge';

const VS = 0.0625; // 1/16m (62.5mm) per voxel (1.6x resolution upgrade from 0.10m)
const W = 230;
const H = 120;
const D = 122;

const CX = 115;
const CZ = 61;

// Bridge structural dimensions (1.6x scaled from 0.10m baseline)
const BRIDGE_Z0 = 26;
const BRIDGE_Z1 = 96;
const DECK_Z0 = 34;
const DECK_Z1 = 88;
const ARCH_SPRING_Y = 18;
const ARCH_R = 35; // Clear span ~4.4m, crown intrados y = 53

// Dry-carved under-arch stream channel (strict v2 waterLayout, zero static water voxels)
const STREAM_X0 = 82;
const STREAM_X1 = 148;
const STREAM_Z0 = 10;
const STREAM_Z1 = 112;
const STREAM_FLOOR_Y = 3;
const STREAM_LEVEL_Y = 14;
const STREAM_RIM_Y = 19;

const BARRIER_NODE = 'bridge_toll_barrier_arm';
const BOB_NODE = 'bridge_river_level_bob';
const VANE_NODE = 'bridge_pylon_wind_vane';

export const spec = Object.freeze({
  id: entryId,
  name: '青石单拱桥',
  nameEn: 'Bluestone Single-Arch Bridge',
  category: 'building',
  subCategory: 'bluestone_arch_bridge',
  polityId: 'kingdom_morningstar',
  buildingRole: 'bluestone_arch_bridge',
  footprintM: Object.freeze([14.4, 7.6]),
  heightM: 6.8,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 3.4,
  doorClearHeightM: 3.2,
  groundOffsetY: 0,
  style: 'morningstar_monumental_bluestone_single_arch_bridge',
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'semicircular_bluestone_voussoir_arch_with_cutwater_buttresses_and_twin_lantern_pylons',
    openings: Object.freeze(['under_arch_stream_vault', 'pierced_stone_balustrade']),
    ornament: Object.freeze(['double_order_voussoir_ring', 'beast_head_keystone', 'bronze_deck_scupper', 'lotus_lantern_pylons']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'symmetric_north_bluestone_arch_elevation_with_cutwaters_and_lantern_pylons',
    openings: Object.freeze(['under_arch_stream_vault', 'pierced_stone_balustrade']),
    ornament: Object.freeze(['double_order_voussoir_ring', 'beast_head_keystone', 'bronze_deck_scupper', 'heraldic_pennants']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_cambered_bluestone_bridgehead_approach_with_toll_barrier_and_milestone',
    openings: Object.freeze(['west_carriageway_portal']),
    ornament: Object.freeze(['west_lantern_pylons', 'toll_barrier_arm', 'carved_milestone_tablet', 'toll_strongbox']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_cambered_bluestone_bridgehead_approach_with_flared_wing_walls_and_pylons',
    openings: Object.freeze(['east_carriageway_portal']),
    ornament: Object.freeze(['east_lantern_pylons', 'flared_abutment_wing_walls', 'roadway_pennants']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.2]),
  zones: Object.freeze([
    Object.freeze({ id: 'west_bridgehead_approach', floor: 0, purpose: 'west_carriageway_ramp_and_toll_barrier' }),
    Object.freeze({ id: 'bluestone_arch_carriageway', floor: 0, purpose: 'cambered_through_passable_bridge_deck' }),
    Object.freeze({ id: 'east_bridgehead_approach', floor: 0, purpose: 'east_carriageway_ramp_and_wing_walls' }),
    Object.freeze({ id: 'under_arch_stream_passage', floor: 0, purpose: 'dry_carved_river_channel_beneath_vault' }),
  ]),
});

function makeSocket(id, kind, label, pos, approachOffset, facing, part) {
  const [x, y, z] = pos;
  const [ax, ay, az] = approachOffset;
  const ap = Object.freeze({ x: +(x + ax).toFixed(3), y: +(y + ay).toFixed(3), z: +(z + az).toFixed(3) });
  const cp = Object.freeze({ x, y, z });
  return Object.freeze({
    id,
    kind,
    label,
    facing,
    ...(part ? { part } : {}),
    position: Object.freeze([x, y, z]),
    approachLocal: Object.freeze({ position: ap }),
    contactLocal: Object.freeze({ position: cp }),
    exitLocal: Object.freeze({ position: ap }),
  });
}

export const furnishingMeta = Object.freeze({
  style: 'morningstar_bluestone_arch_bridge',
  storageProfile: Object.freeze({
    id: 'bridge_toll_strongbox',
    kind: 'iron_bound_bridge_toll_coffer',
    slots: 16,
    tags: Object.freeze(['road_tolls', 'lamp_oil', 'transit_passes', 'bridge_tools']),
  }),
  interactionSockets: Object.freeze([
    makeSocket('toll_barrier_control', 'control', '启闭桥头路税栏杆', [-4.6, 2.2, -1.6], [0, 0, 0.9], '+Z', BARRIER_NODE),
    makeSocket('bridge_toll_strongbox', 'storage', '桥头灯油与路税铁箱', [-4.9, 2.1, 1.5], [0, 0, -0.8], '-Z'),
    makeSocket('bridge_milestone_tablet', 'text', '官道青石里程碑', [-5.4, 2.3, -1.6], [0, 0, 0.8], '+Z'),
    makeSocket('under_arch_stream_bank', 'water', '桥下清溪取水处', [0.0, 1.1, 2.9], [0, 0, 0.7], '+Z'),
    makeSocket('west_bridgehead_lantern', 'light', '西桥头石灯柱', [-4.6, 3.0, 2.0], [0, 0, -0.8], '-Z'),
    makeSocket('east_bridgehead_lantern', 'light', '东桥头石灯柱', [4.6, 3.0, 2.0], [0, 0, -0.8], '-Z'),
    makeSocket('keystone_ward_crest', 'clue', '拱顶镇水兽头楔石', [0.0, 3.7, 2.1], [0, 0, -0.8], '-Z'),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: BARRIER_NODE,
    node: BARRIER_NODE,
    label: '西桥头路税木栏杆',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-4.6, 2.7, -1.5]),
    minAngle: 0,
    maxAngle: 1.35,
    speed: 1.8,
    phase: 0.0,
  }),
  Object.freeze({
    id: BOB_NODE,
    node: BOB_NODE,
    label: '拱顶镇水青铜测水锤',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 2.2, 2.0]),
    amplitude: 0.12,
    speed: 1.15,
    phase: 0.4,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '西桥头灯柱风向标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-4.6, 5.7, -2.0]),
    amplitude: 0.4,
    speed: 0.95,
    phase: 0.7,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'toll_barrier_control', kind: 'control', socket: 'toll_barrier_control', node: BARRIER_NODE, at: Object.freeze([-4.6, 2.2, -1.6]) }),
    Object.freeze({
      id: 'bridge_toll_strongbox',
      kind: 'storage',
      socket: 'bridge_toll_strongbox',
      at: Object.freeze([-4.9, 2.1, 1.5]),
      slots: 16,
      accepts: Object.freeze(['road_tolls', 'lamp_oil', 'transit_passes', 'bridge_tools']),
    }),
    Object.freeze({ id: 'bridge_milestone_tablet', kind: 'text', socket: 'bridge_milestone_tablet', at: Object.freeze([-5.4, 2.3, -1.6]) }),
    Object.freeze({ id: 'under_arch_stream_bank', kind: 'water', socket: 'under_arch_stream_bank', at: Object.freeze([0.0, 1.1, 2.9]) }),
    Object.freeze({ id: 'west_bridgehead_lantern', kind: 'light', socket: 'west_bridgehead_lantern', at: Object.freeze([-4.6, 3.0, 2.0]) }),
    Object.freeze({ id: 'east_bridgehead_lantern', kind: 'light', socket: 'east_bridgehead_lantern', at: Object.freeze([4.6, 3.0, 2.0]) }),
    Object.freeze({ id: 'keystone_ward_crest', kind: 'clue', socket: 'keystone_ward_crest', at: Object.freeze([0.0, 3.7, 2.1]) }),
  ]),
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
    metalness: 0.28,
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

function deckHeightAt(x) {
  const dist = Math.abs(x - CX);
  if (dist <= 16) return 59;
  if (dist >= 102) return 19;
  const t = (dist - 16) / 86;
  return Math.round(59 - 40 * (t * t * (3 - 2 * t)));
}

function tintHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "under_arch_stream_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 26297,
    spillRimY: 1.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "under_arch_stream_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 1.1875,
          z: 0.0625,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.65,
      }),
      Object.freeze({
        id: "under_arch_stream_channel_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 1.3375,
          z: -2.975,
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
    id: "under_arch_stream_channel_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 0,
      y: 1.4375,
      z: 0.0625,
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

  // VoxelV3SurfaceCraft procedural material palette with base moisture & weathering gradients
  const riverBedBase = paint('ashlar', 0x3b4248);
  const bluestoneDeepBase = paint('ashlar', 0x4b5864);
  const bluestoneMidBase = paint('ashlar', 0x677785);
  const bluestoneLight = paint('ashlar', 0x8999a6);
  const copingStone = paint('ashlar', 0xb6bec2);
  const deckSlab = paint('ashlar', 0x7c8a96);
  const deckGroove = paint('ashlar', 0x55626e);
  const tideMoss = paint('plaster', 0x3d5c46);
  const oakDark = paint('timber', 0x47301e);
  const oakBeam = paint('timber', 0x6b4a2e);
  const slateCap = paint('tile', 0x324656);
  const copperCap = paint('tile', 0x3c7669);
  const ironDark = paint('metal', 0x282d34);
  const bronzeGold = paint('metal', 0xb88c3c);
  const crimsonCloth = paint('silk', 0x9c322c);

  const riverBed = (x, y, z) => {
    const base = riverBedBase(x, y, z);
    const ripple = ((x * 5 + z * 7) % 11 === 0) ? -10 : (((x * 3 + z * 13) % 9 === 0) ? 8 : 0);
    return tintHex(base, ripple);
  };
  const bluestoneDeep = (x, y, z) => {
    const base = bluestoneDeepBase(x, y, z);
    const damp = y < 14 ? -14 + y : 0;
    return tintHex(base, damp);
  };
  const bluestoneMid = (x, y, z) => {
    const base = bluestoneMidBase(x, y, z);
    const damp = y < 18 ? Math.round((y - 18) * 0.8) : 0;
    const course = (y % 6 === 0) ? -9 : 0;
    return tintHex(base, damp + course);
  };

  // 1. Grounded River-Cobble Bed & Flanked Embankment Footings (`y = 0..2`, solid to y=0)
  // Exact occupied footprint x = 6..224 (13.6875m), z = 6..114 (6.8125m)
  g.box(6, 0, 6, 224, 2, 114, riverBed);
  // Riverbank retaining sills flanking the dry-carved stream channel (`x = 6..78` & `x = 152..224`)
  g.box(6, 0, 6, 78, 9, 114, tideMoss);
  g.box(152, 0, 6, 224, 9, 114, tideMoss);
  g.box(6, 10, 6, 78, 19, 114, bluestoneDeep);
  g.box(152, 10, 6, 224, 19, 114, bluestoneDeep);
  // North & south stream bed sill rims containing the v2 waterLayout pool
  g.box(78, 0, 6, 152, 6, 8, riverBed);
  g.box(78, 0, 112, 152, 6, 114, riverBed);

  // 2. Main Cambered Bluestone Bridge Body & Through-Passable Carriageway (`x = 10..220, z = 26..96`)
  for (let x = 10; x <= 220; x += 1) {
    const dy = deckHeightAt(x);
    // Solid masonry spandrel & abutment mass down to riverbed y=3
    g.box(x, 3, BRIDGE_Z0, x, dy - 1, BRIDGE_Z1, (x % 9 === 0) ? bluestoneDeep : bluestoneMid);
    // Anti-slip transverse grooved bluestone carriageway deck (`z = 34..88`)
    const isGroove = (x % 6 === 0);
    g.box(x, dy, DECK_Z0, x, dy, DECK_Z1, isGroove ? deckGroove : deckSlab);
    // Subtle raised side wheel-guard curbs along carriageway edges
    g.box(x, dy + 1, DECK_Z0, x, dy + 1, DECK_Z0 + 1, bluestoneLight);
    g.box(x, dy + 1, DECK_Z1 - 1, x, dy + 1, DECK_Z1, bluestoneLight);
    // Corbelled stringcourse cornice band & drip molding along both outer elevations
    g.box(x, dy - 3, BRIDGE_Z0 - 1, x, dy - 2, BRIDGE_Z0, bluestoneLight);
    g.box(x, dy - 1, BRIDGE_Z0 - 2, x, dy, BRIDGE_Z0, copingStone);
    g.box(x, dy - 3, BRIDGE_Z1, x, dy - 2, BRIDGE_Z1 + 1, bluestoneLight);
    g.box(x, dy - 1, BRIDGE_Z1, x, dy, BRIDGE_Z1 + 2, copingStone);
  }

  // Stepped west & east carriageway approach ramps down to y=0 at ends (`x = 6..16` & `x = 214..224`)
  for (let s = 0; s < 6; s += 1) {
    const sy = 19 - s * 3;
    g.box(6 + s, 0, DECK_Z0 - 3, 11 + s, sy, DECK_Z1 + 3, s % 2 === 0 ? copingStone : bluestoneLight);
    g.box(219 - s, 0, DECK_Z0 - 3, 224 - s, sy, DECK_Z1 + 3, s % 2 === 0 ? copingStone : bluestoneLight);
  }

  // 3. Carve Semicircular Single-Arch Vault (`CX = 115, ARCH_SPRING_Y = 18, ARCH_R = 35`)
  for (let dx = -ARCH_R; dx <= ARCH_R; dx += 1) {
    const x = CX + dx;
    const archTop = ARCH_SPRING_Y + Math.floor(Math.sqrt(Math.max(0, ARCH_R * ARCH_R - dx * dx)));
    g.clearBox(x, STREAM_FLOOR_Y, BRIDGE_Z0 - 3, x, archTop, BRIDGE_Z1 + 3);
  }

  // Double-order projecting voussoir arch rings & stepped cutwater piers via ArchitecturalRelief
  const frontStamp = wallFrame(g, 'front', BRIDGE_Z1);
  const rearStamp = wallFrame(g, 'rear', BRIDGE_Z0);
  archRing(frontStamp, {
    center: CX, spring: ARCH_SPRING_Y, radius: ARCH_R, thickness: 5, depth: 5,
    stone: bluestoneLight, joint: bluestoneDeep, key: bronzeGold,
  });
  archRing(rearStamp, {
    center: CX, spring: ARCH_SPRING_Y, radius: ARCH_R, thickness: 5, depth: 5,
    stone: bluestoneLight, joint: bluestoneDeep, key: bronzeGold,
  });
  for (const bx of [74, 156]) {
    steppedPier(frontStamp, {
      center: bx, base: 3, spring: 40, half: 4,
      stone: bluestoneMid, trim: copingStone,
    });
    steppedPier(rearStamp, {
      center: bx, base: 3, spring: 40, half: 4,
      stone: bluestoneMid, trim: copingStone,
    });
  }

  // Carved bronze-accented water-warding beast-head keystones at arch crowns
  for (const kz of [BRIDGE_Z0 - 3, BRIDGE_Z1 + 3]) {
    g.box(CX - 3, ARCH_SPRING_Y + ARCH_R + 2, kz - 2, CX + 3, ARCH_SPRING_Y + ARCH_R + 8, kz + 2, bronzeGold);
    g.box(CX - 2, ARCH_SPRING_Y + ARCH_R + 4, kz - 1, CX + 2, ARCH_SPRING_Y + ARCH_R + 6, kz + 1, bluestoneDeep);
    g.box(CX - 1, ARCH_SPRING_Y + ARCH_R + 7, kz - 1, CX + 1, ARCH_SPRING_Y + ARCH_R + 9, kz + 1, copingStone);
  }

  // 4. Pointed Cutwater Starling Nose Extensions & Flared Wing Walls
  for (const bx of [74, 156]) {
    for (let step = 0; step <= 9; step += 1) {
      const halfX = Math.max(1, 7 - Math.floor(step * 0.68));
      const hTop = 36 - step * 3;
      g.box(bx - halfX, 3, BRIDGE_Z0 - 2 - step, bx + halfX, hTop, BRIDGE_Z0 - 2, step < 3 ? bluestoneMid : bluestoneLight);
      g.box(bx - halfX, 3, BRIDGE_Z1 + 2, bx + halfX, hTop, BRIDGE_Z1 + 2 + step, step < 3 ? bluestoneMid : bluestoneLight);
    }
    g.box(bx - 5, 37, BRIDGE_Z0 - 6, bx + 5, 39, BRIDGE_Z0 - 1, copingStone);
    g.box(bx - 5, 37, BRIDGE_Z1 + 1, bx + 5, 39, BRIDGE_Z1 + 6, copingStone);
  }
  // Flared stone abutment wing-walls at all 4 bridge corners
  for (const wx of [16, 204]) {
    g.box(wx, 3, 16, wx + 10, 28, 26, bluestoneMid);
    g.box(wx - 1, 29, 15, wx + 11, 31, 26, copingStone);
    g.box(wx, 3, 96, wx + 10, 28, 106, bluestoneMid);
    g.box(wx - 1, 29, 96, wx + 11, 31, 107, copingStone);
  }

  // Bronze rainwater drainage scuppers discharging from deck into under-arch stream (`x = 96, 134`)
  g.box(94, 49, BRIDGE_Z0 - 5, 98, 53, BRIDGE_Z0 + 1, bronzeGold);
  g.box(95, 50, BRIDGE_Z0 - 6, 97, 52, BRIDGE_Z0 - 5, ironDark);
  g.box(132, 49, BRIDGE_Z1 - 1, 136, 53, BRIDGE_Z1 + 5, bronzeGold);
  g.box(133, 50, BRIDGE_Z1 + 5, 135, 52, BRIDGE_Z1 + 6, ironDark);

  // 5. Pierced Bluestone Balustrade Parapets & Carved Newel Posts (`x = 19..211`)
  for (let x = 19; x <= 211; x += 1) {
    const dy = deckHeightAt(x);
    const isNewel = ((x - 19) % 19 === 0);
    for (const pz of [BRIDGE_Z0 + 2, BRIDGE_Z1 - 2]) {
      // Molded base plinth & profiled top coping rail
      g.box(x, dy + 1, pz - 2, x, dy + 3, pz + 2, bluestoneLight);
      g.box(x, dy + 14, pz - 2, x, dy + 16, pz + 2, copingStone);
      if (isNewel) {
        g.box(x - 2, dy + 1, pz - 2, x + 2, dy + 19, pz + 2, bluestoneLight);
        g.box(x - 2, dy + 20, pz - 2, x + 2, dy + 21, pz + 2, copingStone);
        g.box(x - 1, dy + 22, pz - 1, x + 1, dy + 23, pz + 1, bronzeGold);
      } else if ((x - 19) % 6 === 0) {
        // Carved vase-profile pierced stone baluster mullions
        g.box(x - 1, dy + 4, pz - 1, x, dy + 6, pz + 1, bluestoneMid);
        g.box(x, dy + 7, pz, x, dy + 11, pz, bluestoneLight);
        g.box(x - 1, dy + 12, pz - 1, x, dy + 13, pz + 1, bluestoneMid);
      }
    }
  }

  // 6. Four Monumental Bridgehead Stone Lantern Pylons (`x = 42, 188`, `z = 29, 93`)
  const glassRecords = [];
  for (const px of [42, 188]) {
    const baseD = deckHeightAt(px);
    for (const pz of [BRIDGE_Z0 + 3, BRIDGE_Z1 - 3]) {
      // Stepped rusticated pylon plinth & shaft (`y = baseD..baseD+28`)
      g.box(px - 5, baseD, pz - 5, px + 5, baseD + 5, pz + 5, bluestoneDeep);
      g.box(px - 4, baseD + 6, pz - 4, px + 4, baseD + 25, pz + 4, bluestoneMid);
      g.box(px - 5, baseD + 25, pz - 5, px + 5, baseD + 26, pz + 5, bluestoneLight);
      g.box(px - 6, baseD + 27, pz - 6, px + 6, baseD + 29, pz + 6, copingStone);
      // Carved lantern chamber corner posts (`y = baseD+30..baseD+43`)
      for (const dx of [-5, 5]) {
        for (const dz of [-5, 5]) {
          g.box(px + dx, baseD + 30, pz + dz, px + dx, baseD + 43, pz + dz, bronzeGold);
        }
      }
      // Grounded bronze lantern pedestal, warm night lantern core (emissive_glow), and iron top stem
      g.box(px - 2, baseD + 30, pz - 2, px + 2, baseD + 32, pz + 2, bronzeGold);
      g.box(px - 2, baseD + 33, pz - 2, px + 2, baseD + 40, pz + 2, 0xffcc66, 'emissive_glow');
      g.box(px - 1, baseD + 41, pz - 1, px + 1, baseD + 43, pz + 1, ironDark);
      // 2 recessed lantern glazing panes per pylon (front/rear facing = 8 `glassPanes` total)
      glassRecords.push({ axis: 'z', x: px + 0.5, y: baseD + 37.0, z: pz + 5.2, w: 0.5, h: 0.7 });
      glassRecords.push({ axis: 'z', x: px + 0.5, y: baseD + 37.0, z: pz - 4.2, w: 0.5, h: 0.7 });
      // Tiered hipped slate & copper lantern roof cap
      g.box(px - 6, baseD + 44, pz - 6, px + 6, baseD + 46, pz + 6, slateCap);
      g.box(px - 5, baseD + 47, pz - 5, px + 5, baseD + 49, pz + 5, copperCap);
      g.box(px - 3, baseD + 50, pz - 3, px + 3, baseD + 51, pz + 3, copperCap);
      g.box(px - 1, baseD + 52, pz - 1, px + 1, baseD + 54, pz + 1, bronzeGold);
      // Forged-iron pennant arm facing outward along X
      const outDir = px < CX ? -1 : 1;
      g.box(px + outDir * 4, baseD + 22, pz - 1, px + outDir * 11, baseD + 24, pz + 1, ironDark);
      g.box(px + outDir * 11, baseD + 22, pz - 1, px + outDir * 12, baseD + 24, pz + 1, bronzeGold);
    }
  }

  // 7. West Bridgehead Milestone Tablet & Toll Strongbox (`x = 26..40`)
  const westDeckY = deckHeightAt(32);
  // Carved milestone tablet on NW abutment apron
  g.box(25, westDeckY + 1, 31, 33, westDeckY + 3, 36, bluestoneDeep);
  g.box(26, westDeckY + 4, 32, 32, westDeckY + 16, 35, copingStone);
  g.box(27, westDeckY + 6, 35, 31, westDeckY + 13, 36, bronzeGold);
  // Iron-bound toll & lamp-oil strongbox on SW abutment apron
  g.box(29, westDeckY + 1, 80, 40, westDeckY + 10, 88, oakDark);
  g.box(29, westDeckY + 1, 80, 40, westDeckY + 3, 88, ironDark);
  g.box(29, westDeckY + 8, 80, 40, westDeckY + 10, 88, ironDark);
  g.box(34, westDeckY + 5, 79, 36, westDeckY + 8, 80, bronzeGold);

  // Align all overlays & kinetic pivots to exact occupied voxel bounds midpoint
  const { cx, cz, minY } = measureOccupied(g);
  const toX = (vx) => +((vx - cx) * VS).toFixed(4);
  const toY = (vy) => +((vy - minY) * VS).toFixed(4);
  const toZ = (vz) => +((vz - cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRecords.map((rec, idx) =>
      Object.freeze({
        id: `bridge_lantern_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([rec.w, rec.h]),
        rotation: Object.freeze([0, rec.axis === 'x' ? +(Math.PI * 0.5).toFixed(6) : 0, 0]),
        tint: 0xf4e4c4,
        opacity: 0.4,
      })
    )
  );

  // 4 Bridgehead Heraldic Roadway Pennants (`clothParts`, pin: 'top')
  const pyBase = deckHeightAt(42);
  const clothSpecs = [
    { id: 'nw_pylon_pennant', x: 32, y: pyBase + 22, z: BRIDGE_Z0 + 3, w: 0.55, h: 1.45, tint: 0x9c322c, phase: 0.0 },
    { id: 'sw_pylon_pennant', x: 32, y: pyBase + 22, z: BRIDGE_Z1 - 3, w: 0.55, h: 1.45, tint: 0x2c527a, phase: 0.8 },
    { id: 'ne_pylon_pennant', x: 198, y: pyBase + 22, z: BRIDGE_Z0 + 3, w: 0.55, h: 1.45, tint: 0x2c527a, phase: 1.6 },
    { id: 'se_pylon_pennant', x: 198, y: pyBase + 22, z: BRIDGE_Z1 - 3, w: 0.55, h: 1.45, tint: 0x9c322c, phase: 2.4 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((b) =>
      Object.freeze({
        id: b.id,
        position: Object.freeze([
          toX(b.x),
          +(toY(b.y) - b.h * 0.5).toFixed(4),
          toZ(b.z),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.09,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout (1 under-arch stream channel pool + 2 deck scupper pour flows)
  

  // 8. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Counterweighted Oak-and-Iron Bridge Toll Barrier Arm (6x6x51 at 0.0625m)
  const barrierGrid = new VoxelCraftGrid(6, 6, 51, { voxelSizeMeters: VS });
  barrierGrid.box(0, 0, 0, 5, 5, 8, ironDark);
  barrierGrid.box(1, 1, 9, 4, 4, 50, oakBeam);
  for (let bz = 13; bz <= 45; bz += 10) {
    barrierGrid.box(1, 1, bz, 4, 4, bz + 3, crimsonCloth);
  }
  const barrierPivot = Object.freeze([toX(42), toY(pyBase + 14), toZ(BRIDGE_Z0 + 8)]);

  // Sub-mesh B: Chained Bronze River-Level Gauge Bob under South Keystone (6x19x6 at 0.0625m)
  const bobGrid = new VoxelCraftGrid(6, 19, 6, { voxelSizeMeters: VS });
  bobGrid.box(2, 7, 2, 3, 18, 3, ironDark);
  bobGrid.box(1, 2, 1, 4, 7, 4, bronzeGold);
  bobGrid.box(2, 0, 2, 3, 1, 3, copperCap);
  const bobPivot = Object.freeze([toX(CX), toY(35), toZ(BRIDGE_Z1 + 3)]);

  // Sub-mesh C: Wind-Reactive Heraldic Wind Vane atop NW Bridgehead Pylon (19x14x6 at 0.0625m)
  const vaneGrid = new VoxelCraftGrid(19, 14, 6, { voxelSizeMeters: VS });
  vaneGrid.box(8, 0, 2, 10, 13, 3, ironDark);
  vaneGrid.box(0, 8, 2, 18, 10, 3, bronzeGold);
  vaneGrid.box(0, 6, 2, 5, 11, 3, copperCap);
  vaneGrid.box(14, 6, 2, 18, 11, 3, bronzeGold);
  const vanePivot = Object.freeze([toX(42), toY(pyBase + 54), toZ(BRIDGE_Z0 + 3)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: barrierPivot }),
    Object.freeze({ ...kineticParts[1], pivot: bobPivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.8,
    metalness: 0.2,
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

  const barrierNode = buildKineticSubNode(BARRIER_NODE, barrierGrid, barrierPivot, lodLevel);
  const bobNode = buildKineticSubNode(BOB_NODE, bobGrid, bobPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    barrierNode,
    bobNode,
    vaneNode,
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
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.75,5.375,6.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":5.5,"hz":2.75,"floorY":0,"ceiling":4.5687}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
