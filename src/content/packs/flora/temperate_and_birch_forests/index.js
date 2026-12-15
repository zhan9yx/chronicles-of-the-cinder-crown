/**
 * @file src/content/packs/flora/temperate_and_birch_forests/index.js
 * Wave 8 Track C Round C10 / R1-02: `pack_c10_temperate_and_birch_forests`.
 *
 * Exports 36 V2 sculpted multi-scale single-draw-call instanced micro-voxel temperate
 * broadleaf and whitebirch sylvan forest flora assets (12 tall canopy trees + 12 mid-story
 * shrubs & sapling thickets + 12 low anti-checkerboard forest-floor ferns, wildflowers &
 * mossy fallen logs) strictly conforming to AssetPackContract (contractVersion = 1).
 */

import { BiomeAndLandformBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  FLORA_SHARED_MATERIAL_KEY,
  buildBirchBotanicalCraftGrid,
  buildInstancedMatrixTemplate,
  buildLazyBirchFloraVisualHandle,
  cleanBounds,
  makeMacroStampBoxesForSpec,
  stampFloraBoxesIntoPainter,
} from './birchForestMesher.js';
import { BIRCH_FOREST_FLORA_SPECS, NINE_POLITY_IDS } from './birchForestSpecs.js';
import { upgradeBirchForestPart1Entry } from './mastercraftPart1.js';
import { upgradeBirchForestPart2Entry } from './mastercraftPart2.js';

export const PACK_ID = 'pack_c10_temperate_and_birch_forests';

const DISCOVERY_BIOME_TAGS = Object.freeze(['temperate_forest', 'whitebirch_sylvan_woods']);
const DISCOVERY_CLIMATE_TAGS = Object.freeze(['temperate_humid']);
const DISCOVERY_CULTURE_TAGS = Object.freeze(['polity_emeraldbough', 'polity_morningstar']);

const SOLID_COLLIDER_STRATA = new Set(['tall_canopy_tree']);
const SOLID_GROUND_STYLES = new Set(['fallen_log_moss']);
const SOLID_SHRUB_STYLES = new Set(['ivy_stump']);

function round3(n) {
  const r = Math.round(n * 1000) / 1000;
  return r === 0 ? 0 : r;
}

function createColliderForSpec(spec, bounds) {
  const isSolid =
    SOLID_COLLIDER_STRATA.has(spec.floraStratum) ||
    SOLID_SHRUB_STYLES.has(spec.shrubStyle) ||
    SOLID_GROUND_STYLES.has(spec.groundStyle);

  let colBounds;
  if (spec.floraStratum === 'tall_canopy_tree') {
    const trunkHalf = round3(Math.max(0.32, spec.voxelSizeMeters * 3.2));
    const trunkTop = round3(Math.min(bounds.max.y * 0.52, 6.2));
    colBounds = {
      min: { x: -trunkHalf, y: 0, z: -trunkHalf },
      max: { x: trunkHalf, y: trunkTop, z: trunkHalf },
    };
  } else {
    colBounds = {
      min: {
        x: round3(bounds.min.x * 0.72),
        y: 0,
        z: round3(bounds.min.z * 0.72),
      },
      max: {
        x: round3(bounds.max.x * 0.72),
        y: round3(bounds.max.y * 0.85),
        z: round3(bounds.max.z * 0.72),
      },
    };
  }

  return Object.freeze({
    id: `col_${spec.id}`,
    kind: 'aabb',
    layerMask: isSolid ? 1 : 4,
    isTrigger: !isSolid,
    ownerId: spec.id,
    floorId: 0,
    revision: 1,
    tag: isSolid ? 'flora_trunk_solid' : 'flora_foliage_sway',
    bounds: Object.freeze({
      min: Object.freeze(colBounds.min),
      max: Object.freeze(colBounds.max),
    }),
  });
}

function createBirchFloraBiomeInstance(entry, spec, getBaseline) {
  const bp = spec.biomeProfile;
  const instance = new BiomeAndLandformBase({
    id: entry.id,
    name: entry.name,
    nameEn: entry.nameEn,
    lore: entry.lore,
    tags: entry.tags,
    icon: entry.iconRecipe.recipeId,
    biomeKey: bp.biomeKey,
    elevationRange: [...bp.elevationRange],
    moistureRange: [...bp.moistureRange],
    temperatureRange: [...bp.temperatureRange],
    topTurfPalette: [...bp.topTurfPalette],
    subSoilPalette: [...bp.subSoilPalette],
    cliffStrataPalette: [...bp.cliffStrataPalette],
    weatherPreference: bp.weatherPreference,
    ambientMood: bp.ambientMood,
    floraTypes: [entry.id],
    sampleElevationFn(wx, wz, noiseFn) {
      const n =
        typeof noiseFn === 'function'
          ? Number(noiseFn(wx * 0.075, wz * 0.075)) || 0
          : Math.sin(wx * 0.16) * Math.cos(wz * 0.18);
      const amp =
        spec.floraStratum === 'tall_canopy_tree'
          ? 0.2
          : spec.floraStratum === 'midstory_shrub'
            ? 0.09
            : 0.04;
      return Math.round(n * amp * 1e4) / 1e4;
    },
    stampWonderFn(painter, wx, wy, wz, _variantSeed = 0) {
      return stampFloraBoxesIntoPainter(painter, getBaseline().stampBoxes, wx, wy, wz);
    },
  });

  instance.assetId = entry.id;
  instance.floraStratum = spec.floraStratum;
  instance.voxelSizeMeters = spec.voxelSizeMeters;
  instance.sampleColonyScatter = (variantSeed = 0) =>
    buildInstancedMatrixTemplate(spec.scatter, variantSeed);

  return instance;
}

function createBirchFloraEntryDescriptor(spec) {
  const floraBudgetCap = ASSET_BUDGETS.flora;
  let cachedBaseline = null;
  function getBaseline() {
    if (!cachedBaseline) {
      const grid = buildBirchBotanicalCraftGrid(spec, { prosperityState: 'flourishing', variantSeed: 0 });
      const meshed = grid.meshWithBakedAO({
        lodStep: 1,
        aoStrength: 1.0,
        heightGroundShade: 0.12,
        pivotOrigin: 'feet_bottom_center',
      });
      const bounds = cleanBounds(meshed.bounds);
      const stampBoxes = makeMacroStampBoxesForSpec(bounds, spec.palette, spec.declaredPrimitives);
      cachedBaseline = {
        bounds,
        measuredVertices: meshed.stats.vertexCount,
        stampBoxes,
      };
    }
    return cachedBaseline;
  }

  const baseline = getBaseline();
  const bounds = baseline.bounds;
  const declaredVertices = Math.min(baseline.measuredVertices, floraBudgetCap.maxVertices);

  const i18nKey = `pack.c10.flora.${spec.id}.name`;
  const i18nLoreKey = `pack.c10.flora.${spec.id}.lore`;

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 96,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const collider = createColliderForSpec(spec, bounds);

  const budget = Object.freeze({
    category: 'flora',
    geometryMode: 'instanced_micro_voxel',
    maxPrimitives: floraBudgetCap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: floraBudgetCap.maxVertices,
    declaredVertices,
    maxDrawCalls: floraBudgetCap.maxDrawCalls,
    declaredDrawCalls: 1,
    sharedMaterialKeys: Object.freeze([FLORA_SHARED_MATERIAL_KEY]),
    instanced: true,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    familyId: spec.familyId,
    variantId: `var_${spec.id}`,
    appearanceSignature: `sig_v1_${spec.id}`,
    biomeTags: DISCOVERY_BIOME_TAGS,
    climateTags: DISCOVERY_CLIMATE_TAGS,
    cultureTags: DISCOVERY_CULTURE_TAGS,
    hubAnchorTag: 'capital_emeraldbough_whitebirch',
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  const entry = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'flora',
    domain: 'flora',
    baseClass: 'BiomeAndLandformBase',
    floraStratum: spec.floraStratum,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ ...bounds.min }),
      max: Object.freeze({ ...bounds.max }),
    }),
    colliders: Object.freeze([collider]),
    budget,
    iconRecipe,
    discoveryMeta,
    createInstance() {
      return createBirchFloraBiomeInstance(entry, spec, getBaseline);
    },
    buildVisual(ctx = {}) {
      return buildLazyBirchFloraVisualHandle(entry, spec, ctx);
    },
  };

  return Object.freeze(entry);
}

export const BIRCH_FOREST_FLORA_ENTRIES = Object.freeze(
  BIRCH_FOREST_FLORA_SPECS.map((spec) => upgradeBirchForestPart2Entry(upgradeBirchForestPart1Entry(createBirchFloraEntryDescriptor(spec))))
);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'flora',
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: Object.freeze(['BiomeAndLandformBase']),
  lazyLoadable: true,
  entries: BIRCH_FOREST_FLORA_ENTRIES,
  async load(scope = null) {
    const instances = BIRCH_FOREST_FLORA_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const loadedRecord = Object.freeze({
      packId: PACK_ID,
      entries: BIRCH_FOREST_FLORA_ENTRIES,
      instances: Object.freeze(instances),
      dispose() {
        if (disposed) return;
        disposed = true;
      },
      get disposed() {
        return disposed;
      },
    });
    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      scope.onDispose(() => loadedRecord.dispose());
    }
    return loadedRecord;
  },
  registerInto(registry) {
    if (!registry || typeof registry.registerBiome !== 'function') {
      throw new TypeError('WorldContentRegistry with registerBiome() is required');
    }
    let count = 0;
    for (const entry of BIRCH_FOREST_FLORA_ENTRIES) {
      registry.registerBiome(entry.createInstance());
      count += 1;
    }
    return count;
  },
  dispose() {},
});

export function verifyTemperateBirchPackContract() {
  return validateAssetPackDescriptor(pack);
}

export { NINE_POLITY_IDS };
export default pack;
