#!/usr/bin/env node
/**
 * @file scripts/export/surface-kit/compile-interior-kits.mjs
 * Deterministic 24-Layer 0.05m Micro-Voxel Interior PBR Texture Kit Compiler
 * & Contract Verifier (`interior_binding.v1.json` + `godot/assets/interior_kits/`).
 *
 * Strictly isolated from V5-02 outdoor ground layers (`0..23`) and V5-13 exterior
 * facade layers (`0..15`):
 *   - Enforces `isolatedArray: true`, `forbidBaseLayerOverwrite: true`,
 *     `forbidFacadeLayerOverwrite: true`
 *   - Reuses schema.mjs & baker.mjs primitives to bake 320x320 RGBA8 Albedo (sRGB),
 *     Tangent Normal (linear + unit-renormalized mips), and ORMH (R=AO, G=roughness,
 *     B=specular/metal/wear hint, A=relative height)
 *   - Verifies anti-flat-plastic metrics: luminance std-dev >= 0.035, normalized
 *     height range >= 0.12, distinct colors >= 12, seamless `tile_xz` wrap
 */

import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { decodePngHeader, encodePngRgba } from '../lib/png-encoder.mjs';
import { loadSemanticMaterialTable } from '../lib/semantic-materials.mjs';
import { bakeSurfaceKitTextures } from './baker.mjs';
import { buildInteriorKitData } from './interior-kits.mjs';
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

export const INTERIOR_BINDING_SCHEMA_VERSION = 1;
export const INTERIOR_BINDING_CONTRACT_ID = 'seed_interior_binding_v1';
export const INTERIOR_BINDING_LAYER_COUNT = 24;
export const DEFAULT_INTERIOR_RESOLUTION = 320;
export const DEFAULT_INTERIOR_BINDING_PATH = 'data/asset_standards/interior_binding.v1.json';
export const DEFAULT_INTERIOR_OUT_DIR = 'godot/assets/interior_kits';
export const DEFAULT_INTERIOR_MANIFEST_PATH = 'godot/assets/interior_kits/interior_kit_array_manifest.json';

export const MIN_LUMINANCE_STDDEV = 0.035;
export const MIN_NORM_HEIGHT_RANGE = 0.12;

export const INTERIOR_SLOT_KINDS = Object.freeze([
  'flooring',
  'wallpaper',
  'wainscot',
  'ceiling',
  'hearth_masonry',
  'rug_weave',
  'window_glass',
  'trim_molding',
]);

const SLOT_KIND_SET = new Set(INTERIOR_SLOT_KINDS);
const SHA256_RE = /^[a-f0-9]{64}$/;
const KIT_ID_RE = /^[a-z][a-z0-9_]{2,95}$/;
const SHADER_CONST_RE = /^SEED_IN_KIT_[A-Z0-9_]{3,64}$/;

const RESERVED_EXTERNAL_KIT_IDS = new Set([
  // V5-02 outdoor ground layers
  'natural_meadow', 'natural_soil', 'natural_scree', 'natural_rock',
  'natural_forest_duff', 'natural_sand', 'ashlar_ceremonial', 'cobble_commercial',
  'cobble_residential', 'cobble_post_road', 'gutter_channel_stone', 'gutter_iron_grate',
  'curb_dressed_stone', 'sidewalk_flagstone', 'frontage_apron_tile', 'plaza_mosaic_ashlar',
  'quay_harbor_slab', 'crossing_sett', 'stair_tread_stone', 'bridge_deck_masonry',
  'rutted_earth_track', 'gravel_shoulder', 'trail_compacted_duff', 'tree_pit_mulch_soil',
  // V5-13 exterior facade layers
  'facade_ashlar_dressed_limestone', 'facade_ashlar_plinth_damp_moss',
  'facade_rubble_fieldstone_mortar', 'facade_red_brick_flemish_bond',
  'facade_half_timber_lime_plaster', 'facade_chipped_plaster_exposed_stone',
  'facade_vertical_weathered_timber_planks', 'facade_stone_quoin_cornice_band',
  'facade_slate_roof_shingles_layered', 'facade_terracotta_barrel_roof_tiles',
  'ext_plaza_fan_cobble_medallion', 'ext_retaining_cyclopean_buttress_stone',
  'ext_market_worn_flagstone_repaired', 'geo_volcanic_columnar_basalt_strata',
  'geo_volcanic_scoria_tuff_layers', 'geo_alpine_weathered_granite_snow_ledge',
]);

export const CANONICAL_INTERIOR_LAYERS_V1 = Object.freeze([
  {
    layerIndex: 0,
    shaderConst: 'SEED_IN_KIT_FLOOR_OAK_WIDE_PLANKS',
    kitId: 'int_floor_oak_wide_planks',
    slotKind: 'flooring',
    semanticMaterial: 'timber',
    requiredMaterials: ['timber', 'iron'],
    coordMode: 'floor_xz',
    roomCustomizerAliases: ['flooring_oak_wide', 'oak_planks', 'tavern_floor_oak'],
    purpose: 'Staggered wide oak floorboards with wood grain, knots, iron nail heads, recessed seams, and waxed sheen',
  },
  {
    layerIndex: 1,
    shaderConst: 'SEED_IN_KIT_FLOOR_PINE_RUSTIC_BOARDS',
    kitId: 'int_floor_pine_rustic_boards',
    slotKind: 'flooring',
    semanticMaterial: 'timber',
    requiredMaterials: ['timber'],
    coordMode: 'floor_xz',
    roomCustomizerAliases: ['flooring_pine_rustic', 'pine_boards', 'cottage_floor'],
    purpose: 'Lighter rustic narrow pine floorboards with saw marks and worn foot-traffic streaks',
  },
  {
    layerIndex: 2,
    shaderConst: 'SEED_IN_KIT_FLOOR_WALNUT_HERRINGBONE',
    kitId: 'int_floor_walnut_herringbone',
    slotKind: 'flooring',
    semanticMaterial: 'timber',
    requiredMaterials: ['timber'],
    coordMode: 'floor_xz',
    roomCustomizerAliases: ['flooring_walnut_herringbone', 'parquet_walnut', 'noble_parquet'],
    purpose: 'Interlocking 45-degree walnut herringbone parquet flooring with satin wax sheen',
  },
  {
    layerIndex: 3,
    shaderConst: 'SEED_IN_KIT_FLOOR_SLATE_SOOT_FLAGSTONE',
    kitId: 'int_floor_slate_soot_flagstone',
    slotKind: 'flooring',
    semanticMaterial: 'stone',
    requiredMaterials: ['stone'],
    coordMode: 'floor_xz',
    roomCustomizerAliases: ['flooring_slate_flagstone', 'forge_floor', 'cellar_flagstone'],
    purpose: 'Staggered soot-darkened workshop slate flagstones with recessed mortar and forged iron flecks',
  },
  {
    layerIndex: 4,
    shaderConst: 'SEED_IN_KIT_FLOOR_MARBLE_DIAMOND_INLAY',
    kitId: 'int_floor_marble_diamond_inlay',
    slotKind: 'flooring',
    semanticMaterial: 'ashlar',
    requiredMaterials: ['ashlar', 'brass'],
    coordMode: 'floor_xz',
    roomCustomizerAliases: ['flooring_marble_diamond', 'temple_marble', 'noble_marble'],
    purpose: 'Polished warm ivory and slate diamond marble floor tiles with brass inlay strips',
  },
  {
    layerIndex: 5,
    shaderConst: 'SEED_IN_KIT_FLOOR_TERRACOTTA_KITCHEN_TILE',
    kitId: 'int_floor_terracotta_kitchen_tile',
    slotKind: 'flooring',
    semanticMaterial: 'tile',
    requiredMaterials: ['tile', 'plaster'],
    coordMode: 'floor_xz',
    roomCustomizerAliases: ['flooring_terracotta_tile', 'kitchen_tile', 'bakery_floor'],
    purpose: 'Warm red-ochre square terracotta quarry tiles with pale grout and flour-wear patina',
  },
  {
    layerIndex: 6,
    shaderConst: 'SEED_IN_KIT_WALL_AGED_LIME_PLASTER',
    kitId: 'int_wall_aged_lime_plaster',
    slotKind: 'wallpaper',
    semanticMaterial: 'plaster',
    requiredMaterials: ['plaster'],
    coordMode: 'wall_uv',
    roomCustomizerAliases: ['wallpaper_lime_plaster', 'aged_plaster', 'tavern_plaster'],
    purpose: 'Warm mottled troweled lime plaster with tactile 5cm aging patches and hairline cracks',
  },
  {
    layerIndex: 7,
    shaderConst: 'SEED_IN_KIT_WALL_ROUGH_STONE_MASONRY',
    kitId: 'int_wall_rough_stone_masonry',
    slotKind: 'wallpaper',
    semanticMaterial: 'stone',
    requiredMaterials: ['stone', 'plaster'],
    coordMode: 'wall_uv',
    roomCustomizerAliases: ['wallpaper_rough_stone', 'alchemy_stone_wall', 'cellar_wall'],
    purpose: 'Irregular hand-hewn interior fieldstone masonry with deep recessed lime mortar',
  },
  {
    layerIndex: 8,
    shaderConst: 'SEED_IN_KIT_WALL_SMOKED_HEARTH_BRICK',
    kitId: 'int_wall_smoked_hearth_brick',
    slotKind: 'hearth_masonry',
    semanticMaterial: 'tile',
    requiredMaterials: ['tile', 'plaster'],
    coordMode: 'wall_uv',
    roomCustomizerAliases: ['wallpaper_hearth_brick', 'chimney_brick', 'tavern_brick'],
    purpose: 'Warm red and kiln-darkened interior brick courses with recessed mortar and chimney soot gradient',
  },
  {
    layerIndex: 9,
    shaderConst: 'SEED_IN_KIT_WALL_DRESSED_ASHLAR_INTERIOR',
    kitId: 'int_wall_dressed_ashlar_interior',
    slotKind: 'wallpaper',
    semanticMaterial: 'ashlar',
    requiredMaterials: ['ashlar', 'stone'],
    coordMode: 'wall_uv',
    roomCustomizerAliases: ['wallpaper_dressed_ashlar', 'temple_ashlar', 'guild_stone'],
    purpose: 'Fine interior dressed warm limestone ashlar courses with chamfered arrises',
  },
  {
    layerIndex: 10,
    shaderConst: 'SEED_IN_KIT_WALL_DAMASK_BROCADE_WALLPAPER',
    kitId: 'int_wall_damask_brocade_wallpaper',
    slotKind: 'wallpaper',
    semanticMaterial: 'fabric',
    requiredMaterials: ['fabric', 'silk'],
    coordMode: 'wall_uv',
    roomCustomizerAliases: ['wallpaper_crimson_damask', 'damask_brocade', 'noble_wallpaper'],
    purpose: 'Ornate woven damask floral medallion wallpaper with silk-over-matte brocade relief',
  },
  {
    layerIndex: 11,
    shaderConst: 'SEED_IN_KIT_WALL_CEDAR_VERTICAL_BOARDING',
    kitId: 'int_wall_cedar_vertical_boarding',
    slotKind: 'wallpaper',
    semanticMaterial: 'timber',
    requiredMaterials: ['timber'],
    coordMode: 'wall_uv',
    roomCustomizerAliases: ['wallpaper_cedar_boarding', 'harbor_wood_wall', 'cedar_planks'],
    purpose: 'Vertical tongue-and-groove warm cedar wall boarding with crisp V-grooves and pegs',
  },
  {
    layerIndex: 12,
    shaderConst: 'SEED_IN_KIT_WAINSCOT_OAK_PANELED_DADO',
    kitId: 'int_wainscot_oak_paneled_dado',
    slotKind: 'wainscot',
    semanticMaterial: 'timber',
    requiredMaterials: ['timber'],
    coordMode: 'wall_uv',
    roomCustomizerAliases: ['wainscot_oak_paneled', 'oak_dado', 'wood_wainscot'],
    purpose: 'Deep carved oak recessed-panel wainscoting with raised stiles and mitered shadow frames',
  },
  {
    layerIndex: 13,
    shaderConst: 'SEED_IN_KIT_WAINSCOT_STONE_SOCKLE_BASE',
    kitId: 'int_wainscot_stone_sockle_base',
    slotKind: 'wainscot',
    semanticMaterial: 'stone',
    requiredMaterials: ['stone', 'ashlar'],
    coordMode: 'wall_uv',
    roomCustomizerAliases: ['wainscot_stone_sockle', 'stone_dado', 'shop_stone_base'],
    purpose: 'Heavy interior stone dado plinth blocks with drafted margins and rock-faced bosses',
  },
  {
    layerIndex: 14,
    shaderConst: 'SEED_IN_KIT_TIMBER_STRUCTURAL_BEAM_OAK',
    kitId: 'int_timber_structural_beam_oak',
    slotKind: 'trim_molding',
    semanticMaterial: 'timber',
    requiredMaterials: ['timber', 'iron'],
    coordMode: 'wall_uv',
    roomCustomizerAliases: ['pillar_oak_beam', 'structural_beam', 'timber_post'],
    purpose: 'Dark smoked adze-hewn structural oak beams and posts with wrought-iron strap collars',
  },
  {
    layerIndex: 15,
    shaderConst: 'SEED_IN_KIT_TRIM_CARVED_MOLDING_WALNUT',
    kitId: 'int_trim_carved_molding_walnut',
    slotKind: 'trim_molding',
    semanticMaterial: 'timber',
    requiredMaterials: ['timber'],
    coordMode: 'wall_uv',
    roomCustomizerAliases: ['trim_carved_walnut', 'baseboard_walnut', 'cornice_walnut'],
    purpose: 'Carved walnut architectural molding with stepped fillets and dentil band for trim and casings',
  },
  {
    layerIndex: 16,
    shaderConst: 'SEED_IN_KIT_CEILING_DARK_PLANK_DECK',
    kitId: 'int_ceiling_dark_plank_deck',
    slotKind: 'ceiling',
    semanticMaterial: 'timber',
    requiredMaterials: ['timber'],
    coordMode: 'ceiling_xz',
    roomCustomizerAliases: ['ceiling_dark_plank', 'tavern_ceiling', 'timber_deck'],
    purpose: 'Dark smoked ceiling plank decking with deep shadow seams and cross battens',
  },
  {
    layerIndex: 17,
    shaderConst: 'SEED_IN_KIT_CEILING_PLASTER_BETWEEN_JOISTS',
    kitId: 'int_ceiling_plaster_between_joists',
    slotKind: 'ceiling',
    semanticMaterial: 'plaster',
    requiredMaterials: ['plaster', 'timber'],
    coordMode: 'ceiling_xz',
    roomCustomizerAliases: ['ceiling_plaster_joists', 'coffered_plaster', 'parlor_ceiling'],
    purpose: 'Bright mottled cream plaster ceiling bays framed between dark walnut joists',
  },
  {
    layerIndex: 18,
    shaderConst: 'SEED_IN_KIT_CEILING_RIBBED_STONE_VAULT',
    kitId: 'int_ceiling_ribbed_stone_vault',
    slotKind: 'ceiling',
    semanticMaterial: 'stone',
    requiredMaterials: ['stone', 'ashlar'],
    coordMode: 'ceiling_xz',
    roomCustomizerAliases: ['ceiling_stone_vault', 'barrel_vault', 'forge_ceiling'],
    purpose: 'Barrel-vaulted stone voussoir courses punctuated by protruding dressed stone transverse ribs',
  },
  {
    layerIndex: 19,
    shaderConst: 'SEED_IN_KIT_HEARTH_FIREBRICK_SOOT_ARCH',
    kitId: 'int_hearth_firebrick_soot_arch',
    slotKind: 'hearth_masonry',
    semanticMaterial: 'tile',
    requiredMaterials: ['tile', 'stone'],
    coordMode: 'wall_uv',
    roomCustomizerAliases: ['hearth_firebrick', 'firebox_arch'],
    purpose: 'Dense refractory firebricks heavily weathered by carbon soot and ash mortar',
  },
  {
    layerIndex: 20,
    shaderConst: 'SEED_IN_KIT_FORGE_RIVETED_CAST_IRON',
    kitId: 'int_forge_riveted_cast_iron',
    slotKind: 'hearth_masonry',
    semanticMaterial: 'forged_metal',
    requiredMaterials: ['forged_metal', 'iron'],
    coordMode: 'wall_uv',
    roomCustomizerAliases: ['forge_cast_iron', 'iron_hood'],
    purpose: 'Hammered dark cast-iron forge hood plates with raised rivet rows and heat patina',
  },
  {
    layerIndex: 21,
    shaderConst: 'SEED_IN_KIT_BATH_GLAZED_MOSAIC_TILE',
    kitId: 'int_bath_glazed_mosaic_tile',
    slotKind: 'flooring',
    semanticMaterial: 'glaze',
    requiredMaterials: ['glaze', 'plaster'],
    coordMode: 'wall_uv',
    roomCustomizerAliases: ['flooring_bath_mosaic', 'glazed_mosaic', 'bath_tile'],
    purpose: 'Turquoise, deep teal, and gold glazed ceramic mosaic tiles for dry bathhouse shells',
  },
  {
    layerIndex: 22,
    shaderConst: 'SEED_IN_KIT_TEXTILE_WOVEN_RUG_TAPESTRY',
    kitId: 'int_textile_woven_rug_tapestry',
    slotKind: 'rug_weave',
    semanticMaterial: 'fabric',
    requiredMaterials: ['fabric'],
    coordMode: 'floor_xz',
    roomCustomizerAliases: ['rug_woven_tapestry', 'crimson_runner', 'woven_carpet'],
    purpose: 'Hand-woven crimson, navy, and gold geometric tapestry rug with tactile warp/weft thread relief',
  },
  {
    layerIndex: 23,
    shaderConst: 'SEED_IN_KIT_WINDOW_LEADED_DIAMOND_GLASS',
    kitId: 'int_window_leaded_diamond_glass',
    slotKind: 'window_glass',
    semanticMaterial: 'glass',
    requiredMaterials: ['glass', 'iron'],
    coordMode: 'wall_uv',
    roomCustomizerAliases: ['window_leaded_diamond', 'diamond_glass'],
    purpose: 'Leaded diamond quarry glass panes with raised dark lead cames and rippled crown glass',
  },
]);

function stableJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

export function computeColumnVisualMetrics(columns, heightRangeMm = [-120, 120]) {
  const n = columns.width * columns.depth;
  let sumLum = 0;
  let sumLum2 = 0;
  let minH = Infinity;
  let maxH = -Infinity;
  const spanMm = Math.max(1e-3, heightRangeMm[1] - heightRangeMm[0]);

  for (let i = 0; i < n; i += 1) {
    const rgb = columns.colorHex[i];
    const r = ((rgb >> 16) & 255) / 255;
    const g = ((rgb >> 8) & 255) / 255;
    const b = (rgb & 255) / 255;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    sumLum += lum;
    sumLum2 += lum * lum;
    const hn = Math.max(0, Math.min(1, (columns.heightDeltaMm[i] - heightRangeMm[0]) / spanMm));
    if (hn < minH) minH = hn;
    if (hn > maxH) maxH = hn;
  }

  const meanLum = sumLum / Math.max(1, n);
  const variance = Math.max(0, sumLum2 / Math.max(1, n) - meanLum * meanLum);
  const lumStdDev = Math.sqrt(variance);
  const normHeightRange = maxH - minH;
  return {
    meanLuminance: Number(meanLum.toFixed(4)),
    luminanceStdDev: Number(lumStdDev.toFixed(4)),
    normalizedHeightRange: Number(normHeightRange.toFixed(4)),
    distinctColorCount: columns.distinctColorCount,
  };
}

export function validateInteriorBindingV1(binding, { requireHashes = true, table = loadSemanticMaterialTable() } = {}) {
  const errors = [];
  if (!binding || typeof binding !== 'object' || Array.isArray(binding)) {
    return { valid: false, errors: ['Interior binding must be a JSON object'] };
  }
  if (binding.schemaVersion !== INTERIOR_BINDING_SCHEMA_VERSION) {
    errors.push(`schemaVersion must be ${INTERIOR_BINDING_SCHEMA_VERSION}`);
  }
  if (binding.contractId !== INTERIOR_BINDING_CONTRACT_ID) {
    errors.push(`contractId must be "${INTERIOR_BINDING_CONTRACT_ID}"`);
  }
  if (binding.isolatedArray !== true) {
    errors.push('isolatedArray must be strictly true');
  }
  if (binding.forbidBaseLayerOverwrite !== true) {
    errors.push('forbidBaseLayerOverwrite must be strictly true');
  }
  if (binding.forbidFacadeLayerOverwrite !== true) {
    errors.push('forbidFacadeLayerOverwrite must be strictly true');
  }
  if (!ALLOWED_RESOLUTIONS.includes(binding.resolution)) {
    errors.push(`resolution must be one of ${ALLOWED_RESOLUTIONS.join(', ')}`);
  }
  if (binding.layerCount !== INTERIOR_BINDING_LAYER_COUNT) {
    errors.push(`layerCount must be ${INTERIOR_BINDING_LAYER_COUNT}`);
  }
  if (!Array.isArray(binding.layers) || binding.layers.length !== INTERIOR_BINDING_LAYER_COUNT) {
    errors.push(`layers must contain exactly ${INTERIOR_BINDING_LAYER_COUNT} entries`);
    return { valid: false, errors };
  }

  const seenIds = new Set();
  const seenConsts = new Set();
  for (let i = 0; i < binding.layers.length; i += 1) {
    const l = binding.layers[i];
    const pfx = `layers[${i}] (${l?.kitId ?? 'unknown'})`;
    if (l.layerIndex !== i) errors.push(`${pfx}: layerIndex mismatch`);
    if (typeof l.kitId !== 'string' || !KIT_ID_RE.test(l.kitId)) {
      errors.push(`${pfx}: invalid kitId`);
    } else {
      if (seenIds.has(l.kitId)) errors.push(`${pfx}: duplicate kitId`);
      seenIds.add(l.kitId);
      if (RESERVED_EXTERNAL_KIT_IDS.has(l.kitId)) {
        errors.push(`${pfx}: kitId collides with reserved outdoor/facade layer`);
      }
    }
    if (typeof l.shaderConst !== 'string' || !SHADER_CONST_RE.test(l.shaderConst)) {
      errors.push(`${pfx}: invalid shaderConst`);
    } else if (seenConsts.has(l.shaderConst)) {
      errors.push(`${pfx}: duplicate shaderConst`);
    }
    seenConsts.add(l.shaderConst);

    if (!SLOT_KIND_SET.has(l.slotKind)) {
      errors.push(`${pfx}: invalid slotKind "${l.slotKind}"`);
    }
    const matRes = resolveSurfaceMaterial(l.semanticMaterial, table);
    if (!matRes.ok) {
      errors.push(`${pfx}: semanticMaterial error: ${matRes.error}`);
    } else if (matRes.material.id !== l.semanticId) {
      errors.push(`${pfx}: semanticId ${l.semanticId} !== canonical ${matRes.material.id}`);
    }
    if (l.forbidBaseLayerOverwrite !== true || l.forbidFacadeLayerOverwrite !== true) {
      errors.push(`${pfx}: isolation overwrite flags must be true`);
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

export async function compileInteriorKitsV1({
  repoRoot = process.cwd(),
  bindingPath = DEFAULT_INTERIOR_BINDING_PATH,
  outDir = DEFAULT_INTERIOR_OUT_DIR,
  resolution = DEFAULT_INTERIOR_RESOLUTION,
  writeMips = true,
  maxDiskMipLevel = 3,
  writeBinding = false,
  check = false,
} = {}) {
  if (!ALLOWED_RESOLUTIONS.includes(resolution)) {
    throw new RangeError(`Invalid resolution ${resolution}`);
  }
  const table = loadSemanticMaterialTable();
  const absRepoRoot = path.resolve(repoRoot);
  const absBindingPath = path.resolve(absRepoRoot, bindingPath);
  const absOutDir = path.resolve(absRepoRoot, outDir);

  const canonicalSpecs = CANONICAL_INTERIOR_LAYERS_V1.map((l) => {
    const matRes = resolveSurfaceMaterial(l.semanticMaterial, table);
    if (!matRes.ok) throw new Error(`Canonical interior layer ${l.kitId} invalid material: ${matRes.error}`);
    return {
      ...l,
      semanticId: matRes.material.id,
      seamlessMode: 'tile_xz',
      physicalSizeM: [REQUIRED_FOOTPRINT_M, REQUIRED_FOOTPRINT_M],
      edgeCodes: [`I${String(l.layerIndex).padStart(2, '0')}`, `I${String(l.layerIndex).padStart(2, '0')}`, `I${String(l.layerIndex).padStart(2, '0')}`, `I${String(l.layerIndex).padStart(2, '0')}`],
      heightRangeMm: [-120, 120],
      supportsWetness: true,
      supportsSnow: false,
      forbidBaseLayerOverwrite: true,
      forbidFacadeLayerOverwrite: true,
    };
  });

  const compiled = [];
  for (const spec of canonicalSpecs) {
    const built = buildInteriorKitData(spec.kitId);
    const columns = extractTopColumns(built.grid, {
      table,
      heightDeltaMm: built.heightDeltaMm,
      wetnessHint: built.wetnessHint,
      roughnessHint: built.roughnessHint,
    });
    const detectedSet = new Set(columns.detectedMaterials);
    for (const reqMat of spec.requiredMaterials ?? []) {
      if (!detectedSet.has(reqMat)) {
        throw new Error(`Interior layer ${spec.layerIndex} (${spec.kitId}) missing required material "${reqMat}"`);
      }
    }

    const sidecar = {
      schemaVersion: INTERIOR_BINDING_SCHEMA_VERSION,
      id: spec.kitId,
      sizeM: [...spec.physicalSizeM],
      grid: [REQUIRED_GRID_SIZE, REQUIRED_GRID_SIZE],
      voxelSizeM: REQUIRED_VOXEL_SIZE_M,
      seamlessMode: 'tile_xz',
      edgeCodes: [...spec.edgeCodes],
      semanticMaterials: columns.detectedMaterials.length > 0 ? columns.detectedMaterials : [spec.semanticMaterial],
      heightRangeMm: [...spec.heightRangeMm],
      supportsWetness: true,
      supportsSnow: false,
      layerIndex: spec.layerIndex,
    };

    const gridCheck = validateSurfaceKitGrid(built.grid, sidecar, columns, {
      maxSeamHeightDeltaVoxels: 2,
      maxMeanSeamHeightDeltaVoxels: 0.6,
      maxMeanSeamColorDeltaRgb: 48,
    });
    if (!gridCheck.valid) {
      throw new Error(`Interior grid validation failed (${spec.kitId}): ${gridCheck.errors.join('; ')}`);
    }

    const visualMetrics = computeColumnVisualMetrics(columns, spec.heightRangeMm);
    if (visualMetrics.distinctColorCount < MIN_DISTINCT_COLORS) {
      throw new Error(`Interior kit ${spec.kitId} distinctColorCount ${visualMetrics.distinctColorCount} < ${MIN_DISTINCT_COLORS}`);
    }
    if (visualMetrics.luminanceStdDev < MIN_LUMINANCE_STDDEV) {
      throw new Error(`Interior kit ${spec.kitId} luminanceStdDev ${visualMetrics.luminanceStdDev} < ${MIN_LUMINANCE_STDDEV} (too flat!)`);
    }
    if (visualMetrics.normalizedHeightRange < MIN_NORM_HEIGHT_RANGE) {
      throw new Error(`Interior kit ${spec.kitId} normalizedHeightRange ${visualMetrics.normalizedHeightRange} < ${MIN_NORM_HEIGHT_RANGE}`);
    }

    const baked = bakeSurfaceKitTextures(columns, sidecar, { resolution });
    compiled.push({ spec, sidecar, columns, seamMetrics: gridCheck.seamMetrics, visualMetrics, baked });
  }

  const files = new Map();
  const manifestLayers = [];
  const bindingLayersOut = [];

  for (const item of compiled) {
    const { spec, sidecar, columns, seamMetrics, visualMetrics, baked } = item;
    const idxPad = String(spec.layerIndex).padStart(2, '0');
    const albedoRel = `layers/${idxPad}_${spec.kitId}_albedo.png`;
    const normalRel = `layers/${idxPad}_${spec.kitId}_normal.png`;
    const ormhRel = `layers/${idxPad}_${spec.kitId}_ormh.png`;

    files.set(albedoRel, baked.albedo.png);
    files.set(normalRel, baked.normal.png);
    files.set(ormhRel, baked.ormh.png);

    const mipFiles = { albedo: [], normal: [], ormh: [] };
    if (writeMips) {
      const capMip = Math.min(baked.mipCount - 1, maxDiskMipLevel);
      for (let m = 1; m <= capMip; m += 1) {
        const aMip = baked.albedo.mips[m];
        const nMip = baked.normal.mips[m];
        const oMip = baked.ormh.mips[m];
        const aRel = `mips/${idxPad}_${spec.kitId}_albedo_m${m}.png`;
        const nRel = `mips/${idxPad}_${spec.kitId}_normal_m${m}.png`;
        const oRel = `mips/${idxPad}_${spec.kitId}_ormh_m${m}.png`;
        files.set(aRel, encodePngRgba(aMip.width, aMip.height, aMip.rgba));
        files.set(nRel, encodePngRgba(nMip.width, nMip.height, nMip.rgba));
        files.set(oRel, encodePngRgba(oMip.width, oMip.height, oMip.rgba));
        mipFiles.albedo.push({ level: m, width: aMip.width, height: aMip.height, file: aRel });
        mipFiles.normal.push({ level: m, width: nMip.width, height: nMip.height, file: nRel });
        mipFiles.ormh.push({ level: m, width: oMip.width, height: oMip.height, file: oRel });
      }
    }

    const textureHashes = {
      albedo: baked.albedo.sha256,
      normal: baked.normal.sha256,
      ormh: baked.ormh.sha256,
    };

    bindingLayersOut.push({
      ...spec,
      visualMetrics,
      textureHashes,
    });

    manifestLayers.push({
      schemaVersion: INTERIOR_BINDING_SCHEMA_VERSION,
      layerIndex: spec.layerIndex,
      id: spec.kitId,
      kitId: spec.kitId,
      shaderConst: spec.shaderConst,
      slotKind: spec.slotKind,
      purpose: spec.purpose,
      semanticId: spec.semanticId,
      semanticMaterial: spec.semanticMaterial,
      coordMode: spec.coordMode,
      seamlessMode: 'tile_xz',
      forbidBaseLayerOverwrite: true,
      forbidFacadeLayerOverwrite: true,
      sizeM: [...spec.physicalSizeM],
      physicalSizeM: [...spec.physicalSizeM],
      grid: [REQUIRED_GRID_SIZE, REQUIRED_GRID_SIZE],
      voxelSizeM: REQUIRED_VOXEL_SIZE_M,
      edgeCodes: [...spec.edgeCodes],
      semanticMaterials: [...sidecar.semanticMaterials],
      detectedMaterials: [...columns.detectedMaterials],
      requiredMaterials: [...(spec.requiredMaterials ?? [])],
      roomCustomizerAliases: [...(spec.roomCustomizerAliases ?? [])],
      heightRangeMm: [...spec.heightRangeMm],
      coveredColumns: columns.coveredCount,
      distinctColorCount: columns.distinctColorCount,
      visualMetrics,
      seamMetrics,
      textures: {
        albedo: { file: albedoRel, width: resolution, height: resolution, colorSpace: 'srgb', sha256: baked.albedo.sha256 },
        normal: { file: normalRel, width: resolution, height: resolution, colorSpace: 'linear', sha256: baked.normal.sha256 },
        ormh: { file: ormhRel, width: resolution, height: resolution, colorSpace: 'linear', sha256: baked.ormh.sha256 },
      },
      mipFiles,
    });
  }

  const bindingOut = {
    schemaVersion: INTERIOR_BINDING_SCHEMA_VERSION,
    contractId: INTERIOR_BINDING_CONTRACT_ID,
    isolatedArray: true,
    forbidBaseLayerOverwrite: true,
    forbidFacadeLayerOverwrite: true,
    baseContractRef: 'data/asset_standards/surface_binding.v2.json',
    facadeContractRef: 'data/asset_standards/facade_binding.v1.json',
    physicalSizeM: [REQUIRED_FOOTPRINT_M, REQUIRED_FOOTPRINT_M],
    voxelGrid: [REQUIRED_GRID_SIZE, REQUIRED_GRID_SIZE],
    voxelSizeM: REQUIRED_VOXEL_SIZE_M,
    resolution,
    allowedResolutions: [...ALLOWED_RESOLUTIONS],
    layerCount: INTERIOR_BINDING_LAYER_COUNT,
    authorities: {
      generator: 'scripts/export/surface-kit/interior-kits.mjs',
      compiler: 'scripts/export/surface-kit/compile-interior-kits.mjs',
      manifest: DEFAULT_INTERIOR_MANIFEST_PATH,
      consumerShader: 'godot/shaders/seed_interior_surface.gdshader',
      consumerBinding: 'godot/scripts/seed_interior_material_binding.gd',
      admissionSpec: 'specs/assets/INTERIOR_ASSET_AND_MATERIAL_SPEC.md',
    },
    layers: bindingLayersOut,
  };

  const bindingCheck = validateInteriorBindingV1(bindingOut, { requireHashes: true, table });
  if (!bindingCheck.valid) {
    throw new Error(`Compiled interior_binding.v1 failed validation: ${bindingCheck.errors.join('; ')}`);
  }

  const manifestOut = {
    schemaVersion: INTERIOR_BINDING_SCHEMA_VERSION,
    bindingContractId: INTERIOR_BINDING_CONTRACT_ID,
    generator: 'scripts/export/surface-kit/compile-interior-kits.mjs',
    isolatedArray: true,
    forbidBaseLayerOverwrite: true,
    forbidFacadeLayerOverwrite: true,
    resolution,
    texelsPerVoxel: resolution / REQUIRED_GRID_SIZE,
    mipCount: compiled[0].baked.mipCount,
    diskMipLevels: writeMips ? Math.min(compiled[0].baked.mipCount - 1, maxDiskMipLevel) : 0,
    layerCount: INTERIOR_BINDING_LAYER_COUNT,
    footprintM: [REQUIRED_FOOTPRINT_M, REQUIRED_FOOTPRINT_M],
    voxelGrid: [REQUIRED_GRID_SIZE, REQUIRED_GRID_SIZE],
    voxelSizeM: REQUIRED_VOXEL_SIZE_M,
    textureArrays: {
      interior_albedo: {
        format: 'RGBA8',
        colorSpace: 'srgb',
        filter: 'nearest_mipmap_anisotropic',
        wrap: 'repeat',
        layers: manifestLayers.map((l) => l.textures.albedo.file),
      },
      interior_normal: {
        format: 'RGBA8',
        colorSpace: 'linear',
        filter: 'nearest_mipmap_anisotropic',
        wrap: 'repeat',
        layers: manifestLayers.map((l) => l.textures.normal.file),
      },
      interior_ormh: {
        format: 'RGBA8',
        colorSpace: 'linear',
        filter: 'nearest_mipmap_anisotropic',
        wrap: 'repeat',
        channels: { r: 'ao', g: 'roughness', b: 'specular_metal_wear', a: 'relative_height' },
        layers: manifestLayers.map((l) => l.textures.ormh.file),
      },
    },
    layers: manifestLayers,
  };

  const manifestJson = stableJson(manifestOut);
  const bindingJson = stableJson(bindingOut);
  files.set('interior_kit_array_manifest.json', Buffer.from(manifestJson, 'utf8'));

  if (check) {
    const errors = [];
    for (const [rel, expectedBuf] of files.entries()) {
      const absP = path.join(absOutDir, rel);
      try {
        const disk = await readFile(absP);
        if (!disk.equals(expectedBuf)) {
          errors.push(`Drift detected in ${rel}`);
        }
      } catch {
        errors.push(`Missing compiled file: ${rel}`);
      }
    }
    try {
      const diskBinding = await readFile(absBindingPath, 'utf8');
      if (diskBinding !== bindingJson) {
        errors.push(`Drift detected in ${bindingPath}`);
      }
    } catch {
      errors.push(`Missing binding file: ${bindingPath}`);
    }
    return { ok: errors.length === 0, errors, layerCount: compiled.length, resolution };
  }

  // Atomic staged write
  await mkdir(path.join(absOutDir, 'layers'), { recursive: true });
  if (writeMips) {
    await mkdir(path.join(absOutDir, 'mips'), { recursive: true });
  }
  const tmpDir = await mkdtemp(path.join(absOutDir, '.tmp_bake_'));
  try {
    await mkdir(path.join(tmpDir, 'layers'), { recursive: true });
    if (writeMips) await mkdir(path.join(tmpDir, 'mips'), { recursive: true });
    for (const [rel, buf] of files.entries()) {
      const dst = path.join(tmpDir, rel);
      await writeFile(dst, buf);
      if (rel.endsWith('.png')) {
        const hdr = decodePngHeader(buf);
        if (hdr.width <= 0 || hdr.height <= 0) {
          throw new Error(`Invalid PNG header for ${rel}`);
        }
      }
    }
    for (const rel of files.keys()) {
      await rename(path.join(tmpDir, rel), path.join(absOutDir, rel));
    }
    // Prune stale mips beyond maxDiskMipLevel
    if (writeMips) {
      const expectedMips = new Set([...files.keys()].filter((k) => k.startsWith('mips/')).map((k) => path.basename(k)));
      const existing = await readdir(path.join(absOutDir, 'mips'));
      for (const f of existing) {
        if (f.endsWith('.png') && !expectedMips.has(f)) {
          await rm(path.join(absOutDir, 'mips', f), { force: true });
        }
      }
    }
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }

  if (writeBinding) {
    await mkdir(path.dirname(absBindingPath), { recursive: true });
    await writeFile(absBindingPath, bindingJson, 'utf8');
  }

  const totalBytes = [...files.values()].reduce((acc, b) => acc + b.byteLength, 0);
  const manifestSha = createHash('sha256').update(manifestJson).digest('hex');
  const bindingSha = createHash('sha256').update(bindingJson).digest('hex');
  return {
    ok: true,
    layerCount: compiled.length,
    resolution,
    fileCount: files.size,
    totalBytes,
    manifestSha256: manifestSha,
    bindingSha256: bindingSha,
    layers: manifestLayers.map((l) => ({
      layerIndex: l.layerIndex,
      kitId: l.kitId,
      slotKind: l.slotKind,
      visualMetrics: l.visualMetrics,
    })),
  };
}

async function main() {
  const { values } = parseArgs({
    options: {
      resolution: { type: 'string', default: String(DEFAULT_INTERIOR_RESOLUTION) },
      'write-binding': { type: 'boolean', default: true },
      'no-mips': { type: 'boolean', default: false },
      'max-disk-mip': { type: 'string', default: '3' },
      check: { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
    },
  });
  const res = await compileInteriorKitsV1({
    resolution: Number(values.resolution),
    writeBinding: values['write-binding'],
    writeMips: !values['no-mips'],
    maxDiskMipLevel: Number(values['max-disk-mip']),
    check: values.check,
  });
  if (values.json) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    if (!res.ok) {
      console.error('Interior kit check failed:', res.errors);
      process.exit(1);
    }
    const mb = ((res.totalBytes ?? 0) / (1024 * 1024)).toFixed(2);
    console.log(
      `Compiled ${res.layerCount} interior PBR kits @ ${res.resolution}x${res.resolution}` +
      (res.totalBytes ? ` (${res.fileCount} files, ${mb} MB, manifestSha=${res.manifestSha256.slice(0, 12)})` : ' [check OK]')
    );
  }
  if (!res.ok) process.exit(1);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
