import { sampleEnvironment } from './EnvironmentSample.js';

const MAX_LANDFORM_CACHE_ENTRIES = 1024;
const cleanZero = (v) => (v === 0 ? 0 : v);

// MacroWorldGraph stores a normalized climate index, not degrees Celsius.
// Cache only the stable landform climate lookup by normalized (x, z)
// coordinates (never by position object identity). Altitude (y), weather, the
// day/night cycle, shelter, wind, and local heat sources are always resampled.
export function createAmbientTemperature({
  macroGraph,
  hourOfDay,
  weather,
  shelterAt,
  windAt,
  heatSourcesAt,
} = {}) {
  const landformCache = new Map();

  const readLandformClimate = (x, z) => {
    if (typeof macroGraph?.getMacroLandformDetailAt !== 'function') {
      return { ok: true, value: undefined };
    }
    const key = `${x},${z}`;
    if (landformCache.has(key)) {
      const cached = landformCache.get(key);
      landformCache.delete(key);
      landformCache.set(key, cached);
      return { ok: true, value: cached };
    }
    const raw = macroGraph.getMacroLandformDetailAt(x, z)?.temperature;
    if (raw !== undefined && raw !== null && (typeof raw !== 'number' || !Number.isFinite(raw))) {
      return { ok: false, value: undefined };
    }
    const normalized = raw == null ? undefined : raw;
    if (landformCache.size >= MAX_LANDFORM_CACHE_ENTRIES) {
      landformCache.delete(landformCache.keys().next().value);
    }
    landformCache.set(key, normalized);
    return { ok: true, value: normalized };
  };

  return (position, sampledTemperature) => {
    if (!position || typeof position !== 'object') return null;
    const { x, y, z } = position;
    if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
    if (y !== undefined && !Number.isFinite(y)) return null;

    const point = Object.freeze({
      x: cleanZero(x),
      y: cleanZero(y === undefined ? 0 : y),
      z: cleanZero(z),
    });

    let climate01;
    if (sampledTemperature !== undefined && sampledTemperature !== null) {
      if (typeof sampledTemperature !== 'number' || !Number.isFinite(sampledTemperature)) {
        return null;
      }
      climate01 = sampledTemperature;
    } else {
      const landform = readLandformClimate(point.x, point.z);
      if (!landform.ok) return null;
      climate01 = landform.value;
    }

    const rawHour = hourOfDay?.();
    const rawWeather = weather?.();
    const rawShelter = shelterAt?.(point);
    const rawWind = windAt?.(point);
    const rawHeatSources = heatSourcesAt?.(point);
    const sample = sampleEnvironment({
      position: point,
      climate01,
      hour: rawHour == null ? undefined : rawHour,
      weather: rawWeather == null ? undefined : rawWeather,
      shelter: rawShelter == null ? undefined : rawShelter,
      wind: rawWind == null ? undefined : rawWind,
      heatSources: rawHeatSources == null ? undefined : rawHeatSources,
    });
    return sample.ok === false ? null : sample.ambientC;
  };
}
