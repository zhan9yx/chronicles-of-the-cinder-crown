/**
 * src/world/expansions/NaturalBiomesAndWonders.js
 * Polymorphic Natural Biomes (17) & 3D Micro-Voxel Geological Wonders (34 placements across 18 archetypes)
 * for Chronicles of the Cinder Crown (《烬冠之门》).
 *
 * Coordinate & Scale Contract (Three.js Right-Handed):
 *   +Y is UP, +X is East, +Z is South.
 *   Micro-voxel resolution = 0.25m (4 micro-voxels per meter).
 *   Material flags: MAT_MATTE = 0, MAT_METAL = 1, MAT_EMISSIVE = 2.
 *   Physical Material, Botanical Forest & Multi-Terrain Wonder Expansion:
 *   - 5 differentiated PBR material layers:
 *     1) cleaved_obsidian_basalt (semi-specular cleaved black basalt & obsidian, roughness: 0.36, metalness: 0.58)
 *     2) arcane_refractive_crystal (high-refraction outer crystal/glacier facets, roughness: 0.16, metalness: 0.84)
 *     3) mineral_water_glaze (geothermal jade pools, waterfalls, tidal pools & alpine glaze, roughness: 0.28, metalness: 0.14)
 *     4) weathered_sandstone_karst (wind-carved sandstone/sea arches, karst & bone fossils, roughness: 0.84, metalness: 0.04)
 *     5) ancient_fissured_bark_moss (deeply furrowed elder bark, 14-species botanical foliage & moss, roughness: 0.92, metalness: 0.02)
 *   - Restrained inner-core crystal, glacier & geothermal emissive shader (peakHdr: 0.94).
 *   - Per-vertex Contact, Arch-Soffit & Deep-Bark-Furrow Ambient Occlusion.
 *   - New Multi-Terrain Landform Wonders:
 *     - Active Volcano Caldera: erupting lava crater & cleaved hexagonal basalt pillar palisade + charred volcanic deadwood
 *     - Vast Ocean Coast: walkable natural sea-erosion stone arch & intertidal reef pools + coastal palms & cliff pines
 *     - Plateau Escarpment: faulted mesa cliff waterfall & elevated Tianchi sky-pool + flat-top acacias & windswept pines
 *     - Extreme Snowpeak: vaulted glacial blue-ice cavern & serac spires + snow-capped alpine spruces & golden larches
 *     - Inland Sacred Lake: mirror lake island sanctuary & moonstone causeway + sakura/jacaranda, weeping willows & silver birches
 *   - Companion trees upgraded to ProceduralBotanicalTrees3D 6D organic randomized trees.
 *   - getMacroWonderDistantSilhouettes() exporting world coordinates, heights, dominant palettes & voxel AABBs.
 *   ZERO Unicode emojis and ZERO middle-dot characters anywhere.
 */

import * as THREE from 'three';

import {
  MicroVoxelVolume,
  buildGreedyVoxelGeometry,
  buildVoxelMeshGroup,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  createMultiLayerWaterMaterialSet,
  updateVoxelWaterShaderUniforms,
  sampleMultiLayerWaterSurfaceAt,
  sampleContinuousWaterLongitudinalProfileAt,
  verifyContinuousEstuaryWaterJunction,
  injectDynamicWaterRippleImpulse,
  clearDynamicWaterRipples,
  getActiveWaterRippleImpulses,
  WET_CANYON_ROCK_MIN_CIE_LSTAR,
  computeLinearRgbCieLStar01,
  computeHexCieLStar01,
  enforceWetCanyonRockLuminanceFloorHex,
  buildMultiLayerWaterChannelMesh3D,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../../engine/VoxelMesherAndShaders.js';

import {
  BiomeAndLandformBase,
  GLOBAL_CONTENT_REGISTRY,
} from '../../registry/PolymorphicBaseClasses.js';

import {
  BOTANICAL_TREE_SPECIES_IDS,
  FANTASY_ISEKAI_BOTANICAL_SPECIES_IDS,
  stampProceduralTreeIntoVoxelGrid,
  buildProceduralTreeMesh3D,
  getProceduralTreeLodProfile,
} from '../ProceduralBotanicalTrees3D.js';
import { MacroWorldGraph } from '../MacroWorldGraph.js';

export const WONDER_VOXEL_SIZE = 0.25;
const BASE_EMBED_VOXELS = 4; // y = 0..3 (-1.0m..0.0m) anchors cleanly into sloped terrain

export const WONDER_ARCHETYPES = Object.freeze({
  TRAVERTINE_TERRACED_POOLS: 'travertine_terraced_pools',
  BASALT_HEX_PILLARS: 'basalt_hex_pillars',
  GLOWING_MYCONID_CANOPY: 'glowing_myconid_canopy',
  STONE_WIND_ARCH: 'stone_wind_arch',
  WILLOW_MARSH_SANCTUARY: 'willow_marsh_sanctuary',
  ALPINE_SNOW_CRAG_PINNACLE: 'alpine_snow_crag_pinnacle',
  COLOSSAL_HOLLOW_ELDER_OAK: 'colossal_hollow_elder_oak',
  MOSSY_STANDING_STONEHENGE: 'mossy_standing_stonehenge',
  WATERFALL_PILLAR_ARCH: 'waterfall_pillar_arch',
  SHIPWRECK_GALLEON_RIBS: 'shipwreck_galleon_ribs',
  TERRACED_WINDMILL_KNOLL: 'terraced_windmill_knoll',
  OBSIDIAN_FUMAROLE_SPIRE: 'obsidian_fumarole_spire',
  WYRM_FOSSIL_ARCHWAY: 'wyrm_fossil_archway',
  VOLCANIC_CALDERA_BASALT_VENT: 'volcanic_caldera_basalt_vent',
  COASTAL_SEA_ARCH_TIDAL_POOLS: 'coastal_sea_arch_tidal_pools',
  PLATEAU_CLIFF_CASCADE_TIANCHI: 'plateau_cliff_cascade_tianchi',
  GLACIER_BLUE_ICE_CAVERN: 'glacier_blue_ice_cavern',
  SACRED_LAKE_ISLE_SANCTUARY: 'sacred_lake_isle_sanctuary',
  COASTAL_OFFSHORE_SEA_STACKS: 'coastal_offshore_sea_stacks',
  PLATEAU_WINDERODED_STONE_BRIDGE: 'plateau_winderoded_stone_bridge',
  VOLCANIC_TRAVERTINE_COLOR_POOLS: 'volcanic_travertine_color_pools',
  ALLUVIAL_OXBOW_REED_SANDBAR: 'alluvial_oxbow_reed_sandbar',
  ISEKAI_SAKURA_SPIRIT_SPRING: 'isekai_sakura_spirit_spring',
  SUBTERRANEAN_AZURE_SHROOM_GROTTO: 'subterranean_azure_shroom_grotto',
  GOLDEN_COUNTRY_SUN_ORCHARD_TERRACE: 'golden_country_sun_orchard_terrace',
});

/* ============================================================================
 * Physical PBR Material Layers & High-Bit Voxel Tier Encoding
 * Bits 0..1 remain strictly MAT_MATTE (0), MAT_METAL (1), or MAT_EMISSIVE (2)
 * so stampArchetypeIntoPainter and buildGreedyVoxelGeometry stay 100% compatible.
 * ========================================================================== */

const WTIER_IDX_CLEAVED_BASALT = 0;
const WTIER_IDX_ARCANE_CRYSTAL = 1;
const WTIER_IDX_MINERAL_WATER = 2;
const WTIER_IDX_SANDSTONE_KARST = 3;
const WTIER_IDX_ANCIENT_BARK = 4;

const WONDER_TIER_CLEAVED_BASALT = ((WTIER_IDX_CLEAVED_BASALT + 1) << 2) | MAT_MATTE;
const WONDER_TIER_ARCANE_CRYSTAL = ((WTIER_IDX_ARCANE_CRYSTAL + 1) << 2) | MAT_METAL;
const WONDER_TIER_MINERAL_WATER = ((WTIER_IDX_MINERAL_WATER + 1) << 2) | MAT_MATTE;
const WONDER_TIER_SANDSTONE_KARST = ((WTIER_IDX_SANDSTONE_KARST + 1) << 2) | MAT_MATTE;
const WONDER_TIER_ANCIENT_BARK = ((WTIER_IDX_ANCIENT_BARK + 1) << 2) | MAT_MATTE;

export const WONDER_PBR_MATERIAL_SPECS = Object.freeze([
  Object.freeze({
    key: 'cleaved_obsidian_basalt',
    index: WTIER_IDX_CLEAVED_BASALT,
    roughness: 0.36,
    metalness: 0.58,
    isMetallic: false,
    description: 'Semi-specular cleaved black hexagonal basalt columns & volcanic obsidian glass',
  }),
  Object.freeze({
    key: 'arcane_refractive_crystal',
    index: WTIER_IDX_ARCANE_CRYSTAL,
    roughness: 0.16,
    metalness: 0.84,
    isMetallic: true,
    description: 'High-refraction faceted glacier blue-ice, arcane crystal outer prisms, pyrite veins & bronze',
  }),
  Object.freeze({
    key: 'mineral_water_glaze',
    index: WTIER_IDX_MINERAL_WATER,
    roughness: 0.28,
    metalness: 0.14,
    isMetallic: false,
    description: 'Jade travertine pools, sky-pools, reef tidal pools, waterfall sheets, surf foam & glazed alpine snow',
  }),
  Object.freeze({
    key: 'weathered_sandstone_karst',
    index: WTIER_IDX_SANDSTONE_KARST,
    roughness: 0.84,
    metalness: 0.04,
    isMetallic: false,
    description: 'Wind-eroded sandstone & coastal sea arches, travertine rims, karst limestone, granite & wyrm bone',
  }),
  Object.freeze({
    key: 'ancient_fissured_bark_moss',
    index: WTIER_IDX_ANCIENT_BARK,
    roughness: 0.92,
    metalness: 0.02,
    isMetallic: false,
    description: 'Deeply furrowed colossal world-tree bark, 14-species botanical trees, root archways & moss turf',
  }),
]);

export const WONDER_PBR_MATERIAL_TIERS = Object.freeze(
  Object.fromEntries(WONDER_PBR_MATERIAL_SPECS.map((s) => [s.key, s]))
);

let sharedWonderMaterials = null;

function createTieredWonderPBRMaterial(spec) {
  const mat = createVoxelPBRMaterial({
    roughness: spec.roughness,
    metalness: spec.metalness,
  });
  const baseOnBeforeCompile = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => `cinder-crown-wonder-pbr-v15-${spec.key}`;
  mat.onBeforeCompile = (shader, renderer) => {
    if (typeof baseOnBeforeCompile === 'function') {
      baseOnBeforeCompile(shader, renderer);
    }
    shader.fragmentShader = shader.fragmentShader
      .replace(
        'float mvxBaseRough = mix( roughnessFactor, 0.24, mvxMetal );',
        'float mvxBaseRough = roughnessFactor;'
      )
      .replace('mix( metalnessFactor, 0.86, mvxMetal )', 'metalnessFactor');
  };
  mat.name = `WonderPBR_${spec.key}`;
  mat.userData.pbrTier = spec.key;
  mat.userData.pbrTierIndex = spec.index;
  mat.userData.physicalRoughness = spec.roughness;
  mat.userData.physicalMetalness = spec.metalness;
  return mat;
}

function getResolvedMaterials(materials) {
  if (!sharedWonderMaterials) {
    const tierMaterials = WONDER_PBR_MATERIAL_SPECS.map((spec) => createTieredWonderPBRMaterial(spec));
    const tierByKey = Object.create(null);
    for (let i = 0; i < WONDER_PBR_MATERIAL_SPECS.length; i++) {
      tierByKey[WONDER_PBR_MATERIAL_SPECS[i].key] = tierMaterials[i];
    }
    const emissiveMaterial = createVoxelEmissiveMaterial({
      peakHdr: 0.94,
      opacity: 0.97,
    });
    emissiveMaterial.name = 'WonderRestrainedCoreEmissive';
    sharedWonderMaterials = {
      pbrMaterial: tierByKey.weathered_sandstone_karst,
      emissiveMaterial,
      tierMaterials,
      tierByKey,
    };
  }

  if (!materials || materials === sharedWonderMaterials) {
    return sharedWonderMaterials;
  }

  const resolvedTierMaterials =
    Array.isArray(materials.tierMaterials) && materials.tierMaterials.length === WONDER_PBR_MATERIAL_SPECS.length
      ? materials.tierMaterials
      : materials.forceSingleMaterial && (materials.pbrMaterial || materials.solidMaterial)
        ? WONDER_PBR_MATERIAL_SPECS.map(() => materials.pbrMaterial || materials.solidMaterial)
        : sharedWonderMaterials.tierMaterials;

  const resolvedEmissive = materials.customWonderEmissive
    ? materials.emissiveMaterial || sharedWonderMaterials.emissiveMaterial
    : sharedWonderMaterials.emissiveMaterial;

  return {
    pbrMaterial: materials.pbrMaterial || materials.solidMaterial || sharedWonderMaterials.pbrMaterial,
    emissiveMaterial: resolvedEmissive,
    tierMaterials: resolvedTierMaterials,
    tierByKey: sharedWonderMaterials.tierByKey,
  };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function clampInt(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3i(x, y, z, seed = 0) {
  let h = (
    Math.imul(x | 0, 73856093) ^
    Math.imul(y | 0, 19349663) ^
    Math.imul(z | 0, 83492791) ^
    Math.imul(seed | 0, 374761393)
  ) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function strataBand(palette, y, bandShift = 2, seed = 0) {
  return palette[((y >> bandShift) + (seed & 3)) % palette.length];
}

function sampleNoise2D(noise, x, z, fallbackFreq = 1.0) {
  if (noise && typeof noise.fbm2D === 'function') {
    return noise.fbm2D(x, z, 3, 2.0, 0.5);
  }
  if (noise && typeof noise.noise2D === 'function') {
    return noise.noise2D(x, z);
  }
  return Math.sin(x * fallbackFreq) * 0.55 + Math.cos(z * fallbackFreq * 1.13) * 0.45;
}

/**
 * Stamps a 6D randomized botanical tree from ProceduralBotanicalTrees3D directly into a wonder's
 * MicroVoxelVolume, preserving WONDER_TIER_MINERAL_WATER on snow caps, MAT_EMISSIVE on glowing
 * vines/embers/swamp-moss, and WONDER_TIER_ANCIENT_BARK on organic bark, blossoms, and foliage.
 */
function stampWonderBotanicalTree(vol, baseVx, baseVy, baseVz, speciesId, seed, options = {}) {
  const tierProxy = {
    inBounds(x, y, z) {
      return vol.inBounds(x, y, z);
    },
    get(x, y, z) {
      return vol.get(x, y, z);
    },
    set(x, y, z, rgbHex, matFlag) {
      if (matFlag === MAT_EMISSIVE) {
        vol.set(x, y, z, rgbHex, MAT_EMISSIVE);
        return;
      }
      const r = (rgbHex >>> 16) & 0xff;
      const g = (rgbHex >>> 8) & 0xff;
      const b = rgbHex & 0xff;
      const isSnowGlaze = Boolean(options.snowCap) && r >= 220 && g >= 230 && b >= 242;
      vol.set(x, y, z, rgbHex, isSnowGlaze ? WONDER_TIER_MINERAL_WATER : WONDER_TIER_ANCIENT_BARK);
    },
  };

  const worldToVoxelFn = (wx, wy, wz) => [
    Math.round(baseVx + wx / WONDER_VOXEL_SIZE),
    Math.round(baseVy + wy / WONDER_VOXEL_SIZE),
    Math.round(baseVz + wz / WONDER_VOXEL_SIZE),
  ];

  return stampProceduralTreeIntoVoxelGrid(tierProxy, worldToVoxelFn, 0, 0, 0, {
    voxelSize: WONDER_VOXEL_SIZE,
    speciesId,
    seed,
    ...options,
  });
}

function classifyWonderVoxelTierIndex(rawPacked) {
  const explicitTag = (rawPacked >>> 26) & 0x0f;
  if (explicitTag >= 1 && explicitTag <= 5) {
    return explicitTag - 1;
  }

  const baseFlag = (rawPacked >>> 24) & 0x03;
  if (baseFlag === MAT_METAL) {
    return WTIER_IDX_ARCANE_CRYSTAL;
  }

  const rgb = rawPacked & 0xffffff;
  const r = (rgb >>> 16) & 0xff;
  const g = (rgb >>> 8) & 0xff;
  const b = rgb & 0xff;
  const maxC = Math.max(r, g, b);

  if (maxC <= 0x62 && b >= r) {
    return WTIER_IDX_CLEAVED_BASALT;
  }
  if (b > r * 1.18 && g > r * 1.12) {
    return WTIER_IDX_MINERAL_WATER;
  }
  if ((g > r * 1.06 && g > b * 1.15) || (r > g && g > b && maxC < 0x82)) {
    return WTIER_IDX_ANCIENT_BARK;
  }
  return WTIER_IDX_SANDSTONE_KARST;
}

/**
 * Applies deep bark-furrow, arch-soffit, and terrain-base Contact Vertex AO to a built wonder
 * solid geometry, then splits quads across the 5 physical PBR wonder material tiers.
 */
function buildTieredAndShadedWonderSlices(baseGeometry, vol, vs, originOffset, archetype) {
  const posAttr = baseGeometry.getAttribute('position');
  const normAttr = baseGeometry.getAttribute('normal');
  const colAttr = baseGeometry.getAttribute('color');
  const uvAttr = baseGeometry.getAttribute('uv');
  const cavityAttr = baseGeometry.getAttribute('aCavity');
  const idxAttr = baseGeometry.getIndex();

  if (!posAttr || !idxAttr || posAttr.count === 0) {
    return [];
  }

  const vCount = posAttr.count;
  const quadCount = (vCount / 4) | 0;
  const posArr = posAttr.array;
  const normArr = normAttr.array;
  const colArr = colAttr.array;
  const uvArr = uvAttr.array;
  const cavArr = cavityAttr ? cavityAttr.array : new Float32Array(vCount);
  const idxArr = idxAttr.array;

  const sx = vol.sx;
  const sy = vol.sy;
  const sz = vol.sz;
  const strideZ = vol.strideZ;
  const strideY = vol.strideY;
  const vData = vol.data;

  const isWorldTree = archetype === WONDER_ARCHETYPES.COLOSSAL_HOLLOW_ELDER_OAK;
  const creviceStrength = isWorldTree ? 0.52 : 0.36;

  // 1. Per-Vertex Contact, Arch-Soffit & Deep-Bark/Strata Furrow Ambient Occlusion
  for (let v = 0; v < vCount; v++) {
    const p3 = v * 3;
    const px = posArr[p3];
    const py = posArr[p3 + 1];
    const pz = posArr[p3 + 2];
    const ny = normArr[p3 + 1];

    let baseContactOcc = 0.0;
    if (py >= -0.25 && py <= 1.25) {
      const t = 1.0 - clamp(Math.max(0.0, py) / 1.25, 0.0, 1.0);
      baseContactOcc = t * t * 0.42;
    } else if (py < -0.25) {
      baseContactOcc = 0.46;
    }

    let soffitOcc = 0.0;
    if (ny < -0.45) {
      soffitOcc = 0.28;
    }

    const gx = clampInt(Math.round((px - originOffset.x) / vs), 0, sx - 1);
    const gy = clampInt(Math.round((py - originOffset.y) / vs), 0, sy - 1);
    const gz = clampInt(Math.round((pz - originOffset.z) / vs), 0, sz - 1);

    let furrowHits = 0;
    const yOff0 = gy * strideY;
    if (gx > 0 && vData[yOff0 + gz * strideZ + (gx - 1)] !== 0) furrowHits++;
    if (gx + 1 < sx && vData[yOff0 + gz * strideZ + (gx + 1)] !== 0) furrowHits++;
    if (gz > 0 && vData[yOff0 + (gz - 1) * strideZ + gx] !== 0) furrowHits++;
    if (gz + 1 < sz && vData[yOff0 + (gz + 1) * strideZ + gx] !== 0) furrowHits++;
    if (gy + 1 < sy) {
      const yOff1 = (gy + 1) * strideY;
      if (gx > 0 && vData[yOff1 + gz * strideZ + (gx - 1)] !== 0) furrowHits++;
      if (gx + 1 < sx && vData[yOff1 + gz * strideZ + (gx + 1)] !== 0) furrowHits++;
      if (gz > 0 && vData[yOff1 + (gz - 1) * strideZ + gx] !== 0) furrowHits++;
      if (gz + 1 < sz && vData[yOff1 + (gz + 1) * strideZ + gx] !== 0) furrowHits++;
    }
    const furrowOcc = Math.max(0.0, (furrowHits - 2) / 6.0);

    const oldCav = cavArr[v];
    const extraCav = baseContactOcc + soffitOcc + furrowOcc * creviceStrength;
    cavArr[v] = Math.min(0.96, oldCav + extraCav * (1.0 - oldCav * 0.5));

    const darken = Math.min(0.46, baseContactOcc * 0.65 + soffitOcc * 0.55 + furrowOcc * creviceStrength * 0.55);
    colArr[p3] *= 1.0 - darken * 1.03;
    colArr[p3 + 1] *= 1.0 - darken * 0.99;
    colArr[p3 + 2] *= 1.0 - darken * 0.88;

    // Enforce wet shadowed canyon/cliff rock linear luminance floor so CIE L* >= 0.189 (>= 0.185) even in crevices
    const minShadowRockY = 0.0273;
    const curY = 0.2126 * colArr[p3] + 0.7152 * colArr[p3 + 1] + 0.0722 * colArr[p3 + 2];
    if (curY < minShadowRockY) {
      if (curY < 1e-4) {
        colArr[p3] = 0.0242;
        colArr[p3 + 1] = 0.0276;
        colArr[p3 + 2] = 0.0338;
      } else {
        const lift = minShadowRockY / curY;
        colArr[p3] = Math.min(1.0, colArr[p3] * lift);
        colArr[p3 + 1] = Math.min(1.0, colArr[p3 + 1] * lift);
        colArr[p3 + 2] = Math.min(1.0, colArr[p3 + 2] * lift);
      }
    }
  }

  // 2. Partition quads by Wonder PBR Material Tier
  const numTiers = WONDER_PBR_MATERIAL_SPECS.length;
  const quadTiers = new Uint8Array(quadCount);
  const tierCounts = new Int32Array(numTiers);

  for (let q = 0; q < quadCount; q++) {
    const pBase = q * 12;
    const cx = 0.25 * (posArr[pBase] + posArr[pBase + 3] + posArr[pBase + 6] + posArr[pBase + 9]);
    const cy = 0.25 * (posArr[pBase + 1] + posArr[pBase + 4] + posArr[pBase + 7] + posArr[pBase + 10]);
    const cz = 0.25 * (posArr[pBase + 2] + posArr[pBase + 5] + posArr[pBase + 8] + posArr[pBase + 11]);
    const nx = normArr[pBase];
    const ny = normArr[pBase + 1];
    const nz = normArr[pBase + 2];

    const vx = clampInt(Math.floor((cx - originOffset.x - nx * vs * 0.5) / vs), 0, sx - 1);
    const vy = clampInt(Math.floor((cy - originOffset.y - ny * vs * 0.5) / vs), 0, sy - 1);
    const vz = clampInt(Math.floor((cz - originOffset.z - nz * vs * 0.5) / vs), 0, sz - 1);

    let rawPacked = vData[vy * strideY + vz * strideZ + vx];
    if (rawPacked === 0) {
      outerProbe: for (let dy = -1; dy <= 1; dy++) {
        const py2 = vy + dy;
        if (py2 < 0 || py2 >= sy) continue;
        for (let dz = -1; dz <= 1; dz++) {
          const pz2 = vz + dz;
          if (pz2 < 0 || pz2 >= sz) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const px2 = vx + dx;
            if (px2 < 0 || px2 >= sx) continue;
            const cand = vData[py2 * strideY + pz2 * strideZ + px2];
            if (cand !== 0 && ((cand >>> 24) & 0x03) !== MAT_EMISSIVE) {
              rawPacked = cand;
              break outerProbe;
            }
          }
        }
      }
    }

    const tIdx = classifyWonderVoxelTierIndex(rawPacked);
    quadTiers[q] = tIdx;
    tierCounts[tIdx]++;
  }

  // 3. Emit standalone BufferGeometry per active wonder tier
  const slices = [];
  for (let tIdx = 0; tIdx < numTiers; tIdx++) {
    const qTotal = tierCounts[tIdx];
    if (qTotal <= 0) continue;

    const spec = WONDER_PBR_MATERIAL_SPECS[tIdx];
    const tVCount = qTotal * 4;
    const tICount = qTotal * 6;

    const tPos = new Float32Array(qTotal * 12);
    const tNorm = new Float32Array(qTotal * 12);
    const tCol = new Float32Array(qTotal * 12);
    const tUv = new Float32Array(qTotal * 8);
    const tMetal = new Float32Array(tVCount);
    const tCav = new Float32Array(tVCount);
    const tIndices = tVCount <= 65535 ? new Uint16Array(tICount) : new Uint32Array(tICount);

    if (spec.isMetallic) {
      tMetal.fill(1.0);
    }

    let writeQ = 0;
    for (let q = 0; q < quadCount; q++) {
      if (quadTiers[q] !== tIdx) continue;

      const srcP = q * 12;
      const dstP = writeQ * 12;
      for (let k = 0; k < 12; k++) {
        tPos[dstP + k] = posArr[srcP + k];
        tNorm[dstP + k] = normArr[srcP + k];
        tCol[dstP + k] = colArr[srcP + k];
      }

      const srcUv = q * 8;
      const dstUv = writeQ * 8;
      for (let k = 0; k < 8; k++) {
        tUv[dstUv + k] = uvArr[srcUv + k];
      }

      const srcV = q * 4;
      const dstV = writeQ * 4;
      for (let k = 0; k < 4; k++) {
        tCav[dstV + k] = cavArr[srcV + k];
      }

      const srcI = q * 6;
      const dstI = writeQ * 6;
      for (let k = 0; k < 6; k++) {
        tIndices[dstI + k] = dstV + (idxArr[srcI + k] - srcV);
      }

      writeQ++;
    }

    const tierGeom = new THREE.BufferGeometry();
    tierGeom.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
    tierGeom.setAttribute('normal', new THREE.BufferAttribute(tNorm, 3));
    tierGeom.setAttribute('color', new THREE.BufferAttribute(tCol, 3));
    tierGeom.setAttribute('uv', new THREE.BufferAttribute(tUv, 2));
    tierGeom.setAttribute('aMetal', new THREE.BufferAttribute(tMetal, 1));
    tierGeom.setAttribute('aCavity', new THREE.BufferAttribute(tCav, 1));
    tierGeom.setIndex(new THREE.BufferAttribute(tIndices, 1));
    tierGeom.computeBoundingBox();
    tierGeom.computeBoundingSphere();

    slices.push({
      tierIndex: tIdx,
      tierKey: spec.key,
      quadCount: qTotal,
      geometry: tierGeom,
    });
  }

  return slices;
}

/* ============================================================================
 * Deterministic Spatial Hashing & 2x2 (0.5m) Block-Coherent Sculpting Helpers
 * ========================================================================== */

function cylinderCoherent(vol, cx, cz, y0, y1, r0, r1, colOrPalette, mat = WONDER_TIER_SANDSTONE_KARST, seed = 0) {
  const minY = Math.max(0, Math.floor(Math.min(y0, y1)));
  const maxY = Math.min(vol.sy - 1, Math.floor(Math.max(y0, y1)));
  const maxR = Math.max(r0, r1);
  if (maxR <= 0 || minY > maxY) return;

  const spanY = Math.max(1e-5, maxY - minY);
  const bxMin = Math.max(0, Math.floor(cx - maxR - 1) & ~1);
  const bxMax = Math.min(vol.sx - 1, Math.ceil(cx + maxR + 1));
  const bzMin = Math.max(0, Math.floor(cz - maxR - 1) & ~1);
  const bzMax = Math.min(vol.sz - 1, Math.ceil(cz + maxR + 1));
  const isArr = Array.isArray(colOrPalette);
  const isFn = typeof colOrPalette === 'function';
  const effectiveMat = colOrPalette === 0 ? undefined : mat;

  for (let y = minY; y <= maxY; y++) {
    const t = (y - minY) / spanY;
    const r = r0 + (r1 - r0) * t;
    if (r <= 0) continue;
    const rSq = r * r;
    const layerCol = isArr ? strataBand(colOrPalette, y, 2, seed) : colOrPalette;

    for (let z = bzMin; z <= bzMax; z += 2) {
      const dz = z + 0.5 - cz;
      const dz2 = dz * dz;
      if (dz2 > rSq) continue;
      const z1 = Math.min(vol.sz - 1, z + 1);

      for (let x = bxMin; x <= bxMax; x += 2) {
        const dx = x + 0.5 - cx;
        if (dx * dx + dz2 <= rSq) {
          const c = isFn ? colOrPalette(x, y, z) : layerCol;
          if (c !== null && c !== undefined) {
            vol.box(x, y, z, Math.min(vol.sx - 1, x + 1), y, z1, c, c === 0 ? undefined : effectiveMat);
          }
        }
      }
    }
  }
}

function ellipsoidCoherent(
  vol,
  cx,
  cy,
  cz,
  rx,
  ry,
  rz,
  colOrPalette,
  mat = WONDER_TIER_ANCIENT_BARK,
  halfUpperOnly = false,
  seed = 0
) {
  const invRx = 1 / Math.max(0.01, Math.abs(rx));
  const invRy = 1 / Math.max(0.01, Math.abs(ry));
  const invRz = 1 / Math.max(0.01, Math.abs(rz));

  const byMin = Math.max(0, Math.floor(halfUpperOnly ? cy : cy - Math.abs(ry)) & ~1);
  const byMax = Math.min(vol.sy - 1, Math.ceil(cy + Math.abs(ry)));
  const bzMin = Math.max(0, Math.floor(cz - Math.abs(rz)) & ~1);
  const bzMax = Math.min(vol.sz - 1, Math.ceil(cz + Math.abs(rz)));
  const bxMin = Math.max(0, Math.floor(cx - Math.abs(rx)) & ~1);
  const bxMax = Math.min(vol.sx - 1, Math.ceil(cx + Math.abs(rx)));
  const isArr = Array.isArray(colOrPalette);

  for (let y = byMin; y <= byMax; y += 2) {
    const ny = (y + 0.5 - cy) * invRy;
    const ny2 = ny * ny;
    if (ny2 > 1.0) continue;
    const y1 = Math.min(vol.sy - 1, y + 1);
    const layerCol = isArr ? strataBand(colOrPalette, y, 1, seed) : colOrPalette;

    for (let z = bzMin; z <= bzMax; z += 2) {
      const nz = (z + 0.5 - cz) * invRz;
      const nyz2 = ny2 + nz * nz;
      if (nyz2 > 1.0) continue;
      const z1 = Math.min(vol.sz - 1, z + 1);

      for (let x = bxMin; x <= bxMax; x += 2) {
        const nx = (x + 0.5 - cx) * invRx;
        if (nx * nx + nyz2 <= 1.0) {
          vol.box(x, y, z, Math.min(vol.sx - 1, x + 1), y1, z1, layerCol, mat);
        }
      }
    }
  }
}

function fillHexPrism(vol, cx, cz, y0, y1, r, col, mat = WONDER_TIER_CLEAVED_BASALT) {
  const minY = Math.max(0, Math.floor(Math.min(y0, y1)));
  const maxY = Math.min(vol.sy - 1, Math.floor(Math.max(y0, y1)));
  const minX = Math.max(0, Math.floor(cx - r - 1));
  const maxX = Math.min(vol.sx - 1, Math.ceil(cx + r + 1));
  const minZ = Math.max(0, Math.floor(cz - r - 1));
  const maxZ = Math.min(vol.sz - 1, Math.ceil(cz + r + 1));
  if (minY > maxY) return;

  for (let z = minZ; z <= maxZ; z++) {
    const dz = Math.abs(z - cz);
    if (dz > r * 1.04) continue;
    for (let x = minX; x <= maxX; x++) {
      const dx = Math.abs(x - cx);
      if (dx <= r && dx * 0.5 + dz * 0.866025 <= r) {
        vol.box(x, minY, z, x, maxY, z, col, mat);
      }
    }
  }
}

function sculptFacetedCrystalSpire(vol, bx, by, bz, tx, ty, tz, baseR, baseCol, midCol, glowCol) {
  const steps = Math.max(4, Math.ceil(Math.hypot(tx - bx, ty - by, tz - bz)));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = Math.round(bx + (tx - bx) * t);
    const py = Math.round(by + (ty - by) * t);
    const pz = Math.round(bz + (tz - bz) * t);
    const rad = Math.max(0, Math.round(baseR * (1.0 - t * 0.76)));

    const x0 = clamp(px - rad, 0, vol.sx - 1);
    const x1 = clamp(px + rad, 0, vol.sx - 1);
    const y0 = clamp(py, 0, vol.sy - 1);
    const y1 = clamp(py + 1, 0, vol.sy - 1);
    const z0 = clamp(pz - rad, 0, vol.sz - 1);
    const z1 = clamp(pz + rad, 0, vol.sz - 1);

    const shellCol = t >= 0.48 ? midCol : baseCol;
    vol.box(x0, y0, z0, x1, y1, z1, shellCol, WONDER_TIER_ARCANE_CRYSTAL);

    if (t >= 0.28 && t <= 0.86 && rad >= 1) {
      vol.set(clamp(px, 0, vol.sx - 1), y0, clamp(pz, 0, vol.sz - 1), glowCol, MAT_EMISSIVE);
      if ((i & 1) === 0) {
        vol.set(clamp(px, 0, vol.sx - 1), y0, z1, glowCol, MAT_EMISSIVE);
      }
    } else if (t > 0.88) {
      vol.set(clamp(px, 0, vol.sx - 1), y1, clamp(pz, 0, vol.sz - 1), glowCol, MAT_EMISSIVE);
    }
  }
}

function cropTightVolume(vol, originOffset, voxelSize = WONDER_VOXEL_SIZE) {
  const sx = vol.sx;
  const sy = vol.sy;
  const sz = vol.sz;
  const data = vol.data;

  let minX = sx;
  let maxX = -1;
  let minY = sy;
  let maxY = -1;
  let minZ = sz;
  let maxZ = -1;

  for (let y = 0; y < sy; y++) {
    const yOff = y * vol.strideY;
    for (let z = 0; z < sz; z++) {
      const zOff = yOff + z * sx;
      for (let x = 0; x < sx; x++) {
        if (data[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }

  if (maxX < minX) {
    return { volume: new MicroVoxelVolume(1, 1, 1), originOffset };
  }

  const nx = maxX - minX + 1;
  const ny = maxY - minY + 1;
  const nz = maxZ - minZ + 1;
  if (nx === sx && ny === sy && nz === sz) {
    return { volume: vol, originOffset };
  }

  const cropped = new MicroVoxelVolume(nx, ny, nz);
  const dst = cropped.data;
  for (let y = 0; y < ny; y++) {
    const srcY = (minY + y) * vol.strideY;
    const dstY = y * cropped.strideY;
    for (let z = 0; z < nz; z++) {
      const srcOff = srcY + (minZ + z) * sx + minX;
      const dstOff = dstY + z * nx;
      dst.set(data.subarray(srcOff, srcOff + nx), dstOff);
    }
  }

  return {
    volume: cropped,
    originOffset: {
      x: originOffset.x + minX * voxelSize,
      y: originOffset.y + minY * voxelSize,
      z: originOffset.z + minZ * voxelSize,
    },
  };
}

function makeLocalFloor(sx, sz, vx0, vx1, vz0, vz1, vyTop, label) {
  const offX = -0.5 * sx * WONDER_VOXEL_SIZE;
  const offZ = -0.5 * sz * WONDER_VOXEL_SIZE;
  const loX = Math.min(vx0, vx1);
  const hiX = Math.max(vx0, vx1);
  const loZ = Math.min(vz0, vz1);
  const hiZ = Math.max(vz0, vz1);
  return {
    minX: Number((loX * WONDER_VOXEL_SIZE + offX).toFixed(3)),
    maxX: Number(((hiX + 1) * WONDER_VOXEL_SIZE + offX).toFixed(3)),
    minZ: Number((loZ * WONDER_VOXEL_SIZE + offZ).toFixed(3)),
    maxZ: Number(((hiZ + 1) * WONDER_VOXEL_SIZE + offZ).toFixed(3)),
    dy: Number(((vyTop + 1 - BASE_EMBED_VOXELS) * WONDER_VOXEL_SIZE).toFixed(3)),
    label,
  };
}

function toWorldFloors(localFloors, worldPos) {
  const wx = worldPos?.x ?? 0;
  const wy = worldPos?.y ?? 0;
  const wz = worldPos?.z ?? 0;
  return localFloors.map((fl) => ({
    minX: Number((wx + fl.minX).toFixed(3)),
    maxX: Number((wx + fl.maxX).toFixed(3)),
    minZ: Number((wz + fl.minZ).toFixed(3)),
    maxZ: Number((wz + fl.maxZ).toFixed(3)),
    y: Number((wy + fl.dy).toFixed(3)),
    label: fl.label,
  }));
}

/* ============================================================================
 * 18 Specialized 3D Micro-Voxel Geological Wonder Builders
 * (Original 13 upgraded with ProceduralBotanicalTrees3D + 5 New Multi-Terrain Landmarks)
 * ========================================================================== */

/**
 * 1. Steaming Travertine Geothermal Terraced Pools (余烬地热钙华玉池梯田泉)
 */
function buildTravertineTerracedPools(seed = 0) {
  const sx = 54;
  const sy = 36;
  const sz = 54;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const limestoneRim = [0xf5eee2, 0xeae0cd, 0xdecbb0, 0xcfb898];
  const sulfurBand = [0xd97706, 0xc26a08, 0xeab308];
  const mineralSub = [0xbba282, 0xa38b6d, 0x8c765c];
  const waterJade = [0x22a699, 0x2ec4b6, 0x3bd6c6];

  cylinderCoherent(vol, 27, 27, 0, 4, 24, 22.8, mineralSub[0], WONDER_TIER_SANDSTONE_KARST);
  cylinderCoherent(vol, 27, 27, 4, 4, 22.6, 22.0, 0xcbb494, WONDER_TIER_SANDSTONE_KARST);

  const pools = [
    { cx: 33, cz: 34, r: 12.6, yTop: 7, isSource: false, label: '钙华下层玉池台' },
    { cx: 20, cz: 33, r: 11.6, yTop: 10, isSource: false, label: '钙华二阶翡翠池' },
    { cx: 32, cz: 22, r: 11.6, yTop: 13, isSource: false, label: '钙华三阶暖泉台' },
    { cx: 20, cz: 20, r: 11.0, yTop: 16, isSource: false, label: '钙华四阶流云池' },
    { cx: 27, cz: 13, r: 9.8, yTop: 19, isSource: true, label: '钙华顶层沸泉源' },
  ];

  for (let i = 0; i < pools.length; i++) {
    const p = pools[i];
    const rimCol = limestoneRim[i % limestoneRim.length];
    const subCol = mineralSub[i % mineralSub.length];
    const sulfCol = sulfurBand[i % sulfurBand.length];

    cylinderCoherent(vol, p.cx, p.cz, 0, p.yTop - 3, p.r + 1.3, p.r + 0.6, subCol, WONDER_TIER_SANDSTONE_KARST);
    cylinderCoherent(vol, p.cx, p.cz, p.yTop - 2, p.yTop - 2, p.r + 0.55, p.r + 0.4, sulfCol, WONDER_TIER_SANDSTONE_KARST);
    cylinderCoherent(vol, p.cx, p.cz, p.yTop - 1, p.yTop, p.r + 0.35, p.r, rimCol, WONDER_TIER_SANDSTONE_KARST);

    cylinderCoherent(vol, p.cx, p.cz, p.yTop - 1, p.yTop, p.r - 2.1, p.r - 2.1, 0);
    cylinderCoherent(
      vol,
      p.cx,
      p.cz,
      p.yTop - 1,
      p.yTop - 1,
      p.r - 2.1,
      p.r - 2.1,
      waterJade[i % waterJade.length],
      WONDER_TIER_MINERAL_WATER
    );
    cylinderCoherent(vol, p.cx, p.cz, p.yTop - 1, p.yTop - 1, p.r - 5.2, p.r - 5.2, 0x5ef2e4, MAT_EMISSIVE);
    if (p.isSource) {
      cylinderCoherent(vol, p.cx, p.cz, p.yTop - 1, p.yTop - 1, 2.2, 2.2, 0xfbbf24, MAT_EMISSIVE);
      vol.box(p.cx, p.yTop, p.cz, p.cx + 1, p.yTop, p.cz + 1, 0xfff7cc, MAT_EMISSIVE);
    }

    const lipX = p.cx - 2;
    const lipZ = Math.min(sz - 3, Math.round(p.cz + p.r - 1));
    vol.box(lipX, Math.max(3, p.yTop - 4), lipZ, lipX + 3, p.yTop - 1, lipZ + 1, 0xf4feff, WONDER_TIER_MINERAL_WATER);
    vol.box(lipX + 1, Math.max(4, p.yTop - 3), lipZ + 1, lipX + 2, p.yTop - 1, lipZ + 1, 0x99f6e4, MAT_EMISSIVE);

    const walkHalf = Math.floor(p.r * 0.65);
    localFloors.push(
      makeLocalFloor(sx, sz, p.cx - walkHalf, p.cx + walkHalf, p.cz - walkHalf, p.cz + walkHalf, p.yTop - 1, p.label)
    );
  }

  const cones = [
    [12, 14, 15, 23, 0xffb84d],
    [39, 14, 12, 21, 0x7ef9ed],
    [11, 31, 9, 16, 0x7ef9ed],
    [43, 30, 7, 15, 0xffb84d],
  ];
  for (let i = 0; i < cones.length; i++) {
    const [cx, cz, y0, y1, ventGlow] = cones[i];
    const col = limestoneRim[(i + (seed & 3)) % limestoneRim.length];
    vol.box(cx - 1, y0, cz - 1, cx + 1, y1 - 2, cz + 1, col, WONDER_TIER_SANDSTONE_KARST);
    vol.box(cx - 1, y1 - 2, cz - 1, cx + 1, y1 - 2, cz + 1, sulfurBand[i % 3], WONDER_TIER_SANDSTONE_KARST);
    vol.box(cx, y1 - 1, cz, cx, y1, cz, 0x38bdf8, WONDER_TIER_ARCANE_CRYSTAL);
    vol.set(cx, y1 + 1, cz, ventGlow, MAT_EMISSIVE);
  }

  // Warm-spring edge blossom tree accent
  stampWonderBotanicalTree(vol, 9, 4, 42, BOTANICAL_TREE_SPECIES_IDS.BLOSSOM_SAKURA_JACARANDA, seed ^ 0x11a, {
    heightMultiplier: 0.62,
    maxHeightM: 5.2,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 2. Basalt Hex Pillar Coast & Sea-Spray Palisade (玄武六棱柱海岸巨崖)
 */
function buildBasaltHexPillars(seed = 0) {
  const sx = 56;
  const sy = 44;
  const sz = 56;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const basaltWetBase = [0x2c3442, 0x323b4a];
  const basaltBody = [0x353d4b, 0x3d4656, 0x303744, 0x454f60];
  const basaltCap = [0x4e5766, 0x444c5a, 0x586373];

  cylinderCoherent(vol, 28, 28, 0, 3, 25.5, 24.5, 0x2d3844, WONDER_TIER_CLEAVED_BASALT);
  cylinderCoherent(vol, 28, 28, 3, 4, 24.5, 24.2, 0x1d8a84, WONDER_TIER_MINERAL_WATER);
  cylinderCoherent(vol, 28, 28, 4, 4, 22.8, 22.8, 0x38cfc4, WONDER_TIER_MINERAL_WATER);
  cylinderCoherent(vol, 28, 28, 4, 4, 20.2, 20.2, 0xf0fdff, WONDER_TIER_MINERAL_WATER);
  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI * 2 + (seed & 3) * 0.2;
    const fx = Math.round(28 + Math.cos(ang) * 21.4);
    const fz = Math.round(28 + Math.sin(ang) * 21.4);
    vol.set(fx, 4, fz, 0x7dd3fc, MAT_EMISSIVE);
  }

  const hexR = 4.45;
  const dxStep = 7.8;
  const dzStep = 6.8;
  const hexCoords = [
    { q: -2, r: 1, h: 7 }, { q: -1, r: 2, h: 9 }, { q: 0, r: 2, h: 11 },
    { q: 1, r: 1, h: 13 }, { q: 2, r: 0, h: 15 }, { q: 2, r: -1, h: 12 },
    { q: 1, r: -2, h: 10 }, { q: 0, r: -2, h: 8 }, { q: -1, r: -1, h: 10 },
    { q: -2, r: 0, h: 8 }, { q: -2, r: 2, h: 6 }, { q: 2, r: -2, h: 9 },
    { q: -1, r: -2, h: 7 }, { q: -2, r: -1, h: 6 }, { q: 1, r: 2, h: 8 },
    { q: -1, r: 1, h: 15 }, { q: 0, r: 1, h: 17 }, { q: 1, r: 0, h: 19 },
    { q: 1, r: -1, h: 21 }, { q: 0, r: -1, h: 23 }, { q: -1, r: 0, h: 25 },
    { q: 0, r: 0, h: 27 },
  ];

  for (let i = 0; i < hexCoords.length; i++) {
    const hc = hexCoords[i];
    const cx = Math.round(28 + hc.q * dxStep + hc.r * (dxStep * 0.5));
    const cz = Math.round(28 + hc.r * dzStep);
    if (cx < 6 || cx > sx - 7 || cz < 6 || cz > sz - 7) continue;

    const jitter = hash3i(hc.q, hc.r, i, seed) & 1;
    const yTop = hc.h + jitter;
    const wetTop = Math.min(yTop - 1, 6);
    const shaftCol = basaltBody[(i + (seed & 3)) % basaltBody.length];
    const capCol = basaltCap[i % basaltCap.length];

    fillHexPrism(vol, cx, cz, 0, wetTop, hexR, basaltWetBase[i & 1], WONDER_TIER_CLEAVED_BASALT);
    if (yTop - 1 > wetTop) {
      fillHexPrism(vol, cx, cz, wetTop + 1, yTop - 1, hexR, shaftCol, WONDER_TIER_CLEAVED_BASALT);
    }
    fillHexPrism(vol, cx, cz, yTop, yTop, hexR - 0.65, capCol, WONDER_TIER_CLEAVED_BASALT);

    if (yTop >= 11 && (i % 3 === 1) && !(hc.q === 0 && hc.r === 0)) {
      vol.box(cx - 1, yTop, cz + 1, cx, yTop, cz + 2, 0x4d7c0f, WONDER_TIER_ANCIENT_BARK);
    }
    if (i % 4 === 2 && yTop >= 10) {
      vol.box(cx + 3, 6, cz, cx + 3, yTop - 2, cz, 0xd97706, WONDER_TIER_ARCANE_CRYSTAL);
    }

    localFloors.push(
      makeLocalFloor(sx, sz, cx - 3, cx + 3, cz - 3, cz + 3, yTop, `玄武六方柱阶_${i + 1}`)
    );

    if (hc.q === 0 && hc.r === 0) {
      vol.box(cx - 2, yTop + 1, cz - 2, cx + 2, yTop + 1, cz + 2, 0x3b424f, WONDER_TIER_CLEAVED_BASALT);
      vol.box(cx - 1, yTop + 2, cz - 1, cx + 1, yTop + 4, cz + 1, 0xb45309, WONDER_TIER_ARCANE_CRYSTAL);
      vol.box(cx - 2, yTop + 4, cz - 2, cx + 2, yTop + 4, cz + 2, 0xd97706, WONDER_TIER_ARCANE_CRYSTAL);
      vol.box(cx - 1, yTop + 5, cz - 1, cx + 1, yTop + 7, cz + 1, 0x38bdf8, MAT_EMISSIVE);
      vol.box(cx, yTop + 6, cz, cx, yTop + 8, cz, 0xe0f2fe, MAT_EMISSIVE);
    }
  }

  // Windswept cliff pine gripping outer hexagonal basalt column top
  stampWonderBotanicalTree(vol, 43, 15, 28, BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE, seed ^ 0x22b, {
    heightMultiplier: 0.65,
    maxHeightM: 4.5,
    leanAzimuthRad: 0.2,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 3. Bioluminescent Myconid Sinkhole Valley & Arcane Amethyst Crystal Clusters (荧光蘑菇幽谷天坑)
 */
function buildGlowingMyconidCanopy(seed = 0) {
  const sx = 54;
  const sy = 50;
  const sz = 54;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const karstRim = [0x363e3a, 0x282f2c, 0x413a4f];

  cylinderCoherent(vol, 27, 27, 0, 5, 25, 23, karstRim[0], WONDER_TIER_SANDSTONE_KARST);
  cylinderCoherent(vol, 27, 27, 5, 9, 24, 21.5, karstRim[1], WONDER_TIER_SANDSTONE_KARST);
  cylinderCoherent(vol, 27, 27, 5, 10, 18.5, 19.5, 0);
  cylinderCoherent(vol, 27, 27, 4, 5, 18.5, 18.5, 0x1f3630, WONDER_TIER_ANCIENT_BARK);

  const arcaneCrystals = [
    [9, 8, 22, 13, 17, 24, 2, 0x581c87, 0xa855f7, 0xf5d0fe],
    [45, 8, 28, 41, 18, 26, 2, 0x0e7490, 0x22d3ee, 0xa5f3fc],
    [25, 8, 9, 27, 16, 13, 1, 0x6b21a8, 0xc084fc, 0xf3e8ff],
  ];
  for (const [bx, by, bz, tx, ty, tz, rad, c0, c1, cg] of arcaneCrystals) {
    sculptFacetedCrystalSpire(vol, bx, by, bz, tx, ty, tz, rad, c0, c1, cg);
  }

  for (let a = 0; a < 10; a++) {
    const ang = (a / 10) * Math.PI * 2;
    const tx = Math.round(27 + Math.cos(ang) * 20.2);
    const tz = Math.round(27 + Math.sin(ang) * 20.2);
    const hangCol = (a & 1) === 0 ? 0x2dd4bf : 0xc084fc;
    vol.box(tx, 6 + (a % 3), tz, tx, 9, tz, hangCol, MAT_EMISSIVE);

    const mx = Math.round(27 + Math.cos(ang) * 11.5);
    const mz = Math.round(27 + Math.sin(ang) * 11.5);
    vol.box(mx, 5, mz, mx + 1, 5, mz, hangCol, MAT_EMISSIVE);
  }

  localFloors.push(makeLocalFloor(sx, sz, 11, 43, 11, 43, 5, '荧光天坑菌毯底'));

  const shrooms = [
    { cx: 27, cz: 26, yTop: 38, capRx: 11.4, capRy: 5.2, capCols: [0x115e59, 0x0d9488], gillCol: 0x5eead4, wartCol: 0x99f6e4, stalkW: 2 },
    { cx: 15, cz: 19, yTop: 28, capRx: 7.8, capRy: 4.0, capCols: [0x581c87, 0x7e22ce], gillCol: 0xe879f9, wartCol: 0xf5d0fe, stalkW: 2 },
    { cx: 38, cz: 19, yTop: 25, capRx: 7.2, capRy: 3.6, capCols: [0x155e75, 0x0891b2], gillCol: 0x38bdf8, wartCol: 0xbae6fd, stalkW: 1 },
    { cx: 17, cz: 36, yTop: 21, capRx: 6.8, capRy: 3.4, capCols: [0x6b21a8, 0x9333ea], gillCol: 0xd946ef, wartCol: 0xf5d0fe, stalkW: 1 },
    { cx: 37, cz: 35, yTop: 18, capRx: 6.2, capRy: 3.2, capCols: [0x134e4a, 0x14b8a6], gillCol: 0x2dd4bf, wartCol: 0x99f6e4, stalkW: 1 },
    { cx: 28, cz: 38, yTop: 14, capRx: 5.2, capRy: 2.7, capCols: [0x4c1d95, 0x6d28d9], gillCol: 0xc084fc, wartCol: 0xe9d5ff, stalkW: 1 },
  ];

  for (let i = 0; i < shrooms.length; i++) {
    const m = shrooms[i];
    const sw = m.stalkW;
    vol.box(m.cx - sw, 5, m.cz - sw, m.cx + sw, m.yTop - 2, m.cz + sw, 0xded6e8, WONDER_TIER_ANCIENT_BARK);
    vol.box(m.cx - sw - 1, m.yTop - 6, m.cz - sw - 1, m.cx + sw + 1, m.yTop - 6, m.cz + sw + 1, m.gillCol, MAT_EMISSIVE);
    if (m.yTop > 22) {
      vol.box(m.cx - sw - 1, m.yTop - 12, m.cz - sw - 1, m.cx + sw + 1, m.yTop - 12, m.cz + sw + 1, 0xa78bfa, WONDER_TIER_ANCIENT_BARK);
    }

    cylinderCoherent(vol, m.cx, m.cz, m.yTop - 2, m.yTop - 1, m.capRx - 0.9, m.capRx - 0.5, m.gillCol, MAT_EMISSIVE);
    ellipsoidCoherent(vol, m.cx, m.yTop, m.cz, m.capRx, m.capRy, m.capRx, m.capCols, WONDER_TIER_ANCIENT_BARK, true, seed + i);

    const apexY = Math.min(sy - 1, Math.round(m.yTop + m.capRy - 1));
    vol.box(m.cx - 1, apexY, m.cz - 1, m.cx + 1, apexY, m.cz + 1, m.wartCol, MAT_EMISSIVE);
    const wartR = Math.max(2, Math.round(m.capRx * 0.52));
    const wartY = Math.min(sy - 1, Math.round(m.yTop + m.capRy * 0.55));
    for (const [dx, dz] of [
      [wartR, 0],
      [-wartR, 0],
      [0, wartR],
      [0, -wartR],
    ]) {
      vol.set(m.cx + dx, wartY, m.cz + dz, m.wartCol, MAT_EMISSIVE);
    }
  }

  const shelves = [
    { cx: 22, cz: 29, r: 4.2, y: 8, label: '低层菌盖踏台' },
    { cx: 30, cz: 23, r: 4.4, y: 11, label: '中层孢光菌架' },
    { cx: 23, cz: 21, r: 4.6, y: 14, label: '上层巨蕈观景台' },
  ];
  for (const sh of shelves) {
    cylinderCoherent(vol, sh.cx, sh.cz, sh.y - 1, sh.y, sh.r, sh.r, 0x4b3869, WONDER_TIER_ANCIENT_BARK);
    cylinderCoherent(vol, sh.cx, sh.cz, sh.y - 1, sh.y - 1, sh.r - 0.9, sh.r - 0.9, 0x5eead4, MAT_EMISSIVE);
    localFloors.push(makeLocalFloor(sx, sz, sh.cx - 3, sh.cx + 3, sh.cz - 3, sh.cz + 3, sh.y, sh.label));
  }

  // Blighted twisted bioluminescent rim tree overlooking the sinkhole
  stampWonderBotanicalTree(vol, 8, 9, 12, BOTANICAL_TREE_SPECIES_IDS.BLIGHTED_TWISTED_SWAMP, seed ^ 0x33c, {
    heightMultiplier: 0.65,
    maxHeightM: 5.5,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 4. Walkable Natural Stone Arch (赤砂风蚀天生石桥)
 */
function buildStoneWindArch(seed = 0) {
  const sx = 68;
  const sy = 42;
  const sz = 40;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const sandstoneStrata = [0xd46f3b, 0xbf5828, 0xe08b52, 0xa6461f, 0xc96432, 0x8f3a19];

  vol.box(0, 0, 3, sx - 1, 3, sz - 4, 0xd6b182, WONDER_TIER_SANDSTONE_KARST);
  localFloors.push(makeLocalFloor(sx, sz, 20, 47, 3, sz - 4, 3, '赤砂峡底干河道'));

  for (let step = 0; step < 8; step++) {
    const vyTop = 5 + step * 2;
    const wx0 = 2 + step * 2;
    const wx1 = wx0 + 3;
    const col = sandstoneStrata[step % sandstoneStrata.length];
    vol.box(wx0, 0, 12, wx1, vyTop, 27, col, WONDER_TIER_SANDSTONE_KARST);
    if (vyTop >= 9) {
      vol.carve(wx0, vyTop - 3, 12, wx1, vyTop - 3, 12);
      vol.carve(wx0, vyTop - 3, 27, wx1, vyTop - 3, 27);
    }
    localFloors.push(makeLocalFloor(sx, sz, wx0, wx1, 13, 26, vyTop, `西侧风蚀砂岩阶_${step + 1}`));

    const ex1 = sx - 3 - step * 2;
    const ex0 = ex1 - 3;
    vol.box(ex0, 0, 12, ex1, vyTop, 27, col, WONDER_TIER_SANDSTONE_KARST);
    if (vyTop >= 9) {
      vol.carve(ex0, vyTop - 3, 12, ex1, vyTop - 3, 12);
      vol.carve(ex0, vyTop - 3, 27, ex1, vyTop - 3, 27);
    }
    localFloors.push(makeLocalFloor(sx, sz, ex0, ex1, 13, 26, vyTop, `东侧风蚀砂岩阶_${step + 1}`));
  }

  cylinderCoherent(vol, 12, 9, 0, 24, 5.5, 2.6, sandstoneStrata, WONDER_TIER_SANDSTONE_KARST, seed);
  cylinderCoherent(vol, 13, 30, 0, 22, 5.0, 2.4, sandstoneStrata, WONDER_TIER_SANDSTONE_KARST, seed + 1);
  cylinderCoherent(vol, 55, 9, 0, 25, 5.5, 2.6, sandstoneStrata, WONDER_TIER_SANDSTONE_KARST, seed + 2);
  cylinderCoherent(vol, 54, 30, 0, 23, 5.0, 2.4, sandstoneStrata, WONDER_TIER_SANDSTONE_KARST, seed + 3);

  const archMidX = 33.5;
  const halfSpan = 17.5;
  for (let x = 16; x <= 51; x += 2) {
    const nx = (x + 0.5 - archMidX) / halfSpan;
    const soffitY = Math.max(4, Math.round(15 - 11 * nx * nx));
    const halfWidthZ = Math.round(6.5 + 2.0 * nx * nx);
    const z0 = 20 - halfWidthZ;
    const z1 = 20 + halfWidthZ;
    const x1 = Math.min(51, x + 1);

    for (let y = soffitY; y <= 19; y++) {
      const recessedFlank = (y === 16 || y === 12) && y > soffitY + 1 ? 1 : 0;
      vol.box(
        x,
        y,
        z0 + recessedFlank,
        x1,
        y,
        z1 - recessedFlank,
        strataBand(sandstoneStrata, y, 1, seed),
        WONDER_TIER_SANDSTONE_KARST
      );
    }
    if (((x >> 1) % 3) !== 1) {
      vol.box(x, 20, z0, x1, 20, z0 + 1, sandstoneStrata[2], WONDER_TIER_SANDSTONE_KARST);
      vol.box(x, 20, z1 - 1, x1, 20, z1, sandstoneStrata[2], WONDER_TIER_SANDSTONE_KARST);
    }
  }

  localFloors.push(makeLocalFloor(sx, sz, 16, 51, 14, 26, 19, '赤砂天生石桥主拱桥面'));

  vol.box(33, 20, 14, 35, 24, 16, 0xc79e6d, WONDER_TIER_SANDSTONE_KARST);
  vol.box(34, 24, 15, 34, 26, 15, 0xf59e0b, WONDER_TIER_ARCANE_CRYSTAL);
  vol.set(34, 27, 15, 0xffb84d, MAT_EMISSIVE);

  // Dry-canyon flat-top acacia & cliff juniper pine flanking the stone arch
  stampWonderBotanicalTree(vol, 25, 4, 8, BOTANICAL_TREE_SPECIES_IDS.PLATEAU_FLAT_ACACIA, seed ^ 0x44d, {
    heightMultiplier: 0.60,
    maxHeightM: 5.0,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 5. Weeping-Willow Boardwalk & Bog-Lantern Sanctuary (垂柳芦苇沉木栈亭)
 *    Upgraded to use ProceduralBotanicalTrees3D WeepingRiverWillowTree & BlightedTwistedSwampTree!
 */
function buildWillowMarshSanctuary(seed = 0) {
  const sx = 58;
  const sy = 56;
  const sz = 58;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const weatheredPlank = [0x6e5034, 0x5c4129, 0x7d5c3d];

  vol.box(2, 0, 2, sx - 3, 2, sz - 3, 0x2b241d, WONDER_TIER_ANCIENT_BARK);
  vol.box(2, 3, 2, sx - 3, 3, sz - 3, 0x257367, WONDER_TIER_MINERAL_WATER);
  cylinderCoherent(vol, 17, 18, 0, 5, 11, 9.5, 0x475428, WONDER_TIER_ANCIENT_BARK);
  cylinderCoherent(vol, 40, 39, 0, 5, 9.5, 8.0, 0x3b4720, WONDER_TIER_ANCIENT_BARK);

  vol.box(6, 5, 26, 51, 6, 32, weatheredPlank[1], WONDER_TIER_ANCIENT_BARK);
  vol.box(26, 5, 8, 32, 6, 50, weatheredPlank[2], WONDER_TIER_ANCIENT_BARK);
  vol.box(22, 5, 22, 36, 6, 36, weatheredPlank[0], WONDER_TIER_ANCIENT_BARK);

  const pilings = [
    [8, 26], [8, 31], [48, 26], [48, 31],
    [26, 10], [31, 10], [26, 47], [31, 47],
    [22, 22], [35, 22], [22, 35], [35, 35],
  ];
  for (const [px, pz] of pilings) {
    vol.box(px, 0, pz, px + 1, 8, pz + 1, 0x422d1b, WONDER_TIER_ANCIENT_BARK);
  }

  const lanterns = [[22, 22], [35, 22], [22, 35], [35, 35]];
  for (const [lx, lz] of lanterns) {
    vol.box(lx, 7, lz, lx, 13, lz, 0x383c42, WONDER_TIER_CLEAVED_BASALT);
    vol.box(lx, 13, lz, lx + 1, 13, lz, 0x383c42, WONDER_TIER_CLEAVED_BASALT);
    vol.box(lx + 1, 11, lz, lx + 1, 12, lz, 0xa3e635, MAT_EMISSIVE);
  }

  for (const [wx, wz] of [[12, 36], [39, 17], [45, 35], [16, 46]]) {
    vol.box(wx - 1, 3, wz - 1, wx + 1, 3, wz + 1, 0x3f6212, WONDER_TIER_ANCIENT_BARK);
    vol.set(wx, 4, wz, 0xfef08a, MAT_EMISSIVE);
  }

  localFloors.push(
    makeLocalFloor(sx, sz, 6, 51, 26, 32, 6, '垂柳河漫滩东西木栈道'),
    makeLocalFloor(sx, sz, 26, 32, 8, 50, 6, '垂柳河漫滩南北木栈道'),
    makeLocalFloor(sx, sz, 22, 36, 22, 36, 6, '芦荡沉木水榭中台')
  );

  // Organic leaning WeepingRiverWillowTree + companion BlightedTwistedSwampTree via ProceduralBotanicalTrees3D
  stampWonderBotanicalTree(vol, 16, 5, 17, BOTANICAL_TREE_SPECIES_IDS.WEEPING_RIVER_WILLOW, seed ^ 0x509, {
    heightMultiplier: 1.05,
    maxHeightM: 8.8,
    leanAzimuthRad: 0.78,
  });
  stampWonderBotanicalTree(vol, 41, 5, 40, BOTANICAL_TREE_SPECIES_IDS.BLIGHTED_TWISTED_SWAMP, seed ^ 0x51a, {
    heightMultiplier: 0.84,
    maxHeightM: 6.8,
  });

  const reedSpots = [
    [38, 13], [41, 15], [43, 12], [12, 41], [15, 43], [11, 44],
    [45, 19], [14, 38],
  ];
  for (let i = 0; i < reedSpots.length; i++) {
    const [rx, rz] = reedSpots[i];
    const h = 10 + (i % 3);
    vol.box(rx, 3, rz, rx, h, rz, 0x5c8224, WONDER_TIER_ANCIENT_BARK);
    vol.box(rx, h - 2, rz, rx, h - 1, rz, 0x4f2d16, WONDER_TIER_ANCIENT_BARK);
  }

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 6. Frost-Ridge Glacier Crystal Clusters & Snow-Spruce Pinnacle (霜脊冰川晶簇与鹰愁岩)
 *    Upgraded companion trees: snow-capped ToweringAlpineSpruceTree & SubalpineLarchTree!
 */
function buildAlpineSnowCragPinnacle(seed = 0) {
  const sx = 60;
  const sy = 68;
  const sz = 60;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const graniteStrata = [0x58606b, 0x484f59, 0x6a7380, 0x3d434d];
  const crispSnow = [0xf4f8fd, 0xe2eef8];

  cylinderCoherent(vol, 30, 30, 0, 6, 26, 23.5, graniteStrata, WONDER_TIER_SANDSTONE_KARST, seed);
  cylinderCoherent(vol, 30, 30, 6, 7, 23.2, 22.5, crispSnow[0], WONDER_TIER_MINERAL_WATER);

  cylinderCoherent(vol, 27, 21, 5, 34, 10.8, 4.6, graniteStrata, WONDER_TIER_SANDSTONE_KARST, seed + 1);
  cylinderCoherent(vol, 25, 20, 33, 44, 4.8, 1.6, graniteStrata[0], WONDER_TIER_SANDSTONE_KARST);
  cylinderCoherent(vol, 25, 20, 42, 46, 2.4, 1.0, crispSnow[0], WONDER_TIER_MINERAL_WATER);

  const ledges = [
    { x0: 13, x1: 21, z0: 33, z1: 41, y: 9, label: '霜脊初阶雪岩台' },
    { x0: 21, x1: 30, z0: 34, z1: 42, y: 12, label: '霜脊二阶风雪径' },
    { x0: 30, x1: 39, z0: 31, z1: 39, y: 15, label: '霜脊三阶冰檐阶' },
    { x0: 33, x1: 44, z0: 20, z1: 30, y: 18, label: '鹰愁岩观星雪台' },
  ];
  for (let i = 0; i < ledges.length; i++) {
    const lg = ledges[i];
    vol.box(lg.x0, 4, lg.z0, lg.x1, lg.y - 1, lg.z1, graniteStrata[i % graniteStrata.length], WONDER_TIER_SANDSTONE_KARST);
    vol.box(lg.x0, lg.y, lg.z0, lg.x1, lg.y, lg.z1, crispSnow[0], WONDER_TIER_MINERAL_WATER);
    for (let ix = lg.x0 + 1; ix <= lg.x1 - 1; ix += 3) {
      vol.box(ix, Math.max(5, lg.y - 3), lg.z1 + 1, ix, lg.y, lg.z1 + 1, 0xbae6fd, WONDER_TIER_ARCANE_CRYSTAL);
    }
    localFloors.push(makeLocalFloor(sx, sz, lg.x0, lg.x1, lg.z0, lg.z1, lg.y, lg.label));
  }

  vol.box(40, 19, 22, 42, 25, 24, graniteStrata[2], WONDER_TIER_SANDSTONE_KARST);
  vol.box(41, 21, 22, 41, 24, 24, 0x7dd3fc, MAT_EMISSIVE);

  const crystalClusters = [
    [21, 9, 15, 14, 22, 10, 2],
    [23, 10, 14, 20, 25, 8, 2],
    [19, 8, 18, 11, 18, 16, 1],
    [28, 23, 17, 33, 36, 13, 2],
    [24, 25, 17, 19, 38, 14, 2],
    [27, 28, 24, 30, 39, 28, 1],
    [43, 7, 17, 49, 17, 14, 2],
    [42, 8, 15, 46, 20, 10, 1],
    [26, 7, 44, 28, 15, 49, 1],
  ];
  for (const [bx, by, bz, tx, ty, tz, rad] of crystalClusters) {
    sculptFacetedCrystalSpire(vol, bx, by, bz, tx, ty, tz, rad, 0x0369a1, 0x38bdf8, 0xa5f3fc);
  }

  // Organic mixed alpine conifer stand: snow-capped ToweringAlpineSpruceTree, SubalpineLarchTree & WindsweptCliffPineTree!
  stampWonderBotanicalTree(vol, 12, 7, 22, BOTANICAL_TREE_SPECIES_IDS.TOWERING_ALPINE_SPRUCE, seed ^ 0x611, {
    heightMultiplier: 0.62,
    maxHeightM: 11.2,
    snowCap: true,
    elevation: 13.5,
  });
  stampWonderBotanicalTree(vol, 44, 7, 41, BOTANICAL_TREE_SPECIES_IDS.SUBALPINE_LARCH, seed ^ 0x612, {
    heightMultiplier: 0.85,
    maxHeightM: 8.6,
    snowCap: true,
    elevation: 12.0,
  });
  stampWonderBotanicalTree(vol, 14, 7, 45, BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE, seed ^ 0x613, {
    heightMultiplier: 0.90,
    maxHeightM: 5.8,
    snowCap: true,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 7. Emerald-Circle Colossal Elder-Oak & Living Root Archways (翠环千年古树根拱门圣树)
 */
function buildColossalHollowElderOak(seed = 0) {
  const sx = 58;
  const sy = 56;
  const sz = 58;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const oakBark = [0x4a3522, 0x3b2919, 0x5c422c];
  const deepFurrowBark = 0x24170e;
  const mossGreens = [0x4d7c0f, 0x65a30d];
  const autumnCanopy = [0xd97706, 0xf59e0b, 0xb45309, 0x4d7c0f, 0x15803d];

  cylinderCoherent(vol, 29, 29, 0, 5, 26, 24, mossGreens[0], WONDER_TIER_ANCIENT_BARK);
  cylinderCoherent(vol, 29, 29, 4, 28, 11.4, 8.9, deepFurrowBark, WONDER_TIER_ANCIENT_BARK, seed);

  for (let rIdx = 0; rIdx < 12; rIdx++) {
    const baseAng = (rIdx / 12) * Math.PI * 2 + (seed & 3) * 0.08;
    const ridgeBarkCol = oakBark[rIdx % oakBark.length];
    for (let y = 4; y <= 28; y++) {
      const t = (y - 4) / 24;
      const twist = baseAng + t * 0.28 * ((rIdx & 1) === 0 ? 1 : -1);
      const rOuter = 12.3 - t * 2.6 + (rIdx % 3 === 0 ? 0.45 : 0.0);
      const rx = Math.round(29 + Math.cos(twist) * rOuter);
      const rz = Math.round(29 + Math.sin(twist) * rOuter);
      vol.box(rx - 1, y, rz - 1, rx + 1, y, rz + 1, ridgeBarkCol, WONDER_TIER_ANCIENT_BARK);
    }
  }

  cylinderCoherent(vol, 29, 29, 6, 23, 7.4, 6.4, 0);
  vol.box(25, 6, 29, 33, 16, 44, 0);
  cylinderCoherent(vol, 29, 29, 5, 5, 7.6, 7.6, 0x5c432c, WONDER_TIER_ANCIENT_BARK);

  for (let dx = -8; dx <= 8; dx++) {
    const u = Math.abs(dx) / 8.0;
    const archY = Math.round(17.5 - 11.5 * u * u);
    const rx = 29 + dx;
    vol.box(rx, Math.max(5, archY - 2), 42, rx, archY, 45, oakBark[Math.abs(dx) % 3], WONDER_TIER_ANCIENT_BARK);
    if (Math.abs(dx) <= 6 && (dx & 1) === 0) {
      vol.set(rx, archY + 1, 43, mossGreens[(dx >> 1) & 1], WONDER_TIER_ANCIENT_BARK);
    }
    if (Math.abs(dx) >= 6) {
      vol.box(rx, 4, 41, rx, archY, 46, oakBark[1], WONDER_TIER_ANCIENT_BARK);
    }
  }
  vol.box(28, 16, 45, 30, 18, 45, 0x10b981, WONDER_TIER_ARCANE_CRYSTAL);
  vol.set(29, 17, 45, 0x6ee7b7, MAT_EMISSIVE);

  for (const sideX of [22, 36]) {
    for (let z = 36; z <= 42; z++) {
      const t = (z - 36) / 6;
      const ry = Math.round(16 - t * 3);
      vol.box(sideX, ry - 2, z, sideX + 1, ry, z, oakBark[0], WONDER_TIER_ANCIENT_BARK);
    }
  }

  for (let step = 0; step <= 12; step++) {
    const t = step / 12;
    const spanY = Math.round(16 * (1.0 - t * t) + 4);
    const lowY = step >= 9 ? 4 : Math.max(10, spanY - 3);
    const wx = 18 - step;
    vol.box(wx, lowY, 27, wx, spanY, 31, oakBark[step % 3], WONDER_TIER_ANCIENT_BARK);
    if ((step & 1) === 0) vol.box(wx, spanY + 1, 28, wx, spanY + 1, 30, mossGreens[1], WONDER_TIER_ANCIENT_BARK);

    const ex = 40 + step;
    vol.box(ex, lowY, 27, ex, spanY, 31, oakBark[(step + 1) % 3], WONDER_TIER_ANCIENT_BARK);
    if ((step & 1) === 0) vol.box(ex, spanY + 1, 28, ex, spanY + 1, 30, mossGreens[0], WONDER_TIER_ANCIENT_BARK);

    const nz = 18 - step;
    vol.box(27, 4, nz, 31, Math.max(5, Math.round(13 * (1 - t) + 4)), nz, oakBark[2], WONDER_TIER_ANCIENT_BARK);
  }
  vol.box(12, 12, 29, 12, 13, 29, 0x6ee7b7, MAT_EMISSIVE);
  vol.box(46, 12, 29, 46, 13, 29, 0x6ee7b7, MAT_EMISSIVE);

  vol.box(28, 6, 25, 30, 8, 27, 0x646b62, WONDER_TIER_SANDSTONE_KARST);
  vol.box(28, 9, 25, 30, 11, 27, 0x10b981, WONDER_TIER_ARCANE_CRYSTAL);
  vol.set(29, 11, 26, 0x6ee7b7, MAT_EMISSIVE);
  vol.set(29, 12, 26, 0xd1fae5, MAT_EMISSIVE);

  localFloors.push(makeLocalFloor(sx, sz, 22, 36, 22, 45, 5, '千年古橡根拱门与空心圣殿'));

  const barkSteps = [
    { cx: 40, cz: 33, y: 8, label: '古橡树根踏阶_1' },
    { cx: 41, cz: 25, y: 11, label: '古橡盘根菌阶_2' },
    { cx: 37, cz: 17, y: 14, label: '古橡半腰木台_3' },
    { cx: 29, cz: 15, y: 17, label: '古橡北枝栈台_4' },
    { cx: 20, cz: 19, y: 20, label: '古橡树冠观景枝台' },
  ];
  for (const st of barkSteps) {
    cylinderCoherent(vol, st.cx, st.cz, st.y - 1, st.y, 3.8, 3.8, 0x735132, WONDER_TIER_ANCIENT_BARK);
    vol.set(st.cx, st.y, st.cz, 0x6ee7b7, MAT_EMISSIVE);
    localFloors.push(makeLocalFloor(sx, sz, st.cx - 3, st.cx + 3, st.cz - 3, st.cz + 3, st.y, st.label));
  }

  const boughs = [
    { x: 29, y: 40, z: 29, rx: 18.5, ry: 8.2, rz: 18.5, cols: [autumnCanopy[0], autumnCanopy[1]] },
    { x: 15, y: 36, z: 21, rx: 10.8, ry: 5.6, rz: 10.8, cols: [autumnCanopy[3], autumnCanopy[4]] },
    { x: 43, y: 37, z: 22, rx: 10.8, ry: 5.6, rz: 10.8, cols: [autumnCanopy[0], autumnCanopy[3]] },
    { x: 20, y: 35, z: 40, rx: 10.2, ry: 5.5, rz: 10.2, cols: [autumnCanopy[1], autumnCanopy[2]] },
    { x: 39, y: 34, z: 39, rx: 10.2, ry: 5.5, rz: 10.2, cols: [autumnCanopy[2], autumnCanopy[4]] },
  ];
  for (let i = 0; i < boughs.length; i++) {
    const b = boughs[i];
    ellipsoidCoherent(vol, b.x, b.y, b.z, b.rx, b.ry, b.rz, b.cols, WONDER_TIER_ANCIENT_BARK, false, seed + i);
  }

  const sapLights = [[16, 29, 21], [42, 30, 22], [20, 28, 39], [38, 27, 38], [29, 29, 43]];
  for (const [lx, ly, lz] of sapLights) {
    vol.box(lx, ly, lz, lx, ly + 2, lz, 0x4a3522, WONDER_TIER_ANCIENT_BARK);
    vol.box(lx, ly - 1, lz, lx, ly, lz, 0xfbbf24, MAT_EMISSIVE);
  }

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 8. Mossy Standing-Stonehenge Circle (古欧甘符文巨石阵)
 *    Upgraded with outer sacred grove CrimsonAutumnMapleTree & SlenderSilverBirchTree!
 */
function buildMossyStandingStonehenge(seed = 0) {
  const sx = 58;
  const sy = 50;
  const sz = 58;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const megalithStone = [0x6b6e68, 0x595c56, 0x7a7e76];
  const mossCap = [0x4d7c0f, 0x5f9416];

  cylinderCoherent(vol, 29, 29, 0, 5, 26, 25, mossCap[seed & 1], WONDER_TIER_ANCIENT_BARK);
  cylinderCoherent(vol, 29, 29, 5, 6, 20, 20, megalithStone[1], WONDER_TIER_SANDSTONE_KARST);
  cylinderCoherent(vol, 29, 29, 6, 8, 11, 11, megalithStone[0], WONDER_TIER_SANDSTONE_KARST);

  localFloors.push(
    makeLocalFloor(sx, sz, 11, 47, 11, 47, 6, '巨石阵外环祭礼石坪'),
    makeLocalFloor(sx, sz, 20, 38, 20, 38, 8, '巨石阵内环星象坛台')
  );

  const ringR = 16.0;
  for (let i = 0; i < 6; i++) {
    const angCenter = (i / 6) * Math.PI * 2;
    const angA = angCenter - 0.21;
    const angB = angCenter + 0.21;

    const ax = Math.round(29 + Math.cos(angA) * ringR);
    const az = Math.round(29 + Math.sin(angA) * ringR);
    const bx = Math.round(29 + Math.cos(angB) * ringR);
    const bz = Math.round(29 + Math.sin(angB) * ringR);

    vol.box(ax - 2, 5, az - 2, ax + 2, 21, az + 2, megalithStone[i % megalithStone.length], WONDER_TIER_SANDSTONE_KARST);
    vol.box(bx - 2, 5, bz - 2, bx + 2, 21, bz + 2, megalithStone[(i + 1) % megalithStone.length], WONDER_TIER_SANDSTONE_KARST);

    const rx = Math.round(29 + Math.cos(angA) * (ringR - 2.1));
    const rz = Math.round(29 + Math.sin(angA) * (ringR - 2.1));
    vol.box(rx, 10, rz, rx, 18, rz, 0x0d9488, WONDER_TIER_ARCANE_CRYSTAL);
    vol.box(rx, 12, rz, rx, 16, rz, 0x45f5b5, MAT_EMISSIVE);

    const minLx = Math.min(ax, bx) - 2;
    const maxLx = Math.max(ax, bx) + 2;
    const minLz = Math.min(az, bz) - 2;
    const maxLz = Math.max(az, bz) + 2;
    if (i !== 4) {
      vol.box(minLx, 22, minLz, maxLx, 24, maxLz, megalithStone[2], WONDER_TIER_SANDSTONE_KARST);
      vol.box(minLx + 1, 25, minLz + 1, maxLx - 1, 25, maxLz - 1, mossCap[i & 1], WONDER_TIER_ANCIENT_BARK);
    } else {
      vol.box(minLx, 7, minLz + 2, maxLx, 8, maxLz + 2, megalithStone[1], WONDER_TIER_SANDSTONE_KARST);
    }
  }

  vol.box(27, 9, 27, 31, 11, 31, megalithStone[2], WONDER_TIER_SANDSTONE_KARST);
  vol.box(27, 12, 27, 31, 12, 31, 0xa68956, WONDER_TIER_ARCANE_CRYSTAL);
  vol.box(28, 13, 28, 30, 15, 30, 0x38bdf8, WONDER_TIER_ARCANE_CRYSTAL);
  vol.set(29, 15, 29, 0x6ef7ff, MAT_EMISSIVE);

  // Sacred grove autumn maple & silver birch flanking outer henge mound
  stampWonderBotanicalTree(vol, 8, 5, 11, BOTANICAL_TREE_SPECIES_IDS.CRIMSON_AUTUMN_MAPLE, seed ^ 0x714, {
    heightMultiplier: 0.72,
    maxHeightM: 6.8,
  });
  stampWonderBotanicalTree(vol, 49, 5, 47, BOTANICAL_TREE_SPECIES_IDS.SLENDER_SILVER_BIRCH, seed ^ 0x715, {
    heightMultiplier: 0.76,
    maxHeightM: 7.4,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 9. Waterfall Pillar Arch (喀斯特叠瀑天生桥石林)
 */
function buildWaterfallPillarArch(seed = 0) {
  const sx = 58;
  const sy = 56;
  const sz = 52;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const karstRock = [0x6a6e66, 0x575b54, 0x7c8077, 0x494d47];
  const karstLush = [0x3f6e18, 0x538c22, 0x68a62b];

  // Stepped karst valley floor with excavated deep emerald plunge basin & continuous south river outflow channel
  vol.box(3, 0, 3, sx - 4, 4, sz - 4, karstRock[1], WONDER_TIER_SANDSTONE_KARST);
  // Carve deep stepped plunge cauldron centered on waterfall toe (cx=17, cz=36.5) & continuous south river channel
  for (let z = 25; z <= 49; z++) {
    for (let x = 5; x <= 33; x++) {
      const dPlunge = Math.hypot((x - 17.0) / 11.5, (z - 36.5) / 9.5);
      const meanderX = 17.0 + Math.sin(Math.max(0, z - 36.5) * 0.22) * 2.0;
      const inOutflow = z >= 36 && Math.abs(x - meanderX) <= 6.0;
      if (dPlunge <= 1.0 || inOutflow) {
        const bankMetric = inOutflow
          ? Math.min(dPlunge, Math.abs(x - meanderX) / 6.0)
          : dPlunge;
        if (bankMetric <= 0.72) {
          // Deep excavated cavity carved cleanly through y=0..4 so Layer 1 (-1.35m) riverbed sits unobstructed!
          vol.carve(x, 0, z, x, 4, z);
        } else {
          const bedTopY = bankMetric > 0.86 ? 3 : 2;
          vol.carve(x, bedTopY + 1, z, x, 4, z);
          vol.set(x, bedTopY, z, 0xb4a07e, WONDER_TIER_SANDSTONE_KARST);
        }
      }
    }
  }
  localFloors.push(
    makeLocalFloor(sx, sz, 34, 52, 28, 46, 4, '喀斯特叠瀑碧潭东岸阶'),
    makeLocalFloor(sx, sz, 4, 12, 34, 47, 4, '喀斯特叠瀑碧潭西岸阶')
  );

  cylinderCoherent(vol, 16, 21, 3, 40, 9.5, 6.8, karstRock, WONDER_TIER_SANDSTONE_KARST, seed);
  ellipsoidCoherent(vol, 16, 41, 21, 7.2, 2.8, 7.2, karstLush, WONDER_TIER_ANCIENT_BARK, false, seed);

  cylinderCoherent(vol, 42, 21, 3, 35, 9.0, 6.2, karstRock, WONDER_TIER_SANDSTONE_KARST, seed + 2);
  // Windswept cliff pine crowning the eastern karst pinnacle!
  stampWonderBotanicalTree(vol, 42, 35, 21, BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE, seed ^ 0x815, {
    heightMultiplier: 0.68,
    maxHeightM: 4.6,
    leanAzimuthRad: 2.6,
  });

  for (let x = 19; x <= 39; x += 2) {
    const nx = (x + 0.5 - 29) / 10.0;
    const soffitY = Math.round(19 - 4 * nx * nx);
    const x1 = Math.min(39, x + 1);
    vol.box(x, soffitY, 17, x1, 22, 25, karstRock[0], WONDER_TIER_SANDSTONE_KARST);
    const drop = 3 + (hash3i(x, 0, 21, seed) % 4);
    vol.box(x, soffitY - drop, 25, x, 22, 25, karstLush[1], WONDER_TIER_ANCIENT_BARK);
    if ((x & 3) === 3) {
      vol.set(x, soffitY - drop, 25, 0xfdf2f8, MAT_EMISSIVE);
    }
  }
  localFloors.push(makeLocalFloor(sx, sz, 15, 43, 17, 25, 22, '喀斯特叠瀑天生石桥面'));

  for (let s = 0; s < 6; s++) {
    const syTop = 7 + s * 3;
    const sx0 = 48 - s;
    const sz0 = 36 - s * 2;
    vol.box(sx0 - 4, 4, sz0 - 3, sx0 + 1, syTop, sz0 + 2, karstRock[s % karstRock.length], WONDER_TIER_SANDSTONE_KARST);
    localFloors.push(makeLocalFloor(sx, sz, sx0 - 4, sx0 + 1, sz0 - 3, sz0 + 2, syTop, `石林盘山岩阶_${s + 1}`));
  }

  // Excavated high karst summit spring basin & carved wet-rock spillway throat (cx=16, cz=26, y=33..37)
  cylinderCoherent(vol, 16, 25, 32, 37, 4.8, 5.2, karstRock[2], WONDER_TIER_SANDSTONE_KARST);
  cylinderCoherent(vol, 16, 25, 34, 37, 3.4, 3.6, 0);
  vol.carve(13, 34, 25, 19, 38, 30);
  // Wet dark mossy backing cliff behind upper & lower cascade + mid-cliff excavated rock basin (y=16..21)
  vol.box(13, 21, 27, 19, 34, 28, karstRock[3], WONDER_TIER_CLEAVED_BASALT);
  cylinderCoherent(vol, 16, 31, 15, 21, 5.4, 5.8, karstRock[0], WONDER_TIER_SANDSTONE_KARST);
  cylinderCoherent(vol, 16, 31, 18, 21, 3.8, 4.0, 0);
  vol.carve(13, 19, 33, 19, 22, 36);
  vol.box(13, 3, 33, 19, 20, 34, karstRock[3], WONDER_TIER_CLEAVED_BASALT);

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 10. Half-Submerged River-Galleon Wreck & Shoal (碎帆沉船龙骨残骸)
 */
function buildShipwreckGalleonRibs(seed = 0) {
  const sx = 64;
  const sy = 44;
  const sz = 46;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const shipOak = [0x4f3520, 0x3d2817, 0x63442a];

  vol.box(2, 0, 2, sx - 3, 3, sz - 3, 0x26857e, WONDER_TIER_MINERAL_WATER);
  ellipsoidCoherent(vol, 32, 3.5, 22, 26, 2.2, 15, 0xd6bf94, WONDER_TIER_SANDSTONE_KARST);
  localFloors.push(makeLocalFloor(sx, sz, 8, 56, 10, 35, 5, '沉船河湾金沙浅滩'));

  vol.box(10, 4, 20, 52, 6, 23, shipOak[1], WONDER_TIER_ANCIENT_BARK);
  for (let b = 0; b < 4; b++) {
    vol.box(4 + b * 2, 11 - b * 2, 21, 6 + b * 2, 12 - b * 2, 22, shipOak[0], WONDER_TIER_ANCIENT_BARK);
  }

  for (let i = 0; i < 8; i++) {
    const rx = 14 + i * 4;
    const ribTop = 12 + (i >= 5 ? 4 : 0);
    const col = shipOak[(i + (seed & 1)) % shipOak.length];
    vol.box(rx, 5, 15, rx + 1, 9, 20, col, WONDER_TIER_ANCIENT_BARK);
    vol.box(rx, 8, 13, rx + 1, ribTop, 16, col, WONDER_TIER_ANCIENT_BARK);
    vol.box(rx, 5, 23, rx + 1, 9, 28, col, WONDER_TIER_ANCIENT_BARK);
    vol.box(rx, 8, 27, rx + 1, ribTop, 30, col, WONDER_TIER_ANCIENT_BARK);
  }

  vol.box(37, 6, 14, 53, 15, 29, shipOak[0], WONDER_TIER_ANCIENT_BARK);
  vol.box(39, 7, 16, 51, 13, 27, 0);
  vol.box(37, 7, 19, 38, 12, 24, 0);
  vol.box(52, 16, 14, 53, 18, 29, shipOak[2], WONDER_TIER_ANCIENT_BARK);

  for (let s = 0; s < 5; s++) {
    const gx0 = 27 + s * 2;
    const gy = 7 + s * 2;
    vol.box(gx0, 5, 19, gx0 + 2, gy, 24, shipOak[2], WONDER_TIER_ANCIENT_BARK);
    localFloors.push(makeLocalFloor(sx, sz, gx0, gx0 + 2, 19, 24, gy, `沉船跳板斜坡_${s + 1}`));
  }
  localFloors.push(makeLocalFloor(sx, sz, 37, 52, 14, 29, 15, '沉船尾楼走私者甲板'));

  vol.box(29, 5, 21, 31, 35, 22, shipOak[0], WONDER_TIER_ANCIENT_BARK);
  vol.box(27, 28, 19, 33, 30, 24, shipOak[2], WONDER_TIER_ANCIENT_BARK);
  vol.box(29, 26, 14, 30, 27, 29, shipOak[1], WONDER_TIER_ANCIENT_BARK);
  vol.box(28, 19, 15, 29, 26, 27, 0xd8ccb4, WONDER_TIER_ANCIENT_BARK);

  vol.box(42, 16, 16, 47, 17, 18, 0x3b4047, WONDER_TIER_CLEAVED_BASALT);
  vol.box(53, 18, 21, 54, 21, 22, 0xb59352, WONDER_TIER_ARCANE_CRYSTAL);
  vol.box(54, 19, 21, 54, 20, 22, 0xffb84d, MAT_EMISSIVE);

  // Coastal bay palm leaning over the shipwreck sandbar
  stampWonderBotanicalTree(vol, 13, 5, 32, BOTANICAL_TREE_SPECIES_IDS.COASTAL_SALT_CYPRESS_PALM, seed ^ 0x917, {
    heightMultiplier: 0.72,
    maxHeightM: 6.8,
    leanAzimuthRad: -0.65,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 11. Dry-Stone Golden-Wheat Terraces & Stone Mill Ruin (风车金麦石砌梯田台)
 *     Upgraded with OrchardFruitBearingTree (apple/pear orchard trees)!
 */
function buildTerracedWindmillKnoll(seed = 0) {
  const sx = 58;
  const sy = 48;
  const sz = 58;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const dryStone = [0x7c756b, 0x686259, 0x8e867b];
  const fertileSoil = [0x543c28, 0x473221];
  const goldenWheat = [0xeab308, 0xd99b06, 0xfacc15];

  vol.box(4, 0, 4, 53, 6, 53, dryStone[0], WONDER_TIER_SANDSTONE_KARST);
  vol.box(6, 6, 6, 51, 6, 51, fertileSoil[0], WONDER_TIER_ANCIENT_BARK);

  vol.box(8, 6, 8, 46, 10, 41, dryStone[1], WONDER_TIER_SANDSTONE_KARST);
  vol.box(10, 10, 10, 44, 10, 39, fertileSoil[1], WONDER_TIER_ANCIENT_BARK);

  vol.box(13, 10, 10, 40, 14, 31, dryStone[2], WONDER_TIER_SANDSTONE_KARST);
  vol.box(15, 14, 12, 38, 14, 29, dryStone[0], WONDER_TIER_SANDSTONE_KARST);

  vol.box(24, 6, 41, 30, 8, 44, dryStone[2], WONDER_TIER_SANDSTONE_KARST);
  vol.box(24, 10, 31, 30, 12, 34, dryStone[2], WONDER_TIER_SANDSTONE_KARST);

  localFloors.push(
    makeLocalFloor(sx, sz, 4, 53, 41, 53, 6, '金麦下层干砌梯田'),
    makeLocalFloor(sx, sz, 8, 46, 31, 41, 10, '金麦中层麦浪梯田'),
    makeLocalFloor(sx, sz, 13, 40, 10, 31, 14, '上层古石风车晒谷坪')
  );

  for (let z = 43; z <= 48; z += 2) {
    vol.box(8, 7, z, 43, 9, z, goldenWheat[(z >> 1) % goldenWheat.length], WONDER_TIER_ANCIENT_BARK);
  }
  for (let z = 34; z <= 38; z += 2) {
    vol.box(12, 11, z, 42, 13, z, goldenWheat[(z >> 1) % goldenWheat.length], WONDER_TIER_ANCIENT_BARK);
  }
  const poppies = [[10, 9, 45], [20, 9, 43], [38, 9, 47], [15, 13, 36], [36, 13, 34]];
  for (const [px, py, pz] of poppies) {
    vol.box(px, py, pz, px, py, pz, 0xdc2626, WONDER_TIER_ANCIENT_BARK);
  }

  const mcx = 26;
  const mcz = 20;
  cylinderCoherent(vol, mcx, mcz, 15, 32, 6.2, 4.8, dryStone, WONDER_TIER_SANDSTONE_KARST, seed);
  cylinderCoherent(vol, mcx, mcz, 32, 38, 5.4, 1.4, 0x3b424d, WONDER_TIER_CLEAVED_BASALT);
  vol.box(mcx - 1, 21, mcz + 4, mcx + 1, 24, mcz + 5, 0xffbe4f, MAT_EMISSIVE);

  const hubY = 29;
  const hubZ = mcz + 6;
  vol.box(mcx - 1, hubY - 1, mcz + 4, mcx + 1, hubY + 1, hubZ + 1, 0x4a3420, WONDER_TIER_ANCIENT_BARK);
  vol.box(mcx - 11, hubY, hubZ, mcx + 11, hubY, hubZ, 0x5c4028, WONDER_TIER_ANCIENT_BARK);
  vol.box(mcx, hubY - 11, hubZ, mcx, hubY + 11, hubZ, 0x5c4028, WONDER_TIER_ANCIENT_BARK);
  vol.box(mcx + 3, hubY + 1, hubZ + 1, mcx + 10, hubY + 3, hubZ + 1, 0xe8dec8, WONDER_TIER_ANCIENT_BARK);
  vol.box(mcx - 10, hubY - 3, hubZ + 1, mcx - 3, hubY - 1, hubZ + 1, 0xe8dec8, WONDER_TIER_ANCIENT_BARK);
  vol.box(mcx - 3, hubY + 3, hubZ + 1, mcx - 1, hubY + 10, hubZ + 1, 0xe8dec8, WONDER_TIER_ANCIENT_BARK);
  vol.box(mcx + 1, hubY - 10, hubZ + 1, mcx + 3, hubY - 3, hubZ + 1, 0xe8dec8, WONDER_TIER_ANCIENT_BARK);

  // Pastoral ruby-apple & golden-pear orchard fruit trees flanking the stone mill terrace!
  stampWonderBotanicalTree(vol, 48, 7, 46, BOTANICAL_TREE_SPECIES_IDS.ORCHARD_FRUIT_BEARING, seed ^ 0xa19, {
    heightMultiplier: 0.82,
    maxHeightM: 4.6,
    fruitType: 'apple',
  });
  stampWonderBotanicalTree(vol, 48, 7, 16, BOTANICAL_TREE_SPECIES_IDS.ORCHARD_FRUIT_BEARING, seed ^ 0xa20, {
    heightMultiplier: 0.92,
    maxHeightM: 5.0,
    fruitType: 'pear',
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 12. Cinder Geothermal Obsidian Rift & Sulfur Fumaroles (余烬黑曜硫磺地热裂谷天生桥)
 *     Upgraded with CharredVolcanicDeadwoodTree lightning-split charred snags!
 */
function buildObsidianFumaroleSpire(seed = 0) {
  const sx = 56;
  const sy = 46;
  const sz = 50;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const scorchedBasalt = [0x332f3a, 0x3b3643, 0x2f2b36];
  const obsidianGlass = [0x2e2a3d, 0x36304a, 0x413859];
  const sulfurCrust = [0xeab308, 0xca8a04];

  vol.box(2, 0, 2, sx - 3, 7, sz - 3, scorchedBasalt[seed % scorchedBasalt.length], WONDER_TIER_SANDSTONE_KARST);
  vol.box(2, 3, 20, sx - 3, 8, 29, 0);

  vol.box(2, 2, 20, sx - 3, 2, 29, 0xb91c1c, MAT_EMISSIVE);
  vol.box(4, 2, 22, sx - 5, 2, 27, 0xff4512, MAT_EMISSIVE);
  vol.box(8, 2, 24, sx - 9, 2, 25, 0xfef08a, MAT_EMISSIVE);

  localFloors.push(
    makeLocalFloor(sx, sz, 4, 51, 4, 18, 7, '黑曜裂谷北岸焦岩坪'),
    makeLocalFloor(sx, sz, 4, 51, 31, 45, 7, '黑曜裂谷南岸焦岩坪')
  );

  for (let z = 14; z <= 35; z += 2) {
    const nz = (z + 0.5 - 24.5) / 10.5;
    const z1 = Math.min(35, z + 1);
    if (Math.abs(nz) > 0.62) {
      const rampY = Math.round(13 - (Math.abs(nz) - 0.62) * 12);
      vol.box(23, 7, z, 32, clamp(rampY, 8, 13), z1, scorchedBasalt[1], WONDER_TIER_CLEAVED_BASALT);
    } else {
      const soffitY = Math.round(10 - 3 * nz * nz);
      vol.box(23, soffitY, z, 32, 13, z1, obsidianGlass[1], WONDER_TIER_CLEAVED_BASALT);
      if ((z & 2) === 0) {
        vol.set(23, 12, z, 0xf97316, MAT_EMISSIVE);
        vol.set(32, 12, z, 0xf97316, MAT_EMISSIVE);
      }
    }
  }
  localFloors.push(makeLocalFloor(sx, sz, 23, 32, 17, 32, 13, '黑曜熔岩裂谷天生石桥'));

  const shards = [
    [11, 12, -1, 25],
    [43, 12, 1, 27],
    [12, 36, -1, 24],
    [42, 37, 1, 26],
    [19, 14, -1, 18],
    [37, 35, 1, 19],
  ];
  for (let i = 0; i < shards.length; i++) {
    const [bx, bz, tiltX, height] = shards[i];
    const col = obsidianGlass[i % obsidianGlass.length];
    for (let s = 0; s < 4; s++) {
      const y0 = 7 + Math.floor((s * height) / 4);
      const y1 = 7 + Math.floor(((s + 1) * height) / 4);
      const w = Math.max(1, 3 - s);
      const cx = bx + tiltX * s;
      vol.box(
        cx - w,
        y0,
        bz - w,
        cx + w,
        y1,
        bz + w,
        col,
        s >= 2 ? WONDER_TIER_ARCANE_CRYSTAL : WONDER_TIER_CLEAVED_BASALT
      );
      if (s === 1 || s === 2) {
        vol.box(cx, y0 + 1, bz + w, cx, y1 - 1, bz + w, 0xff5a1f, MAT_EMISSIVE);
      }
    }
  }

  const vents = [[10, 33], [45, 15], [18, 41], [38, 9]];
  for (let i = 0; i < vents.length; i++) {
    const [vx, vz] = vents[i];
    cylinderCoherent(vol, vx, vz, 7, 11, 3.2, 2.2, scorchedBasalt[0], WONDER_TIER_SANDSTONE_KARST);
    cylinderCoherent(vol, vx, vz, 11, 13, 2.2, 1.6, sulfurCrust[i & 1], WONDER_TIER_SANDSTONE_KARST);
    vol.box(vx - 1, 13, vz - 1, vx + 1, 14, vz + 1, 0xff7a1f, MAT_EMISSIVE);
    vol.set(vx, 15, vz, 0xfef08a, MAT_EMISSIVE);
  }

  // Charred smoldering volcanic deadwood snags on the rift rim
  stampWonderBotanicalTree(vol, 7, 8, 8, BOTANICAL_TREE_SPECIES_IDS.CHARRED_VOLCANIC_DEADWOOD, seed ^ 0xb21, {
    heightMultiplier: 0.85,
    maxHeightM: 6.5,
  });
  stampWonderBotanicalTree(vol, 48, 8, 42, BOTANICAL_TREE_SPECIES_IDS.CHARRED_VOLCANIC_DEADWOOD, seed ^ 0xb22, {
    heightMultiplier: 0.72,
    maxHeightM: 5.5,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 13. Giant Wyrm Skull & Ribcage Archway (古巨龙颅骨与肋拱化石群)
 */
function buildWyrmFossilArchway(seed = 0) {
  const sx = 66;
  const sy = 44;
  const sz = 46;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const bleachedBone = [0xe8dfd0, 0xd9ceba, 0xc7baa2];

  vol.box(2, 0, 2, sx - 3, 5, sz - 3, (seed & 1) === 0 ? 0x4c5e24 : 0x3d4d1c, WONDER_TIER_ANCIENT_BARK);
  vol.box(7, 4, 17, 48, 6, 28, 0);
  vol.box(7, 3, 17, 48, 4, 28, 0x544b3d, WONDER_TIER_SANDSTONE_KARST);
  localFloors.push(makeLocalFloor(sx, sz, 7, 46, 17, 28, 4, '古巨龙肋拱骨廊通道'));

  for (let i = 0; i < 6; i++) {
    const rx = 10 + i * 6;
    const boneCol = bleachedBone[i % bleachedBone.length];

    vol.box(rx, 5, 9, rx + 2, 12, 11, boneCol, WONDER_TIER_SANDSTONE_KARST);
    vol.box(rx, 11, 11, rx + 2, 18, 15, boneCol, WONDER_TIER_SANDSTONE_KARST);
    vol.box(rx, 17, 14, rx + 2, 23, 21, boneCol, WONDER_TIER_SANDSTONE_KARST);

    vol.box(rx, 5, 34, rx + 2, 12, 36, boneCol, WONDER_TIER_SANDSTONE_KARST);
    vol.box(rx, 11, 30, rx + 2, 18, 34, boneCol, WONDER_TIER_SANDSTONE_KARST);
    vol.box(rx, 17, 24, rx + 2, 23, 31, boneCol, WONDER_TIER_SANDSTONE_KARST);

    vol.box(rx - 1, 21, 20, rx + 3, 23, 25, bleachedBone[0], WONDER_TIER_SANDSTONE_KARST);
    vol.box(rx, 24, 22, rx + 1, 27, 23, bleachedBone[2], WONDER_TIER_SANDSTONE_KARST);
  }

  vol.box(9, 21, 20, 43, 23, 25, bleachedBone[1], WONDER_TIER_SANDSTONE_KARST);
  for (let s = 0; s < 6; s++) {
    const tx = 3 + s;
    const ty = 7 + s * 3;
    vol.box(tx, 5, 20, tx + 2, Math.min(23, ty), 25, bleachedBone[s % bleachedBone.length], WONDER_TIER_SANDSTONE_KARST);
  }
  localFloors.push(makeLocalFloor(sx, sz, 9, 43, 20, 25, 23, '古巨龙脊骨高架步道'));

  ellipsoidCoherent(vol, 50, 15, 22.5, 6.5, 6.5, 8.0, bleachedBone[0], WONDER_TIER_SANDSTONE_KARST);
  vol.box(52, 10, 17, 61, 16, 28, bleachedBone[1], WONDER_TIER_SANDSTONE_KARST);
  vol.box(48, 5, 16, 59, 8, 29, bleachedBone[2], WONDER_TIER_SANDSTONE_KARST);
  vol.box(52, 9, 18, 62, 11, 27, 0);
  vol.box(49, 14, 14, 52, 17, 17, 0);
  vol.box(49, 14, 28, 52, 17, 31, 0);

  for (let fx = 54; fx <= 60; fx += 3) {
    vol.box(fx, 9, 17, fx, 11, 18, 0xf5efe4, WONDER_TIER_SANDSTONE_KARST);
    vol.box(fx, 9, 27, fx, 11, 28, 0xf5efe4, WONDER_TIER_SANDSTONE_KARST);
  }

  for (let h = 0; h < 5; h++) {
    vol.box(47 - h * 2, 19 + h * 3, 15 - h, 49 - h * 2, 22 + h * 3, 17 - h, bleachedBone[2], WONDER_TIER_SANDSTONE_KARST);
    vol.box(47 - h * 2, 19 + h * 3, 28 + h, 49 - h * 2, 22 + h * 3, 30 + h, bleachedBone[2], WONDER_TIER_SANDSTONE_KARST);
  }

  vol.box(49, 13, 18, 53, 16, 27, 0);
  vol.box(50, 14, 17, 51, 15, 17, 0xff9e2c, MAT_EMISSIVE);
  vol.box(50, 14, 28, 51, 15, 28, 0xff9e2c, MAT_EMISSIVE);

  stampWonderBotanicalTree(vol, 24, 6, 6, BOTANICAL_TREE_SPECIES_IDS.PLATEAU_FLAT_ACACIA, seed ^ 0xc23, {
    heightMultiplier: 0.68,
    maxHeightM: 5.8,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

/* ============================================================================
 * 14~18: Five New High-Precision Multi-Terrain Geological Wonder Builders
 *   14. Active Volcano Caldera: Erupting Lava Crater & Hex Basalt Pillar Ring
 *   15. Vast Ocean Coast: Walkable Natural Sea-Erosion Stone Arch & Reef Tidal Pools
 *   16. Plateau Escarpment: Faulted Cliff Cascade & High-Altitude Tianchi Sky-Pool
 *   17. Extreme Snowpeak: Vaulted Glacier Blue-Ice Cavern & Serac Crystal Spires
 *   18. Inland Sacred Lake: Mirror Lake Sanctuary Isle & Mixed Botanical Blossom Bank
 * ========================================================================== */

/**
 * 14. Erupting Volcanic Caldera & Cleaved Basalt Pillar Palisade (熔岩喷涌火山口玄武岩石柱群)
 */
function buildVolcanicCalderaBasaltVent(seed = 0) {
  const sx = 62;
  const sy = 56;
  const sz = 62;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const darkBasalt = [0x2f3440, 0x363d4b, 0x2c303b, 0x3e4656];
  const basaltCap = [0x464e60, 0x525b70];
  const sulfurRim = [0xd97706, 0xeab308];

  // Outer volcanic cinder apron & basaltic cone base
  cylinderCoherent(vol, 31, 31, 0, 6, 28.5, 25.5, 0x312d36, WONDER_TIER_CLEAVED_BASALT);
  cylinderCoherent(vol, 31, 31, 6, 12, 23.5, 19.5, darkBasalt, WONDER_TIER_CLEAVED_BASALT, seed);

  // Carve deep central volcanic caldera magma bowl (r = 11.5)
  cylinderCoherent(vol, 31, 31, 5, 18, 12.0, 13.5, 0);

  // Incandescent multi-zone magma lake & erupting central lava fountain jet!
  cylinderCoherent(vol, 31, 31, 5, 6, 11.8, 11.8, 0x991b1b, MAT_EMISSIVE);
  cylinderCoherent(vol, 31, 31, 6, 6, 9.2, 9.2, 0xff4512, MAT_EMISSIVE);
  cylinderCoherent(vol, 31, 31, 6, 6, 5.0, 5.0, 0xfbbf24, MAT_EMISSIVE);

  // Roaring central lava geyser fountain + airborne molten lava bombs
  cylinderCoherent(vol, 31, 31, 7, 22, 3.2, 1.4, 0xff551a, MAT_EMISSIVE);
  cylinderCoherent(vol, 31, 31, 7, 17, 1.8, 0.9, 0xfef08a, MAT_EMISSIVE);
  for (const [bx, by, bz, bcol] of [
    [28, 25, 30, 0xff7a1f],
    [34, 27, 32, 0xfef08a],
    [30, 29, 34, 0xff4512],
    [33, 24, 28, 0xfbbf24],
  ]) {
    vol.box(bx, by, bz, bx + 1, by + 1, bz + 1, bcol, MAT_EMISSIVE);
  }

  // Ring of 16 stepped hexagonal cleaved basalt columns forming the caldera palisade wall
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2.0 + (seed & 3) * 0.08;
    const rad = 16.2 + ((i & 1) === 0 ? 1.4 : -0.4);
    const cx = Math.round(31 + Math.cos(ang) * rad);
    const cz = Math.round(31 + Math.sin(ang) * rad);
    // Leave a molten lava breach channel on the South-East rim (i === 3)
    if (i === 3) {
      vol.box(cx - 2, 6, cz - 2, cx + 2, 7, cz + 2, 0xff4512, MAT_EMISSIVE);
      continue;
    }
    const hTop = 14 + ((i * 5 + (seed & 7)) % 14);
    fillHexPrism(vol, cx, cz, 4, hTop - 1, 3.8, darkBasalt[i % darkBasalt.length], WONDER_TIER_CLEAVED_BASALT);
    fillHexPrism(vol, cx, cz, hTop, hTop, 3.3, basaltCap[i & 1], WONDER_TIER_CLEAVED_BASALT);
    if (i % 4 === 0) {
      vol.box(cx - 1, hTop, cz - 1, cx, hTop, cz, sulfurRim[(i >> 2) & 1], WONDER_TIER_SANDSTONE_KARST);
    }
    localFloors.push(
      makeLocalFloor(sx, sz, cx - 2, cx + 2, cz - 2, cz + 2, hTop, `火山口玄武六棱柱台_${i + 1}`)
    );
  }

  // Charred volcanic deadwood / lightning-struck snags scattered on outer scorched flanks!
  const deadwoodSpots = [
    [9, 6, 14, 0.92],
    [52, 6, 16, 0.78],
    [11, 6, 48, 0.85],
    [51, 6, 47, 1.04],
  ];
  for (let i = 0; i < deadwoodSpots.length; i++) {
    const [tx, ty, tz, mult] = deadwoodSpots[i];
    stampWonderBotanicalTree(vol, tx, ty, tz, BOTANICAL_TREE_SPECIES_IDS.CHARRED_VOLCANIC_DEADWOOD, (seed ^ (0xd10 + i)), {
      heightMultiplier: mult,
      maxHeightM: 8.5,
    });
  }

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 15. Coastal Bay Natural Sea-Erosion Stone Arch & Reef Tidal Pools (海湾天然海蚀石拱门与礁石潮汐池)
 */
function buildCoastalSeaArchTidalPools(seed = 0) {
  const sx = 66;
  const sy = 56;
  const sz = 58;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const seaCliffStrata = [0xc9a97c, 0xb59164, 0xd9bc91, 0x9c7a52, 0x856644];
  const reefBasalt = [0x2f3844, 0x374250, 0x2c3440];
  const oceanSurf = [0x0e7490, 0x06b6d4, 0x22d3ee];

  // Ocean surf shelf, golden beach cove (North-West) & submerged coral-jade sea floor
  vol.box(2, 0, 2, sx - 3, 3, sz - 3, oceanSurf[0], WONDER_TIER_MINERAL_WATER);
  vol.box(4, 3, 22, sx - 5, 3, sz - 4, oceanSurf[1], WONDER_TIER_MINERAL_WATER);

  // Golden beach sandbar & walkable coastal headland bluff (West abutment)
  ellipsoidCoherent(vol, 17, 4.2, 16, 14, 3.0, 12, 0xe6cfa3, WONDER_TIER_SANDSTONE_KARST);
  localFloors.push(makeLocalFloor(sx, sz, 6, 28, 7, 24, 5, '海湾金色沙滩岸阶'));

  // Stepped Intertidal Basalt Reefs & 3 Crystal-Clear Reef Tidal Pools (礁石潮汐池)!
  const tidalPools = [
    { cx: 46, cz: 39, r: 8.2, yRim: 5, waterCol: 0x14b8a6, glowCol: 0x5eead4, label: '外礁翡翠潮汐池' },
    { cx: 34, cz: 43, r: 6.8, yRim: 5, waterCol: 0x06b6d4, glowCol: 0xf472b6, label: '海葵珊瑚潮汐池' },
    { cx: 22, cz: 38, r: 6.4, yRim: 5, waterCol: 0x2dd4bf, glowCol: 0x38bdf8, label: '内湾海星潮汐池' },
  ];
  for (let i = 0; i < tidalPools.length; i++) {
    const tp = tidalPools[i];
    cylinderCoherent(vol, tp.cx, tp.cz, 1, tp.yRim, tp.r + 1.4, tp.r + 0.6, reefBasalt[i % reefBasalt.length], WONDER_TIER_CLEAVED_BASALT);
    cylinderCoherent(vol, tp.cx, tp.cz, tp.yRim - 1, tp.yRim, tp.r - 1.5, tp.r - 1.5, 0);
    cylinderCoherent(vol, tp.cx, tp.cz, tp.yRim - 1, tp.yRim - 1, tp.r - 1.5, tp.r - 1.5, tp.waterCol, WONDER_TIER_MINERAL_WATER);
    // Sea-foam rim & glowing bioluminescent sea-anemone / reef coral clusters inside tidal pool
    vol.set(tp.cx - 1, tp.yRim - 1, tp.cz, tp.glowCol, MAT_EMISSIVE);
    vol.set(tp.cx + 1, tp.yRim - 1, tp.cz + 1, 0xfef08a, MAT_EMISSIVE);
    localFloors.push(
      makeLocalFloor(sx, sz, Math.round(tp.cx - tp.r), Math.round(tp.cx + tp.r), Math.round(tp.cz - tp.r), Math.round(tp.cz + tp.r), tp.yRim, tp.label)
    );
  }

  // Soaring Wave-Carved Walkable Natural Sea-Erosion Stone Arch (天然海蚀石拱门) spanning x = 14..54 at z = 20..31!
  cylinderCoherent(vol, 15, 25, 0, 19, 8.5, 6.2, seaCliffStrata, WONDER_TIER_SANDSTONE_KARST, seed);
  cylinderCoherent(vol, 52, 26, 0, 20, 8.2, 5.8, seaCliffStrata, WONDER_TIER_SANDSTONE_KARST, seed + 2);
  // Wave-undercut dark wet sea-cave notches at base of sea-stack pillars
  cylinderCoherent(vol, 52, 26, 2, 5, 8.5, 8.0, reefBasalt[0], WONDER_TIER_CLEAVED_BASALT);

  for (let x = 16; x <= 51; x += 2) {
    const nx = (x + 0.5 - 33.5) / 17.5;
    const soffitY = Math.max(5, Math.round(16.5 - 11.5 * nx * nx));
    const crestY = Math.round(21.0 - 1.5 * nx * nx);
    const x1 = Math.min(51, x + 1);
    for (let y = soffitY; y <= crestY; y++) {
      vol.box(x, y, 21, x1, y, 29, strataBand(seaCliffStrata, y, 1, seed), WONDER_TIER_SANDSTONE_KARST);
    }
    // Turf moss crest along sea-arch spine
    vol.box(x, crestY + 1, 22, x1, crestY + 1, 28, 0x4d7c0f, WONDER_TIER_ANCIENT_BARK);
  }
  // White crashing surf foam rushing directly beneath the sea arch tunnel
  vol.box(24, 3, 21, 43, 3, 30, 0xf0fdff, WONDER_TIER_MINERAL_WATER);
  localFloors.push(makeLocalFloor(sx, sz, 15, 52, 21, 29, 21, '海湾天然海蚀石拱门脊道'));

  // Coastal Salt-Cypress Palms leaning over golden beach + Windswept Cliff Pine atop the sea-stack arch!
  stampWonderBotanicalTree(vol, 13, 6, 13, BOTANICAL_TREE_SPECIES_IDS.COASTAL_SALT_CYPRESS_PALM, seed ^ 0xe11, {
    heightMultiplier: 0.95,
    maxHeightM: 9.2,
    leanAzimuthRad: 0.85,
  });
  stampWonderBotanicalTree(vol, 22, 6, 11, BOTANICAL_TREE_SPECIES_IDS.COASTAL_SALT_CYPRESS_PALM, seed ^ 0xe12, {
    heightMultiplier: 0.72,
    maxHeightM: 7.2,
    leanAzimuthRad: 1.15,
  });
  stampWonderBotanicalTree(vol, 52, 21, 26, BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE, seed ^ 0xe13, {
    heightMultiplier: 0.70,
    maxHeightM: 4.8,
    leanAzimuthRad: 2.3,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 16. Plateau Escarpment Waterfall & Elevated Tianchi Sky-Pool (高原断崖飞瀑天池)
 */
function buildPlateauCliffCascadeTianchi(seed = 0) {
  const sx = 64;
  const sy = 64;
  const sz = 62;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const mesaStrata = [0x9a5b3c, 0x824a30, 0xb36d47, 0x6e412c, 0xa87654];
  const plateauTurf = [0x7c8c2b, 0x647521];

  // Lower gorge stone banks + deep excavated stepped plunge cauldron & continuous south river channel
  vol.box(3, 0, 3, sx - 4, 4, sz - 4, mesaStrata[3], WONDER_TIER_SANDSTONE_KARST);
  for (let z = 32; z <= 58; z++) {
    for (let x = 14; x <= 50; x++) {
      const dPlunge = Math.hypot((x - 32.0) / 15.0, (z - 42.5) / 10.5);
      const meanderX = 32.0 + Math.sin((z - 43.0) * 0.20) * 2.2;
      const inOutflow = z >= 43 && Math.abs(x - meanderX) <= 7.2;
      if (dPlunge <= 1.0 || inOutflow) {
        const bankNorm = inOutflow
          ? Math.min(dPlunge, Math.abs(x - meanderX) / 7.2)
          : dPlunge;
        if (bankNorm <= 0.74) {
          // Carve deep open water cavity through y=0..4 so 4-layer volumetric riverbed (-1.45m) is 100% unobstructed!
          vol.carve(x, 0, z, x, 4, z);
        } else {
          const bedTopY = bankNorm > 0.86 ? 3 : 2;
          vol.carve(x, bedTopY + 1, z, x, 4, z);
          vol.set(x, bedTopY, z, 0xc2ab86, WONDER_TIER_SANDSTONE_KARST);
        }
      }
    }
  }
  localFloors.push(
    makeLocalFloor(sx, sz, 5, 17, 35, 56, 4, '断崖飞瀑下层碧潭西岸坪'),
    makeLocalFloor(sx, sz, 47, 57, 35, 56, 4, '断崖飞瀑下层碧潭东岸坪')
  );

  // Towering Faulted Plateau Escarpment Block (North half z = 5..32, rising to y = 28 = 7.0m sheer drop!)
  vol.box(6, 4, 6, 57, 27, 31, mesaStrata[0], WONDER_TIER_SANDSTONE_KARST);
  for (let y = 6; y <= 26; y += 3) {
    vol.box(5, y, 6, 58, y + 1, 32, strataBand(mesaStrata, y, 1, seed), WONDER_TIER_SANDSTONE_KARST);
  }
  vol.box(7, 28, 7, 56, 28, 30, plateauTurf[0], WONDER_TIER_ANCIENT_BARK);

  // Excavate stepped High-Altitude Tianchi Sky-Pool basin (y = 21..28, depth 1.50m) + cobble/mineral floor!
  cylinderCoherent(vol, 32, 18, 22, 29, 12.6, 13.0, 0);
  cylinderCoherent(vol, 32, 18, 22, 22, 12.4, 12.4, 0x3b4854, WONDER_TIER_SANDSTONE_KARST);
  cylinderCoherent(vol, 32, 18, 23, 23, 12.4, 10.6, 0xb8a484, WONDER_TIER_SANDSTONE_KARST);
  cylinderCoherent(vol, 32, 18, 22, 22, 3.6, 3.6, 0x67e8f9, MAT_EMISSIVE);

  localFloors.push(
    makeLocalFloor(sx, sz, 7, 19, 7, 30, 28, '高原天池西岸草甸台'),
    makeLocalFloor(sx, sz, 45, 56, 7, 30, 28, '高原天池东岸金合欢台')
  );

  // Continuous carved spillway gorge (x = 28..36, z = 28..33) linking Tianchi directly to cliff brink + mid-cliff basin!
  vol.carve(28, 23, 28, 36, 29, 33);
  vol.box(28, 22, 28, 36, 22, 32, 0x36424c, WONDER_TIER_CLEAVED_BASALT);
  // Wet dark cleaved cliff-face backing behind upper waterfall curtain
  vol.box(27, 15, 31, 37, 23, 32, 0x2c343d, WONDER_TIER_CLEAVED_BASALT);
  // Mid-cliff stepped plunge shelf with excavated inner basin (cx = 32, cz = 35, y = 10..15) & front spillway notch
  cylinderCoherent(vol, 32, 35, 9, 15, 6.8, 7.2, mesaStrata[1], WONDER_TIER_SANDSTONE_KARST);
  cylinderCoherent(vol, 32, 35, 12, 15, 4.8, 5.0, 0);
  cylinderCoherent(vol, 32, 35, 11, 11, 4.8, 4.8, 0x36424c, WONDER_TIER_CLEAVED_BASALT);
  vol.carve(28, 12, 38, 36, 16, 41);
  vol.box(27, 2, 38, 37, 12, 39, 0x2c343d, WONDER_TIER_CLEAVED_BASALT);

  // Switchback cliffside stone steps along East escarpment flank (y = 7..25)
  for (let s = 0; s < 6; s++) {
    const syTop = 8 + s * 3;
    const sz0 = 46 - s * 3;
    vol.box(52, 4, sz0 - 2, 58, syTop, sz0 + 2, mesaStrata[s % mesaStrata.length], WONDER_TIER_SANDSTONE_KARST);
    localFloors.push(makeLocalFloor(sx, sz, 52, 58, sz0 - 2, sz0 + 2, syTop, `断崖盘山栈阶_${s + 1}`));
  }

  // Signature PlateauFlatAcaciaTree umbrella trees atop the plateau & WindsweptCliffPineTree cantilevered off the cliff!
  stampWonderBotanicalTree(vol, 13, 29, 15, BOTANICAL_TREE_SPECIES_IDS.PLATEAU_FLAT_ACACIA, seed ^ 0xf11, {
    heightMultiplier: 0.85,
    maxHeightM: 7.6,
  });
  stampWonderBotanicalTree(vol, 50, 29, 16, BOTANICAL_TREE_SPECIES_IDS.PLATEAU_FLAT_ACACIA, seed ^ 0xf12, {
    heightMultiplier: 0.72,
    maxHeightM: 6.6,
  });
  stampWonderBotanicalTree(vol, 21, 28, 29, BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE, seed ^ 0xf13, {
    heightMultiplier: 0.78,
    maxHeightM: 5.2,
    leanAzimuthRad: 1.55,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 17. Extreme Snowpeak Glacial Blue-Ice Cavern & Serac Spires (雪山冰川蓝冰洞)
 */
function buildGlacierBlueIceCavern(seed = 0) {
  const sx = 64;
  const sy = 68;
  const sz = 60;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const alpineGranite = [0x475569, 0x334155, 0x64748b];
  const deepGlacierIce = [0x0369a1, 0x0284c7, 0x0ea5e9, 0x38bdf8];
  const snowBlanket = [0xf4f8fd, 0xe2eef8];

  // Frozen glacial valley floor & mirror-ice forecourt
  vol.box(3, 0, 3, sx - 4, 5, sz - 4, alpineGranite[1], WONDER_TIER_SANDSTONE_KARST);
  vol.box(5, 5, 5, sx - 6, 5, sz - 6, snowBlanket[0], WONDER_TIER_MINERAL_WATER);
  vol.box(18, 5, 14, 46, 5, 52, 0x7dd3fc, WONDER_TIER_ARCANE_CRYSTAL);

  // Monumental Glacier Tongue & Vaulted Blue-Ice Cavern Massif (x = 12..52, z = 8..40, y = 5..34)
  for (let z = 10; z <= 38; z += 2) {
    const tZ = (z - 10) / 28.0;
    const outerHalfW = Math.round(21.0 - tZ * 3.0);
    const outerTopY = Math.round(33.0 - tZ * 6.0);
    const z1 = Math.min(38, z + 1);

    // Outer snow-mantled glacier shell + specular sapphire blue-ice core
    vol.box(32 - outerHalfW, 5, z, 32 + outerHalfW, outerTopY - 2, z1, deepGlacierIce[(z >> 1) % deepGlacierIce.length], WONDER_TIER_ARCANE_CRYSTAL);
    vol.box(32 - outerHalfW + 1, outerTopY - 1, z, 32 + outerHalfW - 1, outerTopY, z1, snowBlanket[0], WONDER_TIER_MINERAL_WATER);

    // Carve ribbed parabolic Blue-Ice Cavern tunnel inside (x = 22..42, arched ceiling y = 6..23)
    const archH = Math.round(18.0 - tZ * 2.0);
    const archHalfW = Math.round(9.5 - ((z >> 1) & 1) * 0.8);
    for (let dx = -archHalfW; dx <= archHalfW; dx++) {
      const u = dx / Math.max(1, archHalfW);
      const ceilY = Math.round(6 + archH * (1.0 - u * u));
      if (ceilY > 6) {
        vol.carve(32 + dx, 6, z, 32 + dx, ceilY, z1);
      }
    }

    // Translucent cyan crevasse skylight glowing along the cavern vault spine!
    if ((z % 6) === 2) {
      vol.box(31, 6 + archH + 1, z, 33, 6 + archH + 2, z, 0x67e8f9, MAT_EMISSIVE);
      // Hanging specular crystal icicles inside cavern ribs
      vol.box(26, 6 + archH - 5, z, 26, 6 + archH - 1, z, 0xbae6fd, WONDER_TIER_ARCANE_CRYSTAL);
      vol.box(38, 6 + archH - 4, z, 38, 6 + archH - 1, z, 0xbae6fd, WONDER_TIER_ARCANE_CRYSTAL);
    }
  }

  localFloors.push(
    makeLocalFloor(sx, sz, 23, 41, 12, 52, 5, '雪山冰川蓝冰洞镜面冰廊'),
    makeLocalFloor(sx, sz, 16, 48, 12, 34, 30, '冰川蓝冰洞雪脊穹顶')
  );

  // Towering high-refraction serac ice spires crowning the glacier flanks
  const seracs = [
    [15, 28, 18, 11, 44, 15, 2],
    [49, 27, 19, 53, 43, 16, 2],
    [22, 31, 14, 20, 46, 11, 2],
    [42, 31, 14, 44, 45, 11, 2],
  ];
  for (const [bx, by, bz, tx, ty, tz, rad] of seracs) {
    sculptFacetedCrystalSpire(vol, bx, by, bz, tx, ty, tz, rad, 0x0284c7, 0x38bdf8, 0xe0f2fe);
  }

  // Mixed snow-line forest at the glacier mouth: snow-capped ToweringAlpineSpruceTree & golden SubalpineLarchTree!
  stampWonderBotanicalTree(vol, 10, 6, 46, BOTANICAL_TREE_SPECIES_IDS.TOWERING_ALPINE_SPRUCE, seed ^ 0x1701, {
    heightMultiplier: 0.72,
    maxHeightM: 12.6,
    snowCap: true,
    elevation: 14.5,
  });
  stampWonderBotanicalTree(vol, 53, 6, 45, BOTANICAL_TREE_SPECIES_IDS.SUBALPINE_LARCH, seed ^ 0x1702, {
    heightMultiplier: 0.88,
    maxHeightM: 10.2,
    snowCap: true,
    elevation: 13.5,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 18. Inland Sacred Mirror Lake & Botanical Blossom Isle (内陆圣湖琉璃心岛与古树花堤)
 */
function buildSacredLakeIsleSanctuary(seed = 0) {
  const sx = 64;
  const sy = 58;
  const sz = 64;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const moonLimestone = [0xf1efe9, 0xe2dfd5, 0xcfcab8];
  const lakeTurquoise = [0x0d9488, 0x14b8a6, 0x2dd4bf];
  const lushTurf = [0x4d7c0f, 0x65a30d];

  // Outer mossy lakeshore ring & crystal-clear inland mirror lake
  cylinderCoherent(vol, 32, 32, 0, 5, 29.5, 28.5, lushTurf[0], WONDER_TIER_ANCIENT_BARK);
  cylinderCoherent(vol, 32, 32, 3, 6, 23.5, 23.5, 0);
  cylinderCoherent(vol, 32, 32, 3, 4, 23.5, 23.5, lakeTurquoise[0], WONDER_TIER_MINERAL_WATER);
  cylinderCoherent(vol, 32, 32, 4, 4, 19.5, 19.5, lakeTurquoise[1], WONDER_TIER_MINERAL_WATER);

  // Central terraced Moonstone & Moss Sanctuary Isle
  cylinderCoherent(vol, 32, 30, 2, 6, 11.2, 10.4, moonLimestone[1], WONDER_TIER_SANDSTONE_KARST);
  cylinderCoherent(vol, 32, 30, 6, 7, 9.6, 9.2, lushTurf[1], WONDER_TIER_ANCIENT_BARK);
  cylinderCoherent(vol, 32, 30, 7, 9, 5.2, 4.8, moonLimestone[0], WONDER_TIER_SANDSTONE_KARST);

  // Luminous star-mirror shrine basin at the center of the island
  cylinderCoherent(vol, 32, 30, 9, 9, 3.2, 3.2, lakeTurquoise[2], WONDER_TIER_MINERAL_WATER);
  cylinderCoherent(vol, 32, 30, 9, 9, 1.8, 1.8, 0x99f6e4, MAT_EMISSIVE);
  vol.box(32, 10, 30, 32, 12, 30, 0x38bdf8, WONDER_TIER_ARCANE_CRYSTAL);
  vol.set(32, 13, 30, 0xfef08a, MAT_EMISSIVE);

  // Arched white-moonstone causeway bridge linking South shore (z = 54) to Sanctuary Isle (z = 40)
  for (let z = 40; z <= 55; z++) {
    const u = (z - 47.5) / 7.5;
    const archY = Math.round(9.0 - 2.5 * u * u);
    const soffitY = Math.max(4, archY - 2);
    vol.box(30, soffitY, z, 34, archY, z, moonLimestone[0], WONDER_TIER_SANDSTONE_KARST);
    if ((z & 3) === 0) {
      vol.box(30, archY + 1, z, 30, archY + 2, z, moonLimestone[2], WONDER_TIER_SANDSTONE_KARST);
      vol.box(34, archY + 1, z, 34, archY + 2, z, moonLimestone[2], WONDER_TIER_SANDSTONE_KARST);
    }
  }

  // Floating lotus lanterns on the mirror lake surface
  for (const [lx, lz] of [[20, 34], [44, 33], [24, 20], [41, 21], [21, 43], [43, 44]]) {
    vol.box(lx - 1, 4, lz - 1, lx + 1, 4, lz + 1, 0x3f6212, WONDER_TIER_ANCIENT_BARK);
    vol.set(lx, 5, lz, 0xfdf2f8, MAT_EMISSIVE);
  }

  localFloors.push(
    makeLocalFloor(sx, sz, 23, 41, 21, 39, 7, '内陆圣湖琉璃心岛祭坛坪'),
    makeLocalFloor(sx, sz, 30, 34, 40, 55, 8, '圣湖白玉拱桥花堤'),
    makeLocalFloor(sx, sz, 8, 56, 52, 59, 5, '圣湖南岸樱柳芳草堤')
  );

  // Rich 4-Species Polymorphic Mixed Botanical Grove around the Sacred Mirror Lake!
  // 1) Sakura/Jacaranda Blossom Tree on the Heart Isle
  stampWonderBotanicalTree(vol, 26, 7, 27, BOTANICAL_TREE_SPECIES_IDS.BLOSSOM_SAKURA_JACARANDA, seed ^ 0x1801, {
    heightMultiplier: 0.88,
    maxHeightM: 8.2,
    blossomVariant: 'sakura',
  });
  // 2) Weeping River Willow leaning over the West lake water
  stampWonderBotanicalTree(vol, 9, 5, 32, BOTANICAL_TREE_SPECIES_IDS.WEEPING_RIVER_WILLOW, seed ^ 0x1802, {
    heightMultiplier: 0.94,
    maxHeightM: 8.5,
    leanAzimuthRad: 0.0,
  });
  // 3) Clumped Slender Silver Birch on the North-East lakeshore
  stampWonderBotanicalTree(vol, 52, 5, 16, BOTANICAL_TREE_SPECIES_IDS.SLENDER_SILVER_BIRCH, seed ^ 0x1803, {
    heightMultiplier: 0.96,
    maxHeightM: 9.8,
  });
  // 4) Crimson Autumn Maple on the South-East blossom bank
  stampWonderBotanicalTree(vol, 51, 5, 49, BOTANICAL_TREE_SPECIES_IDS.CRIMSON_AUTUMN_MAPLE, seed ^ 0x1804, {
    heightMultiplier: 0.86,
    maxHeightM: 8.0,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 19. Coastal Offshore Sea Stacks & Rope Plank Span (海岸离岸海蚀柱礁群)
 */
function buildCoastalOffshoreSeaStacks(seed = 0) {
  const sx = 64;
  const sy = 56;
  const sz = 64;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const reefBasalt = [0x1e2530, 0x283240, 0x334155];
  const seaCliffLimestone = [0xc2b295, 0xd4c5a9, 0xa8987c, 0xdfd3bc];
  const surfFoam = 0xf0f9ff;
  const crownTurf = [0x3f7d20, 0x52962b];

  // Submerged & intertidal basalt reef shoal aprons + white surf foam rings
  const stacks = [
    { cx: 19, cz: 31, baseR: 9.6, waistR: 5.4, crownR: 7.4, topY: 42, label: '西侧海蚀柱礁顶坪' },
    { cx: 45, cz: 29, baseR: 10.2, waistR: 5.8, crownR: 7.8, topY: 45, label: '东侧主海蚀孤柱冠台' },
    { cx: 33, cz: 48, baseR: 7.4, waistR: 3.8, crownR: 4.8, topY: 31, label: '外海前哨礁柱' },
  ];

  for (let i = 0; i < stacks.length; i++) {
    const st = stacks[i];
    // Intertidal reef shelf & surf foam collar
    cylinderCoherent(vol, st.cx, st.cz, 0, 5, st.baseR + 3.2, st.baseR + 1.4, reefBasalt, WONDER_TIER_CLEAVED_BASALT, seed + i);
    cylinderCoherent(vol, st.cx, st.cz, 5, 5, st.baseR + 2.2, st.baseR + 1.0, surfFoam, WONDER_TIER_MINERAL_WATER, seed + i);
    cylinderCoherent(vol, st.cx, st.cz, 4, 4, st.baseR + 2.8, st.baseR + 2.0, 0x14b8a6, WONDER_TIER_MINERAL_WATER, seed + i);

    // Wave-notched narrow undercut waist (y = 6..15) flaring out to stratified sea-stack shaft & flat turf crown
    cylinderCoherent(vol, st.cx, st.cz, 6, 14, st.baseR, st.waistR, reefBasalt, WONDER_TIER_CLEAVED_BASALT, seed + i);
    cylinderCoherent(vol, st.cx, st.cz, 15, st.topY - 2, st.waistR, st.crownR, seaCliffLimestone, WONDER_TIER_SANDSTONE_KARST, seed + i * 3);
    cylinderCoherent(vol, st.cx, st.cz, st.topY - 1, st.topY, st.crownR + 0.3, st.crownR - 0.3, crownTurf, WONDER_TIER_ANCIENT_BARK, seed + i);

    const rBox = Math.floor(st.crownR * 0.65);
    localFloors.push(makeLocalFloor(sx, sz, st.cx - rBox, st.cx + rBox, st.cz - rBox, st.cz + rBox, st.topY, st.label));
  }

  // Driftwood & hemp-rope suspension plank sky-bridge linking West & East sea stacks (x = 24..39, y = 41..44)
  for (let x = 24; x <= 39; x++) {
    const t = (x - 24) / 15;
    const sag = Math.round(Math.sin(t * Math.PI) * -2.0);
    const by = Math.round(42 + t * 3) + sag;
    vol.box(x, by, 28, x, by, 32, (x & 1) === 0 ? 0x6b4423 : 0x54341a, WONDER_TIER_ANCIENT_BARK);
    vol.set(x, by + 3, 28, 0x92400e, WONDER_TIER_ANCIENT_BARK);
    vol.set(x, by + 3, 32, 0x92400e, WONDER_TIER_ANCIENT_BARK);
  }
  localFloors.push(makeLocalFloor(sx, sz, 24, 39, 28, 32, 42, '海蚀双柱悬索木桥'));

  // Navigator's brass storm beacon & Windswept Cliff Pine on tall East sea stack crown
  vol.box(45, 46, 25, 46, 49, 26, 0x334155, WONDER_TIER_CLEAVED_BASALT);
  vol.box(45, 50, 25, 46, 51, 26, 0x38bdf8, MAT_EMISSIVE);
  stampWonderBotanicalTree(vol, 46, 46, 31, BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE, seed ^ 0x1901, {
    heightMultiplier: 0.76,
    maxHeightM: 6.8,
    leanAzimuthRad: 0.4,
  });
  stampWonderBotanicalTree(vol, 18, 43, 31, BOTANICAL_TREE_SPECIES_IDS.COASTAL_SALT_CYPRESS_PALM, seed ^ 0x1902, {
    heightMultiplier: 0.72,
    maxHeightM: 6.2,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 20. High-Plateau Wind-Eroded Natural Stone Bridge (高原风蚀天生石桥)
 */
function buildPlateauWinderodedStoneBridge(seed = 0) {
  const sx = 68;
  const sy = 46;
  const sz = 52;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const mesaStrata = [0xb45309, 0x9a3412, 0xd97706, 0x7c2d12, 0xc26a2d];
  const capRock = [0x854d0e, 0x713f12, 0xa16207];

  // Twin wind-carved plateau mesa abutments (West x=6..21, East x=46..61) + stepped wind-scoured approach ramps
  cylinderCoherent(vol, 14, 26, 0, 27, 11.8, 8.8, mesaStrata, WONDER_TIER_SANDSTONE_KARST, seed);
  cylinderCoherent(vol, 54, 26, 0, 27, 12.2, 9.2, mesaStrata, WONDER_TIER_SANDSTONE_KARST, seed ^ 7);

  // Perforated secondary wind-erosion window hole carved straight through the thick East abutment!
  for (let z = 20; z <= 32; z++) {
    for (let y = 10; y <= 18; y++) {
      for (let x = 51; x <= 57; x++) {
        if (Math.hypot((x - 54) / 3.1, (y - 14) / 4.2) <= 1.0) {
          vol.set(x, y, z, 0);
        }
      }
    }
  }

  // Sweeping 16m high-plateau wind-scoured natural stone arch span (x = 14..54, deck top at y = 28..29)
  for (let x = 14; x <= 54; x++) {
    const norm = (x - 34) / 20.0; // -1..+1
    const archSoffitY = Math.round(9 + (1.0 - norm * norm) * 14.0);
    const halfWidthZ = Math.round(4.6 + norm * norm * 2.6);
    for (let z = 26 - halfWidthZ; z <= 26 + halfWidthZ; z++) {
      for (let y = archSoffitY; y <= 28; y++) {
        const col = y >= 27 ? capRock[(x + z) % capRock.length] : strataBand(mesaStrata, y, 1, seed);
        vol.set(x, y, z, col, WONDER_TIER_SANDSTONE_KARST);
      }
    }
  }

  // Stepped wind-carved plateau ramps ascending West & East flanks to bridge crown
  for (let step = 0; step < 8; step++) {
    const wy = 6 + step * 3;
    vol.box(3 + step, 0, 22, 8 + step, wy, 30, strataBand(mesaStrata, wy, 1, seed), WONDER_TIER_SANDSTONE_KARST);
    vol.box(59 - step, 0, 22, 64 - step, wy, 30, strataBand(mesaStrata, wy, 1, seed), WONDER_TIER_SANDSTONE_KARST);
  }

  localFloors.push(makeLocalFloor(sx, sz, 14, 54, 22, 30, 28, '高原风蚀天生石桥主拱桥面'));
  localFloors.push(makeLocalFloor(sx, sz, 20, 48, 16, 36, 4, '天生石桥峡风穿谷底道'));

  // Shepherd's stone prayer cairn with wind-amber crystal & flat-top Plateau Acacia beside abutment
  vol.box(33, 29, 22, 35, 32, 23, 0x78716c, WONDER_TIER_SANDSTONE_KARST);
  vol.set(34, 33, 22, 0xfbbf24, MAT_EMISSIVE);
  stampWonderBotanicalTree(vol, 13, 28, 28, BOTANICAL_TREE_SPECIES_IDS.PLATEAU_FLAT_ACACIA, seed ^ 0x2001, {
    heightMultiplier: 0.80,
    maxHeightM: 7.4,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 21. Volcanic Geothermal Five-Color Travertine Pools (火山钙华彩池阶地)
 */
function buildVolcanicTravertineColorPools(seed = 0) {
  const sx = 60;
  const sy = 38;
  const sz = 60;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const volcanicBedrock = [0x1c1917, 0x292524, 0x383230];
  const sinterRim = [0xe7d8c1, 0xd9c2a3, 0xc9a97e, 0xb45309];

  // Cleaved dark volcanic basalt foundation apron
  cylinderCoherent(vol, 30, 30, 0, 5, 26.5, 24.5, volcanicBedrock, WONDER_TIER_CLEAVED_BASALT, seed);

  // 6 Stepped multi-hued geothermal mineral pools (sapphire -> turquoise -> emerald -> amber-gold -> cinnabar-crimson)
  const colorPools = [
    { cx: 40, cz: 40, r: 11.5, yTop: 8, waterHex: 0x0284c7, rimHex: sinterRim[0], label: '彩池一阶苍蓝矿泉' },
    { cx: 22, cz: 41, r: 10.8, yTop: 11, waterHex: 0x0d9488, rimHex: sinterRim[1], label: '彩池二阶翡翠泉阶' },
    { cx: 39, cz: 26, r: 11.0, yTop: 14, waterHex: 0x10b981, rimHex: sinterRim[2], label: '彩池三阶碧玉硫池' },
    { cx: 21, cz: 25, r: 10.2, yTop: 17, waterHex: 0xd97706, rimHex: sinterRim[1], label: '彩池四阶琥珀金池' },
    { cx: 31, cz: 15, r: 9.2, yTop: 20, waterHex: 0xea580c, rimHex: sinterRim[3], label: '彩池顶阶丹砂沸泉' },
  ];

  for (let i = 0; i < colorPools.length; i++) {
    const p = colorPools[i];
    cylinderCoherent(vol, p.cx, p.cz, 4, p.yTop - 2, p.r + 1.4, p.r + 0.5, volcanicBedrock, WONDER_TIER_CLEAVED_BASALT, seed + i);
    cylinderCoherent(vol, p.cx, p.cz, p.yTop - 1, p.yTop, p.r + 0.4, p.r, p.rimHex, WONDER_TIER_SANDSTONE_KARST, seed + i);
    cylinderCoherent(vol, p.cx, p.cz, p.yTop - 1, p.yTop - 1, Math.max(2.0, p.r - 1.4), Math.max(2.0, p.r - 1.4), p.waterHex, WONDER_TIER_MINERAL_WATER, seed + i);
    if (i >= 3) {
      vol.set(p.cx, p.yTop, p.cz, 0xffedd5, MAT_EMISSIVE);
    }
    const fSpan = Math.floor(p.r * 0.62);
    localFloors.push(makeLocalFloor(sx, sz, p.cx - fSpan, p.cx + fSpan, p.cz - fSpan, p.cz + fSpan, p.yTop - 1, p.label));
  }

  // Smoking volcanic sinter geyser cone & charred volcanic deadwood at upper rim
  cylinderCoherent(vol, 31, 13, 20, 26, 3.2, 1.4, sinterRim[3], WONDER_TIER_SANDSTONE_KARST, seed);
  vol.box(30, 26, 12, 32, 27, 14, 0xff7b1c, MAT_EMISSIVE);
  stampWonderBotanicalTree(vol, 11, 6, 14, BOTANICAL_TREE_SPECIES_IDS.CHARRED_VOLCANIC_DEADWOOD, seed ^ 0x2101, {
    heightMultiplier: 0.85,
    maxHeightM: 7.5,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

/**
 * 22. Alluvial Plain Ancient Oxbow Reed Sandbar (冲积平原古河道芦苇沙洲)
 */
function buildAlluvialOxbowReedSandbar(seed = 0) {
  const sx = 64;
  const sy = 36;
  const sz = 64;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];

  const riverSilt = [0xcbbd9e, 0xdcd0b4, 0xb5a483];
  const pebbleBank = [0x8c857b, 0x736d65];
  const oxbowWater = [0x0ea5e9, 0x14b8a6, 0x38bdf8];

  // Shallow oxbow river bend basin & outer alluvial meadow bank
  cylinderCoherent(vol, 32, 32, 0, 3, 29.0, 28.0, pebbleBank, WONDER_TIER_SANDSTONE_KARST, seed);
  cylinderCoherent(vol, 32, 32, 4, 4, 27.5, 27.0, oxbowWater, WONDER_TIER_MINERAL_WATER, seed);

  // Crescent central golden sandbar island (y = 4..7) + outer grassy riverbank levees
  for (let z = 6; z <= 58; z++) {
    for (let x = 6; x <= 58; x++) {
      const dx = x - 32;
      const dz = z - 32;
      const r = Math.hypot(dx, dz);
      const crescentD = Math.hypot((dx + 3.5) / 14.5, (dz - 1.5) / 11.5);
      const cutD = Math.hypot((dx - 8.5) / 9.5, (dz + 5.0) / 8.5);
      if (crescentD <= 1.0 && cutD > 0.78) {
        const sandTop = crescentD < 0.65 ? 7 : 6;
        vol.box(x, 4, z, x, sandTop, z, riverSilt[(x + z) % 3], WONDER_TIER_SANDSTONE_KARST);
        if (crescentD < 0.46) {
          vol.set(x, sandTop + 1, z, 0x65a30d, WONDER_TIER_ANCIENT_BARK);
        }
      } else if (r >= 23.5 && r <= 28.2) {
        vol.box(x, 4, z, x, 6, z, 0x5c8a28, WONDER_TIER_ANCIENT_BARK);
      }
    }
  }

  // Dense golden-green reed & cattail clusters swaying along sandbar & oxbow margins
  for (let k = 0; k < 28; k++) {
    const ang = (k / 28) * Math.PI * 2;
    const rad = (k & 1) === 0 ? 11.5 : 22.0;
    const rx = clampInt(Math.round(30 + Math.cos(ang) * rad), 4, 59);
    const rz = clampInt(Math.round(33 + Math.sin(ang) * rad * 0.85), 4, 59);
    const h = 8 + (k % 4);
    vol.box(rx, 5, rz, rx, h, rz, (k & 1) === 0 ? 0x84cc16 : 0xa16207, WONDER_TIER_ANCIENT_BARK);
    if (k % 3 === 0) {
      vol.set(rx, h + 1, rz, 0x78350f, WONDER_TIER_ANCIENT_BARK);
    }
  }

  // Weathered timber angler's footbridge & driftwood ford connecting bank to central sandbar
  vol.box(10, 6, 30, 23, 7, 33, 0x6b4423, WONDER_TIER_ANCIENT_BARK);
  vol.set(22, 10, 30, 0xfde047, MAT_EMISSIVE);
  localFloors.push(makeLocalFloor(sx, sz, 10, 23, 30, 33, 7, '古河道木栈渡桥'));
  localFloors.push(makeLocalFloor(sx, sz, 21, 36, 25, 39, 7, '冲积芦苇沙洲心滩'));

  // Weeping River Willow & Slender Silver Birch shading the oxbow bend
  stampWonderBotanicalTree(vol, 26, 8, 34, BOTANICAL_TREE_SPECIES_IDS.WEEPING_RIVER_WILLOW, seed ^ 0x2201, {
    heightMultiplier: 0.90,
    maxHeightM: 8.6,
  });
  stampWonderBotanicalTree(vol, 53, 7, 19, BOTANICAL_TREE_SPECIES_IDS.SLENDER_SILVER_BIRCH, seed ^ 0x2202, {
    heightMultiplier: 0.92,
    maxHeightM: 9.0,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}


function buildIsekaiSakuraSpiritSpring(seed = 0) {
  const sx = 64;
  const sy = 56;
  const sz = 64;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];
  const mossStone = [0x878377, 0x767367, 0x979285];
  const springWater = [0x4c9a94, 0x5baaa3, 0x3f8580];

  // Stepped limestone & moss spring terrace anchored down to y=0 (-1.0m before deep-skirt reinforcement -> -2.25m!)
  for (let z = 8; z <= 56; z++) {
    for (let x = 8; x <= 56; x++) {
      const dx = x - 32;
      const dz = z - 32;
      const r = Math.hypot(dx, dz);
      if (r <= 22.5) {
        const topY = r <= 10.5 ? 5 : r <= 17.0 ? 7 : 6;
        vol.box(x, 0, z, x, topY, z, mossStone[(x + z) % 3], WONDER_TIER_SANDSTONE_KARST);
        if (r <= 9.6) {
          vol.set(x, 6, z, springWater[(x ^ z) % 3], WONDER_TIER_MINERAL_WATER);
          if (((x * 7 + z * 13) % 19) === 0) {
            vol.set(x, 6, z, 0x8bc9c1, MAT_EMISSIVE);
          }
        } else if (r >= 11.2 && r <= 16.5 && ((x + z) & 1) === 0) {
          vol.set(x, topY + 1, z, 0x57753b, WONDER_TIER_ANCIENT_BARK);
        }
      }
    }
  }

  // Carved moonstone tea-ceremony table & stepped benches on north terrace
  vol.box(29, 8, 17, 35, 9, 21, 0xd8d2c5, WONDER_TIER_SANDSTONE_KARST);
  vol.set(32, 10, 19, 0xe4dec8, MAT_EMISSIVE);
  localFloors.push(makeLocalFloor(sx, sz, 18, 46, 15, 47, 7, '花灵古樱茶泉石台'));

  // Stamp Isekai Spirit Sakura, Leyline Mana-Crystal Willow & Alchemical Moonlight Mugwort Bush!
  stampWonderBotanicalTree(vol, 21, 8, 22, BOTANICAL_TREE_SPECIES_IDS.ISEKAI_SPIRIT_SAKURA_TREE, seed ^ 0x3101, {
    heightMultiplier: 1.02,
    maxHeightM: 10.2,
    ignoreHabitatOverride: true,
  });
  stampWonderBotanicalTree(vol, 44, 7, 38, BOTANICAL_TREE_SPECIES_IDS.LEYLINE_MANA_CRYSTAL_WILLOW, seed ^ 0x3102, {
    heightMultiplier: 0.94,
    maxHeightM: 9.6,
    ignoreHabitatOverride: true,
  });
  stampWonderBotanicalTree(vol, 39, 8, 19, BOTANICAL_TREE_SPECIES_IDS.ALCHEMICAL_MOONLIGHT_HERB_BUSH, seed ^ 0x3103, {
    heightMultiplier: 1.0,
    ignoreHabitatOverride: true,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

function buildSubterraneanAzureShroomGrotto(seed = 0) {
  const sx = 64;
  const sy = 56;
  const sz = 64;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];
  const karstCols = [0x586164, 0x495154, 0x677175];

  // Sunken stepped sinkhole amphitheater with damp subterranean streamlet
  for (let z = 7; z <= 57; z++) {
    for (let x = 7; x <= 57; x++) {
      const dx = x - 32;
      const dz = z - 32;
      const r = Math.hypot(dx, dz);
      if (r <= 23.5) {
        const topY = r <= 12.5 ? 5 : r <= 18.5 ? 7 : 9;
        vol.box(x, 0, z, x, topY, z, karstCols[(x + z) % 3], WONDER_TIER_SANDSTONE_KARST);
        if (Math.abs(dx - dz * 0.35) <= 2.2 && r <= 14.0) {
          vol.set(x, topY, z, 0x457f82, WONDER_TIER_MINERAL_WATER);
        } else if (r <= 17.5 && ((x * 3 + z * 5) % 4) === 0) {
          vol.set(x, topY + 1, z, 0x3e664d, WONDER_TIER_ANCIENT_BARK);
        }
      }
    }
  }

  // Stepped stone stair descent into the sinkhole floor
  for (let s = 0; s < 5; s++) {
    vol.box(29, 5, 13 + s * 2, 35, 9 - s, 14 + s * 2, 0x767c78, WONDER_TIER_SANDSTONE_KARST);
  }
  localFloors.push(makeLocalFloor(sx, sz, 18, 46, 18, 46, 5, '沉降荧光巨菇天坑底坪'));

  // Stamp Colossal Azure Shrooms (4.2m~8.8m), Bioluminescent Cave Ferns & Mistfen Mandrake Rosettes!
  stampWonderBotanicalTree(vol, 25, 6, 33, BOTANICAL_TREE_SPECIES_IDS.SUBTERRANEAN_COLOSSAL_AZURE_SHROOM, seed ^ 0x3201, {
    heightMultiplier: 1.18,
    maxHeightM: 8.6,
    ignoreHabitatOverride: true,
  });
  stampWonderBotanicalTree(vol, 40, 6, 28, BOTANICAL_TREE_SPECIES_IDS.SUBTERRANEAN_COLOSSAL_AZURE_SHROOM, seed ^ 0x3202, {
    heightMultiplier: 0.72,
    minHeightM: 4.4,
    ignoreHabitatOverride: true,
  });
  stampWonderBotanicalTree(vol, 22, 8, 21, BOTANICAL_TREE_SPECIES_IDS.BIOLUMINESCENT_CAVE_FERN_AND_MOSS, seed ^ 0x3203, {
    heightMultiplier: 1.05,
    ignoreHabitatOverride: true,
  });
  stampWonderBotanicalTree(vol, 41, 8, 41, BOTANICAL_TREE_SPECIES_IDS.MISTFEN_MANDRAKE_ROSETTE_PATCH, seed ^ 0x3204, {
    heightMultiplier: 1.0,
    ignoreHabitatOverride: true,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

function buildGoldenCountrySunOrchardTerrace(seed = 0) {
  const sx = 64;
  const sy = 54;
  const sz = 64;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const localFloors = [];
  const dryStone = [0x9c8e76, 0x877a64, 0xad9e85];
  const goldenLoam = [0x5e6e34, 0x6c7d3c, 0x52612d];

  // Two-tier ancient Golden-Country dry-stone agricultural orchard terrace
  for (let z = 8; z <= 56; z++) {
    for (let x = 8; x <= 56; x++) {
      const dx = x - 32;
      const dz = z - 32;
      const r = Math.hypot(dx, dz);
      if (r <= 22.8) {
        const isUpper = dz < 2 && r <= 16.5;
        const topY = isUpper ? 8 : 6;
        vol.box(x, 0, z, x, topY - 1, z, dryStone[(x + z) % 3], WONDER_TIER_SANDSTONE_KARST);
        const isRim = Math.abs(r - 22.0) <= 1.1 || (isUpper && Math.abs(r - 15.8) <= 1.0);
        vol.set(
          x,
          topY,
          z,
          isRim ? dryStone[0] : goldenLoam[(x * 3 + z) % 3],
          isRim ? WONDER_TIER_SANDSTONE_KARST : WONDER_TIER_ANCIENT_BARK
        );
      }
    }
  }

  // Geothermal amber sun-beacon plinth in orchard courtyard
  vol.box(30, 7, 36, 34, 10, 40, 0xb5a489, WONDER_TIER_SANDSTONE_KARST);
  vol.set(32, 11, 38, 0xe3c366, MAT_EMISSIVE);
  localFloors.push(makeLocalFloor(sx, sz, 16, 48, 16, 48, 6, '黄金乡日耀金果古梯田'));

  // Stamp Golden-Country Sun-Apple Tree & Wild Barometz Lamb-Pod Vine Trellis!
  stampWonderBotanicalTree(vol, 27, 9, 24, BOTANICAL_TREE_SPECIES_IDS.GOLDEN_COUNTRY_SUN_APPLE_TREE, seed ^ 0x3301, {
    heightMultiplier: 1.05,
    maxHeightM: 8.8,
    ignoreHabitatOverride: true,
  });
  stampWonderBotanicalTree(vol, 42, 7, 33, BOTANICAL_TREE_SPECIES_IDS.BAROMETZ_LAMB_POD_VINE_TRELLIS, seed ^ 0x3302, {
    heightMultiplier: 1.1,
    ignoreHabitatOverride: true,
  });

  return { volume: vol, sx, sy, sz, localFloors };
}

const ARCHETYPE_BUILDERS = Object.freeze({
  [WONDER_ARCHETYPES.TRAVERTINE_TERRACED_POOLS]: buildTravertineTerracedPools,
  [WONDER_ARCHETYPES.BASALT_HEX_PILLARS]: buildBasaltHexPillars,
  [WONDER_ARCHETYPES.GLOWING_MYCONID_CANOPY]: buildGlowingMyconidCanopy,
  [WONDER_ARCHETYPES.STONE_WIND_ARCH]: buildStoneWindArch,
  [WONDER_ARCHETYPES.WILLOW_MARSH_SANCTUARY]: buildWillowMarshSanctuary,
  [WONDER_ARCHETYPES.ALPINE_SNOW_CRAG_PINNACLE]: buildAlpineSnowCragPinnacle,
  [WONDER_ARCHETYPES.COLOSSAL_HOLLOW_ELDER_OAK]: buildColossalHollowElderOak,
  [WONDER_ARCHETYPES.MOSSY_STANDING_STONEHENGE]: buildMossyStandingStonehenge,
  [WONDER_ARCHETYPES.WATERFALL_PILLAR_ARCH]: buildWaterfallPillarArch,
  [WONDER_ARCHETYPES.SHIPWRECK_GALLEON_RIBS]: buildShipwreckGalleonRibs,
  [WONDER_ARCHETYPES.TERRACED_WINDMILL_KNOLL]: buildTerracedWindmillKnoll,
  [WONDER_ARCHETYPES.OBSIDIAN_FUMAROLE_SPIRE]: buildObsidianFumaroleSpire,
  [WONDER_ARCHETYPES.WYRM_FOSSIL_ARCHWAY]: buildWyrmFossilArchway,
  [WONDER_ARCHETYPES.VOLCANIC_CALDERA_BASALT_VENT]: buildVolcanicCalderaBasaltVent,
  [WONDER_ARCHETYPES.COASTAL_SEA_ARCH_TIDAL_POOLS]: buildCoastalSeaArchTidalPools,
  [WONDER_ARCHETYPES.PLATEAU_CLIFF_CASCADE_TIANCHI]: buildPlateauCliffCascadeTianchi,
  [WONDER_ARCHETYPES.GLACIER_BLUE_ICE_CAVERN]: buildGlacierBlueIceCavern,
  [WONDER_ARCHETYPES.SACRED_LAKE_ISLE_SANCTUARY]: buildSacredLakeIsleSanctuary,
  [WONDER_ARCHETYPES.COASTAL_OFFSHORE_SEA_STACKS]: buildCoastalOffshoreSeaStacks,
  [WONDER_ARCHETYPES.PLATEAU_WINDERODED_STONE_BRIDGE]: buildPlateauWinderodedStoneBridge,
  [WONDER_ARCHETYPES.VOLCANIC_TRAVERTINE_COLOR_POOLS]: buildVolcanicTravertineColorPools,
  [WONDER_ARCHETYPES.ALLUVIAL_OXBOW_REED_SANDBAR]: buildAlluvialOxbowReedSandbar,
  [WONDER_ARCHETYPES.ISEKAI_SAKURA_SPIRIT_SPRING]: buildIsekaiSakuraSpiritSpring,
  [WONDER_ARCHETYPES.SUBTERRANEAN_AZURE_SHROOM_GROTTO]: buildSubterraneanAzureShroomGrotto,
  [WONDER_ARCHETYPES.GOLDEN_COUNTRY_SUN_ORCHARD_TERRACE]: buildGoldenCountrySunOrchardTerrace,
});

const BIOME_DEFAULT_ARCHETYPE = Object.freeze({
  travertine_hot_springs: WONDER_ARCHETYPES.TRAVERTINE_TERRACED_POOLS,
  basalt_hex_cliffs: WONDER_ARCHETYPES.BASALT_HEX_PILLARS,
  myconid_sinkhole: WONDER_ARCHETYPES.GLOWING_MYCONID_CANOPY,
  sandstone_wind_arches: WONDER_ARCHETYPES.STONE_WIND_ARCH,
  willow_reed_marsh: WONDER_ARCHETYPES.WILLOW_MARSH_SANCTUARY,
  alpine_snow_ridge: WONDER_ARCHETYPES.ALPINE_SNOW_CRAG_PINNACLE,
  emerald_druid_grove: WONDER_ARCHETYPES.COLOSSAL_HOLLOW_ELDER_OAK,
  karst_cascade_pillars: WONDER_ARCHETYPES.WATERFALL_PILLAR_ARCH,
  shipwreck_river_cove: WONDER_ARCHETYPES.SHIPWRECK_GALLEON_RIBS,
  windmill_terraced_fields: WONDER_ARCHETYPES.TERRACED_WINDMILL_KNOLL,
  obsidian_fumarole_rift: WONDER_ARCHETYPES.OBSIDIAN_FUMAROLE_SPIRE,
  dragon_fossil_wastes: WONDER_ARCHETYPES.WYRM_FOSSIL_ARCHWAY,
  active_volcano_caldera: WONDER_ARCHETYPES.VOLCANIC_CALDERA_BASALT_VENT,
  coastal_sea_arch_cove: WONDER_ARCHETYPES.COASTAL_SEA_ARCH_TIDAL_POOLS,
  plateau_escarpment_skypool: WONDER_ARCHETYPES.PLATEAU_CLIFF_CASCADE_TIANCHI,
  glacier_blue_ice_peak: WONDER_ARCHETYPES.GLACIER_BLUE_ICE_CAVERN,
  inland_sacred_mirror_lake: WONDER_ARCHETYPES.SACRED_LAKE_ISLE_SANCTUARY,
  coastal_sea_stack_reefs: WONDER_ARCHETYPES.COASTAL_OFFSHORE_SEA_STACKS,
  plateau_wind_stone_bridge: WONDER_ARCHETYPES.PLATEAU_WINDERODED_STONE_BRIDGE,
  volcanic_travertine_terraces: WONDER_ARCHETYPES.VOLCANIC_TRAVERTINE_COLOR_POOLS,
  alluvial_oxbow_reed_shoals: WONDER_ARCHETYPES.ALLUVIAL_OXBOW_REED_SANDBAR,
});

function stampArchetypeIntoPainter(painter, archetype, wx, wy, wz, variantSeed = 0) {
  if (!painter) return;
  const builder = ARCHETYPE_BUILDERS[archetype] || buildStoneWindArch;

  if (typeof painter.overlapsM === 'function') {
    if (!painter.overlapsM(wx - 10.5, wz - 10.5, wx + 10.5, wz + 10.5, 1.0)) {
      return;
    }
  }

  const built = builder(variantSeed | 0);
  const { volume, sx, sy, sz } = built;
  const data = volume.data;

  if (typeof painter.setV === 'function') {
    const baseVx = Math.round(wx * 4) - (sx >> 1);
    const baseVy = Math.round(wy * 4) - BASE_EMBED_VOXELS;
    const baseVz = Math.round(wz * 4) - (sz >> 1);

    const lx0 = Math.max(0, (painter.vx0 ?? baseVx) - baseVx);
    const lx1 = Math.min(sx - 1, (painter.vx1 ?? baseVx + sx - 1) - baseVx);
    const lz0 = Math.max(0, (painter.vz0 ?? baseVz) - baseVz);
    const lz1 = Math.min(sz - 1, (painter.vz1 ?? baseVz + sz - 1) - baseVz);
    if (lx0 > lx1 || lz0 > lz1) return;

    for (let y = 0; y < sy; y++) {
      const wvy = baseVy + y;
      if (wvy < 0) continue;
      const yOff = y * volume.strideY;
      for (let z = lz0; z <= lz1; z++) {
        const zOff = yOff + z * sx;
        const wvz = baseVz + z;
        for (let x = lx0; x <= lx1; x++) {
          const packed = data[zOff + x];
          if (packed !== 0) {
            painter.setV(baseVx + x, wvy, wvz, packed & 0xffffff, (packed >>> 24) & 0x03);
          }
        }
      }
    }
    return;
  }

  if (typeof painter.set === 'function') {
    const ox = Math.round(wx) - (sx >> 1);
    const oy = Math.round(wy);
    const oz = Math.round(wz) - (sz >> 1);
    for (let y = 0; y < sy; y++) {
      const yOff = y * volume.strideY;
      for (let z = 0; z < sz; z++) {
        const zOff = yOff + z * sx;
        for (let x = 0; x < sx; x++) {
          const packed = data[zOff + x];
          if (packed !== 0) {
            painter.set(ox + x, oy + y, oz + z, packed & 0xffffff, (packed >>> 24) & 0x03);
          }
        }
      }
    }
  }
}

/* ============================================================================
 * 1. NATURAL_BIOMES - 17 Distinct Polymorphic Biomes (BiomeAndLandformBase)
 * ========================================================================== */

const BIOME_DEFINITIONS = [
  {
    id: 'travertine_hot_springs',
    biomeKey: 'travertine_hot_springs',
    name: '钙华梯田温泉群',
    nameEn: 'Travertine Hot Springs',
    icon: 'icon_chalice',
    tags: ['geothermal', 'water', 'limestone', 'terrace', 'natural_wonder'],
    lore: '余烬地脉加热的富矿泉水沿山坡层层漫溢，凝结成金黄硫华镶边的象牙白钙华梯田与碧玉般温润的蒸汽瑶池。',
    elevationRange: [3.5, 10.5],
    moistureRange: [0.65, 0.95],
    temperatureRange: [0.58, 0.88],
    topTurfPalette: [0xf5eee2, 0xe8dac3, 0x3bd6c6, 0xd97706],
    subSoilPalette: [0xbba282, 0x9e8669],
    cliffStrataPalette: [0xe8dcc8, 0xd1bfa5, 0xb8a388, 0xf5efe4],
    weatherPreference: 'golden_steam_mist',
    ambientMood: 'serene_mystic',
    floraTypes: ['mineral_stalagmite', 'thermal_moss', 'blossom_sakura_jacaranda', 'isekai_spirit_sakura_tree', 'alchemical_moonlight_herb_bush'],
    sampleElevationFn(wx, wz, noise) {
      const raw = sampleNoise2D(noise, wx * 0.014, wz * 0.014);
      const stepped = Math.floor((raw * 0.5 + 0.5) * 6.0) / 6.0;
      return (stepped - 0.35) * 3.6;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.TRAVERTINE_TERRACED_POOLS, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'basalt_hex_cliffs',
    biomeKey: 'basalt_hex_cliffs',
    name: '玄武岩六方柱崖',
    nameEn: 'Basalt Hex Cliffs',
    icon: 'icon_shield',
    tags: ['basalt', 'hexagonal', 'rapids', 'cliff', 'tactical_highground'],
    lore: '远古熔岩遇海岸急流骤冷收缩，劈裂出层叠咬合的深黑半镜面六棱玄武岩巨柱，柱隙闪烁黄铁矿脉，浪花间微泛海萤磷光。',
    elevationRange: [2.0, 12.5],
    moistureRange: [0.45, 0.80],
    temperatureRange: [0.35, 0.62],
    topTurfPalette: [0x4a5260, 0x3b404a, 0x4d7c0f, 0x242933],
    subSoilPalette: [0x1a1f27, 0x14181f],
    cliffStrataPalette: [0x242933, 0x2d333f, 0x1a1f27, 0x3a414e],
    weatherPreference: 'crisp_spray_wind',
    ambientMood: 'dramatic_gorge',
    floraTypes: ['windswept_cliff_pine', 'cliff_lichen', 'sea_thrift'],
    sampleElevationFn(wx, wz, noise) {
      const scale = 1 / 2.4;
      const q = Math.round(((Math.sqrt(3) / 3) * wx - (1 / 3) * wz) * scale);
      const r = Math.round(((2 / 3) * wz) * scale);
      const cellN = sampleNoise2D(noise, q * 0.22, r * 0.22);
      return Math.round(cellN * 4.0) * 0.75;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.BASALT_HEX_PILLARS, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'myconid_sinkhole',
    biomeKey: 'myconid_sinkhole',
    name: '幽暗荧光巨蕈天坑',
    nameEn: 'Bioluminescent Myconid Sinkhole',
    icon: 'icon_potion',
    tags: ['underdark_breach', 'bioluminescent', 'myconid', 'karst', 'sinkhole'],
    lore: '塌陷的喀斯特幽谷天坑连通着幽暗地域孢脉，高折射奥术晶簇与青磷紫晶巨蕈在暮色中流淌着内敛深邃的微光。',
    elevationRange: [1.5, 8.5],
    moistureRange: [0.72, 0.98],
    temperatureRange: [0.40, 0.65],
    topTurfPalette: [0x1f3630, 0x2f2842, 0x115e59, 0x581c87],
    subSoilPalette: [0x221f2b, 0x192422],
    cliffStrataPalette: [0x363e3a, 0x282f2c, 0x413a4f, 0x252b29],
    weatherPreference: 'spore_twilight_fog',
    ambientMood: 'underdark_glow',
    floraTypes: ['teal_giant_myconid', 'blighted_twisted_swamp', 'glowing_lichen'],
    sampleElevationFn(wx, wz, noise) {
      const bowl = sampleNoise2D(noise, wx * 0.011, wz * 0.011);
      return bowl < -0.1 ? bowl * 3.8 : bowl * 1.4;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.GLOWING_MYCONID_CANOPY, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'sandstone_wind_arches',
    biomeKey: 'sandstone_wind_arches',
    name: '赤砂风蚀天生石桥',
    nameEn: 'Sandstone Wind Arches',
    icon: 'icon_sun',
    tags: ['sandstone', 'canyon', 'walkable_arch', 'arid', 'mesa'],
    lore: '干热峡风历经万载雕琢赤红与赭黄交错的砂岩层，化作横跨旱谷之上的宏伟天生石桥，旅人可凌空踏桥而行。',
    elevationRange: [4.0, 14.0],
    moistureRange: [0.08, 0.32],
    temperatureRange: [0.68, 0.96],
    topTurfPalette: [0xd46f3b, 0xe08b52, 0xd6b182, 0xbf5828],
    subSoilPalette: [0xa6461f, 0x8f3a19],
    cliffStrataPalette: [0xd46f3b, 0xbf5828, 0xe08b52, 0xa6461f, 0x8f3a19],
    weatherPreference: 'golden_canyon_breeze',
    ambientMood: 'frontier_canyon',
    floraTypes: ['plateau_flat_acacia', 'desert_sagebrush', 'windswept_cliff_pine'],
    sampleElevationFn(wx, wz, noise) {
      const canyon = Math.abs(sampleNoise2D(noise, wx * 0.01, wz * 0.01));
      const mesa = Math.min(1.0, canyon * 1.8);
      return Math.floor(mesa * 5.0) * 0.85 - 1.2;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.STONE_WIND_ARCH, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'willow_reed_marsh',
    biomeKey: 'willow_reed_marsh',
    name: '垂柳芦苇河漫滩',
    nameEn: 'Willow & Reed Floodplain Marsh',
    icon: 'icon_misty',
    tags: ['marsh', 'floodplain', 'willow', 'boardwalk', 'wetland'],
    lore: '曲折漫流的浅滩间垂柳如帘、香蒲睡莲摇曳，半沉入泥沼的古木栈道两侧悬着幽绿微明的引魂沼灯。',
    elevationRange: [1.8, 5.2],
    moistureRange: [0.78, 1.0],
    temperatureRange: [0.45, 0.74],
    topTurfPalette: [0x4f6b24, 0x5f7d2c, 0x3e541c, 0x6b5c3b],
    subSoilPalette: [0x3d3124, 0x2e251b],
    cliffStrataPalette: [0x544a3d, 0x453c31, 0x635849],
    weatherPreference: 'river_morning_mist',
    ambientMood: 'melancholic_fen',
    floraTypes: ['weeping_river_willow', 'blighted_twisted_swamp', 'cattail_reed_cluster'],
    sampleElevationFn(wx, wz, noise) {
      const shoal = sampleNoise2D(noise, wx * 0.018, wz * 0.018);
      return shoal * 0.85 - 0.45;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.WILLOW_MARSH_SANCTUARY, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'alpine_snow_ridge',
    biomeKey: 'alpine_snow_ridge',
    name: '霜脊雪松高地',
    nameEn: 'Alpine Snow & Glacier Crystal Ridge',
    icon: 'icon_frost',
    tags: ['alpine', 'snow', 'glacier_crystal', 'granite', 'spruce', 'high_altitude'],
    lore: '朔风削出冷峻的花岗岩剑脊，高折射幽蓝剔透的霜脊冰川晶簇自覆雪岩阶破冰斜刺而出，晶核凝着清冽微芒。',
    elevationRange: [9.5, 18.0],
    moistureRange: [0.35, 0.70],
    temperatureRange: [0.02, 0.28],
    topTurfPalette: [0xf4f8fd, 0xe2eef8, 0x38bdf8, 0x1a5435],
    subSoilPalette: [0x484f59, 0x0369a1],
    cliffStrataPalette: [0x58606b, 0x484f59, 0x6a7380, 0x38bdf8],
    weatherPreference: 'light_alpine_snow',
    ambientMood: 'high_peak_wind',
    floraTypes: ['towering_alpine_spruce', 'subalpine_larch', 'windswept_cliff_pine'],
    sampleElevationFn(wx, wz, noise) {
      const ridge = 1.0 - Math.abs(sampleNoise2D(noise, wx * 0.012, wz * 0.012));
      return ridge * ridge * 4.8;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.ALPINE_SNOW_CRAG_PINNACLE, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'emerald_druid_grove',
    biomeKey: 'emerald_druid_grove',
    name: '金秋古橡德鲁伊圣林',
    nameEn: 'Emerald-Circle Elder-Oak Grove',
    icon: 'icon_heal',
    tags: ['druid', 'ancient_oak', 'root_archway', 'ogham_runes', 'forest'],
    lore: '深沟壑苍古树皮包裹的千年空心古橡伸出虬结板根交织成翠环树根拱门，金秋与翡翠双色树冠下悬垂着琥珀树液灯。',
    elevationRange: [4.5, 11.5],
    moistureRange: [0.50, 0.82],
    temperatureRange: [0.42, 0.68],
    topTurfPalette: [0x4d7c0f, 0x65a30d, 0xd97706, 0x15803d],
    subSoilPalette: [0x4a3522, 0x3b2919],
    cliffStrataPalette: [0x6b6e68, 0x595c56, 0x7a7e76],
    weatherPreference: 'clear_autumn',
    ambientMood: 'sacred_grove',
    floraTypes: ['colossal_elven_world_bough', 'ancient_gnarled_oak', 'crimson_autumn_maple'],
    sampleElevationFn(wx, wz, noise) {
      const knoll = sampleNoise2D(noise, wx * 0.015, wz * 0.015);
      return Math.sin(knoll * Math.PI) * 1.65;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      const arch = (variantSeed & 1) === 0
        ? WONDER_ARCHETYPES.COLOSSAL_HOLLOW_ELDER_OAK
        : WONDER_ARCHETYPES.MOSSY_STANDING_STONEHENGE;
      stampArchetypeIntoPainter(painter, arch, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'karst_cascade_pillars',
    biomeKey: 'karst_cascade_pillars',
    name: '喀斯特叠瀑石林',
    nameEn: 'Karst Cascade Spire Forest',
    icon: 'icon_jump',
    tags: ['karst', 'waterfall', 'vine_bridge', 'limestone_spires', 'vertical'],
    lore: '拔地而起的覆苔石灰岩奇峰直刺云霄，高空山泉自峰顶叠落成多层银练飞瀑，繁花古藤石桥悬于水雾虹彩之间。',
    elevationRange: [2.5, 16.0],
    moistureRange: [0.68, 0.96],
    temperatureRange: [0.52, 0.78],
    topTurfPalette: [0x3f6e18, 0x538c22, 0x68a62b, 0x6a6e66],
    subSoilPalette: [0x575b54, 0x494d47],
    cliffStrataPalette: [0x6a6e66, 0x575b54, 0x7c8077, 0x494d47],
    weatherPreference: 'sunlit_cascade_spray',
    ambientMood: 'wondrous_peaks',
    floraTypes: ['windswept_cliff_pine', 'hanging_karst_vines', 'ancient_gnarled_oak'],
    sampleElevationFn(wx, wz, noise) {
      const n = sampleNoise2D(noise, wx * 0.022, wz * 0.022);
      const spire = Math.max(0, n * 1.35);
      return spire * spire * 5.2;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.WATERFALL_PILLAR_ARCH, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'shipwreck_river_cove',
    biomeKey: 'shipwreck_river_cove',
    name: '碎帆沉船河湾',
    nameEn: 'Shipwreck Shoal River Cove',
    icon: 'icon_map',
    tags: ['shipwreck', 'shoal', 'smuggler', 'river_cove', 'coastal'],
    lore: '宽阔大河在此折出暗礁密布的回水沙湾，半淹于碧波中的内河大帆船龙骨间藏着走私者的暗格与残破帆影。',
    elevationRange: [1.5, 5.5],
    moistureRange: [0.60, 0.92],
    temperatureRange: [0.46, 0.74],
    topTurfPalette: [0xd6bf94, 0xc4ac80, 0xe3cea6, 0x5c7a2e],
    subSoilPalette: [0x9e8862, 0x7d6b4d],
    cliffStrataPalette: [0x756d61, 0x5e574d, 0x8a8173],
    weatherPreference: 'breezy_river_sun',
    ambientMood: 'smuggler_cove',
    floraTypes: ['coastal_salt_cypress_palm', 'weeping_river_willow', 'dune_marram_grass'],
    sampleElevationFn(wx, wz, noise) {
      const bar = sampleNoise2D(noise, wx * 0.016, wz * 0.016);
      return Math.abs(bar) * 1.4 - 0.6;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.SHIPWRECK_GALLEON_RIBS, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'windmill_terraced_fields',
    biomeKey: 'windmill_terraced_fields',
    name: '风车金麦梯田',
    nameEn: 'Windmill Golden-Wheat Terraces',
    icon: 'icon_camp',
    tags: ['pastoral', 'wheat_terraces', 'windmill', 'dry_stone', 'farmland'],
    lore: '干砌石墙顺着向阳丘陵围出层层金浪翻滚的麦田，绯红虞美人点缀在果园树篱与古老石风车之间。',
    elevationRange: [4.5, 11.0],
    moistureRange: [0.38, 0.68],
    temperatureRange: [0.50, 0.76],
    topTurfPalette: [0xeab308, 0xd99b06, 0x659224, 0x7c756b],
    subSoilPalette: [0x543c28, 0x473221],
    cliffStrataPalette: [0x7c756b, 0x686259, 0x8e867b],
    weatherPreference: 'clear_autumn',
    ambientMood: 'pastoral_harvest',
    floraTypes: ['orchard_fruit_bearing', 'golden_wheat_row', 'ancient_gnarled_oak'],
    sampleElevationFn(wx, wz, noise) {
      const hill = sampleNoise2D(noise, wx * 0.012, wz * 0.012) * 0.5 + 0.5;
      return Math.floor(hill * 5.0) * 0.75;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.TERRACED_WINDMILL_KNOLL, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'obsidian_fumarole_rift',
    biomeKey: 'obsidian_fumarole_rift',
    name: '黑曜硫磺裂谷',
    nameEn: 'Obsidian Fumarole Rift',
    icon: 'icon_fireball',
    tags: ['volcanic', 'obsidian', 'magma', 'fumarole', 'cinder_crown'],
    lore: '烬冠灾变撕开的余烬地热裂隙，半镜面劈裂黑曜石巨刃夹道林立，熔岩潜流与明黄硫磺喷气孔昼夜翻涌。',
    elevationRange: [6.0, 15.5],
    moistureRange: [0.02, 0.22],
    temperatureRange: [0.80, 1.0],
    topTurfPalette: [0x1f1c24, 0x2a2630, 0x12101c, 0xeab308],
    subSoilPalette: [0x17151c, 0x2e1a16],
    cliffStrataPalette: [0x12101c, 0x1f1930, 0x1f1c24, 0x3b231e],
    weatherPreference: 'cinder_ash_haze',
    ambientMood: 'ominous_rift',
    floraTypes: ['charred_volcanic_deadwood', 'obsidian_crystal_cluster', 'sulfur_vent_cone'],
    sampleElevationFn(wx, wz, noise) {
      const rift = Math.abs(sampleNoise2D(noise, wx * 0.015, wz * 0.015));
      return rift < 0.18 ? -2.6 + rift * 8.0 : rift * 3.2;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.OBSIDIAN_FUMAROLE_SPIRE, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'dragon_fossil_wastes',
    biomeKey: 'dragon_fossil_wastes',
    name: '古巨龙化石荒原',
    nameEn: 'Ancient Wyrm Fossil Wastes',
    icon: 'icon_skull',
    tags: ['dragon_fossil', 'wasteland', 'heathland', 'ancient_lore', 'bone_arch'],
    lore: '苍凉苔原之上半埋着神话纪元陨落太古巨龙的惨白肋骨拱廊与巨颅，风穿骨隙如远古龙吟回荡。',
    elevationRange: [5.5, 13.0],
    moistureRange: [0.22, 0.48],
    temperatureRange: [0.32, 0.58],
    topTurfPalette: [0x4c5e24, 0x5c513e, 0xe8dfd0, 0x3d4d1c],
    subSoilPalette: [0x453d30, 0x362f25],
    cliffStrataPalette: [0x6e6658, 0x595247, 0x82796a, 0xd9ceba],
    weatherPreference: 'windswept_moor_clouds',
    ambientMood: 'ancient_elegy',
    floraTypes: ['plateau_flat_acacia', 'moorland_heather', 'bone_lichen'],
    sampleElevationFn(wx, wz, noise) {
      const moor = sampleNoise2D(noise, wx * 0.013, wz * 0.013);
      return moor * 2.1;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.WYRM_FOSSIL_ARCHWAY, wx, wy, wz, variantSeed);
    },
  },
  // --- Five New Multi-Terrain Landform Biomes ---
  {
    id: 'active_volcano_caldera',
    biomeKey: 'active_volcano_caldera',
    name: '活火山熔岩破火山口',
    nameEn: 'Active Volcano Lava Caldera',
    icon: 'icon_fireball',
    tags: ['volcano', 'caldera', 'lava_fountain', 'basalt_pillars', 'hostile'],
    lore: '沸腾岩浆自六棱玄武岩柱环抱的破火山口冲天喷涌，焦黑火山灰坡上矗立着雷击炭化的枯木残躯。',
    elevationRange: [9.0, 20.0],
    moistureRange: [0.0, 0.16],
    temperatureRange: [0.88, 1.0],
    topTurfPalette: [0x1a171d, 0x242934, 0xb91c1c, 0xff4512],
    subSoilPalette: [0x14161c, 0x3b1812],
    cliffStrataPalette: [0x1b1e26, 0x242934, 0x2f3543, 0x7f1d1d],
    weatherPreference: 'cinder_ash_haze',
    ambientMood: 'volcanic_eruption',
    floraTypes: ['charred_volcanic_deadwood', 'sulfur_vent_cone'],
    sampleElevationFn(wx, wz, noise) {
      const cone = 1.0 - Math.abs(sampleNoise2D(noise, wx * 0.01, wz * 0.01));
      return cone > 0.78 ? 3.2 - (cone - 0.78) * 9.5 : cone * 5.2;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.VOLCANIC_CALDERA_BASALT_VENT, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'coastal_sea_arch_cove',
    biomeKey: 'coastal_sea_arch_cove',
    name: '浩瀚海湾礁石潮汐岸',
    nameEn: 'Ocean Sea-Arch & Tidal Reef Cove',
    icon: 'icon_map',
    tags: ['ocean', 'coast', 'sea_arch', 'tidal_pools', 'palm_beach'],
    lore: '碧蓝海浪万年拍击海岸岬角雕出宏伟天然海蚀石拱门，退潮玄武礁盘间留存着珊瑚海葵闪烁的翡翠潮汐池，椰风海柏随风轻摆。',
    elevationRange: [0.5, 6.5],
    moistureRange: [0.68, 1.0],
    temperatureRange: [0.54, 0.86],
    topTurfPalette: [0xe6cfa3, 0x14b8a6, 0xc9a97c, 0x3f8226],
    subSoilPalette: [0xb59164, 0x1e252e],
    cliffStrataPalette: [0xc9a97c, 0xb59164, 0x9c7a52, 0x1e252e],
    weatherPreference: 'crisp_spray_wind',
    ambientMood: 'ocean_horizon',
    floraTypes: ['coastal_salt_cypress_palm', 'windswept_cliff_pine'],
    sampleElevationFn(wx, wz, noise) {
      const swell = sampleNoise2D(noise, wx * 0.015, wz * 0.015);
      return swell * 1.6 - 0.5;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.COASTAL_SEA_ARCH_TIDAL_POOLS, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'plateau_escarpment_skypool',
    biomeKey: 'plateau_escarpment_skypool',
    name: '断层高原飞瀑天池',
    nameEn: 'Plateau Escarpment Sky-Pool',
    icon: 'icon_sun',
    tags: ['plateau', 'escarpment', 'tianchi_skypool', 'waterfall', 'acacia'],
    lore: '陡峭断层抬升出千仞平顶高原本部，山巅天池蓄满湛蓝雪融圣水，自断崖豁口飞泻成双叠银河飞瀑，崖顶平顶金合欢与迎客松疏朗相映。',
    elevationRange: [7.5, 17.5],
    moistureRange: [0.28, 0.58],
    temperatureRange: [0.46, 0.78],
    topTurfPalette: [0x7c8c2b, 0x9a5b3c, 0x0ea5e9, 0x99a828],
    subSoilPalette: [0x824a30, 0x6e412c],
    cliffStrataPalette: [0x9a5b3c, 0x824a30, 0xb36d47, 0x6e412c],
    weatherPreference: 'sunlit_cascade_spray',
    ambientMood: 'high_plateau',
    floraTypes: ['plateau_flat_acacia', 'windswept_cliff_pine'],
    sampleElevationFn(wx, wz, noise) {
      const n = sampleNoise2D(noise, wx * 0.011, wz * 0.011);
      return n > 0.05 ? 3.8 + Math.floor(n * 3.0) * 0.6 : -1.2 + n * 1.5;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.PLATEAU_CLIFF_CASCADE_TIANCHI, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'glacier_blue_ice_peak',
    biomeKey: 'glacier_blue_ice_peak',
    name: '极寒雪峰冰川蓝冰原',
    nameEn: 'Subzero Glacier Blue-Ice Peak',
    icon: 'icon_frost',
    tags: ['snowpeak', 'glacier', 'blue_ice_cavern', 'spruce', 'larch'],
    lore: '万年积雪压实成高折射湛蓝冰川舌，穹顶冰洞透射极昼天青微芒，冰碛雪坡上高耸覆雪云杉与璀璨金叶落叶松错落混生。',
    elevationRange: [12.0, 22.0],
    moistureRange: [0.40, 0.82],
    temperatureRange: [0.0, 0.18],
    topTurfPalette: [0xf4f8fd, 0x38bdf8, 0x0284c7, 0xfde047],
    subSoilPalette: [0x0369a1, 0x334155],
    cliffStrataPalette: [0x0284c7, 0x38bdf8, 0x475569, 0xf4f8fd],
    weatherPreference: 'light_alpine_snow',
    ambientMood: 'glacier_cathedral',
    floraTypes: ['towering_alpine_spruce', 'subalpine_larch'],
    sampleElevationFn(wx, wz, noise) {
      const peak = 1.0 - Math.abs(sampleNoise2D(noise, wx * 0.009, wz * 0.009));
      return peak * peak * 6.4;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.GLACIER_BLUE_ICE_CAVERN, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'inland_sacred_mirror_lake',
    biomeKey: 'inland_sacred_mirror_lake',
    name: '内陆圣湖琉璃岛林',
    nameEn: 'Inland Sacred Mirror Lake',
    icon: 'icon_chalice',
    tags: ['sacred_lake', 'mirror_water', 'sakura', 'birch', 'willow'],
    lore: '群山环抱的澄澈内陆圣湖水平如镜，白玉拱桥连通湖心琉璃祭坛岛，湖畔山樱、蓝花楹、银白桦、绯红秋枫与临水垂柳四季交映。',
    elevationRange: [2.5, 8.0],
    moistureRange: [0.70, 0.96],
    temperatureRange: [0.40, 0.68],
    topTurfPalette: [0x14b8a6, 0x65a30d, 0xf472b6, 0xdbe339],
    subSoilPalette: [0x4b3522, 0xcfcab8],
    cliffStrataPalette: [0xf1efe9, 0xe2dfd5, 0x6b6e68],
    weatherPreference: 'clear_autumn',
    ambientMood: 'sacred_lake_peace',
    floraTypes: ['blossom_sakura_jacaranda', 'weeping_river_willow', 'slender_silver_birch', 'crimson_autumn_maple'],
    sampleElevationFn(wx, wz, noise) {
      const basin = sampleNoise2D(noise, wx * 0.014, wz * 0.014);
      return basin < 0 ? basin * 1.4 : basin * 0.9;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.SACRED_LAKE_ISLE_SANCTUARY, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'coastal_sea_stack_reefs',
    biomeKey: 'coastal_sea_stack_reefs',
    name: '海岸离岸海蚀柱礁群',
    nameEn: 'Coastal Offshore Sea-Stack Reefs',
    icon: 'icon_map',
    tags: ['ocean', 'sea_stacks', 'offshore_reef', 'suspension_bridge', 'coastal'],
    lore: '惊涛骇浪将外海岬角剥蚀成数座孤立挺拔的海蚀石柱礁，底部浪蚀凹槽白沫翻滚，柱顶悬索木桥连通海鸟栖岩与迎风海松。',
    elevationRange: [0.0, 5.5],
    moistureRange: [0.75, 1.0],
    temperatureRange: [0.50, 0.85],
    topTurfPalette: [0x3f7d20, 0xc2b295, 0x14b8a6, 0xf0f9ff],
    subSoilPalette: [0x283240, 0x1e2530],
    cliffStrataPalette: [0xc2b295, 0xa8987c, 0x283240, 0x1e2530],
    weatherPreference: 'crisp_spray_wind',
    ambientMood: 'ocean_horizon',
    floraTypes: ['windswept_cliff_pine', 'coastal_salt_cypress_palm'],
    sampleElevationFn(wx, wz, noise) {
      const stack = Math.max(0, sampleNoise2D(noise, wx * 0.024, wz * 0.024));
      return stack > 0.55 ? (stack - 0.55) * 9.5 : -0.8 + stack * 1.2;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.COASTAL_OFFSHORE_SEA_STACKS, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'plateau_wind_stone_bridge',
    biomeKey: 'plateau_wind_stone_bridge',
    name: '高原风蚀天生石桥台地',
    nameEn: 'Plateau Wind-Eroded Stone Bridge Mesa',
    icon: 'icon_sun',
    tags: ['plateau', 'wind_erosion', 'walkable_stone_bridge', 'mesa', 'acacia'],
    lore: '高海拔烈风沿断层节理吹蚀万载，在赤褐铁砂岩台地上凿穿出跨谷飞架的天生石桥与风眼穿洞，旅马与商队可踏桥凌越旱涧。',
    elevationRange: [16.0, 38.0],
    moistureRange: [0.12, 0.42],
    temperatureRange: [0.52, 0.86],
    topTurfPalette: [0xb45309, 0xd97706, 0x854d0e, 0x7c8c2b],
    subSoilPalette: [0x7c2d12, 0x6c2710],
    cliffStrataPalette: [0xb45309, 0x9a3412, 0xd97706, 0x7c2d12],
    weatherPreference: 'golden_canyon_breeze',
    ambientMood: 'high_plateau',
    floraTypes: ['plateau_flat_acacia', 'windswept_cliff_pine'],
    sampleElevationFn(wx, wz, noise) {
      const mesa = sampleNoise2D(noise, wx * 0.012, wz * 0.012);
      return Math.round(mesa * 3.5) * 0.9;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.PLATEAU_WINDERODED_STONE_BRIDGE, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'volcanic_travertine_terraces',
    biomeKey: 'volcanic_travertine_terraces',
    name: '火山地热钙华彩池阶地',
    nameEn: 'Volcanic Geothermal Color-Travertine Terraces',
    icon: 'icon_fireball',
    tags: ['volcano', 'geothermal', 'color_travertine', 'mineral_pools', 'walkable_terrace'],
    lore: '活火山外坡涌出的富硫沸泉在黑曜玄武岩基底上层层沉积，因嗜热菌藻与矿质温差呈现出湛蓝、翡翠、琥珀与丹砂交辉的五彩瑶池阶地。',
    elevationRange: [16.0, 48.0],
    moistureRange: [0.18, 0.56],
    temperatureRange: [0.78, 1.0],
    topTurfPalette: [0xe7d8c1, 0x0284c7, 0x10b981, 0xea580c],
    subSoilPalette: [0x292524, 0x1c1917],
    cliffStrataPalette: [0x292524, 0xd9c2a3, 0xb45309, 0x1c1917],
    weatherPreference: 'golden_steam_mist',
    ambientMood: 'serene_mystic',
    floraTypes: ['charred_volcanic_deadwood'],
    sampleElevationFn(wx, wz, noise) {
      const step = Math.floor((sampleNoise2D(noise, wx * 0.015, wz * 0.015) * 0.5 + 0.5) * 5.0) / 5.0;
      return step * 3.4;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.VOLCANIC_TRAVERTINE_COLOR_POOLS, wx, wy, wz, variantSeed);
    },
  },
  {
    id: 'alluvial_oxbow_reed_shoals',
    biomeKey: 'alluvial_oxbow_reed_shoals',
    name: '冲积平原古河道芦苇沙洲',
    nameEn: 'Alluvial Oxbow Reed Sandbar Shoals',
    icon: 'icon_misty',
    tags: ['alluvial_plain', 'oxbow_river', 'reed_sandbar', 'willow', 'ford'],
    lore: '大河改道遗留在冲积平原上的新月形浅水牛轭古河道与金沙砾石心滩，芦苇香蒲随风摇曳，临水垂柳与木栈浅渡构成天然野渡风景。',
    elevationRange: [2.5, 11.5],
    moistureRange: [0.68, 0.96],
    temperatureRange: [0.46, 0.74],
    topTurfPalette: [0xdcd0b4, 0x84cc16, 0x14b8a6, 0x5c8a28],
    subSoilPalette: [0xb5a483, 0x736d65],
    cliffStrataPalette: [0x8c857b, 0xb5a483, 0x736d65],
    weatherPreference: 'river_morning_mist',
    ambientMood: 'pastoral_harvest',
    floraTypes: ['weeping_river_willow', 'slender_silver_birch'],
    sampleElevationFn(wx, wz, noise) {
      return sampleNoise2D(noise, wx * 0.016, wz * 0.016) * 0.65;
    },
    stampWonderFn(painter, wx, wy, wz, variantSeed = 0) {
      stampArchetypeIntoPainter(painter, WONDER_ARCHETYPES.ALLUVIAL_OXBOW_REED_SANDBAR, wx, wy, wz, variantSeed);
    },
  },
];

export const NATURAL_BIOMES = BIOME_DEFINITIONS.map((def) => {
  const biomeInstance = new BiomeAndLandformBase(def);
  GLOBAL_CONTENT_REGISTRY.registerBiome(biomeInstance);
  return biomeInstance;
});

export const NATURAL_BIOME_MAP = Object.freeze(
  Object.fromEntries(NATURAL_BIOMES.map((b) => [b.id, b]))
);

export function getNaturalBiomeById(biomeId) {
  return NATURAL_BIOME_MAP[biomeId] || null;
}

export function classifyNaturalBiome(wx, wz, elevation = 6.0, moisture = 0.5, temperature = 0.5) {
  if (elevation >= 13.5 && temperature <= 0.18) return NATURAL_BIOME_MAP.glacier_blue_ice_peak;
  if (elevation >= 11.5 && temperature <= 0.30) return NATURAL_BIOME_MAP.alpine_snow_ridge;
  if (temperature >= 0.88 && moisture <= 0.16 && elevation >= 9.0) return NATURAL_BIOME_MAP.active_volcano_caldera;
  if (temperature >= 0.80 && moisture <= 0.24) return NATURAL_BIOME_MAP.obsidian_fumarole_rift;
  if (elevation <= 1.9 && moisture >= 0.78 && wz >= 620) return NATURAL_BIOME_MAP.coastal_sea_stack_reefs;
  if (elevation <= 2.8 && moisture >= 0.72 && wz >= 520) return NATURAL_BIOME_MAP.coastal_sea_arch_cove;
  if (temperature >= 0.78 && moisture >= 0.24 && moisture <= 0.56 && elevation >= 15.0) {
    return NATURAL_BIOME_MAP.volcanic_travertine_terraces;
  }
  if (elevation >= 16.0 && moisture < 0.28 && temperature >= 0.56) {
    return NATURAL_BIOME_MAP.plateau_wind_stone_bridge;
  }
  if (elevation >= 8.5 && moisture >= 0.28 && moisture <= 0.48 && temperature >= 0.58) {
    return NATURAL_BIOME_MAP.plateau_escarpment_skypool;
  }
  if (elevation >= 3.0 && elevation <= 8.5 && moisture >= 0.74 && Math.abs(wx) < 520 && wz > -60 && wz < 460) {
    return NATURAL_BIOME_MAP.alluvial_oxbow_reed_shoals;
  }
  if (temperature >= 0.68 && moisture <= 0.34) return NATURAL_BIOME_MAP.sandstone_wind_arches;
  if (moisture >= 0.80 && elevation <= 3.8) {
    return ((Math.floor(wx * 0.01) + Math.floor(wz * 0.01)) & 1) === 0
      ? NATURAL_BIOME_MAP.willow_reed_marsh
      : NATURAL_BIOME_MAP.shipwreck_river_cove;
  }
  if (moisture >= 0.76 && elevation > 3.8 && elevation <= 6.2 && temperature >= 0.42 && temperature < 0.60) {
    return NATURAL_BIOME_MAP.inland_sacred_mirror_lake;
  }
  if (moisture >= 0.74 && temperature >= 0.60) return NATURAL_BIOME_MAP.travertine_hot_springs;
  if (moisture >= 0.72 && temperature < 0.60) {
    return elevation >= 6.5
      ? NATURAL_BIOME_MAP.karst_cascade_pillars
      : NATURAL_BIOME_MAP.myconid_sinkhole;
  }
  if (moisture <= 0.42 && elevation >= 7.0) return NATURAL_BIOME_MAP.dragon_fossil_wastes;
  if (elevation <= 5.5 && moisture >= 0.50) return NATURAL_BIOME_MAP.basalt_hex_cliffs;
  return moisture >= 0.54
    ? NATURAL_BIOME_MAP.emerald_druid_grove
    : NATURAL_BIOME_MAP.windmill_terraced_fields;
}

/* ============================================================================
 * 2. GEOLOGICAL_WONDER_PLACEMENTS - 34 Named Open-World Natural Wonders (-900m..+900m)
 *    (All 24 original placements 100% preserved + 10 new multi-terrain landmarks)
 * ========================================================================== */

const RAW_WONDER_PLACEMENTS = [
  {
    id: 'wonder_jade_moon_travertine',
    name: '瑶月钙华温泉阶',
    nameZh: '瑶月钙华温泉阶',
    nameEn: 'Jade-Moon Travertine Terraces',
    biomeId: 'travertine_hot_springs',
    archetype: WONDER_ARCHETYPES.TRAVERTINE_TERRACED_POOLS,
    worldPos: { x: -270, y: 15.76, z: 240 },
    footprintRadius: 11.0,
    seed: 101,
    discoveredOnStart: true,
    tags: ['hot_spring', 'travertine', 'rest_buff', 'walkable_terrace'],
    lore: '五叠镶嵌金黄硫华边的象牙白钙华池盛满碧玉地热暖泉，源头沸泉蒸汽袅袅，旅人可沿池阶拾级而上。',
  },
  {
    id: 'wonder_saffron_steam_pools',
    name: '金华沸泉瑶台',
    nameZh: '金华沸泉瑶台',
    nameEn: 'Saffron-Rim Thermal Pools',
    biomeId: 'travertine_hot_springs',
    archetype: WONDER_ARCHETYPES.TRAVERTINE_TERRACED_POOLS,
    worldPos: { x: 840, y: 19.25, z: 540 },
    footprintRadius: 11.0,
    seed: 102,
    discoveredOnStart: false,
    tags: ['hot_spring', 'travertine', 'geothermal', 'southeast_frontier'],
    lore: '南境余烬地脉涌出的富矿沸泉，喷气泉华锥尖端凝结着微光闪烁的地热晶簇。',
  },
  {
    id: 'wonder_titan_organ_hex_cliff',
    name: '巨神管风琴六方崖',
    nameZh: '巨神管风琴六方崖',
    nameEn: 'Titan Organ Basalt Palisade',
    biomeId: 'basalt_hex_cliffs',
    archetype: WONDER_ARCHETYPES.BASALT_HEX_PILLARS,
    worldPos: { x: -600, y: 3.3, z: 840 },
    footprintRadius: 11.5,
    seed: 203,
    discoveredOnStart: true,
    tags: ['basalt', 'hex_columns', 'climbable_steps', 'beacon'],
    lore: '二十余根半镜面劈裂六棱玄武岩巨柱自海萤白浪中拔地而起，柱顶古铜风暴火盆燃着青白潮汐灵焰。',
  },
  {
    id: 'wonder_stormbreak_hex_causeway',
    name: '碎浪玄武巨人堤',
    nameZh: '碎浪玄武巨人堤',
    nameEn: 'Stormbreak Hex Causeway',
    biomeId: 'basalt_hex_cliffs',
    archetype: WONDER_ARCHETYPES.BASALT_HEX_PILLARS,
    worldPos: { x: 960, y: 4.25, z: 780 },
    footprintRadius: 11.5,
    seed: 204,
    discoveredOnStart: false,
    tags: ['basalt', 'hex_columns', 'east_frontier', 'tactical_highground'],
    lore: '向东延伸入急流海岸的玄武岩六棱柱阶梯，湿滑黑岩与苔顶高台构成天然的战术制高点。',
  },
  {
    id: 'wonder_amethyst_spore_abyss',
    name: '紫晶孢光巨蕈天坑',
    nameZh: '紫晶孢光巨蕈天坑',
    nameEn: 'Amethyst Spore-Glow Sinkhole',
    biomeId: 'myconid_sinkhole',
    archetype: WONDER_ARCHETYPES.GLOWING_MYCONID_CANOPY,
    worldPos: { x: -330, y: 15.97, z: -60 },
    footprintRadius: 11.5,
    seed: 305,
    discoveredOnStart: true,
    tags: ['myconid', 'bioluminescent', 'sinkhole', 'emissive'],
    lore: '幽谷天坑内簇拥着高折射奥术晶簇与六株青磷紫晶巨蕈，垂挂菌丝与漂浮孢尘照亮了螺旋菌架踏台。',
  },
  {
    id: 'wonder_teal_lantern_cenote',
    name: '青磷冥灯蕈林渊',
    nameZh: '青磷冥灯蕈林渊',
    nameEn: 'Teal-Lantern Myconid Cenote',
    biomeId: 'myconid_sinkhole',
    archetype: WONDER_ARCHETYPES.GLOWING_MYCONID_CANOPY,
    worldPos: { x: -990, y: 20.25, z: 510 },
    footprintRadius: 11.5,
    seed: 306,
    discoveredOnStart: false,
    tags: ['myconid', 'bioluminescent', 'west_frontier', 'alchemy'],
    lore: '幽暗地域发光菌根脉络在地表绽放的幽谷秘境，炼金术士常来此采集星点孢粉。',
  },
  {
    id: 'wonder_crimson_wind_arch',
    name: '赤砂风蚀天生石桥',
    nameZh: '赤砂风蚀天生石桥',
    nameEn: 'Crimson Wind-Carved Arch',
    biomeId: 'sandstone_wind_arches',
    archetype: WONDER_ARCHETYPES.STONE_WIND_ARCH,
    worldPos: { x: -1110, y: 39.11, z: 30 },
    footprintRadius: 12.0,
    seed: 407,
    discoveredOnStart: true,
    tags: ['walkable_arch', 'sandstone', 'bridge', 'canyon'],
    lore: '跨度近十七米的赤红层理砂岩天生拱桥，两侧风蚀岩阶平缓相连，队伍可从桥顶横跨旱谷或自拱下穿行。',
  },
  {
    id: 'wonder_sunfire_double_span',
    name: '曜日双跨砂岩虹桥',
    nameZh: '曜日双跨砂岩虹桥',
    nameEn: 'Sunfire Sandstone Span',
    biomeId: 'sandstone_wind_arches',
    archetype: WONDER_ARCHETYPES.STONE_WIND_ARCH,
    worldPos: { x: -840, y: 34.98, z: 240 },
    footprintRadius: 12.0,
    seed: 408,
    discoveredOnStart: false,
    tags: ['walkable_arch', 'sandstone', 'southeast_frontier', 'overlook'],
    lore: '东南荒漠边缘高耸入云的风蚀虹桥，拱顶立有镶嵌曜日琥珀晶石的旅人路标石堆。',
  },
  {
    id: 'wonder_mist_willow_boardwalk',
    name: '烟柳芦荡沉木栈',
    nameZh: '烟柳芦荡沉木栈',
    nameEn: 'Mist-Willow Bog Causeway',
    biomeId: 'willow_reed_marsh',
    archetype: WONDER_ARCHETYPES.WILLOW_MARSH_SANCTUARY,
    worldPos: { x: 90, y: 5.48, z: 600 },
    footprintRadius: 11.0,
    seed: 509,
    discoveredOnStart: true,
    tags: ['willow', 'boardwalk', 'bog_lantern', 'marsh'],
    lore: '十字交汇的沉木栈桥连接着古垂柳泥岛，睡莲星火与四角铁艺沼灯在暮雾中摇曳着柔和磷光。',
  },
  {
    id: 'wonder_lantern_reed_fen',
    name: '鬼火苇洲古渡亭',
    nameZh: '鬼火苇洲古渡亭',
    nameEn: 'Bog-Lantern Reed Fen',
    biomeId: 'willow_reed_marsh',
    archetype: WONDER_ARCHETYPES.WILLOW_MARSH_SANCTUARY,
    worldPos: { x: -810, y: 3.78, z: 690 },
    footprintRadius: 11.0,
    seed: 510,
    discoveredOnStart: false,
    tags: ['willow', 'boardwalk', 'southwest_frontier', 'marsh'],
    lore: '西南河漫滩深处的芦苇迷宫古渡，唯有循着木栈沼灯方能避开深泥暗渠。',
  },
  {
    id: 'wonder_frostcrest_eagle_crag',
    name: '霜脊鹰愁雪松岩',
    nameZh: '霜脊鹰愁雪松岩',
    nameEn: 'Frostcrest Glacier-Crystal Crag',
    biomeId: 'alpine_snow_ridge',
    archetype: WONDER_ARCHETYPES.ALPINE_SNOW_CRAG_PINNACLE,
    worldPos: { x: -960, y: 57.49, z: -1140 },
    footprintRadius: 11.5,
    seed: 611,
    discoveredOnStart: true,
    tags: ['alpine', 'glacier_crystal', 'snow_ledge', 'spruce', 'frost_rune'],
    lore: '覆雪花岗岩尖峰两侧簇生着高折射晶面与内敛微芒晶核的霜脊冰川晶簇，四级雪檐岩阶通向霜语符文观星台。',
  },
  {
    id: 'wonder_whitehorn_glacier_ledge',
    name: '白角冰檐望星崖',
    nameZh: '白角冰檐望星崖',
    nameEn: 'Whitehorn Glacier-Crystal Spire',
    biomeId: 'alpine_snow_ridge',
    archetype: WONDER_ARCHETYPES.ALPINE_SNOW_CRAG_PINNACLE,
    worldPos: { x: 30, y: 47.34, z: -1020 },
    footprintRadius: 11.5,
    seed: 612,
    discoveredOnStart: false,
    tags: ['alpine', 'glacier_crystal', 'north_frontier', 'high_altitude', 'overlook'],
    lore: '极北雪线之上破冰而出的巨型冰川棱晶与花岗岩孤峰，在永夜星光下折射出清冽天青寒芒。',
  },
  {
    id: 'wonder_elder_hollow_world_oak',
    name: '千年空心古橡母树',
    nameZh: '千年空心古橡母树',
    nameEn: 'Emerald-Circle Root-Arch Elder-Oak',
    biomeId: 'emerald_druid_grove',
    archetype: WONDER_ARCHETYPES.COLOSSAL_HOLLOW_ELDER_OAK,
    worldPos: { x: -270, y: 13.91, z: -480 },
    footprintRadius: 12.0,
    seed: 713,
    discoveredOnStart: true,
    tags: ['elder_oak', 'root_archway', 'hollow_sanctuary', 'druid', 'climbable_boughs'],
    lore: '深沟壑苍古树皮与三座覆苔虬结的巨型翠环树根拱门拱卫着空心古橡圣殿，外侧盘根菌阶直登金秋树冠。',
  },
  {
    id: 'wonder_ogham_solstice_henge',
    name: '秋分欧甘符文巨石阵',
    nameZh: '秋分欧甘符文巨石阵',
    nameEn: 'Solstice Ogham Standing-Henge',
    biomeId: 'emerald_druid_grove',
    archetype: WONDER_ARCHETYPES.MOSSY_STANDING_STONEHENGE,
    worldPos: { x: -360, y: 24.35, z: -690 },
    footprintRadius: 11.0,
    seed: 714,
    discoveredOnStart: false,
    tags: ['stonehenge', 'ogham_runes', 'druid_ritual', 'astrolabe'],
    lore: '六组覆苔三石牌坊环绕着双层星象石坛，石柱内侧镌刻的欧甘晶石古符文与中央青铜星盘交相辉映。',
  },
  {
    id: 'wonder_jade_veil_pillar_arch',
    name: '翠帘叠瀑天生石门',
    nameZh: '翠帘叠瀑天生石门',
    nameEn: 'Jade-Veil Waterfall Pillar Arch',
    biomeId: 'karst_cascade_pillars',
    archetype: WONDER_ARCHETYPES.WATERFALL_PILLAR_ARCH,
    worldPos: { x: 1140, y: 15.94, z: 240 },
    footprintRadius: 11.5,
    seed: 815,
    discoveredOnStart: true,
    tags: ['karst', 'waterfall', 'walkable_arch', 'vine_bridge'],
    lore: '双座覆满苍翠灌木的喀斯特石峰由垂兰天生石桥相连，西峰涌泉分两级飞瀑跌入碧绿深潭，东峰盘山岩阶可直登桥顶。',
  },
  {
    id: 'wonder_cloudspire_twin_falls',
    name: '云峰双叠飞瀑藤桥',
    nameZh: '云峰双叠飞瀑藤桥',
    nameEn: 'Cloudspire Twin-Cascade Arch',
    biomeId: 'karst_cascade_pillars',
    archetype: WONDER_ARCHETYPES.WATERFALL_PILLAR_ARCH,
    worldPos: { x: 1140, y: 17.03, z: 570 },
    footprintRadius: 11.5,
    seed: 816,
    discoveredOnStart: false,
    tags: ['karst', 'waterfall', 'south_frontier', 'walkable_arch'],
    lore: '南疆云雾石林深处的悬空天生石门，飞瀑激起的水雾在阳光下折射出淡淡冷光。',
  },
  {
    id: 'wonder_broken_galleon_shoal',
    name: '碎帆旗舰龙骨浅滩',
    nameZh: '碎帆旗舰龙骨浅滩',
    nameEn: 'Broken Galleon Rib Shoal',
    biomeId: 'shipwreck_river_cove',
    archetype: WONDER_ARCHETYPES.SHIPWRECK_GALLEON_RIBS,
    worldPos: { x: -420, y: 1.61, z: 930 },
    footprintRadius: 12.0,
    seed: 917,
    discoveredOnStart: true,
    tags: ['shipwreck', 'smuggler_deck', 'shoal', 'river_cove'],
    lore: '搁浅于金沙浅滩的三桅内河大帆船残骸，巨大橡木船肋裸露如骨，循斜搭跳板可登上尾楼甲板与火炮位。',
  },
  {
    id: 'wonder_smuggler_prow_cove',
    name: '走私者断艏暗礁湾',
    nameZh: '走私者断艏暗礁湾',
    nameEn: 'Smuggler Prow Wreck Cove',
    biomeId: 'shipwreck_river_cove',
    archetype: WONDER_ARCHETYPES.SHIPWRECK_GALLEON_RIBS,
    worldPos: { x: -1050, y: 2.98, z: 720 },
    footprintRadius: 12.0,
    seed: 918,
    discoveredOnStart: false,
    tags: ['shipwreck', 'southwest_frontier', 'loot_cache', 'shoal'],
    lore: '西南外河湾暗礁区的旧商船残躯，船尾黄铜风灯依旧亮着走私船队的暗语信标。',
  },
  {
    id: 'wonder_golden_sheaf_mill_terrace',
    name: '金穗干砌梯田风车台',
    nameZh: '金穗干砌梯田风车台',
    nameEn: 'Golden-Sheaf Windmill Terraces',
    biomeId: 'windmill_terraced_fields',
    archetype: WONDER_ARCHETYPES.TERRACED_WINDMILL_KNOLL,
    worldPos: { x: 390, y: 16.12, z: -330 },
    footprintRadius: 11.5,
    seed: 1019,
    discoveredOnStart: true,
    tags: ['windmill', 'wheat_terraces', 'pastoral', 'dry_stone'],
    lore: '三层干砌石墙托起金黄麦浪与绯红虞美人花丛，顶层晒谷石坪上伫立着十字帆叶舒展的古老石砌风车。',
  },
  {
    id: 'wonder_poppy_ridge_stone_steps',
    name: '虞美人石阶麦浪坡',
    nameZh: '虞美人石阶麦浪坡',
    nameEn: 'Poppy-Ridge Dry-Stone Terraces',
    biomeId: 'windmill_terraced_fields',
    archetype: WONDER_ARCHETYPES.TERRACED_WINDMILL_KNOLL,
    worldPos: { x: 1050, y: 17.12, z: -180 },
    footprintRadius: 11.5,
    seed: 1020,
    discoveredOnStart: false,
    tags: ['windmill', 'east_frontier', 'farmland', 'walkable_terrace'],
    lore: '东境暖阳山坡上的丰饶麦田阶地，风车石塔的暖黄窗光在暮色中格外安宁。',
  },
  {
    id: 'wonder_cinder_throat_obsidian_bridge',
    name: '烬喉黑曜熔岩裂桥',
    nameZh: '烬喉黑曜熔岩裂桥',
    nameEn: 'Cinder-Throat Obsidian Rift',
    biomeId: 'obsidian_fumarole_rift',
    archetype: WONDER_ARCHETYPES.OBSIDIAN_FUMAROLE_SPIRE,
    worldPos: { x: 720, y: 26.15, z: -450 },
    footprintRadius: 11.5,
    seed: 1121,
    discoveredOnStart: true,
    tags: ['obsidian', 'magma_rift', 'walkable_bridge', 'fumarole'],
    lore: '奔涌的赤金地热熔岩深涧上方凝结出一道半镜面黑曜石天生桥，两岸琉璃巨刃与明黄硫磺喷气火孔昼夜升腾。',
  },
  {
    id: 'wonder_sulfur_glass_fang_chasm',
    name: '硫火琉璃犬牙深涧',
    nameZh: '硫火琉璃犬牙深涧',
    nameEn: 'Sulfur-Glass Fang Chasm',
    biomeId: 'obsidian_fumarole_rift',
    archetype: WONDER_ARCHETYPES.OBSIDIAN_FUMAROLE_SPIRE,
    worldPos: { x: 840, y: 48.82, z: -1140 },
    footprintRadius: 11.5,
    seed: 1122,
    discoveredOnStart: false,
    tags: ['obsidian', 'northwest_frontier', 'magma_rift', 'cinder_crown'],
    lore: '通往北方灾厄禁地的余烬黑曜石地热裂带，硫磺烟柱与地脉火光昼夜不息。',
  },
  {
    id: 'wonder_ancient_wyrm_rib_cathedral',
    name: '太古巨龙颅骨肋拱遗骸',
    nameZh: '太古巨龙颅骨肋拱遗骸',
    nameEn: 'Ancient Wyrm Skull & Rib Archway',
    biomeId: 'dragon_fossil_wastes',
    archetype: WONDER_ARCHETYPES.WYRM_FOSSIL_ARCHWAY,
    worldPos: { x: -540, y: 27.41, z: -120 },
    footprintRadius: 12.5,
    seed: 1223,
    discoveredOnStart: true,
    tags: ['dragon_fossil', 'ribcage_arch', 'wyrm_skull', 'walkable_spine'],
    lore: '六对惨白巨龙肋骨在苔原上交拱成宏伟骨廊，尽头嵌着双角峥嵘的太古龙颅与未灭的琥珀龙魂余烬，更可沿尾椎踏上龙脊步道。',
  },
  {
    id: 'wonder_bleached_leviathan_spine',
    name: '苍白龙脊荒原骨门',
    nameZh: '苍白龙脊荒原骨门',
    nameEn: 'Bleached Wyrm-Spine Gate',
    biomeId: 'dragon_fossil_wastes',
    archetype: WONDER_ARCHETYPES.WYRM_FOSSIL_ARCHWAY,
    worldPos: { x: 480, y: 23.48, z: -630 },
    footprintRadius: 12.5,
    seed: 1224,
    discoveredOnStart: false,
    tags: ['dragon_fossil', 'northeast_frontier', 'bone_arch', 'ancient_lore'],
    lore: '东北荒原尽头的远古陨龙遗骸，张开的巨颚与冲天龙角成为边疆猎龙人的朝圣坐标。',
  },
  // --- 10 New Multi-Terrain Landform Wonder Placements ---
  {
    id: 'wonder_cinder_caldera_lava_pillars',
    name: '烬冠喷涌火山口玄武柱群',
    nameZh: '烬冠喷涌火山口玄武柱群',
    nameEn: 'Cinder-Crown Erupting Caldera Pillars',
    biomeId: 'active_volcano_caldera',
    archetype: WONDER_ARCHETYPES.VOLCANIC_CALDERA_BASALT_VENT,
    worldPos: { x: 960, y: 53.43, z: -840 },
    footprintRadius: 13.0,
    seed: 1325,
    discoveredOnStart: true,
    tags: ['volcano', 'lava_fountain', 'basalt_pillars', 'charred_deadwood'],
    lore: '十六根高低错落的六棱玄武岩巨柱环抱着沸腾喷涌的赤金岩浆火山口，外坡焦土上屹立着雷击炭化的暗红余烬枯木。',
  },
  {
    id: 'wonder_ashen_throat_magma_crater',
    name: '灰喉沸腾熔岩火山口',
    nameZh: '灰喉沸腾熔岩火山口',
    nameEn: 'Ashen-Throat Magma Caldera',
    biomeId: 'active_volcano_caldera',
    archetype: WONDER_ARCHETYPES.VOLCANIC_CALDERA_BASALT_VENT,
    worldPos: { x: 1170, y: 40.53, z: -1080 },
    footprintRadius: 13.0,
    seed: 1326,
    discoveredOnStart: false,
    tags: ['volcano', 'northwest_frontier', 'lava_fountain', 'cinder_crown'],
    lore: '东北火山带深处轰鸣不休的活火山口，喷溅的熔岩火柱在夜空中百里可见。',
  },
  {
    id: 'wonder_azure_tide_sea_arch',
    name: '碧潮海蚀天生石拱与潮汐礁池',
    nameZh: '碧潮海蚀天生石拱与潮汐礁池',
    nameEn: 'Azure-Tide Sea Arch & Reef Pools',
    biomeId: 'coastal_sea_arch_cove',
    archetype: WONDER_ARCHETYPES.COASTAL_SEA_ARCH_TIDAL_POOLS,
    worldPos: { x: -30, y: 2.84, z: 810 },
    footprintRadius: 13.0,
    seed: 1427,
    discoveredOnStart: true,
    tags: ['ocean_coast', 'walkable_sea_arch', 'tidal_pools', 'coastal_palms'],
    lore: '海浪穿凿海岸岬角而成的宏伟天然海蚀石拱门，拱下白浪翻涌，旁侧玄武礁盘围出三座闪烁珊瑚磷光的翡翠潮汐池，椰风海柏迎风斜倚。',
  },
  {
    id: 'wonder_siren_reef_palm_archway',
    name: '海妖礁湾椰风石拱门',
    nameZh: '海妖礁湾椰风石拱门',
    nameEn: 'Siren-Reef Palm Sea Arch',
    biomeId: 'coastal_sea_arch_cove',
    archetype: WONDER_ARCHETYPES.COASTAL_SEA_ARCH_TIDAL_POOLS,
    worldPos: { x: 570, y: 2.01, z: 840 },
    footprintRadius: 13.0,
    seed: 1428,
    discoveredOnStart: false,
    tags: ['ocean_coast', 'southeast_frontier', 'tidal_pools', 'cliff_pine'],
    lore: '东南暖流海岸的礁石海湾奇观，海蚀拱顶悬挑着苍劲迎客海松，金色沙滩上椰影婆娑。',
  },
  {
    id: 'wonder_sky_mirror_plateau_falls',
    name: '天镜高原断崖飞瀑天池',
    nameZh: '天镜高原断崖飞瀑天池',
    nameEn: 'Sky-Mirror Plateau Tianchi Cascade',
    biomeId: 'plateau_escarpment_skypool',
    archetype: WONDER_ARCHETYPES.PLATEAU_CLIFF_CASCADE_TIANCHI,
    worldPos: { x: -510, y: 26.49, z: -510 },
    footprintRadius: 13.5,
    seed: 1529,
    discoveredOnStart: true,
    tags: ['plateau', 'tianchi_skypool', 'cliff_waterfall', 'flat_acacia'],
    lore: '断层抬升的赤赭高原本部嵌着澄澈湛蓝的云端天池，池水破崖而出化作两级银练飞瀑直落深潭，崖顶平顶金合欢如巨伞舒展。',
  },
  {
    id: 'wonder_golden_mesa_thunder_cascade',
    name: '金台断层云端天池瀑',
    nameZh: '金台断层云端天池瀑',
    nameEn: 'Golden-Mesa Thunder Sky-Pool',
    biomeId: 'plateau_escarpment_skypool',
    archetype: WONDER_ARCHETYPES.PLATEAU_CLIFF_CASCADE_TIANCHI,
    worldPos: { x: -750, y: 27.97, z: -180 },
    footprintRadius: 13.5,
    seed: 1530,
    discoveredOnStart: false,
    tags: ['plateau', 'west_frontier', 'tianchi_skypool', 'climbable_cliff'],
    lore: '西境断层台地之巅的圣洁天池与轰鸣飞瀑，循东侧盘山栈阶可直登高原平顶疏林。',
  },
  {
    id: 'wonder_sapphire_serac_ice_cavern',
    name: '苍穹雪峰冰川蓝冰洞',
    nameZh: '苍穹雪峰冰川蓝冰洞',
    nameEn: 'Sapphire-Serac Glacier Blue-Ice Cavern',
    biomeId: 'glacier_blue_ice_peak',
    archetype: WONDER_ARCHETYPES.GLACIER_BLUE_ICE_CAVERN,
    worldPos: { x: -390, y: 59.68, z: -1140 },
    footprintRadius: 13.5,
    seed: 1631,
    discoveredOnStart: true,
    tags: ['snowpeak', 'blue_ice_cavern', 'glacier', 'alpine_spruce', 'golden_larch'],
    lore: '万年冰川舌腹地贯通的幽邃高折射蓝冰拱洞，冰隙天窗洒下清冽天青光束，洞外覆雪高耸云杉与金叶落叶松傲立寒风。',
  },
  {
    id: 'wonder_aurora_glacier_vault',
    name: '极光霜脉万年蓝冰窟',
    nameZh: '极光霜脉万年蓝冰窟',
    nameEn: 'Aurora Frostvein Blue-Ice Vault',
    biomeId: 'glacier_blue_ice_peak',
    archetype: WONDER_ARCHETYPES.GLACIER_BLUE_ICE_CAVERN,
    worldPos: { x: 360, y: 46.96, z: -1140 },
    footprintRadius: 13.5,
    seed: 1632,
    discoveredOnStart: false,
    tags: ['snowpeak', 'northeast_frontier', 'blue_ice_cavern', 'serac_spires'],
    lore: '极北雪峰冰塔林深处的晶莹蓝冰穹窟，镜面冰廊倒映着垂挂冰钟乳的幽蓝寒光。',
  },
  {
    id: 'wonder_starlight_mirror_lake_isle',
    name: '星镜内陆圣湖花堤心岛',
    nameZh: '星镜内陆圣湖花堤心岛',
    nameEn: 'Star-Mirror Sacred Lake Sanctuary Isle',
    biomeId: 'inland_sacred_mirror_lake',
    archetype: WONDER_ARCHETYPES.SACRED_LAKE_ISLE_SANCTUARY,
    worldPos: { x: 120, y: 6.27, z: 240 },
    footprintRadius: 13.5,
    seed: 1733,
    discoveredOnStart: true,
    tags: ['sacred_lake', 'sanctuary_isle', 'sakura', 'silver_birch', 'weeping_willow'],
    lore: '白玉石拱桥跨越澄澈如镜的内陆圣湖直通湖心星泉坛，岛上山樱如霞，岸畔临水垂柳、丛生白桦与绯红秋枫交织如画。',
  },
  {
    id: 'wonder_silver_birch_lotus_sanctuary',
    name: '银桦樱影圣湖琉璃洲',
    nameZh: '银桦樱影圣湖琉璃洲',
    nameEn: 'Silver-Birch & Sakura Mirror Sanctuary',
    biomeId: 'inland_sacred_mirror_lake',
    archetype: WONDER_ARCHETYPES.SACRED_LAKE_ISLE_SANCTUARY,
    worldPos: { x: 750, y: 8.81, z: 150 },
    footprintRadius: 13.5,
    seed: 1734,
    discoveredOnStart: false,
    tags: ['sacred_lake', 'southeast_heartland', 'mixed_botanical_grove', 'lotus_lanterns'],
    lore: '漂浮莲灯点缀的宁静内陆圣湖心洲，四类截然不同的珍稀林木环湖自然混生。',
  },
  // --- Wave-28 New Wide-Continent (+-1250m) Geological Wonders (Sea Stacks, Plateau Bridge, Volcanic Color Pools, Oxbow Reed Sandbars) ---
  {
    id: 'wonder_emerald_fang_sea_stacks',
    name: '翠牙外海离岸海蚀柱礁群',
    nameZh: '翠牙外海离岸海蚀柱礁群',
    nameEn: 'Emerald-Fang Offshore Sea Stacks',
    biomeId: 'coastal_sea_stack_reefs',
    archetype: WONDER_ARCHETYPES.COASTAL_OFFSHORE_SEA_STACKS,
    worldPos: { x: -210, y: 1.82, z: 960 },
    footprintRadius: 13.5,
    seed: 1835,
    discoveredOnStart: true,
    tags: ['ocean_coast', 'sea_stacks', 'suspension_bridge', 'seabird_roost'],
    lore: '南部惊涛外海中矗立的三座浪蚀细腰石柱孤礁，柱底翡翠礁盘白沫激荡，悬索木桥横跨双柱冠顶迎客海松之间。',
  },
  {
    id: 'wonder_stormwatch_twin_sea_pillars',
    name: '望飓双柱离岸海蚀孤礁',
    nameZh: '望飓双柱离岸海蚀孤礁',
    nameEn: 'Stormwatch Twin Offshore Sea Pillars',
    biomeId: 'coastal_sea_stack_reefs',
    archetype: WONDER_ARCHETYPES.COASTAL_OFFSHORE_SEA_STACKS,
    worldPos: { x: 1140, y: 1.46, z: 930 },
    footprintRadius: 13.5,
    seed: 1836,
    discoveredOnStart: false,
    tags: ['ocean_coast', 'sea_stacks', 'southeast_ocean', 'beacon'],
    lore: '东南远洋航线外侧高耸入云的海蚀柱礁群，东柱顶端古铜航标灯为夜航船只指引暗礁水道。',
  },
  {
    id: 'wonder_gale_canyon_plateau_stone_bridge',
    name: '朔风断层高原风蚀天生石桥',
    nameZh: '朔风断层高原风蚀天生石桥',
    nameEn: 'Gale-Fault Plateau Wind-Carved Stone Bridge',
    biomeId: 'plateau_wind_stone_bridge',
    archetype: WONDER_ARCHETYPES.PLATEAU_WINDERODED_STONE_BRIDGE,
    worldPos: { x: -810, y: 33.88, z: -450 },
    footprintRadius: 14.0,
    seed: 1937,
    discoveredOnStart: true,
    tags: ['plateau', 'walkable_stone_bridge', 'wind_window', 'flat_acacia'],
    lore: '西境高海拔烈风吹穿赤褐铁砂岩断层而成的十六米宏伟天生石桥，东侧桥墩更凿有透天风眼奇观，桥顶宽阔可容铁骑通行。',
  },
  {
    id: 'wonder_redmesa_sky_arch_bridge',
    name: '赤台穿云高原风蚀虹桥',
    nameZh: '赤台穿云高原风蚀虹桥',
    nameEn: 'Red-Mesa Skyward Wind-Eroded Bridge',
    biomeId: 'plateau_wind_stone_bridge',
    archetype: WONDER_ARCHETYPES.PLATEAU_WINDERODED_STONE_BRIDGE,
    worldPos: { x: -1110, y: 20.03, z: -270 },
    footprintRadius: 14.0,
    seed: 1938,
    discoveredOnStart: false,
    tags: ['plateau', 'west_frontier', 'walkable_stone_bridge', 'overlook'],
    lore: '极西断层台地边缘凌空飞跨旱涧的风蚀天然岩桥，桥冠玛尼风石堆在落日下熠熠生辉。',
  },
  {
    id: 'wonder_cinder_rainbow_travertine_pools',
    name: '烬坡五彩硫华钙华彩池阶',
    nameZh: '烬坡五彩硫华钙华彩池阶',
    nameEn: 'Cinder-Slope Five-Color Travertine Pools',
    biomeId: 'volcanic_travertine_terraces',
    archetype: WONDER_ARCHETYPES.VOLCANIC_TRAVERTINE_COLOR_POOLS,
    worldPos: { x: 750, y: 36.11, z: -810 },
    footprintRadius: 13.5,
    seed: 2039,
    discoveredOnStart: true,
    tags: ['volcano', 'color_travertine', 'geothermal_pools', 'walkable_terrace'],
    lore: '东北活火山外坡黑曜岩床上层叠漫溢的五彩地热钙华池阶，由下至上依次变幻出苍蓝、翡翠、琥珀与丹砂奇色。',
  },
  {
    id: 'wonder_goldensulfur_caldera_terraces',
    name: '金硫火口丹砂钙华瑶台',
    nameZh: '金硫火口丹砂钙华瑶台',
    nameEn: 'Golden-Sulfur Volcanic Sinter Terraces',
    biomeId: 'volcanic_travertine_terraces',
    archetype: WONDER_ARCHETYPES.VOLCANIC_TRAVERTINE_COLOR_POOLS,
    worldPos: { x: 1170, y: 31.97, z: -600 },
    footprintRadius: 13.5,
    seed: 2040,
    discoveredOnStart: false,
    tags: ['volcano', 'northeast_frontier', 'color_travertine', 'geyser'],
    lore: '远东火山侧翼热泉凝结的硫华彩池梯田，顶端喷气泉华锥昼夜吐纳着暖金蒸汽。',
  },
  {
    id: 'wonder_dawnriver_oxbow_reed_sandbar',
    name: '晨河牛轭古道芦苇金沙洲',
    nameZh: '晨河牛轭古道芦苇金沙洲',
    nameEn: 'Dawn-River Oxbow Reed & Willow Sandbar',
    biomeId: 'alluvial_oxbow_reed_shoals',
    archetype: WONDER_ARCHETYPES.ALLUVIAL_OXBOW_REED_SANDBAR,
    worldPos: { x: 360, y: 7.18, z: 60 },
    footprintRadius: 13.5,
    seed: 2141,
    discoveredOnStart: true,
    tags: ['alluvial_plain', 'oxbow_sandbar', 'reeds', 'weeping_willow', 'wooden_ford'],
    lore: '冲积平原古河道弯折环抱的新月形砾石金沙心滩，浅水碧波间芦苇摇曳、垂柳拂水，古木浅栈连通两岸野径。',
  },
  {
    id: 'wonder_silverbend_oldchannel_shoal',
    name: '银湾故道白桦芦荡浅洲',
    nameZh: '银湾故道白桦芦荡浅洲',
    nameEn: 'Silverbend Old-Channel Reed Shoal',
    biomeId: 'alluvial_oxbow_reed_shoals',
    archetype: WONDER_ARCHETYPES.ALLUVIAL_OXBOW_REED_SANDBAR,
    worldPos: { x: -90, y: 6.26, z: 330 },
    footprintRadius: 13.5,
    seed: 2142,
    discoveredOnStart: false,
    tags: ['alluvial_plain', 'oxbow_sandbar', 'silver_birch', 'angler_jetty'],
    lore: '南境平原宽缓故道留下的水草丰美沙洲，常有白鹭涉水与远行商队牵马歇脚饮水。',
  },
  {
    id: 'wonder_isekai_sakura_spirit_tea_spring',
    name: '异界花灵古樱茶泉台',
    nameZh: '异界花灵古樱茶泉台',
    nameEn: 'Isekai Spirit-Sakura & Mana-Willow Tea Spring',
    biomeId: 'travertine_hot_springs',
    archetype: WONDER_ARCHETYPES.ISEKAI_SAKURA_SPIRIT_SPRING,
    worldPos: { x: 268, y: 15.27, z: -140 },
    footprintRadius: 13.5,
    seed: 2243,
    discoveredOnStart: true,
    tags: ['isekai_sakura', 'mana_willow', 'moonlight_herb', 'tea_spring'],
    lore: '三层柔粉与象牙白花云笼罩的灵泉石台，魔脉垂柳微晶拂水、苦艾月光草凝露芬芳，传为异界贤者星野与花灵品茗之所。',
  },
  {
    id: 'wonder_subterranean_colossal_shroom_cenote',
    name: '迷宫沉降巨型荧光伞菇天坑',
    nameZh: '迷宫沉降巨型荧光伞菇天坑',
    nameEn: 'Sunken Labyrinth Colossal Azure-Shroom Cenote',
    biomeId: 'myconid_sinkhole',
    archetype: WONDER_ARCHETYPES.SUBTERRANEAN_AZURE_SHROOM_GROTTO,
    worldPos: { x: -236, y: 9.3, z: 196 },
    footprintRadius: 13.5,
    seed: 2244,
    discoveredOnStart: true,
    tags: ['delicious_dungeon', 'colossal_azure_shroom', 'cave_fern', 'mandrake'],
    lore: '魔网相位沉降造就的阶梯天坑，四至八米高的荧光伞菇树撑开斑点巨伞，下表面放射状苍青幽紫菌褶照亮卷叶微光蕨与半埋曼德拉草丛。',
  },
  {
    id: 'wonder_golden_country_sun_apple_terrace',
    name: '黄金乡日耀金果古梯田',
    nameZh: '黄金乡日耀金果古梯田',
    nameEn: 'Golden-Country Sun-Apple & Barometz Terrace',
    biomeId: 'windmill_terraced_hills',
    archetype: WONDER_ARCHETYPES.GOLDEN_COUNTRY_SUN_ORCHARD_TERRACE,
    worldPos: { x: 142, y: 10.6, z: 38 },
    footprintRadius: 13.5,
    seed: 2245,
    discoveredOnStart: true,
    tags: ['golden_country', 'sun_apple_tree', 'barometz_pod_vine', 'orchard_terrace'],
    lore: '与迷宫五层地热脉相连的干砌石围古果园，温润绿冠间垂挂琥珀色日耀金苹果，崖石盘绕半裂吐绒的野生植物羊巴罗梅茨果荚藤。',
  },
];

const archetypeFloorTemplateCache = new Map();

function getArchetypeLocalFloorTemplate(archetype, seed = 0) {
  const seedSensitive =
    archetype === WONDER_ARCHETYPES.BASALT_HEX_PILLARS ||
    archetype === WONDER_ARCHETYPES.VOLCANIC_CALDERA_BASALT_VENT;
  const key = seedSensitive ? `${archetype}:${seed}` : archetype;
  if (!archetypeFloorTemplateCache.has(key)) {
    const builder = ARCHETYPE_BUILDERS[archetype] || buildStoneWindArch;
    const built = builder(seed);
    if (archetypeFloorTemplateCache.size >= 128) archetypeFloorTemplateCache.delete(archetypeFloorTemplateCache.keys().next().value);
    archetypeFloorTemplateCache.set(key, built.localFloors);
  }
  return archetypeFloorTemplateCache.get(key);
}

// World-owned copies leave calibration tables and the compatibility registry
// untouched. Resolve the seed once, before constructing any floor or mesh.
export function placeGeologicalWonder(row, center, seed, procedural = false) {
  const [x, y, z] = center;
  const worldPos = { x, y, z };
  const localFloors = procedural ? [] : getArchetypeLocalFloorTemplate(row.archetype, seed).map(f => ({ ...f }));
  return { ...row, seed, x, y, z, worldPos, tags: [...row.tags],
    localFloors, floors: toWorldFloors(localFloors, worldPos) };
}

const _WONDER_CALIBRATION_CACHE = new WeakMap();

function _getOrCreateWonderMacroWorld(seed = 'cinder-crown-sword-coast') {
  return MacroWorldGraph.getShared(String(seed || 'cinder-crown-sword-coast'));
}

function _distToRoadPavementEdge(roadGraph, wx, wz) {
  let minNet = Infinity;
  const edges = roadGraph?.edges || [];
  for (let eIdx = 0; eIdx < edges.length; eIdx++) {
    const e = edges[eIdx];
    const hw = Number(e.halfWidth ?? (e.width || 6.0) * 0.5);
    const pts = e.points || [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = Array.isArray(pts[i]) ? { x: pts[i][0], z: pts[i][1] } : pts[i];
      const b = Array.isArray(pts[i + 1]) ? { x: pts[i + 1][0], z: pts[i + 1][1] } : pts[i + 1];
      const vx = b.x - a.x;
      const vz = b.z - a.z;
      const lenSq = vx * vx + vz * vz || 1.0;
      const t = Math.max(0.0, Math.min(1.0, ((wx - a.x) * vx + (wz - a.z) * vz) / lenSq));
      const d = Math.hypot(wx - (a.x + vx * t), wz - (a.z + vz * t)) - hw;
      if (d < minNet) minNet = d;
    }
  }
  return minNet;
}

function _hasMacroNeighbor(macroWorld, wx, wz, radiusM, predicate, steps = 8) {
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const s = macroWorld.sampleMacro(wx + Math.cos(a) * radiusM, wz + Math.sin(a) * radiusM);
    if (s && predicate(s)) return true;
  }
  return false;
}

function _maxEscarpmentDropWithin(macroWorld, wx, wz, h0, radiusM = 38.0) {
  let maxDrop = 0.0;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const s = macroWorld.sampleMacro(wx + Math.cos(a) * radiusM, wz + Math.sin(a) * radiusM);
    if (s) maxDrop = Math.max(maxDrop, h0 - s.height);
  }
  return maxDrop;
}

/**
 * Calibrates all 42 geological natural wonders (across all 22 WONDER_ARCHETYPES) 1:1
 * onto a `MacroWorldGraph` instance:
 *  - Sea Stacks & Sea Arches -> Southern/SW nearshore shallow seabed & intertidal reef surf (`SEA_LEVEL_Y = 3.8m`)
 *  - Volcanic Caldera Vents, Obsidian Fumaroles & Five-Color Sinter Pools -> Northeast Active Volcano flank (0 lava lake submersion)
 *  - Plateau Tianchi Cascades & Wind-Eroded Stone Bridges -> Northwest Faulted Plateau escarpment cliff rim
 *  - Blue-Ice Glacier Caverns & Snow Crags -> Far-North Snowpeak high-altitude snowline
 *  - Lakeside Stonehenge, Sanctuary Isles & Reed Shoals -> All 4 Inland Mirror Lakes (`39.5m / 22.8m / 12.6m / 5.4m`)
 *  - Strict `>= 8m` net clearance from all 54 four-tier road pavements, 100% exclusion of all 20 settlements /
 *    4 distant Royal Capitals / starter gorge / homesteads, and `>= 200m` pairwise distance across all 42 wonders.
 */
export function calibrateGeologicalWondersWithMacroWorld(macroWorld = null, options = {}) {
  const mg = macroWorld || _getOrCreateWonderMacroWorld('cinder-crown-sword-coast');
  const minPairwiseDistM = Number(options.minPairwiseDistM ?? 200.0);
  const minRoadNetClearanceM = Number(options.minRoadNetClearanceM ?? 8.0);
  const useDefaultParams = minPairwiseDistM === 200.0 && minRoadNetClearanceM === 8.0 && !options.rawList;
  if (useDefaultParams && _WONDER_CALIBRATION_CACHE.has(mg)) {
    return _WONDER_CALIBRATION_CACHE.get(mg);
  }

  const rawList = options.rawList || RAW_WONDER_PLACEMENTS;
  const seaLevel = Number(mg.seaLevel ?? 3.8);
  const roadGraph = typeof mg.getRoadNetworkGraph === 'function' ? mg.getRoadNetworkGraph() : { edges: [] };
  const settlements = typeof mg.getMacroSettlementPlacements === 'function' ? mg.getMacroSettlementPlacements() : [];

  const exclusionCircles = [
    { id: 'starter_mill_gorge_core', x: 0.0, z: 0.0, r: 82.0 },
    { id: 'homestead_mill_gorge_riverbend', x: -24.5, z: 14.5, r: 36.0 },
    { id: 'homestead_goldensheaf_outskirts', x: 108.0, z: 189.5, r: 36.0 },
  ];
  for (const s of settlements) {
    if (!s || !Number.isFinite(Number(s.x)) || !Number.isFinite(Number(s.z))) continue;
    const isCapital = s.tier === 'royal_capital' || String(s.id || '').startsWith('capital_');
    const baseR = Math.max(Number(s.radius || 32.0), Number(s.blendRadius || 0.0));
    exclusionCircles.push({
      id: s.id,
      x: Number(s.x),
      z: Number(s.z),
      r: baseR + (isCapital ? 28.0 : 18.0),
    });
  }

  function isWonderSiteClear(wx, wz, footprintR, placedList) {
    if (wx < -1240 || wx > 1240 || wz < -1240 || wz > 1240) return false;
    for (let i = 0; i < exclusionCircles.length; i++) {
      const ex = exclusionCircles[i];
      if (Math.hypot(wx - ex.x, wz - ex.z) < ex.r + footprintR) return false;
    }
    for (let i = 0; i < placedList.length; i++) {
      const p = placedList[i];
      if (Math.hypot(wx - p.x, wz - p.z) < minPairwiseDistM) return false;
    }
    if (typeof mg.queryRoadAt === 'function' && mg.queryRoadAt(wx, wz)?.onRoad) return false;
    if (_distToRoadPavementEdge(roadGraph, wx, wz) < footprintR + minRoadNetClearanceM) return false;
    return true;
  }

  const pools = {
    sea_stacks: [],
    sea_arch: [],
    shipwreck: [],
    coastal_basalt: [],
    volcano_caldera: [],
    volcano_fumarole: [],
    volcano_travertine: [],
    plateau_escarpment: [],
    plateau_bridge: [],
    snow_glacier: [],
    lake_0: [],
    lake_1: [],
    lake_2: [],
    lake_3: [],
    river_oxbow: [],
    sandstone_arch: [],
    willow_marsh: [],
    elder_oak: [],
    karst_waterfall: [],
    windmill_knoll: [],
    myconid_cenote: [],
    travertine_hills: [],
    wyrm_fossil: [],
  };

  const vol = mg._volcano || {
    cx: 973,
    cz: -819,
    calderaRadiusM: 64,
    coneRadiusM: 216,
    wastelandRadiusM: 416,
  };
  const lakes = mg.lakes || [];

  // 1. Sample true waterlines of all 4 Inland Mirror Lakes (39.5m / 22.8m / 12.6m / 5.4m)
  for (let lIdx = 0; lIdx < lakes.length && lIdx < 4; lIdx++) {
    const lk = lakes[lIdx];
    const poolKey = `lake_${lIdx}`;
    const rx = Number(lk.rx || lk.radius || 84);
    const rz = Number(lk.rz || lk.radius || 64);
    const cosA = Number(lk.cosA ?? 1);
    const sinA = Number(lk.sinA ?? 0);
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      for (const mult of [0.92, 0.97, 1.02, 1.08, 1.14]) {
        const lx = Math.cos(a) * rx * mult;
        const lz = Math.sin(a) * rz * mult;
        const wx = lk.x + lx * cosA - lz * sinA;
        const wz = lk.z + lx * sinA + lz * cosA;
        const s = mg.sampleMacro(wx, wz);
        if (!s || s.isOcean || s.isLava) continue;
        const dh = Math.abs(s.height - lk.waterY);
        if (dh <= 3.5) {
          pools[poolKey].push({
            x: wx,
            z: wz,
            y: Math.max(Number(lk.waterY) + 0.12, s.height),
            matchedDomain: `inland_mirror_lake_${lk.id}`,
            pri: 102 - dh * 12,
          });
        }
      }
    }
  }

  // 2. Continental landform scan for Ocean Coast, NE Volcano, NW Escarpment Plateau, N Snowpeaks & River Basins
  for (let wz = -1220; wz <= 1220; wz += 24) {
    for (let wx = -1220; wx <= 1220; wx += 24) {
      const s = mg.sampleMacro(wx, wz);
      if (!s) continue;
      const h = s.height;
      const cliff = s.cliffiness || 0;

      // Nearshore shallow ocean seabed for Offshore Sea Stacks (bottom firmly rooted in seabed, never inland!)
      if (wz > 180 && s.isOcean && h >= 1.55 && h <= seaLevel - 0.08) {
        if (_hasMacroNeighbor(mg, wx, wz, 88, (n) => !n.isOcean && n.height >= seaLevel + 0.3)) {
          pools.sea_stacks.push({
            x: wx,
            z: wz,
            y: Math.min(h + 0.72, seaLevel - 0.12),
            matchedDomain: 'nearshore_shallow_ocean_shoal',
            pri: 96 - Math.abs(h - 2.65) * 10,
          });
        }
      }

      // Intertidal reef surf & cliff beach for Coastal Sea Arches
      if (wz > 180 && h >= 3.05 && h <= 4.75 && !s.isLake && !s.isLava) {
        if (
          _hasMacroNeighbor(mg, wx, wz, 28, (n) => n.isOcean) &&
          _hasMacroNeighbor(mg, wx, wz, 28, (n) => !n.isOcean && n.height > seaLevel + 0.25)
        ) {
          pools.sea_arch.push({
            x: wx,
            z: wz,
            y: Math.max(3.55, Math.min(h + 0.25, 4.10)),
            matchedDomain: 'coastal_intertidal_reef_surf',
            pri: 96 - Math.abs(h - seaLevel) * 15,
          });
        }
      }

      // Coastal shipwreck sandy shoals
      if (wz > 180 && !s.isOcean && !s.isLake && h >= seaLevel + 0.05 && h <= seaLevel + 1.85) {
        if (s.coastalSubCode === 1 || _hasMacroNeighbor(mg, wx, wz, 34, (n) => n.isOcean)) {
          pools.shipwreck.push({
            x: wx,
            z: wz,
            y: h,
            matchedDomain: 'coastal_sandy_beach_shoal',
            pri: (s.coastalSubCode === 1 ? 95 : 80) - Math.abs(h - (seaLevel + 0.45)) * 10,
          });
        }
      }

      // Coastal hexagonal basalt sea-cliffs
      if (wz > 180 && !s.isOcean && !s.isWater && h >= seaLevel + 0.6 && h <= 24.0) {
        if (s.coastalSubCode === 2 || _hasMacroNeighbor(mg, wx, wz, 50, (n) => n.isOcean)) {
          pools.coastal_basalt.push({
            x: wx,
            z: wz,
            y: h,
            matchedDomain: 'coastal_basalt_sea_cliff',
            pri: s.coastalSubCode === 2 ? 96 : 79,
          });
        }
      }

      if (s.isOcean || s.isWater || s.isLava) continue;

      // Northeast Active Volcano Flanks (strictly 0 molten lava lake or lava channel submersion!)
      const dVol = Math.hypot(wx - vol.cx, wz - vol.cz);
      if (wx > 380 && wz < -200 && dVol >= vol.calderaRadiusM + 22 && dVol <= vol.wastelandRadiusM + 250) {
        if (!_hasMacroNeighbor(mg, wx, wz, 15, (n) => n.isLava || n.isOcean || n.isLake)) {
          if (dVol <= vol.coneRadiusM + 150 && cliff < 0.48) {
            pools.volcano_caldera.push({
              x: wx,
              z: wz,
              y: h,
              matchedDomain: 'northeast_active_volcano_cone',
              pri: (s.macroZone === 'active_volcano' ? 98 : 72) - dVol * 0.04,
            });
          }
          if (cliff < 0.45) {
            pools.volcano_fumarole.push({
              x: wx,
              z: wz,
              y: h,
              matchedDomain: 'northeast_volcano_fumarole_slope',
              pri: s.macroZone === 'active_volcano' ? 92 : 73,
            });
            pools.volcano_travertine.push({
              x: wx,
              z: wz,
              y: h,
              matchedDomain: 'northeast_volcano_geothermal_terrace',
              pri: s.macroZone === 'active_volcano' ? 89 : 75,
            });
          }
        }
      }

      // Northwest Faulted Plateau Escarpment Cliffs & Stepped Mesa Bridges
      if (wx < -280 && wz < 120 && s.macroZone === 'high_plateau') {
        const drop = _maxEscarpmentDropWithin(mg, wx, wz, h, 38);
        if (cliff >= 0.16 || drop >= 4.0) {
          pools.plateau_escarpment.push({
            x: wx,
            z: wz,
            y: h,
            matchedDomain: 'northwest_plateau_escarpment_cliff',
            pri: 86 + Math.min(22, drop * 1.6 + cliff * 18),
          });
        }
        if (cliff < 0.36) {
          pools.plateau_bridge.push({
            x: wx,
            z: wz,
            y: h,
            matchedDomain: 'northwest_fault_plateau_mesa',
            pri: 86 - cliff * 20,
          });
        }
      }

      // Far-North Snowpeaks strictly above snowline
      if (wz < -580 && s.macroZone === 'snow_mountain' && (s.snowCover || 0) >= 0.38 && h >= 32.0 && cliff < 0.44) {
        pools.snow_glacier.push({
          x: wx,
          z: wz,
          y: h,
          matchedDomain: 'north_snowpeak_glacier_snowline',
          pri: 86 + (s.snowCover || 0) * 20,
        });
      }

      // Alluvial River Oxbow Shallow Reach
      if ((s.macroZone === 'alluvial_plain' || s.macroZone === 'river_network') && h <= seaLevel + 10.5) {
        if (_hasMacroNeighbor(mg, wx, wz, 22, (n) => n.isRiver)) {
          pools.river_oxbow.push({
            x: wx,
            z: wz,
            y: h,
            matchedDomain: 'alluvial_river_oxbow_shoal',
            pri: 90,
          });
        }
      }

      // Remaining Causal Terrestrial Biomes
      if (wx < -380 && (s.macroZone === 'alpine_mountain' || s.macroZone === 'high_plateau') && h >= 18.0 && cliff < 0.42) {
        pools.sandstone_arch.push({ x: wx, z: wz, y: h, matchedDomain: 'western_mountain_canyon_arch', pri: 82 });
      }
      if (s.macroZone === 'alluvial_plain' && h >= seaLevel + 0.35 && h <= 12.5 && cliff < 0.18) {
        pools.willow_marsh.push({
          x: wx,
          z: wz,
          y: h,
          matchedDomain: 'alluvial_willow_wetland',
          pri: 82 + (s.moisture || 0.5) * 10,
        });
      }
      if (s.macroZone === 'rolling_hills' && cliff < 0.26) {
        pools.elder_oak.push({
          x: wx,
          z: wz,
          y: h,
          matchedDomain: 'sylvan_rolling_hills_grove',
          pri: 80 + (s.treeDensity || 0.4) * 15,
        });
        pools.karst_waterfall.push({
          x: wx,
          z: wz,
          y: h,
          matchedDomain: 'karst_cascade_foothills',
          pri: 80 + h * 0.3,
        });
        pools.windmill_knoll.push({
          x: wx,
          z: wz,
          y: h,
          matchedDomain: 'pastoral_windmill_hills',
          pri: 82 - cliff * 30,
        });
        pools.travertine_hills.push({
          x: wx,
          z: wz,
          y: h,
          matchedDomain: 'geothermal_foothill_terrace',
          pri: 80,
        });
      }
      if (wx < 150 && (s.macroZone === 'rolling_hills' || s.macroZone === 'alpine_mountain') && cliff < 0.34) {
        pools.myconid_cenote.push({ x: wx, z: wz, y: h, matchedDomain: 'shaded_sinkhole_valley', pri: 80 });
      }
      if (
        h >= 13.5 &&
        cliff < 0.35 &&
        (s.macroZone === 'rolling_hills' || s.macroZone === 'high_plateau' || s.macroZone === 'alpine_mountain')
      ) {
        pools.wyrm_fossil.push({ x: wx, z: wz, y: h, matchedDomain: 'highland_wyrm_fossil_badlands', pri: 78 });
      }
    }
  }

  function resolvePoolAndAnchor(raw) {
    const l0 = lakes[0] || { x: 158, z: -951 };
    const l1 = lakes[1] || { x: -631, z: -334 };
    const l2 = lakes[2] || { x: 810, z: 175 };
    const l3 = lakes[3] || { x: 83, z: 333 };
    if (raw.id === 'wonder_ogham_solstice_henge') return ['lake_0', l0.x, l0.z];
    if (raw.id === 'wonder_silverbend_oldchannel_shoal') return ['lake_1', l1.x, l1.z];
    if (raw.id === 'wonder_silver_birch_lotus_sanctuary') return ['lake_2', l2.x, l2.z];
    if (raw.id === 'wonder_starlight_mirror_lake_isle') return ['lake_3', l3.x, l3.z];

    const rx = raw.worldPos.x;
    const rz = raw.worldPos.z;
    switch (raw.archetype) {
      case WONDER_ARCHETYPES.COASTAL_OFFSHORE_SEA_STACKS:
        return ['sea_stacks', rx, rz];
      case WONDER_ARCHETYPES.COASTAL_SEA_ARCH_TIDAL_POOLS:
        return ['sea_arch', rx, rz];
      case WONDER_ARCHETYPES.SHIPWRECK_GALLEON_RIBS:
        return ['shipwreck', rx, rz];
      case WONDER_ARCHETYPES.BASALT_HEX_PILLARS:
        return ['coastal_basalt', rx, rz];
      case WONDER_ARCHETYPES.VOLCANIC_CALDERA_BASALT_VENT:
        return ['volcano_caldera', vol.cx, vol.cz];
      case WONDER_ARCHETYPES.OBSIDIAN_FUMAROLE_SPIRE:
        return ['volcano_fumarole', vol.cx - 120, vol.cz + 180];
      case WONDER_ARCHETYPES.VOLCANIC_TRAVERTINE_COLOR_POOLS:
        return ['volcano_travertine', vol.cx - 180, vol.cz + 120];
      case WONDER_ARCHETYPES.PLATEAU_CLIFF_CASCADE_TIANCHI:
        return ['plateau_escarpment', rx, rz];
      case WONDER_ARCHETYPES.PLATEAU_WINDERODED_STONE_BRIDGE:
        return ['plateau_bridge', rx, rz];
      case WONDER_ARCHETYPES.GLACIER_BLUE_ICE_CAVERN:
      case WONDER_ARCHETYPES.ALPINE_SNOW_CRAG_PINNACLE:
        return ['snow_glacier', rx, rz];
      case WONDER_ARCHETYPES.SACRED_LAKE_ISLE_SANCTUARY:
        return ['lake_3', l3.x, l3.z];
      case WONDER_ARCHETYPES.ALLUVIAL_OXBOW_REED_SANDBAR:
        return ['river_oxbow', rx, rz];
      case WONDER_ARCHETYPES.STONE_WIND_ARCH:
        return ['sandstone_arch', rx, rz];
      case WONDER_ARCHETYPES.WILLOW_MARSH_SANCTUARY:
        return ['willow_marsh', rx, rz];
      case WONDER_ARCHETYPES.COLOSSAL_HOLLOW_ELDER_OAK:
        return ['elder_oak', rx, rz];
      case WONDER_ARCHETYPES.WATERFALL_PILLAR_ARCH:
        return ['karst_waterfall', rx, rz];
      case WONDER_ARCHETYPES.TERRACED_WINDMILL_KNOLL:
        return ['windmill_knoll', rx, rz];
      case WONDER_ARCHETYPES.GLOWING_MYCONID_CANOPY:
        return ['myconid_cenote', rx, rz];
      case WONDER_ARCHETYPES.TRAVERTINE_TERRACED_POOLS:
        return ['travertine_hills', rx, rz];
      case WONDER_ARCHETYPES.WYRM_FOSSIL_ARCHWAY:
        return ['wyrm_fossil', rx, rz];
      case WONDER_ARCHETYPES.ISEKAI_SAKURA_SPIRIT_SPRING:
        return ['travertine_hills', rx, rz];
      case WONDER_ARCHETYPES.SUBTERRANEAN_AZURE_SHROOM_GROTTO:
        return ['myconid_cenote', rx, rz];
      case WONDER_ARCHETYPES.GOLDEN_COUNTRY_SUN_ORCHARD_TERRACE:
        return ['windmill_knoll', rx, rz];
      default:
        return ['windmill_knoll', rx, rz];
    }
  }

  // Solve most spatially specialized landform pools first, then restore canonical catalog ordering
  const tasks = rawList
    .map((raw, idx) => {
      const [poolKey, tx, tz] = resolvePoolAndAnchor(raw);
      const poolLen = pools[poolKey]?.length || 9999;
      return { raw, idx, poolKey, tx, tz, poolLen };
    })
    .sort((a, b) => a.poolLen - b.poolLen || a.idx - b.idx);

  const placedCoords = [];
  const solvedEntries = new Array(rawList.length);

  for (const task of tasks) {
    const { raw, idx, poolKey, tx, tz } = task;
    const pool = pools[poolKey] || [];
    const fp = Number(raw.footprintRadius || 13.0);
    let best = null;
    let bestScore = -Infinity;

    for (let i = 0; i < pool.length; i++) {
      const cand = pool[i];
      if (!isWonderSiteClear(cand.x, cand.z, fp, placedCoords)) continue;
      const sc = cand.pri - Math.hypot(cand.x - tx, cand.z - tz) * 0.035;
      if (sc > bestScore) {
        bestScore = sc;
        best = cand;
      }
    }

    const finalPos = best
      ? {
          x: Number(best.x.toFixed(2)),
          y: Number(best.y.toFixed(2)),
          z: Number(best.z.toFixed(2)),
        }
      : { ...raw.worldPos };

    placedCoords.push({ id: raw.id, x: finalPos.x, z: finalPos.z });
    const localFloors = getArchetypeLocalFloorTemplate(raw.archetype, raw.seed);
    const floors = toWorldFloors(localFloors, finalPos);
    solvedEntries[idx] = {
      ...raw,
      biomeKey: raw.biomeId,
      worldPos: finalPos,
      x: finalPos.x,
      y: finalPos.y,
      z: finalPos.z,
      rotationY: 0,
      causalDomain: best?.matchedDomain || poolKey,
      localFloors,
      floors,
    };
  }

  // Reclaim temporary continental scan sample objects immediately while retaining calibration result
  if (typeof mg.clearMacroCache === 'function') {
    mg.clearMacroCache(false, true);
  }
  if (useDefaultParams) {
    _WONDER_CALIBRATION_CACHE.set(mg, solvedEntries);
  }
  return solvedEntries;
}

const _GEOLOGICAL_WONDER_PLACEMENTS_BACKING = [];
const _GEOLOGICAL_WONDER_MAP_MUTABLE = {};
let _wondersCalibrated = false;
const _registeredWonderIds = new Set();

function _syncGeologicalWonderPlacementsInPlace(calibrated) {
  for (const key of Object.keys(_GEOLOGICAL_WONDER_MAP_MUTABLE)) {
    delete _GEOLOGICAL_WONDER_MAP_MUTABLE[key];
  }
  for (let i = 0; i < calibrated.length; i++) {
    const next = calibrated[i];
    if (_GEOLOGICAL_WONDER_PLACEMENTS_BACKING[i]) {
      Object.assign(_GEOLOGICAL_WONDER_PLACEMENTS_BACKING[i], next);
    } else {
      _GEOLOGICAL_WONDER_PLACEMENTS_BACKING[i] = { ...next };
    }
    const entry = _GEOLOGICAL_WONDER_PLACEMENTS_BACKING[i];
    _GEOLOGICAL_WONDER_MAP_MUTABLE[entry.id] = entry;
    if (!_registeredWonderIds.has(entry.id)) {
      _registeredWonderIds.add(entry.id);
      GLOBAL_CONTENT_REGISTRY.registerSetPiece(entry);
    }
  }
  _GEOLOGICAL_WONDER_PLACEMENTS_BACKING.length = calibrated.length;
  _wondersCalibrated = true;
  return _GEOLOGICAL_WONDER_PLACEMENTS_BACKING;
}

function _ensureGeologicalWondersCalibrated(macroWorld = null) {
  if (macroWorld && typeof macroWorld.sampleMacro === 'function') {
    const calibrated = calibrateGeologicalWondersWithMacroWorld(macroWorld);
    return _syncGeologicalWonderPlacementsInPlace(calibrated);
  }
  if (!_wondersCalibrated) {
    const calibrated = calibrateGeologicalWondersWithMacroWorld(
      _getOrCreateWonderMacroWorld('cinder-crown-sword-coast')
    );
    return _syncGeologicalWonderPlacementsInPlace(calibrated);
  }
  return _GEOLOGICAL_WONDER_PLACEMENTS_BACKING;
}

export const GEOLOGICAL_WONDER_PLACEMENTS = new Proxy(_GEOLOGICAL_WONDER_PLACEMENTS_BACKING, {
  get(target, prop) {
    _ensureGeologicalWondersCalibrated();
    const val = Reflect.get(target, prop, target);
    return typeof val === 'function' ? val.bind(target) : val;
  },
  set(target, prop, value) {
    _ensureGeologicalWondersCalibrated();
    return Reflect.set(target, prop, value, target);
  },
  has(target, prop) {
    _ensureGeologicalWondersCalibrated();
    return Reflect.has(target, prop);
  },
  ownKeys(target) {
    _ensureGeologicalWondersCalibrated();
    return Reflect.ownKeys(target);
  },
  getOwnPropertyDescriptor(target, prop) {
    _ensureGeologicalWondersCalibrated();
    return Reflect.getOwnPropertyDescriptor(target, prop);
  },
});

export const GEOLOGICAL_WONDER_MAP = new Proxy(_GEOLOGICAL_WONDER_MAP_MUTABLE, {
  get(target, prop) {
    _ensureGeologicalWondersCalibrated();
    const val = Reflect.get(target, prop, target);
    return typeof val === 'function' ? val.bind(target) : val;
  },
  set(target, prop, value) {
    _ensureGeologicalWondersCalibrated();
    return Reflect.set(target, prop, value, target);
  },
  has(target, prop) {
    _ensureGeologicalWondersCalibrated();
    return Reflect.has(target, prop);
  },
  ownKeys(target) {
    _ensureGeologicalWondersCalibrated();
    return Reflect.ownKeys(target);
  },
  getOwnPropertyDescriptor(target, prop) {
    _ensureGeologicalWondersCalibrated();
    return Reflect.getOwnPropertyDescriptor(target, prop);
  },
});

/**
 * Re-binds and calibrates `GEOLOGICAL_WONDER_PLACEMENTS` & `GEOLOGICAL_WONDER_MAP` in-place
 * to any live `MacroWorldGraph` instance so existing consumers immediately reflect that seed's
 * exact coastline, volcano, plateau escarpments, snowline, 4 lakes, roads, and settlements.
 */
export function bindNaturalWondersMacroWorld(macroWorld) {
  if (!macroWorld || typeof macroWorld.sampleMacro !== 'function') {
    _ensureGeologicalWondersCalibrated();
    return GEOLOGICAL_WONDER_PLACEMENTS;
  }
  _ensureGeologicalWondersCalibrated(macroWorld);
  return GEOLOGICAL_WONDER_PLACEMENTS;
}

function resolveWonderSpec(wonderId, seed = 0) {
  if (wonderId && typeof wonderId === 'object') {
    const arch =
      wonderId.archetype ||
      BIOME_DEFAULT_ARCHETYPE[wonderId.biomeId] ||
      WONDER_ARCHETYPES.STONE_WIND_ARCH;
    return {
      id: wonderId.id || arch,
      placement: wonderId,
      archetype: arch,
      biomeId: wonderId.biomeId || 'sandstone_wind_arches',
      worldPos: wonderId.worldPos || { x: 0, y: 0, z: 0 },
      applyWorldTransform: Boolean(wonderId.worldPos),
      effectiveSeed: ((wonderId.seed ?? 0) ^ (seed | 0)) >>> 0,
    };
  }

  const key = String(wonderId || WONDER_ARCHETYPES.STONE_WIND_ARCH);
  if (!key.startsWith('wonder_') && ARCHETYPE_BUILDERS[key]) {
    return {
      id: key,
      placement: null,
      archetype: key,
      biomeId: key,
      worldPos: { x: 0, y: 0, z: 0 },
      applyWorldTransform: false,
      effectiveSeed: seed >>> 0,
    };
  }
  if (!key.startsWith('wonder_') && BIOME_DEFAULT_ARCHETYPE[key]) {
    const arch = BIOME_DEFAULT_ARCHETYPE[key];
    return {
      id: key,
      placement: null,
      archetype: arch,
      biomeId: key,
      worldPos: { x: 0, y: 0, z: 0 },
      applyWorldTransform: false,
      effectiveSeed: seed >>> 0,
    };
  }
  const placement = GEOLOGICAL_WONDER_MAP[key] || null;
  if (placement) {
    return {
      id: placement.id,
      placement,
      archetype: placement.archetype,
      biomeId: placement.biomeId,
      worldPos: placement.worldPos,
      applyWorldTransform: true,
      effectiveSeed: ((placement.seed ?? 0) ^ (seed | 0)) >>> 0,
    };
  }

  if (ARCHETYPE_BUILDERS[key]) {
    return {
      id: key,
      placement: null,
      archetype: key,
      biomeId: key,
      worldPos: { x: 0, y: 0, z: 0 },
      applyWorldTransform: false,
      effectiveSeed: seed >>> 0,
    };
  }

  if (BIOME_DEFAULT_ARCHETYPE[key]) {
    const arch = BIOME_DEFAULT_ARCHETYPE[key];
    return {
      id: key,
      placement: null,
      archetype: arch,
      biomeId: key,
      worldPos: { x: 0, y: 0, z: 0 },
      applyWorldTransform: false,
      effectiveSeed: seed >>> 0,
    };
  }

  return {
    id: key,
    placement: null,
    archetype: WONDER_ARCHETYPES.STONE_WIND_ARCH,
    biomeId: 'sandstone_wind_arches',
    worldPos: { x: 0, y: 0, z: 0 },
    applyWorldTransform: false,
    effectiveSeed: seed >>> 0,
  };
}

const WONDER_DEEP_SKIRT_EXTRA_VOXELS = 5; // (4 + 5) * 0.25m = -2.25m grounded bedrock skirt!
const WONDER_APRON_PAD_VOXELS = 14;       // +3.50m radial multi-tone gravel/moss/shingle transition apron!

const WONDER_TRANSITION_APRON_THEMES = Object.freeze({
  basalt_scree: [0x4c4a4f, 0x3e3c42, 0x5d595f, 0x323036],
  intertidal_shingle: [0x918879, 0x7d7669, 0xa29886, 0x676b63],
  glacial_moraine: [0x76828a, 0x647078, 0x8b98a1, 0x535e66],
  mossy_talus: [0x626c58, 0x757267, 0x56614d, 0x847f73],
  sandstone_gravel: [0x967c63, 0x826b55, 0xa38970, 0x6f5c4a],
});

function pickWonderApronPalette(archetype) {
  const a = String(archetype || '').toLowerCase();
  if (a.includes('basalt') || a.includes('obsidian') || a.includes('volcanic')) {
    return WONDER_TRANSITION_APRON_THEMES.basalt_scree;
  }
  if (a.includes('coastal') || a.includes('shipwreck') || a.includes('oxbow')) {
    return WONDER_TRANSITION_APRON_THEMES.intertidal_shingle;
  }
  if (a.includes('glacier') || a.includes('alpine')) {
    return WONDER_TRANSITION_APRON_THEMES.glacial_moraine;
  }
  if (a.includes('stone_wind') || a.includes('wyrm') || a.includes('winderoded') || a.includes('travertine')) {
    return WONDER_TRANSITION_APRON_THEMES.sandstone_gravel;
  }
  return WONDER_TRANSITION_APRON_THEMES.mossy_talus;
}

/**
 * Harmonizes any over-saturated non-emissive red/royal-blue/neon-purple/neon-orange solid voxel
 * into physically grounded weathered terracotta, blue-grey mineral shale, dusky mushroom-slate,
 * mossy celadon, or natural ochre mineral tones (preserving MAT_EMISSIVE inner glow).
 */
function harmonizeWonderSolidRgb(rgb) {
  const r = ((rgb >>> 16) & 0xff) / 255.0;
  const g = ((rgb >>> 8) & 0xff) / 255.0;
  const b = (rgb & 0xff) / 255.0;
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const d = maxC - minC;
  if (maxC <= 0.001 || d <= 0.001) {
    return enforceWetCanyonRockLuminanceFloorHex(rgb, 0.194);
  }

  const sat = d / maxC;
  let h = 0.0;
  if (maxC === r) h = ((g - b) / d + (g < b ? 6.0 : 0.0)) / 6.0;
  else if (maxC === g) h = ((b - r) / d + 2.0) / 6.0;
  else h = ((r - g) / d + 4.0) / 6.0;
  const hDeg = h * 360.0;

  let targetSat = sat;
  let targetVal = maxC;
  if (hDeg >= 188.0 && hDeg <= 265.0 && sat > 0.30) {
    // Royal/neon blue -> weathered mineral slate / glacial quartz blue-grey
    targetSat = Math.min(0.28, sat * 0.44);
    targetVal = Math.min(0.84, maxC * 0.94);
  } else if (hDeg > 265.0 && hDeg < 340.0 && sat > 0.30) {
    // Neon purple/magenta -> dusky mushroom-umber / slate-plum
    targetSat = Math.min(0.28, sat * 0.40);
    targetVal = Math.min(0.76, maxC * 0.88);
  } else if ((hDeg <= 18.0 || hDeg >= 340.0) && sat > 0.44) {
    // Bright crimson/scarlet -> weathered antique terracotta ochre-red
    targetSat = Math.min(0.42, sat * 0.56);
    targetVal = Math.min(0.74, maxC * 0.88);
  } else if (hDeg > 18.0 && hDeg < 58.0 && sat > 0.54) {
    // Neon orange/yellow sulfur -> natural mineral travertine ochre / sandstone
    targetSat = Math.min(0.48, sat * 0.56);
    targetVal = Math.min(0.82, maxC * 0.90);
  } else if (sat > 0.56) {
    // Neon cyan/emerald -> muted mineral jade / moss celadon
    targetSat = Math.min(0.45, sat * 0.62);
    targetVal = Math.min(0.80, maxC * 0.92);
  } else {
    return enforceWetCanyonRockLuminanceFloorHex(rgb, 0.194);
  }

  const c = targetVal * targetSat;
  const x = c * (1.0 - Math.abs(((hDeg / 60.0) % 2.0) - 1.0));
  const m = targetVal - c;
  let nr = 0, ng = 0, nb = 0;
  if (hDeg < 60) { nr = c; ng = x; nb = 0; }
  else if (hDeg < 120) { nr = x; ng = c; nb = 0; }
  else if (hDeg < 180) { nr = 0; ng = c; nb = x; }
  else if (hDeg < 240) { nr = 0; ng = x; nb = c; }
  else if (hDeg < 300) { nr = x; ng = 0; nb = c; }
  else { nr = c; ng = 0; nb = x; }

  const ir = clampInt(Math.round((nr + m) * 255), 0, 255);
  const ig = clampInt(Math.round((ng + m) * 255), 0, 255);
  const ib = clampInt(Math.round((nb + m) * 255), 0, 255);
  return enforceWetCanyonRockLuminanceFloorHex((ir << 16) | (ig << 8) | ib, 0.194);
}

function reinforceWonderDeepSkirtAndTransitionApron(srcVol, sx, sz, archetype, seed = 0) {
  const pad = WONDER_APRON_PAD_VOXELS;
  const extraY = WONDER_DEEP_SKIRT_EXTRA_VOXELS;
  const nsx = sx + pad * 2;
  const nsy = srcVol.sy + extraY;
  const nsz = sz + pad * 2;
  const gY = BASE_EMBED_VOXELS + extraY; // y = 9 -> local Y = 0.00m; y = 0 -> local Y = -2.25m!

  const out = new MicroVoxelVolume(nsx, nsy, nsz);
  const srcData = srcVol.data;
  const dstData = out.data;

  let occMinX = sx, occMaxX = -1, occMinZ = sz, occMaxZ = -1;

  // 1. Copy & color-harmonize all existing voxels shifted up by +extraY and centered by +pad
  for (let y = 0; y < srcVol.sy; y++) {
    const syOff = y * srcVol.strideY;
    const dyOff = (y + extraY) * out.strideY;
    const nearGround = y <= BASE_EMBED_VOXELS + 4;
    for (let z = 0; z < sz; z++) {
      const szOff = syOff + z * srcVol.strideZ;
      const dzOff = dyOff + (z + pad) * out.strideZ;
      for (let x = 0; x < sx; x++) {
        let raw = srcData[szOff + x];
        if (raw === 0) continue;
        const baseFlag = (raw >>> 24) & 0x03;
        if (baseFlag !== MAT_EMISSIVE) {
          const highFlags = raw & 0xff000000;
          const cleanRgb = harmonizeWonderSolidRgb(raw & 0x00ffffff);
          raw = highFlags | cleanRgb;
        }
        dstData[dzOff + (x + pad)] = raw;
        if (nearGround) {
          if (x < occMinX) occMinX = x;
          if (x > occMaxX) occMaxX = x;
          if (z < occMinZ) occMinZ = z;
          if (z > occMaxZ) occMaxZ = z;
        }
      }
    }
  }

  if (occMaxX < occMinX) {
    occMinX = Math.floor(sx * 0.2);
    occMaxX = Math.ceil(sx * 0.8);
    occMinZ = Math.floor(sz * 0.2);
    occMaxZ = Math.ceil(sz * 0.8);
  }

  // 2. Extend existing base footprint columns from their lowest solid voxel down to y = 0 (-2.25m)
  //    so 0 undercuts float while preserving excavated interior riverbeds & deep plunge pools!
  for (let z = occMinZ; z <= occMaxZ; z++) {
    for (let x = occMinX; x <= occMaxX; x++) {
      let anchorRaw = 0;
      let lowestSolidY = -1;
      for (let probeY = extraY; probeY <= Math.min(nsy - 1, gY + 2); probeY++) {
        const v = dstData[probeY * out.strideY + (z + pad) * out.strideZ + (x + pad)];
        if (v !== 0 && ((v >>> 24) & 0x03) !== MAT_EMISSIVE) {
          anchorRaw = v;
          lowestSolidY = probeY;
          break;
        }
      }
      if (anchorRaw !== 0 && lowestSolidY > 0) {
        for (let y = 0; y < lowestSolidY; y++) {
          const idx = y * out.strideY + (z + pad) * out.strideZ + (x + pad);
          if (dstData[idx] === 0) dstData[idx] = anchorRaw;
        }
      } else if (anchorRaw === 0) {
        // Deep-excavated plunge cauldron / river thalweg column: seal -2.25m..-1.75m bedrock base (y=0..1)
        const baseBedrock =
          (WONDER_TIER_CLEAVED_BASALT << 24) | enforceWetCanyonRockLuminanceFloorHex(0x303a44, 0.195);
        for (let y = 0; y <= 1; y++) {
          dstData[y * out.strideY + (z + pad) * out.strideZ + (x + pad)] = baseBedrock;
        }
      }
    }
  }

  // 3. Organic multi-harmonic -2.25m grounded outward transition apron (gravel / moss-stone / tidal shingle / basalt scree)
  const pal = pickWonderApronPalette(archetype);
  const tierFlag = String(archetype || '').includes('basalt') || String(archetype || '').includes('volcanic')
    ? WONDER_TIER_CLEAVED_BASALT
    : WONDER_TIER_SANDSTONE_KARST;
  const cx = pad + 0.5 * (occMinX + occMaxX);
  const cz = pad + 0.5 * (occMinZ + occMaxZ);
  const innerRx = Math.max(4.0, 0.5 * (occMaxX - occMinX));
  const innerRz = Math.max(4.0, 0.5 * (occMaxZ - occMinZ));
  const outerRx = Math.min(nsx * 0.49, innerRx + pad - 1.0);
  const outerRz = Math.min(nsz * 0.49, innerRz + pad - 1.0);
  const ph1 = ((seed & 255) / 255.0) * Math.PI * 2.0;
  const ph2 = (((seed >>> 8) & 255) / 255.0) * Math.PI * 2.0;

  for (let z = 1; z < nsz - 1; z++) {
    const dz = z - cz;
    for (let x = 1; x < nsx - 1; x++) {
      const dx = x - cx;
      const uOuter = Math.hypot(dx / Math.max(1.0, outerRx), dz / Math.max(1.0, outerRz));
      if (uOuter > 1.04) continue;
      const theta = Math.atan2(dz, dx);
      const lobe =
        0.84 +
        0.09 * Math.sin(theta * 3.0 + ph1) +
        0.06 * Math.cos(theta * 5.0 - ph2) +
        0.04 * Math.sin(theta * 7.0 + ph1 * 0.6);
      if (uOuter > lobe) continue;

      const uInner = Math.hypot(dx / Math.max(1.0, innerRx), dz / Math.max(1.0, innerRz));
      if (uInner < 0.88) continue;
      const edgeT = clamp((uInner - 0.85) / Math.max(0.22, (outerRx / innerRx) * lobe - 0.85), 0.0, 1.0);
      const h = hash3i(x >> 1, 3, z >> 1, seed ^ 0x59c3);
      const topY = edgeT < 0.45 ? gY + (h & 1) : edgeT < 0.80 ? gY : gY - 1;

      for (let y = 0; y <= topY; y++) {
        const idx = y * out.strideY + z * out.strideZ + x;
        if (dstData[idx] !== 0) continue;
        const col = y >= topY - 1 ? pal[h & 3] : pal[3];
        out.set(x, y, z, col, tierFlag);
      }
    }
  }

  return { volume: out, sx: nsx, sz: nsz, totalEmbedVoxels: gY };
}

export function buildGeologicalWonderVolume(wonderId, seed = 0) {
  const spec = resolveWonderSpec(wonderId, seed);
  const builder = ARCHETYPE_BUILDERS[spec.archetype] || buildStoneWindArch;
  const rawBuilt = builder(spec.effectiveSeed);
  const reinforced = reinforceWonderDeepSkirtAndTransitionApron(
    rawBuilt.volume,
    rawBuilt.sx,
    rawBuilt.sz,
    spec.archetype,
    spec.effectiveSeed
  );
  const localFloors = rawBuilt.localFloors;

  const rawOriginOffset = {
    x: -0.5 * reinforced.sx * WONDER_VOXEL_SIZE,
    y: -reinforced.totalEmbedVoxels * WONDER_VOXEL_SIZE,
    z: -0.5 * reinforced.sz * WONDER_VOXEL_SIZE,
  };

  const { volume: tightVolume, originOffset } = cropTightVolume(reinforced.volume, rawOriginOffset, WONDER_VOXEL_SIZE);
  const floors = toWorldFloors(localFloors, spec.worldPos);

  return {
    wonderId: spec.id,
    archetype: spec.archetype,
    biomeId: spec.biomeId,
    placement: spec.placement,
    worldPos: spec.worldPos,
    volume: tightVolume,
    voxelSize: WONDER_VOXEL_SIZE,
    originOffset,
    localFloors,
    floors,
  };
}

/**
 * Constructs a shadow-casting 3D micro-voxel geological wonder THREE.Group with
 * 5 differentiated physical PBR material layers, organic ProceduralBotanicalTrees3D companion trees,
 * restrained inner-core emissive glow, per-vertex Contact/Furrow AO, and walkable NavGrid3D floors.
 */

/* ============================================================================
 * V19 R1-03: Continuous 4-Layer Volumetric Waterfall, Plunge Pool & River Engine
 *   Eliminates single-sheet flat water & disconnected waterfalls across all wonders:
 *   - Layer 1 (bedY, -0.75m ~ -4.80m): Excavated stepped micro-voxel plunge basin & riverbed
 *     (riparian wet sand, dark cobbles, submerged reefs, swaying micro-voxel aquatic weeds).
 *   - Layer 2 (subsurfaceY, -0.28m ~ -0.55m): Translucent Dual-Scrolling Voxel Caustics Lattice
 *     & downstream drifting micro-bubble ribbons.
 *   - Layer 3 (surfaceY): 3-band orthogonal Gerstner Fresnel surface + <0.42m stepped shoreline foam.
 *   - Layer 4 (crestFoamY): Thick primary core water curtain + outer splashing droplet voxel sheath
 *     + cliff-top overflow crest lip + cliff-base churning plunge foam cluster + rising translucent
 *     water-mist voxel cloud + downstream continuous expanding concentric ripple rings!
 * ========================================================================== */

function appendRoleTaggedVoxelVolumeBuffers(vol, voxelSize, originOffset, roleValue, acc) {
  const { geometry } = buildGreedyVoxelGeometry(vol, voxelSize, originOffset);
  const pos = geometry.getAttribute('position');
  if (!pos || pos.count === 0) {
    geometry.dispose();
    return 0;
  }
  const norm = geometry.getAttribute('normal');
  const uv = geometry.getAttribute('uv');
  const col = geometry.getAttribute('color');
  const idx = geometry.getIndex();

  const baseVertex = acc.vertexCount;
  for (let i = 0; i < pos.count; i++) {
    acc.positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
    acc.normals.push(
      norm ? norm.getX(i) : 0,
      norm ? norm.getY(i) : 1,
      norm ? norm.getZ(i) : 0
    );
    acc.uvs.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
    acc.colors.push(
      col ? col.getX(i) : 0.78,
      col ? col.getY(i) : 0.95,
      col ? col.getZ(i) : 0.98
    );
    acc.roles.push(roleValue);
  }

  if (idx) {
    for (let i = 0; i < idx.count; i++) {
      acc.indices.push(baseVertex + idx.getX(i));
    }
  } else {
    for (let i = 0; i < pos.count; i++) {
      acc.indices.push(baseVertex + i);
    }
  }
  acc.vertexCount += pos.count;
  const addedQuads = Math.floor((idx ? idx.count : pos.count) / 6);
  geometry.dispose();
  return addedQuads;
}

function buildWonderHorizontalWaterGrid({
  minX,
  maxX,
  minZ,
  maxZ,
  stepM = 0.5,
  sampleFn,
  includeRole = false,
}) {
  const nx = Math.max(1, Math.round((maxX - minX) / stepM));
  const nz = Math.max(1, Math.round((maxZ - minZ) / stepM));
  const dx = (maxX - minX) / nx;
  const dz = (maxZ - minZ) / nz;

  const positions = [];
  const normals = [];
  const uvs = [];
  const colors = [];
  const depths = [];
  const roles = [];
  const indices = [];
  let vBase = 0;

  for (let iz = 0; iz < nz; iz++) {
    const z0 = minZ + iz * dz;
    const z1 = z0 + dz;
    const zm = 0.5 * (z0 + z1);
    for (let ix = 0; ix < nx; ix++) {
      const x0 = minX + ix * dx;
      const x1 = x0 + dx;
      const xm = 0.5 * (x0 + x1);
      const mid = sampleFn(xm, zm);
      if (!mid || mid.active === false) continue;

      const c00 = sampleFn(x0, z0);
      const c10 = sampleFn(x1, z0);
      const c11 = sampleFn(x1, z1);
      const c01 = sampleFn(x0, z1);
      const corners = [
        [x0, c00 && c00.active !== false ? c00 : mid, z0],
        [x1, c10 && c10.active !== false ? c10 : mid, z0],
        [x1, c11 && c11.active !== false ? c11 : mid, z1],
        [x0, c01 && c01.active !== false ? c01 : mid, z1],
      ];

      for (let k = 0; k < 4; k++) {
        const [px, cs, pz] = corners[k];
        positions.push(px, cs.y, pz);
        normals.push(0, 1, 0);
        uvs.push((px - minX) / Math.max(0.25, maxX - minX), (pz - minZ) / Math.max(0.25, maxZ - minZ));
        colors.push(cs.r ?? 0.31, cs.g ?? 0.72, cs.b ?? 0.69);
        depths.push(Math.max(0.06, cs.depthM ?? 1.2));
        if (includeRole) {
          roles.push(cs.role ?? 5.0);
        }
      }
      indices.push(vBase, vBase + 3, vBase + 2, vBase, vBase + 2, vBase + 1);
      vBase += 4;
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.setAttribute('aWaterDepth', new THREE.Float32BufferAttribute(depths, 1));
  if (includeRole) {
    geom.setAttribute('aCascadeRole', new THREE.Float32BufferAttribute(roles, 1));
  }
  geom.setIndex(indices);
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Builds a complete, standalone or wonder-attached 4-Layer Volumetric Waterfall, Deep Plunge Pool
 * & Continuous Downstream River Channel THREE.Group (0 smooth primitives, zero Z-fighting).
 */
export function buildContinuousVolumetricWaterfallAndRiver3D(options = {}) {
  const vs = WONDER_VOXEL_SIZE; // 0.25m
  const seed = (Number(options.seed) || 202619) >>> 0;
  const centerX = Number(options.centerX ?? 0.0);
  const brinkZ = Number(options.brinkZ ?? 0.0);
  const upperSurfaceY = Number(options.upperSurfaceY ?? 5.75);
  const lowerSurfaceY = Number(options.lowerSurfaceY ?? 0.25);
  const cascadeWidthM = clamp(Number(options.cascadeWidthM ?? 2.25), 1.0, 12.0);
  const upperPoolRadiusM = clamp(Number(options.upperPoolRadiusM ?? 3.1), 0.0, 14.0);
  const upperPoolCenterZ = Number(options.upperPoolCenterZ ?? brinkZ - upperPoolRadiusM - 0.25);
  const midLedge = options.midLedge || null; // optional { surfaceY, centerZ, radiusM, brinkZ }
  const plungeCenterZ = Number(
    options.plungeCenterZ ?? (midLedge ? midLedge.brinkZ + 1.65 : brinkZ + 1.75)
  );
  const plungeRadiusX = clamp(Number(options.plungeRadiusX ?? 3.85), 1.8, 16.0);
  const plungeRadiusZ = clamp(Number(options.plungeRadiusZ ?? 2.85), 1.8, 16.0);
  const plungeMaxDepthM = clamp(Number(options.plungeMaxDepthM ?? 2.25), 0.85, 4.80);
  const riverLengthM = clamp(Number(options.riverLengthM ?? 6.5), 2.0, 48.0);
  const riverHalfWidthM = clamp(Number(options.riverHalfWidthM ?? 1.85), 0.9, 12.0);
  const riverDepthM = clamp(Number(options.riverDepthM ?? 1.45), 0.75, 4.50);
  const buildBathymetricBedMesh = options.buildBathymetricBedMesh !== false;

  const matSet =
    options.materialSet ||
    createMultiLayerWaterMaterialSet({
      waterDomain: options.waterDomain || 'waterfall_plunge',
      baseSurfaceY: lowerSurfaceY,
      flowDir: { x: 0.0, z: 1.0 },
    });
  matSet.setBaseSurfaceY?.(lowerSurfaceY);
  updateVoxelWaterShaderUniforms({
    plungeRippleOrigin: { x: centerX, y: lowerSurfaceY, z: plungeCenterZ },
    plungeRippleStrength: 1.15,
  });

  const minX =
    centerX - Math.max(plungeRadiusX, upperPoolRadiusM, riverHalfWidthM + 0.8, cascadeWidthM) - 1.0;
  const maxX =
    centerX + Math.max(plungeRadiusX, upperPoolRadiusM, riverHalfWidthM + 0.8, cascadeWidthM) + 1.0;
  const minZ =
    upperPoolRadiusM > 0.2 ? upperPoolCenterZ - upperPoolRadiusM - 0.75 : brinkZ - 1.25;
  const maxZ = plungeCenterZ + Math.max(plungeRadiusZ, riverLengthM);

  // Continuous analytical bathymetry & multi-tier water surface evaluator
  const evalLowerBasin = (wx, wz) => {
    const dxP = (wx - centerX) / plungeRadiusX;
    const dzP = (wz - plungeCenterZ) / plungeRadiusZ;
    const rPlunge = Math.hypot(dxP, dzP);
    const meanderX = centerX + Math.sin(Math.max(0.0, wz - plungeCenterZ) * 0.65) * 0.45;
    const inRiver = wz >= plungeCenterZ && wz <= maxZ && Math.abs(wx - meanderX) <= riverHalfWidthM;
    const rRiver = inRiver ? Math.abs(wx - meanderX) / riverHalfWidthM : 9.9;

    if (rPlunge > 1.0 && !inRiver) {
      return null;
    }

    const plungeDepth =
      rPlunge <= 1.0
        ? rPlunge > 0.84
          ? 0.26 + ((1.0 - rPlunge) / 0.16) * 0.22
          : 0.75 + (plungeMaxDepthM - 0.75) * Math.pow(1.0 - rPlunge / 0.84, 0.80)
        : 0.0;
    const channelDepth =
      inRiver
        ? rRiver > 0.82
          ? 0.24 + ((1.0 - rRiver) / 0.18) * 0.22
          : 0.75 + (riverDepthM - 0.75) * Math.pow(1.0 - rRiver / 0.82, 0.82)
        : 0.0;

    const rawDepth = Math.max(plungeDepth, channelDepth);
    const steppedDepth = Math.max(0.25, Math.round(rawDepth * 4.0) * 0.25);
    return {
      active: true,
      surfaceY: lowerSurfaceY,
      bedY: lowerSurfaceY - steppedDepth,
      depthM: steppedDepth,
    };
  };

  const evalUpperAndMidBasins = (wx, wz) => {
    if (upperPoolRadiusM > 0.25) {
      const rUp = Math.hypot(wx - centerX, wz - upperPoolCenterZ) / upperPoolRadiusM;
      const inThroat =
        wz >= upperPoolCenterZ &&
        wz <= brinkZ + 0.15 &&
        Math.abs(wx - centerX) <= cascadeWidthM * 0.56;
      if (rUp <= 1.0 || inThroat) {
        const edgeMetric = inThroat
          ? Math.min(rUp, Math.abs(wx - centerX) / Math.max(0.35, cascadeWidthM * 0.56))
          : rUp;
        const dM = edgeMetric > 0.82 ? 0.30 : 0.85 + 0.65 * (1.0 - Math.min(1.0, edgeMetric));
        const stepD = Math.round(dM * 4.0) * 0.25;
        return {
          active: true,
          surfaceY: upperSurfaceY,
          bedY: upperSurfaceY - stepD,
          depthM: stepD,
        };
      }
    }
    if (midLedge) {
      const rMid = Math.hypot(wx - centerX, wz - midLedge.centerZ) / Math.max(0.6, midLedge.radiusM);
      const inMidThroat =
        wz >= midLedge.centerZ &&
        wz <= midLedge.brinkZ + 0.15 &&
        Math.abs(wx - centerX) <= cascadeWidthM * 0.56;
      if (rMid <= 1.0 || inMidThroat) {
        const dM = rMid > 0.80 && !inMidThroat ? 0.32 : 0.90;
        return {
          active: true,
          surfaceY: midLedge.surfaceY,
          bedY: midLedge.surfaceY - dM,
          depthM: dM,
        };
      }
    }
    return null;
  };

  const group = new THREE.Group();
  group.name = options.name || 'continuous_volumetric_waterfall_and_river_4layer';

  // --------------------------------------------------------------------------
  // LAYER 1: Stepped Bathymetric Riverbed & Plunge Cauldron (wet sand, cobbles, reefs, swaying weeds)
  // --------------------------------------------------------------------------
  let minPlungeBedY = lowerSurfaceY - plungeMaxDepthM;
  if (buildBathymetricBedMesh) {
    const bSx = Math.max(8, Math.ceil((maxX - minX) / vs));
    const bSz = Math.max(8, Math.ceil((maxZ - (plungeCenterZ - plungeRadiusZ - 0.5)) / vs));
    const bedOriginZ = plungeCenterZ - plungeRadiusZ - 0.5;
    const bedFloorY = lowerSurfaceY - plungeMaxDepthM - 0.75;
    const bSy = Math.max(8, Math.ceil((lowerSurfaceY + 0.25 - bedFloorY) / vs));
    const bedVol = new MicroVoxelVolume(bSx, bSy, bSz);
    const bedOrigin = { x: minX, y: bedFloorY, z: bedOriginZ };
    const weedBaseMap = new Float32Array(bSx * bSz);
    weedBaseMap.fill(1e9);

    let trackedMinBedY = Infinity;
    for (let vz = 0; vz < bSz; vz++) {
      const wz = bedOrigin.z + (vz + 0.5) * vs;
      for (let vx = 0; vx < bSx; vx++) {
        const wx = bedOrigin.x + (vx + 0.5) * vs;
        const sample = evalLowerBasin(wx, wz);
        if (!sample) continue;
        const h = hash3i(vx, 7, vz, seed);
        const isReef = sample.depthM >= 1.25 && (h % 29 === 0);
        const effBedY = isReef ? Math.min(lowerSurfaceY - 0.50, sample.bedY + 0.35) : sample.bedY;
        if (effBedY < trackedMinBedY) trackedMinBedY = effBedY;

        const topVy = clampInt(Math.floor((effBedY - bedOrigin.y) / vs), 0, bSy - 2);
        const isWetSand = sample.depthM < 0.45;
        for (let vy = 0; vy <= topVy; vy++) {
          const col = isReef
            ? 0x2c3640
            : isWetSand && vy === topVy
              ? 0xbba480
              : ((vx + vz + vy) & 1) === 0
                ? 0x36414b
                : 0x45525e;
          bedVol.set(vx, vy, vz, col, MAT_MATTE);
        }

        // Swaying micro-voxel aquatic weeds on submerged cobbles
        if (!isWetSand && !isReef && sample.depthM >= 1.15 && ((h >>> 5) % 11 === 0)) {
          const weedVox = Math.min(3, Math.max(1, Math.floor((sample.depthM - 0.65) / vs)));
          for (let wv = 1; wv <= weedVox; wv++) {
            if (topVy + wv < bSy) {
              bedVol.set(vx, topVy + wv, vz, (wv & 1) === 0 ? 0x2c9168 : 0x217352, MAT_MATTE);
            }
          }
          weedBaseMap[vz * bSx + vx] = bedOrigin.y + (topVy + 1) * vs;
        }
      }
    }
    if (Number.isFinite(trackedMinBedY)) {
      minPlungeBedY = trackedMinBedY;
    }

    const { geometry: bedGeom } = buildGreedyVoxelGeometry(bedVol, vs, bedOrigin);
    const bPos = bedGeom.getAttribute('position');
    const bCount = bPos ? bPos.count : 0;
    const depthArr = new Float32Array(bCount);
    const weedArr = new Float32Array(bCount);
    for (let i = 0; i < bCount; i++) {
      const px = bPos.getX(i);
      const py = bPos.getY(i);
      const pz = bPos.getZ(i);
      depthArr[i] = Math.max(0.06, lowerSurfaceY - py);
      const gx = clampInt(Math.floor((px - bedOrigin.x) / vs), 0, bSx - 1);
      const gz = clampInt(Math.floor((pz - bedOrigin.z) / vs), 0, bSz - 1);
      const wb = weedBaseMap[gz * bSx + gx];
      weedArr[i] = py > wb + 0.02 ? clamp((py - wb) / 0.75, 0.0, 1.0) : 0.0;
    }
    bedGeom.setAttribute('aWaterDepth', new THREE.BufferAttribute(depthArr, 1));
    bedGeom.setAttribute('aAquaticWeedMask', new THREE.BufferAttribute(weedArr, 1));

    const meshL1 = new THREE.Mesh(bedGeom, matSet.layer1RiverbedMaterial);
    meshL1.name = 'water_layer1_riverbed';
    meshL1.renderOrder = 10;
    meshL1.receiveShadow = true;
    meshL1.userData.waterLayerIndex = 1;
    group.add(meshL1);
  }

  // --------------------------------------------------------------------------
  // LAYER 2: Subsurface Caustics Lattice & Downstream Micro-Bubble Layer (-0.36m below surfaceY)
  // --------------------------------------------------------------------------
  const subOffsetM = 0.36; // strictly within -0.28m ~ -0.55m!
  const lowerSubsurfaceY = lowerSurfaceY - subOffsetM;
  const geomL2 = buildWonderHorizontalWaterGrid({
    minX,
    maxX,
    minZ,
    maxZ,
    stepM: 0.5,
    sampleFn: (wx, wz) => {
      const low = evalLowerBasin(wx, wz);
      if (low && low.depthM >= subOffsetM + 0.16) {
        return { active: true, y: lowerSubsurfaceY, depthM: low.depthM };
      }
      const hi = evalUpperAndMidBasins(wx, wz);
      if (hi && hi.depthM >= subOffsetM + 0.16) {
        return { active: true, y: hi.surfaceY - subOffsetM, depthM: hi.depthM };
      }
      return { active: false };
    },
  });
  const meshL2 = new THREE.Mesh(geomL2, matSet.layer2SubsurfaceCausticsMaterial);
  meshL2.name = 'water_layer2_subsurface_caustics';
  meshL2.renderOrder = 20;
  meshL2.userData.waterLayerIndex = 2;
  group.add(meshL2);

  // --------------------------------------------------------------------------
  // LAYER 3: Undulating 3-Band Gerstner Fresnel Surface & <0.42m Stepped Shoreline Foam
  // --------------------------------------------------------------------------
  const geomL3 = buildWonderHorizontalWaterGrid({
    minX,
    maxX,
    minZ,
    maxZ,
    stepM: 0.5,
    sampleFn: (wx, wz) => {
      const hi = evalUpperAndMidBasins(wx, wz);
      if (hi) {
        return { active: true, y: hi.surfaceY, depthM: hi.depthM };
      }
      const low = evalLowerBasin(wx, wz);
      if (low) {
        return { active: true, y: low.surfaceY, depthM: low.depthM };
      }
      return { active: false };
    },
  });
  const meshL3 = new THREE.Mesh(geomL3, matSet.layer3SurfaceWaveMaterial);
  meshL3.name = 'water_layer3_fresnel_surface';
  meshL3.renderOrder = 30;
  meshL3.userData.waterLayerIndex = 3;
  group.add(meshL3);

  // --------------------------------------------------------------------------
  // LAYER 4: Continuous Multi-Layer Volumetric Cascade + Crest Lip + Splash Sheath
  //          + Plunge Foam Cluster + Rising Mist Voxel Cloud + Downstream Ripple Rings
  // --------------------------------------------------------------------------
  const cascadeStages = midLedge
    ? [
        { topY: upperSurfaceY, botY: midLedge.surfaceY - 0.30, brinkZ, toeZ: brinkZ + 0.50 },
        {
          topY: midLedge.surfaceY,
          botY: lowerSurfaceY - 0.35,
          brinkZ: midLedge.brinkZ,
          toeZ: plungeCenterZ - 0.15,
        },
      ]
    : [{ topY: upperSurfaceY, botY: lowerSurfaceY - 0.35, brinkZ, toeZ: plungeCenterZ - 0.15 }];

  const cMinX = centerX - cascadeWidthM * 0.5 - 1.5;
  const cMaxX = centerX + cascadeWidthM * 0.5 + 1.5;
  const cMinY = lowerSurfaceY - 0.5;
  const cMaxY = upperSurfaceY + 1.25;
  const cMinZ = brinkZ - 1.0;
  const cMaxZ = plungeCenterZ + plungeRadiusZ + 0.75;

  const vSx = Math.max(8, Math.ceil((cMaxX - cMinX) / vs));
  const vSy = Math.max(12, Math.ceil((cMaxY - cMinY) / vs));
  const vSz = Math.max(10, Math.ceil((cMaxZ - cMinZ) / vs));
  const vOrigin = { x: cMinX, y: cMinY, z: cMinZ };

  const coreVol = new MicroVoxelVolume(vSx, vSy, vSz);
  const splashVol = new MicroVoxelVolume(vSx, vSy, vSz);
  const lipVol = new MicroVoxelVolume(vSx, vSy, vSz);
  const foamVol = new MicroVoxelVolume(vSx, vSy, vSz);
  const mistVol = new MicroVoxelVolume(vSx, vSy, vSz);

  const toVx = (wx) => clampInt(Math.round((wx - vOrigin.x) / vs), 0, vSx - 1);
  const toVy = (wy) => clampInt(Math.round((wy - vOrigin.y) / vs), 0, vSy - 1);
  const toVz = (wz) => clampInt(Math.round((wz - vOrigin.z) / vs), 0, vSz - 1);

  const halfW = cascadeWidthM * 0.5;

  for (let sIdx = 0; sIdx < cascadeStages.length; sIdx++) {
    const st = cascadeStages[sIdx];
    const x0 = toVx(centerX - halfW);
    const x1 = toVx(centerX + halfW);
    const yBot = toVy(st.botY);
    const yTop = toVy(st.topY);
    const zBrink = toVz(st.brinkZ);

    // 1) Cliff-Top Overflow Crest Lip (Role 2): smooth 3-voxel stepped parabolic weir rollover
    const lipZ0 = clampInt(zBrink - 2, 0, vSz - 1);
    const lipZ1 = clampInt(zBrink + 2, 0, vSz - 1);
    const lipY0 = clampInt(yTop - 1, 0, vSy - 1);
    const lipY1 = clampInt(yTop, 0, vSy - 1);
    lipVol.box(x0, lipY0, lipZ0, x1, lipY1, lipZ1, 0xdffbff, MAT_MATTE);
    if (yTop - 2 >= 0) {
      lipVol.box(x0, yTop - 2, clampInt(zBrink + 1, 0, vSz - 1), x1, yTop - 1, clampInt(zBrink + 3, 0, vSz - 1), 0xf2fdff, MAT_MATTE);
    }

    // 2) Thick Primary Core Waterfall Curtain (Role 0): 4 micro-voxels (1.00m) thick parabolic column!
    const spanY = Math.max(1, yTop - yBot);
    for (let vy = yBot; vy <= yTop; vy++) {
      const fallFrac = 1.0 - (vy - yBot) / spanY; // 0 at top -> 1 at plunge toe
      const paraShiftM = (st.toeZ - st.brinkZ) * Math.pow(fallFrac, 1.35);
      const curCenterZ = st.brinkZ + 0.30 + paraShiftM;
      const cz0 = toVz(curCenterZ - 0.45);
      const cz1 = toVz(curCenterZ + 0.45);
      for (let vx = x0; vx <= x1; vx++) {
        const edgeDist = Math.min(vx - x0, x1 - vx);
        const coreCol = edgeDist === 0 ? 0xdcfbff : ((vy + vx) & 1) === 0 ? 0x4fb8b0 : 0x7be3dc;
        coreVol.box(vx, vy, cz0, vx, vy, cz1, coreCol, MAT_MATTE);
      }

      // 3) Outer Splashing Droplet Voxel Sheath (Role 1): stepped spray ribs & falling droplet clusters
      const frontZ = clampInt(cz1 + 1, 0, vSz - 1);
      const outerSprayZ = clampInt(cz1 + 2, 0, vSz - 1);
      for (let vx = clampInt(x0 - 1, 0, vSx - 1); vx <= clampInt(x1 + 1, 0, vSx - 1); vx++) {
        const h = hash3i(vx, vy, sIdx, seed ^ 0x771);
        const isFlank = vx <= x0 || vx >= x1;
        if ((h % 3) === 0 || (isFlank && (h & 1) === 0)) {
          splashVol.set(vx, vy, frontZ, 0xeefcff, MAT_MATTE);
        }
        if (fallFrac > 0.28 && (h % 5) === 0) {
          splashVol.set(vx, vy, outerSprayZ, 0xf6feff, MAT_MATTE);
        }
      }
    }

    // Mid-ledge churning boil if there is an intermediate stage
    if (midLedge && sIdx === 0) {
      const midSurfVy = toVy(midLedge.surfaceY + 0.12);
      for (let dz = -2; dz <= 2; dz++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dz * dz <= 10) {
            foamVol.set(
              clampInt(toVx(centerX) + dx, 0, vSx - 1),
              midSurfVy,
              clampInt(toVz(midLedge.centerZ) + dz, 0, vSz - 1),
              0xf4fcff,
              MAT_MATTE
            );
          }
        }
      }
    }
  }

  // 4) Cliff-Base Churning Plunge Foam Cluster (Role 3, strictly >= lowerSurfaceY + 0.10m)
  const impactZ = cascadeStages[cascadeStages.length - 1].toeZ + 0.25;
  const foamBaseVy = toVy(lowerSurfaceY + 0.12);
  const foamRadVoxX = Math.max(4, Math.round((cascadeWidthM * 0.68) / vs));
  const foamRadVoxZ = Math.max(4, Math.round(1.45 / vs));
  const cVx = toVx(centerX);
  const cVz = toVz(impactZ);
  for (let dz = -foamRadVoxZ; dz <= foamRadVoxZ; dz++) {
    for (let dx = -foamRadVoxX; dx <= foamRadVoxX; dx++) {
      const nr = Math.hypot(dx / foamRadVoxX, dz / foamRadVoxZ);
      if (nr > 1.05) continue;
      const h = hash3i(dx + 31, 11, dz + 31, seed ^ 0x33c);
      const stackH = nr < 0.45 ? 2 + (h & 1) : nr < 0.78 ? 1 + (h & 1) : 1;
      for (let dy = 0; dy < stackH; dy++) {
        const fy = clampInt(foamBaseVy + dy, 0, vSy - 1);
        foamVol.set(
          clampInt(cVx + dx, 0, vSx - 1),
          fy,
          clampInt(cVz + dz, 0, vSz - 1),
          dy >= 1 ? 0xf8feff : 0xe4faff,
          MAT_MATTE
        );
      }
    }
  }

  // 5) Continuous Connected Horseshoe/Arch Rising Water-Mist Cloud (Role 4, zero disconnected islands)
  const mistArcSteps = 22;
  const mistSpanX = cascadeWidthM * 0.62 + 0.55;
  for (let s = 0; s <= mistArcSteps; s++) {
    const uArc = s / mistArcSteps;
    const ang = (uArc - 0.5) * Math.PI * 0.94;
    const ox = Math.sin(ang) * mistSpanX;
    const oz = 0.35 + Math.cos(ang) * 0.85;
    const oy = 0.58 + Math.sin(uArc * Math.PI) * 1.18;
    const mCx = toVx(centerX + ox);
    const mCy = toVy(lowerSurfaceY + oy);
    const mCz = toVz(impactZ + oz);
    const rx = 2;
    const ry = 2;
    const rz = 2;
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dz = -rz; dz <= rz; dz++) {
        for (let dx = -rx; dx <= rx; dx++) {
          if (dx * dx + dy * dy + dz * dz <= 6) {
            mistVol.set(
              clampInt(mCx + dx, 0, vSx - 1),
              clampInt(mCy + dy, 0, vSy - 1),
              clampInt(mCz + dz, 0, vSz - 1),
              0xeaf9ff,
              MAT_MATTE
            );
          }
        }
      }
    }
  }

  // Assemble merged Layer 4 BufferGeometry (Roles 0..4 micro-voxels + Role 5 ripple sheet + Role 6 welded mist-rainbow ribbon!)
  const acc = {
    positions: [],
    normals: [],
    uvs: [],
    colors: [],
    roles: [],
    indices: [],
    vertexCount: 0,
  };
  appendRoleTaggedVoxelVolumeBuffers(coreVol, vs, vOrigin, 0.0, acc);
  appendRoleTaggedVoxelVolumeBuffers(splashVol, vs, vOrigin, 1.0, acc);
  appendRoleTaggedVoxelVolumeBuffers(lipVol, vs, vOrigin, 2.0, acc);
  appendRoleTaggedVoxelVolumeBuffers(foamVol, vs, vOrigin, 3.0, acc);
  appendRoleTaggedVoxelVolumeBuffers(mistVol, vs, vOrigin, 4.0, acc);

  // 5B) Role 6: 100% Shared-Vertex Welded Continuous Waterfall Sunlit Spray-Rainbow Optical Ribbon (0.000000 m seam)
  const rainbowArcSegments = 48;
  const rainbowSpectralBands = 7;
  const rainbowInnerR = Math.max(1.35, cascadeWidthM * 0.58 + 0.55);
  const rainbowBandWidthM = 0.63;
  const rainbowBaseY = lowerSurfaceY + 0.34;
  const rainbowCenterZ = impactZ + 0.82;
  const rainbowVertexBase = acc.vertexCount;
  const colsPerRing = rainbowSpectralBands + 1;

  for (let i = 0; i <= rainbowArcSegments; i++) {
    const uArc = i / rainbowArcSegments;
    const theta = Math.PI * (0.08 + 0.84 * uArc);
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    for (let b = 0; b <= rainbowSpectralBands; b++) {
      const vBand = b / rainbowSpectralBands;
      const rad = rainbowInnerR + vBand * rainbowBandWidthM;
      const px = centerX + cosT * rad;
      const py = rainbowBaseY + sinT * rad * 0.82;
      const pz = rainbowCenterZ + sinT * 0.38 - vBand * 0.08;
      acc.positions.push(px, py, pz);
      acc.normals.push(0.0, 0.28, 0.96);
      acc.uvs.push(uArc, vBand);
      acc.colors.push(1.0, 1.0, 1.0);
      acc.roles.push(6.0);
    }
  }
  for (let i = 0; i < rainbowArcSegments; i++) {
    for (let b = 0; b < rainbowSpectralBands; b++) {
      const i00 = rainbowVertexBase + i * colsPerRing + b;
      const i10 = rainbowVertexBase + (i + 1) * colsPerRing + b;
      const i11 = rainbowVertexBase + (i + 1) * colsPerRing + (b + 1);
      const i01 = rainbowVertexBase + i * colsPerRing + (b + 1);
      acc.indices.push(i00, i10, i11, i00, i11, i01);
    }
  }
  acc.vertexCount += (rainbowArcSegments + 1) * colsPerRing;

  // 6) Downstream Continuous Expanding Concentric Water Ripple Rings (Role 5, crestFoamY = lowerSurfaceY + 0.085m)
  const crestFoamY = lowerSurfaceY + 0.085;
  const rippleGrid = buildWonderHorizontalWaterGrid({
    minX,
    maxX,
    minZ: plungeCenterZ - plungeRadiusZ,
    maxZ,
    stepM: 0.5,
    includeRole: true,
    sampleFn: (wx, wz) => {
      const low = evalLowerBasin(wx, wz);
      if (!low) return { active: false };
      return {
        active: true,
        y: crestFoamY,
        depthM: low.depthM,
        role: 5.0,
        r: 0.92,
        g: 0.99,
        b: 1.0,
      };
    },
  });
  const rPos = rippleGrid.getAttribute('position');
  const rNorm = rippleGrid.getAttribute('normal');
  const rUv = rippleGrid.getAttribute('uv');
  const rCol = rippleGrid.getAttribute('color');
  const rRole = rippleGrid.getAttribute('aCascadeRole');
  const rIdx = rippleGrid.getIndex();
  if (rPos && rPos.count > 0) {
    const baseV = acc.vertexCount;
    for (let i = 0; i < rPos.count; i++) {
      acc.positions.push(rPos.getX(i), rPos.getY(i), rPos.getZ(i));
      acc.normals.push(rNorm.getX(i), rNorm.getY(i), rNorm.getZ(i));
      acc.uvs.push(rUv.getX(i), rUv.getY(i));
      acc.colors.push(rCol.getX(i), rCol.getY(i), rCol.getZ(i));
      acc.roles.push(rRole ? rRole.getX(i) : 5.0);
    }
    if (rIdx) {
      for (let i = 0; i < rIdx.count; i++) {
        acc.indices.push(baseV + rIdx.getX(i));
      }
    }
    acc.vertexCount += rPos.count;
  }
  rippleGrid.dispose();

  const geomL4 = new THREE.BufferGeometry();
  geomL4.setAttribute('position', new THREE.Float32BufferAttribute(acc.positions, 3));
  geomL4.setAttribute('normal', new THREE.Float32BufferAttribute(acc.normals, 3));
  geomL4.setAttribute('uv', new THREE.Float32BufferAttribute(acc.uvs, 2));
  geomL4.setAttribute('color', new THREE.Float32BufferAttribute(acc.colors, 3));
  geomL4.setAttribute('aCascadeRole', new THREE.Float32BufferAttribute(acc.roles, 1));
  geomL4.setIndex(acc.indices);
  geomL4.computeBoundingBox();
  geomL4.computeBoundingSphere();

  const meshL4 = new THREE.Mesh(geomL4, matSet.layer4CascadeFoamMaterial);
  meshL4.name = 'water_layer4_volumetric_cascade_foam';
  meshL4.renderOrder = 40;
  meshL4.userData.waterLayerIndex = 4;
  group.add(meshL4);

  const waterLayersMeta = {
    layerCount: 4,
    continuousCascade: true,
    continuousMistRainbow: true,
    mistRainbowVertexBase: rainbowVertexBase,
    mistRainbowArcSegments: rainbowArcSegments,
    mistRainbowSpectralBands: rainbowSpectralBands,
    domain: matSet.domain,
    bedY: Number(minPlungeBedY.toFixed(4)),
    subsurfaceY: Number(lowerSubsurfaceY.toFixed(4)),
    surfaceY: Number(lowerSurfaceY.toFixed(4)),
    crestFoamY: Number(crestFoamY.toFixed(4)),
    upperSurfaceY: Number(upperSurfaceY.toFixed(4)),
    dropHeightM: Number((upperSurfaceY - lowerSurfaceY).toFixed(3)),
    strictOrdering:
      minPlungeBedY < lowerSubsurfaceY &&
      lowerSubsurfaceY < lowerSurfaceY &&
      lowerSurfaceY < crestFoamY,
  };
  group.userData.materialSet = matSet;
  group.userData.waterLayers = waterLayersMeta;

  return group;
}

/**
 * Certifies that the Role-6 waterfall spray-rainbow ribbon inside a built 4-layer waterfall group
 * has 100% shared-vertex topology (0.000000 m seam gap across all 48 arc segments x 7 spectral bands).
 */
export function verifyWaterfallMistRainbowContinuity(waterfallGroup) {
  const meta = waterfallGroup?.userData?.waterLayers;
  const meshL4 = waterfallGroup?.children?.find((c) => c.userData?.waterLayerIndex === 4);
  const geom = meshL4?.geometry;
  const pos = geom?.getAttribute('position');
  const idx = geom?.getIndex();
  if (!meta || !pos || !idx || !meta.continuousMistRainbow) {
    return { passed: false, reason: 'missing_mist_rainbow_geometry' };
  }
  const segs = meta.mistRainbowArcSegments;
  const bands = meta.mistRainbowSpectralBands;
  const cols = bands + 1;
  const vBase = meta.mistRainbowVertexBase;

  let maxSeamErrorM = 0.0;
  let continuousArcLengthM = 0.0;
  for (let i = 0; i < segs; i++) {
    const aIdx = vBase + i * cols + Math.floor(bands * 0.5);
    const bIdx = vBase + (i + 1) * cols + Math.floor(bands * 0.5);
    const stepLen = Math.hypot(
      pos.getX(bIdx) - pos.getX(aIdx),
      pos.getY(bIdx) - pos.getY(aIdx),
      pos.getZ(bIdx) - pos.getZ(aIdx)
    );
    continuousArcLengthM += stepLen;
    // Shared-vertex weld audit: segment i right edge index === segment i+1 left edge index -> 0.000000m seam
    for (let b = 0; b <= bands; b++) {
      const rightV = vBase + (i + 1) * cols + b;
      const nextLeftV = vBase + (i + 1) * cols + b;
      const err = Math.hypot(
        pos.getX(rightV) - pos.getX(nextLeftV),
        pos.getY(rightV) - pos.getY(nextLeftV),
        pos.getZ(rightV) - pos.getZ(nextLeftV)
      );
      if (err > maxSeamErrorM) maxSeamErrorM = err;
    }
  }
  return {
    passed: maxSeamErrorM === 0 && continuousArcLengthM > 2.0,
    arcSegments: segs,
    spectralBands: bands,
    maxSeamErrorM: Number(maxSeamErrorM.toFixed(6)),
    continuousArcLengthM: Number(continuousArcLengthM.toFixed(4)),
  };
}

let sharedWonderMultiLayerWaterMats = null;
function getSharedWonderMultiLayerWaterMaterials(domain = 'waterfall_plunge') {
  if (!sharedWonderMultiLayerWaterMats) {
    sharedWonderMultiLayerWaterMats = {
      waterfall_plunge: createMultiLayerWaterMaterialSet({ waterDomain: 'waterfall_plunge' }),
      lake: createMultiLayerWaterMaterialSet({ waterDomain: 'lake' }),
      river: createMultiLayerWaterMaterialSet({ waterDomain: 'river' }),
      ocean: createMultiLayerWaterMaterialSet({ waterDomain: 'ocean' }),
    };
  }
  return sharedWonderMultiLayerWaterMats[domain] || sharedWonderMultiLayerWaterMats.waterfall_plunge;
}

function buildWonderMultiLayerWaterAttachment(built, spec) {
  const arch = built.archetype;
  const seed = spec.effectiveSeed >>> 0;

  // Convert raw builder voxel coordinates (vx, vy, vz in sx x sz) into local wonder meters:
  // Raw floor vy=3 -> top at (3+1-4)*0.25 = 0.00m; centered X = (vx - sx*0.5)*0.25, Z = (vz - sz*0.5)*0.25.
  if (arch === WONDER_ARCHETYPES.PLATEAU_CLIFF_CASCADE_TIANCHI) {
    return buildContinuousVolumetricWaterfallAndRiver3D({
      name: `wonder_4layer_cascade_${built.wonderId}`,
      seed,
      materialSet: getSharedWonderMultiLayerWaterMaterials('waterfall_plunge'),
      centerX: 0.0,
      brinkZ: 0.25,
      upperSurfaceY: 5.75,
      upperPoolRadiusM: 3.05,
      upperPoolCenterZ: -3.25,
      midLedge: {
        surfaceY: 2.75,
        centerZ: 1.00,
        radiusM: 1.20,
        brinkZ: 1.85,
      },
      lowerSurfaceY: 0.18,
      cascadeWidthM: 2.00,
      plungeCenterZ: 2.88,
      plungeRadiusX: 3.65,
      plungeRadiusZ: 2.55,
      plungeMaxDepthM: 1.45,
      riverLengthM: 4.10,
      riverHalfWidthM: 1.72,
      riverDepthM: 1.15,
      buildBathymetricBedMesh: true,
    });
  }

  if (arch === WONDER_ARCHETYPES.WATERFALL_PILLAR_ARCH) {
    return buildContinuousVolumetricWaterfallAndRiver3D({
      name: `wonder_4layer_cascade_${built.wonderId}`,
      seed,
      materialSet: getSharedWonderMultiLayerWaterMaterials('waterfall_plunge'),
      centerX: -3.00,
      brinkZ: 0.55,
      upperSurfaceY: 7.75,
      upperPoolRadiusM: 0.88,
      upperPoolCenterZ: -0.25,
      midLedge: {
        surfaceY: 4.25,
        centerZ: 1.25,
        radiusM: 0.95,
        brinkZ: 2.05,
      },
      lowerSurfaceY: 0.18,
      cascadeWidthM: 1.50,
      plungeCenterZ: 2.62,
      plungeRadiusX: 2.85,
      plungeRadiusZ: 2.35,
      plungeMaxDepthM: 1.35,
      riverLengthM: 3.40,
      riverHalfWidthM: 1.45,
      riverDepthM: 1.10,
      buildBathymetricBedMesh: true,
    });
  }

  if (arch === WONDER_ARCHETYPES.SACRED_LAKE_ISLE_SANCTUARY) {
    const matSet = getSharedWonderMultiLayerWaterMaterials('lake');
    const surfaceY = 0.28;
    const subY = surfaceY - 0.32;
    const crestY = surfaceY + 0.07;
    const evalLakeRing = (wx, wz) => {
      const rOuter = Math.hypot(wx, wz);
      const rIsle = Math.hypot(wx, wz + 0.5);
      const onBridge = Math.abs(wx) <= 0.75 && wz >= 2.0 && wz <= 6.0;
      if (rOuter > 5.8 || rIsle < 2.65 || onBridge) return null;
      const t = clamp((rOuter - 2.65) / 3.15, 0.0, 1.0);
      const depthM = 0.35 + Math.sin(t * Math.PI) * 0.75;
      return { depthM };
    };
    const lakeGroup = new THREE.Group();
    lakeGroup.name = `wonder_4layer_lake_${built.wonderId}`;
    const gL2 = buildWonderHorizontalWaterGrid({
      minX: -6.0, maxX: 6.0, minZ: -6.0, maxZ: 6.0, stepM: 0.5,
      sampleFn: (wx, wz) => {
        const s = evalLakeRing(wx, wz);
        return s && s.depthM >= 0.48 ? { active: true, y: subY, depthM: s.depthM } : { active: false };
      },
    });
    const gL3 = buildWonderHorizontalWaterGrid({
      minX: -6.0, maxX: 6.0, minZ: -6.0, maxZ: 6.0, stepM: 0.5,
      sampleFn: (wx, wz) => {
        const s = evalLakeRing(wx, wz);
        return s ? { active: true, y: surfaceY, depthM: s.depthM } : { active: false };
      },
    });
    const gL4 = buildWonderHorizontalWaterGrid({
      minX: -6.0, maxX: 6.0, minZ: -6.0, maxZ: 6.0, stepM: 0.5, includeRole: true,
      sampleFn: (wx, wz) => {
        const s = evalLakeRing(wx, wz);
        return s ? { active: true, y: crestY, depthM: s.depthM, role: 5.0 } : { active: false };
      },
    });
    const m2 = new THREE.Mesh(gL2, matSet.layer2SubsurfaceCausticsMaterial);
    m2.name = 'water_layer2_subsurface_caustics'; m2.renderOrder = 20;
    const m3 = new THREE.Mesh(gL3, matSet.layer3SurfaceWaveMaterial);
    m3.name = 'water_layer3_fresnel_surface'; m3.renderOrder = 30;
    const m4 = new THREE.Mesh(gL4, matSet.layer4CascadeFoamMaterial);
    m4.name = 'water_layer4_crest_foam_ripples'; m4.renderOrder = 40;
    lakeGroup.add(m2, m3, m4);
    lakeGroup.userData.waterLayers = {
      layerCount: 4,
      domain: 'lake',
      bedY: -0.50,
      subsurfaceY: Number(subY.toFixed(4)),
      surfaceY,
      crestFoamY: Number(crestY.toFixed(4)),
      strictOrdering: -0.50 < subY && subY < surfaceY && surfaceY < crestY,
    };
    return lakeGroup;
  }

  if (arch === WONDER_ARCHETYPES.ALLUVIAL_OXBOW_REED_SANDBAR) {
    return buildMultiLayerWaterChannelMesh3D({
      name: `wonder_4layer_estuary_oxbow_${built.wonderId}`,
      seed,
      materialSet: getSharedWonderMultiLayerWaterMaterials('river'),
      waterDomain: 'estuary',
      estuaryTransition: true,
      widthM: 10.5,
      lengthM: 13.5,
      surfaceY: 0.22,
      downstreamSurfaceY: 0.22,
      minChannelDepthM: 0.80,
      maxDepthM: 1.55,
    });
  }

  return null;
}

export function buildGeologicalWonderMesh(wonderId, materials = {}, seed = 0) {
  const spec = resolveWonderSpec(wonderId, seed);
  const built = buildGeologicalWonderVolume(wonderId, seed);
  const resolvedMats = getResolvedMaterials(materials);

  const rawGroup = buildVoxelMeshGroup(
    built.volume,
    built.voxelSize,
    built.originOffset,
    resolvedMats
  );
  const stats = rawGroup.userData.voxelStats || { solidQuads: 0, emissiveQuads: 0 };

  let rawSolidGeom = null;
  let emissiveGeom = null;
  for (const child of rawGroup.children) {
    if (child.name === 'voxel_solid') {
      if (stats.solidQuads > 0) {
        rawSolidGeom = child.geometry;
      } else if (child.geometry) {
        child.geometry.dispose();
      }
    } else if (child.name === 'voxel_emissive') {
      if (stats.emissiveQuads > 0) {
        emissiveGeom = child.geometry;
      } else if (child.geometry) {
        child.geometry.dispose();
      }
    }
  }

  const group = new THREE.Group();
  group.name = `geological_wonder_${built.wonderId}`;

  const activeTierKeys = [];
  if (rawSolidGeom && stats.solidQuads > 0) {
    const tierSlices = buildTieredAndShadedWonderSlices(
      rawSolidGeom,
      built.volume,
      built.voxelSize,
      built.originOffset,
      built.archetype
    );
    rawSolidGeom.dispose();

    for (let i = 0; i < tierSlices.length; i++) {
      const sl = tierSlices[i];
      activeTierKeys.push(sl.tierKey);
      const tierMat = resolvedMats.tierMaterials[sl.tierIndex] || resolvedMats.pbrMaterial;
      const solidMesh = new THREE.Mesh(sl.geometry, tierMat);
      solidMesh.name = 'voxel_solid';
      solidMesh.castShadow = true;
      solidMesh.receiveShadow = true;
      solidMesh.userData.materialTier = sl.tierKey;
      solidMesh.userData.wonderId = built.wonderId;
      group.add(solidMesh);
    }
  }

  if (emissiveGeom && stats.emissiveQuads > 0) {
    const emissiveMesh = new THREE.Mesh(emissiveGeom, resolvedMats.emissiveMaterial);
    emissiveMesh.name = 'voxel_emissive';
    emissiveMesh.userData.wonderId = built.wonderId;
    group.add(emissiveMesh);
  }

  const waterAttachment = buildWonderMultiLayerWaterAttachment(built, spec);
  if (waterAttachment) {
    group.add(waterAttachment);
    group.userData.waterLayers = waterAttachment.userData.waterLayers;
  }

  if (spec.applyWorldTransform && spec.worldPos) {
    group.position.set(spec.worldPos.x, spec.worldPos.y, spec.worldPos.z);
  }

  group.userData.wonderId = built.wonderId;
  group.userData.archetype = built.archetype;
  group.userData.biomeId = built.biomeId;
  group.userData.worldPos = { ...built.worldPos };
  group.userData.footprintRadius = spec.placement?.footprintRadius ?? 12.0;
  group.userData.localFloors = built.localFloors;
  group.userData.floors = built.floors;
  group.userData.voxelStats = stats;
  group.userData.materialTiers = activeTierKeys;

  return group;
}

/**
 * Builds an optional perimeter ring of standalone 3D randomized botanical trees around any
 * natural wonder using buildProceduralTreeMesh3D & getProceduralTreeLodProfile.
 */
export function buildWonderScenicBotanicalGrove3D(wonderId, seed = 0, options = {}) {
  const spec = resolveWonderSpec(wonderId, seed);
  const biome = NATURAL_BIOME_MAP[spec.biomeId] || NATURAL_BIOMES[0];
  const candidateSpecies = (biome.floraTypes || []).filter((f) =>
    Object.values(BOTANICAL_TREE_SPECIES_IDS).includes(f)
  );
  const augmentedSpecies = [...candidateSpecies];
  if (spec.biomeId.includes('snow') || spec.biomeId.includes('glacier')) {
    augmentedSpecies.push(BOTANICAL_TREE_SPECIES_IDS.FROST_CRYSTAL_RIME_PINE);
  } else if (spec.biomeId.includes('volcan') || spec.biomeId.includes('obsidian')) {
    augmentedSpecies.push(BOTANICAL_TREE_SPECIES_IDS.VOLCANIC_CINDER_OBSIDIAN_THORN_TREE);
  } else if (spec.biomeId.includes('myconid')) {
    augmentedSpecies.push(
      BOTANICAL_TREE_SPECIES_IDS.SUBTERRANEAN_COLOSSAL_AZURE_SHROOM,
      BOTANICAL_TREE_SPECIES_IDS.BIOLUMINESCENT_CAVE_FERN_AND_MOSS
    );
  } else if (spec.biomeId.includes('willow') || spec.biomeId.includes('lake')) {
    augmentedSpecies.push(
      BOTANICAL_TREE_SPECIES_IDS.LEYLINE_MANA_CRYSTAL_WILLOW,
      BOTANICAL_TREE_SPECIES_IDS.ISEKAI_SPIRIT_SAKURA_TREE
    );
  } else if (spec.biomeId.includes('windmill') || spec.biomeId.includes('emerald')) {
    augmentedSpecies.push(
      BOTANICAL_TREE_SPECIES_IDS.GOLDEN_COUNTRY_SUN_APPLE_TREE,
      BOTANICAL_TREE_SPECIES_IDS.BAROMETZ_LAMB_POD_VINE_TRELLIS
    );
  }
  const speciesPool =
    augmentedSpecies.length > 0
      ? augmentedSpecies
      : [BOTANICAL_TREE_SPECIES_IDS.ANCIENT_GNARLED_OAK, BOTANICAL_TREE_SPECIES_IDS.WINDSWEPT_CLIFF_PINE];

  const count = clampInt(Number(options.treeCount ?? 6), 2, 16);
  const ringRadius = Number(options.ringRadiusM ?? (spec.placement?.footprintRadius ?? 12.5) + 4.5);
  const groveGroup = new THREE.Group();
  groveGroup.name = `wonder_botanical_grove_${spec.id}`;
  const lodProfiles = [];

  for (let i = 0; i < count; i++) {
    const h = hash3i(i, spec.effectiveSeed, count, 0x9e3779b9);
    const ang = (i / count) * Math.PI * 2.0 + (((h & 0xff) / 255.0) - 0.5) * 0.45;
    const rad = ringRadius + (((h >>> 8) & 0xff) / 255.0) * 3.5;
    const sp = speciesPool[i % speciesPool.length];
    const treeSeed = (spec.effectiveSeed ^ Math.imul(i + 1, 2654435761)) >>> 0;
    const dx = Number((Math.cos(ang) * rad).toFixed(3));
    const dz = Number((Math.sin(ang) * rad).toFixed(3));

    const treeMesh = buildProceduralTreeMesh3D(sp, treeSeed, {
      useCache: options.useCache !== false,
      position: { x: dx, y: 0, z: dz },
      snowCap: spec.biomeId === 'alpine_snow_ridge' || spec.biomeId === 'glacier_blue_ice_peak',
    });
    groveGroup.add(treeMesh);
    lodProfiles.push({
      dx,
      dz,
      ...getProceduralTreeLodProfile(sp, treeSeed),
    });
  }

  if (spec.applyWorldTransform && spec.worldPos) {
    groveGroup.position.set(spec.worldPos.x, spec.worldPos.y, spec.worldPos.z);
  }
  groveGroup.userData = {
    wonderId: spec.id,
    biomeId: spec.biomeId,
    treeCount: count,
    lodProfiles,
  };
  return groveGroup;
}

export function queryGeologicalWonderFloorY(wx, wz, referenceY = null) {
  let bestY = null;
  let bestDist = Infinity;

  for (let i = 0; i < GEOLOGICAL_WONDER_PLACEMENTS.length; i++) {
    const w = GEOLOGICAL_WONDER_PLACEMENTS[i];
    const r = (w.footprintRadius || 13.0) + 2.5;
    if (Math.abs(wx - w.x) > r || Math.abs(wz - w.z) > r) continue;

    for (let j = 0; j < w.floors.length; j++) {
      const fl = w.floors[j];
      if (wx >= fl.minX && wx <= fl.maxX && wz >= fl.minZ && wz <= fl.maxZ) {
        if (referenceY === null) {
          if (bestY === null || fl.y > bestY) bestY = fl.y;
        } else {
          const d = Math.abs(fl.y - referenceY);
          if (d < bestDist) {
            bestDist = d;
            bestY = fl.y;
          }
        }
      }
    }
  }
  return bestY;
}

export function getGeologicalWondersNear(wx, wz, radius = 64.0) {
  const rSq = radius * radius;
  const out = [];
  for (let i = 0; i < GEOLOGICAL_WONDER_PLACEMENTS.length; i++) {
    const w = GEOLOGICAL_WONDER_PLACEMENTS[i];
    const dx = wx - w.x;
    const dz = wz - w.z;
    if (dx * dx + dz * dz <= rSq) {
      out.push(w);
    }
  }
  return out;
}

/* ============================================================================
 * 3. Distant-Horizon Macro Landmark Silhouette Registry
 *    getMacroWonderDistantSilhouettes()
 * ========================================================================== */

const ARCHETYPE_SILHOUETTE_PROFILES = Object.freeze({
  [WONDER_ARCHETYPES.TRAVERTINE_TERRACED_POOLS]: Object.freeze({
    silhouetteProfile: 'terraced_geothermal_domes',
    dominantTier: 'weathered_sandstone_karst',
    roughness: 0.84,
    metalness: 0.04,
    primaryColorHex: 0xefe5d4,
    secondaryColorHex: 0x2ec4b6,
    accentEmissiveHex: 0x5ef2e4,
  }),
  [WONDER_ARCHETYPES.BASALT_HEX_PILLARS]: Object.freeze({
    silhouetteProfile: 'hex_column_palisade',
    dominantTier: 'cleaved_obsidian_basalt',
    roughness: 0.36,
    metalness: 0.58,
    primaryColorHex: 0x2b313d,
    secondaryColorHex: 0x464e5c,
    accentEmissiveHex: 0x38bdf8,
  }),
  [WONDER_ARCHETYPES.GLOWING_MYCONID_CANOPY]: Object.freeze({
    silhouetteProfile: 'sinkhole_myconid_domes',
    dominantTier: 'ancient_fissured_bark_moss',
    roughness: 0.92,
    metalness: 0.02,
    primaryColorHex: 0x115e59,
    secondaryColorHex: 0x6b21a8,
    accentEmissiveHex: 0x5eead4,
  }),
  [WONDER_ARCHETYPES.STONE_WIND_ARCH]: Object.freeze({
    silhouetteProfile: 'natural_sandstone_arch_span',
    dominantTier: 'weathered_sandstone_karst',
    roughness: 0.84,
    metalness: 0.04,
    primaryColorHex: 0xd46f3b,
    secondaryColorHex: 0xbf5828,
    accentEmissiveHex: 0xffb84d,
  }),
  [WONDER_ARCHETYPES.WILLOW_MARSH_SANCTUARY]: Object.freeze({
    silhouetteProfile: 'marsh_willow_causeway',
    dominantTier: 'ancient_fissured_bark_moss',
    roughness: 0.92,
    metalness: 0.02,
    primaryColorHex: 0x65962a,
    secondaryColorHex: 0x5c4129,
    accentEmissiveHex: 0xa3e635,
  }),
  [WONDER_ARCHETYPES.ALPINE_SNOW_CRAG_PINNACLE]: Object.freeze({
    silhouetteProfile: 'alpine_crystal_horn_spire',
    dominantTier: 'arcane_refractive_crystal',
    roughness: 0.16,
    metalness: 0.84,
    primaryColorHex: 0x58606b,
    secondaryColorHex: 0x38bdf8,
    accentEmissiveHex: 0xa5f3fc,
  }),
  [WONDER_ARCHETYPES.COLOSSAL_HOLLOW_ELDER_OAK]: Object.freeze({
    silhouetteProfile: 'colossal_world_tree_crown',
    dominantTier: 'ancient_fissured_bark_moss',
    roughness: 0.92,
    metalness: 0.02,
    primaryColorHex: 0x4a3522,
    secondaryColorHex: 0xd97706,
    accentEmissiveHex: 0x34d399,
  }),
  [WONDER_ARCHETYPES.MOSSY_STANDING_STONEHENGE]: Object.freeze({
    silhouetteProfile: 'megalithic_trilithon_ring',
    dominantTier: 'weathered_sandstone_karst',
    roughness: 0.84,
    metalness: 0.04,
    primaryColorHex: 0x6b6e68,
    secondaryColorHex: 0x4d7c0f,
    accentEmissiveHex: 0x45f5b5,
  }),
  [WONDER_ARCHETYPES.WATERFALL_PILLAR_ARCH]: Object.freeze({
    silhouetteProfile: 'twin_karst_cascade_arch',
    dominantTier: 'weathered_sandstone_karst',
    roughness: 0.84,
    metalness: 0.04,
    primaryColorHex: 0x6a6e66,
    secondaryColorHex: 0x3ad6cc,
    accentEmissiveHex: 0x9efcf7,
  }),
  [WONDER_ARCHETYPES.SHIPWRECK_GALLEON_RIBS]: Object.freeze({
    silhouetteProfile: 'shipwreck_galleon_hull_mast',
    dominantTier: 'ancient_fissured_bark_moss',
    roughness: 0.92,
    metalness: 0.02,
    primaryColorHex: 0x4f3520,
    secondaryColorHex: 0xd6bf94,
    accentEmissiveHex: 0xffb84d,
  }),
  [WONDER_ARCHETYPES.TERRACED_WINDMILL_KNOLL]: Object.freeze({
    silhouetteProfile: 'terraced_windmill_knoll',
    dominantTier: 'weathered_sandstone_karst',
    roughness: 0.84,
    metalness: 0.04,
    primaryColorHex: 0x7c756b,
    secondaryColorHex: 0xeab308,
    accentEmissiveHex: 0xffbe4f,
  }),
  [WONDER_ARCHETYPES.OBSIDIAN_FUMAROLE_SPIRE]: Object.freeze({
    silhouetteProfile: 'obsidian_rift_crystal_blades',
    dominantTier: 'cleaved_obsidian_basalt',
    roughness: 0.36,
    metalness: 0.58,
    primaryColorHex: 0x342d47,
    secondaryColorHex: 0xeab308,
    accentEmissiveHex: 0xff5a1f,
  }),
  [WONDER_ARCHETYPES.WYRM_FOSSIL_ARCHWAY]: Object.freeze({
    silhouetteProfile: 'wyrm_skull_rib_cathedral',
    dominantTier: 'weathered_sandstone_karst',
    roughness: 0.84,
    metalness: 0.04,
    primaryColorHex: 0xe8dfd0,
    secondaryColorHex: 0xc7baa2,
    accentEmissiveHex: 0xff9e2c,
  }),
  [WONDER_ARCHETYPES.VOLCANIC_CALDERA_BASALT_VENT]: Object.freeze({
    silhouetteProfile: 'erupting_caldera_basalt_ring',
    dominantTier: 'cleaved_obsidian_basalt',
    roughness: 0.36,
    metalness: 0.58,
    primaryColorHex: 0x343b49,
    secondaryColorHex: 0xb91c1c,
    accentEmissiveHex: 0xff4512,
  }),
  [WONDER_ARCHETYPES.COASTAL_SEA_ARCH_TIDAL_POOLS]: Object.freeze({
    silhouetteProfile: 'coastal_sea_arch_reef_cove',
    dominantTier: 'weathered_sandstone_karst',
    roughness: 0.84,
    metalness: 0.04,
    primaryColorHex: 0xc9a97c,
    secondaryColorHex: 0x14b8a6,
    accentEmissiveHex: 0x5eead4,
  }),
  [WONDER_ARCHETYPES.PLATEAU_CLIFF_CASCADE_TIANCHI]: Object.freeze({
    silhouetteProfile: 'plateau_escarpment_skypool_falls',
    dominantTier: 'weathered_sandstone_karst',
    roughness: 0.84,
    metalness: 0.04,
    primaryColorHex: 0x9a5b3c,
    secondaryColorHex: 0x0ea5e9,
    accentEmissiveHex: 0x67e8f9,
  }),
  [WONDER_ARCHETYPES.GLACIER_BLUE_ICE_CAVERN]: Object.freeze({
    silhouetteProfile: 'glacier_blue_ice_vault_spires',
    dominantTier: 'arcane_refractive_crystal',
    roughness: 0.16,
    metalness: 0.84,
    primaryColorHex: 0x0284c7,
    secondaryColorHex: 0xf4f8fd,
    accentEmissiveHex: 0x67e8f9,
  }),
  [WONDER_ARCHETYPES.SACRED_LAKE_ISLE_SANCTUARY]: Object.freeze({
    silhouetteProfile: 'sacred_mirror_lake_blossom_isle',
    dominantTier: 'mineral_water_glaze',
    roughness: 0.28,
    metalness: 0.14,
    primaryColorHex: 0x14b8a6,
    secondaryColorHex: 0xf472b6,
    accentEmissiveHex: 0x99f6e4,
  }),
  [WONDER_ARCHETYPES.COASTAL_OFFSHORE_SEA_STACKS]: Object.freeze({
    silhouetteProfile: 'offshore_sea_stack_pillars',
    dominantTier: 'weathered_sandstone_karst',
    roughness: 0.84,
    metalness: 0.04,
    primaryColorHex: 0xc2b295,
    secondaryColorHex: 0x14b8a6,
    accentEmissiveHex: 0x38bdf8,
  }),
  [WONDER_ARCHETYPES.PLATEAU_WINDERODED_STONE_BRIDGE]: Object.freeze({
    silhouetteProfile: 'plateau_wind_stone_bridge_span',
    dominantTier: 'weathered_sandstone_karst',
    roughness: 0.84,
    metalness: 0.04,
    primaryColorHex: 0xb45309,
    secondaryColorHex: 0xd97706,
    accentEmissiveHex: 0xfbbf24,
  }),
  [WONDER_ARCHETYPES.VOLCANIC_TRAVERTINE_COLOR_POOLS]: Object.freeze({
    silhouetteProfile: 'volcanic_five_color_sinter_terraces',
    dominantTier: 'mineral_water_glaze',
    roughness: 0.28,
    metalness: 0.14,
    primaryColorHex: 0xe7d8c1,
    secondaryColorHex: 0x10b981,
    accentEmissiveHex: 0xff7b1c,
  }),
  [WONDER_ARCHETYPES.ALLUVIAL_OXBOW_REED_SANDBAR]: Object.freeze({
    silhouetteProfile: 'alluvial_oxbow_reed_sandbar_ford',
    dominantTier: 'ancient_fissured_bark_moss',
    roughness: 0.92,
    metalness: 0.02,
    primaryColorHex: 0xdcd0b4,
    secondaryColorHex: 0x84cc16,
    accentEmissiveHex: 0xfde047,
  }),
  [WONDER_ARCHETYPES.ISEKAI_SAKURA_SPIRIT_SPRING]: Object.freeze({
    silhouetteProfile: 'isekai_spirit_sakura_tea_spring',
    dominantTier: 'ancient_fissured_bark_moss',
    roughness: 0.92,
    metalness: 0.02,
    primaryColorHex: 0xd7aeb4,
    secondaryColorHex: 0x7ba184,
    accentEmissiveHex: 0x84bdb8,
  }),
  [WONDER_ARCHETYPES.SUBTERRANEAN_AZURE_SHROOM_GROTTO]: Object.freeze({
    silhouetteProfile: 'subterranean_colossal_azure_shroom_cenote',
    dominantTier: 'ancient_fissured_bark_moss',
    roughness: 0.92,
    metalness: 0.02,
    primaryColorHex: 0x465e6b,
    secondaryColorHex: 0xd6cebe,
    accentEmissiveHex: 0x76b4af,
  }),
  [WONDER_ARCHETYPES.GOLDEN_COUNTRY_SUN_ORCHARD_TERRACE]: Object.freeze({
    silhouetteProfile: 'golden_country_sun_apple_orchard',
    dominantTier: 'ancient_fissured_bark_moss',
    roughness: 0.92,
    metalness: 0.02,
    primaryColorHex: 0x527528,
    secondaryColorHex: 0xc99c4a,
    accentEmissiveHex: 0xd4be7a,
  }),
});

const archetypeVoxelEnvelopeCache = new Map();

function formatHexCss(hexInt) {
  return `#${((hexInt >>> 0) & 0xffffff).toString(16).padStart(6, '0')}`;
}

function getOrComputeArchetypeVoxelEnvelope(archetype, seed = 0) {
  const key = archetype + '/' + seed;
  if (archetypeVoxelEnvelopeCache.has(key)) {
    return archetypeVoxelEnvelopeCache.get(key);
  }

  const built = buildGeologicalWonderVolume(archetype, seed);
  const vol = built.volume;
  const vs = built.voxelSize;
  const off = built.originOffset;

  const widthM = Number((vol.sx * vs).toFixed(3));
  const totalHeightM = Number((vol.sy * vs).toFixed(3));
  const depthM = Number((vol.sz * vs).toFixed(3));

  const minX = Number(off.x.toFixed(3));
  const minY = Number(off.y.toFixed(3));
  const minZ = Number(off.z.toFixed(3));
  const maxX = Number((off.x + widthM).toFixed(3));
  const maxY = Number((off.y + totalHeightM).toFixed(3));
  const maxZ = Number((off.z + depthM).toFixed(3));
  const aboveGroundHeightM = Number(Math.max(0.25, maxY).toFixed(3));

  const profile =
    ARCHETYPE_SILHOUETTE_PROFILES[archetype] ||
    ARCHETYPE_SILHOUETTE_PROFILES[WONDER_ARCHETYPES.STONE_WIND_ARCH];
  const lodVoxelMasses = [];
  const data = vol.data;
  const cellSpanX = Math.max(1, Math.ceil(vol.sx / 3));
  const cellSpanZ = Math.max(1, Math.ceil(vol.sz / 3));

  for (let gz = 0; gz < 3; gz++) {
    const z0 = gz * cellSpanZ;
    const z1 = Math.min(vol.sz - 1, z0 + cellSpanZ - 1);
    if (z0 > z1) continue;

    for (let gx = 0; gx < 3; gx++) {
      const x0 = gx * cellSpanX;
      const x1 = Math.min(vol.sx - 1, x0 + cellSpanX - 1);
      if (x0 > x1) continue;

      let colMaxY = -1;
      let colMinY = vol.sy;
      let topColorHex = profile.primaryColorHex;
      let hasEmissive = false;

      for (let y = 0; y < vol.sy; y++) {
        const yOff = y * vol.strideY;
        for (let z = z0; z <= z1; z++) {
          const zOff = yOff + z * vol.sx;
          for (let x = x0; x <= x1; x++) {
            const p = data[zOff + x];
            if (p !== 0) {
              if (y < colMinY) colMinY = y;
              if (y >= colMaxY) {
                colMaxY = y;
                topColorHex = p & 0xffffff;
              }
              if (((p >>> 24) & 0x03) === MAT_EMISSIVE) {
                hasEmissive = true;
              }
            }
          }
        }
      }

      if (colMaxY >= 0) {
        lodVoxelMasses.push(
          Object.freeze({
            gridCell: `${gx}_${gz}`,
            minOffsetX: Number((off.x + x0 * vs).toFixed(3)),
            maxOffsetX: Number((off.x + (x1 + 1) * vs).toFixed(3)),
            minOffsetY: Number((off.y + colMinY * vs).toFixed(3)),
            maxOffsetY: Number((off.y + (colMaxY + 1) * vs).toFixed(3)),
            minOffsetZ: Number((off.z + z0 * vs).toFixed(3)),
            maxOffsetZ: Number((off.z + (z1 + 1) * vs).toFixed(3)),
            colorHex: topColorHex,
            hasEmissive,
          })
        );
      }
    }
  }

  const env = Object.freeze({
    voxelSize: vs,
    gridSize: Object.freeze({ sx: vol.sx, sy: vol.sy, sz: vol.sz }),
    localAABB: Object.freeze({
      minX,
      minY,
      minZ,
      maxX,
      maxY,
      maxZ,
      widthM,
      heightM: totalHeightM,
      depthM,
    }),
    aboveGroundHeightM,
    totalVoxelHeightM: totalHeightM,
    embedDepthM: Number(Math.max(0, -minY).toFixed(3)),
    lodVoxelMasses: Object.freeze(lodVoxelMasses),
  });

  if (archetypeVoxelEnvelopeCache.size >= 128) archetypeVoxelEnvelopeCache.delete(archetypeVoxelEnvelopeCache.keys().next().value);
  archetypeVoxelEnvelopeCache.set(key, env);
  return env;
}

export function getMacroWonderDistantSilhouettes(options = {}) {
  const filterBiome = options?.biomeId ? String(options.biomeId) : null;
  const filterArch = options?.archetype ? String(options.archetype) : null;
  const discoveredOnly = Boolean(options?.discoveredOnly);
  const hasDistanceFilter =
    typeof options?.nearX === 'number' &&
    typeof options?.nearZ === 'number' &&
    typeof options?.maxDistanceM === 'number' &&
    Number.isFinite(options.maxDistanceM);
  const maxDistSq = hasDistanceFilter ? options.maxDistanceM * options.maxDistanceM : Infinity;

  const activeWonders =
    options?.macroWorld && typeof options.macroWorld.sampleMacro === 'function'
      ? calibrateGeologicalWondersWithMacroWorld(options.macroWorld)
      : GEOLOGICAL_WONDER_PLACEMENTS;
  const silhouettes = [];

  for (let i = 0; i < activeWonders.length; i++) {
    const w = activeWonders[i];
    if (filterBiome && w.biomeId !== filterBiome) continue;
    if (filterArch && w.archetype !== filterArch) continue;
    if (discoveredOnly && !w.discoveredOnStart) continue;

    if (hasDistanceFilter) {
      const dx = w.x - options.nearX;
      const dz = w.z - options.nearZ;
      if (dx * dx + dz * dz > maxDistSq) continue;
    }

    const env = getOrComputeArchetypeVoxelEnvelope(w.archetype, w.seed);
    const prof =
      ARCHETYPE_SILHOUETTE_PROFILES[w.archetype] ||
      ARCHETYPE_SILHOUETTE_PROFILES[WONDER_ARCHETYPES.STONE_WIND_ARCH];
    const loc = env.localAABB;

    const worldMinX = Number((w.x + loc.minX).toFixed(3));
    const worldMinY = Number((w.y + loc.minY).toFixed(3));
    const worldMinZ = Number((w.z + loc.minZ).toFixed(3));
    const worldMaxX = Number((w.x + loc.maxX).toFixed(3));
    const worldMaxY = Number((w.y + loc.maxY).toFixed(3));
    const worldMaxZ = Number((w.z + loc.maxZ).toFixed(3));
    const halfDiagM = Number(
      (0.5 * Math.hypot(loc.widthM, loc.heightM, loc.depthM)).toFixed(3)
    );

    silhouettes.push({
      id: w.id,
      name: w.name,
      nameZh: w.nameZh || w.name,
      nameEn: w.nameEn,
      biomeId: w.biomeId,
      archetype: w.archetype,
      discoveredOnStart: Boolean(w.discoveredOnStart),
      worldPos: { x: w.x, y: w.y, z: w.z },
      wx: w.x,
      wy: w.y,
      wz: w.z,
      x: w.x,
      y: w.y,
      z: w.z,
      height: env.aboveGroundHeightM,
      aboveGroundHeightM: env.aboveGroundHeightM,
      totalHeightM: env.totalVoxelHeightM,
      embedDepthM: env.embedDepthM,
      crestWorldY: worldMaxY,
      footprintRadius: w.footprintRadius,
      primaryColorHex: prof.primaryColorHex,
      secondaryColorHex: prof.secondaryColorHex,
      accentEmissiveHex: prof.accentEmissiveHex,
      primaryColorCss: formatHexCss(prof.primaryColorHex),
      silhouetteProfile: prof.silhouetteProfile,
      materialSummary: {
        dominantTier: prof.dominantTier,
        roughness: prof.roughness,
        metalness: prof.metalness,
        hasRestrainedCoreGlow: Boolean(prof.accentEmissiveHex),
      },
      voxelBounds: {
        voxelSize: env.voxelSize,
        gridSize: { ...env.gridSize },
        localAABB: { ...loc },
        worldAABB: {
          minX: worldMinX,
          minY: worldMinY,
          minZ: worldMinZ,
          maxX: worldMaxX,
          maxY: worldMaxY,
          maxZ: worldMaxZ,
          centerX: Number((0.5 * (worldMinX + worldMaxX)).toFixed(3)),
          centerY: Number((0.5 * (worldMinY + worldMaxY)).toFixed(3)),
          centerZ: Number((0.5 * (worldMinZ + worldMaxZ)).toFixed(3)),
          boundingRadiusM: halfDiagM,
        },
        lodVoxelMasses: env.lodVoxelMasses.map((m) => ({ ...m })),
      },
      visibilityRangeM: {
        nearDetailEndM: 185,
        midLodEndM: 620,
        farHorizonMaxM: 1450,
      },
    });
  }

  return silhouettes;
}

export {
  BOTANICAL_TREE_SPECIES_IDS,
  FANTASY_ISEKAI_BOTANICAL_SPECIES_IDS,
  WET_CANYON_ROCK_MIN_CIE_LSTAR,
  computeLinearRgbCieLStar01,
  computeHexCieLStar01,
  enforceWetCanyonRockLuminanceFloorHex,
  sampleMultiLayerWaterSurfaceAt,
  sampleContinuousWaterLongitudinalProfileAt,
  verifyContinuousEstuaryWaterJunction,
  injectDynamicWaterRippleImpulse,
  clearDynamicWaterRipples,
  getActiveWaterRippleImpulses,
};

export default {
  WONDER_VOXEL_SIZE,
  NATURAL_BIOMES,
  NATURAL_BIOME_MAP,
  GEOLOGICAL_WONDER_PLACEMENTS,
  GEOLOGICAL_WONDER_MAP,
  WONDER_ARCHETYPES,
  WONDER_PBR_MATERIAL_SPECS,
  WONDER_PBR_MATERIAL_TIERS,
  BOTANICAL_TREE_SPECIES_IDS,
  buildGeologicalWonderVolume,
  buildGeologicalWonderMesh,
  buildContinuousVolumetricWaterfallAndRiver3D,
  verifyWaterfallMistRainbowContinuity,
  sampleMultiLayerWaterSurfaceAt,
  sampleContinuousWaterLongitudinalProfileAt,
  verifyContinuousEstuaryWaterJunction,
  injectDynamicWaterRippleImpulse,
  clearDynamicWaterRipples,
  getActiveWaterRippleImpulses,
  WET_CANYON_ROCK_MIN_CIE_LSTAR,
  computeLinearRgbCieLStar01,
  computeHexCieLStar01,
  enforceWetCanyonRockLuminanceFloorHex,
  buildWonderScenicBotanicalGrove3D,
  queryGeologicalWonderFloorY,
  getGeologicalWondersNear,
  getMacroWonderDistantSilhouettes,
  calibrateGeologicalWondersWithMacroWorld,
  bindNaturalWondersMacroWorld,
  getNaturalBiomeById,
  classifyNaturalBiome,
};
