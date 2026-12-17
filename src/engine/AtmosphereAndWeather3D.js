// src/engine/AtmosphereAndWeather3D.js
// V18 Wave-1 R1-05: 12-State Isekai Volumetric Weather & 3D Particle Curtain Atmosphere Engine,
// All-Diurnal & All-Season High-Contrast Physical Key-to-Fill Lighting, Spatial Hostile/Biome Grim Blender,
// Demon-Lord Eclipse Crimson-Copper Sky Grading, Isekai Mana-Aurora Spore Tide & 64-Chunk Rayleigh Skyline Fusion.

import * as THREE from 'three';
import {
  SEASON_IDS,
  GLOBAL_SEASON_SHADER_UNIFORMS,
  syncGlobalSeasonShaderUniforms,
  getGlobalSeasonShaderSnapshot,
  setVoxelLightingAndMaterialParams,
  updateShaderUniforms,
} from './VoxelMesherAndShaders.js';
import {
  SEASON_ORDER,
  V18_WEATHER_PROFILE_IDS,
  V18_WEATHER_PROFILES,
  V18_BIDIRECTIONAL_WEATHER_ALIASES,
  V18_WEATHER_ID_ALIASES,
  normalizeV18WeatherId,
  resolveV18WeatherProfileId,
  getV18WeatherDisplayNameZh,
  DYNAMIC_WEATHER_STATES,
  TEN_COUPLED_DYNAMIC_WEATHERS,
  WEATHER_DISPEL_ARTIFACTS,
  LEGACY_WEATHER_ALIASES,
  SEASON_DEFINITIONS,
  SEASONAL_LIGHTING_PROFILES,
  WEATHER_DEFINITIONS,
  HOSTILE_ATMOSPHERE_PROFILE_IDS,
  PEACEFUL_BIOME_ATMOSPHERE_PROFILE_IDS,
  REGIONAL_ATMOSPHERE_PROFILES,
  REGIONAL_ATMOSPHERE_ALIASES as BASE_REGIONAL_ATMOSPHERE_ALIASES,
  VolumetricWeatherCurtainRenderer3D,
  ToroidalWeatherParticleSystem3D,
  SeasonAndWeatherCalendar,
  SeasonsAndDynamicWeather3D,
  createSeasonalProfileAccumulator,
  createRegionalAtmosphereBlenderState,
  sampleBlendedSeasonalProfile,
  computeSeasonalWeatherLightingModulation,
  normalizeSeasonId,
  normalizeDynamicWeatherId,
  normalizeRegionalAtmosphereProfileId as baseNormalizeRegionalAtmosphereProfileId,
  TELEPORT_CURTAIN_PRIME_DISTANCE_M,
  NEAR_CAMERA_PARTICLE_CLEARANCE_M,
  SUBTERRANEAN_STRATUM_PARTICLE_PROFILES_V18,
  normalizeSubterraneanStratumFloor,
  RAINBOW_CONTINUOUS_ARC_SEGMENTS,
  RAINBOW_SPECTRAL_BAND_COUNT,
  PRIMARY_RAINBOW_ARCH_RADIUS_M,
  SECONDARY_RAINBOW_ARCH_RADIUS_M,
  SECONDARY_RAINBOW_OPACITY_SCALE,
  PRIMARY_RAINBOW_OPTICAL_CONE_DEG,
  SECONDARY_RAINBOW_OPTICAL_CONE_DEG,
  RAINBOW_VALLEY_MIST_FOOT_LOW_M,
  RAINBOW_VALLEY_MIST_FOOT_SPAN_M,
  POST_RAIN_SUNBREAK_DEFAULT_SEC,
  ContinuousDoubleRainbowArc3D,
  evaluateRainbowValleyMistFootFeather,
  computeOpticalAntiSolarRainbowState,
  buildContinuousDoubleRainbowArchGeometry,
  createDoubleRainbowShaderMaterial,
  verifyDoubleRainbowGeometryContinuity,
  V19_SPECIALIZED_BUILDING_SHELTER_BLUEPRINTS_12,
  V19_MARITIME_SHIP_CABIN_SHELTER_PROFILES,
  registerV19SpecializedAndMaritimeShelters,
  updateMaritimeShipCabinShelterPose,
  registerRoofShelterVolumes,
  unregisterRoofShelterVolumes,
  clearRoofShelterVolumes,
  isPositionShelteredFromPrecipitation,
  findNearestRoofShelterVolume,
  findNearestPrecipitationShelterForNpc,
  getRoofShelterRegistrySnapshot,
} from './SeasonsAndDynamicWeather3D.js';
import {
  CelestialSkyAndAuroraDome3D,
  buildCelestialSkyVaultBufferGeometry,
  computeHorizonHazeHeightForAtmosphere,
} from './CelestialSkyAndAuroraDome3D.js';
import {
  deriveHourOfDayFloat,
  deriveSeasonalBlendWeights,
  resolveDayPhase,
} from '../time/CalendarRules.js';
import {
  assertReadonlyWorldClock,
  createReadonlyWorldClockView,
  createReadonlyCalendarProxy,
  projectCalendarViewFromClock,
} from '../time/WorldTimeAdapters.js';
import {
  HeightFogAtmosphereController,
  WEATHER_PARTICLE_MODES,
} from './hybrid/index.js';
import {
  SHADER_QUALITY_PRESETS,
  SHADER_QUALITY_TIERS,
  normalizeShaderQualityTier,
} from './ShaderQuality.js';
import {
  evaluateBloomPolicy,
  evaluateAuroraPolicy,
  evaluateRainbowPolicy,
  applyBloomPolicyToRenderer,
} from './shaders/EffectsShaderPolicy.js';
import {
  readSurfaceFrame,
  sameSurfaceFrame,
  projectAtmosphereInputs,
} from '../core/asset_runtime/SurfaceFrame.js';

const DISPOSED_RESULT = Object.freeze({ ok: false, reason: 'disposed' });
const CONTEXT_LOST_RESULT = Object.freeze({ ok: false, reason: 'context_lost' });
const APPLIED_RESULT = Object.freeze({ ok: true, applied: true });
const UNCHANGED_RESULT = Object.freeze({ ok: true, applied: false });
const SHELTERED_SKY_RESULT = Object.freeze({ ok: false, reason: 'sheltered_sky_frame' });
const TIER_RANK = Object.freeze({ LOW: 0, MEDIUM: 1, HIGH: 2 });

const FEATURE_THERMAL = 'atmosphere_thermal_uniform';
const FEATURE_CLOUD_WIND = 'sky_cloud_wind_vector';
const FEATURE_SECONDARY_RAINBOW = 'sky_dome_secondary_rainbow_toggle';
const FEATURE_CURTAIN_TIER = 'volumetric_curtain_shader_tier';

const DEFAULT_THERMAL_AMBIENT_C = 20.0;
const DEFAULT_THERMAL_HEAT_C = 0.0;
const THERMAL_DECL_ANCHOR = 'varying vec3 vSkyDir;';
const THERMAL_FRAG_ANCHOR = 'gl_FragColor = vec4( skyCol, 1.0 );';
const THERMAL_CACHE_KEY_SUFFIX = ':thermal_v1';
const THERMAL_UNIFORM_NAMES = Object.freeze([
  'uThermalGradingEnabled',
  'uThermalAmbientC',
  'uThermalHeatC',
]);
const THERMAL_DECL_RE = Object.freeze({
  uThermalGradingEnabled: /\buniform\s+float\s+uThermalGradingEnabled\b/,
  uThermalAmbientC: /\buniform\s+float\s+uThermalAmbientC\b/,
  uThermalHeatC: /\buniform\s+float\s+uThermalHeatC\b/,
});
const THERMAL_ANY_RE = Object.freeze({
  uThermalGradingEnabled: /\buThermalGradingEnabled\b/g,
  uThermalAmbientC: /\buThermalAmbientC\b/g,
  uThermalHeatC: /\buThermalHeatC\b/g,
});
const SKY_ELEV_DECL_RE = /\bfloat\s+elev\b/;

const THERMAL_UNIFORM_DECL_GLSL = [
  'uniform float uThermalGradingEnabled;',
  'uniform float uThermalAmbientC;',
  'uniform float uThermalHeatC;',
  '',
  THERMAL_DECL_ANCHOR,
].join('\n');

// Bounded, neutral-centered temperature-grading placeholder branch (pending material-lab.html
// calibration). Neutral when uThermalGradingEnabled <= 0.5 or at ambientC = 20 C, heatC = 0 C.
// ambientC and heatC stay independent uniforms without double-adding.
const THERMAL_FRAG_BLOCK_GLSL = [
  'if ( uThermalGradingEnabled > 0.5 ) {',
  '  float tAmbC = clamp( uThermalAmbientC, -273.15, 1000.0 );',
  '  float tHeatC = clamp( uThermalHeatC, -273.15, 1000.0 );',
  '  float tAmbDelta = clamp( ( tAmbC - 20.0 ) / 30.0, -1.0, 1.0 );',
  '  float tHeatDelta = clamp( tHeatC / 45.0, -1.0, 1.0 );',
  '  vec3 tAmbientTint = tAmbDelta < 0.0',
  '    ? mix( vec3( 1.0 ), vec3( 0.94, 0.97, 1.03 ), -tAmbDelta )',
  '    : mix( vec3( 1.0 ), vec3( 1.04, 0.99, 0.94 ), tAmbDelta );',
  '  float tHeatElevWeight = 0.25 + 0.75 * ( 1.0 - smoothstep( 0.0, 0.65, max( 0.0, elev ) ) );',
  '  vec3 tHeatTint = tHeatDelta < 0.0',
  '    ? mix( vec3( 1.0 ), vec3( 0.95, 0.98, 1.04 ), -tHeatDelta * tHeatElevWeight )',
  '    : mix( vec3( 1.0 ), vec3( 1.06, 0.97, 0.91 ), tHeatDelta * tHeatElevWeight );',
  '  skyCol = max( vec3( 0.0 ), skyCol * tAmbientTint * tHeatTint );',
  '}',
  THERMAL_FRAG_ANCHOR,
].join('\n');

// Sorted lexicographically by id to match SurfaceFrame ATMOSPHERE_FEATURE_SPECS.
const ATMOSPHERE_FEATURE_SPECS = Object.freeze([
  Object.freeze({
    id: FEATURE_THERMAL,
    target: 'AtmosphereAndWeather3D',
    unsupportedReason: 'no_temperature_grading_uniform',
  }),
  Object.freeze({
    id: FEATURE_CLOUD_WIND,
    target: 'CelestialSkyAndAuroraDome3D',
    unsupportedReason: 'no_wind_advection_uniform',
  }),
  Object.freeze({
    id: FEATURE_SECONDARY_RAINBOW,
    target: 'CelestialSkyAndAuroraDome3D',
    unsupportedReason: 'single_rainbow_veil_uniform',
  }),
  Object.freeze({
    id: FEATURE_CURTAIN_TIER,
    target: 'VolumetricWeatherCurtainRenderer3D',
    unsupportedReason: 'instance_budget_scaling_only',
  }),
]);
const ATMOSPHERE_DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const ATMOSPHERE_FEATURE_KEYS = new Set(ATMOSPHERE_FEATURE_SPECS.map((spec) => spec.id));
const ATMOSPHERE_CAPABILITY_KEYS = new Set([
  'standardDerivatives',
  'contextLost',
  ...ATMOSPHERE_FEATURE_KEYS,
]);
const ATMOSPHERE_INPUT_OPTION_KEYS = new Set([
  'features',
  'secondaryRainbow',
  'configGeneration',
]);
const SPECIFIC_LIVE_GAP_REASONS = new Set([
  'disposed',
  'context_lost',
  'missing_material',
  'material_mismatch',
]);
const EMPTY_FROZEN_GAPS = Object.freeze([]);
const DEFAULT_FEATURES_MAP = Object.freeze({
  [FEATURE_THERMAL]: false,
  [FEATURE_CLOUD_WIND]: false,
  [FEATURE_SECONDARY_RAINBOW]: false,
  [FEATURE_CURTAIN_TIER]: false,
});
const DEFAULT_ATMOSPHERE_INPUT_CONFIG = Object.freeze({
  features: DEFAULT_FEATURES_MAP,
  secondaryRainbow: null,
  configGeneration: 0,
});
const GAP_NO_DERIVATIVES = Object.freeze({
  id: 'no_standard_derivatives',
  target: 'AtmosphereAndWeather3D',
  reason: 'downgraded_to_low_tier',
});
const GAP_TIER_CLAMPED = Object.freeze({
  id: 'quality_tier_clamped',
  target: 'AtmosphereAndWeather3D',
  reason: 'clamped_to_max_approved_budget',
});
const GAP_CURTAIN_SOFTWARE_CLAMPED = Object.freeze({
  id: 'quality_tier_clamped',
  target: 'VolumetricWeatherCurtainRenderer3D',
  reason: 'software_renderer_downgraded_to_low_tier',
});

const atmoFail = (reason) => Object.freeze({ ok: false, reason });
const atmoHasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const atmoCleanZero = (v) => (v === 0 ? 0 : v);
const atmoCompareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function isAtmoPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readAtmoOptionalDataFields(value, allowedKeys, invalidReason) {
  if (!isAtmoPlainRecord(value)) return atmoFail(invalidReason);
  const out = Object.create(null);
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') return atmoFail(invalidReason);
    if (ATMOSPHERE_DANGEROUS_KEYS.has(key)) return atmoFail('dangerous_property');
    if (!allowedKeys.has(key)) return atmoFail('unknown_field');
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !atmoHasOwn(desc, 'value')) return atmoFail(invalidReason);
    out[key] = desc.value;
  }
  return out;
}

function parseAtmoBooleanMap(value, allowedKeys, invalidReason) {
  const checked = readAtmoOptionalDataFields(value, allowedKeys, invalidReason);
  if (checked.ok === false) return checked;
  const keys = Object.keys(checked);
  for (let i = 0; i < keys.length; i += 1) {
    if (typeof checked[keys[i]] !== 'boolean') return atmoFail(invalidReason);
  }
  return checked;
}

function parseAtmoConstructorCapabilities(value) {
  if (value === undefined || value === null) return Object.create(null);
  return parseAtmoBooleanMap(value, ATMOSPHERE_CAPABILITY_KEYS, 'invalid_capabilities');
}

function parseAtmoInputConfig(raw) {
  const checked = readAtmoOptionalDataFields(raw, ATMOSPHERE_INPUT_OPTION_KEYS, 'invalid_options');
  if (checked.ok === false) return checked;

  let rawFeatures = Object.create(null);
  if (atmoHasOwn(checked, 'features') && checked.features !== undefined) {
    rawFeatures = parseAtmoBooleanMap(checked.features, ATMOSPHERE_FEATURE_KEYS, 'invalid_features');
    if (rawFeatures.ok === false) return rawFeatures;
  }

  let secondaryRainbow = null;
  if (
    atmoHasOwn(checked, 'secondaryRainbow') &&
    checked.secondaryRainbow !== undefined &&
    checked.secondaryRainbow !== null
  ) {
    if (typeof checked.secondaryRainbow !== 'boolean') {
      return atmoFail('invalid_secondary_rainbow');
    }
    secondaryRainbow = checked.secondaryRainbow;
  }

  let explicitGeneration = null;
  if (
    atmoHasOwn(checked, 'configGeneration') &&
    checked.configGeneration !== undefined &&
    checked.configGeneration !== null
  ) {
    if (
      typeof checked.configGeneration !== 'number' ||
      !Number.isSafeInteger(checked.configGeneration) ||
      checked.configGeneration < 0
    ) {
      return atmoFail('invalid_config_generation');
    }
    explicitGeneration = atmoCleanZero(checked.configGeneration);
  }

  const features = Object.freeze({
    [FEATURE_THERMAL]: rawFeatures[FEATURE_THERMAL] === true,
    [FEATURE_CLOUD_WIND]: rawFeatures[FEATURE_CLOUD_WIND] === true,
    [FEATURE_SECONDARY_RAINBOW]: rawFeatures[FEATURE_SECONDARY_RAINBOW] === true,
    [FEATURE_CURTAIN_TIER]: rawFeatures[FEATURE_CURTAIN_TIER] === true,
  });
  return { ok: true, features, secondaryRainbow, explicitGeneration };
}

function sameAtmoFeatureSelection(a, b) {
  return (
    a.secondaryRainbow === b.secondaryRainbow &&
    a.features[FEATURE_THERMAL] === b.features[FEATURE_THERMAL] &&
    a.features[FEATURE_CLOUD_WIND] === b.features[FEATURE_CLOUD_WIND] &&
    a.features[FEATURE_SECONDARY_RAINBOW] === b.features[FEATURE_SECONDARY_RAINBOW] &&
    a.features[FEATURE_CURTAIN_TIER] === b.features[FEATURE_CURTAIN_TIER]
  );
}

function anyAtmoFeatureRequested(features) {
  return Boolean(
    features[FEATURE_THERMAL] ||
      features[FEATURE_CLOUD_WIND] ||
      features[FEATURE_SECONDARY_RAINBOW] ||
      features[FEATURE_CURTAIN_TIER]
  );
}

function stripAtmoGlslComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\/\/[^\n]*/g, ' ');
}

function countSubstringOccurrences(haystack, needle) {
  let count = 0;
  let pos = 0;
  while (true) {
    const idx = haystack.indexOf(needle, pos);
    if (idx === -1) return count;
    count += 1;
    pos = idx + needle.length;
  }
}

function inspectThermalGlslSource(fragmentShader) {
  const stripped = stripAtmoGlslComments(fragmentShader);
  let declaredAndUsedCount = 0;
  let anyDeclared = false;
  for (let i = 0; i < THERMAL_UNIFORM_NAMES.length; i += 1) {
    const name = THERMAL_UNIFORM_NAMES[i];
    const hasDecl = THERMAL_DECL_RE[name].test(stripped);
    if (hasDecl) anyDeclared = true;
    const anyRe = THERMAL_ANY_RE[name];
    anyRe.lastIndex = 0;
    let uses = 0;
    while (anyRe.exec(stripped) !== null) {
      uses += 1;
      if (uses >= 2) break;
    }
    if (hasDecl && uses >= 2) declaredAndUsedCount += 1;
  }
  const hasAllBindings = declaredAndUsedCount === THERMAL_UNIFORM_NAMES.length;
  const patchable =
    !hasAllBindings &&
    !anyDeclared &&
    countSubstringOccurrences(fragmentShader, THERMAL_DECL_ANCHOR) === 1 &&
    countSubstringOccurrences(fragmentShader, THERMAL_FRAG_ANCHOR) === 1 &&
    SKY_ELEV_DECL_RE.test(stripped);
  return { hasAllBindings, patchable };
}

function readWritableFloatUniformSlot(uniforms, name) {
  if (!uniforms || typeof uniforms !== 'object') return null;
  const slotDesc = Object.getOwnPropertyDescriptor(uniforms, name);
  if (!slotDesc || !atmoHasOwn(slotDesc, 'value')) return null;
  const slot = slotDesc.value;
  if (!slot || typeof slot !== 'object') return null;
  const valDesc = Object.getOwnPropertyDescriptor(slot, 'value');
  if (!valDesc || !atmoHasOwn(valDesc, 'value') || !valDesc.writable) return null;
  return typeof valDesc.value === 'number' ? slot : null;
}

function canAttachThermalUniforms(uniforms) {
  if (!uniforms || typeof uniforms !== 'object') return false;
  const extensible = Object.isExtensible(uniforms);
  for (let i = 0; i < THERMAL_UNIFORM_NAMES.length; i += 1) {
    const name = THERMAL_UNIFORM_NAMES[i];
    if (readWritableFloatUniformSlot(uniforms, name) !== null) continue;
    if (atmoHasOwn(uniforms, name) || !extensible) return false;
  }
  return true;
}

function hasAllThermalUniformSlots(uniforms) {
  for (let i = 0; i < THERMAL_UNIFORM_NAMES.length; i += 1) {
    if (readWritableFloatUniformSlot(uniforms, THERMAL_UNIFORM_NAMES[i]) === null) return false;
  }
  return true;
}

function makeAtmoGap(id, target, reason) {
  return Object.freeze({ id, target, reason });
}

function makeAtmoReportItem(id, enabled, applied, reason) {
  return Object.freeze({ id, enabled, applied, reason });
}

function resolveUnsupportedFeatureReason(spec, liveReason) {
  if (liveReason && SPECIFIC_LIVE_GAP_REASONS.has(liveReason)) return liveReason;
  return liveReason && liveReason !== 'ready' ? liveReason : spec.unsupportedReason;
}

export {
  SEASON_IDS,
  SEASON_ORDER,
  V18_WEATHER_PROFILE_IDS,
  V18_WEATHER_PROFILES,
  V18_BIDIRECTIONAL_WEATHER_ALIASES,
  V18_WEATHER_ID_ALIASES,
  normalizeV18WeatherId,
  resolveV18WeatherProfileId,
  getV18WeatherDisplayNameZh,
  DYNAMIC_WEATHER_STATES,
  TEN_COUPLED_DYNAMIC_WEATHERS,
  WEATHER_DISPEL_ARTIFACTS,
  SEASON_DEFINITIONS,
  SEASONAL_LIGHTING_PROFILES,
  WEATHER_DEFINITIONS,
  HOSTILE_ATMOSPHERE_PROFILE_IDS,
  PEACEFUL_BIOME_ATMOSPHERE_PROFILE_IDS,
  REGIONAL_ATMOSPHERE_PROFILES,
  VolumetricWeatherCurtainRenderer3D,
  ToroidalWeatherParticleSystem3D,
  SeasonAndWeatherCalendar,
  SeasonsAndDynamicWeather3D,
  createRegionalAtmosphereBlenderState,
  sampleBlendedSeasonalProfile,
  computeSeasonalWeatherLightingModulation,
  CelestialSkyAndAuroraDome3D,
  buildCelestialSkyVaultBufferGeometry,
  computeHorizonHazeHeightForAtmosphere,
  GLOBAL_SEASON_SHADER_UNIFORMS,
  syncGlobalSeasonShaderUniforms,
  getGlobalSeasonShaderSnapshot,
  TELEPORT_CURTAIN_PRIME_DISTANCE_M,
  NEAR_CAMERA_PARTICLE_CLEARANCE_M,
  SUBTERRANEAN_STRATUM_PARTICLE_PROFILES_V18,
  normalizeSubterraneanStratumFloor,
  RAINBOW_CONTINUOUS_ARC_SEGMENTS,
  RAINBOW_SPECTRAL_BAND_COUNT,
  PRIMARY_RAINBOW_ARCH_RADIUS_M,
  SECONDARY_RAINBOW_ARCH_RADIUS_M,
  SECONDARY_RAINBOW_OPACITY_SCALE,
  PRIMARY_RAINBOW_OPTICAL_CONE_DEG,
  SECONDARY_RAINBOW_OPTICAL_CONE_DEG,
  RAINBOW_VALLEY_MIST_FOOT_LOW_M,
  RAINBOW_VALLEY_MIST_FOOT_SPAN_M,
  POST_RAIN_SUNBREAK_DEFAULT_SEC,
  ContinuousDoubleRainbowArc3D,
  evaluateRainbowValleyMistFootFeather,
  computeOpticalAntiSolarRainbowState,
  buildContinuousDoubleRainbowArchGeometry,
  createDoubleRainbowShaderMaterial,
  verifyDoubleRainbowGeometryContinuity,
  V19_SPECIALIZED_BUILDING_SHELTER_BLUEPRINTS_12,
  V19_MARITIME_SHIP_CABIN_SHELTER_PROFILES,
  registerV19SpecializedAndMaritimeShelters,
  updateMaritimeShipCabinShelterPose,
  registerRoofShelterVolumes,
  unregisterRoofShelterVolumes,
  clearRoofShelterVolumes,
  isPositionShelteredFromPrecipitation,
  findNearestRoofShelterVolume,
  findNearestPrecipitationShelterForNpc,
  getRoofShelterRegistrySnapshot,
};

export const TELEPORT_ATMOSPHERE_SNAP_DISTANCE_M = 120.0;

/**
 * Exhaustive zero-dead-angle alias table mapping every upstream Hostile Profile ID,
 * Faction ID, MacroWorldGraph Faction/Domain ID, and Peaceful Landform token to its
 * canonical `REGIONAL_ATMOSPHERE_PROFILES` key.
 */
export const REGIONAL_ATMOSPHERE_ALIASES = Object.freeze({
  ...BASE_REGIONAL_ATMOSPHERE_ALIASES,
  // 1) Cinder Crown Cult / Active Volcanic Caldera
  cinder_volcano_gloom: 'cinder_volcano_gloom',
  atmo_cinder_volcanic_gloom: 'cinder_volcano_gloom',
  cinder_volcanic_gloom: 'cinder_volcano_gloom',
  volcano_gloom: 'cinder_volcano_gloom',
  cinder_crown_cult: 'cinder_volcano_gloom',
  faction_cinder_abyss_cult: 'cinder_volcano_gloom',
  cinder_abyss_cult: 'cinder_volcano_gloom',
  cinder_cult_remnant: 'cinder_volcano_gloom',
  cinder_crown_cabal: 'cinder_volcano_gloom',
  domain_cinder_abyss_cult: 'cinder_volcano_gloom',
  domain_cinder_crown_caldera: 'cinder_volcano_gloom',

  // 2) Redfang Orc & Goblin Raider Legion
  orc_war_storm: 'orc_war_storm',
  redfang_blood_storm: 'orc_war_storm',
  atmo_redfang_war_smoke: 'orc_war_storm',
  redfang_war_smoke: 'orc_war_storm',
  blood_storm: 'orc_war_storm',
  orc_blood_storm: 'orc_war_storm',
  redfang_orc_horde: 'orc_war_storm',
  faction_redfang_orc_legion: 'orc_war_storm',
  redfang_orc_legion: 'orc_war_storm',
  orc_legion: 'orc_war_storm',
  orc_horde: 'orc_war_storm',
  domain_redfang_orc_legion: 'orc_war_storm',
  domain_redfang_badland_ravine: 'orc_war_storm',

  // 3) Sunken-Bell Undead Scourge / Black Bog Necropolis
  undead_blight_miasma: 'undead_blight_miasma',
  sunken_necro_miasma: 'undead_blight_miasma',
  atmo_necropolis_spectral_miasma: 'undead_blight_miasma',
  necropolis_spectral_miasma: 'undead_blight_miasma',
  necro_spectral_miasma: 'undead_blight_miasma',
  necro_miasma: 'undead_blight_miasma',
  sunken_miasma: 'undead_blight_miasma',
  sunken_bell_scourge: 'undead_blight_miasma',
  faction_sunken_bell_scourge: 'undead_blight_miasma',
  undead_scourge: 'undead_blight_miasma',
  domain_sunken_bell_scourge: 'undead_blight_miasma',
  domain_sunken_bell_necropolis: 'undead_blight_miasma',

  // 4) Frostbone Giant & Troll Clan / Polar Glacial Highlands
  frostbone_whiteout_gloom: 'frostbone_whiteout_gloom',
  frostbone_blizzard_dread: 'frostbone_whiteout_gloom',
  atmo_frostbone_polar_blizzard: 'frostbone_whiteout_gloom',
  frostbone_polar_blizzard: 'frostbone_whiteout_gloom',
  blizzard_dread: 'frostbone_whiteout_gloom',
  polar_blizzard_dread: 'frostbone_whiteout_gloom',
  frostbone_giant_clan: 'frostbone_whiteout_gloom',
  faction_frostbone_troll_clan: 'frostbone_whiteout_gloom',
  frostbone_troll_clan: 'frostbone_whiteout_gloom',
  frostbone_clan: 'frostbone_whiteout_gloom',
  domain_frostbone_troll_clan: 'frostbone_whiteout_gloom',
  domain_frostbone_glacial_highlands: 'frostbone_whiteout_gloom',

  // 5) Blacksail Corsair Syndicate / Storm Reef Cove
  corsair_abyssal_squall: 'corsair_abyssal_squall',
  blacksail_storm_squall: 'corsair_abyssal_squall',
  atmo_blacksail_gallows_squall: 'corsair_abyssal_squall',
  blacksail_gallows_squall: 'corsair_abyssal_squall',
  storm_squall: 'corsair_abyssal_squall',
  gallows_squall: 'corsair_abyssal_squall',
  blacksail_corsair_syndicate: 'corsair_abyssal_squall',
  faction_blacksail_pirate_fleet: 'corsair_abyssal_squall',
  blacksail_pirate_fleet: 'corsair_abyssal_squall',
  blackwake_syndicate: 'corsair_abyssal_squall',
  domain_blacksail_pirate_fleet: 'corsair_abyssal_squall',
  domain_blacksail_corsair_bay: 'corsair_abyssal_squall',
});

export const HOSTILE_PROFILE_TO_CANONICAL_FACTION = Object.freeze({
  cinder_volcano_gloom: 'cinder_crown_cult',
  orc_war_storm: 'redfang_orc_horde',
  undead_blight_miasma: 'sunken_bell_scourge',
  frostbone_whiteout_gloom: 'frostbone_giant_clan',
  corsair_abyssal_squall: 'blacksail_corsair_syndicate',
});

export const HOSTILE_PROFILE_DARK_DRAMA_TARGETS = Object.freeze({
  cinder_volcano_gloom: Object.freeze({
    sunTargetIntensity: 1.76,
    ambientTargetIntensity: 0.210,
    hemiTargetIntensity: 0.245,
    rimTargetIntensity: 0.68,
    targetExposure: 0.90,
    sunColorHex: '#e89a74',
    ambientColorHex: '#6d6272',
    hemiSkyColorHex: '#8c7278',
    hemiGroundColorHex: '#3a2420',
    rimColorHex: '#f05a32',
    minKeyToFillRatio: 7.6,
    maxKeyToFillRatio: 10.4,
    sunFloorScale: 0.68,
    particleMode: 'volcanic_cinder_ashfall',
    particleDensityScale: 1.0,
  }),
  orc_war_storm: Object.freeze({
    sunTargetIntensity: 1.82,
    ambientTargetIntensity: 0.216,
    hemiTargetIntensity: 0.255,
    rimTargetIntensity: 0.60,
    targetExposure: 0.92,
    sunColorHex: '#e6b67e',
    ambientColorHex: '#6e6a66',
    hemiSkyColorHex: '#8f8272',
    hemiGroundColorHex: '#362c22',
    rimColorHex: '#e88438',
    minKeyToFillRatio: 7.5,
    maxKeyToFillRatio: 10.4,
    sunFloorScale: 0.70,
    particleMode: 'volcanic_cinder_ashfall',
    particleDensityScale: 0.72,
  }),
  undead_blight_miasma: Object.freeze({
    sunTargetIntensity: 1.66,
    ambientTargetIntensity: 0.204,
    hemiTargetIntensity: 0.238,
    rimTargetIntensity: 0.66,
    targetExposure: 0.89,
    sunColorHex: '#a6d4ce',
    ambientColorHex: '#5c7482',
    hemiSkyColorHex: '#789ca8',
    hemiGroundColorHex: '#223438',
    rimColorHex: '#4ef0b4',
    minKeyToFillRatio: 7.6,
    maxKeyToFillRatio: 10.4,
    sunFloorScale: 0.65,
    particleMode: 'necro_graveyard_mist',
    particleDensityScale: 1.0,
  }),
  frostbone_whiteout_gloom: Object.freeze({
    sunTargetIntensity: 1.80,
    ambientTargetIntensity: 0.220,
    hemiTargetIntensity: 0.265,
    rimTargetIntensity: 0.64,
    targetExposure: 0.93,
    sunColorHex: '#c4def8',
    ambientColorHex: '#667c96',
    hemiSkyColorHex: '#84a2c2',
    hemiGroundColorHex: '#2a3848',
    rimColorHex: '#7cc8ff',
    minKeyToFillRatio: 7.5,
    maxKeyToFillRatio: 10.4,
    sunFloorScale: 0.70,
    particleMode: 'howling_alpine_blizzard',
    particleDensityScale: 0.84,
  }),
  corsair_abyssal_squall: Object.freeze({
    sunTargetIntensity: 1.72,
    ambientTargetIntensity: 0.208,
    hemiTargetIntensity: 0.245,
    rimTargetIntensity: 0.62,
    targetExposure: 0.91,
    sunColorHex: '#b4cfe4',
    ambientColorHex: '#60768a',
    hemiSkyColorHex: '#7c98b0',
    hemiGroundColorHex: '#24323e',
    rimColorHex: '#68b4ec',
    minKeyToFillRatio: 7.5,
    maxKeyToFillRatio: 10.4,
    sunFloorScale: 0.67,
    particleMode: 'monsoon_downpour_storm',
    particleDensityScale: 0.88,
  }),
});

export function normalizeRegionalAtmosphereProfileId(profileOrFactionId, fallbackFactionId = null) {
  const resolveSingleToken = (token) => {
    const raw = String(token || '').toLowerCase().trim();
    if (!raw || raw === 'none' || raw === 'peaceful' || raw === 'default') {
      return null;
    }
    if (Object.prototype.hasOwnProperty.call(REGIONAL_ATMOSPHERE_PROFILES, raw)) {
      return raw;
    }
    if (Object.prototype.hasOwnProperty.call(REGIONAL_ATMOSPHERE_ALIASES, raw)) {
      return REGIONAL_ATMOSPHERE_ALIASES[raw];
    }
    const baseHit = baseNormalizeRegionalAtmosphereProfileId(raw);
    if (baseHit) return baseHit;

    if (
      raw.includes('redfang') ||
      raw.includes('orc') ||
      raw.includes('horde') ||
      raw.includes('war_smoke') ||
      raw.includes('blood_storm')
    ) {
      return 'orc_war_storm';
    }
    if (
      raw.includes('sunken') ||
      raw.includes('necro') ||
      raw.includes('scourge') ||
      raw.includes('undead') ||
      raw.includes('miasma') ||
      raw.includes('graveyard')
    ) {
      return 'undead_blight_miasma';
    }
    if (
      raw.includes('frostbone') ||
      raw.includes('troll') ||
      raw.includes('giant_clan') ||
      raw.includes('blizzard_dread') ||
      raw.includes('polar_blizzard') ||
      raw.includes('whiteout')
    ) {
      return 'frostbone_whiteout_gloom';
    }
    if (
      raw.includes('blacksail') ||
      raw.includes('black_sail') ||
      raw.includes('corsair') ||
      raw.includes('pirate') ||
      raw.includes('gallows') ||
      raw.includes('squall')
    ) {
      return 'corsair_abyssal_squall';
    }
    if (
      raw.includes('cinder') ||
      raw.includes('volcan') ||
      raw.includes('abyss_cult') ||
      raw.includes('caldera')
    ) {
      return 'cinder_volcano_gloom';
    }
    return null;
  };

  const primary = resolveSingleToken(profileOrFactionId);
  const secondary = fallbackFactionId ? resolveSingleToken(fallbackFactionId) : null;

  if (primary === 'cinder_volcano_gloom' && secondary && secondary !== 'cinder_volcano_gloom') {
    const rawPrimary = String(profileOrFactionId || '').toLowerCase().trim();
    const rawSecondary = String(fallbackFactionId || '').toLowerCase().trim();
    if (!rawSecondary.includes('cinder') && rawPrimary === 'cinder_volcano_gloom') {
      return secondary;
    }
  }

  return primary || secondary || null;
}

export function normalizeHostileParticleMode(rawMode, canonicalProfileId = null) {
  const m = String(rawMode || '').toLowerCase().trim();
  if (
    m === 'volcanic_cinder_ashfall' ||
    m === 'volcanic_ash_embers' ||
    m === 'ash_embers' ||
    m === 'volcanic_ash' ||
    m === 'war_smoke_cinders'
  ) {
    return 'volcanic_ash_embers';
  }
  if (
    m === 'necro_graveyard_mist' ||
    m === 'necro_mist' ||
    m === 'graveyard_mist' ||
    m === 'spectral_wisp_mist'
  ) {
    return 'necro_graveyard_mist';
  }
  if (m === 'eclipse_crimson_miasma') {
    return 'eclipse_crimson_miasma';
  }
  if (m === 'blizzard' || m === 'howling_alpine_blizzard' || m === 'polar_ice_blizzard') {
    return 'blizzard';
  }
  if (m === 'rain' || m === 'monsoon_downpour_storm' || m === 'monsoon_downpour_rain' || m === 'monsoon_slanted_rain' || m === 'storm_squall' || m === 'abyssal_sea_rain') {
    return 'rain';
  }
  if (canonicalProfileId && HOSTILE_PROFILE_DARK_DRAMA_TARGETS[canonicalProfileId]) {
    return HOSTILE_PROFILE_DARK_DRAMA_TARGETS[canonicalProfileId].particleMode;
  }
  return null;
}

export const TIME_OF_DAY_PRESETS = ['golden_hour', 'dusk', 'starlit_night', 'misty_dawn'];

export const LIGHTING_CONTRAST_MODES = Object.freeze(['soft', 'natural_high', 'cinematic']);

export const LIGHTING_CONTRAST_PROFILES = Object.freeze({
  soft: Object.freeze({
    id: 'soft',
    modeIndex: 0,
    sunScale: 0.90,
    ambientScale: 1.32,
    hemiScale: 1.28,
    rimScale: 1.22,
    exposureDelta: 0.012,
    shadowRadiusScale: 1.20,
    shaderAoStrength: 0.88,
    shaderShadowContrast: 0.86,
    shaderCavityDarkening: 0.86,
    targetKeyToFill: 3.1,
  }),
  natural_high: Object.freeze({
    id: 'natural_high',
    modeIndex: 1,
    sunScale: 1.0,
    ambientScale: 1.0,
    hemiScale: 1.0,
    rimScale: 1.0,
    exposureDelta: 0.0,
    shadowRadiusScale: 1.0,
    shaderAoStrength: 1.0,
    shaderShadowContrast: 1.0,
    shaderCavityDarkening: 1.0,
    targetKeyToFill: 4.5,
  }),
  cinematic: Object.freeze({
    id: 'cinematic',
    modeIndex: 2,
    sunScale: 1.06,
    ambientScale: 0.64,
    hemiScale: 0.72,
    rimScale: 0.82,
    exposureDelta: -0.02,
    shadowRadiusScale: 0.86,
    shaderAoStrength: 1.16,
    shaderShadowContrast: 1.20,
    shaderCavityDarkening: 1.18,
    targetKeyToFill: 5.8,
  }),
});

export function normalizeLightingContrastMode(mode) {
  const raw = String(mode || '').toLowerCase().trim();
  if (raw === 'soft' || raw === 'gentle' || raw === 'morning') return 'soft';
  if (raw === 'cinematic' || raw === 'dramatic' || raw === 'chiaroscuro') return 'cinematic';
  return 'natural_high';
}

export function normalizeRenderDistanceViewMeters(viewMeters) {
  let raw = viewMeters;
  if (raw && typeof raw === 'object') {
    raw = raw.viewMeters ?? raw.meters ?? (typeof raw.chunks === 'number' ? raw.chunks * 16 : 768);
  }
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return 768;
  const meters = n <= 96 ? n * 16 : n;
  return THREE.MathUtils.clamp(Math.round(meters), 192, 2048);
}

export function computeRayleighFogScaleForViewMeters(viewMeters) {
  const meters = normalizeRenderDistanceViewMeters(viewMeters);
  return Math.pow(768.0 / meters, 0.90);
}

export const WEATHER_KINDS = [
  // V18 12 canonical Isekai & seasonal volumetric weather states
  ...V18_WEATHER_PROFILE_IDS,
  // Classic 8 & extended backward-compatible weather states
  'clear',
  'spring_blossoms',
  'falling_leaves',
  'summer_fireflies',
  'rain',
  'thunderstorm',
  'snow',
  'blizzard',
  'cloudy',
  'overcast',
  'mist',
  'fog',
  'light_rain',
  'drizzle',
  'clear_autumn',
  'dusk_fireflies',
  'canyon_rain',
  'highland_gale',
  'coastal_monsoon',
  'morning_mist',
  'northern_blizzard',
  'volcanic_ash_rain',
  'nether_cold_mist',
  'autumn_leaf_wind',
  'ash_embers',
  'volcanic_ash_embers',
  'necro_graveyard_mist',
];

function mapTokenToRouteCWeatherMode(token) {
  if (typeof token !== 'string') return null;
  const k = token.trim().toLowerCase();
  if (!k) return null;
  if (
    k === 'none' ||
    k === 'clear' ||
    k === 'clear_radiant_breeze' ||
    k === 'clear_sky' ||
    k === 'sunny' ||
    k === 'cloudy' ||
    k === 'overcast' ||
    k === 'mist' ||
    k === 'fog' ||
    k === 'dense_valley_spirit_fog' ||
    k === 'morning_mist' ||
    k === 'nether_cold_mist' ||
    k === 'necro_graveyard_mist'
  ) {
    return WEATHER_PARTICLE_MODES.NONE;
  }
  // Check ash/ember before rain so volcanic_ash_rain resolves to ember_ash
  if (
    k === 'ember_ash' ||
    k === 'volcanic_ash_rain' ||
    k === 'volcanic_cinder_ashfall' ||
    k === 'volcanic_ash_embers' ||
    k === 'ash_embers' ||
    k === 'ash' ||
    k === 'ember' ||
    k.includes('ash') ||
    k.includes('ember') ||
    k.includes('cinder') ||
    k.includes('volcan')
  ) {
    return WEATHER_PARTICLE_MODES.EMBER_ASH;
  }
  if (
    k === 'rain' ||
    k === 'storm' ||
    k === 'thunderstorm' ||
    k === 'downpour' ||
    k === 'light_rain' ||
    k === 'drizzle' ||
    k === 'canyon_rain' ||
    k === 'coastal_monsoon' ||
    k === 'monsoon_downpour_storm' ||
    k === 'thunder_tempest_lightning' ||
    k === 'summer_sunshower_rainbow_mist' ||
    k.includes('rain') ||
    k.includes('storm') ||
    k.includes('monsoon') ||
    k.includes('drizzle') ||
    k.includes('downpour') ||
    k.includes('tempest') ||
    k.includes('shower') ||
    k.includes('squall')
  ) {
    return WEATHER_PARTICLE_MODES.RAIN;
  }
  if (
    k === 'snow' ||
    k === 'blizzard' ||
    k === 'northern_blizzard' ||
    k === 'winter_snowfall_flurry' ||
    k === 'howling_alpine_blizzard' ||
    k.includes('snow') ||
    k.includes('blizzard') ||
    k.includes('sleet')
  ) {
    return WEATHER_PARTICLE_MODES.SNOW;
  }
  if (
    k === 'pollen' ||
    k === 'spores' ||
    k === 'spring' ||
    k === 'spring_blossoms' ||
    k === 'spring_blossom_petal_gust' ||
    k === 'spring_meadow' ||
    k === 'isekai_mana_aurora_spore_tide' ||
    k.includes('pollen') ||
    k.includes('spore') ||
    k.includes('spring') ||
    k.includes('blossom') ||
    k.includes('sakura') ||
    k.includes('petal')
  ) {
    return WEATHER_PARTICLE_MODES.POLLEN;
  }
  if (
    k === 'autumn_leaves' ||
    k === 'leaves' ||
    k === 'falling_leaves' ||
    k === 'autumn_leaf_wind' ||
    k === 'autumn_amber_leaf_gale' ||
    k === 'autumn_forest' ||
    k.includes('leaf') ||
    k.includes('leaves') ||
    k.includes('maple')
  ) {
    return WEATHER_PARTICLE_MODES.AUTUMN_LEAVES;
  }
  return null;
}

function resolveRouteCWeatherParticleMode(...candidates) {
  for (let i = 0; i < candidates.length; i += 1) {
    const mapped = mapTokenToRouteCWeatherMode(candidates[i]);
    if (mapped !== null) return mapped;
  }
  return WEATHER_PARTICLE_MODES.NONE;
}

const PRESET_TO_HOURS = {
  misty_dawn: 6.0,
  golden_hour: 16.5,
  dusk: 19.25,
  starlit_night: 23.5,
};

const SKY_KEYFRAMES = [
  {
    hour: 2.0,
    preset: 'starlit_night',
    sunColor: new THREE.Color('#a4caff'),
    sunIntensity: 0.88,
    sunOffset: new THREE.Vector3(-19.5, 31.5, -21.0),
    ambientColor: new THREE.Color('#17253e'),
    ambientIntensity: 0.042,
    hemiSky: new THREE.Color('#35588a'),
    hemiGround: new THREE.Color('#0c0f16'),
    hemiIntensity: 0.135,
    rimColor: new THREE.Color('#5c96d4'),
    rimIntensity: 0.076,
    rimPos: new THREE.Vector3(14, 46, 14),
    bgColor: new THREE.Color('#0f1d38'),
    fogColor: new THREE.Color('#132444'),
    zenithSky: new THREE.Color('#060d1f'),
    midSky: new THREE.Color('#112346'),
    mieTint: new THREE.Color('#6c96cc'),
    fogDensity: 0.00066,
    bloomStrength: 0.24,
    exposure: 0.99,
    daylightFactor: 0.24,
    twilightFactor: 0.04,
    auroraFactor: 0.96,
  },
  {
    hour: 6.0,
    preset: 'misty_dawn',
    sunColor: new THREE.Color('#ffcca2'),
    sunIntensity: 2.02,
    sunOffset: new THREE.Vector3(35.5, 13.6, -13.0),
    ambientColor: new THREE.Color('#4e729c'),
    ambientIntensity: 0.195,
    hemiSky: new THREE.Color('#78a8dc'),
    hemiGround: new THREE.Color('#181512'),
    hemiIntensity: 0.24,
    rimColor: new THREE.Color('#7eaee2'),
    rimIntensity: 0.11,
    rimPos: new THREE.Vector3(-15, 45, 14),
    bgColor: new THREE.Color('#6f8ca8'),
    fogColor: new THREE.Color('#7390ad'),
    zenithSky: new THREE.Color('#2c5280'),
    midSky: new THREE.Color('#5f87ac'),
    mieTint: new THREE.Color('#ffd0a0'),
    fogDensity: 0.00078,
    bloomStrength: 0.18,
    exposure: 0.97,
    daylightFactor: 0.68,
    twilightFactor: 0.62,
    auroraFactor: 0.05,
  },
  {
    hour: 9.0,
    preset: 'golden_hour',
    sunColor: new THREE.Color('#fff2da'),
    sunIntensity: 2.38,
    sunOffset: new THREE.Vector3(28.0, 28.5, 8.0),
    ambientColor: new THREE.Color('#7299c6'),
    ambientIntensity: 0.252,
    hemiSky: new THREE.Color('#88b6e8'),
    hemiGround: new THREE.Color('#1f1a15'),
    hemiIntensity: 0.23,
    rimColor: new THREE.Color('#84b4e6'),
    rimIntensity: 0.125,
    rimPos: new THREE.Vector3(-15, 46, -12),
    bgColor: new THREE.Color('#6f98c0'),
    fogColor: new THREE.Color('#749dc4'),
    zenithSky: new THREE.Color('#245ca4'),
    midSky: new THREE.Color('#578fc4'),
    mieTint: new THREE.Color('#ffe8c4'),
    fogDensity: 0.00064,
    bloomStrength: 0.16,
    exposure: 0.96,
    daylightFactor: 0.94,
    twilightFactor: 0.06,
    auroraFactor: 0.0,
  },
  {
    hour: 12.0,
    preset: 'golden_hour',
    sunColor: new THREE.Color('#fff0d4'),
    sunIntensity: 2.44,
    sunOffset: new THREE.Vector3(16.0, 38.0, 18.0),
    ambientColor: new THREE.Color('#769ecc'),
    ambientIntensity: 0.258,
    hemiSky: new THREE.Color('#8ab8ea'),
    hemiGround: new THREE.Color('#201a16'),
    hemiIntensity: 0.24,
    rimColor: new THREE.Color('#86b6e8'),
    rimIntensity: 0.13,
    rimPos: new THREE.Vector3(-14, 47, -15),
    bgColor: new THREE.Color('#719bc4'),
    fogColor: new THREE.Color('#76a0c8'),
    zenithSky: new THREE.Color('#225ba4'),
    midSky: new THREE.Color('#5590c8'),
    mieTint: new THREE.Color('#ffebc8'),
    fogDensity: 0.00062,
    bloomStrength: 0.16,
    exposure: 0.95,
    daylightFactor: 1.0,
    twilightFactor: 0.0,
    auroraFactor: 0.0,
  },
  {
    hour: 16.5,
    preset: 'golden_hour',
    sunColor: new THREE.Color('#ffecc8'),
    sunIntensity: 2.38,
    sunOffset: new THREE.Vector3(26.0, 17.6, 21.0),
    ambientColor: new THREE.Color('#7198c4'),
    ambientIntensity: 0.254,
    hemiSky: new THREE.Color('#88b6e8'),
    hemiGround: new THREE.Color('#1f1915'),
    hemiIntensity: 0.23,
    rimColor: new THREE.Color('#82b2e6'),
    rimIntensity: 0.13,
    rimPos: new THREE.Vector3(-15, 45, -16),
    bgColor: new THREE.Color('#6e95bc'),
    fogColor: new THREE.Color('#739bc2'),
    zenithSky: new THREE.Color('#245a9e'),
    midSky: new THREE.Color('#588ec2'),
    mieTint: new THREE.Color('#ffd9a4'),
    fogDensity: 0.00064,
    bloomStrength: 0.17,
    exposure: 0.96,
    daylightFactor: 0.95,
    twilightFactor: 0.18,
    auroraFactor: 0.0,
  },
  {
    hour: 19.25,
    preset: 'dusk',
    sunColor: new THREE.Color('#ff8e42'),
    sunIntensity: 2.04,
    sunOffset: new THREE.Vector3(-39.0, 11.2, 22.0),
    ambientColor: new THREE.Color('#354068'),
    ambientIntensity: 0.078,
    hemiSky: new THREE.Color('#566fae'),
    hemiGround: new THREE.Color('#141114'),
    hemiIntensity: 0.195,
    rimColor: new THREE.Color('#6c8ed8'),
    rimIntensity: 0.088,
    rimPos: new THREE.Vector3(16, 44, -15),
    bgColor: new THREE.Color('#3d3858'),
    fogColor: new THREE.Color('#433e60'),
    zenithSky: new THREE.Color('#161c3f'),
    midSky: new THREE.Color('#4a3862'),
    mieTint: new THREE.Color('#ff9d54'),
    fogDensity: 0.00072,
    bloomStrength: 0.21,
    exposure: 0.98,
    daylightFactor: 0.50,
    twilightFactor: 0.96,
    auroraFactor: 0.22,
  },
  {
    hour: 23.5,
    preset: 'starlit_night',
    sunColor: new THREE.Color('#a4caff'),
    sunIntensity: 0.88,
    sunOffset: new THREE.Vector3(-20.0, 31.0, -22.0),
    ambientColor: new THREE.Color('#17253e'),
    ambientIntensity: 0.042,
    hemiSky: new THREE.Color('#35588a'),
    hemiGround: new THREE.Color('#0c0f16'),
    hemiIntensity: 0.135,
    rimColor: new THREE.Color('#5c96d4'),
    rimIntensity: 0.076,
    rimPos: new THREE.Vector3(14, 46, 14),
    bgColor: new THREE.Color('#0f1d38'),
    fogColor: new THREE.Color('#132444'),
    zenithSky: new THREE.Color('#060d1f'),
    midSky: new THREE.Color('#112448'),
    mieTint: new THREE.Color('#6c96cc'),
    fogDensity: 0.00066,
    bloomStrength: 0.24,
    exposure: 0.99,
    daylightFactor: 0.24,
    twilightFactor: 0.05,
    auroraFactor: 0.95,
  },
];

const DEFAULT_ABYSS_POS = { x: -24, z: -316, radius: 92 };
const DEFAULT_GORGE_POS = { x: 0, z: 0, radius: 82 };

function wrapHours(h) {
  const n = Number(h);
  if (!Number.isFinite(n)) return 16.5;
  return ((n % 24) + 24) % 24;
}

function shortestHourDelta(fromH, toH) {
  let diff = wrapHours(toH) - wrapHours(fromH);
  if (diff > 12) diff -= 24;
  if (diff < -12) diff += 24;
  return diff;
}

function smoothstep01(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function nearestPresetForHours(hours) {
  const h = wrapHours(hours);
  let best = 'golden_hour';
  let bestDist = Infinity;
  for (const preset of TIME_OF_DAY_PRESETS) {
    const d = Math.abs(shortestHourDelta(h, PRESET_TO_HOURS[preset]));
    if (d < bestDist) {
      bestDist = d;
      best = preset;
    }
  }
  return best;
}

function formatClockHours(hours) {
  const h = wrapHours(hours);
  const wholeH = Math.floor(h);
  const mins = Math.floor((h - wholeH) * 60);
  return `${String(wholeH).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export class AtmosphereAndWeather3D {
  constructor(sceneRenderer, options = {}) {
    // Validate strict Turn 23 capability and atmosphere-input options before mutating sceneRenderer or allocating GPU objects.
    const optsObj = options && typeof options === 'object' ? options : null;
    const rawCapsDesc = optsObj ? Object.getOwnPropertyDescriptor(optsObj, 'capabilities') : undefined;
    if (rawCapsDesc && !atmoHasOwn(rawCapsDesc, 'value')) {
      throw new Error('invalid_capabilities');
    }
    const parsedCaps = parseAtmoConstructorCapabilities(rawCapsDesc ? rawCapsDesc.value : undefined);
    if (parsedCaps.ok === false) {
      throw new Error(parsedCaps.reason);
    }
    const rawAtmoInputsDesc = optsObj
      ? Object.getOwnPropertyDescriptor(optsObj, 'atmosphereInputs')
      : undefined;
    if (rawAtmoInputsDesc && !atmoHasOwn(rawAtmoInputsDesc, 'value')) {
      throw new Error('invalid_options');
    }
    let initialAtmoConfig = DEFAULT_ATMOSPHERE_INPUT_CONFIG;
    if (
      rawAtmoInputsDesc &&
      rawAtmoInputsDesc.value !== undefined &&
      rawAtmoInputsDesc.value !== null
    ) {
      const parsedAtmoInputs = parseAtmoInputConfig(rawAtmoInputsDesc.value);
      if (parsedAtmoInputs.ok === false) {
        throw new Error(parsedAtmoInputs.reason);
      }
      initialAtmoConfig = Object.freeze({
        features: parsedAtmoInputs.features,
        secondaryRainbow: parsedAtmoInputs.secondaryRainbow,
        configGeneration: parsedAtmoInputs.explicitGeneration ?? 0,
      });
    }

    this.sceneRenderer = sceneRenderer;
    this.scene = options.scene || this.sceneRenderer?.scene || null;
    this.isSoftwareRenderer = Boolean(
      options.isSoftwareRenderer ?? sceneRenderer?.isSoftwareRenderer
    );

    this.lightingContrastMode = normalizeLightingContrastMode(
      options.lightingContrastMode ?? sceneRenderer?.lightingContrastMode ?? 'natural_high'
    );
    this.renderDistanceViewMeters = normalizeRenderDistanceViewMeters(
      options.renderDistanceViewMeters ??
        options.viewMeters ??
        sceneRenderer?.renderDistanceViewMeters ??
        768
    );

    if (this.sceneRenderer) {
      if (typeof this.sceneRenderer.attachAtmosphere === 'function') {
        this.sceneRenderer.attachAtmosphere(this);
      } else {
        this.sceneRenderer.atmosphere = this;
      }
    }

    this.activePreset = 'golden_hour';
    this.timeOfDayHours = PRESET_TO_HOURS.golden_hour;
    this.targetHours = PRESET_TO_HOURS.golden_hour;
    this.timeTransitionSpeed = 2.6;

    // Four-Season Calendar & V18 12-State Isekai Dynamic Weather Controller
    this._internalCalendar = new SeasonAndWeatherCalendar({
      daysPerSeason: options.daysPerSeason ?? 7,
      initialSeason: options.initialSeason ?? 'autumn',
      initialWeather: options.initialWeather ?? 'falling_leaves',
      onThunderStrike: options.onThunderStrike ?? null,
    });
    Object.defineProperties(this._internalCalendar, {
      hourOfDay: {
        get: () => this.hourOfDay,
        enumerable: true,
        configurable: true,
      },
      day: {
        get: () =>
          this._boundWorldClock
            ? this._boundWorldClock.getCalendarDate().day
            : Math.floor(this._internalCalendar.totalDaysElapsed),
        enumerable: true,
        configurable: true,
      },
    });
    this.calendar = this._internalCalendar;
    this._boundWorldClock = null;
    this._unbindWorldClockSubscription = null;
    this._boundAutoRollWeather = false;
    this._lastSyncedClockTotalSec = -1;
    this._lastSyncedClockFracSec = -1;
    this._lastSyncedClockEpochDay = -1;

    this.weatherKind = options.initialWeather ?? 'clear_autumn';
    this.currentWeather = this.calendar.v18WeatherId;
    this.currentWeatherNameZh = getV18WeatherDisplayNameZh(this.currentWeather);
    this._resolvedParticleMode = 'falling_leaves';
    this._weatherBlend = 1.0;

    // Spatial Hostile Faction & Biome Grim Atmosphere Blender (Zero-GC, 1.8s smooth damped transition)
    this._regionalBlender = createRegionalAtmosphereBlenderState();

    this.camera = options.camera || this.sceneRenderer?.camera || null;

    // Shared Turn 19/23 SurfaceFrame capability bounds (resolved before constructing curtain & sky)
    const glRenderer = sceneRenderer?.renderer || sceneRenderer || null;
    const inferredDerivatives =
      glRenderer?.capabilities?.isWebGL2 === false
        ? Boolean(
            glRenderer?.extensions?.has?.('OES_standard_derivatives') ||
              glRenderer?.extensions?.get?.('OES_standard_derivatives')
          )
        : true;
    const capObj = {
      standardDerivatives:
        parsedCaps.standardDerivatives === false ? false : inferredDerivatives,
    };
    if (parsedCaps.contextLost !== undefined) capObj.contextLost = parsedCaps.contextLost;
    if (parsedCaps[FEATURE_THERMAL] !== undefined) {
      capObj[FEATURE_THERMAL] = parsedCaps[FEATURE_THERMAL];
    }
    if (parsedCaps[FEATURE_CLOUD_WIND] !== undefined) {
      capObj[FEATURE_CLOUD_WIND] = parsedCaps[FEATURE_CLOUD_WIND];
    }
    if (parsedCaps[FEATURE_SECONDARY_RAINBOW] !== undefined) {
      capObj[FEATURE_SECONDARY_RAINBOW] = parsedCaps[FEATURE_SECONDARY_RAINBOW];
    }
    if (parsedCaps[FEATURE_CURTAIN_TIER] !== undefined) {
      capObj[FEATURE_CURTAIN_TIER] = parsedCaps[FEATURE_CURTAIN_TIER];
    }
    this._capabilities = Object.freeze(capObj);
    this._maxQualityTier = options.maxQualityTier
      ? normalizeShaderQualityTier(options.maxQualityTier)
      : null;
    this._allowThermalCapability = this._capabilities[FEATURE_THERMAL] !== false;
    this._contextLost = this._capabilities.contextLost === true;
    this._contextGeneration = 0;

    // V18 5-Layer Zero-GC Volumetric Weather Curtain Renderer (+/-36m x 28m Toroidal Camera Box)
    this.volumetricCurtain = new VolumetricWeatherCurtainRenderer3D({
      scene: this.sceneRenderer?.scene || null,
      camera: this.camera,
      isSoftwareRenderer: this.isSoftwareRenderer,
      maxInstances: options.maxInstances,
      subterraneanFloor: options.subterraneanFloor,
      maxQualityTier: this._maxQualityTier,
      capabilities: this._capabilities,
    });
    this.toroidalParticles = this.volumetricCurtain;
    this.weatherMesh = this.volumetricCurtain.weatherMesh;
    this.maxInstances = this.volumetricCurtain.maxInstances;
    this.activeInstanceCount = 0;

    // Wave 7 Route C 3-Tier Analytic Height Fog, Sun Shafts & Instanced GPU Weather Field
    const routeCQualityTier = normalizeShaderQualityTier(
      options.shaderQualityTier ??
        options.qualityTier ??
        options.tier ??
        sceneRenderer?.shaderQualityTier ??
        sceneRenderer?.renderQualityTier ??
        'MEDIUM'
    );
    this.routeCAtmosphere = new HeightFogAtmosphereController({
      tier: routeCQualityTier,
      regionPreset: options.regionPreset ?? 'morningstar_valley',
      weatherMode: options.routeCWeatherMode ?? WEATHER_PARTICLE_MODES.NONE,
      parentScene: this.scene,
    });
    this._routeCSurfaceRegionPreset = this.routeCAtmosphere.regionPreset;
    this._routeCWindVecScratch = new THREE.Vector3(0.4, 0.0, 0.25);

    // Procedural Celestial Sky & Flowing Emerald-Violet Astral Aurora Dome (Zero-GC)
    this.skyAuroraDome = new CelestialSkyAndAuroraDome3D({
      scene: this.sceneRenderer?.scene || null,
      maxQualityTier: this._maxQualityTier,
      capabilities: this._capabilities,
      qualityTier: routeCQualityTier,
    });
    this.volumetricCurtain.doubleRainbowArc?.attachSkyDome?.(this.skyAuroraDome);

    this.activeQualityTier = routeCQualityTier;
    this.surfaceFrame = null;
    this._lastSurfaceFrameSeconds = null;
    this._lastCurtainSurfaceFrame = null;
    this._lastProjectedFrame = null;
    this._lastRequestedTier = routeCQualityTier;
    this._lastLegacyContextGeneration = 0;
    this._disposed = false;
    this._routeCForcedRain = false;
    this.waterShaderFactory = options.waterShaderFactory || null;
    this.effectsShaderPolicy = options.effectsShaderPolicy || null;
    this._surfaceWindDirScratch = { x: 0.866, z: 0.5 };
    this._rainSlateColorScratch = new THREE.Color('#516f8c');
    this._atmosphereInputConfig = initialAtmoConfig;
    this._atmosphereConfigGeneration = initialAtmoConfig.configGeneration;
    this._thermalUniforms = {
      uThermalGradingEnabled: { value: 0.0 },
      uThermalAmbientC: { value: DEFAULT_THERMAL_AMBIENT_C },
      uThermalHeatC: { value: DEFAULT_THERMAL_HEAT_C },
    };
    this._thermalBinding = {
      bound: false,
      mode: null,
      material: null,
      fragmentShader: null,
      originalFragmentShader: null,
      hasOwnCacheKey: false,
      originalCacheKey: undefined,
      hadOwn: {
        uThermalGradingEnabled: false,
        uThermalAmbientC: false,
        uThermalHeatC: false,
      },
      originalValues: {
        uThermalGradingEnabled: 0.0,
        uThermalAmbientC: DEFAULT_THERMAL_AMBIENT_C,
        uThermalHeatC: DEFAULT_THERMAL_HEAT_C,
      },
    };
    this._thermalShaderCache = { source: null, info: null };
    this._thermalApplied = false;
    this._skyInputsActive = false;
    this._curtainInputsActive = false;
    this._hasAppliedAtmosphereInputs = false;
    this._lastFeatureState = {
      [FEATURE_THERMAL]: { enabled: false, applied: false, reason: 'disabled_by_option' },
      [FEATURE_CLOUD_WIND]: { enabled: false, applied: false, reason: 'disabled_by_option' },
      [FEATURE_SECONDARY_RAINBOW]: { enabled: false, applied: false, reason: 'disabled_by_option' },
      [FEATURE_CURTAIN_TIER]: { enabled: false, applied: false, reason: 'disabled_by_option' },
    };
    this._lastCurtainSoftwareClamped = false;
    this._lastAtmosphereSnap = {
      has: false,
      frame: null,
      tick: -1,
      configGeneration: -1,
      thermalReq: false,
      cloudWindReq: false,
      secondaryRainbowReq: false,
      curtainTierReq: false,
      secondaryRainbow: null,
      contextGeneration: -1,
      contextLost: false,
      skyContextGeneration: -1,
      skyContextLost: false,
      skyMaterial: null,
      curtainMaterial: null,
      thermalSupported: false,
      thermalReason: '',
      cloudWindSupported: false,
      cloudWindReason: '',
      secondaryRainbowSupported: false,
      secondaryRainbowReason: '',
      curtainSupported: false,
      curtainReason: '',
      dedupReport: null,
    };
    this._gapCache = {
      has: false,
      disposed: false,
      contextLost: false,
      standardDerivatives: true,
      requestedTier: null,
      effectiveTier: null,
      curtainSoftwareClamped: false,
      rThermal: '',
      rCloudWind: '',
      rSecondaryRainbow: '',
      rCurtain: '',
      aThermal: false,
      aCloudWind: false,
      aSecondaryRainbow: false,
      aCurtain: false,
      gaps: EMPTY_FROZEN_GAPS,
    };
    this._liveCapsCache = {
      has: false,
      disposed: false,
      contextLost: false,
      contextGeneration: -1,
      standardDerivatives: true,
      skyCaps: null,
      skyMat: null,
      thermalSupported: false,
      thermalReason: '',
      curtainSupported: false,
      curtainReason: '',
      caps: null,
    };
    this._capabilityGaps = EMPTY_FROZEN_GAPS;
    this._lastAtmosphereReport = null;

    // Pre-allocated scratch structs for zero-GC per-frame updates
    this._focusPos = new THREE.Vector3(0, 6, 0);
    this._prevFocusXZ = { x: NaN, z: NaN };
    this._lastFocusJumpMeters = 0.0;
    this._pendingTeleportSnapFrames = 0;
    this._lastResolvedFactionId = null;
    this._lastRequestedRegionalId = 'none';
    this._lastComputedExposure = 0.96;
    this._elapsedSec = 0;
    this._daylightFactor = 0.95;
    this._twilightFactor = 0.18;
    this._auroraStrength = 0.0;
    this._starStrength = 0.0;

    this._lastSunIntensity = 2.66;
    this._lastAmbientIntensity = 0.145;
    this._lastHemiIntensity = 0.31;
    this._lastRimIntensity = 0.10;
    this._lastComputedFogDensity = 0.00064;

    this._seasonalProfile = createSeasonalProfileAccumulator();
    this._curSunColor = new THREE.Color();
    this._curSunOffset = new THREE.Vector3();
    this._curSunDir = new THREE.Vector3(26.0, 17.6, 21.0).normalize();
    this._trueSolarDir = new THREE.Vector3(26.0, 17.6, 21.0).normalize();
    this._isNightHours = false;
    this._curAmbientColor = new THREE.Color('#7198c4');
    this._curHemiSky = new THREE.Color('#88b6e8');
    this._curHemiGround = new THREE.Color('#1f1915');
    this._curRimColor = new THREE.Color('#82b2e6');
    this._curRimPos = new THREE.Vector3(-15, 45, -16);
    this._curBgColor = new THREE.Color('#6e95bc');
    this._curFogColor = new THREE.Color('#739bc2');
    this._curZenithSky = new THREE.Color('#245a9e');
    this._curMidSky = new THREE.Color('#588ec2');
    this._curSunGlowColor = new THREE.Color('#ffecc8');
    this._curMieTintColor = new THREE.Color('#ffd9a4');
    this._curHostileCloudTint = new THREE.Color('#4a1c14');
    this._regSkyColorScratch = new THREE.Color();
    this._horizonBridgeScratch = new THREE.Color();
    this._weatherTintColor = new THREE.Color();
    this._lightningSkyColor = new THREE.Color('#b6cffc');
    this._lightningSunColor = new THREE.Color('#e2efff');
    this._lightningOffsetScratch = new THREE.Vector3();
    this._snowGroundBounceColor = new THREE.Color('#17202c');
    this._blizzardNightFogColor = new THREE.Color('#14243c');
    this._blizzardDayFogColor = new THREE.Color('#5c7c9e');
    this._iceRimTintColor = new THREE.Color('#96caf2');
    this._auroraEmeraldTint = new THREE.Color('#34dea0');
    this._auroraVioletTint = new THREE.Color('#8b62e8');
    this._auroraMixedTint = new THREE.Color();
    this._eclipseZenithColor = new THREE.Color('#220916');
    this._eclipseMidSkyColor = new THREE.Color('#521628');
    this._eclipseFogColor = new THREE.Color('#4c1828');
    this._eclipseSunColor = new THREE.Color('#d9543e');
    this._eclipseRimColor = new THREE.Color('#ff3b52');
    this._manaSporeRimColor = new THREE.Color('#38f2d2');
    this._emissiveDayTint = new THREE.Color('#fffdf9');
    this._emissiveHearthTint = new THREE.Color('#ffe2b4');
    this._emissiveWorkTint = new THREE.Color();

    this._skyDomeUpdateState = {
      zenithColor: this._curZenithSky,
      midSkyColor: this._curMidSky,
      horizonColor: this._curFogColor,
      sunDir: this._curSunDir,
      trueSolarDir: this._trueSolarDir,
      isNight: false,
      v18WeatherId: this.currentWeather,
      isOvercastCloudy: false,
      postRainSunbreakTimer: 0.0,
      subterraneanFloor: 0,
      sunGlowColor: this._curSunGlowColor,
      mieTintColor: this._curMieTintColor,
      daylightFactor: 0.95,
      twilightStrength: 0.18,
      auroraStrength: 0.0,
      starStrength: 0.0,
      cloudCover: 0.12,
      lightningFlash: 0.0,
      fogDensity: 0.00064,
      renderDistanceMeters: 768.0,
      horizonHazeHeight: 0.185,
      horizonHazeBoost: 0.0,
      mieGlowStrength: 1.0,
      mieAnisotropy: 0.76,
      hostileGloomMix: 0.0,
      hostileCloudTint: this._curHostileCloudTint,
    };

    this._cachedOutdoorEmissiveMats = [];
    this._lastSceneChildCount = -1;
    this._emissiveScanCooldown = 0;
    this._surfaceAtmoStateScratch = {
      sunColor: this._curSunColor,
      skyColor: this._curMidSky,
      fogColor: this._curFogColor,
      fogDensity: 0.00064,
      cloudCover: 0.12,
      hostileGloom: 0.0,
      weatherId: this.currentWeather,
      postRainMist: false,
      effectiveTier: this.activeQualityTier,
    };
    this._syncIdleAtmosphereReport(routeCQualityTier, this._resolveEffectiveQualityTier(routeCQualityTier));

    if (options.worldClock) {
      this.bindWorldClock(options.worldClock, options.worldClockOptions || {});
    } else {
      this._applyAtmosphereForHours(this.timeOfDayHours);
    }
  }

  _resolveEffectiveQualityTier(requestedTier) {
    let tier = normalizeShaderQualityTier(requestedTier);
    if (this._maxQualityTier && TIER_RANK[this._maxQualityTier] < TIER_RANK[tier]) {
      tier = this._maxQualityTier;
    }
    if (!this._capabilities.standardDerivatives) {
      tier = SHADER_QUALITY_TIERS.LOW;
    }
    return tier;
  }

  _resolveActiveSkyMaterial() {
    const sky = this.skyAuroraDome;
    if (!sky || sky._disposed || !sky.mesh || !sky._material || !sky.mesh.material) {
      return null;
    }
    const mat = sky.mesh.material;
    if (
      mat.isShaderMaterial !== true ||
      !mat.uniforms ||
      typeof mat.uniforms !== 'object' ||
      typeof mat.fragmentShader !== 'string'
    ) {
      return null;
    }
    return mat;
  }

  _inspectThermalShaderSource(fragmentShader) {
    const cache = this._thermalShaderCache;
    if (cache.source !== fragmentShader || !cache.info) {
      cache.source = fragmentShader;
      cache.info = inspectThermalGlslSource(fragmentShader);
    }
    return cache.info;
  }

  _inspectThermalCapability(skyContextLost) {
    if (this._disposed) {
      return { supported: false, reason: 'disposed', material: null, prebound: false, patchable: false };
    }
    if (this._contextLost || skyContextLost) {
      return { supported: false, reason: 'context_lost', material: null, prebound: false, patchable: false };
    }
    const mat = this._resolveActiveSkyMaterial();
    if (!mat) {
      return { supported: false, reason: 'missing_material', material: null, prebound: false, patchable: false };
    }
    if (!this._allowThermalCapability) {
      return {
        supported: false,
        reason: 'no_temperature_grading_uniform',
        material: mat,
        prebound: false,
        patchable: false,
      };
    }
    const info = this._inspectThermalShaderSource(mat.fragmentShader);
    if (info.hasAllBindings && hasAllThermalUniformSlots(mat.uniforms)) {
      return { supported: true, reason: 'ready', material: mat, prebound: true, patchable: false };
    }
    if (info.patchable && canAttachThermalUniforms(mat.uniforms)) {
      return { supported: true, reason: 'ready', material: mat, prebound: false, patchable: true };
    }
    return {
      supported: false,
      reason: 'no_temperature_grading_uniform',
      material: mat,
      prebound: false,
      patchable: false,
    };
  }

  _probeLiveCapabilities() {
    const disposed = this._disposed;
    const sky = this.skyAuroraDome;
    const skyCaps = !disposed && sky && typeof sky.getCapabilities === 'function'
      ? sky.getCapabilities()
      : null;
    const skyContextLost = Boolean(skyCaps?.contextLost);
    const contextLost = this._contextLost;
    const thermal = this._inspectThermalCapability(skyContextLost);

    let cloudWindSupported = false;
    let cloudWindReason = disposed ? 'disposed' : 'missing_material';
    let secondaryRainbowSupported = false;
    let secondaryRainbowReason = disposed ? 'disposed' : 'missing_material';
    if (!disposed) {
      if (contextLost || skyContextLost) {
        cloudWindReason = 'context_lost';
        secondaryRainbowReason = 'context_lost';
      } else if (skyCaps) {
        cloudWindSupported = skyCaps[FEATURE_CLOUD_WIND] === true;
        cloudWindReason = cloudWindSupported
          ? 'ready'
          : (skyCaps.reasons?.[FEATURE_CLOUD_WIND] ?? 'no_wind_advection_uniform');
        secondaryRainbowSupported = skyCaps[FEATURE_SECONDARY_RAINBOW] === true;
        secondaryRainbowReason = secondaryRainbowSupported
          ? 'ready'
          : (skyCaps.reasons?.[FEATURE_SECONDARY_RAINBOW] ?? 'single_rainbow_veil_uniform');
      }
    }

    const curtain = this.volumetricCurtain;
    const curtainState = !disposed && curtain && typeof curtain.getCurtainShaderState === 'function'
      ? curtain.getCurtainShaderState()
      : null;
    const curtainMaterial = curtain?.precipitationMesh?.material ?? null;
    let curtainSupported = false;
    let curtainReason = disposed ? 'disposed' : 'missing_material';
    if (!disposed) {
      if (curtainState?.disposed) {
        curtainReason = 'disposed';
      } else if (contextLost || curtainState?.contextLost) {
        curtainReason = 'context_lost';
      } else if (curtainState) {
        curtainSupported = curtainState.supported === true;
        if (curtainSupported) {
          curtainReason = 'ready';
        } else {
          const gapEntry = Array.isArray(curtainState.capabilityGaps)
            ? curtainState.capabilityGaps.find((g) => g.id === FEATURE_CURTAIN_TIER)
            : null;
          curtainReason = gapEntry?.reason ?? 'instance_budget_scaling_only';
        }
      }
    }

    const standardDerivatives = this._capabilities.standardDerivatives;
    const cache = this._liveCapsCache;
    let frozenCaps = cache.caps;
    if (
      !cache.has ||
      cache.disposed !== disposed ||
      cache.contextLost !== contextLost ||
      cache.contextGeneration !== this._contextGeneration ||
      cache.standardDerivatives !== standardDerivatives ||
      cache.skyCaps !== skyCaps ||
      cache.skyMat !== thermal.material ||
      cache.thermalSupported !== thermal.supported ||
      cache.thermalReason !== thermal.reason ||
      cache.curtainSupported !== curtainSupported ||
      cache.curtainReason !== curtainReason
    ) {
      frozenCaps = Object.freeze({
        standardDerivatives,
        contextLost,
        [FEATURE_THERMAL]: thermal.supported,
        [FEATURE_CLOUD_WIND]: cloudWindSupported,
        [FEATURE_SECONDARY_RAINBOW]: secondaryRainbowSupported,
        [FEATURE_CURTAIN_TIER]: curtainSupported,
        disposed,
        contextGeneration: this._contextGeneration,
        reasons: Object.freeze({
          [FEATURE_THERMAL]: thermal.reason,
          [FEATURE_CLOUD_WIND]: cloudWindReason,
          [FEATURE_SECONDARY_RAINBOW]: secondaryRainbowReason,
          [FEATURE_CURTAIN_TIER]: curtainReason,
        }),
      });
      cache.has = true;
      cache.disposed = disposed;
      cache.contextLost = contextLost;
      cache.contextGeneration = this._contextGeneration;
      cache.standardDerivatives = standardDerivatives;
      cache.skyCaps = skyCaps;
      cache.skyMat = thermal.material;
      cache.thermalSupported = thermal.supported;
      cache.thermalReason = thermal.reason;
      cache.curtainSupported = curtainSupported;
      cache.curtainReason = curtainReason;
      cache.caps = frozenCaps;
    }

    return {
      caps: frozenCaps,
      thermal,
      skyCaps,
      skyContextLost,
      skyContextGeneration: skyCaps?.contextGeneration ?? 0,
      curtainState,
      curtainMaterial,
    };
  }

  _bindThermalShader(mat, liveThermal) {
    const b = this._thermalBinding;
    if (b.bound && b.material === mat && b.fragmentShader === mat.fragmentShader) {
      if (hasAllThermalUniformSlots(mat.uniforms)) {
        return { ok: true, newlyBound: false };
      }
      this._unbindThermalShader({ skipNeedsUpdate: false });
    } else if (b.bound && b.material !== mat) {
      this._unbindThermalShader({ skipNeedsUpdate: true });
    }

    if (liveThermal.prebound) {
      for (let i = 0; i < THERMAL_UNIFORM_NAMES.length; i += 1) {
        const name = THERMAL_UNIFORM_NAMES[i];
        const slot = readWritableFloatUniformSlot(mat.uniforms, name);
        if (!slot) return { ok: false, reason: 'no_temperature_grading_uniform' };
        b.hadOwn[name] = true;
        b.originalValues[name] = slot.value;
      }
      b.bound = true;
      b.mode = 'prebound';
      b.material = mat;
      b.fragmentShader = mat.fragmentShader;
      b.originalFragmentShader = mat.fragmentShader;
      b.hasOwnCacheKey = atmoHasOwn(mat, 'customProgramCacheKey');
      b.originalCacheKey = mat.customProgramCacheKey;
      return { ok: true, newlyBound: true };
    }

    if (!liveThermal.patchable || !canAttachThermalUniforms(mat.uniforms)) {
      return { ok: false, reason: 'no_temperature_grading_uniform' };
    }

    const originalFragmentShader = mat.fragmentShader;
    const patchedFragmentShader = originalFragmentShader
      .replace(THERMAL_DECL_ANCHOR, () => THERMAL_UNIFORM_DECL_GLSL)
      .replace(THERMAL_FRAG_ANCHOR, () => THERMAL_FRAG_BLOCK_GLSL);
    const patchedInfo = this._inspectThermalShaderSource(patchedFragmentShader);
    if (!patchedInfo.hasAllBindings) {
      return { ok: false, reason: 'no_temperature_grading_uniform' };
    }

    for (let i = 0; i < THERMAL_UNIFORM_NAMES.length; i += 1) {
      const name = THERMAL_UNIFORM_NAMES[i];
      const existing = readWritableFloatUniformSlot(mat.uniforms, name);
      if (existing !== null) {
        b.hadOwn[name] = true;
        b.originalValues[name] = existing.value;
      } else {
        b.hadOwn[name] = false;
        b.originalValues[name] = this._thermalUniforms[name].value;
        mat.uniforms[name] = this._thermalUniforms[name];
      }
    }

    const hasOwnCacheKey = atmoHasOwn(mat, 'customProgramCacheKey');
    const originalCacheKey = mat.customProgramCacheKey;
    mat.fragmentShader = patchedFragmentShader;
    mat.customProgramCacheKey = () => {
      const base = typeof originalCacheKey === 'function' ? originalCacheKey.call(mat) : '';
      return `${base}${THERMAL_CACHE_KEY_SUFFIX}`;
    };
    mat.needsUpdate = true;

    b.bound = true;
    b.mode = 'patched';
    b.material = mat;
    b.fragmentShader = patchedFragmentShader;
    b.originalFragmentShader = originalFragmentShader;
    b.hasOwnCacheKey = hasOwnCacheKey;
    b.originalCacheKey = originalCacheKey;
    return { ok: true, newlyBound: true };
  }

  _unbindThermalShader({ skipNeedsUpdate = false } = {}) {
    const wasApplied = this._thermalApplied;
    this._thermalApplied = false;
    this._thermalUniforms.uThermalGradingEnabled.value = 0.0;
    this._thermalUniforms.uThermalAmbientC.value = DEFAULT_THERMAL_AMBIENT_C;
    this._thermalUniforms.uThermalHeatC.value = DEFAULT_THERMAL_HEAT_C;

    const b = this._thermalBinding;
    if (!b.bound) {
      return wasApplied;
    }

    const mat = b.material;
    if (mat && mat.uniforms && typeof mat.uniforms === 'object') {
      for (let i = 0; i < THERMAL_UNIFORM_NAMES.length; i += 1) {
        const name = THERMAL_UNIFORM_NAMES[i];
        if (b.hadOwn[name]) {
          const slot = readWritableFloatUniformSlot(mat.uniforms, name);
          if (slot) slot.value = b.originalValues[name];
        } else if (
          atmoHasOwn(mat.uniforms, name) &&
          mat.uniforms[name] === this._thermalUniforms[name]
        ) {
          delete mat.uniforms[name];
        }
      }
    }

    if (b.mode === 'patched' && mat) {
      if (mat.fragmentShader === b.fragmentShader) {
        mat.fragmentShader = b.originalFragmentShader;
        if (!skipNeedsUpdate) {
          mat.needsUpdate = true;
        }
      }
      if (b.hasOwnCacheKey) {
        mat.customProgramCacheKey = b.originalCacheKey;
      } else if (atmoHasOwn(mat, 'customProgramCacheKey')) {
        delete mat.customProgramCacheKey;
      }
    }

    b.bound = false;
    b.mode = null;
    b.material = null;
    b.fragmentShader = null;
    b.originalFragmentShader = null;
    b.hasOwnCacheKey = false;
    b.originalCacheKey = undefined;
    b.hadOwn.uThermalGradingEnabled = false;
    b.hadOwn.uThermalAmbientC = false;
    b.hadOwn.uThermalHeatC = false;
    b.originalValues.uThermalGradingEnabled = 0.0;
    b.originalValues.uThermalAmbientC = DEFAULT_THERMAL_AMBIENT_C;
    b.originalValues.uThermalHeatC = DEFAULT_THERMAL_HEAT_C;
    return true;
  }

  _applyThermalInputs(thermalSlice, requested, liveThermal) {
    if (thermalSlice.permitted && liveThermal.supported && liveThermal.material) {
      const bindRes = this._bindThermalShader(liveThermal.material, liveThermal);
      if (!bindRes.ok) {
        const reverted = this._unbindThermalShader();
        return Object.freeze({
          enabled: requested,
          applied: false,
          bound: false,
          mutated: reverted,
          reverted,
          ambientC: DEFAULT_THERMAL_AMBIENT_C,
          heatC: DEFAULT_THERMAL_HEAT_C,
          clamped: false,
          reason: bindRes.reason,
        });
      }
      const uniforms = liveThermal.material.uniforms;
      const enSlot = readWritableFloatUniformSlot(uniforms, 'uThermalGradingEnabled');
      const ambSlot = readWritableFloatUniformSlot(uniforms, 'uThermalAmbientC');
      const heatSlot = readWritableFloatUniformSlot(uniforms, 'uThermalHeatC');
      if (!enSlot || !ambSlot || !heatSlot) {
        const reverted = this._unbindThermalShader();
        return Object.freeze({
          enabled: requested,
          applied: false,
          bound: false,
          mutated: reverted,
          reverted,
          ambientC: DEFAULT_THERMAL_AMBIENT_C,
          heatC: DEFAULT_THERMAL_HEAT_C,
          clamped: false,
          reason: 'no_temperature_grading_uniform',
        });
      }
      const targetAmb = atmoCleanZero(thermalSlice.ambientC);
      const targetHeat = atmoCleanZero(thermalSlice.heatC);
      const enDiff = enSlot.value !== 1.0 || Object.is(enSlot.value, -0);
      const ambDiff = ambSlot.value !== targetAmb || Object.is(ambSlot.value, -0);
      const heatDiff = heatSlot.value !== targetHeat || Object.is(heatSlot.value, -0);
      if (enDiff) enSlot.value = 1.0;
      if (ambDiff) ambSlot.value = targetAmb;
      if (heatDiff) heatSlot.value = targetHeat;
      this._thermalUniforms.uThermalGradingEnabled.value = 1.0;
      this._thermalUniforms.uThermalAmbientC.value = targetAmb;
      this._thermalUniforms.uThermalHeatC.value = targetHeat;
      this._thermalApplied = true;
      return Object.freeze({
        enabled: true,
        applied: true,
        bound: true,
        mutated: bindRes.newlyBound || enDiff || ambDiff || heatDiff,
        reverted: false,
        ambientC: targetAmb,
        heatC: targetHeat,
        clamped: thermalSlice.clamped,
        reason: 'applied',
      });
    }

    const reverted = this._unbindThermalShader();
    const reason = !liveThermal.supported
      ? resolveUnsupportedFeatureReason(ATMOSPHERE_FEATURE_SPECS[0], liveThermal.reason)
      : thermalSlice.reason;
    return Object.freeze({
      enabled: requested,
      applied: false,
      bound: false,
      mutated: reverted,
      reverted,
      ambientC: DEFAULT_THERMAL_AMBIENT_C,
      heatC: DEFAULT_THERMAL_HEAT_C,
      clamped: false,
      reason,
    });
  }

  _invalidateAtmosphereDedup() {
    const snap = this._lastAtmosphereSnap;
    snap.has = false;
    snap.frame = null;
    snap.skyMaterial = null;
    snap.curtainMaterial = null;
    snap.dedupReport = null;
  }

  _revertCurtainToLegacy(reason) {
    const curtain = this.volumetricCurtain;
    if (!curtain || typeof curtain.getCurtainShaderState !== 'function') {
      this._curtainInputsActive = false;
      this._lastCurtainSoftwareClamped = false;
      return false;
    }
    const st = curtain.getCurtainShaderState();
    if (st.disposed) {
      this._curtainInputsActive = false;
      this._lastCurtainSoftwareClamped = false;
      return false;
    }
    const needsContextFlag = reason === 'context_lost' && !st.contextLost;
    if (!st.active && st.cachedVariantCount === 0 && !this._curtainInputsActive && !needsContextFlag) {
      this._lastCurtainSoftwareClamped = false;
      return false;
    }
    const refFrame = this._lastProjectedFrame || this.surfaceFrame;
    if (refFrame && typeof curtain.applyCurtainInputs === 'function') {
      const proj = projectAtmosphereInputs(refFrame, {
        features: { [FEATURE_CURTAIN_TIER]: false },
        capabilities: {
          standardDerivatives: this._capabilities.standardDerivatives,
          contextLost: reason === 'context_lost',
          [FEATURE_CURTAIN_TIER]: reason !== 'context_lost' ? st.supported : false,
        },
        maxQualityTier: this._maxQualityTier,
        configGeneration: this._atmosphereConfigGeneration,
      });
      if (proj && proj.ok) {
        const receipt = curtain.applyCurtainInputs(proj.curtain);
        this._curtainInputsActive = Boolean(receipt.ok && receipt.active);
        this._lastCurtainSoftwareClamped = false;
        return Boolean(receipt.reverted || receipt.changed);
      }
    }
    const disposed = typeof curtain.disposeTierCache === 'function'
      ? curtain.disposeTierCache('ALL')
      : null;
    this._curtainInputsActive = false;
    this._lastCurtainSoftwareClamped = false;
    return Boolean(disposed && disposed.disposedCount > 0);
  }

  _revertDisabledAtmosphereFeatures(nextCfg, live) {
    let reverted = false;
    if (!nextCfg.features[FEATURE_THERMAL] && (this._thermalApplied || this._thermalBinding.bound)) {
      reverted = this._unbindThermalShader() || reverted;
    }
    const prevCw = this._lastFeatureState[FEATURE_CLOUD_WIND].applied;
    const prevSr = this._lastFeatureState[FEATURE_SECONDARY_RAINBOW].applied;
    const nextCw = nextCfg.features[FEATURE_CLOUD_WIND] === true;
    const nextSr =
      nextCfg.features[FEATURE_SECONDARY_RAINBOW] === true && nextCfg.secondaryRainbow !== null;
    if (this._skyInputsActive || prevCw || prevSr) {
      if (!nextCw && !nextSr) {
        const skyRes = this.skyAuroraDome?.clearSkyInputs?.();
        if (skyRes?.reverted) reverted = true;
        this._skyInputsActive = false;
      } else if ((prevCw && !nextCw) || (prevSr && !nextSr)) {
        const refFrame = this._lastProjectedFrame || this.surfaceFrame;
        if (refFrame && typeof this.skyAuroraDome?.applySkyInputs === 'function') {
          const proj = projectAtmosphereInputs(refFrame, {
            features: {
              [FEATURE_CLOUD_WIND]: prevCw && nextCw,
              [FEATURE_SECONDARY_RAINBOW]: prevSr && nextSr,
            },
            capabilities: {
              standardDerivatives: live.caps.standardDerivatives,
              contextLost: live.caps.contextLost || live.skyContextLost,
              [FEATURE_CLOUD_WIND]: live.caps[FEATURE_CLOUD_WIND],
              [FEATURE_SECONDARY_RAINBOW]: live.caps[FEATURE_SECONDARY_RAINBOW],
            },
            maxQualityTier: this._maxQualityTier,
            configGeneration: nextCfg.configGeneration,
            secondaryRainbow: nextSr ? nextCfg.secondaryRainbow : null,
          });
          if (proj && proj.ok) {
            const skyRes = this.skyAuroraDome.applySkyInputs(proj.sky);
            if (skyRes?.reverted) reverted = true;
            this._skyInputsActive = Boolean(
              skyRes?.items?.some((item) => item.applied)
            );
          }
        }
      }
    }
    if (!nextCfg.features[FEATURE_CURTAIN_TIER]) {
      reverted = this._revertCurtainToLegacy(this._contextLost ? 'context_lost' : 'disabled_by_option') || reverted;
    }
    this._hasAppliedAtmosphereInputs = Boolean(
      this._thermalApplied || this._skyInputsActive || this._curtainInputsActive
    );
    return reverted;
  }

  _computeCapabilityGapsFromState(live, requestedTier, effectiveTier, featureStates, curtainSoftwareClamped) {
    const tState = featureStates[FEATURE_THERMAL];
    const cState = featureStates[FEATURE_CLOUD_WIND];
    const rState = featureStates[FEATURE_SECONDARY_RAINBOW];
    const uState = featureStates[FEATURE_CURTAIN_TIER];
    const cache = this._gapCache;
    if (
      cache.has &&
      cache.disposed === this._disposed &&
      cache.contextLost === this._contextLost &&
      cache.standardDerivatives === this._capabilities.standardDerivatives &&
      cache.requestedTier === requestedTier &&
      cache.effectiveTier === effectiveTier &&
      cache.curtainSoftwareClamped === curtainSoftwareClamped &&
      cache.aThermal === tState.applied &&
      cache.aCloudWind === cState.applied &&
      cache.aSecondaryRainbow === rState.applied &&
      cache.aCurtain === uState.applied &&
      cache.rThermal === tState.reason &&
      cache.rCloudWind === cState.reason &&
      cache.rSecondaryRainbow === rState.reason &&
      cache.rCurtain === uState.reason
    ) {
      this._capabilityGaps = cache.gaps;
      return cache.gaps;
    }

    const gaps = [];
    for (let i = 0; i < ATMOSPHERE_FEATURE_SPECS.length; i += 1) {
      const spec = ATMOSPHERE_FEATURE_SPECS[i];
      const st = featureStates[spec.id];
      if (!st.applied) {
        gaps.push(makeAtmoGap(spec.id, spec.target, st.reason));
      }
    }
    if (!this._capabilities.standardDerivatives) {
      gaps.push(GAP_NO_DERIVATIVES);
    }
    if (requestedTier !== effectiveTier) {
      gaps.push(GAP_TIER_CLAMPED);
    } else if (curtainSoftwareClamped) {
      gaps.push(GAP_CURTAIN_SOFTWARE_CLAMPED);
    }
    gaps.sort((a, b) => atmoCompareStrings(a.id, b.id));
    const frozen = gaps.length === 0 ? EMPTY_FROZEN_GAPS : Object.freeze(gaps);

    cache.has = true;
    cache.disposed = this._disposed;
    cache.contextLost = this._contextLost;
    cache.standardDerivatives = this._capabilities.standardDerivatives;
    cache.requestedTier = requestedTier;
    cache.effectiveTier = effectiveTier;
    cache.curtainSoftwareClamped = curtainSoftwareClamped;
    cache.aThermal = tState.applied;
    cache.aCloudWind = cState.applied;
    cache.aSecondaryRainbow = rState.applied;
    cache.aCurtain = uState.applied;
    cache.rThermal = tState.reason;
    cache.rCloudWind = cState.reason;
    cache.rSecondaryRainbow = rState.reason;
    cache.rCurtain = uState.reason;
    cache.gaps = frozen;
    this._capabilityGaps = frozen;
    return frozen;
  }

  _reconcileLiveFeatureStates(live) {
    const out = Object.create(null);
    const activeSkyMat = live.thermal.material;
    for (let i = 0; i < ATMOSPHERE_FEATURE_SPECS.length; i += 1) {
      const spec = ATMOSPHERE_FEATURE_SPECS[i];
      const prev = this._lastFeatureState[spec.id];
      if (this._disposed) {
        out[spec.id] = { enabled: false, applied: false, reason: 'disposed' };
        continue;
      }
      if (!live.caps[spec.id]) {
        out[spec.id] = {
          enabled: prev.enabled,
          applied: false,
          reason: resolveUnsupportedFeatureReason(spec, live.caps.reasons[spec.id]),
        };
        continue;
      }
      if (
        spec.id === FEATURE_THERMAL &&
        prev.applied &&
        (!this._thermalBinding.bound ||
          this._thermalBinding.material !== activeSkyMat ||
          this._thermalBinding.fragmentShader !== activeSkyMat?.fragmentShader ||
          !hasAllThermalUniformSlots(activeSkyMat?.uniforms))
      ) {
        out[spec.id] = { enabled: prev.enabled, applied: false, reason: 'missing_frame' };
        continue;
      }
      if (spec.id === FEATURE_CURTAIN_TIER && prev.applied && !live.curtainState?.active) {
        out[spec.id] = {
          enabled: prev.enabled,
          applied: false,
          reason: live.curtainState?.contextLost ? 'context_lost' : 'missing_frame',
        };
        continue;
      }
      out[spec.id] = prev;
    }
    return out;
  }

  _storeFeatureStates(nextStates) {
    for (let i = 0; i < ATMOSPHERE_FEATURE_SPECS.length; i += 1) {
      const id = ATMOSPHERE_FEATURE_SPECS[i].id;
      this._lastFeatureState[id].enabled = nextStates[id].enabled;
      this._lastFeatureState[id].applied = nextStates[id].applied;
      this._lastFeatureState[id].reason = nextStates[id].reason;
    }
  }

  _buildReportObject({
    ok,
    applied,
    tick,
    seconds,
    tier,
    requestedTier,
    configGeneration,
    featureStates,
    thermalSummary,
    skySummary,
    curtainSummary,
    instanceBudget,
    capabilityGaps,
  }) {
    const items = Object.freeze([
      makeAtmoReportItem(
        FEATURE_THERMAL,
        featureStates[FEATURE_THERMAL].enabled,
        featureStates[FEATURE_THERMAL].applied,
        featureStates[FEATURE_THERMAL].reason
      ),
      makeAtmoReportItem(
        FEATURE_CLOUD_WIND,
        featureStates[FEATURE_CLOUD_WIND].enabled,
        featureStates[FEATURE_CLOUD_WIND].applied,
        featureStates[FEATURE_CLOUD_WIND].reason
      ),
      makeAtmoReportItem(
        FEATURE_SECONDARY_RAINBOW,
        featureStates[FEATURE_SECONDARY_RAINBOW].enabled,
        featureStates[FEATURE_SECONDARY_RAINBOW].applied,
        featureStates[FEATURE_SECONDARY_RAINBOW].reason
      ),
      makeAtmoReportItem(
        FEATURE_CURTAIN_TIER,
        featureStates[FEATURE_CURTAIN_TIER].enabled,
        featureStates[FEATURE_CURTAIN_TIER].applied,
        featureStates[FEATURE_CURTAIN_TIER].reason
      ),
    ]);
    const anyRequested = Boolean(
      featureStates[FEATURE_THERMAL].enabled ||
        featureStates[FEATURE_CLOUD_WIND].enabled ||
        featureStates[FEATURE_SECONDARY_RAINBOW].enabled ||
        featureStates[FEATURE_CURTAIN_TIER].enabled
    );
    const active = Boolean(
      featureStates[FEATURE_THERMAL].applied ||
        featureStates[FEATURE_CLOUD_WIND].applied ||
        featureStates[FEATURE_SECONDARY_RAINBOW].applied ||
        featureStates[FEATURE_CURTAIN_TIER].applied
    );
    return Object.freeze({
      ok,
      applied,
      tick,
      seconds,
      tier,
      requestedTier,
      configGeneration,
      contextGeneration: this._contextGeneration,
      contextLost: this._contextLost,
      disposed: this._disposed,
      anyRequested,
      active,
      items,
      thermal: thermalSummary,
      sky: skySummary,
      curtain: curtainSummary,
      instanceBudget,
      capabilityGaps,
    });
  }

  _syncIdleAtmosphereReport(requestedTier, effectiveTier) {
    this._lastRequestedTier = requestedTier;
    const live = this._probeLiveCapabilities();
    const cfg = this._atmosphereInputConfig;
    const nextStates = Object.create(null);
    for (let i = 0; i < ATMOSPHERE_FEATURE_SPECS.length; i += 1) {
      const spec = ATMOSPHERE_FEATURE_SPECS[i];
      const requested = this._disposed ? false : cfg.features[spec.id] === true;
      const prev = this._lastFeatureState[spec.id];
      if (this._disposed) {
        nextStates[spec.id] = { enabled: false, applied: false, reason: 'disposed' };
      } else if (!live.caps[spec.id]) {
        nextStates[spec.id] = {
          enabled: requested,
          applied: false,
          reason: resolveUnsupportedFeatureReason(spec, live.caps.reasons[spec.id]),
        };
      } else if (!requested) {
        nextStates[spec.id] = { enabled: false, applied: false, reason: 'disabled_by_option' };
      } else if (spec.id === FEATURE_SECONDARY_RAINBOW && cfg.secondaryRainbow === null) {
        nextStates[spec.id] = { enabled: true, applied: false, reason: 'missing_secondary_rainbow' };
      } else if (
        prev.applied &&
        ((spec.id === FEATURE_THERMAL && this._thermalApplied) ||
          (spec.id === FEATURE_CLOUD_WIND && this._skyInputsActive) ||
          (spec.id === FEATURE_SECONDARY_RAINBOW && this._skyInputsActive) ||
          (spec.id === FEATURE_CURTAIN_TIER && this._curtainInputsActive && live.curtainState?.active))
      ) {
        nextStates[spec.id] = { enabled: true, applied: true, reason: prev.reason };
      } else {
        nextStates[spec.id] = { enabled: true, applied: false, reason: 'missing_frame' };
      }
    }
    this._storeFeatureStates(nextStates);
    const curtainSoftwareClamped = Boolean(
      nextStates[FEATURE_CURTAIN_TIER].applied && this._lastCurtainSoftwareClamped
    );
    const gaps = this._computeCapabilityGapsFromState(
      live,
      requestedTier,
      effectiveTier,
      nextStates,
      curtainSoftwareClamped
    );
    const thermalSummary = Object.freeze({
      enabled: nextStates[FEATURE_THERMAL].enabled,
      applied: nextStates[FEATURE_THERMAL].applied,
      bound: this._thermalBinding.bound,
      ambientC: this._thermalApplied
        ? this._thermalUniforms.uThermalAmbientC.value
        : DEFAULT_THERMAL_AMBIENT_C,
      heatC: this._thermalApplied
        ? this._thermalUniforms.uThermalHeatC.value
        : DEFAULT_THERMAL_HEAT_C,
      clamped: false,
      reason: nextStates[FEATURE_THERMAL].reason,
    });
    this._lastAtmosphereReport = this._buildReportObject({
      ok: !this._disposed && !this._contextLost,
      applied: false,
      tick: this.surfaceFrame ? this.surfaceFrame.tick : null,
      seconds: this.surfaceFrame ? this.surfaceFrame.seconds : null,
      tier: effectiveTier,
      requestedTier,
      configGeneration: this._atmosphereConfigGeneration,
      featureStates: nextStates,
      thermalSummary,
      skySummary: null,
      curtainSummary: null,
      instanceBudget: live.curtainState?.instanceBudget ?? null,
      capabilityGaps: gaps,
    });
    return this._lastAtmosphereReport;
  }

  _applyAtmosphereProjection(parsed, effectiveCfg, live) {
    const features = effectiveCfg.features;
    const projection = projectAtmosphereInputs(parsed, {
      features,
      capabilities: {
        standardDerivatives: live.caps.standardDerivatives,
        contextLost: live.caps.contextLost,
        [FEATURE_THERMAL]: live.caps[FEATURE_THERMAL],
        [FEATURE_CLOUD_WIND]: live.caps[FEATURE_CLOUD_WIND],
        [FEATURE_SECONDARY_RAINBOW]: live.caps[FEATURE_SECONDARY_RAINBOW],
        [FEATURE_CURTAIN_TIER]: live.caps[FEATURE_CURTAIN_TIER],
      },
      maxQualityTier: this._maxQualityTier,
      configGeneration: effectiveCfg.configGeneration,
      secondaryRainbow: effectiveCfg.secondaryRainbow,
    });
    if (projection.ok === false) return { ok: false, result: projection };

    let didMutate = false;
    let didRevert = false;
    const nextStates = Object.create(null);

    // 1. Real atmosphere thermal shader binding (ambientC & heatC passed independently)
    let thermalSummary;
    const thermalRequested = features[FEATURE_THERMAL] === true;
    if (thermalRequested || this._thermalApplied || this._thermalBinding.bound) {
      const thermalRes = this._applyThermalInputs(projection.thermal, thermalRequested, live.thermal);
      didMutate = didMutate || thermalRes.mutated;
      didRevert = didRevert || thermalRes.reverted;
      nextStates[FEATURE_THERMAL] = {
        enabled: thermalRes.enabled,
        applied: thermalRes.applied,
        reason: thermalRes.reason,
      };
      thermalSummary = Object.freeze({
        enabled: thermalRes.enabled,
        applied: thermalRes.applied,
        bound: thermalRes.bound,
        ambientC: thermalRes.ambientC,
        heatC: thermalRes.heatC,
        clamped: thermalRes.clamped,
        reason: thermalRes.reason,
      });
    } else {
      const reason = !live.thermal.supported
        ? resolveUnsupportedFeatureReason(ATMOSPHERE_FEATURE_SPECS[0], live.thermal.reason)
        : projection.thermal.reason;
      nextStates[FEATURE_THERMAL] = { enabled: false, applied: false, reason };
      thermalSummary = Object.freeze({
        enabled: false,
        applied: false,
        bound: false,
        ambientC: DEFAULT_THERMAL_AMBIENT_C,
        heatC: DEFAULT_THERMAL_HEAT_C,
        clamped: false,
        reason,
      });
    }

    // 2. Sky dome inputs (pass projection.sky slice only)
    const cwRequested = features[FEATURE_CLOUD_WIND] === true;
    const srRequested = features[FEATURE_SECONDARY_RAINBOW] === true;
    let skySummary = null;
    if (cwRequested || srRequested || this._skyInputsActive) {
      const skyRes = this.skyAuroraDome && typeof this.skyAuroraDome.applySkyInputs === 'function'
        ? this.skyAuroraDome.applySkyInputs(projection.sky)
        : null;
      if (skyRes && skyRes.items && skyRes.items.length === 2) {
        if (skyRes.applied) didMutate = true;
        if (skyRes.reverted) didRevert = true;
        const cwItem = skyRes.items[0];
        const srItem = skyRes.items[1];
        const cwReason = cwItem.applied
          ? cwItem.reason
          : !live.caps[FEATURE_CLOUD_WIND]
            ? resolveUnsupportedFeatureReason(ATMOSPHERE_FEATURE_SPECS[1], live.caps.reasons[FEATURE_CLOUD_WIND])
            : cwItem.reason;
        const srReason = srItem.applied
          ? srItem.reason
          : !live.caps[FEATURE_SECONDARY_RAINBOW]
            ? resolveUnsupportedFeatureReason(
                ATMOSPHERE_FEATURE_SPECS[2],
                live.caps.reasons[FEATURE_SECONDARY_RAINBOW]
              )
            : srItem.reason;
        nextStates[FEATURE_CLOUD_WIND] = {
          enabled: cwRequested,
          applied: Boolean(cwItem.applied),
          reason: cwReason,
        };
        nextStates[FEATURE_SECONDARY_RAINBOW] = {
          enabled: srRequested,
          applied: Boolean(srItem.applied),
          reason: srReason,
        };
        this._skyInputsActive = Boolean(cwItem.applied || srItem.applied);
        skySummary = Object.freeze({
          ok: Boolean(skyRes.ok),
          applied: Boolean(skyRes.applied),
          reverted: Boolean(skyRes.reverted),
          tier: skyRes.tier ?? projection.tier,
          contextGeneration: skyRes.contextGeneration ?? live.skyContextGeneration,
          cloudWind: skyRes.cloudWind ?? null,
          secondaryRainbow: skyRes.secondaryRainbow ?? null,
        });
      } else {
        this._skyInputsActive = false;
        nextStates[FEATURE_CLOUD_WIND] = {
          enabled: cwRequested,
          applied: false,
          reason: resolveUnsupportedFeatureReason(ATMOSPHERE_FEATURE_SPECS[1], live.caps.reasons[FEATURE_CLOUD_WIND]),
        };
        nextStates[FEATURE_SECONDARY_RAINBOW] = {
          enabled: srRequested,
          applied: false,
          reason: resolveUnsupportedFeatureReason(
            ATMOSPHERE_FEATURE_SPECS[2],
            live.caps.reasons[FEATURE_SECONDARY_RAINBOW]
          ),
        };
      }
    } else {
      const cwReason = !live.caps[FEATURE_CLOUD_WIND]
        ? resolveUnsupportedFeatureReason(ATMOSPHERE_FEATURE_SPECS[1], live.caps.reasons[FEATURE_CLOUD_WIND])
        : projection.sky.cloudWind.reason;
      const srReason = !live.caps[FEATURE_SECONDARY_RAINBOW]
        ? resolveUnsupportedFeatureReason(
            ATMOSPHERE_FEATURE_SPECS[2],
            live.caps.reasons[FEATURE_SECONDARY_RAINBOW]
          )
        : projection.sky.secondaryRainbow.reason;
      nextStates[FEATURE_CLOUD_WIND] = { enabled: false, applied: false, reason: cwReason };
      nextStates[FEATURE_SECONDARY_RAINBOW] = { enabled: false, applied: false, reason: srReason };
    }

    // 3. Volumetric weather curtain shader tier (pass projection.curtain slice only)
    const curtainRequested = features[FEATURE_CURTAIN_TIER] === true;
    const curtainStateNow = live.curtainState;
    let curtainSummary = null;
    let curtainSoftwareClamped = false;
    if (
      curtainRequested ||
      this._curtainInputsActive ||
      Boolean(curtainStateNow?.active) ||
      Boolean(curtainStateNow?.cachedVariantCount > 0)
    ) {
      const curtainRes =
        this.volumetricCurtain && typeof this.volumetricCurtain.applyCurtainInputs === 'function'
          ? this.volumetricCurtain.applyCurtainInputs(projection.curtain)
          : null;
      if (curtainRes) {
        if (curtainRes.changed || curtainRes.applied) didMutate = true;
        if (curtainRes.reverted) didRevert = true;
        const active = Boolean(curtainRes.ok && curtainRes.active && live.caps[FEATURE_CURTAIN_TIER]);
        const reason = active
          ? 'applied'
          : !live.caps[FEATURE_CURTAIN_TIER]
            ? resolveUnsupportedFeatureReason(ATMOSPHERE_FEATURE_SPECS[3], live.caps.reasons[FEATURE_CURTAIN_TIER])
            : curtainRes.reason;
        nextStates[FEATURE_CURTAIN_TIER] = {
          enabled: curtainRequested,
          applied: active,
          reason,
        };
        this._curtainInputsActive = active;
        curtainSoftwareClamped = Boolean(
          active &&
            curtainRes.effectiveTier &&
            curtainRes.effectiveTier !== projection.tier &&
            curtainRes.capabilityGaps?.some(
              (g) => g.reason === 'software_renderer_downgraded_to_low_tier'
            )
        );
        curtainSummary = curtainRes;
      } else {
        this._curtainInputsActive = false;
        nextStates[FEATURE_CURTAIN_TIER] = {
          enabled: curtainRequested,
          applied: false,
          reason: resolveUnsupportedFeatureReason(
            ATMOSPHERE_FEATURE_SPECS[3],
            live.caps.reasons[FEATURE_CURTAIN_TIER]
          ),
        };
      }
    } else {
      const reason = !live.caps[FEATURE_CURTAIN_TIER]
        ? resolveUnsupportedFeatureReason(ATMOSPHERE_FEATURE_SPECS[3], live.caps.reasons[FEATURE_CURTAIN_TIER])
        : projection.curtain.reason;
      nextStates[FEATURE_CURTAIN_TIER] = { enabled: false, applied: false, reason };
    }

    this._lastCurtainSoftwareClamped = curtainSoftwareClamped;
    this._hasAppliedAtmosphereInputs = Boolean(
      this._thermalApplied || this._skyInputsActive || this._curtainInputsActive
    );
    this._lastProjectedFrame = parsed;
    this._lastRequestedTier = parsed.tier;
    this._storeFeatureStates(nextStates);

    const gaps = this._computeCapabilityGapsFromState(
      live,
      parsed.tier,
      projection.tier,
      nextStates,
      curtainSoftwareClamped
    );

    const postLiveSkyMat = this._resolveActiveSkyMaterial();
    const postSkyCaps = this.skyAuroraDome?.getCapabilities?.() ?? null;
    const postCurtainMat = this.volumetricCurtain?.precipitationMesh?.material ?? null;

    return {
      ok: true,
      projection,
      didMutate,
      didRevert,
      nextStates,
      thermalSummary,
      skySummary,
      curtainSummary,
      gaps,
      postLiveSkyMat,
      postSkyContextGeneration: postSkyCaps?.contextGeneration ?? live.skyContextGeneration,
      postSkyContextLost: Boolean(postSkyCaps?.contextLost),
      postCurtainMat,
    };
  }

  _commitAtmosphereReport(parsed, effectiveCfg, live, applied, projOutcome) {
    const curtainStateAfter = this.volumetricCurtain?.getCurtainShaderState?.() ?? null;
    const instanceBudget =
      curtainStateAfter?.instanceBudget ?? projOutcome.curtainSummary?.instanceBudget ?? null;
    const report = this._buildReportObject({
      ok: true,
      applied,
      tick: parsed.tick,
      seconds: parsed.seconds,
      tier: projOutcome.projection.tier,
      requestedTier: parsed.tier,
      configGeneration: effectiveCfg.configGeneration,
      featureStates: projOutcome.nextStates,
      thermalSummary: projOutcome.thermalSummary,
      skySummary: projOutcome.skySummary,
      curtainSummary: projOutcome.curtainSummary,
      instanceBudget,
      capabilityGaps: projOutcome.gaps,
    });
    const dedupReport = applied
      ? this._buildReportObject({
          ok: true,
          applied: false,
          tick: parsed.tick,
          seconds: parsed.seconds,
          tier: projOutcome.projection.tier,
          requestedTier: parsed.tier,
          configGeneration: effectiveCfg.configGeneration,
          featureStates: projOutcome.nextStates,
          thermalSummary: projOutcome.thermalSummary,
          skySummary: projOutcome.skySummary,
          curtainSummary: projOutcome.curtainSummary,
          instanceBudget,
          capabilityGaps: projOutcome.gaps,
        })
      : report;

    const snap = this._lastAtmosphereSnap;
    snap.has = true;
    snap.frame = parsed;
    snap.tick = parsed.tick;
    snap.configGeneration = effectiveCfg.configGeneration;
    snap.thermalReq = effectiveCfg.features[FEATURE_THERMAL];
    snap.cloudWindReq = effectiveCfg.features[FEATURE_CLOUD_WIND];
    snap.secondaryRainbowReq = effectiveCfg.features[FEATURE_SECONDARY_RAINBOW];
    snap.curtainTierReq = effectiveCfg.features[FEATURE_CURTAIN_TIER];
    snap.secondaryRainbow = effectiveCfg.secondaryRainbow;
    snap.contextGeneration = this._contextGeneration;
    snap.contextLost = live.caps.contextLost;
    snap.skyContextGeneration = projOutcome.postSkyContextGeneration;
    snap.skyContextLost = projOutcome.postSkyContextLost;
    snap.skyMaterial = projOutcome.postLiveSkyMat;
    snap.curtainMaterial = projOutcome.postCurtainMat;
    snap.thermalSupported = live.caps[FEATURE_THERMAL];
    snap.thermalReason = live.caps.reasons[FEATURE_THERMAL];
    snap.cloudWindSupported = live.caps[FEATURE_CLOUD_WIND];
    snap.cloudWindReason = live.caps.reasons[FEATURE_CLOUD_WIND];
    snap.secondaryRainbowSupported = live.caps[FEATURE_SECONDARY_RAINBOW];
    snap.secondaryRainbowReason = live.caps.reasons[FEATURE_SECONDARY_RAINBOW];
    snap.curtainSupported = live.caps[FEATURE_CURTAIN_TIER];
    snap.curtainReason = live.caps.reasons[FEATURE_CURTAIN_TIER];
    snap.dedupReport = dedupReport;

    this._lastAtmosphereReport = report;
    return report;
  }

  /**
   * Read back live, inspected atmosphere shader capabilities across the thermal
   * sky-dome binding, CelestialSkyAndAuroraDome3D, and VolumetricWeatherCurtainRenderer3D.
   * Consumed by callers and WP-23BA to report readiness without assuming support.
   */
  getCapabilities() {
    return this._probeLiveCapabilities().caps;
  }

  /**
   * Returns deterministically sorted, frozen capability gap entries describing
   * SurfaceFrame inputs or shader tiers without a currently active, bound shader path.
   */
  getCapabilityGaps() {
    const live = this._probeLiveCapabilities();
    const states = this._reconcileLiveFeatureStates(live);
    const curtainSoftwareClamped = Boolean(
      states[FEATURE_CURTAIN_TIER].applied && this._lastCurtainSoftwareClamped
    );
    return this._computeCapabilityGapsFromState(
      live,
      this._lastRequestedTier,
      this.activeQualityTier,
      states,
      curtainSoftwareClamped
    );
  }

  /**
   * Returns the frozen per-item `{ id, enabled, applied, reason }` report from the most
   * recent SurfaceFrame projection, option change, or context/disposal transition.
   */
  getAtmosphereInputReport() {
    return this._lastAtmosphereReport;
  }

  /**
   * Returns the frozen local explicit atmosphere-input permission configuration.
   */
  getAtmosphereInputOptions() {
    return this._atmosphereInputConfig;
  }

  /**
   * Configure local explicit Turn 23 atmosphere-input permissions (`features`,
   * `secondaryRainbow`, optional `configGeneration`). Pass `null` or `undefined` to
   * reset all features to disabled. Hardware capabilities and `maxQualityTier` are
   * rejected here so callers cannot escalate approved bounds.
   */
  setAtmosphereInputOptions(rawOptions) {
    if (this._disposed) return DISPOSED_RESULT;
    let parsed;
    if (rawOptions === null || rawOptions === undefined) {
      parsed = {
        ok: true,
        features: DEFAULT_FEATURES_MAP,
        secondaryRainbow: null,
        explicitGeneration: null,
      };
    } else {
      parsed = parseAtmoInputConfig(rawOptions);
      if (parsed.ok === false) return parsed;
    }

    const prevCfg = this._atmosphereInputConfig;
    const prevGen = this._atmosphereConfigGeneration;
    const selectionChanged = !sameAtmoFeatureSelection(prevCfg, parsed);
    const hasDanglingActive = Boolean(
      ((this._thermalApplied || this._thermalBinding.bound) && !parsed.features[FEATURE_THERMAL]) ||
        (this._lastFeatureState[FEATURE_CLOUD_WIND].applied &&
          !parsed.features[FEATURE_CLOUD_WIND]) ||
        (this._lastFeatureState[FEATURE_SECONDARY_RAINBOW].applied &&
          (!parsed.features[FEATURE_SECONDARY_RAINBOW] || parsed.secondaryRainbow === null)) ||
        (this._curtainInputsActive && !parsed.features[FEATURE_CURTAIN_TIER])
    );
    const nextGen =
      parsed.explicitGeneration !== null
        ? parsed.explicitGeneration
        : selectionChanged || hasDanglingActive
          ? prevGen + 1
          : prevGen;
    const nextCfg = Object.freeze({
      features: parsed.features,
      secondaryRainbow: parsed.secondaryRainbow,
      configGeneration: nextGen,
    });
    const changed = selectionChanged || hasDanglingActive || nextGen !== prevGen;
    this._atmosphereInputConfig = nextCfg;
    this._atmosphereConfigGeneration = nextGen;

    let reverted = false;
    if (changed) {
      this._invalidateAtmosphereDedup();
      const live = this._probeLiveCapabilities();
      reverted = this._revertDisabledAtmosphereFeatures(nextCfg, live);
      this._syncIdleAtmosphereReport(this._lastRequestedTier, this.activeQualityTier);
    }

    return Object.freeze({
      ok: true,
      changed,
      reverted,
      configGeneration: nextGen,
      options: this._atmosphereInputConfig,
      items: this._lastAtmosphereReport.items,
      capabilityGaps: this._capabilityGaps,
    });
  }

  /**
   * Explicitly revoke all Turn 23 atmosphere-input overrides, reset stored local
   * options to disabled, and immediately restore legacy thermal, sky, and curtain state.
   */
  clearAtmosphereInputs() {
    if (this._disposed) return DISPOSED_RESULT;
    const prevCfg = this._atmosphereInputConfig;
    const hadAnyEnabled =
      anyAtmoFeatureRequested(prevCfg.features) || prevCfg.secondaryRainbow !== null;
    const hadAnyApplied =
      this._thermalApplied ||
      this._thermalBinding.bound ||
      this._skyInputsActive ||
      this._curtainInputsActive ||
      this._hasAppliedAtmosphereInputs;

    let nextGen = this._atmosphereConfigGeneration;
    if (hadAnyEnabled || hadAnyApplied) {
      nextGen += 1;
    }
    this._atmosphereConfigGeneration = nextGen;
    this._atmosphereInputConfig = Object.freeze({
      features: DEFAULT_FEATURES_MAP,
      secondaryRainbow: null,
      configGeneration: nextGen,
    });
    this._invalidateAtmosphereDedup();

    let reverted = false;
    if (this._thermalApplied || this._thermalBinding.bound) {
      reverted = this._unbindThermalShader() || reverted;
    }
    const skyRes = this.skyAuroraDome?.clearSkyInputs?.();
    if (skyRes?.reverted) reverted = true;
    this._skyInputsActive = false;
    reverted = this._revertCurtainToLegacy(this._contextLost ? 'context_lost' : 'disabled_by_option') || reverted;
    this._hasAppliedAtmosphereInputs = false;
    this._syncIdleAtmosphereReport(this._lastRequestedTier, this.activeQualityTier);

    return Object.freeze({
      ok: true,
      reverted,
      configGeneration: nextGen,
      items: this._lastAtmosphereReport.items,
      capabilityGaps: this._capabilityGaps,
    });
  }

  /**
   * Notify the atmosphere engine that its WebGL context has been lost. Reverts active
   * thermal, sky, and volumetric curtain overrides to legacy defaults, records
   * `context_lost` capability gaps, and invalidates deduplication until restored.
   */
  onContextLost() {
    if (this._disposed) return DISPOSED_RESULT;
    this._contextLost = true;
    this._invalidateAtmosphereDedup();
    let reverted = false;
    if (this._thermalApplied || this._thermalBinding.bound) {
      reverted = this._unbindThermalShader({ skipNeedsUpdate: true }) || reverted;
    }
    const skyRes = this.skyAuroraDome?.onContextLost?.();
    if (skyRes?.reverted) reverted = true;
    this._skyInputsActive = false;
    reverted = this._revertCurtainToLegacy('context_lost') || reverted;
    this._hasAppliedAtmosphereInputs = false;
    this._syncIdleAtmosphereReport(this._lastRequestedTier, this.activeQualityTier);
    return Object.freeze({
      ok: true,
      contextLost: true,
      reverted,
      contextGeneration: this._contextGeneration,
      items: this._lastAtmosphereReport.items,
      capabilityGaps: this._capabilityGaps,
    });
  }

  /**
   * Restore the atmosphere engine after WebGL context loss. Rebuilds the sky dome
   * material, clears stale curtain tier cache entries, leaves overrides at legacy
   * defaults until the next `applySurfaceFrame`, and bumps `contextGeneration`.
   */
  onContextRestored() {
    if (this._disposed) return DISPOSED_RESULT;
    this._contextLost = false;
    this._contextGeneration += 1;
    this._invalidateAtmosphereDedup();
    if (this._thermalApplied || this._thermalBinding.bound) {
      this._unbindThermalShader({ skipNeedsUpdate: true });
    }
    this.skyAuroraDome?.onContextRestored?.();
    this.volumetricCurtain?.disposeTierCache?.('ALL');
    this._skyInputsActive = false;
    this._curtainInputsActive = false;
    this._hasAppliedAtmosphereInputs = false;
    this._syncIdleAtmosphereReport(this._lastRequestedTier, this.activeQualityTier);
    return Object.freeze({
      ok: true,
      contextLost: false,
      contextGeneration: this._contextGeneration,
      items: this._lastAtmosphereReport.items,
      capabilityGaps: this._capabilityGaps,
    });
  }

  _readSurfaceWind(wind) {
    const wx = wind.x;
    const wz = wind.z;
    const speed = Math.hypot(wx, wz);
    if (speed > 1e-5 && Number.isFinite(speed)) {
      this._surfaceWindDirScratch.x = wx / speed;
      this._surfaceWindDirScratch.z = wz / speed;
      return Math.min(speed, 60.0);
    }
    if (!Number.isFinite(speed)) {
      const sx = Math.sign(wx) || 1;
      const sz = Math.sign(wz);
      const len = Math.hypot(sx, sz) || 1;
      this._surfaceWindDirScratch.x = sx / len;
      this._surfaceWindDirScratch.z = sz / len;
      return 60.0;
    }
    return 0.0;
  }

  _stepVolumetricCurtainForSurfaceFrame(stepDt) {
    if (!this.volumetricCurtain || !this.volumetricCurtain.precipitationMesh || !(stepDt > 0)) {
      return;
    }
    const sf = this.surfaceFrame;
    const camObj = this.camera || this.sceneRenderer?.camera || null;
    if (camObj) this.volumetricCurtain.camera = camObj;
    const curtainAnchor = camObj?.position || this._focusPos;
    const subState = this.volumetricCurtain.getSubterraneanStratumParticleMode();
    if (subState.active) {
      this._resolvedParticleMode = subState.profile.id;
      this.volumetricCurtain.update(stepDt, curtainAnchor, {
        subterraneanFloor: subState.floorIndex,
        cameraPos: curtainAnchor,
        daylightFactor: this._daylightFactor,
      });
      this.activeInstanceCount = this.volumetricCurtain.activeInstanceCount;
      return;
    }
    let { mode, overrideCount } = this._resolveParticleModeAndOverride();
    const isRainMode =
      mapTokenToRouteCWeatherMode(mode) === WEATHER_PARTICLE_MODES.RAIN ||
      mode === 'rain' ||
      mode === 'thunderstorm';
    if (sf.rain01 > 0.01 && mapTokenToRouteCWeatherMode(mode) === WEATHER_PARTICLE_MODES.NONE) {
      mode = 'rain';
    }
    const tierScale = SHADER_QUALITY_PRESETS[this.activeQualityTier].costProfile.relativeGpuCost;
    if (tierScale < 0.99) {
      const baseCount =
        typeof overrideCount === 'number'
          ? overrideCount
          : this.volumetricCurtain._resolveBudgetForMode(mode);
      overrideCount = Math.max(0, Math.round(baseCount * tierScale));
    }
    const windSpeedMps = this._readSurfaceWind(sf.wind);
    const weatherIntensity =
      isRainMode || mode === 'rain' ? sf.rain01 : this.calendar.weatherIntensity;
    this._resolvedParticleMode = mode;
    this.volumetricCurtain.update(stepDt, curtainAnchor, {
      mode,
      weatherIntensity,
      season: this.calendar.currentSeason,
      overrideCount,
      daylightFactor: this._daylightFactor,
      lightningFlash: this.calendar.lightningFlash,
      lightningStrikeCount: this.calendar.lightningStrikeCount,
      boltAzimuthSign: this.calendar._boltAzimuthSign,
      rainbowArcStrength: this._skyDomeUpdateState.rainbowArcStrength ?? this.calendar.rainbowArcStrength,
      calendarWeather: this.calendar.currentWeather,
      postRainSunbreakTimer: this.calendar.postRainSunbreakTimer,
      isOvercastCloudy: this.calendar._isOvercastCloudy,
      cloudCover: this._skyDomeUpdateState.cloudCover,
      fogDensity: this._lastComputedFogDensity,
      godRayIntensity: this.calendar.godRayIntensity,
      windDirectionXZ: this._surfaceWindDirScratch,
      windSpeedMps,
      skyDome: this.skyAuroraDome,
      isNight: this._isNightHours,
      sunOffset: this._curSunOffset,
      sunDir: this._curSunDir,
      trueSolarDir: this._trueSolarDir,
      sunColor: this._curSunColor,
      skyShadowColor: this._curHemiSky,
      fogColor: this._curFogColor,
      groundY: this._focusPos.y - 1.5,
      waterLevelY: this._resolveLocalWaterLevelY(curtainAnchor),
      cameraPos: curtainAnchor,
    });
    this.activeInstanceCount = this.volumetricCurtain.activeInstanceCount;
  }

  /**
   * Apply an unsheltered pure-data SurfaceFrame across sky, lighting, height fog,
   * optional attached water/effects shader factories, and explicitly enabled Turn 23
   * atmosphere shader bindings (thermal grading, sky cloud wind, secondary rainbow,
   * and tiered volumetric curtain shader) without advancing a second weather clock
   * or mutating the bound calendar.
   */
  applySurfaceFrame(value, callOptions = undefined) {
    if (this._disposed) return DISPOSED_RESULT;
    const parsed = readSurfaceFrame(value);
    if (parsed.ok === false) return parsed;

    let effectiveCfg = this._atmosphereInputConfig;
    if (callOptions !== undefined) {
      const parsedOpts = parseAtmoInputConfig(callOptions);
      if (parsedOpts.ok === false) return parsedOpts;
      effectiveCfg = Object.freeze({
        features: parsedOpts.features,
        secondaryRainbow: parsedOpts.secondaryRainbow,
        configGeneration: parsedOpts.explicitGeneration ?? this._atmosphereConfigGeneration,
      });
    }

    if (parsed.shelter01 > 0) return SHELTERED_SKY_RESULT;

    const live = this._probeLiveCapabilities();
    if (this._contextLost) {
      if (this._thermalApplied || this._thermalBinding.bound) {
        this._unbindThermalShader({ skipNeedsUpdate: true });
      }
      if (this._skyInputsActive) {
        this.skyAuroraDome?.clearSkyInputs?.();
        this._skyInputsActive = false;
      }
      this._revertCurtainToLegacy('context_lost');
      this._hasAppliedAtmosphereInputs = false;
      this._invalidateAtmosphereDedup();
      this._syncIdleAtmosphereReport(parsed.tier, this._resolveEffectiveQualityTier(parsed.tier));
      return CONTEXT_LOST_RESULT;
    }

    const sameLegacyFrame =
      this.surfaceFrame !== null &&
      this._lastLegacyContextGeneration === this._contextGeneration &&
      sameSurfaceFrame(this.surfaceFrame, parsed);
    const snap = this._lastAtmosphereSnap;
    const ef = effectiveCfg.features;
    const sameAtmoSnap =
      sameLegacyFrame &&
      snap.has &&
      snap.frame !== null &&
      snap.tick === parsed.tick &&
      snap.configGeneration === effectiveCfg.configGeneration &&
      snap.thermalReq === ef[FEATURE_THERMAL] &&
      snap.cloudWindReq === ef[FEATURE_CLOUD_WIND] &&
      snap.secondaryRainbowReq === ef[FEATURE_SECONDARY_RAINBOW] &&
      snap.curtainTierReq === ef[FEATURE_CURTAIN_TIER] &&
      snap.secondaryRainbow === effectiveCfg.secondaryRainbow &&
      snap.contextGeneration === this._contextGeneration &&
      snap.contextLost === live.caps.contextLost &&
      snap.skyContextGeneration === live.skyContextGeneration &&
      snap.skyContextLost === live.skyContextLost &&
      snap.skyMaterial === live.thermal.material &&
      snap.curtainMaterial === live.curtainMaterial &&
      snap.thermalSupported === live.caps[FEATURE_THERMAL] &&
      snap.thermalReason === live.caps.reasons[FEATURE_THERMAL] &&
      snap.cloudWindSupported === live.caps[FEATURE_CLOUD_WIND] &&
      snap.cloudWindReason === live.caps.reasons[FEATURE_CLOUD_WIND] &&
      snap.secondaryRainbowSupported === live.caps[FEATURE_SECONDARY_RAINBOW] &&
      snap.secondaryRainbowReason === live.caps.reasons[FEATURE_SECONDARY_RAINBOW] &&
      snap.curtainSupported === live.caps[FEATURE_CURTAIN_TIER] &&
      snap.curtainReason === live.caps.reasons[FEATURE_CURTAIN_TIER] &&
      (!this._thermalApplied ||
        (this._thermalBinding.bound &&
          this._thermalBinding.material === live.thermal.material &&
          this._thermalBinding.fragmentShader === live.thermal.material?.fragmentShader &&
          hasAllThermalUniformSlots(live.thermal.material?.uniforms))) &&
      sameSurfaceFrame(snap.frame, parsed);

    if (sameAtmoSnap) {
      if (snap.dedupReport !== null) {
        this._lastAtmosphereReport = snap.dedupReport;
      }
      return UNCHANGED_RESULT;
    }

    if (sameLegacyFrame) {
      const projOutcome = this._applyAtmosphereProjection(parsed, effectiveCfg, live);
      if (projOutcome.ok === false) return projOutcome.result;
      const didChange = Boolean(projOutcome.didMutate || projOutcome.didRevert);
      this._commitAtmosphereReport(parsed, effectiveCfg, live, didChange, projOutcome);
      return didChange ? APPLIED_RESULT : UNCHANGED_RESULT;
    }

    const effectiveTier = this._resolveEffectiveQualityTier(parsed.tier);
    const prevSeconds = this._lastSurfaceFrameSeconds;
    const stepDt =
      prevSeconds !== null && parsed.seconds > prevSeconds
        ? Math.min(0.1, parsed.seconds - prevSeconds)
        : 0.0;

    this.surfaceFrame = parsed;
    this._lastSurfaceFrameSeconds = parsed.seconds;
    this._lastLegacyContextGeneration = this._contextGeneration;
    this._elapsedSec = parsed.seconds;
    this.activeQualityTier = effectiveTier;

    if (this.routeCAtmosphere) {
      if (this.routeCAtmosphere.tier !== effectiveTier) {
        this.routeCAtmosphere.setQualityTier(effectiveTier);
      }
      if (parsed.rain01 > 0.01 && this.routeCAtmosphere.weatherMode === WEATHER_PARTICLE_MODES.NONE) {
        this.routeCAtmosphere.setWeatherMode(WEATHER_PARTICLE_MODES.RAIN, parsed.rain01);
        this._routeCForcedRain = true;
      } else if (this._routeCForcedRain && parsed.rain01 <= 0.01) {
        this.routeCAtmosphere.setWeatherMode(WEATHER_PARTICLE_MODES.NONE, 0.0);
        this._routeCForcedRain = false;
      }
    }

    if (stepDt > 0) {
      this._regionalBlender.update(stepDt);
    }

    const regW = this._regionalBlender.weight;
    const rLive = this._regionalBlender.live;
    syncGlobalSeasonShaderUniforms(
      {
        wetnessGloss: Math.max(parsed.rain01, regW * (rLive?.wetnessFloor ?? 0)),
        time: parsed.seconds,
      },
      false
    );

    this._applyAtmosphereForHours(this.timeOfDayHours);
    this._updateRouteCAtmosphere(0);

    const shared = this._surfaceAtmoStateScratch;
    shared.fogDensity = this._lastComputedFogDensity;
    shared.cloudCover = this._skyDomeUpdateState.cloudCover;
    shared.hostileGloom = this._skyDomeUpdateState.hostileGloomMix;
    shared.weatherId = this.calendar.v18WeatherId;
    shared.postRainMist = this.calendar.postRainSunbreakTimer > 0;
    shared.effectiveTier = effectiveTier;

    if (typeof this.effectsShaderPolicy?.applySurfaceFrame === 'function') {
      this.effectsShaderPolicy.applySurfaceFrame(parsed, shared);
    }
    if (typeof this.waterShaderFactory?.applySurfaceFrame === 'function') {
      this.waterShaderFactory.applySurfaceFrame(parsed, shared);
    }

    const projOutcome = this._applyAtmosphereProjection(parsed, effectiveCfg, live);
    if (projOutcome.ok === false) {
      this._syncIdleAtmosphereReport(parsed.tier, effectiveTier);
      return projOutcome.result;
    }

    if (stepDt > 0) {
      this._stepVolumetricCurtainForSurfaceFrame(stepDt);
    }
    this._lastCurtainSurfaceFrame = parsed;
    this._commitAtmosphereReport(parsed, effectiveCfg, live, true, projOutcome);
    return APPLIED_RESULT;
  }

  notifyCameraTeleportSnap(newFocusPos = null) {
    if (newFocusPos) {
      this._extractFocusPos(newFocusPos);
      this._prevFocusXZ.x = this._focusPos.x;
      this._prevFocusXZ.z = this._focusPos.z;
    }
    this._pendingTeleportSnapFrames = Math.max(this._pendingTeleportSnapFrames, 2);
    this._snapRegionalBlenderImmediate();
    this._applyAtmosphereForHours(this.timeOfDayHours);
    this._syncParticlesImmediate();
    return this.getState();
  }

  _snapRegionalBlenderImmediate() {
    const rb = this._regionalBlender;
    if (!rb) return;
    rb.weight = rb.targetWeight;
    rb.activeProfileId = rb.targetWeight > 1e-4 ? rb.targetProfileId : 'none';
    if (rb.targetWeight <= 1e-4) {
      rb.category = 'peaceful';
    } else if (rb.live && rb.target) {
      rb.live.zenithColor.copy(rb.target.zenithColor);
      rb.live.midSkyColor.copy(rb.target.midSkyColor);
      rb.live.horizonFogColor.copy(rb.target.horizonFogColor);
      rb.live.hostileCloudTint.copy(rb.target.hostileCloudTint);
      rb.live.sunColor.copy(rb.target.sunColor);
      rb.live.ambientColor.copy(rb.target.ambientColor);
      rb.live.hemiSkyColor.copy(rb.target.hemiSkyColor);
      rb.live.hemiGroundColor.copy(rb.target.hemiGroundColor);
      rb.live.rimColor.copy(rb.target.rimColor);
      rb.live.mieTintColor.copy(rb.target.mieTintColor);
      rb.live.skyOverrideStrength = rb.target.skyOverrideStrength;
      rb.live.fogOverrideStrength = rb.target.fogOverrideStrength;
      rb.live.sunColorStrength = rb.target.sunColorStrength;
      rb.live.fillColorStrength = rb.target.fillColorStrength;
      rb.live.rimColorStrength = rb.target.rimColorStrength;
      rb.live.sunScale = rb.target.sunScale;
      rb.live.ambientScale = rb.target.ambientScale;
      rb.live.hemiScale = rb.target.hemiScale;
      rb.live.rimScale = rb.target.rimScale;
      rb.live.ambientMaxCeiling = rb.target.ambientMaxCeiling;
      rb.live.minKeyToFillRatio = rb.target.minKeyToFillRatio;
      rb.live.fogDensityScale = rb.target.fogDensityScale;
      rb.live.cloudCoverFloor = rb.target.cloudCoverFloor;
      rb.live.hostileGloomMix = rb.target.hostileGloomMix;
      rb.live.mieGlowScale = rb.target.mieGlowScale;
      rb.live.exposureDelta = rb.target.exposureDelta;
      rb.live.bloomDelta = rb.target.bloomDelta;
      rb.live.emissiveWarmthFloor = rb.target.emissiveWarmthFloor;
      rb.live.snowFloor = rb.target.snowFloor;
      rb.live.frostFloor = rb.target.frostFloor;
      rb.live.wetnessFloor = rb.target.wetnessFloor;
      rb.live.preferredParticleMode = rb.target.preferredParticleMode;
      rb.live.particleDensityScale = rb.target.particleDensityScale;
    }
  }

  _syncParticlesImmediate(cameraPos = null, cameraForward = null) {
    const subState = this.volumetricCurtain.getSubterraneanStratumParticleMode();
    if (this.sceneRenderer?.scene) {
      this.scene = this.sceneRenderer.scene;
      this.volumetricCurtain.attachToScene(this.sceneRenderer.scene);
      this.skyAuroraDome.attachToScene(this.sceneRenderer.scene);
    }
    const camObj = this.camera || this.sceneRenderer?.camera || null;
    if (camObj) this.volumetricCurtain.camera = camObj;
    const anchorPos = cameraPos || camObj?.position || this._focusPos;

    if (subState.active) {
      this._resolvedParticleMode = subState.profile.id;
      this.volumetricCurtain.setSubterraneanStratumParticleMode(subState.floorIndex, {
        cameraPos: anchorPos,
        cameraForward,
        daylightFactor: this._daylightFactor,
      });
      this.activeInstanceCount = this.volumetricCurtain.activeInstanceCount;
      return;
    }

    const { mode, overrideCount } = this._resolveParticleModeAndOverride();
    this._resolvedParticleMode = mode;
    this.volumetricCurtain.primeWeatherCurtainAroundCamera(anchorPos, cameraForward, mode, {
      overrideCount,
      weatherIntensity: this.calendar.weatherIntensity,
      season: this.calendar.currentSeason,
      daylightFactor: this._daylightFactor,
      lightningFlash: this.calendar.lightningFlash,
      lightningStrikeCount: this.calendar.lightningStrikeCount,
      boltAzimuthSign: this.calendar._boltAzimuthSign,
      rainbowArcStrength: this.calendar.rainbowArcStrength,
      calendarWeather: this.calendar.currentWeather,
      postRainSunbreakTimer: this.calendar.postRainSunbreakTimer,
      isOvercastCloudy: this.calendar._isOvercastCloudy,
      cloudCover: this._skyDomeUpdateState.cloudCover,
      fogDensity: this._lastComputedFogDensity,
      godRayIntensity: this.calendar.godRayIntensity,
      windDirectionXZ: this.calendar._windDirectionXZ,
      windSpeedMps: this.calendar.getWindSpeedMps(),
      skyDome: this.skyAuroraDome,
      isNight: this._isNightHours,
      sunOffset: this._curSunOffset,
      sunDir: this._curSunDir,
      trueSolarDir: this._trueSolarDir,
      sunColor: this._curSunColor,
      skyShadowColor: this._curHemiSky,
      fogColor: this._curFogColor,
      groundY: this._focusPos.y - 1.5,
      waterLevelY: this._resolveLocalWaterLevelY(this._focusPos),
    });
    this.activeInstanceCount = this.volumetricCurtain.activeInstanceCount;
  }

  /**
   * V18: First-Frame-Full Camera-Frustum Weather Curtain Priming.
   * Distributes active weather particles across the camera's forward golden composition zone
   * (3.5m ~ 34m forward depth, -2m ~ +22m height band, strict >= 2.8m near-clipping clearance),
   * pre-warms wet ground splash ripples, and frames the 238-segment Double Rainbow Arch and
   * 64-segment Forked Lightning Pillar in front-side of the camera sightline.
   */
  primeWeatherCurtainAroundCamera(cameraPos = null, cameraForward = null, weatherId = null, options = {}) {
    if (options.camera && options.camera.isCamera) {
      this.camera = options.camera;
      this.volumetricCurtain.camera = options.camera;
    }
    if (cameraPos) {
      this._extractFocusPos(cameraPos);
      this._prevFocusXZ.x = this._focusPos.x;
      this._prevFocusXZ.z = this._focusPos.z;
    }

    if (weatherId && !String(weatherId).toLowerCase().startsWith('stratum_f')) {
      const rawStr = String(weatherId).trim();
      const lower = rawStr.toLowerCase();
      if (WEATHER_KINDS.includes(lower)) {
        this.weatherKind = lower;
      } else if (Object.prototype.hasOwnProperty.call(LEGACY_WEATHER_ALIASES, rawStr)) {
        this.weatherKind = LEGACY_WEATHER_ALIASES[rawStr];
      } else if (Object.prototype.hasOwnProperty.call(LEGACY_WEATHER_ALIASES, lower)) {
        this.weatherKind = LEGACY_WEATHER_ALIASES[lower];
      } else {
        this.weatherKind = normalizeV18WeatherId(rawStr);
      }
      this.calendar.setWeatherStateImmediate(
        this.weatherKind,
        options.weatherIntensity ?? this.calendar.weatherIntensity
      );
      this.currentWeather = this.calendar.v18WeatherId;
      this.currentWeatherNameZh = getV18WeatherDisplayNameZh(this.currentWeather);
      this.volumetricCurtain._subterraneanFloorIndex = 0;
      this._syncRouteCWeatherMode(rawStr, options.weatherIntensity);
      this._applyAtmosphereForHours(this.timeOfDayHours);
    }

    const camObj = this.camera || this.sceneRenderer?.camera || null;
    if (camObj) this.volumetricCurtain.camera = camObj;
    const effCamPos = cameraPos || camObj?.position || this._focusPos;

    if (this.sceneRenderer?.scene) {
      this.scene = this.sceneRenderer.scene;
      this.volumetricCurtain.attachToScene(this.sceneRenderer.scene);
      this.skyAuroraDome.attachToScene(this.sceneRenderer.scene);
    }

    const { mode, overrideCount } = this._resolveParticleModeAndOverride();
    const targetMode = weatherId ? (String(weatherId).toLowerCase().startsWith('stratum_f') ? weatherId : this.calendar.currentWeather) : mode;
    const res = this.volumetricCurtain.primeWeatherCurtainAroundCamera(effCamPos, cameraForward, targetMode, {
      overrideCount: options.overrideCount ?? overrideCount,
      weatherIntensity: options.weatherIntensity ?? this.calendar.weatherIntensity,
      season: this.calendar.currentSeason,
      daylightFactor: this._daylightFactor,
      lightningFlash: this.calendar.lightningFlash,
      lightningStrikeCount: this.calendar.lightningStrikeCount,
      boltAzimuthSign: this.calendar._boltAzimuthSign,
      rainbowArcStrength: this.calendar.rainbowArcStrength,
      calendarWeather: this.calendar.currentWeather,
      postRainSunbreakTimer: this.calendar.postRainSunbreakTimer,
      isOvercastCloudy: this.calendar._isOvercastCloudy,
      cloudCover: this._skyDomeUpdateState.cloudCover,
      fogDensity: this._lastComputedFogDensity,
      godRayIntensity: this.calendar.godRayIntensity,
      windDirectionXZ: this.calendar._windDirectionXZ,
      windSpeedMps: this.calendar.getWindSpeedMps(),
      skyDome: this.skyAuroraDome,
      isNight: this._isNightHours,
      sunOffset: this._curSunOffset,
      sunDir: this._curSunDir,
      trueSolarDir: this._trueSolarDir,
      sunColor: this._curSunColor,
      skyShadowColor: this._curHemiSky,
      fogColor: this._curFogColor,
      groundY: options.groundY ?? (this._focusPos.y - 1.5),
      waterLevelY: options.waterLevelY ?? this._resolveLocalWaterLevelY(effCamPos),
      ...options,
    });
    this._resolvedParticleMode = this.volumetricCurtain.activeMode;
    this.activeInstanceCount = this.volumetricCurtain.activeInstanceCount;
    return res;
  }

  /**
   * V18: Switches into Subterranean F1~F6 Six-Stratum Ecological Micro-Voxel Particle Mode (64~96 particles)
   * or returns to surface outdoor weather when floorIndex is 0 / null / false.
   */
  setSubterraneanStratumParticleMode(floorIndex, options = {}) {
    const camObj = options.camera || this.camera || this.sceneRenderer?.camera || null;
    if (camObj) this.volumetricCurtain.camera = camObj;
    const res = this.volumetricCurtain.setSubterraneanStratumParticleMode(floorIndex, {
      cameraPos: options.cameraPos || camObj?.position || this._focusPos,
      cameraForward: options.cameraForward || null,
      daylightFactor: this._daylightFactor,
      weatherId: this.calendar.currentWeather,
      ...options,
    });
    if (this.skyAuroraDome?.mesh) {
      this.skyAuroraDome.mesh.visible = !res.active;
    }
    if (this.skyAuroraDome?.rootGroup) {
      this.skyAuroraDome.rootGroup.visible = !res.active;
    }
    this._resolvedParticleMode = res.active ? res.profileId : this.calendar.currentWeather;
    this.activeInstanceCount = this.volumetricCurtain.activeInstanceCount;
    if (this.routeCAtmosphere) {
      if (res.active) {
        this.routeCAtmosphere.setRegionFogPreset('subterranean_mist');
      } else {
        this.routeCAtmosphere.setRegionFogPreset(
          this._routeCSurfaceRegionPreset || 'morningstar_valley'
        );
      }
    }
    return res;
  }

  getSubterraneanStratumParticleMode() {
    return this.volumetricCurtain.getSubterraneanStratumParticleMode();
  }

  setRegionalAtmosphereInfluence(influence = {}, options = {}) {
    const isStringArg = typeof influence === 'string';
    const cfg = isStringArg
      ? { profileId: influence, weight: options?.weight ?? 1.0 }
      : influence && typeof influence === 'object'
        ? influence
        : {};

    const incomingFocus = cfg.focusPos ?? cfg.position ?? options?.focusPos ?? null;
    let jumpedOverThreshold = false;
    if (incomingFocus) {
      const prevX = this._prevFocusXZ.x;
      const prevZ = this._prevFocusXZ.z;
      this._extractFocusPos(incomingFocus);
      if (Number.isFinite(prevX) && Number.isFinite(prevZ)) {
        const jumpM = Math.hypot(this._focusPos.x - prevX, this._focusPos.z - prevZ);
        this._lastFocusJumpMeters = jumpM;
        if (jumpM > TELEPORT_ATMOSPHERE_SNAP_DISTANCE_M) {
          jumpedOverThreshold = true;
        }
      }
      this._prevFocusXZ.x = this._focusPos.x;
      this._prevFocusXZ.z = this._focusPos.z;
    }

    const rawPrimaryToken =
      cfg.profileId ?? cfg.atmosphereProfileId ?? cfg.id ?? cfg.customProfile?.id ?? '';
    const rawFactionToken = cfg.factionId ?? cfg.domainId ?? options?.factionId ?? '';
    const canonicalId = normalizeRegionalAtmosphereProfileId(rawPrimaryToken, rawFactionToken);

    const rawWeight =
      cfg.weight !== undefined
        ? Number(cfg.weight)
        : cfg.hostileWeight !== undefined
          ? Number(cfg.hostileWeight)
          : canonicalId || cfg.customProfile
            ? 1.0
            : 0.0;
    const clampedWeight = Number.isFinite(rawWeight) ? THREE.MathUtils.clamp(rawWeight, 0.0, 1.0) : 0.0;

    const effectiveImmediate = Boolean(
      cfg.immediate ?? options?.immediate ?? jumpedOverThreshold ?? false
    ) || this._pendingTeleportSnapFrames > 0;

    if (this._pendingTeleportSnapFrames > 0) {
      this._pendingTeleportSnapFrames = Math.max(0, this._pendingTeleportSnapFrames - 1);
    }

    this._lastRequestedRegionalId = String(rawPrimaryToken || rawFactionToken || 'none');
    this._lastResolvedFactionId =
      (canonicalId && HOSTILE_PROFILE_TO_CANONICAL_FACTION[canonicalId]) ||
      (rawFactionToken ? String(rawFactionToken) : null);

    const baseDef = canonicalId ? REGIONAL_ATMOSPHERE_PROFILES[canonicalId] : null;
    const dramaTarget = canonicalId ? HOSTILE_PROFILE_DARK_DRAMA_TARGETS[canonicalId] : null;
    const rawCustom = cfg.customProfile && typeof cfg.customProfile === 'object' ? cfg.customProfile : null;
    const resolvedParticleMode = normalizeHostileParticleMode(
      rawCustom?.preferredParticleMode ??
        rawCustom?.particleMode ??
        cfg.particles?.mode ??
        cfg.particles?.weatherOverride ??
        baseDef?.preferredParticleMode,
      canonicalId
    );
    const resolvedParticleDensity = Number(
      rawCustom?.particleDensityScale ??
        cfg.particles?.density ??
        dramaTarget?.particleDensityScale ??
        baseDef?.particleDensityScale ??
        1.0
    );

    let mergedCustom = rawCustom;
    if (rawCustom || (canonicalId && dramaTarget)) {
      mergedCustom = {
        ...(rawCustom || {}),
        id: canonicalId || rawCustom?.id || 'cinder_volcano_gloom',
        category: rawCustom?.category || baseDef?.category || 'hostile',
        ...(dramaTarget
          ? {
              sunColorHex: dramaTarget.sunColorHex,
              ambientColorHex: dramaTarget.ambientColorHex,
              hemiSkyColorHex: dramaTarget.hemiSkyColorHex,
              hemiGroundColorHex: dramaTarget.hemiGroundColorHex,
              rimColorHex: dramaTarget.rimColorHex,
              ambientMaxCeiling: 0.28,
            }
          : {}),
        minKeyToFillRatio: Number(dramaTarget?.minKeyToFillRatio ?? rawCustom?.minKeyToFillRatio ?? baseDef?.minKeyToFillRatio ?? 7.5),
        sunScale: Math.max(
          dramaTarget?.sunFloorScale ?? 0.65,
          Number(rawCustom?.sunScale ?? baseDef?.sunScale ?? 0.66)
        ),
        preferredParticleMode: resolvedParticleMode,
        particleDensityScale: resolvedParticleDensity,
      };
    }

    const normalizedPayload = {
      ...cfg,
      weight: clampedWeight,
      profileId: canonicalId || (clampedWeight <= 0 ? 'none' : cfg.profileId),
      customProfile: mergedCustom,
      immediate: effectiveImmediate,
    };

    this._regionalBlender.setInfluence(normalizedPayload, { ...options, immediate: effectiveImmediate });

    const regW = this._regionalBlender.weight;
    const rLive = this._regionalBlender.live;
    const activeGloom = THREE.MathUtils.clamp(regW * (rLive?.hostileGloomMix ?? 0), 0.0, 1.0);
    setVoxelLightingAndMaterialParams({ hostileSurfaceGloom: activeGloom });

    if (effectiveImmediate) {
      syncGlobalSeasonShaderUniforms({
        snowAccumulation: Math.max(this.calendar.snowAccumulation, regW * (rLive?.snowFloor ?? 0)),
        frostRimIntensity: Math.max(this.calendar.frostRimIntensity, regW * (rLive?.frostFloor ?? 0)),
        wetnessGloss: Math.max(this.calendar.wetnessGloss, regW * (rLive?.wetnessFloor ?? 0)),
        hostileSurfaceGloom: activeGloom,
      });
      this._applyAtmosphereForHours(this.timeOfDayHours);
      this._syncParticlesImmediate();
    }
    return this.getState();
  }

  getRegionalAtmosphereState() {
    const snap = this._regionalBlender.getSnapshot();
    return {
      ...snap,
      resolvedFactionId: this._lastResolvedFactionId,
      requestedId: this._lastRequestedRegionalId,
      resolvedParticleMode: this._resolvedParticleMode,
      exposure: Number(this._lastComputedExposure.toFixed(4)),
    };
  }

  setLightingContrastMode(mode) {
    const norm = normalizeLightingContrastMode(mode);
    this.lightingContrastMode = norm;
    if (
      this.sceneRenderer &&
      this.sceneRenderer.lightingContrastMode !== norm &&
      typeof this.sceneRenderer.setLightingContrastMode === 'function'
    ) {
      return this.sceneRenderer.setLightingContrastMode(norm);
    }
    this._applyAtmosphereForHours(this.timeOfDayHours);
    if (this.sceneRenderer && typeof this.sceneRenderer._syncShaderLightingContrastParams === 'function') {
      this.sceneRenderer._syncShaderLightingContrastParams(
        norm,
        LIGHTING_CONTRAST_PROFILES[norm]
      );
    }
    return this.getState();
  }

  _setLightingContrastModeFromRenderer(normMode) {
    this.lightingContrastMode = normalizeLightingContrastMode(normMode);
    this._applyAtmosphereForHours(this.timeOfDayHours);
  }

  getLightingContrastMode() {
    return this.lightingContrastMode;
  }

  setRenderDistanceViewMeters(viewMeters) {
    const meters = normalizeRenderDistanceViewMeters(viewMeters);
    this.renderDistanceViewMeters = meters;
    if (
      this.sceneRenderer &&
      typeof this.sceneRenderer.setRenderDistanceViewMeters === 'function' &&
      this.sceneRenderer.renderDistanceViewMeters !== meters
    ) {
      return this.sceneRenderer.setRenderDistanceViewMeters(meters);
    }
    this._applyAtmosphereForHours(this.timeOfDayHours);
    return {
      renderDistanceViewMeters: this.renderDistanceViewMeters,
      renderDistanceChunks: Math.round(this.renderDistanceViewMeters / 16),
      fogDensity: this._lastComputedFogDensity,
      horizonHazeHeight: this._skyDomeUpdateState.horizonHazeHeight,
    };
  }

  _setRenderDistanceFromRenderer(meters) {
    this.renderDistanceViewMeters = normalizeRenderDistanceViewMeters(meters);
    this._applyAtmosphereForHours(this.timeOfDayHours);
  }

  getRenderDistanceViewMeters() {
    return this.renderDistanceViewMeters;
  }

  getKeyToFillRatio() {
    const sr = this.sceneRenderer;
    const sunI = sr?.sunLight ? sr.sunLight.intensity : this._lastSunIntensity;
    const ambI = sr?.ambientLight ? sr.ambientLight.intensity : this._lastAmbientIntensity;
    const hemiI = sr?.hemiLight ? sr.hemiLight.intensity : this._lastHemiIntensity;
    const rimI = sr?.rimLight ? sr.rimLight.intensity : this._lastRimIntensity;
    const directionalKey = sunI + 0.55 * rimI;
    const shadowFill = Math.max(1e-4, ambI + 0.20 * hemiI);
    return directionalKey / shadowFill;
  }

  get hourOfDay() {
    if (this._boundWorldClock) {
      const st = this._boundWorldClock.getState();
      return Number(
        wrapHours(deriveHourOfDayFloat(st.totalGameSeconds, st.fractionalSecond)).toFixed(3)
      );
    }
    return Number(wrapHours(this.timeOfDayHours).toFixed(3));
  }

  isWorldClockBound() {
    return this._boundWorldClock !== null;
  }

  getBoundWorldClock() {
    return this._boundWorldClock;
  }

  bindWorldClock(readonlyClock, options = {}) {
    if (!readonlyClock) {
      return this.unbindWorldClock();
    }
    assertReadonlyWorldClock(readonlyClock, 'AtmosphereAndWeather3D.bindWorldClock');
    this.unbindWorldClock({ skipApply: true });

    const view = createReadonlyWorldClockView(readonlyClock);
    this._boundWorldClock = view;
    this._boundAutoRollWeather = Boolean(options.autoRollWeather);
    this._internalCalendar.advanceDays = () => this.calendar.getCalendarState();
    this._internalCalendar.setSeason = () => this.calendar.getCalendarState();
    this._internalCalendar.cycleSeason = () => this.getSeason();
    this.calendar = createReadonlyCalendarProxy(view, this._internalCalendar, {
      throwOnBlockedMethod: Boolean(options.throwOnCalendarMutation),
    });

    this._syncFromBoundWorldClock({ immediate: true, force: true });

    if (typeof view.subscribe === 'function') {
      this._unbindWorldClockSubscription = view.subscribe({
        onDayRollover: (dayEvent) => {
          if (this._boundAutoRollWeather) {
            const nextWeather = this._internalCalendar.rollSeasonalWeather(dayEvent.date.season);
            this._internalCalendar.setWeather(nextWeather, { immediate: false });
            this.weatherKind = this._internalCalendar.currentWeather;
            this.currentWeather = this._internalCalendar.v18WeatherId;
            this.currentWeatherNameZh = getV18WeatherDisplayNameZh(this.currentWeather);
          }
          this._syncFromBoundWorldClock({ immediate: true, force: true });
        },
        onTimeAdvanced: () => {
          this._syncFromBoundWorldClock({
            immediate: options.applyOnClockEvent !== false,
            force: true,
          });
        },
      });
    }

    return this.getState();
  }

  unbindWorldClock(options = {}) {
    if (typeof this._unbindWorldClockSubscription === 'function') {
      this._unbindWorldClockSubscription();
    }
    this._unbindWorldClockSubscription = null;
    this._boundWorldClock = null;
    this._boundAutoRollWeather = false;
    this._lastSyncedClockTotalSec = -1;
    this._lastSyncedClockFracSec = -1;
    this._lastSyncedClockEpochDay = -1;
    delete this._internalCalendar.advanceDays;
    delete this._internalCalendar.setSeason;
    delete this._internalCalendar.cycleSeason;
    this.calendar = this._internalCalendar;
    if (!options.skipApply) {
      this._applyAtmosphereForHours(this.timeOfDayHours);
    }
    return this.getState();
  }

  _syncFromBoundWorldClock(options = {}) {
    if (!this._boundWorldClock) return false;
    const st = this._boundWorldClock.getState();
    const unchanged =
      !options.force &&
      st.totalGameSeconds === this._lastSyncedClockTotalSec &&
      st.fractionalSecond === this._lastSyncedClockFracSec &&
      st.epochDay === this._lastSyncedClockEpochDay;
    if (unchanged) return false;

    const calDate = this._boundWorldClock.getCalendarDate();
    const exactHours = wrapHours(deriveHourOfDayFloat(st.totalGameSeconds, st.fractionalSecond));
    const prevSeason = this._internalCalendar.currentSeason;

    this._lastSyncedClockTotalSec = st.totalGameSeconds;
    this._lastSyncedClockFracSec = st.fractionalSecond;
    this._lastSyncedClockEpochDay = st.epochDay;

    this.targetHours = exactHours;
    this.timeOfDayHours = exactHours;
    this.activePreset = nearestPresetForHours(exactHours);

    const weights = deriveSeasonalBlendWeights(calDate, st.calendarId);
    this._internalCalendar.currentSeason = calDate.season;
    this._internalCalendar._targetSeasonWeights.set(
      weights.spring,
      weights.summer,
      weights.autumn,
      weights.winter
    );

    if (options.immediate || prevSeason !== calDate.season) {
      this._internalCalendar.seasonWeights.copy(this._internalCalendar._targetSeasonWeights);
      this._internalCalendar.snowAccumulation = this._internalCalendar._computeTargetSnow();
      this._internalCalendar.wetnessGloss = this._internalCalendar._computeTargetWetness();
      this._internalCalendar.frostRimIntensity = this._internalCalendar._computeTargetFrost();
      this._internalCalendar.sakuraBloomRatio = this._internalCalendar._computeTargetSakuraRatio();
      this._internalCalendar.syncToGlobalUniforms();
    }

    if (options.immediate) {
      this._applyAtmosphereForHours(this.timeOfDayHours);
    }
    return true;
  }

  setTimeOfDay(presetOrHours, immediate = false) {
    if (this.isWorldClockBound()) {
      this._syncFromBoundWorldClock({ immediate: Boolean(immediate) });
      return this.getState();
    }
    if (typeof presetOrHours === 'string') {
      const key = presetOrHours.toLowerCase().trim();
      if (Object.prototype.hasOwnProperty.call(PRESET_TO_HOURS, key)) {
        this.activePreset = key;
        this.targetHours = PRESET_TO_HOURS[key];
      } else {
        const parsed = Number(key);
        if (Number.isFinite(parsed)) {
          this.targetHours = wrapHours(parsed);
          this.activePreset = nearestPresetForHours(this.targetHours);
        }
      }
    } else if (typeof presetOrHours === 'number' && Number.isFinite(presetOrHours)) {
      this.targetHours = wrapHours(presetOrHours);
      this.activePreset = nearestPresetForHours(this.targetHours);
    }

    if (immediate) {
      this.timeOfDayHours = this.targetHours;
      this._applyAtmosphereForHours(this.timeOfDayHours);
    }
    return this.getState();
  }

  advanceHours(deltaHours, options = {}) {
    if (this.isWorldClockBound()) {
      this._syncFromBoundWorldClock({ immediate: false });
      return this.getState();
    }
    const delta = Number(deltaHours);
    if (!Number.isFinite(delta)) return this.getState();
    this.targetHours = wrapHours(this.targetHours + delta);
    this.activePreset = nearestPresetForHours(this.targetHours);
    if (delta > 0 && options.advanceCalendar !== false) {
      this._internalCalendar.advanceDays(delta / 24, {
        autoRollWeather: Boolean(options.autoRollWeather),
      });
    }
    return this.getState();
  }

  advanceDays(deltaDays = 1, options = {}) {
    if (this.isWorldClockBound()) {
      this._syncFromBoundWorldClock({ immediate: false });
      return this.getState();
    }
    this._internalCalendar.advanceDays(deltaDays, options);
    if (options.autoRollWeather !== false) {
      this.weatherKind = this._internalCalendar.currentWeather;
    }
    this._applyAtmosphereForHours(this.timeOfDayHours);
    return this.getState();
  }

  setSeason(seasonId, options = {}) {
    if (this.isWorldClockBound()) {
      this._syncFromBoundWorldClock({ immediate: true });
      return this.getState();
    }
    const normSeason = normalizeSeasonId(seasonId);
    this._internalCalendar.setSeason(normSeason, options);
    if (options.syncRecommendedWeather) {
      this.weatherKind = this._internalCalendar.currentWeather;
    }
    this._applyAtmosphereForHours(this.timeOfDayHours);
    return this.getState();
  }

  getSeason() {
    if (this.isWorldClockBound()) {
      return this._boundWorldClock.getCalendarDate().season;
    }
    return this._internalCalendar.currentSeason;
  }

  cycleSeason(options = {}) {
    if (this.isWorldClockBound()) {
      this._syncFromBoundWorldClock({ immediate: true });
      return this.getSeason();
    }
    const next = this._internalCalendar.cycleSeason(options);
    if (options.syncRecommendedWeather) {
      this.weatherKind = this._internalCalendar.currentWeather;
    }
    this._applyAtmosphereForHours(this.timeOfDayHours);
    return next;
  }

  setWeather(weatherKind, options = {}) {
    const rawStr = String(weatherKind || '').trim();
    const normalized = rawStr.toLowerCase();
    if (WEATHER_KINDS.includes(normalized)) {
      this.weatherKind = normalized;
    } else if (Object.prototype.hasOwnProperty.call(LEGACY_WEATHER_ALIASES, rawStr)) {
      this.weatherKind = LEGACY_WEATHER_ALIASES[rawStr];
    } else if (Object.prototype.hasOwnProperty.call(LEGACY_WEATHER_ALIASES, normalized)) {
      this.weatherKind = LEGACY_WEATHER_ALIASES[normalized];
    } else {
      this.weatherKind = normalizeV18WeatherId(rawStr);
    }

    const canonical =
      V18_WEATHER_PROFILE_IDS.includes(this.weatherKind) ||
      this.weatherKind === 'ash_embers' ||
      this.weatherKind === 'volcanic_ash_embers' ||
      this.weatherKind === 'necro_graveyard_mist' ||
      this.weatherKind === 'highland_gale' ||
      this.weatherKind === 'coastal_monsoon'
        ? this.weatherKind
        : Object.prototype.hasOwnProperty.call(LEGACY_WEATHER_ALIASES, this.weatherKind)
          ? LEGACY_WEATHER_ALIASES[this.weatherKind]
          : normalizeDynamicWeatherId(this.weatherKind);

    this.calendar.setWeather(canonical, options);
    this.currentWeather = this.calendar.v18WeatherId;
    this.currentWeatherNameZh = getV18WeatherDisplayNameZh(this.currentWeather);
    this._routeCForcedRain = false;
    this._syncRouteCWeatherMode(rawStr, options.intensity ?? options.weatherIntensity);
    this._applyAtmosphereForHours(this.timeOfDayHours);
    if (options.immediate !== false) {
      this._syncParticlesImmediate();
    }
    return this.getState();
  }

  setWeatherImmediate(weatherId, intensity = 1.0) {
    return this.setWeatherStateImmediate(weatherId, intensity);
  }

  /**
   * V18 One-Click Immediate Weather Setter (`setWeatherStateImmediate(weatherId, intensity)`).
   * Snaps all 12 Isekai & seasonal volumetric weather states, lighting, sky dome grading & 5-layer particle curtains,
   * and returns `{ wetness, snowAccumulation, manaSporeGlow, eclipseCrimsonTint, lightningFlash }` for shader consumption.
   */
  setWeatherStateImmediate(weatherId, intensity = 1.0) {
    const rawStr = String(weatherId || '').trim();
    const lower = rawStr.toLowerCase();
    if (WEATHER_KINDS.includes(lower)) {
      this.weatherKind = lower;
    } else if (Object.prototype.hasOwnProperty.call(LEGACY_WEATHER_ALIASES, rawStr)) {
      this.weatherKind = LEGACY_WEATHER_ALIASES[rawStr];
    } else if (Object.prototype.hasOwnProperty.call(LEGACY_WEATHER_ALIASES, lower)) {
      this.weatherKind = LEGACY_WEATHER_ALIASES[lower];
    } else {
      this.weatherKind = normalizeV18WeatherId(rawStr);
    }

    const shaderPayload = this.calendar.setWeatherStateImmediate(this.weatherKind, intensity);
    this.currentWeather = this.calendar.v18WeatherId;
    this.currentWeatherNameZh = getV18WeatherDisplayNameZh(this.currentWeather);
    this._routeCForcedRain = false;
    this._syncRouteCWeatherMode(rawStr, intensity);
    this._applyAtmosphereForHours(this.timeOfDayHours);
    this._syncParticlesImmediate();
    return shaderPayload;
  }

  /**
   * Synchronizes active weather state into the Route C GPU weather particle field.
   */
  _syncRouteCWeatherMode(rawWeather = null, explicitIntensity = undefined) {
    if (!this.routeCAtmosphere) return WEATHER_PARTICLE_MODES.NONE;
    const mode = resolveRouteCWeatherParticleMode(
      rawWeather,
      this.weatherKind,
      this.currentWeather
    );
    const rawIntensity =
      typeof explicitIntensity === 'number' && Number.isFinite(explicitIntensity)
        ? explicitIntensity
        : Number.isFinite(this.calendar?.weatherIntensity)
          ? this.calendar.weatherIntensity
          : 1.0;
    const clampedIntensity = THREE.MathUtils.clamp(rawIntensity, 0.0, 1.0);
    this.routeCAtmosphere.setWeatherMode(mode, clampedIntensity);
    return mode;
  }

  /**
   * Delegates regional 3-tier height fog preset selection to Route C HeightFogAtmosphereController.
   */
  setRegionFogPreset(presetId) {
    if (!this.routeCAtmosphere) return null;
    this.routeCAtmosphere.setRegionFogPreset(presetId);
    if (this.routeCAtmosphere.regionPreset !== 'subterranean_mist') {
      this._routeCSurfaceRegionPreset = this.routeCAtmosphere.regionPreset;
    }
    return this.routeCAtmosphere.regionPreset;
  }

  /**
   * Exposes the shared Route C 3-tier analytic height fog uniform block for world/water shaders.
   */
  getRouteCFogUniforms() {
    return this.routeCAtmosphere ? this.routeCAtmosphere.getFogUniforms() : null;
  }

  /**
   * Synchronizes ShaderQuality tier (`LOW` / `MEDIUM` / `HIGH`) on Route C height fog & GPU weather.
   */
  setRouteCQualityTier(tier) {
    if (!this.routeCAtmosphere) return null;
    const canonical = normalizeShaderQualityTier(tier);
    this.routeCAtmosphere.setQualityTier(canonical);
    return canonical;
  }

  _updateRouteCAtmosphere(clampedDt) {
    if (!this.routeCAtmosphere) return null;
    const activeScene = this.sceneRenderer?.scene || this.scene || null;
    if (
      activeScene &&
      !this.routeCAtmosphere._disposed &&
      this.routeCAtmosphere.root &&
      !this.routeCAtmosphere.root.parent &&
      typeof activeScene.add === 'function'
    ) {
      activeScene.add(this.routeCAtmosphere.root);
    }

    const sf = this.surfaceFrame;
    if (sf) {
      const wx = THREE.MathUtils.clamp(sf.wind.x, -30, 30);
      const wz = THREE.MathUtils.clamp(sf.wind.z, -30, 30);
      this._routeCWindVecScratch.set(wx, 0.0, wz);
    } else {
      const windDir = this.calendar?._windDirectionXZ;
      const rawWindSpeed =
        typeof this.calendar?.getWindSpeedMps === 'function'
          ? this.calendar.getWindSpeedMps()
          : 1.0;
      const windSpeed = Number.isFinite(rawWindSpeed) ? rawWindSpeed : 1.0;
      const wx = (Number.isFinite(windDir?.x) ? windDir.x : 0.866) * windSpeed;
      const wz = (Number.isFinite(windDir?.z) ? windDir.z : 0.5) * windSpeed;
      this._routeCWindVecScratch.set(wx, 0.0, wz);
    }

    const rawFogScale = Number.isFinite(this._lastComputedFogDensity)
      ? this._lastComputedFogDensity / 0.00064
      : 1.0;
    const fogDensityScale = THREE.MathUtils.clamp(rawFogScale, 0.35, sf ? 3.0 : 2.5);
    const cloudCover = Number.isFinite(this._skyDomeUpdateState?.cloudCover)
      ? THREE.MathUtils.clamp(this._skyDomeUpdateState.cloudCover, 0.0, 1.0)
      : 0.25;
    let weatherIntensity = Number.isFinite(this.calendar?.weatherIntensity)
      ? THREE.MathUtils.clamp(this.calendar.weatherIntensity, 0.0, 1.0)
      : 1.0;
    if (sf) {
      if (this.routeCAtmosphere.weatherMode === WEATHER_PARTICLE_MODES.RAIN) {
        weatherIntensity = sf.rain01;
      } else if (this.routeCAtmosphere.weatherMode === WEATHER_PARTICLE_MODES.NONE) {
        weatherIntensity = 0.0;
      }
    }

    return this.routeCAtmosphere.update(sf ? 0 : clampedDt, sf ? sf.seconds : undefined, {
      focusPos: this._focusPos,
      windVec: this._routeCWindVecScratch,
      sunDir: sf ? this._trueSolarDir : this._curSunDir,
      sunColor: this._curSunColor,
      cloudCover,
      fogDensityScale,
      weatherIntensity,
    });
  }

  /**
   * V18 Real-Time 3-Shichen Weather Forecast Queue (`getUpcomingWeatherForecast(hoursAhead)`).
   * Predicts the next 3 shichen (future 3 double-hour periods) weather evolution for HUD display.
   */
  getUpcomingWeatherForecast(hoursAhead = 6) {
    return this.calendar.getUpcomingWeatherForecast(hoursAhead, this.timeOfDayHours);
  }

  cycleWeather(options = {}) {
    const nextWeather = this.calendar.cycleWeather(options);
    this.weatherKind = nextWeather;
    this._syncRouteCWeatherMode(nextWeather);
    this._applyAtmosphereForHours(this.timeOfDayHours);
    return nextWeather;
  }

  cycleTimePreset() {
    if (this.isWorldClockBound()) {
      this._syncFromBoundWorldClock({ immediate: false });
      return this.activePreset;
    }
    const idx = TIME_OF_DAY_PRESETS.indexOf(this.activePreset);
    const nextPreset = TIME_OF_DAY_PRESETS[(idx + 1) % TIME_OF_DAY_PRESETS.length];
    this.setTimeOfDay(nextPreset, false);
    return nextPreset;
  }

  triggerLightningBolt(intensity = 1.0) {
    const flash = this.calendar.triggerLightningBolt(intensity);
    this._applyAtmosphereForHours(this.timeOfDayHours);
    return flash;
  }

  setThunderCallback(callback) {
    this.calendar.setThunderCallback(callback);
  }

  getActiveGameplayModifiers(context = {}) {
    return this.calendar.getActiveGameplayModifiers(context);
  }

  evaluateWeatherGameplayCoupling(context = {}) {
    return this.calendar.evaluateWeatherGameplayCoupling(context);
  }

  resolveSpellWeatherCoupling(spellSpec = {}, context = {}) {
    return this.calendar.resolveSpellWeatherCoupling(spellSpec, context);
  }

  activateWeatherDispelArtifact(itemIdOrName, worldPos = this._focusPos, options = {}) {
    const res = this.calendar.activateWeatherDispelArtifact(itemIdOrName, worldPos, options);
    this._applyAtmosphereForHours(this.timeOfDayHours);
    return res;
  }

  clearWeatherDispelZones() {
    const removed = this.calendar.clearWeatherDispelZones();
    this._applyAtmosphereForHours(this.timeOfDayHours);
    return removed;
  }

  queryLocalDispelStatus(worldPos = this._focusPos) {
    return this.calendar.queryLocalDispelStatus(worldPos);
  }

  registerRoofShelterVolumes(volumes, options = {}) {
    return registerRoofShelterVolumes(volumes, options);
  }

  unregisterRoofShelterVolumes(sourceIdOrVolumeId) {
    return unregisterRoofShelterVolumes(sourceIdOrVolumeId);
  }

  clearRoofShelterVolumes(sourceId = null) {
    return clearRoofShelterVolumes(sourceId);
  }

  isPositionShelteredFromPrecipitation(xOrPos, y = undefined, z = undefined, options = {}) {
    return isPositionShelteredFromPrecipitation(xOrPos, y, z, options);
  }

  findNearestRoofShelterVolume(worldPos = this._focusPos, maxRadiusM = 64.0, options = {}) {
    return findNearestRoofShelterVolume(worldPos, maxRadiusM, options);
  }

  findNearestPrecipitationShelterForNpc(worldPos = this._focusPos, maxRadiusM = 64.0, options = {}) {
    return findNearestRoofShelterVolume(worldPos, maxRadiusM, options);
  }

  registerV19SpecializedAndMaritimeShelters(payload = {}, options = {}) {
    return registerV19SpecializedAndMaritimeShelters(payload, options);
  }

  updateMaritimeShipCabinShelterPose(vesselId, shipPose = {}) {
    return updateMaritimeShipCabinShelterPose(vesselId, shipPose);
  }

  getRoofShelterRegistrySnapshot() {
    return getRoofShelterRegistrySnapshot();
  }

  verifyDoubleRainbowContinuity() {
    return this.volumetricCurtain.verifyDoubleRainbowContinuity();
  }

  getDoubleRainbowOpticalTelemetry() {
    const arc = this.volumetricCurtain?.doubleRainbowArc;
    const optical = arc?.lastAntiSolarState || this.skyAuroraDome?.getOpticalAntiSolarState?.() || null;
    return {
      visible: Boolean(this.volumetricCurtain?.rainbowArchMesh?.visible),
      currentOpacity: Number((arc?.currentOpacity ?? 0).toFixed(4)),
      targetOpacity: Number((arc?.targetOpacity ?? 0).toFixed(4)),
      activeRainbowCount: this.volumetricCurtain?.activeRainbowCount ?? 0,
      optical,
    };
  }

  setWindDirection(dx, dz) {
    return this.calendar.setWindDirection(dx, dz);
  }

  getWindDirection() {
    return this.calendar.getWindDirection();
  }

  getCelestialWheelOptions() {
    return this.calendar.getCelestialWheelOptions();
  }

  getHudWeatherSnapshot() {
    const st = this.getState();
    return {
      weatherId: st.v18WeatherId,
      v18WeatherId: st.v18WeatherId,
      currentWeather: st.currentWeather,
      currentWeatherId: st.v18WeatherId,
      weatherAliasId: st.weatherAliasId,
      weatherNameZh: st.weatherNameZh,
      currentWeatherNameZh: st.currentWeatherNameZh,
      shortWeatherNameZh: st.shortWeatherNameZh,
      seasonId: st.season,
      seasonNameZh: st.seasonNameZh,
      weatherIntensity: st.weatherIntensity,
      wetness: st.wetness,
      snowAccumulation: st.snowAccumulation,
      activeParticles: st.activeParticles,
      activeSplashCount: this.volumetricCurtain.activeSplashCount,
      activeRainbowCount: this.volumetricCurtain.activeRainbowCount,
      postRainSunbreakTimer: st.postRainSunbreakTimer,
      culledShelteredParticleCount: this.volumetricCurtain.culledShelteredParticleCount,
      culledShelteredSplashCount: this.volumetricCurtain.culledShelteredSplashCount,
    };
  }

  getState() {
    if (this.isWorldClockBound()) {
      this._syncFromBoundWorldClock({ immediate: true });
    }
    const h = wrapHours(this.timeOfDayHours);
    const roundedHours = Number(h.toFixed(3));
    const isNight = this.surfaceFrame ? this.surfaceFrame.sunDirection.y < 0 : (h >= 20.5 || h <= 5.0);
    const isDuskOrNight = this.surfaceFrame ? this.surfaceFrame.sunDirection.y < 0.14 : (h >= 18.2 || h <= 5.5);
    const calState = this._internalCalendar.getCalendarState();
    const boundView = this._boundWorldClock
      ? projectCalendarViewFromClock(this._boundWorldClock)
      : null;
    const effectiveSeason = boundView ? boundView.season : calState.season;
    const effectiveSeasonNameZh =
      SEASON_DEFINITIONS[effectiveSeason]?.nameZh || calState.seasonNameZh;
    const regSnap = this._regionalBlender.getSnapshot();
    const stateObj = {
      preset: this.activePreset,
      timeOfDayHours: roundedHours,
      targetHours: Number(wrapHours(this.targetHours).toFixed(3)),
      formattedTime: formatClockHours(h),
      phase: boundView ? boundView.phase : resolveDayPhase(Math.floor(h * 3600)),
      worldClockBound: Boolean(boundView),
      weather: this.weatherKind,
      weatherId: calState.v18WeatherId,
      canonicalWeather: calState.weather,
      v18WeatherId: calState.v18WeatherId,
      currentWeather: calState.v18WeatherId,
      currentWeatherId: calState.v18WeatherId,
      weatherAliasId: calState.weatherAliasId,
      weatherIntensity: calState.weatherIntensity,
      weatherNameZh: calState.weatherNameZh,
      currentWeatherNameZh: calState.currentWeatherNameZh,
      shortWeatherNameZh: calState.shortWeatherNameZh,
      season: effectiveSeason,
      seasonNameZh: effectiveSeasonNameZh,
      day: boundView ? boundView.day : Math.floor(calState.totalDaysElapsed),
      year: boundView ? boundView.year : calState.year,
      dayOfYear: boundView ? boundView.dayOfYear : calState.dayOfYear,
      dayOfSeason: boundView ? boundView.dayOfSeason : calState.dayOfSeason,
      snowAccumulation: calState.snowAccumulation,
      wetnessGloss: calState.wetnessGloss,
      wetness: calState.wetnessGloss,
      frostRimIntensity: calState.frostRimIntensity,
      sakuraBloomRatio: calState.sakuraBloomRatio,
      manaSporeGlow: calState.manaSporeGlow,
      eclipseCrimsonTint: calState.eclipseCrimsonTint,
      rainbowArcStrength: calState.rainbowArcStrength,
      postRainSunbreakTimer: calState.postRainSunbreakTimer,
      isOvercastCloudy: calState.isOvercastCloudy,
      godRayIntensity: calState.godRayIntensity,
      lightningFlash: calState.lightningFlash,
      lightningFlashIntensity: calState.lightningFlash,
      windSpeedMps: calState.windSpeedMps,
      auroraIntensity: Number(this._auroraStrength.toFixed(3)),
      seasonWeights: boundView ? boundView.seasonWeights : calState.seasonWeights,
      resolvedParticleMode: this._resolvedParticleMode,
      activeParticles: this.activeInstanceCount,
      totalActiveCurtainInstances: this.volumetricCurtain.totalActiveInstances,
      maxParticles: this.maxInstances,
      isNight,
      isDuskOrNight,
      daylightFactor: Number(this._daylightFactor.toFixed(3)),
      lightingContrastMode: this.lightingContrastMode,
      renderDistanceViewMeters: this.renderDistanceViewMeters,
      renderDistanceChunks: Math.round(this.renderDistanceViewMeters / 16),
      keyToFillRatio: Number(this.getKeyToFillRatio().toFixed(3)),
      sunIntensity: Number(this._lastSunIntensity.toFixed(4)),
      ambientIntensity: Number(this._lastAmbientIntensity.toFixed(4)),
      hemiIntensity: Number(this._lastHemiIntensity.toFixed(4)),
      rimIntensity: Number(this._lastRimIntensity.toFixed(4)),
      fogDensity: Number(this._lastComputedFogDensity.toFixed(6)),
      fogColorHex: `#${this._curFogColor.getHexString()}`,
      zenithSkyHex: `#${this._curZenithSky.getHexString()}`,
      horizonHazeHeight: Number(this._skyDomeUpdateState.horizonHazeHeight.toFixed(4)),
      mieGlowStrength: Number(this._skyDomeUpdateState.mieGlowStrength.toFixed(4)),
      exposure: Number(this._lastComputedExposure.toFixed(4)),
      regionalProfileId: regSnap.profileId,
      regionalFactionId: this._lastResolvedFactionId,
      regionalWeight: regSnap.weight,
      regionalTargetWeight: regSnap.targetWeight,
      hostileGloomMix: Number(this._skyDomeUpdateState.hostileGloomMix.toFixed(4)),
      lastFocusJumpMeters: Number(this._lastFocusJumpMeters.toFixed(2)),
      subterraneanStratumFloor: this.volumetricCurtain._subterraneanFloorIndex || 0,
      subterraneanParticleProfileId:
        this.volumetricCurtain._subterraneanFloorIndex >= 1
          ? SUBTERRANEAN_STRATUM_PARTICLE_PROFILES_V18[this.volumetricCurtain._subterraneanFloorIndex]?.id || null
          : null,
    };
    Object.defineProperty(stateObj, 'hourOfDay', {
      value: roundedHours,
      writable: false,
      enumerable: true,
      configurable: false,
    });
    return stateObj;
  }

  update(dt, focusPos) {
    if (this._disposed) return;
    if (this.surfaceFrame !== null) {
      const prevX = this._prevFocusXZ.x;
      const prevZ = this._prevFocusXZ.z;
      this._extractFocusPos(focusPos);
      let teleportJumpDetected = false;
      if (Number.isFinite(prevX) && Number.isFinite(prevZ)) {
        const jumpM = Math.hypot(this._focusPos.x - prevX, this._focusPos.z - prevZ);
        this._lastFocusJumpMeters = jumpM;
        if (jumpM > TELEPORT_ATMOSPHERE_SNAP_DISTANCE_M) {
          teleportJumpDetected = true;
          this._pendingTeleportSnapFrames = Math.max(this._pendingTeleportSnapFrames, 2);
        }
      }
      this._prevFocusXZ.x = this._focusPos.x;
      this._prevFocusXZ.z = this._focusPos.z;
      if (this.isWorldClockBound()) {
        this._syncFromBoundWorldClock({ immediate: false });
      }
      this._elapsedSec = this.surfaceFrame.seconds;
      if (teleportJumpDetected) {
        this._snapRegionalBlenderImmediate();
      }
      if (this.sceneRenderer?.scene) {
        this.scene = this.sceneRenderer.scene;
        this.volumetricCurtain.attachToScene(this.sceneRenderer.scene);
        this.skyAuroraDome?.attachToScene(this.sceneRenderer.scene);
      }
      this._updateRouteCAtmosphere(0);
      if (teleportJumpDetected || this._lastCurtainSurfaceFrame !== this.surfaceFrame) {
        this._applyAtmosphereForHours(this.timeOfDayHours);
        if (teleportJumpDetected && this._lastFocusJumpMeters > TELEPORT_CURTAIN_PRIME_DISTANCE_M) {
          const camObj = this.camera || this.sceneRenderer?.camera || null;
          this._syncParticlesImmediate(camObj?.position || this._focusPos, null);
        }
      }
      return;
    }

    const clampedDt = Math.min(0.1, Math.max(0.0001, Number(dt) || 1 / 60));
    this._elapsedSec += clampedDt;
    if (this._emissiveScanCooldown > 0) {
      this._emissiveScanCooldown = Math.max(0, this._emissiveScanCooldown - clampedDt);
    }

    const prevX = this._prevFocusXZ.x;
    const prevZ = this._prevFocusXZ.z;
    this._extractFocusPos(focusPos);
    let teleportJumpDetected = false;
    if (Number.isFinite(prevX) && Number.isFinite(prevZ)) {
      const jumpM = Math.hypot(this._focusPos.x - prevX, this._focusPos.z - prevZ);
      this._lastFocusJumpMeters = jumpM;
      if (jumpM > TELEPORT_ATMOSPHERE_SNAP_DISTANCE_M) {
        teleportJumpDetected = true;
        this._pendingTeleportSnapFrames = Math.max(this._pendingTeleportSnapFrames, 2);
      }
    }
    this._prevFocusXZ.x = this._focusPos.x;
    this._prevFocusXZ.z = this._focusPos.z;

    if (this.isWorldClockBound()) {
      this._syncFromBoundWorldClock({ immediate: false });
    } else {
      const hourDiff = shortestHourDelta(this.timeOfDayHours, this.targetHours);
      if (Math.abs(hourDiff) > 0.0005) {
        const alpha = 1 - Math.exp(-this.timeTransitionSpeed * clampedDt);
        const step = THREE.MathUtils.clamp(hourDiff * alpha * 1.8, -9.5 * clampedDt, 9.5 * clampedDt);
        this.timeOfDayHours = wrapHours(this.timeOfDayHours + step);
      } else {
        this.timeOfDayHours = this.targetHours;
      }
    }

    this._internalCalendar.update(clampedDt);
    if (teleportJumpDetected) {
      this._snapRegionalBlenderImmediate();
    } else {
      this._regionalBlender.update(clampedDt);
    }

    const regW = this._regionalBlender.weight;
    const rLive = this._regionalBlender.live;
    const eclipseGloom = this.calendar.eclipseCrimsonTint * 0.72;
    const activeGloom = THREE.MathUtils.clamp(
      Math.max(regW * (rLive.hostileGloomMix ?? 0), eclipseGloom),
      0.0,
      1.0
    );
    setVoxelLightingAndMaterialParams({ hostileSurfaceGloom: activeGloom });
    if (regW > 0.01 && (rLive.snowFloor > 0 || rLive.frostFloor > 0 || rLive.wetnessFloor > 0)) {
      syncGlobalSeasonShaderUniforms({
        snowAccumulation: Math.max(this.calendar.snowAccumulation, regW * rLive.snowFloor),
        frostRimIntensity: Math.max(this.calendar.frostRimIntensity, regW * rLive.frostFloor),
        wetnessGloss: Math.max(this.calendar.wetnessGloss, regW * rLive.wetnessFloor),
      });
    }

    this._applyAtmosphereForHours(this.timeOfDayHours);

    const camObj = this.camera || this.sceneRenderer?.camera || null;
    if (camObj) this.volumetricCurtain.camera = camObj;
    const curtainAnchor = camObj?.position || this._focusPos;
    const subState = this.volumetricCurtain.getSubterraneanStratumParticleMode();

    if (this.sceneRenderer?.scene) {
      this.scene = this.sceneRenderer.scene;
      this.volumetricCurtain.attachToScene(this.sceneRenderer.scene);
      this.skyAuroraDome.attachToScene(this.sceneRenderer.scene);
    }

    this._updateRouteCAtmosphere(clampedDt);

    if (teleportJumpDetected && this._lastFocusJumpMeters > TELEPORT_CURTAIN_PRIME_DISTANCE_M) {
      this._syncParticlesImmediate(curtainAnchor, null);
      return;
    }

    if (subState.active) {
      this._resolvedParticleMode = subState.profile.id;
      this.volumetricCurtain.update(clampedDt, curtainAnchor, {
        subterraneanFloor: subState.floorIndex,
        cameraPos: curtainAnchor,
        daylightFactor: this._daylightFactor,
      });
      this.activeInstanceCount = this.volumetricCurtain.activeInstanceCount;
      return;
    }

    const { mode, overrideCount } = this._resolveParticleModeAndOverride();
    this._resolvedParticleMode = mode;
    this.volumetricCurtain.update(clampedDt, curtainAnchor, {
      mode,
      weatherIntensity: this.calendar.weatherIntensity,
      season: this.calendar.currentSeason,
      overrideCount,
      daylightFactor: this._daylightFactor,
      lightningFlash: this.calendar.lightningFlash,
      lightningStrikeCount: this.calendar.lightningStrikeCount,
      boltAzimuthSign: this.calendar._boltAzimuthSign,
      rainbowArcStrength: this.calendar.rainbowArcStrength,
      calendarWeather: this.calendar.currentWeather,
      postRainSunbreakTimer: this.calendar.postRainSunbreakTimer,
      isOvercastCloudy: this.calendar._isOvercastCloudy,
      cloudCover: this._skyDomeUpdateState.cloudCover,
      fogDensity: this._lastComputedFogDensity,
      godRayIntensity: this.calendar.godRayIntensity,
      windDirectionXZ: this.calendar._windDirectionXZ,
      windSpeedMps: this.calendar.getWindSpeedMps(),
      skyDome: this.skyAuroraDome,
      isNight: this._isNightHours,
      sunOffset: this._curSunOffset,
      sunDir: this._curSunDir,
      trueSolarDir: this._trueSolarDir,
      sunColor: this._curSunColor,
      skyShadowColor: this._curHemiSky,
      fogColor: this._curFogColor,
      groundY: this._focusPos.y - 1.5,
      waterLevelY: this._resolveLocalWaterLevelY(curtainAnchor),
      cameraPos: curtainAnchor,
    });
    this.activeInstanceCount = this.volumetricCurtain.activeInstanceCount;
  }

  _resolveLocalWaterLevelY(pos) {
    if (typeof this.waterLevelSampler === 'function') {
      const sampled = Number(this.waterLevelSampler(pos?.x ?? 0, pos?.z ?? 0));
      if (Number.isFinite(sampled)) return sampled;
    }
    const px = Number(pos?.x ?? this._focusPos?.x ?? 0) || 0;
    const pz = Number(pos?.z ?? this._focusPos?.z ?? 0) || 0;
    return pz > 340 || px < -980 ? 3.8 : 2.0;
  }

  _extractFocusPos(focusPos) {
    if (focusPos) {
      if (Array.isArray(focusPos)) {
        this._focusPos.set(focusPos[0] || 0, focusPos[1] ?? 6, focusPos[2] || 0);
        return;
      }
      if (typeof focusPos.x === 'number') {
        this._focusPos.set(focusPos.x, focusPos.y ?? 6, focusPos.z ?? 0);
        return;
      }
    }
    const camTarget = this.sceneRenderer?.cameraController?.currentTarget;
    if (camTarget) {
      this._focusPos.copy(camTarget);
      return;
    }
    const camPos = (this.camera || this.sceneRenderer?.camera)?.position;
    if (camPos) {
      this._focusPos.copy(camPos);
    }
  }

  _sampleKeyframes(hours) {
    const h = wrapHours(hours);
    const count = SKY_KEYFRAMES.length;

    let idxA = count - 1;
    let idxB = 0;
    for (let i = 0; i < count; i++) {
      if (h >= SKY_KEYFRAMES[i].hour) {
        idxA = i;
        idxB = (i + 1) % count;
      }
    }

    const kfA = SKY_KEYFRAMES[idxA];
    const kfB = SKY_KEYFRAMES[idxB];
    let span = kfB.hour - kfA.hour;
    if (span <= 0) span += 24;

    let elapsed = h - kfA.hour;
    if (elapsed < 0) elapsed += 24;

    const t = smoothstep01(span > 0.0001 ? elapsed / span : 0);
    return { kfA, kfB, t };
  }

  _syncOutdoorEmissiveWarmth(scene, warmthFactor) {
    if (!scene || typeof scene.traverse !== 'function') return;

    const childCount = Array.isArray(scene.children) ? scene.children.length : 0;
    if (childCount !== this._lastSceneChildCount && this._emissiveScanCooldown <= 0) {
      this._lastSceneChildCount = childCount;
      this._emissiveScanCooldown = 0.6;
      this._cachedOutdoorEmissiveMats.length = 0;
      const seen = new Set();

      const walk = (node) => {
        if (!node) return;
        if (
          node.name === 'IsolatedDeepwellLabyrinthInstanceRoot' ||
          node.name === 'atmosphere_microvoxel_weather' ||
          node.name === 'atmosphere_celestial_sky_aurora_dome'
        ) {
          return;
        }
        const mat = node.material;
        if (mat && !Array.isArray(mat)) {
          if (
            mat.isShaderMaterial &&
            mat.uniforms?.uPeakHdr &&
            mat.uniforms?.uTint?.value?.isColor &&
            !seen.has(mat)
          ) {
            seen.add(mat);
            this._cachedOutdoorEmissiveMats.push(mat);
          }
        }
        const kids = node.children;
        if (Array.isArray(kids)) {
          for (let i = 0; i < kids.length; i++) {
            walk(kids[i]);
          }
        }
      };

      walk(scene);
    }

    if (this._cachedOutdoorEmissiveMats.length === 0) return;

    const w = THREE.MathUtils.clamp(warmthFactor, 0.0, 1.0);
    const targetPeakHdr = THREE.MathUtils.lerp(1.16, 1.38, w);
    this._emissiveWorkTint
      .copy(this._emissiveDayTint)
      .lerp(this._emissiveHearthTint, w)
      .multiplyScalar(1.0 + w * 0.08);

    for (let i = 0; i < this._cachedOutdoorEmissiveMats.length; i++) {
      const mat = this._cachedOutdoorEmissiveMats[i];
      if (mat?.uniforms?.uPeakHdr) {
        mat.uniforms.uPeakHdr.value = targetPeakHdr;
      }
      if (mat?.uniforms?.uTint?.value?.isColor) {
        mat.uniforms.uTint.value.copy(this._emissiveWorkTint);
      }
    }
  }

  _applyAtmosphereForHours(hours) {
    if (this._disposed || !this.skyAuroraDome) return;
    const sf = this.surfaceFrame;
    const sfSunY = sf ? THREE.MathUtils.clamp(sf.sunDirection.y, -1.0, 1.0) : 0.0;
    const sfRainT = sf ? THREE.MathUtils.clamp(sf.rain01, 0.0, 1.0) : 0.0;
    const sampleHour = sf
      ? 12.0 - (Math.acos(sfSunY) / Math.PI) * 12.0
      : hours;
    const { kfA, kfB, t } = this._sampleKeyframes(sampleHour);

    this._curSunColor.copy(kfA.sunColor).lerp(kfB.sunColor, t);
    let sunIntensity = THREE.MathUtils.lerp(kfA.sunIntensity, kfB.sunIntensity, t);
    this._curSunOffset.copy(kfA.sunOffset).lerp(kfB.sunOffset, t);

    this._curAmbientColor.copy(kfA.ambientColor).lerp(kfB.ambientColor, t);
    let ambientIntensity = THREE.MathUtils.lerp(kfA.ambientIntensity, kfB.ambientIntensity, t);

    this._curHemiSky.copy(kfA.hemiSky).lerp(kfB.hemiSky, t);
    this._curHemiGround.copy(kfA.hemiGround).lerp(kfB.hemiGround, t);
    let hemiIntensity = THREE.MathUtils.lerp(kfA.hemiIntensity, kfB.hemiIntensity, t);

    this._curRimColor.copy(kfA.rimColor).lerp(kfB.rimColor, t);
    let rimIntensity = THREE.MathUtils.lerp(kfA.rimIntensity, kfB.rimIntensity, t);
    this._curRimPos.copy(kfA.rimPos).lerp(kfB.rimPos, t);

    this._curBgColor.copy(kfA.bgColor).lerp(kfB.bgColor, t);
    this._curFogColor.copy(kfA.fogColor).lerp(kfB.fogColor, t);
    this._curZenithSky.copy(kfA.zenithSky).lerp(kfB.zenithSky, t);
    this._curMidSky.copy(kfA.midSky).lerp(kfB.midSky, t);
    this._curMieTintColor.copy(kfA.mieTint).lerp(kfB.mieTint, t);

    let fogDensity48 = THREE.MathUtils.lerp(kfA.fogDensity, kfB.fogDensity, t);
    let bloomStrength = THREE.MathUtils.lerp(kfA.bloomStrength, kfB.bloomStrength, t);
    let exposure = THREE.MathUtils.lerp(kfA.exposure, kfB.exposure, t);
    this._daylightFactor = THREE.MathUtils.lerp(kfA.daylightFactor, kfB.daylightFactor, t);
    this._twilightFactor = THREE.MathUtils.lerp(kfA.twilightFactor, kfB.twilightFactor, t);
    const baseAuroraFactor = THREE.MathUtils.lerp(kfA.auroraFactor, kfB.auroraFactor, t);

    // 1. High-Contrast Four-Season Chromatic Nuance
    const sProf = sampleBlendedSeasonalProfile(this.calendar.seasonWeights, this._seasonalProfile);
    if (sf) {
      this._daylightFactor = THREE.MathUtils.lerp(0.24, 1.0, THREE.MathUtils.smoothstep(sfSunY, -0.18, 0.34));
      this._twilightFactor = Math.exp(-Math.pow((sfSunY - 0.02) / 0.14, 2));
    }
    const dayWeight = THREE.MathUtils.clamp((this._daylightFactor - 0.16) / 0.78, 0.18, 1.0);
    const trueNightFactor = sf
      ? 1.0 - THREE.MathUtils.smoothstep(sfSunY, -0.20, 0.08)
      : THREE.MathUtils.clamp(1.0 - (this._daylightFactor - 0.24) / 0.56, 0.0, 1.0);

    this._curSunColor.lerp(sProf.sunTint, sProf.sunTintStrength * 0.30 * (0.35 + 0.65 * dayWeight));
    this._curSunOffset.y *= THREE.MathUtils.lerp(1.0, sProf.sunElevationScale, dayWeight);
    sunIntensity *= THREE.MathUtils.lerp(1.0, sProf.sunIntensityScale, 0.52 * dayWeight);

    this._curHemiSky.lerp(sProf.skyTint, sProf.skyTintStrength * 0.22 * dayWeight);
    this._curHemiGround.lerp(sProf.groundBounce, sProf.groundTintStrength * 0.10 * dayWeight);
    hemiIntensity *= THREE.MathUtils.lerp(1.0, sProf.hemiIntensityScale, 0.55 * dayWeight + 0.20);
    ambientIntensity *= THREE.MathUtils.lerp(1.0, sProf.ambientIntensityScale, 0.55 * dayWeight + 0.25);

    this._curRimColor.lerp(sProf.rimTint, sProf.rimTintStrength * 0.20 * dayWeight);
    rimIntensity *= THREE.MathUtils.lerp(1.0, sProf.rimIntensityScale, 0.32);

    this._curFogColor.lerp(sProf.fogTint, sProf.fogTintStrength * 0.26 * dayWeight);
    this._curBgColor.lerp(sProf.fogTint, sProf.fogTintStrength * 0.24 * dayWeight);
    this._curMidSky.lerp(sProf.skyTint, sProf.skyTintStrength * dayWeight * 0.30);
    this._curZenithSky.lerp(sProf.skyTint, sProf.skyTintStrength * dayWeight * 0.16);
    this._curMieTintColor.lerp(sProf.sunTint, sProf.sunTintStrength * 0.32 * dayWeight);
    fogDensity48 *= THREE.MathUtils.lerp(1.0, sProf.fogDensityScale, 0.42);
    exposure += sProf.exposureDelta * 0.60 * dayWeight;

    const snowAmt = this.calendar.snowAccumulation;
    if (snowAmt > 0.04) {
      const snowSlateMix = Math.min(0.18, snowAmt * 0.18);
      this._curHemiGround.lerp(this._snowGroundBounceColor, snowSlateMix);
      ambientIntensity *= 1.0 - snowAmt * 0.06;
    }

    // 2. Dynamic V18 Weather & Isekai Phenomena Atmospheric Modifiers
    const activeWeather = this.calendar.currentWeather;
    const v18Id = this.calendar.v18WeatherId;
    const wDef = WEATHER_DEFINITIONS[activeWeather] || WEATHER_DEFINITIONS.clear;
    let cloudCover = THREE.MathUtils.clamp(wDef.cloudCover ?? 0.14, 0.0, 1.0);
    const wAmbientMult = wDef.ambientMultiplier ?? wDef.hemiMultiplier * 0.92;

    const minSunFloor = THREE.MathUtils.lerp(0.56, 0.44, trueNightFactor);
    const minHemiFloor = THREE.MathUtils.lerp(0.19, 0.068, trueNightFactor);
    const minAmbientFloor = THREE.MathUtils.lerp(0.232, 0.042, trueNightFactor);

    sunIntensity = THREE.MathUtils.clamp(sunIntensity * wDef.sunMultiplier, minSunFloor, 2.90);
    hemiIntensity = THREE.MathUtils.clamp(hemiIntensity * wDef.hemiMultiplier, minHemiFloor, 0.38);
    ambientIntensity = THREE.MathUtils.clamp(
      ambientIntensity * Math.max(0.84, wAmbientMult),
      minAmbientFloor,
      0.275
    );
    rimIntensity = THREE.MathUtils.clamp(
      rimIntensity * (wDef.rimMultiplier ?? 1.0),
      0.065,
      0.28
    );

    const weatherFogScale = THREE.MathUtils.clamp(
      1.0 + (wDef.fogDensityDelta / 0.0050) * 0.75,
      0.92,
      2.35
    );
    fogDensity48 = THREE.MathUtils.clamp(fogDensity48 * weatherFogScale, 0.00046, 0.0022);
    if (sf) {
      const cloudTarget = cloudCover >= 0.92 ? 0.98 : 0.96;
      cloudCover = THREE.MathUtils.clamp(THREE.MathUtils.lerp(cloudCover, cloudTarget, sfRainT), 0.0, 1.0);
      const rainSunScale = THREE.MathUtils.lerp(1.0, 0.56, sfRainT);
      const elevSunScale = THREE.MathUtils.lerp(0.45, 1.0, THREE.MathUtils.smoothstep(sfSunY, -0.22, 0.25));
      sunIntensity *= rainSunScale * elevSunScale;
      const rainFillScale = THREE.MathUtils.lerp(1.0, 0.78, sfRainT);
      hemiIntensity *= rainFillScale;
      ambientIntensity *= rainFillScale;
      fogDensity48 = THREE.MathUtils.clamp(
        fogDensity48 * THREE.MathUtils.lerp(1.0, 2.15, sfRainT),
        0.00046,
        0.0032
      );
      if (sfRainT > 0.001) {
        const slateScale = THREE.MathUtils.lerp(1.0, 0.28, trueNightFactor);
        this._rainSlateColorScratch.set('#516f8c').multiplyScalar(slateScale);
        this._curFogColor.lerp(this._rainSlateColorScratch, sfRainT * 0.32);
        this._curBgColor.copy(this._curFogColor);
        this._curMidSky.lerp(this._rainSlateColorScratch, sfRainT * 0.36);
        this._curZenithSky.lerp(this._rainSlateColorScratch, sfRainT * 0.28);
      }
    }
    bloomStrength = THREE.MathUtils.clamp(bloomStrength + wDef.bloomDelta * 0.58, 0.14, 0.30);

    if (activeWeather === 'blizzard' || v18Id === 'howling_alpine_blizzard') {
      this._weatherTintColor
        .copy(this._blizzardNightFogColor)
        .lerp(
          this._blizzardDayFogColor.set(wDef.fogTintHex),
          THREE.MathUtils.clamp((this._daylightFactor - 0.18) / 0.75, 0.08, 1.0)
        );
      this._curBgColor.lerp(this._weatherTintColor, wDef.fogTintBlend * 0.70);
      this._curFogColor.lerp(this._weatherTintColor, wDef.fogTintBlend * 0.70);
      this._curMidSky.lerp(this._weatherTintColor, wDef.fogTintBlend * 0.48);
      this._curRimColor.lerp(this._iceRimTintColor, 0.42);
    } else if (wDef.fogTintBlend > 0) {
      this._weatherTintColor.set(wDef.fogTintHex);
      const nightTintScale = THREE.MathUtils.lerp(1.0, 0.28, trueNightFactor);
      this._weatherTintColor.multiplyScalar(nightTintScale);
      const effectiveFogBlend = wDef.fogTintBlend * 0.64 * (0.45 + 0.55 * dayWeight);
      this._curBgColor.lerp(this._weatherTintColor, effectiveFogBlend);
      this._curFogColor.lerp(this._weatherTintColor, effectiveFogBlend);
      this._curMidSky.lerp(this._weatherTintColor, effectiveFogBlend * 0.55);
    }

    // V18 Isekai Phenomenon 11: Mana Aurora Spore Tide (cyan-amber magic sky rim & aurora resonance)
    const manaGlow = this.calendar.manaSporeGlow;
    if (manaGlow > 0.02) {
      this._curRimColor.lerp(this._manaSporeRimColor, Math.min(0.65, manaGlow * 0.55));
      rimIntensity = Math.max(rimIntensity, 0.15 + manaGlow * 0.14);
    }

    // V18 Isekai Phenomenon 12: Demon-Lord Eclipse Crimson-Copper Miasma Grading
    const eclipseTint = this.calendar.eclipseCrimsonTint;
    if (eclipseTint > 0.02) {
      this._curZenithSky.lerp(this._eclipseZenithColor, eclipseTint * 0.86);
      this._curMidSky.lerp(this._eclipseMidSkyColor, eclipseTint * 0.84);
      this._curFogColor.lerp(this._eclipseFogColor, eclipseTint * 0.82);
      this._curSunColor.lerp(this._eclipseSunColor, eclipseTint * 0.78);
      this._curRimColor.lerp(this._eclipseRimColor, eclipseTint * 0.85);
      this._curHostileCloudTint.lerp(this._eclipseFogColor, eclipseTint * 0.90);
      rimIntensity = Math.max(rimIntensity, 0.18 + eclipseTint * 0.34);
    }

    // Optically bridge _curFogColor with _curMidSky Rayleigh carrier
    this._horizonBridgeScratch
      .copy(this._curMidSky)
      .multiplyScalar(THREE.MathUtils.lerp(1.10, 0.98, trueNightFactor));
    this._curFogColor.lerp(this._horizonBridgeScratch, 0.22);
    this._curBgColor.copy(this._curFogColor);

    // 3. Apply Active Lighting Contrast Mode
    const cProf =
      LIGHTING_CONTRAST_PROFILES[this.lightingContrastMode] ||
      LIGHTING_CONTRAST_PROFILES.natural_high;
    sunIntensity *= cProf.sunScale;
    ambientIntensity *= cProf.ambientScale;
    hemiIntensity *= cProf.hemiScale;
    rimIntensity *= cProf.rimScale;
    exposure += cProf.exposureDelta;

    const weatherFloorRatio = Math.min(
      sProf.minKeyToFillFloor ?? 4.6,
      wDef.minKeyToFillRatio ?? 4.4
    );
    const minTargetKeyToFill =
      this.lightingContrastMode === 'soft'
        ? Math.max(3.0, cProf.targetKeyToFill)
        : this.lightingContrastMode === 'cinematic'
          ? Math.max(5.4, cProf.targetKeyToFill)
          : Math.max(4.2, weatherFloorRatio);

    const currentKeyNum = sunIntensity + 0.55 * rimIntensity;
    const currentFillDenom = ambientIntensity + 0.20 * hemiIntensity;
    const maxAllowedFillDenom = currentKeyNum / minTargetKeyToFill;
    if (currentFillDenom > maxAllowedFillDenom && currentFillDenom > 1e-5) {
      const fillDamp = maxAllowedFillDenom / currentFillDenom;
      ambientIntensity = Math.max(minAmbientFloor, ambientIntensity * fillDamp);
      hemiIntensity = Math.max(minHemiFloor, hemiIntensity * fillDamp);
    }

    if (this.sceneRenderer) {
      const pb = this.sceneRenderer._atmoPeacefulBaseline || {
        valid: true,
        sunIntensity: 2.48,
        ambientIntensity: 0.228,
        hemiIntensity: 0.30,
        rimIntensity: 0.13,
        exposure: 0.96,
        sunColor: new THREE.Color(),
        ambientColor: new THREE.Color(),
        hemiSkyColor: new THREE.Color(),
        hemiGroundColor: new THREE.Color(),
        rimColor: new THREE.Color(),
        rimPos: new THREE.Vector3(),
        fogColor: new THREE.Color(),
      };
      pb.valid = true;
      pb.sunIntensity = sunIntensity;
      pb.ambientIntensity = ambientIntensity;
      pb.hemiIntensity = hemiIntensity;
      pb.rimIntensity = rimIntensity;
      pb.exposure = exposure;
      pb.sunColor.copy(this._curSunColor);
      pb.ambientColor.copy(this._curAmbientColor);
      pb.hemiSkyColor.copy(this._curHemiSky);
      pb.hemiGroundColor.copy(this._curHemiGround);
      pb.rimColor.copy(this._curRimColor);
      pb.rimPos.copy(this._curRimPos);
      pb.fogColor.copy(this._curFogColor);
      this.sceneRenderer._atmoPeacefulBaseline = pb;
    }

    // 3B. Spatial Hostile Faction & Scenic Landform Grim Atmosphere Blending
    const regW = this._regionalBlender.weight;
    let activeHostileGloomMix = THREE.MathUtils.clamp(eclipseTint * 0.72, 0.0, 1.0);
    let regionalMieScale = 1.0;
    let regionalEmissiveFloor = eclipseTint * 0.82;

    if (regW > 1e-5) {
      const rLive = this._regionalBlender.live;
      const isHostile = rLive.hostileGloomMix > 0.05;
      activeHostileGloomMix = THREE.MathUtils.clamp(
        Math.max(activeHostileGloomMix, regW * rLive.hostileGloomMix),
        0.0,
        1.0
      );

      const skyDiurnalGate = isHostile ? 1.0 : 0.24 + 0.76 * dayWeight;
      const nightSkyLumScale = isHostile
        ? THREE.MathUtils.lerp(1.0, 0.72, trueNightFactor)
        : THREE.MathUtils.lerp(1.0, 0.25, trueNightFactor);

      this._regSkyColorScratch.copy(rLive.zenithColor).multiplyScalar(nightSkyLumScale);
      this._curZenithSky.lerp(this._regSkyColorScratch, regW * rLive.skyOverrideStrength * skyDiurnalGate);

      this._regSkyColorScratch.copy(rLive.midSkyColor).multiplyScalar(nightSkyLumScale);
      this._curMidSky.lerp(this._regSkyColorScratch, regW * rLive.skyOverrideStrength * skyDiurnalGate);

      this._regSkyColorScratch.copy(rLive.horizonFogColor).multiplyScalar(nightSkyLumScale);
      this._curFogColor.lerp(this._regSkyColorScratch, regW * rLive.fogOverrideStrength * skyDiurnalGate);
      this._curBgColor.copy(this._curFogColor);

      this._curHostileCloudTint.copy(rLive.hostileCloudTint).multiplyScalar(nightSkyLumScale);

      const activeProfId = this._regionalBlender.activeProfileId || this._regionalBlender.targetProfileId;
      const dramaSpec = HOSTILE_PROFILE_DARK_DRAMA_TARGETS[activeProfId] || null;

      if (isHostile && dramaSpec) {
        this._regSkyColorScratch.set(dramaSpec.sunColorHex);
        this._curSunColor.lerp(this._regSkyColorScratch, regW * 0.92);

        this._regSkyColorScratch.set(dramaSpec.ambientColorHex);
        this._curAmbientColor.lerp(this._regSkyColorScratch, regW * 0.92);

        this._regSkyColorScratch.set(dramaSpec.hemiSkyColorHex);
        this._curHemiSky.lerp(this._regSkyColorScratch, regW * 0.90);

        this._regSkyColorScratch.set(dramaSpec.hemiGroundColorHex);
        this._curHemiGround.lerp(this._regSkyColorScratch, regW * 0.90);

        this._regSkyColorScratch.set(dramaSpec.rimColorHex);
        this._curRimColor.lerp(this._regSkyColorScratch, regW * 0.95);
        this._curMieTintColor.lerp(rLive.mieTintColor, regW * rLive.sunColorStrength);

        sunIntensity = THREE.MathUtils.lerp(sunIntensity, dramaSpec.sunTargetIntensity, regW);
        ambientIntensity = THREE.MathUtils.lerp(ambientIntensity, dramaSpec.ambientTargetIntensity, regW);
        hemiIntensity = THREE.MathUtils.lerp(hemiIntensity, dramaSpec.hemiTargetIntensity, regW);
        rimIntensity = THREE.MathUtils.clamp(
          THREE.MathUtils.lerp(rimIntensity, dramaSpec.rimTargetIntensity, regW),
          0.065,
          0.75
        );

        const hKeyNum = sunIntensity + 0.55 * rimIntensity;
        const hFillDenom = ambientIntensity + 0.20 * hemiIntensity;
        const hMinKF = THREE.MathUtils.lerp(minTargetKeyToFill, dramaSpec.minKeyToFillRatio ?? 7.6, regW);
        const hMaxKF = THREE.MathUtils.lerp(11.2, dramaSpec.maxKeyToFillRatio ?? 10.4, regW);
        const minFillAllowed = hKeyNum / hMaxKF;
        const maxFillAllowed = hKeyNum / hMinKF;
        if (hFillDenom < minFillAllowed && hFillDenom > 1e-5) {
          const boost = minFillAllowed / hFillDenom;
          ambientIntensity *= boost;
          hemiIntensity *= boost;
        } else if (hFillDenom > maxFillAllowed && hFillDenom > 1e-5) {
          const dampVal = maxFillAllowed / hFillDenom;
          ambientIntensity = Math.max(0.185, ambientIntensity * dampVal);
          hemiIntensity = Math.max(0.20, hemiIntensity * dampVal);
        }
      } else {
        this._curSunColor.lerp(rLive.sunColor, regW * rLive.sunColorStrength * skyDiurnalGate);
        this._curAmbientColor.lerp(rLive.ambientColor, regW * rLive.fillColorStrength);
        this._curHemiSky.lerp(rLive.hemiSkyColor, regW * rLive.fillColorStrength);
        this._curHemiGround.lerp(rLive.hemiGroundColor, regW * rLive.fillColorStrength);
        this._curRimColor.lerp(rLive.rimColor, regW * rLive.rimColorStrength);
        this._curMieTintColor.lerp(rLive.mieTintColor, regW * rLive.sunColorStrength);

        sunIntensity *= THREE.MathUtils.lerp(1.0, rLive.sunScale, regW);
        ambientIntensity = Math.max(
          minAmbientFloor,
          ambientIntensity * THREE.MathUtils.lerp(1.0, rLive.ambientScale, regW)
        );
        hemiIntensity *= THREE.MathUtils.lerp(1.0, rLive.hemiScale, regW);
        rimIntensity = THREE.MathUtils.clamp(
          rimIntensity * THREE.MathUtils.lerp(1.0, rLive.rimScale, regW),
          0.065,
          0.26
        );
      }

      fogDensity48 = THREE.MathUtils.clamp(
        fogDensity48 * THREE.MathUtils.lerp(1.0, rLive.fogDensityScale, regW),
        0.00036,
        0.0024
      );
      cloudCover = THREE.MathUtils.clamp(Math.max(cloudCover, regW * rLive.cloudCoverFloor), 0.0, 1.0);
      regionalMieScale = THREE.MathUtils.lerp(1.0, rLive.mieGlowScale, regW);
      if (isHostile) {
        const hostileTargetExp = THREE.MathUtils.clamp(dramaSpec?.targetExposure ?? 0.90, 0.88, 0.94);
        exposure = THREE.MathUtils.lerp(exposure, hostileTargetExp, regW);
      } else {
        exposure += regW * rLive.exposureDelta;
      }
      bloomStrength = THREE.MathUtils.clamp(bloomStrength + regW * rLive.bloomDelta, 0.14, 0.30);
      regionalEmissiveFloor = Math.max(regionalEmissiveFloor, regW * rLive.emissiveWarmthFloor);
    }

    // 4. Astral & Isekai Mana Aurora Sky Bounce
    if (sf) {
      const auroraPolicy = evaluateAuroraPolicy(
        { nightFactor: trueNightFactor, cloudCover },
        this.activeQualityTier
      );
      const sfAuroraBase = auroraPolicy.enabled ? auroraPolicy.opacity : 0.0;
      const sfManaFloor =
        manaGlow > 0.05 && this.activeQualityTier !== SHADER_QUALITY_TIERS.LOW
          ? Math.min(manaGlow * 0.92, SHADER_QUALITY_PRESETS[this.activeQualityTier].effects.aurora.maxOpacity)
          : 0.0;
      this._auroraStrength = THREE.MathUtils.clamp(
        Math.max(sfAuroraBase, sfManaFloor) * (1.0 - activeHostileGloomMix * 0.84),
        0.0,
        SHADER_QUALITY_PRESETS[this.activeQualityTier].effects.aurora.maxOpacity
      );
      this._starStrength = THREE.MathUtils.clamp(
        (trueNightFactor * 1.05 + manaGlow * 0.25) *
          (1.0 - cloudCover * 0.80) *
          (1.0 - activeHostileGloomMix * 0.86),
        0.0,
        1.0
      );
    } else {
      const manaAuroraFloor = manaGlow > 0.05 ? manaGlow * 0.92 : 0.0;
      this._auroraStrength = THREE.MathUtils.clamp(
        Math.max(
          manaAuroraFloor,
          baseAuroraFactor *
            (1.0 + sProf.auroraBoost) *
            (1.0 - cloudCover * 0.52) *
            (1.0 - activeHostileGloomMix * 0.84)
        ),
        0.0,
        1.18
      );
      this._starStrength = THREE.MathUtils.clamp(
        (trueNightFactor * 1.05 + manaGlow * 0.25) *
          (1.0 - cloudCover * 0.80) *
          (1.0 - activeHostileGloomMix * 0.86),
        0.0,
        1.0
      );
    }

    if (this._auroraStrength > 0.05) {
      const auroraWave = 0.5 + 0.5 * Math.sin(this._elapsedSec * 0.42);
      this._auroraMixedTint
        .copy(this._auroraEmeraldTint)
        .lerp(this._auroraVioletTint, 0.38 + 0.28 * auroraWave);
      const auroraAmbMix = Math.min(0.24, this._auroraStrength * 0.15);
      this._curHemiSky.lerp(this._auroraMixedTint, auroraAmbMix);
      this._curRimColor.lerp(this._auroraMixedTint, Math.min(0.36, this._auroraStrength * 0.24));
    }

    // 5. Thunder Tempest Sky Lightning Flash
    const flash = Math.min(1.25, this.calendar.lightningFlash);
    if (flash > 0.005) {
      this._curSunColor.lerp(this._lightningSunColor, Math.min(1.0, flash * 0.88));
      sunIntensity = Math.max(sunIntensity, 1.65 + flash * 2.45);
      hemiIntensity = Math.min(0.58, hemiIntensity + flash * 0.24);
      ambientIntensity = Math.min(0.25, ambientIntensity + flash * 0.08);

      const boltSign = this.calendar._boltAzimuthSign || 1;
      this._lightningOffsetScratch.set(-42 * boltSign, 19.5, -26);
      this._curSunOffset.lerp(this._lightningOffsetScratch, Math.min(1.0, flash * 0.85));

      this._curBgColor.lerp(this._lightningSkyColor, Math.min(0.55, flash * 0.38));
      this._curFogColor.lerp(this._lightningSkyColor, Math.min(0.55, flash * 0.38));
      bloomStrength = Math.min(0.34, bloomStrength + flash * 0.09);
      exposure = Math.min(1.03, exposure + flash * 0.03);
    }

    const minAllowedExp = THREE.MathUtils.lerp(0.90, 0.88, activeHostileGloomMix);
    exposure = THREE.MathUtils.clamp(exposure, minAllowedExp, 1.04);
    this._lastComputedExposure = exposure;

    this._lastSunIntensity = sunIntensity;
    this._lastAmbientIntensity = ambientIntensity;
    this._lastHemiIntensity = hemiIntensity;
    this._lastRimIntensity = rimIntensity;

    const sr = this.sceneRenderer;
    if (sr && typeof sr.renderDistanceViewMeters === 'number') {
      this.renderDistanceViewMeters = sr.renderDistanceViewMeters;
    }

    const localDispel = this.calendar.queryLocalDispelStatus(this._focusPos);
    const dispelFogMult = localDispel.hazardDispelledLocally ? localDispel.fogAttenuationMultiplier : 1.0;
    let effectiveFogDensity =
      fogDensity48 *
      dispelFogMult *
      computeRayleighFogScaleForViewMeters(this.renderDistanceViewMeters);

    if (sr) {
      if (sr._sunOffset?.isVector3) {
        sr._sunOffset.copy(this._curSunOffset);
      }
      if (sr.sunLight) {
        sr.sunLight.color.copy(this._curSunColor);
        sr.sunLight.intensity = sunIntensity;
        if (!sr._isUndergroundShadowMode) {
          sr._savedSurfaceSunIntensity = sunIntensity;
          sr._savedSurfaceSunColor?.copy(this._curSunColor);
        }
        if (sr.sunLight.shadow) {
          const baseRadius = sr._baseShadowRadius ?? (this.isSoftwareRenderer ? 1.15 : 1.28);
          const cloudSoften = sf ? 1.0 + cloudCover * 0.45 : 1.0;
          sr.sunLight.shadow.radius = baseRadius * cProf.shadowRadiusScale * cloudSoften;
        }
        if (sr.sunLight.target) {
          if (sf) {
            const offsetLen = Math.max(20.0, this._curSunOffset.length());
            this._curSunOffset
              .set(sf.sunDirection.x, sf.sunDirection.y, sf.sunDirection.z)
              .normalize()
              .multiplyScalar(offsetLen);
            if (sr._sunOffset?.isVector3) {
              sr._sunOffset.copy(this._curSunOffset);
            }
          }
          sr.sunLight.position.copy(sr.sunLight.target.position).add(this._curSunOffset);
        }
      }

      if (sr.ambientLight) {
        sr.ambientLight.color.copy(this._curAmbientColor);
        sr.ambientLight.intensity = ambientIntensity;
      }

      if (sr.hemiLight) {
        sr.hemiLight.color.copy(this._curHemiSky);
        sr.hemiLight.groundColor.copy(this._curHemiGround);
        sr.hemiLight.intensity = hemiIntensity;
      }

      const fillTarget = sr.rimLight || sr.fillLight;
      if (fillTarget) {
        fillTarget.color.copy(this._curRimColor);
        fillTarget.intensity = rimIntensity;
        fillTarget.position.copy(this._curRimPos);
      }

      if (typeof sr.syncAtmosphericFog === 'function') {
        effectiveFogDensity = sr.syncAtmosphericFog(
          fogDensity48,
          this._curFogColor,
          this._curBgColor
        );
      } else if (sr.scene) {
        if (sr.scene.background?.isColor) {
          sr.scene.background.copy(this._curBgColor);
        } else {
          sr.scene.background = this._curBgColor.clone();
        }
        if (sr.scene.fog) {
          sr.scene.fog.color.copy(this._curFogColor);
          if (typeof sr.scene.fog.density === 'number') {
            sr.scene.fog.density = effectiveFogDensity;
          }
        }
      }

      if (sr.scene) {
        const stormDuskWarmth =
          v18Id === 'monsoon_downpour_storm' ||
          v18Id === 'thunder_tempest_lightning' ||
          v18Id === 'howling_alpine_blizzard' ||
          v18Id === 'eclipse_crimson_miasma'
            ? 0.52
            : 0.0;
        const hearthWarmth = Math.max(
          trueNightFactor * 0.98,
          this._twilightFactor * 0.72,
          stormDuskWarmth,
          regionalEmissiveFloor,
          sProf.emissiveWarmth * (0.72 + 0.28 * snowAmt)
        );
        this._syncOutdoorEmissiveWarmth(sr.scene, hearthWarmth);
        this._syncWetStreetAndRoofPbrMaterials(sr.scene, sf ? sfRainT : this.calendar.wetnessGloss);
      }

      sr._atmoAppliedHostileGloomMix = activeHostileGloomMix;
      sr._atmoAppliedRegionalWeight = regW;
      sr._atmoComputedExposure = exposure;
      if (sr.renderer && typeof sr.renderer.toneMappingExposure === 'number') {
        sr.renderer.toneMappingExposure = exposure;
      }
      if (sf) {
        const traumaKick = typeof sr._traumaBloomKick === 'number' ? sr._traumaBloomKick : 0;
        const bloomPolicy = evaluateBloomPolicy(
          {
            isSoftwareRenderer: this.isSoftwareRenderer,
            cameraTrauma: traumaKick,
            hasExistingComposer: Boolean(sr.bloomPass),
          },
          this.activeQualityTier
        );
        applyBloomPolicyToRenderer(sr, bloomPolicy);
        if (sr.renderer && typeof sr.renderer.toneMappingExposure === 'number') {
          this._lastComputedExposure = sr.renderer.toneMappingExposure;
        }
      } else if (sr.bloomPass && !this.isSoftwareRenderer && sr.highQuality) {
        const traumaKick = typeof sr._traumaBloomKick === 'number' ? sr._traumaBloomKick : 0;
        sr.bloomPass.threshold = 0.93;
        sr.bloomPass.radius = 0.34;
        sr.bloomPass.strength = THREE.MathUtils.clamp(bloomStrength + traumaKick, 0.14, 0.34);
      }
    }

    this._lastComputedFogDensity = effectiveFogDensity;
    let isNightHours = false;
    if (sf) {
      const offsetLen = Math.max(20.0, this._curSunOffset.length());
      this._curSunDir.set(sf.sunDirection.x, sf.sunDirection.y, sf.sunDirection.z).normalize();
      this._trueSolarDir.copy(this._curSunDir);
      this._curSunOffset.copy(this._curSunDir).multiplyScalar(offsetLen);
      isNightHours = sfSunY < 0.0;
      this._isNightHours = isNightHours;
    } else {
      this._curSunDir.copy(this._curSunOffset).normalize();

      const wrappedSolarHour = wrapHours(hours);
      isNightHours = wrappedSolarHour >= 20.0 || wrappedSolarHour <= 5.2;
      this._isNightHours = isNightHours;
      if (isNightHours) {
        // During 20:00..05:12 _curSunOffset drives the lunar key light; physical solar elevation lies below horizon (< 0 deg)
        const nightArc =
          wrappedSolarHour >= 20.0
            ? ((wrappedSolarHour - 20.0) / 9.2) * Math.PI
            : ((wrappedSolarHour + 4.0) / 9.2) * Math.PI;
        const depressionY = -Math.max(0.14, 0.56 * Math.sin(THREE.MathUtils.clamp(nightArc, 0.05, Math.PI - 0.05)));
        this._trueSolarDir.set(-this._curSunDir.x, depressionY, -this._curSunDir.z).normalize();
      } else {
        this._trueSolarDir.copy(this._curSunDir);
      }
    }

    this._curSunGlowColor.copy(this._curSunColor);
    this._curMieTintColor.lerp(this._curSunColor, 0.35);

    updateShaderUniforms(this._elapsedSec, {
      sunDir: this._curSunDir,
      sunColor: this._curSunColor,
      fogColor: this._curFogColor,
      fogDensity: effectiveFogDensity,
      ...(sf
        ? {
            shadowContrast: THREE.MathUtils.lerp(
              cProf.shaderShadowContrast,
              cProf.shaderShadowContrast * 0.68,
              cloudCover * 0.5 + sfRainT * 0.5
            ),
          }
        : {}),
    });

    const horizonBoost =
      ((sProf.horizonHazeScale ?? 1.0) - 1.0) * 0.6 +
      (wDef.horizonHazeBoost ?? 0.0) +
      activeHostileGloomMix * 0.12;
    const mieStrength =
      (sProf.mieGlowScale ?? 1.0) *
      (wDef.mieScatteringScale ?? 1.0) *
      regionalMieScale *
      (0.84 + 0.38 * this._twilightFactor);

    this._skyDomeUpdateState.isNight = isNightHours;
    this._skyDomeUpdateState.v18WeatherId = v18Id;
    this._skyDomeUpdateState.isOvercastCloudy = Boolean(this.calendar._isOvercastCloudy);
    this._skyDomeUpdateState.postRainSunbreakTimer = this.calendar.postRainSunbreakTimer;
    this._skyDomeUpdateState.subterraneanFloor = this.volumetricCurtain._subterraneanFloorIndex || 0;
    this._skyDomeUpdateState.daylightFactor = this._daylightFactor;
    this._skyDomeUpdateState.twilightStrength = this._twilightFactor;
    this._skyDomeUpdateState.auroraStrength = this._auroraStrength;
    this._skyDomeUpdateState.starStrength = this._starStrength;
    this._skyDomeUpdateState.cloudCover = cloudCover;
    this._skyDomeUpdateState.lightningFlash = Math.min(1.0, flash);
    this._skyDomeUpdateState.fogDensity = effectiveFogDensity;
    this._skyDomeUpdateState.renderDistanceMeters = this.renderDistanceViewMeters;
    this._skyDomeUpdateState.horizonHazeBoost = horizonBoost;
    this._skyDomeUpdateState.horizonHazeHeight = computeHorizonHazeHeightForAtmosphere(
      effectiveFogDensity,
      this.renderDistanceViewMeters,
      cloudCover,
      horizonBoost
    );
    this._skyDomeUpdateState.mieGlowStrength = mieStrength;
    this._skyDomeUpdateState.mieAnisotropy = THREE.MathUtils.lerp(0.78, 0.68, cloudCover * 0.75);
    this._skyDomeUpdateState.hostileGloomMix = activeHostileGloomMix;

    if (sf) {
      const sunElevDeg = Math.asin(sfSunY) * (180.0 / Math.PI);
      const rbPolicy = evaluateRainbowPolicy(
        {
          weatherId: v18Id,
          postRainMist: this.calendar.postRainSunbreakTimer > 0,
          sunElevationDeg: sunElevDeg,
          cloudCover,
          hostileGloom: activeHostileGloomMix,
        },
        this.activeQualityTier
      );
      this._skyDomeUpdateState.rainbowArcStrength = rbPolicy.renderPrimaryArc
        ? Math.min(this.calendar.rainbowArcStrength || rbPolicy.primaryOpacity, rbPolicy.primaryOpacity)
        : 0.0;
      this._skyDomeUpdateState.effectiveTier = this.activeQualityTier;
      this._skyDomeUpdateState.anchorPos = this._focusPos;
      this._skyDomeUpdateState.camera = this.sceneRenderer?.camera || null;
      this._skyDomeUpdateState.manaSporeGlow =
        this.activeQualityTier === SHADER_QUALITY_TIERS.LOW ? 0.0 : manaGlow;
      this.skyAuroraDome.applySurfaceFrame(sf, this._skyDomeUpdateState);
    } else {
      this._skyDomeUpdateState.rainbowArcStrength = undefined;
      this._skyDomeUpdateState.manaSporeGlow = undefined;
      this.skyAuroraDome.update(
        this._elapsedSec,
        this._focusPos,
        this.sceneRenderer?.camera || null,
        this._skyDomeUpdateState
      );
    }
  }

  _syncWetStreetAndRoofPbrMaterials(scene, wetnessGloss = 0) {
    if (!scene) return;
    const wet = THREE.MathUtils.clamp(Number(wetnessGloss) || 0, 0, 1);
    if (Math.abs((this._lastAppliedSceneWetness ?? -1) - wet) < 0.02) return;
    this._lastAppliedSceneWetness = wet;
    scene.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m || typeof m.roughness !== 'number') continue;
        if (typeof m.userData._baseWeatherRoughness !== 'number') {
          m.userData._baseWeatherRoughness = m.roughness;
        }
        const tag = `${obj.name || ''} ${m.name || ''}`.toLowerCase();
        const isStoneOrRoof = /street|road|cobble|plaza|apron|roof|tile|slate|stone|pbr|voxel/i.test(tag) || m.vertexColors;
        if (isStoneOrRoof) {
          m.roughness = THREE.MathUtils.clamp(
            m.userData._baseWeatherRoughness * (1.0 - wet * 0.48),
            0.18,
            1.0
          );
        }
      }
    });
  }

  _applyDispelSuppressionToParticleSpec(spec) {
    const localDispel = this.calendar.queryLocalDispelStatus(this._focusPos);
    if (!localDispel.hazardDispelledLocally) return spec;
    const baseCnt =
      typeof spec.overrideCount === 'number'
        ? spec.overrideCount
        : this.volumetricCurtain._resolveBudgetForMode(spec.mode);
    return {
      mode: spec.mode,
      overrideCount: Math.max(4, Math.round(baseCnt * localDispel.particleSuppressionMultiplier)),
    };
  }

  _resolveParticleModeAndOverride() {
    // 1. Explicit V18 12-state or extended hazard/wind weather override
    if (
      V18_WEATHER_PROFILE_IDS.includes(this.weatherKind) ||
      this.weatherKind === 'volcanic_ash_embers' ||
      this.weatherKind === 'necro_graveyard_mist' ||
      this.weatherKind === 'highland_gale' ||
      this.weatherKind === 'coastal_monsoon'
    ) {
      return this._applyDispelSuppressionToParticleSpec({
        mode: this.calendar.currentWeather,
        overrideCount: undefined,
      });
    }

    // 2. Smooth Spatial Regional Hostile / Calamity Particle Activation
    const regW = this._regionalBlender.weight;
    const rLive = this._regionalBlender.live;
    if (regW >= 0.18 && rLive.preferredParticleMode) {
      const curV18 = this.calendar.v18WeatherId;
      if (curV18 !== 'thunder_tempest_lightning' && curV18 !== 'howling_alpine_blizzard') {
        const regMode = rLive.preferredParticleMode;
        const baseBudget = this.volumetricCurtain._resolveBudgetForMode(regMode);
        const ramp = smoothstep01((regW - 0.14) / 0.72);
        const scaledCount = Math.max(
          4,
          Math.round(baseBudget * ramp * (rLive.particleDensityScale ?? 1.0))
        );
        return {
          mode: regMode,
          overrideCount: scaledCount,
        };
      }
    }

    // 3. Legacy spatial/diurnal ambient micro-voxels when in default 'clear_autumn'
    if (this.weatherKind === 'clear_autumn') {
      const fx = this._focusPos.x;
      const fz = this._focusPos.z;
      const distToAbyss = Math.hypot(fx - DEFAULT_ABYSS_POS.x, fz - DEFAULT_ABYSS_POS.z);
      const distToGorge = Math.hypot(fx - DEFAULT_GORGE_POS.x, fz - DEFAULT_GORGE_POS.z);
      const h = wrapHours(this.timeOfDayHours);
      const isDuskOrNight = h >= 18.0 || h <= 5.5;

      if (distToAbyss < DEFAULT_ABYSS_POS.radius) {
        return { mode: 'volcanic_cinder_ashfall', overrideCount: this.isSoftwareRenderer ? 24 : 96 };
      }
      if (isDuskOrNight && (distToGorge < DEFAULT_GORGE_POS.radius + 30 || Math.abs(fx) < 42)) {
        return { mode: 'summer_fireflies', overrideCount: this.isSoftwareRenderer ? 24 : 92 };
      }
      const season = this.calendar.currentSeason;
      if (season === 'spring') {
        return { mode: 'spring_blossom_petal_gust', overrideCount: this.isSoftwareRenderer ? 24 : 108 };
      }
      if (season === 'winter') {
        return { mode: 'winter_snowfall_flurry', overrideCount: this.isSoftwareRenderer ? 24 : 96 };
      }
      if (season === 'summer') {
        return {
          mode: isDuskOrNight ? 'isekai_mana_aurora_spore_tide' : 'clear_radiant_breeze',
          overrideCount: this.isSoftwareRenderer ? 22 : 88,
        };
      }
      const leafDensity = distToGorge < DEFAULT_GORGE_POS.radius ? 96 : 64;
      return {
        mode: 'autumn_amber_leaf_gale',
        overrideCount: this.isSoftwareRenderer ? 22 : leafDensity,
      };
    }

    return this._applyDispelSuppressionToParticleSpec({
      mode: this.calendar.currentWeather,
      overrideCount: undefined,
    });
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this._unbindThermalShader({ skipNeedsUpdate: true });
    this._thermalShaderCache.source = null;
    this._thermalShaderCache.info = null;
    this.surfaceFrame = null;
    this._lastSurfaceFrameSeconds = null;
    this._lastCurtainSurfaceFrame = null;
    this._lastProjectedFrame = null;
    this._skyInputsActive = false;
    this._curtainInputsActive = false;
    this._hasAppliedAtmosphereInputs = false;
    this._lastCurtainSoftwareClamped = false;
    this._invalidateAtmosphereDedup();
    this.waterShaderFactory = null;
    this.effectsShaderPolicy = null;
    this.unbindWorldClock({ skipApply: true });
    if (this.sceneRenderer && this.sceneRenderer.atmosphere === this) {
      this.sceneRenderer.atmosphere = null;
    }
    if (this.volumetricCurtain) {
      this.volumetricCurtain.dispose();
    }
    this.routeCAtmosphere?.dispose();
    if (this.skyAuroraDome) {
      this.skyAuroraDome.dispose();
      this.skyAuroraDome = null;
    }
    this._cachedOutdoorEmissiveMats.length = 0;
    this.weatherMesh = null;
    this._syncIdleAtmosphereReport(this._lastRequestedTier, this.activeQualityTier);
  }
}

export default AtmosphereAndWeather3D;
