/**
 * @file src/content/packs/cultures/pelagic_eight_isles/p5b_obsidian_coral_navigator_shrine.js
 * Phase 5 Standalone Pure Hard-Voxel Architectural Module:
 * `c3_pi_bld_obsidian_coral_navigator_shrine` - Pelagic Obsidian-Coral Sea-Compass Navigator Shrine.
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid masonry & timber, zero fluid
 * channels, zero cloth channels, zero hybrid flora):
 *  - Stepped volcanic-obsidian & sculpted reef-coral wave-breaker plinth grounded at Y = 0.0m.
 *  - Two-story main sanctuary hall (FL1 = 0.5m, FL2 = 3.5m) with unobstructed +Z coral-pillared
 *    arched portal, 2F driftwood sea-watch balcony, rear -Z projecting star-gazing apse, and
 *    continuous even-aligned 15-step interior staircase (rise=2, run=3, w=12, zero disconnected levels).
 *  - SW forecourt sculpted dry obsidian-coral sea-compass basin with inlaid mother-of-pearl rose
 *    and emissive_rune pearl core (100% solid carved masonry).
 *  - Towering East (+X) Night-Navigation Beacon Turret (height 12.6m) with glazed lantern arcade,
 *    bright emissive_glow + emissive_rune beacon core visible from front/back/side night angles,
 *    and turquoise ceramic cupola dome.
 *  - Three zero-double-offset articulated kinetic sub-meshes (`altar_starfish_astrolabe`,
 *    `beacon_navigator_vane`, `shrine_bronze_tide_bell`) wired to static top-level `atomicSpec` v1,
 *    `furnishingMeta`, `interiorMeta`, and `kineticParts`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_pi_bld_obsidian_coral_navigator_shrine';

const VS = 0.1;
const NX = 136;
const NY = 124;
const NZ = 104;
const CX = NX / 2; // 68.0 (plinth occupies x: 0..135)
const CZ = NZ / 2; // 52.0 (plinth occupies z: 0..103)

const FL1 = 5;    // 0.5m
const FL2 = 35;   // 3.5m (3.0m clear 1F story height, 15 steps x rise=2, run=3)
const PLATE = 70; // 7.0m eave line (3.5m clear 2F story height)

const wx = (gx) => +((gx - CX) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - CZ) * VS).toFixed(4);

// Immediate-evaluated surface paints
const OBSIDIAN = paint('ashlar', 0x242834);
const OBSIDIAN_DARK = paint('ashlar', 0x161922);
const CORAL_WHITE = paint('ashlar', 0xe2dcd0);
const CORAL_PINK = paint('ashlar', 0xd66b64);
const CORAL_ORANGE = paint('ashlar', 0xe08956);
const PEARL = paint('plaster', 0xddebe6);
const DRIFTWOOD = paint('timber', 0x7b634e);
const DARK_TEAK = paint('timber', 0x4b382a);
const TURQUOISE_TILE = paint('tile', 0x2c6e72);
const DEEP_SLATE = paint('tile', 0x243b46);
const BRONZE = paint('metal', 0x947844);
const VERDIGRIS = paint('metal', 0x458077);
const BASIN_MOSAIC = paint('glaze', 0x356470);

const EMISSIVE_GLOW_HEX = 0xffcb6b;
const EMISSIVE_RUNE_HEX = 0x5ef0e8;

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';
const MAT_RUNE = 'emissive_rune';

const pSet = (g, x, y, z, fn, mat = MAT_STONE) => {
  if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(x, y, z) : fn;
  if (!col) return;
  g.set(x, y, z, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_STONE) => {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
      }
    }
  }
};

const clearBox = (g, x0, y0, z0, x1, y1, z1) => {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
};

const stampCoralCluster = (g, cx, by, cz, h, fnPrimary, fnAccent) => {
  pBox(g, cx - 1, by, cz - 1, cx + 1, by + 1, cz + 1, fnPrimary, MAT_STONE);
  for (let dy = 2; dy <= h; dy += 1) {
    pSet(g, cx, by + dy, cz, fnPrimary, MAT_STONE);
    if (dy <= h - 1) {
      pSet(g, cx - 1, by + dy, cz, dy % 2 === 0 ? fnAccent : fnPrimary, MAT_STONE);
      pSet(g, cx + 1, by + dy, cz, dy % 2 === 1 ? fnAccent : fnPrimary, MAT_STONE);
    }
    if (dy >= 3 && dy <= h - 1) {
      pSet(g, cx, by + dy, cz - 1, fnAccent, MAT_STONE);
      pSet(g, cx, by + dy, cz + 1, fnPrimary, MAT_STONE);
    }
  }
};

const stampLantern = (g, cx, by, cz, coreHex = EMISSIVE_GLOW_HEX, coreMat = MAT_GLOW) => {
  pBox(g, cx - 2, by, cz - 2, cx + 2, by + 1, cz + 2, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, cx - 1, by + 2, cz - 1, cx + 1, by + 4, cz + 1, coreHex, coreMat);
  for (const sx of [-2, 2]) {
    for (const sz of [-2, 2]) {
      pBox(g, cx + sx, by + 2, cz + sz, cx + sx, by + 4, cz + sz, VERDIGRIS, MAT_METAL);
    }
  }
  pBox(g, cx - 2, by + 5, cz - 2, cx + 2, by + 5, cz + 2, TURQUOISE_TILE, MAT_STONE);
  pBox(g, cx - 1, by + 6, cz - 1, cx + 1, by + 6, cz + 1, CORAL_PINK, MAT_STONE);
};

export const spec = Object.freeze({
  id: entryId,
  name: '外海黑曜珊瑚海盘引航祠',
  nameEn: 'Pelagic Obsidian-Coral Sea-Compass Navigator Shrine',
  lore: '外海八秘岛领航祭司观星测浪的海岬圣祠。火山黑曜石抗浪深基托起双层白珊瑚主殿与红粉珊瑚雕柱门楼，前庭凿干砌海盘净礼石盆，殿内设旋转海星贝壳星盘祭坛与连贯木梯通达二层海图廊，东侧高耸夜航信标灯塔长明不熄。',
  category: 'building',
  domain: 'cultures',
  polityId: 'pelagic_eight_isles',
  buildingRole: 'sacred_navigator_shrine',
  massingTopology: 'turret_gable',
  stories: 2,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  primaryWidthM: 13.6,
  primaryDepthM: 10.4,
  primaryWallHeightM: 7.0,
  doorClearWidthM: 1.8,
  doorClearHeightM: 2.5,
  tags: Object.freeze([
    'culture_pelagic_eight_isles',
    'building',
    'turret_gable',
    'navigator_shrine',
    'obsidian_coral',
    'beacon_turret',
    'astrolabe_altar',
    'phase5_hard_voxel',
  ]),
});

export const interiorMeta = Object.freeze({
  floors: Object.freeze([wy(FL1), wy(FL2)]),
  storyHeightsMeters: Object.freeze([3.0, 3.5]),
  doorBaseY: wy(FL1),
  doorClearanceMeters: Object.freeze({ width: 1.8, height: 2.5 }),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_coral_portal',
      face: 'front',
      clearWidthMeters: 1.8,
      boundsVoxels: Object.freeze({ x0: 44, x1: 62, y0: FL1, y1: FL1 + 25, z0: 79, z1: 82 }),
      center: Object.freeze([wx(53), wy(FL1 + 12), wz(81)]),
      width: 1.8,
      height: 2.5,
      thresholdY: wy(FL1),
    }),
  ]),
  stairwell: Object.freeze({
    fromFloor: 0,
    toFloor: 1,
    xMin: wx(32),
    xMax: wx(76),
    zMin: wz(22),
    zMax: wz(33),
    stepCount: 15,
    riseM: 0.2,
    runM: 0.3,
    widthM: 1.2,
  }),
  rooms: Object.freeze([
    Object.freeze({ id: 'sanctuary_hall_1f', floor: 0, floorY: wy(FL1), kind: 'shrine', x: wx(53), z: wz(50), hx: 3.6, hz: 3.0 }),
    Object.freeze({ id: 'beacon_base_1f', floor: 0, floorY: wy(FL1), kind: 'tower', x: wx(109), z: wz(51), hx: 1.5, hz: 1.9 }),
    Object.freeze({ id: 'starchart_gallery_2f', floor: 1, floorY: wy(FL2), kind: 'library', x: wx(53), z: wz(50), hx: 3.6, hz: 3.0 }),
    Object.freeze({ id: 'beacon_watch_2f', floor: 1, floorY: wy(FL2), kind: 'tower', x: wx(109), z: wz(51), hx: 1.5, hz: 1.9 }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ floor: 0, x: 53, z: 50, tag: 'astrolabe_altar' }),
    Object.freeze({ floor: 0, x: 73, z: 66, tag: 'chart_reliquary' }),
    Object.freeze({ floor: 1, x: 58, z: 52, tag: 'navigator_chart_table' }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'altar_starfish_astrolabe',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.45,
  }),
  Object.freeze({
    node: 'beacon_navigator_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.85,
  }),
  Object.freeze({
    node: 'shrine_bronze_tide_bell',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.22,
    cycleSeconds: 3.6,
  }),
]);

export const furnishingMeta = Object.freeze({
  footprintMeters: Object.freeze({ width: 13.6, depth: 10.4, height: 12.6 }),
  storageProfile: Object.freeze({ kind: 'chest', slots: 16 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_front_portal',
      role: 'door',
      approachLocal: Object.freeze({ position: Object.freeze({ x: wx(53), y: wy(FL1), z: wz(90) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(53), y: wy(FL1), z: wz(82) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: wx(53), y: wy(FL1), z: wz(76) }) }),
    }),
    Object.freeze({
      id: 'sock_tide_bell_pull',
      role: 'control',
      part: 'shrine_bronze_tide_bell',
      approachLocal: Object.freeze({ position: Object.freeze({ x: wx(53), y: wy(FL1), z: wz(88) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(53), y: wy(FL1 + 12), z: wz(86) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: wx(53), y: wy(FL1), z: wz(91) }) }),
    }),
    Object.freeze({
      id: 'sock_astrolabe_altar',
      role: 'station',
      part: 'altar_starfish_astrolabe',
      approachLocal: Object.freeze({ position: Object.freeze({ x: wx(53), y: wy(FL1), z: wz(59) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(53), y: wy(FL1 + 12), z: wz(50) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: wx(53), y: wy(FL1), z: wz(62) }) }),
    }),
    Object.freeze({
      id: 'sock_chart_reliquary',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: wx(73), y: wy(FL1), z: wz(60) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(73), y: wy(FL1 + 6), z: wz(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: wx(73), y: wy(FL1), z: wz(58) }) }),
    }),
    Object.freeze({
      id: 'sock_prayer_bench',
      role: 'seat',
      approachLocal: Object.freeze({ position: Object.freeze({ x: wx(29), y: wy(FL1), z: wz(60) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(29), y: wy(FL1 + 5), z: wz(65) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: wx(29), y: wy(FL1), z: wz(58) }) }),
    }),
    Object.freeze({
      id: 'sock_beacon_brazier',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: wx(104), y: wy(FL2), z: wz(51) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(109), y: wy(FL2 + 10), z: wz(51) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: wx(102), y: wy(FL2), z: wz(51) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_front_coral_portal',
      kind: 'door',
      socket: 'sock_front_portal',
      at: Object.freeze([wx(53), wy(FL1), wz(82)]),
    }),
    Object.freeze({
      id: 'control_tide_bell',
      kind: 'control',
      socket: 'sock_tide_bell_pull',
      node: 'shrine_bronze_tide_bell',
      at: Object.freeze([wx(53), wy(27), wz(86)]),
    }),
    Object.freeze({
      id: 'station_navigator_astrolabe',
      kind: 'station',
      domain: 'shrine',
      socket: 'sock_astrolabe_altar',
      node: 'altar_starfish_astrolabe',
      at: Object.freeze([wx(53), wy(17), wz(50)]),
    }),
    Object.freeze({
      id: 'storage_chart_reliquary',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['chart', 'scroll', 'relic', 'compass']),
      socket: 'sock_chart_reliquary',
      at: Object.freeze([wx(73), wy(FL1 + 6), wz(66)]),
    }),
    Object.freeze({
      id: 'seat_shrine_bench',
      kind: 'seat',
      socket: 'sock_prayer_bench',
      at: Object.freeze([wx(29), wy(FL1 + 5), wz(65)]),
    }),
    Object.freeze({
      id: 'light_beacon_flame',
      kind: 'light',
      socket: 'sock_beacon_brazier',
      at: Object.freeze([wx(109), wy(FL2 + 10), wz(51)]),
    }),
  ]),
});

// Glass panes for glazed sanctuary windows & beacon lantern gallery (none in doorway)
const GLASS_PANES = Object.freeze([
  // Front (+Z) 1F flanking windows
  Object.freeze({ position: Object.freeze([wx(27), wy(19), wz(81)]), size: Object.freeze([1.0, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xaef2ec, opacity: 0.42 }),
  Object.freeze({ position: Object.freeze([wx(79), wy(19), wz(81)]), size: Object.freeze([1.0, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xaef2ec, opacity: 0.42 }),
  // Front (+Z) 2F flanking windows
  Object.freeze({ position: Object.freeze([wx(27), wy(50), wz(81)]), size: Object.freeze([1.0, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xc2f5ee, opacity: 0.40 }),
  Object.freeze({ position: Object.freeze([wx(79), wy(50), wz(81)]), size: Object.freeze([1.0, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xc2f5ee, opacity: 0.40 }),
  // West (-X) 1F & 2F windows
  Object.freeze({ position: Object.freeze([wx(17), wy(19), wz(38)]), size: Object.freeze([1.0, 1.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xaef2ec, opacity: 0.42 }),
  Object.freeze({ position: Object.freeze([wx(17), wy(19), wz(62)]), size: Object.freeze([1.0, 1.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xaef2ec, opacity: 0.42 }),
  Object.freeze({ position: Object.freeze([wx(17), wy(50), wz(50)]), size: Object.freeze([1.2, 1.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xc2f5ee, opacity: 0.40 }),
  // Rear (-Z) Star-Gazing Apse lancet windows
  Object.freeze({ position: Object.freeze([wx(53), wy(20), wz(6)]), size: Object.freeze([1.0, 1.6]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xb6f4ee, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([wx(53), wy(50), wz(19)]), size: Object.freeze([1.2, 1.4]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xb6f4ee, opacity: 0.42 }),
  // East Beacon Turret lantern gallery glazing (3 cardinal faces)
  Object.freeze({ position: Object.freeze([wx(124), wy(90), wz(51)]), size: Object.freeze([1.4, 1.8]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xffe4a8, opacity: 0.34 }),
  Object.freeze({ position: Object.freeze([wx(109), wy(90), wz(70)]), size: Object.freeze([1.4, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4a8, opacity: 0.34 }),
  Object.freeze({ position: Object.freeze([wx(109), wy(90), wz(32)]), size: Object.freeze([1.4, 1.8]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffe4a8, opacity: 0.34 }),
]);

function buildRootGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Grounded Stepped Volcanic-Obsidian Wave-Breaker Plinth (y: 0..4, full footprint 0..135 x 0..103)
  pBox(g, 0, 0, 0, NX - 1, 1, NZ - 1, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 2, 2, 2, NX - 3, 3, NZ - 3, OBSIDIAN, MAT_STONE);
  pBox(g, 4, 4, 4, NX - 5, 4, NZ - 5, (x, y, z) => ((x + z) % 8 === 0 ? CORAL_WHITE(x, y, z) : OBSIDIAN(x, y, z)), MAT_STONE);

  // Corner obsidian mooring bollards + hard-voxel reef coral clusters hugging the plinth
  for (const [bx, bz] of [[4, 4], [131, 4], [4, 99], [131, 99]]) {
    pBox(g, bx - 2, 2, bz - 2, bx + 2, 7, bz + 2, OBSIDIAN_DARK, MAT_STONE);
    pBox(g, bx - 1, 8, bz - 1, bx + 1, 9, bz + 1, CORAL_PINK, MAT_STONE);
  }
  stampCoralCluster(g, 10, 4, 92, 6, CORAL_PINK, CORAL_ORANGE);
  stampCoralCluster(g, 124, 4, 92, 7, CORAL_ORANGE, CORAL_PINK);
  stampCoralCluster(g, 10, 4, 12, 6, CORAL_PINK, CORAL_ORANGE);
  stampCoralCluster(g, 126, 4, 14, 6, CORAL_ORANGE, CORAL_PINK);

  // Front (+Z) ceremonial stepped approach up to FL1 = 5 (z: 92..103, x: 42..64)
  pBox(g, 42, 2, 92, 64, 4, 96, CORAL_WHITE, MAT_STONE);
  pBox(g, 43, 2, 97, 63, 3, 99, CORAL_WHITE, MAT_STONE);
  pBox(g, 44, 2, 100, 62, 2, 102, OBSIDIAN, MAT_STONE);
  // Flanking coral step cheeks with glowing front shrine lanterns
  pBox(g, 38, 2, 92, 41, 6, 100, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 65, 2, 92, 68, 6, 100, OBSIDIAN_DARK, MAT_STONE);
  stampLantern(g, 39, 7, 96, EMISSIVE_GLOW_HEX, MAT_GLOW);
  stampLantern(g, 67, 7, 96, EMISSIVE_GLOW_HEX, MAT_GLOW);

  // 2. SW Forecourt Sculpted Dry Obsidian-Coral Sea-Compass Basin (pure solid masonry)
  for (let z = 72; z <= 92; z += 1) {
    for (let x = 10; x <= 32; x += 1) {
      const dx = Math.abs(x - 21);
      const dz = Math.abs(z - 82);
      const oct = Math.max(dx, dz, (dx + dz) * 0.72);
      if (oct <= 10.2) {
        if (oct >= 8.2) {
          pBox(g, x, 5, z, x, 9, z, (x + z) % 3 === 0 ? CORAL_PINK : OBSIDIAN, MAT_STONE);
          if (oct <= 9.2) pSet(g, x, 10, z, CORAL_WHITE, MAT_STONE);
        } else {
          const isAxis = dx === 0 || dz === 0 || Math.abs(dx - dz) <= 1;
          pSet(g, x, 5, z, isAxis ? PEARL : BASIN_MOSAIC, MAT_STONE);
        }
      }
    }
  }
  pBox(g, 19, 6, 80, 23, 8, 84, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 20, 9, 81, 22, 11, 83, EMISSIVE_RUNE_HEX, MAT_RUNE);
  pBox(g, 20, 12, 81, 22, 12, 83, CORAL_PINK, MAT_STONE);

  // 3. Main Two-Story Sanctuary Shell (x: 16..92, z: 18..82, FL1 = 5, FL2 = 35, PLATE = 70)
  pBox(g, 16, 4, 18, 92, 4, 82, (x, y, z) => {
    const dx = Math.abs(x - 53);
    const dz = Math.abs(z - 50);
    if (dx <= 14 && dz <= 14 && (dx === 0 || dz === 0 || Math.abs(dx - dz) <= 1)) return PEARL(x, y, z);
    return (x + z) % 6 === 0 ? CORAL_WHITE(x, y, z) : OBSIDIAN(x, y, z);
  }, MAT_STONE);

  const wallColor = (x, y, z) => {
    if (y < 14) return OBSIDIAN(x, y, z);
    if (y === 14 || y === 34 || y === 68) return CORAL_PINK(x, y, z);
    if (y === 15 || y === 35 || y === 69) return PEARL(x, y, z);
    return CORAL_WHITE(x, y, z);
  };
  pBox(g, 16, 5, 18, 92, PLATE, 21, wallColor, MAT_STONE); // Rear (-Z)
  pBox(g, 16, 5, 79, 92, PLATE, 82, wallColor, MAT_STONE); // Front (+Z)
  pBox(g, 16, 5, 18, 19, PLATE, 82, wallColor, MAT_STONE); // West (-X)
  pBox(g, 89, 5, 18, 92, PLATE, 82, wallColor, MAT_STONE); // East (+X) shared with turret

  // Corner volcanic-obsidian & coral-pink stepped quoins/buttresses on all 4 corners
  for (const [qx, qz] of [[15, 17], [93, 17], [15, 83], [93, 83]]) {
    pBox(g, qx - 1, 5, qz - 1, qx + 1, PLATE + 1, qz + 1, (x, y, z) => (y % 6 < 3 ? OBSIDIAN_DARK(x, y, z) : CORAL_PINK(x, y, z)), MAT_STONE);
  }

  // West (-X) facade rhythmic stepped buttresses & coral relief bands
  for (const bz of [30, 50, 70]) {
    pBox(g, 13, 5, bz - 2, 15, 36, bz + 2, OBSIDIAN_DARK, MAT_STONE);
    pBox(g, 14, 37, bz - 1, 15, PLATE - 2, bz + 1, CORAL_PINK, MAT_STONE);
    pBox(g, 13, 36, bz - 2, 15, 37, bz + 2, CORAL_WHITE, MAT_STONE);
  }
  // West (-X) exterior glowing wall lantern for -X night visibility
  pBox(g, 11, 20, 49, 15, 21, 51, DARK_TEAK, MAT_WOOD);
  stampLantern(g, 11, 22, 50, EMISSIVE_GLOW_HEX, MAT_GLOW);

  // 4. Front (+Z) Coral-Pillared Arched Portico & 2F Sea-Watch Driftwood Balcony
  clearBox(g, 44, 5, 78, 62, 26, 83);
  for (let x = 44; x <= 62; x += 1) {
    const dx = x - 53;
    const archTop = 26 + Math.round(Math.sqrt(Math.max(0, 81 - dx * dx)) * 0.45);
    clearBox(g, x, 26, 78, x, archTop, 83);
    pBox(g, x, archTop + 1, 79, x, archTop + 3, 83, CORAL_PINK, MAT_STONE);
  }
  // Portico twin fluted coral-pink columns (x: 34..38 & x: 68..72, z: 84..88)
  for (const cx of [36, 70]) {
    pBox(g, cx - 2, 5, 84, cx + 2, 8, 88, OBSIDIAN_DARK, MAT_STONE);
    pBox(g, cx - 1, 9, 85, cx + 1, 32, 87, CORAL_PINK, MAT_STONE);
    pBox(g, cx - 2, 33, 84, cx + 2, 34, 88, PEARL, MAT_STONE);
  }
  // Portico lintel beam + 2F Sea-Watch Driftwood Balcony (x: 33..73, y: 33..34, z: 82..90)
  pBox(g, 33, 33, 82, 73, 34, 90, DRIFTWOOD, MAT_WOOD);
  pBox(g, 33, 35, 89, 73, 41, 90, (x, y, z) => (y === 41 || x % 4 === 0 ? DARK_TEAK(x, y, z) : 0), MAT_WOOD);
  pBox(g, 33, 35, 83, 34, 41, 89, DARK_TEAK, MAT_WOOD);
  pBox(g, 72, 35, 83, 73, 41, 89, DARK_TEAK, MAT_WOOD);
  // Sculpted Starfish & Mother-of-Pearl Emblem on 2F portico pediment
  pBox(g, 49, 57, 83, 57, 65, 84, CORAL_ORANGE, MAT_STONE);
  pBox(g, 52, 60, 84, 54, 62, 85, EMISSIVE_RUNE_HEX, MAT_RUNE);
  // 2F Balcony doorway cut cleanly through +Z wall (x: 47..59, y: 35..54)
  clearBox(g, 47, 35, 78, 59, 54, 83);
  pBox(g, 46, 35, 79, 46, 55, 83, DARK_TEAK, MAT_WOOD);
  pBox(g, 60, 35, 79, 60, 55, 83, DARK_TEAK, MAT_WOOD);
  pBox(g, 46, 55, 79, 60, 56, 83, CORAL_PINK, MAT_STONE);

  // Front portico overhead timber crossbeam for kinetic `shrine_bronze_tide_bell`
  pBox(g, 38, 33, 85, 68, 34, 87, DARK_TEAK, MAT_WOOD);

  // 5. Rear (-Z) Projecting Polygonal Star-Gazing Apse (x: 36..70, z: 4..18, y: 5..44)
  for (let z = 4; z <= 18; z += 1) {
    for (let x = 36; x <= 70; x += 1) {
      const dx = Math.abs(x - 53);
      const dz = 18 - z;
      const dist = Math.hypot(dx, dz * 1.15);
      if (dist <= 16.5) {
        if (dist >= 13.5) {
          pBox(g, x, 5, z, x, 38, z, wallColor, MAT_STONE);
        } else {
          pSet(g, x, 4, z, PEARL, MAT_STONE);
        }
      }
    }
  }
  // Apse stepped turquoise half-dome roof (y: 39..48, connected continuously down to apse wall y=38)
  for (let dy = 0; dy <= 9; dy += 1) {
    const r = 16.5 - dy * 1.3;
    for (let z = 4; z <= 18; z += 1) {
      for (let x = 36; x <= 70; x += 1) {
        const dist = Math.hypot(x - 53, (18 - z) * 1.15);
        if (dist <= r && dist >= Math.max(0, r - 3.2)) {
          pSet(g, x, 39 + dy, z, dy % 3 === 0 ? CORAL_PINK : TURQUOISE_TILE, MAT_STONE);
        }
      }
    }
  }
  // Rear (-Z) exterior glowing lanterns & emissive_rune sea-star plaque
  stampLantern(g, 28, 5, 13, EMISSIVE_GLOW_HEX, MAT_GLOW);
  stampLantern(g, 78, 5, 13, EMISSIVE_GLOW_HEX, MAT_GLOW);
  pBox(g, 51, 33, 3, 55, 37, 4, CORAL_PINK, MAT_STONE);
  pBox(g, 52, 34, 2, 54, 36, 3, EMISSIVE_RUNE_HEX, MAT_RUNE);

  // 6. Glazed Window Openings across Front, West, and Rear Facades
  const cutWindowZ = (cx, by, zWall, w, h) => {
    const hw = Math.floor(w / 2);
    clearBox(g, cx - hw, by, zWall - 2, cx + hw, by + h, zWall + 2);
    pBox(g, cx - hw - 1, by - 1, zWall - 1, cx + hw + 1, by - 1, zWall + 2, CORAL_PINK, MAT_STONE);
    pBox(g, cx - hw - 1, by + h + 1, zWall - 1, cx + hw + 1, by + h + 2, zWall + 2, CORAL_PINK, MAT_STONE);
    pBox(g, cx - hw - 1, by, zWall, cx - hw - 1, by + h, zWall + 1, DARK_TEAK, MAT_WOOD);
    pBox(g, cx + hw + 1, by, zWall, cx + hw + 1, by + h, zWall + 1, DARK_TEAK, MAT_WOOD);
  };
  const cutWindowX = (xWall, by, cz, w, h) => {
    const hw = Math.floor(w / 2);
    clearBox(g, xWall - 2, by, cz - hw, xWall + 2, by + h, cz + hw);
    pBox(g, xWall - 2, by - 1, cz - hw - 1, xWall + 1, by - 1, cz + hw + 1, CORAL_PINK, MAT_STONE);
    pBox(g, xWall - 2, by + h + 1, cz - hw - 1, xWall + 1, by + h + 2, cz + hw + 1, CORAL_PINK, MAT_STONE);
    pBox(g, xWall - 1, by, cz - hw - 1, xWall, by + h, cz - hw - 1, DARK_TEAK, MAT_WOOD);
    pBox(g, xWall - 1, by, cz + hw + 1, xWall, by + h, cz + hw + 1, DARK_TEAK, MAT_WOOD);
  };
  cutWindowZ(27, 12, 81, 10, 14);
  cutWindowZ(79, 12, 81, 10, 14);
  cutWindowZ(27, 43, 81, 10, 14);
  cutWindowZ(79, 43, 81, 10, 14);
  cutWindowX(17, 12, 38, 10, 14);
  cutWindowX(17, 12, 62, 10, 14);
  cutWindowX(17, 43, 50, 12, 14);
  cutWindowZ(53, 12, 6, 10, 16);
  cutWindowZ(53, 43, 19, 12, 14);

  // 7. 2F Driftwood Floor Slab (y: 33..34) + Continuous Even-Aligned 15-Step Staircase (FL1=5 -> FL2=35)
  // Staircase runs along X against the rear interior wall (z: 22..33, width = 12 voxels = 1.2m)
  // Bottom 1F landing at x: 77..88, z: 22..40; Top 2F landing at x: 20..31, z: 22..40.
  pBox(g, 20, 33, 22, 88, 34, 78, DRIFTWOOD, MAT_WOOD);
  // Carve generous stairwell opening in 2F floor (x: 32..80, z: 22..33)
  clearBox(g, 32, 33, 22, 80, 36, 33);
  // Build 15 solid driftwood steps: rise=2, run=3, width=12 (z: 22..33), x=76 down to x=32
  // Step s=0..14 -> xHi = 76 - 3*s, xLo = xHi - 2, topY = 6 + 2*s (standing surface = 7 + 2*s)
  // Step 14: x=32..34, topY=34 -> standing surface = 35 = FL2, flush with 2F top landing x=20..31!
  for (let s = 0; s < 15; s += 1) {
    const xHi = 76 - 3 * s;
    const xLo = xHi - 2;
    const topY = 6 + 2 * s;
    pBox(g, xLo, 5, 22, xHi, topY, 33, s % 2 === 0 ? DRIFTWOOD : DARK_TEAK, MAT_WOOD);
  }
  // 2F stairwell safety balustrade grounded solidly on 2F floor slab at z=34 (x: 32..80, y: 35..42)
  pBox(g, 32, 35, 34, 80, 42, 34, (x, y, z) => (y === 42 || x % 4 === 0 ? DARK_TEAK(x, y, z) : 0), MAT_WOOD);

  // 8. Main Sanctuary Pitched Ship-Rib Gable Roof (y: 70..94, ridge along X at z = 50)
  for (let dy = 0; dy <= 24; dy += 1) {
    const zMin = Math.max(12, 14 + Math.round(dy * 1.48));
    const zMax = Math.min(88, 86 - Math.round(dy * 1.48));
    if (zMin > zMax) break;
    if (zMin + 2 <= zMax - 2) {
      pBox(g, 16, PLATE + dy, zMin + 2, 19, PLATE + dy, zMax - 2, CORAL_WHITE, MAT_STONE);
      pBox(g, 89, PLATE + dy, zMin + 2, 92, PLATE + dy, zMax - 2, CORAL_WHITE, MAT_STONE);
    }
    for (let x = 13; x <= 93; x += 1) {
      const isRib = x <= 15 || x >= 91 || x % 10 === 0;
      const roofFn = isRib ? DRIFTWOOD : TURQUOISE_TILE;
      const roofMat = isRib ? MAT_WOOD : MAT_STONE;
      pBox(g, x, PLATE + dy, zMin, x, PLATE + dy, zMin + 2, roofFn, roofMat);
      pBox(g, x, PLATE + dy, zMax - 2, x, PLATE + dy, zMax, roofFn, roofMat);
    }
  }
  // Deep-slate roof ridge crest + sculpted coral ridge finials
  pBox(g, 13, 93, 48, 93, 95, 52, DEEP_SLATE, MAT_STONE);
  pBox(g, 13, 96, 49, 16, 100, 51, CORAL_PINK, MAT_STONE);
  pBox(g, 51, 96, 49, 55, 99, 51, BRONZE, MAT_METAL);

  // 9. Towering East (+X) Night-Navigation Beacon Turret (x: 92..126, z: 30..72, center 109, 51)
  const TX0 = 92;
  const TX1 = 126;
  const TZ0 = 30;
  const TZ1 = 72;
  const TCX = 109;
  const TCZ = 51;
  pBox(g, TX0, 4, TZ0, TX1, 4, TZ1, OBSIDIAN, MAT_STONE);
  pBox(g, TX0 + 2, 33, TZ0 + 2, TX1 - 2, 34, TZ1 - 2, DRIFTWOOD, MAT_WOOD);
  for (let y = 5; y <= 77; y += 1) {
    const bandFn = y < 16 ? OBSIDIAN : (y % 12 === 0 ? CORAL_PINK : (y % 12 === 1 ? PEARL : CORAL_WHITE));
    for (let z = TZ0; z <= TZ1; z += 1) {
      for (let x = TX0; x <= TX1; x += 1) {
        const dx = Math.abs(x - TCX);
        const dz = Math.abs(z - TCZ);
        if (dx + dz > 33) continue;
        const isShell = x <= TX0 + 2 || x >= TX1 - 2 || z <= TZ0 + 2 || z >= TZ1 - 2 || dx + dz >= 31;
        if (isShell) {
          const isRib = dx + dz >= 31;
          pSet(g, x, y, z, isRib ? CORAL_PINK : bandFn, MAT_STONE);
        }
      }
    }
  }
  // Open interior archways connecting Main Hall -> Turret on 1F & 2F
  clearBox(g, 88, 5, 43, 96, 26, 59);
  clearBox(g, 88, 35, 43, 96, 58, 59);
  // Turret East (+X) decorative lancet windows on 1F & 2F
  cutWindowX(125, 14, 51, 8, 14);
  cutWindowX(125, 45, 51, 8, 14);

  // Turret Observation Cornice & Beacon Gallery Deck (y: 76..79)
  pBox(g, TX0 - 2, 76, TZ0 - 2, TX1 + 2, 78, TZ1 + 2, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, TX0 - 1, 79, TZ0 - 1, TX1 + 1, 79, TZ1 + 1, PEARL, MAT_STONE);

  // Glazed Open-Arcade Beacon Lantern Chamber (y: 80..101) with 4 corner coral piers
  for (const [px, pz] of [[TX0 + 3, TZ0 + 4], [TX1 - 3, TZ0 + 4], [TX0 + 3, TZ1 - 4], [TX1 - 3, TZ1 - 4]]) {
    pBox(g, px - 2, 80, pz - 2, px + 2, 101, pz + 2, CORAL_PINK, MAT_STONE);
    pBox(g, px - 1, 80, pz - 1, px + 1, 101, pz + 1, BRONZE, MAT_METAL);
  }
  pBox(g, TX0 + 1, 80, TZ0 + 2, TX1 - 1, 82, TZ0 + 4, OBSIDIAN, MAT_STONE);
  pBox(g, TX0 + 1, 80, TZ1 - 4, TX1 - 1, 82, TZ1 - 2, OBSIDIAN, MAT_STONE);
  pBox(g, TX0 + 1, 80, TZ0 + 2, TX0 + 3, 82, TZ1 - 2, OBSIDIAN, MAT_STONE);
  pBox(g, TX1 - 3, 80, TZ0 + 2, TX1 - 1, 82, TZ1 - 2, OBSIDIAN, MAT_STONE);

  // Solid Turret Upper Cornice Plate (y: 100..102) tying all 4 corner piers cleanly into the cupola dome
  pBox(g, TX0, 100, TZ0 + 1, TX1, 102, TZ1 - 1, OBSIDIAN_DARK, MAT_STONE);
  clearBox(g, TX0 + 5, 100, TZ0 + 6, TX1 - 5, 101, TZ1 - 6);

  // Massive Eternal Navigator Beacon Core (6x6x6 emissive_glow + 4x4x4 emissive_rune crown)
  pBox(g, TCX - 4, 80, TCZ - 4, TCX + 4, 84, TCZ + 4, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, TCX - 3, 85, TCZ - 3, TCX + 3, 93, TCZ + 3, EMISSIVE_GLOW_HEX, MAT_GLOW);
  pBox(g, TCX - 2, 94, TCZ - 2, TCX + 2, 97, TCZ + 2, EMISSIVE_RUNE_HEX, MAT_RUNE);

  // Turret Ribbed Turquoise Ceramic Cupola Dome (y: 103..114, solidly anchored on cornice plate y=102)
  for (let dy = 0; dy <= 12; dy += 1) {
    const r = 17.5 * Math.cos((dy / 13) * (Math.PI * 0.48));
    for (let z = TZ0; z <= TZ1; z += 1) {
      for (let x = TX0; x <= TX1; x += 1) {
        const dx = x - TCX;
        const dz = z - TCZ;
        const dist = Math.hypot(dx, dz);
        if (dist <= r && dist >= Math.max(0, r - 3.0)) {
          const isGoldRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          pSet(g, x, 102 + dy, z, isGoldRib ? BRONZE : TURQUOISE_TILE, isGoldRib ? MAT_METAL : MAT_STONE);
        }
      }
    }
  }
  pBox(g, TCX - 2, 113, TCZ - 2, TCX + 2, 114, TCZ + 2, BRONZE, MAT_METAL);

  // 10. Interior Furnishings (1F Altar, Chest, Bench, Braziers; 2F Chart Table & Vigil Brazier)
  // 1F Central Sea-Compass Altar Pedestal (x: 48..58, z: 45..55, y: 5..16)
  pBox(g, 48, 5, 45, 58, 7, 55, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 49, 8, 46, 57, 14, 54, CORAL_WHITE, MAT_STONE);
  pBox(g, 48, 15, 45, 58, 16, 55, PEARL, MAT_STONE);
  // Twin 1F interior altar braziers (2x2x2 emissive_glow)
  pBox(g, 42, 5, 49, 44, 10, 51, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 42, 11, 49, 43, 12, 50, EMISSIVE_GLOW_HEX, MAT_GLOW);
  pBox(g, 62, 5, 49, 64, 10, 51, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 63, 11, 49, 64, 12, 50, EMISSIVE_GLOW_HEX, MAT_GLOW);

  // 1F Pelagic Chart Reliquary Chest (x: 68..78, z: 64..70, y: 5..12)
  pBox(g, 68, 5, 64, 78, 11, 70, DARK_TEAK, MAT_WOOD);
  pBox(g, 68, 12, 64, 78, 12, 70, BRONZE, MAT_METAL);
  pBox(g, 72, 9, 63, 74, 11, 64, BRONZE, MAT_METAL);

  // 1F Carved Obsidian Prayer Bench (x: 24..34, z: 64..68, y: 5..9)
  pBox(g, 25, 5, 64, 26, 8, 68, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 32, 5, 64, 33, 8, 68, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 24, 9, 64, 34, 9, 68, DRIFTWOOD, MAT_WOOD);

  // 2F Star-Chart Table (x: 50..66, z: 48..58, y: 35..43)
  pBox(g, 51, 35, 49, 52, 41, 50, DARK_TEAK, MAT_WOOD);
  pBox(g, 64, 35, 49, 65, 41, 50, DARK_TEAK, MAT_WOOD);
  pBox(g, 51, 35, 56, 52, 41, 57, DARK_TEAK, MAT_WOOD);
  pBox(g, 64, 35, 56, 65, 41, 57, DARK_TEAK, MAT_WOOD);
  pBox(g, 50, 42, 48, 66, 43, 58, DRIFTWOOD, MAT_WOOD);
  pBox(g, 52, 44, 50, 64, 44, 56, PEARL, MAT_STONE);
  // 2F Turret Vigil Brazier (x: 107..111, z: 49..53, y: 35..45)
  pBox(g, 107, 35, 49, 111, 42, 53, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 108, 43, 50, 110, 45, 52, EMISSIVE_GLOW_HEX, MAT_GLOW);

  return g;
}

function makeKineticChild(name, gridObj, worldPos, lodStep) {
  const meshed = gridObj.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.04,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_METAL;
    return { ...b, name: mk, materialKey: mk };
  });
  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name,
    position: { x: worldPos.x, y: worldPos.y, z: worldPos.z },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    children: [],
  };
}

function buildAstrolabeChild(lodStep) {
  const g = new VoxelCraftGrid(13, 12, 13, { voxelSizeMeters: VS });
  pBox(g, 5, 0, 5, 7, 2, 7, BRONZE, MAT_METAL);
  for (let a = 0; a < 24; a += 1) {
    const ang = (a / 24) * Math.PI * 2;
    const rx = Math.round(6 + Math.cos(ang) * 4.5);
    const ry = Math.round(6 + Math.sin(ang) * 4.2);
    pSet(g, rx, ry, 6, BRONZE, MAT_METAL);
    pSet(g, 6, ry, rx, VERDIGRIS, MAT_METAL);
  }
  pBox(g, 5, 5, 5, 7, 7, 7, EMISSIVE_RUNE_HEX, MAT_RUNE);
  return makeKineticChild(
    'altar_starfish_astrolabe',
    g,
    { x: wx(53), y: wy(17), z: wz(50) },
    lodStep
  );
}

function buildBeaconVaneChild(lodStep) {
  const g = new VoxelCraftGrid(15, 11, 5, { voxelSizeMeters: VS });
  pBox(g, 7, 0, 2, 7, 9, 2, BRONZE, MAT_METAL);
  pBox(g, 6, 0, 1, 8, 1, 3, BRONZE, MAT_METAL);
  pBox(g, 1, 6, 2, 13, 6, 2, BRONZE, MAT_METAL);
  pBox(g, 11, 5, 2, 12, 7, 2, CORAL_PINK, MAT_STONE);
  pBox(g, 1, 5, 2, 3, 7, 2, VERDIGRIS, MAT_METAL);
  pBox(g, 6, 9, 1, 8, 10, 3, EMISSIVE_GLOW_HEX, MAT_GLOW);
  return makeKineticChild(
    'beacon_navigator_vane',
    g,
    { x: wx(109), y: wy(115), z: wz(51) },
    lodStep
  );
}

function buildTideBellChild(lodStep) {
  const g = new VoxelCraftGrid(7, 8, 7, { voxelSizeMeters: VS });
  pBox(g, 3, 0, 3, 3, 2, 3, BRONZE, MAT_METAL);
  pBox(g, 1, 1, 1, 5, 2, 5, VERDIGRIS, MAT_METAL);
  pBox(g, 2, 3, 2, 4, 5, 4, VERDIGRIS, MAT_METAL);
  pBox(g, 3, 6, 3, 3, 7, 3, BRONZE, MAT_METAL);
  return makeKineticChild(
    'shrine_bronze_tide_bell',
    g,
    { x: wx(53), y: wy(26), z: wz(86) },
    lodStep
  );
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildRootGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.95,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_STONE;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [
    buildAstrolabeChild(lodStep),
    buildBeaconVaneChild(lodStep),
    buildTideBellChild(lodStep),
  ];

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p5_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    children,
  };

  return {
    id,
    entryId: id,
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    stats: { voxelSizeMeters: VS * lodStep },
    spec,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    glassPanes: GLASS_PANES,
    object3D,
    dispose() {},
  };
}

export default {
  entryId,
  spec,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
};
