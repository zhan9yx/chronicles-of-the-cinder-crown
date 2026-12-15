/** Gallery previews remain inspectable. Only the world geometry path consumes this policy. */
const systems = new Map([
  ['pack_c1_weather_curtains_volumetric','weather_fx'],
  ['pack_c7_water_cascade_weather_recipes','water_weather_fx'],
  ['pack_c7_race_facial_expressions','avatar_expression'],
]);

export function replacementSystem(packId,entry={}) {
  if (systems.has(packId)) return systems.get(packId);
  const id=entry.assetId??entry.id??'';
  if (entry.category==='weather_curtain' || entry.baseClass==='VolumetricWeatherCurtainProfileBase' ||
      /^c1_weather_|^c7_atmo_|^c[34]_\w+_weather_/.test(id)) return 'weather_fx';
  if (id.startsWith('c1_settle_planner_')) return 'layout';
  if (entry.baseClass==='PolityNationArchetype' || id.startsWith('c1_settle_polity_')) return 'polity_ui';
  if (id.startsWith('c7_wzone_atlas_')) return 'wardrobe_ui';
  if (entry.category==='narrative') return 'story_data';
  if (id==='c2_sea_encounter_humpback_whale_spout_pod') return 'marine_encounter';
  return null;
}
