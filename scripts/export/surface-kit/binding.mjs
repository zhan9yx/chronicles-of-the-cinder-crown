/**
 * @file scripts/export/surface-kit/binding.mjs
 * Authoritative V5-02 24-layer PBR surface binding v2 contract definition,
 * cross-language parser/verifier (surface_binding.v2.json vs street_section.rs
 * vs seed_surface_array.gdshaderinc vs surface_kit_array_manifest.json),
 * and tamper-detection validators.
 */

import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { loadSemanticMaterialTable } from '../lib/semantic-materials.mjs';
import {
  ALLOWED_RESOLUTIONS,
  ORIENTATIONS,
  REQUIRED_FOOTPRINT_M,
  REQUIRED_GRID_SIZE,
  REQUIRED_VOXEL_SIZE_M,
  ROAD_GRADES,
  SEAMLESS_MODES,
  SURFACE_ZONES,
} from './schema.mjs';

export const SURFACE_BINDING_SCHEMA_VERSION = 2;
export const SURFACE_BINDING_LAYER_COUNT = 24;
export const DEFAULT_BINDING_PATH = 'data/asset_standards/surface_binding.v2.json';
export const DEFAULT_RUST_STREET_SECTION_PATH = 'rust/seed_core/src/relief/street_section.rs';
export const DEFAULT_SHADER_INCLUDE_PATH = 'godot/shaders/seed_surface_array.gdshaderinc';
export const DEFAULT_LOADER_SCRIPT_PATH = 'godot/scripts/seed_surface_array_loader.gd';
export const DEFAULT_MANIFEST_PATH = 'godot/assets/surface_kits/surface_kit_array_manifest.json';

const SHA256_RE = /^[a-f0-9]{64}$/;
const ZONE_SET = new Set(SURFACE_ZONES);
const GRADE_SET = new Set(ROAD_GRADES);
const ORIENTATION_SET = new Set(ORIENTATIONS);
const SEAMLESS_SET = new Set(SEAMLESS_MODES);

const NATURAL_ZONES = new Set(['natural', 'greenbelt', 'tree_pit']);
const PLAZA_ZONES = new Set(['plaza']);

/**
 * Canonical 24-layer base surface binding specification (layers 0..=23),
 * locked 1:1 with Rust `street_section.rs::surface_kits` and Godot
 * `seed_surface_array.gdshaderinc::seed_sa_kit_to_semantic_id`.
 */
export const CANONICAL_BASE_LAYERS_V2 = Object.freeze([
  {
    layerIndex: 0,
    rustConst: 'KIT_NATURAL_MEADOW',
    shaderConst: 'SEED_SA_KIT_NATURAL_MEADOW',
    kitId: 'natural_meadow',
    sourceKind: 'authored_module',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_meadow_stepped_turf_wildflower_outcrop.js',
    sourceAssetId: 'surf_meadow_stepped_turf_wildflower_outcrop',
    purpose: 'Temperate meadow turf with stepped grass tufts and wildflower outcrop',
    semanticId: 22,
    semanticMaterial: 'foliage',
    requiredMaterials: ['foliage'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['natural', 'greenbelt'],
    grades: [],
    orientation: 'world_xz',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['N0', 'N0', 'N0', 'N0'],
    heightRangeMm: [-100, 150],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 1,
    rustConst: 'KIT_NATURAL_SOIL',
    shaderConst: 'SEED_SA_KIT_NATURAL_SOIL',
    kitId: 'natural_soil',
    sourceKind: 'canonical_generator',
    sourceModule: 'scripts/export/surface-kit/canonical-kits.mjs',
    sourceAssetId: 'canonical_natural_soil',
    purpose: 'Temperate loam soil with rain-washed micro-rills, clods, and embedded field pebbles',
    semanticId: 23,
    semanticMaterial: 'soil',
    requiredMaterials: ['soil'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'timber', 'water', 'lava', 'magma'],
    zones: ['natural', 'shoulder'],
    grades: [],
    orientation: 'world_xz',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['N1', 'N1', 'N1', 'N1'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 2,
    rustConst: 'KIT_NATURAL_SCREE',
    shaderConst: 'SEED_SA_KIT_NATURAL_SCREE',
    kitId: 'natural_scree',
    sourceKind: 'authored_module',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_highland_scree_lichen_boulder_bed.js',
    sourceAssetId: 'surf_highland_scree_lichen_boulder_bed',
    purpose: 'Highland scree slope with angular rock talus and lichen boulders',
    semanticId: 2,
    semanticMaterial: 'stone',
    requiredMaterials: ['stone'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['natural'],
    grades: [],
    orientation: 'world_xz',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['N2', 'N2', 'N2', 'N2'],
    heightRangeMm: [-100, 150],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 3,
    rustConst: 'KIT_NATURAL_ROCK',
    shaderConst: 'SEED_SA_KIT_NATURAL_ROCK',
    kitId: 'natural_rock',
    sourceKind: 'canonical_generator',
    sourceModule: 'scripts/export/surface-kit/canonical-kits.mjs',
    sourceAssetId: 'canonical_natural_rock',
    purpose: 'Weathered limestone and greywacke bedrock strata with bedding fractures and sparse lichen',
    semanticId: 2,
    semanticMaterial: 'stone',
    requiredMaterials: ['stone'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['natural'],
    grades: [],
    orientation: 'world_xz',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['N3', 'N3', 'N3', 'N3'],
    heightRangeMm: [-120, 150],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 4,
    rustConst: 'KIT_NATURAL_FOREST_DUFF',
    shaderConst: 'SEED_SA_KIT_NATURAL_FOREST_DUFF',
    kitId: 'natural_forest_duff',
    sourceKind: 'canonical_generator',
    sourceModule: 'scripts/export/surface-kit/canonical-kits.mjs',
    sourceAssetId: 'canonical_natural_forest_duff',
    purpose: 'Woodland forest floor humus with fallen leaf litter, pine needles, and root ribs',
    semanticId: 23,
    semanticMaterial: 'soil',
    requiredMaterials: ['soil', 'foliage'],
    forbiddenMaterials: ['snow', 'ice', 'glaze', 'water', 'lava', 'magma'],
    zones: ['natural'],
    grades: [],
    orientation: 'world_xz',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['N4', 'N4', 'N4', 'N4'],
    heightRangeMm: [-100, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 5,
    rustConst: 'KIT_NATURAL_SAND',
    shaderConst: 'SEED_SA_KIT_NATURAL_SAND',
    kitId: 'natural_sand',
    sourceKind: 'authored_module',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_coastal_shingle_driftwood_wet_sand.js',
    sourceAssetId: 'surf_coastal_shingle_driftwood_wet_sand',
    purpose: 'Coastal sand bed with fine shingle and driftwood grain',
    semanticId: 24,
    semanticMaterial: 'sand',
    requiredMaterials: ['sand'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['natural'],
    grades: [],
    orientation: 'world_xz',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['N5', 'N5', 'N5', 'N5'],
    heightRangeMm: [-100, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 6,
    rustConst: 'KIT_ASHLAR_CEREMONIAL',
    shaderConst: 'SEED_SA_KIT_ASHLAR_CEREMONIAL',
    kitId: 'ashlar_ceremonial',
    sourceKind: 'authored_module',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_city_ceremonial_flagstone_inlay.js',
    sourceAssetId: 'surf_city_ceremonial_flagstone_inlay',
    purpose: 'Ceremonial grand avenue cut ashlar flagstones with metallic trim inlay',
    semanticId: 3,
    semanticMaterial: 'ashlar',
    requiredMaterials: ['ashlar'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['carriageway', 'plaza'],
    grades: ['ceremonial'],
    orientation: 'road_sd',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['U6', 'U6', 'U6', 'U6'],
    heightRangeMm: [-100, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 7,
    rustConst: 'KIT_COBBLE_COMMERCIAL',
    shaderConst: 'SEED_SA_KIT_COBBLE_COMMERCIAL',
    kitId: 'cobble_commercial',
    sourceKind: 'authored_module',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_city_commercial_carriageway_fan_cobble.js',
    sourceAssetId: 'surf_city_commercial_carriageway_fan_cobble',
    purpose: 'Commercial urban street fan-arch cobblestone carriageway',
    semanticId: 2,
    semanticMaterial: 'stone',
    requiredMaterials: ['stone'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['carriageway'],
    grades: ['commercial'],
    orientation: 'road_sd',
    seamlessMode: 'strip_z',
    physicalSizeM: [4, 4],
    edgeCodes: ['U7N', 'U7E', 'U7N', 'U7W'],
    heightRangeMm: [-100, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 8,
    rustConst: 'KIT_COBBLE_RESIDENTIAL',
    shaderConst: 'SEED_SA_KIT_COBBLE_RESIDENTIAL',
    kitId: 'cobble_residential',
    sourceKind: 'authored_module',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_city_residential_cobble_moss_lane.js',
    sourceAssetId: 'surf_city_residential_cobble_moss_lane',
    purpose: 'Residential lane weathered river-cobbles with mossy joints',
    semanticId: 2,
    semanticMaterial: 'stone',
    requiredMaterials: ['stone'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['carriageway', 'sidewalk'],
    grades: ['residential'],
    orientation: 'road_sd',
    seamlessMode: 'strip_z',
    physicalSizeM: [4, 4],
    edgeCodes: ['U8N', 'U8E', 'U8N', 'U8W'],
    heightRangeMm: [-100, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 9,
    rustConst: 'KIT_COBBLE_POST_ROAD',
    shaderConst: 'SEED_SA_KIT_COBBLE_POST_ROAD',
    kitId: 'cobble_post_road',
    sourceKind: 'authored_module',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_postroad_rutted_cobble_verge.js',
    sourceAssetId: 'surf_postroad_rutted_cobble_verge',
    purpose: 'Post road rutted limestone cobble carriageway with compacted gravel verges',
    semanticId: 2,
    semanticMaterial: 'stone',
    requiredMaterials: ['stone'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['carriageway', 'shoulder'],
    grades: ['post', 'rural'],
    orientation: 'road_sd',
    seamlessMode: 'strip_z',
    physicalSizeM: [4, 4],
    edgeCodes: ['W9N', 'W9E', 'W9N', 'W9W'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 10,
    rustConst: 'KIT_GUTTER_CHANNEL_STONE',
    shaderConst: 'SEED_SA_KIT_GUTTER_CHANNEL_STONE',
    kitId: 'gutter_channel_stone',
    sourceKind: 'canonical_generator',
    sourceModule: 'scripts/export/surface-kit/canonical-kits.mjs',
    sourceAssetId: 'canonical_gutter_channel_stone',
    purpose: 'Carved urban stone street drainage gutter trough with raised cheek blocks (dry shell)',
    semanticId: 2,
    semanticMaterial: 'stone',
    requiredMaterials: ['stone'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'timber', 'water', 'lava', 'magma'],
    zones: ['gutter'],
    grades: ['ceremonial', 'commercial', 'residential'],
    orientation: 'road_sd',
    seamlessMode: 'strip_z',
    physicalSizeM: [4, 4],
    edgeCodes: ['U10N', 'U10E', 'U10N', 'U10W'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 11,
    rustConst: 'KIT_GUTTER_IRON_GRATE',
    shaderConst: 'SEED_SA_KIT_GUTTER_IRON_GRATE',
    kitId: 'gutter_iron_grate',
    sourceKind: 'canonical_generator',
    sourceModule: 'scripts/export/surface-kit/canonical-kits.mjs',
    sourceAssetId: 'canonical_gutter_iron_grate',
    purpose: 'Cast-iron urban storm drainage grate bars seated in dressed stone catch-basin frame',
    semanticId: 11,
    semanticMaterial: 'iron',
    requiredMaterials: ['iron', 'stone'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'timber', 'water', 'lava', 'magma'],
    zones: ['gutter'],
    grades: ['ceremonial', 'commercial', 'residential'],
    orientation: 'road_sd',
    seamlessMode: 'strip_z',
    physicalSizeM: [4, 4],
    edgeCodes: ['U11N', 'U11E', 'U11N', 'U11W'],
    heightRangeMm: [-150, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 12,
    rustConst: 'KIT_CURB_DRESSED_STONE',
    shaderConst: 'SEED_SA_KIT_CURB_DRESSED_STONE',
    kitId: 'curb_dressed_stone',
    sourceKind: 'canonical_generator',
    sourceModule: 'scripts/export/surface-kit/canonical-kits.mjs',
    sourceAssetId: 'canonical_curb_dressed_stone',
    purpose: 'Precision-dressed monolithic urban granite curbstone with chamfered outer nose',
    semanticId: 3,
    semanticMaterial: 'ashlar',
    requiredMaterials: ['ashlar'],
    forbiddenMaterials: ['glaze', 'thatch', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['curb', 'tree_pit'],
    grades: ['ceremonial', 'commercial', 'residential'],
    orientation: 'road_sd',
    seamlessMode: 'strip_z',
    physicalSizeM: [4, 4],
    edgeCodes: ['U12N', 'U12E', 'U12N', 'U12W'],
    heightRangeMm: [-100, 150],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 13,
    rustConst: 'KIT_SIDEWALK_FLAGSTONE',
    shaderConst: 'SEED_SA_KIT_SIDEWALK_FLAGSTONE',
    kitId: 'sidewalk_flagstone',
    sourceKind: 'canonical_generator',
    sourceModule: 'scripts/export/surface-kit/canonical-kits.mjs',
    sourceAssetId: 'canonical_sidewalk_flagstone',
    purpose: 'Running-bond dressed urban sidewalk limestone flagstones with crisp mortar joints',
    semanticId: 3,
    semanticMaterial: 'ashlar',
    requiredMaterials: ['ashlar'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['sidewalk'],
    grades: ['ceremonial', 'commercial'],
    orientation: 'road_sd',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['U13', 'U13', 'U13', 'U13'],
    heightRangeMm: [-100, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 14,
    rustConst: 'KIT_FRONTAGE_APRON_TILE',
    shaderConst: 'SEED_SA_KIT_FRONTAGE_APRON_TILE',
    kitId: 'frontage_apron_tile',
    sourceKind: 'canonical_generator',
    sourceModule: 'scripts/export/surface-kit/canonical-kits.mjs',
    sourceAssetId: 'canonical_frontage_apron_tile',
    purpose: 'Kiln-fired terracotta and slate quarry frontage apron tiles with limestone threshold trim',
    semanticId: 6,
    semanticMaterial: 'tile',
    requiredMaterials: ['tile', 'ashlar'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['frontage'],
    grades: ['ceremonial', 'commercial', 'residential'],
    orientation: 'road_sd',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['U14', 'U14', 'U14', 'U14'],
    heightRangeMm: [-100, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 15,
    rustConst: 'KIT_PLAZA_MOSAIC_ASHLAR',
    shaderConst: 'SEED_SA_KIT_PLAZA_MOSAIC_ASHLAR',
    kitId: 'plaza_mosaic_ashlar',
    sourceKind: 'authored_module',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_city_plaza_radial_medallion_paving.js',
    sourceAssetId: 'surf_city_plaza_radial_medallion_paving',
    purpose: 'Civic plaza radial mosaic ashlar medallion paving for polar_plaza sampling',
    semanticId: 3,
    semanticMaterial: 'ashlar',
    requiredMaterials: ['ashlar'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['plaza'],
    grades: ['ceremonial'],
    orientation: 'polar_plaza',
    seamlessMode: 'hub_4way',
    physicalSizeM: [4, 4],
    edgeCodes: ['U15', 'U15', 'U15', 'U15'],
    heightRangeMm: [-100, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 16,
    rustConst: 'KIT_QUAY_HARBOR_SLAB',
    shaderConst: 'SEED_SA_KIT_QUAY_HARBOR_SLAB',
    kitId: 'quay_harbor_slab',
    sourceKind: 'authored_module',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_harbor_wet_basalt_quay_flags.js',
    sourceAssetId: 'surf_harbor_wet_basalt_quay_flags',
    purpose: 'Waterfront harbor cut basalt quay stone flagstones with iron mooring hardware',
    semanticId: 3,
    semanticMaterial: 'ashlar',
    requiredMaterials: ['stone'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'timber', 'water', 'lava', 'magma'],
    zones: ['quay'],
    grades: ['commercial'],
    orientation: 'road_sd',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['U16', 'U16', 'U16', 'U16'],
    heightRangeMm: [-100, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 17,
    rustConst: 'KIT_CROSSING_SETT',
    shaderConst: 'SEED_SA_KIT_CROSSING_SETT',
    kitId: 'crossing_sett',
    sourceKind: 'authored_module',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_city_crosswalk_intersection_hub.js',
    sourceAssetId: 'surf_city_crosswalk_intersection_hub',
    purpose: 'Pedestrian crossing dressed sett stones and 4-way intersection hub paving',
    semanticId: 2,
    semanticMaterial: 'stone',
    requiredMaterials: ['stone', 'ashlar'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['crossing'],
    grades: ['ceremonial', 'commercial'],
    orientation: 'road_sd',
    seamlessMode: 'hub_4way',
    physicalSizeM: [4, 4],
    edgeCodes: ['U17', 'U17', 'U17', 'U17'],
    heightRangeMm: [-100, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 18,
    rustConst: 'KIT_STAIR_TREAD_STONE',
    shaderConst: 'SEED_SA_KIT_STAIR_TREAD_STONE',
    kitId: 'stair_tread_stone',
    sourceKind: 'canonical_generator',
    sourceModule: 'scripts/export/surface-kit/canonical-kits.mjs',
    sourceAssetId: 'canonical_stair_tread_stone',
    purpose: 'Cut stone stair treads with bullnose nosings, anti-slip traction grooves, and worn center',
    semanticId: 2,
    semanticMaterial: 'stone',
    requiredMaterials: ['stone', 'ashlar'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'timber', 'foliage', 'water', 'lava', 'magma'],
    zones: ['stairs'],
    grades: ['ceremonial', 'commercial', 'residential'],
    orientation: 'road_sd',
    seamlessMode: 'strip_z',
    physicalSizeM: [4, 4],
    edgeCodes: ['U18N', 'U18E', 'U18N', 'U18W'],
    heightRangeMm: [-100, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 19,
    rustConst: 'KIT_BRIDGE_DECK_MASONRY',
    shaderConst: 'SEED_SA_KIT_BRIDGE_DECK_MASONRY',
    kitId: 'bridge_deck_masonry',
    sourceKind: 'canonical_generator',
    sourceModule: 'scripts/export/surface-kit/canonical-kits.mjs',
    sourceAssetId: 'canonical_bridge_deck_masonry',
    purpose: 'Load-bearing interlocking stone masonry bridge deck with wheel runners and iron tie-clamps',
    semanticId: 2,
    semanticMaterial: 'stone',
    requiredMaterials: ['stone', 'ashlar'],
    forbiddenMaterials: ['timber', 'glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['bridge'],
    grades: ['ceremonial', 'commercial', 'post'],
    orientation: 'road_sd',
    seamlessMode: 'strip_z',
    physicalSizeM: [4, 4],
    edgeCodes: ['U19N', 'U19E', 'U19N', 'U19W'],
    heightRangeMm: [-100, 150],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 20,
    rustConst: 'KIT_RUTTED_EARTH_TRACK',
    shaderConst: 'SEED_SA_KIT_RUTTED_EARTH_TRACK',
    kitId: 'rutted_earth_track',
    sourceKind: 'authored_module',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_rural_dirt_wheeltrack_clover.js',
    sourceAssetId: 'surf_rural_dirt_wheeltrack_clover',
    purpose: 'Rural compacted dirt track with twin sunken wagon wheel ruts and clover crown',
    semanticId: 23,
    semanticMaterial: 'soil',
    requiredMaterials: ['soil'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['carriageway', 'shoulder'],
    grades: ['post', 'rural'],
    orientation: 'road_sd',
    seamlessMode: 'strip_z',
    physicalSizeM: [4, 4],
    edgeCodes: ['W20N', 'W20E', 'W20N', 'W20W'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 21,
    rustConst: 'KIT_GRAVEL_SHOULDER',
    shaderConst: 'SEED_SA_KIT_GRAVEL_SHOULDER',
    kitId: 'gravel_shoulder',
    sourceKind: 'canonical_generator',
    sourceModule: 'scripts/export/surface-kit/canonical-kits.mjs',
    sourceAssetId: 'canonical_gravel_shoulder',
    purpose: 'Crushed-stone road shoulder transitioning laterally into compacted earth and roadside tufts',
    semanticId: 2,
    semanticMaterial: 'stone',
    requiredMaterials: ['stone', 'soil'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['shoulder', 'carriageway'],
    grades: ['post', 'rural', 'residential'],
    orientation: 'road_sd',
    seamlessMode: 'strip_z',
    physicalSizeM: [4, 4],
    edgeCodes: ['W21N', 'W21E', 'W21N', 'W21W'],
    heightRangeMm: [-100, 150],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 22,
    rustConst: 'KIT_TRAIL_COMPACTED_DUFF',
    shaderConst: 'SEED_SA_KIT_TRAIL_COMPACTED_DUFF',
    kitId: 'trail_compacted_duff',
    sourceKind: 'authored_module',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_forest_trail_duff_roots_pebbles.js',
    sourceAssetId: 'surf_forest_trail_duff_roots_pebbles',
    purpose: 'Forest footpath of compacted woodland duff, exposed roots, and trail pebbles',
    semanticId: 23,
    semanticMaterial: 'soil',
    requiredMaterials: ['soil', 'foliage'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['trail'],
    grades: ['trail'],
    orientation: 'road_sd',
    seamlessMode: 'strip_z',
    physicalSizeM: [4, 4],
    edgeCodes: ['W22N', 'W22E', 'W22N', 'W22W'],
    heightRangeMm: [-100, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
  {
    layerIndex: 23,
    rustConst: 'KIT_TREE_PIT_MULCH_SOIL',
    shaderConst: 'SEED_SA_KIT_TREE_PIT_MULCH_SOIL',
    kitId: 'tree_pit_mulch_soil',
    sourceKind: 'canonical_generator',
    sourceModule: 'scripts/export/surface-kit/canonical-kits.mjs',
    sourceAssetId: 'canonical_tree_pit_mulch_soil',
    purpose: 'Urban tree-pit composted loam soil with shredded bark mulch chips and shade moss',
    semanticId: 23,
    semanticMaterial: 'soil',
    requiredMaterials: ['soil', 'timber'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    zones: ['tree_pit', 'greenbelt'],
    grades: ['ceremonial', 'commercial'],
    orientation: 'world_xz',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['U23', 'U23', 'U23', 'U23'],
    heightRangeMm: [-100, 120],
    supportsWetness: true,
    supportsSnow: true,
  },
]);

/**
 * Specialized regional, geological, and composite surface kits explicitly
 * isolated from base layers 0..=23 so they NEVER overwrite or corrupt the
 * Rust/Godot 24-layer street/ground array contract.
 */
export const EXTENSION_KITS_V2 = Object.freeze([
  {
    extensionId: 'ext_swamp_peat_moss_stepping_stones',
    sourceAssetId: 'surf_swamp_peat_moss_stepping_stones',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_swamp_peat_moss_stepping_stones.js',
    previousMisboundLayerIndex: 1,
    reason: 'Regional wetland swamp peat and stepping stones; must not overwrite base layer 1 (natural_soil)',
    semanticId: 23,
    semanticMaterial: 'soil',
    zones: ['natural'],
    grades: [],
    biomes: ['swamp', 'marsh', 'wetland'],
    orientation: 'world_xz',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['X01', 'X01', 'X01', 'X01'],
    forbidBaseLayerOverwrite: true,
  },
  {
    extensionId: 'ext_volcanic_basalt_strata_scoria_ash',
    sourceAssetId: 'surf_volcanic_basalt_strata_scoria_ash',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_volcanic_basalt_strata_scoria_ash.js',
    previousMisboundLayerIndex: 3,
    reason: 'Volcanic basalt strata and scoria ash; isolated to volcanic regional extension array',
    semanticId: 2,
    semanticMaterial: 'stone',
    zones: ['natural'],
    grades: [],
    biomes: ['volcanic', 'caldera', 'ashlands'],
    orientation: 'world_xz',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['X03', 'X03', 'X03', 'X03'],
    forbidBaseLayerOverwrite: true,
  },
  {
    extensionId: 'ext_alpine_frost_slate_snowdrift_verge',
    sourceAssetId: 'surf_alpine_frost_slate_snowdrift_verge',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_alpine_frost_slate_snowdrift_verge.js',
    previousMisboundLayerIndex: 4,
    reason: 'Alpine frost slate and snowdrift; must not overwrite base layer 4 (natural_forest_duff)',
    semanticId: 2,
    semanticMaterial: 'stone',
    zones: ['natural'],
    grades: [],
    biomes: ['alpine', 'tundra', 'glacier'],
    orientation: 'world_xz',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['X04', 'X04', 'X04', 'X04'],
    forbidBaseLayerOverwrite: true,
  },
  {
    extensionId: 'ext_city_canal_embankment_stepped_stone',
    sourceAssetId: 'surf_city_canal_embankment_stepped_stone',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_city_canal_embankment_stepped_stone.js',
    previousMisboundLayerIndex: 10,
    reason: 'Canal embankment stepped masonry; separated from street gutter channel stone (layer 10)',
    semanticId: 3,
    semanticMaterial: 'ashlar',
    zones: ['quay'],
    grades: ['commercial'],
    biomes: ['capital_canal', 'harbor'],
    orientation: 'road_sd',
    seamlessMode: 'strip_z',
    physicalSizeM: [4, 4],
    edgeCodes: ['X10N', 'X10E', 'X10N', 'X10W'],
    forbidBaseLayerOverwrite: true,
  },
  {
    extensionId: 'ext_volcanic_caldera_obsidian_fissure',
    sourceAssetId: 'surf_volcanic_caldera_obsidian_fissure',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_volcanic_caldera_obsidian_fissure.js',
    previousMisboundLayerIndex: 11,
    reason: 'Volcanic obsidian fissure (glaze/soil/stone); critically conflicted with layer 11 (gutter_iron_grate)',
    semanticId: 27,
    semanticMaterial: 'glaze',
    zones: ['natural'],
    grades: [],
    biomes: ['volcanic_caldera', 'obsidian_rift'],
    orientation: 'world_xz',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['X11', 'X11', 'X11', 'X11'],
    forbidBaseLayerOverwrite: true,
  },
  {
    extensionId: 'ext_city_plaza_market_apron_cobble',
    sourceAssetId: 'surf_city_plaza_market_apron_cobble',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_city_plaza_market_apron_cobble.js',
    previousMisboundLayerIndex: 12,
    reason: 'Market plaza cobble apron; must not overwrite base layer 12 (curb_dressed_stone)',
    semanticId: 2,
    semanticMaterial: 'stone',
    zones: ['plaza', 'frontage'],
    grades: ['commercial'],
    biomes: ['capital_market'],
    orientation: 'world_xz',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['X12', 'X12', 'X12', 'X12'],
    forbidBaseLayerOverwrite: true,
  },
  {
    extensionId: 'ext_city_sidewalk_curb_gutter_strip',
    sourceAssetId: 'surf_city_sidewalk_curb_gutter_strip',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_city_sidewalk_curb_gutter_strip.js',
    previousMisboundLayerIndex: 13,
    reason: 'Composite sidewalk+curb+gutter reference strip; replaced on layer 13 by pure sidewalk_flagstone',
    semanticId: 3,
    semanticMaterial: 'ashlar',
    zones: ['sidewalk', 'curb', 'gutter'],
    grades: ['ceremonial', 'commercial'],
    biomes: ['capital_street'],
    orientation: 'road_sd',
    seamlessMode: 'strip_z',
    physicalSizeM: [4, 4],
    edgeCodes: ['X13N', 'X13E', 'X13N', 'X13W'],
    forbidBaseLayerOverwrite: true,
  },
  {
    extensionId: 'ext_city_building_colonnade_threshold',
    sourceAssetId: 'surf_city_building_colonnade_threshold',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_city_building_colonnade_threshold.js',
    previousMisboundLayerIndex: 14,
    reason: 'Ashlar colonnade threshold slab (0% tile); separated from layer 14 (frontage_apron_tile, semantic tile)',
    semanticId: 3,
    semanticMaterial: 'ashlar',
    zones: ['frontage', 'sidewalk'],
    grades: ['ceremonial', 'commercial'],
    biomes: ['capital_colonnade'],
    orientation: 'road_sd',
    seamlessMode: 'strip_z',
    physicalSizeM: [4, 4],
    edgeCodes: ['X14N', 'X14E', 'X14N', 'X14W'],
    forbidBaseLayerOverwrite: true,
  },
  {
    extensionId: 'ext_ruin_cracked_ashlar_overgrown_roots',
    sourceAssetId: 'surf_ruin_cracked_ashlar_overgrown_roots',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_ruin_cracked_ashlar_overgrown_roots.js',
    previousMisboundLayerIndex: 18,
    reason: 'Overgrown ancient ruin ashlar; must not overwrite base layer 18 (stair_tread_stone)',
    semanticId: 3,
    semanticMaterial: 'ashlar',
    zones: ['natural', 'plaza'],
    grades: [],
    biomes: ['ancient_ruin', 'overgrown_keep'],
    orientation: 'world_xz',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['X18', 'X18', 'X18', 'X18'],
    forbidBaseLayerOverwrite: true,
  },
  {
    extensionId: 'ext_harbor_timber_boardwalk_deck',
    sourceAssetId: 'surf_harbor_timber_boardwalk_deck',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_harbor_timber_boardwalk_deck.js',
    previousMisboundLayerIndex: 19,
    reason: 'Harbor timber boardwalk planks; must not overwrite base layer 19 (bridge_deck_masonry)',
    semanticId: 5,
    semanticMaterial: 'timber',
    zones: ['quay', 'bridge'],
    grades: ['commercial'],
    biomes: ['harbor_pier', 'dock'],
    orientation: 'road_sd',
    seamlessMode: 'strip_z',
    physicalSizeM: [4, 4],
    edgeCodes: ['X19N', 'X19E', 'X19N', 'X19W'],
    forbidBaseLayerOverwrite: true,
  },
  {
    extensionId: 'ext_steppe_dry_earth_tuft_gravel',
    sourceAssetId: 'surf_steppe_dry_earth_tuft_gravel',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_steppe_dry_earth_tuft_gravel.js',
    previousMisboundLayerIndex: 21,
    reason: 'Arid steppe dry earth (75% soil, world_xz); isolated from road-aligned gravel_shoulder (layer 21)',
    semanticId: 23,
    semanticMaterial: 'soil',
    zones: ['natural', 'shoulder'],
    grades: ['post', 'rural'],
    biomes: ['steppe', 'savanna'],
    orientation: 'world_xz',
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['X21', 'X21', 'X21', 'X21'],
    forbidBaseLayerOverwrite: true,
  },
  {
    extensionId: 'ext_city_greenbelt_treepit_verge',
    sourceAssetId: 'surf_city_greenbelt_treepit_verge',
    sourceModule: 'src/content/packs/biomes/ground_surface_kits/surf_city_greenbelt_treepit_verge.js',
    previousMisboundLayerIndex: 23,
    reason: 'Road-aligned strip_z greenbelt verge; replaced on layer 23 by world_xz tile_xz tree_pit_mulch_soil',
    semanticId: 23,
    semanticMaterial: 'soil',
    zones: ['tree_pit', 'greenbelt'],
    grades: ['ceremonial', 'commercial'],
    biomes: ['capital_boulevard'],
    orientation: 'road_sd',
    seamlessMode: 'strip_z',
    physicalSizeM: [4, 4],
    edgeCodes: ['X23N', 'X23E', 'X23N', 'X23W'],
    forbidBaseLayerOverwrite: true,
  },
]);

/**
 * Expected orientation for a layer given its primary zone, matching
 * `seed_surface_array.gdshaderinc` (`seed_sa_is_natural_zone`, `SEED_SA_ZONE_PLAZA`,
 * `seed_sa_is_road_aligned_zone`).
 */
export function expectedOrientationForPrimaryZone(primaryZone) {
  if (PLAZA_ZONES.has(primaryZone)) return 'polar_plaza';
  if (NATURAL_ZONES.has(primaryZone)) return 'world_xz';
  return 'road_sd';
}

/**
 * Parses `pub mod surface_kits { pub const KIT_*: u16 = N; }` from street_section.rs.
 */
export function parseRustSurfaceKits(rustSource) {
  const modMatch = rustSource.match(/pub\s+mod\s+surface_kits\s*\{([\s\S]*?)\n\}/);
  if (!modMatch) {
    throw new Error('Could not locate `pub mod surface_kits { ... }` in street_section.rs');
  }
  const body = modMatch[1];
  const countMatch = body.match(/pub\s+const\s+KIT_COUNT:\s*u16\s*=\s*(\d+)\s*;/);
  const kitCount = countMatch ? Number(countMatch[1]) : null;
  const kits = [];
  const re = /pub\s+const\s+(KIT_[A-Z0-9_]+):\s*u16\s*=\s*(\d+)\s*;/g;
  for (const m of body.matchAll(re)) {
    const constName = m[1];
    if (constName === 'KIT_COUNT') continue;
    kits.push({
      rustConst: constName,
      kitId: constName.replace(/^KIT_/, '').toLowerCase(),
      layerIndex: Number(m[2]),
    });
  }
  kits.sort((a, b) => a.layerIndex - b.layerIndex);
  return { kitCount, kits };
}

/**
 * Parses `SEED_SA_KIT_*` constants and `seed_sa_kit_to_semantic_id` mapping from
 * `godot/shaders/seed_surface_array.gdshaderinc`.
 */
export function parseShaderSurfaceBindings(shaderSource) {
  const kitCountMatch = shaderSource.match(/const\s+int\s+SEED_SA_KIT_COUNT\s*=\s*(\d+)\s*;/);
  const bindingVerMatch = shaderSource.match(/const\s+int\s+SEED_SA_BINDING_VERSION\s*=\s*(\d+)\s*;/);
  const kits = [];
  const constRe = /const\s+int\s+(SEED_SA_KIT_[A-Z0-9_]+)\s*=\s*(\d+)\s*;/g;
  const constMap = new Map();
  for (const m of shaderSource.matchAll(constRe)) {
    const name = m[1];
    if (name === 'SEED_SA_KIT_COUNT') continue;
    const idx = Number(m[2]);
    constMap.set(name, idx);
    kits.push({
      shaderConst: name,
      kitId: name.replace(/^SEED_SA_KIT_/, '').toLowerCase(),
      layerIndex: idx,
    });
  }
  kits.sort((a, b) => a.layerIndex - b.layerIndex);

  // Extract seed_sa_kit_to_semantic_id function body and evaluate for every layer 0..23
  const fnMatch = shaderSource.match(/int\s+seed_sa_kit_to_semantic_id\s*\([^)]*\)\s*\{([\s\S]*?)\n\}/);
  if (!fnMatch) {
    throw new Error('Could not locate `seed_sa_kit_to_semantic_id` in seed_surface_array.gdshaderinc');
  }
  const fnBody = fnMatch[1];

  const semanticByLayer = new Map();
  for (let idx = 0; idx < SURFACE_BINDING_LAYER_COUNT; idx += 1) {
    let matchedSem = null;
    const lines = fnBody.split('\n');
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i].trim();
      const ifMatch = line.match(/^if\s*\(([^)]+)\)\s*\{/);
      if (ifMatch) {
        const cond = ifMatch[1];
        // Ignore zone-only fallback check
        if (cond.includes('zone_id') && !cond.includes('kit_id')) continue;
        // Collect all `kit_id == <val>` checks
        let hit = false;
        const eqRe = /kit_id\s*==\s*([A-Z0-9_]+|\d+)/g;
        for (const em of cond.matchAll(eqRe)) {
          const tok = em[1];
          const val = /^\d+$/.test(tok) ? Number(tok) : constMap.get(tok);
          if (val === idx) {
            hit = true;
            break;
          }
        }
        if (hit) {
          const nextLine = (lines[i + 1] ?? '').trim();
          const retMatch = nextLine.match(/^return\s+(\d+)\s*;/);
          if (retMatch) {
            matchedSem = Number(retMatch[1]);
            break;
          }
        }
      }
    }
    if (matchedSem === null) {
      const allReturns = [...fnBody.matchAll(/return\s+(\d+)\s*;/g)];
      matchedSem = allReturns.length > 0 ? Number(allReturns[allReturns.length - 1][1]) : null;
    }
    semanticByLayer.set(idx, matchedSem);
  }

  return {
    kitCount: kitCountMatch ? Number(kitCountMatch[1]) : null,
    bindingVersion: bindingVerMatch ? Number(bindingVerMatch[1]) : null,
    kits,
    semanticByLayer,
  };
}

/**
 * Validates a `surface_binding.v2.json` object structurally and semantically.
 */
export function validateSurfaceBindingV2(binding, { requireHashes = true, table = loadSemanticMaterialTable() } = {}) {
  const errors = [];
  if (!binding || typeof binding !== 'object' || Array.isArray(binding)) {
    return { valid: false, errors: ['surface_binding.v2.json must be a JSON object'] };
  }

  if (binding.schemaVersion !== SURFACE_BINDING_SCHEMA_VERSION) {
    errors.push(`schemaVersion must be ${SURFACE_BINDING_SCHEMA_VERSION}, got ${binding.schemaVersion}`);
  }
  if (binding.layerCount !== SURFACE_BINDING_LAYER_COUNT) {
    errors.push(`layerCount must be ${SURFACE_BINDING_LAYER_COUNT}, got ${binding.layerCount}`);
  }
  if (
    !Array.isArray(binding.physicalSizeM) ||
    binding.physicalSizeM.length !== 2 ||
    binding.physicalSizeM[0] !== REQUIRED_FOOTPRINT_M ||
    binding.physicalSizeM[1] !== REQUIRED_FOOTPRINT_M
  ) {
    errors.push(`physicalSizeM must be [${REQUIRED_FOOTPRINT_M}, ${REQUIRED_FOOTPRINT_M}]`);
  }
  if (
    !Array.isArray(binding.voxelGrid) ||
    binding.voxelGrid.length !== 2 ||
    binding.voxelGrid[0] !== REQUIRED_GRID_SIZE ||
    binding.voxelGrid[1] !== REQUIRED_GRID_SIZE
  ) {
    errors.push(`voxelGrid must be [${REQUIRED_GRID_SIZE}, ${REQUIRED_GRID_SIZE}]`);
  }
  if (typeof binding.voxelSizeM !== 'number' || Math.abs(binding.voxelSizeM - REQUIRED_VOXEL_SIZE_M) > 1e-9) {
    errors.push(`voxelSizeM must be ${REQUIRED_VOXEL_SIZE_M}`);
  }
  if (!ALLOWED_RESOLUTIONS.includes(binding.resolution)) {
    errors.push(`resolution must be one of ${ALLOWED_RESOLUTIONS.join(', ')}`);
  }

  if (!Array.isArray(binding.layers) || binding.layers.length !== SURFACE_BINDING_LAYER_COUNT) {
    errors.push(`layers must contain exactly ${SURFACE_BINDING_LAYER_COUNT} entries`);
    return { valid: false, errors };
  }

  const seenIndices = new Set();
  const seenKitIds = new Set();
  const extensionAssetIds = new Set(
    Array.isArray(binding.extensionKits) ? binding.extensionKits.map((e) => e.sourceAssetId) : []
  );

  for (let i = 0; i < binding.layers.length; i += 1) {
    const layer = binding.layers[i];
    const prefix = `layers[${i}]`;
    if (layer.layerIndex !== i) {
      errors.push(`${prefix}: expected sequential layerIndex ${i}, got ${layer.layerIndex}`);
    }
    if (seenIndices.has(layer.layerIndex)) {
      errors.push(`${prefix}: duplicate layerIndex ${layer.layerIndex}`);
    }
    seenIndices.add(layer.layerIndex);

    if (typeof layer.kitId !== 'string' || !/^[a-z][a-z0-9_]{2,63}$/.test(layer.kitId)) {
      errors.push(`${prefix}: invalid kitId "${layer.kitId}"`);
    } else if (seenKitIds.has(layer.kitId)) {
      errors.push(`${prefix}: duplicate kitId "${layer.kitId}"`);
    }
    seenKitIds.add(layer.kitId);

    if (extensionAssetIds.has(layer.sourceAssetId) || extensionAssetIds.has(layer.kitId)) {
      errors.push(`${prefix}: specialized extension kit "${layer.sourceAssetId ?? layer.kitId}" must NEVER overwrite base layer ${layer.layerIndex}`);
    }

    const semEntry = table.byId.get(layer.semanticId);
    if (!semEntry) {
      errors.push(`${prefix}: unknown semanticId ${layer.semanticId}`);
    } else if (layer.semanticMaterial && semEntry.key !== layer.semanticMaterial) {
      errors.push(`${prefix}: semanticId ${layer.semanticId} resolves to "${semEntry.key}", not "${layer.semanticMaterial}"`);
    }

    if (!Array.isArray(layer.zones) || layer.zones.length === 0) {
      errors.push(`${prefix}: zones must be a non-empty array`);
    } else {
      for (const z of layer.zones) {
        if (!ZONE_SET.has(z)) errors.push(`${prefix}: invalid zone "${z}"`);
      }
      const expectedOrient = expectedOrientationForPrimaryZone(layer.zones[0]);
      if (layer.orientation !== expectedOrient) {
        errors.push(
          `${prefix} (${layer.kitId}): orientation "${layer.orientation}" mismatches primary zone "${layer.zones[0]}" (expected "${expectedOrient}")`
        );
      }
    }

    if (!Array.isArray(layer.grades)) {
      errors.push(`${prefix}: grades must be an array`);
    } else {
      for (const g of layer.grades) {
        if (!GRADE_SET.has(g)) errors.push(`${prefix}: invalid grade "${g}"`);
      }
    }

    if (!ORIENTATION_SET.has(layer.orientation)) {
      errors.push(`${prefix}: invalid orientation "${layer.orientation}"`);
    }
    if (!SEAMLESS_SET.has(layer.seamlessMode)) {
      errors.push(`${prefix}: invalid seamlessMode "${layer.seamlessMode}"`);
    }
    if (
      !Array.isArray(layer.physicalSizeM) ||
      layer.physicalSizeM.length !== 2 ||
      layer.physicalSizeM[0] !== REQUIRED_FOOTPRINT_M ||
      layer.physicalSizeM[1] !== REQUIRED_FOOTPRINT_M
    ) {
      errors.push(`${prefix}: physicalSizeM must be [4, 4]`);
    }
    if (!Array.isArray(layer.edgeCodes) || layer.edgeCodes.length !== 4) {
      errors.push(`${prefix}: edgeCodes must be a 4-element array`);
    }

    if (requireHashes) {
      if (!layer.textureHashes || typeof layer.textureHashes !== 'object') {
        errors.push(`${prefix}: missing textureHashes`);
      } else {
        for (const ch of ['albedo', 'normal', 'ormh']) {
          const h = layer.textureHashes[ch];
          if (typeof h !== 'string' || !SHA256_RE.test(h)) {
            errors.push(`${prefix}: invalid textureHashes.${ch}`);
          }
        }
      }
    }
  }

  if (!Array.isArray(binding.extensionKits) || binding.extensionKits.length === 0) {
    errors.push('extensionKits must be a non-empty array isolating specialized regional/volcanic kits');
  } else {
    const seenExt = new Set();
    for (const ext of binding.extensionKits) {
      if (!ext.extensionId || seenExt.has(ext.extensionId)) {
        errors.push(`Invalid or duplicate extensionId "${ext.extensionId}"`);
      }
      seenExt.add(ext.extensionId);
      if (ext.forbidBaseLayerOverwrite !== true) {
        errors.push(`extensionKit "${ext.extensionId}" must set forbidBaseLayerOverwrite: true`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Performs strict cross-language consistency verification comparing:
 *   1. `data/asset_standards/surface_binding.v2.json`
 *   2. `rust/seed_core/src/relief/street_section.rs`
 *   3. `godot/shaders/seed_surface_array.gdshaderinc`
 *   4. `godot/assets/surface_kits/surface_kit_array_manifest.json` + all 72 PNGs on disk
 */
export async function verifyCrossLanguageSurfaceBinding({
  repoRoot = process.cwd(),
  binding = null,
  bindingPath = DEFAULT_BINDING_PATH,
  rustPath = DEFAULT_RUST_STREET_SECTION_PATH,
  shaderPath = DEFAULT_SHADER_INCLUDE_PATH,
  manifest = null,
  manifestPath = DEFAULT_MANIFEST_PATH,
  verifyDiskFiles = true,
} = {}) {
  const errors = [];
  const resolvedBindingPath = path.resolve(repoRoot, bindingPath);
  const resolvedRustPath = path.resolve(repoRoot, rustPath);
  const resolvedShaderPath = path.resolve(repoRoot, shaderPath);
  const resolvedManifestPath = path.resolve(repoRoot, manifestPath);
  const manifestDir = path.dirname(resolvedManifestPath);

  const bindingDoc = binding ?? JSON.parse(await readFile(resolvedBindingPath, 'utf8'));
  const manifestDoc = manifest ?? JSON.parse(await readFile(resolvedManifestPath, 'utf8'));
  const [rustSrc, shaderSrc] = await Promise.all([
    readFile(resolvedRustPath, 'utf8'),
    readFile(resolvedShaderPath, 'utf8'),
  ]);

  const bindingCheck = validateSurfaceBindingV2(bindingDoc, { requireHashes: true });
  if (!bindingCheck.valid) {
    errors.push(...bindingCheck.errors.map((e) => `[binding.v2] ${e}`));
  }

  // 1. Rust street_section.rs 1:1 check
  const rustParsed = parseRustSurfaceKits(rustSrc);
  if (rustParsed.kitCount !== SURFACE_BINDING_LAYER_COUNT) {
    errors.push(`[rust] KIT_COUNT expected ${SURFACE_BINDING_LAYER_COUNT}, got ${rustParsed.kitCount}`);
  }
  if (rustParsed.kits.length !== SURFACE_BINDING_LAYER_COUNT) {
    errors.push(`[rust] expected ${SURFACE_BINDING_LAYER_COUNT} KIT_* constants, got ${rustParsed.kits.length}`);
  }

  // 2. Shader seed_surface_array.gdshaderinc 1:1 check
  const shaderParsed = parseShaderSurfaceBindings(shaderSrc);
  if (shaderParsed.kitCount !== SURFACE_BINDING_LAYER_COUNT) {
    errors.push(`[shader] SEED_SA_KIT_COUNT expected ${SURFACE_BINDING_LAYER_COUNT}, got ${shaderParsed.kitCount}`);
  }
  if (shaderParsed.bindingVersion !== SURFACE_BINDING_SCHEMA_VERSION) {
    errors.push(`[shader] SEED_SA_BINDING_VERSION expected ${SURFACE_BINDING_SCHEMA_VERSION}, got ${shaderParsed.bindingVersion}`);
  }

  // 3. Manifest top-level check
  if (manifestDoc.schemaVersion !== SURFACE_BINDING_SCHEMA_VERSION) {
    errors.push(`[manifest] schemaVersion expected ${SURFACE_BINDING_SCHEMA_VERSION}, got ${manifestDoc.schemaVersion}`);
  }
  if (!Array.isArray(manifestDoc.layers) || manifestDoc.layers.length !== SURFACE_BINDING_LAYER_COUNT) {
    errors.push(`[manifest] layers length expected ${SURFACE_BINDING_LAYER_COUNT}, got ${manifestDoc.layers?.length}`);
  }

  const extSourceIds = new Set(
    (bindingDoc.extensionKits ?? []).map((e) => e.sourceAssetId)
  );

  // 4. Per-layer 24/24 cross-language lock + semantic + hash verification
  for (let i = 0; i < SURFACE_BINDING_LAYER_COUNT; i += 1) {
    const bLayer = bindingDoc.layers?.[i];
    const rLayer = rustParsed.kits.find((k) => k.layerIndex === i);
    const sLayer = shaderParsed.kits.find((k) => k.layerIndex === i);
    const sSem = shaderParsed.semanticByLayer.get(i);
    const mLayer = manifestDoc.layers?.[i];

    if (!bLayer) {
      errors.push(`[layer ${i}] missing in surface_binding.v2.json`);
      continue;
    }
    if (!rLayer) {
      errors.push(`[layer ${i}] missing in street_section.rs`);
    } else {
      if (rLayer.rustConst !== bLayer.rustConst) {
        errors.push(`[layer ${i}] rustConst mismatch: binding="${bLayer.rustConst}" vs rust="${rLayer.rustConst}"`);
      }
      if (rLayer.kitId !== bLayer.kitId) {
        errors.push(`[layer ${i}] kitId mismatch vs Rust: binding="${bLayer.kitId}" vs rust="${rLayer.kitId}"`);
      }
    }

    if (!sLayer) {
      errors.push(`[layer ${i}] missing SEED_SA_KIT_* constant in seed_surface_array.gdshaderinc`);
    } else {
      if (sLayer.shaderConst !== bLayer.shaderConst) {
        errors.push(`[layer ${i}] shaderConst mismatch: binding="${bLayer.shaderConst}" vs shader="${sLayer.shaderConst}"`);
      }
      if (sLayer.kitId !== bLayer.kitId) {
        errors.push(`[layer ${i}] kitId mismatch vs shader: binding="${bLayer.kitId}" vs shader="${sLayer.kitId}"`);
      }
    }

    if (sSem !== bLayer.semanticId) {
      errors.push(`[layer ${i}] semanticId mismatch: binding=${bLayer.semanticId} vs shader=${sSem}`);
    }

    if (!mLayer) {
      errors.push(`[layer ${i}] missing in surface_kit_array_manifest.json`);
      continue;
    }

    if (mLayer.layerIndex !== i) {
      errors.push(`[layer ${i}] manifest layerIndex=${mLayer.layerIndex}, expected ${i}`);
    }
    if (mLayer.id !== bLayer.kitId) {
      errors.push(`[layer ${i}] manifest id="${mLayer.id}" != binding kitId="${bLayer.kitId}"`);
    }
    if (mLayer.kitId !== bLayer.kitId) {
      errors.push(`[layer ${i}] manifest kitId="${mLayer.kitId}" != binding kitId="${bLayer.kitId}"`);
    }
    if (extSourceIds.has(mLayer.id) || extSourceIds.has(mLayer.sourceAssetId)) {
      errors.push(`[layer ${i}] manifest layer contains forbidden extension kit "${mLayer.id}"`);
    }
    if (mLayer.semanticId !== bLayer.semanticId) {
      errors.push(`[layer ${i}] manifest semanticId=${mLayer.semanticId} != binding semanticId=${bLayer.semanticId}`);
    }
    if (mLayer.orientation !== bLayer.orientation) {
      errors.push(`[layer ${i}] manifest orientation="${mLayer.orientation}" != binding orientation="${bLayer.orientation}"`);
    }
    if (mLayer.seamlessMode !== bLayer.seamlessMode) {
      errors.push(`[layer ${i}] manifest seamlessMode="${mLayer.seamlessMode}" != binding seamlessMode="${bLayer.seamlessMode}"`);
    }
    if (JSON.stringify(mLayer.zones) !== JSON.stringify(bLayer.zones)) {
      errors.push(`[layer ${i}] manifest zones=${JSON.stringify(mLayer.zones)} != binding zones=${JSON.stringify(bLayer.zones)}`);
    }
    if (JSON.stringify(mLayer.grades) !== JSON.stringify(bLayer.grades)) {
      errors.push(`[layer ${i}] manifest grades=${JSON.stringify(mLayer.grades)} != binding grades=${JSON.stringify(bLayer.grades)}`);
    }
    if (JSON.stringify(mLayer.edgeCodes) !== JSON.stringify(bLayer.edgeCodes)) {
      errors.push(`[layer ${i}] manifest edgeCodes=${JSON.stringify(mLayer.edgeCodes)} != binding edgeCodes=${JSON.stringify(bLayer.edgeCodes)}`);
    }

    // Check required & forbidden detected materials (catches swapping volcanic obsidian into iron grate!)
    const detected = new Set(mLayer.detectedMaterials ?? []);
    for (const reqMat of bLayer.requiredMaterials ?? []) {
      if (!detected.has(reqMat)) {
        errors.push(`[layer ${i} (${bLayer.kitId})] missing required detected material "${reqMat}" (got ${JSON.stringify([...detected])})`);
      }
    }
    for (const forbMat of bLayer.forbiddenMaterials ?? []) {
      if (detected.has(forbMat)) {
        errors.push(`[layer ${i} (${bLayer.kitId})] detected forbidden material "${forbMat}" (possible semantic swap/tamper!)`);
      }
    }

    // Verify texture arrays + hashes in manifest vs binding + disk PNG files
    for (const [ch, arrKey] of [['albedo', 'surface_albedo'], ['normal', 'surface_normal'], ['ormh', 'surface_ormh']]) {
      const mTex = mLayer.textures?.[ch];
      const arrFile = manifestDoc.textureArrays?.[arrKey]?.layers?.[i];
      if (!mTex || !mTex.file || !mTex.sha256) {
        errors.push(`[layer ${i}] manifest missing textures.${ch}`);
        continue;
      }
      if (arrFile !== mTex.file) {
        errors.push(`[layer ${i}] textureArrays.${arrKey}.layers[${i}]="${arrFile}" != textures.${ch}.file="${mTex.file}"`);
      }
      if (bLayer.textureHashes?.[ch] !== mTex.sha256) {
        errors.push(`[layer ${i}] ${ch} sha256 mismatch: binding=${bLayer.textureHashes?.[ch]} vs manifest=${mTex.sha256}`);
      }
      if (verifyDiskFiles) {
        const diskPath = path.join(manifestDir, mTex.file);
        try {
          const bytes = await readFile(diskPath);
          const actualSha = createHash('sha256').update(bytes).digest('hex');
          if (actualSha !== mTex.sha256) {
            errors.push(`[layer ${i}] ${ch} disk file hash mismatch (${mTex.file}): actual=${actualSha} vs expected=${mTex.sha256}`);
          }
        } catch (err) {
          errors.push(`[layer ${i}] unreadable ${ch} texture file ${mTex.file}: ${err.message}`);
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    checkedLayers: SURFACE_BINDING_LAYER_COUNT,
    checkedTextures: SURFACE_BINDING_LAYER_COUNT * 3,
    rustKitCount: rustParsed.kits.length,
    shaderKitCount: shaderParsed.kits.length,
    extensionKitCount: bindingDoc.extensionKits?.length ?? 0,
  };
}
