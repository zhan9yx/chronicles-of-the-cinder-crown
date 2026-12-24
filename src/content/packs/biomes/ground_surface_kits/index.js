/**
 * @file src/content/packs/biomes/ground_surface_kits/index.js
 * Lazy registry for BLD-SURFACE-BIOME-URBAN-PACK-01 (24 standalone 0.05m micro-voxel surface kits).
 * Zero top-level synchronous build() calls; modules are dynamically imported on demand.
 */

export const SURFACE_KIT_IDS = Object.freeze([
  'surf_city_ceremonial_flagstone_inlay',
  'surf_city_commercial_carriageway_fan_cobble',
  'surf_city_sidewalk_curb_gutter_strip',
  'surf_city_greenbelt_treepit_verge',
  'surf_city_plaza_radial_medallion_paving',
  'surf_city_plaza_market_apron_cobble',
  'surf_city_building_colonnade_threshold',
  'surf_harbor_wet_basalt_quay_flags',
  'surf_harbor_timber_boardwalk_deck',
  'surf_city_residential_cobble_moss_lane',
  'surf_city_canal_embankment_stepped_stone',
  'surf_city_crosswalk_intersection_hub',
  'surf_postroad_rutted_cobble_verge',
  'surf_rural_dirt_wheeltrack_clover',
  'surf_forest_trail_duff_roots_pebbles',
  'surf_meadow_stepped_turf_wildflower_outcrop',
  'surf_highland_scree_lichen_boulder_bed',
  'surf_volcanic_basalt_strata_scoria_ash',
  'surf_volcanic_caldera_obsidian_fissure',
  'surf_coastal_shingle_driftwood_wet_sand',
  'surf_alpine_frost_slate_snowdrift_verge',
  'surf_steppe_dry_earth_tuft_gravel',
  'surf_swamp_peat_moss_stepping_stones',
  'surf_ruin_cracked_ashlar_overgrown_roots',
]);

export const SURFACE_KIT_LOADERS = Object.freeze({
  'surf_city_ceremonial_flagstone_inlay': () => import('./surf_city_ceremonial_flagstone_inlay.js'),
  'surf_city_commercial_carriageway_fan_cobble': () => import('./surf_city_commercial_carriageway_fan_cobble.js'),
  'surf_city_sidewalk_curb_gutter_strip': () => import('./surf_city_sidewalk_curb_gutter_strip.js'),
  'surf_city_greenbelt_treepit_verge': () => import('./surf_city_greenbelt_treepit_verge.js'),
  'surf_city_plaza_radial_medallion_paving': () => import('./surf_city_plaza_radial_medallion_paving.js'),
  'surf_city_plaza_market_apron_cobble': () => import('./surf_city_plaza_market_apron_cobble.js'),
  'surf_city_building_colonnade_threshold': () => import('./surf_city_building_colonnade_threshold.js'),
  'surf_harbor_wet_basalt_quay_flags': () => import('./surf_harbor_wet_basalt_quay_flags.js'),
  'surf_harbor_timber_boardwalk_deck': () => import('./surf_harbor_timber_boardwalk_deck.js'),
  'surf_city_residential_cobble_moss_lane': () => import('./surf_city_residential_cobble_moss_lane.js'),
  'surf_city_canal_embankment_stepped_stone': () => import('./surf_city_canal_embankment_stepped_stone.js'),
  'surf_city_crosswalk_intersection_hub': () => import('./surf_city_crosswalk_intersection_hub.js'),
  'surf_postroad_rutted_cobble_verge': () => import('./surf_postroad_rutted_cobble_verge.js'),
  'surf_rural_dirt_wheeltrack_clover': () => import('./surf_rural_dirt_wheeltrack_clover.js'),
  'surf_forest_trail_duff_roots_pebbles': () => import('./surf_forest_trail_duff_roots_pebbles.js'),
  'surf_meadow_stepped_turf_wildflower_outcrop': () => import('./surf_meadow_stepped_turf_wildflower_outcrop.js'),
  'surf_highland_scree_lichen_boulder_bed': () => import('./surf_highland_scree_lichen_boulder_bed.js'),
  'surf_volcanic_basalt_strata_scoria_ash': () => import('./surf_volcanic_basalt_strata_scoria_ash.js'),
  'surf_volcanic_caldera_obsidian_fissure': () => import('./surf_volcanic_caldera_obsidian_fissure.js'),
  'surf_coastal_shingle_driftwood_wet_sand': () => import('./surf_coastal_shingle_driftwood_wet_sand.js'),
  'surf_alpine_frost_slate_snowdrift_verge': () => import('./surf_alpine_frost_slate_snowdrift_verge.js'),
  'surf_steppe_dry_earth_tuft_gravel': () => import('./surf_steppe_dry_earth_tuft_gravel.js'),
  'surf_swamp_peat_moss_stepping_stones': () => import('./surf_swamp_peat_moss_stepping_stones.js'),
  'surf_ruin_cracked_ashlar_overgrown_roots': () => import('./surf_ruin_cracked_ashlar_overgrown_roots.js'),
});

export const SURFACE_KIT_CATALOG = Object.freeze([
  Object.freeze({"tileId":"surf_city_ceremonial_flagstone_inlay","group":"urban_zoning","subZone":"ceremonial_avenue","seamlessMode":"tile_xz","zone":"citadel","biome":"urban_capital","roadGrade":"ceremonial","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_city_commercial_carriageway_fan_cobble","group":"urban_zoning","subZone":"carriageway","seamlessMode":"strip_z","zone":"market","biome":"urban_capital","roadGrade":"commercial","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_city_sidewalk_curb_gutter_strip","group":"urban_zoning","subZone":"sidewalk_curb_gutter","seamlessMode":"strip_z","zone":"market","biome":"urban_capital","roadGrade":"commercial","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_city_greenbelt_treepit_verge","group":"urban_zoning","subZone":"greenbelt_planter","seamlessMode":"strip_z","zone":"market","biome":"urban_capital","roadGrade":"commercial","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_city_plaza_radial_medallion_paving","group":"urban_zoning","subZone":"plaza_medallion","seamlessMode":"hub_4way","zone":"market","biome":"urban_capital","roadGrade":"ceremonial","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_city_plaza_market_apron_cobble","group":"urban_zoning","subZone":"plaza_market_apron","seamlessMode":"tile_xz","zone":"market","biome":"urban_capital","roadGrade":"commercial","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_city_building_colonnade_threshold","group":"urban_zoning","subZone":"building_apron","seamlessMode":"strip_z","zone":"inner_city","biome":"urban_capital","roadGrade":"commercial","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_harbor_wet_basalt_quay_flags","group":"urban_zoning","subZone":"harbor_quay","seamlessMode":"tile_xz","zone":"harbor","biome":"coastal_harbor","roadGrade":"commercial","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_harbor_timber_boardwalk_deck","group":"urban_zoning","subZone":"harbor_boardwalk","seamlessMode":"strip_z","zone":"harbor","biome":"coastal_harbor","roadGrade":"commercial","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_city_residential_cobble_moss_lane","group":"urban_zoning","subZone":"residential_lane","seamlessMode":"strip_z","zone":"inner_city","biome":"urban_capital","roadGrade":"residential","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_city_canal_embankment_stepped_stone","group":"urban_zoning","subZone":"canal_embankment","seamlessMode":"strip_z","zone":"waterway","biome":"urban_capital","roadGrade":"commercial","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_city_crosswalk_intersection_hub","group":"urban_zoning","subZone":"intersection_hub","seamlessMode":"hub_4way","zone":"market","biome":"urban_capital","roadGrade":"commercial","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_postroad_rutted_cobble_verge","group":"wilderness_biome","subZone":"post_road","seamlessMode":"strip_z","zone":"trade_route","biome":"steppe_grassland","roadGrade":"post","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_rural_dirt_wheeltrack_clover","group":"wilderness_biome","subZone":"rural_road","seamlessMode":"strip_z","zone":"rural_road","biome":"emerald_forest","roadGrade":"rural","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_forest_trail_duff_roots_pebbles","group":"wilderness_biome","subZone":"forest_trail","seamlessMode":"strip_z","zone":"wilderness","biome":"emerald_forest","roadGrade":"trail","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_meadow_stepped_turf_wildflower_outcrop","group":"wilderness_biome","subZone":"meadow_turf","seamlessMode":"tile_xz","zone":"wilderness","biome":"emerald_forest","roadGrade":"none","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_highland_scree_lichen_boulder_bed","group":"wilderness_biome","subZone":"highland_scree","seamlessMode":"tile_xz","zone":"wilderness","biome":"highland_alpine","roadGrade":"none","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_volcanic_basalt_strata_scoria_ash","group":"wilderness_biome","subZone":"volcanic_strata","seamlessMode":"tile_xz","zone":"wilderness","biome":"volcanic_ash","roadGrade":"none","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_volcanic_caldera_obsidian_fissure","group":"wilderness_biome","subZone":"volcanic_caldera","seamlessMode":"tile_xz","zone":"wilderness","biome":"volcanic_ash","roadGrade":"none","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_coastal_shingle_driftwood_wet_sand","group":"wilderness_biome","subZone":"coastal_shore","seamlessMode":"tile_xz","zone":"wilderness","biome":"coastal_harbor","roadGrade":"none","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_alpine_frost_slate_snowdrift_verge","group":"wilderness_biome","subZone":"alpine_snow_rock","seamlessMode":"tile_xz","zone":"wilderness","biome":"highland_alpine","roadGrade":"none","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_steppe_dry_earth_tuft_gravel","group":"wilderness_biome","subZone":"steppe_earth","seamlessMode":"tile_xz","zone":"wilderness","biome":"steppe_grassland","roadGrade":"none","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_swamp_peat_moss_stepping_stones","group":"wilderness_biome","subZone":"swamp_peat","seamlessMode":"tile_xz","zone":"wilderness","biome":"emerald_forest","roadGrade":"none","datumY":6,"pbrBakeReady":true}),
  Object.freeze({"tileId":"surf_ruin_cracked_ashlar_overgrown_roots","group":"wilderness_biome","subZone":"ruin_paving","seamlessMode":"tile_xz","zone":"wilderness","biome":"universal","roadGrade":"none","datumY":6,"pbrBakeReady":true}),
]);

export async function loadSurfaceKitModule(tileId) {
  const loader = SURFACE_KIT_LOADERS[tileId];
  if (!loader) throw new Error(`Unknown ground surface kit: ${tileId}`);
  return loader();
}

export async function buildSurfaceKit(tileId, ctx = {}) {
  const mod = await loadSurfaceKitModule(tileId);
  return mod.build(tileId, ctx);
}

export default SURFACE_KIT_LOADERS;
