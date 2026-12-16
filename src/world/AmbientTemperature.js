// MacroWorldGraph stores a normalized climate index, not degrees Celsius.
// Cache only the expensive landform lookup for stationary tables. Weather and
// the day/night cycle can change while a dish is already on the table.
export function createAmbientTemperature({macroGraph, hourOfDay, weather}) {
  const sites = new WeakMap();
  return (position, sampledTemperature) => {
    if (!Number.isFinite(position?.x) || !Number.isFinite(position?.z)) return null;
    const {x, z} = position;
    let site = sites.get(position);
    if (!site || x !== site.x || z !== site.z) {
      const value = sampledTemperature ?? macroGraph?.getMacroLandformDetailAt?.(x, z)?.temperature;
      const meanC = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) * 60 - 20 : 20;
      site = {x, z, meanC};
      sites.set(position, site);
    }
    const hour = hourOfDay?.();
    const daylight = Number.isFinite(hour) ? 4 * Math.cos((hour - 14) * Math.PI / 12) : 0;
    const localC = site.meanC + daylight;
    switch (weather?.()) {
      case 'blizzard': case 'howling_alpine_blizzard': case 'northern_blizzard':
        return Math.min(-8, localC - 12);
      case 'snow': case 'winter_snowfall_flurry':
        return Math.min(1, localC - 6);
      case 'rain': case 'thunder_tempest_lightning': case 'coastal_monsoon':
        return localC - 3;
      default: return localC;
    }
  };
}
