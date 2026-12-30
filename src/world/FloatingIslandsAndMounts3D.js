/**
 * src/world/FloatingIslandsAndMounts3D.js
 * Chronicles of the Cinder Crown (V15 Polymorphic Sky Archipelago + 10 Functional Transport, Pack & Sky Mounts)
 *
 * Implements:
 *   1. 100% Preserved Modular Polymorphic `SkyIslandArchetypeBase` & 10 Cloud Floating Island Subclasses
 *      (14m Windstone Stepping Stones up to 62m x 62m `ColossalSkyDragonPantheonArenaIsle` with >= 18m clearance).
 *   2. Polymorphic Functional Transport, Pack-Livestock & Aerial Mount Base Class `MountAndUtilityBeastArchetypeBase`
 *      at crisp 0.042m micro-voxel anatomy & gear sculpting, deterministic individual variation (coat patterns,
 *      0.90x ~ 1.12x stature scale, regional saddle/harness colorways), and 10 specialized derived archetypes:
 *        1) `travel_horse` (`TravelHorseArchetype`): Royal Highway & Alluvial Plain 2.15x high-speed inter-city transit
 *        2) `pack_donkey` (`PackDonkeyArchetype`): Long-eared grey-brown pack donkey with leather panniers, bedroll,
 *           brass neck-bell & warm horse-lantern; rideable OR co-screen Pack Companion (+90 kg carry, +18% trade profit,
 *           ignores mountain slope & muddy trail penalties, provides wild-camp spare cookware & rations)
 *        3) `caravan_mule` (`CaravanMuleArchetype`): Timber-crate & waterskin caravan mule; zero plateau/badland fatigue,
 *           2.0x double wild ore & timber gathering haul capacity
 *        4) `armored_warhorse` (`ArmoredWarhorseArchetype`): Half-body mithril chainmail & polity heraldic barding;
 *           grants Turn-1 [Iron Cavalry Charge] initiative, temporary vanguard armor, and melee knockback
 *        5) `highland_draft_yak_ox` (`HighlandDraftYakOxArchetype`): Broad curved horns & thick shaggy fleece;
 *           immune to snowpeak blizzard cold slowdowns, pulls heavy wagons & accelerates homestead plowing
 *        6) `royal_griffon` (`RoyalGriffonArchetype`): Eagle head, golden beak, 3-stage feathered wings & lion body;
 *           [Space] vertical climb up to +65m AGL, crosses snowpeaks/volcanoes/bays, lands on all 10 sky islands & dive-glides
 *        7) `frost_wyvern` (`FrostWyvernArchetype`): Frost-crystal bat-wings with bone spurs & barbed dragon tail;
 *           immune to volcanic heatwaves & polar gales, low-altitude flyovers intimidate low-tier wild beasts & bandits
 *        8) `sylvan_pegasus` (`SylvanPegasusArchetype`): Emerald-wreath silver-winged pegasus;
 *           skims across inland lakes & coastal bay shoals with zero wildlife disturbance
 *        9) `cinder_hellsteed` (`CinderHellsteedArchetype`): Obsidian hide with glowing crimson lava hooves;
 *           gallops unharmed across active volcanic scorching basalt & molten cinder beds
 *       10) `alpine_riding_stag` (`AlpineRidingStagArchetype`): Great branching crown antlers;
 *           weaves effortlessly through dense forests & narrow hunter trails and leaps across creeks/obstacles
 *   3. Roadside Hitching Post / Stable Ecosystem (`buildRoadsideHitchingPost3D`, `spawnRoadsideStableTetheredBeasts3D`),
 *      Co-Screen Pack Donkey Companion (`setPackBeastCompanion(enabled, beastId)`), and Real-Time 4-Tier Road & Terrain
 *      Utility Evaluator (`evaluateMountTerrainAndRoadBonus({ roadTier, biome, slope, isHostileZone })`).
 *
 * Strict Hygiene: Zero Unicode Emoji characters and Zero spaced middle-dots anywhere in this file.
 */

import * as THREE from 'three';
import {
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
  MicroVoxelVolume,
  buildVoxelMeshGroup,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
} from '../engine/VoxelMesherAndShaders.js';
import { SeededRNG } from './MacroWorldGraph.js';
import {
  MOUNT_VOXEL_SIZE,
  TERRESTRIAL_TROT_MULTIPLIER,
  TERRESTRIAL_GALLOP_MULTIPLIER,
  MOUNT_BOND_MAX_LEVEL,
  FLOATING_ISLAND_VOXEL_SIZE,
  WIND_RING_BOOST_MULTIPLIER,
  WIND_RING_BOOST_DURATION_SEC,
  WIND_RING_COOLDOWN_SEC,
  WIND_RING_BOND_XP_REWARD,
  SKYBOUND_FLOATING_ISLANDS_CATALOG as LEGACY_SKYBOUND_ISLANDS_CATALOG,
  AERIAL_WIND_BOOST_RINGS_CATALOG as LEGACY_WIND_BOOST_RINGS_CATALOG,
  FLIGHT_MODES,
  WING_ANIM_MODES,
  DEFAULT_UNLOCKED_MOUNT_IDS as LEGACY_DEFAULT_UNLOCKED_MOUNT_IDS,
  MOUNT_FEED_CATALOG,
  MOUNT_CATALOG as LEGACY_MOUNT_CATALOG,
  MOUNT_IDS as LEGACY_MOUNT_IDS,
  MOUNT_GEOMETRY_CACHE,
  buildMount3DRig as buildBaseMount3DRig,
  measureMountSpreadWingspan,
  animateMount3DRig as animateBaseMount3DRig,
  WingtipWindStreamTrails3D,
  MountMicroVoxelParticlePool3D,
  AerialWindBoostRingsSystem3D,
  MountAndFlightController3D as BaseMountAndFlightController3D,
  clearMountGeometryCache as clearBaseMountGeometryCache,
  AERIAL_WEATHER_DEFAULTS,
  AERIAL_MOUNT_AERO_AFFINITIES,
  CAVALRY_DYNAMICS_PROFILES,
  getCavalryDynamicsProfile,
  evaluateAerialMeteorologicalPhysics,
  computeCavalryChargeOpeningBonus,
  V18_MOUNT_TWELVE_WEATHER_IDS,
  normalizeV18MountWeatherId,
  evaluateMountWeatherAndStratumDynamics,
  PELAGIC_SEA_LEVEL_Y,
  PELAGIC_OFFSHORE_ISLAND_LANDING_PADS,
  PELAGIC_OFFSHORE_ISLANDS_BY_ID,
  sampleFourLayerOceanWaveSurface,
  queryPelagicOffshoreIslandAt,
  evaluatePelagicAirspaceSafetyEnvelope,
  ENTOURAGE_MIN_PAIRWISE_SEPARATION_M,
  ENTOURAGE_FORMATION_OFFSETS_V19,
  solveCompanionEntourageFormation3D,
  enforcePairwiseCompanionRepulsionXZ,
} from '../systems/MountingAndAerialFlight3D.js';
import {
  SIX_COASTAL_HARBOR_WHARVES,
  OFFSHORE_ISLANDS_AND_REEFS,
  OFFSHORE_ISLANDS_BY_ID,
} from '../systems/MaritimeSeafaringAndShips3D.js';
import {
  INTERACTION_KINDS,
  createInteractionSocket,
  composeRigidMat4,
  quatFromYaw,
  checkInteractionPathClearance,
  resolveSafeExitPoint,
  solveHeightAdaptiveContactPose,
} from '../physics/InteractionSocket.js';

export {
  V18_MOUNT_TWELVE_WEATHER_IDS,
  normalizeV18MountWeatherId,
  evaluateMountWeatherAndStratumDynamics,
  PELAGIC_SEA_LEVEL_Y,
  PELAGIC_OFFSHORE_ISLAND_LANDING_PADS,
  PELAGIC_OFFSHORE_ISLANDS_BY_ID,
  sampleFourLayerOceanWaveSurface,
  queryPelagicOffshoreIslandAt,
  evaluatePelagicAirspaceSafetyEnvelope,
  MOUNT_VOXEL_SIZE,
  TERRESTRIAL_TROT_MULTIPLIER,
  TERRESTRIAL_GALLOP_MULTIPLIER,
  MOUNT_BOND_MAX_LEVEL,
  FLOATING_ISLAND_VOXEL_SIZE,
  WIND_RING_BOOST_MULTIPLIER,
  WIND_RING_BOOST_DURATION_SEC,
  WIND_RING_COOLDOWN_SEC,
  WIND_RING_BOND_XP_REWARD,
  FLIGHT_MODES,
  WING_ANIM_MODES,
  MOUNT_FEED_CATALOG,
  MOUNT_GEOMETRY_CACHE,
  measureMountSpreadWingspan,
  WingtipWindStreamTrails3D,
  MountMicroVoxelParticlePool3D,
  AerialWindBoostRingsSystem3D,
  AERIAL_WEATHER_DEFAULTS,
  AERIAL_MOUNT_AERO_AFFINITIES,
  CAVALRY_DYNAMICS_PROFILES,
  getCavalryDynamicsProfile,
  evaluateAerialMeteorologicalPhysics,
  computeCavalryChargeOpeningBonus,
  ENTOURAGE_MIN_PAIRWISE_SEPARATION_M,
  ENTOURAGE_FORMATION_OFFSETS_V19,
  solveCompanionEntourageFormation3D,
  enforcePairwiseCompanionRepulsionXZ,
};

// High-altitude +65m flight ceiling accommodating monumental sky islands (>= 18m nadir clearance + deep roots)
export const MAX_FLIGHT_ALTITUDE_AGL = 65.0;
export const MIN_SKY_ISLAND_CLEARANCE_M = 18.0;
export const SAFE_SKY_ISLAND_CLEARANCE_TARGET_M = 20.5;
export const UTILITY_BEAST_VOXEL_SIZE = 0.042;

/* ============================================================================
 * 1. Physical PBR Material Palettes & Deep Underside Chiaroscuro Vertex AO
 * ========================================================================== */

export const SKY_PBR_MATERIAL_PALETTES = Object.freeze({
  white_jade_pantheon: Object.freeze({
    id: 'white_jade_pantheon',
    rockNadir: 0x2c3340,
    rockDeep: 0x3b4454,
    rockMid: 0x515c6e,
    rockRim: 0x6a7688,
    jadeBright: 0xe8e2d3,
    jadeWarm: 0xd8d0be,
    jadeShadow: 0xb9b09d,
    jadeMortar: 0x877e6d,
    redCopperBright: 0xa16642,
    redCopperMid: 0x824e30,
    redCopperDark: 0x5c3520,
    antiqueBrass: 0xb38e50,
    bronzeOrbit: 0x9c7940,
    verdigrisBright: 0x64877a,
    verdigrisMid: 0x4e7064,
    verdigrisDark: 0x3b574d,
    blackIron: 0x323842,
    turfA: 0x3d5e47,
    turfB: 0x52735a,
    waterfallFoam: 0xd8e5e8,
    waterfallMist: 0x9bbac2,
    crystalCore: 0xe4ebe8,
    crystalGlow: 0x7fa6b0,
    crystalDeep: 0x456975,
  }),
  astral_copper_observatory: Object.freeze({
    id: 'astral_copper_observatory',
    rockNadir: 0x2a2f3d,
    rockDeep: 0x383f52,
    rockMid: 0x4c546b,
    rockRim: 0x666f87,
    jadeBright: 0xe5dfd0,
    jadeWarm: 0xd4ccb9,
    jadeShadow: 0xb4ab98,
    jadeMortar: 0x807767,
    redCopperBright: 0xa36742,
    redCopperMid: 0x824f30,
    redCopperDark: 0x5e3720,
    antiqueBrass: 0xb58f4e,
    bronzeOrbit: 0x9e7a3e,
    verdigrisBright: 0x5f8278,
    verdigrisMid: 0x4a6b61,
    verdigrisDark: 0x38524a,
    blackIron: 0x303642,
    turfA: 0x385954,
    turfB: 0x4b6e68,
    waterfallFoam: 0xd7e3e6,
    waterfallMist: 0x99b6bf,
    crystalCore: 0xede3c8,
    crystalGlow: 0xc29854,
    crystalDeep: 0x7d5728,
  }),
  dwarven_red_copper_forge: Object.freeze({
    id: 'dwarven_red_copper_forge',
    rockNadir: 0x2e2a2e,
    rockDeep: 0x3d383e,
    rockMid: 0x534c54,
    rockRim: 0x6d646e,
    jadeBright: 0xdcd5c7,
    jadeWarm: 0xc4bcb0,
    jadeShadow: 0xa1988b,
    jadeMortar: 0x6e675d,
    redCopperBright: 0xa6633f,
    redCopperMid: 0x854b2c,
    redCopperDark: 0x5e331c,
    antiqueBrass: 0xb08446,
    bronzeOrbit: 0x966e38,
    verdigrisBright: 0x5c7d70,
    verdigrisMid: 0x48665a,
    verdigrisDark: 0x364d44,
    blackIron: 0x33363d,
    turfA: 0x4c5c3e,
    turfB: 0x617350,
    waterfallFoam: 0xd8e0e0,
    waterfallMist: 0x98aeb3,
    crystalCore: 0xebd9c5,
    crystalGlow: 0xc47b46,
    crystalDeep: 0x804624,
  }),
  emerald_world_canopy: Object.freeze({
    id: 'emerald_world_canopy',
    rockNadir: 0x2a3633,
    rockDeep: 0x384743,
    rockMid: 0x4d615c,
    rockRim: 0x667d77,
    jadeBright: 0xe7e4d6,
    jadeWarm: 0xd6d2c1,
    jadeShadow: 0xb6b2a0,
    jadeMortar: 0x827f6f,
    redCopperBright: 0x9e6343,
    redCopperMid: 0x7d4c31,
    redCopperDark: 0x593420,
    antiqueBrass: 0xb08b4c,
    bronzeOrbit: 0x96753d,
    verdigrisBright: 0x628777,
    verdigrisMid: 0x4c6e5f,
    verdigrisDark: 0x395448,
    blackIron: 0x313837,
    turfA: 0x3a5e45,
    turfB: 0x4e7559,
    waterfallFoam: 0xd6e6e6,
    waterfallMist: 0x98babd,
    crystalCore: 0xdcebe2,
    crystalGlow: 0x6d9e87,
    crystalDeep: 0x3a6653,
  }),
  gothic_obsidian_cathedral: Object.freeze({
    id: 'gothic_obsidian_cathedral',
    rockNadir: 0x2b303d,
    rockDeep: 0x394052,
    rockMid: 0x4e576e,
    rockRim: 0x67728a,
    jadeBright: 0xe3e2d8,
    jadeWarm: 0xCECCC0,
    jadeShadow: 0xadaaa0,
    jadeMortar: 0x78766d,
    redCopperBright: 0x9c5e40,
    redCopperMid: 0x7a462d,
    redCopperDark: 0x57301e,
    antiqueBrass: 0xad884b,
    bronzeOrbit: 0x94733d,
    verdigrisBright: 0x5c7f75,
    verdigrisMid: 0x47665d,
    verdigrisDark: 0x354f47,
    blackIron: 0x2f333f,
    turfA: 0x3b5761,
    turfB: 0x4d6e7a,
    waterfallFoam: 0xd6e1e6,
    waterfallMist: 0x96b0bd,
    crystalCore: 0xdfe3ed,
    crystalGlow: 0x8590b8,
    crystalDeep: 0x4c5478,
  }),
  volcanic_ember_crucible: Object.freeze({
    id: 'volcanic_ember_crucible',
    rockNadir: 0x2b262b,
    rockDeep: 0x3a3339,
    rockMid: 0x4f444b,
    rockRim: 0x695960,
    jadeBright: 0x8c827a,
    jadeWarm: 0x736a63,
    jadeShadow: 0x59524c,
    jadeMortar: 0x75452c,
    redCopperBright: 0xa85b34,
    redCopperMid: 0x874524,
    redCopperDark: 0x5e2e17,
    antiqueBrass: 0xb38544,
    bronzeOrbit: 0x996f36,
    verdigrisBright: 0x5d786e,
    verdigrisMid: 0x486158,
    verdigrisDark: 0x364a43,
    blackIron: 0x302e34,
    turfA: 0x4d362d,
    turfB: 0x634539,
    waterfallFoam: 0xdfd6cc,
    waterfallMist: 0xb3937d,
    crystalCore: 0xebd7c0,
    crystalGlow: 0xc76b3c,
    crystalDeep: 0x823c1e,
  }),
  oceanic_cloud_lighthouse: Object.freeze({
    id: 'oceanic_cloud_lighthouse',
    rockNadir: 0x283845,
    rockDeep: 0x364b5c,
    rockMid: 0x4b6578,
    rockRim: 0x648094,
    jadeBright: 0xe8e3d5,
    jadeWarm: 0xd7d0bf,
    jadeShadow: 0xb7b09e,
    jadeMortar: 0x7e8487,
    redCopperBright: 0x5c7d78,
    redCopperMid: 0x486661,
    redCopperDark: 0x354d49,
    antiqueBrass: 0xb58f50,
    bronzeOrbit: 0x9c7940,
    verdigrisBright: 0x668c80,
    verdigrisMid: 0x4f7367,
    verdigrisDark: 0x3b574e,
    blackIron: 0x303c4a,
    turfA: 0x3b6358,
    turfB: 0x4e7a6e,
    waterfallFoam: 0xd9e7eb,
    waterfallMist: 0x9abcc7,
    crystalCore: 0xe3eef0,
    crystalGlow: 0x6f9fb0,
    crystalDeep: 0x3b697a,
  }),
  glacial_aurora_spire: Object.freeze({
    id: 'glacial_aurora_spire',
    rockNadir: 0x283547,
    rockDeep: 0x374961,
    rockMid: 0x4c627d,
    rockRim: 0x667e9c,
    jadeBright: 0xe4e9ed,
    jadeWarm: 0xcfd7de,
    jadeShadow: 0xb3bec7,
    jadeMortar: 0x788794,
    redCopperBright: 0x6e8291,
    redCopperMid: 0x566978,
    redCopperDark: 0x3f505e,
    antiqueBrass: 0xad966e,
    bronzeOrbit: 0x947e58,
    verdigrisBright: 0x648785,
    verdigrisMid: 0x4e6e6c,
    verdigrisDark: 0x3a5452,
    blackIron: 0x303c4a,
    turfA: 0xcbd7e0,
    turfB: 0xb6c6d1,
    waterfallFoam: 0xe0ebf0,
    waterfallMist: 0xa6c2cf,
    crystalCore: 0xe2eff2,
    crystalGlow: 0x6da1b3,
    crystalDeep: 0x3c6b7d,
  }),
  sylvan_lake_blossom_garden: Object.freeze({
    id: 'sylvan_lake_blossom_garden',
    rockNadir: 0x2a3835,
    rockDeep: 0x394a46,
    rockMid: 0x4e635e,
    rockRim: 0x68807a,
    jadeBright: 0xe9e4d6,
    jadeWarm: 0xd9d3c2,
    jadeShadow: 0xbab3a0,
    jadeMortar: 0x868170,
    redCopperBright: 0xa16752,
    redCopperMid: 0x824f3d,
    redCopperDark: 0x5e3628,
    antiqueBrass: 0xb38c4e,
    bronzeOrbit: 0x99763e,
    verdigrisBright: 0x638779,
    verdigrisMid: 0x4d6e61,
    verdigrisDark: 0x3a544a,
    blackIron: 0x313a38,
    turfA: 0x3c6349,
    turfB: 0x507a5e,
    waterfallFoam: 0xd8e6e8,
    waterfallMist: 0x9abac2,
    crystalCore: 0xe1ecee,
    crystalGlow: 0x6f9eab,
    crystalDeep: 0x3c6875,
  }),
});

const SKY_ARCHETYPE_PART_CACHE = new Map();
const MOUNT_AO_ENHANCED_GEOMETRIES = new WeakSet();
const SKY_AO_ENHANCED_GEOMETRIES = new WeakSet();
let SHARED_ENHANCED_SKY_MATERIALS = null;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(e0, e1, x) {
  if (e0 === e1) return x < e0 ? 0 : 1;
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function hash3i(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function pickDither(x, y, z, c0, c1, c2) {
  const h = hash3i(x, y, z) & 0xff;
  if (c2 === undefined) return h < 132 ? c0 : c1;
  return h < 88 ? c0 : h < 178 ? c1 : c2;
}

export function getEnhancedSkyAndMountMaterials(customMats = null) {
  if (!SHARED_ENHANCED_SKY_MATERIALS) {
    SHARED_ENHANCED_SKY_MATERIALS = {
      pbrMaterial: createVoxelPBRMaterial({
        roughness: 0.74,
        metalness: 0.08,
        envMapIntensity: 0.88,
      }),
      emissiveMaterial: createVoxelEmissiveMaterial(),
    };
  }
  if (!customMats) return SHARED_ENHANCED_SKY_MATERIALS;
  return {
    pbrMaterial: customMats.pbrMaterial || customMats.solid || SHARED_ENHANCED_SKY_MATERIALS.pbrMaterial,
    emissiveMaterial: customMats.emissiveMaterial || customMats.emissive || SHARED_ENHANCED_SKY_MATERIALS.emissiveMaterial,
  };
}

/**
 * Bakes physical deep-underside chiaroscuro Vertex AO (`aCavity` + cool sky-shadow vertex color gradient)
 * onto floating island solid geometries so inverted rock-root cones, overhang soffits, and carved stone
 * reliefs stay deeply three-dimensional and never bleach white under high-contrast sunlight.
 */
export function applySkyIslandUndersideVertexAO(rootGroup, options = {}) {
  if (!rootGroup) return rootGroup;
  rootGroup.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(rootGroup);
  const rootWorldY = rootGroup.position.y;
  const localMinY = Number.isFinite(options.localMinY) ? options.localMinY : Math.min(-2.5, box.min.y - rootWorldY);
  const invDepth = 1.0 / Math.max(1.5, Math.abs(localMinY));
  const cloneUnique = options.cloneSharedGeometries === true;

  const tmpPos = new THREE.Vector3();
  const tmpNorm = new THREE.Vector3();
  const invRootMat = new THREE.Matrix4().copy(rootGroup.matrixWorld).invert();
  const localMat = new THREE.Matrix4();
  const normalMat = new THREE.Matrix3();

  rootGroup.traverse((node) => {
    if (!node.isMesh || node.name === 'voxel_emissive') return;
    let geom = node.geometry;
    if (!geom || !geom.attributes || !geom.attributes.position || !geom.attributes.color) return;
    if (SKY_AO_ENHANCED_GEOMETRIES.has(geom) && !cloneUnique) return;
    if (cloneUnique) {
      geom = geom.clone();
      node.geometry = geom;
    }

    localMat.multiplyMatrices(invRootMat, node.matrixWorld);
    normalMat.getNormalMatrix(localMat);

    const posAttr = geom.attributes.position;
    const normAttr = geom.attributes.normal;
    const colAttr = geom.attributes.color;
    let cavAttr = geom.attributes.aCavity;
    const metalAttr = geom.attributes.aMetal;
    if (!cavAttr) {
      cavAttr = new THREE.BufferAttribute(new Float32Array(posAttr.count), 1);
      geom.setAttribute('aCavity', cavAttr);
    }

    const vCount = posAttr.count;
    for (let i = 0; i < vCount; i++) {
      tmpPos.fromBufferAttribute(posAttr, i).applyMatrix4(localMat);
      if (normAttr) {
        tmpNorm.fromBufferAttribute(normAttr, i).applyMatrix3(normalMat).normalize();
      } else {
        tmpNorm.set(0, 1, 0);
      }

      const ly = tmpPos.y;
      const isMetal = metalAttr ? metalAttr.getX(i) > 0.5 : false;

      // 1. Deep rock-root underside attenuation (y < -0.10 below deck plane)
      const belowDeckT = ly < -0.08 ? clamp((-ly - 0.08) * invDepth, 0, 1) : 0;
      const downFaceT = tmpNorm.y < 0 ? clamp(-tmpNorm.y, 0, 1) : 0;
      const overhangSoffitT = (ly < -0.05 && ly > -2.4 && downFaceT > 0.25)
        ? downFaceT * (1.0 - smoothstep(0.15, 2.4, -ly)) * 0.42
        : 0;

      const rootShade = clamp(belowDeckT * 0.56 + downFaceT * belowDeckT * 0.28 + overhangSoffitT, 0, 0.76);

      // 2. Above-deck carved white-jade & stone relief micro-contrast (side/crevice faces vs sunlit top)
      const sideReliefShade = (ly >= -0.08 && !isMetal && tmpNorm.y < 0.35)
        ? (0.06 + clamp(-tmpNorm.y, 0, 1) * 0.14)
        : 0;

      const totalExtraCavity = clamp(rootShade * 0.74 + sideReliefShade, 0, 0.80);
      const baseCavity = cavAttr.getX(i);
      const nextCavity = clamp(baseCavity + totalExtraCavity * (1.0 - baseCavity * 0.65), 0, 0.90);
      cavAttr.setX(i, nextCavity);

      // Cool slate-cerulean shadow shift on deep shaded rock-root undersides (prevents chalky grey/white washout)
      const shadeKeep = isMetal
        ? clamp(1.0 - rootShade * 0.32, 0.62, 1.0)
        : clamp(1.0 - rootShade * 0.64 - sideReliefShade * 0.35, 0.28, 1.0);
      const coolBlueKeep = isMetal ? shadeKeep : clamp(shadeKeep + rootShade * 0.09, 0.32, 1.0);

      const r = colAttr.getX(i) * shadeKeep;
      const g = colAttr.getY(i) * lerp(shadeKeep, coolBlueKeep, 0.35);
      const b = colAttr.getZ(i) * coolBlueKeep;
      colAttr.setXYZ(i, r, g, b);
    }

    cavAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    SKY_AO_ENHANCED_GEOMETRIES.add(geom);
  });

  rootGroup.userData.pbrEnhanced = true;
  rootGroup.userData.undersideVertexAO = true;
  return rootGroup;
}

/**
 * Enhances any of the 8 articulated mounts with underbelly, inner-limb, wing-root, and
 * saddle-skirt contact Vertex AO plus red-copper / gilded-brass metallic PBR metadata.
 */
export function enhanceMountRigPBRAndAO(mountGroup) {
  if (!mountGroup) return mountGroup;
  mountGroup.traverse((node) => {
    if (!node.isMesh || node.name === 'voxel_emissive') return;
    const geom = node.geometry;
    if (!geom || !geom.attributes || !geom.attributes.position || !geom.attributes.color) return;
    if (MOUNT_AO_ENHANCED_GEOMETRIES.has(geom)) return;

    geom.computeBoundingBox();
    const bb = geom.boundingBox;
    const spanY = Math.max(0.12, bb.max.y - bb.min.y);
    const posAttr = geom.attributes.position;
    const normAttr = geom.attributes.normal;
    const colAttr = geom.attributes.color;
    const metalAttr = geom.attributes.aMetal;
    let cavAttr = geom.attributes.aCavity;
    if (!cavAttr) {
      cavAttr = new THREE.BufferAttribute(new Float32Array(posAttr.count), 1);
      geom.setAttribute('aCavity', cavAttr);
    }

    for (let i = 0; i < posAttr.count; i++) {
      const py = posAttr.getY(i);
      const ny = normAttr ? normAttr.getY(i) : 0;
      const isMetal = metalAttr ? metalAttr.getX(i) > 0.5 : false;
      const hNorm = clamp((py - bb.min.y) / spanY, 0, 1);

      const underbellyT = (ny < -0.1 ? clamp(-ny, 0, 1) * 0.34 : 0) + (1.0 - smoothstep(0.0, 0.42, hNorm)) * 0.16;
      const extraCav = isMetal ? underbellyT * 0.25 : underbellyT * 0.62;
      const prevCav = cavAttr.getX(i);
      cavAttr.setX(i, clamp(prevCav + extraCav * (1.0 - prevCav * 0.6), 0, 0.86));

      if (!isMetal) {
        const keep = clamp(1.0 - underbellyT * 0.42, 0.46, 1.0);
        colAttr.setXYZ(
          i,
          colAttr.getX(i) * keep,
          colAttr.getY(i) * keep * 1.01,
          colAttr.getZ(i) * clamp(keep + underbellyT * 0.05, 0.48, 1.0)
        );
      } else {
        // Warm burnished red-copper & gilded tack sheen boost
        colAttr.setXYZ(
          i,
          Math.min(1.0, colAttr.getX(i) * 1.05),
          colAttr.getY(i) * 0.99,
          colAttr.getZ(i) * 0.94
        );
      }
    }

    cavAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    MOUNT_AO_ENHANCED_GEOMETRIES.add(geom);
  });

  mountGroup.userData.pbrMaterialProfile = Object.freeze({
    whiteJadeAndBardingContrast: true,
    burnishedRedCopperAndGildedMetal: true,
    underbellyAndSaddleVertexAO: true,
  });
  return mountGroup;
}

/* ============================================================================
 * 2. Cached Micro-Voxel Component Sculpting Helpers for Sky Architecture
 * ========================================================================== */

function buildCachedSkyPart(cacheKey, voxelSize, pivotVox, buildFn) {
  const fullKey = `${cacheKey}@${voxelSize.toFixed(4)}`;
  const hit = SKY_ARCHETYPE_PART_CACHE.get(fullKey);
  if (hit) return hit;

  const vol = buildFn();
  const mats = getEnhancedSkyAndMountMaterials();
  const originOffset = {
    x: -pivotVox.x * voxelSize,
    y: -pivotVox.y * voxelSize,
    z: -pivotVox.z * voxelSize,
  };
  const grp = buildVoxelMeshGroup(vol, voxelSize, originOffset, mats);
  const stats = grp.userData?.voxelStats || { solidQuads: 0, emissiveQuads: 0 };
  let solidGeometry = null;
  let emissiveGeometry = null;
  for (const ch of grp.children) {
    if (ch.name === 'voxel_solid') {
      if (stats.solidQuads > 0) solidGeometry = ch.geometry;
      else ch.geometry?.dispose?.();
    } else if (ch.name === 'voxel_emissive') {
      if (stats.emissiveQuads > 0) emissiveGeometry = ch.geometry;
      else ch.geometry?.dispose?.();
    }
  }
  const tpl = {
    cacheKey: fullKey,
    voxelSize,
    solidGeometry,
    emissiveGeometry,
    hasSolid: Boolean(solidGeometry && stats.solidQuads > 0),
    hasEmissive: Boolean(emissiveGeometry && stats.emissiveQuads > 0),
    stats,
  };
  SKY_ARCHETYPE_PART_CACHE.set(fullKey, tpl);
  return tpl;
}

function instantiateSkyPart(name, x, y, z, tpl, mats = null) {
  const m = getEnhancedSkyAndMountMaterials(mats);
  const pivot = new THREE.Group();
  pivot.name = name;
  pivot.position.set(x, y, z);
  if (tpl.hasSolid && tpl.solidGeometry) {
    const sm = new THREE.Mesh(tpl.solidGeometry, m.pbrMaterial);
    sm.name = 'voxel_solid';
    sm.castShadow = true;
    sm.receiveShadow = true;
    pivot.add(sm);
  }
  if (tpl.hasEmissive && tpl.emissiveGeometry) {
    const em = new THREE.Mesh(tpl.emissiveGeometry, m.emissiveMaterial);
    em.name = 'voxel_emissive';
    pivot.add(em);
  }
  return pivot;
}

function paintCapsuleVox(vol, x0, y0, z0, x1, y1, z1, r0, r1, colorOrFn, matFlag = MAT_MATTE) {
  const minX = Math.max(0, Math.floor(Math.min(x0, x1) - Math.max(r0, r1) - 1));
  const maxX = Math.min(vol.sx - 1, Math.ceil(Math.max(x0, x1) + Math.max(r0, r1) + 1));
  const minY = Math.max(0, Math.floor(Math.min(y0, y1) - Math.max(r0, r1) - 1));
  const maxY = Math.min(vol.sy - 1, Math.ceil(Math.max(y0, y1) + Math.max(r0, r1) + 1));
  const minZ = Math.max(0, Math.floor(Math.min(z0, z1) - Math.max(r0, r1) - 1));
  const maxZ = Math.min(vol.sz - 1, Math.ceil(Math.max(z0, z1) + Math.max(r0, r1) + 1));

  const vx = x1 - x0;
  const vy = y1 - y0;
  const vz = z1 - z0;
  const lenSq = vx * vx + vy * vy + vz * vz;
  const isFn = typeof colorOrFn === 'function';

  for (let y = minY; y <= maxY; y++) {
    for (let z = minZ; z <= maxZ; z++) {
      for (let x = minX; x <= maxX; x++) {
        let t = 0;
        if (lenSq > 1e-6) {
          t = clamp(((x - x0) * vx + (y - y0) * vy + (z - z0) * vz) / lenSq, 0, 1);
        }
        const px = x0 + vx * t;
        const py = y0 + vy * t;
        const pz = z0 + vz * t;
        const rad = r0 + (r1 - r0) * t;
        const dSq = (x - px) * (x - px) + (y - py) * (y - py) + (z - pz) * (z - pz);
        if (dSq <= rad * rad) {
          const col = isFn ? colorOrFn(x, y, z, t) : colorOrFn;
          vol.set(x, y, z, col, matFlag);
        }
      }
    }
  }
}

function paintTorusXYVox(vol, cx, cy, cz, majorR, minorR, colorOrFn, matFlag = MAT_METAL, runeCol = null) {
  const minX = Math.max(0, Math.floor(cx - majorR - minorR - 1));
  const maxX = Math.min(vol.sx - 1, Math.ceil(cx + majorR + minorR + 1));
  const minY = Math.max(0, Math.floor(cy - majorR - minorR - 1));
  const maxY = Math.min(vol.sy - 1, Math.ceil(cy + majorR + minorR + 1));
  const minZ = Math.max(0, Math.floor(cz - minorR - 1));
  const maxZ = Math.min(vol.sz - 1, Math.ceil(cz + minorR + 1));
  const isFn = typeof colorOrFn === 'function';

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const rXY = Math.hypot(x - cx, y - cy);
      const dr = rXY - majorR;
      if (Math.abs(dr) > minorR + 0.5) continue;
      for (let z = minZ; z <= maxZ; z++) {
        const dz = z - cz;
        if (dr * dr + dz * dz <= minorR * minorR) {
          const isRune = runeCol !== null && Math.abs(dz) < 0.65 && (((x + y) & 7) === 0);
          const col = isRune ? runeCol : (isFn ? colorOrFn(x, y, z) : colorOrFn);
          vol.set(x, y, z, col, isRune ? MAT_EMISSIVE : matFlag);
        }
      }
    }
  }
}

/**
 * Sculpted Inverted Tectonic Crag Cone + Double-Layer Staggered Ashlar Stone Deck Slab.
 * Supports circular, elliptical, or cardinal-prow colosseum footprints with deep rock-root gradients.
 */
function buildSculptedCragAndAshlarDeckPart(cacheId, spec) {
  const vs = spec.voxelSize || 0.25;
  const rxM = spec.radiusXM;
  const rzM = spec.radiusZM ?? spec.radiusXM;
  const rootDepthM = spec.rootDepthM;
  const prowReachM = spec.prowReachM || 0;
  const pal = SKY_PBR_MATERIAL_PALETTES[spec.paletteId] || SKY_PBR_MATERIAL_PALETTES.white_jade_pantheon;

  const halfSpanXM = Math.max(rxM, prowReachM) + vs * 2;
  const halfSpanZM = Math.max(rzM, prowReachM) + vs * 2;
  const sx = Math.ceil((halfSpanXM * 2) / vs) | 0;
  const sz = Math.ceil((halfSpanZM * 2) / vs) | 0;
  const rootVox = Math.max(8, Math.ceil(rootDepthM / vs));
  const galleryVox = spec.outerGalleryRiseM ? Math.max(1, Math.round(spec.outerGalleryRiseM / vs)) : 0;
  const topVoxY = rootVox + 2;
  const sy = topVoxY + galleryVox + 3;
  const cx = sx >> 1;
  const cz = sz >> 1;

  return buildCachedSkyPart(cacheId, vs, { x: cx, y: topVoxY + 1, z: cz }, () => {
    const vol = new MicroVoxelVolume(sx, sy, sz);
    const invRx = 1.0 / rxM;
    const invRz = 1.0 / rzM;

    for (let z = 1; z < sz - 1; z++) {
      const mz = (z - cz) * vs;
      for (let x = 1; x < sx - 1; x++) {
        const mx = (x - cx) * vs;
        const ellipR = Math.hypot(mx * invRx, mz * invRz);
        const ang = Math.atan2(mz, mx);

        // Optional 4 cardinal cantilevered landing prows (used by Colossal Pantheon Arena & Gothic/Dock isles)
        let prowAllow = 0;
        if (prowReachM > rxM) {
          const cardX = Math.abs(mz) <= (spec.prowHalfWidthM || 4.2) ? Math.abs(mx) / prowReachM : 99;
          const cardZ = Math.abs(mx) <= (spec.prowHalfWidthM || 4.2) ? Math.abs(mz) / prowReachM : 99;
          const minCard = Math.min(cardX, cardZ);
          if (minCard <= 1.0) prowAllow = 1.0 - minCard;
        }

        const rimWave = 0.035 * Math.sin(ang * 7.0 + (spec.phase || 0)) + 0.022 * Math.cos(ang * 11.0);
        const onDeck = ellipR <= 1.0 + rimWave || prowAllow > 0;
        if (!onDeck) continue;

        const effNormR = prowAllow > 0 ? Math.min(ellipR, 0.96) : ellipR;

        // 1. Stepped Layered Cliff Strata Rock-Root (层叠悬崖台地岩根: quantized geological benches + corbelled cliff ledges)
        const flute = 0.09 * Math.sin(ang * 8.0) + 0.05 * Math.cos(ang * 13.0 + 0.7);
        const rawDepthRatio = clamp(Math.pow(Math.max(0, 1.04 - effNormR + flute), 0.76), 0.14, 1.0);
        // Quantize radial cliff profile into crisp stepped horizontal rock terraces (6~9 geological strata steps)
        const strataSteps = rootVox >= 28 ? 9 : rootVox >= 18 ? 7 : 5;
        const steppedRatio = Math.max(0.14, Math.ceil(rawDepthRatio * strataSteps) / strataSteps);
        const colBotY = Math.max(1, Math.round(topVoxY - rootVox * steppedRatio));

        for (let y = colBotY; y < topVoxY - 1; y++) {
          const depthVox = topVoxY - 1 - y;
          const depthFrac = clamp(depthVox / Math.max(1, rootVox), 0, 1);
          const isStrataSeam = (depthVox % 4) === 0;
          const isCorbelLedge = depthVox <= 2 && effNormR >= 0.90;
          let rockCol;
          if (isCorbelLedge) {
            rockCol = depthVox === 1 ? pal.jadeShadow : pal.jadeMortar;
          } else if (isStrataSeam) {
            rockCol = depthFrac > 0.55 ? pal.rockNadir : pal.rockDeep;
          } else if (depthFrac > 0.72) {
            rockCol = pickDither(x, y, z, pal.rockNadir, pal.rockDeep);
          } else if (depthFrac > 0.38) {
            rockCol = pickDither(x, y, z, pal.rockDeep, pal.rockMid);
          } else {
            rockCol = pickDither(x, y, z, pal.rockMid, pal.rockRim);
          }

          const isExteriorShell = y <= colBotY + 2 || effNormR >= 0.86;
          const isOreVein = isExteriorShell && !isCorbelLedge && depthFrac > 0.26 && depthFrac < 0.80 && ((hash3i(x, y, z) & 95) === 0);
          vol.set(x, y, z, isOreVein ? pal.crystalGlow : rockCol, isOreVein ? MAT_EMISSIVE : MAT_MATTE);
        }

        // 2. Double-Layer Staggered Ashlar Stone Sub-Plinth & Surface Paving Layer
        // Lower sub-course (topVoxY - 1): darker staggered ashlar foundation course visible at cliff lip
        const subBlockX = Math.floor((mx + 100) / 1.6);
        const subBlockZ = Math.floor((mz + ((subBlockX & 1) * 0.8) + 100) / 1.6);
        const subCol = ((subBlockX + subBlockZ) & 1) === 0 ? pal.jadeShadow : pal.jadeMortar;
        vol.set(x, topVoxY - 1, z, effNormR > 0.96 ? pal.rockRim : subCol, MAT_MATTE);

        // Upper staggered ashlar battle/courtyard paving course (topVoxY)
        const distM = Math.hypot(mx, mz);
        const courseZ = Math.floor((mz + 256) / 1.8);
        const staggerX = (courseZ & 1) * 1.1;
        const localU = ((mx + staggerX + 512) % 2.2);
        const localV = ((mz + 512) % 1.8);
        const isMortarJoint = localU < vs * 0.92 || localV < vs * 0.92;

        const ringA = spec.inlayRingAM && Math.abs(distM - spec.inlayRingAM) <= Math.max(0.28, vs * 0.85);
        const ringB = spec.inlayRingBM && Math.abs(distM - spec.inlayRingBM) <= Math.max(0.26, vs * 0.85);
        const isCardinalRay = spec.hasAstralCompass && (Math.abs(mx) <= vs * 0.75 || Math.abs(mz) <= vs * 0.75) &&
          distM >= 3.2 && distM <= (spec.inlayRingBM || rxM * 0.78);
        const isTurfRim = spec.turfRimRatio && effNormR > spec.turfRimRatio && prowAllow <= 0;

        let topCol;
        let topMat = MAT_MATTE;
        if (ringA || ringB) {
          topCol = ringA ? pal.redCopperBright : pal.antiqueBrass;
          topMat = MAT_METAL;
        } else if (isCardinalRay && ((Math.floor(distM) & 1) === 0)) {
          topCol = pal.redCopperMid;
          topMat = MAT_METAL;
        } else if (isTurfRim) {
          topCol = pickDither(x, topVoxY, z, pal.turfA, pal.turfB);
        } else if (isMortarJoint) {
          topCol = pal.jadeMortar;
        } else {
          const blockHash = hash3i(Math.floor((mx + staggerX + 512) / 2.2), 7, courseZ) & 3;
          topCol = blockHash === 0 ? pal.jadeBright : blockHash <= 2 ? pal.jadeWarm : pal.jadeShadow;
        }
        vol.set(x, topVoxY, z, topCol, topMat);

        // Optional raised outer battle gallery step (e.g. Colossal Pantheon outer colonnade ring)
        if (galleryVox > 0 && spec.outerGalleryInnerM && distM >= spec.outerGalleryInnerM) {
          for (let gy = 1; gy <= galleryVox; gy++) {
            const isTopStep = gy === galleryVox;
            const isInnerCurb = Math.abs(distM - spec.outerGalleryInnerM) <= vs * 1.15;
            const gCol = isInnerCurb
              ? pal.redCopperMid
              : isTopStep
                ? (isMortarJoint ? pal.jadeMortar : pickDither(x, topVoxY + gy, z, pal.jadeBright, pal.jadeWarm))
                : pal.jadeShadow;
            vol.set(x, topVoxY + gy, z, gCol, isInnerCurb ? MAT_METAL : MAT_MATTE);
          }
        }
      }
    }

    return vol;
  });
}

function getSharedSkyArchitecturalParts(paletteId = 'white_jade_pantheon') {
  const pal = SKY_PBR_MATERIAL_PALETTES[paletteId] || SKY_PBR_MATERIAL_PALETTES.white_jade_pantheon;
  const verdigrisBright = pal.verdigrisBright || 0x63877a;
  const verdigrisMid = pal.verdigrisMid || 0x4e7064;
  const verdigrisDark = pal.verdigrisDark || 0x3a574d;
  const bronzeOrbit = pal.bronzeOrbit || pal.antiqueBrass;
  const waterfallFoam = pal.waterfallFoam || 0xd8e5e8;
  const waterfallMist = pal.waterfallMist || 0x9bbac2;

  // 1. Weathered Ivory-White Marble Broken Colossus Columns (3 stepped fracture height variants, 0.12m res)
  const colossusPillars = [0, 1, 2].map((variant) => {
    const heightVox = variant === 0 ? 92 : variant === 1 ? 72 : 54;
    return buildCachedSkyPart('pantheon_ivory_colossus_pillar_' + paletteId + '_v' + variant, 0.12, { x: 11, y: 0, z: 11 }, () => {
      const vol = new MicroVoxelVolume(22, heightVox + 5, 22);
      // Stepped Attic marble plinth & antique-bronze torus base molding
      vol.box(1, 0, 1, 20, 2, 20, pal.jadeMortar, MAT_MATTE);
      vol.box(2, 3, 2, 19, 5, 19, pal.jadeShadow, MAT_MATTE);
      vol.box(3, 6, 3, 18, 7, 18, pal.jadeWarm, MAT_MATTE);
      vol.box(4, 8, 4, 17, 9, 17, pal.antiqueBrass, MAT_METAL);

      for (let y = 10; y <= heightVox; y++) {
        const slopeCut = heightVox - 10;
        const isDrumSeam = (y % 11) === 0;
        for (let z = 4; z <= 17; z++) {
          for (let x = 4; x <= 17; x++) {
            const dx = x - 10.5;
            const dz = z - 10.5;
            const d = Math.hypot(dx, dz);
            if (d > 6.35) continue;
            const ang = Math.atan2(dz, dx);
            const fluteGroove = Math.cos(ang * 12.0) > 0.56 && d > 5.25;
            if (fluteGroove) continue;

            // Stepped block fracture along broken marble drum top
            const stepX = Math.floor(dx / 2.2) * 2;
            const stepZ = Math.floor(dz / 2.2) * 2;
            const diagCut = slopeCut + (variant === 0 ? stepX + (stepZ >> 1) : variant === 1 ? -stepX + stepZ : stepZ - (stepX >> 1));
            if (y > diagCut) continue;

            const isBronzeCollar = (y === 25 || y === 47 || y === 69) && d >= 5.15;
            const col = isBronzeCollar
              ? bronzeOrbit
              : isDrumSeam
                ? pal.jadeMortar
                : d < 4.3
                  ? pal.jadeShadow
                  : pickDither(x, y, z, pal.jadeBright, pal.jadeWarm, pal.jadeShadow);
            vol.set(x, y, z, col, isBronzeCollar ? MAT_METAL : MAT_MATTE);
          }
        }
      }
      return vol;
    });
  });

  // 2. Stepped Weathered Ivory-Marble & Antique-Bronze Broken Architrave Lintel (0.14m res)
  const colossusLintelTpl = buildCachedSkyPart('pantheon_architrave_lintel_' + paletteId, 0.14, { x: 28, y: 0, z: 8 }, () => {
    const vol = new MicroVoxelVolume(56, 14, 16);
    vol.box(2, 0, 3, 53, 5, 12, pal.jadeShadow, MAT_MATTE);
    vol.box(1, 6, 2, 54, 9, 13, pal.jadeWarm, MAT_MATTE);
    vol.box(0, 10, 1, 55, 12, 14, pal.jadeBright, MAT_MATTE);
    // Dentil frieze blocks + patinated verdigris copper weather-cap
    for (let dx = 2; dx <= 52; dx += 4) {
      vol.box(dx, 5, 2, dx + 1, 6, 13, pal.jadeMortar, MAT_MATTE);
    }
    vol.box(1, 13, 2, 54, 13, 13, verdigrisMid, MAT_METAL);
    vol.box(3, 3, 2, 52, 4, 13, pal.antiqueBrass, MAT_METAL);
    return vol;
  });

  // 3. Weathered Ivory-Marble & Verdigris-Capped Balustrade Segment (0.10m res)
  const jadeBalustradeTpl = buildCachedSkyPart('jade_copper_balustrade_' + paletteId, 0.10, { x: 18, y: 0, z: 4 }, () => {
    const vol = new MicroVoxelVolume(36, 13, 8);
    vol.box(0, 0, 2, 35, 2, 5, pal.jadeShadow, MAT_MATTE);
    for (let bx = 3; bx <= 32; bx += 5) {
      vol.box(bx - 1, 2, 3, bx + 1, 3, 4, pal.jadeMortar, MAT_MATTE);
      vol.box(bx, 4, 3, bx, 7, 4, pal.jadeWarm, MAT_MATTE);
      vol.box(bx - 1, 8, 3, bx + 1, 8, 4, pal.jadeBright, MAT_MATTE);
    }
    vol.box(0, 9, 1, 35, 11, 6, pal.jadeWarm, MAT_MATTE);
    vol.box(1, 12, 2, 34, 12, 5, pal.antiqueBrass, MAT_METAL);
    return vol;
  });

  // 4. Stepped Layered Cliff Rock-Root Buttress & Mineral Crystal Spur (层叠悬崖岩根支脉, 0.12m res)
  const undersideCrystalTpl = buildCachedSkyPart('underside_stepped_cliff_spur_' + paletteId, 0.12, { x: 12, y: 27, z: 12 }, () => {
    const vol = new MicroVoxelVolume(24, 30, 24);
    // Stepped terraced cliff rock-root buttress blocks tapering downward
    for (let tier = 0; tier < 7; tier++) {
      const yTop = 28 - tier * 3;
      const yBot = Math.max(4, yTop - 2);
      const halfW = Math.max(2, 8 - tier);
      const col = tier >= 5 ? pal.rockNadir : tier >= 3 ? pal.rockDeep : pal.rockMid;
      vol.box(12 - halfW, yBot, 12 - halfW, 12 + halfW, yTop, 12 + halfW, col, MAT_MATTE);
      if (tier < 5) {
        vol.box(12 - halfW - 1, yTop, 12 - halfW + 1, 12 + halfW + 1, yTop, 12 + halfW - 1, pal.rockRim, MAT_MATTE);
      }
    }
    // Faceted stepped mineral crystal prism emerging from nadir strata
    for (let cy = 1; cy <= 16; cy++) {
      const cr = Math.max(1, Math.round((cy / 16) * 3.2));
      vol.box(12 - cr, cy, 12 - cr, 12 + cr, cy, 12 + cr, cy <= 5 ? pal.crystalCore : pal.crystalGlow, MAT_EMISSIVE);
    }
    for (let cy = 6; cy <= 18; cy++) {
      const cr = Math.max(1, Math.round(((cy - 5) / 13) * 2.1));
      vol.box(6 - cr, cy, 9 - cr, 6 + cr, cy, 9 + cr, pal.crystalDeep, MAT_MATTE);
      vol.box(18 - cr, cy, 15 - cr, 18 + cr, cy, 15 + cr, pal.crystalGlow, MAT_EMISSIVE);
    }
    return vol;
  });

  // 5. Antique-Bronze Sacred Brazier Tripod (0.09m res)
  const copperBrazierTpl = buildCachedSkyPart('antique_bronze_brazier_' + paletteId, 0.09, { x: 8, y: 0, z: 8 }, () => {
    const vol = new MicroVoxelVolume(16, 22, 16);
    vol.box(3, 0, 3, 12, 2, 12, pal.jadeShadow, MAT_MATTE);
    vol.box(4, 3, 4, 11, 4, 11, pal.jadeWarm, MAT_MATTE);
    vol.box(5, 5, 5, 6, 12, 6, pal.redCopperDark, MAT_METAL);
    vol.box(9, 5, 5, 10, 12, 6, pal.redCopperDark, MAT_METAL);
    vol.box(7, 5, 9, 8, 12, 10, pal.redCopperDark, MAT_METAL);
    vol.box(4, 12, 4, 11, 14, 11, pal.antiqueBrass, MAT_METAL);
    vol.box(3, 14, 3, 12, 15, 12, verdigrisMid, MAT_METAL);
    vol.box(5, 15, 5, 10, 18, 10, pal.crystalGlow, MAT_EMISSIVE);
    vol.box(6, 18, 6, 9, 20, 9, pal.crystalCore, MAT_EMISSIVE);
    return vol;
  });

  // 6. Ancient Temple Patinated Verdigris Copper Dome Tholos (古代神庙铜绿穹顶亭阁, 0.13m res)
  const verdigrisTempleDomeTpl = buildCachedSkyPart('ancient_verdigris_temple_dome_' + paletteId, 0.13, { x: 22, y: 0, z: 22 }, () => {
    const vol = new MicroVoxelVolume(44, 54, 44);
    // Stepped circular weathered ivory-marble crepidoma stylobate (y = 0..4)
    for (let step = 0; step < 3; step++) {
      const r = 19.5 - step * 1.3;
      const y0 = step * 2;
      for (let z = 1; z < 43; z++) {
        for (let x = 1; x < 43; x++) {
          const d = Math.hypot(x - 22, z - 22);
          if (d <= r) {
            const col = d >= r - 1.1 ? pal.jadeShadow : pickDither(x, y0, z, pal.jadeBright, pal.jadeWarm);
            vol.box(x, y0, z, x, y0 + 1, z, col, MAT_MATTE);
          }
        }
      }
    }
    // 8 Fluted Weathered Ivory-Marble Peristyle Columns (y = 6..25)
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const cx0 = Math.round(22 + Math.cos(ang) * 14.2);
      const cz0 = Math.round(22 + Math.sin(ang) * 14.2);
      vol.box(cx0 - 2, 6, cz0 - 2, cx0 + 2, 7, cz0 + 2, pal.jadeShadow, MAT_MATTE);
      vol.box(cx0 - 1, 8, cz0 - 1, cx0 + 1, 23, cz0 + 1, pal.jadeWarm, MAT_MATTE);
      vol.box(cx0 - 2, 24, cz0 - 2, cx0 + 2, 25, cz0 + 2, pal.antiqueBrass, MAT_METAL);
    }
    // Circular Marble Drum Entablature & Dentil Cornice (y = 26..30)
    for (let z = 3; z < 41; z++) {
      for (let x = 3; x < 41; x++) {
        const d = Math.hypot(x - 22, z - 22);
        if (d >= 12.0 && d <= 16.6) {
          vol.box(x, 26, z, x, 28, z, pal.jadeWarm, MAT_MATTE);
          vol.set(x, 29, z, ((x + z) & 1) === 0 ? pal.jadeBright : pal.jadeMortar, MAT_MATTE);
          vol.set(x, 30, z, pal.antiqueBrass, MAT_METAL);
        }
      }
    }
    // Stepped Hemispherical Patinated Verdigris Copper Dome + 8 Antique-Bronze Meridian Ribs (y = 31..46)
    for (let dy = 0; dy <= 15; dy++) {
      const frac = dy / 15;
      const outerR = 16.0 * Math.sqrt(Math.max(0.04, 1.0 - frac * frac * 0.94));
      const innerR = Math.max(0, outerR - 2.1);
      const y = 31 + dy;
      for (let z = 3; z < 41; z++) {
        for (let x = 3; x < 41; x++) {
          const dx = x - 22;
          const dz = z - 22;
          const d = Math.hypot(dx, dz);
          if (d >= innerR && d <= outerR) {
            const ang = Math.atan2(dz, dx);
            const isBronzeRib = Math.abs(Math.sin(ang * 4.0)) < 0.13 || dy === 0 || dy === 14;
            const vCol = isBronzeRib
              ? bronzeOrbit
              : pickDither(x, y, z, verdigrisBright, verdigrisMid, verdigrisDark);
            vol.set(x, y, z, vCol, MAT_METAL);
          }
        }
      }
    }
    // Antique-bronze finial lantern cupola (y = 46..52)
    vol.box(20, 46, 20, 24, 47, 24, bronzeOrbit, MAT_METAL);
    vol.box(21, 48, 21, 23, 50, 23, pal.crystalCore, MAT_EMISSIVE);
    vol.box(21, 51, 21, 23, 52, 23, verdigrisDark, MAT_METAL);
    return vol;
  });

  // 7. Antique-Bronze Astral Orbit Ring Pillar (古铜星轨环柱, 0.10m res)
  const astralRingPillarTpl = buildCachedSkyPart('antique_bronze_astral_ring_pillar_' + paletteId, 0.10, { x: 12, y: 0, z: 12 }, () => {
    const vol = new MicroVoxelVolume(24, 54, 24);
    // Stepped weathered ivory-marble pedestal & fluted shaft (y = 0..30)
    vol.box(6, 0, 6, 17, 2, 17, pal.jadeMortar, MAT_MATTE);
    vol.box(7, 3, 7, 16, 5, 16, pal.jadeShadow, MAT_MATTE);
    vol.box(8, 6, 8, 15, 7, 15, bronzeOrbit, MAT_METAL);
    for (let y = 8; y <= 28; y++) {
      const col = (y % 7) === 0 ? pal.jadeMortar : pickDither(11, y, 11, pal.jadeBright, pal.jadeWarm);
      vol.box(9, y, 9, 14, y, 14, col, MAT_MATTE);
    }
    vol.box(7, 29, 7, 16, 30, 16, pal.antiqueBrass, MAT_METAL);
    // Dual Crossed Stepped Antique-Bronze Astral Orbit Rings (XY meridian + YZ/tilted ecliptic, y = 31..51)
    paintTorusXYVox(vol, 12, 41, 12, 8.8, 1.35, bronzeOrbit, MAT_METAL, pal.crystalGlow);
    for (let y = 31; y <= 51; y++) {
      for (let z = 2; z <= 22; z++) {
        const rYZ = Math.hypot(z - 12, y - 41);
        const dr = rYZ - 7.4;
        if (Math.abs(dr) <= 1.25) {
          for (let x = 11; x <= 13; x++) {
            const dx = x - 12;
            if (dr * dr + dx * dx <= 1.55) {
              vol.set(x, y, z, pal.antiqueBrass, MAT_METAL);
            }
          }
        }
      }
    }
    // Suspended Mineral Astral Core
    vol.box(11, 40, 11, 13, 42, 13, pal.crystalCore, MAT_EMISSIVE);
    return vol;
  });

  // 8. Airship Mooring Berth Stepped Stone Plinth & Antique-Bronze Bollard (飞空艇泊位系缆石墩, 0.10m res)
  const airshipMooringBollardTpl = buildCachedSkyPart('airship_mooring_berth_bollard_' + paletteId, 0.10, { x: 10, y: 0, z: 10 }, () => {
    const vol = new MicroVoxelVolume(20, 26, 20);
    // Stepped dressed-ashlar mooring plinth & oak bumper fender
    vol.box(3, 0, 3, 16, 3, 16, pal.jadeMortar, MAT_MATTE);
    vol.box(4, 4, 4, 15, 7, 15, pal.jadeShadow, MAT_MATTE);
    vol.box(2, 4, 2, 17, 6, 3, 0x543b28, MAT_MATTE);
    // Heavy Antique-Bronze T-Head Airship Mooring Cleat & Coiled Hawser Ring
    vol.box(7, 8, 7, 12, 15, 12, pal.blackIron, MAT_METAL);
    vol.box(5, 13, 8, 14, 15, 11, bronzeOrbit, MAT_METAL);
    vol.box(6, 9, 6, 13, 11, 13, pal.redCopperMid, MAT_METAL);
    // Mooring Beacon Lantern Post
    vol.box(9, 16, 9, 10, 21, 10, bronzeOrbit, MAT_METAL);
    vol.box(8, 21, 8, 11, 23, 11, pal.crystalCore, MAT_EMISSIVE);
    vol.box(8, 24, 8, 11, 24, 11, verdigrisDark, MAT_METAL);
    return vol;
  });

  // 9. Articulated Starlight Treasure Chest & Hovering Star-Plume
  const chestBaseTpl = buildCachedSkyPart('sky_chest_base_' + paletteId, 0.07, { x: 9, y: 0, z: 6 }, () => {
    const vol = new MicroVoxelVolume(18, 10, 13);
    vol.box(1, 0, 1, 16, 8, 11, pal.rockDeep, MAT_MATTE);
    vol.box(0, 0, 0, 17, 1, 12, verdigrisMid, MAT_METAL);
    vol.box(0, 0, 0, 2, 8, 2, pal.antiqueBrass, MAT_METAL);
    vol.box(15, 0, 0, 17, 8, 2, pal.antiqueBrass, MAT_METAL);
    vol.box(0, 0, 10, 2, 8, 12, pal.antiqueBrass, MAT_METAL);
    vol.box(15, 0, 10, 17, 8, 12, pal.antiqueBrass, MAT_METAL);
    vol.box(4, 5, 4, 13, 8, 8, pal.crystalCore, MAT_EMISSIVE);
    return vol;
  });

  const chestLidTpl = buildCachedSkyPart('sky_chest_lid_' + paletteId, 0.07, { x: 9, y: 0, z: 1 }, () => {
    const vol = new MicroVoxelVolume(18, 7, 13);
    for (let z = 1; z <= 11; z++) {
      const archH = Math.max(2, Math.round(5.4 - Math.pow((z - 6) / 5.2, 2) * 3.0));
      vol.box(1, 0, z, 16, archH, z, verdigrisDark, MAT_METAL);
      vol.box(0, 0, z, 1, archH, z, pal.antiqueBrass, MAT_METAL);
      vol.box(16, 0, z, 17, archH, z, pal.antiqueBrass, MAT_METAL);
    }
    vol.box(7, 0, 12, 10, 3, 12, pal.crystalCore, MAT_EMISSIVE);
    return vol;
  });

  const starPlumeTpl = buildCachedSkyPart('sky_star_plume_' + paletteId, 0.06, { x: 6, y: 11, z: 4 }, () => {
    const vol = new MicroVoxelVolume(12, 24, 8);
    vol.box(6, 1, 4, 6, 21, 4, pal.antiqueBrass, MAT_METAL);
    for (let i = 0; i < 8; i++) {
      const py = 5 + i * 2;
      const span = Math.max(1, Math.round(1.4 + Math.sin((i / 7) * Math.PI) * 3.0));
      vol.box(6 - span, py + 1, 4, 5, py + 2, 4, pal.crystalCore, MAT_EMISSIVE);
      vol.box(7, py + 1, 4, 6 + span, py + 2, 4, pal.crystalGlow, MAT_EMISSIVE);
    }
    return vol;
  });

  // 10. Layered Olive-Moss Hanging Aerial Vine Drape & Stepped Rune Stepping Stone (飞瀑垂藤)
  const hangingVineTpl = buildCachedSkyPart('sky_hanging_vine_' + paletteId, 0.08, { x: 9, y: 32, z: 5 }, () => {
    const vol = new MicroVoxelVolume(18, 34, 10);
    // Cliff-lip mossy root cushion
    vol.box(2, 30, 3, 15, 32, 7, pal.turfA, MAT_MATTE);
    vol.box(4, 31, 4, 13, 33, 6, pal.turfB, MAT_MATTE);
    const strands = [
      { x: 3, bot: 6, dx: -1 },
      { x: 6, bot: 2, dx: 0 },
      { x: 9, bot: 5, dx: 1 },
      { x: 12, bot: 3, dx: 0 },
      { x: 15, bot: 9, dx: 1 },
    ];
    for (let s = 0; s < strands.length; s++) {
      const st = strands[s];
      for (let y = st.bot; y <= 30; y++) {
        const swayX = clamp(st.x + (y < 16 ? st.dx : 0), 1, 16);
        const col = ((y + s) & 1) === 0 ? pal.turfA : pal.turfB;
        vol.box(swayX, y, 4, Math.min(16, swayX + (y > 20 ? 1 : 0)), y, 5, col, MAT_MATTE);
        if ((y % 6) === 0) {
          vol.set(swayX, y, 6, 0x738764, MAT_MATTE);
        }
      }
      vol.set(clamp(st.x + st.dx, 1, 16), st.bot + 1, 5, pal.crystalCore, MAT_EMISSIVE);
    }
    return vol;
  });

  const runeStepStoneTpl = buildCachedSkyPart('sky_rune_stepping_stone_' + paletteId, 0.10, { x: 10, y: 9, z: 10 }, () => {
    const vol = new MicroVoxelVolume(20, 11, 20);
    // Stepped inverted rock root under stepping stone
    vol.box(4, 6, 4, 15, 7, 15, pal.rockRim, MAT_MATTE);
    vol.box(6, 4, 6, 13, 5, 13, pal.rockMid, MAT_MATTE);
    vol.box(8, 1, 8, 11, 3, 11, pal.rockDeep, MAT_MATTE);
    vol.box(3, 8, 3, 16, 9, 16, pal.jadeWarm, MAT_MATTE);
    vol.box(3, 9, 3, 16, 9, 3, pal.antiqueBrass, MAT_METAL);
    vol.box(3, 9, 16, 16, 9, 16, pal.antiqueBrass, MAT_METAL);
    vol.box(7, 9, 7, 12, 9, 12, pal.crystalGlow, MAT_EMISSIVE);
    return vol;
  });

  // 11. Stepped Spillway & Mineral Celadon Cloud-Waterfall Curtain + Mist Puff
  const waterfallCurtainTpl = buildCachedSkyPart('sky_waterfall_curtain_' + paletteId, 0.12, { x: 12, y: 46, z: 6 }, () => {
    const vol = new MicroVoxelVolume(24, 50, 15);
    // Carved stepped ivory-marble spillway lip & flanking moss boulders
    vol.box(2, 44, 3, 21, 46, 7, pal.jadeShadow, MAT_MATTE);
    vol.box(2, 46, 3, 4, 48, 8, pal.turfA, MAT_MATTE);
    vol.box(19, 46, 3, 21, 48, 8, pal.turfB, MAT_MATTE);
    for (let s = 0; s < 5; s++) {
      const sx0 = 5 + s * 3;
      const botY = 2 + (s & 1) * 4;
      for (let y = botY; y <= 46; y++) {
        const dropFrac = (46 - y) / 44;
        const zShift = Math.min(12, Math.round(6 + dropFrac * 4.2));
        const isFoam = ((y + s) % 3) === 0 || y >= 43;
        vol.box(
          sx0,
          y,
          zShift,
          sx0 + 1,
          y,
          Math.min(13, zShift + (y > 24 ? 1 : 0)),
          isFoam ? waterfallFoam : waterfallMist,
          isFoam ? MAT_EMISSIVE : MAT_MATTE
        );
      }
    }
    return vol;
  });

  const waterfallPuffTpl = buildCachedSkyPart('sky_waterfall_puff_' + paletteId, 0.10, { x: 6, y: 4, z: 6 }, () => {
    const vol = new MicroVoxelVolume(12, 9, 12);
    vol.box(2, 2, 3, 9, 5, 8, waterfallMist, MAT_MATTE);
    vol.box(3, 3, 4, 8, 6, 7, waterfallFoam, MAT_EMISSIVE);
    return vol;
  });

  // 12. Stepped Orbiting Rock-Crystal Satellite
  const satelliteTpl = buildCachedSkyPart('sky_orbit_satellite_' + paletteId, 0.10, { x: 7, y: 10, z: 7 }, () => {
    const vol = new MicroVoxelVolume(14, 20, 14);
    vol.box(4, 7, 4, 10, 10, 10, pal.rockMid, MAT_MATTE);
    vol.box(5, 4, 5, 9, 6, 9, pal.rockDeep, MAT_MATTE);
    vol.box(6, 1, 6, 8, 3, 8, pal.rockNadir, MAT_MATTE);
    vol.box(5, 11, 5, 9, 14, 9, pal.crystalGlow, MAT_EMISSIVE);
    vol.box(6, 15, 6, 8, 18, 8, pal.crystalCore, MAT_EMISSIVE);
    return vol;
  });

  return {
    pal,
    colossusPillars,
    colossusLintelTpl,
    jadeBalustradeTpl,
    undersideCrystalTpl,
    copperBrazierTpl,
    verdigrisTempleDomeTpl,
    astralRingPillarTpl,
    airshipMooringBollardTpl,
    chestBaseTpl,
    chestLidTpl,
    starPlumeTpl,
    hangingVineTpl,
    runeStepStoneTpl,
    waterfallCurtainTpl,
    waterfallPuffTpl,
    satelliteTpl,
  };
}

/* ============================================================================
 * 3. Polymorphic Base Class `SkyIslandArchetypeBase`
 * ========================================================================== */

export class SkyIslandArchetypeBase {
  constructor(config = {}) {
    this.archetypeId = String(config.archetypeId || 'sky_island_base');
    this.className = this.constructor.name;
    this.nameZh = String(config.nameZh || '云端浮空遗迹岛');
    this.nameEn = String(config.nameEn || 'Skybound Floating Ruin Isle');
    this.spanMeters = Number(config.spanMeters ?? 28.0);
    this.deckRadiusMeters = Number(config.deckRadiusMeters ?? this.spanMeters * 0.46);
    this.rootDepthMeters = Number(config.rootDepthMeters ?? Math.max(5.5, this.spanMeters * 0.22));
    this.clearArenaDiameterMeters = Number(config.clearArenaDiameterMeters ?? 0);
    this.bossScaleClass = String(config.bossScaleClass || 'standard'); // 'nimble' | 'standard' | 'large' | 'colossal_dragon_god'
    this.paletteId = String(config.paletteId || 'white_jade_pantheon');
    this.minGroundClearanceMeters = MIN_SKY_ISLAND_CLEARANCE_M;
  }

  createBuildContext(islandDef = {}, options = {}) {
    const mats = getEnhancedSkyAndMountMaterials(options.materials);
    const paletteId = islandDef.paletteId || this.paletteId;
    const parts = getSharedSkyArchitecturalParts(paletteId);
    const rootGroup = new THREE.Group();
    rootGroup.name = `SkyboundFloatingIsland3D_${islandDef.id || this.archetypeId}`;

    const layers = {
      rockRootLayer: new THREE.Group(),
      surfacePavingLayer: new THREE.Group(),
      perimeterColonnadeLayer: new THREE.Group(),
      coreMonumentLayer: new THREE.Group(),
      dockingWindBridgeLayer: new THREE.Group(),
    };
    layers.rockRootLayer.name = 'layer_rockRootCone';
    layers.surfacePavingLayer.name = 'layer_surfacePaving';
    layers.perimeterColonnadeLayer.name = 'layer_perimeterColonnade';
    layers.coreMonumentLayer.name = 'layer_coreMonument';
    layers.dockingWindBridgeLayer.name = 'layer_dockingAndWindBridge';

    rootGroup.add(
      layers.rockRootLayer,
      layers.surfacePavingLayer,
      layers.perimeterColonnadeLayer,
      layers.coreMonumentLayer,
      layers.dockingWindBridgeLayer
    );

    const rig = {
      colonnadeGroup: layers.perimeterColonnadeLayer,
      fountainGroup: null,
      armillaryHub: null,
      armillaryOuterRing: null,
      armillaryMidRing: null,
      armillaryInnerRing: null,
      armillaryCore: null,
      windmillRotors: [],
      levitatingMonoliths: [],
      swayingChains: [],
      hangingVines: [],
      subIslands: [],
      runeSteppingStones: [],
      satellites: [],
      cloudfallPuffs: [],
      walkableSurfaces: [],
      windRingDockAnchors: [],
      chestGroup: null,
      chestLidPivot: null,
      starPlumePivot: null,
    };

    return {
      archetype: this,
      islandDef,
      options,
      mats,
      paletteId,
      pal: parts.pal,
      parts,
      rootGroup,
      layers,
      rig,
    };
  }

  // Layer 1: Inverted Tectonic Rock-Root Cone & Nadir Crystal Clusters
  buildRockRootConeLayer(ctx) {
    const r = this.deckRadiusMeters;
    const spurCount = Math.max(4, Math.min(10, Math.round(r / 3.5)));
    for (let i = 0; i < spurCount; i++) {
      const ang = (i / spurCount) * Math.PI * 2 + 0.35;
      const dist = r * 0.54;
      const spur = instantiateSkyPart(
        `undersideCrystalSpur_${i}`,
        Math.cos(ang) * dist,
        -this.rootDepthMeters * 0.46,
        Math.sin(ang) * dist,
        ctx.parts.undersideCrystalTpl,
        ctx.mats
      );
      spur.rotation.set(0.32 * Math.sin(ang), -ang, 0.32 * Math.cos(ang));
      spur.scale.setScalar(clamp(this.spanMeters / 26.0, 0.75, 1.85));
      ctx.layers.rockRootLayer.add(spur);
    }

    const nadirSpur = instantiateSkyPart(
      'undersideNadirApexCrystal',
      0,
      -this.rootDepthMeters * 0.84,
      0,
      ctx.parts.undersideCrystalTpl,
      ctx.mats
    );
    nadirSpur.scale.setScalar(clamp(this.spanMeters / 22.0, 0.85, 2.05));
    ctx.layers.rockRootLayer.add(nadirSpur);
  }

  // Layer 2: Double-Layer Staggered Ashlar Stone Deck & Inlaid Rings
  buildSurfacePavingLayer(ctx) {
    const vs = this.spanMeters >= 46 ? 0.36 : this.spanMeters >= 32 ? 0.28 : 0.20;
    const slabTpl = buildSculptedCragAndAshlarDeckPart(`crag_deck_${this.archetypeId}_${ctx.paletteId}`, {
      voxelSize: vs,
      radiusXM: this.deckRadiusMeters,
      radiusZM: this.deckRadiusMeters,
      rootDepthM: this.rootDepthMeters,
      paletteId: ctx.paletteId,
      inlayRingAM: this.deckRadiusMeters * 0.48,
      inlayRingBM: this.deckRadiusMeters * 0.82,
      hasAstralCompass: true,
      turfRimRatio: 0.91,
    });
    const slab = instantiateSkyPart('mainCragAndAshlarDeck', 0, 0, 0, slabTpl, ctx.mats);
    ctx.layers.surfacePavingLayer.add(slab);
    ctx.rig.walkableSurfaces.push({
      kind: 'disc',
      localX: 0,
      localZ: 0,
      localY: 0,
      radius: this.deckRadiusMeters,
    });
  }

  // Layer 3: Perimeter Colonnade, Balustrades & Hanging Aerial Vines
  buildPerimeterColonnadeLayer(ctx) {
    const r = this.deckRadiusMeters - 1.1;
    const balCount = Math.max(4, Math.min(12, Math.round((r * 2 * Math.PI) / 9.5)));
    for (let i = 0; i < balCount; i++) {
      if (i % 3 === 0) continue; // leave open landing approaches
      const ang = (i / balCount) * Math.PI * 2;
      const bal = instantiateSkyPart(
        `perimeterJadeBalustrade_${i}`,
        Math.cos(ang) * r,
        0,
        Math.sin(ang) * r,
        ctx.parts.jadeBalustradeTpl,
        ctx.mats
      );
      bal.rotation.y = -ang + Math.PI * 0.5;
      ctx.layers.perimeterColonnadeLayer.add(bal);
    }

    if (this.deckRadiusMeters >= 11.5 && ctx.parts.astralRingPillarTpl) {
      const ringPillarR = this.deckRadiusMeters - 1.9;
      for (const ang of [-Math.PI * 0.72, -Math.PI * 0.28]) {
        const rp = instantiateSkyPart(
          'perimeterAstralBronzeRingPillar_' + ang.toFixed(2),
          Math.cos(ang) * ringPillarR,
          0,
          Math.sin(ang) * ringPillarR,
          ctx.parts.astralRingPillarTpl,
          ctx.mats
        );
        rp.rotation.y = -ang;
        ctx.layers.perimeterColonnadeLayer.add(rp);
      }
    }

    const vineCount = Math.max(6, Math.min(16, Math.round(this.spanMeters / 3.4)));
    for (let v = 0; v < vineCount; v++) {
      const ang = (v / vineCount) * Math.PI * 2 + 0.2;
      const vr = this.deckRadiusMeters * 0.96;
      const vine = instantiateSkyPart(
        `cliffRimHangingVine_${v}`,
        Math.cos(ang) * vr,
        -0.08,
        Math.sin(ang) * vr,
        ctx.parts.hangingVineTpl,
        ctx.mats
      );
      vine.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      ctx.layers.perimeterColonnadeLayer.add(vine);
      ctx.rig.hangingVines.push({ pivot: vine, baseYaw: vine.rotation.y, phase: v * 0.87 });
    }
  }

  // Layer 4: Core Architectural Monument / Boss Arena Clearing + Chest & Star-Plume
  buildCoreMonumentLayer(ctx) {
    this._attachStandardChestAndPlume(ctx, 0, 0, -Math.min(2.4, this.deckRadiusMeters * 0.35));
  }

  // Layer 5: Suspension Chain Bridges / Rune Stepping Stones / Wind-Ring Docking Nodes
  buildDockingAndWindBridgeLayer(ctx) {
    if (this.deckRadiusMeters >= 9.0 && ctx.parts.airshipMooringBollardTpl) {
      for (const side of [-1, 1]) {
        const bollard = instantiateSkyPart(
          'dockingAirshipMooringBollard_' + side,
          side * 2.1,
          0,
          this.deckRadiusMeters - 0.85,
          ctx.parts.airshipMooringBollardTpl,
          ctx.mats
        );
        ctx.layers.dockingWindBridgeLayer.add(bollard);
      }
    }

    const stepBaseR = this.deckRadiusMeters + 0.8;
    for (let s = 0; s < 3; s++) {
      const sx = 0;
      const sz = stepBaseR + s * 1.45;
      const sy = -0.25 - s * 0.22;
      const st = instantiateSkyPart(`dockingRuneStep_${s}`, sx, sy, sz, ctx.parts.runeStepStoneTpl, ctx.mats);
      ctx.layers.dockingWindBridgeLayer.add(st);
      ctx.rig.runeSteppingStones.push({ pivot: st, baseY: sy, phase: s * 0.9 });
      ctx.rig.walkableSurfaces.push({ kind: 'disc', localX: sx, localZ: sz, localY: sy, radius: 0.95 });
    }

    for (let i = 0; i < 3; i++) {
      const baseAngle = (i / 3) * Math.PI * 2 + 0.42;
      const sat = instantiateSkyPart(`orbitingCrystalSatellite_${i}`, 0, -1.6, 0, ctx.parts.satelliteTpl, ctx.mats);
      ctx.layers.dockingWindBridgeLayer.add(sat);
      ctx.rig.satellites.push({
        pivot: sat,
        baseAngle,
        orbitRadius: this.spanMeters * 0.48,
        baseY: -1.4 - i * 0.45,
        phase: i * 2.09,
      });
    }

    ctx.rig.windRingDockAnchors.push({
      localX: 0,
      localY: 2.2,
      localZ: this.spanMeters * 0.5 + 4.5,
      aimLocalX: 0,
      aimLocalY: 1.4,
      aimLocalZ: 0,
    });
  }

  _attachStandardChestAndPlume(ctx, x, y, z) {
    const chestGroup = new THREE.Group();
    chestGroup.name = 'skyVaultStarlightChest';
    chestGroup.position.set(x, y, z);
    const chestBase = instantiateSkyPart('chestBase', 0, 0, 0, ctx.parts.chestBaseTpl, ctx.mats);
    const chestLidPivot = instantiateSkyPart('chestLidPivot', 0, 8 * 0.07, -5 * 0.07, ctx.parts.chestLidTpl, ctx.mats);
    chestGroup.add(chestBase, chestLidPivot);
    ctx.layers.coreMonumentLayer.add(chestGroup);

    const starPlumePivot = instantiateSkyPart('starPlumeRelic', x + 1.5, y + 1.05, z + 0.6, ctx.parts.starPlumeTpl, ctx.mats);
    ctx.layers.coreMonumentLayer.add(starPlumePivot);

    ctx.rig.chestGroup = chestGroup;
    ctx.rig.chestLidPivot = chestLidPivot;
    ctx.rig.starPlumePivot = starPlumePivot;
  }

  /**
   * Computes a guaranteed zero-clipping high-altitude `deckY` so the island's lowest nadir vertex
   * (`deckY + minLocalY`) stays strictly >= `MIN_SKY_ISLAND_CLEARANCE_M` (18m, targeting 20.5m)
   * above every terrain, roof, or bridge surface underneath the entire island span.
   */
  computeSafeDeckAltitude(wx, wz, requestedDeckY, sampleSurfaceYFn, minLocalY = null) {
    const probeR = this.spanMeters * 0.5 + 3.0;
    const nadirOffset = Number.isFinite(minLocalY) ? Math.abs(minLocalY) : this.rootDepthMeters + 2.8;
    let maxBelowY = typeof sampleSurfaceYFn === 'function' ? (Number(sampleSurfaceYFn(wx, wz)) || 0) : 0;

    if (typeof sampleSurfaceYFn === 'function') {
      for (let ring = 1; ring <= 2; ring++) {
        const rr = probeR * (ring * 0.5);
        const samples = ring === 1 ? 8 : 12;
        for (let i = 0; i < samples; i++) {
          const ang = (i / samples) * Math.PI * 2;
          const sy = Number(sampleSurfaceYFn(wx + Math.cos(ang) * rr, wz + Math.sin(ang) * rr)) || 0;
          if (sy > maxBelowY) maxBelowY = sy;
        }
      }
    }

    const minSafeDeckY = maxBelowY + nadirOffset + SAFE_SKY_ISLAND_CLEARANCE_TARGET_M;
    return Math.max(Number(requestedDeckY) || 32.0, minSafeDeckY);
  }

  buildThreeGroup(islandDef = {}, options = {}) {
    const ctx = this.createBuildContext(islandDef, options);
    this.buildRockRootConeLayer(ctx);
    this.buildSurfacePavingLayer(ctx);
    this.buildPerimeterColonnadeLayer(ctx);
    this.buildCoreMonumentLayer(ctx);
    this.buildDockingAndWindBridgeLayer(ctx);

    ctx.rootGroup.updateMatrixWorld(true);
    const rawBox = new THREE.Box3().setFromObject(ctx.rootGroup);
    applySkyIslandUndersideVertexAO(ctx.rootGroup, {
      localMinY: rawBox.min.y,
      cloneSharedGeometries: false,
    });

    const spanX = rawBox.max.x - rawBox.min.x;
    const spanZ = rawBox.max.z - rawBox.min.z;
    const spanY = rawBox.max.y - rawBox.min.y;

    ctx.rootGroup.userData.isFloatingRuinIsland3D = true;
    ctx.rootGroup.userData.islandId = islandDef.id || this.archetypeId;
    ctx.rootGroup.userData.archetypeId = this.archetypeId;
    ctx.rootGroup.userData.archetypeClassName = this.className;
    ctx.rootGroup.userData.clearArenaDiameterM = this.clearArenaDiameterMeters;
    ctx.rootGroup.userData.bossScaleClass = this.bossScaleClass;
    ctx.rootGroup.userData.localBounds = {
      minX: rawBox.min.x,
      maxX: rawBox.max.x,
      minY: rawBox.min.y,
      maxY: rawBox.max.y,
      minZ: rawBox.min.z,
      maxZ: rawBox.max.z,
      spanX,
      spanY,
      spanZ,
      maxHorizontalSpanM: Math.max(spanX, spanZ),
    };
    ctx.rootGroup.userData.rig = ctx.rig;
    return ctx.rootGroup;
  }
}

/* ============================================================================
 * 4. Ten Polymorphic Floating Island Subclasses (14m -> 62m x 62m Pantheon)
 * ========================================================================== */

/**
 * 1) `WindstoneSteppingIsle` (14m nimble wind-stepping floating stone hop cluster)
 */
export class WindstoneSteppingIsle extends SkyIslandArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'windstone_stepping_isle',
      nameZh: '轻巧踏风浮石跳台群',
      nameEn: 'Windstone Stepping Hop-Cluster Isle',
      spanMeters: 14.4,
      deckRadiusMeters: 3.6,
      rootDepthMeters: 4.2,
      clearArenaDiameterMeters: 6.2,
      bossScaleClass: 'nimble',
      paletteId: 'white_jade_pantheon',
      ...config,
    });
  }

  buildCoreMonumentLayer(ctx) {
    const chimePillarTpl = buildCachedSkyPart('windstone_chime_pillar', 0.08, { x: 8, y: 0, z: 8 }, () => {
      const vol = new MicroVoxelVolume(16, 36, 16);
      vol.box(3, 0, 3, 12, 2, 12, ctx.pal.jadeShadow, MAT_MATTE);
      paintCapsuleVox(vol, 7.5, 2, 7.5, 7.5, 28, 7.5, 2.2, 1.6, ctx.pal.jadeBright, MAT_MATTE);
      vol.box(2, 28, 6, 13, 29, 9, ctx.pal.redCopperBright, MAT_METAL);
      paintCapsuleVox(vol, 3, 28, 7.5, 3, 21, 7.5, 0.7, 0.7, ctx.pal.antiqueBrass, MAT_METAL);
      paintCapsuleVox(vol, 12, 28, 7.5, 12, 21, 7.5, 0.7, 0.7, ctx.pal.antiqueBrass, MAT_METAL);
      paintCapsuleVox(vol, 7.5, 30, 7.5, 7.5, 34, 7.5, 1.6, 0.6, ctx.pal.crystalCore, MAT_EMISSIVE);
      return vol;
    });
    const pillar = instantiateSkyPart('windChimeShrinePillar', 0, 0, -1.8, chimePillarTpl, ctx.mats);
    ctx.layers.coreMonumentLayer.add(pillar);
    this._attachStandardChestAndPlume(ctx, 0, 0, -0.5);
  }

  buildDockingAndWindBridgeLayer(ctx) {
    const subPadTpl = buildCachedSkyPart('windstone_hop_pad', 0.12, { x: 14, y: 15, z: 14 }, () => {
      const vol = new MicroVoxelVolume(28, 18, 28);
      paintCapsuleVox(vol, 14, 14, 14, 14, 2, 14, 11.5, 2.0, ctx.pal.rockMid, MAT_MATTE);
      for (let z = 3; z < 25; z++) {
        for (let x = 3; x < 25; x++) {
          const d = Math.hypot(x - 14, z - 14);
          if (d <= 11.2) {
            const isRing = Math.abs(d - 8.2) <= 0.8;
            vol.set(x, 14, z, isRing ? ctx.pal.redCopperBright : ctx.pal.jadeBright, isRing ? MAT_METAL : MAT_MATTE);
          }
        }
      }
      vol.box(12, 14, 12, 16, 15, 16, ctx.pal.crystalGlow, MAT_EMISSIVE);
      return vol;
    });

    // 4 spiral floating hop platforms extending out to +-7.2m (total span ~14.6m)
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.38;
      const dist = 6.08;
      const sx = Math.cos(ang) * dist;
      const sz = Math.sin(ang) * dist;
      const sy = (i - 1.5) * 0.45;
      const hop = instantiateSkyPart(`windstoneHopPad_${i}`, sx, sy, sz, subPadTpl, ctx.mats);
      ctx.layers.dockingWindBridgeLayer.add(hop);
      ctx.rig.subIslands.push({ pivot: hop, localX: sx, baseY: sy, localZ: sz, deckRadius: 1.4, phase: i * 1.4 });
      ctx.rig.walkableSurfaces.push({ kind: 'disc', localX: sx, localZ: sz, localY: sy, radius: 1.45 });

      const midX = Math.cos(ang) * 4.35;
      const midZ = Math.sin(ang) * 4.35;
      const step = instantiateSkyPart(`windstoneMidStep_${i}`, midX, sy * 0.5, midZ, ctx.parts.runeStepStoneTpl, ctx.mats);
      ctx.layers.dockingWindBridgeLayer.add(step);
      ctx.rig.runeSteppingStones.push({ pivot: step, baseY: sy * 0.5, phase: i * 0.9 });
    }
  }
}

/**
 * 2) `HangingWaterfallGardenIsle` (28m suspended cascading waterfall sky garden)
 */
export class HangingWaterfallGardenIsle extends SkyIslandArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'hanging_waterfall_garden_isle',
      nameZh: '悬空飞瀑空中花园岛',
      nameEn: 'Hanging Waterfall Sky Garden Isle',
      spanMeters: 28.4,
      deckRadiusMeters: 13.6,
      rootDepthMeters: 6.8,
      clearArenaDiameterMeters: 16.0,
      bossScaleClass: 'standard',
      paletteId: 'emerald_world_canopy',
      ...config,
    });
  }

  buildCoreMonumentLayer(ctx) {
    const pergolaTpl = buildCachedSkyPart('waterfall_garden_pergola', 0.14, { x: 24, y: 0, z: 24 }, () => {
      const vol = new MicroVoxelVolume(48, 34, 48);
      // Spring fountain basin
      for (let z = 12; z <= 35; z++) {
        for (let x = 12; x <= 35; x++) {
          const d = Math.hypot(x - 23.5, z - 23.5);
          if (d <= 11.2) {
            vol.set(x, 0, z, ctx.pal.jadeWarm, MAT_MATTE);
            if (d >= 9.2) {
              vol.set(x, 1, z, ctx.pal.jadeBright, MAT_MATTE);
              vol.set(x, 2, z, ctx.pal.redCopperBright, MAT_METAL);
            } else {
              vol.set(x, 1, z, ctx.pal.waterfallMist || 0x9bbac2, MAT_EMISSIVE);
            }
          }
        }
      }
      // 4 White-jade garden pavilion columns & blossom arbor trellis
      for (const [px, pz] of [[10, 10], [37, 10], [10, 37], [37, 37]]) {
        paintCapsuleVox(vol, px, 0, pz, px, 23, pz, 1.9, 1.5, ctx.pal.jadeBright, MAT_MATTE);
        vol.box(px - 2, 23, pz - 2, px + 2, 24, pz + 2, ctx.pal.redCopperBright, MAT_METAL);
      }
      vol.box(8, 25, 9, 39, 26, 11, ctx.pal.redCopperMid, MAT_METAL);
      vol.box(8, 25, 36, 39, 26, 38, ctx.pal.redCopperMid, MAT_METAL);
      for (let bx = 10; bx <= 38; bx += 4) {
        vol.box(bx, 27, 8, bx + 1, 27, 39, ctx.pal.jadeWarm, MAT_MATTE);
      }
      paintCapsuleVox(vol, 14, 29, 24, 34, 31, 24, 6.2, 5.8, ctx.pal.turfB, MAT_MATTE);
      return vol;
    });

    const pergola = instantiateSkyPart('skyGardenSpringPergola', 0, 0, -3.2, pergolaTpl, ctx.mats);
    const tholosDome = instantiateSkyPart('skyGardenVerdigrisTholosDome', 0, 0, -8.2, ctx.parts.verdigrisTempleDomeTpl, ctx.mats);
    tholosDome.scale.setScalar(0.84);
    ctx.layers.coreMonumentLayer.add(pergola, tholosDome);

    // 3 Cascading Cloud-Waterfall Curtains & animated mist puffs
    for (const ang of [0.65, Math.PI * 0.5, 2.49]) {
      const wx = Math.cos(ang) * (this.deckRadiusMeters - 0.5);
      const wz = Math.sin(ang) * (this.deckRadiusMeters - 0.5);
      const yaw = Math.atan2(wx, wz);
      const curtain = instantiateSkyPart(`gardenWaterfall_${ang.toFixed(2)}`, wx, 0.1, wz, ctx.parts.waterfallCurtainTpl, ctx.mats);
      curtain.rotation.y = yaw;
      curtain.scale.setScalar(1.25);
      ctx.layers.coreMonumentLayer.add(curtain);

      for (let k = 0; k < 3; k++) {
        const puff = instantiateSkyPart(`gardenWaterfallPuff_${k}`, wx, -1.0 - k * 1.4, wz, ctx.parts.waterfallPuffTpl, ctx.mats);
        ctx.layers.coreMonumentLayer.add(puff);
        ctx.rig.cloudfallPuffs.push({
          pivot: puff,
          originX: wx,
          originZ: wz,
          outDirX: Math.sin(yaw),
          outDirZ: Math.cos(yaw),
          phaseOffset: k / 3 + ang * 0.1,
        });
      }
    }

    this._attachStandardChestAndPlume(ctx, 0, 0, 1.6);
  }
}

/**
 * 3) `ShatteredAstrolabeObservatoryIsle` (34m fractured brass/red-copper astrolabe & astrological arcade)
 */
export class ShatteredAstrolabeObservatoryIsle extends SkyIslandArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'shattered_astrolabe_observatory_isle',
      nameZh: '碎裂黄铜星盘与占星拱廊岛',
      nameEn: 'Shattered Astrolabe Sky Observatory Isle',
      spanMeters: 34.4,
      deckRadiusMeters: 16.6,
      rootDepthMeters: 7.8,
      clearArenaDiameterMeters: 21.0,
      bossScaleClass: 'large',
      paletteId: 'astral_copper_observatory',
      ...config,
    });
  }

  buildPerimeterColonnadeLayer(ctx) {
    super.buildPerimeterColonnadeLayer(ctx);
    const arcadeR = this.deckRadiusMeters - 2.2;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      if (Math.sin(ang) > 0.65) continue; // open southern landing vista
      const col = instantiateSkyPart(
        `astroArcadePillar_${i}`,
        Math.cos(ang) * arcadeR,
        0,
        Math.sin(ang) * arcadeR,
        ctx.parts.colossusPillars[i % 3],
        ctx.mats
      );
      col.scale.setScalar(0.68);
      col.rotation.y = -ang;
      ctx.layers.perimeterColonnadeLayer.add(col);
    }
  }

  buildCoreMonumentLayer(ctx) {
    const outerRingTpl = buildCachedSkyPart('shattered_astrolabe_outer_ring', 0.14, { x: 24, y: 24, z: 4 }, () => {
      const vol = new MicroVoxelVolume(48, 48, 8);
      paintTorusXYVox(vol, 24, 24, 4, 19.5, 2.2, ctx.pal.antiqueBrass, MAT_METAL, ctx.pal.crystalCore);
      // Fracture gap on upper-left quadrant for shattered relic silhouette
      vol.box(2, 28, 0, 15, 42, 7, 0);
      return vol;
    });
    const midRingTpl = buildCachedSkyPart('shattered_astrolabe_mid_ring', 0.14, { x: 18, y: 18, z: 4 }, () => {
      const vol = new MicroVoxelVolume(36, 36, 8);
      paintTorusXYVox(vol, 18, 18, 4, 14.2, 1.8, ctx.pal.redCopperBright, MAT_METAL, ctx.pal.crystalGlow);
      return vol;
    });
    const coreStarTpl = buildCachedSkyPart('shattered_astrolabe_sun_core', 0.12, { x: 8, y: 8, z: 8 }, () => {
      const vol = new MicroVoxelVolume(16, 16, 16);
      paintCapsuleVox(vol, 8, 1, 8, 8, 15, 8, 1.2, 1.2, ctx.pal.crystalCore, MAT_EMISSIVE);
      paintCapsuleVox(vol, 1, 8, 8, 15, 8, 8, 1.2, 1.2, ctx.pal.crystalGlow, MAT_EMISSIVE);
      paintCapsuleVox(vol, 8, 8, 1, 8, 8, 15, 1.2, 1.2, ctx.pal.crystalGlow, MAT_EMISSIVE);
      return vol;
    });

    const rotundaDome = instantiateSkyPart('observatoryVerdigrisRotunda', 0, 0, -9.6, ctx.parts.verdigrisTempleDomeTpl, ctx.mats);
    rotundaDome.scale.setScalar(0.92);
    ctx.layers.coreMonumentLayer.add(rotundaDome);

    const armillaryHub = new THREE.Group();
    armillaryHub.name = 'shatteredColossalAstrolabe';
    armillaryHub.position.set(0, 5.2, -5.5);
    const outer = instantiateSkyPart('armillaryOuterRing', 0, 0, 0, outerRingTpl, ctx.mats);
    const mid = instantiateSkyPart('armillaryMidRing', 0, 0, 0, midRingTpl, ctx.mats);
    const core = instantiateSkyPart('armillarySunCore', 0, 0, 0, coreStarTpl, ctx.mats);
    armillaryHub.add(outer, mid, core);
    ctx.layers.coreMonumentLayer.add(armillaryHub);

    ctx.rig.armillaryHub = armillaryHub;
    ctx.rig.armillaryOuterRing = outer;
    ctx.rig.armillaryMidRing = mid;
    ctx.rig.armillaryCore = core;

    this._attachStandardChestAndPlume(ctx, 0, 0, -2.5);
  }
}

/**
 * 4) `TwinChainedCitadelArchipelago` (56m total span black-iron giant chain-linked twin floating fortress)
 */
export class TwinChainedCitadelArchipelago extends SkyIslandArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'twin_chained_citadel_archipelago',
      nameZh: '黑铁巨链相连双子浮空堡垒岛',
      nameEn: 'Twin Black-Iron Chained Sky Citadel Archipelago',
      spanMeters: 56.8,
      deckRadiusMeters: 10.2,
      rootDepthMeters: 8.2,
      clearArenaDiameterMeters: 17.5,
      bossScaleClass: 'large',
      paletteId: 'dwarven_red_copper_forge',
      ...config,
    });
  }

  buildRockRootConeLayer(ctx) {
    for (const side of [-1, 1]) {
      const spur = instantiateSkyPart(`twinCitadelNadirSpur_${side}`, side * 18.6, -6.8, 0, ctx.parts.undersideCrystalTpl, ctx.mats);
      spur.scale.setScalar(1.35);
      ctx.layers.rockRootLayer.add(spur);
    }
  }

  buildSurfacePavingLayer(ctx) {
    const westSlabTpl = buildSculptedCragAndAshlarDeckPart(`twin_citadel_west_${ctx.paletteId}`, {
      voxelSize: 0.24,
      radiusXM: 9.8,
      radiusZM: 10.2,
      rootDepthM: 8.2,
      paletteId: ctx.paletteId,
      inlayRingAM: 4.6,
      inlayRingBM: 8.2,
      hasAstralCompass: true,
    });
    const eastSlabTpl = buildSculptedCragAndAshlarDeckPart(`twin_citadel_east_${ctx.paletteId}`, {
      voxelSize: 0.24,
      radiusXM: 9.6,
      radiusZM: 9.8,
      rootDepthM: 7.8,
      paletteId: ctx.paletteId,
      inlayRingAM: 4.4,
      inlayRingBM: 7.8,
      hasAstralCompass: true,
    });

    // West Bastion at x = -18.8m (reaches -28.6m), East Bastion at x = +18.8m (reaches +28.4m) -> 57.0m span!
    const westDeck = instantiateSkyPart('westCitadelCragDeck', -18.8, 0, 0, westSlabTpl, ctx.mats);
    const eastDeck = instantiateSkyPart('eastCitadelCragDeck', 18.8, 1.2, 0, eastSlabTpl, ctx.mats);
    ctx.layers.surfacePavingLayer.add(westDeck, eastDeck);

    ctx.rig.walkableSurfaces.push(
      { kind: 'disc', localX: -18.8, localZ: 0, localY: 0.0, radius: 9.8 },
      { kind: 'disc', localX: 18.8, localZ: 0, localY: 1.2, radius: 9.6 }
    );
  }

  buildPerimeterColonnadeLayer(ctx) {
    const towerTpl = buildCachedSkyPart(`twin_citadel_battlement_tower_${ctx.paletteId}`, 0.16, { x: 12, y: 0, z: 12 }, () => {
      const vol = new MicroVoxelVolume(24, 42, 24);
      vol.box(3, 0, 3, 20, 32, 20, ctx.pal.jadeShadow, MAT_MATTE);
      vol.box(5, 2, 5, 18, 31, 18, ctx.pal.rockDeep, MAT_MATTE);
      // Red-copper belt bands & black-iron crenellations
      vol.box(2, 16, 2, 21, 17, 21, ctx.pal.redCopperBright, MAT_METAL);
      vol.box(2, 32, 2, 21, 34, 21, ctx.pal.jadeBright, MAT_MATTE);
      for (let c = 2; c <= 18; c += 6) {
        vol.box(c, 35, 2, c + 3, 38, 4, ctx.pal.blackIron, MAT_METAL);
        vol.box(c, 35, 19, c + 3, 38, 21, ctx.pal.blackIron, MAT_METAL);
      }
      vol.box(10, 35, 10, 13, 40, 13, ctx.pal.crystalGlow, MAT_EMISSIVE);
      return vol;
    });

    const tWest = instantiateSkyPart('westBastionKeepTower', -22.2, 0, -4.4, towerTpl, ctx.mats);
    const tEast = instantiateSkyPart('eastBastionKeepTower', 22.2, 1.2, -4.4, towerTpl, ctx.mats);
    const dWest = instantiateSkyPart('westBastionVerdigrisCupola', -22.2, 5.4, -4.4, ctx.parts.verdigrisTempleDomeTpl, ctx.mats);
    dWest.scale.setScalar(0.54);
    const dEast = instantiateSkyPart('eastBastionVerdigrisCupola', 22.2, 6.6, -4.4, ctx.parts.verdigrisTempleDomeTpl, ctx.mats);
    dEast.scale.setScalar(0.54);
    const berthW = instantiateSkyPart('westCitadelMooringBollard', -18.8, 0, 8.6, ctx.parts.airshipMooringBollardTpl, ctx.mats);
    const berthE = instantiateSkyPart('eastCitadelMooringBollard', 18.8, 1.2, 8.6, ctx.parts.airshipMooringBollardTpl, ctx.mats);
    ctx.layers.perimeterColonnadeLayer.add(tWest, tEast, dWest, dEast, berthW, berthE);
  }

  buildCoreMonumentLayer(ctx) {
    const b1 = instantiateSkyPart('westCitadelBrazier', -15.5, 0, -4.2, ctx.parts.copperBrazierTpl, ctx.mats);
    const b2 = instantiateSkyPart('eastCitadelBrazier', 15.5, 1.2, -4.2, ctx.parts.copperBrazierTpl, ctx.mats);
    ctx.layers.coreMonumentLayer.add(b1, b2);
    this._attachStandardChestAndPlume(ctx, 18.8, 1.2, 0.8);
  }

  buildDockingAndWindBridgeLayer(ctx) {
    // Colossal Black-Iron Chain Links & Plank Causeway spanning x = -9.4m .. +9.4m (18.8m chasm!)
    const chainBridgeSegTpl = buildCachedSkyPart('twin_citadel_iron_chain_span', 0.12, { x: 12, y: 6, z: 16 }, () => {
      const vol = new MicroVoxelVolume(24, 16, 32);
      // Heavy iron-bound timber & stone deck planks
      vol.box(1, 5, 8, 22, 6, 23, ctx.pal.jadeWarm, MAT_MATTE);
      vol.box(0, 6, 7, 23, 7, 8, ctx.pal.redCopperMid, MAT_METAL);
      vol.box(0, 6, 23, 23, 7, 24, ctx.pal.redCopperMid, MAT_METAL);
      // Twin colossal black-iron chain links flanking the bridge
      for (const czOff of [3, 28]) {
        paintCapsuleVox(vol, 0, 11, czOff, 23, 11, czOff, 2.2, 2.2, ctx.pal.blackIron, MAT_METAL);
        vol.box(5, 10, czOff - 1, 9, 12, czOff + 1, 0);
        vol.box(15, 10, czOff - 1, 19, 12, czOff + 1, 0);
      }
      return vol;
    });

    const segCount = 7;
    for (let i = 0; i < segCount; i++) {
      const u = (i + 0.5) / segCount;
      const bx = lerp(-8.8, 8.8, u);
      const catenarySag = -Math.sin(u * Math.PI) * 0.48;
      const by = lerp(0.0, 1.2, u) + catenarySag;
      const seg = instantiateSkyPart(`blackIronChainBridgeSeg_${i}`, bx, by, 0, chainBridgeSegTpl, ctx.mats);
      ctx.layers.dockingWindBridgeLayer.add(seg);
      ctx.rig.swayingChains.push({ pivot: seg, baseY: by, phase: i * 0.55 });
    }

    // Upper tension anchor chain Overhead
    const overheadChainTpl = buildCachedSkyPart('twin_citadel_overhead_chain', 0.14, { x: 12, y: 4, z: 4 }, () => {
      const vol = new MicroVoxelVolume(24, 8, 8);
      paintCapsuleVox(vol, 0, 4, 4, 23, 4, 4, 2.1, 2.1, ctx.pal.blackIron, MAT_METAL);
      return vol;
    });
    for (let i = 0; i < 6; i++) {
      const u = (i + 0.5) / 6;
      const cxPos = lerp(-10.5, 10.5, u);
      const cyPos = lerp(4.2, 5.2, u) - Math.sin(u * Math.PI) * 0.85;
      for (const sideZ of [-3.2, 3.2]) {
        const ch = instantiateSkyPart(`overheadIronChain_${i}_${sideZ}`, cxPos, cyPos, sideZ, overheadChainTpl, ctx.mats);
        ctx.layers.dockingWindBridgeLayer.add(ch);
      }
    }

    ctx.rig.walkableSurfaces.push({
      kind: 'box',
      minX: -10.0,
      maxX: 10.0,
      minZ: -1.8,
      maxZ: 1.8,
      yAtX: (lx) => {
        const u = clamp((lx + 9.4) / 18.8, 0, 1);
        return lerp(0.0, 1.2, u) - Math.sin(u * Math.PI) * 0.45;
      },
    });
  }
}

/**
 * 5) `CrystalMonolithSanctuaryIsle` (32m levitating arcane giant crystal obelisk sanctuary)
 */
export class CrystalMonolithSanctuaryIsle extends SkyIslandArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'crystal_monolith_sanctuary_isle',
      nameZh: '悬浮奥术巨晶方尖碑圣所岛',
      nameEn: 'Arcane Crystal Monolith Sanctuary Isle',
      spanMeters: 32.4,
      deckRadiusMeters: 15.6,
      rootDepthMeters: 7.6,
      clearArenaDiameterMeters: 19.0,
      bossScaleClass: 'large',
      paletteId: 'gothic_obsidian_cathedral',
      ...config,
    });
  }

  buildCoreMonumentLayer(ctx) {
    const monolithTpl = buildCachedSkyPart('arcane_giant_crystal_monolith', 0.14, { x: 14, y: 12, z: 14 }, () => {
      const vol = new MicroVoxelVolume(28, 76, 28);
      paintCapsuleVox(vol, 14, 4, 14, 14, 68, 14, 2.2, 5.2, ctx.pal.crystalDeep, MAT_MATTE);
      paintCapsuleVox(vol, 14, 12, 14, 14, 73, 14, 4.6, 0.9, ctx.pal.crystalGlow, MAT_EMISSIVE);
      paintCapsuleVox(vol, 14, 24, 14, 14, 66, 14, 2.4, 0.7, ctx.pal.crystalCore, MAT_EMISSIVE);
      vol.box(8, 32, 8, 20, 34, 20, ctx.pal.redCopperBright, MAT_METAL);
      vol.box(9, 48, 9, 19, 50, 19, ctx.pal.antiqueBrass, MAT_METAL);
      return vol;
    });

    const pylonTpl = buildCachedSkyPart('arcane_tether_jade_pylon', 0.12, { x: 8, y: 0, z: 8 }, () => {
      const vol = new MicroVoxelVolume(16, 44, 16);
      vol.box(2, 0, 2, 13, 4, 13, ctx.pal.jadeShadow, MAT_MATTE);
      paintCapsuleVox(vol, 8, 4, 8, 10, 38, 8, 3.2, 1.5, ctx.pal.jadeBright, MAT_MATTE);
      vol.box(6, 20, 6, 11, 21, 10, ctx.pal.redCopperBright, MAT_METAL);
      paintCapsuleVox(vol, 10, 37, 8, 11, 42, 8, 1.8, 0.7, ctx.pal.crystalCore, MAT_EMISSIVE);
      return vol;
    });

    const monolith = instantiateSkyPart('levitatingCrystalMonolith', 0, 2.4, -3.5, monolithTpl, ctx.mats);
    ctx.layers.coreMonumentLayer.add(monolith);
    ctx.rig.levitatingMonoliths.push({ pivot: monolith, baseY: 2.4, phase: 0.3 });

    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const pr = 11.2;
      const pylon = instantiateSkyPart(
        `arcaneTetherPylon_${i}`,
        Math.cos(ang) * pr,
        0,
        Math.sin(ang) * pr - 1.2,
        pylonTpl,
        ctx.mats
      );
      pylon.rotation.y = -ang + Math.PI;
      ctx.layers.coreMonumentLayer.add(pylon);
    }

    this._attachStandardChestAndPlume(ctx, 0, 0, 2.2);
  }
}

/**
 * 6) `AncientWorldTreeCanopyIsle` (38m gnarled root & cloud-canopy world-tree temple isle)
 */
export class AncientWorldTreeCanopyIsle extends SkyIslandArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'ancient_world_tree_canopy_isle',
      nameZh: '盘根错节云端世界树冠神殿岛',
      nameEn: 'Ancient World-Tree Cloud Canopy Temple Isle',
      spanMeters: 38.4,
      deckRadiusMeters: 18.4,
      rootDepthMeters: 9.2,
      clearArenaDiameterMeters: 22.0,
      bossScaleClass: 'large',
      paletteId: 'emerald_world_canopy',
      ...config,
    });
  }

  buildCoreMonumentLayer(ctx) {
    const worldTreeTpl = buildCachedSkyPart('ancient_world_tree_shrine', 0.22, { x: 36, y: 0, z: 36 }, () => {
      const vol = new MicroVoxelVolume(72, 68, 72);
      const barkFn = (x, y, z) => pickDither(x, y, z, 0x3e2723, 0x4e342e, 0x5d4037);
      const leafFn = (x, y, z) => pickDither(x, y, z, 0x2d5a3c, 0x3f6e4e, 0x9e7b3e);

      // Massive gnarled buttress roots gripping the white-jade shrine dais
      for (let r = 0; r < 6; r++) {
        const ang = (r / 6) * Math.PI * 2;
        paintCapsuleVox(
          vol,
          36 + Math.cos(ang) * 18,
          0,
          36 + Math.sin(ang) * 18,
          36 + Math.cos(ang) * 5,
          16,
          36 + Math.sin(ang) * 5,
          3.4,
          4.2,
          barkFn,
          MAT_MATTE
        );
      }
      // Hollow sacred trunk sanctuary & ascending boughs
      paintCapsuleVox(vol, 36, 4, 36, 36, 42, 36, 7.6, 5.4, barkFn, MAT_MATTE);
      vol.box(33, 1, 36, 39, 11, 45, 0); // arched shrine doorway
      vol.box(34, 2, 34, 38, 6, 38, ctx.pal.crystalGlow, MAT_EMISSIVE);

      // 5 Spreading Cloud-Canopy Bough Crowns + Hanging Dew Lanterns
      const crowns = [
        { x: 36, y: 55, z: 36, r0: 19, r1: 15 },
        { x: 19, y: 46, z: 26, r0: 13, r1: 10 },
        { x: 53, y: 47, z: 26, r0: 13, r1: 10 },
        { x: 21, y: 45, z: 48, r0: 12, r1: 9 },
        { x: 51, y: 46, z: 48, r0: 12, r1: 9 },
      ];
      for (const c of crowns) {
        paintCapsuleVox(vol, 36, 36, 36, c.x, c.y - 3, c.z, 3.6, 2.2, barkFn, MAT_MATTE);
        paintCapsuleVox(vol, c.x - 3, c.y, c.z, c.x + 3, c.y, c.z, c.r0 * 0.62, c.r1 * 0.62, leafFn, MAT_MATTE);
        paintCapsuleVox(vol, c.x, c.y - 7, c.z, c.x, c.y - 11, c.z, 0.9, 1.4, ctx.pal.crystalCore, MAT_EMISSIVE);
      }
      return vol;
    });

    const tree = instantiateSkyPart('ancientWorldTreeSanctuary', 0, 0, -5.8, worldTreeTpl, ctx.mats);
    ctx.layers.coreMonumentLayer.add(tree);
    this._attachStandardChestAndPlume(ctx, 0, 0, 3.6);
  }
}

/**
 * 7) `DwarvenAetherSkyDockIsle` (40m dwarven red-copper airship mooring jetty & windmill anchorage)
 */
export class DwarvenAetherSkyDockIsle extends SkyIslandArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'dwarven_aether_sky_dock_isle',
      nameZh: '矮人赤铜飞艇停泊栈桥与风车锚地岛',
      nameEn: 'Dwarven Red-Copper Aether Sky-Dock & Windmill Isle',
      spanMeters: 40.6,
      deckRadiusMeters: 14.8,
      rootDepthMeters: 8.4,
      clearArenaDiameterMeters: 20.0,
      bossScaleClass: 'large',
      paletteId: 'dwarven_red_copper_forge',
      ...config,
    });
  }

  buildCoreMonumentLayer(ctx) {
    const craneTowerTpl = buildCachedSkyPart('dwarven_red_copper_dock_tower', 0.15, { x: 18, y: 0, z: 18 }, () => {
      const vol = new MicroVoxelVolume(36, 48, 36);
      vol.box(6, 0, 6, 29, 26, 29, ctx.pal.jadeShadow, MAT_MATTE);
      vol.box(5, 12, 5, 30, 14, 30, ctx.pal.redCopperBright, MAT_METAL);
      vol.box(5, 25, 5, 30, 27, 30, ctx.pal.redCopperBright, MAT_METAL);
      // Stepped patinated verdigris copper beacon dome & stepped iron crane jib boom
      for (let dy = 0; dy <= 11; dy++) {
        const r = Math.max(2, Math.round(9.5 * Math.sqrt(Math.max(0.06, 1 - (dy / 11) * (dy / 11) * 0.9))));
        const y = 27 + dy;
        for (let z = 6; z <= 29; z++) {
          for (let x = 6; x <= 29; x++) {
            const d = Math.hypot(x - 17.5, z - 17.5);
            if (d <= r) {
              const isRib = Math.abs(x - 17.5) <= 1 || Math.abs(z - 17.5) <= 1;
              vol.set(x, y, z, isRib ? ctx.pal.antiqueBrass : (ctx.pal.verdigrisMid || 0x48665a), MAT_METAL);
            }
          }
        }
      }
      vol.box(15, 38, 15, 20, 42, 20, ctx.pal.crystalGlow, MAT_EMISSIVE);
      for (let s = 0; s <= 16; s++) {
        const jx = 18 + s;
        const jy = 34 + Math.round(s * 0.6);
        vol.box(jx, jy, 16, Math.min(35, jx + 1), jy + 1, 19, ctx.pal.blackIron, MAT_METAL);
      }
      return vol;
    });

    const rotorTpl = buildCachedSkyPart('dwarven_aether_windmill_rotor', 0.12, { x: 22, y: 22, z: 4 }, () => {
      const vol = new MicroVoxelVolume(44, 44, 8);
      paintCapsuleVox(vol, 22, 22, 1, 22, 22, 7, 3.2, 3.2, ctx.pal.redCopperBright, MAT_METAL);
      for (let b = 0; b < 4; b++) {
        const ang = (b / 4) * Math.PI * 2;
        const tipX = 22 + Math.cos(ang) * 19;
        const tipY = 22 + Math.sin(ang) * 19;
        paintCapsuleVox(vol, 22, 22, 4, tipX, tipY, 4, 1.3, 1.0, ctx.pal.blackIron, MAT_METAL);
        const perpX = -Math.sin(ang) * 3.8;
        const perpY = Math.cos(ang) * 3.8;
        paintCapsuleVox(vol, 22 + Math.cos(ang) * 7, 22 + Math.sin(ang) * 7, 4, tipX + perpX, tipY + perpY, 4, 1.5, 1.1, ctx.pal.jadeBright, MAT_MATTE);
      }
      return vol;
    });

    const tower = instantiateSkyPart('dwarvenAetherBeaconCrane', 0, 0, -5.2, craneTowerTpl, ctx.mats);
    const rotorW = instantiateSkyPart('aetherWindmillRotorW', -3.4, 3.6, -5.2, rotorTpl, ctx.mats);
    rotorW.rotation.y = -Math.PI * 0.5;
    const rotorE = instantiateSkyPart('aetherWindmillRotorE', 3.4, 3.6, -5.2, rotorTpl, ctx.mats);
    rotorE.rotation.y = Math.PI * 0.5;
    ctx.layers.coreMonumentLayer.add(tower, rotorW, rotorE);
    ctx.rig.windmillRotors.push(rotorW, rotorE);

    this._attachStandardChestAndPlume(ctx, 0, 0, 1.5);
  }

  buildDockingAndWindBridgeLayer(ctx) {
    // Twin projecting Red-Copper Airship Mooring Jetties extending to +-20.3m (total span = 40.6m!)
    const jettyTpl = buildCachedSkyPart('dwarven_red_copper_airship_jetty', 0.16, { x: 0, y: 8, z: 14 }, () => {
      const vol = new MicroVoxelVolume(44, 14, 28); // 7.04m projecting jetty
      // Trussed black-iron & red-copper under-girders
      paintCapsuleVox(vol, 0, 2, 6, 41, 7, 6, 1.8, 1.2, ctx.pal.blackIron, MAT_METAL);
      paintCapsuleVox(vol, 0, 2, 21, 41, 7, 21, 1.8, 1.2, ctx.pal.blackIron, MAT_METAL);
      // Planked jetty deck & red-copper mooring bollards
      vol.box(0, 7, 5, 42, 8, 22, ctx.pal.jadeWarm, MAT_MATTE);
      vol.box(0, 8, 4, 42, 9, 5, ctx.pal.redCopperBright, MAT_METAL);
      vol.box(0, 8, 22, 42, 9, 23, ctx.pal.redCopperBright, MAT_METAL);
      vol.box(39, 9, 4, 42, 13, 7, ctx.pal.antiqueBrass, MAT_METAL);
      vol.box(39, 9, 20, 42, 13, 23, ctx.pal.antiqueBrass, MAT_METAL);
      vol.box(41, 12, 12, 43, 13, 15, ctx.pal.crystalGlow, MAT_EMISSIVE);
      return vol;
    });

    const jettyE = instantiateSkyPart('airshipMooringJettyEast', 13.4, 0, 0, jettyTpl, ctx.mats);
    const jettyW = instantiateSkyPart('airshipMooringJettyWest', -13.4, 0, 0, jettyTpl, ctx.mats);
    jettyW.rotation.y = Math.PI;
    const bollardE1 = instantiateSkyPart('airshipJettyBollardE1', 19.2, 0.1, -1.35, ctx.parts.airshipMooringBollardTpl, ctx.mats);
    const bollardE2 = instantiateSkyPart('airshipJettyBollardE2', 19.2, 0.1, 1.35, ctx.parts.airshipMooringBollardTpl, ctx.mats);
    const bollardW1 = instantiateSkyPart('airshipJettyBollardW1', -19.2, 0.1, -1.35, ctx.parts.airshipMooringBollardTpl, ctx.mats);
    const bollardW2 = instantiateSkyPart('airshipJettyBollardW2', -19.2, 0.1, 1.35, ctx.parts.airshipMooringBollardTpl, ctx.mats);
    ctx.layers.dockingWindBridgeLayer.add(jettyE, jettyW, bollardE1, bollardE2, bollardW1, bollardW2);

    ctx.rig.walkableSurfaces.push(
      { kind: 'box', minX: 13.0, maxX: 20.3, minZ: -1.5, maxZ: 1.5, localY: 0.0 },
      { kind: 'box', minX: -20.3, maxX: -13.0, minZ: -1.5, maxZ: 1.5, localY: 0.0 }
    );
  }
}

/**
 * 8) `RuinedGothicSkyCathedralIsle` (44m ruined Gothic flying-buttress cloud cathedral)
 */
export class RuinedGothicSkyCathedralIsle extends SkyIslandArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'ruined_gothic_sky_cathedral_isle',
      nameZh: '残破哥特飞扶壁云中圣堂岛',
      nameEn: 'Ruined Gothic Flying-Buttress Sky Cathedral Isle',
      spanMeters: 44.6,
      deckRadiusMeters: 17.2,
      rootDepthMeters: 9.4,
      clearArenaDiameterMeters: 23.0,
      bossScaleClass: 'large',
      paletteId: 'gothic_obsidian_cathedral',
      ...config,
    });
  }

  buildSurfacePavingLayer(ctx) {
    // Elongated axial cathedral crag island (35m wide x 44.6m long!)
    const slabTpl = buildSculptedCragAndAshlarDeckPart(`gothic_cathedral_crag_${ctx.paletteId}`, {
      voxelSize: 0.28,
      radiusXM: 16.8,
      radiusZM: 22.2,
      rootDepthM: 9.4,
      paletteId: ctx.paletteId,
      inlayRingAM: 7.5,
      inlayRingBM: 13.8,
      hasAstralCompass: true,
    });
    const slab = instantiateSkyPart('gothicCathedralNaveDeck', 0, 0, 0, slabTpl, ctx.mats);
    ctx.layers.surfacePavingLayer.add(slab);
    ctx.rig.walkableSurfaces.push({ kind: 'box', minX: -15.5, maxX: 15.5, minZ: -20.5, maxZ: 20.5, localY: 0.0 });
  }

  buildPerimeterColonnadeLayer(ctx) {
    // 8 Soaring Gothic Ribbed Piers with Tiered Flying Buttresses flanking the open sky nave
    const buttressBayTpl = buildCachedSkyPart(`gothic_flying_buttress_bay_${ctx.paletteId}`, 0.15, { x: 0, y: 0, z: 8 }, () => {
      const vol = new MicroVoxelVolume(42, 68, 16);
      // Inner nave clustered pier (x = 3..8) + outer pinnacle buttress pier (x = 30..37)
      vol.box(2, 0, 4, 9, 54, 11, ctx.pal.jadeBright, MAT_MATTE);
      vol.box(30, 0, 3, 38, 38, 12, ctx.pal.jadeShadow, MAT_MATTE);
      // Stepped Gothic pinnacle spire & patinated verdigris finial on outer buttress
      for (let py = 0; py < 14; py++) {
        const hw = Math.max(1, 3 - Math.floor(py / 4));
        vol.box(34 - hw, 38 + py, 8 - hw, 34 + hw, 38 + py, 8 + hw, py >= 11 ? (ctx.pal.verdigrisMid || 0x47665d) : ctx.pal.jadeBright, py >= 11 ? MAT_METAL : MAT_MATTE);
      }
      vol.box(33, 52, 7, 35, 55, 9, ctx.pal.antiqueBrass, MAT_METAL);
      // Double-tier stepped arched Gothic flying buttress masonry flyers spanning outer pier -> inner nave pier
      for (let ix = 9; ix <= 30; ix++) {
        const u = (30 - ix) / 21;
        const archLift = Math.round(Math.sin(u * Math.PI) * 2.8);
        const yLow = Math.round(20 + u * 14) + archLift;
        const yHigh = Math.round(32 + u * 16) + archLift;
        vol.box(ix, yLow, 6, ix, yLow + 2, 9, ctx.pal.jadeWarm, MAT_MATTE);
        vol.box(ix, yHigh, 6, ix, yHigh + 2, 9, ctx.pal.jadeBright, MAT_MATTE);
        if ((ix % 4) === 0) {
          vol.box(ix, yLow + 3, 7, ix, yHigh - 1, 8, ctx.pal.jadeShadow, MAT_MATTE);
        }
      }
      vol.box(2, 35, 3, 9, 36, 12, ctx.pal.redCopperBright, MAT_METAL);
      return vol;
    });

    for (const zBay of [-13.5, -4.5, 4.5, 13.5]) {
      const bayE = instantiateSkyPart(`gothicButtressEast_${zBay}`, 8.6, 0, zBay, buttressBayTpl, ctx.mats);
      const bayW = instantiateSkyPart(`gothicButtressWest_${zBay}`, -8.6, 0, zBay, buttressBayTpl, ctx.mats);
      bayW.rotation.y = Math.PI;
      ctx.layers.perimeterColonnadeLayer.add(bayE, bayW);
    }
  }

  buildCoreMonumentLayer(ctx) {
    const roseApseTpl = buildCachedSkyPart(`gothic_shattered_rose_apse_${ctx.paletteId}`, 0.16, { x: 26, y: 0, z: 6 }, () => {
      const vol = new MicroVoxelVolume(52, 64, 12);
      vol.box(4, 0, 3, 47, 46, 8, ctx.pal.jadeWarm, MAT_MATTE);
      // Fracture upper-right gable
      for (let y = 32; y < 64; y++) {
        for (let x = 28; x < 52; x++) {
          if (x + y > 74) vol.box(x, y, 0, x, y, 11, 0);
        }
      }
      // Carve and inlay shattered stained-crystal Rose Window
      for (let y = 16; y <= 40; y++) {
        for (let x = 14; x <= 38; x++) {
          const d = Math.hypot(x - 26, y - 28);
          if (d <= 10.5) vol.box(x, y, 2, x, y, 9, 0);
        }
      }
      paintTorusXYVox(vol, 26, 28, 5, 10.2, 1.5, ctx.pal.redCopperBright, MAT_METAL, ctx.pal.crystalGlow);
      paintTorusXYVox(vol, 26, 28, 5, 5.2, 1.1, ctx.pal.antiqueBrass, MAT_METAL, ctx.pal.crystalCore);
      return vol;
    });

    const apse = instantiateSkyPart('gothicShatteredRoseWindowWall', 0, 0, -17.6, roseApseTpl, ctx.mats);
    ctx.layers.coreMonumentLayer.add(apse);
    this._attachStandardChestAndPlume(ctx, 0, 0, -11.5);
  }
}

/**
 * 9) `TieredLotusCloudPagodaIsle` (36m three-tiered white-jade lotus terrace & cloud pavilion courtyard)
 */
export class TieredLotusCloudPagodaIsle extends SkyIslandArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'tiered_lotus_cloud_pagoda_isle',
      nameZh: '三层阶梯莲台云顶庭院岛',
      nameEn: 'Three-Tiered White-Jade Lotus Cloud Pagoda Isle',
      spanMeters: 36.4,
      deckRadiusMeters: 17.8,
      rootDepthMeters: 8.2,
      clearArenaDiameterMeters: 20.0,
      bossScaleClass: 'large',
      paletteId: 'white_jade_pantheon',
      ...config,
    });
  }

  buildSurfacePavingLayer(ctx) {
    super.buildSurfacePavingLayer(ctx);

    // Tier 2 (+1.4m, r = 11.2m) & Tier 3 (+2.8m, r = 6.2m) Concentric White-Jade Lotus Terraces + 4 Cardinal Stairs
    const lotusTiersTpl = buildCachedSkyPart(`tiered_lotus_platforms_${ctx.paletteId}`, 0.22, { x: 54, y: 0, z: 54 }, () => {
      const vol = new MicroVoxelVolume(108, 16, 108);
      for (let z = 1; z < 107; z++) {
        const mz = (z - 54) * 0.22;
        for (let x = 1; x < 107; x++) {
          const mx = (x - 54) * 0.22;
          const d = Math.hypot(mx, mz);
          const ang = Math.atan2(mz, mx);
          const petal = 0.65 * Math.abs(Math.cos(ang * 4.0));

          if (d <= 11.0 + petal) {
            for (let y = 0; y <= 6; y++) {
              const isRim = d >= 10.3 + petal;
              const col = isRim && y === 6 ? ctx.pal.redCopperBright : (y === 6 ? ctx.pal.jadeBright : ctx.pal.jadeShadow);
              vol.set(x, y, z, col, isRim && y === 6 ? MAT_METAL : MAT_MATTE);
            }
          }
          if (d <= 6.2 + petal * 0.5) {
            for (let y = 7; y <= 12; y++) {
              const isRim = d >= 5.6 + petal * 0.5;
              const col = isRim && y === 12 ? ctx.pal.antiqueBrass : (y === 12 ? ctx.pal.jadeBright : ctx.pal.jadeWarm);
              vol.set(x, y, z, col, isRim && y === 12 ? MAT_METAL : MAT_MATTE);
            }
          }

          // 4 Cardinal Carved White-Jade Staircases bridging Tier 1 -> Tier 2 -> Tier 3
          const inStairNS = Math.abs(mx) <= 1.8 && Math.abs(mz) >= 5.8 && Math.abs(mz) <= 13.0;
          const inStairEW = Math.abs(mz) <= 1.8 && Math.abs(mx) >= 5.8 && Math.abs(mx) <= 13.0;
          if (inStairNS || inStairEW) {
            const rCoord = Math.max(Math.abs(mx), Math.abs(mz));
            const stepY = Math.round(clamp((13.0 - rCoord) / 7.2, 0, 1) * 12);
            for (let y = 0; y <= stepY; y++) {
              vol.set(x, y, z, ctx.pal.jadeBright, MAT_MATTE);
            }
          }
        }
      }
      return vol;
    });

    const tiers = instantiateSkyPart('threeTieredLotusTerraces', 0, 0, 0, lotusTiersTpl, ctx.mats);
    ctx.layers.surfacePavingLayer.add(tiers);

    ctx.rig.walkableSurfaces.push(
      { kind: 'disc', localX: 0, localZ: 0, localY: 6 * 0.22, radius: 11.0 },
      { kind: 'disc', localX: 0, localZ: 0, localY: 12 * 0.22, radius: 6.2 }
    );
  }

  buildCoreMonumentLayer(ctx) {
    const pagodaTpl = buildCachedSkyPart(`cloud_lotus_pagoda_pavilion_${ctx.paletteId}`, 0.14, { x: 24, y: 0, z: 24 }, () => {
      const vol = new MicroVoxelVolume(48, 54, 48);
      // 8 Red-copper & jade pavilion columns around open sanctuary floor
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const px = 24 + Math.cos(ang) * 14;
        const pz = 24 + Math.sin(ang) * 14;
        paintCapsuleVox(vol, px, 0, pz, px, 24, pz, 1.5, 1.3, ctx.pal.redCopperMid, MAT_METAL);
      }
      // Double upturned-eave pagoda roofs
      for (const [ry, rad] of [[25, 20], [38, 14]]) {
        for (let z = 2; z < 46; z++) {
          for (let x = 2; x < 46; x++) {
            const d = Math.max(Math.abs(x - 24), Math.abs(z - 24));
            if (d <= rad) {
              const eaveLift = d > rad - 4 ? Math.round((d - (rad - 4)) * 0.7) : 0;
              const roofH = Math.round((1.0 - d / rad) * 6) + eaveLift;
              vol.set(x, ry + roofH, z, d >= rad - 1 ? ctx.pal.antiqueBrass : (ctx.pal.verdigrisMid || 0x4e7064), MAT_METAL);
            }
          }
        }
      }
      paintCapsuleVox(vol, 24, 43, 24, 24, 52, 24, 2.2, 0.6, ctx.pal.crystalCore, MAT_EMISSIVE);
      return vol;
    });

    const topTierY = 12 * 0.22;
    const pagoda = instantiateSkyPart('cloudSummitPagodaPavilion', 0, topTierY, 0, pagodaTpl, ctx.mats);
    ctx.layers.coreMonumentLayer.add(pagoda);
    this._attachStandardChestAndPlume(ctx, 0, topTierY, 0);
  }
}

/**
 * 10) `ColossalSkyDragonPantheonArenaIsle`
 * Monumental 62m x 62m (>= 62.8m x 62.8m) Epic Cloud Pantheon Grand Boss Arena Isle tailored for
 * Colossal Sky-Dragons & Astral Old Gods:
 *   - 62.8m x 62.8m double-layer staggered ashlar stone colosseum deck + 4 cardinal dragon-prow landing bastions
 *   - Unobstructed 48.0m central clear combat diameter (radius 24.0m completely free of any 3D obstacles!)
 *   - Surrounded on the outer raised battle gallery (r = 27.2m) by 12 fractured White-Jade Colossus Pillars,
 *     broken white-jade architrave lintels, curved jade-and-red-copper balustrades, and 12 sacred copper braziers
 *   - Deep 12.6m multi-buttressed inverted mountain-root crag cone with dark chiaroscuro underside Vertex AO.
 */
export class ColossalSkyDragonPantheonArenaIsle extends SkyIslandArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'colossal_sky_dragon_pantheon_arena_isle',
      nameZh: '云端万神殿巨龙古神决战主岛',
      nameEn: 'Colossal Sky-Dragon Pantheon Grand Arena Isle',
      spanMeters: 62.8,
      deckRadiusMeters: 30.2,
      rootDepthMeters: 12.6,
      clearArenaDiameterMeters: 48.0,
      bossScaleClass: 'colossal_dragon_god',
      paletteId: 'white_jade_pantheon',
      ...config,
    });
  }

  buildRockRootConeLayer(ctx) {
    // 12 Deep perimeter tectonic crag crystal buttress spurs + colossal nadir mountain-heart crystal
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 + 0.26;
      const dist = 19.8 - (i % 2) * 3.4;
      const depthY = -5.6 - (i % 3) * 1.65;
      const spur = instantiateSkyPart(
        `pantheonCragCrystalSpur_${i}`,
        Math.cos(ang) * dist,
        depthY,
        Math.sin(ang) * dist,
        ctx.parts.undersideCrystalTpl,
        ctx.mats
      );
      spur.rotation.set(0.38 * Math.sin(ang), -ang, 0.38 * Math.cos(ang));
      spur.scale.setScalar(1.85);
      ctx.layers.rockRootLayer.add(spur);
    }

    const nadirApex = instantiateSkyPart(
      'pantheonColossalNadirHeartCrystal',
      0,
      -10.8,
      0,
      ctx.parts.undersideCrystalTpl,
      ctx.mats
    );
    nadirApex.scale.setScalar(2.45);
    ctx.layers.rockRootLayer.add(nadirApex);
  }

  buildSurfacePavingLayer(ctx) {
    // 62.8m x 62.8m total footprint: 30.2m main colosseum radius + 4 cardinal dragon-prow landing bastions to +-31.4m!
    // Inner radius 0..24.4m (48.8m clear diameter) is flush flat at Y = 0.0m; outer peristyle gallery (24.8..30.2m) rises +0.40m.
    const arenaSlabTpl = buildSculptedCragAndAshlarDeckPart(`colossal_pantheon_arena_deck_${ctx.paletteId}`, {
      voxelSize: 0.40,
      radiusXM: 30.2,
      radiusZM: 30.2,
      prowReachM: 31.4,
      prowHalfWidthM: 4.8,
      rootDepthM: this.rootDepthMeters,
      paletteId: ctx.paletteId,
      inlayRingAM: 12.0,
      inlayRingBM: 23.6,
      outerGalleryInnerM: 24.8,
      outerGalleryRiseM: 0.40,
      hasAstralCompass: true,
      turfRimRatio: 0.96,
    });

    const arenaSlab = instantiateSkyPart('colossalPantheonDoubleAshlarDeck', 0, 0, 0, arenaSlabTpl, ctx.mats);
    ctx.layers.surfacePavingLayer.add(arenaSlab);

    ctx.rig.walkableSurfaces.push(
      { kind: 'disc', localX: 0, localZ: 0, localY: 0.0, radius: 24.8 },
      { kind: 'ring', localX: 0, localZ: 0, localY: 0.40, innerRadius: 24.8, radius: 30.4 },
      { kind: 'box', minX: -31.4, maxX: 31.4, minZ: -4.8, maxZ: 4.8, localY: 0.40 },
      { kind: 'box', minX: -4.8, maxX: 4.8, minZ: -31.4, maxZ: 31.4, localY: 0.40 }
    );
  }

  buildPerimeterColonnadeLayer(ctx) {
    const galleryY = 0.40;
    const pillarRingR = 27.2; // Strictly outside the 24.0m (48m diameter) clear central Boss combat arena!

    // 1. 12 Monumental Fractured White-Jade Colossus Pillars around the 54.4m outer peristyle circle
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 + Math.PI / 12; // offset from cardinal prows so all 4 prows stay wide open
      const px = Math.cos(ang) * pillarRingR;
      const pz = Math.sin(ang) * pillarRingR;
      const variantTpl = ctx.parts.colossusPillars[i % 3];
      const pillar = instantiateSkyPart(`pantheonFracturedWhiteJadeColossusPillar_${i}`, px, galleryY, pz, variantTpl, ctx.mats);
      pillar.rotation.y = -ang + (i & 1 ? 0.35 : -0.25);
      pillar.scale.set(1.12, 1.0 + (i % 4) * 0.08, 1.12);
      ctx.layers.perimeterColonnadeLayer.add(pillar);

      // Pair each colossus pillar with an outer-rim Red-Copper Dragon Brazier
      const bx = Math.cos(ang) * 29.1;
      const bz = Math.sin(ang) * 29.1;
      const brazier = instantiateSkyPart(`pantheonPerimeterCopperBrazier_${i}`, bx, galleryY, bz, ctx.parts.copperBrazierTpl, ctx.mats);
      brazier.scale.setScalar(1.25);
      ctx.layers.perimeterColonnadeLayer.add(brazier);
    }

    // 2. Surviving Broken White-Jade Architrave Lintels spanning tall adjacent colossus pillars
    for (const pairIdx of [0, 3, 6, 9]) {
      const a0 = (pairIdx / 12) * Math.PI * 2 + Math.PI / 12;
      const a1 = ((pairIdx + 1) / 12) * Math.PI * 2 + Math.PI / 12;
      // Only bridge where neither midpoint blocks a cardinal landing prow; pairs (0,1), (3,4), (6,7), (9,10) flank diagonals!
      const mx = (Math.cos(a0) + Math.cos(a1)) * 0.5 * pillarRingR;
      const mz = (Math.sin(a0) + Math.sin(a1)) * 0.5 * pillarRingR;
      const dx = Math.cos(a1) - Math.cos(a0);
      const dz = Math.sin(a1) - Math.sin(a0);
      const lintel = instantiateSkyPart(
        `pantheonBrokenArchitraveLintel_${pairIdx}`,
        mx,
        galleryY + 8.6,
        mz,
        ctx.parts.colossusLintelTpl,
        ctx.mats
      );
      lintel.rotation.y = Math.atan2(dx, dz) + Math.PI * 0.5;
      lintel.scale.set(1.82, 1.15, 1.15);
      ctx.layers.perimeterColonnadeLayer.add(lintel);
    }

    // 3. Curved White-Jade & Red-Copper Balustrades along outer rim segments (skipping 4 cardinal prows)
    for (let b = 0; b < 16; b++) {
      if (b % 4 === 0) continue; // keep N, E, S, W cardinal landing bastions completely open
      const ang = (b / 16) * Math.PI * 2;
      const br = 29.5;
      const bal = instantiateSkyPart(
        `pantheonOuterBalustrade_${b}`,
        Math.cos(ang) * br,
        galleryY,
        Math.sin(ang) * br,
        ctx.parts.jadeBalustradeTpl,
        ctx.mats
      );
      bal.rotation.y = -ang + Math.PI * 0.5;
      bal.scale.setScalar(1.35);
      ctx.layers.perimeterColonnadeLayer.add(bal);
    }

    // 3B. 4 Outer-Gallery Ancient Verdigris Temple Tholos Shrines & Astral Ring Pillars (at r = 28.2m, strictly outside r = 24.0m Boss Arena!)
    for (const diagAng of [Math.PI * 0.25, Math.PI * 0.75, -Math.PI * 0.75, -Math.PI * 0.25]) {
      const tholos = instantiateSkyPart(
        'pantheonOuterVerdigrisTholos_' + diagAng.toFixed(2),
        Math.cos(diagAng) * 28.4,
        galleryY,
        Math.sin(diagAng) * 28.4,
        ctx.parts.verdigrisTempleDomeTpl,
        ctx.mats
      );
      tholos.scale.setScalar(0.58);
      const astralPillar = instantiateSkyPart(
        'pantheonOuterAstralRingPillar_' + diagAng.toFixed(2),
        Math.cos(diagAng + 0.16) * 28.6,
        galleryY,
        Math.sin(diagAng + 0.16) * 28.6,
        ctx.parts.astralRingPillarTpl,
        ctx.mats
      );
      ctx.layers.perimeterColonnadeLayer.add(tholos, astralPillar);
    }
    for (const [bx, bz] of [[0, 30.8], [0, -30.8], [30.8, 0], [-30.8, 0]]) {
      const prowBerth = instantiateSkyPart(
        'pantheonProwMooringBerth_' + bx + '_' + bz,
        bx,
        galleryY,
        bz,
        ctx.parts.airshipMooringBollardTpl,
        ctx.mats
      );
      ctx.layers.dockingWindBridgeLayer.add(prowBerth);
    }

    // 4. 20 Swaying Cliff-Rim Emerald & Cloud Aerial-Root Vine Drapes
    for (let v = 0; v < 20; v++) {
      const ang = (v / 20) * Math.PI * 2 + 0.14;
      const vr = 29.8;
      const vine = instantiateSkyPart(
        `pantheonRimVine_${v}`,
        Math.cos(ang) * vr,
        -0.12,
        Math.sin(ang) * vr,
        ctx.parts.hangingVineTpl,
        ctx.mats
      );
      vine.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      vine.scale.setScalar(1.35);
      ctx.layers.perimeterColonnadeLayer.add(vine);
      ctx.rig.hangingVines.push({ pivot: vine, baseYaw: vine.rotation.y, phase: v * 0.65 });
    }
  }

  buildCoreMonumentLayer(ctx) {
    // Central r < 24.0m (48.0m diameter!) is STRICTLY KEPT 100% CLEAR for Colossal Sky-Dragon / Astral Old-God combat!
    // Victory Pantheon Vault Chest & Celestial Star-Plume sit on the North Cardinal Sanctuary Prow at z = -26.2m (r = 26.2m > 24.0m).
    this._attachStandardChestAndPlume(ctx, 0, 0.40, -26.2);
  }

  buildDockingAndWindBridgeLayer(ctx) {
    // 4 Cardinal Ascending Rune Stepping-Stone Sky Approaches + 6 Outer Orbiting Astral Obelisk Satellites
    for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      for (let s = 0; s < 2; s++) {
        const dist = 32.6 + s * 1.8;
        const sx = dx * dist;
        const sz = dz * dist;
        const sy = -0.15 - s * 0.25;
        const step = instantiateSkyPart(`pantheonCardinalRuneStep_${dx}_${dz}_${s}`, sx, sy, sz, ctx.parts.runeStepStoneTpl, ctx.mats);
        ctx.layers.dockingWindBridgeLayer.add(step);
        ctx.rig.runeSteppingStones.push({ pivot: step, baseY: sy, phase: (dx + dz + s) * 0.8 });
      }
    }

    for (let i = 0; i < 6; i++) {
      const baseAngle = (i / 6) * Math.PI * 2 + 0.3;
      const sat = instantiateSkyPart(`pantheonOrbitSatellite_${i}`, 0, -2.2, 0, ctx.parts.satelliteTpl, ctx.mats);
      sat.scale.setScalar(1.4);
      ctx.layers.dockingWindBridgeLayer.add(sat);
      ctx.rig.satellites.push({
        pivot: sat,
        baseAngle,
        orbitRadius: 34.2,
        baseY: -1.8 - (i % 3) * 0.7,
        phase: i * 1.05,
      });
    }

    ctx.rig.windRingDockAnchors.push(
      { localX: 0, localY: 3.4, localZ: 38.0, aimLocalX: 0, aimLocalY: 2.0, aimLocalZ: 0 },
      { localX: 38.0, localY: 3.4, localZ: 0, aimLocalX: 0, aimLocalY: 2.0, aimLocalZ: 0 }
    );
  }
}

/**
 * 11) `VolcanicEmberCrucibleSkyIsle` (Active Volcano High-Sky: Obsidian Star-Forging Crucible with Molten Gold Veins)
 */
export class VolcanicEmberCrucibleSkyIsle extends SkyIslandArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'volcanic_ember_crucible_sky_isle',
      nameZh: '活火山黑曜余烬锻星浮岛',
      nameEn: 'Volcanic Ember-Vein Star-Crucible Sky Isle',
      spanMeters: 42.4,
      deckRadiusMeters: 19.6,
      rootDepthMeters: 9.8,
      clearArenaDiameterMeters: 22.0,
      bossScaleClass: 'large',
      paletteId: 'volcanic_ember_crucible',
      ...config,
    });
  }

  buildCoreMonumentLayer(ctx) {
    const crucibleAltarTpl = buildCachedSkyPart(`volcanic_star_crucible_${ctx.paletteId}`, 0.12, { x: 22, y: 0, z: 22 }, () => {
      const vol = new MicroVoxelVolume(44, 42, 44);
      // Hexagonal stepped obsidian crucible pedestal with molten gold magma conduits
      for (let y = 0; y <= 7; y++) {
        const r = 19 - y * 1.1;
        for (let z = 2; z < 42; z++) {
          for (let x = 2; x < 42; x++) {
            const d = Math.hypot(x - 22, z - 22);
            if (d <= r) {
              const isGoldChannel = y === 7 && (Math.abs(x - 22) <= 1 || Math.abs(z - 22) <= 1 || Math.abs(d - 10.5) <= 0.9);
              vol.set(
                x,
                y,
                z,
                isGoldChannel ? ctx.pal.crystalGlow : (d > r - 1.3 ? ctx.pal.antiqueBrass : ctx.pal.rockDeep),
                isGoldChannel ? MAT_EMISSIVE : (d > r - 1.3 ? MAT_METAL : MAT_MATTE)
              );
            }
          }
        }
      }
      // 4 Obsidian Forging Buttress Horns framing the hovering molten star-cauldron
      for (const [hx, hz] of [[8, 22], [36, 22], [22, 8], [22, 36]]) {
        paintCapsuleVox(vol, hx, 7, hz, 22 + (hx - 22) * 0.55, 29, 22 + (hz - 22) * 0.55, 2.8, 1.1, ctx.pal.blackIron, MAT_METAL);
        paintCapsuleVox(vol, hx, 10, hz, 22 + (hx - 22) * 0.62, 24, 22 + (hz - 22) * 0.62, 1.1, 0.6, ctx.pal.crystalGlow, MAT_EMISSIVE);
      }
      // Central suspended Star-Forging Magma Cauldron Basin
      paintCapsuleVox(vol, 22, 13, 22, 22, 20, 22, 5.2, 7.2, ctx.pal.redCopperDark, MAT_METAL);
      paintCapsuleVox(vol, 22, 20, 22, 22, 22, 22, 6.2, 5.8, ctx.pal.crystalCore, MAT_EMISSIVE);
      return vol;
    });

    const ringTpl = buildCachedSkyPart(`volcanic_ember_gyro_ring_${ctx.paletteId}`, 0.11, { x: 18, y: 18, z: 4 }, () => {
      const vol = new MicroVoxelVolume(36, 36, 8);
      paintTorusXYVox(vol, 18, 18, 4, 14.5, 1.6, ctx.pal.antiqueBrass, MAT_METAL, ctx.pal.crystalGlow);
      return vol;
    });

    const crucible = instantiateSkyPart('volcanicStarCrucibleAltar', 0, 0, -5.8, crucibleAltarTpl, ctx.mats);
    const emberRing = instantiateSkyPart('volcanicEmberArmillaryRing', 0, 4.6, -5.8, ringTpl, ctx.mats);
    ctx.layers.coreMonumentLayer.add(crucible, emberRing);
    ctx.rig.armillaryOuterRing = emberRing;

    // 4 Hovering magma-veined obsidian monolith anvils around outer rim
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
      const mx = Math.cos(ang) * 14.4;
      const mz = Math.sin(ang) * 14.4;
      const mono = instantiateSkyPart(`volcanicHoverMonolith_${i}`, mx, 2.6, mz, ctx.parts.undersideCrystalTpl, ctx.mats);
      mono.rotation.x = Math.PI;
      mono.scale.setScalar(1.08);
      ctx.layers.coreMonumentLayer.add(mono);
      ctx.rig.levitatingMonoliths.push({ pivot: mono, baseY: 2.6, phase: i * 1.57 });
    }

    this._attachStandardChestAndPlume(ctx, 0, 0.85, -1.8);
  }
}

/**
 * 12) `OceanicCloudLighthouseSkyIsle` (Southern Ocean High-Sky: Cloud-Sail Ancient Astral Navigation Lighthouse)
 */
export class OceanicCloudLighthouseSkyIsle extends SkyIslandArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'oceanic_cloud_lighthouse_sky_isle',
      nameZh: '沧海云帆远古航海星塔浮岛',
      nameEn: 'Oceanic Cloud-Sail Astral Lighthouse Sky Isle',
      spanMeters: 38.8,
      deckRadiusMeters: 17.8,
      rootDepthMeters: 8.6,
      clearArenaDiameterMeters: 18.5,
      bossScaleClass: 'large',
      paletteId: 'oceanic_cloud_lighthouse',
      ...config,
    });
  }

  buildCoreMonumentLayer(ctx) {
    const lighthouseTpl = buildCachedSkyPart(`oceanic_astral_lighthouse_${ctx.paletteId}`, 0.12, { x: 18, y: 0, z: 18 }, () => {
      const vol = new MicroVoxelVolume(36, 98, 36);
      // Octagonal pearl-limestone & verdigris-bronze lighthouse tower tapering from r=11 to r=6.4
      vol.box(5, 0, 5, 30, 5, 30, ctx.pal.jadeShadow, MAT_MATTE);
      for (let y = 6; y <= 72; y++) {
        const t = (y - 6) / 66;
        const rad = 10.2 - t * 3.6;
        for (let z = 6; z <= 29; z++) {
          for (let x = 6; x <= 29; x++) {
            const d = Math.hypot(x - 17.5, z - 17.5);
            if (d <= rad) {
              const isSpiralBand = ((Math.round(Math.atan2(z - 17.5, x - 17.5) * 3.5 + y * 0.28)) & 3) === 0 && d > rad - 1.25;
              const isGalleryRing = (y === 28 || y === 52 || y === 71) && d > rad - 1.4;
              const isSlitWindow = (y % 18 >= 9 && y % 18 <= 14) && (Math.abs(x - 17.5) <= 1.0 || Math.abs(z - 17.5) <= 1.0) && d > rad - 1.6;
              const col = isSlitWindow
                ? ctx.pal.crystalCore
                : isGalleryRing
                  ? ctx.pal.antiqueBrass
                  : isSpiralBand
                    ? ctx.pal.redCopperBright
                    : pickDither(x, y, z, ctx.pal.jadeBright, ctx.pal.jadeWarm);
              vol.set(x, y, z, col, isSlitWindow ? MAT_EMISSIVE : (isGalleryRing || isSpiralBand ? MAT_METAL : MAT_MATTE));
            }
          }
        }
      }
      // Upper Brass Astrolabe Lantern Gallery & Sapphire Sea-Star Beacon Core (y = 73..96)
      paintCapsuleVox(vol, 17.5, 73, 17.5, 17.5, 76, 17.5, 8.2, 8.2, ctx.pal.redCopperMid, MAT_METAL);
      for (const [px, pz] of [[11, 11], [24, 11], [11, 24], [24, 24]]) {
        paintCapsuleVox(vol, px, 76, pz, px, 88, pz, 0.9, 0.8, ctx.pal.antiqueBrass, MAT_METAL);
      }
      paintCapsuleVox(vol, 17.5, 77, 17.5, 17.5, 87, 17.5, 4.2, 3.8, ctx.pal.crystalCore, MAT_EMISSIVE);
      for (let dy = 0; dy <= 8; dy++) {
        const dr = Math.max(1, Math.round(7.4 * Math.sqrt(Math.max(0.05, 1 - (dy / 8) * (dy / 8)))));
        for (let z = 10; z <= 25; z++) {
          for (let x = 10; x <= 25; x++) {
            if (Math.hypot(x - 17.5, z - 17.5) <= dr) {
              const isRib = Math.abs(x - 17.5) <= 0.8 || Math.abs(z - 17.5) <= 0.8;
              vol.set(x, 88 + dy, z, isRib ? ctx.pal.antiqueBrass : (ctx.pal.verdigrisMid || 0x4f7367), MAT_METAL);
            }
          }
        }
      }
      return vol;
    });

    const cloudSailRotorTpl = buildCachedSkyPart(`oceanic_cloud_sail_rotor_${ctx.paletteId}`, 0.10, { x: 24, y: 24, z: 3 }, () => {
      const vol = new MicroVoxelVolume(48, 48, 6);
      paintCapsuleVox(vol, 24, 24, 1, 24, 24, 5, 2.4, 2.4, ctx.pal.antiqueBrass, MAT_METAL);
      // 4 Nautical Cloud-Canvas & Brass Wind-Sails
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        paintCapsuleVox(vol, 24, 24, 3, 24 + dx * 21, 24 + dy * 21, 3, 0.85, 0.65, ctx.pal.redCopperDark, MAT_METAL);
        for (let step = 5; step <= 20; step++) {
          const w = Math.max(2, Math.round(6.5 * Math.sin(((step - 4) / 17) * Math.PI)));
          if (dx !== 0) {
            vol.box(24 + dx * step, 24, 3, 24 + dx * step, 24 + dx * w, 4, 0xe2dac9, MAT_MATTE);
          } else {
            vol.box(24 - dy * w, 24 + dy * step, 3, 24, 24 + dy * step, 4, 0xe2dac9, MAT_MATTE);
          }
        }
      }
      return vol;
    });

    const tower = instantiateSkyPart('oceanicAstralLighthouseTower', 0, 0, -6.2, lighthouseTpl, ctx.mats);
    const sailRotor = instantiateSkyPart('oceanicCloudSailWindRotor', 0, 6.2, -4.0, cloudSailRotorTpl, ctx.mats);
    ctx.layers.coreMonumentLayer.add(tower, sailRotor);
    ctx.rig.windmillRotors.push(sailRotor);

    // Cantilevered Sky-Ship Bowsprit Landing Pier extending South (+Z)
    const bowspritTpl = buildCachedSkyPart(`oceanic_bowsprit_pier_${ctx.paletteId}`, 0.12, { x: 14, y: 6, z: 4 }, () => {
      const vol = new MicroVoxelVolume(28, 10, 52);
      vol.box(6, 4, 0, 21, 6, 42, ctx.pal.jadeWarm, MAT_MATTE);
      vol.box(5, 6, 0, 6, 8, 40, ctx.pal.redCopperMid, MAT_METAL);
      vol.box(21, 6, 0, 22, 8, 40, ctx.pal.redCopperMid, MAT_METAL);
      paintCapsuleVox(vol, 13.5, 5, 38, 13.5, 8, 50, 2.0, 0.8, ctx.pal.antiqueBrass, MAT_METAL);
      return vol;
    });
    const pier = instantiateSkyPart('oceanicSkyshipBowspritPier', 0, 0, 14.8, bowspritTpl, ctx.mats);
    const pierBerthL = instantiateSkyPart('oceanicPierMooringBollardL', -1.25, 0.1, 17.6, ctx.parts.airshipMooringBollardTpl, ctx.mats);
    const pierBerthR = instantiateSkyPart('oceanicPierMooringBollardR', 1.25, 0.1, 17.6, ctx.parts.airshipMooringBollardTpl, ctx.mats);
    ctx.layers.dockingWindBridgeLayer.add(pier, pierBerthL, pierBerthR);
    ctx.rig.walkableSurfaces.push({ kind: 'box', minX: -1.1, maxX: 1.1, minZ: 14.5, maxZ: 19.6, localY: 0.05 });

    this._attachStandardChestAndPlume(ctx, 0, 0, -2.2);
  }
}

/**
 * 13) `GlacialAuroraSpireSkyIsle` (Northern Snowpeaks High-Sky: Hanging Blue-Ice Prisms & Aurora Crystal Spire)
 */
export class GlacialAuroraSpireSkyIsle extends SkyIslandArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'glacial_aurora_spire_sky_isle',
      nameZh: '北境极光垂冰棱柱浮岛',
      nameEn: 'Glacial Aurora Hanging-Prism Sky Isle',
      spanMeters: 40.2,
      deckRadiusMeters: 18.6,
      rootDepthMeters: 10.6,
      clearArenaDiameterMeters: 20.0,
      bossScaleClass: 'large',
      paletteId: 'glacial_aurora_spire',
      ...config,
    });
  }

  buildRockRootConeLayer(ctx) {
    super.buildRockRootConeLayer(ctx);
    // Colossal Hanging Blue-Ice Stalactite Prisms beneath the island rim & nadir
    const blueIcePrismTpl = buildCachedSkyPart(`glacial_hanging_blue_ice_prism_${ctx.paletteId}`, 0.12, { x: 10, y: 38, z: 10 }, () => {
      const vol = new MicroVoxelVolume(20, 40, 20);
      paintCapsuleVox(vol, 10, 38, 10, 10, 12, 10, 5.4, 2.1, ctx.pal.redCopperMid, MAT_METAL);
      paintCapsuleVox(vol, 10, 24, 10, 10, 1, 10, 2.6, 0.55, ctx.pal.crystalGlow, MAT_EMISSIVE);
      paintCapsuleVox(vol, 6, 34, 9, 4, 14, 7, 2.4, 0.6, ctx.pal.crystalCore, MAT_EMISSIVE);
      paintCapsuleVox(vol, 14, 34, 11, 16, 15, 13, 2.3, 0.6, ctx.pal.jadeShadow, MAT_MATTE);
      return vol;
    });

    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.18;
      const dist = 13.8 - (i & 1) * 2.6;
      const icicle = instantiateSkyPart(
        `glacialHangingBlueIcePrism_${i}`,
        Math.cos(ang) * dist,
        -2.4 - (i % 3) * 0.9,
        Math.sin(ang) * dist,
        blueIcePrismTpl,
        ctx.mats
      );
      icicle.scale.set(1.1, 1.15 + (i % 3) * 0.22, 1.1);
      ctx.layers.rockRootLayer.add(icicle);
    }
  }

  buildCoreMonumentLayer(ctx) {
    const auroraSpireTpl = buildCachedSkyPart(`glacial_aurora_central_spire_${ctx.paletteId}`, 0.12, { x: 18, y: 0, z: 18 }, () => {
      const vol = new MicroVoxelVolume(36, 76, 36);
      vol.box(6, 0, 6, 29, 3, 29, ctx.pal.jadeShadow, MAT_MATTE);
      // Faceted twin-forked glacial aurora crystal monolith
      paintCapsuleVox(vol, 17.5, 3, 17.5, 17.5, 52, 17.5, 6.2, 2.4, ctx.pal.redCopperBright, MAT_METAL);
      paintCapsuleVox(vol, 17.5, 18, 17.5, 17.5, 73, 17.5, 3.2, 0.65, ctx.pal.crystalGlow, MAT_EMISSIVE);
      for (const [sx, sz, tx, tz] of [[11, 17, 6, 17], [24, 17, 29, 17], [17, 11, 17, 6], [17, 24, 17, 29]]) {
        paintCapsuleVox(vol, sx, 4, sz, tx, 34, tz, 2.8, 0.7, ctx.pal.crystalCore, MAT_EMISSIVE);
      }
      return vol;
    });

    const auroraHaloTpl = buildCachedSkyPart(`glacial_aurora_halo_${ctx.paletteId}`, 0.11, { x: 18, y: 18, z: 4 }, () => {
      const vol = new MicroVoxelVolume(36, 36, 8);
      paintTorusXYVox(vol, 18, 18, 4, 14.0, 1.3, ctx.pal.antiqueBrass, MAT_METAL, ctx.pal.crystalGlow);
      return vol;
    });

    const spire = instantiateSkyPart('glacialAuroraCentralSpire', 0, 0, -6.0, auroraSpireTpl, ctx.mats);
    const halo = instantiateSkyPart('glacialAuroraResonanceHalo', 0, 5.4, -6.0, auroraHaloTpl, ctx.mats);
    ctx.layers.coreMonumentLayer.add(spire, halo);
    ctx.rig.armillaryMidRing = halo;

    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const px = Math.cos(ang) * 14.2;
      const pz = Math.sin(ang) * 14.2;
      const shard = instantiateSkyPart(`glacialHoverAuroraPrism_${i}`, px, 2.4, pz, ctx.parts.satelliteTpl, ctx.mats);
      shard.scale.setScalar(1.3);
      ctx.layers.coreMonumentLayer.add(shard);
      ctx.rig.levitatingMonoliths.push({ pivot: shard, baseY: 2.4 + (i & 1) * 0.5, phase: i * 1.05 });
    }

    this._attachStandardChestAndPlume(ctx, 0, 0.4, -1.9);
  }
}

/**
 * 14) `SylvanHangingWaterfallGardenIsle` (Inland Great Lake High-Sky: Cloud Cascades & Ancient Blossom Pergola)
 */
export class SylvanHangingWaterfallGardenIsle extends SkyIslandArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'sylvan_hanging_waterfall_garden_isle',
      nameZh: '圣湖云瀑古树花廊空中花园岛',
      nameEn: 'Sylvan Cloud-Cascade & Blossom Pergola Sky Garden Isle',
      spanMeters: 39.6,
      deckRadiusMeters: 18.2,
      rootDepthMeters: 8.4,
      clearArenaDiameterMeters: 19.0,
      bossScaleClass: 'standard',
      paletteId: 'sylvan_lake_blossom_garden',
      ...config,
    });
  }

  buildCoreMonumentLayer(ctx) {
    // 1. Ancient Blossom Sanctuary Tree & Spring Pool at Northern Garden Terrace
    const blossomTreePoolTpl = buildCachedSkyPart(`sylvan_blossom_tree_pool_${ctx.paletteId}`, 0.12, { x: 24, y: 0, z: 24 }, () => {
      const vol = new MicroVoxelVolume(48, 66, 48);
      // Jade-curbed spring basin feeding the cloud waterfalls
      for (let z = 6; z <= 41; z++) {
        for (let x = 6; x <= 41; x++) {
          const d = Math.hypot(x - 24, z - 24);
          if (d <= 15.5) {
            const isCurb = d >= 13.6;
            vol.box(x, 0, z, x, isCurb ? 3 : 2, z, isCurb ? ctx.pal.jadeBright : ctx.pal.crystalGlow, isCurb ? MAT_MATTE : MAT_EMISSIVE);
          }
        }
      }
      // Gnarled ancient tree trunk rising from central island mound
      paintCapsuleVox(vol, 24, 2, 24, 24, 26, 23, 4.4, 2.6, 0x4a3222, MAT_MATTE);
      for (const [bx, by, bz] of [[13, 38, 17], [35, 39, 18], [16, 40, 33], [33, 37, 32], [24, 46, 24]]) {
        paintCapsuleVox(vol, 24, 23, 23, bx, by, bz, 2.1, 1.0, 0x5c3d28, MAT_MATTE);
        // Lush Sakura-pink, wisteria-lilac & emerald layered blossom crown domes
        for (let cy = by - 4; cy <= by + 6; cy++) {
          for (let cz = bz - 8; cz <= bz + 8; cz++) {
            for (let cx = bx - 8; cx <= bx + 8; cx++) {
              if (!vol.inBounds(cx, cy, cz)) continue;
              const ell = Math.hypot((cx - bx) / 7.6, (cy - by) / 5.2, (cz - bz) / 7.6);
              if (ell <= 1.0) {
                const bCol = pickDither(cx, cy, cz, 0xc48b8c, 0xdfd0cb, 0x5c856e);
                vol.set(cx, cy, cz, bCol, ((cx + cy + cz) & 31) === 0 ? MAT_EMISSIVE : MAT_MATTE);
              }
            }
          }
        }
      }
      return vol;
    });

    // 2. Curved White-Jade & Rose-Bronze Floral Pergola Arches (古树花廊)
    const floralPergolaArchTpl = buildCachedSkyPart(`sylvan_floral_pergola_${ctx.paletteId}`, 0.10, { x: 20, y: 0, z: 6 }, () => {
      const vol = new MicroVoxelVolume(40, 34, 12);
      for (const px of [5, 34]) {
        vol.box(px - 1, 0, 4, px + 2, 24, 7, ctx.pal.jadeBright, MAT_MATTE);
        vol.box(px - 2, 24, 3, px + 3, 25, 8, ctx.pal.redCopperBright, MAT_METAL);
      }
      vol.box(2, 26, 3, 37, 28, 8, ctx.pal.jadeWarm, MAT_MATTE);
      for (let rx = 3; rx <= 36; rx += 4) {
        vol.box(rx, 29, 1, rx + 1, 30, 10, ctx.pal.redCopperMid, MAT_METAL);
        vol.box(rx, 31, 2, rx + 2, 32, 9, pickDither(rx, 31, 5, 0xb87e7f, 0x567d64, 0xd6c39c), MAT_MATTE);
      }
      return vol;
    });

    const sanctuaryTree = instantiateSkyPart('sylvanAncientBlossomSanctuaryTree', 0, 0, -6.8, blossomTreePoolTpl, ctx.mats);
    const sylvanDome = instantiateSkyPart('sylvanVerdigrisSpringPavilion', 0, 0, 7.8, ctx.parts.verdigrisTempleDomeTpl, ctx.mats);
    sylvanDome.scale.setScalar(0.76);
    ctx.layers.coreMonumentLayer.add(sanctuaryTree, sylvanDome);

    for (const [px, pz, yaw] of [[-11.8, 2.4, 0.46], [11.8, 2.4, -0.46], [0, 12.6, 0.0]]) {
      const pergola = instantiateSkyPart(`sylvanFloralPergola_${px}_${pz}`, px, 0, pz, floralPergolaArchTpl, ctx.mats);
      pergola.rotation.y = yaw;
      ctx.layers.perimeterColonnadeLayer.add(pergola);
    }

    // 3. Triple Cloud-Lake Over-Edge Waterfalls + Animated Cloudfall Mist Puffs
    for (const ang of [-0.72, 0.72, Math.PI * 0.85]) {
      const wx = Math.cos(ang) * (this.deckRadiusMeters - 0.5);
      const wz = Math.sin(ang) * (this.deckRadiusMeters - 0.5);
      const curtain = instantiateSkyPart(`sylvanLakeCloudWaterfall_${ang.toFixed(2)}`, wx, 0.15, wz, ctx.parts.waterfallCurtainTpl, ctx.mats);
      curtain.rotation.y = Math.atan2(wx, wz);
      curtain.scale.set(1.25, 1.38, 1.25);
      ctx.layers.dockingWindBridgeLayer.add(curtain);

      for (let p = 0; p < 3; p++) {
        const puff = instantiateSkyPart(`sylvanCloudfallMistPuff_${p}`, wx, -0.4, wz, ctx.parts.waterfallPuffTpl, ctx.mats);
        ctx.layers.dockingWindBridgeLayer.add(puff);
        ctx.rig.cloudfallPuffs.push({
          pivot: puff,
          originX: wx,
          originZ: wz,
          outDirX: Math.cos(ang),
          outDirZ: Math.sin(ang),
          phaseOffset: (p / 3) + (ang > 0 ? 0.17 : 0.51),
        });
      }
    }

    this._attachStandardChestAndPlume(ctx, 0, 0.36, -2.4);
  }
}

/* ============================================================================
 * 5. Sky Island Archetype Registry (14 Subclasses) & +-1200m Continent Distribution
 * ========================================================================== */

export const SKY_ISLAND_ARCHETYPE_CLASSES = Object.freeze([
  WindstoneSteppingIsle,
  HangingWaterfallGardenIsle,
  ShatteredAstrolabeObservatoryIsle,
  TwinChainedCitadelArchipelago,
  CrystalMonolithSanctuaryIsle,
  AncientWorldTreeCanopyIsle,
  DwarvenAetherSkyDockIsle,
  RuinedGothicSkyCathedralIsle,
  TieredLotusCloudPagodaIsle,
  ColossalSkyDragonPantheonArenaIsle,
  VolcanicEmberCrucibleSkyIsle,
  OceanicCloudLighthouseSkyIsle,
  GlacialAuroraSpireSkyIsle,
  SylvanHangingWaterfallGardenIsle,
]);

export const SKY_ISLAND_ARCHETYPE_INSTANCES = Object.freeze(
  SKY_ISLAND_ARCHETYPE_CLASSES.map((Cls) => new Cls())
);

export const SKY_ISLAND_ARCHETYPE_REGISTRY = new Map();
for (const inst of SKY_ISLAND_ARCHETYPE_INSTANCES) {
  SKY_ISLAND_ARCHETYPE_REGISTRY.set(inst.archetypeId, inst);
  SKY_ISLAND_ARCHETYPE_REGISTRY.set(inst.className, inst);
}

export function getSkyIslandArchetype(archetypeIdOrClassName) {
  if (!archetypeIdOrClassName) return SKY_ISLAND_ARCHETYPE_REGISTRY.get('hanging_waterfall_garden_isle');
  return (
    SKY_ISLAND_ARCHETYPE_REGISTRY.get(String(archetypeIdOrClassName)) ||
    SKY_ISLAND_ARCHETYPE_INSTANCES[0]
  );
}

export function createSkyIslandArchetype(archetypeIdOrClassName, config = {}) {
  const proto = SKY_ISLAND_ARCHETYPE_REGISTRY.get(String(archetypeIdOrClassName));
  const Cls = proto ? proto.constructor : HangingWaterfallGardenIsle;
  return new Cls(config);
}

/**
 * Vast +-1200m 14-Island Sky Archipelago Catalog:
 * - Preserves all legacy & Wave-14 IDs while expanding to 14 distinct `SkyIslandArchetypeBase` classes.
 * - Eliminates central crowding: only the nimble 14m starter Windstone guidepost hovers near Mill Gorge,
 *   while all major islands spread across [-1140m .. +1120m] with >= 350m ~ 565m pairwise horizontal spacing
 *   matched causally to the underlying Active Volcano, Southern Ocean, Northern Snowpeaks, and Inland Lakes!
 */
export const SKYBOUND_FLOATING_ISLANDS_CATALOG = Object.freeze([
  // 1) Starter Canyon Nimble Guidepost (14.4m stepping cluster; sole starter sky guidepost)
  {
    ...LEGACY_SKYBOUND_ISLANDS_CATALOG[0],
    x: -18.0,
    z: -26.0,
    archetypeId: 'WindstoneSteppingIsle',
    deckY: 35.5,
    deckRadius: 7.2,
    spanMeters: 14.4,
  },
  // 2) Eastern Dawn Foothills Pagoda (moved outward to +410, -140 => 443m from starter)
  {
    ...LEGACY_SKYBOUND_ISLANDS_CATALOG[1],
    x: 410.0,
    z: -140.0,
    archetypeId: 'TieredLotusCloudPagodaIsle',
    deckY: 46.5,
    deckRadius: 17.8,
    spanMeters: 36.4,
  },
  // 3) Western Copper-Anvil Mountain Sky Dock (-580, +150 => 589m from starter)
  {
    ...LEGACY_SKYBOUND_ISLANDS_CATALOG[2],
    x: -580.0,
    z: 150.0,
    archetypeId: 'DwarvenAetherSkyDockIsle',
    deckY: 52.0,
    deckRadius: 20.3,
    spanMeters: 40.6,
  },
  // 4) Southern Alluvial Plain Sky Garden (+295, +340 => 482m from starter)
  {
    ...LEGACY_SKYBOUND_ISLANDS_CATALOG[3],
    x: 295.0,
    z: 340.0,
    archetypeId: 'HangingWaterfallGardenIsle',
    deckY: 42.5,
    deckRadius: 13.6,
    spanMeters: 28.4,
  },
  // 5) Northwest Subalpine Star-Ridge Observatory (-460, -720 => 823m from starter)
  {
    ...LEGACY_SKYBOUND_ISLANDS_CATALOG[4],
    x: -460.0,
    z: -720.0,
    archetypeId: 'ShatteredAstrolabeObservatoryIsle',
    deckY: 58.5,
    deckRadius: 16.6,
    spanMeters: 34.4,
  },
  // 6) Far-West Faulted Plateau Twin Chained Citadel (-960, -240)
  {
    id: 'island_ironthorn_twin_chained_citadel',
    nameZh: '黑铁巨链双子浮空堡垒群岛',
    nameEn: 'Twin Black-Iron Chained Sky Citadel',
    regionZh: '西境断层高原与裂谷高空',
    polityId: 'marches_ironthorn',
    archetypeId: 'TwinChainedCitadelArchipelago',
    paletteId: 'dwarven_red_copper_forge',
    x: -960.0,
    deckY: 58.0,
    z: -240.0,
    deckRadius: 28.4,
    spanMeters: 56.8,
    chestNameZh: '黑铁双子天堡秘宝箱',
    plumeNameZh: '锁链雷霆星羽',
    secretArtId: 'sky_art_iron_chain_tempest',
    secretArtNameZh: '高空秘传：铁索横江破云势',
    secretArtDescZh: '横越双子天堡锁链罡风，飞行坐骑侧风抗性与俯冲稳定性提升。',
    goldReward: 340,
    bondXpReward: 270,
    plumeBondXp: 85,
    starPlumeCount: 3,
  },
  // 7) Northeast Starfall Highlands Monolith Sanctuary (+520, -560)
  {
    id: 'island_starfall_crystal_monolith_sanctuary',
    nameZh: '悬浮奥术巨晶方尖碑圣所岛',
    nameEn: 'Arcane Crystal Monolith Sky Sanctuary',
    regionZh: '东北星陨高岭高空',
    polityId: 'kingdom_morningstar',
    archetypeId: 'CrystalMonolithSanctuaryIsle',
    paletteId: 'gothic_obsidian_cathedral',
    x: 520.0,
    deckY: 54.0,
    z: -560.0,
    deckRadius: 15.6,
    spanMeters: 32.4,
    chestNameZh: '奥术棱晶秘宝箱',
    plumeNameZh: '紫晶以太星羽',
    secretArtId: 'sky_art_aether_prism_surge',
    secretArtNameZh: '高空秘传：棱晶折跃御风诀',
    secretArtDescZh: '共鸣悬浮巨晶以太场，高空转向与急升响应更加灵敏。',
    goldReward: 310,
    bondXpReward: 250,
    plumeBondXp: 80,
    starPlumeCount: 3,
  },
  // 8) Far-East Emerald Ancient Forest World-Tree Canopy (+1120, +290)
  {
    id: 'island_emerald_ancient_world_tree_canopy',
    nameZh: '盘根云端世界树冠神殿岛',
    nameEn: 'Ancient World-Tree Cloud Canopy Isle',
    regionZh: '极东翠环古林天穹高空',
    polityId: 'concord_emerald_bough',
    archetypeId: 'AncientWorldTreeCanopyIsle',
    paletteId: 'emerald_world_canopy',
    x: 1120.0,
    deckY: 49.5,
    z: 290.0,
    deckRadius: 18.4,
    spanMeters: 38.4,
    chestNameZh: '世界树冠灵露宝箱',
    plumeNameZh: '建木苍穹灵羽',
    secretArtId: 'sky_art_world_tree_updraft',
    secretArtNameZh: '高空秘传：万木归风托云翼',
    secretArtDescZh: '沐浴云端世界树冠生命上升气流，长途翱翔体力消耗降低。',
    goldReward: 330,
    bondXpReward: 265,
    plumeBondXp: 85,
    starPlumeCount: 3,
  },
  // 9) Southwest Sunken-Bell Bay Gothic Sky Cathedral (-520, +660)
  {
    id: 'island_greyharbor_ruined_gothic_sky_cathedral',
    nameZh: '残破哥特飞扶壁云中圣堂岛',
    nameEn: 'Ruined Gothic Flying-Buttress Sky Cathedral',
    regionZh: '西南沉钟海湾外海高空',
    polityId: 'concord_emerald_bough',
    archetypeId: 'RuinedGothicSkyCathedralIsle',
    paletteId: 'gothic_obsidian_cathedral',
    x: -520.0,
    deckY: 46.5,
    z: 660.0,
    deckRadius: 22.2,
    spanMeters: 44.6,
    chestNameZh: '云中圣堂玫瑰秘匣',
    plumeNameZh: '圣堂残响星羽',
    secretArtId: 'sky_art_cathedral_choir_soar',
    secretArtNameZh: '高空秘传：飞扶壁圣咏滑翔',
    secretArtDescZh: '穿行哥特飞扶壁高空回响风廊，高速滑翔距离大幅延伸。',
    goldReward: 360,
    bondXpReward: 290,
    plumeBondXp: 90,
    starPlumeCount: 3,
  },
  // 10) North-Central Sky Zenith Colossal Pantheon Grand Boss Arena (+68, -520 => 501m from starter)
  {
    id: 'island_colossal_sky_dragon_pantheon_arena',
    nameZh: '云端万神殿巨龙古神决战主岛',
    nameEn: 'Colossal Sky-Dragon Pantheon Grand Arena Isle',
    regionZh: '北境天穹中枢裂冠高空',
    polityId: 'kingdom_morningstar',
    archetypeId: 'ColossalSkyDragonPantheonArenaIsle',
    paletteId: 'white_jade_pantheon',
    x: 68.0,
    deckY: 62.0,
    z: -520.0,
    deckRadius: 31.4,
    spanMeters: 62.8,
    clearArenaDiameterM: 48.0,
    isColossalBossArena: true,
    chestNameZh: '万神殿龙皇星穹圣匣',
    plumeNameZh: '太古龙皇天穹神羽',
    secretArtId: 'sky_art_pantheon_dragon_sovereign',
    secretArtNameZh: '高空秘传：万神龙皇破穹天翼',
    secretArtDescZh: '征服六十二米云端万神殿决战台，飞行坐骑全姿态机动臻至化境。',
    goldReward: 680,
    bondXpReward: 520,
    plumeBondXp: 140,
    starPlumeCount: 5,
  },
  // 11) Active Volcano High-Sky: Obsidian Ember-Vein Star-Forging Crucible (+985, -760 over Active Volcano!)
  {
    id: 'island_volcanic_ember_crucible_forge',
    nameZh: '烬冠活火山黑曜锻星熔炉岛',
    nameEn: 'Volcanic Ember-Crucible Star-Forge Sky Isle',
    regionZh: '东北活火山破火山口高空',
    polityId: 'marches_ironthorn',
    archetypeId: 'VolcanicEmberCrucibleSkyIsle',
    paletteId: 'volcanic_ember_crucible',
    x: 985.0,
    deckY: 96.0,
    z: -760.0,
    deckRadius: 19.6,
    spanMeters: 42.4,
    chestNameZh: '黑曜锻星金脉秘匣',
    plumeNameZh: '熔火余烬星羽',
    secretArtId: 'sky_art_volcanic_thermal_soar',
    secretArtNameZh: '高空秘传：熔脉热流冲霄翼',
    secretArtDescZh: '驾驭活火山高空炽热上升气流，火山空域爬升速度与抗热浪能力大幅提升。',
    goldReward: 460,
    bondXpReward: 350,
    plumeBondXp: 105,
    starPlumeCount: 4,
  },
  // 12) Southern Ocean High-Sky: Cloud-Sail Ancient Astral Navigation Lighthouse (+180, +980 over Southern Ocean!)
  {
    id: 'island_oceanic_cloud_lighthouse_beacon',
    nameZh: '南部沧海云帆航海星塔浮岛',
    nameEn: 'Southern Ocean Cloud-Sail Astral Lighthouse Isle',
    regionZh: '南部浩瀚外海云雾高空',
    polityId: 'kingdom_greyharbor_south',
    archetypeId: 'OceanicCloudLighthouseSkyIsle',
    paletteId: 'oceanic_cloud_lighthouse',
    x: 180.0,
    deckY: 42.0,
    z: 980.0,
    deckRadius: 17.8,
    spanMeters: 38.8,
    chestNameZh: '远古星航罗盘秘宝箱',
    plumeNameZh: '沧海云帆星羽',
    secretArtId: 'sky_art_oceanic_tradewind_glide',
    secretArtNameZh: '高空秘传：沧海信风万里航',
    secretArtDescZh: '顺应南部远洋高空信风走廊，跨海远距滑翔巡航速度显著加快。',
    goldReward: 420,
    bondXpReward: 320,
    plumeBondXp: 95,
    starPlumeCount: 4,
  },
  // 13) Northern Snowpeaks High-Sky: Hanging Blue-Ice Prisms Aurora Spire (-120, -1080 over Northern Snow Cordillera!)
  {
    id: 'island_glacial_aurora_ice_spire',
    nameZh: '北境极寒雪峰极光冰棱浮岛',
    nameEn: 'Northern Glacial Aurora Hanging-Prism Sky Isle',
    regionZh: '极北万年雪山冰脊高空',
    polityId: 'kingdom_frostspine_north',
    archetypeId: 'GlacialAuroraSpireSkyIsle',
    paletteId: 'glacial_aurora_spire',
    x: -120.0,
    deckY: 84.0,
    z: -1080.0,
    deckRadius: 18.6,
    spanMeters: 40.2,
    chestNameZh: '极光万年寒晶圣匣',
    plumeNameZh: '霜穹极光星羽',
    secretArtId: 'sky_art_aurora_frostwing_ward',
    secretArtNameZh: '高空秘传：极光御寒破雪翼',
    secretArtDescZh: '汲取北境极光冰晶共鸣，极寒暴雪空域振翼零失速、耐力冻结免疫。',
    goldReward: 450,
    bondXpReward: 340,
    plumeBondXp: 100,
    starPlumeCount: 4,
  },
  // 14) Inland Great Lake High-Sky: Cloud Waterfall & Ancient Blossom Pergola Garden (+815, +118 over Sylvan Mirror Lake!)
  {
    id: 'island_sylvan_inland_lake_waterfall_garden',
    nameZh: '银桦圣湖云瀑古树花廊花园岛',
    nameEn: 'Inland Mirror-Lake Cloud Waterfall Garden Isle',
    regionZh: '东境内陆白桦圣湖高空',
    polityId: 'concord_emerald_bough',
    archetypeId: 'SylvanHangingWaterfallGardenIsle',
    paletteId: 'sylvan_lake_blossom_garden',
    x: 815.0,
    deckY: 46.0,
    z: 118.0,
    deckRadius: 18.2,
    spanMeters: 39.6,
    chestNameZh: '云瀑花廊灵泉秘匣',
    plumeNameZh: '飞瀑落樱星羽',
    secretArtId: 'sky_art_sylvan_cloudfall_grace',
    secretArtNameZh: '高空秘传：飞瀑穿花轻灵舞',
    secretArtDescZh: '穿行圣湖云端飞瀑水雾，飞行坐骑盘旋半径缩短且亲和度获取提升。',
    goldReward: 410,
    bondXpReward: 315,
    plumeBondXp: 95,
    starPlumeCount: 4,
  },
]);

export const AERIAL_WIND_BOOST_RINGS_CATALOG = Object.freeze([
  ...LEGACY_WIND_BOOST_RINGS_CATALOG,
  {
    id: 'wind_ring_pantheon_grand_ascent_09',
    nameZh: '万神殿巨龙决战台登天金环',
    x: 42.0,
    y: 44.0,
    z: -395.0,
    aimX: 68.0,
    aimY: 62.5,
    aimZ: -520.0,
    radius: 2.85,
    triggerRadius: 3.75,
    goldTintHex: 0xfef08a,
  },
  {
    id: 'wind_ring_twin_citadel_skyway_10',
    nameZh: '黑铁双子天堡破风金环',
    x: -770.0,
    y: 44.0,
    z: -195.0,
    aimX: -960.0,
    aimY: 58.2,
    aimZ: -240.0,
    radius: 2.68,
    triggerRadius: 3.55,
    goldTintHex: 0xf59e0b,
  },
  {
    id: 'wind_ring_volcanic_crucible_11',
    nameZh: '活火山黑曜锻星台热流金环',
    x: 785.0,
    y: 68.0,
    z: -665.0,
    aimX: 985.0,
    aimY: 96.5,
    aimZ: -760.0,
    radius: 2.85,
    triggerRadius: 3.80,
    goldTintHex: 0xc97b49,
  },
  {
    id: 'wind_ring_oceanic_lighthouse_12',
    nameZh: '南部沧海星塔信风金环',
    x: 215.0,
    y: 32.0,
    z: 760.0,
    aimX: 180.0,
    aimY: 42.5,
    aimZ: 980.0,
    radius: 2.80,
    triggerRadius: 3.75,
    goldTintHex: 0x7ba4ad,
  },
  {
    id: 'wind_ring_glacial_aurora_13',
    nameZh: '北境极光冰棱浮岛寒流金环',
    x: -92.0,
    y: 62.0,
    z: -860.0,
    aimX: -120.0,
    aimY: 84.5,
    aimZ: -1080.0,
    radius: 2.80,
    triggerRadius: 3.75,
    goldTintHex: 0x86aeb8,
  },
  {
    id: 'wind_ring_sylvan_lake_garden_14',
    nameZh: '圣湖云瀑花廊登云金环',
    x: 645.0,
    y: 34.0,
    z: 95.0,
    aimX: 815.0,
    aimY: 46.5,
    aimZ: 118.0,
    radius: 2.72,
    triggerRadius: 3.65,
    goldTintHex: 0x7da896,
  },
]);

/**
 * Generates a seed-deterministic continent-wide floating island catalog across [-1200m .. +1200m]
 * preserving all 14 `SkyIslandArchetypeBase` classes and enforcing >= 280m minimum horizontal
 * separation so floating islands NEVER bunch up or overlap under any world seed!
 */
export function generateSeededSkyArchipelagoCatalog(seedString = 'cinder-crown-v15', options = {}) {
  const rng = new SeededRNG(`${seedString}::sky_archipelago_v15`);
  const baseCatalog = options.baseCatalog || SKYBOUND_FLOATING_ISLANDS_CATALOG;
  const minPairSeparationM = Number(options.minPairSeparationM ?? 280.0);
  const out = [];

  for (let i = 0; i < baseCatalog.length; i++) {
    const item = baseCatalog[i];
    const isStarter = item.id === 'island_canyon_starfall_sanctum';
    const jAmp = isStarter ? 0 : 38.0;
    let chosenX = item.x;
    let chosenZ = item.z;

    if (jAmp > 0) {
      for (let attempt = 0; attempt < 12; attempt++) {
        const scale = 1.0 - attempt * 0.08;
        const candX = clamp(Math.round((item.x + rng.range(-jAmp, jAmp) * scale) * 2) * 0.5, -1220, 1220);
        const candZ = clamp(Math.round((item.z + rng.range(-jAmp, jAmp) * scale) * 2) * 0.5, -1220, 1220);
        let clear = true;
        for (let j = 0; j < out.length; j++) {
          if (Math.hypot(candX - out[j].x, candZ - out[j].z) < minPairSeparationM) {
            clear = false;
            break;
          }
        }
        if (clear) {
          chosenX = candX;
          chosenZ = candZ;
          break;
        }
      }
    }

    const deckY = item.deckY + (isStarter ? 0 : Math.round(rng.range(-1.5, 3.5) * 2) * 0.5);
    out.push({
      ...item,
      x: chosenX,
      z: chosenZ,
      deckY,
    });
  }
  return out;
}

export function buildFloatingRuinIsland3D(islandDef = {}, options = {}) {
  const archetypeKey =
    islandDef.archetypeId ||
    (islandDef.isColossalBossArena ? 'ColossalSkyDragonPantheonArenaIsle' : 'HangingWaterfallGardenIsle');
  const archetype = getSkyIslandArchetype(archetypeKey);
  return archetype.buildThreeGroup(islandDef, options);
}

/* ============================================================================
 * 6. Upgraded `SkyboundFloatingRuinsArchipelago3D` & `MountAndFlightController3D`
 * ========================================================================== */

export class SkyboundFloatingRuinsArchipelago3D {
  constructor(parentGroup, options = {}) {
    this.getGroundHeight = typeof options.getGroundHeight === 'function' ? options.getGroundHeight : () => 6.0;
    this.seed = String(options.seed || 'cinder-crown-v14');
    this.enabled = options.enabled !== false;

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'SkyboundFloatingRuinsArchipelago3D';
    if (parentGroup) {
      parentGroup.add(this.rootGroup);
    }

    this.islands = [];
    this.islandById = new Map();

    if (this.enabled) {
      const catalog =
        options.catalog ||
        (options.useSeededDistribution
          ? generateSeededSkyArchipelagoCatalog(this.seed)
          : SKYBOUND_FLOATING_ISLANDS_CATALOG);
      this._buildArchipelago(catalog);
    }
  }

  _sampleUnderlyingMaxSurfaceY(wx, wz, spanM) {
    const r = Math.max(4.0, spanM * 0.5 + 3.0);
    let maxY = Number(this.getGroundHeight(wx, wz)) || 0;
    for (let ring = 1; ring <= 2; ring++) {
      const rr = r * (ring * 0.5);
      const count = ring === 1 ? 8 : 12;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2;
        const h = Number(this.getGroundHeight(wx + Math.cos(ang) * rr, wz + Math.sin(ang) * rr)) || 0;
        if (h > maxY) maxY = h;
      }
    }
    return maxY;
  }

  _buildArchipelago(catalog) {
    for (let idx = 0; idx < catalog.length; idx++) {
      const def = catalog[idx];
      const archetype = getSkyIslandArchetype(def.archetypeId);
      const group = archetype.buildThreeGroup(def);
      const bounds = group.userData.localBounds;
      const maxSurfaceBelowY = this._sampleUnderlyingMaxSurfaceY(def.x, def.z, bounds.maxHorizontalSpanM);

      // Guarantee lowest world vertex (deckY + bounds.minY) is strictly >= maxSurfaceBelowY + 20.0m (>= 18m zero clipping!)
      const minRequiredDeckY = maxSurfaceBelowY + Math.abs(bounds.minY) + SAFE_SKY_ISLAND_CLEARANCE_TARGET_M;
      const deckY = Math.max(Number(def.deckY) || 34.0, minRequiredDeckY);

      group.position.set(def.x, deckY, def.z);
      group.updateMatrixWorld(true);
      this.rootGroup.add(group);

      const lowestWorldY = deckY + bounds.minY;
      const groundClearanceM = lowestWorldY - maxSurfaceBelowY;

      const record = {
        ...def,
        archetypeId: archetype.archetypeId,
        archetypeClassName: archetype.className,
        spanMeters: bounds.maxHorizontalSpanM,
        deckRadius: Math.max(Number(def.deckRadius) || 0, bounds.maxHorizontalSpanM * 0.48),
        clearArenaDiameterM: archetype.clearArenaDiameterMeters,
        index: idx,
        deckY,
        lowestWorldY,
        maxSurfaceBelowY,
        groundClearanceM,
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

  _querySingleIslandSurfaceY(isl, wx, wz, currentY = null) {
    const lx = wx - isl.x;
    const lz = wz - isl.z;
    const surfaces = isl.rig?.walkableSurfaces;
    if (surfaces && surfaces.length > 0) {
      let bestY = null;
      for (let i = 0; i < surfaces.length; i++) {
        const sf = surfaces[i];
        let hit = false;
        let surfLocalY = sf.localY || 0;
        if (sf.kind === 'disc') {
          const dSq = (lx - sf.localX) * (lx - sf.localX) + (lz - sf.localZ) * (lz - sf.localZ);
          hit = dSq <= sf.radius * sf.radius;
        } else if (sf.kind === 'ring') {
          const dSq = (lx - sf.localX) * (lx - sf.localX) + (lz - sf.localZ) * (lz - sf.localZ);
          hit = dSq >= sf.innerRadius * sf.innerRadius && dSq <= sf.radius * sf.radius;
        } else if (sf.kind === 'box') {
          hit = lx >= sf.minX && lx <= sf.maxX && lz >= sf.minZ && lz <= sf.maxZ;
          if (hit && typeof sf.yAtX === 'function') surfLocalY = sf.yAtX(lx);
        }
        if (hit) {
          const wy = isl.deckY + surfLocalY;
          if (currentY === null || currentY === undefined || !Number.isFinite(currentY) || currentY >= wy - 1.6) {
            if (bestY === null || wy > bestY) bestY = wy;
          }
        }
      }
      if (bestY !== null) return bestY;
    }

    if (lx * lx + lz * lz <= isl.deckRadius * isl.deckRadius) {
      if (currentY === null || currentY === undefined || !Number.isFinite(currentY) || currentY >= isl.deckY - 1.45) {
        return isl.deckY;
      }
    }
    return null;
  }

  getIslandAt(wx, wz, currentY = null) {
    if (!this.enabled || !this.rootGroup.visible) return null;
    for (let i = 0; i < this.islands.length; i++) {
      const isl = this.islands[i];
      if (this._querySingleIslandSurfaceY(isl, wx, wz, currentY) !== null) {
        return isl;
      }
    }
    return null;
  }

  queryFloatingIslandFloorY(wx, wz, currentY = null) {
    if (!this.enabled || !this.rootGroup.visible) return null;
    let bestY = null;
    for (let i = 0; i < this.islands.length; i++) {
      const y = this._querySingleIslandSurfaceY(this.islands[i], wx, wz, currentY);
      if (y !== null && (bestY === null || y > bestY)) {
        bestY = y;
      }
    }
    return bestY;
  }

  update(elapsed, dt) {
    if (!this.enabled || !this.rootGroup.visible) return;
    const clampedDt = clamp(dt || 0.016, 0.0005, 0.1);

    for (let i = 0; i < this.islands.length; i++) {
      const isl = this.islands[i];
      const rig = isl.rig;
      if (!rig) continue;

      if (rig.armillaryOuterRing) {
        rig.armillaryOuterRing.rotation.y = elapsed * 0.48 + isl.bobPhase;
        rig.armillaryOuterRing.rotation.z = Math.sin(elapsed * 0.35 + isl.bobPhase) * 0.22;
      }
      if (rig.armillaryMidRing) {
        rig.armillaryMidRing.rotation.x = 0.42 + elapsed * 0.82;
        rig.armillaryMidRing.rotation.y = -elapsed * 0.44;
      }
      if (rig.armillaryCore) {
        rig.armillaryCore.rotation.y = elapsed * 1.9;
      }

      if (rig.windmillRotors) {
        for (let w = 0; w < rig.windmillRotors.length; w++) {
          rig.windmillRotors[w].rotation.z = elapsed * (1.45 + w * 0.18);
        }
      }

      if (rig.levitatingMonoliths) {
        for (let m = 0; m < rig.levitatingMonoliths.length; m++) {
          const lm = rig.levitatingMonoliths[m];
          lm.pivot.position.y = lm.baseY + Math.sin(elapsed * 1.3 + lm.phase) * 0.28;
          lm.pivot.rotation.y = elapsed * 0.25;
        }
      }

      if (rig.swayingChains) {
        for (let c = 0; c < rig.swayingChains.length; c++) {
          const ch = rig.swayingChains[c];
          ch.pivot.position.y = ch.baseY + Math.sin(elapsed * 1.5 + ch.phase) * 0.035;
        }
      }

      if (rig.hangingVines) {
        for (let v = 0; v < rig.hangingVines.length; v++) {
          const vn = rig.hangingVines[v];
          vn.pivot.rotation.x = Math.sin(elapsed * 1.5 + vn.phase) * 0.06;
          vn.pivot.rotation.z = Math.cos(elapsed * 1.2 + vn.phase) * 0.04;
        }
      }

      if (rig.subIslands) {
        for (let s = 0; s < rig.subIslands.length; s++) {
          const sub = rig.subIslands[s];
          sub.pivot.position.y = sub.baseY + Math.sin(elapsed * 1.1 + sub.phase) * 0.09;
        }
      }

      if (rig.runeSteppingStones) {
        for (let st = 0; st < rig.runeSteppingStones.length; st++) {
          const step = rig.runeSteppingStones[st];
          step.pivot.position.y = step.baseY + Math.sin(elapsed * 1.6 + step.phase) * 0.06;
        }
      }

      if (rig.satellites) {
        for (let s = 0; s < rig.satellites.length; s++) {
          const sat = rig.satellites[s];
          const ang = sat.baseAngle + elapsed * 0.24;
          sat.pivot.position.set(
            Math.cos(ang) * sat.orbitRadius,
            sat.baseY + Math.sin(elapsed * 1.35 + sat.phase) * 0.22,
            Math.sin(ang) * sat.orbitRadius
          );
          sat.pivot.rotation.y = -ang + elapsed * 0.35;
        }
      }

      if (rig.cloudfallPuffs) {
        for (let p = 0; p < rig.cloudfallPuffs.length; p++) {
          const pf = rig.cloudfallPuffs[p];
          const cycle = (elapsed * 0.48 + pf.phaseOffset) % 1.0;
          pf.pivot.position.set(
            pf.originX + pf.outDirX * (0.2 + cycle * 0.65),
            -0.2 - cycle * 4.2,
            pf.originZ + pf.outDirZ * (0.2 + cycle * 0.65)
          );
          const sc = cycle < 0.15 ? cycle / 0.15 : cycle > 0.78 ? (1.0 - cycle) / 0.22 : 1.0;
          pf.pivot.scale.setScalar(Math.max(0.01, sc * (0.85 + cycle * 0.45)));
        }
      }

      if (rig.chestLidPivot) {
        const targetLid = isl.chestOpened ? -1.18 : 0.0;
        isl.chestOpenAnim += (targetLid - isl.chestOpenAnim) * (1 - Math.exp(-8.5 * clampedDt));
        rig.chestLidPivot.rotation.x = isl.chestOpenAnim;
      }

      if (rig.starPlumePivot) {
        if (!isl.starPlumeCollected) {
          rig.starPlumePivot.visible = true;
          rig.starPlumePivot.rotation.y = elapsed * 1.65 + isl.bobPhase;
        } else {
          rig.starPlumePivot.visible = false;
        }
      }
    }
  }

  resetExplorationState() {
    for (const isl of this.islands) {
      isl.visited = false;
      isl.chestOpened = false;
      isl.chestOpenAnim = 0;
      isl.starPlumeCollected = false;
      if (isl.rig?.chestLidPivot) isl.rig.chestLidPivot.rotation.x = 0;
      if (isl.rig?.starPlumePivot) isl.rig.starPlumePivot.visible = true;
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

/* ============================================================================
 * 7. Polymorphic Functional Transport, Pack-Livestock & Aerial Mount System
 *    (`MountAndUtilityBeastArchetypeBase` + 10 Specialized 0.042m Subclasses)
 * ========================================================================== */

const UTILITY_BEAST_PART_CACHE = new Map();

export const ROAD_TIERS = Object.freeze({
  ROYAL_HIGHWAY: 'royal_highway',
  WAGON_ROAD: 'wagon_road',
  MOUNTAIN_TRAIL: 'mountain_trail',
  WILDERNESS: 'wilderness',
});

export const ROAD_TIER_LABELS_ZH = Object.freeze({
  [ROAD_TIERS.ROYAL_HIGHWAY]: '一级皇家官道',
  [ROAD_TIERS.WAGON_ROAD]: '二级商队车路',
  [ROAD_TIERS.MOUNTAIN_TRAIL]: '三级山林猎径',
  [ROAD_TIERS.WILDERNESS]: '四级荒野无路',
});

export const TERRAIN_ZONES = Object.freeze({
  ALLUVIAL_PLAIN: 'alluvial_plain',
  SNOW_MOUNTAIN: 'snow_mountain',
  HIGHLAND_PLATEAU: 'highland_plateau',
  VOLCANO_LAVA: 'volcano_lava',
  DENSE_FOREST: 'dense_forest',
  WATER_AND_SHOAL: 'water_and_shoal',
  MUD_AND_MARSH: 'mud_and_marsh',
  SKY_ARCHIPELAGO: 'sky_archipelago',
});

export const TERRAIN_ZONE_LABELS_ZH = Object.freeze({
  [TERRAIN_ZONES.ALLUVIAL_PLAIN]: '冲积平原与王畿田畴',
  [TERRAIN_ZONES.SNOW_MOUNTAIN]: '极寒雪山与冰川脊线',
  [TERRAIN_ZONES.HIGHLAND_PLATEAU]: '高地台原与风蚀荒原',
  [TERRAIN_ZONES.VOLCANO_LAVA]: '活火山玄武岩与余烬裂谷',
  [TERRAIN_ZONES.DENSE_FOREST]: '幽深密林与针叶林海',
  [TERRAIN_ZONES.WATER_AND_SHOAL]: '内陆湖泊与海湾浅滩',
  [TERRAIN_ZONES.MUD_AND_MARSH]: '泥泞沼泽与沉钟湿地',
  [TERRAIN_ZONES.SKY_ARCHIPELAGO]: '高空天穹与云端浮空群岛',
});

export const MOUNT_UTILITY_ROLES = Object.freeze({
  HIGHWAY_COURIER: 'highway_courier',
  PACK_AND_MOUNTAIN: 'pack_and_mountain',
  WILDERNESS_ENDURANCE: 'wilderness_endurance',
  HEAVY_CAVALRY_CHARGE: 'heavy_cavalry_charge',
  SNOW_DRAFT_LIVESTOCK: 'snow_draft_livestock',
  HIGH_ALTITUDE_SKY_MOUNT: 'high_altitude_sky_mount',
  POLAR_DETERRENCE_WYVERN: 'polar_deterrence_wyvern',
  WATER_SKIM_PEGASUS: 'water_skim_pegasus',
  VOLCANIC_HELLSTEED: 'volcanic_hellsteed',
  FOREST_TRAIL_STAG: 'forest_trail_stag',
  PLATEAU_HEAVY_CAMEL: 'plateau_heavy_camel',
  STEPPE_FREE_COURSER: 'steppe_free_courser',
  GELATINOUS_BOUNCE_BUFFER_SLIME: 'gelatinous_bounce_buffer_slime',
  LABYRINTH_THERMAL_GLIDE_DRAKE: 'labyrinth_thermal_glide_drake',
});

export const MOUNT_TACK_PALETTES = Object.freeze({
  royal_crimson_gilt: Object.freeze({
    id: 'royal_crimson_gilt',
    nameZh: '晨星暗绯古铜鞍具',
    leatherDark: 0x3a1f12,
    leatherMid: 0x5e341e,
    clothPrimary: 0x732820,
    clothSecondary: 0x3d4f60,
    metalHex: 0xc2934b,
    gemHex: 0x7398ab,
  }),
  caravan_russet_copper: Object.freeze({
    id: 'caravan_russet_copper',
    nameZh: '行商赭褐古铜鞍具',
    leatherDark: 0x3b2112,
    leatherMid: 0x6b4226,
    clothPrimary: 0x8a4224,
    clothSecondary: 0x634832,
    metalHex: 0xb87344,
    gemHex: 0xc99648,
  }),
  emerald_ranger_bronze: Object.freeze({
    id: 'emerald_ranger_bronze',
    nameZh: '翠环游侠古青铜鞍',
    leatherDark: 0x2e1b10,
    leatherMid: 0x543620,
    clothPrimary: 0x274f38,
    clothSecondary: 0x1e3d2b,
    metalHex: 0xb88e44,
    gemHex: 0x62967c,
  }),
  ironthorn_slate_mithril: Object.freeze({
    id: 'ironthorn_slate_mithril',
    nameZh: '铁荆岩灰青钢战鞍',
    leatherDark: 0x1e242b,
    leatherMid: 0x334155,
    clothPrimary: 0x243140,
    clothSecondary: 0x475569,
    metalHex: 0xb8c4d0,
    gemHex: 0x7ca2ba,
  }),
  badland_linen_ochre: Object.freeze({
    id: 'badland_linen_ochre',
    nameZh: '荒原暗赭粗麻织毯驼具',
    leatherDark: 0x382214,
    leatherMid: 0x613d24,
    clothPrimary: 0x7d3525,
    clothSecondary: 0xa8987e,
    metalHex: 0xb88946,
    gemHex: 0x7d948b,
  }),
  nomad_carved_leather: Object.freeze({
    id: 'nomad_carved_leather',
    nameZh: '敕勒苍风雕花游牧皮鞍',
    leatherDark: 0x331d11,
    leatherMid: 0x5c3720,
    clothPrimary: 0x6e2b20,
    clothSecondary: 0x425363,
    metalHex: 0xba8d49,
    gemHex: 0x6e90a4,
  }),
});

const TACK_PALETTE_LIST = Object.freeze(Object.values(MOUNT_TACK_PALETTES));

function dampVal(current, target, lambda, dt) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function normalizeRad(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function normalizeRoadTier(rawRoadTier) {
  if (rawRoadTier === null || rawRoadTier === undefined || rawRoadTier === '') {
    return ROAD_TIERS.WILDERNESS;
  }
  if (typeof rawRoadTier === 'number') {
    if (rawRoadTier === 1) return ROAD_TIERS.ROYAL_HIGHWAY;
    if (rawRoadTier === 2) return ROAD_TIERS.WAGON_ROAD;
    if (rawRoadTier === 3) return ROAD_TIERS.MOUNTAIN_TRAIL;
    return ROAD_TIERS.WILDERNESS;
  }
  const s = String(rawRoadTier).trim().toLowerCase();
  if (
    s === '1' ||
    s === 'tier_1' ||
    s === 'tier1' ||
    s.includes('highway') ||
    s.includes('royal') ||
    s.includes('official') ||
    s.includes('flagstone') ||
    s.includes('官道')
  ) {
    return ROAD_TIERS.ROYAL_HIGHWAY;
  }
  if (
    s === '2' ||
    s === 'tier_2' ||
    s === 'tier2' ||
    s.includes('wagon') ||
    s.includes('caravan') ||
    s.includes('cobble') ||
    s.includes('车路')
  ) {
    return ROAD_TIERS.WAGON_ROAD;
  }
  if (
    s === '3' ||
    s === 'tier_3' ||
    s === 'tier3' ||
    s.includes('trail') ||
    s.includes('footpath') ||
    s.includes('hunter') ||
    s.includes('rural_dirt') ||
    s.includes('path') ||
    s.includes('山径') ||
    s.includes('猎径')
  ) {
    return ROAD_TIERS.MOUNTAIN_TRAIL;
  }
  return ROAD_TIERS.WILDERNESS;
}

export function classifyBiomeAndTerrainZone(rawBiome, altitudeAgl = 0) {
  if (Number(altitudeAgl) >= 16.0) {
    return TERRAIN_ZONES.SKY_ARCHIPELAGO;
  }
  const s = String(rawBiome || '').trim().toLowerCase();
  if (!s) return TERRAIN_ZONES.ALLUVIAL_PLAIN;
  if (s.includes('sky') || s.includes('cloud') || s.includes('floating') || s.includes('浮空')) {
    return TERRAIN_ZONES.SKY_ARCHIPELAGO;
  }
  if (
    s.includes('volcan') ||
    s.includes('lava') ||
    s.includes('cinder') ||
    s.includes('magma') ||
    s.includes('caldera') ||
    s.includes('abyssal_crag') ||
    s.includes('火山') ||
    s.includes('熔岩')
  ) {
    return TERRAIN_ZONES.VOLCANO_LAVA;
  }
  if (
    s.includes('snow') ||
    s.includes('glaci') ||
    s.includes('frost') ||
    s.includes('silver_citadel') ||
    s.includes('blizzard') ||
    s.includes('雪') ||
    s.includes('冰')
  ) {
    return TERRAIN_ZONES.SNOW_MOUNTAIN;
  }
  if (
    s.includes('water') ||
    s.includes('lake') ||
    s.includes('ocean') ||
    s.includes('bay') ||
    s.includes('shoal') ||
    s.includes('delta') ||
    s.includes('fjord') ||
    s.includes('river') ||
    s.includes('coast') ||
    s.includes('beach') ||
    s.includes('dune') ||
    s.includes('sand') ||
    s.includes('滩') ||
    s.includes('沙') ||
    s.includes('水') ||
    s.includes('湖') ||
    s.includes('海')
  ) {
    return TERRAIN_ZONES.WATER_AND_SHOAL;
  }
  if (
    s.includes('marsh') ||
    s.includes('swamp') ||
    s.includes('mud') ||
    s.includes('bog') ||
    s.includes('karst_gorge') ||
    s.includes('泥') ||
    s.includes('沼')
  ) {
    return TERRAIN_ZONES.MUD_AND_MARSH;
  }
  if (
    s.includes('forest') ||
    s.includes('wood') ||
    s.includes('pine') ||
    s.includes('oak') ||
    s.includes('sylvan') ||
    s.includes('grove') ||
    s.includes('林')
  ) {
    return TERRAIN_ZONES.DENSE_FOREST;
  }
  if (
    s.includes('plateau') ||
    s.includes('highland') ||
    s.includes('badland') ||
    s.includes('butte') ||
    s.includes('mesa') ||
    s.includes('terrace') ||
    s.includes('高原') ||
    s.includes('荒原')
  ) {
    return TERRAIN_ZONES.HIGHLAND_PLATEAU;
  }
  return TERRAIN_ZONES.ALLUVIAL_PLAIN;
}

function normalizeSlopeDegrees(rawSlope) {
  const val = Math.abs(Number(rawSlope) || 0);
  if (val <= 1.45 && val > 0 && !Number.isInteger(val)) {
    return clamp(THREE.MathUtils.radToDeg(Math.atan(val)), 0, 85);
  }
  return clamp(val, 0, 85);
}

/* ----------------------------------------------------------------------------
 * 7A. Micro-Voxel (0.042m) Anatomical & Tack Sculpting Primitives
 * -------------------------------------------------------------------------- */

function buildCachedBeastPart(cacheKey, voxelSize, pivotVox, buildFn) {
  const fullKey = `${cacheKey}@${voxelSize.toFixed(4)}`;
  const existing = UTILITY_BEAST_PART_CACHE.get(fullKey);
  if (existing) return existing;

  const vol = buildFn();
  const mats = getEnhancedSkyAndMountMaterials();
  const originOffset = {
    x: -pivotVox.x * voxelSize,
    y: -pivotVox.y * voxelSize,
    z: -pivotVox.z * voxelSize,
  };
  const grp = buildVoxelMeshGroup(vol, voxelSize, originOffset, mats);
  const stats = grp.userData?.voxelStats || { solidQuads: 0, emissiveQuads: 0 };
  let solidGeometry = null;
  let emissiveGeometry = null;
  for (const ch of grp.children) {
    if (ch.name === 'voxel_solid') {
      if (stats.solidQuads > 0) solidGeometry = ch.geometry;
      else ch.geometry?.dispose?.();
    } else if (ch.name === 'voxel_emissive') {
      if (stats.emissiveQuads > 0) emissiveGeometry = ch.geometry;
      else ch.geometry?.dispose?.();
    }
  }
  const tpl = {
    cacheKey: fullKey,
    voxelSize,
    solidGeometry,
    emissiveGeometry,
    hasSolid: Boolean(solidGeometry && stats.solidQuads > 0),
    hasEmissive: Boolean(emissiveGeometry && stats.emissiveQuads > 0),
    stats,
  };
  UTILITY_BEAST_PART_CACHE.set(fullKey, tpl);
  return tpl;
}

function instantiateBeastPart(name, x, y, z, tpl, mats) {
  const m = getEnhancedSkyAndMountMaterials(mats);
  const pivot = new THREE.Group();
  pivot.name = name;
  pivot.position.set(x, y, z);
  if (tpl && tpl.hasSolid && tpl.solidGeometry) {
    const sm = new THREE.Mesh(tpl.solidGeometry, m.pbrMaterial);
    sm.name = `${name}_solid`;
    sm.castShadow = true;
    sm.receiveShadow = true;
    pivot.add(sm);
  }
  if (tpl && tpl.hasEmissive && tpl.emissiveGeometry) {
    const em = new THREE.Mesh(tpl.emissiveGeometry, m.emissiveMaterial);
    em.name = `${name}_emissive`;
    pivot.add(em);
  }
  return pivot;
}

let SHARED_TRANSLUCENT_SLIME_GEL_MAT = null;
function getSharedTranslucentSlimeGelMaterial() {
  if (!SHARED_TRANSLUCENT_SLIME_GEL_MAT) {
    SHARED_TRANSLUCENT_SLIME_GEL_MAT = createVoxelPBRMaterial({ roughness: 0.14 });
    SHARED_TRANSLUCENT_SLIME_GEL_MAT.transparent = true;
    SHARED_TRANSLUCENT_SLIME_GEL_MAT.opacity = 0.74;
    SHARED_TRANSLUCENT_SLIME_GEL_MAT.depthWrite = false;
  }
  return SHARED_TRANSLUCENT_SLIME_GEL_MAT;
}

function instantiateTranslucentGelPart(name, x, y, z, tpl, mats) {
  const m = getEnhancedSkyAndMountMaterials(mats);
  const gelMat = getSharedTranslucentSlimeGelMaterial();
  const pivot = new THREE.Group();
  pivot.name = name;
  pivot.position.set(x, y, z);
  if (tpl && tpl.hasSolid && tpl.solidGeometry) {
    const sm = new THREE.Mesh(tpl.solidGeometry, gelMat);
    sm.name = `${name}_translucent_gel`;
    sm.castShadow = true;
    sm.receiveShadow = true;
    sm.renderOrder = 2;
    pivot.add(sm);
  }
  if (tpl && tpl.hasEmissive && tpl.emissiveGeometry) {
    const em = new THREE.Mesh(tpl.emissiveGeometry, m.emissiveMaterial);
    em.name = `${name}_emissive`;
    em.renderOrder = 3;
    pivot.add(em);
  }
  return pivot;
}

function paintEllipsoidVox(vol, cx, cy, cz, rx, ry, rz, colOrFn, matFlag = MAT_MATTE) {
  const minX = Math.max(0, Math.floor(cx - rx));
  const maxX = Math.min(vol.sx - 1, Math.ceil(cx + rx));
  const minY = Math.max(0, Math.floor(cy - ry));
  const maxY = Math.min(vol.sy - 1, Math.ceil(cy + ry));
  const minZ = Math.max(0, Math.floor(cz - rz));
  const maxZ = Math.min(vol.sz - 1, Math.ceil(cz + rz));
  const invRx = 1.0 / Math.max(0.3, rx);
  const invRy = 1.0 / Math.max(0.3, ry);
  const invRz = 1.0 / Math.max(0.3, rz);
  const isFn = typeof colOrFn === 'function';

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
          vol.set(x, y, z, isFn ? colOrFn(x, y, z) : colOrFn, matFlag);
        }
      }
    }
  }
}

function paintTriangleVox(vol, ax, ay, az, bx, by, bz, cx, cy, cz, colOrFn, matFlag = MAT_MATTE) {
  const stepsU = Math.max(8, Math.ceil(Math.hypot(bx - ax, by - ay, bz - az) * 1.45));
  const stepsV0 = Math.max(8, Math.ceil(Math.hypot(cx - ax, cy - ay, cz - az) * 1.45));
  const isFn = typeof colOrFn === 'function';
  for (let iu = 0; iu <= stepsU; iu++) {
    const u = iu / stepsU;
    const maxV = Math.max(1, Math.ceil((1 - u) * stepsV0));
    for (let iv = 0; iv <= maxV; iv++) {
      const v = (1 - u) * (iv / maxV);
      const w = 1 - u - v;
      const px = Math.round(ax * u + bx * v + cx * w);
      const py = Math.round(ay * u + by * v + cy * w);
      const pz = Math.round(az * u + bz * v + cz * w);
      if (vol.inBounds(px, py, pz) && vol.get(px, py, pz) === 0) {
        vol.set(px, py, pz, isFn ? colOrFn(px, py, pz) : colOrFn, matFlag);
      }
    }
  }
}

function sculptErgonomicSaddleVox(vol, cx, seatY, seatZ, tack, halfW = 4, breastZ = 38) {
  // Quilted saddle blanket with regional trim
  for (let z = seatZ - 6; z <= seatZ + 6; z++) {
    for (let x = cx - halfW - 1; x <= cx + halfW + 1; x++) {
      const isEdge = z === seatZ - 6 || z === seatZ + 6 || Math.abs(x - cx) === halfW + 1;
      const drop = Math.abs(x - cx) >= halfW ? 2 : 0;
      vol.set(
        x,
        seatY - 1 - drop,
        z,
        isEdge ? tack.metalHex : tack.clothPrimary,
        isEdge ? MAT_METAL : MAT_MATTE
      );
    }
  }
  // Recessed leather seat pan, pommel horn, and notched rear cantle (zero cape clip)
  vol.box(cx - halfW + 1, seatY, seatZ - 4, cx + halfW - 1, seatY, seatZ + 4, tack.leatherDark, MAT_MATTE);
  vol.box(cx - 2, seatY + 1, seatZ + 4, cx + 2, seatY + 2, seatZ + 5, tack.leatherMid, MAT_MATTE);
  vol.set(cx, seatY + 2, seatZ + 5, tack.metalHex, MAT_METAL);
  // Notched split cantle
  vol.box(cx - halfW + 1, seatY + 1, seatZ - 5, cx - 2, seatY + 2, seatZ - 4, tack.leatherMid, MAT_MATTE);
  vol.box(cx + 2, seatY + 1, seatZ - 5, cx + halfW - 1, seatY + 2, seatZ - 4, tack.leatherMid, MAT_MATTE);
  // Stirrup straps & metal stirrup irons
  for (const side of [-1, 1]) {
    const sx = cx + side * (halfW + 1);
    vol.box(sx, seatY - 8, seatZ, sx, seatY - 2, seatZ, tack.leatherDark, MAT_MATTE);
    vol.box(sx, seatY - 10, seatZ - 1, sx, seatY - 9, seatZ + 1, tack.metalHex, MAT_METAL);
  }
  // Breastcollar strap with central metallic medallion
  if (breastZ > seatZ + 5) {
    paintCapsuleVox(vol, cx - halfW - 1, seatY - 3, seatZ + 4, cx, seatY - 5, breastZ, 0.75, 0.85, tack.leatherDark, MAT_MATTE);
    paintCapsuleVox(vol, cx + halfW + 1, seatY - 3, seatZ + 4, cx, seatY - 5, breastZ, 0.75, 0.85, tack.leatherDark, MAT_MATTE);
    vol.set(cx, seatY - 5, Math.min(vol.sz - 2, Math.round(breastZ + 1)), tack.metalHex, MAT_METAL);
  }
}

function sculptThreeStageFeatheredWings(cachePrefix, vs, innerSpanVox, outerSpanVox, wingPal) {
  const buildSide = (isLeft) => {
    const dir = isLeft ? -1 : 1;
    const isx = innerSpanVox + 4;
    const innerVol = new MicroVoxelVolume(isx, 14, 20);
    const iRootX = isLeft ? isx - 2 : 1;
    const iElbowX = iRootX + dir * innerSpanVox;

    const covertFn = (x, y, z) => pickDither(x, y, z, wingPal.covertA, wingPal.covertB);
    const secFn = (x, y, z) => pickDither(x, y, z, wingPal.secondaryA, wingPal.secondaryB);
    const primFn = (x, y, z) => pickDither(x, y, z, wingPal.primaryA, wingPal.primaryB);

    // Stage 1: Scapular humerus & gilded/feathered leading-edge covert ridge
    paintCapsuleVox(innerVol, iRootX, 8, 15, iElbowX, 9, 16, 1.55, 1.25, covertFn, MAT_MATTE);
    if (wingPal.armorTrimHex) {
      paintCapsuleVox(innerVol, iRootX + dir * 2, 9.4, 16.2, iRootX + dir * Math.round(innerSpanVox * 0.65), 9.8, 16.8, 0.75, 0.6, wingPal.armorTrimHex, MAT_METAL);
    }

    // Stage 2: Tiered secondary flight feathers & upper coverts (kept outboard of rider knee clearance)
    for (let s = 2; s <= innerSpanVox; s++) {
      const fx = iRootX + dir * s;
      const frac = s / innerSpanVox;
      const covertEndZ = Math.max(4, Math.round(15 - (3.2 + frac * 5.2)));
      paintCapsuleVox(innerVol, fx, 8, 15, fx, 7, covertEndZ, 1.0, 0.78, covertFn, MAT_MATTE);
      if (s >= 7) {
        const secEndZ = Math.max(1, Math.round(15 - (6.0 + frac * 8.2 - (s & 1))));
        paintCapsuleVox(innerVol, fx, 7, covertEndZ + 1, fx, 5.6, secEndZ, 0.9, 0.62, secFn, MAT_MATTE);
      }
    }

    // Stage 3: Carpal wrist & 9 swept primary flight feathers
    const osx = outerSpanVox + 4;
    const outerVol = new MicroVoxelVolume(osx, 13, 21);
    const oRootX = isLeft ? osx - 2 : 1;
    const oTipX = oRootX + dir * outerSpanVox;
    paintCapsuleVox(outerVol, oRootX, 8, 16, oTipX, 8, 11, 1.25, 0.75, covertFn, MAT_MATTE);

    const numPrim = 9;
    for (let p = 0; p < numPrim; p++) {
      const pt = p / (numPrim - 1);
      const sx0 = oRootX + dir * Math.round(pt * outerSpanVox * 0.42);
      const sz0 = Math.round(16 - pt * 2.0);
      const ex1 = oRootX + dir * Math.max(3, Math.round(outerSpanVox * (1.0 - pt * 0.36)));
      const ez1 = Math.max(1, Math.round(11 - pt * 9.5));
      const ey1 = Math.round(8 - pt * 1.8);
      paintCapsuleVox(outerVol, sx0, 8, sz0, ex1, ey1, ez1, 0.96, 0.62, primFn, MAT_MATTE);
      if (wingPal.emissiveTipHex) {
        const gx = Math.round(sx0 * 0.3 + ex1 * 0.7);
        const gz = Math.round(sz0 * 0.3 + ez1 * 0.7);
        paintCapsuleVox(outerVol, gx, ey1, gz, ex1, ey1, ez1, 0.72, 0.55, wingPal.emissiveTipHex, MAT_EMISSIVE);
      }
    }

    return {
      innerTpl: buildCachedBeastPart(`${cachePrefix}_${isLeft ? 'wInL' : 'wInR'}`, vs, { x: iRootX, y: 8, z: 15 }, () => innerVol),
      outerTpl: buildCachedBeastPart(`${cachePrefix}_${isLeft ? 'wOutL' : 'wOutR'}`, vs, { x: oRootX, y: 8, z: 16 }, () => outerVol),
      elbowOffset: { x: dir * innerSpanVox * vs, y: 1.0 * vs, z: 1.0 * vs },
      tipOffset: { x: dir * outerSpanVox * vs, y: 0, z: -5.0 * vs },
    };
  };

  return { left: buildSide(true), right: buildSide(false) };
}

function sculptFrostSpurBatWings(cachePrefix, vs, innerSpanVox, outerSpanVox, wingPal) {
  const buildSide = (isLeft) => {
    const dir = isLeft ? -1 : 1;
    const isx = innerSpanVox + 4;
    const innerVol = new MicroVoxelVolume(isx, 14, 20);
    const iRootX = isLeft ? isx - 2 : 1;
    const clearX = iRootX + dir * Math.min(innerSpanVox - 3, 9);
    const midX = iRootX + dir * Math.round(innerSpanVox * 0.72);
    const iTipX = iRootX + dir * innerSpanVox;

    const sparFn = (x, y, z) => pickDither(x, y, z, wingPal.sparA, wingPal.sparB);
    const memFn = (x, y, z) => pickDither(x, y, z, wingPal.memA, wingPal.memB);

    paintCapsuleVox(innerVol, iRootX, 8, 14, clearX, 8, 14, 1.55, 1.35, sparFn, MAT_MATTE);
    paintCapsuleVox(innerVol, clearX, 8, 14, iTipX, 9, 16, 1.35, 1.15, sparFn, MAT_MATTE);
    // Shoulder bone spur
    paintCapsuleVox(innerVol, clearX, 8.5, 14.5, clearX + dir * 2, 11.5, 17.5, 0.95, 0.52, wingPal.spurHex, MAT_EMISSIVE);

    paintTriangleVox(innerVol, iRootX, 8, 14, clearX, 8, 14, clearX, 7, 12, memFn, MAT_MATTE);
    paintTriangleVox(innerVol, clearX, 8, 14, clearX, 7, 12, midX, 5, 2, memFn, MAT_MATTE);
    paintTriangleVox(innerVol, clearX, 8, 14, midX, 5, 2, iTipX, 9, 16, memFn, MAT_MATTE);
    paintTriangleVox(innerVol, midX, 5, 2, iTipX, 9, 16, iTipX, 6, 4, memFn, MAT_MATTE);

    const osx = outerSpanVox + 4;
    const outerVol = new MicroVoxelVolume(osx, 14, 21);
    const oRootX = isLeft ? osx - 2 : 1;
    const oTipX = oRootX + dir * outerSpanVox;

    // Prominent carpal frost bone-spur claw
    paintCapsuleVox(outerVol, oRootX, 9, 16, oRootX + dir * 3, 12, 19, 1.1, 0.55, wingPal.spurHex, MAT_EMISSIVE);

    const f1 = { x: oTipX, y: 9, z: 12 };
    const f2 = { x: oRootX + dir * Math.round(outerSpanVox * 0.82), y: 7, z: 4 };
    const f3 = { x: oRootX + dir * Math.round(outerSpanVox * 0.50), y: 6, z: 2 };
    const f4 = { x: oRootX + dir * Math.round(outerSpanVox * 0.20), y: 6, z: 3 };

    for (const fg of [f1, f2, f3, f4]) {
      paintCapsuleVox(outerVol, oRootX, 9, 16, fg.x, fg.y, fg.z, 1.05, 0.6, sparFn, MAT_MATTE);
      outerVol.set(Math.round(fg.x), Math.round(fg.y), Math.round(fg.z), wingPal.spurHex, MAT_EMISSIVE);
    }
    paintTriangleVox(outerVol, oRootX, 9, 16, f1.x, f1.y, f1.z, f2.x, f2.y, f2.z, memFn, MAT_MATTE);
    paintTriangleVox(outerVol, oRootX, 9, 16, f2.x, f2.y, f2.z, f3.x, f3.y, f3.z, memFn, MAT_MATTE);
    paintTriangleVox(outerVol, oRootX, 9, 16, f3.x, f3.y, f3.z, f4.x, f4.y, f4.z, memFn, MAT_MATTE);

    return {
      innerTpl: buildCachedBeastPart(`${cachePrefix}_${isLeft ? 'bInL' : 'bInR'}`, vs, { x: iRootX, y: 8, z: 14 }, () => innerVol),
      outerTpl: buildCachedBeastPart(`${cachePrefix}_${isLeft ? 'bOutL' : 'bOutR'}`, vs, { x: oRootX, y: 9, z: 16 }, () => outerVol),
      elbowOffset: { x: dir * innerSpanVox * vs, y: 1.0 * vs, z: 2.0 * vs },
      tipOffset: { x: dir * outerSpanVox * vs, y: 0, z: -4.0 * vs },
    };
  };

  return { left: buildSide(true), right: buildSide(false) };
}

/* ----------------------------------------------------------------------------
 * 7B. Base Class `MountAndUtilityBeastArchetypeBase`
 * -------------------------------------------------------------------------- */

export class MountAndUtilityBeastArchetypeBase {
  constructor(config = {}) {
    this.archetypeId = String(config.archetypeId || 'utility_beast_base');
    this.className = this.constructor.name;
    this.nameZh = String(config.nameZh || '交通役畜');
    this.nameEn = String(config.nameEn || 'Utility Transport Beast');
    this.utilityRole = String(config.utilityRole || MOUNT_UTILITY_ROLES.HIGHWAY_COURIER);
    this.category = String(config.category || 'terrestrial');
    this.voxelSizeMeters = Number(config.voxelSizeMeters ?? UTILITY_BEAST_VOXEL_SIZE);

    this.canFly = Boolean(config.canFly);
    this.canGlideJump = Boolean(config.canGlideJump);
    this.canBePackCompanion = Boolean(config.canBePackCompanion);
    this.wingspanMeters = Number(config.wingspanMeters ?? 0);

    this.trotSpeedMultiplier = Number(config.trotSpeedMultiplier ?? 1.85);
    this.gallopSpeedMultiplier = Number(config.gallopSpeedMultiplier ?? 2.55);
    this.airCruiseMultiplier = Number(config.airCruiseMultiplier ?? 0);
    this.climbSpeed = Number(config.climbSpeed ?? 0);
    this.diveSpeed = Number(config.diveSpeed ?? 0);
    this.maxAltitudeAgl = Number(config.maxAltitudeAgl ?? (this.canFly ? MAX_FLIGHT_ALTITUDE_AGL : 0));
    this.steepSlopeClimbDeg = Number(config.steepSlopeClimbDeg ?? 46);
    this.turnRateRad = Number(config.turnRateRad ?? 5.6);

    // Practical gameplay & ecological utility attributes
    this.carryWeightBonusKg = Number(config.carryWeightBonusKg ?? 0);
    this.tradeProfitBonusPct = Number(config.tradeProfitBonusPct ?? 0);
    this.gatheringHaulMultiplier = Number(config.gatheringHaulMultiplier ?? 1.0);
    this.campCookwareAndSupplies = Boolean(config.campCookwareAndSupplies);
    this.ignoresSlopePenalty = Boolean(config.ignoresSlopePenalty);
    this.ignoresMudPenalty = Boolean(config.ignoresMudPenalty);
    this.zeroPlateauWildernessFatigue = Boolean(config.zeroPlateauWildernessFatigue);
    this.blizzardColdImmune = Boolean(config.blizzardColdImmune);
    this.volcanicLavaImmune = Boolean(config.volcanicLavaImmune);
    this.extremeThermalAndColdImmune = Boolean(config.extremeThermalAndColdImmune);
    this.intimidatesLowTierHostiles = Boolean(config.intimidatesLowTierHostiles);
    this.waterSurfaceSkimming = Boolean(config.waterSurfaceSkimming);
    this.zeroWildlifeDisturbance = Boolean(config.zeroWildlifeDisturbance);
    this.creekObstacleVault = Boolean(config.creekObstacleVault);
    this.canPullHeavyWagon = Boolean(config.canPullHeavyWagon);
    this.homesteadPlowMultiplier = Number(config.homesteadPlowMultiplier ?? 1.0);
    this.combatOpeningBuff = config.combatOpeningBuff ? Object.freeze({ ...config.combatOpeningBuff }) : null;
    this.poisonAcidSwampImmune = Boolean(config.poisonAcidSwampImmune);
    this.fallDamageReductionPct = Number(config.fallDamageReductionPct ?? (this.canFly ? 100 : 0));
    this.elasticBounceJumpHeightM = Number(config.elasticBounceJumpHeightM ?? 0);
    this.filtersSewageToPureWater = Boolean(config.filtersSewageToPureWater);
    this.eclipseMiasmaAndLabyrinthImmune = Boolean(config.eclipseMiasmaAndLabyrinthImmune);
    this.labyrinthSubterraneanCapable = Boolean(config.labyrinthSubterraneanCapable);
    this.thermalDashGlideCeilingM = Number(config.thermalDashGlideCeilingM ?? (this.canFly ? this.maxAltitudeAgl : 0));

    // Rider zero-clipping posture calibration
    this.saddleStraddleRad = Number(config.saddleStraddleRad ?? 0.61);
    this.riderPelvisClearance = Number(config.riderPelvisClearance ?? 0.152);
    this.riderHipAbduction = Number(config.riderHipAbduction ?? 0.042);
    this.riderKneeBendRad = Number(config.riderKneeBendRad ?? -0.24);
    this.riderTorsoLeanRad = Number(config.riderTorsoLeanRad ?? 0.052);
    this.riderSeatOffset = Object.freeze(
      config.riderSeatOffset || { x: 0, y: this.riderPelvisClearance, z: -0.030 }
    );
    this.wingFlapProfile = config.wingFlapProfile ? Object.freeze({ ...config.wingFlapProfile }) : null;

    this.particleStyle = String(config.particleStyle || 'dust');
    this.ribbonColorHex = Number(config.ribbonColorHex ?? 0xfef3c7);
    this.unlockMethod = String(config.unlockMethod || 'starter_default');
    this.unlockCostGold = Number(config.unlockCostGold ?? 0);
    this.requiredGuildRank = String(config.requiredGuildRank || 'BRONZE');
    this.requiredTamingPoints = Number(config.requiredTamingPoints ?? 0);
    this.favoriteFeedId = String(config.favoriteFeedId || 'feed_sweet_clover_hay');
    this.specialtyTitleZh = String(config.specialtyTitleZh || '行旅骑乘专精');
    this.loreZh = String(config.loreZh || '');

    this.coatVariants = Object.freeze(
      (config.coatVariants && config.coatVariants.length > 0
        ? config.coatVariants
        : [
            {
              id: 'default_coat',
              nameZh: '标准毛色',
              coatA: 0x8c3b19,
              coatB: 0x783012,
              belly: 0x5c240e,
              mane: 0x24120b,
              accent: 0xf8fafc,
            },
          ]
      ).map((v) => Object.freeze({ ...v }))
    );
  }

  toCatalogEntry() {
    return Object.freeze({
      id: this.archetypeId,
      archetypeClassName: this.className,
      nameZh: this.nameZh,
      nameEn: this.nameEn,
      utilityRole: this.utilityRole,
      specialtyTitleZh: this.specialtyTitleZh,
      category: this.category,
      voxelSizeMeters: this.voxelSizeMeters,
      canFly: this.canFly,
      canGlideJump: this.canGlideJump,
      canBePackCompanion: this.canBePackCompanion,
      wingspanMeters: this.wingspanMeters,
      trotSpeedMultiplier: this.trotSpeedMultiplier,
      gallopSpeedMultiplier: this.gallopSpeedMultiplier,
      airCruiseMultiplier: this.airCruiseMultiplier,
      climbSpeed: this.climbSpeed,
      diveSpeed: this.diveSpeed,
      maxAltitudeAgl: this.maxAltitudeAgl,
      steepSlopeClimbDeg: this.steepSlopeClimbDeg,
      turnRateRad: this.turnRateRad,
      carryWeightBonusKg: this.carryWeightBonusKg,
      tradeProfitBonusPct: this.tradeProfitBonusPct,
      gatheringHaulMultiplier: this.gatheringHaulMultiplier,
      campCookwareAndSupplies: this.campCookwareAndSupplies,
      ignoresSlopePenalty: this.ignoresSlopePenalty,
      ignoresMudPenalty: this.ignoresMudPenalty,
      zeroPlateauWildernessFatigue: this.zeroPlateauWildernessFatigue,
      blizzardColdImmune: this.blizzardColdImmune,
      volcanicLavaImmune: this.volcanicLavaImmune,
      extremeThermalAndColdImmune: this.extremeThermalAndColdImmune,
      intimidatesLowTierHostiles: this.intimidatesLowTierHostiles,
      waterSurfaceSkimming: this.waterSurfaceSkimming,
      zeroWildlifeDisturbance: this.zeroWildlifeDisturbance,
      creekObstacleVault: this.creekObstacleVault,
      canPullHeavyWagon: this.canPullHeavyWagon,
      homesteadPlowMultiplier: this.homesteadPlowMultiplier,
      combatOpeningBuff: this.combatOpeningBuff,
      poisonAcidSwampImmune: this.poisonAcidSwampImmune,
      fallDamageReductionPct: this.fallDamageReductionPct,
      elasticBounceJumpHeightM: this.elasticBounceJumpHeightM,
      filtersSewageToPureWater: this.filtersSewageToPureWater,
      eclipseMiasmaAndLabyrinthImmune: this.eclipseMiasmaAndLabyrinthImmune,
      labyrinthSubterraneanCapable: this.labyrinthSubterraneanCapable,
      thermalDashGlideCeilingM: this.thermalDashGlideCeilingM,
      saddleStraddleRad: this.saddleStraddleRad,
      riderPelvisClearance: this.riderPelvisClearance,
      riderHipAbduction: this.riderHipAbduction,
      riderKneeBendRad: this.riderKneeBendRad,
      riderTorsoLeanRad: this.riderTorsoLeanRad,
      riderSeatOffset: this.riderSeatOffset,
      wingFlapProfile: this.wingFlapProfile,
      particleStyle: this.particleStyle,
      ribbonColorHex: this.ribbonColorHex,
      unlockMethod: this.unlockMethod,
      unlockCostGold: this.unlockCostGold,
      requiredGuildRank: this.requiredGuildRank,
      requiredTamingPoints: this.requiredTamingPoints,
      favoriteFeedId: this.favoriteFeedId,
      coatVariants: this.coatVariants,
      loreZh: this.loreZh,
      isUtilityBeastArchetype: true,
    });
  }

  /**
   * Generates deterministic individual randomness for coat markings, 0.90x ~ 1.12x stature scale,
   * ear/horn micro-proportions, and saddle/harness colorway from a seed or explicit options.
   */
  generateIndividualProfile(optionsOrSeed = {}) {
    const opts =
      typeof optionsOrSeed === 'string' || typeof optionsOrSeed === 'number'
        ? { seed: optionsOrSeed }
        : optionsOrSeed || {};
    const seedStr = String(
      opts.individualId ?? opts.seed ?? `${this.archetypeId}::default_individual`
    );
    const rng = new SeededRNG(`mount_individual_v15::${this.archetypeId}::${seedStr}`);

    let coatVariant = null;
    if (opts.coatVariantId) {
      coatVariant = this.coatVariants.find((v) => v.id === opts.coatVariantId) || null;
    }
    if (!coatVariant) {
      const idx = Math.floor(rng.next() * this.coatVariants.length) % this.coatVariants.length;
      coatVariant = this.coatVariants[idx];
    }

    let tackPalette = null;
    if (opts.tackPaletteId && MOUNT_TACK_PALETTES[opts.tackPaletteId]) {
      tackPalette = MOUNT_TACK_PALETTES[opts.tackPaletteId];
    }
    if (!tackPalette) {
      const tidx = Math.floor(rng.next() * TACK_PALETTE_LIST.length) % TACK_PALETTE_LIST.length;
      tackPalette = TACK_PALETTE_LIST[tidx];
    }

    const rawStature =
      typeof opts.statureScale === 'number' && Number.isFinite(opts.statureScale)
        ? opts.statureScale
        : rng.range(0.90, 1.12);
    const statureScale = Math.round(clamp(rawStature, 0.90, 1.12) * 1000) / 1000;
    const buildGirthScale = Math.round(clamp(statureScale * rng.range(0.97, 1.04), 0.88, 1.15) * 1000) / 1000;
    const earLengthScale = Math.round(rng.range(0.94, 1.10) * 1000) / 1000;
    const hornOrAntlerScale = Math.round(rng.range(0.93, 1.12) * 1000) / 1000;
    const hasBlazeStar = coatVariant.hasBlaze !== undefined ? Boolean(coatVariant.hasBlaze) : rng.next() < 0.65;
    const hasWhiteSocks = coatVariant.hasSocks !== undefined ? Boolean(coatVariant.hasSocks) : rng.next() < 0.45;

    return Object.freeze({
      seed: seedStr,
      archetypeId: this.archetypeId,
      coatVariantId: coatVariant.id,
      coatNameZh: coatVariant.nameZh,
      coatVariant,
      tackPaletteId: tackPalette.id,
      tackNameZh: tackPalette.nameZh,
      tackPalette,
      statureScale,
      buildGirthScale,
      earLengthScale,
      hornOrAntlerScale,
      hasBlazeStar,
      hasWhiteSocks,
    });
  }

  sculptPartsBundle(vs, profile) {
    throw new Error(`${this.className}.sculptPartsBundle() must be implemented by subclass`);
  }

  buildThreeRig(options = {}) {
    const vs = Number(options.voxelSize ?? this.voxelSizeMeters ?? UTILITY_BEAST_VOXEL_SIZE);
    const mats = getEnhancedSkyAndMountMaterials(options.materials);
    const profile = options.individualProfile || this.generateIndividualProfile(options);
    const catalogEntry = MOUNT_CATALOG[this.archetypeId] || this.toCatalogEntry();

    const bundle = this.sculptPartsBundle(vs, profile);
    const L = bundle.layout;

    const root = new THREE.Group();
    root.name = `MountRig3D_${this.archetypeId}`;

    const attitudePivot = new THREE.Group();
    attitudePivot.name = 'mountAttitudePivot';
    attitudePivot.scale.set(profile.buildGirthScale, profile.statureScale, profile.statureScale);
    root.add(attitudePivot);

    const bodyGroup = instantiateBeastPart('bodyGroup', 0, L.bodyY, 0, bundle.body, mats);
    attitudePivot.add(bodyGroup);

    let slimeCorePivot = null;
    if (bundle.slimeCore && L.slimeCorePos) {
      slimeCorePivot = instantiateBeastPart(
        'slimeCorePivot',
        L.slimeCorePos.x,
        L.slimeCorePos.y,
        L.slimeCorePos.z,
        bundle.slimeCore,
        mats
      );
      attitudePivot.add(slimeCorePivot);
    }

    let slimeGelOuterPivot = null;
    if (bundle.slimeGelOuter && L.slimeGelOuterPos) {
      slimeGelOuterPivot = instantiateTranslucentGelPart(
        'slimeGelOuterPivot',
        L.slimeGelOuterPos.x,
        L.slimeGelOuterPos.y,
        L.slimeGelOuterPos.z,
        bundle.slimeGelOuter,
        mats
      );
      attitudePivot.add(slimeGelOuterPivot);
    }

    // Optional cargo panniers, crates, brass neck-bell & warm horse-lantern
    let packCargoPivot = null;
    if (bundle.packCargo && L.packCargoOffset) {
      packCargoPivot = instantiateBeastPart(
        'packCargoPivot',
        L.packCargoOffset.x,
        L.packCargoOffset.y,
        L.packCargoOffset.z,
        bundle.packCargo,
        mats
      );
      bodyGroup.add(packCargoPivot);
    }

    let lanternPivot = null;
    if (bundle.lantern && L.lanternOffset) {
      lanternPivot = instantiateBeastPart(
        'lanternPivot',
        L.lanternOffset.x,
        L.lanternOffset.y,
        L.lanternOffset.z,
        bundle.lantern,
        mats
      );
      (packCargoPivot || bodyGroup).add(lanternPivot);
    }

    const saddleAnchor = new THREE.Group();
    saddleAnchor.name = 'saddleAnchor';
    saddleAnchor.position.set(L.saddlePos.x, L.saddlePos.y, L.saddlePos.z);
    // Inverse-scale rider attachment so hero keeps 1.0x human proportions even on 0.90x ~ 1.12x mounts
    saddleAnchor.scale.set(
      1.0 / profile.buildGirthScale,
      1.0 / profile.statureScale,
      1.0 / profile.statureScale
    );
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

    const headPivot = instantiateBeastPart('headPivot', L.headPos.x, L.headPos.y, L.headPos.z, bundle.head, mats);
    attitudePivot.add(headPivot);

    let jawPivot = null;
    if (bundle.jaw && L.jawOffset) {
      jawPivot = instantiateBeastPart('jawPivot', L.jawOffset.x, L.jawOffset.y, L.jawOffset.z, bundle.jaw, mats);
      headPivot.add(jawPivot);
    }

    let earLPivot = null;
    let earRPivot = null;
    if (bundle.earL && bundle.earR && L.earLOffset && L.earROffset) {
      earLPivot = instantiateBeastPart('earLPivot', L.earLOffset.x, L.earLOffset.y, L.earLOffset.z, bundle.earL, mats);
      earRPivot = instantiateBeastPart('earRPivot', L.earROffset.x, L.earROffset.y, L.earROffset.z, bundle.earR, mats);
      earLPivot.scale.y = profile.earLengthScale;
      earRPivot.scale.y = profile.earLengthScale;
      headPivot.add(earLPivot, earRPivot);
    }

    let hornOrAntlerPivot = null;
    if (bundle.hornsOrAntlers && L.hornsOffset) {
      hornOrAntlerPivot = instantiateBeastPart(
        'hornOrAntlerPivot',
        L.hornsOffset.x,
        L.hornsOffset.y,
        L.hornsOffset.z,
        bundle.hornsOrAntlers,
        mats
      );
      hornOrAntlerPivot.scale.setScalar(profile.hornOrAntlerScale);
      headPivot.add(hornOrAntlerPivot);
    }

    let bellPivot = null;
    if (bundle.neckBell && L.bellOffset) {
      bellPivot = instantiateBeastPart('bellPivot', L.bellOffset.x, L.bellOffset.y, L.bellOffset.z, bundle.neckBell, mats);
      headPivot.add(bellPivot);
    }

    const bridleBitL = new THREE.Object3D();
    bridleBitL.name = 'bridleBitL';
    bridleBitL.position.set(-2.3 * vs, L.bridleLocal.y, L.bridleLocal.z);
    headPivot.add(bridleBitL);

    const bridleBitR = new THREE.Object3D();
    bridleBitR.name = 'bridleBitR';
    bridleBitR.position.set(2.3 * vs, L.bridleLocal.y, L.bridleLocal.z);
    headPivot.add(bridleBitR);

    const reinsPositions = new Float32Array(10 * 3);
    const reinsGeom = new THREE.BufferGeometry();
    reinsGeom.setAttribute('position', new THREE.BufferAttribute(reinsPositions, 3));
    const reinsMat = new THREE.LineBasicMaterial({ color: profile.tackPalette.leatherDark });
    const reinsLines = new THREE.LineSegments(reinsGeom, reinsMat);
    reinsLines.name = 'leatherReins3D';
    reinsLines.frustumCulled = false;
    reinsLines.visible = !options.isPackCompanion;
    attitudePivot.add(reinsLines);

    const tailPivot = instantiateBeastPart('tailPivot', L.tailPos.x, L.tailPos.y, L.tailPos.z, bundle.tail, mats);
    attitudePivot.add(tailPivot);

    let limbFL = null;
    let limbFR = null;
    if (bundle.limbFront && L.flPos && L.frPos) {
      limbFL = instantiateBeastPart('limbFL', L.flPos.x, L.flPos.y, L.flPos.z, bundle.limbFront, mats);
      limbFR = instantiateBeastPart('limbFR', L.frPos.x, L.frPos.y, L.frPos.z, bundle.limbFront, mats);
      attitudePivot.add(limbFL, limbFR);
    }

    const limbBL = instantiateBeastPart('limbBL', L.blPos.x, L.blPos.y, L.blPos.z, bundle.limbRear, mats);
    const limbBR = instantiateBeastPart('limbBR', L.brPos.x, L.brPos.y, L.brPos.z, bundle.limbRear, mats);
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

      wingLPivot = instantiateBeastPart('wingLPivot', L.wingLPos.x, L.wingLPos.y, L.wingLPos.z, wL.innerTpl, mats);
      wingLOuterPivot = instantiateBeastPart(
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

      wingRPivot = instantiateBeastPart('wingRPivot', L.wingRPos.x, L.wingRPos.y, L.wingRPos.z, wR.innerTpl, mats);
      wingROuterPivot = instantiateBeastPart(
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

    const phaseHash = hash3i(
      profile.seed.length,
      profile.seed.charCodeAt(0) || 17,
      profile.seed.charCodeAt(profile.seed.length - 1) || 53
    );

    const rig = {
      mountId: this.archetypeId,
      archetype: this,
      individualProfile: profile,
      catalogEntry,
      rigType: bundle.rigType || 'quadruped',
      hasWings: Boolean(bundle.hasWings),
      isFlutterWing: false,
      isPackCompanion: Boolean(options.isPackCompanion),
      voxelSize: vs,
      riderSeatOffset: catalogEntry.riderSeatOffset,
      root,
      attitudePivot,
      bodyGroup,
      slimeCorePivot,
      slimeGelOuterPivot,
      packCargoPivot,
      lanternPivot,
      bellPivot,
      earLPivot,
      earRPivot,
      hornOrAntlerPivot,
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
      animPhase: (phaseHash & 1023) * 0.013,
      currentWingMode: WING_ANIM_MODES.FOLDED,
      gaitBounceY: 0,
      gaitPitchOsc: 0,
      wingStrokePhase: 0,
      idleGrazeBlend: 0,
      _tmpBitL: new THREE.Vector3(),
      _tmpBitR: new THREE.Vector3(),
      _tmpHand: new THREE.Vector3(),
    };

    root.attitudePivot = attitudePivot;
    root.bodyGroup = bodyGroup;
    root.slimeCorePivot = slimeCorePivot;
    root.slimeGelOuterPivot = slimeGelOuterPivot;
    root.packCargoPivot = packCargoPivot;
    root.lanternPivot = lanternPivot;
    root.bellPivot = bellPivot;
    root.earLPivot = earLPivot;
    root.earRPivot = earRPivot;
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

    root.userData.mountId = this.archetypeId;
    root.userData.archetypeId = this.archetypeId;
    root.userData.archetypeClassName = this.className;
    root.userData.isMountRig3D = true;
    root.userData.isUtilityBeastRig3D = true;
    root.userData.individualProfile = profile;
    root.userData.statureScale = profile.statureScale;
    root.userData.coatVariantId = profile.coatVariantId;
    root.userData.tackPaletteId = profile.tackPaletteId;
    root.userData.catalogEntry = catalogEntry;
    root.userData.riderSeatOffset = catalogEntry.riderSeatOffset;
    root.userData.rig = rig;
    root.userData.animate = (state, elapsed, dt, telemetry) =>
      animateMount3DRig(root, state, elapsed, dt, telemetry);
    root.userData.faceDirection = (dx, dz, turnSpeed = 8.0, dt = 0.016) => {
      if (Math.abs(dx) < 1e-5 && Math.abs(dz) < 1e-5) return;
      const targetYaw = Math.atan2(dx, dz);
      const diff = normalizeRad(targetYaw - root.rotation.y);
      root.rotation.y += diff * Math.min(1, turnSpeed * dt);
    };
    root.userData.measureSpreadWingspan = () => measureMountSpreadWingspan(root);

    attachCanonicalMountSockets3D(root, {
      mountId: this.archetypeId,
      catalogEntry,
      profile,
      layout: L,
    });
    enhanceMountRigPBRAndAO(root);
    animateMount3DRig(root, 'idle', 0, 0.1, { flightMode: FLIGHT_MODES.GROUNDED });
    return root;
  }

  /**
   * Base road-tier & terrain modifier calculation (overridden/specialized by each of the 10 archetypes).
   */
  computeArchetypeRoadAndTerrainModifiers(ctx) {
    let speedMult = ctx.isSprinting ? this.gallopSpeedMultiplier : this.trotSpeedMultiplier;
    let slopeFactor = 1.0;
    if (ctx.slopeDeg > 18 && !this.ignoresSlopePenalty && !ctx.isAirborne) {
      slopeFactor = clamp(1.0 - ((ctx.slopeDeg - 18) / 42) * 0.34, 0.58, 1.0);
    }
    return {
      effectiveSpeedMultiplier: speedMult * slopeFactor,
      roadTerrainFactor: slopeFactor,
      activeTagZh: this.specialtyTitleZh,
      detailZh: `${ROAD_TIER_LABELS_ZH[ctx.roadTier]}通行`,
    };
  }
}

/* ----------------------------------------------------------------------------
 * 7C. Ten Derived Functional Transport, Pack & Sky Mount Subclasses (0.042m)
 * -------------------------------------------------------------------------- */

/**
 * 1) `TravelHorseArchetype` (`travel_horse` - 轻捷行旅骏马)
 * Specialty: Royal Highway, Wagon Road & Alluvial Plain fastest overland transit (2.15x cruise / 2.92x gallop).
 */
export class TravelHorseArchetype extends MountAndUtilityBeastArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'travel_horse',
      nameZh: '轻捷行旅骏马',
      nameEn: 'Swift Overland Travel Horse',
      utilityRole: MOUNT_UTILITY_ROLES.HIGHWAY_COURIER,
      specialtyTitleZh: '官道与平原疾驰专精',
      category: 'terrestrial',
      trotSpeedMultiplier: 2.15,
      gallopSpeedMultiplier: 2.92,
      steepSlopeClimbDeg: 44,
      turnRateRad: 6.0,
      carryWeightBonusKg: 25,
      particleStyle: 'dust',
      ribbonColorHex: 0xfef3c7,
      unlockMethod: 'starter_default',
      favoriteFeedId: 'feed_honeyed_highland_oats',
      coatVariants: [
        { id: 'bay_white_star', nameZh: '枣红白鼻星纹', coatA: 0x8f3418, coatB: 0x762810, belly: 0x5c1f0c, mane: 0x1c120c, sock: 0x1e1b18, hasBlaze: true, hasSocks: false },
        { id: 'dapple_cyan_grey', nameZh: '青骢连钱斑纹', coatA: 0x94a3b8, coatB: 0xcbd5e1, belly: 0x64748b, mane: 0x334155, sock: 0xe2e8f0, isDapple: true, hasBlaze: true, hasSocks: true },
        { id: 'chestnut_sorrel', nameZh: '栗色金鬃踏雪', coatA: 0xa84b1c, coatB: 0x923c14, belly: 0x7c3110, mane: 0xd99b26, sock: 0xf8fafc, hasBlaze: true, hasSocks: true },
        { id: 'uzi_ebon_blaze', nameZh: '乌骓雪蹄白星', coatA: 0x1e242b, coatB: 0x2b333d, belly: 0x14181f, mane: 0x0f1318, sock: 0xf8fafc, hasBlaze: true, hasSocks: true },
      ],
      loreZh: '四肢修长匀称的轻装行旅骏马，具备枣红、青骢、栗毛、乌骓等毛色与额心白鼻星纹，在皇家官道、商队车路与冲积平原上拥有最高陆地巡航极速。',
      ...config,
    });
  }

  sculptPartsBundle(vs, profile) {
    const cv = profile.coatVariant;
    const tack = profile.tackPalette;
    const key = `travel_horse_${cv.id}_${tack.id}_b${profile.hasBlazeStar ? 1 : 0}_s${profile.hasWhiteSocks ? 1 : 0}`;
    const coatFn = (x, y, z) => {
      if (cv.isDapple && ((hash3i(x >> 1, y >> 1, z >> 1) & 7) === 0)) return 0xf1f5f9;
      return pickDither(x, y, z, cv.coatA, cv.coatB);
    };

    const body = buildCachedBeastPart(`${key}_body`, vs, { x: 12, y: 11, z: 25 }, () => {
      const vol = new MicroVoxelVolume(25, 24, 50);
      paintEllipsoidVox(vol, 12, 11, 25, 5.0, 5.4, 16.0, coatFn, MAT_MATTE);
      paintEllipsoidVox(vol, 12, 12.2, 36, 5.1, 5.3, 6.6, coatFn, MAT_MATTE);
      paintEllipsoidVox(vol, 12, 11.2, 12, 4.9, 4.7, 6.4, coatFn, MAT_MATTE);
      sculptErgonomicSaddleVox(vol, 12, 16, 25, tack, 4, 39);
      // Lightweight courier leather dispatch pouches on rear saddle skirts
      for (const side of [-6, 6]) {
        vol.box(12 + side, 10, 15, 12 + side, 14, 19, tack.leatherMid, MAT_MATTE);
        vol.set(12 + side, 12, 17, tack.metalHex, MAT_METAL);
      }
      return vol;
    });

    const head = buildCachedBeastPart(`${key}_head`, vs, { x: 8, y: 3, z: 4 }, () => {
      const vol = new MicroVoxelVolume(17, 27, 26);
      paintCapsuleVox(vol, 8, 3, 4, 8, 17.5, 12, 3.9, 2.9, coatFn, MAT_MATTE);
      paintCapsuleVox(vol, 8, 17.5, 12, 8, 14.5, 22, 2.9, 1.9, coatFn, MAT_MATTE);
      // Upright thoroughbred ears
      paintCapsuleVox(vol, 6, 19.5, 11, 5.5, 23.8, 11.5, 1.0, 0.5, coatFn, MAT_MATTE);
      paintCapsuleVox(vol, 10, 19.5, 11, 10.5, 23.8, 11.5, 1.0, 0.5, coatFn, MAT_MATTE);
      // White forehead star & nasal blaze stripe
      if (profile.hasBlazeStar) {
        paintCapsuleVox(vol, 8, 18.8, 13.5, 8, 15.8, 21.8, 0.85, 0.62, 0xf8fafc, MAT_MATTE);
      }
      // Bridle straps & brass bit rings
      vol.box(6, 15, 19, 10, 15, 19, tack.leatherDark, MAT_MATTE);
      vol.set(6, 14, 20, tack.metalHex, MAT_METAL);
      vol.set(10, 14, 20, tack.metalHex, MAT_METAL);
      vol.set(5, 17, 14, 0x0f172a, MAT_MATTE);
      vol.set(11, 17, 14, 0x0f172a, MAT_MATTE);
      // Wind-swept mane
      for (let i = 0; i <= 9; i++) {
        const t = i / 9;
        paintCapsuleVox(vol, 8, 5 + t * 13, 2.2 + t * 7.5, 8, 4 + t * 13, -0.5 + t * 7.2, 1.15, 0.65, cv.mane, MAT_MATTE);
      }
      return vol;
    });

    const limb = buildCachedBeastPart(`${key}_limb`, vs, { x: 5, y: 20, z: 5 }, () => {
      const vol = new MicroVoxelVolume(11, 23, 11);
      paintCapsuleVox(vol, 5, 20, 5, 5, 10.5, 5.4, 2.15, 1.45, coatFn, MAT_MATTE);
      const lowerCol = profile.hasWhiteSocks ? 0xf8fafc : cv.sock;
      paintCapsuleVox(vol, 5, 10.5, 5.4, 5, 2.4, 5.1, 1.38, 1.15, lowerCol, MAT_MATTE);
      paintEllipsoidVox(vol, 5, 1.2, 5.4, 1.65, 1.25, 1.9, 0x1e293b, MAT_METAL);
      return vol;
    });

    const tail = buildCachedBeastPart(`${key}_tail`, vs, { x: 5, y: 16, z: 10 }, () => {
      const vol = new MicroVoxelVolume(11, 19, 13);
      paintCapsuleVox(vol, 5, 16, 10, 5, 10, 5.5, 1.6, 2.1, cv.mane, MAT_MATTE);
      paintCapsuleVox(vol, 5, 10, 5.5, 5, 2, 1.8, 2.0, 0.85, cv.mane, MAT_MATTE);
      return vol;
    });

    return {
      rigType: 'quadruped',
      hasWings: false,
      body,
      head,
      limbFront: limb,
      limbRear: limb,
      tail,
      layout: {
        bodyY: 21.0 * vs,
        headPos: { x: 0, y: 25.5 * vs, z: 15.2 * vs },
        bridleLocal: { x: 0, y: 14.0 * vs, z: 20.0 * vs },
        tailPos: { x: 0, y: 20.5 * vs, z: -16.8 * vs },
        flPos: { x: -4.4 * vs, y: 20.0 * vs, z: 13.0 * vs },
        frPos: { x: 4.4 * vs, y: 20.0 * vs, z: 13.0 * vs },
        blPos: { x: -4.6 * vs, y: 20.0 * vs, z: -13.0 * vs },
        brPos: { x: 4.6 * vs, y: 20.0 * vs, z: -13.0 * vs },
        saddlePos: { x: 0, y: 29.8 * vs, z: 0 },
        reinsPos: { x: 0, y: 34.5 * vs, z: 5.8 * vs },
        stirrupLPos: { x: -8.2 * vs, y: 18.5 * vs, z: 1.5 * vs },
        stirrupRPos: { x: 8.2 * vs, y: 18.5 * vs, z: 1.5 * vs },
      },
    };
  }

  computeArchetypeRoadAndTerrainModifiers(ctx) {
    let roadBoost = 1.0;
    let label = '平原轻骑巡航';
    if (ctx.roadTier === ROAD_TIERS.ROYAL_HIGHWAY) {
      roadBoost = ctx.isSprinting ? 1.12 : 1.0; // 2.15x cruise, up to 3.27x highway sprint!
      label = '官道骏马疾驰 +115%';
    } else if (ctx.roadTier === ROAD_TIERS.WAGON_ROAD || ctx.terrainZone === TERRAIN_ZONES.ALLUVIAL_PLAIN) {
      roadBoost = 1.0;
      label = '车路平原快马疾驰 +115%';
    } else if (ctx.terrainZone === TERRAIN_ZONES.MUD_AND_MARSH || ctx.terrainZone === TERRAIN_ZONES.SNOW_MOUNTAIN) {
      roadBoost = 0.74;
      label = '泥雪险途马蹄受阻';
    } else if (ctx.roadTier === ROAD_TIERS.MOUNTAIN_TRAIL || ctx.slopeDeg > 24) {
      roadBoost = 0.84;
      label = '崎岖山径减速慢行';
    }
    const base = ctx.isSprinting ? this.gallopSpeedMultiplier : this.trotSpeedMultiplier;
    const slopePenalty = ctx.slopeDeg > 24 ? clamp(1.0 - (ctx.slopeDeg - 24) * 0.01, 0.70, 1.0) : 1.0;
    const eff = Math.round(base * roadBoost * slopePenalty * 100) / 100;
    return {
      effectiveSpeedMultiplier: eff,
      roadTerrainFactor: Math.round(roadBoost * slopePenalty * 100) / 100,
      activeTagZh: label,
      detailZh: '皇家官道、商队车路与冲积平原跨城极速交通，马蹄扬尘飞驰',
    };
  }
}

/**
 * 2) `PackDonkeyArchetype` (`pack_donkey` - 灰耳行商驮驴)
 * Specialty: Long articulated twin ears, grey-brown gradient coat, bulging leather panniers, marching bedroll,
 * brass neck-bell & warm horse-lantern! Rideable OR Co-Screen Pack Companion (+90 kg carry, +18% trade profit,
 * ignores steep mountain slope & muddy wild road penalties, provides camp spare cookware & rations).
 */
export class PackDonkeyArchetype extends MountAndUtilityBeastArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'pack_donkey',
      nameZh: '灰耳行商驮驴',
      nameEn: 'Grey-Eared Merchant Pack Donkey',
      utilityRole: MOUNT_UTILITY_ROLES.PACK_AND_MOUNTAIN,
      specialtyTitleZh: '山地攀爬与重装负重专精',
      category: 'terrestrial',
      canBePackCompanion: true,
      trotSpeedMultiplier: 1.66,
      gallopSpeedMultiplier: 2.12,
      steepSlopeClimbDeg: 66,
      turnRateRad: 6.6,
      carryWeightBonusKg: 90,
      tradeProfitBonusPct: 18,
      campCookwareAndSupplies: true,
      ignoresSlopePenalty: true,
      ignoresMudPenalty: true,
      riderPelvisClearance: 0.142,
      riderSeatOffset: { x: 0, y: 0.142, z: -0.022 },
      particleStyle: 'dust',
      ribbonColorHex: 0xfde68a,
      unlockMethod: 'starter_default',
      favoriteFeedId: 'feed_sweet_clover_hay',
      coatVariants: [
        { id: 'ash_grey_cross', nameZh: '灰耳褐绒十字纹', coatA: 0x78716c, coatB: 0x8c8279, belly: 0xd6d3d1, dorsal: 0x3f3a36, muzzle: 0xe7e5e4, earTip: 0x292524 },
        { id: 'warm_dun_velvet', nameZh: '暖褐灰绒白鼻圈', coatA: 0x8c6d53, coatB: 0x755941, belly: 0xe5e0d8, dorsal: 0x453222, muzzle: 0xf5f5f4, earTip: 0x3b2818 },
        { id: 'slate_mist_burro', nameZh: '青灰霜耳山驴', coatA: 0x64748b, coatB: 0x7c8ba1, belly: 0xcbd5e1, dorsal: 0x334155, muzzle: 0xf1f5f9, earTip: 0x1e293b },
        { id: 'oatmeal_roan_donkey', nameZh: '浅麻灰褐行商驴', coatA: 0x9ca3af, coatB: 0x8b7e74, belly: 0xe7e5e4, dorsal: 0x4b443e, muzzle: 0xfafaf9, earTip: 0x374151 },
      ],
      loreZh: '生有修长灵动双耳与灰褐渐变绒毛的温顺行商小毛驴，背负鼓鼓囊囊的双侧皮革货篓、行军卷毯、铜铃与暖光小马灯；既可骑乘亦可随行伴走，无视高山陡坡与泥泞野路减速，为队伍提供 +90kg 负重、+18% 跨城特产利润及野外扎营备用炊具补给。',
      ...config,
    });
  }

  sculptPartsBundle(vs, profile) {
    const cv = profile.coatVariant;
    const tack = profile.tackPalette;
    const key = `pack_donkey_${cv.id}_${tack.id}`;

    const donkeyCoatFn = (x, y, z) => {
      if (y <= 7) return cv.belly;
      // Signature dark dorsal spine & shoulder cross-stripe of true donkeys
      if (y >= 13 && (Math.abs(x - 12) <= 1 || (z >= 27 && z <= 29))) return cv.dorsal;
      return pickDither(x, y, z, cv.coatA, cv.coatB);
    };

    const body = buildCachedBeastPart(`${key}_body`, vs, { x: 12, y: 10, z: 21 }, () => {
      const vol = new MicroVoxelVolume(25, 22, 42);
      paintEllipsoidVox(vol, 12, 10, 21, 4.9, 4.9, 13.5, donkeyCoatFn, MAT_MATTE);
      paintEllipsoidVox(vol, 12, 10.8, 30, 4.8, 4.8, 5.4, donkeyCoatFn, MAT_MATTE);
      sculptErgonomicSaddleVox(vol, 12, 15, 22, tack, 3, 33);
      return vol;
    });

    // Bulging bilateral stitched leather pannier baskets + rolled marching wool blanket & copper stew-pot!
    const packCargo = buildCachedBeastPart(`${key}_cargo`, vs, { x: 14, y: 10, z: 18 }, () => {
      const vol = new MicroVoxelVolume(29, 20, 36);
      // Left & Right bulging leather pannier baskets (x = 2..6 and x = 22..26)
      for (const bx of [4, 24]) {
        paintEllipsoidVox(vol, bx, 9.5, 17, 2.8, 4.4, 7.2, tack.leatherMid, MAT_MATTE);
        // Brass/copper binding straps & buckles around panniers
        for (const sz of [13, 17, 21]) {
          vol.box(bx - 2, 6, sz, bx + 2, 13, sz, tack.leatherDark, MAT_MATTE);
          vol.set(bx < 14 ? bx - 3 : bx + 3, 10, sz, tack.metalHex, MAT_METAL);
        }
        // Stuffed trade goods peeking from basket tops (dyed cloth bolts & spice pouches)
        paintEllipsoidVox(vol, bx, 14.0, 15.0, 1.8, 1.6, 2.2, tack.clothPrimary, MAT_MATTE);
        paintEllipsoidVox(vol, bx, 13.8, 19.2, 1.7, 1.5, 2.0, 0xd97706, MAT_MATTE);
      }
      // Rolled wool marching bedroll & gleaming red-copper camp cookware strapped behind cantle
      paintCapsuleVox(vol, 8, 15.2, 9.5, 20, 15.2, 9.5, 2.2, 2.2, tack.clothSecondary, MAT_MATTE);
      vol.box(10, 13, 9, 10, 17, 10, tack.leatherDark, MAT_MATTE);
      vol.box(18, 13, 9, 18, 17, 10, tack.leatherDark, MAT_MATTE);
      // Copper camp stew-pot slung on left rear corner
      paintEllipsoidVox(vol, 7, 13.5, 8.2, 1.9, 1.8, 1.9, 0xc8643b, MAT_METAL);
      return vol;
    });

    // Warm-glowing miniature horse-lantern suspended on cargo hook
    const lantern = buildCachedBeastPart(`${key}_lantern`, vs, { x: 4, y: 9, z: 4 }, () => {
      const vol = new MicroVoxelVolume(9, 11, 9);
      vol.box(3, 8, 3, 5, 9, 5, 0x27272a, MAT_METAL);
      vol.box(2, 6, 2, 6, 7, 6, tack.metalHex, MAT_METAL);
      vol.box(3, 2, 3, 5, 5, 5, 0xfbbf24, MAT_EMISSIVE);
      vol.set(4, 4, 4, 0xffedd5, MAT_EMISSIVE);
      vol.box(2, 1, 2, 6, 1, 6, 0x27272a, MAT_METAL);
      return vol;
    });

    const head = buildCachedBeastPart(`${key}_head`, vs, { x: 7, y: 3, z: 4 }, () => {
      const vol = new MicroVoxelVolume(15, 20, 23);
      paintCapsuleVox(vol, 7, 3, 4, 7, 13.5, 10.5, 3.6, 3.0, (x, y, z) => pickDither(x, y, z, cv.coatA, cv.coatB), MAT_MATTE);
      paintCapsuleVox(vol, 7, 13.5, 10.5, 7, 10.8, 18.8, 3.0, 2.2, (x, y, z) => pickDither(x, y, z, cv.coatA, cv.coatB), MAT_MATTE);
      // Characteristic pale mealy donkey muzzle & eye rings
      paintEllipsoidVox(vol, 7, 10.6, 18.6, 2.35, 2.1, 2.6, cv.muzzle, MAT_MATTE);
      vol.set(4, 13, 12, 0x1c1917, MAT_MATTE);
      vol.set(10, 13, 12, 0x1c1917, MAT_MATTE);
      // Short upright bristly donkey mane
      for (let i = 0; i <= 6; i++) {
        const t = i / 6;
        vol.box(7, Math.round(5 + t * 9), Math.round(2 + t * 6), 7, Math.round(7 + t * 9), Math.round(3 + t * 6), cv.dorsal, MAT_MATTE);
      }
      // Halter & brass rings
      vol.box(5, 11, 16, 9, 12, 16, tack.leatherDark, MAT_MATTE);
      vol.set(5, 10, 17, tack.metalHex, MAT_METAL);
      vol.set(9, 10, 17, tack.metalHex, MAT_METAL);
      return vol;
    });

    // Articulated extra-long slender twin donkey ears!
    const buildEar = (isLeft) =>
      buildCachedBeastPart(`${key}_${isLeft ? 'earL' : 'earR'}`, vs, { x: 3, y: 1, z: 3 }, () => {
        const vol = new MicroVoxelVolume(7, 14, 7);
        const tiltX = isLeft ? 1.8 : 4.2;
        paintCapsuleVox(vol, 3, 1, 3, tiltX, 12.2, 3.4, 1.35, 0.72, (x, y, z) => (y >= 10 ? cv.earTip : pickDither(x, y, z, cv.coatA, cv.coatB)), MAT_MATTE);
        // Pale soft inner ear fluff facing forward
        paintCapsuleVox(vol, 3, 3, 4, tiltX, 10.0, 4.1, 0.65, 0.45, cv.muzzle, MAT_MATTE);
        return vol;
      });

    // Forged brass neck-bell
    const neckBell = buildCachedBeastPart(`${key}_bell`, vs, { x: 3, y: 5, z: 3 }, () => {
      const vol = new MicroVoxelVolume(7, 7, 7);
      paintEllipsoidVox(vol, 3, 3.2, 3, 1.8, 2.1, 1.8, 0xfbbf24, MAT_METAL);
      vol.set(3, 1, 3, 0xd97706, MAT_METAL);
      return vol;
    });

    const limb = buildCachedBeastPart(`${key}_limb`, vs, { x: 4, y: 15, z: 4 }, () => {
      const vol = new MicroVoxelVolume(9, 18, 9);
      paintCapsuleVox(vol, 4, 15, 4, 4, 3, 4.2, 1.85, 1.15, (x, y, z) => pickDither(x, y, z, cv.coatA, cv.coatB), MAT_MATTE);
      paintEllipsoidVox(vol, 4, 1.2, 4.4, 1.45, 1.2, 1.65, 0x292524, MAT_METAL);
      return vol;
    });

    const tail = buildCachedBeastPart(`${key}_tail`, vs, { x: 4, y: 13, z: 8 }, () => {
      const vol = new MicroVoxelVolume(9, 16, 10);
      paintCapsuleVox(vol, 4, 13, 8, 4, 5, 4, 0.95, 0.85, cv.coatA, MAT_MATTE);
      paintEllipsoidVox(vol, 4, 3.2, 3.2, 1.45, 2.2, 1.55, cv.earTip, MAT_MATTE);
      return vol;
    });

    return {
      rigType: 'quadruped',
      hasWings: false,
      body,
      packCargo,
      lantern,
      head,
      earL: buildEar(true),
      earR: buildEar(false),
      neckBell,
      limbFront: limb,
      limbRear: limb,
      tail,
      layout: {
        bodyY: 16.2 * vs,
        packCargoOffset: { x: 0, y: 0, z: -2.0 * vs },
        lanternOffset: { x: 11.2 * vs, y: 3.5 * vs, z: 4.5 * vs },
        headPos: { x: 0, y: 19.5 * vs, z: 12.2 * vs },
        earLOffset: { x: -2.1 * vs, y: 14.8 * vs, z: 9.8 * vs },
        earROffset: { x: 2.1 * vs, y: 14.8 * vs, z: 9.8 * vs },
        bellOffset: { x: 0, y: 6.2 * vs, z: 10.5 * vs },
        bridleLocal: { x: 0, y: 10.2 * vs, z: 17.0 * vs },
        tailPos: { x: 0, y: 16.5 * vs, z: -13.6 * vs },
        flPos: { x: -3.8 * vs, y: 15.0 * vs, z: 10.2 * vs },
        frPos: { x: 3.8 * vs, y: 15.0 * vs, z: 10.2 * vs },
        blPos: { x: -4.0 * vs, y: 15.0 * vs, z: -10.2 * vs },
        brPos: { x: 4.0 * vs, y: 15.0 * vs, z: -10.2 * vs },
        saddlePos: { x: 0, y: 24.4 * vs, z: 0.5 * vs },
        reinsPos: { x: 0, y: 29.0 * vs, z: 5.5 * vs },
        stirrupLPos: { x: -7.2 * vs, y: 14.5 * vs, z: 1.5 * vs },
        stirrupRPos: { x: 7.2 * vs, y: 14.5 * vs, z: 1.5 * vs },
      },
    };
  }

  computeArchetypeRoadAndTerrainModifiers(ctx) {
    let terrainBonus = 1.0;
    let label = '行商驮驴稳行 +90kg 负重';
    if (ctx.roadTier === ROAD_TIERS.MOUNTAIN_TRAIL || ctx.slopeDeg >= 16) {
      terrainBonus = 1.16;
      label = '山林猎径驮驴稳行 +90kg 负重';
    } else if (ctx.terrainZone === TERRAIN_ZONES.MUD_AND_MARSH) {
      terrainBonus = 1.12;
      label = '泥泞野路蹄步极稳 +90kg 负重';
    }
    const base = ctx.isSprinting ? this.gallopSpeedMultiplier : this.trotSpeedMultiplier;
    const eff = Math.round(base * terrainBonus * 100) / 100;
    return {
      effectiveSpeedMultiplier: eff,
      roadTerrainFactor: terrainBonus,
      activeTagZh: label,
      detailZh: '无视高山陡坡与泥泞减速 | 队伍负重 +90kg | 跨城特产利润 +18% | 扎营可取用驴背炊具补给',
    };
  }
}

/**
 * 3) `CaravanMuleArchetype` (`caravan_mule` - 栗毛耐力商队驮骡)
 * Specialty: Timber-framed cargo crates & leather waterskins; zero plateau/wilderness fatigue, 2x wild ore/timber haul!
 */
export class CaravanMuleArchetype extends MountAndUtilityBeastArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'caravan_mule',
      nameZh: '栗毛耐力商队驮骡',
      nameEn: 'Chestnut Endurance Caravan Mule',
      utilityRole: MOUNT_UTILITY_ROLES.WILDERNESS_ENDURANCE,
      specialtyTitleZh: '长途荒野耐力与采集双倍驮运专精',
      category: 'terrestrial',
      canBePackCompanion: true,
      trotSpeedMultiplier: 1.88,
      gallopSpeedMultiplier: 2.46,
      steepSlopeClimbDeg: 58,
      turnRateRad: 6.1,
      carryWeightBonusKg: 75,
      tradeProfitBonusPct: 12,
      gatheringHaulMultiplier: 2.0,
      ignoresSlopePenalty: true,
      zeroPlateauWildernessFatigue: true,
      particleStyle: 'dust',
      ribbonColorHex: 0xfde68a,
      unlockMethod: 'starter_default',
      favoriteFeedId: 'feed_honeyed_highland_oats',
      coatVariants: [
        { id: 'chestnut_caravan_mule', nameZh: '栗毛白嘴商骡', coatA: 0x8f3f1b, coatB: 0x783213, muzzle: 0xe7e5e4, mane: 0x261409 },
        { id: 'buckskin_plateau_mule', nameZh: '黄骠黑脊耐力骡', coatA: 0xc29354, coatB: 0xa87c42, muzzle: 0xf5f5f4, mane: 0x1f1710 },
        { id: 'dark_bay_freight_mule', nameZh: '铁枣重装驮骡', coatA: 0x5c2814, coatB: 0x471e0f, muzzle: 0xd6d3d1, mane: 0x170e0a },
        { id: 'dun_steppe_mule', nameZh: '沙褐荒原商队骡', coatA: 0x9c8265, coatB: 0x856d53, muzzle: 0xe7e5e4, mane: 0x292118 },
      ],
      loreZh: '兼具马之雄健与驴之坚韧的栗毛商队驮骡，两侧挂载木架矿木货箱与鼓胀皮水囊，高原与荒原长途跋涉零疲劳，野外采集矿石与木材享双倍驮运量。',
      ...config,
    });
  }

  sculptPartsBundle(vs, profile) {
    const cv = profile.coatVariant;
    const tack = profile.tackPalette;
    const key = `caravan_mule_${cv.id}_${tack.id}`;
    const coatFn = (x, y, z) => pickDither(x, y, z, cv.coatA, cv.coatB);

    const body = buildCachedBeastPart(`${key}_body`, vs, { x: 12, y: 11, z: 23 }, () => {
      const vol = new MicroVoxelVolume(25, 23, 46);
      paintEllipsoidVox(vol, 12, 11, 23, 5.2, 5.3, 15.0, coatFn, MAT_MATTE);
      paintEllipsoidVox(vol, 12, 11.8, 33, 5.1, 5.1, 6.0, coatFn, MAT_MATTE);
      sculptErgonomicSaddleVox(vol, 12, 16, 24, tack, 4, 36);
      return vol;
    });

    // Timber-framed slatted cargo crates + leather waterskins
    const packCargo = buildCachedBeastPart(`${key}_crates`, vs, { x: 15, y: 11, z: 18 }, () => {
      const vol = new MicroVoxelVolume(31, 20, 36);
      for (const sideX of [3, 22]) {
        // Slatted wood crate
        vol.box(sideX, 6, 10, sideX + 5, 14, 22, 0x92400e, MAT_MATTE);
        // Iron corner brackets
        for (const cz of [10, 22]) {
          vol.box(sideX, 6, cz, sideX + 5, 14, cz, 0x27272a, MAT_METAL);
        }
        // Ore crystal & cut timber logs inside crate
        paintEllipsoidVox(vol, sideX + 2.5, 15.0, 14, 1.8, 1.5, 2.2, 0x94a3b8, MAT_METAL);
        paintCapsuleVox(vol, sideX + 1.5, 15.0, 17, sideX + 3.5, 15.0, 21, 1.3, 1.3, 0xb45309, MAT_MATTE);
        // Plump slung leather waterskin ahead of crate
        paintEllipsoidVox(vol, sideX + 2.5, 10.5, 25.5, 2.0, 2.8, 2.4, 0x7c2d12, MAT_MATTE);
        vol.set(Math.round(sideX + 2.5), 14, 26, tack.metalHex, MAT_METAL);
      }
      return vol;
    });

    const head = buildCachedBeastPart(`${key}_head`, vs, { x: 7, y: 3, z: 4 }, () => {
      const vol = new MicroVoxelVolume(15, 22, 24);
      paintCapsuleVox(vol, 7, 3, 4, 7, 15.5, 11.2, 3.8, 3.0, coatFn, MAT_MATTE);
      paintCapsuleVox(vol, 7, 15.5, 11.2, 7, 12.6, 20.4, 3.0, 2.1, coatFn, MAT_MATTE);
      paintEllipsoidVox(vol, 7, 12.4, 20.2, 2.2, 2.0, 2.3, cv.muzzle, MAT_MATTE);
      vol.set(4, 15, 13, 0x1c1917, MAT_MATTE);
      vol.set(10, 15, 13, 0x1c1917, MAT_MATTE);
      vol.set(5, 12, 18, tack.metalHex, MAT_METAL);
      vol.set(9, 12, 18, tack.metalHex, MAT_METAL);
      for (let i = 0; i <= 7; i++) {
        const t = i / 7;
        paintCapsuleVox(vol, 7, 5 + t * 11, 2 + t * 7, 7, 4.5 + t * 11, 0.5 + t * 6.5, 0.95, 0.6, cv.mane, MAT_MATTE);
      }
      return vol;
    });

    const buildMuleEar = (isLeft) =>
      buildCachedBeastPart(`${key}_${isLeft ? 'earL' : 'earR'}`, vs, { x: 3, y: 1, z: 3 }, () => {
        const vol = new MicroVoxelVolume(7, 11, 7);
        paintCapsuleVox(vol, 3, 1, 3, isLeft ? 2.0 : 4.0, 9.4, 3.3, 1.2, 0.62, coatFn, MAT_MATTE);
        return vol;
      });

    const limb = buildCachedBeastPart(`${key}_limb`, vs, { x: 4, y: 18, z: 4 }, () => {
      const vol = new MicroVoxelVolume(9, 21, 9);
      paintCapsuleVox(vol, 4, 18, 4, 4, 2.5, 4.3, 2.0, 1.25, coatFn, MAT_MATTE);
      paintEllipsoidVox(vol, 4, 1.2, 4.5, 1.55, 1.25, 1.8, 0x1e293b, MAT_METAL);
      return vol;
    });

    const tail = buildCachedBeastPart(`${key}_tail`, vs, { x: 4, y: 15, z: 9 }, () => {
      const vol = new MicroVoxelVolume(9, 18, 11);
      paintCapsuleVox(vol, 4, 15, 9, 4, 3, 3, 1.45, 0.9, cv.mane, MAT_MATTE);
      return vol;
    });

    return {
      rigType: 'quadruped',
      hasWings: false,
      body,
      packCargo,
      head,
      earL: buildMuleEar(true),
      earR: buildMuleEar(false),
      limbFront: limb,
      limbRear: limb,
      tail,
      layout: {
        bodyY: 19.0 * vs,
        packCargoOffset: { x: 0, y: 0, z: -2.0 * vs },
        headPos: { x: 0, y: 22.8 * vs, z: 13.8 * vs },
        earLOffset: { x: -2.2 * vs, y: 16.5 * vs, z: 10.5 * vs },
        earROffset: { x: 2.2 * vs, y: 16.5 * vs, z: 10.5 * vs },
        bridleLocal: { x: 0, y: 12.0 * vs, z: 18.0 * vs },
        tailPos: { x: 0, y: 19.0 * vs, z: -15.2 * vs },
        flPos: { x: -4.2 * vs, y: 18.0 * vs, z: 11.8 * vs },
        frPos: { x: 4.2 * vs, y: 18.0 * vs, z: 11.8 * vs },
        blPos: { x: -4.4 * vs, y: 18.0 * vs, z: -11.8 * vs },
        brPos: { x: 4.4 * vs, y: 18.0 * vs, z: -11.8 * vs },
        saddlePos: { x: 0, y: 27.6 * vs, z: 1.0 * vs },
        reinsPos: { x: 0, y: 32.2 * vs, z: 6.0 * vs },
        stirrupLPos: { x: -7.8 * vs, y: 16.8 * vs, z: 1.8 * vs },
        stirrupRPos: { x: 7.8 * vs, y: 16.8 * vs, z: 1.8 * vs },
      },
    };
  }

  computeArchetypeRoadAndTerrainModifiers(ctx) {
    const isWildOrPlateau =
      ctx.terrainZone === TERRAIN_ZONES.HIGHLAND_PLATEAU ||
      ctx.roadTier === ROAD_TIERS.WILDERNESS ||
      ctx.roadTier === ROAD_TIERS.WAGON_ROAD;
    const factor = isWildOrPlateau ? 1.12 : 1.0;
    const base = ctx.isSprinting ? this.gallopSpeedMultiplier : this.trotSpeedMultiplier;
    return {
      effectiveSpeedMultiplier: Math.round(base * factor * 100) / 100,
      roadTerrainFactor: factor,
      activeTagZh: isWildOrPlateau ? '高原荒野商骡零疲劳 +100% 采集驮量' : '耐力商骡稳健跋涉 +75kg 负重',
      detailZh: '高原与荒原长途跋涉零疲劳 | 野外采集矿石木材双倍驮运量(2.0x) | 队伍负重 +75kg',
    };
  }
}

/**
 * 4) `ArmoredWarhorseArchetype` (`armored_warhorse` - 晨星披甲重装战马)
 * Specialty: Half-body mithril chainmail & polity heraldic caparison; grants Turn-1 [Iron Cavalry Charge] opening buff!
 */
export class ArmoredWarhorseArchetype extends MountAndUtilityBeastArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'armored_warhorse',
      nameZh: '晨星披甲重装战马',
      nameEn: 'Morningstar Veinsilver-Barded Warhorse',
      utilityRole: MOUNT_UTILITY_ROLES.HEAVY_CAVALRY_CHARGE,
      specialtyTitleZh: '铁骑冲锋破阵专精',
      category: 'terrestrial',
      trotSpeedMultiplier: 1.94,
      gallopSpeedMultiplier: 2.75,
      steepSlopeClimbDeg: 45,
      turnRateRad: 5.4,
      carryWeightBonusKg: 40,
      combatOpeningBuff: {
        buffId: 'iron_cavalry_charge',
        nameZh: '铁骑冲锋',
        initiativeBonus: 35,
        tempArmorPct: 28,
        meleeKnockbackMeters: 1.8,
        firstTurnStaggerImmune: true,
      },
      particleStyle: 'sparks_dust',
      ribbonColorHex: 0xfef08a,
      unlockMethod: 'starter_default',
      favoriteFeedId: 'feed_honeyed_highland_oats',
      coatVariants: [
        { id: 'morningstar_azure_gold', nameZh: '晨星岩蓝古铜重铠', coatA: 0x613119, coatB: 0x4a2310, mailA: 0xd5dde6, mailB: 0x8c9bab, cloth: 0x394d61, trim: 0xc2954c },
        { id: 'copperanvil_crimson_copper', nameZh: '铜砧暗绯赤铜重铠', coatA: 0x262629, coatB: 0x18181b, mailA: 0xcfcac4, mailB: 0x9c958e, cloth: 0x6e261e, trim: 0xb5733c },
        { id: 'emerald_verdant_mithril', nameZh: '翠环苍绿青铜马铠', coatA: 0xe6ebf0, coatB: 0xc2ccd6, mailA: 0xd8e0e8, mailB: 0x8e9cab, cloth: 0x284d38, trim: 0xb88f46 },
        { id: 'ironthorn_obsidian_silver', nameZh: '铁荆玄钢冷银重铠', coatA: 0x3d1c0a, coatB: 0x261308, mailA: 0x94a3b8, mailB: 0x64748b, cloth: 0x222e3c, trim: 0xc8d2dc },
      ],
      loreZh: '披覆半身秘银锁子马铠、精钢护面与王国纹章马衣的皇家重装战马，进入战斗首回合赋予骑手【铁骑冲锋】先攻优势、+28% 临时护甲与近战破阵击退效果。',
      ...config,
    });
  }

  sculptPartsBundle(vs, profile) {
    const cv = profile.coatVariant;
    const tack = profile.tackPalette;
    const key = `armored_warhorse_${cv.id}_${tack.id}`;
    const coatFn = (x, y, z) => pickDither(x, y, z, cv.coatA, cv.coatB);
    const mailFn = (x, y, z) => (((x + y + z) & 1) === 0 ? cv.mailA : cv.mailB);

    const body = buildCachedBeastPart(`${key}_body`, vs, { x: 13, y: 12, z: 26 }, () => {
      const vol = new MicroVoxelVolume(27, 26, 52);
      paintEllipsoidVox(vol, 13, 12, 26, 5.6, 6.0, 17.0, coatFn, MAT_MATTE);
      // Half-body Mithril Chainmail Hauberk over forequarters & upper flanks
      paintEllipsoidVox(vol, 13, 12.6, 36.5, 6.0, 5.8, 8.2, mailFn, MAT_METAL);
      // Polity Heraldic Caparison Skirts with metallic border trim
      for (let z = 7; z <= 44; z++) {
        if (z >= 21 && z <= 31) continue;
        const drop = z < 19 || z > 33 ? 7 : 4;
        for (let dy = 0; dy <= drop; dy++) {
          const y = 14 - dy;
          const isTrim = dy === drop || z === 7 || z === 44 || (dy === drop - 1 && (z & 3) === 0);
          const col = isTrim ? cv.trim : (dy <= 2 ? mailFn(13, y, z) : cv.cloth);
          const mat = isTrim || dy <= 2 ? MAT_METAL : MAT_MATTE;
          vol.set(7, y, z, col, mat);
          vol.set(19, y, z, col, mat);
        }
      }
      // Fluted steel peytral breastplate & radiant crest gem
      paintEllipsoidVox(vol, 13, 12, 44.5, 5.9, 4.2, 2.4, mailFn, MAT_METAL);
      vol.sphere(13, 12, 46.8, 1.8, cv.trim, MAT_METAL);
      vol.set(13, 12, 48, 0x38bdf8, MAT_EMISSIVE);
      sculptErgonomicSaddleVox(vol, 13, 18, 26, { ...tack, clothPrimary: cv.cloth, metalHex: cv.trim }, 4, 41);
      return vol;
    });

    const head = buildCachedBeastPart(`${key}_head`, vs, { x: 8, y: 3, z: 4 }, () => {
      const vol = new MicroVoxelVolume(17, 28, 28);
      paintCapsuleVox(vol, 8, 3, 4, 8, 18, 13, 4.3, 3.2, coatFn, MAT_MATTE);
      paintCapsuleVox(vol, 8, 18, 13, 8, 15, 23, 3.2, 2.1, coatFn, MAT_MATTE);
      // Mithril chainmail neck crinet & flanged steel chanfron face-plate
      for (let i = 0; i < 5; i++) {
        paintEllipsoidVox(vol, 8, 6 + i * 2.5, 3.5 + i * 1.7, 3.6, 1.1, 2.2, i & 1 ? cv.trim : mailFn, MAT_METAL);
      }
      paintCapsuleVox(vol, 8, 20.0, 13, 8, 16.5, 23.2, 2.4, 1.45, mailFn, MAT_METAL);
      paintCapsuleVox(vol, 8, 21.0, 13.5, 8, 17.4, 21.5, 0.85, 0.65, cv.trim, MAT_METAL);
      paintCapsuleVox(vol, 8, 22.0, 12.2, 8, 26.0, 9.0, 1.2, 0.65, cv.cloth, MAT_MATTE);
      vol.set(6, 14, 21, cv.trim, MAT_METAL);
      vol.set(10, 14, 21, cv.trim, MAT_METAL);
      return vol;
    });

    const limb = buildCachedBeastPart(`${key}_limb`, vs, { x: 5, y: 21, z: 5 }, () => {
      const vol = new MicroVoxelVolume(11, 24, 11);
      paintCapsuleVox(vol, 5, 21, 5, 5, 11, 5.4, 2.45, 1.6, coatFn, MAT_MATTE);
      paintCapsuleVox(vol, 5, 11, 5.4, 5, 2.6, 5.0, 1.5, 1.25, mailFn, MAT_METAL);
      paintEllipsoidVox(vol, 5, 1.3, 5.4, 1.85, 1.4, 2.1, 0x1e293b, MAT_METAL);
      return vol;
    });

    const tail = buildCachedBeastPart(`${key}_tail`, vs, { x: 5, y: 17, z: 11 }, () => {
      const vol = new MicroVoxelVolume(11, 20, 14);
      vol.box(4, 15, 9, 6, 18, 12, cv.trim, MAT_METAL);
      paintCapsuleVox(vol, 5, 16, 10, 5, 2.5, 2.2, 2.1, 0.95, 0x1e242b, MAT_MATTE);
      return vol;
    });

    return {
      rigType: 'quadruped',
      hasWings: false,
      body,
      head,
      limbFront: limb,
      limbRear: limb,
      tail,
      layout: {
        bodyY: 22.2 * vs,
        headPos: { x: 0, y: 26.8 * vs, z: 15.8 * vs },
        bridleLocal: { x: 0, y: 14.0 * vs, z: 21.0 * vs },
        tailPos: { x: 0, y: 21.5 * vs, z: -17.6 * vs },
        flPos: { x: -4.8 * vs, y: 21.0 * vs, z: 13.5 * vs },
        frPos: { x: 4.8 * vs, y: 21.0 * vs, z: 13.5 * vs },
        blPos: { x: -5.0 * vs, y: 21.0 * vs, z: -13.5 * vs },
        brPos: { x: 5.0 * vs, y: 21.0 * vs, z: -13.5 * vs },
        saddlePos: { x: 0, y: 31.8 * vs, z: 0 },
        reinsPos: { x: 0, y: 36.5 * vs, z: 6.2 * vs },
        stirrupLPos: { x: -8.8 * vs, y: 19.5 * vs, z: 1.8 * vs },
        stirrupRPos: { x: 8.8 * vs, y: 19.5 * vs, z: 1.8 * vs },
      },
    };
  }

  computeArchetypeRoadAndTerrainModifiers(ctx) {
    const roadBoost = ctx.roadTier === ROAD_TIERS.ROYAL_HIGHWAY || ctx.roadTier === ROAD_TIERS.WAGON_ROAD ? 1.05 : 0.96;
    const base = ctx.isSprinting ? this.gallopSpeedMultiplier : this.trotSpeedMultiplier;
    return {
      effectiveSpeedMultiplier: Math.round(base * roadBoost * 100) / 100,
      roadTerrainFactor: roadBoost,
      activeTagZh: '重甲铁骑冲锋 就绪 (+35 先攻 / +28% 护甲)',
      detailZh: '接敌首回合赋予【铁骑冲锋】：先攻 +35、临时护甲 +28% 与近战破阵击退 1.8m',
    };
  }
}

/**
 * 5) `HighlandDraftYakOxArchetype` (`highland_draft_yak_ox` - 高原长毛挽重牦牛 / 耕牛)
 * Specialty: Sweeping curved horns & thick hanging shaggy fleece; blizzard cold immunity, heavy wagon draft & +85% farm plowing!
 */
export class HighlandDraftYakOxArchetype extends MountAndUtilityBeastArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'highland_draft_yak_ox',
      nameZh: '高原长毛挽重牦牛',
      nameEn: 'Highland Shaggy Draft Yak-Ox',
      utilityRole: MOUNT_UTILITY_ROLES.SNOW_DRAFT_LIVESTOCK,
      specialtyTitleZh: '极寒雪山免疫与农庄重挽力专精',
      category: 'terrestrial',
      canBePackCompanion: true,
      trotSpeedMultiplier: 1.68,
      gallopSpeedMultiplier: 2.18,
      steepSlopeClimbDeg: 60,
      turnRateRad: 5.0,
      carryWeightBonusKg: 100,
      tradeProfitBonusPct: 15,
      ignoresSlopePenalty: true,
      blizzardColdImmune: true,
      canPullHeavyWagon: true,
      homesteadPlowMultiplier: 1.85,
      saddleStraddleRad: 0.68,
      riderPelvisClearance: 0.160,
      riderSeatOffset: { x: 0, y: 0.160, z: -0.025 },
      particleStyle: 'frost_snow',
      ribbonColorHex: 0xe0f2fe,
      unlockMethod: 'royal_quartermaster',
      unlockCostGold: 620,
      favoriteFeedId: 'feed_sweet_clover_hay',
      coatVariants: [
        { id: 'frost_black_yak', nameZh: '北境玄毛长毛牦牛', coatA: 0x262322, coatB: 0x383230, skirt: 0x1c1917, horn: 0xe7e5e4 },
        { id: 'glacier_white_yak', nameZh: '雪岭白绒霜牦牛', coatA: 0xf1f5f9, coatB: 0xe2e8f0, skirt: 0xcbd5e1, horn: 0xd6d3d1 },
        { id: 'amber_highland_ox', nameZh: '金棕农庄长毛挽牛', coatA: 0x9a4e1c, coatB: 0x7c3a12, skirt: 0x5c280b, horn: 0xfef3c7 },
        { id: 'brindle_iron_yak', nameZh: '铁褐虎斑高原牦牛', coatA: 0x57483d, coatB: 0x42362d, skirt: 0x29211c, horn: 0xd6d3d1 },
      ],
      loreZh: '生有宽阔弯角与厚实垂腹长毛的高原挽重牦牛与耕牛，颈架硬木挽轭与黄铜鼻环；完全免疫北境雪山暴风雪寒冷减速，可牵引重型商队货车或加速庄园农田开垦耕作。',
      ...config,
    });
  }

  sculptPartsBundle(vs, profile) {
    const cv = profile.coatVariant;
    const tack = profile.tackPalette;
    const key = `highland_yak_${cv.id}_${tack.id}`;
    const coatFn = (x, y, z) => pickDither(x, y, z, cv.coatA, cv.coatB);

    const body = buildCachedBeastPart(`${key}_body`, vs, { x: 14, y: 12, z: 24 }, () => {
      const vol = new MicroVoxelVolume(29, 25, 48);
      // Wide muscular yak barrel + towering dorsal shoulder hump
      paintEllipsoidVox(vol, 14, 13, 24, 6.8, 6.2, 16.2, coatFn, MAT_MATTE);
      paintEllipsoidVox(vol, 14, 17.5, 34, 5.2, 4.2, 5.8, coatFn, MAT_MATTE);
      // Thick hanging shaggy belly & flank wool fringe draping low against snowstorms
      for (let z = 9; z <= 39; z++) {
        const drop = 5 + ((hash3i(7, 3, z) & 1) ? 1 : 0);
        for (let dy = 0; dy <= drop; dy++) {
          vol.set(7, 11 - dy, z, cv.skirt, MAT_MATTE);
          vol.set(21, 11 - dy, z, cv.skirt, MAT_MATTE);
        }
      }
      // Carved hardwood draft yoke & brass hitch rings over neck/withers
      paintCapsuleVox(vol, 6, 19.5, 37, 22, 19.5, 37, 1.5, 1.5, 0x78350f, MAT_MATTE);
      vol.set(6, 18, 37, 0xfbbf24, MAT_METAL);
      vol.set(22, 18, 37, 0xfbbf24, MAT_METAL);
      sculptErgonomicSaddleVox(vol, 14, 19, 23, tack, 5, 36);
      return vol;
    });

    const head = buildCachedBeastPart(`${key}_head`, vs, { x: 13, y: 8, z: 3 }, () => {
      const vol = new MicroVoxelVolume(27, 22, 22);
      paintCapsuleVox(vol, 13, 8, 3, 13, 11, 11, 5.0, 4.4, coatFn, MAT_MATTE);
      paintCapsuleVox(vol, 13, 11, 11, 13, 8.5, 18, 4.2, 3.2, coatFn, MAT_MATTE);
      // Forged brass nose-ring
      paintTorusXYVox(vol, 13, 6.5, 19.5, 1.6, 0.65, 0xfbbf24, MAT_METAL);
      vol.set(9, 12, 13, 0x0f172a, MAT_MATTE);
      vol.set(17, 12, 13, 0x0f172a, MAT_MATTE);
      return vol;
    });

    // Broad sweeping curved yak/ox horns
    const hornsOrAntlers = buildCachedBeastPart(`${key}_horns`, vs, { x: 14, y: 4, z: 6 }, () => {
      const vol = new MicroVoxelVolume(29, 16, 16);
      for (const dir of [-1, 1]) {
        const rx0 = 14 + dir * 3.5;
        const rxMid = 14 + dir * 10.5;
        const rxTip = 14 + dir * 12.2;
        paintCapsuleVox(vol, rx0, 4, 6, rxMid, 6.5, 8.5, 1.85, 1.25, cv.horn, MAT_MATTE);
        paintCapsuleVox(vol, rxMid, 6.5, 8.5, rxTip, 13.0, 12.5, 1.25, 0.58, 0x292524, MAT_MATTE);
      }
      return vol;
    });

    const limb = buildCachedBeastPart(`${key}_limb`, vs, { x: 5, y: 17, z: 5 }, () => {
      const vol = new MicroVoxelVolume(11, 20, 11);
      paintCapsuleVox(vol, 5, 17, 5, 5, 3, 5.2, 2.7, 1.65, cv.skirt, MAT_MATTE);
      paintEllipsoidVox(vol, 5, 1.3, 5.4, 2.0, 1.35, 2.2, 0x1c1917, MAT_METAL);
      return vol;
    });

    const tail = buildCachedBeastPart(`${key}_tail`, vs, { x: 5, y: 15, z: 9 }, () => {
      const vol = new MicroVoxelVolume(11, 18, 12);
      paintCapsuleVox(vol, 5, 15, 9, 5, 3, 3.5, 2.2, 2.6, cv.skirt, MAT_MATTE);
      return vol;
    });

    return {
      rigType: 'quadruped',
      hasWings: false,
      body,
      head,
      hornsOrAntlers,
      limbFront: limb,
      limbRear: limb,
      tail,
      layout: {
        bodyY: 18.2 * vs,
        headPos: { x: 0, y: 20.5 * vs, z: 16.5 * vs },
        hornsOffset: { x: 0, y: 13.0 * vs, z: 9.5 * vs },
        bridleLocal: { x: 0, y: 7.5 * vs, z: 17.5 * vs },
        tailPos: { x: 0, y: 19.0 * vs, z: -16.0 * vs },
        flPos: { x: -5.4 * vs, y: 17.0 * vs, z: 12.2 * vs },
        frPos: { x: 5.4 * vs, y: 17.0 * vs, z: 12.2 * vs },
        blPos: { x: -5.6 * vs, y: 17.0 * vs, z: -12.2 * vs },
        brPos: { x: 5.6 * vs, y: 17.0 * vs, z: -12.2 * vs },
        saddlePos: { x: 0, y: 28.8 * vs, z: -1.0 * vs },
        reinsPos: { x: 0, y: 33.2 * vs, z: 5.5 * vs },
        stirrupLPos: { x: -9.8 * vs, y: 17.0 * vs, z: 1.0 * vs },
        stirrupRPos: { x: 9.8 * vs, y: 17.0 * vs, z: 1.0 * vs },
      },
    };
  }

  computeArchetypeRoadAndTerrainModifiers(ctx) {
    const inSnow = ctx.terrainZone === TERRAIN_ZONES.SNOW_MOUNTAIN;
    const factor = inSnow ? 1.24 : 1.0;
    const base = ctx.isSprinting ? this.gallopSpeedMultiplier : this.trotSpeedMultiplier;
    return {
      effectiveSpeedMultiplier: Math.round(base * factor * 100) / 100,
      roadTerrainFactor: factor,
      activeTagZh: inSnow ? '高原挽牛破雪稳行 (免疫暴风雪减速)' : '重挽牦牛 +100kg 挽车耕作专精',
      detailZh: '免疫北境雪山暴风雪寒冷减速 | 队伍负重 +100kg | 可牵引重型商车并加速农庄耕作(+85%)',
    };
  }
}

/**
 * 6) `RoyalGriffonArchetype` (`royal_griffon` - 皇家巡天白羽狮鹫)
 * Specialty: Eagle head, golden beak, 3-stage wide feathered wings & lion body; +65m vertical flight, sky islands & dive-glide!
 */
export class RoyalGriffonArchetype extends MountAndUtilityBeastArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'royal_griffon',
      nameZh: '皇家巡天白羽狮鹫',
      nameEn: 'Royal Sky Whitefeather Griffon',
      utilityRole: MOUNT_UTILITY_ROLES.HIGH_ALTITUDE_SKY_MOUNT,
      specialtyTitleZh: '三维高空翱翔与云端浮空岛登临专精',
      category: 'aerial',
      canFly: true,
      canGlideJump: true,
      wingspanMeters: 3.32,
      trotSpeedMultiplier: 1.88,
      gallopSpeedMultiplier: 2.62,
      airCruiseMultiplier: 3.05,
      climbSpeed: 10.6,
      diveSpeed: 15.8,
      maxAltitudeAgl: MAX_FLIGHT_ALTITUDE_AGL,
      steepSlopeClimbDeg: 50,
      turnRateRad: 5.4,
      wingFlapProfile: {
        foldedYaw: 0.18,
        foldedOuterYaw: 0.14,
        foldedDihedralZ: 0.36,
        foldedOuterDropZ: -0.38,
        flapMinZ: -0.16,
        flapMaxZ: 0.48,
        outerFlexZ: 0.25,
        diveSweepYaw: 0.35,
      },
      particleStyle: 'royal_wind',
      ribbonColorHex: 0xfef08a,
      unlockMethod: 'starter_default',
      favoriteFeedId: 'feed_prime_venison_jerky',
      coatVariants: [
        { id: 'royal_snow_gold', nameZh: '皇室雪羽金毛狮鹫', plumeA: 0xf8fafc, plumeB: 0xe2e8f0, lionA: 0xd99b26, lionB: 0xb47814, beak: 0xfbbf24 },
        { id: 'sunspire_ivory_amber', nameZh: '曜金象牙琥珀狮鹫', plumeA: 0xfefce8, plumeB: 0xfef08a, lionA: 0xc26d1f, lionB: 0x9a4e12, beak: 0xf59e0b },
        { id: 'stormcrest_silver_tawny', nameZh: '银冠苍羽巡天狮鹫', plumeA: 0xe2e8f0, plumeB: 0x94a3b8, lionA: 0x85684a, lionB: 0x695038, beak: 0xeab308 },
        { id: 'dawnfeather_warm_gold', nameZh: '晨曦暖白赤金狮鹫', plumeA: 0xfff7ed, plumeB: 0xfed7aa, lionA: 0xb45309, lionB: 0x92400e, beak: 0xfbbf24 },
      ],
      loreZh: '鹰首金喙、宽幅三段式雪白羽翼关节与雄健金毛狮躯利爪完美融合的皇家空骑，按 [Space] 垂直振翅拔升至 +65m 高空，飞越雪山绝壁、活火山口与海湾，登临十座云端浮空遗迹群岛并支持高速俯冲滑翔。',
      ...config,
    });
  }

  sculptPartsBundle(vs, profile) {
    const cv = profile.coatVariant;
    const tack = profile.tackPalette;
    const key = `royal_griffon_${cv.id}_${tack.id}`;

    const body = buildCachedBeastPart(`${key}_body`, vs, { x: 13, y: 12, z: 25 }, () => {
      const vol = new MicroVoxelVolume(27, 25, 50);
      const hybridFn = (x, y, z) => (z >= 29 ? pickDither(x, y, z, cv.plumeA, cv.plumeB) : pickDither(x, y, z, cv.lionA, cv.lionB));
      paintEllipsoidVox(vol, 13, 12, 25, 5.6, 5.8, 16.5, hybridFn, MAT_MATTE);
      paintEllipsoidVox(vol, 13, 13, 35, 5.8, 6.0, 7.0, (x, y, z) => pickDither(x, y, z, cv.plumeA, cv.plumeB), MAT_MATTE);
      sculptErgonomicSaddleVox(vol, 13, 18, 24, tack, 4, 39);
      return vol;
    });

    const head = buildCachedBeastPart(`${key}_head`, vs, { x: 8, y: 3, z: 4 }, () => {
      const vol = new MicroVoxelVolume(17, 24, 25);
      const plumeFn = (x, y, z) => pickDither(x, y, z, cv.plumeA, cv.plumeB);
      paintCapsuleVox(vol, 8, 3, 4, 8, 16.5, 12, 4.4, 3.6, plumeFn, MAT_MATTE);
      vol.sphere(8, 17, 13, 3.8, plumeFn, MAT_MATTE);
      // Swept aquiline feathered ear-crests
      paintCapsuleVox(vol, 5.5, 19, 12, 4, 22.5, 8, 1.1, 0.55, plumeFn, MAT_MATTE);
      paintCapsuleVox(vol, 10.5, 19, 12, 12, 22.5, 8, 1.1, 0.55, plumeFn, MAT_MATTE);
      // Hooked golden eagle upper beak
      paintCapsuleVox(vol, 8, 17.2, 15.5, 8, 16.0, 21.5, 2.1, 1.15, cv.beak, MAT_METAL);
      paintCapsuleVox(vol, 8, 16.0, 21.5, 8, 13.8, 23.0, 1.1, 0.55, cv.beak, MAT_METAL);
      vol.set(5, 18, 15, 0xf59e0b, MAT_EMISSIVE);
      vol.set(11, 18, 15, 0xf59e0b, MAT_EMISSIVE);
      vol.set(6, 15, 18, tack.metalHex, MAT_METAL);
      vol.set(10, 15, 18, tack.metalHex, MAT_METAL);
      return vol;
    });

    const jaw = buildCachedBeastPart(`${key}_jaw`, vs, { x: 4, y: 2, z: 1 }, () => {
      const vol = new MicroVoxelVolume(9, 5, 9);
      paintCapsuleVox(vol, 4, 2, 1, 4, 2, 7, 1.4, 0.75, cv.beak, MAT_METAL);
      return vol;
    });

    const limbFront = buildCachedBeastPart(`${key}_talonF`, vs, { x: 5, y: 20, z: 5 }, () => {
      const vol = new MicroVoxelVolume(11, 23, 12);
      paintCapsuleVox(vol, 5, 20, 5, 5, 11, 5.2, 2.3, 1.6, (x, y, z) => pickDither(x, y, z, cv.plumeA, cv.plumeB), MAT_MATTE);
      paintCapsuleVox(vol, 5, 11, 5.2, 5, 2.5, 5.5, 1.35, 1.1, cv.beak, MAT_MATTE);
      for (const tx of [3.5, 5.0, 6.5]) {
        paintCapsuleVox(vol, 5, 2, 5.5, tx, 0.8, 9.2, 0.85, 0.5, 0x1e293b, MAT_METAL);
      }
      return vol;
    });

    const limbRear = buildCachedBeastPart(`${key}_pawR`, vs, { x: 5, y: 20, z: 5 }, () => {
      const vol = new MicroVoxelVolume(11, 23, 11);
      paintCapsuleVox(vol, 5, 20, 5, 5, 2.5, 5.2, 2.5, 1.45, (x, y, z) => pickDither(x, y, z, cv.lionA, cv.lionB), MAT_MATTE);
      paintEllipsoidVox(vol, 5, 1.4, 5.8, 1.9, 1.3, 2.3, cv.lionA, MAT_MATTE);
      return vol;
    });

    const tail = buildCachedBeastPart(`${key}_tail`, vs, { x: 5, y: 15, z: 11 }, () => {
      const vol = new MicroVoxelVolume(11, 18, 14);
      paintCapsuleVox(vol, 5, 15, 11, 5, 4, 3, 1.35, 1.0, cv.lionA, MAT_MATTE);
      paintEllipsoidVox(vol, 5, 3, 2.5, 1.8, 2.1, 2.0, cv.plumeA, MAT_MATTE);
      return vol;
    });

    const wings = sculptThreeStageFeatheredWings(`${key}_wings`, vs, 17, 20, {
      covertA: cv.plumeA,
      covertB: cv.plumeB,
      secondaryA: 0xf1f5f9,
      secondaryB: cv.plumeB,
      primaryA: 0xffffff,
      primaryB: cv.plumeA,
      armorTrimHex: tack.metalHex,
    });

    return {
      rigType: 'quadruped',
      hasWings: true,
      body,
      head,
      jaw,
      limbFront,
      limbRear,
      tail,
      wings,
      layout: {
        bodyY: 21.2 * vs,
        headPos: { x: 0, y: 25.5 * vs, z: 15.5 * vs },
        jawOffset: { x: 0, y: 14.5 * vs, z: 15.0 * vs },
        bridleLocal: { x: 0, y: 15.0 * vs, z: 18.0 * vs },
        tailPos: { x: 0, y: 21.0 * vs, z: -17.0 * vs },
        flPos: { x: -4.8 * vs, y: 20.0 * vs, z: 13.0 * vs },
        frPos: { x: 4.8 * vs, y: 20.0 * vs, z: 13.0 * vs },
        blPos: { x: -5.0 * vs, y: 20.0 * vs, z: -13.0 * vs },
        brPos: { x: 5.0 * vs, y: 20.0 * vs, z: -13.0 * vs },
        wingLPos: { x: -5.4 * vs, y: 26.8 * vs, z: 10.2 * vs },
        wingRPos: { x: 5.4 * vs, y: 26.8 * vs, z: 10.2 * vs },
        saddlePos: { x: 0, y: 31.0 * vs, z: -0.5 * vs },
        reinsPos: { x: 0, y: 35.8 * vs, z: 5.8 * vs },
        stirrupLPos: { x: -8.6 * vs, y: 19.0 * vs, z: 1.2 * vs },
        stirrupRPos: { x: 8.6 * vs, y: 19.0 * vs, z: 1.2 * vs },
      },
    };
  }

  computeArchetypeRoadAndTerrainModifiers(ctx) {
    if (ctx.isAirborne) {
      const diveBoost = ctx.isDiving ? 1.24 : 1.0;
      const mult = Math.round(this.airCruiseMultiplier * (ctx.isSprinting ? 1.24 : 1.0) * diveBoost * 100) / 100;
      return {
        effectiveSpeedMultiplier: mult,
        roadTerrainFactor: diveBoost,
        activeTagZh: ctx.isDiving ? '狮鹫俯冲滑翔加速' : '狮鹫高空巡天 (+65m 浮空群岛登临)',
        detailZh: '三维高空自由翱翔(最高 +65m) | 飞越雪山绝壁、火山口与海湾 | 可降落全部 10 座云端浮空遗迹群岛',
      };
    }
    const base = ctx.isSprinting ? this.gallopSpeedMultiplier : this.trotSpeedMultiplier;
    return {
      effectiveSpeedMultiplier: base,
      roadTerrainFactor: 1.0,
      activeTagZh: '皇家狮鹫陆行待飞 (按 [Space] 拔升 +65m 高空)',
      detailZh: '按 [Space] 振翼垂直起飞升至 +65m 天穹，直接跨越绝壁海湾登临浮空遗迹岛',
    };
  }
}

/**
 * 7) `FrostWyvernArchetype` (`frost_wyvern` - 霜脊冰晶双足飞龙)
 * Specialty: Bat-wings with frost bone-spurs & long barbed dragon tail; immune to volcanic heat/polar cold, deters low-tier beasts & bandits!
 */
export class FrostWyvernArchetype extends MountAndUtilityBeastArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'frost_wyvern',
      nameZh: '霜脊冰晶双足飞龙',
      nameEn: 'Frostspine Crystal-Spur Wyvern',
      utilityRole: MOUNT_UTILITY_ROLES.POLAR_DETERRENCE_WYVERN,
      specialtyTitleZh: '极寒高空巡航与低空龙威震慑专精',
      category: 'aerial',
      canFly: true,
      canGlideJump: true,
      wingspanMeters: 3.48,
      trotSpeedMultiplier: 1.86,
      gallopSpeedMultiplier: 2.58,
      airCruiseMultiplier: 3.22,
      climbSpeed: 11.0,
      diveSpeed: 16.6,
      maxAltitudeAgl: MAX_FLIGHT_ALTITUDE_AGL,
      steepSlopeClimbDeg: 52,
      turnRateRad: 5.1,
      blizzardColdImmune: true,
      volcanicLavaImmune: true,
      extremeThermalAndColdImmune: true,
      intimidatesLowTierHostiles: true,
      wingFlapProfile: {
        foldedYaw: 0.18,
        foldedOuterYaw: 0.14,
        foldedDihedralZ: 0.38,
        foldedOuterDropZ: -0.38,
        flapMinZ: -0.16,
        flapMaxZ: 0.50,
        outerFlexZ: 0.26,
        diveSweepYaw: 0.35,
      },
      particleStyle: 'frost_snow',
      ribbonColorHex: 0x7dd3fc,
      unlockMethod: 'guild_promotion',
      requiredGuildRank: 'GOLD',
      favoriteFeedId: 'feed_prime_venison_jerky',
      coatVariants: [
        { id: 'frostspine_glacier_blue', nameZh: '霜脊冰蓝晶鳞', scaleA: 0x0284c7, scaleB: 0x0369a1, memA: 0x38bdf8, memB: 0x075985, crystal: 0xe0f2fe },
        { id: 'aurora_pale_rime', nameZh: '极光白霜晶鳞', scaleA: 0xcbd5e1, scaleB: 0x94a3b8, memA: 0xbae6fd, memB: 0x64748b, crystal: 0xf0f9ff },
        { id: 'abyssal_hail_obsidian', nameZh: '寒渊玄冰骨刺', scaleA: 0x1e293b, scaleB: 0x334155, memA: 0x0ea5e9, memB: 0x1e3a8a, crystal: 0x7dd3fc },
        { id: 'rimefang_teal_frost', nameZh: '冽风青晶冰翼', scaleA: 0x0f766e, scaleB: 0x115e59, memA: 0x2dd4bf, memB: 0x134e4a, crystal: 0xccfbf1 },
      ],
      loreZh: '翼生凛冽冰晶骨刺、尾拖修长冰刃的北境双足飞龙，高空高速巡航且完全免疫火山热浪与极寒乱流，低空掠过时散发的上位龙威可直接惊退普通低阶野兽与路匪。',
      ...config,
    });
  }

  sculptPartsBundle(vs, profile) {
    const cv = profile.coatVariant;
    const tack = profile.tackPalette;
    const key = `frost_wyvern_${cv.id}_${tack.id}`;
    const scaleFn = (x, y, z) => pickDither(x, y, z, cv.scaleA, cv.scaleB);

    const body = buildCachedBeastPart(`${key}_body`, vs, { x: 13, y: 12, z: 24 }, () => {
      const vol = new MicroVoxelVolume(27, 26, 48);
      paintEllipsoidVox(vol, 13, 12, 24, 5.4, 5.6, 15.5, scaleFn, MAT_MATTE);
      // Glowing frost-crystal dorsal ridge spines ahead & behind rider seat
      for (const sz of [10, 14, 34, 38]) {
        paintCapsuleVox(vol, 13, 17, sz, 13, 22, sz - 1.5, 1.1, 0.52, cv.crystal, MAT_EMISSIVE);
      }
      sculptErgonomicSaddleVox(vol, 13, 18, 24, tack, 4, 37);
      return vol;
    });

    const head = buildCachedBeastPart(`${key}_head`, vs, { x: 8, y: 3, z: 4 }, () => {
      const vol = new MicroVoxelVolume(17, 25, 27);
      paintCapsuleVox(vol, 8, 3, 4, 8, 16, 12, 4.0, 3.2, scaleFn, MAT_MATTE);
      paintCapsuleVox(vol, 8, 16, 12, 8, 14.5, 23, 3.2, 1.85, scaleFn, MAT_MATTE);
      // Swept frost-crystal draconic horns
      paintCapsuleVox(vol, 5.5, 18, 12, 3.5, 23, 5, 1.3, 0.55, cv.crystal, MAT_EMISSIVE);
      paintCapsuleVox(vol, 10.5, 18, 12, 12.5, 23, 5, 1.3, 0.55, cv.crystal, MAT_EMISSIVE);
      vol.set(5, 17, 15, cv.crystal, MAT_EMISSIVE);
      vol.set(11, 17, 15, cv.crystal, MAT_EMISSIVE);
      vol.set(6, 14, 19, tack.metalHex, MAT_METAL);
      vol.set(10, 14, 19, tack.metalHex, MAT_METAL);
      return vol;
    });

    const jaw = buildCachedBeastPart(`${key}_jaw`, vs, { x: 4, y: 2, z: 1 }, () => {
      const vol = new MicroVoxelVolume(9, 5, 10);
      paintCapsuleVox(vol, 4, 2, 1, 4, 2, 8.5, 1.6, 0.85, scaleFn, MAT_MATTE);
      vol.set(4, 3, 6, cv.crystal, MAT_EMISSIVE);
      return vol;
    });

    // Bipedal muscular wyvern hind talons
    const limbRear = buildCachedBeastPart(`${key}_hind`, vs, { x: 5, y: 21, z: 5 }, () => {
      const vol = new MicroVoxelVolume(11, 24, 12);
      paintCapsuleVox(vol, 5, 21, 5, 5, 11, 3.5, 2.7, 1.9, scaleFn, MAT_MATTE);
      paintCapsuleVox(vol, 5, 11, 3.5, 5, 2.5, 5.8, 1.7, 1.3, scaleFn, MAT_MATTE);
      for (const tx of [3.2, 5.0, 6.8]) {
        paintCapsuleVox(vol, 5, 2, 5.8, tx, 0.8, 9.6, 0.9, 0.55, cv.crystal, MAT_METAL);
      }
      return vol;
    });

    // Extra-long whip dragon tail with frost-crystal halberd tip
    const tail = buildCachedBeastPart(`${key}_tail`, vs, { x: 6, y: 15, z: 24 }, () => {
      const vol = new MicroVoxelVolume(13, 18, 27);
      paintCapsuleVox(vol, 6, 15, 24, 6, 9, 12, 2.6, 1.6, scaleFn, MAT_MATTE);
      paintCapsuleVox(vol, 6, 9, 12, 6, 6, 2, 1.6, 0.85, scaleFn, MAT_MATTE);
      paintCapsuleVox(vol, 3, 6, 4, 9, 6, 1, 1.1, 0.7, cv.crystal, MAT_EMISSIVE);
      return vol;
    });

    const wings = sculptFrostSpurBatWings(`${key}_wings`, vs, 18, 21, {
      sparA: cv.scaleA,
      sparB: cv.scaleB,
      memA: cv.memA,
      memB: cv.memB,
      spurHex: cv.crystal,
    });

    return {
      rigType: 'biped_wyvern',
      hasWings: true,
      body,
      head,
      jaw,
      limbFront: null,
      limbRear,
      tail,
      wings,
      layout: {
        bodyY: 22.0 * vs,
        headPos: { x: 0, y: 26.2 * vs, z: 15.2 * vs },
        jawOffset: { x: 0, y: 13.5 * vs, z: 14.0 * vs },
        bridleLocal: { x: 0, y: 14.0 * vs, z: 19.0 * vs },
        tailPos: { x: 0, y: 21.0 * vs, z: -15.5 * vs },
        flPos: null,
        frPos: null,
        blPos: { x: -5.2 * vs, y: 21.0 * vs, z: -4.0 * vs },
        brPos: { x: 5.2 * vs, y: 21.0 * vs, z: -4.0 * vs },
        wingLPos: { x: -5.5 * vs, y: 27.2 * vs, z: 9.8 * vs },
        wingRPos: { x: 5.5 * vs, y: 27.2 * vs, z: 9.8 * vs },
        saddlePos: { x: 0, y: 31.8 * vs, z: -0.5 * vs },
        reinsPos: { x: 0, y: 36.4 * vs, z: 5.5 * vs },
        stirrupLPos: { x: -8.6 * vs, y: 19.5 * vs, z: 1.0 * vs },
        stirrupRPos: { x: 8.6 * vs, y: 19.5 * vs, z: 1.0 * vs },
      },
    };
  }

  computeArchetypeRoadAndTerrainModifiers(ctx) {
    const detersNow = ctx.altitudeAgl <= 16.5;
    if (ctx.isAirborne) {
      const mult = Math.round(this.airCruiseMultiplier * (ctx.isSprinting ? 1.24 : 1.0) * 100) / 100;
      return {
        effectiveSpeedMultiplier: mult,
        roadTerrainFactor: 1.0,
        activeTagZh: detersNow ? '冰翼龙低空掠袭 龙威惊退野兽劫匪' : '霜脊冰翼龙极寒高空高速巡航',
        detailZh: '免疫火山热浪与北境极寒乱流 | 低空掠过(<=16m)震慑惊退普通低阶野兽与劫匪',
      };
    }
    const base = ctx.isSprinting ? this.gallopSpeedMultiplier : this.trotSpeedMultiplier;
    return {
      effectiveSpeedMultiplier: base,
      roadTerrainFactor: 1.0,
      activeTagZh: '冰晶飞龙威慑巡行 (惊退低阶野兽劫匪)',
      detailZh: '上位冰龙气息震慑周围低阶野兽劫匪 | 按 [Space] 拔升 +65m 高空无视冷热灾害',
    };
  }
}

/**
 * 8) `SylvanPegasusArchetype` (`sylvan_pegasus` - 翠环银翼天马)
 * Specialty: Skims smoothly across inland lakes & coastal bay shoals, full +65m flight, zero wildlife disturbance!
 */
export class SylvanPegasusArchetype extends MountAndUtilityBeastArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'sylvan_pegasus',
      nameZh: '翠环银翼天马',
      nameEn: 'Sylvan Silverwing Pegasus',
      utilityRole: MOUNT_UTILITY_ROLES.WATER_SKIM_PEGASUS,
      specialtyTitleZh: '林海与湖湾水面踏波掠影专精',
      category: 'aerial',
      canFly: true,
      canGlideJump: true,
      wingspanMeters: 3.08,
      trotSpeedMultiplier: 1.96,
      gallopSpeedMultiplier: 2.68,
      airCruiseMultiplier: 3.10,
      climbSpeed: 10.4,
      diveSpeed: 14.6,
      maxAltitudeAgl: MAX_FLIGHT_ALTITUDE_AGL,
      steepSlopeClimbDeg: 48,
      turnRateRad: 5.9,
      waterSurfaceSkimming: true,
      zeroWildlifeDisturbance: true,
      wingFlapProfile: {
        foldedYaw: 0.18,
        foldedOuterYaw: 0.14,
        foldedDihedralZ: 0.35,
        foldedOuterDropZ: -0.36,
        flapMinZ: -0.15,
        flapMaxZ: 0.46,
        outerFlexZ: 0.23,
        diveSweepYaw: 0.32,
      },
      particleStyle: 'astral_stardust',
      ribbonColorHex: 0x6ee7b7,
      unlockMethod: 'manor_pasture_taming',
      requiredTamingPoints: 10,
      favoriteFeedId: 'feed_astral_starlight_dewgrass',
      coatVariants: [
        { id: 'silver_bough_pearl', nameZh: '银翼翠环白雪驹', coatA: 0xf8fafc, coatB: 0xe2e8f0, mane: 0xa7f3d0, glow: 0x34d399 },
        { id: 'moonwater_dapple', nameZh: '踏波月华连钱驹', coatA: 0xe2e8f0, coatB: 0xcbd5e1, mane: 0xbae6fd, glow: 0x38bdf8 },
        { id: 'starleaf_champagne', nameZh: '星叶香槟银翎驹', coatA: 0xfef3c7, coatB: 0xfde68a, mane: 0xfef9c3, glow: 0x6ee7b7 },
        { id: 'celadon_mist_pegasus', nameZh: '雾林青玉银翼驹', coatA: 0xd1fae5, coatB: 0xa7f3d0, mane: 0xecfdf5, glow: 0x10b981 },
      ],
      loreZh: '栖息于翠环古林圣泉的银翼天马，可在内陆湖面与海湾浅滩踏波滑翔如履平地，亦能振翅直上云端浮空群岛，林间穿行零惊扰野生灵兽。',
      ...config,
    });
  }

  sculptPartsBundle(vs, profile) {
    const cv = profile.coatVariant;
    const tack = MOUNT_TACK_PALETTES.emerald_ranger_bronze;
    const key = `sylvan_pegasus_${cv.id}_${profile.tackPaletteId}`;
    const coatFn = (x, y, z) => pickDither(x, y, z, cv.coatA, cv.coatB);

    const body = buildCachedBeastPart(`${key}_body`, vs, { x: 12, y: 11, z: 25 }, () => {
      const vol = new MicroVoxelVolume(25, 24, 50);
      paintEllipsoidVox(vol, 12, 11, 25, 5.0, 5.3, 16.0, coatFn, MAT_MATTE);
      sculptErgonomicSaddleVox(vol, 12, 16, 25, { ...tack, metalHex: 0xe2e8f0 }, 4, 39);
      return vol;
    });

    const head = buildCachedBeastPart(`${key}_head`, vs, { x: 8, y: 3, z: 4 }, () => {
      const vol = new MicroVoxelVolume(17, 27, 26);
      paintCapsuleVox(vol, 8, 3, 4, 8, 18, 12, 3.8, 2.8, coatFn, MAT_MATTE);
      paintCapsuleVox(vol, 8, 18, 12, 8, 15, 22, 2.8, 1.85, coatFn, MAT_MATTE);
      paintCapsuleVox(vol, 6, 19.5, 11, 5.4, 24, 11.5, 0.95, 0.48, coatFn, MAT_MATTE);
      paintCapsuleVox(vol, 10, 19.5, 11, 10.6, 24, 11.5, 0.95, 0.48, coatFn, MAT_MATTE);
      vol.set(8, 19, 14, cv.glow, MAT_EMISSIVE);
      vol.set(5, 17, 14, 0x064e3b, MAT_MATTE);
      vol.set(11, 17, 14, 0x064e3b, MAT_MATTE);
      for (let i = 0; i <= 9; i++) {
        const t = i / 9;
        paintCapsuleVox(vol, 8, 5 + t * 13, 2 + t * 7.5, 8, 4 + t * 13, -0.8 + t * 7.0, 1.15, 0.65, cv.mane, MAT_MATTE);
      }
      return vol;
    });

    const limb = buildCachedBeastPart(`${key}_limb`, vs, { x: 5, y: 20, z: 5 }, () => {
      const vol = new MicroVoxelVolume(11, 23, 11);
      paintCapsuleVox(vol, 5, 20, 5, 5, 2.4, 5.2, 2.1, 1.15, coatFn, MAT_MATTE);
      paintEllipsoidVox(vol, 5, 1.2, 5.4, 1.6, 1.2, 1.85, 0xe2e8f0, MAT_METAL);
      return vol;
    });

    const tail = buildCachedBeastPart(`${key}_tail`, vs, { x: 5, y: 16, z: 10 }, () => {
      const vol = new MicroVoxelVolume(11, 19, 13);
      paintCapsuleVox(vol, 5, 16, 10, 5, 2, 2, 1.9, 0.85, cv.mane, MAT_MATTE);
      return vol;
    });

    const wings = sculptThreeStageFeatheredWings(`${key}_wings`, vs, 16, 19, {
      covertA: 0xf8fafc,
      covertB: cv.coatB,
      secondaryA: 0xffffff,
      secondaryB: cv.mane,
      primaryA: 0xffffff,
      primaryB: 0xe2e8f0,
      armorTrimHex: 0xe2e8f0,
      emissiveTipHex: cv.glow,
    });

    return {
      rigType: 'quadruped',
      hasWings: true,
      body,
      head,
      limbFront: limb,
      limbRear: limb,
      tail,
      wings,
      layout: {
        bodyY: 21.0 * vs,
        headPos: { x: 0, y: 25.5 * vs, z: 15.0 * vs },
        bridleLocal: { x: 0, y: 14.2 * vs, z: 19.5 * vs },
        tailPos: { x: 0, y: 20.5 * vs, z: -16.8 * vs },
        flPos: { x: -4.4 * vs, y: 20.0 * vs, z: 13.0 * vs },
        frPos: { x: 4.4 * vs, y: 20.0 * vs, z: 13.0 * vs },
        blPos: { x: -4.6 * vs, y: 20.0 * vs, z: -13.0 * vs },
        brPos: { x: 4.6 * vs, y: 20.0 * vs, z: -13.0 * vs },
        wingLPos: { x: -5.0 * vs, y: 26.2 * vs, z: 10.0 * vs },
        wingRPos: { x: 5.0 * vs, y: 26.2 * vs, z: 10.0 * vs },
        saddlePos: { x: 0, y: 29.8 * vs, z: 0 },
        reinsPos: { x: 0, y: 34.5 * vs, z: 5.8 * vs },
        stirrupLPos: { x: -8.2 * vs, y: 18.5 * vs, z: 1.5 * vs },
        stirrupRPos: { x: 8.2 * vs, y: 18.5 * vs, z: 1.5 * vs },
      },
    };
  }

  computeArchetypeRoadAndTerrainModifiers(ctx) {
    if (ctx.isAirborne) {
      const mult = Math.round(this.airCruiseMultiplier * (ctx.isSprinting ? 1.24 : 1.0) * 100) / 100;
      return {
        effectiveSpeedMultiplier: mult,
        roadTerrainFactor: 1.0,
        activeTagZh: '翠环银翼天马巡天 (零惊扰灵兽)',
        detailZh: '三维高空翱翔(+65m) | 可在湖面海湾浅滩踏波滑翔 | 零惊扰野生灵兽',
      };
    }
    const onWaterOrForest =
      ctx.terrainZone === TERRAIN_ZONES.WATER_AND_SHOAL || ctx.terrainZone === TERRAIN_ZONES.DENSE_FOREST;
    const factor = onWaterOrForest ? 1.22 : 1.0;
    const base = ctx.isSprinting ? this.gallopSpeedMultiplier : this.trotSpeedMultiplier;
    return {
      effectiveSpeedMultiplier: Math.round(base * factor * 100) / 100,
      roadTerrainFactor: factor,
      activeTagZh:
        ctx.terrainZone === TERRAIN_ZONES.WATER_AND_SHOAL
          ? '银翼天马湖湾踏波滑翔'
          : '翠环天马林海静谧掠影 (零惊扰灵兽)',
      detailZh: '可在内陆湖面与海湾浅滩踏波滑翔 | 森林与水畔穿行零惊扰野生灵兽',
    };
  }
}

/**
 * 9) `CinderHellsteedArchetype` (`cinder_hellsteed` - 裂冠余烬黑曜战驹)
 * Specialty: Obsidian basalt hide with glowing dark-crimson lava hooves; unharmed surge across active volcanic basalt & ember wastes!
 */
export class CinderHellsteedArchetype extends MountAndUtilityBeastArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'cinder_hellsteed',
      nameZh: '裂冠余烬黑曜战驹',
      nameEn: 'Cindercrown Obsidian Hellsteed',
      utilityRole: MOUNT_UTILITY_ROLES.VOLCANIC_HELLSTEED,
      specialtyTitleZh: '火山玄武岩与熔岩荒原无伤驰骋专精',
      category: 'terrestrial',
      trotSpeedMultiplier: 2.02,
      gallopSpeedMultiplier: 2.82,
      steepSlopeClimbDeg: 54,
      turnRateRad: 5.8,
      volcanicLavaImmune: true,
      combatOpeningBuff: {
        buffId: 'iron_cavalry_formation_breaker_charge',
        nameZh: '铁骑破阵冲锋',
        firstStrikeBonusPct: 42,
        initiativeBonus: 38,
        tempArmorPct: 20,
        scorchingFireDamagePct: 24,
        meleeKnockbackMeters: 2.1,
        firstTurnStaggerImmune: true,
      },
      particleStyle: 'cinder_ember',
      ribbonColorHex: 0xf97316,
      unlockMethod: 'guild_promotion',
      requiredGuildRank: 'SILVER',
      favoriteFeedId: 'feed_honeyed_highland_oats',
      coatVariants: [
        { id: 'cinder_crimson_obsidian', nameZh: '裂冠暗红熔岩黑曜', rockA: 0x18181b, rockB: 0x27272a, lava: 0xdc2626, flame: 0xf97316 },
        { id: 'ashcrown_amber_basalt', nameZh: '灰冠炽金玄武战驹', rockA: 0x292524, rockB: 0x44403c, lava: 0xf59e0b, flame: 0xfef08a },
        { id: 'char_ruby_hellsteed', nameZh: '焦岩血珀魔焰战驹', rockA: 0x1f1215, rockB: 0x381d22, lava: 0xe11d48, flame: 0xfb7185 },
        { id: 'forgefire_iron_charger', nameZh: '铸铁炉火熔蹄战驹', rockA: 0x1e293b, rockB: 0x334155, lava: 0xea580c, flame: 0xfdba74 },
      ],
      loreZh: '诞生于裂冠活火山深渊的黑曜石战驹，体表流淌暗红熔岩脉络，四蹄踏出炽热熔岩蹄印，可在灼热玄武岩、火山灰与余烬地表无伤极速驰骋。',
      ...config,
    });
  }

  sculptPartsBundle(vs, profile) {
    const cv = profile.coatVariant;
    const tack = profile.tackPalette;
    const key = `cinder_hellsteed_${cv.id}_${tack.id}`;
    const obsidianFn = (x, y, z) => pickDither(x, y, z, cv.rockA, cv.rockB);

    const body = buildCachedBeastPart(`${key}_body`, vs, { x: 12, y: 11, z: 25 }, () => {
      const vol = new MicroVoxelVolume(25, 24, 50);
      for (let y = 5; y <= 17; y++) {
        for (let z = 8; z <= 42; z++) {
          for (let x = 6; x <= 18; x++) {
            const nx = (x - 12) / 5.3;
            const ny = (y - 11.2) / 5.6;
            const nz = (z - 25) / 16.4;
            if (nx * nx + ny * ny + nz * nz <= 1.0) {
              const isVein = ((x + y * 2 + z) % 11 === 0) && Math.abs(x - 12) >= 4;
              vol.set(x, y, z, isVein ? cv.lava : obsidianFn(x, y, z), isVein ? MAT_EMISSIVE : MAT_MATTE);
            }
          }
        }
      }
      sculptErgonomicSaddleVox(vol, 12, 17, 25, { ...tack, metalHex: 0x27272a, clothPrimary: 0x7f1d1d }, 4, 39);
      return vol;
    });

    const head = buildCachedBeastPart(`${key}_head`, vs, { x: 8, y: 3, z: 4 }, () => {
      const vol = new MicroVoxelVolume(17, 28, 26);
      paintCapsuleVox(vol, 8, 3, 4, 8, 18, 12, 4.0, 3.0, obsidianFn, MAT_MATTE);
      paintCapsuleVox(vol, 8, 18, 12, 8, 15, 22, 3.0, 1.95, obsidianFn, MAT_MATTE);
      // Obsidian demon-horns & blazing ember mane
      paintCapsuleVox(vol, 5.8, 20, 11, 4.2, 25.2, 8.5, 1.15, 0.52, cv.lava, MAT_EMISSIVE);
      paintCapsuleVox(vol, 10.2, 20, 11, 11.8, 25.2, 8.5, 1.15, 0.52, cv.lava, MAT_EMISSIVE);
      vol.set(5, 17, 14, cv.flame, MAT_EMISSIVE);
      vol.set(11, 17, 14, cv.flame, MAT_EMISSIVE);
      vol.set(7, 15, 22, cv.lava, MAT_EMISSIVE);
      vol.set(9, 15, 22, cv.lava, MAT_EMISSIVE);
      for (let i = 0; i <= 9; i++) {
        const t = i / 9;
        paintCapsuleVox(vol, 8, 5 + t * 13, 2 + t * 7.5, 8, 6.5 + t * 13, -1 + t * 6.8, 1.2, 0.65, i & 1 ? cv.flame : cv.lava, MAT_EMISSIVE);
      }
      return vol;
    });

    const limb = buildCachedBeastPart(`${key}_limb`, vs, { x: 5, y: 20, z: 5 }, () => {
      const vol = new MicroVoxelVolume(11, 23, 11);
      paintCapsuleVox(vol, 5, 20, 5, 5, 4.5, 5.2, 2.25, 1.35, obsidianFn, MAT_MATTE);
      // Glowing molten dark-crimson lava fetlocks & hooves!
      paintCapsuleVox(vol, 5, 4.5, 5.2, 5, 2.0, 5.3, 1.4, 1.5, cv.lava, MAT_EMISSIVE);
      paintEllipsoidVox(vol, 5, 1.2, 5.5, 1.75, 1.25, 2.0, cv.flame, MAT_EMISSIVE);
      return vol;
    });

    const tail = buildCachedBeastPart(`${key}_tail`, vs, { x: 5, y: 16, z: 10 }, () => {
      const vol = new MicroVoxelVolume(11, 19, 13);
      paintCapsuleVox(vol, 5, 16, 10, 5, 8, 5, 1.8, 1.5, cv.lava, MAT_EMISSIVE);
      paintCapsuleVox(vol, 5, 8, 5, 5, 2, 1.8, 1.6, 0.75, cv.flame, MAT_EMISSIVE);
      return vol;
    });

    return {
      rigType: 'quadruped',
      hasWings: false,
      body,
      head,
      limbFront: limb,
      limbRear: limb,
      tail,
      layout: {
        bodyY: 21.4 * vs,
        headPos: { x: 0, y: 25.8 * vs, z: 15.2 * vs },
        bridleLocal: { x: 0, y: 14.0 * vs, z: 20.0 * vs },
        tailPos: { x: 0, y: 20.8 * vs, z: -16.8 * vs },
        flPos: { x: -4.5 * vs, y: 20.0 * vs, z: 13.0 * vs },
        frPos: { x: 4.5 * vs, y: 20.0 * vs, z: 13.0 * vs },
        blPos: { x: -4.7 * vs, y: 20.0 * vs, z: -13.0 * vs },
        brPos: { x: 4.7 * vs, y: 20.0 * vs, z: -13.0 * vs },
        saddlePos: { x: 0, y: 30.6 * vs, z: 0 },
        reinsPos: { x: 0, y: 35.2 * vs, z: 5.8 * vs },
        stirrupLPos: { x: -8.4 * vs, y: 18.8 * vs, z: 1.5 * vs },
        stirrupRPos: { x: 8.4 * vs, y: 18.8 * vs, z: 1.5 * vs },
      },
    };
  }

  computeArchetypeRoadAndTerrainModifiers(ctx) {
    const inVolcano =
      ctx.terrainZone === TERRAIN_ZONES.VOLCANO_LAVA || ctx.terrainZone === TERRAIN_ZONES.HIGHLAND_PLATEAU;
    const factor = ctx.terrainZone === TERRAIN_ZONES.VOLCANO_LAVA ? 1.26 : inVolcano ? 1.12 : 1.0;
    const base = ctx.isSprinting ? this.gallopSpeedMultiplier : this.trotSpeedMultiplier;
    return {
      effectiveSpeedMultiplier: Math.round(base * factor * 100) / 100,
      roadTerrainFactor: factor,
      activeTagZh:
        ctx.terrainZone === TERRAIN_ZONES.VOLCANO_LAVA
          ? '裂冠黑曜战驹 熔岩余烬无伤极速驰骋'
          : '余烬黑曜战驹 (火山熔岩伤害免疫)',
      detailZh: '活火山灼热玄武岩与熔岩余烬地表 100% 无伤通行，并在火山荒原获得 +26% 熔蹄疾驰加成',
    };
  }
}

/**
 * 10) `AlpineRidingStagArchetype` (`alpine_riding_stag` - 圣林巨角巡林牡鹿)
 * Specialty: Multi-tined crown antlers; weaves unhindered through dense forests & winding hunter trails and vaults creeks!
 */
export class AlpineRidingStagArchetype extends MountAndUtilityBeastArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'alpine_riding_stag',
      nameZh: '圣林巨角巡林牡鹿',
      nameEn: 'Sacred Forest Great-Antlered Riding Stag',
      utilityRole: MOUNT_UTILITY_ROLES.FOREST_TRAIL_STAG,
      specialtyTitleZh: '密林与曲折猎径穿梭跃涧专精',
      category: 'terrestrial',
      canGlideJump: true,
      trotSpeedMultiplier: 1.98,
      gallopSpeedMultiplier: 2.66,
      airCruiseMultiplier: 2.35,
      steepSlopeClimbDeg: 58,
      turnRateRad: 7.4,
      ignoresSlopePenalty: true,
      creekObstacleVault: true,
      zeroWildlifeDisturbance: true,
      particleStyle: 'feather_dust',
      ribbonColorHex: 0x86efac,
      unlockMethod: 'manor_pasture_taming',
      requiredTamingPoints: 6,
      favoriteFeedId: 'feed_astral_starlight_dewgrass',
      coatVariants: [
        { id: 'ancient_amber_hart', nameZh: '古林琥珀巨角牡鹿', coatA: 0x9a5b25, coatB: 0x7c4518, ruff: 0x4a280d, antler: 0xe7d8c1, bud: 0x4ade80 },
        { id: 'silver_birch_stag', nameZh: '白桦银毛巡林牡鹿', coatA: 0xe2e8f0, coatB: 0xcbd5e1, ruff: 0x94a3b8, antler: 0xf8fafc, bud: 0x38bdf8 },
        { id: 'autumn_redwood_monarch', nameZh: '金秋红杉皇冠牡鹿', coatA: 0x992b15, coatB: 0x7c1f0e, ruff: 0x451208, antler: 0xfde68a, bud: 0xfbbf24 },
        { id: 'mosshorn_pine_hart', nameZh: '苍松翠苔巨角牡鹿', coatA: 0x6b5b45, coatB: 0x544634, ruff: 0x362d21, antler: 0xd6c7b2, bud: 0x34d399 },
      ],
      loreZh: '头顶宏伟分叉皇冠巨角的圣林巡林牡鹿，步态矫健灵巧，在茂密森林与狭窄曲折的山林猎径上如履平地，按 [Space] 可轻盈飞跃林间溪涧与倒木障碍。',
      ...config,
    });
  }

  sculptPartsBundle(vs, profile) {
    const cv = profile.coatVariant;
    const tack = MOUNT_TACK_PALETTES.emerald_ranger_bronze;
    const key = `alpine_stag_${cv.id}_${profile.tackPaletteId}`;
    const coatFn = (x, y, z) => pickDither(x, y, z, cv.coatA, cv.coatB);

    const body = buildCachedBeastPart(`${key}_body`, vs, { x: 12, y: 11, z: 24 }, () => {
      const vol = new MicroVoxelVolume(25, 24, 48);
      paintEllipsoidVox(vol, 12, 11, 24, 4.7, 5.1, 15.2, coatFn, MAT_MATTE);
      // Thick winter/forest chest ruff
      paintEllipsoidVox(vol, 12, 12, 35.5, 5.1, 5.5, 5.2, cv.ruff, MAT_MATTE);
      sculptErgonomicSaddleVox(vol, 12, 16, 24, tack, 4, 37);
      return vol;
    });

    const head = buildCachedBeastPart(`${key}_head`, vs, { x: 8, y: 3, z: 4 }, () => {
      const vol = new MicroVoxelVolume(17, 25, 24);
      paintCapsuleVox(vol, 8, 3, 4, 8, 17.5, 10.5, 3.4, 2.5, cv.ruff, MAT_MATTE);
      paintCapsuleVox(vol, 8, 17.5, 10.5, 8, 15.8, 19.5, 2.6, 1.6, coatFn, MAT_MATTE);
      // Lateral cervine ears
      paintCapsuleVox(vol, 5.8, 18.5, 10, 2.2, 20.5, 9, 0.95, 0.5, coatFn, MAT_MATTE);
      paintCapsuleVox(vol, 10.2, 18.5, 10, 13.8, 20.5, 9, 0.95, 0.5, coatFn, MAT_MATTE);
      vol.set(8, 16, 20, 0x1c1917, MAT_MATTE);
      vol.set(5, 17, 13, 0x1c1917, MAT_MATTE);
      vol.set(11, 17, 13, 0x1c1917, MAT_MATTE);
      return vol;
    });

    // Multi-tined branching crown antlers!
    const hornsOrAntlers = buildCachedBeastPart(`${key}_antlers`, vs, { x: 15, y: 1, z: 8 }, () => {
      const vol = new MicroVoxelVolume(31, 22, 18);
      for (const dir of [-1, 1]) {
        const bx = 15 + dir * 2.2;
        const mx = 15 + dir * 8.5;
        const tx = 15 + dir * 12.8;
        // Main sweeping antler beam
        paintCapsuleVox(vol, bx, 1, 8, mx, 9, 6, 1.2, 0.95, cv.antler, MAT_MATTE);
        paintCapsuleVox(vol, mx, 9, 6, tx, 18, 8, 0.95, 0.55, cv.antler, MAT_MATTE);
        // Brow tine, bez tine & royal crown fork tines
        paintCapsuleVox(vol, 15 + dir * 4.5, 4, 7.5, 15 + dir * 5.5, 8.5, 13.5, 0.78, 0.48, cv.antler, MAT_MATTE);
        paintCapsuleVox(vol, mx, 9, 6, 15 + dir * 9.5, 15.5, 12.0, 0.8, 0.5, cv.antler, MAT_MATTE);
        paintCapsuleVox(vol, 15 + dir * 11.0, 14, 7, 15 + dir * 8.8, 19.5, 4.5, 0.75, 0.48, cv.antler, MAT_MATTE);
        vol.set(Math.round(tx), 19, 8, cv.bud, MAT_EMISSIVE);
      }
      return vol;
    });

    const limb = buildCachedBeastPart(`${key}_limb`, vs, { x: 5, y: 22, z: 5 }, () => {
      const vol = new MicroVoxelVolume(11, 25, 11);
      paintCapsuleVox(vol, 5, 22, 5, 5, 2.2, 5.2, 1.9, 1.05, coatFn, MAT_MATTE);
      paintEllipsoidVox(vol, 5, 1.1, 5.4, 1.35, 1.1, 1.7, 0x1c1917, MAT_METAL);
      return vol;
    });

    const tail = buildCachedBeastPart(`${key}_tail`, vs, { x: 4, y: 6, z: 6 }, () => {
      const vol = new MicroVoxelVolume(9, 10, 9);
      paintCapsuleVox(vol, 4, 5, 6, 4, 8.2, 2.5, 1.3, 0.8, 0xf8fafc, MAT_MATTE);
      return vol;
    });

    return {
      rigType: 'quadruped',
      hasWings: false,
      body,
      head,
      hornsOrAntlers,
      limbFront: limb,
      limbRear: limb,
      tail,
      layout: {
        bodyY: 22.8 * vs,
        headPos: { x: 0, y: 27.2 * vs, z: 14.8 * vs },
        hornsOffset: { x: 0, y: 19.0 * vs, z: 10.0 * vs },
        bridleLocal: { x: 0, y: 15.0 * vs, z: 18.0 * vs },
        tailPos: { x: 0, y: 23.2 * vs, z: -15.5 * vs },
        flPos: { x: -4.2 * vs, y: 22.0 * vs, z: 12.5 * vs },
        frPos: { x: 4.2 * vs, y: 22.0 * vs, z: 12.5 * vs },
        blPos: { x: -4.4 * vs, y: 22.0 * vs, z: -12.5 * vs },
        brPos: { x: 4.4 * vs, y: 22.0 * vs, z: -12.5 * vs },
        saddlePos: { x: 0, y: 31.4 * vs, z: 0 },
        reinsPos: { x: 0, y: 36.0 * vs, z: 5.8 * vs },
        stirrupLPos: { x: -8.0 * vs, y: 20.0 * vs, z: 1.5 * vs },
        stirrupRPos: { x: 8.0 * vs, y: 20.0 * vs, z: 1.5 * vs },
      },
    };
  }

  computeArchetypeRoadAndTerrainModifiers(ctx) {
    const inForestOrTrail =
      ctx.terrainZone === TERRAIN_ZONES.DENSE_FOREST || ctx.roadTier === ROAD_TIERS.MOUNTAIN_TRAIL;
    const factor = inForestOrTrail ? 1.18 : 1.0;
    const base = ctx.isSprinting ? this.gallopSpeedMultiplier : this.trotSpeedMultiplier;
    return {
      effectiveSpeedMultiplier: Math.round(base * factor * 100) / 100,
      roadTerrainFactor: factor,
      activeTagZh: inForestOrTrail ? '圣林牡鹿密林猎径疾跃 +115%' : '巡林牡鹿灵巧穿梭 (按 [Space] 跃过溪涧)',
      detailZh: '密林与狭窄山林野路零减速如履平地 | 转向灵敏度极高 | 按 [Space] 灵巧跃过溪涧与倒木障碍',
    };
  }
}

/**
 * 11) `BactrianPackCamelArchetype` (`bactrian_pack_camel` - 荒原双峰行商驮驼)
 * Specialty: Plump twin humps, layered sand-gold to deep-umbra wool, S-curved long neck, low-saturation dark-ochre
 * linen geometric woven kilim cargo bales, antique-brass water canteens & swaying camel bell!
 * Rideable OR Co-Screen Pack Companion (`setPackBeastCompanion(true, 'bactrian_pack_camel')`)!
 * Highest carry weight bonus in the entire game (`+105 kg`), `+24%` cross-polity trade profit, and zero slowdown on
 * faulted plateaus, outer volcanic badlands/wastes, and coastal sandy beaches!
 */
export class BactrianPackCamelArchetype extends MountAndUtilityBeastArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'bactrian_pack_camel',
      nameZh: '荒原双峰行商驮驼',
      nameEn: 'Badland Twin-Hump Merchant Pack Camel',
      utilityRole: MOUNT_UTILITY_ROLES.PLATEAU_HEAVY_CAMEL,
      specialtyTitleZh: '断层高原荒漠零减速与巨量负重远贸专精',
      category: 'terrestrial',
      canBePackCompanion: true,
      trotSpeedMultiplier: 1.82,
      gallopSpeedMultiplier: 2.34,
      steepSlopeClimbDeg: 62,
      turnRateRad: 5.4,
      carryWeightBonusKg: 105,
      tradeProfitBonusPct: 24,
      gatheringHaulMultiplier: 1.45,
      campCookwareAndSupplies: true,
      ignoresSlopePenalty: true,
      zeroPlateauWildernessFatigue: true,
      saddleStraddleRad: 0.64,
      riderPelvisClearance: 0.168,
      riderSeatOffset: { x: 0, y: 0.168, z: -0.015 },
      particleStyle: 'dust',
      ribbonColorHex: 0xd6b887,
      unlockMethod: 'starter_default',
      favoriteFeedId: 'feed_sweet_clover_hay',
      coatVariants: [
        {
          id: 'sand_gold_umbra',
          nameZh: '沙金深褐双峰厚绒驼',
          coatA: 0xb88b52,
          coatB: 0x9c713c,
          woolDark: 0x54381e,
          woolMid: 0x75502c,
          belly: 0xcfb28a,
          muzzle: 0xd8c3a5,
        },
        {
          id: 'ochre_badland_camel',
          nameZh: '岩赭焦褐远征商驼',
          coatA: 0x9e683c,
          coatB: 0x82522c,
          woolDark: 0x422815,
          woolMid: 0x633d20,
          belly: 0xb89672,
          muzzle: 0xc9b195,
        },
        {
          id: 'pale_dune_flax_camel',
          nameZh: '浅麻霜金瀚海白驼',
          coatA: 0xcfb997,
          coatB: 0xb89f7a,
          woolDark: 0x6e5539,
          woolMid: 0x8f7250,
          belly: 0xe3d5be,
          muzzle: 0xede3d2,
        },
        {
          id: 'iron_ash_steppe_camel',
          nameZh: '烟褐苍岩高原重驮驼',
          coatA: 0x876c54,
          coatB: 0x6e5641,
          woolDark: 0x382a1e,
          woolMid: 0x523e2d,
          belly: 0xa8917a,
          muzzle: 0xbda995,
        },
      ],
      loreZh: '双驼峰饱满挺拔、披覆沙金至深褐分层厚绒毛的荒原双峰行商驮驼，生有优雅S形弯曲长颈，背负低饱和暗赭粗麻几何织毯货包、双侧古黄铜水囊与清脆摇晃驼铃；既可骑乘亦可作为同屏随行驮兽伴走，提供全游戏最高的 +105kg 队伍负重上限与 +24% 远距跨政体特产贸易利润，在断层高原、火山外围荒漠与海岸沙滩上零减速稳健远行。',
      ...config,
    });
  }

  sculptPartsBundle(vs, profile) {
    const cv = profile.coatVariant;
    const tack = MOUNT_TACK_PALETTES[profile.tackPaletteId] || MOUNT_TACK_PALETTES.badland_linen_ochre;
    const key = `bactrian_pack_camel_${cv.id}_${tack.id}`;

    // Layered sand-gold to deep-umbra shaggy camel wool shading
    const camelCoatFn = (x, y, z) => {
      if (y <= 7) return cv.belly;
      if (y >= 17 || (z >= 35 && y <= 14)) return pickDither(x, y, z, cv.woolDark, cv.woolMid);
      if (y >= 14) return pickDither(x, y, z, cv.woolMid, cv.coatB);
      return pickDither(x, y, z, cv.coatA, cv.coatB);
    };

    const body = buildCachedBeastPart(`${key}_body`, vs, { x: 14, y: 12, z: 25 }, () => {
      const vol = new MicroVoxelVolume(29, 28, 52);
      // Deep barrel torso & broad shoulder/hip masses
      paintEllipsoidVox(vol, 14, 12, 25, 6.1, 5.8, 16.5, camelCoatFn, MAT_MATTE);
      paintEllipsoidVox(vol, 14, 12.6, 36.5, 5.8, 5.6, 6.2, camelCoatFn, MAT_MATTE);
      // Plump Front Hump (z = 32.5) & Plump Rear Hump (z = 16.5) with thick dark-umbra crown fleece
      paintEllipsoidVox(vol, 14, 19.6, 32.5, 3.9, 5.4, 4.6, (x, y, z) =>
        y >= 22 ? cv.woolDark : pickDither(x, y, z, cv.woolMid, cv.coatA), MAT_MATTE);
      paintEllipsoidVox(vol, 14, 19.4, 16.5, 3.8, 5.2, 4.5, (x, y, z) =>
        y >= 21.8 ? cv.woolDark : pickDither(x, y, z, cv.woolMid, cv.coatA), MAT_MATTE);
      // Shaggy winter wool fringe along lower chest & upper fore-flanks
      for (let z = 31; z <= 41; z++) {
        const drop = 3 + ((hash3i(14, 5, z) & 1) ? 1 : 0);
        for (let dy = 0; dy <= drop; dy++) {
          vol.set(9, 9 - dy, z, cv.woolDark, MAT_MATTE);
          vol.set(19, 9 - dy, z, cv.woolDark, MAT_MATTE);
        }
      }
      // Carved wooden twin-hump camel saddle cradle nestled securely between the two humps (z = 24.5)
      sculptErgonomicSaddleVox(
        vol,
        14,
        17.6,
        24.5,
        {
          ...tack,
          clothPrimary: 0x7a3322,
          clothSecondary: 0xa8987e,
          metalHex: 0xb88946,
        },
        4,
        38
      );
      return vol;
    });

    // Low-saturation dark-ochre & unbleached linen geometric woven kilim cargo bales + antique-brass water canteens
    const packCargo = buildCachedBeastPart(`${key}_cargo`, vs, { x: 16, y: 12, z: 24 }, () => {
      const vol = new MicroVoxelVolume(33, 24, 48);
      const ochreCloth = 0x7a3424;
      const linenFlax = 0xb5a68e;
      const slateWeave = 0x3d4650;
      const antiqueBrass = 0xb88946;

      // Geometrized kilim carpet pattern helper (diamond & band motif, zero neon saturation)
      const kilimFn = (x, y, z) => {
        const dm = (Math.abs((z % 6) - 3) + Math.abs((y % 6) - 3));
        if (y === 9 || y === 15) return linenFlax;
        if (dm <= 1) return slateWeave;
        if (dm === 2) return linenFlax;
        return pickDither(x, y, z, ochreCloth, tack.clothPrimary);
      };

      // Left & Right heavy woven linen & dark-ochre kilim cargo bales flanking the twin humps
      for (const bx of [4, 28]) {
        paintEllipsoidVox(vol, bx, 12.0, 24.0, 3.3, 5.2, 10.6, kilimFn, MAT_MATTE);
        // Deep saddle-leather cinch harnesses & antique-bronze buckles
        for (const sz of [17, 24, 31]) {
          vol.box(bx - 2, 7, sz, bx + 2, 17, sz, tack.leatherDark, MAT_MATTE);
          vol.set(bx < 16 ? bx - 3 : bx + 3, 12, sz, antiqueBrass, MAT_METAL);
        }
        // Top rolled unbleached flax-linen spice & parchment merchant bundles
        paintCapsuleVox(vol, bx, 17.2, 18.0, bx, 17.2, 29.5, 1.85, 1.85, (x, y, z) =>
          ((z & 3) === 0 ? ochreCloth : linenFlax), MAT_MATTE);

        // Antique-brass desert water canteens (黄铜水囊) slung forward & aft on leather straps
        const canteenX = bx < 16 ? bx - 2.4 : bx + 2.4;
        paintEllipsoidVox(vol, canteenX, 10.5, 32.5, 1.45, 2.35, 2.15, antiqueBrass, MAT_METAL);
        vol.set(Math.round(canteenX), 13, 32, tack.leatherDark, MAT_MATTE);
        vol.set(Math.round(canteenX), 14, 32, 0xd4aa63, MAT_METAL);
      }

      // Cross-strapped cedarwood trade chest & rolled wool camp rug behind the rear hump
      vol.box(10, 16, 8, 22, 20, 12, tack.leatherMid, MAT_MATTE);
      vol.box(10, 18, 8, 22, 18, 12, antiqueBrass, MAT_METAL);
      paintCapsuleVox(vol, 9, 20.8, 10.0, 23, 20.8, 10.0, 1.75, 1.75, kilimFn, MAT_MATTE);
      return vol;
    });

    // S-curved long shaggy camel neck & sculpted desert-adapted camel head
    const head = buildCachedBeastPart(`${key}_head`, vs, { x: 8, y: 8, z: 3 }, () => {
      const vol = new MicroVoxelVolume(17, 30, 30);
      // Characteristic downward U/S dip of a Bactrian camel neck followed by upright column rise
      paintCapsuleVox(vol, 8, 9.5, 3.0, 8, 4.2, 10.8, 4.3, 3.7, (x, y, z) =>
        y <= 6 ? cv.woolDark : pickDither(x, y, z, cv.woolMid, cv.coatA), MAT_MATTE);
      paintCapsuleVox(vol, 8, 4.2, 10.8, 8, 20.5, 17.2, 3.6, 2.9, (x, y, z) =>
        y <= 11 && z >= 13 ? cv.woolDark : pickDither(x, y, z, cv.coatA, cv.coatB), MAT_MATTE);
      // Shaggy throat beard tuft hanging beneath the S-curve
      for (let i = 0; i <= 6; i++) {
        const t = i / 6;
        paintCapsuleVox(
          vol,
          8,
          4.5 + t * 10.0,
          9.5 + t * 6.5,
          8,
          1.4 + t * 8.2,
          10.8 + t * 6.8,
          1.45,
          0.75,
          cv.woolDark,
          MAT_MATTE
        );
      }
      // Broad camel cranium, prominent sand-shielding brow ridges & cleft muzzle
      paintEllipsoidVox(vol, 8, 22.0, 18.2, 3.3, 2.9, 3.8, (x, y, z) => pickDither(x, y, z, cv.coatA, cv.coatB), MAT_MATTE);
      paintCapsuleVox(vol, 8, 21.2, 19.5, 8, 19.2, 26.2, 2.6, 1.95, cv.muzzle, MAT_MATTE);
      // Hooded eyes under heavy sand-proof brows
      vol.box(4, 23, 18, 5, 23, 20, cv.woolMid, MAT_MATTE);
      vol.box(11, 23, 18, 12, 23, 20, cv.woolMid, MAT_MATTE);
      vol.set(5, 22, 19, 0x181310, MAT_MATTE);
      vol.set(11, 22, 19, 0x181310, MAT_MATTE);
      // Woven leather halter & antique-brass cheek rings
      vol.box(5, 20, 23, 11, 20, 23, tack.leatherDark, MAT_MATTE);
      vol.set(5, 19, 23, 0xb88946, MAT_METAL);
      vol.set(11, 19, 23, 0xb88946, MAT_METAL);
      return vol;
    });

    // Rounded furry Bactrian camel ears (articulated on earLPivot / earRPivot)
    const buildCamelEar = (isLeft) =>
      buildCachedBeastPart(`${key}_${isLeft ? 'earL' : 'earR'}`, vs, { x: 3, y: 1, z: 3 }, () => {
        const vol = new MicroVoxelVolume(7, 8, 7);
        const tx = isLeft ? 2.1 : 3.9;
        paintCapsuleVox(vol, 3, 1, 3, tx, 5.8, 3.2, 1.35, 1.05, cv.woolMid, MAT_MATTE);
        vol.set(3, 4, 4, cv.muzzle, MAT_MATTE);
        return vol;
      });

    // Heavy octagonal antique-brass caravan camel bell (摇晃驼铃)
    const neckBell = buildCachedBeastPart(`${key}_camel_bell`, vs, { x: 4, y: 7, z: 4 }, () => {
      const vol = new MicroVoxelVolume(9, 9, 9);
      vol.box(3, 6, 3, 5, 7, 5, tack.leatherDark, MAT_MATTE);
      paintEllipsoidVox(vol, 4, 3.8, 4, 2.2, 2.7, 2.2, 0xb88946, MAT_METAL);
      vol.set(4, 1, 4, 0x7d5824, MAT_METAL);
      return vol;
    });

    // Long sturdy desert-striding legs with wide cushioned two-toed sand pads
    const limb = buildCachedBeastPart(`${key}_limb`, vs, { x: 5, y: 22, z: 5 }, () => {
      const vol = new MicroVoxelVolume(11, 25, 11);
      // Shaggy upper thigh/humerus wool trousers tapering to lean lower cannon bone
      paintCapsuleVox(vol, 5, 22, 5, 5, 13.5, 5.2, 2.65, 1.85, (x, y, z) =>
        pickDither(x, y, z, cv.woolMid, cv.coatB), MAT_MATTE);
      paintCapsuleVox(vol, 5, 13.5, 5.2, 5, 2.4, 5.1, 1.55, 1.32, (x, y, z) =>
        pickDither(x, y, z, cv.coatA, cv.coatB), MAT_MATTE);
      // Broad cushioned desert foot-pad (prevents sinking in sand & ash)
      paintEllipsoidVox(vol, 5, 1.2, 5.5, 2.25, 1.15, 2.45, 0x3b2f26, MAT_MATTE);
      return vol;
    });

    const tail = buildCachedBeastPart(`${key}_tail`, vs, { x: 4, y: 14, z: 7 }, () => {
      const vol = new MicroVoxelVolume(9, 17, 10);
      paintCapsuleVox(vol, 4, 14, 7, 4, 4.5, 3.5, 1.15, 0.95, cv.coatB, MAT_MATTE);
      paintEllipsoidVox(vol, 4, 3.0, 3.0, 1.65, 2.3, 1.65, cv.woolDark, MAT_MATTE);
      return vol;
    });

    return {
      rigType: 'quadruped',
      hasWings: false,
      body,
      packCargo,
      head,
      earL: buildCamelEar(true),
      earR: buildCamelEar(false),
      neckBell,
      limbFront: limb,
      limbRear: limb,
      tail,
      layout: {
        bodyY: 23.0 * vs,
        packCargoOffset: { x: 0, y: 0.4 * vs, z: 0 },
        headPos: { x: 0, y: 24.0 * vs, z: 16.2 * vs },
        earLOffset: { x: -2.5 * vs, y: 24.2 * vs, z: 16.5 * vs },
        earROffset: { x: 2.5 * vs, y: 24.2 * vs, z: 16.5 * vs },
        bellOffset: { x: 0, y: 9.2 * vs, z: 15.2 * vs },
        bridleLocal: { x: 0, y: 19.2 * vs, z: 23.0 * vs },
        tailPos: { x: 0, y: 23.5 * vs, z: -17.2 * vs },
        flPos: { x: -4.9 * vs, y: 22.0 * vs, z: 13.5 * vs },
        frPos: { x: 4.9 * vs, y: 22.0 * vs, z: 13.5 * vs },
        blPos: { x: -5.1 * vs, y: 22.0 * vs, z: -13.2 * vs },
        brPos: { x: 5.1 * vs, y: 22.0 * vs, z: -13.2 * vs },
        saddlePos: { x: 0, y: 33.4 * vs, z: -0.5 * vs },
        reinsPos: { x: 0, y: 38.0 * vs, z: 5.5 * vs },
        stirrupLPos: { x: -9.4 * vs, y: 21.0 * vs, z: 0.5 * vs },
        stirrupRPos: { x: 9.4 * vs, y: 21.0 * vs, z: 0.5 * vs },
      },
    };
  }

  computeArchetypeRoadAndTerrainModifiers(ctx) {
    const raw = String(ctx.rawBiome || '').toLowerCase();
    const isPlateau = ctx.terrainZone === TERRAIN_ZONES.HIGHLAND_PLATEAU;
    const isVolcanicOuter = ctx.terrainZone === TERRAIN_ZONES.VOLCANO_LAVA;
    const isCoastalBeach =
      ctx.terrainZone === TERRAIN_ZONES.WATER_AND_SHOAL ||
      raw.includes('beach') ||
      raw.includes('coast') ||
      raw.includes('dune') ||
      raw.includes('sand') ||
      raw.includes('滩') ||
      raw.includes('沙');

    let factor = 1.04;
    let label = '双峰商驼重装远行 (+105kg 负重 / +24% 商贸利润)';
    if (isPlateau || isVolcanicOuter || isCoastalBeach) {
      factor = 1.16;
      label = isPlateau
        ? '断层高原商驼稳行零减速 (+105kg / +24% 远贸)'
        : isVolcanicOuter
          ? '火山外围荒漠厚掌稳行零减速 (+105kg / +24% 远贸)'
          : '海岸沙滩宽趾踏沙零减速 (+105kg / +24% 远贸)';
    }
    const base = ctx.isSprinting ? this.gallopSpeedMultiplier : this.trotSpeedMultiplier;
    return {
      effectiveSpeedMultiplier: Math.round(base * factor * 100) / 100,
      roadTerrainFactor: factor,
      activeTagZh: label,
      detailZh: '全游戏最高队伍负重 +105kg | 远距跨政体跑商特产利润 +24% | 断层高原、火山外围荒漠与海岸沙滩零减速',
    };
  }
}

/**
 * 12) `NomadSteppeCourserArchetype` (`nomad_steppe_courser` - 敕勒苍风草原追风驹)
 * Specialty: Streamlined athletic equine torso, sand-white / chestnut-bay coat with raven-black mane & tail,
 * and nomad carved leather saddle! Maintains `>= 2.05x` free-gallop cruise speed across open grasslands,
 * plateau meadows, and rolling hills even completely off the 4-tier road network!
 */
export class NomadSteppeCourserArchetype extends MountAndUtilityBeastArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'nomad_steppe_courser',
      nameZh: '敕勒苍风草原追风驹',
      nameEn: 'Chilei Galewind Steppe Nomad Courser',
      utilityRole: MOUNT_UTILITY_ROLES.STEPPE_FREE_COURSER,
      specialtyTitleZh: '无路草原台地与缓丘自由驰骋专精',
      category: 'terrestrial',
      trotSpeedMultiplier: 2.13,
      gallopSpeedMultiplier: 2.88,
      steepSlopeClimbDeg: 54,
      turnRateRad: 6.8,
      carryWeightBonusKg: 35,
      ignoresSlopePenalty: true,
      zeroPlateauWildernessFatigue: true,
      combatOpeningBuff: {
        buffId: 'iron_cavalry_formation_breaker_charge',
        nameZh: '铁骑破阵冲锋',
        firstStrikeBonusPct: 38,
        initiativeBonus: 48,
        evasionBonusPct: 18,
        meleeKnockbackMeters: 1.6,
        firstTurnStaggerImmune: true,
      },
      particleStyle: 'dust',
      ribbonColorHex: 0xe6dcc8,
      unlockMethod: 'starter_default',
      favoriteFeedId: 'feed_honeyed_highland_oats',
      coatVariants: [
        {
          id: 'sand_white_raven_mane',
          nameZh: '沙白乌鬃敕勒追风驹',
          coatA: 0xe3dacb,
          coatB: 0xcfc3af,
          belly: 0xede6da,
          mane: 0x17191c,
          sock: 0x22252a,
          hasBlaze: false,
          hasSocks: false,
        },
        {
          id: 'chestnut_bay_raven_mane',
          nameZh: '枣骝乌鬃苍风骏驹',
          coatA: 0x8a381e,
          coatB: 0x6e2a15,
          belly: 0x572010,
          mane: 0x141619,
          sock: 0x1c1e22,
          hasBlaze: true,
          hasSocks: false,
        },
        {
          id: 'buckskin_dune_dorsal',
          nameZh: '黄骠墨脊草原千里驹',
          coatA: 0xc49a5e,
          coatB: 0xa88049,
          belly: 0x8f6b3a,
          mane: 0x181a1e,
          sock: 0x1f2226,
          hasBlaze: true,
          hasSocks: false,
        },
        {
          id: 'ash_roan_steppe_wind',
          nameZh: '苍灰铁蹄瀚海游牧驹',
          coatA: 0x9aa3ad,
          coatB: 0x7e8894,
          belly: 0xb6bec7,
          mane: 0x16191d,
          sock: 0x1e2228,
          hasBlaze: true,
          hasSocks: true,
        },
      ],
      loreZh: '躯干流线健美、胸廓深阔耐力惊人的敕勒苍风草原追风驹，兼具沙白配乌黑长鬃或深枣骝配墨黑尾鬃等经典毛色，鞍配草原部族雕花深褐皮鞍、古青铜马镫与游牧角弓皮囊；即便脱离四级道路网络，在开阔草原、高原草甸与起伏缓丘间仍保持 2.05x 以上无拘自由驰骋速度。',
      ...config,
    });
  }

  sculptPartsBundle(vs, profile) {
    const cv = profile.coatVariant;
    const tack = MOUNT_TACK_PALETTES[profile.tackPaletteId] || MOUNT_TACK_PALETTES.nomad_carved_leather;
    const key = `nomad_steppe_courser_${cv.id}_${tack.id}_b${profile.hasBlazeStar ? 1 : 0}`;
    const coatFn = (x, y, z) => {
      // Dark dorsal eel-stripe characteristic of hardy steppe horses
      if (y >= 16 && Math.abs(x - 12) === 0 && z >= 10 && z <= 40) return cv.mane;
      if (y <= 7) return cv.belly;
      return pickDither(x, y, z, cv.coatA, cv.coatB);
    };

    const body = buildCachedBeastPart(`${key}_body`, vs, { x: 12, y: 11, z: 25 }, () => {
      const vol = new MicroVoxelVolume(25, 24, 52);
      // Streamlined deep-chested steppe courser ribcage + tucked athletic waist + muscular croup
      paintEllipsoidVox(vol, 12, 11.4, 35.5, 5.2, 5.6, 7.8, coatFn, MAT_MATTE);
      paintEllipsoidVox(vol, 12, 11.2, 24.5, 4.7, 5.0, 12.2, coatFn, MAT_MATTE);
      paintEllipsoidVox(vol, 12, 11.8, 12.2, 5.0, 5.1, 7.0, coatFn, MAT_MATTE);

      // Nomad carved saddlecloth skirt with dark crimson-ochre felt, slate grey-blue border & antique-bronze studs
      for (let z = 17; z <= 32; z++) {
        for (let dy = 0; dy <= 4; dy++) {
          const y = 14 - dy;
          const isBorder = dy === 4 || z === 17 || z === 32;
          const isCarvedStud = dy === 3 && ((z & 1) === 0);
          const col = isCarvedStud
            ? 0xba8d49
            : isBorder
              ? 0x425363
              : ((z + dy) & 2) === 0
                ? 0x6e2b20
                : tack.leatherMid;
          const mat = isCarvedStud ? MAT_METAL : MAT_MATTE;
          vol.set(7, y, z, col, mat);
          vol.set(17, y, z, col, mat);
        }
      }

      // Nomad carved leather saddle with high arched antique-bronze pommel & cantle plates
      sculptErgonomicSaddleVox(
        vol,
        12,
        16.2,
        25.0,
        {
          ...tack,
          leatherDark: 0x331d11,
          leatherMid: 0x5c3720,
          clothPrimary: 0x6e2b20,
          clothSecondary: 0x425363,
          metalHex: 0xba8d49,
        },
        4,
        39
      );

      // Carved leather steppe horn-bow gorytos case on left rear flank & braided raven horsehair tassel on breast-strap
      paintCapsuleVox(vol, 6.5, 11.0, 18.0, 6.5, 15.2, 11.5, 1.15, 0.85, 0x4a2b18, MAT_MATTE);
      vol.set(6, 13, 15, 0xba8d49, MAT_METAL);
      paintCapsuleVox(vol, 7.5, 12.5, 41.0, 16.5, 12.5, 41.0, 0.85, 0.85, 0x331d11, MAT_MATTE);
      vol.set(12, 12, 43, 0xba8d49, MAT_METAL);
      vol.box(12, 8, 42, 12, 11, 42, cv.mane, MAT_MATTE);
      return vol;
    });

    const head = buildCachedBeastPart(`${key}_head`, vs, { x: 8, y: 3, z: 4 }, () => {
      const vol = new MicroVoxelVolume(17, 28, 27);
      // Lean chiselled steppe courser neck & refined wind-cutting muzzle
      paintCapsuleVox(vol, 8, 3, 4, 8, 18.0, 12.5, 3.7, 2.75, coatFn, MAT_MATTE);
      paintCapsuleVox(vol, 8, 18.0, 12.5, 8, 14.8, 22.8, 2.75, 1.8, coatFn, MAT_MATTE);
      // Alert forward-pricked ears with dark raven tips
      paintCapsuleVox(vol, 6, 20.0, 11.5, 5.4, 24.4, 12.4, 0.95, 0.48, (x, y) => (y >= 23 ? cv.mane : cv.coatA), MAT_MATTE);
      paintCapsuleVox(vol, 10, 20.0, 11.5, 10.6, 24.4, 12.4, 0.95, 0.48, (x, y) => (y >= 23 ? cv.mane : cv.coatA), MAT_MATTE);
      if (profile.hasBlazeStar) {
        paintCapsuleVox(vol, 8, 19.0, 14.0, 8, 16.0, 22.0, 0.78, 0.55, 0xf5f2eb, MAT_MATTE);
      }
      // Flowing raven-black wind-streamed mane + forelock tuft
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        paintCapsuleVox(
          vol,
          8,
          4.8 + t * 13.8,
          2.2 + t * 8.0,
          8,
          3.4 + t * 13.4,
          -1.4 + t * 7.4,
          1.28,
          0.72,
          cv.mane,
          MAT_MATTE
        );
      }
      paintCapsuleVox(vol, 8, 21.0, 12.5, 8, 18.5, 16.2, 0.85, 0.45, cv.mane, MAT_MATTE);
      // Carved nomad bridle & antique-bronze cheek medallions
      vol.box(6, 15, 19, 10, 15, 19, 0x331d11, MAT_MATTE);
      vol.set(6, 15, 20, 0xba8d49, MAT_METAL);
      vol.set(10, 15, 20, 0xba8d49, MAT_METAL);
      vol.set(5, 17, 14, 0x121417, MAT_MATTE);
      vol.set(11, 17, 14, 0x121417, MAT_MATTE);
      return vol;
    });

    const limb = buildCachedBeastPart(`${key}_limb`, vs, { x: 5, y: 20, z: 5 }, () => {
      const vol = new MicroVoxelVolume(11, 23, 11);
      paintCapsuleVox(vol, 5, 20, 5, 5, 10.6, 5.4, 2.05, 1.38, coatFn, MAT_MATTE);
      const sockCol = profile.hasWhiteSocks ? 0xebe6dc : cv.sock;
      paintCapsuleVox(vol, 5, 10.6, 5.4, 5, 2.4, 5.1, 1.32, 1.1, sockCol, MAT_MATTE);
      paintEllipsoidVox(vol, 5, 1.2, 5.4, 1.58, 1.22, 1.85, 0x1c2026, MAT_METAL);
      return vol;
    });

    const tail = buildCachedBeastPart(`${key}_tail`, vs, { x: 5, y: 16, z: 11 }, () => {
      const vol = new MicroVoxelVolume(11, 19, 14);
      // Long streaming raven-black steppe horse tail bound at the dock with a crimson-ochre leather cord
      vol.box(4, 15, 9, 6, 17, 11, 0x6e2b20, MAT_MATTE);
      paintCapsuleVox(vol, 5, 15.5, 10.2, 5, 9.5, 5.2, 1.65, 2.15, cv.mane, MAT_MATTE);
      paintCapsuleVox(vol, 5, 9.5, 5.2, 5, 1.8, 1.2, 2.1, 0.85, cv.mane, MAT_MATTE);
      return vol;
    });

    return {
      rigType: 'quadruped',
      hasWings: false,
      body,
      head,
      limbFront: limb,
      limbRear: limb,
      tail,
      layout: {
        bodyY: 21.2 * vs,
        headPos: { x: 0, y: 25.8 * vs, z: 15.5 * vs },
        bridleLocal: { x: 0, y: 14.5 * vs, z: 20.0 * vs },
        tailPos: { x: 0, y: 20.8 * vs, z: -17.0 * vs },
        flPos: { x: -4.3 * vs, y: 20.0 * vs, z: 13.2 * vs },
        frPos: { x: 4.3 * vs, y: 20.0 * vs, z: 13.2 * vs },
        blPos: { x: -4.5 * vs, y: 20.0 * vs, z: -13.2 * vs },
        brPos: { x: 4.5 * vs, y: 20.0 * vs, z: -13.2 * vs },
        saddlePos: { x: 0, y: 30.0 * vs, z: 0 },
        reinsPos: { x: 0, y: 34.8 * vs, z: 6.0 * vs },
        stirrupLPos: { x: -8.0 * vs, y: 18.6 * vs, z: 1.5 * vs },
        stirrupRPos: { x: 8.0 * vs, y: 18.6 * vs, z: 1.5 * vs },
      },
    };
  }

  computeArchetypeRoadAndTerrainModifiers(ctx) {
    const raw = String(ctx.rawBiome || '').toLowerCase();
    const isSteppeGrasslandOrHills =
      ctx.terrainZone === TERRAIN_ZONES.ALLUVIAL_PLAIN ||
      ctx.terrainZone === TERRAIN_ZONES.HIGHLAND_PLATEAU ||
      raw.includes('grass') ||
      raw.includes('steppe') ||
      raw.includes('meadow') ||
      raw.includes('hill') ||
      raw.includes('plain') ||
      raw.includes('prairie') ||
      raw.includes('草原') ||
      raw.includes('草甸') ||
      raw.includes('山丘') ||
      raw.includes('平原');

    let factor = 1.0;
    let label = '敕勒追风驹轻骑巡航';
    if (isSteppeGrasslandOrHills) {
      // Maintains 2.13x cruise (and up to 2.99x gallop) even completely off the 4-tier road network!
      factor = ctx.roadTier === ROAD_TIERS.WILDERNESS ? 1.0 : 1.04;
      label =
        ctx.roadTier === ROAD_TIERS.WILDERNESS
          ? '无路草原缓丘自由驰骋 2.13x'
          : '苍风草原追风疾驰 2.22x';
    } else if (ctx.terrainZone === TERRAIN_ZONES.MUD_AND_MARSH || ctx.terrainZone === TERRAIN_ZONES.SNOW_MOUNTAIN) {
      factor = 0.86;
      label = '深沼积雪收缰稳行';
    }
    const base = ctx.isSprinting ? this.gallopSpeedMultiplier : this.trotSpeedMultiplier;
    const eff = Math.max(
      isSteppeGrasslandOrHills ? 2.05 : 1.5,
      Math.round(base * factor * 100) / 100
    );
    return {
      effectiveSpeedMultiplier: eff,
      roadTerrainFactor: factor,
      activeTagZh: label,
      detailZh: '脱离四级路网在开阔草原、高原草甸与缓丘间仍保持 2.05x 以上自由驰骋速度 | 极高转向灵敏度',
    };
  }
}

/**
 * 13) `TamedGiantSlimeArchetype` (`tamed_giant_slime` - 驯化巨型果冻史莱姆弹跳坐骑)
 * Subspecies: 苍蓝净水 / 翡翠薄荷 / 琥珀蜜桃 (0.042m greedy micro-voxel stepped translucent gel + floating tame-contract core)
 * Specialty: Poison/acid swamp immunity, 100% zero fall-damage elastic buffer, +6.5m charged dark-river high-bounce vault,
 *            and resting sewage-to-clean-water filtration!
 */
export class TamedGiantSlimeArchetype extends MountAndUtilityBeastArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'tamed_giant_slime',
      nameZh: '驯化巨型果冻史莱姆',
      nameEn: 'Tamed Giant Jelly-Bounce Slime',
      utilityRole: MOUNT_UTILITY_ROLES.GELATINOUS_BOUNCE_BUFFER_SLIME,
      specialtyTitleZh: '毒沼无伤通行与断崖100%零伤弹性缓冲高弹专精',
      category: 'amphibious_isekai',
      canFly: false,
      canGlideJump: true,
      trotSpeedMultiplier: 1.92,
      gallopSpeedMultiplier: 2.62,
      steepSlopeClimbDeg: 62,
      turnRateRad: 7.4,
      carryWeightBonusKg: 35,
      campCookwareAndSupplies: true,
      ignoresSlopePenalty: true,
      ignoresMudPenalty: true,
      waterSurfaceSkimming: true,
      creekObstacleVault: true,
      poisonAcidSwampImmune: true,
      fallDamageReductionPct: 100,
      elasticBounceJumpHeightM: 6.5,
      filtersSewageToPureWater: true,
      labyrinthSubterraneanCapable: true,
      saddleStraddleRad: 0.64,
      riderPelvisClearance: 0.148,
      riderHipAbduction: 0.046,
      riderKneeBendRad: -0.22,
      riderTorsoLeanRad: 0.038,
      particleStyle: 'emerald_cloud',
      ribbonColorHex: 0x38bdf8,
      unlockMethod: 'manor_pasture_taming',
      requiredTamingPoints: 80,
      requiredGuildRank: 'SILVER',
      favoriteFeedId: 'feed_astral_starlight_dewgrass',
      coatVariants: [
        {
          id: 'azure_purewater_gel',
          nameZh: '苍蓝净水凝胶',
          gelOuterA: 0x38bdf8,
          gelOuterB: 0x0284c7,
          gelHighlight: 0xe0f2fe,
          coreCrystal: 0x7dd3fc,
          runeGold: 0xfde68a,
        },
        {
          id: 'emerald_mint_gel',
          nameZh: '翡翠薄荷凝胶',
          gelOuterA: 0x34d399,
          gelOuterB: 0x059669,
          gelHighlight: 0xd1fae5,
          coreCrystal: 0x6ee7b7,
          runeGold: 0xfef08a,
        },
        {
          id: 'amber_peach_gel',
          nameZh: '琥珀蜜桃凝胶',
          gelOuterA: 0xfb923c,
          gelOuterB: 0xe11d48,
          gelHighlight: 0xffe4e6,
          coreCrystal: 0xfda4af,
          runeGold: 0xfef3c7,
        },
      ],
      loreZh: '圆润层叠的半透明微体素凝胶躯体内悬浮着温和发光的驯化契约魔核，顶部陷嵌防滑皮革软垫鞍座与双侧行军铁锅木勺挂钩；不仅能无伤横渡毒沼酸液、蓄力弹跳 +6.5m 飞越地下暗河，自任意高崖或多层迷宫断崖坠落更享 100% 零伤害果冻缓冲，驻留小憩时还能自动过滤周边污水产出清冽净水。',
      ...config,
    });
  }

  sculptPartsBundle(vs, profile) {
    const cv = profile.coatVariant;
    const tack = profile.tackPalette;
    const key = `tamed_giant_slime_${cv.id}_${tack.id}`;
    const gelFn = (x, y, z) =>
      (x + y + z) % 7 === 0 ? cv.gelHighlight : pickDither(x, y, z, cv.gelOuterA, cv.gelOuterB);

    // 1. Opaque recessed anti-slip leather saddle pad & brass harness rings seated on top of gel crown
    const body = buildCachedBeastPart(`${key}_saddle_base`, vs, { x: 11, y: 4, z: 13 }, () => {
      const vol = new MicroVoxelVolume(23, 12, 27);
      // Anti-slip quilted leather cushion base sunken into top gel basin
      paintEllipsoidVox(vol, 11, 4, 13, 6.2, 2.2, 7.6, tack.leatherDark, MAT_MATTE);
      sculptErgonomicSaddleVox(vol, 11, 5, 13, tack, 4, 21);
      // Brass D-ring tie-downs around saddle skirt
      for (const rx of [5, 17]) {
        for (const rz of [8, 18]) {
          vol.set(rx, 5, rz, tack.metalHex, MAT_METAL);
        }
      }
      return vol;
    });

    // 2. Bilateral camp cookware hooks: forged iron S-hooks + seasoned mini cast-iron soup pot & wooden ladle/flask
    const packCargo = buildCachedBeastPart(`${key}_camp_pot_hooks`, vs, { x: 15, y: 9, z: 9 }, () => {
      const vol = new MicroVoxelVolume(31, 14, 19);
      // Left hook + mini cast-iron stew pot with brass lid knob
      paintCapsuleVox(vol, 8, 11, 9, 4, 10, 9, 0.9, 0.8, tack.metalHex, MAT_METAL);
      paintEllipsoidVox(vol, 3.5, 6.5, 9, 2.8, 2.6, 2.8, 0x1f242d, MAT_METAL);
      paintEllipsoidVox(vol, 3.5, 9.0, 9, 2.5, 0.9, 2.5, 0x374151, MAT_METAL);
      vol.set(3, 10, 9, tack.metalHex, MAT_METAL);
      // Right hook + carved wooden soup ladle & pure-water glass flask
      paintCapsuleVox(vol, 22, 11, 9, 26, 10, 9, 0.9, 0.8, tack.metalHex, MAT_METAL);
      paintCapsuleVox(vol, 26.5, 10.5, 7.5, 26.5, 4.5, 7.5, 0.75, 1.25, 0x92400e, MAT_MATTE);
      paintEllipsoidVox(vol, 26.5, 6.5, 11.5, 2.1, 2.5, 2.1, cv.coreCrystal, MAT_EMISSIVE);
      vol.set(26, 9, 11, tack.leatherMid, MAT_MATTE);
      return vol;
    });

    // 3. Suspended inner glowing tame-contract mana core (octagram crystal + orbiting contract rune pips)
    const slimeCore = buildCachedBeastPart(`${key}_contract_core`, vs, { x: 7, y: 7, z: 7 }, () => {
      const vol = new MicroVoxelVolume(15, 15, 15);
      paintEllipsoidVox(vol, 7, 7, 7, 3.2, 3.2, 3.2, cv.coreCrystal, MAT_EMISSIVE);
      paintTorusXYVox(vol, 7, 7, 7, 4.8, 0.85, cv.runeGold, MAT_METAL, cv.gelHighlight);
      for (const [px, py, pz] of [[2, 7, 7], [12, 7, 7], [7, 12, 7], [7, 2, 7], [7, 7, 12], [7, 7, 2]]) {
        vol.set(px, py, pz, cv.runeGold, MAT_EMISSIVE);
      }
      return vol;
    });

    // 4. Stepped rounded multi-layer translucent micro-voxel gel dome (0 smooth primitives!)
    const slimeGelOuter = buildCachedBeastPart(`${key}_gel_outer`, vs, { x: 17, y: 0, z: 18 }, () => {
      const vol = new MicroVoxelVolume(35, 26, 37);
      // Layered plump pear-dome stepped voxel contour
      paintEllipsoidVox(vol, 17, 11, 18, 14.6, 11.2, 15.6, gelFn, MAT_MATTE);
      // Broad elastic cushion base skirt ripples
      paintEllipsoidVox(vol, 17, 4.5, 18, 15.8, 4.2, 16.6, gelFn, MAT_MATTE);
      // Carve top recessed saddle pocket & hollow inner chamber around the glowing contract core
      for (let z = 4; z <= 32; z++) {
        for (let y = 1; y <= 24; y++) {
          for (let x = 3; x <= 31; x++) {
            const dx = (x - 17) / 6.2;
            const dyCore = (y - 11) / 5.4;
            const dz = (z - 18) / 6.8;
            if (dx * dx + dyCore * dyCore + dz * dz < 1.0) {
              vol.set(x, y, z, 0, 0);
            }
            // Top saddle recess
            const sdx = (x - 17) / 6.4;
            const sdz = (z - 17.5) / 7.8;
            if (y >= 20 && sdx * sdx + sdz * sdz < 1.0) {
              vol.set(x, y, z, 0, 0);
            }
          }
        }
      }
      // Expressive translucent gel cheek highlights
      vol.set(12, 15, 31, cv.gelHighlight, MAT_EMISSIVE);
      vol.set(22, 15, 31, cv.gelHighlight, MAT_EMISSIVE);
      return vol;
    });

    // Front contract-crest & bridle loop, bilateral pseudopod bounce lobes, and trailing gel droplet wake
    const head = buildCachedBeastPart(`${key}_brow`, vs, { x: 5, y: 3, z: 3 }, () => {
      const vol = new MicroVoxelVolume(11, 8, 9);
      paintEllipsoidVox(vol, 5, 4, 4, 3.6, 2.4, 3.0, gelFn, MAT_MATTE);
      vol.set(3, 4, 6, tack.metalHex, MAT_METAL);
      vol.set(7, 4, 6, tack.metalHex, MAT_METAL);
      vol.set(5, 5, 7, cv.runeGold, MAT_EMISSIVE);
      return vol;
    });

    const limbRear = buildCachedBeastPart(`${key}_lobe`, vs, { x: 4, y: 4, z: 5 }, () => {
      const vol = new MicroVoxelVolume(9, 7, 11);
      paintEllipsoidVox(vol, 4, 3, 5, 3.2, 2.2, 4.2, gelFn, MAT_MATTE);
      return vol;
    });

    const tail = buildCachedBeastPart(`${key}_wake`, vs, { x: 4, y: 3, z: 6 }, () => {
      const vol = new MicroVoxelVolume(9, 7, 9);
      paintEllipsoidVox(vol, 4, 3, 4, 2.8, 2.0, 3.2, gelFn, MAT_MATTE);
      vol.set(4, 4, 1, cv.gelHighlight, MAT_EMISSIVE);
      return vol;
    });

    return {
      rigType: 'gelatinous_slime',
      hasWings: false,
      body,
      packCargo,
      slimeCore,
      slimeGelOuter,
      head,
      jaw: null,
      limbFront: null,
      limbRear,
      tail,
      wings: null,
      layout: {
        bodyY: 18.5 * vs,
        packCargoOffset: { x: 0, y: -1.5 * vs, z: -1.0 * vs },
        slimeCorePos: { x: 0, y: 11.2 * vs, z: 0.2 * vs },
        slimeGelOuterPos: { x: 0, y: 0.0, z: 0.0 },
        headPos: { x: 0, y: 15.5 * vs, z: 12.2 * vs },
        bridleLocal: { x: 0, y: 1.0 * vs, z: 3.0 * vs },
        tailPos: { x: 0, y: 3.5 * vs, z: -14.8 * vs },
        flPos: null,
        frPos: null,
        blPos: { x: -12.5 * vs, y: 3.2 * vs, z: 0 },
        brPos: { x: 12.5 * vs, y: 3.2 * vs, z: 0 },
        saddlePos: { x: 0, y: 21.6 * vs, z: -0.4 * vs },
        reinsPos: { x: 0, y: 25.0 * vs, z: 5.2 * vs },
        stirrupLPos: { x: -8.8 * vs, y: 12.5 * vs, z: 0.8 * vs },
        stirrupRPos: { x: 8.8 * vs, y: 12.5 * vs, z: 0.8 * vs },
      },
    };
  }

  computeArchetypeRoadAndTerrainModifiers(ctx) {
    const raw = String(ctx.rawBiome || '').toLowerCase();
    const inMarshOrRiverOrLab =
      ctx.terrainZone === TERRAIN_ZONES.MUD_AND_MARSH ||
      ctx.terrainZone === TERRAIN_ZONES.WATER_AND_SHOAL ||
      raw.includes('poison') ||
      raw.includes('acid') ||
      raw.includes('swamp') ||
      raw.includes('labyrinth') ||
      raw.includes('dungeon') ||
      raw.includes('毒') ||
      raw.includes('沼') ||
      raw.includes('迷宫');
    const base = ctx.isSprinting ? this.gallopSpeedMultiplier : this.trotSpeedMultiplier;
    const factor = inMarshOrRiverOrLab ? 1.15 : 1.04;
    return {
      effectiveSpeedMultiplier: Math.round(base * factor * 100) / 100,
      roadTerrainFactor: factor,
      activeTagZh: inMarshOrRiverOrLab
        ? '果冻史莱姆毒沼暗河无伤高弹通行 (+6.5m越障 / 100%坠落缓冲)'
        : '果冻史莱姆Q弹缓冲行进 (100%零坠伤 / 驻留滤水)',
      detailZh: '毒沼酸液100%无伤 | 多层断崖坠落100%零伤害弹性缓冲 | [Space] +6.5m 跨暗河蓄力高弹跳 | 驻留过滤污水产出净水',
    };
  }
}

/**
 * 14) `TamedCrimsonDrakeArchetype` (`tamed_crimson_drake` - 驯化赤鳞迷宫滑翔亚龙)
 * Subspecies: 熔岩赤铜 / 黑曜金纹 / 古翠龙鳞 (0.042m greedy micro-voxel layered dragon scales, twin horns, foldable wing-claws & tail maul)
 * Specialty: Volcanic lava / Demon-Eclipse crimson miasma / deep labyrinth pressure immunity, +42m low-to-mid altitude
 *            high-speed thermal dash gliding, and Turn-1 [Drake Deterrence Roar] party initiative & fire-resistance buff!
 */
export class TamedCrimsonDrakeArchetype extends MountAndUtilityBeastArchetypeBase {
  constructor(config = {}) {
    super({
      archetypeId: 'tamed_crimson_drake',
      nameZh: '驯化赤鳞迷宫滑翔亚龙',
      nameEn: 'Tamed Crimson-Scale Labyrinth Gliding Drake',
      utilityRole: MOUNT_UTILITY_ROLES.LABYRINTH_THERMAL_GLIDE_DRAKE,
      specialtyTitleZh: '熔岩蚀日迷宫疾行与+42m热流冲刺滑翔专精',
      category: 'aerial',
      canFly: true,
      canGlideJump: true,
      wingspanMeters: 3.36,
      trotSpeedMultiplier: 2.02,
      gallopSpeedMultiplier: 2.84,
      airCruiseMultiplier: 3.36,
      climbSpeed: 10.6,
      diveSpeed: 17.4,
      maxAltitudeAgl: 42.0,
      thermalDashGlideCeilingM: 42.0,
      steepSlopeClimbDeg: 58,
      turnRateRad: 5.5,
      ignoresSlopePenalty: true,
      volcanicLavaImmune: true,
      eclipseMiasmaAndLabyrinthImmune: true,
      labyrinthSubterraneanCapable: true,
      intimidatesLowTierHostiles: true,
      combatOpeningBuff: {
        buffId: 'drake_deterrence_roar',
        nameZh: '亚龙威慑咆哮',
        initiativeBonus: 3,
        fireResistancePct: 30,
        enemyMoraleAttackPenalty: -2,
      },
      wingFlapProfile: {
        foldedYaw: 0.22,
        foldedOuterYaw: 0.16,
        foldedDihedralZ: 0.36,
        foldedOuterDropZ: -0.36,
        flapMinZ: -0.18,
        flapMaxZ: 0.48,
        outerFlexZ: 0.26,
        diveSweepYaw: 0.36,
      },
      saddleStraddleRad: 0.63,
      riderPelvisClearance: 0.155,
      riderHipAbduction: 0.045,
      riderKneeBendRad: -0.24,
      riderTorsoLeanRad: 0.056,
      particleStyle: 'cinder_ember',
      ribbonColorHex: 0xf97316,
      unlockMethod: 'guild_promotion',
      requiredGuildRank: 'GOLD',
      favoriteFeedId: 'feed_prime_venison_jerky',
      coatVariants: [
        {
          id: 'magma_red_copper',
          nameZh: '熔岩赤铜龙鳞',
          scaleA: 0xb91c1c,
          scaleB: 0x7f1d1d,
          plateHex: 0xd97706,
          memA: 0x991b1b,
          memB: 0x450a0a,
          hornHex: 0xfbbf24,
        },
        {
          id: 'obsidian_gold_vein',
          nameZh: '黑曜金纹龙鳞',
          scaleA: 0x292524,
          scaleB: 0x1c1917,
          plateHex: 0xf59e0b,
          memA: 0x44403c,
          memB: 0x78350f,
          hornHex: 0xfde047,
        },
        {
          id: 'ancient_jade_drake',
          nameZh: '古翠青金龙鳞',
          scaleA: 0x065f46,
          scaleB: 0x064e3b,
          plateHex: 0xd97706,
          memA: 0x047857,
          memB: 0x134e4a,
          hornHex: 0x6ee7b7,
        },
      ],
      loreZh: '生有威猛后掠双角、厚重层叠微体素龙鳞背甲、可折叠翼爪骨翼与重型平衡尾锤的四足滑翔亚龙，配铆钉龙骑战鞍；在活火山熔岩带、魔王蚀日绯红瘴雾与地下深层巨窟中皆可无视威压疾驰，借热气流可拔升至 +42m 高速掠地滑翔，并在战斗开场赋予全队《亚龙威慑咆哮》先攻与火抗加成。',
      ...config,
    });
  }

  sculptPartsBundle(vs, profile) {
    const cv = profile.coatVariant;
    const tack = profile.tackPalette;
    const key = `tamed_crimson_drake_${cv.id}_${tack.id}`;
    const scaleFn = (x, y, z) => pickDither(x, y, z, cv.scaleA, cv.scaleB);

    // Quadrupedal armored drake torso with overlapping dorsal scale plates & riveted war saddle
    const body = buildCachedBeastPart(`${key}_body`, vs, { x: 14, y: 12, z: 26 }, () => {
      const vol = new MicroVoxelVolume(29, 28, 52);
      paintEllipsoidVox(vol, 14, 12, 26, 6.2, 5.8, 17.5, scaleFn, MAT_MATTE);
      // Glowing pectoral & underbelly magma scutes
      paintEllipsoidVox(vol, 14, 8.5, 30, 4.4, 2.4, 11.5, cv.plateHex, MAT_METAL);
      // Overlapping stepped dorsal dragon-scale armor plates ahead & aft of riveted war saddle
      for (const sz of [8, 12, 16, 36, 40, 44]) {
        paintEllipsoidVox(vol, 14, 17.5, sz, 3.4, 1.4, 2.2, cv.plateHex, MAT_METAL);
        paintCapsuleVox(vol, 14, 18.2, sz, 14, 22.4, sz - 1.6, 1.15, 0.55, cv.hornHex, MAT_EMISSIVE);
      }
      // Riveted dragon-knight war saddle
      sculptErgonomicSaddleVox(vol, 14, 18, 26, tack, 4, 39);
      for (const rz of [21, 25, 29, 33]) {
        vol.set(9, 18, rz, tack.metalHex, MAT_METAL);
        vol.set(19, 18, rz, tack.metalHex, MAT_METAL);
      }
      return vol;
    });

    // Twin-horned fierce drake skull & nasal crest
    const head = buildCachedBeastPart(`${key}_head`, vs, { x: 9, y: 4, z: 4 }, () => {
      const vol = new MicroVoxelVolume(19, 26, 29);
      paintCapsuleVox(vol, 9, 4, 4, 9, 16, 12, 4.4, 3.6, scaleFn, MAT_MATTE);
      paintCapsuleVox(vol, 9, 16, 12, 9, 14.8, 24.5, 3.5, 2.0, scaleFn, MAT_MATTE);
      // Heavy twin swept dragon horns + nasal horn spike
      paintCapsuleVox(vol, 5.8, 18.5, 13, 2.8, 24.5, 4.0, 1.45, 0.58, cv.hornHex, MAT_METAL);
      paintCapsuleVox(vol, 12.2, 18.5, 13, 15.2, 24.5, 4.0, 1.45, 0.58, cv.hornHex, MAT_METAL);
      paintCapsuleVox(vol, 9, 16.5, 23, 9, 19.5, 25.5, 0.95, 0.45, cv.hornHex, MAT_EMISSIVE);
      // Glowing draconic eyes & brass bridle rings
      vol.set(5, 17, 16, cv.hornHex, MAT_EMISSIVE);
      vol.set(13, 17, 16, cv.hornHex, MAT_EMISSIVE);
      vol.set(6, 14, 20, tack.metalHex, MAT_METAL);
      vol.set(12, 14, 20, tack.metalHex, MAT_METAL);
      return vol;
    });

    const jaw = buildCachedBeastPart(`${key}_jaw`, vs, { x: 5, y: 2, z: 1 }, () => {
      const vol = new MicroVoxelVolume(11, 6, 13);
      paintCapsuleVox(vol, 5, 2, 1, 5, 2, 10.5, 1.9, 1.05, scaleFn, MAT_MATTE);
      vol.set(5, 3, 7, cv.hornHex, MAT_EMISSIVE);
      vol.set(3, 3, 9, 0xfef3c7, MAT_MATTE);
      vol.set(7, 3, 9, 0xfef3c7, MAT_MATTE);
      return vol;
    });

    const limbFront = buildCachedBeastPart(`${key}_forelimb`, vs, { x: 5, y: 18, z: 5 }, () => {
      const vol = new MicroVoxelVolume(11, 21, 12);
      paintCapsuleVox(vol, 5, 18, 5, 5, 9.5, 6.2, 2.4, 1.8, scaleFn, MAT_MATTE);
      paintCapsuleVox(vol, 5, 9.5, 6.2, 5, 2.2, 5.5, 1.7, 1.35, scaleFn, MAT_MATTE);
      for (const tx of [3.2, 5.0, 6.8]) {
        paintCapsuleVox(vol, 5, 2.0, 5.8, tx, 0.8, 9.5, 0.85, 0.52, cv.plateHex, MAT_METAL);
      }
      return vol;
    });

    const limbRear = buildCachedBeastPart(`${key}_hindlimb`, vs, { x: 5, y: 20, z: 5 }, () => {
      const vol = new MicroVoxelVolume(11, 23, 13);
      paintCapsuleVox(vol, 5, 20, 5, 5, 10.5, 3.6, 2.8, 2.0, scaleFn, MAT_MATTE);
      paintCapsuleVox(vol, 5, 10.5, 3.6, 5, 2.4, 6.0, 1.85, 1.4, scaleFn, MAT_MATTE);
      for (const tx of [3.2, 5.0, 6.8]) {
        paintCapsuleVox(vol, 5, 2.0, 6.0, tx, 0.8, 10.0, 0.9, 0.55, cv.plateHex, MAT_METAL);
      }
      return vol;
    });

    // Long counter-balance dragon tail with heavy spiked balance tail-maul (平衡尾锤)
    const tail = buildCachedBeastPart(`${key}_tail_maul`, vs, { x: 7, y: 14, z: 27 }, () => {
      const vol = new MicroVoxelVolume(15, 18, 30);
      paintCapsuleVox(vol, 7, 14, 27, 7, 10, 14, 2.7, 1.8, scaleFn, MAT_MATTE);
      paintCapsuleVox(vol, 7, 10, 14, 7, 8, 5, 1.8, 1.2, scaleFn, MAT_MATTE);
      // Heavy armored balance tail-maul club + lateral spikes
      paintEllipsoidVox(vol, 7, 8, 3.5, 3.4, 2.5, 3.2, cv.plateHex, MAT_METAL);
      paintCapsuleVox(vol, 2.2, 8, 3.5, 11.8, 8, 3.5, 1.0, 1.0, cv.hornHex, MAT_EMISSIVE);
      return vol;
    });

    // Foldable claw-spurred draconic bone wings
    const wings = sculptFrostSpurBatWings(`${key}_drake_wings`, vs, 17, 20, {
      sparA: cv.scaleA,
      sparB: cv.plateHex,
      memA: cv.memA,
      memB: cv.memB,
      spurHex: cv.hornHex,
    });

    return {
      rigType: 'quadruped',
      hasWings: true,
      body,
      head,
      jaw,
      limbFront,
      limbRear,
      tail,
      wings,
      layout: {
        bodyY: 19.5 * vs,
        headPos: { x: 0, y: 24.0 * vs, z: 16.5 * vs },
        jawOffset: { x: 0, y: 13.2 * vs, z: 14.2 * vs },
        bridleLocal: { x: 0, y: 14.0 * vs, z: 20.0 * vs },
        tailPos: { x: 0, y: 19.2 * vs, z: -17.0 * vs },
        flPos: { x: -5.6 * vs, y: 18.0 * vs, z: 9.5 * vs },
        frPos: { x: 5.6 * vs, y: 18.0 * vs, z: 9.5 * vs },
        blPos: { x: -5.8 * vs, y: 19.5 * vs, z: -8.5 * vs },
        brPos: { x: 5.8 * vs, y: 19.5 * vs, z: -8.5 * vs },
        wingLPos: { x: -5.8 * vs, y: 25.5 * vs, z: 8.5 * vs },
        wingRPos: { x: 5.8 * vs, y: 25.5 * vs, z: 8.5 * vs },
        saddlePos: { x: 0, y: 29.8 * vs, z: -0.5 * vs },
        reinsPos: { x: 0, y: 34.0 * vs, z: 5.8 * vs },
        stirrupLPos: { x: -8.8 * vs, y: 17.8 * vs, z: 1.0 * vs },
        stirrupRPos: { x: 8.8 * vs, y: 17.8 * vs, z: 1.0 * vs },
      },
    };
  }

  computeArchetypeRoadAndTerrainModifiers(ctx) {
    const raw = String(ctx.rawBiome || '').toLowerCase();
    const inLavaEclipseOrLab =
      ctx.terrainZone === TERRAIN_ZONES.VOLCANO_LAVA ||
      raw.includes('volcan') ||
      raw.includes('lava') ||
      raw.includes('eclipse') ||
      raw.includes('labyrinth') ||
      raw.includes('dungeon') ||
      raw.includes('火山') ||
      raw.includes('蚀日') ||
      raw.includes('迷宫');
    if (ctx.isAirborne) {
      const boost = inLavaEclipseOrLab ? 1.12 : 1.0;
      const mult = Math.round(this.airCruiseMultiplier * (ctx.isSprinting ? 1.24 : 1.0) * boost * 100) / 100;
      return {
        effectiveSpeedMultiplier: mult,
        roadTerrainFactor: boost,
        activeTagZh: '赤鳞滑翔亚龙中低空热气流高速冲刺滑翔 (+42m)',
        detailZh: '中低空(+42m)热气流高速掠地滑翔 | 无视活火山熔岩、魔王蚀日绯红瘴雾与深层迷宫威压 | 开场《亚龙威慑咆哮》',
      };
    }
    const base = ctx.isSprinting ? this.gallopSpeedMultiplier : this.trotSpeedMultiplier;
    const factor = inLavaEclipseOrLab ? 1.16 : 1.05;
    return {
      effectiveSpeedMultiplier: Math.round(base * factor * 100) / 100,
      roadTerrainFactor: factor,
      activeTagZh: inLavaEclipseOrLab
        ? '赤鳞亚龙无视熔岩蚀日迷宫威压疾行 (+16%)'
        : '赤鳞滑翔亚龙威慑疾行 (开场先攻+3/火抗+30%)',
      detailZh: '活火山熔岩带、魔王蚀日瘴雾与地下深层迷宫无视威压疾驰 | [Space] +42m 热气流滑翔 | 战斗开场《亚龙威慑咆哮》',
    };
  }
}

/* ----------------------------------------------------------------------------
 * 7D. Archetype Registry, Unified `MOUNT_CATALOG`, Aliases & Rig Animation
 * -------------------------------------------------------------------------- */

export const UTILITY_MOUNT_ARCHETYPE_CLASSES = Object.freeze([
  TravelHorseArchetype,
  PackDonkeyArchetype,
  CaravanMuleArchetype,
  ArmoredWarhorseArchetype,
  HighlandDraftYakOxArchetype,
  RoyalGriffonArchetype,
  FrostWyvernArchetype,
  SylvanPegasusArchetype,
  CinderHellsteedArchetype,
  AlpineRidingStagArchetype,
  BactrianPackCamelArchetype,
  NomadSteppeCourserArchetype,
  TamedGiantSlimeArchetype,
  TamedCrimsonDrakeArchetype,
]);

export const UTILITY_MOUNT_ARCHETYPE_INSTANCES = Object.freeze(
  UTILITY_MOUNT_ARCHETYPE_CLASSES.map((Cls) => new Cls())
);

export const UTILITY_MOUNT_ARCHETYPE_REGISTRY = new Map();
for (const inst of UTILITY_MOUNT_ARCHETYPE_INSTANCES) {
  UTILITY_MOUNT_ARCHETYPE_REGISTRY.set(inst.archetypeId, inst);
  UTILITY_MOUNT_ARCHETYPE_REGISTRY.set(inst.className, inst);
}

export const UTILITY_MOUNT_IDS = Object.freeze(
  UTILITY_MOUNT_ARCHETYPE_INSTANCES.map((inst) => inst.archetypeId)
);

const UNIFIED_MOUNT_CATALOG_MUTABLE = {};
for (const inst of UTILITY_MOUNT_ARCHETYPE_INSTANCES) {
  UNIFIED_MOUNT_CATALOG_MUTABLE[inst.archetypeId] = inst.toCatalogEntry();
}
// Preserve all 8 legacy V13/V14 mount IDs with upgraded +65m flight ceiling on aerial mounts!
for (const legId of LEGACY_MOUNT_IDS) {
  const legEntry = LEGACY_MOUNT_CATALOG[legId];
  UNIFIED_MOUNT_CATALOG_MUTABLE[legId] = Object.freeze({
    ...legEntry,
    maxAltitudeAgl: legEntry.canFly ? MAX_FLIGHT_ALTITUDE_AGL : legEntry.maxAltitudeAgl,
  });
}

export const MOUNT_CATALOG = Object.freeze(UNIFIED_MOUNT_CATALOG_MUTABLE);
export const MOUNT_IDS = Object.freeze(Object.keys(MOUNT_CATALOG));

export const DEFAULT_UNLOCKED_MOUNT_IDS = Object.freeze([
  'travel_horse',
  'pack_donkey',
  'caravan_mule',
  'armored_warhorse',
  'royal_griffon',
  'bactrian_pack_camel',
  'nomad_steppe_courser',
  'tamed_giant_slime',
  'tamed_crimson_drake',
  ...LEGACY_DEFAULT_UNLOCKED_MOUNT_IDS,
]);

const UNIFIED_MOUNT_ID_ALIASES = Object.freeze({
  horse: 'travel_horse',
  mount_travel_horse: 'travel_horse',
  donkey: 'pack_donkey',
  burro: 'pack_donkey',
  mount_pack_donkey: 'pack_donkey',
  camel: 'bactrian_pack_camel',
  pack_camel: 'bactrian_pack_camel',
  bactrian_camel: 'bactrian_pack_camel',
  merchant_camel: 'bactrian_pack_camel',
  mount_bactrian_pack_camel: 'bactrian_pack_camel',
  steppe_courser: 'nomad_steppe_courser',
  steppe_horse: 'nomad_steppe_courser',
  nomad_courser: 'nomad_steppe_courser',
  nomad_horse: 'nomad_steppe_courser',
  mount_nomad_steppe_courser: 'nomad_steppe_courser',
  mule: 'caravan_mule',
  mount_caravan_mule: 'caravan_mule',
  warhorse: 'armored_warhorse',
  heavy_warhorse: 'armored_warhorse',
  mount_armored_warhorse: 'armored_warhorse',
  yak: 'highland_draft_yak_ox',
  ox: 'highland_draft_yak_ox',
  draft_ox: 'highland_draft_yak_ox',
  highland_yak: 'highland_draft_yak_ox',
  mount_highland_draft_yak_ox: 'highland_draft_yak_ox',
  griffon: 'royal_griffon',
  gryphon: 'royal_griffon',
  wyvern: 'frost_wyvern',
  ice_wyvern: 'frost_wyvern',
  mount_frost_wyvern: 'frost_wyvern',
  pegasus: 'sylvan_pegasus',
  mount_sylvan_pegasus: 'sylvan_pegasus',
  hellsteed: 'cinder_hellsteed',
  obsidian_steed: 'cinder_hellsteed',
  mount_cinder_hellsteed: 'cinder_hellsteed',
  stag: 'alpine_riding_stag',
  riding_stag: 'alpine_riding_stag',
  emerald_spirit_stag: 'alpine_riding_stag',
  mount_alpine_riding_stag: 'alpine_riding_stag',
  chocobo: 'mount_golden_chocobo_strider',
  direwolf: 'mount_frostridge_direwolf',
  battle_ram: 'mount_copperanvil_battle_ram',
  frost_dragon: 'mount_emerald_cloud_drake',
  slime: 'tamed_giant_slime',
  giant_slime: 'tamed_giant_slime',
  jelly_slime: 'tamed_giant_slime',
  mount_giant_slime: 'tamed_giant_slime',
  crimson_drake: 'tamed_crimson_drake',
  gliding_drake: 'tamed_crimson_drake',
  labyrinth_drake: 'tamed_crimson_drake',
  drake: 'tamed_crimson_drake',
  mount_crimson_drake: 'tamed_crimson_drake',
});

export function resolveMountId(rawId) {
  if (!rawId) return null;
  if (MOUNT_CATALOG[rawId]) return rawId;
  const key = String(rawId).trim().toLowerCase();
  if (MOUNT_CATALOG[key]) return key;
  if (UNIFIED_MOUNT_ID_ALIASES[key]) return UNIFIED_MOUNT_ID_ALIASES[key];
  return rawId;
}

export function getMountArchetype(mountIdOrClassName) {
  if (!mountIdOrClassName) return null;
  const direct = UTILITY_MOUNT_ARCHETYPE_REGISTRY.get(String(mountIdOrClassName));
  if (direct) return direct;
  const resolved = resolveMountId(mountIdOrClassName);
  return UTILITY_MOUNT_ARCHETYPE_REGISTRY.get(String(resolved)) || null;
}

export function createMountIndividualVariation(mountId, seedOrOptions = {}) {
  const arch = getMountArchetype(mountId);
  if (arch) {
    return arch.generateIndividualProfile(seedOrOptions);
  }
  const cid = resolveMountId(mountId) || 'travel_horse';
  const opts =
    typeof seedOrOptions === 'string' || typeof seedOrOptions === 'number'
      ? { seed: seedOrOptions }
      : seedOrOptions || {};
  const seedStr = String(opts.individualId ?? opts.seed ?? `${cid}::legacy`);
  const rng = new SeededRNG(`legacy_mount_individual::${cid}::${seedStr}`);
  const statureScale = Math.round(clamp(Number(opts.statureScale ?? rng.range(0.90, 1.12)), 0.90, 1.12) * 1000) / 1000;
  const tackPalette = TACK_PALETTE_LIST[Math.floor(rng.next() * TACK_PALETTE_LIST.length) % TACK_PALETTE_LIST.length];
  return Object.freeze({
    seed: seedStr,
    archetypeId: cid,
    coatVariantId: 'canonical_legacy',
    coatNameZh: '皇家谱系毛色',
    tackPaletteId: tackPalette.id,
    tackNameZh: tackPalette.nameZh,
    tackPalette,
    statureScale,
    buildGirthScale: statureScale,
    earLengthScale: 1.0,
    hornOrAntlerScale: 1.0,
    hasBlazeStar: false,
    hasWhiteSocks: false,
  });
}

export function buildMount3DRig(mountId, options = {}) {
  const cid = resolveMountId(mountId) || mountId;
  const arch = getMountArchetype(cid);
  if (arch) {
    return arch.buildThreeRig(options);
  }
  const mats = getEnhancedSkyAndMountMaterials(options.materials);
  const profile = options.individualProfile || createMountIndividualVariation(cid, options);
  const group = buildBaseMount3DRig(cid, { ...options, materials: mats });
  if (group.attitudePivot && profile.statureScale) {
    group.attitudePivot.scale.setScalar(profile.statureScale);
    if (group.saddleAnchor) {
      group.saddleAnchor.scale.setScalar(1.0 / profile.statureScale);
    }
  }
  group.userData.individualProfile = profile;
  group.userData.statureScale = profile.statureScale;
  attachCanonicalMountSockets3D(group, {
    mountId: cid,
    catalogEntry: MOUNT_CATALOG[cid],
    profile,
  });
  return enhanceMountRigPBRAndAO(group);
}

export const CANONICAL_10_MOUNT_IDS = Object.freeze([
  'travel_horse',
  'pack_donkey',
  'caravan_mule',
  'armored_warhorse',
  'highland_draft_yak_ox',
  'royal_griffon',
  'frost_wyvern',
  'sylvan_pegasus',
  'cinder_hellsteed',
  'alpine_riding_stag',
]);

export const DISMOUNT_SOCKET_SIDES = Object.freeze([
  'left',
  'right',
  'rear_left',
  'rear_right',
]);

function computeMountDismountDimensions(mountId, catalogEntry, profile) {
  const girth = Number(profile?.buildGirthScale ?? 1.0) || 1.0;
  const wideBody =
    Boolean(catalogEntry?.canFly) ||
    mountId === 'highland_draft_yak_ox' ||
    mountId === 'bactrian_pack_camel' ||
    mountId === 'tamed_giant_slime' ||
    mountId === 'armored_warhorse';
  const lateralClearM = Number(((wideBody ? 1.28 : 1.12) * Math.max(0.95, girth)).toFixed(3));
  const rearClearM = Number(((wideBody ? 1.56 : 1.38) * Math.max(0.95, Number(profile?.statureScale ?? 1.0))).toFixed(3));
  return { lateralClearM, rearClearM };
}

/**
 * Attaches canonical WP-03-06 SaddleSocket (with SaddleSeatSurface, StirrupSocketL,
 * StirrupSocketR, ReinGripSocket) and 4-way DismountSockets[4] (left, right, rear_left,
 * rear_right) onto any built MountRoot 3D rig.
 */
export function attachCanonicalMountSockets3D(mountRoot, options = {}) {
  if (!mountRoot || typeof mountRoot !== 'object') return null;
  const mountId = resolveMountId(options.mountId || mountRoot.userData?.mountId || 'travel_horse') || 'travel_horse';
  const catalogEntry = options.catalogEntry || MOUNT_CATALOG[mountId] || MOUNT_CATALOG.travel_horse;
  const profile =
    options.profile ||
    mountRoot.userData?.individualProfile || {
      statureScale: 1.0,
      buildGirthScale: 1.0,
    };

  const statureScale = Number(profile.statureScale ?? 1.0) || 1.0;
  const girthScale = Number(profile.buildGirthScale ?? statureScale) || 1.0;
  const seatOff = catalogEntry?.riderSeatOffset || {
    x: 0,
    y: catalogEntry?.riderPelvisClearance ?? 0.152,
    z: -0.03,
  };

  // 1. Canonical SaddleSocket (unified with saddleAnchor so rider attaches exclusively here)
  const saddleSocket = mountRoot.saddleAnchor || new THREE.Group();
  saddleSocket.name = 'SaddleSocket';
  saddleSocket.userData.socketRole = 'SaddleSocket';
  saddleSocket.userData.riderSeatOffset = seatOff;

  // Exact SaddleSeatSurface contact reference inside SaddleSocket
  let saddleSeatSurface = saddleSocket.getObjectByName('SaddleSeatSurface');
  if (!saddleSeatSurface) {
    saddleSeatSurface = new THREE.Object3D();
    saddleSeatSurface.name = 'SaddleSeatSurface';
    saddleSocket.add(saddleSeatSurface);
  }
  saddleSeatSurface.position.set(seatOff.x, seatOff.y, seatOff.z);

  // StirrupSocketL, StirrupSocketR, and ReinGripSocket in unscaled rider-meter space under SaddleSocket
  const layout = options.layout || mountRoot.userData?.rig?.layout || null;
  const saddleBasePos = saddleSocket.position;
  const stirrupRelL = layout?.stirrupLPos
    ? {
        x: (layout.stirrupLPos.x - saddleBasePos.x) * girthScale,
        y: (layout.stirrupLPos.y - saddleBasePos.y) * statureScale,
        z: (layout.stirrupLPos.z - saddleBasePos.z) * statureScale,
      }
    : { x: -0.24, y: -0.46, z: 0.05 };
  const stirrupRelR = layout?.stirrupRPos
    ? {
        x: (layout.stirrupRPos.x - saddleBasePos.x) * girthScale,
        y: (layout.stirrupRPos.y - saddleBasePos.y) * statureScale,
        z: (layout.stirrupRPos.z - saddleBasePos.z) * statureScale,
      }
    : { x: 0.24, y: -0.46, z: 0.05 };
  const reinRel = layout?.reinsPos
    ? {
        x: (layout.reinsPos.x - saddleBasePos.x) * girthScale,
        y: Math.max(seatOff.y + 0.16, (layout.reinsPos.y - saddleBasePos.y) * statureScale),
        z: Math.max(0.20, (layout.reinsPos.z - saddleBasePos.z) * statureScale),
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

  // 2. Four-Way DismountSockets[4]: Left, Right, Rear-Left, Rear-Right directly under MountRoot
  const { lateralClearM, rearClearM } = computeMountDismountDimensions(mountId, catalogEntry, profile);
  const rearLateralM = Number(Math.min(0.32, lateralClearM * 0.28).toFixed(3));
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

  // World-meter contact offset of SaddleSeatSurface relative to MountRoot
  const saddleRootY = saddleBasePos.y * statureScale + seatOff.y;
  const saddleRootX = saddleBasePos.x * girthScale + seatOff.x;
  const saddleRootZ = saddleBasePos.z * statureScale + seatOff.z;

  const entityId = String(options.entityId || mountRoot.uuid || `mount_${mountId}`);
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
        { x: saddleRootX - 0.09, y: saddleBasePos.y * statureScale + reinRel.y, z: saddleBasePos.z * statureScale + reinRel.z },
        quatFromYaw(0)
      ),
      'hand.R': composeRigidMat4(
        { x: saddleRootX + 0.09, y: saddleBasePos.y * statureScale + reinRel.y, z: saddleBasePos.z * statureScale + reinRel.z },
        quatFromYaw(0)
      ),
    },
    footTargets: {
      'foot.L': composeRigidMat4(
        {
          x: saddleBasePos.x * girthScale + stirrupRelL.x,
          y: saddleBasePos.y * statureScale + stirrupRelL.y,
          z: saddleBasePos.z * statureScale + stirrupRelL.z,
        },
        quatFromYaw(0)
      ),
      'foot.R': composeRigidMat4(
        {
          x: saddleBasePos.x * girthScale + stirrupRelR.x,
          y: saddleBasePos.y * statureScale + stirrupRelR.y,
          z: saddleBasePos.z * statureScale + stirrupRelR.z,
        },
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
    mountId,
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
 * Exports the canonical SaddleSocket, StirrupSocketL/R, ReinGripSocket, and DismountSockets[4]
 * descriptor for any mount ID or live mount 3D group.
 */
export function getMountSaddleAndDismountSockets(mountGroupOrId, options = {}) {
  const group =
    mountGroupOrId && typeof mountGroupOrId === 'object' && mountGroupOrId.isObject3D
      ? mountGroupOrId
      : buildMount3DRig(mountGroupOrId || 'travel_horse', options);
  if (!group.dismountSockets || !group.interactionSocket) {
    attachCanonicalMountSockets3D(group, options);
  }
  return {
    mountId: group.userData?.mountId || resolveMountId(mountGroupOrId),
    mountGroup: group,
    saddleSocket: group.saddleSocket,
    saddleSeatSurface: group.saddleSeatSurface,
    stirrupSocketL: group.stirrupSocketL,
    stirrupSocketR: group.stirrupSocketR,
    reinGripSocket: group.reinGripSocket,
    dismountSockets: group.dismountSockets,
    interactionSocket: group.interactionSocket,
  };
}

/**
 * Solves and verifies height-adaptive rider-on-saddle contact pose (pelvis -> SaddleSeatSurface,
 * hands -> ReinGripSocket, feet -> StirrupSocketL/R) for heightScale in [0.88, 1.14].
 */
export function solveMountedRiderContactPose(mountGroup, options = {}) {
  const desc = getMountSaddleAndDismountSockets(mountGroup, options);
  desc.mountGroup.updateMatrixWorld(true);
  const worldMat = Array.from(desc.mountGroup.matrixWorld.elements);
  const sock = desc.interactionSocket;
  return solveHeightAdaptiveContactPose({
    actionId: 'ride_mount',
    heightScale: options.heightScale ?? 1.0,
    phase01: options.phase01 ?? 0,
    timeSec: options.timeSec,
    entityWorldMatrix: worldMat,
    contactLocal: sock.contactLocal,
    handTargetsLocal: sock.handTargets,
    footTargetsLocal: sock.footTargets,
    bodyProfile: options.bodyProfile,
    isMountSaddle: true,
  });
}

/**
 * Enhanced `animateMount3DRig` driving all base limbs/wings/reins PLUS expressive utility-beast bones:
 *   - Pack donkey & caravan mule independent long-ear wiggling + idle head-lowering nibble/graze!
 *   - Swaying bilateral cargo panniers/crates, chiming brass neck-bell, and swinging warm horse-lantern!
 */
export function animateMount3DRig(mountGroup, rawState = 'idle', elapsed = 0, dt = 0.016, telemetry = {}) {
  animateBaseMount3DRig(mountGroup, rawState, elapsed, dt, telemetry);
  const rig = mountGroup?.userData?.rig;
  if (!rig) return;

  const clampedDt = clamp(Number(dt) || 0.016, 0.0005, 0.1);
  const t = elapsed + (rig.animPhase || 0);
  const state = String(rawState || 'idle').toLowerCase();
  const isHitchedGrazing = state === 'hitched_grazing_idle' || Boolean(telemetry.isHitchedGrazing);
  const isIdle = (state === 'idle' || isHitchedGrazing) && (telemetry.flightMode || FLIGHT_MODES.GROUNDED) === FLIGHT_MODES.GROUNDED;

  // 0. Universal Hitched Drinking & Hay-Grazing Head Dip across Horses, Warhorses, Yaks, Griffons & Donkeys!
  if (isHitchedGrazing && rig.headPivot) {
    const drinkWave = 0.34 + Math.sin(t * 1.55) * 0.10 + Math.sin(t * 5.2) * 0.025;
    rig.headPivot.rotation.x = dampVal(rig.headPivot.rotation.x, drinkWave, 10.0, clampedDt);
    rig.headPivot.rotation.y = dampVal(rig.headPivot.rotation.y, Math.sin(t * 0.8) * 0.12, 8.0, clampedDt);
  }

  // 1. Pack Donkey / Caravan Mule idle head-lowering & lively alternating long-ear wiggles!
  if (rig.earLPivot && rig.earRPivot) {
    const targetGraze =
      isHitchedGrazing ||
      (isIdle && (rig.isPackCompanion || rig.mountId === 'pack_donkey' || rig.mountId === 'caravan_mule' || rig.mountId === 'bactrian_pack_camel'))
        ? 1.0
        : 0.0;
    rig.idleGrazeBlend = dampVal(rig.idleGrazeBlend || 0, targetGraze, 4.5, clampedDt);

    if (!isHitchedGrazing && rig.idleGrazeBlend > 0.02 && rig.headPivot) {
      const nibbleDip = (0.28 + Math.sin(t * 2.4) * 0.10) * rig.idleGrazeBlend;
      rig.headPivot.rotation.x += nibbleDip;
    }

    const earFlickL = Math.sin(t * 3.8) * 0.22 + (Math.sin(t * 9.5) > 0.82 ? 0.28 : 0);
    const earFlickR = Math.cos(t * 3.4 + 0.9) * 0.22 - (Math.cos(t * 8.7) > 0.82 ? 0.28 : 0);
    rig.earLPivot.rotation.z = dampVal(rig.earLPivot.rotation.z, 0.16 + earFlickL, 14.0, clampedDt);
    rig.earRPivot.rotation.z = dampVal(rig.earRPivot.rotation.z, -0.16 + earFlickR, 14.0, clampedDt);
    rig.earLPivot.rotation.x = dampVal(rig.earLPivot.rotation.x, Math.cos(t * 2.7) * 0.14, 12.0, clampedDt);
    rig.earRPivot.rotation.x = dampVal(rig.earRPivot.rotation.x, -Math.sin(t * 2.9) * 0.14, 12.0, clampedDt);
  }

  // 2. Swaying leather pannier baskets / timber crates, brass neck-bell & warm horse-lantern
  const moveEnergy = isIdle ? 0.15 : state === 'gallop' || state === 'sprint' ? 1.0 : 0.58;
  if (rig.packCargoPivot) {
    rig.packCargoPivot.rotation.z = Math.sin(t * (isIdle ? 2.1 : 9.2)) * 0.045 * moveEnergy;
  }
  if (rig.bellPivot) {
    rig.bellPivot.rotation.x = Math.sin(t * (isIdle ? 2.6 : 11.4)) * 0.22 * moveEnergy;
    rig.bellPivot.rotation.z = Math.cos(t * (isIdle ? 2.2 : 9.6)) * 0.18 * moveEnergy;
  }
  if (rig.lanternPivot) {
    rig.lanternPivot.rotation.z = Math.sin(t * (isIdle ? 2.0 : 8.4) - 0.5) * 0.16 * moveEnergy;
    rig.lanternPivot.rotation.x = Math.cos(t * (isIdle ? 1.8 : 7.8)) * 0.12 * moveEnergy;
  }

  // 3. V18 Giant Jelly Slime Q-Elastic Volume-Preserving Squash-and-Stretch & Floating Contract Mana-Core
  if (rig.rigType === 'gelatinous_slime' && rig.slimeGelOuterPivot) {
    const flightMode = telemetry.flightMode || FLIGHT_MODES.GROUNDED;
    const vy = Number(telemetry.verticalSpeed || 0);
    let targetScaleY = 1.0;
    if (flightMode === FLIGHT_MODES.GLIDE_LEAP || Math.abs(vy) > 0.6) {
      targetScaleY = clamp(1.0 + vy * 0.024, 0.74, 1.32);
    } else if (!isIdle) {
      const hopFreq = state === 'gallop' || state === 'sprint' ? 10.8 : 7.2;
      const wave = Math.sin(t * hopFreq);
      targetScaleY = 1.0 + wave * (state === 'gallop' || state === 'sprint' ? 0.19 : 0.13);
      rig.attitudePivot.position.y = Math.max(0, wave) * (state === 'gallop' || state === 'sprint' ? 0.22 : 0.12);
    } else {
      targetScaleY = 1.0 + Math.sin(t * 2.5) * 0.045;
    }
    const curY = dampVal(rig.slimeGelOuterPivot.scale.y || 1.0, targetScaleY, 14.0, clampedDt);
    const invSqrtXZ = 1.0 / Math.sqrt(Math.max(0.55, curY));
    rig.slimeGelOuterPivot.scale.set(invSqrtXZ, curY, invSqrtXZ);
    rig.slimeElasticSquashY = curY;

    if (rig.bodyGroup && rig.layout) {
      rig.bodyGroup.position.y = rig.layout.bodyY * (0.35 + 0.65 * curY);
    }
    if (rig.saddleAnchor && rig.layout) {
      rig.saddleAnchor.position.y = rig.layout.saddlePos.y * (0.38 + 0.62 * curY);
    }
    if (rig.slimeCorePivot && rig.layout?.slimeCorePos) {
      rig.slimeCorePivot.position.y =
        rig.layout.slimeCorePos.y * (0.5 + 0.5 * curY) + Math.sin(t * 3.4 + 0.8) * 0.042;
      rig.slimeCorePivot.rotation.y = (rig.slimeCorePivot.rotation.y || 0) + clampedDt * 1.35;
      rig.slimeCorePivot.rotation.z = Math.sin(t * 2.2) * 0.14;
    }
  }
}

/* ----------------------------------------------------------------------------
 * 7E. Real-Time 4-Tier Road & Complex Terrain Utility Evaluation API
 * -------------------------------------------------------------------------- */

export function evaluateMountTerrainAndRoadBonus(query = {}, companionContext = null) {
  const cid = resolveMountId(query.mountId) || null;
  const entry = cid ? MOUNT_CATALOG[cid] : null;
  const arch = cid ? getMountArchetype(cid) : null;

  const roadTier = normalizeRoadTier(query.roadTier);
  const flightMode = query.flightMode || FLIGHT_MODES.GROUNDED;
  const altitudeAgl = Math.max(0, Number(query.altitudeAgl) || 0);
  const isAirborne = flightMode === FLIGHT_MODES.AIRBORNE || altitudeAgl > 3.5;
  const terrainZone = classifyBiomeAndTerrainZone(query.biome, isAirborne ? Math.max(altitudeAgl, 18) : altitudeAgl);
  const slopeDeg = normalizeSlopeDegrees(query.slope);
  const isHostileZone = Boolean(query.isHostileZone);
  const isSprinting = Boolean(query.isSprinting);
  const isDiving = Number(query.verticalSpeed || 0) < -2.2;

  const packId = resolveMountId(companionContext?.packCompanionBeastId || query.packCompanionBeastId);
  const packEnabled = Boolean(companionContext?.packCompanionEnabled ?? query.packCompanionEnabled) && Boolean(packId);
  const packArch = packEnabled ? getMountArchetype(packId) : null;
  const packEntry = packEnabled ? MOUNT_CATALOG[packId] : null;

  let effectiveSpeedMultiplier = 1.0;
  let roadTerrainFactor = 1.0;
  let activeSpecialtyTitleZh = '徒步行进';
  let statusDetailZh = `${ROAD_TIER_LABELS_ZH[roadTier]}常规行进`;

  if (arch) {
    const mod = arch.computeArchetypeRoadAndTerrainModifiers({
      roadTier,
      terrainZone,
      rawBiome: String(query.biome || ''),
      slopeDeg,
      isHostileZone,
      isSprinting,
      isAirborne,
      isDiving,
      altitudeAgl,
    });
    effectiveSpeedMultiplier = mod.effectiveSpeedMultiplier;
    roadTerrainFactor = mod.roadTerrainFactor;
    activeSpecialtyTitleZh = mod.activeTagZh;
    statusDetailZh = mod.detailZh;
  } else if (entry) {
    const base = isAirborne && entry.canFly
      ? entry.airCruiseMultiplier * (isSprinting ? 1.24 : 1.0)
      : isSprinting
        ? entry.gallopSpeedMultiplier
        : entry.trotSpeedMultiplier;
    const slopeFactor = !isAirborne && slopeDeg > 20 ? clamp(1.0 - (slopeDeg - 20) * 0.008, 0.68, 1.0) : 1.0;
    effectiveSpeedMultiplier = Math.round(base * slopeFactor * 100) / 100;
    roadTerrainFactor = Math.round(slopeFactor * 100) / 100;
    activeSpecialtyTitleZh = isAirborne ? `${entry.nameZh}高空巡天` : `${entry.nameZh}策骑疾驰`;
    statusDetailZh = entry.loreZh || ROAD_TIER_LABELS_ZH[roadTier];
  }

  // Stack carry weight, trade profit, gathering haul & camp cookware across primary mount + co-screen pack companion
  const sameInstance = packEnabled && cid === packId && Boolean(query.preventIdenticalDoubleCount);
  const mountCarry = entry?.carryWeightBonusKg || 0;
  const packCarry = packEnabled && !sameInstance ? (packEntry?.carryWeightBonusKg || 0) : 0;
  const totalCarryWeightBonusKg = mountCarry + packCarry;

  const mountTrade = entry?.tradeProfitBonusPct || 0;
  const packTrade = packEnabled && !sameInstance ? (packEntry?.tradeProfitBonusPct || 0) : 0;
  const totalTradeProfitBonusPct = mountTrade + packTrade;

  const gatheringHaulMultiplier = Math.max(
    entry?.gatheringHaulMultiplier || 1.0,
    packEnabled ? (packEntry?.gatheringHaulMultiplier || 1.0) : 1.0
  );
  const campCookwareAndSupplies = Boolean(
    entry?.campCookwareAndSupplies || (packEnabled && packEntry?.campCookwareAndSupplies)
  );

  const ignoresSlopePenalty = Boolean(isAirborne || entry?.ignoresSlopePenalty || (packEnabled && packEntry?.ignoresSlopePenalty));
  const blizzardColdImmune = Boolean(isAirborne || entry?.blizzardColdImmune || entry?.extremeThermalAndColdImmune);
  const lavaHazardImmune = Boolean(isAirborne || entry?.volcanicLavaImmune || entry?.extremeThermalAndColdImmune);
  const hostileDeterrenceActive = Boolean(
    entry?.intimidatesLowTierHostiles && (isHostileZone || altitudeAgl <= 16.5)
  );
  const waterSkimmingActive = Boolean(
    entry?.waterSurfaceSkimming && (terrainZone === TERRAIN_ZONES.WATER_AND_SHOAL || !isAirborne)
  );
  const zeroWildlifeDisturbance = Boolean(entry?.zeroWildlifeDisturbance);
  const creekObstacleVault = Boolean(entry?.creekObstacleVault);
  const combatOpeningBuff = entry?.combatOpeningBuff || null;
  const canReachSkyArchipelago = Boolean(entry?.canFly && (entry?.maxAltitudeAgl || 0) >= 60);

  const speedBonusPercent = Math.round((effectiveSpeedMultiplier - 1.0) * 100);
  const summaryParts = [activeSpecialtyTitleZh];
  if (packEnabled && packEntry) {
    summaryParts.push(`随行${packEntry.nameZh}伴行`);
  }
  if (totalCarryWeightBonusKg > 0) {
    summaryParts.push(`负重上限 +${totalCarryWeightBonusKg}kg`);
  }
  if (totalTradeProfitBonusPct > 0) {
    summaryParts.push(`跨城商贸利润 +${totalTradeProfitBonusPct}%`);
  }
  if (gatheringHaulMultiplier > 1.01) {
    summaryParts.push(`采集矿木驮量 ${gatheringHaulMultiplier.toFixed(1)}x`);
  }
  if (campCookwareAndSupplies) {
    summaryParts.push('野外扎营随行炊具与水囊补给可用');
  }
  if (hostileDeterrenceActive) {
    summaryParts.push('低阶野兽劫匪退避');
  }

  return {
    mountId: cid,
    mountNameZh: entry ? entry.nameZh : '未骑乘',
    archetypeClassName: arch ? arch.className : null,
    packCompanionEnabled: packEnabled,
    packCompanionBeastId: packEnabled ? packId : null,
    packCompanionNameZh: packEntry ? packEntry.nameZh : null,
    normalizedRoadTier: roadTier,
    roadTierNameZh: ROAD_TIER_LABELS_ZH[roadTier],
    normalizedTerrainZone: terrainZone,
    terrainZoneNameZh: TERRAIN_ZONE_LABELS_ZH[terrainZone],
    slopeDeg: Math.round(slopeDeg * 10) / 10,
    isHostileZone,
    isAirborne,
    effectiveSpeedMultiplier,
    roadAndTerrainFactor: roadTerrainFactor,
    speedBonusPercent,
    ignoresSlopePenalty,
    blizzardColdImmune,
    lavaHazardImmune,
    carryWeightBonusKg: totalCarryWeightBonusKg,
    tradeProfitBonusPct: totalTradeProfitBonusPct,
    gatheringHaulMultiplier,
    campCookwareAndSupplies,
    combatOpeningBuff,
    canPullHeavyWagon: Boolean(entry?.canPullHeavyWagon || packArch?.canPullHeavyWagon),
    homesteadPlowMultiplier: Math.max(entry?.homesteadPlowMultiplier || 1.0, packArch?.homesteadPlowMultiplier || 1.0),
    hostileDeterrenceActive,
    waterSkimmingActive,
    zeroWildlifeDisturbance,
    creekObstacleVault,
    canReachSkyArchipelago,
    poisonAcidSwampImmune: Boolean(entry?.poisonAcidSwampImmune),
    fallDamageReductionPct: Number(entry?.fallDamageReductionPct ?? (isAirborne ? 100 : 0)),
    elasticBounceJumpHeightM: Number(entry?.elasticBounceJumpHeightM ?? 0),
    filtersSewageToPureWater: Boolean(entry?.filtersSewageToPureWater),
    eclipseMiasmaAndLabyrinthImmune: Boolean(entry?.eclipseMiasmaAndLabyrinthImmune),
    labyrinthSubterraneanCapable: Boolean(entry?.labyrinthSubterraneanCapable),
    thermalDashGlideCeilingM: Number(entry?.thermalDashGlideCeilingM ?? 0),
    activeSpecialtyTitleZh,
    detailZh: statusDetailZh,
    statusBannerZh: summaryParts.join(' | '),
  };
}

/* ----------------------------------------------------------------------------
 * 7F. Roadside Hitching Post, Water Trough & Seeded Tethered Beasts 3D Prop
 * -------------------------------------------------------------------------- */

export function buildRoadsideHitchingPost3D(options = {}) {
  const vs = Number(options.voxelSize ?? 0.055);
  const mats = getEnhancedSkyAndMountMaterials(options.materials);
  const postTpl = buildCachedBeastPart('roadside_hitching_post_and_trough_v15', vs, { x: 24, y: 0, z: 12 }, () => {
    const vol = new MicroVoxelVolume(48, 34, 24);
    const woodFn = (x, y, z) => pickDither(x, y, z, 0x5c3a21, 0x784724);
    const stoneFn = (x, y, z) => pickDither(x, y, z, 0x64748b, 0x475569);

    // Two timber hitching posts + horizontal tie beam + 3 iron tether rings
    vol.box(6, 0, 10, 9, 22, 13, woodFn, MAT_MATTE);
    vol.box(38, 0, 10, 41, 28, 13, woodFn, MAT_MATTE);
    vol.box(4, 18, 11, 43, 20, 12, woodFn, MAT_MATTE);
    for (const rx of [12, 23, 34]) {
      vol.box(rx, 16, 12, rx + 1, 17, 13, 0x1e293b, MAT_METAL);
    }

    // Overhead lantern arm & warm glowing roadside stable lantern on tall right post
    vol.box(38, 26, 11, 45, 27, 12, 0x27272a, MAT_METAL);
    vol.box(43, 22, 10, 46, 25, 13, 0xfbbf24, MAT_EMISSIVE);
    vol.set(44, 23, 11, 0xffedd5, MAT_EMISSIVE);

    // Stone-curbed drinking water trough + fresh shimmering water
    vol.box(8, 0, 15, 25, 7, 22, stoneFn, MAT_MATTE);
    vol.box(10, 2, 17, 23, 6, 20, 0x38bdf8, MAT_EMISSIVE);

    // Golden clover hay pile beside trough
    paintEllipsoidVox(vol, 32, 4, 18, 4.8, 3.8, 3.6, (x, y, z) => pickDither(x, y, z, 0xeab308, 0xca8a04), MAT_MATTE);
    return vol;
  });

  const group = instantiateBeastPart('RoadsideHitchingPost3D', 0, 0, 0, postTpl, mats);
  group.userData.isRoadsideHitchingPost3D = true;
  group.userData.tetherAnchorsLocal = [
    new THREE.Vector3(-11.5 * vs, 16.5 * vs, 1.0 * vs),
    new THREE.Vector3(-0.5 * vs, 16.5 * vs, 1.0 * vs),
    new THREE.Vector3(10.5 * vs, 16.5 * vs, 1.0 * vs),
  ];
  return group;
}

export function spawnRoadsideStableTetheredBeasts3D(options = {}) {
  const seed = String(options.seed || 'roadside_stable_v15');
  const rng = new SeededRNG(`roadside_post::${seed}`);
  const root = new THREE.Group();
  root.name = `RoadsideStablePostEcosystem_${seed}`;

  const hitchingPost = buildRoadsideHitchingPost3D(options);
  root.add(hitchingPost);

  const defaultPool = ['travel_horse', 'pack_donkey', 'bactrian_pack_camel', 'nomad_steppe_courser', 'caravan_mule', 'armored_warhorse', 'highland_draft_yak_ox'];
  const requestedIds = Array.isArray(options.beastIds) && options.beastIds.length > 0
    ? options.beastIds
    : [
        defaultPool[Math.floor(rng.next() * 2)],
        'pack_donkey',
        defaultPool[2 + Math.floor(rng.next() * (defaultPool.length - 2))],
      ];

  const tetheredRecords = [];
  const anchors = hitchingPost.userData.tetherAnchorsLocal;
  const count = Math.min(3, requestedIds.length);

  for (let i = 0; i < count; i++) {
    const beastId = resolveMountId(requestedIds[i]) || 'pack_donkey';
    const beastSeed = `${seed}::slot_${i}::${beastId}`;
    const beastGroup = buildMount3DRig(beastId, {
      seed: beastSeed,
      isPackCompanion: Boolean(MOUNT_CATALOG[beastId]?.canBePackCompanion),
    });

    const anchor = anchors[i];
    const standX = anchor.x + (i - 1) * 0.45;
    const standZ = anchor.z + 1.42 + (i & 1) * 0.18;
    const yaw = Math.PI + rng.range(-0.26, 0.26);
    beastGroup.position.set(standX, 0, standZ);
    beastGroup.rotation.y = yaw;
    root.add(beastGroup);

    // 3D hemp rope line connecting hitching post ring to beast halter
    const ropePositions = new Float32Array(6);
    const ropeGeom = new THREE.BufferGeometry();
    ropeGeom.setAttribute('position', new THREE.BufferAttribute(ropePositions, 3));
    const ropeMat = new THREE.LineBasicMaterial({ color: 0x92400e });
    const ropeLine = new THREE.Line(ropeGeom, ropeMat);
    ropeLine.name = `tetherRope_${i}`;
    ropeLine.frustumCulled = false;
    root.add(ropeLine);

    tetheredRecords.push({
      slotIndex: i,
      beastId,
      individualProfile: beastGroup.userData.individualProfile,
      beastGroup,
      anchorLocal: anchor.clone(),
      ropeLine,
      ropePositions,
      phase: i * 1.93,
    });
  }

  root.userData.isRoadsideStableEcosystem3D = true;
  root.userData.hitchingPost = hitchingPost;
  root.userData.tetheredBeasts = tetheredRecords;
  root.userData.update = (elapsed = 0, dt = 0.016) => animateRoadsideTetheredBeasts3D(root, elapsed, dt);
  animateRoadsideTetheredBeasts3D(root, 0, 0.05);
  return root;
}

export function animateRoadsideTetheredBeasts3D(stableGroup, elapsed = 0, dt = 0.016) {
  const list = stableGroup?.userData?.tetheredBeasts;
  if (!Array.isArray(list)) return;

  const invStable = new THREE.Matrix4();
  stableGroup.updateMatrixWorld(true);
  invStable.copy(stableGroup.matrixWorld).invert();
  const tmpBridleWorld = new THREE.Vector3();

  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    animateMount3DRig(item.beastGroup, 'idle', elapsed + item.phase, dt, {
      flightMode: FLIGHT_MODES.GROUNDED,
    });
    item.beastGroup.updateMatrixWorld(true);
    const rig = item.beastGroup.userData?.rig;
    if (rig?.bridleBitL) {
      rig.bridleBitL.getWorldPosition(tmpBridleWorld);
      tmpBridleWorld.applyMatrix4(invStable);
    } else {
      tmpBridleWorld.set(item.beastGroup.position.x, 0.95, item.beastGroup.position.z - 0.45);
    }
    item.ropePositions[0] = item.anchorLocal.x;
    item.ropePositions[1] = item.anchorLocal.y;
    item.ropePositions[2] = item.anchorLocal.z;
    item.ropePositions[3] = tmpBridleWorld.x;
    item.ropePositions[4] = tmpBridleWorld.y;
    item.ropePositions[5] = tmpBridleWorld.z;
    item.ropeLine.geometry.attributes.position.needsUpdate = true;
  }
}

/* ----------------------------------------------------------------------------
 * 7G. Roadside & City-Gate Royal Griffon Roost & Carriage/Mount Transfer Post
 *     (`buildGriffonRoostAndStablePost3D`)
 * -------------------------------------------------------------------------- */

export const GRIFFON_ROOST_AND_STABLE_WAYSTATIONS_CATALOG = Object.freeze([
  Object.freeze({
    id: 'roost_post_mill_gorge_crossroads',
    nameZh: '碎石峡谷官道狮鹫栖架与车马换乘驿',
    x: 42.0,
    z: 36.0,
    rotationY: -0.45,
    regionZh: '初始峡谷官道岔口',
  }),
  Object.freeze({
    id: 'roost_post_dawncrest_south_gate',
    nameZh: '晨星王都南门皇家狮鹫高栖台与车马驿',
    x: 248.0,
    z: 458.0,
    rotationY: 0.0,
    regionZh: '晨星王都南门官道',
  }),
  Object.freeze({
    id: 'roost_post_whitebirch_lake_gate',
    nameZh: '白桦王城圣湖驿皇家空骑栖架',
    x: 848.0,
    z: 18.0,
    rotationY: -1.35,
    regionZh: '东境圣湖官道驿口',
  }),
  Object.freeze({
    id: 'roost_post_ironvein_west_pass',
    nameZh: '铜砧西山口狮鹫起降台与驮驴换乘站',
    x: -608.0,
    z: 86.0,
    rotationY: 1.42,
    regionZh: '西境铜砧山道隘口',
  }),
  Object.freeze({
    id: 'roost_post_frostgate_north_watch',
    nameZh: '霜门北塞雪峰狮鹫栖台与牦牛驿站',
    x: -62.0,
    z: -628.0,
    rotationY: 0.15,
    regionZh: '北境霜门雪山驿道',
  }),
  Object.freeze({
    id: 'roost_post_seagull_harbor_pier',
    nameZh: '鸥鸣海港灯塔车马与飞骑换乘总驿',
    x: 274.0,
    z: 668.0,
    rotationY: 2.85,
    regionZh: '南部海岸港城门外',
  }),
]);

/**
 * Sculpts a combined 3D Roadside / City-Gate【皇家狮鹫栖架与车马换乘桩】:
 * - Stepped dressed-ashlar stone aerie tower plinth + iron-bound heavy oak circular Griffon Landing Perch
 *   (y = +2.86m) with gilded brass wind-pennant, warm beacon lanterns, carved access steps & meat/fish feed basket.
 * - Adjoining ground-level covered timber Horse & Grey-Ear Pack-Donkey Transfer Hitching Rail with 3 forged
 *   iron tether rings, stone water trough, hay bales, and live perched Royal Griffon + tethered Horse & Donkey!
 */
export function buildGriffonRoostAndStablePost3D(options = {}) {
  const vs = Number(options.voxelSize ?? 0.065);
  const seed = String(options.seed || 'griffon_roost_waystation_v15');
  const rng = new SeededRNG(`griffon_roost::${seed}`);
  const mats = getEnhancedSkyAndMountMaterials(options.materials);

  const structureTpl = buildCachedBeastPart('royal_griffon_roost_and_stable_post_v15', vs, { x: 48, y: 4, z: 32 }, () => {
    const vol = new MicroVoxelVolume(96, 66, 64);
    const stoneFn = (x, y, z) => pickDither(x, y, z, 0x78716c, 0x57534e, 0x8a817c);
    const quoinFn = (x, y, z) => pickDither(x, y, z, 0xa8a29e, 0xd6d3d1);
    const oakFn = (x, y, z) => pickDither(x, y, z, 0x5c3a21, 0x452714, 0x784a2a);
    const slateFn = (x, y, z) => pickDither(x, y, z, 0x334155, 0x1e293b);

    // 0. -0.26m (y = 0..3) leveling stone skirt foundation across both roost tower & stable hitching bay
    vol.box(6, 0, 10, 90, 4, 54, stoneFn, MAT_MATTE);

    // 1. West Side (x = 8..44, z = 14..50): Stepped Ashlar Stone Griffon Roost Bastion & Heavy Oak Aerie Perch
    vol.box(10, 4, 16, 42, 18, 48, stoneFn, MAT_MATTE);
    vol.box(12, 19, 18, 40, 36, 46, stoneFn, MAT_MATTE);
    // Corner dressed quoins & forged iron reinforcement bands
    for (const [qx0, qx1] of [[10, 13], [39, 42]]) {
      for (const [qz0, qz1] of [[16, 19], [45, 48]]) {
        vol.box(qx0, 4, qz0, qx1, 36, qz1, quoinFn, MAT_MATTE);
      }
    }
    vol.box(11, 24, 17, 41, 24, 47, 0x27272a, MAT_METAL);
    vol.box(11, 35, 17, 41, 36, 47, 0xb45309, MAT_METAL);

    // Carved stone rider mounting stairs ascending along South face of roost tower (x = 16..36, z = 47..58)
    for (let st = 0; st < 8; st++) {
      const yTop = 6 + st * 4;
      const z0 = 56 - st;
      vol.box(17, 4, z0, 29, yTop, 57, quoinFn, MAT_MATTE);
    }

    // Cantilevered Heavy Timber & Brass-Rimmed Circular Griffon Aerie Landing Platform (y = 44..47 => +2.80m)
    for (let b = -10; b <= 10; b += 5) {
      vol.box(6, 40, 32 + b - 1, 46, 43, 32 + b + 1, oakFn, MAT_MATTE);
      vol.box(26 + b - 1, 40, 12, 26 + b + 1, 43, 52, oakFn, MAT_MATTE);
    }
    for (let z = 11; z <= 53; z++) {
      for (let x = 5; x <= 47; x++) {
        const d = Math.hypot(x - 26, z - 32);
        if (d <= 20.5) {
          const isRim = d >= 18.8;
          const isCompass = Math.abs(d - 11.0) <= 0.85;
          vol.box(
            x,
            44,
            z,
            x,
            isRim ? 47 : 46,
            z,
            isRim ? 0xd97706 : isCompass ? 0xfacc15 : oakFn(x, 45, z),
            isRim || isCompass ? MAT_METAL : MAT_MATTE
          );
        }
      }
    }
    // Elevated Talon-Grip Crossbar Perch & Gilded Wind-Pennant Beacon Mast on North edge of aerie
    vol.box(15, 47, 16, 17, 53, 18, oakFn, MAT_MATTE);
    vol.box(35, 47, 16, 37, 53, 18, oakFn, MAT_MATTE);
    paintCapsuleVox(vol, 13, 52, 17, 39, 52, 17, 1.55, 1.55, oakFn, MAT_MATTE);
    vol.box(9, 47, 14, 11, 64, 16, 0x27272a, MAT_METAL);
    vol.box(11, 59, 15, 21, 63, 15, 0xeab308, MAT_METAL);
    vol.box(8, 55, 13, 12, 58, 17, 0xffb74d, MAT_EMISSIVE);
    // Iron Fresh-Venison Feed Basket for Royal Griffons
    vol.box(38, 47, 25, 43, 50, 30, 0x27272a, MAT_METAL);
    vol.box(39, 49, 26, 42, 51, 29, 0xb91c1c, MAT_MATTE);

    // 2. East Side (x = 46..88, z = 16..50): Covered Timber Horse & Pack-Donkey Transfer Hitching Stable
    for (const [px, pz] of [[48, 20], [84, 20], [48, 42], [84, 42]]) {
      vol.box(px, 4, pz, px + 3, 34, pz + 3, oakFn, MAT_MATTE);
    }
    // Sloped slate lean-to shelter roof protecting fodder & saddlery rack (y = 33..43)
    for (let z = 17; z <= 46; z++) {
      const ry = 42 - Math.round((z - 17) * 0.28);
      vol.box(46, ry - 1, z, 88, ry, z, slateFn, MAT_MATTE);
    }
    // Front Hitching Tie-Beam + 3 Forged Iron Tether Rings (z = 43)
    vol.box(47, 19, 42, 87, 21, 44, oakFn, MAT_MATTE);
    for (const rx of [55, 67, 79]) {
      vol.box(rx, 17, 44, rx + 1, 18, 45, 0x1e293b, MAT_METAL);
    }
    // Stone Drinking Water Trough + Shimmering Spring Water + Golden Clover Hay Stack
    vol.box(50, 4, 24, 68, 11, 32, stoneFn, MAT_MATTE);
    vol.box(52, 6, 26, 66, 10, 30, 0x38bdf8, MAT_EMISSIVE);
    paintEllipsoidVox(vol, 77, 8, 28, 5.5, 4.2, 4.5, (x, y, z) => pickDither(x, y, z, 0xeab308, 0xca8a04), MAT_MATTE);
    // Warm Transfer-Station Hanging Brass Lantern
    vol.box(84, 29, 43, 89, 30, 44, 0x27272a, MAT_METAL);
    vol.box(87, 25, 42, 90, 28, 45, 0xfbbf24, MAT_EMISSIVE);

    return vol;
  });

  const root = new THREE.Group();
  root.name = `GriffonRoostAndStablePost3D_${seed}`;

  const structureGroup = instantiateBeastPart('GriffonRoostAndStableStructure', 0, 0, 0, structureTpl, mats);
  root.add(structureGroup);

  const roostLandingLocal = new THREE.Vector3((26 - 48) * vs, (47 - 4) * vs, (32 - 32) * vs);
  const tetherAnchorsLocal = [
    new THREE.Vector3((55.5 - 48) * vs, (17.5 - 4) * vs, (44.5 - 32) * vs),
    new THREE.Vector3((67.5 - 48) * vs, (17.5 - 4) * vs, (44.5 - 32) * vs),
    new THREE.Vector3((79.5 - 48) * vs, (17.5 - 4) * vs, (44.5 - 32) * vs),
  ];

  let perchedGriffon = null;
  const tetheredRecords = [];

  if (options.populateBeasts !== false) {
    // 1) Perched Royal Griffon overlooking the road from the elevated stone-oak aerie
    perchedGriffon = buildMount3DRig('royal_griffon', {
      seed: `${seed}::roost_royal_griffon`,
    });
    perchedGriffon.position.copy(roostLandingLocal);
    perchedGriffon.rotation.y = rng.range(-0.28, 0.32);
    root.add(perchedGriffon);

    // 2) Tethered Travel Horse & Grey-Ear Pack Donkey at the ground-level transfer hitching rail
    const groundBeasts = Array.isArray(options.beastIds) && options.beastIds.length > 0
      ? options.beastIds.slice(0, 3)
      : ['travel_horse', 'pack_donkey'];

    for (let i = 0; i < groundBeasts.length; i++) {
      const beastId = resolveMountId(groundBeasts[i]) || 'pack_donkey';
      const anchor = tetherAnchorsLocal[Math.min(i, tetherAnchorsLocal.length - 1)];
      const beastGroup = buildMount3DRig(beastId, {
        seed: `${seed}::transfer_slot_${i}::${beastId}`,
        isPackCompanion: Boolean(MOUNT_CATALOG[beastId]?.canBePackCompanion),
      });
      beastGroup.position.set(anchor.x + (i - 0.5) * 0.25, 0, anchor.z + 1.32 + (i & 1) * 0.14);
      beastGroup.rotation.y = Math.PI + rng.range(-0.20, 0.20);
      root.add(beastGroup);

      const ropePositions = new Float32Array(6);
      const ropeGeom = new THREE.BufferGeometry();
      ropeGeom.setAttribute('position', new THREE.BufferAttribute(ropePositions, 3));
      const ropeLine = new THREE.Line(ropeGeom, new THREE.LineBasicMaterial({ color: 0x92400e }));
      ropeLine.name = `transferTetherRope_${i}`;
      ropeLine.frustumCulled = false;
      root.add(ropeLine);

      tetheredRecords.push({
        slotIndex: i,
        beastId,
        individualProfile: beastGroup.userData.individualProfile,
        beastGroup,
        anchorLocal: anchor.clone(),
        ropeLine,
        ropePositions,
        phase: i * 1.77,
      });
    }
  }

  if (options.position) {
    root.position.set(
      Number(options.position.x || 0),
      Number(options.position.y || 0),
      Number(options.position.z || 0)
    );
  }
  if (typeof options.rotationY === 'number') {
    root.rotation.y = options.rotationY;
  }

  root.userData.isGriffonRoostAndStablePost3D = true;
  root.userData.isRoadsideStableEcosystem3D = true;
  root.userData.roostLandingDeckLocal = roostLandingLocal.clone();
  root.userData.roostLandingRadiusM = 1.33;
  root.userData.tetherAnchorsLocal = tetherAnchorsLocal;
  root.userData.perchedGriffon = perchedGriffon;
  root.userData.tetheredBeasts = tetheredRecords;
  root.userData.availableTransferMountIds = ['royal_griffon', 'travel_horse', 'nomad_steppe_courser', 'pack_donkey', 'bactrian_pack_camel'];
  root.userData.interactTransferMount = (controller, requestedMountId = 'royal_griffon', riderEntity = null) => {
    const targetId = resolveMountId(requestedMountId) || 'royal_griffon';
    if (controller && typeof controller.unlockMount === 'function') {
      controller.unlockMount(targetId, 'waystation_roost_transfer');
      if (
        (targetId === 'pack_donkey' || targetId === 'bactrian_pack_camel') &&
        typeof controller.setPackBeastCompanion === 'function' &&
        !riderEntity
      ) {
        return controller.setPackBeastCompanion(true, targetId);
      }
      if (riderEntity && typeof controller.mountUp === 'function') {
        return controller.mountUp(riderEntity, targetId);
      }
    }
    return { ok: true, unlockedMountId: targetId, stationSeed: seed };
  };
  root.userData.update = (elapsed = 0, dt = 0.016) => animateGriffonRoostAndStablePost3D(root, elapsed, dt);
  root.update = root.userData.update;

  animateGriffonRoostAndStablePost3D(root, 0, 0.05);
  return root;
}

export function animateGriffonRoostAndStablePost3D(stationGroup, elapsed = 0, dt = 0.016) {
  if (!stationGroup?.userData) return;
  if (stationGroup.userData.perchedGriffon) {
    animateMount3DRig(stationGroup.userData.perchedGriffon, 'idle', elapsed + 0.65, dt, {
      flightMode: FLIGHT_MODES.GROUNDED,
    });
  }
  animateRoadsideTetheredBeasts3D(stationGroup, elapsed, dt);
}

/**
 * Sculpts a 100% pure stepped micro-voxel Hitching Post, Fresh-Water Stone Trough, Sweet-Clover Hay Crib,
 * and Harbor Cargo-Transfer Staging Deck (0 smooth primitives) for Coastal Harbor Piers & Leased Premises Doorways.
 */
export function buildHarborAndPremisesHitchingStation3D(options = {}) {
  const stationStyle = options.stationStyle === 'harbor_pier_head' ? 'harbor_pier_head' : 'leased_premises_doorway';
  const vs = Number(options.voxelSize ?? 0.052);
  const mats = getEnhancedSkyAndMountMaterials(options.materials);
  const cacheKey = `v19_hitching_station_3d:${stationStyle}`;

  const postTpl = buildCachedBeastPart(cacheKey, vs, { x: 28, y: 2, z: 16 }, () => {
    const vol = new MicroVoxelVolume(56, 36, 32);
    const isHarbor = stationStyle === 'harbor_pier_head';
    const timberFn = (x, y, z) =>
      isHarbor
        ? pickDither(x, y, z, 0x4f3622, 0x69492f, 0x3b2819)
        : pickDither(x, y, z, 0x633d22, 0x7c4d2b);
    const stoneFn = (x, y, z) =>
      isHarbor
        ? pickDither(x, y, z, 0x576370, 0x424d59)
        : pickDither(x, y, z, 0x6e7682, 0x525a66);

    // -0.10m stepped stone cobble foundation pad preventing any slope floating
    vol.box(4, 0, 6, 51, 2, 26, stoneFn, MAT_MATTE);

    // Twin heavy oak hitching bollards + horizontal tie-beam + forged brass/iron tether rings
    vol.box(7, 2, 11, 11, 25, 15, timberFn, MAT_MATTE);
    vol.box(43, 2, 11, 47, 30, 15, timberFn, MAT_MATTE);
    vol.box(5, 19, 12, 49, 21, 14, timberFn, MAT_MATTE);
    const ringHex = isHarbor ? 0xd99b38 : 0x27303d;
    for (const rx of [15, 27, 38]) {
      vol.box(rx, 17, 14, rx + 1, 18, 15, ringHex, MAT_METAL);
    }

    // Carved stone fresh-water drinking trough + shimmering water surface
    vol.box(10, 2, 17, 28, 9, 25, stoneFn, MAT_MATTE);
    vol.carve(12, 5, 19, 26, 9, 23);
    vol.box(12, 6, 19, 26, 7, 23, 0x38bdf8, MAT_EMISSIVE);

    // Sweet clover golden hay rack beside drinking trough
    paintEllipsoidVox(
      vol,
      35,
      5,
      21,
      5.2,
      3.8,
      3.8,
      (x, y, z) => pickDither(x, y, z, 0xeab308, 0xca8a04, 0xfacc15),
      MAT_MATTE
    );

    // Harbor pier cargo-transfer wooden pallet & tarred crate stack (visualizing donkey pannier -> ship hold transfer)
    if (isHarbor) {
      vol.box(46, 2, 17, 53, 4, 25, timberFn, MAT_MATTE);
      vol.box(47, 4, 18, 52, 9, 23, 0x7c5333, MAT_MATTE);
      vol.box(47, 6, 18, 52, 6, 23, 0x334155, MAT_METAL);
    }

    // Warm storm-proof harbor / porch lantern suspended from tall right bollard
    vol.box(44, 28, 12, 51, 29, 14, 0x27272a, MAT_METAL);
    vol.box(49, 23, 11, 52, 27, 15, 0xfbbf24, MAT_EMISSIVE);
    vol.set(50, 25, 13, 0xfff7ed, MAT_EMISSIVE);
    return vol;
  });

  const root = instantiateBeastPart(
    stationStyle === 'harbor_pier_head' ? 'HarborPierHitchingStation3D' : 'PremisesDoorwayHitchingStation3D',
    0,
    0,
    0,
    postTpl,
    mats
  );
  root.userData.isHitchingStation3D = true;
  root.userData.stationStyle = stationStyle;
  root.userData.tetherAnchorsLocal = [
    new THREE.Vector3(-12.0 * vs, 16.0 * vs, -1.0 * vs),
    new THREE.Vector3(0.0 * vs, 16.0 * vs, -1.0 * vs),
    new THREE.Vector3(11.0 * vs, 16.0 * vs, -1.0 * vs),
  ];
  root.userData.tetheredBeasts = [];
  return root;
}

export function animateHitchedStation3D(stationGroup, elapsed = 0, dt = 0.016) {
  const list = stationGroup?.userData?.tetheredBeasts;
  if (!Array.isArray(list) || list.length === 0) return;

  const invMat = new THREE.Matrix4();
  stationGroup.updateMatrixWorld(true);
  invMat.copy(stationGroup.matrixWorld).invert();
  const tmpBridleWorld = new THREE.Vector3();

  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (!item.beastGroup) continue;
    animateMount3DRig(item.beastGroup, 'hitched_grazing_idle', elapsed + (item.phase || 0), dt, {
      flightMode: FLIGHT_MODES.GROUNDED,
      isHitchedGrazing: true,
    });
    item.beastGroup.updateMatrixWorld(true);
    const rig = item.beastGroup.userData?.rig;
    if (rig?.bridleBitL) {
      rig.bridleBitL.getWorldPosition(tmpBridleWorld);
      tmpBridleWorld.applyMatrix4(invMat);
    } else if (rig?.headPivot) {
      rig.headPivot.getWorldPosition(tmpBridleWorld);
      tmpBridleWorld.applyMatrix4(invMat);
    } else {
      tmpBridleWorld.set(item.beastGroup.position.x, 0.86, item.beastGroup.position.z - 0.38);
    }
    if (item.ropePositions && item.ropeLine) {
      item.ropePositions[0] = item.anchorLocal.x;
      item.ropePositions[1] = item.anchorLocal.y;
      item.ropePositions[2] = item.anchorLocal.z;
      item.ropePositions[3] = tmpBridleWorld.x;
      item.ropePositions[4] = tmpBridleWorld.y;
      item.ropePositions[5] = tmpBridleWorld.z;
      item.ropeLine.geometry.attributes.position.needsUpdate = true;
    }
  }
}

export function hitchMountAtAnchor(controller, anchorOptions = {}) {
  if (!controller || typeof controller.hitchMountAtAnchor !== 'function') {
    return { ok: false, reason: 'invalid_mount_controller' };
  }
  return controller.hitchMountAtAnchor(anchorOptions);
}

export function resumeHitchedMountAtPort(controller, resumeOptions = {}) {
  if (!controller || typeof controller.resumeHitchedMountAtPort !== 'function') {
    return { ok: false, reason: 'invalid_mount_controller' };
  }
  return controller.resumeHitchedMountAtPort(resumeOptions);
}

/* ============================================================================
 * 8. Upgraded `MountAndFlightController3D`
 *    (Supports all 10 Functional Mounts + 8 Legacy Mounts + Individual Seeds +
 *     Co-Screen Pack Donkey Companion + 4-Tier Road/Terrain Bonus + Sky Islands)
 * ========================================================================== */

const CONTROLLER_GUILD_RANK_ORDER = Object.freeze({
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

function resolveEntityObj3D(riderEntity) {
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

function snapBone(bone) {
  if (!bone) return null;
  return {
    pos: bone.position.clone(),
    rot: bone.rotation.clone(),
    scale: bone.scale.clone(),
  };
}

function restoreBone(bone, snap) {
  if (!bone || !snap) return;
  bone.position.copy(snap.pos);
  bone.rotation.copy(snap.rot);
  bone.scale.copy(snap.scale);
}

export class MountAndFlightController3D extends BaseMountAndFlightController3D {
  constructor(options = {}) {
    super({
      ...options,
      enableFloatingArchipelago: false,
      enableWindBoostRings: false,
    });

    this.worldSeed = String(options.seed || options.worldSeed || 'cinder-crown-v15');
    this.sampleRoadAndTerrainAt =
      typeof options.sampleRoadAndTerrainAt === 'function' ? options.sampleRoadAndTerrainAt : null;

    if (options.enableFloatingArchipelago !== false) {
      if (this.floatingArchipelago) this.floatingArchipelago.dispose();
      this.floatingArchipelago = new SkyboundFloatingRuinsArchipelago3D(this.rootGroup, {
        getGroundHeight: this.getGroundHeight,
        seed: this.worldSeed,
        useSeededDistribution: options.useSeededDistribution !== false,
        catalog: options.floatingIslandsCatalog || null,
        enabled: true,
      });
    }

    if (options.enableWindBoostRings !== false) {
      if (this.windBoostRings) this.windBoostRings.dispose();
      this.windBoostRings = new AerialWindBoostRingsSystem3D(this.rootGroup, {
        catalog: options.windRingsCatalog || AERIAL_WIND_BOOST_RINGS_CATALOG,
        enabled: true,
      });
    }

    // Expand unlocked mounts & stable records across all 10 new functional mounts + 8 legacy mounts
    for (const defId of DEFAULT_UNLOCKED_MOUNT_IDS) {
      this.unlockedMounts.add(defId);
    }
    if (Array.isArray(options.initialUnlockedMounts)) {
      for (const mId of options.initialUnlockedMounts) {
        const cid = resolveMountId(mId);
        if (MOUNT_CATALOG[cid]) this.unlockedMounts.add(cid);
      }
    }

    this.individualProfiles = {};
    for (const id of MOUNT_IDS) {
      const isDefault = this.unlockedMounts.has(id);
      const profile = createMountIndividualVariation(id, `${this.worldSeed}::stable::${id}`);
      this.individualProfiles[id] = profile;
      if (!this.stableRecords[id]) {
        this.stableRecords[id] = {
          mountId: id,
          unlocked: isDefault,
          unlockSource: isDefault ? 'starter_default' : null,
          bondLevel: 1,
          bondXp: 0,
          satiety: 85,
          totalFeeds: 0,
          tamingPoints: 0,
          timesSummoned: 0,
          distanceRiddenMeters: 0,
          highestAltitudeMeters: 0,
          coatVariantId: profile.coatVariantId,
          coatNameZh: profile.coatNameZh,
          tackPaletteId: profile.tackPaletteId,
          statureScale: profile.statureScale,
        };
      } else {
        this.stableRecords[id].unlocked = isDefault || Boolean(this.stableRecords[id].unlocked);
        this.stableRecords[id].coatVariantId = profile.coatVariantId;
        this.stableRecords[id].coatNameZh = profile.coatNameZh;
        this.stableRecords[id].tackPaletteId = profile.tackPaletteId;
        this.stableRecords[id].statureScale = profile.statureScale;
      }
    }

    this.selectedMountId = resolveMountId(options.selectedMountId) || 'travel_horse';
    this.spatialWorld = options.spatialWorld || null;
    this.dismountObstacles = Array.isArray(options.obstacles) ? options.obstacles : null;
    this.lastDismountReport = null;

    // Co-Screen Pack Beast Companion State (`pack_donkey` / `caravan_mule`)
    this.packCompanionEnabled = false;
    this.packCompanionBeastId = null;
    this.packCompanionGroup = null;
    this.packCompanionProfile = null;
    this.packCompanionLeader = options.leaderEntity || null;
    this.packCompanionPosition = new THREE.Vector3(0, 0, 0);
    this.packCompanionVelocity = new THREE.Vector3(0, 0, 0);
    this.packCompanionYaw = 0;
    this.packCompanionSpeed = 0;

    // Live Terrain & 4-Tier Road Evaluation Cache
    this.currentEnvironmentContext = {
      roadTier: ROAD_TIERS.WILDERNESS,
      biome: 'highland_meadow',
      slope: 0,
      isHostileZone: false,
    };
    this.activeTerrainRoadBonus = this.evaluateMountTerrainAndRoadBonus({});

    this.packCompanionPannierCargo = Array.isArray(options.initialPackPannierCargo)
      ? options.initialPackPannierCargo.map((it) => ({ ...it }))
      : [];
    this.hitchedMountRecord = null;
    this.hitchedMountsByAnchorId = new Map();
    this.hitchedStationsByAnchorId = new Map();
    this.maritimeVoyageState = null;
    this.activeShipBowPetBinding = null;
    this.currentOffshoreIslandId = null;
    this.isPegasusWaveSkimming = false;
    this.pegasusWaveSkimSprayCount = 0;

    if (options.enablePackDonkeyCompanion) {
      this.setPackBeastCompanion(true, options.packCompanionBeastId || 'pack_donkey', {
        leaderEntity: options.leaderEntity || null,
        seed: `${this.worldSeed}::starter_pack_companion`,
      });
    }
  }

  /* ------------------------------------------------------------------------
   * A. Unified Mount Unlocking, Individual Variant Assignment & Feeding
   * ---------------------------------------------------------------------- */

  isMountUnlocked(mountId) {
    const cid = resolveMountId(mountId);
    return this.unlockedMounts.has(cid);
  }

  assignIndividualMountVariant(mountId, seedOrOptions = {}) {
    const cid = resolveMountId(mountId);
    if (!MOUNT_CATALOG[cid]) return { ok: false, reason: 'unknown_mount' };
    const profile = createMountIndividualVariation(cid, seedOrOptions);
    this.individualProfiles[cid] = profile;
    const rec = this.stableRecords[cid];
    if (rec) {
      rec.coatVariantId = profile.coatVariantId;
      rec.coatNameZh = profile.coatNameZh;
      rec.tackPaletteId = profile.tackPaletteId;
      rec.statureScale = profile.statureScale;
    }
    return { ok: true, mountId: cid, individualProfile: profile };
  }

  unlockMount(mountId, source = 'quest_reward') {
    const cid = resolveMountId(mountId);
    const entry = MOUNT_CATALOG[cid];
    if (!entry) return { ok: false, reason: 'unknown_mount' };
    this.unlockedMounts.add(cid);
    const rec = this.stableRecords[cid];
    if (rec) {
      rec.unlocked = true;
      if (!rec.unlockSource) rec.unlockSource = source;
    }
    return {
      ok: true,
      mountId: cid,
      nameZh: entry.nameZh,
      unlockSource: rec?.unlockSource || source,
      individualProfile: this.individualProfiles[cid],
    };
  }

  unlockByGuildPromotion(mountId, currentGuildRank) {
    const cid = resolveMountId(mountId);
    const entry = MOUNT_CATALOG[cid];
    if (!entry) return { ok: false, reason: 'unknown_mount' };
    const rankKey = String(currentGuildRank || this.guildRank || 'BRONZE').toUpperCase();
    this.guildRank = rankKey;
    const haveOrder = CONTROLLER_GUILD_RANK_ORDER[rankKey] ?? 0;
    const reqOrder = CONTROLLER_GUILD_RANK_ORDER[entry.requiredGuildRank] ?? 0;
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
    const cid = resolveMountId(mountId);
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

  feedMountInPasture(mountId, feedId = 'feed_sweet_clover_hay', quantity = 1) {
    const cid = resolveMountId(mountId);
    const entry = MOUNT_CATALOG[cid];
    const feed = MOUNT_FEED_CATALOG[feedId];
    if (!entry) return { ok: false, reason: 'unknown_mount' };
    if (!feed) return { ok: false, reason: 'unknown_feed' };

    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const rec = this.stableRecords[cid];
    const isFavorite = entry.favoriteFeedId === feedId;
    const gainedXp = Math.round(feed.bondXp * qty * (isFavorite ? 1.5 : 1.0));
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

  /* ------------------------------------------------------------------------
   * B. Co-Screen Pack Donkey / Caravan Mule Companion (`setPackBeastCompanion`)
   * ---------------------------------------------------------------------- */

  setPackBeastCompanion(enabled, beastId = 'pack_donkey', options = {}) {
    if (!enabled) {
      if (this.packCompanionGroup) {
        if (this.packCompanionGroup.parent) {
          this.packCompanionGroup.parent.remove(this.packCompanionGroup);
        }
        const reins = this.packCompanionGroup.userData?.rig?.reinsLines;
        if (reins) {
          reins.geometry.dispose();
          reins.material.dispose();
        }
      }
      this.packCompanionEnabled = false;
      this.packCompanionBeastId = null;
      this.packCompanionGroup = null;
      this.packCompanionProfile = null;
      this.packCompanionSpeed = 0;
      this.activeTerrainRoadBonus = this.evaluateMountTerrainAndRoadBonus(this.currentEnvironmentContext);
      return { ok: true, enabled: false };
    }

    const resolvedId = resolveMountId(beastId || 'pack_donkey') || 'pack_donkey';
    const entry = MOUNT_CATALOG[resolvedId];
    if (!entry) {
      return { ok: false, reason: 'unknown_pack_beast', beastId };
    }

    // Clean up any existing companion rig first
    if (this.packCompanionGroup) {
      this.setPackBeastCompanion(false);
    }

    if (options.leaderEntity) {
      this.packCompanionLeader = options.leaderEntity;
    }

    const companionSeed = String(
      options.seed || `${this.worldSeed}::pack_companion::${resolvedId}`
    );
    const profile = createMountIndividualVariation(resolvedId, {
      ...options,
      seed: companionSeed,
    });
    const group = buildMount3DRig(resolvedId, {
      ...options,
      individualProfile: profile,
      isPackCompanion: true,
    });

    const leaderPose = this._resolvePackLeaderWorldPose();
    const rightX = Math.cos(leaderPose.yaw);
    const rightZ = -Math.sin(leaderPose.yaw);
    const fwdX = Math.sin(leaderPose.yaw);
    const fwdZ = Math.cos(leaderPose.yaw);

    const spawnX = leaderPose.x - rightX * 1.55 - fwdX * 1.84;
    const spawnZ = leaderPose.z - rightZ * 1.55 - fwdZ * 1.84;
    const spawnY = this.getGroundHeight(spawnX, spawnZ);

    this.packCompanionPosition.set(spawnX, spawnY, spawnZ);
    this.packCompanionVelocity.set(0, 0, 0);
    this.packCompanionYaw = leaderPose.yaw;
    this.packCompanionSpeed = 0;

    group.position.copy(this.packCompanionPosition);
    group.rotation.set(0, this.packCompanionYaw, 0);
    group.name = `PackCompanion3D_${resolvedId}`;
    this.rootGroup.add(group);

    this.packCompanionEnabled = true;
    this.packCompanionBeastId = resolvedId;
    this.packCompanionGroup = group;
    this.packCompanionProfile = profile;
    this.activeTerrainRoadBonus = this.evaluateMountTerrainAndRoadBonus(this.currentEnvironmentContext);

    return {
      ok: true,
      enabled: true,
      beastId: resolvedId,
      nameZh: entry.nameZh,
      individualProfile: profile,
      carryWeightBonusKg: entry.carryWeightBonusKg || 0,
      tradeProfitBonusPct: entry.tradeProfitBonusPct || 0,
      gatheringHaulMultiplier: entry.gatheringHaulMultiplier || 1.0,
      campCookwareAndSupplies: Boolean(entry.campCookwareAndSupplies),
      group,
    };
  }

  _resolvePackLeaderWorldPose(overrideLeaderPos = null) {
    if (this.isMounted) {
      return { x: this.position.x, y: this.position.y, z: this.position.z, yaw: this.yaw };
    }
    if (overrideLeaderPos && typeof overrideLeaderPos.x === 'number') {
      return {
        x: overrideLeaderPos.x,
        y: Number(overrideLeaderPos.y ?? this.getGroundHeight(overrideLeaderPos.x, overrideLeaderPos.z)),
        z: overrideLeaderPos.z,
        yaw: Number(overrideLeaderPos.yaw ?? this.yaw ?? 0),
      };
    }
    const leader = this.packCompanionLeader || this.activeRiderEntity;
    const mesh = resolveEntityObj3D(leader);
    if (mesh) {
      return {
        x: mesh.position.x,
        y: mesh.position.y,
        z: mesh.position.z,
        yaw: mesh.rotation.y || 0,
      };
    }
    if (leader && typeof leader.x === 'number' && typeof leader.z === 'number') {
      return {
        x: leader.x,
        y: Number(leader.y ?? this.getGroundHeight(leader.x, leader.z)),
        z: leader.z,
        yaw: Number(leader.yaw ?? leader.rotationY ?? 0),
      };
    }
    return { x: this.position.x, y: this.position.y, z: this.position.z, yaw: this.yaw };
  }

  _updatePackBeastCompanion(dt, overrideLeaderPos = null) {
    if (!this.packCompanionEnabled || !this.packCompanionGroup) return;

    if (this.inIndoorDungeon || (this.isMounted && this.altitudeAgl > 4.2 && !this.currentFloatingIslandId)) {
      this.packCompanionGroup.visible = false;
      return;
    }

    const wasHidden = !this.packCompanionGroup.visible;
    this.packCompanionGroup.visible = true;

    const leader = this._resolvePackLeaderWorldPose(overrideLeaderPos);
    const rightX = Math.cos(leader.yaw);
    const rightZ = -Math.sin(leader.yaw);
    const fwdX = Math.sin(leader.yaw);
    const fwdZ = Math.cos(leader.yaw);

    const targetX = leader.x - rightX * 1.55 - fwdX * 1.84;
    const targetZ = leader.z - rightZ * 1.55 - fwdZ * 1.84;

    if (wasHidden || Math.hypot(targetX - this.packCompanionPosition.x, targetZ - this.packCompanionPosition.z) > 28.0) {
      const snapY = this.currentFloatingIslandId ? leader.y : this.getGroundHeight(targetX, targetZ);
      this.packCompanionPosition.set(targetX, snapY, targetZ);
      this.packCompanionYaw = leader.yaw;
    }

    const dx = targetX - this.packCompanionPosition.x;
    const dz = targetZ - this.packCompanionPosition.z;
    const dist = Math.hypot(dx, dz);

    let desiredSpeed = 0;
    if (dist > 0.28) {
      const catchup = clamp((dist - 0.25) * 3.4, 0, this.baseWalkSpeed * 2.55);
      desiredSpeed = Math.max(catchup, this.isMounted ? this.currentSpeed * 0.96 : 0);
      const dirX = dx / dist;
      const dirZ = dz / dist;
      this.packCompanionVelocity.x = dampVal(this.packCompanionVelocity.x, dirX * desiredSpeed, 10.0, dt);
      this.packCompanionVelocity.z = dampVal(this.packCompanionVelocity.z, dirZ * desiredSpeed, 10.0, dt);

      const targetYaw = Math.atan2(dirX, dirZ);
      const yawDiff = normalizeRad(targetYaw - this.packCompanionYaw);
      this.packCompanionYaw = normalizeRad(this.packCompanionYaw + yawDiff * Math.min(1, 8.5 * dt));
    } else {
      this.packCompanionVelocity.x = dampVal(this.packCompanionVelocity.x, 0, 12.0, dt);
      this.packCompanionVelocity.z = dampVal(this.packCompanionVelocity.z, 0, 12.0, dt);
    }

    const rawNextX = this.packCompanionPosition.x + this.packCompanionVelocity.x * dt;
    const rawNextZ = this.packCompanionPosition.z + this.packCompanionVelocity.z * dt;
    const donkeyObstacles = [{ x: leader.x, z: leader.z, minRadiusM: 1.24 }];
    if (this.activeDoorwayKeepout) {
      donkeyObstacles.push({
        x: this.activeDoorwayKeepout.x,
        z: this.activeDoorwayKeepout.z,
        minRadiusM: Math.max(1.85, Number(this.activeDoorwayKeepout.clearRadiusM || 2.15)),
      });
    }
    const repulsedDonkey = enforcePairwiseCompanionRepulsionXZ(
      { x: rawNextX, y: 0, z: rawNextZ },
      donkeyObstacles,
      1.24,
      leader.yaw - 2.45
    );
    const nextX = repulsedDonkey.x;
    const nextZ = repulsedDonkey.z;
    const islandY = this.currentFloatingIslandId
      ? this.queryFloatingIslandFloorY(nextX, nextZ, leader.y + 0.5)
      : null;
    const supportY = islandY !== null ? islandY : this.getGroundHeight(nextX, nextZ);

    this.packCompanionPosition.set(nextX, supportY, nextZ);
    this.packCompanionSpeed = Math.hypot(this.packCompanionVelocity.x, this.packCompanionVelocity.z);

    this.packCompanionGroup.position.copy(this.packCompanionPosition);
    this.packCompanionGroup.rotation.set(0, this.packCompanionYaw, 0);

    const gait =
      this.packCompanionSpeed > this.baseWalkSpeed * 1.45
        ? 'gallop'
        : this.packCompanionSpeed > 0.24
          ? 'trot'
          : 'idle';

    animateMount3DRig(this.packCompanionGroup, gait, this.elapsedTime, dt, {
      flightMode: FLIGHT_MODES.GROUNDED,
      horizontalSpeed: this.packCompanionSpeed,
      isSprinting: gait === 'gallop',
    });
    this.packCompanionGroup.updateMatrixWorld(true);
  }

  /* ------------------------------------------------------------------------
   * C. Harbor Wharf & Premises Doorway Hitching State Machine, Pack-Donkey
   *    Maritime Hold Synergy (+90kg) & Ship-Bow Pet Lookout Coordination
   * ---------------------------------------------------------------------- */

  setPackPannierCargo(items = []) {
    const list = Array.isArray(items) ? items : [];
    const maxKg = this.packCompanionBeastId
      ? (MOUNT_CATALOG[this.packCompanionBeastId]?.carryWeightBonusKg || 90)
      : 90;
    let totalKg = 0;
    const normalized = [];
    for (const raw of list) {
      if (!raw || typeof raw !== 'object') continue;
      const qty = Math.max(1, Math.floor(Number(raw.quantity ?? 1)));
      const unitKg = Math.max(0.1, Number(raw.unitWeightKg ?? raw.weightKg ?? 5));
      if (totalKg + qty * unitKg > maxKg + 1e-4) continue;
      totalKg += qty * unitKg;
      normalized.push({
        commodityId: String(raw.commodityId || raw.id || `pannier_cargo_${normalized.length + 1}`),
        nameZh: String(raw.nameZh || raw.name || '驮驴行商货篓物资'),
        quantity: qty,
        unitWeightKg: unitKg,
        paidUnitGold: Number(raw.paidUnitGold ?? raw.baseAcquireCostGold ?? 25),
      });
    }
    this.packCompanionPannierCargo = normalized;
    return {
      ok: true,
      beastId: this.packCompanionBeastId || 'pack_donkey',
      maxCapacityKg: maxKg,
      loadedWeightKg: Math.round(totalKg * 100) / 100,
      itemCount: normalized.length,
      items: normalized.map((it) => ({ ...it })),
    };
  }

  _disposeHitchedStation(anchorId) {
    const st = this.hitchedStationsByAnchorId.get(anchorId);
    if (!st) return;
    if (st.stationGroup) {
      const list = st.stationGroup.userData?.tetheredBeasts || [];
      for (const rec of list) {
        rec.ropeLine?.geometry?.dispose?.();
        rec.ropeLine?.material?.dispose?.();
        const reins = rec.beastGroup?.userData?.rig?.reinsLines;
        if (reins) {
          reins.geometry?.dispose?.();
          reins.material?.dispose?.();
        }
      }
      if (st.stationGroup.parent) {
        st.stationGroup.parent.remove(st.stationGroup);
      }
    }
    this.hitchedStationsByAnchorId.delete(anchorId);
  }

  /**
   * Synchronizes an active Pet Companion (`PetCompanionDirector3D` or pet object) onto the boarded
   * sailing vessel's bowsprit / prow lookout perch (`prow_pet_perch`), keeping it clear of ocean waves.
   */
  syncPetCompanionToVesselBow(vesselOrMaritimeDirector, petDirectorOrPet, options = {}) {
    const maritimeDir =
      vesselOrMaritimeDirector && typeof vesselOrMaritimeDirector.getActiveVesselWorldDeckStations === 'function'
        ? vesselOrMaritimeDirector
        : null;
    const vessel = maritimeDir ? (maritimeDir.activeVessel || options.vessel || null) : vesselOrMaritimeDirector;
    if (!vessel || !petDirectorOrPet) {
      return { ok: false, reason: 'missing_vessel_or_pet' };
    }

    const headingYaw = Number(vessel.headingYaw ?? 0);
    const sinY = Math.sin(headingYaw);
    const cosY = Math.cos(headingYaw);
    const deckStations = maritimeDir?.getActiveVesselWorldDeckStations?.() || null;
    const bowLocal = vessel.spec?.deckStations?.bowPetLookoutPos || {
      x: 0,
      y: 1.05,
      z: (Number(vessel.spec?.hullLengthM || 6.8) * 0.42),
    };

    const bowWorld = deckStations?.bowPetLookoutPos || {
      x: Number(((Number(vessel.x) || 0) + bowLocal.x * cosY + bowLocal.z * sinY).toFixed(3)),
      y: Number(((Number(vessel.y) || PELAGIC_SEA_LEVEL_Y) + (bowLocal.y || 1.05)).toFixed(3)),
      z: Number(((Number(vessel.z) || 0) - bowLocal.x * sinY + bowLocal.z * cosY).toFixed(3)),
    };

    const shipBowStatePayload = {
      active: true,
      x: Number(vessel.x || bowWorld.x),
      deckY: bowWorld.y,
      z: Number(vessel.z || bowWorld.z),
      bowX: bowWorld.x,
      bowY: bowWorld.y,
      bowZ: bowWorld.z,
      headingYaw,
    };
    let syncedPetCount = 0;
    if (typeof petDirectorOrPet.update === 'function') {
      if (petDirectorOrPet.adoptedPets && typeof petDirectorOrPet.adoptedPets.values === 'function') {
        for (const pet of petDirectorOrPet.adoptedPets.values()) {
          if (!pet.leasedPremisesId) {
            pet.sailingShipAssignment = { ...shipBowStatePayload };
          }
        }
      }
      petDirectorOrPet.update(0.016, {
        playerPos: { x: bowWorld.x, y: bowWorld.y, z: bowWorld.z },
        playerYaw: headingYaw,
        playerSpeed: Number(vessel.speedMps || 0),
        sailingShipState: shipBowStatePayload,
        activeShip: shipBowStatePayload,
      });
      const activeList =
        petDirectorOrPet.activeCompanions ||
        (petDirectorOrPet.adoptedPets ? Array.from(petDirectorOrPet.adoptedPets.values()) : []);
      syncedPetCount = Array.isArray(activeList) ? activeList.length : 1;
    } else if (typeof petDirectorOrPet === 'object') {
      petDirectorOrPet.behaviorState = 'ship_bow_lookout';
      if (petDirectorOrPet.position?.set) {
        petDirectorOrPet.position.set(bowWorld.x, bowWorld.y, bowWorld.z);
      } else {
        petDirectorOrPet.x = bowWorld.x;
        petDirectorOrPet.y = bowWorld.y;
        petDirectorOrPet.z = bowWorld.z;
      }
      if (petDirectorOrPet.meshGroup?.position?.set) {
        petDirectorOrPet.meshGroup.position.set(bowWorld.x, bowWorld.y, bowWorld.z);
        petDirectorOrPet.meshGroup.rotation.y = headingYaw;
      }
      syncedPetCount = 1;
    }

    this.activeShipBowPetBinding = {
      maritimeDirector: maritimeDir,
      vessel,
      petTarget: petDirectorOrPet,
      bowWorldPos: bowWorld,
      headingYaw,
    };

    return {
      ok: true,
      behaviorState: 'ship_bow_lookout',
      stationId: 'prow_pet_perch',
      bowWorldPos: bowWorld,
      headingYaw,
      syncedPetCount,
    };
  }

  _updateShipBowPetLookout(dt) {
    const binding = this.activeShipBowPetBinding;
    if (!binding || !binding.vessel || !binding.petTarget) return;
    if (binding.maritimeDirector && binding.maritimeDirector.sailingMode === 'ashore') return;
    this.syncPetCompanionToVesselBow(
      binding.maritimeDirector || binding.vessel,
      binding.petTarget,
      { vessel: binding.vessel }
    );
    void dt;
  }

  /**
   * Hitches the player's large riding mount (horse, warhorse, yak, griffon, pegasus, etc.) and
   * co-screen grey-ear pack donkey (`pack_donkey` / `caravan_mule`) at a 3D micro-voxel hitching post
   * & stone drinking trough right outside a leased shop/house doorway or at a coastal harbor pier-head:
   *   - Mounts enter `'hitched_grazing_idle'` (lowering head to drink water & chew hay, replenishing satiety).
   *   - At harbor ports, automatically transfers the pack donkey's `+90kg` pannier cargo capacity & items
   *     into the boarded sailing ship's bottom cargo-hold crate slots, and optionally syncs pet companions
   *     onto the ship's bow lookout perch (`prow_pet_perch`).
   */
  hitchMountAtAnchor(anchorOptions = {}) {
    const anchorType = String(
      anchorOptions.anchorType ||
      (anchorOptions.harborId || anchorOptions.vessel || anchorOptions.maritimeDirector
        ? 'harbor_port'
        : 'leased_premises')
    );
    const isHarbor = anchorType === 'harbor_port';

    // 1. Resolve exact Harbor Wharf Pier-Head or Leased Premises Doorway Exterior coordinates
    let resolvedHarbor = null;
    if (isHarbor) {
      if (anchorOptions.harborId) {
        resolvedHarbor =
          anchorOptions.maritimeDirector?.harborById?.get?.(anchorOptions.harborId) ||
          SIX_COASTAL_HARBOR_WHARVES.find((h) => h.id === anchorOptions.harborId) ||
          null;
      } else if (SIX_COASTAL_HARBOR_WHARVES.length > 0) {
        const refX = Number(anchorOptions.x ?? anchorOptions.position?.x ?? this.position.x ?? 0);
        const refZ = Number(anchorOptions.z ?? anchorOptions.position?.z ?? this.position.z ?? 0);
        let bestD = Infinity;
        for (const h of SIX_COASTAL_HARBOR_WHARVES) {
          const d = Math.hypot(refX - h.x, refZ - h.z);
          if (d < bestD) {
            bestD = d;
            resolvedHarbor = h;
          }
        }
      }
    }

    const anchorId = String(
      anchorOptions.anchorId ||
      anchorOptions.harborId ||
      resolvedHarbor?.id ||
      anchorOptions.premisesId ||
      'default_hitch_anchor'
    );

    let hitchX = Number(anchorOptions.x ?? anchorOptions.position?.x);
    let hitchZ = Number(anchorOptions.z ?? anchorOptions.position?.z);
    let hitchYaw = Number(anchorOptions.yaw ?? this.yaw ?? 0);

    if (!Number.isFinite(hitchX) || !Number.isFinite(hitchZ)) {
      if (isHarbor && resolvedHarbor) {
        // Place hitching post at the landward pier-head start, clear of narrow jetty planks & boat gunwale
        const sY = Math.sin(resolvedHarbor.seawardYaw || 0);
        const cY = Math.cos(resolvedHarbor.seawardYaw || 0);
        hitchX = resolvedHarbor.x - 3.2 * cY - 2.2 * sY;
        hitchZ = resolvedHarbor.z + 3.2 * sY - 2.2 * cY;
        hitchYaw = resolvedHarbor.seawardYaw || 0;
      } else if (anchorOptions.doorwayPos) {
        const doorYaw = Number(anchorOptions.doorwayYaw ?? this.yaw ?? 0);
        hitchX = Number(anchorOptions.doorwayPos.x || 0) + Math.sin(doorYaw) * 2.45 + Math.cos(doorYaw) * 1.65;
        hitchZ = Number(anchorOptions.doorwayPos.z || 0) + Math.cos(doorYaw) * 2.45 - Math.sin(doorYaw) * 1.65;
        hitchYaw = doorYaw;
      } else {
        hitchX = this.position.x - Math.sin(this.yaw) * 1.8 + Math.cos(this.yaw) * 1.4;
        hitchZ = this.position.z - Math.cos(this.yaw) * 1.8 - Math.sin(this.yaw) * 1.4;
      }
    }
    const hitchY = Number.isFinite(Number(anchorOptions.y ?? anchorOptions.position?.y))
      ? Number(anchorOptions.y ?? anchorOptions.position?.y)
      : Math.max(this.getGroundHeight(hitchX, hitchZ), isHarbor ? PELAGIC_SEA_LEVEL_Y + 0.85 : -Infinity);

    // 2. Capture active riding mount & rider reference before dismounting cleanly
    const wasMounted = Boolean(anchorOptions.wasMountedBeforeHitch || this.isMounted);
    const riderEntityRef = anchorOptions.riderEntity || this.activeRiderEntity || this.packCompanionLeader || null;
    const mountIdToHitch = resolveMountId(
      anchorOptions.mountId ||
      (this.isMounted ? this.activeMountId : (anchorOptions.hitchSelectedMount !== false ? this.selectedMountId : null))
    );
    const mountEntry = mountIdToHitch ? MOUNT_CATALOG[mountIdToHitch] : null;
    const mountProfile = mountIdToHitch
      ? (this.individualProfiles[mountIdToHitch] || createMountIndividualVariation(mountIdToHitch))
      : null;

    if (this.isMounted) {
      this.dismount(isHarbor ? 'harbor_pier_hitch_for_boarding' : 'premises_doorway_auto_hitch');
    }

    // Replenish mount satiety at the fresh-water drinking trough & sweet clover hay rack
    if (mountIdToHitch && this.stableRecords[mountIdToHitch]) {
      this.stableRecords[mountIdToHitch].satiety = 100;
    }

    // 3. Handle Co-Screen Pack Donkey / Caravan Mule (+90kg / +110kg) Hitching & Ship Bottom Cargo-Hold Mapping
    const hadPackCompanion = Boolean(anchorOptions.hadPackCompanion || this.packCompanionEnabled);
    const packBeastId = resolveMountId(anchorOptions.packBeastId || this.packCompanionBeastId);
    const packBeastEntry = packBeastId ? MOUNT_CATALOG[packBeastId] : null;
    const packBeastProfile =
      this.packCompanionProfile ||
      (packBeastId ? (this.individualProfiles[packBeastId] || createMountIndividualVariation(packBeastId)) : null);
    const incomingPannierItems = Array.isArray(anchorOptions.pannierCargoItems)
      ? anchorOptions.pannierCargoItems
      : this.packCompanionPannierCargo;

    if (Array.isArray(anchorOptions.pannierCargoItems)) {
      this.setPackPannierCargo(anchorOptions.pannierCargoItems);
    }

    let cargoHoldTransferManifest = null;
    const maritimeDir = anchorOptions.maritimeDirector || null;
    const targetVessel =
      anchorOptions.vessel ||
      maritimeDir?.activeVessel ||
      (anchorOptions.vesselInstanceId && maritimeDir?.mooredVessels?.get?.(anchorOptions.vesselInstanceId)) ||
      null;

    if (hadPackCompanion && packBeastId) {
      if (this.stableRecords[packBeastId]) {
        this.stableRecords[packBeastId].satiety = 100;
      }

      if (isHarbor) {
        const carryBonusKg = Number(packBeastEntry?.carryWeightBonusKg || 90);
        const tradeBonusPct = Number(packBeastEntry?.tradeProfitBonusPct || 18);
        const pannierSnapshot = this.packCompanionPannierCargo.map((it) => ({ ...it }));
        const mappedCrateSlots = Math.max(1, Math.ceil(carryBonusKg / 45));

        cargoHoldTransferManifest = {
          transferred: true,
          stowedFromBeastId: packBeastId,
          beastNameZh: packBeastEntry?.nameZh || '长耳灰褐行商驮驴',
          bonusCarryCapacityKg: carryBonusKg,
          tradeProfitBonusPct: tradeBonusPct,
          mappedHoldCrateSlots: mappedCrateSlots,
          originHarborId: resolvedHarbor?.id || anchorId,
          vesselInstanceId: targetVessel?.instanceId || anchorOptions.vesselInstanceId || null,
          pannierItems: pannierSnapshot,
          totalPannierWeightKg: Math.round(
            pannierSnapshot.reduce((acc, it) => acc + it.quantity * it.unitWeightKg, 0) * 100
          ) / 100,
        };

        if (targetVessel && typeof targetVessel === 'object') {
          if (targetVessel.baseCargoCapacityKg === undefined) {
            targetVessel.baseCargoCapacityKg = Number(
              targetVessel.cargoCapacityKg ?? targetVessel.spec?.cargoCapacityKg ?? 160
            );
          }
          if (targetVessel.spec && !targetVessel._originalVesselSpec) {
            targetVessel._originalVesselSpec = targetVessel.spec;
          }
          const newCapKg = targetVessel.baseCargoCapacityKg + carryBonusKg;
          targetVessel.cargoCapacityKg = newCapKg;
          if (targetVessel._originalVesselSpec) {
            targetVessel.spec = Object.freeze({
              ...targetVessel._originalVesselSpec,
              cargoCapacityKg: newCapKg,
              cargoCrateSlots: (Number(targetVessel._originalVesselSpec.cargoCrateSlots) || 2) + mappedCrateSlots,
            });
          }
          targetVessel.donkeyStowedCargoHold = cargoHoldTransferManifest;
          if (!Array.isArray(targetVessel.cargoItems)) {
            targetVessel.cargoItems = [];
          }
          // Remove any stale donkey transfer rows before inserting fresh pannier items into bottom hold
          targetVessel.cargoItems = targetVessel.cargoItems.filter((c) => !c.stowedFromPackDonkey);
          for (const item of pannierSnapshot) {
            targetVessel.cargoItems.push({
              ...item,
              stowedFromPackDonkey: true,
              holdSlotTag: 'bottom_hold_donkey_crate',
            });
          }
        }
      }

      // Suspend active following donkey so it remains hitched outside doorway / pier-head!
      this.setPackBeastCompanion(false);
    }

    // 4. Materialize 3D Micro-Voxel Hitching Station + Tethered Grazing Mount & Donkey in Scene
    this._disposeHitchedStation(anchorId);
    const stationGroup = buildHarborAndPremisesHitchingStation3D({
      stationStyle: isHarbor ? 'harbor_pier_head' : 'leased_premises_doorway',
    });
    stationGroup.position.set(hitchX, hitchY, hitchZ);
    stationGroup.rotation.y = hitchYaw;

    const anchorsLocal = stationGroup.userData.tetherAnchorsLocal;
    const beastsToTether = [];
    if (mountIdToHitch && mountEntry) {
      beastsToTether.push({
        beastId: mountIdToHitch,
        profile: mountProfile,
        isPack: false,
      });
    }
    if (hadPackCompanion && packBeastId) {
      beastsToTether.push({
        beastId: packBeastId,
        profile: packBeastProfile,
        isPack: true,
      });
    }

    const tetheredRecords = [];
    for (let i = 0; i < beastsToTether.length; i++) {
      const item = beastsToTether[i];
      const anchorIdx = i === 0 ? 0 : Math.min(i + 1, anchorsLocal.length - 1);
      const anchorLocal = anchorsLocal[anchorIdx];
      const rigGroup = buildMount3DRig(item.beastId, {
        individualProfile: item.profile,
        isPackCompanion: item.isPack,
      });
      const slotStandX = i === 0 ? -0.82 : i === 1 ? 0.64 : 1.96 + (i - 2) * 1.35;
      const slotStandZ = anchorLocal.z + 1.38 + (i & 1) * 0.16;
      rigGroup.position.set(slotStandX, 0, slotStandZ);
      rigGroup.rotation.y = Math.PI + (i === 0 ? 0.12 : -0.16);
      stationGroup.add(rigGroup);

      const ropePositions = new Float32Array(6);
      const ropeGeom = new THREE.BufferGeometry();
      ropeGeom.setAttribute('position', new THREE.BufferAttribute(ropePositions, 3));
      const ropeLine = new THREE.Line(ropeGeom, new THREE.LineBasicMaterial({ color: 0x92400e }));
      ropeLine.name = `hitchedTetherRope_${anchorId}_${i}`;
      ropeLine.frustumCulled = false;
      stationGroup.add(ropeLine);

      tetheredRecords.push({
        slotIndex: i,
        beastId: item.beastId,
        isPackCompanion: item.isPack,
        individualProfile: item.profile,
        beastGroup: rigGroup,
        anchorLocal: anchorLocal.clone(),
        ropeLine,
        ropePositions,
        phase: i * 1.65,
      });
    }

    stationGroup.userData.tetheredBeasts = tetheredRecords;
    this.rootGroup.add(stationGroup);
    animateHitchedStation3D(stationGroup, this.elapsedTime, 0.05);

    // 5. Optional Pet Companion Ship-Bow Perch Sync on Harbor Boarding
    let petBowSyncResult = null;
    if (isHarbor && (anchorOptions.petDirector || anchorOptions.petEntity) && (targetVessel || maritimeDir)) {
      petBowSyncResult = this.syncPetCompanionToVesselBow(
        maritimeDir || targetVessel,
        anchorOptions.petDirector || anchorOptions.petEntity,
        { vessel: targetVessel }
      );
    }

    const record = {
      hitchId: `hitch_${anchorType}_${anchorId}`,
      anchorType,
      anchorId,
      harborId: isHarbor ? (resolvedHarbor?.id || anchorId) : null,
      harborNameZh: resolvedHarbor?.nameZh || null,
      premisesId: !isHarbor ? (anchorOptions.premisesId || anchorId) : null,
      wasMountedBeforeHitch: wasMounted,
      mountId: mountIdToHitch,
      mountNameZh: mountEntry?.nameZh || null,
      mountIndividualProfile: mountProfile,
      hadPackCompanion,
      packBeastId,
      packBeastNameZh: packBeastEntry?.nameZh || null,
      packBeastProfile,
      stowedPannierCargo: this.packCompanionPannierCargo.map((it) => ({ ...it })),
      cargoHoldTransferManifest,
      petBowSyncResult,
      riderEntity: riderEntityRef,
      state: 'hitched_grazing_idle',
      position: {
        x: Math.round(hitchX * 1000) / 1000,
        y: Math.round(hitchY * 1000) / 1000,
        z: Math.round(hitchZ * 1000) / 1000,
      },
      yaw: Math.round(hitchYaw * 1000) / 1000,
      satietyRestoredTo: 100,
    };

    this.hitchedMountRecord = record;
    this.hitchedMountsByAnchorId.set(anchorId, record);
    this.hitchedStationsByAnchorId.set(anchorId, {
      anchorId,
      stationGroup,
      record,
    });

    if (isHarbor) {
      this.maritimeVoyageState = {
        active: true,
        originHarborId: record.harborId,
        vesselInstanceId: targetVessel?.instanceId || anchorOptions.vesselInstanceId || null,
        hitchedMountId: mountIdToHitch,
        stowedPackBeastId: hadPackCompanion ? packBeastId : null,
        bonusCarryCapacityKg: cargoHoldTransferManifest?.bonusCarryCapacityKg || 0,
        cargoHoldTransferManifest,
        petBowSynced: Boolean(petBowSyncResult?.ok),
      };
    }

    return {
      ok: true,
      ...record,
      stationGroup,
    };
  }

  /**
   * Automatically retrieves a hitched riding mount & grey-ear pack donkey upon returning to port
   * and disembarking (or when stepping back outside a leased shop / cottage doorway):
   *   - Reclaims the pack donkey's `+90kg` cargo manifest from the ship's bottom cargo hold with zero loss,
   *   - Returns any ship-bow lookout pet back to ashore follow mode,
   *   - Cleans up the temporary hitched dummy station and remounts the player onto the saddle if desired.
   */
  resumeHitchedMountAtPort(resumeOptions = {}) {
    const requestedKey =
      resumeOptions.anchorId ||
      resumeOptions.harborId ||
      resumeOptions.premisesId ||
      null;

    let record =
      (requestedKey && this.hitchedMountsByAnchorId.get(String(requestedKey))) ||
      this.hitchedMountRecord ||
      null;

    if (!record && this.hitchedMountsByAnchorId.size > 0) {
      const allRecords = Array.from(this.hitchedMountsByAnchorId.values());
      record = allRecords[allRecords.length - 1];
    }
    if (!record) {
      return { ok: false, reason: 'no_hitched_mount_record' };
    }

    // Resolve arrival coordinates (supports returning to the origin port OR docking at a new destination harbor!)
    let arrivalPos = { ...record.position };
    let arrivalYaw = record.yaw;
    if (resumeOptions.harborId && resumeOptions.harborId !== record.harborId) {
      const destHarbor =
        resumeOptions.maritimeDirector?.harborById?.get?.(resumeOptions.harborId) ||
        SIX_COASTAL_HARBOR_WHARVES.find((h) => h.id === resumeOptions.harborId) ||
        null;
      if (destHarbor) {
        const sY = Math.sin(destHarbor.seawardYaw || 0);
        const cY = Math.cos(destHarbor.seawardYaw || 0);
        arrivalPos = {
          x: Math.round((destHarbor.x - 3.0 * cY - 2.0 * sY) * 1000) / 1000,
          y: Math.max(this.getGroundHeight(destHarbor.x, destHarbor.z), PELAGIC_SEA_LEVEL_Y + 0.85),
          z: Math.round((destHarbor.z + 3.0 * sY - 2.0 * cY) * 1000) / 1000,
        };
        arrivalYaw = destHarbor.seawardYaw || 0;
      }
    } else if (resumeOptions.position) {
      arrivalPos = {
        x: Number(resumeOptions.position.x ?? record.position.x),
        y: Number(
          resumeOptions.position.y ??
          this.getGroundHeight(
            Number(resumeOptions.position.x ?? record.position.x),
            Number(resumeOptions.position.z ?? record.position.z)
          )
        ),
        z: Number(resumeOptions.position.z ?? record.position.z),
      };
    }

    const riderEntity =
      resumeOptions.riderEntity ||
      record.riderEntity ||
      this.activeRiderEntity ||
      this.packCompanionLeader ||
      null;

    // 1. Unload Pack Donkey Cargo from Vessel Bottom Hold & Re-summon Co-Screen Pack Donkey
    const maritimeDir = resumeOptions.maritimeDirector || this.activeShipBowPetBinding?.maritimeDirector || null;
    const vessel =
      resumeOptions.vessel ||
      maritimeDir?.activeVessel ||
      this.activeShipBowPetBinding?.vessel ||
      null;

    let restoredPackCompanion = null;
    let reclaimedCargoItems = record.stowedPannierCargo ? record.stowedPannierCargo.map((it) => ({ ...it })) : [];

    if (vessel && typeof vessel === 'object') {
      if (Array.isArray(vessel.cargoItems)) {
        const donkeyHoldItems = vessel.cargoItems
          .filter((c) => c.stowedFromPackDonkey)
          .map(({ stowedFromPackDonkey, holdSlotTag, ...clean }) => clean);
        if (donkeyHoldItems.length > 0) {
          reclaimedCargoItems = donkeyHoldItems;
        }
        vessel.cargoItems = vessel.cargoItems.filter((c) => !c.stowedFromPackDonkey);
      }
      if (vessel._originalVesselSpec) {
        vessel.spec = vessel._originalVesselSpec;
        delete vessel._originalVesselSpec;
      }
      if (typeof vessel.baseCargoCapacityKg === 'number') {
        vessel.cargoCapacityKg = vessel.baseCargoCapacityKg;
      }
      vessel.donkeyStowedCargoHold = null;
    }

    if (record.hadPackCompanion && record.packBeastId) {
      this.packCompanionPannierCargo = reclaimedCargoItems;
      restoredPackCompanion = this.setPackBeastCompanion(true, record.packBeastId, {
        leaderEntity: riderEntity,
        seed: record.packBeastProfile?.seed,
      });
      if (this.packCompanionGroup) {
        const dForm = solveCompanionEntourageFormation3D({
          leaderPos: arrivalPos,
          leaderYaw: arrivalYaw,
          getGroundHeight: this.getGroundHeight,
          packDonkey: true,
        });
        const dtgt = dForm.packDonkeyTarget;
        this.packCompanionPosition.set(dtgt.x, dtgt.y, dtgt.z);
        this.packCompanionYaw = arrivalYaw;
        this.packCompanionGroup.position.copy(this.packCompanionPosition);
        this.packCompanionGroup.rotation.set(0, arrivalYaw, 0);
        this.packCompanionGroup.updateMatrixWorld(true);
      }
    }

    // 2. Return Ship-Bow Lookout Pet Companion Back Ashore
    let petDisembarkResult = null;
    const petTarget = resumeOptions.petDirector || resumeOptions.petEntity || this.activeShipBowPetBinding?.petTarget || null;
    if (petTarget) {
      if (typeof petTarget.disembarkPetFromShip === 'function') {
        petTarget.disembarkPetFromShip('*', {
          ...arrivalPos,
          yaw: arrivalYaw,
          hasPackDonkey: Boolean(record.hadPackCompanion),
        });
      }
      if (typeof petTarget.update === 'function') {
        if (petTarget.adoptedPets && typeof petTarget.adoptedPets.values === 'function') {
          for (const pet of petTarget.adoptedPets.values()) {
            pet.sailingShipAssignment = null;
            if (pet.behaviorState === 'ship_bow_lookout') {
              pet.behaviorState = 'trot_follow';
            }
          }
        }
        petTarget.update(0.016, {
          playerPos: arrivalPos,
          playerYaw: arrivalYaw,
          playerSpeed: 0,
          packDonkeyPos: this.packCompanionEnabled ? this.packCompanionPosition : null,
          sailingShipState: null,
          activeShip: null,
        });
      } else if (typeof petTarget === 'object') {
        petTarget.behaviorState = 'trot_follow';
        if (petTarget.meshGroup?.position?.set) {
          petTarget.meshGroup.position.set(arrivalPos.x + 0.9, arrivalPos.y, arrivalPos.z - 0.8);
        }
      }
      petDisembarkResult = { ok: true, behaviorState: 'trot_follow', position: { ...arrivalPos } };
    }
    this.activeShipBowPetBinding = null;
    this.maritimeVoyageState = null;

    // 3. Remove & Dispose Temporary Hitched Station
    this._disposeHitchedStation(record.anchorId);
    this.hitchedMountsByAnchorId.delete(record.anchorId);
    if (this.hitchedMountRecord?.anchorId === record.anchorId) {
      this.hitchedMountRecord =
        this.hitchedMountsByAnchorId.size > 0
          ? Array.from(this.hitchedMountsByAnchorId.values())[this.hitchedMountsByAnchorId.size - 1]
          : null;
    }

    // 4. Sync Rider Position to Port/Doorway & Remount onto Rested Mount
    if (riderEntity) {
      const rMesh = resolveEntityObj3D(riderEntity);
      if (rMesh?.position?.set) {
        rMesh.position.set(arrivalPos.x, arrivalPos.y, arrivalPos.z);
        rMesh.rotation.y = arrivalYaw;
      }
      if (typeof riderEntity.x === 'number') {
        riderEntity.x = arrivalPos.x;
        riderEntity.y = arrivalPos.y;
        riderEntity.z = arrivalPos.z;
      } else if (riderEntity.position?.set && riderEntity !== rMesh) {
        riderEntity.position.set(arrivalPos.x, arrivalPos.y, arrivalPos.z);
      }
    }

    const shouldRemount =
      resumeOptions.autoRemount !== undefined
        ? Boolean(resumeOptions.autoRemount)
        : Boolean(record.wasMountedBeforeHitch && riderEntity);

    let remountResult = null;
    if (shouldRemount && record.mountId && riderEntity) {
      this.unlockMount(record.mountId, 'hitched_mount_resume');
      if (record.mountIndividualProfile) {
        this.individualProfiles[record.mountId] = record.mountIndividualProfile;
      }
      remountResult = this.mountUp(riderEntity, record.mountId, {
        immediate: true,
      });
      if (remountResult.ok) {
        this.position.set(arrivalPos.x, arrivalPos.y, arrivalPos.z);
        this.yaw = arrivalYaw;
        if (this.activeMountGroup) {
          this.activeMountGroup.position.copy(this.position);
          this.activeMountGroup.rotation.set(0, this.yaw, 0);
          this.activeMountGroup.updateMatrixWorld(true);
        }
      }
    }

    return {
      ok: true,
      resumedFromAnchorId: record.anchorId,
      anchorType: record.anchorType,
      mountId: record.mountId,
      remounted: Boolean(remountResult?.ok),
      remountResult,
      packCompanionRestored: Boolean(restoredPackCompanion?.ok),
      packBeastId: record.packBeastId,
      reclaimedPannierCargo: reclaimedCargoItems,
      reclaimedCarryBonusKg: record.hadPackCompanion
        ? (MOUNT_CATALOG[record.packBeastId]?.carryWeightBonusKg || 90)
        : 0,
      petDisembarkResult,
      arrivalPosition: arrivalPos,
    };
  }

  unhitchAndRemount(resumeOptions = {}) {
    return this.resumeHitchedMountAtPort({
      autoRemount: true,
      ...resumeOptions,
    });
  }

  interactWithRoadsideHitchingPost(postOrOptions = {}, riderEntity = this.activeRiderEntity) {
    const tethered = postOrOptions?.userData?.tetheredBeasts || postOrOptions?.tetheredBeasts || [];
    const chosenSlot = Number(postOrOptions?.slotIndex ?? 0);
    const chosenRecord = tethered[chosenSlot] || null;
    const requestedMountId = resolveMountId(
      postOrOptions?.mountId || chosenRecord?.beastId || this.selectedMountId || 'travel_horse'
    );

    if (chosenRecord?.individualProfile && MOUNT_CATALOG[requestedMountId]) {
      this.individualProfiles[requestedMountId] = chosenRecord.individualProfile;
    }

    // Refresh satiety at the hitching post water trough & hay rack
    if (this.stableRecords[requestedMountId]) {
      this.stableRecords[requestedMountId].satiety = 100;
    }
    if (this.packCompanionBeastId && this.stableRecords[this.packCompanionBeastId]) {
      this.stableRecords[this.packCompanionBeastId].satiety = 100;
    }

    let packResult = null;
    if (postOrOptions?.togglePackDonkey || postOrOptions?.enablePackCompanion !== undefined) {
      const nextPack =
        postOrOptions.enablePackCompanion !== undefined
          ? Boolean(postOrOptions.enablePackCompanion)
          : !this.packCompanionEnabled;
      packResult = this.setPackBeastCompanion(nextPack, postOrOptions.packBeastId || 'pack_donkey', {
        leaderEntity: riderEntity || this.packCompanionLeader,
      });
    }

    let mountResult = null;
    if (riderEntity && postOrOptions?.mountImmediately !== false) {
      this.unlockMount(requestedMountId, 'roadside_hitching_post');
      mountResult = this.mountUp(riderEntity, requestedMountId, { immediate: true });
    }

    return {
      ok: true,
      mountId: requestedMountId,
      restedSatiety: 100,
      individualProfile: this.individualProfiles[requestedMountId],
      packResult,
      mountResult,
    };
  }

  evaluateMountTerrainAndRoadBonus(query = {}) {
    const targetMountId =
      query.mountId !== undefined
        ? query.mountId
        : this.isMounted
          ? this.activeMountId
          : this.selectedMountId;
    return evaluateMountTerrainAndRoadBonus(
      {
        roadTier: query.roadTier ?? this.currentEnvironmentContext.roadTier,
        biome: query.biome ?? this.currentEnvironmentContext.biome,
        slope: query.slope ?? this.currentEnvironmentContext.slope,
        isHostileZone: query.isHostileZone ?? this.currentEnvironmentContext.isHostileZone,
        mountId: targetMountId,
        isSprinting: query.isSprinting ?? this.isSprinting,
        flightMode: query.flightMode ?? this.flightMode,
        altitudeAgl: query.altitudeAgl ?? this.altitudeAgl,
        verticalSpeed: query.verticalSpeed ?? this.velocity.y,
      },
      {
        packCompanionEnabled: this.packCompanionEnabled,
        packCompanionBeastId: this.packCompanionBeastId,
      }
    );
  }

  getPartyUtilityBonuses() {
    const ev = this.evaluateMountTerrainAndRoadBonus();
    return {
      carryWeightBonusKg: ev.carryWeightBonusKg,
      tradeProfitBonusPct: ev.tradeProfitBonusPct,
      gatheringHaulMultiplier: ev.gatheringHaulMultiplier,
      campCookwareAndSupplies: ev.campCookwareAndSupplies,
      combatOpeningBuff: ev.combatOpeningBuff,
      canPullHeavyWagon: ev.canPullHeavyWagon,
      homesteadPlowMultiplier: ev.homesteadPlowMultiplier,
      hostileDeterrenceActive: ev.hostileDeterrenceActive,
      zeroWildlifeDisturbance: ev.zeroWildlifeDisturbance,
      statusBannerZh: ev.statusBannerZh,
    };
  }

  /* ------------------------------------------------------------------------
   * D. Unified `mountUp`, `summonMount`, `triggerSpaceAction` & 3D `update`
   * ---------------------------------------------------------------------- */

  summonMount(mountId, riderEntity, options = {}) {
    return this.mountUp(riderEntity, mountId, options);
  }

  mountUp(riderEntity, mountId = this.selectedMountId, options = {}) {
    if (this.inTurnBasedCombat) {
      return { ok: false, reason: 'blocked_in_turn_based_combat' };
    }
    const targetMountId = resolveMountId(mountId || this.selectedMountId || 'travel_horse');
    const entry = MOUNT_CATALOG[targetMountId];
    if (this.inUndergroundEcologicalLabyrinth && !entry?.labyrinthSubterraneanCapable) {
      return { ok: false, reason: 'blocked_in_underground_labyrinth', mountId: targetMountId };
    }
    if (this.inIndoorDungeon && !(this.inUndergroundEcologicalLabyrinth && entry?.labyrinthSubterraneanCapable)) {
      return { ok: false, reason: 'blocked_in_indoor_dungeon' };
    }
    if (!entry) {
      return { ok: false, reason: 'unknown_mount', mountId };
    }
    if (!this.unlockedMounts.has(targetMountId) && !options.allowLockedPreview) {
      return { ok: false, reason: 'mount_locked', mountId: targetMountId };
    }

    const riderMesh = resolveEntityObj3D(riderEntity);
    if (!riderMesh) {
      return { ok: false, reason: 'invalid_rider_entity' };
    }

    if (this.isMounted) {
      this.dismount('switch_mount');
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

    const terrainY = this.getGroundHeight(startPos.x, startPos.z);
    const islandY = this.queryFloatingIslandFloorY(startPos.x, startPos.z, startPos.y);
    const supportY = islandY !== null && islandY > terrainY ? islandY : terrainY;
    startPos.y = Math.max(startPos.y, supportY);
    const startYaw = riderMesh.rotation.y || 0;

    const riderId = String(options.riderId || riderEntity?.id || riderMesh.uuid || 'player_rider');
    if (options.targetMountSocket && options.targetMountSocket.occupancy !== 'free' && options.targetMountSocket.occupantId !== riderId) {
      return { ok: false, reason: 'SOCKET_OCCUPIED', code: 'SOCKET_OCCUPIED', occupantId: options.targetMountSocket.occupantId };
    }
    if (options.mountWorldPosition) {
      const mountPosCheck = checkInteractionPathClearance(
        { x: startPos.x, y: startPos.y, z: startPos.z },
        options.mountWorldPosition,
        {
          spatialWorld: options.spatialWorld || this.spatialWorld,
          obstacles: options.obstacles || this.dismountObstacles,
          exemptEntityId: options.mountEntityId || null,
        }
      );
      if (!mountPosCheck.clear) {
        return { ok: false, reason: 'CLEARANCE_BLOCKED', code: 'CLEARANCE_BLOCKED', blockerId: mountPosCheck.blockerId };
      }
    }

    const riderRig = riderMesh.userData?.rig || null;
    this._savedRiderState = {
      riderId,
      parent: riderMesh.parent,
      localPos: riderMesh.position.clone(),
      localRot: riderMesh.rotation.clone(),
      localScale: riderMesh.scale.clone(),
      walkCapsulePaused: Boolean(riderEntity?.walkCapsulePaused || riderMesh.userData?.walkCapsulePaused),
      torso: snapBone(riderRig?.torsoMesh || riderMesh.torsoMesh),
      head: snapBone(riderRig?.headPivot || riderMesh.headPivot),
      leftArm: snapBone(riderRig?.leftArmPivot || riderMesh.leftArmPivot),
      rightArm: snapBone(riderRig?.rightArmPivot || riderMesh.rightArmPivot),
      leftLeg: snapBone(riderRig?.leftLegPivot || riderMesh.leftLegPivot),
      rightLeg: snapBone(riderRig?.rightLegPivot || riderMesh.rightLegPivot),
    };

    if (this.cameraController) {
      this._savedCameraState = {
        distance: this.cameraController.distance,
        maxY: this.cameraController.bounds?.maxY ?? 95,
        maxDistance: this.cameraController.maxDistance ?? 64,
      };
      if (this.cameraController.bounds && this.cameraController.bounds.maxY < terrainY + MAX_FLIGHT_ALTITUDE_AGL + 28) {
        this.cameraController.bounds.maxY = terrainY + MAX_FLIGHT_ALTITUDE_AGL + 28;
      }
    }

    if (options.seed || options.coatVariantId || options.tackPaletteId || options.statureScale) {
      this.assignIndividualMountVariant(targetMountId, options);
    }
    const individualProfile = this.individualProfiles[targetMountId] || createMountIndividualVariation(targetMountId);

    const mountGroup = buildMount3DRig(targetMountId, {
      ...options,
      voxelSize: options.voxelSize ?? entry.voxelSizeMeters ?? UTILITY_BEAST_VOXEL_SIZE,
      individualProfile,
    });
    mountGroup.position.copy(startPos);
    mountGroup.rotation.set(0, startYaw, 0);
    this.rootGroup.add(mountGroup);

    const targetSaddleSocket = mountGroup.saddleSocket || mountGroup.saddleAnchor;
    // Guarantee SaddleSocket holds ONLY the single controlled rider visual child (plus static socket markers)
    for (const child of [...targetSaddleSocket.children]) {
      if (child !== riderMesh && child.userData?.isMountedRiderVisual === true) {
        targetSaddleSocket.remove(child);
      }
    }
    riderMesh.userData = { ...(riderMesh.userData || {}), isMountedRiderVisual: true, walkCapsulePaused: true };
    if (riderEntity && typeof riderEntity === 'object') {
      riderEntity.walkCapsulePaused = true;
    }
    targetSaddleSocket.add(riderMesh);
    riderMesh.rotation.set(0, 0, 0);
    if (mountGroup.interactionSocket) {
      mountGroup.interactionSocket.occupancy = 'occupied';
      mountGroup.interactionSocket.occupantId = riderId;
      mountGroup.interactionSocket.revision += 1;
    }
    if (options.targetMountSocket) {
      options.targetMountSocket.occupancy = 'occupied';
      options.targetMountSocket.occupantId = riderId;
      options.targetMountSocket.revision = (options.targetMountSocket.revision || 0) + 1;
      this._boundExternalMountSocket = options.targetMountSocket;
    } else {
      this._boundExternalMountSocket = null;
    }

    this.isMounted = true;
    this.activeMountId = targetMountId;
    this.selectedMountId = targetMountId;
    this.activeMountGroup = mountGroup;
    this.activeRiderEntity = riderEntity;
    this.activeRiderMesh = riderMesh;
    if (!this.packCompanionLeader) {
      this.packCompanionLeader = riderEntity;
    }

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
    if (this.stableRecords[targetMountId]) {
      this.stableRecords[targetMountId].timesSummoned++;
    }

    this._applyUnifiedSeatedRiderPosture(entry, 0, 0.25);
    mountGroup.updateMatrixWorld(true);
    this._saddleWorldMatrix.copy(mountGroup.saddleAnchor.matrixWorld);
    this.activeTerrainRoadBonus = this.evaluateMountTerrainAndRoadBonus(this.currentEnvironmentContext);

    return {
      ok: true,
      mountId: targetMountId,
      nameZh: entry.nameZh,
      canFly: entry.canFly,
      individualProfile,
      combatOpeningBuff: entry.combatOpeningBuff || null,
      riderSeatOffset: entry.riderSeatOffset,
      saddleAnchor: mountGroup.saddleAnchor,
      saddleSocket: mountGroup.saddleSocket || mountGroup.saddleAnchor,
      dismountSockets: mountGroup.dismountSockets,
      interactionSocket: mountGroup.interactionSocket,
      mountGroup,
    };
  }

  setSpatialWorld(spatialWorld, obstacles = null) {
    this.spatialWorld = spatialWorld || null;
    if (obstacles !== null) {
      this.dismountObstacles = obstacles;
    }
  }

  _applyUnifiedSeatedRiderPosture(entry, elapsed, dt) {
    const riderMesh = this.activeRiderMesh;
    const mountGroup = this.activeMountGroup;
    if (!riderMesh || !mountGroup || !entry) return;

    const riderRig = riderMesh.userData?.rig || null;
    const seatOff = entry.riderSeatOffset || { x: 0, y: entry.riderPelvisClearance ?? 0.15, z: -0.030 };
    const meshScaleY = Number(riderMesh.scale?.y) || 1.0;
    const explicitHeightScale = clamp(
      Number(riderMesh.userData?.heightScale ?? riderRig?.heightScale ?? 1.0) || 1.0,
      0.88,
      1.14
    );
    // Avoid double-scaling when heightScale is already reflected on meshScaleY or rig.baseHipY
    const rawBaseHip = riderRig?.baseHipY ?? 16 * 0.042;
    const effectiveHipLocalM =
      Math.abs(meshScaleY - 1.0) > 1e-3
        ? rawBaseHip * meshScaleY
        : riderRig?.hipAlreadyScaled === true
          ? rawBaseHip
          : rawBaseHip * explicitHeightScale;
    const widthScale = Number(riderMesh.scale?.x) || explicitHeightScale;
    const seatedOffsetY = -effectiveHipLocalM + seatOff.y;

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
    const baseTorsoLean = entry.riderTorsoLeanRad ?? 0.052;
    const speedRatio = clamp(this.currentSpeed / (this.baseWalkSpeed * 2.65), 0, 1.45);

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
      lLeg.rotation.x = dampVal(lLeg.rotation.x, kneeForwardX, boneRate, dt);
      rLeg.rotation.x = dampVal(rLeg.rotation.x, kneeForwardX, boneRate, dt);
      lLeg.rotation.z = dampVal(lLeg.rotation.z, -straddleZ, boneRate, dt);
      rLeg.rotation.z = dampVal(rLeg.rotation.z, straddleZ, boneRate, dt);

      const savedLLegX = this._savedRiderState?.leftLeg?.pos?.x ?? -3.0 * 0.042;
      const savedRLegX = this._savedRiderState?.rightLeg?.pos?.x ?? 3.0 * 0.042;
      lLeg.position.x = savedLLegX - hipAbduct;
      rLeg.position.x = savedRLegX + hipAbduct;
      if (riderRig) {
        const legHipLocalY = effectiveHipLocalM / Math.max(1e-4, meshScaleY);
        lLeg.position.y = legHipLocalY;
        rLeg.position.y = legHipLocalY;
      }
    }
    if (rArm) {
      rArm.rotation.x = dampVal(rArm.rotation.x, -0.46 + postingWave * 0.35, boneRate, dt);
      rArm.rotation.z = dampVal(rArm.rotation.z, -0.22, boneRate, dt);
    }
    if (lArm) {
      const leftPitch = this.flightMode === FLIGHT_MODES.AIRBORNE || this.isSprinting ? -0.44 : -0.32;
      lArm.rotation.x = dampVal(lArm.rotation.x, leftPitch + postingWave * 0.28, boneRate, dt);
      lArm.rotation.z = dampVal(lArm.rotation.z, 0.20, boneRate, dt);
    }
    if (torso) {
      torso.rotation.x = dampVal(torso.rotation.x, forwardLean + postingWave, boneRate, dt);
      torso.rotation.z = dampVal(torso.rotation.z, this.bankRoll * 0.22, boneRate, dt);
      torso.rotation.y = dampVal(torso.rotation.y, -this.yawRate * 0.04, boneRate, dt);
    }
    if (head) {
      head.rotation.x = dampVal(head.rotation.x, -forwardLean * 0.55 - this.pitchTilt * 0.22, boneRate, dt);
      head.rotation.y = dampVal(head.rotation.y, this.yawRate * 0.09, boneRate, dt);
    }
  }

  /**
   * Authoritative WP-03-06 4-way spatial-clearance dismount:
   * Evaluates DismountSockets[4] in order [left, right, rear_left, rear_right] against
   * SpatialWorld / obstacle colliders and walkable terrain/island support, lands the rider
   * on the first unobstructed ground point, restores original scene parent and independent
   * walking capsule, and resets SaddleSocket occupancy to 'free'.
   */
  dismount(reason = 'manual', options = {}) {
    if (!this.isMounted || !this.activeRiderMesh) {
      return { ok: false, reason: 'not_mounted' };
    }

    const mountGroup = this.activeMountGroup;
    const riderMesh = this.activeRiderMesh;
    const riderEntity = this.activeRiderEntity;
    const riderRig = riderMesh.userData?.rig || null;
    const saved = this._savedRiderState;
    const prevMountId = this.activeMountId;

    const uprightMountWorldMat = composeRigidMat4(
      { x: this.position.x, y: this.position.y, z: this.position.z },
      quatFromYaw(this.yaw)
    );

    const candidateExitLocals =
      Array.isArray(mountGroup?.interactionSocket?.exitPoints) &&
      mountGroup.interactionSocket.exitPoints.length === 4
        ? mountGroup.interactionSocket.exitPoints
        : [
            composeRigidMat4({ x: -1.15, y: 0, z: 0.08 }, quatFromYaw(0)),
            composeRigidMat4({ x: 1.15, y: 0, z: 0.08 }, quatFromYaw(0)),
            composeRigidMat4({ x: -0.95, y: 0, z: -1.42 }, quatFromYaw(0)),
            composeRigidMat4({ x: 0.95, y: 0, z: -1.42 }, quatFromYaw(0)),
          ];

    const sampleGroundY = (gx, gz) => {
      const terrainY = this.getGroundHeight(gx, gz);
      const islandY = this.queryFloatingIslandFloorY(gx, gz, this.position.y);
      return islandY !== null && islandY > terrainY ? islandY : terrainY;
    };

    const activeObstacles = options.obstacles ?? this.dismountObstacles;
    const activeSpatial = options.spatialWorld ?? this.spatialWorld;
    const fallbackLandingVec = this._resolveSafeWalkableLanding(
      this.position.x,
      this.position.z,
      this.yaw,
      this.position.y
    );
    const fallbackClear = checkInteractionPathClearance(
      { x: this.position.x, y: this.position.y, z: this.position.z },
      { x: fallbackLandingVec.x, y: fallbackLandingVec.y, z: fallbackLandingVec.z },
      {
        exemptEntityId: mountGroup?.interactionSocket?.entityId ?? null,
        spatialWorld: activeSpatial,
        obstacles: activeObstacles,
      }
    );
    const safeFallbackOrigin = fallbackClear.clear
      ? { x: fallbackLandingVec.x, y: fallbackLandingVec.y, z: fallbackLandingVec.z }
      : { x: this.position.x, y: sampleGroundY(this.position.x, this.position.z), z: this.position.z };

    const exitResolution = resolveSafeExitPoint(uprightMountWorldMat, candidateExitLocals, {
      exemptEntityId: mountGroup?.interactionSocket?.entityId ?? null,
      spatialWorld: activeSpatial,
      obstacles: activeObstacles,
      isPointBlocked: options.isPointBlocked ?? null,
      getGroundHeight: sampleGroundY,
      maxDropMeters: options.maxDropMeters ?? 80.0,
      fallbackSafePosition: safeFallbackOrigin,
      fallbackYaw: this.yaw,
    });

    const safeGroundPos = new THREE.Vector3(
      exitResolution.position.x,
      exitResolution.position.y,
      exitResolution.position.z
    );
    const selectedDismountSide =
      exitResolution.candidateIndex >= 0 && exitResolution.candidateIndex < DISMOUNT_SOCKET_SIDES.length
        ? DISMOUNT_SOCKET_SIDES[exitResolution.candidateIndex]
        : 'fallback';

    // Detach rider cleanly from SaddleSocket and restore original parent hierarchy
    if (riderMesh.parent) {
      riderMesh.parent.remove(riderMesh);
    }
    if (riderMesh.userData) {
      delete riderMesh.userData.isMountedRiderVisual;
      riderMesh.userData.walkCapsulePaused = Boolean(saved?.walkCapsulePaused);
    }
    if (riderEntity && typeof riderEntity === 'object') {
      riderEntity.walkCapsulePaused = Boolean(saved?.walkCapsulePaused);
    }

    if (saved?.parent) {
      saved.parent.add(riderMesh);
    } else if (this.scene) {
      this.scene.add(riderMesh);
    }

    if (saved) {
      riderMesh.scale.copy(saved.localScale);
      restoreBone(riderRig?.torsoMesh || riderMesh.torsoMesh, saved.torso);
      restoreBone(riderRig?.headPivot || riderMesh.headPivot, saved.head);
      restoreBone(riderRig?.leftArmPivot || riderMesh.leftArmPivot, saved.leftArm);
      restoreBone(riderRig?.rightArmPivot || riderMesh.rightArmPivot, saved.rightArm);
      restoreBone(riderRig?.leftLegPivot || riderMesh.leftLegPivot, saved.leftLeg);
      restoreBone(riderRig?.rightLegPivot || riderMesh.rightLegPivot, saved.rightLeg);
    }

    riderMesh.position.copy(safeGroundPos);
    riderMesh.rotation.set(0, this.yaw, 0);
    riderMesh.updateMatrixWorld(true);

    this._syncExternalRiderEntityCoords(riderEntity, safeGroundPos, this.yaw);

    // Release SaddleSocket occupancy locks
    if (mountGroup?.interactionSocket) {
      mountGroup.interactionSocket.occupancy = 'free';
      mountGroup.interactionSocket.occupantId = null;
      mountGroup.interactionSocket.revision += 1;
    }
    if (this._boundExternalMountSocket) {
      this._boundExternalMountSocket.occupancy = 'free';
      this._boundExternalMountSocket.occupantId = null;
      this._boundExternalMountSocket.revision = (this._boundExternalMountSocket.revision || 0) + 1;
      this._boundExternalMountSocket = null;
    }

    if (mountGroup) {
      if (mountGroup.parent) {
        mountGroup.parent.remove(mountGroup);
      }
      const reins = mountGroup.userData?.rig?.reinsLines;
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

    const report = {
      ok: true,
      reason,
      previousMountId: prevMountId,
      safeGroundPosition: safeGroundPos.clone(),
      selectedDismountIndex: exitResolution.candidateIndex,
      selectedDismountSide,
    };
    this.lastDismountReport = report;
    return report;
  }

  triggerSpaceAction() {
    if (!this.isMounted) return { ok: false, reason: 'not_mounted' };
    const entry = MOUNT_CATALOG[this.activeMountId];
    if (!entry) return { ok: false, reason: 'unknown_mount' };

    if (entry.canFly) {
      if (this.flightMode !== FLIGHT_MODES.AIRBORNE) {
        this.flightMode = FLIGHT_MODES.AIRBORNE;
        this.currentFloatingIslandId = null;
        this.velocity.y = Math.max(this.velocity.y, entry.climbSpeed * 0.90);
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
      return { ok: true, action: 'takeoff_or_climb_65m', flightMode: this.flightMode };
    }

    if (entry.canGlideJump && this.flightMode === FLIGHT_MODES.GROUNDED) {
      this.flightMode = FLIGHT_MODES.GLIDE_LEAP;
      const targetBounceH = Number(entry.elasticBounceJumpHeightM || 0);
      this.velocity.y =
        targetBounceH >= 6.0
          ? Math.sqrt(2 * 14.5 * targetBounceH)
          : entry.creekObstacleVault
            ? 8.4
            : 7.4;
      this.particles.emitStyleBurst(
        entry.particleStyle,
        this.position.x,
        this.position.y,
        this.position.z,
        6,
        Math.sin(this.yaw),
        Math.cos(this.yaw)
      );
      return {
        ok: true,
        action: entry.creekObstacleVault ? 'stag_creek_obstacle_vault' : 'glide_leap',
        flightMode: this.flightMode,
      };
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
    const rawGy = this.getGroundHeight(tx, tz);
    const offshoreDeckY = this.queryOffshoreIslandLandingDeckY(tx, tz);
    const gy = offshoreDeckY !== null ? Math.max(rawGy, offshoreDeckY) : Math.max(rawGy, (tz >= 735 || tx <= -1045) ? PELAGIC_SEA_LEVEL_Y + 0.3 : rawGy);
    const islandY = this.queryFloatingIslandFloorY(tx, tz);
    const entry = MOUNT_CATALOG[this.activeMountId];
    const maxY = Math.max(
      gy + (entry?.canFly ? entry.maxAltitudeAgl : 0),
      entry?.canFly && islandY !== null ? islandY + 5.5 : gy
    );
    const defaultY =
      entry?.canFly && targetVec3.y === undefined
        ? (islandY !== null ? islandY : (offshoreDeckY !== null ? offshoreDeckY : gy))
        : gy;
    const ty = clamp(Number(targetVec3.y ?? defaultY), gy, maxY);

    this.aerialWaypoint = new THREE.Vector3(tx, ty, tz);
    if (entry?.canFly && ty > this.position.y + 0.5 && this.flightMode !== FLIGHT_MODES.AIRBORNE) {
      this.flightMode = FLIGHT_MODES.AIRBORNE;
      this.velocity.y = Math.max(this.velocity.y, entry.climbSpeed * 0.65);
    }
  }

  update(dt, inputOverride = {}) {
    const clampedDt = clamp(Number(dt) || 0.016, 0.0005, 0.1);
    this.elapsedTime += clampedDt;

    if (inputOverride.roadTier !== undefined) this.currentEnvironmentContext.roadTier = inputOverride.roadTier;
    if (inputOverride.biome !== undefined) this.currentEnvironmentContext.biome = inputOverride.biome;
    if (inputOverride.isHostileZone !== undefined) {
      this.currentEnvironmentContext.isHostileZone = Boolean(inputOverride.isHostileZone);
    }

    for (const st of this.hitchedStationsByAnchorId.values()) {
      animateHitchedStation3D(st.stationGroup, this.elapsedTime, clampedDt);
    }
    this._updateShipBowPetLookout(clampedDt);

    if (!this.isMounted || !this.activeMountGroup) {
      if (this.floatingArchipelago) this.floatingArchipelago.update(this.elapsedTime, clampedDt);
      if (this.windBoostRings) this.windBoostRings.update(this.elapsedTime, clampedDt);
      this._updatePackBeastCompanion(clampedDt, inputOverride.leaderPosition || null);
      this.wingtipTrails.update(null, false, 0, clampedDt);
      this.particles.update(clampedDt);
      return;
    }

    const activeCatalogEntry = MOUNT_CATALOG[this.activeMountId];
    const allowedSubterranean = Boolean(
      this.inUndergroundEcologicalLabyrinth && activeCatalogEntry?.labyrinthSubterraneanCapable
    );
    if (this.inTurnBasedCombat || (this.inIndoorDungeon && !allowedSubterranean)) {
      this.dismount(this.inTurnBasedCombat ? 'enter_turn_based_combat' : 'enter_indoor_dungeon');
      return;
    }

    this._prevFramePos.copy(this.position);

    const entry = MOUNT_CATALOG[this.activeMountId];
    const rec = this.stableRecords[this.activeMountId];
    const bondMult = this.getBondBonusMultiplier(this.activeMountId);

    if (this.sampleRoadAndTerrainAt) {
      const envSample = this.sampleRoadAndTerrainAt(this.position.x, this.position.z);
      if (envSample && typeof envSample === 'object') {
        if (envSample.roadTier !== undefined) this.currentEnvironmentContext.roadTier = envSample.roadTier;
        if (envSample.biome !== undefined) this.currentEnvironmentContext.biome = envSample.biome;
        if (envSample.isHostileZone !== undefined) {
          this.currentEnvironmentContext.isHostileZone = Boolean(envSample.isHostileZone);
        }
      }
    }

    if (this.mountTransitionBlend < 1.0) {
      this.mountTransitionBlend = Math.min(1.0, this.mountTransitionBlend + clampedDt * 4.2);
    }

    if (this.windBoostRemainingSec > 0) {
      this.windBoostRemainingSec = Math.max(0, this.windBoostRemainingSec - clampedDt);
      this.windBoostMultiplier =
        this.windBoostRemainingSec <= 0
          ? 1.0
          : this.windBoostRemainingSec < 0.75
            ? 1.0 + (WIND_RING_BOOST_MULTIPLIER - 1.0) * (this.windBoostRemainingSec / 0.75)
            : WIND_RING_BOOST_MULTIPLIER;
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

    if (moveFwd !== 0 || moveRight !== 0) {
      this.aerialWaypoint = null;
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
        wishDirX = -Math.sin(cy) * nf + Math.cos(cy) * nr;
        wishDirZ = -Math.cos(cy) * nf - Math.sin(cy) * nr;
      } else {
        wishDirX = Math.sin(this.yaw) * nf - Math.cos(this.yaw) * nr;
        wishDirZ = Math.cos(this.yaw) * nf + Math.sin(this.yaw) * nr;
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
      const yawDiff = normalizeRad(targetYaw - this.yaw);
      const maxTurn = entry.turnRateRad * bondMult * clampedDt;
      this.yaw = normalizeRad(this.yaw + clamp(yawDiff, -maxTurn, maxTurn));
    }
    this.yawRate = dampVal(this.yawRate, normalizeRad(this.yaw - prevYaw) / clampedDt, 10.0, clampedDt);

    this.terrainGroundY = this.getGroundHeight(this.position.x, this.position.z);
    const probeAheadY = this.getGroundHeight(
      this.position.x + Math.sin(this.yaw) * 0.8,
      this.position.z + Math.cos(this.yaw) * 0.8
    );
    this.currentEnvironmentContext.slope = Math.abs(
      THREE.MathUtils.radToDeg(Math.atan2(probeAheadY - this.terrainGroundY, 0.8))
    );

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

    this.activeTerrainRoadBonus = this.evaluateMountTerrainAndRoadBonus(this.currentEnvironmentContext);

    if (this.flightMode === FLIGHT_MODES.AIRBORNE && entry.canFly) {
      const prevHorizSpd = Math.hypot(this.velocity.x, this.velocity.z);
      const aero = evaluateAerialMeteorologicalPhysics({
        ...this.aerialWeatherContext,
        biome: inputOverride.biome ?? this.currentEnvironmentContext.biome ?? this.aerialWeatherContext.biome,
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

      const diveBoost = descendHeld && hasHorizWish ? 1.22 : 1.0;
      const cruiseMult =
        entry.airCruiseMultiplier *
        (sprintHeld ? 1.24 : 1.0) *
        diveBoost *
        aero.totalHorizontalAeroMultiplier *
        this.windBoostMultiplier;
      this.currentSpeedMultiplier = cruiseMult;
      const targetHorizSpeed = hasHorizWish ? this.baseWalkSpeed * cruiseMult * waypointArrivalScale : 0;

      this.velocity.x = dampVal(this.velocity.x, Math.sin(this.yaw) * targetHorizSpeed, 6.8, clampedDt);
      this.velocity.z = dampVal(this.velocity.z, Math.cos(this.yaw) * targetHorizSpeed, 6.8, clampedDt);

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
        nearbyIslandY !== null ? nearbyIslandY + 8.5 : -Infinity
      );
      const remainToCeiling = effectiveCeilingY - this.position.y;
      if (remainToCeiling <= 2.0 && targetVy > 0) {
        targetVy *= clamp(remainToCeiling / 2.0, 0, 1);
      }

      this.velocity.y = dampVal(this.velocity.y, targetVy, 7.5, clampedDt);

      const nextX = this.position.x + this.velocity.x * clampedDt;
      const nextZ = this.position.z + this.velocity.z * clampedDt;
      const nextTerrainY = this.getGroundHeight(nextX, nextZ);
      let nextY = this.position.y + this.velocity.y * clampedDt;

      const islandAtNext = this.getFloatingIslandAt(nextX, nextZ, Math.max(this.position.y, nextY));
      const nextIslandFloorY = islandAtNext ? islandAtNext.deckY : null;
      const nextCeilingY = Math.max(
        nextTerrainY + maxAlt,
        nextIslandFloorY !== null ? nextIslandFloorY + 8.5 : -Infinity
      );
      if (nextY > nextCeilingY) {
        nextY = nextCeilingY;
        if (this.velocity.y > 0) this.velocity.y = 0;
      }

      let landedThisFrame = false;
      if (nextIslandFloorY !== null) {
        const waypointTargetsIsland =
          this.aerialWaypoint !== null &&
          Math.abs(this.aerialWaypoint.y - nextIslandFloorY) <= 0.9 &&
          Math.hypot(this.aerialWaypoint.x - islandAtNext.x, this.aerialWaypoint.z - islandAtNext.z) <= islandAtNext.deckRadius;
        const wantsIslandLanding = descendHeld || waypointTargetsIsland;
        const islandTouchMargin = wantsIslandLanding ? 0.50 : 0.14;

        if (
          this.position.y >= nextIslandFloorY - 0.6 &&
          nextY <= nextIslandFloorY + islandTouchMargin &&
          (wantsIslandLanding || this.velocity.y <= -0.08)
        ) {
          nextY = nextIslandFloorY;
          this.velocity.y = 0;
          this.flightMode = FLIGHT_MODES.GROUNDED;
          this.currentFloatingIslandId = islandAtNext.id;
          if (waypointTargetsIsland) this.aerialWaypoint = null;
          landedThisFrame = true;
          this.particles.emitStyleBurst('astral_stardust', nextX, nextY, nextZ, 9, Math.sin(this.yaw), Math.cos(this.yaw));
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

      let landedOffshoreDeckY = null;
      if (!landedThisFrame) {
        const offshoreIsl = this.getOffshorePelagicIslandAt(nextX, nextZ, Math.max(this.position.y, nextY));
        if (offshoreIsl) {
          const deckY = offshoreIsl.activeLandingDeckY;
          const waypointTargetsOffshore =
            this.aerialWaypoint !== null &&
            Math.abs(this.aerialWaypoint.y - deckY) <= 1.25 &&
            Math.hypot(this.aerialWaypoint.x - offshoreIsl.x, this.aerialWaypoint.z - offshoreIsl.z) <= offshoreIsl.islandRadiusM;
          const wantsOffshoreLanding = descendHeld || waypointTargetsOffshore;
          const touchMargin = wantsOffshoreLanding ? 0.56 : 0.16;

          if (
            this.position.y >= deckY - 0.85 &&
            nextY <= deckY + touchMargin &&
            (wantsOffshoreLanding || this.velocity.y <= -0.08)
          ) {
            nextY = deckY;
            landedOffshoreDeckY = deckY;
            this.velocity.y = 0;
            this.flightMode = FLIGHT_MODES.GROUNDED;
            this.currentFloatingIslandId = null;
            this.currentOffshoreIslandId = offshoreIsl.id;
            this.isPegasusWaveSkimming = false;
            if (waypointTargetsOffshore) this.aerialWaypoint = null;
            landedThisFrame = true;
            this.particles.emitStyleBurst(entry.particleStyle, nextX, nextY, nextZ, 8, Math.sin(this.yaw), Math.cos(this.yaw));
            if (this.onOffshoreIslandLanded) {
              this.onOffshoreIslandLanded({
                type: 'offshore_island_landed',
                islandId: offshoreIsl.id,
                islandNameZh: offshoreIsl.nameZh,
                deckY,
                mountId: this.activeMountId,
                position: { x: nextX, y: nextY, z: nextZ },
              });
            }
          } else if (!wantsOffshoreLanding && nextY < deckY + 0.36) {
            nextY = deckY + 0.36;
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
          canSkimWater: Boolean(entry.waterSurfaceSkimming),
          isDescendHeld: descendHeld,
        });

        if (pelagicEnv.isOverOpenOceanWater) {
          this.currentOffshoreIslandId = null;
          if (nextY < pelagicEnv.minSafeAirborneY) {
            nextY = pelagicEnv.minSafeAirborneY;
            this.velocity.y = Math.max(0, this.velocity.y);
          }
          this.isPegasusWaveSkimming = pelagicEnv.pegasusWaveSkimSprayActive;
          if (pelagicEnv.pegasusWaveSkimSprayActive) {
            this.pegasusWaveSkimSprayCount++;
            this.particles.emitStyleBurst(
              'pelagic_sea_spray_wake',
              nextX,
              pelagicEnv.waveSurfaceY + 0.06,
              nextZ,
              4,
              Math.sin(this.yaw),
              Math.cos(this.yaw)
            );
          }
        } else {
          this.isPegasusWaveSkimming = false;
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
            this.particles.emitStyleBurst(entry.particleStyle, nextX, nextY, nextZ, 7, Math.sin(this.yaw), Math.cos(this.yaw));
          } else if (!wantsGroundLanding && nextY < nextTerrainY + 0.35) {
            nextY = nextTerrainY + 0.35;
            this.velocity.y = Math.max(0, this.velocity.y);
          }
        }
      }

      this.position.set(nextX, nextY, nextZ);
      this.terrainGroundY = nextTerrainY;
      this.groundY =
        landedThisFrame && nextIslandFloorY !== null
          ? nextIslandFloorY
          : landedOffshoreDeckY !== null
            ? landedOffshoreDeckY
            : nextTerrainY;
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
      this.bankRoll = dampVal(
        this.bankRoll,
        clamp(
          -this.yawRate * (0.16 + (horizSpd / 20.0) * 0.22) + (aeroNow ? aeroNow.blizzardRollOffsetRad : 0),
          -0.68,
          0.68
        ),
        9.5,
        clampedDt
      );
      this.pitchTilt = dampVal(
        this.pitchTilt,
        clamp(
          Math.atan2(this.velocity.y, Math.max(4.5, horizSpd)) * 0.85 +
            (aeroNow ? aeroNow.blizzardPitchOffsetRad + aeroNow.divePullupPitchFlareRad : 0),
          -0.62,
          0.58
        ),
        9.5,
        clampedDt
      );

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
      const mult = sprintHeld ? entry.gallopSpeedMultiplier : (entry.airCruiseMultiplier || entry.trotSpeedMultiplier);
      this.currentSpeedMultiplier = mult;
      const targetSpd = hasHorizWish ? this.baseWalkSpeed * mult : 0;
      this.velocity.x = dampVal(this.velocity.x, Math.sin(this.yaw) * targetSpd, 8.0, clampedDt);
      this.velocity.z = dampVal(this.velocity.z, Math.cos(this.yaw) * targetSpd, 8.0, clampedDt);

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
      this.bankRoll = dampVal(this.bankRoll, clamp(-this.yawRate * 0.14, -0.35, 0.35), 10.0, clampedDt);
      this.pitchTilt = dampVal(this.pitchTilt, clamp(this.velocity.y * 0.04, -0.25, 0.28), 10.0, clampedDt);
    } else {
      const cavProfile = getCavalryDynamicsProfile(this.activeMountId);
      const speedMult = this.activeTerrainRoadBonus.effectiveSpeedMultiplier;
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

      this.velocity.x = dampVal(this.velocity.x, fwdX * targetGroundSpeed, inertiaLambda, clampedDt);
      this.velocity.z = dampVal(this.velocity.z, fwdZ * targetGroundSpeed, inertiaLambda, clampedDt);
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
      this.cavalryAccelLeanRad = dampVal(this.cavalryAccelLeanRad, targetAccelLean, 10.0, clampedDt);
      this.cavalryBrakePitchRad = dampVal(this.cavalryBrakePitchRad, targetBrakePitch, 14.0, clampedDt);

      const chargeSpeedFloor = this.baseWalkSpeed * Math.min(1.85, (entry.trotSpeedMultiplier || 1.85) * 0.92);
      if (hasHorizWish && newGroundSpd >= chargeSpeedFloor && !isBraking) {
        const gallopTop = Math.max(chargeSpeedFloor + 1.0, this.baseWalkSpeed * (entry.gallopSpeedMultiplier || 2.65));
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
      const wasOnOffshore = this.getOffshorePelagicIslandAt(this.position.x, this.position.z, this.position.y);
      const nextOffshore = this.getOffshorePelagicIslandAt(nextX, nextZ, this.position.y);
      const nextTerrainY = this.getGroundHeight(nextX, nextZ);
      const canSkimWater = Boolean(entry.waterSurfaceSkimming) || String(this.activeMountId || '').includes('pegasus');

      if (nextIsland && this.position.y >= nextIsland.deckY - 1.45) {
        this.currentFloatingIslandId = nextIsland.id;
        this.currentOffshoreIslandId = null;
        this.position.set(nextX, nextIsland.deckY, nextZ);
        this.terrainGroundY = nextTerrainY;
        this.groundY = nextIsland.deckY;
        this.altitudeAgl = Math.max(0, nextIsland.deckY - nextTerrainY);
        this.currentSpeed = Math.hypot(this.velocity.x, this.velocity.z);
        this.bankRoll = dampVal(this.bankRoll, clamp(-this.yawRate * 0.08, -0.22, 0.22), 12.0, clampedDt);
        this.pitchTilt = dampVal(this.pitchTilt, 0, 11.0, clampedDt);
      } else if (nextOffshore && this.position.y >= nextOffshore.activeLandingDeckY - 1.65) {
        this.currentFloatingIslandId = null;
        this.currentOffshoreIslandId = nextOffshore.id;
        this.position.set(nextX, nextOffshore.activeLandingDeckY, nextZ);
        this.terrainGroundY = nextTerrainY;
        this.groundY = nextOffshore.activeLandingDeckY;
        this.altitudeAgl = Math.max(0, nextOffshore.activeLandingDeckY - Math.max(nextTerrainY, PELAGIC_SEA_LEVEL_Y));
        this.currentSpeed = Math.hypot(this.velocity.x, this.velocity.z);
        this.bankRoll = dampVal(this.bankRoll, clamp(-this.yawRate * 0.08, -0.22, 0.22), 12.0, clampedDt);
        this.pitchTilt = dampVal(this.pitchTilt, 0, 11.0, clampedDt);
      } else if ((wasOnIsland || wasOnOffshore) && this.position.y > Math.max(nextTerrainY, PELAGIC_SEA_LEVEL_Y) + 2.2 && (entry.canFly || entry.canGlideJump)) {
        this.currentFloatingIslandId = null;
        this.currentOffshoreIslandId = null;
        this.flightMode = entry.canFly ? FLIGHT_MODES.AIRBORNE : FLIGHT_MODES.GLIDE_LEAP;
        this.position.set(nextX, this.position.y, nextZ);
        this.terrainGroundY = nextTerrainY;
        this.groundY = nextTerrainY;
        this.altitudeAgl = Math.max(0, this.position.y - nextTerrainY);
        this.currentSpeed = Math.hypot(this.velocity.x, this.velocity.z);
      } else {
        this.currentFloatingIslandId = null;
        this.currentOffshoreIslandId = null;
        const oceanWaveAtStep = sampleFourLayerOceanWaveSurface(nextX, nextZ, this.elapsedTime);
        const isStepOverOcean = nextZ >= 735 || nextX <= -1045 || nextTerrainY < PELAGIC_SEA_LEVEL_Y - 0.15;
        const skimFloorY = isStepOverOcean ? (oceanWaveAtStep.waveSurfaceY + 0.12) : 2.02;
        let nextGroundY = canSkimWater ? Math.max(nextTerrainY, skimFloorY) : nextTerrainY;
        if (canSkimWater && isStepOverOcean && nextTerrainY < PELAGIC_SEA_LEVEL_Y) {
          this.isPegasusWaveSkimming = true;
          if (Math.hypot(this.velocity.x, this.velocity.z) > 1.0) {
            this.pegasusWaveSkimSprayCount++;
            this.particles.emitStyleBurst(
              'pelagic_sea_spray_wake',
              nextX,
              oceanWaveAtStep.waveSurfaceY + 0.05,
              nextZ,
              3,
              Math.sin(this.yaw),
              Math.cos(this.yaw)
            );
          }
        } else {
          this.isPegasusWaveSkimming = false;
        }

        if (stepDist > 1e-4) {
          const climbDeltaY = nextGroundY - this.groundY;
          const groundWalkable = canSkimWater || this.isWalkableGround(nextX, nextZ);
          if (climbDeltaY > 0) {
            const slopeDeg = THREE.MathUtils.radToDeg(Math.atan2(climbDeltaY, stepDist));
            if (slopeDeg > (entry.steepSlopeClimbDeg || 46) || !groundWalkable) {
              nextX = this.position.x;
              nextZ = this.position.z;
              nextGroundY = this.groundY;
              this.velocity.x = 0;
              this.velocity.z = 0;
            }
          } else if (!groundWalkable) {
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
        this.bankRoll = dampVal(this.bankRoll, clamp(-this.yawRate * 0.08, -0.22, 0.22), 12.0, clampedDt);
        this.pitchTilt = dampVal(this.pitchTilt, terrainSlopePitch, 11.0, clampedDt);
      }

      if (this.currentSpeed > 1.2 && this.flightMode === FLIGHT_MODES.GROUNDED) {
        const rate = sprintHeld ? 16.5 : 8.5;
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
    if (this.floatingArchipelago) this.floatingArchipelago.update(this.elapsedTime, clampedDt);
    if (this.windBoostRings) this.windBoostRings.update(this.elapsedTime, clampedDt);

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

    this._applyUnifiedSeatedRiderPosture(entry, this.elapsedTime, clampedDt);
    this.activeMountGroup.updateMatrixWorld(true);
    this._saddleWorldMatrix.copy(this.activeMountGroup.saddleAnchor.matrixWorld);
    this.activeMountGroup.saddleAnchor.getWorldPosition(this._tmpSaddlePos);
    this._syncExternalRiderEntityCoords(this.activeRiderEntity, this.position, this.yaw);

    // Update Co-Screen Pack Donkey / Caravan Mule Companion!
    this._updatePackBeastCompanion(clampedDt);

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

  getHudSnapshot() {
    const activeEntry = this.activeMountId ? MOUNT_CATALOG[this.activeMountId] : null;
    const activeRig = this.activeMountGroup?.userData?.rig || null;
    const activeRecord = this.activeMountId ? this.stableRecords[this.activeMountId] : null;
    const currentIsland = this.currentFloatingIslandId
      ? this.floatingArchipelago?.islandById.get(this.currentFloatingIslandId) || null
      : null;
    const bonusSnap = this.evaluateMountTerrainAndRoadBonus();

    const stableRoster = MOUNT_IDS.map((id) => {
      const cat = MOUNT_CATALOG[id];
      const rec = this.stableRecords[id] || {};
      const prof = this.individualProfiles[id];
      return {
        id,
        nameZh: cat.nameZh,
        nameEn: cat.nameEn,
        specialtyTitleZh: cat.specialtyTitleZh || '',
        utilityRole: cat.utilityRole || 'general',
        category: cat.category,
        canFly: cat.canFly,
        canBePackCompanion: Boolean(cat.canBePackCompanion),
        carryWeightBonusKg: cat.carryWeightBonusKg || 0,
        tradeProfitBonusPct: cat.tradeProfitBonusPct || 0,
        wingspanMeters: cat.wingspanMeters,
        riderSeatOffset: cat.riderSeatOffset,
        coatVariantId: prof?.coatVariantId || rec.coatVariantId || 'default',
        coatNameZh: prof?.coatNameZh || rec.coatNameZh || '标准毛色',
        statureScale: prof?.statureScale || rec.statureScale || 1.0,
        unlocked: Boolean(rec.unlocked),
        unlockMethod: cat.unlockMethod,
        unlockSource: rec.unlockSource || null,
        unlockCostGold: cat.unlockCostGold,
        requiredGuildRank: cat.requiredGuildRank,
        tamingPoints: rec.tamingPoints || 0,
        requiredTamingPoints: cat.requiredTamingPoints,
        bondLevel: rec.bondLevel || 1,
        bondXp: rec.bondXp || 0,
        satiety: rec.satiety ?? 85,
        favoriteFeedId: cat.favoriteFeedId,
        highestAltitudeMeters: Math.round((rec.highestAltitudeMeters || 0) * 10) / 10,
        distanceRiddenMeters: Math.round(rec.distanceRiddenMeters || 0),
      };
    });

    return {
      isMounted: this.isMounted,
      selectedMountId: this.selectedMountId,
      activeMountId: this.activeMountId,
      activeMountNameZh: activeEntry ? activeEntry.nameZh : null,
      activeIndividualProfile: this.activeMountId ? this.individualProfiles[this.activeMountId] : null,
      category: activeEntry ? activeEntry.category : null,
      canFly: Boolean(activeEntry?.canFly),
      flightMode: this.flightMode,
      wingAnimMode: activeRig ? activeRig.currentWingMode : WING_ANIM_MODES.FOLDED,
      speedMetersPerSec: Math.round(this.currentSpeed * 100) / 100,
      speedMultiplier: Math.round(this.currentSpeedMultiplier * 100) / 100,
      isSprinting: this.isSprinting,
      terrainRoadBonus: bonusSnap,
      statusBannerZh: bonusSnap.statusBannerZh,
      packCompanion: {
        enabled: this.packCompanionEnabled,
        beastId: this.packCompanionBeastId,
        nameZh: this.packCompanionBeastId ? MOUNT_CATALOG[this.packCompanionBeastId]?.nameZh : null,
        individualProfile: this.packCompanionProfile,
        speedMetersPerSec: Math.round(this.packCompanionSpeed * 100) / 100,
        carryWeightBonusKg: bonusSnap.carryWeightBonusKg,
        tradeProfitBonusPct: bonusSnap.tradeProfitBonusPct,
        campCookwareAndSupplies: bonusSnap.campCookwareAndSupplies,
      },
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
      currentOffshoreIslandId: this.currentOffshoreIslandId,
      currentOffshoreIslandNameZh: this.currentOffshoreIslandId
        ? (PELAGIC_OFFSHORE_ISLANDS_BY_ID[this.currentOffshoreIslandId]?.nameZh || null)
        : null,
      isOnOffshoreIsland: Boolean(this.currentOffshoreIslandId && this.flightMode === FLIGHT_MODES.GROUNDED),
      isPegasusWaveSkimming: this.isPegasusWaveSkimming,
      pegasusWaveSkimSprayCount: this.pegasusWaveSkimSprayCount,
      hitchedMount: this.hitchedMountRecord
        ? {
            hitchId: this.hitchedMountRecord.hitchId,
            anchorType: this.hitchedMountRecord.anchorType,
            anchorId: this.hitchedMountRecord.anchorId,
            mountId: this.hitchedMountRecord.mountId,
            mountNameZh: this.hitchedMountRecord.mountNameZh,
            packBeastId: this.hitchedMountRecord.packBeastId,
            state: this.hitchedMountRecord.state,
            position: { ...this.hitchedMountRecord.position },
          }
        : null,
      maritimeVoyageState: this.maritimeVoyageState ? { ...this.maritimeVoyageState } : null,
      openedSkyChestsCount: this.openedSkyChestIds.size,
      collectedStarPlumesCount: this.collectedStarPlumeIds.size,
      starPlumesInventoryCount: this.starPlumesInventoryCount,
      unlockedSkySecrets: Array.from(this.unlockedSkySecrets),
      stableRoster,
      controlsHintZh: activeEntry?.canFly
        ? '[V] 上下坐骑 | [WASD] 巡航转向 | [Shift] 疾驰加速 | [Space] 振翼起飞与爬升(+65m) | [C/Alt] 俯冲滑翔或降落浮空岛'
        : `[V] 上下坐骑 | [WASD] 策骑转向 | [Shift] 疾驰冲锋 | ${bonusSnap.activeSpecialtyTitleZh}`,
    };
  }

  serialize() {
    const base = super.serialize();
    const recordsCopy = {};
    for (const id of MOUNT_IDS) {
      recordsCopy[id] = { ...(this.stableRecords[id] || {}) };
    }
    return {
      ...base,
      version: 15,
      stableRecords: recordsCopy,
      packCompanionState: this.packCompanionEnabled
        ? {
            enabled: true,
            beastId: this.packCompanionBeastId,
            seed: this.packCompanionProfile?.seed || null,
            pannierCargo: this.packCompanionPannierCargo.map((it) => ({ ...it })),
          }
        : {
            enabled: false,
            pannierCargo: this.packCompanionPannierCargo.map((it) => ({ ...it })),
          },
      hitchedMountRecords: Array.from(this.hitchedMountsByAnchorId.values()).map((r) => ({
        anchorType: r.anchorType,
        anchorId: r.anchorId,
        harborId: r.harborId,
        premisesId: r.premisesId,
        wasMountedBeforeHitch: r.wasMountedBeforeHitch,
        mountId: r.mountId,
        hadPackCompanion: r.hadPackCompanion,
        packBeastId: r.packBeastId,
        stowedPannierCargo: (r.stowedPannierCargo || []).map((it) => ({ ...it })),
        position: { ...r.position },
        yaw: r.yaw,
      })),
      maritimeVoyageState: this.maritimeVoyageState ? { ...this.maritimeVoyageState } : null,
    };
  }

  deserialize(data, riderEntityToRemount = null) {
    if (!data || typeof data !== 'object') return { ok: false, reason: 'invalid_save_payload' };
    if (this.isMounted) this.dismount('deserialize_reset');
    if (this.packCompanionEnabled) this.setPackBeastCompanion(false);

    this.unlockedMounts = new Set(DEFAULT_UNLOCKED_MOUNT_IDS);
    if (Array.isArray(data.unlockedMounts)) {
      for (const id of data.unlockedMounts) {
        const cid = resolveMountId(id);
        if (MOUNT_CATALOG[cid]) this.unlockedMounts.add(cid);
      }
    }
    if (data.selectedMountId) {
      const selCid = resolveMountId(data.selectedMountId);
      if (MOUNT_CATALOG[selCid]) this.selectedMountId = selCid;
    }
    if (typeof data.goldBalance === 'number') this.goldBalance = data.goldBalance;
    if (typeof data.guildRank === 'string') this.guildRank = data.guildRank.toUpperCase();

    if (data.stableRecords && typeof data.stableRecords === 'object') {
      for (const id of MOUNT_IDS) {
        const savedRec = data.stableRecords[id];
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

    if (Array.isArray(data.packCompanionState?.pannierCargo)) {
      this.packCompanionPannierCargo = data.packCompanionState.pannierCargo.map((it) => ({ ...it }));
    }
    if (data.packCompanionState?.enabled) {
      this.setPackBeastCompanion(true, data.packCompanionState.beastId || 'pack_donkey', {
        leaderEntity: riderEntityToRemount || this.packCompanionLeader,
        seed: data.packCompanionState.seed || undefined,
      });
    }
    for (const anchorKey of Array.from(this.hitchedStationsByAnchorId.keys())) {
      this._disposeHitchedStation(anchorKey);
    }
    this.hitchedMountsByAnchorId.clear();
    this.hitchedMountRecord = null;
    if (Array.isArray(data.hitchedMountRecords)) {
      for (const savedHitch of data.hitchedMountRecords) {
        if (savedHitch && savedHitch.anchorId) {
          this.hitchMountAtAnchor({
            ...savedHitch,
            riderEntity: riderEntityToRemount || null,
            pannierCargoItems: savedHitch.stowedPannierCargo || [],
          });
        }
      }
    }
    this.maritimeVoyageState = data.maritimeVoyageState ? { ...data.maritimeVoyageState } : null;

    const snapMountId = data.mountedSnapshot ? resolveMountId(data.mountedSnapshot.mountId) : null;
    if (data.mountedSnapshot && riderEntityToRemount && MOUNT_CATALOG[snapMountId]) {
      const snap = data.mountedSnapshot;
      const res = this.mountUp(riderEntityToRemount, snapMountId, { immediate: true });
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
        if (snap.flightMode === FLIGHT_MODES.AIRBORNE && MOUNT_CATALOG[snapMountId].canFly) {
          this.flightMode = FLIGHT_MODES.AIRBORNE;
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
      packCompanionEnabled: this.packCompanionEnabled,
    };
  }

  setUndergroundLabyrinthContext(labyrinthCtx = {}) {
    const active = Boolean(labyrinthCtx?.active ?? labyrinthCtx?.inUndergroundLabyrinth ?? false);
    this.inUndergroundEcologicalLabyrinth = active;
    this.undergroundStratumFloor = active ? Math.max(1, Number(labyrinthCtx.stratumFloor || 1)) : 0;
    this.safeHouseAnchorPosition = labyrinthCtx.safeHousePosition || null;

    let packBeastSafeHouseStationed = false;
    if (active && this.packCompanionEnabled) {
      packBeastSafeHouseStationed = true;
      this.packCompanionStationedAtSafeHouse = true;
      if (this.safeHouseAnchorPosition && this.packCompanionGroup) {
        this.packCompanionPosition.set(
          Number(this.safeHouseAnchorPosition.x || 0),
          Number(this.safeHouseAnchorPosition.y || 0),
          Number(this.safeHouseAnchorPosition.z || 0)
        );
        this.packCompanionGroup.position.copy(this.packCompanionPosition);
      }
    } else {
      this.packCompanionStationedAtSafeHouse = false;
    }

    if (active && this.isMounted) {
      const curEntry = MOUNT_CATALOG[this.activeMountId];
      if (!curEntry?.labyrinthSubterraneanCapable) {
        this.dismount('underground_labyrinth_requires_slime_or_drake');
      }
    }

    return {
      inUndergroundEcologicalLabyrinth: this.inUndergroundEcologicalLabyrinth,
      stratumFloor: this.undergroundStratumFloor,
      packBeastSafeHouseStationed,
      packCarryWeightPreservedKg: this.packCompanionEnabled
        ? MOUNT_CATALOG[this.packCompanionBeastId]?.carryWeightBonusKg || 0
        : 0,
      activeMountCapable: this.isMounted
        ? Boolean(MOUNT_CATALOG[this.activeMountId]?.labyrinthSubterraneanCapable)
        : null,
    };
  }

  computeFallLandingDamageMultiplier(dropHeightMeters = 0) {
    const dropM = Math.max(0, Number(dropHeightMeters || 0));
    const entry = this.isMounted ? MOUNT_CATALOG[this.activeMountId] : null;
    const redPct = Number(entry?.fallDamageReductionPct ?? 0);
    if (entry && redPct >= 100) {
      if (this.activeMountGroup) {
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
      return {
        mountId: this.activeMountId,
        dropHeightMeters: dropM,
        fallDamageReductionPct: 100,
        damageMultiplier: 0.0,
        zeroDamageBuffered: true,
      };
    }
    return {
      mountId: this.activeMountId || null,
      dropHeightMeters: dropM,
      fallDamageReductionPct: redPct,
      damageMultiplier: Math.max(0, 1.0 - redPct / 100),
      zeroDamageBuffered: false,
    };
  }

  restAndFilterSlimePureWater(restSeconds = 5.0) {
    const cid = this.isMounted ? this.activeMountId : this.selectedMountId;
    const entry = cid ? MOUNT_CATALOG[cid] : null;
    if (!entry?.filtersSewageToPureWater) {
      return { ok: false, reason: 'mount_cannot_filter_water', purifiedWaterUnits: 0 };
    }
    const units = Math.max(1, Math.min(5, Math.floor(Math.max(1, Number(restSeconds) || 5) / 2.5)));
    return {
      ok: true,
      mountId: cid,
      itemGrantedId: 'consumable_slime_purified_spring_water',
      itemNameZh: '史莱姆纯化甘泉',
      purifiedWaterUnits: units,
    };
  }

  evaluateWeatherAndStratumCoupling(overrides = {}) {
    const targetMountId =
      overrides.mountId ||
      (this.isMounted ? this.activeMountId : this.selectedMountId) ||
      'travel_horse';
    return evaluateMountWeatherAndStratumDynamics({
      mountId: targetMountId,
      weatherId: overrides.weatherId || overrides.weatherType || this.aerialWeatherContext?.weatherType || 'clear_radiant_breeze',
      altitudeAgl: overrides.altitudeAgl ?? this.altitudeAgl,
      inUndergroundLabyrinth:
        overrides.inUndergroundLabyrinth ?? Boolean(this.inUndergroundEcologicalLabyrinth),
      stratumFloor: overrides.stratumFloor ?? (this.undergroundStratumFloor || 0),
      activeMealBuff: overrides.activeMealBuff || null,
      hasHotDragonFeastBuff: Boolean(overrides.hasHotDragonFeastBuff),
      passingRainbowOrAurora: overrides.passingRainbowOrAurora,
      isResting: Boolean(overrides.isResting),
      dropHeightMeters: overrides.dropHeightMeters ?? 0,
    });
  }

  /* ------------------------------------------------------------------------
   * E. V19 R8-08 Three-Companion Entourage Orchestration
   *    (Riding Mount + +90kg Grey-Ear Pack Donkey + Companion Pet)
   *    - Staggered non-clipping land formation
   *    - Auto-hitching outside Banquet Hall / Royal Auction / Leased Cottage / Coaching Post
   *    - Coastal Harbor horse/donkey stabling + +90kg cargo transfer + Ship-Bow Pet Lookout
   * ---------------------------------------------------------------------- */

  bindPetCompanionDirector(petDirector) {
    this.boundPetCompanionDirector = petDirector || null;
    return this.boundPetCompanionDirector;
  }

  enterIndoorVenueWithEntourage(venueSpec = {}) {
    const venueId = String(venueSpec.venueId || venueSpec.premisesId || 'grand_banquet_hall_01');
    const venueKind = String(venueSpec.venueKind || 'grand_banquet_hall');
    const doorwayPos = venueSpec.doorwayPos || {
      x: this.position.x,
      y: this.position.y,
      z: this.position.z,
    };
    const doorwayYaw = Number(venueSpec.doorwayYaw ?? this.yaw ?? 0);
    const fwdX = Math.sin(doorwayYaw);
    const fwdZ = Math.cos(doorwayYaw);
    const rightX = Math.cos(doorwayYaw);
    const rightZ = -Math.sin(doorwayYaw);

    // Hitching post sits cleanly outside & to the left-exterior of the doorway threshold (never blocking entry or entering 2F!)
    const hitchPos = venueSpec.hitchPos || {
      x: Number(doorwayPos.x || 0) - fwdX * 3.2 - rightX * 2.2,
      y: Number.isFinite(Number(doorwayPos.y))
        ? Number(doorwayPos.y)
        : this.getGroundHeight(
            Number(doorwayPos.x || 0) - fwdX * 3.2 - rightX * 2.2,
            Number(doorwayPos.z || 0) - fwdZ * 3.2 - rightZ * 2.2
          ),
      z: Number(doorwayPos.z || 0) - fwdZ * 3.2 - rightZ * 2.2,
    };

    this.activeDoorwayKeepout = {
      x: Number(doorwayPos.x || 0),
      z: Number(doorwayPos.z || 0),
      clearRadiusM: 2.25,
    };

    const riderEntity = venueSpec.riderEntity || this.activeRiderEntity || this.packCompanionLeader || null;
    const hitchRes = this.hitchMountAtAnchor({
      anchorType: venueKind === 'coaching_post' ? 'coaching_post_stables' : 'leased_premises',
      anchorId: venueId,
      premisesId: venueId,
      position: hitchPos,
      yaw: doorwayYaw,
      riderEntity,
    });

    // Move player indoors (e.g. to dining table or leased room interior)
    const interiorPos = venueSpec.interiorPos || venueSpec.tablePos || {
      x: Number(doorwayPos.x || 0) + fwdX * 4.5,
      y: Number(doorwayPos.y ?? hitchPos.y),
      z: Number(doorwayPos.z || 0) + fwdZ * 4.5,
    };
    if (riderEntity) {
      const rMesh = resolveEntityObj3D(riderEntity);
      if (rMesh?.position?.set) {
        rMesh.position.set(interiorPos.x, interiorPos.y, interiorPos.z);
        rMesh.rotation.y = doorwayYaw;
        rMesh.updateMatrixWorld(true);
      }
      if (typeof riderEntity.x === 'number') {
        riderEntity.x = interiorPos.x;
        riderEntity.y = interiorPos.y;
        riderEntity.z = interiorPos.z;
      } else if (riderEntity.position?.set && riderEntity !== rMesh) {
        riderEntity.position.set(interiorPos.x, interiorPos.y, interiorPos.z);
      }
    }
    this.activeIndoorVenueContext = {
      venueId,
      venueKind,
      doorwayPos: { ...doorwayPos },
      doorwayYaw,
      interiorPos: { ...interiorPos },
    };

    const petDir = venueSpec.petDirector || this.boundPetCompanionDirector || null;
    let petIndoorRes = null;
    if (petDir && typeof petDir.enterIndoorVenueScene === 'function') {
      petIndoorRes = petDir.enterIndoorVenueScene(venueSpec.petInstanceId || '*', {
        venueId,
        venueKind,
        tablePos: interiorPos,
        facingYaw: doorwayYaw,
      });
    }

    return {
      ok: Boolean(hitchRes?.ok),
      venueId,
      venueKind,
      hitchResult: hitchRes,
      playerInteriorPos: { ...interiorPos },
      petIndoorResult: petIndoorRes,
    };
  }

  exitIndoorVenueWithEntourage(exitSpec = {}) {
    const venueCtx = this.activeIndoorVenueContext;
    const anchorId = String(exitSpec.venueId || exitSpec.anchorId || venueCtx?.venueId || '');
    const exteriorPos = exitSpec.exteriorPos || (venueCtx
      ? {
          x: Number(venueCtx.doorwayPos.x || 0) - Math.sin(venueCtx.doorwayYaw) * 2.4,
          y: Number(venueCtx.doorwayPos.y ?? 0),
          z: Number(venueCtx.doorwayPos.z || 0) - Math.cos(venueCtx.doorwayYaw) * 2.4,
        }
      : null);
    const exteriorYaw = Number(exitSpec.yaw ?? venueCtx?.doorwayYaw ?? this.yaw ?? 0);

    this.activeDoorwayKeepout = null;
    this.activeIndoorVenueContext = null;

    const resumeRes = this.resumeHitchedMountAtPort({
      anchorId: anchorId || undefined,
      position: exteriorPos || undefined,
      riderEntity: exitSpec.riderEntity || undefined,
      autoRemount: exitSpec.autoRemount !== false,
    });

    const petDir = exitSpec.petDirector || this.boundPetCompanionDirector || null;
    let petExitRes = null;
    if (petDir && typeof petDir.exitIndoorVenueScene === 'function') {
      petExitRes = petDir.exitIndoorVenueScene(exitSpec.petInstanceId || '*', {
        ...(resumeRes.arrivalPosition || this.position),
        yaw: exteriorYaw,
        hasPackDonkey: this.packCompanionEnabled,
      });
    }

    return {
      ok: Boolean(resumeRes?.ok),
      resumeResult: resumeRes,
      petExitResult: petExitRes,
    };
  }

  boardSailingVesselWithEntourage(boardingSpec = {}) {
    const petDir = boardingSpec.petDirector || this.boundPetCompanionDirector || null;
    const vessel = boardingSpec.vessel || boardingSpec.maritimeDirector?.activeVessel || null;
    const riderEntity = boardingSpec.riderEntity || this.activeRiderEntity || this.packCompanionLeader || null;

    this.activeIndoorVenueContext = null;
    this.activeDoorwayKeepout = null;

    // Ensure harbor stable hitching station is at least 5.5m landward of vessel center so 0 overlap with ship deck!
    let explicitHitchPos = boardingSpec.hitchPosition || null;
    if (!explicitHitchPos && vessel && Number.isFinite(Number(vessel.x)) && Number.isFinite(Number(vessel.z))) {
      const vYaw = Number(vessel.headingYaw ?? 0);
      const hx = Number(vessel.x) - Math.sin(vYaw) * 6.5 - Math.cos(vYaw) * 2.8;
      const hz = Number(vessel.z) - Math.cos(vYaw) * 6.5 + Math.sin(vYaw) * 2.8;
      explicitHitchPos = {
        x: hx,
        y: Math.max(this.getGroundHeight(hx, hz), PELAGIC_SEA_LEVEL_Y + 0.85),
        z: hz,
      };
    }

    const hitchRes = this.hitchMountAtAnchor({
      anchorType: 'harbor_port',
      harborId: boardingSpec.harborId,
      anchorId: boardingSpec.harborId || boardingSpec.anchorId || 'harbor_seagull_wharf',
      position: explicitHitchPos || undefined,
      vessel,
      maritimeDirector: boardingSpec.maritimeDirector || null,
      pannierCargoItems: boardingSpec.pannierCargoItems || undefined,
      riderEntity,
    });

    // Position player at vessel helm / quarterdeck and companion pet on vessel bowsprit (+3.8m forward!)
    if (vessel) {
      const vYaw = Number(vessel.headingYaw ?? 0);
      const deckY = Number(vessel.deckY ?? (Number(vessel.y ?? PELAGIC_SEA_LEVEL_Y) + 1.35));
      const helmX = Number(vessel.x || 0) - Math.sin(vYaw) * 1.4;
      const helmZ = Number(vessel.z || 0) - Math.cos(vYaw) * 1.4;
      if (riderEntity) {
        const rMesh = resolveEntityObj3D(riderEntity);
        if (rMesh?.position?.set) {
          rMesh.position.set(helmX, deckY, helmZ);
          rMesh.rotation.y = vYaw;
          rMesh.updateMatrixWorld(true);
        }
        if (typeof riderEntity.x === 'number') {
          riderEntity.x = helmX;
          riderEntity.y = deckY;
          riderEntity.z = helmZ;
        } else if (riderEntity.position?.set && riderEntity !== rMesh) {
          riderEntity.position.set(helmX, deckY, helmZ);
        }
      }
      if (petDir && typeof petDir.placePetOnSailingShipBow === 'function') {
        petDir.placePetOnSailingShipBow(boardingSpec.petInstanceId || '*', {
          x: Number(vessel.x || 0),
          y: Number(vessel.y ?? PELAGIC_SEA_LEVEL_Y),
          deckY,
          z: Number(vessel.z || 0),
          headingYaw: vYaw,
          bowForwardOffsetM: Math.max(3.4, Number(vessel.spec?.hullLengthM || 8.4) * 0.44),
        });
      }
      this.activeSailingVesselRef = vessel;
    }

    return {
      ok: Boolean(hitchRes?.ok),
      hitchResult: hitchRes,
      cargoHoldTransferManifest: hitchRes.cargoHoldTransferManifest,
      vesselCargoCount: Array.isArray(vessel?.cargoItems) ? vessel.cargoItems.length : 0,
    };
  }

  disembarkSailingVesselWithEntourage(disembarkSpec = {}) {
    const petDir = disembarkSpec.petDirector || this.boundPetCompanionDirector || null;
    const vessel = disembarkSpec.vessel || this.activeSailingVesselRef || null;
    this.activeSailingVesselRef = null;

    const resumeRes = this.resumeHitchedMountAtPort({
      harborId: disembarkSpec.harborId,
      anchorId: disembarkSpec.harborId || disembarkSpec.anchorId || undefined,
      position: disembarkSpec.arrivalPosition || undefined,
      vessel,
      petDirector: petDir,
      riderEntity: disembarkSpec.riderEntity || undefined,
      autoRemount: disembarkSpec.autoRemount !== false,
    });

    return resumeRes;
  }

  stepEntourageSimulation(dt = 1 / 60, stepContext = {}) {
    const clampedDt = clamp(Number(dt) || 0.016, 0.0005, 0.1);
    const petDir = stepContext.petDirector || this.boundPetCompanionDirector || null;
    const riderEntity = stepContext.riderEntity || this.activeRiderEntity || this.packCompanionLeader || null;
    const vessel = stepContext.sailingVessel || this.activeSailingVesselRef || null;

    // 1. Advance mount / pack donkey / hitched grazing stations
    this.update(clampedDt, stepContext);

    // 2. Determine active player world pose across 3 modes: sailing vessel, indoor venue, or mounted/on-foot land travel
    let playerWorldPos = { x: this.position.x, y: this.position.y, z: this.position.z };
    let playerYaw = this.yaw;
    let playerSpeed = this.currentSpeed;
    let sailingShipState = null;

    if (vessel && this.maritimeVoyageState?.active) {
      const vYaw = Number(vessel.headingYaw ?? 0);
      const deckY = Number(vessel.deckY ?? (Number(vessel.y ?? PELAGIC_SEA_LEVEL_Y) + 1.35));
      const helmX = Number(vessel.x || 0) - Math.sin(vYaw) * 1.4;
      const helmZ = Number(vessel.z || 0) - Math.cos(vYaw) * 1.4;
      playerWorldPos = { x: helmX, y: deckY, z: helmZ };
      playerYaw = vYaw;
      playerSpeed = Number(vessel.speedMps ?? 0);
      const bowDist = Math.max(3.4, Number(vessel.spec?.hullLengthM || 8.4) * 0.44);
      sailingShipState = {
        active: true,
        x: Number(vessel.x || 0),
        y: Number(vessel.y ?? PELAGIC_SEA_LEVEL_Y),
        deckY,
        z: Number(vessel.z || 0),
        bowX: Number(vessel.x || 0) + Math.sin(vYaw) * bowDist,
        bowY: deckY,
        bowZ: Number(vessel.z || 0) + Math.cos(vYaw) * bowDist,
        headingYaw: vYaw,
      };
      if (riderEntity) {
        const rMesh = resolveEntityObj3D(riderEntity);
        if (rMesh?.position?.set) {
          rMesh.position.set(helmX, deckY, helmZ);
          rMesh.rotation.y = vYaw;
          rMesh.updateMatrixWorld(true);
        }
      }
    } else if (!this.isMounted && riderEntity) {
      const rMesh = resolveEntityObj3D(riderEntity);
      if (rMesh?.position) {
        playerWorldPos = { x: rMesh.position.x, y: rMesh.position.y, z: rMesh.position.z };
        playerYaw = rMesh.rotation.y || 0;
      } else if (typeof riderEntity.x === 'number') {
        playerWorldPos = { x: riderEntity.x, y: riderEntity.y || 0, z: riderEntity.z };
        playerYaw = Number(riderEntity.yaw ?? 0);
      }
      playerSpeed = Number(stepContext.playerSpeed ?? 0);
    }

    // 3. Advance PetCompanionDirector3D with full entourage awareness
    if (petDir && typeof petDir.update === 'function') {
      petDir.update(clampedDt, {
        playerPos: playerWorldPos,
        playerYaw,
        playerSpeed,
        isMounted: this.isMounted,
        mountPos: this.isMounted ? { x: this.position.x, y: this.position.y, z: this.position.z } : null,
        packDonkeyPos: this.packCompanionEnabled
          ? {
              x: this.packCompanionPosition.x,
              y: this.packCompanionPosition.y,
              z: this.packCompanionPosition.z,
            }
          : null,
        doorwayKeepout: this.activeDoorwayKeepout || null,
        sailingShipState,
      });
    }

    this.rootGroup.updateMatrixWorld(true);
    return this.getEntourageSpatialTelemetry(petDir, playerWorldPos);
  }

  getEntourageSpatialTelemetry(petDirectorOverride = null, playerPosOverride = null) {
    const petDir = petDirectorOverride || this.boundPetCompanionDirector || null;
    const entities = [];

    if (this.isMounted && this.activeMountGroup) {
      entities.push({
        role: 'riding_mount_and_player',
        id: this.activeMountId,
        x: this.position.x,
        y: this.position.y,
        z: this.position.z,
      });
    } else if (playerPosOverride) {
      entities.push({
        role: 'player_on_foot_or_deck',
        id: 'player_leader',
        x: playerPosOverride.x,
        y: playerPosOverride.y,
        z: playerPosOverride.z,
      });
    }

    if (this.packCompanionEnabled && this.packCompanionGroup && this.packCompanionGroup.visible) {
      entities.push({
        role: 'pack_donkey_90kg',
        id: this.packCompanionBeastId,
        x: this.packCompanionPosition.x,
        y: this.packCompanionPosition.y,
        z: this.packCompanionPosition.z,
      });
    }

    // Include hitched horses & hitched pack donkeys outside taverns or at harbor stables!
    const tmpWorld = new THREE.Vector3();
    for (const [anchorKey, st] of this.hitchedStationsByAnchorId.entries()) {
      st.stationGroup.updateMatrixWorld(true);
      const tethered = st.stationGroup.userData?.tetheredBeasts || [];
      for (const rec of tethered) {
        if (rec.beastGroup) {
          rec.beastGroup.getWorldPosition(tmpWorld);
          entities.push({
            role: rec.isPackCompanion ? 'hitched_pack_donkey' : 'hitched_riding_mount',
            id: `${anchorKey}:${rec.beastId}`,
            x: tmpWorld.x,
            y: tmpWorld.y,
            z: tmpWorld.z,
          });
        }
      }
    }

    if (petDir?.adoptedPets && typeof petDir.adoptedPets.values === 'function') {
      for (const pet of petDir.adoptedPets.values()) {
        entities.push({
          role: 'pet_companion',
          id: pet.petInstanceId,
          speciesId: pet.speciesId,
          behaviorState: pet.behaviorState,
          x: pet.meshGroup.position.x,
          y: pet.meshGroup.position.y,
          z: pet.meshGroup.position.z,
        });
      }
    }

    let minPairwiseDistanceM = Infinity;
    let closestPair = null;
    for (let i = 0; i < entities.length; i++) {
      for (let j = i + 1; j < entities.length; j++) {
        const a = entities[i];
        const b = entities[j];
        const d3 = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
        if (d3 < minPairwiseDistanceM) {
          minPairwiseDistanceM = d3;
          closestPair = [a.role, b.role];
        }
      }
    }

    return {
      entityCount: entities.length,
      entities,
      minPairwiseDistanceM: Number.isFinite(minPairwiseDistanceM)
        ? Math.round(minPairwiseDistanceM * 10000) / 10000
        : null,
      closestPair,
    };
  }

  buildGriffonRoostAndStablePost3D(options = {}) {
    return buildGriffonRoostAndStablePost3D({
      seed: this.worldSeed,
      ...options,
    });
  }

  dispose() {
    for (const anchorKey of Array.from(this.hitchedStationsByAnchorId.keys())) {
      this._disposeHitchedStation(anchorKey);
    }
    this.hitchedMountsByAnchorId.clear();
    this.hitchedMountRecord = null;
    this.activeShipBowPetBinding = null;
    this.setPackBeastCompanion(false);
    super.dispose();
  }
}

export function clearMountGeometryCache() {
  for (const tpl of UTILITY_BEAST_PART_CACHE.values()) {
    tpl.solidGeometry?.dispose?.();
    tpl.emissiveGeometry?.dispose?.();
  }
  UTILITY_BEAST_PART_CACHE.clear();
  for (const tpl of SKY_ARCHETYPE_PART_CACHE.values()) {
    tpl.solidGeometry?.dispose?.();
    tpl.emissiveGeometry?.dispose?.();
  }
  SKY_ARCHETYPE_PART_CACHE.clear();
  clearBaseMountGeometryCache();
}

export default MountAndFlightController3D;
