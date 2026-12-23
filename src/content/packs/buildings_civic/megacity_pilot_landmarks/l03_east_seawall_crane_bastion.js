/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l03_east_seawall_crane_bastion.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L03
 * East Seawall Crane Bastion and Harbor Watchtower - Zone A / Tier 0.
 *
 * Envelope: 32m (W) x 32m (D) x 24m (H), base datum +4.0m, peak elevation +28.0m.
 * FULL_INTERIOR across 3 floors inside the bastion casemates and watchtower,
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
  basaltWet: 0x454c56,
  basaltMain: 0x515964,
  ashlarTrim: 0x7b7870,
  ashlarKey: 0x918b7e,
  mortarDark: 0x3b424b,
  pavingDark: 0x595e66,
  pavingLight: 0x6f7276,
  oakDark: 0x4f3928,
  oakMid: 0x664b36,
  oakLight: 0x7d5d42,
  slateTile: 0x3f4c59,
  ridgeTile: 0x5e6974,
  ironDark: 0x2c323a,
  brassGold: 0xbc9144,
  beaconGlow: 0xffa63f,
});

const PAL_WEATHERED = Object.freeze({
  basaltWet: 0x48505a,
  basaltMain: 0x58626e,
  ashlarTrim: 0x827f75,
  ashlarKey: 0x999284,
  mortarDark: 0x3f464f,
  pavingDark: 0x5e636b,
  pavingLight: 0x75787c,
  oakDark: 0x553f2c,
  oakMid: 0x6e513b,
  oakLight: 0x846448,
  slateTile: 0x465463,
  ridgeTile: 0x66727e,
  ironDark: 0x313841,
  brassGold: 0xc59a4d,
  beaconGlow: 0xffb357,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -16.0, y: 0.0, z: -16.0 }),
  max: Object.freeze({ x: 16.0, y: 24.0, z: 16.0 }),
});

export const plinth = Object.freeze({
  type: 'ashlar_seawall_plinth',
  heightM: 2.25,
  depthBelowGradeM: 1.5,
  footprintM: Object.freeze({ w: 32.0, d: 32.0 }),
  material: 'stone',
});

export const slopeBearing = Object.freeze({
  mode: 'cut_and_fill_plinth',
  maxSlopeDeg: 22.0,
  anchorCorner: 'center',
  skirtDepthM: 1.5,
  requiresLevelPad: true,
});

export const buildingMeta = Object.freeze({
  id,
  nameEn: 'East Seawall Crane Bastion and Harbor Watchtower',
  nameZh: '东海墙吊机棱堡与灯塔角楼',
  tierId: 'Tier 0',
  zoneId: 'Zone A',
  stories: 4,
  footprintM: Object.freeze({ w: 32.0, d: 32.0, h: 24.0 }),
  plinth,
  slopeBearing,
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
    initialVolumeLiters: 0,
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
  plinth,
  slopeBearing,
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

// Explicit orthogonal plane-aligned painters (zero diagonal u=x+z, zero barcode striping).
function makePainters(useAlt) {
  const pal = useAlt ? PAL_WEATHERED : PAL_PRIMARY;
  const wallOpts = { courseH: 14, blockW: 28, blockD: 28, variance: 0.025, mortar: false };
  const trimOpts = { courseH: 12, blockW: 24, blockD: 24, variance: 0.02, mortar: false };
  const deckOpts = { blockW: 24, blockD: 24, variance: 0.025, mortar: false };
  const timberOpts = { plankW: 6, plankLen: 36, variance: 0.03, mortar: false };
  const tileOpts = { courseH: 8, blockW: 12, variance: 0.03, mortar: false };

  return {
    pal,
    basaltWetXY: paint('ashlar', pal.basaltWet, { ...wallOpts, plane: 'xy' }),
    basaltWetZY: paint('ashlar', pal.basaltWet, { ...wallOpts, plane: 'zy' }),
    basaltWetXZ: paint('ashlar', pal.basaltWet, { ...deckOpts, plane: 'xz' }),
    basaltMainXY: paint('ashlar', pal.basaltMain, { ...wallOpts, plane: 'xy' }),
    basaltMainZY: paint('ashlar', pal.basaltMain, { ...wallOpts, plane: 'zy' }),
    basaltMainXZ: paint('ashlar', pal.pavingDark, { ...deckOpts, plane: 'xz' }),
    pavingXZ: paint('ashlar', pal.pavingLight, { blockW: 20, blockD: 20, variance: 0.025, mortar: false, plane: 'xz' }),
    ashlarTrimXY: paint('ashlar', pal.ashlarTrim, { ...trimOpts, plane: 'xy' }),
    ashlarTrimZY: paint('ashlar', pal.ashlarTrim, { ...trimOpts, plane: 'zy' }),
    ashlarTrimXZ: paint('ashlar', pal.ashlarTrim, { ...deckOpts, plane: 'xz' }),
    ashlarKeyXY: paint('ashlar', pal.ashlarKey, { ...trimOpts, plane: 'xy' }),
    ashlarKeyZY: paint('ashlar', pal.ashlarKey, { ...trimOpts, plane: 'zy' }),
    ashlarKeyXZ: paint('ashlar', pal.ashlarKey, { ...deckOpts, plane: 'xz' }),
    oakDarkXZ: paint('timber', pal.oakDark, { ...timberOpts, plane: 'xz' }),
    oakDarkXY: paint('timber', pal.oakDark, { ...timberOpts, plane: 'xy' }),
    oakDarkZY: paint('timber', pal.oakDark, { ...timberOpts, plane: 'zy' }),
    oakMidXZ: paint('timber', pal.oakMid, { ...timberOpts, plane: 'xz' }),
    oakMidXY: paint('timber', pal.oakMid, { ...timberOpts, plane: 'xy' }),
    oakMidZY: paint('timber', pal.oakMid, { ...timberOpts, plane: 'zy' }),
    oakLightXZ: paint('timber', pal.oakLight, { ...timberOpts, plane: 'xz' }),
    slateTileXZ: paint('tile', pal.slateTile, { ...tileOpts, plane: 'xz' }),
    ridgeTileXZ: paint('tile', pal.ridgeTile, { ...tileOpts, plane: 'xz' }),
    ironDark: pal.ironDark,
    brassGold: pal.brassGold,
  };
}

// 4-sided orthogonal masonry box: FRONT/BACK -> XY, SIDE -> ZY, TOP/DECK -> XZ.
function paintOrthoBlock(g, x0, y0, z0, x1, y1, z1, pXY, pZY, pXZ, flatCoreHex, matKey, shell = 3) {
  const ax = Math.min(x0, x1);
  const bx = Math.max(x0, x1);
  const ay = Math.min(y0, y1);
  const by = Math.max(y0, y1);
  const az = Math.min(z0, z1);
  const bz = Math.max(z0, z1);
  if (bx - ax > shell * 2 && by - ay > shell * 2 && bz - az > shell * 2) {
    g.box(ax + shell, ay + shell, az + shell, bx - shell, by - shell, bz - shell, flatCoreHex, matKey);
    g.box(ax, ay, az, ax + shell - 1, by, bz, pZY, matKey);
    g.box(bx - shell + 1, ay, az, bx, by, bz, pZY, matKey);
    g.box(ax + shell, ay, az, bx - shell, ay + shell - 1, bz, pXZ, matKey);
    g.box(ax + shell, by - shell + 1, az, bx - shell, by, bz, pXZ, matKey);
    g.box(ax + shell, ay + shell, az, bx - shell, by - shell, az + shell - 1, pXY, matKey);
    g.box(ax + shell, ay + shell, bz - shell + 1, bx - shell, by - shell, bz, pXY, matKey);
  } else if (bx - ax >= bz - az) {
    g.box(ax, ay, az, bx, by, bz, pXY, matKey);
  } else {
    g.box(ax, ay, az, bx, by, bz, pZY, matKey);
  }
}

function addCargoCrate(g, x, y, z, w, h, d, P) {
  g.box(x, y, z, x + w, y + h, z + d, P.oakMidXZ, 'timber');
  // Iron corner banding
  g.box(x, y, z, x + w, y + 1, z + d, P.ironDark, 'iron');
  g.box(x, y + h - 1, z, x + w, y + h, z + d, P.ironDark, 'iron');
  g.box(x, y, z, x + 2, y + h, z + 2, P.oakDarkXY, 'timber');
  g.box(x + w - 2, y, z, x + w, y + h, z + 2, P.oakDarkXY, 'timber');
  g.box(x, y, z + d - 2, x + 2, y + h, z + d, P.oakDarkXY, 'timber');
  g.box(x + w - 2, y, z + d - 2, x + w, y + h, z + d, P.oakDarkXY, 'timber');
}

function addBollard(g, x, y, z, P) {
  g.box(x - 5, y, z - 5, x + 5, y + 2, z + 5, P.ashlarTrimXZ, 'ashlar');
  g.box(x - 3, y + 3, z - 3, x + 3, y + 13, z + 3, P.ironDark, 'iron');
  g.box(x - 4, y + 12, z - 4, x + 4, y + 15, z + 4, P.ironDark, 'iron');
  g.box(x - 2, y + 16, z - 2, x + 2, y + 17, z + 2, P.brassGold, 'brass');
}

function addBarrel(g, x, y, z, P) {
  g.box(x - 5, y, z - 5, x + 5, y + 14, z + 5, P.oakMidXY, 'timber');
  g.box(x - 6, y + 2, z - 6, x + 6, y + 3, z + 6, P.ironDark, 'iron');
  g.box(x - 6, y + 11, z - 6, x + 6, y + 12, z + 6, P.ironDark, 'iron');
  g.box(x - 4, y + 14, z - 4, x + 4, y + 15, z + 4, P.oakDarkXZ, 'timber');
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

  // Solid seawall plinth & main bastion body (y = 0..127 => 8.0m), flush to east & south seams
  paintOrthoBlock(g, 0, 0, 0, 255, 36, 255, P.basaltWetXY, P.basaltWetZY, P.basaltWetXZ, P.pal.basaltWet, 'stone', 4);
  paintOrthoBlock(g, 4, 37, 4, 255, 121, 255, P.basaltMainXY, P.basaltMainZY, P.basaltMainXZ, P.pal.basaltMain, 'stone', 4);
  // Ashlar coping deck (plane: 'xz' paving)
  paintOrthoBlock(g, 2, 122, 2, 255, 127, 255, P.ashlarTrimXY, P.ashlarTrimZY, P.pavingXZ, P.pal.ashlarTrim, 'ashlar', 3);

  // Subtle belt course on north (-Z) and west (-X) outer seawall faces
  g.box(2, 35, 2, 255, 39, 7, P.ashlarTrimXY, 'ashlar');
  g.box(2, 35, 2, 7, 39, 255, P.ashlarTrimZY, 'ashlar');

  // Vaulted lower cargo casemate interior
  g.clearBox(36, 12, 36, 224, 96, 224);
  // Arched seawall cargo embrasure on west face (-X)
  g.clearBox(0, 20, 96, 40, 84, 160);
  // Recessed timber cargo doors inside west arch
  g.box(28, 12, 96, 33, 84, 160, P.oakDarkZY, 'timber');
  g.box(27, 34, 96, 28, 38, 160, P.ironDark, 'iron');
  g.box(27, 64, 96, 28, 68, 160, P.ironDark, 'iron');

  const westFace = wallFrame(g, 'left', 14);
  const stampWest = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => westFace(u0, v0, d0, u1, v1, d1, color, key);
  archRing(stampWest, {
    center: 128,
    spring: 56,
    radius: 32,
    thickness: 7,
    depth: 5,
    stone: P.pal.ashlarTrim,
    joint: P.pal.mortarDark,
    key: P.pal.ashlarKey,
  });
  steppedPier(stampWest, { center: 36, base: 0, spring: 112, half: 10, stone: P.pal.basaltMain, trim: P.pal.ashlarTrim });
  steppedPier(stampWest, { center: 220, base: 0, spring: 112, half: 10, stone: P.pal.basaltMain, trim: P.pal.ashlarTrim });

  // Stepped buttresses on north seawall face (-Z)
  const northFace = wallFrame(g, 'rear', 14);
  const stampNorth = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => northFace(u0, v0, d0, u1, v1, d1, color, key);
  steppedPier(stampNorth, { center: 48, base: 0, spring: 112, half: 10, stone: P.pal.basaltMain, trim: P.pal.ashlarTrim });
  steppedPier(stampNorth, { center: 168, base: 0, spring: 112, half: 10, stone: P.pal.basaltMain, trim: P.pal.ashlarTrim });

  // Crenellated seawall parapet on north (-Z) and west (-X) outer edges
  g.box(2, 128, 2, 255, 138, 16, P.basaltMainXY, 'stone');
  g.box(2, 128, 16, 16, 138, 255, P.basaltMainZY, 'stone');
  for (let u = 12; u <= 232; u += 28) {
    g.box(u, 139, 2, u + 16, 148, 16, P.basaltMainXY, 'stone');
    g.box(u - 1, 149, 1, u + 17, 151, 17, P.ashlarTrimXZ, 'ashlar');
    g.box(2, 139, u, 16, 148, u + 16, P.basaltMainZY, 'stone');
    g.box(1, 149, u - 1, 17, 151, u + 17, P.ashlarTrimXZ, 'ashlar');
  }

  // Timber quay deck inlay framing the crane turntable
  g.box(72, 127, 72, 184, 128, 184, P.oakDarkXZ, 'timber');

  // Octagonal stone crane pedestal + iron turntable ring centered at (128, 128, 128)
  for (let dx = -38; dx <= 38; dx += 1) {
    for (let dz = -38; dz <= 38; dz += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      if (ax + az <= 52) {
        g.box(128 + dx, 128, 128 + dz, 128 + dx, 136, 128 + dz, P.pal.ashlarTrim, 'ashlar');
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

  // Deck dressing: cargo crates, barrels, bollards, winch gear
  addCargoCrate(g, 34, 128, 34, 24, 18, 22, P);
  addCargoCrate(g, 62, 128, 36, 20, 14, 18, P);
  addCargoCrate(g, 38, 146, 36, 18, 12, 16, P);
  addBarrel(g, 205, 128, 42, P);
  addBarrel(g, 220, 128, 44, P);
  addBollard(g, 38, 128, 128, P);
  addBollard(g, 38, 128, 210, P);
  addBollard(g, 198, 128, 218, P);
  // Harbor winch housing near crane base
  g.box(196, 128, 152, 234, 142, 180, P.oakDarkXZ, 'timber');
  g.box(202, 143, 158, 228, 150, 174, P.ironDark, 'iron');
  g.box(200, 146, 164, 230, 149, 168, P.brassGold, 'brass');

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

  // Base bastion terrace slab (y = 0..16 => 1.0m dry courtyard floor) with XZ stone paving
  paintOrthoBlock(g, 0, 0, 0, 255, 16, 255, P.basaltWetXY, P.basaltWetZY, P.pavingXZ, P.pal.basaltWet, 'stone', 3);

  // Outer west & south fortified seawall curtain (y = 17..126), flush to east edge (x = 255)
  paintOrthoBlock(g, 0, 17, 0, 24, 126, 255, P.basaltMainXY, P.basaltMainZY, P.basaltMainXZ, P.pal.basaltMain, 'stone', 4);
  paintOrthoBlock(g, 25, 17, 231, 255, 126, 255, P.basaltMainXY, P.basaltMainZY, P.basaltMainXZ, P.pal.basaltMain, 'stone', 4);
  g.box(0, 127, 0, 26, 131, 255, P.ashlarTrimXZ, 'ashlar');
  g.box(26, 127, 229, 255, 131, 255, P.ashlarTrimXZ, 'ashlar');

  // Subtle horizontal stone stringcourse along outer seawall curtain
  g.box(0, 35, 0, 255, 39, 255, P.pal.ashlarTrim, 'ashlar');
  g.clearBox(25, 17, 0, 255, 126, 230); // keep courtyard clear above floor

  // Crenellations on outer curtain
  for (let u = 16; u <= 228; u += 28) {
    g.box(0, 132, u, 14, 141, u + 16, P.basaltMainZY, 'stone');
    g.box(0, 142, u - 1, 15, 144, u + 17, P.ashlarTrimXZ, 'ashlar');
    g.box(u, 132, 241, u + 16, 141, 255, P.basaltMainXY, 'stone');
    g.box(u - 1, 142, 240, u + 17, 144, 255, P.ashlarTrimXZ, 'ashlar');
  }

  // Stepped buttresses on south seawall face (+Z)
  const southFace = wallFrame(g, 'front', 240);
  const stampSouth = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => southFace(u0, v0, d0, u1, v1, d1, color, key);
  for (const cx of [64, 192]) {
    steppedPier(stampSouth, { center: cx, base: 0, spring: 112, half: 10, stone: P.pal.basaltMain, trim: P.pal.ashlarTrim });
  }

  // Courtyard stone walkway & timber duckboard paths connecting to armory doorway
  g.box(74, 16, 114, 255, 17, 142, P.ashlarTrimXZ, 'ashlar');
  g.box(176, 17, 118, 250, 19, 138, P.oakMidXZ, 'timber');
  g.box(46, 16, 26, 70, 17, 224, P.ashlarTrimXZ, 'ashlar');

  // Closed-shell dry rainwater catch cistern (centered at 128, 128; inner basin dry, zero water!)
  paintOrthoBlock(g, 84, 17, 84, 172, 56, 172, P.basaltMainXY, P.basaltMainZY, P.basaltMainXZ, P.pal.basaltMain, 'stone', 3);
  g.clearBox(94, 22, 94, 162, 56, 162);
  g.box(94, 17, 94, 162, 21, 162, P.pavingXZ, 'stone');
  g.box(80, 53, 80, 176, 58, 94, P.ashlarKeyXZ, 'ashlar');
  g.box(80, 53, 162, 176, 58, 176, P.ashlarKeyXZ, 'ashlar');
  g.box(80, 53, 94, 94, 58, 162, P.ashlarKeyXZ, 'ashlar');
  g.box(162, 53, 94, 176, 58, 162, P.ashlarKeyXZ, 'ashlar');

  // Bronze draw spout on east rim of cistern + stone downspout trough on north side
  g.box(172, 22, 125, 182, 26, 131, P.brassGold, 'brass');
  g.box(122, 56, 62, 134, 64, 88, P.ashlarKeyXY, 'ashlar');
  g.clearBox(125, 59, 62, 131, 64, 88);

  // Courtyard dressing: crates, barrels, bollards
  addCargoCrate(g, 34, 17, 176, 26, 18, 24, P);
  addCargoCrate(g, 36, 17, 202, 22, 16, 20, P);
  addBarrel(g, 198, 17, 48, P);
  addBarrel(g, 214, 17, 50, P);
  addBarrel(g, 206, 17, 64, P);
  addBollard(g, 74, 17, 198, P);

  options.inspectGrid?.(g, 'bastion_sw_cistern_court');
  return buildCraftAssetHandle(`${entryId}_bastion_sw_cistern_court`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * SE Vaulted Casemate Armory (16m x 12m x 16m => 256 x 192 x 256).
 * Enterable ground-floor armory (floorY = 0.5m) with deep recessed arched front doorway
 * and solid flush masonry seams meeting both the SW cistern court (-X) and NE watchtower (-Z).
 */
function buildSeCasemateArmory(P, options) {
  const g = new VoxelCraftGrid(256, 192, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Solid base plinth flush to x=0 and z=0 so zero open seams appear on FRONT (+Z) or SIDE (+X)
  paintOrthoBlock(g, 0, 0, 0, 255, 8, 255, P.basaltWetXY, P.basaltWetZY, P.basaltWetXZ, P.pal.basaltWet, 'stone', 3);
  // Outer casemate enclosure (x = 0..242, z = 0..242, y = 9..136) — solidly joined to watchtower and SW curtain!
  paintOrthoBlock(g, 0, 9, 0, 242, 136, 242, P.basaltMainXY, P.basaltMainZY, P.basaltMainXZ, P.pal.basaltMain, 'stone', 4);
  // Hollow enterable armory room
  g.clearBox(28, 9, 28, 218, 118, 218);

  // Interior stone floor paving
  g.box(28, 7, 28, 218, 9, 218, P.pavingXZ, 'stone');

  // Heavy oak ceiling joists
  for (let z = 48; z <= 200; z += 36) {
    g.box(28, 112, z - 3, 218, 118, z + 3, P.oakDarkXY, 'timber');
  }

  // North doorway connecting to guard hall (z = 0..28) & west doorway to cistern court (x = 0..28)
  g.clearBox(108, 9, 0, 148, 66, 30);
  g.clearBox(0, 9, 108, 30, 66, 148);

  // Lower FRONT (+Z) recessed arched doorway with stone steps and heavy timber/iron door leaf
  g.clearBox(100, 9, 218, 156, 76, 244);
  // Recessed oak double door with iron straps & brass handles
  g.box(102, 9, 222, 154, 72, 227, P.oakDarkXY, 'timber');
  g.box(127, 9, 227, 129, 72, 229, P.ironDark, 'iron');
  for (const hy of [22, 42, 60]) {
    g.box(102, hy, 227, 154, hy + 3, 229, P.ironDark, 'iron');
  }
  g.box(118, 34, 229, 122, 40, 231, P.brassGold, 'brass');
  g.box(134, 34, 229, 138, 40, 231, P.brassGold, 'brass');
  // Stone threshold step on south face
  g.box(92, 0, 243, 164, 8, 253, P.ashlarTrimXZ, 'ashlar');

  // Flanking warm iron/brass wall sconces beside front doorway
  for (const sx of [86, 170]) {
    g.box(sx - 2, 52, 242, sx + 2, 58, 247, P.ironDark, 'iron');
    g.box(sx - 3, 58, 243, sx + 3, 66, 249, P.pal.beaconGlow, 'emissive_rune');
    g.box(sx - 4, 66, 242, sx + 4, 69, 250, P.brassGold, 'brass');
  }

  // Deep front (+Z) arch ring & stepped piers
  const southFace = wallFrame(g, 'front', 240);
  const stampSouth = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => southFace(u0, v0, d0, u1, v1, d1, color, key);
  archRing(stampSouth, {
    center: 128,
    spring: 48,
    radius: 28,
    thickness: 8,
    depth: 6,
    stone: P.pal.ashlarTrim,
    joint: P.pal.mortarDark,
    key: P.pal.ashlarKey,
  });
  steppedPier(stampSouth, { center: 22, base: 0, spring: 124, half: 12, stone: P.pal.basaltMain, trim: P.pal.ashlarTrim });
  steppedPier(stampSouth, { center: 230, base: 0, spring: 124, half: 12, stone: P.pal.basaltMain, trim: P.pal.ashlarTrim });

  // Arched seawall window on east face (+X) with deep recessed frame & solid seam pilaster at z=0..24
  g.clearBox(218, 34, 108, 244, 78, 148);
  g.box(224, 34, 108, 228, 78, 148, P.ironDark, 'iron'); // iron security bars
  g.clearBox(224, 40, 114, 228, 72, 120);
  g.clearBox(224, 40, 126, 228, 72, 132);
  g.clearBox(224, 40, 138, 228, 72, 144);
  const eastFace = wallFrame(g, 'right', 240);
  const stampEast = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => eastFace(u0, v0, d0, u1, v1, d1, color, key);
  archRing(stampEast, {
    center: 128,
    spring: 58,
    radius: 20,
    thickness: 7,
    depth: 5,
    stone: P.pal.ashlarTrim,
    joint: P.pal.mortarDark,
    key: P.pal.ashlarKey,
  });
  steppedPier(stampEast, { center: 16, base: 0, spring: 128, half: 12, stone: P.pal.basaltMain, trim: P.pal.ashlarTrim });
  steppedPier(stampEast, { center: 224, base: 0, spring: 128, half: 12, stone: P.pal.basaltMain, trim: P.pal.ashlarTrim });

  // Stone roof deck with XZ paving & crenellated parapet (y = 135..154)
  g.box(0, 134, 0, 246, 139, 246, P.pavingXZ, 'ashlar');
  g.box(0, 140, 232, 244, 148, 244, P.basaltMainXY, 'stone');
  g.box(232, 140, 0, 244, 148, 232, P.basaltMainZY, 'stone');
  g.box(0, 140, 0, 14, 148, 232, P.basaltMainZY, 'stone');
  for (let u = 18; u <= 214; u += 28) {
    g.box(u, 149, 232, u + 16, 155, 244, P.basaltMainXY, 'stone');
    g.box(u - 1, 156, 231, u + 17, 158, 245, P.ashlarTrimXZ, 'ashlar');
    g.box(232, 149, u, 244, 155, u + 16, P.basaltMainZY, 'stone');
    g.box(231, 156, u - 1, 245, 158, u + 17, P.ashlarTrimXZ, 'ashlar');
  }

  // Roof deck dressing: timber hatch, cargo crates, barrels, iron bollard
  g.box(96, 140, 96, 148, 144, 148, P.oakDarkXZ, 'timber');
  g.box(102, 144, 102, 142, 146, 142, P.oakMidXZ, 'timber');
  addCargoCrate(g, 36, 140, 178, 24, 16, 22, P);
  addCargoCrate(g, 64, 140, 182, 18, 12, 16, P);
  addBarrel(g, 186, 140, 46, P);
  addBarrel(g, 202, 140, 48, P);
  addBollard(g, 198, 140, 196, P);

  options.inspectGrid?.(g, 'bastion_se_casemate');
  return buildCraftAssetHandle(`${entryId}_bastion_se_casemate`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * NE Harbor Watchtower Lower Shaft (16m x 16m x 16m => 256 x 256 x 256).
 * 3 stacked interior levels (guard hall, chart room, watch quarters) with stepped buttresses.
 * Flush on west (-X = 0) and south (+Z = 255) seams so zero vertical gaps appear on SIDE (+X) or FRONT (+Z).
 */
function buildNeWatchtowerLower(P, options) {
  const g = new VoxelCraftGrid(256, 256, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Base plinth flush to z=255 and x=0
  paintOrthoBlock(g, 0, 0, 10, 244, 8, 255, P.basaltWetXY, P.basaltWetZY, P.basaltWetXZ, P.pal.basaltWet, 'stone', 3);
  // Square fortified lower shaft (y = 9..255), solidly joined to NW bastion (x=0) and SE casemate (z=255)
  paintOrthoBlock(g, 0, 9, 14, 242, 255, 255, P.basaltMainXY, P.basaltMainZY, P.basaltMainXZ, P.pal.basaltMain, 'stone', 4);

  // Subtle belt courses dividing interior floors
  g.box(0, 76, 12, 244, 82, 255, P.ashlarTrimXY, 'ashlar');
  g.box(0, 148, 12, 244, 154, 255, P.ashlarTrimXY, 'ashlar');

  // 3 hollow stacked rooms with oak floor slabs
  g.clearBox(30, 9, 36, 214, 75, 224);
  g.box(30, 76, 36, 214, 80, 224, P.oakDarkXZ, 'timber');
  g.clearBox(34, 81, 40, 210, 147, 220);
  g.box(34, 148, 40, 210, 152, 220, P.oakDarkXZ, 'timber');
  g.clearBox(38, 153, 44, 206, 246, 216);

  // Stairwell floor openings
  g.clearBox(88, 76, 80, 168, 80, 112);
  g.clearBox(88, 148, 144, 168, 152, 176);

  // South doorway connecting to SE casemate armory
  g.clearBox(108, 9, 224, 148, 66, 255);

  // Ashlar corner quoins on exposed corners (NE, SE, NW upper)
  for (let y = 16; y < 244; y += 20) {
    const ext = (Math.floor(y / 20) % 2 === 0) ? 14 : 8;
    g.box(242 - ext, y, 14, 244, y + 10, 26, P.ashlarTrimZY, 'ashlar');
    g.box(242 - ext, y, 240, 244, y + 10, 255, P.ashlarTrimZY, 'ashlar');
    g.box(0, y, 14, ext, y + 10, 26, P.ashlarTrimXY, 'ashlar');
  }

  // Arched observation windows on north (-Z), east (+X), and upper south (+Z) faces
  const northFace = wallFrame(g, 'rear', 14);
  const stampNorth = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => northFace(u0, v0, d0, u1, v1, d1, color, key);
  const eastFace = wallFrame(g, 'right', 240);
  const stampEast = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => eastFace(u0, v0, d0, u1, v1, d1, color, key);
  const southFace = wallFrame(g, 'front', 250);
  const stampSouth = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => southFace(u0, v0, d0, u1, v1, d1, color, key);

  for (const wy of [100, 178]) {
    g.clearBox(112, wy, 12, 144, wy + 34, 46);
    g.clearBox(206, wy, 112, 244, wy + 34, 144);
    archRing(stampNorth, {
      center: 128,
      spring: wy + 20,
      radius: 16,
      thickness: 6,
      depth: 4,
      stone: P.pal.ashlarTrim,
      joint: P.pal.mortarDark,
      key: P.pal.ashlarKey,
    });
    archRing(stampEast, {
      center: 128,
      spring: wy + 20,
      radius: 16,
      thickness: 6,
      depth: 4,
      stone: P.pal.ashlarTrim,
      joint: P.pal.mortarDark,
      key: P.pal.ashlarKey,
    });
    // Warm beacon glow from upper chart room window
    if (wy === 178) {
      g.box(116, wy + 2, 24, 140, wy + 28, 28, P.pal.beaconGlow, 'emissive_rune');
      g.box(226, wy + 2, 116, 230, wy + 28, 140, P.pal.beaconGlow, 'emissive_rune');
    }
  }
  // Upper south watch window overlooking casemate roof
  g.clearBox(112, 178, 214, 144, 212, 255);
  g.box(116, 180, 238, 140, 206, 242, P.pal.beaconGlow, 'emissive_rune');
  archRing(stampSouth, {
    center: 128,
    spring: 198,
    radius: 16,
    thickness: 6,
    depth: 4,
    stone: P.pal.ashlarTrim,
    joint: P.pal.mortarDark,
    key: P.pal.ashlarKey,
  });

  // Stepped corner buttresses on north & east faces
  steppedPier(stampNorth, { center: 28, base: 0, spring: 148, half: 12, stone: P.pal.basaltMain, trim: P.pal.ashlarTrim });
  steppedPier(stampNorth, { center: 222, base: 0, spring: 148, half: 12, stone: P.pal.basaltMain, trim: P.pal.ashlarTrim });
  steppedPier(stampEast, { center: 30, base: 0, spring: 148, half: 12, stone: P.pal.basaltMain, trim: P.pal.ashlarTrim });
  steppedPier(stampEast, { center: 232, base: 0, spring: 148, half: 12, stone: P.pal.basaltMain, trim: P.pal.ashlarTrim });

  // Upper machicolation cornice at y = 246..255
  g.box(0, 246, 8, 248, 255, 255, P.ashlarTrimXZ, 'ashlar');
  g.clearBox(24, 249, 28, 224, 255, 232);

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

  // Gallery deck (XZ paving) + crenellated parapet (y = 0..22)
  g.box(4, 0, 10, 246, 5, 254, P.pavingXZ, 'ashlar');
  g.box(4, 6, 10, 246, 14, 20, P.basaltMainXY, 'stone');
  g.box(4, 6, 244, 246, 14, 254, P.basaltMainXY, 'stone');
  g.box(4, 6, 20, 14, 14, 244, P.basaltMainZY, 'stone');
  g.box(236, 6, 20, 246, 14, 244, P.basaltMainZY, 'stone');
  for (let u = 16; u <= 220; u += 28) {
    g.box(u, 15, 10, u + 16, 22, 20, P.basaltMainXY, 'stone');
    g.box(u, 15, 244, u + 16, 22, 254, P.basaltMainXY, 'stone');
    g.box(4, 15, u, 14, 22, u + 16, P.basaltMainZY, 'stone');
    g.box(236, 15, u, 246, 22, u + 16, P.basaltMainZY, 'stone');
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
            g.set(126 + dx, y, 132 + dz, y >= 58 ? P.brassGold : P.ironDark, y >= 58 ? 'brass' : 'iron');
          }
        }
      }
    }
  }
  // Glowing Fresnel beacon core inside lantern cage
  g.box(104, 20, 110, 148, 52, 154, P.pal.beaconGlow, 'emissive_rune');
  g.box(112, 10, 118, 140, 19, 146, P.brassGold, 'brass');

  // Steep octagonal slate roof (plane: 'xz') with bronze ridge ribs + finial spire to y = 127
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
        g.set(126 + dx, y, 132 + dz, isRib ? P.brassGold : P.slateTileXZ(126 + dx, y, 132 + dz), isRib ? 'brass' : 'tile');
      }
    }
  }
  g.box(124, 115, 130, 128, 127, 134, P.brassGold, 'brass');
  g.box(118, 122, 131, 134, 124, 133, P.brassGold, 'brass');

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
  g.box(62, 0, 18, 74, 108, 30, P.oakDarkXY, 'timber');
  g.box(58, 0, 14, 78, 12, 34, P.ironDark, 'iron');
  g.box(60, 104, 16, 76, 112, 32, P.brassGold, 'brass');

  // Counterweight stone-and-iron ballast box on rear tail (x = 4..48)
  g.box(8, 22, 12, 58, 46, 36, P.oakMidXY, 'timber');
  g.box(12, 26, 14, 42, 42, 34, P.basaltMainXY, 'stone');
  g.box(8, 22, 12, 58, 25, 36, P.ironDark, 'iron');

  // Angled heavy timber jib boom rising from mast to x = 186, y = 152
  for (let step = 0; step <= 116; step += 1) {
    const x = 68 + step;
    const y = Math.round(32 + step * 1.02);
    g.box(x, y, 19, x + 2, y + 6, 29, P.oakMidXY, 'timber');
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
    userData: { assetId: entryId, landmarkId: megacity.landmarkId, voxelSizeMeters: VS, plinth, slopeBearing },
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
    plinth,
    slopeBearing,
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
  plinth,
  slopeBearing,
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
