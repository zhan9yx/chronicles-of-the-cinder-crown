#!/usr/bin/env node
/**
 * @file scripts/export/surface-kit/compile-facade-kits.mjs
 * Deterministic 16-Layer 0.05m Micro-Voxel Building Facade, Wall, Urban Ground
 * Extension & Geological Strata Texture Kit Compiler & Contract Verifier.
 *
 * Strictly isolated from V5-02 base ground/road layers 0..23:
 *   - Enforces `forbidBaseLayerOverwrite: true` and `isolatedArray: true`
 *   - Uses `coordMode: "wall_uv" | "wall_triplanar"`
 *   - Reuses schema.mjs & baker.mjs primitives to bake 320x320 primary RGBA8
 *     Albedo (sRGB), Tangent Normal (linear + unit-renormalized mips), and
 *     ORMH (R=AO, G=roughness, B=wetness/puddle, A=relative height)
 *   - Emits data/asset_standards/facade_binding.v1.json and
 *     godot/assets/facade_kits/facade_kit_array_manifest.json
 */

import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { decodePngHeader, decodePngRgba, encodePngRgba } from '../lib/png-encoder.mjs';
import { loadSemanticMaterialTable } from '../lib/semantic-materials.mjs';
import { bakeSurfaceKitTextures } from './baker.mjs';
import { buildFacadeKitData } from './facade-kits.mjs';
import {
  ALLOWED_RESOLUTIONS,
  MIN_DISTINCT_COLORS,
  REQUIRED_FOOTPRINT_M,
  REQUIRED_GRID_SIZE,
  REQUIRED_VOXEL_SIZE_M,
  extractTopColumns,
  resolveSurfaceMaterial,
  validateSurfaceKitGrid,
} from './schema.mjs';

export const FACADE_BINDING_SCHEMA_VERSION = 1;
export const FACADE_BINDING_CONTRACT_ID = 'seed_facade_binding_v1';
export const FACADE_BINDING_LAYER_COUNT = 16;
export const DEFAULT_FACADE_RESOLUTION = 320;
export const DEFAULT_FACADE_BINDING_PATH = 'data/asset_standards/facade_binding.v1.json';
export const DEFAULT_FACADE_OUT_DIR = 'godot/assets/facade_kits';
export const DEFAULT_FACADE_MANIFEST_PATH = 'godot/assets/facade_kits/facade_kit_array_manifest.json';

export const FACADE_COORD_MODES = Object.freeze(['wall_uv', 'wall_triplanar']);
export const FACADE_GROUPS = Object.freeze([
  'building_wall_stone_brick',
  'building_wall_timber_trim_roof',
  'urban_ground_retaining_ext',
  'geology_strata_ext',
]);

const COORD_MODE_SET = new Set(FACADE_COORD_MODES);
const GROUP_SET = new Set(FACADE_GROUPS);
const SHA256_RE = /^[a-f0-9]{64}$/;
const KIT_ID_RE = /^[a-z][a-z0-9_]{2,95}$/;
const SHADER_CONST_RE = /^SEED_FA_KIT_[A-Z0-9_]{3,64}$/;
const EDGE_CODE_RE = /^[A-Za-z0-9_]{1,16}$/;

// Base V5-02 layer kitIds that must never be shadowed or overwritten by facade kits
const RESERVED_BASE_KIT_IDS = new Set([
  'natural_meadow',
  'natural_soil',
  'natural_scree',
  'natural_rock',
  'natural_forest_duff',
  'natural_sand',
  'ashlar_ceremonial',
  'cobble_commercial',
  'cobble_residential',
  'cobble_post_road',
  'gutter_channel_stone',
  'gutter_iron_grate',
  'curb_dressed_stone',
  'sidewalk_flagstone',
  'frontage_apron_tile',
  'plaza_mosaic_ashlar',
  'quay_harbor_slab',
  'crossing_sett',
  'stair_tread_stone',
  'bridge_deck_masonry',
  'rutted_earth_track',
  'gravel_shoulder',
  'trail_compacted_duff',
  'tree_pit_mulch_soil',
]);

export const CANONICAL_FACADE_LAYERS_V1 = Object.freeze([
  {
    layerIndex: 0,
    shaderConst: 'SEED_FA_KIT_ASHLAR_DRESSED_LIMESTONE',
    kitId: 'facade_ashlar_dressed_limestone',
    group: 'building_wall_stone_brick',
    sourceKind: 'facade_generator',
    sourceModule: 'scripts/export/surface-kit/facade-kits.mjs',
    purpose: 'Coursed running-bond dressed harbor limestone blocks with recessed mortar joints, subtle chisel striation, and gentle course-height variation',
    semanticId: 3,
    semanticMaterial: 'ashlar',
    requiredMaterials: ['ashlar', 'stone'],
    forbiddenMaterials: ['timber', 'glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    coordMode: 'wall_uv',
    supportedCoordModes: ['wall_uv', 'wall_triplanar'],
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['F00', 'F00', 'F00', 'F00'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
    forbidBaseLayerOverwrite: true,
    biomes: ['capital', 'harbor', 'town'],
    architecturalRoles: ['wall_primary', 'wall_upper', 'civic_facade'],
  },
  {
    layerIndex: 1,
    shaderConst: 'SEED_FA_KIT_ASHLAR_PLINTH_DAMP_MOSS',
    kitId: 'facade_ashlar_plinth_damp_moss',
    group: 'building_wall_stone_brick',
    sourceKind: 'facade_generator',
    sourceModule: 'scripts/export/surface-kit/facade-kits.mjs',
    purpose: 'Heavy rusticated stone wall-base sockle plinth with darker rising-damp band, mossy mortar crevices, and salt-efflorescence specks',
    semanticId: 2,
    semanticMaterial: 'stone',
    requiredMaterials: ['stone', 'ashlar', 'foliage'],
    forbiddenMaterials: ['timber', 'glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    coordMode: 'wall_uv',
    supportedCoordModes: ['wall_uv', 'wall_triplanar'],
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['F01', 'F01', 'F01', 'F01'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
    forbidBaseLayerOverwrite: true,
    biomes: ['capital', 'harbor', 'canal', 'town'],
    architecturalRoles: ['wall_plinth', 'foundation_sockle', 'damp_base'],
  },
  {
    layerIndex: 2,
    shaderConst: 'SEED_FA_KIT_RUBBLE_FIELDSTONE_MORTAR',
    kitId: 'facade_rubble_fieldstone_mortar',
    group: 'building_wall_stone_brick',
    sourceKind: 'facade_generator',
    sourceModule: 'scripts/export/surface-kit/facade-kits.mjs',
    purpose: 'Interlocking irregular fieldstone rubble masonry with wide recessed lime mortar and weathered slate wedges',
    semanticId: 2,
    semanticMaterial: 'stone',
    requiredMaterials: ['stone', 'plaster'],
    forbiddenMaterials: ['timber', 'glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    coordMode: 'wall_uv',
    supportedCoordModes: ['wall_uv', 'wall_triplanar'],
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['F02', 'F02', 'F02', 'F02'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
    forbidBaseLayerOverwrite: true,
    biomes: ['rural', 'highland', 'town', 'harbor'],
    architecturalRoles: ['wall_primary', 'cottage_wall', 'garden_wall'],
  },
  {
    layerIndex: 3,
    shaderConst: 'SEED_FA_KIT_RED_BRICK_FLEMISH_BOND',
    kitId: 'facade_red_brick_flemish_bond',
    group: 'building_wall_stone_brick',
    sourceKind: 'facade_generator',
    sourceModule: 'scripts/export/surface-kit/facade-kits.mjs',
    purpose: 'Alternating stretcher and header Flemish-bond weathered kiln brick with soot darkening, chipped edges, and recessed lime joints',
    semanticId: 6,
    semanticMaterial: 'tile',
    requiredMaterials: ['tile', 'plaster'],
    forbiddenMaterials: ['timber', 'glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    coordMode: 'wall_uv',
    supportedCoordModes: ['wall_uv', 'wall_triplanar'],
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['F03', 'F03', 'F03', 'F03'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
    forbidBaseLayerOverwrite: true,
    biomes: ['capital', 'harbor', 'industrial', 'town'],
    architecturalRoles: ['wall_primary', 'warehouse_facade', 'chimney'],
  },
  {
    layerIndex: 4,
    shaderConst: 'SEED_FA_KIT_HALF_TIMBER_LIME_PLASTER',
    kitId: 'facade_half_timber_lime_plaster',
    group: 'building_wall_stone_brick',
    sourceKind: 'facade_generator',
    sourceModule: 'scripts/export/surface-kit/facade-kits.mjs',
    purpose: 'Medieval oak post-and-beam timber framing with diagonal braces, iron peg accents, and subtly troweled cream lime infill plaster',
    semanticId: 4,
    semanticMaterial: 'plaster',
    requiredMaterials: ['plaster', 'timber', 'iron'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    coordMode: 'wall_uv',
    supportedCoordModes: ['wall_uv'],
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['F04', 'F04', 'F04', 'F04'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
    forbidBaseLayerOverwrite: true,
    biomes: ['capital', 'town', 'village'],
    architecturalRoles: ['wall_upper', 'commercial_facade', 'inn_facade'],
  },
  {
    layerIndex: 5,
    shaderConst: 'SEED_FA_KIT_CHIPPED_PLASTER_EXPOSED_STONE',
    kitId: 'facade_chipped_plaster_exposed_stone',
    group: 'building_wall_stone_brick',
    sourceKind: 'facade_generator',
    sourceModule: 'scripts/export/surface-kit/facade-kits.mjs',
    purpose: 'Weathered warm ochre and cream lime stucco showing localized rain-runoff spalling revealing underlying stone and brick courses',
    semanticId: 4,
    semanticMaterial: 'plaster',
    requiredMaterials: ['plaster', 'stone', 'tile'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    coordMode: 'wall_uv',
    supportedCoordModes: ['wall_uv', 'wall_triplanar'],
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['F05', 'F05', 'F05', 'F05'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
    forbidBaseLayerOverwrite: true,
    biomes: ['harbor', 'capital', 'alley', 'town'],
    architecturalRoles: ['wall_primary', 'alley_facade', 'weathered_stucco'],
  },
  {
    layerIndex: 6,
    shaderConst: 'SEED_FA_KIT_VERTICAL_WEATHERED_TIMBER_PLANKS',
    kitId: 'facade_vertical_weathered_timber_planks',
    group: 'building_wall_timber_trim_roof',
    sourceKind: 'facade_generator',
    sourceModule: 'scripts/export/surface-kit/facade-kits.mjs',
    purpose: 'Vertical tongue-and-groove harbor cedar and oak siding with wood-grain relief, plank gaps, iron nail rows, and rain streaking',
    semanticId: 5,
    semanticMaterial: 'timber',
    requiredMaterials: ['timber', 'iron'],
    forbiddenMaterials: ['glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    coordMode: 'wall_uv',
    supportedCoordModes: ['wall_uv', 'wall_triplanar'],
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['F06', 'F06', 'F06', 'F06'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
    forbidBaseLayerOverwrite: true,
    biomes: ['harbor', 'dock', 'village', 'forest'],
    architecturalRoles: ['wall_siding', 'boathouse', 'shed_facade'],
  },
  {
    layerIndex: 7,
    shaderConst: 'SEED_FA_KIT_STONE_QUOIN_CORNICE_BAND',
    kitId: 'facade_stone_quoin_cornice_band',
    group: 'building_wall_timber_trim_roof',
    sourceKind: 'facade_generator',
    sourceModule: 'scripts/export/surface-kit/facade-kits.mjs',
    purpose: 'Architectural horizontal stringcourse and moulded dentil cornice trim with alternating chamfered corner quoin blocks',
    semanticId: 3,
    semanticMaterial: 'ashlar',
    requiredMaterials: ['ashlar', 'stone'],
    forbiddenMaterials: ['timber', 'glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    coordMode: 'wall_uv',
    supportedCoordModes: ['wall_uv'],
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['F07', 'F07', 'F07', 'F07'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
    forbidBaseLayerOverwrite: true,
    biomes: ['capital', 'harbor', 'civic'],
    architecturalRoles: ['floor_divider', 'cornice_trim', 'quoin_corner', 'retaining_cap'],
  },
  {
    layerIndex: 8,
    shaderConst: 'SEED_FA_KIT_SLATE_ROOF_SHINGLES_LAYERED',
    kitId: 'facade_slate_roof_shingles_layered',
    group: 'building_wall_timber_trim_roof',
    sourceKind: 'facade_generator',
    sourceModule: 'scripts/export/surface-kit/facade-kits.mjs',
    purpose: 'Overlapping directional fish-scale and stepped slate roof shingles with lichen edges and crisp shadowed overhang steps',
    semanticId: 6,
    semanticMaterial: 'tile',
    requiredMaterials: ['tile', 'stone', 'foliage'],
    forbiddenMaterials: ['timber', 'glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    coordMode: 'wall_uv',
    supportedCoordModes: ['wall_uv'],
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['F08', 'F08', 'F08', 'F08'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
    forbidBaseLayerOverwrite: true,
    biomes: ['capital', 'harbor', 'highland', 'town'],
    architecturalRoles: ['roof_pitch', 'dormer_roof', 'mansard'],
  },
  {
    layerIndex: 9,
    shaderConst: 'SEED_FA_KIT_TERRACOTTA_BARREL_ROOF_TILES',
    kitId: 'facade_terracotta_barrel_roof_tiles',
    group: 'building_wall_timber_trim_roof',
    sourceKind: 'facade_generator',
    sourceModule: 'scripts/export/surface-kit/facade-kits.mjs',
    purpose: 'Curved harbor clay barrel roof tiles with alternating arched ridge and shadowed valley troughs plus sun-bleached gradient',
    semanticId: 6,
    semanticMaterial: 'tile',
    requiredMaterials: ['tile'],
    forbiddenMaterials: ['timber', 'glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    coordMode: 'wall_uv',
    supportedCoordModes: ['wall_uv'],
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['F09', 'F09', 'F09', 'F09'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
    forbidBaseLayerOverwrite: true,
    biomes: ['harbor', 'capital', 'coastal', 'town'],
    architecturalRoles: ['roof_pitch', 'arcade_roof', 'awning_tile'],
  },
  {
    layerIndex: 10,
    shaderConst: 'SEED_FA_KIT_EXT_PLAZA_FAN_COBBLE_MEDALLION',
    kitId: 'ext_plaza_fan_cobble_medallion',
    group: 'urban_ground_retaining_ext',
    sourceKind: 'facade_generator',
    sourceModule: 'scripts/export/surface-kit/facade-kits.mjs',
    purpose: 'Interlocking fan-arch porphyry and granite plaza paving setts with limestone keystone borders, crown polish, and sandy joints',
    semanticId: 2,
    semanticMaterial: 'stone',
    requiredMaterials: ['stone', 'ashlar', 'sand'],
    forbiddenMaterials: ['timber', 'glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    coordMode: 'wall_triplanar',
    supportedCoordModes: ['wall_uv', 'wall_triplanar'],
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['F10', 'F10', 'F10', 'F10'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
    forbidBaseLayerOverwrite: true,
    biomes: ['capital', 'harbor', 'plaza'],
    architecturalRoles: ['plaza_paving', 'courtyard', 'colonnade_floor'],
  },
  {
    layerIndex: 11,
    shaderConst: 'SEED_FA_KIT_EXT_RETAINING_CYCLOPEAN_BUTTRESS_STONE',
    kitId: 'ext_retaining_cyclopean_buttress_stone',
    group: 'urban_ground_retaining_ext',
    sourceKind: 'facade_generator',
    sourceModule: 'scripts/export/surface-kit/facade-kits.mjs',
    purpose: 'Massive battered harbor retaining masonry with horizontal tie-courses, stone-framed drainage weep-slots, and tidal algae patina',
    semanticId: 2,
    semanticMaterial: 'stone',
    requiredMaterials: ['stone', 'ashlar', 'foliage'],
    forbiddenMaterials: ['timber', 'glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    coordMode: 'wall_triplanar',
    supportedCoordModes: ['wall_uv', 'wall_triplanar'],
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['F11', 'F11', 'F11', 'F11'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
    forbidBaseLayerOverwrite: true,
    biomes: ['harbor', 'capital', 'quay', 'citadel'],
    architecturalRoles: ['retaining_wall', 'buttress', 'seawall'],
  },
  {
    layerIndex: 12,
    shaderConst: 'SEED_FA_KIT_EXT_MARKET_WORN_FLAGSTONE_REPAIRED',
    kitId: 'ext_market_worn_flagstone_repaired',
    group: 'urban_ground_retaining_ext',
    sourceKind: 'facade_generator',
    sourceModule: 'scripts/export/surface-kit/facade-kits.mjs',
    purpose: 'Mixed worn limestone market flagstones with localized dark basalt cobble repair patches, swept grit joints, and runoff staining',
    semanticId: 3,
    semanticMaterial: 'ashlar',
    requiredMaterials: ['ashlar', 'stone', 'soil'],
    forbiddenMaterials: ['timber', 'glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    coordMode: 'wall_triplanar',
    supportedCoordModes: ['wall_uv', 'wall_triplanar'],
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['F12', 'F12', 'F12', 'F12'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
    forbidBaseLayerOverwrite: true,
    biomes: ['capital', 'harbor', 'market', 'town'],
    architecturalRoles: ['market_ground', 'alley_paving', 'courtyard'],
  },
  {
    layerIndex: 13,
    shaderConst: 'SEED_FA_KIT_GEO_VOLCANIC_COLUMNAR_BASALT_STRATA',
    kitId: 'geo_volcanic_columnar_basalt_strata',
    group: 'geology_strata_ext',
    sourceKind: 'facade_generator',
    sourceModule: 'scripts/export/surface-kit/facade-kits.mjs',
    purpose: 'Prismatic hexagonal vertical fractured dark basalt columns with hydrothermal iron-oxide fissure staining and volcanic ash pockets',
    semanticId: 2,
    semanticMaterial: 'stone',
    requiredMaterials: ['stone', 'soil'],
    forbiddenMaterials: ['timber', 'glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    coordMode: 'wall_triplanar',
    supportedCoordModes: ['wall_triplanar', 'wall_uv'],
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['F13', 'F13', 'F13', 'F13'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
    forbidBaseLayerOverwrite: true,
    biomes: ['volcanic', 'caldera', 'ashlands', 'basalt_cliff'],
    architecturalRoles: ['cliff_face', 'volcanic_outcrop', 'geology_strata'],
  },
  {
    layerIndex: 14,
    shaderConst: 'SEED_FA_KIT_GEO_VOLCANIC_SCORIA_TUFF_LAYERS',
    kitId: 'geo_volcanic_scoria_tuff_layers',
    group: 'geology_strata_ext',
    sourceKind: 'facade_generator',
    sourceModule: 'scripts/export/surface-kit/facade-kits.mjs',
    purpose: 'Angled pyroclastic tuff, porous reddish-black vesicular scoria, and pale pumice tephra bedding planes',
    semanticId: 2,
    semanticMaterial: 'stone',
    requiredMaterials: ['stone', 'soil', 'sand'],
    forbiddenMaterials: ['timber', 'glaze', 'snow', 'ice', 'water', 'lava', 'magma'],
    coordMode: 'wall_triplanar',
    supportedCoordModes: ['wall_triplanar', 'wall_uv'],
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['F14', 'F14', 'F14', 'F14'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
    forbidBaseLayerOverwrite: true,
    biomes: ['volcanic', 'caldera', 'ashlands', 'cinder_ridge'],
    architecturalRoles: ['cliff_face', 'caldera_rim', 'geology_strata'],
  },
  {
    layerIndex: 15,
    shaderConst: 'SEED_FA_KIT_GEO_ALPINE_WEATHERED_GRANITE_SNOW_LEDGE',
    kitId: 'geo_alpine_weathered_granite_snow_ledge',
    group: 'geology_strata_ext',
    sourceKind: 'facade_generator',
    sourceModule: 'scripts/export/surface-kit/facade-kits.mjs',
    purpose: 'Fractured grey highland granite cliff ledges with directional horizontal strata and wind-packed snow crevice shelves',
    semanticId: 2,
    semanticMaterial: 'stone',
    requiredMaterials: ['stone', 'snow'],
    forbiddenMaterials: ['timber', 'glaze', 'water', 'lava', 'magma'],
    coordMode: 'wall_triplanar',
    supportedCoordModes: ['wall_triplanar', 'wall_uv'],
    seamlessMode: 'tile_xz',
    physicalSizeM: [4, 4],
    edgeCodes: ['F15', 'F15', 'F15', 'F15'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
    forbidBaseLayerOverwrite: true,
    biomes: ['alpine', 'highland', 'glacier', 'mountain_peak'],
    architecturalRoles: ['cliff_face', 'alpine_crag', 'geology_strata'],
  },
]);

function stableJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

/**
 * Validates facade_binding.v1.json contract structure, isolation invariants,
 * coordinate modes, semantic material IDs, and optional SHA-256 hashes.
 */
export function validateFacadeBindingV1(binding, { requireHashes = true, table = loadSemanticMaterialTable() } = {}) {
  const errors = [];
  if (!binding || typeof binding !== 'object' || Array.isArray(binding)) {
    return { valid: false, errors: ['Facade binding must be a JSON object'] };
  }

  if (binding.schemaVersion !== FACADE_BINDING_SCHEMA_VERSION) {
    errors.push(`schemaVersion must be ${FACADE_BINDING_SCHEMA_VERSION}, got ${binding.schemaVersion}`);
  }
  if (binding.contractId !== FACADE_BINDING_CONTRACT_ID) {
    errors.push(`contractId must be "${FACADE_BINDING_CONTRACT_ID}", got "${binding.contractId}"`);
  }
  if (binding.forbidBaseLayerOverwrite !== true) {
    errors.push('Top-level forbidBaseLayerOverwrite must be strictly true');
  }
  if (binding.isolatedArray !== true) {
    errors.push('Top-level isolatedArray must be strictly true');
  }
  if (
    !Array.isArray(binding.physicalSizeM) ||
    binding.physicalSizeM[0] !== REQUIRED_FOOTPRINT_M ||
    binding.physicalSizeM[1] !== REQUIRED_FOOTPRINT_M
  ) {
    errors.push('physicalSizeM must be [4, 4]');
  }
  if (
    !Array.isArray(binding.voxelGrid) ||
    binding.voxelGrid[0] !== REQUIRED_GRID_SIZE ||
    binding.voxelGrid[1] !== REQUIRED_GRID_SIZE
  ) {
    errors.push('voxelGrid must be [80, 80]');
  }
  if (typeof binding.voxelSizeM !== 'number' || Math.abs(binding.voxelSizeM - REQUIRED_VOXEL_SIZE_M) > 1e-9) {
    errors.push('voxelSizeM must be 0.05');
  }
  if (!ALLOWED_RESOLUTIONS.includes(binding.resolution)) {
    errors.push(`resolution must be one of ${ALLOWED_RESOLUTIONS.join(', ')}, got ${binding.resolution}`);
  }
  if (binding.layerCount !== FACADE_BINDING_LAYER_COUNT) {
    errors.push(`layerCount must be ${FACADE_BINDING_LAYER_COUNT}, got ${binding.layerCount}`);
  }

  if (!Array.isArray(binding.layers) || binding.layers.length !== FACADE_BINDING_LAYER_COUNT) {
    errors.push(`layers must contain exactly ${FACADE_BINDING_LAYER_COUNT} entries`);
    return { valid: false, errors };
  }

  const seenIdx = new Set();
  const seenIds = new Set();
  const seenConsts = new Set();

  for (let i = 0; i < binding.layers.length; i += 1) {
    const l = binding.layers[i];
    const pfx = `layers[${i}] (${l?.kitId ?? 'unknown'})`;
    if (l.layerIndex !== i) {
      errors.push(`${pfx}: layerIndex must equal array position ${i}, got ${l.layerIndex}`);
    }
    if (seenIdx.has(l.layerIndex)) errors.push(`${pfx}: duplicate layerIndex ${l.layerIndex}`);
    seenIdx.add(l.layerIndex);

    if (typeof l.kitId !== 'string' || !KIT_ID_RE.test(l.kitId)) {
      errors.push(`${pfx}: invalid kitId`);
    } else {
      if (seenIds.has(l.kitId)) errors.push(`${pfx}: duplicate kitId "${l.kitId}"`);
      seenIds.add(l.kitId);
      if (RESERVED_BASE_KIT_IDS.has(l.kitId)) {
        errors.push(`${pfx}: kitId "${l.kitId}" collides with V5-02 base surface layer`);
      }
    }

    if (typeof l.shaderConst !== 'string' || !SHADER_CONST_RE.test(l.shaderConst)) {
      errors.push(`${pfx}: invalid shaderConst "${l.shaderConst}"`);
    } else if (seenConsts.has(l.shaderConst)) {
      errors.push(`${pfx}: duplicate shaderConst "${l.shaderConst}"`);
    }
    seenConsts.add(l.shaderConst);

    if (!GROUP_SET.has(l.group)) {
      errors.push(`${pfx}: invalid group "${l.group}"`);
    }
    if (!COORD_MODE_SET.has(l.coordMode)) {
      errors.push(`${pfx}: coordMode must be one of ${FACADE_COORD_MODES.join(', ')}, got "${l.coordMode}"`);
    }
    if (l.forbidBaseLayerOverwrite !== true) {
      errors.push(`${pfx}: forbidBaseLayerOverwrite must be strictly true`);
    }
    if (l.seamlessMode !== 'tile_xz') {
      errors.push(`${pfx}: seamlessMode must be "tile_xz" for 2x2 wall/triplanar tiling`);
    }
    if (!Array.isArray(l.edgeCodes) || l.edgeCodes.length !== 4 || !l.edgeCodes.every((c) => EDGE_CODE_RE.test(String(c)))) {
      errors.push(`${pfx}: edgeCodes must be 4 valid edge codes`);
    }

    const matRes = resolveSurfaceMaterial(l.semanticMaterial, table);
    if (!matRes.ok) {
      errors.push(`${pfx}: semanticMaterial error: ${matRes.error}`);
    } else if (matRes.material.id !== l.semanticId) {
      errors.push(`${pfx}: semanticId ${l.semanticId} !== canonical id ${matRes.material.id} for "${l.semanticMaterial}"`);
    }

    if (requireHashes) {
      for (const ch of ['albedo', 'normal', 'ormh']) {
        const h = l.textureHashes?.[ch];
        if (typeof h !== 'string' || !SHA256_RE.test(h)) {
          errors.push(`${pfx}: missing or invalid SHA-256 textureHashes.${ch}`);
        }
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Compiles all 16 facade/wall/urban-ext/geology micro-voxel kits at 320x320 (default)
 * or 160x160, emits layers + normalized mips + facade_kit_array_manifest.json +
 * optional facade_binding.v1.json, and validates all contracts.
 */
export async function compileFacadeKitsV1({
  repoRoot = process.cwd(),
  bindingPath = DEFAULT_FACADE_BINDING_PATH,
  bindingSpec = null,
  outDir = DEFAULT_FACADE_OUT_DIR,
  resolution = DEFAULT_FACADE_RESOLUTION,
  writeMips = true,
  writeBinding = false,
  pruneStale = true,
  check = false,
  verifyDiskFiles = true,
} = {}) {
  if (!ALLOWED_RESOLUTIONS.includes(resolution)) {
    throw new RangeError(`Invalid resolution ${resolution}; allowed: ${ALLOWED_RESOLUTIONS.join(', ')}`);
  }

  const table = loadSemanticMaterialTable();
  const absRepoRoot = path.resolve(repoRoot);
  const absBindingPath = path.resolve(absRepoRoot, bindingPath);

  const sourceBinding = bindingSpec ?? {
    schemaVersion: FACADE_BINDING_SCHEMA_VERSION,
    contractId: FACADE_BINDING_CONTRACT_ID,
    forbidBaseLayerOverwrite: true,
    isolatedArray: true,
    baseContractRef: 'data/asset_standards/surface_binding.v2.json',
    physicalSizeM: [REQUIRED_FOOTPRINT_M, REQUIRED_FOOTPRINT_M],
    voxelGrid: [REQUIRED_GRID_SIZE, REQUIRED_GRID_SIZE],
    voxelSizeM: REQUIRED_VOXEL_SIZE_M,
    resolution,
    allowedResolutions: [...ALLOWED_RESOLUTIONS],
    layerCount: FACADE_BINDING_LAYER_COUNT,
    authorities: {
      generator: 'scripts/export/surface-kit/facade-kits.mjs',
      compiler: 'scripts/export/surface-kit/compile-facade-kits.mjs',
      manifest: DEFAULT_FACADE_MANIFEST_PATH,
      consumerShader: 'godot/shaders/seed_terrain_triplanar_pbr.gdshader',
      consumerBinding: 'godot/scripts/v5_facade_material_binding.gd',
    },
    layers: CANONICAL_FACADE_LAYERS_V1.map((l) => structuredClone(l)),
  };

  const preCheck = validateFacadeBindingV1(sourceBinding, { requireHashes: false, table });
  if (!preCheck.valid) {
    throw new Error(`facade_binding.v1 validation failed: ${preCheck.errors.join('; ')}`);
  }

  const compiled = [];
  for (const spec of sourceBinding.layers) {
    if (spec.forbidBaseLayerOverwrite !== true) {
      throw new Error(`Layer ${spec.layerIndex} (${spec.kitId}) must declare forbidBaseLayerOverwrite: true`);
    }

    const built = buildFacadeKitData(spec.kitId);
    const columns = extractTopColumns(built.grid, {
      table,
      heightDeltaMm: built.heightDeltaMm,
      wetnessHint: built.wetnessHint,
      roughnessHint: built.roughnessHint,
    });

    const detectedSet = new Set(columns.detectedMaterials);
    for (const reqMat of spec.requiredMaterials ?? []) {
      if (!detectedSet.has(reqMat)) {
        throw new Error(
          `Facade layer ${spec.layerIndex} (${spec.kitId}) missing required material "${reqMat}"; detected=${JSON.stringify(columns.detectedMaterials)}`
        );
      }
    }
    for (const forbMat of spec.forbiddenMaterials ?? []) {
      if (detectedSet.has(forbMat)) {
        throw new Error(
          `Facade layer ${spec.layerIndex} (${spec.kitId}) contains forbidden material "${forbMat}"`
        );
      }
    }

    const sidecar = {
      schemaVersion: FACADE_BINDING_SCHEMA_VERSION,
      id: spec.kitId,
      sizeM: [...spec.physicalSizeM],
      grid: [REQUIRED_GRID_SIZE, REQUIRED_GRID_SIZE],
      voxelSizeM: REQUIRED_VOXEL_SIZE_M,
      coordMode: spec.coordMode,
      seamlessMode: spec.seamlessMode,
      edgeCodes: [...spec.edgeCodes],
      semanticMaterials: columns.detectedMaterials.length > 0 ? columns.detectedMaterials : [spec.semanticMaterial],
      heightRangeMm: [...spec.heightRangeMm],
      supportsWetness: spec.supportsWetness,
      supportsSnow: spec.supportsSnow,
      forbidBaseLayerOverwrite: true,
      layerIndex: spec.layerIndex,
    };

    // Enforce 100% column coverage, >= 12 distinct colors, dry-shell compliance, and tile_xz wrap seams
    const gridCheck = validateSurfaceKitGrid(built.grid, sidecar, columns, {
      maxSeamHeightDeltaVoxels: 2,
      maxMeanSeamHeightDeltaVoxels: 0.6,
      maxMeanSeamColorDeltaRgb: 48,
    });
    if (!gridCheck.valid) {
      throw new Error(`Facade grid validation failed (${spec.kitId}): ${gridCheck.errors.join('; ')}`);
    }
    if (columns.distinctColorCount < MIN_DISTINCT_COLORS) {
      throw new Error(`Facade kit ${spec.kitId} distinctColorCount ${columns.distinctColorCount} < ${MIN_DISTINCT_COLORS}`);
    }

    const baked = bakeSurfaceKitTextures(columns, sidecar, { resolution });
    compiled.push({
      spec,
      sidecar,
      columns,
      seamMetrics: gridCheck.seamMetrics,
      baked,
    });
  }

  compiled.sort((a, b) => a.spec.layerIndex - b.spec.layerIndex);

  const files = new Map();
  const manifestLayers = [];
  const bindingLayersOut = [];

  for (const item of compiled) {
    const { spec, sidecar, columns, seamMetrics, baked } = item;
    const idxPad = String(spec.layerIndex).padStart(2, '0');
    const albedoRel = `layers/${idxPad}_${spec.kitId}_albedo.png`;
    const normalRel = `layers/${idxPad}_${spec.kitId}_normal.png`;
    const ormhRel = `layers/${idxPad}_${spec.kitId}_ormh.png`;

    files.set(albedoRel, baked.albedo.png);
    files.set(normalRel, baked.normal.png);
    files.set(ormhRel, baked.ormh.png);

    const mipFiles = { albedo: [], normal: [], ormh: [] };
    if (writeMips) {
      for (let m = 1; m < baked.mipCount; m += 1) {
        const aMip = baked.albedo.mips[m];
        const nMip = baked.normal.mips[m];
        const oMip = baked.ormh.mips[m];

        const aMipRel = `mips/${idxPad}_${spec.kitId}_albedo_m${m}.png`;
        const nMipRel = `mips/${idxPad}_${spec.kitId}_normal_m${m}.png`;
        const oMipRel = `mips/${idxPad}_${spec.kitId}_ormh_m${m}.png`;

        files.set(aMipRel, encodePngRgba(aMip.width, aMip.height, aMip.rgba));
        files.set(nMipRel, encodePngRgba(nMip.width, nMip.height, nMip.rgba));
        files.set(oMipRel, encodePngRgba(oMip.width, oMip.height, oMip.rgba));

        mipFiles.albedo.push({ level: m, width: aMip.width, height: aMip.height, file: aMipRel });
        mipFiles.normal.push({ level: m, width: nMip.width, height: nMip.height, file: nMipRel });
        mipFiles.ormh.push({ level: m, width: oMip.width, height: oMip.height, file: oMipRel });
      }
    }

    const textureHashes = {
      albedo: baked.albedo.sha256,
      normal: baked.normal.sha256,
      ormh: baked.ormh.sha256,
    };

    bindingLayersOut.push({
      ...spec,
      forbidBaseLayerOverwrite: true,
      textureHashes,
    });

    manifestLayers.push({
      schemaVersion: FACADE_BINDING_SCHEMA_VERSION,
      layerIndex: spec.layerIndex,
      id: spec.kitId,
      kitId: spec.kitId,
      shaderConst: spec.shaderConst,
      group: spec.group,
      sourceKind: spec.sourceKind,
      sourceModule: spec.sourceModule,
      purpose: spec.purpose,
      semanticId: spec.semanticId,
      semanticMaterial: spec.semanticMaterial,
      coordMode: spec.coordMode,
      supportedCoordModes: [...(spec.supportedCoordModes ?? [spec.coordMode])],
      seamlessMode: spec.seamlessMode,
      forbidBaseLayerOverwrite: true,
      sizeM: [...spec.physicalSizeM],
      physicalSizeM: [...spec.physicalSizeM],
      grid: [REQUIRED_GRID_SIZE, REQUIRED_GRID_SIZE],
      voxelSizeM: REQUIRED_VOXEL_SIZE_M,
      edgeCodes: [...spec.edgeCodes],
      semanticMaterials: [...sidecar.semanticMaterials],
      detectedMaterials: [...columns.detectedMaterials],
      requiredMaterials: [...(spec.requiredMaterials ?? [])],
      forbiddenMaterials: [...(spec.forbiddenMaterials ?? [])],
      heightRangeMm: [...spec.heightRangeMm],
      supportsWetness: spec.supportsWetness,
      supportsSnow: spec.supportsSnow,
      biomes: [...(spec.biomes ?? [])],
      architecturalRoles: [...(spec.architecturalRoles ?? [])],
      coveredColumns: columns.coveredCount,
      distinctColorCount: columns.distinctColorCount,
      seamMetrics,
      textures: {
        albedo: { file: albedoRel, sha256: textureHashes.albedo, colorSpace: 'srgb' },
        normal: { file: normalRel, sha256: textureHashes.normal, colorSpace: 'linear' },
        ormh: { file: ormhRel, sha256: textureHashes.ormh, colorSpace: 'linear' },
      },
      ...(writeMips ? { mipFiles } : {}),
    });
  }

  const groupLookup = Object.fromEntries(
    FACADE_GROUPS.map((grp) => [
      grp,
      manifestLayers.filter((l) => l.group === grp).map((l) => l.layerIndex),
    ])
  );

  const coordModeLookup = Object.fromEntries(
    FACADE_COORD_MODES.map((mode) => [
      mode,
      manifestLayers.filter((l) => l.coordMode === mode).map((l) => l.layerIndex),
    ])
  );

  const bindingOut = {
    schemaVersion: FACADE_BINDING_SCHEMA_VERSION,
    contractId: FACADE_BINDING_CONTRACT_ID,
    forbidBaseLayerOverwrite: true,
    isolatedArray: true,
    baseContractRef: 'data/asset_standards/surface_binding.v2.json',
    physicalSizeM: [REQUIRED_FOOTPRINT_M, REQUIRED_FOOTPRINT_M],
    voxelGrid: [REQUIRED_GRID_SIZE, REQUIRED_GRID_SIZE],
    voxelSizeM: REQUIRED_VOXEL_SIZE_M,
    resolution,
    allowedResolutions: [...ALLOWED_RESOLUTIONS],
    layerCount: FACADE_BINDING_LAYER_COUNT,
    authorities: {
      generator: 'scripts/export/surface-kit/facade-kits.mjs',
      compiler: 'scripts/export/surface-kit/compile-facade-kits.mjs',
      manifest: DEFAULT_FACADE_MANIFEST_PATH,
      consumerShader: 'godot/shaders/seed_terrain_triplanar_pbr.gdshader',
      consumerBinding: 'godot/scripts/v5_facade_material_binding.gd',
    },
    layers: bindingLayersOut,
  };

  const bindingBytes = Buffer.from(stableJson(bindingOut), 'utf8');
  const bindingSha256 = createHash('sha256').update(bindingBytes).digest('hex');

  const manifest = {
    schemaVersion: FACADE_BINDING_SCHEMA_VERSION,
    bindingContractId: bindingOut.contractId,
    bindingPath: DEFAULT_FACADE_BINDING_PATH,
    bindingSha256,
    forbidBaseLayerOverwrite: true,
    isolatedArray: true,
    generator: 'scripts/export/surface-kit/compile-facade-kits.mjs',
    footprintM: [REQUIRED_FOOTPRINT_M, REQUIRED_FOOTPRINT_M],
    voxelGrid: [REQUIRED_GRID_SIZE, REQUIRED_GRID_SIZE],
    voxelSizeM: REQUIRED_VOXEL_SIZE_M,
    resolution,
    texelsPerVoxel: resolution / REQUIRED_GRID_SIZE,
    layerCount: FACADE_BINDING_LAYER_COUNT,
    mipCount: compiled[0].baked.mipCount,
    filterTarget: 'filter_nearest_mipmap_anisotropic',
    textureArrays: {
      facade_albedo: {
        format: 'RGBA8_SRGB',
        width: resolution,
        height: resolution,
        layers: manifestLayers.map((l) => l.textures.albedo.file),
      },
      facade_normal: {
        format: 'RGBA8_UNORM',
        width: resolution,
        height: resolution,
        renormalizedMips: true,
        bevelTexels: 1,
        layers: manifestLayers.map((l) => l.textures.normal.file),
      },
      facade_ormh: {
        format: 'RGBA8_UNORM',
        width: resolution,
        height: resolution,
        channels: ['ao', 'roughness', 'puddle_mask', 'relative_height'],
        layers: manifestLayers.map((l) => l.textures.ormh.file),
      },
    },
    groupLookup,
    coordModeLookup,
    layers: manifestLayers,
  };

  const manifestBytes = Buffer.from(stableJson(manifest), 'utf8');
  const manifestSha256 = createHash('sha256').update(manifestBytes).digest('hex');
  files.set('facade_kit_array_manifest.json', manifestBytes);

  const resolvedOutDir = outDir ? path.resolve(absRepoRoot, outDir) : null;
  if (resolvedOutDir) {
    if (check) {
      for (const [relPath, expectedBytes] of files.entries()) {
        const target = path.join(resolvedOutDir, relPath);
        const actual = await readFile(target);
        if (!Buffer.from(expectedBytes).equals(actual)) {
          throw new Error(`Stale facade kit artifact: ${relPath}`);
        }
      }
    } else {
      await mkdir(resolvedOutDir, { recursive: true });
      if (pruneStale) {
        for (const sub of ['layers', 'mips']) {
          const subDir = path.join(resolvedOutDir, sub);
          try {
            const existing = await readdir(subDir);
            for (const name of existing) {
              const rel = `${sub}/${name}`;
              if (!files.has(rel)) {
                await rm(path.join(subDir, name), { force: true });
              }
            }
          } catch {
            // subdir may not exist yet
          }
        }
      }
      const staging = await mkdtemp(path.join(resolvedOutDir, '.facade-kit-stage-'));
      try {
        for (const [relPath, bytes] of files.entries()) {
          const stagedFile = path.join(staging, relPath);
          const finalFile = path.join(resolvedOutDir, relPath);
          await mkdir(path.dirname(stagedFile), { recursive: true });
          await mkdir(path.dirname(finalFile), { recursive: true });
          await writeFile(stagedFile, bytes);
          await rename(stagedFile, finalFile);
        }
      } finally {
        await rm(staging, { recursive: true, force: true });
      }
    }
  }

  if (writeBinding && !check) {
    await mkdir(path.dirname(absBindingPath), { recursive: true });
    await writeFile(absBindingPath, bindingBytes);
  }

  let verification = null;
  if (verifyDiskFiles && resolvedOutDir) {
    verification = await verifyFacadeBindingContract({
      repoRoot: absRepoRoot,
      binding: bindingOut,
      manifest,
      manifestPath: path.join(resolvedOutDir, 'facade_kit_array_manifest.json'),
      verifyDiskFiles: true,
    });
    if (!verification.valid) {
      throw new Error(`Facade contract verification failed:\n  - ${verification.errors.join('\n  - ')}`);
    }
  }

  return {
    binding: bindingOut,
    bindingSha256,
    manifest,
    manifestSha256,
    compiled,
    files,
    verification,
  };
}

/**
 * Verifies facade_binding.v1.json against facade_kit_array_manifest.json and
 * all compiled PNGs + normalized normal mips on disk.
 */
export async function verifyFacadeBindingContract({
  repoRoot = process.cwd(),
  bindingPath = DEFAULT_FACADE_BINDING_PATH,
  manifestPath = DEFAULT_FACADE_MANIFEST_PATH,
  binding = null,
  manifest = null,
  verifyDiskFiles = true,
} = {}) {
  const errors = [];
  const absRepoRoot = path.resolve(repoRoot);
  const absBindingPath = path.resolve(absRepoRoot, bindingPath);
  const absManifestPath = path.resolve(absRepoRoot, manifestPath);
  const outDir = path.dirname(absManifestPath);

  const loadedBinding = binding ?? JSON.parse(await readFile(absBindingPath, 'utf8'));
  const loadedManifest = manifest ?? JSON.parse(await readFile(absManifestPath, 'utf8'));

  const bindCheck = validateFacadeBindingV1(loadedBinding, { requireHashes: true });
  if (!bindCheck.valid) {
    errors.push(...bindCheck.errors);
  }

  if (loadedManifest.forbidBaseLayerOverwrite !== true) {
    errors.push('Manifest forbidBaseLayerOverwrite must be strictly true');
  }
  if (loadedManifest.isolatedArray !== true) {
    errors.push('Manifest isolatedArray must be strictly true');
  }
  if (loadedManifest.layerCount !== FACADE_BINDING_LAYER_COUNT) {
    errors.push(`Manifest layerCount ${loadedManifest.layerCount} !== ${FACADE_BINDING_LAYER_COUNT}`);
  }
  if (!Array.isArray(loadedManifest.layers) || loadedManifest.layers.length !== FACADE_BINDING_LAYER_COUNT) {
    errors.push(`Manifest layers length !== ${FACADE_BINDING_LAYER_COUNT}`);
    return { valid: false, errors, checkedLayers: 0, checkedTextures: 0 };
  }

  let checkedTextures = 0;
  for (let i = 0; i < FACADE_BINDING_LAYER_COUNT; i += 1) {
    const b = loadedBinding.layers[i];
    const m = loadedManifest.layers[i];
    const pfx = `layer ${i} (${b.kitId})`;
    if (m.layerIndex !== i || m.kitId !== b.kitId || m.id !== b.kitId) {
      errors.push(`${pfx}: manifest id/layerIndex mismatch`);
    }
    if (m.coordMode !== b.coordMode) {
      errors.push(`${pfx}: coordMode mismatch (${m.coordMode} vs ${b.coordMode})`);
    }
    if (m.forbidBaseLayerOverwrite !== true) {
      errors.push(`${pfx}: manifest forbidBaseLayerOverwrite must be true`);
    }
    if (m.coveredColumns !== REQUIRED_GRID_SIZE * REQUIRED_GRID_SIZE) {
      errors.push(`${pfx}: coveredColumns ${m.coveredColumns} !== 6400`);
    }
    if (m.distinctColorCount < MIN_DISTINCT_COLORS) {
      errors.push(`${pfx}: distinctColorCount ${m.distinctColorCount} < ${MIN_DISTINCT_COLORS}`);
    }

    for (const ch of ['albedo', 'normal', 'ormh']) {
      const mTex = m.textures?.[ch];
      if (!mTex || !mTex.file || !mTex.sha256) {
        errors.push(`${pfx}: missing manifest textures.${ch}`);
        continue;
      }
      if (mTex.sha256 !== b.textureHashes?.[ch]) {
        errors.push(`${pfx}: manifest vs binding SHA-256 mismatch for ${ch}`);
      }
      if (verifyDiskFiles) {
        const filePath = path.join(outDir, mTex.file);
        try {
          const bytes = await readFile(filePath);
          const hdr = decodePngHeader(bytes);
          if (!hdr.valid) {
            errors.push(`${pfx}: invalid PNG header in ${mTex.file}: ${hdr.errors.join('; ')}`);
          } else if (
            hdr.width !== loadedManifest.resolution ||
            hdr.height !== loadedManifest.resolution ||
            hdr.bitDepth !== 8 ||
            hdr.colorType !== 6
          ) {
            errors.push(`${pfx}: unexpected PNG format ${hdr.width}x${hdr.height} bd=${hdr.bitDepth} ct=${hdr.colorType}`);
          }
          const actualSha = createHash('sha256').update(bytes).digest('hex');
          if (actualSha !== mTex.sha256) {
            errors.push(`${pfx}: disk SHA-256 mismatch for ${mTex.file}`);
          }
          checkedTextures += 1;
        } catch (err) {
          errors.push(`${pfx}: failed to read ${mTex.file}: ${err.message}`);
        }
      }
    }

    // Spot-check normal mip 1 unit-length normalization when present on disk
    if (verifyDiskFiles && m.mipFiles?.normal?.length > 0) {
      const m1 = m.mipFiles.normal[0];
      try {
        const mipBytes = await readFile(path.join(outDir, m1.file));
        const decoded = decodePngRgba(mipBytes);
        let maxLenErr = 0;
        for (let p = 0; p < decoded.rgba.length; p += 4) {
          const nx = (decoded.rgba[p] / 255) * 2 - 1;
          const ny = (decoded.rgba[p + 1] / 255) * 2 - 1;
          const nz = (decoded.rgba[p + 2] / 255) * 2 - 1;
          const err = Math.abs(Math.hypot(nx, ny, nz) - 1.0);
          if (err > maxLenErr) maxLenErr = err;
        }
        if (maxLenErr > 0.035) {
          errors.push(`${pfx}: normal mip 1 unit-length error ${maxLenErr.toFixed(4)} > 0.035`);
        }
      } catch (err) {
        errors.push(`${pfx}: failed to verify normal mip 1: ${err.message}`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    checkedLayers: FACADE_BINDING_LAYER_COUNT,
    checkedTextures,
  };
}

// --- Pure-JS 5x7 bitmap font & preview contact sheet renderer (zero external deps) ---
const FONT_5X7 = Object.freeze({
  '0': [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  '1': [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  '2': [0x0e, 0x11, 0x01, 0x06, 0x08, 0x10, 0x1f],
  '3': [0x1f, 0x02, 0x04, 0x06, 0x01, 0x11, 0x0e],
  '4': [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  '5': [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  '6': [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  '7': [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  '8': [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  '9': [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  A: [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  B: [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  C: [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  D: [0x1c, 0x12, 0x11, 0x11, 0x11, 0x12, 0x1c],
  E: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  F: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  G: [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  H: [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  I: [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  J: [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0c],
  K: [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  L: [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  M: [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  N: [0x11, 0x11, 0x19, 0x15, 0x13, 0x11, 0x11],
  O: [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  P: [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  Q: [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d],
  R: [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  S: [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  T: [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  U: [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  V: [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  W: [0x11, 0x11, 0x11, 0x15, 0x15, 0x1b, 0x11],
  X: [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  Y: [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04],
  Z: [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  _: [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x1f],
  '-': [0x00, 0x00, 0x00, 0x1f, 0x00, 0x00, 0x00],
  ':': [0x00, 0x04, 0x04, 0x00, 0x04, 0x04, 0x00],
  '/': [0x01, 0x02, 0x02, 0x04, 0x08, 0x08, 0x10],
  ' ': [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
});

function fillRect(buf, w, h, x0, y0, rw, rh, r, g, b) {
  for (let y = Math.max(0, y0); y < Math.min(h, y0 + rh); y += 1) {
    for (let x = Math.max(0, x0); x < Math.min(w, x0 + rw); x += 1) {
      const off = (y * w + x) * 4;
      buf[off] = r;
      buf[off + 1] = g;
      buf[off + 2] = b;
      buf[off + 3] = 255;
    }
  }
}

function drawText(buf, w, h, x0, y0, text, scale = 2, r = 235, g = 235, b = 235) {
  const upper = String(text).toUpperCase();
  let cx = x0;
  for (let i = 0; i < upper.length; i += 1) {
    const glyph = FONT_5X7[upper[i]] ?? FONT_5X7[' '];
    for (let gy = 0; gy < 7; gy += 1) {
      const rowBits = glyph[gy];
      for (let gx = 0; gx < 5; gx += 1) {
        if ((rowBits >> (4 - gx)) & 1) {
          fillRect(buf, w, h, cx + gx * scale, y0 + gy * scale, scale, scale, r, g, b);
        }
      }
    }
    cx += 6 * scale;
  }
}

function blitTiled2x2(dst, dstW, dstX, dstY, srcRgba, srcSize, tileOutSize, mode = 'rgba') {
  // Blits a 2x2 tiled copy into [dstX..dstX+tileOutSize*2) x [dstY..dstY+tileOutSize*2)
  const totalOut = tileOutSize * 2;
  for (let dy = 0; dy < totalOut; dy += 1) {
    const sy = Math.floor(((dy % tileOutSize) / tileOutSize) * srcSize);
    for (let dx = 0; dx < totalOut; dx += 1) {
      const sx = Math.floor(((dx % tileOutSize) / tileOutSize) * srcSize);
      const sOff = (sy * srcSize + sx) * 4;
      const dOff = ((dstY + dy) * dstW + (dstX + dx)) * 4;
      if (mode === 'rgba') {
        dst[dOff] = srcRgba[sOff];
        dst[dOff + 1] = srcRgba[sOff + 1];
        dst[dOff + 2] = srcRgba[sOff + 2];
        dst[dOff + 3] = 255;
      } else if (mode === 'ao') {
        const v = srcRgba[sOff];
        dst[dOff] = v;
        dst[dOff + 1] = v;
        dst[dOff + 2] = v;
        dst[dOff + 3] = 255;
      } else if (mode === 'roughness') {
        const v = srcRgba[sOff + 1];
        dst[dOff] = v;
        dst[dOff + 1] = v;
        dst[dOff + 2] = v;
        dst[dOff + 3] = 255;
      } else if (mode === 'wetness') {
        const v = srcRgba[sOff + 2];
        dst[dOff] = Math.round(v * 0.25);
        dst[dOff + 1] = Math.round(v * 0.65);
        dst[dOff + 2] = v;
        dst[dOff + 3] = 255;
      } else if (mode === 'height') {
        const v = srcRgba[sOff + 3];
        dst[dOff] = v;
        dst[dOff + 1] = v;
        dst[dOff + 2] = v;
        dst[dOff + 3] = 255;
      }
    }
  }
}

/**
 * Renders mandatory visual inspection sheets into previewDir:
 *  - all_16_facade_kits_2x2.png (4x4 grid of all 16 kits tiled 2x2)
 *  - all_16_normals_2x2.png (4x4 grid of all 16 tangent normals tiled 2x2)
 *  - all_16_ormh_wet_height.png (4x4 grid showing AO/Rough/Wet/Height quadrants per kit)
 *  - inspect_XX_<kitId>.png (individual high-res Albedo 2x2, Normal 2x2, Wet/Height, Lit Relight preview)
 */
export async function renderFacadePreviewSheets(compiled, previewDir) {
  await mkdir(previewDir, { recursive: true });
  const res = compiled[0].baked.resolution;
  const cols = 4;
  const rows = 4;
  const cellTile = 160; // 2x2 tile = 320x320 per kit in the 4x4 overview sheet
  const cellW = cellTile * 2;
  const labelH = 26;
  const pad = 16;
  const sheetW = pad + cols * (cellW + pad);
  const sheetH = 44 + rows * (cellW + labelH + pad) + pad;

  const albedoSheet = new Uint8Array(sheetW * sheetH * 4);
  const normalSheet = new Uint8Array(sheetW * sheetH * 4);
  const ormhSheet = new Uint8Array(sheetW * sheetH * 4);

  fillRect(albedoSheet, sheetW, sheetH, 0, 0, sheetW, sheetH, 24, 26, 30);
  fillRect(normalSheet, sheetW, sheetH, 0, 0, sheetW, sheetH, 24, 26, 30);
  fillRect(ormhSheet, sheetW, sheetH, 0, 0, sheetW, sheetH, 24, 26, 30);

  drawText(albedoSheet, sheetW, sheetH, pad, 14, 'L2-TEX 16 FACADE AND GEOLOGY KITS - 2X2 SEAMLESS ALBEDO 320X320', 2, 240, 235, 220);
  drawText(normalSheet, sheetW, sheetH, pad, 14, 'L2-TEX 16 FACADE AND GEOLOGY KITS - 2X2 TANGENT NORMAL', 2, 210, 225, 255);
  drawText(ormhSheet, sheetW, sheetH, pad, 14, 'L2-TEX 16 KITS - ORMH QUADRANTS TL:AO TR:ROUGH BL:WET BR:HEIGHT', 2, 220, 240, 220);

  for (let i = 0; i < compiled.length; i += 1) {
    const item = compiled[i];
    const gx = i % cols;
    const gy = Math.floor(i / cols);
    const x0 = pad + gx * (cellW + pad);
    const y0 = 44 + gy * (cellW + labelH + pad);
    const label = `${String(i).padStart(2, '0')}_${item.spec.kitId}`.slice(0, 32);

    drawText(albedoSheet, sheetW, sheetH, x0, y0 + 5, label, 1, 235, 230, 218);
    drawText(normalSheet, sheetW, sheetH, x0, y0 + 5, label, 1, 200, 220, 255);
    drawText(ormhSheet, sheetW, sheetH, x0, y0 + 5, label, 1, 210, 240, 215);

    blitTiled2x2(albedoSheet, sheetW, x0, y0 + labelH, item.baked.albedo.rgba, res, cellTile, 'rgba');
    blitTiled2x2(normalSheet, sheetW, x0, y0 + labelH, item.baked.normal.rgba, res, cellTile, 'rgba');

    // ORMH 4-quadrant view (each 160x160): TL=AO, TR=Roughness, BL=Wetness(blue), BR=Height
    const ormhRgba = item.baked.ormh.rgba;
    const qSize = cellTile;
    for (let qy = 0; qy < qSize; qy += 1) {
      const sy = Math.floor((qy / qSize) * res);
      for (let qx = 0; qx < qSize; qx += 1) {
        const sx = Math.floor((qx / qSize) * res);
        const sOff = (sy * res + sx) * 4;
        const ao = ormhRgba[sOff];
        const rg = ormhRgba[sOff + 1];
        const wt = ormhRgba[sOff + 2];
        const ht = ormhRgba[sOff + 3];

        const tl = ((y0 + labelH + qy) * sheetW + (x0 + qx)) * 4;
        ormhSheet[tl] = ao; ormhSheet[tl + 1] = ao; ormhSheet[tl + 2] = ao; ormhSheet[tl + 3] = 255;

        const tr = ((y0 + labelH + qy) * sheetW + (x0 + qSize + qx)) * 4;
        ormhSheet[tr] = rg; ormhSheet[tr + 1] = rg; ormhSheet[tr + 2] = rg; ormhSheet[tr + 3] = 255;

        const bl = ((y0 + labelH + qSize + qy) * sheetW + (x0 + qx)) * 4;
        ormhSheet[bl] = Math.round(wt * 0.25); ormhSheet[bl + 1] = Math.round(wt * 0.65); ormhSheet[bl + 2] = wt; ormhSheet[bl + 3] = 255;

        const br = ((y0 + labelH + qSize + qy) * sheetW + (x0 + qSize + qx)) * 4;
        ormhSheet[br] = ht; ormhSheet[br + 1] = ht; ormhSheet[br + 2] = ht; ormhSheet[br + 3] = 255;
      }
    }

    // Individual 2x2 + Normal + Shaded Dry/Wet inspect sheet per kit (3 panels side-by-side: Albedo 2x2, Normal, Dry/Wet Lit)
    const indTile = 160;
    const panelSize = indTile * 2; // 320
    const indW = pad + 3 * (panelSize + pad);
    const indH = 42 + panelSize + pad;
    const indBuf = new Uint8Array(indW * indH * 4);
    fillRect(indBuf, indW, indH, 0, 0, indW, indH, 22, 24, 28);
    drawText(
      indBuf, indW, indH, pad, 12,
      `${String(i).padStart(2, '0')} ${item.spec.kitId} (${item.spec.coordMode}) - ALBEDO 2X2 / NORMAL 2X2 / DRY+WET LIT`,
      2, 238, 232, 220
    );
    blitTiled2x2(indBuf, indW, pad, 40, item.baked.albedo.rgba, res, indTile, 'rgba');
    blitTiled2x2(indBuf, indW, pad + panelSize + pad, 40, item.baked.normal.rgba, res, indTile, 'rgba');

    // Simple directional key-lit dry (left half) vs wet (right half) preview using baked Albedo + Normal + ORMH
    const litX0 = pad + 2 * (panelSize + pad);
    const lx = -0.45;
    const ly = -0.55;
    const lz = 0.70;
    for (let dy = 0; dy < panelSize; dy += 1) {
      const sy = Math.floor(((dy % indTile) / indTile) * res);
      for (let dx = 0; dx < panelSize; dx += 1) {
        const sx = Math.floor(((dx % indTile) / indTile) * res);
        const sOff = (sy * res + sx) * 4;
        const aR = item.baked.albedo.rgba[sOff] / 255;
        const aG = item.baked.albedo.rgba[sOff + 1] / 255;
        const aB = item.baked.albedo.rgba[sOff + 2] / 255;
        const nx = (item.baked.normal.rgba[sOff] / 255) * 2 - 1;
        const ny = (item.baked.normal.rgba[sOff + 1] / 255) * 2 - 1;
        const nz = (item.baked.normal.rgba[sOff + 2] / 255) * 2 - 1;
        const ao = item.baked.ormh.rgba[sOff] / 255;
        const rough = item.baked.ormh.rgba[sOff + 1] / 255;
        const wetMask = item.baked.ormh.rgba[sOff + 2] / 255;

        const isWetHalf = dx >= panelSize / 2;
        const wetness = isWetHalf ? wetMask : 0;
        const darken = 1.0 - wetness * 0.34;
        const effRough = Math.max(0.08, rough * (1.0 - wetness * 0.65));

        const ndotl = Math.max(0, nx * lx + ny * ly + nz * lz);
        const diffuse = (0.34 * ao + 0.76 * ndotl * (0.45 + 0.55 * ao)) * darken;
        // Half-vector specular hint for wet response
        const hx = lx * 0.5;
        const hy = ly * 0.5;
        const hz = (lz + 1.0) * 0.5;
        const hLen = Math.hypot(hx, hy, hz);
        const ndoth = Math.max(0, (nx * hx + ny * hy + nz * hz) / hLen);
        const specPow = 6 + (1 - effRough) * 64;
        const spec = Math.pow(ndoth, specPow) * (0.06 + wetness * 0.42) * ao;

        const dOff = ((40 + dy) * indW + (litX0 + dx)) * 4;
        indBuf[dOff] = Math.min(255, Math.round((aR * diffuse + spec) * 255));
        indBuf[dOff + 1] = Math.min(255, Math.round((aG * diffuse + spec) * 255));
        indBuf[dOff + 2] = Math.min(255, Math.round((aB * diffuse + spec) * 255));
        indBuf[dOff + 3] = 255;
      }
    }
    // Crisp 1-px white divider between dry and wet halves
    fillRect(indBuf, indW, indH, litX0 + Math.floor(panelSize / 2), 40, 2, panelSize, 240, 240, 240);

    const idxPad = String(i).padStart(2, '0');
    await writeFile(path.join(previewDir, `inspect_${idxPad}_${item.spec.kitId}.png`), encodePngRgba(indW, indH, indBuf));
  }

  await writeFile(path.join(previewDir, 'all_16_facade_kits_2x2.png'), encodePngRgba(sheetW, sheetH, albedoSheet));
  await writeFile(path.join(previewDir, 'all_16_normals_2x2.png'), encodePngRgba(sheetW, sheetH, normalSheet));
  await writeFile(path.join(previewDir, 'all_16_ormh_wet_height.png'), encodePngRgba(sheetW, sheetH, ormhSheet));
}

async function runCli() {
  const { values } = parseArgs({
    options: {
      out: { type: 'string' },
      binding: { type: 'string' },
      resolution: { type: 'string' },
      'write-mips': { type: 'boolean' },
      'write-binding': { type: 'boolean' },
      'verify-contract': { type: 'boolean' },
      'preview-dir': { type: 'string' },
      check: { type: 'boolean' },
      help: { type: 'boolean' },
    },
  });

  if (values.help) {
    console.log(
      'Usage:\n' +
      '  Compile: node scripts/export/surface-kit/compile-facade-kits.mjs ' +
      '[--out godot/assets/facade_kits] [--resolution 320] [--write-mips] [--write-binding] [--preview-dir <dir>]\n' +
      '  Verify:  node scripts/export/surface-kit/compile-facade-kits.mjs --verify-contract'
    );
    return;
  }

  if (values['verify-contract']) {
    const res = await verifyFacadeBindingContract({
      repoRoot: process.cwd(),
      bindingPath: values.binding || DEFAULT_FACADE_BINDING_PATH,
      verifyDiskFiles: true,
    });
    if (!res.valid) {
      throw new Error(`Facade binding verification failed:\n  - ${res.errors.join('\n  - ')}`);
    }
    console.log(
      `Verified L2-Tex facade binding contract: ${res.checkedLayers}/16 layers, ${res.checkedTextures}/48 base PNGs`
    );
    return;
  }

  const resolution = values.resolution ? Number.parseInt(values.resolution, 10) : DEFAULT_FACADE_RESOLUTION;
  const res = await compileFacadeKitsV1({
    repoRoot: process.cwd(),
    bindingPath: values.binding || DEFAULT_FACADE_BINDING_PATH,
    outDir: values.out || DEFAULT_FACADE_OUT_DIR,
    resolution,
    writeMips: Boolean(values['write-mips'] ?? true),
    writeBinding: Boolean(values['write-binding']),
    check: Boolean(values.check),
    verifyDiskFiles: true,
  });

  if (values['preview-dir']) {
    await renderFacadePreviewSheets(res.compiled, path.resolve(values['preview-dir']));
  }

  console.log(
    `Compiled ${res.manifest.layerCount} facade kits at ${res.manifest.resolution}x${res.manifest.resolution} ` +
    `(${res.manifest.mipCount} mips, ${res.files.size} artifacts, bindingSha256=${res.bindingSha256.slice(0, 12)})`
  );
  for (const l of res.manifest.layers) {
    console.log(
      `  [${String(l.layerIndex).padStart(2, '0')}] ${l.kitId} (${l.coordMode}) ` +
      `colors=${l.distinctColorCount} mats=[${l.detectedMaterials.join(',')}] ` +
      `seamX=${l.seamMetrics.xSeam.meanColorDeltaRgb}/${l.seamMetrics.xSeam.maxHeightDeltaVoxels} ` +
      `seamZ=${l.seamMetrics.zSeam.meanColorDeltaRgb}/${l.seamMetrics.zSeam.maxHeightDeltaVoxels}`
    );
  }
}

const isDirectEntry = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectEntry) {
  runCli().catch((err) => {
    console.error(err?.stack ?? String(err));
    process.exitCode = 1;
  });
}
