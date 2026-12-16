/**
 * @file src/world/EnvironmentSample.js
 * Pure, unit-bearing environment sampling contract (Turn 18 shared interface v1, section 4.3).
 *
 * Units:
 * - position: meters { x, y, z } (+Y up, y = 0 m sea-level reference datum)
 * - climate01: normalized macro climate index in [0, 1] (NOT degrees Celsius)
 * - hour: continuous hour of day in hours (24-hour periodic cosine)
 * - shelter / shelter01: unitless overhead/enclosure cover fraction in [0, 1]
 * - rain01: unitless effective liquid precipitation intensity in [0, 1]
 * - wind: horizontal velocity in meters per second { x, z }
 * - ambientC, heatC, deltaC: degrees Celsius (ambientC includes bounded heatC)
 *
 * Callers must pre-filter `heatSources` to the same spatial domain and valid line
 * of sight before calling `sampleEnvironment`.
 */

const DEFAULT_MEAN_C = 20;
const CLIMATE_MIN_C = -20;
const CLIMATE_SPAN_C = 60;
const DIURNAL_AMPLITUDE_C = 4;
const DIURNAL_PEAK_HOUR = 14;

// Standard ISA tropospheric lapse rate (6.5 C per 1000 m) above y = 0 m,
// capped at 40 C to stay physically bounded at extreme finite altitudes.
const LAPSE_RATE_C_PER_M = 0.0065;
const MAX_ALTITUDE_DROP_C = 40;

// Full shelter (1.0) buffers half of the weather cooling offset and blocks all
// liquid rain and macro wind.
const SHELTER_WEATHER_DAMPING = 0.5;

// Smooth, saturating convective wind cooling (approaches 6 C; half at 8 m/s).
const MAX_WIND_CHILL_C = 6;
const WIND_CHILL_HALF_MPS = 8;

// Symmetric bound on both per-source and summed local thermal delta (in C).
const MAX_LOCAL_HEAT_C = 45;

const INPUT_KEYS = new Set([
  'position',
  'climate01',
  'hour',
  'weather',
  'shelter',
  'wind',
  'heatSources',
]);
const VEC3_KEYS = new Set(['x', 'y', 'z']);
const VEC2_KEYS = new Set(['x', 'z']);
const HEAT_SOURCE_KEYS = new Set(['key', 'position', 'radiusM', 'deltaC']);

const NEUTRAL_WEATHER = Object.freeze({ tempDeltaC: 0, tempCapC: null, rain01: 0 });
const BLIZZARD_WEATHER = Object.freeze({ tempDeltaC: -12, tempCapC: -8, rain01: 0 });
const SNOW_WEATHER = Object.freeze({ tempDeltaC: -6, tempCapC: 1, rain01: 0 });
const THUNDERSTORM_WEATHER = Object.freeze({ tempDeltaC: -3, tempCapC: null, rain01: 1.0 });
const MONSOON_DOWNPOUR_WEATHER = Object.freeze({ tempDeltaC: -3, tempCapC: null, rain01: 0.92 });
const RAIN_WEATHER = Object.freeze({ tempDeltaC: -3, tempCapC: null, rain01: 0.86 });
const COASTAL_MONSOON_WEATHER = Object.freeze({ tempDeltaC: -3, tempCapC: null, rain01: 0.48 });
const SUNSHOWER_WEATHER = Object.freeze({ tempDeltaC: 0, tempCapC: null, rain01: 0.54 });

// Preserves legacy AmbientTemperature temperature offsets and aligns rain01 with
// SeasonsAndDynamicWeather3D profile wetness without importing Three.js.
const WEATHER_PROFILES = new Map();
function registerWeatherAliases(aliases, profile) {
  for (let i = 0; i < aliases.length; i += 1) {
    WEATHER_PROFILES.set(aliases[i], profile);
  }
}

registerWeatherAliases(
  [
    'blizzard',
    'howling_alpine_blizzard',
    'northern_blizzard',
    'frostspine_polar_blizzard',
    'alpine_blizzard',
    'polar_blizzard',
  ],
  BLIZZARD_WEATHER
);
registerWeatherAliases(
  [
    'snow',
    'winter_snowfall_flurry',
    'winter_gentle_snowfall',
    'snowfall_flurry',
    'gentle_snowfall',
    'light_snow',
  ],
  SNOW_WEATHER
);
registerWeatherAliases(
  [
    'thunderstorm',
    'thunder_tempest_lightning',
    'thunder_tempest_deluge',
    'thunder_tempest',
    'tempest_lightning',
    'lightning_storm',
  ],
  THUNDERSTORM_WEATHER
);
registerWeatherAliases(
  [
    'monsoon_downpour_storm',
    'monsoon_downpour_rain',
    'monsoon_slanted_rain',
    'monsoon_rain',
    'slanted_rain',
    'coastal_tradewind_spray',
    'storm_squall',
    'abyssal_sea_rain',
    'downpour',
    'heavy_rain',
    'monsoon',
  ],
  MONSOON_DOWNPOUR_WEATHER
);
registerWeatherAliases(['rain', 'canyon_rain', 'light_rain', 'drizzle'], RAIN_WEATHER);
registerWeatherAliases(['coastal_monsoon', 'sea_monsoon'], COASTAL_MONSOON_WEATHER);
registerWeatherAliases(
  [
    'summer_sunshower_rainbow_mist',
    'summer_sunshower_rainbow',
    'sunshower_double_rainbow',
    'sunshower_rainbow',
    'passing_shower',
    'double_rainbow',
    'sunshower',
    'rainbow_mist',
  ],
  SUNSHOWER_WEATHER
);

const fail = (reason) => Object.freeze({ ok: false, reason });
const isFiniteNumber = (v) => typeof v === 'number' && Number.isFinite(v);
const isTrimmedNonEmptyString = (v) => typeof v === 'string' && v.length > 0 && v === v.trim();
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const cleanZero = (v) => (v === 0 ? 0 : v);

function isPlainRecord(value, allowedKeys) {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return false;
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string' || !allowedKeys.has(key)) return false;
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !('value' in desc)) return false;
  }
  return true;
}

function isDensePlainArray(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !('value' in desc)) return false;
  }
  return true;
}

function isValidVec3(value) {
  return (
    isPlainRecord(value, VEC3_KEYS) &&
    isFiniteNumber(value.x) &&
    isFiniteNumber(value.y) &&
    isFiniteNumber(value.z)
  );
}

function isValidWind2(value) {
  return isPlainRecord(value, VEC2_KEYS) && isFiniteNumber(value.x) && isFiniteNumber(value.z);
}

/**
 * Sample local environment quantities from pure, finite inputs.
 * Returns a frozen `{ ambientC, rain01, shelter01, wind: { x, z }, heatC }`,
 * or `{ ok: false, reason }` when any input violates the pure-data contract.
 * `ambientC` already includes the bounded local `heatC` contribution.
 */
export function sampleEnvironment(input) {
  if (!isPlainRecord(input, INPUT_KEYS)) {
    return fail('invalid_input');
  }

  const { position, climate01, hour, weather, shelter, wind, heatSources } = input;
  if (!isValidVec3(position)) {
    return fail('invalid_position');
  }

  if (climate01 !== undefined && !isFiniteNumber(climate01)) {
    return fail('invalid_climate');
  }
  if (hour !== undefined && !isFiniteNumber(hour)) {
    return fail('invalid_hour');
  }

  let weatherProfile = NEUTRAL_WEATHER;
  if (weather !== undefined) {
    if (typeof weather !== 'string') {
      return fail('invalid_weather');
    }
    weatherProfile = WEATHER_PROFILES.get(weather.trim().toLowerCase()) || NEUTRAL_WEATHER;
  }

  let shelter01 = 0;
  if (shelter !== undefined) {
    if (!isFiniteNumber(shelter)) {
      return fail('invalid_shelter');
    }
    shelter01 = cleanZero(clamp01(shelter));
  }

  let rawWindX = 0;
  let rawWindZ = 0;
  if (wind !== undefined) {
    if (!isValidWind2(wind)) {
      return fail('invalid_wind');
    }
    rawWindX = wind.x;
    rawWindZ = wind.z;
  }

  const sortedSources = [];
  if (heatSources !== undefined) {
    if (!isDensePlainArray(heatSources)) {
      return fail('invalid_heat_sources');
    }
    const seenKeys = new Set();
    for (let i = 0; i < heatSources.length; i += 1) {
      const src = heatSources[i];
      if (
        !isPlainRecord(src, HEAT_SOURCE_KEYS) ||
        !isTrimmedNonEmptyString(src.key) ||
        !isValidVec3(src.position) ||
        !isFiniteNumber(src.radiusM) ||
        src.radiusM < 0 ||
        !isFiniteNumber(src.deltaC)
      ) {
        return fail('invalid_heat_source');
      }
      if (seenKeys.has(src.key)) {
        return fail('duplicate_heat_source');
      }
      seenKeys.add(src.key);
      sortedSources.push(src);
    }
    sortedSources.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  }

  const meanC = climate01 === undefined ? DEFAULT_MEAN_C : clamp01(climate01) * CLIMATE_SPAN_C + CLIMATE_MIN_C;
  const daylightC = hour === undefined ? 0 : DIURNAL_AMPLITUDE_C * Math.cos(((hour - DIURNAL_PEAK_HOUR) * Math.PI) / 12);
  const altitudeDeltaC = position.y > 0 ? -Math.min(MAX_ALTITUDE_DROP_C, position.y * LAPSE_RATE_C_PER_M) : 0;
  const outdoorBaseC = meanC + daylightC + altitudeDeltaC;

  const outdoorWeatherC =
    weatherProfile.tempCapC === null
      ? outdoorBaseC + weatherProfile.tempDeltaC
      : Math.min(weatherProfile.tempCapC, outdoorBaseC + weatherProfile.tempDeltaC);
  const shelteredBaseC =
    shelter01 === 0
      ? outdoorWeatherC
      : outdoorBaseC + (outdoorWeatherC - outdoorBaseC) * (1 - shelter01 * SHELTER_WEATHER_DAMPING);

  const exposure01 = 1 - shelter01;
  const rain01 = cleanZero(weatherProfile.rain01 * exposure01);
  const windX = cleanZero(rawWindX * exposure01);
  const windZ = cleanZero(rawWindZ * exposure01);
  const windSpeedMps = Math.hypot(windX, windZ);
  const windChillC =
    windSpeedMps === 0
      ? 0
      : Number.isFinite(windSpeedMps)
        ? MAX_WIND_CHILL_C * (windSpeedMps / (windSpeedMps + WIND_CHILL_HALF_MPS))
        : MAX_WIND_CHILL_C;

  let rawHeatC = 0;
  for (let i = 0; i < sortedSources.length; i += 1) {
    const src = sortedSources[i];
    if (src.radiusM === 0 || src.deltaC === 0) continue;
    const dist = Math.hypot(
      position.x - src.position.x,
      position.y - src.position.y,
      position.z - src.position.z
    );
    if (!Number.isFinite(dist) || dist >= src.radiusM) continue;
    const t = 1 - dist / src.radiusM;
    rawHeatC += clamp(src.deltaC * t * t, -MAX_LOCAL_HEAT_C, MAX_LOCAL_HEAT_C);
  }
  const heatC = cleanZero(clamp(rawHeatC, -MAX_LOCAL_HEAT_C, MAX_LOCAL_HEAT_C));
  const ambientC = cleanZero(shelteredBaseC - windChillC + heatC);

  return Object.freeze({
    ambientC,
    rain01,
    shelter01,
    wind: Object.freeze({ x: windX, z: windZ }),
    heatC,
  });
}
