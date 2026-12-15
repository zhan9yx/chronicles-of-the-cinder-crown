/**
 * @file src/dev/lightingPreviewApp.js
 * Standalone 60 FPS Real-Time Lighting & WarmLightPool Live Showcase (`lighting-preview.html`).
 *
 * Mounts a curated ~26x26m Freeport harbor square powered by Astra's real rendering engine:
 * - SceneRenderer3D (ACESFilmic tone mapping, texel-snapped DirectionalLight sun shadows,
 *   HemisphereLight + cool rim + backlight sky fill, procedural PMREM sky-horizon-ground IBL,
 *   RenderBudget STANDARD/HIGH tiers with lazy EffectComposer + UnrealBloomPass).
 * - WarmLightPool 4-slot dynamic warm lantern light spill (`uLocalFires[4]`).
 * - VoxelMesherAndShaders (`MicroVoxelVolume`, `buildGreedyVoxelGeometry`,
 *   `createVoxelPBRMaterial`, `createVoxelEmissiveMaterial`, dynamic rain wetness puddles).
 * - HeightFogAtmosphereController (Route C analytic height fog, sun shafts, GPU rain field).
 * - WaterFlowAndCascadeUpgrade (`createFlowWaterMaterial` registered with SceneRenderer3D).
 * - VoxelCraftKernel (`VoxelCraftGrid` v2_sculpted 26-neighbor Baked AO stone fountain,
 *   layered harbor tree, and exact 1.75m hero traveler silhouette).
 * - Track C lazy PackLoader loading real Freeport landmarks (`c9_fpt_bronze_tide_clock_arch`
 *   and `c9_fpt_octagonal_auction_hall`).
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SceneRenderer3D } from '../engine/SceneRenderer3D.js';
import { WarmLightPool, bakeLampAnchors } from '../engine/WarmLightPool.js';
import {
  MicroVoxelVolume,
  buildGreedyVoxelGeometry,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../engine/VoxelMesherAndShaders.js';
import { HeightFogAtmosphereController } from '../engine/hybrid/HeightFogAndAtmosphereUpgrade.js';
import { createFlowWaterMaterial } from '../engine/hybrid/WaterFlowAndCascadeUpgrade.js';
import { VoxelCraftGrid, lerpColorHex } from '../core/VoxelCraftKernel.js';
import { packSource } from '../core/asset_runtime/PackSources.js';
import { PackLoader } from '../content/packs/PackLoader.js';

export const LIGHTING_PRESET_ORDER = Object.freeze(['noon', 'dusk', 'night', 'rain']);

export const LIGHTING_PRESETS = Object.freeze({
  noon: Object.freeze({
    id: 'noon',
    labelZh: '正午',
    captionZh: '正午晴空与硬朗日光投影',
    phaseHint: 'noon',
    sunDirection: Object.freeze([0.42, 0.82, 0.39]),
    sunColor: 0xfff1d6,
    sunIntensity: 2.58,
    ambientColor: 0x78a2ce,
    ambientIntensity: 0.255,
    hemiSky: 0x8ec0f0,
    hemiGround: 0x453729,
    hemiIntensity: 0.29,
    rimColor: 0x86baf0,
    rimIntensity: 0.16,
    rimPos: Object.freeze([-15, 44, -14]),
    bgColor: 0x6f9ec9,
    fogColor: 0x76a4ce,
    fogDensity: 0.00058,
    exposure: 1.0,
    wetness: 0.0,
    warmLightStrength: 0.0,
    emissivePeakHdr: 0.78,
    cloudCover: 0.14,
    weatherMode: 'none',
    weatherIntensity: 0.0,
    regionFogPreset: 'morningstar_valley',
    waterSkyReflect: 0x8cc0e8,
    skyDome: Object.freeze({
      zenith: 0x1f5ca2,
      mid: 0x5792c8,
      horizonCool: 0x8dbce0,
      horizonWarm: 0xdccaa8,
      ground: 0x4b3f35,
    }),
    envPalette: Object.freeze({
      skyColor: 0x64a4e2,
      horizonCoolColor: 0x9ec8ea,
      horizonWarmColor: 0xe2ccaa,
      groundColor: 0x8d7258,
      groundNadirColor: 0x5e4938,
    }),
  }),
  dusk: Object.freeze({
    id: 'dusk',
    labelZh: '黄昏',
    captionZh: '黄昏斜照与暖光源池展台',
    phaseHint: 'dusk',
    sunDirection: Object.freeze([-0.82, 0.25, 0.51]),
    sunColor: 0xff9b52,
    sunIntensity: 2.28,
    ambientColor: 0x354666,
    ambientIntensity: 0.112,
    hemiSky: 0x6a86ba,
    hemiGround: 0x261d19,
    hemiIntensity: 0.23,
    rimColor: 0x6da6ca,
    rimIntensity: 0.15,
    rimPos: Object.freeze([16, 40, -14]),
    bgColor: 0x2c364c,
    fogColor: 0x3a3e54,
    fogDensity: 0.00072,
    exposure: 1.0,
    wetness: 0.0,
    warmLightStrength: 0.94,
    emissivePeakHdr: 1.24,
    cloudCover: 0.28,
    weatherMode: 'none',
    weatherIntensity: 0.0,
    regionFogPreset: 'copperanvil_forge',
    waterSkyReflect: 0xc27c5c,
    skyDome: Object.freeze({
      zenith: 0x0d2130,
      mid: 0x304157,
      horizonCool: 0x585c74,
      horizonWarm: 0xd47d4a,
      ground: 0x1a1e24,
    }),
    envPalette: Object.freeze({
      skyColor: 0x2f4e74,
      horizonCoolColor: 0x607394,
      horizonWarmColor: 0xe69258,
      groundColor: 0x574032,
      groundNadirColor: 0x2a201b,
    }),
  }),
  night: Object.freeze({
    id: 'night',
    labelZh: '夜晚',
    captionZh: '冷月静夜与四槽暖灯池光晕',
    phaseHint: 'night',
    sunDirection: Object.freeze([-0.48, 0.72, -0.50]),
    sunColor: 0x9ac6ff,
    sunIntensity: 0.86,
    ambientColor: 0x16263d,
    ambientIntensity: 0.072,
    hemiSky: 0x2d527c,
    hemiGround: 0x0d141c,
    hemiIntensity: 0.16,
    rimColor: 0x5692cc,
    rimIntensity: 0.115,
    rimPos: Object.freeze([14, 44, 15]),
    bgColor: 0x0b1b2b,
    fogColor: 0x102336,
    fogDensity: 0.00074,
    exposure: 1.02,
    wetness: 0.08,
    warmLightStrength: 1.0,
    emissivePeakHdr: 1.38,
    cloudCover: 0.65,
    weatherMode: 'none',
    weatherIntensity: 0.0,
    regionFogPreset: 'subterranean_mist',
    waterSkyReflect: 0x355c84,
    skyDome: Object.freeze({
      zenith: 0x05111a,
      mid: 0x0c2132,
      horizonCool: 0x163146,
      horizonWarm: 0x20394d,
      ground: 0x09131c,
    }),
    envPalette: Object.freeze({
      skyColor: 0x183454,
      horizonCoolColor: 0x26486a,
      horizonWarmColor: 0x3b4d62,
      groundColor: 0x1c222a,
      groundNadirColor: 0x0d1218,
    }),
  }),
  rain: Object.freeze({
    id: 'rain',
    labelZh: '雨后',
    captionZh: '雨后放晴湿地镜面与灯影倒映',
    phaseHint: 'dusk',
    sunDirection: Object.freeze([0.70, 0.44, 0.56]),
    sunColor: 0xf8d4a6,
    sunIntensity: 1.88,
    ambientColor: 0x4f6e7e,
    ambientIntensity: 0.195,
    hemiSky: 0x76a2b6,
    hemiGround: 0x222f35,
    hemiIntensity: 0.295,
    rimColor: 0x86c2da,
    rimIntensity: 0.24,
    rimPos: Object.freeze([-16, 42, -14]),
    bgColor: 0x3c5968,
    fogColor: 0x4c6b7a,
    fogDensity: 0.00084,
    exposure: 1.01,
    wetness: 0.9,
    warmLightStrength: 0.78,
    emissivePeakHdr: 1.2,
    cloudCover: 0.42,
    weatherMode: 'rain',
    weatherIntensity: 0.34,
    regionFogPreset: 'emeraldbough_glade',
    waterSkyReflect: 0x72a2b6,
    skyDome: Object.freeze({
      zenith: 0x1b3440,
      mid: 0x426473,
      horizonCool: 0x73929f,
      horizonWarm: 0xc2ab92,
      ground: 0x1e2c32,
    }),
    envPalette: Object.freeze({
      skyColor: 0x4f7c92,
      horizonCoolColor: 0x7ea4b2,
      horizonWarmColor: 0xd0bca0,
      groundColor: 0x3a484c,
      groundNadirColor: 0x1e2a2e,
    }),
  }),
});

export const DEFAULT_CAMERA_VIEW = Object.freeze({
  position: Object.freeze([17.6, 11.4, 19.4]),
  target: Object.freeze([0.4, 2.35, 0.2]),
});

export const FREEPORT_SHOWCASE_PACK_ID = 'pack_c9_grand_freeport_landmarks';

export const LANDMARK_PLACEMENTS = Object.freeze([
  Object.freeze({
    entryId: 'c9_fpt_bronze_tide_clock_arch',
    position: Object.freeze([3.6, 0.5, -7.6]),
    rotationY: 0,
    scale: 1.0,
  }),
  Object.freeze({
    entryId: 'c9_fpt_octagonal_auction_hall',
    position: Object.freeze([-11.0, 0.5, 2.4]),
    rotationY: Math.PI * 0.42,
    scale: 0.88,
  }),
]);

export const STREET_LANTERN_PLACEMENTS = Object.freeze([
  Object.freeze({ id: 'lantern_hero_sw', position: Object.freeze([-2.05, 0.0, 4.75]), rotationY: -0.35 }),
  Object.freeze({ id: 'lantern_clock_steps', position: Object.freeze([3.4, 0.5, -1.75]), rotationY: Math.PI }),
  Object.freeze({ id: 'lantern_auction_west', position: Object.freeze([-3.45, 0.5, -0.35]), rotationY: Math.PI * 0.45 }),
  Object.freeze({ id: 'lantern_quay_basin', position: Object.freeze([4.65, 0.0, 4.95]), rotationY: -Math.PI * 0.72 }),
]);

function srgbChannelToLinear(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function hash2i(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function parseBoolFlag(raw, fallback) {
  if (raw === null || raw === undefined || raw === '') return fallback;
  const s = String(raw).trim().toLowerCase();
  if (s === '0' || s === 'false' || s === 'off' || s === 'no') return false;
  if (s === '1' || s === 'true' || s === 'on' || s === 'yes') return true;
  return fallback;
}

/**
 * Parses URL query parameters for deterministic showcase presets & automated capture.
 * Supported: `?preset=noon|dusk|night|rain&chrome=0&warm=0|1&shadows=0|1&quality=standard|high&orbit=0|1`
 */
export function parsePreviewUrlParams(search = '') {
  const params = new URLSearchParams(typeof search === 'string' ? search : '');
  const rawPreset = String(params.get('preset') || 'dusk').trim().toLowerCase();
  const presetAliases = {
    noon: 'noon',
    day: 'noon',
    midday: 'noon',
    dusk: 'dusk',
    sunset: 'dusk',
    golden: 'dusk',
    night: 'night',
    midnight: 'night',
    rain: 'rain',
    postrain: 'rain',
    'post-rain': 'rain',
    wet: 'rain',
  };
  const preset = presetAliases[rawPreset] || 'dusk';
  const chrome = parseBoolFlag(params.get('chrome'), true);
  const warmLights = parseBoolFlag(params.get('warm'), true);
  const shadows = parseBoolFlag(params.get('shadows'), true);
  const rawQuality = String(params.get('quality') || 'standard').trim().toLowerCase();
  const qualityTier = rawQuality === 'high' ? 'high' : 'standard';
  const autoOrbit = parseBoolFlag(params.get('orbit'), false);

  return Object.freeze({
    preset,
    chrome,
    warmLights,
    shadows,
    qualityTier,
    autoOrbit,
  });
}

/**
 * Builds the ~26x26m Freeport harbor cobblestone square, stepped north/west architectural
 * terraces, recessed harbor water basin, stone stairs, and bronze mooring bollards using
 * Astra's real MicroVoxelVolume (0.25m resolution).
 */
export function buildPlazaMicroVoxelVolume() {
  const voxelSize = 0.25;
  // X spans [-19.5, +13.5] (33m), Y spans [-2.5, +1.0] (3.5m), Z spans [-13.5, +13.5] (27m)
  const sx = 132;
  const sy = 14;
  const sz = 108;
  const originOffset = { x: -19.5, y: -2.5, z: -13.5 };
  const vol = new MicroVoxelVolume(sx, sy, sz);

  const toVx = (wx) => Math.floor((wx - originOffset.x) / voxelSize);
  const toVz = (wz) => Math.floor((wz - originOffset.z) / voxelSize);

  // 1. Solid dressed harbor seawall foundation (vy = 0..8 -> y = -2.50m .. -0.25m)
  vol.box(0, 0, 0, sx - 1, 8, sz - 1, (vx, vy, vz) => {
    const isEdge = vx <= 1 || vx >= sx - 2 || vz <= 1 || vz >= sz - 2;
    const h = hash2i(vx + vy * 3, vz, 11);
    if (isEdge) {
      if (vy <= 3) return h > 0.5 ? 0x3b484d : 0x455358;
      return vy % 2 === 0 ? (h > 0.45 ? 0x6f6c66 : 0x625f5a) : 0x7c766c;
    }
    return 0x5c5852;
  }, MAT_MATTE);

  // 2. Main cobblestone plaza top course (vy = 9 -> top face at exact y = 0.00m)
  const fountainCx = 0.2;
  const fountainCz = 1.4;
  vol.box(0, 9, 0, sx - 1, 9, sz - 1, (vx, _vy, vz) => {
    const wx = originOffset.x + (vx + 0.5) * voxelSize;
    const wz = originOffset.z + (vz + 0.5) * voxelSize;

    // Outer seawall coping rim
    if (vx <= 1 || vx >= sx - 2 || vz <= 1 || vz >= sz - 2) {
      return (vx + vz) % 4 === 0 ? 0x8d8476 : 0x9b9182;
    }

    // Concentric dressed limestone rings framing the central stone fountain
    const distF = Math.hypot(wx - fountainCx, wz - fountainCz);
    if (Math.abs(distF - 3.0) < 0.28 || Math.abs(distF - 5.4) < 0.26) {
      return 0xc7bba4;
    }

    // Cross promenade runner stone inlays leading from Clock Arch & Auction Hall
    const onNorthAxis = Math.abs(wx - 3.6) < 0.36 && wz < 3.5;
    const onWestAxis = Math.abs(wz - 2.0) < 0.36 && wx < 3.5;
    if (onNorthAxis || onWestAxis) {
      return (vx + vz) % 2 === 0 ? 0xb8aa93 : 0xa99b84;
    }

    // Herringbone cobblestone ashlar pattern (alternating warm sandstone & slate grey)
    const blockX = Math.floor(vx / 2);
    const blockZ = Math.floor(vz / 2);
    const stagger = (blockZ & 1) ? Math.floor((vx + 1) / 2) : blockX;
    const h = hash2i(stagger, blockZ, 41);
    const fine = hash2i(vx, vz, 97);
    if ((vx % 2 === 0 && vz % 2 === 0) && fine < 0.16) {
      return 0x6f7368; // subtle mortar & coastal moss joint
    }
    if (h < 0.28) return 0x8f8a82;
    if (h < 0.58) return 0xa49b8d;
    if (h < 0.82) return 0xb2a58e;
    return 0x968c7c;
  }, MAT_MATTE);

  // 3. Raised North Architectural Terrace (y = +0.50m, vy = 10..11) for Bronze Tide Clock Arch
  const northZEnd = toVz(-2.0);
  vol.box(0, 10, 0, sx - 3, 11, northZEnd, (vx, vy, vz) => {
    const isRim = vz >= northZEnd - 1 || vx >= sx - 4;
    if (isRim) return vy === 11 ? 0xcabca4 : 0xa19480;
    const h = hash2i(Math.floor(vx / 2), Math.floor(vz / 2), 63);
    return h < 0.45 ? 0xb5a892 : 0xa39782;
  }, MAT_MATTE);

  // Grand recessed stone steps leading up to the Clock Arch (x: [0.5, 6.75])
  const stairX0 = toVx(0.5);
  const stairX1 = toVx(6.75);
  vol.box(stairX0, 10, northZEnd + 1, stairX1, 10, northZEnd + 4, 0xc0b29b, MAT_MATTE);
  vol.box(stairX0 + 1, 11, northZEnd + 1, stairX1 - 1, 11, northZEnd + 2, 0xcabca4, MAT_MATTE);

  // 4. Raised West Architectural Terrace (y = +0.50m, vy = 10..11) for Octagonal Auction Hall
  const westXEnd = toVx(-3.5);
  const westZEnd = toVz(10.25);
  vol.box(0, 10, 0, westXEnd, 11, westZEnd, (vx, vy, vz) => {
    const isRim = vx >= westXEnd - 1 || vz >= westZEnd - 1;
    if (isRim) return vy === 11 ? 0xc9bba3 : 0x9f927e;
    const h = hash2i(Math.floor(vx / 2), Math.floor(vz / 2), 77);
    return h < 0.5 ? 0xb0a38e : 0x9e927f;
  }, MAT_MATTE);

  // East-facing steps off the West Terrace (z: [0.5, 4.75])
  const wStepZ0 = toVz(0.5);
  const wStepZ1 = toVz(4.75);
  vol.box(westXEnd + 1, 10, wStepZ0, westXEnd + 4, 10, wStepZ1, 0xbeb098, MAT_MATTE);
  vol.box(westXEnd + 1, 11, wStepZ0 + 1, westXEnd + 2, 11, wStepZ1 - 1, 0xcabca4, MAT_MATTE);

  // 5. Recessed Harbor Water Basin on South-East quadrant (x: [3.75, 11.25], z: [3.5, 10.5])
  const basinX0 = toVx(3.75);
  const basinX1 = toVx(11.25);
  const basinZ0 = toVz(3.5);
  const basinZ1 = toVz(10.5);

  // Carve basin interior down to vy = 5 (y = -1.00m floor)
  vol.box(basinX0, 6, basinZ0, basinX1, 9, basinZ1, 0);

  // Wet seabed cobblestone floor inside the basin (vy = 5)
  vol.box(basinX0, 5, basinZ0, basinX1, 5, basinZ1, (vx, _vy, vz) => {
    const h = hash2i(vx, vz, 131);
    return h < 0.5 ? 0x3b4d52 : 0x485b5e;
  }, MAT_MATTE);

  // Inner shallow stepped stone ledges inside basin perimeter
  vol.box(basinX0, 6, basinZ0, basinX1, 6, basinZ0 + 1, 0x627375, MAT_MATTE);
  vol.box(basinX0, 6, basinZ0, basinX0 + 1, 6, basinZ1, 0x627375, MAT_MATTE);
  vol.box(basinX0, 7, basinZ0, basinX0 + 2, 7, basinZ0 + 5, 0x768582, MAT_MATTE);

  // Raised chamfered limestone basin coping curb (vy = 10, top y = +0.25m) with opening on west side
  const curbCol = (vx, _vy, vz) => ((vx + vz) % 3 === 0 ? 0xb5a892 : 0xc5b8a1);
  vol.box(basinX0 - 1, 10, basinZ0 - 1, basinX1 + 1, 10, basinZ0 - 1, curbCol, MAT_MATTE);
  vol.box(basinX0 - 1, 10, basinZ1 + 1, basinX1 + 1, 10, basinZ1 + 1, curbCol, MAT_MATTE);
  vol.box(basinX1 + 1, 10, basinZ0 - 1, basinX1 + 1, 10, basinZ1 + 1, curbCol, MAT_MATTE);
  vol.box(basinX0 - 1, 10, basinZ0 - 1, basinX0 - 1, 10, basinZ0 + 5, curbCol, MAT_MATTE);
  vol.box(basinX0 - 1, 10, basinZ1 - 6, basinX0 - 1, 10, basinZ1 + 1, curbCol, MAT_MATTE);

  // 6. Low stone harbor quay balustrade posts & bronze mooring bollards along south & east edge
  const bollardCoords = [
    [toVx(11.6), toVz(3.2)],
    [toVx(11.6), toVz(10.8)],
    [toVx(3.4), toVz(10.8)],
    [toVx(-2.6), toVz(11.4)],
    [toVx(-7.4), toVz(11.4)],
  ];
  for (const [bx, bz] of bollardCoords) {
    vol.box(bx, 10, bz, bx + 1, 11, bz + 1, 0x8f8679, MAT_MATTE);
    vol.box(bx, 12, bz, bx + 1, 12, bz + 1, 0x9b794a, MAT_METAL);
  }

  // Cozy carved stone bench near the west terrace edge catching warm lantern spill
  const benchX0 = toVx(-2.75);
  const benchZ0 = toVz(6.5);
  vol.box(benchX0, 10, benchZ0, benchX0 + 1, 10, benchZ0 + 1, 0x8c8376, MAT_MATTE);
  vol.box(benchX0, 10, benchZ0 + 7, benchX0 + 1, 10, benchZ0 + 8, 0x8c8376, MAT_MATTE);
  vol.box(benchX0 - 1, 11, benchZ0 - 1, benchX0 + 2, 11, benchZ0 + 9, 0xc3b49b, MAT_MATTE);

  return {
    volume: vol,
    voxelSize,
    originOffset,
    basinWorldBounds: {
      minX: 3.75,
      maxX: 11.5,
      minZ: 3.5,
      maxZ: 10.75,
      waterY: -0.14,
      floorY: -1.0,
    },
  };
}

/**
 * Sculpts a high-craft v2_sculpted 26-neighbor Baked-AO Freeport stone fountain & twin arch
 * using VoxelCraftKernel so recessed niches, bowl undersides, and stepped risers display
 * undeniable baked AO + crevice darkening.
 */
export function buildBakedAoFountainGrid() {
  const grid = new VoxelCraftGrid(48, 44, 48, {
    voxelSizeMeters: 0.08,
    materialKeys: ['stone', 'metal', 'water'],
  });
  const cx = 23.5;
  const cz = 23.5;
  const stoneLight = 0xc9bea9;
  const stoneMid = 0xaea28d;
  const stoneDark = 0x847a6a;
  const bronze = 0xa98249;
  const waterDeep = 0x226d7c;
  const waterTop = 0x4ca6b0;

  // 1. Two-tier octagonal stepped plinth (y = 0..4)
  for (let y = 0; y <= 4; y += 1) {
    const r = y <= 1 ? 21.2 : y <= 3 ? 18.8 : 16.4;
    for (let z = 2; z < 46; z += 1) {
      for (let x = 2; x < 46; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const oct = Math.max(dx, dz, (dx + dz) * 0.72);
        if (oct <= r) {
          const isEdge = oct > r - 1.3;
          const col = isEdge ? stoneLight : y % 2 === 0 ? stoneMid : stoneDark;
          grid.set(x, y, z, col, 'stone');
        }
      }
    }
  }

  // 2. Sculpted outer basin parapet with recessed side shadow panels (y = 5..12)
  for (let y = 5; y <= 12; y += 1) {
    const rOut = y === 12 ? 16.9 : 15.8;
    const rIn = 12.6;
    for (let z = 5; z < 43; z += 1) {
      for (let x = 5; x < 43; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const oct = Math.max(dx, dz, (dx + dz) * 0.72);
        if (oct <= rOut && oct >= rIn) {
          // Carve recessed rectangular shadow niches along the 4 cardinal outer faces
          const inRecessY = y >= 7 && y <= 10;
          const onCardinalFace = (dx < 5 && dz > 14.4) || (dz < 5 && dx > 14.4);
          if (inRecessY && onCardinalFace && oct > rOut - 1.2) continue;
          const col = y === 12 ? stoneLight : y === 5 ? stoneDark : stoneMid;
          grid.set(x, y, z, col, 'stone');
        } else if (oct < rIn && y <= 9) {
          // Calm basin water fill
          const dist = Math.hypot(x - cx, z - cz);
          grid.set(x, y, z, y === 9 ? lerpColorHex(waterDeep, waterTop, dist / 13) : waterDeep, 'water');
        }
      }
    }
  }

  // 3. Fluted central column pedestal rising from basin floor (y = 5..26)
  for (let y = 5; y <= 26; y += 1) {
    const t = (y - 5) / 21;
    const r = y <= 8 ? 4.4 : y >= 24 ? 4.1 : 3.2 - Math.sin(t * Math.PI) * 0.65;
    for (let z = 17; z <= 30; z += 1) {
      for (let x = 17; x <= 30; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);
        const flute = (Math.abs(dx) < 1.1 || Math.abs(dz) < 1.1) ? 0.35 : 0;
        if (dist <= r + flute) {
          const col = y % 4 === 0 ? stoneDark : stoneLight;
          grid.set(x, y, z, col, 'stone');
        }
      }
    }
  }

  // 4. Cantilevered upper stone saucer bowl (y = 18..22) — dramatic underside Baked AO!
  for (let y = 18; y <= 22; y += 1) {
    const rOut = y === 18 ? 6.0 : y === 19 ? 8.2 : y === 20 ? 9.4 : 9.8;
    const rIn = y >= 21 ? 7.4 : 0;
    for (let z = 12; z <= 35; z += 1) {
      for (let x = 12; x <= 35; x += 1) {
        const dist = Math.hypot(x - cx, z - cz);
        if (dist <= rOut && dist >= rIn) {
          grid.set(x, y, z, y === 22 ? stoneLight : y === 18 ? stoneDark : stoneMid, 'stone');
        } else if (dist < rIn && y === 21) {
          grid.set(x, y, z, waterTop, 'water');
        }
      }
    }
  }

  // 5. Sculpted bronze tidal spout finial & 4 cardinal gargoyle spouts
  for (let y = 27; y <= 33; y += 1) {
    const r = y <= 28 ? 2.4 : y <= 31 ? 1.5 : 0.9;
    grid.ellipsoid(cx, y, cz, r, 0.9, r, bronze, 'metal');
  }
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let step = 3; step <= 6; step += 1) {
      grid.set(cx + dx * step, 25, cz + dz * step, bronze, 'metal');
    }
  }

  // 6. Twin sculpted stone canopy arch ribs framing the upper bronze finial (y = 12..40)
  for (const side of [-1, 1]) {
    // Anchor piers on east/west basin rim
    grid.box(cx + side * 13 - 1, 11, cz - 1, cx + side * 13 + 1, 27, cz + 1, stoneMid, 'stone');
    grid.box(cx + side * 13 - 2, 12, cz - 2, cx + side * 13 + 2, 13, cz + 2, stoneLight, 'stone');
    grid.box(cx + side * 13 - 2, 26, cz - 2, cx + side * 13 + 2, 27, cz + 2, stoneLight, 'stone');
  }
  const archSteps = 32;
  for (let i = 0; i <= archSteps; i += 1) {
    const ang = (i / archSteps) * Math.PI;
    const ax = cx + Math.cos(ang) * 13.0;
    const ay = 27.0 + Math.sin(ang) * 12.2;
    const col = i % 3 === 0 ? stoneDark : stoneLight;
    grid.box(ax - 1, ay - 1, cz - 1, ax + 1, ay + 1, cz + 1, col, 'stone');
  }
  // Keystone bronze medallion at arch apex
  grid.box(cx - 1, 38, cz - 2, cx + 1, 41, cz + 2, bronze, 'metal');

  grid.pruneFloatingVoxels({ policy: 'ground' });
  return grid;
}

/**
 * Sculpts an airy multi-tier harbor olive/cypress tree in a carved stone planter curb
 * using VoxelCraftKernel's `sculptTaperedSpine` and `sculptLayeredCanopy` with 26-neighbor Baked AO.
 */
export function buildBakedAoHarborTreeGrid() {
  const grid = new VoxelCraftGrid(46, 58, 46, {
    voxelSizeMeters: 0.1,
    materialKeys: ['stone', 'bark', 'foliage'],
  });
  const cx = 23;
  const cz = 23;

  // 1. Octagonal carved stone planter curb & soil bed (y = 0..5)
  for (let y = 0; y <= 5; y += 1) {
    for (let z = 12; z <= 34; z += 1) {
      for (let x = 12; x <= 34; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const oct = Math.max(dx, dz, (dx + dz) * 0.72);
        if (oct <= 10.6 && oct >= 8.2) {
          grid.set(x, y, z, y === 5 ? 0xc6baa3 : y === 0 ? 0x7e7568 : 0xa59a87, 'stone');
        } else if (oct < 8.2 && y <= 4) {
          grid.set(x, y, z, y === 4 ? 0x4b3b2c : 0x3b2e23, 'bark');
        }
      }
    }
  }

  // 2. Gnarled root buttresses + curved split-bough trunk (`sculptTaperedSpine`)
  const barkCol = (_x, y, _z, t) =>
    lerpColorHex(0x4b3829, 0x6f5742, Math.min(1, t * 0.7 + (y % 3 === 0 ? 0.12 : 0)));

  grid.sculptTaperedSpine(
    [
      { x: cx - 3.5, y: 4, z: cz + 2.0, rx: 1.9, ry: 1.4, rz: 1.9 },
      { x: cx - 1.0, y: 8, z: cz + 0.6, rx: 2.3, ry: 2.2, rz: 2.3 },
      { x: cx + 0.4, y: 17, z: cz - 0.4, rx: 2.0, ry: 2.0, rz: 2.0 },
      { x: cx - 0.8, y: 26, z: cz - 1.0, rx: 1.6, ry: 1.6, rz: 1.6 },
      { x: cx - 2.2, y: 35, z: cz - 1.5, rx: 1.1, ry: 1.1, rz: 1.1 },
    ],
    { matKey: 'bark', stepsPerSeg: 14, colorFn: barkCol }
  );

  // Secondary eastward & southward spreading limbs
  grid.sculptTaperedSpine(
    [
      { x: cx + 0.2, y: 18, z: cz - 0.2, rx: 1.5 },
      { x: cx + 5.5, y: 25, z: cz + 3.2, rx: 1.1 },
      { x: cx + 9.2, y: 31, z: cz + 5.0, rx: 0.75 },
    ],
    { matKey: 'bark', stepsPerSeg: 12, colorFn: barkCol }
  );
  grid.sculptTaperedSpine(
    [
      { x: cx - 0.6, y: 22, z: cz - 0.6, rx: 1.3 },
      { x: cx - 6.2, y: 28, z: cz + 4.4, rx: 0.95 },
      { x: cx - 9.4, y: 33, z: cz + 6.5, rx: 0.7 },
    ],
    { matKey: 'bark', stepsPerSeg: 12, colorFn: barkCol }
  );
  grid.sculptTaperedSpine(
    [
      { x: cx + 0.3, y: 21, z: cz - 0.6, rx: 1.2 },
      { x: cx + 3.0, y: 29, z: cz - 6.4, rx: 0.85 },
    ],
    { matKey: 'bark', stepsPerSeg: 10, colorFn: barkCol }
  );

  // 3. Airy multi-tier overhanging foliage crown (`sculptLayeredCanopy`)
  grid.sculptLayeredCanopy(cx - 2, 43, cz - 2, 13.5, 9.0, 13.0, {
    seed: 29,
    matKey: 'foliage',
    baseColor: 0x4e7946,
    highlightColor: 0x87a55b,
    shadowColor: 0x2b4b31,
    accentColor: 0xc98a49,
    clusters: 9,
  });
  grid.sculptLayeredCanopy(cx + 9, 34, cz + 5, 8.8, 6.2, 8.5, {
    seed: 53,
    matKey: 'foliage',
    baseColor: 0x55804a,
    highlightColor: 0x8fa95d,
    shadowColor: 0x2e4e34,
    accentColor: 0xc88446,
    clusters: 7,
  });
  grid.sculptLayeredCanopy(cx - 9, 36, cz + 6, 8.4, 5.8, 8.2, {
    seed: 71,
    matKey: 'foliage',
    baseColor: 0x4a7443,
    highlightColor: 0x839f58,
    shadowColor: 0x29482f,
    clusters: 6,
  });

  grid.pruneFloatingVoxels({ policy: 'ground' });
  return grid;
}

/**
 * Sculpts an exact 1.75m (35 voxels at 0.05m) Freeport mariner-adventurer silhouette
 * standing under the hero street lamp, providing immediate human scale + Baked AO cloak folds.
 */
export function buildHeroSilhouetteGrid() {
  const grid = new VoxelCraftGrid(20, 35, 16, {
    voxelSizeMeters: 0.05,
    materialKeys: ['cloth', 'metal'],
  });
  const cx = 10;
  const cz = 8;

  // Boots & lower legs (y = 0..14 -> 0.00m .. 0.75m)
  grid.box(cx - 3, 0, cz - 1, cx - 1, 5, cz + 2, 0x3b2a1f, 'cloth');
  grid.box(cx + 1, 0, cz - 1, cx + 3, 5, cz + 2, 0x3b2a1f, 'cloth');
  grid.box(cx - 3, 6, cz - 1, cx - 1, 14, cz + 1, 0x2f3b40, 'cloth');
  grid.box(cx + 1, 6, cz - 1, cx + 3, 14, cz + 1, 0x2f3b40, 'cloth');

  // Tunic & bronze-buckled belt (y = 15..26 -> 0.75m .. 1.35m)
  grid.box(cx - 3, 15, cz - 2, cx + 3, 25, cz + 2, 0xd8cab2, 'cloth');
  grid.box(cx - 4, 15, cz - 2, cx + 4, 16, cz + 2, 0x4b3523, 'cloth');
  grid.box(cx - 1, 15, cz + 2, cx + 1, 16, cz + 2, 0xc79b4b, 'metal');

  // Flowing Freeport deep sea-teal travel cloak draping down the back & shoulders
  grid.box(cx - 4, 12, cz - 3, cx + 4, 26, cz - 1, (x, y) => (y < 16 ? 0x163842 : 0x1f4e5c), 'cloth');
  grid.box(cx - 5, 22, cz - 2, cx + 5, 26, cz + 1, 0x245866, 'cloth');
  // Vermilion harbor scarf & brass shoulder clasp
  grid.box(cx - 3, 25, cz - 1, cx + 3, 27, cz + 2, 0xb84732, 'cloth');
  grid.box(cx - 3, 25, cz + 2, cx - 2, 26, cz + 2, 0xd8ae5c, 'metal');

  // Arms
  grid.box(cx - 5, 15, cz - 1, cx - 4, 23, cz + 1, 0x254c57, 'cloth');
  grid.box(cx + 4, 16, cz - 1, cx + 5, 23, cz + 1, 0x254c57, 'cloth');

  // Head & sculpted hood crest (y = 28..34 -> exact top at 35 * 0.05m = 1.75m)
  grid.box(cx - 2, 28, cz - 1, cx + 2, 33, cz + 2, 0xe8ccb0, 'cloth');
  grid.box(cx - 3, 28, cz - 2, cx + 3, 34, cz + 1, 0x1e4a56, 'cloth');
  grid.box(cx - 2, 33, cz - 2, cx + 2, 34, cz + 2, 0x235562, 'cloth');

  // Carved oak lantern-traveler staff held in right hand (x = cx + 6, y = 0..33)
  grid.box(cx + 6, 0, cz + 1, cx + 6, 32, cz + 1, 0x5c422c, 'cloth');
  grid.box(cx + 5, 20, cz + 1, cx + 6, 21, cz + 1, 0xd9ba9a, 'cloth');
  grid.box(cx + 6, 32, cz + 1, cx + 6, 33, cz + 1, 0xc79b4b, 'metal');

  grid.pruneFloatingVoxels({ policy: 'ground' });
  return grid;
}

/**
 * Builds a wrought-iron + bronze harbor street lantern with a warm amber emissive glass
 * chamber (`MAT_EMISSIVE | 0xffb244`) whose vertical faces automatically register as
 * WarmLightPool lamp anchors via `bakeLampAnchors`.
 */
export function buildStreetLanternVolume() {
  const voxelSize = 0.125;
  const vol = new MicroVoxelVolume(14, 30, 14);
  const cx = 6;
  const cz = 6;

  // Chamfered limestone pedestal base (y = 0..5 -> 0.0m .. 0.75m)
  vol.box(cx - 2, 0, cz - 2, cx + 2, 1, cz + 2, 0xa89d8a, MAT_MATTE);
  vol.box(cx - 1, 2, cz - 1, cx + 1, 4, cz + 1, 0x918879, MAT_MATTE);
  vol.box(cx - 2, 5, cz - 2, cx + 2, 5, cz + 2, 0xbab09d, MAT_MATTE);

  // Fluted wrought-iron vertical post (y = 6..25 -> 0.75m .. 3.25m)
  vol.box(cx, 6, cz, cx, 25, cz, 0x2d363c, MAT_METAL);
  vol.box(cx - 1, 6, cz - 1, cx + 1, 7, cz + 1, 0x3b444a, MAT_METAL);
  vol.box(cx - 1, 15, cz - 1, cx + 1, 15, cz + 1, 0x9c7948, MAT_METAL);

  // Curved iron cross-arm bracket extending along +Z (y = 24..27)
  vol.box(cx, 25, cz, cx, 26, cz + 4, 0x2d363c, MAT_METAL);
  vol.set(cx, 24, cz + 1, 0x3a444a, MAT_METAL);
  vol.set(cx, 23, cz + 1, 0x3a444a, MAT_METAL);
  vol.set(cx, 24, cz + 2, 0x3a444a, MAT_METAL);
  vol.set(cx, 27, cz, 0xa8824c, MAT_METAL);
  vol.set(cx, 28, cz, 0xb89056, MAT_METAL);

  // Hanging lantern hood & bronze cap at (cx, y = 23..24, cz + 4)
  const lz = cz + 4;
  vol.set(cx, 24, lz, 0x9a7848, MAT_METAL);
  vol.box(cx - 2, 23, lz - 2, cx + 2, 23, lz + 2, 0x2c353b, MAT_METAL);
  vol.box(cx - 1, 24, lz - 1, cx + 1, 24, lz + 1, 0x9d7a4a, MAT_METAL);

  // Warm honey-amber emissive lantern glass chamber (4x4x4 voxels = 0.5m cube at y = 2.25..2.75m)
  // Color 0xffb244 has strong R > G > B*1.3 so WarmLightPool.bakeLampAnchors always registers it.
  vol.box(cx - 1, 19, lz - 1, cx + 1, 22, lz + 1, 0xffb244, MAT_EMISSIVE);

  // Lower iron lantern cage cradle & drop finial (y = 17..18)
  vol.box(cx - 1, 18, lz - 1, cx + 1, 18, lz + 1, 0x2e373d, MAT_METAL);
  vol.set(cx, 17, lz, 0x9a7848, MAT_METAL);

  return {
    volume: vol,
    voxelSize,
    originOffset: { x: -(cx + 0.5) * voxelSize, y: 0, z: -(cz + 0.5) * voxelSize },
  };
}

/**
 * Converts sRGB float colors in a raw geometry buffer to Linear RGB for Three.js PBR shaders,
 * adds explicit `aMetal` and `aCavity` attributes for `createVoxelPBRMaterial`, and pre-bakes
 * `WarmLightPool` lamp anchors on emissive submeshes.
 */
function buildLinearVoxelBufferGeometry(raw, { isMetal = false, isEmissive = false } = {}) {
  const posSrc = raw.positions || raw.attributes?.position?.array;
  if (!posSrc || posSrc.length < 9) return null;

  const positions = new Float32Array(posSrc);
  const vCount = Math.floor(positions.length / 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const normSrc = raw.normals || raw.attributes?.normal?.array;
  if (normSrc && normSrc.length === positions.length) {
    geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(normSrc), 3));
  } else {
    geo.computeVertexNormals();
  }

  const colSrc = raw.colors || raw.attributes?.color?.array;
  const linearColors = new Float32Array(vCount * 3);
  if (colSrc && colSrc.length >= vCount * 3) {
    for (let i = 0; i < vCount; i += 1) {
      const r = srgbChannelToLinear(Math.max(0, Math.min(1, colSrc[i * 3])));
      const g = srgbChannelToLinear(Math.max(0, Math.min(1, colSrc[i * 3 + 1])));
      const b = srgbChannelToLinear(Math.max(0, Math.min(1, colSrc[i * 3 + 2])));
      if (isEmissive) {
        linearColors[i * 3] = r * 1.25;
        linearColors[i * 3 + 1] = g * 1.22;
        linearColors[i * 3 + 2] = b * 1.15;
      } else {
        linearColors[i * 3] = r;
        linearColors[i * 3 + 1] = g;
        linearColors[i * 3 + 2] = b;
      }
    }
  } else {
    linearColors.fill(0.75);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(linearColors, 3));

  const idxSrc = raw.indices || raw.index?.array;
  if (idxSrc && idxSrc.length >= 3) {
    const idxArr = vCount > 65535 ? new Uint32Array(idxSrc) : new Uint16Array(idxSrc);
    geo.setIndex(new THREE.BufferAttribute(idxArr, 1));
  }

  // Explicit shader attributes expected by Astra's createVoxelPBRMaterial & createVoxelEmissiveMaterial
  if (isEmissive) {
    // Zero UVs cleanly trigger createVoxelEmissiveMaterial's world-meter fallback plane
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(vCount * 2), 2));
    bakeLampAnchors(geo);
  } else {
    const metalArr = new Float32Array(vCount);
    if (isMetal) metalArr.fill(1.0);
    geo.setAttribute('aMetal', new THREE.BufferAttribute(metalArr, 1));
    // aCavity = 0 preserves pure vertex-color Baked AO from VoxelCraftKernel & Freeport landmarks
    geo.setAttribute('aCavity', new THREE.BufferAttribute(new Float32Array(vCount), 1));
  }

  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

export function convertLandmark(handle, materials) {
  const result = handle?.object3D?.buffers?.length
    ? convertCraftBuffersToThreeGroup(handle.object3D, materials, handle.assetId)
    : convertFreeportSubMeshesToThreeGroup(handle?.mesh, materials);
  if (!result.geometries.length) throw Error('No renderable landmark geometry '+handle?.assetId);
  return result;
}

export function convertFreeportSubMeshesToThreeGroup(meshData, materials) {
  const group = new THREE.Group();
  const geometries = [];
  const subMeshes = Array.isArray(meshData?.subMeshes) ? meshData.subMeshes : [];

  for (const sm of subMeshes) {
    const key = String(sm.materialKey || '').toLowerCase();
    const isEmissive = key.includes('emissive') || key.includes('window') || key.includes('glow');
    const isMetal = key.includes('metal') || key.includes('bronze') || key.includes('iron');
    const geo = buildLinearVoxelBufferGeometry(sm, { isMetal, isEmissive });
    if (!geo) continue;

    const mesh = new THREE.Mesh(geo, isEmissive ? materials.emissive : materials.pbr);
    mesh.name = sm.materialKey || 'freeport_submesh';
    mesh.castShadow = !isEmissive;
    mesh.receiveShadow = !isEmissive;
    group.add(mesh);
    geometries.push(geo);
  }

  return { group, geometries };
}

export function convertCraftBuffersToThreeGroup(meshed, materials, namePrefix = 'craft') {
  const group = new THREE.Group();
  const geometries = [];
  const buffers = Array.isArray(meshed?.buffers) ? meshed.buffers : [];

  for (const buf of buffers) {
    const key = String(buf.materialKey || '').toLowerCase();
    const isEmissive = key.includes('emissive') || key.includes('lantern') || key.includes('glow');
    const isMetal = key.includes('metal') || key.includes('bronze') || key.includes('gold');
    const geo = buildLinearVoxelBufferGeometry(buf, { isMetal, isEmissive });
    if (!geo) continue;

    const mesh = new THREE.Mesh(geo, isEmissive ? materials.emissive : materials.pbr);
    mesh.name = `${namePrefix}_${buf.materialKey || 'matte'}`;
    mesh.castShadow = !isEmissive;
    mesh.receiveShadow = !isEmissive;
    group.add(mesh);
    geometries.push(geo);
  }

  return { group, geometries };
}

/**
 * Builds a lightweight vertex-colored stepped-box sky dome (zero SphereGeometry, matching
 * SceneRenderer3D's procedural sky dome convention) whose zenith/mid/horizon bands shift
 * immediately across Noon / Dusk / Night / Post-Rain presets.
 */
function createDiurnalSkyDome() {
  const geom = new THREE.BoxGeometry(360, 360, 360, 10, 10, 10);
  const count = geom.getAttribute('position').count;
  geom.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.name = 'diurnal_sky_dome';
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, geom, mat };
}

function paintDiurnalSkyDome(geom, palette, sunDir) {
  const pos = geom.getAttribute('position');
  const col = geom.getAttribute('color');
  const cZenith = new THREE.Color(palette.zenith);
  const cMid = new THREE.Color(palette.mid);
  const cHorizCool = new THREE.Color(palette.horizonCool);
  const cHorizWarm = new THREE.Color(palette.horizonWarm);
  const cGround = new THREE.Color(palette.ground);
  const scratch = new THREE.Color();
  const horiz = new THREE.Color();
  const sx = sunDir[0];
  const sz = sunDir[2];
  const sLen = Math.max(1e-4, Math.hypot(sx, sz));
  const snx = sx / sLen;
  const snz = sz / sLen;

  for (let i = 0; i < pos.count; i += 1) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const len = Math.max(1e-5, Math.hypot(px, py, pz));
    const nx = px / len;
    const ny = py / len;
    const nz = pz / len;

    const sunAlign = THREE.MathUtils.clamp((nx * snx + nz * snz) * 0.5 + 0.5, 0, 1);
    horiz.copy(cHorizCool).lerp(cHorizWarm, Math.pow(sunAlign, 1.55));

    if (ny >= 0) {
      const midT = THREE.MathUtils.smoothstep(ny, 0.0, 0.28);
      const zenT = THREE.MathUtils.smoothstep(ny, 0.22, 0.78);
      scratch.copy(horiz).lerp(cMid, midT).lerp(cZenith, zenT);
    } else {
      const downT = THREE.MathUtils.smoothstep(-ny, 0.0, 0.28);
      scratch.copy(horiz).lerp(cGround, downT);
    }

    col.setXYZ(i, scratch.r, scratch.g, scratch.b);
  }
  col.needsUpdate = true;
}

export class LightingPreviewApp {
  constructor(options = {}) {
    this.canvasHost = options.canvasHost || document.getElementById('canvas-host');
    this.urlParams = parsePreviewUrlParams(
      options.search ?? (typeof window !== 'undefined' ? window.location.search : '')
    );

    this.activePresetId = this.urlParams.preset;
    this.activePreset = LIGHTING_PRESETS[this.activePresetId] || LIGHTING_PRESETS.dusk;
    this.warmLightsEnabled = this.urlParams.warmLights;
    this.shadowsEnabled = this.urlParams.shadows;
    this.qualityTier = this.urlParams.qualityTier;
    this.autoOrbit = this.urlParams.autoOrbit;

    this._disposed = false;
    this._rafId = 0;
    this._lastFrameMs = 0;
    this._fpsWindowFrames = 0;
    this._fpsWindowStartMs = 0;
    this._fpsValue = 60;
    this._lastMetricUpdateMs = 0;
    this._ownedGeometries = [];
    this._ownedMaterials = [];
    this._packHandles = [];
    this._waterMaterial = null;
    this._landmarksLoaded = false;

    this._applyChromeVisibility();
    this._initEngine();
    this._buildDioramaScene();
    this._bindControlsAndUi();
    this.setPreset(this.activePresetId);
    this.setShadowsEnabled(this.shadowsEnabled);
    this.setWarmLightsEnabled(this.warmLightsEnabled);
    this.setAutoOrbit(this.autoOrbit);

    this.readyPromise = this._loadFreeportLandmarks();
    this._startLoop();
  }

  _applyChromeVisibility() {
    const appEl = document.getElementById('app');
    if (appEl) {
      appEl.classList.toggle('chrome-hidden', !this.urlParams.chrome);
    }
  }

  _initEngine() {
    this.sceneRenderer = new SceneRenderer3D({
      container: this.canvasHost,
      qualityTier: this.qualityTier,
      shadowExtent: 24.0,
      adaptiveShadowFrustum: false,
      lightingContrastMode: 'natural_high',
      enableEnvironmentProbe: true,
    });

    // Replace BG3CameraController input listeners with smooth OrbitControls for 360 showcase viewing
    this.sceneRenderer.cameraController.dispose();

    // Ensure SceneRenderer3D owns a real WarmLightPool, then wrap beginFrame for live A/B toggling
    if (!(this.sceneRenderer.warmLights instanceof WarmLightPool)) {
      this.sceneRenderer.warmLights = new WarmLightPool(this.sceneRenderer.scene);
    }
    const rawBeginFrame = this.sceneRenderer.warmLights.beginFrame.bind(this.sceneRenderer.warmLights);
    this.sceneRenderer.warmLights.beginFrame = (focus, cameraPos, strength, seconds, dt) => {
      const presetGain = this.activePreset?.warmLightStrength ?? 0;
      const effectiveStrength = this.warmLightsEnabled ? Math.max(strength, presetGain) : 0;
      rawBeginFrame(focus, cameraPos, effectiveStrength, seconds, dt);
    };

    // Real Route C analytic height fog, sun shafts, and GPU rain particle field
    this.heightFogController = new HeightFogAtmosphereController({
      tier: this.qualityTier === 'high' ? 'HIGH' : 'MEDIUM',
      regionPreset: this.activePreset.regionFogPreset,
      weatherMode: this.activePreset.weatherMode,
      weatherIntensity: this.activePreset.weatherIntensity,
    });
    this.sceneRenderer.scene.add(this.heightFogController.root);

    // Sky gradient dome (stepped box, zero smooth primitives)
    this.skyDome = createDiurnalSkyDome();
    this.sceneRenderer.scene.add(this.skyDome.mesh);
    this._ownedGeometries.push(this.skyDome.geom);
    this._ownedMaterials.push(this.skyDome.mat);

    // Shared real Astra PBR + Emissive voxel materials
    this.voxelPbrMaterial = createVoxelPBRMaterial({
      side: THREE.FrontSide,
    });
    this.voxelEmissiveMaterial = createVoxelEmissiveMaterial({
      side: THREE.DoubleSide,
      peakHdr: this.activePreset.emissivePeakHdr,
    });
    this._ownedMaterials.push(this.voxelPbrMaterial, this.voxelEmissiveMaterial);

    // Smooth OrbitControls positioned at canonical Freeport diorama hero angle
    this.controls = new OrbitControls(this.sceneRenderer.camera, this.sceneRenderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.rotateSpeed = 0.68;
    this.controls.zoomSpeed = 0.85;
    this.controls.minDistance = 8.5;
    this.controls.maxDistance = 44.0;
    this.controls.minPolarAngle = 0.22;
    this.controls.maxPolarAngle = Math.PI * 0.465;
    this.controls.autoRotate = this.autoOrbit;
    this.controls.autoRotateSpeed = 0.45;
    this.resetCamera();

    // Pause gentle auto-orbit when user takes direct control
    this.controls.addEventListener('start', () => {
      if (this.autoOrbit) {
        this.setAutoOrbit(false);
      }
    });
  }

  _buildDioramaScene() {
    const scene = this.sceneRenderer.scene;
    const sharedMaterials = {
      pbr: this.voxelPbrMaterial,
      emissive: this.voxelEmissiveMaterial,
    };

    this.dioramaRoot = new THREE.Group();
    this.dioramaRoot.name = 'freeport_lighting_diorama';
    scene.add(this.dioramaRoot);

    // 1. Cobblestone plaza, stepped terraces, quay curb & carved water basin (MicroVoxelVolume)
    const plazaSpec = buildPlazaMicroVoxelVolume();
    const plazaMeshed = buildGreedyVoxelGeometry(
      plazaSpec.volume,
      plazaSpec.voxelSize,
      plazaSpec.originOffset
    );
    const plazaMesh = new THREE.Mesh(plazaMeshed.geometry, this.voxelPbrMaterial);
    plazaMesh.name = 'freeport_cobblestone_plaza';
    plazaMesh.castShadow = true;
    plazaMesh.receiveShadow = true;
    this.dioramaRoot.add(plazaMesh);
    this._ownedGeometries.push(plazaMeshed.geometry);

    // 2. Animated Route C Flow Water filling the recessed harbor basin
    const basin = plazaSpec.basinWorldBounds;
    const waterW = basin.maxX - basin.minX;
    const waterD = basin.maxZ - basin.minZ;
    const waterGeo = new THREE.PlaneGeometry(waterW, waterD, 24, 24);
    waterGeo.rotateX(-Math.PI / 2);
    const wPos = waterGeo.getAttribute('position');
    const depths = new Float32Array(wPos.count);
    for (let i = 0; i < wPos.count; i += 1) {
      const lx = wPos.getX(i);
      const lz = wPos.getZ(i);
      const edgeDistX = waterW * 0.5 - Math.abs(lx);
      const edgeDistZ = waterD * 0.5 - Math.abs(lz);
      const edgeDist = Math.max(0.05, Math.min(edgeDistX, edgeDistZ));
      depths[i] = THREE.MathUtils.clamp(0.18 + edgeDist * 0.38, 0.16, 0.92);
    }
    waterGeo.setAttribute('aWaterDepth', new THREE.BufferAttribute(depths, 1));

    const waterMat = createFlowWaterMaterial({
      preset: 'pelagic_ocean',
      tier: this.qualityTier === 'high' ? 'HIGH' : 'MEDIUM',
      flowSpeed: 0.45,
      flowStrength: 0.24,
      shoreFoamDepthM: 0.34,
      opacity: 0.9,
    });
    this._waterMaterial = waterMat;
    this.sceneRenderer.registerRouteCWaterMaterial(waterMat, {
      preset: 'pelagic_ocean',
      onReplace: (nextMat) => {
        this._waterMaterial = nextMat;
        if (nextMat?.uniforms?.uSkyReflectColor?.value?.setHex && this.activePreset) {
          nextMat.uniforms.uSkyReflectColor.value.setHex(this.activePreset.waterSkyReflect);
        }
        if (this.waterMesh) {
          this.waterMesh.material = nextMat;
        }
      },
    });
    this.waterMesh = new THREE.Mesh(waterGeo, waterMat);
    this.waterMesh.name = 'freeport_harbor_basin_water';
    this.waterMesh.position.set(
      (basin.minX + basin.maxX) * 0.5,
      basin.waterY,
      (basin.minZ + basin.maxZ) * 0.5
    );
    this.waterMesh.receiveShadow = true;
    this.dioramaRoot.add(this.waterMesh);
    this._ownedGeometries.push(waterGeo);

    // 3. VoxelCraftKernel v2_sculpted 26-neighbor Baked-AO stone fountain & arch
    const fountainMeshed = buildBakedAoFountainGrid().meshWithBakedAO({
      aoStrength: 1.0,
      heightGroundShade: 0.12,
      pivotOrigin: 'feet_bottom_center',
    });
    const fountainBuilt = convertCraftBuffersToThreeGroup(fountainMeshed, sharedMaterials, 'fountain');
    fountainBuilt.group.position.set(0.2, 0.0, 1.4);
    this.dioramaRoot.add(fountainBuilt.group);
    this._ownedGeometries.push(...fountainBuilt.geometries);

    // 4. VoxelCraftKernel v2_sculpted 26-neighbor Baked-AO layered harbor olive/cypress tree
    const treeMeshed = buildBakedAoHarborTreeGrid().meshWithBakedAO({
      aoStrength: 1.0,
      heightGroundShade: 0.14,
      pivotOrigin: 'feet_bottom_center',
    });
    const treeBuilt = convertCraftBuffersToThreeGroup(treeMeshed, sharedMaterials, 'harbor_tree');
    treeBuilt.group.position.set(6.4, 0.0, 0.4);
    this.dioramaRoot.add(treeBuilt.group);
    this._ownedGeometries.push(...treeBuilt.geometries);

    // 5. Exact 1.75m VoxelCraftKernel hero traveler silhouette standing beneath the hero lantern
    const heroMeshed = buildHeroSilhouetteGrid().meshWithBakedAO({
      aoStrength: 1.0,
      heightGroundShade: 0.08,
      pivotOrigin: 'feet_bottom_center',
    });
    const heroBuilt = convertCraftBuffersToThreeGroup(heroMeshed, sharedMaterials, 'hero_silhouette');
    heroBuilt.group.position.set(-0.95, 0.0, 4.35);
    heroBuilt.group.rotation.y = 0.48;
    this.dioramaRoot.add(heroBuilt.group);
    this._ownedGeometries.push(...heroBuilt.geometries);

    // 6. 4 Micro-Voxel Wrought-Iron Street Lanterns (shared geometry, WarmLightPool anchors!)
    const lanternSpec = buildStreetLanternVolume();
    const lanternMeshed = buildGreedyVoxelGeometry(
      lanternSpec.volume,
      lanternSpec.voxelSize,
      lanternSpec.originOffset
    );
    this._ownedGeometries.push(lanternMeshed.geometry);
    if (lanternMeshed.emissiveGeometry) {
      bakeLampAnchors(lanternMeshed.emissiveGeometry);
      this._ownedGeometries.push(lanternMeshed.emissiveGeometry);
    }

    for (const lp of STREET_LANTERN_PLACEMENTS) {
      const holder = new THREE.Group();
      holder.name = lp.id;
      holder.position.set(lp.position[0], lp.position[1], lp.position[2]);
      holder.rotation.y = lp.rotationY;

      const postMesh = new THREE.Mesh(lanternMeshed.geometry, this.voxelPbrMaterial);
      postMesh.castShadow = true;
      postMesh.receiveShadow = true;
      holder.add(postMesh);

      if (lanternMeshed.emissiveGeometry) {
        const glassMesh = new THREE.Mesh(lanternMeshed.emissiveGeometry, this.voxelEmissiveMaterial);
        glassMesh.name = `${lp.id}_glass`;
        glassMesh.castShadow = false;
        glassMesh.receiveShadow = false;
        holder.add(glassMesh);
      }

      this.dioramaRoot.add(holder);
    }

    // 7. Container for lazy-loaded Track C Freeport architectural landmarks
    this.landmarksGroup = new THREE.Group();
    this.landmarksGroup.name = 'freeport_track_c_landmarks';
    this.dioramaRoot.add(this.landmarksGroup);
  }

  async _loadFreeportLandmarks() {
    const statusPill = document.getElementById('status-pill');
    try {
      this.packLoader = new PackLoader({
        sessionId: 'lighting-preview',
        moduleImporter: packSource,
      });

      const packRecord = await this.packLoader.loadPack(FREEPORT_SHOWCASE_PACK_ID);
      if (this._disposed) return;

      const sharedMaterials = {
        pbr: this.voxelPbrMaterial,
        emissive: this.voxelEmissiveMaterial,
      };

      for (const spec of LANDMARK_PLACEMENTS) {
        const entry = packRecord.entries.find((e) => e.id === spec.entryId);
        if (typeof entry?.buildVisual !== 'function') throw Error('Missing landmark '+spec.entryId);

        const builtHandle = entry.buildVisual({ variantSeed: 909 });
        this._packHandles.push(builtHandle);

        const converted = convertLandmark(builtHandle, sharedMaterials);
        converted.group.name = spec.entryId;
        converted.group.position.set(spec.position[0], spec.position[1], spec.position[2]);
        converted.group.rotation.y = spec.rotationY;
        converted.group.scale.setScalar(spec.scale);
        this.landmarksGroup.add(converted.group);
        this._ownedGeometries.push(...converted.geometries);
      }

      this._landmarksLoaded = true;
      this.sceneRenderer.markShadowsDirty('landmarks_loaded');
      if (statusPill) {
        statusPill.classList.add('hidden');
      }
    } catch (err) {
      if (statusPill) {
        statusPill.textContent = '地标装入失败，已保留基础展台';
      }
      if (typeof console !== 'undefined' && typeof console.error === 'function') {
        console.error('[LightingPreview] Failed to load Track C Freeport landmarks:', err);
      }
    }
  }

  setPreset(presetId) {
    const key = LIGHTING_PRESETS[presetId] ? presetId : 'dusk';
    const p = LIGHTING_PRESETS[key];
    this.activePresetId = key;
    this.activePreset = p;

    const sr = this.sceneRenderer;
    sr.sunLight.color.setHex(p.sunColor);
    sr.sunLight.intensity = p.sunIntensity;
    sr.setSunDirection(p.sunDirection[0], p.sunDirection[1], p.sunDirection[2]);

    sr.ambientLight.color.setHex(p.ambientColor);
    sr.ambientLight.intensity = p.ambientIntensity;

    sr.hemiLight.color.setHex(p.hemiSky);
    sr.hemiLight.groundColor.setHex(p.hemiGround);
    sr.hemiLight.intensity = p.hemiIntensity;

    sr.rimLight.color.setHex(p.rimColor);
    sr.rimLight.intensity = p.rimIntensity;
    sr.rimLight.position.set(p.rimPos[0], p.rimPos[1], p.rimPos[2]);

    sr.renderer.toneMappingExposure = p.exposure;
    if (sr.scene.background?.isColor) {
      sr.scene.background.setHex(p.bgColor);
    } else {
      sr.scene.background = new THREE.Color(p.bgColor);
    }
    if (sr.scene.fog?.color) {
      sr.scene.fog.color.setHex(p.fogColor);
    }

    sr._captureUngradedBaseline(true);
    sr.syncAtmosphericFog(p.fogDensity, sr.scene.fog.color, sr.scene.background);
    sr.setTimeOfDayAtmosphereHint(p.phaseHint);
    sr.updateWeatherSurfaceUniforms({
      wetness: p.wetness,
      surfaceWetness: p.wetness,
      wetnessGloss: p.wetness,
      snowAccumulation: 0,
      frostRimIntensity: 0,
      lightningFlash: 0,
      season: 'autumn',
    });
    sr.rebuildProceduralEnvironmentProbe(p.envPalette);
    sr.applySpatialMoodGrading(0, true);
    sr.updateShadowFrustumTracking(true);

    // Sync emissive lantern candlewick HDR intensity & water sky reflection color
    if (this.voxelEmissiveMaterial?.uniforms?.uPeakHdr) {
      this.voxelEmissiveMaterial.uniforms.uPeakHdr.value = p.emissivePeakHdr;
    }
    if (this._waterMaterial?.uniforms?.uSkyReflectColor?.value?.setHex) {
      this._waterMaterial.uniforms.uSkyReflectColor.value.setHex(p.waterSkyReflect);
    }

    // Update procedural sky gradient dome & Route C height fog / weather particles
    paintDiurnalSkyDome(this.skyDome.geom, p.skyDome, p.sunDirection);
    this.heightFogController.setRegionFogPreset(p.regionFogPreset);
    this.heightFogController.setWeatherMode(p.weatherMode, p.weatherIntensity);

    // Preserve explicit Shadow A/B toggle state
    sr.sunLight.castShadow = this.shadowsEnabled;
    if (this.shadowsEnabled) {
      sr.markShadowsDirty(`preset_${key}`);
    }

    this._syncUiControls();
    return key;
  }

  setWarmLightsEnabled(enabled) {
    this.warmLightsEnabled = Boolean(enabled);
    if (!this.warmLightsEnabled && this.sceneRenderer?.warmLights?.packed) {
      const packed = this.sceneRenderer.warmLights.packed;
      for (let i = 0; i < 4; i += 1) {
        packed[i * 4 + 3] = 0;
      }
      this.sceneRenderer.warmLights.gain = 0;
    }
    this._syncUiControls();
    return this.warmLightsEnabled;
  }

  setShadowsEnabled(enabled) {
    this.shadowsEnabled = Boolean(enabled);
    const sr = this.sceneRenderer;
    if (sr?.sunLight) {
      sr.sunLight.castShadow = this.shadowsEnabled;
    }
    if (sr?.renderer?.shadowMap) {
      sr.renderer.shadowMap.enabled = this.shadowsEnabled;
      if (this.shadowsEnabled) {
        sr.markShadowsDirty('shadows_enabled');
      } else {
        sr.renderer.shadowMap.needsUpdate = false;
      }
    }
    this._syncUiControls();
    return this.shadowsEnabled;
  }

  setQualityTier(tier) {
    const normalized = String(tier || '').toLowerCase() === 'high' ? 'high' : 'standard';
    this.qualityTier = normalized;
    this.sceneRenderer.setRenderQualityTier(normalized, { force: true });
    this.heightFogController.setQualityTier(normalized === 'high' ? 'HIGH' : 'MEDIUM');
    this.setShadowsEnabled(this.shadowsEnabled);
    this._syncUiControls();
    return this.qualityTier;
  }

  setAutoOrbit(enabled) {
    this.autoOrbit = Boolean(enabled);
    if (this.controls) {
      this.controls.autoRotate = this.autoOrbit;
    }
    this._syncUiControls();
    return this.autoOrbit;
  }

  resetCamera() {
    this.sceneRenderer.camera.position.set(
      DEFAULT_CAMERA_VIEW.position[0],
      DEFAULT_CAMERA_VIEW.position[1],
      DEFAULT_CAMERA_VIEW.position[2]
    );
    this.controls.target.set(
      DEFAULT_CAMERA_VIEW.target[0],
      DEFAULT_CAMERA_VIEW.target[1],
      DEFAULT_CAMERA_VIEW.target[2]
    );
    this.controls.update();
    this.sceneRenderer.cameraController.currentTarget.copy(this.controls.target);
    this.sceneRenderer.cameraController.target.copy(this.controls.target);
    this.sceneRenderer.cameraController.currentDistance =
      this.sceneRenderer.camera.position.distanceTo(this.controls.target);
    this.sceneRenderer.markShadowsDirty('camera_reset');
  }

  _bindControlsAndUi() {
    const presetButtons = document.querySelectorAll('#preset-group [data-preset]');
    for (const btn of presetButtons) {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-preset');
        if (id) this.setPreset(id);
      });
    }

    document.getElementById('btn-warm-lights')?.addEventListener('click', () => {
      this.setWarmLightsEnabled(!this.warmLightsEnabled);
    });

    document.getElementById('btn-shadows')?.addEventListener('click', () => {
      this.setShadowsEnabled(!this.shadowsEnabled);
    });

    document.getElementById('btn-quality')?.addEventListener('click', () => {
      this.setQualityTier(this.qualityTier === 'high' ? 'standard' : 'high');
    });

    document.getElementById('btn-orbit')?.addEventListener('click', () => {
      this.setAutoOrbit(!this.autoOrbit);
    });

    document.getElementById('btn-reset')?.addEventListener('click', () => {
      this.resetCamera();
    });

    this._onKeyDown = (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === '1') this.setPreset('noon');
      else if (e.key === '2') this.setPreset('dusk');
      else if (e.key === '3') this.setPreset('night');
      else if (e.key === '4') this.setPreset('rain');
      else if (e.key === 'l' || e.key === 'L') this.setWarmLightsEnabled(!this.warmLightsEnabled);
      else if (e.key === 's' || e.key === 'S') this.setShadowsEnabled(!this.shadowsEnabled);
      else if (e.key === 'q' || e.key === 'Q') {
        this.setQualityTier(this.qualityTier === 'high' ? 'standard' : 'high');
      } else if (e.key === 'r' || e.key === 'R') this.resetCamera();
      else if (e.code === 'Space') {
        e.preventDefault();
        this.setAutoOrbit(!this.autoOrbit);
      }
    };
    window.addEventListener('keydown', this._onKeyDown);
  }

  _syncUiControls() {
    const captionEl = document.getElementById('preset-caption');
    if (captionEl && this.activePreset) {
      captionEl.textContent = this.activePreset.captionZh;
    }

    const presetButtons = document.querySelectorAll('#preset-group [data-preset]');
    for (const btn of presetButtons) {
      const isActive = btn.getAttribute('data-preset') === this.activePresetId;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    }

    const warmBtn = document.getElementById('btn-warm-lights');
    const warmTag = document.getElementById('warm-lights-tag');
    if (warmBtn) {
      warmBtn.classList.toggle('active', this.warmLightsEnabled);
      warmBtn.setAttribute('aria-pressed', String(this.warmLightsEnabled));
    }
    if (warmTag) warmTag.textContent = this.warmLightsEnabled ? '开' : '关';

    const shadowBtn = document.getElementById('btn-shadows');
    const shadowTag = document.getElementById('shadows-tag');
    if (shadowBtn) {
      shadowBtn.classList.toggle('active', this.shadowsEnabled);
      shadowBtn.setAttribute('aria-pressed', String(this.shadowsEnabled));
    }
    if (shadowTag) shadowTag.textContent = this.shadowsEnabled ? '开' : '关';

    const qualityBtn = document.getElementById('btn-quality');
    const qualityTag = document.getElementById('quality-tag');
    if (qualityBtn) {
      qualityBtn.setAttribute('data-tier', this.qualityTier);
      qualityBtn.classList.toggle('tier-high', this.qualityTier === 'high');
    }
    if (qualityTag) qualityTag.textContent = this.qualityTier === 'high' ? '高清' : '标准';

    const orbitBtn = document.getElementById('btn-orbit');
    if (orbitBtn) {
      orbitBtn.classList.toggle('active', this.autoOrbit);
      orbitBtn.setAttribute('aria-pressed', String(this.autoOrbit));
    }
  }

  getActiveWarmLampCount() {
    const packed = this.sceneRenderer?.warmLights?.packed;
    if (!packed) return 0;
    let count = 0;
    for (let i = 0; i < 4; i += 1) {
      if (packed[i * 4 + 3] > 0.01) count += 1;
    }
    return count;
  }

  getTelemetry() {
    const shadowStats = this.sceneRenderer.getShadowUpdateStats();
    const renderCalls = this.sceneRenderer.renderer?.info?.render?.calls ?? 0;
    const renderTriangles = this.sceneRenderer.renderer?.info?.render?.triangles ?? 0;
    return {
      preset: this.activePresetId,
      fps: this._fpsValue,
      activeWarmLamps: this.getActiveWarmLampCount(),
      warmLightsEnabled: this.warmLightsEnabled,
      shadowsEnabled: this.shadowsEnabled,
      qualityTier: this.qualityTier,
      shadowMapSize: this.sceneRenderer.shadowMapWidth,
      shadowUpdates: shadowStats?.renderCount ?? 0,
      shadowSkips: shadowStats?.skipCount ?? 0,
      drawCalls: renderCalls,
      triangles: renderTriangles,
      landmarksLoaded: this._landmarksLoaded,
      hasBloomComposer: Boolean(this.sceneRenderer.composer),
    };
  }

  _updateMetricsDom(nowMs) {
    if (nowMs - this._lastMetricUpdateMs < 220) return;
    this._lastMetricUpdateMs = nowMs;

    const t = this.getTelemetry();
    const fpsEl = document.getElementById('metric-fps');
    const lampsEl = document.getElementById('metric-lamps');
    const shadowsEl = document.getElementById('metric-shadows');
    const drawsEl = document.getElementById('metric-draws');

    if (fpsEl) fpsEl.textContent = String(t.fps);
    if (lampsEl) lampsEl.textContent = `${t.activeWarmLamps}/4`;
    if (shadowsEl) shadowsEl.textContent = String(t.shadowUpdates);
    if (drawsEl) drawsEl.textContent = String(t.drawCalls);
  }

  _startLoop() {
    this._lastFrameMs = performance.now();
    this._fpsWindowStartMs = this._lastFrameMs;

    const tick = (nowMs) => {
      if (this._disposed) return;
      this._rafId = requestAnimationFrame(tick);

      const dt = Math.min(0.1, Math.max(0.001, (nowMs - this._lastFrameMs) / 1000));
      this._lastFrameMs = nowMs;

      this._fpsWindowFrames += 1;
      const windowSpan = nowMs - this._fpsWindowStartMs;
      if (windowSpan >= 500) {
        this._fpsValue = Math.max(1, Math.round((this._fpsWindowFrames * 1000) / windowSpan));
        this._fpsWindowFrames = 0;
        this._fpsWindowStartMs = nowMs;
      }

      this.controls.update();

      const sr = this.sceneRenderer;
      sr.cameraController.currentTarget.copy(this.controls.target);
      sr.cameraController.target.copy(this.controls.target);
      sr.cameraController.currentDistance = sr.camera.position.distanceTo(this.controls.target);
      sr._elapsedSec += dt;

      this.heightFogController.update(dt, sr._elapsedSec, {
        focusPos: this.controls.target,
        sunDir: sr._shaderSunDir,
        sunColor: sr.sunLight.color,
        cloudCover: this.activePreset.cloudCover,
      });
      sr._updateRouteCFluids(dt);
      sr.render();

      this._updateMetricsDom(nowMs);
    };

    this._rafId = requestAnimationFrame(tick);
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    if (this._rafId) cancelAnimationFrame(this._rafId);
    if (typeof window !== 'undefined' && this._onKeyDown) {
      window.removeEventListener('keydown', this._onKeyDown);
    }
    this.controls?.dispose?.();
    this.heightFogController?.dispose?.();
    for (const handle of this._packHandles) {
      handle?.dispose?.();
    }
    this._packHandles.length = 0;
    this.packLoader?.dispose?.();
    for (const geo of this._ownedGeometries) {
      geo?.dispose?.();
    }
    this._ownedGeometries.length = 0;
    for (const mat of this._ownedMaterials) {
      mat?.dispose?.();
    }
    this._ownedMaterials.length = 0;
    this.sceneRenderer?.dispose?.();
  }
}

if (typeof window !== 'undefined' && typeof document !== 'undefined' && document.getElementById('canvas-host')) {
  const app = new LightingPreviewApp();
  window.__lightingPreview = app;
  window.addEventListener('beforeunload', () => app.dispose());
}
