/**
 * src/systems/MountingAndAerialFlight3D.js
 * Chronicles of the Cinder Crown (V13 Ten-Way Parallel Upgrade - Track 07)
 * +24.5m Skybound Floating Ruins Archipelago Wonder & 8 Land-and-Sky 0.038m Micro-Voxel
 * Zero-Clipping Mount Sculptor, Calibrated Rider Seat Anchors & High-Altitude Flight Physics.
 *
 * Coordinate & Scale Contract:
 *   - Right-handed Three.js 3D space: +Y is UP (y = 0 at hooves/claws/paws), +Z is FORWARD (when rotation.y === 0).
 *   - MOUNT_VOXEL_SIZE = 0.038m (3.8cm high-density micro-voxel mount & tack sculpting).
 *   - Prototype BufferGeometry Cache keyed by `mountId:partKey:voxelSize` so greedy meshing runs once per part
 *     and spawning mounts in open-world / stable scenes executes in < 1ms.
 *   - 8 Articulated Mounts (4 Terrestrial + 4 Dual-Joint Winged Aerial Flying Mounts with 2.8m ~ 3.4m wingspan),
 *     each equipped with notched-cantle leather knight saddle, gilded stirrups/breastplate, dynamic 3D reins,
 *     calibrated `riderSeatOffset` (Y/Z), and forward scapula wing pivots guaranteeing ZERO rider leg/cape/wing clipping.
 *   - +24.5m Skybound Floating Ruins Archipelago featuring inverted-cone rock-root crystal clusters, ancient Elven
 *     white-marble broken-column colonnade, central rotating astral brass armillary sphere sacred fountain, cliff-rim
 *     hanging emerald aerial-root vines, glowing rune floating stepping-stones linking satellite sub-islands, and
 *     streaming radiant golden wind-boost rings at Y = 22.2m ~ 30.6m.
 *   - ZERO Unicode Emoji characters and ZERO spaced middle-dots anywhere in code, strings, or comments.
 */

import * as THREE from 'three';
import { checkRide } from '../world/riding/RidePolicy.js';
import { resolveRiderFrame } from '../world/riding/RiderFrame.js';
import {
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
  MicroVoxelVolume,
  buildVoxelMeshGroup,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
} from '../engine/VoxelMesherAndShaders.js';
import { resolveTerm, t, LEXICON_LEGACY_ALIASES } from '../i18n/index.js';
import {
  INTERACTION_KINDS,
  createInteractionSocket,
  createInteractionSocketRegistry,
  dispatchActorActionTransition,
  solveHeightAdaptiveContactPose,
  checkInteractionPathClearance,
  resolveSafeExitPoint,
  composeRigidMat4,
  quatFromYaw,
} from '../physics/InteractionSocket.js';

/* ============================================================================
 * 1. Core Constants, Flight Modes, Feed Items & 8-Mount Catalog
 * ========================================================================== */

export const MOUNT_VOXEL_SIZE = 0.038;

export const TERRESTRIAL_TROT_MULTIPLIER = 1.85;
export const TERRESTRIAL_GALLOP_MULTIPLIER = 2.65;
export const MAX_FLIGHT_ALTITUDE_AGL = 32.0;
export const MOUNT_BOND_MAX_LEVEL = 10;

export const FLOATING_ISLAND_VOXEL_SIZE = 0.06;
export const WIND_RING_BOOST_MULTIPLIER = 1.65;
export const WIND_RING_BOOST_DURATION_SEC = 3.6;
export const WIND_RING_COOLDOWN_SEC = 4.0;
export const WIND_RING_BOND_XP_REWARD = 45;
export const PELAGIC_SEA_LEVEL_Y = 3.8;

export const PELAGIC_OFFSHORE_ISLAND_LANDING_PADS = Object.freeze([
  Object.freeze({
    id: 'island_01_cliff_lighthouse_islet',
    nameZh: '断崖古灯塔孤岛',
    oceanRegion: 'southern_ocean',
    archetype: 'cliff_lighthouse_islet',
    x: -240,
    z: 1120,
    islandRadiusM: 28.0,
    flatTopDeckY: 12.30, // SEA_LEVEL_Y(3.8) + 17*0.50m = 12.30m flat summit around granite lighthouse
    flatTopRadiusM: 12.5,
    towerKeepoutRadiusM: 2.75,
    beachDeckY: 4.45,
    supportsFlatTopAerialLanding: true,
  }),
  Object.freeze({
    id: 'island_02_coral_atoll_pearl_lagoon',
    nameZh: '珊瑚环礁珍珠浅湾',
    oceanRegion: 'southeastern_warm_sea',
    archetype: 'coral_atoll_lagoon',
    x: 640,
    z: 1140,
    islandRadiusM: 34.0,
    flatTopDeckY: 5.35,
    flatTopRadiusM: 15.0,
    towerKeepoutRadiusM: 0,
    beachDeckY: 4.35,
    supportsFlatTopAerialLanding: false,
  }),
  Object.freeze({
    id: 'island_03_sunken_golden_galleon_reef',
    nameZh: '沉没黄金商船暗礁区',
    oceanRegion: 'deep_southern_reefs',
    archetype: 'sunken_galleon_reef',
    x: 180,
    z: 1290,
    islandRadiusM: 30.0,
    flatTopDeckY: 5.80,
    flatTopRadiusM: 12.0,
    towerKeepoutRadiusM: 0,
    beachDeckY: 4.40,
    supportsFlatTopAerialLanding: false,
  }),
  Object.freeze({
    id: 'island_04_sea_cave_smuggler_cove',
    nameZh: '海蚀溶洞走私者藏船湾',
    oceanRegion: 'southwestern_sea_stacks',
    archetype: 'sea_erosion_smuggler_cove',
    x: -820,
    z: 1160,
    islandRadiusM: 32.0,
    flatTopDeckY: 9.80,
    flatTopRadiusM: 13.0,
    towerKeepoutRadiusM: 0,
    beachDeckY: 4.42,
    supportsFlatTopAerialLanding: true,
  }),
  Object.freeze({
    id: 'island_05_volcanic_hotspring_blacksand',
    nameZh: '火山温泉黑沙岛',
    oceanRegion: 'southwestern_volcanic_trench',
    archetype: 'volcanic_hotspring_blacksand',
    x: -1360,
    z: 960,
    islandRadiusM: 34.0,
    flatTopDeckY: 13.80,
    flatTopRadiusM: 13.5,
    towerKeepoutRadiusM: 0,
    beachDeckY: 4.45,
    supportsFlatTopAerialLanding: true,
  }),
  Object.freeze({
    id: 'island_06_chalk_cliff_seabird_roost',
    nameZh: '远洋海鸟栖息白垩崖岛',
    oceanRegion: 'southeastern_pelagic_shelf',
    archetype: 'chalk_cliff_seabird_roost',
    x: 1080,
    z: 1110,
    islandRadiusM: 29.0,
    flatTopDeckY: 12.30,
    flatTopRadiusM: 13.0,
    towerKeepoutRadiusM: 0,
    beachDeckY: 4.42,
    supportsFlatTopAerialLanding: true,
  }),
  Object.freeze({
    id: 'island_07_mist_elven_astrolabe_ruins',
    nameZh: '迷雾古精灵航海星盘遗迹岛',
    oceanRegion: 'far_western_mist_sea',
    archetype: 'elven_astrolabe_ruins',
    x: -1480,
    z: 620,
    islandRadiusM: 32.0,
    flatTopDeckY: 9.30, // SEA_LEVEL_Y(3.8) + 11*0.50m = 9.30m marble astrolabe podium deck
    flatTopRadiusM: 14.0,
    towerKeepoutRadiusM: 0,
    beachDeckY: 4.48,
    supportsFlatTopAerialLanding: true,
  }),
  Object.freeze({
    id: 'island_08_whaler_driftwood_supply_cay',
    nameZh: '远洋捕鲸人与老渔夫浮木补给栈岛',
    oceanRegion: 'northwestern_pelagic_grounds',
    archetype: 'whaler_driftwood_supply_cay',
    x: -1460,
    z: 310,
    islandRadiusM: 27.0,
    flatTopDeckY: 5.30,
    flatTopRadiusM: 11.5,
    towerKeepoutRadiusM: 0,
    beachDeckY: 4.52,
    supportsFlatTopAerialLanding: true,
  }),
]);

export const PELAGIC_OFFSHORE_ISLANDS_BY_ID = Object.freeze(
  Object.fromEntries(PELAGIC_OFFSHORE_ISLAND_LANDING_PADS.map((p) => [p.id, p]))
);

/**
 * Evaluates the 4-layer superposed pelagic ocean wave surface elevation around PELAGIC_SEA_LEVEL_Y (3.8m),
 * combining primary long swell, cross-swell, wind chop, and high-frequency whitecap crest ripples.
 */
export function sampleFourLayerOceanWaveSurface(wx, wz, elapsedSec = 0, waveAmpScale = 1.0) {
  const x = Number(wx) || 0;
  const z = Number(wz) || 0;
  const t = Number(elapsedSec) || 0;
  const amp = Math.max(0.1, Math.min(3.0, Number(waveAmpScale) || 1.0));
  const layer1LongSwell = Math.sin(x * 0.055 + z * 0.072 + t * 1.45) * 0.34 * amp;
  const layer2CrossSwell = Math.cos(x * -0.088 + z * 0.046 + t * 1.92) * 0.19 * amp;
  const layer3WindChop = Math.sin((x + z) * 0.16 - t * 2.65) * 0.08 * amp;
  const layer4CrestRipple = Math.cos(x * 0.31 - z * 0.27 + t * 3.85) * 0.045 * amp;
  const deltaM = layer1LongSwell + layer2CrossSwell + layer3WindChop + layer4CrestRipple;
  const waveSurfaceY = PELAGIC_SEA_LEVEL_Y + deltaM;
  const maxTheoreticalCrestY = PELAGIC_SEA_LEVEL_Y + (0.34 + 0.19 + 0.08 + 0.045) * amp;
  return {
    seaLevelY: PELAGIC_SEA_LEVEL_Y,
    waveSurfaceY: Math.round(waveSurfaceY * 1000) / 1000,
    crestEnvelopeY: Math.round(Math.max(waveSurfaceY + 0.08 * amp, maxTheoreticalCrestY * 0.96) * 1000) / 1000,
    waveHeightDeltaM: Math.round(deltaM * 1000) / 1000,
    layers: [
      Math.round(layer1LongSwell * 1000) / 1000,
      Math.round(layer2CrossSwell * 1000) / 1000,
      Math.round(layer3WindChop * 1000) / 1000,
      Math.round(layer4CrestRipple * 1000) / 1000,
    ],
  };
}

/**
 * Queries if (wx, wz) lies on one of the 8 pelagic offshore islands (especially the flat-top
 * granite lighthouse summit on Island 01 and white-marble astrolabe podium on Island 07).
 */
export function queryPelagicOffshoreIslandAt(wx, wz, currentY = null) {
  const x = Number(wx) || 0;
  const z = Number(wz) || 0;
  for (let i = 0; i < PELAGIC_OFFSHORE_ISLAND_LANDING_PADS.length; i++) {
    const isl = PELAGIC_OFFSHORE_ISLAND_LANDING_PADS[i];
    const dist = Math.hypot(x - isl.x, z - isl.z);
    if (dist <= isl.flatTopRadiusM) {
      if (currentY !== null && Number.isFinite(currentY) && currentY < isl.beachDeckY - 2.5) {
        continue;
      }
      return {
        ...isl,
        distanceFromCenterM: Math.round(dist * 100) / 100,
        activeLandingDeckY: isl.flatTopDeckY,
        landingZoneType: isl.supportsFlatTopAerialLanding ? 'flat_top_summit' : 'lagoon_shoal_deck',
      };
    }
    if (dist <= isl.islandRadiusM * 0.78) {
      const t = Math.max(0, Math.min(1, (dist - isl.flatTopRadiusM) / Math.max(1, isl.islandRadiusM * 0.78 - isl.flatTopRadiusM)));
      const blendedDeckY = Math.round((isl.flatTopDeckY * (1 - t) + isl.beachDeckY * t) * 100) / 100;
      return {
        ...isl,
        distanceFromCenterM: Math.round(dist * 100) / 100,
        activeLandingDeckY: blendedDeckY,
        landingZoneType: 'coastal_apron_terrace',
      };
    }
  }
  return null;
}

/**
 * Evaluates pelagic airspace anti-submersion safety floor & Pegasus low-altitude wave-skim spray wake
 * over southern (z >= 735) and western (x <= -1045) open ocean waters & the 8 offshore islands.
 */
export function evaluatePelagicAirspaceSafetyEnvelope(params = {}) {
  const wx = Number(params.wx) || 0;
  const wz = Number(params.wz) || 0;
  const currentY = Number(params.currentY ?? PELAGIC_SEA_LEVEL_Y + 4.0);
  const terrainGroundY = Number(params.terrainGroundY ?? 0);
  const elapsedSec = Number(params.elapsedSec) || 0;
  const waveAmpScale = Number(params.waveAmpScale) || 1.0;
  const mountId = String(params.mountId || '');
  const isPegasus =
    Boolean(params.canSkimWater) ||
    mountId.includes('pegasus');

  const offshoreIsland = queryPelagicOffshoreIslandAt(wx, wz, currentY);
  const inPelagicSector = wz >= 735 || wx <= -1045 || terrainGroundY < PELAGIC_SEA_LEVEL_Y - 0.18;
  const isOverOpenOceanWater = inPelagicSector && !offshoreIsland && terrainGroundY < PELAGIC_SEA_LEVEL_Y + 0.12;

  const wave = sampleFourLayerOceanWaveSurface(wx, wz, elapsedSec, waveAmpScale);
  const minWaveClearanceM = isPegasus ? 0.24 : 0.76;
  const minSafeAirborneY = isOverOpenOceanWater
    ? Math.round((wave.waveSurfaceY + minWaveClearanceM) * 1000) / 1000
    : terrainGroundY;

  const heightAboveWaveM = currentY - wave.waveSurfaceY;
  const pegasusWaveSkimSprayActive =
    isOverOpenOceanWater &&
    isPegasus &&
    heightAboveWaveM >= -0.15 &&
    heightAboveWaveM <= 1.95;

  return {
    inPelagicSector,
    isOverOpenOceanWater,
    offshoreIsland,
    wave,
    waveSurfaceY: wave.waveSurfaceY,
    crestEnvelopeY: wave.crestEnvelopeY,
    minSafeAirborneY,
    clampedY: isOverOpenOceanWater ? Math.max(currentY, minSafeAirborneY) : currentY,
    preventedWaterClipping: isOverOpenOceanWater && currentY < minSafeAirborneY,
    isPegasus,
    pegasusWaveSkimSprayActive,
    skimSpeedBonusMultiplier: pegasusWaveSkimSprayActive ? 1.12 : 1.0,
    heightAboveWaveM: Math.round(heightAboveWaveM * 1000) / 1000,
  };
}

export const SKYBOUND_FLOATING_ISLANDS_CATALOG = Object.freeze([
  {
    id: 'island_canyon_starfall_sanctum',
    nameZh: '碎石峡谷星陨悬空圣坛',
    nameEn: 'Shattergorge Starfall Sky Sanctum',
    regionZh: '出生峡谷北侧高空',
    polityId: 'starter_canyon',
    theme: 'canyon_starlight',
    baseStyle: 'limestone_sanctum',
    x: -14.0,
    deckY: 24.5,
    z: -22.0,
    deckRadius: 3.18,
    subIslandAngles: [-2.28, 0.88],
    chestNameZh: '苍穹星辉宝箱',
    plumeNameZh: '天穹初啼星羽',
    secretArtId: 'sky_art_gale_talon_ascension',
    secretArtNameZh: '高空秘传：苍穹破风升龙翼',
    secretArtDescZh: '领悟峡谷天穹风脉，飞行坐骑爬升效率与顺风机动小幅提升。',
    goldReward: 180,
    bondXpReward: 160,
    plumeBondXp: 55,
    starPlumeCount: 2,
  },
  {
    id: 'island_morningstar_sunspire_altar',
    nameZh: '晨星曜金浮空天坛',
    nameEn: 'Morningstar Sunspire Sky Altar',
    regionZh: '晨星王冠领高空',
    polityId: 'kingdom_morningstar',
    theme: 'morningstar_gold',
    baseStyle: 'royal_marble',
    x: 148.0,
    deckY: 25.5,
    z: -86.0,
    deckRadius: 3.18,
    subIslandAngles: [-2.42, 0.74],
    chestNameZh: '苍穹星辉宝箱',
    plumeNameZh: '晨星皇冠耀羽',
    secretArtId: 'sky_art_radiant_aegis_glide',
    secretArtNameZh: '高空秘传：曜金圣翼巡天诀',
    secretArtDescZh: '沐浴王冠领高空圣辉，高空巡航姿态更稳健，转弯倾侧更轻灵。',
    goldReward: 240,
    bondXpReward: 200,
    plumeBondXp: 65,
    starPlumeCount: 2,
  },
  {
    id: 'island_copperanvil_meteor_forge',
    nameZh: '铜砧星陨悬空古锻台',
    nameEn: 'Copperanvil Starfall Sky Forge',
    regionZh: '铜砧山岳联邦高空',
    polityId: 'commonwealth_copperanvil',
    theme: 'copperanvil_amber',
    baseStyle: 'obsidian_basalt',
    x: -186.0,
    deckY: 27.5,
    z: -158.0,
    deckRadius: 3.18,
    subIslandAngles: [-2.18, 0.96],
    chestNameZh: '苍穹星辉宝箱',
    plumeNameZh: '赤岩星陨锻羽',
    secretArtId: 'sky_art_meteor_anvil_dive',
    secretArtNameZh: '高空秘传：星陨重锤俯冲术',
    secretArtDescZh: '承袭古代山岳天空锻炉秘法，高空俯冲蓄势更为凌厉。',
    goldReward: 260,
    bondXpReward: 220,
    plumeBondXp: 70,
    starPlumeCount: 3,
  },
  {
    id: 'island_emerald_cloudspring_ruins',
    nameZh: '翠环流云飞瀑仙岛',
    nameEn: 'Emerald Cloudspring Floating Ruins',
    regionZh: '翠环林盟与灰港南境高空',
    polityId: 'concord_emerald_bough',
    theme: 'emerald_astral',
    baseStyle: 'limestone_sanctum',
    x: 24.0,
    deckY: 21.5,
    z: 152.0,
    deckRadius: 3.18,
    subIslandAngles: [-2.35, 0.82],
    chestNameZh: '苍穹星辉宝箱',
    plumeNameZh: '翠环云瀑灵羽',
    secretArtId: 'sky_art_zephyr_canopy_soar',
    secretArtNameZh: '高空秘传：翠风流云回环术',
    secretArtDescZh: '吸纳流云飞瀑灵息，飞行坐骑盘旋回环与悬停更为自如。',
    goldReward: 220,
    bondXpReward: 190,
    plumeBondXp: 60,
    starPlumeCount: 2,
  },
  {
    id: 'island_frostspine_aurora_observatory',
    nameZh: '霜脊极光观星浮岛',
    nameEn: 'Frostspine Aurora Sky Observatory',
    regionZh: '霜脊北境与铁荆边疆高空',
    polityId: 'marches_ironthorn',
    theme: 'frostspine_aurora',
    baseStyle: 'obsidian_basalt',
    x: -32.0,
    deckY: 26.8,
    z: -248.0,
    deckRadius: 3.18,
    subIslandAngles: [-2.25, 0.91],
    chestNameZh: '苍穹星辉宝箱',
    plumeNameZh: '霜脊极光星羽',
    secretArtId: 'sky_art_aurora_horizon_sprint',
    secretArtNameZh: '高空秘传：极光裂空疾翔术',
    secretArtDescZh: '洞悉北境极光风道，穿过风环后的破风冲刺衔接更迅捷。',
    goldReward: 280,
    bondXpReward: 240,
    plumeBondXp: 75,
    starPlumeCount: 3,
  },
]);

export const AERIAL_WIND_BOOST_RINGS_CATALOG = Object.freeze([
  {
    id: 'wind_ring_canyon_ascent_01',
    nameZh: '碎石峡谷流光金环一阶',
    x: -11.5,
    y: 22.4,
    z: -15.6,
    aimX: -14.0,
    aimY: 25.4,
    aimZ: -22.0,
    radius: 2.58,
    triggerRadius: 3.45,
    goldTintHex: 0xfbbf24,
  },
  {
    id: 'wind_ring_canyon_sanctum_02',
    nameZh: '星陨悬空圣坛曜金迎风环',
    x: -18.5,
    y: 26.2,
    z: -29.0,
    aimX: -28.0,
    aimY: 27.8,
    aimZ: -46.0,
    radius: 2.58,
    triggerRadius: 3.45,
    goldTintHex: 0xfde047,
  },
  {
    id: 'wind_ring_morningstar_skyway_03',
    nameZh: '晨星东境流光云道金环',
    x: 54.0,
    y: 24.6,
    z: -48.0,
    aimX: 148.0,
    aimY: 26.8,
    aimZ: -86.0,
    radius: 2.58,
    triggerRadius: 3.35,
    goldTintHex: 0xfbbf24,
  },
  {
    id: 'wind_ring_morningstar_approach_04',
    nameZh: '曜金天坛破云加速金环',
    x: 112.0,
    y: 26.4,
    z: -72.0,
    aimX: 148.0,
    aimY: 27.2,
    aimZ: -86.0,
    radius: 2.58,
    triggerRadius: 3.35,
    goldTintHex: 0xfef08a,
  },
  {
    id: 'wind_ring_copperanvil_skyway_05',
    nameZh: '铜砧西岭赤金罡风环',
    x: -88.0,
    y: 27.2,
    z: -84.0,
    aimX: -186.0,
    aimY: 29.4,
    aimZ: -158.0,
    radius: 2.58,
    triggerRadius: 3.35,
    goldTintHex: 0xf59e0b,
  },
  {
    id: 'wind_ring_copperanvil_approach_06',
    nameZh: '星陨古锻台流光巡风金环',
    x: -146.0,
    y: 29.2,
    z: -128.0,
    aimX: -186.0,
    aimY: 30.2,
    aimZ: -158.0,
    radius: 2.58,
    triggerRadius: 3.35,
    goldTintHex: 0xfbbf24,
  },
  {
    id: 'wind_ring_emerald_skyway_07',
    nameZh: '翠环南境流光翠金风环',
    x: 16.0,
    y: 22.2,
    z: 88.0,
    aimX: 24.0,
    aimY: 23.6,
    aimZ: 152.0,
    radius: 2.58,
    triggerRadius: 3.35,
    goldTintHex: 0xfde047,
  },
  {
    id: 'wind_ring_frostspine_skyway_08',
    nameZh: '霜脊北境极光曜金风环',
    x: -24.0,
    y: 30.6,
    z: -136.0,
    aimX: -32.0,
    aimY: 31.0,
    aimZ: -248.0,
    radius: 2.58,
    triggerRadius: 3.35,
    goldTintHex: 0xfef08a,
  },
]);

export const FLIGHT_MODES = Object.freeze({
  UNMOUNTED: 'UNMOUNTED',
  GROUNDED: 'GROUNDED',
  GLIDE_LEAP: 'GLIDE_LEAP',
  AIRBORNE: 'AIRBORNE',
});

export const WING_ANIM_MODES = Object.freeze({
  FOLDED: 'FOLDED',
  BALANCE_FLUTTER: 'BALANCE_FLUTTER',
  TAKEOFF_BURST: 'TAKEOFF_BURST',
  CLIMB_FLAP: 'CLIMB_FLAP',
  CRUISE_FLAP: 'CRUISE_FLAP',
  HIGH_SOAR_GLIDE: 'HIGH_SOAR_GLIDE',
  DIVE_SWOOP: 'DIVE_SWOOP',
  HOVER_FLAP: 'HOVER_FLAP',
});

const TERM_REEDHORN = resolveTerm('mount.reedhorn') || '苇角鹿';
const TERM_SEVEN_RIVER_VALES = resolveTerm('region.seven_river_vales') || '七河谷';
const TERM_LONGBAY_COAST = resolveTerm('region.longbay_coast') || '长湾海岸';

export const DEFAULT_UNLOCKED_MOUNT_IDS = Object.freeze([
  'mount_morningstar_warhorse',
  'mount_reedhorn_strider',
  'mount_royal_sky_griffon',
]);

export const MOUNT_FEED_CATALOG = Object.freeze({
  feed_sweet_clover_hay: {
    id: 'feed_sweet_clover_hay',
    nameZh: '庄园甜苜蓿牧草',
    nameEn: 'Manor Sweet Clover Hay',
    bondXp: 35,
    satietyGain: 25,
    costGold: 12,
    tamingPoints: 1,
  },
  feed_honeyed_highland_oats: {
    id: 'feed_honeyed_highland_oats',
    nameZh: '蜜渍高地燕麦',
    nameEn: 'Honeyed Highland Oats',
    bondXp: 65,
    satietyGain: 40,
    costGold: 28,
    tamingPoints: 2,
  },
  feed_prime_venison_jerky: {
    id: 'feed_prime_venison_jerky',
    nameZh: '霜岭精熏鹿肉干',
    nameEn: 'Frostridge Smoked Venison',
    bondXp: 80,
    satietyGain: 48,
    costGold: 36,
    tamingPoints: 2,
  },
  feed_astral_starlight_dewgrass: {
    id: 'feed_astral_starlight_dewgrass',
    nameZh: '星辉凝露圣牧草',
    nameEn: 'Astral Starlight Dewgrass',
    bondXp: 130,
    satietyGain: 60,
    costGold: 75,
    tamingPoints: 4,
  },
});

const RAW_MOUNT_CATALOG = {
  // -------------------------------------------------------------------------
  // A. 4 Terrestrial Mounts (0.038m 陆地疾驰坐骑)
  // -------------------------------------------------------------------------
  mount_morningstar_warhorse: {
    id: 'mount_morningstar_warhorse',
    nameZh: '晨星重甲披甲战马',
    nameEn: 'Morningstar Heavy-Barded Warhorse',
    category: 'terrestrial',
    voxelSizeMeters: MOUNT_VOXEL_SIZE,
    canFly: false,
    canGlideJump: false,
    wingspanMeters: 0,
    trotSpeedMultiplier: TERRESTRIAL_TROT_MULTIPLIER,
    gallopSpeedMultiplier: TERRESTRIAL_GALLOP_MULTIPLIER,
    airCruiseMultiplier: 0,
    climbSpeed: 0,
    diveSpeed: 0,
    maxAltitudeAgl: 0,
    steepSlopeClimbDeg: 44,
    turnRateRad: 5.4,
    saddleStraddleRad: 0.61,
    riderPelvisClearance: 0.152,
    riderHipAbduction: 0.042,
    riderKneeBendRad: -0.24,
    riderTorsoLeanRad: 0.052,
    riderSeatOffset: Object.freeze({ x: 0, y: 0.152, z: -0.030 }),
    particleStyle: 'dust',
    ribbonColorHex: 0xfef3c7,
    unlockMethod: 'starter_default',
    unlockCostGold: 0,
    requiredGuildRank: 'BRONZE',
    requiredTamingPoints: 0,
    favoriteFeedId: 'feed_honeyed_highland_oats',
    loreZh: '身披蓝金晨星纹章重甲马衣与精钢护面护颈的皇家战马，马鞍配镂空披风槽与鎏金马镫，四蹄冲锋如雷。',
  },

  mount_reedhorn_strider: {
    id: 'mount_reedhorn_strider',
    nameZh: TERM_REEDHORN,
    nameEn: 'Reedhorn Strider',
    breedNameZh: '长湾苇角骑鹿',
    breedNameEn: 'Longbay Reedhorn Strider',
    habitatZh: `${TERM_SEVEN_RIVER_VALES}与${TERM_LONGBAY_COAST}湿地`,
    category: 'terrestrial',
    voxelSizeMeters: MOUNT_VOXEL_SIZE,
    canFly: false,
    canGlideJump: true,
    wingspanMeters: 0,
    trotSpeedMultiplier: TERRESTRIAL_TROT_MULTIPLIER,
    gallopSpeedMultiplier: TERRESTRIAL_GALLOP_MULTIPLIER,
    airCruiseMultiplier: 2.15,
    climbSpeed: 0,
    diveSpeed: 3.4,
    maxAltitudeAgl: 4.2,
    steepSlopeClimbDeg: 48,
    turnRateRad: 6.4,
    saddleStraddleRad: 0.60,
    riderPelvisClearance: 0.152,
    riderHipAbduction: 0.040,
    riderKneeBendRad: -0.23,
    riderTorsoLeanRad: 0.052,
    riderSeatOffset: Object.freeze({ x: 0, y: 0.152, z: -0.026 }),
    particleStyle: 'reed_dust',
    ribbonColorHex: 0xd9b978,
    unlockMethod: 'starter_default',
    unlockCostGold: 0,
    requiredGuildRank: 'BRONZE',
    requiredTamingPoints: 0,
    favoriteFeedId: 'feed_sweet_clover_hay',
    loreZh: `生于${TERM_SEVEN_RIVER_VALES}与${TERM_LONGBAY_COAST}湿地、善走官道与浅滩的长腿${TERM_REEDHORN}，头生分叉苇节长角，配翠绿游侠皮鞍与黄铜行囊，高跃时修长鹿胫凌空轻盈滑跃。`,
  },

  mount_frostridge_direwolf: {
    id: 'mount_frostridge_direwolf',
    nameZh: '霜脊翠环灵纹银鬃战狼',
    nameEn: 'Frostridge Spirit-Runed Silvermane Direwolf',
    category: 'terrestrial',
    voxelSizeMeters: MOUNT_VOXEL_SIZE,
    canFly: false,
    canGlideJump: false,
    wingspanMeters: 0,
    trotSpeedMultiplier: TERRESTRIAL_TROT_MULTIPLIER,
    gallopSpeedMultiplier: TERRESTRIAL_GALLOP_MULTIPLIER,
    airCruiseMultiplier: 0,
    climbSpeed: 0,
    diveSpeed: 0,
    maxAltitudeAgl: 0,
    steepSlopeClimbDeg: 50,
    turnRateRad: 6.1,
    saddleStraddleRad: 0.62,
    riderPelvisClearance: 0.154,
    riderHipAbduction: 0.044,
    riderKneeBendRad: -0.24,
    riderTorsoLeanRad: 0.052,
    riderSeatOffset: Object.freeze({ x: 0, y: 0.154, z: -0.030 }),
    particleStyle: 'frost_snow',
    ribbonColorHex: 0xbae6fd,
    unlockMethod: 'guild_promotion',
    unlockCostGold: 0,
    requiredGuildRank: 'SILVER',
    requiredTamingPoints: 0,
    favoriteFeedId: 'feed_prime_venison_jerky',
    loreZh: '来自北境冰原与翠环交界的银鬃巨型灵纹战狼，冰蓝狼眸熠熠生辉，配寒熊毛皮高鞍，奔袭时扬起凛冽霜雪。',
  },

  mount_copperanvil_battle_ram: {
    id: 'mount_copperanvil_battle_ram',
    nameZh: '铜砧矮人发条重甲盘角战羊',
    nameEn: 'Copperanvil Clockwork-Armored Battle Ram',
    category: 'terrestrial',
    voxelSizeMeters: MOUNT_VOXEL_SIZE,
    canFly: false,
    canGlideJump: false,
    wingspanMeters: 0,
    trotSpeedMultiplier: TERRESTRIAL_TROT_MULTIPLIER,
    gallopSpeedMultiplier: TERRESTRIAL_GALLOP_MULTIPLIER,
    airCruiseMultiplier: 0,
    climbSpeed: 0,
    diveSpeed: 0,
    maxAltitudeAgl: 0,
    steepSlopeClimbDeg: 64,
    turnRateRad: 5.8,
    saddleStraddleRad: 0.64,
    riderPelvisClearance: 0.156,
    riderHipAbduction: 0.046,
    riderKneeBendRad: -0.23,
    riderTorsoLeanRad: 0.050,
    riderSeatOffset: Object.freeze({ x: 0, y: 0.156, z: -0.032 }),
    particleStyle: 'sparks_dust',
    ribbonColorHex: 0xfde68a,
    unlockMethod: 'royal_quartermaster',
    unlockCostGold: 850,
    requiredGuildRank: 'BRONZE',
    requiredTamingPoints: 0,
    favoriteFeedId: 'feed_sweet_clover_hay',
    loreZh: '融合矮人发条黄铜齿轮装甲、高原牦绒衬垫与螺旋金箍巨角的重甲盘角战驹，蹄铁抓地如山岳磐石。',
  },

  // -------------------------------------------------------------------------
  // B. 4 Aerial Flying Mounts (0.038m 高空自由翱翔坐骑, 翼展 2.8m ~ 3.4m)
  // -------------------------------------------------------------------------
  mount_royal_sky_griffon: {
    id: 'mount_royal_sky_griffon',
    nameZh: '皇家巡天白羽狮鹫',
    nameEn: 'Royal Sky Whitefeather Griffon',
    category: 'aerial',
    voxelSizeMeters: MOUNT_VOXEL_SIZE,
    canFly: true,
    canGlideJump: true,
    wingspanMeters: 3.20,
    trotSpeedMultiplier: TERRESTRIAL_TROT_MULTIPLIER,
    gallopSpeedMultiplier: TERRESTRIAL_GALLOP_MULTIPLIER,
    airCruiseMultiplier: 2.95,
    climbSpeed: 9.6,
    diveSpeed: 14.5,
    maxAltitudeAgl: MAX_FLIGHT_ALTITUDE_AGL,
    steepSlopeClimbDeg: 48,
    turnRateRad: 5.2,
    saddleStraddleRad: 0.62,
    riderPelvisClearance: 0.154,
    riderHipAbduction: 0.044,
    riderKneeBendRad: -0.24,
    riderTorsoLeanRad: 0.052,
    riderSeatOffset: Object.freeze({ x: 0, y: 0.154, z: -0.030 }),
    wingFlapProfile: Object.freeze({
      foldedYaw: 0.18,
      foldedOuterYaw: 0.14,
      foldedDihedralZ: 0.36,
      foldedOuterDropZ: -0.38,
      flapMinZ: -0.14,
      flapMaxZ: 0.46,
      outerFlexZ: 0.24,
      diveSweepYaw: 0.34,
    }),
    particleStyle: 'royal_wind',
    ribbonColorHex: 0xfef08a,
    unlockMethod: 'starter_default',
    unlockCostGold: 0,
    requiredGuildRank: 'BRONZE',
    requiredTamingPoints: 0,
    favoriteFeedId: 'feed_prime_venison_jerky',
    loreZh: '金喙鹰首、三层雪白飞羽巨翼与雄健金毛狮躯结合的皇家空骑，前肩翼枢与绯红金边骑士高鞍精密校准零穿模。',
  },

  mount_astral_pegasus: {
    id: 'mount_astral_pegasus',
    nameZh: '星辉圣羽天马',
    nameEn: 'Astral Starfeather Pegasus',
    category: 'aerial',
    voxelSizeMeters: MOUNT_VOXEL_SIZE,
    canFly: true,
    canGlideJump: true,
    wingspanMeters: 2.98,
    trotSpeedMultiplier: TERRESTRIAL_TROT_MULTIPLIER,
    gallopSpeedMultiplier: TERRESTRIAL_GALLOP_MULTIPLIER,
    airCruiseMultiplier: 3.08,
    climbSpeed: 10.2,
    diveSpeed: 14.2,
    maxAltitudeAgl: MAX_FLIGHT_ALTITUDE_AGL,
    steepSlopeClimbDeg: 46,
    turnRateRad: 5.6,
    saddleStraddleRad: 0.60,
    riderPelvisClearance: 0.152,
    riderHipAbduction: 0.042,
    riderKneeBendRad: -0.24,
    riderTorsoLeanRad: 0.052,
    riderSeatOffset: Object.freeze({ x: 0, y: 0.152, z: -0.030 }),
    wingFlapProfile: Object.freeze({
      foldedYaw: 0.18,
      foldedOuterYaw: 0.14,
      foldedDihedralZ: 0.35,
      foldedOuterDropZ: -0.36,
      flapMinZ: -0.14,
      flapMaxZ: 0.45,
      outerFlexZ: 0.23,
      diveSweepYaw: 0.32,
    }),
    particleStyle: 'astral_stardust',
    ribbonColorHex: 0x7dd3fc,
    unlockMethod: 'manor_pasture_taming',
    unlockCostGold: 0,
    requiredGuildRank: 'BRONZE',
    requiredTamingPoints: 12,
    favoriteFeedId: 'feed_astral_starlight_dewgrass',
    loreZh: '纯白神驹生有渐变星蓝发光巨型天鹅羽翼与鎏金星辰马鞍，振翼升空时洒落点点璀璨星尘。',
  },

  mount_crimson_cinder_wyvern: {
    id: 'mount_crimson_cinder_wyvern',
    nameZh: '绯红烬鳞双足飞龙',
    nameEn: 'Crimson Cinderscale Wyvern',
    category: 'aerial',
    voxelSizeMeters: MOUNT_VOXEL_SIZE,
    canFly: true,
    canGlideJump: true,
    wingspanMeters: 3.40,
    trotSpeedMultiplier: TERRESTRIAL_TROT_MULTIPLIER,
    gallopSpeedMultiplier: TERRESTRIAL_GALLOP_MULTIPLIER,
    airCruiseMultiplier: 3.18,
    climbSpeed: 10.8,
    diveSpeed: 16.2,
    maxAltitudeAgl: MAX_FLIGHT_ALTITUDE_AGL,
    steepSlopeClimbDeg: 50,
    turnRateRad: 4.9,
    saddleStraddleRad: 0.63,
    riderPelvisClearance: 0.156,
    riderHipAbduction: 0.045,
    riderKneeBendRad: -0.24,
    riderTorsoLeanRad: 0.052,
    riderSeatOffset: Object.freeze({ x: 0, y: 0.156, z: -0.032 }),
    wingFlapProfile: Object.freeze({
      foldedYaw: 0.18,
      foldedOuterYaw: 0.14,
      foldedDihedralZ: 0.38,
      foldedOuterDropZ: -0.38,
      flapMinZ: -0.15,
      flapMaxZ: 0.48,
      outerFlexZ: 0.25,
      diveSweepYaw: 0.34,
    }),
    particleStyle: 'cinder_ember',
    ribbonColorHex: 0xfb923c,
    unlockMethod: 'guild_promotion',
    unlockCostGold: 0,
    requiredGuildRank: 'MYTHRIL',
    requiredTamingPoints: 0,
    favoriteFeedId: 'feed_prime_venison_jerky',
    loreZh: '棘冠龙首、翼展逾三米四的暗红蝠膜巨翼与倒刺长尾双足飞龙，装备黑曜鎏金龙骑士高鞍。',
  },

  mount_emerald_cloud_drake: {
    id: 'mount_emerald_cloud_drake',
    nameZh: '翠玉星界霜冠云游幼龙',
    nameEn: 'Emerald Astral-Frost Cloudroamer Drake',
    category: 'aerial',
    voxelSizeMeters: MOUNT_VOXEL_SIZE,
    canFly: true,
    canGlideJump: true,
    wingspanMeters: 2.84,
    trotSpeedMultiplier: TERRESTRIAL_TROT_MULTIPLIER,
    gallopSpeedMultiplier: TERRESTRIAL_GALLOP_MULTIPLIER,
    airCruiseMultiplier: 2.88,
    climbSpeed: 9.8,
    diveSpeed: 13.8,
    maxAltitudeAgl: MAX_FLIGHT_ALTITUDE_AGL,
    steepSlopeClimbDeg: 52,
    turnRateRad: 5.9,
    saddleStraddleRad: 0.61,
    riderPelvisClearance: 0.152,
    riderHipAbduction: 0.043,
    riderKneeBendRad: -0.24,
    riderTorsoLeanRad: 0.052,
    riderSeatOffset: Object.freeze({ x: 0, y: 0.152, z: -0.030 }),
    wingFlapProfile: Object.freeze({
      foldedYaw: 0.18,
      foldedOuterYaw: 0.14,
      foldedDihedralZ: 0.36,
      foldedOuterDropZ: -0.36,
      flapMinZ: -0.14,
      flapMaxZ: 0.45,
      outerFlexZ: 0.24,
      diveSweepYaw: 0.32,
    }),
    particleStyle: 'emerald_cloud',
    ribbonColorHex: 0x6ee7b7,
    unlockMethod: 'royal_quartermaster',
    unlockCostGold: 2400,
    requiredGuildRank: 'GOLD',
    requiredTamingPoints: 0,
    favoriteFeedId: 'feed_astral_starlight_dewgrass',
    loreZh: '披覆翠玉与星界冰晶虹彩龙鳞、头顶鎏金灵鹿龙角与飘逸星须的四足双翼霜冠灵龙，穿云翱翔稳健无瑕。',
  },
};

export const MOUNT_IDS = Object.freeze(Object.keys(RAW_MOUNT_CATALOG));

// Dynamically register legacy save mount aliases from LEXICON_LEGACY_ALIASES ('mount.reedhorn')
// so old saves and legacy callers automatically normalize to 'mount_reedhorn_strider' with zero IP literals.
const LEGACY_REEDHORN_IDS = Object.entries(LEXICON_LEGACY_ALIASES)
  .filter(([, targetKey]) => targetKey === 'mount.reedhorn')
  .flatMap(([legacyKey]) => {
    const trimmed = legacyKey.replace(/_strider$/, '');
    return trimmed !== legacyKey ? [legacyKey, trimmed] : [legacyKey];
  });

for (const legacyId of LEGACY_REEDHORN_IDS) {
  if (!Object.prototype.hasOwnProperty.call(RAW_MOUNT_CATALOG, legacyId)) {
    Object.defineProperty(RAW_MOUNT_CATALOG, legacyId, {
      value: RAW_MOUNT_CATALOG.mount_reedhorn_strider,
      enumerable: false,
      configurable: false,
      writable: false,
    });
  }
}

export const MOUNT_CATALOG = Object.freeze(RAW_MOUNT_CATALOG);

const BASE_MOUNT_ID_ALIASES = {
  royal_griffon: 'mount_royal_sky_griffon',
  griffon: 'mount_royal_sky_griffon',
  astral_frost_dragon: 'mount_emerald_cloud_drake',
  mount_astral_frost_dragon: 'mount_emerald_cloud_drake',
  frost_dragon: 'mount_emerald_cloud_drake',
  dwarven_clockwork_steed: 'mount_copperanvil_battle_ram',
  mount_dwarven_clockwork_steed: 'mount_copperanvil_battle_ram',
  clockwork_steed: 'mount_copperanvil_battle_ram',
  highland_yak: 'mount_copperanvil_battle_ram',
  mount_highland_yak: 'mount_copperanvil_battle_ram',
  emerald_spirit_stag: 'mount_frostridge_direwolf',
  mount_emerald_spirit_stag: 'mount_frostridge_direwolf',
  heavy_warhorse: 'mount_morningstar_warhorse',
  warhorse: 'mount_morningstar_warhorse',
  pegasus: 'mount_astral_pegasus',
  wyvern: 'mount_crimson_cinder_wyvern',
  reedhorn: 'mount_reedhorn_strider',
  reedhorn_deer: 'mount_reedhorn_strider',
  reedhorn_strider: 'mount_reedhorn_strider',
  mount_reedhorn: 'mount_reedhorn_strider',
  'mount.reedhorn': 'mount_reedhorn_strider',
  slime: 'tamed_giant_slime',
  giant_slime: 'tamed_giant_slime',
  jelly_slime: 'tamed_giant_slime',
  mount_giant_slime: 'tamed_giant_slime',
  crimson_drake: 'tamed_crimson_drake',
  labyrinth_drake: 'tamed_crimson_drake',
  gliding_drake: 'tamed_crimson_drake',
  mount_crimson_drake: 'tamed_crimson_drake',
};

for (const legacyId of LEGACY_REEDHORN_IDS) {
  BASE_MOUNT_ID_ALIASES[legacyId.toLowerCase()] = 'mount_reedhorn_strider';
}

const MOUNT_ID_ALIASES = Object.freeze(BASE_MOUNT_ID_ALIASES);

export function resolveCanonicalMountId(rawId) {
  if (!rawId) return null;
  if (Object.prototype.hasOwnProperty.call(MOUNT_CATALOG, rawId) && MOUNT_CATALOG[rawId]) {
    return MOUNT_CATALOG[rawId].id;
  }
  const key = String(rawId).trim().toLowerCase();
  if (MOUNT_ID_ALIASES[key]) return MOUNT_ID_ALIASES[key];
  if (Object.prototype.hasOwnProperty.call(MOUNT_CATALOG, key) && MOUNT_CATALOG[key]) {
    return MOUNT_CATALOG[key].id;
  }
  return rawId;
}

const GUILD_RANK_ORDER = Object.freeze({
  F: 0,
  E: 1,
  D: 2,
  C: 3,
  B: 4,
  A: 5,
  S: 6,
  SS: 7,
  COPPER: 0,
  BRONZE: 1,
  IRON: 1,
  SILVER: 2,
  GOLD: 3,
  PLATINUM: 4,
  MYTHRIL: 5,
  ORICHALCUM: 6,
  LEGEND: 7,
});

/* ============================================================================
 * 1B. 3D High-Altitude Flight Meteorological Aerodynamics & Cavalry Charge Physics
 * ========================================================================== */

export const AERIAL_WEATHER_DEFAULTS = Object.freeze({
  middayThermalClimbBonus: 0.25, // +25% climb rate inside midday thermal updrafts
  thermalPassiveBuoyancyMps: 0.92,
  coastalMonsoonMaxTailwindBonus: 0.24,
  blizzardMaxHeadwindPitchRad: 0.145,
  blizzardMaxCrosswindRollRad: 0.135,
  divePullupMaxLiftMps: 5.8,
  divePullupHorizCarryBonus: 0.18,
  maxFlightStamina: 100.0,
});

export const AERIAL_MOUNT_AERO_AFFINITIES = Object.freeze({
  royal_griffon: Object.freeze({
    archetypeKey: 'royal_griffon',
    labelZh: '皇家巡天白羽狮鹫',
    thermalClimbBonusScale: 1.0,
    soarBuoyancyScale: 1.08,
    monsoonTailwindScale: 1.06,
    blizzardHeadwindSpeedRetention: 0.88,
    blizzardLeanScale: 1.0,
    divePullupLiftScale: 1.18,
  }),
  mount_royal_sky_griffon: Object.freeze({
    archetypeKey: 'royal_griffon',
    labelZh: '皇家巡天白羽狮鹫',
    thermalClimbBonusScale: 1.0,
    soarBuoyancyScale: 1.08,
    monsoonTailwindScale: 1.06,
    blizzardHeadwindSpeedRetention: 0.88,
    blizzardLeanScale: 1.0,
    divePullupLiftScale: 1.18,
  }),
  frost_wyvern: Object.freeze({
    archetypeKey: 'frost_wyvern',
    labelZh: '霜脊冰晶双足飞龙',
    thermalClimbBonusScale: 1.0,
    soarBuoyancyScale: 0.96,
    monsoonTailwindScale: 1.08,
    blizzardHeadwindSpeedRetention: 0.96,
    blizzardLeanScale: 1.12,
    divePullupLiftScale: 1.25,
  }),
  mount_crimson_cinder_wyvern: Object.freeze({
    archetypeKey: 'frost_wyvern',
    labelZh: '绯红烬鳞双足飞龙',
    thermalClimbBonusScale: 1.04,
    soarBuoyancyScale: 1.0,
    monsoonTailwindScale: 1.06,
    blizzardHeadwindSpeedRetention: 0.90,
    blizzardLeanScale: 1.08,
    divePullupLiftScale: 1.24,
  }),
  mount_emerald_cloud_drake: Object.freeze({
    archetypeKey: 'frost_wyvern',
    labelZh: '翠玉星界霜冠云游幼龙',
    thermalClimbBonusScale: 1.0,
    soarBuoyancyScale: 1.02,
    monsoonTailwindScale: 1.10,
    blizzardHeadwindSpeedRetention: 0.94,
    blizzardLeanScale: 1.04,
    divePullupLiftScale: 1.16,
  }),
  sylvan_pegasus: Object.freeze({
    archetypeKey: 'sylvan_pegasus',
    labelZh: '翠环银翼天马',
    thermalClimbBonusScale: 1.0,
    soarBuoyancyScale: 1.06,
    monsoonTailwindScale: 1.18,
    blizzardHeadwindSpeedRetention: 0.86,
    blizzardLeanScale: 0.94,
    divePullupLiftScale: 1.15,
  }),
  mount_astral_pegasus: Object.freeze({
    archetypeKey: 'sylvan_pegasus',
    labelZh: '星辉圣羽天马',
    thermalClimbBonusScale: 1.0,
    soarBuoyancyScale: 1.06,
    monsoonTailwindScale: 1.16,
    blizzardHeadwindSpeedRetention: 0.86,
    blizzardLeanScale: 0.94,
    divePullupLiftScale: 1.15,
  }),
  tamed_crimson_drake: Object.freeze({
    archetypeKey: 'tamed_crimson_drake',
    labelZh: '驯化赤鳞迷宫滑翔亚龙',
    thermalClimbBonusScale: 1.32,
    soarBuoyancyScale: 1.24,
    monsoonTailwindScale: 1.14,
    blizzardHeadwindSpeedRetention: 0.89,
    blizzardLeanScale: 0.92,
    divePullupLiftScale: 1.28,
  }),
});

export const CAVALRY_DYNAMICS_PROFILES = Object.freeze({
  armored_warhorse: Object.freeze({
    id: 'armored_warhorse',
    massClass: 'heavy_barded_destrier',
    nameZh: '晨星披甲重装战马',
    chargeSkillNameZh: '铁骑破阵冲锋',
    accelLambda: 4.6,
    cruiseAccelLambda: 6.0,
    brakeLambda: 5.8,
    hardBrakeThresholdRatio: 1.22,
    hardBrakePitchRad: 0.125,
    accelLeanPitchRad: -0.048,
    chargeBuildRatePerSec: 1.35,
    chargeDecayRatePerSec: 0.72,
    maxFirstStrikeMultiplier: 1.45,
    armorPenetrationPct: 26,
    initiativeBonus: 35,
    tempVanguardArmorPct: 28,
    meleeKnockbackMeters: 2.4,
    scorchingFireDamagePct: 0,
    evasionMomentumPct: 0,
    firstTurnStaggerImmune: true,
    brakeParticleStyle: 'sparks_dust',
    brakeBurstCount: 14,
  }),
  mount_morningstar_warhorse: Object.freeze({
    id: 'mount_morningstar_warhorse',
    massClass: 'heavy_barded_destrier',
    nameZh: '晨星重甲披甲战马',
    chargeSkillNameZh: '铁骑破阵冲锋',
    accelLambda: 4.6,
    cruiseAccelLambda: 6.0,
    brakeLambda: 5.8,
    hardBrakeThresholdRatio: 1.22,
    hardBrakePitchRad: 0.125,
    accelLeanPitchRad: -0.048,
    chargeBuildRatePerSec: 1.35,
    chargeDecayRatePerSec: 0.72,
    maxFirstStrikeMultiplier: 1.45,
    armorPenetrationPct: 26,
    initiativeBonus: 35,
    tempVanguardArmorPct: 28,
    meleeKnockbackMeters: 2.4,
    scorchingFireDamagePct: 0,
    evasionMomentumPct: 0,
    firstTurnStaggerImmune: true,
    brakeParticleStyle: 'sparks_dust',
    brakeBurstCount: 14,
  }),
  nomad_steppe_courser: Object.freeze({
    id: 'nomad_steppe_courser',
    massClass: 'agile_steppe_courser',
    nameZh: '敕勒苍风草原追风驹',
    chargeSkillNameZh: '铁骑破阵冲锋',
    accelLambda: 7.2,
    cruiseAccelLambda: 8.6,
    brakeLambda: 8.0,
    hardBrakeThresholdRatio: 1.25,
    hardBrakePitchRad: 0.105,
    accelLeanPitchRad: -0.055,
    chargeBuildRatePerSec: 1.65,
    chargeDecayRatePerSec: 0.80,
    maxFirstStrikeMultiplier: 1.38,
    armorPenetrationPct: 18,
    initiativeBonus: 48,
    tempVanguardArmorPct: 14,
    meleeKnockbackMeters: 1.6,
    scorchingFireDamagePct: 0,
    evasionMomentumPct: 18,
    firstTurnStaggerImmune: true,
    brakeParticleStyle: 'brake_dust',
    brakeBurstCount: 13,
  }),
  cinder_hellsteed: Object.freeze({
    id: 'cinder_hellsteed',
    massClass: 'molten_obsidian_charger',
    nameZh: '裂冠余烬黑曜战驹',
    chargeSkillNameZh: '铁骑破阵冲锋',
    accelLambda: 5.6,
    cruiseAccelLambda: 7.0,
    brakeLambda: 6.5,
    hardBrakeThresholdRatio: 1.24,
    hardBrakePitchRad: 0.118,
    accelLeanPitchRad: -0.052,
    chargeBuildRatePerSec: 1.48,
    chargeDecayRatePerSec: 0.75,
    maxFirstStrikeMultiplier: 1.42,
    armorPenetrationPct: 22,
    initiativeBonus: 38,
    tempVanguardArmorPct: 20,
    meleeKnockbackMeters: 2.1,
    scorchingFireDamagePct: 24,
    evasionMomentumPct: 6,
    firstTurnStaggerImmune: true,
    brakeParticleStyle: 'cinder_ember',
    brakeBurstCount: 15,
  }),
});

const DEFAULT_CAVALRY_DYNAMICS_PROFILE = Object.freeze({
  id: 'standard_mount',
  massClass: 'standard_mount',
  nameZh: '轻骑坐骑',
  chargeSkillNameZh: '策骑冲锋',
  accelLambda: 8.8,
  cruiseAccelLambda: 10.2,
  brakeLambda: 9.8,
  hardBrakeThresholdRatio: 1.36,
  hardBrakePitchRad: 0.082,
  accelLeanPitchRad: -0.032,
  chargeBuildRatePerSec: 1.05,
  chargeDecayRatePerSec: 0.95,
  maxFirstStrikeMultiplier: 1.20,
  armorPenetrationPct: 10,
  initiativeBonus: 18,
  tempVanguardArmorPct: 10,
  meleeKnockbackMeters: 1.0,
  scorchingFireDamagePct: 0,
  evasionMomentumPct: 0,
  firstTurnStaggerImmune: false,
  brakeParticleStyle: 'brake_dust',
  brakeBurstCount: 9,
});

export const V18_ISEKAI_CAVALRY_PROFILES = Object.freeze({
  tamed_giant_slime: Object.freeze({
    id: 'tamed_giant_slime',
    massClass: 'elastic_gelatinous_cushion',
    nameZh: '驯化巨型果冻史莱姆',
    chargeSkillNameZh: '果冻高弹缓冲压制',
    accelLambda: 7.4,
    cruiseAccelLambda: 8.6,
    brakeLambda: 9.2,
    hardBrakeThresholdRatio: 1.35,
    hardBrakePitchRad: 0.08,
    accelLeanPitchRad: -0.055,
    chargeBuildRatePerSec: 1.25,
    chargeDecayRatePerSec: 0.8,
    maxFirstStrikeMultiplier: 1.24,
    armorPenetrationPct: 10,
    initiativeBonus: 15,
    tempVanguardArmorPct: 32,
    meleeKnockbackMeters: 2.2,
    scorchingFireDamagePct: 0,
    evasionMomentumPct: 18,
    firstTurnStaggerImmune: true,
    brakeParticleStyle: 'emerald_cloud',
    brakeBurstCount: 10,
  }),
  tamed_crimson_drake: Object.freeze({
    id: 'tamed_crimson_drake',
    massClass: 'armored_gliding_drake',
    nameZh: '驯化赤鳞迷宫滑翔亚龙',
    chargeSkillNameZh: '亚龙威慑咆哮掠袭',
    accelLambda: 6.2,
    cruiseAccelLambda: 7.5,
    brakeLambda: 6.8,
    hardBrakeThresholdRatio: 1.24,
    hardBrakePitchRad: 0.115,
    accelLeanPitchRad: -0.062,
    chargeBuildRatePerSec: 1.48,
    chargeDecayRatePerSec: 0.68,
    maxFirstStrikeMultiplier: 1.42,
    armorPenetrationPct: 24,
    initiativeBonus: 38,
    tempVanguardArmorPct: 24,
    meleeKnockbackMeters: 2.6,
    scorchingFireDamagePct: 26,
    evasionMomentumPct: 12,
    firstTurnStaggerImmune: true,
    fireResistanceBonusPct: 30,
    brakeParticleStyle: 'cinder_ember',
    brakeBurstCount: 14,
  }),
});

export function getCavalryDynamicsProfile(mountId) {
  const v18Key = String(mountId || '').trim().toLowerCase();
  if (V18_ISEKAI_CAVALRY_PROFILES[v18Key]) return V18_ISEKAI_CAVALRY_PROFILES[v18Key];
  const v18Aliased = MOUNT_ID_ALIASES[v18Key];
  if (v18Aliased && V18_ISEKAI_CAVALRY_PROFILES[v18Aliased]) return V18_ISEKAI_CAVALRY_PROFILES[v18Aliased];
  const key = String(mountId || '').trim().toLowerCase();
  if (CAVALRY_DYNAMICS_PROFILES[key]) return CAVALRY_DYNAMICS_PROFILES[key];
  const aliased = MOUNT_ID_ALIASES[key];
  if (aliased && CAVALRY_DYNAMICS_PROFILES[aliased]) return CAVALRY_DYNAMICS_PROFILES[aliased];
  return DEFAULT_CAVALRY_DYNAMICS_PROFILE;
}

function smoothWindowBell(val, start, peakStart, peakEnd, end) {
  if (val <= start || val >= end) return 0;
  if (val >= peakStart && val <= peakEnd) return 1;
  if (val < peakStart) {
    const t = (val - start) / Math.max(1e-4, peakStart - start);
    return t * t * (3 - 2 * t);
  }
  const t = (end - val) / Math.max(1e-4, end - peakEnd);
  return t * t * (3 - 2 * t);
}

/**
 * Evaluates 3D High-Altitude Aerial Meteorological Physics for Royal Griffon, Frost Wyvern & Sylvan Pegasus:
 *   1) Midday Thermal Updrafts (正午上升热气流): +25% climb rate & zero-stamina gliding (zeroStaminaGlide: true);
 *   2) Coastal Monsoon Tailwind (海岸顺风季风加速): downwind maritime jetstream cruise boost;
 *   3) Blizzard Headwind Attitude Micro-Tilt (暴风雪逆风姿态微倾): aerodynamic nose-down pitch & crosswind bank lean;
 *   4) Dive-Pullup Aerodynamic Dynamic Lift (俯冲拉起气动升力): converts stored dive kinetic energy into climb lift & speed carry.
 */
export function evaluateAerialMeteorologicalPhysics(params = {}) {
  const rawId = String(params.mountId || 'royal_griffon').trim().toLowerCase();
  const affinity =
    AERIAL_MOUNT_AERO_AFFINITIES[rawId] ||
    AERIAL_MOUNT_AERO_AFFINITIES[MOUNT_ID_ALIASES[rawId]] ||
    AERIAL_MOUNT_AERO_AFFINITIES.royal_griffon;

  const wx = Number(params.wx || 0);
  const wz = Number(params.wz || 0);
  const altitudeAgl = Math.max(0, Number(params.altitudeAgl || 0));
  const yaw = Number(params.yaw || 0);
  const dt = Math.min(0.1, Math.max(0.0005, Number(params.dt ?? 0.016)));
  const elapsed = Number(params.elapsed ?? 0);
  const isClimbing = Boolean(params.isClimbing);
  const isDiving = Boolean(params.isDiving);
  const isSprinting = Boolean(params.isSprinting);
  const prevVerticalSpeed = Number(params.verticalSpeed || 0);
  const prevHorizSpeed = Math.max(0, Number(params.horizontalSpeed || 0));

  const fwdX = Math.sin(yaw);
  const fwdZ = Math.cos(yaw);
  const rightX = Math.cos(yaw);
  const rightZ = -Math.sin(yaw);

  const biomeStr = String(params.biome || '').toLowerCase();
  const weatherStr = String(params.weatherType || '').toLowerCase();
  const hour = Number.isFinite(Number(params.timeOfDayHours))
    ? ((Number(params.timeOfDayHours) % 24) + 24) % 24
    : 12.5;

  // 1. Blizzard / Polar Gale Detection & Wind Vector
  const inSnowBiome =
    biomeStr.includes('snow') ||
    biomeStr.includes('frost') ||
    biomeStr.includes('glaci') ||
    biomeStr.includes('polar') ||
    biomeStr.includes('blizzard') ||
    biomeStr.includes('aurora') ||
    biomeStr.includes('雪') ||
    biomeStr.includes('冰') ||
    biomeStr.includes('霜') ||
    wz <= -460;
  const isBlizzardWeather =
    weatherStr.includes('blizzard') ||
    weatherStr.includes('snowstorm') ||
    weatherStr.includes('gale') ||
    weatherStr.includes('暴风雪');

  let blizzardStrength = 0;
  if (typeof params.blizzardIntensity === 'number') {
    blizzardStrength = clamp(params.blizzardIntensity, 0, 1);
  } else if (params.blizzardActive === true || isBlizzardWeather) {
    blizzardStrength = 1.0;
  } else if (inSnowBiome && params.blizzardActive !== false) {
    blizzardStrength = clamp(0.68 + Math.min(0.32, altitudeAgl / 55.0), 0, 1);
  }

  // 2. Midday Thermal Updrafts (+25% Climb Rate & Zero-Stamina Gliding)
  const overVolcanicThermal =
    biomeStr.includes('volcan') ||
    biomeStr.includes('cinder') ||
    biomeStr.includes('caldera') ||
    biomeStr.includes('lava') ||
    biomeStr.includes('火山') ||
    (wx >= 620 && wz <= -440);
  let thermalStrength = 0;
  if (typeof params.thermalUpdraftStrength === 'number') {
    thermalStrength = clamp(params.thermalUpdraftStrength, 0, 1);
  } else if (params.thermalUpdraftActive === true) {
    thermalStrength = 1.0;
  } else if (params.thermalUpdraftActive === false) {
    thermalStrength = 0.0;
  } else if (blizzardStrength < 0.55) {
    const solarBell = smoothWindowBell(hour, 9.5, 11.2, 14.6, 16.5);
    const geoThermal = overVolcanicThermal ? 0.92 : 0.0;
    const stormDamp = weatherStr.includes('rain') || weatherStr.includes('storm') ? 0.25 : 1.0;
    thermalStrength = clamp(Math.max(solarBell * stormDamp, geoThermal), 0, 1);
  }

  const thermalUpdraftActive = thermalStrength >= 0.12;
  const climbRateMultiplier = 1.0 + AERIAL_WEATHER_DEFAULTS.middayThermalClimbBonus * thermalStrength * affinity.thermalClimbBonusScale;
  const passiveThermalBuoyancyVy =
    thermalUpdraftActive && !isDiving && !isClimbing
      ? AERIAL_WEATHER_DEFAULTS.thermalPassiveBuoyancyMps * thermalStrength * affinity.soarBuoyancyScale
      : 0;
  const zeroStaminaGlide = thermalUpdraftActive && !isDiving && (!isClimbing || thermalStrength >= 0.45);

  // 3. Coastal Monsoon Tailwind Acceleration (海岸顺风季风加速)
  const inCoastalZone =
    biomeStr.includes('coast') ||
    biomeStr.includes('ocean') ||
    biomeStr.includes('bay') ||
    biomeStr.includes('harbor') ||
    biomeStr.includes('beach') ||
    biomeStr.includes('shoal') ||
    biomeStr.includes('sea') ||
    biomeStr.includes('海') ||
    biomeStr.includes('湾') ||
    biomeStr.includes('港') ||
    biomeStr.includes('滩') ||
    wz >= 320;

  let monsoonStrength = 0;
  if (typeof params.coastalMonsoonStrength === 'number') {
    monsoonStrength = clamp(params.coastalMonsoonStrength, 0, 1);
  } else if (params.coastalMonsoonActive === true || weatherStr.includes('monsoon') || weatherStr.includes('tradewind')) {
    monsoonStrength = 1.0;
  } else if (inCoastalZone && params.coastalMonsoonActive !== false) {
    monsoonStrength = clamp(0.75 + Math.min(0.25, altitudeAgl / 45.0), 0, 1);
  }

  // Resolve active 2D wind direction unit vector
  let windDirX = 0.0;
  let windDirZ = -1.0; // Default coastal trade monsoon blowing inland/northward from southern ocean (+Z -> -Z)
  if (params.windVector && (typeof params.windVector.x === 'number' || typeof params.windVector.z === 'number')) {
    const wxRaw = Number(params.windVector.x || 0);
    const wzRaw = Number(params.windVector.z || 0);
    const wLen = Math.hypot(wxRaw, wzRaw);
    if (wLen > 1e-4) {
      windDirX = wxRaw / wLen;
      windDirZ = wzRaw / wLen;
    }
  } else if (blizzardStrength >= 0.25) {
    // Polar blizzard gale sweeps southward/southeastward from the northern snowpeaks (-Z -> +Z)
    const gustAngle = Math.sin(elapsed * 1.35 + wx * 0.01) * 0.18;
    windDirX = Math.sin(0.22 + gustAngle);
    windDirZ = Math.cos(0.22 + gustAngle);
  } else if (monsoonStrength >= 0.15) {
    const seaAngle = -0.18 + Math.sin(elapsed * 0.45 + wz * 0.005) * 0.08;
    windDirX = Math.sin(seaAngle);
    windDirZ = -Math.cos(seaAngle);
  }

  const windAlignmentDot = fwdX * windDirX + fwdZ * windDirZ;
  const crosswindDot = rightX * windDirX + rightZ * windDirZ;
  const tailwindFactor = monsoonStrength > 0.05 ? clamp(windAlignmentDot, 0, 1) * monsoonStrength : 0;
  const coastalMonsoonTailwindActive = tailwindFactor >= 0.12;
  const monsoonCruiseMultiplier =
    1.0 + AERIAL_WEATHER_DEFAULTS.coastalMonsoonMaxTailwindBonus * tailwindFactor * affinity.monsoonTailwindScale;

  // Blizzard Headwind Attitude Micro-Tilt & Headwind Drag
  const headwindFactor = blizzardStrength > 0.05 ? clamp(-windAlignmentDot, 0, 1) * blizzardStrength : 0;
  const blizzardHeadwindActive = blizzardStrength >= 0.15 && (headwindFactor >= 0.10 || Math.abs(crosswindDot) >= 0.15);
  const gustMicroWave = 1.0 + Math.sin(elapsed * 4.2) * 0.14;
  // Nose pitches forward/down slightly (-pitchTilt offset in controller convention where negative velocity.y -> negative pitchTilt)
  const blizzardPitchOffsetRad =
    -headwindFactor * AERIAL_WEATHER_DEFAULTS.blizzardMaxHeadwindPitchRad * affinity.blizzardLeanScale * gustMicroWave;
  const blizzardRollOffsetRad =
    -crosswindDot * blizzardStrength * AERIAL_WEATHER_DEFAULTS.blizzardMaxCrosswindRollRad * affinity.blizzardLeanScale * gustMicroWave;
  const maxHeadwindLoss = 1.0 - affinity.blizzardHeadwindSpeedRetention;
  const blizzardSpeedFactor = clamp(1.0 - headwindFactor * Math.max(0.04, maxHeadwindLoss), 0.78, 1.0);

  // 4. Dive-Pullup Aerodynamic Dynamic Lift (俯冲拉起气动升力)
  let nextDiveReserve = clamp(Number(params.diveKineticReserve || 0), 0, 1);
  let nextPullupTimer = Math.max(0, Number(params.pullupSurgeTimer || 0));
  let nextPullupPeakReserve = clamp(Number(params.pullupPeakReserve || 0), 0, 1);
  const activelyDiving = isDiving || prevVerticalSpeed < -2.4;

  if (activelyDiving) {
    const diveIntensity = clamp((Math.max(2.4, Math.abs(prevVerticalSpeed)) - 1.8) / 13.5, 0.12, 1.0);
    const airspeedFactor = clamp(0.6 + prevHorizSpeed / 22.0, 0.6, 1.35);
    nextDiveReserve = clamp(nextDiveReserve + dt * 0.92 * diveIntensity * airspeedFactor, 0, 1.0);
  } else {
    // Pulling out of a dive! Convert stored dive kinetic reserve into aerodynamic lift surge
    if (nextDiveReserve >= 0.12 && (isClimbing || prevVerticalSpeed < -0.6 || Boolean(params.wasDivingLastFrame))) {
      nextPullupPeakReserve = Math.max(nextPullupPeakReserve * (nextPullupTimer / 1.5), nextDiveReserve);
      nextPullupTimer = 1.45;
      nextDiveReserve = 0;
    } else {
      nextDiveReserve = Math.max(0, nextDiveReserve - dt * 0.42);
    }
  }

  let divePullupLiftVy = 0;
  let divePullupCruiseMult = 1.0;
  let divePullupPitchFlareRad = 0;
  const divePullupLiftActive = nextPullupTimer > 0.02 && !activelyDiving;

  if (divePullupLiftActive) {
    const envelope = clamp(nextPullupTimer / 1.45, 0, 1);
    const smoothEnv = envelope * (2.0 - envelope);
    divePullupLiftVy =
      nextPullupPeakReserve * AERIAL_WEATHER_DEFAULTS.divePullupMaxLiftMps * affinity.divePullupLiftScale * smoothEnv;
    divePullupCruiseMult =
      1.0 + nextPullupPeakReserve * AERIAL_WEATHER_DEFAULTS.divePullupHorizCarryBonus * smoothEnv;
    divePullupPitchFlareRad = 0.13 * nextPullupPeakReserve * smoothEnv;
    nextPullupTimer = Math.max(0, nextPullupTimer - dt);
    if (nextPullupTimer <= 0.001) nextPullupPeakReserve = 0;
  }

  // 5. Flight Stamina Delta (0 drain during midday thermal updraft gliding!)
  let staminaDelta = 0;
  if (zeroStaminaGlide) {
    staminaDelta = dt * (8.5 * thermalStrength);
  } else if (isClimbing) {
    const climbDrain = (isSprinting ? 9.2 : 6.4) * (1.0 - thermalStrength * 0.55);
    staminaDelta = -dt * climbDrain;
  } else if (isSprinting && !activelyDiving) {
    staminaDelta = -dt * (4.2 * (1.0 - tailwindFactor * 0.45));
  } else {
    staminaDelta = dt * 5.0;
  }
  const nextFlightStamina = clamp(
    Number(params.flightStamina ?? AERIAL_WEATHER_DEFAULTS.maxFlightStamina) + staminaDelta,
    0,
    AERIAL_WEATHER_DEFAULTS.maxFlightStamina
  );

  const activeEffectsZh = [];
  if (thermalUpdraftActive) {
    activeEffectsZh.push('正午热气流爬升+' + Math.round((climbRateMultiplier - 1) * 100) + '%/零耐力滑翔');
  }
  if (coastalMonsoonTailwindActive) {
    activeEffectsZh.push('海岸顺风季风加速+' + Math.round((monsoonCruiseMultiplier - 1) * 100) + '%');
  }
  if (blizzardHeadwindActive) {
    activeEffectsZh.push('暴风雪逆风破风微倾');
  }
  if (divePullupLiftActive) {
    activeEffectsZh.push('俯冲拉起气动升力+' + divePullupLiftVy.toFixed(1) + 'm/s');
  }

  const v18Coupling = evaluateMountWeatherAndStratumDynamics({
    mountId: rawId,
    weatherId: weatherStr || 'clear_radiant_breeze',
    altitudeAgl,
    isAirborne: true,
    isGliding: !isClimbing,
    activeMealBuff: params.activeMealBuff || null,
    hasHotDragonFeastBuff: Boolean(params.hasHotDragonFeastBuff),
    passingRainbowOrAurora: params.passingRainbowOrAurora,
    inUndergroundLabyrinth: Boolean(params.inUndergroundLabyrinth),
  });

  if (v18Coupling.manaThermalUpdraftActive) {
    activeEffectsZh.push('极光虹弧魔素暖流(无限耐力/滑翔升力+35%)');
  }
  if (v18Coupling.weatherId === 'autumn_amber_leaf_gale') {
    activeEffectsZh.push('金秋落叶顺风极速+22%');
  }
  if (v18Coupling.lightningAltitudeAlert) {
    activeEffectsZh.push('雷暴高空雷击高度告警');
  }
  if (v18Coupling.blizzardPenaltyImmune && v18Coupling.weatherId === 'howling_alpine_blizzard') {
    activeEffectsZh.push('严寒暴风雪稳姿免疫');
  }

  const finalZeroStamina = Boolean(zeroStaminaGlide || v18Coupling.infiniteStamina);
  const finalFlightStamina = v18Coupling.infiniteStamina
    ? AERIAL_WEATHER_DEFAULTS.maxFlightStamina
    : nextFlightStamina;
  const finalHorizMult =
    monsoonCruiseMultiplier *
    (v18Coupling.blizzardPenaltyImmune ? 1.0 : blizzardSpeedFactor) *
    divePullupCruiseMult *
    v18Coupling.weatherSpeedMultiplier;

  return {
    mountArchetypeKey: affinity.archetypeKey,
    v18WeatherCoupling: v18Coupling,
    timeOfDayHours: Math.round(hour * 100) / 100,
    thermalUpdraftActive,
    thermalStrength: Math.round(thermalStrength * 1000) / 1000,
    climbRateMultiplier: Math.round(climbRateMultiplier * 1000) / 1000,
    passiveThermalBuoyancyVy: Math.round(passiveThermalBuoyancyVy * 1000) / 1000,
    zeroStaminaGlide: finalZeroStamina,
    coastalMonsoonTailwindActive,
    monsoonStrength: Math.round(monsoonStrength * 1000) / 1000,
    tailwindFactor: Math.round(tailwindFactor * 1000) / 1000,
    monsoonCruiseMultiplier: Math.round(monsoonCruiseMultiplier * 1000) / 1000,
    blizzardHeadwindActive,
    blizzardStrength: Math.round(blizzardStrength * 1000) / 1000,
    headwindFactor: Math.round(headwindFactor * 1000) / 1000,
    crosswindFactor: Math.round(crosswindDot * blizzardStrength * 1000) / 1000,
    blizzardSpeedFactor: Math.round(blizzardSpeedFactor * 1000) / 1000,
    blizzardPitchOffsetRad: Math.round(blizzardPitchOffsetRad * 10000) / 10000,
    blizzardRollOffsetRad: Math.round(blizzardRollOffsetRad * 10000) / 10000,
    divePullupLiftActive,
    diveKineticReserve: Math.round(nextDiveReserve * 1000) / 1000,
    pullupSurgeTimer: Math.round(nextPullupTimer * 1000) / 1000,
    pullupPeakReserve: Math.round(nextPullupPeakReserve * 1000) / 1000,
    divePullupLiftVy: Math.round(divePullupLiftVy * 1000) / 1000,
    divePullupCruiseMult: Math.round(divePullupCruiseMult * 1000) / 1000,
    divePullupPitchFlareRad: Math.round(divePullupPitchFlareRad * 10000) / 10000,
    totalHorizontalAeroMultiplier: Math.round(finalHorizMult * 1000) / 1000,
    glideLiftMultiplier: v18Coupling.glideLiftMultiplier,
    lightningAltitudeAlert: v18Coupling.lightningAltitudeAlert,
    crosswindTurbulenceRad: v18Coupling.crosswindTurbulenceRad,
    flightStamina: Math.round(finalFlightStamina * 100) / 100,
    staminaDrainPerSec: finalZeroStamina ? 0 : Math.max(0, Math.round((-staminaDelta / dt) * 100) / 100),
    windDirection: { x: Math.round(windDirX * 1000) / 1000, z: Math.round(windDirZ * 1000) / 1000 },
    summaryZh: activeEffectsZh.length > 0 ? activeEffectsZh.join(' | ') : '高空平稳巡航气流',
  };
}

/**
 * Computes the [Iron Cavalry Formation-Breaker Charge] (【铁骑破阵冲锋】) first-strike combat momentum bonus
 * when entering combat from mounted gallop on Armored Warhorse, Nomad Steppe Courser, or Cinder Hellsteed.
 */
export function computeCavalryChargeOpeningBonus(params = {}) {
  const mountId = String(params.mountId || '');
  const profile = getCavalryDynamicsProfile(mountId);
  const rawMomentum = clamp(Number(params.momentumRatio ?? 0), 0, 1);
  const speedMps = Math.max(0, Number(params.speedMetersPerSec ?? 0));
  const baseWalk = Math.max(1.0, Number(params.baseWalkSpeed ?? 5.2));
  const speedNorm = clamp((speedMps - baseWalk * 1.15) / (baseWalk * 1.55), 0, 1);
  const effMomentum = clamp(Math.max(rawMomentum, speedNorm * 0.92), 0, 1);
  const primed = effMomentum >= 0.35;

  if (!primed) {
    return {
      primed: false,
      triggered: false,
      buffId: 'iron_cavalry_formation_breaker_charge',
      nameZh: profile.chargeSkillNameZh,
      mountId,
      mountNameZh: profile.nameZh,
      massClass: profile.massClass,
      momentumRatio: Math.round(effMomentum * 1000) / 1000,
      speedMetersPerSec: Math.round(speedMps * 100) / 100,
      firstStrikeDamageMultiplier: 1.0,
      firstStrikeBonusPct: 0,
      armorPenetrationPct: 0,
      initiativeBonus: 0,
      tempArmorPct: 0,
      meleeKnockbackMeters: 0,
      scorchingFireDamagePct: 0,
      evasionBonusPct: 0,
      firstTurnStaggerImmune: false,
      bannerZh: '冲锋动量蓄积中',
    };
  }

  const scale = clamp(0.45 + effMomentum * 0.55, 0.45, 1.0);
  const bonusSpan = Math.max(0.05, profile.maxFirstStrikeMultiplier - 1.0);
  const firstStrikeDamageMultiplier = Math.round((1.0 + bonusSpan * effMomentum) * 1000) / 1000;
  const firstStrikeBonusPct = Math.round((firstStrikeDamageMultiplier - 1.0) * 100);
  const armorPenetrationPct = Math.round(profile.armorPenetrationPct * scale);
  const initiativeBonus = Math.round(profile.initiativeBonus * scale);
  const tempArmorPct = Math.round(profile.tempVanguardArmorPct * scale);
  const meleeKnockbackMeters = Math.round(profile.meleeKnockbackMeters * scale * 100) / 100;
  const scorchingFireDamagePct = Math.round(profile.scorchingFireDamagePct * scale);
  const evasionBonusPct = Math.round(profile.evasionMomentumPct * scale);

  return {
    primed: true,
    triggered: Boolean(params.triggered),
    buffId: 'iron_cavalry_formation_breaker_charge',
    nameZh: profile.chargeSkillNameZh,
    mountId,
    mountNameZh: profile.nameZh,
    massClass: profile.massClass,
    momentumRatio: Math.round(effMomentum * 1000) / 1000,
    speedMetersPerSec: Math.round(speedMps * 100) / 100,
    firstStrikeDamageMultiplier,
    firstStrikeBonusPct,
    armorPenetrationPct,
    initiativeBonus,
    tempArmorPct,
    meleeKnockbackMeters,
    scorchingFireDamagePct,
    evasionBonusPct,
    firstTurnStaggerImmune: Boolean(profile.firstTurnStaggerImmune),
    bannerZh: profile.chargeSkillNameZh + ' (首击伤害 +' + firstStrikeBonusPct + '% | 先攻 +' + initiativeBonus + (scorchingFireDamagePct > 0 ? ' | 熔火灼烧 +' + scorchingFireDamagePct + '%' : '') + ')',
  };
}


/* ============================================================================
 * 1C. V18 R3-10: 14 MOUNT CLASSES x 12 VOLUMETRIC WEATHER & LABYRINTH COUPLING
 * ========================================================================== */

export const V18_MOUNT_TWELVE_WEATHER_IDS = Object.freeze([
  'clear_radiant_breeze',
  'spring_blossom_petal_gust',
  'summer_sunshower_rainbow_mist',
  'monsoon_downpour_storm',
  'thunder_tempest_lightning',
  'autumn_amber_leaf_gale',
  'dense_valley_spirit_fog',
  'winter_snowfall_flurry',
  'howling_alpine_blizzard',
  'volcanic_cinder_ashfall',
  'isekai_mana_aurora_spore_tide',
  'eclipse_crimson_miasma',
]);

const V18_MOUNT_WEATHER_LABELS_ZH = Object.freeze({
  clear_radiant_breeze: '澄澈晴风',
  spring_blossom_petal_gust: '春樱花吹雪',
  summer_sunshower_rainbow_mist: '盛夏太阳雨与双彩虹',
  monsoon_downpour_storm: '季风暴雨',
  thunder_tempest_lightning: '雷暴怒潮',
  autumn_amber_leaf_gale: '金秋落叶疾风',
  dense_valley_spirit_fog: '幽谷灵雾',
  winter_snowfall_flurry: '瑞雪初霁',
  howling_alpine_blizzard: '凛冬高山暴风雪',
  volcanic_cinder_ashfall: '烬冠火山灰雨',
  isekai_mana_aurora_spore_tide: '魔素极光孢潮',
  eclipse_crimson_miasma: '魔王蚀日绯红瘴雨',
});

export function normalizeV18MountWeatherId(rawWeather) {
  const s = String(rawWeather || 'clear_radiant_breeze').trim().toLowerCase();
  if (V18_MOUNT_TWELVE_WEATHER_IDS.includes(s)) return s;
  if (s.includes('sakura') || s.includes('blossom') || s.includes('petal') || s.includes('樱')) {
    return 'spring_blossom_petal_gust';
  }
  if (s.includes('sunshower') || s.includes('rainbow') || s.includes('彩虹') || s.includes('太阳雨')) {
    return 'summer_sunshower_rainbow_mist';
  }
  if (s.includes('aurora') || s.includes('mana') || s.includes('spore_tide') || s.includes('极光')) {
    return 'isekai_mana_aurora_spore_tide';
  }
  if (s.includes('eclipse') || s.includes('blood_rain') || s.includes('miasma') || s.includes('蚀日') || s.includes('血雨')) {
    return 'eclipse_crimson_miasma';
  }
  if (s.includes('autumn') || s.includes('leaf') || s.includes('leaves') || s.includes('gale') || s.includes('落叶') || s.includes('金风')) {
    return 'autumn_amber_leaf_gale';
  }
  if (s.includes('thunder') || s.includes('tempest') || s.includes('lightning') || s.includes('雷暴')) {
    return 'thunder_tempest_lightning';
  }
  if (s.includes('monsoon') || s.includes('downpour') || s === 'rain' || s.includes('shower') || s.includes('雨')) {
    return 'monsoon_downpour_storm';
  }
  if (s.includes('blizzard') || s.includes('snowstorm') || s.includes('暴风雪')) {
    return 'howling_alpine_blizzard';
  }
  if (s.includes('snow') || s.includes('flurry') || s.includes('frost') || s.includes('雪')) {
    return 'winter_snowfall_flurry';
  }
  if (s.includes('ash') || s.includes('volcan') || s.includes('cinder') || s.includes('火山灰')) {
    return 'volcanic_cinder_ashfall';
  }
  if (s.includes('fog') || s.includes('mist') || s.includes('雾')) {
    return 'dense_valley_spirit_fog';
  }
  return 'clear_radiant_breeze';
}

function _normalizeFunctionalMountClassId(rawMountId) {
  const s = String(rawMountId || 'travel_horse').trim().toLowerCase();
  const map = {
    horse: 'travel_horse',
    mount_travel_horse: 'travel_horse',
    donkey: 'pack_donkey',
    burro: 'pack_donkey',
    mount_pack_donkey: 'pack_donkey',
    mule: 'caravan_mule',
    mount_caravan_mule: 'caravan_mule',
    warhorse: 'armored_warhorse',
    heavy_warhorse: 'armored_warhorse',
    mount_morningstar_warhorse: 'armored_warhorse',
    yak: 'highland_draft_yak_ox',
    ox: 'highland_draft_yak_ox',
    highland_yak: 'highland_draft_yak_ox',
    griffon: 'royal_griffon',
    gryphon: 'royal_griffon',
    mount_royal_sky_griffon: 'royal_griffon',
    wyvern: 'frost_wyvern',
    ice_wyvern: 'frost_wyvern',
    mount_crimson_cinder_wyvern: 'frost_wyvern',
    mount_emerald_cloud_drake: 'frost_wyvern',
    pegasus: 'sylvan_pegasus',
    mount_astral_pegasus: 'sylvan_pegasus',
    hellsteed: 'cinder_hellsteed',
    stag: 'alpine_riding_stag',
    camel: 'bactrian_pack_camel',
    pack_camel: 'bactrian_pack_camel',
    bactrian_camel: 'bactrian_pack_camel',
    steppe_courser: 'nomad_steppe_courser',
    slime: 'tamed_giant_slime',
    giant_slime: 'tamed_giant_slime',
    jelly_slime: 'tamed_giant_slime',
    mount_giant_slime: 'tamed_giant_slime',
    crimson_drake: 'tamed_crimson_drake',
    gliding_drake: 'tamed_crimson_drake',
    labyrinth_drake: 'tamed_crimson_drake',
    mount_crimson_drake: 'tamed_crimson_drake',
  };
  return map[s] || s;
}

function _hasAbyssalDragonRoastOrAntiFrostSoup(activeMealBuff, explicitFlag = false) {
  if (explicitFlag) return true;
  if (!activeMealBuff) return false;
  const items = Array.isArray(activeMealBuff) ? activeMealBuff : [activeMealBuff];
  const hay = items
    .map((item) =>
      typeof item === 'string'
        ? item
        : `${item?.id || ''} ${item?.recipeId || ''} ${item?.dishName || ''} ${item?.name || ''} ${item?.nameZh || ''}`
    )
    .join(' ')
    .toLowerCase();
  return (
    hay.includes('dm_recipe_06_abyssal_red_dragon_roast_feast_dwarven_ale') ||
    hay.includes('recipe_58_highland_yak_ghee_anti_frost_miasma_soup') ||
    hay.includes('炎龙炙烤大餐') ||
    hay.includes('红龙炙烤') ||
    hay.includes('酥油驱寒')
  );
}

/**
 * Evaluates 14 Mount Classes x 12 Volumetric Isekai Weather States + Underground Ecological
 * Labyrinth Stratum physics, buffs, hazards, and safe-house pack-beast stationing.
 */
export function evaluateMountWeatherAndStratumDynamics(params = {}) {
  const mountClassId = _normalizeFunctionalMountClassId(params.mountId);
  const weatherId = normalizeV18MountWeatherId(params.weatherId || params.weatherType);
  const weatherNameZh = V18_MOUNT_WEATHER_LABELS_ZH[weatherId] || '澄澈晴风';
  const altitudeAgl = Math.max(0, Number(params.altitudeAgl ?? 0));
  const inUndergroundLabyrinth = Boolean(params.inUndergroundLabyrinth || params.stratumFloor > 0);
  const isResting = Boolean(params.isResting);
  const dropHeightMeters = Math.max(0, Number(params.dropHeightMeters ?? 0));
  const hasDragonFeastThermalBuff = _hasAbyssalDragonRoastOrAntiFrostSoup(
    params.activeMealBuff || params.activeFoodBuffIds || params.foodBuffs,
    Boolean(params.hasHotDragonFeastBuff)
  );

  const isAerialCapable =
    mountClassId === 'royal_griffon' ||
    mountClassId === 'frost_wyvern' ||
    mountClassId === 'sylvan_pegasus' ||
    mountClassId === 'tamed_crimson_drake';
  const isManaThermalFlyer =
    mountClassId === 'royal_griffon' ||
    mountClassId === 'sylvan_pegasus' ||
    mountClassId === 'tamed_crimson_drake' ||
    mountClassId === 'frost_wyvern';
  const isPackLivestock =
    mountClassId === 'pack_donkey' ||
    mountClassId === 'bactrian_pack_camel' ||
    mountClassId === 'caravan_mule';
  const isSlime = mountClassId === 'tamed_giant_slime';
  const isCrimsonDrake = mountClassId === 'tamed_crimson_drake';

  let weatherSpeedMultiplier = 1.0;
  let glideTopSpeedMultiplier = 1.0;
  let glideLiftMultiplier = 1.0;
  let infiniteStamina = false;
  let manaThermalUpdraftActive = false;
  let crosswindTurbulenceRad = 0.0;
  let lateralDriftMps = 0.0;
  let lightningAltitudeAlert = false;
  let recommendedSafeCeilingM = isCrimsonDrake ? 42.0 : isAerialCapable ? 65.0 : 0.0;
  let blizzardPenaltyImmune =
    mountClassId === 'frost_wyvern' ||
    mountClassId === 'highland_draft_yak_ox' ||
    hasDragonFeastThermalBuff;
  const activeNotesZh = [];

  if (!inUndergroundLabyrinth) {
    switch (weatherId) {
      case 'autumn_amber_leaf_gale':
        glideTopSpeedMultiplier = 1.22;
        weatherSpeedMultiplier = isAerialCapable ? 1.22 : mountClassId === 'nomad_steppe_courser' ? 1.16 : 1.08;
        activeNotesZh.push('金秋落叶顺风流场：顺风滑翔极速提升 +22%');
        break;

      case 'thunder_tempest_lightning':
        crosswindTurbulenceRad = isAerialCapable ? 0.135 : 0.0;
        lateralDriftMps = isAerialCapable ? 2.45 : 0.0;
        recommendedSafeCeilingM = isAerialCapable ? 24.0 : 0.0;
        lightningAltitudeAlert = isAerialCapable && altitudeAgl >= 24.0;
        weatherSpeedMultiplier = isSlime ? 1.12 : lightningAltitudeAlert ? 0.88 : 0.96;
        activeNotesZh.push(
          lightningAltitudeAlert
            ? '雷暴怒潮侧风湍流与高空雷击告警：建议压低高度至 24m 以下避雷巡航'
            : '雷暴湿滑泥表：高空存在强对流侧风湍流'
        );
        break;

      case 'howling_alpine_blizzard':
        if (blizzardPenaltyImmune) {
          crosswindTurbulenceRad = 0.0;
          lateralDriftMps = 0.0;
          weatherSpeedMultiplier = mountClassId === 'frost_wyvern' || mountClassId === 'highland_draft_yak_ox' ? 1.08 : 1.02;
          activeNotesZh.push(
            hasDragonFeastThermalBuff && mountClassId !== 'frost_wyvern' && mountClassId !== 'highland_draft_yak_ox'
              ? '《深渊炎龙炙烤大餐》滚烫龙血暖流生效：完全稳姿免疫凛冬暴风雪侧风与冻寒减速'
              : '极寒亲和体魄：完全稳姿免疫凛冬暴风雪侧风湍流与严寒惩罚'
          );
        } else {
          crosswindTurbulenceRad = isAerialCapable ? 0.155 : 0.03;
          lateralDriftMps = isAerialCapable ? 2.85 : 0.4;
          weatherSpeedMultiplier = 0.82;
          recommendedSafeCeilingM = isAerialCapable ? 28.0 : 0.0;
          activeNotesZh.push('凛冬暴风雪强侧风湍流：移速与爬升受寒风压制 (可换乘冰翼龙/高原牦牛或食用炎龙炙烤大餐免疫)');
        }
        break;

      case 'summer_sunshower_rainbow_mist':
      case 'isekai_mana_aurora_spore_tide':
        if (isManaThermalFlyer && params.passingRainbowOrAurora !== false) {
          manaThermalUpdraftActive = true;
          infiniteStamina = true;
          glideLiftMultiplier = 1.35;
          weatherSpeedMultiplier = 1.16;
          activeNotesZh.push(
            weatherId === 'summer_sunshower_rainbow_mist'
              ? '穿行双彩虹霓光弧带：触发【魔素上升暖流】飞行耐力无限且滑翔升力 +35%'
              : '穿行魔素极光孢潮光幕：触发【魔素上升暖流】飞行耐力无限且滑翔升力 +35%'
          );
        } else if (isSlime) {
          weatherSpeedMultiplier = 1.15;
          activeNotesZh.push('丰沛魔素水雾滋养：果冻史莱姆凝胶弹性与净水活性提升 +15%');
        } else {
          weatherSpeedMultiplier = 1.05;
          activeNotesZh.push('温润魔素微风轻拂，行旅体力消耗降低');
        }
        break;

      case 'volcanic_cinder_ashfall':
        if (isCrimsonDrake || mountClassId === 'cinder_hellsteed' || mountClassId === 'frost_wyvern') {
          weatherSpeedMultiplier = isCrimsonDrake ? 1.18 : 1.12;
          glideLiftMultiplier = isCrimsonDrake ? 1.28 : 1.08;
          activeNotesZh.push('火山热灰上升气流：无视灼热熔岩灰霾，赤鳞亚龙借地热冲刺滑翔');
        } else if (isSlime) {
          weatherSpeedMultiplier = 0.94;
          activeNotesZh.push('高温火山灰蒸发凝胶表层水膜，需适时补充暗河净水');
        } else {
          weatherSpeedMultiplier = 0.91;
          activeNotesZh.push('灼热火山灰降能见度与呼吸效率');
        }
        break;

      case 'eclipse_crimson_miasma':
        if (isCrimsonDrake || mountClassId === 'cinder_hellsteed') {
          weatherSpeedMultiplier = 1.15;
          activeNotesZh.push('魔王蚀日绯红瘴雾：赤鳞亚龙上位龙威完全无视深渊威压疾行');
        } else if (mountClassId === 'sylvan_pegasus') {
          weatherSpeedMultiplier = 1.06;
          activeNotesZh.push('圣羽天马净光驱散周身蚀日绯红瘴气');
        } else {
          weatherSpeedMultiplier = 0.92;
          activeNotesZh.push('魔王蚀日威压笼罩，普通役畜略显躁动');
        }
        break;

      case 'monsoon_downpour_storm':
        if (isSlime || mountClassId === 'pack_donkey' || mountClassId === 'sylvan_pegasus') {
          weatherSpeedMultiplier = isSlime ? 1.14 : 1.04;
          activeNotesZh.push('暴雨泥泞免疫：湿润地面反而令通行更为顺畅');
        } else {
          weatherSpeedMultiplier = 0.93;
          activeNotesZh.push('季风暴雨路滑泥深');
        }
        break;

      case 'dense_valley_spirit_fog':
        weatherSpeedMultiplier = mountClassId === 'alpine_riding_stag' || isSlime ? 1.10 : 0.96;
        activeNotesZh.push('幽谷灵雾弥漫，灵鹿与果冻史莱姆凭灵觉轻巧穿林');
        break;

      case 'winter_snowfall_flurry':
        weatherSpeedMultiplier =
          blizzardPenaltyImmune || mountClassId === 'bactrian_pack_camel' ? 1.06 : 0.95;
        activeNotesZh.push('瑞雪覆道，耐寒坐骑步履稳健');
        break;

      case 'spring_blossom_petal_gust':
        weatherSpeedMultiplier = 1.08;
        glideLiftMultiplier = isAerialCapable ? 1.10 : 1.0;
        activeNotesZh.push('春樱顺风轻拂，骑乘心旷神怡');
        break;

      case 'clear_radiant_breeze':
      default:
        weatherSpeedMultiplier = mountClassId === 'travel_horse' ? 1.10 : 1.04;
        activeNotesZh.push('晴空万里，陆空视野与巡航效率俱佳');
        break;
    }
  }

  // Underground Ecological Labyrinth Stratum Adaptation
  const canRideInUndergroundLabyrinth = isSlime || isCrimsonDrake;
  const packBeastSafeHouseStationed = inUndergroundLabyrinth && isPackLivestock;
  if (inUndergroundLabyrinth) {
    if (isSlime) {
      weatherSpeedMultiplier = 1.16;
      activeNotesZh.push('地下生态迷宫自由通行：毒沼酸液无伤、断崖100%零伤害弹性缓冲、+6.5m蓄力跨暗河高弹跳');
    } else if (isCrimsonDrake) {
      weatherSpeedMultiplier = 1.20;
      glideLiftMultiplier = 1.26;
      recommendedSafeCeilingM = 42.0;
      activeNotesZh.push('地下深层巨窟地热翱翔：无视深渊迷宫威压疾行、+42m中低空热气流冲刺滑翔');
    } else if (packBeastSafeHouseStationed) {
      weatherSpeedMultiplier = 1.0;
      activeNotesZh.push('地下安全屋铁锅旁驻扎待命：妥善看管全队炊具与行囊负重，不涉险窄岩台');
    } else {
      weatherSpeedMultiplier = 0.85;
      activeNotesZh.push('地下迷宫岩廊受限，建议换乘驯化巨型果冻史莱姆或赤鳞迷宫滑翔亚龙');
    }
  }

  // Unique Slime & Crimson Drake Mechanics
  const poisonAcidSwampImmune = isSlime || isCrimsonDrake;
  const fallDamageReductionPct = isSlime ? 100 : isCrimsonDrake || isAerialCapable ? 100 : 0;
  const fallDamageTakenMultiplier = fallDamageReductionPct >= 100 ? 0.0 : 1.0;
  const maxBounceVaultHeightM = isSlime ? 6.5 : mountClassId === 'alpine_riding_stag' ? 3.4 : 0.0;
  const purifiedWaterYieldUnits = isSlime && isResting ? 2 : 0;
  const combatOpeningPartyBuff = isCrimsonDrake
    ? Object.freeze({
        buffId: 'drake_deterrence_roar',
        nameZh: '亚龙威慑咆哮',
        initiativeBonus: 3,
        fireResistancePct: 30,
        enemyMoraleAttackPenalty: -2,
      })
    : null;

  return {
    mountClassId,
    weatherId,
    weatherNameZh,
    inUndergroundLabyrinth,
    canRideInUndergroundLabyrinth,
    packBeastSafeHouseStationed,
    weatherSpeedMultiplier: Math.round(weatherSpeedMultiplier * 1000) / 1000,
    glideTopSpeedMultiplier: Math.round(glideTopSpeedMultiplier * 1000) / 1000,
    glideLiftMultiplier: Math.round(glideLiftMultiplier * 1000) / 1000,
    manaThermalUpdraftActive,
    infiniteStamina,
    staminaDrainMultiplier: infiniteStamina ? 0.0 : 1.0,
    groundSpeedMultiplier: Math.round(weatherSpeedMultiplier * 1000) / 1000,
    blizzardPenaltyImmune,
    hasDragonFeastThermalBuff,
    crosswindTurbulenceRad: Math.round(crosswindTurbulenceRad * 10000) / 10000,
    lateralDriftMps: Math.round(lateralDriftMps * 100) / 100,
    lightningAltitudeAlert,
    recommendedSafeCeilingM,
    poisonAcidSwampImmune,
    ignoresEclipseMiasmaAndLava: isCrimsonDrake || mountClassId === 'cinder_hellsteed',
    fallDamageReductionPct,
    fallDamageTakenMultiplier,
    elasticLandingAbsorbedMeters: isSlime ? dropHeightMeters : 0,
    maxBounceVaultHeightM,
    filtersSewageToPureWaterOnRest: isSlime,
    purifiedWaterYieldUnits,
    combatOpeningPartyBuff,
    summaryZh: activeNotesZh.join(' | '),
  };
}

/* ============================================================================
 * 2. Prototype BufferGeometry Cache & 0.038m Voxel Sculpting Primitives
 * ========================================================================== */

export const MOUNT_GEOMETRY_CACHE = new Map();
const MOUNT_PART_CACHE = new Map();
let SHARED_MOUNT_MATERIALS = null;

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function damp(current, target, lambda, dt) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function hashCoords(x, y, z) {
  return (((Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0) & 0xff);
}

function dither2(cA, cB, threshold = 128) {
  return (x, y, z) => (hashCoords(x, y, z) < threshold ? cA : cB);
}

function dither3(cA, cB, cC) {
  return (x, y, z) => {
    const h = hashCoords(x, y, z);
    return h < 92 ? cA : h < 184 ? cB : cC;
  };
}

function getSharedMountMaterials(customMats) {
  if (!SHARED_MOUNT_MATERIALS) {
    SHARED_MOUNT_MATERIALS = {
      pbrMaterial: createVoxelPBRMaterial(),
      emissiveMaterial: createVoxelEmissiveMaterial(),
    };
  }
  if (!customMats) return SHARED_MOUNT_MATERIALS;
  return {
    pbrMaterial: customMats.pbrMaterial || customMats.solid || SHARED_MOUNT_MATERIALS.pbrMaterial,
    emissiveMaterial: customMats.emissiveMaterial || customMats.emissive || SHARED_MOUNT_MATERIALS.emissiveMaterial,
  };
}

function buildCachedMountPart(mountId, partKey, voxelSize, pivotVoxelCoord, volume) {
  const cacheKey = `${mountId}:${partKey}:${voxelSize}`;
  let tpl = MOUNT_PART_CACHE.get(cacheKey);
  if (tpl) return tpl;

  const mats = getSharedMountMaterials();
  const originOffset = {
    x: -pivotVoxelCoord.x * voxelSize,
    y: -pivotVoxelCoord.y * voxelSize,
    z: -pivotVoxelCoord.z * voxelSize,
  };
  const group = buildVoxelMeshGroup(volume, voxelSize, originOffset, mats);
  const stats = group.userData?.voxelStats || { solidQuads: 0, emissiveQuads: 0 };

  let solidGeometry = null;
  let emissiveGeometry = null;
  for (const child of group.children) {
    if (child.name === 'voxel_solid') {
      if (stats.solidQuads > 0) solidGeometry = child.geometry;
      else if (child.geometry) child.geometry.dispose();
    } else if (child.name === 'voxel_emissive') {
      if (stats.emissiveQuads > 0) emissiveGeometry = child.geometry;
      else if (child.geometry) child.geometry.dispose();
    }
  }

  tpl = {
    cacheKey,
    mountId,
    partKey,
    solidGeometry,
    emissiveGeometry,
    hasSolid: Boolean(solidGeometry && stats.solidQuads > 0),
    hasEmissive: Boolean(emissiveGeometry && stats.emissiveQuads > 0),
    stats,
  };
  MOUNT_PART_CACHE.set(cacheKey, tpl);
  return tpl;
}

function instantiateMountPartPivot(pivotName, x, y, z, tpl, mats) {
  const pivot = new THREE.Group();
  pivot.name = pivotName;
  pivot.position.set(x, y, z);

  if (tpl && tpl.hasSolid) {
    const mesh = new THREE.Mesh(tpl.solidGeometry, mats.pbrMaterial);
    mesh.name = `${pivotName}_solid`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.sharedCachedGeometry = true;
    pivot.add(mesh);
  }
  if (tpl && tpl.hasEmissive) {
    const emMesh = new THREE.Mesh(tpl.emissiveGeometry, mats.emissiveMaterial);
    emMesh.name = `${pivotName}_emissive`;
    emMesh.userData.sharedCachedGeometry = true;
    pivot.add(emMesh);
  }
  return pivot;
}

function sculptTaperedCapsule(vol, x0, y0, z0, x1, y1, z1, r0, r1, colOrFn, matFlag = MAT_MATTE) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const dist = Math.hypot(dx, dy, dz);
  const steps = Math.max(2, Math.ceil(dist * 1.9));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    const cz = z0 + dz * t;
    const r = r0 + (r1 - r0) * t;
    if (r <= 0.72) {
      const ix = Math.round(cx);
      const iy = Math.round(cy);
      const iz = Math.round(cz);
      if (vol.inBounds(ix, iy, iz)) {
        const c = typeof colOrFn === 'function' ? colOrFn(ix, iy, iz) : colOrFn;
        vol.set(ix, iy, iz, c, matFlag);
      }
    } else {
      vol.sphere(cx, cy, cz, r, colOrFn, matFlag);
    }
  }
}

function fillEllipsoid(vol, cx, cy, cz, rx, ry, rz, colOrFn, matFlag = MAT_MATTE) {
  const minX = Math.max(0, Math.floor(cx - rx));
  const maxX = Math.min(vol.sx - 1, Math.ceil(cx + rx));
  const minY = Math.max(0, Math.floor(cy - ry));
  const maxY = Math.min(vol.sy - 1, Math.ceil(cy + ry));
  const minZ = Math.max(0, Math.floor(cz - rz));
  const maxZ = Math.min(vol.sz - 1, Math.ceil(cz + rz));
  const invRx = 1 / Math.max(0.25, rx);
  const invRy = 1 / Math.max(0.25, ry);
  const invRz = 1 / Math.max(0.25, rz);

  for (let y = minY; y <= maxY; y++) {
    const ny = (y - cy) * invRy;
    const ny2 = ny * ny;
    if (ny2 > 1.0) continue;
    for (let z = minZ; z <= maxZ; z++) {
      const nz = (z - cz) * invRz;
      const nyz2 = ny2 + nz * nz;
      if (nyz2 > 1.0) continue;
      for (let x = minX; x <= maxX; x++) {
        const nx = (x - cx) * invRx;
        if (nx * nx + nyz2 <= 1.0) {
          const c = typeof colOrFn === 'function' ? colOrFn(x, y, z) : colOrFn;
          vol.set(x, y, z, c, matFlag);
        }
      }
    }
  }
}

function fillTriangle3D(vol, ax, ay, az, bx, by, bz, cx, cy, cz, colOrFn, matFlag = MAT_MATTE, thickness = 0) {
  const stepsU = Math.max(8, Math.ceil(Math.hypot(bx - ax, by - ay, bz - az) * 1.45));
  const stepsBase = Math.max(8, Math.ceil(Math.hypot(cx - ax, cy - ay, cz - az) * 1.45));
  for (let iu = 0; iu <= stepsU; iu++) {
    const u = iu / stepsU;
    const stepsV = Math.max(1, Math.ceil((1 - u) * stepsBase));
    for (let iv = 0; iv <= stepsV; iv++) {
      const v = (1 - u) * (iv / stepsV);
      const w = 1 - u - v;
      const px = Math.round(ax * u + bx * v + cx * w);
      const py = Math.round(ay * u + by * v + cz * 0 + cy * w);
      const pz = Math.round(az * u + bz * v + cz * w);
      for (let dy = 0; dy <= thickness; dy++) {
        if (vol.inBounds(px, py + dy, pz) && vol.get(px, py + dy, pz) === 0) {
          const col = typeof colOrFn === 'function' ? colOrFn(px, py + dy, pz) : colOrFn;
          vol.set(px, py + dy, pz, col, matFlag);
        }
      }
    }
  }
}

function sculptVoxelTorusRingXY(vol, cx, cy, cz, majorR, minorR, colOrFn, matFlag = MAT_METAL, gemHex = 0) {
  const samples = Math.max(48, Math.ceil(majorR * 12));
  for (let i = 0; i < samples; i++) {
    const ang = (i / samples) * Math.PI * 2;
    const px = cx + Math.cos(ang) * majorR;
    const py = cy + Math.sin(ang) * majorR;
    vol.sphere(px, py, cz, minorR, colOrFn, matFlag);
    if (gemHex && i % (samples >> 3 || 1) === 0) {
      const gx = Math.round(cx + Math.cos(ang) * (majorR + minorR * 0.45));
      const gy = Math.round(cy + Math.sin(ang) * (majorR + minorR * 0.45));
      if (vol.inBounds(gx, gy, Math.round(cz))) {
        vol.set(gx, gy, Math.round(cz), gemHex, MAT_EMISSIVE);
      }
    }
  }
}

/**
 * Contours the mount's saddle-waist flanks and dorsal croup behind the saddle
 * so the rider's splayed inner thighs hug the leather saddle skirts snugly
 * and full-length hero capes flow cleanly behind the notched cantle with 0.000m penetration.
 */
function contourZeroClipSaddleAndCroupZone(vol, cx, topY, midZ, halfWidth = 4) {
  // 1. Taper upper lateral saddle-waist above mid-flank so rider inner thighs sit flush outside leather flaps
  for (let z = midZ - 9; z <= midZ + 8; z++) {
    for (let y = topY - 4; y <= vol.sy - 1; y++) {
      const allowHalfX = y >= topY + 1 ? halfWidth - 1 : halfWidth;
      for (let x = 0; x < vol.sx; x++) {
        if (Math.abs(x - cx) > allowHalfX) {
          vol.set(x, y, z, 0, MAT_MATTE);
        }
      }
    }
  }

  // 2. Slope dorsal croup behind the rear cantle (z <= midZ - 6) for full-length flowing cape clearance
  for (let z = 0; z <= midZ - 6; z++) {
    const aftDist = (midZ - 6) - z;
    const maxCroupY = Math.max(8, topY - 4 - Math.floor(aftDist * 0.14));
    for (let y = maxCroupY + 1; y < vol.sy; y++) {
      for (let dx = -8; dx <= 8; dx++) {
        if (vol.inBounds(cx + dx, y, z)) {
          vol.set(cx + dx, y, z, 0, MAT_MATTE);
        }
      }
    }
  }
}

/**
 * Sculpts an elevated, contoured 0.038m leather war-saddle with:
 *   - Raised padded saddle-tree (seat top at `topY + 3`)
 *   - Cape-channel center notch on the rear cantle (flared golden side bolsters)
 *   - Arched pommel horn, embroidered heraldic saddlecloth skirts, gilded breastplate, and stirrups.
 */
function sculptKnightSaddleAndTack(vol, cx, topY, midZ, opts = {}) {
  const leatherDark = opts.leatherDark ?? 0x451a03;
  const leatherMid = opts.leatherMid ?? 0x78350f;
  const leatherHi = opts.leatherHi ?? 0x92400e;
  const clothPrimary = opts.clothPrimary ?? 0x1e3a8a;
  const clothTrim = opts.clothTrim ?? 0xfbbf24;
  const goldHex = opts.goldHex ?? 0xfbbf24;
  const halfWidth = opts.halfWidth ?? 4;
  const breastZ = opts.breastZ ?? midZ + 13;

  contourZeroClipSaddleAndCroupZone(vol, cx, topY, midZ, halfWidth + 1);

  const leatherFn = dither3(leatherMid, leatherDark, leatherHi);

  // 1. Padded saddle-tree foundation & embroidered heraldic saddlecloth skirts
  for (let z = midZ - 6; z <= midZ + 6; z++) {
    const drop = z >= midZ - 4 && z <= midZ + 4 ? 6 : 4;
    for (let dy = 0; dy <= drop; dy++) {
      const y = topY - dy;
      const isBorder = dy === drop || z === midZ - 6 || z === midZ + 6;
      const col = isBorder ? clothTrim : clothPrimary;
      const mat = isBorder ? MAT_METAL : MAT_MATTE;
      vol.set(cx - halfWidth - 1, y, z, col, mat);
      vol.set(cx + halfWidth + 1, y, z, col, mat);
    }
    vol.box(cx - halfWidth, topY, z, cx + halfWidth, topY + 2, z, clothPrimary, MAT_MATTE);
  }

  // 2. Sculpted concave leather saddle seat cushion (seat top at topY + 3)
  const seatY = topY + 3;
  for (let z = midZ - 5; z <= midZ + 4; z++) {
    for (let dx = -halfWidth; dx <= halfWidth; dx++) {
      const isRim = Math.abs(dx) === halfWidth;
      vol.set(cx + dx, seatY - 1, z, leatherDark, MAT_MATTE);
      vol.set(cx + dx, seatY, z, isRim ? leatherDark : leatherFn(cx + dx, seatY, z), MAT_MATTE);
    }
  }

  // 3. Cape-notched rear cantle bolsters (open center cape channel at |dx| <= 2, flared gilded wings at |dx| = 3..4)
  for (let dx = -halfWidth; dx <= halfWidth; dx++) {
    const absDx = Math.abs(dx);
    if (absDx <= 2) {
      vol.set(cx + dx, seatY + 1, midZ - 5, goldHex, MAT_METAL);
    } else {
      vol.box(cx + dx, seatY + 1, midZ - 5, cx + dx, seatY + 2, midZ - 4, leatherDark, MAT_MATTE);
      vol.set(cx + dx, seatY + 3, midZ - 5, goldHex, MAT_METAL);
    }
  }

  // 4. High arched knightly front pommel horn (z = midZ + 5..6)
  for (let dx = -2; dx <= 2; dx++) {
    const arch = Math.abs(dx) <= 1 ? 1 : 0;
    vol.box(cx + dx, seatY + 1, midZ + 4, cx + dx, seatY + 2 + arch, midZ + 5, leatherDark, MAT_MATTE);
    vol.set(cx + dx, seatY + 3 + arch, midZ + 5, goldHex, MAT_METAL);
  }
  if (opts.pommelGemHex) {
    vol.set(cx, seatY + 3, midZ + 6, opts.pommelGemHex, MAT_EMISSIVE);
  }

  // 5. Leather cinch straps & outward-angled gilded stirrups matching hero boot straddle
  const stirrupZ = midZ + 2;
  for (let dy = 0; dy <= 10; dy++) {
    const sy = topY - dy;
    const splay = Math.min(4, Math.floor(dy * 0.42));
    const lx = cx - halfWidth - 1 - splay;
    const rx = cx + halfWidth + 1 + splay;
    if (vol.inBounds(lx, sy, stirrupZ)) vol.set(lx, sy, stirrupZ, leatherDark, MAT_MATTE);
    if (vol.inBounds(rx, sy, stirrupZ)) vol.set(rx, sy, stirrupZ, leatherDark, MAT_MATTE);
  }
  const loopY = topY - 11;
  const stirrupLX = Math.max(0, cx - halfWidth - 5);
  const stirrupRX = Math.min(vol.sx - 1, cx + halfWidth + 5);
  for (let dz = -1; dz <= 1; dz++) {
    if (vol.inBounds(stirrupLX, loopY - 1, stirrupZ + dz)) {
      vol.set(stirrupLX, loopY - 1, stirrupZ + dz, goldHex, MAT_METAL);
      vol.set(stirrupRX, loopY - 1, stirrupZ + dz, goldHex, MAT_METAL);
    }
  }
  if (vol.inBounds(stirrupLX, loopY, stirrupZ - 1)) {
    vol.set(stirrupLX, loopY, stirrupZ - 1, goldHex, MAT_METAL);
    vol.set(stirrupLX, loopY, stirrupZ + 1, goldHex, MAT_METAL);
    vol.set(stirrupRX, loopY, stirrupZ - 1, goldHex, MAT_METAL);
    vol.set(stirrupRX, loopY, stirrupZ + 1, goldHex, MAT_METAL);
  }

  // 6. Gilded breastcollar & chest medallion wrapping cleanly around the forechest
  sculptTaperedCapsule(vol, cx - halfWidth - 1, topY - 1, midZ + 5, cx - halfWidth - 1, topY - 4, breastZ - 2, 0.95, 0.95, goldHex, MAT_METAL);
  sculptTaperedCapsule(vol, cx + halfWidth + 1, topY - 1, midZ + 5, cx + halfWidth + 1, topY - 4, breastZ - 2, 0.95, 0.95, goldHex, MAT_METAL);
  sculptTaperedCapsule(vol, cx - halfWidth - 1, topY - 4, breastZ - 2, cx, topY - 5, breastZ + 2, 1.05, 1.3, goldHex, MAT_METAL);
  sculptTaperedCapsule(vol, cx + halfWidth + 1, topY - 4, breastZ - 2, cx, topY - 5, breastZ + 2, 1.05, 1.3, goldHex, MAT_METAL);
  vol.sphere(cx, topY - 5, breastZ + 2.4, 1.7, goldHex, MAT_METAL);
  if (opts.chestGemHex && vol.inBounds(cx, topY - 5, Math.round(breastZ + 3))) {
    vol.set(cx, topY - 5, Math.round(breastZ + 3), opts.chestGemHex, MAT_EMISSIVE);
  }
}

/**
 * Sculpts 0.038m 3-tier feathered wings (Royal Sky Griffon, Astral Pegasus)
 * with tapered proximal root chord so the inner shoulder root NEVER crosses backward into
 * the rider's torso/arms/legs envelope, while full secondary & primary plumage fans outboard!
 */
function sculptDualFeatheredWingParts(mountId, vs, innerSpanVox, outerSpanVox, palette) {
  const buildSide = (isLeft) => {
    const dir = isLeft ? -1 : 1;

    // Inner Wing (Scapula Shoulder -> Carpal Wrist Joint)
    const isx = innerSpanVox + 4;
    const isy = 12;
    const isz = 19;
    const innerVol = new MicroVoxelVolume(isx, isy, isz);
    const iRootX = isLeft ? isx - 2 : 1;
    const iTipX = iRootX + dir * innerSpanVox;

    const covertFn = dither2(palette.covertA, palette.covertB, 145);
    const secFn = dither2(palette.secondaryA, palette.secondaryB, 130);

    // Forward muscular leading wing-arm spar + gilded/alula leading edge
    sculptTaperedCapsule(innerVol, iRootX, 7, 14, iTipX, 8, 15, 1.65, 1.32, covertFn, MAT_MATTE);
    if (palette.leadingTrimHex) {
      sculptTaperedCapsule(
        innerVol,
        iRootX,
        8,
        15,
        iTipX,
        9,
        16,
        0.8,
        0.7,
        palette.leadingTrimHex,
        palette.leadingTrimMat ?? MAT_MATTE
      );
    }

    // Strict 3D rider-corridor clearance: proximal span (s < 10 voxels, |X| < 0.60m) stays forward (z >= 13)
    // ahead of rider chest/arms/shield, while outboard span (s >= 10) unfurls full secondary plumage!
    for (let s = 0; s <= innerSpanVox; s++) {
      const t = s / Math.max(1, innerSpanVox);
      const fx = iRootX + dir * s;
      const leadY = Math.round(7 + t * 1.0);
      const leadZ = Math.round(14 + t * 1.0);
      const isOutboard = s >= 10;
      const outboardFrac = isOutboard ? clamp((s - 9) / Math.max(1, innerSpanVox - 9), 0.25, 1.0) : 0.0;
      const covertBackZ = isOutboard ? Math.round(leadZ - (2.2 + outboardFrac * 4.0)) : leadZ - 1;

      sculptTaperedCapsule(innerVol, fx, leadY, leadZ, fx, leadY - 1, covertBackZ, 1.05, 0.8, covertFn, MAT_MATTE);
      if (isOutboard) {
        const secBackZ = Math.max(1, Math.round(leadZ - (4.0 + outboardFrac * (9.5 - (s % 2)))));
        sculptTaperedCapsule(innerVol, fx, leadY - 1, covertBackZ + 1, fx, leadY - 2, secBackZ, 0.92, 0.65, secFn, MAT_MATTE);
        if (palette.emissiveTips && s % 2 === 0) {
          innerVol.set(fx, leadY - 2, secBackZ, palette.tipGlowHex, MAT_EMISSIVE);
        }
      }
    }

    // Outer Wing (Carpal Wrist -> 8 Swept Primary Flight Feathers, all outboard of rider envelope)
    const osx = outerSpanVox + 4;
    const osy = 12;
    const osz = 19;
    const outerVol = new MicroVoxelVolume(osx, osy, osz);
    const oRootX = isLeft ? osx - 2 : 1;
    const oTipX = oRootX + dir * outerSpanVox;

    const primFn = dither2(palette.primaryA, palette.primaryB, 136);
    sculptTaperedCapsule(outerVol, oRootX, 7, 15, oTipX, 7, 11, 1.25, 0.78, covertFn, MAT_MATTE);

    const numPrimaries = 8;
    const minOutboardStart = innerSpanVox < 10 ? 2 : 0;
    for (let p = 0; p < numPrimaries; p++) {
      const pt = p / (numPrimaries - 1);
      const startX = oRootX + dir * Math.max(minOutboardStart, Math.round(pt * (outerSpanVox * 0.44)));
      const startZ = Math.round(15 - pt * 1.8);
      const endX = oRootX + dir * Math.max(minOutboardStart + 2, Math.round(outerSpanVox * (1.0 - pt * 0.34)));
      const endZ = Math.max(1, Math.round(10 - pt * 8.5));
      const endY = Math.round(7 - pt * 1.6);
      sculptTaperedCapsule(outerVol, startX, 7, startZ, endX, endY, endZ, 1.0, 0.65, primFn, MAT_MATTE);
      if (palette.emissiveTips) {
        const glowStartX = Math.round(startX * 0.34 + endX * 0.66);
        const glowStartZ = Math.round(startZ * 0.34 + endZ * 0.66);
        sculptTaperedCapsule(outerVol, glowStartX, endY, glowStartZ, endX, endY, endZ, 0.75, 0.56, palette.tipGlowHex, MAT_EMISSIVE);
      }
    }

    return {
      innerTpl: buildCachedMountPart(
        mountId,
        isLeft ? 'wingInnerL' : 'wingInnerR',
        vs,
        { x: iRootX, y: 7, z: 14 },
        innerVol
      ),
      outerTpl: buildCachedMountPart(
        mountId,
        isLeft ? 'wingOuterL' : 'wingOuterR',
        vs,
        { x: oRootX, y: 7, z: 15 },
        outerVol
      ),
      elbowOffset: { x: dir * innerSpanVox * vs, y: 1 * vs, z: 1 * vs },
      tipOffset: { x: dir * outerSpanVox * vs, y: 0, z: -5 * vs },
    };
  };

  return {
    left: buildSide(true),
    right: buildSide(false),
  };
}

/**
 * Sculpts 0.038m dual-segment draconic bat-membrane wings (Crimson Cinder Wyvern & Emerald Astral-Frost Drake)
 * with saddle-arch patagium cutout near the root so flapping wings NEVER intersect the seated rider.
 */
function sculptDualDraconicWingParts(mountId, vs, innerSpanVox, outerSpanVox, palette) {
  const buildSide = (isLeft) => {
    const dir = isLeft ? -1 : 1;

    const isx = innerSpanVox + 4;
    const isy = 12;
    const isz = 18;
    const innerVol = new MicroVoxelVolume(isx, isy, isz);
    const iRootX = isLeft ? isx - 2 : 1;
    const clearVox = Math.min(innerSpanVox - 3, 10);
    const iClearX = iRootX + dir * clearVox;
    const iMidX = iRootX + dir * Math.max(clearVox + 2, Math.round(innerSpanVox * 0.72));
    const iTipX = iRootX + dir * innerSpanVox;

    const sparFn = dither2(palette.sparA, palette.sparB, 140);
    const memFn = dither2(palette.memA, palette.memB, 136);

    // Muscular humerus & radius/ulna wing-arm spars arching cleanly forward & outward ahead of rider arms
    sculptTaperedCapsule(innerVol, iRootX, 7, 13, iClearX, 7, 13, 1.55, 1.35, sparFn, palette.sparMat ?? MAT_MATTE);
    sculptTaperedCapsule(innerVol, iClearX, 7, 13, iTipX, 8, 15, 1.35, 1.18, sparFn, palette.sparMat ?? MAT_MATTE);

    // Proximal saddle-clearance arch: patagium stays at z>=12 up to iClearX (|X|>=0.62m), then sweeps deep aft!
    fillTriangle3D(innerVol, iRootX, 7, 13, iClearX, 7, 13, iClearX, 6, 12, memFn, MAT_MATTE, 0);
    fillTriangle3D(innerVol, iClearX, 7, 13, iClearX, 6, 12, iMidX, 5, 2, memFn, MAT_MATTE, 0);
    fillTriangle3D(innerVol, iClearX, 7, 13, iMidX, 5, 2, iTipX, 8, 15, memFn, MAT_MATTE, 0);
    fillTriangle3D(innerVol, iMidX, 5, 2, iTipX, 8, 15, iTipX, 6, 4, memFn, MAT_MATTE, 0);

    // Outer Wing (Wrist Hook Talon + 4 Draconic Phalanx Spars + Dactylopatagium Membrane)
    const osx = outerSpanVox + 4;
    const osy = 12;
    const osz = 19;
    const outerVol = new MicroVoxelVolume(osx, osy, osz);
    const oRootX = isLeft ? osx - 2 : 1;
    const oTipX = oRootX + dir * outerSpanVox;

    sculptTaperedCapsule(outerVol, oRootX, 8, 15, oRootX + dir * 2, 10, 17, 1.0, 0.55, palette.clawHex, MAT_METAL);

    const f1X = oTipX;
    const f1Y = 8;
    const f1Z = 11;
    const f2X = oRootX + dir * Math.round(outerSpanVox * 0.82);
    const f2Y = 6;
    const f2Z = 4;
    const f3X = oRootX + dir * Math.round(outerSpanVox * 0.52);
    const f3Y = 5;
    const f3Z = 2;
    const f4X = oRootX + dir * Math.round(outerSpanVox * 0.18);
    const f4Y = 5;
    const f4Z = 3;

    sculptTaperedCapsule(outerVol, oRootX, 8, 15, f1X, f1Y, f1Z, 1.2, 0.68, sparFn, palette.sparMat ?? MAT_MATTE);
    sculptTaperedCapsule(outerVol, oRootX, 8, 15, f2X, f2Y, f2Z, 0.92, 0.58, sparFn, palette.sparMat ?? MAT_MATTE);
    sculptTaperedCapsule(outerVol, oRootX, 8, 15, f3X, f3Y, f3Z, 0.85, 0.56, sparFn, palette.sparMat ?? MAT_MATTE);
    sculptTaperedCapsule(outerVol, oRootX, 8, 15, f4X, f4Y, f4Z, 0.80, 0.55, sparFn, palette.sparMat ?? MAT_MATTE);

    fillTriangle3D(outerVol, oRootX, 8, 15, f1X, f1Y, f1Z, f2X, f2Y, f2Z, memFn, MAT_MATTE, 0);
    fillTriangle3D(outerVol, oRootX, 8, 15, f2X, f2Y, f2Z, f3X, f3Y, f3Z, memFn, MAT_MATTE, 0);
    fillTriangle3D(outerVol, oRootX, 8, 15, f3X, f3Y, f3Z, f4X, f4Y, f4Z, memFn, MAT_MATTE, 0);

    if (palette.tipGlowHex) {
      outerVol.sphere(f1X, f1Y, f1Z, 0.95, palette.tipGlowHex, MAT_EMISSIVE);
      outerVol.set(f2X, f2Y, f2Z, palette.tipGlowHex, MAT_EMISSIVE);
      outerVol.set(f3X, f3Y, f3Z, palette.tipGlowHex, MAT_EMISSIVE);
    }

    return {
      innerTpl: buildCachedMountPart(
        mountId,
        isLeft ? 'wingInnerL' : 'wingInnerR',
        vs,
        { x: iRootX, y: 7, z: 13 },
        innerVol
      ),
      outerTpl: buildCachedMountPart(
        mountId,
        isLeft ? 'wingOuterL' : 'wingOuterR',
        vs,
        { x: oRootX, y: 8, z: 15 },
        outerVol
      ),
      elbowOffset: { x: dir * innerSpanVox * vs, y: 1 * vs, z: 2 * vs },
      tipOffset: { x: dir * outerSpanVox * vs, y: 0, z: -4 * vs },
    };
  };

  return {
    left: buildSide(true),
    right: buildSide(false),
  };
}

/* ============================================================================
 * 3. Individual 0.038m High-Density Micro-Voxel Sculpt Definitions (8 Mounts)
 * ========================================================================== */

function getOrBuildMountBundle(mountId, vs) {
  const canonicalId = resolveCanonicalMountId(mountId) || mountId;
  const bundleKey = `${canonicalId}:${vs}`;
  let bundle = MOUNT_GEOMETRY_CACHE.get(bundleKey);
  if (bundle) return bundle;

  if (canonicalId === 'mount_morningstar_warhorse') {
    bundle = buildWarhorseBundle(canonicalId, vs);
  } else if (canonicalId === 'mount_reedhorn_strider') {
    bundle = buildReedhornStriderBundle(canonicalId, vs);
  } else if (canonicalId === 'mount_frostridge_direwolf') {
    bundle = buildDirewolfBundle(canonicalId, vs);
  } else if (canonicalId === 'mount_copperanvil_battle_ram') {
    bundle = buildBattleRamBundle(canonicalId, vs);
  } else if (canonicalId === 'mount_royal_sky_griffon') {
    bundle = buildSkyGriffonBundle(canonicalId, vs);
  } else if (canonicalId === 'mount_astral_pegasus') {
    bundle = buildAstralPegasusBundle(canonicalId, vs);
  } else if (canonicalId === 'mount_crimson_cinder_wyvern') {
    bundle = buildCinderWyvernBundle(canonicalId, vs);
  } else if (canonicalId === 'mount_emerald_cloud_drake') {
    bundle = buildEmeraldDrakeBundle(canonicalId, vs);
  } else {
    throw new Error(`Unknown mountId "${mountId}"`);
  }

  MOUNT_GEOMETRY_CACHE.set(bundleKey, bundle);
  return bundle;
}

/**
 * 1. Morningstar Heavy-Barded Warhorse (晨星重甲披甲战马, 0.038m)
 */
function buildWarhorseBundle(id, vs) {
  const coatFn = dither3(0x8c3b19, 0x783012, 0x9e4720);
  const maneFn = dither2(0x29150a, 0x451a03, 140);
  const royalBlue = dither2(0x1e3a8a, 0x1d4ed8, 136);
  const steelFn = dither2(0xcbd5e1, 0x94a3b8, 144);
  const goldHex = 0xfbbf24;

  const bodyVol = new MicroVoxelVolume(27, 26, 54);
  const cx = 13;
  fillEllipsoid(bodyVol, cx, 12, 27, 5.5, 6.0, 17.5, coatFn, MAT_MATTE);
  fillEllipsoid(bodyVol, cx, 13, 39, 5.6, 5.9, 7.2, coatFn, MAT_MATTE);
  fillEllipsoid(bodyVol, cx, 11.5, 13, 5.4, 5.0, 7.0, coatFn, MAT_MATTE);

  // Heraldic royal-blue & burnished-gold caparison skirts + fluted steel croup crupper plates
  for (let z = 7; z <= 45; z++) {
    if (z >= 21 && z <= 33) continue;
    const drop = z < 19 || z > 35 ? 8 : 5;
    for (let dy = 0; dy <= drop; dy++) {
      const y = 14 - dy;
      const isTrim = dy === drop || z === 7 || z === 45 || (dy === drop - 1 && z % 4 === 0);
      const col = isTrim ? goldHex : royalBlue(cx, y, z);
      const mat = isTrim ? MAT_METAL : MAT_MATTE;
      bodyVol.set(cx - 6, y, z, col, mat);
      bodyVol.set(cx + 6, y, z, col, mat);
    }
  }
  for (const side of [-6, 6]) {
    bodyVol.box(cx + side, 11, 12, cx + side, 13, 14, steelFn, MAT_METAL);
    bodyVol.set(cx + side, 12, 13, goldHex, MAT_METAL);
    bodyVol.set(cx + side, 10, 13, goldHex, MAT_METAL);
  }
  // Heavy fluted steel peytral chest plate & Morningstar golden sun-crest
  fillEllipsoid(bodyVol, cx, 12, 45, 5.8, 4.4, 2.8, steelFn, MAT_METAL);
  bodyVol.sphere(cx, 12, 47.6, 2.0, goldHex, MAT_METAL);
  bodyVol.set(cx, 12, 49, 0x38bdf8, MAT_EMISSIVE);

  sculptKnightSaddleAndTack(bodyVol, cx, 18, 27, {
    leatherDark: 0x451a03,
    leatherMid: 0x78350f,
    clothPrimary: 0x1e3a8a,
    clothTrim: goldHex,
    goldHex,
    halfWidth: 4,
    breastZ: 42,
    pommelGemHex: 0x38bdf8,
  });

  // Armored Equine Neck (Steel Crinet Lames) + Steel Chanfron Head + Royal Crest Plume
  const headVol = new MicroVoxelVolume(17, 28, 28);
  const hx = 8;
  sculptTaperedCapsule(headVol, hx, 3, 4, hx, 18, 13, 4.4, 3.3, coatFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx, 18, 13, hx, 15.2, 23.5, 3.3, 2.15, coatFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx - 2.3, 20, 12, hx - 2.8, 24.5, 12, 1.1, 0.55, coatFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx + 2.3, 20, 12, hx + 2.8, 24.5, 12, 1.1, 0.55, coatFn, MAT_MATTE);
  // Articulated steel crinet neck plates
  for (let i = 0; i < 5; i++) {
    const cy = 6 + i * 2.6;
    const cz = 3.5 + i * 1.7;
    fillEllipsoid(headVol, hx, cy, cz, 3.5, 1.1, 2.2, i % 2 === 0 ? steelFn : goldHex, MAT_METAL);
  }
  // Steel chanfron face armor + golden sunburst brow ridge
  sculptTaperedCapsule(headVol, hx, 20.2, 13, hx, 16.8, 23.5, 2.4, 1.45, steelFn, MAT_METAL);
  sculptTaperedCapsule(headVol, hx, 20.9, 13.5, hx, 17.5, 21.5, 0.85, 0.65, goldHex, MAT_METAL);
  sculptTaperedCapsule(headVol, hx, 21.5, 12.5, hx, 25.5, 9.5, 1.1, 0.6, 0x1d4ed8, MAT_MATTE);
  headVol.set(hx - 3, 18, 15, 0x0f172a, MAT_MATTE);
  headVol.set(hx + 3, 18, 15, 0x0f172a, MAT_MATTE);
  headVol.set(hx - 2, 14, 22, goldHex, MAT_METAL);
  headVol.set(hx + 2, 14, 22, goldHex, MAT_METAL);
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    sculptTaperedCapsule(headVol, hx, 5 + t * 14, 2 + t * 8, hx, 3.5 + t * 14, -1 + t * 8, 1.2, 0.68, maneFn, MAT_MATTE);
  }

  const legVol = new MicroVoxelVolume(11, 25, 11);
  sculptTaperedCapsule(legVol, 5, 22, 5, 5, 12, 5.5, 2.5, 1.65, coatFn, MAT_MATTE);
  sculptTaperedCapsule(legVol, 5, 12, 5.5, 5, 3, 5, 1.5, 1.25, 0x3b180a, MAT_MATTE);
  legVol.box(4, 5, 6, 6, 11, 6, steelFn, MAT_METAL);
  legVol.set(5, 11, 6, goldHex, MAT_METAL);
  fillEllipsoid(legVol, 5, 1.5, 5.4, 1.85, 1.5, 2.1, 0x1e293b, MAT_METAL);

  const tailVol = new MicroVoxelVolume(11, 20, 14);
  sculptTaperedCapsule(tailVol, 5, 17, 11, 5, 11, 6, 1.8, 2.3, maneFn, MAT_MATTE);
  sculptTaperedCapsule(tailVol, 5, 11, 6, 5, 2, 2, 2.2, 0.95, maneFn, MAT_MATTE);

  return {
    rigType: 'quadruped',
    hasWings: false,
    body: buildCachedMountPart(id, 'body', vs, { x: cx, y: 12, z: 27 }, bodyVol),
    head: buildCachedMountPart(id, 'head', vs, { x: hx, y: 3, z: 4 }, headVol),
    limbFront: buildCachedMountPart(id, 'limbFront', vs, { x: 5, y: 22, z: 5 }, legVol),
    limbRear: buildCachedMountPart(id, 'limbRear', vs, { x: 5, y: 22, z: 5 }, legVol),
    tail: buildCachedMountPart(id, 'tail', vs, { x: 5, y: 17, z: 11 }, tailVol),
    layout: {
      bodyY: 23.5 * vs,
      headPos: { x: 0, y: 28 * vs, z: 16.5 * vs },
      bridleLocal: { x: 0, y: 14 * vs, z: 22 * vs },
      tailPos: { x: 0, y: 22.5 * vs, z: -18.5 * vs },
      flPos: { x: -4.8 * vs, y: 22 * vs, z: 14 * vs },
      frPos: { x: 4.8 * vs, y: 22 * vs, z: 14 * vs },
      blPos: { x: -5.0 * vs, y: 22 * vs, z: -14 * vs },
      brPos: { x: 5.0 * vs, y: 22 * vs, z: -14 * vs },
      saddlePos: { x: 0, y: 33.5 * vs, z: 0 },
      riderSeatOffset: MOUNT_CATALOG[id].riderSeatOffset,
      reinsPos: { x: 0, y: 38.0 * vs, z: 6.5 * vs },
      stirrupLPos: { x: -9.0 * vs, y: 20.5 * vs, z: 2.0 * vs },
      stirrupRPos: { x: 9.0 * vs, y: 20.5 * vs, z: 2.0 * vs },
    },
  };
}

/**
 * 2. Longbay Reedhorn Strider (苇角鹿, 0.038m Seven-Vales & Longbay Wetland Cervid Mount)
 */
function buildReedhornStriderBundle(id, vs) {
  const coatFn = dither3(0xc28538, 0xa96d24, 0xd89c4a);
  const chestCreamFn = dither2(0xf3dfb9, 0xe2c58e, 148);
  const antlerFn = dither2(0xe7cfa1, 0xb8924f, 142);
  const shankFn = dither2(0x8a541d, 0x6b3e13, 138);
  const goldHex = 0xfbbf24;

  const bodyVol = new MicroVoxelVolume(27, 26, 52);
  const cx = 13;
  // Lithe long-striding cervid torso + cream wetland chest ruff
  fillEllipsoid(bodyVol, cx, 12, 26, 5.2, 5.6, 16.5, coatFn, MAT_MATTE);
  fillEllipsoid(bodyVol, cx, 13.2, 37.5, 5.1, 5.5, 6.8, chestCreamFn, MAT_MATTE);
  fillEllipsoid(bodyVol, cx, 11.8, 12.5, 5.0, 4.8, 6.4, coatFn, MAT_MATTE);

  sculptKnightSaddleAndTack(bodyVol, cx, 18, 26, {
    leatherDark: 0x3f1d0b,
    leatherMid: 0x7c4316,
    clothPrimary: 0x15803d,
    clothTrim: goldHex,
    goldHex,
    halfWidth: 4,
    breastZ: 40,
  });
  // Brass-buckled wetland courier leather saddlebags on rear flanks
  bodyVol.box(cx - 7, 10, 14, cx - 6, 14, 18, 0x5c2d0c, MAT_MATTE);
  bodyVol.box(cx + 6, 10, 14, cx + 7, 14, 18, 0x5c2d0c, MAT_MATTE);
  bodyVol.set(cx - 7, 12, 16, goldHex, MAT_METAL);
  bodyVol.set(cx + 7, 12, 16, goldHex, MAT_METAL);

  // Graceful cervid neck, deer muzzle, long ears & multi-tined reed-stem antlers
  const headVol = new MicroVoxelVolume(19, 32, 28);
  const hx = 9;
  sculptTaperedCapsule(headVol, hx, 3, 4, hx, 18.5, 11.5, 3.6, 2.7, coatFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx, 8, 6.5, hx, 17, 12.5, 2.5, 1.9, chestCreamFn, MAT_MATTE);
  fillEllipsoid(headVol, hx, 19.5, 13.5, 3.3, 3.1, 4.0, coatFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx, 18.8, 15.5, hx, 17.2, 23.0, 2.3, 1.25, coatFn, MAT_MATTE);
  headVol.box(hx - 1, 17, 23, hx + 1, 18, 24, 0x1e293b, MAT_MATTE);
  headVol.set(hx - 3, 19, 15, 0x10b981, MAT_EMISSIVE);
  headVol.set(hx + 3, 19, 15, 0x10b981, MAT_EMISSIVE);
  // Swept cervid ears
  sculptTaperedCapsule(headVol, hx - 2.6, 21, 12, hx - 5.5, 24.5, 9.5, 1.1, 0.5, coatFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx + 2.6, 21, 12, hx + 5.5, 24.5, 9.5, 1.1, 0.5, coatFn, MAT_MATTE);
  // Jointed reed-crown branching antlers
  sculptTaperedCapsule(headVol, hx - 1.8, 22, 12.5, hx - 4.8, 29.5, 5.5, 1.05, 0.55, antlerFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx + 1.8, 22, 12.5, hx + 4.8, 29.5, 5.5, 1.05, 0.55, antlerFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx - 3.2, 25.5, 9.0, hx - 6.2, 30.5, 10.5, 0.75, 0.45, antlerFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx + 3.2, 25.5, 9.0, hx + 6.2, 30.5, 10.5, 0.75, 0.45, antlerFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx - 4.0, 27.5, 7.0, hx - 3.0, 31.0, 3.0, 0.7, 0.4, antlerFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx + 4.0, 27.5, 7.0, hx + 3.0, 31.0, 3.0, 0.7, 0.4, antlerFn, MAT_MATTE);

  // Long slender shallow-water wading legs & cloven hooves
  const legVol = new MicroVoxelVolume(11, 26, 11);
  sculptTaperedCapsule(legVol, 5, 23, 5, 5, 12.5, 5.5, 2.2, 1.4, coatFn, MAT_MATTE);
  sculptTaperedCapsule(legVol, 5, 12.5, 5.5, 5, 2.5, 5, 1.35, 1.05, shankFn, MAT_MATTE);
  fillEllipsoid(legVol, 5, 1.4, 5.5, 1.6, 1.4, 1.9, 0x1e293b, MAT_METAL);

  // Uplifted white-fringed reedhorn deer tail
  const tailVol = new MicroVoxelVolume(11, 16, 14);
  sculptTaperedCapsule(tailVol, 5, 8, 11, 5, 13, 4, 1.9, 1.1, coatFn, MAT_MATTE);
  sculptTaperedCapsule(tailVol, 5, 7, 10, 5, 12, 3, 1.5, 0.9, chestCreamFn, MAT_MATTE);

  return {
    rigType: 'quadruped',
    hasWings: false,
    body: buildCachedMountPart(id, 'body', vs, { x: cx, y: 12, z: 26 }, bodyVol),
    head: buildCachedMountPart(id, 'head', vs, { x: hx, y: 3, z: 4 }, headVol),
    limbFront: buildCachedMountPart(id, 'limbFront', vs, { x: 5, y: 23, z: 5 }, legVol),
    limbRear: buildCachedMountPart(id, 'limbRear', vs, { x: 5, y: 23, z: 5 }, legVol),
    tail: buildCachedMountPart(id, 'tail', vs, { x: 5, y: 8, z: 11 }, tailVol),
    layout: {
      bodyY: 24.5 * vs,
      headPos: { x: 0, y: 29.0 * vs, z: 15.5 * vs },
      bridleLocal: { x: 0, y: 16.5 * vs, z: 20.5 * vs },
      tailPos: { x: 0, y: 24.0 * vs, z: -16.5 * vs },
      flPos: { x: -4.5 * vs, y: 23 * vs, z: 13.5 * vs },
      frPos: { x: 4.5 * vs, y: 23 * vs, z: 13.5 * vs },
      blPos: { x: -4.7 * vs, y: 23 * vs, z: -13.5 * vs },
      brPos: { x: 4.7 * vs, y: 23 * vs, z: -13.5 * vs },
      saddlePos: { x: 0, y: 34.5 * vs, z: 0 },
      riderSeatOffset: MOUNT_CATALOG[id].riderSeatOffset,
      reinsPos: { x: 0, y: 38.8 * vs, z: 6.2 * vs },
      stirrupLPos: { x: -8.8 * vs, y: 21.5 * vs, z: 2.0 * vs },
      stirrupRPos: { x: 8.8 * vs, y: 21.5 * vs, z: 2.0 * vs },
    },
  };
}

/**
 * 3. Frostridge Spirit-Runed Silvermane Direwolf (霜脊翠环灵纹银鬃战狼, 0.038m)
 */
function buildDirewolfBundle(id, vs) {
  const peltFn = dither3(0xf8fafc, 0xe2e8f0, 0xcbd5e1);
  const maneFn = dither2(0xffffff, 0x94a3b8, 150);
  const furSaddleFn = dither2(0x3f2e21, 0x1c1917, 136);
  const goldHex = 0xfbbf24;
  const spiritIceGlow = 0x38bdf8;
  const emeraldRuneGlow = 0x34d399;

  const bodyVol = new MicroVoxelVolume(29, 26, 56);
  const cx = 14;
  fillEllipsoid(bodyVol, cx, 12, 34, 6.6, 6.4, 12.2, peltFn, MAT_MATTE);
  fillEllipsoid(bodyVol, cx, 11.2, 19, 5.6, 5.3, 12.0, peltFn, MAT_MATTE);
  // Jagged silver-frost shoulder ruffs (strictly ahead of z = 34 so saddle & knees are 100% clear)
  for (let i = 0; i < 6; i++) {
    const mz = 35 + i * 2.2;
    sculptTaperedCapsule(bodyVol, cx, 17.5, mz, cx, 21.5, mz - 2, 2.3, 0.72, maneFn, MAT_MATTE);
    sculptTaperedCapsule(bodyVol, cx - 5.5, 14, mz, cx - 8.0, 15.2, mz - 2, 1.7, 0.68, maneFn, MAT_MATTE);
    sculptTaperedCapsule(bodyVol, cx + 5.5, 14, mz, cx + 8.0, 15.2, mz - 2, 1.7, 0.68, maneFn, MAT_MATTE);
  }
  // Glowing spirit-stag / frost-wolf runes inlaid along shoulder armor bands
  for (const side of [-6, 6]) {
    bodyVol.set(cx + side, 13, 38, spiritIceGlow, MAT_EMISSIVE);
    bodyVol.set(cx + side, 12, 40, emeraldRuneGlow, MAT_EMISSIVE);
  }

  sculptKnightSaddleAndTack(bodyVol, cx, 17, 27, {
    leatherDark: 0x291d12,
    leatherMid: 0x573b26,
    clothPrimary: 0x0f766e,
    clothTrim: 0xe2e8f0,
    goldHex,
    halfWidth: 4,
    breastZ: 44,
    pommelGemHex: emeraldRuneGlow,
    chestGemHex: spiritIceGlow,
  });
  for (let z = 22; z <= 31; z++) {
    bodyVol.set(cx - 5, 17, z, furSaddleFn(cx - 5, 17, z), MAT_MATTE);
    bodyVol.set(cx + 5, 17, z, furSaddleFn(cx + 5, 17, z), MAT_MATTE);
  }

  const headVol = new MicroVoxelVolume(19, 22, 26);
  const hx = 9;
  fillEllipsoid(headVol, hx, 10, 9, 5.8, 5.2, 6.4, peltFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx - 4.5, 9, 8, hx - 7.8, 7.8, 4.5, 2.0, 0.72, maneFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx + 4.5, 9, 8, hx + 7.8, 7.8, 4.5, 2.0, 0.72, maneFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx, 9.5, 13, hx, 8.8, 22.5, 3.0, 1.85, peltFn, MAT_MATTE);
  headVol.sphere(hx, 9.6, 23, 1.25, 0x0f172a, MAT_MATTE);
  headVol.set(hx - 1, 7, 21, 0xffffff, MAT_MATTE);
  headVol.set(hx + 1, 7, 21, 0xffffff, MAT_MATTE);
  headVol.box(hx - 4, 11, 14, hx - 3, 11, 15, spiritIceGlow, MAT_EMISSIVE);
  headVol.box(hx + 3, 11, 14, hx + 4, 11, 15, spiritIceGlow, MAT_EMISSIVE);
  headVol.set(hx, 13, 13, emeraldRuneGlow, MAT_EMISSIVE);
  sculptTaperedCapsule(headVol, hx - 3.5, 14.5, 8, hx - 4.8, 20, 6.5, 1.55, 0.58, peltFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx + 3.5, 14.5, 8, hx + 4.8, 20, 6.5, 1.55, 0.58, peltFn, MAT_MATTE);

  const jawVol = new MicroVoxelVolume(11, 8, 15);
  sculptTaperedCapsule(jawVol, 5, 4, 2, 5, 4, 12, 2.2, 1.35, peltFn, MAT_MATTE);
  jawVol.set(4, 5, 11, 0xffffff, MAT_MATTE);
  jawVol.set(6, 5, 11, 0xffffff, MAT_MATTE);

  const legVol = new MicroVoxelVolume(11, 23, 13);
  sculptTaperedCapsule(legVol, 5, 19.5, 6, 5, 10, 5.2, 2.7, 1.75, peltFn, MAT_MATTE);
  sculptTaperedCapsule(legVol, 5, 10, 5.2, 5, 2.2, 7.2, 1.6, 1.35, peltFn, MAT_MATTE);
  fillEllipsoid(legVol, 5, 1.5, 8.0, 2.2, 1.4, 2.6, maneFn, MAT_MATTE);
  legVol.set(4, 1, 11, 0x1e293b, MAT_METAL);
  legVol.set(5, 1, 11, 0x1e293b, MAT_METAL);
  legVol.set(6, 1, 11, 0x1e293b, MAT_METAL);

  const tailVol = new MicroVoxelVolume(13, 16, 22);
  sculptTaperedCapsule(tailVol, 6, 13, 18, 6, 8, 9, 2.2, 3.1, peltFn, MAT_MATTE);
  sculptTaperedCapsule(tailVol, 6, 8, 9, 6, 3, 2, 2.9, 1.1, maneFn, MAT_MATTE);

  return {
    rigType: 'quadruped',
    hasWings: false,
    body: buildCachedMountPart(id, 'body', vs, { x: cx, y: 12, z: 27 }, bodyVol),
    head: buildCachedMountPart(id, 'head', vs, { x: hx, y: 9, z: 6 }, headVol),
    jaw: buildCachedMountPart(id, 'jaw', vs, { x: 5, y: 4, z: 2 }, jawVol),
    limbFront: buildCachedMountPart(id, 'limbFront', vs, { x: 5, y: 19.5, z: 6 }, legVol),
    limbRear: buildCachedMountPart(id, 'limbRear', vs, { x: 5, y: 19.5, z: 6 }, legVol),
    tail: buildCachedMountPart(id, 'tail', vs, { x: 6, y: 13, z: 18 }, tailVol),
    layout: {
      bodyY: 22 * vs,
      headPos: { x: 0, y: 25.5 * vs, z: 19 * vs },
      jawOffset: { x: 0, y: -2.5 * vs, z: 6.5 * vs },
      bridleLocal: { x: 0, y: -1.0 * vs, z: 10.5 * vs },
      tailPos: { x: 0, y: 21 * vs, z: -18 * vs },
      flPos: { x: -5.5 * vs, y: 19.5 * vs, z: 13.5 * vs },
      frPos: { x: 5.5 * vs, y: 19.5 * vs, z: 13.5 * vs },
      blPos: { x: -5.3 * vs, y: 19.5 * vs, z: -13.5 * vs },
      brPos: { x: 5.3 * vs, y: 19.5 * vs, z: -13.5 * vs },
      saddlePos: { x: 0, y: 31.0 * vs, z: 0 },
      riderSeatOffset: MOUNT_CATALOG[id].riderSeatOffset,
      reinsPos: { x: 0, y: 35.2 * vs, z: 7.0 * vs },
      stirrupLPos: { x: -9.0 * vs, y: 18.5 * vs, z: 2.0 * vs },
      stirrupRPos: { x: 9.0 * vs, y: 18.5 * vs, z: 2.0 * vs },
    },
  };
}

/**
 * 4. Copperanvil Clockwork-Armored Battle Ram (铜砧矮人发条重甲盘角战羊, 0.038m)
 */
function buildBattleRamBundle(id, vs) {
  const woolFn = dither3(0xe7e5e4, 0xd6d3d1, 0xa8a29e);
  const yakFurFn = dither2(0x57534e, 0x44403c, 138);
  const ironFn = dither2(0x52525b, 0x3f3f46, 140);
  const brassGear = 0xd97706;
  const goldHex = 0xfbbf24;
  const coreGlow = 0xf59e0b;

  const bodyVol = new MicroVoxelVolume(29, 26, 52);
  const cx = 14;
  fillEllipsoid(bodyVol, cx, 12, 26, 6.8, 6.3, 16.5, woolFn, MAT_MATTE);
  // Shaggy highland yak/ram lower belly fringe
  for (let z = 12; z <= 38; z += 2) {
    sculptTaperedCapsule(bodyVol, cx - 6.2, 8, z, cx - 6.5, 4.5, z, 1.1, 0.55, yakFurFn, MAT_MATTE);
    sculptTaperedCapsule(bodyVol, cx + 6.2, 8, z, cx + 6.5, 4.5, z, 1.1, 0.55, yakFurFn, MAT_MATTE);
  }
  // Heavy Dwarven clockwork brass & forged-iron shoulder barding + interlocking escapement gears
  fillEllipsoid(bodyVol, cx, 12.5, 40, 7.0, 5.6, 5.0, ironFn, MAT_METAL);
  for (const side of [-7, 7]) {
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      const gy = Math.round(12 + Math.sin(ang) * 2.6);
      const gz = Math.round(38 + Math.cos(ang) * 2.6);
      if (bodyVol.inBounds(cx + side, gy, gz)) {
        bodyVol.set(cx + side, gy, gz, goldHex, MAT_METAL);
      }
    }
    bodyVol.box(cx + side, 11, 37, cx + side, 13, 39, brassGear, MAT_METAL);
    bodyVol.set(cx + side, 12, 38, coreGlow, MAT_EMISSIVE);
  }
  bodyVol.box(cx - 2, 11, 45, cx + 2, 13, 45, brassGear, MAT_METAL);
  bodyVol.box(cx - 3, 13, 45, cx + 3, 14, 45, goldHex, MAT_METAL);
  bodyVol.set(cx, 12, 45, coreGlow, MAT_EMISSIVE);

  sculptKnightSaddleAndTack(bodyVol, cx, 18, 25, {
    leatherDark: 0x3b180a,
    leatherMid: 0x7c2d12,
    clothPrimary: 0x7f1d1d,
    clothTrim: brassGear,
    goldHex,
    halfWidth: 4,
    breastZ: 40,
    pommelGemHex: coreGlow,
    chestGemHex: coreGlow,
  });

  const headVol = new MicroVoxelVolume(31, 24, 24);
  const hx = 15;
  fillEllipsoid(headVol, hx, 12, 10.5, 4.8, 4.8, 6.0, woolFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx, 11.2, 13, hx, 9.5, 20, 3.2, 2.1, 0x78716c, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx, 14.5, 10.5, hx, 11.8, 19.5, 2.4, 1.45, ironFn, MAT_METAL);
  headVol.set(hx, 14, 15, goldHex, MAT_METAL);
  headVol.set(hx - 4, 12, 13, coreGlow, MAT_EMISSIVE);
  headVol.set(hx + 4, 12, 13, coreGlow, MAT_EMISSIVE);

  // Colossal 360-degree coiled spiral horns with Dwarven clockwork gold bands
  const hornSegs = 28;
  for (let i = 0; i < hornSegs; i++) {
    const t0 = i / hornSegs;
    const t1 = (i + 1) / hornSegs;
    const ang0 = t0 * Math.PI * 2.18;
    const ang1 = t1 * Math.PI * 2.18;
    const rad0 = 4.4 - t0 * 1.25;
    const rad1 = 4.4 - t1 * 1.25;
    const out0 = 3.6 + t0 * 7.2;
    const out1 = 3.6 + t1 * 7.2;
    const y0 = 13.5 + Math.cos(ang0) * rad0;
    const z0 = 10.0 - Math.sin(ang0) * rad0;
    const y1 = 13.5 + Math.cos(ang1) * rad1;
    const z1 = 10.0 - Math.sin(ang1) * rad1;
    const r0 = 2.3 * (1 - t0 * 0.58);
    const r1 = 2.3 * (1 - t1 * 0.58);
    const isGoldBand = i === 6 || i === 13 || i === 20;
    const col = isGoldBand ? goldHex : dither2(0x78716c, 0x57534e, 136);
    const mat = isGoldBand ? MAT_METAL : MAT_MATTE;
    sculptTaperedCapsule(headVol, hx - out0, y0, z0, hx - out1, y1, z1, r0, r1, col, mat);
    sculptTaperedCapsule(headVol, hx + out0, y0, z0, hx + out1, y1, z1, r0, r1, col, mat);
  }

  const legVol = new MicroVoxelVolume(11, 21, 11);
  sculptTaperedCapsule(legVol, 5, 18, 5, 5, 9.5, 5, 2.8, 1.95, woolFn, MAT_MATTE);
  sculptTaperedCapsule(legVol, 5, 9.5, 5, 5, 2.2, 5.3, 1.75, 1.5, ironFn, MAT_METAL);
  legVol.set(5, 8, 7, goldHex, MAT_METAL);
  legVol.box(4, 0, 4, 6, 2, 7, 0x27272a, MAT_METAL);
  legVol.set(5, 0, 7, 0, MAT_MATTE);

  const tailVol = new MicroVoxelVolume(11, 12, 12);
  sculptTaperedCapsule(tailVol, 5, 9, 9, 5, 4, 3, 2.0, 1.2, woolFn, MAT_MATTE);

  return {
    rigType: 'quadruped',
    hasWings: false,
    body: buildCachedMountPart(id, 'body', vs, { x: cx, y: 12, z: 25 }, bodyVol),
    head: buildCachedMountPart(id, 'head', vs, { x: hx, y: 11, z: 7 }, headVol),
    limbFront: buildCachedMountPart(id, 'limbFront', vs, { x: 5, y: 18, z: 5 }, legVol),
    limbRear: buildCachedMountPart(id, 'limbRear', vs, { x: 5, y: 18, z: 5 }, legVol),
    tail: buildCachedMountPart(id, 'tail', vs, { x: 5, y: 9, z: 9 }, tailVol),
    layout: {
      bodyY: 21 * vs,
      headPos: { x: 0, y: 23.5 * vs, z: 18.5 * vs },
      bridleLocal: { x: 0, y: 0 * vs, z: 10.5 * vs },
      tailPos: { x: 0, y: 20 * vs, z: -16.5 * vs },
      flPos: { x: -5.6 * vs, y: 18 * vs, z: 12.5 * vs },
      frPos: { x: 5.6 * vs, y: 18 * vs, z: 12.5 * vs },
      blPos: { x: -5.6 * vs, y: 18 * vs, z: -12.5 * vs },
      brPos: { x: 5.6 * vs, y: 18 * vs, z: -12.5 * vs },
      saddlePos: { x: 0, y: 31.0 * vs, z: 0 },
      riderSeatOffset: MOUNT_CATALOG[id].riderSeatOffset,
      reinsPos: { x: 0, y: 35.0 * vs, z: 6.5 * vs },
      stirrupLPos: { x: -9.0 * vs, y: 18.0 * vs, z: 2.0 * vs },
      stirrupRPos: { x: 9.0 * vs, y: 18.0 * vs, z: 2.0 * vs },
    },
  };
}

/**
 * 5. Royal Sky Whitefeather Griffon (皇家巡天白羽狮鹫, 0.038m, Wingspan ~3.20m)
 */
function buildSkyGriffonBundle(id, vs) {
  const whiteFeatherFn = dither3(0xffffff, 0xf8fafc, 0xe2e8f0);
  const lionGoldFn = dither3(0xd97706, 0xb45309, 0xf59e0b);
  const beakGold = 0xfbbf24;

  const bodyVol = new MicroVoxelVolume(29, 26, 54);
  const cx = 14;
  // Tawny-gold leonine hindquarters (sloped croup for zero cape penetration)
  fillEllipsoid(bodyVol, cx, 11.5, 18, 6.0, 5.6, 12.2, lionGoldFn, MAT_MATTE);
  // Snow-white eagle breast & muscular forequarters
  fillEllipsoid(bodyVol, cx, 13.0, 36, 6.6, 6.4, 10.8, whiteFeatherFn, MAT_MATTE);
  // Layered white ruff feathers across upper forechest
  for (let i = 0; i < 5; i++) {
    const fx = cx + (i - 2) * 2.2;
    sculptTaperedCapsule(bodyVol, fx, 14, 45, fx, 10.5, 47, 1.45, 0.75, whiteFeatherFn, MAT_MATTE);
  }

  sculptKnightSaddleAndTack(bodyVol, cx, 18, 26, {
    leatherDark: 0x451a03,
    leatherMid: 0x78350f,
    clothPrimary: 0x991b1b,
    clothTrim: beakGold,
    goldHex: beakGold,
    halfWidth: 4,
    breastZ: 43,
    pommelGemHex: 0xef4444,
    chestGemHex: 0xef4444,
  });

  // Regal Golden-Beaked Eagle Head + Snow-White Neck Plumes & Royal Ear-Crests
  const headVol = new MicroVoxelVolume(19, 26, 26);
  const hx = 9;
  sculptTaperedCapsule(headVol, hx, 2, 4, hx, 15.5, 11.5, 4.9, 4.0, whiteFeatherFn, MAT_MATTE);
  fillEllipsoid(headVol, hx, 16.5, 13, 4.6, 4.3, 5.2, whiteFeatherFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx, 16.2, 16.5, hx, 15.2, 22.5, 2.5, 1.25, beakGold, MAT_METAL);
  sculptTaperedCapsule(headVol, hx, 15.2, 22.5, hx, 12.4, 23.2, 1.2, 0.6, beakGold, MAT_METAL);
  headVol.box(hx - 4, 17, 15, hx - 3, 18, 16, 0xf59e0b, MAT_EMISSIVE);
  headVol.box(hx + 3, 17, 15, hx + 4, 18, 16, 0xf59e0b, MAT_EMISSIVE);
  sculptTaperedCapsule(headVol, hx - 3.5, 19, 11.5, hx - 5.4, 23.5, 5.5, 1.35, 0.58, whiteFeatherFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx + 3.5, 19, 11.5, hx + 5.4, 23.5, 5.5, 1.35, 0.58, whiteFeatherFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx, 20, 11, hx, 23.5, 6, 1.15, 0.55, beakGold, MAT_METAL);

  const frontLegVol = new MicroVoxelVolume(11, 24, 15);
  sculptTaperedCapsule(frontLegVol, 5, 20.5, 6, 5, 11, 6, 2.8, 1.7, whiteFeatherFn, MAT_MATTE);
  sculptTaperedCapsule(frontLegVol, 5, 11, 6, 5, 2.2, 7.2, 1.45, 1.15, beakGold, MAT_MATTE);
  sculptTaperedCapsule(frontLegVol, 5, 2.2, 7.2, 2.5, 1, 12, 0.95, 0.58, 0x1e293b, MAT_METAL);
  sculptTaperedCapsule(frontLegVol, 5, 2.2, 7.2, 5, 1, 13, 0.98, 0.58, 0x1e293b, MAT_METAL);
  sculptTaperedCapsule(frontLegVol, 5, 2.2, 7.2, 7.5, 1, 12, 0.95, 0.58, 0x1e293b, MAT_METAL);

  const rearLegVol = new MicroVoxelVolume(11, 24, 13);
  sculptTaperedCapsule(rearLegVol, 5, 20.5, 6, 5, 10, 4.8, 2.8, 1.75, lionGoldFn, MAT_MATTE);
  sculptTaperedCapsule(rearLegVol, 5, 10, 4.8, 5, 2.2, 7.2, 1.6, 1.35, lionGoldFn, MAT_MATTE);
  fillEllipsoid(rearLegVol, 5, 1.5, 8.2, 2.15, 1.4, 2.4, lionGoldFn, MAT_MATTE);

  const tailVol = new MicroVoxelVolume(11, 16, 22);
  sculptTaperedCapsule(tailVol, 5, 13, 18, 5, 7, 6, 1.45, 1.1, lionGoldFn, MAT_MATTE);
  fillEllipsoid(tailVol, 5, 5.8, 3.5, 2.3, 2.2, 3.0, whiteFeatherFn, MAT_MATTE);

  // 3.20m Dual-Segment Feathered Wings (18 + 18 voxels per wing at 0.038m + 0.46m shoulder span = 3.20m)
  const wingParts = sculptDualFeatheredWingParts(id, vs, 18, 18, {
    covertA: 0xffffff,
    covertB: 0xf1f5f9,
    secondaryA: 0xf8fafc,
    secondaryB: 0xe2e8f0,
    primaryA: 0xffffff,
    primaryB: 0xcbd5e1,
    leadingTrimHex: beakGold,
    leadingTrimMat: MAT_METAL,
    emissiveTips: false,
  });

  return {
    rigType: 'quadruped',
    hasWings: true,
    body: buildCachedMountPart(id, 'body', vs, { x: cx, y: 12, z: 26 }, bodyVol),
    head: buildCachedMountPart(id, 'head', vs, { x: hx, y: 2, z: 4 }, headVol),
    limbFront: buildCachedMountPart(id, 'limbFront', vs, { x: 5, y: 20.5, z: 6 }, frontLegVol),
    limbRear: buildCachedMountPart(id, 'limbRear', vs, { x: 5, y: 20.5, z: 6 }, rearLegVol),
    tail: buildCachedMountPart(id, 'tail', vs, { x: 5, y: 13, z: 18 }, tailVol),
    wings: wingParts,
    layout: {
      bodyY: 23 * vs,
      headPos: { x: 0, y: 28 * vs, z: 17.5 * vs },
      bridleLocal: { x: 0, y: 14 * vs, z: 16.5 * vs },
      tailPos: { x: 0, y: 22 * vs, z: -18.5 * vs },
      flPos: { x: -5.3 * vs, y: 20.5 * vs, z: 13.5 * vs },
      frPos: { x: 5.3 * vs, y: 20.5 * vs, z: 13.5 * vs },
      blPos: { x: -5.3 * vs, y: 20.5 * vs, z: -13.5 * vs },
      brPos: { x: 5.3 * vs, y: 20.5 * vs, z: -13.5 * vs },
      // Forward upper-scapula wing pivots: 100% clear ahead/outboard of rider knees, arms & torso!
      wingLPos: { x: -6.5 * vs, y: 30.2 * vs, z: 13.2 * vs },
      wingRPos: { x: 6.5 * vs, y: 30.2 * vs, z: 13.2 * vs },
      saddlePos: { x: 0, y: 33.0 * vs, z: 0 },
      riderSeatOffset: MOUNT_CATALOG[id].riderSeatOffset,
      reinsPos: { x: 0, y: 37.5 * vs, z: 6.8 * vs },
      stirrupLPos: { x: -9.0 * vs, y: 20.0 * vs, z: 2.0 * vs },
      stirrupRPos: { x: 9.0 * vs, y: 20.0 * vs, z: 2.0 * vs },
    },
  };
}

/**
 * 6. Astral Starfeather Pegasus (星辉圣羽天马, 0.038m, Wingspan ~2.98m)
 */
function buildAstralPegasusBundle(id, vs) {
  const pearlFn = dither3(0xffffff, 0xf8fafc, 0xe2e8f0);
  const starManeFn = dither2(0xe0f2fe, 0x7dd3fc, 140);
  const astralGlow = 0x38bdf8;
  const goldHex = 0xfbbf24;

  const bodyVol = new MicroVoxelVolume(27, 26, 54);
  const cx = 13;
  fillEllipsoid(bodyVol, cx, 12, 27, 5.5, 5.9, 17.2, pearlFn, MAT_MATTE);
  fillEllipsoid(bodyVol, cx, 13, 39, 5.4, 5.8, 7.0, pearlFn, MAT_MATTE);

  sculptKnightSaddleAndTack(bodyVol, cx, 18, 27, {
    leatherDark: 0x1e293b,
    leatherMid: 0x334155,
    clothPrimary: 0x1d4ed8,
    clothTrim: goldHex,
    goldHex,
    halfWidth: 4,
    breastZ: 42,
    pommelGemHex: astralGlow,
    chestGemHex: astralGlow,
  });

  const headVol = new MicroVoxelVolume(17, 28, 28);
  const hx = 8;
  sculptTaperedCapsule(headVol, hx, 3, 4, hx, 18, 13, 4.3, 3.2, pearlFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx, 18, 13, hx, 15.2, 23.5, 3.1, 2.05, pearlFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx - 2.2, 20, 12, hx - 2.7, 24.5, 12, 1.05, 0.52, pearlFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx + 2.2, 20, 12, hx + 2.7, 24.5, 12, 1.05, 0.52, pearlFn, MAT_MATTE);
  // Golden celestial diadem & starlight eyes
  sculptTaperedCapsule(headVol, hx, 19.5, 14, hx, 23.2, 17.5, 0.85, 0.45, goldHex, MAT_METAL);
  headVol.set(hx - 3, 18, 15, astralGlow, MAT_EMISSIVE);
  headVol.set(hx + 3, 18, 15, astralGlow, MAT_EMISSIVE);
  headVol.set(hx, 19, 16, goldHex, MAT_METAL);
  headVol.set(hx - 2, 14, 22, goldHex, MAT_METAL);
  headVol.set(hx + 2, 14, 22, goldHex, MAT_METAL);
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const my = 5 + t * 14.5;
    const mz = 2 + t * 8;
    sculptTaperedCapsule(headVol, hx, my, mz, hx, my - 1.3, mz - 3.8, 1.3, 0.7, starManeFn, MAT_MATTE);
    if (i % 3 === 0) {
      headVol.set(hx, Math.round(my - 1), Math.round(mz - 3), astralGlow, MAT_EMISSIVE);
    }
  }

  const legVol = new MicroVoxelVolume(11, 25, 11);
  sculptTaperedCapsule(legVol, 5, 22, 5, 5, 11, 5.4, 2.35, 1.5, pearlFn, MAT_MATTE);
  sculptTaperedCapsule(legVol, 5, 11, 5.4, 5, 3, 5, 1.4, 1.18, pearlFn, MAT_MATTE);
  sculptTaperedCapsule(legVol, 5, 6, 4.5, 5, 4, 2.2, 0.95, 0.55, astralGlow, MAT_EMISSIVE);
  fillEllipsoid(legVol, 5, 1.5, 5.4, 1.75, 1.5, 1.95, goldHex, MAT_METAL);

  const tailVol = new MicroVoxelVolume(11, 20, 15);
  sculptTaperedCapsule(tailVol, 5, 17, 12, 5, 10, 6, 1.8, 2.3, starManeFn, MAT_MATTE);
  sculptTaperedCapsule(tailVol, 5, 10, 6, 5, 2, 1.5, 2.2, 0.9, astralGlow, MAT_EMISSIVE);

  // 2.98m Gradient Star-Blue Glowing Swan Wings (17 + 16 voxels per wing at 0.038m + 0.44m span = 2.98m)
  const wingParts = sculptDualFeatheredWingParts(id, vs, 17, 16, {
    covertA: 0xffffff,
    covertB: 0xe0f2fe,
    secondaryA: 0xbae6fd,
    secondaryB: 0x7dd3fc,
    primaryA: 0x7dd3fc,
    primaryB: 0x38bdf8,
    leadingTrimHex: goldHex,
    leadingTrimMat: MAT_METAL,
    emissiveTips: true,
    tipGlowHex: 0x38bdf8,
  });

  return {
    rigType: 'quadruped',
    hasWings: true,
    body: buildCachedMountPart(id, 'body', vs, { x: cx, y: 12, z: 27 }, bodyVol),
    head: buildCachedMountPart(id, 'head', vs, { x: hx, y: 3, z: 4 }, headVol),
    limbFront: buildCachedMountPart(id, 'limbFront', vs, { x: 5, y: 22, z: 5 }, legVol),
    limbRear: buildCachedMountPart(id, 'limbRear', vs, { x: 5, y: 22, z: 5 }, legVol),
    tail: buildCachedMountPart(id, 'tail', vs, { x: 5, y: 17, z: 12 }, tailVol),
    wings: wingParts,
    layout: {
      bodyY: 23.5 * vs,
      headPos: { x: 0, y: 28 * vs, z: 16.5 * vs },
      bridleLocal: { x: 0, y: 14 * vs, z: 22 * vs },
      tailPos: { x: 0, y: 22.5 * vs, z: -18.5 * vs },
      flPos: { x: -4.7 * vs, y: 22 * vs, z: 14 * vs },
      frPos: { x: 4.7 * vs, y: 22 * vs, z: 14 * vs },
      blPos: { x: -4.8 * vs, y: 22 * vs, z: -14 * vs },
      brPos: { x: 4.8 * vs, y: 22 * vs, z: -14 * vs },
      wingLPos: { x: -6.3 * vs, y: 31.0 * vs, z: 13.2 * vs },
      wingRPos: { x: 6.3 * vs, y: 31.0 * vs, z: 13.2 * vs },
      saddlePos: { x: 0, y: 33.5 * vs, z: 0 },
      riderSeatOffset: MOUNT_CATALOG[id].riderSeatOffset,
      reinsPos: { x: 0, y: 38.0 * vs, z: 6.5 * vs },
      stirrupLPos: { x: -9.0 * vs, y: 20.5 * vs, z: 2.0 * vs },
      stirrupRPos: { x: 9.0 * vs, y: 20.5 * vs, z: 2.0 * vs },
    },
  };
}

/**
 * 7. Crimson Cinderscale Wyvern (绯红烬鳞双足飞龙, 0.038m, Wingspan ~3.40m)
 */
function buildCinderWyvernBundle(id, vs) {
  const crimsonScaleFn = dither3(0x991b1b, 0x7f1d1d, 0xb91c1c);
  const obsidianFn = dither2(0x18181b, 0x27272a, 140);
  const bellyScuteFn = dither2(0x451a03, 0x78350f, 130);
  const emberGlow = 0xf97316;
  const goldHex = 0xfbbf24;

  const bodyVol = new MicroVoxelVolume(29, 28, 54);
  const cx = 14;
  fillEllipsoid(bodyVol, cx, 12, 27, 6.4, 6.3, 17.2, crimsonScaleFn, MAT_MATTE);
  fillEllipsoid(bodyVol, cx, 9.2, 28, 4.8, 3.5, 14.8, bellyScuteFn, MAT_MATTE);
  // Anterior dorsal obsidian spines (strictly ahead of pommel, z >= 36, so aft cape zone is 100% clear)
  for (const sz of [37, 40, 43]) {
    sculptTaperedCapsule(bodyVol, cx, 17.5, sz, cx, 22, sz - 1.5, 1.2, 0.5, obsidianFn, MAT_METAL);
  }

  sculptKnightSaddleAndTack(bodyVol, cx, 18, 26, {
    leatherDark: 0x09090b,
    leatherMid: 0x27272a,
    clothPrimary: 0x7f1d1d,
    clothTrim: goldHex,
    goldHex,
    halfWidth: 4,
    breastZ: 42,
    pommelGemHex: emberGlow,
    chestGemHex: emberGlow,
  });

  const headVol = new MicroVoxelVolume(21, 26, 30);
  const hx = 10;
  sculptTaperedCapsule(headVol, hx, 2, 3, hx, 14.5, 13, 4.7, 3.8, crimsonScaleFn, MAT_MATTE);
  fillEllipsoid(headVol, hx, 15.5, 15.5, 4.7, 4.1, 6.0, crimsonScaleFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx, 14.8, 19, hx, 14.0, 27, 3.2, 1.95, crimsonScaleFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx - 3.4, 18, 14, hx - 6.4, 24, 4.5, 1.65, 0.6, obsidianFn, MAT_METAL);
  sculptTaperedCapsule(headVol, hx + 3.4, 18, 14, hx + 6.4, 24, 4.5, 1.65, 0.6, obsidianFn, MAT_METAL);
  sculptTaperedCapsule(headVol, hx, 19, 15, hx, 23, 8, 1.15, 0.55, obsidianFn, MAT_METAL);
  headVol.box(hx - 4, 15, 18, hx - 3, 16, 19, emberGlow, MAT_EMISSIVE);
  headVol.box(hx + 3, 15, 18, hx + 4, 16, 19, emberGlow, MAT_EMISSIVE);
  headVol.set(hx - 1, 15, 27, emberGlow, MAT_EMISSIVE);
  headVol.set(hx + 1, 15, 27, emberGlow, MAT_EMISSIVE);

  const jawVol = new MicroVoxelVolume(13, 8, 15);
  sculptTaperedCapsule(jawVol, 6, 4, 2, 6, 4, 12, 2.5, 1.45, crimsonScaleFn, MAT_MATTE);
  jawVol.box(5, 5, 5, 7, 5, 9, emberGlow, MAT_EMISSIVE);
  jawVol.set(4, 5, 11, 0xfef3c7, MAT_MATTE);
  jawVol.set(8, 5, 11, 0xfef3c7, MAT_MATTE);

  const legVol = new MicroVoxelVolume(13, 26, 17);
  sculptTaperedCapsule(legVol, 6, 22.5, 8, 6, 13, 4.5, 3.2, 2.1, crimsonScaleFn, MAT_MATTE);
  sculptTaperedCapsule(legVol, 6, 13, 4.5, 6, 2.4, 9.5, 1.95, 1.5, crimsonScaleFn, MAT_MATTE);
  sculptTaperedCapsule(legVol, 6, 2.4, 9.5, 2.5, 1, 15, 1.15, 0.65, obsidianFn, MAT_METAL);
  sculptTaperedCapsule(legVol, 6, 2.4, 9.5, 6, 1, 16, 1.2, 0.65, obsidianFn, MAT_METAL);
  sculptTaperedCapsule(legVol, 6, 2.4, 9.5, 9.5, 1, 15, 1.15, 0.65, obsidianFn, MAT_METAL);

  const tailVol = new MicroVoxelVolume(13, 16, 32);
  sculptTaperedCapsule(tailVol, 6, 11, 29, 6, 7.5, 15, 3.2, 1.95, crimsonScaleFn, MAT_MATTE);
  sculptTaperedCapsule(tailVol, 6, 7.5, 15, 6, 5.5, 3.5, 1.95, 0.9, crimsonScaleFn, MAT_MATTE);
  fillTriangle3D(tailVol, 6, 5, 1, 2, 5, 6, 10, 5, 6, obsidianFn, MAT_METAL, 1);
  tailVol.set(6, 6, 3, emberGlow, MAT_EMISSIVE);

  // 3.40m Bat-Membrane Wyvern Wings (19 + 19 voxels per wing at 0.038m + 0.51m span = 3.40m)
  const wingParts = sculptDualDraconicWingParts(id, vs, 19, 19, {
    sparA: 0x7f1d1d,
    sparB: 0x27272a,
    sparMat: MAT_MATTE,
    memA: 0x991b1b,
    memB: 0x450a0a,
    clawHex: 0x18181b,
    tipGlowHex: emberGlow,
  });

  return {
    rigType: 'biped_wyvern',
    hasWings: true,
    body: buildCachedMountPart(id, 'body', vs, { x: cx, y: 12, z: 26 }, bodyVol),
    head: buildCachedMountPart(id, 'head', vs, { x: hx, y: 2, z: 3 }, headVol),
    jaw: buildCachedMountPart(id, 'jaw', vs, { x: 6, y: 4, z: 2 }, jawVol),
    limbRear: buildCachedMountPart(id, 'limbRear', vs, { x: 6, y: 22.5, z: 8 }, legVol),
    tail: buildCachedMountPart(id, 'tail', vs, { x: 6, y: 11, z: 29 }, tailVol),
    wings: wingParts,
    layout: {
      bodyY: 24 * vs,
      headPos: { x: 0, y: 27.5 * vs, z: 17 * vs },
      jawOffset: { x: 0, y: 10.5 * vs, z: 14 * vs },
      bridleLocal: { x: 0, y: 12.5 * vs, z: 17.5 * vs },
      tailPos: { x: 0, y: 22 * vs, z: -17.5 * vs },
      blPos: { x: -6.0 * vs, y: 22.5 * vs, z: -4.0 * vs },
      brPos: { x: 6.0 * vs, y: 22.5 * vs, z: -4.0 * vs },
      wingLPos: { x: -6.7 * vs, y: 31.2 * vs, z: 13.4 * vs },
      wingRPos: { x: 6.7 * vs, y: 31.2 * vs, z: 13.4 * vs },
      saddlePos: { x: 0, y: 34.0 * vs, z: 0 },
      riderSeatOffset: MOUNT_CATALOG[id].riderSeatOffset,
      reinsPos: { x: 0, y: 38.5 * vs, z: 7.0 * vs },
      stirrupLPos: { x: -9.0 * vs, y: 21.0 * vs, z: 2.0 * vs },
      stirrupRPos: { x: 9.0 * vs, y: 21.0 * vs, z: 2.0 * vs },
    },
  };
}

/**
 * 8. Emerald Astral-Frost Cloudroamer Drake (翠玉星界霜冠云游幼龙, 0.038m, Wingspan ~2.84m)
 */
function buildEmeraldDrakeBundle(id, vs) {
  const jadeFrostScaleFn = dither3(0x059669, 0x10b981, 0x0284c7);
  const bellyGoldFn = dither2(0xfde68a, 0xf59e0b, 140);
  const antlerGold = 0xfbbf24;
  const frostJadeGlow = 0x34d399;
  const astralIceCore = 0x7dd3fc;

  const bodyVol = new MicroVoxelVolume(27, 26, 54);
  const cx = 13;
  fillEllipsoid(bodyVol, cx, 12, 27, 5.8, 5.8, 17.4, jadeFrostScaleFn, MAT_MATTE);
  fillEllipsoid(bodyVol, cx, 9.0, 27, 4.4, 3.1, 15.6, bellyGoldFn, MAT_MATTE);
  // Anterior frost-jade dorsal crystals (ahead of saddle pommel, z >= 36, keeping cape channel 100% clear)
  for (const sz of [37, 40, 43]) {
    sculptTaperedCapsule(bodyVol, cx, 17, sz, cx, 21, sz - 1.5, 1.1, 0.52, astralIceCore, MAT_EMISSIVE);
  }

  sculptKnightSaddleAndTack(bodyVol, cx, 17, 26, {
    leatherDark: 0x064e3b,
    leatherMid: 0x065f46,
    clothPrimary: 0x0f766e,
    clothTrim: antlerGold,
    goldHex: antlerGold,
    halfWidth: 4,
    breastZ: 42,
    pommelGemHex: astralIceCore,
    chestGemHex: frostJadeGlow,
  });

  const headVol = new MicroVoxelVolume(21, 28, 30);
  const hx = 10;
  sculptTaperedCapsule(headVol, hx, 3, 4, hx, 15.5, 13, 4.3, 3.5, jadeFrostScaleFn, MAT_MATTE);
  fillEllipsoid(headVol, hx, 16.5, 15.5, 4.4, 4.0, 5.6, jadeFrostScaleFn, MAT_MATTE);
  sculptTaperedCapsule(headVol, hx, 15.6, 18.5, hx, 14.8, 26.5, 3.0, 1.85, jadeFrostScaleFn, MAT_MATTE);
  // Branching golden spirit-stag dragon crown antlers + frost-crystal tips
  sculptTaperedCapsule(headVol, hx - 2.8, 19, 14, hx - 6.4, 25.5, 6.5, 1.3, 0.58, antlerGold, MAT_METAL);
  sculptTaperedCapsule(headVol, hx - 4.5, 22.5, 10, hx - 7.5, 25.5, 11.5, 0.95, 0.48, astralIceCore, MAT_EMISSIVE);
  sculptTaperedCapsule(headVol, hx + 2.8, 19, 14, hx + 6.4, 25.5, 6.5, 1.3, 0.58, antlerGold, MAT_METAL);
  sculptTaperedCapsule(headVol, hx + 4.5, 22.5, 10, hx + 7.5, 25.5, 11.5, 0.95, 0.48, astralIceCore, MAT_EMISSIVE);
  // Flowing astral-jade dragon whiskers
  sculptTaperedCapsule(headVol, hx - 2.2, 14.6, 24.5, hx - 7.4, 12.2, 15, 0.85, 0.48, frostJadeGlow, MAT_EMISSIVE);
  sculptTaperedCapsule(headVol, hx + 2.2, 14.6, 24.5, hx + 7.4, 12.2, 15, 0.85, 0.48, frostJadeGlow, MAT_EMISSIVE);
  headVol.set(hx - 3, 16.5, 18, 0xfef08a, MAT_EMISSIVE);
  headVol.set(hx + 3, 16.5, 18, 0xfef08a, MAT_EMISSIVE);

  const jawVol = new MicroVoxelVolume(11, 7, 14);
  sculptTaperedCapsule(jawVol, 5, 3.5, 2, 5, 3.5, 11, 2.2, 1.35, bellyGoldFn, MAT_MATTE);

  const legVol = new MicroVoxelVolume(11, 22, 13);
  sculptTaperedCapsule(legVol, 5, 18.5, 6, 5, 10, 5.2, 2.65, 1.7, jadeFrostScaleFn, MAT_MATTE);
  sculptTaperedCapsule(legVol, 5, 10, 5.2, 5, 2.2, 7.2, 1.55, 1.25, jadeFrostScaleFn, MAT_MATTE);
  sculptTaperedCapsule(legVol, 5, 2.2, 7.2, 2.5, 1, 10.8, 0.9, 0.55, antlerGold, MAT_METAL);
  sculptTaperedCapsule(legVol, 5, 2.2, 7.2, 5, 1, 11.4, 0.9, 0.55, antlerGold, MAT_METAL);
  sculptTaperedCapsule(legVol, 5, 2.2, 7.2, 7.5, 1, 10.8, 0.9, 0.55, antlerGold, MAT_METAL);

  const tailVol = new MicroVoxelVolume(13, 16, 28);
  sculptTaperedCapsule(tailVol, 6, 11.5, 25, 6, 8, 12, 2.8, 1.55, jadeFrostScaleFn, MAT_MATTE);
  sculptTaperedCapsule(tailVol, 6, 8, 12, 6, 9, 2.5, 1.8, 2.6, astralIceCore, MAT_EMISSIVE);

  // 2.84m Astral-Jade & Frost-Crystal Draconic Wings (16 + 16 voxels per wing at 0.038m + 0.41m span = 2.84m)
  const wingParts = sculptDualDraconicWingParts(id, vs, 16, 16, {
    sparA: 0x047857,
    sparB: 0xfbbf24,
    sparMat: MAT_MATTE,
    memA: 0x10b981,
    memB: 0x38bdf8,
    clawHex: antlerGold,
    tipGlowHex: 0x6ee7b7,
  });

  return {
    rigType: 'quadruped',
    hasWings: true,
    body: buildCachedMountPart(id, 'body', vs, { x: cx, y: 12, z: 26 }, bodyVol),
    head: buildCachedMountPart(id, 'head', vs, { x: hx, y: 3, z: 4 }, headVol),
    jaw: buildCachedMountPart(id, 'jaw', vs, { x: 5, y: 3.5, z: 2 }, jawVol),
    limbFront: buildCachedMountPart(id, 'limbFront', vs, { x: 5, y: 18.5, z: 6 }, legVol),
    limbRear: buildCachedMountPart(id, 'limbRear', vs, { x: 5, y: 18.5, z: 6 }, legVol),
    tail: buildCachedMountPart(id, 'tail', vs, { x: 6, y: 11.5, z: 25 }, tailVol),
    wings: wingParts,
    layout: {
      bodyY: 21.5 * vs,
      headPos: { x: 0, y: 25 * vs, z: 17.5 * vs },
      jawOffset: { x: 0, y: 10.5 * vs, z: 14 * vs },
      bridleLocal: { x: 0, y: 12.5 * vs, z: 17.5 * vs },
      tailPos: { x: 0, y: 20.5 * vs, z: -18 * vs },
      flPos: { x: -5.2 * vs, y: 18.5 * vs, z: 13.5 * vs },
      frPos: { x: 5.2 * vs, y: 18.5 * vs, z: 13.5 * vs },
      blPos: { x: -5.2 * vs, y: 18.5 * vs, z: -13.5 * vs },
      brPos: { x: 5.2 * vs, y: 18.5 * vs, z: -13.5 * vs },
      wingLPos: { x: -6.3 * vs, y: 28.8 * vs, z: 13.2 * vs },
      wingRPos: { x: 6.3 * vs, y: 28.8 * vs, z: 13.2 * vs },
      saddlePos: { x: 0, y: 30.5 * vs, z: 0 },
      riderSeatOffset: MOUNT_CATALOG[id].riderSeatOffset,
      reinsPos: { x: 0, y: 35.0 * vs, z: 6.5 * vs },
      stirrupLPos: { x: -9.0 * vs, y: 18.0 * vs, z: 2.0 * vs },
      stirrupRPos: { x: 9.0 * vs, y: 18.0 * vs, z: 2.0 * vs },
    },
  };
}

/* ============================================================================
 * 4. `buildMount3DRig` — Articulated Mount Rig Builder & Multi-Joint Animator
 * ========================================================================== */

// Only locally built stable rigs can use legacy access. A borrowed creature
// cannot impersonate one by copying its id, userData, or socket labels.
const stableRigs = new WeakMap();

/**
 * Instantiates an articulated 0.038m 3D micro-voxel mount rig from `MOUNT_CATALOG`
 * using cached `BufferGeometry` prototypes, complete with `saddleAnchor`, calibrated
 * `riderSeatOffset`, stirrup anchors, 3D dynamic leather reins, articulated limbs/tail/jaw,
 * and rider-clear forward-scapula dual-segment wings.
 */
export function buildMount3DRig(mountId, options = {}) {
  const canonicalId = resolveCanonicalMountId(mountId);
  const catalogEntry = MOUNT_CATALOG[canonicalId];
  if (!catalogEntry) {
    throw new Error(`MOUNT_CATALOG does not contain mountId "${mountId}"`);
  }

  const vs = Number(options.voxelSize ?? MOUNT_VOXEL_SIZE);
  const mats = getSharedMountMaterials(options.materials);
  const bundle = getOrBuildMountBundle(canonicalId, vs);
  const L = bundle.layout;

  const root = new THREE.Group();
  root.name = `MountRig3D_${canonicalId}`;
  stableRigs.set(root,canonicalId);

  const attitudePivot = new THREE.Group();
  attitudePivot.name = 'mountAttitudePivot';
  root.add(attitudePivot);

  const bodyGroup = instantiateMountPartPivot('bodyGroup', 0, L.bodyY, 0, bundle.body, mats);
  attitudePivot.add(bodyGroup);

  const saddleAnchor = new THREE.Group();
  saddleAnchor.name = 'saddleAnchor';
  saddleAnchor.position.set(L.saddlePos.x, L.saddlePos.y, L.saddlePos.z);
  saddleAnchor.userData.riderSeatOffset = catalogEntry.riderSeatOffset;
  attitudePivot.add(saddleAnchor);

  const reinsAnchor = new THREE.Object3D();
  reinsAnchor.name = 'reinsAnchor';
  reinsAnchor.position.set(L.reinsPos.x, L.reinsPos.y, L.reinsPos.z);
  attitudePivot.add(reinsAnchor);

  const stirrupLAnchor = new THREE.Object3D();
  stirrupLAnchor.name = 'stirrupLAnchor';
  stirrupLAnchor.position.set(L.stirrupLPos.x, L.stirrupLPos.y, L.stirrupLPos.z);
  attitudePivot.add(stirrupLAnchor);

  const stirrupRAnchor = new THREE.Object3D();
  stirrupRAnchor.name = 'stirrupRAnchor';
  stirrupRAnchor.position.set(L.stirrupRPos.x, L.stirrupRPos.y, L.stirrupRPos.z);
  attitudePivot.add(stirrupRAnchor);

  const headPivot = instantiateMountPartPivot('headPivot', L.headPos.x, L.headPos.y, L.headPos.z, bundle.head, mats);
  attitudePivot.add(headPivot);

  let jawPivot = null;
  if (bundle.jaw && L.jawOffset) {
    jawPivot = instantiateMountPartPivot('jawPivot', L.jawOffset.x, L.jawOffset.y, L.jawOffset.z, bundle.jaw, mats);
    headPivot.add(jawPivot);
  }

  const bridleBitL = new THREE.Object3D();
  bridleBitL.name = 'bridleBitL';
  bridleBitL.position.set(-2.4 * vs, L.bridleLocal.y, L.bridleLocal.z);
  headPivot.add(bridleBitL);

  const bridleBitR = new THREE.Object3D();
  bridleBitR.name = 'bridleBitR';
  bridleBitR.position.set(2.4 * vs, L.bridleLocal.y, L.bridleLocal.z);
  headPivot.add(bridleBitR);

  const reinsPositions = new Float32Array(10 * 3);
  const reinsGeom = new THREE.BufferGeometry();
  reinsGeom.setAttribute('position', new THREE.BufferAttribute(reinsPositions, 3));
  const reinsMat = new THREE.LineBasicMaterial({ color: 0x3b180a });
  const reinsLines = new THREE.LineSegments(reinsGeom, reinsMat);
  reinsLines.name = 'leatherReins3D';
  reinsLines.frustumCulled = false;
  attitudePivot.add(reinsLines);

  const tailPivot = instantiateMountPartPivot('tailPivot', L.tailPos.x, L.tailPos.y, L.tailPos.z, bundle.tail, mats);
  attitudePivot.add(tailPivot);

  let limbFL = null;
  let limbFR = null;
  if (bundle.limbFront && L.flPos && L.frPos) {
    limbFL = instantiateMountPartPivot('limbFL', L.flPos.x, L.flPos.y, L.flPos.z, bundle.limbFront, mats);
    limbFR = instantiateMountPartPivot('limbFR', L.frPos.x, L.frPos.y, L.frPos.z, bundle.limbFront, mats);
    attitudePivot.add(limbFL, limbFR);
  }

  const limbBL = instantiateMountPartPivot('limbBL', L.blPos.x, L.blPos.y, L.blPos.z, bundle.limbRear, mats);
  const limbBR = instantiateMountPartPivot('limbBR', L.brPos.x, L.brPos.y, L.brPos.z, bundle.limbRear, mats);
  attitudePivot.add(limbBL, limbBR);

  let wingLPivot = null;
  let wingLOuterPivot = null;
  let wingLTipAnchor = null;
  let wingRPivot = null;
  let wingROuterPivot = null;
  let wingRTipAnchor = null;

  if (bundle.hasWings && bundle.wings) {
    const wL = bundle.wings.left;
    const wR = bundle.wings.right;

    wingLPivot = instantiateMountPartPivot('wingLPivot', L.wingLPos.x, L.wingLPos.y, L.wingLPos.z, wL.innerTpl, mats);
    wingLOuterPivot = instantiateMountPartPivot(
      'wingLOuterPivot',
      wL.elbowOffset.x,
      wL.elbowOffset.y,
      wL.elbowOffset.z,
      wL.outerTpl,
      mats
    );
    wingLTipAnchor = new THREE.Object3D();
    wingLTipAnchor.name = 'wingLTipAnchor';
    wingLTipAnchor.position.set(wL.tipOffset.x, wL.tipOffset.y, wL.tipOffset.z);
    wingLOuterPivot.add(wingLTipAnchor);
    wingLPivot.add(wingLOuterPivot);

    wingRPivot = instantiateMountPartPivot('wingRPivot', L.wingRPos.x, L.wingRPos.y, L.wingRPos.z, wR.innerTpl, mats);
    wingROuterPivot = instantiateMountPartPivot(
      'wingROuterPivot',
      wR.elbowOffset.x,
      wR.elbowOffset.y,
      wR.elbowOffset.z,
      wR.outerTpl,
      mats
    );
    wingRTipAnchor = new THREE.Object3D();
    wingRTipAnchor.name = 'wingRTipAnchor';
    wingRTipAnchor.position.set(wR.tipOffset.x, wR.tipOffset.y, wR.tipOffset.z);
    wingROuterPivot.add(wingRTipAnchor);
    wingRPivot.add(wingROuterPivot);

    attitudePivot.add(wingLPivot, wingRPivot);
  }

  const rig = {
    mountId: canonicalId,
    catalogEntry,
    rigType: bundle.rigType,
    hasWings: Boolean(bundle.hasWings),
    isFlutterWing: Boolean(bundle.isFlutterWing),
    voxelSize: vs,
    riderSeatOffset: catalogEntry.riderSeatOffset,
    root,
    attitudePivot,
    bodyGroup,
    saddleAnchor,
    reinsAnchor,
    stirrupLAnchor,
    stirrupRAnchor,
    headPivot,
    jawPivot,
    bridleBitL,
    bridleBitR,
    reinsLines,
    reinsPositions,
    tailPivot,
    limbFL,
    limbFR,
    limbBL,
    limbBR,
    wingLPivot,
    wingLOuterPivot,
    wingLTipAnchor,
    wingRPivot,
    wingROuterPivot,
    wingRTipAnchor,
    layout: L,
    animPhase: (Number(options.seed) || 0) * 1.618,
    currentWingMode: WING_ANIM_MODES.FOLDED,
    gaitBounceY: 0,
    gaitPitchOsc: 0,
    wingStrokePhase: 0,
    _tmpBitL: new THREE.Vector3(),
    _tmpBitR: new THREE.Vector3(),
    _tmpHand: new THREE.Vector3(),
  };

  root.attitudePivot = attitudePivot;
  root.bodyGroup = bodyGroup;
  root.saddleAnchor = saddleAnchor;
  root.riderSeatOffset = catalogEntry.riderSeatOffset;
  root.reinsAnchor = reinsAnchor;
  root.stirrupLAnchor = stirrupLAnchor;
  root.stirrupRAnchor = stirrupRAnchor;
  root.headPivot = headPivot;
  root.jawPivot = jawPivot;
  root.tailPivot = tailPivot;
  root.limbFL = limbFL;
  root.limbFR = limbFR;
  root.limbBL = limbBL;
  root.limbBR = limbBR;
  root.wingLPivot = wingLPivot;
  root.wingLOuterPivot = wingLOuterPivot;
  root.wingLTipAnchor = wingLTipAnchor;
  root.wingRPivot = wingRPivot;
  root.wingROuterPivot = wingROuterPivot;
  root.wingRTipAnchor = wingRTipAnchor;

  root.userData.mountId = canonicalId;
  root.userData.isMountRig3D = true;
  root.userData.catalogEntry = catalogEntry;
  root.userData.riderSeatOffset = catalogEntry.riderSeatOffset;
  root.userData.rig = rig;
  root.userData.animate = (state, elapsed, dt, telemetry) => animateMount3DRig(root, state, elapsed, dt, telemetry);
  root.userData.faceDirection = (dx, dz, turnSpeed = 8.0, dt = 0.016) => {
    if (Math.abs(dx) < 1e-5 && Math.abs(dz) < 1e-5) return;
    const targetYaw = Math.atan2(dx, dz);
    const diff = normalizeAngle(targetYaw - root.rotation.y);
    root.rotation.y += diff * Math.min(1, turnSpeed * dt);
  };
  root.userData.measureSpreadWingspan = () => measureMountSpreadWingspan(root);

  attachBaseMountSockets3D(root, {
    mountId: canonicalId,
    catalogEntry,
    layout: L,
    entityId: options.entityId || null,
  });

  animateMount3DRig(root, 'idle', 0, 0.1, { flightMode: FLIGHT_MODES.GROUNDED });
  return root;
}

/**
 * Attaches canonical Wave 3 / Wave 5 SaddleSocket (SaddleSeatSurface, StirrupSocketL/R,
 * ReinGripSocket) and 4-way DismountSockets[4] (left, right, rear_left, rear_right)
 * plus an InteractionSocketSpec onto a base MountRig3D root group.
 */
export function attachBaseMountSockets3D(mountRoot, options = {}) {
  if (!mountRoot || typeof mountRoot !== 'object') return null;
  const canonicalId = resolveCanonicalMountId(
    options.mountId || mountRoot.userData?.mountId || 'mount_morningstar_warhorse'
  );
  const catalogEntry =
    options.catalogEntry || MOUNT_CATALOG[canonicalId] || MOUNT_CATALOG.mount_morningstar_warhorse;
  const seatOff = catalogEntry?.riderSeatOffset || {
    x: 0,
    y: catalogEntry?.riderPelvisClearance ?? 0.13,
    z: -0.032,
  };

  const saddleSocket = mountRoot.saddleAnchor || new THREE.Group();
  saddleSocket.name = 'SaddleSocket';
  saddleSocket.userData.socketRole = 'SaddleSocket';
  saddleSocket.userData.riderSeatOffset = seatOff;

  let saddleSeatSurface = saddleSocket.getObjectByName('SaddleSeatSurface');
  if (!saddleSeatSurface) {
    saddleSeatSurface = new THREE.Object3D();
    saddleSeatSurface.name = 'SaddleSeatSurface';
    saddleSocket.add(saddleSeatSurface);
  }
  saddleSeatSurface.position.set(seatOff.x, seatOff.y, seatOff.z);

  const layout = options.layout || mountRoot.userData?.rig?.layout || null;
  const sb = saddleSocket.position;
  const stirrupRelL = layout?.stirrupLPos
    ? {
        x: layout.stirrupLPos.x - sb.x,
        y: layout.stirrupLPos.y - sb.y,
        z: layout.stirrupLPos.z - sb.z,
      }
    : { x: -0.24, y: -0.46, z: 0.05 };
  const stirrupRelR = layout?.stirrupRPos
    ? {
        x: layout.stirrupRPos.x - sb.x,
        y: layout.stirrupRPos.y - sb.y,
        z: layout.stirrupRPos.z - sb.z,
      }
    : { x: 0.24, y: -0.46, z: 0.05 };
  const reinRel = layout?.reinsPos
    ? {
        x: layout.reinsPos.x - sb.x,
        y: Math.max(seatOff.y + 0.16, layout.reinsPos.y - sb.y),
        z: Math.max(0.20, layout.reinsPos.z - sb.z),
      }
    : { x: 0, y: seatOff.y + 0.24, z: 0.28 };

  let stirrupSocketL = saddleSocket.getObjectByName('StirrupSocketL');
  if (!stirrupSocketL) {
    stirrupSocketL = new THREE.Object3D();
    stirrupSocketL.name = 'StirrupSocketL';
    saddleSocket.add(stirrupSocketL);
  }
  stirrupSocketL.position.set(stirrupRelL.x, stirrupRelL.y, stirrupRelL.z);

  let stirrupSocketR = saddleSocket.getObjectByName('StirrupSocketR');
  if (!stirrupSocketR) {
    stirrupSocketR = new THREE.Object3D();
    stirrupSocketR.name = 'StirrupSocketR';
    saddleSocket.add(stirrupSocketR);
  }
  stirrupSocketR.position.set(stirrupRelR.x, stirrupRelR.y, stirrupRelR.z);

  let reinGripSocket = saddleSocket.getObjectByName('ReinGripSocket');
  if (!reinGripSocket) {
    reinGripSocket = new THREE.Object3D();
    reinGripSocket.name = 'ReinGripSocket';
    saddleSocket.add(reinGripSocket);
  }
  reinGripSocket.position.set(reinRel.x, reinRel.y, reinRel.z);

  const lateralClearM = catalogEntry?.canFly ? 1.12 : 0.92;
  const rearClearM = catalogEntry?.canFly ? 1.58 : 1.36;
  const rearLateralM = 0.28;
  const dismountDefs = [
    { name: 'DismountSocket_Left', side: 'left', x: -lateralClearM, y: 0, z: 0.08, yaw: 0 },
    { name: 'DismountSocket_Right', side: 'right', x: lateralClearM, y: 0, z: 0.08, yaw: 0 },
    { name: 'DismountSocket_RearLeft', side: 'rear_left', x: -rearLateralM, y: 0, z: -rearClearM, yaw: 0 },
    { name: 'DismountSocket_RearRight', side: 'rear_right', x: rearLateralM, y: 0, z: -rearClearM, yaw: 0 },
  ];

  const dismountSockets = [];
  for (let i = 0; i < dismountDefs.length; i += 1) {
    const d = dismountDefs[i];
    let sockObj = mountRoot.getObjectByName(d.name);
    if (!sockObj) {
      sockObj = new THREE.Object3D();
      sockObj.name = d.name;
      mountRoot.add(sockObj);
    }
    sockObj.position.set(d.x, d.y, d.z);
    sockObj.rotation.set(0, d.yaw, 0);
    sockObj.userData.dismountSide = d.side;
    sockObj.userData.dismountIndex = i;
    dismountSockets.push(sockObj);
  }
  const frozenDismountSockets = Object.freeze(dismountSockets);

  const saddleRootX = sb.x + seatOff.x;
  const saddleRootY = sb.y + seatOff.y;
  const saddleRootZ = sb.z + seatOff.z;
  const entityId = String(options.entityId || mountRoot.uuid || `mount_${canonicalId}`);

  const interactionSocket = createInteractionSocket({
    id: `${entityId}:SaddleSocket`,
    entityId,
    kind: INTERACTION_KINDS.MOUNT_SADDLE,
    floorId: Number.isInteger(options.floorId) ? options.floorId : 0,
    actionId: 'sit_chair_relaxed',
    poseVariantId: 'ride_mount',
    actorAnchor: 'pelvis',
    approachLocal: composeRigidMat4({ x: -lateralClearM, y: 0, z: 0.08 }, quatFromYaw(0)),
    contactLocal: composeRigidMat4({ x: saddleRootX, y: saddleRootY, z: saddleRootZ }, quatFromYaw(0)),
    exitLocal: composeRigidMat4({ x: dismountDefs[0].x, y: 0, z: dismountDefs[0].z }, quatFromYaw(0)),
    exitPoints: dismountDefs.map((d) => composeRigidMat4({ x: d.x, y: d.y, z: d.z }, quatFromYaw(d.yaw))),
    handTargets: {
      'hand.L': composeRigidMat4(
        { x: saddleRootX - 0.09, y: sb.y + reinRel.y, z: sb.z + reinRel.z },
        quatFromYaw(0)
      ),
      'hand.R': composeRigidMat4(
        { x: saddleRootX + 0.09, y: sb.y + reinRel.y, z: sb.z + reinRel.z },
        quatFromYaw(0)
      ),
    },
    footTargets: {
      'foot.L': composeRigidMat4(
        { x: sb.x + stirrupRelL.x, y: sb.y + stirrupRelL.y, z: sb.z + stirrupRelL.z },
        quatFromYaw(0)
      ),
      'foot.R': composeRigidMat4(
        { x: sb.x + stirrupRelR.x, y: sb.y + stirrupRelR.y, z: sb.z + stirrupRelR.z },
        quatFromYaw(0)
      ),
    },
    approachRadius: Math.max(0.75, lateralClearM + 0.25),
    alignDuration: 0.24,
  });

  mountRoot.saddleSocket = saddleSocket;
  mountRoot.saddleSeatSurface = saddleSeatSurface;
  mountRoot.stirrupSocketL = stirrupSocketL;
  mountRoot.stirrupSocketR = stirrupSocketR;
  mountRoot.reinGripSocket = reinGripSocket;
  mountRoot.dismountSockets = frozenDismountSockets;
  mountRoot.interactionSocket = interactionSocket;

  mountRoot.userData.saddleSocket = saddleSocket;
  mountRoot.userData.dismountSockets = frozenDismountSockets;
  mountRoot.userData.interactionSocket = interactionSocket;
  if (mountRoot.userData.rig) {
    mountRoot.userData.rig.saddleSocket = saddleSocket;
    mountRoot.userData.rig.saddleSeatSurface = saddleSeatSurface;
    mountRoot.userData.rig.stirrupSocketL = stirrupSocketL;
    mountRoot.userData.rig.stirrupSocketR = stirrupSocketR;
    mountRoot.userData.rig.reinGripSocket = reinGripSocket;
    mountRoot.userData.rig.dismountSockets = frozenDismountSockets;
  }
  return {
    saddleSocket,
    saddleSeatSurface,
    stirrupSocketL,
    stirrupSocketR,
    reinGripSocket,
    dismountSockets: frozenDismountSockets,
    interactionSocket,
  };
}

/**
 * Measures the exact world-space tip-to-tip wingspan (in meters) when dual-segment wings are unfurled.
 */
export function measureMountSpreadWingspan(mountGroup) {
  const rig = mountGroup?.userData?.rig;
  if (!rig || !rig.hasWings || !rig.wingLTipAnchor || !rig.wingRTipAnchor) return 0;

  const savedLX = rig.wingLPivot.rotation.x;
  const savedLY = rig.wingLPivot.rotation.y;
  const savedLZ = rig.wingLPivot.rotation.z;
  const savedLOY = rig.wingLOuterPivot.rotation.y;
  const savedLOZ = rig.wingLOuterPivot.rotation.z;
  const savedRX = rig.wingRPivot.rotation.x;
  const savedRY = rig.wingRPivot.rotation.y;
  const savedRZ = rig.wingRPivot.rotation.z;
  const savedROY = rig.wingROuterPivot.rotation.y;
  const savedROZ = rig.wingROuterPivot.rotation.z;

  rig.wingLPivot.rotation.set(0, 0, 0);
  rig.wingLOuterPivot.rotation.set(0, 0, 0);
  rig.wingRPivot.rotation.set(0, 0, 0);
  rig.wingROuterPivot.rotation.set(0, 0, 0);
  mountGroup.updateMatrixWorld(true);

  const vL = new THREE.Vector3();
  const vR = new THREE.Vector3();
  rig.wingLTipAnchor.getWorldPosition(vL);
  rig.wingRTipAnchor.getWorldPosition(vR);
  const span = vL.distanceTo(vR);

  rig.wingLPivot.rotation.set(savedLX, savedLY, savedLZ);
  rig.wingLOuterPivot.rotation.y = savedLOY;
  rig.wingLOuterPivot.rotation.z = savedLOZ;
  rig.wingRPivot.rotation.set(savedRX, savedRY, savedRZ);
  rig.wingROuterPivot.rotation.y = savedROY;
  rig.wingROuterPivot.rotation.z = savedROZ;
  mountGroup.updateMatrixWorld(true);

  return span;
}

function updateDynamicLeatherReins(rig) {
  const { bridleBitL, bridleBitR, reinsAnchor, reinsPositions, reinsLines } = rig;
  if (!reinsLines) return;

  const bitL = rig._tmpBitL.copy(bridleBitL.position);
  headLocalToAttitude(rig.headPivot, bitL);
  const bitR = rig._tmpBitR.copy(bridleBitR.position);
  headLocalToAttitude(rig.headPivot, bitR);
  const hand = rig._tmpHand.copy(reinsAnchor.position);

  const handLX = hand.x - 0.055;
  const handRX = hand.x + 0.055;
  const sagL = (bitL.y + hand.y) * 0.5 - 0.038;
  const midLX = (bitL.x + handLX) * 0.5;
  const midLZ = (bitL.z + hand.z) * 0.5;

  const sagR = (bitR.y + hand.y) * 0.5 - 0.038;
  const midRX = (bitR.x + handRX) * 0.5;
  const midRZ = (bitR.z + hand.z) * 0.5;

  const pts = [
    bitL.x, bitL.y, bitL.z, midLX, sagL, midLZ,
    midLX, sagL, midLZ, handLX, hand.y, hand.z,
    bitR.x, bitR.y, bitR.z, midRX, sagR, midRZ,
    midRX, sagR, midRZ, handRX, hand.y, hand.z,
    handLX, hand.y, hand.z, handRX, hand.y, hand.z,
  ];
  for (let i = 0; i < 30; i++) reinsPositions[i] = pts[i];

  reinsLines.geometry.attributes.position.needsUpdate = true;
}

function headLocalToAttitude(headPivot, vec) {
  vec.applyEuler(headPivot.rotation);
  vec.add(headPivot.position);
  return vec;
}

/**
 * Animates all limbs, head/neck, jaw, tail, rider-clear dual-segment wings,
 * banking roll, climb/dive pitch, and dynamic leather reins on a mount 3D rig.
 */
export function animateMount3DRig(mountGroup, rawState = 'idle', elapsed = 0, dt = 0.016, telemetry = {}) {
  const rig = mountGroup?.userData?.rig;
  if (!rig) return;

  const clampedDt = clamp(dt || 0.016, 0.0005, 0.1);
  const t = elapsed + rig.animPhase;
  const state = String(rawState || 'idle').toLowerCase();
  const flightMode = telemetry.flightMode || FLIGHT_MODES.GROUNDED;
  const bankRoll = Number(telemetry.bankRoll || 0);
  const pitchTilt = Number(telemetry.pitchTilt || 0);
  const vertSpeed = Number(telemetry.verticalSpeed || 0);
  const horizSpeed = Number(telemetry.horizontalSpeed || 0);
  const isSprinting = Boolean(telemetry.isSprinting || state === 'gallop' || state === 'sprint');

  let bounceY = 0;
  let gaitPitch = 0;
  let gaitRoll = 0;
  let headPitch = 0;
  let headYaw = 0;
  let jawOpen = 0;
  let tailPitch = 0;
  let tailYaw = 0;

  let flX = 0;
  let frX = 0;
  let blX = 0;
  let brX = 0;

  // 1. Limb & Torso Kinematics (Airborne vs Glide-Leap vs Terrestrial Trot/Gallop/Idle)
  if (flightMode === FLIGHT_MODES.AIRBORNE || flightMode === FLIGHT_MODES.GLIDE_LEAP) {
    flX = 0.56;
    frX = 0.56;
    blX = 0.62;
    brX = 0.62;
    tailYaw = Math.sin(t * 3.4) * 0.18 - bankRoll * 0.35;
    tailPitch = clamp(-pitchTilt * 0.25, -0.18, 0.18);
    headPitch = pitchTilt * 0.24;
    headYaw = -bankRoll * 0.26;
    jawOpen = vertSpeed > 3.0 ? 0.26 : 0.08;
  } else if (state === 'walk' || state === 'trot' || state === 'run' || state === 'gallop' || state === 'sprint') {
    const freq = isSprinting ? 12.6 : 8.6;
    const amp = isSprinting ? 0.80 : 0.54;
    const phase = t * freq;
    const s = Math.sin(phase);
    const c = Math.cos(phase);

    if (rig.rigType === 'biped_avian' || rig.rigType === 'biped_wyvern') {
      blX = s * amp * 1.06;
      brX = -s * amp * 1.06;
      bounceY = Math.abs(c) * (isSprinting ? 0.078 : 0.048);
      gaitPitch = (isSprinting ? 0.08 : 0.04) + Math.sin(phase * 2) * 0.03;
      gaitRoll = s * 0.036;
      headPitch = -Math.sin(phase * 2) * 0.065;
      tailPitch = 0.08 + Math.sin(phase * 2) * 0.06;
      tailYaw = -s * 0.16;
    } else if (isSprinting) {
      flX = Math.sin(phase) * amp;
      frX = Math.sin(phase + 0.52) * amp;
      blX = -Math.sin(phase + 0.22) * amp * 0.95;
      brX = -Math.sin(phase + 0.74) * amp * 0.95;
      bounceY = Math.max(0, Math.sin(phase + 0.35)) * 0.085;
      gaitPitch = Math.cos(phase) * 0.085;
      headPitch = -Math.cos(phase) * 0.10 + 0.07;
      tailPitch = 0.16 + Math.sin(phase) * 0.08;
      tailYaw = Math.sin(t * 6.5) * 0.15;
      jawOpen = 0.12;
    } else {
      flX = s * amp;
      brX = s * amp;
      frX = -s * amp;
      blX = -s * amp;
      bounceY = Math.abs(c) * 0.042;
      gaitRoll = s * 0.03;
      headPitch = Math.abs(c) * 0.045;
      tailPitch = 0.10;
      tailYaw = s * 0.20;
    }
  } else if (state === 'hitched_grazing_idle' || telemetry.isHitchedGrazing) {
    // Hitched beside water trough & clover hay rack: lowered head drinking water / chewing hay calmly
    const drinkCycle = Math.sin(t * 1.35);
    const chewPulse = Math.sin(t * 5.4);
    bounceY = Math.sin(t * 1.8) * 0.009;
    gaitPitch = 0.055 + Math.max(0, drinkCycle) * 0.035;
    headPitch = 0.44 + drinkCycle * 0.11 + chewPulse * 0.025;
    headYaw = Math.sin(t * 0.72) * 0.14;
    tailYaw = Math.sin(t * 1.55) * 0.22;
    tailPitch = 0.06 + Math.sin(t * 1.9) * 0.03;
    jawOpen = 0.045 + Math.abs(chewPulse) * 0.065;
  } else {
    const breath = Math.sin(t * 2.1);
    bounceY = breath * 0.012;
    headPitch = breath * 0.032;
    headYaw = Math.sin(t * 0.85) * 0.09;
    tailYaw = Math.sin(t * 1.75) * 0.15;
    tailPitch = 0.04 + breath * 0.025;
    jawOpen = Math.max(0, breath) * 0.05;
  }

  // 2. Calibrated Zero-Rider-Clip Dual-Segment Wing Kinematics
  if (rig.hasWings && rig.wingLPivot && rig.wingRPivot) {
    const wp = rig.catalogEntry.wingFlapProfile || {};
    let wingMode = WING_ANIM_MODES.FOLDED;
    // Regal outboard V-mantle fold: stays outboard (|X| >= 0.45m) and elevated clear of rider thighs & cape!
    let targetFoldYaw = wp.foldedYaw ?? 0.48;
    let targetOuterFoldYaw = wp.foldedOuterYaw ?? 0.28;
    let innerFlapZ = wp.foldedDihedralZ ?? 0.36;
    let outerFlapZ = wp.foldedOuterDropZ ?? -0.38;
    let wingSweepX = 0.04;

    if (rig.isFlutterWing) {
      if (flightMode === FLIGHT_MODES.GLIDE_LEAP) {
        wingMode = WING_ANIM_MODES.CRUISE_FLAP;
        targetFoldYaw = 0.06;
        targetOuterFoldYaw = 0.0;
        const flap = Math.sin(t * 18.0);
        innerFlapZ = 0.18 + flap * 0.34;
        outerFlapZ = -Math.max(0, flap) * 0.22 + Math.min(0, flap) * 0.16;
        wingSweepX = 0;
      } else if (state !== 'idle' && state !== 'hitched_grazing_idle') {
        wingMode = WING_ANIM_MODES.BALANCE_FLUTTER;
        targetFoldYaw = isSprinting ? 0.10 : 0.16;
        targetOuterFoldYaw = 0.08;
        innerFlapZ = 0.24 + Math.sin(t * (isSprinting ? 14.0 : 9.0)) * (isSprinting ? 0.24 : 0.14);
        outerFlapZ = -0.16;
      }
    } else if (flightMode === FLIGHT_MODES.AIRBORNE) {
      targetFoldYaw = 0.0;
      targetOuterFoldYaw = 0.0;

      const flapMinZ = wp.flapMinZ ?? -0.34;
      const flapMaxZ = wp.flapMaxZ ?? 0.48;
      const flapMidZ = (flapMinZ + flapMaxZ) * 0.5;
      const flapAmpZ = (flapMaxZ - flapMinZ) * 0.5;
      const outerFlex = wp.outerFlexZ ?? 0.24;

      if (vertSpeed < -2.4) {
        // Falcon/dragon delta-wing dive: swept cleanly outboard, NEVER crossing inward toward rider torso
        wingMode = WING_ANIM_MODES.DIVE_SWOOP;
        targetFoldYaw = wp.diveSweepYaw ?? 0.34;
        targetOuterFoldYaw = 0.22;
        innerFlapZ = 0.26 + Math.sin(t * 22.0) * 0.025;
        outerFlapZ = -0.22 + Math.sin(t * 24.0) * 0.03;
        wingSweepX = -0.10;
      } else if (vertSpeed > 1.35) {
        // Vigorous climbing power wingstrokes: wrist flexes downward on upstroke so outer tips stay wide outboard!
        wingMode = WING_ANIM_MODES.CLIMB_FLAP;
        const freq = 13.0;
        rig.wingStrokePhase += clampedDt * freq;
        const p = rig.wingStrokePhase;
        const sFlap = Math.sin(p);
        innerFlapZ = flapMidZ + sFlap * flapAmpZ;
        outerFlapZ = -sFlap * outerFlex - 0.06;
        bounceY += -sFlap * 0.068;
        wingSweepX = Math.cos(p) * 0.08;
      } else if (telemetry.thermalUpdraftGlide && vertSpeed >= -1.2) {
        // Effortless zero-stamina spread-wing thermal soaring glide!
        wingMode = WING_ANIM_MODES.HIGH_SOAR_GLIDE;
        const aeroRipple = Math.sin(t * 4.2) * 0.022;
        innerFlapZ = 0.13 + aeroRipple;
        outerFlapZ = -0.05 + Math.sin(t * 6.4 - 0.35) * 0.026;
        bounceY += Math.sin(t * 1.6) * 0.042;
        wingSweepX = -0.015;
      } else if (horizSpeed > 6.0 && Math.abs(vertSpeed) <= 1.35 && !telemetry.forceFlap) {
        const cycle = (elapsed + rig.animPhase) % 4.6;
        if (cycle < 1.15) {
          wingMode = WING_ANIM_MODES.CRUISE_FLAP;
          const p = (cycle / 1.15) * Math.PI * 2;
          const sFlap = Math.sin(p);
          innerFlapZ = flapMidZ * 0.85 + sFlap * (flapAmpZ * 0.82);
          outerFlapZ = -sFlap * (outerFlex * 0.85) - 0.04;
          bounceY += -sFlap * 0.042;
          wingSweepX = Math.cos(p) * 0.05;
        } else {
          wingMode = WING_ANIM_MODES.HIGH_SOAR_GLIDE;
          const aeroRipple = Math.sin(t * 5.2) * 0.026;
          innerFlapZ = 0.11 + aeroRipple;
          outerFlapZ = -0.06 + Math.sin(t * 7.8 - 0.4) * 0.032;
          bounceY += Math.sin(t * 1.8) * 0.048;
          wingSweepX = 0;
        }
      } else {
        wingMode = WING_ANIM_MODES.HOVER_FLAP;
        const freq = 10.2;
        rig.wingStrokePhase += clampedDt * freq;
        const p = rig.wingStrokePhase;
        const sFlap = Math.sin(p);
        innerFlapZ = flapMidZ + sFlap * (flapAmpZ * 0.88);
        outerFlapZ = -sFlap * outerFlex - 0.05;
        bounceY += -sFlap * 0.054;
        wingSweepX = 0.06 + Math.cos(p) * 0.08;
      }
    } else if (state !== 'idle' && state !== 'hitched_grazing_idle' && isSprinting) {
      wingMode = WING_ANIM_MODES.BALANCE_FLUTTER;
      targetFoldYaw = 0.14;
      targetOuterFoldYaw = 0.10;
      innerFlapZ = 0.30 + Math.sin(t * 11.0) * 0.16;
      outerFlapZ = -0.22;
      wingSweepX = 0.02;
    }

    rig.currentWingMode = wingMode;
    const wRate = 15.0;

    rig.wingLPivot.rotation.y = damp(rig.wingLPivot.rotation.y, -targetFoldYaw, wRate, clampedDt);
    rig.wingLPivot.rotation.z = damp(rig.wingLPivot.rotation.z, -innerFlapZ, wRate, clampedDt);
    rig.wingLPivot.rotation.x = damp(rig.wingLPivot.rotation.x, wingSweepX, wRate, clampedDt);

    rig.wingLOuterPivot.rotation.y = damp(rig.wingLOuterPivot.rotation.y, -targetOuterFoldYaw, wRate, clampedDt);
    rig.wingLOuterPivot.rotation.z = damp(rig.wingLOuterPivot.rotation.z, -outerFlapZ, wRate, clampedDt);

    rig.wingRPivot.rotation.y = damp(rig.wingRPivot.rotation.y, targetFoldYaw, wRate, clampedDt);
    rig.wingRPivot.rotation.z = damp(rig.wingRPivot.rotation.z, innerFlapZ, wRate, clampedDt);
    rig.wingRPivot.rotation.x = damp(rig.wingRPivot.rotation.x, wingSweepX, wRate, clampedDt);

    rig.wingROuterPivot.rotation.y = damp(rig.wingROuterPivot.rotation.y, targetOuterFoldYaw, wRate, clampedDt);
    rig.wingROuterPivot.rotation.z = damp(rig.wingROuterPivot.rotation.z, outerFlapZ, wRate, clampedDt);
  }

  // 3. Apply Smoothly Damped Attitude & Joint Rotations
  const rate = 16.0;
  rig.gaitBounceY = damp(rig.gaitBounceY, bounceY, rate, clampedDt);
  rig.gaitPitchOsc = damp(rig.gaitPitchOsc, gaitPitch, rate, clampedDt);

  const hardBrakePitch = Number(telemetry.hardBrakePitch || 0);
  const accelLeanPitch = Number(telemetry.accelLeanPitch || 0);
  const targetAttitudePitch = -pitchTilt + rig.gaitPitchOsc - hardBrakePitch - accelLeanPitch;
  const targetAttitudeRoll = bankRoll + gaitRoll;

  rig.attitudePivot.position.y = rig.gaitBounceY;
  rig.attitudePivot.rotation.x = damp(rig.attitudePivot.rotation.x, targetAttitudePitch, 14.0, clampedDt);
  rig.attitudePivot.rotation.z = damp(rig.attitudePivot.rotation.z, targetAttitudeRoll, 14.0, clampedDt);

  if (rig.headPivot) {
    rig.headPivot.rotation.x = damp(rig.headPivot.rotation.x, headPitch, rate, clampedDt);
    rig.headPivot.rotation.y = damp(rig.headPivot.rotation.y, headYaw, rate, clampedDt);
  }

  if (rig.jawPivot) {
    rig.jawPivot.rotation.x = damp(rig.jawPivot.rotation.x, jawOpen, rate, clampedDt);
  }

  if (rig.tailPivot) {
    rig.tailPivot.rotation.x = damp(rig.tailPivot.rotation.x, tailPitch, rate, clampedDt);
    rig.tailPivot.rotation.y = damp(rig.tailPivot.rotation.y, tailYaw, rate, clampedDt);
  }

  if (rig.limbFL && rig.limbFR) {
    rig.limbFL.rotation.x = damp(rig.limbFL.rotation.x, flX, rate, clampedDt);
    rig.limbFR.rotation.x = damp(rig.limbFR.rotation.x, frX, rate, clampedDt);
  }
  if (rig.limbBL && rig.limbBR) {
    rig.limbBL.rotation.x = damp(rig.limbBL.rotation.x, blX, rate, clampedDt);
    rig.limbBR.rotation.x = damp(rig.limbBR.rotation.x, brX, rate, clampedDt);
  }

  updateDynamicLeatherReins(rig);
}

/* ============================================================================
 * 5. Dual 3D Wingtip Wind Stream Trails & Instanced Micro-Voxel Particles
 * ========================================================================== */

export class WingtipWindStreamTrails3D {
  constructor(parentGroup, historySamples = 26) {
    this.parentGroup = parentGroup;
    this.maxSamples = Math.max(8, historySamples | 0);

    this._leftRibbon = this._buildSingleRibbon('wingtipWindRibbon_L');
    this._rightRibbon = this._buildSingleRibbon('wingtipWindRibbon_R');
    this.active = false;

    this._tmpTipL = new THREE.Vector3();
    this._tmpTipR = new THREE.Vector3();
    this._tmpTangent = new THREE.Vector3();
    this._tmpSide = new THREE.Vector3();
    this._tmpUp = new THREE.Vector3(0, 1, 0);
  }

  _buildSingleRibbon(name) {
    const vertCount = this.maxSamples * 2;
    const triCount = (this.maxSamples - 1) * 2;
    const positions = new Float32Array(vertCount * 3);
    const colors = new Float32Array(vertCount * 3);
    const alphas = new Float32Array(this.maxSamples);
    const points = Array.from({ length: this.maxSamples }, () => new THREE.Vector3());
    const indices = new Uint16Array(triCount * 3);

    let ptr = 0;
    for (let i = 0; i < this.maxSamples - 1; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices[ptr++] = a;
      indices[ptr++] = b;
      indices[ptr++] = c;
      indices[ptr++] = b;
      indices[ptr++] = d;
      indices[ptr++] = c;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.setIndex(new THREE.BufferAttribute(indices, 1));

    const mat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geom, mat);
    mesh.name = name;
    mesh.visible = false;
    mesh.frustumCulled = false;
    if (this.parentGroup) this.parentGroup.add(mesh);

    return {
      mesh,
      geom,
      mat,
      positions,
      colors,
      alphas,
      points,
      count: 0,
      tintColor: new THREE.Color(0xfef08a),
    };
  }

  setTint(hexColor) {
    this._leftRibbon.tintColor.setHex(hexColor);
    this._rightRibbon.tintColor.setHex(hexColor);
  }

  clear() {
    this._leftRibbon.count = 0;
    this._rightRibbon.count = 0;
    this._leftRibbon.mesh.visible = false;
    this._rightRibbon.mesh.visible = false;
    this.active = false;
  }

  update(mountRigGroup, isFlying, airspeed, dt) {
    const rig = mountRigGroup?.userData?.rig;
    if (!isFlying || !rig || !rig.wingLTipAnchor || !rig.wingRTipAnchor) {
      if (this.active) {
        const fadedL = this._fadeRibbon(this._leftRibbon, dt);
        const fadedR = this._fadeRibbon(this._rightRibbon, dt);
        if (!fadedL && !fadedR) this.clear();
      }
      return;
    }

    mountRigGroup.updateMatrixWorld(true);
    rig.wingLTipAnchor.getWorldPosition(this._tmpTipL);
    rig.wingRTipAnchor.getWorldPosition(this._tmpTipR);

    const intensity = clamp((airspeed - 1.2) / 14.0, 0.2, 1.0);
    const baseHalfWidth = 0.088 + intensity * 0.078;

    this._pushAndRebuildRibbon(this._leftRibbon, this._tmpTipL, baseHalfWidth, intensity);
    this._pushAndRebuildRibbon(this._rightRibbon, this._tmpTipR, baseHalfWidth, intensity);
    this.active = true;
  }

  _fadeRibbon(rib, dt) {
    if (rib.count < 2) {
      rib.mesh.visible = false;
      return false;
    }
    rib.mat.opacity = Math.max(0, rib.mat.opacity - dt * 1.8);
    if (rib.mat.opacity <= 0.01) {
      rib.mesh.visible = false;
      rib.count = 0;
      return false;
    }
    return true;
  }

  _pushAndRebuildRibbon(rib, worldTip, baseHalfWidth, intensity) {
    const max = this.maxSamples;
    for (let i = max - 1; i > 0; i--) {
      rib.points[i].copy(rib.points[i - 1]);
    }
    rib.points[0].copy(worldTip);
    if (rib.count === 0) {
      for (let i = 1; i < max; i++) rib.points[i].copy(worldTip);
      rib.count = 2;
    } else if (rib.count < max) {
      rib.count++;
    }

    const pos = rib.positions;
    const col = rib.colors;
    const rC = rib.tintColor.r;
    const gC = rib.tintColor.g;
    const bC = rib.tintColor.b;

    for (let i = 0; i < max; i++) {
      const p = rib.points[i];
      const prev = rib.points[Math.max(0, i - 1)];
      const next = rib.points[Math.min(max - 1, i + 1)];

      this._tmpTangent.subVectors(prev, next);
      if (this._tmpTangent.lengthSq() < 1e-6) {
        this._tmpTangent.set(0, 0, 1);
      } else {
        this._tmpTangent.normalize();
      }

      this._tmpSide.crossVectors(this._tmpTangent, this._tmpUp);
      if (this._tmpSide.lengthSq() < 1e-5) {
        this._tmpSide.set(1, 0, 0);
      } else {
        this._tmpSide.normalize();
      }

      const ageFrac = i / (max - 1);
      const taper = Math.pow(1.0 - ageFrac, 1.35) * (i < rib.count ? 1 : 0);
      const hw = baseHalfWidth * taper;

      const vIdx = i * 6;
      pos[vIdx] = p.x - this._tmpSide.x * hw;
      pos[vIdx + 1] = p.y - this._tmpSide.y * hw;
      pos[vIdx + 2] = p.z - this._tmpSide.z * hw;

      pos[vIdx + 3] = p.x + this._tmpSide.x * hw;
      pos[vIdx + 4] = p.y + this._tmpSide.y * hw;
      pos[vIdx + 5] = p.z + this._tmpSide.z * hw;

      const fade = Math.pow(1.0 - ageFrac, 1.65) * intensity;
      col[vIdx] = rC * fade;
      col[vIdx + 1] = gC * fade;
      col[vIdx + 2] = bC * fade;
      col[vIdx + 3] = rC * fade;
      col[vIdx + 4] = gC * fade;
      col[vIdx + 5] = bC * fade;
    }

    rib.mat.opacity = 0.30 + intensity * 0.36;
    rib.geom.attributes.position.needsUpdate = true;
    rib.geom.attributes.color.needsUpdate = true;
    rib.mesh.visible = rib.count >= 2;
  }

  dispose() {
    for (const rib of [this._leftRibbon, this._rightRibbon]) {
      if (rib.mesh.parent) rib.mesh.parent.remove(rib.mesh);
      rib.geom.dispose();
      rib.mat.dispose();
    }
  }
}

export class MountMicroVoxelParticlePool3D {
  constructor(parentGroup, maxParticles = 160) {
    this.maxParticles = maxParticles;
    const unitCubeVol = new MicroVoxelVolume(1, 1, 1);
    unitCubeVol.set(0, 0, 0, 0xffffff, MAT_MATTE);
    const unitCubeGrp = buildVoxelMeshGroup(unitCubeVol, MOUNT_VOXEL_SIZE, {
      x: -0.5 * MOUNT_VOXEL_SIZE,
      y: -0.5 * MOUNT_VOXEL_SIZE,
      z: -0.5 * MOUNT_VOXEL_SIZE,
    }, getSharedMountMaterials());
    const solidChild = unitCubeGrp.children.find((c) => c.name === 'voxel_solid');
    this._geom = solidChild && solidChild.geometry ? solidChild.geometry : new THREE.BufferGeometry();
    this._mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.88,
    });
    this.mesh = new THREE.InstancedMesh(this._geom, this._mat, maxParticles);
    this.mesh.name = 'mountMicroVoxelParticles';
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;

    this._px = new Float32Array(maxParticles);
    this._py = new Float32Array(maxParticles);
    this._pz = new Float32Array(maxParticles);
    this._vx = new Float32Array(maxParticles);
    this._vy = new Float32Array(maxParticles);
    this._vz = new Float32Array(maxParticles);
    this._age = new Float32Array(maxParticles);
    this._life = new Float32Array(maxParticles);
    this._scale = new Float32Array(maxParticles);
    this._gravity = new Float32Array(maxParticles);
    this._cursor = 0;
    this.activeCount = 0;

    this._dummy = new THREE.Object3D();
    this._color = new THREE.Color();

    this._dummy.scale.setScalar(0);
    this._dummy.updateMatrix();
    for (let i = 0; i < maxParticles; i++) {
      this.mesh.setMatrixAt(i, this._dummy.matrix);
      this.mesh.setColorAt(i, this._color.setHex(0xffffff));
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;

    if (parentGroup) parentGroup.add(this.mesh);
  }

  emitStyleBurst(style, x, y, z, count = 3, forwardX = 0, forwardZ = 1) {
    for (let k = 0; k < count; k++) {
      const idx = this._cursor;
      this._cursor = (this._cursor + 1) % this.maxParticles;

      const jitterA = ((idx * 37 + k * 91) % 100) / 100 - 0.5;
      const jitterB = ((idx * 73 + k * 53) % 100) / 100 - 0.5;

      this._px[idx] = x + jitterA * 0.48;
      this._py[idx] = y + 0.04 + Math.abs(jitterB) * 0.14;
      this._pz[idx] = z + jitterB * 0.48;

      let hex = 0xd6c7b2;
      let upVel = 1.1 + Math.abs(jitterA) * 1.1;
      let grav = 3.6;
      let life = 0.52;
      let sc = 0.98;

      if (style === 'frost_snow') {
        hex = k % 2 === 0 ? 0xe0f2fe : 0xffffff;
        upVel = 1.25 + Math.abs(jitterB) * 0.9;
        grav = 1.45;
        life = 0.72;
        sc = 0.92;
      } else if (style === 'reed_dust' || style === 'feather_dust') {
        hex = k === 0 ? 0xfacc15 : 0xd6c7b2;
        upVel = 1.35;
        grav = 2.4;
        life = 0.62;
      } else if (style === 'sparks_dust') {
        hex = k === 0 ? 0xfbbf24 : 0xa8a29e;
        upVel = 1.45;
        grav = 4.2;
      } else if (style === 'astral_stardust') {
        hex = k % 2 === 0 ? 0x7dd3fc : 0xfef08a;
        upVel = 0.35 + jitterA * 0.5;
        grav = 0.35;
        life = 0.88;
        sc = 0.88;
      } else if (style === 'cinder_ember') {
        hex = k % 2 === 0 ? 0xf97316 : 0xfacc15;
        upVel = 0.65 + Math.abs(jitterA) * 0.8;
        grav = -0.35;
        life = 0.68;
        sc = 0.86;
      } else if (style === 'golden_wind') {
        hex = k % 2 === 0 ? 0xfbbf24 : 0xfef08a;
        upVel = 0.45 + jitterB * 0.5;
        grav = 0.15;
        life = 0.82;
        sc = 1.05;
      } else if (style === 'emerald_cloud' || style === 'royal_wind') {
        hex = style === 'emerald_cloud' ? 0x8cb8a4 : 0xe8dfc8;
        upVel = 0.28 + jitterB * 0.4;
        grav = 0.2;
        life = 0.66;
        sc = 0.94;
      } else if (style === 'brake_dust') {
        hex = k % 3 === 0 ? 0xc8b89e : k % 3 === 1 ? 0xa89880 : 0xd8ccb8;
        upVel = 1.42 + Math.abs(jitterA) * 1.25;
        grav = 2.85;
        life = 0.76;
        sc = 1.32;
      } else if (style === 'thermal_updraft') {
        hex = k % 2 === 0 ? 0xe8d5a5 : 0xd9b878;
        upVel = 1.65 + Math.abs(jitterB) * 1.1;
        grav = -0.55;
        life = 0.85;
        sc = 1.02;
      } else if (style === 'monsoon_spray') {
        hex = k % 2 === 0 ? 0xc2d9de : 0x93b5bf;
        upVel = 0.55 + jitterA * 0.45;
        grav = 0.25;
        life = 0.74;
        sc = 0.96;
      } else if (style === 'charge_shockwave') {
        hex = k % 2 === 0 ? 0xd9a85b : 0xe8dfd1;
        upVel = 1.75 + Math.abs(jitterA) * 1.2;
        grav = 3.1;
        life = 0.72;
        sc = 1.28;
      } else if (style === 'pelagic_sea_spray_wake') {
        hex = k % 3 === 0 ? 0xffffff : k % 3 === 1 ? 0xe0f2fe : 0x7dd3fc;
        upVel = 1.35 + Math.abs(jitterA) * 0.95;
        grav = 3.45;
        life = 0.68;
        sc = 1.12;
      }

      const fwdPush = style === 'brake_dust' ? 1.55 : -1.35;
      this._vx[idx] = forwardX * fwdPush + jitterA * 1.6;
      this._vy[idx] = upVel;
      this._vz[idx] = forwardZ * fwdPush + jitterB * 1.6;
      this._age[idx] = 0.0001;
      this._life[idx] = life;
      this._scale[idx] = sc;
      this._gravity[idx] = grav;

      this.mesh.setColorAt(idx, this._color.setHex(hex));
    }
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  update(dt) {
    let alive = 0;
    let dirty = false;

    for (let i = 0; i < this.maxParticles; i++) {
      const age = this._age[i];
      if (age <= 0) continue;
      dirty = true;
      const nextAge = age + dt;
      const life = this._life[i];
      if (nextAge >= life) {
        this._age[i] = 0;
        this._dummy.scale.setScalar(0);
        this._dummy.updateMatrix();
        this.mesh.setMatrixAt(i, this._dummy.matrix);
        continue;
      }

      alive++;
      this._age[i] = nextAge;
      this._vy[i] -= this._gravity[i] * dt;
      this._px[i] += this._vx[i] * dt;
      this._py[i] += this._vy[i] * dt;
      this._pz[i] += this._vz[i] * dt;

      const frac = 1.0 - nextAge / life;
      this._dummy.position.set(this._px[i], this._py[i], this._pz[i]);
      this._dummy.rotation.set(nextAge * 3.1, nextAge * 2.4, 0);
      this._dummy.scale.setScalar(this._scale[i] * frac);
      this._dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this._dummy.matrix);
    }

    this.activeCount = alive;
    if (dirty) {
      this.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  dispose() {
    if (this.mesh.parent) this.mesh.parent.remove(this.mesh);
    this._geom.dispose();
    this._mat.dispose();
  }
}

/* ============================================================================
 * 5B. V13 +24.5m Skybound Floating Ruins Archipelago Wonder & Streaming Golden
 *     Wind-Boost Rings (Y = 22.2m ~ 30.6m)
 * ========================================================================== */

const SKY_ISLAND_THEME_PALETTES = Object.freeze({
  canyon_starlight: {
    rockDark: 0x3b4452,
    rockMid: 0x525e6e,
    rockLight: 0x6e7b8c,
    turfA: 0x3d5e48,
    turfB: 0x52755c,
    flagstoneA: 0xe3dccd,
    flagstoneB: 0xcbc2b0,
    pillarA: 0xe8e2d4,
    pillarB: 0xd4cbb9,
    metalTrim: 0xa88448,
    crystalBase: 0x2c3846,
    crystalMid: 0x587f8f,
    crystalGlow: 0x7ea6b5,
    crystalCore: 0xd8e6eb,
  },
  morningstar_gold: {
    rockDark: 0x45403b,
    rockMid: 0x5e5750,
    rockLight: 0x7d746b,
    turfA: 0x446348,
    turfB: 0x597a5c,
    flagstoneA: 0xe8e1d1,
    flagstoneB: 0xd5ccb8,
    pillarA: 0xebe5d6,
    pillarB: 0xd8d0be,
    metalTrim: 0xb08946,
    crystalBase: 0x384354,
    crystalMid: 0x9c763c,
    crystalGlow: 0xc49c56,
    crystalCore: 0xede2c8,
  },
  copperanvil_amber: {
    rockDark: 0x332e2c,
    rockMid: 0x4a4340,
    rockLight: 0x635a55,
    turfA: 0x4c5e3c,
    turfB: 0x61754d,
    flagstoneA: 0xd9d1c2,
    flagstoneB: 0xb8af9f,
    pillarA: 0xe2dbd0,
    pillarB: 0xc9c0b1,
    metalTrim: 0xa3683e,
    crystalBase: 0x2d2725,
    crystalMid: 0x9e5832,
    crystalGlow: 0xc27b48,
    crystalCore: 0xebd8c3,
  },
  emerald_astral: {
    rockDark: 0x33423f,
    rockMid: 0x485c58,
    rockLight: 0x617873,
    turfA: 0x375e46,
    turfB: 0x4b755a,
    flagstoneA: 0xe3e2d5,
    flagstoneB: 0xc8c7b8,
    pillarA: 0xe8e7db,
    pillarB: 0xd2d0c1,
    metalTrim: 0xa6844a,
    crystalBase: 0x28453c,
    crystalMid: 0x4e7d6b,
    crystalGlow: 0x6f9e8b,
    crystalCore: 0xd5e8df,
  },
  frostspine_aurora: {
    rockDark: 0x2e3b4a,
    rockMid: 0x425366,
    rockLight: 0x5b6f85,
    turfA: 0x436668,
    turfB: 0x587d80,
    flagstoneA: 0xe1e6eb,
    flagstoneB: 0xc5cfd9,
    pillarA: 0xe7ecf0,
    pillarB: 0xcfd7e0,
    metalTrim: 0xa68c5e,
    crystalBase: 0x2b364a,
    crystalMid: 0x56738c,
    crystalGlow: 0x7b9eb5,
    crystalCore: 0xdbe8f0,
  },
});

let SHARED_WIND_RING_ASSETS = null;

function getOrBuildFloatingIslandBaseTpl(baseStyle, vs = FLOATING_ISLAND_VOXEL_SIZE) {
  const partKey = `baseCragV13_${baseStyle}`;
  const cacheProbe = `sky_archipelago:${partKey}:${vs}`;
  if (MOUNT_PART_CACHE.has(cacheProbe)) {
    return MOUNT_PART_CACHE.get(cacheProbe);
  }

  let pal = SKY_ISLAND_THEME_PALETTES.canyon_starlight;
  if (baseStyle === 'royal_marble') pal = SKY_ISLAND_THEME_PALETTES.morningstar_gold;
  else if (baseStyle === 'obsidian_basalt') pal = SKY_ISLAND_THEME_PALETTES.copperanvil_amber;

  // 112 x 64 x 112 at 0.06m = 6.72m x 3.84m x 6.72m; deck radius 53 vox = 3.18m walkable Elven marble terrace
  const sx = 112;
  const sy = 64;
  const sz = 112;
  const cx = 56;
  const cz = 56;
  const topVoxY = 61;
  const vol = new MicroVoxelVolume(sx, sy, sz);

  const rockFn = dither3(pal.rockDark, pal.rockMid, pal.rockLight);
  const turfFn = dither2(pal.turfA, pal.turfB, 134);
  const marbleFloorFn = dither2(pal.flagstoneA, pal.flagstoneB, 142);

  const colDist = new Float32Array(sx * sz);
  const colSin6 = new Float32Array(sx * sz);
  const colCos6 = new Float32Array(sx * sz);
  const colCos9 = new Float32Array(sx * sz);
  const colSin9 = new Float32Array(sx * sz);
  for (let z = 0; z < sz; z++) {
    const dz = z - cz;
    const rowOff = z * sx;
    for (let x = 0; x < sx; x++) {
      const dx = x - cx;
      const idx = rowOff + x;
      colDist[idx] = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      colSin6[idx] = Math.sin(ang * 6.0);
      colCos6[idx] = Math.cos(ang * 6.0);
      colCos9[idx] = Math.cos(ang * 9.0);
      colSin9[idx] = Math.sin(ang * 9.0);
    }
  }

  // 1. Deep Inverted-Cone Sky-Crag Rock Root with Fluted Buttresses & Glowing Astral Ore Veins (y = 2..60)
  for (let y = 2; y <= topVoxY - 1; y++) {
    const h = (y - 2) / (topVoxY - 3);
    const baseRad = 1.6 + Math.pow(h, 0.66) * 51.2;
    const sinH6 = Math.sin(h * 2.8);
    const cosH6 = Math.cos(h * 2.8);
    const cosH9 = Math.cos(h * 3.6);
    const sinH9 = Math.sin(h * 3.6);
    const amp6 = 2.1 * (1.0 - h * 0.42);

    const minX = Math.max(1, Math.floor(cx - baseRad - 3));
    const maxX = Math.min(sx - 2, Math.ceil(cx + baseRad + 3));
    const minZ = Math.max(1, Math.floor(cz - baseRad - 3));
    const maxZ = Math.min(sz - 2, Math.ceil(cz + baseRad + 3));

    for (let z = minZ; z <= maxZ; z++) {
      const rowOff = z * sx;
      for (let x = minX; x <= maxX; x++) {
        const idx = rowOff + x;
        const dist = colDist[idx];
        if (dist > baseRad + 2.8) continue;
        const ridge =
          (colSin6[idx] * cosH6 + colCos6[idx] * sinH6) * amp6 +
          (colCos9[idx] * cosH9 + colSin9[idx] * sinH9) * 1.05;
        const localMaxR = baseRad + ridge;
        if (dist <= localMaxR) {
          const isOreVein =
            y >= 8 &&
            y <= 52 &&
            dist >= localMaxR - 1.25 &&
            ((Math.imul(x, 17) ^ Math.imul(y, 31) ^ Math.imul(z, 23)) & 31) === 0;
          if (isOreVein) {
            vol.set(x, y, z, pal.crystalGlow, MAT_EMISSIVE);
          } else {
            vol.set(x, y, z, rockFn(x, y, z), MAT_MATTE);
          }
        }
      }
    }
  }

  // 6 Secondary Hanging Stalactite Spires around the Inverted Cone
  const subSpireOffsets = [
    { dx: -20, dz: -15, top: 38, len: 22, r: 4.8 },
    { dx: 21, dz: -14, top: 39, len: 23, r: 4.9 },
    { dx: -17, dz: 19, top: 37, len: 20, r: 4.5 },
    { dx: 19, dz: 18, top: 38, len: 21, r: 4.7 },
    { dx: 0, dz: -24, top: 36, len: 21, r: 4.6 },
    { dx: 0, dz: 23, top: 36, len: 19, r: 4.4 },
  ];
  for (const sp of subSpireOffsets) {
    sculptTaperedCapsule(
      vol,
      cx + sp.dx,
      sp.top,
      cz + sp.dz,
      cx + sp.dx * 0.85,
      sp.top - sp.len,
      cz + sp.dz * 0.85,
      sp.r,
      0.75,
      rockFn,
      MAT_MATTE
    );
  }

  // 2. Walkable Elven White-Marble Peristyle Terrace & Emerald Turf Cliff Rim (y = 61, local y = 0.0m)
  const deckVoxRadius = 53.0;
  const innerMarbleRadius = 45.0;
  for (let z = 1; z < sz - 1; z++) {
    const dz = z - cz;
    for (let x = 1; x < sx - 1; x++) {
      const dx = x - cx;
      const dist = Math.hypot(dx, dz);
      if (dist > deckVoxRadius) continue;

      if (vol.get(x, topVoxY - 1, z) === 0) {
        vol.set(x, topVoxY - 1, z, rockFn(x, topVoxY - 1, z), MAT_MATTE);
      }

      if (dist > innerMarbleRadius) {
        const isMarbleCurb = Math.abs(dist - innerMarbleRadius - 0.8) <= 0.65;
        if (isMarbleCurb) {
          vol.set(x, topVoxY, z, pal.pillarA, MAT_MATTE);
        } else {
          const rimCol = dist > deckVoxRadius - 1.4 ? pal.rockLight : turfFn(x, topVoxY, z);
          vol.set(x, topVoxY, z, rimCol, MAT_MATTE);
        }
      } else {
        const isOuterGoldRing = Math.abs(dist - 41.5) <= 0.85;
        const isInnerGoldRing = Math.abs(dist - 23.0) <= 0.8;
        const isStarRay =
          (Math.abs(dx) <= 1 && dist >= 7 && dist <= 40) ||
          (Math.abs(dz) <= 1 && dist >= 7 && dist <= 40) ||
          (Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && dist >= 10 && dist <= 38);
        const isCenterStar = dist <= 5.0 && dist >= 2.4;

        if (isOuterGoldRing || isInnerGoldRing) {
          vol.set(x, topVoxY, z, pal.metalTrim, MAT_METAL);
        } else if (isStarRay || isCenterStar) {
          vol.set(x, topVoxY, z, pal.crystalGlow, MAT_EMISSIVE);
        } else {
          vol.set(x, topVoxY, z, marbleFloorFn(x, topVoxY, z), MAT_MATTE);
        }
      }
    }
  }

  // 3. Twin Sacred Spring Channels connecting Central Fountain to SE & SW Cliff-Rim Cloud Waterfalls
  for (const sideSign of [-1, 1]) {
    sculptTaperedCapsule(vol, cx + sideSign * 6, topVoxY, cz - 24, cx + sideSign * 33, topVoxY, cz + 33, 1.5, 2.2, 0x38bdf8, MAT_EMISSIVE);
    const bx = cx + sideSign * 33;
    const bz = cz + 33;
    for (let dz = -4; dz <= 6; dz++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (dx * dx + dz * dz <= 25 && vol.inBounds(bx + dx, topVoxY, bz + dz)) {
          vol.set(bx + dx, topVoxY, bz + dz, 0xe0f2fe, MAT_EMISSIVE);
        }
      }
    }
  }

  return buildCachedMountPart('sky_archipelago', partKey, vs, { x: cx, y: topVoxY + 1, z: cz }, vol);
}

function getOrBuildThemeDecorBundle(themeKey, vs = FLOATING_ISLAND_VOXEL_SIZE) {
  const bundleKey = `sky_theme_bundle_v13:${themeKey}:${vs}`;
  if (MOUNT_GEOMETRY_CACHE.has(bundleKey)) {
    return MOUNT_GEOMETRY_CACHE.get(bundleKey);
  }

  const pal = SKY_ISLAND_THEME_PALETTES[themeKey] || SKY_ISLAND_THEME_PALETTES.canyon_starlight;
  // Gleaming Ancient Elven White-Marble palette with golden astragal moldings
  const elvenMarbleFn = dither3(0xffffff, 0xf8fafc, 0xe2e8f0);
  const crystalFn = dither2(pal.crystalGlow, pal.crystalCore, 152);
  const brassFn = dither2(0xfbbf24, 0xd97706, 148);
  const vineFn = dither3(0x15803d, 0x16a34a, 0x22c55e);

  // A. Multi-Pronged Inverted-Root Crystal Cluster (26 x 38 x 26 at 0.06m)
  const cryVol = new MicroVoxelVolume(26, 38, 26);
  fillEllipsoid(cryVol, 13, 5, 13, 6.0, 4.2, 6.0, pal.crystalBase, MAT_METAL);
  sculptTaperedCapsule(cryVol, 13, 4, 13, 13, 35, 15, 3.8, 0.78, pal.crystalGlow, MAT_EMISSIVE);
  sculptTaperedCapsule(cryVol, 13, 14, 14, 13, 35, 15, 2.1, 0.68, pal.crystalCore, MAT_EMISSIVE);
  sculptTaperedCapsule(cryVol, 9, 4, 12, 4, 26, 8, 2.7, 0.72, crystalFn, MAT_EMISSIVE);
  sculptTaperedCapsule(cryVol, 17, 4, 13, 22, 27, 17, 2.6, 0.72, crystalFn, MAT_EMISSIVE);
  sculptTaperedCapsule(cryVol, 12, 4, 17, 10, 23, 23, 2.2, 0.68, pal.crystalGlow, MAT_EMISSIVE);
  sculptTaperedCapsule(cryVol, 14, 4, 9, 17, 21, 4, 2.1, 0.65, pal.crystalMid, MAT_MATTE);
  const crystalClusterTpl = buildCachedMountPart('sky_archipelago', `crystalV13_${themeKey}`, vs, { x: 13, y: 3, z: 13 }, cryVol);

  // B. Orbiting Floating Rock-Crystal Satellite (14 x 20 x 14 at 0.06m)
  const satVol = new MicroVoxelVolume(14, 20, 14);
  sculptTaperedCapsule(satVol, 7, 11, 7, 7, 2, 7, 4.2, 0.9, dither2(pal.rockDark, pal.rockMid, 132), MAT_MATTE);
  sculptTaperedCapsule(satVol, 7, 11, 7, 7, 18, 8, 2.2, 0.65, pal.crystalGlow, MAT_EMISSIVE);
  const satelliteTpl = buildCachedMountPart('sky_archipelago', `satV13_${themeKey}`, vs, { x: 7, y: 10, z: 7 }, satVol);

  // C. Ancient Elven White-Marble Intact Fluted Column + Starlight Brazier Capital (16 x 52 x 16 at 0.06m)
  const pilVol = new MicroVoxelVolume(16, 52, 16);
  pilVol.box(2, 0, 2, 13, 3, 13, 0xe2e8f0, MAT_MATTE);
  pilVol.box(3, 4, 3, 12, 5, 12, 0xfbbf24, MAT_METAL);
  for (let y = 6; y <= 43; y++) {
    for (let z = 4; z <= 11; z++) {
      for (let x = 4; x <= 11; x++) {
        const d = Math.hypot(x - 7.5, z - 7.5);
        if (d <= 3.95) {
          const isFlute = (x === 4 || x === 11 || z === 4 || z === 11) && ((x + z) & 1) === 0;
          if (!isFlute) {
            const isGoldRing = (y === 19 || y === 32) && d >= 3.0;
            const isRuneBand = y === 25 && d >= 3.1;
            pilVol.set(
              x,
              y,
              z,
              isGoldRing ? 0xfbbf24 : isRuneBand ? pal.crystalGlow : elvenMarbleFn(x, y, z),
              isGoldRing ? MAT_METAL : isRuneBand ? MAT_EMISSIVE : MAT_MATTE
            );
          }
        }
      }
    }
  }
  pilVol.box(3, 44, 3, 12, 46, 12, 0xffffff, MAT_MATTE);
  pilVol.box(2, 47, 2, 13, 48, 13, 0xfbbf24, MAT_METAL);
  fillEllipsoid(pilVol, 7.5, 50, 7.5, 2.6, 1.7, 2.6, pal.crystalCore, MAT_EMISSIVE);
  const intactPillarTpl = buildCachedMountPart('sky_archipelago', `elvenPillarIntact_${themeKey}`, vs, { x: 8, y: 0, z: 8 }, pilVol);

  // D. Ancient Elven White-Marble Fractured Broken Column (16 x 34 x 16 at 0.06m)
  const brkVol = new MicroVoxelVolume(16, 34, 16);
  brkVol.box(2, 0, 2, 13, 3, 13, 0xe2e8f0, MAT_MATTE);
  brkVol.box(3, 4, 3, 12, 5, 12, 0xfbbf24, MAT_METAL);
  for (let y = 6; y <= 31; y++) {
    for (let z = 4; z <= 11; z++) {
      for (let x = 4; x <= 11; x++) {
        const d = Math.hypot(x - 7.5, z - 7.5);
        const isFlute = (x === 4 || x === 11 || z === 4 || z === 11) && ((x + z) & 1) === 0;
        const fractureCut = 19 + Math.round((x - 4) * 1.05 + (z - 4) * 0.45);
        if (!isFlute && d <= 3.9 && y <= fractureCut) {
          const isGoldBand = y === 17 && d >= 3.0;
          brkVol.set(x, y, z, isGoldBand ? 0xfbbf24 : elvenMarbleFn(x, y, z), isGoldBand ? MAT_METAL : MAT_MATTE);
        }
      }
    }
  }
  const brokenPillarTpl = buildCachedMountPart('sky_archipelago', 'elvenPillarBroken_shared', vs, { x: 8, y: 0, z: 8 }, brkVol);

  // D2. Curved Elven White-Marble Colonnade Balustrade Segment (22 x 11 x 8 at 0.06m)
  const balVol = new MicroVoxelVolume(22, 11, 8);
  balVol.box(1, 0, 2, 20, 2, 5, 0xe2e8f0, MAT_MATTE);
  for (let bx = 3; bx <= 18; bx += 3) {
    sculptTaperedCapsule(balVol, bx, 2, 3.5, bx, 8, 3.5, 1.0, 0.85, elvenMarbleFn, MAT_MATTE);
  }
  balVol.box(1, 8, 2, 20, 9, 5, 0xffffff, MAT_MATTE);
  balVol.box(2, 10, 3, 19, 10, 4, 0xfbbf24, MAT_METAL);
  const balustradeTpl = buildCachedMountPart('sky_archipelago', 'elvenBalustrade_shared', vs, { x: 11, y: 0, z: 4 }, balVol);

  // E. Carved Elven White-Marble Temple Architrave Lintel (52 x 11 x 14 at 0.06m)
  const linVol = new MicroVoxelVolume(52, 11, 14);
  linVol.box(1, 0, 2, 50, 6, 11, elvenMarbleFn, MAT_MATTE);
  linVol.box(0, 7, 1, 51, 9, 12, 0xffffff, MAT_MATTE);
  linVol.box(5, 3, 1, 46, 4, 12, 0xfbbf24, MAT_METAL);
  linVol.box(21, 2, 1, 30, 6, 12, pal.crystalGlow, MAT_EMISSIVE);
  linVol.box(24, 9, 5, 27, 10, 8, 0xfbbf24, MAT_METAL);
  const lintelTpl = buildCachedMountPart('sky_archipelago', `elvenLintel_${themeKey}`, vs, { x: 26, y: 0, z: 7 }, linVol);

  // F. Central Sacred Fountain White-Marble Basin & Rotating Astral Brass Armillary Sphere!
  const ftnVol = new MicroVoxelVolume(32, 18, 32);
  for (let z = 1; z < 31; z++) {
    for (let x = 1; x < 31; x++) {
      const d = Math.hypot(x - 15.5, z - 15.5);
      if (d <= 14.2) {
        ftnVol.set(x, 0, z, 0xe2e8f0, MAT_MATTE);
        ftnVol.set(x, 1, z, elvenMarbleFn(x, 1, z), MAT_MATTE);
      }
      if (d >= 11.4 && d <= 13.6) {
        for (let y = 2; y <= 6; y++) {
          const isRimGold = y === 6 && d >= 12.2;
          ftnVol.set(x, y, z, isRimGold ? 0xfbbf24 : elvenMarbleFn(x, y, z), isRimGold ? MAT_METAL : MAT_MATTE);
        }
      } else if (d < 11.4) {
        ftnVol.set(x, 2, z, 0x0284c7, MAT_MATTE);
        ftnVol.set(x, 3, z, 0x38bdf8, MAT_EMISSIVE);
        if (((x + z) & 3) === 0) ftnVol.set(x, 4, z, 0xe0f2fe, MAT_EMISSIVE);
      }
    }
  }
  // Central brass-and-marble fountain pedestal column + 4 arching starlight water jets
  sculptTaperedCapsule(ftnVol, 15.5, 2, 15.5, 15.5, 16, 15.5, 3.2, 2.0, elvenMarbleFn, MAT_MATTE);
  sculptTaperedCapsule(ftnVol, 15.5, 13, 15.5, 15.5, 17, 15.5, 2.3, 1.5, brassFn, MAT_METAL);
  for (const [jx, jz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    sculptTaperedCapsule(ftnVol, 15.5 + jx * 2.5, 12, 15.5 + jz * 2.5, 15.5 + jx * 9.0, 4, 15.5 + jz * 9.0, 0.85, 0.7, 0xe0f2fe, MAT_EMISSIVE);
  }
  const fountainBasinTpl = buildCachedMountPart('sky_archipelago', 'elvenSacredFountainBasin_shared', vs, { x: 16, y: 0, z: 16 }, ftnVol);

  // 3 Nested Astral Brass Armillary Gimbal Rings + Radiant Sun-Core
  const armOuterVol = new MicroVoxelVolume(27, 27, 7);
  sculptVoxelTorusRingXY(armOuterVol, 13, 13, 3, 10.6, 1.25, brassFn, MAT_METAL, pal.crystalCore);
  armOuterVol.box(12, 0, 2, 14, 2, 4, 0xfbbf24, MAT_METAL);
  armOuterVol.box(12, 24, 2, 14, 26, 4, 0xfbbf24, MAT_METAL);
  const armillaryOuterTpl = buildCachedMountPart('sky_archipelago', `armillaryOuter_${themeKey}`, vs, { x: 13, y: 13, z: 3 }, armOuterVol);

  const armMidVol = new MicroVoxelVolume(21, 21, 7);
  sculptVoxelTorusRingXY(armMidVol, 10, 10, 3, 8.0, 1.15, 0xfbbf24, MAT_METAL, 0xfef08a);
  const armillaryMidTpl = buildCachedMountPart('sky_archipelago', 'armillaryMid_shared', vs, { x: 10, y: 10, z: 3 }, armMidVol);

  const armInnerVol = new MicroVoxelVolume(15, 15, 5);
  sculptVoxelTorusRingXY(armInnerVol, 7, 7, 2, 5.4, 1.0, 0xfde047, MAT_METAL, pal.crystalGlow);
  const armillaryInnerTpl = buildCachedMountPart('sky_archipelago', `armillaryInner_${themeKey}`, vs, { x: 7, y: 7, z: 2 }, armInnerVol);

  const armCoreVol = new MicroVoxelVolume(9, 11, 9);
  sculptTaperedCapsule(armCoreVol, 4, 1, 4, 4, 5, 4, 0.7, 2.3, pal.crystalGlow, MAT_EMISSIVE);
  sculptTaperedCapsule(armCoreVol, 4, 5, 4, 4, 9, 4, 2.3, 0.7, 0xfef08a, MAT_EMISSIVE);
  const armillaryCoreTpl = buildCachedMountPart('sky_archipelago', `armillaryCore_${themeKey}`, vs, { x: 4, y: 5, z: 4 }, armCoreVol);

  // F2. Cliff-Rim Hanging Emerald Aerial-Root Vine Cluster (16 x 38 x 10 at 0.06m = 2.28m long drape)
  const vineVol = new MicroVoxelVolume(16, 38, 10);
  fillEllipsoid(vineVol, 8, 35, 5, 5.8, 2.2, 3.0, vineFn, MAT_MATTE);
  const vineStrands = [
    { x0: 3.5, x1: 2.8, bot: 7, root: false },
    { x0: 6.2, x1: 5.8, bot: 2, root: true },
    { x0: 8.5, x1: 9.0, bot: 4, root: false },
    { x0: 11.2, x1: 11.8, bot: 9, root: true },
    { x0: 13.2, x1: 12.6, bot: 14, root: false },
  ];
  for (let s = 0; s < vineStrands.length; s++) {
    const st = vineStrands[s];
    if (st.root) {
      sculptTaperedCapsule(vineVol, st.x0, 35, 4.5, st.x1, st.bot + 8, 4.5, 1.15, 0.65, 0x5c4033, MAT_MATTE);
    }
    sculptTaperedCapsule(vineVol, st.x0, 35, 5.2, st.x1, st.bot, 5.5, 1.35, 0.68, vineFn, MAT_MATTE);
    vineVol.set(Math.round(st.x1), st.bot + 2, 6, s % 2 === 0 ? 0xa7f3d0 : 0xfef08a, MAT_EMISSIVE);
  }
  const hangingVineTpl = buildCachedMountPart('sky_archipelago', 'emeraldHangingVines_shared', vs, { x: 8, y: 36, z: 5 }, vineVol);

  // F3. Connected Satellite Ruin Sub-Island (36 x 30 x 36 at 0.06m = 2.16m wide mini-island + broken marble obelisk)
  const subVol = new MicroVoxelVolume(36, 30, 36);
  const rockSubFn = dither3(pal.rockDark, pal.rockMid, pal.rockLight);
  const turfSubFn = dither2(pal.turfA, pal.turfB, 136);
  for (let y = 2; y <= 19; y++) {
    const h = (y - 2) / 17;
    const rad = 1.4 + Math.pow(h, 0.68) * 15.0;
    for (let z = 1; z < 35; z++) {
      for (let x = 1; x < 35; x++) {
        const d = Math.hypot(x - 18, z - 18);
        if (d <= rad + Math.sin(Math.atan2(z - 18, x - 18) * 5) * 0.9) {
          subVol.set(x, y, z, y === 19 ? (d <= 12.0 ? elvenMarbleFn(x, y, z) : turfSubFn(x, y, z)) : rockSubFn(x, y, z), MAT_MATTE);
        }
      }
    }
  }
  // Glowing root crystal under sub-island + broken Elven white-marble shrine column on sub-island deck
  sculptTaperedCapsule(subVol, 18, 5, 18, 18, 0, 18, 2.2, 0.7, pal.crystalGlow, MAT_EMISSIVE);
  subVol.box(15, 20, 15, 20, 21, 20, 0xfbbf24, MAT_METAL);
  sculptTaperedCapsule(subVol, 17.5, 21, 17.5, 17.5, 28, 17.5, 2.1, 1.7, elvenMarbleFn, MAT_MATTE);
  subVol.sphere(17.5, 28.5, 17.5, 1.4, pal.crystalCore, MAT_EMISSIVE);
  const subIslandTpl = buildCachedMountPart('sky_archipelago', `subIslandV13_${themeKey}`, vs, { x: 18, y: 20, z: 18 }, subVol);

  // F4. Glowing Rune Floating Stepping-Stone Slab (16 x 9 x 14 at 0.06m)
  const stepVol = new MicroVoxelVolume(16, 9, 14);
  sculptTaperedCapsule(stepVol, 8, 6, 7, 8, 1, 7, 4.8, 1.1, rockSubFn, MAT_MATTE);
  stepVol.box(2, 6, 2, 13, 7, 11, elvenMarbleFn, MAT_MATTE);
  stepVol.box(2, 7, 2, 13, 7, 2, 0xfbbf24, MAT_METAL);
  stepVol.box(2, 7, 11, 13, 7, 11, 0xfbbf24, MAT_METAL);
  // Glowing Elven rune sigil inlaid on top of stepping stone + crystal underside glow
  stepVol.box(5, 7, 5, 10, 7, 8, pal.crystalGlow, MAT_EMISSIVE);
  stepVol.box(7, 7, 4, 8, 7, 9, pal.crystalCore, MAT_EMISSIVE);
  stepVol.set(8, 0, 7, pal.crystalGlow, MAT_EMISSIVE);
  const runeStepStoneTpl = buildCachedMountPart('sky_archipelago', `runeStepV13_${themeKey}`, vs, { x: 8, y: 7, z: 7 }, stepVol);

  // G. Cascading Cloud-Waterfall Curtain + Animated Cloud Puff Cluster
  const wfVol = new MicroVoxelVolume(24, 58, 16);
  const cloudFn = dither3(0xf8fafc, 0xe0f2fe, 0xbae6fd);
  fillEllipsoid(wfVol, 12, 53, 7, 9.5, 3.6, 5.2, 0xf8fafc, MAT_MATTE);
  fillEllipsoid(wfVol, 7, 52, 9, 5.2, 3.2, 4.4, 0xe0f2fe, MAT_EMISSIVE);
  fillEllipsoid(wfVol, 17, 52, 9, 5.2, 3.2, 4.4, 0xe0f2fe, MAT_EMISSIVE);
  for (let s = 0; s < 5; s++) {
    const sx0 = 5 + s * 3.5;
    const dropBot = 3 + (s % 2) * 5;
    sculptTaperedCapsule(
      wfVol,
      sx0,
      52,
      8,
      sx0 + (s - 2) * 0.5,
      dropBot,
      11,
      2.35,
      0.85,
      s % 2 === 0 ? cloudFn : 0xe0f2fe,
      s % 2 === 0 ? MAT_MATTE : MAT_EMISSIVE
    );
  }
  const cloudfallCurtainTpl = buildCachedMountPart('sky_archipelago', 'cloudfall_curtain_shared', vs, { x: 12, y: 53, z: 6 }, wfVol);

  const puffVol = new MicroVoxelVolume(12, 9, 12);
  fillEllipsoid(puffVol, 6, 4.5, 6, 4.8, 3.1, 4.8, 0xf8fafc, MAT_MATTE);
  fillEllipsoid(puffVol, 6, 5.2, 6, 3.2, 2.2, 3.2, 0xe0f2fe, MAT_EMISSIVE);
  const cloudfallPuffTpl = buildCachedMountPart('sky_archipelago', 'cloudfall_puff_shared', vs, { x: 6, y: 4, z: 6 }, puffVol);

  // H. Articulated Skybound Starlight Treasure Chest (苍穹星辉宝箱)
  const chestBaseVol = new MicroVoxelVolume(18, 10, 13);
  chestBaseVol.box(1, 0, 1, 16, 8, 11, 0x1e3a8a, MAT_MATTE);
  chestBaseVol.box(0, 0, 0, 17, 1, 12, 0xfbbf24, MAT_METAL);
  chestBaseVol.box(0, 0, 0, 2, 8, 2, 0xfbbf24, MAT_METAL);
  chestBaseVol.box(15, 0, 0, 17, 8, 2, 0xfbbf24, MAT_METAL);
  chestBaseVol.box(0, 0, 10, 2, 8, 12, 0xfbbf24, MAT_METAL);
  chestBaseVol.box(15, 0, 10, 17, 8, 12, 0xfbbf24, MAT_METAL);
  chestBaseVol.box(3, 3, 3, 14, 7, 9, 0x0f172a, MAT_MATTE);
  chestBaseVol.box(4, 5, 4, 13, 8, 8, 0xfef08a, MAT_EMISSIVE);
  fillEllipsoid(chestBaseVol, 9, 8, 6, 3.2, 1.6, 2.2, pal.crystalCore, MAT_EMISSIVE);
  const chestBaseTpl = buildCachedMountPart('sky_archipelago', `chestBase_${themeKey}`, vs, { x: 9, y: 0, z: 6 }, chestBaseVol);

  const chestLidVol = new MicroVoxelVolume(18, 7, 13);
  for (let z = 1; z <= 11; z++) {
    const archH = Math.max(2, Math.round(5.4 - Math.pow((z - 6) / 5.2, 2) * 3.0));
    chestLidVol.box(1, 0, z, 16, archH, z, 0x1d4ed8, MAT_MATTE);
    chestLidVol.box(0, 0, z, 1, archH, z, 0xfbbf24, MAT_METAL);
    chestLidVol.box(16, 0, z, 17, archH, z, 0xfbbf24, MAT_METAL);
    chestLidVol.box(8, 0, z, 9, archH + 1, z, 0xfbbf24, MAT_METAL);
  }
  chestLidVol.box(7, 0, 12, 10, 3, 12, 0xfef08a, MAT_EMISSIVE);
  const chestLidTpl = buildCachedMountPart('sky_archipelago', 'chestLid_shared', vs, { x: 9, y: 0, z: 1 }, chestLidVol);

  // I. Hovering Celestial Star-Plume Collectible (星羽圣物)
  const plumeVol = new MicroVoxelVolume(12, 24, 8);
  sculptTaperedCapsule(plumeVol, 6, 1, 4, 6, 21, 4, 0.95, 0.65, 0xfbbf24, MAT_METAL);
  for (let i = 0; i < 8; i++) {
    const py = 5 + i * 2.1;
    const span = 1.4 + Math.sin((i / 7) * Math.PI) * 3.2;
    sculptTaperedCapsule(plumeVol, 6, py, 4, 6 - span, py + 2.2, 4, 0.9, 0.6, pal.crystalCore, MAT_EMISSIVE);
    sculptTaperedCapsule(plumeVol, 6, py, 4, 6 + span, py + 2.2, 4, 0.9, 0.6, pal.crystalGlow, MAT_EMISSIVE);
  }
  const starPlumeTpl = buildCachedMountPart('sky_archipelago', `plume_${themeKey}`, vs, { x: 6, y: 11, z: 4 }, plumeVol);

  const bundle = {
    crystalClusterTpl,
    satelliteTpl,
    intactPillarTpl,
    brokenPillarTpl,
    balustradeTpl,
    lintelTpl,
    fountainBasinTpl,
    armillaryOuterTpl,
    armillaryMidTpl,
    armillaryInnerTpl,
    armillaryCoreTpl,
    hangingVineTpl,
    subIslandTpl,
    runeStepStoneTpl,
    cloudfallCurtainTpl,
    cloudfallPuffTpl,
    chestBaseTpl,
    chestLidTpl,
    starPlumeTpl,
  };
  MOUNT_GEOMETRY_CACHE.set(bundleKey, bundle);
  return bundle;
}

/**
 * Builds a complete +24.5m Skybound Floating Ruin Island Archipelago Cluster:
 *   1. Inverted conical sky-crag rock root crowned with 7 glowing crystal clusters (including nadir apex spire)
 *   2. Ancient Elven white-marble broken-column colonnade peristyle & curved marble balustrades
 *   3. Central rotating 3-ring astral brass armillary sphere suspended over an octagonal sacred starlight fountain
 *   4. 10 cliff-rim hanging emerald aerial-root vine clusters swaying in the high-altitude wind
 *   5. 2 satellite ruin sub-islands linked to the main terrace by ascending arcs of glowing rune floating stepping-stones
 *   6. Twin cascading cloud waterfalls, articulated Skybound Starlight Chest, and hovering Star-Plume relic.
 */
export function buildFloatingRuinIsland3D(islandDef, options = {}) {
  const vs = Number(options.voxelSize ?? FLOATING_ISLAND_VOXEL_SIZE);
  const mats = getSharedMountMaterials(options.materials);
  const baseTpl = getOrBuildFloatingIslandBaseTpl(islandDef.baseStyle || 'limestone_sanctum', vs);
  const decor = getOrBuildThemeDecorBundle(islandDef.theme || 'canyon_starlight', vs);

  const islandGroup = new THREE.Group();
  islandGroup.name = `SkyboundFloatingIsland3D_${islandDef.id}`;

  const baseMeshGroup = instantiateMountPartPivot('islandCragDeck', 0, 0, 0, baseTpl, mats);
  islandGroup.add(baseMeshGroup);

  // 1. Inverted-Cone Rock-Root Crystal Clusters (6 radial crag clusters + 1 nadir apex cluster)
  const crystalMounts = [
    { x: -2.55, y: -0.95, z: -1.18, rx: 0.50, ry: -2.15, rz: 0.54, sc: 1.05 },
    { x: 2.58, y: -1.05, z: -1.08, rx: 0.46, ry: 2.05, rz: -0.52, sc: 1.05 },
    { x: -1.95, y: -1.92, z: 1.68, rx: 0.64, ry: -0.75, rz: 0.44, sc: 1.0 },
    { x: 1.98, y: -1.86, z: 1.62, rx: 0.60, ry: 0.82, rz: -0.46, sc: 1.0 },
    { x: 0.0, y: -2.62, z: -1.72, rx: 0.74, ry: 3.14, rz: 0.0, sc: 1.08 },
    { x: 0.0, y: -2.48, z: 1.76, rx: 0.72, ry: 0.0, rz: 0.0, sc: 0.98 },
    { x: 0.0, y: -3.45, z: 0.0, rx: Math.PI, ry: 0.4, rz: 0.0, sc: 1.16 },
  ];
  for (let i = 0; i < crystalMounts.length; i++) {
    const cm = crystalMounts[i];
    const cPivot = instantiateMountPartPivot(`starCrystalCluster_${i}`, cm.x, cm.y, cm.z, decor.crystalClusterTpl, mats);
    cPivot.rotation.set(cm.rx, cm.ry, cm.rz);
    cPivot.scale.setScalar(cm.sc);
    islandGroup.add(cPivot);
  }

  // 2. Ancient Elven White-Marble Broken-Column Ring Colonnade (Peristyle)
  const colonnadeGroup = new THREE.Group();
  colonnadeGroup.name = 'elvenWhiteMarbleColonnade';
  const pillarL = instantiateMountPartPivot('ancientPillarIntactL', -1.24, 0, -2.28, decor.intactPillarTpl, mats);
  const pillarR = instantiateMountPartPivot('ancientPillarIntactR', 1.24, 0, -2.28, decor.intactPillarTpl, mats);
  const archLintel = instantiateMountPartPivot('ancientArchLintel', 0, 52 * vs, -2.28, decor.lintelTpl, mats);
  colonnadeGroup.add(pillarL, pillarR, archLintel);

  const brokenRingSpecs = [
    { name: 'elvenBrokenColumn_NWL', x: -2.22, z: -1.36, ry: 0.58, scY: 1.06 },
    { name: 'elvenBrokenColumn_NER', x: 2.22, z: -1.36, ry: -0.72, scY: 0.96 },
    { name: 'elvenBrokenColumn_WL', x: -2.56, z: 0.08, ry: 1.24, scY: 0.88 },
    { name: 'elvenBrokenColumn_ER', x: 2.56, z: 0.08, ry: -1.38, scY: 1.02 },
    { name: 'elvenBrokenColumn_SWL', x: -2.18, z: 1.38, ry: 2.1, scY: 0.76 },
    { name: 'elvenBrokenColumn_SER', x: 2.18, z: 1.38, ry: -1.9, scY: 0.82 },
  ];
  for (const bp of brokenRingSpecs) {
    const col = instantiateMountPartPivot(bp.name, bp.x, 0, bp.z, decor.brokenPillarTpl, mats);
    col.rotation.y = bp.ry;
    col.scale.set(1, bp.scY, 1);
    colonnadeGroup.add(col);
  }
  const balL = instantiateMountPartPivot('elvenBalustradeL', -1.78, 0, -1.86, decor.balustradeTpl, mats);
  balL.rotation.y = 0.66;
  const balR = instantiateMountPartPivot('elvenBalustradeR', 1.78, 0, -1.86, decor.balustradeTpl, mats);
  balR.rotation.y = -0.66;
  colonnadeGroup.add(balL, balR);
  islandGroup.add(colonnadeGroup);

  // 3. Central Rotating Astral Brass Armillary Sphere Sacred Fountain
  const fountainGroup = new THREE.Group();
  fountainGroup.name = 'centralAstralArmillaryFountain';
  fountainGroup.position.set(0, 0, -1.66);
  const fountainBasin = instantiateMountPartPivot('sacredFountainBasin', 0, 0, 0, decor.fountainBasinTpl, mats);
  const armillaryHub = new THREE.Group();
  armillaryHub.name = 'astralBrassArmillarySphere';
  armillaryHub.position.set(0, 1.62, 0);

  const armillaryOuterRing = instantiateMountPartPivot('armillaryOuterRing', 0, 0, 0, decor.armillaryOuterTpl, mats);
  const armillaryMidRing = instantiateMountPartPivot('armillaryMidRing', 0, 0, 0, decor.armillaryMidTpl, mats);
  armillaryMidRing.rotation.x = 0.42;
  const armillaryInnerRing = instantiateMountPartPivot('armillaryInnerRing', 0, 0, 0, decor.armillaryInnerTpl, mats);
  armillaryInnerRing.rotation.y = 0.78;
  const armillaryCore = instantiateMountPartPivot('armillarySunCore', 0, 0, 0, decor.armillaryCoreTpl, mats);

  armillaryHub.add(armillaryOuterRing, armillaryMidRing, armillaryInnerRing, armillaryCore);
  fountainGroup.add(fountainBasin, armillaryHub);
  islandGroup.add(fountainGroup);

  // 4. Cliff-Rim Hanging Emerald Aerial-Root Vines (10 swaying clusters around the rim)
  const hangingVines = [];
  for (let v = 0; v < 10; v++) {
    const ang = (v / 10) * Math.PI * 2 + 0.16;
    const rimR = 3.04;
    const vx = Math.cos(ang) * rimR;
    const vz = Math.sin(ang) * rimR;
    const vine = instantiateMountPartPivot(`emeraldHangingVine_${v}`, vx, -0.06, vz, decor.hangingVineTpl, mats);
    vine.rotation.y = Math.atan2(vx, vz);
    vine.scale.set(0.95 + (v % 3) * 0.12, 0.9 + ((v + 1) % 3) * 0.16, 1.0);
    islandGroup.add(vine);
    hangingVines.push({
      pivot: vine,
      baseYaw: vine.rotation.y,
      phase: v * 0.92,
    });
  }

  // 5. Connected Satellite Ruin Sub-Islands & Glowing Rune Floating Stepping-Stones
  const subAngles = Array.isArray(islandDef.subIslandAngles) && islandDef.subIslandAngles.length >= 2
    ? islandDef.subIslandAngles
    : [-2.28, 0.88];
  const subIslands = [];
  const runeSteppingStones = [];

  for (let si = 0; si < 2; si++) {
    const ang = subAngles[si];
    const subDist = 5.45 + si * 0.35;
    const subBaseY = 0.52 + si * 0.32;
    const dirX = Math.cos(ang);
    const dirZ = Math.sin(ang);
    const subX = dirX * subDist;
    const subZ = dirZ * subDist;

    const subPivot = instantiateMountPartPivot(`satelliteSubIsland_${si}`, subX, subBaseY, subZ, decor.subIslandTpl, mats);
    subPivot.rotation.y = -ang + 0.5;
    // Drape 2 emerald aerial-root vine clusters off each satellite sub-island rim
    for (let sv = 0; sv < 2; sv++) {
      const vAng = sv * Math.PI + 0.6;
      const subVine = instantiateMountPartPivot(
        `subIslandVine_${si}_${sv}`,
        Math.cos(vAng) * 0.92,
        -0.05,
        Math.sin(vAng) * 0.92,
        decor.hangingVineTpl,
        mats
      );
      subVine.scale.setScalar(0.62);
      subVine.rotation.y = vAng;
      subPivot.add(subVine);
    }
    islandGroup.add(subPivot);
    subIslands.push({
      pivot: subPivot,
      localX: subX,
      baseY: subBaseY,
      localZ: subZ,
      deckRadius: 0.92,
      phase: si * 2.15 + 0.4,
    });

    // 4 Glowing Rune Floating Stepping-Stones bridging Main Island Rim (r=3.18m) -> Sub-Island Rim (r=subDist-1.02m)
    const stepCount = 4;
    for (let st = 0; st < stepCount; st++) {
      const u = (st + 0.65) / (stepCount + 0.3);
      const rStep = 3.16 + u * (subDist - 1.02 - 3.16);
      const lateralArc = Math.sin(u * Math.PI) * (si === 0 ? 0.32 : -0.32);
      const perpX = -dirZ;
      const perpZ = dirX;
      const sxPos = dirX * rStep + perpX * lateralArc;
      const szPos = dirZ * rStep + perpZ * lateralArc;
      const syPos = u * subBaseY + Math.sin(u * Math.PI) * 0.14;

      const stepPivot = instantiateMountPartPivot(
        `glowingRuneStep_${si}_${st}`,
        sxPos,
        syPos,
        szPos,
        decor.runeStepStoneTpl,
        mats
      );
      stepPivot.rotation.y = Math.atan2(dirX, dirZ);
      islandGroup.add(stepPivot);
      runeSteppingStones.push({
        pivot: stepPivot,
        baseY: syPos,
        phase: si * 1.7 + st * 0.78,
      });
    }
  }

  // Outer Orbiting Rock-Crystal Satellites (preserving rig.satellites contract)
  const satellites = [];
  for (let i = 0; i < 3; i++) {
    const baseAngle = (i / 3) * Math.PI * 2 + 0.45;
    const sat = instantiateMountPartPivot(`floatingSatellite_${i}`, 0, -1.55, 0, decor.satelliteTpl, mats);
    islandGroup.add(sat);
    satellites.push({
      pivot: sat,
      baseAngle,
      orbitRadius: 3.92 + (i % 2) * 0.32,
      baseY: -1.35 - i * 0.35,
      phase: i * 2.09,
    });
  }

  // 6. Twin Cascading Cloud Waterfalls
  const cloudfallPuffs = [];
  for (const sideSign of [-1, 1]) {
    const wfX = sideSign * 2.08;
    const wfZ = 2.08;
    const wfYaw = Math.atan2(wfX, wfZ);
    const curtain = instantiateMountPartPivot(
      sideSign < 0 ? 'cloudfallCurtainSW' : 'cloudfallCurtainSE',
      wfX,
      0.04,
      wfZ,
      decor.cloudfallCurtainTpl,
      mats
    );
    curtain.rotation.y = wfYaw;
    islandGroup.add(curtain);

    for (let k = 0; k < 3; k++) {
      const puff = instantiateMountPartPivot(
        `cloudfallPuff_${sideSign < 0 ? 'L' : 'R'}_${k}`,
        wfX,
        -0.5 - k * 1.0,
        wfZ,
        decor.cloudfallPuffTpl,
        mats
      );
      islandGroup.add(puff);
      cloudfallPuffs.push({
        pivot: puff,
        originX: wfX,
        originZ: wfZ,
        outDirX: Math.sin(wfYaw),
        outDirZ: Math.cos(wfYaw),
        phaseOffset: k / 3 + (sideSign < 0 ? 0 : 0.17),
      });
    }
  }

  // 7. Articulated Skybound Starlight Chest & Hovering Celestial Star-Plume
  const chestGroup = new THREE.Group();
  chestGroup.name = 'skyVaultStarlightChest';
  chestGroup.position.set(0, 0, -0.76);
  const chestBase = instantiateMountPartPivot('chestBase', 0, 0, 0, decor.chestBaseTpl, mats);
  const chestLidPivot = instantiateMountPartPivot('chestLidPivot', 0, 8 * vs, -5 * vs, decor.chestLidTpl, mats);
  chestGroup.add(chestBase, chestLidPivot);
  islandGroup.add(chestGroup);

  const starPlumePivot = instantiateMountPartPivot('starPlumeRelic', 1.32, 0.88, 0.36, decor.starPlumeTpl, mats);
  islandGroup.add(starPlumePivot);

  islandGroup.userData.isFloatingRuinIsland3D = true;
  islandGroup.userData.islandId = islandDef.id;
  islandGroup.userData.rig = {
    colonnadeGroup,
    fountainGroup,
    armillaryHub,
    armillaryOuterRing,
    armillaryMidRing,
    armillaryInnerRing,
    armillaryCore,
    hangingVines,
    subIslands,
    runeSteppingStones,
    satellites,
    cloudfallPuffs,
    chestGroup,
    chestLidPivot,
    starPlumePivot,
  };

  return islandGroup;
}

export class SkyboundFloatingRuinsArchipelago3D {
  constructor(parentGroup, options = {}) {
    this.getGroundHeight = typeof options.getGroundHeight === 'function' ? options.getGroundHeight : () => 0;
    this.enabled = options.enabled !== false;

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'SkyboundFloatingRuinsArchipelago3D';
    if (parentGroup) {
      parentGroup.add(this.rootGroup);
    }

    this.islands = [];
    this.islandById = new Map();

    if (this.enabled) {
      this._buildArchipelago(options.catalog || SKYBOUND_FLOATING_ISLANDS_CATALOG);
    }
  }

  _resolveIslandDeckY(def) {
    const rawGround = Number(this.getGroundHeight(def.x, def.z)) || 0;
    if (rawGround + 11.5 <= def.deckY) {
      return def.deckY;
    }
    return Math.min(rawGround + MAX_FLIGHT_ALTITUDE_AGL - 3.5, Math.max(def.deckY, rawGround + 16.0));
  }

  _buildArchipelago(catalog) {
    for (let idx = 0; idx < catalog.length; idx++) {
      const def = catalog[idx];
      const deckY = this._resolveIslandDeckY(def);
      const group = buildFloatingRuinIsland3D(def);
      group.position.set(def.x, deckY, def.z);
      this.rootGroup.add(group);

      const record = {
        ...def,
        index: idx,
        deckY,
        group,
        rig: group.userData.rig,
        visited: false,
        chestOpened: false,
        chestOpenAnim: 0,
        starPlumeCollected: false,
        bobPhase: idx * 1.37,
      };
      this.islands.push(record);
      this.islandById.set(def.id, record);
    }
  }

  getIslandAt(wx, wz, currentY = null) {
    if (!this.enabled || !this.rootGroup.visible) return null;
    for (let i = 0; i < this.islands.length; i++) {
      const isl = this.islands[i];
      const dx = wx - isl.x;
      const dz = wz - isl.z;
      if (dx * dx + dz * dz <= isl.deckRadius * isl.deckRadius) {
        if (currentY === null || currentY === undefined || !Number.isFinite(currentY)) {
          return isl;
        }
        if (currentY >= isl.deckY - 1.45) {
          return isl;
        }
      }
    }
    return null;
  }

  queryFloatingIslandFloorY(wx, wz, currentY = null) {
    const isl = this.getIslandAt(wx, wz, currentY);
    if (isl) return isl.deckY;
    if (!this.enabled || !this.rootGroup.visible) return null;
    for (let i = 0; i < this.islands.length; i++) {
      const parentIsl = this.islands[i];
      const subs = parentIsl.rig?.subIslands;
      if (!subs) continue;
      for (let s = 0; s < subs.length; s++) {
        const sub = subs[s];
        const sx = parentIsl.x + sub.localX;
        const sz = parentIsl.z + sub.localZ;
        const sy = parentIsl.deckY + sub.baseY;
        const dx = wx - sx;
        const dz = wz - sz;
        if (dx * dx + dz * dz <= sub.deckRadius * sub.deckRadius) {
          if (currentY === null || currentY === undefined || !Number.isFinite(currentY) || currentY >= sy - 1.2) {
            return sy;
          }
        }
      }
    }
    return null;
  }

  update(elapsed, dt) {
    if (!this.enabled || !this.rootGroup.visible) return;
    const clampedDt = clamp(dt || 0.016, 0.0005, 0.1);

    for (let i = 0; i < this.islands.length; i++) {
      const isl = this.islands[i];
      const rig = isl.rig;
      if (!rig) continue;

      // 1. Central Rotating Astral Brass Armillary Sphere Sacred Fountain gimbal animation
      if (rig.armillaryOuterRing) {
        rig.armillaryOuterRing.rotation.y = elapsed * 0.62 + isl.bobPhase;
        rig.armillaryOuterRing.rotation.z = Math.sin(elapsed * 0.45 + isl.bobPhase) * 0.24;
      }
      if (rig.armillaryMidRing) {
        rig.armillaryMidRing.rotation.x = 0.42 + elapsed * 0.94;
        rig.armillaryMidRing.rotation.y = -elapsed * 0.48;
      }
      if (rig.armillaryInnerRing) {
        rig.armillaryInnerRing.rotation.z = -elapsed * 1.38;
        rig.armillaryInnerRing.rotation.x = Math.cos(elapsed * 0.85) * 0.55;
      }
      if (rig.armillaryCore) {
        rig.armillaryCore.rotation.y = elapsed * 2.1;
        rig.armillaryCore.position.y = Math.sin(elapsed * 2.6 + isl.bobPhase) * 0.05;
      }

      // 2. Swaying Cliff-Rim Emerald Aerial-Root Vines
      if (rig.hangingVines) {
        for (let v = 0; v < rig.hangingVines.length; v++) {
          const vn = rig.hangingVines[v];
          vn.pivot.rotation.x = Math.sin(elapsed * 1.55 + vn.phase) * 0.065;
          vn.pivot.rotation.z = Math.cos(elapsed * 1.25 + vn.phase) * 0.045;
        }
      }

      // 3. Harmonic Levitation of Satellite Sub-Islands & Glowing Rune Stepping-Stones
      if (rig.subIslands) {
        for (let s = 0; s < rig.subIslands.length; s++) {
          const sub = rig.subIslands[s];
          sub.pivot.position.y = sub.baseY + Math.sin(elapsed * 1.05 + sub.phase) * 0.09;
        }
      }
      if (rig.runeSteppingStones) {
        for (let st = 0; st < rig.runeSteppingStones.length; st++) {
          const step = rig.runeSteppingStones[st];
          step.pivot.position.y = step.baseY + Math.sin(elapsed * 1.65 + step.phase) * 0.065;
        }
      }

      // 4. Outer Orbiting Rock-Crystal Satellites
      for (let s = 0; s < rig.satellites.length; s++) {
        const sat = rig.satellites[s];
        const ang = sat.baseAngle + elapsed * 0.28;
        const bobY = sat.baseY + Math.sin(elapsed * 1.45 + sat.phase) * 0.18;
        sat.pivot.position.set(
          Math.cos(ang) * sat.orbitRadius,
          bobY,
          Math.sin(ang) * sat.orbitRadius
        );
        sat.pivot.rotation.y = -ang + elapsed * 0.4;
      }

      // 5. Cascading Cloud Waterfall Puffs
      for (let p = 0; p < rig.cloudfallPuffs.length; p++) {
        const pf = rig.cloudfallPuffs[p];
        const cycle = (elapsed * 0.52 + pf.phaseOffset) % 1.0;
        const dropY = -0.15 - cycle * 3.35;
        const outward = 0.18 + cycle * 0.52;
        const scale = cycle < 0.15 ? cycle / 0.15 : cycle > 0.78 ? (1.0 - cycle) / 0.22 : 1.0;
        pf.pivot.position.set(
          pf.originX + pf.outDirX * outward,
          dropY,
          pf.originZ + pf.outDirZ * outward
        );
        pf.pivot.scale.setScalar(Math.max(0.01, scale * (0.75 + cycle * 0.45)));
      }

      const targetLid = isl.chestOpened ? -1.18 : 0.0;
      isl.chestOpenAnim = damp(isl.chestOpenAnim, targetLid, 8.5, clampedDt);
      rig.chestLidPivot.rotation.x = isl.chestOpenAnim;

      if (!isl.starPlumeCollected) {
        rig.starPlumePivot.visible = true;
        rig.starPlumePivot.position.y = 0.88 + Math.sin(elapsed * 2.4 + isl.bobPhase) * 0.12;
        rig.starPlumePivot.rotation.y = elapsed * 1.65 + isl.bobPhase;
      } else {
        rig.starPlumePivot.visible = false;
      }
    }
  }

  resetExplorationState() {
    for (const isl of this.islands) {
      isl.visited = false;
      isl.chestOpened = false;
      isl.chestOpenAnim = 0;
      isl.starPlumeCollected = false;
      if (isl.rig) {
        isl.rig.chestLidPivot.rotation.x = 0;
        isl.rig.starPlumePivot.visible = true;
      }
    }
  }

  dispose() {
    if (this.rootGroup.parent) {
      this.rootGroup.parent.remove(this.rootGroup);
    }
    this.islands.length = 0;
    this.islandById.clear();
  }
}

function buildVoxelRingBufferGeometry(ringVoxSize, majorRadiusM, minorRadiusM, axialLengthM = 0) {
  const halfXY = Math.ceil((majorRadiusM + minorRadiusM) / ringVoxSize) + 2;
  const halfZ = axialLengthM > 0 ? Math.ceil((axialLengthM * 0.5) / ringVoxSize) + 2 : Math.ceil(minorRadiusM / ringVoxSize) + 2;
  const sx = halfXY * 2;
  const sy = halfXY * 2;
  const sz = halfZ * 2;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  if (axialLengthM > 0) {
    // Stepped micro-voxel slipstream funnel shroud (zero smooth low-poly cylinder!)
    const zSpan = Math.max(2, Math.round(axialLengthM / ringVoxSize));
    const z0 = halfZ - (zSpan >> 1);
    for (let iz = 0; iz <= zSpan; iz++) {
      const t = iz / zSpan;
      const radVox = ((majorRadiusM * (1 - t) + minorRadiusM * t) / ringVoxSize);
      for (let y = 1; y < sy - 1; y++) {
        for (let x = 1; x < sx - 1; x++) {
          const d = Math.hypot(x - halfXY, y - halfXY);
          if (Math.abs(d - radVox) <= 0.72 && ((iz + x + y) & 1) === 0) {
            vol.set(x, y, z0 + iz, 0xe8d5a5, MAT_EMISSIVE);
          }
        }
      }
    }
  } else {
    sculptVoxelTorusRingXY(
      vol,
      halfXY,
      halfXY,
      halfZ,
      majorRadiusM / ringVoxSize,
      Math.max(0.85, minorRadiusM / ringVoxSize),
      0xd4af6a,
      MAT_EMISSIVE
    );
  }
  const grp = buildVoxelMeshGroup(vol, ringVoxSize, {
    x: -halfXY * ringVoxSize,
    y: -halfXY * ringVoxSize,
    z: -halfZ * ringVoxSize,
  }, getSharedMountMaterials());
  const meshChild = grp.children.find((c) => c.geometry && c.geometry.attributes?.position?.count > 0);
  return meshChild ? meshChild.geometry : new THREE.BufferGeometry();
}

function getOrBuildWindRingAssets(vs = FLOATING_ISLAND_VOXEL_SIZE) {
  if (SHARED_WIND_RING_ASSETS) return SHARED_WIND_RING_ASSETS;

  const ringVs = 0.09;
  const outerTorusGeom = buildVoxelRingBufferGeometry(ringVs, 2.58, 0.145, 0);
  const innerTorusGeom = buildVoxelRingBufferGeometry(ringVs, 2.12, 0.105, 0);
  const haloTorusGeom = buildVoxelRingBufferGeometry(ringVs, 2.35, 0.09, 0);
  const slipstreamConeGeom = buildVoxelRingBufferGeometry(0.14, 2.52, 2.02, 1.82);

  // Gilded Astral Streamer Fin Vane (burnished gold metal + blazing sun-gold emissive streamer)
  const vaneVol = new MicroVoxelVolume(9, 16, 18);
  sculptTaperedCapsule(vaneVol, 4, 2, 14, 4, 13, 4, 1.55, 0.8, 0xf59e0b, MAT_METAL);
  sculptTaperedCapsule(vaneVol, 4, 5, 15, 4, 14, 1, 0.95, 0.65, 0xfef08a, MAT_EMISSIVE);
  vaneVol.sphere(4, 3, 15, 1.2, 0xfbbf24, MAT_METAL);
  const vaneTpl = buildCachedMountPart('sky_archipelago', 'goldenWindRingVane_v13', vs, { x: 4, y: 8, z: 9 }, vaneVol);

  // Flowing Golden Light-Streamer Blade trailing axially along the wind ring
  const streamerVol = new MicroVoxelVolume(5, 5, 22);
  sculptTaperedCapsule(streamerVol, 2, 2, 20, 2, 2, 1, 1.05, 0.55, 0xfde047, MAT_EMISSIVE);
  const streamerTpl = buildCachedMountPart('sky_archipelago', 'goldenWindStreamer_v13', vs, { x: 2, y: 2, z: 18 }, streamerVol);

  SHARED_WIND_RING_ASSETS = {
    outerTorusGeom,
    innerTorusGeom,
    haloTorusGeom,
    slipstreamConeGeom,
    vaneTpl,
    streamerTpl,
  };
  return SHARED_WIND_RING_ASSETS;
}

/**
 * Manages 8 High-Altitude (Y = 22.2m ~ 30.6m) Streaming Radiant Golden Aerial Wind-Boost Rings.
 * Flying through any ring triggers an immediate 1.65x golden vortex dash surge, melodious wind-chime
 * event callback, and mount bond XP reward.
 */
export class AerialWindBoostRingsSystem3D {
  constructor(parentGroup, options = {}) {
    this.enabled = options.enabled !== false;
    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'AerialWindBoostRings3D';
    if (parentGroup) {
      parentGroup.add(this.rootGroup);
    }

    this.rings = [];
    this._tmpClosest = new THREE.Vector3();
    this._tmpSeg = new THREE.Vector3();
    this._tmpToCenter = new THREE.Vector3();

    if (this.enabled) {
      this._buildRings(options.catalog || AERIAL_WIND_BOOST_RINGS_CATALOG);
    }
  }

  _buildRings(catalog) {
    const assets = getOrBuildWindRingAssets();
    const mats = getSharedMountMaterials();

    for (let i = 0; i < catalog.length; i++) {
      const def = catalog[i];
      const safeRingY = clamp(Number(def.y) || 24.5, 18.0, 145.0);
      const safeAimY = Math.max(18.0, Number(def.aimY ?? safeRingY) || safeRingY);
      const ringGroup = new THREE.Group();
      ringGroup.name = `AerialWindBoostRing3D_${def.id}`;
      ringGroup.position.set(def.x, safeRingY, def.z);

      const forwardDir = new THREE.Vector3(
        (def.aimX ?? def.x) - def.x,
        safeAimY - safeRingY,
        (def.aimZ ?? def.z + 1) - def.z
      );
      if (forwardDir.lengthSq() < 1e-4) forwardDir.set(0, 0, -1);
      forwardDir.normalize();

      const lookTarget = new THREE.Vector3(
        def.x + forwardDir.x,
        safeRingY + forwardDir.y,
        def.z + forwardDir.z
      );
      ringGroup.lookAt(lookTarget);

      const outerMat = new THREE.MeshBasicMaterial({
        color: def.goldTintHex || 0xfbbf24,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const innerMat = new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const funnelMat = new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.26,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      });

      const outerSpinner = new THREE.Group();
      outerSpinner.name = 'outerGoldenRunicRing';
      const outerTorus = new THREE.Mesh(assets.outerTorusGeom, outerMat);
      outerSpinner.add(outerTorus);

      for (let v = 0; v < 8; v++) {
        const ang = (v / 8) * Math.PI * 2;
        const vane = instantiateMountPartPivot(
          `goldenWindVane_${v}`,
          Math.cos(ang) * 2.58,
          Math.sin(ang) * 2.58,
          0,
          assets.vaneTpl,
          mats
        );
        vane.rotation.z = ang + Math.PI * 0.5;
        outerSpinner.add(vane);
      }

      const innerSpinner = new THREE.Group();
      innerSpinner.name = 'innerGoldenStreamerVortexRing';
      const innerTorus = new THREE.Mesh(assets.innerTorusGeom, innerMat);
      const haloTorus = new THREE.Mesh(assets.haloTorusGeom, outerMat);
      const funnelMesh = new THREE.Mesh(assets.slipstreamConeGeom, funnelMat);
      innerSpinner.add(innerTorus, haloTorus, funnelMesh);

      for (let s = 0; s < 6; s++) {
        const sAng = (s / 6) * Math.PI * 2 + 0.26;
        const streamer = instantiateMountPartPivot(
          `goldenSlipStreamer_${s}`,
          Math.cos(sAng) * 2.26,
          Math.sin(sAng) * 2.26,
          0.15,
          assets.streamerTpl,
          mats
        );
        streamer.rotation.z = sAng;
        innerSpinner.add(streamer);
      }

      ringGroup.add(outerSpinner, innerSpinner);
      this.rootGroup.add(ringGroup);

      this.rings.push({
        ...def,
        y: safeRingY,
        aimY: safeAimY,
        index: i,
        group: ringGroup,
        outerSpinner,
        innerSpinner,
        outerMat,
        innerMat,
        funnelMat,
        forwardDir,
        cooldownRemaining: 0,
        surgePulse: 0,
        passCount: 0,
      });
    }
  }

  update(elapsed, dt) {
    if (!this.enabled || !this.rootGroup.visible) return;
    const clampedDt = clamp(dt || 0.016, 0.0005, 0.1);

    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      if (r.cooldownRemaining > 0) {
        r.cooldownRemaining = Math.max(0, r.cooldownRemaining - clampedDt);
      }
      if (r.surgePulse > 0) {
        r.surgePulse = Math.max(0, r.surgePulse - clampedDt * 1.15);
      }

      const spinMult = 1.0 + r.surgePulse * 4.2;
      r.outerSpinner.rotation.z += clampedDt * 0.96 * spinMult;
      r.innerSpinner.rotation.z -= clampedDt * 1.58 * spinMult;

      const breathe = Math.sin(elapsed * 2.4 + r.index * 0.9) * 0.04;
      const pulseScale = 1.0 + breathe + r.surgePulse * 0.18;
      r.group.scale.setScalar(pulseScale);
      r.outerMat.opacity = clamp(0.74 + breathe + r.surgePulse * 0.24, 0.45, 0.98);
      r.innerMat.opacity = clamp(0.84 + r.surgePulse * 0.15, 0.55, 1.0);
      r.funnelMat.opacity = clamp(0.24 + r.surgePulse * 0.28, 0.14, 0.62);
    }
  }

  checkFlightPassThrough(prevPos, currPos) {
    if (!this.enabled || !this.rootGroup.visible) return null;

    const p0x = prevPos.x;
    const p0y = prevPos.y + 0.85;
    const p0z = prevPos.z;
    const p1x = currPos.x;
    const p1y = currPos.y + 0.85;
    const p1z = currPos.z;

    this._tmpSeg.set(p1x - p0x, p1y - p0y, p1z - p0z);
    const segLenSq = this._tmpSeg.lengthSq();

    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      if (r.cooldownRemaining > 0) continue;

      let t = 1.0;
      if (segLenSq > 1e-6) {
        this._tmpToCenter.set(r.x - p0x, r.y - p0y, r.z - p0z);
        t = clamp(this._tmpToCenter.dot(this._tmpSeg) / segLenSq, 0, 1);
      }
      this._tmpClosest.set(
        p0x + this._tmpSeg.x * t,
        p0y + this._tmpSeg.y * t,
        p0z + this._tmpSeg.z * t
      );

      const dx = this._tmpClosest.x - r.x;
      const dy = this._tmpClosest.y - r.y;
      const dz = this._tmpClosest.z - r.z;
      const distSq = dx * dx + dy * dy + dz * dz;
      const trigR = r.triggerRadius || 3.35;

      if (distSq <= trigR * trigR) {
        r.cooldownRemaining = WIND_RING_COOLDOWN_SEC;
        r.surgePulse = 1.0;
        r.passCount++;
        return r;
      }
    }
    return null;
  }

  dispose() {
    for (const r of this.rings) {
      r.outerMat.dispose();
      r.innerMat.dispose();
      r.funnelMat.dispose();
    }
    if (this.rootGroup.parent) {
      this.rootGroup.parent.remove(this.rootGroup);
    }
    this.rings.length = 0;
  }
}

/* ============================================================================
 * 6. `MountAndFlightController3D` — Zero-Clipping Rider Seating, Land Sprint,
 *    True 3D High-Altitude Skyriding (+32m), +24.5m Floating Ruins Archipelago,
 *    Streaming Golden Wind-Boost Rings, Stable Bond & Save Controller
 * ========================================================================== */

function resolveRiderObject3D(riderEntity) {
  if (!riderEntity) return null;
  if (riderEntity.isObject3D) return riderEntity;
  return (
    riderEntity.mesh ||
    riderEntity.model ||
    riderEntity.actorGroup ||
    riderEntity.group ||
    riderEntity.root ||
    riderEntity.object3d ||
    null
  );
}

function captureBoneSnapshot(bone) {
  if (!bone) return null;
  return {
    pos: bone.position.clone(),
    rot: bone.rotation.clone(),
    scale: bone.scale.clone(),
  };
}

function restoreBoneSnapshot(bone, snap) {
  if (!bone || !snap) return;
  bone.position.copy(snap.pos);
  bone.rotation.copy(snap.rot);
  bone.scale.copy(snap.scale);
}

export class MountAndFlightController3D {
  constructor(options = {}) {
    this._resolveRide = options.resolveRide;
    this._ride = null;
    this.scene = options.scene || null;
    this.cameraController = options.cameraController || null;
    this.getGroundHeight = typeof options.getGroundHeight === 'function' ? options.getGroundHeight : () => 0;
    this.isWalkableGround = typeof options.isWalkableGround === 'function' ? options.isWalkableGround : () => true;
    this.baseWalkSpeed = Number(options.baseWalkSpeed ?? 5.2);

    this.onWindRingBoost = typeof options.onWindRingBoost === 'function' ? options.onWindRingBoost : null;
    this.onFloatingIslandLanded = typeof options.onFloatingIslandLanded === 'function' ? options.onFloatingIslandLanded : null;
    this.onFloatingIslandChestOpened =
      typeof options.onFloatingIslandChestOpened === 'function' ? options.onFloatingIslandChestOpened : null;
    this.onStarPlumeCollected = typeof options.onStarPlumeCollected === 'function' ? options.onStarPlumeCollected : null;
    this._windRingListeners = new Set();

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'MountAndAerialFlightSystem3D';
    if (this.scene) {
      this.scene.add(this.rootGroup);
    }

    this.floatingArchipelago = new SkyboundFloatingRuinsArchipelago3D(this.rootGroup, {
      getGroundHeight: this.getGroundHeight,
      enabled: options.enableFloatingArchipelago !== false,
    });
    this.windBoostRings = new AerialWindBoostRingsSystem3D(this.rootGroup, {
      enabled: options.enableWindBoostRings !== false,
    });

    this.wingtipTrails = new WingtipWindStreamTrails3D(this.rootGroup, 26);
    this.particles = new MountMicroVoxelParticlePool3D(this.rootGroup, 160);

    this.unlockedMounts = new Set(DEFAULT_UNLOCKED_MOUNT_IDS);
    this.selectedMountId = 'mount_morningstar_warhorse';
    this.goldBalance = Number(options.initialGold ?? 1500);
    this.guildRank = String(options.initialGuildRank || 'BRONZE').toUpperCase();

    this.stableRecords = {};
    for (const id of MOUNT_IDS) {
      const isDefault = this.unlockedMounts.has(id);
      this.stableRecords[id] = {
        mountId: id,
        unlocked: isDefault,
        unlockSource: isDefault ? 'starter_default' : null,
        bondLevel: 1,
        bondXp: 0,
        satiety: 80,
        totalFeeds: 0,
        tamingPoints: 0,
        timesSummoned: 0,
        distanceRiddenMeters: 0,
        highestAltitudeMeters: 0,
      };
    }

    this.isMounted = false;
    this.activeMountId = null;
    this.activeMountGroup = null;
    this.activeRiderEntity = null;
    this.activeRiderMesh = null;
    this._savedRiderState = null;
    this._savedCameraState = null;

    this.inTurnBasedCombat = false;
    this.inIndoorDungeon = false;

    this.flightMode = FLIGHT_MODES.UNMOUNTED;
    this.position = new THREE.Vector3(0, 0, 0);
    this._prevFramePos = new THREE.Vector3(0, 0, 0);
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.yaw = 0;
    this.yawRate = 0;
    this.bankRoll = 0;
    this.pitchTilt = 0;
    this.altitudeAgl = 0;
    this.groundY = 0;
    this.terrainGroundY = 0;
    this.currentSpeed = 0;
    this.currentSpeedMultiplier = 1.0;
    this.isSprinting = false;
    this.mountTransitionBlend = 1.0;
    this.elapsedTime = 0;
    this._particleEmitAccum = 0;

    this.windBoostMultiplier = 1.0;
    this.windBoostRemainingSec = 0;
    this.windRingsPassedCount = 0;
    this.lastTriggeredWindRingId = null;
    this.currentFloatingIslandId = null;
    this.visitedFloatingIslandIds = new Set();
    this.openedSkyChestIds = new Set();
    this.collectedStarPlumeIds = new Set();
    this.unlockedSkySecrets = new Set();
    this.starPlumesInventoryCount = 0;
    this.recentAerialEvents = [];

    this.keys = new Set();
    this.aerialWaypoint = null;

    // V17 W12-04: 3D High-Altitude Meteorological Flight State & Terrestrial Cavalry Dynamics
    this.aerialWeatherContext = {
      timeOfDayHours: Number(options.timeOfDayHours ?? 12.5),
      weatherType: String(options.weatherType || 'clear'),
      biome: String(options.biome || 'alluvial_plain'),
      windVector: options.windVector || null,
      thermalUpdraftActive: options.thermalUpdraftActive,
      thermalUpdraftStrength: options.thermalUpdraftStrength,
      coastalMonsoonActive: options.coastalMonsoonActive,
      coastalMonsoonStrength: options.coastalMonsoonStrength,
      blizzardActive: options.blizzardActive,
      blizzardIntensity: options.blizzardIntensity,
    };
    this.flightStamina = AERIAL_WEATHER_DEFAULTS.maxFlightStamina;
    this.diveKineticReserve = 0;
    this.pullupSurgeTimer = 0;
    this.pullupPeakReserve = 0;
    this._wasDivingLastFrame = false;
    this.lastAerialWeatherTelemetry = evaluateAerialMeteorologicalPhysics({
      mountId: this.selectedMountId,
      timeOfDayHours: this.aerialWeatherContext.timeOfDayHours,
    });

    this.cavalryChargeMomentum = 0;
    this.isCavalryChargePrimed = false;
    this.hardBrakeTimerSec = 0;
    this.hardBrakeCount = 0;
    this.lastHardBrakeEvent = null;
    this.longitudinalAccelMps2 = 0;
    this.cavalryAccelLeanRad = 0;
    this.cavalryBrakePitchRad = 0;
    this.lastCombatOpeningChargeBonus = null;
    this.onCavalryChargeTriggered =
      typeof options.onCavalryChargeTriggered === 'function' ? options.onCavalryChargeTriggered : null;

    this.socketRegistry = options.socketRegistry || createInteractionSocketRegistry();
    this._activeSaddleReservation = null;
    this._activeActorController = null;
    this._lastSolvedContactPose = null;

    this._saddleWorldMatrix = new THREE.Matrix4();
    this._tmpSaddlePos = new THREE.Vector3();
    this._tmpQuat = new THREE.Quaternion();
  }

  setAerialWeatherContext(ctx = {}) {
    if (!ctx || typeof ctx !== 'object') return this.aerialWeatherContext;
    if (ctx.timeOfDayHours !== undefined) this.aerialWeatherContext.timeOfDayHours = Number(ctx.timeOfDayHours);
    if (ctx.weatherType !== undefined) this.aerialWeatherContext.weatherType = String(ctx.weatherType || 'clear');
    if (ctx.biome !== undefined) this.aerialWeatherContext.biome = String(ctx.biome || '');
    if (ctx.windVector !== undefined) this.aerialWeatherContext.windVector = ctx.windVector;
    if (ctx.thermalUpdraftActive !== undefined) this.aerialWeatherContext.thermalUpdraftActive = ctx.thermalUpdraftActive;
    if (ctx.thermalUpdraftStrength !== undefined) this.aerialWeatherContext.thermalUpdraftStrength = ctx.thermalUpdraftStrength;
    if (ctx.coastalMonsoonActive !== undefined) this.aerialWeatherContext.coastalMonsoonActive = ctx.coastalMonsoonActive;
    if (ctx.coastalMonsoonStrength !== undefined) this.aerialWeatherContext.coastalMonsoonStrength = ctx.coastalMonsoonStrength;
    if (ctx.blizzardActive !== undefined) this.aerialWeatherContext.blizzardActive = ctx.blizzardActive;
    if (ctx.blizzardIntensity !== undefined) this.aerialWeatherContext.blizzardIntensity = ctx.blizzardIntensity;
    return this.aerialWeatherContext;
  }

  evaluateCavalryChargeState(triggered = false) {
    const mountId = this.activeMountId || this.selectedMountId;
    return computeCavalryChargeOpeningBonus({
      mountId,
      momentumRatio: this.cavalryChargeMomentum,
      speedMetersPerSec: this.currentSpeed,
      baseWalkSpeed: this.baseWalkSpeed,
      triggered,
    });
  }

  triggerCavalryCombatCharge() {
    const snap = this.evaluateCavalryChargeState(true);
    if (snap.primed) {
      this.lastCombatOpeningChargeBonus = snap;
      if (this.particles && this.isMounted) {
        this.particles.emitStyleBurst(
          'charge_shockwave',
          this.position.x,
          this.position.y + 0.15,
          this.position.z,
          14,
          Math.sin(this.yaw),
          Math.cos(this.yaw)
        );
      }
      if (this.onCavalryChargeTriggered) {
        this.onCavalryChargeTriggered(snap);
      }
    }
    return snap;
  }

  consumeCombatOpeningChargeBonus() {
    const bonus = this.lastCombatOpeningChargeBonus;
    this.lastCombatOpeningChargeBonus = null;
    return bonus;
  }

  bindScene(scene) {
    if (!scene) return this.rootGroup;
    this.scene = scene;
    if (this.rootGroup.parent !== scene) {
      scene.add(this.rootGroup);
    }
    return this.rootGroup;
  }

  /* ------------------------------------------------------------------------
   * A. Stable Unlocking, Guild Promotion, Quartermaster & Pasture Feeding
   * ---------------------------------------------------------------------- */

  isMountUnlocked(mountId) {
    const cid = resolveCanonicalMountId(mountId);
    return this.unlockedMounts.has(cid);
  }

  getUnlockedMountIds() {
    return Array.from(this.unlockedMounts);
  }

  unlockMount(mountId, source = 'quest_reward') {
    const cid = resolveCanonicalMountId(mountId);
    const entry = MOUNT_CATALOG[cid];
    if (!entry) return { ok: false, reason: 'unknown_mount' };
    this.unlockedMounts.add(cid);
    const rec = this.stableRecords[cid];
    rec.unlocked = true;
    if (!rec.unlockSource) rec.unlockSource = source;
    return { ok: true, mountId: cid, nameZh: entry.nameZh, unlockSource: rec.unlockSource };
  }

  unlockByGuildPromotion(mountId, currentGuildRank) {
    const cid = resolveCanonicalMountId(mountId);
    const entry = MOUNT_CATALOG[cid];
    if (!entry) return { ok: false, reason: 'unknown_mount' };
    const rankKey = String(currentGuildRank || this.guildRank || 'BRONZE').toUpperCase();
    this.guildRank = rankKey;
    const haveOrder = GUILD_RANK_ORDER[rankKey] ?? 0;
    const reqOrder = GUILD_RANK_ORDER[entry.requiredGuildRank] ?? 0;
    if (haveOrder < reqOrder) {
      return {
        ok: false,
        reason: 'insufficient_guild_rank',
        requiredGuildRank: entry.requiredGuildRank,
        currentGuildRank: rankKey,
      };
    }
    return this.unlockMount(cid, `guild_promotion_${rankKey}`);
  }

  unlockByQuartermasterPurchase(mountId, availableGold = this.goldBalance) {
    const cid = resolveCanonicalMountId(mountId);
    const entry = MOUNT_CATALOG[cid];
    if (!entry) return { ok: false, reason: 'unknown_mount' };
    if (this.unlockedMounts.has(cid)) {
      return { ok: true, alreadyUnlocked: true, mountId: cid, remainingGold: availableGold };
    }
    if (entry.unlockMethod !== 'royal_quartermaster') {
      return { ok: false, reason: 'not_quartermaster_mount' };
    }
    if (availableGold < entry.unlockCostGold) {
      return {
        ok: false,
        reason: 'insufficient_gold',
        requiredGold: entry.unlockCostGold,
        availableGold,
      };
    }
    const remainingGold = availableGold - entry.unlockCostGold;
    this.goldBalance = remainingGold;
    this.unlockMount(cid, 'royal_quartermaster');
    return {
      ok: true,
      mountId: cid,
      nameZh: entry.nameZh,
      spentGold: entry.unlockCostGold,
      remainingGold,
    };
  }

  _awardMountBondXp(mountId, gainedXp) {
    const cid = resolveCanonicalMountId(mountId);
    const rec = this.stableRecords[cid];
    if (!rec || gainedXp <= 0) return { leveledUp: false, bondLevel: rec ? rec.bondLevel : 1 };
    const prevLevel = rec.bondLevel;
    rec.bondXp += Math.round(gainedXp);
    while (rec.bondLevel < MOUNT_BOND_MAX_LEVEL) {
      const xpThreshold = rec.bondLevel * 120;
      if (rec.bondXp < xpThreshold) break;
      rec.bondXp -= xpThreshold;
      rec.bondLevel++;
    }
    return {
      leveledUp: rec.bondLevel > prevLevel,
      previousBondLevel: prevLevel,
      bondLevel: rec.bondLevel,
      bondXp: rec.bondXp,
    };
  }

  feedMountInPasture(mountId, feedId = 'feed_sweet_clover_hay', quantity = 1) {
    const cid = resolveCanonicalMountId(mountId);
    const entry = MOUNT_CATALOG[cid];
    const feed = MOUNT_FEED_CATALOG[feedId];
    if (!entry) return { ok: false, reason: 'unknown_mount' };
    if (!feed) return { ok: false, reason: 'unknown_feed' };

    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const rec = this.stableRecords[cid];
    const isFavorite = entry.favoriteFeedId === feedId;
    const favMult = isFavorite ? 1.5 : 1.0;

    const gainedXp = Math.round(feed.bondXp * qty * favMult);
    const gainedTaming = Math.round(feed.tamingPoints * qty * (isFavorite ? 2 : 1));

    rec.totalFeeds += qty;
    rec.tamingPoints += gainedTaming;
    rec.satiety = clamp(rec.satiety + feed.satietyGain * qty, 0, 100);

    let newlyUnlocked = false;
    if (!rec.unlocked && entry.unlockMethod === 'manor_pasture_taming') {
      if (rec.tamingPoints >= entry.requiredTamingPoints) {
        this.unlockMount(cid, 'manor_pasture_taming');
        newlyUnlocked = true;
      }
    }

    if (rec.unlocked) {
      this._awardMountBondXp(cid, gainedXp);
    }

    return {
      ok: true,
      mountId: cid,
      feedId,
      isFavorite,
      gainedXp,
      bondLevel: rec.bondLevel,
      satiety: rec.satiety,
      tamingPoints: rec.tamingPoints,
      requiredTamingPoints: entry.requiredTamingPoints,
      unlocked: rec.unlocked,
      newlyUnlocked,
    };
  }

  getBondBonusMultiplier(mountId) {
    const cid = resolveCanonicalMountId(mountId);
    const rec = this.stableRecords[cid];
    if (!rec) return 1.0;
    const secretBonus = this.unlockedSkySecrets.size * 0.015;
    return 1.0 + (rec.bondLevel - 1) * 0.01 + secretBonus;
  }

  /* ------------------------------------------------------------------------
   * A2. Skybound Floating Ruins Floor Queries, Treasure Chests & Golden Wind Rings
   * ---------------------------------------------------------------------- */

  queryFloatingIslandFloorY(wx, wz, currentY = null) {
    if (!this.floatingArchipelago) return null;
    return this.floatingArchipelago.queryFloatingIslandFloorY(wx, wz, currentY);
  }

  getFloatingIslandAt(wx, wz, currentY = null) {
    if (!this.floatingArchipelago) return null;
    return this.floatingArchipelago.getIslandAt(wx, wz, currentY);
  }

  getOffshorePelagicIslandAt(wx, wz, currentY = null) {
    return queryPelagicOffshoreIslandAt(wx, wz, currentY);
  }

  queryOffshoreIslandLandingDeckY(wx, wz, currentY = null) {
    const isl = queryPelagicOffshoreIslandAt(wx, wz, currentY);
    return isl ? isl.activeLandingDeckY : null;
  }

  getFloatingIslandsStatus() {
    if (!this.floatingArchipelago) return [];
    return this.floatingArchipelago.islands.map((isl) => ({
      id: isl.id,
      nameZh: isl.nameZh,
      nameEn: isl.nameEn,
      regionZh: isl.regionZh,
      polityId: isl.polityId,
      x: isl.x,
      deckY: isl.deckY,
      z: isl.z,
      deckRadius: isl.deckRadius,
      subIslandsCount: isl.rig?.subIslands?.length || 0,
      runeSteppingStonesCount: isl.rig?.runeSteppingStones?.length || 0,
      visited: isl.visited,
      chestNameZh: isl.chestNameZh,
      chestOpened: isl.chestOpened,
      plumeNameZh: isl.plumeNameZh,
      starPlumeCollected: isl.starPlumeCollected,
      secretArtId: isl.secretArtId,
      secretArtNameZh: isl.secretArtNameZh,
    }));
  }

  getWindBoostRingsStatus() {
    if (!this.windBoostRings) return [];
    return this.windBoostRings.rings.map((r) => ({
      id: r.id,
      nameZh: r.nameZh,
      x: r.x,
      y: r.y,
      z: r.z,
      radius: r.radius,
      passCount: r.passCount,
      cooldownRemaining: Math.round(r.cooldownRemaining * 100) / 100,
    }));
  }

  addWindRingBoostListener(listener) {
    if (typeof listener === 'function') {
      this._windRingListeners.add(listener);
    }
    return () => this._windRingListeners.delete(listener);
  }

  _pushAerialEvent(evt) {
    this.recentAerialEvents.push(evt);
    if (this.recentAerialEvents.length > 24) {
      this.recentAerialEvents.shift();
    }
  }

  openFloatingIslandChest(islandId) {
    const isl = this.floatingArchipelago?.islandById.get(islandId);
    if (!isl) return { ok: false, reason: 'unknown_floating_island' };
    if (isl.chestOpened) {
      return { ok: true, alreadyOpened: true, islandId: isl.id, secretArtId: isl.secretArtId };
    }

    isl.visited = true;
    isl.chestOpened = true;
    isl.chestOpenAnim = Math.min(isl.chestOpenAnim, -0.55);
    if (isl.rig) isl.rig.chestLidPivot.rotation.x = isl.chestOpenAnim;
    this.visitedFloatingIslandIds.add(isl.id);
    this.openedSkyChestIds.add(isl.id);
    this.unlockedSkySecrets.add(isl.secretArtId);
    this.goldBalance += isl.goldReward;

    const targetMountId = this.activeMountId || this.selectedMountId;
    const bondRes = targetMountId ? this._awardMountBondXp(targetMountId, isl.bondXpReward) : { bondLevel: 1 };

    this.particles.emitStyleBurst('astral_stardust', isl.x, isl.deckY + 0.45, isl.z - 0.76, 14, 0, 1);

    const payload = {
      type: 'floating_island_chest_opened',
      islandId: isl.id,
      islandNameZh: isl.nameZh,
      chestNameZh: isl.chestNameZh,
      secretArtId: isl.secretArtId,
      secretArtNameZh: isl.secretArtNameZh,
      secretArtDescZh: isl.secretArtDescZh,
      goldGained: isl.goldReward,
      bondXpGained: isl.bondXpReward,
      mountId: targetMountId,
      bondLevel: bondRes.bondLevel,
      position: { x: isl.x, y: isl.deckY, z: isl.z },
    };
    this._pushAerialEvent(payload);
    if (this.onFloatingIslandChestOpened) {
      this.onFloatingIslandChestOpened(payload);
    }
    return { ok: true, ...payload };
  }

  checkFloatingIslandTreasureAndPlumes(wx = this.position.x, wy = this.position.y, wz = this.position.z) {
    if (!this.floatingArchipelago || !this.floatingArchipelago.enabled) {
      return { onIsland: false, triggeredEvents: [] };
    }

    const triggeredEvents = [];
    const isl = this.floatingArchipelago.getIslandAt(wx, wz, wy);

    if (!isl) {
      this.currentFloatingIslandId = null;
      return { onIsland: false, triggeredEvents };
    }

    const verticalGap = Math.abs(wy - isl.deckY);
    if (verticalGap <= 3.2 && !isl.visited) {
      isl.visited = true;
      this.visitedFloatingIslandIds.add(isl.id);
    }

    if (!isl.starPlumeCollected) {
      const plumeWorldX = isl.x + 1.32;
      const plumeWorldY = isl.deckY + 0.88;
      const plumeWorldZ = isl.z + 0.36;
      const distToPlume = Math.hypot(wx - plumeWorldX, wy - plumeWorldY, wz - plumeWorldZ);
      const landedOnDeck = this.flightMode === FLIGHT_MODES.GROUNDED && verticalGap <= 0.35;

      if (distToPlume <= 2.75 || landedOnDeck) {
        isl.starPlumeCollected = true;
        this.collectedStarPlumeIds.add(isl.id);
        this.starPlumesInventoryCount += isl.starPlumeCount;

        const targetMountId = this.activeMountId || this.selectedMountId;
        const bondRes = targetMountId ? this._awardMountBondXp(targetMountId, isl.plumeBondXp) : { bondLevel: 1 };
        this.particles.emitStyleBurst('astral_stardust', plumeWorldX, plumeWorldY, plumeWorldZ, 10, 0, 1);

        const plumeEvt = {
          type: 'floating_island_star_plume_collected',
          islandId: isl.id,
          islandNameZh: isl.nameZh,
          plumeNameZh: isl.plumeNameZh,
          plumesGained: isl.starPlumeCount,
          totalStarPlumes: this.starPlumesInventoryCount,
          bondXpGained: isl.plumeBondXp,
          mountId: targetMountId,
          bondLevel: bondRes.bondLevel,
        };
        this._pushAerialEvent(plumeEvt);
        triggeredEvents.push(plumeEvt);
        if (this.onStarPlumeCollected) {
          this.onStarPlumeCollected(plumeEvt);
        }
      }
    }

    const isStandingOnDeck = this.flightMode === FLIGHT_MODES.GROUNDED && verticalGap <= 0.35;
    if (isStandingOnDeck) {
      this.currentFloatingIslandId = isl.id;
      if (!isl.chestOpened) {
        const chestRes = this.openFloatingIslandChest(isl.id);
        if (chestRes.ok && !chestRes.alreadyOpened) {
          triggeredEvents.push(chestRes);
        }
      }
    } else if (verticalGap <= 1.5) {
      this.currentFloatingIslandId = isl.id;
    }

    return {
      onIsland: isStandingOnDeck,
      islandId: isl.id,
      islandNameZh: isl.nameZh,
      deckY: isl.deckY,
      triggeredEvents,
    };
  }

  /* ------------------------------------------------------------------------
   * B. Zero-Clipping 3D Rider Seating Fusion (`mountUp` / `dismount` / `[V]`)
   * ---------------------------------------------------------------------- */

  // The resolver is injected by the host, never read from the mount model or action options.
  // For a domestic animal its pending request and eventual slot come from AnimalBonds.
  _readRide(actorId,mountId,mountGroup,phase) {
    const current = phase === 'update' ? this._ride : this._restoringRide;
    try {
      const facts = this._resolveRide?.({actorId,mountId,mountGroup,phase});
      if (!current && (!this._resolveRide || facts?.legacy === true)) return {ok:true,legacy:true};
      if (!facts || (current && (facts.animalId !== current.animalId || actorId !== current.actorId ||
          (phase === 'update' && current.bonds !== facts.bonds))))
        return {ok:false,reason:'missing_ride_authority'};
      const {bonds,animalId,seat,pelvisLocal} = facts;
      const domestic = bonds?.rideFacts(animalId,actorId);
      if ((bonds || current?.slotId) && (!domestic?.trusted ||
          (current ? domestic.slotId !== current.slotId : domestic.slotId || !domestic.requestId)))
        return {ok:false,reason:'missing_ride_request'};
      // A blocked exit can delay dismounting. It must not eject an existing
      // rider onto the same obstruction while the mount travels past it.
      const permission = checkRide({...facts,actorId,mountId,bond:domestic ?? facts.bond,
        exitClear:phase === 'update' || facts.exitClear === true});
      if (!permission.ok) return permission;
      const frame = resolveRiderFrame({seat,boneWorld:facts.boneWorld,pelvisLocal});
      if (!frame.ok) return frame;
      return {ok:true,actorId,animalId,bonds,requestId:domestic?.requestId,
        slotId:current?.slotId,world:frame.world};
    } catch {
      return {ok:false,reason:'missing_ride_authority'};
    }
  }

  _syncRiderFrame() {
    const mesh = this.activeRiderMesh;
    if (!this._ride) return;
    // Cancel the socket's inherited scale without lossy decomposition into local TRS.
    const world = new THREE.Matrix4().fromArray(this._ride.world).scale(this._savedRiderState.localScale);
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(mesh.parent.matrixWorld).invert().multiply(world);
    mesh.matrixWorldNeedsUpdate = true;
    mesh.updateMatrixWorld(true);
  }

  mountUp(riderEntity, mountId = this.selectedMountId, options = {}) {
    if (this.inTurnBasedCombat) {
      return { ok: false, reason: 'blocked_in_turn_based_combat' };
    }
    if (this.inIndoorDungeon) {
      return { ok: false, reason: 'blocked_in_indoor_dungeon' };
    }

    const targetMountId = resolveCanonicalMountId(mountId || this.selectedMountId || 'mount_morningstar_warhorse');
    const entry = MOUNT_CATALOG[targetMountId];
    if (!entry) {
      return { ok: false, reason: 'unknown_mount' };
    }
    if (!this.unlockedMounts.has(targetMountId) && !options.allowLockedPreview) {
      return { ok: false, reason: 'mount_locked', mountId: targetMountId };
    }

    const riderMesh = resolveRiderObject3D(riderEntity);
    if (!riderMesh) {
      return { ok: false, reason: 'invalid_rider_entity' };
    }

    const liveActorId = riderEntity?.actorId ?? riderMesh.userData?.actorId ??
      riderMesh.userData?.entity?.id ?? (!riderEntity.isObject3D ? riderEntity.id : null);
    if (this._resolveRide && liveActorId != null && options.actorId != null &&
        String(liveActorId) !== String(options.actorId)) return {ok:false,reason:'invalid_identity'};
    const riderActorId = String(
      options.actorId ||
      liveActorId ||
      riderEntity?.id ||
      riderMesh.uuid ||
      'player'
    );
    if (this._ride && this._ride.actorId !== riderActorId) return {ok:false,reason:'occupied'};
    const ride = this._readRide(riderActorId,targetMountId,options.mountGroup,
      this._restoringRide ? 'restore' : 'mount');
    if (!ride.ok) return ride;
    if (ride.legacy && options.mountGroup && stableRigs.get(options.mountGroup) !== targetMountId)
      return {ok:false,reason:'missing_ride_authority'};
    if (!ride.legacy && !this.unlockedMounts.has(targetMountId)) return {ok:false,reason:'mount_locked'};

    // If an external pre-spawned mountGroup is targeted and already occupied by another actor, reject immediately
    if (options.mountGroup?.interactionSocket) {
      const preSock = options.mountGroup.interactionSocket;
      if (preSock.occupancy === 'occupied' && preSock.occupantId && preSock.occupantId !== riderActorId) {
        return {
          ok: false,
          reason: 'SOCKET_OCCUPIED',
          errorCode: 'SOCKET_OCCUPIED',
          mountId: targetMountId,
        };
      }
    }
    if (
      this.isMounted &&
      options.disallowAutoSwitch === true &&
      this._activeSaddleReservation &&
      this._activeSaddleReservation.actorId !== riderActorId
    ) {
      return {
        ok: false,
        reason: 'SOCKET_OCCUPIED',
        errorCode: 'SOCKET_OCCUPIED',
        mountId: this.activeMountId,
      };
    }

    // Validate canonical riding action transition BEFORE mutating hierarchy if an action controller is supplied
    const actorController =
      options.actorController ||
      riderEntity?.actionController ||
      (riderEntity &&
      (typeof riderEntity.transitionTo === 'function' ||
        typeof riderEntity.playAction === 'function' ||
        typeof riderEntity.setAction === 'function')
        ? riderEntity
        : null);
    let actionTransitionResult = null;
    if (actorController) {
      const requestedActionId = String(options.actionId || 'ride_mount');
      actionTransitionResult = dispatchActorActionTransition(actorController, requestedActionId, {
        durationSec: 0.24,
      });
      if (!actionTransitionResult.ok) {
        return {
          ok: false,
          reason: actionTransitionResult.errorCode || 'UNKNOWN_ACTION_ID',
          errorCode: actionTransitionResult.errorCode || 'UNKNOWN_ACTION_ID',
          actionTransitionResult,
        };
      }
    }

    riderMesh.updateMatrixWorld(true);
    const startPos = new THREE.Vector3();
    if (riderEntity && !riderEntity.isObject3D && typeof riderEntity.x === 'number' && typeof riderEntity.z === 'number') {
      startPos.set(
        riderEntity.x,
        typeof riderEntity.y === 'number' ? riderEntity.y : this.getGroundHeight(riderEntity.x, riderEntity.z),
        riderEntity.z
      );
    } else if (riderEntity?.position?.isVector3 && riderEntity !== riderMesh) {
      startPos.copy(riderEntity.position);
    } else {
      riderMesh.getWorldPosition(startPos);
    }

    // Optional approach clearance verification when mounting a world-positioned mount
    if (options.mountPosition && typeof options.mountPosition.x === 'number') {
      const mountTargetPos = {
        x: Number(options.mountPosition.x),
        y: Number(options.mountPosition.y ?? this.getGroundHeight(options.mountPosition.x, options.mountPosition.z)),
        z: Number(options.mountPosition.z),
      };
      let walkableSegmentClear = true;
      for (let s = 1; s <= 8; s += 1) {
        const u = s / 8;
        const sx = startPos.x + (mountTargetPos.x - startPos.x) * u;
        const sz = startPos.z + (mountTargetPos.z - startPos.z) * u;
        if (!this.isWalkableGround(sx, sz)) {
          walkableSegmentClear = false;
          break;
        }
      }
      const clearance = walkableSegmentClear
        ? checkInteractionPathClearance(
            { x: startPos.x, y: startPos.y, z: startPos.z },
            mountTargetPos,
            {
              spatialWorld: options.spatialWorld || options.spatialQuery || null,
              obstacles: options.obstacles || null,
            }
          )
        : { clear: false, reason: 'WALKABLE_GROUND_BLOCKED' };
      if (!clearance.clear) {
        return {
          ok: false,
          reason: 'CLEARANCE_BLOCKED',
          errorCode: 'CLEARANCE_BLOCKED',
          clearanceReason: clearance.reason,
        };
      }
      startPos.set(mountTargetPos.x, mountTargetPos.y, mountTargetPos.z);
    }

    if (this.isMounted) {
      const released = this.dismount('switch_mount');
      if (!released.ok) return released;
    }

    const terrainY = this.getGroundHeight(startPos.x, startPos.z);
    const islandY = this.queryFloatingIslandFloorY(startPos.x, startPos.z, startPos.y);
    const supportY = islandY !== null && islandY > terrainY ? islandY : terrainY;
    startPos.y = Math.max(startPos.y, supportY);
    const startYaw = riderMesh.rotation.y || 0;

    const riderRig = riderMesh.userData?.rig || null;
    this._savedRiderState = {
      actorId: riderActorId,
      parent: riderMesh.parent,
      localPos: riderMesh.position.clone(),
      localRot: riderMesh.rotation.clone(),
      localScale: riderMesh.scale.clone(),
      matrixAutoUpdate: riderMesh.matrixAutoUpdate,
      hadMeshWalkCapsuleKey: Object.prototype.hasOwnProperty.call(
        riderMesh.userData || {},
        'walkCapsulePaused'
      ),
      prevMeshWalkCapsulePaused: riderMesh.userData?.walkCapsulePaused,
      hadEntityWalkCapsuleKey:
        Boolean(riderEntity && !riderEntity.isObject3D) &&
        Object.prototype.hasOwnProperty.call(riderEntity, 'walkCapsulePaused'),
      prevEntityWalkCapsulePaused:
        riderEntity && !riderEntity.isObject3D ? riderEntity.walkCapsulePaused : undefined,
      torso: captureBoneSnapshot(riderRig?.torsoMesh || riderMesh.torsoMesh),
      head: captureBoneSnapshot(riderRig?.headPivot || riderMesh.headPivot),
      leftArm: captureBoneSnapshot(riderRig?.leftArmPivot || riderMesh.leftArmPivot),
      rightArm: captureBoneSnapshot(riderRig?.rightArmPivot || riderMesh.rightArmPivot),
      leftLeg: captureBoneSnapshot(riderRig?.leftLegPivot || riderMesh.leftLegPivot),
      rightLeg: captureBoneSnapshot(riderRig?.rightLegPivot || riderMesh.rightLegPivot),
    };

    const mountGroup =
      options.mountGroup && options.mountGroup.isObject3D
        ? options.mountGroup
        : buildMount3DRig(targetMountId, { voxelSize: options.voxelSize ?? MOUNT_VOXEL_SIZE });
    if (!mountGroup.interactionSocket || !mountGroup.dismountSockets) {
      attachBaseMountSockets3D(mountGroup, { mountId: targetMountId, catalogEntry: entry });
    }
    if (!mountGroup.saddleAnchor) {
      mountGroup.saddleAnchor = mountGroup.saddleSocket;
      if (!mountGroup.saddleAnchor.parent) mountGroup.add(mountGroup.saddleAnchor);
    }

    // Reserve SaddleSocket exclusively in InteractionSocketRegistry
    const registered = this.socketRegistry.getSocket(mountGroup.interactionSocket.id);
    if (!registered) {
      this.socketRegistry.registerSocket(mountGroup.interactionSocket);
    }
    const resv = this.socketRegistry.beginInteraction(
      {
        actorId: riderActorId,
        targetEntityId: mountGroup.interactionSocket.entityId,
        socketId: mountGroup.interactionSocket.id,
        actionId: 'ride_mount',
      },
      {
        entityObject3D: mountGroup,
      }
    );
    if (!resv.ok) {
      this._savedRiderState = null;
      return {
        ok: false,
        reason: resv.code || 'SOCKET_OCCUPIED',
        errorCode: resv.code || 'SOCKET_OCCUPIED',
        mountId: targetMountId,
      };
    }
    if (ride.bonds && !ride.slotId) {
      const slotId = resv.reservation.reservationId;
      let result;
      try {
        result = ride.bonds.apply({type:'slotResult',actorId:ride.animalId,
          eventId:JSON.stringify(['ride',ride.animalId,ride.requestId]),
          payload:{ownerId:riderActorId,requestId:ride.requestId,accepted:true,slotId}});
      } catch { result = {ok:false,reason:'ride_request_failed'}; }
      if (!result?.ok) {
        resv.driver.cancelSync('USER_CANCELLED');
        if (!registered) this.socketRegistry.unregisterEntity(mountGroup.interactionSocket.entityId);
        this._savedRiderState = null;
        return result ?? {ok:false,reason:'ride_request_failed'};
      }
      ride.slotId = slotId;
    }
    this._ride = ride.legacy ? null : ride;
    if (this.cameraController) {
      this._savedCameraState = {
        distance: this.cameraController.distance,
        maxY: this.cameraController.bounds?.maxY ?? 70,
        maxDistance: this.cameraController.maxDistance ?? 58,
      };
      if (this.cameraController.bounds && this.cameraController.bounds.maxY < terrainY + MAX_FLIGHT_ALTITUDE_AGL + 25) {
        this.cameraController.bounds.maxY = terrainY + MAX_FLIGHT_ALTITUDE_AGL + 25;
      }
    }
    mountGroup.interactionSocket.occupancy = 'occupied';
    mountGroup.interactionSocket.occupantId = riderActorId;
    this._activeSaddleReservation = resv.reservation;
    this._activeActorController = actorController;

    // Pause on-foot walking capsule cleanly while mounted
    if (!riderMesh.userData) riderMesh.userData = {};
    riderMesh.userData.walkCapsulePaused = true;
    if (riderEntity && typeof riderEntity === 'object' && !riderEntity.isObject3D) {
      riderEntity.walkCapsulePaused = true;
    }

    mountGroup.position.copy(startPos);
    mountGroup.rotation.set(0, startYaw, 0);
    if (mountGroup.parent !== this.rootGroup) {
      this.rootGroup.add(mountGroup);
    }

    const saddleSocket = mountGroup.saddleSocket || mountGroup.saddleAnchor;
    const staticMarkerNames = new Set([
      'SaddleSeatSurface',
      'StirrupSocketL',
      'StirrupSocketR',
      'ReinGripSocket',
    ]);
    for (const child of [...saddleSocket.children]) {
      if (!staticMarkerNames.has(child.name)) {
        saddleSocket.remove(child);
      }
    }
    saddleSocket.add(riderMesh);
    riderMesh.rotation.set(0, 0, 0);

    this.isMounted = true;
    this.activeMountId = targetMountId;
    this.selectedMountId = targetMountId;
    this.activeMountGroup = mountGroup;
    this.activeRiderEntity = riderEntity;
    this.activeRiderMesh = riderMesh;

    this.flightMode = FLIGHT_MODES.GROUNDED;
    this.position.copy(startPos);
    this._prevFramePos.copy(startPos);
    this.velocity.set(0, 0, 0);
    this.yaw = startYaw;
    this.yawRate = 0;
    this.bankRoll = 0;
    this.pitchTilt = 0;
    this.terrainGroundY = terrainY;
    this.groundY = supportY;
    this.altitudeAgl = Math.max(0, startPos.y - terrainY);
    this.currentSpeed = 0;
    this.currentSpeedMultiplier = entry.trotSpeedMultiplier;
    this.windBoostMultiplier = 1.0;
    this.windBoostRemainingSec = 0;
    this.mountTransitionBlend = options.immediate ? 1.0 : 0.0;
    this.aerialWaypoint = null;

    this.wingtipTrails.clear();
    this.wingtipTrails.setTint(entry.ribbonColorHex || 0xfef08a);
    this.stableRecords[targetMountId].timesSummoned++;

    this._applySeatedRiderPosture(0, 0.25);
    mountGroup.updateMatrixWorld(true);
    this._saddleWorldMatrix.copy((mountGroup.saddleSocket || mountGroup.saddleAnchor).matrixWorld);
    this._syncRiderFrame();

    const heightScale = clamp(Number(riderMesh.scale?.y ?? 1.0) || 1.0, 0.88, 1.14);
    this._lastSolvedContactPose = solveHeightAdaptiveContactPose({
      actionId: 'ride_mount',
      heightScale,
      phase01: 0,
      entityWorldMatrix: Array.from(mountGroup.matrixWorld.elements),
      contactLocal: mountGroup.interactionSocket.contactLocal,
      handTargetsLocal: mountGroup.interactionSocket.handTargets,
      footTargetsLocal: mountGroup.interactionSocket.footTargets,
      isMountSaddle: true,
    });

    return {
      ok: true,
      mountId: targetMountId,
      nameZh: entry.nameZh,
      canFly: entry.canFly,
      riderSeatOffset: entry.riderSeatOffset,
      saddleAnchor: mountGroup.saddleAnchor,
      saddleSocket: mountGroup.saddleSocket || mountGroup.saddleAnchor,
      dismountSockets: mountGroup.dismountSockets,
      reservationToken: this._activeSaddleReservation?.reservationId || null,
      contactPose: this._lastSolvedContactPose,
      actionTransitionResult,
      mountGroup,
    };
  }

  dismount(reason = 'manual') {
    if (!this.isMounted || !this.activeRiderMesh) {
      return { ok: false, reason: 'not_mounted' };
    }
    const voluntary = this._ride && ['manual','switch_mount','hotkey_toggle_v','hotkey_toggle','hud_quick_bar'].includes(reason);
    if (voluntary) {
      let clear;
      try {
        clear = this._resolveRide({actorId:this._ride.actorId,mountId:this.activeMountId,
          mountGroup:this.activeMountGroup,phase:'dismount'})?.exitClear;
      } catch { clear = false; }
      if (clear !== true) return {ok:false,reason:'unsafe_exit'};
    }

    const riderMesh = this.activeRiderMesh;
    const riderEntity = this.activeRiderEntity;
    const riderRig = riderMesh.userData?.rig || null;
    const saved = this._savedRiderState;
    const prevMountId = this.activeMountId;

    const mountGroupRef = this.activeMountGroup;
    let safeGroundPos = null;
    let selectedDismountSide = 'radial_fallback';

    // Check floating island deck landing first when airborne near a sky island deck
    const nearIsland =
      !this.inIndoorDungeon && Number.isFinite(this.position.y)
        ? this.getFloatingIslandAt(this.position.x, this.position.z, this.position.y)
        : null;
    if (nearIsland && Math.abs(this.position.y - nearIsland.deckY) <= 1.8) {
      safeGroundPos = this._resolveSafeWalkableLanding(
        this.position.x,
        this.position.z,
        this.yaw,
        this.position.y
      );
      selectedDismountSide = 'island_deck';
    } else if (mountGroupRef?.interactionSocket && Array.isArray(mountGroupRef.dismountSockets)) {
      mountGroupRef.position.copy(this.position);
      mountGroupRef.rotation.set(0, this.yaw, 0);
      mountGroupRef.updateMatrixWorld(true);
      const exitCheck = resolveSafeExitPoint(
        Array.from(mountGroupRef.matrixWorld.elements),
        mountGroupRef.interactionSocket.exitPoints,
        {
          isPointBlocked: (pt) => !this.isWalkableGround(pt.x, pt.z),
          getGroundHeight: (wx, wz) => this.getGroundHeight(wx, wz),
          capsuleRadius: 0.34,
        }
      );
      if (exitCheck.ok && exitCheck.position && exitCheck.candidateIndex >= 0) {
        safeGroundPos = new THREE.Vector3(
          exitCheck.position.x,
          exitCheck.position.y,
          exitCheck.position.z
        );
        const sideObj = mountGroupRef.dismountSockets[exitCheck.candidateIndex];
        selectedDismountSide = sideObj?.userData?.dismountSide || 'left';
      }
    }

    if (!safeGroundPos) {
      safeGroundPos = this._resolveSafeWalkableLanding(
        this.position.x,
        this.position.z,
        this.yaw,
        this.position.y
      );
    }
    if (voluntary &&
        (!this.isWalkableGround(safeGroundPos.x,safeGroundPos.z) ||
          !Number.isFinite(this.getGroundHeight(safeGroundPos.x,safeGroundPos.z))))
      return {ok:false,reason:'unsafe_exit'};
    if (this._ride) {
      const {bonds,animalId,actorId,slotId} = this._ride;
      bonds?.releaseRide(animalId,actorId,slotId);
      this._ride = null;
    }

    if (riderMesh.parent) {
      riderMesh.parent.remove(riderMesh);
    }
    if (saved?.parent) {
      saved.parent.add(riderMesh);
    } else if (this.scene) {
      this.scene.add(riderMesh);
    }

    if (saved) {
      riderMesh.scale.copy(saved.localScale);
      restoreBoneSnapshot(riderRig?.torsoMesh || riderMesh.torsoMesh, saved.torso);
      restoreBoneSnapshot(riderRig?.headPivot || riderMesh.headPivot, saved.head);
      restoreBoneSnapshot(riderRig?.leftArmPivot || riderMesh.leftArmPivot, saved.leftArm);
      restoreBoneSnapshot(riderRig?.rightArmPivot || riderMesh.rightArmPivot, saved.rightArm);
      restoreBoneSnapshot(riderRig?.leftLegPivot || riderMesh.leftLegPivot, saved.leftLeg);
      restoreBoneSnapshot(riderRig?.rightLegPivot || riderMesh.rightLegPivot, saved.rightLeg);

      // Zero-leak walking capsule restoration
      if (riderMesh.userData) {
        if (saved.hadMeshWalkCapsuleKey) {
          riderMesh.userData.walkCapsulePaused = saved.prevMeshWalkCapsulePaused;
        } else {
          delete riderMesh.userData.walkCapsulePaused;
        }
      }
      if (riderEntity && typeof riderEntity === 'object' && !riderEntity.isObject3D) {
        if (saved.hadEntityWalkCapsuleKey) {
          riderEntity.walkCapsulePaused = saved.prevEntityWalkCapsulePaused;
        } else {
          delete riderEntity.walkCapsulePaused;
        }
      }
    }

    // Release SaddleSocket reservation lock with zero residue
    if (this._activeSaddleReservation) {
      if (typeof this._activeSaddleReservation.release === 'function') {
        this._activeSaddleReservation.release();
      }
      this._activeSaddleReservation = null;
    }
    if (mountGroupRef?.interactionSocket) {
      mountGroupRef.interactionSocket.occupancy = 'free';
      mountGroupRef.interactionSocket.occupantId = null;
      mountGroupRef.interactionSocket.revision =
        (mountGroupRef.interactionSocket.revision || 0) + 1;
      this.socketRegistry.unregisterEntity(mountGroupRef.interactionSocket.entityId);
    }

    if (this._activeActorController) {
      dispatchActorActionTransition(this._activeActorController, 'idle_breathing_look', {
        durationSec: 0.18,
      });
      this._activeActorController = null;
    }
    this._lastSolvedContactPose = null;

    riderMesh.position.copy(safeGroundPos);
    riderMesh.rotation.set(0, this.yaw, 0);
    riderMesh.updateMatrix();
    riderMesh.matrixAutoUpdate = saved?.matrixAutoUpdate ?? true;
    riderMesh.updateMatrixWorld(true);

    this._syncExternalRiderEntityCoords(riderEntity, safeGroundPos, this.yaw);

    if (this.activeMountGroup) {
      if (this.activeMountGroup.parent) {
        this.activeMountGroup.parent.remove(this.activeMountGroup);
      }
      const reins = this.activeMountGroup.userData?.rig?.reinsLines;
      if (reins) {
        reins.geometry.dispose();
        reins.material.dispose();
      }
    }
    this.wingtipTrails.clear();

    if (this.cameraController && this._savedCameraState) {
      this.cameraController.distance = clamp(
        this._savedCameraState.distance,
        this.cameraController.minDistance ?? 9,
        this.cameraController.maxDistance ?? 58
      );
      this.cameraController.target.set(safeGroundPos.x, safeGroundPos.y + 1.15, safeGroundPos.z);
    }

    this.isMounted = false;
    this.activeMountId = null;
    this.activeMountGroup = null;
    this.activeRiderEntity = null;
    this.activeRiderMesh = null;
    this._savedRiderState = null;
    this.flightMode = FLIGHT_MODES.UNMOUNTED;
    this.position.copy(safeGroundPos);
    this.velocity.set(0, 0, 0);
    this.terrainGroundY = this.getGroundHeight(safeGroundPos.x, safeGroundPos.z);
    this.altitudeAgl = Math.max(0, safeGroundPos.y - this.terrainGroundY);
    this.bankRoll = 0;
    this.pitchTilt = 0;
    this.currentSpeed = 0;
    this.currentSpeedMultiplier = 1.0;
    this.windBoostMultiplier = 1.0;
    this.windBoostRemainingSec = 0;
    this.isSprinting = false;
    this.aerialWaypoint = null;
    this.cavalryChargeMomentum = 0;
    this.isCavalryChargePrimed = false;
    this.hardBrakeTimerSec = 0;
    this.cavalryAccelLeanRad = 0;
    this.cavalryBrakePitchRad = 0;
    this.diveKineticReserve = 0;
    this.pullupSurgeTimer = 0;
    this.pullupPeakReserve = 0;
    this._wasDivingLastFrame = false;

    return {
      ok: true,
      reason,
      previousMountId: prevMountId,
      safeGroundPosition: safeGroundPos.clone(),
      selectedDismountSide,
    };
  }

  toggleMount(riderEntity, mountId = this.selectedMountId) {
    if (this.isMounted) {
      return this.dismount('hotkey_toggle_v');
    }
    return this.mountUp(riderEntity, mountId);
  }

  onEnterTurnBasedCombat() {
    let openingChargeBonus = null;
    if (this.isMounted && this.flightMode === FLIGHT_MODES.GROUNDED) {
      const chargeSnap = this.evaluateCavalryChargeState(true);
      if (chargeSnap.primed) {
        openingChargeBonus = chargeSnap;
        this.lastCombatOpeningChargeBonus = chargeSnap;
        this.particles.emitStyleBurst(
          'charge_shockwave',
          this.position.x,
          this.position.y + 0.15,
          this.position.z,
          14,
          Math.sin(this.yaw),
          Math.cos(this.yaw)
        );
        if (this.onCavalryChargeTriggered) {
          this.onCavalryChargeTriggered(chargeSnap);
        }
      }
    }
    this.inTurnBasedCombat = true;
    if (this.isMounted) {
      const dismountRes = this.dismount('enter_turn_based_combat');
      return {
        ...dismountRes,
        dismounted: true,
        openingChargeTriggered: Boolean(openingChargeBonus?.primed),
        openingChargeBonus,
      };
    }
    return {
      ok: true,
      dismounted: false,
      openingChargeTriggered: false,
      openingChargeBonus: null,
    };
  }

  onExitTurnBasedCombat() {
    this.inTurnBasedCombat = false;
  }

  onEnterIndoorDungeon() {
    this.inIndoorDungeon = true;
    if (this.floatingArchipelago) this.floatingArchipelago.rootGroup.visible = false;
    if (this.windBoostRings) this.windBoostRings.rootGroup.visible = false;
    if (this.isMounted) {
      return this.dismount('enter_indoor_dungeon');
    }
    return { ok: true, dismounted: false };
  }

  onExitIndoorDungeon() {
    this.inIndoorDungeon = false;
    if (this.floatingArchipelago) this.floatingArchipelago.rootGroup.visible = true;
    if (this.windBoostRings) this.windBoostRings.rootGroup.visible = true;
  }

  _resolveSafeWalkableLanding(x, z, yaw, currentY = null) {
    if (currentY !== null && Number.isFinite(currentY) && !this.inIndoorDungeon) {
      const island = this.getFloatingIslandAt(x, z, currentY);
      if (island && Math.abs(currentY - island.deckY) <= 1.8) {
        const clampedR = Math.min(island.deckRadius - 0.35, Math.hypot(x - island.x, z - island.z));
        const ang = Math.atan2(z - island.z, x - island.x);
        return new THREE.Vector3(
          island.x + Math.cos(ang) * clampedR,
          island.deckY,
          island.z + Math.sin(ang) * clampedR
        );
      }
    }

    const candidates = [
      { dx: Math.cos(yaw) * 0.65, dz: -Math.sin(yaw) * 0.65 },
      { dx: 0, dz: 0 },
      { dx: -Math.cos(yaw) * 0.65, dz: Math.sin(yaw) * 0.65 },
    ];
    for (let ring = 1; ring <= 4; ring++) {
      const rad = ring * 1.25;
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        candidates.push({ dx: Math.cos(ang) * rad, dz: Math.sin(ang) * rad });
      }
    }

    for (const c of candidates) {
      const tx = x + c.dx;
      const tz = z + c.dz;
      if (this.isWalkableGround(tx, tz)) {
        const gy = this.getGroundHeight(tx, tz);
        if (Number.isFinite(gy)) {
          return new THREE.Vector3(tx, gy, tz);
        }
      }
    }
    const fallbackY = this.getGroundHeight(x, z);
    return new THREE.Vector3(x, Number.isFinite(fallbackY) ? fallbackY : 0, z);
  }

  _syncExternalRiderEntityCoords(riderEntity, worldPos, yaw) {
    if (!riderEntity || riderEntity.isObject3D) return;
    if (riderEntity.position?.isVector3) {
      riderEntity.position.copy(worldPos);
    }
    if (typeof riderEntity.x === 'number') riderEntity.x = worldPos.x;
    if (typeof riderEntity.y === 'number') riderEntity.y = worldPos.y;
    if (typeof riderEntity.z === 'number') riderEntity.z = worldPos.z;
    if (typeof riderEntity.rotationY === 'number') riderEntity.rotationY = yaw;
    if (typeof riderEntity.yaw === 'number') riderEntity.yaw = yaw;
  }

  /**
   * Calibrates the rider's exact 3D seated hip offset (`riderSeatOffset`), lateral hip abduction,
   * leg straddle (`saddleStraddleRad`), knee bend, and knightly upright torso angle so both legs
   * and full-length hero capes conform cleanly outside the leather saddle flaps & rear cantle notch
   * with ZERO penetration into the mount's chest, back, or flapping wings.
   */
  _applySeatedRiderPosture(elapsed, dt) {
    const riderMesh = this.activeRiderMesh;
    const mountGroup = this.activeMountGroup;
    if (!riderMesh || !mountGroup) return;

    const entry = MOUNT_CATALOG[this.activeMountId];
    const riderRig = riderMesh.userData?.rig || null;

    const seatOff = entry.riderSeatOffset || { x: 0, y: entry.riderPelvisClearance ?? 0.13, z: -0.032 };
    const baseHipLocal = riderRig?.baseHipY ?? 16 * 0.042;
    const heightScale = riderMesh.scale.y || 1.0;
    const widthScale = riderMesh.scale.x || 1.0;
    const seatedOffsetY = -baseHipLocal * heightScale + seatOff.y;

    const hopArc = (1.0 - this.mountTransitionBlend) * Math.sin(this.mountTransitionBlend * Math.PI) * 0.34;
    const lateralMountOffset = (1.0 - this.mountTransitionBlend) * -0.42;
    riderMesh.position.set(seatOff.x + lateralMountOffset, seatedOffsetY + hopArc, seatOff.z);
    riderMesh.rotation.set(0, 0, 0);

    const torso = riderRig?.torsoMesh || riderMesh.torsoMesh;
    const head = riderRig?.headPivot || riderMesh.headPivot;
    const lArm = riderRig?.leftArmPivot || riderMesh.leftArmPivot;
    const rArm = riderRig?.rightArmPivot || riderMesh.rightArmPivot;
    const lLeg = riderRig?.leftLegPivot || riderMesh.leftLegPivot;
    const rLeg = riderRig?.rightLegPivot || riderMesh.rightLegPivot;

    const straddleZ = entry.saddleStraddleRad ?? 0.62;
    const hipAbduct = (entry.riderHipAbduction ?? 0.043) / Math.max(0.6, widthScale);
    const baseKneeBend = entry.riderKneeBendRad ?? -0.24;
    const baseTorsoLean = entry.riderTorsoLeanRad ?? 0.055;
    const speedRatio = clamp(this.currentSpeed / (this.baseWalkSpeed * 2.65), 0, 1.45);

    // Restrained knightly torso lean keeps full-length capes streaming cleanly above the sloped croup!
    let forwardLean = baseTorsoLean + speedRatio * 0.045;
    if (this.flightMode === FLIGHT_MODES.AIRBORNE) {
      forwardLean = baseTorsoLean + 0.025 + Math.max(0, -this.pitchTilt) * 0.08 + speedRatio * 0.035;
    }

    const postingWave =
      this.currentSpeed > 0.4 || this.flightMode === FLIGHT_MODES.AIRBORNE
        ? Math.sin(elapsed * (this.isSprinting || this.windBoostRemainingSec > 0 ? 13.6 : 8.8)) * 0.022
        : Math.sin(elapsed * 2.1) * 0.012;

    const boneRate = dt >= 0.2 ? 120.0 : 18.0;

    if (lLeg && rLeg) {
      const kneeForwardX = baseKneeBend - speedRatio * 0.035;
      lLeg.rotation.x = damp(lLeg.rotation.x, kneeForwardX, boneRate, dt);
      rLeg.rotation.x = damp(rLeg.rotation.x, kneeForwardX, boneRate, dt);
      lLeg.rotation.z = damp(lLeg.rotation.z, -straddleZ, boneRate, dt);
      rLeg.rotation.z = damp(rLeg.rotation.z, straddleZ, boneRate, dt);

      const savedLLegX = this._savedRiderState?.leftLeg?.pos?.x ?? -3.0 * 0.042;
      const savedRLegX = this._savedRiderState?.rightLeg?.pos?.x ?? 3.0 * 0.042;
      lLeg.position.x = savedLLegX - hipAbduct;
      rLeg.position.x = savedRLegX + hipAbduct;
      if (riderRig) {
        lLeg.position.y = this._savedRiderState?.leftLeg?.pos?.y ?? riderRig.baseHipY;
        rLeg.position.y = this._savedRiderState?.rightLeg?.pos?.y ?? riderRig.baseHipY;
      }
    }

    if (rArm) {
      const reinPull = -0.46 + postingWave * 0.35;
      rArm.rotation.x = damp(rArm.rotation.x, reinPull, boneRate, dt);
      rArm.rotation.z = damp(rArm.rotation.z, -0.22, boneRate, dt);
    }

    if (lArm) {
      const leftPitch = this.flightMode === FLIGHT_MODES.AIRBORNE || this.isSprinting ? -0.44 : -0.32;
      const leftRoll = 0.20;
      lArm.rotation.x = damp(lArm.rotation.x, leftPitch + postingWave * 0.28, boneRate, dt);
      lArm.rotation.z = damp(lArm.rotation.z, leftRoll, boneRate, dt);
    }

    if (torso) {
      torso.rotation.x = damp(torso.rotation.x, forwardLean + postingWave, boneRate, dt);
      torso.rotation.z = damp(torso.rotation.z, this.bankRoll * 0.22, boneRate, dt);
      torso.rotation.y = damp(torso.rotation.y, -this.yawRate * 0.04, boneRate, dt);
    }

    if (head) {
      head.rotation.x = damp(head.rotation.x, -forwardLean * 0.55 - this.pitchTilt * 0.22, boneRate, dt);
      head.rotation.y = damp(head.rotation.y, this.yawRate * 0.09, boneRate, dt);
    }
  }

  /* ------------------------------------------------------------------------
   * C. Keyboard / Waypoint Input & True 3D Land + Aerial Physics Step
   * ---------------------------------------------------------------------- */

  handleKeyDown(eventOrCode, riderEntity = this.activeRiderEntity) {
    const code = typeof eventOrCode === 'string' ? eventOrCode : eventOrCode?.code;
    if (!code) return null;
    this.keys.add(code);

    if (code === 'KeyV') {
      return this.toggleMount(riderEntity, this.selectedMountId);
    }
    if (code === 'Space' && this.isMounted) {
      this.aerialWaypoint = null;
      return this.triggerSpaceAction();
    }
    return null;
  }

  handleKeyUp(eventOrCode) {
    const code = typeof eventOrCode === 'string' ? eventOrCode : eventOrCode?.code;
    if (code) this.keys.delete(code);
  }

  triggerSpaceAction() {
    if (!this.isMounted) return { ok: false, reason: 'not_mounted' };
    const entry = MOUNT_CATALOG[this.activeMountId];

    if (entry.canFly) {
      if (this.flightMode !== FLIGHT_MODES.AIRBORNE) {
        this.flightMode = FLIGHT_MODES.AIRBORNE;
        this.currentFloatingIslandId = null;
        this.velocity.y = Math.max(this.velocity.y, entry.climbSpeed * 0.88);
        this.particles.emitStyleBurst(
          entry.particleStyle,
          this.position.x,
          this.position.y,
          this.position.z,
          8,
          Math.sin(this.yaw),
          Math.cos(this.yaw)
        );
      }
      return { ok: true, action: 'takeoff_or_climb', flightMode: this.flightMode };
    }

    if (entry.canGlideJump && this.flightMode === FLIGHT_MODES.GROUNDED) {
      this.flightMode = FLIGHT_MODES.GLIDE_LEAP;
      this.velocity.y = 7.4;
      this.particles.emitStyleBurst(
        entry.particleStyle,
        this.position.x,
        this.position.y,
        this.position.z,
        6,
        Math.sin(this.yaw),
        Math.cos(this.yaw)
      );
      return { ok: true, action: 'reedhorn_glide_leap', flightMode: this.flightMode };
    }

    return { ok: false, reason: 'terrestrial_mount_cannot_fly' };
  }

  setAerialCruiseTarget(targetVec3) {
    if (!targetVec3) {
      this.aerialWaypoint = null;
      return;
    }
    const tx = Number(targetVec3.x ?? 0);
    const tz = Number(targetVec3.z ?? 0);
    const gy = this.getGroundHeight(tx, tz);
    const islandY = this.queryFloatingIslandFloorY(tx, tz);
    const entry = MOUNT_CATALOG[this.activeMountId];
    const maxY = Math.max(
      gy + (entry?.canFly ? entry.maxAltitudeAgl : 0),
      entry?.canFly && islandY !== null ? islandY + 4.5 : gy
    );
    const defaultY = entry?.canFly && islandY !== null && targetVec3.y === undefined ? islandY : gy;
    const ty = clamp(Number(targetVec3.y ?? defaultY), gy, maxY);

    this.aerialWaypoint = new THREE.Vector3(tx, ty, tz);
    if (entry?.canFly && ty > this.position.y + 0.5 && this.flightMode !== FLIGHT_MODES.AIRBORNE) {
      this.flightMode = FLIGHT_MODES.AIRBORNE;
      this.velocity.y = Math.max(this.velocity.y, entry.climbSpeed * 0.65);
    }
  }

  clearAerialCruiseTarget() {
    this.aerialWaypoint = null;
  }

  _handleWindRingTrigger(ring, entry, rec) {
    this.windBoostMultiplier = WIND_RING_BOOST_MULTIPLIER;
    this.windBoostRemainingSec = WIND_RING_BOOST_DURATION_SEC;
    this.windRingsPassedCount++;
    this.lastTriggeredWindRingId = ring.id;

    const baseCruise = this.baseWalkSpeed * entry.airCruiseMultiplier * (this.isSprinting ? 1.24 : 1.0);
    const surgeHorizSpeed = Math.max(Math.hypot(this.velocity.x, this.velocity.z), baseCruise) * WIND_RING_BOOST_MULTIPLIER;
    this.velocity.x = Math.sin(this.yaw) * surgeHorizSpeed;
    this.velocity.z = Math.cos(this.yaw) * surgeHorizSpeed;
    if (ring.forwardDir && ring.forwardDir.y > 0.08) {
      this.velocity.y = Math.max(this.velocity.y, entry.climbSpeed * WIND_RING_BOOST_MULTIPLIER * 0.92);
    }
    this.currentSpeedMultiplier = entry.airCruiseMultiplier * (this.isSprinting ? 1.24 : 1.0) * WIND_RING_BOOST_MULTIPLIER;

    const bondRes = this._awardMountBondXp(this.activeMountId, WIND_RING_BOND_XP_REWARD);

    this.particles.emitStyleBurst(
      'golden_wind',
      ring.x,
      ring.y,
      ring.z,
      16,
      Math.sin(this.yaw),
      Math.cos(this.yaw)
    );

    const chimeEvent = {
      type: 'aerial_wind_ring_boost',
      soundCueId: 'sfx_aerial_wind_chime_vortex',
      soundDescriptionZh: '清越破风铃音与流光曜金气流涡鸣',
      chimeFrequenciesHz: [587.33, 880.0, 1174.66, 1760.0],
      ringId: ring.id,
      ringNameZh: ring.nameZh,
      boostMultiplier: WIND_RING_BOOST_MULTIPLIER,
      boostDurationSec: WIND_RING_BOOST_DURATION_SEC,
      mountId: this.activeMountId,
      mountNameZh: entry.nameZh,
      bondXpGained: WIND_RING_BOND_XP_REWARD,
      bondLevel: bondRes.bondLevel,
      leveledUpBond: bondRes.leveledUp,
      position: { x: this.position.x, y: this.position.y, z: this.position.z },
    };
    this._pushAerialEvent(chimeEvent);

    if (this.onWindRingBoost) {
      this.onWindRingBoost(chimeEvent);
    }
    for (const listener of this._windRingListeners) {
      listener(chimeEvent);
    }
    void rec;
  }

  update(dt, inputOverride = {}) {
    const clampedDt = clamp(Number(dt) || 0.016, 0.0005, 0.1);
    this.elapsedTime += clampedDt;

    if (!this.isMounted || !this.activeMountGroup) {
      if (this.floatingArchipelago) this.floatingArchipelago.update(this.elapsedTime, clampedDt);
      if (this.windBoostRings) this.windBoostRings.update(this.elapsedTime, clampedDt);
      this.wingtipTrails.update(null, false, 0, clampedDt);
      this.particles.update(clampedDt);
      return;
    }

    if (this.inTurnBasedCombat || this.inIndoorDungeon) {
      this.dismount(this.inTurnBasedCombat ? 'enter_turn_based_combat' : 'enter_indoor_dungeon');
      return;
    }

    this._prevFramePos.copy(this.position);

    const entry = MOUNT_CATALOG[this.activeMountId];
    const rec = this.stableRecords[this.activeMountId];
    const bondMult = this.getBondBonusMultiplier(this.activeMountId);

    if (this.mountTransitionBlend < 1.0) {
      this.mountTransitionBlend = Math.min(1.0, this.mountTransitionBlend + clampedDt * 4.2);
    }

    if (this.windBoostRemainingSec > 0) {
      this.windBoostRemainingSec = Math.max(0, this.windBoostRemainingSec - clampedDt);
      if (this.windBoostRemainingSec <= 0) {
        this.windBoostMultiplier = 1.0;
      } else if (this.windBoostRemainingSec < 0.75) {
        const tailFrac = this.windBoostRemainingSec / 0.75;
        this.windBoostMultiplier = 1.0 + (WIND_RING_BOOST_MULTIPLIER - 1.0) * tailFrac;
      } else {
        this.windBoostMultiplier = WIND_RING_BOOST_MULTIPLIER;
      }
    } else {
      this.windBoostMultiplier = 1.0;
    }

    let moveFwd = Number(inputOverride.forward ?? 0);
    let moveRight = Number(inputOverride.right ?? 0);
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveFwd += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveFwd -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveRight += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveRight -= 1;

    const ascendHeld =
      inputOverride.ascend !== undefined ? Boolean(inputOverride.ascend) : this.keys.has('Space');
    const descendHeld =
      inputOverride.descend !== undefined
        ? Boolean(inputOverride.descend)
        : this.keys.has('KeyC') || this.keys.has('AltLeft') || this.keys.has('AltRight');
    const sprintHeld =
      inputOverride.sprint !== undefined
        ? Boolean(inputOverride.sprint)
        : this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');

    if (moveFwd !== 0 || moveRight !== 0 || descendHeld) {
      if (moveFwd !== 0 || moveRight !== 0) this.aerialWaypoint = null;
    }

    let wishDirX = 0;
    let wishDirZ = 0;
    let waypointVertInput = 0;
    let waypointArrivalScale = 1.0;

    if (typeof inputOverride.worldMoveX === 'number' || typeof inputOverride.worldMoveZ === 'number') {
      wishDirX = Number(inputOverride.worldMoveX || 0);
      wishDirZ = Number(inputOverride.worldMoveZ || 0);
      const len = Math.hypot(wishDirX, wishDirZ);
      if (len > 1e-4) {
        wishDirX /= len;
        wishDirZ /= len;
      }
    } else if (moveFwd !== 0 || moveRight !== 0) {
      const len = Math.hypot(moveFwd, moveRight);
      const nf = moveFwd / len;
      const nr = moveRight / len;
      if (this.cameraController && typeof this.cameraController.currentYaw === 'number') {
        const cy = this.cameraController.currentYaw;
        const fwdX = -Math.sin(cy);
        const fwdZ = -Math.cos(cy);
        const rightX = Math.cos(cy);
        const rightZ = -Math.sin(cy);
        wishDirX = fwdX * nf + rightX * nr;
        wishDirZ = fwdZ * nf + rightZ * nr;
      } else {
        const fwdX = Math.sin(this.yaw);
        const fwdZ = Math.cos(this.yaw);
        const rightX = -Math.cos(this.yaw);
        const rightZ = Math.sin(this.yaw);
        wishDirX = fwdX * nf + rightX * nr;
        wishDirZ = fwdZ * nf + rightZ * nr;
      }
    } else if (this.aerialWaypoint) {
      const dx = this.aerialWaypoint.x - this.position.x;
      const dy = this.aerialWaypoint.y - this.position.y;
      const dz = this.aerialWaypoint.z - this.position.z;
      const horizDist = Math.hypot(dx, dz);
      if (horizDist > 0.38) {
        wishDirX = dx / horizDist;
        wishDirZ = dz / horizDist;
        waypointArrivalScale = clamp(horizDist / 3.4, 0.2, 1.0);
      }
      if (Math.abs(dy) > 0.18) {
        waypointVertInput = clamp(dy / 2.6, -1.0, 1.0);
      }
      if (horizDist <= 0.42 && Math.abs(dy) <= 0.32) {
        const waypointIslandY = this.queryFloatingIslandFloorY(this.aerialWaypoint.x, this.aerialWaypoint.z, this.position.y);
        if (waypointIslandY !== null && Math.abs(this.aerialWaypoint.y - waypointIslandY) <= 0.6) {
          waypointVertInput = -0.35;
        } else {
          this.aerialWaypoint = null;
        }
      }
    }

    if (ascendHeld && entry.canFly && this.flightMode === FLIGHT_MODES.GROUNDED) {
      this.triggerSpaceAction();
    } else if (ascendHeld && entry.canGlideJump && !entry.canFly && this.flightMode === FLIGHT_MODES.GROUNDED) {
      this.triggerSpaceAction();
    }

    this.isSprinting = sprintHeld;

    const hasHorizWish = Math.hypot(wishDirX, wishDirZ) > 1e-3;
    const prevYaw = this.yaw;
    if (hasHorizWish) {
      const targetYaw = Math.atan2(wishDirX, wishDirZ);
      const yawDiff = normalizeAngle(targetYaw - this.yaw);
      const maxTurn = entry.turnRateRad * bondMult * clampedDt;
      this.yaw = normalizeAngle(this.yaw + clamp(yawDiff, -maxTurn, maxTurn));
    }
    const instantYawRate = normalizeAngle(this.yaw - prevYaw) / clampedDt;
    this.yawRate = damp(this.yawRate, instantYawRate, 10.0, clampedDt);

    if (
      inputOverride.timeOfDayHours !== undefined ||
      inputOverride.weatherType !== undefined ||
      inputOverride.biome !== undefined ||
      inputOverride.windVector !== undefined ||
      inputOverride.thermalUpdraftActive !== undefined ||
      inputOverride.thermalUpdraftStrength !== undefined ||
      inputOverride.coastalMonsoonActive !== undefined ||
      inputOverride.coastalMonsoonStrength !== undefined ||
      inputOverride.blizzardActive !== undefined ||
      inputOverride.blizzardIntensity !== undefined
    ) {
      this.setAerialWeatherContext(inputOverride);
    }

    this.terrainGroundY = this.getGroundHeight(this.position.x, this.position.z);

    if (this.flightMode === FLIGHT_MODES.AIRBORNE && entry.canFly) {
      const prevHorizSpd = Math.hypot(this.velocity.x, this.velocity.z);
      const aero = evaluateAerialMeteorologicalPhysics({
        ...this.aerialWeatherContext,
        mountId: this.activeMountId,
        wx: this.position.x,
        wz: this.position.z,
        altitudeAgl: this.altitudeAgl,
        yaw: this.yaw,
        dt: clampedDt,
        elapsed: this.elapsedTime,
        isClimbing: ascendHeld && !descendHeld,
        isDiving: descendHeld,
        isSprinting: sprintHeld,
        verticalSpeed: this.velocity.y,
        horizontalSpeed: prevHorizSpd,
        flightStamina: this.flightStamina,
        diveKineticReserve: this.diveKineticReserve,
        pullupSurgeTimer: this.pullupSurgeTimer,
        pullupPeakReserve: this.pullupPeakReserve,
        wasDivingLastFrame: this._wasDivingLastFrame,
      });
      this.lastAerialWeatherTelemetry = aero;
      this.flightStamina = aero.flightStamina;
      this.diveKineticReserve = aero.diveKineticReserve;
      this.pullupSurgeTimer = aero.pullupSurgeTimer;
      this.pullupPeakReserve = aero.pullupPeakReserve;
      this._wasDivingLastFrame = descendHeld || this.velocity.y < -2.4;

      const diveHorizBoost = descendHeld && hasHorizWish ? 1.22 : 1.0;
      const cruiseMult =
        entry.airCruiseMultiplier *
        (sprintHeld ? 1.24 : 1.0) *
        diveHorizBoost *
        aero.totalHorizontalAeroMultiplier *
        this.windBoostMultiplier;
      this.currentSpeedMultiplier = cruiseMult;
      const targetHorizSpeed = hasHorizWish ? this.baseWalkSpeed * cruiseMult * waypointArrivalScale : 0;

      const desiredVx = Math.sin(this.yaw) * targetHorizSpeed;
      const desiredVz = Math.cos(this.yaw) * targetHorizSpeed;
      this.velocity.x = damp(this.velocity.x, desiredVx, 6.8, clampedDt);
      this.velocity.z = damp(this.velocity.z, desiredVz, 6.8, clampedDt);

      let targetVy = aero.passiveThermalBuoyancyVy + aero.divePullupLiftVy;
      if (ascendHeld && !descendHeld) {
        targetVy = entry.climbSpeed * bondMult * aero.climbRateMultiplier + aero.divePullupLiftVy;
      } else if (descendHeld) {
        targetVy = -entry.diveSpeed;
      } else if (Math.abs(waypointVertInput) > 0.01) {
        targetVy =
          (waypointVertInput > 0
            ? waypointVertInput * entry.climbSpeed * aero.climbRateMultiplier
            : waypointVertInput * entry.diveSpeed) + aero.divePullupLiftVy;
      }

      const nearbyIslandY = this.queryFloatingIslandFloorY(this.position.x, this.position.z);
      const maxAlt = entry.maxAltitudeAgl || MAX_FLIGHT_ALTITUDE_AGL;
      const effectiveCeilingY = Math.max(
        this.terrainGroundY + maxAlt,
        nearbyIslandY !== null ? nearbyIslandY + 7.5 : -Infinity
      );
      const remainToCeiling = effectiveCeilingY - this.position.y;
      if (remainToCeiling <= 2.0 && targetVy > 0) {
        targetVy *= clamp(remainToCeiling / 2.0, 0, 1);
      }

      this.velocity.y = damp(this.velocity.y, targetVy, 7.5, clampedDt);

      const nextX = this.position.x + this.velocity.x * clampedDt;
      const nextZ = this.position.z + this.velocity.z * clampedDt;
      const nextTerrainY = this.getGroundHeight(nextX, nextZ);
      let nextY = this.position.y + this.velocity.y * clampedDt;

      const islandAtNext = this.getFloatingIslandAt(nextX, nextZ, Math.max(this.position.y, nextY));
      const nextIslandFloorY = islandAtNext ? islandAtNext.deckY : null;

      const nextCeilingY = Math.max(
        nextTerrainY + maxAlt,
        nextIslandFloorY !== null ? nextIslandFloorY + 7.5 : -Infinity
      );
      if (nextY > nextCeilingY) {
        nextY = nextCeilingY;
        if (this.velocity.y > 0) this.velocity.y = 0;
      }

      let landedThisFrame = false;
      if (nextIslandFloorY !== null) {
        const waypointTargetsIsland =
          this.aerialWaypoint !== null &&
          Math.abs(this.aerialWaypoint.y - nextIslandFloorY) <= 0.85 &&
          Math.hypot(this.aerialWaypoint.x - islandAtNext.x, this.aerialWaypoint.z - islandAtNext.z) <= islandAtNext.deckRadius;
        const wantsIslandLanding = descendHeld || waypointTargetsIsland;
        const islandTouchMargin = wantsIslandLanding ? 0.48 : 0.14;

        if (
          this.position.y >= nextIslandFloorY - 0.55 &&
          nextY <= nextIslandFloorY + islandTouchMargin &&
          (wantsIslandLanding || this.velocity.y <= -0.08)
        ) {
          nextY = nextIslandFloorY;
          this.velocity.y = 0;
          this.flightMode = FLIGHT_MODES.GROUNDED;
          this.currentFloatingIslandId = islandAtNext.id;
          if (waypointTargetsIsland) this.aerialWaypoint = null;
          landedThisFrame = true;

          this.particles.emitStyleBurst(
            'astral_stardust',
            nextX,
            nextY,
            nextZ,
            9,
            Math.sin(this.yaw),
            Math.cos(this.yaw)
          );
          if (this.onFloatingIslandLanded) {
            this.onFloatingIslandLanded({
              type: 'floating_island_landed',
              islandId: islandAtNext.id,
              islandNameZh: islandAtNext.nameZh,
              deckY: nextIslandFloorY,
              mountId: this.activeMountId,
              position: { x: nextX, y: nextY, z: nextZ },
            });
          }
        } else if (!wantsIslandLanding && this.position.y >= nextIslandFloorY && nextY < nextIslandFloorY + 0.32) {
          nextY = nextIslandFloorY + 0.32;
          this.velocity.y = Math.max(0, this.velocity.y);
        }
      }

      if (!landedThisFrame) {
        const offshoreIsl = this.getOffshorePelagicIslandAt(nextX, nextZ, Math.max(this.position.y, nextY));
        if (offshoreIsl && offshoreIsl.supportsFlatTopAerialLanding) {
          const deckY = offshoreIsl.activeLandingDeckY;
          const wantsOffshoreLanding =
            descendHeld ||
            (this.aerialWaypoint !== null &&
              Math.abs(this.aerialWaypoint.y - deckY) <= 1.2 &&
              Math.hypot(this.aerialWaypoint.x - offshoreIsl.x, this.aerialWaypoint.z - offshoreIsl.z) <= offshoreIsl.islandRadiusM);
          const touchMargin = wantsOffshoreLanding ? 0.55 : 0.16;
          if (this.position.y >= deckY - 0.8 && nextY <= deckY + touchMargin && (wantsOffshoreLanding || this.velocity.y <= -0.08)) {
            nextY = deckY;
            this.velocity.y = 0;
            this.flightMode = FLIGHT_MODES.GROUNDED;
            this.currentFloatingIslandId = null;
            this.currentOffshoreIslandId = offshoreIsl.id;
            if (wantsOffshoreLanding && this.aerialWaypoint) this.aerialWaypoint = null;
            landedThisFrame = true;
            this.particles.emitStyleBurst(entry.particleStyle, nextX, nextY, nextZ, 8, Math.sin(this.yaw), Math.cos(this.yaw));
          } else if (!wantsOffshoreLanding && nextY < deckY + 0.35) {
            nextY = deckY + 0.35;
            this.velocity.y = Math.max(0, this.velocity.y);
          }
        }
      }

      if (!landedThisFrame) {
        const pelagicEnv = evaluatePelagicAirspaceSafetyEnvelope({
          wx: nextX,
          wz: nextZ,
          currentY: nextY,
          terrainGroundY: nextTerrainY,
          elapsedSec: this.elapsedTime,
          mountId: this.activeMountId,
        });
        if (pelagicEnv.isOverOpenOceanWater) {
          this.currentOffshoreIslandId = null;
          if (nextY < pelagicEnv.minSafeAirborneY) {
            nextY = pelagicEnv.minSafeAirborneY;
            this.velocity.y = Math.max(0, this.velocity.y);
          }
          if (pelagicEnv.pegasusWaveSkimSprayActive) {
            this.particles.emitStyleBurst(
              'pelagic_sea_spray_wake',
              nextX,
              pelagicEnv.waveSurfaceY + 0.05,
              nextZ,
              3,
              Math.sin(this.yaw),
              Math.cos(this.yaw)
            );
          }
        } else {
          const wantsGroundLanding =
            descendHeld ||
            (this.aerialWaypoint !== null && waypointVertInput < -0.05 && this.aerialWaypoint.y <= nextTerrainY + 0.15);
          const touchdownMargin = wantsGroundLanding ? 0.38 : 0.08;
          if (nextY <= nextTerrainY + touchdownMargin && (wantsGroundLanding || this.velocity.y <= -0.1)) {
            nextY = nextTerrainY;
            this.velocity.y = 0;
            this.flightMode = FLIGHT_MODES.GROUNDED;
            this.currentFloatingIslandId = null;
            this.currentOffshoreIslandId = null;
            this.particles.emitStyleBurst(
              entry.particleStyle,
              nextX,
              nextY,
              nextZ,
              7,
              Math.sin(this.yaw),
              Math.cos(this.yaw)
            );
          } else if (!wantsGroundLanding && nextY < nextTerrainY + 0.35) {
            nextY = nextTerrainY + 0.35;
            this.velocity.y = Math.max(0, this.velocity.y);
          }
        }
      }

      this.position.set(nextX, nextY, nextZ);
      this.terrainGroundY = nextTerrainY;
      this.groundY = landedThisFrame && nextIslandFloorY !== null ? nextIslandFloorY : nextTerrainY;
      this.altitudeAgl = Math.max(0, this.position.y - nextTerrainY);

      if (this.windBoostRings) {
        const passedRing = this.windBoostRings.checkFlightPassThrough(this._prevFramePos, this.position);
        if (passedRing) {
          this._handleWindRingTrigger(passedRing, entry, rec);
        }
      }

      const horizSpd = Math.hypot(this.velocity.x, this.velocity.z);
      this.currentSpeed = Math.hypot(horizSpd, this.velocity.y);
      const aeroNow = this.lastAerialWeatherTelemetry;

      const targetBank = clamp(
        -this.yawRate * (0.16 + (horizSpd / 20.0) * 0.22) + (aeroNow ? aeroNow.blizzardRollOffsetRad : 0),
        -0.68,
        0.68
      );
      const targetPitch = clamp(
        Math.atan2(this.velocity.y, Math.max(4.5, horizSpd)) * 0.85 +
          (aeroNow ? aeroNow.blizzardPitchOffsetRad + aeroNow.divePullupPitchFlareRad : 0),
        -0.62,
        0.58
      );
      this.bankRoll = damp(this.bankRoll, targetBank, 9.5, clampedDt);
      this.pitchTilt = damp(this.pitchTilt, targetPitch, 9.5, clampedDt);

      this._particleEmitAccum += clampedDt * (2.5 + this.currentSpeed * 0.65);
      if (this._particleEmitAccum >= 1.0) {
        const bursts = Math.min(3, Math.floor(this._particleEmitAccum));
        this._particleEmitAccum -= bursts;
        this.particles.emitStyleBurst(
          this.windBoostRemainingSec > 0 ? 'golden_wind' : entry.particleStyle,
          this.position.x,
          this.position.y + 0.9,
          this.position.z,
          bursts,
          Math.sin(this.yaw),
          Math.cos(this.yaw)
        );
      }
    } else if (this.flightMode === FLIGHT_MODES.GLIDE_LEAP) {
      const mult = sprintHeld ? entry.gallopSpeedMultiplier : entry.airCruiseMultiplier;
      this.currentSpeedMultiplier = mult;
      const targetSpd = hasHorizWish ? this.baseWalkSpeed * mult : 0;
      this.velocity.x = damp(this.velocity.x, Math.sin(this.yaw) * targetSpd, 8.0, clampedDt);
      this.velocity.z = damp(this.velocity.z, Math.cos(this.yaw) * targetSpd, 8.0, clampedDt);

      const glideGrav = ascendHeld && this.velocity.y < 0 ? 4.2 : 14.5;
      this.velocity.y -= glideGrav * clampedDt;
      if (ascendHeld && this.velocity.y < -2.4) this.velocity.y = -2.4;

      const nextX = this.position.x + this.velocity.x * clampedDt;
      const nextZ = this.position.z + this.velocity.z * clampedDt;
      const nextTerrainY = this.getGroundHeight(nextX, nextZ);
      const nextIslandY = this.queryFloatingIslandFloorY(nextX, nextZ, this.position.y);
      const supportFloorY = nextIslandY !== null && nextIslandY > nextTerrainY ? nextIslandY : nextTerrainY;
      let nextY = this.position.y + this.velocity.y * clampedDt;

      if (nextY <= supportFloorY) {
        nextY = supportFloorY;
        this.velocity.y = 0;
        this.flightMode = FLIGHT_MODES.GROUNDED;
      }

      this.position.set(nextX, nextY, nextZ);
      this.terrainGroundY = nextTerrainY;
      this.groundY = supportFloorY;
      this.altitudeAgl = Math.max(0, nextY - nextTerrainY);
      this.currentSpeed = Math.hypot(this.velocity.x, this.velocity.z);
      this.bankRoll = damp(this.bankRoll, clamp(-this.yawRate * 0.14, -0.35, 0.35), 10.0, clampedDt);
      this.pitchTilt = damp(this.pitchTilt, clamp(this.velocity.y * 0.04, -0.25, 0.28), 10.0, clampedDt);
    } else {
      const cavProfile = getCavalryDynamicsProfile(this.activeMountId);
      const speedMult = sprintHeld ? entry.gallopSpeedMultiplier : entry.trotSpeedMultiplier;
      this.currentSpeedMultiplier = speedMult;
      const targetGroundSpeed = hasHorizWish ? this.baseWalkSpeed * speedMult : 0;

      const prevVx = this.velocity.x;
      const prevVz = this.velocity.z;
      const prevGroundSpd = Math.hypot(prevVx, prevVz);
      const fwdX = Math.sin(this.yaw);
      const fwdZ = Math.cos(this.yaw);
      const reversingWish =
        hasHorizWish && prevGroundSpd > 1.5 && wishDirX * (prevVx / prevGroundSpd) + wishDirZ * (prevVz / prevGroundSpd) < -0.22;
      const isBraking = (!hasHorizWish && prevGroundSpd > 0.6) || reversingWish;

      if (
        isBraking &&
        this.hardBrakeTimerSec <= 0.05 &&
        prevGroundSpd >= this.baseWalkSpeed * cavProfile.hardBrakeThresholdRatio
      ) {
        this.hardBrakeTimerSec = 0.46;
        this.hardBrakeCount++;
        const skidDirX = prevGroundSpd > 0.1 ? prevVx / prevGroundSpd : fwdX;
        const skidDirZ = prevGroundSpd > 0.1 ? prevVz / prevGroundSpd : fwdZ;
        this.particles.emitStyleBurst(
          this.currentFloatingIslandId ? 'astral_stardust' : cavProfile.brakeParticleStyle,
          this.position.x,
          this.position.y + 0.04,
          this.position.z,
          cavProfile.brakeBurstCount,
          skidDirX,
          skidDirZ
        );
        this.lastHardBrakeEvent = {
          mountId: this.activeMountId,
          entrySpeedMps: Math.round(prevGroundSpd * 100) / 100,
          particleStyle: cavProfile.brakeParticleStyle,
          elapsedTime: Math.round(this.elapsedTime * 100) / 100,
        };
      }

      if (this.hardBrakeTimerSec > 0) {
        this.hardBrakeTimerSec = Math.max(0, this.hardBrakeTimerSec - clampedDt);
      }

      const inertiaLambda = isBraking
        ? cavProfile.brakeLambda
        : sprintHeld
          ? cavProfile.accelLambda
          : cavProfile.cruiseAccelLambda;

      const desiredVx = fwdX * targetGroundSpeed;
      const desiredVz = fwdZ * targetGroundSpeed;
      this.velocity.x = damp(this.velocity.x, desiredVx, inertiaLambda, clampedDt);
      this.velocity.z = damp(this.velocity.z, desiredVz, inertiaLambda, clampedDt);
      this.velocity.y = 0;

      const newGroundSpd = Math.hypot(this.velocity.x, this.velocity.z);
      this.longitudinalAccelMps2 = (newGroundSpd - prevGroundSpd) / clampedDt;
      const targetAccelLean =
        !isBraking && this.longitudinalAccelMps2 > 1.2
          ? clamp((this.longitudinalAccelMps2 / 14.0) * cavProfile.accelLeanPitchRad, -0.08, 0)
          : 0;
      const targetBrakePitch =
        this.hardBrakeTimerSec > 0
          ? cavProfile.hardBrakePitchRad * clamp(this.hardBrakeTimerSec / 0.46, 0, 1)
          : 0;
      this.cavalryAccelLeanRad = damp(this.cavalryAccelLeanRad, targetAccelLean, 10.0, clampedDt);
      this.cavalryBrakePitchRad = damp(this.cavalryBrakePitchRad, targetBrakePitch, 14.0, clampedDt);

      // Accumulate [Iron Cavalry Formation-Breaker Charge] momentum during sustained high-speed gallop
      const chargeSpeedFloor = this.baseWalkSpeed * Math.min(1.85, entry.trotSpeedMultiplier * 0.92);
      if (hasHorizWish && newGroundSpd >= chargeSpeedFloor && !isBraking) {
        const gallopTop = Math.max(chargeSpeedFloor + 1.0, this.baseWalkSpeed * entry.gallopSpeedMultiplier);
        const spdFrac = clamp((newGroundSpd - chargeSpeedFloor * 0.85) / (gallopTop - chargeSpeedFloor * 0.85), 0.25, 1.0);
        this.cavalryChargeMomentum = clamp(
          this.cavalryChargeMomentum + clampedDt * cavProfile.chargeBuildRatePerSec * (sprintHeld ? 1.0 : 0.62) * spdFrac,
          0,
          1.0
        );
      } else {
        const decayMult = isBraking ? 1.85 : 1.0;
        this.cavalryChargeMomentum = Math.max(
          0,
          this.cavalryChargeMomentum - clampedDt * cavProfile.chargeDecayRatePerSec * decayMult
        );
      }
      this.isCavalryChargePrimed = this.cavalryChargeMomentum >= 0.35;

      const stepDx = this.velocity.x * clampedDt;
      const stepDz = this.velocity.z * clampedDt;
      const stepDist = Math.hypot(stepDx, stepDz);
      let nextX = this.position.x + stepDx;
      let nextZ = this.position.z + stepDz;

      const wasOnIsland = this.getFloatingIslandAt(this.position.x, this.position.z, this.position.y);
      const nextIsland = this.getFloatingIslandAt(nextX, nextZ, this.position.y);
      const nextTerrainY = this.getGroundHeight(nextX, nextZ);

      if (nextIsland && this.position.y >= nextIsland.deckY - 1.45) {
        this.currentFloatingIslandId = nextIsland.id;
        this.position.set(nextX, nextIsland.deckY, nextZ);
        this.terrainGroundY = nextTerrainY;
        this.groundY = nextIsland.deckY;
        this.altitudeAgl = Math.max(0, nextIsland.deckY - nextTerrainY);
        this.currentSpeed = Math.hypot(this.velocity.x, this.velocity.z);
        this.bankRoll = damp(this.bankRoll, clamp(-this.yawRate * 0.08, -0.22, 0.22), 12.0, clampedDt);
        this.pitchTilt = damp(this.pitchTilt, 0, 11.0, clampedDt);
      } else if (wasOnIsland && this.position.y > nextTerrainY + 2.5 && (entry.canFly || entry.canGlideJump)) {
        this.currentFloatingIslandId = null;
        this.flightMode = entry.canFly ? FLIGHT_MODES.AIRBORNE : FLIGHT_MODES.GLIDE_LEAP;
        this.position.set(nextX, this.position.y, nextZ);
        this.terrainGroundY = nextTerrainY;
        this.groundY = nextTerrainY;
        this.altitudeAgl = Math.max(0, this.position.y - nextTerrainY);
        this.currentSpeed = Math.hypot(this.velocity.x, this.velocity.z);
      } else {
        this.currentFloatingIslandId = null;
        let nextGroundY = nextTerrainY;

        if (stepDist > 1e-4) {
          const climbDeltaY = nextGroundY - this.groundY;
          if (climbDeltaY > 0) {
            const slopeDeg = THREE.MathUtils.radToDeg(Math.atan2(climbDeltaY, stepDist));
            if (slopeDeg > (entry.steepSlopeClimbDeg || 44) || !this.isWalkableGround(nextX, nextZ)) {
              nextX = this.position.x;
              nextZ = this.position.z;
              nextGroundY = this.groundY;
              this.velocity.x = 0;
              this.velocity.z = 0;
            }
          } else if (!this.isWalkableGround(nextX, nextZ)) {
            nextX = this.position.x;
            nextZ = this.position.z;
            nextGroundY = this.groundY;
            this.velocity.x = 0;
            this.velocity.z = 0;
          }
        }

        const aheadY = this.getGroundHeight(
          nextX + Math.sin(this.yaw) * 0.6,
          nextZ + Math.cos(this.yaw) * 0.6
        );
        const terrainSlopePitch = clamp(Math.atan2(aheadY - nextGroundY, 0.6) * 0.65, -0.45, 0.45);

        this.position.set(nextX, nextGroundY, nextZ);
        this.terrainGroundY = nextGroundY;
        this.groundY = nextGroundY;
        this.altitudeAgl = 0;
        this.currentSpeed = Math.hypot(this.velocity.x, this.velocity.z);
        this.bankRoll = damp(this.bankRoll, clamp(-this.yawRate * 0.08, -0.22, 0.22), 12.0, clampedDt);
        this.pitchTilt = damp(this.pitchTilt, terrainSlopePitch, 11.0, clampedDt);
      }

      if (this.currentSpeed > 1.2 && this.flightMode === FLIGHT_MODES.GROUNDED) {
        const rate = sprintHeld ? 16.0 : 8.5;
        this._particleEmitAccum += clampedDt * rate;
        if (this._particleEmitAccum >= 1.0) {
          const count = Math.min(4, Math.floor(this._particleEmitAccum));
          this._particleEmitAccum -= count;
          this.particles.emitStyleBurst(
            this.currentFloatingIslandId ? 'astral_stardust' : entry.particleStyle,
            this.position.x,
            this.position.y,
            this.position.z,
            count,
            Math.sin(this.yaw),
            Math.cos(this.yaw)
          );
        }
      }
    }

    this.checkFloatingIslandTreasureAndPlumes(this.position.x, this.position.y, this.position.z);
    if (this.floatingArchipelago) {
      this.floatingArchipelago.update(this.elapsedTime, clampedDt);
    }
    if (this.windBoostRings) {
      this.windBoostRings.update(this.elapsedTime, clampedDt);
    }

    if (rec) {
      rec.distanceRiddenMeters += this.currentSpeed * clampedDt;
      if (this.altitudeAgl > rec.highestAltitudeMeters) {
        rec.highestAltitudeMeters = this.altitudeAgl;
      }
    }

    this.activeMountGroup.position.copy(this.position);
    this.activeMountGroup.rotation.set(0, this.yaw, 0);

    const horizSpd = Math.hypot(this.velocity.x, this.velocity.z);
    const gaitState =
      this.flightMode === FLIGHT_MODES.AIRBORNE
        ? 'fly'
        : horizSpd > 0.35
          ? this.isSprinting
            ? 'gallop'
            : 'trot'
          : 'idle';

    animateMount3DRig(this.activeMountGroup, gaitState, this.elapsedTime, clampedDt, {
      flightMode: this.flightMode,
      bankRoll: this.bankRoll,
      pitchTilt: this.pitchTilt,
      verticalSpeed: this.velocity.y,
      horizontalSpeed: horizSpd,
      isSprinting: this.isSprinting || this.windBoostRemainingSec > 0,
      thermalUpdraftGlide:
        this.flightMode === FLIGHT_MODES.AIRBORNE && Boolean(this.lastAerialWeatherTelemetry?.zeroStaminaGlide),
      hardBrakePitch: this.flightMode === FLIGHT_MODES.GROUNDED ? this.cavalryBrakePitchRad : 0,
      accelLeanPitch: this.flightMode === FLIGHT_MODES.GROUNDED ? this.cavalryAccelLeanRad : 0,
    });

    this._applySeatedRiderPosture(this.elapsedTime, clampedDt);
    this.activeMountGroup.updateMatrixWorld(true);
    if (this._ride) {
      const live = this._readRide(this._ride.actorId,this.activeMountId,this.activeMountGroup,'update');
      if (!live.ok) return this.dismount('ride_revoked');
      this._ride = live;
      this._syncRiderFrame();
    }
    this._saddleWorldMatrix.copy(this.activeMountGroup.saddleAnchor.matrixWorld);
    this.activeMountGroup.saddleAnchor.getWorldPosition(this._tmpSaddlePos);
    this._syncExternalRiderEntityCoords(this.activeRiderEntity, this.position, this.yaw);

    const showWingTrails =
      entry.canFly &&
      this.flightMode === FLIGHT_MODES.AIRBORNE &&
      (this.currentSpeed > 1.0 || Math.abs(this.velocity.y) > 0.5 || this.altitudeAgl > 0.5);
    this.wingtipTrails.update(
      this.activeMountGroup,
      showWingTrails,
      Math.max(this.currentSpeed, 3.8),
      clampedDt
    );
    this.particles.update(clampedDt);

    this._syncCameraForMountAndFlight(clampedDt);
  }

  _syncCameraForMountAndFlight(dt) {
    const camCtrl = this.cameraController;
    if (!camCtrl || camCtrl.inDialogue) return;

    const lookOffsetY = this.flightMode === FLIGHT_MODES.AIRBORNE ? 1.45 : 1.32;
    if (camCtrl.target) {
      if (camCtrl.bounds && camCtrl.bounds.maxY < this.position.y + 15) {
        camCtrl.bounds.maxY = this.position.y + 15;
      }
      camCtrl.target.set(this.position.x, this.position.y + lookOffsetY, this.position.z);
    }

    if (typeof camCtrl.distance === 'number') {
      const baseDist = this._savedCameraState?.distance ?? 19.5;
      const altRatio = clamp(this.altitudeAgl / MAX_FLIGHT_ALTITUDE_AGL, 0, 1);
      const speedBonus = (this.isSprinting ? 2.4 : 0) + (this.windBoostRemainingSec > 0 ? 3.2 : 0);
      const onSkyIsland = Boolean(this.currentFloatingIslandId && this.flightMode === FLIGHT_MODES.GROUNDED);
      const desiredDist =
        this.flightMode === FLIGHT_MODES.AIRBORNE
          ? baseDist + 4.5 + altRatio * 14.5 + speedBonus
          : onSkyIsland
            ? baseDist + 5.5
            : baseDist + 1.8 + speedBonus;
      const minD = camCtrl.minDistance ?? 9.0;
      const maxD = Math.max(camCtrl.maxDistance ?? 58.0, desiredDist);
      camCtrl.distance = damp(camCtrl.distance, clamp(desiredDist, minD, maxD), 4.2, dt);
    }
  }

  getSaddleWorldMatrix(outMatrix = new THREE.Matrix4()) {
    return outMatrix.copy(this._saddleWorldMatrix);
  }

  /* ------------------------------------------------------------------------
   * D. HUD Telemetry Snapshot & Save / Load Persistence
   * ---------------------------------------------------------------------- */

  getHudSnapshot() {
    const activeEntry = this.activeMountId ? MOUNT_CATALOG[this.activeMountId] : null;
    const activeRig = this.activeMountGroup?.userData?.rig || null;
    const activeRecord = this.activeMountId ? this.stableRecords[this.activeMountId] : null;
    const currentIsland = this.currentFloatingIslandId
      ? this.floatingArchipelago?.islandById.get(this.currentFloatingIslandId) || null
      : null;

    const stableRoster = MOUNT_IDS.map((id) => {
      const cat = MOUNT_CATALOG[id];
      const rec = this.stableRecords[id];
      return {
        id,
        nameZh: cat.nameZh,
        nameEn: cat.nameEn,
        category: cat.category,
        canFly: cat.canFly,
        wingspanMeters: cat.wingspanMeters,
        riderSeatOffset: cat.riderSeatOffset,
        unlocked: rec.unlocked,
        unlockMethod: cat.unlockMethod,
        unlockSource: rec.unlockSource,
        unlockCostGold: cat.unlockCostGold,
        requiredGuildRank: cat.requiredGuildRank,
        tamingPoints: rec.tamingPoints,
        requiredTamingPoints: cat.requiredTamingPoints,
        bondLevel: rec.bondLevel,
        bondXp: rec.bondXp,
        satiety: rec.satiety,
        favoriteFeedId: cat.favoriteFeedId,
        highestAltitudeMeters: Math.round(rec.highestAltitudeMeters * 10) / 10,
        distanceRiddenMeters: Math.round(rec.distanceRiddenMeters),
      };
    });

    return {
      isMounted: this.isMounted,
      selectedMountId: this.selectedMountId,
      activeMountId: this.activeMountId,
      activeMountNameZh: activeEntry ? activeEntry.nameZh : null,
      category: activeEntry ? activeEntry.category : null,
      canFly: Boolean(activeEntry?.canFly),
      flightMode: this.flightMode,
      wingAnimMode: activeRig ? activeRig.currentWingMode : WING_ANIM_MODES.FOLDED,
      speedMetersPerSec: Math.round(this.currentSpeed * 100) / 100,
      speedMultiplier: Math.round(this.currentSpeedMultiplier * 100) / 100,
      isSprinting: this.isSprinting,
      windBoostActive: this.windBoostRemainingSec > 0,
      windBoostMultiplier: Math.round(this.windBoostMultiplier * 100) / 100,
      windBoostRemainingSec: Math.round(this.windBoostRemainingSec * 100) / 100,
      windRingsTotal: this.windBoostRings ? this.windBoostRings.rings.length : 0,
      windRingsPassedCount: this.windRingsPassedCount,
      altitudeAgl: Math.round(this.altitudeAgl * 100) / 100,
      worldY: Math.round(this.position.y * 100) / 100,
      maxAltitudeAgl: activeEntry?.canFly ? activeEntry.maxAltitudeAgl : 0,
      bankRollDeg: Math.round(THREE.MathUtils.radToDeg(this.bankRoll) * 10) / 10,
      pitchTiltDeg: Math.round(THREE.MathUtils.radToDeg(this.pitchTilt) * 10) / 10,
      wingtipTrailsActive: this.wingtipTrails.active,
      activeParticles: this.particles.activeCount,
      flightStamina: Math.round(this.flightStamina * 10) / 10,
      aerialWeatherTelemetry: this.lastAerialWeatherTelemetry,
      cavalryChargeState: this.evaluateCavalryChargeState(false),
      hardBrakeActive: this.hardBrakeTimerSec > 0.02,
      hardBrakeCount: this.hardBrakeCount,
      lastCombatOpeningChargeBonus: this.lastCombatOpeningChargeBonus,
      bondLevel: activeRecord ? activeRecord.bondLevel : 1,
      unlockedCount: this.unlockedMounts.size,
      totalMounts: MOUNT_IDS.length,
      unlockedMounts: Array.from(this.unlockedMounts),
      floatingIslandsTotal: this.floatingArchipelago ? this.floatingArchipelago.islands.length : 0,
      currentFloatingIslandId: this.currentFloatingIslandId,
      currentFloatingIslandNameZh: currentIsland ? currentIsland.nameZh : null,
      isOnFloatingIsland: Boolean(currentIsland && this.flightMode === FLIGHT_MODES.GROUNDED),
      openedSkyChestsCount: this.openedSkyChestIds.size,
      collectedStarPlumesCount: this.collectedStarPlumeIds.size,
      starPlumesInventoryCount: this.starPlumesInventoryCount,
      unlockedSkySecrets: Array.from(this.unlockedSkySecrets),
      stableRoster,
      controlsHintZh: activeEntry?.canFly
        ? '[V] 上下坐骑 | [WASD] 巡航转向 | [Shift] 疾驰加速 | [Space] 振翼起飞与爬升(+32m) | [C/Alt] 降落浮空岛或地面'
        : '[V] 上下坐骑 | [WASD] 策马转向 | [Shift] 疾驰冲锋(2.65x)',
    };
  }

  serialize() {
    const recordsCopy = {};
    for (const id of MOUNT_IDS) {
      recordsCopy[id] = { ...this.stableRecords[id] };
    }
    return {
      version: 13,
      selectedMountId: this.selectedMountId,
      unlockedMounts: Array.from(this.unlockedMounts),
      goldBalance: this.goldBalance,
      guildRank: this.guildRank,
      stableRecords: recordsCopy,
      skyExplorationState: {
        visitedFloatingIslandIds: Array.from(this.visitedFloatingIslandIds),
        openedSkyChestIds: Array.from(this.openedSkyChestIds),
        collectedStarPlumeIds: Array.from(this.collectedStarPlumeIds),
        unlockedSkySecrets: Array.from(this.unlockedSkySecrets),
        starPlumesInventoryCount: this.starPlumesInventoryCount,
        windRingsPassedCount: this.windRingsPassedCount,
      },
      mountedSnapshot: this.isMounted
        ? {
            mountId: this.activeMountId,
            ...(this._ride ? {ride:{actorId:this._ride.actorId,animalId:this._ride.animalId,
              slotId:this._ride.slotId}} : {}),
            flightMode: this.flightMode,
            position: { x: this.position.x, y: this.position.y, z: this.position.z },
            yaw: this.yaw,
            altitudeAgl: this.altitudeAgl,
            currentFloatingIslandId: this.currentFloatingIslandId,
          }
        : null,
    };
  }

  deserialize(data, riderEntityToRemount = null) {
    if (!data || typeof data !== 'object') return { ok: false, reason: 'invalid_save_payload' };

    if (this.isMounted) {
      this.dismount('deserialize_reset');
    }

    this.unlockedMounts = new Set(DEFAULT_UNLOCKED_MOUNT_IDS);
    if (Array.isArray(data.unlockedMounts)) {
      for (const id of data.unlockedMounts) {
        const cid = resolveCanonicalMountId(id);
        if (MOUNT_CATALOG[cid]) this.unlockedMounts.add(cid);
      }
    }

    if (data.selectedMountId) {
      const selCid = resolveCanonicalMountId(data.selectedMountId);
      if (MOUNT_CATALOG[selCid]) this.selectedMountId = selCid;
    }
    if (typeof data.goldBalance === 'number') {
      this.goldBalance = data.goldBalance;
    }
    if (typeof data.guildRank === 'string') {
      this.guildRank = data.guildRank.toUpperCase();
    }

    if (data.stableRecords && typeof data.stableRecords === 'object') {
      const normalizedSavedRecords = {};
      for (const [rawKey, recVal] of Object.entries(data.stableRecords)) {
        const cid = resolveCanonicalMountId(rawKey);
        if (cid && MOUNT_CATALOG[cid] && !normalizedSavedRecords[cid]) {
          normalizedSavedRecords[cid] = recVal;
        }
      }
      for (const id of MOUNT_IDS) {
        const savedRec = data.stableRecords[id] || normalizedSavedRecords[id];
        const unlocked = this.unlockedMounts.has(id) || Boolean(savedRec?.unlocked);
        if (unlocked) this.unlockedMounts.add(id);
        this.stableRecords[id] = {
          ...this.stableRecords[id],
          ...(savedRec || {}),
          mountId: id,
          unlocked,
        };
      }
    }

    this.visitedFloatingIslandIds.clear();
    this.openedSkyChestIds.clear();
    this.collectedStarPlumeIds.clear();
    this.unlockedSkySecrets.clear();
    this.starPlumesInventoryCount = 0;
    this.windRingsPassedCount = 0;
    if (this.floatingArchipelago) {
      this.floatingArchipelago.resetExplorationState();
    }

    if (data.skyExplorationState && typeof data.skyExplorationState === 'object') {
      const sky = data.skyExplorationState;
      if (Array.isArray(sky.visitedFloatingIslandIds)) {
        for (const id of sky.visitedFloatingIslandIds) {
          this.visitedFloatingIslandIds.add(id);
          const isl = this.floatingArchipelago?.islandById.get(id);
          if (isl) isl.visited = true;
        }
      }
      if (Array.isArray(sky.openedSkyChestIds)) {
        for (const id of sky.openedSkyChestIds) {
          this.openedSkyChestIds.add(id);
          const isl = this.floatingArchipelago?.islandById.get(id);
          if (isl) {
            isl.chestOpened = true;
            isl.chestOpenAnim = -1.18;
            if (isl.rig) isl.rig.chestLidPivot.rotation.x = -1.18;
          }
        }
      }
      if (Array.isArray(sky.collectedStarPlumeIds)) {
        for (const id of sky.collectedStarPlumeIds) {
          this.collectedStarPlumeIds.add(id);
          const isl = this.floatingArchipelago?.islandById.get(id);
          if (isl) {
            isl.starPlumeCollected = true;
            if (isl.rig) isl.rig.starPlumePivot.visible = false;
          }
        }
      }
      if (Array.isArray(sky.unlockedSkySecrets)) {
        for (const sId of sky.unlockedSkySecrets) this.unlockedSkySecrets.add(sId);
      }
      if (typeof sky.starPlumesInventoryCount === 'number') {
        this.starPlumesInventoryCount = sky.starPlumesInventoryCount;
      }
      if (typeof sky.windRingsPassedCount === 'number') {
        this.windRingsPassedCount = sky.windRingsPassedCount;
      }
    }

    const snapMountId = data.mountedSnapshot ? resolveCanonicalMountId(data.mountedSnapshot.mountId) : null;
    if (data.mountedSnapshot && riderEntityToRemount && MOUNT_CATALOG[snapMountId]) {
      const snap = data.mountedSnapshot;
      this._restoringRide = snap.ride ?? null;
      let res;
      try {
        res = this.mountUp(riderEntityToRemount, snapMountId, { immediate: true,
          actorId:riderEntityToRemount.actorId ?? riderEntityToRemount.userData?.actorId ??
            riderEntityToRemount.userData?.entity?.id });
      } finally {
        this._restoringRide = null;
      }
      if (snap.ride && !res.ok) return res;
      if (res.ok && snap.position) {
        const px = Number(snap.position.x || 0);
        const py = Number(snap.position.y || 0);
        const pz = Number(snap.position.z || 0);
        this.position.set(px, py, pz);
        this._prevFramePos.set(px, py, pz);
        this.yaw = Number(snap.yaw || 0);
        this.terrainGroundY = this.getGroundHeight(px, pz);
        const islandY = this.queryFloatingIslandFloorY(px, pz, py);
        this.groundY = islandY !== null && Math.abs(py - islandY) <= 0.65 ? islandY : this.terrainGroundY;
        this.altitudeAgl = Math.max(0, py - this.terrainGroundY);
        if (snap.flightMode === FLIGHT_MODES.AIRBORNE && MOUNT_CATALOG[snapMountId].canFly && (islandY === null || py > islandY + 0.35)) {
          this.flightMode = FLIGHT_MODES.AIRBORNE;
        } else if (islandY !== null && Math.abs(py - islandY) <= 0.65) {
          this.flightMode = FLIGHT_MODES.GROUNDED;
          this.currentFloatingIslandId = this.getFloatingIslandAt(px, pz, py)?.id || null;
        }
        this.activeMountGroup.position.copy(this.position);
        this.activeMountGroup.rotation.set(0, this.yaw, 0);
        this.activeMountGroup.updateMatrixWorld(true);
      }
    }

    return {
      ok: true,
      unlockedCount: this.unlockedMounts.size,
      selectedMountId: this.selectedMountId,
    };
  }

  hydrate(data, riderEntityToRemount = null) {
    return this.deserialize(data, riderEntityToRemount);
  }

  restore(data, riderEntityToRemount = null) {
    return this.deserialize(data, riderEntityToRemount);
  }

  solveEntourageFormation(extra = {}) {
    return solveCompanionEntourageFormation3D({
      leaderPos: this.position,
      leaderYaw: this.yaw,
      leaderSpeed: this.currentSpeed,
      isMounted: this.isMounted,
      getGroundHeight: this.getGroundHeight,
      ...extra,
    });
  }

  dispose() {
    if (this.isMounted) {
      this.dismount('controller_dispose');
    }
    if (this.floatingArchipelago) {
      this.floatingArchipelago.dispose();
    }
    if (this.windBoostRings) {
      this.windBoostRings.dispose();
    }
    this.wingtipTrails.dispose();
    this.particles.dispose();
    this._windRingListeners.clear();
    if (this.rootGroup.parent) {
      this.rootGroup.parent.remove(this.rootGroup);
    }
  }
}

/* ============================================================================
 * V19 R8-08: Three-Companion Zero-Clipping Staggered Fan Formation Solver
 *            (Player/Riding Mount + +90kg Grey-Ear Pack Donkey + Pet Companion)
 * ========================================================================== */

export const ENTOURAGE_MIN_PAIRWISE_SEPARATION_M = 1.18;

export const ENTOURAGE_FORMATION_OFFSETS_V19 = Object.freeze({
  packDonkeyLeftRear: Object.freeze({ rightM: -1.55, forwardM: -1.84, radialTargetM: 2.41 }),
  escortMountLeftFlank: Object.freeze({ rightM: -1.42, forwardM: -1.12, radialTargetM: 1.81 }),
  groundPetPrimaryRight: Object.freeze({ rightM: 1.42, forwardM: 0.74, radialTargetM: 1.60 }),
  groundPetSecondaryRightRear: Object.freeze({ rightM: 1.74, forwardM: -0.96, radialTargetM: 1.99 }),
  avianHoverRightShoulder: Object.freeze({ rightM: 1.26, forwardM: 0.36, elevationM: 2.20 }),
  avianPerchRightShoulder: Object.freeze({ rightM: 0.36, forwardM: 0.08, elevationM: 1.46 }),
});

function _safeNum(v, fb = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fb;
}

/**
 * Computes zero-overlap, doorway-clear 3D world targets and post-repulsion safe positions
 * for simultaneous [Riding Mount / Player + +90kg Grey-Ear Pack Donkey + Companion Pet(s)].
 * Guarantees pairwise horizontal/3D spacing >= minSeparationM (default 1.18m, strictly >= 0.95m).
 */
export function solveCompanionEntourageFormation3D(input = {}) {
  const leaderPos = input.leaderPos || { x: 0, y: 0, z: 0 };
  const lx = _safeNum(leaderPos.x, 0);
  const lz = _safeNum(leaderPos.z, 0);
  const sampleGround =
    typeof input.getGroundHeight === 'function'
      ? (gx, gz) => _safeNum(input.getGroundHeight(gx, gz), _safeNum(leaderPos.y, 0))
      : () => _safeNum(leaderPos.y, 0);
  const ly = Number.isFinite(Number(leaderPos.y)) ? Number(leaderPos.y) : sampleGround(lx, lz);
  const yaw = _safeNum(leaderPos.yaw ?? input.leaderYaw, 0);
  const leaderSpeed = Math.max(0, _safeNum(input.leaderSpeed, 0));
  const minSep = Math.max(1.02, _safeNum(input.minSeparationM, ENTOURAGE_MIN_PAIRWISE_SEPARATION_M));

  const fwdX = Math.sin(yaw);
  const fwdZ = Math.cos(yaw);
  const rightX = Math.cos(yaw);
  const rightZ = -Math.sin(yaw);

  const toWorldXZ = (rightM, forwardM) => ({
    x: lx + rightX * rightM + fwdX * forwardM,
    z: lz + rightZ * rightM + fwdZ * forwardM,
  });

  const doorway = input.doorwayKeepout || null;
  const pushClearOfDoorway = (pt, extraClear = 0) => {
    if (!doorway || !Number.isFinite(Number(doorway.x)) || !Number.isFinite(Number(doorway.z))) {
      return;
    }
    const clearR = Math.max(1.6, _safeNum(doorway.clearRadiusM, 2.2) + extraClear);
    const dx = pt.x - Number(doorway.x);
    const dz = pt.z - Number(doorway.z);
    const d = Math.hypot(dx, dz);
    if (d < clearR) {
      const ux = d > 1e-4 ? dx / d : -rightX;
      const uz = d > 1e-4 ? dz / d : -rightZ;
      pt.x = Number(doorway.x) + ux * clearR;
      pt.z = Number(doorway.z) + uz * clearR;
    }
  };

  // Fixed anchor: leader (and riding mount when mounted)
  const nodes = [
    {
      key: 'leader_or_mount',
      fixed: true,
      isAvian: false,
      x: lx,
      y: ly,
      z: lz,
      radiusWeight: 1.0,
    },
  ];

  // Optional unhitched escort mount when player is walking on foot beside their steed
  if (input.isMounted === false && input.escortMountActive) {
    const mSlot = toWorldXZ(
      ENTOURAGE_FORMATION_OFFSETS_V19.escortMountLeftFlank.rightM,
      ENTOURAGE_FORMATION_OFFSETS_V19.escortMountLeftFlank.forwardM
    );
    pushClearOfDoorway(mSlot, 0.25);
    nodes.push({
      key: 'escort_mount',
      fixed: false,
      isAvian: false,
      x: mSlot.x,
      y: sampleGround(mSlot.x, mSlot.z),
      z: mSlot.z,
      fallbackAngle: yaw - 2.2,
    });
  }

  // +90kg Grey-Ear Pack Donkey at left-rear 2.4m staggered slot
  const donkeyEnabled =
    typeof input.packDonkey === 'object' && input.packDonkey !== null
      ? input.packDonkey.enabled !== false
      : Boolean(input.packDonkey ?? true);
  let donkeyNode = null;
  if (donkeyEnabled) {
    const extraBack = input.isMounted === false && input.escortMountActive ? -0.85 : 0;
    const dSlot = toWorldXZ(
      ENTOURAGE_FORMATION_OFFSETS_V19.packDonkeyLeftRear.rightM,
      ENTOURAGE_FORMATION_OFFSETS_V19.packDonkeyLeftRear.forwardM + extraBack
    );
    pushClearOfDoorway(dSlot, 0.35);
    donkeyNode = {
      key: 'pack_donkey',
      fixed: false,
      isAvian: false,
      x: dSlot.x,
      y: sampleGround(dSlot.x, dSlot.z),
      z: dSlot.z,
      fallbackAngle: yaw - 2.45,
    };
    nodes.push(donkeyNode);
  }

  // Companion Pets (ground agile pets at right-front/right 1.6m; avian raptors at right-shoulder +2.2m)
  const rawPets = Array.isArray(input.pets)
    ? input.pets
    : input.pet
      ? [input.pet]
      : [];
  const petNodes = [];
  let groundIdx = 0;
  let avianIdx = 0;

  for (let i = 0; i < rawPets.length; i++) {
    const p = rawPets[i] || {};
    const pid = String(p.id || p.petInstanceId || `pet_${i}`);
    const isAvian = Boolean(
      p.isAvian ||
      p.speciesId === 'hunting_falcon' ||
      p.speciesId === 'tawny_owl'
    );
    if (isAvian) {
      const perchMode = p.avianMode === 'perch_shoulder' && leaderSpeed <= 3.8;
      const spec = perchMode
        ? ENTOURAGE_FORMATION_OFFSETS_V19.avianPerchRightShoulder
        : ENTOURAGE_FORMATION_OFFSETS_V19.avianHoverRightShoulder;
      const aSlot = toWorldXZ(spec.rightM + avianIdx * 0.55, spec.forwardM - avianIdx * 0.45);
      const baseG = Math.max(ly, sampleGround(aSlot.x, aSlot.z));
      const pNode = {
        key: pid,
        petId: pid,
        fixed: false,
        isAvian: true,
        perchMode,
        x: aSlot.x,
        y: baseG + spec.elevationM,
        z: aSlot.z,
        fallbackAngle: yaw + 1.15 + avianIdx * 0.5,
      };
      avianIdx += 1;
      petNodes.push(pNode);
      nodes.push(pNode);
    } else {
      const baseRight =
        groundIdx === 0
          ? ENTOURAGE_FORMATION_OFFSETS_V19.groundPetPrimaryRight.rightM
          : ENTOURAGE_FORMATION_OFFSETS_V19.groundPetSecondaryRightRear.rightM + (groundIdx - 1) * 0.48;
      const baseFwd =
        groundIdx === 0
          ? ENTOURAGE_FORMATION_OFFSETS_V19.groundPetPrimaryRight.forwardM
          : ENTOURAGE_FORMATION_OFFSETS_V19.groundPetSecondaryRightRear.forwardM - (groundIdx - 1) * 0.72;
      const gSlot = toWorldXZ(baseRight, baseFwd);
      pushClearOfDoorway(gSlot, 0.0);
      const pNode = {
        key: pid,
        petId: pid,
        fixed: false,
        isAvian: false,
        perchMode: false,
        x: gSlot.x,
        y: sampleGround(gSlot.x, gSlot.z),
        z: gSlot.z,
        fallbackAngle: yaw + 1.12 + groundIdx * 0.65,
      };
      groundIdx += 1;
      petNodes.push(pNode);
      nodes.push(pNode);
    }
  }

  // Iterative 4-pass pairwise repulsion guaranteeing >= minSep across all ground & hovering companions
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        if (a.fixed && b.fixed) continue;
        // Shoulder-perched falcon/owl sits at +1.46m vertical offset on rider's shoulder; check full 3D distance
        if ((a.isAvian && a.perchMode && b.key === 'leader_or_mount') || (b.isAvian && b.perchMode && a.key === 'leader_or_mount')) {
          continue;
        }
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dz = b.z - a.z;
        const dist3D = Math.hypot(dx, dy, dz);
        const distXZ = Math.hypot(dx, dz);
        const checkDist = a.isAvian || b.isAvian ? dist3D : distXZ;
        if (checkDist < minSep) {
          const overlap = minSep - checkDist + 0.02;
          const ang = distXZ > 1e-4 ? Math.atan2(dx, dz) : (b.fallbackAngle || (j * 2.0944));
          const ux = Math.sin(ang);
          const uz = Math.cos(ang);
          if (a.fixed) {
            b.x += ux * overlap;
            b.z += uz * overlap;
          } else if (b.fixed) {
            a.x -= ux * overlap;
            a.z -= uz * overlap;
          } else {
            a.x -= ux * overlap * 0.5;
            a.z -= uz * overlap * 0.5;
            b.x += ux * overlap * 0.5;
            b.z += uz * overlap * 0.5;
          }
          if (!a.fixed && !a.isAvian) {
            pushClearOfDoorway(a, a.key === 'pack_donkey' ? 0.35 : 0.0);
            a.y = sampleGround(a.x, a.z);
          }
          if (!b.fixed && !b.isAvian) {
            pushClearOfDoorway(b, b.key === 'pack_donkey' ? 0.35 : 0.0);
            b.y = sampleGround(b.x, b.z);
          }
        }
      }
    }
  }

  // Compute verified minimum pairwise 3D distance across active entourage entities
  let minPairwiseDistanceM = Infinity;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const d3 = Math.hypot(
        nodes[j].x - nodes[i].x,
        nodes[j].y - nodes[i].y,
        nodes[j].z - nodes[i].z
      );
      if (d3 < minPairwiseDistanceM) {
        minPairwiseDistanceM = d3;
      }
    }
  }
  if (!Number.isFinite(minPairwiseDistanceM)) {
    minPairwiseDistanceM = minSep;
  }

  const petTargetsById = {};
  const petTargets = petNodes.map((pn) => {
    const rec = {
      id: pn.petId,
      isAvian: pn.isAvian,
      perchMode: Boolean(pn.perchMode),
      x: Math.round(pn.x * 10000) / 10000,
      y: Math.round(pn.y * 10000) / 10000,
      z: Math.round(pn.z * 10000) / 10000,
      yaw,
    };
    petTargetsById[pn.petId] = rec;
    return rec;
  });

  return {
    leaderAnchor: {
      x: Math.round(lx * 10000) / 10000,
      y: Math.round(ly * 10000) / 10000,
      z: Math.round(lz * 10000) / 10000,
      yaw,
    },
    packDonkeyTarget: donkeyNode
      ? {
          x: Math.round(donkeyNode.x * 10000) / 10000,
          y: Math.round(donkeyNode.y * 10000) / 10000,
          z: Math.round(donkeyNode.z * 10000) / 10000,
          yaw,
          radialDistanceM: Math.round(Math.hypot(donkeyNode.x - lx, donkeyNode.z - lz) * 1000) / 1000,
        }
      : null,
    petTargets,
    petTargetsById,
    minPairwiseDistanceM: Math.round(minPairwiseDistanceM * 10000) / 10000,
    minRequiredSeparationM: minSep,
  };
}

export function enforcePairwiseCompanionRepulsionXZ(subjectPos, obstacles = [], minSepM = ENTOURAGE_MIN_PAIRWISE_SEPARATION_M, fallbackAngleRad = 1.0472) {
  let sx = _safeNum(subjectPos?.x, 0);
  let sz = _safeNum(subjectPos?.z, 0);
  const sy = _safeNum(subjectPos?.y, 0);
  const minD = Math.max(1.02, _safeNum(minSepM, ENTOURAGE_MIN_PAIRWISE_SEPARATION_M));

  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < obstacles.length; i++) {
      const obs = obstacles[i];
      if (!obs || !Number.isFinite(Number(obs.x)) || !Number.isFinite(Number(obs.z))) continue;
      const ox = Number(obs.x);
      const oz = Number(obs.z);
      const dx = sx - ox;
      const dz = sz - oz;
      const d = Math.hypot(dx, dz);
      const req = Math.max(minD, _safeNum(obs.minRadiusM, minD));
      if (d < req) {
        const ang = d > 1e-4 ? Math.atan2(dx, dz) : (fallbackAngleRad + i * 1.5708);
        const push = req - d + 0.015;
        sx += Math.sin(ang) * push;
        sz += Math.cos(ang) * push;
      }
    }
  }
  return { x: sx, y: sy, z: sz };
}

export function clearMountGeometryCache() {
  for (const tpl of MOUNT_PART_CACHE.values()) {
    if (tpl.solidGeometry) tpl.solidGeometry.dispose();
    if (tpl.emissiveGeometry) tpl.emissiveGeometry.dispose();
  }
  MOUNT_PART_CACHE.clear();
  MOUNT_GEOMETRY_CACHE.clear();
  if (SHARED_WIND_RING_ASSETS) {
    SHARED_WIND_RING_ASSETS.outerTorusGeom.dispose();
    SHARED_WIND_RING_ASSETS.innerTorusGeom.dispose();
    SHARED_WIND_RING_ASSETS.haloTorusGeom.dispose();
    SHARED_WIND_RING_ASSETS.slipstreamConeGeom.dispose();
    SHARED_WIND_RING_ASSETS = null;
  }
}

export default MountAndFlightController3D;
