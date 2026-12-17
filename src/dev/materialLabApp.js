/**
 * @file src/dev/materialLabApp.js
 * Standalone Special Materials & Weather Calibration Showcase (`material-lab.html`).
 *
 * Mounts 5 labeled side-by-side calibration bays driven strictly by real engine pipelines
 * (zero fake mock shaders, zero `src/content/packs/**` imports):
 * 1. Bay 1 (Water): `WaterLayout` v2 + `KineticAndWaterDriver` + `FixtureWaterMaterial`
 *    (pool, jet, cascade, pour) plus an adjacent open-water slab via `WaterShaderFactory`.
 * 2. Bay 2 (Cloth & Glass): `clothParts` (`cloth_wind`: top banner, left pennant, sloped awning)
 *    and `glassPanes` (`glass_window`: 0.25 / 0.50 / 0.75 opacity & distinct tints) over a
 *    high-contrast checkered voxel backdrop.
 * 3. Bay 3 (Emissive & Slime): `VoxelCraftGrid` swatches bound via `SpecialMaterialChannels`
 *    (`emissive_lamp` unaliased/dark control, `emissive_glow`, `emissive_rune`, `emissive_core`,
 *    `emissive_gem`, `metallic_forged`) beside an animated real `SlimeExemplar`.
 * 4. Bay 4 (Plants): Turn 19 hybrid botany (`PlantDevelopment` + `PlantStand` + `PlantBatch` +
 *    `PlantWind` with growth slider & live GPU brush walkthrough) vs 1 legacy solid-voxel tree.
 * 5. Bay 5 (Sky & Weather): Global `SurfaceFrame` driving `CelestialSkyAndAuroraDome3D`,
 *    `HeightFogAtmosphereController`, materials, water, and foliage, anchored by a sundial
 *    and wind-vane calibration plinth.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { VoxelCraftGrid, lerpColorHex } from '../core/VoxelCraftKernel.js';
import { createWorldId } from '../core/IdentityIds.js';
import { KineticAndWaterDriver } from '../core/asset_runtime/KineticAndWaterDriver.js';
import { MaterialChannels } from '../core/asset_runtime/MaterialChannels.js';
import {
  SpecialMaterialChannels,
  copyVoxelGeometry,
  resolveMaterialChannel,
} from '../core/asset_runtime/SpecialMaterialChannels.js';
import { surfaceFrame } from '../core/asset_runtime/SurfaceFrame.js';
import { readWaterLayout } from '../core/water/WaterLayout.js';
import { buildSlimeExemplar } from '../core/creature_motion/SlimeExemplar.js';
import { SpatialDomainId } from '../physics/SurfaceTypes.js';
import {
  SHADER_QUALITY_TIERS,
  normalizeShaderQualityTier,
} from '../engine/ShaderQuality.js';
import {
  WATER_MATERIAL_ROLES,
  createWaterShaderFactory,
} from '../engine/shaders/WaterShaderFactory.js';
import {
  CELESTIAL_V18_SKY_PRESETS_12,
  CelestialSkyAndAuroraDome3D,
} from '../engine/CelestialSkyAndAuroraDome3D.js';
import {
  HeightFogAtmosphereController,
  WEATHER_PARTICLE_MODES,
} from '../engine/hybrid/HeightFogAndAtmosphereUpgrade.js';
import {
  compilePlantProfile,
  plantDevelopment,
} from '../world/botany/PlantDevelopment.js';
import { buildPlant } from '../world/botany/PlantStand.js';
import { bindPlantBatch } from '../world/botany/PlantBatch.js';
import { PLANT_BRUSH_CAPACITY } from '../world/botany/PlantWind.js';
import { initShowcaseHeader } from './showcase/ShowcaseNav.js';

export const STAGE_WORLD_ID = createWorldId({ deterministicSeed: 'material-lab-showcase-v1' });
export const STAGE_SEED = 'material-lab-showcase';
export const PLINTH_TOP_Y = 0.24;

export const BAY_POSITIONS = Object.freeze({
  water: -18,
  cloth: -9,
  emissive: 0,
  plants: 9.5,
  sky: 19,
});

export const CAMERA_BAYS = Object.freeze({
  overview: Object.freeze({
    id: 'overview',
    title: '特殊材质与气象定版',
    caption: '全景五湾同场检视 | 真实引擎管线驱动',
    position: Object.freeze([0.5, 15.5, 31.0]),
    target: Object.freeze([0.5, 1.8, 0.0]),
  }),
  water: Object.freeze({
    id: 'water',
    index: '1',
    shortLabel: '水体湾',
    title: '水体湾 (3D Water)',
    caption: 'WaterLayout v2 池/喷/瀑/注 + WaterShaderFactory 开放水槽',
    position: Object.freeze([-14.6, 4.4, 7.6]),
    target: Object.freeze([-18.0, 1.15, 0.3]),
    plaque: Object.freeze([-18.0, 3.6, -1.2]),
  }),
  cloth: Object.freeze({
    id: 'cloth',
    index: '2',
    shortLabel: '布料玻璃湾',
    title: '布料与玻璃湾 (Cloth & Glass)',
    caption: 'cloth_wind 旗/幡/棚联动风速 + glass_window 三档透明度对照',
    position: Object.freeze([-7.2, 3.6, 8.2]),
    target: Object.freeze([-9.0, 1.65, 0.0]),
    plaque: Object.freeze([-9.0, 4.2, -0.4]),
  }),
  emissive: Object.freeze({
    id: 'emissive',
    index: '3',
    shortLabel: '发光史莱姆湾',
    title: '发光与史莱姆湾 (Emissive & Slime)',
    caption: 'SpecialMaterialChannels 别名实测对照 + SlimeExemplar 动态凝胶',
    position: Object.freeze([0.0, 3.1, 7.2]),
    target: Object.freeze([0.0, 1.25, 0.1]),
    plaque: Object.freeze([0.0, 3.55, -0.8]),
  }),
  plants: Object.freeze({
    id: 'plants',
    index: '4',
    shortLabel: '植物对比湾',
    title: '植物对比湾 (Hybrid vs Legacy)',
    caption: '左/中: 混合植物批次与 GPU 压草回弹 | 右: 传统实心体素树',
    position: Object.freeze([10.4, 4.3, 10.6]),
    target: Object.freeze([9.5, 1.9, -0.1]),
    plaque: Object.freeze([9.5, 5.1, -0.4]),
  }),
  sky: Object.freeze({
    id: 'sky',
    index: '5',
    shortLabel: '天空气象湾',
    title: '天空、云雾与气象联动',
    caption: 'SurfaceFrame 统一驱动天空穹顶、高度雾、粒子幕、水体与植被',
    position: Object.freeze([16.0, 3.2, 8.8]),
    target: Object.freeze([15.2, 6.2, -16.0]),
    plaque: Object.freeze([19.0, 4.1, 0.0]),
  }),
});

export const TIME_PRESETS = Object.freeze({
  dawn: Object.freeze({
    id: 'dawn',
    labelZh: '清晨',
    hour: 6.6,
    phase: 'dawn',
    sunDir: Object.freeze([0.84, 0.29, 0.46]),
    keyDir: Object.freeze([0.84, 0.29, 0.46]),
    keyColor: 0xffb884,
    keyIntensity: 2.15,
    hemiSky: 0x9ab8df,
    hemiGround: 0x4b3b30,
    hemiIntensity: 0.72,
    ambientColor: 0x6f7f98,
    ambientIntensity: 0.28,
    rimColor: 0x96c4e6,
    rimIntensity: 0.42,
    exposure: 1.04,
    zenith: 0x2c5686,
    mid: 0x7090b2,
    horizon: 0xdca580,
    ground: 0x3f3630,
    daylightFactor: 0.72,
    twilightStrength: 0.56,
    starStrength: 0.04,
    auroraStrength: 0.0,
    ambientC: 12,
  }),
  noon: Object.freeze({
    id: 'noon',
    labelZh: '正午',
    hour: 12.2,
    phase: 'day',
    sunDir: Object.freeze([0.38, 0.84, 0.39]),
    keyDir: Object.freeze([0.38, 0.84, 0.39]),
    keyColor: 0xfff3dd,
    keyIntensity: 2.75,
    hemiSky: 0xb6daf7,
    hemiGround: 0x665848,
    hemiIntensity: 0.92,
    ambientColor: 0x8fb2d1,
    ambientIntensity: 0.34,
    rimColor: 0x9fd0f2,
    rimIntensity: 0.36,
    exposure: 1.06,
    zenith: 0x2362a8,
    mid: 0x629cd0,
    horizon: 0xb8d7ec,
    ground: 0x5c5144,
    daylightFactor: 1.0,
    twilightStrength: 0.0,
    starStrength: 0.0,
    auroraStrength: 0.0,
    ambientC: 23,
  }),
  dusk: Object.freeze({
    id: 'dusk',
    labelZh: '黄昏',
    hour: 17.9,
    phase: 'dusk',
    sunDir: Object.freeze([-0.86, 0.22, 0.46]),
    keyDir: Object.freeze([-0.86, 0.22, 0.46]),
    keyColor: 0xff9d5c,
    keyIntensity: 2.1,
    hemiSky: 0x7c90bd,
    hemiGround: 0x3b2c26,
    hemiIntensity: 0.62,
    ambientColor: 0x4f5a75,
    ambientIntensity: 0.26,
    rimColor: 0x7fb4d8,
    rimIntensity: 0.45,
    exposure: 1.02,
    zenith: 0x162b47,
    mid: 0x4f5a78,
    horizon: 0xd98454,
    ground: 0x2b231e,
    daylightFactor: 0.56,
    twilightStrength: 0.78,
    starStrength: 0.14,
    auroraStrength: 0.06,
    ambientC: 17,
  }),
  night: Object.freeze({
    id: 'night',
    labelZh: '夜晚',
    hour: 22.5,
    phase: 'night',
    sunDir: Object.freeze([-0.48, -0.34, -0.81]),
    keyDir: Object.freeze([0.46, 0.68, 0.57]),
    keyColor: 0x9ec4f5,
    keyIntensity: 0.92,
    hemiSky: 0x355880,
    hemiGround: 0x151c24,
    hemiIntensity: 0.46,
    ambientColor: 0x20324a,
    ambientIntensity: 0.24,
    rimColor: 0x67a0d6,
    rimIntensity: 0.34,
    exposure: 1.0,
    zenith: 0x071422,
    mid: 0x10253a,
    horizon: 0x1d3a52,
    ground: 0x0c141c,
    daylightFactor: 0.18,
    twilightStrength: 0.05,
    starStrength: 0.96,
    auroraStrength: 0.42,
    ambientC: 8,
  }),
});

export const WEATHER_PRESETS = Object.freeze({
  clear: Object.freeze({
    id: 'clear',
    labelZh: '晴朗',
    v18WeatherId: 'clear_radiant_breeze',
    particleMode: WEATHER_PARTICLE_MODES.NONE,
    particleIntensity: 0.0,
    regionFogPreset: 'morningstar_valley',
    fogDensity: 0.00055,
    fogDensityScale: 0.65,
    rain01: 0.0,
    cloudCover: 0.14,
    hostileGloomMix: 0.0,
    keyScale: 1.0,
    fogTintHex: 0x9ec2dc,
    fogTintMix: 0.15,
    tempOffsetC: 0,
    defaultWindSpeed: 3.5,
    lightning: false,
  }),
  overcast: Object.freeze({
    id: 'overcast',
    labelZh: '多云微雾',
    v18WeatherId: 'dense_valley_spirit_fog',
    particleMode: WEATHER_PARTICLE_MODES.NONE,
    particleIntensity: 0.0,
    regionFogPreset: 'emeraldbough_glade',
    fogDensity: 0.0028,
    fogDensityScale: 1.35,
    rain01: 0.0,
    cloudCover: 0.68,
    hostileGloomMix: 0.04,
    keyScale: 0.72,
    fogTintHex: 0x8ea4b4,
    fogTintMix: 0.55,
    tempOffsetC: -2,
    defaultWindSpeed: 4.0,
    lightning: false,
  }),
  monsoon: Object.freeze({
    id: 'monsoon',
    labelZh: '季风斜雨',
    v18WeatherId: 'monsoon_downpour_storm',
    particleMode: WEATHER_PARTICLE_MODES.RAIN,
    particleIntensity: 0.82,
    regionFogPreset: 'emeraldbough_glade',
    fogDensity: 0.0044,
    fogDensityScale: 1.55,
    rain01: 0.76,
    cloudCover: 0.86,
    hostileGloomMix: 0.24,
    keyScale: 0.54,
    fogTintHex: 0x5d768c,
    fogTintMix: 0.68,
    tempOffsetC: -4,
    defaultWindSpeed: 9.5,
    lightning: false,
  }),
  thunder: Object.freeze({
    id: 'thunder',
    labelZh: '雷暴',
    v18WeatherId: 'thunder_tempest_lightning',
    particleMode: WEATHER_PARTICLE_MODES.RAIN,
    particleIntensity: 1.0,
    regionFogPreset: 'subterranean_mist',
    fogDensity: 0.0062,
    fogDensityScale: 1.9,
    rain01: 1.0,
    cloudCover: 0.96,
    hostileGloomMix: 0.46,
    keyScale: 0.36,
    fogTintHex: 0x3b4d63,
    fogTintMix: 0.78,
    tempOffsetC: -5,
    defaultWindSpeed: 13.0,
    lightning: true,
  }),
  snow: Object.freeze({
    id: 'snow',
    labelZh: '轻雪',
    v18WeatherId: 'winter_snowfall_flurry',
    particleMode: WEATHER_PARTICLE_MODES.SNOW,
    particleIntensity: 0.72,
    regionFogPreset: 'ironthorn_frostpass',
    fogDensity: 0.0038,
    fogDensityScale: 1.45,
    rain01: 0.12,
    cloudCover: 0.58,
    hostileGloomMix: 0.06,
    keyScale: 0.74,
    fogTintHex: 0xbfd0e0,
    fogTintMix: 0.65,
    tempOffsetC: -22,
    defaultWindSpeed: 4.5,
    lightning: false,
  }),
  fog: Object.freeze({
    id: 'fog',
    labelZh: '晨间浓雾',
    v18WeatherId: 'dense_valley_spirit_fog',
    particleMode: WEATHER_PARTICLE_MODES.NONE,
    particleIntensity: 0.0,
    regionFogPreset: 'morningstar_valley',
    fogDensity: 0.011,
    fogDensityScale: 2.4,
    rain01: 0.08,
    cloudCover: 0.44,
    hostileGloomMix: 0.0,
    keyScale: 0.64,
    fogTintHex: 0xc2d4dc,
    fogTintMix: 0.78,
    tempOffsetC: -6,
    defaultWindSpeed: 1.5,
    lightning: false,
  }),
  sakura: Object.freeze({
    id: 'sakura',
    labelZh: '落樱微风',
    v18WeatherId: 'spring_blossom_petal_gust',
    particleMode: WEATHER_PARTICLE_MODES.POLLEN,
    particleIntensity: 0.76,
    regionFogPreset: 'morningstar_valley',
    fogDensity: 0.0014,
    fogDensityScale: 0.9,
    rain01: 0.0,
    cloudCover: 0.22,
    hostileGloomMix: 0.0,
    keyScale: 0.96,
    fogTintHex: 0xdcc6d2,
    fogTintMix: 0.34,
    tempOffsetC: 1,
    defaultWindSpeed: 3.0,
    lightning: false,
  }),
  ember: Object.freeze({
    id: 'ember',
    labelZh: '火山余烬',
    v18WeatherId: 'volcanic_cinder_ashfall',
    particleMode: WEATHER_PARTICLE_MODES.EMBER_ASH,
    particleIntensity: 0.92,
    regionFogPreset: 'copperanvil_forge',
    fogDensity: 0.0068,
    fogDensityScale: 1.85,
    rain01: 0.0,
    cloudCover: 0.78,
    hostileGloomMix: 0.68,
    keyScale: 0.58,
    fogTintHex: 0x6a3c2f,
    fogTintMix: 0.72,
    tempOffsetC: 18,
    defaultWindSpeed: 6.5,
    lightning: false,
  }),
});

export const EMISSIVE_SWATCHES = Object.freeze([
  Object.freeze({
    key: 'emissive_lamp',
    color: 0xffd070,
    label: 'emissive_lamp (未入别名/偏暗对照)',
    warn: true,
  }),
  Object.freeze({
    key: 'emissive_glow',
    color: 0xffd070,
    label: 'emissive_glow',
    warn: false,
  }),
  Object.freeze({
    key: 'emissive_rune',
    color: 0x4cf0e0,
    label: 'emissive_rune',
    warn: false,
  }),
  Object.freeze({
    key: 'emissive_core',
    color: 0xff7c38,
    label: 'emissive_core',
    warn: false,
  }),
  Object.freeze({
    key: 'emissive_gem',
    color: 0xd966ff,
    label: 'emissive_gem',
    warn: false,
  }),
  Object.freeze({
    key: 'metallic_forged',
    color: 0xc4ccd4,
    label: 'metallic_forged',
    warn: false,
  }),
]);

// Known static capability gaps from AtmosphereAndWeather3D (skipped directly to avoid
// its transitive `./hybrid/index.js` -> `PackSources` `import.meta.glob('src/content/packs/**')`).
const KNOWN_ATMOSPHERE_GAPS = Object.freeze([
  Object.freeze({
    id: 'atmosphere_thermal_uniform',
    target: 'AtmosphereAndWeather3D',
    reason: 'no_temperature_grading_uniform',
    source: 'AtmosphereAndWeather3D 静态缺口',
  }),
  Object.freeze({
    id: 'sky_cloud_wind_vector',
    target: 'CelestialSkyAndAuroraDome3D',
    reason: 'no_wind_advection_uniform',
    source: 'AtmosphereAndWeather3D 静态缺口',
  }),
  Object.freeze({
    id: 'sky_dome_secondary_rainbow_toggle',
    target: 'CelestialSkyAndAuroraDome3D',
    reason: 'single_rainbow_veil_uniform',
    source: 'AtmosphereAndWeather3D 静态缺口',
  }),
  Object.freeze({
    id: 'volumetric_curtain_shader_tier',
    target: 'VolumetricWeatherCurtainRenderer3D',
    reason: 'instance_budget_scaling_only',
    source: 'AtmosphereAndWeather3D 静态缺口',
  }),
]);

function normalizeVec3(x, y, z) {
  const len = Math.hypot(x, y, z) || 1;
  return { x: x / len, y: y / len, z: z / len };
}

function hash2i(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/**
 * Builds the canonical `readWaterLayout`-validated v2 water fixture layout for Bay 1:
 * calm lower pool, elevated upper pool, sheet cascade (unit spanXZ), upward jet, and falling pour.
 */
export function buildWaterCalibrationLayout() {
  return readWaterLayout({
    version: 2,
    pools: [
      {
        id: 'lower_pool',
        outlineXZ: [[-1.56, -0.76], [1.56, -0.76], [1.56, 1.16], [-1.56, 1.16]],
        bottomY: 0.4,
        levelY: 0.78,
        rimY: 1.0,
        waveM: 0.022,
      },
      {
        id: 'upper_pool',
        outlineXZ: [[-1.56, -1.26], [-0.44, -1.26], [-0.44, -0.84], [-1.56, -0.84]],
        bottomY: 1.5,
        levelY: 1.68,
        rimY: 1.8,
        waveM: 0.012,
      },
    ],
    flows: [
      {
        id: 'trough_cascade',
        kind: 'cascade',
        source: [-1.0, 1.68, -0.68],
        receiver: 'lower_pool',
        landingXZ: [-1.0, -0.32],
        widthM: 0.72,
        spanXZ: [1, 0],
      },
      {
        id: 'spout_pour',
        kind: 'pour',
        source: [0.15, 1.98, -0.58],
        receiver: 'lower_pool',
        landingXZ: [0.15, -0.05],
        widthM: 0.11,
      },
      {
        id: 'arch_jet',
        kind: 'jet',
        source: [1.05, 1.34, -0.82],
        receiver: 'lower_pool',
        landingXZ: [0.85, 0.42],
        apexY: 2.18,
        widthM: 0.08,
      },
    ],
  });
}

/**
 * Compiles deterministic 3-stage Turn 19 plant development profiles for Bay 4.
 */
export function createCalibrationPlantProfiles() {
  const maple = compilePlantProfile({
    profileId: 'lab_maple_profile',
    version: 1,
    secondsPerAge: 3600,
    form: 'tree',
    stages: [
      {
        minAge: 0,
        heightM: [1.25, 1.45],
        radiusM: [0.46, 0.56],
        firstBranchM: [0.48, 0.62],
        branchCount: [4, 5],
        leafDensity: [0.58, 0.68],
        flex: [0.22, 0.28],
      },
      {
        minAge: 1,
        heightM: [2.55, 2.85],
        radiusM: [0.95, 1.12],
        firstBranchM: [0.92, 1.12],
        branchCount: [7, 9],
        leafDensity: [0.76, 0.86],
        flex: [0.16, 0.2],
      },
      {
        minAge: 2,
        heightM: [4.0, 4.35],
        radiusM: [1.45, 1.68],
        firstBranchM: [1.35, 1.6],
        branchCount: [10, 12],
        leafDensity: [0.88, 0.96],
        flex: [0.12, 0.16],
      },
    ],
  });

  const shrub = compilePlantProfile({
    profileId: 'lab_yarrow_profile',
    version: 1,
    secondsPerAge: 3600,
    form: 'shrub',
    stages: [
      {
        minAge: 0,
        heightM: [0.24, 0.34],
        radiusM: [0.18, 0.24],
        branchCount: [4, 6],
        leafDensity: [0.55, 0.7],
        flex: [0.68, 0.88],
      },
      {
        minAge: 1,
        heightM: [0.44, 0.58],
        radiusM: [0.28, 0.36],
        branchCount: [7, 9],
        leafDensity: [0.74, 0.88],
        flex: [0.62, 0.86],
      },
      {
        minAge: 2,
        heightM: [0.64, 0.82],
        radiusM: [0.36, 0.46],
        branchCount: [9, 12],
        leafDensity: [0.84, 0.96],
        flex: [0.58, 0.84],
      },
    ],
  });

  const reed = compilePlantProfile({
    profileId: 'lab_cattail_profile',
    version: 1,
    secondsPerAge: 3600,
    form: 'reed',
    stages: [
      {
        minAge: 0,
        heightM: [0.5, 0.72],
        radiusM: [0.32, 0.42],
        branchCount: [7, 10],
        leafDensity: [0.68, 0.82],
        flex: [0.72, 0.94],
      },
      {
        minAge: 1,
        heightM: [0.92, 1.18],
        radiusM: [0.46, 0.58],
        branchCount: [10, 14],
        leafDensity: [0.78, 0.92],
        flex: [0.68, 0.92],
      },
      {
        minAge: 2,
        heightM: [1.3, 1.62],
        radiusM: [0.58, 0.72],
        branchCount: [13, 17],
        leafDensity: [0.86, 0.98],
        flex: [0.64, 0.9],
      },
    ],
  });

  return Object.freeze({ maple, shrub, reed });
}

/**
 * Constructs a canonical frozen `SurfaceFrame` input for all engine consumers.
 */
export function buildSurfaceFrameInput({
  tick,
  simMs,
  paused,
  timePreset,
  weatherPreset,
  tier,
  windSpeed,
  windDirDeg,
}) {
  const rad = (windDirDeg * Math.PI) / 180;
  const wx = Math.cos(rad) * windSpeed;
  const wz = Math.sin(rad) * windSpeed;
  const sun = normalizeVec3(timePreset.sunDir[0], timePreset.sunDir[1], timePreset.sunDir[2]);
  return surfaceFrame({
    frame: {
      worldId: STAGE_WORLD_ID,
      authority: 'solo',
      tick: Math.max(0, Math.floor(tick)),
      gameSec: Math.max(0, simMs / 1000),
      simMs: Math.max(0, simMs),
      round: 0,
      paused: Boolean(paused),
      phase: timePreset.phase,
      hour: timePreset.hour,
    },
    sample: {
      ambientC: timePreset.ambientC + weatherPreset.tempOffsetC,
      rain01: weatherPreset.rain01,
      shelter01: 0,
      wind: { x: wx, z: wz },
      heatC: weatherPreset.id === 'ember' ? 14 : 0,
    },
    tier: normalizeShaderQualityTier(tier),
    sunDirection: sun,
  });
}

function buildWaterBasinGrid() {
  const grid = new VoxelCraftGrid(40, 28, 32, {
    voxelSizeMeters: 0.1,
    materialKeys: ['opaque_voxel', 'metallic_forged'],
  });
  const stoneLight = 0xc9bfa8;
  const stoneMid = 0xa89d89;
  const stoneDark = 0x7f7769;
  const stoneWet = 0x5c696b;
  const bronze = 0xa98249;

  // Full base course at y=0..3 so tight pivot matches exact grid center (x in [-2, 2], z in [-1.6, 1.6])
  for (let y = 0; y <= 3; y += 1) {
    for (let z = 0; z < 32; z += 1) {
      for (let x = 0; x < 40; x += 1) {
        const isEdge = x <= 1 || x >= 38 || z <= 1 || z >= 30;
        const inCavity = x >= 4 && x <= 35 && z >= 8 && z <= 27 && y === 3;
        const col = inCavity ? ((x + z) % 2 === 0 ? stoneWet : 0x4f5c5e) : isEdge ? stoneDark : stoneMid;
        grid.set(x, y, z, col, 'opaque_voxel');
      }
    }
  }

  // Lower main basin perimeter walls (y=4..9 -> top y=1.00m)
  for (let y = 4; y <= 9; y += 1) {
    for (let z = 0; z < 30; z += 1) {
      for (let x = 2; x <= 37; x += 1) {
        const inLower = x >= 4 && x <= 35 && z >= 8 && z <= 27;
        if (inLower) continue;
        const isRim = y === 9;
        const col = isRim ? stoneLight : (x + y + z) % 4 === 0 ? stoneDark : stoneMid;
        grid.set(x, y, z, col, 'opaque_voxel');
      }
    }
  }

  // Upper cascade reservoir on back-left (vx=2..17, vz=1..8, floor top 1.50m, rim top 1.80m)
  for (let y = 10; y <= 17; y += 1) {
    for (let z = 1; z <= 8; z += 1) {
      for (let x = 2; x <= 17; x += 1) {
        const inUpper = y >= 15 && x >= 4 && x <= 15 && z >= 3 && z <= 7;
        const inLipNotch = y >= 16 && x >= 6 && x <= 13 && z === 8;
        if (inUpper || inLipNotch) continue;
        const isBed = y === 14 && x >= 4 && x <= 15 && z >= 3 && z <= 7;
        const col = isBed ? stoneWet : y === 17 ? stoneLight : y % 3 === 0 ? stoneDark : stoneMid;
        grid.set(x, y, z, col, 'opaque_voxel');
      }
    }
  }
  // Bronze sill plate under cascade lip
  grid.box(6, 15, 8, 13, 15, 9, bronze, 'metallic_forged');

  // Center bronze-spout pour pier (vx=19..23, vz=2..7, y=10..23)
  for (let y = 10; y <= 23; y += 1) {
    for (let z = 2; z <= 7; z += 1) {
      for (let x = 19; x <= 23; x += 1) {
        const isCap = y === 23 || y === 10;
        grid.set(x, y, z, isCap ? stoneLight : stoneMid, 'opaque_voxel');
      }
    }
  }
  grid.box(18, 24, 1, 24, 24, 8, stoneLight, 'opaque_voxel');
  grid.box(21, 19, 7, 21, 19, 9, bronze, 'metallic_forged');
  grid.box(20, 19, 7, 22, 20, 7, bronze, 'metallic_forged');

  // Right jet nozzle pedestal (vx=28..32, vz=4..7, y=10..12)
  grid.box(28, 10, 4, 32, 11, 7, stoneMid, 'opaque_voxel');
  grid.box(27, 12, 3, 33, 12, 8, stoneLight, 'opaque_voxel');
  grid.box(30, 13, 6, 30, 13, 7, bronze, 'metallic_forged');

  return grid;
}

function buildChannelTroughGrid() {
  const grid = new VoxelCraftGrid(44, 7, 22, {
    voxelSizeMeters: 0.1,
    materialKeys: ['opaque_voxel'],
  });
  for (let y = 0; y < 7; y += 1) {
    for (let z = 0; z < 22; z += 1) {
      for (let x = 0; x < 44; x += 1) {
        const inner = x >= 2 && x <= 41 && z >= 2 && z <= 19;
        if (inner && y >= 2) continue;
        if (inner && y === 1) {
          const edgeDist = Math.min(x - 2, 41 - x, z - 2, 19 - z);
          const col = edgeDist <= 2 ? 0x8b8677 : (x + z) % 2 === 0 ? 0x3b4d52 : 0x2e3f45;
          grid.set(x, y, z, col, 'opaque_voxel');
        } else {
          grid.set(x, y, z, y === 6 ? 0xc7bca6 : 0x8e8679, 'opaque_voxel');
        }
      }
    }
  }
  return grid;
}

function buildClothRigGrid() {
  const grid = new VoxelCraftGrid(36, 34, 30, {
    voxelSizeMeters: 0.1,
    materialKeys: ['opaque_voxel', 'metallic_forged'],
  });
  const wood = 0x6b4b32;
  const woodDark = 0x4f3522;
  const stone = 0x9c9282;
  const iron = 0x4a5258;

  // Full thin base anchor slab? Keep small stone plinth sockets at exact corners so bounds match
  grid.box(0, 0, 0, 35, 0, 29, 0x7c7870, 'opaque_voxel');

  // Vertical banner gallows frame (left back: centered around vx=9 -> local x=-0.90)
  grid.box(7, 1, 10, 11, 2, 13, stone, 'opaque_voxel');
  grid.box(9, 2, 11, 9, 30, 11, wood, 'opaque_voxel');
  grid.box(4, 29, 11, 14, 29, 12, woodDark, 'opaque_voxel');
  grid.set(4, 29, 12, iron, 'metallic_forged');
  grid.set(14, 29, 12, iron, 'metallic_forged');

  // Flagpole for pennant (center-right back: vx=19 -> local x=+0.10)
  grid.box(17, 1, 10, 21, 2, 13, stone, 'opaque_voxel');
  grid.box(19, 2, 11, 19, 32, 11, wood, 'opaque_voxel');
  grid.set(19, 33, 11, 0xc79c52, 'metallic_forged');

  // Sloped awning two-post stall pergola (front: vx=6 and vx=28, vz=18)
  grid.box(5, 1, 17, 7, 2, 19, stone, 'opaque_voxel');
  grid.box(27, 1, 17, 29, 2, 19, stone, 'opaque_voxel');
  grid.box(6, 2, 18, 6, 25, 18, woodDark, 'opaque_voxel');
  grid.box(28, 2, 18, 28, 25, 18, woodDark, 'opaque_voxel');
  grid.box(5, 25, 18, 29, 25, 18, wood, 'opaque_voxel');

  return grid;
}

function buildGlassBackdropGrid() {
  const grid = new VoxelCraftGrid(36, 28, 12, {
    voxelSizeMeters: 0.1,
    materialKeys: ['opaque_voxel'],
  });
  const ivory = 0xf0e8d8;
  const charcoal = 0x1d2b34;
  const accent = 0xb94d34;
  const frame = 0x9c9282;

  // Base footprint for exact centering
  grid.box(0, 0, 0, 35, 1, 11, 0x7c7870, 'opaque_voxel');

  // High-contrast checkered backdrop wall at back (vz=2..3)
  for (let y = 2; y <= 24; y += 1) {
    for (let x = 2; x <= 33; x += 1) {
      const cx = Math.floor((x - 2) / 3);
      const cy = Math.floor((y - 2) / 3);
      const col = (cx + cy) % 2 === 0 ? ivory : (cx % 4 === 1 && cy % 3 === 1 ? accent : charcoal);
      grid.set(x, y, 2, col, 'opaque_voxel');
      grid.set(x, y, 3, col, 'opaque_voxel');
    }
  }

  // Three window mullion stone frames in front (vz=8..9)
  const pillars = [2, 3, 12, 13, 22, 23, 32, 33];
  for (let y = 2; y <= 22; y += 1) {
    for (const px of pillars) {
      grid.set(px, y, 8, frame, 'opaque_voxel');
      grid.set(px, y, 9, frame, 'opaque_voxel');
    }
  }
  grid.box(2, 2, 8, 33, 5, 9, frame, 'opaque_voxel');
  grid.box(1, 22, 7, 34, 24, 10, 0xc4b9a3, 'opaque_voxel');

  return grid;
}

function buildSwatchBlockGrid(materialKey, hexColor) {
  const grid = new VoxelCraftGrid(9, 12, 9, {
    voxelSizeMeters: 0.08,
    materialKeys: ['opaque_voxel', materialKey],
  });
  const baseDark = 0x3b444a;
  const baseMid = 0x5c666d;
  // Pedestal base (y=0..4)
  grid.box(0, 0, 0, 8, 1, 8, baseDark, 'opaque_voxel');
  grid.box(1, 2, 1, 7, 3, 7, baseMid, 'opaque_voxel');
  // Core specimen cube (y=4..10) with chamfered top
  grid.box(1, 4, 1, 7, 9, 7, hexColor, materialKey);
  grid.box(2, 10, 2, 6, 10, 6, hexColor, materialKey);
  return grid;
}

function buildLegacySolidTreeGrid() {
  const grid = new VoxelCraftGrid(38, 46, 38, {
    voxelSizeMeters: 0.1,
    materialKeys: ['opaque_voxel'],
  });
  const cx = 19;
  const cz = 19;

  // Planter curb & soil bed
  for (let y = 0; y <= 4; y += 1) {
    for (let z = 10; z <= 28; z += 1) {
      for (let x = 10; x <= 28; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const oct = Math.max(dx, dz, (dx + dz) * 0.72);
        if (oct <= 8.8 && oct >= 6.8) {
          grid.set(x, y, z, y === 4 ? 0xc4b8a1 : 0x918879, 'opaque_voxel');
        } else if (oct < 6.8 && y <= 3) {
          grid.set(x, y, z, 0x4a392a, 'opaque_voxel');
        }
      }
    }
  }

  const barkCol = (_x, y, _z, t) =>
    lerpColorHex(0x4b3829, 0x705742, Math.min(1, t * 0.65 + (y % 3 === 0 ? 0.12 : 0)));

  grid.sculptTaperedSpine(
    [
      { x: cx - 1.5, y: 3, z: cz + 1.0, rx: 1.8, ry: 1.5, rz: 1.8 },
      { x: cx, y: 12, z: cz, rx: 1.7, ry: 1.7, rz: 1.7 },
      { x: cx - 0.6, y: 22, z: cz - 0.5, rx: 1.3, ry: 1.3, rz: 1.3 },
      { x: cx - 1.2, y: 30, z: cz - 1.0, rx: 0.9, ry: 0.9, rz: 0.9 },
    ],
    { matKey: 'opaque_voxel', stepsPerSeg: 10, colorFn: barkCol }
  );
  grid.sculptTaperedSpine(
    [
      { x: cx, y: 16, z: cz, rx: 1.2 },
      { x: cx + 6.0, y: 23, z: cz + 2.5, rx: 0.85 },
    ],
    { matKey: 'opaque_voxel', stepsPerSeg: 8, colorFn: barkCol }
  );
  grid.sculptTaperedSpine(
    [
      { x: cx - 0.4, y: 18, z: cz, rx: 1.1 },
      { x: cx - 6.0, y: 25, z: cz - 2.0, rx: 0.8 },
    ],
    { matKey: 'opaque_voxel', stepsPerSeg: 8, colorFn: barkCol }
  );

  grid.sculptLayeredCanopy(cx - 1, 34, cz - 1, 10.5, 7.2, 10.0, {
    seed: 29,
    matKey: 'opaque_voxel',
    baseColor: 0x4e7946,
    highlightColor: 0x87a55b,
    shadowColor: 0x2b4b31,
    accentColor: 0xc98a49,
    clusters: 7,
  });
  grid.sculptLayeredCanopy(cx + 6, 26, cz + 3, 6.8, 4.8, 6.4, {
    seed: 53,
    matKey: 'opaque_voxel',
    baseColor: 0x55804a,
    highlightColor: 0x8fa95d,
    shadowColor: 0x2e4e34,
    accentColor: 0xc88446,
    clusters: 5,
  });
  grid.pruneFloatingVoxels({ policy: 'ground' });
  return grid;
}

function buildSkySundialGrid() {
  const grid = new VoxelCraftGrid(24, 30, 24, {
    voxelSizeMeters: 0.1,
    materialKeys: ['opaque_voxel', 'metallic_forged'],
  });
  const cx = 11.5;
  const cz = 11.5;
  for (let y = 0; y <= 3; y += 1) {
    const r = y <= 1 ? 10.5 : 8.5;
    for (let z = 0; z < 24; z += 1) {
      for (let x = 0; x < 24; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const oct = Math.max(dx, dz, (dx + dz) * 0.72);
        if (oct <= r) {
          const checker = (Math.floor(x / 2) + Math.floor(z / 2)) % 2 === 0;
          grid.set(x, y, z, y === 3 ? (checker ? 0xd9d2c3 : 0x586268) : 0x9b9282, 'opaque_voxel');
        }
      }
    }
  }
  // Obelisk gnomon column
  for (let y = 4; y <= 24; y += 1) {
    const half = y < 10 ? 2 : y < 20 ? 1 : 0;
    grid.box(11 - half, y, 11 - half, 12 + half, y, 12 + half, y % 5 === 0 ? 0x7e7668 : 0xcbc2b0, 'opaque_voxel');
  }
  grid.box(11, 25, 11, 12, 26, 12, 0xc79c52, 'metallic_forged');
  return grid;
}

function buildStageFloorGeometry(width, depth, tileSize = 1.0) {
  const segX = Math.max(4, Math.round(width / tileSize));
  const segZ = Math.max(4, Math.round(depth / tileSize));
  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);
  const nonIdx = geo.toNonIndexed();
  geo.dispose();
  const pos = nonIdx.getAttribute('position');
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i += 6) {
    let mx = 0;
    let mz = 0;
    for (let k = 0; k < 6; k += 1) {
      mx += pos.getX(i + k);
      mz += pos.getZ(i + k);
    }
    mx /= 6;
    mz /= 6;
    const tx = Math.floor(mx / tileSize);
    const tz = Math.floor(mz / tileSize);
    const border = Math.abs(mx) > width * 0.5 - 1.1 || Math.abs(mz) > depth * 0.5 - 1.1;
    const h = hash2i(tx, tz, 41);
    const hex = border ? 0x4c5860 : h < 0.3 ? 0x938d82 : h < 0.65 ? 0xa39b8e : 0xb0a695;
    c.setHex(hex);
    for (let k = 0; k < 6; k += 1) {
      colors[(i + k) * 3] = c.r;
      colors[(i + k) * 3 + 1] = c.g;
      colors[(i + k) * 3 + 2] = c.b;
    }
  }
  nonIdx.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  nonIdx.computeVertexNormals();
  return nonIdx;
}

function createColoredBoxGeometry(w, h, d, hexColor) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const count = geo.getAttribute('position').count;
  const col = new THREE.Color(hexColor);
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    arr[i * 3] = col.r;
    arr[i * 3 + 1] = col.g;
    arr[i * 3 + 2] = col.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}

function syncRangeCssVars(input) {
  if (!input) return;
  input.style.setProperty('--attr-min', input.min || '0');
  input.style.setProperty('--attr-max', input.max || '100');
  input.style.setProperty('--control-value', input.value || '0');
}

function createGradientEnvScene() {
  const scene = new THREE.Scene();
  const geo = new THREE.BoxGeometry(20, 20, 20, 6, 6, 6);
  const count = geo.getAttribute('position').count;
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.BackSide,
  });
  scene.add(new THREE.Mesh(geo, mat));
  return { scene, geo, mat };
}

function paintGradientEnv(geo, zenithHex, horizonHex, groundHex) {
  const pos = geo.getAttribute('position');
  const col = geo.getAttribute('color');
  const cZen = new THREE.Color(zenithHex);
  const cHor = new THREE.Color(horizonHex);
  const cGnd = new THREE.Color(groundHex);
  const scratch = new THREE.Color();
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ny = y / (Math.hypot(x, y, z) || 1);
    if (ny >= 0) {
      scratch.copy(cHor).lerp(cZen, THREE.MathUtils.smoothstep(ny, 0, 0.78));
    } else {
      scratch.copy(cHor).lerp(cGnd, THREE.MathUtils.smoothstep(-ny, 0, 0.65));
    }
    col.setXYZ(i, scratch.r, scratch.g, scratch.b);
  }
  col.needsUpdate = true;
}

export class MaterialLabApp {
  constructor(options = {}) {
    this.canvasHost = options.canvasHost || document.getElementById('canvas-host');
    this.activeBayId = 'overview';
    this.timeId = 'noon';
    this.weatherId = 'clear';
    this.tier = SHADER_QUALITY_TIERS.MEDIUM;
    this.windSpeed = WEATHER_PRESETS.clear.defaultWindSpeed;
    this.windDirDeg = 35;
    this.plantGrowth = 0.55;
    this.walkthroughActive = false;
    this.paused = false;
    this.tabHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;

    this._disposed = false;
    this._rafId = 0;
    this._lastFrameMs = 0;
    this._simMs = 0;
    this._tick = 0;
    this._walkPhase = 0;
    this._fpsFrames = 0;
    this._fpsWindowMs = 0;
    this._fpsValue = 60;
    this._lastHudMs = 0;
    this._lastPlantGrowthKey = '';
    this._reducedMotion = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

    this._ownedGeometries = [];
    this._ownedMaterials = [];
    this._bindingReports = [];
    this._fixtureWaterBinding = null;
    this._fixtureWaterGroup = null;
    this._openWaterMesh = null;
    this._slime = null;
    this._plantBatch = null;
    this._plantRoot = null;
    this._plantProfiles = null;
    this._plantError = null;
    this._legacyTreeStats = { meshes: 0, triangles: 0 };
    this._walkerGroup = null;
    this._windVanePivot = null;
    this._projectedItems = [];
    this._projScratch = new THREE.Vector3();
    this._camLerp = null;
    this._envTarget = null;
    this._atmoScratch = {
      effectiveTier: this.tier,
      fogDensity: 0.00055,
      hostileGloom: 0,
      sunColor: new THREE.Color(),
      skyColor: new THREE.Color(),
      fogColor: new THREE.Color(),
    };
    this._windVecScratch = new THREE.Vector3();
    this._sunDirScratch = new THREE.Vector3();

    this._initHeader();
    if (!this._initRenderer()) return;
    this._initLightingAndSky();
    this._initChannels();
    this._buildStage();
    this._buildBay1Water();
    this._buildBay2ClothAndGlass();
    this._buildBay3EmissiveAndSlime();
    this._buildBay4Plants();
    this._buildBay5SkyPavilion();
    this._bindUi();
    this._applyAtmosphereAndLighting(true);
    this._updateCapabilityGapsUi();
    this._updatePlantReadout();
    this._syncAllUi();
    this._startLoop();
  }

  _initHeader() {
    if (typeof document !== 'undefined') {
      initShowcaseHeader({
        getRenderer: () => this.renderer || null,
      });
    }
  }

  _initRenderer() {
    try {
      const width = Math.max(1, this.canvasHost.clientWidth || window.innerWidth || 1);
      const height = Math.max(1, this.canvasHost.clientHeight || window.innerHeight || 1);
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
      const safeDpr = Math.min(typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1, 2);
      this.renderer.setPixelRatio(safeDpr);
      this.renderer.setSize(width, height, false);
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = TIME_PRESETS.noon.exposure;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.canvasHost.appendChild(this.renderer.domElement);

      this.hasStandardDerivatives = this.renderer.capabilities.isWebGL2 !== false ||
        Boolean(this.renderer.extensions?.has?.('OES_standard_derivatives'));

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(TIME_PRESETS.noon.horizon);
      this.scene.fog = new THREE.FogExp2(TIME_PRESETS.noon.horizon, WEATHER_PRESETS.clear.fogDensity);

      this.camera = new THREE.PerspectiveCamera(44, width / height, 0.15, 650);
      this.camera.position.set(...CAMERA_BAYS.overview.position);

      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.07;
      this.controls.rotateSpeed = 0.72;
      this.controls.zoomSpeed = 0.9;
      this.controls.minDistance = 2.6;
      this.controls.maxDistance = 68;
      this.controls.maxPolarAngle = Math.PI * 0.49;
      this.controls.target.set(...CAMERA_BAYS.overview.target);
      this.controls.update();
      this.controls.addEventListener('start', () => {
        this._camLerp = null;
      });

      this.pmrem = new THREE.PMREMGenerator(this.renderer);
      this.envKit = createGradientEnvScene();
      return true;
    } catch (err) {
      const fatal = document.getElementById('ml-fatal');
      const msg = document.getElementById('ml-fatal-msg');
      if (msg) msg.textContent = err?.message || 'WebGL 初始化失败。';
      if (fatal) fatal.hidden = false;
      return false;
    }
  }

  _initLightingAndSky() {
    this.keyLight = new THREE.DirectionalLight(TIME_PRESETS.noon.keyColor, TIME_PRESETS.noon.keyIntensity);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 110;
    this.keyLight.shadow.camera.left = -30;
    this.keyLight.shadow.camera.right = 30;
    this.keyLight.shadow.camera.top = 18;
    this.keyLight.shadow.camera.bottom = -18;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.03;
    this.scene.add(this.keyLight);

    this.hemiLight = new THREE.HemisphereLight(
      TIME_PRESETS.noon.hemiSky,
      TIME_PRESETS.noon.hemiGround,
      TIME_PRESETS.noon.hemiIntensity
    );
    this.scene.add(this.hemiLight);

    this.ambientLight = new THREE.AmbientLight(
      TIME_PRESETS.noon.ambientColor,
      TIME_PRESETS.noon.ambientIntensity
    );
    this.scene.add(this.ambientLight);

    this.rimLight = new THREE.DirectionalLight(TIME_PRESETS.noon.rimColor, TIME_PRESETS.noon.rimIntensity);
    this.rimLight.position.set(-18, 24, -22);
    this.scene.add(this.rimLight);

    this.skyDome = new CelestialSkyAndAuroraDome3D({
      scene: this.scene,
      qualityTier: this.tier,
      capabilities: { standardDerivatives: this.hasStandardDerivatives },
    });

    this.heightFog = new HeightFogAtmosphereController({
      tier: this.tier,
      regionPreset: WEATHER_PRESETS.clear.regionFogPreset,
      weatherMode: WEATHER_PRESETS.clear.particleMode,
      weatherIntensity: WEATHER_PRESETS.clear.particleIntensity,
    });
    this.scene.add(this.heightFog.root);
  }

  _initChannels() {
    this.baseChannels = new MaterialChannels();
    this.specialChannels = new SpecialMaterialChannels({ base: this.baseChannels });
    this.driver = new KineticAndWaterDriver(this.baseChannels);
    this.waterFactory = createWaterShaderFactory();
  }

  _addVoxelGrid(grid, parent, namePrefix) {
    const meshed = grid.meshWithBakedAO({
      aoStrength: 0.9,
      heightGroundShade: 0.1,
      pivotOrigin: 'feet_bottom_center',
    });
    const group = new THREE.Group();
    group.name = namePrefix;
    let meshes = 0;
    let triangles = 0;
    for (const buf of meshed.buffers || []) {
      const geo = copyVoxelGeometry(buf);
      this._ownedGeometries.push(geo);
      const mesh = new THREE.Mesh(geo);
      mesh.name = `${namePrefix}_${buf.materialKey || 'opaque'}`;
      const report = this.specialChannels.bind(mesh, buf.materialKey || 'opaque_voxel');
      this._bindingReports.push({ mesh: mesh.name, key: buf.materialKey, report });
      group.add(mesh);
      meshes += 1;
      triangles += geo.index ? Math.round(geo.index.count / 3) : Math.round((geo.attributes.position?.count || 0) / 3);
    }
    parent.add(group);
    return { group, meshes, triangles };
  }

  _buildStage() {
    this.stageRoot = new THREE.Group();
    this.stageRoot.name = 'material_lab_stage';
    this.scene.add(this.stageRoot);

    const floorGeo = buildStageFloorGeometry(54, 22, 1.0);
    this._ownedGeometries.push(floorGeo);
    const floorMat = this.specialChannels.get('opaque_voxel');
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.receiveShadow = true;
    floorMesh.name = 'stage_floor';
    this.stageRoot.add(floorMesh);

    const plinthSpecs = [
      { id: 'water', x: BAY_POSITIONS.water, w: 7.4, d: 8.6 },
      { id: 'cloth', x: BAY_POSITIONS.cloth, w: 8.2, d: 7.4 },
      { id: 'emissive', x: BAY_POSITIONS.emissive, w: 7.4, d: 6.4 },
      { id: 'plants', x: BAY_POSITIONS.plants, w: 9.2, d: 7.8 },
      { id: 'sky', x: BAY_POSITIONS.sky, w: 7.0, d: 7.0 },
    ];
    for (const spec of plinthSpecs) {
      const geo = createColoredBoxGeometry(spec.w, PLINTH_TOP_Y, spec.d, 0x6f797e);
      this._ownedGeometries.push(geo);
      const mesh = new THREE.Mesh(geo, floorMat);
      mesh.position.set(spec.x, PLINTH_TOP_Y * 0.5, 0);
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      mesh.name = `plinth_${spec.id}`;
      this.stageRoot.add(mesh);

      const trimGeo = createColoredBoxGeometry(spec.w + 0.24, 0.08, spec.d + 0.24, 0x3b4850);
      this._ownedGeometries.push(trimGeo);
      const trim = new THREE.Mesh(trimGeo, floorMat);
      trim.position.set(spec.x, 0.04, 0);
      trim.receiveShadow = true;
      this.stageRoot.add(trim);
    }

    // Subtle distance marker pillars around horizon so height fog reads clearly
    for (let i = -3; i <= 3; i += 1) {
      const h = 4 + (Math.abs(i) % 3) * 2.5;
      const pGeo = createColoredBoxGeometry(1.4, h, 1.4, 0x5c6b74);
      this._ownedGeometries.push(pGeo);
      const pillar = new THREE.Mesh(pGeo, floorMat);
      pillar.position.set(i * 11, h * 0.5, -24 - Math.abs(i) * 4);
      pillar.receiveShadow = true;
      this.stageRoot.add(pillar);
    }
  }

  _buildBay1Water() {
    const bay = new THREE.Group();
    bay.name = 'bay1_water';
    bay.position.set(BAY_POSITIONS.water, PLINTH_TOP_Y, 0);
    this.stageRoot.add(bay);

    const basin = this._addVoxelGrid(buildWaterBasinGrid(), bay, 'water_basin');
    basin.group.position.set(0, 0, -1.25);
    this._fixtureWaterGroup = basin.group;
    this._waterLayout = buildWaterCalibrationLayout();
    this._rebindFixtureWater();

    // Adjacent open-water channel slab powered by WaterShaderFactory
    const trough = this._addVoxelGrid(buildChannelTroughGrid(), bay, 'open_water_trough');
    trough.group.position.set(0, 0, 2.2);

    const w = 3.96;
    const d = 1.76;
    const geo = new THREE.PlaneGeometry(w, d, 28, 14);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.getAttribute('position');
    const depths = new Float32Array(pos.count);
    const weights = new Float32Array(pos.count * 4);
    for (let i = 0; i < pos.count; i += 1) {
      const lx = pos.getX(i);
      const lz = pos.getZ(i);
      const edge = Math.min(w * 0.5 - Math.abs(lx), d * 0.5 - Math.abs(lz));
      depths[i] = THREE.MathUtils.clamp(0.1 + edge * 1.15, 0.08, 1.15);
      weights[i * 4 + 2] = 1.0;
    }
    geo.setAttribute('aWaterDepth', new THREE.BufferAttribute(depths, 1));
    geo.setAttribute('aWaterDomainWeights', new THREE.BufferAttribute(weights, 4));
    this._ownedGeometries.push(geo);

    const mat = this._getOpenWaterMaterial();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'open_water_surface';
    mesh.position.set(0, 0.54, 2.2);
    mesh.renderOrder = 2;
    bay.add(mesh);
    this._openWaterMesh = mesh;

    this._registerDetailTag('FixtureWater (pool/jet/cascade/pour)', [BAY_POSITIONS.water, PLINTH_TOP_Y + 2.65, -1.25], 'water');
    this._registerDetailTag('WaterShaderFactory 开放水槽', [BAY_POSITIONS.water, PLINTH_TOP_Y + 1.05, 2.2], 'water');
  }

  _getOpenWaterMaterial() {
    return this.waterFactory.getWaterMaterial(this.tier, {
      materialRole: WATER_MATERIAL_ROLES.RIVER_SURFACE,
      shallowColor: '#4fb8b0',
      midColor: '#1f7a8c',
      deepColor: '#0d3b56',
      foamColor: '#dff2f8',
      flowSpeed: 0.85,
      opacity: 0.88,
    });
  }

  _rebindFixtureWater() {
    if (this._fixtureWaterBinding) {
      this._fixtureWaterBinding.dispose();
      this._fixtureWaterBinding = null;
    }
    if (!this._fixtureWaterGroup || !this._waterLayout) return;
    this._fixtureWaterBinding = this.driver.bind(
      this._fixtureWaterGroup,
      { waterLayout: this._waterLayout },
      { tier: this.tier }
    );
  }

  _buildBay2ClothAndGlass() {
    const bay = new THREE.Group();
    bay.name = 'bay2_cloth_glass';
    bay.position.set(BAY_POSITIONS.cloth, PLINTH_TOP_Y, 0);
    this.stageRoot.add(bay);

    const clothRig = this._addVoxelGrid(buildClothRigGrid(), bay, 'cloth_rig');
    clothRig.group.position.set(-1.95, 0, 0.15);
    this.driver.bind(clothRig.group, {
      clothParts: [
        {
          id: 'banner_tall',
          position: [-0.85, 1.98, -0.2],
          size: [0.92, 1.72],
          rotation: [0, 0, 0],
          pin: 'top',
          tint: 0xb9482e,
          amplitude: 0.18,
          phase: 0.0,
        },
        {
          id: 'pennant_pole',
          position: [0.85, 2.72, -0.35],
          size: [1.38, 0.56],
          rotation: [0, 0, 0],
          pin: 'left',
          tint: 0x1b747c,
          amplitude: 0.22,
          phase: 1.15,
        },
        {
          id: 'market_awning',
          position: [-0.05, 2.07, 0.7],
          size: [2.12, 1.18],
          rotation: [-0.62, 0, 0],
          pin: 'top',
          tint: 0xe2a756,
          amplitude: 0.11,
          phase: 2.1,
        },
      ],
    });

    const glassRig = this._addVoxelGrid(buildGlassBackdropGrid(), bay, 'glass_rig');
    glassRig.group.position.set(1.9, 0, -0.35);
    this.driver.bind(glassRig.group, {
      glassPanes: [
        {
          id: 'glass_clear_25',
          position: [-1.0, 1.4, 0.28],
          size: [0.84, 1.56],
          rotation: [0, 0, 0],
          opacity: 0.25,
          tint: 0xe6f4ff,
        },
        {
          id: 'glass_amber_50',
          position: [0.0, 1.4, 0.28],
          size: [0.84, 1.56],
          rotation: [0, 0, 0],
          opacity: 0.5,
          tint: 0xf0a848,
        },
        {
          id: 'glass_teal_75',
          position: [1.0, 1.4, 0.28],
          size: [0.84, 1.56],
          rotation: [0, 0, 0],
          opacity: 0.75,
          tint: 0x2c9ea0,
        },
      ],
    });

    this._registerDetailTag('垂幡 pin:top', [BAY_POSITIONS.cloth - 2.8, PLINTH_TOP_Y + 3.15, -0.05], 'cloth');
    this._registerDetailTag('旗帜 pin:left', [BAY_POSITIONS.cloth - 1.05, PLINTH_TOP_Y + 3.35, -0.05], 'cloth');
    this._registerDetailTag('斜棚 awning', [BAY_POSITIONS.cloth - 2.0, PLINTH_TOP_Y + 2.65, 1.15], 'cloth');
    this._registerDetailTag('清透 0.25', [BAY_POSITIONS.cloth + 0.9, PLINTH_TOP_Y + 2.6, -0.05], 'cloth');
    this._registerDetailTag('琥珀 0.50', [BAY_POSITIONS.cloth + 1.9, PLINTH_TOP_Y + 2.6, -0.05], 'cloth');
    this._registerDetailTag('青绿 0.75', [BAY_POSITIONS.cloth + 2.9, PLINTH_TOP_Y + 2.6, -0.05], 'cloth');
  }

  _buildBay3EmissiveAndSlime() {
    const bay = new THREE.Group();
    bay.name = 'bay3_emissive_slime';
    bay.position.set(BAY_POSITIONS.emissive, PLINTH_TOP_Y, 0);
    this.stageRoot.add(bay);

    // Dark matte backing wall behind swatches so emissive contrast reads at noon and night
    const wallGeo = createColoredBoxGeometry(6.2, 2.35, 0.28, 0x1d262c);
    this._ownedGeometries.push(wallGeo);
    const wall = new THREE.Mesh(wallGeo, this.specialChannels.get('opaque_voxel'));
    wall.position.set(0, 1.175, -1.65);
    wall.receiveShadow = true;
    wall.castShadow = true;
    bay.add(wall);

    const spacing = 0.96;
    const startX = -((EMISSIVE_SWATCHES.length - 1) * spacing) * 0.5;
    EMISSIVE_SWATCHES.forEach((swatch, idx) => {
      const sx = startX + idx * spacing;
      const resolved = resolveMaterialChannel(swatch.key);
      const built = this._addVoxelGrid(buildSwatchBlockGrid(swatch.key, swatch.color), bay, `swatch_${swatch.key}`);
      built.group.position.set(sx, 0, -0.95);
      const tagText = swatch.warn
        ? `${swatch.key} (未入别名/偏暗)`
        : `${swatch.key} -> ${resolved}`;
      this._registerDetailTag(
        tagText,
        [BAY_POSITIONS.emissive + sx, PLINTH_TOP_Y + 1.05 + (idx % 3) * 0.34, -0.95],
        'emissive',
        swatch.warn
      );
    });

    // Mossy stone disc + real SlimeExemplar
    const discGeo = createColoredBoxGeometry(2.1, 0.16, 2.1, 0x4b5c58);
    this._ownedGeometries.push(discGeo);
    const disc = new THREE.Mesh(discGeo, this.specialChannels.get('opaque_voxel'));
    disc.position.set(0, 0.08, 1.35);
    disc.receiveShadow = true;
    disc.castShadow = true;
    bay.add(disc);

    this._slime = buildSlimeExemplar({ channels: this.specialChannels });
    this._slime.group.position.set(0, 0.16, 1.35);
    this._slime.group.scale.setScalar(1.45);
    bay.add(this._slime.group);
    this._registerDetailTag('SlimeExemplar (translucent_gel)', [BAY_POSITIONS.emissive, PLINTH_TOP_Y + 1.45, 1.35], 'emissive');
  }

  _buildBay4Plants() {
    const bay = new THREE.Group();
    bay.name = 'bay4_plants';
    bay.position.set(BAY_POSITIONS.plants, PLINTH_TOP_Y, 0);
    this.stageRoot.add(bay);

    // Hybrid soil bed marker on left/center + shallow wet patch for cattail reeds
    const soilGeo = createColoredBoxGeometry(5.6, 0.08, 5.2, 0x4e4232);
    const wetGeo = createColoredBoxGeometry(2.1, 0.03, 1.0, 0x2f5f68);
    this._ownedGeometries.push(soilGeo, wetGeo);
    const soilMat = this.specialChannels.get('opaque_voxel');
    const soil = new THREE.Mesh(soilGeo, soilMat);
    soil.position.set(-1.35, 0.04, 0.0);
    soil.receiveShadow = true;
    bay.add(soil);
    const wetPatch = new THREE.Mesh(wetGeo, soilMat);
    wetPatch.position.set(-1.85, 0.095, 1.12);
    wetPatch.receiveShadow = true;
    bay.add(wetPatch);

    // Legacy solid-voxel tree on right
    const legacy = this._addVoxelGrid(buildLegacySolidTreeGrid(), bay, 'legacy_solid_tree');
    legacy.group.position.set(2.9, 0, -0.15);
    this._legacyTreeStats = { meshes: legacy.meshes, triangles: legacy.triangles };
    this._registerDetailTag('传统实心体素树 (VoxelCraftGrid)', [BAY_POSITIONS.plants + 2.9, PLINTH_TOP_Y + 4.35, -0.15], 'plants');

    // Visible voxel walkthrough beacon (actor for GPU brush bend)
    const walker = new THREE.Group();
    walker.name = 'walkthrough_actor';
    const bodyGeo = createColoredBoxGeometry(0.46, 1.15, 0.46, 0xe2a756);
    const headGeo = createColoredBoxGeometry(0.38, 0.38, 0.38, 0x73cac2);
    this._ownedGeometries.push(bodyGeo, headGeo);
    const bodyMat = this.specialChannels.get('opaque_voxel');
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.position.y = 0.575;
    bodyMesh.castShadow = true;
    const headMesh = new THREE.Mesh(headGeo, bodyMat);
    headMesh.position.y = 1.4;
    headMesh.castShadow = true;
    walker.add(bodyMesh, headMesh);
    walker.position.set(BAY_POSITIONS.plants - 3.6, PLINTH_TOP_Y + 0.08, 1.25);
    this.scene.add(walker);
    this._walkerGroup = walker;

    // Hybrid botany root stays at world origin so batch coordinates match brush coordinates 1:1
    this._plantRoot = new THREE.Group();
    this._plantRoot.name = 'hybrid_plant_batch_root';
    this.scene.add(this._plantRoot);

    try {
      this._plantProfiles = createCalibrationPlantProfiles();
      if (this._plantProfiles.maple.ok === false ||
          this._plantProfiles.shrub.ok === false ||
          this._plantProfiles.reed.ok === false) {
        throw new Error('植物生长配置编译失败');
      }
      this._plantBatch = bindPlantBatch(this._plantRoot, {
        hybrid: {
          enabled: true,
          tier: this.tier,
          castShadow: true,
          maxBrushes: PLANT_BRUSH_CAPACITY,
          reboundRate: 3.4,
        },
        domainId: SpatialDomainId.OVERWORLD,
      });
      this._rebuildHybridPlants();
      this._registerDetailTag('草丛/芦苇 (GPU 压草区)', [BAY_POSITIONS.plants - 2.3, PLINTH_TOP_Y + 1.85, 1.25], 'plants');
      this._registerDetailTag('幼苗 (随生长期)', [BAY_POSITIONS.plants - 2.6, PLINTH_TOP_Y + 2.8, -1.2], 'plants');
      this._registerDetailTag('成树 (随生长期)', [BAY_POSITIONS.plants - 0.1, PLINTH_TOP_Y + 4.4, -0.75], 'plants');
    } catch (err) {
      this._plantError = err?.message || '混合植物批次初始化失败';
      this._registerDetailTag(`植物管线异常: ${this._plantError}`, [BAY_POSITIONS.plants - 1.35, PLINTH_TOP_Y + 1.8, 0], 'plants', true);
      this._showStatus(`植物对比湾混合管线已降级: ${this._plantError}`);
    }
  }

  _rebuildHybridPlants() {
    if (!this._plantBatch || !this._plantProfiles) return;
    const growthKey = this.plantGrowth.toFixed(2);
    if (growthKey === this._lastPlantGrowthKey) return;
    this._lastPlantGrowthKey = growthKey;

    const groundY = PLINTH_TOP_Y + 0.08;
    const drySample = () => ({ groundY, normal: [0, 1, 0], material: 'loam', waterY: null });
    const wetSample = () => ({ groundY, normal: [0, 1, 0], material: 'loam', waterY: groundY + 0.12 });
    const originSec = 0;
    const bx = BAY_POSITIONS.plants;
    const g = this.plantGrowth;
    const stageTag = g >= 0.45 ? 'ready' : 'growing';

    const specs = [
      { id: 'clump_yarrow_1', species: 'yarrow', profile: this._plantProfiles.shrub, at: [bx - 3.0, groundY, 0.9], age: 0.4 + g * 1.8, sample: drySample },
      { id: 'clump_yarrow_2', species: 'yarrow', profile: this._plantProfiles.shrub, at: [bx - 2.2, groundY, 1.35], age: 0.6 + g * 1.6, sample: drySample },
      { id: 'clump_bramble_1', species: 'bramble', profile: this._plantProfiles.shrub, at: [bx - 1.4, groundY, 0.95], age: 0.5 + g * 1.7, sample: drySample },
      { id: 'clump_reed_1', species: 'cattail', profile: this._plantProfiles.reed, at: [bx - 2.55, groundY, 0.75], age: 0.5 + g * 1.7, sample: wetSample },
      { id: 'clump_reed_2', species: 'cattail', profile: this._plantProfiles.reed, at: [bx - 1.85, groundY, 1.45], age: 0.7 + g * 1.5, sample: wetSample },
      { id: 'clump_reed_3', species: 'cattail', profile: this._plantProfiles.reed, at: [bx - 1.1, groundY, 1.25], age: 0.3 + g * 1.9, sample: wetSample },
      { id: 'maple_sapling', species: 'maple', profile: this._plantProfiles.maple, at: [bx - 2.6, groundY, -1.2], age: g * 1.05, sample: drySample },
      { id: 'maple_mature', species: 'maple', profile: this._plantProfiles.maple, at: [bx - 0.1, groundY, -0.75], age: 1.0 + g * 1.2, sample: drySample },
    ];

    const rows = [];
    for (let i = 0; i < specs.length; i += 1) {
      const s = specs[i];
      const dev = plantDevelopment(s.profile, {
        siteKey: `material_lab:${s.id}`,
        initialAge: 0,
        originSec,
        gameSec: s.age * s.profile.secondsPerAge,
      });
      if (dev.ok === false) {
        throw new Error(`plantDevelopment(${s.id}): ${dev.reason}`);
      }
      const plant = buildPlant(STAGE_SEED, STAGE_WORLD_ID, {
        regionId: '0,0',
        placementId: s.id,
        species: s.species,
        at: s.at,
        yaw: i * 0.87,
        age: dev.age,
        development: {
          age: dev.age,
          stageIndex: dev.stageIndex,
          nextGameSec: dev.nextGameSec,
          shapeSeed: dev.shapeSeed,
          profile: s.profile,
        },
      }, s.sample);
      if (plant.ok === false) {
        throw new Error(`buildPlant(${s.id}): ${plant.reason}`);
      }
      rows.push({ visible: true, plant, lod: 0, stage: stageTag });
    }
    const res = this._plantBatch.sync(rows);
    if (res && res.ok === false) {
      throw new Error(`plantBatch.sync: ${res.reason}`);
    }
    this._updatePlantReadout();
  }

  _buildBay5SkyPavilion() {
    const bay = new THREE.Group();
    bay.name = 'bay5_sky_weather';
    bay.position.set(BAY_POSITIONS.sky, PLINTH_TOP_Y, 0);
    this.stageRoot.add(bay);

    const sundial = this._addVoxelGrid(buildSkySundialGrid(), bay, 'sky_sundial');
    sundial.group.position.set(0, 0, -0.4);

    // Live 3D wind vane arrow mounted above the sundial finial
    const pivot = new THREE.Group();
    pivot.position.set(0, 2.86, -0.4);
    const shaftGeo = createColoredBoxGeometry(1.5, 0.08, 0.08, 0xe2a756);
    const tipGeo = createColoredBoxGeometry(0.32, 0.24, 0.2, 0xb9482e);
    const tailGeo = createColoredBoxGeometry(0.36, 0.34, 0.06, 0x73cac2);
    this._ownedGeometries.push(shaftGeo, tipGeo, tailGeo);
    const mat = this.specialChannels.get('metallic_forged');
    const shaft = new THREE.Mesh(shaftGeo, mat);
    const tip = new THREE.Mesh(tipGeo, this.specialChannels.get('opaque_voxel'));
    tip.position.x = 0.78;
    const tail = new THREE.Mesh(tailGeo, this.specialChannels.get('opaque_voxel'));
    tail.position.x = -0.78;
    pivot.add(shaft, tip, tail);
    bay.add(pivot);
    this._windVanePivot = pivot;

    // 5 neutral calibration reference swatches (white/grey/charcoal/warm/cool)
    const refs = [0xf2f2ee, 0xa8adb0, 0x262d32, 0xd8a272, 0x628fb2];
    const matte = this.specialChannels.get('opaque_voxel');
    refs.forEach((hex, i) => {
      const geo = createColoredBoxGeometry(0.68, 0.68, 0.68, hex);
      this._ownedGeometries.push(geo);
      const m = new THREE.Mesh(geo, matte);
      m.position.set(-1.6 + i * 0.8, 0.34, 1.85);
      m.castShadow = true;
      m.receiveShadow = true;
      bay.add(m);
    });

    this._registerDetailTag('风向标 (随风向角)', [BAY_POSITIONS.sky, PLINTH_TOP_Y + 3.45, -0.4], 'sky');
    this._registerDetailTag('中性灰/色温标定块', [BAY_POSITIONS.sky, PLINTH_TOP_Y + 1.0, 1.85], 'sky');
  }

  _registerDetailTag(text, worldPos, bayId, warn = false) {
    const layer = document.getElementById('ml-label-layer');
    if (!layer) return;
    const el = document.createElement('span');
    el.className = warn ? 'ml-detail-tag ml-detail-tag--warn' : 'ml-detail-tag';
    el.textContent = text;
    layer.appendChild(el);
    this._projectedItems.push({
      el,
      kind: 'detail',
      bayId,
      pos: new THREE.Vector3(worldPos[0], worldPos[1], worldPos[2]),
    });
  }

  _initBayPlaques() {
    const layer = document.getElementById('ml-label-layer');
    if (!layer) return;
    const ids = ['water', 'cloth', 'emissive', 'plants', 'sky'];
    for (const id of ids) {
      const bay = CAMERA_BAYS[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ml-bay-plaque';
      btn.dataset.bayPlaque = id;
      const idx = document.createElement('span');
      idx.className = 'ml-bay-plaque-index';
      idx.textContent = bay.index;
      const label = document.createElement('span');
      label.textContent = bay.shortLabel;
      btn.append(idx, label);
      btn.addEventListener('click', () => this.jumpToBay(id));
      layer.appendChild(btn);
      this._projectedItems.push({
        el: btn,
        kind: 'plaque',
        bayId: id,
        pos: new THREE.Vector3(bay.plaque[0], bay.plaque[1], bay.plaque[2]),
      });
    }
  }

  _bindUi() {
    this._initBayPlaques();

    document.querySelectorAll('#ml-bay-scroll [data-bay]').forEach((btn) => {
      btn.addEventListener('click', () => this.jumpToBay(btn.dataset.bay));
    });
    document.querySelectorAll('#ml-time-group [data-time]').forEach((btn) => {
      btn.addEventListener('click', () => this.setTimePreset(btn.dataset.time));
    });
    document.querySelectorAll('#ml-weather-group [data-weather]').forEach((btn) => {
      btn.addEventListener('click', () => this.setWeatherPreset(btn.dataset.weather));
    });
    document.querySelectorAll('#ml-tier-group [data-tier]').forEach((btn) => {
      btn.addEventListener('click', () => this.setQualityTier(btn.dataset.tier));
    });

    const windSpeedEl = document.getElementById('ml-wind-speed');
    if (windSpeedEl) {
      windSpeedEl.addEventListener('input', () => {
        this.windSpeed = Number(windSpeedEl.value) || 0;
        syncRangeCssVars(windSpeedEl);
        this._syncSliderLabels();
      });
    }

    const windDirEl = document.getElementById('ml-wind-dir');
    if (windDirEl) {
      windDirEl.addEventListener('input', () => {
        this.windDirDeg = Number(windDirEl.value) || 0;
        syncRangeCssVars(windDirEl);
        this._syncSliderLabels();
      });
    }

    const growthEl = document.getElementById('ml-plant-growth');
    if (growthEl) {
      growthEl.addEventListener('input', () => {
        this.plantGrowth = THREE.MathUtils.clamp(Number(growthEl.value) || 0, 0, 1);
        syncRangeCssVars(growthEl);
        this._syncSliderLabels();
        try {
          this._rebuildHybridPlants();
        } catch (err) {
          this._plantError = err?.message || '植物重建失败';
          this._showStatus(`植物更新失败: ${this._plantError}`);
          this._updateCapabilityGapsUi();
        }
      });
    }

    document.getElementById('ml-walkthrough-btn')?.addEventListener('click', () => {
      this.walkthroughActive = !this.walkthroughActive;
      this._syncAllUi();
    });

    document.getElementById('ml-reset-btn')?.addEventListener('click', () => {
      this.jumpToBay('overview');
    });

    document.getElementById('ml-pause-btn')?.addEventListener('click', () => {
      this.paused = !this.paused;
      this._syncAllUi();
    });

    const drawerToggle = document.getElementById('ml-drawer-toggle');
    const drawer = document.getElementById('ml-drawer');
    if (drawerToggle && drawer) {
      drawerToggle.addEventListener('click', () => {
        const nextOpen = drawer.hidden;
        drawer.hidden = !nextOpen;
        drawerToggle.setAttribute('aria-expanded', String(nextOpen));
        drawerToggle.classList.toggle('is-active', nextOpen);
      });
    }

    const gapsPanel = document.getElementById('ml-gaps-panel');
    const gapsDesktop = document.getElementById('ml-gaps-trigger');
    const gapsMobile = document.getElementById('ml-gaps-trigger-mobile');
    const setGapsOpen = (open) => {
      if (!gapsPanel) return;
      gapsPanel.hidden = !open;
      gapsDesktop?.setAttribute('aria-expanded', String(open));
      gapsMobile?.setAttribute('aria-expanded', String(open));
    };
    gapsDesktop?.addEventListener('click', (e) => {
      e.stopPropagation();
      setGapsOpen(Boolean(gapsPanel?.hidden));
    });
    gapsMobile?.addEventListener('click', (e) => {
      e.stopPropagation();
      setGapsOpen(Boolean(gapsPanel?.hidden));
    });
    document.getElementById('ml-gaps-close')?.addEventListener('click', () => {
      setGapsOpen(false);
    });

    this._onDocClick = (e) => {
      if (!gapsPanel || gapsPanel.hidden) return;
      if (!gapsPanel.contains(e.target) &&
          !gapsDesktop?.contains(e.target) &&
          !gapsMobile?.contains(e.target)) {
        setGapsOpen(false);
      }
    };
    document.addEventListener('click', this._onDocClick);

    this._onKeyDown = (e) => {
      if (e.key === 'Escape' && gapsPanel && !gapsPanel.hidden) {
        setGapsOpen(false);
        return;
      }
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        this.paused = !this.paused;
        this._syncAllUi();
      } else if (e.key === '0') this.jumpToBay('overview');
      else if (e.key === '1') this.jumpToBay('water');
      else if (e.key === '2') this.jumpToBay('cloth');
      else if (e.key === '3') this.jumpToBay('emissive');
      else if (e.key === '4') this.jumpToBay('plants');
      else if (e.key === '5') this.jumpToBay('sky');
    };
    window.addEventListener('keydown', this._onKeyDown);

    this._onResize = () => this._handleResize();
    window.addEventListener('resize', this._onResize, { passive: true });

    this._onVisibility = () => {
      this.tabHidden = Boolean(document.hidden);
      if (!this.tabHidden) {
        this._lastFrameMs = performance.now();
      }
    };
    document.addEventListener('visibilitychange', this._onVisibility);
  }

  _handleResize() {
    if (this._disposed || !this.renderer || !this.camera || !this.canvasHost) return;
    const width = Math.max(1, this.canvasHost.clientWidth || window.innerWidth || 1);
    const height = Math.max(1, this.canvasHost.clientHeight || window.innerHeight || 1);
    const maxDpr = this.tier === SHADER_QUALITY_TIERS.LOW ? 1.25 : 2;
    const safeDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    this.renderer.setPixelRatio(safeDpr);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  jumpToBay(bayId) {
    const bay = CAMERA_BAYS[bayId] || CAMERA_BAYS.overview;
    this.activeBayId = bay.id;
    if (this._reducedMotion) {
      this._camLerp = null;
      this.camera.position.set(...bay.position);
      this.controls.target.set(...bay.target);
      this.controls.update();
    } else {
      this._camLerp = {
        pos: new THREE.Vector3(...bay.position),
        target: new THREE.Vector3(...bay.target),
      };
    }
    this._syncAllUi();
  }

  setTimePreset(timeId) {
    if (!TIME_PRESETS[timeId]) return;
    this.timeId = timeId;
    this._applyAtmosphereAndLighting(true);
    this._syncAllUi();
  }

  setWeatherPreset(weatherId) {
    if (!WEATHER_PRESETS[weatherId]) return;
    this.weatherId = weatherId;
    this.windSpeed = WEATHER_PRESETS[weatherId].defaultWindSpeed;
    this._applyAtmosphereAndLighting(true);
    this._syncAllUi();
  }

  setQualityTier(tier) {
    const normalized = normalizeShaderQualityTier(tier);
    if (normalized === this.tier) return;
    this.tier = normalized;
    this.heightFog.setQualityTier(normalized);
    if (this._openWaterMesh) {
      this._openWaterMesh.material = this._getOpenWaterMaterial();
    }
    this._rebindFixtureWater();
    const shadowRes = normalized === SHADER_QUALITY_TIERS.HIGH ? 2048 : normalized === SHADER_QUALITY_TIERS.MEDIUM ? 1536 : 1024;
    if (this.keyLight.shadow.mapSize.x !== shadowRes) {
      this.keyLight.shadow.mapSize.set(shadowRes, shadowRes);
      this.keyLight.shadow.map?.dispose?.();
      this.keyLight.shadow.map = null;
    }
    this._handleResize();
    this._updateCapabilityGapsUi();
    this._syncAllUi();
  }

  _applyAtmosphereAndLighting(rebuildEnv = false) {
    const tp = TIME_PRESETS[this.timeId];
    const wp = WEATHER_PRESETS[this.weatherId];

    this.keyLight.color.setHex(tp.keyColor);
    this.keyLight.intensity = tp.keyIntensity * wp.keyScale;
    this.keyLight.position.set(tp.keyDir[0] * 38, tp.keyDir[1] * 38, tp.keyDir[2] * 38);

    this.hemiLight.color.setHex(tp.hemiSky);
    this.hemiLight.groundColor.setHex(tp.hemiGround);
    this.hemiLight.intensity = tp.hemiIntensity * (0.72 + 0.28 * wp.keyScale);

    this.ambientLight.color.setHex(tp.ambientColor);
    this.ambientLight.intensity = tp.ambientIntensity;

    this.rimLight.color.setHex(tp.rimColor);
    this.rimLight.intensity = tp.rimIntensity;

    this.renderer.toneMappingExposure = tp.exposure;

    const fogCol = new THREE.Color(tp.horizon).lerp(new THREE.Color(wp.fogTintHex), wp.fogTintMix);
    if (this.scene.fog) {
      this.scene.fog.color.copy(fogCol);
      this.scene.fog.density = wp.fogDensity;
    }
    if (this.scene.background?.isColor) {
      this.scene.background.copy(fogCol);
    } else {
      this.scene.background = fogCol.clone();
    }

    this.heightFog.setRegionFogPreset(wp.regionFogPreset);
    this.heightFog.setWeatherMode(wp.particleMode, wp.particleIntensity);

    if (rebuildEnv && this.pmrem && this.envKit) {
      const zen = new THREE.Color(tp.zenith).lerp(new THREE.Color(wp.fogTintHex), wp.fogTintMix * 0.55);
      paintGradientEnv(this.envKit.geo, zen.getHex(), fogCol.getHex(), tp.ground);
      const nextTarget = this.pmrem.fromScene(this.envKit.scene, 0.04);
      this.scene.environment = nextTarget.texture;
      if (this._envTarget) this._envTarget.dispose();
      this._envTarget = nextTarget;
    }
  }

  _collectCapabilityGaps() {
    const gaps = [];
    if (!this.hasStandardDerivatives) {
      gaps.push({
        id: 'no_standard_derivatives',
        target: 'WebGLRenderer',
        reason: 'downgraded_to_low_tier',
        source: '运行时检测',
      });
    }
    if (this._fixtureWaterBinding?.water?.meshes) {
      const seen = new Set();
      for (const mesh of this._fixtureWaterBinding.water.meshes) {
        const list = mesh.material?.userData?.capabilityGaps || [];
        for (const item of list) {
          const k = `${item.id}:${item.target}`;
          if (!seen.has(k)) {
            seen.add(k);
            gaps.push({ ...item, source: 'FixtureWaterMaterial.userData.capabilityGaps' });
          }
        }
      }
    }
    for (const entry of this._bindingReports) {
      if (entry.report?.degraded) {
        gaps.push({
          id: `${entry.key}_degraded`,
          target: entry.mesh,
          reason: entry.report.gaps.map((g) => g.reason).join(', ') || 'degraded',
          source: 'SpecialMaterialChannels.inspectBinding',
        });
      }
    }
    if (resolveMaterialChannel('emissive_lamp') === 'opaque_voxel') {
      gaps.push({
        id: 'emissive_lamp_unaliased',
        target: 'SpecialMaterialChannels',
        reason: '当前未入别名，回落为 opaque_voxel (偏暗对照)',
        source: 'resolveMaterialChannel 实测',
      });
    }
    gaps.push({
      id: 'cloth_wind_scalar_only',
      target: 'MaterialChannels (cloth_wind)',
      reason: '仅按 uWindScale 标量驱动局部 Z 摆幅，不随风向旋转布面',
      source: 'MaterialChannels 着色器契约',
    });
    if (this._plantError) {
      gaps.push({
        id: 'plant_batch_runtime_error',
        target: 'PlantBatch',
        reason: this._plantError,
        source: '植物对比湾异常捕获',
      });
    }
    for (const g of KNOWN_ATMOSPHERE_GAPS) {
      gaps.push(g);
    }
    return gaps;
  }

  _updateCapabilityGapsUi() {
    const runtimeList = document.getElementById('ml-gaps-runtime-list');
    const pipeList = document.getElementById('ml-gaps-pipeline-list');
    const countDesktop = document.getElementById('ml-gaps-count');
    const countMobile = document.getElementById('ml-gaps-count-mobile');
    if (!runtimeList || !pipeList) return;

    const gaps = this._collectCapabilityGaps();
    if (countDesktop) countDesktop.textContent = String(gaps.length);
    if (countMobile) countMobile.textContent = String(gaps.length);

    runtimeList.replaceChildren();
    for (const g of gaps) {
      const li = document.createElement('li');
      const code = document.createElement('code');
      code.textContent = g.id;
      li.append(code, ` [${g.target}]: ${g.reason} (${g.source})`);
      runtimeList.appendChild(li);
    }

    const pipelineNotes = [
      '水体: 真实 WaterLayout v2 + KineticAndWaterDriver + FixtureWaterMaterial，旁侧开放水槽使用真实 WaterShaderFactory。',
      '布料与玻璃: 真实 KineticAndWaterDriver 实例化 cloth_wind 与 glass_window (共享材质 + 实例 alpha)。',
      '发光与史莱姆: 真实 VoxelCraftGrid + SpecialMaterialChannels + SlimeExemplar。',
      '植物: 真实 Turn 19 PlantDevelopment + PlantStand + PlantBatch + PlantWind (GPU 压草回弹)。',
      '天空与气象: 真实 SurfaceFrame + CelestialSkyAndAuroraDome3D + HeightFogAtmosphereController。',
      '跳过项: 未直接实例化 SceneRenderer3D 与 AtmosphereAndWeather3D，避免其经由 hybrid/index.js 与 PackSources 间接引入 src/content/packs/** 静态 glob 边界；因此未调用 AtmosphereAndWeather3D.getCapabilityGaps() 实例，上方列出其 4 条已知静态缺口。落樱微风使用 HeightFogAtmosphereController 现有 pollen 粒子档配合天空 spring_blossom_petal_gust。',
    ];
    pipeList.replaceChildren();
    for (const text of pipelineNotes) {
      const li = document.createElement('li');
      li.textContent = text;
      pipeList.appendChild(li);
    }
  }

  _updatePlantReadout() {
    const el = document.getElementById('ml-plant-readout');
    if (!el) return;
    if (this._plantError) {
      el.textContent = `混合植物异常: ${this._plantError} | 传统树 ${this._legacyTreeStats.meshes} 绘制 / ${this._legacyTreeStats.triangles} 三角面`;
      return;
    }
    const stats = this._plantBatch?.stats;
    if (!stats) {
      el.textContent = '混合植物批次未绑定';
      return;
    }
    el.textContent =
      `混合批次(8株): ${stats.drawCalls} 绘制 / ${stats.instances} 实例 / ${stats.triangles} 三角面 | ` +
      `传统实心树(1株): ${this._legacyTreeStats.meshes} 绘制 / ${this._legacyTreeStats.triangles} 三角面`;
  }

  _showStatus(text) {
    const el = document.getElementById('ml-status-pill');
    if (!el) return;
    el.textContent = text;
    el.hidden = !text;
  }

  _syncSliderLabels() {
    const ws = document.getElementById('ml-wind-speed');
    const wsVal = document.getElementById('ml-wind-speed-val');
    if (ws) {
      ws.value = String(this.windSpeed);
      ws.setAttribute('aria-valuetext', `${this.windSpeed.toFixed(1)} 米每秒`);
      syncRangeCssVars(ws);
    }
    if (wsVal) wsVal.textContent = `${this.windSpeed.toFixed(1)} m/s`;

    const wd = document.getElementById('ml-wind-dir');
    const wdVal = document.getElementById('ml-wind-dir-val');
    if (wd) {
      wd.value = String(this.windDirDeg);
      wd.setAttribute('aria-valuetext', `${Math.round(this.windDirDeg)} 度`);
      syncRangeCssVars(wd);
    }
    if (wdVal) wdVal.textContent = `${Math.round(this.windDirDeg)}°`;

    const gr = document.getElementById('ml-plant-growth');
    const grVal = document.getElementById('ml-plant-growth-val');
    if (gr) {
      gr.value = String(this.plantGrowth);
      gr.setAttribute('aria-valuetext', `生长期 ${Math.round(this.plantGrowth * 100)}%`);
      syncRangeCssVars(gr);
    }
    if (grVal) grVal.textContent = this.plantGrowth.toFixed(2);
  }

  _syncAllUi() {
    const bay = CAMERA_BAYS[this.activeBayId] || CAMERA_BAYS.overview;
    const heading = document.getElementById('ml-bay-heading');
    const caption = document.getElementById('ml-bay-caption');
    if (heading) heading.textContent = bay.title;
    if (caption) caption.textContent = bay.caption;

    document.querySelectorAll('#ml-bay-scroll [data-bay]').forEach((btn) => {
      const active = btn.dataset.bay === this.activeBayId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('[data-bay-plaque]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.bayPlaque === this.activeBayId);
    });
    document.querySelectorAll('#ml-time-group [data-time]').forEach((btn) => {
      const active = btn.dataset.time === this.timeId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('#ml-weather-group [data-weather]').forEach((btn) => {
      const active = btn.dataset.weather === this.weatherId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('#ml-tier-group [data-tier]').forEach((btn) => {
      const active = btn.dataset.tier === this.tier;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const walkBtn = document.getElementById('ml-walkthrough-btn');
    if (walkBtn) {
      walkBtn.classList.toggle('is-active', this.walkthroughActive);
      walkBtn.setAttribute('aria-pressed', String(this.walkthroughActive));
    }

    const pauseBtn = document.getElementById('ml-pause-btn');
    if (pauseBtn) {
      pauseBtn.textContent = this.paused ? '继续' : '暂停';
      pauseBtn.classList.toggle('is-active', this.paused);
      pauseBtn.setAttribute('aria-pressed', String(this.paused));
    }

    this._syncSliderLabels();
  }

  _updateProjectedLabels() {
    const width = this.canvasHost.clientWidth || 1;
    const height = this.canvasHost.clientHeight || 1;
    for (let i = 0; i < this._projectedItems.length; i += 1) {
      const item = this._projectedItems[i];
      if (item.kind === 'detail' && this.activeBayId !== item.bayId) {
        item.el.style.setProperty('--ml-vis', '0');
        continue;
      }
      this._projScratch.copy(item.pos).project(this.camera);
      const behind = this._projScratch.z < -1 || this._projScratch.z > 1;
      if (behind) {
        item.el.style.setProperty('--ml-vis', '0');
        continue;
      }
      const x = (this._projScratch.x * 0.5 + 0.5) * width;
      const y = (-this._projScratch.y * 0.5 + 0.5) * height;
      item.el.style.setProperty('--ml-x', `${x.toFixed(1)}px`);
      item.el.style.setProperty('--ml-y', `${y.toFixed(1)}px`);
      item.el.style.setProperty('--ml-vis', '1');
    }
  }

  _stepSimulation(dt) {
    if (!this.paused) {
      this._simMs += dt * 1000;
      this._tick += 1;
    }
    const simSec = this._simMs / 1000;
    const tp = TIME_PRESETS[this.timeId];
    const wp = WEATHER_PRESETS[this.weatherId];

    const sf = buildSurfaceFrameInput({
      tick: this._tick,
      simMs: this._simMs,
      paused: this.paused,
      timePreset: tp,
      weatherPreset: wp,
      tier: this.tier,
      windSpeed: this.windSpeed,
      windDirDeg: this.windDirDeg,
    });
    if (sf.ok === false) return;

    this.baseChannels.applySurfaceFrame(sf);
    this.baseChannels.uniforms.uFocus.value.copy(this.controls.target);

    const atmo = this._atmoScratch;
    atmo.effectiveTier = this.tier;
    atmo.fogDensity = wp.fogDensity;
    atmo.hostileGloom = wp.hostileGloomMix;
    atmo.sunColor.setHex(tp.keyColor);
    atmo.skyColor.setHex(tp.hemiSky);
    atmo.fogColor.copy(this.scene.fog ? this.scene.fog.color : this.scene.background);

    this.waterFactory.applySurfaceFrame(sf, atmo);
    if (this._fixtureWaterBinding?.water?.meshes) {
      for (const mesh of this._fixtureWaterBinding.water.meshes) {
        mesh.material?.applySurfaceFrame?.(sf, atmo);
      }
    }

    let lightningFlash = 0;
    if (wp.lightning) {
      const cycle = simSec % 4.7;
      if (cycle > 4.18 && cycle < 4.34) {
        lightningFlash = Math.sin(((cycle - 4.18) / 0.16) * Math.PI);
      } else if (cycle > 4.4 && cycle < 4.5) {
        lightningFlash = 0.65 * Math.sin(((cycle - 4.4) / 0.1) * Math.PI);
      }
      this.keyLight.intensity = tp.keyIntensity * wp.keyScale + lightningFlash * 2.4;
    }

    const skyPreset = CELESTIAL_V18_SKY_PRESETS_12[wp.v18WeatherId];
    this.skyDome.applySurfaceFrame(sf, {
      effectiveTier: this.tier,
      v18WeatherId: wp.v18WeatherId,
      cloudCover: wp.cloudCover,
      fogDensity: wp.fogDensity,
      daylightFactor: tp.daylightFactor,
      twilightStrength: tp.twilightStrength,
      starStrength: tp.starStrength * (1 - wp.cloudCover * 0.72),
      auroraStrength: Math.max(tp.auroraStrength, (skyPreset?.manaAuroraTide || 0) * (1 - tp.daylightFactor)),
      lightningFlash,
      hostileGloomMix: wp.hostileGloomMix,
      anchorPos: this.controls.target,
      camera: this.camera,
    });

    this._windVecScratch.set(sf.wind.x * 0.45, 0, sf.wind.z * 0.45);
    this._sunDirScratch.set(tp.keyDir[0], tp.keyDir[1], tp.keyDir[2]).normalize();
    this.heightFog.update(this.paused ? 0 : dt, simSec, {
      focusPos: this.controls.target,
      sunDir: this._sunDirScratch,
      sunColor: this.keyLight.color,
      windVec: this._windVecScratch,
      cloudCover: wp.cloudCover,
      fogDensityScale: wp.fogDensityScale,
    });

    if (this._windVanePivot) {
      const targetYaw = -(this.windDirDeg * Math.PI) / 180;
      const flutter = Math.sin(simSec * (2.2 + this.windSpeed * 0.35)) * Math.min(0.14, this.windSpeed * 0.01);
      this._windVanePivot.rotation.y = targetYaw + flutter;
    }

    if (this._slime) {
      this._slime.animate(simSec, this.paused ? 'idle' : 'walk');
    }

    // Walkthrough actor + GPU brush push through Bay 4 grass clump
    let brushes = [];
    if (this._walkerGroup) {
      const bx = BAY_POSITIONS.plants;
      if (this.walkthroughActive) {
        if (!this.paused) this._walkPhase += dt * 1.15;
        const wx = bx - 2.05 + Math.sin(this._walkPhase) * 1.35;
        const wz = 1.1 + Math.cos(this._walkPhase * 2) * 0.32;
        this._walkerGroup.position.set(wx, PLINTH_TOP_Y + 0.08, wz);
        brushes = [
          {
            key: 'lab_walker',
            position: { x: wx, y: PLINTH_TOP_Y + 0.4, z: wz },
            radiusM: 0.95,
            strength01: 1.0,
            domainId: SpatialDomainId.OVERWORLD,
          },
        ];
      } else {
        this._walkerGroup.position.x = THREE.MathUtils.damp(this._walkerGroup.position.x, bx - 3.6, 5, dt);
        this._walkerGroup.position.z = THREE.MathUtils.damp(this._walkerGroup.position.z, 1.25, 5, dt);
      }
    }

    if (this._plantBatch && !this._plantError) {
      this._plantBatch.update({
        surfaceFrame: sf,
        brushes,
        focus: {
          x: this.controls.target.x,
          y: this.controls.target.y,
          z: this.controls.target.z,
        },
      });
    }
  }

  _startLoop() {
    this._lastFrameMs = performance.now();
    this._fpsWindowMs = this._lastFrameMs;

    const tick = (nowMs) => {
      if (this._disposed) return;
      this._rafId = requestAnimationFrame(tick);
      if (this.tabHidden) return;

      const dt = Math.min(0.08, Math.max(0.001, (nowMs - this._lastFrameMs) / 1000));
      this._lastFrameMs = nowMs;

      this._fpsFrames += 1;
      const span = nowMs - this._fpsWindowMs;
      if (span >= 500) {
        this._fpsValue = Math.max(1, Math.round((this._fpsFrames * 1000) / span));
        this._fpsFrames = 0;
        this._fpsWindowMs = nowMs;
      }

      if (this._camLerp) {
        this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this._camLerp.pos.x, 6, dt);
        this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this._camLerp.pos.y, 6, dt);
        this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this._camLerp.pos.z, 6, dt);
        this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this._camLerp.target.x, 6, dt);
        this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this._camLerp.target.y, 6, dt);
        this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this._camLerp.target.z, 6, dt);
        if (this.camera.position.distanceToSquared(this._camLerp.pos) < 0.004 &&
            this.controls.target.distanceToSquared(this._camLerp.target) < 0.004) {
          this._camLerp = null;
        }
      }

      this.controls.update();
      this._stepSimulation(dt);
      this.renderer.render(this.scene, this.camera);
      this._updateProjectedLabels();

      if (nowMs - this._lastHudMs >= 260) {
        this._lastHudMs = nowMs;
        const fpsEl = document.getElementById('ml-metric-fps');
        const drawsEl = document.getElementById('ml-metric-draws');
        if (fpsEl) fpsEl.textContent = String(this._fpsValue);
        if (drawsEl) drawsEl.textContent = String(this.renderer.info?.render?.calls ?? 0);
      }
    };

    this._rafId = requestAnimationFrame(tick);
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    if (this._rafId) cancelAnimationFrame(this._rafId);
    if (typeof window !== 'undefined') {
      if (this._onResize) window.removeEventListener('resize', this._onResize);
      if (this._onKeyDown) window.removeEventListener('keydown', this._onKeyDown);
    }
    if (typeof document !== 'undefined') {
      if (this._onDocClick) document.removeEventListener('click', this._onDocClick);
      if (this._onVisibility) document.removeEventListener('visibilitychange', this._onVisibility);
    }
    this.controls?.dispose?.();
    this._slime?.dispose?.();
    this._plantBatch?.dispose?.();
    this._fixtureWaterBinding?.dispose?.();
    this.driver?.dispose?.();
    this.specialChannels?.dispose?.();
    this.baseChannels?.dispose?.();
    this.waterFactory?.dispose?.();
    this.skyDome?.dispose?.();
    this.heightFog?.dispose?.();
    this._envTarget?.dispose?.();
    this.envKit?.geo?.dispose?.();
    this.envKit?.mat?.dispose?.();
    this.pmrem?.dispose?.();
    for (const g of this._ownedGeometries) g?.dispose?.();
    this._ownedGeometries.length = 0;
    for (const m of this._ownedMaterials) m?.dispose?.();
    this._ownedMaterials.length = 0;
    this.renderer?.dispose?.();
  }
}

if (typeof window !== 'undefined' && typeof document !== 'undefined' && document.getElementById('canvas-host')) {
  const app = new MaterialLabApp();
  window.__materialLab = app;
  window.addEventListener('beforeunload', () => app.dispose());
}
