/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l03_east_seawall_crane_bastion.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L03
 * East Seawall Crane Bastion and Harbor Watchtower (东海墙吊机棱堡与灯塔角楼) - Zone A / Tier 0.
 *
 * Envelope: 32m (W) x 32m (D) x 24m (H), base datum +4.0m, peak elevation +28.0m.
 * FULL_INTERIOR across 3 floors inside the bastion casemates and octagonal watchtower,
 * with dry rainwater catch cistern (closedShell: true, initialMass: 0) and kinetic
 * slewing harbor crane boom (240 deg sweep). Zero static water voxels.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'l03_east_seawall_crane_bastion';
export const entryId = id;
export const category = 'building';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'tile',
  'iron',
  'brass',
  'emissive_rune',
]);

const PAL_PRIMARY = Object.freeze({
  basaltWet: 0x464d56,
  basaltMain: 0x4f5761,
  ashlarTrim: 0x5e6670,
  ashlarKey: 0x67707a,
  mortarDark: 0x3b4149,
  oakDark: 0x594230,
  oakMid: 0x674e39,
  oakLight: 0x73563e,
  slateTile: 0x4a525c,
  ridgeTile: 0x7c5042,
  ironDark: 0x2f343a,
  brassGold: 0xb58d46,
  beaconGlow: 0xffa03c,
});

const PAL_WEATHERED = Object.freeze({
  basaltWet: 0x48505a,
  basaltMain: 0x57606a,
  ashlarTrim: 0x68717b,
  ashlarKey: 0x727c87,
  mortarDark: 0x3e454e,
  oakDark: 0x5d4633,
  oakMid: 0x6b523d,
  oakLight: 0x775b43,
  slateTile: 0x515b67,
  ridgeTile: 0x825547,
  ironDark: 0x333940,
  brassGold: 0xbe9750,
  beaconGlow: 0xffb357,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -16.0, y: 0.0, z: -16.0 }),
  max: Object.freeze({ x: 16.0, y: 24.0, z: 16.0 }),
});

export const buildingMeta = Object.freeze({
  id,
  nameEn: 'East Seawall Crane Bastion and Harbor Watchtower',
  nameZh: '东海墙吊机棱堡与灯塔角楼',
  tierId: 'Tier 0',
  zoneId: 'Zone A',
  stories: 4,
  footprintM: Object.freeze({ w: 32.0, d: 32.0, h: 24.0 }),
  floors: Object.freeze([
    Object.freeze({ floorId: 0, name: 'Bastion Casemate & Guard Hall', floorY: 0.5, ceilingHeightM: 4.5 }),
    Object.freeze({ floorId: 1, name: 'Watchtower Chart & Signal Room', floorY: 5.0, ceilingHeightM: 4.5 }),
    Object.freeze({ floorId: 2, name: 'Upper Watch Quarters & Rampart Deck', floorY: 9.5, ceilingHeightM: 4.5 }),
    Object.freeze({ floorId: 3, name: 'Lighthouse Beacon Gallery', floorY: 16.0, ceilingHeightM: 4.5 }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_east_bastion_rain_cistern',
    closedShell: true,
    initialMass: 0,
    capacityL: 24000,
    spillRimY: 3.5,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'roof_inlet', kind: 'inlet', localPos: Object.freeze({ x: -8.0, y: 3.6, z: 6.0 }), normal: Object.freeze({ x: 0, y: -1, z: 0 }), radiusM: 0.25 }),
      Object.freeze({ id: 'rim', kind: 'open_top', localPos: Object.freeze({ x: -8.0, y: 3.5, z: 8.0 }), normal: Object.freeze({ x: 0, y: 1, z: 0 }), radiusM: 2.25 }),
      Object.freeze({ id: 'draw_spout', kind: 'outlet', localPos: Object.freeze({ x: -5.5, y: 1.5, z: 8.0 }), normal: Object.freeze({ x: 1, y: 0, z: 0 }), radiusM: 0.15 }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([]);
export const hydroRotors = Object.freeze([]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_east_seawall_crane_boom',
    node: 'kp_east_seawall_crane_boom',
    mode: 'actuator',
    driveMode: 'slewing_crane',
    axis: Object.freeze([0, 1, 0]),
    sweepDeg: 240.0,
    pivot: Object.freeze({ x: -8.0, y: 8.0, z: -8.0 }),
    description: 'Heavy timber-and-iron slewing harbor crane mounted on the northwest seawall bastion pedestal.',
  }),
]);

export const megacity = Object.freeze({
  landmarkId: 'L03',
  zoneId: 'Zone A',
  tierId: 'Tier 0',
  centerCoordM: Object.freeze({ x: 360.0, y: 4.0, z: 40.0 }),
  envelopeM: Object.freeze({ w: 32.0, d: 32.0, h: 24.0 }),
  peakElevationYM: 28.0,
  interiorDepth: 'FULL_INTERIOR',
  kits: Object.freeze(['MC-02', 'MC-04']),
  complexPrototypeRefs: Object.freeze([]),
  viewpointAnchors: Object.freeze(['V1', 'V6']),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({
      id: 'plan',
      kind: 'plan',
      at: Object.freeze([0, 0, 0]),
      yaw: 0,
      sizeM: Object.freeze([32.0, 24.0, 32.0]),
      options: Object.freeze(['plan_l03_bastion']),
    }),
    Object.freeze({
      id: 'stair_f0_to_f1',
      kind: 'stair',
      at: Object.freeze([8.0, 0.5, -8.0]),
      yaw: 0,
      sizeM: Object.freeze([8.0, 4.5, 8.0]),
      options: Object.freeze(['stair_f0_to_f1_v1']),
    }),
    Object.freeze({
      id: 'stair_f1_to_f2',
      kind: 'stair',
      at: Object.freeze([8.0, 5.0, -8.0]),
      yaw: 0,
      sizeM: Object.freeze([8.0, 4.5, 8.0]),
      options: Object.freeze(['stair_f1_to_f2_v1']),
    }),
    Object.freeze({
      id: 'slot_bastion_masonry',
      kind: 'wall',
      at: Object.freeze([8.0, 0.5, -2.5]),
      yaw: 0,
      sizeM: Object.freeze([6.0, 3.5, 0.5]),
      options: Object.freeze(['mat_bastion_basalt', 'mat_bastion_weathered']),
    }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'plan_l03_bastion',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({
          roomId: 'bastion_guard_hall',
          floorId: 0,
          floorY: 0.5,
          ceiling: 4.5,
          kind: 'guardroom',
          x: 8.0,
          z: -8.0,
          hx: 6.0,
          hz: 6.0,
        }),
        Object.freeze({
          roomId: 'casemate_armory',
          floorId: 0,
          floorY: 0.5,
          ceiling: 4.5,
          kind: 'armory',
          x: 8.0,
          z: 8.0,
          hx: 6.0,
          hz: 6.0,
        }),
        Object.freeze({
          roomId: 'tower_chart_room',
          floorId: 1,
          floorY: 5.0,
          ceiling: 4.5,
          kind: 'chart_room',
          x: 8.0,
          z: -8.0,
          hx: 5.0,
          hz: 5.0,
        }),
        Object.freeze({
          roomId: 'tower_signal_deck',
          floorId: 2,
          floorY: 9.5,
          ceiling: 4.5,
          kind: 'watch_quarters',
          x: 8.0,
          z: -8.0,
          hx: 4.5,
          hz: 4.5,
        }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'conn_guard_casemate',
          kind: 'doorway',
          from: 'bastion_guard_hall',
          to: 'casemate_armory',
          points: Object.freeze([
            Object.freeze([8.0, 0.5, -2.5]),
            Object.freeze([8.0, 0.5, 2.5]),
          ]),
        }),
        Object.freeze({
          id: 'stair_f0_to_f1',
          kind: 'stair',
          from: 'bastion_guard_hall',
          to: 'tower_chart_room',
        }),
        Object.freeze({
          id: 'stair_f1_to_f2',
          kind: 'stair',
          from: 'tower_chart_room',
          to: 'tower_signal_deck',
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 'tgt_guard_hall', kind: 'guard_post', at: Object.freeze([8.0, 0.5, -8.0]) }),
        Object.freeze({ id: 'tgt_casemate_armory', kind: 'supply_rack', at: Object.freeze([8.0, 0.5, 8.0]) }),
        Object.freeze({ id: 'tgt_chart_room', kind: 'chart_table', at: Object.freeze([8.0, 5.0, -8.0]) }),
        Object.freeze({ id: 'tgt_signal_deck', kind: 'watch_post', at: Object.freeze([8.0, 9.5, -8.0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'slot_bastion_masonry', roomId: 'bastion_guard_hall' }),
      ]),
    }),
    Object.freeze({
      id: 'stair_f0_to_f1_v1',
      kind: 'stair',
      widthM: 1.5,
      points: Object.freeze([
        Object.freeze([-2.0, 0.0, -2.0]),
        Object.freeze([2.0, 4.5, -2.0]),
      ]),
    }),
    Object.freeze({
      id: 'stair_f1_to_f2_v1',
      kind: 'stair',
      widthM: 1.5,
      points: Object.freeze([
        Object.freeze([2.0, 0.0, 2.0]),
        Object.freeze([-2.0, 4.5, 2.0]),
      ]),
    }),
    Object.freeze({ id: 'mat_bastion_basalt', kind: 'wall', material: 'stone' }),
    Object.freeze({ id: 'mat_bastion_weathered', kind: 'wall', material: 'ashlar' }),
  ]),
});

function isAlternateFinish(layout) {
  if (!layout) return false;
  if (Array.isArray(layout.slots)) {
    const slot = layout.slots.find((s) => s.id === 'slot_bastion_masonry');
    if (slot && slot.variantId === 'mat_bastion_weathered') return true;
  }
  return typeof layout.variantKey === 'string' && layout.variantKey.includes('mat_bastion_weathered');
}

function makePainters(useAlt) {
  const pal = useAlt ? PAL_WEATHERED : PAL_PRIMARY;
  return {
    pal,
    basaltWet: paint('ashlar', pal.basaltWet),
    basaltMain: paint('ashlar', pal.basaltMain),
    ashlarTrim: paint('ashlar', pal.ashlarTrim),
    ashlarKey: paint('ashlar', pal.ashlarKey),
    oakDark: paint('timber', pal.oakDark),
    oakMid: paint('timber', pal.oakMid),
    oakLight: paint('timber', pal.oakLight),
    slateTile: paint('tile', pal.slateTile),
    ridgeTile: paint('tile', pal.ridgeTile),
    ironDark: paint('metal', pal.ironDark),
    brassGold: paint('metal', pal.brassGold),
  };
}

function paintMasonryBlock(g, x0, y0, z0, x1, y1, z1, painter, flatCoreHex, matKey, shell = 5) {
  const ax = Math.min(x0, x1);
  const bx = Math.max(x0, x1);
  const ay = Math.min(y0, y1);
  const by = Math.max(y0, y1);
  const az = Math.min(z0, z1);
  const bz = Math.max(z0, z1);
  if (bx - ax > shell * 2 && by - ay > shell * 2 && bz - az > shell * 2) {
    g.box(ax + shell, ay + shell, az + shell, bx - shell, by - shell, bz - shell, flatCoreHex, matKey);
    g.box(ax, ay, az, ax + shell - 1, by, bz, painter, matKey);
    g.box(bx - shell + 1, ay, az, bx, by, bz, painter, matKey);
    g.box(ax + shell, ay, az, bx - shell, ay + shell - 1, bz, painter, matKey);
    g.box(ax + shell, by - shell + 1, az, bx - shell, by, bz, painter, matKey);
    g.box(ax + shell, ay + shell, az, bx - shell, by - shell, az + shell - 1, painter, matKey);
    g.box(ax + shell, ay + shell, bz - shell + 1, bx - shell, by - shell, bz, painter, matKey);
  } else {
    g.box(ax, ay, az, bx, by, bz, painter, matKey);
  }
}

/**
 * NW Bastion Crane Platform (16m x 10m x 16m => 256 x 160 x 256).
 * Armored seawall quay deck at y = 8.0m (128 vox) with vaulted cargo casemate and crane turntable ring.
 */
function buildNwCraneBastion(P, options) {
  const g = new VoxelCraftGrid(256, 160, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Solid seawall plinth & main bastion body (y = 0..127 => 8.0m)
  paintMasonryBlock(g, 0, 0, 0, 255, 36, 255, P.basaltWet, P.pal.basaltWet, 'stone', 5);
  paintMasonryBlock(g, 6, 37, 6, 255, 121, 255, P.basaltMain, P.pal.basaltMain, 'stone', 6);
  paintMasonryBlock(g, 4, 122, 4, 255, 127, 255, P.ashlarTrim, P.pal.ashlarTrim, 'ashlar', 3);

  // Vaulted lower cargo casemate interior
  g.clearBox(36, 12, 36, 224, 96, 224);
  // Arched seawall cargo embrasure on west face
  g.clearBox(0, 20, 96, 40, 84, 160);
  const westFace = wallFrame(g, 'left', 16);
  const stampWest = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => westFace(u0, v0, d0, u1, v1, d1, color, key);
  archRing(stampWest, {
    center: 128,
    spring: 56,
    radius: 32,
    thickness: 7,
    depth: 5,
    stone: P.ashlarTrim,
    joint: P.pal.mortarDark,
    key: P.ashlarKey,
  });
  steppedPier(stampWest, { center: 36, base: 0, spring: 112, half: 14, stone: P.basaltMain, trim: P.ashlarTrim });
  steppedPier(stampWest, { center: 220, base: 0, spring: 112, half: 14, stone: P.basaltMain, trim: P.ashlarTrim });

  // Crenellated seawall parapet on north (-Z) and west (-X) outer edges
  g.box(4, 128, 4, 255, 140, 16, P.basaltMain, 'stone');
  g.box(4, 128, 16, 16, 140, 255, P.basaltMain, 'stone');
  for (let u = 12; u <= 236; u += 26) {
    g.box(u, 141, 4, u + 14, 150, 16, P.basaltMain, 'stone');
    g.box(u, 151, 3, u + 14, 153, 17, P.ashlarTrim, 'ashlar');
    g.box(4, 141, u, 16, 150, u + 14, P.basaltMain, 'stone');
    g.box(3, 151, u, 17, 153, u + 14, P.ashlarTrim, 'ashlar');
  }

  // Octagonal stone crane pedestal + iron turntable ring centered at (128, 128, 128)
  for (let dx = -38; dx <= 38; dx += 1) {
    for (let dz = -38; dz <= 38; dz += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      if (ax + az <= 52) {
        g.box(128 + dx, 128, 128 + dz, 128 + dx, 136, 128 + dz, P.ashlarTrim, 'ashlar');
      }
      const r2 = dx * dx + dz * dz;
      if (r2 <= 30 * 30 && r2 >= 22 * 22) {
        g.box(128 + dx, 137, 128 + dz, 128 + dx, 140, 128 + dz, P.ironDark, 'iron');
      }
      if (r2 <= 10 * 10) {
        g.box(128 + dx, 137, 128 + dz, 128 + dx, 142, 128 + dz, P.brassGold, 'brass');
      }
    }
  }

  options.inspectGrid?.(g, 'bastion_nw_quayside');
  return buildCraftAssetHandle(`${entryId}_bastion_nw_quayside`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * SW Cistern Courtyard (16m x 10m x 16m => 256 x 160 x 256).
 * Houses the closed-shell dry rainwater catch cistern (fc_east_bastion_rain_cistern).
 */
function buildSwCisternCourt(P, options) {
  const g = new VoxelCraftGrid(256, 160, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Base bastion terrace slab (y = 0..16 => 1.0m dry courtyard floor)
  paintMasonryBlock(g, 0, 0, 0, 255, 16, 255, P.basaltWet, P.pal.basaltWet, 'stone', 4);
  // Outer west & south fortified seawall curtain (y = 17..128)
  paintMasonryBlock(g, 0, 17, 0, 24, 126, 255, P.basaltMain, P.pal.basaltMain, 'stone', 4);
  paintMasonryBlock(g, 25, 17, 231, 255, 126, 255, P.basaltMain, P.pal.basaltMain, 'stone', 4);
  g.box(0, 127, 0, 26, 131, 255, P.ashlarTrim, 'ashlar');
  g.box(26, 127, 229, 255, 131, 255, P.ashlarTrim, 'ashlar');

  // Crenellations on outer curtain
  for (let u = 16; u <= 232; u += 26) {
    g.box(0, 132, u, 14, 142, u + 14, P.basaltMain, 'stone');
    g.box(0, 143, u, 15, 145, u + 14, P.ashlarTrim, 'ashlar');
    g.box(u, 132, 241, u + 14, 142, 255, P.basaltMain, 'stone');
    g.box(u, 143, 240, u + 14, 145, 255, P.ashlarTrim, 'ashlar');
  }

  // Stepped buttresses on south seawall face
  const southFace = wallFrame(g, 'front', 239);
  const stampSouth = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => southFace(u0, v0, d0, u1, v1, d1, color, key);
  for (const cx of [64, 192]) {
    steppedPier(stampSouth, { center: cx, base: 0, spring: 112, half: 14, stone: P.basaltMain, trim: P.ashlarTrim });
  }

  // Closed-shell dry rainwater catch cistern (centered at 128, 128; inner basin 4.5m x 4.5m x 2.5m deep)
  // Walls rise from y = 17 to y = 56 (3.5m spillRimY), solid dry stone bottom at y = 17..20 (zero static water!)
  g.box(84, 17, 84, 172, 56, 172, P.basaltMain, 'stone');
  g.clearBox(94, 21, 94, 162, 56, 162);
  g.box(82, 53, 82, 174, 57, 94, P.ashlarTrim, 'ashlar');
  g.box(82, 53, 162, 174, 57, 174, P.ashlarTrim, 'ashlar');
  g.box(82, 53, 94, 94, 57, 162, P.ashlarTrim, 'ashlar');
  g.box(162, 53, 94, 174, 57, 162, P.ashlarTrim, 'ashlar');

  // Bronze draw spout on east rim of cistern + stone downspout trough on north side
  g.box(172, 22, 125, 180, 26, 131, P.brassGold, 'brass');
  g.box(122, 56, 68, 134, 64, 88, P.ashlarKey, 'ashlar');
  g.clearBox(125, 59, 68, 131, 64, 88);

  options.inspectGrid?.(g, 'bastion_sw_cistern_court');
  return buildCraftAssetHandle(`${entryId}_bastion_sw_cistern_court`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * SE Vaulted Casemate Armory (16m x 12m x 16m => 256 x 192 x 256).
 * Enterable ground-floor armory (floorY = 0.5m) with arched entry & timber ceiling beams.
 */
function buildSeCasemateArmory(P, options) {
  const g = new VoxelCraftGrid(256, 192, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Solid base plinth (y = 0..7 => 0.5m floor)
  paintMasonryBlock(g, 0, 0, 0, 255, 7, 255, P.basaltWet, P.pal.basaltWet, 'stone', 3);
  // Outer casemate enclosure (x = 16..239, z = 16..239, y = 8..136)
  paintMasonryBlock(g, 16, 8, 16, 239, 136, 239, P.basaltMain, P.pal.basaltMain, 'stone', 5);
  // Hollow enterable armory room
  g.clearBox(34, 8, 34, 221, 118, 221);

  // Heavy oak ceiling joists
  for (let z = 48; z <= 208; z += 32) {
    g.box(34, 112, z - 3, 221, 118, z + 3, P.oakDark, 'timber');
  }

  // North doorway connecting to guard hall (z = 16..34) & west doorway to cistern court (x = 16..34)
  g.clearBox(108, 8, 14, 148, 66, 36);
  g.clearBox(14, 8, 108, 36, 66, 148);

  // Arched seawall windows on east & south faces with ArchitecturalRelief
  g.clearBox(220, 32, 108, 242, 78, 148);
  g.clearBox(108, 32, 220, 148, 78, 242);
  const eastFace = wallFrame(g, 'right', 239);
  const stampEast = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => eastFace(u0, v0, d0, u1, v1, d1, color, key);
  archRing(stampEast, {
    center: 128,
    spring: 58,
    radius: 20,
    thickness: 6,
    depth: 4,
    stone: P.ashlarTrim,
    joint: P.pal.mortarDark,
    key: P.ashlarKey,
  });
  steppedPier(stampEast, { center: 36, base: 0, spring: 124, half: 12, stone: P.basaltMain, trim: P.ashlarTrim });
  steppedPier(stampEast, { center: 220, base: 0, spring: 124, half: 12, stone: P.basaltMain, trim: P.ashlarTrim });

  // Crenellated roof parapet (y = 137..156)
  g.box(12, 134, 12, 243, 139, 243, P.ashlarTrim, 'ashlar');
  g.box(14, 140, 14, 241, 148, 26, P.basaltMain, 'stone');
  g.box(14, 140, 229, 241, 148, 241, P.basaltMain, 'stone');
  g.box(14, 140, 26, 26, 148, 229, P.basaltMain, 'stone');
  g.box(229, 140, 26, 241, 148, 229, P.basaltMain, 'stone');

  options.inspectGrid?.(g, 'bastion_se_casemate');
  return buildCraftAssetHandle(`${entryId}_bastion_se_casemate`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * NE Harbor Watchtower Lower Shaft (16m x 16m x 16m => 256 x 256 x 256).
 * 3 stacked interior levels (guard hall, chart room, watch quarters) with corner buttresses.
 */
function buildNeWatchtowerLower(P, options) {
  const g = new VoxelCraftGrid(256, 256, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Base plinth (y = 0..7 => 0.5m)
  paintMasonryBlock(g, 8, 0, 8, 247, 7, 247, P.basaltWet, P.pal.basaltWet, 'stone', 3);
  // Square fortified lower shaft (y = 8..255)
  paintMasonryBlock(g, 16, 8, 16, 239, 255, 239, P.basaltMain, P.pal.basaltMain, 'stone', 6);

  // 3 hollow stacked rooms with oak floor slabs
  g.clearBox(36, 8, 36, 219, 76, 219);
  g.box(36, 77, 36, 219, 80, 219, P.oakDark, 'timber');
  g.clearBox(38, 81, 38, 217, 148, 217);
  g.box(38, 149, 38, 217, 152, 217, P.oakDark, 'timber');
  g.clearBox(42, 153, 42, 213, 246, 213);

  // Stairwell floor openings
  g.clearBox(88, 77, 80, 168, 80, 112);
  g.clearBox(88, 149, 144, 168, 152, 176);

  // South doorway connecting to SE casemate armory
  g.clearBox(108, 8, 219, 148, 66, 241);

  // Ashlar corner quoins all the way up
  for (let y = 12; y < 248; y += 14) {
    const ext = (Math.floor(y / 14) % 2 === 0) ? 14 : 8;
    g.box(16, y, 16, 16 + ext, y + 8, 28, P.ashlarTrim, 'ashlar');
    g.box(239 - ext, y, 16, 239, y + 8, 28, P.ashlarTrim, 'ashlar');
    g.box(16, y, 227, 16 + ext, y + 8, 239, P.ashlarTrim, 'ashlar');
    g.box(239 - ext, y, 227, 239, y + 8, 239, P.ashlarTrim, 'ashlar');
  }

  // Arched observation windows on north & east faces via ArchitecturalRelief
  const northFace = wallFrame(g, 'rear', 16);
  const stampNorth = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => northFace(u0, v0, d0, u1, v1, d1, color, key);
  const eastFace = wallFrame(g, 'right', 239);
  const stampEast = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => eastFace(u0, v0, d0, u1, v1, d1, color, key);

  for (const wy of [104, 184]) {
    g.clearBox(112, wy, 14, 144, wy + 34, 42);
    g.clearBox(213, wy, 112, 241, wy + 34, 144);
    archRing(stampNorth, {
      center: 128,
      spring: wy + 20,
      radius: 16,
      thickness: 5,
      depth: 4,
      stone: P.ashlarTrim,
      joint: P.pal.mortarDark,
      key: P.ashlarKey,
    });
    archRing(stampEast, {
      center: 128,
      spring: wy + 20,
      radius: 16,
      thickness: 5,
      depth: 4,
      stone: P.ashlarTrim,
      joint: P.pal.mortarDark,
      key: P.ashlarKey,
    });
  }

  // Stepped corner buttresses on north & east faces
  steppedPier(stampNorth, { center: 34, base: 0, spring: 144, half: 14, stone: P.basaltMain, trim: P.ashlarTrim });
  steppedPier(stampNorth, { center: 222, base: 0, spring: 144, half: 14, stone: P.basaltMain, trim: P.ashlarTrim });
  steppedPier(stampEast, { center: 34, base: 0, spring: 144, half: 14, stone: P.basaltMain, trim: P.ashlarTrim });
  steppedPier(stampEast, { center: 222, base: 0, spring: 144, half: 14, stone: P.basaltMain, trim: P.ashlarTrim });

  // Upper machicolation cornice at y = 244..255
  g.box(8, 248, 8, 247, 255, 247, P.ashlarTrim, 'ashlar');
  g.clearBox(28, 250, 28, 227, 255, 227);

  options.inspectGrid?.(g, 'watchtower_ne_lower');
  return buildCraftAssetHandle(`${entryId}_watchtower_ne_lower`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * NE Watchtower Upper Beacon Gallery & Spire Roof (16m x 8m x 16m => 256 x 128 x 256).
 * Rises from y = 16m to y = 24m local (+28m world peak elevation).
 */
function buildNeWatchtowerUpper(P, options) {
  const g = new VoxelCraftGrid(256, 128, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Gallery deck + crenellated parapet (y = 0..22)
  g.box(8, 0, 8, 247, 5, 247, P.ashlarTrim, 'ashlar');
  g.box(8, 6, 8, 247, 14, 18, P.basaltMain, 'stone');
  g.box(8, 6, 237, 247, 14, 247, P.basaltMain, 'stone');
  g.box(8, 6, 18, 18, 14, 237, P.basaltMain, 'stone');
  g.box(237, 6, 18, 247, 14, 237, P.basaltMain, 'stone');
  for (let u = 16; u <= 228; u += 26) {
    g.box(u, 15, 8, u + 14, 22, 18, P.basaltMain, 'stone');
    g.box(u, 15, 237, u + 14, 22, 247, P.basaltMain, 'stone');
    g.box(8, 15, u, 18, 22, u + 14, P.basaltMain, 'stone');
    g.box(237, 15, u, 247, 22, u + 14, P.basaltMain, 'stone');
  }

  // Octagonal Lighthouse Lantern Drum (y = 6..64) with glowing beacon core
  for (let y = 6; y <= 64; y += 1) {
    for (let dx = -54; dx <= 54; dx += 1) {
      for (let dz = -54; dz <= 54; dz += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax + az > 76) continue;
        const onOuter = ax >= 48 || az >= 48 || ax + az >= 70;
        if (onOuter) {
          const isPost = (ax <= 4 && az >= 48) || (az <= 4 && ax >= 48) || (Math.abs(ax - az) <= 3);
          if (y <= 18 || y >= 58 || isPost) {
            g.set(128 + dx, y, 128 + dz, y >= 58 ? P.brassGold : P.ironDark, y >= 58 ? 'brass' : 'iron');
          }
        }
      }
    }
  }
  // Glowing Fresnel beacon core inside lantern cage
  g.box(106, 20, 106, 150, 52, 150, P.pal.beaconGlow, 'emissive_rune');
  g.box(114, 10, 114, 142, 19, 142, P.brassGold, 'brass');

  // Steep octagonal slate roof (y = 65..114) + brass finial spire to y = 127 (24.0m local / +28.0m world)
  for (let dy = 0; dy <= 50; dy += 1) {
    const r = Math.max(4, Math.round(64 * (1 - dy / 52)));
    const oct = Math.round(r * 1.414);
    const y = 65 + dy;
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax + az > oct) continue;
        if (ax < r - 3 && az < r - 3 && ax + az < oct - 4) continue;
        const isRib = Math.abs(ax - az) <= 1 || ax <= 1 || az <= 1;
        g.set(128 + dx, y, 128 + dz, isRib ? P.ridgeTile : P.slateTile, 'tile');
      }
    }
  }
  g.box(126, 115, 126, 130, 127, 130, P.brassGold, 'brass');
  g.box(120, 122, 127, 136, 124, 129, P.brassGold, 'brass');

  options.inspectGrid?.(g, 'watchtower_ne_upper');
  return buildCraftAssetHandle(`${entryId}_watchtower_ne_upper`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Kinetic Heavy Slewing Harbor Crane Boom (192 x 160 x 48 => 12m reach x 10m H x 3m W).
 */
function buildCraneBoom(P, options) {
  const g = new VoxelCraftGrid(192, 160, 48, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Central timber kingpost mast (x = 60..76, z = 16..32, y = 0..108)
  g.box(62, 0, 18, 74, 108, 30, P.oakDark, 'timber');
  g.box(58, 0, 14, 78, 12, 34, P.ironDark, 'iron');
  g.box(60, 104, 16, 76, 112, 32, P.brassGold, 'brass');

  // Counterweight stone-and-iron ballast box on rear tail (x = 4..48)
  g.box(8, 22, 12, 58, 46, 36, P.oakMid, 'timber');
  g.box(12, 26, 14, 42, 42, 34, P.basaltMain, 'stone');
  g.box(8, 22, 12, 58, 25, 36, P.ironDark, 'iron');

  // Angled heavy timber jib boom rising from mast to x = 186, y = 152
  for (let step = 0; step <= 116; step += 1) {
    const x = 68 + step;
    const y = Math.round(32 + step * 1.02);
    g.box(x, y, 19, x + 2, y + 6, 29, P.oakMid, 'timber');
    if (step % 16 === 0) {
      g.box(x, y - 1, 18, x + 3, y + 7, 30, P.ironDark, 'iron');
    }
  }
  // Upper tension stay rod from kingpost cap (68, 108) to jib tip (184, 150)
  for (let step = 0; step <= 116; step += 1) {
    const x = 68 + step;
    const y = Math.round(108 + (step / 116) * 42);
    g.box(x, y, 23, x + 1, y + 2, 25, P.ironDark, 'iron');
  }
  // Hanging winch chain and heavy brass-and-iron cargo hook
  g.box(182, 86, 23, 185, 148, 25, P.ironDark, 'iron');
  g.box(179, 78, 20, 188, 86, 28, P.brassGold, 'brass');
  g.box(181, 68, 22, 186, 78, 26, P.ironDark, 'iron');

  options.inspectGrid?.(g, 'kp_east_seawall_crane_boom');
  return buildCraftAssetHandle(`${entryId}_kp_east_seawall_crane_boom`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function computeAssembledBounds(parts) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const part of parts) {
    const b = part.bounds;
    if (!b) continue;
    const [ox, oy, oz] = part.localOffset;
    if (b.min.x + ox < minX) minX = b.min.x + ox;
    if (b.min.y + oy < minY) minY = b.min.y + oy;
    if (b.min.z + oz < minZ) minZ = b.min.z + oz;
    if (b.max.x + ox > maxX) maxX = b.max.x + ox;
    if (b.max.y + oy > maxY) maxY = b.max.y + oy;
    if (b.max.z + oz > maxZ) maxZ = b.max.z + oz;
  }
  return {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_casemate_entry_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 0.5, z: 2.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 0.5, z: 0.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 0.5, z: 2.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_crane_boom_control',
    part: 'kp_east_seawall_crane_boom',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 8.0, z: -6.0 }), yaw: -Math.PI * 0.75 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 8.0, z: -8.0 }), yaw: -Math.PI * 0.75 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.8, y: 8.0, z: -5.8 }), yaw: Math.PI * 0.25 }),
  }),
  Object.freeze({
    id: 'sock_cistern_water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -4.2, y: 1.0, z: 8.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -5.5, y: 1.5, z: 8.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 1.0, z: 8.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_armory_supply_storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 0.5, z: 6.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 0.5, z: 8.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 0.5, z: 6.0 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_chart_room_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 5.0, z: -6.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 5.0, z: -8.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 5.0, z: -6.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_signal_deck_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 9.5, z: -6.4 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 9.5, z: -8.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 9.5, z: -6.2 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_beacon_gallery_light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 16.0, z: -5.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 17.5, z: -8.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 16.0, z: -5.2 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'casemate_entry_door', kind: 'door', socket: 'sock_casemate_entry_door', at: Object.freeze([8.0, 0.5, 0.0]) }),
    Object.freeze({ id: 'crane_boom_control', kind: 'control', socket: 'sock_crane_boom_control', node: 'kp_east_seawall_crane_boom', at: Object.freeze([-8.0, 8.0, -8.0]) }),
    Object.freeze({ id: 'cistern_water_draw', kind: 'water', socket: 'sock_cistern_water_draw', at: Object.freeze([-5.5, 1.5, 8.0]) }),
    Object.freeze({ id: 'armory_supply_storage', kind: 'storage', socket: 'sock_armory_supply_storage', at: Object.freeze([8.0, 0.5, 8.0]), accepts: Object.freeze(['supplies', 'goods']), slots: 12 }),
    Object.freeze({ id: 'chart_room_station', kind: 'station', socket: 'sock_chart_room_station', at: Object.freeze([8.0, 5.0, -8.0]), domain: 'navigation' }),
    Object.freeze({ id: 'signal_deck_clue', kind: 'clue', socket: 'sock_signal_deck_clue', at: Object.freeze([8.0, 9.5, -8.0]) }),
    Object.freeze({ id: 'beacon_gallery_light', kind: 'light', socket: 'sock_beacon_gallery_light', at: Object.freeze([8.0, 17.5, -8.0]) }),
  ]),
});

export function buildVisual(ctx = {}) {
  const options = (typeof ctx === 'object' && ctx !== null) ? ctx : {};
  const useAlt = isAlternateFinish(options.layout);
  const P = makePainters(useAlt);

  const nwBastion = buildNwCraneBastion(P, options);
  const swCistern = buildSwCisternCourt(P, options);
  const seCasemate = buildSeCasemateArmory(P, options);
  const neLower = buildNeWatchtowerLower(P, options);
  const neUpper = buildNeWatchtowerUpper(P, options);
  const craneBoom = buildCraneBoom(P, options);

  const specs = [
    { name: 'bastion_nw_quayside', localOffset: [-8, 0, -8], handle: nwBastion },
    { name: 'bastion_sw_cistern_court', localOffset: [-8, 0, 8], handle: swCistern },
    { name: 'bastion_se_casemate', localOffset: [8, 0, 8], handle: seCasemate },
    { name: 'watchtower_ne_lower', localOffset: [8, 0, -8], handle: neLower },
    { name: 'watchtower_ne_upper', localOffset: [8, 16, -8], handle: neUpper },
    { name: 'kp_east_seawall_crane_boom', localOffset: [-8, 8, -8], handle: craneBoom, isKinetic: true },
  ];

  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    isKinetic: Boolean(s.isKinetic),
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));

  const children = specs.map((s) => ({
    name: s.name,
    position: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D.buffers || [],
    children: s.handle.object3D.children || [],
  }));

  const assembledBounds = computeAssembledBounds(parts);
  let totalVertices = 0;
  let totalTriangles = 0;
  let totalSolidVoxels = 0;
  for (const p of parts) {
    totalVertices += p.stats?.vertexCount || 0;
    totalTriangles += p.stats?.triangleCount || 0;
    totalSolidVoxels += p.stats?.solidVoxels || 0;
  }

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    bounds: assembledBounds,
    buffers: [],
    children,
    userData: { assetId: entryId, landmarkId: megacity.landmarkId, voxelSizeMeters: VS },
    dispose() {
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    id,
    assetId: entryId,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds: assembledBounds,
    stats: Object.freeze({
      vertexCount: totalVertices,
      triangleCount: totalTriangles,
      solidVoxels: totalSolidVoxels,
      partCount: parts.length,
      voxelSizeMeters: VS,
    }),
    buildingMeta,
    interiorMeta: {
      variantKey: options.layout?.variantKey ?? null,
      floors: buildingMeta.floors,
      interiorDepth: megacity.interiorDepth,
    },
    fluidContainers,
    fluidSources,
    hydroRotors,
    kineticParts,
    interactionSockets,
    atomicSpec,
    megacity,
    glassPanes: [],
    clothParts: [],
    get disposed() { return disposed; },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export const build = buildVisual;
export default buildVisual;

export const entry = Object.freeze({
  id,
  entryId,
  category,
  bounds,
  buildingMeta,
  roomKit,
  fluidContainers,
  fluidSources,
  hydroRotors,
  kineticParts,
  interactionSockets,
  atomicSpec,
  megacity,
  buildVisual,
});
