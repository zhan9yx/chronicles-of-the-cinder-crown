/**
 * @file src/content/packs/flora/index.js
 * Track C Carbon Subagent C1-02 / C5-09 / R1-02 (`flora`): `pack_c1_flora_instanced_botany`.
 *
 * Exports 28 V2/V3 sculpted single-draw-call instanced micro-voxel botanical, fungal,
 * mineral-crystal, woodland-relic, aquatic, pergola, and agricultural assets
 * (16 C1 canonical + 12 C5 seasonal canopy & woodland/waterside/rural micro-flora)
 * strictly conforming to AssetPackContract (contractVersion = 1) and VoxelCraftKernel V2/V3.
 */

import { upgrade } from '../../../core/VoxelV3SurfaceCraft.js';
import { CHERRY_ORIGIN_Y, cherry } from './cherry.js';
import { upgradeC1FloraPart1Entry } from './mastercraftPart1.js';
import { upgradeC1FloraPart2Entry } from './mastercraftPart2.js';
import { BiomeAndLandformBase } from '../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../contracts/validators.js';
import {
  FLORA_SHARED_MATERIAL_KEY,
  buildInstancedMatrixTemplate,
  buildLazyFloraVisualHandle,
  stampFloraBoxesIntoPainter,
} from './voxelFloraMesher.js';
import { FLORA_SCULPT_SPECS } from './floraSculpts.js';

const CHERRY_SPAN = [143, 145, 132];

export const NINE_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

function createFloraBiomeInstance(entry, spec) {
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
    floraTypes: [entry.id, ...(bp.companionFloraIds || [])],
    sampleElevationFn(wx, wz, noiseFn) {
      const n =
        typeof noiseFn === 'function'
          ? Number(noiseFn(wx * 0.08, wz * 0.08)) || 0
          : Math.sin(wx * 0.17) * Math.cos(wz * 0.19);
      const amp = spec.floraGroup === 'seasonal_tree' ? 0.18 : 0.06;
      return Math.round(n * amp * 1e4) / 1e4;
    },
    stampWonderFn(painter, wx, wy, wz, _variantSeed = 0) {
      return stampFloraBoxesIntoPainter(painter, spec.getBaseline().stampBoxes, wx, wy, wz);
    },
  });

  instance.assetId = entry.id;
  instance.floraGroup = spec.floraGroup;
  instance.voxelSizeMeters = spec.voxelSizeMeters;
  instance.sampleColonyScatter = (variantSeed = 0) =>
    buildInstancedMatrixTemplate(spec.scatter, variantSeed);

  return instance;
}

function createFloraEntryDescriptor(spec) {
  const floraBudgetCap = ASSET_BUDGETS.flora;
  const baseline = spec.getBaseline();
  const bounds = baseline.bounds;
  const declaredVertices = Math.min(baseline.measuredVertices, floraBudgetCap.maxVertices);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 96,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const collider = Object.freeze({
    id: `col_${spec.id}`,
    kind: 'aabb',
    layerMask: spec.colliderSpec.layerMask,
    isTrigger: spec.colliderSpec.isTrigger,
    ownerId: spec.id,
    floorId: 0,
    revision: 1,
    tag: spec.colliderSpec.tag,
    bounds: Object.freeze({
      min: Object.freeze({ ...spec.colliderSpec.bounds.min }),
      max: Object.freeze({ ...spec.colliderSpec.bounds.max }),
    }),
  });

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

  const entry = {
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'flora',
    domain: 'flora',
    baseClass: 'BiomeAndLandformBase',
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
    createInstance() {
      return createFloraBiomeInstance(entry, spec);
    },
    buildVisual(ctx = {}) {
      return buildLazyFloraVisualHandle(entry, spec, ctx);
    },
  };

  return Object.freeze(entry);
}

const FLORA_ENTRIES = Object.freeze(FLORA_SCULPT_SPECS.map(createFloraEntryDescriptor).map(masterEntry));

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c1_flora_instanced_botany',
  packVersion: '1.0.0',
  domain: 'flora',
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: Object.freeze(['BiomeAndLandformBase']),
  lazyLoadable: true,
  entries: FLORA_ENTRIES,
  async load(scope = null) {
    const instances = FLORA_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const loadedRecord = Object.freeze({
      packId: 'pack_c1_flora_instanced_botany',
      entries: FLORA_ENTRIES,
      instances: Object.freeze(instances),
      dispose() {
        if (disposed) return;
        disposed = true;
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
    for (const entry of FLORA_ENTRIES) {
      registry.registerBiome(entry.createInstance());
      count += 1;
    }
    return count;
  },
  dispose() {},
});

export default pack;

function masterEntry(entry) {
  if (entry.id === 'c1_flora_spring_blossom_cherry_tree') {
    const vs = 0.04;
    const [w, h, d] = CHERRY_SPAN.map((n) => +(n * vs).toFixed(5));
    const bounds = Object.freeze({
      min: Object.freeze({ x: +(-w / 2).toFixed(5), y: CHERRY_ORIGIN_Y, z: +(-d / 2).toFixed(5) }),
      max: Object.freeze({ x: +(w / 2).toFixed(5), y: +(h + CHERRY_ORIGIN_Y).toFixed(5), z: +(d / 2).toFixed(5) }),
    });
    const colliders = Object.freeze(
      (entry.colliders || []).map((c) => (c.bounds ? Object.freeze({ ...c, bounds }) : c))
    );
    return upgrade(entry, cherry, vs, CHERRY_SPAN, {
      allowSubmergedBelowZero: true,
      bounds,
      colliders,
    });
  }
  return upgradeC1FloraPart2Entry(upgradeC1FloraPart1Entry(entry));
}
