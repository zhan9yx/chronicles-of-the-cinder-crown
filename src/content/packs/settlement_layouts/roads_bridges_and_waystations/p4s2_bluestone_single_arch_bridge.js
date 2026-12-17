/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_bluestone_single_arch_bridge.js
 * Phase 4 Wave P4B15 (Cross-Seat neon01) Building Asset Upgrade:
 * `c10_rdw_bluestone_single_arch_bridge` - 青石单拱桥 (Bluestone Single-Arch Bridge).
 *
 * Civic Roadway & Bridge Architecture Upgrades:
 *  - Grounded river-cobble bed and battered rusticated bluestone abutments (`14.4m x 7.6m x 6.8m`,
 *    VS = 0.1m, crossing axis -X/+X, front elevation +Z) with pointed cutwater starling
 *    buttresses and flared embankment wing-walls.
 *  - Semicircular coffered single-arch vault (`4.4m` clear span) framed by double-order
 *    projecting voussoir arch rings (`archRing`) and carved bronze-accented water-warding
 *    beast-head keystones on both front (+Z) and rear (-Z) elevations.
 *  - Smoothly cambered, through-passable bluestone carriageway (`3.4m` clear roadway) with
 *    anti-slip transverse deck ribs, rainwater drainage scuppers, and pierced stone parapets.
 *  - Strict v2 `waterLayout` (zero static water voxels): 1 dry-carved `under_arch_stream_channel`
 *    pool flowing beneath the vault + 2 bronze deck-scupper `pour` flows discharging into the stream.
 *  - Four monumental bridgehead stone lantern pylons with warm night lantern cores
 *    (`emissive_glow` 3x3x3), 8 recessed lantern glazing panes (`glassPanes`), 4 heraldic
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
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_rdw_bluestone_single_arch_bridge';

const VS = 0.1; // 0.10m per voxel
const W = 144;
const H = 74;
const D = 76;

const CX = 72;
const CZ = 38;

// Bridge structural dimensions
const BRIDGE_Z0 = 16;
const BRIDGE_Z1 = 60;
const DECK_Z0 = 21;
const DECK_Z1 = 55;
const ARCH_SPRING_Y = 11;
const ARCH_R = 22; // Clear span x = 50..94 (4.4m), crown intrados y = 33

// Dry-carved under-arch stream channel (strict v2 waterLayout, zero static water voxels)
const STREAM_X0 = 51;
const STREAM_X1 = 93;
const STREAM_Z0 = 6;
const STREAM_Z1 = 70;
const STREAM_FLOOR_Y = 2;
const STREAM_LEVEL_Y = 9;
const STREAM_RIM_Y = 12;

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
  if (dist <= 10) return 37;
  if (dist >= 64) return 12;
  const t = (dist - 10) / 54;
  return Math.round(37 - 25 * (t * t * (3 - 2 * t)));
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // VoxelV3SurfaceCraft procedural material palette (16 distinct surfaces)
  const riverBed = paint('ashlar', 0x3b4248);
  const bluestoneDeep = paint('ashlar', 0x4b5864);
  const bluestoneMid = paint('ashlar', 0x677785);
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
  const cobaltCloth = paint('silk', 0x2c527a);

  // 1. Grounded River-Cobble Bed & Flanked Embankment Footings (`y = 0..2`, solid to y=0)
  g.box(4, 0, 4, W - 5, 1, D - 5, riverBed);
  // Riverbank retaining sills flanking the dry-carved stream channel (`x = 4..49` & `x = 95..140`)
  g.box(4, 0, 4, 49, 6, D - 5, tideMoss);
  g.box(95, 0, 4, W - 5, 6, D - 5, tideMoss);
  g.box(4, 6, 4, 49, 12, D - 5, bluestoneDeep);
  g.box(95, 6, 4, W - 5, 12, D - 5, bluestoneDeep);
  // North & south stream bed sill rims containing the v2 waterLayout pool
  g.box(49, 0, 4, 95, 4, 5, riverBed);
  g.box(49, 0, D - 6, 95, 4, D - 5, riverBed);

  // 2. Main Cambered Bluestone Bridge Body & Through-Passable Carriageway (`x = 6..138, z = 16..60`)
  for (let x = 6; x <= 138; x += 1) {
    const dy = deckHeightAt(x);
    // Solid masonry spandrel & abutment mass down to riverbed y=2
    g.box(x, 2, BRIDGE_Z0, x, dy - 1, BRIDGE_Z1, (x % 6 === 0) ? bluestoneDeep : bluestoneMid);
    // Anti-slip transverse grooved bluestone carriageway deck (`z = 21..55`)
    g.box(x, dy, DECK_Z0, x, dy, DECK_Z1, (x % 4 === 0) ? deckGroove : deckSlab);
    // Corbelled stringcourse cornice band along both outer elevations
    g.box(x, dy - 2, BRIDGE_Z0 - 1, x, dy, BRIDGE_Z0, copingStone);
    g.box(x, dy - 2, BRIDGE_Z1, x, dy, BRIDGE_Z1 + 1, copingStone);
  }

  // Stepped west & east carriageway approach ramps down to y=0 at ends (`x = 4..10` & `x = 134..140`)
  for (let s = 0; s < 4; s += 1) {
    const sy = 12 - s * 3;
    g.box(4 + s, 0, DECK_Z0 - 2, 7 + s, sy, DECK_Z1 + 2, s % 2 === 0 ? copingStone : bluestoneLight);
    g.box(137 - s, 0, DECK_Z0 - 2, 140 - s, sy, DECK_Z1 + 2, s % 2 === 0 ? copingStone : bluestoneLight);
  }

  // 3. Carve Semicircular Single-Arch Vault (`CX = 72, ARCH_SPRING_Y = 11, ARCH_R = 22`)
  for (let dx = -ARCH_R; dx <= ARCH_R; dx += 1) {
    const x = CX + dx;
    const archTop = ARCH_SPRING_Y + Math.floor(Math.sqrt(Math.max(0, ARCH_R * ARCH_R - dx * dx)));
    g.clearBox(x, STREAM_FLOOR_Y, BRIDGE_Z0 - 2, x, archTop, BRIDGE_Z1 + 2);
  }
  // Double-order projecting voussoir arch rings on both Front (+Z) and Rear (-Z) elevations
  const frontStamp = wallFrame(g, 'front', BRIDGE_Z1);
  const rearStamp = wallFrame(g, 'rear', BRIDGE_Z0);
  archRing(frontStamp, {
    center: CX, spring: ARCH_SPRING_Y, radius: ARCH_R, thickness: 3, depth: 3,
    stone: bluestoneLight, joint: bluestoneDeep, key: bronzeGold,
  });
  archRing(rearStamp, {
    center: CX, spring: ARCH_SPRING_Y, radius: ARCH_R, thickness: 3, depth: 3,
    stone: bluestoneLight, joint: bluestoneDeep, key: bronzeGold,
  });
  // Carved bronze-accented water-warding beast-head keystones at arch crowns
  for (const kz of [BRIDGE_Z0 - 2, BRIDGE_Z1 + 2]) {
    g.box(CX - 2, ARCH_SPRING_Y + ARCH_R + 1, kz - 1, CX + 2, ARCH_SPRING_Y + ARCH_R + 5, kz + 1, bronzeGold);
    g.box(CX - 1, ARCH_SPRING_Y + ARCH_R + 2, kz, CX + 1, ARCH_SPRING_Y + ARCH_R + 4, kz, bluestoneDeep);
  }

  // 4. Pointed Cutwater Starling Buttresses & Flared Wing Walls
  for (const bx of [46, 98]) {
    for (let step = 0; step <= 6; step += 1) {
      const halfX = Math.max(1, 5 - Math.floor(step * 0.7));
      const hTop = 24 - step * 2;
      g.box(bx - halfX, 2, BRIDGE_Z0 - 1 - step, bx + halfX, hTop, BRIDGE_Z0 - 1, step < 2 ? bluestoneMid : bluestoneLight);
      g.box(bx - halfX, 2, BRIDGE_Z1 + 1, bx + halfX, hTop, BRIDGE_Z1 + 1 + step, step < 2 ? bluestoneMid : bluestoneLight);
    }
    g.box(bx - 3, 25, BRIDGE_Z0 - 4, bx + 3, 26, BRIDGE_Z0 - 1, copingStone);
    g.box(bx - 3, 25, BRIDGE_Z1 + 1, bx + 3, 26, BRIDGE_Z1 + 4, copingStone);
  }
  // Flared stone abutment wing-walls at all 4 bridge corners
  for (const wx of [10, 128]) {
    g.box(wx, 2, 10, wx + 6, 18, 16, bluestoneMid);
    g.box(wx, 18, 10, wx + 6, 19, 16, copingStone);
    g.box(wx, 2, 60, wx + 6, 18, 66, bluestoneMid);
    g.box(wx, 18, 60, wx + 6, 19, 66, copingStone);
  }

  // Bronze rainwater drainage scuppers discharging from deck into under-arch stream (`x = 60, 84`)
  g.box(59, 31, BRIDGE_Z0 - 3, 61, 33, BRIDGE_Z0 + 1, bronzeGold);
  g.box(83, 31, BRIDGE_Z1 - 1, 85, 33, BRIDGE_Z1 + 3, bronzeGold);

  // 5. Pierced Bluestone Balustrade Parapets & Carved Newel Posts (`x = 12..132`)
  for (let x = 12; x <= 132; x += 1) {
    const dy = deckHeightAt(x);
    const isNewel = (x % 12 === 0);
    for (const pz of [BRIDGE_Z0 + 1, BRIDGE_Z1 - 1]) {
      // Base plinth & top coping rail
      g.box(x, dy + 1, pz - 1, x, dy + 2, pz + 1, bluestoneLight);
      g.box(x, dy + 9, pz - 1, x, dy + 10, pz + 1, copingStone);
      if (isNewel) {
        g.box(x - 1, dy + 1, pz - 1, x + 1, dy + 12, pz + 1, bluestoneLight);
        g.box(x - 1, dy + 13, pz - 1, x + 1, dy + 14, pz + 1, copingStone);
      } else if (x % 4 === 0) {
        // Pierced stone baluster mullions
        g.box(x, dy + 3, pz, x, dy + 8, pz, bluestoneMid);
      }
    }
  }

  // 6. Four Monumental Bridgehead Stone Lantern Pylons (`x = 26, 118`, `z = 18, 58`)
  const glassRecords = [];
  for (const px of [26, 118]) {
    const baseD = deckHeightAt(px);
    for (const pz of [BRIDGE_Z0 + 2, BRIDGE_Z1 - 2]) {
      // Rusticated pylon shaft (`y = baseD..baseD+22`)
      g.box(px - 3, baseD, pz - 3, px + 3, baseD + 16, pz + 3, bluestoneMid);
      g.box(px - 4, baseD + 16, pz - 4, px + 4, baseD + 18, pz + 4, copingStone);
      // Carved lantern chamber corner posts (`y = baseD+19..baseD+28`)
      for (const dx of [-3, 3]) {
        for (const dz of [-3, 3]) {
          g.box(px + dx, baseD + 19, pz + dz, px + dx, baseD + 27, pz + dz, bronzeGold);
        }
      }
      // Grounded bronze lantern pedestal, warm night lantern core (emissive_glow 3x5x3), and iron top stem
      g.box(px - 1, baseD + 19, pz - 1, px + 1, baseD + 20, pz + 1, bronzeGold);
      g.box(px - 1, baseD + 21, pz - 1, px + 1, baseD + 25, pz + 1, 0xffcc66, 'emissive_glow');
      g.box(px, baseD + 26, pz, px, baseD + 27, pz, ironDark);
      // 2 recessed lantern glazing panes per pylon (front/rear facing = 8 `glassPanes` total)
      glassRecords.push({ axis: 'z', x: px + 0.5, y: baseD + 23.5, z: pz + 3.4, w: 0.5, h: 0.7 });
      glassRecords.push({ axis: 'z', x: px + 0.5, y: baseD + 23.5, z: pz - 2.4, w: 0.5, h: 0.7 });
      // Tiered hipped slate & copper lantern roof cap
      g.box(px - 4, baseD + 28, pz - 4, px + 4, baseD + 29, pz + 4, slateCap);
      g.box(px - 3, baseD + 30, pz - 3, px + 3, baseD + 31, pz + 3, copperCap);
      g.box(px - 1, baseD + 32, pz - 1, px + 1, baseD + 33, pz + 1, bronzeGold);
      // Forged-iron pennant arm facing outward along X
      const outDir = px < CX ? -1 : 1;
      g.box(px + outDir * 3, baseD + 14, pz, px + outDir * 7, baseD + 15, pz, ironDark);
    }
  }

  // 7. West Bridgehead Milestone Tablet & Toll Strongbox (`x = 18..24`)
  const westDeckY = deckHeightAt(20);
  // Carved milestone tablet on NW abutment apron
  g.box(16, westDeckY + 1, 20, 20, westDeckY + 10, 22, copingStone);
  g.box(17, westDeckY + 4, 22, 19, westDeckY + 8, 22, bronzeGold);
  // Iron-bound toll & lamp-oil strongbox on SW abutment apron
  g.box(18, westDeckY + 1, 50, 25, westDeckY + 6, 55, oakDark);
  g.box(18, westDeckY + 1, 50, 25, westDeckY + 2, 55, ironDark);
  g.box(18, westDeckY + 5, 50, 25, westDeckY + 6, 55, ironDark);
  g.box(21, westDeckY + 3, 49, 22, westDeckY + 5, 50, bronzeGold);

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
  const pyBase = deckHeightAt(26);
  const clothSpecs = [
    { id: 'nw_pylon_pennant', x: 20, y: pyBase + 14, z: BRIDGE_Z0 + 2, w: 0.55, h: 1.45, tint: 0x9c322c, phase: 0.0 },
    { id: 'sw_pylon_pennant', x: 20, y: pyBase + 14, z: BRIDGE_Z1 - 2, w: 0.55, h: 1.45, tint: 0x2c527a, phase: 0.8 },
    { id: 'ne_pylon_pennant', x: 124, y: pyBase + 14, z: BRIDGE_Z0 + 2, w: 0.55, h: 1.45, tint: 0x2c527a, phase: 1.6 },
    { id: 'se_pylon_pennant', x: 124, y: pyBase + 14, z: BRIDGE_Z1 - 2, w: 0.55, h: 1.45, tint: 0x9c322c, phase: 2.4 },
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
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'under_arch_stream_channel',
        outlineXZ: Object.freeze([
          Object.freeze([toX(STREAM_X0 + 0.5), toZ(STREAM_Z0 + 0.5)]),
          Object.freeze([toX(STREAM_X1 + 0.5), toZ(STREAM_Z0 + 0.5)]),
          Object.freeze([toX(STREAM_X1 + 0.5), toZ(STREAM_Z1 + 0.5)]),
          Object.freeze([toX(STREAM_X0 + 0.5), toZ(STREAM_Z1 + 0.5)]),
        ]),
        bottomY: toY(STREAM_FLOOR_Y),
        levelY: toY(STREAM_LEVEL_Y),
        rimY: toY(STREAM_RIM_Y),
        waveM: 0.04,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'north_scupper_pour',
        kind: 'pour',
        source: Object.freeze([toX(60), toY(32), toZ(BRIDGE_Z0 - 3)]),
        receiver: 'under_arch_stream_channel',
        landingXZ: Object.freeze([toX(60), toZ(BRIDGE_Z0 - 5)]),
        widthM: 0.16,
      }),
      Object.freeze({
        id: 'south_scupper_pour',
        kind: 'pour',
        source: Object.freeze([toX(84), toY(32), toZ(BRIDGE_Z1 + 3)]),
        receiver: 'under_arch_stream_channel',
        landingXZ: Object.freeze([toX(84), toZ(BRIDGE_Z1 + 5)]),
        widthM: 0.16,
      }),
    ]),
  });

  // 8. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Counterweighted Oak-and-Iron Bridge Toll Barrier Arm (4x4x32)
  const barrierGrid = new VoxelCraftGrid(4, 4, 32, { voxelSizeMeters: VS });
  barrierGrid.box(0, 0, 0, 3, 3, 5, ironDark);
  barrierGrid.box(1, 1, 6, 2, 2, 31, oakBeam);
  for (let bz = 8; bz <= 28; bz += 6) {
    barrierGrid.box(1, 1, bz, 2, 2, bz + 2, crimsonCloth);
  }
  const barrierPivot = Object.freeze([toX(26), toY(pyBase + 9), toZ(BRIDGE_Z0 + 5)]);

  // Sub-mesh B: Chained Bronze River-Level Gauge Bob under South Keystone (4x12x4)
  const bobGrid = new VoxelCraftGrid(4, 12, 4, { voxelSizeMeters: VS });
  bobGrid.box(1, 4, 1, 2, 11, 2, ironDark);
  bobGrid.box(0, 1, 0, 3, 4, 3, bronzeGold);
  bobGrid.box(1, 0, 1, 2, 0, 2, copperCap);
  const bobPivot = Object.freeze([toX(CX), toY(22), toZ(BRIDGE_Z1 + 2)]);

  // Sub-mesh C: Wind-Reactive Heraldic Wind Vane atop NW Bridgehead Pylon (12x9x4)
  const vaneGrid = new VoxelCraftGrid(12, 9, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 8, 2, ironDark);
  vaneGrid.box(0, 5, 1, 11, 6, 2, bronzeGold);
  vaneGrid.box(0, 4, 1, 3, 7, 2, copperCap);
  vaneGrid.box(9, 4, 1, 11, 7, 2, bronzeGold);
  const vanePivot = Object.freeze([toX(26), toY(pyBase + 34), toZ(BRIDGE_Z0 + 2)]);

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
    waterLayout,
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
