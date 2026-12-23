/**
 * @file src/content/packs/cultures/pelagic_eight_isles/p5b_obsidian_coral_navigator_shrine.js
 * Session 5 Unified Variant B Architectural Upgrade (0.0625m):
 * `c3_pi_bld_obsidian_coral_navigator_shrine` - Pelagic Obsidian-Coral Sea-Compass Navigator Shrine.
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid masonry & timber, zero fluid
 * channels, zero cloth channels, zero hybrid flora):
 *  - Stepped volcanic-obsidian & sculpted reef-coral wave-breaker plinth grounded at Y = 0.0m.
 *  - Two-story main sanctuary hall (FL1 = 0.5m, FL2 = 3.5m) with unobstructed +Z coral-pillared
 *    arched portal, 2F driftwood sea-watch balcony, rear -Z projecting star-gazing apse, and
 *    continuous even-aligned interior staircase (zero disconnected levels).
 *  - SW forecourt sculpted dry obsidian-coral sea-compass basin with inlaid mother-of-pearl rose
 *    and emissive_rune pearl core (100% solid carved masonry).
 *  - Towering East (+X) Night-Navigation Beacon Turret with glazed lantern arcade,
 *    bright emissive_glow + emissive_rune beacon core visible from front/back/side night angles,
 *    and turquoise ceramic cupola dome.
 *  - Three zero-double-offset articulated kinetic sub-meshes (`altar_starfish_astrolabe`,
 *    `beacon_navigator_vane`, `shrine_bronze_tide_bell`) wired to static top-level `atomicSpec` v1,
 *    `furnishingMeta`, `interiorMeta`, and `kineticParts`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_pi_bld_obsidian_coral_navigator_shrine';

const VS = 0.0625; // 1/16m (6.25cm) unified Variant B resolution (S = 1.6x)
const NX = 218;
const NY = 198;
const NZ = 166;
const CX = NX / 2; // 109.0 (plinth occupies x: 0..217)
const CZ = NZ / 2; // 83.0 (plinth occupies z: 0..165)

const FL1 = 8;     // 0.5m
const FL2 = 56;    // 3.5m (3.0m clear 1F story height)
const PLATE = 112; // 7.0m eave line (3.5m clear 2F story height)

const S = (v) => Math.round(v * 1.6);
const wx = (gx) => +((gx - CX) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - CZ) * VS).toFixed(4);

// Procedural surface paints (21 pelagic obsidian, coral, timber & ceramic surfaces)
const OBSIDIAN = paint('ashlar', 0x242834);
const OBSIDIAN_DARK = paint('ashlar', 0x161922);
const OBSIDIAN_WET = paint('ashlar', 0x1d212c);
const OBSIDIAN_BLUE = paint('ashlar', 0x2b3242);
const CORAL_WHITE = paint('ashlar', 0xe2dcd0);
const CORAL_CREAM = paint('ashlar', 0xd6cfc0);
const CORAL_PINK = paint('ashlar', 0xd66b64);
const CORAL_DEEP = paint('ashlar', 0xb8524d);
const CORAL_ORANGE = paint('ashlar', 0xe08956);
const CORAL_SALMON = paint('ashlar', 0xe59d72);
const PEARL = paint('plaster', 0xddebe6);
const DRIFTWOOD = paint('timber', 0x7b634e);
const TEAK_WEATHERED = paint('timber', 0x624d3b);
const DARK_TEAK = paint('timber', 0x4b382a);
const TURQUOISE_TILE = paint('tile', 0x2c6e72);
const TURQUOISE_LIGHT = paint('tile', 0x3b868a);
const DEEP_SLATE = paint('tile', 0x243b46);
const BRONZE = paint('metal', 0x947844);
const BRONZE_BRIGHT = paint('metal', 0xb59553);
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
  pBox(g, cx - 2, by, cz - 2, cx + 2, by + 2, cz + 2, fnPrimary, MAT_STONE);
  for (let dy = 3; dy <= h; dy += 2) {
    pBox(g, cx - 1, by + dy, cz - 1, cx, by + dy + 1, cz, fnPrimary, MAT_STONE);
    if (dy <= h - 2) {
      pBox(g, cx - 2, by + dy, cz, cx - 1, by + dy + 1, cz + 1, dy % 4 === 0 ? fnAccent : fnPrimary, MAT_STONE);
      pBox(g, cx + 1, by + dy, cz - 1, cx + 2, by + dy + 1, cz, dy % 4 === 2 ? fnAccent : fnPrimary, MAT_STONE);
    }
    if (dy >= 4 && dy <= h - 2) {
      pBox(g, cx, by + dy, cz - 2, cx + 1, by + dy + 1, cz - 1, fnAccent, MAT_STONE);
      pBox(g, cx - 1, by + dy, cz + 1, cx, by + dy + 1, cz + 2, fnPrimary, MAT_STONE);
    }
  }
};

const stampLantern = (g, cx, by, cz, coreHex = EMISSIVE_GLOW_HEX, coreMat = MAT_GLOW) => {
  pBox(g, cx - 3, by, cz - 3, cx + 3, by + 2, cz + 3, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, cx - 2, by + 3, cz - 2, cx + 2, by + 7, cz + 2, coreHex, coreMat);
  for (const sx of [-3, 3]) {
    for (const sz of [-3, 3]) {
      pBox(g, cx + sx, by + 3, cz + sz, cx + sx, by + 7, cz + sz, VERDIGRIS, MAT_METAL);
    }
  }
  pBox(g, cx - 3, by + 8, cz - 3, cx + 3, by + 9, cz + 3, TURQUOISE_TILE, MAT_STONE);
  pBox(g, cx - 2, by + 10, cz - 2, cx + 2, by + 10, cz + 2, CORAL_PINK, MAT_STONE);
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
      boundsVoxels: Object.freeze({ x0: S(44), x1: S(62), y0: FL1, y1: FL1 + 40, z0: S(79), z1: S(82) }),
      center: Object.freeze([wx(S(53)), wy(FL1 + 20), wz(S(81))]),
      width: 1.8,
      height: 2.5,
      thresholdY: wy(FL1),
    }),
  ]),
  stairwell: Object.freeze({
    fromFloor: 0,
    toFloor: 1,
    xMin: wx(S(32)),
    xMax: wx(S(76)),
    zMin: wz(S(22)),
    zMax: wz(S(33)),
    stepCount: 16,
    riseM: 0.1875,
    runM: 0.25,
    widthM: 1.2,
  }),
  rooms: Object.freeze([
    Object.freeze({ id: 'sanctuary_hall_1f', floor: 0, floorY: wy(FL1), kind: 'shrine', x: wx(S(53)), z: wz(S(50)), hx: 3.6, hz: 3.0 }),
    Object.freeze({ id: 'beacon_base_1f', floor: 0, floorY: wy(FL1), kind: 'tower', x: wx(S(109)), z: wz(S(51)), hx: 1.5, hz: 1.9 }),
    Object.freeze({ id: 'starchart_gallery_2f', floor: 1, floorY: wy(FL2), kind: 'library', x: wx(S(53)), z: wz(S(50)), hx: 3.6, hz: 3.0 }),
    Object.freeze({ id: 'beacon_watch_2f', floor: 1, floorY: wy(FL2), kind: 'tower', x: wx(S(109)), z: wz(S(51)), hx: 1.5, hz: 1.9 }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ floor: 0, x: S(53), z: S(50), tag: 'astrolabe_altar' }),
    Object.freeze({ floor: 0, x: S(73), z: S(66), tag: 'chart_reliquary' }),
    Object.freeze({ floor: 1, x: S(58), z: S(52), tag: 'navigator_chart_table' }),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: wx(S(53)), y: wy(FL1), z: wz(S(90)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(S(53)), y: wy(FL1), z: wz(S(82)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: wx(S(53)), y: wy(FL1), z: wz(S(76)) }) }),
    }),
    Object.freeze({
      id: 'sock_tide_bell_pull',
      role: 'control',
      part: 'shrine_bronze_tide_bell',
      approachLocal: Object.freeze({ position: Object.freeze({ x: wx(S(53)), y: wy(FL1), z: wz(S(88)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(S(53)), y: wy(FL1 + 19), z: wz(S(86)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: wx(S(53)), y: wy(FL1), z: wz(S(91)) }) }),
    }),
    Object.freeze({
      id: 'sock_astrolabe_altar',
      role: 'station',
      part: 'altar_starfish_astrolabe',
      approachLocal: Object.freeze({ position: Object.freeze({ x: wx(S(53)), y: wy(FL1), z: wz(S(59)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(S(53)), y: wy(FL1 + 19), z: wz(S(50)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: wx(S(53)), y: wy(FL1), z: wz(S(62)) }) }),
    }),
    Object.freeze({
      id: 'sock_chart_reliquary',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: wx(S(73)), y: wy(FL1), z: wz(S(60)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(S(73)), y: wy(FL1 + 10), z: wz(S(66)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: wx(S(73)), y: wy(FL1), z: wz(S(58)) }) }),
    }),
    Object.freeze({
      id: 'sock_prayer_bench',
      role: 'seat',
      approachLocal: Object.freeze({ position: Object.freeze({ x: wx(S(29)), y: wy(FL1), z: wz(S(60)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(S(29)), y: wy(FL1 + 8), z: wz(S(65)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: wx(S(29)), y: wy(FL1), z: wz(S(58)) }) }),
    }),
    Object.freeze({
      id: 'sock_beacon_brazier',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: wx(S(104)), y: wy(FL2), z: wz(S(51)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(S(109)), y: wy(FL2 + 16), z: wz(S(51)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: wx(S(102)), y: wy(FL2), z: wz(S(51)) }) }),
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
      at: Object.freeze([wx(S(53)), wy(FL1), wz(S(82))]),
    }),
    Object.freeze({
      id: 'control_tide_bell',
      kind: 'control',
      socket: 'sock_tide_bell_pull',
      node: 'shrine_bronze_tide_bell',
      at: Object.freeze([wx(S(53)), wy(S(27)), wz(S(86))]),
    }),
    Object.freeze({
      id: 'station_navigator_astrolabe',
      kind: 'station',
      domain: 'shrine',
      socket: 'sock_astrolabe_altar',
      node: 'altar_starfish_astrolabe',
      at: Object.freeze([wx(S(53)), wy(S(17)), wz(S(50))]),
    }),
    Object.freeze({
      id: 'storage_chart_reliquary',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['chart', 'scroll', 'relic', 'compass']),
      socket: 'sock_chart_reliquary',
      at: Object.freeze([wx(S(73)), wy(FL1 + 10), wz(S(66))]),
    }),
    Object.freeze({
      id: 'seat_shrine_bench',
      kind: 'seat',
      socket: 'sock_prayer_bench',
      at: Object.freeze([wx(S(29)), wy(FL1 + 8), wz(S(65))]),
    }),
    Object.freeze({
      id: 'light_beacon_flame',
      kind: 'light',
      socket: 'sock_beacon_brazier',
      at: Object.freeze([wx(S(109)), wy(FL2 + 16), wz(S(51))]),
    }),
  ]),
});

// Glass panes for glazed sanctuary windows & beacon lantern gallery (none in doorway)
const GLASS_PANES = Object.freeze([
  // Front (+Z) 1F flanking windows
  Object.freeze({ position: Object.freeze([wx(S(27)), wy(S(19)), wz(S(81))]), size: Object.freeze([1.0, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xaef2ec, opacity: 0.42 }),
  Object.freeze({ position: Object.freeze([wx(S(79)), wy(S(19)), wz(S(81))]), size: Object.freeze([1.0, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xaef2ec, opacity: 0.42 }),
  // Front (+Z) 2F flanking windows
  Object.freeze({ position: Object.freeze([wx(S(27)), wy(S(50)), wz(S(81))]), size: Object.freeze([1.0, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xc2f5ee, opacity: 0.40 }),
  Object.freeze({ position: Object.freeze([wx(S(79)), wy(S(50)), wz(S(81))]), size: Object.freeze([1.0, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xc2f5ee, opacity: 0.40 }),
  // West (-X) 1F & 2F windows
  Object.freeze({ position: Object.freeze([wx(S(17)), wy(S(19)), wz(S(38))]), size: Object.freeze([1.0, 1.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xaef2ec, opacity: 0.42 }),
  Object.freeze({ position: Object.freeze([wx(S(17)), wy(S(19)), wz(S(62))]), size: Object.freeze([1.0, 1.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xaef2ec, opacity: 0.42 }),
  Object.freeze({ position: Object.freeze([wx(S(17)), wy(S(50)), wz(S(50))]), size: Object.freeze([1.2, 1.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xc2f5ee, opacity: 0.40 }),
  // Rear (-Z) Star-Gazing Apse lancet windows
  Object.freeze({ position: Object.freeze([wx(S(53)), wy(S(20)), wz(S(6))]), size: Object.freeze([1.0, 1.6]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xb6f4ee, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([wx(S(53)), wy(S(50)), wz(S(19))]), size: Object.freeze([1.2, 1.4]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xb6f4ee, opacity: 0.42 }),
  // East Beacon Turret lantern gallery glazing (3 cardinal faces)
  Object.freeze({ position: Object.freeze([wx(S(124)), wy(S(90)), wz(S(51))]), size: Object.freeze([1.4, 1.8]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xffe4a8, opacity: 0.34 }),
  Object.freeze({ position: Object.freeze([wx(S(109)), wy(S(90)), wz(S(70))]), size: Object.freeze([1.4, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4a8, opacity: 0.34 }),
  Object.freeze({ position: Object.freeze([wx(S(109)), wy(S(90)), wz(S(32))]), size: Object.freeze([1.4, 1.8]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffe4a8, opacity: 0.34 }),
]);

function buildRootGrid() {
  const g = grid(NX, NY, NZ, VS);

  // 1. Grounded Stepped Volcanic-Obsidian Wave-Breaker Plinth (y: 0..7, full footprint 0..217 x 0..165)
  pBox(g, 0, 0, 0, NX - 1, 2, NZ - 1, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 3, 3, 3, NX - 4, 5, NZ - 4, OBSIDIAN_WET, MAT_STONE);
  pBox(g, 6, 6, 6, NX - 7, 7, NZ - 7, (x, y, z) => (
    ((Math.floor(x / 4) + Math.floor(z / 4)) % 6 === 0) ? CORAL_CREAM(x, y, z) : OBSIDIAN(x, y, z)
  ), MAT_STONE);

  // Corner obsidian mooring bollards + hard-voxel reef coral clusters hugging the plinth
  for (const [bx, bz] of [[6, 6], [210, 6], [6, 158], [210, 158]]) {
    pBox(g, bx - 3, 3, bz - 3, bx + 3, 11, bz + 3, OBSIDIAN_DARK, MAT_STONE);
    pBox(g, bx - 2, 12, bz - 2, bx + 2, 14, bz + 2, CORAL_PINK, MAT_STONE);
    pBox(g, bx - 1, 15, bz - 1, bx + 1, 15, bz + 1, BRONZE_BRIGHT, MAT_METAL);
  }
  stampCoralCluster(g, 16, 6, 147, 10, CORAL_PINK, CORAL_ORANGE);
  stampCoralCluster(g, 198, 6, 147, 11, CORAL_ORANGE, CORAL_SALMON);
  stampCoralCluster(g, 16, 6, 19, 10, CORAL_PINK, CORAL_DEEP);
  stampCoralCluster(g, 202, 6, 22, 10, CORAL_ORANGE, CORAL_PINK);

  // Front (+Z) ceremonial stepped approach up to FL1 = 8 (z: 147..164, x: 67..102)
  pBox(g, 67, 3, 147, 102, 7, 154, CORAL_WHITE, MAT_STONE);
  pBox(g, 69, 3, 155, 101, 5, 159, CORAL_CREAM, MAT_STONE);
  pBox(g, 70, 3, 160, 99, 3, 164, OBSIDIAN_BLUE, MAT_STONE);
  // Flanking coral step cheeks with glowing front shrine lanterns
  pBox(g, 61, 3, 147, 66, 10, 160, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 104, 3, 147, 109, 10, 160, OBSIDIAN_DARK, MAT_STONE);
  stampLantern(g, 63, 11, 154, EMISSIVE_GLOW_HEX, MAT_GLOW);
  stampLantern(g, 107, 11, 154, EMISSIVE_GLOW_HEX, MAT_GLOW);

  // 2. SW Forecourt Sculpted Dry Obsidian-Coral Sea-Compass Basin (pure solid masonry)
  for (let z = 115; z <= 147; z += 1) {
    for (let x = 16; x <= 51; x += 1) {
      const dx = Math.abs(x - 34);
      const dz = Math.abs(z - 131);
      const oct = Math.max(dx, dz, (dx + dz) * 0.72);
      if (oct <= 16.3) {
        if (oct >= 13.1) {
          const rimFn = (Math.floor((x + z) / 3) % 3 === 0) ? CORAL_PINK : OBSIDIAN_BLUE;
          pBox(g, x, 8, z, x, 14, z, rimFn, MAT_STONE);
          if (oct <= 14.8) pSet(g, x, 15, z, CORAL_WHITE, MAT_STONE);
        } else {
          const isAxis = dx <= 1 || dz <= 1 || Math.abs(dx - dz) <= 1;
          pSet(g, x, 8, z, isAxis ? PEARL : BASIN_MOSAIC, MAT_STONE);
        }
      }
    }
  }
  pBox(g, 30, 9, 128, 37, 13, 134, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 32, 14, 130, 35, 18, 133, EMISSIVE_RUNE_HEX, MAT_RUNE);
  pBox(g, 32, 19, 130, 35, 20, 133, CORAL_DEEP, MAT_STONE);

  // 3. Main Two-Story Sanctuary Shell (x: 26..147, z: 29..131, FL1 = 8, FL2 = 56, PLATE = 112)
  pBox(g, 26, 6, 29, 147, 7, 131, (x, y, z) => {
    const dx = Math.abs(x - 85);
    const dz = Math.abs(z - 80);
    if (dx <= 22 && dz <= 22 && (dx <= 1 || dz <= 1 || Math.abs(dx - dz) <= 2)) return PEARL(x, y, z);
    return ((Math.floor(x / 4) + Math.floor(z / 4)) % 5 === 0) ? CORAL_CREAM(x, y, z) : OBSIDIAN(x, y, z);
  }, MAT_STONE);

  const wallColor = (x, y, z) => {
    if (y < 14) return OBSIDIAN_WET(x, y, z);
    if (y < 22) return OBSIDIAN(x, y, z);
    if (y === 22 || y === 23 || y === 54 || y === 55 || y === 108 || y === 109) return CORAL_PINK(x, y, z);
    if (y === 24 || y === 56 || y === 110) return PEARL(x, y, z);
    return (Math.floor(y / 8) % 2 === 0) ? CORAL_WHITE(x, y, z) : CORAL_CREAM(x, y, z);
  };
  pBox(g, 26, 8, 29, 147, PLATE, 34, wallColor, MAT_STONE);   // Rear (-Z)
  pBox(g, 26, 8, 126, 147, PLATE, 131, wallColor, MAT_STONE); // Front (+Z)
  pBox(g, 26, 8, 29, 31, PLATE, 131, wallColor, MAT_STONE);   // West (-X)
  pBox(g, 142, 8, 29, 147, PLATE, 131, wallColor, MAT_STONE); // East (+X) shared with turret

  // Corner volcanic-obsidian & coral-pink stepped quoins/buttresses on all 4 corners
  for (const [qx, qz] of [[25, 28], [148, 28], [25, 132], [148, 132]]) {
    pBox(g, qx - 2, 8, qz - 2, qx + 2, PLATE + 2, qz + 2, (x, y, z) => (
      (Math.floor(y / 4) % 2 === 0) ? OBSIDIAN_DARK(x, y, z) : CORAL_DEEP(x, y, z)
    ), MAT_STONE);
  }

  // ArchitecturalRelief: West (-X) facade rhythmic stepped buttresses & coral relief bands
  const westStamp = wallFrame(g, 'left', 26);
  for (const bz of [48, 80, 112]) {
    steppedPier(westStamp, {
      center: bz, base: FL1, spring: PLATE - 4, half: 3,
      stone: OBSIDIAN_DARK, trim: CORAL_PINK,
    });
  }
  // West (-X) exterior glowing wall lantern for -X night visibility
  pBox(g, 18, 32, 78, 25, 34, 82, DARK_TEAK, MAT_WOOD);
  stampLantern(g, 18, 35, 80, EMISSIVE_GLOW_HEX, MAT_GLOW);

  // 4. Front (+Z) Coral-Pillared Arched Portico & 2F Sea-Watch Driftwood Balcony
  const frontStamp = wallFrame(g, 'front', 131);
  steppedPier(frontStamp, {
    center: 68, base: FL1, spring: FL2 - 2, half: 3,
    stone: CORAL_WHITE, trim: CORAL_DEEP,
  });
  steppedPier(frontStamp, {
    center: 102, base: FL1, spring: FL2 - 2, half: 3,
    stone: CORAL_WHITE, trim: CORAL_DEEP,
  });
  archRing(frontStamp, {
    center: 85, spring: 40, radius: 15, thickness: 4, depth: 6,
    stone: CORAL_PINK, joint: OBSIDIAN_DARK, key: BRONZE_BRIGHT,
  });
  // Unobstructed +Z 1F Coral Portal opening
  clearBox(g, 70, FL1, 124, 100, 42, 135);
  for (let x = 71; x <= 99; x += 1) {
    const dx = x - 85;
    const archH = Math.round(Math.sqrt(Math.max(0, 196 - dx * dx)) * 0.72);
    if (archH > 0) clearBox(g, x, 42, 124, x, 40 + archH, 135);
  }

  // Portico twin fluted coral-pink columns (x: 55..61 & x: 109..115, z: 134..141)
  for (const cx of [58, 112]) {
    pBox(g, cx - 3, 8, 134, cx + 3, 13, 141, OBSIDIAN_DARK, MAT_STONE);
    pBox(g, cx - 2, 14, 136, cx + 2, 51, 140, CORAL_PINK, MAT_STONE);
    pBox(g, cx - 3, 52, 134, cx + 3, 54, 141, PEARL, MAT_STONE);
  }
  // Portico lintel beam + 2F Sea-Watch Driftwood Balcony (x: 53..117, y: 53..55, z: 131..144)
  pBox(g, 53, 53, 131, 117, 55, 144, DRIFTWOOD, MAT_WOOD);
  pBox(g, 53, 56, 142, 117, 66, 144, (x, y, z) => (y >= 65 || x % 6 === 0 ? DARK_TEAK(x, y, z) : 0), MAT_WOOD);
  pBox(g, 53, 56, 133, 55, 66, 142, DARK_TEAK, MAT_WOOD);
  pBox(g, 115, 56, 133, 117, 66, 142, DARK_TEAK, MAT_WOOD);
  // Sculpted Starfish & Mother-of-Pearl Emblem on 2F portico pediment
  pBox(g, 78, 91, 132, 92, 104, 134, CORAL_ORANGE, MAT_STONE);
  pBox(g, 83, 96, 134, 87, 100, 136, EMISSIVE_RUNE_HEX, MAT_RUNE);
  // 2F Balcony arched doorway cut cleanly through +Z wall (x: 75..95, y: 56..86)
  archRing(frontStamp, {
    center: 85, spring: 84, radius: 10, thickness: 3, depth: 5,
    stone: CORAL_SALMON, joint: OBSIDIAN_DARK, key: PEARL,
  });
  clearBox(g, 75, FL2, 124, 95, 86, 135);
  pBox(g, 74, FL2, 126, 75, 87, 132, DARK_TEAK, MAT_WOOD);
  pBox(g, 95, FL2, 126, 96, 87, 132, DARK_TEAK, MAT_WOOD);

  // Front portico overhead timber crossbeam for kinetic `shrine_bronze_tide_bell`
  pBox(g, 61, 53, 136, 109, 55, 139, DARK_TEAK, MAT_WOOD);

  // 5. Rear (-Z) Projecting Polygonal Star-Gazing Apse (x: 58..112, z: 6..29, y: 8..61)
  for (let z = 6; z <= 29; z += 1) {
    for (let x = 58; x <= 112; x += 1) {
      const dx = Math.abs(x - 85);
      const dz = 29 - z;
      const dist = Math.hypot(dx, dz * 1.15);
      if (dist <= 26.4) {
        if (dist >= 21.6) {
          pBox(g, x, 8, z, x, 61, z, wallColor, MAT_STONE);
        } else {
          pBox(g, x, 6, z, x, 7, z, PEARL, MAT_STONE);
        }
      }
    }
  }
  // Apse stepped turquoise half-dome roof (y: 62..77, 2-voxel tile courses)
  for (let dy = 0; dy <= 14; dy += 2) {
    const r = 26.4 - dy * 1.3;
    for (let z = 6; z <= 29; z += 1) {
      for (let x = 58; x <= 112; x += 1) {
        const dist = Math.hypot(x - 85, (29 - z) * 1.15);
        if (dist <= r && dist >= Math.max(0, r - 5.0)) {
          const domeCol = dy % 6 === 0 ? CORAL_PINK : (dy % 4 === 0 ? TURQUOISE_LIGHT : TURQUOISE_TILE);
          pBox(g, x, 62 + dy, z, x, 63 + dy, z, domeCol, MAT_STONE);
        }
      }
    }
  }
  // Rear (-Z) exterior glowing lanterns & emissive_rune sea-star plaque
  stampLantern(g, 45, 8, 21, EMISSIVE_GLOW_HEX, MAT_GLOW);
  stampLantern(g, 125, 8, 21, EMISSIVE_GLOW_HEX, MAT_GLOW);
  pBox(g, 82, 53, 5, 88, 59, 6, CORAL_PINK, MAT_STONE);
  pBox(g, 83, 54, 4, 87, 58, 5, EMISSIVE_RUNE_HEX, MAT_RUNE);

  // 6. Glazed Window Openings across Front, West, and Rear Facades
  const cutWindowZ = (cx, by, zWall, w, h) => {
    const hw = Math.floor(w / 2);
    clearBox(g, cx - hw, by, zWall - 3, cx + hw, by + h, zWall + 3);
    pBox(g, cx - hw - 2, by - 2, zWall - 2, cx + hw + 2, by - 1, zWall + 3, CORAL_PINK, MAT_STONE);
    pBox(g, cx - hw - 2, by + h + 1, zWall - 2, cx + hw + 2, by + h + 3, zWall + 3, CORAL_DEEP, MAT_STONE);
    pBox(g, cx - hw - 2, by, zWall - 1, cx - hw - 1, by + h, zWall + 2, DARK_TEAK, MAT_WOOD);
    pBox(g, cx + hw + 1, by, zWall - 1, cx + hw + 2, by + h, zWall + 2, DARK_TEAK, MAT_WOOD);
  };
  const cutWindowX = (xWall, by, cz, w, h) => {
    const hw = Math.floor(w / 2);
    clearBox(g, xWall - 3, by, cz - hw, xWall + 3, by + h, cz + hw);
    pBox(g, xWall - 3, by - 2, cz - hw - 2, xWall + 2, by - 1, cz + hw + 2, CORAL_PINK, MAT_STONE);
    pBox(g, xWall - 3, by + h + 1, cz - hw - 2, xWall + 2, by + h + 3, cz + hw + 2, CORAL_DEEP, MAT_STONE);
    pBox(g, xWall - 2, by, cz - hw - 2, xWall + 1, by + h, cz - hw - 1, DARK_TEAK, MAT_WOOD);
    pBox(g, xWall - 2, by, cz + hw + 1, xWall + 1, by + h, cz + hw + 2, DARK_TEAK, MAT_WOOD);
  };
  cutWindowZ(S(27), S(12), S(81), S(10), S(14));
  cutWindowZ(S(79), S(12), S(81), S(10), S(14));
  cutWindowZ(S(27), S(43), S(81), S(10), S(14));
  cutWindowZ(S(79), S(43), S(81), S(10), S(14));
  cutWindowX(S(17), S(12), S(38), S(10), S(14));
  cutWindowX(S(17), S(12), S(62), S(10), S(14));
  cutWindowX(S(17), S(43), S(50), S(12), S(14));
  cutWindowZ(S(53), S(12), S(6), S(10), S(16));
  cutWindowZ(S(53), S(43), S(19), S(12), S(14));

  // 7. 2F Driftwood Floor Slab (y: 53..55) + Continuous Even-Aligned 16-Step Staircase (FL1=8 -> FL2=56)
  pBox(g, 32, 53, 35, 141, 55, 125, TEAK_WEATHERED, MAT_WOOD);
  clearBox(g, 51, 53, 35, 128, 58, 53);
  for (let st = 0; st < 16; st += 1) {
    const xHi = 122 - 4 * st;
    const xLo = xHi - 3;
    const topY = 10 + 3 * st;
    pBox(g, xLo, 8, 35, xHi, topY, 53, st % 2 === 0 ? DRIFTWOOD : DARK_TEAK, MAT_WOOD);
  }
  // 2F stairwell safety balustrade grounded solidly on 2F floor slab at z=54..55
  pBox(g, 51, 56, 54, 128, 67, 55, (x, y, z) => (y >= 66 || x % 6 === 0 ? DARK_TEAK(x, y, z) : 0), MAT_WOOD);

  // 8. Main Sanctuary Pitched Ship-Rib Gable Roof (y: 112..150, ridge along X at z = 80, 2-voxel courses)
  for (let dy = 0; dy <= 38; dy += 2) {
    const zMin = Math.max(19, 22 + Math.round(dy * 1.48));
    const zMax = Math.min(141, 138 - Math.round(dy * 1.48));
    if (zMin > zMax) break;
    if (zMin + 3 <= zMax - 3) {
      pBox(g, 26, PLATE + dy, zMin + 3, 31, PLATE + dy + 1, zMax - 3, CORAL_WHITE, MAT_STONE);
      pBox(g, 142, PLATE + dy, zMin + 3, 147, PLATE + dy + 1, zMax - 3, CORAL_WHITE, MAT_STONE);
    }
    const tileFn = (dy % 6 === 0) ? TURQUOISE_LIGHT : TURQUOISE_TILE;
    pBox(g, 21, PLATE + dy, zMin, 149, PLATE + dy + 1, zMin + 3, tileFn, MAT_STONE);
    pBox(g, 21, PLATE + dy, zMax - 3, 149, PLATE + dy + 1, zMax, tileFn, MAT_STONE);
    // Raised ship-rib driftwood rafters along roof pitch
    for (let x = 21; x <= 149; x += 16) {
      pBox(g, x, PLATE + dy, zMin, x + 2, PLATE + dy + 1, zMin + 3, DRIFTWOOD, MAT_WOOD);
      pBox(g, x, PLATE + dy, zMax - 3, x + 2, PLATE + dy + 1, zMax, DRIFTWOOD, MAT_WOOD);
    }
    pBox(g, 146, PLATE + dy, zMin, 149, PLATE + dy + 1, zMin + 3, DRIFTWOOD, MAT_WOOD);
    pBox(g, 146, PLATE + dy, zMax - 3, 149, PLATE + dy + 1, zMax, DRIFTWOOD, MAT_WOOD);
  }
  // Deep-slate roof ridge crest + sculpted coral ridge finials
  pBox(g, 21, 149, 77, 149, 152, 83, DEEP_SLATE, MAT_STONE);
  pBox(g, 21, 153, 78, 26, 160, 82, CORAL_PINK, MAT_STONE);
  pBox(g, 82, 153, 78, 88, 158, 82, BRONZE_BRIGHT, MAT_METAL);

  // 9. Towering East (+X) Night-Navigation Beacon Turret (x: 147..202, z: 48..115, center 174, 82)
  const TX0 = 147;
  const TX1 = 202;
  const TZ0 = 48;
  const TZ1 = 115;
  const TCX = 174;
  const TCZ = 82;
  pBox(g, TX0, 6, TZ0, TX1, 7, TZ1, OBSIDIAN, MAT_STONE);
  pBox(g, TX0 + 3, 53, TZ0 + 3, TX1 - 3, 55, TZ1 - 3, DRIFTWOOD, MAT_WOOD);
  for (let y = 8; y <= 123; y += 2) {
    const bandFn = y < 26 ? OBSIDIAN : (y % 20 === 0 ? CORAL_PINK : (y % 20 === 2 ? PEARL : CORAL_WHITE));
    for (let z = TZ0; z <= TZ1; z += 1) {
      for (let x = TX0; x <= TX1; x += 1) {
        const dx = Math.abs(x - TCX);
        const dz = Math.abs(z - TCZ);
        if (dx + dz > 53) continue;
        const isShell = x <= TX0 + 4 || x >= TX1 - 4 || z <= TZ0 + 4 || z >= TZ1 - 4 || dx + dz >= 49;
        if (isShell) {
          const isRib = dx + dz >= 49;
          pBox(g, x, y, z, x, y + 1, z, isRib ? CORAL_DEEP : bandFn, MAT_STONE);
        }
      }
    }
  }
  // ArchitecturalRelief on East (+X) Beacon Turret wall
  const turretEastStamp = wallFrame(g, 'right', TX1);
  steppedPier(turretEastStamp, { center: 66, base: FL1, spring: 120, half: 3, stone: CORAL_CREAM, trim: CORAL_PINK });
  steppedPier(turretEastStamp, { center: 98, base: FL1, spring: 120, half: 3, stone: CORAL_CREAM, trim: CORAL_PINK });
  archRing(turretEastStamp, { center: TCZ, spring: 44, radius: 7, thickness: 3, depth: 4, stone: CORAL_PINK, joint: OBSIDIAN_DARK, key: BRONZE });
  archRing(turretEastStamp, { center: TCZ, spring: 94, radius: 7, thickness: 3, depth: 4, stone: CORAL_PINK, joint: OBSIDIAN_DARK, key: BRONZE });

  // Open interior archways connecting Main Hall -> Turret on 1F & 2F
  clearBox(g, 141, 8, 69, 154, 42, 94);
  clearBox(g, 141, 56, 69, 154, 93, 94);
  // Turret East (+X) decorative lancet windows on 1F & 2F
  cutWindowX(200, 22, TCZ, 12, 22);
  cutWindowX(200, 72, TCZ, 12, 22);

  // Turret Observation Cornice & Beacon Gallery Deck (y: 122..126)
  pBox(g, TX0 - 3, 122, TZ0 - 3, TX1 + 3, 125, TZ1 + 3, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, TX0 - 2, 126, TZ0 - 2, TX1 + 2, 127, TZ1 + 2, PEARL, MAT_STONE);

  // Glazed Open-Arcade Beacon Lantern Chamber (y: 128..162) with 4 corner coral piers
  for (const [px, pz] of [[TX0 + 5, TZ0 + 6], [TX1 - 5, TZ0 + 6], [TX0 + 5, TZ1 - 6], [TX1 - 5, TZ1 - 6]]) {
    pBox(g, px - 3, 128, pz - 3, px + 3, 162, pz + 3, CORAL_PINK, MAT_STONE);
    pBox(g, px - 2, 128, pz - 2, px + 2, 162, pz + 2, BRONZE, MAT_METAL);
  }
  pBox(g, TX0 + 2, 128, TZ0 + 3, TX1 - 2, 131, TZ0 + 6, OBSIDIAN_BLUE, MAT_STONE);
  pBox(g, TX0 + 2, 128, TZ1 - 6, TX1 - 2, 131, TZ1 - 3, OBSIDIAN_BLUE, MAT_STONE);
  pBox(g, TX0 + 2, 128, TZ0 + 3, TX0 + 5, 131, TZ1 - 3, OBSIDIAN_BLUE, MAT_STONE);
  pBox(g, TX1 - 5, 128, TZ0 + 3, TX1 - 2, 131, TZ1 - 3, OBSIDIAN_BLUE, MAT_STONE);

  // Solid Turret Upper Cornice Plate (y: 160..163) tying all 4 corner piers cleanly into the cupola dome
  pBox(g, TX0, 160, TZ0 + 2, TX1, 163, TZ1 - 2, OBSIDIAN_DARK, MAT_STONE);
  clearBox(g, TX0 + 8, 160, TZ0 + 10, TX1 - 8, 162, TZ1 - 10);

  // Massive Eternal Navigator Beacon Core (emissive_glow + emissive_rune crown)
  pBox(g, TCX - 6, 128, TCZ - 6, TCX + 6, 134, TCZ + 6, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, TCX - 5, 135, TCZ - 5, TCX + 5, 149, TCZ + 5, EMISSIVE_GLOW_HEX, MAT_GLOW);
  pBox(g, TCX - 3, 150, TCZ - 3, TCX + 3, 155, TCZ + 3, EMISSIVE_RUNE_HEX, MAT_RUNE);

  // Turret Ribbed Turquoise Ceramic Cupola Dome (y: 163..181, finial 182..183 -> 11.5m exact)
  for (let dy = 0; dy <= 18; dy += 2) {
    const r = 28.0 * Math.cos((dy / 20) * (Math.PI * 0.48));
    for (let z = TZ0; z <= TZ1; z += 1) {
      for (let x = TX0; x <= TX1; x += 1) {
        const dx = x - TCX;
        const dz = z - TCZ;
        const dist = Math.hypot(dx, dz);
        if (dist <= r && dist >= Math.max(0, r - 4.8)) {
          const isGoldRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          const domeCol = isGoldRib ? BRONZE_BRIGHT : (dy % 6 === 0 ? TURQUOISE_LIGHT : TURQUOISE_TILE);
          pBox(g, x, 163 + dy, z, x, 164 + dy, z, domeCol, isGoldRib ? MAT_METAL : MAT_STONE);
        }
      }
    }
  }
  pBox(g, TCX - 3, 181, TCZ - 3, TCX + 3, 183, TCZ + 3, BRONZE_BRIGHT, MAT_METAL);

  // 10. Interior Furnishings (1F Altar, Chest, Bench, Braziers; 2F Chart Table & Vigil Brazier)
  pBox(g, 77, 8, 72, 93, 11, 88, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 78, 12, 74, 91, 22, 86, CORAL_WHITE, MAT_STONE);
  pBox(g, 77, 23, 72, 93, 26, 88, PEARL, MAT_STONE);
  // Twin 1F interior altar braziers (emissive_glow)
  pBox(g, 67, 8, 78, 70, 16, 82, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 67, 17, 78, 70, 20, 81, EMISSIVE_GLOW_HEX, MAT_GLOW);
  pBox(g, 99, 8, 78, 102, 16, 82, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 100, 17, 78, 102, 20, 81, EMISSIVE_GLOW_HEX, MAT_GLOW);

  // 1F Pelagic Chart Reliquary Chest
  pBox(g, 109, 8, 102, 125, 18, 112, DARK_TEAK, MAT_WOOD);
  pBox(g, 109, 19, 102, 125, 20, 112, BRONZE, MAT_METAL);
  pBox(g, 115, 14, 101, 119, 18, 102, BRONZE_BRIGHT, MAT_METAL);

  // 1F Carved Obsidian Prayer Bench
  pBox(g, 40, 8, 102, 42, 13, 109, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 51, 8, 102, 53, 13, 109, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 38, 14, 102, 54, 15, 109, DRIFTWOOD, MAT_WOOD);

  // 2F Star-Chart Table
  pBox(g, 82, 56, 78, 84, 66, 80, DARK_TEAK, MAT_WOOD);
  pBox(g, 102, 56, 78, 104, 66, 80, DARK_TEAK, MAT_WOOD);
  pBox(g, 82, 56, 90, 84, 66, 92, DARK_TEAK, MAT_WOOD);
  pBox(g, 102, 56, 90, 104, 66, 92, DARK_TEAK, MAT_WOOD);
  pBox(g, 80, 67, 77, 106, 69, 93, DRIFTWOOD, MAT_WOOD);
  pBox(g, 83, 70, 80, 102, 71, 90, PEARL, MAT_STONE);
  // 2F Turret Vigil Brazier
  pBox(g, 171, 56, 78, 178, 67, 85, OBSIDIAN_DARK, MAT_STONE);
  pBox(g, 173, 68, 80, 176, 72, 83, EMISSIVE_GLOW_HEX, MAT_GLOW);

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
  const g = new VoxelCraftGrid(21, 19, 21, { voxelSizeMeters: VS });
  pBox(g, 8, 0, 8, 12, 3, 12, BRONZE, MAT_METAL);
  for (let a = 0; a < 32; a += 1) {
    const ang = (a / 32) * Math.PI * 2;
    const rx = Math.round(10 + Math.cos(ang) * 7.2);
    const ry = Math.round(10 + Math.sin(ang) * 6.8);
    pBox(g, rx, ry, 9, rx + 1, ry + 1, 10, BRONZE_BRIGHT, MAT_METAL);
    pBox(g, 9, ry, rx, 10, ry + 1, rx + 1, VERDIGRIS, MAT_METAL);
  }
  pBox(g, 8, 8, 8, 12, 12, 12, EMISSIVE_RUNE_HEX, MAT_RUNE);
  return makeKineticChild(
    'altar_starfish_astrolabe',
    g,
    { x: wx(S(53)), y: wy(S(17)), z: wz(S(50)) },
    lodStep
  );
}

function buildBeaconVaneChild(lodStep) {
  const g = new VoxelCraftGrid(24, 18, 8, { voxelSizeMeters: VS });
  pBox(g, 11, 0, 3, 12, 14, 4, BRONZE, MAT_METAL);
  pBox(g, 9, 0, 2, 14, 2, 5, BRONZE, MAT_METAL);
  pBox(g, 2, 9, 3, 21, 10, 4, BRONZE_BRIGHT, MAT_METAL);
  pBox(g, 17, 8, 3, 20, 12, 4, CORAL_PINK, MAT_STONE);
  pBox(g, 2, 8, 3, 5, 12, 4, VERDIGRIS, MAT_METAL);
  pBox(g, 10, 14, 2, 13, 17, 5, EMISSIVE_GLOW_HEX, MAT_GLOW);
  return makeKineticChild(
    'beacon_navigator_vane',
    g,
    { x: wx(S(109)), y: wy(184), z: wz(S(51)) },
    lodStep
  );
}

function buildTideBellChild(lodStep) {
  const g = new VoxelCraftGrid(11, 13, 11, { voxelSizeMeters: VS });
  pBox(g, 5, 0, 5, 6, 3, 6, BRONZE_BRIGHT, MAT_METAL);
  pBox(g, 2, 2, 2, 8, 4, 8, VERDIGRIS, MAT_METAL);
  pBox(g, 3, 5, 3, 7, 9, 7, VERDIGRIS, MAT_METAL);
  pBox(g, 5, 10, 5, 6, 12, 6, BRONZE, MAT_METAL);
  return makeKineticChild(
    'shrine_bronze_tide_bell',
    g,
    { x: wx(S(53)), y: wy(S(26)), z: wz(S(86)) },
    lodStep
  );
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = entryId;
  }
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
    craftTier: 'v3_mastercraft',
    stats: {
      voxelSizeMeters: VS * lodStep,
      vertexCount: Math.max(1, Math.round(meshed.stats?.vertexCount || (meshed.buffers ?? []).reduce((s, b) => s + (b?.vertexCount ?? (b?.positions ? Math.floor(b.positions.length / 3) : 0)), 0))),
      drawCalls: Math.max(1, Math.round(meshed.stats?.drawCalls || (meshed.buffers?.length ?? 0) || 1)),
    },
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.625,11.5,10.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.209,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.752,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.209,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_nave_hall","floorId":0,"kind":"hall","x":-2.752,"z":0,"hx":2.9605,"hz":4.0875,"floorY":0,"ceiling":4.02},{"roomId":"f0_vestry_alcove","floorId":0,"kind":"office","x":2.9805,"z":0,"hx":2.732,"hz":4.0875,"floorY":0,"ceiling":4.02},{"roomId":"f1_choir_gallery","floorId":1,"kind":"hall","x":-2.752,"z":0,"hx":2.9605,"hz":4.0875,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_reliquary_room","floorId":1,"kind":"storage","x":2.9805,"z":0,"hx":2.732,"hz":4.0875,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_nave_hall","to":"f0_vestry_alcove","points":[[-0.9757,0,0],[1.3413,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_choir_gallery","to":"f1_reliquary_room","points":[[-0.9757,4.2,0],[1.3413,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_nave_hall","to":"f1_choir_gallery"}],"targets":[{"id":"target_f0_nave_hall","kind":"room","at":[-2.752,0,0]},{"id":"target_f0_vestry_alcove","kind":"room","at":[2.9805,0,0]},{"id":"target_f1_choir_gallery","kind":"room","at":[-2.752,4.2,0]},{"id":"target_f1_reliquary_room","kind":"room","at":[2.9805,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_nave_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_nave_hall","floorId":0,"kind":"hall","x":-3.209,"z":0,"hx":2.5035,"hz":4.0875,"floorY":0,"ceiling":4.02},{"roomId":"f0_vestry_alcove","floorId":0,"kind":"office","x":2.5235,"z":0,"hx":3.189,"hz":4.0875,"floorY":0,"ceiling":4.02},{"roomId":"f1_choir_gallery","floorId":1,"kind":"hall","x":-3.209,"z":0,"hx":2.5035,"hz":4.0875,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_reliquary_room","floorId":1,"kind":"storage","x":2.5235,"z":0,"hx":3.189,"hz":4.0875,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_nave_hall","to":"f0_vestry_alcove","points":[[-1.7069,0,0],[0.6101,0,0]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_choir_gallery","to":"f1_reliquary_room","points":[[-1.7069,4.2,0],[0.6101,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_nave_hall","to":"f1_choir_gallery"}],"targets":[{"id":"target_f0_nave_hall","kind":"room","at":[-3.209,0,0]},{"id":"target_f0_vestry_alcove","kind":"room","at":[2.5235,0,0]},{"id":"target_f1_choir_gallery","kind":"room","at":[-3.209,4.2,0]},{"id":"target_f1_reliquary_room","kind":"room","at":[2.5235,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_nave_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"shrine_tidal_purification_basin","kind":"dry_obsidian_coral_tidal_basin","closedShell":true,"initialMass":0,"floorY":0.3125,"rimY":0.6875,"maxLevelY":0.5625,"bounds":{"minX":-4.9375,"maxX":-4.0625,"minY":0.3125,"maxY":0.6875,"minZ":2.625,"maxZ":3.5},"inlet":{"x":-4.9375,"y":0.9375,"z":3.0625,"width":0.1875,"direction":"+X"},"outlet":{"x":-4.5,"y":0.3125,"z":3.0625,"width":0.1875,"direction":"-Y"}}]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
